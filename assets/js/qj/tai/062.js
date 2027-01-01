// kit: pan
/* 062 身命合格／忌格 · 身命落在哪一宫，旁边有没有贵人 */
(function () {
  'use strict';
  var G = window.GJT, Z = G.ZHI;
  var ju = {};
  function J(k, n, q, go) { ju[k] = { at: '062-' + ('00' + n).slice(-3), q: q, go: go }; }

  /* ── 强弱：丑宫安命（017 的例） */
  var M1 = '丑';
  J('qr', 72, '身命主在七强宫皆吉，五弱宫皆凶', { t: 0, n: '妻妾' });
  J('cai', 15, '身主入财帛宫，逢生坐实，主富贵', { t: 0, n: '财帛' });
  J('tian', 17, '如丑宫安命人，身命主在戌宫是', { t: 0, n: '田宅' });
  J('guan', 2, '若临官贵人之宫', { t: 0, n: '官禄' });
  J('fu', 6, '居福德之宫，逢生坐实主贵', { t: 0, n: '福德' });
  J('xian', 8, '身主星飞入第三宫是', { t: 0, n: '兄弟' });
  J('xian5', 68, '身命主在五宫是', { t: 0, n: '男女' });
  J('nu', 65, '命主入奴仆宫', { t: 0, n: '奴仆', w: '主' });
  J('ji', 71, '身命主在八宫是', { t: 0, n: '疾厄' });
  J('qian', 70, '身命主在九宫是', { t: 0, n: '迁移' });
  J('mao', 69, '身命主在十二宫是', { t: 0, n: '相貌' });
  var LUO = {
    命宫: ['守在命宫', '命宫是七强之首，自己守着自己。', ['qr']], 财帛: ['身临财帛', '财帛是强宫。再有星来生它，财就到手。', ['cai']],
    兄弟: ['身居闲极', '第三宫清闲无力。名目列在合格里，可它又属五弱，两句并存。', ['xian', 'qr']], 田宅: ['命居田宅', '田宅是强宫，根基稳。书里举的例子就是这一宫。', ['tian']],
    男女: ['两说并存', '男女宫属七强，该算吉。书里又单把第五宫列作忌格，叫命入闲极。', ['xian5', 'qr']], 奴仆: ['主居六弱', '第六宫是奴仆的地方，主人走了进来。', ['nu']],
    妻妾: ['落在强宫', '妻妾宫正对着命，属七强。书里没有单列格名。', ['qr']], 疾厄: ['身临疾厄', '第八宫是弱宫，身命到这里没有力气。', ['ji']],
    迁移: ['身居迁移', '第九宫是弱宫，身命到这里不安稳。', ['qian']], 官禄: ['身命逢官', '官禄是强宫，身命走进来就近贵。', ['guan']],
    福德: ['身居福德', '福德是强宫。再有星来生它，就主贵。', ['fu']], 相貌: ['命居相貌', '第十二宫是弱宫，身命到这里没有力气。', ['mao']]
  };
  function luo(n) { var l = LUO[n], q = G.xing.qiang(n), two = n === '男女'; return { b: l[0], c: two ? '' : q ? 'good' : 'bad', s: l[1], j: l[2] }; }

  /* ── 逢贵：天乙贵人（066-002 至 004） */
  var GUI = { 丙丁: '亥酉', 壬癸: '卯巳', 甲戊庚: '丑未', 乙己: '子申', 六辛: '午寅' };
  J('shou', 21, '天乙贵人与身主同宫', { t: 1, g: '丙丁', m: '酉' });
  J('jia', 20, '假如丙丁生人，身在戌酉亥是', { t: 1, g: '丙丁', m: '戌' });
  J('gong', 22, '天乙贵人，拱照命宫者是', { t: 1, g: '丙丁', m: '未' });
  J('zhao', 23, '天乙贵人与命宫对照', { t: 1, g: '丙丁', m: '巳' });
  J('yutang', 16, '假如甲生人，丑未宫是', { t: 1, g: '甲戊庚', m: '丑' });
  function gui(g, m) {
    var a = GUI[g].split(''), X = G.xing, at = a.indexOf(m) >= 0;
    if (at) return { b: '贵人守命', c: 'good', s: '命就坐在贵人上，最近，力也最实。', j: [g === '甲戊庚' ? 'yutang' : 'shou'], k: 'shou', z: [m] };
    if (a.every(function (z) { return X.jia(m).indexOf(z) >= 0; })) return { b: '二贵夹身', c: 'good', s: '两位贵人一前一后，把它夹在中间。', j: ['jia'], k: 'jia', z: a };
    var d = a.filter(function (z) { return X.duigong(m) === z; }), s = a.filter(function (z) { return X.sanhe(m).indexOf(z) >= 0; });
    if (d.length) return { b: '贵人照命', c: 'good', s: '贵人在对面，隔着盘心照过来。', j: ['zhao'], k: 'gong', z: d };
    if (s.length) return { b: '贵人拱命', c: 'good', s: '贵人在三合的位置上，远远托着它。', j: ['gong'], k: 'gong', z: s };
    return { b: '没碰上', c: '', s: '不同宫，不相夹，也不在三合和对面。再挪一宫。', j: [], z: [] };
  }

  /* ── 官福：寅宫安命 */
  var M2 = '寅', GZ = G.xing.renGong(M2, '官禄'), FZ = G.xing.renGong(M2, '福德'), HOU = G.xing.step(M2, -1), QIAN = G.xing.step(M2, 1);
  J('juyuan', 51, '主星各守本宫是', { t: 2, 官: GZ, 福: FZ });
  J('hu', 52, '官福二宫主星互换', { t: 2, 官: FZ, 福: GZ });
  J('yong', 49, '在身命宫后为拥从', { t: 2, 官: HOU, 福: HOU });
  J('yin', 50, '在身命宫前为引授', { t: 2, 官: QIAN, 福: QIAN });
  function guanfu(g, f) {
    if (g === GZ && f === FZ) return { b: '官福居垣', c: 'good', s: '官在官宫，福在福宫，各守各的家。', j: ['juyuan'] };
    if (g === FZ && f === GZ) return { b: '官福互垣', c: 'good', s: '官住进福宫，福住进官宫，像换了房子住，照样成格。', j: ['hu'] };
    if (g === FZ || f === GZ) return { b: '官福互垣', c: 'good', s: (g === FZ ? '官主进了福宫' : '福主进了官宫') + '。书里说，单有一颗进去也算。', j: ['hu'] };
    if (g === HOU && f === HOU) return { b: '官禄拥从', c: 'good', s: '两颗都跟在命宫后面，像随从簇拥着。', j: ['yong'] };
    if (g === QIAN && f === QIAN) return { b: '官福引授', c: 'good', s: '两颗都走在命宫前面，像有人引路。', j: ['yin'] };
    return { b: '还没成格', c: '', s: g === GZ ? '官已经回宫，还差福。' : f === FZ ? '福已经回宫，还差官。' : '两颗都不在要紧的位置上。', j: [] };
  }

  /* ── 避煞：子年生人 */
  var SHA = { 巳: ['身居劫的', 56, '如子生人巳上是', '劫的'], 子: ['身临锋廉', 58, '如子生人身命在子申宫是', '锋廉'], 申: ['身临锋廉', 58, '', '锋廉'], 辰: ['身临耗符', 59, '如子生人，辰午宫是', '耗符'], 午: ['身临耗符', 59, '', '耗符'] };
  Object.keys(SHA).forEach(function (z) { if (SHA[z][2]) J('s' + SHA[z][1], SHA[z][1], SHA[z][2], { t: 3, z: z }); });
  function sha(z) {
    var n = G.xing.renAt(M2, z), q = G.xing.qiang(n), s = SHA[z];
    if (s) return { b: s[0], c: 'bad', s: (q ? n + '本来是强宫' : n + '本来就弱') + '，' + (q ? '却被' : '又有') + s[3] + '占着，列进忌格。', j: ['s' + s[1]] };
    return q ? { b: '强宫，又干净', c: 'good', s: n + '属七强，没有煞占着。' + (n === '男女' ? '只是书里另有第五宫作忌格的说法。' : ''), j: [n === '男女' ? 'xian5' : 'qr'] } : { b: '没有煞，可是弱', c: 'bad', s: n + '属五弱。没有煞，也帮不上忙。', j: ['qr'] };
  }
  var TU = { 身: { t: '身', wx: '水', star: true }, 主: { t: '主', wx: '土', star: true } };

  var TI = [
    { t: '强弱', w: '拖「身」绕着盘走一圈，看哪些宫发绿，哪些发红。', make: function (host, api, say) {
      var last = '身', old = {}, seen = {};
      var P = api.pan(host, { stars: { 身: '寅', 主: '丑' }, look: TU, ming: M1, ren: true, drag: true, hint: '身', onChange: function (S) { ['身', '主'].forEach(function (k) { if (S.at[k] !== old[k]) last = k; }); draw(); } });
      function draw() {
        var at = old = P.get().at, m = {}, n = api.xing.renAt(M1, at[last]), r = luo(n);
        seen[at[last]] = 1;
        Object.keys(seen).forEach(function (z) { var c = luo(api.xing.renAt(M1, z)).c; m[z] = c ? c + (z === at[last] ? '' : '1') : 'on'; });
        P.mark(m).center([n, { t: { 身: '身在这里', 主: '命主在这里' }[last] }]); say(r);
      }
      draw();
      return { go: function (v) { last = v.w || '身'; var a = {}; a[last] = api.xing.renGong(M1, v.n); P.set({ at: a }); draw(); } };
    } },
    { t: '逢贵', w: '丙丁年生，贵人在酉、亥。把「命」拖到它们中间。', make: function (host, api, say) {
      var g = '丙丁';
      host.innerHTML = '<div></div><div class="sm-xuan">' + Object.keys(GUI).map(function (k) { return '<button type="button" data-p="' + k + '" aria-label="' + k + '年生">' + k + '</button>'; }).join('') + '</div>';
      var P = api.pan(host.firstChild, { stars: { 贵: '亥', 人: '酉' }, look: { 贵: { t: '贵', wx: '木' }, 人: { t: '贵', wx: '木' } }, ming: '辰', mingDrag: true, hint: '命', onChange: draw });
      function draw() {
        var m = P.get().ming, r = gui(g, m), k = {}, a = GUI[g]; k[m] = r.c || 'on';
        P.mark(k).lines(r.z.map(function (z) { return { a: z === a[0] ? '贵' : '人', b: m, kind: r.k === 'jia' ? 'jia' : 'gong' }; }));
        host.querySelectorAll('[data-p]').forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-p') === g); });
        say(r);
      }
      function huan(n, m) { g = n; var v = { at: { 贵: GUI[g][0], 人: GUI[g][1] } }; if (m) v.ming = m; P.set(v); draw(); }
      host.addEventListener('click', function (e) { var b = e.target.closest('[data-p]'); if (b) huan(b.getAttribute('data-p')); });
      draw();
      return { go: function (v) { huan(v.g, v.m); } };
    } },
    { t: '官福', w: '把官送回官禄宫，福送回福德宫，再互换。', make: function (host, api, say) {
      var P = api.pan(host, { stars: { 官: '申', 福: '戌' }, look: { 官: { t: '官', wx: '水', star: true }, 福: { t: '福', wx: '金', star: true } }, ming: M2, ren: true, drag: true, hint: '官', onChange: draw });
      P.slots([GZ, FZ]);
      function draw() {
        var at = P.get().at, r = guanfu(at.官, at.福), m = {};
        m[GZ] = m[FZ] = 'on'; if (r.c) m[at.官] = m[at.福] = 'good';
        if (at.官 === GZ) m[GZ] = 'good'; if (at.福 === FZ) m[FZ] = 'good';
        P.mark(m); say(r);
      }
      draw();
      return { go: function (v) { P.set({ at: { 官: v.官, 福: v.福 } }); draw(); } };
    } },
    { t: '避煞', w: '子年生人。给「身」另找一个强宫，避开带煞的。', make: function (host, api, say) {
      var S = { 身: '辰' }, L = { 身: TU.身 };
      Object.keys(SHA).forEach(function (z) { S['煞' + z] = z; L['煞' + z] = { t: SHA[z][3], wx: '', star: false }; });
      var P = api.pan(host, { stars: S, look: L, ming: M2, ren: true, drag: ['身'], hint: '身', onChange: draw });
      function draw() { var z = P.get().at.身, r = sha(z), m = {}; m[z] = r.c; P.mark(m).center(api.xing.renAt(M2, z)); say(r); }
      draw();
      return { go: function (v) { P.set({ at: { 身: v.z } }); draw(); } };
    } }
  ];

  function init(el, api) {
    var cur = -1, inst;
    el.innerHTML = '<div class="t"></div><p class="gt-wen"></p><div class="sm-tu"></div><div class="gt-jie" aria-live="polite"></div>';
    var t = el.children[0], w = el.children[1], jie = el.children[3];
    function say(r) { jie.innerHTML = '<b class="' + (r.c || '') + '">' + r.b + '</b><p>' + r.s + '</p>'; api.light(r.j); }
    function open(i) {
      cur = i; t.innerHTML = api.tabs(TI.map(function (x) { return x.t; }), i, 'data-t'); w.textContent = TI[i].w;
      var h = document.createElement('div'); h.className = 'sm-tu'; el.replaceChild(h, el.children[2]);
      inst = TI[i].make(h, api, say);
    }
    t.addEventListener('click', function (e) { var b = e.target.closest('[data-t]'); if (b) { open(+b.dataset.t); t.querySelector('[aria-selected=true]').focus({ preventScroll: true }); } });
    open(0);
    return { go: function (v) { if (cur !== v.t) open(v.t); inst.go(v); } };
  }

  function test(ok, text) {
    var X = G.xing, all = Object.keys(text).filter(function (k) { return k.slice(0, 3) === '062'; }).map(function (k) { return text[k]; }).join('\n');
    function ming(b) { ok(all.indexOf(b + '。') >= 0, b + ' 不是原文格名'); }
    ['身临财帛', '身居闲极', '命居田宅', '主居六弱', '身临疾厄', '身居迁移', '身命逢官', '身居福德', '命居相貌', '命入闲极', '贵人守命', '二贵夹身', '贵人照命', '贵人拱命', '官福居垣', '官福互垣', '官禄拥从', '官福引授'].forEach(ming);
    X.REN.forEach(function (n, i) { ok(LUO[n] && LUO[n][2].every(function (k) { return ju[k]; }), n); if (n !== '男女') ok((luo(n).c === 'good') === X.qiang(n), n + ' 强弱'); });
    ok(X.renGong('丑', '田宅') === '戌' && X.renGong('寅', '福德') === '辰', '017、019 两例');
    ok([2, 5, 7, 8, 11].every(function (i) { return !X.qiang(X.REN[i]); }), '五弱');
    /* 贵人照 066 的歌诀 */
    var SX = { 牛: '丑', 羊: '未', 鼠: '子', 猴: '申', 猪: '亥', 鸡: '酉', 兔: '卯', 蛇: '巳', 马: '午', 虎: '寅' };
    [['甲戊庚', /甲戊庚(..)/], ['乙己', /乙己(..)/], ['丙丁', /丙丁(..)/], ['壬癸', /壬癸(..)/], ['六辛', /六辛逢(..)/]].forEach(function (a) {
      var m = a[1].exec(text['066-002'] + text['066-003'] + text['066-004']); ok(m && SX[m[1][0]] + SX[m[1][1]] === GUI[a[0]], a[0] + ' 贵人');
    });
    ['shou', 'jia', 'gong', 'zhao', 'yutang'].forEach(function (k) { ok(gui(ju[k].go.g, ju[k].go.m).j[0] === k, k); });
    ['juyuan', 'hu', 'yong', 'yin'].forEach(function (k) { ok(guanfu(ju[k].go.官, ju[k].go.福).j[0] === k, k); });
    Object.keys(SHA).forEach(function (z) { ming(SHA[z][0]); ok(ju['s' + SHA[z][1]].q.indexOf(z) >= 0, z + ' 煞位'); });
  }
  G.def('062', { zhi: '身和命落进强宫，又逢着贵人，就成格。', ju: ju, init: init, test: test });
})();
