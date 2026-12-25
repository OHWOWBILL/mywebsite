// 七政四余自检：node scripts/qizheng/check.js
// 对照值取自独立来源，不拿程序结果对自己：
//   角宿距星角宿一（Spica）回归黄经：J2000 203°50′，2026 年约 204°12′（年差 50.3″）；
//   J2000.0 月亮平升交点 125.04°、平近地点 83.35°（Meeus《天文算法》47 章），平远地点即 263.35°；
//   2000-03-20 07:35 UT 春分，太阳回归黄经 0°，应入戌宫降娄；
//   紫气历元：今人通行 1957-04-09、1985-04-10、2013-04-10 在戌宫初度（28 年一周）；
//   1990-05-17 10:30 北京：月孛在氐六度（另一家七政排盘 ChroniQ 的公开样例，同用平远地点）。
const fs = require('fs');
const path = require('path');
const QZ = require('../../static/qizheng/qizheng.js');
const ENG = require('../../static/qizheng/qz-engine.js');
const LEX = require('../../static/qizheng/qz-lexicon.js');
const PERSP = require('../../static/qizheng/qz-perspective.js');
const XI = require('../../static/qizheng/qz-xiang.js');
let bad = 0, ok = 0;
const eq = (a, b, what) => { if (JSON.stringify(a) !== JSON.stringify(b)) { bad++; console.log('✗', what, '得', JSON.stringify(a), '应', JSON.stringify(b)); } else { ok++; console.log('✓', what); } };
const near = (a, b, tol, what) => { const d = Math.abs(((a - b + 540) % 360) - 180); if (d > tol) { bad++; console.log('✗', what, '得', a.toFixed(3), '应', b, '差', d.toFixed(3)); } else { ok++; console.log('✓', what, a.toFixed(3)); } };
const check = (cond, what, detail) => { if (!cond) { bad++; console.log('✗', what + (detail ? ' ' + detail : '')); } else { ok++; console.log('✓', what + (detail ? ' ' + detail : '')); } };
const J2000 = Date.UTC(2000, 0, 1, 12);

const S = QZ.xiuStarts(J2000);
near(S[0], 203.84, 0.02, '角宿距星 J2000');
near(QZ.xiuStarts(Date.UTC(2026, 0, 1))[0], 204.20, 0.03, '角宿距星 2026');
const w = S.map((s, i) => ((S[(i + 1) % 28] - s) % 360 + 360) % 360);
near(w.reduce((a, b) => a + b, 0), 0, 1e-6, '二十八宿宽合一周天（模 360）');
eq(w.every(x => x > 0.5 && x < 32), true, '各宿宽在半度至三十二度之间');
eq(QZ.XIU.map(x => x.full).join(''), '角木蛟亢金龙氐土貉房日兔心月狐尾火虎箕水豹斗木獬牛金牛女土蝠虚日鼠危月燕室火猪壁水貐奎木狼娄金狗胃土雉昴日鸡毕月乌觜火猴参水猿井木犴鬼金羊柳土獐星日马张月鹿翼火蛇轸水蚓', '二十八宿全名');

const L = QZ.lonsAt(J2000, {});
near(L.luo, 125.04, 0.05, '罗睺（升交点）J2000');
near(L.ji, 305.04, 0.05, '计都（降交点）J2000');
near(L.bo, 263.35, 0.3, '月孛（平远地点）J2000');
near(QZ.ziqiLon(Date.UTC(1985, 3, 9, 16)), 0, 1e-6, '紫气 1985-04-10 戌宫初度');
near(QZ.ziqiLon(Date.UTC(2013, 3, 9, 16)), 0, 0.05, '紫气 2013-04-10 回到戌宫初度');
near(QZ.ziqiLon(Date.UTC(1957, 3, 8, 16)), 0, 0.05, '紫气 1957-04-09 戌宫初度');
const Lm = QZ.lonsAt(J2000, { luoji: 'ming' });
near(Lm.luo, 305.04, 0.05, '罗计互换：罗睺取降交点');

const eqx = QZ.chartAt(Date.UTC(2000, 2, 20, 7, 35), { lat: 30, lon: 120 });
near(eqx.byId.ri.lon, 0, 0.02, '春分太阳黄经');
eq(QZ.gongOf(0.5).zhi, 10, '白羊初度入戌宫');
eq(QZ.gongOf(359.5).zhi, 11, '双鱼末度入亥宫');
eq(QZ.gongOf(270.5).zhi, 1, '摩羯初度入丑宫');

const C = QZ.chart({ y: 1990, mo: 5, d: 17, h: 10, mi: 30, tz: 8, lat: 39.9, lon: 116.4 });
eq([C.byId.bo.xiu, Math.floor(C.byId.bo.xdeg)], [2, 6], '1990-05-17 北京 月孛氐六度');
eq(C.houses.slice(0, 3).map(h => h.zhi), [C.ming.zhi, (C.ming.zhi + 11) % 12, (C.ming.zhi + 10) % 12], '十二宫自命宫逆布');
eq(C.shen.zhi, C.byId.yue.zhi, '身宫即太阴之宫');
eq(QZ.LORD[C.ming.zhi], C.mingZhu, '命主为命宫宫主');
eq(C.byId.luo.retro && C.byId.ji.retro && !C.byId.qi.retro && !C.byId.bo.retro, true, '罗计逆行，气孛顺行');
eq(C.byId.tu.yuan, true, '土星在丑宫入垣');

// =========================================================
// 二、QZ_ENGINE 古典神煞（《星平会海》原典逐条核验）+ 立春分界 + 本命/流年严分
// =========================================================
const luxunTable = Array.from({ length: 10 }, (_, g) => ENG.yearShensha(g, 0, true).luxunZhi);
eq(luxunTable, [2, 3, 5, 6, 5, 6, 8, 9, 11, 0], '《066 论官禄》十干禄勋（甲寅/丙戊巳/癸子）');
eq([ENG.yearShensha(0, 0, true).luxunZhi, ENG.yearShensha(2, 0, true).luxunZhi, ENG.yearShensha(4, 0, true).luxunZhi, ENG.yearShensha(9, 0, true).luxunZhi],
  [2, 5, 5, 0], '禄勋关键干核验：甲寅(2)、丙巳(5)、戊巳(5)、癸子(0)');

const kemingTable = Array.from({ length: 10 }, (_, g) => ENG.yearShensha(g, 0, true).kemingStarId);
eq(kemingTable, ['mu', 'mu', 'huo', 'huo', 'tu', 'tu', 'jin', 'jin', 'shui', 'shui'], '《066 论科名星》十干科名星');

const guirenDayNightPairs = Array.from({ length: 10 }, (_, g) => {
  const d = ENG.yearShensha(g, 0, true);
  const n = ENG.yearShensha(g, 0, false);
  return [d.guirenZhi, n.guirenZhi];
});
eq(guirenDayNightPairs, [[1, 7], [0, 8], [11, 9], [11, 9], [1, 7], [0, 8], [1, 7], [6, 2], [3, 5], [3, 5]], '《007/066》十干昼天乙/夜玉堂全表');
const jiaDay = ENG.yearShensha(0, 0, true), jiaNight = ENG.yearShensha(0, 0, false);
const xinDay = ENG.yearShensha(7, 0, true), xinNight = ENG.yearShensha(7, 0, false);
check(
  jiaDay.guirenZhi === 1 && jiaDay.guirenType === 'tianyi' && jiaDay.guirenTitle === '天乙贵人' &&
  jiaNight.guirenZhi === 7 && jiaNight.guirenType === 'yutang' && jiaNight.guirenTitle === '玉堂贵人' &&
  xinDay.guirenZhi === 6 && xinDay.guirenTitle === '天乙贵人' &&
  xinNight.guirenZhi === 2 && xinNight.guirenTitle === '玉堂贵人',
  '《007/066/039》昼天乙夜玉堂：甲丑未、辛午寅与昼夜称谓严分'
);

const wuZi = ENG.yearShensha(4, 0, true); // 戊子：子驾(0)辰殿(4)
const jiaXu = ENG.yearShensha(0, 10, true); // 甲戌：戌驾(10)戌殿(10)
const bingWu = ENG.yearShensha(2, 6, true); // 丙午：午驾(6)申殿(8)
eq([wuZi.suijiaZhi, wuZi.suidianZhi, jiaXu.suijiaZhi, jiaXu.suidianZhi, bingWu.suijiaZhi, bingWu.suidianZhi],
  [0, 4, 10, 10, 6, 8], '《039/066》岁驾（年支本宫）与岁殿（从驾起甲顺数）');

eq([wuZi.hongluanZhi, wuZi.tianxiZhi, wuZi.yimaZhi, ENG.yearShensha(0, 5, true).yimaZhi],
  [3, 9, 2, 11], '《066》红鸾天喜（子年卯鸾酉喜）与驿马（申子辰寅、巳酉丑亥）');

// 立春分界测试：1994-01-15（癸酉） vs 1994-08-18（甲戌）
const cPreLichun = QZ.chart({ y: 1994, mo: 1, d: 15, h: 12, mi: 0, tz: 8, lat: 39.9, lon: 116.4, luoji: 'qing' });
const cPostLichun = QZ.chart(ENG.SAMPLE_PROFILES[0]); // 1994-08-18 14:20 北京（昼生）
const cNight1994 = QZ.chart({ y: 1994, mo: 8, d: 18, h: 22, mi: 30, tz: 8, lat: 39.9, lon: 116.4, luoji: 'qing' });
const gzPre = ENG.natalYearGanZhi(cPreLichun);
const gzPost = ENG.natalYearGanZhi(cPostLichun);
eq([gzPre.name, gzPost.name], ['癸酉', '甲戌'], '立春分界精确判定：1994-01-15 癸酉 vs 1994-08-18 甲戌');

// 本命神煞 vs 流年神煞严格分离（永不混标）
const natalSSDay = ENG.buildNatalShensha(cPostLichun);
const natalSSNight = ENG.buildNatalShensha(cNight1994);
const annualSS2026 = ENG.buildAnnualShensha(cPostLichun, 2026);
check(
  natalSSDay.scope === 'natal' && annualSS2026.scope === 'annual' &&
  natalSSDay.ganZhi === '甲戌' && annualSS2026.ganZhi === '丙午' &&
  natalSSDay.luxun.label === '本命禄勋' && annualSS2026.luxun.label === '流年禄勋' &&
  natalSSDay.suijia.label === '本命岁驾' && annualSS2026.suijia.label === '流年岁驾' &&
  natalSSDay.keming.label === '本命科名' && annualSS2026.keming.label === '流年科名' &&
  natalSSDay.guiren.label === '本命天乙贵人' && natalSSNight.guiren.label === '本命玉堂贵人' &&
  natalSSDay.luxun.zhi !== annualSS2026.luxun.zhi && natalSSDay.suijia.zhi !== annualSS2026.suijia.zhi &&
  [natalSSDay.luxun, natalSSDay.keming, natalSSDay.suijia, natalSSDay.guiren, natalSSDay.hongluan, natalSSDay.tianxi, natalSSDay.yima].every(x => x.scope === 'natal' && x.text.startsWith('本命')) &&
  [annualSS2026.luxun, annualSS2026.keming, annualSS2026.suijia, annualSS2026.hongluan, annualSS2026.tianxi, annualSS2026.yima].every(x => x.scope === 'annual' && x.text.startsWith('流年')),
  '本命神煞与流年神煞严格分离（本命禄勋/岁驾 vs 流年禄勋/岁驾，昼天乙 vs 夜玉堂）'
);

// =========================================================
// 三、QZ_ENGINE 六大专题独立双轨演算（不跨轨抵消）、男女切轨、昼夜权重、六亲雷达与对照组
// =========================================================
const ALL_TOPICS = ['overview', 'qi', 'cai', 'zi', 'lu', 'liuqin'];
const cA = cPostLichun;
const cB = QZ.chart(ENG.SAMPLE_PROFILES[1]); // 1990-05-17 10:30 上海

const perspByTopic = {};
ALL_TOPICS.forEach(tk => {
  perspByTopic[tk] = ENG.evalTopicPerspective(cA, 2023, tk, { male: true, currentYear: 2026 });
});
check(
  ALL_TOPICS.every(tk => {
    const p = perspByTopic[tk];
    return p && p.topicKey === tk && p.palaceTrack && p.starTrack &&
      Array.isArray(p.months) && p.months.length === 12 &&
      p.natalShensha && p.natalShensha.scope === 'natal' &&
      p.annualShensha && p.annualShensha.scope === 'annual' &&
      p.wheelOverlay && Array.isArray(p.wheelOverlay.palaces) && Array.isArray(p.wheelOverlay.natalStars);
  }) &&
  perspByTopic.cai.palaceTrack.subPalaceTrack &&
  perspByTopic.cai.palaceTrack.subPalaceTrack.house === '田宅' &&
  perspByTopic.cai.months.every(m => m.subPalace && ['flow_stock_sync', 'flow_stock_split', 'single_or_quiet'].includes(m.subPalace.flowStockMode)) &&
  perspByTopic.cai.months.some(m => m.subPalace.flowStockMode === 'flow_stock_sync') &&
  perspByTopic.cai.months.some(m => m.subPalace.flowStockMode === 'flow_stock_split'),
  'evalTopicPerspective 全六大专题（含财专题田宅辅宫流存态）完整产出'
);

// 男女切轨（妻专题）
const qiMale = ENG.evalTopicPerspective(cA, 2023, 'qi', { male: true });
const qiFemale = ENG.evalTopicPerspective(cA, 2023, 'qi', { male: false });
eq(qiMale.starTrack.stars.map(s => s.id), ['yue', 'jin'], '妻专题男命星轨为太阴/金星（yue/jin）');
eq(qiFemale.starTrack.stars.map(s => s.id), ['ri', 'huo'], '妻专题女命星轨为太阳/火星（ri/huo）');
check(
  qiMale.palaceTrack.house === '夫妻' && qiFemale.palaceTrack.house === '夫妻' &&
  qiMale.palaceTrack.roleLabel.includes('妻主') && qiFemale.palaceTrack.roleLabel.includes('夫主'),
  '妻专题男女同参夫妻宫轨且角色称谓按男女切换（妻主 vs 夫主）'
);

// 昼夜得时权重（dayNightWeight + 昼/夜盘对比）
check(
  ENG.dayNightWeight('ri', true).factor === 1.2 && ENG.dayNightWeight('ri', false).factor === 0.85 &&
  ENG.dayNightWeight('mu', true).factor === 1.2 && ENG.dayNightWeight('tu', true).factor === 1.2 &&
  ENG.dayNightWeight('yue', false).factor === 1.2 && ENG.dayNightWeight('yue', true).factor === 0.85 &&
  ENG.dayNightWeight('huo', false).factor === 1.2 && ENG.dayNightWeight('jin', false).factor === 1.2 &&
  ENG.dayNightWeight('shui', true).factor === 1.0 && ENG.dayNightWeight('shui', false).factor === 1.0,
  'dayNightWeight 严格符合《分昼夜》（昼曜1.2/0.85、夜曜0.85/1.2、水星1.0）'
);
const ovDay = ENG.evalTopicPerspective(cA, 2023, 'overview', { male: true });
const ovNight = ENG.evalTopicPerspective(cNight1994, 2023, 'overview', { male: true });
const luDay = ENG.evalTopicPerspective(cA, 2023, 'lu', { male: true });
const luNight = ENG.evalTopicPerspective(cNight1994, 2023, 'lu', { male: true });
check(
  cA.day === true && cNight1994.day === false &&
  JSON.stringify(ovDay.starTrack.stars.map(s => s.id)) === JSON.stringify(['ri', 'mu']) &&
  JSON.stringify(ovNight.starTrack.stars.map(s => s.id)) === JSON.stringify(['yue', 'huo']) &&
  luDay.starTrack.stars[0].dayNight.factor === 1.2 && luNight.starTrack.stars[0].dayNight.factor === 0.85,
  '昼夜生人驱动总览主曜切轨与官禄太阳得时/失时加权'
);

// 真实 dual_split 双轨分歧月（宫轨与星轨相反极性，绝不跨轨抵消！）
const qiB2020 = ENG.evalTopicPerspective(cB, 2020, 'qi', { male: true });
const splitMo = qiB2020.months[3]; // 2020 年 4 月
check(
  splitMo.resonance === 'dual_split' && splitMo.resonanceLabel === '双轨分歧' &&
  splitMo.palace.activityScore >= 1.5 && splitMo.star.activityScore >= 1.5 &&
  splitMo.palace.quality === 'tongguan' && splitMo.palace.tongguan && splitMo.palace.tongguan.active &&
  splitMo.star.quality === 'hard_press' && splitMo.star.pressureScore > splitMo.star.supportScore &&
  splitMo.palace.targetStarId !== splitMo.star.targetStarId,
  '真实 dual_split 双轨分歧月：宫轨通关与星轨硬压并行输出、绝不跨轨抵消',
  `(示例乙2020年4月 宫轨${splitMo.palace.targetStarName}:${splitMo.palace.quality}/${splitMo.palace.activityScore} vs 星轨${splitMo.star.targetStarName}:${splitMo.star.quality}/${splitMo.star.activityScore})`
);

// 六亲四维雷达（liuqin）
const lq = perspByTopic.liuqin;
eq(lq.relatives.map(r => r.id), ['parents', 'siblings', 'spouse', 'children'], '六亲雷达包含 4 组完整维度（parents/siblings/spouse/children）');
const parentsRel = lq.relatives[0];
check(
  parentsRel.schoolNote.includes('果老十二宫') &&
  parentsRel.schoolNote.includes('日为父、月为母') &&
  parentsRel.schoolNote.includes('田宅') &&
  parentsRel.schoolNote.includes('相貌'),
  '六亲父母维 schoolNote 完整注明果老十二宫、日父月母及田宅/相貌流派口径'
);
check(
  lq.activeRelatives.length + lq.quietRelatives.length === 4 &&
  lq.activeRelatives.length >= 1 && lq.quietRelatives.length >= 1 &&
  lq.activeRelatives.every(r => r.isActive === true && r.peakScore >= 2.2) &&
  lq.quietRelatives.every(r => r.isActive === false && r.peakScore < 2.2) &&
  lq.relatives.every(r => r.wheelOverlay && r.wheelOverlay.month >= 1 && r.wheelOverlay.month <= 12 &&
    Array.isArray(r.wheelOverlay.palaces) && r.wheelOverlay.palaces.length >= 1 &&
    Array.isArray(r.wheelOverlay.natalStars) && r.wheelOverlay.natalStars.length >= 1 &&
    Array.isArray(r.wheelOverlay.transits) && Array.isArray(r.wheelOverlay.arcs)),
  '六亲雷达活跃/平缓分组严格按阈值切分且每组携带完整 wheelOverlay',
  `(活跃 ${lq.activeRelatives.length} / 平缓 ${lq.quietRelatives.length})`
);
const lqMatrix = [
  ['示例甲', cA, 2020], ['示例甲', cA, 2023], ['示例甲', cA, 2026],
  ['示例乙', cB, 2020], ['示例乙', cB, 2023], ['示例乙', cB, 2026]
].map(([label, ch, yr]) => {
  const res = ENG.evalTopicPerspective(ch, yr, 'liuqin', { male: true });
  const descSorted = arr => arr.every((x, i) => i === 0 || arr[i - 1].peakScore >= x.peakScore);
  return {
    label: `${label}${yr}(${res.activeRelatives.length}/${res.quietRelatives.length})`,
    ok: res.activeRelatives.length >= 1 && res.activeRelatives.length <= 3 &&
      res.quietRelatives.length >= 1 && res.quietRelatives.length <= 3 &&
      res.activeRelatives.length + res.quietRelatives.length === 4 &&
      descSorted(res.activeRelatives) && descSorted(res.quietRelatives)
  };
});
const lqCalmB2019 = ENG.evalTopicPerspective(cB, 2019, 'liuqin', { male: true });
check(
  lqMatrix.every(x => x.ok) && lqCalmB2019.activeRelatives.length === 0 && lqCalmB2019.quietRelatives.length === 4 && lqCalmB2019.lowSignal === true,
  '六亲四维雷达排除例行太阳公转噪声：示例甲/乙 2020/2023/2026 均自然分流（1–3 活跃 + 1–3 平缓），极平缓年诚实全折',
  `(${lqMatrix.map(x => x.label).join(' · ')}; 示例乙2019:0/4)`
);

// findTopicControlYears（过去对照 + 未来借历史对照 + 诚实低信号/罕见周期处理）
const ctrlPast = ENG.findTopicControlYears(cA, 2023, 'lu', { male: true, currentYear: 2026 });
const ctrlFuture = ENG.findTopicControlYears(cA, 2027, 'lu', { male: true, currentYear: 2026 });
const ctrlRare = ENG.findTopicControlYears(cA, 2018, 'cai', { male: true, currentYear: 2026 });
check(
  ctrlPast.isForward === false && ctrlPast.topicKey === 'lu' && ctrlPast.controls.length >= 1 &&
  ctrlPast.controls.every(c => Math.abs(c.year - 2023) > 2 && c.monthly && c.monthly.months.length === 12),
  'findTopicControlYears 过去年份检索真实同类对照组',
  `(${ctrlPast.controls.map(c => c.year + '年').join('、')})`
);
check(
  ctrlFuture.isForward === true && ctrlFuture.controls.length >= 1 &&
  ctrlFuture.controls.every(c => c.year < 2026) && ctrlFuture.question.includes('封存'),
  'findTopicControlYears 未来年份借历史相似年作对照并引导事前封存',
  `(${ctrlFuture.controls.map(c => c.year + '年').join('、')})`
);
check(
  typeof ctrlRare.lowSignal === 'boolean' && ctrlRare.controls.length === 0 &&
  ctrlRare.question.includes('罕见') && ctrlRare.question.includes('切勿'),
  'findTopicControlYears 罕见/低信号周期诚实提示不硬凑对照'
);

// =========================================================
// 四、QZ_LEXICON 三层抽象原语词表、全矩阵审计、低信号硬上限与白/黑名单核验
// =========================================================
const lexAudit = LEX.auditAllLexicon();
check(lexAudit.ok === true && lexAudit.total >= 60 && lexAudit.issues.length === 0,
  'QZ_LEXICON.auditAllLexicon 全量静态词表审计通过', `(${lexAudit.total} 条，0 违规)`);

eq(LEX.auditPrimitiveText('本命天乙贵人落午宫').ok, true, '白名单豁免：本命天乙贵人落午宫 → ok:true');
eq(LEX.auditPrimitiveText('玉堂贵人', { isGujiQuote: false }).ok, true, '白名单豁免：玉堂贵人（非古籍引文模式）→ ok:true');
eq(LEX.auditPrimitiveText('贵人相助，打破僵局', { isGujiQuote: true }).ok, true, '古籍原句豁免：isGujiQuote:true → ok:true');
eq(LEX.auditPrimitiveText('贵人相助打破僵局').ok, false, '黑名单拦截：贵人相助打破僵局 → ok:false');
eq(LEX.auditPrimitiveText('契约拉锯职场晋升').ok, false, '黑名单拦截：契约拉锯职场晋升 → ok:false');

// 全矩阵动态合成校验：6 专题 × 男女 × 12 月 = 144 组
let matrixTotal = 0, matrixBadChips = 0, matrixQuotaBad = 0, matrixLowCount = 0, matrixActiveCount = 0;
let sampleActiveRes = null, sampleLowRes = null;
for (const tk of ALL_TOPICS) {
  for (const male of [true, false]) {
    const p = ENG.evalTopicPerspective(cA, 2023, tk, { male, currentYear: 2026 });
    for (const mp of p.months) {
      matrixTotal++;
      const res = LEX.synthesizePrimitives({
        chart: cA, year: 2023, month: mp.month, topicKey: tk,
        relativeKey: tk === 'liuqin' ? p.leadRelativeId : undefined,
        palaceTrack: p.palaceTrack, starTrack: p.starTrack, monthPair: mp,
        resonance: mp.resonance, natalShensha: p.natalShensha, annualShensha: p.annualShensha,
        isDay: cA.day, male, yongZhi: p.palaceTrack.yongZhi, tiZhi: p.palaceTrack.tiZhi,
        daxian: p.daxian, xiaoxian: p.xiaoxian
      });
      for (const ch of res.chips) {
        const ca = LEX.auditChip(ch);
        if (!ca.ok || !ch.gist) matrixBadChips++;
      }
      if (res.lowSignal) {
        matrixLowCount++;
        if (!sampleLowRes) sampleLowRes = res;
        if (res.chips.length < 2 || res.chips.length > 3 || !res.chips.every(c => c.tier === 3) || !res.lowSignalNote) {
          matrixQuotaBad++;
        }
      } else {
        matrixActiveCount++;
        if (!sampleActiveRes) sampleActiveRes = res;
        const layers = new Set(res.chips.map(c => c.layer));
        if (res.chips.length < 6 || res.chips.length > 10 || layers.size < 3) {
          matrixQuotaBad++;
        }
      }
    }
  }
}
check(
  matrixTotal === 144 && matrixBadChips === 0 && matrixQuotaBad === 0 && matrixActiveCount > 0 && matrixLowCount > 0,
  'QZ_LEXICON 动态全矩阵（6 专题 × 男女 × 12 月 = 144 组）auditChip 零违规与高低信号配额严守',
  `(活跃 ${matrixActiveCount} 组 · 低信号 ${matrixLowCount} 组 · 0 违规)`
);

// 显式静默低信号月硬上限断言（绝不凑满 6 枚）
const explicitQuiet = LEX.synthesizePrimitives({
  chart: cA, year: 2023, month: 1, topicKey: 'qi',
  palaceTrack: qiMale.palaceTrack, starTrack: qiMale.starTrack,
  monthPair: {
    month: 1, resonance: 'quiet',
    palace: { activityScore: 0.2, supportScore: 0, pressureScore: 0, quality: 'calm', events: [] },
    star: { activityScore: 0.1, supportScore: 0, pressureScore: 0, quality: 'calm', events: [] }
  },
  resonance: 'quiet', isDay: cA.day, male: true,
  yongZhi: qiMale.palaceTrack.yongZhi, tiZhi: qiMale.palaceTrack.tiZhi
});
check(
  explicitQuiet.lowSignal === true &&
  explicitQuiet.chips.length >= 2 && explicitQuiet.chips.length <= 3 &&
  explicitQuiet.chips.every(c => c.tier === 3 && LEX.auditChip(c).ok) &&
  explicitQuiet.lowSignalNote.length > 0,
  '低信号平缓月硬上限：仅输出 2–3 枚 Tier 3 基底原语（绝不凑满 6 枚）',
  `(${explicitQuiet.chips.length} 枚: ${explicitQuiet.chips.map(c => c.text).join('/')})`
);

// =========================================================
// 五、「理法」一格：说的话与引擎判的一致，点到哪条盘上就亮哪颗，页面上不露数、不露旧术语
// =========================================================
// 物象词表：二十五种生克各有一词，释义不空；词从这张表里取，不另写
const PAIRS = ['木', '火', '土', '金', '水'].flatMap(a => ['木', '火', '土', '金', '水'].map(b => [a, b]));
const words = PAIRS.map(([lord, wx]) => XI.word(lord, wx));
check(words.every((w, i) => w && w.text.length === 4 && w.gist && w.rel === { en: 'sheng', nan: 'ke', bi: 'tong', xie: 'xie', cai: 'hao' }[XI.role(PAIRS[i][0], PAIRS[i][1])]) && new Set(words.map(w => w.text)).size === 25, '五行两两相遇二十五词，各归各的生克，不重复');
check(['木火土', '火土金', '土金水', '金水木', '水木火'].every(k => XI.guan(k) && XI.guan(k).text.length === 4), '五条通关各有一词');

const OLD_WORDS = /双轨|宫轨|星轨|原语|拓扑|向量|介质|通量|张力|共振|体用|太极|高压|低信号|基线|峰值|得分/;
const rowsOf = html => html.replace(/ title="[^"]*"/g, '').replace(/<[^>]+>/g, '\n');
const wrong = { 说错生克: [], 没亮对星: [], 露数: [], 旧术语: [], 空话: [], 数不同: [], 一头一尾: [] };
let screens = 0;
[cA, cB].forEach((c, ci) => ALL_TOPICS.forEach(topic => [true, false].forEach(male => (topic === 'liuqin' ? PERSP.RELS : [null]).forEach(rel => {
  for (let month = 1; month <= 12; month++) {
    const r = PERSP.read(c, { year: 2023, topic, rel, month, male, now: 2026 }), tag = '甲乙'[ci] + topic + (rel || '') + (male ? '男' : '女') + month;
    const html = PERSP.html(r, { from: 2020, open: { rest: true, sha: true, cmp: month === 1 }, heavy: {} }), seen = rowsOf(html), txt = PERSP.text(r);
    screens++;
    [seen, txt].forEach(s => {
      if (/\d\.\d/.test(s)) wrong.露数.push(tag);
      if (OLD_WORDS.test(s)) wrong.旧术语.push(tag + OLD_WORDS.exec(s)[0]);
      if (/undefined|NaN|null|\[object|。。|，，|，。/.test(s)) wrong.空话.push(tag);
    });
    const p = ENG.evalTopicPerspective(c, 2023, topic, { male, currentYear: 2026 }), src = rel ? p.relatives.find(x => x.id === rel) : p, M = src.months[month - 1];
    const btn = new RegExp('data-mo="' + month + '"[^>]* title="([^"]*)"').exec(html)[1], want = ['palace', 'star'].map(k => ['activityScore', 'rawEn', 'rawNan'].map(f => (M[k][f] || 0).toFixed(1)));
    if (JSON.stringify(btn.match(/\d+\.\d/g)) !== JSON.stringify(want.flat())) wrong.数不同.push(tag);
    if (!r.main.length || (r.month !== r.peak && /全年最重/.test(seen))) wrong.一头一尾.push(tag);
    r.main.filter(x => x.main).forEach(x => {
      const tr = (x.highlightStars.find(s => s.startsWith('transit:')) || '').slice(8), na = (x.highlightStars.find(s => s.startsWith('natal:')) || '').slice(6), spec = PERSP.specOf(x, r);
      if (!spec.transits.some(s => s.id === tr) || !spec.natalStars.some(s => s.id === na) || !spec.arcs.length) wrong.没亮对星.push(tag + x.text);
      if (/tongguan/.test(x.id)) return;
      const ev = M[x.track].events.find(e => e.starId === tr && { en: 'en', nan: 'nan' }[e.cat] === (x.kind === 'dong' ? undefined : x.kind)), wx = ENG.enNanRole ? XI.role(QZ.STAR[na].wx, (ev && ev.starWx) || QZ.STAR[tr].wx) : '';
      if (!ev || (x.kind === 'en' && wx !== 'en') || (x.kind === 'nan' && wx !== 'nan' && (ev.starWx || QZ.STAR[tr].wx) !== '火')) wrong.说错生克.push(tag + x.text);
    });
  }
}))));
Object.keys(wrong).forEach(k => check(wrong[k].length === 0, `理法 ${screens} 屏：${{ 说错生克: '扶、克与引擎同，扶必是来生、克必是来克（火入宫按克看，照引擎）', 没亮对星: '每条生克，来的星、受碰的星、当中的线都亮', 露数: '数只在悬停里，不上屏', 旧术语: '没有旧术语', 空话: '没有空档、断句', 数不同: '十二月柱的动静、扶、克与引擎逐字相同', 一头一尾: '每月都有主词，只有最重的月说最重' }[k]}`, wrong[k].slice(0, 5).join(' ')));

// =========================================================
// 六、HTML <script> 加载依赖顺序与静态资源磁盘存在性校验
// =========================================================
const STATIC_DIR = path.join(__dirname, '..', '..', 'static');
const ENGINE_ORDER = ['/xingpan/xingpan.js', '/qizheng/qizheng.js', '/qizheng/qz-engine.js'];
const LENS_ORDER = ENGINE_ORDER.concat('/qizheng/qz-xiang.js', '/qizheng/qz-lexicon.js', '/qizheng/qz-perspective.js');
function auditHtmlAssets(relHtmlPath, order, sheet, extraOrderPairs) {
  const htmlPath = path.join(STATIC_DIR, relHtmlPath);
  const html = fs.readFileSync(htmlPath, 'utf8');
  const scripts = [...html.matchAll(/<script\b[^>]*\bsrc="([^"]+)"/g)].map(m => m[1].split('?')[0]);
  const styles = [
    ...[...html.matchAll(/<link\b[^>]*\brel="stylesheet"[^>]*\bhref="([^"]+)"/g)].map(m => m[1].split('?')[0]),
    ...[...html.matchAll(/<link\b[^>]*\bhref="([^"]+)"[^>]*\brel="stylesheet"/g)].map(m => m[1].split('?')[0])
  ];
  const indices = order.map(p => scripts.indexOf(p));
  const orderOk = indices.every(i => i >= 0) && indices.every((idx, k) => k === 0 || indices[k - 1] < idx);
  const extraOk = (extraOrderPairs || []).every(([a, b]) => {
    const ia = scripts.indexOf(a), ib = scripts.indexOf(b);
    return ia >= 0 && ib >= 0 && ia < ib;
  });
  check(orderOk && extraOk, `${relHtmlPath} <script> 严格按依赖顺序加载（${order.map(p => path.basename(p, '.js')).join('→')}）`);

  const targetAssets = [...new Set(scripts.concat(styles))].filter(u =>
    u.startsWith('/qizheng/') || u.startsWith('/yanli/') || u.startsWith('/xingpan/') || u.startsWith('/fabao/') || u.startsWith('/bazi/') || u.startsWith('/qimen/')
  );
  const missing = targetAssets.filter(u => !fs.existsSync(path.join(STATIC_DIR, u)));
  check(missing.length === 0 && targetAssets.includes(sheet),
    `${relHtmlPath} 所引用的本地脚本与样式文件全部存在于磁盘`,
    missing.length ? `(缺失: ${missing.join(', ')})` : `(${targetAssets.length} 件全齐)`);
}
auditHtmlAssets('qizheng/index.html', LENS_ORDER, '/qizheng/qz-perspective.css');
// 演理台用引擎和物象句库，理法那两份不必下载
auditHtmlAssets('yanli/index.html', ENGINE_ORDER.concat('/qizheng/qz-xiang.js'), '/yanli/yanli.css', [
  ['/qizheng/qz-engine.js', '/yanli/natal-engine.js'],
  ['/yanli/natal-engine.js', '/yanli/blind-probe.js'],
  ['/yanli/qizheng-logic.js', '/yanli/blind-probe.js'],
  ['/yanli/blind-probe.js', '/yanli/retrospect.js'],
  ['/yanli/blind-probe.js', '/yanli/sandbox.js']
]);

// —— 四柱按哪种时间：只听八字页那个真太阳时开关（网址 sun=1），没写按关算 ——
// 八字、合参、七政同用 bazi.js 起四柱；紫微自有一份真太阳时，两家逐例对时支：时辰交界、东八区以外、夏令时都有
global.self = global;
const BZ = require('../../static/bazi/bazi.js'), ZW = require('../../static/ziwei/ziwei.js');
const qzHtml = fs.readFileSync(path.join(STATIC_DIR, 'qizheng/index.html'), 'utf8');
check(/lon: view\.sun \? \+view\.lon : null/.test(qzHtml), '七政页：关着真太阳时，经度不传给八字引擎');
check(/view\.sun = q\.get\('d'\) \? q\.get\('sun'\) === '1'/.test(qzHtml), '七政页：网址没写 sun=1 按关算');
[
  // 时刻、时区、经度、夏令时，钟表时支，真太阳时时支
  ['1991-05-07T08:50', 9, 139.69, 0, '辰', '巳'], ['1991-05-07T08:36', 9, 139.69, 0, '辰', '辰'], ['1988-07-15T13:05', 8, 121.47, 1, '午', '午'],
  ['1990-08-08T00:20', 8, 116.4, 1, '子', '亥'], ['2001-07-04T13:02', -5, -74, 1, '午', '午'], ['1979-12-31T23:40', 0, -0.13, 0, '子', '子'],
  ['1995-01-01T00:10', 10, 151.21, 1, '子', '子'], ['2010-03-21T05:01', 5.5, 77.21, 0, '卯', '寅'], ['2000-02-29T17:00', 8, 87.62, 0, '酉', '未'],
  ['1966-11-03T18:50', 8, 121.56, 0, '酉', '戌'], ['1975-10-10T23:00', -3, -58.38, 0, '子', '亥'], ['1993-07-01T00:59', 1, 2.35, 1, '子', '子'],
  ['2024-07-10T03:01', -8, -118.24, 1, '丑', '丑'], ['1999-08-11T15:20', 12, 174.76, 0, '申', '未']
].forEach(([w, tz, lon, dst, off, on]) => {
  const [y, mo, d, h, mi] = w.split(/\D/).map(Number), z = l => ZW.ZHI[BZ.chart({ male: true, zi: 'next', y, mo, d, h, mi, tz, dst: !!dst, lon: l }).pillars[3].zhi];
  const std = new Date(y, mo - 1, d, h - dst, mi), zw = t => ZW.ZHI[ZW.timeIndexOf(t.getHours()) % 12];
  eq([z(null), zw(std), z(lon), zw(ZW.solarClock(std, lon, tz).date)], [off, off, on, on], `${w} 时支：钟表${off}、真太阳时${on}，八字与紫微两家相同`);
});

// —— 晚子时（23–24 点）日柱算哪天：七政、合参、命簿都听八字页那个开关（bazi.view.v1 的 zi），没设过按次日 ——
{
  const follow = /zi: (?:store\.get\('bazi\.view\.v1', \{\}\)\.zi === 'same' \? 'same' : 'next'|ziOf\(\)|cv\.zi)/;
  check(follow.test(qzHtml), '七政页：晚子时听八字页的开关');
  check(follow.test(fs.readFileSync(path.join(STATIC_DIR, 'hecan/index.html'), 'utf8')), '合参页：晚子时听八字页的开关');
  check(follow.test(fs.readFileSync(path.join(STATIC_DIR, 'tongcan/pan.js'), 'utf8')), '命簿：晚子时听八字页的开关');
  // 时刻、换日的日柱、当日的日柱；时柱两派相同（时干都接次日）；23 点以前、零点以后不受影响
  [['1984-12-28T23:20', '丁酉', '丙申'], ['2000-01-01T23:59', '己未', '戊午'], ['1984-12-28T22:59', '丙申', '丙申'], ['1984-12-29T00:10', '丁酉', '丁酉']].forEach(([w, next, same]) => {
    const [y, mo, d, h, mi] = w.split(/\D/).map(Number), go = zi => BZ.chart({ male: true, zi, y, mo, d, h, mi, tz: 8 }).pillars.map(p => p.name);
    const N = go('next'), S = go('same');
    eq([N[2], S[2], N[3] === S[3]], [next, same, true], `${w} 日柱：换日${next}、当日${same}`);
  });
}

console.log(`\n${ok} 过，${bad} 错`);
process.exit(bad ? 1 : 0);

