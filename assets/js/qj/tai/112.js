/* 112 论命细法／渭泾篇 · 一句断语是一张桌子：桌上摆着结论，桌腿是条件，抽掉一条就塌
   后两题：冲官之后，食是合是破，只差一个字；同样两颗星，先后一换，结论翻面。女命贬语各条不做。
   s：{ q 哪一句, x 抽掉第几条 -1 没抽 } | { g 官好1冲0, s 食合1破0 } | { h 哪一组, f 谁先 } */
(function () {
  'use strict';
  var A = '112-004';
  var ju = {
    tian: { at: A, q: '田园广置，食神得位又逢财', go: [0, { q: 0 }] },
    su:   { at: A, q: '粟帛盈余，印绶失时才遇库', go: [0, { q: 1 }] },
    li:   { at: '112-001', q: '坐妻透妻成别象，定主离妻再娶妻', go: [0, { q: 2 }] },
    qiong: { at: A, q: '五马六才，穷败比肩之地', go: [0, { q: 3 }] },
    he:   { at: A, q: '冲官合食，靠子用夫', go: [1, { g: 0, s: 1 }] },
    po:   { at: A, q: '冲官破食，弃子从人', go: [1, { g: 0, s: 0 }] },
    xiao: { at: A, q: '用正印而逢枭，兰阶夜冷', go: [2, { h: 0, f: '印' }] },
    yin:  { at: A, q: '用枭神而遇印，玉树春荣', go: [2, { h: 0, f: '枭' }] },
    bi:   { at: A, q: '先比后才，自贫至富', go: [2, { h: 1, f: '比' }] }
  };
  /* 句：桌上的结论、立着时吉凶、立着的理、[条件, 抽掉它会怎样] */
  var JU = [
    { k: 'tian', t: '田园', ji: 1, b: '三条都在', p: '食神有力，生出财来，所以说田园广置。', x: [['食神', '财没了来路，只是一笔现成的，不会越生越多。'], ['得位', '食神不得位就没有力气，生不动财。'], ['逢财', '食神有力，却没有财来接，力气白花。']] },
    { k: 'su', t: '粟帛', ji: 1, b: '三条都在', p: '印不当令，不和财争；财又进了库，所以有余粮。', x: [['印失时', '印若当令，财去克印，两下先争起来。'], ['有财', '库还在，里面没有东西。'], ['遇库', '财没有库来收，来了也散。']] },
    { k: 'li', t: '离异', ji: -1, b: '三条都在', p: '妻在坐下，又透在天干，还合成了别的五行，才说离而再娶。', x: [['坐妻', '妻不在坐下，这句就不能用。'], ['透妻', '只坐着，没有透出来，不算重见。'], ['成别象', '没有合化成别样，妻还是妻。']] },
    { k: 'qiong', t: '穷败', ji: -1, b: '两条都在', p: '财很多，偏走到比肩的地方，被人分夺，才说穷败。', x: [['财多', '本来没有多少财，也就谈不上被夺。'], ['遇比肩', '没有比肩来分，财多未必是败。']] }
  ];
  /* 骨架：小题、问句、一幅 svg、结果。每题 { t, w, s 起局, tu() 画, on(K) 接手, draw(K) 换样, duan(s) 断 } */
  function tai(ti, H) {
    return function (el, api) {
      var n = 0, built = -1, K = { s: Object.assign({}, ti[0].s), api: api };
      el.innerHTML = '<div class="t"></div><p class="gt-wen"></p><div class="gt-stage"><svg viewBox="0 0 360 ' + H + '" role="group"></svg></div><div class="gt-jie" aria-live="polite"></div>';
      var $ = K.$ = function (q) { return el.querySelector(q); }, svg = K.svg = $('svg');
      K.$$ = function (q) { return [].slice.call(el.querySelectorAll(q)); };
      K.set = function (o) { svg.classList.remove('hint'); Object.assign(K.s, o); draw(); };
      /* 一件可拖可点的东西：内层 .m 跟手，放手叫 drop(落点, 位移)，没动算点 tap() */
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
        g.setAttribute('role', 'button'); g.setAttribute('tabindex', 0);
        g.addEventListener('keydown', function (e) { if (tap && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); tap(); } });
      };
      function draw() {
        var T = ti[n], R;
        if (built !== n) {
          built = n;
          $('.t').innerHTML = api.tabs(ti.map(function (t) { return t.t; }), n, 'data-t');
          $('.gt-wen').textContent = T.w;
          svg.setAttribute('class', 'hint'); svg.setAttribute('aria-label', T.t); svg.innerHTML = T.tu(); T.on(K);
        }
        T.draw(K); R = T.duan(K.s);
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
  function P(c, d) { return '<path class="' + c + '" d="' + d + '"/>'; }
  /* 自核：各题走遍能到的局，句都在；点原文去得到且点亮本句 */
  function he(ok, ti, ju, all) {
    all.forEach(function (L, i) { L.forEach(function (s) { var R = ti[i].duan(Object.assign({}, ti[i].s, s)); ok(R && R.b && R.p && R.j.length <= 2 && R.j.every(function (k) { return ju[k]; }), i + JSON.stringify(s) + ' 缺断或缺句'); }); });
    Object.keys(ju).forEach(function (k) { var g = ju[k].go; ok(ti[g[0]].duan(Object.assign({}, ti[g[0]].s, g[1])).j.indexOf(k) >= 0, k + ' 去处不点亮本句'); });
  }
  var WU = [
    P('wu', 'M-34 0V-22L-14 -40L6 -22V0Z') + P('wx', 'M-42 -20L-14 -46L14 -20M-20 0V-14H-8V0') + P('ye', 'M18 0C18 -16 14 -22 10 -26M18 0C18 -18 20 -26 22 -32M18 0C20 -14 26 -20 32 -22M34 0C34 -12 32 -18 30 -20M34 0C36 -12 40 -16 44 -18'),
    P('wu', 'M-36 0C-42 -18 -32 -28 -26 -32L-30 -40H-10L-14 -32C-8 -28 2 -18 -4 0Z') + P('wx', 'M-28 -32H-12') + P('wu', 'M8 0V-14H40V0ZM12 -14V-28H36V-14Z') + P('wx', 'M14 -7H34M18 -21H30'),
    P('wu', 'M-32 0C-36 -16 -34 -26 -32 -30H-10C-8 -26 -6 -16 -10 0ZM10 0C6 -16 8 -26 10 -30H32C34 -26 36 -16 32 0Z') + P('wx', 'M-32 -20H-9M9 -20H33M0 -44L-5 -32L5 -22L-3 -8'),
    P('wu', 'M-28 -22H28C26 -6 14 0 0 0S-26 -6 -28 -22Z') + P('wx', 'M-14 -8L-4 -14L2 -6M-28 -22C-20 -16 20 -16 28 -22')
  ];
  function xuan(L, x0, dx) { return L.map(function (t, i) { return '<g class="xuan" data-i="' + i + '" aria-label="' + t + '"><rect class="hit" x="' + (x0 + i * dx - dx / 2) + '" y="2" width="' + dx + '" height="42"/><text x="' + (x0 + i * dx) + '" y="24">' + t + '</text></g>'; }).join(''); }
  function xuanOn(K, k, f) { K.$$('.xuan').forEach(function (g) { K.tuo(g, null, function () { K.set(f(+g.dataset.i)); }); }); }
  function xuanDraw(K, i) { K.$$('.xuan').forEach(function (g) { var on = +g.dataset.i === i; g.classList.toggle('on', on); g.setAttribute('aria-pressed', on); }); }
  var LX = { 3: [100, 180, 260], 2: [110, 250] };

  var ti = [
    { t: '抽一条', w: '桌上是结论，桌腿是条件。抽掉一条腿，看结论还立不立得住。', s: { q: 0, x: -1 },
      tu: function () { return xuan(JU.map(function (j) { return j.t; }), 54, 84) + P('di', 'M20 212H340') + '<g class="zhuo"></g>'; },
      on: function (K) { K.q = -1; xuanOn(K, 'q', function (i) { return { q: i, x: -1 }; }); },
      draw: function (K) {
        var s = K.s, J = JU[s.q], n = J.x.length, X = LX[n];
        if (K.q !== s.q || !K.$('.tui')) {
          K.q = s.q;
          K.$('.zhuo').innerHTML = J.x.map(function (c, i) { return '<g class="tui" data-i="' + i + '" aria-label="' + c[0] + '"><g class="m"><g class="d"><rect class="hit" x="' + (X[i] - 34) + '" y="116" width="68" height="110"/><rect class="mu" x="' + (X[i] - 30) + '" y="132" width="60" height="80" rx="3"/><text x="' + X[i] + '" y="172">' + c[0] + '</text></g></g></g>'; }).join('') +
            '<g class="mian"><g class="ban z"><rect class="mu" x="52" y="118" width="128" height="13"/></g><g class="ban y"><rect class="mu" x="180" y="118" width="128" height="13"/></g></g><g class="wu-d ' + (J.ji > 0 ? 'ji' : 'xiong') + '"><g transform="translate(180 118)">' + WU[s.q] + '</g></g>';
          K.$$('.tui').forEach(function (g) { var i = +g.dataset.i; K.tuo(g, function (p, far) { if (far > 34) K.set({ x: i }); }, function () { K.set({ x: K.s.x === i ? -1 : i }); }); });
        }
        xuanDraw(K, s.q);
        K.$$('.tui').forEach(function (g, i) { g.classList.toggle('que', s.x === i); });
        K.$('.zhuo').setAttribute('class', 'zhuo ' + (s.x < 0 ? '' : s.x === 0 ? 'dao-z' : s.x === n - 1 ? 'dao-y' : 'dao-m'));
      },
      duan: function (s) {
        var J = JU[s.q], c = J.x[s.x];
        return c ? { b: '少了' + c[0], p: '「' + J.t + '」这个结论不能说了。' + c[1], j: [J.k], tong: 1 } : { c: J.ji > 0 ? 'good' : 'bad', b: J.b, p: J.p, j: [J.k] };
      } },
    { t: '只差一字', w: '女命，官是夫，食是子。官柱已经冲倒，点一下食柱，看合与破差多少。', s: { g: 0, s: 1 },
      tu: function () {
        return P('di', 'M20 212H340') + '<g class="ting"><g class="ding">' + P('wa', 'M58 84C100 74 140 54 180 30C220 54 260 74 302 84Z') + P('wx', 'M84 78C130 66 158 50 180 38M276 78C230 66 202 50 180 38') + '</g></g>' +
          [['g', '官', '夫', 110], ['s', '食', '子', 250]].map(function (a) {
            return '<g class="zhu" data-k="' + a[0] + '" aria-label="' + a[1] + '"><rect class="hit" x="' + (a[3] - 46) + '" y="84" width="92" height="140"/><g class="hao"><rect class="mu" x="' + (a[3] - 20) + '" y="84" width="40" height="128"/></g><g class="huai">' + P('mu', 'M' + (a[3] - 20) + ' 212V176L' + (a[3] - 8) + ' 184L' + a[3] + ' 170L' + (a[3] + 10) + ' 182L' + (a[3] + 20) + ' 172V212Z') + '</g><text class="zi" x="' + a[3] + '" y="196">' + a[1] + '</text><text class="xiao" x="' + (a[3] + (a[0] === 'g' ? -44 : 44)) + '" y="196">' + a[2] + '</text><text class="zhuang" x="' + (a[3] + (a[0] === 'g' ? -44 : 44)) + '" y="146"></text></g>';
          }).join('') + P('ren2', 'M160 212C160 190 168 182 180 182S200 190 200 212ZM180 152A12 12 0 0 1 180 177A12 12 0 0 1 180 152Z');
      },
      on: function (K) { K.$$('.zhu').forEach(function (g) { var k = g.dataset.k; K.tuo(g, null, function () { var o = {}; o[k] = 1 - K.s[k]; K.set(o); }); }); },
      draw: function (K) {
        var s = K.s;
        K.$$('.zhu').forEach(function (g) { var k = g.dataset.k; g.classList.toggle('dao', !s[k]); g.querySelector('.zhuang').textContent = k === 'g' ? (s.g ? '安' : '冲') : s.s ? '合' : '破'; });
        K.$('.ting').setAttribute('class', 'ting ' + (s.g ? s.s ? '' : 'xie-y' : s.s ? 'xie-z' : 'ta'));
      },
      duan: function (s) {
        return s.g ? s.s ? { b: '两柱都在', p: '书里没写这一格。官食都好，夫和子都靠得上。', j: ['he'], tong: 1 } : { b: '还有夫在', p: '书里没写这一格。食破了，官还撑着一头。', j: ['po'], tong: 1 }
          : s.s ? { c: 'good', b: '靠得住子', p: '官虽受冲，食还合住，一根柱撑着，还有依靠。', j: ['he'] } : { c: 'bad', b: '两头都落空', p: '「合」换成「破」，食也倒了，留不住子，只好另投别人。', j: ['po'] };
      } },
    { t: '谁先谁后', w: '同样两颗星，把后面那张拖到前面去，看结论怎么翻。', s: { h: 0, f: '印' },
      tu: function () {
        return xuan(['儿女', '贫富'], 54, 84) + P('di', 'M20 196H340') + '<text class="xiao" x="76" y="214">先</text><text class="xiao" x="168" y="214">后</text>' + P('jt', 'M112 140H132M126 135L132 140L126 145M204 140H224M218 135L224 140L218 145') +
          '<g class="lan" transform="translate(286 196)">' + P('pen', 'M-26 -30H26L20 0H-20Z') + '<g class="huo">' + P('yeh', 'M0 -30C-6 -60 -22 -84 -44 -92M0 -30C-2 -66 -12 -96 -22 -112M0 -30C4 -64 16 -92 28 -106M0 -30C8 -56 24 -76 46 -84') + P('hua', 'M-4 -118C-14 -128 -6 -140 0 -130C6 -140 14 -128 4 -118C12 -110 2 -104 0 -112C-2 -104 -12 -110 -4 -118ZM26 -112C18 -122 26 -130 30 -122C36 -130 42 -120 34 -112C40 -104 32 -100 30 -106C28 -100 20 -104 26 -112Z') + '</g><g class="wei">' + P('yeh', 'M0 -30C-8 -50 -26 -48 -38 -22M0 -30C-4 -56 -20 -60 -30 -44M0 -30C6 -54 24 -52 36 -24M0 -30C4 -58 20 -58 28 -42') + '</g></g>' +
          '<g class="cang" transform="translate(286 196)"><g class="huo">' + [[-30, 0], [0, 0], [30, 0], [-15, -32], [15, -32], [0, -64]].map(function (a) { return '<g transform="translate(' + a[0] + ' ' + a[1] + ') scale(.9)">' + P('wu', 'M-15 0C-20 -16 -12 -26 -6 -30L-9 -37H9L6 -30C12 -26 20 -16 15 0Z') + '</g>'; }).join('') + '</g><g class="wei">' + P('wu', 'M-28 -22H28C26 -6 14 0 0 0S-26 -6 -28 -22Z') + '</g></g>' +
          ['a', 'b'].map(function (k) { return '<g class="pai" data-p="' + k + '"><g class="m"><g class="d"><rect class="hit" x="-34" y="-46" width="68" height="92"/><rect class="ka" x="-26" y="-38" width="52" height="76" rx="5"/><text></text></g></g></g>'; }).join('');
      },
      on: function (K) {
        xuanOn(K, 'h', function (i) { return { h: i, f: i ? '比' : '印' }; });
        K.$$('.pai').forEach(function (g) { var f = function () { var L = K.s.h ? '比财' : '印枭'; K.set({ f: K.s.f === L[0] ? L[1] : L[0] }); }; K.tuo(g, function (p) { var me = g.dataset.z, xian = me === K.s.f; if (xian !== (p.x < 122)) f(); }, f); });
      },
      draw: function (K) {
        var s = K.s, L = s.h ? '比财' : '印枭', R = ti[2].duan(s); xuanDraw(K, s.h);
        K.$$('.pai').forEach(function (g, i) { var z = L[i]; g.dataset.z = z; g.setAttribute('aria-label', z); g.querySelector('text').textContent = z; g.style.transform = 'translate(' + (z === s.f ? 76 : 168) + 'px,140px)'; });
        K.$('.lan').classList.toggle('on', !s.h); K.$('.cang').classList.toggle('on', !!s.h);
        K.$$('.lan, .cang').forEach(function (g) { g.classList.toggle('sheng', R.c === 'good'); });
      },
      duan: function (s) {
        return { 印: { c: 'bad', b: '兰阶夜冷', p: '本来用正印，后来碰上枭神，好端端的被搅了，应在儿女。', j: ['xiao'] },
          枭: { c: 'good', b: '玉树春荣', p: '本来用的是枭，后来有正印接手，儿女反而兴旺。', j: ['yin'] },
          比: { c: 'good', b: '自贫至富', p: '先有比肩分夺，所以早年贫；财在后面才来，来了就是自己的。', j: ['bi'] },
          财: { c: 'bad', b: '先富后败', p: '倒过来，书里没有原话。另一句说财多走到比肩之地会穷败，可以参看。', j: ['qiong'], tong: 1 } }[s.f];
      } }
  ];
  window.GJT.def('112', { zhi: '一句断语靠几个条件撑着，少一个就塌。', ju: ju, init: tai(ti, 226), test: function (ok, text) {
    var a = []; JU.forEach(function (J, q) { [-1].concat(J.x.map(function (c, i) { return i; })).forEach(function (x) { a.push({ q: q, x: x }); }); });
    he(ok, ti, ju, [a, [[0, 0], [0, 1], [1, 0], [1, 1]].map(function (v) { return { g: v[0], s: v[1] }; }), [[0, '印'], [0, '枭'], [1, '比'], [1, '财']].map(function (v) { return { h: v[0], f: v[1] }; })]);
  } });
})();
