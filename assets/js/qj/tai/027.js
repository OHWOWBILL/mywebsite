// kit: pan
/* 027 吊冲秘诀 · 点一宫，它的三合与对宫三条路画出来；把星拖上去，看从哪条路进来。
   断语逐宫照歌诀与「释云」，原写的是飞入本宫；从三合吊来、对宫冲来照同一句看，标「通用」。命宫拟在寅。 */
(function () {
  'use strict';
  var G = window.GJT, X = G.xing, M = '寅';
  /* 每宫：可放的星签 [签, 吉1凶-1, 结, 理, 句键] */
  var BIAO = {
    命宫: [['财', 1, '主富', '福、田、财进来，都主富。', 'm1'], ['六害', -1, '劳碌', '六害进来，一生奔忙。', 'm2'], ['的煞', -1, '暗耗', '主暗耗、破相。', 'm3']],
    财帛: [['官', 1, '富贵', '官、福进来，主富贵。', 'c1'], ['空亡', -1, '怕空', '钱财这一宫，最怕空亡与的煞。', 'c2']],
    兄弟: [['财', 1, '兄弟富', '田财官福进来，兄弟豪富。', 'x1'], ['空亡', -1, '兄弟贫', '空亡、的煞守着，兄弟贫。', 'x2'], ['官符', -1, '争讼', '官符守着，兄弟之间有争讼。', 'x3']],
    田宅: [['日', 1, '祖业现成', '财、官与太阳进来，祖业现成。', 't1'], ['的煞', -1, '产业破荡', '空亡、的煞守着，产业守不住。', 't2'], ['胎星', -1, '兄弟争产', '胎星、岁破守着，兄弟争夺。', 't3']],
    男女: [['财', 1, '儿女富', '田财官禄进来，儿女富豪。', 'n1'], ['六害', -1, '子息难', '六害、华盖守着，子息来得难。', 'n2'], ['流霞', -1, '儿女多病', '流霞、的煞进来，儿女多疾病。', 'n3']],
    奴仆: [['劫煞', -1, '下人带疾', '的煞、劫煞守着，手下人带病。', 'u1'], ['空亡', -1, '大怕空', '这一宫有空亡，书里说大怕。', 'u2']],
    妻妾: [['禄', 1, '因妻致富', '禄星进来，因妻得财。', 'q1'], ['木', 1, '配偶俊雅', '木星进来，配偶俊雅。', 'q2'], ['空亡', -1, '夫妻反目', '空亡、的煞到此，夫妻不和。', 'q3']],
    疾厄: [['火', -1, '多病', '火进来又没有制，一生多病。', 'j1'], ['日', -1, '父有疾', '太阳到这里，应在父亲身上。', 'j2'], ['月', -1, '母有灾', '太阴到这里，应在母亲身上。', 'j3']],
    迁移: [['命主', -1, '离祖出乡', '身、命飞进来，离开祖地。', 'y1'], ['孛', -1, '飘荡', '孛星守着，飘荡没有归处。', 'y2']],
    官禄: [['财', 1, '禄位高', '身命田财最喜飞到这里。', 'g1'], ['的煞', -1, '有官无禄', '的煞、灾破守着，有名没有实。', 'g2']],
    福德: [['财', 1, '清闲享用', '身命田财进来，清闲享福。', 'f1'], ['空亡', -1, '福享不到', '空亡、的煞守着，有福也享不着。', 'f2']],
    相貌: [['日', 1, '相貌堂堂', '身、命、太阳进来，仪表堂堂。', 'z1'], ['破耗', -1, '破相', '破耗煞星照着，相貌有损。', 'z2']]
  };
  var Q = {
    m1: [5, '此宫福田财星飞入，则富'], m2: [5, '六害飞入，一生劳碌'], m3: [5, '忌空亡、的煞、流霞、劫煞，主暗耗破相'],
    c1: [10, '官福入主富贵'], c2: [11, '此宫最怕空亡的杀'],
    x1: [15, '田财官福飞入，兄弟豪富'], x2: [15, '空亡、的煞守，兄弟贫'], x3: [15, '官符守，兄弟争讼'],
    t1: [20, '财官太阳入，则祖业见成'], t2: [20, '空亡、的煞守，财产破荡'], t3: [20, '胎星岁破守，主兄弟争夺'],
    n1: [25, '田财官禄飞入，则男女富豪'], n2: [25, '六害华盖守，主难为子息'], n3: [25, '流霞的煞入，则主男女多有疾病'],
    u1: [30, '的煞劫煞守，主奴仆带疾'], u2: [31, '此宫有空大怕'],
    q1: [35, '禄入，则因妻致富'], q2: [35, '木星入，主妻俊雅'], q3: [36, '此宫空亡的煞，必主夫妻反目'],
    j1: [40, '火入无制，主一生多病苦'], j2: [40, '太阳到主父疾'], j3: [40, '太阴入则母灾'],
    y1: [45, '身命入，主离祖出乡'], y2: [45, '孛星守，则飘荡无归'],
    g1: [51, '身命田财，喜飞此宫'], g2: [50, '的煞、灾破守，则有官无禄'],
    f1: [55, '身命田财飞入，则清闲享用'], f2: [55, '空亡、的煞守，福不能享也'],
    z1: [60, '身命太阳飞入，则堂堂容貌'], z2: [60, '若见破耗煞星，则平常破相之貌']
  };
  var ju = {
    diao:  { at: '027-006', q: '吊者，三方吊勤，如申子辰之类', go: ['命宫', '财', 4] },
    chong: { at: '027-006', q: '冲者，如子午之类', go: ['命宫', '财', 6] }
  };
  Object.keys(BIAO).forEach(function (r) { BIAO[r].forEach(function (t) { ju[t[4]] = { at: '027-0' + ('0' + Q[t[4]][0]).slice(-2), q: Q[t[4]][1], go: [r, t[0], 0] }; }); });
  /* 星在 a，看 z：从哪条路来 */
  function lu(a, z) { return a === z ? '飞入' : X.sanhe(z).indexOf(a) >= 0 ? '吊来' : a === X.duigong(z) ? '冲来' : ''; }

  function init(el, api) {
    var ren = '命宫', now = '财';
    el.innerHTML = '<p class="gt-wen">把盘下的星拖到线的那一头；点别的宫，换一宫看。</p><div class="p"></div><div class="gt-jie" aria-live="polite"></div>';
    var look = {};
    Object.keys(BIAO).forEach(function (r) { BIAO[r].forEach(function (t) { if (t[0].length === 1 && !X.wuxing(t[0])) look[t[0]] = { star: true }; }); });
    function qian(r) { return BIAO[r].map(function (t) { return t[0]; }); }
    var P = api.pan(el.querySelector('.p'), { ming: M, ren: true, tray: qian(ren), stars: { 财: X.step(M, 4) }, drag: true, tap: 'gong', look: look, hint: '财',
      onTap: function (t) { open(X.renAt(M, t.gong)); },
      onChange: function (s, why) {
        for (var k in s.at) if (s.at[k] !== old[k]) now = k;
        draw();
      } });
    var old = {};
    function draw() {
      var s = P.get().at, z = X.renGong(M, ren), mk = {}, L = [], by = {}, B = {};
      old = s;
      BIAO[ren].forEach(function (t) { B[t[0]] = t; if (s[t[0]] && lu(s[t[0]], z)) by[s[t[0]]] = Math.min(by[s[t[0]]] || 1, t[1]); });
      X.sanhe(z).concat(X.duigong(z)).forEach(function (q, i) {
        var v = by[q]; mk[q] = v ? (v > 0 ? 'good' : 'bad') : 'on';
        L.push({ a: q, b: z, kind: i < 2 ? 'gong' : 'chong', bad: v < 0, good: v > 0, dim: !v });
      });
      mk[z] = by[z] ? (by[z] > 0 ? 'good3' : 'bad3') : 'at';
      P.mark(mk).lines(L);
      var t = B[now], w = t && s[now] ? lu(s[now], z) : '';
      if (!w && !(t && s[now])) { now = ''; BIAO[ren].forEach(function (x) { if (s[x[0]] && lu(s[x[0]], z)) { now = x[0]; t = x; w = lu(s[now], z); } }); }
      P.center([ren].concat(w ? [{ t: w, cls: t[1] > 0 ? 'good' : 'bad' }] : []));
      el.querySelector('.gt-jie').innerHTML = w ? '<b class="' + (t[1] > 0 ? 'good' : 'bad') + '">' + t[2] + '</b><p>' + (w === '飞入' ? t[3] : (w === '吊来' ? '从三合吊来。' : '从对面冲来。') + t[3] + '<span class="gt-tong">通用</span>') + '</p>' :
        now ? '<b class="dim">够不着</b><p>' + now + '不在本宫、三合、对宫，这一宫不受它的影响。</p>' : '<b>看' + ren + '，连这三宫一起看</b><p>两条实线是三合，叫吊；一条虚线是对宫，叫冲。</p>';
      api.light(w ? (w === '飞入' ? [t[4]] : [w === '吊来' ? 'diao' : 'chong']) : ['diao']);
    }
    function open(r, k, n) {
      ren = r; now = k || '';
      var s = {}; if (k) s[k] = X.step(X.renGong(M, r), n);
      P.hint().set({ tray: qian(r), stars: s }); draw(); if (!k) P.hint(qian(r)[0]);
    }
    draw();
    return { go: function (v) { open(v[0], v[1], v[2]); } };
  }

  function test(ok, text) {
    X.REN.forEach(function (r) {
      ok(BIAO[r] && BIAO[r].length >= 2, r + ' 缺签');
      BIAO[r].forEach(function (t) { ok(Q[t[4]] && t[2] && t[3], r + t[0]); });
    });
    ok(lu('申', '子') === '吊来' && lu('辰', '子') === '吊来' && lu('午', '子') === '冲来' && lu('子', '子') === '飞入' && lu('丑', '子') === '', '吊冲');
    /* 段号落在该宫「论某某」之后、下一宫之前 */
    var heads = {}; Object.keys(text).forEach(function (id) { if (id.indexOf('027-') === 0 && /^论/.test(text[id])) heads[text[id].slice(1)] = +id.slice(4); });
    X.REN.forEach(function (r) { var a = heads[r]; BIAO[r].forEach(function (t) { var n = Q[t[4]][0]; ok(n > a && n <= a + 5, r + t[0] + ' 段号不在本宫'); }); });
    Object.keys(ju).forEach(function (k) { var g = ju[k].go; ok(BIAO[g[0]].some(function (t) { return t[0] === g[1]; }) && lu(X.step('子', g[2]), '子'), k + ' 去处'); });
  }
  G.def('027', { zhi: '看一宫，三合的星吊得来，对面的星冲得来。', ju: ju, init: init, test: test });
})();
