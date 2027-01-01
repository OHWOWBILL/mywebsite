/* 051 心授磨镌赋 · 命是一团火。柴生它（恩），水灭它（难），堤挡水（用），斧劈柴又生水（仇）。
   整篇只证一件事：吉凶不在单颗，在它碰见谁。画面建一次，之后只换 class。
   s = [题, 来的那样]：题 0 先有难，1 先有恩，2 难或恩挪进四家宫 */
(function () {
  'use strict';
  var ju = {
    tou:   { at: '051-002', q: '难若当头何用说？', go: [0, ''] },
    zhi:   { at: '051-002', q: '富贵双全，盖是用星制难', go: [0, 'yong'] },
    hua:   { at: '051-002', q: '化难生恩，福来不小', go: [0, 'en'] },
    dang:  { at: '051-003', q: '难星有党得地，祸不可言', go: [0, 'chou'] },
    gui:   { at: '051-002', q: '两鬼自斗，岂是无灾？', go: [0, 'nan'] },
    shou:  { at: '051-003', q: '恩守命宫，有福有禄', go: [1, ''] },
    shang: { at: '051-002', q: '贫寒一世，只缘仇主伤恩', go: [1, 'chou'] },
    mu:    { at: '051-002', q: '二母争权，决不为福', go: [1, 'en'] },
    chong: { at: '051-002', q: '恩星纵显，重见无功', go: [1, 'en'] },
    wei:   { at: '051-003', q: '恩居用位，纵逢仇忌也欣彰', go: [1, 'yong'] },
    nn:    { at: '051-002', q: '难守难宫祸不浅', go: [2, 'nan', 'nan'] },
    ee:    { at: '051-002', q: '恩居恩地福无量', go: [2, 'en', 'en'] },
    ne:    { at: '051-002', q: '难守恩宫，转凶成吉', go: [2, 'en', 'nan'] },
    ec:    { at: '051-002', q: '恩居仇地，纵发亦轻', go: [2, 'chou', 'en'] },
    ny:    { at: '051-002', q: '遇难不凶，由是难居用地', go: [2, 'yong', 'nan'] },
    fa:    { at: '051-002', q: '逢恩不发，盖因恩在仇宫', go: [2, 'chou', 'en'] },
    shi:   { at: '051-003', q: '恩星坐实逢生，福真堪恃', go: [2, 'nan', 'en'] }
  };
  var WU = { en: ['恩', '柴', '木'], nan: ['难', '水', '水'], yong: ['用', '土', '土'], chou: ['仇', '斧', '金'] };
  /* 火势 h：0 将灭 1 弱 2 平 3 旺 */
  var T = [
    { t: '遇难', w: '命是这团火，水正漫过来。拖一样东西进去，看谁救得了它。', gu: 'nan', wu: ['yong', 'en', 'chou', 'nan'], r: {
      '':  { c: 'nan', h: 1, ji: -1, b: '难星当头', p: '克命的叫难。没有人拦，水就直扑到火上。', j: ['tou'] },
      yong: { c: 'nan yong', h: 3, ji: 1, b: '用制住了难', p: '命生出来、又能挡水的叫用。堤一筑，水再大也到不了火边。', j: ['zhi'] },
      en:  { c: 'nan en', h: 3, ji: 1, b: '难化成了恩', p: '水不扑火了，先去养木，木再来生火。绕一道弯，对头变成帮手。', j: ['hua'] },
      chou: { c: 'nan chou da', h: 0, ji: -1, b: '难有了党', p: '斧是金，金生水。仇没有直接碰火，却在背后给难添力。', j: ['dang'] },
      nan: { c: 'nan nan2', h: 0, ji: -1, b: '两鬼自斗', p: '来了两颗难。它们自己也争，可是争的时候命一样遭殃。', j: ['gui'] } } },
    { t: '得恩', w: '柴添足了，火正旺。拖一样东西进去，看什么会坏了它。', gu: 'en', wu: ['chou', 'en', 'nan', 'yong'], r: {
      '':  { c: 'en', h: 3, ji: 1, b: '恩星守命', p: '生命的叫恩。有柴，火就旺。', j: ['shou'] },
      chou: { c: 'en chou', h: 0, ji: -1, b: '仇伤了恩', p: '斧不砍火，只劈柴。柴没了，火自己就灭。', j: ['shang'] },
      en:  { c: 'en en2', h: 1, ji: -1, b: '恩多反闷', p: '再好的柴，压上两大堆也透不过气。恩只要一颗得力。', j: ['mu', 'chong'] },
      nan: { c: 'nan en', h: 3, ji: 1, b: '来难也不怕', p: '有柴在前头接着，水去养木，火照旧旺。', j: ['hua'] },
      yong: { c: 'en yong', h: 3, ji: 1, b: '恩用都在', p: '柴烧着，堤也筑好了。书里说，这时仇忌来了也无妨。', j: ['wei'] } } },
    { t: '坐在谁家', w: '星坐进谁的宫，就像碰见谁。把它拖过四家，看火。', gu: '', wu: ['en', 'yong', 'chou', 'nan'], r: {
      nanen: { c: 'nan en', h: 3, ji: 1, b: '难坐恩宫', p: '和水遇上柴是一回事，凶的转成了吉的。', j: ['ne'] },
      nanyong: { c: 'nan yong', h: 3, ji: 1, b: '难坐用宫', p: '一进门就被管住，所以遇见难也不凶。', j: ['ny'] },
      nanchou: { c: 'nan chou da', h: 0, ji: -1, b: '难坐仇宫', p: '仇生难，等于住进了同党家里。', j: ['dang'] },
      nannan: { c: 'nan da', h: 0, ji: -1, b: '难坐难宫', p: '回到自己家，水势最足。', j: ['nn'] },
      enen: { c: 'en', h: 3, ji: 1, b: '恩坐恩宫', p: '回到自己家，柴源源不断。', j: ['ee'] },
      enyong: { c: 'en yong', h: 3, ji: 1, b: '恩坐用宫', p: '恩和用合在一处，仇忌来了也无妨。', j: ['wei'] },
      enchou: { c: 'en chou', h: 1, ji: -1, b: '恩坐仇宫', p: '遇见恩却不发，因为它住在劈柴的人家里。', j: ['ec', 'fa'] },
      ennan: { c: 'nan en', h: 3, ji: 1, tong: 1, b: '恩坐难宫', p: '水生木，恩在难宫反而得生。', j: ['shi'] } } }
  ];
  function P(c, d) { return '<path class="' + c + '" d="' + d + '"/>'; }
  function log(x, y, a, w) { return '<g transform="translate(' + x + ' ' + y + ') rotate(' + a + ')"><rect class="mu" x="' + -w / 2 + '" y="-7" width="' + w + '" height="14" rx="7"/><circle class="lun" cx="' + (w / 2 - 7) + '" r="3.4"/></g>'; }
  var FU = P('bing', 'M0 0L22 -50') + P('ren', 'M17 -52L31 -46L23 -25C14 -28 8 -35 7 -43Z');
  var JING =
    P('di', 'M0 178H360V186H0Z') +
    '<g class="shui a">' + P('lang', 'M0 178V126C14 118 24 132 38 126S64 118 78 128S100 136 112 130C124 124 132 138 142 150S160 172 172 178Z') + P('bo', 'M8 142q9 -6 18 0t18 0t18 0t18 0M4 160q9 -6 18 0t18 0t18 0t18 0t18 0') + '</g>' +
    '<g class="shui b">' + P('lang', 'M360 178V126C346 118 336 132 322 126S296 118 282 128S262 124 248 142S220 172 206 178Z') + P('bo', 'M352 142q-9 -6 -18 0t-18 0t-18 0M356 160q-9 -6 -18 0t-18 0t-18 0t-18 0') + '</g>' +
    '<g class="di-tu">' + P('tu', 'M100 178L112 106H136L150 178Z') + P('tuw', 'M110 124H138M107 142H142M104 160H146M122 108V124M130 124V142M116 142V160M134 160V176') + '</g>' +
    '<g class="ya">' + P('yan', 'M178 92C170 80 186 72 178 58M196 88C188 74 204 66 196 50') + '</g>' +
    '<g transform="translate(188 172)"><g class="huo">' + P('w', 'M0 0C-30 0 -38 -22 -26 -44C-22 -36 -18 -34 -14 -34C-18 -58 -4 -72 4 -88C6 -68 22 -62 24 -42C27 -45 28 -48 29 -52C42 -28 32 0 0 0Z') + P('n', 'M0 -2C-15 -2 -18 -14 -12 -26C-9 -21 -7 -20 -5 -21C-6 -34 1 -42 5 -50C6 -38 16 -32 16 -18C16 -8 10 -2 0 -2Z') + '</g></g>' +
    '<g class="xiao">' + log(176, 173, 8, 44) + log(202, 173, -8, 44) + '</g>' +
    '<g class="chai"><g class="zuo">' + log(170, 170, 12, 62) + '</g><g class="you">' + log(206, 170, -12, 62) + '</g><g class="shang">' + log(188, 158, 0, 58) + '</g></g>' +
    '<g class="ya2">' + log(168, 146, 14, 74) + log(210, 144, -12, 74) + log(188, 128, 3, 78) + log(182, 112, -7, 70) + '</g>' +
    '<g class="nya">' + P('ye', 'M150 156C140 148 142 138 148 134C156 140 156 150 150 156Z') + P('ye', 'M226 156C236 150 236 138 230 134C222 140 220 150 226 156Z') + P('ye', 'M160 148C160 138 168 134 174 134C174 144 168 149 160 148Z') + P('ye', 'M216 148C216 138 208 134 202 134C202 144 208 149 216 148Z') + '</g>' +
    '<g class="fu"><g class="fz">' + FU + '</g></g>';
  var TU = {
    en: log(-7, 4, 20, 34) + log(8, 4, -20, 34) + log(0, -6, 0, 34),
    nan: P('lang', 'M0 -18C10 -4 14 2 14 8A14 14 0 0 1 -14 8C-14 2 -10 -4 0 -18Z'),
    yong: P('tu', 'M-20 15L-10 -14H10L20 15Z') + P('tuw', 'M-14 0H14M0 -14V0M-6 0V14M8 0V14'),
    chou: '<g transform="translate(-12 18) scale(.72)">' + FU + '</g>'
  };
  var JIA = P('wu', 'M-36 -12L0 -36L36 -12M-28 -14V22H28V-14');

  function key(s) { return s[0] === 2 ? s[2] + s[1] : s[1]; }

  function init(el, api) {
    var s = [0, '', 'nan'], built = -1, moved = false;
    el.innerHTML = '<div class="t-tabs"></div><p class="gt-wen"></p><div class="gt-stage"></div><div class="gt-jie" aria-live="polite"></div>';
    var $ = function (q) { return el.querySelector(q); }, $$ = function (q) { return [].slice.call(el.querySelectorAll(q)); };
    var X = [54, 138, 222, 306], stage = $('.gt-stage'), svg;

    function build() {
      var T0 = T[s[0]], jia = s[0] === 2;
      built = s[0];
      $('.t-tabs').innerHTML = api.tabs(T.map(function (t) { return t.t; }), s[0], 'data-t');
      $('.gt-wen').textContent = T0.w;
      stage.innerHTML = '<svg viewBox="0 0 360 276" role="group" aria-label="命是一团火">' + '<g class="jing">' + JING + '</g>' +
        T0.wu.map(function (k, i) {
          var w = WU[k];
          return jia ? '<g class="jia" data-jia="' + k + '" role="button" tabindex="0" aria-label="坐进' + w[0] + '宫" transform="translate(' + X[i] + ' 226)"><rect class="hit" x="-42" y="-38" width="84" height="88"/>' + JIA + '<text class="ming" y="39">' + w[0] + '宫</text></g>'
            : '<g class="wu-k" data-k="' + k + '" role="button" tabindex="0" aria-label="' + w[0] + '，' + w[1] + '" transform="translate(' + X[i] + ' 222)"><g class="tuo"><g class="dou"><circle class="hit" r="34"/><g class="tux">' + TU[k] + '</g><text class="ming" y="34">' + w[0] + '</text></g></g></g>';
        }).join('') + (jia ? '<g class="xing"><g class="dou"><circle class="hit" r="26"/><circle class="q" r="17"/><text class="zi"></text></g></g>' : '') + '</svg>' +
        (jia ? '<button type="button" class="huan"></button>' : '');
      svg = stage.firstChild;
      if (!moved) svg.classList.add('hint');
      if (jia) dragJia(); else $$('.wu-k').forEach(dragWu);
    }
    function touch() { moved = true; svg.classList.remove('hint'); }
    function dragWu(g) {
      var k = g.getAttribute('data-k'), tuo = g.querySelector('.tuo'), p0, far;
      api.drag(g, {
        start: function (p) { p0 = p; far = 0; touch(); g.classList.add('na'); g.parentNode.appendChild(g); },
        move: function (p) {
          var x = p.x - p0.x, y = p.y - p0.y; far = Math.max(far, Math.abs(x) + Math.abs(y));
          tuo.setAttribute('transform', 'translate(' + x.toFixed(1) + ' ' + y.toFixed(1) + ')');
          svg.classList.toggle('jin', p.y < 186);
        },
        end: function (p, e) {
          g.classList.remove('na'); svg.classList.remove('jin'); tuo.removeAttribute('transform');
          if (e.type === 'pointercancel') return;
          if (far < 7) set(s[1] === k ? '' : k); else if (p.y < 186) set(k);
        }
      });
      g.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); set(s[1] === k ? '' : k); } });
    }
    function dragJia() {
      var x = $('.xing');
      function near(p) { var i = 0; X.forEach(function (v, n) { if (Math.abs(v - p.x) < Math.abs(X[i] - p.x)) i = n; }); return T[2].wu[i]; }
      api.drag(x, {
        start: function () { touch(); x.classList.add('na'); },
        move: function (p) { x.style.transform = 'translate(' + Math.max(20, Math.min(340, p.x)).toFixed(1) + 'px,' + Math.max(196, Math.min(240, p.y)).toFixed(1) + 'px)'; set(near(p)); },
        end: function () { x.classList.remove('na'); seat(); }
      });
      $$('.jia').forEach(function (g) {
        var f = function () { touch(); set(g.getAttribute('data-jia')); seat(); };
        g.addEventListener('click', f);
        g.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); f(); } });
      });
    }
    function seat() { $('.xing').style.transform = 'translate(' + X[T[2].wu.indexOf(s[1])] + 'px,228px)'; }
    function set(k) { if (s[1] !== k) { s[1] = k; draw(); } }

    function draw() {
      if (built !== s[0]) { build(); svg.getBoundingClientRect(); }
      var R = T[s[0]].r[key(s)];
      $('.jing').setAttribute('class', 'jing ' + R.c + ' h' + R.h);
      $$('.wu-k').forEach(function (g) { var on = g.getAttribute('data-k') === s[1]; g.classList.toggle('yong-le', on); g.setAttribute('aria-pressed', on); });
      if (s[0] === 2) {
        $('.xing').setAttribute('class', 'xing wx-' + WU[s[2]][2] + ($('.xing').classList.contains('na') ? ' na' : ''));
        $('.xing .zi').textContent = WU[s[2]][0];
        $('.huan').textContent = '换成' + (s[2] === 'nan' ? '恩' : '难') + '星';
        $$('.jia').forEach(function (g) { g.classList.toggle('on', g.getAttribute('data-jia') === s[1]); });
        if (!$('.xing.na')) seat();
      }
      $('.gt-jie').innerHTML = '<b class="' + (R.ji > 0 ? 'good' : 'bad') + '">' + R.b + '</b><p>' + R.p + (R.tong ? '<span class="gt-tong">通用</span>' : '') + '</p>';
      api.light(R.j);
    }
    el.addEventListener('click', function (ev) {
      var t = ev.target.closest('[data-t]');
      if (t) { var i = +t.dataset.t; s = [i, i === 2 ? 'nan' : '', 'nan']; draw(); $('[data-t="' + i + '"]').focus({ preventScroll: true }); }
      else if (ev.target.closest('.huan')) { touch(); s[2] = s[2] === 'nan' ? 'en' : 'nan'; draw(); }
    });
    draw();
    return { go: function (v) { moved = true; s = [v[0], v[1], v[2] || 'nan']; draw(); if (svg) svg.classList.remove('hint'); } };
  }

  function test(ok) {
    var G = window.GJT, wx = { ming: '火' };
    Object.keys(WU).forEach(function (k) { wx[k] = WU[k][2]; });
    ok(G.SHENG[wx.en] === '火' && G.KE[wx.nan] === '火' && G.KE[wx.yong] === wx.nan && G.SHENG['火'] === wx.yong && G.KE[wx.chou] === wx.en && G.SHENG[wx.chou] === wx.nan, '恩难用仇的生克');
    T.forEach(function (t, i) {
      Object.keys(t.r).forEach(function (k) { var R = t.r[k]; ok(R.j.every(function (x) { return ju[x]; }), i + k + ' 无句'); ok((R.ji > 0) === (R.h === 3), i + k + ' 火势与吉凶'); });
      t.wu.forEach(function (k) { (i === 2 ? ['nan', 'en'] : ['']).forEach(function (x) { ok(t.r[x + k], i + x + k + ' 缺'); }); });
    });
    Object.keys(ju).forEach(function (k) { var g = ju[k].go, R = T[g[0]].r[key(g)]; ok(R && R.j.indexOf(k) >= 0, k + ' 去处不点亮本句'); });
  }
  window.GJT.def('051', { zhi: '难不可怕，有用来制；恩不可恃，怕仇来伤。', ju: ju, init: init, test: test });
})();
