/* 110 渊源集说／造微论／人鉴论 · 一处山庄，五行各有一件
   堤管水，水管火，火管铁，斧管树，树管土。拿走一件，它管的那件就失了分寸；另一题反过来，一件太重，把弱的那件压坏。
   末一题：源是命，流是运。s：{ q 缺的 } | { d 加重的 } | { y 源清, l 流清 } */
(function () {
  'use strict';
  var G = window.GJT, A = '110-004', B = '110-007', WU = '水土火金木', X = { 水: 36, 土: 104, 火: 178, 金: 244, 木: 312 };
  var ju = {
    ping: { at: A, q: '须将匀配为佳，亦以均调为上', go: [0, { q: '' }] },
    金: { at: A, q: '木繁而无金断削，纵荣而末岁孤穷', go: [0, { q: '金' }] },
    水: { at: A, q: '火炎而无水淘溶，纵发而早年夭折', go: [0, { q: '水' }] },
    土: { at: A, q: '水之浮泛，惟凭土以堤防', go: [0, { q: '土' }] },
    木: { at: A, q: '土重而无木疏通，遂归愚浊', go: [0, { q: '木' }] },
    火: { at: A, q: '金坚而无火煅炼，终是凶顽', go: [0, { q: '火' }] },
    d火: { at: A, q: '金脆火炎，多则损己', go: [1, { d: '火' }] },
    d金: { at: A, q: '木柒金重，利则伤身', go: [1, { d: '金' }] },
    d土: { at: A, q: '水清而不假土多', go: [1, { d: '土' }] },
    d水: { at: A, q: '土弱而不禁水盛', go: [1, { d: '水' }] },
    qq: { at: A, q: '源清者其流必远', go: [2, { y: 1, l: 1 }] },
    zz: { at: A, q: '本浊者所作无成', go: [2, { y: 0, l: 0 }] },
    qz: { at: B, q: '根甘裔苦，贾谊屈于长沙', go: [2, { y: 1, l: 0 }] },
    zq: { at: B, q: '源浊流清，太公兴于渭水', go: [2, { y: 0, l: 1 }] },
    ym: { at: '110-005', q: '源为命也，流为运也', go: [2, { y: 1, l: 0 }] }
  };
  var QUE = {
    金: ['木繁', '没有斧子修，树长得再高，枝条也只是乱生。'],
    水: ['火炎', '没有水去压，火越烧越旺，先把自己烧完。'],
    土: ['水泛', '堤一拿走，水就漫得到处都是。水要靠土来拦。'],
    木: ['土重', '没有树根去松，土越积越厚，闷成死土。'],
    火: ['金顽', '没有火炼，铁还是一块生铁，成不了斧。']
  };
  var SHOU = { 火: '金', 金: '木', 土: '水', 水: '土', 木: '土' };   // 加重谁，伤的是谁；水盛伤土是反过来冲，照原文
  var DUO = {
    火: ['金熔了', '铁本来就脆，火再大，器还没成先化了。'],
    金: ['木折了', '树还嫩，斧子一重就断。'],
    土: ['水干了', '水本来清浅，用不着那么多土，堆上去就填死了。'],
    水: ['土崩了', '土本该拦水。可是土太薄，水一大，反被水冲垮。'],
    木: ['土散了', '书里没写这一格。照同一个道理，土薄又怕树多。']
  };
  /* 骨架：小题、问句、一幅 svg、结果。每题 { t, w, s 起局, tu() 画, on(K) 接手, draw(K) 换样, duan(s) 断 } */
  function tai(ti, H) {
    return function (el, api) {
      var n = 0, built = -1, K = { s: Object.assign({}, ti[0].s), api: api };
      el.innerHTML = '<div class="t"></div><p class="gt-wen"></p><div class="gt-stage"><svg viewBox="0 0 360 ' + H + '" role="group"></svg></div><div class="gt-jie" aria-live="polite"></div>';
      var $ = K.$ = function (q) { return el.querySelector(q); }, svg = K.svg = $('svg');
      K.$$ = function (q) { return [].slice.call(el.querySelectorAll(q)); };
      K.set = function (o) { svg.classList.remove('hint'); Object.assign(K.s, o); draw(); };
      /* 一件可拖可点的东西：内层 .m 跟手，放手叫 drop(落点, 位移)，没动算点 tap() */
      K.tuo = function (g, drop, tap) {
        var m = g.querySelector('.m') || g, p0, far;
        api.drag(g, {
          start: function (p) { p0 = p; far = 0; g.classList.add('na'); svg.classList.remove('hint'); },
          move: function (p) { var x = p.x - p0.x, y = p.y - p0.y; far = Math.max(far, Math.abs(x) + Math.abs(y)); if (drop) m.setAttribute('transform', 'translate(' + x.toFixed(1) + ' ' + y.toFixed(1) + ')'); },
          end: function (p, e) {
            g.classList.remove('na'); if (drop) m.removeAttribute('transform');
            if (e.type === 'pointercancel') return;
            if (far < 7) { if (tap) tap(); } else if (drop) drop(p, far);
          }
        });
        g.setAttribute('role', 'button'); g.setAttribute('tabindex', 0);
        g.addEventListener('keydown', function (e) { if (tap && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); tap(); } });
      };
      function draw() {
        var T = ti[n], R;
        if (built !== n) {
          built = n;
          $('.t').innerHTML = api.tabs(ti.map(function (t) { return t.t; }), n, 'data-t');
          $('.gt-wen').textContent = T.w;
          svg.setAttribute('class', 'hint'); svg.setAttribute('aria-label', T.t); svg.innerHTML = T.tu(); T.on(K);
        }
        T.draw(K); R = T.duan(K.s);
        $('.gt-jie').innerHTML = '<b class="' + (R.c || '') + '">' + R.b + '</b>' + (R.gu ? '<span class="gt-tong">古说</span>' : '') + '<p>' + R.p + (R.tong ? '<span class="gt-tong">通用</span>' : '') + '</p>';
        api.light(R.j);
      }
      function go(v) { n = v[0]; K.s = Object.assign({}, ti[n].s, v[1]); built = -1; draw(); }
      el.addEventListener('click', function (ev) {
        var t = ev.target.closest('[data-t]');
        if (t) { go([+t.dataset.t]); $('[data-t="' + n + '"]').focus({ preventScroll: true }); }
      });
      draw();
      return { go: function (v) { go(v); svg.classList.remove('hint'); } };
    };
  }
  function P(c, d) { return '<path class="' + c + '" d="' + d + '"/>'; }
  /* 自核：各题走遍能到的局，句都在；点原文去得到且点亮本句 */
  function he(ok, ti, ju, all) {
    all.forEach(function (L, i) { L.forEach(function (s) { var R = ti[i].duan(Object.assign({}, ti[i].s, s)); ok(R && R.b && R.p && R.j.length <= 2 && R.j.every(function (k) { return ju[k]; }), i + JSON.stringify(s) + ' 缺断或缺句'); }); });
    Object.keys(ju).forEach(function (k) { var g = ju[k].go; ok(ti[g[0]].duan(Object.assign({}, ti[g[0]].s, g[1])).j.indexOf(k) >= 0, k + ' 去处不点亮本句'); });
  }
  var YAN = 'M0 0C-26 -3 -30 -22 -18 -42C-15 -34 -12 -32 -9 -33C-12 -54 0 -62 5 -76C7 -60 20 -52 20 -36C23 -39 24 -42 24 -46C36 -22 24 -2 0 0Z';
  function fu(x, a) { return '<g transform="translate(' + x + ' 180) rotate(' + a + ')">' + P('bing', 'M0 0V-72') + P('ren', 'M-4 -74H10C22 -78 24 -68 24 -58C24 -48 20 -44 10 -48H-4Z') + '</g>'; }
  var TU = {
    水: '<g class="chang">' + P('lang', 'M0 180V128C14 120 24 134 38 128S62 122 72 130L88 180Z') + P('bo', 'M6 146q9 -6 18 0t18 0t18 0M4 162q9 -6 18 0t18 0t18 0t18 0') + '</g>' +
      '<g class="da">' + P('lang', 'M0 180V86C30 72 52 98 84 86S140 78 168 96S236 92 262 112S326 116 360 128V180Z') + P('bo', 'M10 108q12 -7 24 0t24 0t24 0t24 0M20 132q12 -7 24 0t24 0t24 0t24 0t24 0t24 0M150 120q12 -7 24 0t24 0t24 0M210 146q12 -7 24 0t24 0t24 0t24 0') + '</g>' +
      '<g class="shang">' + P('lang', 'M4 180C10 172 50 172 60 180Z') + P('lie', 'M14 166l8 -8l-4 -9M44 168l-6 -8l6 -8') + '</g>',
    土: '<g class="chang">' + P('tu', 'M74 180L90 116H114L132 180Z') + P('tuw', 'M85 136H120M80 158H126M102 116V136M94 136V158M113 136V158M104 158V180') + '</g>' +
      '<g class="da">' + P('tu', 'M10 180C26 150 38 112 66 92C84 78 96 82 108 70C124 62 140 82 156 96C178 118 190 152 204 180Z') + P('tuw', 'M60 120q16 -12 34 -4M112 104q16 -8 28 6M44 152q22 -14 44 -2M104 146q24 -14 48 0M148 166q14 -8 26 0') + '</g>' +
      '<g class="shang">' + P('tu', 'M76 180L84 158L96 166L106 152L112 170L124 166L134 180Z') + P('lie', 'M90 148l-6 -12M118 146l8 -12') + '</g>',
    火: '<g class="chang">' + P('chai', 'M156 180L200 170M156 170L200 180') + '<g transform="translate(178 172) scale(.72)">' + P('yan', YAN) + '</g></g>' +
      '<g class="da">' + P('chai', 'M156 180L200 170M156 170L200 180') + '<g transform="translate(140 178) scale(1.1)">' + P('yan', YAN) + '</g><g transform="translate(216 178) scale(1.2)">' + P('yan', YAN) + '</g><g transform="translate(178 178) scale(1.9)">' + P('yan', YAN) + '</g></g>',
    金: '<g class="chang">' + fu(244, 8) + '</g><g class="da">' + fu(226, -8) + fu(250, 4) + '<g transform="translate(294 176) rotate(38) scale(1.1) translate(0 -180)">' + fu(0, 0) + '</g></g>' +
      '<g class="wan">' + P('kuang', 'M212 180L206 154L222 132L246 124L270 138L282 160L276 180Z') + P('kw', 'M222 132L236 156L206 154M236 156L270 138M236 156L244 180') + '</g>' +
      '<g class="shang">' + P('bing', 'M238 180L242 132') + P('kuang', 'M214 180C216 172 228 174 232 170C236 160 246 164 250 170C258 174 274 172 276 180Z') + P('kd', 'M248 144C252 150 252 154 248 156C244 154 244 150 248 144Z') + '</g>',
    木: '<g class="chang">' + P('gan', 'M306 180C309 160 308 146 308 128H316C316 146 315 160 318 180Z') + P('ye', 'M312 136C284 138 278 116 290 104C288 84 308 76 316 84C334 78 346 96 338 108C346 124 334 138 312 136Z') + '</g>' +
      '<g class="da">' + P('gan', 'M300 180C306 150 304 130 304 104H320C320 130 318 150 326 180Z') + P('ye', 'M312 128C258 140 214 128 222 100C204 78 224 54 246 58C252 28 292 20 310 34C332 14 362 30 362 60V126C346 136 330 130 312 128Z') + P('zhi', 'M310 106C290 92 262 96 240 82M312 84C300 66 280 62 270 50M314 92C330 76 340 74 350 58M232 126q-8 18 2 30M260 132q8 14 0 28M340 130q8 16 2 30') + '</g>' +
      '<g class="shang">' + P('gan', 'M304 180L306 154L311 160L315 150L318 180Z') + '<g transform="translate(330 178) rotate(82) scale(.7)">' + P('gan', 'M-4 0V-40H4V0Z') + P('ye', 'M0 -34C-28 -32 -34 -54 -22 -66C-24 -86 -4 -94 4 -86C22 -92 34 -74 26 -62C34 -46 22 -32 0 -34Z') + '</g></g>'
  };
  function zhuang() {
    return P('di', 'M0 180H360') + '水木土火金'.split('').map(function (k) {
      return '<g class="jian wx-' + k + '" data-k="' + k + '" aria-label="' + k + '"><rect class="hit" x="' + (X[k] - 33) + '" y="70" width="66" height="146"/><g class="m"><g class="d">' + TU[k] + '</g></g><circle class="wei" cx="' + X[k] + '" cy="201" r="14"/><text class="zi" x="' + X[k] + '" y="201">' + k + '</text></g>';
    }).join('');
  }
  function paint(K, f) { K.$$('.jian').forEach(function (g) { var k = g.dataset.k; g.setAttribute('class', 'jian wx-' + k + ' is-' + f(k) + (K.svg.contains(g) && g.classList.contains('na') ? ' na' : '')); }); }

  var ti = [
    { t: '缺一样', w: '五样互相管着，正好相安。拖走一样，看哪一样先乱。', s: { q: '' }, tu: zhuang,
      on: function (K) { K.$$('.jian').forEach(function (g) { var k = g.dataset.k, f = function () { K.set({ q: K.s.q === k ? '' : k }); }; K.tuo(g, function (p, far) { if (far > 36) K.set({ q: k }); }, f); }); },
      draw: function (K) { var q = K.s.q; paint(K, function (k) { return k === q ? 'que' : q && G.KE[q] === k ? k === '金' ? 'wan' : 'da' : 'chang'; }); },
      duan: function (s) { return s.q ? { c: 'bad', b: QUE[s.q][0], p: QUE[s.q][1], j: [s.q] } : { c: 'good', b: '五样匀配', p: '堤拦水，水压火，火炼铁，斧修树，树根松土。每一样都有人管。', j: ['ping'] }; } },
    { t: '重一样', w: '管它的太重，也是病。点一样让它加倍，看谁受不住。', s: { d: '' }, tu: zhuang,
      on: function (K) { K.$$('.jian').forEach(function (g) { var k = g.dataset.k; K.tuo(g, null, function () { K.set({ d: K.s.d === k ? '' : k }); }); }); },
      draw: function (K) { var d = K.s.d; paint(K, function (k) { return k === d ? 'da' : d && SHOU[d] === k ? 'shang' : 'chang'; }); },
      duan: function (s) { return s.d ? { c: 'bad', b: DUO[s.d][0], p: DUO[s.d][1], j: [s.d === '木' ? 'ping' : 'd' + s.d], tong: s.d === '木' } : { c: 'good', b: '五样匀配', p: '管束要刚好。少了会乱，重了会伤。', j: ['ping'] }; } },
    { t: '源与流', w: '山上是源，是生来的命；山下是流，是后来的运。点哪一段，哪一段变浊。', s: { y: 1, l: 1 },
      tu: function () {
        return P('shan', 'M0 150L46 62L70 92L104 30L150 104L176 84L224 150Z') + P('shan q', 'M150 150L214 92L256 128L296 104L360 146V150Z') + P('di', 'M0 216H360') +
          '<g class="he yuan" data-k="y" aria-label="源">' + P('hit', 'M60 30H176V134H60Z') + P('sh', 'M102 52C112 66 92 74 104 88S132 104 128 122L146 124C146 104 114 92 114 82S120 64 102 52Z') + '<text class="zi" x="76" y="122">源</text></g>' +
          '<g class="he liu" data-k="l" aria-label="流">' + P('hit', 'M90 136H360V216H90Z') + P('sh chg', 'M128 122L146 124C146 142 196 142 226 152S282 176 360 176V212C250 216 214 186 178 172S120 150 128 122Z') + P('bo', 'M160 152q10 4 20 8M214 168q16 10 34 14M262 184q20 6 40 6M300 200q20 4 44 2') + '<text class="zi" x="118" y="186">流</text></g>';
      },
      on: function (K) { K.$$('.he').forEach(function (g) { var k = g.dataset.k; K.tuo(g, null, function () { var o = {}; o[k] = 1 - K.s[k]; K.set(o); }); }); },
      draw: function (K) { K.$('.yuan').classList.toggle('zhuo', !K.s.y); K.$('.liu').classList.toggle('zhuo', !K.s.l); },
      duan: function (s) {
        return s.y ? s.l ? { c: 'good', b: '源清流远', p: '根本好，后来的运也好，一路走得长。', j: ['qq', 'ym'] }
          : { c: 'bad', b: '命好运差', p: '生来带着好东西，走到后来却不顺，书里举的是贾谊。', j: ['qz', 'ym'] }
          : s.l ? { c: 'good', b: '晚来得运', p: '起头不好，后来的运清了，照样能起来，书里举的是姜太公。', j: ['zq', 'ym'] }
          : { c: 'bad', b: '一路都浊', p: '根本先坏了，又没有好运来洗。', j: ['zz', 'ym'] };
      } }
  ];
  window.GJT.def('110', { zhi: '五行缺了哪一样，它管的那一样就要乱。', ju: ju, init: tai(ti, 224), test: function (ok) {
    Object.keys(QUE).forEach(function (q) { var y = { 木繁: '木', 火炎: '火', 水泛: '水', 土重: '土', 金顽: '金' }[QUE[q][0]]; ok(G.KE[q] === y, '缺' + q + ' 乱的不是它所克'); ok(DUO[q][0].charAt(0) === SHOU[q] && (G.KE[q] === SHOU[q] || q === '水'), '重' + q + ' 伤的不对'); });
    var W = [''].concat(WU.split(''));
    he(ok, ti, ju, [W.map(function (q) { return { q: q }; }), W.map(function (d) { return { d: d }; }), [[0, 0], [0, 1], [1, 0], [1, 1]].map(function (a) { return { y: a[0], l: a[1] }; })]);
  } });
})();
