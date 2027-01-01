/* 094 群兴论／论兴亡 · 一条山路走早年、中年、晚年，运放在哪一段，路就在哪一段抬起或塌下。
   s = [题, 中年的运, 晚年的运]。YUN[题].yun[运](前一段的高低, 前一段的运) → [高低 0–4, 结论, 理, 句, 通用]。 */
(function () {
  'use strict';
  var G = window.GJT;
  var ju = {
    ruo: { at: '094-001', q: '日主无力，不能胜任其福，故劳困偃蹇', go: [0, '', ''] },
    fu:  { at: '094-001', q: '忽逢运扶其日干，得其强健用神，出虎啸风生', go: [0, '扶身', ''] },
    jun: { at: '094-001', q: '日主健旺，用神亦旺，各相均停，为富屋朱门贵命之贤子也', go: [1, '', ''] },
    e:   { at: '094-001', q: '逢恶曜运加临，元命见其财而夺之，因其官而伤之', go: [1, '恶曜', ''] },
    xin: { at: '094-001', q: '如其恶运一去，又逢好运扶身，使我用神一新', go: [1, '恶曜', '扶身'] },
    shun: { at: '094-001', q: '一路滔滔生旺而然，非幸也，乃命也', go: [1, '扶身', ''] },
    wu:  { at: '094-001', q: '根本元无制伏，富贵不成', go: [2, '', ''] },
    zhi: { at: '094-001', q: '惟待运来制伏煞神，则化为权', go: [2, '制煞', ''] },
    dang: { at: '094-004', q: '制伏运一入财乡，则能党煞，便兴祸患', go: [2, '制煞', '财运'] },
    guan: { at: '094-004', q: '正气官星，为一生富贵，惟逢印运则利', go: [3, '', ''] },
    yin: { at: '094-004', q: '盖官星喜逢财旺以生之，印旺以护之', go: [3, '印运', ''] },
    gui: { at: '094-004', q: '后遇煞神旺乡，煞神禄位，岁煞并临，官化为鬼', go: [3, '煞运', ''] },
    shang: { at: '094-004', q: '或逢伤官运，又无印绶治之，伤官得地，禄遭伤损', go: [3, '伤官', ''] },
    cai: { at: '094-004', q: '财神当道，隐隐兴隆，积财聚玉，但少贵矣', go: [4, '', ''] },
    lu:  { at: '094-004', q: '财逢官禄旺乡，又成富贵朝局', go: [4, '官运', ''] },
    ren: { at: '094-004', q: '设有不幸财神脱局，羊刃相逢，财倾福败', go: [4, '羊刃', ''] }
  };
  var YUN = [
    { t: '忽起', w: '这人早年穷困。把扶身运拖到中年，再挪到晚年，看路从哪里抬起来。', ming: '日主弱，财官旺', h: 0, di: ['担不起', '财官本来就有，只是日主太弱，拿不动，所以早年困顿。', ['ruo']],
      yun: { 扶身: function (h) { return [4, '勃然而起', '命里的财官没有变，变的是日主有了力气。担得动，财官才归他用。', ['fu']]; },
        财官: function (h) { return h > 2 ? [3, '担子又加重', '书里没写这一步。扶身的运走了，财官再添，能不能守住要看日主还剩几分力。', ['fu'], 1] : [0, '越重越起不来', '缺的是力气，来的又是担子，仍旧困着。', ['ruo'], 1]; } } },
    { t: '忽败', w: '这人生在富家。把恶曜运拖到中年，再把扶身运拖到晚年。', ming: '日主旺，用神旺', h: 4, di: ['富家子弟', '日主与用神两头都旺，分量相当，起步就高。', ['jun']],
      yun: { 恶曜: function () { return [0, '中道倾家', '命里有财就来夺财，有官就来伤官。命没有变，是这段运压垮的。', ['e']]; },
        扶身: function (h) { return h < 2 ? [4, '枯苗得雨', '恶运一去，好运来扶，用神换了新的，败了也能再起。', ['xin']] : [4, '一路平稳', '命好，运又步步相扶，所以能保到最后。', ['shun']]; } } },
    { t: '用煞', w: '身旺煞也旺，起伏最大。先拖制煞运，再接一段财运，换个先后也试试。', ming: '身旺，煞旺无制', h: 0, di: ['白屋寒士', '煞没有人管，本事再大也使不出来。', ['wu']],
      yun: { 制煞: function () { return [4, '煞化为权', '煞被制住，就成了手里的权，起得比谁都高。', ['zhi']]; },
        财运: function (h) { return h > 2 ? [0, '忽起忽败', '财去生煞，刚制住的煞又结成党。起得高，跌得也重。', ['dang']] : [0, '财去帮煞', '煞还没有制，财又来养它，祸先到了。', ['dang']]; } } },
    { t: '用官', w: '用官的人要清。把三段运换着放到中年，看哪一段护官、哪一段伤官。', ming: '月令正官', h: 3, di: ['一生近贵', '官星正气当令，本来就好。往后只看走到什么运。', ['guan']],
      yun: { 印运: function (h) { return h < 2 ? [2, '印来收拾', '书里没写败后再逢印。按理印能制伤化煞，可以慢慢回来。', ['yin'], 1] : [4, '印来护官', '印挡住伤官，官星安稳，位高权重。', ['yin']]; },
        煞运: function () { return [0, '官化为鬼', '官和煞混在一处，官也就变成了煞，凶险。', ['gui']]; },
        伤官: function () { return [0, '官禄受损', '伤官正好克官，又没有印来管它，职位难保。', ['shang']]; } } },
    { t: '用财', w: '财旺的人，只差一个官。拖官运，再拖羊刃运，比一比。', ming: '财星当旺，无官煞', h: 3, di: ['有钱，少贵', '财源暗暗兴隆，只是没有名位。', ['cai']],
      yun: { 官运: function (h) { return h < 2 ? [2, '先败后稳', '书里没写败后再逢官。按理官能管住羊刃，剩下的财还守得住。', ['lu'], 1] : [4, '由富而贵', '财去生官，钱换成了名位。', ['lu']]; },
        羊刃: function () { return [0, '财倾福败', '羊刃专门劫财。平日所靠只有财，财一散就都散了。', ['ren']]; } } }
  ];
  /* 三段的高低与断 */
  function duan(s) {
    var t = YUN[s[0]], h = [t.h], r = null;
    [1, 2].forEach(function (i) { var f = s[i] && t.yun[s[i]], x = f ? f(h[i - 1]) : null; h.push(x ? x[0] : h[i - 1]); if (x) r = x; });
    return { h: h, b: r ? r[1] : t.di[0], p: r ? r[2] : t.di[1], j: r ? r[3] : t.di[2], tong: r && r[4], c: !r ? '' : r[0] > 3 ? 'good' : r[0] < 1 ? 'bad' : '' };
  }
  var X = [62, 180, 298], SL = ['', '中年', '晚年'];
  function Y(h) { return 166 - h * 21; }
  function P(c, d) { return '<path class="' + c + '" d="' + d + '"/>'; }
  function tx(x, y, t, c) { return '<text x="' + x + '" y="' + y + '" class="' + (c || '') + '">' + t + '</text>'; }
  /* 屋：0 草棚 1 瓦屋 2 高门 3 塌屋，脚下是 0,0 */
  var WU = [
    P('w', 'M-15 0V-13M15 0V-13M-23 -11L0 -26L23 -11Z') + P('x', 'M-14 -12L-10 -17M-4 -12L-2 -20M7 -12L6 -19M16 -11L12 -16'),
    P('w', 'M-19 0V-18H19V0ZM-27 -17C-18 -20 -12 -28 -10 -33H10C12 -28 18 -20 27 -17Z') + P('x', 'M-5 0V-12H5V0M-14 -12H-10M10 -12H14'),
    P('w', 'M-26 0V-20H26V0ZM-35 -19C-24 -22 -20 -28 -18 -32H18C20 -28 24 -22 35 -19ZM-14 -32V-42H14V-32M-23 -41C-14 -44 -11 -49 -9 -53H9C11 -49 14 -44 23 -41Z') + P('x', 'M-7 0V-14H7V0M0 0V-14M-18 0V-14M18 0V-14'),
    P('w', 'M-20 0L-16 -14L-4 -10L2 -17L8 -6L20 0M-26 -2L-8 -22L-2 -14M6 -12L22 -16L27 -3') + P('x', 'M-12 0L-6 -6M4 0L10 -4')];
  function init(el, api) {
    var s = [0, '', ''], built = -1, svg, H = null, raf = 0;
    el.innerHTML = '<div class="t-tabs"></div><p class="gt-wen"></p><div class="gt-stage"></div><div class="gt-jie" aria-live="polite"></div>';
    function $(q) { return el.querySelector(q); }
    function names() { return Object.keys(YUN[s[0]].yun); }
    function home(k) { var n = names(), i = n.indexOf(k), a = s.indexOf(k, 1); return a > 0 ? [X[a], 198] : [180 + (i - (n.length - 1) / 2) * 96, 246]; }
    function shan(h) {   // 山路
      var y = h.map(Y), seg = [0, 1].map(function (i) { return 'M' + (X[i] + 32) + ' ' + y[i] + 'C' + (X[i] + 62) + ' ' + y[i] + ' ' + (X[i + 1] - 62) + ' ' + y[i + 1] + ' ' + (X[i + 1] - 32) + ' ' + y[i + 1]; });
      $('.shan').setAttribute('d', 'M0 ' + y[0] + 'H' + (X[0] + 32) + seg[0].replace(/^M\S+ \S+/, '') + 'H' + (X[1] + 32) + seg[1].replace(/^M\S+ \S+/, '') + 'H360V180H0Z');
      $('.ping').setAttribute('d', 'M0 ' + y[0] + 'H' + (X[0] + 32) + 'M' + (X[1] - 32) + ' ' + y[1] + 'H' + (X[1] + 32) + 'M' + (X[2] - 32) + ' ' + y[2] + 'H360');
      [0, 1].forEach(function (i) { var e = $('.po' + i), d = h[i + 1] - h[i]; e.setAttribute('d', seg[i]); e.setAttribute('class', 'po po' + i + (d > .05 ? ' sheng' : d < -.05 ? ' jiang' : '')); });
      [0, 1, 2].forEach(function (i) { $('.wu' + i).setAttribute('transform', 'translate(' + X[i] + ' ' + y[i] + ')'); });
      var n = s[2] ? 2 : s[1] ? 1 : 0; $('.ren').style.transform = 'translate(' + (X[n] - 42) + 'px,' + (n && s[n] ? y[n] + (h[n] < h[n - 1] - .05 ? -4 : h[n] > h[n - 1] + .05 ? 2 : 0) : y[n]) + 'px)';
    }
    function to(h) {
      cancelAnimationFrame(raf);
      if (!H || matchMedia('(prefers-reduced-motion: reduce)').matches) { H = h; return shan(h); }
      var a = H.slice(), t0 = performance.now();
      (function f(t) { var k = Math.min(1, Math.max(0, (t - t0) / 420)), e = 1 - Math.pow(1 - k, 3); H = a.map(function (v, i) { return v + (h[i] - v) * e; }); shan(H); if (k < 1) raf = requestAnimationFrame(f); })(t0);
    }
    function build() {
      built = s[0]; H = null;
      var t = YUN[s[0]];
      $('.t-tabs').innerHTML = api.tabs(YUN.map(function (t) { return t.t; }), s[0], 'data-j');
      $('.gt-wen').textContent = t.w;
      $('.gt-stage').innerHTML = '<svg class="hint" viewBox="0 0 360 272" role="group" aria-label="早年、中年、晚年的路"><path class="shan"/><path class="ping"/><path class="po po0"/><path class="po po1"/>' + [0, 1, 2].map(function (i) { return '<g class="wu wu' + i + '"></g>'; }).join('') +
        '<g class="ren"><circle cy="-25" r="4.6"/><path d="M0 -20V-9M0 -9L-5 0M0 -9L5 0M0 -17L-6 -11M0 -17L7 -13"/></g>' + tx(62, 198, '早年', 'duan') + [1, 2].map(function (i) { return '<g class="cao" data-c="' + i + '"><rect x="' + (X[i] - 40) + '" y="181" width="80" height="34" rx="6"/>' + tx(X[i], 198, SL[i], 'duan') + '</g>'; }).join('') + tx(14, 12, t.ming, 'ming') +
        names().map(function (k) { return '<g class="tok" data-k="' + k + '" role="button" tabindex="0" aria-label="' + k + '"><rect class="hit" x="-46" y="-23" width="92" height="46"/><g class="dou"><rect class="ban" x="-36" y="-17" width="72" height="34" rx="6"/>' + tx(0, 0, k) + '</g></g>'; }).join('') + '</svg>';
      svg = $('svg');
      [].forEach.call(svg.querySelectorAll('.tok'), function (g) {
        var k = g.getAttribute('data-k'), p0, a, far;
        function put(i) { var w = s.indexOf(k, 1), o = s[i]; if (w > 0) s[w] = w === i ? '' : o; if (i) s[i] = k; }   // 已在别处就对调
        function tap() { var w = s.indexOf(k, 1); if (w > 0) s[w] = ''; else s[!s[1] ? 1 : 2] = k; }
        api.drag(g, {
          start: function (p) { p0 = p; a = home(k); far = 0; svg.classList.remove('hint'); g.classList.add('tuo'); },
          move: function (p) { far = Math.max(far, Math.hypot(p.x - p0.x, p.y - p0.y)); if (far > 5) g.style.transform = 'translate(' + (a[0] + p.x - p0.x) + 'px,' + (a[1] + p.y - p0.y) + 'px)'; },
          end: function (p, e) {
            g.classList.remove('tuo');
            if (e.type !== 'pointercancel') { if (far <= 5) tap(); else { var x = a[0] + p.x - p0.x, y = a[1] + p.y - p0.y, w = s.indexOf(k, 1); if (y > 226) { if (w > 0) s[w] = ''; } else { var i = x > 239 ? 2 : 1; if (i !== w) put(i); } } }
            draw();
          }
        });
        g.addEventListener('keydown', function (ev) { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); svg.classList.remove('hint'); tap(); draw(); } });
      });
    }
    function draw() {
      if (built !== s[0]) build();
      var r = duan(s);
      [].forEach.call(svg.querySelectorAll('.tok'), function (g) { var k = g.getAttribute('data-k'), p = home(k), a = s.indexOf(k, 1); g.style.transform = 'translate(' + p[0] + 'px,' + p[1] + 'px)'; g.setAttribute('aria-pressed', a > 0); var f = a > 0 ? r.h[a] : -1; g.classList.toggle('hao', a > 0 && f >= 2); g.classList.toggle('huai', a > 0 && f < 2); });
      [].forEach.call(svg.querySelectorAll('.cao'), function (g) { g.classList.toggle('man', !!s[+g.getAttribute('data-c')]); });
      r.h.forEach(function (h, i) { $('.wu' + i).innerHTML = WU[h > 3 ? 2 : h > 1 ? 1 : i && r.h[i - 1] > 1 ? 3 : 0]; $('.wu' + i).classList.toggle('an', i > 0 && !s[i] && !(i === 1 && s[2])); });
      to(r.h);
      $('.gt-jie').innerHTML = '<b class="' + r.c + '">' + r.b + '</b>' + (r.tong ? '<span class="gt-tong">通用</span>' : '') + '<p>' + r.p + '</p>';
      api.light(r.j);
    }
    $('.t-tabs').addEventListener('click', function (ev) { var b = ev.target.closest('[data-j]'); if (b) { s = [+b.getAttribute('data-j'), '', '']; draw(); } });
    draw();
    return { go: function (v) { s = v.slice(); draw(); } };
  }
  function test(ok) {
    Object.keys(ju).forEach(function (k) { ok(duan(ju[k].go).j.indexOf(k) >= 0, k + ' 去了不亮'); });
    YUN.forEach(function (t, i) { var n = [''].concat(Object.keys(t.yun)); n.forEach(function (a) { n.forEach(function (b) { if (a && a === b) return; var r = duan([i, a, b]); ok(r.b && r.p && r.j.every(function (k) { return ju[k]; }), t.t + a + b); }); }); });
    ok(duan([0, '扶身', '']).h.join() === '0,4,4' && duan([1, '恶曜', '扶身']).h.join() === '4,0,4' && duan([2, '制煞', '财运']).h.join() === '0,4,0', '三条路的起落');
  }
  G.def('094', { zhi: '中年忽起忽败，是走到的那段运抬起他或压垮他。', ju: ju, init: init, test: test });
})();
