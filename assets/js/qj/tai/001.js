/* 001 三才妙论 · 一颗星沿天路走：顺、留、逆、留、顺，末了走进日光里（伏）。
   路只有一条，五颗星走上去，哪段吉哪段凶各不相同。状态 [第几颗星, '顺'|'留'|'逆'|'伏'] */
(function () {
  'use strict';
  var G = window.GJT;
  var ju = {
    zong: { at: '001-019', q: '入理诸星，皆怕迟留伏逆', go: [0, '留'] },
    m1: { at: '001-023', q: '顺行则吉', go: [0, '顺'] },
    m2: { at: '001-023', q: '留则为灾殃星，非为生灾病，还主官非破晦', go: [0, '留'] },
    m3: { at: '001-023', q: '逆则为长丧星，主夭折', go: [0, '逆'] },
    m4: { at: '001-023', q: '入伏，号为栏杆星，善恶都不管，主诸事平平而已', go: [0, '伏'] },
    h1: { at: '001-029', q: '顺逆而明为福', go: [1, '顺'] },
    h2: { at: '001-029', q: '入留则化天虹星，主火灾频见', go: [1, '留'] },
    h4: { at: '001-029', q: '伏则化天坎星生瘟瘴之疾', go: [1, '伏'] },
    t1: { at: '001-035', q: '土主信，居中，名镇星', go: [2, '顺'] },
    t2: { at: '001-035', q: '留是天奸星，主人外诚而内滑，诸事温平', go: [2, '留'] },
    t3: { at: '001-035', q: '逆名破家星，少成多败', go: [2, '逆'] },
    t4: { at: '001-035', q: '伏为天瘟，主疾病', go: [2, '伏'] },
    j1: { at: '001-042', q: '金主义，乃刚利之性，秉杀伐之权', go: [3, '顺'] },
    j2: { at: '001-042', q: '喜留伏，则挫其锐，而不至以伤人也', go: [3, '留'] },
    j4: { at: '001-042', q: '故诸星嫌留伏，惟金喜者，此理也', go: [3, '伏'] },
    s1: { at: '001-048', q: '顺喜辅阳涵皓魄', go: [4, '顺'] },
    s2: { at: '001-049', q: '喜顺忌逆留', go: [4, '留'] },
    s3: { at: '001-048', q: '逆流也作子妻刑', go: [4, '逆'] },
    s4: { at: '001-049', q: '行附于日', go: [4, '伏'] }
  };
  /* 每步：[结论, good|bad|''，理, 引文] */
  var TAB = [
    { k: '木', r: {
      顺: ['岁星，吉', 'good', '木主仁。往前走，是它的本来面目。', ['m1']],
      留: ['灾殃星', 'bad', '停住不走，就换了名号。不是生病，是惹官非、破财。', ['m2']],
      逆: ['长丧星', 'bad', '掉头倒退，仁星成了丧星。', ['m3']],
      伏: ['栏杆星', '', '走进日光里看不见了，好事坏事都不管，平平而已。', ['m4']] } },
    { k: '火', r: {
      顺: ['荧惑，为福', 'good', '火性暴，只要看得见、走得动，就算福。', ['h1']],
      留: ['天虹星', 'bad', '停在一处烧，主火灾。', ['h2']],
      逆: ['荧惑，为福', 'good', '木退是凶，火退却不忌，只要它还明亮。', ['h1']],
      伏: ['天坎星', 'bad', '火光被日光盖住，主瘟瘴之病。', ['h4']] } },
    { k: '土', r: {
      顺: ['镇星', '', '顺行时用的是本名，书里没有另给吉凶。', ['t1']],
      留: ['天奸星', '', '外面老实，里头滑头。事情倒还平稳。', ['t2']],
      逆: ['破家星', 'bad', '成的少，败的多。', ['t3']],
      伏: ['天瘟', 'bad', '隐进日光，主疾病。', ['t4']] } },
    { k: '金', r: {
      顺: ['太白，锋芒正利', '', '金主杀伐。走得顺，刀也快，书里嫌它伤人。', ['j1']],
      留: ['停下来，反而好', 'good', '别的星怕停，金停下来锋芒就收了，不再伤人。', ['j2']],
      逆: ['太白逆行', '', '书里没写金逆行怎么断。', ['j1']],
      伏: ['隐起来，也好', 'good', '刀收进鞘里。五星里只有金喜欢留和伏。', ['j4']] } },
    { k: '水', r: {
      顺: ['辰星，喜顺', 'good', '顺着日月走，水就清。', ['s1']],
      留: ['忌停', 'bad', '水停就不活。它没有定性，遇善则善，遇恶则恶。', ['s2']],
      逆: ['忌退', 'bad', '水倒着流，妻子儿女有刑伤。', ['s3', 's2']],
      伏: ['贴着日走', '', '水星本来就不离太阳左右，书里没另说入伏的吉凶。', ['s4']] } }
  ];
  var LU = 'M22 190C130 190 270 190 270 142C270 96 96 116 96 74C96 42 190 46 318 46';
  /* 段：[状态, 字的位置]；界限在开台时按弯道量出 */
  var DUAN = [['顺', 140, 218], ['留', 308, 142], ['逆', 184, 143], ['留', 60, 74], ['顺', 200, 78], ['伏', 318, 92]];

  function init(el, api) {
    var tab = 0, s = 0, zt = '', hint = true;
    el.innerHTML = '<div class="t"></div><p class="gt-wen"></p><div class="gt-stage"><svg viewBox="0 0 360 238" role="group" aria-label="星行的路">' +
      '<defs><radialGradient id="sc-ri"><stop offset="0" stop-color="#F3E4D6" stop-opacity=".95"/><stop offset=".25" stop-color="#E8B79C" stop-opacity=".55"/><stop offset="1" stop-color="#E07A62" stop-opacity="0"/></radialGradient></defs>' +
      '<g class="sc-dian">' + [[40, 130], [66, 32], [150, 160], [210, 84], [240, 18], [330, 180], [124, 100], [338, 218], [30, 222], [222, 216], [20, 60], [286, 78]].map(function (p, i) { return '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="' + (i % 3 ? 1 : 1.6) + '"/>'; }).join('') + '</g>' +
      '<circle class="sc-guang" cx="322" cy="46" r="74" fill="url(#sc-ri)"/>' +
      '<path class="sc-hit" d="' + LU + '"/><g class="sc-lu"></g><g class="sc-jt"></g>' +
      DUAN.map(function (d, i) { return '<g class="sc-zi" data-d="' + i + '" role="button" tabindex="0" aria-label="' + d[0] + '"><circle class="sc-k" cx="' + d[1] + '" cy="' + d[2] + '" r="21"/><text x="' + d[1] + '" y="' + d[2] + '">' + d[0] + '</text></g>'; }).join('') +
      '<g class="sc-xing gt-node"><circle class="sc-wei" r="24"/><g class="sc-yao"><circle class="sc-k" r="26"/><circle class="q" r="17"/><text></text></g></g></svg></div><div class="gt-jie" aria-live="polite"></div>';
    var $ = function (q) { return el.querySelector(q); }, svg = $('svg'), P = $('.sc-hit'), L = P.getTotalLength(), X = $('.sc-xing');
    /* 两个弯道：x 最大处、其后 x 最小处 */
    var w1 = 0, w2 = 0, i, pt = [];
    for (i = 0; i <= 400; i++) pt.push(P.getPointAtLength(L * i / 400));
    for (i = 1; i < 400; i++) { if (!w1 && pt[i + 1].x < pt[i].x) w1 = L * i / 400; else if (w1 && !w2 && pt[i + 1].x > pt[i].x) w2 = L * i / 400; }
    var JIE = [0, w1 - 24, w1 + 24, w2 - 24, w2 + 24, L - 52, L];
    function at(v) { for (var k = 0; k < 5; k++) if (v < JIE[k + 1]) return k; return 5; }
    function cut(a, b) { var d = ''; for (var v = a; v <= b + .1; v += 4) { var p = P.getPointAtLength(Math.min(v, b)); d += (d ? 'L' : 'M') + p.x.toFixed(1) + ' ' + p.y.toFixed(1); } return d; }
    $('.sc-lu').innerHTML = DUAN.map(function (d, k) { return '<path data-l="' + k + '" d="' + cut(JIE[k] + (k ? 3 : 0), JIE[k + 1] - 3) + '"/>'; }).join('');
    $('.sc-jt').innerHTML = [0, 2, 4].map(function (k) {
      return [.36, .72].map(function (u) { var v = JIE[k] + (JIE[k + 1] - JIE[k]) * u, a = P.getPointAtLength(v - 2), b = P.getPointAtLength(v + 2); return '<path data-l="' + k + '" transform="translate(' + b.x + ' ' + b.y + ') rotate(' + (Math.atan2(b.y - a.y, b.x - a.x) * 180 / Math.PI).toFixed(0) + ')" d="M-4 -5L3 0L-4 5"/>'; }).join('');
    }).join('');

    function put() {
      var p = P.getPointAtLength(s), k = at(s);
      X.setAttribute('transform', 'translate(' + p.x.toFixed(1) + ' ' + p.y.toFixed(1) + ')');
      if (k + '/' + tab === zt) return;
      zt = k + '/' + tab;
      var T = TAB[tab], z = DUAN[k][0], R = T.r[z];
      svg.setAttribute('class', 'z' + '顺留逆伏'.indexOf(z) + (hint ? ' hint' : ''));
      X.setAttribute('class', 'sc-xing gt-node wx-' + T.k); X.querySelector('text').textContent = T.k;
      [].forEach.call(svg.querySelectorAll('[data-l],[data-d]'), function (e) {
        var j = +(e.getAttribute('data-l') || e.getAttribute('data-d'));
        e.setAttribute('class', (e.getAttribute('data-d') ? 'sc-zi ' : '') + 'c-' + (T.r[DUAN[j][0]][1] || 'ping') + (j === k ? ' on' : ''));
      });
      $('.gt-jie').innerHTML = '<b class="' + R[1] + '">' + R[0] + '</b><span>' + { 顺: '顺行，往前走', 留: '留，停住', 逆: '逆行，倒着走', 伏: '伏，隐在日光里' }[z] + '</span><p>' + R[2] + '</p>';
      api.light(R[3]);
    }
    var raf = 0;
    function glide(to) {
      cancelAnimationFrame(raf);
      if (matchMedia('(prefers-reduced-motion: reduce)').matches) { s = to; put(); return; }
      var from = s, t0 = 0, ms = Math.min(900, 250 + Math.abs(to - from) * 1.6);
      raf = requestAnimationFrame(function f(t) { t0 = t0 || t; var u = Math.min(1, (t - t0) / ms); s = from + (to - from) * (1 - Math.pow(1 - u, 2)); put(); if (u < 1) raf = requestAnimationFrame(f); });
    }
    function mid(k) { return k === 5 ? L - 18 : k === 0 ? 62 : (JIE[k] + JIE[k + 1]) / 2; }
    api.drag(X, {
      start: function () { hint = false; svg.classList.remove('hint'); cancelAnimationFrame(raf); X.classList.add('tuo'); },
      move: function (p) {   // 只在手边一段路上找最近点，免得跳到另一层
        var best = 1e9, b = s;
        for (var v = Math.max(0, s - 46); v <= Math.min(L - 8, s + 46); v += 2) { var q = P.getPointAtLength(v), d = (q.x - p.x) * (q.x - p.x) + (q.y - p.y) * (q.y - p.y); if (d < best) { best = d; b = v; } }
        s = b; put();
      },
      end: function () { X.classList.remove('tuo'); }
    });
    function open(i) {
      tab = i;
      $('.t').innerHTML = api.tabs(TAB.map(function (t) { return t.k + '星'; }), i, 'data-t');
      $('.gt-wen').textContent = i === 3 ? '金和别的星相反。推它走一遍，看停住和隐去时是什么颜色。' : '沿着这条路推' + TAB[i].k + '星往前走，看它停住、倒退、隐进日光时换成什么名号。';
      zt = '';
    }
    function tap(t) { hint = false; glide(mid(+t.getAttribute('data-d'))); }
    el.addEventListener('click', function (ev) {
      var t = ev.target.closest('[data-t],[data-d]');
      if (!t) return;
      if (t.dataset.t !== undefined) { cancelAnimationFrame(raf); open(+t.dataset.t); s = mid(0); put(); } else tap(t);
    });
    svg.addEventListener('keydown', function (ev) { var t = ev.target.closest('[data-d]'); if (t && (ev.key === 'Enter' || ev.key === ' ')) { ev.preventDefault(); tap(t); } });
    open(0); s = mid(0); put();
    return { go: function (v) { hint = false; open(v[0]); glide(mid({ 顺: 0, 留: 1, 逆: 2, 伏: 5 }[v[1]])); } };
  }
  function test(ok, text) {
    var all = Object.keys(text).filter(function (k) { return k.slice(0, 3) === '001'; }).map(function (k) { return text[k]; }).join('');
    TAB.forEach(function (T) { ['顺', '留', '逆', '伏'].forEach(function (z) {
      var R = T.r[z]; ok(R, T.k + z + ' 缺');
      (R[0].match(/[岁灾殃长丧栏杆荧惑天虹坎镇奸破家瘟太白辰]+星?/) || []).slice(0, 1).forEach(function (n) { ok(all.indexOf(n.replace(/星$/, '')) >= 0 || z === '顺', n + ' 不见于篇'); });
      R[3].forEach(function (k) { ok(ju[k] && ju[k].go[0] === TAB.indexOf(T), T.k + z + ' 引文 ' + k); });
    }); });
    ok(TAB[3].r.留[1] === 'good' && TAB[3].r.伏[1] === 'good' && [0, 1, 2, 4].every(function (i) { return TAB[i].r.留[1] !== 'good'; }), '惟金喜留伏');
    Object.keys(ju).forEach(function (k) { var g = ju[k].go; ok(TAB[g[0]].r[g[1]], k + ' 去处'); });
  }
  G.def('001', { zhi: '同一颗星，停了、退了、隐了，吉凶都跟着变。', ju: ju, init: init, test: test });
})();
