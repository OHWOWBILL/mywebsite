/* 105 幽微天干赋 · 一个人
   天干管身体也管性情：受克的那一行病在身上，旺的那一行写在举止里，再从人倒查回去。 */
(function () {
  'use strict';
  var ju = {
    tou:  { at: '105-001', q: '头面有损，则申破甲乙', go: [0, { 金: 'tou' }] },
    yan:  { at: '105-001', q: '眼目有灾，则丙沈亥子', go: [0, { 水: 'yan' }] },
    wei:  { at: '105-001', q: '土力败水，则胃弱而色黑', go: [0, { 水: 'fu' }] },
    pi:   { at: '105-001', q: '木气刑土，则脾衰而面黄', go: [0, { 木: 'fu' }] },
    pian: { at: '105-001', q: '至于五事俱宜自旺，一物不可偏伤', go: [0, {}] },
    mu:   { at: '105-001', q: '木坚则心直以行仁', go: [1, { 木: 'xin' }] },
    huo:  { at: '105-001', q: '火旺则性急而好礼', go: [1, { 火: 'xin' }] },
    tu:   { at: '105-001', q: '多信多仁，基本位专于戊己', go: [1, { 土: 'xin' }] },
    jin:  { at: '105-001', q: '事能决断，因成金气之刚', go: [1, { 金: 'xin' }] },
    shui: { at: '105-001', q: '性显聪明，盖为水家之秀', go: [1, { 水: 'xin' }] },
    wai:  { at: '105-001', q: '外合五常，而应乎动静', go: [1, {}] },
    kun:  { at: '105-001', q: '无见识者，丑未之困水', go: [2, { 镜: 'd' }] },
    ren:  { at: '105-001', q: '爱仁好义，日时囚旺于庚辛', go: [1, { 金: 'xin' }] }
  };
  function P(c, d) { return '<path class="' + c + '" d="' + d + '"/>'; }
  function G(x, y, g, k, c) { return '<g' + (c ? ' class="' + c + '"' : '') + ' transform="translate(' + x + ' ' + y + ')' + (k ? ' scale(' + k + ')' : '') + '">' + g + '</g>'; }
  function X(c, x, y, t) { return '<text class="' + c + '" x="' + x + '" y="' + y + '">' + t + '</text>'; }
  /* 头：原点在脸心，半径约 30 */
  function tou(mei, yan, zui) {
    return P('fa', 'M-31 2C-36 -34 -18 -40 0 -40S36 -34 31 2C28 -14 20 -22 0 -22S-28 -14 -31 2Z') + '<circle class="fa" cy="-44" r="10"/>' + P('lian', 'M-27 -4C-27 -24 -14 -24 0 -24S27 -24 27 -4C27 18 14 32 0 32S-27 18 -27 -4Z') +
      P('mei', mei || 'M-18 -7Q-12 -11 -6 -8M18 -7Q12 -11 6 -8') + '<g class="yanj">' + (yan || P('mei', 'M-17 2Q-12 -3 -6 2M17 2Q12 -3 6 2') + '<circle class="tong0" cx="-11.5" cy="2" r="2.6"/><circle class="tong0" cx="11.5" cy="2" r="2.6"/>') + '</g>' + P('mei zui', zui || 'M-7 17Q0 21 7 17') + P('mei', 'M0 4L-2 10H2');
  }
  function zhu(w, c) { return '<circle class="q" r="20"/><text class="zi">' + w + '</text>'; }
  function tok(w, x, y, d) { return { h: [x, y], g: '<g class="wx-' + w + '">' + zhu(w) + '</g>', n: w, d: d }; }
  /* 举止：五个身形，头在 (0,-62)，脚在 0 */
  function shen(k) {
    var pao = 'M-16 -32C-24 -18 -28 20 -30 62H30C28 20 24 -18 16 -32C8 -37 -8 -37 -16 -32Z', h = function (x, y, a) { return G(x, y, tou.apply(null, a || []), .78); };
    return k === 'chang' ? P('pao', pao) + P('xiu', 'M-18 -26C-30 -6 -30 16 -14 20H14C30 16 30 -6 18 -26') + h(0, -62)
      : k === '木' ? P('pao', pao) + P('xiu', 'M-18 -26C-32 -6 -30 10 -24 26M18 -26C30 -14 42 -10 62 -12') + P('wu', 'M58 -14H84C84 0 78 4 71 4S58 0 58 -14Z') + P('qi', 'M66 -20Q63 -26 67 -31M75 -20Q72 -26 76 -31') + h(0, -64, ['M-18 -8H-6M18 -8H6', '', 'M-8 15Q0 24 8 15'])
      : k === '火' ? '<g transform="rotate(20 0 62)">' + P('pao', pao) + P('xiu', 'M16 -26C34 -14 44 -6 54 -2L48 10C34 8 14 4 0 -6') + P('wu', 'M50 -8L60 -4L54 12L46 8Z') + h(6, -60, ['M-18 -9L-7 -5M18 -9L7 -5', P('mei', 'M-17 2H-6M17 2H6'), 'M-5 17H5']) + '</g>' + P('qi', 'M-44 -30H-66M-46 -8H-76M-42 14H-62')
      : k === '土' ? P('pao', 'M-20 -24C-36 -8 -38 24 -56 50C-62 62 -40 62 0 62S62 62 56 50C38 24 36 -8 20 -24C8 -30 -8 -30 -20 -24Z') + P('xiu', 'M-26 -14C-40 8 -30 30 -8 32H8C30 30 40 8 26 -14M-44 46H44') + h(0, -54, ['', P('mei', 'M-17 2Q-12 6 -6 2M17 2Q12 6 6 2'), 'M-8 15Q0 22 8 15'])
      : k === '金' ? P('pao', pao) + P('xiu', 'M-18 -26C-34 -12 -34 6 -16 8M18 -26C28 -40 34 -48 40 -56') + P('ren', 'M37 -52L62 -96L70 -100L68 -90L44 -48Z') + P('wu', 'M34 -58L48 -50') + h(0, -64, ['M-19 -11L-6 -6M19 -11L6 -6', '', 'M-7 18H7'])
      : P('pao', pao) + P('xiu', 'M-18 -26C-32 -8 -28 6 -12 8M18 -26C32 -8 28 6 12 8') + P('shu', 'M0 8C-10 -2 -24 -2 -32 2V-18C-24 -22 -10 -22 0 -12C10 -22 24 -22 32 -18V2C24 -2 10 -2 0 8ZM0 8V-12') + P('qi', 'M44 -44Q56 -60 46 -74M56 -40Q72 -58 60 -80') + h(0, -66, ['M-18 -9Q-12 -13 -6 -9M18 -9Q12 -13 6 -9', P('mei', 'M-17 3Q-12 7 -6 3M17 3Q12 7 6 3')]);
  }
  /* 倒查：四个人，脸色与身形各异 */
  var REN = { a: '面黄', b: '眼有病', c: '性急多礼', d: '没见识' }, RX = { a: 54, b: 138, c: 222, d: 306 };
  var DA = { a: ['木', '土'], b: ['水', '丙'], c: ['火', ''], d: ['丑未', '水'] };
  function ban(k) {
    var t = k === 'a' ? tou('M-18 -5L-6 -9M18 -5L6 -9', P('mei', 'M-17 2Q-12 5 -6 2M17 2Q12 5 6 2'), 'M-7 19Q0 14 7 19') : k === 'b' ? tou('', P('zhe', 'M-27 -6L27 -2V8L-27 4Z'), 'M-6 18H6') : k === 'c' ? tou('M-19 -11L-6 -5M19 -11L6 -5', '', 'M-6 17H6') : tou('M-18 -9Q-12 -12 -6 -6M18 -9Q12 -12 6 -6', P('mei', 'M-16 1A4 4 0 1 1 -8 1A4 4 0 1 1 -16 1M8 1A4 4 0 1 1 16 1A4 4 0 1 1 8 1'), 'M-5 18Q0 15 5 18');
    return G(RX[k], 92, P('pao', 'M-34 62C-34 40 -24 34 0 34S34 40 34 62Z') + (k === 'c' ? P('xiu', 'M-20 62L0 44L20 62') : '') + t, 1, 'ren-' + k) + X('ming', RX[k], 174, REN[k]);
  }
  var T = [
    { t: '病在身上', w: '把金、水、木，拖到他的头、眼、腹，看哪里受伤。', h: 268, qi: {}, solo: 1,
      jing: P('pao', 'M180 104C130 106 116 140 110 268H250C244 140 230 106 180 104Z') + P('xiu', 'M128 138C118 180 116 220 112 268M232 138C242 180 244 220 248 268') + '<ellipse class="wei" cx="180" cy="194" rx="31" ry="25"/>' + G(180, 70, tou() + P('ge lie', 'M8 -38L1 -28L9 -20L3 -10'), 1.3, 'da') +
        P('xian', 'M196 22H262M206 72H262M212 194H262') + '<g class="chu c0">' + X('zi', 284, 22, '甲乙') + X('ming', 322, 22, '头') + '</g><g class="chu c1">' + X('zi', 284, 72, '丙') + X('ming', 322, 72, '眼') + '</g><g class="chu c2">' + X('zi', 284, 194, '戊己') + X('ming', 322, 194, '脾胃') + '</g>',
      tok: { 金: tok('金', 46, 70, [40, -12]), 水: tok('水', 46, 134), 木: tok('木', 46, 198) },
      seat: { tou: [142, 24], yan: [134, 76], fu: [142, 194] } },
    { t: '旺在脾气', w: '拖一行到他心口，让它旺起来，看他举止怎么变。', h: 264, qi: {}, solo: 1,
      jing: P('di', 'M0 196H360V280H0Z') + ['chang', '木', '火', '土', '金', '水'].map(function (k, i) { return G(180, 138, shen(k), 1, 'shen s' + i); }).join(''),
      tok: { 木: tok('木', 52, 230, [26, -24]), 火: tok('火', 116, 230), 土: tok('土', 180, 230), 金: tok('金', 244, 230), 水: tok('水', 308, 230) },
      seat: { xin: [180, 124] } },
    { t: '从人倒查', w: '拖镜子照一个人，看他是哪行旺、哪行弱。', h: 262, qi: { 镜: 'a' }, ding: 1,
      jing: ['a', 'b', 'c', 'd'].map(ban).join('') + P('di', 'M0 192H360V280H0Z') + '<g class="da0"><text class="zi dz" x="120" y="226"></text></g>' + ['a', 'b', 'c', 'd'].map(function (k) {
        var d = DA[k], w = { 木: '木', 土: '土', 水: '水', 丙: '火', 火: '火', 丑未: '土' };
        return '<g class="ge lian-' + k + '">' + (d[1] ? '<g class="wx-' + w[d[0]] + '"><circle class="q" cx="124" cy="226" r="25"/>' + X('zi', 124, 226, d[0]) + '</g>' + X('ming', 78, 226, '旺') + '<path class="ke0" d="M155 226H208" marker-end="url(#gt-ke)"/>' + X('ming', 181, 212, '克') + '<g class="wx-' + w[d[1]] + '"><circle class="q ruo" cx="234" cy="226" r="17"/>' + X('zi', 234, 226, d[1]) + '</g>' + X('ming', 272, 226, '弱') : '<g class="wx-火"><circle class="q" cx="180" cy="226" r="25"/>' + X('zi', 180, 226, '火') + '</g>' + X('ming', 224, 226, '旺')) + '</g>';
      }).join(''),
      tok: { 镜: { h: [54, 92], r: 42, d: [26, 0], n: '镜子', g: '<circle class="jing" r="41"/>' + P('ba', 'M29 29L46 48') } },
      seat: { a: [54, 90], b: [138, 90], c: [222, 90], d: [306, 90] }, rail: function (x) { return [x, 90]; } }
  ];
  function duan(s) {
    var t = s[0], a = s[1], k = Object.keys(a).filter(function (x) { return a[x]; })[0], v = k && a[k];
    if (t === 0) {
      if (!k) return { c: 0, k: '', b: '五行各守一处', p: '头属甲乙木，眼属丙火，脾胃属戊己土。哪一行被克伤，病就现在哪里。', j: ['pian'] };
      var h = { 金tou: ['jtou', '伤头面', '甲乙为头，申里藏庚金，金来破木，伤就现在头脸。', 'tou'], 水yan: ['syan', '伤眼目', '丙火管眼，落进亥子水里，光被淹住。', 'yan'], 水fu: ['sfu', '胃弱，脸色发黑', '水太多，土拦不住，反被冲败。黑正是水的颜色。', 'wei'], 木fu: ['mfu', '脾衰，面黄', '木来克土，脾先受伤。黄是土的颜色，弱了就浮到脸上。', 'pi'] }[k + v];
      return h ? { c: -1, k: h[0], b: h[1], p: h[2], j: [h[3]] }
        : { c: 0, k: '', b: '这里伤不着', g: '通用', p: { 金yan: '眼属火，火克金，金来了自己先怕。', 金fu: '脾胃属土，土生金，金只泄它的气，不算克。', 水tou: '头属木，水来是生它。', 木tou: '头属木，木来是帮手。', 木yan: '眼属火，木来是生它。' }[k + v] + '换一处试。', j: ['pian'] };
    }
    if (t === 1) return k ? { c: 1, k: 'w' + '木火土金水'.indexOf(k), b: { 木: '心直，肯施与', 火: '性急，多礼', 土: '厚道，守信', 金: '决断，讲义', 水: '聪明' }[k], p: { 木: '木性条直向上，旺了人就正直，心肠也仁厚。', 火: '火性往上蹿，所以急。火又主礼，礼数一样不少。', 土: '土性厚重不移，戊己坐得稳，说过的话就算数。', 金: '金性刚，能裁能断，该下手时不拖泥带水。', 水: '水性流动，心思也跟着活，一点就通。' }[k], j: [{ 木: 'mu', 火: 'huo', 土: 'tu', 金: 'jin', 水: 'shui' }[k]].concat(k === '金' ? ['ren'] : []) }
      : { c: 0, k: '', b: '还没有哪行当旺', p: '五行对着仁义礼智信，旺的那一行，会先从举动里露出来。', j: ['wai'] };
    return { a: { c: -1, k: 'za', b: '木旺土弱', p: '面黄先想到土，再问谁伤了土。克土的是木，病根就在木上。', j: ['pi'] }, b: { c: -1, k: 'zb', b: '水旺火弱', p: '眼睛归丙火管，能淹火的只有水，往柱里找亥子。', j: ['yan'] }, c: { c: 1, k: 'zc', b: '火旺', p: '急是火的脾气，礼也是火的脾气。两样凑在一起，不用再猜。', j: ['huo'] }, d: { c: -1, k: 'zd', b: '土困住了水', p: '水主聪明。丑未两块土把水堵死，流不动，就拿不出见识。', j: ['kun'] } }[v || 'a'];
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
  window.GJT.def('105', { zhi: '五行的旺弱，会写在人的身体和脾气上。', ju: ju, init: init, test: test });
})();
