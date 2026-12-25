#!/usr/bin/env node
/* 星平演道台校验：node scripts/xingping/check.js
   引文在书里找得到、答案没被改过、样例盘排得出来、五个标签的题都走得通。 */
'use strict';
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..', '..');
const book = require(path.join(ROOT, 'data/guji/xing-ping-hui-hai.json'));
const DATA = require(path.join(ROOT, 'static/xingping/xp-data.js'));
const ENG = require(path.join(ROOT, 'static/xingping/xp-engine.js'));
const BZ = require(path.join(ROOT, 'static/bazi/bazi.js'));
const QZ = require(path.join(ROOT, 'static/qizheng/qizheng.js'));

let ok = 0, bad = 0;
function check(cond, msg, detail) {
  if (cond) { ok++; console.log('✓', msg); }
  else { bad++; console.error('✗', msg, detail || ''); }
}
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);

// 0. 答案。照 2026-12-24 上线那一版抄下来，改题面可以，改答案要先改这里
const ANSWER = {
  bazi: {
    zhengguan: { breakIds: ['ding', 'geng'], rescueByBreak: { ding: ['gui'], geng: ['yi', 'ding'] } },
    yinsou: { breakIds: ['ji', 'wu'], rescueByBreak: { ji: ['jia', 'yi'], wu: ['jia', 'yi'] } },
    zhengcai: { breakIds: ['ding', 'bing'], rescueByBreak: { ding: ['gui', 'ren', 'wu'], bing: ['gui', 'ren', 'wu'] } },
    shishen: { breakIds: ['ren'], rescueByBreak: { ren: ['wu', 'ji'] } },
    shayin: { breakIds: ['wu', 'ji'], rescueByBreak: { wu: ['jia', 'yi'], ji: ['jia', 'yi'] } },
    guansha: { breakIds: ['geng'], rescueByBreak: { geng: ['bing', 'ding', 'yi'] } }
  },
  detective: { det_pick_1: 'B', det_pick_2: 'C', det_pick_3: 'B', det_pick_4: 'C', det_fill_1: 'A', det_fill_2: 'A', det_fill_3: 'A', det_fill_4: 'A' },
  limit: {
    lim_chandu: ['chandu', 'save'], lim_yunu: ['yunu', 'worse'], lim_sharen: ['sharen', 'save'],
    lim_gongdu: ['gongdu', 'save'], lim_suijun: ['suijun', 'save']
  },
  // 星入宫：新条件只许比这几条更严
  star: {
    star_solid: r => r.benignInMing && !r.maleficStrong,
    star_clamp: r => r.clampBenign >= 2,
    star_arch: r => r.trineBenign >= 2,
    star_empty: r => r.maleficThreat === 0 && (r.trineBenign >= 1 || r.benignInStrong >= 1)
  }
};

// 1. 引文：段号要在，摆在页上的每一句要在那一段里找得到（中间略去的，拆开各找各的，可以隔一段）
const paraMap = new Map(), pianMap = new Map();
for (const p of book.pian) {
  pianMap.set(p.slug, p.p.map(x => x.t).join('\n'));
  for (const para of p.p) paraMap.set(`${p.slug}#${para.id}`, para.t);
}
function checkRef(ref, where, shown) {
  if (!ref) return;
  const key = `${ref.slug}#${ref.id}`;
  check(paraMap.has(key), `引文存在 [${where}] ${key}`);
  if (shown == null) return;
  const parts = shown.split('……').map(s => s.replace(/[，。；]$/, ''));
  check(parts.every((s, i) => (i === parts.length - 1 ? paraMap.get(key) || '' : pianMap.get(ref.slug) || '').includes(s)), `原句在书里 [${where}]`, shown);
}

// 2. 四柱：干支要阴阳相配，月干照五虎遁，时干照五鼠遁
const GAN = '甲乙丙丁戊己庚辛壬癸', ZHI = '子丑寅卯辰巳午未申酉戌亥';
const ss = (day, g) => BZ.shishen(GAN.indexOf(day), GAN.indexOf(g)).replace('杀', '煞');
function pair(gz) { const g = GAN.indexOf(gz[0]), z = ZHI.indexOf(gz[1]); return gz.length === 2 && g >= 0 && z >= 0 && g % 2 === z % 2; }
function fourPillars(p, where) {
  const off = p.filter(gz => !pair(gz)).map(gz => gz + '阴阳不配');
  const y = GAN.indexOf(p[0][0]), m = ZHI.indexOf(p[1][1]), d = GAN.indexOf(p[2][0]), h = ZHI.indexOf(p[3][1]);
  const yue = GAN[((y % 5) * 2 + 2 + (m - 2 + 12) % 12) % 10], shi = GAN[((d % 5) * 2 + h) % 10];
  if (p[1][0] !== yue) off.push(`${p[0][0]}年${p[1][1]}月当是${yue}${p[1][1]}`);
  if (p[3][0] !== shi) off.push(`${p[2][0]}日${p[3][1]}时当是${shi}${p[3][1]}`);
  check(p.length === 4 && !off.length, `四柱排得出来 [${where}] ${p.join(' ')}`, off.join('；'));
}

// 3. 成败救应 · 子平六格：未添是成格，添破格的字是破格，再添救应的字是有救
check(DATA.SURGERY_BAZI.length === 6, '子平共六格');
for (const c of DATA.SURGERY_BAZI) {
  const key = ANSWER.bazi[c.id] || {};
  check(same(c.breakIds, key.breakIds) && same(c.rescueByBreak, key.rescueByBreak), `[${c.id}] 答案没变`, JSON.stringify([c.breakIds, c.rescueByBreak]));
  fourPillars(c.pillars.map(p => p.gan + p.zhi), c.id);
  check(c.candidates.length === 6 && c.candidates.every(x => pair(x.label) && x.label === x.gan + x.zhi && ENG.GAN_WX[x.gan] === x.wx), `[${c.id}] 六张小牌干支、五行都对`);
  check(c.candidates.every(x => ss(c.dayMaster, x.gan) === x.tag), `[${c.id}] 小牌十神都对`, c.candidates.map(x => x.label + x.tag + '/' + ss(c.dayMaster, x.gan)).join(' '));

  const initRes = ENG.evalBaziSurgery(c, {});
  check(initRes.status === 'formed', `[${c.id}] 初始态 formed`, initRes.status);
  for (const bid of c.breakIds) {
    const bRes = ENG.evalBaziSurgery(c, { breakId: bid });
    check(bRes.status === 'broken', `[${c.id}] 破格 ${bid} -> broken`, bRes.status);
    const rescues = c.rescueByBreak[bid] || [];
    check(rescues.length > 0, `[${c.id}] 破格 ${bid} 至少有一个救应`);
    for (const x of c.candidates) {
      if (x.id === bid) continue;
      const rRes = ENG.evalBaziSurgery(c, { breakId: bid, rescueId: x.id });
      const want = rescues.includes(x.id) ? 'rescued' : 'broken';
      check(rRes.status === want, `[${c.id}] ${bid}+${x.id} -> ${want}`, rRes.status);
    }
  }
  // 每一步都有话说，柱下的线都落在有字的柱上
  const line = (L, top) => Array.isArray(L) && L.length > 0 && L.every(l => l[0] !== l[1] && l[0] >= 0 && l[1] >= 0 && l[0] <= top && l[1] <= top && l[2].length === 1);
  check(!!c.stand && line(c.base, 3), `[${c.id}] 原局有话有线`);
  check(c.candidates.every(x => c.put[x.id] && c.put[x.id].t && line(c.put[x.id].l, 4)), `[${c.id}] 添哪个字都有话有线`);
  check(c.breakIds.every(bid => c.candidates.every(x => x.id === bid || (c.save[bid][x.id] && c.save[bid][x.id].t && line(c.save[bid][x.id].l, 5)))), `[${c.id}] 再添哪个字都有话有线`);
  check(c.breakIds.every(bid => c.candidates.every(x => x.id === bid || (c.rescueByBreak[bid].includes(x.id) ? c.save[bid][x.id].l.some(l => l[3] > 0) : !c.save[bid][x.id].l.some(l => l[3] > 0)))), `[${c.id}] 绿线只画在救得回的字上`);
  (c.refs || []).forEach(r => checkRef(r, `surgery:${c.id}`));
  checkRef(c.refs[c.lead[0]], `surgery:${c.id}:题首`, c.lead[1]);
  checkRef(c.refs[c.proof.put[0]], `surgery:${c.id}:破`, c.proof.put[1]);
  checkRef(c.refs[c.proof.save[0]], `surgery:${c.id}:救`, c.proof.save[1]);
}

// 4. 成败救应 · 星入宫四题
check(DATA.SURGERY_STAR_TASKS.length === 4, '星入宫共四题');
DATA.SURGERY_STAR_TASKS.forEach(t => {
  checkRef(t.ref, `star:${t.id}`, t.ref.quote);
  checkRef(t.ref, `star:${t.id}:题首`, t.lead);
  const initEval = ENG.evalStarFormation(t.mingZhi, t.stars);
  check(!t.check(initEval), `[${t.id}] 一开始没有成`);
  let n = 0, loose = 0;
  for (let a = 0; a < 12; a++) for (let b = 0; b < 12; b++) {
    const res = ENG.evalStarFormation(t.mingZhi, [Object.assign({}, t.stars[0], { zhi: a }), Object.assign({}, t.stars[1], { zhi: b })]);
    if (t.check(res)) { n++; if (!ANSWER.star[t.id](res)) loose++; }
  }
  check(n > 0 && loose === 0, `[${t.id}] 摆得成，条件不比旧版松`, `成 ${n}，松 ${loose}`);
});
const clampTest = ENG.evalStarFormation(2, [
  { id: 'a', n: '日', kind: 'benign', zhi: 1 },
  { id: 'b', n: '月', kind: 'benign', zhi: 3 }
]);
check(clampTest.clampBenign === 2, '夹宫 clampBenign === 2');
const triTest = ENG.evalStarFormation(2, [
  { id: 'a', n: '木', kind: 'benign', zhi: 6 },
  { id: 'b', n: '金', kind: 'benign', zhi: 10 }
]);
check(triTest.trineBenign === 2 && triTest.score > clampTest.score, '有夹不如有拱：三方拱分 > 夹宫分', `${triTest.score} vs ${clampTest.score}`);

// 5. 星平对照（4 看点 × 4 例盘 × 3 时差）
check(DATA.MIRROR_LENSES.length === 4, '对照共四个看点');
DATA.MIRROR_LENSES.forEach(l => {
  checkRef(l.starRef, `mirror:${l.id}:star`, l.starLead);
  checkRef(l.baziRef, `mirror:${l.id}:bazi`, l.baziLead);
});
for (const p of DATA.MIRROR_PRESETS) {
  for (const dh of [-6, 0, 6]) {
    const ms = Date.UTC(p.y, p.mo - 1, p.d, p.h, p.mi) + dh * 3600e3;
    const dt = new Date(ms);
    const inp = { y: dt.getUTCFullYear(), mo: dt.getUTCMonth() + 1, d: dt.getUTCDate(), h: dt.getUTCHours(), mi: dt.getUTCMinutes(), tz: p.tz, lat: p.lat, lon: p.lon, male: p.sex === 'm' };
    const bz = BZ.chart(inp);
    const qz = QZ.chart(inp);
    check(bz && qz && bz.pillars.length === 4 && qz.stars.length === 11, `两盘同排 [${p.id} ${dh >= 0 ? '+' : ''}${dh}h]`);
    if (bz) {
      const az = BZ.analyze(bz);
      check(Array.isArray(az.wuxing) && az.wuxing.length === 5, `BZ.analyze 五行完整 [${p.id} ${dh}h]`);
      fourPillars(bz.pillars.map(x => x.name), `${p.id} ${dh}h`);
    }
  }
}

// 6. 以赋求盘（8 题）
check(DATA.DETECTIVE_CASES.length === 8, '以赋求盘共八题');
for (const c of DATA.DETECTIVE_CASES) {
  checkRef(c.ref, `detective:${c.id}`, c.ref.quote);
  checkRef(c.ref, `detective:${c.id}:题首`, c.quote);
  (c.more || []).forEach(r => checkRef(r, `detective:${c.id}:又`, r.quote));
  if (c.mode === 'pick') {
    check(c.options.length === 4 && c.options.filter(o => o.id === c.answer).length === 1, `[${c.id}] 四盘恰有 1 正解`);
    check(c.answer === ANSWER.detective[c.id], `[${c.id}] 答案没变`, c.answer);
    const all = c.options.filter(o => c.conds.every(k => k.ok.includes(o.id))).map(o => o.id);
    check(same(all, [c.answer]), `[${c.id}] 条条都合的只有一张`, all.join(''));
    c.options.forEach(o => { check(!!o.why, `[${c.id}] ${o.id} 有理由`); if (o.pillars) fourPillars(o.pillars, `${c.id} ${o.id}`); });
  } else {
    check(c.choices.length === 4 && c.choices.filter(x => x.correct).length === 1, `[${c.id}] 补字恰有 1 正解`);
    check(c.choices.find(x => x.correct).id === ANSWER.detective[c.id], `[${c.id}] 答案没变`);
    c.choices.forEach(x => { check(!!x.explain, `[${c.id}] ${x.id} 有理由`); if (c.pillars) fourPillars(c.pillars.map(gz => gz || x.label), `${c.id} 补${x.label}`); });
  }
}
// 条件能算的，照盘面再算一遍
const CALC = {
  det_pick_1: [
    o => o.pillars[2][0] === '甲',
    o => o.pillars[1][1] === '子',
    o => o.pillars.some((p, i) => i !== 2 && p[0] === '己'),
    o => o.pillars.some((p, i) => i !== 2 && p[0] === '甲')
  ],
  det_pick_2: [
    o => o.pillars.filter((p, i) => i !== 2 && p[0] === '辛').length + o.pillars.filter(p => p[1] === '酉').length > 1,
    o => !/[庚申]/.test(o.pillars.join('')),
    null
  ],
  det_pick_3: [
    o => o.stars.every(s => ('日木土气计水孛'.includes(s[0])) === o.day),
    o => o.stars.every(s => ('日木土气计水孛'.includes(s[0])) === (s[1] % 2 === 0))
  ],
  det_pick_4: [
    o => o.pillars.some((p, i) => i !== 2 && /^[正偏]财$/.test(ss(o.pillars[2][0], p[0]))),
    null,
    o => { const k = { 木: '未', 火: '戌', 土: '辰戌丑未', 金: '丑', 水: '辰' }[{ 木: '土', 火: '金', 土: '水', 金: '木', 水: '火' }[ENG.GAN_WX[o.pillars[2][0]]]]; return o.pillars.some(p => k.includes(p[1])); }
  ]
};
for (const c of DATA.DETECTIVE_CASES.filter(x => x.mode === 'pick')) {
  c.conds.forEach((k, i) => {
    const f = CALC[c.id][i];
    if (!f) return;
    const got = c.options.filter(f).map(o => o.id).join('');
    check(got === k.ok, `[${c.id}] 「${k.t}」与盘面相符`, `写的 ${k.ok}，算的 ${got}`);
  });
}

// 7. 行限（5 处险处；宿宽之和 = 360°；险处的岁数要落在所说的宿与宫）
const tl = ENG.computeXiuTimeline(Date.UTC(2000, 0, 1, 12), 21);
check(Math.abs(tl.totalDeg - 360) < 1e-6, '28 宿总宽 = 360°', tl.totalDeg);
check(Math.abs(tl.segments.reduce((s, x) => s + x.spanYears, 0) - 80) < 1e-6, '行限总年限 = 80 岁');
const epoch = /EPOCH = Date\.UTC\((\d+), 0, 1, 12\)/.exec(fs.readFileSync(path.join(ROOT, 'static/xingping/mod-limit.js'), 'utf8'));
const ming = ENG.computeXiuTimeline(Date.UTC(+epoch[1], 0, 1, 12), DATA.LIMIT_START);
checkRef(DATA.LIMIT_LEAD.ref, 'limit:题首', DATA.LIMIT_LEAD.text);
check(DATA.LIMIT_SCENARIOS.length === 5, '行限共五处');
for (const sc of DATA.LIMIT_SCENARIOS) {
  checkRef(sc.ref, `limit:${sc.id}`, sc.ref.quote);
  const pass = ENG.evalLimitMine(sc, sc.correctHazard, sc.correctRescue);
  check(pass.allOk, `[${sc.id}] 正解判定通过`);
  check(same([sc.correctHazard, sc.correctRescue], ANSWER.limit[sc.id]), `[${sc.id}] 答案没变`);
  check(sc.hazards.some(h => h.id === sc.correctHazard) && sc.rescues.some(r => r.id === sc.correctRescue) && sc.hazards.concat(sc.rescues).every(x => x.why), `[${sc.id}] 选项齐全，条条有理由`);
  if (sc.xiu === null) continue;
  const g = ming.segments.find(s => s.xiuIdx === sc.xiu);
  check(sc.age >= g.startAge && sc.age < g.endAge, `[${sc.id}] ${sc.age} 岁行在${g.name}宿`, `${g.startAge.toFixed(1)}–${g.endAge.toFixed(1)}`);
  const lon = (g.startDeg + g.widthDeg * (1 - (sc.age - g.startAge) / g.spanYears)) % 360, zhi = QZ.ZHI[((10 - Math.floor(lon / 30)) % 12 + 12) % 12];
  const said = Object.fromEntries(sc.facts);
  check(said['限度'].startsWith(g.name) && said['限宫'].startsWith(zhi), `[${sc.id}] 宿在${zhi}宫`, said['限度'] + '／' + said['限宫']);
}

// 8. 诸家异同（5 题，无排盘起例类冲突）
check(DATA.COURT_CASES.length === 5, '诸家异同共五题');
for (const c of DATA.COURT_CASES) {
  checkRef(c.sideA.ref, `court:${c.id}:A`, c.sideA.lead);
  checkRef(c.sideB.ref, `court:${c.id}:B`, c.sideB.lead);
  check(c.sideA.steps.length === 3 && c.sideB.steps.length === 3, `[${c.id}] 两家各三条理`);
  check(!!(c.q && c.verdict && c.sideA.name && c.sideB.name), `[${c.id}] 有问有断`);
  if (c.pillars) fourPillars(c.pillars, c.id);
}

// 9. 书页来的链接都认得；做过的记号还用原来的键
const app = fs.readFileSync(path.join(ROOT, 'static/xingping/app.js'), 'utf8');
const tabs = [...app.matchAll(/key: '(\w+)'/g)].map(m => m[1]);
check(same(tabs, ['surgery', 'mirror', 'detective', 'limit', 'court']), '五个标签的 tab 没变', tabs.join(' '));
check(/LS_KEY = 'xp:progress'/.test(app), '进度仍记在 xp:progress');
const atlas = fs.readFileSync(path.join(ROOT, 'assets/js/qj/guji-atlas.js'), 'utf8'), pian = fs.readFileSync(path.join(ROOT, 'layouts/guji/pian.html'), 'utf8');
const links = [...atlas.matchAll(/tab: '(\w+)'(?:, caseId: '(\w+)')?/g)].concat([...pian.matchAll(/xpUrl = "tab=(\w+)(?:&case=(\w+))?"/g)]);
check(links.length > 30 && links.every(m => tabs.includes(m[1]) && (!m[2] || m[2] === 'star')), `书页来的 ${links.length} 条链接都认得`);
check(Object.keys(DATA.ATLAS_TERMS).length === 31 && same(Object.keys(DATA.ATLAS_DIAGRAMS).sort(), ['013', '014', '057', '118', '133']), '术语小注 31 条、图 5 张，键没少', Object.keys(DATA.ATLAS_DIAGRAMS).join(' '));

// 10. 旧称不再出现（引擎里的旧字页上不显示，不算）
const OLD = /手术|双镜|侦探|排雷|心电图|公堂|开庭|站队|下注|投放|破局者|救兵|稳态|稳度|滤镜|鉴真|提交锁定|高压峰|解锁|沙盘|交互|恭喜|成功|过关|闯关|本关|这一关|第.关|阶段一|甲方|乙方/;
const pageFiles = fs.readdirSync(path.join(ROOT, 'static/xingping')).filter(f => f !== 'xp-engine.js');
for (const f of pageFiles) {
  const hit = fs.readFileSync(path.join(ROOT, 'static/xingping', f), 'utf8').split('\n').map((l, i) => [i + 1, l]).filter(x => OLD.test(x[1]));
  check(!hit.length, `没有旧称 ${f}`, hit.slice(0, 3).map(x => x[0] + ': ' + x[1].trim().slice(0, 60)).join(' | '));
}

// 11. 前端 JS 无语法错误
const jsFiles = pageFiles.filter(f => /\.js$/.test(f)).map(f => 'static/xingping/' + f).concat(['static/xingping/xp-engine.js', 'assets/js/qj/guji-atlas.js']);
const { execFileSync } = require('child_process');
for (const f of jsFiles) {
  try {
    execFileSync(process.execPath, ['--check', path.join(ROOT, f)], { stdio: 'pipe' });
    ok++;
    console.log('✓ 语法通过', f);
  } catch (e) {
    bad++;
    console.error('✗ 语法错误', f, e.stderr ? e.stderr.toString() : e.message);
  }
}
const html = fs.readFileSync(path.join(ROOT, 'static/xingping/index.html'), 'utf8');
check(pageFiles.filter(f => /\.(js|css)$/.test(f)).concat('xp-engine.js').every(f => html.includes('/xingping/' + f + '?v=')), '页里引齐了自己的脚本与样式');

console.log(`\n总计：通过 ${ok}，失败 ${bad}`);
if (bad) process.exit(1);
