/* 113 妇人总诀／阴命赋 · 同一颗星，坐在中间的人一换，它的身份就换
   一 三盏星灯：财、官、食，拖男或女坐到日主位；二 来一颗坏星，同一击，男女应的人不同；三 身弱身旺，同一篇里两种说法并列。
   贬语各条不收。s：{ x 男女 } | { x, k ''比劫伤官偏印 } | { w 0 弱 1 旺 } */
(function () {
  'use strict';
  var A = '113-001', B = '113-004';
  var ju = {
    da:   { at: A, q: '推妇人之命，与男命大不同', go: [1, { x: '女' }] },
    fu:   { at: A, q: '取官为夫为福星', go: [0, { x: '女' }] },
    zi:   { at: '113-005', q: '女人取食神，为子', go: [0, { x: '女' }] },
    qi:   { at: '108-001', q: '我去克他为妻财' },
    nan:  { at: '107-001', q: '男逢比劫伤官，克妻害子' },
    nv:   { at: '107-001', q: '女犯伤官偏印，丧子刑夫' },
    cai:  { at: A, q: '财旺生官，则夫纳福', go: [1, { x: '女', k: '比劫' }] },
    xian: { at: B, q: '先观夫主之盛衰', go: [1, { x: '女', k: '伤官' }] },
    ruo:  { at: A, q: '女命只要身弱，主性纯粹', go: [2, { w: 0 }] },
    pin:  { at: B, q: '有夫有子而贫寒者，盖因身在衰乡', go: [2, { w: 0 }] },
    wang: { at: B, q: '无夫无子而昌盛者，亦是身居旺地', go: [2, { w: 1 }] }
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
  var XING = ['财', '官', '食'], SX = [62, 180, 298], SHEN = { 男: ['妻', '职位，子女', '口福'], 女: ['养夫的钱', '夫', '子女'] };
  var YIN = P('yinz', 'M-32 0C-32 -8 -28 -12 -22 -12C-20 -20 -8 -20 -6 -12C-2 -12 0 -8 0 0ZM0 0C0 -8 2 -12 6 -12C8 -20 20 -20 22 -12C28 -12 32 -8 32 0ZM-16 -14C-16 -22 -12 -26 -8 -26C-6 -34 6 -34 8 -26C12 -26 16 -22 16 -14Z');
  var WAN = P('wan', 'M-28 -28H28C26 -8 14 0 0 0S-26 -8 -28 -28Z') + P('fan', 'M-22 -29C-16 -44 16 -44 22 -29Z') + P('wx', 'M-10 -48q6 -6 0 -13M4 -48q6 -6 0 -13');
  function wu(x, i) { return x === '男' ? [ren('nv'), ren('hai', P('mao', 'M-18 -80V-94H-9V-104H9V-94H18V-80ZM-18 -90H-34V-85H-18ZM18 -90H34V-85H18Z')), WAN][i] : [YIN, ren('nan'), ren('hai')][i]; }
  /* 上排三盏灯，各照着一个身份 */
  function deng() {
    return XING.map(function (k, i) {
      return '<g class="deng" data-i="' + i + '">' + P('guang', 'M' + (SX[i] - 15) + ' 42L' + (SX[i] - 46) + ' 142H' + (SX[i] + 46) + 'L' + (SX[i] + 15) + ' 42Z') + P('wx', 'M' + SX[i] + ' 0V10') + '<circle class="dk" cx="' + SX[i] + '" cy="27" r="17"/>' + X('zi', SX[i], 27, k) +
        ['男', '女'].map(function (x) { var big = x === '男' ? i === 1 : i === 2; return '<g class="sf f-' + x + '"><g class="shoul">' + G(SX[i], 138, wu(x, i), '', big ? .72 : .86) + '</g>' + X('ming', SX[i], 153, SHEN[x][i]) + '</g>'; }).join('') + '</g>';
    }).join('');
  }
  var LAI = { 比劫: 0, 伤官: 1, 偏印: 2 }, PX = { 比劫: 158, 伤官: 232, 偏印: 306 };
  var ti = [
    { t: '星换身份', w: '中间现在坐着男命。把右边的女命拖进来，看三颗星照着的人。', s: { x: '男' },
      tu: function () {
        return deng() + P('di', 'M20 248H340') + '<ellipse class="zuo" cx="180" cy="247" rx="46" ry="7"/>' + P('wx lian', 'M150 190L84 164M180 166V160M210 190L276 164') +
          [['男', 'nan', 56], ['女', 'nv', 304]].map(function (a) { return '<g class="rz tuo" data-k="' + a[0] + '" data-h="' + a[2] + '" aria-label="' + a[0] + '命"><g class="m"><g class="' + (a[0] === '女' ? 'dou' : '') + '" style="--dx:-16px;--dy:0"><rect class="hit" x="-34" y="-82" width="68" height="86"/><g transform="scale(.84)">' + ren(a[1]) + '</g>' + X('ming rm', 38, -14, a[0]) + '</g></g></g>'; }).join('');
      },
      on: function (K) { K.$$('.rz').forEach(function (g) { var k = g.dataset.k, o = k === '男' ? '女' : '男'; K.tuo(g, function (p) { var z = Math.abs(p.x - 180) < 75; K.set({ x: z ? k : K.s.x === k ? o : K.s.x }); }, function () { K.set({ x: K.s.x === k ? o : k }); }); }); },
      draw: function (K) { var x = K.s.x; K.$$('.rz').forEach(function (g) { var z = g.dataset.k === x; g.style.transform = 'translate(' + (z ? 180 : g.dataset.h) + 'px,247px)'; g.classList.toggle('zai', z); }); K.$$('.sf').forEach(function (g) { g.classList.toggle('on', g.classList.contains('f-' + x)); }); },
      duan: function (s) { return s.x === '男' ? { b: '财是妻', p: '男命看妻看财，官是职位，也管子女。食神只管吃用。', j: ['qi'], tong: 1 } : { b: '官是夫，食是子', p: '八字一个字没动。官变成夫，食神变成子女，财退到后面去养夫星。', j: ['fu', 'zi'] }; } },
    { t: '同挨一下', w: '把下面一颗拖到上面，看谁倒了；再点左边的人，换男换女。', s: { x: '男', k: '' },
      tu: function () {
        return deng() + P('di', 'M20 248H340') + '<g class="zhuw" aria-label="换男女"><g class="dou" style="--dx:0;--dy:-5px"><rect class="hit" x="18" y="166" width="88" height="86"/>' + ['男', '女'].map(function (x) { return '<g class="sf f-' + x + '">' + G(52, 247, ren(x === '男' ? 'nan' : 'nv'), '', .84) + X('ming rm', 92, 233, x) + '</g>'; }).join('') + '</g></g>' +
          Object.keys(LAI).map(function (k) { return '<g class="lai tuo" data-k="' + k + '" aria-label="' + k + '"><g class="m"><g class="' + (k === '伤官' ? 'dou' : '') + '"><rect class="hit" x="-36" y="-26" width="72" height="52"/><rect class="ka" x="-29" y="-18" width="58" height="36" rx="5"/>' + X('kz', 0, 1, k) + '</g></g></g>'; }).join('');
      },
      on: function (K) {
        K.tuo(K.$('.zhuw'), null, function () { K.set({ x: K.s.x === '男' ? '女' : '男' }); });
        K.$$('.lai').forEach(function (g) { var k = g.dataset.k; K.tuo(g, function (p) { if (p.y < 165) K.set({ k: k }); else if (K.s.k === k) K.set({ k: '' }); }, function () { K.set({ k: K.s.k === k ? '' : k }); }); });
      },
      draw: function (K) {
        var s = K.s;
        K.$$('.sf').forEach(function (g) { g.classList.toggle('on', g.classList.contains('f-' + s.x)); });
        K.$$('.lai').forEach(function (g) { var k = g.dataset.k, z = k === s.k; g.style.transform = z ? 'translate(' + (SX[LAI[k]] + (LAI[k] === 2 ? -46 : 46)) + 'px,70px)' : 'translate(' + PX[k] + 'px,216px)'; g.classList.toggle('da', z); });
        K.$$('.deng').forEach(function (g, i) { g.classList.toggle('dao', s.k !== '' && LAI[s.k] === i); g.classList.toggle('you', LAI[s.k] !== 2); });
      },
      duan: function (s) {
        return { 男: { '': { b: '还没人来', p: '三颗坏星各有各的去处：比劫夺财，伤官克官，偏印夺食。', j: ['da'] }, 比劫: { c: 'bad', b: '伤在妻', p: '比劫夺财，男命的财是妻。', j: ['nan'] }, 伤官: { c: 'bad', b: '伤在子女', p: '伤官克官，男命的官管子女，职位也跟着不稳。', j: ['nan'] }, 偏印: { b: '少了口福', p: '偏印夺食，男命那一句没有提它，不牵连妻子儿女。', j: ['nan'], tong: 1 } },
          女: { '': { b: '还没人来', p: '三颗坏星没换，倒下的会换成另外的人。', j: ['da'] }, 比劫: { b: '夫星少了来源', p: '比劫夺财，财本来要去生官。书里没直接说，是顺着这一句推的。', j: ['cai'], tong: 1 }, 伤官: { c: 'bad', b: '伤在夫', p: '同是伤官克官，女命的官是夫。', j: ['nv', 'xian'] }, 偏印: { c: 'bad', b: '伤在子女', p: '偏印夺食，女命的食神就是子女。男命碰上却没这么重。', j: ['nv'] } } }[s.x][s.k];
      } },
    { t: '身弱身旺', w: '把「身」从弱拖到旺，看屋里少了谁，屋顶又怎么样。', s: { w: 0 },
      tu: function () {
        return P('di', 'M20 206H340') + '<g class="wuding">' + P('wa', 'M40 74C110 62 150 42 180 20C210 42 250 62 320 74Z') + P('mu', 'M62 74H298V84H62Z') + '</g>' + P('zhul', 'M72 206V88M288 206V88') + G(116, 205, ren('nan'), 'jia', .92) + G(244, 205, ren('hai'), 'jia', .62) +
          '<g class="nvz">' + ren('nv', P('xiu', 'M-17 -52L-30 -88M17 -52L30 -88')) + '</g>' + P('guid', 'M110 232H250') + X('ming', 84, 232, '弱') + X('ming', 276, 232, '旺') + '<g class="tk tuo" aria-label="身"><g class="dou" style="--dx:14px;--dy:0"><circle class="hit" r="28"/><circle class="ka" r="18"/>' + X('zi', 0, 1, '身') + '</g></g>';
      },
      on: function (K) { K.gui(K.$('.tk'), [[120, 232], [240, 232]], function () { return K.s.w; }, function (i) { K.set({ w: i }); }); },
      draw: function (K) { K.svg.classList.toggle('shenw', !!K.s.w); },
      duan: function (s) { return s.w ? { b: '撑得起来', gu: 1, p: '同一篇又说，没有夫和子，身旺一样昌盛。可见身旺也是好处。', j: ['wang'] } : { b: '两句不合', gu: 1, p: '总诀要女命身弱，是取柔顺，这是旧时的尺。阴命赋却说，夫子都有，身弱照样贫寒。', j: ['ruo', 'pin'] }; } }
  ];
  window.GJT.def('113', { zhi: '同一个八字，男看女看，同一颗星换了身份。', ju: ju, init: tai(ti, 256), test: function (ok) {
    var own = {}, two = []; Object.keys(ju).forEach(function (k) { if (ju[k].go) own[k] = ju[k]; });
    '男女'.split('').forEach(function (x) { [''].concat(Object.keys(LAI)).forEach(function (k) { two.push({ x: x, k: k }); }); });
    ti.forEach(function (t, i) { [[{ x: '男' }, { x: '女' }], two, [{ w: 0 }, { w: 1 }]][i].forEach(function (s) { ok(t.duan(s).j.every(function (k) { return ju[k]; }), '有句'); }); });
    he(ok, ti, own, []);
  } });
})();
