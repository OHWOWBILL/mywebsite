/* 012 行限 · 走限盘
   外圈二十八宿、内圈十二宫（午在上），「限」拖着走，盘心看宫主、度主各对命主做什么，再把书里点名的星添进拿出。
   一「立命子」：命主土，001、002 整段逐度。二「换命度」：006 至 015 的「四某度命行四某度」，先照生克断，再对原文。
   状态 go：[0, 限宿, 添的星] / [1, 命宿, 限宿, 添的星]，添的星用 + 连。 */
(function () {
  'use strict';
  var G = window.GJT;
  /* 自子中起，顺着行限的方向（子丑寅…）排：宿、七政、归宫、格宽（度）。轸占辰巳两界（016），跨界画，随本篇归辰 */
  var XIU = [['虚', '日', '子', 10], ['女', '土', '子', 10], ['牛', '金', '丑', 15], ['斗', '木', '丑', 15], ['箕', '水', '寅', 15], ['尾', '火', '寅', 15],
    ['心', '月', '卯', 10], ['房', '日', '卯', 10], ['氐', '土', '卯', 10], ['亢', '金', '辰', 11], ['角', '木', '辰', 11], ['轸', '水', '辰', 16], ['翼', '火', '巳', 22],
    ['张', '月', '午', 10], ['星', '日', '午', 10], ['柳', '土', '午', 10], ['鬼', '金', '未', 15], ['井', '木', '未', 15], ['参', '水', '申', 15], ['觜', '火', '申', 15],
    ['毕', '月', '酉', 10], ['昴', '日', '酉', 10], ['胃', '土', '酉', 10], ['娄', '金', '戌', 15], ['奎', '木', '戌', 15], ['壁', '水', '亥', 15], ['室', '火', '亥', 15], ['危', '月', '子', 10]];
  var IX = {}, acc = 85;   // 子宫占 75°–105°，危在前 10°，虚自 85° 起
  XIU.forEach(function (x, i) { IX[x[0]] = i; x.a = acc; x.m = acc + x[3] / 2; acc += x[3]; });
  var QI = { 日: '火', 月: '水', 气: '木', 罗: '火', 计: '土', 孛: '水' };
  function wx(s) { return QI[s[0]] || s[0]; }
  /* 某五行对命主：恩、难、本主、泄气、力损（后二名见 018） */
  function lei(x, m) { x = wx(x); m = wx(m); return x === m ? '本主' : G.SHENG[x] === m ? '恩' : G.KE[x] === m ? '难' : G.SHENG[m] === x ? '泄气' : '力损'; }
  var TZ = { 恩: 1, 难: -1, 本主: 0, 泄气: 0, 力损: 0 };

  var ju = {
    niu:  { at: '012-001', q: '行丑限牛度属金，必须稳行', go: [0, '牛', ''] },
    dou0: { at: '012-001', q: '斗属木，系是难度，但视木气干涉得缠何如', go: [0, '斗', ''] },
    dou1: { at: '012-001', q: '若木气三合正照，或居垣升殿，主多灾危', go: [0, '斗', '木气'] },
    dou2: { at: '012-001', q: '如有水孛引助木气，木又司令，寿止斗度', go: [0, '斗', '木气+水孛'] },
    dou3: { at: '012-001', q: '如或木气失缠受制，便主斗度，平安得意', go: [0, '斗', '金'] },
    yin:  { at: '012-001', q: '行至寅限难宫，且要木星失缠受制', go: [0, '箕', '木'] },
    ji:   { at: '012-001', q: '箕度属水，水能生木，纵吉亦凶', go: [0, '箕', ''] },
    wei:  { at: '012-001', q: '行至尾度，便许光霁', go: [0, '尾', ''] },
    yin2: { at: '012-001', q: '又逢水孛党木，木又得时，寅限之中，决死无疑', go: [0, '箕', '水孛+木'] },
    yin3: { at: '012-001', q: '设木得地，而有火罗，金计守照，相制相接', go: [0, '箕', '木+金计+火罗'] },
    yin4: { at: '012-002', q: '引去木星之祸，可许以寿，不可许以发福矣', go: [0, '箕', '木+金计+火罗'] },
    mao1: { at: '012-002', q: '此木气能生卯宫之火，乃化难生恩，反许发福', go: [0, '房', '木气'] },
    mao2: { at: '012-002', q: '有一火罗，必许大富，如火罗囚则福轻', go: [0, '房', '火罗'] },
    mao3: { at: '012-002', q: '水孛助难，生起木气，不但贫寒，必主夭折', go: [0, '房', '木气+水孛'] },
    xin:  { at: '012-002', q: '心度必招妻招妾，或遇阴贵', go: [0, '心', ''] },
    fang: { at: '012-002', q: '房度男女有喜事', go: [0, '房', ''] },
    di:   { at: '012-002', q: '氐度木土平平', go: [0, '氐', ''] },
    chen: { at: '012-002', q: '如金星与木气同宫或泊本宫木度，制煞为吉', go: [0, '角', '金'] },
    jiao: { at: '012-002', q: '行角木度，必主重重灾厄', go: [0, '角', ''] },
    chen2:{ at: '012-002', q: '如金缠火度，与火罗同，辰限发福', go: [0, '角', '金+火罗'] },
    zhen: { at: '012-002', q: '至轸限水，水能生木，如水星失缠，此限便好', go: [0, '轸', ''] },
    zhen2:{ at: '012-002', q: '或水得缠，近木气，又怕本宫木度，便断重福', go: [0, '轸', '水+木气'] },
    yi:   { at: '012-002', q: '限至翌度，三方四正，木气单行，有水孛相援的死', go: [0, '翼', '水孛+木气'] },
    yi2:  { at: '012-002', q: '如木气行限有金计火罗，皆不死', go: [0, '翼', '木气+金计+火罗'] },
    li:   { at: '012-002', q: '凡限至恩宫度皆吉，难宫度必凶，并以此例', go: [0, '翼', ''] },
    gong: { at: '012-017', q: '宫主得生，度主受伤，有灾不死', go: [0, '氐', '木气'] },
    gong2:{ at: '012-017', q: '度主得所，宫主受伤，刃星合度亦死', go: [0, '心', '木气+水孛'] },
    ben:  { at: '012-017', q: '如本主倘行本度，亦有灾有福', go: [1, '角', '斗', ''] },
    ji2:  { at: '012-017', q: '若夫火极明则灭，水极盛则泛', go: [1, '尾', '室', ''] },
    wu:   { at: '012-018', q: '凡限行此二度，皆无益于我', go: [0, '亢', ''] }
  };

  /* 一、立命子。x 可添的星；r[添的星]：v 吉 1 平 0 凶 -1，b 断语，s 理，l 线，j 句，g 通用
     线：A>B 生，A×B 克，A~B 同类相助，前加 - 即断。宫、度、命指三主 */
  function yinXian(d0, v0, b0, s0, j0) {   // 寅宫两度，救与不救同一套
    return { x: ['水孛', '木', '金计', '火罗'], r: {
      '': { v: v0, b: b0, s: s0, l: d0, j: [j0] },
      '木': { v: -1, b: '难宫得势', s: '寅宫主就是木星，它得地照限，直接克土。', l: '木~宫 宫×命', j: ['yin'] },
      '水孛+木': { v: -1, b: '极险', s: '水孛生木，木更有力克土，没有星来接应。', l: '水孛>木 木~宫 宫×命', j: ['yin2'] },
      '木+金计+火罗': { v: 0, b: '险解，不发', s: '金计克木，是「制」；木去生火，火来生土，是「接」。', l: '金计×木 宫>火罗 火罗>命 -宫×命', j: ['yin3', 'yin4'] },
      '水孛+木+金计+火罗': { v: 0, b: '有救', s: '水孛虽助木，金计制得住，火罗接得走。', l: '水孛>木 金计×木 宫>火罗 火罗>命 -宫×命', j: ['yi2'] } } };
  }
  function maoXian(v0, b0, s0, j0, du, su, ja, jb) {   // 卯宫三度
    return { x: ['木气', '水孛', '火罗'], r: {
      '': { v: v0, b: b0, s: s0, l: '宫>命', j: [j0] },
      '木气': { v: 1, b: '反许发福', s: '木本来克土，到卯宫先去生火，火再生土，难化成恩。', l: '木气>宫 宫>命' + du, j: ['mao1'].concat(ja) },
      '火罗': { v: 1, b: '必许大富', s: '火罗与宫主同类，生土的力更足。', l: '火罗~宫 宫>命', j: ['mao2'] },
      '木气+火罗': { v: 1, b: '必许大富', s: '木生火，火罗又助火，都归到土上。', l: '木气>宫 火罗~宫 宫>命' + du, j: ['mao2'] },
      '木气+水孛': { v: -1, b: '贫寒，且险', s: '水孛克住宫主火，恩星受伤；又生木气，难星反而得力。', l: '水孛×宫 水孛>木气 -宫>命' + du + su, j: ['mao3'].concat(jb) } } };
  }
  var ZI = {
    牛: { x: [], r: { '': { v: 0, b: '稳行', s: '土生金，只是泄气，不是难度。', j: ['niu'] } } },
    斗: { x: ['水孛', '木气', '金'], r: {
      '': { v: -1, b: '难度', s: '木克土。险到什么地步，看木气得不得力。', l: '度×命', j: ['dou0'] },
      '木气': { v: -1, b: '多灾危', s: '木气照限又强，度主得助，克土更重。', l: '木气~度 度×命', j: ['dou1'] },
      '木气+水孛': { v: -1, b: '极险', s: '水孛生木气，木又当令，难星力量到顶。', l: '水孛>木气 木气~度 度×命', j: ['dou2'] },
      '金': { v: 1, b: '平安得意', s: '木受了制，克不到土。书里没点名谁来制，照生克是金。', g: 1, l: '金×度 -度×命', j: ['dou3'] } } },
    箕: yinXian('度>宫 宫×命', -1, '纵吉亦凶', '度主水去生宫主木，木回头克土。', 'ji'),
    尾: yinXian('宫×命 度>命', 1, '便许光霁', '宫还是难宫，度已换成火，火生土。', 'wei'),
    心: maoXian(1, '遇阴贵', '心属月，宫主火生土。', 'xin', '', ' 水孛~度', [], ['gong2']),
    房: maoXian(1, '有喜事', '房属日，宫主、度主都来生土。', 'fang', ' 度>命', '', [], []),
    氐: maoXian(0, '平平', '度主与命主同是土，不增不减。', 'di', ' 木气×度', '', ['gong'], []),
    亢: { x: ['木气', '金', '火罗'], r: {
      '': { v: 0, b: '无恩无难', s: '亢度书里没有单下断语。土生金，只是泄气。', g: 1, j: ['wu'] },
      '木气+金': { v: 1, b: '制煞为吉', s: '木气是土的难星，金星与它同宫，把它制住。', l: '金×木气', j: ['chen'] },
      '金+火罗': { v: 1, b: '辰限发福', s: '火罗生土，是恩星到场。', g: 1, l: '火罗×金 火罗>命', j: ['chen2'] } } },
    角: { x: ['金', '火罗'], r: {
      '': { v: -1, b: '重重灾厄', s: '角属木，度主克土。', l: '度×命', j: ['jiao'] },
      '金': { v: 1, b: '制煞为吉', s: '金星落在角木度上，把木制住。', l: '金×度 -度×命', j: ['chen'] },
      '金+火罗': { v: 1, b: '辰限发福', s: '木去生火，火来生土，难星有了去处。', g: 1, l: '度>火罗 火罗>命 -度×命', j: ['chen2'] } } },
    轸: { x: ['水', '木气'], r: {
      '': { v: 1, b: '此限便好', s: '怕的是水去生木。水星失缠，就生不动。', j: ['zhen'] },
      '水+木气': { v: 0, b: '怕木，却断重福', s: '水有力，又近木气，照理是难星得助，原文接的却是「重福」。字或有讹，照录。', l: '水~度 水>木气', j: ['zhen2'] } } },
    翼: { x: ['水孛', '木气', '金计', '火罗'], r: {
      '': { v: 1, b: '恩度', s: '翼属火，火生土。', l: '度>命', j: ['li'] },
      '水孛+木气': { v: -1, b: '极险', s: '恩度也挡不住：木气克土，水孛又在后头生木。', l: '水孛>木气 木气×命', j: ['yi'] },
      '木气+金计+火罗': { v: 0, b: '有救', s: '金计制木，火罗接木生土。', l: '金计×木气 木气>火罗 火罗>命', j: ['yi2'] },
      '水孛+木气+金计+火罗': { v: 0, b: '有救', s: '水孛仍在生木，可木被金计制住，又被火罗引走。', l: '水孛>木气 金计×木气 木气>火罗 火罗>命', j: ['yi2'] } } }
  };
  /* 书里没逐度写的，照「恩宫度皆吉，难宫度必凶」推 */
  function tui(x) {
    var g = lei(G.GONG[x[2]], '土'), d = lei(x[1], '土'), t = g + d, en = t.indexOf('恩') >= 0, nan = t.indexOf('难') >= 0;
    return { v: en && !nan ? 1 : nan && !en ? -1 : 0, b: en && nan ? '恩难各半' : en ? (g === d ? '宫度皆恩' : g === '恩' ? '恩宫' : '恩度') : nan ? (g === '难' ? '难宫' : '难度') : '无恩无难',
      s: '这一度书里没有单写，照此例推。', g: 1, l: [line('宫', g), line('度', d)].join(' ').trim(), j: [en || nan ? 'li' : 'wu'] };
  }
  function line(w, k) { return k === '恩' ? w + '>命' : k === '难' ? w + '×命' : ''; }
  function zi(x) { return ZI[x[0]] || { x: [], r: { '': tui(x) } }; }

  /* 二、换命度：命组 → 限的七政 → 空手断语与逢星断语，逐条对原文。q 空即书里没写；v 为 null 是书里不空断，只说逢星 */
  var ZU = { 木: '四木', 金: '四金', 土: '四土', 火: '四日四火', 水: '四月四水' };
  function zu(c) { return QI[c] || c; }
  var BIAO = [
    ['木', '水', '006', 1, '大发迹', '行四水度，或逢水孛，大发迹也', {}],
    ['木', '月', '006', 1, '亦好', '行四月度上亦好', {
      金: [0, '半吉', '逢金半吉', '金克木，却又生水来养木，好坏各半。', '金>度'],
      火: [1, '发达', '逢火发达', '木生火本是泄气，书里却断发达。', '', 1],
      土计: [-1, '丧服重重', '若逢土计，丧服重重', '土克水，恩星受伤。', '土计×度 -度>命'] }],
    ['木', '火', '006', null, '', '行四火度，土不宜见金，主官灾破财', {
      金: [-1, '官灾破财', '行四火度，土不宜见金，主官灾破财', '木已被火泄，金又来克。', '金×命'] }],
    ['木', '日', '006', 0, '平平', '行四日度，平平', {}],
    ['木', '土', '007', 1, '平坦发福', '行四土度，平坦发福', {
      水: [1, '必定发', '逢水必定发', '水是木的恩星。', '水>命'],
      金: [-1, '极险', '逢金决死', '度主土去生金，金来克木。', '度>金 金×命'] }],
    ['木', '金', '007', -1, '大凶', '行金度无救，大凶', {
      水孛: [1, '反主大发', '逢水孛，反主大发。决因祸而致福', '金去生水，水来生木，难化成恩。', '度>水孛 水孛>命 -度×命'],
      金: [-1, '更险', '不宜见金则死矣', '难度上再逢难星。', '金~度'] }],
    ['金', '土', '009', 1, '大发', '行四土度，大发', {}],
    ['金', '日', '009', 0, '吉凶相半', '行四日度，吉凶相半，如有大凶，得贵人扶也', {}],
    ['金', '月水', '009', null, '', '行四月四水度，见木则发', {
      木: [1, '发', '行四月四水度，见木则发', '度主水生木，木是金所克的，书里断发。', '度>木', 1],
      气: [-1, '主孝服', '见气主孝服', '气也属木，断语却与木相反，不能混看。', '度>气', 1],
      火: [-1, '莫涉险', '见火莫登高涉险', '火克金，难星到场。', '火×命'] }],
    ['金', '木', '009', null, '', '行四木度，遇火罗决死', {
      火罗: [-1, '极险', '行四木度，遇火罗决死', '度主木去生火，火来克金。', '度>火罗 火罗×命'],
      '火罗+水': [0, '无妨', '有水制之，无妨', '水把火克住，金就脱了身。', '水×火罗 度>火罗 -火罗×命'] }],
    ['金', '火', '009', null, '', '行四火度，见土计大发', {
      土计: [1, '大发', '行四火度，见土计大发', '火去生土，土来生金，难化成恩。', '度>土计 土计>命 -度×命'],
      火: [-1, '极险', '见火必死', '难度上再逢难星。', '火~度'] }],
    ['土', '火日', '011', 1, '发达', '行四火四日度发达，贵则加官', {}],
    ['土', '月水', '011', 0, '平平', '行四月四水度，平平', {
      木气: [-1, '极险', '逢木气则死', '度主水去生木，木来克土。', '度>木气 木气×命'],
      火: [1, '造宅置田', '见火，主造宅置田', '火生土，恩星到场。', '火>命'] }],
    ['土', '金', '011', 0, '平平', '行四金度平平', {}],
    ['土', '木', '011', -1, '大凶', '行四木度大凶', {
      水: [-1, '极险', '见水必死', '水生木，难星更有力。', '水>度'] }],
    ['火', '水', '013', 1, '大发', '行四水度大发', {
      孛: [-1, '险在水', '行四水度，见孛星，主落水死', '孛助水势，来克火。', '孛~度'] }],
    ['火', '土', '013', -1, '主孝服', '行四土度，主孝服', {
      火: [1, '生男', '见火生男', '火来助本主。', '火~命'],
      金: [1, '生女', '见金生女', '土去生金。书里与见火对举。', '度>金'] }],
    ['火', '金', '013', 1, '骤发', '行四金度，亦骤发', {}],
    ['水', '火', '015', null, '', '行四火度见土，主跌死', {
      土: [-1, '极险', '行四火度见土，主跌死', '度主火去生土，土来克水。', '度>土 土×命'] }],
    ['水', '木', '015', 0, '平平', '行四木度平平', {}],
    ['水', '金', '015', 1, '大发', '行四金度大发', {}],
    ['水', '土', '015', null, '', '行四土度，见计必死', {
      计: [-1, '极险', '行四土度，见计必死', '计与土同类，难上加难。', '计~度'],
      土: [1, '亦好', '逢土亦好', '土与计同类，一好一凶，照生克说不通，照录。', '土~度', 1] }],
    ['水', '月', '015', 0, '平平', '行四月度平平', {
      罗: [-1, '主酒色之患', '见罗星，主酒色之患', '罗属火，水火相战。', '命×罗'] }]
  ];
  var TBL = {}, KIND = '木金土日月火水'.split('');
  function first(k) { for (var i = 0; i < XIU.length; i++) if (XIU[i][1] === k) return XIU[i][0]; }
  function firstZu(m) { for (var i = 0; i < XIU.length; i++) if (zu(XIU[i][1]) === m) return XIU[i][0]; }
  BIAO.forEach(function (B, n) {
    function add(q, star) {   // 一句一键；空手无断语者与首个逢星同句，去处给逢星
      for (var k in ju) if (ju[k].at === '012-' + B[2] && ju[k].q === q) { if (star) ju[k].go[3] = star; return k; }
      k = 'b' + n + (star || ''); ju[k] = { at: '012-' + B[2], q: q, go: [1, firstZu(B[0]), first(B[1][0]), star] }; return k;
    }
    var c = { v: B[3], b: B[4], j: add(B[5], ''), x: [], r: {} };
    Object.keys(B[6]).forEach(function (s) {
      var r = B[6][s];
      s.split('+').forEach(function (y) { if (c.x.indexOf(y) < 0) c.x.push(y); });
      c.r[s] = { v: r[0], b: r[1], s: r[3], l: r[4], li: r[5], j: [add(r[2], s)] };
    });
    B[1].split('').forEach(function (k) { TBL[B[0] + k] = c; });
  });
  /* 一格：书里有就用书里的；本主行本度看 017；其余没写 */
  function ge(m, k) {
    var c = TBL[m + k], t = lei(k, m);
    if (c) return c;
    if (t === '本主') return { v: 0, b: '有灾有福', j: k === m && (m === '火' || m === '水') ? 'ji2' : 'ben', x: [], r: {} };
    return { none: 1, v: TZ[t], b: '', j: TZ[t] ? 'li' : 'wu', x: [], r: {} };
  }
  function liwai(m, k) { var c = ge(m, k); return !c.none && c.v !== null && c.v !== TZ[lei(k, m)]; }

  /* 点一颗：先按「原有加减这一颗」找，书里没有这组合就取最近的一组 */
  function next(r, cur, s) {
    var a = cur ? cur.split('+') : [], on = a.indexOf(s) < 0;
    a = on ? a.concat(s) : a.filter(function (y) { return y !== s; });
    var best = '', bd = 99;
    Object.keys(r).concat(on ? [] : ['']).forEach(function (k) {
      var b = k ? k.split('+') : [];
      if ((b.indexOf(s) >= 0) !== on) return;
      var d = a.filter(function (y) { return b.indexOf(y) < 0; }).length + b.filter(function (y) { return a.indexOf(y) < 0; }).length + b.length / 100;
      if (d < bd) { bd = d; best = k; }
    });
    return best;
  }
  function parse(l) {
    return (l || '').split(' ').filter(Boolean).map(function (x) {
      var off = x[0] === '-'; if (off) x = x.slice(1);
      var m = /^(.+)([>×~])(.+)$/.exec(x);
      return { off: off, a: m[1], k: m[2], b: m[3] };
    });
  }

  var R1 = 110, R2 = 135, R3 = 163, RK = 171;
  function pt(a, r) { a = a * Math.PI / 180; return (r * Math.cos(a)).toFixed(1) + ' ' + (r * Math.sin(a)).toFixed(1); }
  function slice(a, b, r0, r1) { return 'M' + pt(a, r0) + 'L' + pt(a, r1) + 'A' + r1 + ' ' + r1 + ' 0 0 1 ' + pt(b, r1) + 'L' + pt(b, r0) + 'A' + r0 + ' ' + r0 + ' 0 0 0 ' + pt(a, r0) + 'Z'; }

  function init(el, api) {
    var tab = 0, S = [{ xian: '斗', x: '' }, { ming: '角', xian: '牛', x: '' }], kan = {};
    el.innerHTML = '<div class="t-tabs"></div><p class="gt-wen"></p><div class="gt-stage"><svg viewBox="-184 -184 368 368" role="group" aria-label="十二宫二十八宿走限盘"><g class="zx-pan"></g><g class="zx-zhen"></g><g class="zx-xin"></g></svg></div><div class="zx-biao"></div><div class="gt-jie" aria-live="polite"></div>';
    var $ = function (s) { return el.querySelector(s); };
    var tabs = $('.t-tabs'), wen = $('.gt-wen'), svg = $('svg'), pan = $('.zx-pan'), zhen = $('.zx-zhen'), xin = $('.zx-xin'), biao = $('.zx-biao'), jie = $('.gt-jie');

    /* 盘：只画一次 */
    pan.innerHTML = XIU.map(function (x) {
      return '<path class="zx-ge" d="' + slice(x.a, x.a + x[3], R2, R3) + '"/>';
    }).join('') + api.ZHI.split('').map(function (z, i) {
      var p = api.ring(i, 0, 0, (R1 + R2) / 2), w = api.GONG[z];
      return '<path class="zx-gong" d="' + slice(75 + i * 30, 105 + i * 30, R1, R2) + '"/><text class="zx-z" x="' + p.x.toFixed(1) + '" y="' + p.y.toFixed(1) + '">' + z + '<tspan class="wx-' + wx(w) + '" dx="2">' + w + '</tspan></text>';
    }).join('') + XIU.map(function (x) {
      var p = pt(x.m, (R2 + R3) / 2).split(' ');
      return '<text class="zx-x wx-' + wx(x[1]) + '" x="' + p[0] + '" y="' + p[1] + '">' + x[0] + '</text>';
    }).join('') + '<circle class="zx-hit" r="' + ((R1 + RK + 13) / 2) + '" stroke-width="' + (RK + 13 - R1) + '"/>';
    zhen.innerHTML = ['命', '限'].map(function (t) {
      return '<g class="zx-k' + (t === '限' ? ' is-xian' : '') + '" tabindex="0" role="slider" aria-label="' + t + '" aria-valuemin="1" aria-valuemax="28"><path d="M' + R1 + ' 0H' + (RK - 12) + '"/><g style="transform:translate(' + RK + 'px,0)"><g class="zx-t"><circle r="12"/><text>' + t + '</text></g></g></g>';
    }).join('');
    var ges = pan.querySelectorAll('.zx-ge'), gongs = pan.querySelectorAll('.zx-gong'), xius = pan.querySelectorAll('.zx-x'), ks = zhen.children, ang = [90, 90];

    function put(i, a) {   // 就近转过去
      a = ang[i] + ((a - ang[i]) % 360 + 540) % 360 - 180; ang[i] = a;
      ks[i].style.transform = 'rotate(' + a + 'deg)';
      ks[i].querySelector('.zx-t').style.transform = 'rotate(' + -a + 'deg)';
    }
    function mx() { return tab ? zu(XIU[IX[S[1].ming]][1]) : '土'; }
    function key() { return mx() + XIU[IX[S[1].xian]][1]; }

    function draw() {
      var s = S[tab], x = XIU[IX[s.xian]], m = mx(), R, C, open = !tab || kan[key()];
      if (tab) {
        C = ge(m, x[1]);
        var b0 = { v: C.v, b: C.b, l: line('度', lei(x[1], m)), j: [C.j] };
        R = s.x ? C.r[s.x] : b0;
        if (s.x && R.l.indexOf('度×命') < 0 && R.l.indexOf('度>命') < 0) R = Object.assign({}, R, { l: (R.l + ' ' + b0.l).trim() });
      } else { C = zi(x); R = C.r[s.x]; }

      tabs.innerHTML = api.tabs(['立命子', '换命度'], tab, 'data-t');
      wen.textContent = tab ? '拖「命」或「限」，先断吉凶，再对原文。' : '命主土，拖「限」走，点星看险怎么解。';
      var same = tab && s.ming === s.xian;
      put(0, tab ? XIU[IX[s.ming]].m - (same ? 4.5 : 0) : 90);
      put(1, x.m + (same ? 4.5 : 0));
      ks[0].classList.toggle('is-ding', !tab);
      ks[0].setAttribute('tabindex', tab ? 0 : -1);
      [s.ming || '虚', s.xian].forEach(function (q, i) { ks[i].setAttribute('aria-valuenow', IX[q] + 1); ks[i].setAttribute('aria-valuetext', q + XIU[IX[q]][1] + '度'); });
      XIU.forEach(function (y, i) {
        ges[i].classList.toggle('is-on', y === x);
        xius[i].classList.toggle('is-an', !!tab && y[1] !== x[1] && zu(y[1]) !== m);
      });
      api.ZHI.split('').forEach(function (z, i) { gongs[i].classList.toggle('is-on', !tab && z === x[2]); });

      /* 盘心 */
      var g = api.GONG[x[2]], cur = s.x ? s.x.split('+') : [], P = { 命: { x: 0, y: 64, r: 19, t: tab ? XIU[IX[s.ming]][1] : '土', lab: tab ? s.ming + '度命' : '命主' }, 度: { x: tab ? 0 : 50, y: tab ? -6 : 10, r: 19, t: x[1], lab: x[0] + '度主' } };
      if (!tab) P.宫 = { x: -50, y: 10, r: 19, t: g, lab: x[2] + '宫主' };
      var xs = open ? C.x : [];
      xs.forEach(function (y, i) {
        var a = (-90 + (i - (xs.length - 1) / 2) * (tab ? 42 : 33)) * Math.PI / 180;
        P[y] = { x: 84 * Math.cos(a), y: 84 * Math.sin(a), r: 17, t: y, star: 1, in: cur.indexOf(y) >= 0 };
      });
      var L = open ? parse(R.l) : [], h = api.DEFS;
      L.forEach(function (l) {
        var a = P[l.a], b = P[l.b], bend = 0;
        if (a.star && b === P.命) bend = a.x > 0 ? (tab ? 34 : -46) : (tab ? -34 : 46);
        if (tab && a.star && b === P.命 && Math.abs(a.x) < 1) bend = 62;
        h += api.link(a, b, { kind: l.k === '>' ? 'sheng' : l.k === '×' ? 'ke' : 'dong', off: l.off, bend: bend });
      });
      var zt = {};
      L.forEach(function (l) { if (!l.off && P[l.a].star && (l.b === '宫' || l.b === '度')) zt[l.b] = l.k === '×' ? '受伤' : zt[l.b] || (l.k === '>' ? '得生' : '得助'); });
      Object.keys(P).forEach(function (k) {
        var p = P[k], X = p.x.toFixed(1), Y = p.y.toFixed(1);
        h += '<g class="gt-node wx-' + wx(p.t) + (p.star && !p.in ? ' is-ying' : '') + (zt[k] === '受伤' ? ' is-shang' : '') + '"' + (p.star ? ' data-go="' + k + '" role="button" tabindex="0" aria-pressed="' + p.in + '" aria-label="' + (p.in ? '拿开' : '添') + k + '"' : '') + '>' +
          (p.star ? '<circle class="zx-tap" cx="' + X + '" cy="' + Y + '" r="24"/>' : '') +
          '<circle cx="' + X + '" cy="' + Y + '" r="' + p.r + '"/>' + (k === '命' ? '<circle class="zhu" cx="0" cy="' + Y + '" r="23"/>' : '') +
          '<text x="' + X + '" y="' + Y + '"' + (p.t.length > 1 ? ' class="er"' : '') + '>' + p.t + '</text>' +
          (p.lab ? '<text class="lab" x="' + (k === '命' ? 0 : tab ? 44 : p.x * 1.3) + '" y="' + (k === '命' ? 97 : tab ? p.y : p.y + 29) + '">' + p.lab + '</text>' : '') + '</g>';
      });
      xin.innerHTML = h;

      /* 图下 */
      var tong = '<span class="gt-tong">通用</span>', cls = function (v) { return v > 0 ? 'good' : v < 0 ? 'bad' : ''; };
      if (!tab) {
        biao.innerHTML = '<div class="gt-row zx-zhu">' + [['宫主', '宫', g], ['度主', '度', x[1]]].map(function (r) {
          var t = lei(r[2], '土');
          return '<span><span class="dim">' + r[0] + '</span> <i class="wx-' + wx(r[2]) + '">' + r[2] + '</i> <span class="' + cls(TZ[t]) + '">' + (TZ[t] ? t + r[1] : t) + '</span>' + (zt[r[1]] ? '，' + zt[r[1]] : '') + '</span>';
        }).join('') + '</div>';
        jie.innerHTML = '<b class="' + cls(R.v) + '">' + R.b + '</b><p>' + R.s + (R.g ? tong : '') + '</p>';
        api.light(R.j);
        return;
      }
      biao.innerHTML = '<div class="zx-hang" role="group" aria-label="' + ZU[m] + '度命，行七种度">' + KIND.map(function (k) {
        var c = ge(m, k), w = !kan[m + k] ? '' : c.none ? '未写' : c.v === null ? '看星' : ['凶', '平', '发'][c.v + 1];
        return '<button type="button" data-k="' + k + '" aria-pressed="' + (k === x[1]) + '"><i class="wx-' + wx(k) + '">' + k + '</i><small class="' + (!w || c.none || c.v === null ? '' : cls(c.v)) + '">' + (w || '·') + (w && liwai(m, k) ? '<em>例外</em>' : '') + '</small></button>';
      }).join('') + '</div>';
      var t = lei(x[1], m), ze = { 恩: '度主来生，是恩度，照例该发。', 难: '度主来克，是难度，照例该凶。', 本主: '度主与命主同类，照例平看。', 泄气: '命主去生度主，叫泄气，照例无益。', 力损: '命主去克度主，叫力损，照例无益。' }[t];
      if (!open) {
        jie.innerHTML = '<p class="zx-cai"><span>' + m + '命行' + x[1] + '度，该断</span>' + ['发', '平', '凶'].map(function (w, i) { return '<button type="button" data-c="' + (1 - i) + '">' + w + '</button>'; }).join('') + '</p>';
        api.light(['li']);
        return;
      }
      var ni = kan[key()].c, b, p;
      if (s.x) {
        var from = C.v === null ? TZ[t] : C.v;
        b = '<b class="' + cls(R.v) + '">' + R.b + '</b>' + (from * R.v < 0 ? '<span class="zx-fan">翻案</span>' : '') + (R.li ? '<span class="zx-fan">例外</span>' : '');
        p = R.s + tong;
      } else {
        b = C.none ? '<b>书里没写这一格</b>' : C.v === null ? '<b>不空断，看逢什么星</b>' : '<b class="' + cls(C.v) + '">' + C.b + '</b><span class="zx-fan">' + (liwai(m, x[1]) ? '例外' : '合通则') + '</span>';
        p = (ni === undefined || C.none || C.v === null ? '' : '你断「' + ['凶', '平', '发'][ni + 1] + '」。') + ze + (m + x[1] === '火水' ? '这里连写两句「行四水度」，前一句疑是别度，照录。' : '') + (C.none ? tong : '');
      }
      jie.innerHTML = b + '<p>' + p + '</p>';
      api.light(s.x && R.j[0] !== C.j && C.v !== null ? [C.j].concat(R.j) : R.j);
    }

    function move(i, q) { var s = S[tab], k = i ? 'xian' : 'ming'; if (s[k] === q) return; s[k] = q; s.x = ''; draw(); }
    function at(p) {
      var a = ((Math.atan2(p.y, p.x) * 180 / Math.PI - 85) % 360 + 360) % 360 + 85;
      for (var i = 0; i < XIU.length; i++) if (a < XIU[i].a + XIU[i][3]) return XIU[i][0];
      return '危';
    }
    var who = 1;
    function start(p) {
      var d = function (i) { var a = ang[i] * Math.PI / 180; return Math.hypot(p.x - RK * Math.cos(a), p.y - RK * Math.sin(a)); };
      who = tab && d(0) < 24 && d(0) < d(1) ? 0 : 1;
      svg.classList.add('is-tuo');
      if (d(who) > 24) move(who, at(p));
    }
    var on = { start: start, move: function (p) { move(who, at(p)); }, end: function () { svg.classList.remove('is-tuo'); } };
    api.drag(pan.querySelector('.zx-hit'), on); api.drag(ks[0], on); api.drag(ks[1], on);

    function tap(y) {
      var s = S[tab], x = XIU[IX[s.xian]], r = tab ? ge(mx(), x[1]).r : zi(x).r;
      s.x = next(r, s.x, y); draw();
      var f = xin.querySelector('[data-go="' + y + '"]'); if (f) f.focus({ preventScroll: true });
    }
    el.addEventListener('click', function (ev) {
      var t = ev.target.closest('[data-t],[data-go],[data-k],[data-c]');
      if (!t) return;
      var d = t.dataset;
      if (d.t !== undefined) { tab = +d.t; draw(); }
      else if (d.go) tap(d.go);
      else if (d.k) { if (XIU[IX[S[1].xian]][1] !== d.k) move(1, first(d.k)); }
      else { kan[key()] = { c: +d.c }; draw(); }
    });
    svg.addEventListener('keydown', function (ev) {
      var t = ev.target.closest('[data-go]'), i = Array.prototype.indexOf.call(ks, ev.target);
      if (t && (ev.key === 'Enter' || ev.key === ' ')) { ev.preventDefault(); tap(t.getAttribute('data-go')); }
      var st = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[ev.key];
      if (i >= 0 && st && (i || tab)) { ev.preventDefault(); move(i, XIU[(IX[i ? S[tab].xian : S[tab].ming] + st + 28) % 28][0]); }
    });
    function go(v) {
      tab = v[0];
      if (tab) { S[1] = { ming: v[1], xian: v[2], x: v[3] }; kan[key()] = kan[key()] || {}; }
      else S[0] = { xian: v[1], x: v[2] };
      draw();
    }
    draw();
    return { go: go };
  }

  function test(ok, text) {
    ok(XIU.length === 28 && acc === 445, '二十八宿铺满一周');
    KIND.forEach(function (k) { ok(XIU.filter(function (x) { return x[1] === k; }).length === 4, '四' + k + '度'); });
    /* 原文各命组所列宿名，与表中五行相合 */
    [['006', '角斗奎井', '木'], ['009', '亢牛娄鬼', '金'], ['011', '氐柳胃女', '土'], ['013', '房虚昴星尾觜室翼', '火'], ['015', '心危毕张箕壁参轸', '水']].forEach(function (a) {
      ok(text['012-' + a[0]].indexOf(a[1] + '安命') >= 0, a[1] + ' 见于原文');
      a[1].split('').forEach(function (c) { ok(zu(XIU[IX[c]][1]) === a[2], c + ' 属' + a[2]); });
    });
    function lines(l, w, n) {
      parse(l).forEach(function (x) {
        var a = w[x.a] || wx(x.a), b = w[x.b] || wx(x.b);
        ok(x.k === '~' ? a === b : (x.k === '>' ? G.SHENG : G.KE)[a] === b, n + ' 线 ' + x.a + x.k + x.b + ' 生克不合');
      });
    }
    XIU.forEach(function (x) {
      var Z = zi(x);
      Object.keys(Z.r).forEach(function (k) {
        var r = Z.r[k], n = '立命子 ' + x[0] + ' ' + k;
        lines(r.l, { 宫: wx(G.GONG[x[2]]), 度: wx(x[1]), 命: '土' }, n);
        if (k) k.split('+').forEach(function (y) { ok(Z.x.indexOf(y) >= 0, n + ' 无星 ' + y); });
        parse(r.l).forEach(function (l) { [l.a, l.b].forEach(function (y) { ok('宫度命'.indexOf(y) >= 0 || k.split('+').indexOf(y) >= 0, n + ' 线上 ' + y + ' 不在场'); }); });
        ok(r.j.length && r.j.length < 3, n + ' 句数'); r.j.forEach(function (j) { ok(ju[j], n + ' 无句 ' + j); });
      });
      Z.x.forEach(function (y) { ok(next(Z.r, '', y).split('+').indexOf(y) >= 0, x[0] + ' 点不进 ' + y); });
    });
    /* 断语的吉凶与引文字面相合 */
    var JI = /发|好|贵|无妨|生男|生女|造宅置田/, XIONG = /死|凶|灾|服|患|险/;
    BIAO.forEach(function (B) {
      var n = B[0] + '命行' + B[1], c = TBL[B[0] + B[1][0]];
      function q(v, s) { ok(text['012-' + B[2]].split(s).length === 2, n + '「' + s + '」须只见一处'); if (v === 1) ok(JI.test(s), n + ' 吉：' + s); if (v === -1) ok(XIONG.test(s), n + ' 凶：' + s); }
      q(B[3], B[5]);
      B[1].split('').forEach(function (k) { ok(B[5].indexOf(k) >= 0, n + ' 引文有「' + k + '」度'); });
      Object.keys(B[6]).forEach(function (s) {
        var r = B[6][s]; q(r[0], r[2]);
        ok(r[2].indexOf(s.split('+').pop()) >= 0, n + ' 引文点到 ' + s);
        B[1].split('').forEach(function (k) { lines(r[4], { 度: wx(k), 命: B[0] }, n + ' 逢' + s); });
        ok(next(c.r, '', s.split('+').pop()) === s, n + ' 点不到 ' + s);
      });
    });
    Object.keys(ju).forEach(function (k) {
      var g = ju[k].go, r;
      if (!g[0]) ok(zi(XIU[IX[g[1]]]).r[g[2]], k + ' 去处不存在');
      else { r = ge(zu(XIU[IX[g[1]]][1]), XIU[IX[g[2]]][1]); ok(g[3] ? r.r[g[3]] : !r.none, k + ' 去处不存在'); ok((g[3] ? r.r[g[3]].j[0] : r.j) === k, k + ' 去处引的不是本句'); }
      Object.keys(ju).forEach(function (i) {
        if (i <= k || ju[i].at !== ju[k].at) return;
        var t = text[ju[k].at], a = t.indexOf(ju[k].q), b = t.indexOf(ju[i].q);
        ok(a + ju[k].q.length <= b || b + ju[i].q.length <= a, k + ' 与 ' + i + ' 重叠');
      });
    });
  }
  G.def('012', { zhi: '限走到一步，宫主、度主要分开看，有星来解就不怕。', ju: ju, init: init, test: test });
})();
