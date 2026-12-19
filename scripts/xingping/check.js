#!/usr/bin/env node
/* 《星平会海》交互演道台自动化校验：node scripts/xingping/check.js */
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

// 1. 建立真实段号索引
const paraMap = new Map();
for (const p of book.pian) {
  for (const para of p.p) {
    paraMap.set(`${p.slug}#${para.id}`, para.t);
  }
}

function checkRef(ref, where) {
  if (!ref) return;
  const key = `${ref.slug}#${ref.id}`;
  check(paraMap.has(key), `引文存在 [${where}] ${key}`);
}

// 2. 校验子平格局手术台（6 关：初始 formed、破局 broken、救应 rescued）
check(DATA.SURGERY_BAZI.length === 6, '子平手术台共 6 关');
for (const c of DATA.SURGERY_BAZI) {
  const initRes = ENG.evalBaziSurgery(c, {});
  check(initRes.status === 'formed', `[${c.id}] 初始态 formed`, initRes.status);
  for (const bid of c.breakIds) {
    const bRes = ENG.evalBaziSurgery(c, { breakId: bid });
    check(bRes.status === 'broken', `[${c.id}] 破格 ${bid} -> broken`, bRes.status);
    const rescues = c.rescueByBreak[bid] || [];
    check(rescues.length > 0, `[${c.id}] 破格 ${bid} 至少有一个救应`);
    for (const rid of rescues) {
      const rRes = ENG.evalBaziSurgery(c, { breakId: bid, rescueId: rid });
      check(rRes.status === 'rescued', `[${c.id}] ${bid}+${rid} -> rescued`, rRes.status);
    }
  }
  (c.refs || []).forEach(r => checkRef(r, `surgery:${c.id}`));
}

// 3. 校验星命阵法台（4 关）
check(DATA.SURGERY_STAR_TASKS.length === 4, '星命阵法台共 4 关');
DATA.SURGERY_STAR_TASKS.forEach(t => {
  checkRef(t.ref, `star:${t.id}`);
  const initEval = ENG.evalStarFormation(t.mingZhi, t.stars);
  check(!t.check(initEval), `[${t.id}] 初始态未提前通关`);
});
const clampTest = ENG.evalStarFormation(2, [
  { id: 'a', n: '日', kind: 'benign', zhi: 1 },
  { id: 'b', n: '月', kind: 'benign', zhi: 3 }
]);
check(clampTest.clampBenign === 2, '星命夹宫判定 clampBenign === 2');
const triTest = ENG.evalStarFormation(2, [
  { id: 'a', n: '木', kind: 'benign', zhi: 6 },
  { id: 'b', n: '金', kind: 'benign', zhi: 10 }
]);
check(triTest.trineBenign === 2 && triTest.score > clampTest.score, '有夹不如有拱：三方拱分 > 夹宫分', `${triTest.score} vs ${clampTest.score}`);

// 4. 校验双镜台（4 命题 × 4 预设 × 3 时差偏移）
check(DATA.MIRROR_LENSES.length === 4, '双镜台共 4 命题');
DATA.MIRROR_LENSES.forEach(l => {
  checkRef(l.starRef, `mirror:${l.id}:star`);
  checkRef(l.baziRef, `mirror:${l.id}:bazi`);
});
for (const p of DATA.MIRROR_PRESETS) {
  for (const dh of [-6, 0, 6]) {
    const ms = Date.UTC(p.y, p.mo - 1, p.d, p.h, p.mi) + dh * 3600e3;
    const dt = new Date(ms);
    const inp = { y: dt.getUTCFullYear(), mo: dt.getUTCMonth() + 1, d: dt.getUTCDate(), h: dt.getUTCHours(), mi: dt.getUTCMinutes(), tz: p.tz, lat: p.lat, lon: p.lon, male: p.sex === 'm' };
    const bz = BZ.chart(inp);
    const qz = QZ.chart(inp);
    check(bz && qz && bz.pillars.length === 4 && qz.stars.length === 11, `双镜联算 [${p.id} ${dh >= 0 ? '+' : ''}${dh}h]`);
    if (bz) {
      const az = BZ.analyze(bz);
      check(Array.isArray(az.wuxing) && az.wuxing.length === 5, `BZ.analyze 五行完整 [${p.id} ${dh}h]`);
    }
  }
}

// 5. 校验残盘侦探社（8 关）
check(DATA.DETECTIVE_CASES.length === 8, '残盘侦探社共 8 关');
for (const c of DATA.DETECTIVE_CASES) {
  checkRef(c.ref, `detective:${c.id}`);
  if (c.mode === 'pick') {
    check(c.options.length === 4 && c.options.filter(o => o.id === c.answer).length === 1, `[${c.id}] 四盘恰有 1 正解`);
  } else {
    check(c.choices.length === 4 && c.choices.filter(x => x.correct).length === 1, `[${c.id}] 补字恰有 1 正解`);
  }
}

// 6. 校验行限心电图与倒限排雷（5 关 + 宿宽之和 = 360°）
const tl = ENG.computeXiuTimeline(Date.UTC(2000, 0, 1, 12), 21);
check(Math.abs(tl.totalDeg - 360) < 1e-6, '28 宿总宽 = 360°', tl.totalDeg);
check(Math.abs(tl.segments.reduce((s, x) => s + x.spanYears, 0) - 80) < 1e-6, '行限总年限 = 80 岁');
check(DATA.LIMIT_SCENARIOS.length === 5, '倒限排雷共 5 关');
for (const sc of DATA.LIMIT_SCENARIOS) {
  checkRef(sc.ref, `limit:${sc.id}`);
  const pass = ENG.evalLimitMine(sc, sc.correctHazard, sc.correctRescue);
  check(pass.allOk, `[${sc.id}] 正解判定通过`);
}

// 7. 校验诸家公堂（5 案，无排盘起例类冲突）
check(DATA.COURT_CASES.length === 5, '诸家公堂共 5 案');
for (const c of DATA.COURT_CASES) {
  checkRef(c.sideA.ref, `court:${c.id}:A`);
  checkRef(c.sideB.ref, `court:${c.id}:B`);
  check(c.sideA.steps.length === 3 && c.sideB.steps.length === 3, `[${c.id}] 双方各含 3 步推理链`);
}

// 8. 检查前端 JS 文件无语法错误
const jsFiles = [
  'static/xingping/xp-data.js',
  'static/xingping/xp-engine.js',
  'static/xingping/mod-surgery.js',
  'static/xingping/mod-mirror.js',
  'static/xingping/mod-detective.js',
  'static/xingping/mod-limit.js',
  'static/xingping/mod-court.js',
  'static/xingping/app.js',
  'assets/js/qj/guji-atlas.js'
];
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

console.log(`\n总计：通过 ${ok}，失败 ${bad}`);
if (bad) process.exit(1);
