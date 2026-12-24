#!/usr/bin/env node
/* 《寓意草》古籍与寓意格物台自动化校验：node scripts/yuyicao/check.js */
'use strict';
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

const ROOT = path.join(__dirname, '..', '..');
const book = require(path.join(ROOT, 'data/guji/yu-yi-cao.json'));
const DATA = require(path.join(ROOT, 'static/yuyicao/yy-data.js'));
const ENG = require(path.join(ROOT, 'static/yuyicao/yy-engine.js'));

let ok = 0, bad = 0;
function check(cond, msg, detail) {
  if (cond) { ok++; console.log('✓', msg); }
  else { bad++; console.error('✗', msg, detail || ''); }
}

// 1. 校验 data/guji/yu-yi-cao.json 结构与完整性
check(Array.isArray(book.pian) && book.pian.length === 67, '《寓意草》共 67 篇', book.pian && book.pian.length);
const paraMap = new Map();
let htmlResidue = 0;
for (const p of book.pian) {
  check(/^\d{3}$/.test(p.slug), `篇号格式 [${p.slug}]`);
  for (const x of p.p) {
    const key = `${p.slug}#${x.id}`;
    if (paraMap.has(key)) check(false, `段落 ID 重复 ${key}`);
    paraMap.set(key, x.t);
    if (/<[^>]+>/.test(x.t)) htmlResidue++;
  }
}
check(htmlResidue === 0, '正文零残留 HTML 标签', htmlResidue);

function checkRef(ref, where) {
  if (!ref) return;
  const key = `${ref.slug}#${ref.id}`;
  check(paraMap.has(key), `引文存在 [${where}] ${key}`);
}

// 2. 校验 3 篇阁主随笔 guji: 挂钩
const posts = [
  'content/posts/yu-yi-cao-yi/index.md',
  'content/posts/yu-yi-cao-yuan-zhong-qing-shang/index.md',
  'content/posts/yu-yi-cao-yuan-zhong-qing-xia/index.md'
];
for (const rel of posts) {
  const txt = fs.readFileSync(path.join(ROOT, rel), 'utf8');
  const ats = [...txt.matchAll(/at:\s*"([^"]+)"/g)].map(m => m[1]);
  check(ats.length > 0, `随笔已挂钩 [${path.basename(path.dirname(rel))}]`);
  for (const at of ats) {
    const slug = at.split('-')[0];
    check(paraMap.has(`${slug}#${at}`), `随笔锚点存在 ${slug}#${at}`);
  }
}

// 3. 校验格物台全部引文
Object.entries(DATA.GEWU_REFS).forEach(([k, r]) => checkRef(r, `gewu:${k}`));
DATA.TIMELINE_CASES.forEach(c => (c.refs || []).forEach(r => checkRef(r, `timeline:${c.id}`)));
DATA.YIBING_CASES.forEach(c => checkRef(c.ref, `logic:${c.id}`));
DATA.CROSS_SIGNS.forEach(g => g.cases.forEach(c => checkRef(c.ref, `cross_sign:${g.id}`)));
DATA.CROSS_PRINCIPLES.forEach(g => g.cases.forEach(c => checkRef(c.ref, `cross_principle:${g.id}`)));

// 4. 校验物理/逻辑演算引擎边界
check(ENG.evalQuzei('surface', 'sweat').level === 'fit', '驱贼：表之表发汗为顺');
check(ENG.evalQuzei('surface', 'purge').harmInner === true, '驱贼：表之表强下波及深寝');
check(ENG.evalQuzei('bowel', 'sweat').harmInner === true, '驱贼：后门硬发汗波及深寝');
check(ENG.evalQuzei('gall', 'harmonize').level === 'fit', '驱贼：胆腑和解为顺');
check(ENG.evalQuzei('head', 'wine_rhubarb').level === 'fit', '驱贼：头颅酒浸大黄射高巅');

const ksGood = ENG.evalKanshui({ water: 60, yangRatio: 70, night: true, shellFreq: 40 });
check(ksGood.state === 'embraced', '坎水缸：七阳三阴夜服+适度介类 -> 阴平阳秘', ksGood.title);
const ksChaos = ENG.evalKanshui({ water: 55, yangRatio: 70, night: true, shellFreq: 90 });
check(ksChaos.fishChaos === true && ksChaos.state === 'chaos', '坎水缸：介类过渎触发鱼乱于下');
const ksYang = ENG.evalKanshui({ water: 25, yangRatio: 96, night: false, shellFreq: 0 });
check(ksYang.state === 'over_yang' && ksYang.floatHeight > ksGood.floatHeight, '坎水缸：纯阳蛮补反助浮越');

check(ENG.evalZhongzhou({ spleen: 25, purgeForce: 80 }).danger === true, '中州轴：脾虚猛泻为危');
check(ENG.evalZhongzhou({ spleen: 80, purgeForce: 70 }).level === 'fit', '中州轴：壮盛可泻');
check(ENG.evalRenShen({ qi: 25, sweat: 70, ginseng: 0, interiorExcess: false }).level === 'danger', '用参仪：气馁发汗邪缩入');
check(ENG.evalRenShen({ qi: 30, sweat: 70, ginseng: 45, interiorExcess: false }).level === 'fit', '用参仪：少佐人参托邪出表');
check(ENG.evalRenShen({ qi: 40, sweat: 50, ginseng: 55, interiorExcess: true }).level === 'danger', '用参仪：贼已至家闭门误补');

const c0 = DATA.YIBING_CASES[0];
check(ENG.evalLogicTree(c0, {}).status === 'refuted', '逻辑树：原案全项反证驳倒假说');
const allFlip = {};
c0.conditions.forEach(x => { allFlip[x.id] = true; });
check(ENG.evalLogicTree(c0, allFlip).status === 'confirmed', '逻辑树：全部翻转后假说成立');
const oneFlip = { [c0.conditions[0].id]: true };
check(ENG.evalLogicTree(c0, oneFlip).status === 'partial', '逻辑树：单项翻转 -> 边界混杂');

// 5. 校验 JS 语法
const jsFiles = [
  'static/yuyicao/yy-data.js',
  'static/yuyicao/yy-engine.js',
  'static/yuyicao/mod-gewu.js',
  'static/yuyicao/mod-timeline.js',
  'static/yuyicao/mod-logic.js',
  'static/yuyicao/mod-cross.js',
  'static/yuyicao/app.js',
  'scripts/guji/fetch-yuyicao.js'
];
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
