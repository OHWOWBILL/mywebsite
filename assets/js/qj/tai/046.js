// kit: pan
/* 046 迁移、官禄、福德、相貌 · 一匹马缺鞍缺栏，配齐了才走得远；官禄怕克它的星从四面来；福德自己没星看三方；相貌宫换一颗星换一张脸。
   s = [tab, k, ye]：0 '' an lan quan；1 来客；2 金所在宫；3 吉星所在宫；4 星，ye=1 夜生 */
(function () {
  'use strict';
  var G = window.GJT, X = G.xing, MA = '申', GUAN = '亥', FU = '辰', XING = '金木水火土气孛罗计日月';
  var ju = {
    an:  { at: '046-002', q: '若用马必用鞍无鞍不可骑', go: [0, 'lan'] },
    lan: { at: '046-002', q: '有马必用栏，无栏则不正，乃为飞马也', go: [0, 'an'] },
    quan: { at: '046-002', q: '如寅午戌马居申以未为鞍，以酉为栏，方为有用', go: [0, 'quan'] },
    ma:  { at: '046-002', q: '凡看迁移必以马星为主', go: [0, ''] },
    zhi: { at: '046-003', q: '坐长生马者，有四方之志', go: [1, '长生'] },
    ji:  { at: '046-003', q: '游行遇吉星，则出入见贵扶持', go: [1, '吉星'] },
    piao: { at: '046-003', q: '会恶煞及浮沉水孛，主飘荡而亡归也', go: [1, '水孛'] },
    you: { at: '046-003', q: '游行在驿马', go: [1, ''] },
    ke:  { at: '046-007', q: '官禄不要煞星克其宫，名曰官鬼', go: [2, '亥'] },
    zheng: { at: '046-007', q: '如官禄在亥，却不宜金星入，亦不宜三合四正宫值之', go: [2, '卯'] },
    wen: { at: '046-006', q: '官星只宜文魁印星禄神守照，则为纯粹', go: [2, '子'] },
    shou: { at: '046-009', q: '福德官禄二宫，最喜吉星照临', go: [3, '辰'] },
    san: { at: '046-016', q: '若福德宫无星，更看三方对照。有吉星照福德者，皆为有福之人', go: [3, '申'] },
    yong: { at: '046-009', q: '若俱无吉，便不可以为吉，只是庸常命断之', go: [3, '丑'] }
  };
  /* 相貌：[引文, 日生的样子, 夜生的样子, 结, 说]。脸：w 颊宽 h 脸长 f 额宽 c 下巴 e 眼 g 骨 b 须 s 大小 y 肤色 */
  var LIAN = {
    金: ['金星独行，相貌清秀温润', { w: 40, h: 62, c: 16, y: '#E8DDD6' }, 0, '清秀温润', '金星要独自在这一宫。'],
    木: ['木星瘦长清爽', { w: 33, h: 72, f: 33, c: 14, y: '#D9C6AE' }, 0, '瘦长清爽', '木往上长，脸也跟着长。'],
    水: ['水星眼目俊丽', { w: 42, h: 62, e: 1.36, c: 17, y: '#DCCDC4' }, 0, '眼目俊丽', '水星说的是一双眼睛。'],
    火: ['火星日生则面紫黑，夜生则红白', { w: 42, h: 62, f: 34, c: 24, y: '#6B4450' }, { w: 42, h: 62, f: 34, c: 24, y: '#E0A898' }, ['面色紫黑', '面色红白'], '同是火星，日生夜生脸色两样。'],
    土: ['土星肥白长大，夜生矮黑', { w: 55, h: 68, f: 46, c: 32, s: 1.06, y: '#E8DCC8' }, { w: 52, h: 52, f: 44, c: 32, s: .84, y: '#6E5846' }, ['肥白长大', '矮而黑'], '土星日生夜生差得最远。'],
    孛: ['孛星额角骨露，日生长大，好颜色。夜生额角露而细小', { w: 42, h: 68, f: 48, c: 15, g: 1, s: 1.05, y: '#DDBFAE' }, { w: 35, h: 58, f: 42, c: 12, g: 1, s: .85, y: '#BDA193' }, ['额角露，长大', '额角露，细小'], '额角骨露是它的记号，日夜都在。'],
    罗: ['罗喉头角阔大，骨格粗，多须', { w: 52, h: 66, f: 54, c: 26, g: 1, b: 1, s: 1.04, y: '#C39A80' }, 0, '头角阔大，多须', '骨架粗，胡须多。'],
    计: ['计长面骨粗露，夜则身小眼露', { w: 40, h: 76, f: 40, c: 20, g: 1, y: '#C2A68A' }, { w: 38, h: 60, f: 38, c: 18, g: 1, e: 1.45, s: .84, y: '#A88D74' }, ['长脸，骨粗露', '身小，眼露'], '日生看骨，夜生看眼。'],
    气: ['气星好相貌多须', { w: 42, h: 64, c: 18, b: 1, y: '#DCC7B2' }, 0, '好相貌，多须', '和罗睺一样多须，骨格却不粗。'],
    日: ['太阳日黑色赤，夜生清白爽气', { w: 46, h: 62, f: 42, c: 22, y: '#8E4A3C' }, { w: 44, h: 63, f: 40, c: 19, y: '#E9E0DA' }, ['色黑带赤', '清白爽气'], '太阳当头晒着就黑，入夜反而清白。'],
    月: ['太阴温润白，夜黑小', { w: 47, h: 60, f: 43, c: 24, y: '#EFE8E6' }, { w: 42, h: 52, f: 38, c: 20, s: .82, y: '#74666C' }, ['温润而白', '黑而小'], '照原文录。月在夜里反说黑小，与太阳正相反。']
  };
  XING.split('').forEach(function (x) { ju[x] = { at: '日'.indexOf(x) >= 0 ? '046-013' : '046-012', q: LIAN[x][0], go: [4, x, 0] }; });
  var TAB = [
    { t: '行装', w: '给这匹马配上鞍，再围上栏，看它几时走得成。', k: '' },
    { t: '路上', w: '人上路了。把星拖到前面，看会遇见什么。', k: '' },
    { t: '官禄', w: '官禄在亥，怕金。拖着金走，看哪几宫伤得到它。', k: '丑' },
    { t: '福德', w: '福德宫空着。拖吉星走一圈，看站在哪里照得到它。', k: '丑' },
    { t: '相貌', w: '换一颗星到脸上，再点日生夜生，看面相怎么变。', k: '木' }
  ];
  var ZHUANG = {
    '':   ['有马，走不成', '寅午戌年生人，马在申。光有马星动，没鞍没栏，只是乱跑。', 'ma', ''],
    an:   ['骑得上，收不住', '未宫的鞍有了，人能上马。没有栏，它不走正路，叫飞马。', 'lan', 'bad'],
    lan:  ['关住了，骑不上', '酉宫的栏有了，马站得稳。没有鞍，人上不去。', 'an', 'bad'],
    quan: ['齐了，走得远', '马的前一宫是鞍，后一宫是栏，左右夹住，马星才算有用。', 'quan', 'good']
  };
  var LU = {
    '':   ['看路上遇谁', '马星管动，好坏要看同行的是什么星。', 'you', ''],
    长生: ['志在四方', '马又坐在长生位上，越走越有劲。', 'zhi', 'good'],
    吉星: ['有贵人接', '路上碰到吉星，进出都有人扶持。', 'ji', 'good'],
    水孛: ['漂着回不来', '水与孛都浮荡，再加恶煞，走出去就难归。', 'piao', 'bad']
  };
  var KE = ['长生', '吉星', '水孛'];
  function guan(z) {
    var d = (G.ZHI.indexOf(z) - G.ZHI.indexOf(GUAN) + 12) % 12;
    return d === 0 ? ['金坐进来，成官鬼', '亥宫属木，金克木。克它的星坐进官禄，主讼事破官。', 'ke', 'bad'] :
      d % 4 === 0 ? ['从三合克来', z + '与亥三合，金在这里照样伤到官禄。', 'zheng', 'bad'] :
      d % 3 === 0 ? ['从四正克来', '寅申巳亥一组四正，金站在' + z + '，也伤得到官禄。', 'zheng', 'bad'] :
      ['金伤不到它', '这一宫不在亥的三合四正。官禄要的是文魁印禄来守来照。', 'wen', 'good'];
  }
  function fu(z) {
    var d = (G.ZHI.indexOf(z) - G.ZHI.indexOf(FU) + 12) % 12;
    return d === 0 ? ['吉星坐在宫里', '福德自己有吉星，最直接。', 'shou', 'good'] : d % 4 === 0 || d === 6 ? [d === 6 ? '从对宫照来' : '从三合照来', '宫里空着也不要紧，' + z + '宫的吉星照得到，一样算有福。', 'san', 'good'] :
      ['照不到', '宫里没有，三方对照也没有。田宅、财帛再没有吉星，就只作平常命看。', 'yong', ''];
  }

  function P(c, d) { return '<path class="' + c + '" d="' + d + '"/>'; }
  var HORSE = P('yuan', 'M17 10L13 42H6L8 10M-17 8L-13 42H-20L-27 14') + P('', 'M-44 -22C-30 -32 -6 -26 14 -28C24 -36 32 -52 42 -62L45 -71L51 -62C58 -56 64 -48 70 -41C73 -34 68 -29 62 -31C56 -33 52 -37 48 -39C45 -30 41 -18 37 -8C35 0 32 4 30 8L33 42H25L20 12C6 14 -12 12 -22 8L-31 22L-27 42H-35L-41 22C-47 10 -52 -8 -44 -22Z') + P('xian', 'M-46 -18C-64 -16 -64 8 -59 24M40 -58C30 -50 26 -38 16 -30');
  var AN = P('', 'M-21 -25H11V-3H-21Z') + P('', 'M-28 -37C-20 -27 8 -26 15 -39L17 -36C17 -28 14 -23 10 -21H-20C-26 -23 -29 -30 -28 -37ZM-5 -3V5M-10 14V9a5 5 0 0 1 10 0V14Z');
  var REN = P('', 'M-10 -32C-16 -48 -12 -62 -3 -64C6 -62 9 -48 4 -34M2 -52L24 -40M-3 -34C2 -24 6 -14 4 4L10 6') + '<circle cx="-3" cy="-74" r="9"/>';
  function tool(k, x, y, body, lab, w, c) { return '<g class="tl ' + (c || '') + '" data-k="' + k + '" role="button" tabindex="0" aria-label="' + lab + '"><rect class="hit" x="' + (x - w / 2) + '" y="' + (y - 21) + '" width="' + w + '" height="42"/><g class="tuo"><g class="dou"><g transform="translate(' + x + ' ' + y + ')">' + body + '</g></g></g></g>'; }
  function lan(b) { var o = ''; for (var x = -110; x <= 110; x += 27.5) o += 'M' + x + ' 0V-46'; return P('', b ? 'M-124 -36H124M-124 -16H124' + o : ''); }
  function tu(n) {
    if (n < 2) return P('ping', 'M0 186H360') + (n ? P('lu', 'M0 200H360') +
      '<g class="ting">' + P('', 'M262 186V112M330 186V112M248 112L296 82L344 112ZM254 186H338') + '<circle cx="296" cy="140" r="9"/>' + P('', 'M296 149C284 152 282 166 282 186H310C310 166 308 152 296 149M286 160L268 152M306 160L322 152') + '</g>' + P('shan', 'M196 186L246 118L274 150L304 96L360 186') + P('ri', 'M318 62a16 16 0 1 0 .1 0') +
      '<g class="lang">' + [150, 170, 190].map(function (y, i) { return P('', 'M-40 ' + y + 'q15 -14 30 0t30 0t30 0t30 0t30 0t30 0t30 0t30 0t30 0t30 0t30 0t30 0t30 0t30 0'); }).join('') + '</g>' : '<g class="lan hou" transform="translate(180 184)">' + P('', 'M-112 -52H112M-112 0V-62M-56 -52V-62M0 -52V-62M56 -52V-62M112 0V-62') + '</g>') +
      '<g class="ma"><g class="in">' + HORSE + '<g class="an">' + AN + '</g><g class="ren">' + REN + '</g></g></g>' +
      (n ? KE.map(function (k, i) { return tool(k, 90 + i * 90, 240, '<g class="xq"><rect x="-25" y="-14" width="50" height="28" rx="5"/><text>' + k + '</text></g>', k, 60); }).join('') :
      '<g class="lan qian" transform="translate(180 194)">' + lan(1) + '</g><text class="zi m" x="52" y="30">马在申</text>' +
      tool('an', 110, 240, '<g transform="translate(-14 16) scale(.9)">' + AN + '</g><text class="nm" x="36">鞍 未</text>', '鞍，在未宫', 100, 'wu') + tool('lan', 236, 240, '<path d="M-38 -10H8M-38 4H8M-32 -16V14M-15 -16V14M2 -16V14"/><text class="nm" x="40">栏 酉</text>', '栏，在酉宫', 110, 'wu'));
    return '<g class="lian"></g><g class="rq" role="button" tabindex="0" aria-label="日生夜生"><rect class="hit" x="276" y="4" width="84" height="76"/><circle class="o" cx="318" cy="30" r="15"/><path class="ya" d="M326 16a16 16 0 1 0 6 20a13 13 0 0 1 -6 -20Z"/><text x="318" y="62"></text></g>' +
      XING.split('').map(function (k, i) { var u = i < 6, x = u ? 35 + i * 58 : 64 + (i - 6) * 58; return tool(k, x, u ? 206 : 249, '<g class="gt-node wx-' + X.wuxing(k) + '"><circle r="16"/><text>' + k + '</text></g>', k, 56); }).join('');
  }
  var MO = { w: 42, h: 62, f: 0, c: 18, e: 1, g: 0, b: 0, s: 1, y: '#DCCDC4' };
  function mian(x, ye) { var o = Object.assign({}, MO, LIAN[x][ye && LIAN[x][2] ? 2 : 1]); o.f = o.f || o.w * .92; return o; }
  function rgb(h) { return [1, 3, 5].map(function (i) { return parseInt(h.slice(i, i + 2), 16); }); }
  function hua(p) {   // 一张脸，眼在 0，额到 -h*.62，颏到 h
    var f = function (n) { return n.toFixed(1); }, t = -p.h * .78, d = p.h * .78, ex = p.w * .44, e = p.e, L = p.y[0] * .3 + p.y[1] * .6 + p.y[2] * .1 > 130 ? '#2A2230' : '#F2ECF2';
    var half = function (m) { return 'C' + f(m * p.f * .8) + ' ' + f(t) + ' ' + f(m * p.f) + ' ' + f(t * .72) + ' ' + f(m * p.f) + ' ' + f(t * .42); };
    var face = 'M0 ' + f(t) + half(1) + 'C' + f(p.w * 1.04) + ' ' + f(d * .1) + ' ' + f(p.w) + ' ' + f(d * .4) + ' ' + f(p.w * .86) + ' ' + f(d * .6) + 'C' + f(p.w * .7) + ' ' + f(d * .85) + ' ' + f(p.c) + ' ' + f(d) + ' 0 ' + f(d) + 'C' + f(-p.c) + ' ' + f(d) + ' ' + f(-p.w * .7) + ' ' + f(d * .85) + ' ' + f(-p.w * .86) + ' ' + f(d * .6) + 'C' + f(-p.w) + ' ' + f(d * .4) + ' ' + f(-p.w * 1.04) + ' ' + f(d * .1) + ' ' + f(-p.f) + ' ' + f(t * .42) + 'C' + f(-p.f) + ' ' + f(t * .72) + ' ' + f(-p.f * .8) + ' ' + f(t) + ' 0 ' + f(t) + 'Z';
    var yan = [-1, 1].map(function (m) { var a = 9 * e, b = 4.4 * e * e; return 'M' + f(m * ex - a) + ' 0Q' + f(m * ex) + ' ' + f(-b * 1.5) + ' ' + f(m * ex + a) + ' 0Q' + f(m * ex) + ' ' + f(b * 1.1) + ' ' + f(m * ex - a) + ' 0Z'; }).join('');
    var mei = [-1, 1].map(function (m) { return 'M' + f(m * (ex - 10)) + ' ' + f(-11 - 3 * e) + 'Q' + f(m * ex) + ' ' + f(-17 - 3 * e) + ' ' + f(m * (ex + 11)) + ' ' + f(-11 - 3 * e); }).join('');
    var xu = ''; for (var i = -5; i <= 5; i++) { var q = i / 5; xu += 'M' + f(q * p.w * .62) + ' ' + f(d * (.96 - q * q * .28)) + 'q' + f(q * 5) + ' ' + f(14 * p.b) + ' ' + f(q * 2) + ' ' + f((34 - 14 * q * q) * p.b); }
    return '<g transform="translate(168 92) scale(' + p.s.toFixed(3) + ')" style="--y:rgb(' + p.y.map(Math.round) + ');--l:' + L + '">' +
      P('fa', 'M' + f(-p.f - 2) + ' ' + f(t * .5) + 'C' + f(-p.f) + ' ' + f(t * 1.3) + ' ' + f(p.f) + ' ' + f(t * 1.3) + ' ' + f(p.f + 2) + ' ' + f(t * .5) + 'C' + f(p.f * .6) + ' ' + f(t * .86) + ' ' + f(-p.f * .6) + ' ' + f(t * .86) + ' ' + f(-p.f - 2) + ' ' + f(t * .5) + 'ZM-9 ' + f(t * 1.04) + 'a9 9 0 1 1 18 0') + P('mm', face) + '<g opacity="' + p.g.toFixed(2) + '">' + P('gu', [-1, 1].map(function (m) { return 'M' + f(m * p.f * .5) + ' ' + f(t * .7) + 'q' + f(m * 9) + ' -5 ' + f(m * 14) + ' 6M' + f(m * p.w * .84) + ' ' + f(d * .28) + 'q' + f(-m * 10) + ' 5 ' + f(-m * 12) + ' 17'; }).join('')) + '</g>' +
      P('mei', mei) + P('ya', yan) + [-1, 1].map(function (m) { return '<circle class="tz" cx="' + f(m * ex) + '" r="' + f(2.9 * e) + '"/>'; }).join('') + P('mei', 'M0 2V' + f(d * .32) + 'q-5 3 -6 1M-9 ' + f(d * .6) + 'Q0 ' + f(d * .67) + ' 9 ' + f(d * .6)) + '<g opacity="' + p.b.toFixed(2) + '">' + P('xu', xu) + '</g></g>';
  }

  function init(el, api) {
    var s = [0, '', 0], built = -1, B, last, moved = false, face, raf;
    el.innerHTML = '<div class="t"></div><p class="gt-wen"></p><div class="h"></div><div class="gt-jie" aria-live="polite"></div>';
    var $ = function (q) { return el.querySelector(q); }, $$ = function (q) { return [].slice.call(el.querySelectorAll(q)); };
    function set(k, y) { y = y === undefined ? s[2] : y; if (s[1] !== k || s[2] !== y) { s[1] = k; s[2] = y; draw(); } }
    function once() { moved = true; var e = $('.hint'); if (e) e.classList.remove('hint'); }
    function on(k) { return s[1] === k || (s[0] === 0 && s[1] === 'quan'); }
    function put(k, v) {
      if (s[0] === 0) { var o = k === 'an' ? 'lan' : 'an'; set(v ? on(o) ? 'quan' : k : on(o) ? o : ''); }
      else if (s[0] === 4) set(k); else set(v ? k : '');
    }
    function base(k, x, y) {
      if (on(k) && s[0] === 1) { x += 226 - (90 + KE.indexOf(k) * 90); y -= 214; }
      return 'translate(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px)';
    }
    function bind() {
      $$('.tl').forEach(function (g) {
        var k = g.dataset.k, t = g.querySelector('.tuo'), p0, far;
        function tap() { put(k, !on(k)); }
        api.drag(g, {
          start: function (p) { p0 = p; far = 0; once(); g.classList.add('na'); },
          move: function (p) { var x = p.x - p0.x, y = p.y - p0.y; far = Math.max(far, Math.abs(x) + Math.abs(y)); if (far > 5) t.style.transform = base(k, x, y); },
          end: function (p) { g.classList.remove('na'); t.style.transform = base(k, 0, 0); var up = p.y < (s[0] === 4 ? 180 : 212); if (far <= 5) tap(); else if (up !== on(k)) put(k, up); }
        });
        g.addEventListener('keydown', function (ev) { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); once(); tap(); } });
      });
      var r = $('.rq');
      if (r) { r.addEventListener('click', function () { set(s[1], s[2] ? 0 : 1); }); r.addEventListener('keydown', function (ev) { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); set(s[1], s[2] ? 0 : 1); } }); }
    }
    function build() {
      built = s[0]; B = null; face = null;
      $('.t').innerHTML = api.tabs(TAB.map(function (t) { return t.t; }), s[0], 'data-j');
      $('.gt-wen').textContent = TAB[s[0]].w;
      if (s[0] === 2 || s[0] === 3) {
        var g = s[0] === 2, k = g ? '金' : '吉', st = {}; st[k] = s[1];
        $('.h').innerHTML = '<div class="p"></div>';
        B = api.pan($('.p'), { stars: st, ming: g ? '申' : '寅', ren: true, drag: [k], hint: k, look: { 吉: { star: true, wx: '木' } }, onChange: function (v) { s[1] = v.at[k]; draw(); } });
        B.g.innerHTML = '<g class="wu">' + P('', g ? 'M-24 12C-26 -8 -18 -14 -10 -14C-10 -30 12 -32 14 -14C22 -12 26 -4 24 12ZM-24 4C-36 -2 -46 0 -48 6C-44 12 -34 12 -24 10M24 4C36 -2 46 0 48 6C44 12 34 12 24 10M-26 12H26V18H-26Z' : 'M-3 -32H5L4 -24C16 -20 16 -6 8 -2C26 4 26 34 0 34C-26 34 -26 4 -8 -2C-16 -6 -16 -20 -3 -24ZM-9 -2C-4 2 4 2 9 -2M4 -32C10 -38 16 -36 18 -30') + '</g>';
        return;
      }
      $('.h').innerHTML = '<svg viewBox="0 0 360 270" role="group" aria-label="' + TAB[s[0]].t + '">' + tu(s[0]) + '</svg>'; bind();
    }
    function bian(to) {   // 脸慢慢变过去
      to = Object.assign({}, to, { y: rgb(to.y) });
      cancelAnimationFrame(raf);
      var a = face, g = $('.lian'), t0 = 0;
      if (!a || matchMedia('(prefers-reduced-motion: reduce)').matches) { face = to; g.innerHTML = hua(to); return; }
      raf = requestAnimationFrame(function f(t) {
        t0 = t0 || t; var u = Math.min(1, (t - t0) / 380), e = 1 - Math.pow(1 - u, 3), p = {};
        Object.keys(to).forEach(function (k) { p[k] = k === 'y' ? to.y.map(function (v, i) { return a.y[i] + (v - a.y[i]) * e; }) : a[k] + (to[k] - a[k]) * e; });
        face = p; if (built === 4) g.innerHTML = hua(p);
        if (u < 1) raf = requestAnimationFrame(f);
      });
    }
    function draw() {
      if (built !== s[0]) build();
      var k = s[1], R, m = {};
      if (B) {
        var g = s[0] === 2, c = g ? GUAN : FU, n = g ? '金' : '吉';
        R = (g ? guan : fu)(k); m[c] = g ? R[3] : R[3] || 'on';
        if (k !== c) m[k] = R[3] === 'bad' ? 'bad1' : g || !R[3] ? 'on' : 'good1';
        var zai = g ? R[3] === 'bad' : R[3] === 'good';
        B.mark(m).lines(zai && k !== c ? [{ a: n, b: c, kind: g ? 'ke' : 'gong', bend: 0 }] : []);
        B.g.firstChild.setAttribute('class', 'wu ' + (g ? zai ? 'bad' : '' : zai ? 'good' : ''));
      } else {
        if (s[0] === 4) {
          var L = LIAN[k], ye = s[2] && L[2]; R = [Array.isArray(L[3]) ? L[3][s[2] ? 1 : 0] : L[3], L[4] + (s[2] && !L[2] ? '夜生有没有变，书里没说。' : ''), k, ''];
          bian(mian(k, s[2])); $('.rq text').textContent = s[2] ? '夜生' : '日生';
        } else R = (s[0] ? LU : ZHUANG)[k];
        $('.h svg').setAttribute('class', 's' + s[0] + ' ' + (s[0] === 0 ? (on('an') ? 'an1 ' : '') + (on('lan') ? 'lan1' : '') : s[0] === 1 ? 'an1 k' + KE.indexOf(k) : s[2] ? 'ye1' : '') + (moved ? '' : ' hint'));
        $$('.tl').forEach(function (t) { var o = on(t.dataset.k); t.classList.toggle('yong', o); t.setAttribute('aria-pressed', o); t.querySelector('.tuo').style.transform = base(t.dataset.k, 0, 0); });
      }
      $('.gt-jie').innerHTML = '<b class="' + R[3] + '">' + R[0] + '</b><p>' + R[1] + '</p>';
      if (R[2] !== last) { last = R[2]; api.light([R[2]]); }
    }
    el.addEventListener('click', function (ev) { var t = ev.target.closest('[data-j]'); if (t) go([+t.dataset.j, TAB[t.dataset.j].k, 0]); });
    function go(v) { var same = built === v[0]; s = [v[0], v[1], v[2] || 0]; if (same && B) B.hint().set({ at: s[0] === 2 ? { 金: s[1] } : { 吉: s[1] } }); draw(); }
    draw();
    return { go: go };
  }

  function test(ok, text) {
    ok(X.renGong('申', '官禄') === GUAN && X.renGong('寅', '福德') === FU && G.GONG[GUAN] === '木' && G.rel('金', '木') === '克', '官禄福德宫位');
    ok(X.jia(MA).join('') === '未酉', '鞍未栏酉在申两旁');
    ok(G.ZHI.split('').filter(function (z) { return guan(z)[3] === 'bad'; }).join('') === '寅卯巳未申亥', '官鬼六宫');
    ok(G.ZHI.split('').filter(function (z) { return fu(z)[3]; }).join('') === '子辰申戌', '福德四处');
    Object.keys(ju).forEach(function (k) { var g = ju[k].go, a = [ZHUANG, LU][g[0]] ? [ZHUANG, LU][g[0]][g[1]][2] : g[0] === 2 ? guan(g[1])[2] : g[0] === 3 ? fu(g[1])[2] : g[1]; ok(a === k, k + ' 去处'); });
    XING.split('').forEach(function (x) { var L = LIAN[x], yes = /夜/.test(L[0]); ok(L && !!L[2] === yes, x + ' 日夜'); });
  }
  G.def('046', { zhi: '要远行，光有马星不够，鞍和栏都得配齐。', ju: ju, init: init, test: test });
})();
