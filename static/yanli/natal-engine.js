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
      var events = [];
      var evtMap = {}; // key -> { key, w, cat: 'en'|'nan'|'neutral', tone, text, starId, starWx, lon, zhi, isOpp, isRetro, isStill }
      var bestSunZhi = QZ.gongOf(mo.pts[1].L.ri).zhi;
      var bestMarsZhi = QZ.gongOf(mo.pts[1].L.huo).zhi;

      function addEvt(key, w, cat, tone, text, meta) {
        if (evtMap[key] && evtMap[key].w >= w) return;
        evtMap[key] = Object.assign({ key: key, w: w, cat: cat, tone: tone, text: text }, meta || {});
      }

      mo.pts.forEach(function (pt) {
        // 1. 太阳过宫填实/对冲目标宫，或精确合冲目标宫主（太阳兼具火性：对土主构成火生土恩星，对金主构成火克金难星）
        var sunLon = pt.L.ri, sunZhi = QZ.gongOf(sunLon).zhi;
        var sunRole = LOGIC.enNanRole(lord.wx, '火');
        var sunAspP = palaceAspect(sunZhi, primaryZhi);
        if (sunAspP && (sunAspP.code === 'shou' || sunAspP.code === 'chong')) {
          var sCat = sunRole.id === 'en' ? 'en' : (sunRole.id === 'nan' && sunAspP.code === 'chong' ? 'nan' : 'neutral');
          addEvt('sun:palace', sunAspP.code === 'shou' ? 2.2 : 1.6, sCat, sCat === 'nan' ? 'cinnabar' : 'gold',
            `太阳${sunAspP.code === 'shou' ? '入宫填实' : '对宫正冲'}${chart.gongs[primaryZhi].house}（${QZ.ZHI[sunZhi]}宫）`,
            { starId: 'ri', starWx: '火', lon: sunLon, zhi: sunZhi, isOpp: sunAspP.code === 'chong', isFast: true });
        }
        var sunOrb0 = Math.abs(wrap180(sunLon - lord.lon));
        var sunOrb180 = Math.abs(Math.abs(wrap180(sunLon - lord.lon)) - 180);
        var sunOrb = Math.min(sunOrb0, sunOrb180);
        if (sunOrb <= 8.5) {
          var isOppS = sunOrb180 < sunOrb0;
          var slCat = sunRole.id === 'en' ? 'en' : sunRole.id === 'nan' ? 'nan' : 'neutral';
          addEvt('sun:lord', sunOrb <= 4 ? 2.4 : 1.6, slCat, slCat === 'nan' ? 'cinnabar' : 'gold',
            `太阳精确${isOppS ? '对冲' : '合'}原局宫主${lord.n}（距 ${sunOrb.toFixed(1)}°）`,
            { starId: 'ri', starWx: '火', lon: sunLon, zhi: sunZhi, isOpp: isOppS, isFast: true, hitLord: true });
        }

        // 2. 流年主星/四余（土、木、火、罗、计、孛、气）精确合冲宫主、进驻目标宫或留守
        TRANSIT_IDS.forEach(function (id) {
          var st = QZ.STAR[id];
          var lon = pt.L[id];
          var zhi = QZ.gongOf(lon).zhi;
          var role = LOGIC.enNanRole(lord.wx, st.wx);
          var cat = role.id === 'nan' ? 'nan' : role.id === 'en' ? 'en' : 'neutral';
          var tone = cat === 'nan' ? 'cinnabar' : cat === 'en' ? 'gold' : 'muted';
          var isFastTrigger = id === 'huo';
          var isKey = !!focusIds[id];
          var spd = pt.sp[id];
          var isRetro = spd != null && spd < 0;
          var isStill = spd != null && Math.abs(spd) < ({ huo: 0.06, mu: 0.018, tu: 0.012 }[id] || 0);

          // 精确合/冲原局宫主星
          var orb0 = Math.abs(wrap180(lon - lord.lon));
          var orb180 = Math.abs(Math.abs(wrap180(lon - lord.lon)) - 180);
          var orb = Math.min(orb0, orb180);
          var orbLim = isFastTrigger ? 10 : 7.5;
          if (orb <= orbLim && (cat === 'nan' || cat === 'en' || isFastTrigger || isKey)) {
            var tight = 1 + (orbLim - orb) / orbLim;
            var w = (cat === 'nan' ? 2.3 : cat === 'en' ? 2.0 : 1.4) * tight;
            if (isKey) w += 0.5;
            var isOpp = orb180 < orb0;
            addEvt(`${id}:lord`, Math.round(w * 10) / 10, cat, tone,
              `流年${st.n}（${role.name}）精准${isOpp ? '正冲' : '合度'}宫主${lord.n}（最近 ${orb.toFixed(1)}°）`,
              { starId: id, starWx: st.wx, lon: lon, zhi: zhi, isOpp: isOpp, isRetro: isRetro, isStill: isStill, isFast: isFastTrigger, hitLord: true });
          }

          // 火星进驻或对冲目标宫
          if (isFastTrigger) {
            var hAsp = palaceAspect(zhi, primaryZhi);
            if (hAsp && (hAsp.code === 'shou' || hAsp.code === 'chong')) {
              var hCat = cat === 'en' ? 'en' : 'nan';
              var hw = (hAsp.code === 'shou' ? 2.2 : 1.6) * (cat === 'nan' ? 1.2 : 1.0);
              addEvt('huo:palace', Math.round(hw * 10) / 10, hCat, hCat === 'en' ? 'gold' : 'cinnabar',
                `流年火星（${role.name}）${hAsp.code === 'shou' ? '进驻' : '对冲'}${chart.gongs[primaryZhi].house}（${QZ.ZHI[zhi]}宫）`,
                { starId: 'huo', starWx: '火', lon: lon, zhi: zhi, isOpp: hAsp.code === 'chong', isRetro: isRetro, isStill: isStill, isFast: true });
            }
          }

          // 慢星/火星留守
          if (isStill) {
            var stAsp = palaceAspect(zhi, primaryZhi);
            if (stAsp && (stAsp.code === 'shou' || stAsp.code === 'chong' || isKey)) {
              addEvt(`${id}:still`, 1.9, cat, cat === 'nan' ? 'cinnabar' : 'gold',
                `流年${st.n}本月于${QZ.ZHI[zhi]}宫「留守」停驻，影响力凝聚放大`,
                { starId: id, starWx: st.wx, lon: lon, zhi: zhi, isOpp: stAsp.code === 'chong', isRetro: isRetro, isStill: true });
            }
          }
        });

        // 3. 金星合冲宫主（尤其恩/难星）
        var jinLon = pt.L.jin, jinZhi = QZ.gongOf(jinLon).zhi;
        var jinRole = LOGIC.enNanRole(lord.wx, '金');
        var jinOrb0 = Math.abs(wrap180(jinLon - lord.lon));
        var jinOrb180 = Math.abs(Math.abs(wrap180(jinLon - lord.lon)) - 180);
        var jinOrb = Math.min(jinOrb0, jinOrb180);
        if (jinOrb <= 6.5 && (jinRole.id === 'en' || jinRole.id === 'nan')) {
          addEvt('jin:lord', 1.5, jinRole.id, jinRole.id === 'en' ? 'gold' : 'cinnabar',
            `流年金星（${jinRole.name}）本月${jinOrb180 < jinOrb0 ? '正冲' : '合'}宫主${lord.n}（距 ${jinOrb.toFixed(1)}°）`,
            { starId: 'jin', starWx: '金', lon: jinLon, zhi: jinZhi, isOpp: jinOrb180 < jinOrb0, isFast: true, hitLord: true });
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

      // 五行通关检测：当月同有难星（N 克 L）与恩星（E 生 L），且构成 N → 生 → E → 生 → L 连续相生链
      // （例如木克土 + 火生土 → 木生火生土；紫气/木星与火星/太阳同作用于土星）
      var tongguan = null;
      if (nanEvts.length && enEvts.length) {
        for (var ni = 0; ni < nanEvts.length && !tongguan; ni++) {
          for (var ei = 0; ei < enEvts.length && !tongguan; ei++) {
            var nWx = nanEvts[ni].starWx, eWx = enEvts[ei].starWx;
            if (nWx && eWx && LOGIC.WX_KE[nWx] === lord.wx && LOGIC.WX_GEN[nWx] === eWx && LOGIC.WX_GEN[eWx] === lord.wx) {
              var nName = QZ.STAR[nanEvts[ni].starId] ? QZ.STAR[nanEvts[ni].starId].n : nWx;
              var eName = QZ.STAR[enEvts[ei].starId] ? QZ.STAR[enEvts[ei].starId].n : eWx;
              tongguan = {
                active: true,
                chain: `${nWx}→${eWx}→${lord.wx}`,
                nanName: nName,
                enName: eName,
                detail: `${nName}（${nWx}难）与${eName}（${eWx}恩）同月作用于宫主${lord.n}（${lord.wx}），构成「${nWx}生${eWx}、${eWx}生${lord.wx}」五行通关，难星直克之力被折减转化`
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

      // 双维度指标：
      //   activityScore = 事件活跃度（柱子总高，反映忙乱/事件密集度）
      //   supportScore  = 恩星托底/缓冲分（哑光金墨段）
      //   pressureScore = 难星实压分（朱砂暗红段，已做通关折减）
      var activityScore = Math.round((rawEn + rawNan + neutral) * 10) / 10;
      var supportScore = Math.round((rawEn + neutral * 0.5 + rescuedAmount * 0.7) * 10) / 10;
      var pressureScore = Math.round(effectiveNan * 10) / 10;
      var netBalance = Math.round((supportScore - pressureScore) * 10) / 10;

      // 当月定性（严格区分「忙而有撑」vs「停滞硬扛」）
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

      // 定位当月难星/核心引动星实际落宫（用于「体」的实际承压点）
      var mainNanEvt = nanEvts[0] || null;
      var hitZhi = mainNanEvt ? mainNanEvt.zhi : lord.zhi;

      return {
        month: mo.month,
        name: mo.name,
        jieqi: mo.jieqi,
        utc: mo.pts[1].utc,
        score: activityScore,           // 兼容旧字段：总引动活跃度
        activityScore: activityScore,
        rawEn: Math.round(rawEn * 10) / 10,
        rawNan: Math.round(rawNan * 10) / 10,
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
        summary: events.length ? events[0].text : `本月太阳行经${QZ.ZHI[bestSunZhi]}宫，无显著精确引动，整体以平缓过渡为主。`
      };
    });

    // 标出最突出的 1～2 个高峰月份（按总引动活跃度排序）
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
      months: months,
      peaks: peaks,
      peakLabel: peaks.length
        ? peaks.map(function (p) { return `${p.month}月（${p.jieqi}）`; }).join('、')
        : '全年分布较均匀（无单一尖峰月）'
    };
  }

  /* ================ 三、体用分层现代映射 + 逐月动态文案与可证伪极性标尺 ================ */
  // 十二宫「用（外缘触发口）」与「体（实际承压本体）」现代广义映射，避免传统宫名造成单一误读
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

  var HOUSE_DOMAINS = {};
  Object.keys(PALACE_YONG_TI).forEach(function (k) {
    HOUSE_DOMAINS[k] = { area: PALACE_YONG_TI[k].yong, words: PALACE_YONG_TI[k].words };
  });

  var WX_FEEL = {
    '火': ['急促', '燥热', '锐利切割', '骤然点燃'],
    '土': ['厚重', '迟滞', '压实', '筑壁阻挡'],
    '金': ['肃杀', '决断', '硬碰', '剥离冗余'],
    '水': ['暗涌', '浸润', '迂回', '流动变通'],
    '木': ['生发', '顶破', '枝节横生', '舒展']
  };

  function clamp01(v) { return Math.max(0, Math.min(1, v)); }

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

  // 核心：逐月动态体用文案 + 词云 + 3 组可证伪极性标尺（点击 1–12 月实时重算！）
  function evalMonthDynamics(chart, yearData, monthObj) {
    var fp = yearData.focusPalace || yearData.xiaoxian;
    var dx = yearData.daxian;
    var lord = yearData.limitLord;
    var lordGong = chart.gongs[lord.zhi];
    var yongMeta = PALACE_YONG_TI[fp.house] || PALACE_YONG_TI['命宫'];

    // 「体（实际承压点）」= 宫主原局落宫 + 当月难星实际合度宫位（若不同则并列指出）+ 大限底色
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

    // 1. 严格按「经由【用宫·外缘事务】触发，实际压力/能量最终落在【体宫·内在底盘】」重构句式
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

    // 2. 逐月动态开放意象词云（随当月通关/硬扛/顺势/平缓与当月五行实时刷新）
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

    // 3. 三组可证伪极性标尺（0..100，左 0 ↔ 右 100）
    // (a) 主战场偏向：外部人事摩擦 (0) ◀──●──▶ 内部身心/资源消耗 (100)
    var outwardBase = yongMeta.outward * 0.42 + tiMeta.outward * 0.58; // 越高越偏外
    var battle = (1 - outwardBase) * 100;
    if (m.hasOpp) battle -= 14;             // 对宫正冲偏外部正面摩擦
    if (m.hasRetroOrStill) battle += 14;    // 逆行留守偏内部消耗反刍
    if (m.quality === 'hard_press' && tiMeta.outward < 0.45) battle += 10;
    battle = Math.round(clamp01(battle / 100) * 84 + 8); // 8..92 留足可读余量

    // (b) 压力质地：高能忙乱（有救应）(0) ◀──●──▶ 停滞硬扛（无缓冲）(100)
    var pressTex = 50;
    if (m.quality === 'tongguan') pressTex = 22 - Math.min(10, m.supportScore * 2);
    else if (m.quality === 'supported') pressTex = 28;
    else if (m.quality === 'hard_press') pressTex = 74 + Math.min(16, m.pressureScore * 3.5);
    else if (m.quality === 'mixed') pressTex = 42 + (m.pressureScore - m.supportScore) * 7;
    else pressTex = 46;
    if (m.hasRetroOrStill && m.quality !== 'supported') pressTex += 8;
    pressTex = Math.round(clamp01(pressTex / 100) * 84 + 8);

    // (c) 节奏走势：主动向外破局 (0) ◀──●──▶ 被动叫停收缩 (100)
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

    var spectrum = buildSpectrum(focusPalace, daxian, limitLord, keyActors, hasTongguan, polarity, chart);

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
      targets: targets,
      targetYears: targets.map(function (t) { return t.year; })
    };
  }

  // Phase 2 前瞻扫描：扫描当年与未来若干年（默认今明起 6 年：currentYear ~ currentYear+5），锁定 2~3 个不同宫位的重点前瞻窗口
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

  // 任意年份盲推数据（含 12 月实历节律）：同时支持回顾过去与前瞻未来（生后次年 ~ 当前年+10）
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

  var SAMPLE_PROFILES = [
    { name: '示例甲（1994·北京）', y: 1994, mo: 8, d: 18, h: 14, mi: 20, tz: 8, dst: false, lat: 39.9, lon: 116.4, city: '北京', luoji: 'qing' },
    { name: '示例乙（1990·上海）', y: 1990, mo: 5, d: 17, h: 10, mi: 30, tz: 8, dst: false, lat: 31.23, lon: 121.47, city: '上海', luoji: 'qing' }
  ];

  var api = {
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
    findControlYears: findControlYears
  };

  if (isNode) module.exports = api;
  else root.QZ_NATAL = api;
})(this);
