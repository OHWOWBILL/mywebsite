/* =========================================================
   观象演理台 · Phase 2/3 核心推演引擎（纯计算，无 DOM）
   ---------------------------------------------------------
   严格复用：
     · /xingpan/xingpan.js (window.XP)
     · /qizheng/qizheng.js (window.QZ)
     · /yanli/qizheng-logic.js (window.QZ_LOGIC)

   设计底线：
     1. 仅用主干骨架：流年小限（每年行一宫，管当年具体应事之宫）+ 洞微大限
        （《星平会海·卷首》正宗百年年限，管十年大势背景）+ 原局核心恩难 +
        流年实历主星/四余（土火木罗计孛气）守冲三合；绝不堆砌边缘神煞。
     2. 权重透明可追溯：依《论洞微大限要秘》「本宫十分、对照七分、三合四分」建模。
     3. 细推到月：按全年 24 个半月真实星历节点，结合太阳过宫填实/对冲、火星及
        核心引动星精确合冲容许度与留守状态，定位当年最易触发体感的高峰月份。
     4. 严禁铁口直断：象意光谱卡只出力学体感、触发领域、高峰月份与开放意象词云。
     5. 反附会机制：Phase 3 设核心信号阈值（低信号诚实摊手）+ 自动检索真实
        「对照组年份」（相同流年诱因、不同行限/恩星救应）并排反问。
   ========================================================= */
(function (root) {
  'use strict';
  var isNode = typeof module !== 'undefined' && module.exports;
  var XP = isNode ? require('../xingpan/xingpan.js') : root.XP;
  var QZ = isNode ? require('../qizheng/qizheng.js') : root.QZ;
  var LOGIC = isNode ? require('./qizheng-logic.js') : root.QZ_LOGIC;

  function mod(a, n) { return ((a % n) + n) % n; }
  function wrap180(x) { return mod(x + 180, 360) - 180; }

  /* ================ 一、洞微大限与流年小限 ================ */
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

  // 流年小限：每年换一宫（自命宫逆推地支，12 年周游十二宫，避免十年都卡在同一大限宫）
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

  /* ================ 二、流年与十二月实历采样 ================ */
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

  // 细推到月：对目标年份按 12 个月（每月采样月初 5 日、月中 18 日两个真实星历点）计算实历引动峰值
  // 依据：1) 太阳过宫填实/对冲目标宫或合冲目标宫主（月令发用）；
  //       2) 火星及本年核心流年星（土/木/罗/计/孛/气）在该月过目标宫、精确合冲目标宫主或留守；
  //       3) 金星/水星动星（仅作辅助填实）精准合冲本命目标宫主（orb <= 5°）。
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

  function scanYearMonths(chart, year, focusZhis, focusLordId, keyActorIds) {
    var zhis = Array.isArray(focusZhis) ? focusZhis : [focusZhis];
    var primaryZhi = zhis[0];
    var lord = chart.byId[focusLordId];
    var semi = getYearSemiMonthly(year, chart.luoji);
    var focusIds = {};
    (keyActorIds || []).forEach(function (id) { focusIds[id] = true; });

    var months = semi.map(function (mo) {
      var mScore = 0;
      var events = [];
      var seenEvt = {};
      var bestSunZhi = QZ.gongOf(mo.pts[1].L.ri).zhi;
      var bestMarsZhi = QZ.gongOf(mo.pts[1].L.huo).zhi;
      var nanWeight = 0, enWeight = 0;

      function addEvt(key, w, tone, text, starId, lon) {
        if (seenEvt[key] && seenEvt[key] >= w) return;
        if (seenEvt[key]) mScore -= seenEvt[key];
        seenEvt[key] = w;
        mScore += w;
        if (tone === 'cinnabar') nanWeight += w;
        else if (tone === 'gold') enWeight += w;
        var existing = events.find(function (e) { return e.key === key; });
        if (existing) { existing.w = w; existing.text = text; }
        else events.push({ key: key, w: w, tone: tone, text: text, starId: starId, lon: lon });
      }

      mo.pts.forEach(function (pt) {
        // 1. 太阳过宫填实/对冲目标宫，或精确合冲目标宫主（太阳每月一宫，是最直观的「引爆扳机」）
        var sunLon = pt.L.ri, sunZhi = QZ.gongOf(sunLon).zhi;
        var sunAspP = palaceAspect(sunZhi, primaryZhi);
        if (sunAspP && (sunAspP.code === 'shou' || sunAspP.code === 'chong')) {
          addEvt('sun:palace', sunAspP.code === 'shou' ? 2.4 : 1.7, 'gold',
            `太阳${sunAspP.code === 'shou' ? '入宫填实' : '对宫正冲'}${chart.gongs[primaryZhi].house}（${QZ.ZHI[sunZhi]}宫），把全年格局点亮发用`,
            'ri', sunLon);
        }
        var sunOrb0 = Math.abs(wrap180(sunLon - lord.lon));
        var sunOrb180 = Math.abs(Math.abs(wrap180(sunLon - lord.lon)) - 180);
        var sunOrb = Math.min(sunOrb0, sunOrb180);
        if (sunOrb <= 8.5) {
          var isOpp = sunOrb180 < sunOrb0;
          addEvt('sun:lord', sunOrb <= 4 ? 2.5 : 1.6, 'gold',
            `太阳精确${isOpp ? '对冲' : '合'}原局宫主${lord.n}（距 ${sunOrb.toFixed(1)}°）`,
            'ri', sunLon);
        }

        // 2. 流年火星与本年核心慢星/四余（土、木、火、罗、计、孛、气）精确过宫或合冲宫主
        TRANSIT_IDS.forEach(function (id) {
          var st = QZ.STAR[id];
          var lon = pt.L[id];
          var zhi = QZ.gongOf(lon).zhi;
          var role = LOGIC.enNanRole(lord.wx, st.wx);
          var tone = role.id === 'nan' ? 'cinnabar' : role.id === 'en' ? 'gold' : 'muted';
          var isFastTrigger = id === 'huo';
          var isKey = !!focusIds[id];

          // 精确合/冲原局宫主星
          var orb0 = Math.abs(wrap180(lon - lord.lon));
          var orb180 = Math.abs(Math.abs(wrap180(lon - lord.lon)) - 180);
          var orb = Math.min(orb0, orb180);
          var orbLim = isFastTrigger ? 10 : 6.5;
          if (orb <= orbLim && (role.id === 'nan' || role.id === 'en' || isFastTrigger || isKey)) {
            var tight = 1 + (orbLim - orb) / orbLim;
            var w = (role.id === 'nan' ? 2.2 : role.id === 'en' ? 1.8 : 1.5) * tight;
            if (isKey) w += 0.6;
            var isOpp = orb180 < orb0;
            addEvt(`${id}:lord`, Math.round(w * 10) / 10, tone,
              `流年${st.n}（${role.name}）本月精确${isOpp ? '正冲' : '合度'}宫主${lord.n}（最近 ${orb.toFixed(1)}°）`,
              id, lon);
          }

          // 火星入目标宫或对宫（火星约 2 个月一宫，是极清晰的月度引动点）
          if (isFastTrigger) {
            var hAsp = palaceAspect(zhi, primaryZhi);
            if (hAsp && (hAsp.code === 'shou' || hAsp.code === 'chong')) {
              var hw = (hAsp.code === 'shou' ? 2.3 : 1.6) * (role.id === 'nan' ? 1.2 : 1.0);
              addEvt('huo:palace', Math.round(hw * 10) / 10, tone === 'muted' ? 'cinnabar' : tone,
                `流年火星${hAsp.code === 'shou' ? '进驻' : '对冲'}${chart.gongs[primaryZhi].house}（${QZ.ZHI[zhi]}宫）`,
                'huo', lon);
            }
          }

          // 慢星/火星本月留守（速度趋零，停留压迫/凝聚显著放大）
          var spd = pt.sp[id];
          if (spd != null && Math.abs(spd) < ({ huo: 0.06, mu: 0.018, tu: 0.012 }[id] || 0)) {
            var stAsp = palaceAspect(zhi, primaryZhi);
            if (stAsp && (stAsp.code === 'shou' || stAsp.code === 'chong' || isKey)) {
              addEvt(`${id}:still`, 2.0, tone === 'muted' ? 'gold' : tone,
                `流年${st.n}本月于${QZ.ZHI[zhi]}宫「留守」停驻，影响力高度凝聚`,
                id, lon);
            }
          }
        });

        // 3. 金星过目标宫（尤其当目标宫主喜金或金为恩/难星时）
        var jinLon = pt.L.jin, jinZhi = QZ.gongOf(jinLon).zhi;
        var jinRole = LOGIC.enNanRole(lord.wx, '金');
        var jinOrb = Math.min(Math.abs(wrap180(jinLon - lord.lon)), Math.abs(Math.abs(wrap180(jinLon - lord.lon)) - 180));
        if (jinOrb <= 6 && (jinRole.id === 'en' || jinRole.id === 'nan')) {
          addEvt('jin:lord', 1.4, jinRole.id === 'en' ? 'gold' : 'cinnabar',
            `流年金星（${jinRole.name}）本月合冲宫主${lord.n}（距 ${jinOrb.toFixed(1)}°）`,
            'jin', jinLon);
        }
      });

      events.sort(function (a, b) { return b.w - a.w; });
      var tone = nanWeight > enWeight * 1.15 ? 'cinnabar' : enWeight > nanWeight * 1.15 ? 'gold' : 'mixed';
      return {
        month: mo.month,
        name: mo.name,
        jieqi: mo.jieqi,
        utc: mo.pts[1].utc,
        score: Math.round(mScore * 10) / 10,
        tone: tone,
        sunZhi: bestSunZhi,
        marsZhi: bestMarsZhi,
        events: events.slice(0, 3),
        summary: events.length ? events[0].text : `本月太阳行经${QZ.ZHI[bestSunZhi]}宫，无显著精确填实，以平缓过渡为主。`
      };
    });

    // 标出最突出的 1～2 个高峰月份（间隔 >= 2 个月，或取最高 2 个峰）
    var ranked = months.slice().sort(function (a, b) { return b.score - a.score; });
    var peaks = [];
    for (var i = 0; i < ranked.length && peaks.length < 2; i++) {
      if (ranked[i].score < 1.5) break;
      if (peaks.every(function (p) { return Math.abs(p.month - ranked[i].month) >= 2; })) {
        peaks.push(ranked[i]);
      }
    }
    if (!peaks.length && ranked[0] && ranked[0].score > 0) peaks.push(ranked[0]);
    peaks.sort(function (a, b) { return a.month - b.month; });
    peaks.forEach(function (p) { p.isPeak = true; });

    var maxScore = ranked[0] ? Math.max(ranked[0].score, 3) : 3;
    months.forEach(function (m) { m.norm = Math.min(1, m.score / maxScore); });

    return {
      year: year,
      months: months,
      peaks: peaks,
      peakLabel: peaks.length
        ? peaks.map(function (p) { return `${p.month}月（${p.jieqi}）`; }).join('、')
        : '全年分布较均匀（无单一尖峰月）'
    };
  }

  /* ================ 三、象意光谱词库（去算命套话，重质感与空间隐喻） ================ */
  var HOUSE_DOMAINS = {
    '命宫': { area: '自我方向 · 处境重心', words: ['转向', '承压', '重塑', '主动破局'] },
    '财帛': { area: '资源流转 · 财帛调度', words: ['收支张力', '资源重组', '流动', '权衡'] },
    '兄弟': { area: '平辈协作 · 往来网络', words: ['分合', '磨合', '照应', '竞合'] },
    '田宅': { area: '居所根基 · 家庭秩序', words: ['筑基', '迁动', '安顿', '内稳'] },
    '男女': { area: '创造产出 · 倾注之事', words: ['孕育', '释放', '牵挂', '表达'] },
    '奴仆': { area: '日常事务 · 协理负担', words: ['琐务', '耗神', '梳理', '负重'] },
    '夫妻': { area: '亲密契约 · 一对一关系', words: ['镜像', '拉锯', '贴近', '边界'] },
    '疾厄': { area: '身心续航 · 隐性消耗', words: ['过载', '修整', '沉潜', '排压'] },
    '迁移': { area: '远行变动 · 外部格局', words: ['位移', '出走', '视野敞开', '跨界'] },
    '官禄': { area: '事业轨道 · 权责定位', words: ['权责', '考核', '攀升', '规则摩擦'] },
    '福德': { area: '心境底色 · 思虑精神', words: ['思辨', '蒸腾', '沉淀', '独处'] },
    '相貌': { area: '外在气象 · 门面应对', words: ['显露', '克制', '表里', '定力'] }
  };

  var WX_FEEL = {
    '火': ['急促', '燥热', '锐利切割', '骤然点燃'],
    '土': ['厚重', '迟滞', '压实', '筑壁阻挡'],
    '金': ['肃杀', '决断', '硬碰', '剥离冗余'],
    '水': ['暗涌', '浸润', '迂回', '流动变通'],
    '木': ['生发', '顶破', '舒展', '枝节横生']
  };

  function buildSpectrum(focusPalace, daxian, lordStar, actors, hasTongguan, polarity) {
    var d1 = HOUSE_DOMAINS[focusPalace.house] || HOUSE_DOMAINS['命宫'];
    var d2 = HOUSE_DOMAINS[daxian.house] || HOUSE_DOMAINS['官禄'];
    var domains = focusPalace.house === daxian.house
      ? `${focusPalace.house}（${d1.area}）`
      : `${focusPalace.house}（当年行年） · ${daxian.house}（大限底色）`;

    var mainActor = actors[0];
    var actWx = mainActor ? mainActor.star.wx : lordStar.wx;
    var actFeel = WX_FEEL[actWx] || ['波动', '推进'];

    var sensation;
    if (polarity === 'tension') {
      sensation = hasTongguan
        ? `有一股${actFeel[0]}而${actFeel[2]}的外力正面向你当年「${focusPalace.house}」的轨道逼近；但盘中尚有恩星居中承接，冲突虽有顿挫，仍能在转折处借力卸压。`
        : `原本按惯性平稳推进的「${focusPalace.house}」节奏，遭遇了一股${actFeel[0]}、${actFeel[2]}的正面阻力或顶撞。旧的平衡被强行切开，迫使你在压力下重新划定边界。`;
    } else if (polarity === 'support') {
      sensation = `当年「${focusPalace.house}」方向得到温润而持续的托举与滋养（恩星生扶），原本卡顿之处显现松动与借力之感，适合顺势铺展、承接积累。`;
    } else {
      sensation = `当年「${focusPalace.house}」被双向力场同时点亮：一面是${actFeel[0]}的外部推力催促变轨，一面又有内在托底稳住骨架，呈现「先紧后松、破中有立」的节奏。`;
    }

    var kwSet = [];
    function pushW(w) { if (w && kwSet.indexOf(w) < 0 && kwSet.length < 8) kwSet.push(w); }
    if (daxian.isTransition) pushW('换限交界');
    d1.words.slice(0, 2).forEach(pushW);
    actFeel.slice(0, 2).forEach(pushW);
    if (polarity === 'tension') { pushW('外部顶撞'); pushW('边界校准'); }
    else if (polarity === 'support') { pushW('借力托举'); pushW('顺势舒展'); }
    else { pushW('先紧后松'); pushW('破立并存'); }
    d2.words.slice(0, 2).forEach(pushW);

    return { domains: domains, sensation: sensation, keywords: kwSet };
  }

  /* ================ 四、单年核心骨架打分（以当年小限宫为年度焦点 + 洞微大限为十年背景） ================ */
  function analyzeYear(chart, year) {
    var birthYear = chart.input.y;
    var age = year - birthYear + 0.5;
    var daxian = dongweiAtAge(chart, age);
    var xiaoxian = xiaoxianAtAge(chart, age);
    var transits = sampleAnnualTransits(year, chart.luoji);

    // 核心改进：以每年轮转一宫的「流年小限宫」作为当年具体引动宫（focusPalace），
    // 彻底避免过去十年全部卡在同一个 10~15 年的洞微大限宫（如相貌宫）里！
    // 同时叠加洞微大限交限/同宫/对冲加成。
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
    // 1. 洞微大限背景叠加分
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

    // 2. 原局核心星曜对当年行年宫与限主星的作用（本宫10 / 对照7 / 三合4）
    var hasEnRescue = false;
    var hasTongguan = false;
    var nanStarsInPalace = [];

    chart.stars.forEach(function (st) {
      if (st.id === limitLordId) return;
      var role = LOGIC.enNanRole(limitLord.wx, st.wx);
      if (role.id !== 'en' && role.id !== 'nan') return;
      var asp = palaceAspect(st.zhi, focusPalace.zhi);
      if (!asp) return;
      var base = role.id === 'nan' ? 2.5 : 2.0;
      if (st.yu && asp.code === 'sanhe') base *= 0.65;
      var w = Math.round(base * asp.weight * 10) / 10;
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

    // 3. 流年实历慢星/四余（土、火、木、罗、计、孛、气）对当年行年宫 & 限主星本体的强引动
    transits.list.forEach(function (tr) {
      var st = tr.star;
      var role = LOGIC.enNanRole(limitLord.wx, st.wx);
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
      var w = Math.round(baseW * 10) / 10;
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

    // 构建 Step 2 干扰星（避开与关键星重复的星曜）
    var usedIds = {};
    usedIds[limitLordId] = true;
    keyActors.forEach(function (a) { usedIds[a.id] = true; });
    var distractors = [];
    chart.stars.forEach(function (st) {
      if (usedIds[st.id] || distractors.length >= 2) return;
      var role = LOGIC.enNanRole(limitLord.wx, st.wx);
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

    var spectrum = buildSpectrum(focusPalace, daxian, limitLord, keyActors, hasTongguan, polarity);

    return {
      year: year,
      age: Math.floor(age),
      focusPalace: focusPalace,  // 当年行年小限宫（每年轮转不同宫位）
      daxian: daxian,            // 洞微大限（十年大势背景宫）
      xiaoxian: xiaoxian,
      limitLordId: limitLordId,
      limitLord: limitLord,
      transits: transits,
      score: Math.round(score * 10) / 10,
      polarity: polarity,
      hasEnRescue: hasEnRescue,
      hasTongguan: hasTongguan,
      factors: factors.sort(function (a, b) { return b.weight - a.weight; }),
      keyActors: keyActors.map(function (a) { return Object.assign({ isCorrect: true }, a); }),
      distractors: distractors,
      spectrum: spectrum
    };
  }

  // Phase 2：静默扫描过去 10 年，锁定 2～3 个不同宫位、信号最清晰的目标年份，并附 12 个月实历峰值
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
      // 保证每个入选目标年既间隔 >= 2 年，又落在不同宫位，避免连续刷到同一个宫
      if (targets.every(function (t) {
        return Math.abs(t.year - cand.year) >= 2 && t.focusPalace.zhi !== cand.focusPalace.zhi;
      })) {
        targets.push(cand);
      }
    }
    if (!targets.length && ranked.length) targets.push(ranked[0]);
    targets.sort(function (a, b) { return a.year - b.year; });

    // 为选中的目标年预算 12 个月真实引动节律
    targets.forEach(function (t) {
      t.monthly = scanYearMonths(chart, t.year, [t.focusPalace.zhi, t.daxian.zhi], t.limitLordId, t.keyActors.map(function (a) { return a.id; }));
    });

    return {
      range: [startY, endY],
      allYears: all,
      targets: targets
    };
  }

  /* ================ 五、Phase 3：带对照组的以事溯盘（反附会校准器） ================ */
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

    // 1. 大限 / 小限是否落入或对冲该领域核心宫
    domainZhis.forEach(function (dz, idx) {
      var mult = idx === 0 ? 1.0 : 0.75;
      var dg = chart.gongs[dz];
      var da = palaceAspect(base.daxian.zhi, dz);
      if (da && (da.code === 'shou' || da.code === 'chong')) {
        var w = Math.round((da.code === 'shou' ? 2.6 : 1.7) * mult * 10) / 10;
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
        var xw = Math.round((xa.code === 'shou' ? 1.8 : 1.1) * mult * 10) / 10;
        score += xw;
      }
    });

    // 2. 流年慢星/四余守/冲该领域宫位或宫主星
    base.transits.list.forEach(function (tr) {
      var st = tr.star;
      for (var i = 0; i < domainZhis.length; i++) {
        var dz = domainZhis[i];
        var dg = chart.gongs[dz];
        var dlord = chart.byId[dg.lord];
        var role = LOGIC.enNanRole(dlord.wx, st.wx);
        var aspPalace = palaceAspect(tr.mainZhi, dz);
        var aspLord = palaceAspect(tr.mainZhi, dlord.zhi);
        var mult = i === 0 ? 1.0 : 0.8;

        if (aspPalace && (aspPalace.code === 'shou' || aspPalace.code === 'chong')) {
          var isKey = role.id === 'nan' || role.id === 'en' || st.id === 'tu' || st.id === 'huo' || st.id === 'mu';
          if (!isKey) continue;
          var baseW = (role.id === 'nan' ? 2.8 : role.id === 'en' ? 2.2 : 1.8) * aspPalace.weight * mult;
          if (tr.retroAny) baseW += 0.35;
          var w = Math.round(baseW * 10) / 10;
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
          var lw = Math.round((role.id === 'nan' ? 2.6 : 2.0) * aspLord.weight * mult * 10) / 10;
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
    score = Math.round(score * 10) / 10;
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

    // 为选出的对照组年份补算最明显月份
    controls.forEach(function (c) {
      c.monthly = scanYearMonths(chart, c.year, targetEval.domainZhis, targetEval.primaryGong.lord, [trigger ? trigger.starId : 'huo']);
    });

    var primaryCtrl = controls[0];
    var question = primaryCtrl
      ? `在 ${primaryCtrl.year} 年（${primaryCtrl.age}岁，高峰约在 ${primaryCtrl.monthly.peakLabel}），你的盘上同样出现了「${primaryCtrl.matchReason}」。那一年在「${targetEval.domain.name}」上也发生了同样的事吗？如果没有，请对比这两年的【行限主 / 恩星救应】有何本质差异。`
      : `近十余年中该流年配置重复较少（属罕见慢星周期），建议重点核查当年【洞微大限与小限限主】及【原局恩星救应】是否构成完整因果链，切勿仅凭单一流年星下断语。`;

    return {
      targetYear: targetYear,
      trigger: trigger,
      controls: controls,
      question: question
    };
  }

  var SAMPLE_PROFILES = [
    { name: '示例甲（1994·北京）', y: 1994, mo: 8, d: 18, h: 14, mi: 20, tz: 8, dst: false, lat: 39.9, lon: 116.4, city: '北京', luoji: 'qing' },
    { name: '示例乙（1990·上海）', y: 1990, mo: 5, d: 17, h: 10, mi: 30, tz: 8, dst: false, lat: 31.23, lon: 121.47, city: '上海', luoji: 'qing' }
  ];

  var api = {
    DONGWEI_SEQ: DONGWEI_SEQ,
    DOMAINS: DOMAINS,
    SIGNAL_THRESHOLD: SIGNAL_THRESHOLD,
    SAMPLE_PROFILES: SAMPLE_PROFILES,
    dongweiAtAge: dongweiAtAge,
    xiaoxianAtAge: xiaoxianAtAge,
    palaceAspect: palaceAspect,
    sampleAnnualTransits: sampleAnnualTransits,
    scanYearMonths: scanYearMonths,
    analyzeYear: analyzeYear,
    scanPastTenYears: scanPastTenYears,
    evalDomainYear: evalDomainYear,
    findControlYears: findControlYears
  };

  if (isNode) module.exports = api;
  else root.QZ_NATAL = api;
})(this);
