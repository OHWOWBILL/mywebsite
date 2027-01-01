// kit: zhu
/* 125 时墓论／羊刃诸格 · 刃画成刀，煞画成矛，财画成钱袋。
   题 0 同一把刀给弱的人、旺的人；题 1 刀与矛要成对；题 2 冲刃的流年（四柱）；题 3 时墓画成一口锁着的箱子 */
(function () {
  'use strict';
  var G = window.GJT, ba = G.ba;
  var ZHI = '刃是刀：身弱拿它护身，身旺再添，反伤自己。';
  var ju = {
    wugen: { at: '125-013', q: '无根伤官七煞，天干透比为助', go: [0, 'ruo'] },
    liang: { at: '125-013', q: '轻重较量，所见如此', go: [0, ''] },
    fan:   { at: '125-030', q: '不宜羊刃天干透，运至重逢又反凶', go: [0, 'wang'] },
    wuren: { at: '125-069', q: '煞无刃不显', go: [1, '01'] },
    wusha: { at: '125-069', q: '刃无煞不威', go: [1, '10'] },
    quan:  { at: '125-069', q: '刃煞俱全，非常人有之', go: [1, '11'] },
    cai:   { at: '125-033', q: '四柱中不要入财乡，最怕冲羊刃', go: [1, '10'] },
    li:    { at: '125-054', q: '壬见子为刃，戊土为七煞', go: [2, {}] },
    chong: { at: '125-064', q: '壬子休言忌马宫，午宫犹怕子来冲', go: [2, { put: { l: '丙午' } }] },
    he:    { at: '125-074', q: '羊刃嫌冲合岁君，流年遇此主灾速', go: [2, { put: { l: '辛丑' } }] },
    chongf: { at: '125-069', q: '若命中原有煞刃，岁运又逢之，其祸非常', go: [2, { put: { l: '壬子' } }] },
    xi:    { at: '125-069', q: '喜偏官七煞印绶', go: [2, { put: { l: '庚戌' } }] },
    suo:   { at: '125-001', q: '少年不发墓中人也', go: [3, '00'] },
    yao:   { at: '125-010', q: '要知何物能开库，刑冲破害是钥匙', go: [3, '10'] },
    ya:    { at: '125-005', q: '不遇刑冲遭压伏，定然不发少年人', go: [3, '01'] },
    po:    { at: '125-001', q: '必待有物以破之，则发福也浅', go: [3, '11'] }
  };

  /* —— 物象 —— */
  function P(c, d) { return '<path class="' + c + '" d="' + d + '"/>'; }
  /* 刀：手柄在原点，刀尖朝上 */
  var DAO = P('dao-b', 'M-4 -11C-7 -32 -6 -52 9 -74C12 -48 11 -28 5 -11Z') + P('dao-j', 'M1 -15C0 -34 2 -50 7 -63') + P('dao-h', 'M-10 -11H11') + P('dao-h bing', 'M0 -11V12');
  var DAI = '<g class="dai">' + P('dai-b', 'M-7 -14L-11 -25Q0 -20 11 -25L7 -14Q25 0 20 20Q17 29 0 29T-20 20Q-25 0 -7 -14Z') + P('dai-x', 'M-9 -14H9') + P('lie', 'M4 -12L-5 2L6 10L-2 28') + '<text y="9">财</text></g>';
  var MAO = P('mao-g', 'M8 0H190') + P('mao-t', 'M-22 0L8 -9L3 0L8 9Z') + P('mao-y', 'M10 -3Q20 4 14 15M14 -3Q26 4 21 14');
  /* 人：k 弱、旺 */
  function ren(k) {
    return k === 'ruo' ? P('pao', 'M-9 -52L-17 0H17L9 -52Q0 -58 -9 -52Z') + '<circle class="tou" cy="-69" r="11"/>' + P('shou', 'M7 -46L30 -36')
      : P('pao', 'M-20 -62L-29 0H29L20 -62Q0 -72 -20 -62Z') + '<circle class="tou" cy="-85" r="14"/>' + P('shou', 'M17 -56L38 -46');
  }
  /* 可拖的东西：at {键:[x,y]}，松手落到最近的去处；点一下换下一处 */
  function tuo(svg, sel, at, get, set) {
    var g = svg.querySelector(sel), ks = Object.keys(at), d;
    function seat() { var p = at[get()]; g.style.transform = 'translate(' + p[0] + 'px,' + p[1] + 'px)'; }
    function done() { svg.classList.remove('hint'); }
    function next() { set(ks[(ks.indexOf(get()) + 1) % ks.length]); seat(); }
    G.drag(g, {
      start: function (p) { var q = at[get()]; d = { x: p.x - q[0], y: p.y - q[1], x0: p.x, y0: p.y, go: false }; done(); },
      move: function (p) {
        if (!d.go && Math.hypot(p.x - d.x0, p.y - d.y0) < 6) return;
        d.go = true; g.classList.add('na');
        g.style.transform = 'translate(' + (p.x - d.x).toFixed(1) + 'px,' + (p.y - d.y).toFixed(1) + 'px)';
      },
      end: function (p) {
        g.classList.remove('na');
        if (!d.go) return next();
        var x = p.x - d.x, y = p.y - d.y, b = ks[0], m = 1e9;
        ks.forEach(function (k) { var v = Math.hypot(at[k][0] - x, at[k][1] - y); if (v < m) { m = v; b = k; } });
        set(b); seat();
      }
    });
    g.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); done(); next(); } });
    return seat;
  }
  function T(c, name, inner, hit) { return '<g class="tuo ' + c + '" role="button" tabindex="0" aria-label="' + name + '"><g class="dou">' + inner + '</g>' + hit + '</g>'; }
  function R(x, y, w, h) { return '<rect class="hit" x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '"/>'; }
  /* 一幅物象台：tu 画，jian 装可拖物，duan(s) 断，all 各态 */
  function wu(o) {
    return {
      t: o.t,
      init: function (el, api) {
        var s = o.all[0];
        el.innerHTML = '<p class="gt-wen">' + o.w + '</p><div class="gt-stage"><svg class="hint ' + o.c + '" viewBox="0 0 360 232" role="group" aria-label="' + o.t + '">' + o.tu + '</svg></div><div class="gt-jie" aria-live="polite"></div>';
        var svg = el.querySelector('svg'), seats = o.jian(svg, function () { return s; }, function (v) { if (v !== s) { s = v; draw(); } });
        function draw() {
          var D = o.duan(s);
          svg.setAttribute('data-s', s);
          el.querySelector('.gt-jie').innerHTML = '<b class="' + (D.c || 'dim') + '">' + D.b + '</b>' + (D.tong ? '<span class="gt-tong">通用</span>' : '') + '<p>' + D.s + '</p>';
          api.light(D.j);
        }
        seats.forEach(function (f) { f(); }); draw();
        return { go: function (v) { s = v[1]; svg.classList.remove('hint'); seats.forEach(function (f) { f(); }); draw(); } };
      },
      test: function (ok) {
        o.all.forEach(function (s) { var D = o.duan(s); ok(D && D.b && D.s && D.j.every(function (k) { return ju[k]; }), o.t + ' ' + s + ' 无断'); });
      },
      dian: function (g) { return o.all.indexOf(g) >= 0 && o.duan(g).j; }
    };
  }
  var DI = P('di', 'M0 202H360');
  function bit(i, get, set) { return [function () { return get()[i]; }, function (v) { var s = get(); set(i ? s[0] + v : v + s[1]); }]; }

  var ti = [
    wu({ t: '一把刀给谁', c: 'w0', all: ['', 'ruo', 'wang'], w: '中间有一把刀。拖给左边的弱者，再拖给右边的旺者。',
      tu: DI + '<g class="ren ruo" transform="translate(92 202)"><g class="shen"><g transform="scale(-1 1)">' + ren('ruo') + '</g></g></g><g class="mao" transform="translate(0 0)"><g class="m">' + '<g transform="translate(74 144) scale(-1 1)">' + MAO + '</g></g></g>' +
        '<g class="ren wang" transform="translate(262 202)"><g class="shen">' + ren('wang') + '<g transform="translate(40 -44) rotate(8)">' + DAO + '</g></g></g><g transform="translate(322 172)">' + DAI + '</g>' +
        '<text class="ming" x="92" y="219">身弱</text><text class="ming" x="262" y="219">身旺</text>' + T('dao', '刀', '<g class="zhuan">' + DAO + R(-22, -80, 46, 102) + '</g>', ''),
      jian: function (svg, get, set) { return [tuo(svg, '.dao', { '': [174, 110], ruo: [62, 168], wang: [226, 148] }, get, set)]; },
      duan: function (s) {
        return s === 'ruo' ? { b: '有了依靠', c: 'good', s: '日主无根，又碰上伤官七煞。来一个同类帮他，矛就架住了。', j: ['wugen'] }
          : s === 'wang' ? { b: '反伤自己', c: 'bad', s: '他本来就有刀。再添一把，没有对手可砍，劈开的是自家钱袋。', j: ['fan'] }
          : { b: '先看人弱还是旺', c: '', s: '左边的人没有根，矛已经顶到身上。右边的人身壮，手里本来就有一把刀。', j: ['liang'] };
      } }),
    wu({ t: '刀要有对手', c: 'w1', all: ['01', '11', '10', '00'], w: '矛是七煞。把地上的刀交到他手里，再把矛推远。',
      tu: DI + '<g transform="translate(62 172)">' + DAI + '</g><g class="ren" transform="translate(140 202)"><g class="shen">' + ren('wang') + '</g></g>' +
        T('mao', '矛，七煞', MAO + '<text class="zi" x="60" y="-18">煞</text>', R(-26, -32, 200, 60)) + T('dao', '刀，羊刃', '<g class="zhuan">' + DAO + R(-22, -80, 46, 102) + '</g>', ''),
      jian: function (svg, get, set) {
        var a = bit(0, get, set), b = bit(1, get, set);
        return [tuo(svg, '.mao', { 1: [190, 126], 0: [272, 126] }, b[0], b[1]), tuo(svg, '.dao', { 0: [236, 190], 1: [180, 158] }, a[0], a[1])];
      },
      duan: function (s) {
        return {
          '01': { b: '只有煞，受制于人', c: 'bad', s: '矛直指着他，手里没有东西挡。', j: ['wuren'] },
          11: { b: '刃煞俱全，贵', c: 'good', s: '刀架住矛，矛也管住刀。两件凶物互相牵制，都成了本事。', j: ['quan'] },
          10: { b: '只有刃，劈自家的财', c: 'bad', s: '对手一走，刀闲下来，就落到旁边的钱袋上。所以刃也怕财。', j: ['wusha', 'cai'] },
          '00': { b: '两样都没有', c: '', s: '没有刀也没有矛，不论这一格。', j: ['wuren', 'wusha'] }
        }[s];
      } }),
    { t: '冲刃的流年', w: '月支子水是壬的刃。把一个流年拖到右边空柱，看它动不动这把刀。', note: '书中例：不花平章。流年是补的。',
      pan: { zhu: ['乙卯', '戊子', '壬戌', '壬寅'], nian: '', tray: [{ t: '丙午', lab: '冲' }, { t: '辛丑', lab: '合' }, { t: '壬子', lab: '重逢' }, { t: '庚戌', lab: '煞印' }], di: true },
      duan: function (S) {
        return {
          '': { b: '刃有煞管着', c: 'good', s: '子是壬水的刃，旺得很；头上坐着戊土七煞，正好管住它。', j: ['li'], links: 'y.g×y.癸', marks: { 'y.z': 'good', 'y.g': 'good' } },
          丙午: { b: '刃被冲动', c: 'bad', s: '刀好好收着，这一年被人一撞，出了鞘。午又是壬水的财，更怕。', j: ['chong'], links: 'y.z!l.z', marks: { 'y.z': 'hurt', 'l.z': 'bad' } },
          辛丑: { b: '刃被合动', c: 'bad', s: '丑来合子。书里把冲与合放在一起嫌，合也是动了这把刀。', j: ['he'], links: 'y.z=l.z', marks: { 'y.z': 'hurt', 'l.z': 'bad' } },
          壬子: { b: '刃上加刃', c: 'bad', s: '命里已有刃煞，流年又来一把，原来的分寸就破了。', j: ['chongf'], links: '', marks: { 'y.z': 'bad', 'l.z': 'bad' } },
          庚戌: { b: '煞印来，安稳', c: 'good', s: '戌里戊土是煞，庚金是印，都是刃喜欢见的，子水没有被动到。', j: ['xi'], links: 'l.戊×y.癸', marks: { 'y.z': 'good', 'l.戊': 'good', 'l.g': 'good' } }
        }[S.put.l || ''];
      } },
    wu({ t: '时墓开库', c: 'w3', all: ['00', '10', '01', '11'], w: '财官落在时支墓库，像锁在箱里。把钥匙拖到锁上，再压一块石头。',
      tu: DI + '<g class="guang">' + P('', 'M130 128L104 62M156 122L146 50M204 122L214 50M230 128L256 62') + '</g>' + P('xiang', 'M108 134H252V202H108Z') + '<g class="bao"><circle cx="156" cy="128" r="17"/><text x="156" y="127">财</text><circle cx="204" cy="128" r="17"/><text x="204" y="127">官</text></g>' +
        P('xiang mian', 'M108 142H252V202H108Z') + P('feng', 'M128 142V202M232 142V202') + '<g class="gai">' + P('xiang', 'M102 142V126Q102 108 122 108H238Q258 108 258 126V142Z') + P('feng', 'M128 108V142M232 108V142') + '</g>' +
        '<g class="suo">' + P('suo-l', 'M171 152V143Q180 131 189 143V152') + P('suo-b', 'M165 151H195V176H165Z') + P('kong', 'M180 159V168') + '</g>' +
        T('shi', '石头，压住', P('shi-b', 'M-34 18L-38 -2L-22 -18L14 -20L36 -6L34 18Z') + '<text>压</text>', R(-42, -26, 84, 50)) +
        T('yao', '钥匙，刑冲破害', P('yao-b', 'M-10 0H26M18 0V9M26 0V11') + '<circle class="yao-b" cx="-19" r="9"/><text class="zi2" x="0" y="23">刑冲破害</text>', R(-34, -18, 72, 52)),
      jian: function (svg, get, set) {
        var a = bit(0, get, set), b = bit(1, get, set);
        return [tuo(svg, '.shi', { 0: [310, 184], 1: [180, 90] }, b[0], b[1]), tuo(svg, '.yao', { 0: [48, 168], 1: [150, 168] }, a[0], a[1])];
      },
      duan: function (s) {
        return {
          '00': { b: '锁着，少年不发', c: '', s: '财官就在里面，只是拿不出来。', j: ['suo'] },
          10: { b: '库开，财官可用', c: 'good', s: '辰戌丑未是库，来一个字刑它冲它，锁就开了。', j: ['yao'] },
          '01': { b: '压住，更不发', c: 'bad', s: '锁没开，上头还有一个字克着里面的财官。', j: ['ya'] },
          11: { b: '开了，发得浅', c: '', s: '先要费力破掉压着的东西，力气用去一半。', j: ['po'] }
        }[s];
      } })
  ];

  function sub(i) { var o = {}; Object.keys(ju).forEach(function (k) { o[k] = { at: ju[k].at, q: ju[k].q }; if (ju[k].go[0] === i) o[k].go = [0, ju[k].go[1]]; }); return o; }
  var bu = ti.map(function (x, i) { return x.init ? x : G.zhuTai({ zhi: ZHI, ju: sub(i), ti: [x] }); });

  G.def('125', {
    zhi: ZHI, ju: ju,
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
      Object.keys(ju).forEach(function (k) { var g = ju[k].go, b = bu[g[0]]; if (b.dian) ok((b.dian(g[1]) || []).indexOf(k) >= 0, k + ' 去处不点亮本句'); });
      ok(ba.cs('壬', '子') === '帝旺' && ba.shishen('壬', '戊') === '七煞' && ba.shishen('壬', '丙') === '偏财' && ba.shishen('壬', '庚') === '偏印', '壬刃十神不合');
      ok(ba.chong('子', '午') && ba.liuhe('子', '丑'), '冲合不合');
    }
  });
})();
