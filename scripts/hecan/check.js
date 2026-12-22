#!/usr/bin/env node
// 星命合参的核对：四实四空照《星平会海》008-006 的例子；四柱落宫与七政盘逐项对得上；流年两边同一年。
'use strict';
const fs = require('fs'), path = require('path');
const S = path.join(__dirname, '..', '..', 'static');
const BZ = require(path.join(S, 'bazi/bazi.js')), QZ = require(path.join(S, 'qizheng/qizheng.js')), HC = require(path.join(S, 'hecan/hecan.js'));
let ok = 0, bad = 0;
const check = (c, n) => { if (c) ok++; else { bad++; console.log('✗', n); } };
const Z = BZ.ZHI, pl = s => s.split(' ').map(n => { const i = BZ.parseGZ(n); return { idx: i, gan: i % 10, zhi: i % 12, name: n }; });

// 008-006：壬申年丁未月戊戌日甲寅时 → 空在戌、卯、辰、子；实在申、未、戌、寅
const x = HC.xushi(pl('壬申 丁未 戊戌 甲寅'));
check(x.kong.map(z => Z[z]).join('') === '戌卯辰子', '四空与书例不合：' + x.kong.map(z => Z[z]).join(''));
check(x.shi.map(z => Z[z]).join('') === '申未戌寅', '四实与书例不合');
check(x.at(Z.indexOf('戌')).s === '实' && x.at(Z.indexOf('戌')).kong[0] === '年', '戌宫年旬空、日支填实，应以实论');
check(x.at(Z.indexOf('卯')).s === '空' && x.at(Z.indexOf('午')).s === '', '卯空、午平');

// 039-072 书例的宫主：寅木、卯火、午太阳
check(['mu', 'huo', 'ri'].every((l, i) => QZ.LORD[Z.indexOf('寅卯午'[i])] === l), '宫主与书例不合');

// 逐盘自洽
const cases = [[2004, 9, 2, 12, 55, 8, 31.23, 121.47, true], [1990, 1, 20, 23, 30, 8, 25.03, 121.56, false], [1976, 7, 1, 5, 10, 9, 35.68, 139.69, true], [1955, 2, 4, 8, 0, 8, 39.9, 116.4, false]];
for (const [y, mo, d, h, mi, tz, lat, lon, male] of cases) {
  const inp = { y, mo, d, h, mi, tz, male }, P = BZ.chart(inp), C = QZ.chart({ ...inp, lat, lon, luoji: 'qing' }), H = HC.build(P, C), id = `${y}-${mo}-${d}`;
  check(H.rows.length === 5 && H.rows.slice(0, 4).every((r, i) => r.zhi === P.pillars[i].zhi && r.name === P.pillars[i].name), id + ' 四柱');
  check(H.rows[4].name === BZ.analyze(P).taiyuan.name, id + ' 胎元');
  check(H.rows.every(r => r.house === C.gongs[r.zhi].house && r.lord.id === QZ.LORD[r.zhi] && r.lord.zhi === C.byId[r.lord.id].zhi && r.stars.length === C.gongs[r.zhi].stars.length), id + ' 落宫与七政盘');
  check(H.keys[0].role === '命' && H.keys[0].id === C.mingZhu, id + ' 命主');
  const now = 2026, dy = P.yun.dayun.find(q => now >= q.startYear && now <= q.endYear), f = HC.flow(P, C, now, dy), g = HC.flow(P, C, now, dy, BZ.liuyue(now)[5]);
  check(f.name === '丙午' && f.sui.house === C.gongs[6].house && f.dx && f.xx && f.stars.length === 7, id + ' 流年');
  check(Z[f.kong] === '寅', id + ' 丙午年旬空（甲辰旬寅卯，阳年取寅）');
  check(f.rel.every(r => r.members.some(i => i >= 4)) && g.stars.length === 7, id + ' 流月');
  check(HC.flow(P, C, y - 1, null).dx === null, id + ' 生前不排限');
  check(!/undefined|NaN/.test(HC.text(P, C, H, f)), id + ' 文字');
}
// 紫微：时辰、四柱与八字同（日、时），十二宫按支对得上，流年命宫即太岁所在
global.self = global;
const ZW = require(path.join(S, 'ziwei/ziwei.js'));
for (const [y, mo, d, h, mi, tz, , lon, male] of cases) for (const sun of [false, true]) {
  const P = BZ.chart(Object.assign({ y, mo, d, h, mi, tz, male, zi: 'next' }, sun ? { lon } : {})), c = HC.zwChart(ZW, P), id = `紫微 ${y}-${mo}-${d}${sun ? ' 真太阳时' : ''}`;
  check(c.info.gz.join(' ') === P.pillars.map(p => p.name).join(' '), id + ' 四柱：' + c.info.gz.join(' ') + ' / ' + P.pillars.map(p => p.name).join(' '));
  check(c.palaces.every((p, i) => p.br === i && p.dx.length === 2) && c.palaces[c.ming].name === '命宫', id + ' 十二宫');
  const f = HC.zwFlow(ZW, c, 2026, null), g = HC.zwFlow(ZW, c, 2026, 3);
  check(f && f.layers.length === 2 && f.layers[1].br === 6 && f.layers[1].gan === '丙', id + ' 流年命宫在午');
  const dx = c.palaces[f.layers[0].br].dx;
  check(f.age >= dx[0] && f.age <= dx[1] && f.layers[0].label === '大限', id + ' 大限岁数');
  check(g.layers.length === 3 && g.layers[2].zhi === '巳', id + ' 四月建巳');
  check(f.layers.every(l => l.hua.length === 4 && l.hua.every(q => q.to >= 0)), id + ' 四化都有落处');
  check(!/undefined|NaN|null/.test(HC.zwText(ZW, P, c, g)), id + ' 文字');
  check(HC.zwFlow(ZW, c, y - 2, null) === null, id + ' 生前不排限');
}
// 页面引的本站文件都在
const html = fs.readFileSync(path.join(S, 'hecan/index.html'), 'utf8');
for (const m of html.matchAll(/(?:src|href)="(\/[^"?#]+\.(?:js|css|png))/g)) check(fs.existsSync(path.join(S, m[1])), '缺 ' + m[1]);
console.log(`合参：${ok} 过，${bad} 错`);
process.exit(bad ? 1 : 0);
