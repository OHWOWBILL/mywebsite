// kit: pan
/* 029 入门四十四看法 · 一张盘，拖命主木一颗，七层看法同时跟着变。
   七层次序是这里排的：先看它在哪（强弱），再分恩难，再看同宫、对照、三合、两旁四条来路，末了看难星有没有救。
   盘是拟的：命在寅，命主木；日辰、水巳、月卯、金午、火申、孛子。 */
(function () {
  'use strict';
  var G = window.GJT, X = G.xing, M = '寅', XING = { 日: '辰', 水: '巳', 月: '卯', 金: '午', 火: '申', 孛: '子' };
  var ju = {
    qiang: { at: '029-010', q: '居强宫者旺', go: [0, '辰'] },
    ruo:   { at: '029-012', q: '临弱宫者衰', go: [0, '未'] },
    sheng: { at: '029-017', q: '须是他来生我者吉', go: [1, '巳'] },
    ke:    { at: '029-019', q: '切忌他来克我者也', go: [1, '午'] },
    shou:  { at: '029-088', q: '守吉星则吉，守凶星则凶', go: [2, '巳'] },
    dui:   { at: '029-025', q: '对照吉则吉，对照凶则凶', go: [3, '子'] },
    he:    { at: '029-027', q: '合拱吉则吉，合拱凶则凶', go: [4, '戌'] },
    jia:   { at: '029-072', q: '有情夹者吉，无情夹者凶', go: [5, '辰'] },
    zhi:   { at: '029-021', q: '谓金克木，得火制', go: [6, '寅'] },
    hua:   { at: '029-023', q: '谓金克木，得水化', go: [6, '午'] },
    zhi2:  { at: '029-022', q: '谓制伏其伤我之人', go: [6, '戌'] }
  };
  var CENG = [
    { t: '强弱', w: '拖木，先看它落在强宫还是弱宫。' },
    { t: '恩难', w: '盘上别的星，先分清谁生木，谁克木。' },
    { t: '同宫', w: '拖木，看它和谁住在一起。' },
    { t: '对照', w: '拖木，看正对面站着谁。' },
    { t: '三合', w: '拖木，看三合两宫照来的是谁。' },
    { t: '两旁', w: '拖木，看左右两边被谁夹住。' },
    { t: '救应', w: '拖木去碰金，看火来不来制、水来不来化。' }
  ];
  function zai(z) { return Object.keys(XING).filter(function (k) { return XING[k] === z; }); }
  function lei(k) { return k === '日' ? '' : X.lei(k, '木'); }
  function yi(a) {   // 一批星对木：v 吉 1 凶 -1 平 0
    var en = a.filter(function (k) { return lei(k) === '恩'; }), nan = a.filter(function (k) { return lei(k) === '难'; });
    return { en: en, nan: nan, v: nan.length ? (en.length ? 0 : -1) : en.length ? 1 : 0 };
  }
  /* 七层一起算。返回 [吉凶, 结, 理, 句, 来的星] */
  function suan(z) {
    var ren = X.renAt(M, z), q = X.qiang(ren), d = zai(X.duigong(z)), s = zai(z), h = X.sanhe(z).reduce(function (a, c) { return a.concat(zai(c)); }, []);
    var j = X.jia(z).map(zai), all = s.concat(d, h), jin = all.indexOf('金') >= 0, huo = all.indexOf('火') >= 0, shui = all.filter(function (k) { return lei(k) === '恩'; });
    var kong = X.duigong(z);
    function lu(a, where, key, none) {
      var y = yi(a), n = a.join('、');
      return [y.v, !a.length ? none : n + where, !a.length ? '这一路没有来的，往下一层看。' : (y.en.length ? y.en.join('、') + '生木，是恩。' : '') + (y.nan.length ? '金克木，是难。' : '') +
        (a.indexOf('火') >= 0 ? '木去生火，不算恩也不算难。' : '') + (a.indexOf('日') >= 0 ? '日不在木的恩难里，这里不断。' : ''), [key], a];
    }
    var R = [
      [q ? 1 : -1, ren + (q ? '，强宫' : '，弱宫'), q ? '命主落强宫，站得住。' : ren === '迁移' ? '五弱之一。书里又说它近强，因为和命宫相对。' : '五弱之一，先天就少一口气。', [q ? 'qiang' : 'ruo'], []],
      [0, '水、月、孛是恩，金是难', '水生木，月与孛也属水；金克木。火和日先放着。', ['sheng', 'ke'], []],
      lu(s, '同宫', 'shou', '独住一宫'),
      lu(d, '在对面', 'dui', '对面空着'),
      lu(h, '从三合照来', 'he', '三合没有星')
    ];
    if (j[0].length && j[1].length) {
      var y = yi(j[0].concat(j[1])), good = !y.nan.length && y.en.length;
      R.push([y.nan.length ? -1 : 1, j[0].join('') + '、' + j[1].join('') + '夹木', good ? '两边都生它，是有情。' : '有一边是难星，算不得有情。', ['jia'], j[0].concat(j[1])]);
    } else R.push([0, '夹不成', j[0].length || j[1].length ? '只有一边有星，两旁都有才叫夹。' : '左右都空。', ['jia'], j[0].concat(j[1])]);
    R.push(!jin ? [0, '不用救', '金没有照到木，这一层可以略过。', ['zhi2'], []] :
      huo && shui.length ? [1, '有制又有化', '火克住金，' + shui.join('、') + '又把金引去生木。', ['zhi', 'hua'], ['金', '火'].concat(shui)] :
      huo ? [1, '火来制金', '火也照到这里，克住金，木就脱身。', ['zhi'], ['金', '火']] :
      shui.length ? [1, shui.join('、') + '来化金', '金去生' + shui.join('、') + '，' + shui.join('、') + '再来生木，恶变成善。', ['hua'], ['金'].concat(shui)] :
      [-1, '没有救', '金照到木，能制能化的都没照到这里。', ['zhi2'], ['金']]);
    return R;
  }

  function init(el, api) {
    var c = 0, last;
    el.innerHTML = '<div class="kf-ceng" role="tablist"></div><p class="gt-wen"></p><div class="p"></div><div class="gt-jie" aria-live="polite"></div>';
    var $ = function (q) { return el.querySelector(q); };
    var P = api.pan($('.p'), { stars: Object.assign({ 木: '未' }, XING), ming: M, ren: true, drag: '木', hint: '木', onChange: draw });
    $('.kf-ceng').innerHTML = CENG.map(function (x, i) { return '<button type="button" role="tab" data-c="' + i + '">' + x.t + '<i></i></button>'; }).join('');
    function draw() {
      var z = P.get().at.木, A = suan(z), R = A[c], mk = {}, L = [], show = R[4];
      [].forEach.call(el.querySelectorAll('[data-c]'), function (b, i) {
        b.setAttribute('aria-selected', i === c);
        b.className = ['bad', '', 'good'][A[i][0] + 1];
      });
      $('.gt-wen').textContent = CENG[c].w;
      P.star();
      P.star('木', { cls: 'is-zhu', lab: '命主' });
      Object.keys(XING).forEach(function (k) {
        if (c === 1) P.star(k, { lab: lei(k) === '恩' || lei(k) === '难' ? lei(k) : '', cls: lei(k) === '恩' || lei(k) === '难' ? '' : 'is-dim' });
        else if (show.indexOf(k) < 0) P.star(k, { cls: 'is-dim' });
      });
      var V = function (v) { return v > 0 ? 'good' : v < 0 ? 'bad' : 'on'; };
      if (c === 0) { api.ZHI.split('').forEach(function (g) { mk[g] = X.qiang(X.renAt(M, g)) ? 'good1' : 'dim'; }); mk[z] = R[0] > 0 ? 'good3' : 'bad'; }
      if (c === 1) Object.keys(XING).forEach(function (k) { if (lei(k) === '恩') L.push({ a: k, b: '木', kind: 'sheng' }); if (lei(k) === '难') L.push({ a: k, b: '木', kind: 'ke' }); });
      if (c === 2) mk[z] = V(R[0]);
      if (c === 3) { mk[z] = 'at'; mk[X.duigong(z)] = V(R[0]); L = [{ a: show[0] || X.duigong(z), b: '木', kind: 'chong', good: R[0] >= 0, dim: !R[0] }]; }
      if (c === 4) { mk[z] = 'at'; X.sanhe(z).forEach(function (g) { var a = zai(g), v = yi(a).v; mk[g] = V(v); L.push({ a: a[0] || g, b: '木', kind: 'gong', bad: v < 0, dim: !v }); }); }
      if (c === 5) { mk[z] = 'at'; X.jia(z).forEach(function (g) { mk[g] = R[0] ? V(yi(zai(g)).v) : 'on'; if (R[0]) L.push({ a: zai(g)[0], b: '木', kind: 'jia', bad: yi(zai(g)).v < 0 }); }); }
      if (c === 6 && show.length) {
        var jiu = R[0] > 0; mk[z] = V(R[0]);
        if (show.indexOf('火') >= 0) L.push({ a: '火', b: '金', kind: 'ke' });
        show.forEach(function (k) { if (lei(k) === '恩') { L.push({ a: '金', b: k, kind: 'sheng' }); L.push({ a: k, b: '木', kind: 'sheng' }); } });
        L.push({ a: '金', b: '木', kind: 'ke', off: jiu });
      }
      P.mark(mk).lines(L);
      $('.gt-jie').innerHTML = '<b class="' + ['bad', '', 'good'][R[0] + 1] + '">' + R[1] + '</b><p>' + R[2] + '</p>';
      var key = c + R[3].join() + z; if (key !== last) { last = key; api.light(R[3]); }
    }
    el.addEventListener('click', function (ev) { var t = ev.target.closest('[data-c]'); if (t) { c = +t.dataset.c; draw(); } });
    draw();
    return { go: function (v) { c = v[0]; P.hint().set({ at: { 木: v[1] } }); draw(); } };
  }

  function test(ok, text) {
    ok(G.GONG[M] === '木', '命主');
    var qi = X.REN.filter(X.qiang);
    ok(qi.length === 7 && ['命宫', '官禄', '田宅', '妻妾', '男女', '福德', '财帛'].every(function (n) { return qi.indexOf(n) >= 0; }), '七强与 029-009 不合');
    ok(X.zhou(XING.日, M) === '昼' && X.zhou('酉', M) === '夜', '昼夜');
    var seen = {};
    G.ZHI.split('').forEach(function (z) {
      var A = suan(z); ok(A.length === CENG.length && A.every(function (r) { return r.length === 5 && r[1] && r[2]; }), z + ' 缺层');
      A.forEach(function (r, i) { seen[i + '' + r[0]] = z; r[3].forEach(function (k) { ok(ju[k], k); }); });
    });
    ok(seen['01'] && seen['0-1'] && seen['21'] && seen['2-1'] && seen['31'] && seen['3-1'] && seen['41'] && seen['4-1'] && seen['51'] && seen['5-1'] && seen['61'] && seen['6-1'], '每层两面 ' + Object.keys(seen).join());
    Object.keys(ju).forEach(function (k) { var A = suan(ju[k].go[1])[ju[k].go[0]]; ok(A[3].indexOf(k) >= 0, k + ' 去处不对 ' + A[1]); });
  }
  G.def('029', { zhi: '断一颗星，先看它在哪，再看谁来生它克它。', ju: ju, init: init, test: test });
})();
