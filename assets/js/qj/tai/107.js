/* 107 玄机赋／相心赋／络绎赋 · 十神是十种脾气：把一颗星放进人身上，人就换了样子
   主线取相心赋。一 六种脾气；二 七煞对弱对强两样；三 枭做事一件比一件短；四 劫刃戴着笑脸的面具。
   s：{ x 哪颗当权 } | { w ''弱强 } | { i 做到第几件 } | { m 面具 1 戴 0 揭 } */
(function () {
  'use strict';
  var A = '107-004';
  var ju = {
    guan: { at: A, q: '性优游而仁慈宽大，怀豁达而和畅声音', go: [0, { x: '官' }] },
    yin:  { at: A, q: '印绶主多智慧，丰身自在心慈', go: [0, { x: '印' }] },
    shi:  { at: A, q: '食神善能饮食，体厚而好讴歌', go: [0, { x: '食' }] },
    sha:  { at: A, q: '性情如虎，急躁如风', go: [0, { x: '煞' }] },
    cai:  { at: A, q: '偏正财露，轻财好义', go: [0, { x: '财' }] },
    shang: { at: A, q: '伤官伤尽，多艺多能。使心机而傲物气高', go: [0, { x: '伤' }] },
    fu:   { at: A, q: '爱轩昂而扶弱欺强', go: [1, { w: '弱' }] },
    zheng: { at: A, q: '喜酒色而偏争好斗', go: [1, { w: '' }] },
    xiao: { at: A, q: '枭印当权，使心机而始勤终怠', go: [2, { i: 0 }] },
    cheng: { at: A, q: '好学艺而学多少成', go: [2, { i: 3 }] },
    wai:  { at: A, q: '外象谦和尚义', go: [3, { m: 1 }] },
    nei:  { at: A, q: '内心狠毒无知', go: [3, { m: 0 }] }
  };
  function P(c, d) { return '<path class="' + c + '" d="' + d + '"/>'; }
  function X(c, x, y, t) { return '<text class="' + c + '" x="' + x + '" y="' + y + '">' + t + '</text>'; }
  function G(x, y, g, c, k) { return '<g transform="translate(' + x + ' ' + y + ')' + (k ? ' scale(' + k + ')' : '') + '"><g class="' + (c || '') + '">' + g + '</g></g>'; }
  /* 骨架：小题、问句、一幅 svg、结果。每题 { t, w, s 起局, tu() 画, on(K) 接手, draw(K) 换样, duan(s) 断 } */
  function tai(ti, H) {
    return function (el, api) {
      var n = 0, built = -1, K = { s: Object.assign({}, ti[0].s), api: api };
      el.innerHTML = '<div class="t"></div><p class="gt-wen"></p><div class="gt-stage"><svg viewBox="0 0 360 ' + H + '" role="group"></svg></div><div class="gt-jie" aria-live="polite"></div>';
      var $ = K.$ = function (q) { return el.querySelector(q); }, svg = K.svg = $('svg');
      K.$$ = function (q) { return [].slice.call(el.querySelectorAll(q)); };
      K.set = function (o) { svg.classList.remove('hint'); if (Object.keys(o).some(function (k) { return K.s[k] !== o[k]; })) { Object.assign(K.s, o); draw(); } };
      function key(g, f) {
        g.setAttribute('role', 'button'); g.setAttribute('tabindex', 0);
        g.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); f(); } });
      }
      /* 可拖可点：内层 .m 跟手，放手叫 drop(落点, 位移)，没动算点 tap() */
      K.tuo = function (g, drop, tap) {
        var m = g.querySelector('.m') || g, p0, far;
        api.drag(g, {
          start: function (p) { p0 = p; far = 0; g.classList.add('na'); svg.classList.remove('hint'); },
          move: function (p) { var x = p.x - p0.x, y = p.y - p0.y; far = Math.max(far, Math.abs(x) + Math.abs(y)); if (drop) m.setAttribute('transform', 'translate(' + x.toFixed(1) + ' ' + y.toFixed(1) + ')'); },
          end: function (p, e) {
            g.classList.remove('na'); if (drop) m.removeAttribute('transform');
            if (e.type === 'pointercancel') return;
            if (far < 7) { if (tap) tap(); } else if (drop) drop(p, far);
          }
        });
        if (tap) key(g, tap);
      };
      /* 沿一串停处拖：at 是 [[x,y]…]，走到哪停处 set(第几) 就叫哪 */
      K.gui = function (g, at, get, set) {
        var p0, o, far;
        function zuo(x, y) { g.style.transform = 'translate(' + x + 'px,' + y + 'px)'; }
        K.seat = function () { if (!g.classList.contains('na')) zuo(at[get()][0], at[get()][1]); };
        function next() { set((get() + 1) % at.length); K.seat(); }
        api.drag(g, {
          start: function (p) { p0 = p; o = at[get()]; far = 0; svg.classList.remove('hint'); },
          move: function (p) {
            far = Math.max(far, Math.abs(p.x - p0.x)); if (far < 5) return;
            g.classList.add('na');
            var x = Math.max(at[0][0], Math.min(at[at.length - 1][0], o[0] + p.x - p0.x)), i = 0, k;
            at.forEach(function (a, j) { if (Math.abs(a[0] - x) < Math.abs(at[i][0] - x)) i = j; });
            k = at[i][0] <= x ? Math.min(i, at.length - 2) : i - 1;
            zuo(x, at[k][1] + (at[k + 1][1] - at[k][1]) * (x - at[k][0]) / (at[k + 1][0] - at[k][0])); set(i);
          },
          end: function () { g.classList.remove('na'); if (far < 5) next(); else K.seat(); }
        });
        key(g, next); K.seat();
      };
      function draw() {
        var T = ti[n], R;
        if (built !== n) {
          built = n; K.seat = null;
          $('.t').innerHTML = api.tabs(ti.map(function (t) { return t.t; }), n, 'data-t');
          svg.setAttribute('class', 'hint'); svg.setAttribute('aria-label', T.t); svg.innerHTML = api.DEFS + T.tu(); T.on(K);
        }
        $('.gt-wen').textContent = T.w;
        T.draw(K); if (K.seat) K.seat(); R = T.duan(K.s);
        $('.gt-jie').innerHTML = '<b class="' + (R.c || '') + '">' + R.b + '</b>' + (R.gu ? '<span class="gt-tong">古说</span>' : '') + '<p>' + R.p + (R.tong ? '<span class="gt-tong">通用</span>' : '') + '</p>';
        api.light(R.j);
      }
      function go(v) { n = v[0]; K.s = Object.assign({}, ti[n].s, v[1]); built = -1; draw(); }
      el.addEventListener('click', function (ev) {
        var t = ev.target.closest('[data-t]');
        if (t) { go([+t.dataset.t]); $('[data-t="' + n + '"]').focus({ preventScroll: true }); }
      });
      draw();
      return { go: function (v) { go(v); svg.classList.remove('hint'); } };
    };
  }
  /* 自核：各题走遍能到的局，都有断、句都在；点原文去得到且点亮本句 */
  function he(ok, ti, ju, all) {
    all.forEach(function (L, i) { L.forEach(function (s) { var R = ti[i].duan(Object.assign({}, ti[i].s, s)); ok(R && R.b && R.p && R.j.length <= 2 && R.j.every(function (k) { return ju[k]; }), i + JSON.stringify(s) + ' 缺断或缺句'); }); });
    Object.keys(ju).forEach(function (k) { var g = ju[k].go; ok(ti[g[0]].duan(Object.assign({}, ti[g[0]].s, g[1])).j.indexOf(k) >= 0, k + ' 去处不点亮本句'); });
  }
  /* 脚底 (0,0)，头在 (0,-104) 上下 */
  function tou(x, y, f, fa) { return '<g transform="translate(' + x + ' ' + y + ')"><circle class="tou" r="18"/>' + P('fa', fa || 'M-18 -3C-18 -25 18 -25 18 -3C9 -12 -9 -12 -18 -3ZM-5 -18a6 7 0 1 1 10 0Z') + P('mian', f) + '</g>'; }
  var HE = 'M-7 0V2M7 0V2M-5 9Q0 13 5 9', BI = 'M-10 0Q-7 3 -4 0M4 0Q7 3 10 0M-4 9Q0 12 4 9', CHANG = 'M-10 0Q-7 -3 -4 0M4 0Q7 -3 10 0M-4 8a4 4 0 1 0 8 0a4 4 0 1 0 -8 0', NU = 'M-11 -5L-3 -1M11 -5L3 -1M-6 2V4M6 2V4M-5 12H5', AO = 'M-10 -2H-4M5 -2H11M-2 8Q3 6 7 8';
  var YI = 'M-13 -84C-28 -78 -34 -40 -36 0H36C34 -40 28 -78 13 -84Z', PANG = 'M-14 -84C-44 -76 -54 -30 -44 0H44C54 -30 44 -76 14 -84Z';
  var SHA = P('pao hong', 'M-2 -84C-30 -74 -44 -40 -58 0H30C36 -30 30 -66 20 -80Z') + tou(14, -98, NU, 'M-18 -3L-24 -16L-14 -14L-16 -28L-5 -18L0 -31L6 -18L17 -26L14 -13L23 -13L18 -3C9 -11 -9 -11 -18 -3Z');
  var QUAN = P('xiu hong', 'M18 -66L58 -72') + '<circle class="quan" cx="64" cy="-73" r="10"/>', DANG = P('xiu hong', 'M18 -68C40 -100 60 -118 92 -116') + '<circle class="quan" cx="96" cy="-115" r="8"/>';
  function bi(x, y) { return '<circle class="bi" cx="' + x + '" cy="' + y + '" r="7"/>' + P('bik', 'M' + (x - 2.5) + ' ' + (y - 2.5) + 'h5v5h-5Z'); }
  var REN = {
    官: P('pao', YI) + P('jin', 'M-10 -83L0 -66L10 -83M0 -66V-50') + tou(0, -102, HE, 'M-20 -4V-18H-11V-30H11V-18H20V-4ZM-20 -15H-48V-8H-20ZM20 -15H48V-8H20Z') + P('xiu', 'M-26 -62C-24 -44 -8 -42 0 -46M26 -62C24 -44 8 -42 0 -46') + P('wx', 'M36 -106q8 8 0 16M48 -112q14 14 0 28M-36 -106q-8 8 0 16M-48 -112q-14 14 0 28'),
    印: P('pao', 'M-14 -84C-36 -76 -40 -44 -42 -28C-66 -22 -68 -2 -56 0H56C68 -2 66 -22 42 -28C40 -44 36 -76 14 -84Z') + P('jin', 'M-10 -83L0 -66L10 -83M-44 -14Q0 -2 44 -14') + tou(0, -102, BI) + P('shu', 'M0 -40C-10 -48 -26 -48 -34 -44V-22C-26 -26 -10 -26 0 -18C10 -26 26 -26 34 -22V-44C26 -48 10 -48 0 -40Z') + P('shuw', 'M0 -40V-18M-28 -38L-8 -36M-28 -31L-8 -29M28 -38L8 -36M28 -31L8 -29'),
    食: P('pao', PANG) + P('jin', 'M-10 -83L0 -70L10 -83M-36 -30Q0 -12 36 -30') + tou(0, -102, CHANG) + P('xiu', 'M-36 -58L-66 -76') + P('wan', 'M-88 -92H-54C-56 -78 -64 -74 -71 -74S-86 -78 -88 -92Z') + P('wx', 'M-80 -98q5 -6 0 -12M-70 -98q5 -6 0 -12M-60 -98q5 -6 0 -12') + P('yue', 'M44 -98V-124L62 -128V-104M44 -98a5 4 0 1 1 -1 -2M62 -104a5 4 0 1 1 -1 -2M78 -84V-106L88 -102M78 -84a5 4 0 1 1 -1 -2'),
    煞: '<g transform="translate(-6 0)">' + SHA + QUAN + P('wx', 'M-92 -78H-54M-104 -56H-62M-96 -30H-66') + '</g>',
    财: P('pao', YI) + P('jin', 'M-10 -83L0 -66L10 -83M0 -66V0') + tou(0, -102, HE) + P('xiu', 'M-26 -64L-58 -88M26 -64L58 -88') + [[-62, -104], [-82, -92], [-92, -66], [-74, -120], [62, -104], [82, -92], [92, -66], [74, -120], [-84, -36], [86, -36]].map(function (a) { return bi(a[0], a[1]); }).join(''),
    伤: P('pao', YI) + P('jin', 'M-10 -83L0 -66L10 -83M0 -66V0') + '<g transform="rotate(-14 0 -100)">' + tou(0, -104, AO) + '</g>' + P('xiu', 'M-26 -64L-46 -44L-26 -30M26 -64L56 -92') + P('bigan', 'M48 -80L72 -116') + P('bitou', 'M70 -113L74 -128L78 -111Z') + P('wx', 'M84 -104C96 -112 92 -92 104 -98C112 -102 108 -86 118 -90')
  };
  var PAI = '官印食财伤煞'.split(''), DU = {
    官: ['宽和', '心量宽，声音也和气，不急着跟人争。', 'guan'], 印: ['稳，肯想', '坐得住，肯读肯想，心也软。', 'yin'], 食: ['会吃会唱', '身子厚实，日子过得有滋味。', 'shi'],
    财: ['手松', '钱留不住，讲义气，也爱听人捧。', 'cai'], 伤: ['有才，也傲', '手上样样会，眼睛就往上抬，看不起人。', 'shang'], 煞: ['急，猛', '说动就动，不肯让人。', 'sha']
  };
  /* 枭的四件事：一件比一件做得少 */
  var LOU = [1, .62, .36, .12], LX = [62, 142, 222, 302];
  function lou(x, k, i) { var h = 104 * k; return '<g class="lou" data-i="' + i + '">' + P('xu', 'M' + (x - 26) + ' 206V102H' + (x + 26) + 'V206') + '<clipPath id="l107' + i + '"><rect x="' + (x - 34) + '" y="' + (206 - h - (k === 1 ? 26 : 0)) + '" width="68" height="' + (h + 30) + '"/></clipPath><g class="shi" clip-path="url(#l107' + i + ')">' + P('mu', 'M' + (x - 26) + ' 206V102H' + (x + 26) + 'V206Z') + P('zhuan', [0, 1, 2, 3, 4, 5, 6, 7].map(function (r) { var y = 206 - 13 * r, d = r % 2 ? 0 : 13; return 'M' + (x - 26) + ' ' + y + 'h52M' + (x - 13 + d) + ' ' + y + 'v-13' + (d ? 'M' + (x - 13) + ' ' + y + 'v-13' : 'M' + (x + 13) + ' ' + y + 'v-13'); }).join('')) + (k === 1 ? P('ding', 'M' + (x - 34) + ' 104L' + x + ' 82L' + (x + 34) + ' 104Z') : '') + '</g></g>'; }
  var ti = [
    { t: '哪颗当权', w: '把下面的字拖到人身上，看他换成什么样的人。', s: { x: '官' },
      tu: function () {
        return P('di', 'M30 184H330') + PAI.map(function (k) { return G(180, 183, REN[k], 'ren r-' + k); }).join('') +
          PAI.map(function (k, i) { var x = 35 + i * 58; return '<g class="pai tuo" data-k="' + k + '" aria-label="' + k + '"><g class="m"><g class="' + (k === '煞' ? 'dou' : '') + '"><rect class="hit" x="' + (x - 29) + '" y="196" width="58" height="56"/><rect class="ka" x="' + (x - 20) + '" y="204" width="40" height="40" rx="5"/><text class="zi" x="' + x + '" y="225">' + k + '</text></g></g></g>'; }).join('');
      },
      on: function (K) { K.$$('.pai').forEach(function (g) { var f = function () { K.set({ x: g.dataset.k }); }; K.tuo(g, function (p) { if (p.y < 190) f(); }, f); }); },
      draw: function (K) { K.$$('.ren').forEach(function (g) { g.classList.toggle('on', g.classList.contains('r-' + K.s.x)); }); K.$$('.pai').forEach(function (g) { g.classList.toggle('on', g.dataset.k === K.s.x); }); },
      duan: function (s) { var d = DU[s.x]; return { b: d[0], p: d[1], j: [d[2]] }; } },
    { t: '煞的两面', w: '把左边的人拖到他面前，先试弱的，再试强的。', s: { w: '' },
      tu: function () {
        return P('di', 'M20 214H340') + G(208, 213, SHA + '<g class="dang">' + DANG + '</g><g class="quans">' + QUAN + '</g><g class="ping">' + P('xiu hong', 'M18 -66L40 -36') + '<circle class="quan" cx="43" cy="-32" r="8"/></g>', 'sharen') +
          '<g class="ke tuo" data-k="弱" aria-label="弱的人"><g class="m"><g class="dou" style="--dx:12px;--dy:0"><rect class="hit" x="-26" y="-92" width="52" height="96"/>' + P('pao', 'M-7 -48C-16 -44 -18 -20 -18 0H18C18 -20 16 -44 7 -48Z') + '<g transform="translate(0 -60) scale(.72)">' + tou(0, 0, 'M-7 0V2M7 0V2M-5 11Q0 7 5 11') + '</g>' + X('ming', 0, 16, '弱') + '</g></g></g>' +
          '<g class="ke tuo" data-k="强" aria-label="强的人"><g class="m"><rect class="hit" x="-34" y="-134" width="68" height="138"/><g class="dao">' + P('pao', PANG) + tou(0, -102, AO) + P('xiu', 'M-40 -56L-52 -34L-34 -24M40 -56L52 -34L34 -24') + '</g>' + X('ming', 0, 16, '强') + '</g></g>';
      },
      on: function (K) { K.$$('.ke').forEach(function (g) { var k = g.dataset.k; K.tuo(g, function (p) { K.set({ w: p.x > 190 ? k : K.s.w === k ? '' : K.s.w }); }, function () { K.set({ w: K.s.w === k ? '' : k }); }); }); },
      draw: function (K) { var w = K.s.w; K.$$('.ke').forEach(function (g) { var k = g.dataset.k; g.style.transform = 'translate(' + (w === k ? k === '弱' ? 300 : 312 : k === '弱' ? 34 : 98) + 'px,213px)'; g.classList.toggle('on', w === k); }); K.$('.sharen').setAttribute('class', 'sharen ' + (w === '弱' ? 'hu' : w === '强' ? 'da' : '')); },
      duan: function (s) { return { '': { b: '好斗', p: '七煞当权，火气先摆在脸上。对谁发，要看来的是谁。', j: ['zheng'] }, 弱: { c: 'good', b: '护着弱的', p: '见人受欺，他伸手挡在前头。', j: ['fu'] }, 强: { c: 'bad', b: '专碰强的', p: '同一股狠劲，来个硬的，他就迎上去。', j: ['fu'] } }[s.w]; } },
    { t: '枭的开头', w: '枭在第一座楼下。拖他往右，一座接一座盖下去。', s: { i: 0 },
      tu: function () { return P('di', 'M14 206H346') + LOU.map(function (k, i) { return lou(LX[i], k, i); }).join('') + '<g class="gong tuo" aria-label="枭"><g class="dou" style="--dx:18px;--dy:0"><rect class="hit" x="-34" y="-4" width="68" height="48"/><rect class="ka" x="-20" y="2" width="40" height="36" rx="5"/>' + X('zi', 0, 21, '枭') + '</g></g>'; },
      on: function (K) { K.gui(K.$('.gong'), LX.map(function (x) { return [x, 209]; }), function () { return K.s.i; }, function (i) { K.set({ i: i }); }); },
      draw: function (K) { K.$$('.lou').forEach(function (g, i) { g.classList.toggle('on', i <= K.s.i); }); },
      duan: function (s) { return [{ c: 'good', b: '头一件，盖完了', p: '刚上手，劲头最足。', j: ['xiao'] }, { b: '第二件，过半', p: '又看上新的，手里这件先放下。', j: ['xiao'] }, { b: '第三件，起了墙脚', p: '主意还多，力气跟不上主意。', j: ['xiao', 'cheng'] }, { c: 'bad', b: '样样起头，少有成的', p: '学得多，成得少。看枭当权的人，别只看他开头。', j: ['cheng'] }][s.i]; } },
    { t: '劫刃的脸', w: '他正对你笑。把笑脸揭下来，往旁边拖。', s: { m: 1 },
      tu: function () {
        return P('di', 'M30 236H330') + '<g class="beihou">' + P('dao1', 'M262 168L306 100L312 108L272 176Z') + P('bigan', 'M258 166L278 180M264 176L252 194') + '</g>' + G(180, 236, P('pao', 'M-20 -92C-56 -84 -72 -40 -78 0H78C72 -40 56 -84 20 -92Z') + P('jin', 'M-16 -91L0 -62L16 -91M0 -62V0') + '<g transform="translate(0 -138) scale(2.7)">' + tou(0, 0, NU) + '</g>') + P('xiu da', 'M234 176L256 186') +
          '<g class="mianju tuo" aria-label="笑脸"><g class="m"><g class="dou" style="--dx:16px;--dy:0"><circle class="ju" r="50"/>' + P('xiao', 'M-28 -6Q-19 -18 -10 -6M10 -6Q19 -18 28 -6M-20 14Q0 36 20 14') + P('sai', 'M-32 10h8M24 10h8') + '</g></g></g>';
      },
      on: function (K) { K.tuo(K.$('.mianju'), function (p, far) { K.set({ m: far > 40 ? 1 - K.s.m : K.s.m }); }, function () { K.set({ m: 1 - K.s.m }); }); },
      draw: function (K) { K.$('.mianju').style.transform = K.s.m ? 'translate(180px,100px)' : 'translate(66px,176px) rotate(-14deg)'; K.svg.classList.toggle('jie', !K.s.m); },
      duan: function (s) { return s.m ? { b: '看着和气', p: '外头谦让、讲义气，一时看不出来。', j: ['wai'] } : { c: 'bad', b: '底下是狠', p: '偏印和劫刃一起当权，外头一张脸，里头一颗心。断人不能只看面上。', j: ['wai', 'nei'] }; } }
  ];
  window.GJT.def('107', { zhi: '十神是十种脾气，哪颗当权，人就像哪颗。', ju: ju, init: tai(ti, 256), test: function (ok) {
    he(ok, ti, ju, [PAI.map(function (k) { return { x: k }; }), ['', '弱', '强'].map(function (k) { return { w: k }; }), [0, 1, 2, 3].map(function (i) { return { i: i }; }), [{ m: 1 }, { m: 0 }]]);
    ok(PAI.every(function (k) { return REN[k] && DU[k]; }), '六颗星都有人样');
  } });
})();
