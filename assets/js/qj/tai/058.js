// kit: pan
/* 058 看五星捷诀 · 十一颗星先盖住八颗，只拖主、生、煞三颗。亮的宫是强宫，暗的宫是弱宫。
   命都立在寅：命主木，妻落申（主水），子落戌（主火），正合书中所举。 */
(function () {
  'use strict';
  var G = window.GJT, X = G.xing, M = '寅';
  var ju = {
    san:  { at: '058-003', q: '只取三星为主，休咎了然', go: [0, { 木: '丑', 水: '午', 金: '未' }] },
    fu:   { at: '058-003', q: '木为命主，坐四正，高强实地', go: [0, { 木: '巳', 水: '亥', 金: '酉' }] },
    jin:  { at: '058-003', q: '金为煞，入空脱之地，或陷弱之宫，并作富贵而推', go: [0, { 木: '巳', 水: '亥', 金: '酉' }] },
    pin:  { at: '058-001', q: '倘难仇忌飞强得时，命身恩用居弱，则断之贫夭', go: [0, { 木: '未', 水: '子', 金: '巳' }] },
    qi:   { at: '058-006', q: '水星得地，逢生坐实，则妻贤貌美，内助荣夫', go: [1, { 水: '申', 金: '辰', 土: '酉' }] },
    qip:  { at: '058-006', q: '或水星坐空脱之地，逢煞星同行', go: [1, { 水: '午', 金: '丑', 土: '午' }] },
    zi:   { at: '058-007', q: '火星逢生坐实，则荫双男，俊秀英豪', go: [2, { 火: '戌', 木: '寅', 水: '酉' }] },
    zip:  { at: '058-007', q: '火若虚脱，或逢煞', go: [2, { 火: '子', 木: '巳', 水: '酉' }] }
  };
  /* san：主 生 煞 */
  var T = [
    { t: '问命', gong: '命宫', san: '木水金', w: '把木拖进亮的宫，水拖到能照着木的地方，金赶进暗的宫。', s: { 木: '未', 水: '子', 金: '巳' } },
    { t: '问妻', gong: '妻妾', san: '水金土', w: '妻宫在申，主星换成水。把水拖进亮处，让土离开它。', s: { 水: '午', 金: '丑', 土: '午' } },
    { t: '问子', gong: '男女', san: '火木水', w: '子宫在戌，主星换成火。把火拖进亮处，让木照着它。', s: { 火: '子', 木: '巳', 水: '子' } }
  ];
  function qiang(z) { return X.qiang(X.renAt(M, z)); }
  /* 三颗各自合不合：主坐强宫；生与主同宫、三合或相对；煞在弱宫（问命），或不与主同行（问妻、问子） */
  function kan(t, at) {
    var k = T[t].san, z = at[k[0]], s = at[k[1]], h = at[k[2]];
    return { zhu: qiang(z), sheng: s === z || X.fang(z).indexOf(s) >= 0, sha: t ? h !== z : !qiang(h) };
  }
  function duan(t, at) {
    var q = kan(t, at), k = T[t].san, all = q.zhu && q.sheng && q.sha;
    if (t === 0) {
      if (all) return { c: 1, zi: '富贵', b: '作富贵推', p: '主星坐得稳，又有水来生，金落在弱处伤不着它。书里凭这三样就作富贵推。', j: ['fu', 'jin'] };
      if (!q.zhu && !q.sha) return { c: -1, zi: '贫薄', b: '煞强主弱', p: '木落在弱宫，金反倒占了强处。' + (q.sheng ? '水虽然来生，也扭不过大局。' : '先把两颗调个位置。'), j: ['pin'] };
      if (q.zhu && q.sha) return { c: 0, zi: '将成', b: '差生星来助', p: '主强煞弱，已经站住了。再让水照着木，书里说这样为妙。', j: ['san'] };
      return q.zhu ? { c: 0, zi: '未定', b: '主煞都强', p: '木站住了，金也得地，书里没写这一格。把金赶进弱宫再看。', j: ['san'] }
        : { c: 0, zi: '未定', b: '主星先弱了', p: '金已经伤不了人，可是木自己坐得不稳，书里没写这一格。', j: ['san'] };
    }
    var ren = t === 1 ? '妻' : '子';
    if (all) return { c: 1, zi: '得力', b: t === 1 ? '内助得力' : '子息俊秀', p: '还是那三颗的看法：' + k[0] + '坐实，' + k[1] + '来生，' + k[2] + '不同行。', j: [t === 1 ? 'qi' : 'zi'] };
    if (t === 1 ? !q.zhu && !q.sha : !q.zhu || !q.sha) return { c: -1, zi: '受损', b: t === 1 ? '妻星受损' : '子星受损', p: t === 1 ? '水坐在弱处，土又来同行，书里断不和。' : !q.zhu && !q.sha ? '火坐在弱处，水又来同行，两样都占了。' : q.zhu ? '火虽坐实，水来同行，也算受损。' : '火坐在弱处，没有根底。这里和空亡同看。', j: [t === 1 ? 'qip' : 'zip'] };
    return { c: 0, zi: '未定', b: '一好一坏', p: '书里只写了两头：三样都合是得力，' + (t === 1 ? '主弱又逢煞是受损' : '主弱或逢煞是受损') + '。' + (!q.sheng ? '现在缺' + k[1] + '来生。' : '现在' + (q.zhu ? k[2] + '还跟着' + ren + '星。' : k[0] + '还在弱处。')), j: [t === 1 ? 'qi' : 'zi'] };
  }

  function init(el, api) {
    var tab = 0;
    el.innerHTML = '<div class="t-tabs"></div><p class="gt-wen"></p><div class="p"></div><div class="san"></div><div class="gt-jie" aria-live="polite"></div>';
    var $ = function (q) { return el.querySelector(q); };
    var P = api.pan($('.p'), { stars: T[0].s, ming: M, drag: true, hint: '木', onChange: draw });
    /* 八颗客曜：进来时露一下面，随即盖住，只剩一点 */
    P.g.innerHTML = '<g class="ke">' + [['日', '午', 62], ['月', '卯', 48], ['火', '辰', 78], ['土', '戌', 62], ['气', '申', 50], ['孛', '丑', 62], ['罗', '亥', 84], ['计', '未', 84]].map(function (k, i) {
      var q = P.xy(k[1], k[2]);
      return '<g transform="translate(' + q.x.toFixed(1) + ' ' + q.y.toFixed(1) + ')"><circle class="d" r="3"/><g class="m" style="animation-delay:' + (i * .09 + .5) + 's"><circle r="13"/><text>' + k[0] + '</text></g></g>';
    }).join('') + '</g>';

    var tag = document.createElementNS('http://www.w3.org/2000/svg', 'g');
    tag.setAttribute('class', 'tag'); tag.innerHTML = '<circle r="12"/><text></text>'; P.top.appendChild(tag);

    function draw() {
      var at = P.get().at, t = T[tab], k = t.san, q = kan(tab, at), R = duan(tab, at), m = {}, L = [];
      G.ZHI.split('').forEach(function (z) { m[z] = qiang(z) ? 'on' : 'dim'; });
      var z0 = X.renGong(M, t.gong);
      m[z0] += ' ' + (R.c > 0 ? 'good' : R.c < 0 ? 'bad' : 'at');
      if (q.sheng) L.push({ a: k[1], b: k[0], kind: 'sheng' });
      if (!q.sha) L.push({ a: k[2], b: k[0], kind: 'ke' });
      P.star();
      P.star(k[0], { cls: 'is-zhu' + (q.zhu ? '' : ' is-shang'), lab: '主' }); P.star(k[1], { lab: '生' }); P.star(k[2], { cls: q.sha && !tab ? 'is-shang' : '', lab: '煞' });
      P.mark(m).lines(L).center({ t: R.zi, cls: R.c > 0 ? 'good' : R.c < 0 ? 'bad' : 'dim' });
      $('.san').innerHTML = [['主', k[0], q.zhu, '坐强宫', '落弱宫'], ['生', k[1], q.sheng, '照着主', '照不到'], ['煞', k[2], q.sha, tab ? '不同行' : '落弱宫', tab ? '同行' : '占强宫']].map(function (x) {
        return '<span class="' + (x[2] ? 'good' : 'bad') + '"><i>' + x[0] + '</i>' + x[1] + x[x[2] ? 3 : 4] + '</span>';
      }).join('');
      $('.gt-jie').innerHTML = '<b class="' + (R.c > 0 ? 'good' : R.c < 0 ? 'bad' : 'dim') + '">' + R.b + '</b><p>' + R.p + '</p>';
      api.light(R.j);
    }
    function open(i, at) {
      tab = i;
      $('.t-tabs').innerHTML = api.tabs(T.map(function (t) { return t.t; }), i, 'data-t');
      $('.gt-wen').textContent = T[i].w;
      var q = P.xy(X.renGong(M, T[i].gong), P.R.ming);
      tag.setAttribute('transform', 'translate(' + q.x.toFixed(1) + ' ' + q.y.toFixed(1) + ')'); tag.style.opacity = i ? 1 : 0; tag.lastChild.textContent = i === 1 ? '妻' : '子';
      P.hint(); P.set({ stars: Object.assign({}, T[i].s, at) });
      draw();
    }
    el.addEventListener('click', function (ev) {
      var t = ev.target.closest('[data-t]');
      if (!t) return;
      open(+t.dataset.t); P.hint(T[tab].san[0]);
      $('[data-t="' + tab + '"]').focus({ preventScroll: true });
    });
    open(0); P.hint('木');
    return { go: function (v) { open(v[0], v[1]); } };
  }

  function test(ok) {
    var Z = G.ZHI.split(''), W = { 1: '水', 2: '火' };
    ok(G.GONG[M] === '木' && G.GONG[X.renGong(M, '妻妾')] === '水' && G.GONG[X.renGong(M, '男女')] === '火', '三宫宫主');
    ok(Z.filter(qiang).length === 7, '七强');
    T.forEach(function (t, i) {
      var k = t.san, seen = {};
      ok(G.SHENG[k[1]] === k[0] && G.KE[k[2]] === k[0] && (!i || k[0] === W[i]), t.t + ' 主生煞');
      Z.forEach(function (a) { Z.forEach(function (b) { Z.forEach(function (c) { var at = {}; at[k[0]] = a; at[k[1]] = b; at[k[2]] = c; var R = duan(i, at); seen[R.c] = 1; if (!R.b || !R.j.every(function (x) { return ju[x]; })) ok(0, t.t + a + b + c + ' 无断'); }); }); });
      ok(seen[1] && seen[-1] && seen[0], t.t + ' 三样断都到得了');
      ok(duan(i, t.s).c === -1, t.t + ' 起局宜凶');
    });
    Object.keys(ju).forEach(function (k) { ok(duan(ju[k].go[0], ju[k].go[1]).j.indexOf(k) >= 0, k + ' 去处不点亮本句'); });
  }
  G.def('058', { zhi: '先只看三颗：主星要强，生星要近，煞星要弱。', ju: ju, init: init, test: test });
})();
