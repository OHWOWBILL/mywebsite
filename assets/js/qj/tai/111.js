/* 111 寸金搜髓论 · 一条船。船身大小是日主旺弱，货是财官，运是半路来的帮手或添的货。
   后两题还是这条船：甲板上是露，舱里是藏；舱房两扇窗，一扇看妻，一扇看儿女。
   s：{ w 身旺, 财, 官 在船上 } | { w, y ''|身|财 } | { 官, 财, 煞 露1藏0, k 刚动的 } | { v 来的那样 } */
(function () {
  'use strict';
  var A = '111-001';
  var ju = {
    wang: { at: A, q: '四柱专论其财官，身旺财官多富贵', go: [0, { w: 1, 财: 1, 官: 1 }] },
    sun:  { at: A, q: '若还身旺财官损，只是朝求暮讨儿', go: [0, { w: 1, 财: 0, 官: 0 }] },
    yi:   { at: A, q: '身旺无依更迁祖', go: [0, { w: 1, 财: 0, 官: 0 }] },
    ruo:  { at: A, q: '财官旺而日主弱，运行身旺最为奇', go: [1, { w: 0, y: '身' }] },
    cai:  { at: A, q: '日主旺而财官弱，运入财官名利驰', go: [1, { w: 1, y: '财' }] },
    yin:  { at: A, q: '身旺印旺，破财不聚', go: [1, { w: 1, y: '身' }] },
    lu:   { at: A, q: '官喜露，露则清高', go: [2, { 官: 1, 财: 1, 煞: 1, k: '官' }] },
    cang: { at: A, q: '财要藏，藏则丰厚', go: [2, { 官: 0, 财: 0, 煞: 1, k: '财' }] },
    sha:  { at: A, q: '煞藏官露，恶隐善扬', go: [2, { 官: 1, 财: 0, 煞: 0, k: '煞' }] },
    xian: { at: A, q: '造化先须看日主，后把提纲看次第', go: [3, { v: '' }] },
    bi:   { at: A, q: '比助伤官旺，伤妻更损儿', go: [3, { v: '比劫' }] },
    zi:   { at: A, q: '官星若也逢生旺，更得长生班在时。子息聪明多俊秀', go: [3, { v: '长生' }] },
    ku:   { at: A, q: '财星入库主聚财，财星入库妻悭吝', go: [3, { v: '入库' }] }
  };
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
  function hull(w) { return w ? P('ke', 'M-122 0H122C118 22 106 40 92 44H-92C-106 40 -118 22 -122 0Z') + P('kw', 'M-116 14H116') : P('ke', 'M-62 0H62C60 16 52 28 44 30H-44C-52 28 -60 16 -62 0Z') + P('kw', 'M-58 10H58'); }
  function jian(k, t, c) { var w = t.length > 1 ? 52 : 40; return '<g class="huo ' + (c || '') + '" data-k="' + k + '" aria-label="' + k + '"><g class="m"><g class="d"><rect class="hit" x="-28" y="-44" width="56" height="52"/><rect class="xiang" x="' + -w / 2 + '" y="-34" width="' + w + '" height="34" rx="4"/><text y="-17">' + t + '</text></g></g></g>'; }
  function shui() { return P('shui', 'M0 150C20 144 34 156 54 150S90 144 108 150S144 156 162 150S198 144 216 150S252 156 270 150S306 144 324 150S350 154 360 150V232H0Z') + P('bo', 'M96 176q9 -6 18 0t18 0t18 0M250 170q9 -6 18 0t18 0M180 204q9 -6 18 0t18 0t18 0M290 200q9 -6 18 0t18 0'); }
  function an() { return P('an', 'M0 122H68V232H0Z') + P('kw', 'M0 142H68M0 166H68M0 190H68M0 214H68M30 122V142M48 142V166M20 166V190M50 190V214'); }
  function zui(a, b) { return [a, b].map(function (t, i) { return '<g class="zui" data-w="' + (1 - i) + '" aria-label="' + t + '"><rect class="hit" x="' + (i ? 284 : 208) + '" y="6" width="72" height="42"/><text x="' + (i ? 320 : 244) + '" y="26">' + t + '</text></g>'; }).join(''); }
  function at(g, x, y, a, lx, ly) { g.style.transform = 'translate(' + x + 'px,' + y + 'px) rotate(' + a + 'deg) translate(' + lx + 'px,' + ly + 'px)'; }
  /* 船吃多深：大船 0、1、2 件；小船 0、1、2、3 件 */
  function shen(w, n) { return w ? [210, [116, 124, 130, 134][n], [-3, 0, 0, 0][n]] : [210, [130, 137, 152, 168][n], [0, 1, 11, 16][n]]; }
  function chuan(K, w, c) {
    K.$$('.chuan').forEach(function (g) { at(g, c[0], c[1], c[2], 0, 0); });
    K.$('.chuan .b').classList.toggle('on', !!w); K.$('.chuan .s').classList.toggle('on', !w);
    K.$$('.zui').forEach(function (g) { var on = +g.dataset.w === w; g.classList.toggle('on', on); g.setAttribute('aria-pressed', on); });
  }
  function zuiOn(K) { K.$$('.zui').forEach(function (g) { K.tuo(g, null, function () { K.set({ w: +g.dataset.w }); }); }); }
  var CH = '<g class="chuan"><g class="b">' + hull(1) + '</g><g class="s">' + hull(0) + '</g></g>';

  var ti = [
    { t: '船与货', w: '船是日主，货是财官。把财和官搬上船，再换成身弱的小船看看。', s: { w: 1, 财: 0, 官: 0 },
      tu: function () { return CH + an() + shui() + P('an qian', 'M0 122H68V232H0Z') + jian('官', '官') + jian('财', '财') + zui('身旺', '身弱'); },
      on: function (K) {
        zuiOn(K);
        K.$$('.huo').forEach(function (g) { var k = g.dataset.k, f = function (v) { var o = {}; o[k] = v; K.set(o); }; K.tuo(g, function (p) { f(p.x > 96 ? 1 : 0); }, function () { f(1 - K.s[k]); }); });
      },
      draw: function (K) {
        var s = K.s, n = s.财 + s.官, c = shen(s.w, n); chuan(K, s.w, c);
        K.$$('.huo').forEach(function (g) { var k = g.dataset.k, i = k === '财' ? -1 : 1; if (s[k]) at(g, c[0], c[1], c[2], i * (s.w ? 34 : 24), 0); else at(g, 34, k === '财' ? 122 : 86, 0, 0, 0); });
      },
      duan: function (s) {
        var n = s.财 + s.官;
        if (s.w) return n === 2 ? { c: 'good', b: '载得稳', p: '船大，两件货都压得住，这才算是他的富贵。', j: ['wang'] }
          : n ? { b: '还装得下', p: '船大货少，力气没处使，等运里再送财官来。', j: ['cai'] }
          : { c: 'bad', b: '空船飘荡', p: '身旺却没有财官可依，到处跑，留不住东西。', j: ['yi', 'sun'] };
        return n === 2 ? { c: 'bad', b: '担不起', p: '货和刚才一样，只是船小了，富贵反成重压。', j: ['ruo'] }
          : n ? { b: '勉强浮着', p: '书里没写这一格。照同一个道理，身弱只担得动少的。', j: ['wang'], tong: 1 }
          : { b: '船小货空', p: '书里没写这一格。没有重压，也没有收成。', j: ['wang'], tong: 1 };
      } },
    { t: '半路来的运', w: '小船被货压沉了。从岸上拖一步运过去，看哪一步救得了它。', s: { w: 0, y: '' },
      tu: function () { return '<g class="chuan fa">' + P('fa', 'M-92 14H-56V30H-92ZM56 14H92V30H56Z') + P('kw', 'M-92 22H92') + '</g>' + CH + an() + shui() + P('an qian', 'M0 122H68V232H0Z') + '<g class="gu"></g>' + jian('身', '身旺', 'yun') + jian('财', '财官', 'yun') + '<text class="xiao" x="34" y="34">运</text>' + zui('身旺', '身弱'); },
      on: function (K) { zuiOn(K); K.$$('.huo').forEach(function (g) { var k = g.dataset.k; K.tuo(g, function (p) { K.set({ y: p.x > 96 ? k : K.s.y === k ? '' : K.s.y }); }, function () { K.set({ y: K.s.y === k ? '' : k }); }); }); },
      draw: function (K) {
        var s = K.s, n = (s.w ? 1 : 2) + (s.y === '财' ? 1 : 0), c = shen(s.w, n); if (!s.w && s.y === '身') c = [210, 128, 0]; if (s.w && s.y === '身') c = [210, 118, -2];
        chuan(K, s.w, c); K.$('.chuan.fa').classList.toggle('on', s.y === '身');
        var L = s.w ? ['财官'] : ['财', '官'], gu = K.$('.gu');
        gu.innerHTML = L.map(function (t, i) { return '<g transform="translate(' + (s.w ? -40 : i ? 24 : -24) + ' 0)"><rect class="xiang" x="' + (s.w ? -17 : -20) + '" y="' + (s.w ? -20 : -34) + '" width="' + (s.w ? 34 : 40) + '" height="' + (s.w ? 20 : 34) + '" rx="4"/>' + (s.w ? '' : '<text y="-17">' + t + '</text>') + '</g>'; }).join('');
        at(gu, c[0], c[1], c[2], 0, 0);
        K.$$('.huo').forEach(function (g) { var k = g.dataset.k; if (s.y !== k) at(g, 34, k === '财' ? 122 : 84, 0, 0, 0); else if (k === '财') at(g, c[0], c[1], c[2], s.w ? 30 : 0, s.w ? 0 : -36); else at(g, c[0], c[1], c[2], 0, s.w ? 62 : 72); });
      },
      duan: function (s) {
        if (!s.w) return s.y === '身' ? { c: 'good', b: '浮起来了', p: '货没有减，是船变大了。身弱的人要等身旺的运。', j: ['ruo'] }
          : s.y ? { c: 'bad', b: '压得更沉', p: '已经担不动，运里再送财官，只会更重。', j: ['ruo'], tong: 1 }
          : { c: 'bad', b: '正往下沉', p: '财官很旺，日主太弱，看得见，拿不动。', j: ['ruo'] };
        return s.y === '财' ? { c: 'good', b: '名利来了', p: '船本来就大，只等货来装。', j: ['cai'] }
          : s.y ? { c: 'bad', b: '船更空了', p: '已经身旺，再来帮身的，财更聚不住。', j: ['yin'] }
          : { b: '船大货少', p: '日主旺，财官弱。这回缺的是货。', j: ['cai'] };
      } },
    { t: '露与藏', w: '甲板上人人看得见，舱里看不见。三样都放反了，上下拖一拖。', s: { 官: 0, 财: 1, 煞: 1, k: '' },
      tu: function () { return P('ke', 'M30 104H330C324 150 308 184 286 190H74C52 184 36 150 30 104Z') + P('cang', 'M48 116H312C306 148 294 172 278 178H82C66 172 54 148 48 116Z') + '<text class="xiao" x="18" y="66">露</text><text class="xiao" x="18" y="150">藏</text>' + P('shui qian', 'M0 170C20 164 34 176 54 170S90 164 108 170S144 176 162 170S198 164 216 170S252 176 270 170S306 164 324 170S350 174 360 170V232H0Z') + ['官', '财', '煞'].map(function (k) { return jian(k, k); }).join(''); },
      on: function (K) { K.$$('.huo').forEach(function (g) { var k = g.dataset.k, f = function (v) { var o = { k: k }; o[k] = v; K.set(o); }; K.tuo(g, function (p) { f(p.y < 108 ? 1 : 0); }, function () { f(1 - K.s[k]); }); }); },
      draw: function (K) { var s = K.s; K.$$('.huo').forEach(function (g, i) { var k = g.dataset.k, dui = (k === '官') === !!s[k]; at(g, 104 + i * 76, s[k] ? 104 : 166, 0, 0, 0); g.classList.toggle('dui', dui); g.classList.toggle('cuo', !dui); }); },
      duan: function (s) {
        if (s.官 && !s.财 && !s.煞) return { c: 'good', b: '各得其所', p: '官在明处，财收在舱里，煞也压在底下。', j: ['sha', 'cang'] };
        if (s.k === '官') return s.官 ? { c: 'good', b: '官露清高', p: '官是名分，要亮出来才有用。', j: ['lu'] } : { c: 'bad', b: '官藏无名', p: '书里只说喜露，藏了便少了这份清高。', j: ['lu'], tong: 1 };
        if (s.k === '财') return s.财 ? { c: 'bad', b: '财露易夺', p: '摆在外头，比劫一来先抢它。', j: ['cang'], tong: 1 } : { c: 'good', b: '财藏丰厚', p: '收在舱里，别人夺不去。', j: ['cang'] };
        if (s.k) return s.煞 ? { c: 'bad', b: '煞露在外', p: '书里要煞藏着，凶气才不外扬。', j: ['sha'], tong: 1 } : { b: '煞藏住了', p: '坏的收起来，还要官露在上面，好的才显。', j: ['sha'] };
        return { c: 'bad', b: '三样都反了', p: '官在舱底没人看见，财和煞却摆在外头。', j: ['lu', 'cang'] };
      } },
    { t: '妻与儿女', w: '男命看财知妻，看官知儿女。从下面拖一样进舱，看哪扇窗有变。', s: { v: '' },
      tu: function () {
        return P('ke', 'M30 130H330C324 156 310 174 290 178H70C50 174 36 156 30 130Z') + P('fang', 'M70 130V52H290V130Z') + P('ding', 'M56 52C100 30 260 30 304 52Z') +
          [['妻', '财', 126], ['子', '官', 234]].map(function (a, i) {
            return '<g class="chuang c' + i + '" transform="translate(' + a[2] + ' 0)">' + P('kuang', 'M-36 122V86C-36 62 36 62 36 86V122Z') + P('ren', i ? 'M-16 122C-16 108 -9 103 0 103S16 108 16 122ZM0 84A9 9 0 0 1 0 102A9 9 0 0 1 0 84Z' : 'M-22 122C-22 103 -12 98 0 98S22 103 22 122ZM0 76A10 10 0 0 1 0 96A10 10 0 0 1 0 76ZM-9 76C-10 66 10 66 9 76C5 71 -5 71 -9 76Z') + P('suo', 'M-36 104H36M-6 98H6V112H-6Z') + P('lie', 'M-20 70L-8 84L-16 94L4 112M22 72L12 88L20 98') + '<text class="ming" x="-46" y="66">' + a[1] + '</text></g>';
          }).join('') + P('shui', 'M0 160C20 154 34 166 54 160S90 154 108 160S144 166 162 160S198 154 216 160S252 166 270 160S306 154 324 160S350 164 360 160V232H0Z') +
          ['比劫', '伤官', '长生', '入库'].map(function (k) { return jian(k, k); }).join('');
      },
      on: function (K) { K.$$('.huo').forEach(function (g) { var k = g.dataset.k; K.tuo(g, function (p) { if (p.y < 176) K.set({ v: k }); }, function () { K.set({ v: K.s.v === k ? '' : k }); }); }); },
      draw: function (K) {
        var v = K.s.v, L = { 比劫: ['huai', ''], 伤官: ['', 'huai'], 长生: ['', 'hao'], 入库: ['ku', ''] }[v] || ['', ''];
        K.$$('.huo').forEach(function (g, i) { at(g, 54 + i * 84, 222, 0, 0, 0); g.classList.toggle('yong', g.dataset.k === v); });
        [0, 1].forEach(function (i) { K.$('.c' + i).setAttribute('class', 'chuang c' + i + ' ' + L[i]); });
      },
      duan: function (s) {
        return { '': { b: '先主后客', p: '先看日主这条船，再看舱里两扇窗：财是妻，官是儿女。', j: ['xian'], tong: 1 },
          比劫: { c: 'bad', b: '妻窗受伤', p: '比劫克财，财是妻，所以先应在妻。', j: ['bi'], tong: 1 },
          伤官: { c: 'bad', b: '子窗受伤', p: '伤官克官，官是儿女，所以应在儿女。', j: ['bi'], tong: 1 },
          长生: { c: 'good', b: '儿女聪秀', p: '官星坐在长生上，有根有气，那扇窗就亮。', j: ['zi'] },
          入库: { b: '能聚，也吝', p: '财锁进库里，家底守得住，手也放得紧。', j: ['ku'] } }[s.v];
      } }
  ];
  window.GJT.def('111', { zhi: '财官是货，日主是船，船小就担不起。', ju: ju, init: tai(ti, 232), test: function (ok) {
    var W = [0, 1], a = [], b = [], c = [];
    W.forEach(function (w) { W.forEach(function (x) { W.forEach(function (y) { a.push({ w: w, 财: x, 官: y }); ['', '官', '财', '煞'].forEach(function (k) { c.push({ 官: w, 财: x, 煞: y, k: k }); }); }); }); ['', '身', '财'].forEach(function (y) { b.push({ w: w, y: y }); }); });
    he(ok, ti, ju, [a, b, c, ['', '比劫', '伤官', '长生', '入库'].map(function (v) { return { v: v }; })]);
    ok(ti[0].duan({ w: 1, 财: 1, 官: 1 }).c === 'good' && ti[0].duan({ w: 0, 财: 1, 官: 1 }).c === 'bad', '同样的货，身旺吉、身弱凶');
  } });
})();
