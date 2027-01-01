/* 103 挈要捷驰玄妙诀 · 一个官站在台上，几根柱子各写一个字。抽掉一根，台塌人落，看他落到哪里。
   s = [第几样官, 抽掉的那根 -1 无]。zhu 柱：[字, 抽后的结论, 理, 句, 通用, 好坏] */
(function () {
  'use strict';
  var G = window.GJT;
  var ju = {
    quan: { at: '103-005', q: '身旺有杀逢印绶，权断之官', go: [0, -1] },
    yin:  { at: '103-002', q: '逢煞而看印，遇印荣华', go: [0, 2] },
    jiu:  { at: '103-007', q: '印旺身强多嗜酒', go: [0, 1] },
    pin:  { at: '103-004', q: '官杀混杂，身弱则贫', go: [0, 0] },
    bing: { at: '103-005', q: '阳刃偏官有制，膺职掌于兵刑', go: [1, -1] },
    ming: { at: '103-007', q: '正官正印，居官不显，羊刃七杀，出仕驰名', go: [1, 2] },
    ren:  { at: '103-008', q: '羊刃者不可便言凶身弱喜权之妙', go: [1, 1] },
    mu:   { at: '103-005', q: '正官正印无伤，出仕牧其士庶', go: [2, -1] },
    shang: { at: '103-007', q: '伤官见官，妙入财印之地', go: [2, 2] },
    ru:   { at: '103-008', q: '正官正印无杀儒学之官故云不显', go: [2, -1] },
    liang: { at: '103-005', q: '财旺稼穑，给饷之官', go: [3, -1] },
    shang2: { at: '103-007', q: '土多水浅，行商针线之工', go: [3, 0] },
    jie:  { at: '103-004', q: '财轻莫逢劫地', go: [3, 2] },
    jia:  { at: '103-008', q: '稼穑言土多给饷官粮之职', go: [3, 1] },
    han:  { at: '103-007', q: '癸日癸时兼亥丑，魁名及第入翰林', go: [4, -1] }
  };
  var TI = [
    { t: '断案', guan: '权断之官', p: '煞是威，印是理，身旺才镇得住。三样齐了，才断得了别人的事。', j: ['quan'], zhu: [
      ['身旺', '压垮了', '煞还在，自己却弱了。书里说身弱遇官杀混杂，就贫。', ['pin']],
      ['煞', '闲人好酒', '没有煞，就没有威。剩下身强印旺，书里说这种人多爱喝酒。', ['jiu']],
      ['印', '荣华没了', '书里说逢煞要看印。印一去，没有东西来化煞，它就直冲自己来。', ['yin']]] },
    { t: '掌兵', guan: '掌兵刑', p: '刃是刀，煞是敌，制是军令。刀有去处，又有令管着，才带得了兵。', j: ['bing'], zhu: [
      ['羊刃', '手里没刀', '煞有制，仍能做事，只是不掌兵。书里没写这一步，是照理推的。', ['bing'], 1],
      ['偏官', '刀没处用', '只剩羊刃。书里说羊刃不可一概算凶，身弱时反倒用得着它。', ['ren']],
      ['制', '刀失了管束', '刃和煞照旧出名，可是没有军令管着，凶险也大。', ['ming'], 1]] },
    { t: '牧民', guan: '牧民之官', p: '官清，印正，又没有伤官来搅，就是地方上管百姓的官。', j: ['mu', 'ru'], zhu: [
      ['正官', '没有名分', '官星就是那顶帽子。书里没写这一步，是照理推的。', ['mu'], 1],
      ['正印', '官没人护', '官还在，护着它的印没了。书里没写这一步，是照理推的。', ['mu'], 1],
      ['无伤', '官受了伤', '伤官一到，官就不清。好在还有印，书里说伤官见官，走财印的地方还有救。', ['shang']]] },
    { t: '管粮', guan: '给饷之官', p: '稼穑是土，粮食从土里出来；财又旺，所以管的是粮饷。', j: ['liang', 'jia'], zhu: [
      ['财旺', '行商做针线', '土还厚，财却浅了。土的财是水，正合书里土多水浅这一句。', ['shang2']],
      ['稼穑', '有钱不管粮', '少了厚土，财还在，只是和粮食不相干。书里没写，是照理推的。', ['jia'], 1],
      ['无劫', '财被劫走', '财最怕兄弟来分。劫一到，粮仓也就空了。', ['jie']]] },
    { t: '翰林', guan: '入翰林', p: '癸日、癸时，中间再夹着亥和丑。四个字挤在一处，才算这一格。', j: ['han'], zhu: [
      ['癸日', '不入这一格', '日主换了，底下几个字再齐，也不是这句说的人。', ['han'], 1],
      ['癸时', '不入这一格', '少了一个癸，不成对。书里没写会落到哪里。', ['han'], 1],
      ['亥丑', '不入这一格', '亥和丑中间夹的正是子，子是癸的禄。拿走它们，禄就夹不住。', ['han'], 1]] }
  ];
  function duan(s) {
    var t = TI[s[0]], z = s[1] >= 0 && t.zhu[s[1]];
    return z ? { b: z[1], p: z[2], j: z[3], tong: z[4], c: 'bad' } : { b: t.guan, p: t.p, j: t.j, c: 'good' };
  }
  function P(c, d) { return '<path class="' + c + '" d="' + d + '"/>'; }
  function T(x, y, t, c) { return '<text x="' + x + '" y="' + y + '" class="' + (c || '') + '">' + t + '</text>'; }
  /* 人：脚在 0,0。袍、头、帽，手里的东西按官分 */
  var QI = [
    P('wu', 'M20 -46H46V-40H20ZM33 -40V-8M24 -8H42'),                                                          // 断案：惊堂木与案架
    P('wu', 'M32 0V-88M32 -88L26 -74L32 -66L38 -74Z') + P('ying', 'M26 -66Q32 -56 38 -66'),                     // 掌兵：长枪
    P('wu', 'M34 0V-78M14 -74Q34 -100 54 -74Z'),                                                                 // 牧民：伞盖
    P('wu', 'M24 0C18 -14 24 -24 30 -28H42C48 -24 54 -14 48 0ZM30 -28L28 -36M42 -28L44 -36M30 -28H42'),          // 管粮：粮袋
    P('wu', 'M26 -34L44 -74M44 -74C48 -84 50 -86 50 -92C56 -86 54 -76 48 -72ZM22 -34H30')                        // 翰林：笔
  ];
  function ren(i) {
    return P('pao', 'M-18 0L-13 -44C-8 -50 8 -50 13 -44L18 0Z') + P('xiu', 'M-12 -42L-22 -22M12 -42L24 -34') + '<circle class="tou" cy="-59" r="10"/>' +
      '<g class="mao">' + P('', i === 1 ? 'M-12 -62C-12 -80 12 -80 12 -62ZM0 -76V-84' : 'M-11 -64V-72C-11 -78 11 -78 11 -72V-64ZM-11 -67H-26M11 -67H26') + '</g><g class="qi">' + QI[i] + '</g>';
  }
  var X = [84, 180, 276], TY = 126, DI = 232;
  /* 抽掉哪根，台往哪边斜：[转角, 支点 x, 人落点 x, 人转角] */
  var QING = [[-13, 276, 30, 80], [0, 180, 180, 0], [13, 84, 330, -80]];
  function init(el, api) {
    var s = [0, -1], built = -1, svg, moved = false;
    el.innerHTML = '<div class="t-tabs"></div><p class="gt-wen"></p><div class="gt-stage"></div><div class="gt-jie" aria-live="polite"></div>';
    function $(q) { return el.querySelector(q); }
    function touch() { moved = true; svg.classList.remove('hint'); }
    function build() {
      var t = TI[s[0]]; built = s[0];
      $('.t-tabs').innerHTML = api.tabs(TI.map(function (t) { return t.t; }), s[0], 'data-j');
      $('.gt-wen').textContent = ['他站在三根柱子上。点一根柱子抽走，看他掉到哪里，再点一次放回去。', '点掉其中一根，看这位将军还剩什么。', '点掉其中一根，看这顶官帽戴不戴得住。', '点掉其中一根，看粮仓还管不管得成。', '点掉其中一根，看他还进不进得了翰林。'][s[0]];
      $('.gt-stage').innerHTML = '<svg class="' + (moved ? '' : 'hint') + '" viewBox="0 0 360 264" role="group" aria-label="' + t.guan + '站在三根柱子上">' + P('di', 'M10 ' + DI + 'H350') +
        t.zhu.map(function (z, i) { return '<g class="zhu" data-z="' + i + '" role="button" tabindex="0" aria-label="抽掉' + z[0] + '" transform="translate(' + X[i] + ' 0)"><rect class="hit" x="-44" y="' + (TY + 4) + '" width="88" height="130"/><path class="ying2" d="M-30 ' + (TY + 12) + 'H30V' + DI + 'H-30Z"/><g class="shen"><g class="dou"><rect x="-27" y="' + (TY + 13) + '" width="54" height="' + (DI - TY - 13) + '"/><rect x="-33" y="' + (TY + 9) + '" width="66" height="10" rx="2"/><rect x="-33" y="' + (DI - 8) + '" width="66" height="8" rx="2"/>' +
          z[0].split('').map(function (c, n) { return T(0, TY + 62 + (n - (z[0].length - 1) / 2) * 30, c, 'zi'); }).join('') + '</g></g></g>'; }).join('') +
        '<g class="tai"><rect x="30" y="' + (TY - 6) + '" width="300" height="14" rx="3"/></g><g class="guan"><g class="ren">' + ren(s[0]) + '</g></g></svg>';
      svg = $('svg');
    }
    function draw() {
      if (built !== s[0]) { build(); svg.getBoundingClientRect(); }
      var R = duan(s), q = s[1] >= 0 ? QING[s[1]] : null, tai = $('.tai'), g = $('.guan');
      tai.style.transformOrigin = (q ? q[1] : 180) + 'px ' + TY + 'px';
      if (s[1] === 1) { tai.style.transform = 'none'; } else tai.style.transform = q ? 'rotate(' + q[0] + 'deg)' : 'none';
      tai.setAttribute('class', 'tai' + (s[1] === 1 ? ' lie' : ''));
      g.style.transform = q ? (s[1] === 1 ? 'translate(180px,' + DI + 'px)' : 'translate(' + q[2] + 'px,' + (DI - 12) + 'px) rotate(' + q[3] + 'deg)') : 'translate(180px,' + (TY - 6) + 'px)';
      svg.classList.toggle('luo', !!q);
      [].forEach.call(svg.querySelectorAll('.zhu'), function (z, i) { z.classList.toggle('chou', i === s[1]); z.setAttribute('aria-pressed', i === s[1]); });
      $('.gt-jie').innerHTML = '<b class="' + R.c + '">' + R.b + '</b>' + (R.tong ? '<span class="gt-tong">通用</span>' : '') + '<p>' + R.p + '</p>';
      api.light(R.j);
    }
    function pick(ev) {
      var t = ev.target.closest('[data-j]'), z = ev.target.closest('[data-z]');
      if (t) s = [+t.getAttribute('data-j'), -1];
      else if (z) { touch(); z = +z.getAttribute('data-z'); s[1] = s[1] === z ? -1 : z; }
      else return false;
      draw(); return true;
    }
    el.addEventListener('click', pick);
    el.addEventListener('keydown', function (e) { if ((e.key === 'Enter' || e.key === ' ') && e.target.closest('svg') && pick(e)) e.preventDefault(); });
    draw();
    return { go: function (v) { moved = true; s = v.slice(); draw(); svg.classList.remove('hint'); } };
  }
  function test(ok) {
    TI.forEach(function (t, i) { ok(t.zhu.length === 3, t.t); [-1, 0, 1, 2].forEach(function (k) { var R = duan([i, k]); ok(R.b && R.p && R.j.every(function (x) { return ju[x]; }), t.t + k); ok(k < 0 || /书里说|正合|土多水浅|逢/.test(R.p) || R.tong || i === 3 && k === 2, t.t + k + ' 无据须标通用'); }); });
    ok(G.KE['土'] === '水' && G.ZHI.indexOf('丑') - G.ZHI.indexOf('亥') === -10, '土以水为财；亥丑夹子');
    Object.keys(ju).forEach(function (k) { ok(duan(ju[k].go).j.indexOf(k) >= 0, k + ' 去处不点亮本句'); });
  }
  G.def('103', { zhi: '做什么官，看局里几个字合力撑着，抽掉一个就掉下来。', ju: ju, init: init, test: test });
})();
