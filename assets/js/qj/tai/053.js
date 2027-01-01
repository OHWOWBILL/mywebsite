/* 053 流年论 · 同一场大水，三座桥。桥墩是生来带的，水是流年来的。
   题 0 拖水位；题 1 拖太岁压上哪座桥；题 2 拖难星去撞命宫还是限宫。s = [题, 值, 看哪座] */
(function () {
  'use strict';
  var ju = {
    wen:  { at: '053-002', q: '一般流年星辰到而祸福并不同者，何也？', go: [0, 0, ''] },
    nan:  { at: '053-002', q: '当生难星守于大限，流年难星亦到，甚者死，轻者病', go: [0, 1, 'nan'] },
    wu:   { at: '053-003', q: '如当生无难星到，流年有难星到命限者有祸', go: [0, 1, 'wu'] },
    en:   { at: '053-003', q: '或者当生有一恩星照得吉', go: [0, 1, 'en'] },
    shi:  { at: '053-004', q: '当生祸福一世皆然', go: [0, 0, 'nan'] },
    sui:  { at: '053-006', q: '所忧者太岁，所喜者亦太岁', go: [1, '', ''] },
    tian: { at: '053-006', q: '恩星填起则吉', go: [1, 'en', ''] },
    tnan: { at: '053-006', q: '仇难填之则凶', go: [1, 'nan', ''] },
    ming: { at: '053-006', q: '凶难守照命宫，则祸轻', go: [2, 'ming', ''] },
    xian: { at: '053-006', q: '临照限宫，则祸重', go: [2, 'xian', ''] }
  };
  var T = [
    { t: '同一场水', w: '把水面上的难星往上提，看大水里的三座桥。', qi: [0, 0, ''] },
    { t: '太岁来填', w: '太岁分量最重。把它放上有恩的桥，再放上有难的桥。', qi: [1, '', ''] },
    { t: '撞哪一头', w: '人正走在桥上，家在岸边。拖难星去撞岸上的家，再撞脚下的桥。', qi: [2, '', ''] }
  ];
  var MING = { nan: '生来有难', wu: '生来都无', en: '生来有恩' };
  /* 每态：c 吉凶，b 结论，p 理，j 句，zi 各桥头上的字 */
  function duan(s) {
    var t = s[0], v = s[1], k = s[2];
    if (t === 0 && !v) return k === 'nan' ? { c: 0, b: '隐患还没发', p: '墩子上的裂是生来就带的，一世都在。今年没有难星来，它就不发作。', j: ['shi'], zi: {} }
      : { c: 0, b: '平水，都没事', p: '三座桥看着一样，差别在水下的墩子：一座有裂，一座平常，一座加固过。', j: ['wen'], zi: {} };
    if (t === 0) {
      var zi = { nan: ['重', -1], wu: ['有祸', -1], en: ['得吉', 1] };
      return k === 'nan' ? { c: -1, b: '难上加难', p: '生来有难，流年难星又到，里外一齐发作，所以最重。', j: ['nan'], zi: zi }
        : k === 'wu' ? { c: -1, b: '有祸', p: '生来没有病根，只受流年这一下。', j: ['wu'], zi: zi }
        : k === 'en' ? { c: 1, b: '顶得住', p: '生来有恩星照着，难星到了仍然得吉。', j: ['en'], zi: zi }
        : { c: -1, b: '水一样大，轻重各异', p: '三座桥受的是同一场水。断流年之前，先看生来有没有难、有没有恩。', j: ['nan', 'en'], zi: zi };
    }
    if (t === 1) return v === 'en' ? { c: 1, b: '恩被填实', p: '好墩子被它一压，越压越稳。', j: ['tian'], zi: { en: ['吉', 1] } }
      : v === 'nan' ? { c: -1, b: '难被填实', p: '同一个太岁压上有裂的墩子，裂就压成了断。', j: ['tnan'], zi: { nan: ['凶', -1] } }
      : { c: 0, b: '太岁还没落下', p: '它自己不分吉凶，只把落脚处原有的东西压实。', j: ['sui'], zi: {} };
    return v === 'ming' ? { c: -1, b: '照命，祸轻', p: '水拍到岸上的家，人还在桥上走着。', j: ['ming'], zi: { ming: ['轻', -1] } }
      : v === 'xian' ? { c: -1, b: '照限，祸重', p: '限是眼下正走着的这一步。脚下的桥先出事，来不及躲。', j: ['xian'], zi: { xian: ['重', -1] } }
      : { c: 0, b: '难星在水上', p: '命宫是家，限宫是此刻走到的地方。', j: ['ming'], zi: {} };
  }

  function P(c, d) { return '<path class="' + c + '" d="' + d + '"/>'; }
  /* 桥：左右两半，一根墩。kind nan 有裂，en 有撑 */
  function qiao(cx, kind, name) {
    var half = 'M-56 104H0V138H-8C-10 124 -18 116 -28 116S-46 124 -48 138H-56Z';
    return '<g class="qiao ' + kind + '" data-q="' + kind + '" transform="translate(' + cx + ' 0)"' + (name ? ' role="button" tabindex="0" aria-label="' + name + '"' : '') + '>' +
      (kind === 'en' ? '<g class="cheng">' + P('shi', 'M-9 128L-30 204H-9ZM9 128L30 204H9Z') + '</g>' : '') +
      '<g class="dun">' + P('shi', 'M-9 118H9V204H-9Z') + P('feng', 'M-9 138H9M-9 158H9M-9 178H9') + '</g>' +
      (kind === 'nan' ? P('lie', 'M-6 120L3 134L-5 146L5 160L-3 174') : '') +
      '<g class="zuo">' + P('shi', half) + P('lan', 'M-56 104V94H-4M-44 94V104M-30 94V104M-16 94V104') + '</g><g class="you"><g transform="scale(-1 1)">' + P('shi', half) + P('lan', 'M-56 104V94H-4M-44 94V104M-30 94V104M-16 94V104') + '</g></g>' +
      P('lie xin', 'M-2 104L4 112L-4 120L3 132') +
      '<text class="zi" y="46"></text><rect class="hit" x="-58" y="48" width="116" height="188"/></g>';
  }
  var BO = '';
  for (var i = -1; i < 10; i++) BO += (i < 0 ? 'M-44 0' : '') + 'q11 -9 22 0t22 0';
  function ming(x, k) { return '<text class="ming" data-m="' + k + '" x="' + x + '" y="222">' + MING[k] + '</text>'; }
  function shui(n) { return '<g class="shui s' + n + '"><g class="lang">' + P('mian', BO + 'V120H-44Z') + '</g></g>'; }
  function star(c, t) { return '<g class="xing ' + c + '" role="button" tabindex="0" aria-label="' + t + '"><g class="dou">' + (c === 'sui' ? P('shi-t', 'M-27 15L-31 -2L-20 -17H19L30 -4L27 15Z') : '<circle class="q" r="17"/>') + '<circle class="hit" r="30"/><text>' + t + '</text>' + (c === 'nan' ? P('jian', 'M0 -35V-24M-5 -30L0 -36L5 -30') : '') + '</g></g>'; }
  var JIA = '<g class="jia" data-q="ming">' + P('an', 'M0 112H74L92 204H0Z') + P('fang', 'M14 78L42 54L70 78M21 76V112H63V76M36 112V92H48V112') + '<text class="ming" x="40" y="136">命宫</text><text class="zi" x="40" y="36"></text></g>';
  var REN = '<g class="ren"><circle cy="-26" r="6"/><path d="M0 -20V-8M0 -8L-7 2M0 -8L7 2M0 -17L-8 -10M0 -17L8 -12"/></g>';

  function init(el, api) {
    var s = T[0].qi.slice(), built = -1, moved = false, svg, na = false;
    el.innerHTML = '<div class="t-tabs"></div><p class="gt-wen"></p><div class="gt-stage"></div><div class="gt-jie" aria-live="polite"></div>';
    var $ = function (q) { return el.querySelector(q); }, $$ = function (q) { return [].slice.call(el.querySelectorAll(q)); };
    var SEAT = [null, { '': [180, 34], en: [92, 86], nan: [268, 86] }, { '': [180, 176], ming: [100, 120], xian: [226, 146] }];
    function build() {
      built = s[0];
      $('.t-tabs').innerHTML = api.tabs(T.map(function (t) { return t.t; }), s[0], 'data-t');
      $('.gt-wen').textContent = T[s[0]].w;
      $('.gt-stage').innerHTML = '<svg class="t' + s[0] + '" viewBox="0 0 360 240" role="group" aria-label="桥与水">' + P('chuang', 'M0 204H360V240H0Z') +
        (s[0] === 0 ? shui(1) + qiao(60, 'nan', MING.nan) + qiao(180, 'wu', MING.wu) + qiao(300, 'en', MING.en) + shui(2) + ming(60, 'nan') + ming(180, 'wu') + ming(300, 'en') + star('nan', '难')
          : s[0] === 1 ? shui(1) + qiao(92, 'en', MING.en) + qiao(268, 'nan', MING.nan) + shui(2) + ming(92, 'en') + ming(268, 'nan') + star('sui', '太岁')
          : shui(1) + '<g class="chang">' + qiao(226, 'xian') + P('shi', 'M74 104H170V138H162C160 124 146 116 126 116S92 126 86 146L82 158ZM282 104H360V204H318L308 150C304 138 298 138 290 138H282Z') + P('lan', 'M92 104V94H170M106 94V104M124 94V104M142 94V104M158 94V104M282 94H360M296 94V104M312 94V104M330 94V104M348 94V104') + '</g>' + JIA + '<g transform="translate(226 102)">' + REN + '</g>' + shui(2) + '<text class="ming" x="226" y="222">限宫</text>' + star('nan', '难')) + '</svg>';
      svg = $('svg');
      if (!moved) svg.classList.add('hint');
      bind();
    }
    function done() { moved = true; svg.classList.remove('hint'); }
    function setv(v) { if (s[1] !== v) { s[1] = v; s[2] = ''; draw(); } }
    function bind() {
      var x = $('.xing'), off;
      api.drag(x, {
        start: function (p) { done(); na = true; svg.classList.add('na'); off = s[0] ? { x: 0, y: 0 } : { y: p.y - (s[1] ? 124 : 180) }; },
        move: function (p) {
          if (!s[0]) {
            var y = Math.max(118, Math.min(184, p.y - off.y));
            svg.style.setProperty('--y', y.toFixed(1) + 'px');
            setv(y < (s[1] ? 156 : 146) ? 1 : 0);
          } else {
            var X = Math.max(30, Math.min(330, p.x)), Y = Math.max(24, Math.min(200, p.y));
            x.style.transform = 'translate(' + X.toFixed(1) + 'px,' + Y.toFixed(1) + 'px)';
            if (s[0] === 1) setv(Y < 48 && Math.abs(X - 180) < 50 ? '' : X < 180 ? 'en' : 'nan');
            else setv(X < 132 ? 'ming' : X > 176 && Y < 168 ? 'xian' : '');
          }
        },
        end: function () { na = false; svg.classList.remove('na'); seat(); }
      });
      x.addEventListener('keydown', function (e) {
        if (e.key !== 'Enter' && e.key !== ' ') return;
        e.preventDefault(); done();
        var a = s[0] === 0 ? [0, 1] : s[0] === 1 ? ['', 'en', 'nan'] : ['', 'ming', 'xian'];
        setv(a[(a.indexOf(s[1]) + 1) % a.length]); seat();
      });
      if (s[0] === 0) $$('.qiao').forEach(function (g) {
        var f = function () { var k = g.getAttribute('data-q'); done(); s[2] = s[2] === k ? '' : k; draw(); };
        g.addEventListener('click', f);
        g.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); f(); } });
      });
    }
    function seat() {
      if (na) return;
      if (!s[0]) { svg.style.setProperty('--y', (s[1] ? 124 : 180) + 'px'); return; }
      var q = SEAT[s[0]][s[1]];
      $('.xing').style.transform = 'translate(' + q[0] + 'px,' + q[1] + 'px)';
    }
    function draw() {
      if (built !== s[0]) { build(); svg.getBoundingClientRect(); }
      var R = duan(s), po = s[0] === 0 ? s[1] : 0;
      svg.classList.toggle('da', !!po);
      $$('[data-q]').forEach(function (g) {
        var k = g.getAttribute('data-q'), z = R.zi[k] || ['', 0], t = g.querySelector('.zi');
        t.textContent = z[0];
        t.setAttribute('class', 'zi ' + (z[1] > 0 ? 'hao' : 'huai'));
        g.classList.toggle('po', (po && k === 'nan') || (s[0] === 1 && s[1] === k && k === 'nan'));
        g.classList.toggle('liang', (po && k === 'wu') || (s[0] === 2 && s[1] === k));
        g.classList.toggle('wen', (po && k === 'en') || (s[0] === 1 && s[1] === k && k === 'en'));
        g.classList.toggle('kan', s[2] === k);
        var m = $('[data-m="' + k + '"]'); if (m) m.classList.toggle('kan', s[2] === k);
        g.classList.toggle('tui', !!s[2] && s[2] !== k);
      });
      seat();
      $('.gt-jie').innerHTML = '<b class="' + (R.c > 0 ? 'good' : R.c < 0 ? 'bad' : 'dim') + '">' + R.b + '</b><p>' + R.p + '</p>';
      api.light(R.j);
    }
    el.addEventListener('click', function (ev) {
      var t = ev.target.closest('[data-t]');
      if (t) { s = T[+t.dataset.t].qi.slice(); draw(); $('[data-t="' + s[0] + '"]').focus({ preventScroll: true }); }
    });
    draw();
    return { go: function (v) { moved = true; s = v.slice(); draw(); svg.classList.remove('hint'); } };
  }

  function test(ok) {
    [[0, [0, 1], ['', 'nan', 'wu', 'en']], [1, ['', 'en', 'nan'], ['']], [2, ['', 'ming', 'xian'], ['']]].forEach(function (t) {
      t[1].forEach(function (v) { t[2].forEach(function (k) { var R = duan([t[0], v, k]); ok(R.b && R.j.length && R.j.every(function (x) { return ju[x]; }), [t[0], v, k] + ' 无断'); }); });
    });
    Object.keys(ju).forEach(function (k) { ok(duan(ju[k].go).j.indexOf(k) >= 0, k + ' 去处不点亮本句'); });
  }
  window.GJT.def('053', { zhi: '同一个流年，轻重不同，先看生来带着什么。', ju: ju, init: init, test: test });
})();
