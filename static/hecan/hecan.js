/* =========================================================
   星命合参 · 对照核心
   ---------------------------------------------------------
   八字与七政各由自己的引擎排（/bazi/bazi.js、/qizheng/qizheng.js、qz-engine.js），这里只算两盘怎么对上：
     四实 —— 年月日时四支所在之宫为实地。星在实地曰坐实（《星平会海》039-003、039-026）。
     四空 —— 四柱各查本旬空亡，阳干取阳支、阴干取阴支，一柱一空（008-006「拗五星虚实人盘」）。
             空宫若又逢四柱支辰，是填实，以实论（039-066）。
     四柱落宫 —— 年为本身岁驾，月为兄弟，日为夫妻，时为子息，胎元为父母，各看其宫主星所到之处（039-072）；
             月管初二十五年，日管中二十五年，时管末二十五年。
     紫微 —— 十二宫本就以地支安，四柱之支即所在之宫；时辰与八字同用一个钟点（含真太阳时、夏令时）。
             引擎 /ziwei/ziwei.js 较大，页面选了紫微才取，故 ZW 由调用处传入。
     恩难 —— 以命主五行论：生命主者恩，克命主者难（039-003、039-049）。
   只摆事实，不下断语。浏览器里挂 window.HC；node 里 require 即得同一对象。
   ========================================================= */
(function (root) {
  'use strict';
  var isNode = typeof module !== 'undefined' && module.exports;
  var BZ = isNode ? require('../bazi/bazi.js') : root.BZ;
  var QZ = isNode ? require('../qizheng/qizheng.js') : root.QZ;
  var QE = isNode ? require('../qizheng/qz-engine.js') : root.QZ_ENGINE;
  var mod = BZ.mod;
  var ROLE = { en: '恩', nan: '难', cai: '用', xie: '泄', bi: '比' };
  var WX_STAR = { 木: 'mu', 火: 'huo', 土: 'tu', 金: 'jin', 水: 'shui' };
  var GUAN = [
    { k: '年', rel: '本身', note: '岁驾' },
    { k: '月', rel: '兄弟', note: '初二十五年' },
    { k: '日', rel: '夫妻', note: '中二十五年' },
    { k: '时', rel: '子息', note: '末二十五年' }
  ];

  // 一柱一空：阳干取旬空里的阳支，阴干取阴支
  function kongZhi(idx) { return BZ.kongOf(idx).filter(function (z) { return z % 2 === idx % 2; })[0]; }

  // 四实四空。pillars：四柱（{ idx, zhi }）。返回 at(支) → { shi: ['年', …], kong: ['月', …], s: '实'|'空'|'' }
  function xushi(pillars) {
    var shi = pillars.map(function (p) { return p.zhi; }), kong = pillars.map(function (p) { return kongZhi(p.idx); });
    return {
      shi: shi, kong: kong,
      at: function (z) {
        var a = [], b = [];
        GUAN.forEach(function (g, i) { if (shi[i] === z) a.push(g.k); if (kong[i] === z) b.push(g.k); });
        return { shi: a, kong: b, s: a.length ? '实' : b.length ? '空' : '' };
      }
    };
  }

  function build(P, C) {
    var xs = xushi(P.pillars), body = QZ.STAR[C.mingZhu].wx;
    // 某星：所在之宫、虚实、于命主为恩为难
    function star(id) {
      var s = C.byId[id];
      return { id: id, n: s.n, s: s.s, wx: s.wx, zhi: s.zhi, house: C.gongs[s.zhi].house, retro: s.retro, xs: xs.at(s.zhi),
        role: id === C.mingZhu ? '命' : ROLE[QE.enNanRole(body, s.wx).id] };
    }
    function gong(z) {
      var g = C.gongs[z];
      return { zhi: z, house: g.house, lord: star(g.lord), stars: g.stars.map(star), xs: xs.at(z) };
    }
    var rows = GUAN.map(function (g, i) {
      var p = P.pillars[i];
      return Object.assign({ k: g.k, rel: g.rel, note: g.note, name: p.name, gan: p.gan }, gong(p.zhi));
    });
    var ty = BZ.gzIdx(mod(P.pillars[1].gan + 1, 10), mod(P.pillars[1].zhi + 3, 12));
    rows.push(Object.assign({ k: '胎', rel: '父母', note: '胎元', name: BZ.gzName(ty), gan: ty % 10 }, gong(ty % 12)));
    // 要紧的几颗：命主、度主、身主、年纳音之星（031-055「最重者纳音」）
    var ny = BZ.nayin(P.pillars[0].idx);
    var keys = [['命主', C.mingZhu], ['度主', C.duZhu], ['身主', C.shenZhu], ['纳音' + ny, WX_STAR[ny.slice(-1)]]]
      .map(function (x) { return Object.assign({ label: x[0] }, star(x[1])); });
    // 年干支引到宫里的禄、贵、马、鸾、喜（qz-engine 的本命神煞表，年柱以八字这边为准）
    var raw = QE.yearShensha(P.pillars[0].gan, P.pillars[0].zhi, C.day);
    var yin = [['禄勋', raw.luxunZhi], [raw.guirenTitle, raw.guirenZhi], ['驿马', raw.yimaZhi], ['红鸾', raw.hongluanZhi], ['天喜', raw.tianxiZhi]]
      .map(function (x) { return { label: x[0], zhi: x[1], house: C.gongs[x[1]].house, xs: xs.at(x[1]) }; });
    return { rows: rows, keys: keys, yin: yin, xs: xs, star: star, gong: gong };
  }

  // 几柱同一字、同一关系的并成一条：年支申害大运支亥、月支申害大运支亥 → 年、月支申害大运支亥
  function fold(L) {
    var by = {}, out = [];
    L.forEach(function (r) {
      var m = /^([年月日时])([支干].*)$/.exec(r.text), k = m && r.type + m[2];
      if (k && by[k]) { by[k].heads.push(m[1]); by[k].members = by[k].members.concat(r.members); by[k].text = by[k].heads.join('、') + m[2]; return; }
      var o = { type: r.type, text: r.text, members: r.members.slice(), heads: m ? [m[1]] : [] };
      if (k) by[k] = o;
      out.push(o);
    });
    return out;
  }

  // 某流年（可再到流月）：左边运岁引动的干支关系，右边限与流曜所到之宫
  // m：BZ.liuyue(y)[k]；给了就取那一月月中的星，不给取全年停留最久之宫
  function flow(P, C, y, dy, m) {
    var cols = P.pillars.map(function (p, i) { return Object.assign({ label: GUAN[i].k, role: GUAN[i].k }, p); });
    if (dy) cols.push(BZ.extraCol(P, dy.idx, '大运', '大运'));
    var ln = BZ.yearGZ(y);
    cols.push(BZ.extraCol(P, ln, '流年', '流年'));
    if (m) cols.push(BZ.extraCol(P, m.idx, '流月', '流月'));
    var rel = fold(BZ.relations(cols).filter(function (r) { return r.members.some(function (i) { return i >= 4; }); }));
    // 流年以立春换，限按虚实岁数的算法与七政页同：取当年年中
    var age = y - C.input.y, base = age >= 0;
    var dx = base ? QE.dongweiAtAge(C, age + 0.5) : null, xx = base ? QE.xiaoxianAtAge(C, age + 0.5) : null;
    var ids = ['mu', 'tu', 'huo', 'luo', 'ji', 'qi', 'bo'], stars;
    if (m) {
      var utc = m.t + 15 * 864e5, L = QZ.lonsAt(utc, { luoji: C.luoji });
      stars = ids.map(function (id) { return { id: id, zhi: QZ.gongOf(L[id]).zhi }; });
    } else {
      var T = QE.sampleAnnualTransits(y, C.luoji);
      stars = ids.map(function (id) { return { id: id, zhi: T.byId[id].mainZhi }; });
    }
    stars.forEach(function (s) { s.s = QZ.STAR[s.id].s; s.n = QZ.STAR[s.id].n; s.wx = QZ.STAR[s.id].wx; s.house = C.gongs[s.zhi].house; });
    return { y: y, name: BZ.gzName(ln), zhi: ln % 12, rel: rel, dx: dx, xx: xx, sui: { zhi: ln % 12, house: C.gongs[ln % 12].house },
      kong: kongZhi(ln), stars: stars };
  }

  function stText(x) { return x.s === '实' ? '坐' + x.shi.join('') + '支之实' + (x.kong.length ? '，空而填实' : '') : x.s === '空' ? '落' + x.kong.join('') + '旬之空' : ''; }

  function text(P, C, H, fl) {
    var Z = QZ.ZHI, L = ['【四柱落宫】'];
    H.rows.forEach(function (r) {
      L.push((r.k === '胎' ? '胎元' : r.k + '柱') + r.name + '（' + r.rel + '）：' + Z[r.zhi] + '宫' + r.house + '，宫内' + (r.stars.map(function (s) { return s.n + '·' + s.role; }).join('、') || '无星') +
        '；主星' + r.lord.n + '在' + Z[r.lord.zhi] + '宫' + r.lord.house + (stText(r.lord.xs) ? '，' + stText(r.lord.xs) : ''));
    });
    L.push(H.keys.map(function (s) { return s.label + ' ' + s.n + '在' + Z[s.zhi] + '宫' + s.house + (stText(s.xs) ? '（' + stText(s.xs) + '）' : ''); }).join('；'));
    L.push('年干支引宫：' + H.yin.map(function (s) { return s.label + Z[s.zhi] + '宫' + s.house; }).join('、'));
    if (fl) {
      L.push('', '【' + fl.y + ' ' + fl.name + '年】');
      L.push('八字：' + (fl.rel.map(function (r) { return r.text; }).join('、') || '运岁与原局无合冲刑害'));
      if (fl.dx) L.push('七政：大限' + Z[fl.dx.zhi] + '宫' + fl.dx.house + '，小限' + Z[fl.xx.zhi] + '宫' + fl.xx.house + '，太岁临' + Z[fl.zhi] + '宫' + fl.sui.house);
      L.push('流曜：' + fl.stars.map(function (s) { return s.n + '在' + Z[s.zhi] + '宫' + s.house; }).join('、'));
    }
    return L.join('\n');
  }

  /* ---------------- 紫微 ---------------- */
  // P：BZ.chart 的结果。用它定时辰的钟点（已扣夏令时、已折真太阳时）去安星，两盘时辰必同
  function zwChart(ZW, P) {
    var c = P.clock;
    return ZW.chart({ cal: 'solar', y: c.y, m: c.mo, d: c.d, t: ZW.timeIndexOf(c.h), g: P.male ? '男' : '女', ms: P.utc });
  }
  function zwLayer(ZW, Zc, label, s) {
    return { label: label, br: s.br, gan: s.gan, zhi: s.zhi, house: Zc.palaces[s.br].name, names: s.names, hua: ZW.flyByGan(Zc, s.gan) };
  }
  // 某年（可再到某月）的限与流。k：流月序，0 为正月（寅月）。历表排不到的年份得 null
  function zwFlow(ZW, Zc, y, k) {
    var age = ZW.nominalAge(Zc, y), first = Math.min.apply(null, Zc.palaces.map(function (p) { return p.dx[0]; })), Y;
    if (age < 1) return null;
    try { Y = ZW.yun(Zc, y, k != null ? k + 1 : null); } catch (e) { return null; }
    if (!Y.decadal || !Y.yearly) return null;
    var L = [zwLayer(ZW, Zc, age < first ? '童限' : '大限', Y.decadal), zwLayer(ZW, Zc, '流年', Y.yearly)];
    if (Y.monthly) L.push(zwLayer(ZW, Zc, '流月', Y.monthly));
    return { age: age, layers: L, xiao: Y.age ? { br: Y.age.br, house: Zc.palaces[Y.age.br].name } : null };
  }
  var zwStar = function (s) { return s.name + (s.bright || '') + (s.hua ? '化' + s.hua : ''); };
  function zwHua(ZW, Zc, L) { return L.map(function (h) { return h.star + '化' + h.hua + '入' + ZW.ZHI[h.to] + '宫' + Zc.palaces[h.to].name; }).join('、'); }
  function zwText(ZW, P, Zc, fl) {
    var I = Zc.info, L = ['【紫微】', '农历' + I.lunar + '，' + I.yinyang + '，' + I.ju + '，命主' + I.soul + '，身主' + I.body];
    for (var k = 0; k < 12; k++) {
      var p = Zc.palaces[mod(Zc.ming - k, 12)], on = P.pillars.map(function (q, i) { return q.zhi === p.br ? GUAN[i].k : ''; }).join('');
      L.push(p.name + (p.body ? '（身宫）' : '') + ' ' + p.gan + p.zhi + ' ' + p.dx.join('-') + '岁：' + (p.major.map(zwStar).join(' ') || '空宫') + (p.minor.length ? '｜' + p.minor.map(zwStar).join(' ') : '') + (on ? '｜八字' + on + '支在此' : ''));
    }
    if (fl) fl.layers.forEach(function (l) { L.push(l.label + l.gan + l.zhi + '，命宫在' + ZW.ZHI[l.br] + '宫' + l.house + '：' + zwHua(ZW, Zc, l.hua)); });
    if (fl && fl.xiao) L.push('小限在' + ZW.ZHI[fl.xiao.br] + '宫' + fl.xiao.house);
    return L.join('\n');
  }

  var api = { zwChart: zwChart, zwFlow: zwFlow, zwText: zwText, GUAN: GUAN, ROLE: ROLE, kongZhi: kongZhi, xushi: xushi, build: build, flow: flow, text: text, stText: stText };
  if (isNode) module.exports = api; else root.HC = api;
})(this);
