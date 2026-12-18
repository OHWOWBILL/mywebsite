/* =========================================================
   七政四余 · 共享纯计算理法引擎（UMD，无 DOM 依赖）
   ---------------------------------------------------------
   服务站点：
     · /qizheng/（理法透视：行年总览 + 妻财子禄六亲双轨引擎）
     · /yanli/（观象演理台：通过 natal-engine.js 薄桥接保持 100% 向后兼容）

   严格复用：
     · /xingpan/xingpan.js (window.XP)
     · /qizheng/qizheng.js (window.QZ)
     · /bazi/bazi.js (window.BZ，可选，用于精确立春年柱；无 BZ 时以太阳黄经 315° 自动回退)

   设计底线：
     1. 仅用主干骨架：洞微大限（《星平会海·定行限度分秒诀》百年年限）+ 流年小限 +
        原局核心恩难 + 流年实历主星/四余（土火木罗计孛气）及 24 半月太阳/火/金精测。
     2. 严守古籍原典：《星平会海》卷首 007（昼天乙/夜玉堂）、卷三 039（岁驾）、
        卷五 066（禄勋/科名星/红鸾天喜/驿马）、卷二 030（分昼夜）、卷四 057（一综星机）。
     3. 严格区分本命神煞与流年神煞，永不混标。
     4. 严格双轨独立太极：宫轨（宫主星五行）与星轨（自然象征星各自五行）独立计算恩难与通关，
        绝不跨五行加减抵消；逐月输出双轨状态与共振/分歧标记。
   ========================================================= */
(function (root) {
  'use strict';
  var isNode = typeof module !== 'undefined' && module.exports;
  var XP = isNode ? require('../xingpan/xingpan.js') : root.XP;
  var QZ = isNode ? require('./qizheng.js') : root.QZ;
  var BZ = null;
  if (isNode) {
    try { BZ = require('../bazi/bazi.js'); } catch (e) { BZ = null; }
  } else {
    BZ = root.BZ || null;
  }

  function mod(a, n) { return ((a % n) + n) % n; }
  function wrap180(x) { return mod(x + 180, 360) - 180; }
  function clamp01(v) { return Math.max(0, Math.min(1, v)); }
  function round1(v) { return Math.round(v * 10) / 10; }

  /* ================ 零、五行生克与恩难用仇 ================ */
  var WX_GEN = { '木': '火', '火': '土', '土': '金', '金': '水', '水': '木' };
  var WX_KE  = { '木': '土', '土': '水', '水': '火', '火': '金', '金': '木' };

  function wxRelation(a, b) {
    if (a === b) return { type: 'bihe', label: '比和', dir: 0 };
    if (WX_GEN[a] === b) return { type: 'sheng', label: '生', dir: 1 };
    if (WX_GEN[b] === a) return { type: 'beisheng', label: '得生', dir: -1 };
    if (WX_KE[a] === b) return { type: 'ke', label: '克', dir: 1 };
    if (WX_KE[b] === a) return { type: 'beike', label: '受克', dir: -1 };
    return { type: 'none', label: '平', dir: 0 };
  }

  // 以某五行（命主/宫主/象征星）为太极体，判定他星的恩难用仇
  function enNanRole(bodyWx, starWx) {
    if (WX_GEN[starWx] === bodyWx) return { id: 'en', name: '恩星', desc: '生我者为恩，资培有情' };
    if (WX_KE[starWx] === bodyWx)  return { id: 'nan', name: '难星', desc: '克我者为难，制逼相攻' };
    if (WX_KE[bodyWx] === starWx)  return { id: 'cai', name: '财/用', desc: '我克者为用，劳而可控' };
    if (WX_GEN[bodyWx] === starWx) return { id: 'xie', name: '泄/制难', desc: '我生者能盗气，亦能制难' };
    return { id: 'bi', name: '比助', desc: '同气相求，并力护持' };
  }

  /* ================ 一、古典年干支神煞与昼夜权重（严格对照《星平会海》原文） ================ */
  var GAN = '甲乙丙丁戊己庚辛壬癸';

  // 1. 禄勋（《星平会海·卷五·066 论官禄》066-058~061）：
  //    甲禄在寅，乙禄在卯，丙戊禄在巳，丁己禄在午，庚禄在申，辛禄在酉，壬禄在亥，癸禄在子。
  var LUXUN_ZHI = [2, 3, 5, 6, 5, 6, 8, 9, 11, 0];

  // 2. 科名星（《星平会海·卷五·066 论科名星》066-160~162）：
  //    甲乙生人木向荣，丙丁荧惑实亨通，戊己土星魁众彦，庚辛太白定科名，壬癸水星真可贵。
  var KEMING_STAR = ['mu', 'mu', 'huo', 'huo', 'tu', 'tu', 'jin', 'jin', 'shui', 'shui'];

  // 3. 昼天乙 / 夜玉堂（《星平会海·卷首·007》007-013「左为昼生贵人，曰天乙；右为夜生贵人，曰玉堂」
  //    + 《卷五·066 天乙贵人》066-002~004「甲戊庚牛羊，乙己鼠猴乡，丙丁猪鸡位，壬癸兔蛇藏，六辛逢马虎」
  //    + 《卷三·039》039-152「六辛生人，午寅二宫为玉堂」）：
  //    每项 [昼天乙地支, 夜玉堂地支]
  var GUIREN_PAIR = [
    [1, 7],   // 甲：丑(牛) / 未(羊)
    [0, 8],   // 乙：子(鼠) / 申(猴)
    [11, 9],  // 丙：亥(猪) / 酉(鸡)
    [11, 9],  // 丁：亥(猪) / 酉(鸡)
    [1, 7],   // 戊：丑(牛) / 未(羊)
    [0, 8],   // 己：子(鼠) / 申(猴)
    [1, 7],   // 庚：丑(牛) / 未(羊)
    [6, 2],   // 辛：午(马) / 寅(虎)
    [3, 5],   // 壬：卯(兔) / 巳(蛇)
    [3, 5]    // 癸：卯(兔) / 巳(蛇)
  ];

  // 4. 驿马（《星平会海·卷五·066 论驿马》066-107~108）：
  //    申子辰(zhi%4===0)马居寅(2)，巳酉丑(1)马在亥(11)，寅午戌(2)马居申(8)，亥卯未(3)马在巳(5)
  var YIMA_BY_MOD4 = [2, 11, 8, 5];

  // 纯表查年干支神煞（支持本命年干支或流年干支）
  function yearShensha(yearGanIdx, yearZhiIdx, isDay) {
    var g = mod(yearGanIdx, 10);
    var z = mod(yearZhiIdx, 12);
    var day = isDay !== false;
    var luxunZhi = LUXUN_ZHI[g];
    var kemingStarId = KEMING_STAR[g];
    var suijiaZhi = z;                  // 《039 琴堂指金歌》039-034/046：驾乃年支本宫
    var suidianZhi = mod(z + g, 12);    // 《066 论殿驾》066-229：从驾上起甲顺数至本年干
    var pair = GUIREN_PAIR[g];
    var tianyiZhi = pair[0];            // 左：昼天乙
    var yutangZhi = pair[1];            // 右：夜玉堂
    var guirenZhi = day ? tianyiZhi : yutangZhi;
    var guirenType = day ? 'tianyi' : 'yutang';
    var guirenTitle = day ? '天乙贵人' : '玉堂贵人';
    // 《066 掌诀起吉神例》066-164/167：卯起红鸾逆数通，欲知天喜是相冲（子年卯红鸾、酉天喜）
    var hongluanZhi = mod(3 - z, 12);
    var tianxiZhi = mod(hongluanZhi + 6, 12);
    var yimaZhi = YIMA_BY_MOD4[z % 4];

    return {
      ganIdx: g,
      zhiIdx: z,
      ganZhi: GAN[g] + QZ.ZHI[z],
      isDay: day,
      luxunZhi: luxunZhi,
      luxunLord: QZ.LORD[luxunZhi],
      kemingStarId: kemingStarId,
      kemingStar: QZ.STAR[kemingStarId],
      suijiaZhi: suijiaZhi,
      suijiaLord: QZ.LORD[suijiaZhi],
      suidianZhi: suidianZhi,
      tianyiZhi: tianyiZhi,
      yutangZhi: yutangZhi,
      guirenZhi: guirenZhi,
      guirenType: guirenType,
      guirenTitle: guirenTitle,
      hongluanZhi: hongluanZhi,
      tianxiZhi: tianxiZhi,
      yimaZhi: yimaZhi
    };
  }

  // 公历流年干支（(year - 4) % 10, (year - 4) % 12）
  function yearGanZhiFromCalendarYear(year) {
    var g = mod(year - 4, 10);
    var z = mod(year - 4, 12);
    return { year: year, gan: g, zhi: z, name: GAN[g] + QZ.ZHI[z] };
  }

  // 本命年干支（立春分界：优先用 BZ.chart，无 BZ 时以回归黄经 315° 太阳位置精准判定立春）
  function natalYearGanZhi(chart) {
    var inp = chart && chart.input ? chart.input : null;
    if (!inp) return yearGanZhiFromCalendarYear(2000);
    if (BZ && typeof BZ.chart === 'function') {
      try {
        var bzRes = BZ.chart({
          y: inp.y, mo: inp.mo, d: inp.d,
          h: inp.h != null ? inp.h : 12,
          mi: inp.mi != null ? inp.mi : 0,
          tz: inp.tz != null ? inp.tz : 8,
          dst: !!inp.dst,
          lat: inp.lat, lon: inp.lon,
          male: true
        });
        if (bzRes && bzRes.pillars && bzRes.pillars[0]) {
          var p0 = bzRes.pillars[0];
          return { year: inp.y, gan: p0.gan, zhi: p0.zhi, name: p0.name || (GAN[p0.gan] + QZ.ZHI[p0.zhi]), source: 'BZ' };
        }
      } catch (e) { /* 回退到黄经立春判定 */ }
    }
    var effYear = inp.y;
    if (inp.mo === 1) {
      effYear = inp.y - 1;
    } else if (inp.mo === 2) {
      var sunLon = chart.byId && chart.byId.ri ? chart.byId.ri.lon : null;
      if (sunLon != null) {
        // 立春为太阳黄经 315°（2 月初在 311°~315° 为立春前，跨过 315° 入新年）
        if (sunLon >= 270 && sunLon < 315) effYear = inp.y - 1;
      } else if (inp.d < 4) {
        effYear = inp.y - 1;
      }
    }
    var gz = yearGanZhiFromCalendarYear(effYear);
    gz.source = 'solar315';
    return gz;
  }

  // 构建严格区分的「本命神煞」结构（全部以「本命」前缀标注）
  function buildNatalShensha(chart) {
    var gz = natalYearGanZhi(chart);
    var raw = yearShensha(gz.gan, gz.zhi, chart.day);
    var gOf = function (z) { return chart.gongs[z]; };
    var kmStar = chart.byId[raw.kemingStarId];
    var kmGong = kmStar ? gOf(kmStar.zhi) : gOf(0);
    var guirenLabel = '本命' + raw.guirenTitle;

    return {
      scope: 'natal',
      scopeLabel: '本命年干支',
      gan: raw.ganIdx,
      zhi: raw.zhiIdx,
      ganZhi: raw.ganZhi,
      isDay: raw.isDay,
      raw: raw,
      luxun: {
        scope: 'natal', kind: 'luxun', zhi: raw.luxunZhi,
        gongName: QZ.ZHI[raw.luxunZhi] + '宫', house: gOf(raw.luxunZhi).house, lord: raw.luxunLord,
        label: '本命禄勋',
        text: `本命禄勋在${QZ.ZHI[raw.luxunZhi]}宫（${gOf(raw.luxunZhi).house}）`
      },
      keming: {
        scope: 'natal', kind: 'keming', starId: raw.kemingStarId, starName: raw.kemingStar.n,
        zhi: kmStar ? kmStar.zhi : 0, house: kmGong.house,
        label: '本命科名',
        text: `本命科名星：${raw.kemingStar.n}（原局落${QZ.ZHI[kmGong.zhi]}宫·${kmGong.house}）`
      },
      suijia: {
        scope: 'natal', kind: 'suijia', zhi: raw.suijiaZhi, suidianZhi: raw.suidianZhi,
        gongName: QZ.ZHI[raw.suijiaZhi] + '宫', house: gOf(raw.suijiaZhi).house, lord: raw.suijiaLord,
        label: '本命岁驾',
        text: `本命岁驾在${QZ.ZHI[raw.suijiaZhi]}宫（${gOf(raw.suijiaZhi).house}）`
      },
      guiren: {
        scope: 'natal', kind: 'guiren', zhi: raw.guirenZhi,
        tianyiZhi: raw.tianyiZhi, yutangZhi: raw.yutangZhi,
        type: raw.guirenType, title: raw.guirenTitle,
        gongName: QZ.ZHI[raw.guirenZhi] + '宫', house: gOf(raw.guirenZhi).house,
        label: guirenLabel,
        text: `${guirenLabel}（${raw.isDay ? '昼用天乙' : '夜用玉堂'}）在${QZ.ZHI[raw.guirenZhi]}宫（${gOf(raw.guirenZhi).house}）`
      },
      hongluan: {
        scope: 'natal', kind: 'hongluan', zhi: raw.hongluanZhi,
        gongName: QZ.ZHI[raw.hongluanZhi] + '宫', house: gOf(raw.hongluanZhi).house,
        label: '本命红鸾',
        text: `本命红鸾在${QZ.ZHI[raw.hongluanZhi]}宫（${gOf(raw.hongluanZhi).house}）`
      },
      tianxi: {
        scope: 'natal', kind: 'tianxi', zhi: raw.tianxiZhi,
        gongName: QZ.ZHI[raw.tianxiZhi] + '宫', house: gOf(raw.tianxiZhi).house,
        label: '本命天喜',
        text: `本命天喜在${QZ.ZHI[raw.tianxiZhi]}宫（${gOf(raw.tianxiZhi).house}）`
      },
      yima: {
        scope: 'natal', kind: 'yima', zhi: raw.yimaZhi,
        gongName: QZ.ZHI[raw.yimaZhi] + '宫', house: gOf(raw.yimaZhi).house,
        label: '本命驿马',
        text: `本命驿马在${QZ.ZHI[raw.yimaZhi]}宫（${gOf(raw.yimaZhi).house}）`
      }
    };
  }

  // 构建严格区分的「流年神煞」结构（全部以「流年」前缀标注）
  function buildAnnualShensha(chart, year) {
    var gz = yearGanZhiFromCalendarYear(year);
    var raw = yearShensha(gz.gan, gz.zhi, chart.day);
    var gOf = function (z) { return chart.gongs[z]; };
    var kmStar = chart.byId[raw.kemingStarId];
    var kmGong = kmStar ? gOf(kmStar.zhi) : gOf(0);

    return {
      scope: 'annual',
      scopeLabel: `${year} 流年干支`,
      year: year,
      gan: raw.ganIdx,
      zhi: raw.zhiIdx,
      ganZhi: raw.ganZhi,
      isDay: raw.isDay,
      raw: raw,
      suijia: {
        scope: 'annual', kind: 'suijia', zhi: raw.suijiaZhi, suidianZhi: raw.suidianZhi,
        gongName: QZ.ZHI[raw.suijiaZhi] + '宫', house: gOf(raw.suijiaZhi).house, lord: raw.suijiaLord,
        label: '流年岁驾',
        text: `流年岁驾（${raw.ganZhi}太岁）临${QZ.ZHI[raw.suijiaZhi]}宫（${gOf(raw.suijiaZhi).house}）`
      },
      luxun: {
        scope: 'annual', kind: 'luxun', zhi: raw.luxunZhi,
        gongName: QZ.ZHI[raw.luxunZhi] + '宫', house: gOf(raw.luxunZhi).house, lord: raw.luxunLord,
        label: '流年禄勋',
        text: `流年禄勋临${QZ.ZHI[raw.luxunZhi]}宫（${gOf(raw.luxunZhi).house}）`
      },
      keming: {
        scope: 'annual', kind: 'keming', starId: raw.kemingStarId, starName: raw.kemingStar.n,
        zhi: kmStar ? kmStar.zhi : 0, house: kmGong.house,
        label: '流年科名',
        text: `流年科名星：${raw.kemingStar.n}（原局落${QZ.ZHI[kmGong.zhi]}宫·${kmGong.house}）`
      },
      hongluan: {
        scope: 'annual', kind: 'hongluan', zhi: raw.hongluanZhi,
        gongName: QZ.ZHI[raw.hongluanZhi] + '宫', house: gOf(raw.hongluanZhi).house,
        label: '流年红鸾',
        text: `流年红鸾临${QZ.ZHI[raw.hongluanZhi]}宫（${gOf(raw.hongluanZhi).house}）`
      },
      tianxi: {
        scope: 'annual', kind: 'tianxi', zhi: raw.tianxiZhi,
        gongName: QZ.ZHI[raw.tianxiZhi] + '宫', house: gOf(raw.tianxiZhi).house,
        label: '流年天喜',
        text: `流年天喜临${QZ.ZHI[raw.tianxiZhi]}宫（${gOf(raw.tianxiZhi).house}）`
      },
      yima: {
        scope: 'annual', kind: 'yima', zhi: raw.yimaZhi,
        gongName: QZ.ZHI[raw.yimaZhi] + '宫', house: gOf(raw.yimaZhi).house,
        label: '流年驿马',
        text: `流年驿马临${QZ.ZHI[raw.yimaZhi]}宫（${gOf(raw.yimaZhi).house}）`
      }
    };
  }

  // 昼夜生人权重（《星平会海·卷二·030 分昼夜》：昼生日木土为奇，月火金星为夜曜）
  var DAY_STARS = { ri: true, mu: true, tu: true, qi: true, ji: true };
  var NIGHT_STARS = { yue: true, huo: true, jin: true, luo: true };

  function dayNightWeight(starId, isDay) {
    var day = !!isDay;
    if (DAY_STARS[starId]) {
      return day
        ? { starId: starId, isDay: true, factor: 1.2, inSect: true, state: 'in_sect', label: '昼生得时', citation: '《星平会海·分昼夜》昼生日木土为奇' }
        : { starId: starId, isDay: false, factor: 0.85, inSect: false, state: 'out_sect', label: '夜生失时', citation: '《星平会海·分昼夜》昼曜反于夜则减力' };
    }
    if (NIGHT_STARS[starId]) {
      return !day
        ? { starId: starId, isDay: false, factor: 1.2, inSect: true, state: 'in_sect', label: '夜生得时', citation: '《星平会海·分昼夜》月火金星为夜曜' }
        : { starId: starId, isDay: true, factor: 0.85, inSect: false, state: 'out_sect', label: '昼生失时', citation: '《星平会海·分昼夜》夜曜背于昼则减力' };
    }
    return {
      starId: starId, isDay: day, factor: 1.0, inSect: true, state: 'neutral',
      label: day ? '昼生通调' : '夜生通调',
      citation: '《星平会海·分昼夜》水孛随宫度通调'
    };
  }

  /* ================ 二、洞微大限与流年小限 ================ */
  // 正宗《星平会海·定行限度分秒诀》十二宫大限年限，自命宫顺数地支（合百年）
  var DONGWEI_SEQ = [
    { houseK: 0,  name: '命宫', years: 15 },
    { houseK: 11, name: '相貌', years: 10 },
    { houseK: 10, name: '福德', years: 11 },
    { houseK: 9,  name: '官禄', years: 15 },
    { houseK: 8,  name: '迁移', years: 8 },
    { houseK: 7,  name: '疾厄', years: 7 },
    { houseK: 6,  name: '夫妻', years: 11 },
    { houseK: 5,  name: '奴仆', years: 4.5 },
    { houseK: 4,  name: '男女', years: 4.5 },
    { houseK: 3,  name: '田宅', years: 4.5 },
    { houseK: 2,  name: '兄弟', years: 5 },
    { houseK: 1,  name: '财帛', years: 4.5 }
  ];

  function dongweiAtAge(chart, age) {
    var a = Math.max(0, age);
    var firstRatio = Math.max(0.2, (30 - chart.ming.gdeg) / 30);
    var acc = 0;
    for (var idx = 0; idx < DONGWEI_SEQ.length * 2; idx++) {
      var item = DONGWEI_SEQ[idx % 12];
      var span = idx === 0 ? item.years * firstRatio : item.years;
      if (a < acc + span || idx === DONGWEI_SEQ.length * 2 - 1) {
        var zhi = mod(chart.ming.zhi + idx, 12);
        var g = chart.gongs[zhi];
        var prog = span > 0 ? Math.min(1, Math.max(0, (a - acc) / span)) : 0;
        var isTransition = (a - acc) < 1.05 || (acc + span - a) < 0.85;
        return {
          step: idx % 12,
          zhi: zhi,
          ci: g.ci,
          house: g.house,
          houseK: g.k,
          lord: g.lord,
          spanYears: Math.round(span * 10) / 10,
          fromAge: Math.round(acc * 10) / 10,
          toAge: Math.round((acc + span) * 10) / 10,
          progress: prog,
          isTransition: isTransition
        };
      }
      acc += span;
    }
  }

  // 流年小限：每年换一宫（自命宫逆推地支，12 年周游十二宫）
  function xiaoxianAtAge(chart, age) {
    var yr = Math.max(0, Math.floor(age));
    var zhi = mod(chart.ming.zhi - yr, 12);
    var g = chart.gongs[zhi];
    return { zhi: zhi, ci: g.ci, house: g.house, houseK: g.k, lord: g.lord };
  }

  // 两宫地支关系：依《论洞微大限要秘》「本宫十分、对照七分、三合四分」
  function palaceAspect(zhiA, zhiB) {
    var d = mod(zhiA - zhiB, 12);
    if (d === 0) return { code: 'shou', name: '同宫守限', short: '守', weight: 1.0 };
    if (d === 6) return { code: 'chong', name: '对宫正冲', short: '冲', weight: 0.7 };
    if (d === 4 || d === 8) return { code: 'sanhe', name: '三合拱照', short: '拱', weight: 0.4 };
    return null;
  }

  /* ================ 三、流年与十二月实历采样 ================ */
  var TRANSIT_IDS = ['tu', 'mu', 'huo', 'luo', 'ji', 'bo', 'qi'];
  var SAMPLE_DATES = [[0, 20], [2, 20], [4, 20], [6, 20], [8, 22], [10, 20]];
  var MONTH_NAMES = ['1月', '2月', '3月', '4月', '5月', '6月', '7月', '8月', '9月', '10月', '11月', '12月'];
  var JIEQI_HINTS = ['小寒·大寒', '立春·雨水', '惊蛰·春分', '清明·谷雨', '立夏·小满', '芒种·夏至', '小暑·大暑', '立秋·处暑', '白露·秋分', '寒露·霜降', '立冬·小雪', '大雪·冬至'];

  var annualCache = {};
  function sampleAnnualTransits(year, luoji) {
    var key = year + ':' + (luoji || 'qing');
    if (annualCache[key]) return annualCache[key];
    var opt = { luoji: luoji === 'ming' ? 'ming' : 'qing' };
    var byId = {};
    TRANSIT_IDS.forEach(function (id) {
      byId[id] = { id: id, star: QZ.STAR[id], zhis: {}, samples: [], mainZhi: 0, mainLon: 0, retroAny: false, stillAny: false };
    });

    SAMPLE_DATES.forEach(function (md) {
      var utc = Date.UTC(year, md[0], md[1], 12, 0);
      var L = QZ.lonsAt(utc, opt);
      var L0 = QZ.lonsAt(utc - 3600e3, opt);
      var L1 = QZ.lonsAt(utc + 3600e3, opt);
      var starts = QZ.xiuStarts(utc);
      TRANSIT_IDS.forEach(function (id) {
        var lon = L[id];
        var sp = wrap180(L1[id] - L0[id]) * 12;
        var g = QZ.gongOf(lon);
        var x = QZ.xiuOf(lon, starts);
        var rec = byId[id];
        rec.zhis[g.zhi] = (rec.zhis[g.zhi] || 0) + 1;
        rec.samples.push({ month: md[0] + 1, utc: utc, lon: lon, zhi: g.zhi, xiu: x.i, xdeg: x.deg, speed: sp });
        if (sp < 0 && !QZ.STAR[id].yu) rec.retroAny = true;
        if (!QZ.STAR[id].yu && Math.abs(sp) < ({ huo: 0.05, mu: 0.02, tu: 0.015 }[id] || 0)) rec.stillAny = true;
      });
    });

    TRANSIT_IDS.forEach(function (id) {
      var rec = byId[id];
      var bestZ = rec.samples[2].zhi, bestCnt = -1;
      Object.keys(rec.zhis).forEach(function (zk) {
        if (rec.zhis[zk] > bestCnt) { bestCnt = rec.zhis[zk]; bestZ = +zk; }
      });
      rec.mainZhi = bestZ;
      var midSample = rec.samples.find(function (s) { return s.zhi === bestZ; }) || rec.samples[2];
      rec.mainLon = midSample.lon;
      rec.mainXiu = midSample.xiu;
      rec.mainXdeg = midSample.xdeg;
      rec.dwellRatio = bestCnt / SAMPLE_DATES.length;
    });

    var res = { year: year, byId: byId, list: TRANSIT_IDS.map(function (id) { return byId[id]; }) };
    return (annualCache[key] = res);
  }

  var monthSampleCache = {};
  function getYearSemiMonthly(year, luoji) {
    var key = year + ':' + (luoji || 'qing');
    if (monthSampleCache[key]) return monthSampleCache[key];
    var opt = { luoji: luoji === 'ming' ? 'ming' : 'qing' };
    var out = [];
    for (var m = 0; m < 12; m++) {
      var pts = [5, 18].map(function (day) {
        var utc = Date.UTC(year, m, day, 12, 0);
        var L = QZ.lonsAt(utc, opt);
        var L0 = QZ.lonsAt(utc - 3600e3, opt);
        var L1 = QZ.lonsAt(utc + 3600e3, opt);
        var sp = {};
        ['huo', 'mu', 'tu', 'jin', 'shui'].forEach(function (id) {
          sp[id] = wrap180(L1[id] - L0[id]) * 12;
        });
        return { day: day, utc: utc, L: L, sp: sp, starts: QZ.xiuStarts(utc) };
      });
      out.push({ month: m + 1, name: MONTH_NAMES[m], jieqi: JIEQI_HINTS[m], pts: pts });
    }
    return (monthSampleCache[key] = out);
  }

  // 细推到月（支持原单轨模式与可选 trackOpts 独立双轨模式）
  // trackOpts（可选）：{ track: 'palace'|'star', targetLabel: '夫妻宫主土星'|'妻星太阴', dayNightFactor: number, dayNightLabel: string }
  function scanYearMonths(chart, year, focusZhis, focusLordId, keyActorIds, trackOpts) {
    var zhis = Array.isArray(focusZhis) ? focusZhis : [focusZhis];
    var primaryZhi = zhis[0];
    var lord = chart.byId[focusLordId];
    var semi = getYearSemiMonthly(year, chart.luoji);
    var focusIds = {};
    (keyActorIds || []).forEach(function (id) { focusIds[id] = true; });

    var isDualMode = !!trackOpts;
    var isStarTrack = !!(trackOpts && trackOpts.track === 'star');
    var targetLabel = (trackOpts && trackOpts.targetLabel) ? trackOpts.targetLabel : ('宫主' + lord.n);
    var dnFactor = (trackOpts && trackOpts.dayNightFactor != null) ? trackOpts.dayNightFactor : 1.0;
    var dnLabel = (trackOpts && trackOpts.dayNightLabel) ? trackOpts.dayNightLabel : '';

    var months = semi.map(function (mo) {
      var events = [];
      var evtMap = {};
      var bestSunZhi = QZ.gongOf(mo.pts[1].L.ri).zhi;
      var bestMarsZhi = QZ.gongOf(mo.pts[1].L.huo).zhi;

      function addEvt(key, w, cat, tone, text, meta) {
        if (evtMap[key] && evtMap[key].w >= w) return;
        evtMap[key] = Object.assign({
          key: key, w: w, cat: cat, tone: tone, text: text,
          targetStarId: focusLordId, targetStarWx: lord.wx, targetLabel: targetLabel,
          track: trackOpts ? trackOpts.track : 'palace'
        }, meta || {});
      }

      mo.pts.forEach(function (pt) {
        // 1. 太阳过宫填实/对冲目标宫，或精确合冲目标星（太阳具火性）
        var sunLon = pt.L.ri, sunZhi = QZ.gongOf(sunLon).zhi;
        var sunRole = enNanRole(lord.wx, '火');
        var sunAspP = palaceAspect(sunZhi, primaryZhi);
        if (sunAspP && (sunAspP.code === 'shou' || sunAspP.code === 'chong')) {
          var sCat = sunRole.id === 'en' ? 'en' : (sunRole.id === 'nan' && sunAspP.code === 'chong' ? 'nan' : 'neutral');
          var sunPalaceTxt = isStarTrack
            ? `太阳${sunAspP.code === 'shou' ? '入宫照临' : '对宫正冲'}${targetLabel}所在${QZ.ZHI[primaryZhi]}宫（${chart.gongs[primaryZhi].house}）`
            : `太阳${sunAspP.code === 'shou' ? '入宫填实' : '对宫正冲'}${chart.gongs[primaryZhi].house}（${QZ.ZHI[sunZhi]}宫）`;
          addEvt('sun:palace', sunAspP.code === 'shou' ? 2.2 : 1.6, sCat, sCat === 'nan' ? 'cinnabar' : 'gold',
            sunPalaceTxt,
            { starId: 'ri', starWx: '火', lon: sunLon, zhi: sunZhi, isOpp: sunAspP.code === 'chong', isFast: true });
        }
        var sunOrb0 = Math.abs(wrap180(sunLon - lord.lon));
        var sunOrb180 = Math.abs(Math.abs(wrap180(sunLon - lord.lon)) - 180);
        var sunOrb = Math.min(sunOrb0, sunOrb180);
        if (sunOrb <= 8.5) {
          var isOppS = sunOrb180 < sunOrb0;
          var slCat = sunRole.id === 'en' ? 'en' : sunRole.id === 'nan' ? 'nan' : 'neutral';
          var sunLordTxt = isDualMode
            ? `太阳精确${isOppS ? '对冲' : '合'}作用于${targetLabel}（距 ${sunOrb.toFixed(1)}°）`
            : `太阳精确${isOppS ? '对冲' : '合'}原局宫主${lord.n}（距 ${sunOrb.toFixed(1)}°）`;
          addEvt('sun:lord', sunOrb <= 4 ? 2.4 : 1.6, slCat, slCat === 'nan' ? 'cinnabar' : 'gold',
            sunLordTxt,
            { starId: 'ri', starWx: '火', lon: sunLon, zhi: sunZhi, isOpp: isOppS, isFast: true, hitLord: true, orb: round1(sunOrb) });
        }

        // 2. 流年主星/四余（土、木、火、罗、计、孛、气）精确合冲目标星、进驻目标宫或留守
        TRANSIT_IDS.forEach(function (id) {
          var st = QZ.STAR[id];
          var lon = pt.L[id];
          var zhi = QZ.gongOf(lon).zhi;
          var role = enNanRole(lord.wx, st.wx);
          var cat = role.id === 'nan' ? 'nan' : role.id === 'en' ? 'en' : 'neutral';
          var tone = cat === 'nan' ? 'cinnabar' : cat === 'en' ? 'gold' : 'muted';
          var isFastTrigger = id === 'huo';
          var isKey = !!focusIds[id];
          var spd = pt.sp[id];
          var isRetro = spd != null && spd < 0;
          var isStill = spd != null && Math.abs(spd) < ({ huo: 0.06, mu: 0.018, tu: 0.012 }[id] || 0);

          // 精确合/冲目标星（宫主或自然象征星）
          var orb0 = Math.abs(wrap180(lon - lord.lon));
          var orb180 = Math.abs(Math.abs(wrap180(lon - lord.lon)) - 180);
          var orb = Math.min(orb0, orb180);
          var orbLim = isFastTrigger ? 10 : 7.5;
          if (orb <= orbLim && (cat === 'nan' || cat === 'en' || isFastTrigger || isKey)) {
            var tight = 1 + (orbLim - orb) / orbLim;
            var w = (cat === 'nan' ? 2.3 : cat === 'en' ? 2.0 : 1.4) * tight;
            if (isKey) w += 0.5;
            var isOpp = orb180 < orb0;
            var trTxt = isDualMode
              ? `流年${st.n}（${role.name}）精准${isOpp ? '正冲' : '合度'}作用于${targetLabel}（最近 ${orb.toFixed(1)}°）`
              : `流年${st.n}（${role.name}）精准${isOpp ? '正冲' : '合度'}宫主${lord.n}（最近 ${orb.toFixed(1)}°）`;
            addEvt(`${id}:lord`, round1(w), cat, tone,
              trTxt,
              { starId: id, starWx: st.wx, lon: lon, zhi: zhi, isOpp: isOpp, isRetro: isRetro, isStill: isStill, isFast: isFastTrigger, hitLord: true, orb: round1(orb) });
          }

          // 火星进驻或对冲目标宫
          if (isFastTrigger) {
            var hAsp = palaceAspect(zhi, primaryZhi);
            if (hAsp && (hAsp.code === 'shou' || hAsp.code === 'chong')) {
              // 原单轨模式保持与既有 yanli 100% 一致；双轨星轨模式严格按该星五行恩难定性，不误判火为火/木/水星的难星
              var hCat = isStarTrack ? cat : (cat === 'en' ? 'en' : 'nan');
              var hTone = hCat === 'en' ? 'gold' : hCat === 'nan' ? 'cinnabar' : 'muted';
              var hw = (hAsp.code === 'shou' ? 2.2 : 1.6) * (hCat === 'nan' ? 1.2 : 1.0);
              var hTxt = isStarTrack
                ? `流年火星（${role.name}）${hAsp.code === 'shou' ? '进驻' : '对冲'}${targetLabel}所在${QZ.ZHI[primaryZhi]}宫（${chart.gongs[primaryZhi].house}）`
                : `流年火星（${role.name}）${hAsp.code === 'shou' ? '进驻' : '对冲'}${chart.gongs[primaryZhi].house}（${QZ.ZHI[zhi]}宫）`;
              addEvt('huo:palace', round1(hw), hCat, hTone,
                hTxt,
                { starId: 'huo', starWx: '火', lon: lon, zhi: zhi, isOpp: hAsp.code === 'chong', isRetro: isRetro, isStill: isStill, isFast: true });
            }
          }

          // 慢星/火星留守
          if (isStill) {
            var stAsp = palaceAspect(zhi, primaryZhi);
            if (stAsp && (stAsp.code === 'shou' || stAsp.code === 'chong' || isKey)) {
              var stTxt = isDualMode
                ? `流年${st.n}本月于${QZ.ZHI[zhi]}宫「留守」停驻，作用于${targetLabel}之力凝聚放大`
                : `流年${st.n}本月于${QZ.ZHI[zhi]}宫「留守」停驻，影响力凝聚放大`;
              addEvt(`${id}:still`, 1.9, cat, cat === 'nan' ? 'cinnabar' : 'gold',
                stTxt,
                { starId: id, starWx: st.wx, lon: lon, zhi: zhi, isOpp: stAsp.code === 'chong', isRetro: isRetro, isStill: true });
            }
          }
        });

        // 3. 金星合冲目标星（尤其恩/难星）
        var jinLon = pt.L.jin, jinZhi = QZ.gongOf(jinLon).zhi;
        var jinRole = enNanRole(lord.wx, '金');
        var jinOrb0 = Math.abs(wrap180(jinLon - lord.lon));
        var jinOrb180 = Math.abs(Math.abs(wrap180(jinLon - lord.lon)) - 180);
        var jinOrb = Math.min(jinOrb0, jinOrb180);
        if (jinOrb <= 6.5 && (jinRole.id === 'en' || jinRole.id === 'nan')) {
          var jTxt = isDualMode
            ? `流年金星（${jinRole.name}）本月${jinOrb180 < jinOrb0 ? '正冲' : '合'}作用于${targetLabel}（距 ${jinOrb.toFixed(1)}°）`
            : `流年金星（${jinRole.name}）本月${jinOrb180 < jinOrb0 ? '正冲' : '合'}宫主${lord.n}（距 ${jinOrb.toFixed(1)}°）`;
          addEvt('jin:lord', 1.5, jinRole.id, jinRole.id === 'en' ? 'gold' : 'cinnabar',
            jTxt,
            { starId: 'jin', starWx: '金', lon: jinLon, zhi: jinZhi, isOpp: jinOrb180 < jinOrb0, isFast: true, hitLord: true, orb: round1(jinOrb) });
        }
      });

      events = Object.keys(evtMap).map(function (k) { return evtMap[k]; }).sort(function (a, b) { return b.w - a.w; });

      // 拆分三大维度：恩星托底 rawEn、难星承压 rawNan、中性活跃 neutral
      var rawEn = 0, rawNan = 0, neutral = 0;
      var enEvts = [], nanEvts = [];
      events.forEach(function (e) {
        if (e.cat === 'en') { rawEn += e.w; enEvts.push(e); }
        else if (e.cat === 'nan') { rawNan += e.w; nanEvts.push(e); }
        else neutral += e.w;
      });

      // 昼夜得时/失时加权（仅双轨星轨调制，单轨默认 dnFactor = 1.0）
      if (dnFactor !== 1.0) {
        rawEn *= dnFactor;
        rawNan *= dnFactor;
        neutral *= dnFactor;
      }

      // 五行通关检测：严格以当前太极星（lord.wx）为终点检测 N → 生 → E → 生 → lord.wx
      var tongguan = null;
      if (nanEvts.length && enEvts.length) {
        for (var ni = 0; ni < nanEvts.length && !tongguan; ni++) {
          for (var ei = 0; ei < enEvts.length && !tongguan; ei++) {
            var nWx = nanEvts[ni].starWx, eWx = enEvts[ei].starWx;
            if (nWx && eWx && WX_KE[nWx] === lord.wx && WX_GEN[nWx] === eWx && WX_GEN[eWx] === lord.wx) {
              var nName = QZ.STAR[nanEvts[ni].starId] ? QZ.STAR[nanEvts[ni].starId].n : nWx;
              var eName = QZ.STAR[enEvts[ei].starId] ? QZ.STAR[enEvts[ei].starId].n : eWx;
              tongguan = {
                active: true,
                chain: `${nWx}→${eWx}→${lord.wx}`,
                nanId: nanEvts[ni].starId,
                enId: enEvts[ei].starId,
                lordId: focusLordId,
                nanName: nName,
                enName: eName,
                detail: `${nName}（${nWx}难）与${eName}（${eWx}恩）同月作用于${targetLabel}（${lord.wx}），构成「${nWx}生${eWx}、${eWx}生${lord.wx}」五行通关，难星直克之力被折减转化`
              };
            }
          }
        }
      }

      // 承压值折减（有通关折减最高 52%，普通恩难同现折减 22%）
      var effectiveNan = rawNan;
      var rescuedAmount = 0;
      if (tongguan && rawNan > 0) {
        var rescueFactor = 0.52 * Math.min(1, rawEn / Math.max(0.6, rawNan));
        rescuedAmount = rawNan * rescueFactor;
        effectiveNan = rawNan - rescuedAmount;
      } else if (rawEn >= 1.0 && rawNan >= 1.0) {
        var bufFactor = 0.22 * Math.min(1, rawEn / Math.max(0.6, rawNan));
        rescuedAmount = rawNan * bufFactor;
        effectiveNan = rawNan - rescuedAmount;
      }

      var activityScore = round1(rawEn + rawNan + neutral);
      var supportScore = round1(rawEn + neutral * 0.5 + rescuedAmount * 0.7);
      var pressureScore = round1(effectiveNan);
      var netBalance = round1(supportScore - pressureScore);

      var quality, qualityLabel, tone;
      if (tongguan) {
        quality = 'tongguan';
        qualityLabel = '高负荷 · 通关有援';
        tone = 'gold';
      } else if (pressureScore >= 1.6 && supportScore < pressureScore * 0.55) {
        quality = 'hard_press';
        qualityLabel = '硬扛受压 · 缓冲弱';
        tone = 'cinnabar';
      } else if (supportScore >= 1.5 && pressureScore < 0.9) {
        quality = 'supported';
        qualityLabel = '恩星托底 · 顺势借力';
        tone = 'gold';
      } else if (activityScore >= 2.2) {
        quality = 'mixed';
        qualityLabel = '活跃交织 · 忙中有撑';
        tone = pressureScore > supportScore ? 'cinnabar' : 'gold';
      } else {
        quality = 'calm';
        qualityLabel = '平缓过渡';
        tone = 'muted';
      }

      var mainNanEvt = nanEvts[0] || null;
      var hitZhi = mainNanEvt ? mainNanEvt.zhi : lord.zhi;

      return {
        month: mo.month,
        name: mo.name,
        jieqi: mo.jieqi,
        utc: mo.pts[1].utc,
        targetStarId: focusLordId,
        targetStarName: lord.n,
        targetStarWx: lord.wx,
        targetLabel: targetLabel,
        dayNightFactor: dnFactor,
        dayNightLabel: dnLabel,
        score: activityScore,
        activityScore: activityScore,
        rawEn: round1(rawEn),
        rawNan: round1(rawNan),
        supportScore: supportScore,
        pressureScore: pressureScore,
        netBalance: netBalance,
        tongguan: tongguan,
        quality: quality,
        qualityLabel: qualityLabel,
        tone: tone,
        sunZhi: bestSunZhi,
        marsZhi: bestMarsZhi,
        hitZhi: hitZhi,
        hasOpp: events.some(function (e) { return e.isOpp; }),
        hasRetroOrStill: events.some(function (e) { return e.isRetro || e.isStill; }),
        hasFastTrigger: events.some(function (e) { return e.isFast; }),
        events: events.slice(0, 3),
        summary: events.length ? events[0].text : `本月太阳行经${QZ.ZHI[bestSunZhi]}宫，对${targetLabel}无显著精确引动，整体以平缓过渡为主。`
      };
    });

    var ranked = months.slice().sort(function (a, b) { return b.activityScore - a.activityScore; });
    var peaks = [];
    for (var i = 0; i < ranked.length && peaks.length < 2; i++) {
      if (ranked[i].activityScore < 1.5) break;
      if (peaks.every(function (p) { return Math.abs(p.month - ranked[i].month) >= 2; })) {
        peaks.push(ranked[i]);
      }
    }
    if (!peaks.length && ranked[0] && ranked[0].activityScore > 0) peaks.push(ranked[0]);
    peaks.sort(function (a, b) { return a.month - b.month; });
    peaks.forEach(function (p) { p.isPeak = true; });

    var maxAct = ranked[0] ? Math.max(ranked[0].activityScore, 3.2) : 3.2;
    months.forEach(function (m) {
      m.norm = Math.min(1, m.activityScore / maxAct);
      var denom = Math.max(0.01, m.supportScore + m.pressureScore);
      m.supportNorm = Math.min(1, (m.supportScore / denom) * m.norm);
      m.pressureNorm = Math.min(1, (m.pressureScore / denom) * m.norm);
    });

    return {
      year: year,
      targetStarId: focusLordId,
      targetLabel: targetLabel,
      months: months,
      peaks: peaks,
      peakLabel: peaks.length
        ? peaks.map(function (p) { return `${p.month}月（${p.jieqi}）`; }).join('、')
        : '全年分布较均匀（无单一尖峰月）'
    };
  }

  /* ================ 四、体用分层现代映射 + 逐月动态文案与可证伪极性标尺 ================ */
  var PALACE_YONG_TI = {
    '命宫': { yong: '个人主见 / 自我定位 / 主动抉择', ti: '自我主体感与身心定力', outward: 0.45, words: ['转向', '重塑', '主见', '边界'] },
    '财帛': { yong: '现金流 / 收益定价 / 资源调度', ti: '物质安全感与资金资源底盘', outward: 0.3, words: ['收支张力', '资源重配', '定价', '流动'] },
    '兄弟': { yong: '同辈协作 / 同事社群 / 信息往来与竞争', ti: '平级协作信任与日常社交能量', outward: 0.72, words: ['协作', '分合', '沟通', '竞合'] },
    '田宅': { yong: '居住环境 / 家庭事务 / 固定资产与后方基地', ti: '家庭安稳感与内在根基底盘', outward: 0.25, words: ['筑基', '迁动', '安顿', '后方'] },
    '男女': { yong: '创意产出 / 作品项目 / 情感投入与子女事务', ti: '创造力续航与心血倾注', outward: 0.55, words: ['产出', '投入', '释放', '牵挂'] },
    '奴仆': { yong: '日常流程 / 琐碎交付 / 下属协理与杂务', ti: '日常精力续航与琐碎事务疲劳', outward: 0.35, words: ['琐务', '交付', '耗神', '梳理'] },
    '夫妻': { yong: '一对一外部关系 / 合作契约 / 镜像对手', ti: '亲密边界感与一对一信任底盘', outward: 0.78, words: ['契约', '镜像', '拉锯', '对接'] },
    '疾厄': { yong: '健康警讯 / 危机排查 / 隐性压力与阻滞', ti: '身体续航、精力储备与深层承压', outward: 0.15, words: ['过载', '修整', '沉潜', '排压'] },
    '迁移': { yong: '远行位移 / 跨界变动 / 外部环境切换', ti: '适应弹性与对外拓展的安全边际', outward: 0.82, words: ['位移', '跨界', '变轨', '敞开'] },
    '官禄': { yong: '职场权责 / 考核目标 / 公开定位与规则推进', ti: '社会成就感与职业方向底盘', outward: 0.76, words: ['权责', '考核', '推进', '规则'] },
    '福德': { yong: '精神思辨 / 兴趣圈层 / 理想规划与幕后筹谋', ti: '深层心境安宁与精神内耗/滋养', outward: 0.22, words: ['思辨', '筹谋', '沉淀', '内耗'] },
    '相貌': { yong: '外在形象 / 公开表达 / 体面应对与个人状态', ti: '个人身心状态、体面感与隐秘消耗', outward: 0.38, words: ['表里', '克制', '隐秘消耗', '定力'] }
  };

  var WX_FEEL = {
    '火': ['急促', '燥热', '锐利切割', '骤然点燃'],
    '土': ['厚重', '迟滞', '压实', '筑壁阻挡'],
    '金': ['肃杀', '决断', '硬碰', '剥离冗余'],
    '水': ['暗涌', '浸润', '迂回', '流动变通'],
    '木': ['生发', '顶破', '枝节横生', '舒展']
  };

  function buildSpectrum(focusPalace, daxian, lordStar, actors, hasTongguan, polarity, chart) {
    var yongMeta = PALACE_YONG_TI[focusPalace.house] || PALACE_YONG_TI['命宫'];
    var lordGong = chart ? chart.gongs[lordStar.zhi] : null;
    var tiHouseName = lordGong ? lordGong.house : daxian.house;
    var tiMeta = PALACE_YONG_TI[tiHouseName] || PALACE_YONG_TI['命宫'];
    var domains = `用：${focusPalace.house}（${yongMeta.yong}） → 体：${tiHouseName}（${tiMeta.ti}）`;

    var mainActor = actors[0];
    var actWx = mainActor ? mainActor.star.wx : lordStar.wx;
    var actFeel = WX_FEEL[actWx] || ['波动', '推进'];

    var sensation;
    if (polarity === 'tension') {
      sensation = hasTongguan
        ? `经由「${focusPalace.house}（${yongMeta.yong}）」触发高负荷事务，但盘中存在恩星通关缓冲，最终落在「${tiHouseName}（${tiMeta.ti}）」上表现为忙乱承压却有外援托底。`
        : `经由「${focusPalace.house}（${yongMeta.yong}）」触发${actFeel[0]}而${actFeel[2]}的阻力，实际压力与消耗最终沉淀在「${tiHouseName}（${tiMeta.ti}）」上。`;
    } else if (polarity === 'support') {
      sensation = `经由「${focusPalace.house}（${yongMeta.yong}）」打开顺势契机，恩星滋养稳稳落在「${tiHouseName}（${tiMeta.ti}）」上，呈现借力舒展之感。`;
    } else {
      sensation = `经由「${focusPalace.house}（${yongMeta.yong}）」引动变轨与事务交织，最终在「${tiHouseName}（${tiMeta.ti}）」上体现为先紧后松、边压边撑的拉锯。`;
    }

    var kwSet = [];
    function pushW(w) { if (w && kwSet.indexOf(w) < 0 && kwSet.length < 7) kwSet.push(w); }
    yongMeta.words.slice(0, 2).forEach(pushW);
    tiMeta.words.slice(0, 2).forEach(pushW);
    actFeel.slice(0, 2).forEach(pushW);
    if (hasTongguan) pushW('忙而有援');
    else if (polarity === 'tension') pushW('承压校准');
    else pushW('顺势推进');

    return { domains: domains, sensation: sensation, keywords: kwSet };
  }

  function evalMonthDynamics(chart, yearData, monthObj) {
    var fp = yearData.focusPalace || yearData.xiaoxian;
    var dx = yearData.daxian;
    var lord = yearData.limitLord;
    var lordGong = chart.gongs[lord.zhi];
    var yongMeta = PALACE_YONG_TI[fp.house] || PALACE_YONG_TI['命宫'];

    var hitGong = monthObj && monthObj.hitZhi != null ? chart.gongs[monthObj.hitZhi] : lordGong;
    var tiPrimaryGong = (monthObj && monthObj.pressureScore >= 1.2 && hitGong) ? hitGong : lordGong;
    var tiMeta = PALACE_YONG_TI[tiPrimaryGong.house] || PALACE_YONG_TI['命宫'];
    var tiExtra = (tiPrimaryGong.zhi !== lordGong.zhi)
      ? `（连带宫主落${lordGong.house} · 大限${dx.house}底色）`
      : (dx.zhi !== tiPrimaryGong.zhi ? `（大限${dx.house}底色）` : '');

    var m = monthObj || {
      month: 0, name: '全年', jieqi: '', activityScore: yearData.score,
      supportScore: yearData.hasEnRescue ? 2 : 0.8, pressureScore: yearData.polarity === 'tension' ? 2.5 : 1.0,
      tongguan: yearData.hasTongguan ? { active: true, chain: '五行通关', detail: '恩星居中缓冲' } : null,
      quality: yearData.hasTongguan ? 'tongguan' : (yearData.polarity === 'tension' ? 'hard_press' : yearData.polarity === 'support' ? 'supported' : 'mixed'),
      qualityLabel: yearData.hasTongguan ? '高负荷 · 通关有援' : '常态推进',
      hasOpp: false, hasRetroOrStill: false, hasFastTrigger: false, events: []
    };

    var leadEvt = m.events && m.events[0] ? m.events[0] : null;
    var leadWx = leadEvt && leadEvt.starWx ? leadEvt.starWx : lord.wx;
    var leadStar = leadEvt && leadEvt.starId && QZ.STAR[leadEvt.starId] ? QZ.STAR[leadEvt.starId].n : '';
    var feel = WX_FEEL[leadWx] || ['波动', '推进', '拉扯'];

    var sensation;
    if (m.quality === 'tongguan') {
      sensation = `本月经由「${fp.house}（${yongMeta.yong}）」触发高密度外缘事务，${m.tongguan.enName}居中通关化解${m.tongguan.nanName}直克（${m.tongguan.chain}）；最终落在「${tiPrimaryGong.house}（${tiMeta.ti}）」上表现为高负荷、忙乱但有外援救应，并非死扛。`;
    } else if (m.quality === 'hard_press') {
      sensation = `本月${leadStar ? `由流年${leadStar}引动，` : ''}经由「${fp.house}（${yongMeta.yong}）」遭遇${feel[0]}、${feel[2]}的正面阻力且缺乏恩星缓冲；实际压力与隐秘消耗最终落在「${tiPrimaryGong.house}（${tiMeta.ti}）」上，体感偏向硬扛、受阻或被迫停顿。`;
    } else if (m.quality === 'supported') {
      sensation = `本月${leadStar ? `得${leadStar}托底，` : ''}经由「${fp.house}（${yongMeta.yong}）」打开顺畅的推进窗口，恩星滋养稳稳落在「${tiPrimaryGong.house}（${tiMeta.ti}）」上，阻力较轻、易于借力落地或舒缓积压。`;
    } else if (m.quality === 'mixed') {
      sensation = `本月${leadStar ? `以${leadStar}为主线，` : ''}经由「${fp.house}（${yongMeta.yong}）」同时触发多项变动与拉扯，承压之余亦有局部缓冲；最终在「${tiPrimaryGong.house}（${tiMeta.ti}）」上呈现节奏偏紧、边应付边调整的忙乱感。`;
    } else {
      var sunGongName = m.sunZhi != null && chart.gongs[m.sunZhi] ? chart.gongs[m.sunZhi].house : '';
      sensation = `本月日躔${sunGongName ? `「${sunGongName}」` : '常态宫位'}，「${fp.house}（${yongMeta.yong}）」外缘触发偏弱、无强星直冲；「${tiPrimaryGong.house}（${tiMeta.ti}）」处于惯性运转与休整期，可作平缓基线对照。`;
    }

    var kw = [];
    function addK(w) { if (w && kw.indexOf(w) < 0 && kw.length < 6) kw.push(w); }
    if (m.quality === 'tongguan') {
      addK('高负荷'); addK('忙而有援'); addK('通关卸力');
    } else if (m.quality === 'hard_press') {
      addK('硬扛承压'); addK('无缓冲'); addK('边界受逼');
    } else if (m.quality === 'supported') {
      addK('恩星托底'); addK('借力顺推'); addK('松动舒展');
    } else if (m.quality === 'mixed') {
      addK('多线交织'); addK('边压边撑'); addK('急促调整');
    } else {
      addK('平缓过渡'); addK('惯性推进'); addK('低波动蓄力');
    }
    addK(yongMeta.words[0]);
    addK(tiMeta.words[0]);
    if (m.activityScore >= 1.5) addK(feel[0]);
    else addK(tiMeta.words[1]);

    var outwardBase = yongMeta.outward * 0.42 + tiMeta.outward * 0.58;
    var battle = (1 - outwardBase) * 100;
    if (m.hasOpp) battle -= 14;
    if (m.hasRetroOrStill) battle += 14;
    if (m.quality === 'hard_press' && tiMeta.outward < 0.45) battle += 10;
    battle = Math.round(clamp01(battle / 100) * 84 + 8);

    var pressTex = 50;
    if (m.quality === 'tongguan') pressTex = 22 - Math.min(10, m.supportScore * 2);
    else if (m.quality === 'supported') pressTex = 28;
    else if (m.quality === 'hard_press') pressTex = 74 + Math.min(16, m.pressureScore * 3.5);
    else if (m.quality === 'mixed') pressTex = 42 + (m.pressureScore - m.supportScore) * 7;
    else pressTex = 46;
    if (m.hasRetroOrStill && m.quality !== 'supported') pressTex += 8;
    pressTex = Math.round(clamp01(pressTex / 100) * 84 + 8);

    var tempo = 48;
    if (m.quality === 'supported') tempo = 24;
    else if (m.quality === 'tongguan') tempo = 38;
    else if (m.quality === 'hard_press') tempo = 76;
    else if (m.quality === 'mixed') tempo = 48 + (m.pressureScore - m.supportScore) * 6;
    if (m.hasFastTrigger && m.quality !== 'hard_press') tempo -= 10;
    if (m.hasRetroOrStill) tempo += 14;
    tempo = Math.round(clamp01(tempo / 100) * 84 + 8);

    function poleTag(val, leftTxt, rightTxt) {
      if (val <= 38) return '偏 ' + leftTxt;
      if (val >= 62) return '偏 ' + rightTxt;
      return '居中拉锯';
    }

    return {
      month: m.month,
      monthLabel: m.month ? `${m.name}（${m.jieqi}）` : '全年综合',
      quality: m.quality,
      qualityLabel: m.qualityLabel,
      tongguan: m.tongguan,
      yong: { house: fp.house, zhi: fp.zhi, broad: yongMeta.yong },
      ti: { house: tiPrimaryGong.house, zhi: tiPrimaryGong.zhi, broad: tiMeta.ti, extra: tiExtra },
      sensation: sensation,
      keywords: kw,
      polarities: [
        { id: 'battlefield', label: '主战场偏向', left: '外部人事摩擦', right: '内部身心/资源消耗', val: battle, tag: poleTag(battle, '外部摩擦', '内部消耗') },
        { id: 'pressureTex', label: '压力质地', left: '高能忙乱（有救应）', right: '停滞硬扛（无缓冲）', val: pressTex, tag: poleTag(pressTex, '高能有援', '停滞硬扛') },
        { id: 'tempo',       label: '节奏走势', left: '主动向外破局', right: '被动叫停收缩', val: tempo, tag: poleTag(tempo, '主动破局', '被动收缩') }
      ]
    };
  }

  /* ================ 五、单年核心骨架打分与十年/前瞻扫描 ================ */
  function analyzeYear(chart, year) {
    var birthYear = chart.input.y;
    var age = year - birthYear + 0.5;
    var daxian = dongweiAtAge(chart, age);
    var xiaoxian = xiaoxianAtAge(chart, age);
    var transits = sampleAnnualTransits(year, chart.luoji);

    var focusPalace = xiaoxian;
    var limitLordId = focusPalace.lord;
    var limitLord = chart.byId[limitLordId];
    var factors = [];
    var actorMap = {};

    function registerActor(key, obj) {
      if (!actorMap[key] || obj.score > actorMap[key].score) {
        actorMap[key] = obj;
      }
    }

    var score = 0;
    if (daxian.isTransition) {
      score += 2.4;
      factors.push({ type: 'limit', weight: 2.4, text: `洞微大限正值换宫交界（${daxian.house}·${QZ.ZHI[daxian.zhi]}宫），底色切换` });
    }
    var dxAsp = palaceAspect(daxian.zhi, focusPalace.zhi);
    if (dxAsp && (dxAsp.code === 'shou' || dxAsp.code === 'chong')) {
      var dxW = dxAsp.code === 'shou' ? 2.4 : 1.6;
      score += dxW;
      factors.push({ type: 'limit', weight: dxW, text: `当年小限（${focusPalace.house}·${QZ.ZHI[focusPalace.zhi]}宫）与洞微大限（${daxian.house}）${dxAsp.name}` });
    }

    var hasEnRescue = false;
    var hasTongguan = false;
    var nanStarsInPalace = [];

    chart.stars.forEach(function (st) {
      if (st.id === limitLordId) return;
      var role = enNanRole(limitLord.wx, st.wx);
      if (role.id !== 'en' && role.id !== 'nan') return;
      var asp = palaceAspect(st.zhi, focusPalace.zhi);
      if (!asp) return;
      var base = role.id === 'nan' ? 2.5 : 2.0;
      if (st.yu && asp.code === 'sanhe') base *= 0.65;
      var w = round1(base * asp.weight);
      if (w < 0.8) return;
      if (role.id === 'en') hasEnRescue = true;
      else nanStarsInPalace.push(st);
      score += w;
      var txt = `原局${st.n}（${role.name}）落${QZ.ZHI[st.zhi]}宫${asp.name}当年行年「${focusPalace.house}」`;
      factors.push({ type: 'natal', role: role.id, weight: w, text: txt });
      registerActor('natal:' + st.id, {
        key: 'natal:' + st.id,
        source: 'natal',
        id: st.id,
        star: st,
        zhi: st.zhi,
        lon: st.lon,
        xiu: st.xiu,
        role: role.id,
        roleName: role.name,
        aspect: asp,
        score: w,
        label: `原局${st.n}（${role.name} · ${asp.short}限）`,
        reason: `原局${st.n}属${st.wx}，五行上${role.id === 'nan' ? '克制' : '生扶'}当年限主${limitLord.n}（属${limitLord.wx}），且位于${QZ.ZHI[st.zhi]}宫与当年行年「${focusPalace.house}（${QZ.ZHI[focusPalace.zhi]}宫）」构成${asp.name}（权重 ${Math.round(asp.weight * 10)} 分）。`
      });
    });

    transits.list.forEach(function (tr) {
      var st = tr.star;
      var role = enNanRole(limitLord.wx, st.wx);
      var aspLimit = palaceAspect(tr.mainZhi, focusPalace.zhi);
      var aspLord = palaceAspect(tr.mainZhi, limitLord.zhi);
      var minOrb = 180;
      tr.samples.forEach(function (sp) {
        var o0 = Math.abs(wrap180(sp.lon - limitLord.lon));
        var o180 = Math.abs(Math.abs(wrap180(sp.lon - limitLord.lon)) - 180);
        minOrb = Math.min(minOrb, o0, o180);
      });

      var hitKind = null, hitAsp = null, baseW = 0;
      if (aspLimit && (aspLimit.code === 'shou' || aspLimit.code === 'chong') && (role.id === 'nan' || role.id === 'en')) {
        hitKind = 'limit'; hitAsp = aspLimit;
        baseW = (role.id === 'nan' ? 3.4 : 2.6) * aspLimit.weight;
      } else if (aspLord && (aspLord.code === 'shou' || aspLord.code === 'chong') && (role.id === 'nan' || role.id === 'en') && minOrb <= 15) {
        hitKind = 'lord'; hitAsp = aspLord;
        baseW = (role.id === 'nan' ? 3.2 : 2.4) * aspLord.weight;
      } else if (aspLimit && aspLimit.code === 'shou' && (st.id === 'tu' || st.id === 'huo' || st.id === 'mu')) {
        hitKind = 'fill'; hitAsp = aspLimit;
        baseW = 1.9;
      }

      if (!hitKind) return;
      if (tr.stillAny) baseW += 0.6;
      var w = round1(baseW);
      score += w;
      if (role.id === 'en') hasEnRescue = true;

      var roleTag = role.id === 'nan' ? '难星' : role.id === 'en' ? '恩星' : '引动星';
      var desc = hitKind === 'lord'
        ? `流年${st.n}（${roleTag}）在${QZ.ZHI[tr.mainZhi]}宫${hitAsp.name}原局限主${limitLord.n}（最近距 ${minOrb.toFixed(1)}°${tr.retroAny ? '，含逆行' : ''}）`
        : `流年${st.n}（${roleTag}）行至${QZ.ZHI[tr.mainZhi]}宫${hitAsp.name}当年行年「${focusPalace.house}」${tr.retroAny ? '（含逆行留守）' : ''}`;

      factors.push({ type: 'transit', role: role.id, weight: w, text: desc });
      registerActor('transit:' + st.id, {
        key: 'transit:' + st.id,
        source: 'transit',
        id: st.id,
        star: st,
        zhi: tr.mainZhi,
        lon: tr.mainLon,
        xiu: tr.mainXiu,
        role: role.id === 'en' ? 'en' : 'nan',
        roleName: roleTag,
        aspect: hitAsp,
        retroAny: tr.retroAny,
        stillAny: tr.stillAny,
        minOrb: minOrb,
        score: w,
        label: `流年${st.n}（${roleTag} · ${hitAsp.short}${hitKind === 'lord' ? '限主' : '行年'}）`,
        reason: desc + `。${st.n}属${st.wx}，对限主${limitLord.n}（属${limitLord.wx}）形成「${role.name}」（${role.desc}），是当年最直接的外部触发源。`
      });
    });

    if (hasEnRescue && nanStarsInPalace.length > 0) hasTongguan = true;

    var actors = Object.keys(actorMap).map(function (k) { return actorMap[k]; })
      .sort(function (a, b) { return b.score - a.score; });
    var keyActors = actors.slice(0, 2);

    var nanSum = 0, enSum = 0;
    keyActors.forEach(function (a) { if (a.role === 'nan') nanSum += a.score; else enSum += a.score; });
    var polarity = nanSum > enSum * 1.35 ? 'tension' : enSum > nanSum * 1.35 ? 'support' : 'mixed';

    var usedIds = {};
    usedIds[limitLordId] = true;
    keyActors.forEach(function (a) { usedIds[a.id] = true; });
    var distractors = [];
    chart.stars.forEach(function (st) {
      if (usedIds[st.id] || distractors.length >= 2) return;
      var role = enNanRole(limitLord.wx, st.wx);
      var asp = palaceAspect(st.zhi, focusPalace.zhi);
      if (!asp && (role.id === 'bi' || role.id === 'cai' || role.id === 'xie')) {
        distractors.push({
          key: 'distract:' + st.id,
          source: 'natal',
          id: st.id,
          star: st,
          zhi: st.zhi,
          lon: st.lon,
          xiu: st.xiu,
          isCorrect: false,
          hint: `${st.n}（属${st.wx}）落${QZ.ZHI[st.zhi]}宫，既未守冲当年行年${QZ.ZHI[focusPalace.zhi]}宫，对限主${limitLord.n}（属${limitLord.wx}）亦非直接恩难，属于背景星曜。`
        });
        usedIds[st.id] = true;
      }
    });
    chart.stars.forEach(function (st) {
      if (usedIds[st.id] || distractors.length >= 2) return;
      distractors.push({
        key: 'distract:' + st.id,
        source: 'natal',
        id: st.id,
        star: st,
        zhi: st.zhi,
        lon: st.lon,
        xiu: st.xiu,
        isCorrect: false,
        hint: `${st.n}今年对限主${limitLord.n}的主干引动力度次于核心星曜，请聚焦与行年${QZ.ZHI[focusPalace.zhi]}宫同宫、对冲或直生直克限主的星。`
      });
      usedIds[st.id] = true;
    });

    var spectrum = buildSpectrum(focusPalace, daxian, limitLord, keyActors, hasTongguan, polarity, chart);

    return {
      year: year,
      age: Math.floor(age),
      focusPalace: focusPalace,
      daxian: daxian,
      xiaoxian: xiaoxian,
      limitLordId: limitLordId,
      limitLord: limitLord,
      transits: transits,
      score: round1(score),
      polarity: polarity,
      hasEnRescue: hasEnRescue,
      hasTongguan: hasTongguan,
      factors: factors.sort(function (a, b) { return b.weight - a.weight; }),
      keyActors: keyActors.map(function (a) { return Object.assign({ isCorrect: true }, a); }),
      distractors: distractors,
      spectrum: spectrum
    };
  }

  function scanPastTenYears(chart, currentYear) {
    currentYear = currentYear || 2026;
    var endY = currentYear - 1;
    var startY = Math.max(chart.input.y + 1, currentYear - 10);
    var all = [];
    for (var y = startY; y <= endY; y++) {
      all.push(analyzeYear(chart, y));
    }
    var ranked = all.slice().sort(function (a, b) {
      var ca = a.keyActors.length > 0 ? 1 : 0;
      var cb = b.keyActors.length > 0 ? 1 : 0;
      if (cb !== ca) return cb - ca;
      return b.score - a.score;
    });

    var targets = [];
    for (var i = 0; i < ranked.length && targets.length < 3; i++) {
      var cand = ranked[i];
      if (targets.every(function (t) {
        return Math.abs(t.year - cand.year) >= 2 && t.focusPalace.zhi !== cand.focusPalace.zhi;
      })) {
        targets.push(cand);
      }
    }
    if (!targets.length && ranked.length) targets.push(ranked[0]);
    targets.sort(function (a, b) { return a.year - b.year; });

    targets.forEach(function (t) {
      t.monthly = scanYearMonths(chart, t.year, [t.focusPalace.zhi, t.daxian.zhi], t.limitLordId, t.keyActors.map(function (a) { return a.id; }));
    });

    return {
      range: [startY, endY],
      allYears: all,
      targets: targets,
      targetYears: targets.map(function (t) { return t.year; })
    };
  }

  function scanFutureYears(chart, currentYear, horizon) {
    currentYear = currentYear || new Date().getFullYear() || 2026;
    horizon = horizon != null ? horizon : 5;
    var startY = Math.max(chart.input.y + 1, currentYear);
    var endY = startY + horizon;
    var all = [];
    for (var y = startY; y <= endY; y++) {
      all.push(analyzeYear(chart, y));
    }
    var ranked = all.slice().sort(function (a, b) {
      var ca = a.keyActors.length > 0 ? 1 : 0;
      var cb = b.keyActors.length > 0 ? 1 : 0;
      if (cb !== ca) return cb - ca;
      return b.score - a.score;
    });

    var targets = [];
    for (var i = 0; i < ranked.length && targets.length < 3; i++) {
      var cand = ranked[i];
      if (targets.every(function (t) {
        return Math.abs(t.year - cand.year) >= 2 && t.focusPalace.zhi !== cand.focusPalace.zhi;
      })) {
        targets.push(cand);
      }
    }
    if (!targets.length && ranked.length) targets.push(ranked[0]);
    targets.sort(function (a, b) { return a.year - b.year; });

    targets.forEach(function (t) {
      t.monthly = scanYearMonths(chart, t.year, [t.focusPalace.zhi, t.daxian.zhi], t.limitLordId, t.keyActors.map(function (a) { return a.id; }));
    });

    return {
      range: [startY, endY],
      allYears: all,
      targets: targets,
      targetYears: targets.map(function (t) { return t.year; })
    };
  }

  function getBlindYearData(chart, year, pastScan, futureScan, currentYear) {
    currentYear = currentYear || (futureScan && futureScan.range ? futureScan.range[0] : (pastScan && pastScan.range ? pastScan.range[1] + 1 : 2026));
    var existing = (pastScan && pastScan.allYears ? pastScan.allYears.find(function (x) { return x.year === year; }) : null) ||
      (futureScan && futureScan.allYears ? futureScan.allYears.find(function (x) { return x.year === year; }) : null);
    var rec = existing || analyzeYear(chart, year);
    if (!rec.monthly) {
      rec.monthly = scanYearMonths(chart, rec.year, [rec.focusPalace.zhi, rec.daxian.zhi], rec.limitLordId, rec.keyActors.map(function (a) { return a.id; }));
    }
    var inPastStrong = !!(pastScan && pastScan.targetYears && pastScan.targetYears.indexOf(rec.year) >= 0);
    var inFutStrong = !!(futureScan && futureScan.targetYears && futureScan.targetYears.indexOf(rec.year) >= 0);
    rec.isStrong = inPastStrong || inFutStrong;
    rec.era = rec.year < currentYear ? 'past' : rec.year === currentYear ? 'present' : 'future';
    return rec;
  }

  /* ================ 六、Phase 3：带对照组的以事溯盘 ================ */
  var DOMAINS = {
    career: { id: 'career', name: '事业', houses: ['官禄', '命宫'], subHouses: ['迁移'], desc: '主看官禄宫与命宫及宫主受力' },
    study:  { id: 'study',  name: '学业', houses: ['官禄', '福德'], subHouses: ['相貌', '迁移'], desc: '主看官禄、福德及文思印星' },
    love:   { id: 'love',   name: '感情', houses: ['夫妻', '男女'], subHouses: ['命宫'], desc: '主看夫妻宫、男女宫及宫主引动' },
    health: { id: 'health', name: '健康', houses: ['疾厄', '命宫'], subHouses: ['身宫'], desc: '主看疾厄宫、命身主受克与救应' },
    wealth: { id: 'wealth', name: '财务', houses: ['财帛', '田宅'], subHouses: ['福德'], desc: '主看财帛宫、田宅宫及宫主生克' }
  };

  var SIGNAL_THRESHOLD = 2.6;

  function houseZhisForDomain(chart, domain) {
    var zhis = [];
    domain.houses.forEach(function (hn) {
      if (hn === '身宫') { if (zhis.indexOf(chart.shen.zhi) < 0) zhis.push(chart.shen.zhi); return; }
      var h = chart.houses.find(function (x) { return x.n === hn; });
      if (h && zhis.indexOf(h.zhi) < 0) zhis.push(h.zhi);
    });
    return zhis;
  }

  function evalDomainYear(chart, year, domainKey, includeMonthly) {
    var domain = DOMAINS[domainKey] || DOMAINS.career;
    var base = analyzeYear(chart, year);
    var domainZhis = houseZhisForDomain(chart, domain);
    var primaryZhi = domainZhis[0];
    var primaryGong = chart.gongs[primaryZhi];
    var primaryLord = chart.byId[primaryGong.lord];

    var triggers = [];
    var score = 0;

    domainZhis.forEach(function (dz, idx) {
      var mult = idx === 0 ? 1.0 : 0.75;
      var dg = chart.gongs[dz];
      var da = palaceAspect(base.daxian.zhi, dz);
      if (da && (da.code === 'shou' || da.code === 'chong')) {
        var w = round1((da.code === 'shou' ? 2.6 : 1.7) * mult);
        score += w;
        triggers.push({
          id: `daxian:${dz}:${da.code}`,
          kind: 'daxian',
          starId: dg.lord,
          targetZhi: dz,
          aspectCode: da.code,
          weight: w,
          title: `洞微大限${da.code === 'shou' ? '行入' : '对冲'}${dg.house}（${QZ.ZHI[dz]}宫）`,
          detail: `当年大限在${base.daxian.house}，${da.name}${domain.name}主宫「${dg.house}」，宫主为${QZ.STAR[dg.lord].n}。`
        });
      }
      var xa = palaceAspect(base.xiaoxian.zhi, dz);
      if (xa && (xa.code === 'shou' || xa.code === 'chong')) {
        score += round1((xa.code === 'shou' ? 1.8 : 1.1) * mult);
      }
    });

    base.transits.list.forEach(function (tr) {
      var st = tr.star;
      for (var i = 0; i < domainZhis.length; i++) {
        var dz = domainZhis[i];
        var dg = chart.gongs[dz];
        var dlord = chart.byId[dg.lord];
        var role = enNanRole(dlord.wx, st.wx);
        var aspPalace = palaceAspect(tr.mainZhi, dz);
        var aspLord = palaceAspect(tr.mainZhi, dlord.zhi);
        var mult = i === 0 ? 1.0 : 0.8;

        if (aspPalace && (aspPalace.code === 'shou' || aspPalace.code === 'chong')) {
          var isKey = role.id === 'nan' || role.id === 'en' || st.id === 'tu' || st.id === 'huo' || st.id === 'mu';
          if (!isKey) continue;
          var baseW = (role.id === 'nan' ? 2.8 : role.id === 'en' ? 2.2 : 1.8) * aspPalace.weight * mult;
          if (tr.retroAny) baseW += 0.35;
          var w = round1(baseW);
          score += w;
          triggers.push({
            id: `tr:${st.id}:palace:${dz}:${aspPalace.code}`,
            kind: 'transit_palace',
            starId: st.id,
            star: st,
            targetZhi: dz,
            targetHouse: dg.house,
            lordId: dg.lord,
            aspectCode: aspPalace.code,
            aspectName: aspPalace.name,
            role: role.id,
            roleName: role.name,
            transitZhi: tr.mainZhi,
            transitLon: tr.mainLon,
            transitXiu: tr.mainXiu,
            retroAny: tr.retroAny,
            weight: w,
            title: `流年${st.n}${aspPalace.short}${dg.house}（${role.name}）`,
            detail: `流年${st.n}（${st.wx}）行经${QZ.ZHI[tr.mainZhi]}宫${aspPalace.name}${dg.house}（${QZ.ZHI[dz]}宫），对宫主${dlord.n}（${dlord.wx}）构成「${role.name}」${tr.retroAny ? '，且年内发生逆行' : ''}。`
          });
          break;
        } else if (aspLord && (aspLord.code === 'shou' || aspLord.code === 'chong') && (role.id === 'nan' || role.id === 'en')) {
          var lw = round1((role.id === 'nan' ? 2.6 : 2.0) * aspLord.weight * mult);
          score += lw;
          triggers.push({
            id: `tr:${st.id}:lord:${dlord.id}:${aspLord.code}`,
            kind: 'transit_lord',
            starId: st.id,
            star: st,
            targetZhi: dlord.zhi,
            targetHouse: dg.house,
            lordId: dlord.id,
            aspectCode: aspLord.code,
            aspectName: aspLord.name,
            role: role.id,
            roleName: role.name,
            transitZhi: tr.mainZhi,
            transitLon: tr.mainLon,
            transitXiu: tr.mainXiu,
            retroAny: tr.retroAny,
            weight: lw,
            title: `流年${st.n}${aspLord.short}${dg.house}主${dlord.n}（${role.name}）`,
            detail: `流年${st.n}（${st.wx}）在${QZ.ZHI[tr.mainZhi]}宫${aspLord.name}原局${dg.house}主${dlord.n}（落${QZ.ZHI[dlord.zhi]}宫），形成「${role.name}」引动。`
          });
          break;
        }
      }
    });

    triggers.sort(function (a, b) { return b.weight - a.weight; });
    score = round1(score);
    var lowSignal = score < SIGNAL_THRESHOLD || triggers.length === 0;

    var strongerAlt = null;
    if (lowSignal) {
      var bestK = null, bestS = score + 1.0;
      Object.keys(DOMAINS).forEach(function (dk) {
        if (dk === domainKey) return;
        var dzs = houseZhisForDomain(chart, DOMAINS[dk]);
        var s2 = 0;
        if (dzs.indexOf(base.daxian.zhi) >= 0) s2 += 2.6;
        if (dzs.indexOf(base.xiaoxian.zhi) >= 0) s2 += 1.8;
        base.transits.list.forEach(function (tr) {
          if (dzs.some(function (z) { var a = palaceAspect(tr.mainZhi, z); return a && (a.code === 'shou' || a.code === 'chong'); })) {
            s2 += 1.5;
          }
        });
        if (s2 > bestS) { bestS = s2; bestK = dk; }
      });
      if (bestK) strongerAlt = DOMAINS[bestK].name;
    }

    var monthly = includeMonthly !== false
      ? scanYearMonths(chart, year, domainZhis, primaryGong.lord, triggers.map(function (t) { return t.starId; }))
      : null;

    return {
      year: year,
      domain: domain,
      base: base,
      domainZhis: domainZhis,
      primaryZhi: primaryZhi,
      primaryGong: primaryGong,
      primaryLord: primaryLord,
      score: score,
      threshold: SIGNAL_THRESHOLD,
      lowSignal: lowSignal,
      strongerAlt: strongerAlt,
      triggers: triggers.slice(0, 4),
      monthly: monthly,
      honestMessage: lowSignal
        ? `按当前核心理法骨架（洞微大限 + 小限 + 主宫宫主 + 流年主星守冲，已锁定边缘神煞），${year} 年在「${domain.name}」领域的结构信号较弱（得分 ${score.toFixed(1)} < 阈值 ${SIGNAL_THRESHOLD}）。可能诱因源自其他关联宫位${strongerAlt ? `（例如同期「${strongerAlt}」宫位信号相对更活跃）` : ''}，或该事件处于当前命理模型的分辨率之外。`
        : ''
    };
  }

  function findControlYears(chart, targetYear, domainKey, trigger, currentYear) {
    currentYear = currentYear || 2026;
    var startY = Math.max(chart.input.y + 1, currentYear - 14);
    var endY = currentYear - 1;
    var targetEval = evalDomainYear(chart, targetYear, domainKey, false);
    var targetBase = targetEval.base;

    var candidates = [];
    for (var y = startY; y <= endY; y++) {
      if (y === targetYear) continue;
      var gapSkip = trigger && trigger.starId === 'tu' ? 2 : (trigger && (trigger.starId === 'mu' || trigger.starId === 'luo' || trigger.starId === 'ji') ? 1 : 0);
      if (gapSkip && Math.abs(y - targetYear) <= gapSkip) continue;

      var yTrans = sampleAnnualTransits(y, chart.luoji);
      var yBase = analyzeYear(chart, y);
      var matchReason = null;
      var matchQuality = 0;

      if (trigger && (trigger.kind === 'transit_palace' || trigger.kind === 'transit_lord')) {
        var tr = yTrans.byId[trigger.starId];
        var asp = tr ? palaceAspect(tr.mainZhi, trigger.targetZhi) : null;
        if (asp && (asp.code === 'shou' || asp.code === 'chong')) {
          matchQuality = asp.code === trigger.aspectCode ? 3.0 : 2.4;
          matchReason = `流年${tr.star.n}同样${asp.name}该${trigger.kind === 'transit_lord' ? '宫主' : '宫位'}（落${QZ.ZHI[tr.mainZhi]}宫）`;
        } else if (asp && asp.code === 'sanhe') {
          matchQuality = 1.6;
          matchReason = `流年${tr.star.n}三合拱照同一位置（落${QZ.ZHI[tr.mainZhi]}宫）`;
        } else {
          var sameWxStar = yTrans.list.find(function (other) {
            if (other.id === trigger.starId || other.star.wx !== trigger.star.wx) return false;
            var a2 = palaceAspect(other.mainZhi, trigger.targetZhi);
            return a2 && (a2.code === 'shou' || a2.code === 'chong');
          });
          if (sameWxStar) {
            var a2 = palaceAspect(sameWxStar.mainZhi, trigger.targetZhi);
            matchQuality = 2.0;
            matchReason = `同属${sameWxStar.star.wx}行的流年${sameWxStar.star.n}同样${a2.name}该位`;
          }
        }
      } else {
        if (yBase.daxian.zhi === targetBase.daxian.zhi && Math.abs(y - targetYear) >= 2) {
          matchQuality = 2.5;
          matchReason = `同处于${yBase.daxian.house}（${QZ.ZHI[yBase.daxian.zhi]}宫）洞微大限之内`;
        }
      }

      if (!matchReason) continue;

      var yDomEval = evalDomainYear(chart, y, domainKey, false);
      var diffScore = 0;
      var diffs = [];
      if (yBase.daxian.zhi !== targetBase.daxian.zhi) {
        diffScore += 2.0;
        diffs.push(`洞微大限不同：${targetYear}年在${targetBase.daxian.house}，${y}年在${yBase.daxian.house}`);
      } else {
        diffs.push(`同处${yBase.daxian.house}大限，但当年行年小限不同（${targetYear}年${targetBase.xiaoxian.house} vs ${y}年${yBase.xiaoxian.house}）`);
        diffScore += 0.8;
      }
      if (yBase.hasEnRescue !== targetBase.hasEnRescue) {
        diffScore += 1.6;
        diffs.push(`恩星救应不同：${targetYear}年${targetBase.hasEnRescue ? '有恩星照拂' : '欠缺恩星救应'}，${y}年${yBase.hasEnRescue ? '得恩星照拂化解' : '无恩星救应'}`);
      }
      if (Math.abs(yDomEval.score - targetEval.score) >= 0.8) {
        diffScore += 1.0;
        diffs.push(`「${targetEval.domain.name}」核心信号分：${targetYear}年 ${targetEval.score.toFixed(1)} vs ${y}年 ${yDomEval.score.toFixed(1)}`);
      }

      candidates.push({
        year: y,
        age: yBase.age,
        base: yBase,
        matchReason: matchReason,
        matchQuality: matchQuality,
        diffScore: diffScore,
        diffs: diffs
      });
    }

    candidates.sort(function (a, b) { return (b.matchQuality + b.diffScore) - (a.matchQuality + a.diffScore); });

    var controls = [];
    for (var k = 0; k < candidates.length && controls.length < 2; k++) {
      var c = candidates[k];
      if (controls.every(function (x) { return Math.abs(x.year - c.year) >= 2; })) {
        controls.push(c);
      }
    }

    controls.forEach(function (c) {
      c.monthly = scanYearMonths(chart, c.year, targetEval.domainZhis, targetEval.primaryGong.lord, [trigger ? trigger.starId : 'huo']);
    });

    var primaryCtrl = controls[0];
    var isForward = targetYear >= currentYear;
    var question;
    if (isForward) {
      question = primaryCtrl
        ? `在过去的 ${primaryCtrl.year} 年（${primaryCtrl.age}岁，高峰约在 ${primaryCtrl.monthly.peakLabel}），你的盘上曾出现过同样的「${primaryCtrl.matchReason}」。不妨先回想那一年在「${targetEval.domain.name}」上的真实经历，再对照 ${targetYear} 年的【行限主 / 恩星救应】差异，把你的事前观察预期封存下来，过后再回来核验。`
        : `近十余年历史中较少出现完全相同的流年配置（属罕见慢星周期），建议结合 ${targetYear} 年的【洞微大限、小限限主与恩星救应】在下方先封存你的事前观察预期，待月份过去后逐条核验。`;
    } else {
      question = primaryCtrl
        ? `在 ${primaryCtrl.year} 年（${primaryCtrl.age}岁，高峰约在 ${primaryCtrl.monthly.peakLabel}），你的盘上同样出现了「${primaryCtrl.matchReason}」。那一年在「${targetEval.domain.name}」上也发生了同样的事吗？如果没有，请对比这两年的【行限主 / 恩星救应】有何本质差异。`
        : `近十余年中该流年配置重复较少（属罕见慢星周期），建议重点核查当年【洞微大限与小限限主】及【原局恩星救应】是否构成完整因果链，切勿仅凭单一流年星下断语。`;
    }

    return {
      targetYear: targetYear,
      isForward: isForward,
      trigger: trigger,
      controls: controls,
      question: question
    };
  }

  /* ================ 七、六大专题双轨透视引擎（宫轨 × 星轨独立太极，严禁跨轨抵消） ================ */
  var TOPICS = {
    overview: {
      key: 'overview', name: '行年总览', shortName: '行年总览',
      desc: '洞微大限为底、流年小限为用，并参昼夜主曜与本命/流年岁驾禄勋',
      classicalRefs: ['010 定行限度分秒诀', '011 论洞微大限要秘', '020 最紧四事', '030 分昼夜']
    },
    qi: {
      key: 'qi', name: '妻 · 感情', shortName: '妻·感情',
      desc: '宫轨看夫妻宫主，星轨男取太阴/金星、女取太阳/火星，双轨独立演算',
      classicalRefs: ['020 七论妻主', '025 星曜照宫歌', '040 玉衡经', '044 论女命', '045 论夫妻', '070 男女十二宫定位']
    },
    cai: {
      key: 'cai', name: '财 · 资财', shortName: '财·资财',
      desc: '宫轨参财帛（流量池）与田宅（存量底座），星轨取金星/土星，并参年干禄勋',
      classicalRefs: ['020 五论财主/六论田主', '044 论财帛/论田宅', '046 论福德', '066 论官禄']
    },
    zi: {
      key: 'zi', name: '子 · 子嗣/产出', shortName: '子·产出',
      desc: '宫轨看男女宫主（子嗣/作品/创意产出），星轨取水星/太阴/木星，核昼夜孤阳孤阴',
      classicalRefs: ['020 八论男主', '045 论男女', '058 看五星捷诀', '070 男女十二宫定位']
    },
    lu: {
      key: 'lu', name: '禄 · 官禄事业', shortName: '禄·事业',
      desc: '宫轨看官禄宫主，星轨取太阳/木星（按昼夜加权），并参本命/流年禄勋、科名、岁驾与昼天乙/夜玉堂',
      classicalRefs: ['020 十论禄主', '030 分昼夜', '031 步天警句', '039 琴堂指金歌', '046 论官禄', '066 论科名星']
    },
    liuqin: {
      key: 'liuqin', name: '六亲', shortName: '六亲',
      desc: '父母/长辈、兄弟/平辈、伴侣、子女/晚辈四维雷达，严守果老十二宫与日月星轨口径',
      classicalRefs: ['019 先看三星', '030 利添利', '044 论兄弟', '045 论奴仆', '057 一综星机', '070 女命十二宫定位']
    }
  };

  var PARENTS_SCHOOL_NOTE = '果老十二宫无独立父母宫：星轨以日为父、月为母（《星平会海·一综星机》），宫轨主参第四宫「田宅」（女命古称父母/男命主祖业），紫微及后世流派另参第十二宫（本盘相貌宫）。';

  function findHouseGong(chart, houseName) {
    var h = chart.houses.find(function (x) { return x.n === houseName; });
    return h ? chart.gongs[h.zhi] : chart.gongs[chart.ming.zhi];
  }

  function trackPolarity(m) {
    if (!m || m.activityScore < 1.5) return 'quiet';
    if (m.quality === 'hard_press') return 'pressure';
    if (m.quality === 'supported' || m.quality === 'tongguan') return 'support';
    return m.pressureScore > m.supportScore ? 'pressure' : 'support';
  }

  function classifyResonance(pMonth, sMonth) {
    var pActive = !!(pMonth && pMonth.activityScore >= 1.5);
    var sActive = !!(sMonth && sMonth.activityScore >= 1.5);
    if (pActive && sActive) {
      if (trackPolarity(pMonth) === trackPolarity(sMonth)) {
        return { code: 'dual_sync', label: '双轨同震' };
      }
      return { code: 'dual_split', label: '双轨分歧' };
    }
    if (pActive) return { code: 'palace_only', label: '单轨偏压·宫轨' };
    if (sActive) return { code: 'star_only', label: '单轨偏压·星轨' };
    return { code: 'quiet', label: '平缓基线' };
  }

  // 构建独立宫轨 + 独立星轨 + 逐月双轨对照（严禁跨五行抵消！）
  function buildDualTrackCore(chart, year, spec) {
    var primaryGong = spec.primaryGong;
    var subGongs = spec.subGongs || [];
    var lordId = primaryGong.lord;
    var lord = chart.byId[lordId];
    var lordGong = chart.gongs[lord.zhi];
    var palaceTargetLabel = spec.palaceRoleLabel || (`${primaryGong.house}宫主${lord.n}`);
    var focusZhis = [primaryGong.zhi].concat(subGongs.map(function (g) { return g.zhi; }));

    // 1. 宫轨独立月扫描（以太极点 = 宫主星五行）
    var palaceMonthly = scanYearMonths(chart, year, focusZhis, lordId, spec.palaceActors || [], {
      track: 'palace',
      targetLabel: palaceTargetLabel,
      dayNightFactor: 1.0,
      dayNightLabel: dayNightWeight(lordId, chart.day).label
    });
    var palacePeakScore = palaceMonthly.months.reduce(function (mx, m) { return Math.max(mx, m.activityScore); }, 0);

    // 可选辅宫独立扫描（例如财专题的田宅宫，用于判定「流存共振/流存分压」，同样不跨宫抵消）
    var subPalaceTrack = null;
    if (spec.subPalaceGong) {
      var sg = spec.subPalaceGong;
      var sLord = chart.byId[sg.lord];
      var subMonthly = scanYearMonths(chart, year, [sg.zhi], sg.lord, [], {
        track: 'palace',
        targetLabel: `${sg.house}宫主${sLord.n}`,
        dayNightFactor: 1.0,
        dayNightLabel: dayNightWeight(sg.lord, chart.day).label
      });
      subPalaceTrack = {
        house: sg.house, houseK: sg.k, zhi: sg.zhi, ci: sg.ci,
        lordId: sg.lord, lord: sLord, lordGong: chart.gongs[sLord.zhi],
        monthly: subMonthly,
        peakScore: round1(subMonthly.months.reduce(function (mx, m) { return Math.max(mx, m.activityScore); }, 0))
      };
    }

    var palaceTrack = {
      id: 'palace:' + primaryGong.k,
      label: spec.palaceTrackTitle || (`${primaryGong.house}宫轨`),
      roleLabel: palaceTargetLabel,
      house: primaryGong.house,
      houseK: primaryGong.k,
      zhi: primaryGong.zhi,
      ci: primaryGong.ci,
      subHouses: subGongs.map(function (g) { return { house: g.house, zhi: g.zhi, lordId: g.lord }; }),
      lordId: lordId,
      lord: lord,
      lordGong: lordGong,
      yongZhi: primaryGong.zhi,
      tiZhi: lordGong.zhi,
      dayNight: dayNightWeight(lordId, chart.day),
      monthly: palaceMonthly,
      peakScore: round1(palacePeakScore),
      subPalaceTrack: subPalaceTrack
    };

    // 2. 星轨独立月扫描：每颗自然象征星以自身五行为独立太极点，绝不互相加减抵消！
    var sigDefs = spec.sigDefs || [];
    var seenSig = {};
    var starTracks = [];
    sigDefs.forEach(function (sd) {
      if (!sd || !sd.id || seenSig[sd.id] || !chart.byId[sd.id]) return;
      seenSig[sd.id] = true;
      var st = chart.byId[sd.id];
      var dn = dayNightWeight(sd.id, chart.day);
      var roleLabel = sd.roleLabel || (`象征星${st.n}`);
      var sm = scanYearMonths(chart, year, [st.zhi], sd.id, [], {
        track: 'star',
        targetLabel: roleLabel,
        dayNightFactor: dn.factor,
        dayNightLabel: dn.label
      });
      var pk = sm.months.reduce(function (mx, m) { return Math.max(mx, m.activityScore); }, 0);
      starTracks.push({
        id: sd.id,
        star: st,
        roleLabel: roleLabel,
        wx: st.wx,
        zhi: st.zhi,
        house: chart.gongs[st.zhi].house,
        dayNight: dn,
        monthly: sm,
        peakScore: round1(pk)
      });
    });

    // 选出默认主象征星（保持声明优先顺序；如昼夜得时权重区分，首星仍具古典主星身份）
    var primaryStarEntry = starTracks[0] || null;

    // 3. 逐月组合（严禁加减合并宫轨与星轨分数！各月挂独立 palace & star 与 resonance 标签）
    var months = [];
    for (var mIdx = 0; mIdx < 12; mIdx++) {
      var pM = palaceMonthly.months[mIdx];
      // 星轨内多星（如男命太阴+金星）亦严禁跨五行相加抵消：取当月最活跃的一颗象征星作为当月星轨主导星，其余存于 starDetails
      var leadStarEntry = primaryStarEntry;
      var leadStarMonth = primaryStarEntry ? primaryStarEntry.monthly.months[mIdx] : null;
      var starDetails = {};
      starTracks.forEach(function (stEntry) {
        var smObj = stEntry.monthly.months[mIdx];
        starDetails[stEntry.id] = smObj;
        if (!leadStarMonth || smObj.activityScore > leadStarMonth.activityScore + 0.05) {
          leadStarEntry = stEntry;
          leadStarMonth = smObj;
        }
      });

      var res = classifyResonance(pM, leadStarMonth);
      var maxAct = round1(Math.max(pM.activityScore, leadStarMonth ? leadStarMonth.activityScore : 0));

      var mItem = {
        month: pM.month,
        name: pM.name,
        jieqi: pM.jieqi,
        utc: pM.utc,
        palace: {
          activityScore: pM.activityScore,
          supportScore: pM.supportScore,
          pressureScore: pM.pressureScore,
          rawEn: pM.rawEn,
          rawNan: pM.rawNan,
          netBalance: pM.netBalance,
          tongguan: pM.tongguan,
          quality: pM.quality,
          qualityLabel: pM.qualityLabel,
          tone: pM.tone,
          events: pM.events,
          summary: pM.summary,
          hitZhi: pM.hitZhi,
          hasOpp: pM.hasOpp,
          hasRetroOrStill: pM.hasRetroOrStill,
          hasFastTrigger: pM.hasFastTrigger,
          targetStarId: lordId,
          targetStarName: lord.n,
          targetStarWx: lord.wx,
          targetLabel: palaceTargetLabel,
          norm: pM.norm,
          supportNorm: pM.supportNorm,
          pressureNorm: pM.pressureNorm
        },
        star: leadStarMonth ? {
          activityScore: leadStarMonth.activityScore,
          supportScore: leadStarMonth.supportScore,
          pressureScore: leadStarMonth.pressureScore,
          rawEn: leadStarMonth.rawEn,
          rawNan: leadStarMonth.rawNan,
          netBalance: leadStarMonth.netBalance,
          tongguan: leadStarMonth.tongguan,
          quality: leadStarMonth.quality,
          qualityLabel: leadStarMonth.qualityLabel,
          tone: leadStarMonth.tone,
          events: leadStarMonth.events,
          summary: leadStarMonth.summary,
          hitZhi: leadStarMonth.hitZhi,
          hasOpp: leadStarMonth.hasOpp,
          hasRetroOrStill: leadStarMonth.hasRetroOrStill,
          hasFastTrigger: leadStarMonth.hasFastTrigger,
          targetStarId: leadStarEntry.id,
          targetStarName: leadStarEntry.star.n,
          targetStarWx: leadStarEntry.wx,
          targetLabel: leadStarEntry.roleLabel,
          dayNightFactor: leadStarEntry.dayNight.factor,
          dayNightLabel: leadStarEntry.dayNight.label,
          norm: leadStarMonth.norm,
          supportNorm: leadStarMonth.supportNorm,
          pressureNorm: leadStarMonth.pressureNorm
        } : null,
        starDetails: starDetails,
        resonance: res.code,
        resonanceLabel: res.label,
        maxActivity: maxAct,
        isPeak: false
      };

      // 财专题双腔（流量池财帛 × 存量底座田宅）独立判定流存共振/流存分压
      if (subPalaceTrack) {
        var subM = subPalaceTrack.monthly.months[mIdx];
        var fsRes = classifyResonance(pM, subM);
        mItem.subPalace = {
          house: subPalaceTrack.house,
          targetStarId: subPalaceTrack.lordId,
          activityScore: subM.activityScore,
          supportScore: subM.supportScore,
          pressureScore: subM.pressureScore,
          quality: subM.quality,
          qualityLabel: subM.qualityLabel,
          flowStockMode: fsRes.code === 'dual_sync' ? 'flow_stock_sync' : fsRes.code === 'dual_split' ? 'flow_stock_split' : 'single_or_quiet',
          flowStockLabel: fsRes.code === 'dual_sync' ? '流存共振' : fsRes.code === 'dual_split' ? '流存分压' : ''
        };
      }

      months.push(mItem);
    }

    // 标出 1~2 个高峰月（按双轨各自峰值中的较高者 maxActivity 排序，绝不跨轨相加）
    var rankedM = months.slice().sort(function (a, b) { return b.maxActivity - a.maxActivity; });
    var peaks = [];
    for (var pi = 0; pi < rankedM.length && peaks.length < 2; pi++) {
      if (rankedM[pi].maxActivity < 1.5) break;
      if (peaks.every(function (p) { return Math.abs(p.month - rankedM[pi].month) >= 2; })) {
        peaks.push(rankedM[pi]);
      }
    }
    if (!peaks.length && rankedM[0] && rankedM[0].maxActivity > 0) peaks.push(rankedM[0]);
    peaks.sort(function (a, b) { return a.month - b.month; });
    peaks.forEach(function (p) { p.isPeak = true; });

    var starPeakScore = starTracks.reduce(function (mx, s) { return Math.max(mx, s.peakScore); }, 0);
    var starMonthlyView = {
      year: year,
      months: months.map(function (m) { return m.star; }),
      peaks: peaks.filter(function (p) { return p.star && p.star.activityScore >= 1.5; }).map(function (p) { return p.star; }),
      peakLabel: ''
    };
    starMonthlyView.peakLabel = starMonthlyView.peaks.length
      ? starMonthlyView.peaks.map(function (p) { return `${p.month}月`; }).join('、')
      : '星轨全年较平缓';

    var starTrack = {
      id: 'star:' + (spec.topicKey || 'custom'),
      label: spec.starTrackTitle || '自然象征星轨',
      primaryStarId: primaryStarEntry ? primaryStarEntry.id : null,
      stars: starTracks,
      monthly: starMonthlyView,
      peakScore: round1(starPeakScore),
      yinYangNote: spec.yinYangNote || ''
    };

    var overallPeak = round1(Math.max(palaceTrack.peakScore, starTrack.peakScore));
    var peakMonthObj = peaks[0] || rankedM[0] || months[0];

    return {
      palaceTrack: palaceTrack,
      starTrack: starTrack,
      months: months,
      peaks: peaks,
      peakMonth: peakMonthObj ? peakMonthObj.month : 1,
      peakScore: overallPeak,
      peakLabel: peaks.length
        ? peaks.map(function (p) { return `${p.month}月（${p.jieqi}）`; }).join('、')
        : '全年双轨分布较平缓',
      lowSignal: overallPeak < 1.5
    };
  }

  // 生成统一圆盘覆层协议（严格对齐 #6 四.2：palaces / natalStars / transits / arcs）
  function buildMonthWheelOverlay(chart, dualCore, shenshaHighlights, monthNumber) {
    var mIdx = Math.max(0, Math.min(11, (monthNumber || dualCore.peakMonth || 1) - 1));
    var mPair = dualCore.months[mIdx];
    var palaces = [];
    var palaceSeen = {};
    function pushPalace(zhi, kind, tag) {
      if (zhi == null) return;
      var k = zhi + ':' + kind;
      if (palaceSeen[k]) return;
      palaceSeen[k] = true;
      palaces.push({ zhi: zhi, kind: kind, tag: tag });
    }

    var pt = dualCore.palaceTrack;
    pushPalace(pt.zhi, 'focus', pt.house);
    if (pt.tiZhi !== pt.zhi) pushPalace(pt.tiZhi, 'sub', '体·' + pt.lordGong.house);
    (pt.subHouses || []).forEach(function (sh) {
      if (sh.zhi !== pt.zhi) pushPalace(sh.zhi, 'sub', sh.house);
    });
    (shenshaHighlights || []).forEach(function (sh) {
      if (sh && sh.zhi != null) pushPalace(sh.zhi, 'shensha', sh.label);
    });

    var natalStars = [];
    var nsSeen = {};
    function pushNatal(id, kind) {
      if (!id || !chart.byId[id] || nsSeen[id]) return;
      nsSeen[id] = true;
      natalStars.push({ id: id, kind: kind });
    }
    pushNatal(pt.lordId, 'lord');
    (dualCore.starTrack.stars || []).forEach(function (st) {
      pushNatal(st.id, 'sig');
    });

    var transits = [];
    var trSeen = {};
    var arcs = [];
    if (pt.zhi !== pt.tiZhi) {
      arcs.push({ from: { type: 'palace', zhi: pt.zhi }, to: { type: 'natal', id: pt.lordId }, kind: 'lord' });
    }

    function collectTrackEvts(trackMonth) {
      if (!trackMonth || !trackMonth.events) return;
      trackMonth.events.slice(0, 2).forEach(function (evt) {
        if (!evt.starId || evt.lon == null) return;
        var role = evt.cat === 'nan' ? 'nan' : evt.cat === 'en' ? 'en' : 'neutral';
        if (!trSeen[evt.starId]) {
          trSeen[evt.starId] = true;
          transits.push({
            id: evt.starId,
            lon: evt.lon,
            wx: evt.starWx || (QZ.STAR[evt.starId] ? QZ.STAR[evt.starId].wx : ''),
            label: '流' + (QZ.STAR[evt.starId] ? QZ.STAR[evt.starId].s : evt.starId),
            role: role
          });
        }
        arcs.push({
          from: { type: 'transit', id: evt.starId, lon: evt.lon },
          to: { type: 'natal', id: trackMonth.targetStarId },
          kind: role === 'nan' ? 'nan' : 'en'
        });
      });
    }
    if (mPair) {
      collectTrackEvts(mPair.palace);
      collectTrackEvts(mPair.star);
    }

    return {
      month: mIdx + 1,
      palaces: palaces,
      natalStars: natalStars,
      transits: transits,
      arcs: arcs
    };
  }

  // 检验《论男女》孤阳/孤阴/煞曜入五宫提示
  function evalZiYinYangNote(chart, nanNvGong) {
    var ids = nanNvGong.stars || [];
    var hasRi = ids.indexOf('ri') >= 0;
    var hasYue = ids.indexOf('yue') >= 0;
    var hasJinShui = ids.indexOf('jin') >= 0 || ids.indexOf('shui') >= 0;
    var notes = [];
    if (hasRi && !chart.day && !hasJinShui) {
      notes.push('原局夜生而太阳独见男女宫且无金水相济，合《星平会海·论男女》「孤阳失时」之象。');
    } else if (hasYue && chart.day && !hasJinShui) {
      notes.push('原局昼生而太阴独照男女宫，宜参昼夜阴阳调和。');
    }
    var shaIn = ids.filter(function (id) { return id === 'huo' || id === 'luo' || id === 'ji' || id === 'bo'; });
    if (shaIn.length) {
      notes.push(`男女宫原局见${shaIn.map(function (id) { return QZ.STAR[id].n; }).join('、')}，宜细察流年是否引动五宫主${QZ.STAR[nanNvGong.lord].n}。`);
    }
    return notes.join(' ') || `原局男女宫（${QZ.ZHI[nanNvGong.zhi]}宫）主星${QZ.STAR[nanNvGong.lord].n}，星轨并参水星、太阴、木星生发之气。`;
  }

  // 辅助：查找原局命主的恩星 / 比助星（供六亲雷达星轨使用）
  function findNatalRoleStar(chart, bodyWx, roleId, excludeIds) {
    var ex = excludeIds || [];
    var found = chart.stars.find(function (st) {
      return !st.yu && ex.indexOf(st.id) < 0 && enNanRole(bodyWx, st.wx).id === roleId;
    });
    return found ? found.id : null;
  }

  // 统一专题双轨推演入口：evalTopicPerspective(chart, year, topicKey, opts)
  // topicKey: 'overview' | 'qi' | 'cai' | 'zi' | 'lu' | 'liuqin'
  // opts: { male?: boolean, currentYear?: number }
  function evalTopicPerspective(chart, year, topicKey, opts) {
    opts = opts || {};
    var key = TOPICS[topicKey] ? topicKey : 'overview';
    var male = opts.male !== false;
    var currentYear = opts.currentYear || 2026;
    var era = year < currentYear ? 'past' : year === currentYear ? 'present' : 'future';

    var baseYearData = analyzeYear(chart, year);
    var natalShensha = buildNatalShensha(chart);
    var annualShensha = buildAnnualShensha(chart, year);
    var mingZhu = chart.byId[chart.mingZhu];

    // 专题 6：六亲四维雷达（父母 / 兄弟 / 伴侣 / 子女）
    if (key === 'liuqin') {
      var tianzhaiGong = findHouseGong(chart, '田宅');
      var xiangmaoGong = findHouseGong(chart, '相貌');
      var xiongdiGong = findHouseGong(chart, '兄弟');
      var fuqiGong = findHouseGong(chart, '夫妻');
      var nannvGong = findHouseGong(chart, '男女');
      var nupuGong = findHouseGong(chart, '奴仆');

      var natalEnId = findNatalRoleStar(chart, mingZhu.wx, 'en', ['ri', 'yue']);
      var parentSigs = [
        { id: 'ri', roleLabel: '父星太阳' },
        { id: 'yue', roleLabel: '母星太阴' }
      ];
      if (natalEnId) parentSigs.push({ id: natalEnId, roleLabel: `本命恩星${QZ.STAR[natalEnId].n}` });

      var biId = findNatalRoleStar(chart, mingZhu.wx, 'bi', ['shui']);
      var sibSigs = [{ id: 'shui', roleLabel: '兄弟通联星水星' }];
      if (biId) sibSigs.push({ id: biId, roleLabel: `同气比助星${QZ.STAR[biId].n}` });

      var spSigs = male
        ? [{ id: 'yue', roleLabel: '妻星太阴' }, { id: 'jin', roleLabel: '妻星金星' }]
        : [{ id: 'ri', roleLabel: '夫星太阳' }, { id: 'huo', roleLabel: '夫星火星' }];

      var childSigs = [
        { id: 'shui', roleLabel: '子息润育星水星' },
        { id: 'yue', roleLabel: '子息星太阴' },
        { id: 'mu', roleLabel: '生发星木星' }
      ];

      var relConfigs = [
        {
          id: 'parents', name: '父母 · 长辈',
          primaryGong: tianzhaiGong, subGongs: [xiangmaoGong],
          palaceTrackTitle: male ? '第四宫「田宅」（祖业父荫）' : '第四宫「田宅」（女命古称父母）',
          palaceRoleLabel: `田宅宫主${QZ.STAR[tianzhaiGong.lord].n}`,
          starTrackTitle: '日父月母星轨',
          sigDefs: parentSigs,
          schoolNote: PARENTS_SCHOOL_NOTE
        },
        {
          id: 'siblings', name: '兄弟 · 平辈',
          primaryGong: xiongdiGong, subGongs: [],
          palaceTrackTitle: '第三宫「兄弟」宫轨',
          palaceRoleLabel: `兄弟宫主${QZ.STAR[xiongdiGong.lord].n}`,
          starTrackTitle: '同气比助与水星星轨',
          sigDefs: sibSigs,
          schoolNote: '果老十二宫第三宫为兄弟宫；宫轨以兄弟宫主为太极，星轨参水星与同命主五行之比助星（《星平会海·论兄弟》）。'
        },
        {
          id: 'spouse', name: male ? '伴侣 · 妻宫' : '伴侣 · 夫宫',
          primaryGong: fuqiGong, subGongs: [],
          palaceTrackTitle: male ? '第七宫「夫妻」（妻宫）' : '第七宫「夫妻」（夫宫）',
          palaceRoleLabel: (male ? '妻主' : '夫主') + QZ.STAR[fuqiGong.lord].n,
          starTrackTitle: male ? '男命妻星（太阴·金星）' : '女命夫星（太阳·火星）',
          sigDefs: spSigs,
          schoolNote: male
            ? '男命第七宫为妻宫，宫轨看妻主星，星轨以太阴、金星为自然妻星（《星平会海·论夫妻》）。'
            : '女命第七宫为夫宫，宫轨看夫主星，星轨以太阳、火星为自然夫星（《星平会海·论女命》）。'
        },
        {
          id: 'children', name: '子女 · 晚辈/产出',
          primaryGong: nannvGong, subGongs: [nupuGong],
          palaceTrackTitle: male ? '第五宫「男女」辅六宫「奴仆」' : '第五宫「子息」辅六宫「奴仆」',
          palaceRoleLabel: `男女宫主${QZ.STAR[nannvGong.lord].n}`,
          starTrackTitle: '水·月·木生发星轨',
          sigDefs: childSigs,
          schoolNote: '果老十二宫第五宫为男女宫（女命称子息宫），辅参第六宫奴仆（晚辈协理）；星轨以水星、太阴、木星为主（《星平会海·论男女》）。'
        }
      ];

      var SLOW_STRUCT_IDS = ['tu', 'mu', 'luo', 'ji', 'bo', 'qi'];

      // 计算单一六亲维度的「年度结构引动分」（排除太阳/金星/火星例行公转噪声）：
      // 宫轨分 = 洞微大限/流年小限守冲 + 慢星/四余（四余×0.65）守冲本宫或宫主；
      // 星轨分 = 慢星/四余（四余×0.65 × 昼夜得时系数）精准合冲前二核心象征星；
      // 严守双轨独立太极原则：取两轨独立高值，仅在双轨均 >= 1.8 时叠加 +0.5 双轨共振增量。
      function evalRelativeStructuralScore(core) {
        var trs = baseYearData.transits;
        var pZhi = core.palaceTrack.zhi;
        var pLord = core.palaceTrack.lord;

        var limitScore = 0;
        var da = palaceAspect(baseYearData.daxian.zhi, pZhi);
        if (da && da.code === 'shou') limitScore += 2.2;
        else if (da && da.code === 'chong') limitScore += 1.3;
        var xa = palaceAspect(baseYearData.xiaoxian.zhi, pZhi);
        if (xa && xa.code === 'shou') limitScore += 1.8;
        else if (xa && xa.code === 'chong') limitScore += 1.0;

        var palaceSlowMax = 0;
        SLOW_STRUCT_IDS.forEach(function (id) {
          var tr = trs.byId[id];
          if (!tr) return;
          var role = enNanRole(pLord.wx, tr.star.wx);
          if (role.id !== 'en' && role.id !== 'nan') return;
          var yuMul = tr.star.yu ? 0.65 : 1.0;
          var ap = palaceAspect(tr.mainZhi, pZhi);
          if (ap && (ap.code === 'shou' || ap.code === 'chong')) {
            var pw = (role.id === 'nan' ? 2.6 : 2.1) * ap.weight * yuMul;
            if (pw > palaceSlowMax) palaceSlowMax = pw;
          }
          var minOrb = 180;
          tr.samples.forEach(function (sp) {
            var o0 = Math.abs(wrap180(sp.lon - pLord.lon));
            var o180 = Math.abs(Math.abs(wrap180(sp.lon - pLord.lon)) - 180);
            minOrb = Math.min(minOrb, o0, o180);
          });
          if (minOrb <= 8.0) {
            var lw = (role.id === 'nan' ? 2.7 : 2.2) * (1 - minOrb / 16) * yuMul;
            if (lw > palaceSlowMax) palaceSlowMax = lw;
          }
        });
        var palaceScore = limitScore + palaceSlowMax;

        var starScore = 0;
        core.starTrack.stars.slice(0, 2).forEach(function (sig) {
          SLOW_STRUCT_IDS.forEach(function (id) {
            var tr = trs.byId[id];
            if (!tr) return;
            var role = enNanRole(sig.wx, tr.star.wx);
            if (role.id !== 'en' && role.id !== 'nan') return;
            var yuMul = tr.star.yu ? 0.65 : 1.0;
            var minOrb = 180;
            tr.samples.forEach(function (sp) {
              var o0 = Math.abs(wrap180(sp.lon - sig.star.lon));
              var o180 = Math.abs(Math.abs(wrap180(sp.lon - sig.star.lon)) - 180);
              minOrb = Math.min(minOrb, o0, o180);
            });
            if (minOrb <= 7.5) {
              var sw = (role.id === 'nan' ? 2.5 : 2.0) * (1 - minOrb / 15) * sig.dayNight.factor * yuMul;
              if (sw > starScore) starScore = sw;
            }
          });
        });

        var finalScore = Math.max(palaceScore, starScore);
        if (palaceScore >= 1.8 && starScore >= 1.8) finalScore += 0.5;
        return round1(finalScore);
      }

      var relatives = relConfigs.map(function (rc) {
        var core = buildDualTrackCore(chart, year, Object.assign({ topicKey: 'liuqin:' + rc.id }, rc));
        var structuralScore = evalRelativeStructuralScore(core);
        var isActive = structuralScore >= 2.2;
        var pkM = core.months[core.peakMonth - 1];
        var summary = isActive
          ? `${year}年「${rc.name}」受行限或慢星四余显著引动（结构分 ${structuralScore} · 高峰月 ${core.peakLabel}），呈「${pkM.resonanceLabel}」：宫轨${pkM.palace.qualityLabel}，星轨${pkM.star ? pkM.star.qualityLabel : '平缓'}。`
          : `${year}年「${rc.name}」仅见例行太阳/快星过境，无大限小限或慢星四余强引动（结构分 ${structuralScore} < 2.2），整体以平缓基线为主。`;
        return {
          id: rc.id,
          name: rc.name,
          palaceTrack: core.palaceTrack,
          starTrack: core.starTrack,
          schoolNote: rc.schoolNote,
          peakScore: structuralScore,
          monthlyPeakScore: core.peakScore,
          peakMonth: core.peakMonth,
          peakLabel: core.peakLabel,
          isActive: isActive,
          summary: summary,
          months: core.months,
          monthly: core.palaceTrack.monthly,
          wheelOverlay: buildMonthWheelOverlay(chart, core, [], core.peakMonth)
        };
      });

      var leadRel = relatives.slice().sort(function (a, b) { return b.peakScore - a.peakScore; })[0];
      var activeRelatives = relatives.filter(function (r) { return r.isActive; }).sort(function (a, b) { return b.peakScore - a.peakScore; });
      var quietRelatives = relatives.filter(function (r) { return !r.isActive; }).sort(function (a, b) { return b.peakScore - a.peakScore; });

      var lqYearProxy = Object.assign({}, baseYearData, {
        focusPalace: { zhi: leadRel.palaceTrack.zhi, ci: leadRel.palaceTrack.ci, house: leadRel.palaceTrack.house, houseK: leadRel.palaceTrack.houseK, lord: leadRel.palaceTrack.lordId },
        limitLordId: leadRel.palaceTrack.lordId,
        limitLord: leadRel.palaceTrack.lord
      });

      return {
        topicKey: 'liuqin',
        topic: TOPICS.liuqin,
        year: year,
        age: baseYearData.age,
        era: era,
        male: male,
        isDay: chart.day,
        daxian: baseYearData.daxian,
        xiaoxian: baseYearData.xiaoxian,
        natalShensha: natalShensha,
        annualShensha: annualShensha,
        shenshaHighlights: [natalShensha.suijia, annualShensha.suijia],
        relatives: relatives,
        activeRelatives: activeRelatives,
        quietRelatives: quietRelatives,
        leadRelativeId: leadRel.id,
        palaceTrack: leadRel.palaceTrack,
        starTrack: leadRel.starTrack,
        months: leadRel.months,
        peaks: leadRel.months.filter(function (m) { return m.isPeak; }),
        peakMonth: leadRel.peakMonth,
        peakLabel: leadRel.peakLabel,
        peakScore: leadRel.peakScore,
        lowSignal: activeRelatives.length === 0,
        yearData: baseYearData,
        monthDynamics: evalMonthDynamics(chart, lqYearProxy, leadRel.palaceTrack.monthly.months[leadRel.peakMonth - 1]),
        wheelOverlay: leadRel.wheelOverlay
      };
    }

    // 专题 1~5：overview / qi / cai / zi / lu
    var spec = null;
    var shenshaHighlights = [];

    if (key === 'overview') {
      var fpGong = chart.gongs[baseYearData.focusPalace.zhi];
      var dxGong = chart.gongs[baseYearData.daxian.zhi];
      spec = {
        topicKey: 'overview',
        primaryGong: fpGong,
        subGongs: dxGong.zhi !== fpGong.zhi ? [dxGong] : [],
        palaceTrackTitle: `流年小限「${fpGong.house}」× 大限「${dxGong.house}」`,
        palaceRoleLabel: `限主${QZ.STAR[fpGong.lord].n}`,
        palaceActors: baseYearData.keyActors.map(function (a) { return a.id; }),
        starTrackTitle: chart.day ? '昼生主曜星轨（太阳·木星）' : '夜生主曜星轨（太阴·火星）',
        sigDefs: chart.day
          ? [{ id: 'ri', roleLabel: '昼生主曜太阳' }, { id: 'mu', roleLabel: '昼生主曜木星' }]
          : [{ id: 'yue', roleLabel: '夜生主曜太阴' }, { id: 'huo', roleLabel: '夜生主曜火星' }]
      };
      shenshaHighlights = [natalShensha.suijia, natalShensha.luxun, annualShensha.suijia, annualShensha.luxun];
    } else if (key === 'qi') {
      var fqG = findHouseGong(chart, '夫妻');
      spec = {
        topicKey: 'qi',
        primaryGong: fqG,
        subGongs: [findHouseGong(chart, '命宫'), findHouseGong(chart, '男女')],
        palaceTrackTitle: male ? '夫妻宫轨（男命妻宫）' : '夫妻宫轨（女命夫宫）',
        palaceRoleLabel: (male ? '夫妻宫主（妻主）' : '夫妻宫主（夫主）') + QZ.STAR[fqG.lord].n,
        starTrackTitle: male ? '男命妻星星轨（太阴·金星）' : '女命夫星星轨（太阳·火星）',
        sigDefs: male
          ? [{ id: 'yue', roleLabel: '妻星太阴' }, { id: 'jin', roleLabel: '妻星金星' }]
          : [{ id: 'ri', roleLabel: '夫星太阳' }, { id: 'huo', roleLabel: '夫星火星' }]
      };
      shenshaHighlights = [natalShensha.hongluan, natalShensha.tianxi, annualShensha.hongluan, annualShensha.tianxi];
    } else if (key === 'cai') {
      var cbG = findHouseGong(chart, '财帛');
      var tzG = findHouseGong(chart, '田宅');
      var fdG = findHouseGong(chart, '福德');
      spec = {
        topicKey: 'cai',
        primaryGong: cbG,
        subGongs: [tzG, fdG],
        subPalaceGong: tzG,
        palaceTrackTitle: '财帛（流量池）× 田宅（存量底座）宫轨',
        palaceRoleLabel: `财帛宫主${QZ.STAR[cbG.lord].n}`,
        starTrackTitle: '财田自然星轨（金星·土星）',
        sigDefs: chart.day
          ? [{ id: 'tu', roleLabel: '田宅厚藏星土星' }, { id: 'jin', roleLabel: '财帛流通星金星' }]
          : [{ id: 'jin', roleLabel: '财帛流通星金星' }, { id: 'tu', roleLabel: '田宅厚藏星土星' }]
      };
      shenshaHighlights = [natalShensha.luxun, annualShensha.luxun];
    } else if (key === 'zi') {
      var nnG = findHouseGong(chart, '男女');
      spec = {
        topicKey: 'zi',
        primaryGong: nnG,
        subGongs: [findHouseGong(chart, '夫妻'), findHouseGong(chart, '福德')],
        palaceTrackTitle: male ? '男女宫轨（子嗣/作品产出）' : '子息宫轨（子嗣/作品产出）',
        palaceRoleLabel: `男女宫主${QZ.STAR[nnG.lord].n}`,
        starTrackTitle: '生发润育星轨（水·月·木）',
        sigDefs: [
          { id: 'shui', roleLabel: '润育星水星' },
          { id: 'yue', roleLabel: '生育星太阴' },
          { id: 'mu', roleLabel: '延绵星木星' }
        ],
        yinYangNote: evalZiYinYangNote(chart, nnG)
      };
      shenshaHighlights = [natalShensha.tianxi, annualShensha.tianxi];
    } else if (key === 'lu') {
      var glG = findHouseGong(chart, '官禄');
      spec = {
        topicKey: 'lu',
        primaryGong: glG,
        subGongs: [findHouseGong(chart, '命宫'), findHouseGong(chart, '福德')],
        palaceTrackTitle: male ? '官禄宫轨（公域位阶）' : '官禄/衣禄宫轨（公域位阶）',
        palaceRoleLabel: `官禄宫主${QZ.STAR[glG.lord].n}`,
        starTrackTitle: chart.day ? '昼生官禄星轨（太阳·木星得时）' : '夜生官禄星轨（太阳失时·并参木星与宫主）',
        sigDefs: [
          { id: 'ri', roleLabel: '君象显达星太阳' },
          { id: 'mu', roleLabel: '科名爵禄星木星' }
        ]
      };
      shenshaHighlights = [
        natalShensha.luxun, natalShensha.keming, natalShensha.guiren, natalShensha.suijia,
        annualShensha.suijia, annualShensha.luxun, annualShensha.keming
      ];
    }

    var core = buildDualTrackCore(chart, year, spec);
    var topicYearProxy = Object.assign({}, baseYearData, {
      focusPalace: {
        zhi: core.palaceTrack.zhi, ci: core.palaceTrack.ci,
        house: core.palaceTrack.house, houseK: core.palaceTrack.houseK,
        lord: core.palaceTrack.lordId
      },
      limitLordId: core.palaceTrack.lordId,
      limitLord: core.palaceTrack.lord
    });
    var peakPalaceMonth = core.palaceTrack.monthly.months[core.peakMonth - 1];

    return {
      topicKey: key,
      topic: TOPICS[key],
      year: year,
      age: baseYearData.age,
      era: era,
      male: male,
      isDay: chart.day,
      daxian: baseYearData.daxian,
      xiaoxian: baseYearData.xiaoxian,
      natalShensha: natalShensha,
      annualShensha: annualShensha,
      shenshaHighlights: shenshaHighlights,
      palaceTrack: core.palaceTrack,
      starTrack: core.starTrack,
      months: core.months,
      peaks: core.peaks,
      peakMonth: core.peakMonth,
      peakLabel: core.peakLabel,
      peakScore: core.peakScore,
      lowSignal: core.lowSignal,
      yearData: baseYearData,
      monthDynamics: evalMonthDynamics(chart, topicYearProxy, peakPalaceMonth),
      wheelOverlay: buildMonthWheelOverlay(chart, core, shenshaHighlights, core.peakMonth)
    };
  }

  // 专题历史对照组检索（复用 findControlYears 逻辑并适配 6 大专题）
  var TOPIC_TO_DOMAIN = {
    overview: 'career',
    qi: 'love',
    cai: 'wealth',
    zi: 'love',
    lu: 'career',
    liuqin: 'love'
  };

  function findTopicControlYears(chart, targetYear, topicKey, opts) {
    opts = opts || {};
    var key = TOPICS[topicKey] ? topicKey : 'overview';
    var currentYear = opts.currentYear || 2026;
    var persp = evalTopicPerspective(chart, targetYear, key, opts);

    // 优先使用专题对应的原生领域对照（lu/qi/cai）以保证与 Phase 3 完全同口径
    var domKey = TOPIC_TO_DOMAIN[key] || 'career';
    var domEval = evalDomainYear(chart, targetYear, domKey, false);

    // 提取当前专题高峰月最强的流年触发星作为对照组检索锚点
    var pkMonth = persp.months[persp.peakMonth - 1];
    var topEvt = (pkMonth && pkMonth.palace && pkMonth.palace.events && pkMonth.palace.events[0])
      || (pkMonth && pkMonth.star && pkMonth.star.events && pkMonth.star.events[0])
      || null;

    var trigger = domEval.triggers[0] || null;
    if (key === 'overview' || key === 'zi' || key === 'liuqin' || !trigger) {
      if (topEvt && TRANSIT_IDS.indexOf(topEvt.starId) >= 0) {
        var targetStar = chart.byId[topEvt.targetStarId] || persp.palaceTrack.lord;
        trigger = {
          id: `topic:${key}:${topEvt.starId}:${targetStar.id}`,
          kind: 'transit_lord',
          starId: topEvt.starId,
          star: QZ.STAR[topEvt.starId],
          targetZhi: targetStar.zhi,
          targetHouse: persp.palaceTrack.house,
          lordId: targetStar.id,
          aspectCode: topEvt.isOpp ? 'chong' : 'shou',
          aspectName: topEvt.isOpp ? '对宫正冲' : '同宫守限',
          weight: topEvt.w || 2.0,
          title: topEvt.text
        };
      }
    }

    var ctrl = findControlYears(chart, targetYear, domKey, trigger, currentYear);
    return Object.assign({}, ctrl, {
      topicKey: key,
      topicName: TOPICS[key].name,
      lowSignal: persp.lowSignal
    });
  }

  var SAMPLE_PROFILES = [
    { name: '示例甲（1994·北京）', y: 1994, mo: 8, d: 18, h: 14, mi: 20, tz: 8, dst: false, lat: 39.9, lon: 116.4, city: '北京', luoji: 'qing' },
    { name: '示例乙（1990·上海）', y: 1990, mo: 5, d: 17, h: 10, mi: 30, tz: 8, dst: false, lat: 31.23, lon: 121.47, city: '上海', luoji: 'qing' }
  ];

  var api = {
    // 五行核心
    WX_GEN: WX_GEN,
    WX_KE: WX_KE,
    wxRelation: wxRelation,
    enNanRole: enNanRole,
    // 既有 QZ_NATAL 100% 兼容导出
    DONGWEI_SEQ: DONGWEI_SEQ,
    DOMAINS: DOMAINS,
    PALACE_YONG_TI: PALACE_YONG_TI,
    SIGNAL_THRESHOLD: SIGNAL_THRESHOLD,
    SAMPLE_PROFILES: SAMPLE_PROFILES,
    dongweiAtAge: dongweiAtAge,
    xiaoxianAtAge: xiaoxianAtAge,
    palaceAspect: palaceAspect,
    sampleAnnualTransits: sampleAnnualTransits,
    scanYearMonths: scanYearMonths,
    evalMonthDynamics: evalMonthDynamics,
    analyzeYear: analyzeYear,
    scanPastTenYears: scanPastTenYears,
    scanFutureYears: scanFutureYears,
    getBlindYearData: getBlindYearData,
    evalDomainYear: evalDomainYear,
    findControlYears: findControlYears,
    // 新增：古典神煞、昼夜权重与六大专题双轨引擎
    TOPICS: TOPICS,
    yearShensha: yearShensha,
    yearGanZhiFromCalendarYear: yearGanZhiFromCalendarYear,
    natalYearGanZhi: natalYearGanZhi,
    buildNatalShensha: buildNatalShensha,
    buildAnnualShensha: buildAnnualShensha,
    dayNightWeight: dayNightWeight,
    evalTopicPerspective: evalTopicPerspective,
    buildMonthWheelOverlay: buildMonthWheelOverlay,
    findTopicControlYears: findTopicControlYears
  };

  if (isNode) module.exports = api;
  else root.QZ_ENGINE = api;
})(this);
