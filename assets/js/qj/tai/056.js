/* 056 生克制化 · 生克台
   五行各据一位，外圈相生、内星相克，位置始终不动。点一颗进垣、再点出垣，看这一局活不活。
   每一局把「添进哪一颗会怎样」逐条写死，都照原文；原文没有的道理标「通用」。 */
(function () {
  'use strict';
  var G = window.GJT;
  var P = { 火: [180, 46], 土: [306, 138], 金: [258, 286], 水: [102, 286], 木: [54, 138] };

  var ju = {
    en:    { at: '056-001', q: '凡命以生者为恩，克者为难，制难为用，党难为仇', go: [0, ''] },
    zhi:   { at: '056-006', q: '得用以制其克者，其凶可免', go: [0, '土'] },
    hua:   { at: '056-006', q: '得恩以化其克者，反凶为吉', go: [0, '木'] },
    xzq:   { at: '056-006', q: '又有制而不能制者，先制其制也', go: [1, '金'] },
    bzz:   { at: '056-007', q: '假如火命用土以制水，而先有木以克土，则土不能以制水矣', go: [1, ''] },
    bkqk:  { at: '056-009', q: '或火来入垣，反为木生火，而火生土，则土却能克水矣', go: [1, '火'] },
    jfh:   { at: '056-009', q: '如金逢火制，本不能以生水者也', go: [2, ''] },
    bsqs:  { at: '056-009', q: '或土来入垣，反火生土，而土生金，则金却能生水矣', go: [2, '土'] },
    szbs:  { at: '056-007', q: '或木被金伤之重者，木金无气，不受水生', go: [3, '金'] },
    szbs2: { at: '056-007', q: '或水被土伤之甚者，水即无气，不能生木', go: [3, '土'] },
    kzbk:  { at: '056-007', q: '水得金生之力者，水星乘旺，土不能克', go: [4, '金'] },
    kzbk2: { at: '056-007', q: '或土被木克之甚者，土既受伤，无力克水', go: [4, '木'] },
    qie:   { at: '056-011', q: '若水与气同宫，则水往生气，而不来生其所生之木', go: [5, '气'] },
    qie0:  { at: '056-011', q: '故必无气以窃生，则水来生木，而能生其所生矣', go: [5, ''] },
    luo:   { at: '056-011', q: '若水与罗同宫，则水去克罗，而不克其所克之火', go: [6, '罗'] },
    luo0:  { at: '056-011', q: '故惟无罗以敌煞，则水来克火，斯能克其所克之火矣', go: [6, ''] },
    mai:   { at: '093-002', q: '金赖土生，土多金埋', go: [7, '土土'] }
  };

  /* 每局：on 原来在垣的，zhu 命主，cai 可点的；r[添的] = 名、吉凶、线、受伤者、话、句、tong 通用名
     线：'水>木' 生、'水×火' 克，前加「-」即断了 */
  var JU = [
    { t: '火逢水克', w: '火为命主，水来克它。添一颗，把火救下来。', zhu: '火', on: '水火', r: {
      '':  { l: '水×火', h: '', b: '火受克', s: '水是火的难星，眼下没有东西拦它。', j: ['en'] },
      土:  { ok: 1, n: '制', l: '土×水 -水×火', h: '水', b: '制住水', s: '土克水，水自顾不暇，克不到火。土替火挡难，叫「用」。', j: ['zhi'] },
      木:  { ok: 1, n: '化', l: '水>木 木>火 -水×火', h: '', b: '水化成恩', s: '水去生木，木来生火，原来的克绕一步成了生。木是火的「恩」。', j: ['hua'], g: '贪生忘克' },
      金:  { n: '党难', l: '金>水 水×火', h: '火', b: '水更凶', s: '金生水，是帮着难星来欺火，叫「仇」。', j: ['en'] } } },
    { t: '土不制水', w: '火用土挡水，偏有木先克住土。再添一颗，让土重新挡得住。', zhu: '火', on: '水火土木', r: {
      '':  { l: '木×土 -土×水 水×火', h: '土', b: '土无力', s: '土被木伤，挡不住水，火仍受克。', j: ['bzz'] },
      金:  { ok: 1, n: '先制其制', l: '金×木 -木×土 土×水 -水×火', h: '木水', b: '土又能制水', s: '毛病不在水，在木。先拿金制住木，土就腾出手来。', j: ['xzq'] },
      火:  { ok: 1, n: '不克却克', l: '木>火 火>土 土×水 -木×土 -水×火', h: '水', b: '土又能制水', s: '火星入垣，木去生火，火去生土。本来克不动的，又克得动了。', j: ['bkqk'], g: '贪生忘克' } } },
    { t: '金不生水', w: '水为命主，靠金来生，金却被火制住。添一颗，让金再生水。', zhu: '水', on: '金水火', r: {
      '':  { l: '火×金 -金>水', h: '金', b: '金生不出水', s: '金受了火的克，自己无力，水等不到它来生。', j: ['jfh'] },
      土:  { ok: 1, n: '不生却生', l: '火>土 土>金 金>水 -火×金', h: '', b: '金又生水', s: '土夹在火与金中间，火去生土，土来生金，金就有力生水。', j: ['bsqs'], g: '贪生忘克' },
      木:  { n: '党难', l: '木>火 火×金 -金>水', h: '金', b: '火更旺', s: '木生火，等于给克金的那一边添柴。', j: ['jfh', 'en'] } } },
    { t: '水来生木', w: '水生木，本来是好事。反过来，添一颗让它生不成。', zhu: '木', on: '水木', fan: 1, r: {
      '':  { ok: 0, good: 1, l: '水>木', h: '', b: '木得生', s: '水是木的恩星。', j: ['en'] },
      金:  { ok: 1, n: '生中不生', l: '金×木 -水>木', h: '木', b: '木受不了生', s: '木被金伤重了，自己无气，水送来也接不住。要伤得重才算：金轻，水还能把它化去。', j: ['szbs'] },
      土:  { ok: 1, n: '生中不生', l: '土×水 -水>木', h: '水', b: '水拿不出来', s: '水被土伤得厉害，自己无气，没有余力生木。', j: ['szbs2'] },
      火:  { good: 1, l: '水>木 木>火', h: '', b: '木仍得生', s: '木多了一处去处，水照样生它。', j: ['en'] } } },
    { t: '土来克水', w: '水为命主，土来克它。添一颗，让土克不成。', zhu: '水', on: '土水', r: {
      '':  { l: '土×水', h: '', b: '水受克', s: '土是水的难星。', j: ['en'] },
      金:  { ok: 1, n: '克中不克', l: '土>金 金>水 -土×水', h: '', b: '水乘旺', s: '水有金生，力气足了，土克不动它。', j: ['kzbk'], g: '贪生忘克' },
      木:  { ok: 1, n: '克中不克', l: '木×土 -土×水', h: '土', b: '土没力气', s: '土先被木伤了，轮不到它去克水。', j: ['kzbk2'] },
      火:  { n: '党难', l: '火>土 土×水', h: '水', b: '土更重', s: '火生土，是帮难星的仇。', j: ['en'] } } },
    { t: '气来窃生', w: '水生木。把紫气放进水的同宫，再拿开，看水往哪里去。', zhu: '木', on: '水木', yu: ['气', '水', '木'], r: {
      '':  { good: 1, l: '水>木', h: '', b: '水来生木', s: '没有余奴分走，水专心生木。', j: ['qie0'] },
      气:  { n: '窃生', l: '水>气 -水>木', h: '', b: '木落了空', s: '紫气是木的余气，和水同宫，离得最近，水先生了它。', j: ['qie'] } } },
    { t: '罗来敌煞', w: '水克火。把罗睺放进水的同宫，再拿开。', zhu: '火', on: '水火', yu: ['罗', '水', '火'], r: {
      '':  { l: '水×火', h: '', b: '火受克', s: '没有罗睺在前头顶着，水直接克到火。', j: ['luo0'] },
      罗:  { ok: 1, n: '敌煞', l: '水×罗 -水×火', h: '', b: '罗替火受了', s: '罗睺是火的余气，和水同宫，水先去克它，火反而脱身。', j: ['luo'] } } },
    { t: '土多金埋', w: '土生金。一层一层把土加上去。', zhu: '金', on: '土金', lei: '土', r: {
      '':   { good: 1, l: '土>金', h: '', b: '金得生', s: '土是金的恩星，不多不少。', j: ['en'] },
      土:   { good: 1, l: '土>金', h: '', b: '土厚金沉', s: '还在生，可土已经比金重了。', j: [] },
      土土: { n: '恩多反害', l: '-土>金', h: '金', b: '金被埋了', s: '生它的太多，反把它压住，救的路子也就变了：不是再添恩，是要减土。', j: ['mai'], g: '母慈灭子' } } }
  ];

  function init(el, api) {
    var at = 0, add = '', did = {};
    el.innerHTML = '<div class="t-tabs"></div><p class="gt-wen"></p><div class="gt-stage"><svg viewBox="0 -4 360 340" role="group" aria-label="五行生克"></svg></div><div class="gt-jie" aria-live="polite"></div><div class="sk-ming"></div>';
    var tabs = el.querySelector('.t-tabs'), wen = el.querySelector('.gt-wen'), svg = el.querySelector('svg'), jie = el.querySelector('.gt-jie'), ming = el.querySelector('.sk-ming');

    function pos(c, J) {
      if (J.yu && c === J.yu[0]) { var p = P[J.yu[1]]; return { x: p[0] - 2, y: p[1] - 62, r: 17 }; }
      return { x: P[c][0], y: P[c][1], r: 25 };
    }
    function draw() {
      var J = JU[at], R = J.r[add], s = api.DEFS;
      tabs.innerHTML = api.tabs(JU.map(function (j) { return j.t; }), at, 'data-j');
      wen.textContent = J.w;
      var all = '木火土金水'.split('');
      if (J.yu) all.push(J.yu[0]);
      if (J.yu) {   // 同宫：圈在一处
        var w = P[J.yu[1]];
        s += '<rect class="sk-gong" x="' + (w[0] - 42) + '" y="' + (w[1] - 90) + '" width="82" height="126" rx="41"/>';
      }
      R.l.split(' ').forEach(function (x) {
        var off = x[0] === '-'; if (off) x = x.slice(1);
        s += api.link(pos(x[0], J), pos(x[2], J), { kind: x[1] === '>' ? 'sheng' : 'ke', off: off });
      });
      all.forEach(function (c) {
        var yu = J.yu && c === J.yu[0], in0 = J.on.indexOf(c) >= 0, added = add.indexOf(c) >= 0, p = pos(c, J);
        var can = J.yu ? yu : J.lei ? c === J.lei : J.r[c] !== undefined, here = in0 || added;
        if (!here && !can) { s += '<g class="gt-node sk-no wx-' + c + '"><circle cx="' + p.x + '" cy="' + p.y + '" r="5"/></g>'; return; }
        var n = J.lei === c ? add.length : (in0 && added ? 1 : 0), lay = '';
        for (var i = n; i > 0; i--) lay += '<circle cx="' + p.x + '" cy="' + p.y + '" r="' + (p.r + i * 8) + '"/>';
        s += '<g class="gt-node wx-' + (c === '气' ? '木' : c === '罗' ? '火' : c) + (here ? '' : ' is-ying') + (R.h.indexOf(c) >= 0 ? ' is-shang' : '') + '"' +
          (can ? ' data-go="' + c + '" role="button" tabindex="0" aria-pressed="' + added + '" aria-label="' + (added ? '拿开' : '添') + c + '"' : '') + '>' + lay +
          (can ? '<circle class="sk-hit" cx="' + p.x + '" cy="' + p.y + '" r="34"/>' : '') +
          '<circle cx="' + p.x + '" cy="' + p.y + '" r="' + p.r + '"/>' + (J.zhu === c ? '<circle class="zhu" cx="' + p.x + '" cy="' + p.y + '" r="' + (p.r + 4) + '"/>' : '') +
          '<text x="' + p.x + '" y="' + p.y + '"' + (yu ? ' style="font-size:16px"' : '') + '>' + c + '</text>' +
          (J.zhu === c ? '<text class="lab" x="' + p.x + '" y="' + (c === '火' ? p.y - 38 : p.y + 41) + '">命主</text>' : '') + '</g>';
      });
      svg.innerHTML = s;
      var good = R.good || (R.ok && !J.fan);
      jie.innerHTML = '<b class="' + (good ? 'good' : 'bad') + '">' + R.b + '</b>' + (R.n ? '<span>' + R.n + '</span>' : '') + (R.g ? '<span class="gt-tong">' + R.g + ' · 通用</span>' : '') + '<p>' + R.s + '</p>';
      if (R.n && add) did[R.n] = [at, add];
      if (R.g) did[R.g] = [at, add];
      var names = Object.keys(did);
      ming.innerHTML = names.length ? '<div class="gt-row"><span class="dim">已见</span>' + names.map(function (n) { return '<button type="button" data-n="' + n + '">' + n + '</button>'; }).join('') + '</div>' : '';
      api.light(R.j);
    }
    function tap(c) {
      var J = JU[at];
      if (J.lei) add = add.length >= 2 ? '' : add + c;
      else add = add === c ? '' : c;
      draw();
      var f = svg.querySelector('[data-go="' + c + '"]'); if (f) f.focus({ preventScroll: true });
    }
    el.addEventListener('click', function (ev) {
      var t = ev.target.closest('[data-j],[data-go],[data-n]');
      if (!t) return;
      if (t.dataset.j !== undefined) { at = +t.dataset.j; add = ''; draw(); }
      else if (t.dataset.go) tap(t.dataset.go);
      else go(did[t.dataset.n]);
    });
    svg.addEventListener('keydown', function (ev) {
      var t = ev.target.closest('[data-go]');
      if (t && (ev.key === 'Enter' || ev.key === ' ')) { ev.preventDefault(); tap(t.getAttribute('data-go')); }
    });
    function go(v) { at = v[0]; add = v[1]; draw(); }
    draw();
    return { go: go };
  }

  function test(ok) {
    JU.forEach(function (J, i) {
      Object.keys(J.r).forEach(function (a) {
        var R = J.r[a], here = J.on + a;
        R.l.split(' ').forEach(function (x) {
          x = x.replace('-', '');
          var w = function (c) { return c === '气' ? '木' : c === '罗' ? '火' : c; };
          ok(here.indexOf(x[0]) >= 0 && here.indexOf(x[2]) >= 0, J.t + a + ' 线 ' + x + ' 有星不在垣');
          ok((x[1] === '>' ? G.SHENG : G.KE)[w(x[0])] === w(x[2]), J.t + a + ' 线 ' + x + ' 生克不合');
        });
        R.j.forEach(function (k) { ok(ju[k], J.t + a + ' 无句 ' + k); });
      });
    });
    Object.keys(ju).forEach(function (k) { var g = ju[k].go; ok(JU[g[0]].r[g[1]], k + ' 去处不存在'); });
  }
  G.def('056', { zhi: '克它的未必真凶，要看有没有人来化、来制。', ju: ju, init: init, test: test });
})();
