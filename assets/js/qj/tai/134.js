// kit: zhu
/* 134 论用神所忌／喜忌总歌 · 五样围一圈，克它的那条线就是它所忌；再加一架秤，煞要制得刚好 */
(function () {
  'use strict';
  var G = window.GJT, ba = G.ba;
  var ju = {
    guan:  { at: '134-001', q: '用之为官不可伤', go: [0, '官'] },
    cai:   { at: '134-001', q: '用之为财不可劫', go: [0, '财'] },
    yin:   { at: '134-001', q: '用之为印不可坏', go: [0, '印'] },
    shi:   { at: '134-001', q: '用之食神不可破', go: [0, '食'] },
    shen:  { at: '134-009', q: '身弱煞强定主穷', go: [0, '身'] },
    jcai:  { at: '134-001', q: '比肩要逢七煞制', go: [0, '财+'] },
    jshen: { at: '134-001', q: '七煞喜见食神刑', go: [0, '身+'] },
    jshi:  { at: '134-001', q: '食神最喜偏财临', go: [0, '食+'] },
    jguan: { at: '133-007', q: '伤官见官，印运不妨' },
    jyin:  { at: '133-002', q: '若柱中又见甲木，则土财受制' },
    zhi:   { at: '134-001', q: '若用七煞须要制', go: [1, '00'] },
    guo:   { at: '134-001', q: '制伏太过反为凶', go: [1, '20'] },
    xing:  { at: '134-009', q: '运行制伏反兴隆', go: [1, '10'] },
    duo:   { at: '134-010', q: '煞多运又行财地，难免无常入梦中', go: [1, '01'] }
  };
  /* 几个小题，四柱的交给 zhuTai，其余自己画。自画的一题：{ t, w, c, tu, all, paint(svg, s), jian(svg, get, set), duan(s) } */
  function hua(o) {
    return {
      t: o.t,
      init: function (el, api) {
        var s = o.all[0];
        el.innerHTML = '<p class="gt-wen">' + o.w + '</p><div class="gt-stage"><svg class="hint ' + o.c + '" viewBox="0 0 360 ' + (o.h || 240) + '" role="group" aria-label="' + o.t + '">' + o.tu + '</svg></div><div class="gt-jie" aria-live="polite"></div>';
        var svg = el.querySelector('svg');
        function draw() {
          var D = o.duan(s);
          svg.setAttribute('data-s', s); o.paint(svg, s);
          el.querySelector('.gt-jie').innerHTML = '<b class="' + (D.c || '') + '">' + D.b + '</b>' + (D.tong ? '<span class="gt-tong">通用</span>' : '') + '<p>' + D.s + '</p>';
          api.light(D.j);
        }
        function set(v) { svg.classList.remove('hint'); if (v !== s) { s = v; draw(); } }
        if (o.jian) o.jian(svg, function () { return s; }, set);
        function tap(e) { var b = e.target.closest('[data-v]'); if (b) { set(o.next ? o.next(s, b.getAttribute('data-v')) : b.getAttribute('data-v')); return true; } }
        svg.addEventListener('click', tap);
        svg.addEventListener('keydown', function (e) { if ((e.key === 'Enter' || e.key === ' ') && tap(e)) e.preventDefault(); });
        draw();
        return { go: function (v) { set(v[1]); } };
      },
      test: function (ok) { o.all.forEach(function (s) { var D = o.duan(s); ok(D && D.b && D.s && D.j.every(function (k) { return ju[k]; }), o.t + ' ' + s + ' 无断'); }); },
      dian: function (g) { return o.all.indexOf(g) >= 0 && o.duan(g).j; }
    };
  }
  function sub(i) { var o = {}; Object.keys(ju).forEach(function (k) { o[k] = { at: ju[k].at, q: ju[k].q }; if (ju[k].go && ju[k].go[0] === i) o[k].go = [0, ju[k].go[1]]; }); return o; }
  function tai(slug, zhi, ti, more) {
    var bu = ti.map(function (x, i) { return x.pan ? G.zhuTai({ zhi: zhi, ju: sub(i), ti: [x] }) : x; });
    G.def(slug, {
      zhi: zhi, ju: ju,
      init: function (el, api) {
        var cur;
        el.innerHTML = '<div class="t-tabs"></div><div class="t-host"></div>';
        function open(i, v) {
          el.firstChild.innerHTML = api.tabs(ti.map(function (x) { return x.t; }), i, 'data-k');
          el.lastChild.innerHTML = '<div></div>';
          cur = bu[i].init(el.lastChild.firstChild, api);
          if (v !== undefined) cur.go([0, v]);
        }
        el.addEventListener('click', function (e) { var b = e.target.closest('[data-k]'), i; if (b) { i = +b.getAttribute('data-k'); open(i); el.querySelector('[data-k="' + i + '"]').focus({ preventScroll: true }); } });
        open(0);
        return { go: function (v) { open(v[0], v[1]); } };
      },
      test: function (ok, text) {
        bu.forEach(function (b) { b.test(ok, text); });
        Object.keys(ju).forEach(function (k) { var g = ju[k].go, b = g && bu[g[0]]; if (b && b.dian) ok((b.dian(g[1]) || []).indexOf(k) >= 0, k + ' 去处不点亮本句'); });
        if (more) more(ok);
      }
    });
  }
  /* 五样：顺时针相生，隔一位相克 */
  var QUAN = ['身', '食', '财', '官', '印'], MING = { 身: '日主', 食: '食伤', 财: '财', 官: '官煞', 印: '印' };
  var KEI = { 官: '食', 财: '身', 印: '财', 食: '印', 身: '官' };                               // 谁来克它
  var CHENG = { 官: '伤官', 财: '劫财', 印: '财', 食: '偏印', 身: '七煞' }, JIU = { 官: '印', 财: '官煞', 印: '比劫', 食: '财', 身: '食神' };
  function wz(k) { var a = (QUAN.indexOf(k) * 72 - 90) * Math.PI / 180; return { x: 180 + 98 * Math.cos(a), y: 130 + 98 * Math.sin(a), r: 27 }; }
  var LI = {
    官: ['伤官克官。用官的人，最怕日主生出来的伤官。', '印克伤官。伤官被管住，官就安了。'],
    财: ['比劫克财。用财的人，最怕同类来分。', '官煞克比劫。有人管着，就不敢来抢。'],
    印: ['财克印。用印的人贪不得财，财一到，靠山就倒。', '比劫克财。133 篇里甲木挡己土、保癸水，就是这一手。'],
    食: ['偏印克食神，所以偏印又叫枭神，专夺人的饭食。', '财克印。食神去生财，财再去压住枭。'],
    身: ['七煞克身。身子弱、煞又强，最难当。', '食神克七煞。有食神在，煞反能拿来用。']
  };
  var S0 = []; QUAN.slice().sort(function (a) { return a === '官' ? -1 : 0; }).forEach(function (k) { S0.push(k, k + '+'); });
  S0 = ['官', '官+'].concat(S0.filter(function (x) { return x[0] !== '官'; }));
  var J = { 官: 'guan', 财: 'cai', 印: 'yin', 食: 'shi', 身: 'shen' }, JJ = { 官: 'jguan', 财: 'jcai', 印: 'jyin', 食: 'jshi', 身: 'jshen' };
  var S1 = []; [0, 1, 2, 3].forEach(function (a) { S1.push(a + '0', a + '1'); });
  function kuai(x, y, t, c) { return '<g class="fa ' + c + '" style="transform:translate(' + x + 'px,' + y + 'px)"><rect x="-19" y="-13" width="38" height="26" rx="4"/><text>' + t + '</text></g>'; }

  tai('134', '用哪一样，就怕克它的那一样。', [
    hua({
      t: '谁怕谁', c: 'quan5', h: 256, all: S0,
      w: '点一样当用神，看谁来伤它。再点来伤它的那一个，看谁能管住。',
      tu: G.DEFS + '<g class="dixian"></g><g class="xian"></g>' + QUAN.map(function (k) { var p = wz(k); return '<g class="wu" data-v="' + k + '" role="button" tabindex="0" aria-label="' + MING[k] + '" transform="translate(' + p.x.toFixed(1) + ' ' + p.y.toFixed(1) + ')"><circle class="hit" r="34"/><circle class="q" r="27"/><text></text></g>'; }).join('') + '<text class="ming" x="0" y="0"></text>',
      next: function (s, v) { return s.length === 1 && v === KEI[s] ? s + '+' : v; },
      paint: function (svg, s) {
        var k = s[0], e = KEI[k], r = KEI[e], jiu = s.length > 1;
        svg.querySelector('.dixian').innerHTML = QUAN.map(function (x) { var a = wz(KEI[x]), b = wz(x); return '<path d="M' + a.x.toFixed(1) + ' ' + a.y.toFixed(1) + 'L' + b.x.toFixed(1) + ' ' + b.y.toFixed(1) + '"/>'; }).join('');
        svg.querySelector('.xian').innerHTML = G.link(wz(e), wz(k), { kind: 'ke', off: jiu }) + (jiu ? G.link(wz(r), wz(e), { kind: 'ke' }) : '');
        svg.querySelectorAll('.wu').forEach(function (g) {
          var v = g.getAttribute('data-v'), t = v === k ? 'yong' : v === e ? 'ji1' : jiu && v === r ? 'jiu1' : '';
          g.setAttribute('class', 'wu ' + t); g.querySelector('text').textContent = t === 'ji1' ? CHENG[k] : t === 'jiu1' ? JIU[k] : k === v ? { 官: '官', 食: '食神' }[v] || MING[v] : MING[v];
        });
      },
      duan: function (s) {
        var k = s[0];
        return s.length > 1 ? { b: JIU[k] + '来救', c: 'good', s: LI[k][1], j: [JJ[k]] } : { b: (k === '身' ? '日主' : k === '食' ? '食神' : k) + '怕' + CHENG[k], c: 'bad', s: LI[k][0], j: [J[k]] };
      }
    }),
    hua({
      t: '煞要制，别过头', c: 'cheng', h: 256, all: S1,
      w: '煞压着左边。点「食神」往右边加，看加几块才平；再点「财」，看煞会怎样。',
      tu: '<path class="zuo1" d="M180 62V196M140 196H220"/><g class="liang"><path class="gan1" d="M80 62H280"/><circle class="xin1" cx="180" cy="62" r="5"/></g><g class="pz"><path class="sheng2" d="M80 62L48 142M80 62L112 142"/><path class="die1" d="M40 142H120Q112 158 80 158T40 142Z"/>' + kuai(80, 129, '煞', 'sha1') + kuai(80, 103, '财', 'cai1') + '</g><g class="py"><path class="sheng2" d="M280 62L248 142M280 62L312 142"/><path class="die1" d="M240 142H320Q312 158 280 158T240 142Z"/>' + [0, 1, 2].map(function (i) { return kuai(280, 129 - i * 26, '食', 'shi1 n' + i); }).join('') + '</g>' +
        [['财', 80, '添一块'], ['食', 280, '添一块']].map(function (x) { return '<g class="jia" data-v="' + x[0] + '" role="button" tabindex="0" aria-label="添' + x[0] + '"><rect class="hit" x="' + (x[1] - 48) + '" y="206" width="96" height="50"/><rect class="kuai" x="' + (x[1] - 34) + '" y="214" width="68" height="34" rx="6"/><text x="' + x[1] + '" y="231">' + (x[0] === '食' ? '食神' : '财') + '</text></g>'; }).join(''),
      next: function (s, v) { return v === '食' ? (+s[0] + 1) % 4 + s[1] : s[0] + (1 - s[1]); },
      paint: function (svg, s) {
        var d = Math.max(-2, Math.min(2, +s[0] - 1 - +s[1])), a = d * 7, h = Math.sin(a * Math.PI / 180) * 100;
        svg.querySelector('.liang').style.transform = 'rotate(' + a + 'deg)';
        svg.querySelector('.pz').style.transform = 'translateY(' + (-h).toFixed(1) + 'px)'; svg.querySelector('.py').style.transform = 'translateY(' + h.toFixed(1) + 'px)';
        svg.querySelectorAll('.shi1').forEach(function (g, i) { g.classList.toggle('wu1', i >= +s[0]); });
        svg.querySelector('.cai1').classList.toggle('wu1', s[1] === '0');
        svg.setAttribute('data-p', d ? d > 0 ? 'you' : 'zuo' : 'ping');
      },
      duan: function (s) {
        var a = +s[0], c = +s[1], d = a - 1 - c;
        if (d > 0) return { b: '制过头了', c: 'bad', s: '煞被压得动弹不得，也就不能替你办事。', j: ['guo'] };
        if (!d) return { b: '制得刚好', c: 'good', s: '食神克住七煞，不多不少，煞就听人使唤。' + (c ? '财给煞添了力，食神也得跟着加。' : '石头只是比方，书里没给分量。'), j: ['xing'] };
        return c ? { b: '煞又得了财', c: 'bad', s: '财会生煞，本来就重的一头更重。', j: ['duo'] } : { b: '煞没人管', c: 'bad', s: '煞专克日主。要用它，先得有食神来制。', j: ['zhi'] };
      }
    })
  ], function (ok) {
    /* 以甲为日主核对：克它的那一样与称呼 */
    var W = { 身: '木', 食: '火', 财: '土', 官: '金', 印: '水' };
    QUAN.forEach(function (k, i) { ok(G.KE[W[KEI[k]]] === W[k] && G.SHENG[W[k]] === W[QUAN[(i + 1) % 5]], k + ' 生克不合'); });
    ok(ba.shishen('甲', '丁') === '伤官' && ba.shishen('甲', '辛') === '正官', '伤官');
  });
})();
