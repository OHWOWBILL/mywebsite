/* =========================================================
   观象演理台 · 七政四余核心理法与天文投影引擎（纯计算，无 DOM）
   ---------------------------------------------------------
   严格复用现有星历引擎：
     · /xingpan/xingpan.js (window.XP)
     · /qizheng/qizheng.js (window.QZ)
     · /fabao/tongshu-sky.js (window.TS_SKY，可选)
   提供：
     1. 黄道/赤道/地平坐标变换（严格对应 J2000 与实时恒星时）
     2. 五行生克图谱、恩难用仇、通关与「贪生忘克」力学推演
     3. 顺逆迟留（基于 XP.retrogrades 真实天象窗口）与宿度缠度关系
     4. 晨见夕伏与伏日/灼烧（基于真实太阳高度角、行星高度角与日距角）
   ========================================================= */
(function (root) {
  'use strict';
  var isNode = typeof module !== 'undefined' && module.exports;
  var XP = isNode ? require('../xingpan/xingpan.js') : root.XP;
  var QZ = isNode ? require('../qizheng/qizheng.js') : root.QZ;
  var CHANDU = isNode ? require('./chandu-data.js') : root.QZ_CHANDU_DATA;
  var ENGINE = null;
  if (isNode) {
    try { ENGINE = require('../qizheng/qz-engine.js'); } catch (e) { ENGINE = null; }
  } else {
    ENGINE = root.QZ_ENGINE || null;
  }

  var RAD = Math.PI / 180, DEG = 180 / Math.PI, DAY = 864e5;
  var EPS_J2000 = 23.4392911;

  function mod(a, n) { return ((a % n) + n) % n; }
  function n360(x) { return mod(x, 360); }
  function wrap180(x) { return mod(x + 180, 360) - 180; }
  function sin(x) { return Math.sin(x * RAD); }
  function cos(x) { return Math.cos(x * RAD); }
  function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }

  /* ================ 一、天球坐标变换 ================ */
  function obliquity(utc) {
    return 23.4393 - 3.563e-7 * XP.dayNum(utc);
  }

  // 黄道 (lon, lat) → 赤道 (ra, dec)，单位度
  function eclToEq(lon, lat, eps) {
    eps = eps == null ? EPS_J2000 : eps;
    var sB = sin(lat), cB = cos(lat), sL = sin(lon), cL = cos(lon), sE = sin(eps), cE = cos(eps);
    var dec = Math.asin(clamp(sB * cE + cB * sE * sL, -1, 1)) * DEG;
    var ra = n360(Math.atan2(sL * cE - Math.tan(lat * RAD) * sE, cL) * DEG);
    return { ra: ra, dec: dec };
  }

  // 赤道 (ra, dec) → 黄道 (lon, lat)，单位度
  function eqToEcl(ra, dec, eps) {
    eps = eps == null ? EPS_J2000 : eps;
    var sD = sin(dec), cD = cos(dec), sR = sin(ra), cR = cos(ra), sE = sin(eps), cE = cos(eps);
    var lon = n360(Math.atan2(sR * cE + Math.tan(dec * RAD) * sE, cR) * DEG);
    var lat = Math.asin(clamp(sD * cE - cD * sE * sR, -1, 1)) * DEG;
    return { lon: lon, lat: lat };
  }

  // 赤道 (ra, dec) → 当地地平坐标 { alt, az, ha }，az 自正北顺时针（东 90°、南 180°、西 270°）
  function eqToHoriz(ra, dec, utc, lat, lon) {
    var lst = n360(XP.gmst(utc) + lon);
    var ha = wrap180(lst - ra);
    var sAlt = sin(lat) * sin(dec) + cos(lat) * cos(dec) * cos(ha);
    var alt = Math.asin(clamp(sAlt, -1, 1)) * DEG;
    var y = -cos(dec) * sin(ha);
    var x = sin(dec) * cos(lat) - cos(dec) * sin(lat) * cos(ha);
    var az = n360(Math.atan2(y, x) * DEG);
    return { alt: alt, az: az, ha: ha, lst: lst };
  }

  // 实时行星地平位置（借助 XP.bodies）
  function bodyHoriz(xpId, utc, lat, lon) {
    var B = XP.bodies(utc)[xpId];
    var eps = obliquity(utc);
    var eq = eclToEq(B.lon, B.lat || 0, eps);
    var hz = eqToHoriz(eq.ra, eq.dec, utc, lat, lon);
    return { lon: B.lon, lat: B.lat || 0, ra: eq.ra, dec: eq.dec, alt: hz.alt, az: hz.az, ha: hz.ha };
  }

  /* ================ 二、五行生克与通关力学 ================ */
  var WX_GEN = (ENGINE && ENGINE.WX_GEN) || { '木': '火', '火': '土', '土': '金', '金': '水', '水': '木' };
  var WX_KE  = (ENGINE && ENGINE.WX_KE)  || { '木': '土', '土': '水', '水': '火', '火': '金', '金': '木' };

  var wxRelation = (ENGINE && ENGINE.wxRelation) || function wxRelation(a, b) {
    if (a === b) return { type: 'bihe', label: '比和', dir: 0 };
    if (WX_GEN[a] === b) return { type: 'sheng', label: '生', dir: 1 };
    if (WX_GEN[b] === a) return { type: 'beisheng', label: '得生', dir: -1 };
    if (WX_KE[a] === b) return { type: 'ke', label: '克', dir: 1 };
    if (WX_KE[b] === a) return { type: 'beike', label: '受克', dir: -1 };
    return { type: 'none', label: '平', dir: 0 };
  };

  // 以某五行（如命主/宫主）为体，判定他星的恩难用仇
  var enNanRole = (ENGINE && ENGINE.enNanRole) || function enNanRole(bodyWx, starWx) {
    if (WX_GEN[starWx] === bodyWx) return { id: 'en', name: '恩星', desc: '生我者为恩，资培有情' };
    if (WX_KE[starWx] === bodyWx)  return { id: 'nan', name: '难星', desc: '克我者为难，制逼相攻' };
    if (WX_KE[bodyWx] === starWx)  return { id: 'cai', name: '财/用', desc: '我克者为用，劳而可控' };
    if (WX_GEN[bodyWx] === starWx) return { id: 'xie', name: '泄/制难', desc: '我生者能盗气，亦能制难' };
    return { id: 'bi', name: '比助', desc: '同气相求，并力护持' };
  };

  // 实验一预设结构（均给真实黄经与宿宫位置，用于反事实沙盘推演）
  var TONGGUAN_PRESETS = [
    {
      id: 'huo_tu_jin',
      name: '火克金 · 土通关',
      subtitle: '卯酉申辰 · 贪生忘克经典局',
      // 设酉宫（白羊对宫，金牛/天秤区间：辰宫 180-210°、酉宫 30-60°。注：QZ 戌=0-30, 酉=30-60, 申=60-90...）
      // 把三星布置在同一宫/相邻紧邻弧段上以便直观拖拽观察：均置酉宫（金垣，30°–60° 娄胃宿界）
      focusZhi: 9, // 酉宫（金主）
      attacker: { id: 'huo', lon: 36.5 },  // 火星 酉宫娄宿
      mediator: { id: 'tu',  lon: 45.2 },  // 土星 酉宫娄胃交界（通关之星）
      target:   { id: 'jin', lon: 54.0 },  // 金星 酉宫胃宿（入垣受护）
      context:  '酉宫本为金星之垣。火星入宫本欲熔金，赖土星居中承火生金。'
    },
    {
      id: 'mu_huo_tu',
      name: '木克土 · 火通关',
      subtitle: '丑宫土垣 · 化木生土局',
      focusZhi: 1, // 丑宫（土主，270°–300° 斗宿）
      attacker: { id: 'mu',  lon: 276.0 },
      mediator: { id: 'huo', lon: 285.0 },
      target:   { id: 'tu',  lon: 294.0 },
      context:  '丑宫为土星之垣。木星直克土垣，赖火星居中泄木生土，反成炉火培基之势。'
    },
    {
      id: 'jin_shui_mu',
      name: '金克木 · 水通关',
      subtitle: '寅宫木垣 · 化煞为润局',
      focusZhi: 2, // 寅宫（木主，240°–270° 房心尾宿）
      attacker: { id: 'jin',  lon: 244.0 },
      mediator: { id: 'shui', lon: 253.0 },
      target:   { id: 'mu',   lon: 262.0 },
      context:  '寅宫为木星之垣。金星锐气伐木，赖水星居中受金之生而润泽木气。'
    }
  ];

  // 评估通关沙盘当前物理状态
  function evalTongguan(preset, mediatorState, utc) {
    utc = utc || Date.UTC(2026, 5, 15, 12, 0);
    var starts = QZ.xiuStarts(utc);
    var atkS = QZ.STAR[preset.attacker.id];
    var medS = QZ.STAR[preset.mediator.id];
    var tgtS = QZ.STAR[preset.target.id];

    var inPlace = mediatorState.inPlace !== false;
    var medLon = mediatorState.lon != null ? n360(mediatorState.lon) : preset.mediator.lon;
    var medGong = QZ.gongOf(medLon);
    var atkGong = QZ.gongOf(preset.attacker.lon);
    var tgtGong = QZ.gongOf(preset.target.lon);

    // 判定土星（通关星）是否仍在作用区间：未被拖出、且落在与目标同宫或两星弧距内
    var active = inPlace && (medGong.zhi === preset.focusZhi);
    var chainValid = WX_KE[atkS.wx] === tgtS.wx && WX_GEN[atkS.wx] === medS.wx && WX_GEN[medS.wx] === tgtS.wx;
    var resolved = active && chainValid;

    var stars = [
      { role: 'attacker', id: atkS.id, n: atkS.n, s: atkS.s, wx: atkS.wx, lon: preset.attacker.lon, zhi: atkGong.zhi, xiu: QZ.xiuOf(preset.attacker.lon, starts) },
      { role: 'mediator', id: medS.id, n: medS.n, s: medS.s, wx: medS.wx, lon: medLon, zhi: medGong.zhi, xiu: QZ.xiuOf(medLon, starts), active: active, removed: !inPlace },
      { role: 'target',   id: tgtS.id, n: tgtS.n, s: tgtS.s, wx: tgtS.wx, lon: preset.target.lon, zhi: tgtGong.zhi, xiu: QZ.xiuOf(preset.target.lon, starts) }
    ];

    if (resolved) {
      return {
        mode: 'tongguan',
        label: '贪生忘克 · 通关流转',
        badge: '通关有救',
        tone: 'gold',
        stars: stars,
        links: [
          { from: atkS.id, to: medS.id, kind: 'sheng', label: atkS.wx + '生' + medS.wx },
          { from: medS.id, to: tgtS.id, kind: 'sheng', label: medS.wx + '生' + tgtS.wx },
          { from: atkS.id, to: tgtS.id, kind: 'muted_ke', label: '克势转生' }
        ],
        physics: `${atkS.n}（${atkS.wx}）本克${tgtS.n}（${tgtS.wx}），但${medS.n}（${medS.wx}）居于${QZ.ZHI[preset.focusZhi]}宫之中：${atkS.wx}先泄秀生${medS.wx}，${medS.wx}再转生${tgtS.wx}。冲克之力被完整导流为相生链条。`,
        imagery: `原本尖锐对撞的张力，经由中间介质卸力、转译，化作绵长温顺的托举与承接。`
      };
    }
    return {
      mode: 'clash',
      label: '通关断开 · 直克相战',
      badge: atkS.wx + tgtS.wx + '交战',
      tone: 'cinnabar',
      stars: stars,
      links: [
        { from: atkS.id, to: tgtS.id, kind: 'ke', label: atkS.wx + '克' + tgtS.wx + '（直冲）' }
      ],
      physics: `${medS.n}（${medS.wx}）离开${QZ.ZHI[preset.focusZhi]}宫后，转化的桥梁骤然中断。${atkS.n}（${atkS.wx}）失去导流出口，克制之力直接劈向${tgtS.n}（${tgtS.wx}），构成无制之克。`,
      imagery: `缓冲骤撤，外力不再绕行，直接切开原本平稳的秩序，锋芒毕露、彼此顶撞。`
    };
  }

  /* ================ 三、顺逆伏留与缠度联动（严格真实星历） ================ */
  // 典型日行速度（度/日），用于划分 疾/顺/迟/留/逆
  var MEAN_SPEED = {
    yue: 13.176, ri: 0.986, shui: 1.38, jin: 1.18, huo: 0.524, mu: 0.083, tu: 0.0335
  };
  var STILL_THRESH = { shui: 0.12, jin: 0.06, huo: 0.03, mu: 0.012, tu: 0.008 };

  // 基于 XP.retrogrades 动态检索 2026 年附近真实逆行+留守天象窗口
  var retroCache = {};
  function getRealRetroWindow(qzId) {
    if (retroCache[qzId]) return retroCache[qzId];
    var star = QZ.STAR[qzId];
    var anchor = Date.UTC(2026, 6, 1, 12, 0);
    // 月亮、太阳不逆行，给一个围绕 2026-06 的真实完整恒星月（27.5日）或周年窗口
    if (qzId === 'yue') {
      var resM = { id: qzId, hasRetro: false, start: Date.UTC(2026, 5, 1, 12, 0), end: Date.UTC(2026, 5, 29, 12, 0), rTime: null, dTime: null };
      return (retroCache[qzId] = resM);
    }
    var rets = XP.retrogrades(star.src, Date.UTC(2025, 0, 1), Date.UTC(2027, 6, 1));
    // 选离 2026 年中最近的一次完整逆行段
    rets.sort(function (a, b) {
      var ma = (a.R.t + a.D.t) / 2, mb = (b.R.t + b.D.t) / 2;
      return Math.abs(ma - anchor) - Math.abs(mb - anchor);
    });
    var chosen = rets[0];
    var span = chosen.D.t - chosen.R.t;
    var pad = Math.max(25 * DAY, Math.min(70 * DAY, span * 0.45));
    var res = {
      id: qzId,
      hasRetro: true,
      start: chosen.R.t - pad,
      end: chosen.D.t + pad,
      rTime: chosen.R.t,
      dTime: chosen.D.t,
      rLon: chosen.R.lon,
      dLon: chosen.D.lon
    };
    return (retroCache[qzId] = res);
  }

  // 评估行度五态（疾/顺/迟/留/逆）与留守凝聚光晕倍率
  function evalMotionState(qzId, speed) {
    var mean = MEAN_SPEED[qzId] || 0.5;
    var st = STILL_THRESH[qzId];
    if (st != null && Math.abs(speed) < st) {
      return {
        code: 'still', name: '留守', badge: '留', tone: 'gold',
        haloScale: 2.15,
        physics: `日行仅 ${speed >= 0 ? '+' : ''}${speed.toFixed(4)}°/日，趋近停驻（顺逆交界之「留」）。行星在宿度上反复徘徊不去，停留时间成倍拉长。`,
        imagery: `停笔凝墨、气机拘紧聚于一点；若为用星则福泽绵长，若为煞星则久缠不散。`
      };
    }
    if (speed < 0) {
      return {
        code: 'retro', name: '逆行', badge: '逆', tone: 'cinnabar',
        haloScale: 1.45,
        physics: `视黄经日行 ${speed.toFixed(4)}°/日（由东向西退度），地球超车造成的地心视逆行。古法谓「退缩反复」，力道内收或折返重历旧度。`,
        imagery: `回溯、折返、未竟之事重提，前行之势暂收而向内翻涌。`
      };
    }
    if (speed < mean * 0.45) {
      return {
        code: 'slow', name: '迟行', badge: '迟', tone: 'muted',
        haloScale: 1.35,
        physics: `顺行减速中（+${speed.toFixed(4)}°/日，低于均速 ${mean.toFixed(3)}°/日），将留未留之际，在当前宿度驻留偏久。`,
        imagery: `步履放缓、迟滞沉吟，力量渐趋黏着。`
      };
    }
    if (speed > mean * 1.15) {
      return {
        code: 'fast', name: '疾行', badge: '疾', tone: 'jade',
        haloScale: 0.92,
        physics: `顺行加速（+${speed.toFixed(4)}°/日），过宫过宿利落，气机直行不滞。`,
        imagery: `快马过隙、顺势直推，应事爽利而少盘桓。`
      };
    }
    return {
      code: 'direct', name: '顺行', badge: '顺', tone: 'jade',
      haloScale: 1.0,
      physics: `常态顺行（+${speed.toFixed(4)}°/日），沿黄道自西向东平稳推进。`,
      imagery: `如水就下、优游舒展，依常理自然铺陈。`
    };
  }

  // 查询某星入某宿的缠度理法与《星曜缠度歌》原文
  function evalChandu(qzId, lon, utc) {
    utc = utc || Date.UTC(2026, 5, 15, 12, 0);
    var starts = QZ.xiuStarts(utc);
    var x = QZ.xiuOf(lon, starts);
    var g = QZ.gongOf(lon);
    var xiuInfo = QZ.XIU[x.i];
    var starInfo = QZ.STAR[qzId];
    var lordInfo = QZ.STAR[xiuInfo.lord];
    var gongLordInfo = QZ.STAR[QZ.LORD[g.zhi]];
    var xiuRel = wxRelation(starInfo.wx, lordInfo.wx);
    var isShengdian = (xiuInfo.lord === qzId) || (starInfo.yu && QZ.YU_OF[qzId] === xiuInfo.lord);
    var isRuYuan = (QZ.LORD[g.zhi] === qzId) || (starInfo.yu && QZ.YU_OF[qzId] === QZ.LORD[g.zhi]);
    var key = x.i + ':' + qzId;
    var verseObj = CHANDU && CHANDU.chandu ? CHANDU.chandu[key] : null;

    var relText;
    if (isShengdian) relText = `入本宿升殿（${starInfo.n}缠${xiuInfo.full}，同气当权）`;
    else if (xiuRel.type === 'beisheng') relText = `宿主${lordInfo.n}（${lordInfo.wx}）生${starInfo.n}（${starInfo.wx}），得宿滋养`;
    else if (xiuRel.type === 'sheng') relText = `${starInfo.n}（${starInfo.wx}）生宿主${lordInfo.n}（${lordInfo.wx}），顺泄有情`;
    else if (xiuRel.type === 'beike') relText = `宿主${lordInfo.n}（${lordInfo.wx}）克${starInfo.n}（${starInfo.wx}），寄人篱下受制`;
    else if (xiuRel.type === 'ke') relText = `${starInfo.n}（${starInfo.wx}）克宿主${lordInfo.n}（${lordInfo.wx}），客强凌主`;
    else relText = `与宿主${lordInfo.n}（${lordInfo.wx}）五行比和`;

    return {
      star: starInfo,
      lon: n360(lon),
      xiu: x,
      xiuInfo: xiuInfo,
      xiuText: QZ.xiuText(x.i, x.deg),
      gong: g,
      gongName: QZ.ZHI[g.zhi] + '宫' + QZ.CI[g.zhi],
      gongLord: gongLordInfo,
      xiuLord: lordInfo,
      xiuRel: xiuRel,
      shengdian: isShengdian,
      yuan: isRuYuan,
      relText: relText,
      verse: verseObj
    };
  }

  /* ================ 四、晨见夕伏与晦朔/灼烧（真实太阳与行星高度） ================ */
  // 真实天象窗口：围绕 2026 年实际内行星大距 → 下合/上合
  var INNER_PRESETS = {
    venus: {
      id: 'jin', xpId: 'venus', name: '金星（太白）',
      // 2026-08-15 金星东大距（夕见极盛 ~46°）→ 2026-10-24 下合伏日 → 2026-11-25 晨见启明
      baseDateUTC: Date.UTC(2026, 7, 15, 0, 0),
      dayMin: -20, dayMax: 105, defaultDay: 0,
      combustDeg: 4, hideDeg: 9,
      note: '2026 年秋金星实历：8 月东大距（黄昏西方长庚极明）→ 10 月下旬下合没入日光（伏日/灼烧）→ 11 月跃出东方晨见（启明/映日）。'
    },
    mercury: {
      id: 'shui', xpId: 'mercury', name: '水星（辰星）',
      // 2026-06-15 水星东大距（~24.5°）→ 2026-07-13 下合灼烧 → 2026-08-02 西大距晨见（~19.5°）
      baseDateUTC: Date.UTC(2026, 5, 15, 0, 0),
      dayMin: -10, dayMax: 55, defaultDay: 0,
      combustDeg: 5, hideDeg: 11,
      note: '2026 年夏水星实历：6 月中旬东大距（日落后微露西方）→ 7 月中旬下合灼烧伏日 → 8 月初西大距（黎明前东升晨见）。'
    }
  };

  // 计算指定观测地、日期偏移与当地钟点（小时，支持 16.0..33.0 连续跨夜：16:00 黄昏 → 24:00 子夜 → 09:00 黎明）
  function evalVisibility(presetKey, dayOffset, localHour, obs) {
    obs = obs || { lat: 39.9, lon: 116.4, tz: 8, name: '北京' };
    var p = INNER_PRESETS[presetKey] || INNER_PRESETS.venus;
    // baseDateUTC 是当地民用日 0:00 的日期基准
    var utc = p.baseDateUTC + dayOffset * DAY + (localHour - obs.tz) * 3600e3;
    var sun = bodyHoriz('sun', utc, obs.lat, obs.lon);
    var planet = bodyHoriz(p.xpId, utc, obs.lat, obs.lon);
    var dLon = wrap180(planet.lon - sun.lon); // >0 星在日东（夕见），<0 星在日西（晨见）
    var elong = Math.abs(dLon);
    var starts = QZ.xiuStarts(utc);
    var pXiu = QZ.xiuOf(planet.lon, starts);
    var sXiu = QZ.xiuOf(sun.lon, starts);
    var pGong = QZ.gongOf(planet.lon);
    var sGong = QZ.gongOf(sun.lon);
    var sameGong = pGong.zhi === sGong.zhi;

    // 1. 古籍天象状态（由真实日距角决定）
    var classical;
    if (elong < p.combustDeg) {
      classical = {
        code: 'combust', name: '灼烧 · 晦伏', badge: '灼烧', tone: 'cinnabar',
        physics: `${p.name}距太阳仅 ${elong.toFixed(1)}°（小于 ${p.combustDeg}° 灼烧界），紧贴日轮，彻夜与太阳同出同没，完全淹没于烈日强光之中。`,
        imagery: `潜形匿迹、光华尽敛，如近烈焰而被蒸腾覆盖，暂失独立发声之势。`
      };
    } else if (elong < p.hideDeg) {
      classical = {
        code: 'hidden', name: '伏日 · 韬晦', badge: '伏', tone: 'cinnabar',
        physics: `${p.name}距太阳 ${elong.toFixed(1)}°（在 ${p.hideDeg}° 伏见界内），虽略离日心，但在地平余晖中仍难为肉眼所见，古法谓之「伏」。`,
        imagery: `韬晦隐忍、微光未吐；若为用星则力减难显，若为忌星则凶势受抑。`
      };
    } else if (dLon < 0) {
      classical = {
        code: 'morning', name: sameGong && p.id === 'jin' ? '晨见 · 金星映日' : '晨见（在日之前）',
        badge: '晨见', tone: 'gold',
        physics: `${p.name}位于太阳以西 ${elong.toFixed(1)}°（星在日之前）。黎明太阳尚未升起时，它已率先跃出东方地平线，刺破晓色。`,
        imagery: `先行开路、破晓而出，清朗显达而带「特进」之气象。`
      };
    } else {
      classical = {
        code: 'evening', name: '夕见（在日之后）', badge: '夕见', tone: 'gold',
        physics: `${p.name}位于太阳以东 ${elong.toFixed(1)}°（星在日之后）。黄昏太阳西沉地平以下时，它仍滞留西方暮空，随夜色渐明。`,
        imagery: `余晖独守、暮色显形，承接日落之后的静谧余韵。`
      };
    }

    // 2. 此刻肉眼可见度（0..1，综合行星高度角、太阳高度角与角距）
    var visScore = 0;
    var momentNote = '';
    if (planet.alt <= -0.5) {
      visScore = 0;
      momentNote = `${p.name}此刻位于地平线以下（高度 ${planet.alt.toFixed(1)}°），尚未升起或已西沉。`;
    } else if (sun.alt > 2) {
      visScore = 0.04;
      momentNote = `太阳已高出地平（+${sun.alt.toFixed(1)}°），白昼天光盖过星辉，${p.name}隐于天穹蓝光中。`;
    } else {
      // 太阳在 +2°..-12° 间渐暗，行星越高、距日越远越清晰
      var skyDark = clamp((-sun.alt + 1.5) / 10, 0, 1);
      var altFactor = clamp(planet.alt / 8, 0.15, 1);
      var sepFactor = clamp((elong - p.combustDeg) / (p.hideDeg - p.combustDeg + 4), 0, 1);
      visScore = clamp(skyDark * altFactor * sepFactor, 0, 1);
      if (visScore > 0.45) {
        momentNote = `${p.name}此刻高悬地平之上 +${planet.alt.toFixed(1)}°（方位 ${azName(planet.az)}），太阳已在地下 ${sun.alt.toFixed(1)}°，肉眼清晰可见。`;
      } else if (visScore > 0.12) {
        momentNote = `${p.name}勉强露于地平余晖边缘（星高 +${planet.alt.toFixed(1)}°、日高 ${sun.alt.toFixed(1)}°），微茫将隐未隐。`;
      } else {
        momentNote = `太阳余晖过盛（日高 ${sun.alt.toFixed(1)}°、距日 ${elong.toFixed(1)}°），${p.name}虽在地平上仍被日光吞没。`;
      }
    }

    // 天色阶段名
    var skyPhase = sun.alt >= 0 ? '白昼 / 初升'
      : sun.alt >= -6 ? (localHour < 24 ? '黄昏 · 民用暮光' : '黎明 · 破晓曙光')
      : sun.alt >= -12 ? (localHour < 24 ? '薄暮 · 航海暮光' : '拂晓 · 航海曙光')
      : sun.alt >= -18 ? (localHour < 24 ? '入夜 · 天文暮光' : '残夜 · 天文曙光')
      : '深夜 · 暗夜星野';

    return {
      preset: p,
      utc: utc,
      localHour: localHour,
      obs: obs,
      sun: Object.assign(sun, { xiu: sXiu, xiuText: QZ.xiuText(sXiu.i, sXiu.deg), gong: sGong }),
      planet: Object.assign(planet, { xiu: pXiu, xiuText: QZ.xiuText(pXiu.i, pXiu.deg), gong: pGong }),
      dLon: dLon,
      elong: elong,
      sameGong: sameGong,
      classical: classical,
      visScore: visScore,
      momentNote: momentNote,
      skyPhase: skyPhase
    };
  }

  function azName(az) {
    var dirs = ['正北', '东北', '正东', '东南', '正南', '西南', '正西', '西北'];
    return dirs[Math.round(n360(az) / 45) % 8] + ' ' + Math.round(az) + '°';
  }

  function fmtLocalTime(localHour) {
    var h = mod(Math.floor(localHour), 24);
    var m = Math.round((localHour - Math.floor(localHour)) * 60);
    if (m === 60) { m = 0; h = (h + 1) % 24; }
    return String(h).padStart(2, '0') + ':' + String(m).padStart(2, '0');
  }

  function fmtUTCDate(utc, tz) {
    var d = new Date(utc + (tz || 8) * 3600e3);
    return d.getUTCFullYear() + '年' + (d.getUTCMonth() + 1) + '月' + d.getUTCDate() + '日';
  }

  var api = {
    EPS_J2000: EPS_J2000,
    WX_GEN: WX_GEN, WX_KE: WX_KE,
    TONGGUAN_PRESETS: TONGGUAN_PRESETS,
    INNER_PRESETS: INNER_PRESETS,
    mod: mod, n360: n360, wrap180: wrap180,
    obliquity: obliquity, eclToEq: eclToEq, eqToEcl: eqToEcl, eqToHoriz: eqToHoriz, bodyHoriz: bodyHoriz,
    wxRelation: wxRelation, enNanRole: enNanRole,
    evalTongguan: evalTongguan,
    getRealRetroWindow: getRealRetroWindow,
    evalMotionState: evalMotionState,
    evalChandu: evalChandu,
    evalVisibility: evalVisibility,
    azName: azName, fmtLocalTime: fmtLocalTime, fmtUTCDate: fmtUTCDate
  };

  if (isNode) module.exports = api;
  else root.QZ_LOGIC = api;
})(this);
