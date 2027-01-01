/* 104 五行元理消息赋／五行生克赋 · 炉火、斧子、树
   整篇只证一件事：克不克得动，看隔着什么、两边谁重。四题四景，把隔开的、沉住的拿出来再试。 */
(function () {
  'use strict';
  var ju = {
    ge:    { at: '104-013', q: '火隔水不能溶金', go: [0, { 水: 'mid' }] },
    lu:    { at: '104-013', q: '顽金，最喜红炉煅炼', go: [0, { 水: 'bian' }] },
    chen:  { at: '104-013', q: '金沉水岂能克木', go: [1, { 斧: 'shui' }] },
    chuan: { at: '104-013', q: '甲乙欲成一块，须加穿击之功', go: [1, { 斧: 'mu' }] },
    chu:   { at: '104-013', q: '樗木不禁利斧', go: [2, { 斧: 'chu' }] },
    dong:  { at: '104-013', q: '栋梁材求斧斤为友', go: [2, { 斧: 'dong' }] },
    que:   { at: '104-013', q: '木盛能令金自缺', go: [2, { 斧: 'lin' }] },
    li:    { at: '104-013', q: '生克制化，理取不一', go: [2, {}] },
    zhu:   { at: '104-013', q: '真珠最怕明炉', go: [3, { 珠: 'lu' }] },
    jian:  { at: '104-013', q: '剑载成功，遇火乡而反害', go: [3, { 剑: 'lu' }] },
    gang:  { at: '104-013', q: '寸金尺铁，气用刚柔', go: [3, {}] }
  };
  function P(c, d) { return '<path class="' + c + '" d="' + d + '"/>'; }
  function G(x, y, g, k, c) { return '<g' + (c ? ' class="' + c + '"' : '') + ' transform="translate(' + x + ' ' + y + ')' + (k ? ' scale(' + k + ')' : '') + '">' + g + '</g>'; }
  function X(c, x, y, t) { return '<text class="' + c + '" x="' + x + '" y="' + y + '">' + t + '</text>'; }
  var HUO = P('huo', 'M0 0C-26 0 -34 -20 -26 -40C-20 -54 -14 -56 -14 -72C-2 -64 4 -54 5 -44C10 -48 12 -52 12 -58C26 -44 32 -24 22 -10C17 -2 8 0 0 0Z') + P('xin', 'M0 -2C-12 -2 -15 -14 -9 -24C-5 -31 -2 -33 -2 -40C6 -34 13 -22 10 -11C8 -4 5 -2 0 -2Z');
  var CHAI = P('mu', 'M-34 -4L30 6V12L-34 4ZM34 -4L-30 6V12L34 4Z');
  /* 斧：刃朝右，原点在柄中 */
  var FU = P('bing', 'M-7 32L5 -30') + '<g class="fu">' + P('jin', 'M-1 -32L24 -37C31 -25 30 -12 25 -4L-3 -14Z') + P('ge lie', 'M29 -28L19 -24L27 -18') + '</g>';
  function shu(k) { return P('gan', 'M-6 0C-4 -24 -5 -40 -2 -62H4C5 -40 5 -24 8 0Z') + P('zhi', 'M1 -46L-22 -66M2 -50L24 -72') + '<g class="ye">' + [[-24, -72, 17], [0, -92, 21], [25, -78, 17], [-10, -74, 15], [12, -70, 14], [-22, -92, 12], [22, -97, 12]].map(function (c) { return '<circle cx="' + c[0] + '" cy="' + c[1] + '" r="' + c[2] + '"/>'; }).join('') + '</g>'; }
  var DI = P('di', 'M0 176H360V260H0Z');
  var T = [
    { t: '隔着水', w: '炉火想熔那块金，中间挡着一缸水。把水缸拖开。', h: 236, qi: { 水: 'mid' }, ding: 1,
      jing: DI + P('ge she', 'M78 170C110 146 122 104 166 112C158 120 160 126 168 128C186 110 212 98 240 108C230 114 232 122 242 124C258 116 276 116 292 126C272 130 262 140 250 146C216 164 130 178 78 170Z') + G(70, 172, HUO, 1.35, 'lu') + G(70, 172, CHAI, 1.1) +
        G(290, 176, P('zhen', 'M-36 0L-28 -14H-14V-26H-34V-36H34V-26H14V-14H28L36 0Z') + '<g class="ding">' + P('jin', 'M-30 -36L-22 -58H22L30 -36Z') + P('jin', 'M-22 -58L-14 -66H30L22 -58ZM22 -58L30 -66L38 -44L30 -36Z') + '</g>' + '<g class="ge rong">' + P('ye-jin', 'M-36 -36C-34 -46 -18 -50 0 -48C20 -51 36 -46 38 -36L34 -36C34 -22 30 -22 30 -34H-20C-20 -12 -26 -12 -26 -34Z') + '</g>') +
        G(128, 84, P('ge qi', 'M0 14C-7 6 7 0 0 -8S7 -22 0 -30M16 12C9 4 23 -2 16 -10S23 -24 16 -32')) + X('ming', 70, 206, '火') + X('ming', 290, 206, '金'),
      tok: { 水: { h: [180, 130], r: 44, d: [0, 18], n: '水缸', g: P('gang', 'M-34 -30C-46 -8 -40 24 -24 42H24C40 24 46 -8 34 -30Z') + P('shui', 'M-37 -20C-24 -28 -14 -14 0 -20S26 -26 37 -20C43 -2 37 24 23 40H-23C-37 24 -43 -2 -37 -20Z') + P('kou', 'M-38 -32H38') + X('zi', 0, 10, '水') } },
      seat: { mid: [180, 130], bian: [180, 190] } },
    { t: '沉在水底', w: '斧子沉在水里，砍不到岸上的树。捞起来拖到树上。', h: 236, qi: { 斧: 'shui' }, ding: 1,
      jing: P('di', 'M168 168C196 160 230 160 360 160V236H0V212H130C150 206 152 180 168 168Z') + P('tang2', 'M0 212H130C150 206 152 180 166 169L160 148H0Z') + G(276, 164, '<g class="dao">' + shu() + P('ge kou2', 'M-6 -29L3 -22L-7 -14Z') + '</g>', 1.15),
      qian: '<g class="qian">' + P('shui mian', 'M0 128q14 -8 28 0t28 0t28 0t28 0t28 0q12 -5 22 6C160 166 152 180 148 190C140 208 136 210 130 212H0Z') + '</g>',
      tok: { 斧: { h: [80, 178], r: 40, d: [22, -22], n: '斧子', g: FU } }, seat: { shui: [80, 178], mu: [232, 132] } },
    { t: '三种木', w: '同一把斧。拖去砍樗木，砍栋梁，再砍一片密林。', h: 246, qi: {}, solo: 1,
      jing: DI + '<g data-w="chu">' + G(62, 176, '<g class="dao xiu">' + P('gan', 'M-8 0C-12 -20 2 -34 -8 -58L-2 -62C4 -48 10 -44 4 -26C2 -14 8 -8 8 0Z') + P('zhi', 'M-2 -52C-10 -66 -24 -62 -30 -74M0 -40C12 -50 14 -60 24 -62M-6 -60C-4 -72 2 -76 2 -84') + P('dong', 'M-3 -24C-7 -20 -5 -12 0 -12C4 -14 2 -24 -3 -24Z') + '</g>') + '</g>' +
        G(180, 176, '<g class="zhili">' + P('gan', 'M-9 0L-7 -112H7L9 0Z') + P('zhi', 'M-6 -84L-24 -96M6 -92L24 -106M-5 -66L-20 -76') + '<g class="ye"><circle cx="0" cy="-118" r="18"/><circle cx="-22" cy="-102" r="14"/><circle cx="23" cy="-110" r="14"/></g></g>' + '<g class="ge wu">' + P('liang', 'M-42 0V-54M42 0V-54M0 -54V-78M-56 -46L0 -82L56 -46M-46 -54H46M-42 -28H42') + '</g>') +
        G(276, 174, shu(), .82, 'lin') + G(326, 174, shu(), .82, 'lin') + G(300, 178, shu(), 1, 'lin') +
        X('ming', 62, 196, '樗木') + X('ming', 180, 196, '栋梁') + X('ming', 300, 196, '密林'),
      tok: { 斧: { h: [118, 212], r: 36, d: [14, -20], n: '斧子', g: '<g transform="rotate(14) scale(.9)">' + FU + '</g>' } }, seat: { chu: [32, 138], dong: [140, 128], lin: [246, 132] } },
    { t: '一炉火', w: '金也分几种。把顽金、真珠、成剑，轮流拖进炉里。', h: 246, qi: {}, solo: 1,
      jing: DI + G(180, 158, HUO, 1.9, 'lu') + P('lu2', 'M112 148H248L236 186H124ZM128 186L120 198M232 186L240 198') + X('ming', 62, 226, '顽金') + X('ming', 180, 226, '真珠') + X('ming', 298, 226, '成剑'),
      tok: {
        顽金: { h: [62, 184], d: [20, -18], r: 30, g: '<g class="hua">' + P('shi', 'M-24 12L-20 -10L-4 -20L14 -14L24 4L16 16L-10 18Z') + P('wen2', 'M-10 -8L0 0L-6 10M6 -10L12 2') + '</g><g class="ge cheng">' + P('jin liangj', 'M-22 -16H22L16 8C12 16 -12 16 -16 8ZM-10 14L-14 22M10 14L14 22M0 15V22M-16 -16V-24H-8V-16M8 -16V-24H16V-16') + '</g>' },
        珠: { h: [180, 206], n: '真珠', r: 26, g: '<circle class="zhu" r="13"/>' + P('wen3', 'M-6 -4A8 8 0 0 1 0 -8') + P('ge lie', 'M-3 -13L3 -5L-4 2L4 13M3 -5L10 -6') },
        剑: { h: [298, 184], n: '成剑', r: 32, g: '<g class="hua">' + P('jin', 'M-4 14V-22L0 -30L4 -22V14Z') + '</g><g class="ge wan">' + P('jin re', 'M-4 14C-6 0 -4 -8 6 -14C14 -18 18 -12 16 -4L11 -6C11 -10 6 -6 4 0C3 6 4 10 4 14Z') + '</g>' + P('bing', 'M-11 15H11M0 16V27') } },
      seat: { lu: [180, 118] } }
  ];
  function duan(s) {
    var t = s[0], a = s[1];
    if (t === 0) return a.水 === 'bian' ? { c: 1, k: 'tong', b: '金熔了', p: '炉火没有换，只拿走中间的水，力就到得了。粗硬的金要见红炉，才成得了器。', j: ['lu'] }
      : { c: -1, k: 'ge0', b: '火够不着金', p: '火本来克金。水横在当中，火先被水克住，金一点没动。', j: ['ge'] };
    if (t === 1) return a.斧 === 'mu' ? { c: 1, k: 'kan', b: '金能克木了', g: '离水一层，通用', p: '同一把斧，出了水才使得上力。木要成材，本来就等金来穿击。', j: ['chuan'] }
      : { c: -1, k: '', b: '有斧等于没斧', p: '金生水，金沉在水里，力气都泄掉了，谈不上克木。', j: ['chen'] };
    if (t === 2) return a.斧 === 'chu' ? { c: -1, k: 'chu', b: '一碰就倒', p: '樗木不成材，又松又空，禁不起利斧。弱的见克，是害。', j: ['chu'] }
      : a.斧 === 'dong' ? { c: 1, k: 'dong', b: '砍了才成材', p: '木正旺又笔直，要借斧子才做得成梁柱。旺的见克，是用。', j: ['dong'] }
      : a.斧 === 'lin' ? { c: -1, k: 'lin', b: '斧子先崩了口', p: '木太多，一把斧砍不动，反把刃口崩缺。克人的一方也会受伤。', j: ['que'] }
      : { c: 0, k: '', b: '先看砍的是谁', p: '金克木是死规矩，落到哪种木上，结果各不一样。', j: ['li'] };
    return a.顽金 ? { c: 1, k: 'cheng3', b: '炼成器', p: '又粗又硬的金，没有火就做不成东西。这时候克它，是成全它。', j: ['lu'] }
      : a.珠 ? { c: -1, k: 'zhu3', b: '一烧就裂', p: '同样属金，珠子又小又润，经不住明火。', j: ['zhu'] }
      : a.剑 ? { c: -1, k: 'jian3', b: '前功尽弃', p: '剑已经打成，再走火乡，反把好东西烧坏。', j: ['jian'] }
      : { c: 0, k: '', b: '都叫金，耐不耐火不同', p: '克来得是时候叫炼，来错了叫伤。先认清是哪种金。', j: ['gang'] };
  }
  /* 台架：一题一景。s = [题, {物: 处}]，'' 是手边；景只建一次，之后换 class 与位置。
     题 { t 名, w 问, h 高, qi 起手, jing 景, tok {物: {h 手边处, g 画, n 名, d 提示往哪动}}, seat {处: [x, y]}, solo 一次只放一件, swap 对调, ding 无手边, rail 沿线走 } */
  function init(el, api) {
    var s = [0, T[0].qi], built = -1, moved = false, svg, na = '';
    el.innerHTML = '<div class="t-tabs"></div><p class="gt-wen"></p><div class="gt-stage"></div><div class="gt-jie" aria-live="polite"></div>';
    var $ = function (q) { return el.querySelector(q); }, C = function (o) { return Object.assign({}, o); };
    function build() {
      var t = T[s[0]];
      built = s[0];
      $('.t-tabs').innerHTML = api.tabs(T.map(function (x) { return x.t; }), s[0], 'data-t');
      $('.gt-wen').textContent = t.w;
      $('.gt-stage').innerHTML = '<svg viewBox="0 0 360 ' + t.h + '" role="group" aria-label="' + t.t + '">' + api.DEFS + t.jing + Object.keys(t.tok).map(function (k, i) {
        var o = t.tok[k], d = o.d || [0, 0];
        return '<g class="tok k-' + i + '" data-k="' + k + '" role="button" tabindex="0" aria-label="' + (o.n || k) + '"><g class="' + (o.d ? 'dou' : '') + '" style="--dx:' + d[0] + 'px;--dy:' + d[1] + 'px"><circle class="hit" r="' + (o.r || 28) + '"/>' + o.g + '</g></g>';
      }).join('') + (t.qian || '') + '</svg>';
      svg = $('svg');
      [].forEach.call(svg.querySelectorAll('.tok'), bind);
    }
    function put(k, v) {
      var t = T[s[0]], a = C(s[1]), old = a[k] || '';
      if (old === v) return;
      if (v) Object.keys(t.tok).forEach(function (x) { if (x !== k && a[x] && (t.solo || a[x] === v)) a[x] = t.swap ? old : ''; });
      a[k] = v; s = [s[0], a]; draw();
    }
    function bind(g) {
      var k = g.getAttribute('data-k'), t = T[s[0]], off, p0, go, ks = Object.keys(t.seat);
      if (!t.ding) ks = [''].concat(ks);
      function xy(v) { return v ? t.seat[v] : t.tok[k].h; }
      function next() { put(k, ks[(ks.indexOf(s[1][k] || '') + 1) % ks.length]); seat(); }
      function done() { moved = true; svg.classList.remove('hint'); }
      api.drag(g, {
        start: function (p) { done(); var q = xy(s[1][k] || ''); off = [p.x - q[0], p.y - q[1]]; p0 = p; go = false; na = k; },
        move: function (p) {
          if (!go && Math.abs(p.x - p0.x) + Math.abs(p.y - p0.y) < 6) return;
          if (!go) { go = true; g.classList.add('na'); g.parentNode.insertBefore(g, t.qian ? svg.querySelector('.qian') : null); }
          var x = Math.max(20, Math.min(340, p.x - off[0])), y = Math.max(20, Math.min(t.h - 16, p.y - off[1]));
          if (t.rail) { var r = t.rail(x, y); x = r[0]; y = r[1]; }
          g.style.transform = 'translate(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px)';
          var best = ks[0], bd = 1e9;
          ks.forEach(function (v) { var q = xy(v), d = Math.hypot(q[0] - x, q[1] - y); if (d < bd) { bd = d; best = v; } });
          put(k, best);
        },
        end: function () { na = ''; g.classList.remove('na'); if (go) seat(); else next(); }
      });
      g.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); done(); next(); } });
    }
    function seat() {
      var t = T[s[0]];
      [].forEach.call(svg.querySelectorAll('.tok'), function (g) {
        var k = g.getAttribute('data-k'), v = s[1][k], q = v ? t.seat[v] : t.tok[k].h;
        g.classList.toggle('on', !!v);
        if (k !== na) g.style.transform = 'translate(' + q[0] + 'px,' + q[1] + 'px)';
      });
    }
    function draw() {
      if (built !== s[0]) { build(); seat(); svg.getBoundingClientRect(); }
      var R = duan(s);
      svg.setAttribute('class', 't' + s[0] + ' ' + (R.k || '') + (moved ? '' : ' hint'));
      seat();
      $('.gt-jie').innerHTML = '<b class="' + (R.c > 0 ? 'good' : R.c < 0 ? 'bad' : 'dim') + '">' + R.b + '</b>' + (R.g ? '<span class="gt-tong">' + R.g + '</span>' : '') + '<p>' + R.p + '</p>';
      api.light(R.j);
    }
    el.addEventListener('click', function (ev) {
      var t = ev.target.closest('[data-t]');
      if (t) { s = [+t.dataset.t, T[+t.dataset.t].qi]; built = -1; draw(); $('[data-t="' + s[0] + '"]').focus({ preventScroll: true }); }
    });
    draw();
    return { go: function (v) { moved = true; s = [v[0], C(v[1])]; draw(); } };
  }
  /* 每一种摆法都要有断；每句原文点过去都要亮自己 */
  function test(ok) {
    T.forEach(function (t, i) {
      var all = [{}], ks = Object.keys(t.seat).concat(t.ding ? [] : ['']);
      Object.keys(t.tok).forEach(function (k) {
        var n = [];
        all.forEach(function (a) { ks.forEach(function (v) {
          var used = Object.keys(a).filter(function (x) { return a[x]; });
          if (v && used.some(function (x) { return t.solo || a[x] === v; })) return;
          var b = Object.assign({}, a); b[k] = v; n.push(b);
        }); });
        all = n;
      });
      ok(all.length, t.t + ' 无摆法');
      all.forEach(function (a) { var R = duan([i, a]); ok(R && R.b && R.p && R.j.length && R.j.length < 3 && R.j.every(function (x) { return ju[x]; }), t.t + JSON.stringify(a) + ' 无断'); });
    });
    Object.keys(ju).forEach(function (k) { ok(duan(ju[k].go).j.indexOf(k) >= 0, k + ' 去处不点亮本句'); });
  }
  window.GJT.def('104', { zhi: '克不克得动，看中间隔着什么，再看两边谁重。', ju: ju, init: init, test: test });
})();
