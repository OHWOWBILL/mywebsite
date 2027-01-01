/* 016 宫度倒限 · 一宿两宫
   题一：一张席子铺过两宫的界，限走过界，头上扑下来的星就换了。题二：二十八宿按主星排成七列，点一颗星看谁怕。题三：两团火都要压住。
   s = { tab, a, b }：题一 a 宿、b 0 前宫 1 后宫；题二 a 敌星或 '宿宫'；题三 a 放下的星。 */
(function () {
  'use strict';
  var G = window.GJT;
  var DI = ['木气', '金', '土计', '火罗', '水孛'], LIE = ['木', '金', '土', '日', '月', '火', '水'];
  var XIU = { 木: '角斗奎井', 金: '亢牛娄鬼', 土: '氐女胃柳', 日: '房虚昴星', 月: '心危毕张', 火: '尾室觜翼', 水: '箕壁参轸' };
  function gw(g) { return G.GONG[g]; }
  function wx(k) { return { 日: '火', 月: '水' }[k[0]] || k[0]; }
  /* 宿宫：怕谁（2 直说，1 有条件或祸轻）、原句、说明 */
  var D = {
    危子: [{ 土计: 2 }, '子宫危月，土计为嫌'], 虚子: [{ 木气: 2 }, '虚女土度，木气真凶', '虚是日度，坐在子宫土垣，书里跟女土一起说，都怕木气。'], 女子: [{ 木气: 2 }, '虚女土度，木气真凶'],
    斗丑: [{ 金: 2 }, '丑宫斗木金亦为忧'], 牛丑: [{ 木气: 2 }, '牛金从土，独气为害', '牛是金度，坐丑宫土垣就从了土，所以怕的是气。'],
    箕寅: [{}, '寅宫箕水，水木两取', '书里没点名怕谁，只说上当火令时水弱必伤，逢春冬又不为殃。'],
    尾寅: [{ 金: 2, 水孛: 1 }, '寅宫属木，最怕秋金，水孛祸轻', '尾是火度，坐在寅宫木垣，就替木挡金。秋天的金最怕，水孛祸轻。'],
    尾卯: [{ 火罗: 2, 水孛: 2 }, '卯宫尾初，罗水必死', '过了界进卯宫火垣，不提金了，改怕罗和水。'],
    心卯: [{ 土计: 2 }, '心月忌土'], 房卯: [{ 水孛: 2 }, '房从火度，忌水孛月', '房是日度，坐卯宫火垣，从了火，所以忌水孛。'],
    氐卯: [{}, '氐土火垣，木弱不克', '氐是土度，照理怕木。可卯宫是火垣，木到这里力弱，克不动它。'],
    氐辰: [{ 木气: 2 }, '辰宫氐度，木气必伤', '过了界进辰宫，没有火垣护着，木气就伤得到它。'],
    亢辰: [{ 火罗: 1 }, '亢金坚实，不忌火罗，怕逢夏令', '亢金坚实，平时不忌火罗，只怕夏令。'], 角辰: [{ 火罗: 2, 金: 2 }, '角木焦枯，专嫌罗火，金亦为忧'],
    轸辰: [{ 土计: 2, 木气: 2 }, '土计能伤气星，又能夺泄辰宫之轸', '土计伤它，气星泄它。书里把气星的话只系在辰宫这一边。'], 轸巳: [{ 土计: 1 }, '翼火水垣，冬嫌土计', '书里轸、翼连着说，冬天嫌土计。'], 翼巳: [{ 土计: 1 }, '翼火水垣，冬嫌土计', '翼是火度，坐巳宫水垣，冬天嫌土计。'],
    张巳: [{ 土计: 2 }, '张宿亦愁，见土为殃', '张是月度，在巳宫愁的是土。'], 张午: [{ 木气: 2, 土计: 2 }, '午宫张月，木气土计皆凶', '过了界进午宫，又添一个木气。午宫张度没有太阳可说，所以也怕木气。'],
    星午: [{ 木气: 2, 火罗: 2 }, '星日太阳，却忌木罗'], 柳午: [{ 木气: 2 }, '柳怕木气', '柳是土度，在午宫怕木气来克。'], 柳未: [{ 土计: 2 }, '未柳兼月，惟忌土计', '过了界进未宫，那是月的宫，要兼着月看，就只忌土计。'],
    鬼未: [{ 土计: 2, 火罗: 2 }, '鬼金正者，忧计忧罗'], 井未: [{ 土计: 2, 金: 2 }, '井木两宫惧计土，又怕金旺'], 参申: [{ 水孛: 2, 土计: 2 }, '申宫参嫌奴孛，见土亦忧', '参是水度，孛是自家的余奴，坐上来反伤主。'], 觜申: [{ 土计: 2, 木气: 2 }, '觜忌计气为灾'],
    毕酉: [{ 土计: 2, 木气: 2 }, '毕在申酉，最怕计气土'], 胃酉: [{ 木气: 2 }, '胃土见木为凶'], 昴酉: [{}, '酉垣邱口', '这一句字有讹脱，昴度怕谁看不出来。照录，不补。'],
    娄戌: [{ 水孛: 2, 火罗: 1 }, '戌宫娄金，火殿又忌水孛', '娄是金度，坐戌宫火殿，也跟着忌水孛。夏令再嫌罗。'], 奎戌: [{ 金: 2, 木气: 2 }, '奎中金气，皆是凶神'],
    壁亥: [{ 土计: 2, 水孛: 2 }, '亥壁忌土，又怕奴孛'], 室亥: [{ 金: 2, 火罗: 2 }, '室火木匣，金罗并凶', '室是火度，坐亥宫木垣，连金也怕上了。']
  };
  var JIE = { 氐: '卯辰', 柳: '午未', 尾: '寅卯', 张: '巳午' };
  var ZS = {   // 题二：点一颗敌星看出来的事
    木气: ['土度怕它，氐却有半边不怕', '氐在卯宫那半边，靠火垣护着，木弱不克。牛是金度，坐丑宫从了土，反倒怕气。'],
    金: ['不只木度怕它', '角斗奎井四个木度全怕。尾、室是火度，坐在寅、亥两个木宫里，也跟着怕。'],
    土计: ['月度全怕，未宫全怕', '心危毕张是月度。未宫是月的宫，里面的井、鬼、柳也都忌它。'],
    火罗: ['金度怕它，木也怕焚', '亢、娄只在夏令怕。角木焦枯，专嫌罗火。'],
    水孛: ['坐火宫的都怕它', '房、尾在卯，娄在戌，都是火宫。参、壁是水度，怕的是自家的余奴孛。']
  };
  var ju = {
    nan0: { at: '016-005', q: '如立命辰金为主，火罗为难', go: [2, '', 0] }, nan1: { at: '016-005', q: '如或火被水克，罗难无制，不可断寿', go: [2, '水', 0] },
    nan2: { at: '016-005', q: '必二难俱受制，方可断之', go: [2, '孛', 0] }, nan3: { at: '016-005', q: '纵使限到难度，亦不为害', go: [2, '水孛', 0] }
  };
  Object.keys(D).forEach(function (k) {
    if (k === '女子' || k === '翼巳') return;   // 与虚、轸同一句
    ju[k] = { at: '016-001', q: D[k][1], go: JIE[k[0]] ? [0, k[0], JIE[k[0]].indexOf(k[1])] : [1, k, 0] };
  });
  function jk(k) { return k === '女子' ? '虚子' : k === '翼巳' ? '轸巳' : k; }
  function pa(k) { if (k === '氐卯') return '不怕木'; var d = D[k][0], a = Object.keys(d); return a.length ? a.map(function (x) { return (d[x] === 1 ? '稍忌' : '怕') + x; }).join('，') : '没有点名怕谁'; }
  var T = [
    { t: '一宿两宫', w: '一宿铺在两宫中间。拖着「限」走过界，看头上扑下来的星怎么换。' },
    { t: '谁怕它', w: '点下面一颗星，看二十八宿里哪些变红。也可以点一宿看它怕谁。' },
    { t: '两难都要制', w: '命在辰宫属金，火和罗是两个难星。把水、孛拖上去压火。' }
  ];
  function duan(s) {
    if (s.tab === 0) { var k = s.a + JIE[s.a][s.b]; return { b: k[1] + '宫' + s.a + '，' + (Object.keys(D[k][0]).length ? pa(k) : '不怕木'), s: D[k][2], j: [k], c: Object.keys(D[k][0]).length ? 'bad' : 'good', di: D[k][0] }; }
    if (s.tab === 1) {
      if (DI.indexOf(s.a) >= 0) return { b: ZS[s.a][0], s: ZS[s.a][1], j: [{ 木气: '氐卯', 金: '室亥', 土计: '柳未', 火罗: '角辰', 水孛: '娄戌' }[s.a]], c: '', di: {} };
      var z = s.a[0], g = s.a[1], c = LIE.filter(function (l) { return XIU[l].indexOf(z) >= 0; })[0];
      return { b: g + '宫' + z + '，' + pa(s.a), s: D[s.a][2] || z + '是' + c + '度，坐' + g + '宫' + (/[日月]/.test(gw(g)) ? '' : gw(g) + '垣') + '。', j: [jk(s.a)], c: '', di: D[s.a][0] };
    }
    return s.a.length === 2 ? { b: '两难俱制，限到也不怕', s: '水压住火，孛压住罗。难星都没了力，限走到难度上也不为害。', j: ['nan3'], c: 'good' } :
      s.a ? { b: '还剩一个' + (s.a === '水' ? '罗' : '火'), s: '只压住一个不算。两个难星，漏掉哪个都不能下断。', j: [s.a === '水' ? 'nan1' : 'nan2'], c: 'bad' } :
      { b: '两个难星都在', s: '火和罗都克金，限走到它们的度上就险。', j: ['nan0'], c: 'bad' };
  }

  var YAN = 'M0 0C-22 -4 -20 -24 -8 -36C-9 -27 -3 -25 -2 -31C-1 -42 6 -46 4 -56C16 -42 24 -26 20 -12C18 -4 10 0 0 0Z';
  function kou(k, x, y, cls) { return '<g class="gd-di gt-node wx-' + wx(k) + ' ' + (cls || '') + '" data-k="' + k + '"' + (x === null ? '' : ' transform="translate(' + x + ' ' + y + ')"') + '><rect class="hit" x="-30" y="-24" width="60" height="48"/><circle r="19"/><text' + (k.length > 1 ? ' class="er"' : '') + '>' + k + '</text></g>'; }
  function init(el, api) {
    var s = { tab: 0, a: '氐', b: 0 }, last = '';
    el.innerHTML = '<div class="gd-tabs"></div><p class="gt-wen"></p><svg class="hint" viewBox="0 0 360 260" role="group" aria-label="宫与度">' + api.DEFS + '<g class="gd-jing"></g></svg><div class="gt-jie" aria-live="polite"></div>';
    var $ = function (q) { return el.querySelector(q); }, $$ = function (q) { return [].slice.call(el.querySelectorAll(q)); }, svg = $('svg');
    function mv(g, x, y) { g.style.transform = 'translate(' + x + 'px,' + y + 'px)'; }
    function zhuOf(x) { return LIE.filter(function (l) { return XIU[l].indexOf(x) >= 0; })[0]; }

    function build() {
      var h = '', g;
      $('.gd-tabs').innerHTML = api.tabs(T.map(function (x) { return x.t; }), s.tab, 'data-j');
      $('.gt-wen').textContent = T[s.tab].w; svg.setAttribute('data-t', s.tab);
      if (s.tab === 0) {
        g = JIE[s.a];
        h = '<clipPath id="gd-c"><rect width="360" height="206" rx="8"/></clipPath><g clip-path="url(#gd-c)">' + [0, 1].map(function (i) { return '<rect class="gd-gong wx-' + wx(gw(g[i])) + '" x="' + i * 180 + '" width="180" height="206"/>'; }).join('') + '</g><path class="gd-jie" d="M180 0V206"/>' +
          DI.map(function (k, i) { return '<path class="gd-xian" data-l="' + k + '" d="M' + (52 + i * 64) + ' 0V16"/>'; }).join('') +
          '<path class="gd-xi" d="M52 140H308L324 162H36Z"/><path class="gd-xi2" d="M62 145H298M50 156H310"/><path class="gd-jian" marker-end="url(#gt-ke)"/><path class="gd-jian" marker-end="url(#gt-ke)"/>' +
          [0, 1].map(function (i) { return '<text class="gong" x="' + (90 + i * 180) + '" y="186">' + g[i] + '宫<tspan class="wx-' + wx(gw(g[i])) + '" dx="6">' + (/[日月]/.test(gw(g[i])) ? gw(g[i]) + '的宫' : '属' + gw(g[i])) + '</tspan></text>'; }).join('') +
          DI.map(function (k) { return kou(k, null, 0, 'diao'); }).join('') +
          '<g class="gd-ren" role="slider" tabindex="0" aria-label="限" aria-valuemin="0" aria-valuemax="1"><rect class="hit" x="-30" y="-40" width="60" height="62"/><g class="gd-dou"><path d="M0 -26V-18M-8 -18H8M-8 12H8M-8 -18C-20 -11 -20 5 -8 12M8 -18C20 -11 20 5 8 12"/><text y="-3">限</text></g></g>' +
          '<text class="tou" x="46" y="234">换一宿</text>' + Object.keys(JIE).map(function (k, i) { return '<g class="gd-xuan' + (k === s.a ? ' on' : '') + '" data-x="' + k + '" role="button" tabindex="0" aria-pressed="' + (k === s.a) + '"><rect class="hit" x="' + (84 + i * 66) + '" y="212" width="66" height="46"/><text x="' + (117 + i * 66) + '" y="234">' + k + zhuOf(k) + '</text><path d="M' + (99 + i * 66) + ' 251h36"/></g>'; }).join('');
      } else if (s.tab === 1) {
        h = LIE.map(function (l, c) {
          return '<text class="lie wx-' + wx(l) + '" x="' + (27 + c * 51) + '" y="9">' + l + '</text>' + XIU[l].split('').map(function (x, r) {
            var gs = Object.keys(D).filter(function (k) { return k[0] === x; }).map(function (k) { return k[1]; }), w = 48 / gs.length, X0 = 3 + c * 51, Y0 = 21 + r * 46;
            return gs.map(function (q, i) { return '<g class="gd-ge" data-c="' + x + q + '" role="button" tabindex="0" aria-label="' + q + '宫' + x + '"><rect x="' + (X0 + i * w) + '" y="' + Y0 + '" width="' + w + '" height="43"/><text class="g" x="' + (X0 + i * w + w / 2) + '" y="' + (Y0 + 33) + '">' + q + (gs.length > 1 ? '' : '<tspan class="wx-' + wx(gw(q)) + '" dx="2">' + gw(q) + '</tspan>') + '</text></g>'; }).join('') +
              '<text class="x" x="' + (X0 + 24) + '" y="' + (Y0 + 15) + '">' + x + '</text>';
          }).join('');
        }).join('') + DI.map(function (k, i) { return kou(k, 52 + i * 64, 232, 'dian'); }).join('');
      } else {
        h = '<rect class="gd-bg" width="360" height="206" rx="8"/>' + [['火', 92], ['罗', 268]].map(function (f) { return '<g class="gd-huo" data-h="' + f[0] + '"><path class="lu" d="M' + (f[1] - 34) + ' 150H' + (f[1] + 34) + 'L' + (f[1] + 24) + ' 176H' + (f[1] - 24) + 'ZM' + (f[1] - 18) + ' 176L' + (f[1] - 26) + ' 192M' + (f[1] + 18) + ' 176L' + (f[1] + 26) + ' 192"/><g transform="translate(' + f[1] + ' 150) scale(1.9 1.75)"><path class="yan" d="' + YAN + '"/></g><text x="' + f[1] + '" y="163">' + f[0] + '</text></g>'; }).join('') +
          '<path class="gd-jin" d="M150 130C150 104 160 92 180 92S210 104 210 130L216 142H144ZM172 92C172 80 188 80 188 92M180 142V150"/><text class="jinz" x="180" y="120">金</text>' +
          [['水', 130], ['孛', 230]].map(function (k) { return '<g class="gd-shui" data-k="' + k[0] + '" role="button" tabindex="0" aria-label="' + k[0] + '"><rect class="hit" x="-34" y="-26" width="72" height="50"/><g class="gd-dou"><path d="M-20 -8H14C14 8 6 14 -3 14C-12 14 -20 8 -20 -8ZM14 -6L32 -16"/><text x="-3" y="2">' + k[0] + '</text></g></g>'; }).join('');
      }
      $('.gd-jing').innerHTML = h;
      if (s.tab === 0) bindRen(); if (s.tab === 2) $$('.gd-shui').forEach(bindShui);
      last = s.tab + (s.tab ? '' : s.a);
    }
    function draw(rx) {
      if (last !== s.tab + (s.tab ? '' : s.a)) { build(); svg.getBoundingClientRect(); }
      var r = duan(s), n = 0;
      if (s.tab === 0) {
        var x = rx || (s.b ? 250 : 110), J = $$('.gd-jian'), ren = $('.gd-ren');
        mv(ren, x, 138); ren.setAttribute('aria-valuenow', s.b); ren.setAttribute('aria-valuetext', r.b); ren.setAttribute('class', 'gd-ren ' + (r.c === 'bad' ? 'huai' : 'hao') + (rx ? ' tuo' : ''));
        J.forEach(function (j) { j.setAttribute('d', 'M0 0'); j.style.opacity = 0; });
        DI.forEach(function (k, i) {
          var v = r.di[k], X = 52 + i * 64, y = v === 2 ? 74 : v ? 52 : 32, g = $('.gd-di[data-k="' + k + '"]');
          mv(g, X, y); g.setAttribute('class', 'gd-di diao gt-node wx-' + wx(k) + (v === 2 ? ' ha' : v ? ' ban' : ''));
          $('[data-l="' + k + '"]').setAttribute('d', 'M' + X + ' 0V' + (y - 19));
          if (v === 2 && J[n]) { J[n].setAttribute('d', api.arrow(X, y, x, 132, 22, 28).d); J[n].style.opacity = 1; n++; }
        });
      } else if (s.tab === 1) {
        var d = DI.indexOf(s.a) >= 0;
        $$('.gd-ge').forEach(function (g) { var k = g.getAttribute('data-c'), v = d ? D[k][0][s.a] : 0; g.setAttribute('class', 'gd-ge' + (v === 2 ? ' ha' : v ? ' ban' : '') + (k === s.a ? ' at' : '')); });
        $$('.gd-di').forEach(function (g) { var k = g.getAttribute('data-k'), v = d ? k === s.a : r.di[k]; g.classList.toggle('on', !!v); g.setAttribute('role', 'button'); g.setAttribute('tabindex', 0); g.setAttribute('aria-pressed', !!v); });
      } else {
        $$('.gd-huo').forEach(function (g) { g.classList.toggle('mie', s.a.indexOf(g.getAttribute('data-h') === '火' ? '水' : '孛') >= 0); });
        $$('.gd-shui').forEach(function (g) { if (!g.classList.contains('tuo')) { var q = wei(g.getAttribute('data-k')); mv(g, q[0], q[1]); } });
        svg.classList.toggle('an', s.a.length === 2);
      }
      $('.gt-jie').innerHTML = '<b class="' + r.c + '">' + r.b + '</b><p>' + r.s + '</p>';
      if (draw.k !== s.tab + r.j.join()) { draw.k = s.tab + r.j.join(); api.light(r.j); }
    }
    function touch() { svg.classList.remove('hint'); }
    function wei(k) { return s.a.indexOf(k) >= 0 ? [k === '水' ? 92 : 268, 92] : [k === '水' ? 130 : 230, 234]; }
    function bindRen() {
      var g = $('.gd-ren'), d = 0;
      api.drag(g, {
        start: function (p) { touch(); d = (s.b ? 250 : 110) - p.x; },
        move: function (p) { var x = Math.max(70, Math.min(290, p.x + d)); s.b = x > 180 ? 1 : 0; draw(x); },
        end: function () { draw(); }
      });
      g.addEventListener('keydown', function (ev) { var k = { ArrowLeft: 0, ArrowRight: 1, Enter: 1 - s.b }[ev.key]; if (k !== undefined) { ev.preventDefault(); touch(); s.b = k; draw(); } });
    }
    function bindShui(g) {
      var k = g.getAttribute('data-k'), q, p0, far;
      function put(on) { var h = s.a.split('').filter(function (c) { return c !== k; }); if (on) h.push(k); s.a = (h.indexOf('水') >= 0 ? '水' : '') + (h.indexOf('孛') >= 0 ? '孛' : ''); }
      api.drag(g, {
        start: function (p) { touch(); q = wei(k); p0 = p; far = 0; g.classList.add('tuo'); },
        move: function (p) { var x = Math.max(24, Math.min(330, q[0] + p.x - p0.x)), y = Math.max(20, Math.min(240, q[1] + p.y - p0.y)); far = Math.max(far, Math.hypot(p.x - p0.x, p.y - p0.y)); if (far < 5) return; mv(g, x, y); var on = y < 190; if (on !== (s.a.indexOf(k) >= 0)) { put(on); draw(); } },
        end: function () { g.classList.remove('tuo'); if (far < 5) put(s.a.indexOf(k) < 0); draw(); }
      });
      g.addEventListener('keydown', function (ev) { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); touch(); put(s.a.indexOf(k) < 0); draw(); } });
    }
    function pick(ev) {
      var x = ev.target.closest('[data-x]'), c = ev.target.closest('.gd-ge'), d = ev.target.closest('.dian');
      if (x) { s.a = x.getAttribute('data-x'); s.b = 0; } else if (c) s.a = c.getAttribute('data-c'); else if (d) s.a = d.getAttribute('data-k'); else return;
      touch(); draw();
    }
    svg.addEventListener('click', pick);
    svg.addEventListener('keydown', function (ev) { if ((ev.key === 'Enter' || ev.key === ' ') && ev.target.closest('[data-x], .gd-ge, .dian')) { ev.preventDefault(); pick(ev); } });
    $('.gd-tabs').addEventListener('click', function (ev) { var b = ev.target.closest('[data-j]'); if (!b) return; var n = +b.getAttribute('data-j'); svg.classList.add('hint'); go([n, ['氐', '金', ''][n], 0]); $('[data-j="' + n + '"]').focus({ preventScroll: true }); });
    function go(v) { s = { tab: v[0], a: v[1], b: v[2] }; svg.classList.remove('an'); draw(); }
    draw();
    return { go: go };
  }
  function test(ok, text) {
    Object.keys(ju).forEach(function (k) { var g = ju[k].go; ok(duan({ tab: g[0], a: g[1], b: g[2] }).j.indexOf(k) >= 0, k + ' 去了不亮'); });
    var all = LIE.map(function (l) { return XIU[l]; }).join('');
    ok(all.length === 28 && all.split('').every(function (x) { return Object.keys(D).some(function (k) { return k[0] === x; }); }), '二十八宿俱全');
    Object.keys(D).forEach(function (k) { ok(text['016-001'].indexOf(D[k][1]) >= 0 && ju[jk(k)], k + ' 引文'); ok(duan({ tab: 1, a: k }).j.length === 1, k); });
    function pas(d) { return Object.keys(D).filter(function (k) { return D[k][0][d]; }); }
    ok(XIU.木.split('').every(function (x) { return pas('金').some(function (k) { return k[0] === x; }); }) && pas('金').every(function (k) { return XIU.木.indexOf(k[0]) >= 0 || gw(k[1]) === '木'; }), '怕金的，非木度即木宫');
    ok(XIU.月.split('').every(function (x) { return pas('土计').some(function (k) { return k[0] === x; }); }) && ['井未', '鬼未', '柳未'].every(function (k) { return D[k][0].土计; }), '月度与未宫忌土计');
    ok(pas('水孛').every(function (k) { return gw(k[1]) === '火' || XIU.水.indexOf(k[0]) >= 0 || k === '尾寅'; }), '忌水孛的，非火宫即水度');
  }
  G.def('016', { zhi: '同一宿换一个宫，怕的星就变。度和宫要一起看。', ju: ju, init: init, test: test });
})();
