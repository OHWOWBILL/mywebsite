// 流年自检：node scripts/liunian/check.js
// 流年的算法写在 static/liunian/index.html 里（「—— 九宫 ——」到「—— 人 ——」那一段），这里按标记截出来用 vm 跑，
// 锁住 1984–2043 年（下元七、八运到九运末，正好一个六十甲子）的太岁、岁破、三煞、九宫飞星年盘、十二生肖与太岁的关系、本命星。
// 锁是 2026-12-24 对着没改过的页面录下的。入中的星取自 /kanyu/kanyu.js，它动了口径这里也会报：
//   node scripts/liunian/check.js --record   印出现在的指纹与样例，核过再抄回下面的 LOCK、SAMPLE。
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');
const ROOT = path.join(__dirname, '../../static');
const KY = require(path.join(ROOT, 'kanyu/kanyu.js'));

const RECORD = process.argv.includes('--record');
let bad = 0;
const eq = (a, b, what) => { if (JSON.stringify(a) !== JSON.stringify(b)) { bad++; console.log('✗ ' + what + '\n  得 ' + JSON.stringify(a) + '\n  应 ' + JSON.stringify(b)); } };
const ok = (c, what) => { if (!c) { bad++; console.log('✗ ' + what); } };
const fnv = s => { let h = 0x811c9dc5; for (const ch of s) { h ^= ch.codePointAt(0); h = Math.imul(h, 0x01000193) >>> 0; } return h.toString(16).padStart(8, '0'); };

/* —— 从页面里截出算法 —— */
const html = fs.readFileSync(path.join(ROOT, 'liunian/index.html'), 'utf8');
const cut = (a, b) => { const i = html.indexOf(a), j = html.indexOf(b, i + 1); if (i < 0 || j < 0) { console.log(`✗ 页面里找不到「${a}」到「${b}」这一段`); process.exit(1); } return html.slice(i, j); };
const MOD = (html.match(/const mod = \(a, n\) => .*;/) || [])[0];
ok(MOD, '页面里找不到取余的 mod');
const L = vm.runInNewContext(`(() => { 'use strict'; ${MOD}\n${cut('// —— 九宫 ——', '// —— 人 ——')}
  return { STAR, STAR_N, STAR_DO, PDIR, GRID, OPP, ZHI_P, starAt, SANSHA, SANSHA_Z, CHONG, HAI, PO, XING, SANHE, LIUHE, relOf, PHASE, bmStar }; })()`);

/* —— 逐年算 —— */
const GAN = '甲乙丙丁戊己庚辛壬癸', ZHI = '子丑寅卯辰巳午未申酉戌亥', SX = '鼠牛虎兔龙蛇马羊猴鸡狗猪';
const P9 = [1, 2, 3, 4, 5, 6, 7, 8, 9];
const year = Y => {
  const gz = ((Y - 4) % 60 + 60) % 60, z = gz % 12, C = KY.yearStar(Y);
  const at = n => P9.find(p => L.starAt(C, p) === n), dir = p => L.PDIR[p];
  const tai = L.ZHI_P[z], po = L.OPP[tai], sha = L.SANSHA(z), p5 = at(5);
  return {
    Y, z, C, name: GAN[gz % 10] + ZHI[z], tai, po, sha, p5,
    fang: `太岁${dir(tai)} 岁破${dir(po)} 三煞${dir(sha)}方${L.SANSHA_Z[sha]} 五黄${dir(p5)} 二黑${dir(at(2))}`,
    pan: [0, 3, 6].map(i => L.GRID.slice(i, i + 3).map(p => L.STAR[L.starAt(C, p)]).join('')).join(' '),
    rel: SX.split('').map((s, i) => { const r = L.relOf(i, z); return s + (r.tags.join('') || '平') + (r.bad ? '!' : ''); }).join(' '),
    bm: L.STAR[L.bmStar(Y)]
  };
};
const YEARS = Array.from({ length: 60 }, (_, i) => year(1984 + i));

/* —— 不靠锁也该成立的 —— */
YEARS.forEach(y => {
  const stars = P9.map(p => L.starAt(y.C, p));
  ok(new Set(stars).size === 9 && L.starAt(y.C, 5) === y.C, `${y.Y} 九宫九星不齐，或中宫不是入中的星`);
  ok(y.tai + y.po === 10 && y.tai !== 5, `${y.Y} 岁破不在太岁对宫`);
  const he = L.SANHE(y.z);                                         // 三煞在三合局旺神的对冲方
  ok(he.length === 3 && he.indexOf(y.z) >= 0 && y.sha === L.OPP[L.ZHI_P[he[1]]], `${y.Y} 三煞不在三合局的对方`);
  ok(L.bmStar(y.Y) === y.C, `${y.Y} 年生的本命星不是那年入中的星`);
});
for (let a = 0; a < 12; a++) for (let b = 0; b < 12; b++) {
  const strip = r => r.tags.map(t => t === '自刑' ? '刑' : t);
  ok(JSON.stringify(strip(L.relOf(a, b))) === JSON.stringify(strip(L.relOf(b, a))), `${SX[a]}与${SX[b]}：两头看的关系不一样`);
}
ok([1, 2, 3, 4, 5, 6, 7, 8, 9].every(n => L.STAR_N[n] && L.STAR_DO[n] && L.PHASE[n]), '九星名目、年运断语不齐');

/* —— 锁 —— */
const got = {
  方位: fnv(YEARS.map(y => y.Y + y.name + y.fang).join('\n')),
  年盘: fnv(YEARS.map(y => y.Y + y.pan).join('\n')),
  生肖: fnv(YEARS.map(y => y.Y + y.rel).join('\n')),
  本命星: fnv(YEARS.map(y => y.Y + y.bm).join('\n')),
  断语: fnv([L.STAR_N, L.STAR_DO, L.PHASE].map(x => JSON.stringify(x)).join('\n'))
};
const SHOW = [1984, 2003, 2023, 2026, 2043];
const sample = Y => { const y = year(Y); return [y.name, y.fang, y.pan, y.rel, y.bm].join('｜'); };

const LOCK = {
  方位: '643283fa',
  年盘: 'e3f16efd',
  生肖: '987edb7f',
  本命星: '9187f67f',
  断语: '16512976'
};
const SAMPLE = {
  1984: '甲子｜太岁北 岁破南 三煞南方巳午未 五黄东 二黑南｜六白二黑四绿 五黄七赤九紫 一白三碧八白｜鼠值! 牛六合 虎平 兔刑! 龙三合 蛇平 马冲! 羊害! 猴三合 鸡破! 狗平 猪平｜七赤',
  2003: '癸未｜太岁西南 岁破东北 三煞西方申酉戌 五黄东南 二黑北｜五黄一白三碧 四绿六白八白 九紫二黑七赤｜鼠害! 牛冲刑! 虎平 兔三合 龙平 蛇平 马六合 羊值! 猴平 鸡平 狗刑破! 猪三合｜六白',
  2023: '癸卯｜太岁东 岁破西 三煞西方申酉戌 五黄西北 二黑东｜三碧八白一白 二黑四绿六白 七赤九紫五黄｜鼠刑! 牛平 虎平 兔值! 龙害! 蛇平 马破! 羊三合 猴平 鸡冲! 狗六合 猪三合｜四绿',
  2026: '丙午｜太岁南 岁破北 三煞北方亥子丑 五黄南 二黑西北｜九紫五黄七赤 八白一白三碧 四绿六白二黑｜鼠冲! 牛害! 虎三合 兔破! 龙平 蛇平 马值自刑! 羊六合 猴平 鸡平 狗三合 猪平｜一白',
  2043: '癸亥｜太岁西北 岁破东南 三煞西方申酉戌 五黄东北 二黑中｜一白六白八白 九紫二黑四绿 五黄七赤三碧｜鼠平 牛平 虎破! 兔三合 龙平 蛇冲! 马平 羊三合 猴害! 鸡平 狗平 猪值自刑!｜二黑'
};

if (RECORD) {
  console.log('const LOCK = ' + JSON.stringify(got, null, 2).replace(/"([^"]+)":/g, '$1:').replace(/"/g, "'") + ';');
  console.log('const SAMPLE = {\n' + SHOW.map(Y => `  ${Y}: '${sample(Y)}'`).join(',\n') + '\n};');
  process.exit(0);
}
SHOW.forEach(Y => eq(sample(Y), SAMPLE[Y], `${Y} 年`));
Object.keys(got).forEach(k => eq(got[k], LOCK[k], `1984–2043 年的${k}`));
if (bad) { console.log(`流年：${bad} 处不对`); process.exit(1); }
console.log(`流年：1984–2043 年 ${YEARS.length} 年的方位、年盘、生肖、本命星全对`);
