/* 108 金玉赋 · 同是相克，谁克谁、有没有东西来制，结果就两样
   一 三级台阶上站着年、日、时三个人，拖一个去撞另一个；二 斧头砍树，放一样东西到斧头上；三 两架梯子上楼阁，财官与格局有一样就上得去。
   s：{ a 谁, b 克谁 } | { z ''火水土 } | { c 财官在 1, g 格局在 1 } */
(function () {
  'use strict';
  var A = '108-001';
  var ju = {
    shang: { at: A, q: '年克日兮，上能凌下', go: [0, { a: 0, b: 1 }] },
    fan:  { at: A, q: '日克年兮，下去犯上', go: [0, { a: 1, b: 0 }] },
    zi:   { at: A, q: '时克日辰，是子不遵于父命', go: [0, { a: 2, b: 1 }] },
    hou:  { at: '107-007', q: '后煞克年，父母早丧' },
    qian: { at: '107-007', q: '前煞克后，子息必亏' },
    zhi:  { at: A, q: '若得有物制日干，则可化恶为祥', go: [1, { z: '火' }] },
    xi:   { at: A, q: '更要本主逢喜神，则将凶而变吉', go: [1, { z: '水' }] },
    liang: { at: A, q: '纯粹五行入格，台阁风清', go: [2, {}] },
    ge:   { at: A, q: '无财官而有格局，青云得路', go: [2, { c: 0 }] },
    cai:  { at: A, q: '无格局而有财官，黄阁成名', go: [2, { g: 0 }] },
    ju2:  { at: A, q: '财官格局俱损，不贫寒而功名蹭蹬之人', go: [2, { c: 0, g: 0 }] }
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
  /* 人：脚底在 (0,0)，高约 92。k：nan 男 nv 女 hai 孩子 guan 戴官帽；x 添在身上的东西 */
  function ren(k, x) {
    var hair = 'M-13 -76C-13 -93 13 -93 13 -76C6 -83 -6 -83 -13 -76Z';
    return P('pao', 'M-10 -61C-22 -55 -25 -28 -27 0H27C25 -28 22 -55 10 -61Z') + P('jin', 'M-8 -61L0 -46L8 -61M0 -46V0') + '<circle class="tou" cx="0" cy="-74" r="13"/>' +
      P('fa', { nan: hair + 'M-4 -88a4.5 6 0 1 1 8 0Z', nv: hair + 'M-10 -88a10 8 0 1 1 20 0ZM-13 -78C-17 -70 -16 -62 -13 -58L-11 -70ZM13 -78C17 -70 16 -62 13 -58L11 -70Z', hai: hair + 'M-17 -88a5.5 5.5 0 1 1 9 3ZM17 -88a5.5 5.5 0 1 0 -9 3Z', guan: 'M-14 -79V-92H-8V-100H8V-92H14V-79ZM-14 -87H-34V-82H-14ZM14 -87H34V-82H14Z' }[k] || hair) +
      P('mian', 'M-5 -74V-72M5 -74V-72M-3 -67Q0 -65 3 -67') + (x || '');
  }
  /* 台阶：年高、日中、时低 */
  var JIE = [[70, 110], [180, 158], [290, 206]], MING = ['年', '日', '时'], SHUI = ['长辈', '自己', '子女'];
  var DUAN = {
    '01': ['上压下', '年在上，是长辈；日是自己。上面来克，父子之间不亲。', ['shang']], '10': ['下犯上', '自己去克年上，是下面的人顶撞上面。', ['fan']], '21': ['子不听父', '时是子女。子女来克自己，话就说不进去。', ['zi']],
    '12': ['伤在子女', '这一格本篇没写。络绎赋另说前面的煞克后面，应在子女。', ['qian']], '02': ['伤在子女', '这一格本篇没写。络绎赋另说前面的煞克后面，应在子女。', ['qian']], '20': ['伤在父母', '这一格本篇没写。络绎赋另说后面的煞克到年上，应在父母。', ['hou']]
  };
  var HUOZ = P('huo', 'M0 0C-20 -2 -24 -20 -14 -34C-10 -28 -8 -26 -6 -24C-8 -40 0 -50 8 -58C6 -42 20 -34 18 -16C17 -6 10 0 0 0Z') + P('xin', 'M0 -2C-9 -3 -9 -14 -2 -24C1 -17 9 -15 7 -7C6 -4 3 -2 0 -2Z');
  var WU = { 火: G(0, 24, HUOZ, '', .8), 水: P('shui', 'M0 -24C12 -8 17 0 17 8A17 17 0 0 1 -17 8C-17 0 -12 -8 0 -24Z'), 土: P('tu', 'M-26 16C-24 2 -16 -2 -10 -4C-6 -16 6 -18 12 -8C22 -8 26 4 26 16Z') + P('wx', 'M-12 8h6M2 2h6M8 10h6') };
  var ti = [
    { t: '谁克谁', w: '台阶上三个人。拖一个去撞另一个，看是谁的事。', s: { a: 0, b: 1 },
      tu: function () {
        return P('jieti', 'M16 110H125V158H235V206H344V250H16Z') + '<path class="jian" marker-end="url(#gt-ke)"/>' + JIE.map(function (q, i) {
          return X('zi', q[0], q[1] + 22, MING[i]) + '<g class="ren tuo" data-i="' + i + '" style="transform:translate(' + q[0] + 'px,' + q[1] + 'px)" aria-label="' + MING[i] + '，' + SHUI[i] + '"><g class="m"><g class="' + (i === 1 ? 'dou' : '') + '" style="--dx:-14px;--dy:-4px"><rect class="hit" x="-34" y="-100" width="68" height="102"/><g class="shen"><g transform="scale(' + [1, 1, .74][i] + ')">' + ren(['guan', 'nan', 'hai'][i]) + '</g></g></g></g></g>';
        }).join('');
      },
      on: function (K) {
        K.$$('.ren').forEach(function (g) {
          var i = +g.dataset.i;
          K.tuo(g, function (p, far) { if (far < 30) return; var b = -1, d = 1e9; JIE.forEach(function (q, j) { var e = Math.hypot(q[0] - p.x, q[1] - 50 - p.y); if (j !== i && e < d) { d = e; b = j; } }); K.set({ a: i, b: b }); },
            function () { K.set({ a: i, b: K.s.a === i ? 3 - i - K.s.b : i === 1 ? 0 : 1 }); });
        });
      },
      draw: function (K) {
        var s = K.s, p = JIE[s.a], q = JIE[s.b], r = q[0] > p[0] ? 1 : -1, far = Math.abs(s.a - s.b) > 1;
        K.$$('.ren').forEach(function (g, i) { g.classList.toggle('shou', i === s.b); g.classList.toggle('zhu', i === s.a); g.style.setProperty('--r', (i === s.b ? r * 15 : i === s.a ? r * 7 : 0) + 'deg'); });
        K.$('.jian').setAttribute('d', far ? 'M' + (p[0] + r * 24) + ' ' + (p[1] - 78) + 'Q180 ' + (s.a ? 18 : 26) + ' ' + (q[0] - r * 24) + ' ' + (q[1] - 78) : 'M' + (p[0] + r * 30) + ' ' + (p[1] - 62) + 'L' + (q[0] - r * 32) + ' ' + (q[1] - 60));
      },
      duan: function (s) { var d = DUAN['' + s.a + s.b]; return { c: 'bad', b: d[0], p: d[1], j: d[2] }; } },
    { t: '放一字来制', w: '日是金，年是木，斧头正往树上砍。从下面拖一样到斧头上。', s: { z: '' },
      tu: function () {
        return P('di', 'M20 186H340') + '<g class="shu">' + P('gan', 'M236 186C242 150 240 130 242 104H262C262 130 262 150 270 186Z') + '<g class="guan">' + P('ye', 'M252 20C222 18 204 38 212 58C196 70 206 100 232 98C244 110 264 110 274 98C300 100 310 70 292 58C300 38 282 18 252 20Z') + '</g>' + P('kou', 'M236 160L254 152L238 146Z') + '</g>' + X('ming nian', 306, 168, '年 木') +
          '<g class="heliu">' + P('shuil', 'M178 128C196 110 206 180 236 176') + '</g><g class="fu"><g class="dongz"><g class="fuz">' + P('bing', 'M70 168L164 118L168 126L74 178Z') + P('ren1', 'M146 116L166 104C186 110 198 124 200 144C188 144 176 142 164 140Z') + '</g></g></g><g class="zhao"></g>' + X('ming', 56, 148, '日 金') +
          ['火', '水', '土'].map(function (k, i) { var x = 100 + i * 80; return '<g class="wu tuo" data-k="' + k + '" aria-label="' + k + '"><g class="m"><g class="' + (i ? '' : 'dou') + '" style="--dx:8px;--dy:-14px"><rect class="hit" x="' + (x - 38) + '" y="194" width="76" height="60"/>' + G(x - 14, 224, WU[k], '', k === '土' ? .8 : 1) + X('zi', x + 26, 226, k) + '</g></g></g>'; }).join('');
      },
      on: function (K) { K.$$('.wu').forEach(function (g) { var k = g.dataset.k; K.tuo(g, function (p) { if (p.y < 190) K.set({ z: k }); else if (K.s.z === k) K.set({ z: '' }); }, function () { K.set({ z: K.s.z === k ? '' : k }); }); }); },
      draw: function (K) { var z = K.s.z; K.$$('.wu').forEach(function (g) { g.classList.toggle('on', g.dataset.k === z); }); K.$('.zhao').innerHTML = z === '火' ? G(178, 152, HUOZ, '', 1.25) : z === '土' ? G(150, 166, WU.土, '', 1.2) : ''; 'huo shui tu'.split(' ').forEach(function (c, i) { K.svg.classList.toggle('z-' + c, z === '火水土'[i]); }); },
      duan: function (s) { return { '': { c: 'bad', b: '下犯上', p: '日克年，金砍着木。只看到这里，是凶。', j: ['fan'] }, 火: { c: 'good', b: '制住了，凶转吉', p: '火克金，斧头烧软了，落不下去。这就是「有物制日干」。', j: ['zhi'] }, 水: { c: 'good', b: '斧头改去生水', p: '金生水，水又养木。中间多了一道，就顾不上砍了。', j: ['xi'], tong: 1 }, 土: { c: 'bad', b: '斧头更重了', p: '土生金，是给砍树的添力气。来的字不对，凶上加凶。', j: ['fan'], tong: 1 } }[s.z]; } },
    { t: '两架梯子', w: '上楼阁有两架梯子。抽走一架，再抽走另一架。', s: { c: 1, g: 1 },
      tu: function () {
        return P('di', 'M16 244H344') + P('jieti', 'M196 244V112H344V244Z') + P('wa', 'M222 66C244 60 258 48 270 36C282 48 296 60 318 66Z') + P('mu', 'M234 66H306V112H234ZM262 112V84H278V112') + [['c', '财官', 88], ['g', '格局', 160]].map(function (a) {
          var x = a[2];
          return '<g class="tizi tuo" data-k="' + a[0] + '" aria-label="' + a[1] + '"><g class="m"><g class="' + (a[0] === 'c' ? 'dou' : '') + '" style="--dx:-8px;--dy:0"><g class="tz"><rect class="hit" x="' + (x - 36) + '" y="96" width="72" height="150"/>' + P('ti', 'M' + (x - 18) + ' 244V98M' + (x + 18) + ' 244V98M' + [0, 1, 2, 3, 4, 5, 6].map(function (i) { return (x - 18) + ' ' + (232 - i * 20) + 'h36'; }).join('M')) + '<rect class="pai1" x="' + (x - 24) + '" y="156" width="48" height="30" rx="4"/>' + X('ming', x, 171, a[1]) + '</g></g></g></g>';
        }).join('') + P('qiao', 'M58 104H200V112H58Z') + '<g class="shangr"><g transform="scale(.62)">' + ren('nan') + '</g></g>';
      },
      on: function (K) { K.$$('.tizi').forEach(function (g) { var k = g.dataset.k, f = function () { var o = {}; o[k] = 1 - K.s[k]; K.set(o); }; K.tuo(g, function (p, far) { if (far > 30) f(); }, f); }); },
      draw: function (K) { var s = K.s; K.$$('.tizi').forEach(function (g) { g.classList.toggle('que', !s[g.dataset.k]); }); K.$('.shangr').style.transform = s.c || s.g ? 'translate(212px,111px)' : 'translate(34px,243px)'; K.svg.classList.toggle('shang-bu', !s.c && !s.g); },
      duan: function (s) { return s.c ? s.g ? { c: 'good', b: '两样都有', p: '财官是一架，格局是另一架。都在，路最稳。', j: ['liang'] } : { c: 'good', b: '靠财官上去', p: '没有成格，有财官，照样到得了。', j: ['cai'] } : s.g ? { c: 'good', b: '靠格局上去', p: '没有财官，格局清，也上得去。别见没财官就说低。', j: ['ge'] } : { c: 'bad', b: '上不去', p: '两样都坏了。书里说未必穷，只是功名总差一步。', j: ['ju2'] }; } }
  ];
  window.GJT.def('108', { zhi: '同是相克，要看谁克谁，有没有东西来制。', ju: ju, init: tai(ti, 256), test: function (ok) {
    var own = {}; Object.keys(ju).forEach(function (k) { if (ju[k].go) own[k] = ju[k]; });
    he(ok, ti, own, [[], ['', '火', '水', '土'].map(function (z) { return { z: z }; }), [[1, 1], [1, 0], [0, 1], [0, 0]].map(function (v) { return { c: v[0], g: v[1] }; })]);
    for (var a = 0; a < 3; a++) for (var b = 0; b < 3; b++) if (a !== b) ok(DUAN['' + a + b] && DUAN['' + a + b][2].every(function (k) { return ju[k]; }), a + '克' + b + ' 缺断');
    ok(window.GJT.KE.金 === '木' && window.GJT.KE.火 === '金' && window.GJT.SHENG.金 === '水' && window.GJT.SHENG.水 === '木' && window.GJT.SHENG.土 === '金', '斧树三字生克');
  } });
})();
