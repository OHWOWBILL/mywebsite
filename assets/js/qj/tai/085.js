/* 085 逐月月建歌诀 · 十字路口。日主站在当中，四条路是四方行运；拖生月，路就一通一断。
   D[日主][月] = [宜走, 忌走, 书里两说, 理, 句…]。只收歌诀里明说了方向的月份 */
(function () {
  'use strict';
  var ju = {
    hmao: { at: '085-074', q: '水运发财木火旺，西方行运定遭殃' }, hwei: { at: '085-123', q: '木库水乡应富贵，再行申酉祸灾重' },
    hhai: { at: '085-170', q: '亥月壬煞喜东南，来到东南显发官' }, hhai2: { at: '085-171', q: '大运愁逢金水地' },
    hzi: { at: '085-182', q: '火上旺乡成富贵，再行金水祸难禁' },
    hchou: { at: '085-207', q: '水乡有旺金乡吉，土困行南总是空' }, hchou2: { at: '085-210', q: '丙丁生丑月，本弱，行南方，运方福' },
    jyin: { at: '085-068', q: '日主无根还透土，逆行金水福兴隆' }, jyin2: { at: '085-067', q: '午戌加临会煞星' },
    jmao: { at: '085-084', q: '南北两头防有破，如逢申酉祸难来' }, jshen: { at: '085-132', q: '逆行辰巳荣财禄，北地须知富贵成' },
    jyou: { at: '085-147', q: '东方行去盈财禄，西北来临福必倾' }, jyou2: { at: '085-146', q: '除非火炼有声名' },
    jxu: { at: '085-159', q: '或行南北或行东' }, jxu2: { at: '085-160', q: '大运逢辰寿必终' },
    jzi: { at: '085-188', q: '如行金水番成富，火土重来祸怎当' }, jchou: { at: '085-198', q: '庚辛丑月中藏印，火土来临福禄齐' },
    mmao: { at: '085-076', q: '再行火土兴财禄，岁运宜金怕水乡' }, mmao2: { at: '085-078', q: '北方亥子成名利，午未行来助福浓' },
    msi: { at: '085-097', q: '水乡木旺振财源' }, msi2: { at: '085-098', q: '北方大地多凶破，酉丑相逢祸便言' },
    myou: { at: '085-139', q: '北方水运财星足' }, myou2: { at: '085-141', q: '离明午未财煞重' },
    mxu: { at: '085-156', q: '如临木火兴家计，金水才来祸便行' }, mchou: { at: '085-195', q: '重行金水声名显，火土相逢破本宗' },
    smao: { at: '085-086', q: '如行身旺多财富，若到官乡数必终' }, schen: { at: '085-094', q: '身为壬癸多逢土，火旺提防祸必临' },
    ssi: { at: '085-104', q: '顺行申酉是名利，逆走东南寿不长' },
    sshen: { at: '085-133', q: '火土多厚北方奇' }, sshen2: { at: '085-134', q: '无伤无破休行火，帝旺临官运不宜' },
    syou: { at: '085-149', q: '金水相生荣福厚，南方休走午中来' }, shai: { at: '085-175', q: '重行火土财官旺，运到西方步步凶' },
    schou: { at: '085-201', q: '顺行辰巳兴财禄，逆去升腾申酉支' },
    tyin: { at: '085-070', q: '只宜木火相生吉，运到西方怕酉申' }, tmao: { at: '085-082', q: '只宜木火重迎见，金水行来命必亏' },
    tchen: { at: '085-092', q: '如行木火宫中吉，金水相逢祸必侵' }, tchou: { at: '085-205', q: '金水重来名利厚，水乡火地不坚牢' }
  };
  var D = {
    火: {
      卯: ['东南北', '西', '', '二月木旺，木是火的母。金来砍木，火就断了柴。', 'hmao'],
      未: ['北', '西', '', '未里藏着木，水来养得住；金来就伤了它。', 'hwei'],
      亥: ['东南', '西北', '', '丙火见壬水是煞。水已经当令，要靠木火来扶。', 'hhai', 'hhai2'],
      子: ['南', '西北', '', '水正当令，火最弱。只有往火旺处走才接得上气。', 'hzi'],
      丑: ['西北', '', '南', '丑里藏着金水，是火的财官，歌里反要去西北。篇末小注却说行南方才有福。', 'hchou', 'hchou2'] },
    金: {
      寅: ['西北', '南', '', '正月金弱。先要同类来帮，碰上午戌会成火局，就是煞。', 'jyin', 'jyin2'],
      卯: ['西', '南北', '', '金在卯月没有根，走回申酉自己的地方才安稳。', 'jmao'],
      申: ['东南北', '', '', '自己当令，身旺，财官来了都担得起。', 'jshen'],
      酉: ['东南', '西北', '', '金太旺了，要火来炼、木来耗。再走金水就是过头。', 'jyou', 'jyou2'],
      戌: ['东南北', '', '', '戌里有火有土，三方都走得，只怕辰运来冲戌。', 'jxu', 'jxu2'],
      子: ['西北', '南', '', '这一句说的是庚日带寅午戌火局：火已经够多，再来就成祸。', 'jzi'],
      丑: ['南', '', '', '丑月天寒，丑中有印，火土一来，官印都得力。', 'jchou'] },
    木: {
      卯: ['南', '', '西北', '逢丑有火的，宜金怕水；拿卯木作用神的，喜水怕金。', 'mmao', 'mmao2'],
      巳: ['东', '西', '北', '前一句说水乡能发财，后一句又说北方多凶，书里没有说合。', 'msi', 'msi2'],
      酉: ['北', '南', '', '秋木逢金，满眼是煞。水来把金化成生我的气。', 'myou', 'myou2'],
      戌: ['东南', '西北', '', '九月木已衰，要同类和火来救；再添金水就倒了。', 'mxu'],
      丑: ['西北', '南', '', '同是衰木，到了丑月反过来，金水有名，火土破家。', 'mchou'] },
    水: {
      卯: ['西北', '', '', '木旺泄水，先要身旺。官乡是土，四条路都不算。', 'smao'],
      辰: ['', '南', '', '土已经多了。火再来生土，水就给堵死。', 'schen'],
      巳: ['西', '东南', '', '四月火土当旺，水没有根。申酉是水的母，往那里走。', 'ssi'],
      申: ['', '南', '北', '火土多，才宜往北；若是没有，北方又嫌水太过。', 'sshen', 'sshen2'],
      酉: ['西北', '南', '', '酉金是印，金水接连相生。午火来克金，印就坏了。', 'syou'],
      亥: ['南', '西', '', '水正旺，够力气去担火土财官。金再来生水，就泛了。', 'shai'],
      丑: ['东南西', '', '', '丑里有金有土，顺逆两头都走得。', 'schou'] },
    土: {
      寅: ['东南', '西', '', '木生火，火生土，一路接下来。金来砍木，链子就断。', 'tyin'],
      卯: ['东南', '西北', '', '煞在当令，要火来转一道手。金水来，火就没了。', 'tmao'],
      辰: ['东南', '西北', '', '水已经重了，再遇金水就冲垮了土。', 'tchen'],
      丑: ['西', '南', '北', '这一句说己土逢丑、地支会金。前半说金水好，后半又嫌水乡。', 'tchou'] }
  };
  var RI = [['火', '丙丁火', '子', '火生在子月。把「生」往右拖一格到丑，看路怎么变。'], ['金', '庚辛金', '酉', '金生在酉月。把「生」拖到丑月，再拖到寅月。'], ['木', '甲乙木', '戌', '木生在戌月。把「生」拖到丑月，路正好反过来。'], ['水', '壬癸水', '亥', '水生在亥月。把「生」往左拖到酉月，看西方怎么变。'], ['土', '戊己土', '寅', '土生在寅月。把「生」拖到另一头的丑月。']];
  var YUE = '寅卯辰巳午未申酉戌亥子丑', FANG = { 东: [56, 104], 南: [180, 24], 西: [304, 104], 北: [180, 186] };
  Object.keys(D).forEach(function (g) { Object.keys(D[g]).forEach(function (z) { D[g][z].slice(4).forEach(function (k) { ju[k].go = [g, z]; }); }); });
  function gx(i) { return 26 + i * 28; }
  function ce(s) { return s.split('').join('、'); }
  function ti(R) { return [R[0] && '宜走' + ce(R[0]), R[1] && '忌走' + ce(R[1]), R[2] && ce(R[2]) + '两说'].filter(Boolean).slice(0, 2).join('，'); }

  function P(c, d) { return '<path class="' + c + '" d="' + d + '"/>'; }
  var WU = {
    东: P('w', 'M0 22V2M0 12L-9 4M0 8L9 0') + P('wf', 'M0 -22C-16 -22 -20 -8 -13 -1C-16 8 -4 10 0 4C4 10 16 8 13 -1C20 -8 16 -22 0 -22Z'),
    南: P('wf', 'M0 18C-16 18 -20 6 -13 -5C-11 0 -9 1 -7 1C-9 -10 -2 -16 3 -22C4 -12 13 -9 14 2C15 12 10 18 0 18Z') + P('w', 'M0 17C-7 15 -6 7 0 2C6 7 7 15 0 17'),
    西: P('wf', 'M-26 18L-9 -14L0 -1L9 -19L26 18Z') + P('w', 'M-9 -14L-5 5L-12 18M9 -19L6 0L14 18'),
    北: P('w', 'M-27 -6q7 -7 14 0t14 0t14 0t14 0M-27 5q7 -7 14 0t14 0t14 0t14 0M-27 16q7 -7 14 0t14 0t14 0t14 0')
  }, FW = { 东: '木', 南: '火', 西: '金', 北: '水' };
  /* 路：两条边，从当中到路口 */
  function lu(f) {
    var h = f === '东' || f === '西', s = f === '东' || f === '南' ? -1 : 1, a = h ? 36 : 32, b = h ? 92 : 58, m = (a + b) / 2;
    function l(o, x, y) { return h ? 'M' + (180 + s * x) + ' ' + (104 + o) + 'H' + (180 + s * y) : 'M' + (180 + o) + ' ' + (104 + s * x) + 'V' + (104 + s * y); }
    var mx = h ? 180 + s * m : 180, my = h ? 104 : 104 + s * m;
    return '<g class="lu" data-f="' + f + '">' + P('mian', l(0, a, b)) + P('bian', l(-9, a, b) + l(9, a, b)) + P('xin', l(0, a, b)) + P('cha', 'M' + (mx - 8) + ' ' + (my - 8) + 'l16 16m0 -16l-16 16') + '<text class="er" x="' + (h ? mx : 212) + '" y="' + (h ? 82 : my) + '">两说</text></g>';
  }

  function init(el, api) {
    var s = ['火', '子'], tab = -1, moved = false;
    el.innerHTML = '<div class="t-tabs">' + api.tabs(RI.map(function (r) { return r[1]; }), 0, 'data-t') + '</div><p class="gt-wen"></p><div class="gt-stage"><svg class="hint" viewBox="0 0 360 264" role="group" aria-label="四方行运">' +
      '南北东西'.split('').map(lu).join('') + Object.keys(FANG).map(function (f) { return '<g class="fang wx-' + FW[f] + '" data-f="' + f + '" transform="translate(' + FANG[f] + ')">' + WU[f] + '<text x="' + (f === '东' ? -40 : f === '西' ? 40 : 42) + '" y="0">' + f + '</text></g>'; }).join('') +
      '<g class="ri"><circle cx="180" cy="104" r="27"/><text x="180" y="104"></text></g><g class="gui"><rect x="0" y="210" width="360" height="54" class="hit"/><path d="M26 228H334"/>' +
      YUE.split('').map(function (z, i) { return '<g data-z="' + z + '"><circle cx="' + gx(i) + '" cy="228" r="3.5"/><text x="' + gx(i) + '" y="252">' + z + '</text></g>'; }).join('') +
      '<g class="zhu" role="slider" tabindex="0" aria-label="生月" aria-valuemin="1" aria-valuemax="12"><g class="dou"><circle r="15"/><text>生</text></g></g></g></svg></div><div class="gt-jie" aria-live="polite"></div>';
    var $ = function (q) { return el.querySelector(q); }, $$ = function (q) { return [].slice.call(el.querySelectorAll(q)); }, svg = $('svg'), zhu = $('.zhu'), na = false;
    function put(x) { zhu.style.transform = 'translate(' + x + 'px,228px)'; }
    function near(x) { var b = s[1], d = 1e9; Object.keys(D[s[0]]).forEach(function (z) { var e = Math.abs(gx(YUE.indexOf(z)) - x); if (e < d) { d = e; b = z; } }); return b; }
    function set(z) { if (z !== s[1]) { s[1] = z; draw(); } }
    function touch() { moved = true; svg.classList.remove('hint'); }
    api.drag($('.gui'), {
      start: function (p) { touch(); na = true; zhu.classList.add('na'); var x = Math.max(26, Math.min(334, p.x)); put(x); set(near(x)); },
      move: function (p) { var x = Math.max(26, Math.min(334, p.x)); put(x); set(near(x)); },
      end: function () { na = false; zhu.classList.remove('na'); put(gx(YUE.indexOf(s[1]))); }
    });
    zhu.addEventListener('keydown', function (e) {
      var l = YUE.split('').filter(function (z) { return D[s[0]][z]; }), i = l.indexOf(s[1]), d = e.key === 'ArrowLeft' ? -1 : /^(ArrowRight|Enter| )$/.test(e.key) ? 1 : 0;
      if (d) { e.preventDefault(); touch(); set(l[(i + d + l.length) % l.length]); }
    });
    function draw() {
      var R = D[s[0]][s[1]], i = RI.findIndex(function (r) { return r[0] === s[0]; });
      if (tab !== i) {
        tab = i; $('.gt-wen').textContent = RI[i][3];
        $$('[data-t]').forEach(function (b, n) { b.setAttribute('aria-selected', String(n === i)); });
        $('.ri').setAttribute('class', 'ri wx-' + s[0]); $('.ri text').textContent = s[0];
        $$('[data-z]').forEach(function (g) { g.setAttribute('class', D[s[0]][g.dataset.z] ? 'you' : ''); });
      }
      $$('.lu, .fang').forEach(function (g) {
        var f = g.dataset.f, c = R[0].indexOf(f) >= 0 ? 'tong' : R[1].indexOf(f) >= 0 ? 'duan' : R[2].indexOf(f) >= 0 ? 'liang' : '';
        ['tong', 'duan', 'liang'].forEach(function (k) { g.classList.toggle(k, k === c); });
      });
      $$('[data-z]').forEach(function (g) { g.classList.toggle('on', g.dataset.z === s[1]); });
      zhu.setAttribute('aria-valuenow', YUE.indexOf(s[1]) + 1); zhu.setAttribute('aria-valuetext', s[1] + '月，' + ti(R));
      if (!na) put(gx(YUE.indexOf(s[1])));
      $('.gt-jie').innerHTML = '<b>' + s[1] + '月' + s[0] + '</b><b class="jl">' + ti(R) + '</b><p>' + R[3] + '</p>';
      api.light(R.slice(4));
    }
    el.addEventListener('click', function (ev) { var t = ev.target.closest('[data-t]'); if (t) { var r = RI[+t.dataset.t]; s = [r[0], r[2]]; draw(); } });
    draw();
    return { go: function (v) { touch(); s = v.slice(); draw(); } };
  }
  function test(ok) {
    Object.keys(ju).forEach(function (k) { ok(ju[k].go, k + ' 没有归处'); });
    RI.forEach(function (r) { ok(D[r[0]][r[2]], r[1] + ' 起局'); });
    Object.keys(D).forEach(function (g) { Object.keys(D[g]).forEach(function (z) {
      var R = D[g][z], all = R[0] + R[1] + R[2]; ok(all && all.split('').every(function (f, i) { return FANG[f] && all.indexOf(f) === i; }), g + z + ' 方向重出'); ok(R.length > 4 && R[3].length <= 44, g + z + ' 理');
    }); });
  }
  window.GJT.def('085', { zhi: '哪个方向的运好，先看生在哪个月。', ju: ju, init: init, test: test });
})();
