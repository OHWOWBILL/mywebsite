// kit: zhu
/* 118 取格指诀 · 四样东西围成一圈，拿放大镜从这一样看到下一样
   s = { tab, at 眼前这一样, see 镜子停在哪, lu 走通了的, ri 日干, yue 月支, p 伤在哪一段 } */
(function () {
  'use strict';
  var G = window.GJT, ba = G.ba, ZHAN = ['官', '财', '煞', '印'];
  var ju = {
    zhu: { at: '118-005', q: '专以日干为主，配合月令', go: [1, '甲', '酉'] },
    guan: { at: '118-005', q: '逢官看财', go: [0, '官', '财'] },
    cai: { at: '118-005', q: '逢财看煞', go: [0, '财', '煞'] },
    sha: { at: '118-005', q: '逢煞看印', go: [0, '煞', '印'] },
    yin: { at: '118-005', q: '逢印看官', go: [0, '印', '官'] },
    jian: { at: '121-001', q: '所谓逢财看煞是也，见官尤妙' },
    liu: { at: '118-005', q: '一官二印三财位，四煞五食六伤官', go: [1, '戊', '酉'] },
    gen: { at: '118-002', q: '取年为根，为上祖财产，知世派之盛衰', go: [2, 0] },
    miao: { at: '118-002', q: '取月为苗，为父母，则知亲荫之有无', go: [2, 1] },
    shen: { at: '118-002', q: '日干为己身，日支为妻妾', go: [2, 2] },
    hua: { at: '118-002', q: '时为花实，为子息', go: [2, 3] }
  };
  var KEY = { 官: 'guan', 财: 'cai', 煞: 'sha', 印: 'yin' };
  /* 从哪一样|看到哪一样|结果|理 */
  var JIE = {
    官财: ['财来养官', '官星要有东西供着。财生官，官才立得久。'], 财煞: ['财有了去处', '财会生煞。煞在哪里、身扛不扛得住，先看清楚。'],
    煞印: ['印把煞化开', '煞直冲着我来。中间有印接住，煞生印，印生我。'], 印官: ['官来生印', '印是靠官星生出来的。有官，印才有源头。'],
    官煞: ['两个都来管我', '煞和官一道出现，叫混杂，官反而不清。'], 官印: ['官先自己没人养', '官能生印，也是一条路。口诀先问的，是财。'],
    财官: ['也好', '财也生官。讲正财那一篇说，见官更妙。'], 财印: ['财把印打坏', '财克印，这两样见面是相伤的。'],
    煞财: ['煞更凶了', '财生煞，等于往刀口上添力。'], 煞官: ['两个都来管我', '煞还没化开，又添一个官。'],
    印财: ['印被打坏', '财克印。印最怕的就是它。'], 印煞: ['煞也能生印', '书里讲印绶，官和煞都喜欢见。口诀先问的，是官。']
  };
  var DUAN = [['伤在根', '年是根，看上祖的家底。', 'gen'], ['伤在苗', '月是苗，看父母给不给得上力。', 'miao'], ['伤在自己', '日干是本人，日支是配偶。', 'shen'], ['伤在花果', '时是花和果，看子女。', 'hua']];
  var XY = { 官: [180, 38], 财: [264, 116], 煞: [180, 194], 印: [96, 116] }, RI = '甲乙丙戊庚壬', YUE = '酉午子卯', PY = [246, 190, 128, 54];
  function xia(z) { return ZHAN[(ZHAN.indexOf(z) + 1) % 4]; }
  function zhan(ri, yue) { var n = ba.shishen(ri, ba.cang(yue)[0]); return { n: n, z: { 正官: '官', 七煞: '煞', 正财: '财', 偏财: '财', 正印: '印', 偏印: '印' }[n] || '' }; }
  var TU = {
    官: '<path d="M-13 -4V-10C-13 -20 13 -20 13 -10V-4ZM-17 -4H17V2H-17Z"/><path d="M-17 -1C-26 -4 -32 -3 -34 1C-30 4 -23 4 -17 1M17 -1C26 -4 32 -3 34 1C30 4 23 4 17 1"/>',
    财: '<circle cy="-7" r="13"/><path class="kong" d="M-4 -11H4V-3H-4Z"/>',
    煞: '<path d="M-13 -1L14 -24L20 -24L19 -18L-6 6Z"/><path class="kong" d="M-18 -5L-2 11M-10 3L-20 12"/>',
    印: '<path d="M-5 -18H5L7 -6H-7ZM-15 -6H15V5H-15Z"/>'
  };
  function hu(a, b) {   // 沿圆的一段箭头
    var i = ZHAN.indexOf(a) * 90 - 90, f = function (d) { var t = d * Math.PI / 180; return (180 + 84 * Math.cos(t)).toFixed(1) + ' ' + (116 + 78 * Math.sin(t)).toFixed(1); };
    return 'M' + f(i + 27) + 'A84 78 0 0 1 ' + f(i + 61);
  }
  function zhong(z) { return '<g class="qg-z" data-z="' + z + '" role="button" tabindex="0" aria-label="看' + z + '" transform="translate(' + XY[z] + ')"><circle class="qg-hit" r="37"/><g class="d"><circle class="qg-q" r="33"/><g class="qg-tu" transform="translate(0 -1) scale(.86)">' + TU[z] + '</g><text y="17">' + z + '</text></g></g>'; }
  var JING = '<g class="qg-jing" role="button" tabindex="0" aria-label="放大镜，回车看下一样"><path class="bing" d="M28 28L50 50"/><circle class="qg-bo" r="39"/><circle class="qg-hit" cx="44" cy="44" r="22"/></g>';
  function shu() {
    var ye = [[136, 92], [226, 88], [150, 62], [212, 58], [122, 118], [240, 116]];
    return '<path class="di" d="M0 216H360V274H0Z"/><g class="duan" data-p="0"><path class="g" d="M180 214C180 236 176 250 168 270M180 220C160 236 140 240 118 256M180 220C200 236 222 238 246 254M180 230C190 246 196 256 200 272"/></g>' +
      '<g class="duan" data-p="1"><path class="g cu" d="M180 216C178 200 181 184 180 168"/><path class="ye" d="M178 200C158 200 150 186 148 176C166 174 178 184 178 200ZM182 186C200 186 210 174 212 162C194 160 184 170 182 186Z"/></g>' +
      '<g class="duan" data-p="2"><path class="g cu" d="M180 168C179 146 181 122 180 100M180 142C164 130 150 124 128 120M180 132C198 122 214 120 234 116"/></g>' +
      '<g class="duan" data-p="3"><path class="g" d="M180 100C178 82 166 72 150 62M180 100C186 78 200 66 212 58M180 100V44"/>' + ye.map(function (p) { return '<circle class="ye" cx="' + p[0] + '" cy="' + p[1] + '" r="13"/>'; }).join('') + [[180, 38], [150, 60], [212, 56]].map(function (p) { return '<circle class="guo" cx="' + p[0] + '" cy="' + p[1] + '" r="9"/>'; }).join('') + '</g>' +
      ['年 根', '月 苗', '日 身', '时 花实'].map(function (t, i) { return '<text class="qg-duan" data-p="' + i + '" x="52" y="' + PY[i] + '">' + t + '</text>'; }).join('') +
      '<path class="qg-gui" d="M308 40V262"/><g class="qg-dao" role="button" tabindex="0" aria-label="刑克，回车换一段"><rect class="qg-hit" x="-34" y="-30" width="72" height="60"/><g class="d"><path class="lian" d="M-96 0H-34"/><g class="qg-tu sha" transform="translate(2 8) scale(1.15)">' + TU.煞 + '</g></g></g>';
  }
  var TI = ['绕一圈', '从哪里起', '根苗花实'];

  function init(el, api) {
    var s = { tab: 0, at: '官', see: '', lu: [], ri: '甲', yue: '酉', p: 2 }, built = -1, dong = false;
    el.innerHTML = '<div class="t"></div><p class="gt-wen"></p><div class="gt-stage"><svg viewBox="0 0 360 274" role="group" aria-label="取格口诀"></svg></div><div class="gt-jie" aria-live="polite"></div>';
    var $ = function (q) { return el.querySelector(q); }, $$ = function (q) { return [].slice.call(el.querySelectorAll(q)); }, svg = $('svg');
    function key(g, f) { g.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); f(); } }); }
    function kan(z) {   // 镜子落到 z
      dong = true;
      if (s.see === xia(s.at)) s.at = s.see;            // 上一步走通了，从那里接着走
      if (z === s.at) { s.see = ''; return draw(); }
      s.see = z;
      if (z === xia(s.at)) { if (s.lu.length === 4) s.lu = []; if (s.lu.indexOf(s.at) < 0) s.lu.push(s.at); }
      draw();
    }
    function jin(p) { var b = '', d0 = 60; ZHAN.forEach(function (z) { var d = Math.hypot(p.x - XY[z][0], p.y - XY[z][1]); if (d < d0) { d0 = d; b = z; } }); return b; }
    function build() {
      built = s.tab;
      $('.t').innerHTML = api.tabs(TI, s.tab, 'data-t');
      if (s.tab === 2) {
        svg.innerHTML = shu();
        var d = $('.qg-dao');
        api.drag(d, { start: function () { dong = true; d.classList.add('na'); }, move: function (p) { var b = 0; PY.forEach(function (y, i) { if (Math.abs(p.y - y) < Math.abs(p.y - PY[b])) b = i; }); if (b !== s.p) { s.p = b; draw(); } d.style.transform = 'translate(308px,' + Math.max(44, Math.min(256, p.y)) + 'px)'; }, end: function () { d.classList.remove('na'); draw(); } });
        key(d, function () { s.p = (s.p + 1) % 4; draw(); });
        return;
      }
      svg.innerHTML = G.DEFS + '<ellipse class="qg-huan" cx="180" cy="116" rx="84" ry="78"/><g class="qg-lu"></g>' + ZHAN.map(zhong).join('') + (s.tab ? '<g class="qg-yue" role="button" tabindex="0" aria-label="换月令"><rect class="qg-hit" x="140" y="80" width="80" height="74"/><text class="da" x="180" y="108"></text><text class="xiao" x="180" y="137">月令，点换</text></g>' + RI.split('').map(function (k, i) { return '<g class="qg-ri gt-node wx-' + G.GWX[k] + '" data-r="' + k + '" data-go="1" role="button" tabindex="0" aria-label="日干' + k + '" transform="translate(' + (35 + i * 58) + ' 252)"><rect class="qg-hit" x="-29" y="-22" width="58" height="46"/><circle r="19"/><text>' + k + '</text></g>'; }).join('') : JING);
      if (!s.tab) {
        var j = $('.qg-jing'), o, far;
        api.drag(j, {
          start: function (p) { dong = true; var c = s.see ? XY[s.see] : [180, 116]; o = [p.x - c[0], p.y - c[1]]; far = 0; j.classList.add('na'); },
          move: function (p) { var x = p.x - o[0], y = p.y - o[1]; far = Math.max(far, Math.hypot(x - (s.see ? XY[s.see][0] : 180), y - (s.see ? XY[s.see][1] : 116))); j.style.transform = 'translate(' + x + 'px,' + y + 'px)'; var z = jin({ x: x, y: y }); $$('.qg-z').forEach(function (g) { g.classList.toggle('jin', g.dataset.z === z); }); },
          end: function (p, e) { j.classList.remove('na'); $$('.qg-z').forEach(function (g) { g.classList.remove('jin'); }); var z = jin({ x: p.x - o[0], y: p.y - o[1] }); if (e.type !== 'pointercancel' && far > 8 && z && z !== s.see) kan(z); else draw(); }
        });
        key(j, function () { kan(xia(s.see === xia(s.at) ? s.see : s.at)); });
        $$('.qg-z').forEach(function (g) { g.addEventListener('click', function () { if (g.dataset.z !== s.see) kan(g.dataset.z); }); key(g, function () { kan(g.dataset.z); }); });
      } else {
        $$('.qg-z').forEach(function (g) { g.removeAttribute('role'); g.removeAttribute('tabindex'); });
        $$('.qg-ri').forEach(function (g) { var f = function () { s.ri = g.dataset.r; draw(); }; g.addEventListener('click', f); key(g, f); });
        var y = $('.qg-yue'), h = function () { s.yue = YUE[(YUE.indexOf(s.yue) + 1) % 4]; draw(); };
        y.addEventListener('click', h); key(y, h);
      }
    }
    function draw() {
      if (built !== s.tab) build();
      svg.classList.toggle('hint', !dong);
      var R, w;
      if (s.tab === 0) {
        var ok = s.see && s.see === xia(s.at), man = ok && s.lu.length === 4, c = s.see ? XY[s.see] : [180, 116];
        w = man ? '一圈走完，又回到起头那一样。' : ok ? '接着从「' + s.see + '」出发，把镜子拖到它该看的下一样。' : '手上是「' + s.at + '」。拖放大镜去找它最想见的那一样。';
        $('.qg-lu').innerHTML = s.lu.map(function (z) { return '<g class="gt-link is-sheng"><path d="' + hu(z, xia(z)) + '" marker-end="url(#gt-sheng)"/></g>'; }).join('') + (s.see && !ok ? (function () { var a = XY[s.at], b = XY[s.see], r = G.arrow(a[0], a[1], b[0], b[1], 36, 46, 0); return '<g class="gt-link is-off"><path d="' + r.d + '" marker-end="url(#gt-off)"/></g>'; })() : '');
        $$('.qg-z').forEach(function (g) { var z = g.dataset.z; g.classList.toggle('on', z === s.at); g.classList.toggle('dao', z === s.see); g.classList.toggle('tong', s.lu.indexOf(z) >= 0 || ok && z === s.see); });
        $('.qg-jing').style.transform = 'translate(' + c[0] + 'px,' + c[1] + 'px) scale(' + (s.see ? 1 : .72) + ')';
        $('.qg-jing').classList.toggle('bu', !!s.see && !ok);
        var q = s.see && JIE[s.at + s.see];
        R = q ? [ok ? 'good' : s.see === '官' && s.at === '财' ? 'good' : /^(官印|印煞)$/.test(s.at + s.see) ? '' : 'bad', man ? '首尾相接' : q[0], q[1] + (man ? '四样互相找，缺哪样看哪样。' : ''), ok ? [KEY[s.at]] : s.at + s.see === '财官' ? ['jian'] : [KEY[s.at]], !ok && s.at + s.see !== '财官'] :
          ['', '只有「' + s.at + '」还不够', '月令给了一样，格还没成。要看旁边有没有配得上的。', [KEY[s.at]]];
      } else if (s.tab === 1) {
        var x = zhan(s.ri, s.yue), n = x.z && xia(x.z);
        w = '换一换下面的日干。月令没动，起头那一样却变了。';
        $('.da').textContent = s.yue; $('.da').setAttribute('class', 'da wx-' + G.ZWX[s.yue]);
        $$('.qg-ri').forEach(function (g) { g.classList.toggle('on', g.dataset.r === s.ri); });
        $('.qg-lu').innerHTML = n ? '<g class="gt-link is-sheng"><path d="' + hu(x.z, n) + '" marker-end="url(#gt-sheng)"/></g>' : '';
        $$('.qg-z').forEach(function (g) { var z = g.dataset.z; g.classList.toggle('on', z === x.z); g.classList.toggle('tong', z === n); g.classList.toggle('an', z !== x.z && z !== n); });
        R = n ? ['good', s.ri + '日见' + s.yue + '，是' + x.n, '从「' + x.z + '」起头，接下去看有没有「' + n + '」。', ['zhu']] :
          ['dim', s.ri + '日见' + s.yue + '，是' + x.n, /食|伤/.test(x.n) ? '歌里把它列作第五、第六，这四句口诀没有说它。' : '和日主同类，不在这四样里，要到别的柱上找。', /食|伤/.test(x.n) ? ['liu'] : ['zhu']];
      } else {
        w = '把刀上下拖，看伤到树的哪一段，应在哪个人。';
        $$('.duan, .qg-duan').forEach(function (g) { g.classList.toggle('shang', +g.dataset.p === s.p); });
        $('.qg-dao').style.transform = 'translate(308px,' + PY[s.p] + 'px)';
        var D = DUAN[s.p]; R = ['bad', D[0], D[1] + '这一段受了刑克，先从这里想起。', [D[2]]];
      }
      $('.gt-wen').textContent = w;
      $('.gt-jie').innerHTML = '<b class="' + R[0] + '">' + R[1] + '</b>' + (R[4] ? '<span class="gt-tong">通用</span>' : '') + '<p>' + R[2] + '</p>';
      api.light(R[3]);
    }
    el.addEventListener('click', function (ev) { var t = ev.target.closest('[data-t]'); if (!t) return; s.tab = +t.dataset.t; dong = false; draw(); $('[data-t="' + s.tab + '"]').focus({ preventScroll: true }); });
    draw();
    return { go: function (v) { dong = true; s.tab = v[0]; if (!v[0]) { s.at = v[1]; s.see = v[2]; s.lu = [v[1]]; } else if (v[0] === 1) { s.ri = v[1]; s.yue = v[2]; } else s.p = v[1]; draw(); } };
  }
  function test(ok, text) {
    ZHAN.forEach(function (z) { ok(text['118-005'].indexOf('逢' + z + '看' + xia(z)) >= 0, z + ' 下一样'); ZHAN.forEach(function (y) { if (y !== z) ok(JIE[z + y], z + y); }); });
    ok(zhan('甲', '酉').z === '官' && zhan('乙', '酉').z === '煞' && zhan('丙', '酉').z === '财' && zhan('壬', '酉').z === '印' && !zhan('戊', '酉').z && !zhan('庚', '酉').z, '酉月六干');
    var on = {}; RI.split('').forEach(function (r) { YUE.split('').forEach(function (y) { on[zhan(r, y).z] = 1; }); }); ok(ZHAN.every(function (z) { return on[z]; }), '四样都起得到');
    Object.keys(ju).forEach(function (k) { var g = ju[k].go; if (!g) return; if (!g[0]) ok(KEY[g[1]] === k && xia(g[1]) === g[2], k); if (g[0] === 2) ok(DUAN[g[1]][2] === k, k); });
  }
  G.def('118', { zhi: '取格要成对地看：官找财，财找煞，煞找印，印找官。', ju: ju, init: init, test: test });
})();
