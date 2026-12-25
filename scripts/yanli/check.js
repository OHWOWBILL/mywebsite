// 观象演理台自检：node scripts/yanli/check.js
// 校验内容：
//   1. 二十八宿距星 J2000 赤经赤纬转黄经后，必须与 QZ.XIU[i].lon0 严格对齐（容差 <= 0.05°）；
//   2. 星官连线顶点下标全部有效、星等与坐标无非法值；
//   3. 《星曜缠度歌》28 宿 × 11 曜抽取覆盖率与原文完整性校验；
//   4. 实验一（通关/断通关）、实验二（真实留逆窗口与缠度）、实验三（2026 金水晨见夕伏与太阳高度）理法断言。
'use strict';

const QZ = require('../../static/qizheng/qizheng.js');
const XP = require('../../static/xingpan/xingpan.js');
const SKY = require('../../static/yanli/sky-data.js');
const CHANDU = require('../../static/yanli/chandu-data.js');
const LOGIC = require('../../static/yanli/qizheng-logic.js');
const NATAL = require('../../static/yanli/natal-engine.js');

let ok = 0, bad = 0;
function check(cond, msg, detail) {
  if (cond) { ok++; console.log('✓', msg + (detail ? ' ' + detail : '')); }
  else { bad++; console.log('✗', msg + (detail ? ' ' + detail : '')); }
}
function angDiff(a, b) { return Math.abs(((a - b + 540) % 360) - 180); }

// 1. 恒星表与二十八宿距星 J2000 黄经对齐校验
check(SKY.stars.length >= 600, '真实恒星表载入', `(${SKY.stars.length} 颗星)`);
check(SKY.mansions.length === 28, '二十八宿星官数量', `(${SKY.mansions.length} 宿)`);

let maxJuDiff = 0, worstMansion = '';
let badVertices = 0;
SKY.mansions.forEach((m, i) => {
  if (m.n !== QZ.XIU[i].n) badVertices++;
  m.lines.forEach(seg => seg.forEach(idx => {
    const st = SKY.stars[idx];
    if (!st || !isFinite(st[0]) || !isFinite(st[1]) || !isFinite(st[2])) badVertices++;
  }));
  const ju = SKY.stars[m.ju];
  const ecl = LOGIC.eqToEcl(ju[0], ju[1], LOGIC.EPS_J2000);
  const diff = angDiff(ecl.lon, QZ.XIU[i].lon0);
  if (diff > maxJuDiff) { maxJuDiff = diff; worstMansion = `${m.name}(${m.juName})`; }
});
check(badVertices === 0, '二十八宿星官顺序与顶点索引全部有效');
check(maxJuDiff <= 0.05, '二十八宿距星 J2000 RA/Dec 转黄经与 QZ.XIU 严格对齐', `(最大偏差 ${maxJuDiff.toFixed(4)}° @ ${worstMansion})`);

// 2. 《星曜缠度歌》28 宿 × 11 曜覆盖率校验
const STAR_IDS = QZ.STARS.map(s => s.id);
let covered = 0, shortVerses = 0;
for (let i = 0; i < 28; i++) {
  for (const sid of STAR_IDS) {
    const entry = CHANDU.chandu[`${i}:${sid}`];
    if (entry && entry.v && /^023-\d{3}$/.test(entry.id)) {
      covered++;
      if (entry.v.length < 24) shortVerses++;
    }
  }
}
const covPct = (covered / 308 * 100).toFixed(1);
check(covered === 308, `《星曜缠度歌》28 宿 × 11 曜覆盖率`, `${covered}/308 (${covPct}%)`);
check(shortVerses === 0, '全部缠度歌诀均含完整四句原文（无残缺短行）');

// 3. 实验一：通关与「贪生忘克」力学断言
LOGIC.TONGGUAN_PRESETS.forEach(preset => {
  const on = LOGIC.evalTongguan(preset, { inPlace: true });
  const off = LOGIC.evalTongguan(preset, { inPlace: false });
  check(on.mode === 'tongguan' && off.mode === 'clash', `实验一 ${preset.name} 通关/断开状态切换`);
});

// 4. 实验二：真实留逆窗口与缠度联动断言
['tu', 'huo', 'mu'].forEach(sid => {
  const win = LOGIC.getRealRetroWindow(sid);
  const spR = XP.speedOf(QZ.STAR[sid].src, win.rTime);
  const spMid = XP.speedOf(QZ.STAR[sid].src, (win.rTime + win.dTime) / 2);
  const stR = LOGIC.evalMotionState(sid, spR);
  const stMid = LOGIC.evalMotionState(sid, spMid);
  check(stR.code === 'still' && stR.haloScale >= 2.0, `实验二 ${QZ.STAR[sid].n}实历留守点判定与光晕放大`, `(速度 ${spR.toFixed(4)}°/日)`);
  check(stMid.code === 'retro' && spMid < 0, `实验二 ${QZ.STAR[sid].n}实历逆行段判定`, `(速度 ${spMid.toFixed(4)}°/日)`);
});
const ch = LOGIC.evalChandu('tu', 45.2);
check(ch.verse && ch.xiuInfo && ch.gongName.length > 0, '实验二缠度查询返回宿名、宫名与古诀', `(${ch.xiuText} · ${ch.gongName})`);

// 5. 实验三：2026 金星/水星晨见夕伏与北京真实太阳高度校验
const obs = { lat: 39.9, lon: 116.4, tz: 8, name: '北京' };
const vEve = LOGIC.evalVisibility('venus', 0, 19.5, obs);
const vComb = LOGIC.evalVisibility('venus', 70, 18.0, obs);
const vMorn = LOGIC.evalVisibility('venus', 100, 29.8, obs);
const vMid = LOGIC.evalVisibility('venus', 0, 24.0, obs);
check(vEve.classical.code === 'evening' && vEve.elong > 35, '实验三 2026-08 金星东大距夕见', `(距日 ${vEve.elong.toFixed(1)}°)`);
check((vComb.classical.code === 'combust' || vComb.classical.code === 'hidden') && vComb.elong < 9, '实验三 2026-10 金星下合伏日/灼烧', `(距日 ${vComb.elong.toFixed(1)}°)`);
check(vMorn.classical.code === 'morning' && vMorn.dLon < 0, '实验三 2026-11 金星晨见启明', `(距日 ${vMorn.elong.toFixed(1)}°)`);
check(vMid.sun.alt < -18, '实验三 北京子夜太阳高度处于天文黑夜', `(日高 ${vMid.sun.alt.toFixed(1)}°)`);

const mEve = LOGIC.evalVisibility('mercury', 0, 20.1, obs);
const mComb = LOGIC.evalVisibility('mercury', 28, 19.6, obs);
const mMorn = LOGIC.evalVisibility('mercury', 48, 28.4, obs);
check(mEve.classical.code === 'evening' && mEve.elong > 18, '实验三 2026-06 水星东大距夕见', `(距日 ${mEve.elong.toFixed(1)}°)`);
check(mComb.classical.code === 'combust' || mComb.classical.code === 'hidden', '实验三 2026-07 水星下合伏日/灼烧', `(距日 ${mComb.elong.toFixed(1)}°)`);
check(mMorn.classical.code === 'morning' && mMorn.elong > 15, '实验三 2026-08 水星西大距晨见', `(距日 ${mMorn.elong.toFixed(1)}°)`);

// 6. Phase 2：洞微大限总年限 + 过去十年不同宫位扫描 + 细推到月校验
const sumYears = NATAL.DONGWEI_SEQ.reduce((a, b) => a + b.years, 0);
check(Math.abs(sumYears - 100) < 1e-6, 'Phase 2 洞微大限十二宫总年限合百年', `(${sumYears} 年)`);

const sampleC = QZ.chart(NATAL.SAMPLE_PROFILES[0]);
const scan = NATAL.scanPastTenYears(sampleC, 2026);
const uniqueZhis = new Set(scan.targets.map(t => t.focusPalace.zhi));
check(scan.allYears.length === 10 && scan.targets.length >= 2 && scan.targets.length <= 3, 'Phase 2 过去十年信号扫描锁定 2~3 个强信号年', `(${scan.targets.map(t => t.year + '·' + t.focusPalace.house).join('、')})`);
check(uniqueZhis.size === scan.targets.length, 'Phase 2 锁定年份分布于不同行年宫位（不再全部卡在同一大限宫）');

const youngC = QZ.chart({ y: 2002, mo: 4, d: 10, h: 9, mi: 0, tz: 8, lat: 39.9, lon: 116.4, luoji: 'qing' });
const youngScan = NATAL.scanPastTenYears(youngC, 2026);
check(new Set(youngScan.targets.map(t => t.focusPalace.zhi)).size >= 2, 'Phase 2 青年生辰（2002）亦可覆盖多个不同行年宫位', `(${youngScan.targets.map(t => t.focusPalace.house).join('、')})`);

const t0 = scan.targets[0];
check(t0.keyActors.length >= 1 && t0.distractors.length >= 1 && t0.spectrum.keywords.length >= 4, 'Phase 2 目标年含核心受力星、干扰星与开放象意光谱卡', `(${t0.year}年 宫主${t0.limitLord.n})`);
check(t0.monthly && t0.monthly.months.length === 12 && t0.monthly.peaks.length >= 1, 'Phase 2 细推到月产出 12 月实历节律与高峰月', `(${t0.monthly.peakLabel})`);

// 7. Phase 2 迭代校验：任意年份盲推 + 双维月度通关折减 + 体用现代分层 + 逐月动态极性标尺
const normalYear = scan.allYears.find(y => !scan.targetYears.includes(y.year));
const normalData = NATAL.getBlindYearData(sampleC, normalYear.year, scan);
const earlyData = NATAL.getBlindYearData(sampleC, 2012, scan);
check(normalData && normalData.isStrong === false && normalData.monthly && normalData.monthly.months.length === 12,
  'Phase 2 解除 3 年锁定：普通对照年可自由盲推并含 12 月节律', `(${normalYear.year}年 · ${normalData.focusPalace.house})`);
check(earlyData && earlyData.year === 2012 && earlyData.monthly.months.length === 12,
  'Phase 2 支持生后任意年份自由切换（含十年窗之外）', `(2012年 · ${earlyData.focusPalace.house})`);

const sampleB = QZ.chart(NATAL.SAMPLE_PROFILES[1]);
const scanB = NATAL.scanPastTenYears(sampleB, 2026);
const tgYear2020 = NATAL.getBlindYearData(sampleB, 2020, scanB);
const tgMo3 = tgYear2020.monthly.months[2]; // 2020 年 3 月：夫妻宫土星主，木→火→土通关
check(tgMo3.tongguan && tgMo3.tongguan.active && tgMo3.pressureScore < tgMo3.rawNan && tgMo3.quality === 'tongguan',
  'Phase 2 算法层：恩难同月构成五行连续相生时触发通关折减并定性高负荷有援',
  `(${tgMo3.tongguan ? tgMo3.tongguan.chain : 'none'} · 原克${tgMo3.rawNan}->实压${tgMo3.pressureScore})`);
check(tgYear2020.monthly.months.every(m => typeof m.activityScore === 'number' && typeof m.supportScore === 'number' && typeof m.pressureScore === 'number' && m.supportNorm >= 0 && m.pressureNorm >= 0),
  'Phase 2 月度双维拆分：全部 12 月具备活跃度/托底/实压与双色归一化值');

const dynM3 = NATAL.evalMonthDynamics(sampleB, tgYear2020, tgMo3);
const calmOrOther = tgYear2020.monthly.months.find(m => m.quality !== 'tongguan');
const dynOther = NATAL.evalMonthDynamics(sampleB, tgYear2020, calmOrOther);
check(dynM3.yong.broad.includes('一对一') && dynM3.ti.house !== dynM3.yong.house && dynM3.sensation.includes('经由') && dynM3.sensation.includes('最终落在'),
  'Phase 2 体用分层：区分用宫外缘现代广义象义与体宫实际承压本体',
  `(用:${dynM3.yong.house} → 体:${dynM3.ti.house})`);
check(dynM3.sensation !== dynOther.sensation && dynM3.keywords.join(',') !== dynOther.keywords.join(','),
  'Phase 2 逐月动态联动：不同月份实时刷新体感文案与开放意象词云',
  `(3月[${dynM3.quality}] vs ${calmOrOther.month}月[${dynOther.quality}])`);
check(dynM3.polarities.length === 3 && dynM3.polarities.every(p => p.val >= 0 && p.val <= 100 && p.left && p.right) &&
  dynM3.polarities.some((p, idx) => p.val !== dynOther.polarities[idx].val),
  'Phase 2 盲测校验层：3 组可证伪极性标尺随月份动态变化',
  `(${dynM3.polarities.map(p => p.label + ':' + p.val).join(' / ')})`);

// 8. 未来前瞻与先写后验引擎校验
const futScan = NATAL.scanFutureYears(sampleC, 2026, 5);
check(futScan.range[0] === 2026 && futScan.range[1] === 2031 && futScan.allYears.length === 6 && futScan.targets.length >= 2,
  '未来前瞻扫描覆盖 2026–2031 并锁定重点前瞻窗口', `(${futScan.targets.map(t => t.year + '·' + t.focusPalace.house).join('、')})`);
const fut2028 = NATAL.getBlindYearData(sampleC, 2028, scan, futScan, 2026);
const cur2026 = NATAL.getBlindYearData(sampleC, 2026, scan, futScan, 2026);
check(fut2028.era === 'future' && cur2026.era === 'present' && fut2028.monthly && fut2028.monthly.months.length === 12,
  '任意年份接口正确标识今年/未来态并生成 12 月双维节律', `(2028年 · ${fut2028.focusPalace.house})`);

// 9. Phase 3：反附会低信号诚实摊手 + 对照组年份反问（含未来前瞻调用历史对照组）+ 月度峰值校验
const retroLow = NATAL.evalDomainYear(sampleC, 2023, 'health');
check(retroLow.lowSignal === true && retroLow.honestMessage.includes('信号较弱'), 'Phase 3 低信号年份触发诚实摊手兜底', `(score=${retroLow.score} < ${retroLow.threshold})`);

const retroHi = NATAL.evalDomainYear(sampleC, 2023, 'career');
check(retroHi.lowSignal === false && retroHi.triggers.length >= 1, 'Phase 3 显著信号年份产出核心骨架诱因', `(score=${retroHi.score}, ${retroHi.triggers[0].title})`);
check(retroHi.monthly && retroHi.monthly.months.length === 12 && retroHi.monthly.peaks.length >= 1, 'Phase 3 细推到月产出 12 月领域实历高峰', `(${retroHi.monthly.peakLabel})`);
const ctrl = NATAL.findControlYears(sampleC, 2023, 'career', retroHi.triggers[0], 2026);
check(ctrl.controls.length >= 1 && ctrl.controls.every(c => Math.abs(c.year - 2023) > 2 && c.monthly && c.monthly.months.length === 12), 'Phase 3 自动检索真实对照组年份并附高峰月', `(${ctrl.controls.map(c => c.year + '年').join('、')})`);

const futRetro = NATAL.evalDomainYear(sampleC, 2027, 'career');
const futTrigger = futRetro.triggers[0] || retroHi.triggers[0];
const futCtrl = NATAL.findControlYears(sampleC, 2027, 'career', futTrigger, 2026);
check(futCtrl.isForward === true && futCtrl.controls.every(c => c.year < 2026) && futCtrl.question.includes('封存'),
  'Phase 3 未来年份支持借历史相似年份作对照组并引导封存预记', `(历史对照: ${futCtrl.controls.map(c => c.year + '年').join('、') || '罕见周期'})`);

// 10. 共享核心零重复与 QZ_LEXICON / QZ_PERSPECTIVE 集成校验
const QZ_ENGINE = require('../../static/qizheng/qz-engine.js');
const QZ_LEXICON = require('../../static/qizheng/qz-lexicon.js');
const QZ_PERSPECTIVE = require('../../static/qizheng/qz-perspective.js');

check(NATAL === QZ_ENGINE, '引擎零重复：QZ_NATAL === QZ_ENGINE（natal-engine.js 为纯薄桥接）');

let ylLexBad = 0, ylLexLow = 0, ylLexActive = 0;
tgYear2020.monthly.months.forEach(mo => {
  const res = QZ_LEXICON.synthesizePrimitives({ chart: sampleB, yearData: tgYear2020, monthObj: mo });
  res.chips.forEach(c => { if (!QZ_LEXICON.auditChip(c).ok) ylLexBad++; });
  if (res.lowSignal) {
    ylLexLow++;
    if (res.chips.length < 2 || res.chips.length > 3 || !res.chips.every(c => c.tier === 3)) ylLexBad++;
  } else {
    ylLexActive++;
    if (res.chips.length < 6 || res.chips.length > 10) ylLexBad++;
  }
});
check(QZ_LEXICON.auditAllLexicon().ok && ylLexBad === 0 && ylLexActive > 0,
  'QZ_LEXICON 与 /yanli/ 单轨月度数据无缝集成且全数通过 auditChip',
  `(12 月：活跃 ${ylLexActive} · 低信号 ${ylLexLow} · 0 违规)`);

const ylStripHtml = QZ_PERSPECTIVE.renderMonthStrip(tgYear2020.monthly, 3, { attr: 'data-blind-month', showStarDot: false });
const ylTiYongHtml = QZ_PERSPECTIVE.renderTiYongCard(dynM3, { abstractOnly: false });
const ylPolarHtml = QZ_PERSPECTIVE.renderPolarities(dynM3.polarities, { id: 'blindPolarityBox' });
check(
  ylStripHtml.includes('data-blind-month="3"') && !ylStripHtml.includes('qzp-mo-star-dot') &&
  ylTiYongHtml.includes('qzp-tiyong') && ylTiYongHtml.includes('一对一') &&
  ylPolarHtml.includes('id="blindPolarityBox"') && ylPolarHtml.includes('qzp-polar-row'),
  'QZ_PERSPECTIVE 共用构件（月条/体用卡/极性尺）接得住同一份数据（/yanli/ 已不引它）'
);

// 11. 断年、证事：数与改版前逐字相同；页面上说的话与引擎判的一致；原文照录不走样
const fs = require('fs'), path = require('path'), vm = require('vm');
const at = f => path.join(__dirname, '../..', f);
const golden = JSON.parse(fs.readFileSync(path.join(__dirname, 'golden.json'), 'utf8'));
const now = require('./snapshot.js')(QZ, NATAL);
const moved = Object.keys(golden).filter(k => golden[k] !== now[k]);
check(moved.length === 0 && Object.keys(now).length === Object.keys(golden).length,
  '断年、证事的宫主、恩难、每月动静、最重的月与改版前逐字相同', `(${Object.keys(golden).length} 行${moved.length ? '，走样的：' + moved.slice(0, 4).join('、') : ''})`);

const page = vm.createContext({ QZ: QZ, QZ_LOGIC: LOGIC, QZ_NATAL: NATAL });
['blind-probe.js', 'retrospect.js'].forEach(f => vm.runInContext(fs.readFileSync(at('static/yanli/' + f), 'utf8'), page, { filename: f }));
const U = page.YL_UI, BL = page.YL_BLIND, RT = page.YL_RETRO;

// 原文：每一段都要在古籍库里原样找得到（省略处用「……」断开），出处的段号也要对
const guji = {};
JSON.parse(fs.readFileSync(at('data/guji/xing-ping-hui-hai.json'), 'utf8')).pian.forEach(p => (p.p || []).forEach(o => { guji[o.id] = { t: o.t, title: p.title }; }));
const HOUSES = Object.keys(U.HOUSE);
const quotes = Object.values(U.SRC).concat(HOUSES.flatMap(h => [U.atHouse('en', h), U.atHouse('nan', h)]));
const misquoted = quotes.filter(q => {
  const o = guji[q.href.split('#')[1]];
  return !o || o.title !== q.t || !q.text.split('……').every(s => o.t.includes(s.replace(/。$/, '')));
});
check(misquoted.length === 0, '断年、证事引的原文与古籍库逐字相同、段号对得上', `(${quotes.length} 段${misquoted.length ? '，不合：' + misquoted.map(q => q.text.slice(0, 12)).join('、') : ''})`);

// 断年：引擎挑出的恩难一颗不少，扶、克与五行一致，凑进来的几颗确是两不沾
const plain = h => h.replace(/ title="[^"]*"/g, '').replace(/<[^>]+>/g, '');
const said = [], off = [];
function hear(where, html) { said.push([where, plain(html)]); }
[sampleC, sampleB].forEach((c, i) => {
  const a = NATAL.scanPastTenYears(c, 2026), f = NATAL.scanFutureYears(c, 2026, 5);
  a.allYears.concat(f.allYears).forEach(x => {
    const T = NATAL.getBlindYearData(c, x.year, a, f, 2026), L = T.limitLord, P = BL.pool(T), tag = '甲乙'[i] + x.year;
    if (!T.keyActors.every(k => P.some(p => p.key === k.key))) off.push(tag + ' 漏了恩难');
    P.forEach(p => {
      const k = BL.truth(p), w = p.isCorrect ? { '恩星': 'en', '难星': 'nan', '引动星': 'no' }[p.roleName] : 'no';
      const wx = U.role(L.wx, p.star.wx);
      if (k !== w || (k === 'en') !== (wx === 'en') || (k === 'nan') !== (wx === 'nan')) off.push(`${tag} ${p.key} ${k}/${w}/${wx}`);
      hear(tag + p.key, BL.why(p, T) + BL.look(p, T) + BL.source(p, T).text);
    });
    hear(tag, BL.sum(T) + BL.ownsText(c, L.id));
    T.monthly.months.forEach(m => {
      const s = U.monthSay(T.monthly, m, L, T.focusPalace.house);
      hear(`${tag}-${m.month}`, s.li + s.xiang + s.src.text);
      m.events.forEach(e => {   // 说扶的那句，引擎也算在扶里
        const word = plain(U.event(e, L, T.focusPalace.house));
        const want = e.cat === 'en' ? /扶。$/ : e.cat === 'nan' ? /克(看)?。$/ : /只是动。$/;
        if (!want.test(word)) off.push(`${tag}-${m.month} ${e.key} ${word}`);
      });
    });
    const strip = U.months(T.monthly, 1, true).match(/动静 [\d.]+，扶 [\d.]+，克 [\d.]+/g) || [];
    if (strip.join() !== T.monthly.months.map(m => `动静 ${m.activityScore}，扶 ${m.rawEn}，克 ${m.rawNan}`).join()) off.push(tag + ' 月柱的数');
    Object.keys(NATAL.DOMAINS).forEach(d => {
      const e = NATAL.evalDomainYear(c, x.year, d, true);
      e.triggers.forEach(t => {
        const k = RT.kindOf(t);
        if (t.kind !== 'daxian' && ((k === 'en') !== (t.roleName === '恩星') || (k === 'nan') !== (t.roleName === '难星'))) off.push(`${tag} ${d} ${t.id}`);
        hear(`${tag} ${d} ${t.id}`, RT.nameOf(t) + RT.place(t, e, c) + RT.why(t, e, c) + RT.look(t, c) + RT.source(t).text);
        NATAL.findControlYears(c, x.year, d, t, 2026).controls.forEach(y => hear(`${tag} ${d} 对${y.year}`, RT.same(y, t, c)));
      });
    });
  });
});
check(off.length === 0, '断年、证事说的扶、克、只是动，与引擎判的一致', off.slice(0, 3).join('；'));

// 盘上的星让位归让位，不许挪出自己那一宫；常见的盘上也不许叠着
let strayed = 0, piled = 0, seats = 0;
[sampleC, sampleB].concat([[1991, 5, 7, 8], [2020, 6, 1, 10], [1962, 2, 5, 0], [1925, 3, 9, 23]].map(t => QZ.chart({ y: t[0], mo: t[1], d: t[2], h: t[3], mi: 30, tz: 8, lat: 31.2, lon: 121.5 }))).forEach((c, i) => {
  [[66, x => x.yu ? 9 : 14.5], [103, x => x.id === c.mingZhu ? 14.5 : 9]].forEach(w => {
    const a = U.seat(c.stars.map(x => ({ lon: x.lon, zhi: x.zhi, big: w[1](x) })), 113, w[0], 119);
    a.forEach((p, k) => {
      seats++;
      if (QZ.gongOf(U.lonAt(p.x, p.y)).zhi !== p.zhi) strayed++;
      if (i !== 4) a.slice(k + 1).forEach(q => { if (Math.hypot(p.x - q.x, p.y - q.y) < p.big + q.big - 3) piled++; });   // 1962 年正月初一七曜聚一宫，挤是真挤
    });
  });
});
check(!strayed && !piled, '盘上的星都画在自己那一宫里，不叠着', `(${seats} 颗，出宫 ${strayed}，叠 ${piled})`);

// 话里不许有没填上的空、带小数的分数、旧口气
const OLD = /undefined|NaN|null|\d\.\d|反事实|沙盘|盲推|溯盘|力学|受力|留白|强信号|托底|实压|活跃度|高峰|结构检视|诱因|对照组|附会|屏蔽|封存|展卷|骨架|权重|主干|[★✓△✕！]|恭喜/;
const slips = said.filter(x => !x[1] || OLD.test(x[1]));
check(slips.length === 0, '右栏的话没有空档、没有分数、没有旧措辞', `(${said.length} 段${slips.length ? '，' + slips.slice(0, 3).map(x => x[0] + '：' + x[1].slice(0, 60)).join('；') : ''})`);
const src = ['blind-probe.js', 'retrospect.js', 'sandbox.js', 'index.html'].map(f => fs.readFileSync(at('static/yanli/' + f), 'utf8')).join('\n');
const oldWord = src.match(/反事实|沙盘|盲推|溯盘|受力|强信号|托底|实压|活跃度|结构检视|诱因|对照组|反附会|屏蔽|封存|展卷|抬头观星|暗红夜视|骨架|权重|主干分|★/);
check(!oldWord, '页面脚本里没有旧措辞', oldWord ? oldWord[0] : '');
check(['yanli.blind.notes.v1', 'yanli.blind.prereg.v1', 'yanli.retro.calib.v1', 'yanli.retro.prereg.v1', 'mingbu.birth.v1', 'yanli.nv', 'yanli.skyPref.v1'].every(k => src.includes(`'${k}'`)), '记过的几样还是原来的键');

console.log(`\n${ok} 过，${bad} 错`);
process.exit(bad ? 1 : 0);

