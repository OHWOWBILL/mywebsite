/* =========================================================
   观象演理台 · Phase 2/3 核心推演引擎（纯计算，无 DOM）
   ---------------------------------------------------------
   严格复用：
     · /xingpan/xingpan.js (window.XP)
     · /qizheng/qizheng.js (window.QZ)
     · /yanli/qizheng-logic.js (window.QZ_LOGIC)

   设计底线：
     1. 仅用主干骨架：洞微大限（《星平会海·卷首》正宗年限）、流年小限、
        原局核心格局与恩难用仇、流年实历慢星/四余（土火木罗计孛气）守冲三合；
        绝不堆砌边缘神煞。
     2. 权重透明可追溯：依《论洞微大限要秘》「本宫十分、对照七分、三合四分」建模。
     3. 严禁铁口直断：象意光谱卡只出力学体感、触发领域与开放意象词云。
     4. 反附会机制：Phase 3 设核心信号阈值（低信号诚实摊手）+ 自动检索真实
        「对照组年份」（相同流年诱因、不同行限/恩星救应）并排反问。
   ========================================================= */
(function (root) {
  'use strict';
  var isNode = typeof module !== 'undefined' && module.exports;
  var XP = isNode ? require('../xingpan/xingpan.js') : root.XP;
  var QZ = isNode ? require('../qizheng/qizheng.js') : root.QZ;
  var LOGIC = isNode ? require('./qizheng-logic.js') : root.QZ_LOGIC;

  function mod(a, n) { return ((a % n) + n) % n; }
  function n360(x) { return mod(x, 360); }
  function wrap180(x) { return mod(x + 180, 360) - 180; }

  /* ================ 一、洞微大限与流年小限 ================ */
  // 正宗《星平会海·定行限度分秒诀》十二宫大限年限，自命宫顺数地支（即 QZ.HOUSES 逆序）
  // 顺序：命宫15 → 相貌10 → 福德11 → 官禄15 → 迁移8 → 疾厄7 → 夫妻11 → 奴仆4.5 → 男女4.5 → 田宅4.5 → 兄弟5 → 财帛4.5（合百年）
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

  // 计算某周岁（虚岁/实岁连续浮点 age >= 0）的洞微大限所在宫位、宫主、行限度与是否交限年
  function dongweiAtAge(chart, age) {
    var a = Math.max(0, age);
    // 命宫自上升点宫内余度起行：若上升在宫内 gdeg，则命宫初段按剩余比例折算（更贴近果老行限度）
    var firstRatio = Math.max(0.2, (30 - chart.ming.gdeg) / 30);
    var acc = 0;
    for (var idx = 0; idx < DONGWEI_SEQ.length * 2; idx++) {
      var item = DONGWEI_SEQ[idx % 12];
      var span = idx === 0 ? item.years * firstRatio : item.years;
      if (a < acc + span || idx === DONGWEI_SEQ.length * 2 - 1) {
        var zhi = mod(chart.ming.zhi + idx, 12); // 自命宫顺数地支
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

  // 小限：一岁起命宫，每年逆行一宫（与果老传统行年小限一致，自命宫逆推地支）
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

  /* ================ 二、流年实历采样 ================ */
  // 主干推运流年星：慢星（土、木、火）+ 四余（罗、计、孛、气）
  var TRANSIT_IDS = ['tu', 'mu', 'huo', 'luo', 'ji', 'bo', 'qi'];
  var SAMPLE_DATES = [
    [0, 20], [2, 20], [4, 20], [6, 20], [8, 22], [10, 20]
  ]; // 全年 6 个均匀节气节点采样

  var annualCache = {};
  function sampleAnnualTransits(year, luoji) {
    var key = year + ':' + (luoji || 'qing');
    if (annualCache[key]) return annualCache[key];
    var opt = { luoji: luoji === 'ming' ? 'ming' : 'qing' };
    var byId = {};
    TRANSIT_IDS.forEach(function (id) {
      byId[id] = { id: id, star: QZ.STAR[id], zhis: {}, samples: [], mainZhi: 0, mainLon: 0, retroAny: false, stillAny: false };
    });

    SAMPLE_DATES.forEach(function (md, sIdx) {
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

  function buildSpectrum(daxian, xiaoxian, lordStar, actors, hasTongguan, polarity) {
    var d1 = HOUSE_DOMAINS[daxian.house] || HOUSE_DOMAINS['命宫'];
    var d2 = HOUSE_DOMAINS[xiaoxian.house] || HOUSE_DOMAINS['官禄'];
    var domains = daxian.house === xiaoxian.house
      ? `${daxian.house}（${d1.area}）`
      : `${daxian.house} · ${xiaoxian.house}（${d1.area.split(' · ')[0]} / ${d2.area.split(' · ')[0]}）`;

    var mainActor = actors[0];
    var actWx = mainActor ? mainActor.star.wx : lordStar.wx;
    var actFeel = WX_FEEL[actWx] || ['波动', '推进'];

    var sensation;
    if (polarity === 'tension') {
      sensation = hasTongguan
        ? `有一股${actFeel[0]}而${actFeel[2]}的外力正面向你所在的「${daxian.house}」轨道逼近；但盘中尚有通关或恩星居中承接，冲突虽有顿挫，却能在转折处借力卸压。`
        : `原本按惯性平稳推进的「${daxian.house}」节奏，遭遇了一股${actFeel[0]}、${actFeel[2]}的正面阻力或顶撞。旧的平衡被强行切开，迫使你在压力下重新划定边界。`;
    } else if (polarity === 'support') {
      sensation = `「${daxian.house}」方向得到温润而持续的托举与滋养（恩星生扶），原本卡顿之处显现松动与借力之感，适合顺势铺展、承接积累。`;
    } else {
      sensation = `「${daxian.house}」与「${xiaoxian.house}」同时被点亮：一面是${actFeel[0]}的外部推力催促变轨，一面又有内在托底稳住骨架，呈现「先紧后松、破中有立」的双向张力。`;
    }

    var kwSet = [];
    function pushW(w) { if (w && kwSet.indexOf(w) < 0 && kwSet.length < 8) kwSet.push(w); }
    if (daxian.isTransition) pushW('换轨交界');
    d1.words.slice(0, 2).forEach(pushW);
    actFeel.slice(0, 2).forEach(pushW);
    if (polarity === 'tension') { pushW('外部顶撞'); pushW('边界校准'); }
    else if (polarity === 'support') { pushW('借力托举'); pushW('顺势舒展'); }
    else { pushW('先紧后松'); pushW('破立并存'); }
    d2.words.slice(0, 2).forEach(pushW);

    return { domains: domains, sensation: sensation, keywords: kwSet };
  }

  /* ================ 四、单年核心骨架打分（Phase 2 盲推核心） ================ */
  function analyzeYear(chart, year) {
    var birthYear = chart.input.y;
    var age = year - birthYear + 0.5; // 取当年年中岁数
    var daxian = dongweiAtAge(chart, age);
    var xiaoxian = xiaoxianAtAge(chart, age);
    var transits = sampleAnnualTransits(year, chart.luoji);

    var limitLordId = daxian.lord;
    var limitLord = chart.byId[limitLordId];
    var factors = [];
    var actorMap = {};

    function registerActor(key, obj) {
      if (!actorMap[key] || obj.score > actorMap[key].score) {
        actorMap[key] = obj;
      }
    }

    // 1. 行限主变动分
    var score = 0;
    if (daxian.isTransition) {
      score += 2.8;
      factors.push({ type: 'limit', weight: 2.8, text: `洞微大限正值交宫换限之际（行入${daxian.house}·${QZ.ZHI[daxian.zhi]}宫，限主${limitLord.n}）` });
    }
    var dxAsp = palaceAspect(daxian.zhi, xiaoxian.zhi);
    if (dxAsp && (dxAsp.code === 'shou' || dxAsp.code === 'chong')) {
      var dxW = dxAsp.code === 'shou' ? 2.2 : 1.5;
      score += dxW;
      factors.push({ type: 'limit', weight: dxW, text: `流年小限（${xiaoxian.house}·${QZ.ZHI[xiaoxian.zhi]}宫）与大限${dxAsp.name}` });
    }

    // 2. 原局核心星曜对大限宫与限主星的作用（仅恩星/难星，依本宫10/对照7/三合4）
    var hasEnRescue = false;
    var hasTongguan = false;
    var nanStarsInPalace = [];
    var enStarsInPalace = [];

    chart.stars.forEach(function (st) {
      if (st.id === limitLordId) return;
      var role = LOGIC.enNanRole(limitLord.wx, st.wx);
      if (role.id !== 'en' && role.id !== 'nan') return;
      var asp = palaceAspect(st.zhi, daxian.zhi);
      if (!asp) return;
      var base = role.id === 'nan' ? 2.6 : 2.0;
      if (st.yu && asp.code === 'sanhe') base *= 0.65; // 《元守星迟流等论》四余三合轻、对照重
      var w = Math.round(base * asp.weight * 10) / 10;
      if (w < 0.8) return;
      if (role.id === 'en') { hasEnRescue = true; enStarsInPalace.push(st); }
      else nanStarsInPalace.push(st);
      score += w;
      factors.push({
        type: 'natal',
        role: role.id,
        weight: w,
        text: `原局${st.n}（${role.name}）在${QZ.ZHI[st.zhi]}宫${asp.name}大限${daxian.house}`
      });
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
        reason: `原局${st.n}属${st.wx}，${role.id === 'nan' ? '克制' : '生扶'}限主${limitLord.n}（${limitLord.wx}），且落${QZ.ZHI[st.zhi]}宫${asp.name}当年大限。`
      });
    });

    // 3. 流年实历慢星/四余（土、火、木、罗、计、孛、气）对大限宫 & 限主星本体的强引动
    transits.list.forEach(function (tr) {
      var st = tr.star;
      var role = LOGIC.enNanRole(limitLord.wx, st.wx);
      // 检查流年星是否守/冲大限宫，或紧密合/冲原局限主星本体
      var aspLimit = palaceAspect(tr.mainZhi, daxian.zhi);
      var aspLord = palaceAspect(tr.mainZhi, limitLord.zhi);
      var minOrb = 180;
      tr.samples.forEach(function (sp) {
        var o0 = Math.abs(wrap180(sp.lon - limitLord.lon));
        var o180 = Math.abs(Math.abs(wrap180(sp.lon - limitLord.lon)) - 180);
        minOrb = Math.min(minOrb, o0, o180);
      });

      var hitKind = null, hitAsp = null, baseW = 0;
      if (aspLimit && (aspLimit.code === 'shou' || aspLimit.code === 'chong') && (role.id === 'nan' || role.id === 'en')) {
        hitKind = 'limit';
        hitAsp = aspLimit;
        baseW = (role.id === 'nan' ? 3.4 : 2.6) * aspLimit.weight;
      } else if (aspLord && (aspLord.code === 'shou' || aspLord.code === 'chong') && (role.id === 'nan' || role.id === 'en') && minOrb <= 15) {
        hitKind = 'lord';
        hitAsp = aspLord;
        baseW = (role.id === 'nan' ? 3.2 : 2.4) * aspLord.weight;
      } else if (aspLimit && aspLimit.code === 'shou' && (st.id === 'tu' || st.id === 'huo' || st.id === 'mu')) {
        // 慢星/火星直接填实大限本宫（即便为比/用/泄也构成清晰天象触发）
        hitKind = 'fill';
        hitAsp = aspLimit;
        baseW = 1.9;
      }

      if (!hitKind) return;
      if (tr.stillAny) baseW += 0.6; // 留守放大权重
      var w = Math.round(baseW * 10) / 10;
      score += w;
      if (role.id === 'en') hasEnRescue = true;

      var roleTag = role.id === 'nan' ? '难星' : role.id === 'en' ? '恩星' : '引动星';
      var desc = hitKind === 'lord'
        ? `流年${st.n}（${roleTag}）${hitAsp.name}原局限主${limitLord.n}（最近距 ${minOrb.toFixed(1)}°${tr.retroAny ? '，含逆行' : ''}）`
        : `流年${st.n}（${roleTag}）行至${QZ.ZHI[tr.mainZhi]}宫${hitAsp.name}大限${daxian.house}${tr.retroAny ? '（含逆行留守）' : ''}`;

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
        label: `流年${st.n}（${roleTag} · ${hitAsp.short}${hitKind === 'lord' ? '限主' : '大限'}）`,
        reason: desc + `。${st.n}属${st.wx}，对限主${limitLord.n}（${limitLord.wx}）形成${role.desc}。`
      });
    });

    // 检查是否存在五行通关（例如难星克限主，同时场内存在难星所生且生限主的恩星）
    if (hasEnRescue && nanStarsInPalace.length > 0) hasTongguan = true;

    // 整理前 2 位核心作用星（Step 2 必须亲手点出）
    var actors = Object.keys(actorMap).map(function (k) { return actorMap[k]; })
      .sort(function (a, b) { return b.score - a.score; });
    var keyActors = actors.slice(0, 2);

    // 判定整体力学极性
    var nanSum = 0, enSum = 0;
    keyActors.forEach(function (a) { if (a.role === 'nan') nanSum += a.score; else enSum += a.score; });
    var polarity = nanSum > enSum * 1.35 ? 'tension' : enSum > nanSum * 1.35 ? 'support' : 'mixed';

    // 构建 Step 2 候选星（1–2 颗真实关键星 + 2 颗非核心干扰星，避免无脑全选）
    var usedIds = {};
    usedIds[limitLordId] = true;
    keyActors.forEach(function (a) { usedIds[a.id] = true; });
    var distractors = [];
    chart.stars.forEach(function (st) {
      if (usedIds[st.id] || distractors.length >= 2) return;
      var role = LOGIC.enNanRole(limitLord.wx, st.wx);
      var asp = palaceAspect(st.zhi, daxian.zhi);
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
          hint: `${st.n}（${st.wx}）落${QZ.ZHI[st.zhi]}宫，既未守冲大限${QZ.ZHI[daxian.zhi]}宫，对限主${limitLord.n}（${limitLord.wx}）亦非直接恩难，属于背景星曜。`
        });
        usedIds[st.id] = true;
      }
    });
    // 兜底补满 2 个干扰星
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
        hint: `${st.n}今年对限主${limitLord.n}的主干引动力度次于核心星曜，请聚焦与大限${QZ.ZHI[daxian.zhi]}宫同宫、对冲或直生直克限主的星。`
      });
      usedIds[st.id] = true;
    });

    var spectrum = buildSpectrum(daxian, xiaoxian, limitLord, keyActors, hasTongguan, polarity);

    return {
      year: year,
      age: Math.floor(age),
      daxian: daxian,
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

  // Phase 2：静默扫描过去 10 年，锁定信号最清晰的 1～2 个目标年份（间隔 >= 2 年）
  function scanPastTenYears(chart, currentYear) {
    currentYear = currentYear || 2026;
    var endY = currentYear - 1;
    var startY = Math.max(chart.input.y + 1, currentYear - 10);
    var all = [];
    for (var y = startY; y <= endY; y++) {
      all.push(analyzeYear(chart, y));
    }
    var ranked = all.slice().sort(function (a, b) {
      // 优先选择有明确核心作用星（keyActors >= 1）且主干权重最高的年份
      var ca = a.keyActors.length > 0 ? 1 : 0;
      var cb = b.keyActors.length > 0 ? 1 : 0;
      if (cb !== ca) return cb - ca;
      return b.score - a.score;
    });

    var targets = [];
    for (var i = 0; i < ranked.length && targets.length < 2; i++) {
      var cand = ranked[i];
      if (targets.every(function (t) { return Math.abs(t.year - cand.year) >= 2; })) {
        targets.push(cand);
      }
    }
    if (!targets.length && ranked.length) targets.push(ranked[0]);
    targets.sort(function (a, b) { return a.year - b.year; });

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

  var SIGNAL_THRESHOLD = 2.6; // 低于此值则诚实摊手，严禁强行编造解释

  function houseZhisForDomain(chart, domain) {
    var zhis = [];
    domain.houses.forEach(function (hn) {
      if (hn === '身宫') { if (zhis.indexOf(chart.shen.zhi) < 0) zhis.push(chart.shen.zhi); return; }
      var h = chart.houses.find(function (x) { return x.n === hn; });
      if (h && zhis.indexOf(h.zhi) < 0) zhis.push(h.zhi);
    });
    return zhis;
  }

  // 评估某年对指定领域的核心结构信号与可指认诱因清单
  function evalDomainYear(chart, year, domainKey) {
    var domain = DOMAINS[domainKey] || DOMAINS.career;
    var base = analyzeYear(chart, year);
    var domainZhis = houseZhisForDomain(chart, domain);
    var primaryZhi = domainZhis[0];
    var primaryGong = chart.gongs[primaryZhi];
    var primaryLord = chart.byId[primaryGong.lord];

    var triggers = [];
    var score = 0;

    // 1. 大限 / 小限是否直接落入或对冲该领域核心宫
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
      if (xa && xa.code === 'shou') {
        var xw = Math.round(1.4 * mult * 10) / 10;
        score += xw;
      }
    });

    // 2. 流年慢星/四余（土、火、木、罗、计、孛、气）是否守/冲该领域宫位或宫主星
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

        // 优先记录：流年星守/冲领域宫位，或守/冲领域宫主星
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

    // 若低信号，帮用户看一眼当年其他哪个领域的结构信号相对更强（绝不强扯当前领域）
    var strongerAlt = null;
    if (lowSignal) {
      var bestK = null, bestS = score + 1.0;
      Object.keys(DOMAINS).forEach(function (dk) {
        if (dk === domainKey) return;
        var dzs = houseZhisForDomain(chart, DOMAINS[dk]);
        var s2 = 0;
        if (dzs.indexOf(base.daxian.zhi) >= 0) s2 += 2.6;
        if (dzs.indexOf(base.xiaoxian.zhi) >= 0) s2 += 1.4;
        base.transits.list.forEach(function (tr) {
          if (dzs.some(function (z) { var a = palaceAspect(tr.mainZhi, z); return a && (a.code === 'shou' || a.code === 'chong'); })) {
            s2 += 1.5;
          }
        });
        if (s2 > bestS) { bestS = s2; bestK = dk; }
      });
      if (bestK) strongerAlt = DOMAINS[bestK].name;
    }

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
      honestMessage: lowSignal
        ? `按当前核心理法骨架（洞微大限 + 主宫宫主 + 流年主星守冲，已锁定边缘神煞），${year} 年在「${domain.name}」领域的结构信号较弱（得分 ${score.toFixed(1)} < 阈值 ${SIGNAL_THRESHOLD}）。可能诱因源自其他关联宫位${strongerAlt ? `（例如同期「${strongerAlt}」宫位信号相对更活跃）` : ''}，或该事件处于当前命理模型的分辨率之外。`
        : ''
    };
  }

  // 反附会核心：为指定年份与用户指认的诱因检索 1～2 个真实「对照组年份」
  function findControlYears(chart, targetYear, domainKey, trigger, currentYear) {
    currentYear = currentYear || 2026;
    var startY = Math.max(chart.input.y + 1, currentYear - 14);
    var endY = currentYear - 1;
    var targetEval = evalDomainYear(chart, targetYear, domainKey);
    var targetBase = targetEval.base;

    var candidates = [];
    for (var y = startY; y <= endY; y++) {
      if (y === targetYear) continue;
      // 若为慢星，跳过同一次过宫的紧邻年份（土星约 2.5 年一宫跳过 ±2 年，木/罗/计跳过 ±1 年）
      var gapSkip = trigger && trigger.starId === 'tu' ? 2 : (trigger && (trigger.starId === 'mu' || trigger.starId === 'luo' || trigger.starId === 'ji') ? 1 : 0);
      if (gapSkip && Math.abs(y - targetYear) <= gapSkip) continue;

      var yTrans = sampleAnnualTransits(y, chart.luoji);
      var yBase = analyzeYear(chart, y);
      var matchReason = null;
      var matchQuality = 0;

      if (trigger && (trigger.kind === 'transit_palace' || trigger.kind === 'transit_lord')) {
        var tr = yTrans.byId[trigger.starId];
        var asp = tr ? palaceAspect(tr.mainZhi, trigger.targetZhi) : null;
        // 情况 A：同一颗流年星再次守/冲/拱同一目标宫或宫主（如火星每2年、木土三方四正）
        if (asp && (asp.code === 'shou' || asp.code === 'chong')) {
          matchQuality = asp.code === trigger.aspectCode ? 3.0 : 2.4;
          matchReason = `流年${tr.star.n}同样${asp.name}该${trigger.kind === 'transit_lord' ? '宫主' : '宫位'}（落${QZ.ZHI[tr.mainZhi]}宫）`;
        } else if (asp && asp.code === 'sanhe') {
          matchQuality = 1.6;
          matchReason = `流年${tr.star.n}三合拱照同一位置（落${QZ.ZHI[tr.mainZhi]}宫）`;
        } else {
          // 情况 B：同五行另一颗流年主星（如火星与罗睺同属火、土星与计都同属土）守/冲同一位置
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
        // 若用户指认的是「大限行经某宫」，找同一大限内的其他年份，对比流年引动与恩星差异
        if (yBase.daxian.zhi === targetBase.daxian.zhi && Math.abs(y - targetYear) >= 2) {
          matchQuality = 2.5;
          matchReason = `同处于${yBase.daxian.house}（${QZ.ZHI[yBase.daxian.zhi]}宫）洞微大限之内`;
        }
      }

      if (!matchReason) continue;

      // 优先选择「行限宫/恩星救应与目标年存在本质差异」的对照组年份，最具教学启发性
      var yDomEval = evalDomainYear(chart, y, domainKey);
      var diffScore = 0;
      var diffs = [];
      if (yBase.daxian.zhi !== targetBase.daxian.zhi) {
        diffScore += 2.0;
        diffs.push(`洞微大限不同：${targetYear}年在${targetBase.daxian.house}（限主${targetBase.limitLord.n}），${y}年在${yBase.daxian.house}（限主${yBase.limitLord.n}）`);
      } else {
        diffs.push(`同处${yBase.daxian.house}大限，但流年小限不同（${targetYear}年${targetBase.xiaoxian.house} vs ${y}年${yBase.xiaoxian.house}）`);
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

    candidates.sort(function (a, b) {
      return (b.matchQuality + b.diffScore) - (a.matchQuality + a.diffScore);
    });

    // 选出最多 2 个不相邻的对照组年份
    var controls = [];
    for (var k = 0; k < candidates.length && controls.length < 2; k++) {
      var c = candidates[k];
      if (controls.every(function (x) { return Math.abs(x.year - c.year) >= 2; })) {
        controls.push(c);
      }
    }

    var primaryCtrl = controls[0];
    var question = primaryCtrl
      ? `在 ${primaryCtrl.year} 年（${primaryCtrl.age}岁），你的盘上同样出现了「${primaryCtrl.matchReason}」。那一年在「${targetEval.domain.name}」上也发生了同样的事吗？如果没有，请对比这两年的【行限主 / 恩星救应】有何本质差异。`
      : `近十余年中该流年配置重复较少（属罕见慢星周期），建议重点核查当年【洞微大限限主】与【原局恩星救应】是否构成完整因果链，切勿仅凭单一流年星下断语。`;

    return {
      targetYear: targetYear,
      trigger: trigger,
      controls: controls,
      question: question
    };
  }

  // 内置示例生辰（供无须立即输入隐私的用户体验 Phase 2 / 3）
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
    analyzeYear: analyzeYear,
    scanPastTenYears: scanPastTenYears,
    evalDomainYear: evalDomainYear,
    findControlYears: findControlYears
  };

  if (isNode) module.exports = api;
  else root.QZ_NATAL = api;
})(this);
