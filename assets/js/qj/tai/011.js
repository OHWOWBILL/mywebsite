/* 011 洞微大限要秘 · 十格窗
   窗是限，十格即十分。灯挂得近，窗亮得多、也亮得早。
   s = { tab, at, x, lu }：at 星挂在哪（shen 本宫深处，qian 本宫浅处，dui 对宫，he1 he2 三合）；x 题三走到第几年；lu 题四有没有禄。 */
(function () {
  'use strict';
  var G = window.GJT;
  var ju = {
    fen:  { at: '011-005', q: '凡限本宫有星，灾福之应十分，对照七分三合四分', go: [0, { 福: 'shen' }] },
    dui:  { at: '011-001', q: '对冲则三四年见应', go: [0, { 福: 'dui' }] },
    he:   { at: '011-001', q: '三合则五六年见应', go: [0, { 福: 'he1' }] },
    ben1: { at: '011-005', q: '本宫有星，先论本宫，次取三合对照', go: [1, { 福: 'he1', 灾: 'shen' }] },
    ben0: { at: '011-005', q: '本宫无星，先取对照，次及三合', go: [1, { 福: 'dui', 灾: 'he2' }] },
    shen: { at: '011-006', q: '先入宫深者，先得用，后入宫浅者，后得用也', go: [1, { 福: 'shen', 灾: 'qian' }] },
    chu:  { at: '011-007', q: '凡初出福限，入凶限，其灾发迟', go: [2, 15] },
    sheng: { at: '011-007', q: '初出吉限，尚有一二年之剩福', go: [2, 11] },
    yu:   { at: '011-007', q: '才离恶曜，犹防三四载之余殃是也', go: [2, 22] },
    heng: { at: '011-007', q: '方出灾限，入福限，却渐亨通', go: [2, 27] },
    you:  { at: '011-009', q: '当生有禄则吉限上应', go: [3, 1] },
    wu:   { at: '011-009', q: '无禄则吉限亦难发，是犹无根之木，虽逢春终不能葩花而成实也', go: [3, 0] }
  };
  var W = {   // 位置、几分、第几年见应
    shen: { x: 172, y: 66, n: 10, y0: 1, t: '本宫' }, qian: { x: 196, y: 116, n: 10, y0: 1, t: '本宫' },
    dui: { x: 322, y: 90, n: 7, y0: 3, t: '对宫' }, he1: { x: 262, y: 30, n: 4, y0: 5, t: '三合' }, he2: { x: 262, y: 150, n: 4, y0: 5, t: '三合' }
  };
  var NIAN = { 1: '一二年', 3: '三四年', 5: '五六年' }, RANK = { shen: 0, qian: 1, dui: 2, he1: 3, he2: 3 };
  var T = [
    { t: '远与近', w: '窗是限，灯是福星。拖着灯换地方挂，数窗亮了几格。' },
    { t: '先论谁', w: '福星和灾星都在。把它们换着挂，看窗先认哪一颗。' },
    { t: '交接处', w: '拖着灯笼走过凶限再出来，看天色几时才变。' },
    { t: '有没有根', w: '春天到了，就是交了吉限。把「禄」拖到树底下。' }
  ];
  function duan(s) {
    var a = s.at, p, q;
    if (s.tab === 0) {
      p = W[a.福];
      return { n: p.n, k: '福', y: p.y0, c: 'good', b: { 10: '十分', 7: '七分', 4: '四分' }[p.n] + '，' + NIAN[p.y0] + '见应',
        s: { 10: '星就在限的本宫，力量最足，也来得最早。灾星也照这个分量算。', 7: '星在对面，正对着照过来，减去三分。', 4: '星在三合，斜着照过来，只剩四分，来得也最晚。' }[p.n],
        j: [{ 10: 'fen', 7: 'dui', 4: 'he' }[p.n]] };
    }
    if (s.tab === 1) {
      var d = RANK[a.福] - RANK[a.灾], k = d < 0 ? '福' : '灾', o = k === '福' ? '灾' : '福';
      if (!d) return { n: 4, k: '', y: 5, c: '', b: '分不出先后', s: '两颗都在三合，同是四分。书里没说这时先看哪颗。', j: ['ben0'] };
      p = a[k]; q = a[o];
      if (RANK[p] < 2 && RANK[q] < 2) return { n: 10, k: k, y: 1, c: k === '福' ? 'good' : 'bad', b: '同在本宫，先应' + k, s: k + '星入宫深，先得用。' + o + '星在浅处，随后才轮到它。', j: ['shen'] };
      return { n: W[p].n, k: k, y: W[p].y0, c: k === '福' ? 'good' : 'bad', b: '先论' + k + '星', s: k + '星在' + W[p].t + '，' + o + '星在' + W[q].t + '。先看' + W[p].t + '，再轮到' + W[q].t + '。', j: [RANK[p] < 2 ? 'ben1' : 'ben0'] };
    }
    if (s.tab === 2) return s.x <= 10 ? { b: '福限当中', s: '再往前走，看跨过界以后变不变。', j: ['chu'], c: 'good', k: '福' }
      : s.x <= 12 ? { b: '已入凶限，福还没散', s: '刚出吉限，还剩一二年的福。', j: ['sheng'], c: 'good', k: '福' }
      : s.x <= 20 ? { b: '灾这才到', s: '界早就过了，灾比限来得晚。', j: ['chu'], c: 'bad', k: '灾' }
      : s.x <= 24 ? { b: '已入福限，灾还没散', s: '才离开凶星，还要防三四年。余殃拖得比余福更久。', j: ['yu'], c: 'bad', k: '灾' }
      : { b: '渐渐亨通', s: '余殃散尽，福限的好处才显出来。', j: ['heng'], c: 'good', k: '福' };
    return s.lu ? { b: '有根，逢春就开', s: '当生带禄，吉限一到就应在身上。', j: ['you'], c: 'good' } : { b: '无根，春到也不开', s: '当生没有禄，行到吉限也难发。', j: ['wu'], c: '' };
  }

  var DENG = '<circle class="guang" r="30"/><path class="jia" d="M0 -13V-22M-6 -13H6M-6 13H6M-6 -13C-17 -7 -17 7 -6 13M6 -13C17 -7 17 7 6 13"/><text></text>';
  function deng(c, k) { return '<g class="' + c + '" ' + (k ? 'data-k="' + k + '" role="button" tabindex="0"' : 'role="slider" tabindex="0" aria-label="走限"') + '><circle class="hit" r="28"/><g class="ck-dou">' + DENG.replace('></text>', '>' + (k || '限') + '</text>') + '</g></g>'; }
  var GE = [];
  for (var i = 0; i < 10; i++) GE.push([34 + (i % 5) * 20, 50 + (i / 5 | 0) * 40]);
  var ORD = [4, 9, 3, 8, 2, 7, 1, 6, 0, 5];   // 光从右边来，靠右的格先亮
  function yr(n) { return 75 + (n - 1) * 46; }
  function tian(x) { return 15 + x * 11; }
  var ZHI = [['M0 2C-3 -18 4 -36 0 -56', 7], ['M0 -54C-3 -74 6 -84 4 -104', 4], ['M0 -44C-12 -58 -26 -62 -40 -78', 3.6], ['M1 -52C14 -64 26 -68 42 -76', 3.6], ['M-22 -62C-26 -74 -24 -84 -30 -94', 2.2], ['M20 -65C24 -78 22 -88 28 -98', 2.2], ['M-34 -71C-44 -73 -48 -68 -58 -70', 2.2], ['M34 -72C44 -71 50 -66 60 -68', 2.2], ['M3 -86C-4 -94 -8 -98 -12 -110', 1.8]];
  var HUA = [[-58, -70], [-48, -71], [-40, -78], [-30, -94], [-27, -82], [-24, -68], [-12, -110], [-5, -96], [4, -104], [6, -86], [28, -98], [23, -82], [42, -76], [60, -68], [50, -68], [30, -69], [-12, -56], [14, -62]];

  function jing() {
    var h = '<clipPath id="ck-c"><rect width="360" height="186" rx="8"/></clipPath>';
    /* 一二：窗与灯 */
    h += '<g class="ck-a"><g clip-path="url(#ck-c)"><rect class="ye" width="360" height="186"/><path class="shan" d="M150 96C190 70 220 92 250 76S320 60 360 82V186H150Z"/><path class="shui" d="M150 186V150C210 142 300 160 360 148V186Z"/><rect class="qiang" width="152" height="186"/><path class="yan" d="M0 24H158L170 34H0Z"/><path class="ck-shu"/></g>' +
      '<rect class="kuang" x="28" y="44" width="112" height="92" rx="3"/>' + GE.map(function (g, i) { return '<rect class="ge" data-g="' + i + '" x="' + g[0] + '" y="' + g[1] + '" width="20" height="40"/>'; }).join('') + '<text class="xian" x="84" y="160">限</text>' +
      Object.keys(W).map(function (k) { var w = W[k]; return '<g class="ck-wei" data-v="' + k + '"><circle cx="' + w.x + '" cy="' + w.y + '" r="17"/></g>'; }).join('') +
      '<text class="wm" x="184" y="' + 166 + '">本宫</text><text class="wm" x="322" y="130">对宫</text><text class="wm" x="306" y="30">三合</text><text class="wm" x="306" y="150">三合</text>' +
      '<g class="ck-nian"><path d="M' + (yr(1) - 23) + ' 212H' + (yr(6) + 23) + '"/><path class="on" d="M0 0"/><text class="tou" x="26" y="212">见应</text>' + [1, 2, 3, 4, 5, 6].map(function (n) { return '<circle cx="' + yr(n) + '" cy="212" r="3"/><text data-n="' + n + '" x="' + yr(n) + '" y="234">' + '一二三四五六'[n - 1] + '年</text>'; }).join('') + '</g></g>';
    /* 三：福限、凶限、福限。天色比界晚变 */
    h += '<g class="ck-b"><g clip-path="url(#ck-c)"><rect class="fu" width="' + tian(12) + '" height="186"/><rect class="xiong" x="' + tian(12) + '" width="' + 12 * 11 + '" height="186"/><rect class="fu" x="' + tian(24) + '" width="120" height="186"/>' +
      '<path class="dian" d="M' + (tian(14)) + ' 34l-9 18h9l-9 18M' + tian(18) + ' 26l-9 18h9l-9 18M' + tian(22) + ' 36l-9 18h9l-9 18"/><path class="yun" d="M' + tian(12.6) + ' 30q8 -16 24 -8q12 -14 28 -2q16 -10 28 4q16 -4 20 8Z"/><circle class="ri" cx="70" cy="40" r="15"/><circle class="ri" cx="326" cy="40" r="13"/>' +
      '<path class="di" d="M0 150H360V186H0Z"/></g>' + [10, 20].map(function (x) { return '<path class="jie" d="M' + tian(x) + ' 88V186"/>'; }).join('') +
      '<text class="ming" x="70" y="170">福限</text><text class="ming" x="180" y="170">凶限</text><text class="ming" x="292" y="170">福限</text>' +
      '<path class="yw f" d="M' + tian(10) + ' 200H' + tian(12) + '"/><path class="yw x" d="M' + tian(20) + ' 200H' + tian(24) + '"/><text class="yt" x="' + tian(11) + '" y="220">余福一二年</text><text class="yt" x="' + tian(22) + '" y="220">余殃三四年</text></g>';
    /* 四：树与根 */
    h += '<g class="ck-c"><g clip-path="url(#ck-c)"><rect class="chun" width="360" height="186"/><path class="yuan" d="M0 120C60 92 110 116 170 100S300 84 360 110V186H0Z"/><path class="tu" d="M0 138C80 132 260 134 360 138V186H0Z"/><g class="yan2"><path d="M262 40q7 -7 12 0q6 -7 12 0M300 58q6 -6 10 0q5 -6 10 0M60 44q6 -6 10 0q5 -6 10 0"/></g></g>' +
      '<g transform="translate(180 138) scale(1.1)"><g class="gan">' + ZHI.map(function (z) { return '<path d="' + z[0] + '" stroke-width="' + z[1] + '"/>'; }).join('') + '</g>' + HUA.map(function (p) { return '<g transform="translate(' + p[0] + ' ' + p[1] + ')"><g class="hua">' + [0, 72, 144, 216, 288].map(function (a) { return '<ellipse cy="-4.6" rx="3.2" ry="4.6" transform="rotate(' + a + ')"/>'; }).join('') + '<circle r="1.6"/></g></g>'; }).join('') + '</g>' +
      '<path class="duan" d="M172 140l5 5l4 -4l5 5l3 -5"/><rect class="xu" x="126" y="142" width="108" height="38" rx="6"/><g class="ck-gen" role="button" tabindex="0" aria-label="禄，树的根"><rect class="hit" x="-60" y="-20" width="120" height="50"/><g class="ck-dou"><path d="M0 -6C-2 4 -14 6 -24 12C-34 16 -40 14 -50 22M0 -6C2 4 14 6 24 12C34 16 42 14 50 22M0 -6V26M-2 2C-8 12 -12 16 -18 26M2 2C8 12 12 16 18 26"/><circle r="13" cy="8"/><text y="8">禄</text></g></g></g>';
    return h;
  }

  function init(el, api) {
    var s = { tab: 0, at: { 福: 'he1' }, x: 5, lu: 0 };
    el.innerHTML = '<div class="ck-tabs"></div><p class="gt-wen"></p><svg class="hint" viewBox="0 0 360 250" role="group" aria-label="窗与灯">' + jing() + deng('ck-xing fu', '福') + deng('ck-xing zai', '灾') + deng('ck-zou') + '</svg><div class="gt-jie" aria-live="polite"></div>';
    var $ = function (q) { return el.querySelector(q); }, $$ = function (q) { return [].slice.call(el.querySelectorAll(q)); }, svg = $('svg'), zou = $('.ck-zou'), gen = $('.ck-gen');
    function mv(g, x, y) { g.style.transform = 'translate(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px)'; }
    function touch() { svg.classList.remove('hint'); }
    function shu(k, x, y) {   // 光束
      var n = W[s.at[k]].n;
      return 'M' + x + ' ' + (y - 5) + 'L140 ' + (90 - n * 4.4) + 'V' + (90 + n * 4.4) + 'L' + x + ' ' + (y + 5) + 'Z';
    }
    var key = '';
    function draw(hold) {
      var r = duan(s);
      svg.setAttribute('data-t', s.tab);
      svg.setAttribute('data-c', r.k || '');
      if (s.tab < 2) {
        $$('.ge').forEach(function (g, i) { var n = ORD.indexOf(i); g.setAttribute('class', 'ge' + (n < r.n ? r.k ? r.k === '福' ? ' fu' : ' zai' : n % 2 ? ' fu' : ' zai' : '')); });
        var m = r.k || '福', p = W[s.at[m]];
        $('.ck-shu').setAttribute('d', shu(m, p.x, p.y)); $('.ck-shu').style.opacity = r.k ? .1 + r.n * .028 : 0;
        $('.ck-nian .on').setAttribute('d', 'M' + (yr(r.y) - 12) + ' 212H' + (yr(r.y + 1) + 12));
        $$('.ck-nian [data-n]').forEach(function (t) { var n = +t.getAttribute('data-n'); t.classList.toggle('liang', n === r.y || n === r.y + 1); });
        $$('.ck-wei').forEach(function (w) { w.classList.toggle('yin', s.tab === 0 && w.getAttribute('data-v') === 'qian'); });
      }
      $$('.ck-xing').forEach(function (g) { var k = g.getAttribute('data-k'), v = s.at[k], on = s.tab < 2 && !!v; g.classList.toggle('wu', !on); if (on) { g.setAttribute('tabindex', 0); g.setAttribute('aria-label', k + '星，在' + W[v].t); } else g.removeAttribute('tabindex'); if (on && hold !== k) mv(g, W[v].x, W[v].y); });
      zou.classList.toggle('wu', s.tab !== 2);
      if (s.tab === 2) { zou.setAttribute('tabindex', 0); zou.setAttribute('aria-valuenow', s.x); zou.setAttribute('aria-valuetext', r.b); if (hold !== 'zou') mv(zou, tian(s.x), 122); } else zou.removeAttribute('tabindex');
      svg.classList.toggle('lu', s.tab === 3 && !!s.lu);
      if (s.tab === 3) { gen.setAttribute('tabindex', 0); gen.setAttribute('aria-pressed', !!s.lu); } else gen.removeAttribute('tabindex');
      if (hold !== 'gen') mv(gen, 180, s.lu ? 148 : 214);
      var h = '<b class="' + r.c + '">' + r.b + '</b>' + (s.tab === 2 ? '<span class="gt-tong">一限几年，各宫不同，图只示意</span>' : '') + '<p>' + r.s + '</p>';
      if (h !== key) { key = h; $('.gt-jie').innerHTML = h; api.light(r.j); }
    }
    function head() { $('.ck-tabs').innerHTML = api.tabs(T.map(function (x) { return x.t; }), s.tab, 'data-j'); $('.gt-wen').textContent = T[s.tab].w; }
    /* 挂星：离哪个钩近就算哪 */
    function gou(k, p) {
      var ok = s.tab ? ['shen', 'qian', 'dui', 'he1', 'he2'] : ['shen', 'dui', 'he1', 'he2'], o = s.at[k === '福' ? '灾' : '福'];
      ok = ok.filter(function (v) { return v !== o; });
      return ok.reduce(function (a, b) { function d(v) { return Math.hypot(W[v].x - p.x, W[v].y - p.y); } return d(b) < d(a) ? b : a; });
    }
    $$('.ck-xing').forEach(function (g) {
      var k = g.getAttribute('data-k'), d;
      api.drag(g, {
        start: function (p) { touch(); var w = W[s.at[k]]; d = { x: w.x - p.x, y: w.y - p.y }; g.classList.add('tuo'); },
        move: function (p) { var q = { x: Math.max(20, Math.min(342, p.x + d.x)), y: Math.max(20, Math.min(176, p.y + d.y)) }; s.at[k] = gou(k, q); mv(g, q.x, q.y); draw(k); },
        end: function () { g.classList.remove('tuo'); draw(); }
      });
      g.addEventListener('keydown', function (ev) { if (ev.key !== 'Enter' && ev.key !== ' ') return; ev.preventDefault(); touch(); var a = ['shen', 'qian', 'dui', 'he1', 'he2'], i = a.indexOf(s.at[k]), o = s.at[k === '福' ? '灾' : '福']; do i = (i + 1) % 5; while (a[i] === o || !s.tab && a[i] === 'qian'); s.at[k] = a[i]; draw(); });
    });
    var dx = 0;
    api.drag(zou, {
      start: function (p) { touch(); dx = tian(s.x) - p.x; zou.classList.add('tuo'); },
      move: function (p) { var x = Math.max(20, Math.min(tian(30), p.x + dx)); s.x = Math.max(1, Math.min(30, Math.ceil((x - 15) / 11))); mv(zou, x, 122); draw('zou'); },
      end: function () { zou.classList.remove('tuo'); draw(); }
    });
    zou.addEventListener('keydown', function (ev) { var d = { ArrowLeft: -1, ArrowRight: 1, Enter: 3 }[ev.key]; if (d) { ev.preventDefault(); touch(); s.x = s.x + d > 30 ? d === 3 ? 1 : 30 : Math.max(1, s.x + d); draw(); } });
    var g0, far;
    api.drag(gen, {
      start: function (p) { touch(); g0 = p; far = 0; gen.classList.add('tuo'); },
      move: function (p) { far = Math.max(far, Math.hypot(p.x - g0.x, p.y - g0.y)); if (far < 5) return; var y = (s.lu ? 148 : 214) + p.y - g0.y; mv(gen, 180 + p.x - g0.x, y); },
      end: function (p, e) { gen.classList.remove('tuo'); if (e.type !== 'pointercancel') s.lu = far < 5 ? +!s.lu : (s.lu ? 148 : 214) + p.y - g0.y < 188 ? 1 : 0; draw(); }
    });
    gen.addEventListener('keydown', function (ev) { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); touch(); s.lu = +!s.lu; draw(); } });
    $('.ck-tabs').addEventListener('click', function (ev) { var b = ev.target.closest('[data-j]'); if (!b) return; var n = +b.getAttribute('data-j'); svg.classList.add('hint'); go([n, [{ 福: 'he1' }, { 福: 'dui', 灾: 'he2' }, 5, 0][n]]); $('[data-j="' + n + '"]').focus({ preventScroll: true }); });
    function go(v) { s.tab = v[0]; if (v[0] < 2) s.at = Object.assign({}, v[1]); else if (v[0] === 2) s.x = v[1]; else s.lu = v[1]; head(); draw(); }
    head(); draw();
    return { go: go };
  }
  function test(ok) {
    function S(v) { return { tab: v[0], at: v[0] < 2 ? v[1] : {}, x: v[1], lu: v[1] }; }
    Object.keys(ju).forEach(function (k) { ok(duan(S(ju[k].go)).j.indexOf(k) >= 0, k + ' 去了不亮'); });
    ok([['shen', 10, 1], ['dui', 7, 3], ['he1', 4, 5], ['he2', 4, 5]].every(function (a) { var r = duan(S([0, { 福: a[0] }])); return r.n === a[1] && r.y === a[2]; }), '十七四与应期');
    Object.keys(W).forEach(function (a) { Object.keys(W).forEach(function (b) { if (a === b) return; var r = duan(S([1, { 福: a, 灾: b }])); ok(RANK[a] === RANK[b] ? !r.k : r.k === (RANK[a] < RANK[b] ? '福' : '灾'), a + b); }); });
    var xs = []; for (var x = 1; x <= 30; x++) xs.push(duan(S([2, x])).k);
    ok(xs.lastIndexOf('灾') + 1 === 24 && xs.indexOf('灾') + 1 === 13, '余福二年、余殃四年');
  }
  G.def('011', { zhi: '同一颗星，守在限上力量最足，对面次之，三合再次。', ju: ju, init: init, test: test });
})();
