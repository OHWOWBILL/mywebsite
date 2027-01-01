// kit: pan
/* 063 补遗诸星次合格 · 九个格名都是画，拖星沿二十八宿找到画里的动物 */
(function () {
  'use strict';
  var G = window.GJT, X = G.xing;
  /* 二十八宿的动物（通用） */
  var SHOU = { 角: '蛟', 亢: '龙', 氐: '貉', 房: '兔', 心: '狐', 尾: '虎', 箕: '豹', 斗: '獬', 牛: '牛', 女: '蝠', 虚: '鼠', 危: '燕', 室: '猪', 壁: '貐', 奎: '狼', 娄: '狗', 胃: '雉', 昴: '鸡', 毕: '乌', 觜: '猴', 参: '猿', 井: '犴', 鬼: '羊', 柳: '獐', 星: '马', 张: '鹿', 翼: '蛇', 轸: '蚓' };
  function quan(x) { return x + X.xiuZhu(x) + SHOU[x]; }
  /* m：要办的事，k 星、x 宿或 z 宫；zi：格名的两半各由哪一件点亮，下面注什么 */
  var GE = [
    { t: '猴', n: 1, ming: '玉猴啸月', i: 2, q: '火觜月毕坐命火月度，夜生贵', w: '拖火星沿外圈走，找到那只猴。再送月到毕宿。', qi: { 火: '酉胃', 月: '未井' }, m: [{ k: '火', x: '觜' }, { k: '月', x: '毕' }], zi: [0, 1], zhu: ['觜火猴', '毕宿归月'], li: '觜是猴，毕归月管，两宿紧挨着，正像猴子对着月亮叫。' },
    { t: '猿', ming: '玉猿守昆', i: 1, q: '水缠参度会日命，安水度者贵', w: '拖水星沿外圈走，找到那只猿。', qi: { 水: '酉胃' }, m: [{ k: '水', x: '参' }], zi: [0, 0], zhu: ['参水猿', ''], li: '参是猿，本来就归水管。水停在参，是回了自己的殿。' },
    { t: '虎', ming: '虎啸猿吟', i: 7, q: '木尾火觜，亥命大贵', w: '拖木星去找虎，拖火星去找猴。', qi: { 木: '丑斗', 火: '酉胃' }, m: [{ k: '木', x: '尾' }, { k: '火', x: '觜' }], zi: [0, 1], zhu: ['尾火虎', '觜火猴'], li: '尾在寅，觜在申，隔着盘心正对，一声啸，一声吟。书里拿觜当猿。' },
    { t: '井', ming: '龙苍入井', i: 6, q: '亢金角木坐命，金木缠井度合格', w: '亢金龙、角木蛟都要下井。把金和木拖进井宿。', qi: { 金: '辰亢', 木: '辰角' }, m: [{ k: '金', x: '井' }, { k: '木', x: '井' }], zi: [0, 1], both: 1, zhu: ['亢金龙　角木蛟', '井宿'], li: '亢是金龙，角是木蛟，所以金和木都是龙。两颗同到井宿，就是入井。' },
    { t: '鱼', ming: '双鱼戏水', i: 3, q: '水星日命，在亥壁度是', w: '亥宫又叫双鱼宫。把水星拖进亥宫的壁宿。', qi: { 水: '子虚' }, m: [{ k: '水', x: '壁' }], zi: [0, 0], zhu: ['亥宫', '壁归水管'], li: '亥宫是双鱼，壁又归水管。水星到这里，鱼就有水可戏。' },
    { t: '女', ming: '玉女嫦娥', i: 4, q: '水轸月张命箕主贵，文貌类同', w: '巳宫又叫双女宫。水星去轸宿，月去张宿。', qi: { 水: '辰角', 月: '未井' }, m: [{ k: '水', x: '轸' }, { k: '月', x: '张' }], zi: [0, 1], zhu: ['轸在巳宫', '张归月管'], li: '轸在双女宫，又归水管。张归月管，月里住着嫦娥。' },
    { t: '柳', ming: '金鸾宿柳', i: 8, q: '金同命缠柳，近太阳尤妙', w: '把金星拖到柳宿，让鸾鸟歇在柳上。', qi: { 金: '巳翼' }, m: [{ k: '金', x: '柳' }], zi: [0, 0], zhu: ['金星', '柳宿'], li: '金星当作金鸾，柳宿当作柳树。柳挨着午宫太阳，越近越妙。' },
    { t: '池', ming: '龙跃天池', i: 5, q: '亢金龙立命在亥，从日月是', w: '亢金龙要跃进天池。把金从亢宿拖到亥宫。', qi: { 金: '辰亢' }, m: [{ k: '金', z: '亥' }], zi: [0, 0], zhu: ['亢金龙', '亥宫'], li: '亥是天门，又是水乡，所以叫天池。原文只有一句，这里照字面摆。' },
    { t: '门', ming: '独占天门', i: 9, q: '此三星推占天门，得时为上，独金火尤重', w: '天门就是亥宫。火、土、金三颗，挑一颗独自进去。', qi: { 火: '戌娄', 土: '未井', 金: '辰亢' }, m: [{ any: '火土金', z: '亥' }], zi: [0, 0], zhu: ['只有一颗', '亥宫'], li: '戌命用火，未命用土，辰命用金。命主独自守着天门，才叫独占。' }
  ];
  var ju = {};
  GE.forEach(function (g, i) { ju['g' + g.i] = { at: '063-00' + g.i, q: g.q, go: i }; });
  function cheng(S, m) {
    if (m.any) return m.any.split('').filter(function (k) { return S.at[k] === m.z; }).length === 1;
    return m.x ? S.xiu[m.k] === m.x : S.at[m.k] === m.z;
  }
  function da(g) {
    var a = {};
    g.m.forEach(function (m) {
      if (m.any) { a.火 = '亥室'; return; }
      var z = m.x ? G.ZHI.split('').filter(function (c) { return X.stops(c).indexOf(m.x) >= 0; }) : [m.z];
      if (m.x === '张') z = ['巳'].concat(z);
      a[m.k] = m.x ? (({ 井: '未', 壁: '亥', 柳: '午', 尾: '寅', 毕: '申', 轸: '巳', 张: '午' })[m.x] || z[0]) + m.x : '亥室';
    });
    return a;
  }

  function init(el, api) {
    var cur = 0, last, old;
    el.innerHTML = '<div class="t"></div><p class="gt-wen"></p><div class="hua"></div><div class="p"></div><div class="gt-jie" aria-live="polite"></div>';
    var t = el.children[0], w = el.children[1], hua = el.children[2], jie = el.children[4];
    var P = api.pan(el.children[3], { stars: GE[0].qi, xiu: true, drag: true, hint: '火', onChange: function (S) { Object.keys(S.at).forEach(function (k) { if (S.at[k] !== old.at[k] || S.xiu[k] !== old.xiu[k]) last = k; }); draw(); } });
    function draw() {
      var S = old = P.get(), g = GE[cur], ok = g.m.map(function (m) { return cheng(S, m); }), all = ok.every(Boolean), m = {}, x = S.xiu[last];
      function liang(j) { return g.both ? (j ? ok[0] || ok[1] : all || S.xiu.金 === '亢' || S.xiu.木 === '角') : ok[g.zi[j]]; }
      hua.innerHTML = [0, 1].map(function (j) { var on = g.both && !j ? true : liang(j); return '<span class="' + (on ? 'on' : '') + '"><b>' + g.ming.substr(j * 2, 2) + '</b><small>' + (on ? g.zhu[j] : '') + '</small></span>'; }).join('');
      g.m.forEach(function (q, i) { if (ok[i]) m[q.any ? '亥' : S.at[q.k]] = 'good'; });
      P.mark(m).center(x ? [quan(x), last + '星在' + x + '宿'] : '');
      P.svg.querySelectorAll('[data-xiu]').forEach(function (n) { n.classList.toggle('jia', n.getAttribute('data-xiu') === x); });
      jie.innerHTML = all ? '<b class="good">' + g.ming + '</b><p>' + g.li + '<span class="gt-tong">通用</span></p>' : '<b class="dim">画还没成</b><p>' + (x ? last + '停在' + x + '宿，这一宿是' + SHOU[x] + '。' : '') + (ok.some(Boolean) ? '已经对了一半。' : g.m[0].any && g.m[0].any.split('').filter(function (k) { return S.at[k] === '亥'; }).length > 1 ? '天门里挤了不止一颗，不叫独占。' : '') + '</p>';
      api.light(['g' + g.i]);
    }
    function open(i, done) {
      cur = i; var g = GE[i]; last = g.m[0].k || '火';
      t.innerHTML = '<div class="gt-tabs" role="tablist">' + GE.map(function (x, j) { return '<button type="button" role="tab" aria-selected="' + (j === i) + '" aria-label="' + x.ming + '" data-t="' + j + '">' + x.t + '</button>'; }).join('') + '</div>';
      w.textContent = g.w;
      P.set({ stars: done ? Object.assign({}, g.qi, da(g)) : g.qi }); P.hint(done ? '' : last); draw();
    }
    t.addEventListener('click', function (e) { var b = e.target.closest('[data-t]'); if (b) { open(+b.dataset.t); t.querySelector('[aria-selected=true]').focus({ preventScroll: true }); } });
    open(0);
    return { go: function (i) { open(i, true); } };
  }
  function test(ok, text) {
    ok(Object.keys(SHOU).length === 28 && Object.keys(SHOU).every(function (x) { return X.xiuZhu(x); }), '二十八宿');
    ok(GE.length === 9, '九格');
    GE.forEach(function (g) {
      ok(text['063-00' + g.i].indexOf(g.ming) === 0, g.ming);
      var S = { at: {}, xiu: {} }, Q = { at: {}, xiu: {} }, a = Object.assign({}, g.qi, da(g));
      Object.keys(a).forEach(function (k) { S.at[k] = a[k][0]; S.xiu[k] = a[k][1]; ok(X.stops(a[k][0]).indexOf(a[k][1]) >= 0, g.ming + ' ' + a[k]); });
      Object.keys(g.qi).forEach(function (k) { Q.at[k] = g.qi[k][0]; Q.xiu[k] = g.qi[k][1]; ok(X.stops(g.qi[k][0]).indexOf(g.qi[k][1]) >= 0, g.ming + ' 起 ' + g.qi[k]); });
      ok(g.m.every(function (m) { return cheng(S, m); }), g.ming + ' 摆不成');
      ok(!g.m.some(function (m) { return cheng(Q, m); }), g.ming + ' 一进来就成');
    });
  }
  G.def('063', { zhi: '格名是一幅画，画里的动物就是那一宿。', ju: ju, init: init, test: test });
})();
