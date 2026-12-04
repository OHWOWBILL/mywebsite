/* 秘传模式：十二宫环盘
   命宫取八字命宫之支，逆布十二宫；各宫按地支注神煞：
   墨书（年支起）：岁前诸神及其从神、劫煞一系、红鸾天喜孤寡、的煞囚狱披头浮沉血刃等；
   蓝书（日干、日支、月支起）：天乙、禄、刃、文昌、福星、太极、国印、流霞、红艳、桃花、天医、血刃。
   角上小字：日干在该支的十二长生。 */
(function (root) {
  var isNode = typeof module !== 'undefined' && module.exports;
  var B = isNode ? require('./bazi.js') : root.BZ;
  var mod = function (a, n) { return ((a % n) + n) % n; };

  var GONG = ['命宫', '财帛', '兄弟', '田宅', '男女', '奴仆', '夫妻', '疾厄', '迁移', '官禄', '福德', '相貌'];

  // 岁前十二神（自太岁顺行），每位带从神
  var SUIQIAN = [
    ['太岁', '剑锋', '伏尸'],
    ['太阳', '天空', '晦气'],
    ['丧门', '地丧'],
    ['太阴', '贯索', '勾绞'],
    ['官符', '五鬼', '飞符', '三台', '将星'],
    ['死符', '小耗', '月德'],
    ['岁破', '大耗', '阑干', '地解', '月空'],
    ['龙德', '紫微'],
    ['白虎', '破碎'],
    ['天德', '卷舌', '绞杀'],
    ['吊客', '天狗'],
    ['病符', '陌越']
  ];

  // 三合局之首：申子辰→0（水局），亥卯未→1，寅午戌→2，巳酉丑→3
  var SAN = function (z) { return [0, 3, 2, 1, 0, 3, 2, 1, 0, 3, 2, 1][z]; };
  // 各三合局的 劫煞、灾煞、指背、咸池、攀鞍、驿马、华盖
  var JIE0 = [5, 8, 11, 2];                               // 劫煞起处，余者依次相隔
  var JIESHA = { 劫煞: 0, 灾煞: 1, 指背: 3, 咸池: 4, 攀鞍: 8, 驿马: 9, 华盖: 11 };
  var jie = function (name, s) { return mod(JIE0[s] + JIESHA[name], 12); };

  function yearSha(yz) {
    var out = [], s = SAN(yz), k;
    for (k in JIESHA) out.push({ name: k, zhi: jie(k, s) });
    out.push({ name: '黄幡', zhi: jie('华盖', s) });
    var hl = mod(3 - yz, 12);
    out.push({ name: '红鸾', zhi: hl }, { name: '天喜', zhi: mod(hl + 6, 12) });
    var g = Math.floor(mod(yz + 1, 12) / 3);              // 亥子丑、寅卯辰、巳午未、申酉戌
    out.push({ name: '孤辰', zhi: [2, 5, 8, 11][g] }, { name: '寡宿', zhi: [10, 1, 4, 7][g] });
    out.push({ name: '天哭', zhi: mod(6 - yz, 12) });
    out.push({ name: '披麻', zhi: mod(yz - 3, 12) });
    out.push({ name: '六厄', zhi: [3, 6, 9, 0][s] });
    out.push({ name: '岁合', zhi: mod(1 - yz, 12) });
    // 以下五煞各有本法，丑年恰与岁前诸神同宫，他年不同
    out.push({ name: '的煞', zhi: [5, 9, 1][yz % 3 === 0 ? 0 : yz % 3 === 2 ? 1 : 2] }); // 子午卯酉巳、寅申巳亥酉、辰戌丑未丑
    out.push({ name: '囚狱', zhi: jie('灾煞', s) });                                       // 与灾煞同位
    out.push({ name: '披头', zhi: mod(4 - yz, 12) });                                      // 辰上起子逆行
    out.push({ name: '浮沉', zhi: mod(10 - yz, 12) }, { name: '血刃', zhi: mod(10 - yz, 12) }); // 戌上起子逆行
    return out;
  }

  var TIANYI = [[1, 7], [0, 8], [11, 9], [11, 9], [1, 7], [0, 8], [1, 7], [6, 2], [5, 3], [5, 3]];
  var LU = [2, 3, 5, 6, 5, 6, 8, 9, 11, 0];
  var WENCHANG = [5, 6, 8, 9, 8, 9, 11, 0, 2, 3];
  var FUXING = [2, 1, 0, 9, 8, 7, 6, 5, 4, 3];
  var TAIJI = [[0, 6], [0, 6], [3, 9], [3, 9], [4, 10], [1, 7], [2, 11], [2, 11], [5, 8], [5, 8]];
  var GUOYIN = [10, 11, 1, 2, 1, 2, 4, 5, 7, 8];
  var LIUXIA = [9, 10, 7, 8, 5, 6, 4, 3, 11, 2];
  var HONGYAN = [6, 8, 2, 7, 4, 4, 10, 9, 0, 8];
  var REN = [3, 4, 6, 7, 6, 7, 9, 10, 0, 1];               // 常用羊刃表，飞刃取其冲
  var XUEREN = [1, 7, 2, 8, 3, 9, 4, 10, 5, 11, 6, 0];   // 自寅月起

  function daySha(dg, dz, mz) {
    var out = [];
    TIANYI[dg].forEach(function (z) { out.push({ name: '天乙', zhi: z }); });
    out.push({ name: '禄神', zhi: LU[dg] });
    out.push({ name: '羊刃', zhi: wangOf(dg) });
    out.push({ name: '飞刃', zhi: mod(REN[dg] + 6, 12) });
    out.push({ name: '文昌', zhi: WENCHANG[dg] });
    out.push({ name: '福星', zhi: FUXING[dg] });
    TAIJI[dg].forEach(function (z) { out.push({ name: '太极', zhi: z }); });
    out.push({ name: '国印', zhi: GUOYIN[dg] });
    out.push({ name: '流霞', zhi: LIUXIA[dg] });
    out.push({ name: '红艳', zhi: HONGYAN[dg] });
    out.push({ name: '桃花', zhi: jie('咸池', SAN(dz)) });
    out.push({ name: '天医', zhi: mod(mz - 1, 12) });
    out.push({ name: '血刃', zhi: XUEREN[mod(mz - 2, 12)] });
    return out;
  }
  function wangOf(g) { for (var z = 0; z < 12; z++) if (B.stage(g, z) === '帝旺') return z; return -1; }

  // C：bazi.js chart()；A：analyze()
  function ring(C, A) {
    var P = C.pillars, yz = P[0].zhi, dg = P[2].gan, dz = P[2].zhi, mz = P[1].zhi;
    var mgZ = B.parseGZ(A.minggong.name) % 12;
    var cells = [];
    for (var z = 0; z < 12; z++) cells.push({ zhi: z, gong: GONG[mod(mgZ - z, 12)], mo: [], lan: [], stage: B.stage(dg, z), tai: false });
    SUIQIAN.forEach(function (names, k) { var c = cells[mod(yz + k, 12)]; c.mo = c.mo.concat(names); if (!k) c.tai = true; });
    yearSha(yz).forEach(function (s) { if (cells[s.zhi].mo.indexOf(s.name) < 0) cells[s.zhi].mo.push(s.name); });
    daySha(dg, dz, mz).forEach(function (s) { cells[s.zhi].lan.push(s.name); });
    return { cells: cells, ming: mgZ };
  }

  // 十年一列的流年表：自出生年所在之旬起，每列十一年（庚至庚，首尾相接）
  function liunian(y0, cols) {
    var start = y0 - mod(y0, 10), out = [];
    for (var c = 0; c < (cols || 6); c++) {
      var col = [];
      for (var r = 0; r <= 10; r++) { var y = start + c * 10 + r; col.push({ y: y, name: B.gzName(B.yearGZ(y)) }); }
      out.push(col);
    }
    return out;
  }

  // 一句释义（点神煞可看）；蓝书血刃与墨书同名异法，另列
  var SHI = {
    太岁: '一年之主，遇吉则吉、遇凶则凶', 剑锋: '刀光血光、意外伤', 伏尸: '跌打损伤、病厄不测', 的煞: '暗金的煞：刑伤口舌、意外',
    太阳: '吉星，贵人压凶，利男', 天空: '逢之力减，有名无实', 晦气: '运滞多阻，虚花耗财',
    丧门: '孝服、破财、心烦', 地丧: '同丧门', 披头: '近亲孝服、口舌', 囚狱: '官讼牢狱、失去自由',
    太阴: '吉星，贵人，利女，防桃色', 贯索: '纠缠牵连、官非', 勾绞: '牵连羁绊，口舌刑狱',
    官符: '官非诉讼、虚耗', 五鬼: '小人搬弄是非', 飞符: '是非诉讼', 三台: '利考试文书', 将星: '权柄统领（家父另有所本）',
    死符: '不测之事、病厄', 小耗: '小破财、防车关被盗', 月德: '贵人，逢凶化吉',
    岁破: '冲太岁，最凶，诸事生变', 大耗: '大破财', 阑干: '阻滞破耗', 地解: '解神，能解凶', 月空: '家父另有所本，未见专条',
    龙德: '吉星，贵人高照、利升迁', 紫微: '同龙德，贵人',
    白虎: '大凶，血光外伤、不利六亲', 破碎: '暗金的煞别名，支离流血', 浮沉: '起落不定，防水厄', 血刃: '血光开刀，女命防产厄',
    天德: '吉，逢凶化吉', 卷舌: '口舌是非、官讼', 绞杀: '未见专条，近勾绞', 吊客: '孝服、远方丧闻', 天狗: '口舌损伤、血光',
    病符: '病灾虚惊', 陌越: '谋事难成',
    劫煞: '劫夺破财；配官贵反主权', 灾煞: '血光横祸；有福神主武权', 指背: '招妒、背后议论', 咸池: '桃花，酒色多情',
    攀鞍: '鞍马出行、升迁', 驿马: '奔波迁动，动中得财', 华盖: '孤高，艺术宗教缘', 黄幡: '同华盖位，主病与六畜损',
    红鸾: '婚姻喜事', 天喜: '喜庆添丁', 孤辰: '孤独，男忌', 寡宿: '孤独，女忌', 天哭: '刑克哭泣、六亲缘薄',
    披麻: '孝服丧事', 六厄: '一生蹇滞，剥官之煞', 岁合: '与太岁相合',
    天乙: '最尊贵神，凶煞避之', 禄神: '衣禄，养命之源', 羊刃: '刚烈宰割，过极为凶', 飞刃: '外来刀伤横祸',
    文昌: '聪明好学，逢凶化吉', 福星: '福气、受宠光', 太极: '福禄兼得，喜玄学', 国印: '掌印之权，诚实守规',
    流霞: '血光外伤，女命防产厄', 红艳: '多情，异性缘', 桃花: '酒色多情', 天医: '医药玄学之缘'
  };
  var SHI_LAN = { 血刃: '防外伤手术出血（月令血忌）' };
  function shi(name, lan) { return (lan && SHI_LAN[name]) || SHI[name] || ''; }

  var api = { GONG: GONG, shi: shi, SUIQIAN: SUIQIAN, ring: ring, liunian: liunian, yearSha: yearSha, daySha: daySha };
  if (isNode) module.exports = api; else root.BZ_MC = api;
})(this);
