#!/usr/bin/env node
// 秘传模式自查：丑年墨书神煞应落之宫（照阁主家传纸本），日干蓝书抽查。
// 用法：node scripts/bazi/michuan-check.js
'use strict';
const B = require('../../static/bazi/bazi.js'), M = require('../../static/bazi/michuan.js');
const Z = '子丑寅卯辰巳午未申酉戌亥';
let bad = 0;
const ok = (cond, msg) => { if (!cond) { bad++; console.log('✗', msg); } };

// 2009 己丑年，任取一日
const C = B.chart({ y: 2009, mo: 8, d: 20, h: 10, mi: 0, tz: 8, male: false }), A = B.analyze(C);
ok(C.pillars[0].name === '己丑', '年柱应为己丑：' + C.pillars[0].name);
const R = M.ring(C, A), at = z => R.cells[Z.indexOf(z)].mo;
const expect = {
  丑: '太岁 伏尸 的煞 剑锋 黄幡 华盖', 寅: '太阳 晦气 红鸾 孤辰 劫煞 天空', 卯: '丧门 披头 灾煞 囚狱 地丧',
  辰: '太阴 勾绞 贯索', 巳: '五鬼 官符 飞符 指背 天哭 三台 将星', 午: '死符 小耗 咸池 月德', 未: '岁破 大耗 阑干 地解 月空',
  申: '龙德 紫微', 酉: '破碎 浮沉 血刃', 戌: '卷舌 披麻 绞杀 寡宿 攀鞍 天德', 亥: '驿马 吊客 天狗', 子: '病符 六厄 岁合 陌越'
};
for (const z in expect) expect[z].split(' ').forEach(n => ok(at(z).includes(n), `${z}宫应有${n}（现有：${at(z).join(' ')}）`));

// 宫名：命宫起，逆布
const mg = B.parseGZ(A.minggong.name) % 12;
ok(R.cells[mg].gong === '命宫', '命宫落位');
ok(R.cells[(mg + 11) % 12].gong === '财帛', '财帛在命宫逆一位');
ok(R.cells[(mg + 1) % 12].gong === '相貌', '相貌在命宫顺一位');

// 己日：天乙子申、禄午、刃巳（帝旺）、文昌酉、福星未、太极丑未、国印寅、流霞午、红艳辰
const day = M.daySha(5, 5, 8), where = n => day.filter(s => s.name === n).map(s => Z[s.zhi]).join('');
[['天乙', '子申'], ['禄神', '午'], ['羊刃', '巳'], ['飞刃', '丑'], ['文昌', '酉'], ['福星', '未'], ['太极', '丑未'], ['国印', '寅'], ['流霞', '午'], ['红艳', '辰'], ['桃花', '午'], ['天医', '未'], ['血刃', '辰']]
  .forEach(([n, z]) => ok(where(n) === z, `己日巳支申月 ${n} 应在${z}，得${where(n)}`));

// 他年：五煞按本法，不随太岁（2008 戊子：血刃浮沉戌、披头辰、囚狱午、的煞巳）
const C2 = B.chart({ y: 2008, mo: 8, d: 20, h: 10, mi: 0, tz: 8, male: true }), R2 = M.ring(C2, B.analyze(C2));
ok(C2.pillars[0].name === '戊子', '年柱应为戊子：' + C2.pillars[0].name);
[['血刃', '戌'], ['浮沉', '戌'], ['披头', '辰'], ['囚狱', '午'], ['的煞', '巳']].forEach(([n, z]) => ok(R2.cells[Z.indexOf(z)].mo.includes(n), `子年 ${n} 应在${z}`));

// 每个神煞都有一句释义
for (let y = 2000; y < 2012; y++) {
  const Cy = B.chart({ y, mo: 3, d: 1 + (y % 20), h: 10, mi: 0, tz: 8, male: true });
  M.ring(Cy, B.analyze(Cy)).cells.forEach(c => { c.mo.forEach(n => ok(M.shi(n), '缺释义：' + n)); c.lan.forEach(n => ok(M.shi(n, true), '缺释义：' + n)); });
}

console.log(bad ? `${bad} 处不合` : '秘传模式：全部相合');
process.exit(bad ? 1 : 0);
