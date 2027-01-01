/* 065 小儿关煞类 · 十三种按生月配生时的关，叠在一张格子上，看它有多密。只作古说 */
(function () {
  'use strict';
  var G = window.GJT, Z = G.ZHI, YUE = '正二三四五六七八九十'.split('').concat('冬', '腊');
  function ji(a) { return function (m) { return a[Math.floor(m / 3)]; }; }                                   // 按季，m 自正月起
  function yue(a) { return function (m) { return a[m % a.length]; }; }                                      // 按月
  var GUAN = [
    { n: '四季关', k: 2, q: '春关牛与蛇，夏生龙猴嗟', f: ji(['丑巳', '辰申', '未亥', '戌寅']), p: 1 },
    { n: '四柱关', k: 6, q: '正七休生巳亥时，二八辰戌不堪推', f: yue(['巳亥', '辰戌', '卯酉', '寅申', '丑未', '子午']) },
    { n: '百日关', k: 12, q: '寅申巳亥月，忌辰戌丑未时', f: yue(['辰戌丑未', '寅申巳亥', '子午卯酉']) },
    { n: '阎王关', k: 22, q: '春忌牛羊水上波，夏逢辰戌见阎罗', f: ji(['丑未', '辰戌', '子午', '寅卯']), p: 1 },
    { n: '断桥关', k: 26, q: '正寅二兔三猴走，四月耕牛懒下田', f: yue('寅卯申丑戌酉辰巳午未亥子'.split('')) },
    { n: '夜啼关', k: 93, q: '春马夏鸡秋怕子，冬兔三周半夜啼', f: ji(['午', '酉', '子', '卯']), p: 1 },
    { n: '深水关', k: 96, q: '春忌寅申夏忌羊，秋生鸡嘴实堪伤', f: ji(['寅申', '未', '酉', '丑']), p: 1 },
    { n: '急脚关', k: 75, q: '三春亥子不过关，夏月卯未实堪叹', f: ji(['亥子', '卯未', '寅戌', '丑辰']), p: 1 },
    { n: '下情关', k: 100, q: '春生寅酉子，夏生戌亥巳', f: ji(['寅酉子', '戌亥巳', '申丑', '子午']), p: 1 },
    { n: '水火关', k: 103, q: '春月生戌未，夏月见丑辰', f: ji(['戌未', '丑辰', '丑戌', '未辰']), p: 1 },
    { n: '浴盆煞', k: 116, q: '春忌龙兮夏忌羊', f: ji(['辰', '未', '戌', '丑']), p: 1 },
    { n: '将军箭', k: 137, q: '酉戌辰时春不旺，未卯子时夏中亡', f: ji(['酉戌辰', '未卯子', '午寅丑', '亥申巳']), p: 1 },
    { n: '金锁匙', k: 143, q: '三九犬儿寻声吠，四十逢猪是锁匙', f: yue('申酉戌亥子丑'.split('')) }
  ];
  var MEN = [
    { n: '四季关', k: 4, q: '只一位不为关', b: '只占一位，不算', s: '要两个时辰都占全，像两头的门都关上，才叫关。' },
    { n: '阎王关', k: 24, q: '日生旺无妨', b: '日主生旺，无妨', s: '自己站得稳，这一关就拦不住。' },
    { n: '雷公关', k: 33, q: '雷公关天月二德可解', b: '二德可解', s: '命里有天德、月德，就解开了。' },
    { n: '鸡飞关', k: 43, q: '夜生不妨', b: '夜生不妨', s: '只管白天，夜里生的不论。后半句另说行限时仍忌。' },
    { n: '断肠关', k: 89, q: '旺无妨', b: '旺也无妨', s: '和阎王关一样，也是看日主有没有力。' },
    { n: '千日关', k: 110, q: '防过千日之外则不妨', b: '过了千日，不妨', s: '有个期限，期限一过就不再论。' }
  ];
  var ju = {};
  function at(n) { return '065-' + ('00' + n).slice(-3); }
  GUAN.forEach(function (g, i) { ju['g' + i] = { at: at(g.k), q: g.q, go: { t: 1, i: i } }; });
  MEN.forEach(function (g, i) { ju['m' + i] = { at: at(g.k), q: g.q, go: { t: 2, i: i } }; });
  function has(g, m, h) { return g.f(m).indexOf(Z[h]) >= 0; }
  function shu(n, m, h) { return GUAN.slice(0, n).filter(function (g) { return has(g, m, h); }).length; }
  function kong(n) { var c = 0; for (var m = 0; m < 12; m++) for (var h = 0; h < 12; h++) if (!shu(n, m, h)) c++; return c; }

  function init(el, api) {
    var cur = 0, n = 1, one = 0, open = {}, T = ['叠起来', '分开看', '留了口'];
    var W = ['拖下面的圆点，一种一种叠上去，看还空几格。', '拖圆点换着看。横条是按季排，台阶是按月排。', '点一扇关着的门，看书里给它留了什么口。'];
    var C = 25, X0 = 30, Y0 = 22, LX = 26, LW = 300;
    el.innerHTML = '<div class="t"></div><p class="gt-wen"></p><div class="gt-stage"></div><div class="gt-jie" aria-live="polite"></div>';
    var t = el.children[0], w = el.children[1], st = el.children[2], jie = el.children[3], svg;
    function say(b, s, k, c) { jie.innerHTML = '<b class="' + (c || '') + '">' + b + '</b><p>' + s + '</p>'; api.light(k); }

    function grid() {
      var s = '', m, h;
      for (m = 0; m < 12; m++) s += '<text class="tou" x="' + (X0 + C * (m + .5)) + '" y="11">' + YUE[m] + '</text>';
      for (h = 0; h < 12; h++) { s += '<text class="tou" x="13" y="' + (Y0 + C * (h + .5)) + '">' + Z[h] + '</text>'; for (m = 0; m < 12; m++) s += '<rect x="' + (X0 + C * m + 1) + '" y="' + (Y0 + C * h + 1) + '" width="' + (C - 2) + '" height="' + (C - 2) + '" rx="3"/>'; }
      st.innerHTML = '<svg class="gs" viewBox="0 0 334 384" role="group" aria-label="横排生月，竖排生时"><g class="ge">' + s + '</g><path class="gui" d="M' + LX + ' 356H' + (LX + LW) + '"/>' + GUAN.map(function (g, i) { return '<circle class="ke" cx="' + (LX + LW / 12 * i) + '" cy="356" r="3"/>'; }).join('') +
        '<rect class="tuo" x="0" y="336" width="334" height="44"/><g class="na" role="slider" tabindex="0" aria-valuemin="1" aria-valuemax="13"><g><circle r="11"/></g></g></svg>';
      svg = st.firstChild;
      var na = svg.querySelector('.na');
      function dao(p) { na.classList.remove('is-hint'); ding(Math.max(0, Math.min(12, Math.round((p.x - LX) / LW * 12)))); }
      api.drag(svg.querySelector('.tuo'), { start: dao, move: dao });
      api.drag(na, { start: function () {}, move: dao });
      na.addEventListener('keydown', function (e) { var d = { ArrowRight: 1, ArrowUp: 1, Enter: 1, ArrowLeft: -1, ArrowDown: -1 }[e.key]; if (d) { e.preventDefault(); ding(Math.max(0, Math.min(12, (cur ? one : n - 1) + d))); } });
      na.classList.add('is-hint'); hua();
    }
    function ding(i) { if (cur) one = i; else n = i + 1; hua(); }
    function hua() {
      var i = cur ? one : n - 1, r = svg.querySelectorAll('.ge rect'), k = 0;
      for (var h = 0; h < 12; h++) for (var m = 0; m < 12; m++) { var c = cur ? (has(GUAN[one], m, h) ? 3 : 0) : shu(n, m, h); r[k++].setAttribute('class', 'd' + Math.min(5, c)); }
      var na = svg.querySelector('.na'); na.style.transform = 'translate(' + (LX + LW / 12 * i) + 'px,356px)';
      na.setAttribute('aria-valuenow', i + 1); na.setAttribute('aria-valuetext', GUAN[i].n);
      [].forEach.call(svg.querySelectorAll('.ke'), function (c, j) { c.classList.toggle('on', cur ? j === i : j <= i); });
      var g = GUAN[i];
      if (cur) say(g.n, g.p ? '一季三个月用同一组时辰，所以连成横条。' : i === 2 ? '三个月一轮，每个月占四个时辰。' : g.n === '断桥关' ? '十二个月各占一个时辰，没有两个月相同。' : '六个月一轮，一个月挪一步。', ['g' + i]);
      else {
        var x = kong(n);
        say(n === 1 ? '只有' + g.n + '，空着' + x + '格' : '叠到第' + n + '种，空着' + x + '格', n === 13 ? '一百四十四格里，' + (144 - x) + '格都有关。人人碰得上，碰上也就说明不了什么。' : n === 1 ? '横排生月，竖排生时，填了色的就是犯关。' : '刚叠上' + g.n + '。颜色越深，同一格里的关越多。', ['g' + i]);
      }
    }

    function men() {
      st.innerHTML = '<svg class="gs men" viewBox="0 0 334 384" role="group" aria-label="六道关">' + MEN.map(function (g, i) {
        var x = 59 + i % 3 * 108, y = 92 + Math.floor(i / 3) * 184;
        return '<g class="m" data-i="' + i + '" role="button" tabindex="0" aria-label="' + g.n + '" transform="translate(' + x + ' ' + y + ')"><rect class="hit" x="-50" y="-78" width="100" height="170"/><path class="lu" d="M-33 50V-14A33 33 0 0 1 33 -14V50Z"/><path class="yuan" d="M-10 50L-3 2H3L10 50"/>' +
          '<g class="shan zuo"><path d="M-33 50V-14A33 33 0 0 1 0 -47V50Z"/><circle cx="-6" cy="6" r="2.5"/></g><g class="shan you"><path d="M33 50V-14A33 33 0 0 0 0 -47V50Z"/><circle cx="6" cy="6" r="2.5"/></g>' +
          '<path class="kuang" d="M-40 50V-14A40 40 0 0 1 40 -14V50M-48 50H48"/><text y="72">' + g.n + '</text></g>';
      }).join('') + '</svg>';
      svg = st.firstChild;
      svg.addEventListener('click', function (e) { var m = e.target.closest('.m'); if (m) kai(+m.dataset.i); });
      svg.addEventListener('keydown', function (e) { var m = e.target.closest('.m'); if (m && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); kai(+m.dataset.i); } });
      svg.querySelector('.m').classList.add('is-hint');
      Object.keys(open).forEach(function (i) { svg.querySelectorAll('.m')[i].classList.add('is-kai'); });
      say('六道关着的门', '书里列了关，又在旁边写下什么时候不算。', []);
    }
    function kai(i) {
      open[i] = 1; svg.querySelector('.m').classList.remove('is-hint');
      [].forEach.call(svg.querySelectorAll('.m'), function (m, j) { m.classList.toggle('is-kai', !!open[j]); m.classList.toggle('is-now', j === i); });
      say(MEN[i].b, MEN[i].s, ['m' + i], 'good');
    }
    function kaiTi(i) { cur = i; t.innerHTML = api.tabs(T, i, 'data-t'); w.textContent = W[i]; if (i < 2) grid(); else men(); }
    t.addEventListener('click', function (e) { var b = e.target.closest('[data-t]'); if (b) { kaiTi(+b.dataset.t); t.querySelector('[aria-selected=true]').focus({ preventScroll: true }); } });
    kaiTi(0);
    return { go: function (v) { if (cur !== v.t) kaiTi(v.t); if (v.t === 2) kai(v.i); else ding(v.i); } };
  }

  function test(ok, text) {
    var SX = { 鼠: '子', 牛: '丑', 虎: '寅', 兔: '卯', 龙: '辰', 蛇: '巳', 马: '午', 羊: '未', 猴: '申', 鸡: '酉', 犬: '戌', 猪: '亥', 申: '申', 鸡哥: '酉' };
    function qu(s) { return s.split('').map(function (c) { return SX[c] || (Z.indexOf(c) >= 0 ? c : ''); }).join(''); }
    /* 按季的几种：把两三行歌诀里的支与属相挨个抽出来，与表里四季的顺序对 */
    function dui(n, ks, want) { var g = GUAN.filter(function (x) { return x.n === n; })[0], s = ks.map(function (k) { return qu(text[at(k)]); }).join(''); var a = (want || [0, 3, 6, 9]).map(function (m) { return g.f(m); }).join(''); ok(s === a, n + '：' + s + ' ≠ ' + a); }
    dui('四季关', [2], [0, 3]); dui('浴盆煞', [116, 117]); dui('下情关', [100, 101]); dui('水火关', [103, 104]); dui('将军箭', [137, 138]); dui('急脚关', [75, 76]); dui('深水关', [96, 97]);
    dui('断桥关', [26, 27, 28], [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]);
    dui('四柱关', [6, 7, 8], [0, 1, 2, 3, 4, 5]);
    ok(GUAN.length === 13 && kong(13) < 20, '空格 ' + kong(13));
    for (var i = 1; i < 13; i++) ok(kong(i + 1) <= kong(i), '越叠越少');
    GUAN.forEach(function (g) { if (g.p) for (var m = 0; m < 12; m += 3) ok(g.f(m) === g.f(m + 2), g.n + ' 按季'); });
  }
  G.def('065', { zhi: '小儿关煞叠得太密，几乎每个生辰都碰得上。', ju: ju, init: init, test: test });
})();
