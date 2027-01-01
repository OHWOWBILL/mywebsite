/* 021 步天经诀 · 同一颗星照两宫
   书里两宫并说（子丑、寅亥、卯戌、辰酉、申巳），宫主同是一颗，喜忌却各有一处不同。一颗星放到两物中间，两边同时变。
   午未两宫各有其主，不合「同主」这个道理，这里不做。
   格：[左吉凶, 右吉凶, 理, 引句]；j 喜、x 怕、n 不怕、c 两说、q 书里没写 */
(function () {
  'use strict';
  var G = window.GJT;
  var ju = {
    fen:  { at: '021-014', q: '冬木怕火焚之，春旺之木，遇火难焚', go: [0, '火'] },
    zhu:  { at: '021-012', q: '寅上火罗箕不怕，罗喉能煮双鱼腹。', go: [0, '火'] },
    shui: { at: '021-010', q: '寅亥二宫皆属木，惟有水孛能为福。', go: [0, '水'] },
    jin:  { at: '021-011', q: '逢金端的是焦枯', go: [0, '金'] },
    tu:   { at: '021-013', q: '更嫌土计两强梁，设若侵垣多不足。', go: [0, '土'] },
    jian: { at: '021-015', q: '土仇吾家贱，需得不怕', go: [0, '土'] },
    xie:  { at: '021-028', q: '金旺到酉，怕水孛泄其气，辰宫水局，喜水孛，以润相生', go: [1, '水'] },
    shuo: { at: '021-026', q: '辰宫又喜水孛逢，若遇火罗必消烁。', go: [1, '火'] },
    jie:  { at: '021-028', q: '却最忌火罗，喜土计。此两宫功用皆然', go: [1, '火'] },
    mu:   { at: '021-027', q: '土计能为命母星，木气闲神何所说。', go: [1, '土'] },
    du:   { at: '021-028', q: '若夫木气虽是财，亦能为命母之蠹', go: [1, '木'] },
    he:   { at: '021-032', q: '西方多得金之气，何怕当头土计侵。', go: [2, '土'] },
    cuo:  { at: '021-035', q: '申宫，乃金临宫之地，怕土计挫也，巳乃四月之水，最怕土计', go: [2, '土'] },
    bei:  { at: '021-035', q: '二宫犹怕者孛也，孛为水余，能泄水气', go: [2, '孛'] },
    zao:  { at: '021-035', q: '若夫巳宫之水，忌者火罗，申宫之水，忌者木气', go: [2, '火'] },
    guan: { at: '021-035', q: '木气关神，能泄其水，故忌之', go: [2, '木'] },
    luo:  { at: '021-018', q: '卯宫不以罗为忌，戌上逢罗定是凶。', go: [3, '罗'] },
    bai:  { at: '021-021', q: '戌怕罗，卯不忌罗，盖火败之地，不能为虑', go: [3, '罗'] },
    liang: { at: '021-019', q: '最此两宫喜木气，但于水孛莫相逢。', go: [3, '木'] },
    gong: { at: '021-021', q: '宫属火，喜木气喜土，怕水孛金', go: [3, '土'] },
    ping: { at: '021-004', q: '宝瓶最怕飞来木，紫气临之必不忧。', go: [4, '气'] },
    wu:   { at: '021-005', q: '五宫又喜金临照，木气分明是我仇。', go: [4, '木'] },
    en:   { at: '021-008', q: '金星为用，水星为仇，火罗为恩', go: [4, '火'] }
  };
  var T = [
    { t: '两棵树', zhu: '木', g: ['寅', '亥'], ming: ['春天的树', '冬天的树'], cai: '水', kan: '火', w: '把火拖到两棵树中间，看哪一棵烧起来。', x: {
      火: ['n', 'x', '寅是春木，正旺，火来难焚。亥是冬木，火一来就烧。', ['fen', 'zhu']],
      水: ['j', 'j', '水生木，两棵都受用。这一颗分不出两宫。', ['shui']],
      金: ['x', 'x', '金克木，两棵都焦枯。', ['jin']],
      土: ['x', 'x', '诗嫌土计太强；篇里另一条注又说不必怕。两存。', ['tu', 'jian']] } },
    { t: '两把剑', zhu: '金', g: ['辰', '酉'], ming: ['插在水里', '刚刚磨好'], cai: '土', kan: '水', w: '把水拖到两把剑中间，看哪一把受用。', x: {
      水: ['j', 'x', '辰是水局，金得水润就好。酉的金正旺，水来反泄它的气。', ['xie']],
      火: ['x', 'x', '火克金，两把都被烧熔。辰最忌。', ['shuo', 'jie']],
      土: ['j', 'j', '土生金，是命主的母星，两把都喜。', ['mu']],
      木: ['c', 'c', '诗说木气是闲神，注说它是财，却会蛀蚀生金的土。', ['mu', 'du']] } },
    { t: '两处水', zhu: '水', g: ['申', '巳'], ming: ['有源的泉', '初夏的塘'], cai: '孛', kan: '土', w: '把土拖到两处水中间，看哪一处被填住。', x: {
      土: ['c', 'x', '巳是四月之水，最怕土。申得西方金气生它，诗说不怕，注又说也怕。', ['he', 'cuo']],
      火: ['q', 'x', '巳水已在初夏，再加火就烤干。申忌不忌火，书里没写。', ['zao']],
      木: ['x', 'q', '木来泄水，申忌它。巳忌不忌木，书里没写。', ['guan', 'zao']],
      孛: ['x', 'x', '孛是水的余气，反而分走水气，两处都防。', ['bei']] } },
    { t: '两团火', zhu: '火', g: ['卯', '戌'], ming: ['将尽的火', '炉里的火'], cai: '木', kan: '罗', w: '把罗拖到两团火中间，看哪一边受害。', x: {
      罗: ['n', 'x', '卯是火败之地，罗来也成不了祸。戌逢罗，书里断定是凶。', ['luo', 'bai']],
      木: ['j', 'j', '木生火，两边都添了柴。', ['liang']],
      水: ['x', 'x', '水克火，两边都怕。', ['liang', 'gong']],
      土: ['j', 'j', '火生土，书里说两宫都喜。', ['gong']],
      金: ['x', 'x', '火本来克金，书里却把金也列进怕的里面。', ['gong']] } },
    { t: '两块土', zhu: '土', g: ['子', '丑'], ming: ['装水的瓶', '藏金的土'], cai: '火', kan: '气', w: '把紫气拖到中间，看哪一块土受它的伤。', x: {
      气: ['n', 'x', '子怕木，却不怕木的余气。丑是金局之地，木和气一样当仇。', ['ping', 'wu']],
      木: ['x', 'x', '木克土，两边都怕。子的差别只在气，不在木。', ['ping', 'wu']],
      火: ['j', 'j', '火生土，是恩星。', ['en']],
      水: ['x', 'x', '注里说水星为仇。', ['en']],
      金: ['j', 'j', '金能制木，为用。丑是金局，更喜它。', ['en', 'wu']] } }
  ];
  var EL = { 罗: '火', 孛: '水', 气: '木' }, ZI = { j: '喜', x: '怕', n: '不怕', c: '两说', q: '没写' };
  function el5(s) { return EL[s] || s; }
  function duan(t, r) {
    var a = r[0], b = r[1];
    return a === b ? a === 'c' ? '两说' : '两宫都' + ZI[a] : t.g[0] + (a === 'q' ? '没写' : ZI[a]) + '，' + t.g[1] + (b === 'q' ? '没写' : ZI[b]);
  }

  /* ---------- 物：原点在地面正中，往上画。xian 本体，rong 得力时长出来，shang 受伤时露出来 ---------- */
  function P(c, d) { return '<path class="' + c + '" d="' + d + '"/>'; }
  var GAN = 'M0 2C-3 -20 3 -36 0 -58M0 -34C-12 -46 -22 -48 -32 -62M0 -42C12 -52 22 -54 32 -66M0 -58C-4 -72 -10 -76 -12 -88M0 -58C5 -70 10 -76 14 -86M-20 -49C-30 -49 -36 -46 -42 -48M20 -55C30 -54 38 -52 44 -56';
  var YE = [[-42, -48], [-36, -56], [-32, -64], [-24, -60], [-14, -72], [-12, -90], [-4, -80], [6, -74], [14, -88], [20, -78], [32, -68], [38, -60], [44, -56], [26, -58], [-20, -74], [2, -92]];
  function ye(r) { return YE.map(function (p) { return '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="' + r + '"/>'; }).join(''); }
  var YAN = 'M0 0C-20 -4 -18 -22 -8 -33C-8 -25 -3 -23 -2 -29C-1 -39 5 -43 4 -52C15 -39 22 -24 18 -11C16 -4 9 0 0 0Z';
  function huo(x, y, k, c) { return '<g transform="translate(' + x + ' ' + y + ') scale(' + k + ')">' + P(c || 'yan', YAN) + '</g>'; }
  var JIAN = 'M-6 -70V-6L0 6L6 -6V-70ZM-16 -72H16M0 -74V-92M0 -66V-10';
  var WU = [
    [P('xian cu', GAN) + '<g class="ye">' + ye(6) + '</g><g class="rong ye">' + ye(8) + '</g><g class="huo-s">' + huo(0, 0, .5) + '</g>',
     P('xian cu', GAN) + P('xue', 'M-64 2C-40 -6 -20 -2 0 -5S44 -6 64 2') + '<g class="rong ye">' + ye(4.5) + '</g><g class="huo-s">' + huo(-26, -38, .8) + huo(24, -42, .9) + huo(0, -54, 1) + huo(0, 2, .9) + '</g>'],
    [P('xian', JIAN) + P('shui', 'M-54 -14q9 -5 18 0t18 0t18 0t18 0t18 0t18 0M-44 -4q9 -5 18 0t18 0t18 0t18 0t16 0') + P('rong guang', 'M-22 -60l-12 -6M-22 -40H-36M22 -60l12 -6M22 -40H36'),
     P('xian', JIAN) + P('guang tian', 'M-22 -60l-12 -6M-22 -40H-36M22 -60l12 -6M22 -40H36') + P('rong guang', 'M-20 -80l-10 -10M20 -80l10 -10') + P('shang', 'M6 -58C16 -50 12 -42 20 -32C24 -26 20 -22 24 -14M-6 -50C-16 -42 -12 -32 -20 -24C-24 -18 -20 -12 -24 -6')],
    [P('xian', 'M-62 2L-34 -52L-20 -36L0 -74L22 -30L34 -44L62 2') + P('shui liu', 'M0 -50C-8 -36 8 -26 0 -14C-6 -4 4 0 2 4M8 -40C2 -30 14 -20 8 -8') + P('rong shui', 'M-50 8q8 -5 16 0t16 0t16 0t16 0t16 0t16 0') + P('shang ken', 'M-16 4L-10 -12L4 -16L18 -10L22 4Z'),
     '<circle class="ri" cx="38" cy="-66" r="13"/>' + P('xian', 'M-58 -8C-40 8 40 8 58 -8') + P('shui liu', 'M-42 -10q8 -5 16 0t16 0t16 0t16 0t16 0') + P('rong shui', 'M-48 -18q8 -5 16 0t16 0t16 0t16 0t16 0t16 0') + P('shang ken', 'M-34 -4L-22 -22L-4 -28L16 -24L34 -4Z')],
    [P('xian', 'M-28 2L28 -6M-28 -6L28 2') + '<g class="huo-b">' + huo(0, -6, .55) + '</g><g class="rong">' + huo(-14, -5, .7) + huo(13, -5, .8) + '</g>',
     P('xian', 'M-38 -50V-8C-38 4 38 4 38 -8V-50M-44 -50H44M-24 4V10M24 4V10') + '<g class="huo-b">' + huo(0, -10, .95) + '</g><g class="rong">' + huo(-18, -12, .75) + huo(19, -12, .75) + '</g>' + '<g class="huo-s">' + huo(-34, -48, .9, 'yan da') + huo(34, -48, .9, 'yan da') + huo(0, -50, 1, 'yan da') + '</g>'],
    [P('xian', 'M-10 -74H10V-64C10 -54 30 -46 30 -22C30 -6 20 2 0 2C-20 2 -30 -6 -30 -22C-30 -46 -10 -54 -10 -64ZM-14 -76H14') + P('shui', 'M-26 -28q6.5 -4 13 0t13 0t13 0t13 0') + P('rong guang', 'M-40 -40H-52M40 -40H52M-34 -62l-9 -7M34 -62l9 -7') + P('shang', 'M4 -62L-4 -44L8 -32L-4 -18L4 0'),
     P('xian', 'M-62 2C-44 -40 -22 -52 0 -52C22 -52 44 -40 62 2Z') + P('jin', 'M-26 -6l6 -9h12l6 9ZM6 -12l6 -9h12l6 9ZM-12 -26l5 -8h12l5 8Z') + P('rong guang', 'M-22 -62l-5 -11M0 -64V-76M22 -62l5 -11') + P('shang', 'M-4 -52L6 -34L-6 -22L8 -8L0 2M-36 -34L-28 -18L-38 2M34 -36L28 -20L38 2')]
  ];

  function init(el, api) {
    var tab = 0, s = '水', dong = false, built = -1;
    el.innerHTML = '<div class="bt-tabs"></div><p class="gt-wen"></p><div class="gt-stage"><svg viewBox="0 0 360 262" role="group" aria-label="一颗星照两宫"></svg></div><div class="gt-jie" aria-live="polite"></div>';
    var $ = function (q) { return el.querySelector(q); }, $$ = function (q) { return [].slice.call(el.querySelectorAll(q)); }, svg = $('svg');
    function build() {
      var t = T[tab], k = Object.keys(t.x), n = k.length;
      svg.innerHTML = api.DEFS + [0, 1].map(function (i) {
        return '<g class="bt-jing wx-' + t.zhu + '" transform="translate(' + i * 184 + ' 0)"><rect class="di" width="176" height="196" rx="8"/><path class="dimian" d="M14 164H162"/><g class="wu" transform="translate(88 162)">' + WU[tab][i] + '</g><text class="gong" x="' + (i ? 160 : 16) + '" y="20">' + t.g[i] + '</text><text class="ming" x="' + (i ? 164 : 12) + '" y="42">' + t.ming[i] + '</text><text class="zi" x="88" y="182"></text></g>';
      }).join('') + '<g class="bt-lian"></g><circle class="bt-wei" cx="180" cy="38" r="25"/>' + k.map(function (c, i) {
        var x = 180 + (i - (n - 1) / 2) * 62;
        return '<g class="gt-node bt-xing wx-' + el5(c) + '" data-s="' + c + '" data-x="' + x + '" role="button" tabindex="0" aria-label="放上' + c + '"><g class="tuo"><g class="dou"><circle class="hit" r="27"/><circle class="ti" r="20"/><text>' + c + '</text></g></g></g>';
      }).join('');
      $$('.bt-xing').forEach(function (g) {
        var c = g.getAttribute('data-s'), p0, far, b;
        api.drag(g, {
          start: function (p) { p0 = p; far = 0; b = wei(g); dong = true; g.classList.add('is-tuo'); g.classList.remove('is-hint'); },
          move: function (p) { var x = p.x - p0.x, y = p.y - p0.y; far = Math.max(far, Math.abs(x) + Math.abs(y)); if (far > 5) { pos(g, b[0] + x, b[1] + y); svg.classList.toggle('is-jin', b[1] + y < 150); } },
          end: function (p, e) { g.classList.remove('is-tuo'); svg.classList.remove('is-jin'); if (e.type !== 'pointercancel' && (far <= 5 || b[1] + p.y - p0.y < 150)) s = c; draw(); }
        });
      });
      built = tab;
    }
    function wei(g) { return g.getAttribute('data-s') === s ? [180, 38] : [+g.getAttribute('data-x'), 234]; }
    function pos(g, x, y) { g.querySelector('.tuo').style.transform = 'translate(' + x + 'px,' + y + 'px)'; }
    function draw() {
      if (built !== tab) { build(); svg.getBoundingClientRect(); }
      var t = T[tab], r = t.x[s];
      $('.bt-tabs').innerHTML = api.tabs(T.map(function (x) { return x.t; }), tab, 'data-t');
      $('.gt-wen').textContent = t.w;
      $$('.bt-jing').forEach(function (g, i) {
        g.setAttribute('class', 'bt-jing wx-' + t.zhu + ' v-' + r[i] + ' by-' + el5(s));
        g.querySelector('.zi').textContent = ZI[r[i]];
      });
      $$('.bt-xing').forEach(function (g) {
        var p = wei(g), c = g.getAttribute('data-s'); pos(g, p[0], p[1]);
        g.classList.toggle('is-shang-wei', c === s); g.classList.toggle('is-hint', !dong && c === t.kan);
      });
      $('.bt-lian').innerHTML = [0, 1].map(function (i) { return r[i] === 'j' || r[i] === 'x' ? api.link({ x: 180, y: 38, r: 24 }, { x: 88 + i * 184, y: 108, r: 42 }, { kind: r[i] === 'j' ? 'sheng' : 'ke', bend: i ? -8 : 8 }) : ''; }).join('');
      var a = r[0] === r[1];
      $('.gt-jie').innerHTML = '<b class="' + (a ? { j: 'good', x: 'bad', c: 'dim' }[r[0]] : '') + '">' + duan(t, r) + '</b><p>' + r[2] + '</p>';
      api.light(r[3]);
    }
    el.addEventListener('click', function (ev) {
      var t = ev.target.closest('[data-t]');
      if (t) { tab = +t.dataset.t; s = T[tab].cai; dong = false; draw(); $('[data-t="' + tab + '"]').focus({ preventScroll: true }); }
    });
    el.addEventListener('keydown', function (ev) {
      var t = (ev.key === 'Enter' || ev.key === ' ') && ev.target.closest('.bt-xing');
      if (t) { ev.preventDefault(); dong = true; s = t.getAttribute('data-s'); draw(); }
    });
    draw();
    return { go: function (v) { tab = v[0]; s = v[1]; dong = true; draw(); } };
  }

  function test(ok) {
    var yong = {};
    T.forEach(function (t) {
      ok(t.g.every(function (g) { return G.GONG[g] === t.zhu; }), t.t + ' 两宫同主');
      ok(t.x[t.cai] && t.x[t.cai][0] === t.x[t.cai][1], t.t + ' 起手一颗两宫同');
      ok(t.x[t.kan] && t.x[t.kan][0] !== t.x[t.kan][1], t.t + ' 要拖的一颗两宫不同');
      Object.keys(t.x).forEach(function (s) {
        var r = t.x[s], re = G.rel(el5(s), t.zhu);
        ok(r[3].length && r[3].length < 3 && r[3].every(function (k) { yong[k] = 1; return ju[k]; }), t.t + s + ' 引句');
        ok(re !== '生' || !/x/.test(r[0] + r[1]), t.t + s + ' 生它的不该怕');
        ok(re !== '克' || !/j/.test(r[0] + r[1]), t.t + s + ' 克它的不该喜');
      });
    });
    Object.keys(ju).forEach(function (k) { var g = ju[k].go; ok(yong[k] && T[g[0]].x[g[1]][3].indexOf(k) >= 0, k + ' 去了不亮'); });
  }
  G.def('021', { zhi: '同属木，寅不怕火，亥却怕火：宫要分开看。', ju: ju, init: init, test: test });
})();
