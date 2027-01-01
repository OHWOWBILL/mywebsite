/* 114 女命贵格／贱格／滚浪桃花 · 官以一位为贵，添到两位书里就改口
   一 一把椅子坐一位官，拖第二位官、煞、食神进来；二 一根绳子，套煞还是套官；三 一枝桃花，旁边换官、煞、劫。
   贬语各条不收；以夫星定贵贱是旧时的尺，结果旁标「古说」。s：{ g 第二位官, k 煞, f 食 } | { h ''煞官 } | { d ''官煞劫 } */
(function () {
  'use strict';
  var A = '114-001';
  var ju = {
    he:   { at: A, q: '官星带合', go: [0, {}] },
    yi:   { at: '114-002', q: '官星带合只喜一位为贵人', go: [0, { g: 1 }] },
    hun:  { at: '114-004', q: '官煞混杂，官煞无制', go: [0, { k: 1 }] },
    zhi:  { at: '114-033', q: '不犯煞多无混杂，身强制伏有称呼', go: [0, { k: 1, f: 1 }] },
    shi:  { at: A, q: '食神生旺', go: [0, { f: 1 }] },
    zhong: { at: '114-007', q: '只喜一位', go: [0, { g: 1, f: 1 }] },
    bu:   { at: '114-018', q: '有煞不怕合', go: [1, { h: '煞' }] },
    pa:   { at: '114-018', q: '无煞却怕合', go: [1, { h: '官' }] },
    guan: { at: '114-038', q: '官带桃花福寿长', go: [2, { d: '官' }] },
    sha:  { at: '114-038', q: '桃花带煞少祯祥', go: [2, { d: '煞' }] },
    jie:  { at: '114-039', q: '劫比桃花决不良', go: [2, { d: '劫' }] },
    qie:  { at: '114-039', q: '合多切忌桃花犯', go: [2, { d: '' }] }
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
  var JIA = '<g class="sharen">' + ren('sha0', P('faj', 'M-13 -76L-19 -86L-10 -85L-12 -97L-3 -88L1 -99L6 -88L15 -95L12 -84L20 -84L13 -76C6 -82 -6 -82 -13 -76Z') + P('mei', 'M-8 -79L-2 -76M8 -79L2 -76')) + '</g>';
  var QIANG = P('gan1', 'M30 2V-92') + P('ren1', 'M30 -116L37 -96L30 -88L23 -96Z');
  function pai(k, x, y, n, dou) { return '<g class="pai tuo" data-k="' + k + '" data-x="' + x + '" aria-label="' + n + '"><g class="m"><g class="' + (dou ? 'dou' : '') + '"><rect class="hit" x="' + (x - 34) + '" y="' + (y - 28) + '" width="68" height="56"/><rect class="ka" x="' + (x - 20) + '" y="' + (y - 20) + '" width="40" height="40" rx="5"/>' + X('zi', x, y + 1, n) + '</g></g></g>'; }
  var HUAS = [[150, 62], [182, 84], [206, 48], [236, 74], [118, 92], [262, 44], [94, 128]];
  function hua(x, y, i) { return '<g class="duo" style="--i:' + i + ';--y:' + (186 - y) + 'px">' + '<g transform="translate(' + x + ' ' + y + ')">' + [0, 72, 144, 216, 288].map(function (a) { return '<ellipse class="ban" cx="0" cy="-8" rx="5.5" ry="8" transform="rotate(' + a + ')"/>'; }).join('') + '<circle class="rui" r="3"/></g></g>'; }
  var ti = [
    { t: '一把椅子', w: '椅上坐着一位官，和她合着。从下面再拖一位官上去。', s: { g: 0, k: 0, f: 0 },
      tu: function () {
        return P('di', 'M16 192H344') + G(62, 191, ren('nv'), 'ta') + P('hx h1', 'M92 138C118 122 136 122 156 132') + P('hx h2', 'M92 150C140 176 186 96 218 130') +
          '<g class="yi">' + P('mu', 'M150 192V156H210V192H203V164H157V192ZM150 156V104H156V156M204 156V104H210V156M150 104H210V111H150Z') + G(180, 166, ren('guan'), 'g1', .92) + '</g>' +
          '<g class="lai" data-k="g">' + G(226, 191, ren('guan'), '', .92) + '</g><g class="lai" data-k="k">' + G(306, 191, JIA + QIANG, '', .92) + '</g><g class="lai" data-k="f">' + P('suo', 'M284 150C296 160 318 160 330 150M284 160C296 170 318 170 330 160') + G(262, 191, ren('nan', P('xiu', 'M17 -52L30 -42')), 'sg', .78) + '</g>' +
          pai('g', 110, 226, '官', 1) + pai('k', 180, 226, '煞') + pai('f', 250, 226, '食');
      },
      on: function (K) { K.$$('.pai').forEach(function (g) { var k = g.dataset.k, f = function () { var o = {}; o[k] = 1 - K.s[k]; K.set(o); }; K.tuo(g, function (p) { var o = {}; o[k] = p.y < 190 ? 1 : 0; K.set(o); }, f); }); },
      draw: function (K) {
        var s = K.s;
        K.$$('.lai').forEach(function (g) { g.classList.toggle('on', !!s[g.dataset.k]); }); K.$$('.pai').forEach(function (g) { g.classList.toggle('on', !!s[g.dataset.k]); });
        K.svg.classList.toggle('ji2', !!s.g); K.svg.classList.toggle('luan', !!(s.g || s.k && !s.f)); K.svg.classList.toggle('fu', !!(s.k && s.f)); K.svg.classList.toggle('kong', !!(s.f && !s.k));
      },
      duan: function (s) {
        if (s.g && s.k) return { c: 'bad', gu: 1, b: '乱上加乱', p: s.f ? '食神只管得住煞，管不了多出来的那位官。' : '两位官，再加一个煞，不知道认哪一个。', j: s.f ? ['zhong', 'hun'] : ['hun'] };
        if (s.g) return { c: 'bad', gu: 1, b: '两位官，改口', p: s.f ? '食神管的是煞，多一位官还是多。书里只认一位。' : '还是那个「带合」，多了一位就不算贵了。红线牵着两头，合不到一处。', j: s.f ? ['zhong'] : ['yi'] };
        if (s.k) return s.f ? { c: 'good', gu: 1, b: '煞被管住', p: '食神制住煞，留下一位官，就不算混杂。', j: ['zhi'] } : { c: 'bad', gu: 1, b: '官煞混杂', p: '煞也看作夫星。一正一偏挤在一处，又没有东西来管。', j: ['hun'] };
        return s.f ? { c: 'good', gu: 1, b: '仍是贵格', p: '还是一位官，旁边食神有气，也在书里的贵格之列。', j: ['he', 'shi'] } : { c: 'good', gu: 1, b: '官星带合，贵', p: '只有一位官，又与日主相合，清清楚楚。', j: ['he'] };
      } },
    { t: '合住了谁', w: '「合」像一根绳。拖绳圈去套煞，再去套官，看结果怎么反。', s: { h: '' },
      tu: function () {
        return P('di', 'M16 204H344') + '<g class="sz" data-k="煞">' + G(72, 203, JIA + '<g class="qj">' + QIANG + '</g>', '', 1.15) + X('ming', 72, 226, '煞') + '</g><g class="sz" data-k="官">' + P('mu', 'M258 204V166H318V204H311V174H265V204Z') + G(288, 176, '<g class="gz">' + ren('guan') + '</g>', '', 1.1) + X('ming', 288, 226, '官') + '</g>' +
          '<g class="sheng tuo" aria-label="合"><g class="dou" style="--dx:-16px;--dy:0"><rect class="hit" x="-46" y="-40" width="92" height="80"/>' + P('quan', 'M-34 0A34 12 0 1 0 34 0A34 12 0 1 0 -34 0Z') + P('quan', 'M-10 11L-16 30M-4 12L2 32') + X('zi hez', 0, -26, '合') + '</g></g>';
      },
      on: function (K) { K.gui(K.$('.sheng'), [[72, 150], [180, 150], [274, 142]], function () { return ['煞', '', '官'].indexOf(K.s.h); }, function (i) { K.set({ h: ['煞', '', '官'][i] }); }); },
      draw: function (K) { K.$$('.sz').forEach(function (g) { g.classList.toggle('kun', g.dataset.k === K.s.h); }); },
      duan: function (s) { return { '': { b: '绳子还空着', p: '合会把人绊住。绊住谁，结果就看谁。', j: ['bu', 'pa'], tong: 1 }, 煞: { c: 'good', b: '不怕合', p: '煞是凶的，被合绊住，就腾不出手来伤人。', j: ['bu'], tong: 1 }, 官: { c: 'bad', b: '怕合', p: '没有煞，被绊住的就是好好的官，用处反而没了。', j: ['pa'], tong: 1 } }[s.h]; } },
    { t: '一枝桃花', w: '桃花没变，换站在旁边的那颗星。拖一颗到花下。', s: { d: '' },
      tu: function () {
        return P('di', 'M16 192H344') + '<g class="zhi">' + P('zhig', 'M36 192C60 150 92 128 128 108C170 86 214 76 272 46M92 134C88 124 90 112 96 104M150 98C148 84 150 74 152 64M190 84C200 72 204 62 206 50') + HUAS.map(function (p, i) { return hua(p[0], p[1], i); }).join('') + '</g>' +
          '<g class="banx">' + [[70, 188], [104, 190], [140, 187], [186, 190], [206, 187], [320, 189]].map(function (p) { return '<ellipse class="ban" cx="' + p[0] + '" cy="' + p[1] + '" rx="7" ry="3.5"/>'; }).join('') + '</g>' +
          [['官', ren('guan')], ['煞', JIA + QIANG], ['劫', ren('nan', P('xiu', 'M-17 -52L-44 -84') + '<g transform="translate(-50 -92)">' + [0, 72, 144, 216, 288].map(function (a) { return '<ellipse class="ban" cx="0" cy="-8" rx="5.5" ry="8" transform="rotate(' + a + ')"/>'; }).join('') + '<circle class="rui" r="3"/></g>')]].map(function (a) { return '<g class="lai" data-k="' + a[0] + '">' + G(270, 191, a[1]) + '</g>'; }).join('') +
          pai('官', 110, 226, '官', 1) + pai('煞', 180, 226, '煞') + pai('劫', 250, 226, '劫');
      },
      on: function (K) { K.$$('.pai').forEach(function (g) { var k = g.dataset.k; K.tuo(g, function (p) { if (p.y < 190) K.set({ d: k }); else if (K.s.d === k) K.set({ d: '' }); }, function () { K.set({ d: K.s.d === k ? '' : k }); }); }); },
      draw: function (K) { var d = K.s.d; K.$$('.lai').forEach(function (g) { g.classList.toggle('on', g.dataset.k === d); }); K.$$('.pai').forEach(function (g) { g.classList.toggle('on', g.dataset.k === d); }); K.svg.classList.toggle('sheng1', d === '官'); K.svg.classList.toggle('luo', d === '煞'); K.svg.classList.toggle('zhe', d === '劫'); },
      duan: function (s) { return { '': { gu: 1, b: '单看桃花，不下断', p: '书里只说合多时再见桃花要避。好坏要看谁跟它在一起。', j: ['qie'] }, 官: { c: 'good', gu: 1, b: '官带桃花，好', p: '有官管着，花开得正。书里反而说福寿长。', j: ['guan'] }, 煞: { c: 'bad', gu: 1, b: '煞带桃花，差', p: '同一枝花，旁边换成煞，书里就改口。', j: ['sha'] }, 劫: { c: 'bad', gu: 1, b: '劫来折花', p: '劫和比肩是来分的，花就留不住。', j: ['jie'] } }[s.d]; } }
  ];
  window.GJT.def('114', { zhi: '一位官是贵，多添一位，书里就改口。', ju: ju, init: tai(ti, 254), test: function (ok) {
    var a = []; for (var i = 0; i < 8; i++) a.push({ g: i & 1, k: i >> 1 & 1, f: i >> 2 });
    he(ok, ti, ju, [a, ['', '煞', '官'].map(function (h) { return { h: h }; }), ['', '官', '煞', '劫'].map(function (d) { return { d: d }; })]);
  } });
})();
