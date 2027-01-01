/* 018 详论三关之说 · 三座关楼
   一宫分初、中、末三关，煞守哪一关，下面那条节气线就亮哪一段。
   s = { tab, v }：题一 v 是 chu zhong mo zheng；题二 v 是第几度；题三 v 是相差几度。 */
(function () {
  'use strict';
  var G = window.GJT;
  var ju = {
    guan: { at: '018-001', q: '以首尾出入度分，初中末度为三关', go: [0, 'zhong'] },
    zheng: { at: '018-001', q: '煞居三方之正垣，其人死于上节', go: [0, 'zheng'] },
    chu:  { at: '018-001', q: '煞居初关，死于下节之前，上节之后', go: [0, 'chu'] },
    mo:   { at: '018-001', q: '煞居末关，死于下节之后，上节之前', go: [0, 'mo'] },
    d1: { at: '018-001', q: '一度节后一日死', go: [1, 1] }, d2: { at: '018-001', q: '二度节后二日死', go: [1, 2] }, d3: { at: '018-001', q: '三度节后三日死', go: [1, 3] },
    diao: { at: '018-001', q: '三合吊者，不过三度', go: [2, 3] }, chong: { at: '018-001', q: '四正冲者，不过一度', go: [2, 1] }
  };
  var K = { chu: [58, '初关', '危十三'], zhong: [146, '中关', '虚六'], mo: [234, '末关', '女二'], zheng: [318, '三方正垣', ''] }, KS = ['chu', 'zhong', 'mo', 'zheng'];
  var JX = [50, 180, 310];
  var T = [
    { t: '三关', w: '子宫一路三道关。把「煞」拖到别的关上，看下面哪一段节气变红。' },
    { t: '度与日', w: '煞入关有深浅。一度一度地拖，看节后的日子怎么跟着走。' },
    { t: '够得着几度', w: '煞隔着宫来牵限。把它往外拖，看三合、四正两根绳哪根先断。' }
  ];
  function duan(s) {
    var v = s.v;
    if (s.tab === 0) return {
      chu: { b: '应在上节、下节之间', s: '煞在入口，来得早：过了上节，不等到下节。', j: ['chu'], c: 'bad' },
      zhong: { b: '中关没有单写', s: '书里只给了初关、末关和三方正垣三处的应期。', j: ['guan'], c: '' },
      mo: { b: '过了下节才应', s: '煞在出口，来得晚：过了下节，不到再一个上节。', j: ['mo'], c: 'bad' },
      zheng: { b: '正应在上节', s: '煞不在这一宫，在三方的正垣照过来，应期就落在上节。', j: ['zheng'], c: 'bad' } }[v];
    if (s.tab === 1) return { b: '节后' + '一二三'[v - 1] + '日', s: '度数就是日数。书里只举到三度，往后照度数加减。', j: ['d' + v], c: 'bad' };
    return v <= 1 ? { b: '两根绳都牵得住', s: v ? '差一度，四正的冲刚好够着，再远就断。' : '正对着，一度不差。', j: ['chong'], c: 'bad' } : v <= 3 ? { b: '只剩三合牵着', s: '四正的冲过了一度就够不着，三合的吊还能到三度。', j: ['diao'], c: 'bad' } : { b: '都够不着了', s: '过了三度，吊也吊不到。书里给的远近到此为止。', j: ['diao'], c: 'good' };
  }
  function lou(x, y, k) { return '<g class="sg-lou" data-g="' + k + '" transform="translate(' + x + ' ' + y + ')"><path class="tai" d="M-31 58L-27 12H27L31 58Z"/><path class="men" d="M-11 58V38A11 11 0 0 1 11 38V58Z"/><path class="ge" d="M-17 12V-6H17V12Z"/><path class="ding" d="M-32 -4C-24 -7 -18 -13 -15 -21H15C18 -13 24 -7 32 -4Z"/></g>'; }
  function X1(n) { return 92 + (n - 1) * 104; }
  function X2(n) { return 74 + n * 50; }
  function init(el, api) {
    var s = { tab: 0, v: 'chu' }, last = -1;
    el.innerHTML = '<div class="sg-tabs"></div><p class="gt-wen"></p><svg class="hint" viewBox="0 0 360 256" role="group" aria-label="三关">' + api.DEFS + '<clipPath id="sg-c"><rect width="360" height="256" rx="8"/></clipPath><g clip-path="url(#sg-c)"><rect class="sg-ye" width="360" height="256"/><g class="sg-jing"></g></g>' +
      '<g class="sg-sha" role="slider" tabindex="0" aria-label="煞"><rect class="hit" x="-26" y="-26" width="52" height="52"/><g class="sg-dou"><path d="M0 -21C-13 -21 -17 -8 -15 2C-14 9 -20 13 -19 18C-12 15 -8 20 0 17C8 20 12 15 19 18C20 13 14 9 15 2C17 -8 13 -21 0 -21Z"/><text y="0">煞</text></g></g></svg><div class="gt-jie" aria-live="polite"></div>';
    var $ = function (q) { return el.querySelector(q); }, $$ = function (q) { return [].slice.call(el.querySelectorAll(q)); }, svg = $('svg'), g = $('.sg-sha');
    function mv(x, y) { g.style.transform = 'translate(' + x + 'px,' + y + 'px)'; }
    function build() {
      var h = '', i;
      $('.sg-tabs').innerHTML = api.tabs(T.map(function (x) { return x.t; }), s.tab, 'data-j'); $('.gt-wen').textContent = T[s.tab].w; svg.setAttribute('data-t', s.tab);
      if (s.tab === 0) {
        h = '<path class="sg-shan" d="M0 92C40 62 66 84 100 66S170 78 210 60S290 30 360 58V150H0Z"/><path class="sg-qiang" d="M0 92H276V140H0Z"/><path class="sg-lu" d="M0 140H360V172H0Z"/>' + KS.map(function (k) { return lou(K[k][0], k === 'zheng' ? 64 : 82, k); }).join('') +
          KS.map(function (k) { return '<text class="ming" data-m="' + k + '" x="' + K[k][0] + '" y="156">' + K[k][1] + '</text>'; }).join('') +
          '<path class="sg-guang"/><path class="sg-xian" d="M14 220H346"/><path class="sg-duan"/>' + JX.map(function (x, i) { return '<path class="sg-jie" d="M' + x + ' 208V232"/><text class="jie" x="' + x + '" y="245">' + ['上节', '下节', '上节'][i] + '</text>'; }).join('');
      } else if (s.tab === 1) {
        h = '<path class="sg-shan" d="M0 74C60 44 120 70 180 50S300 40 360 62V130H0Z"/><path class="sg-lu" d="M0 106H360V134H0Z"/>' + '<text class="ming tou" x="30" y="120">入关</text>';
        for (i = 1; i < 4; i++) h += '<path class="sg-jie" d="M' + X1(i) + ' 100V112"/><text class="ming" x="' + X1(i) + '" y="122">' + '一二三'[i - 1] + '度</text><g class="sg-ri" data-r="' + i + '"><rect x="' + (X1(i) - 32) + '" y="168" width="64" height="54" rx="5"/><text x="' + X1(i) + '" y="195">' + '一二三'[i - 1] + '日</text></g>';
        h += '<path class="sg-xian" d="M14 236H346"/><path class="sg-jie zhu" d="M30 160V236"/><text class="ming tou" x="30" y="148">节</text><path class="sg-lian"/>';
      } else {
        h = '<path class="sg-lu" d="M0 200H360V256H0Z"/>' + [['三合吊', 72, 3], ['四正冲', 146, 1]].map(function (r, i) {
          var t = '<g class="sg-sheng" data-s="' + i + '"><text class="ming qi" x="84" y="' + (r[1] - 26) + '">' + r[0] + '</text><path class="gai" d="M74 ' + r[1] + 'H' + X2(r[2]) + '"/><path class="sheng"/><path class="huan" d="M-9 0a9 9 0 1 0 18 0a9 9 0 1 0 -18 0"/></g>'; return t;
        }).join('') + '<g class="sg-xz"><path d="M58 30H74V176H58Z"/><text x="36" y="104">限</text></g>';
        for (i = 0; i < 6; i++) h += '<path class="sg-jie" d="M' + X2(i) + ' 196V204"/><text class="ming" x="' + X2(i) + '" y="240">' + (i ? '一二三四五'[i - 1] + '度' : '正对') + '</text>';
      }
      $('.sg-jing').innerHTML = h; last = s.tab;
    }
    function here() { return s.tab === 0 ? [K[s.v][0], s.v === 'zheng' ? 26 : 44] : s.tab === 1 ? [X1(s.v), 78] : [X2(s.v), 212]; }
    function draw(hx, hy) {
      if (last !== s.tab) { build(); svg.getBoundingClientRect(); }
      var r = duan(s), q = here(), x = hx === undefined ? q[0] : hx;
      mv(x, hy === undefined ? q[1] : hy);
      g.setAttribute('aria-valuetext', s.tab ? (s.tab === 1 ? '入关' : '差') + s.v + '度，' + r.b : K[s.v][1] + '，' + r.b);
      if (s.tab === 0) {
        var a = { chu: [JX[0] + 6, JX[1] - 6], mo: [JX[1] + 6, JX[2] - 6], zheng: [JX[0] - 9, JX[0] + 9] }[s.v], gx = K[s.v][0];
        $('.sg-duan').setAttribute('d', a ? 'M' + a[0] + ' 220H' + a[1] : 'M0 0');
        $('.sg-guang').setAttribute('d', a ? s.v === 'zheng' ? 'M292 128L' + a[0] + ' 214H' + a[1] + 'L304 128Z' : 'M' + (gx - 11) + ' 140L' + a[0] + ' 214H' + a[1] + 'L' + (gx + 11) + ' 140Z' : 'M0 0');
        $$('.sg-lou').forEach(function (l) { l.classList.toggle('ha', l.getAttribute('data-g') === s.v); });
        $$('[data-m]').forEach(function (l) { l.classList.toggle('on', l.getAttribute('data-m') === s.v); });
      } else if (s.tab === 1) {
        $$('.sg-ri').forEach(function (l) { l.classList.toggle('ha', +l.getAttribute('data-r') === s.v); l.classList.toggle('guo', +l.getAttribute('data-r') < s.v); });
        $('.sg-lian').setAttribute('d', 'M' + X1(s.v) + ' 134V164');
      } else $$('.sg-sheng').forEach(function (l, i) {
        var y = [72, 146][i], ok = s.v <= [3, 1][i], m = X2([3, 1][i]);
        l.classList.toggle('duan', !ok);
        l.querySelector('.sheng').setAttribute('d', ok ? 'M74 ' + y + 'Q' + (74 + x) / 2 + ' ' + (y + Math.max(0, 14 - (x - 74) / (m - 74) * 13)) + ' ' + (x - 9) + ' ' + y : 'M74 ' + y + 'C90 ' + (y + 4) + ' ' + (m - 26) + ' ' + y + ' ' + (m - 12) + ' ' + (y + 26));
        l.querySelector('.huan').setAttribute('transform', 'translate(' + x + ' ' + y + ')');
      });
      var h = '<b class="' + r.c + '">' + r.b + '</b><p>' + r.s + '</p>';
      if (h !== draw.h) { draw.h = h; $('.gt-jie').innerHTML = h; api.light(r.j); }
    }
    function touch() { svg.classList.remove('hint'); }
    var d;
    api.drag(g, {
      start: function (p) { touch(); var q = here(); d = [q[0] - p.x, q[1] - p.y]; g.classList.add('tuo'); svg.classList.add('zou'); },
      move: function (p) {
        var x = p.x + d[0], y = here()[1];
        if (s.tab === 0) { x = Math.max(40, Math.min(326, x)); s.v = KS.reduce(function (a, b) { return Math.abs(K[b][0] - x) < Math.abs(K[a][0] - x) ? b : a; }); y = here()[1]; }
        else if (s.tab === 1) { x = Math.max(80, Math.min(312, x)); s.v = Math.max(1, Math.min(3, Math.round((x - 92) / 104) + 1)); }
        else { x = Math.max(74, Math.min(326, x)); s.v = Math.max(0, Math.min(5, Math.ceil((x - 74) / 50 - .08))); }
        draw(x, y);
      },
      end: function () { g.classList.remove('tuo'); svg.classList.remove('zou'); draw(); }
    });
    g.addEventListener('keydown', function (ev) {
      var k = { ArrowLeft: -1, ArrowRight: 1, Enter: 2 }[ev.key], a = s.tab === 0 ? KS : s.tab === 1 ? [1, 2, 3] : [0, 1, 2, 3, 4, 5], i = a.indexOf(s.v);
      if (!k) return; ev.preventDefault(); touch(); s.v = k === 2 ? a[(i + 1) % a.length] : a[Math.max(0, Math.min(a.length - 1, i + k))]; draw();
    });
    $('.sg-tabs').addEventListener('click', function (ev) { var b = ev.target.closest('[data-j]'); if (!b) return; var n = +b.getAttribute('data-j'); svg.classList.add('hint'); go([n, ['chu', 1, 1][n]]); $('[data-j="' + n + '"]').focus({ preventScroll: true }); });
    function go(v) { s = { tab: v[0], v: v[1] }; draw(); }
    draw();
    return { go: go };
  }
  function test(ok) {
    Object.keys(ju).forEach(function (k) { ok(duan({ tab: ju[k].go[0], v: ju[k].go[1] }).j.indexOf(k) >= 0, k + ' 去了不亮'); });
    KS.forEach(function (k) { ok(duan({ tab: 0, v: k }), k); });
    [0, 1, 2, 3, 4, 5].forEach(function (n) { var b = duan({ tab: 2, v: n }).b; ok(/两根/.test(b) === n <= 1 && /三合/.test(b) === (n > 1 && n <= 3), n + '度 ' + b); });
  }
  G.def('018', { zhi: '煞守在一宫的哪一关，险就应在哪一段节气。', ju: ju, init: init, test: test });
})();
