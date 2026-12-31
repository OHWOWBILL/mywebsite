// 从格自检：node scripts/cong/check.js
// 一、引《星平会海》的字句与 data/guji 逐字相同；二、真假的分界对着任铁樵所举命造；三、病药、喜忌、运程；四、药神进破与救。
'use strict';
const B = require('../../static/bazi/bazi.js'), K = require('../../static/bazi/cong.js'), T = require('../../static/bazi/tuiyan.js');
const book = require('../../data/guji/xing-ping-hui-hai.json');
let ok = 0, bad = 0;
const eq = (a, b, what) => { if (JSON.stringify(a) === JSON.stringify(b)) ok++; else { bad++; console.log('✗', what, '得', JSON.stringify(a), '应', JSON.stringify(b)); } };
const C = s => ({ pillars: s.split(' ').map(n => { const g = B.GAN.indexOf(n[0]), z = B.ZHI.indexOf(n[1]); return { gan: g, zhi: z, idx: B.gzIdx(g, z), name: n }; }), male: true });
const gz = n => B.gzIdx(B.GAN.indexOf(n[0]), B.ZHI.indexOf(n[1]));

const para = {}; book.pian.forEach(p => p.p.forEach(x => { para[x.id] = x.t; }));
Object.values(K.BOOKS).flat().concat(K.BING_BOOK, Object.values(K.LINES).flat().map(x => ({ id: x[0], q: x[1] }))).filter(x => x.id)
  .forEach(x => x.q.split('……').forEach(q => eq((para[x.id] || '').includes(q), true, `原文 ${x.id} ${q}`)));

// 从儿「甲午 丁丑 甲午 丙寅」食伤不在提纲，从官「乙卯 己卯 戊辰 癸亥」坐辰有本气根，书中照样取从，本页只报根印，记作例外
const odd = ['甲午 丁丑 甲午 丙寅', '乙卯 己卯 戊辰 癸亥', '壬寅 辛亥 辛亥 壬辰'];
K.ORDER.forEach(t => K.CASES[t].forEach(c => { if (!odd.includes(c.p)) eq(K.scan(C(c.p), t).lv, c.jia ? '假' : '真', K.TYPES[t].n + ' ' + c.p); }));
eq(K.scan(C(odd[1]), 'sha').lv, '难', '本气根未伤');

const zu = (s, t) => { const m = K.mapOf(C(s), t); return Object.keys(K.ZU).map(z => z + (m[K.ZU[z][0]] || '-')).join(' '); };
eq(zu('辛巳 辛丑 乙酉 乙酉', 'sha'), '印ji 比ji 食ji 财xi 官xi', '从杀无活印、无食伤：财只是喜');
eq(zu('壬申 己酉 甲申 庚午', 'sha'), '印ji 比ji 食ji 财yao 官xi', '从杀透印：财为药，所从之官杀仍为喜');
eq(zu('丙寅 庚寅 壬午 乙巳', 'cai'), '印ji 比ji 食yao 财xi 官-', '从财见官杀透：食伤为药'.replace('透', ''));
// 流通：盘有食伤才有这一取，食伤为药，所从仍喜
const zl = s => { const m = K.mapOf(C(s), 'sha', true); return Object.keys(K.ZU).map(z => z + (m[K.ZU[z][0]] || '-')).join(' '); };
eq(zl('庚申 甲申 甲午 壬申'), '印ji 比ji 食yao 财yao 官xi', '从杀流通：食伤为药，透印则财也是药');
eq(zu('庚申 甲申 甲午 壬申', 'sha'), '印ji 比ji 食ji 财yao 官xi', '同一盘顺杀：食伤仍忌');
eq([K.tong(C('辛巳 辛酉 乙酉 辛丑'), 'sha') !== null, K.tong(C('辛酉 辛丑 乙酉 辛丑'), 'sha'), zl('辛酉 辛丑 乙酉 辛丑')], [true, null, zu('辛酉 辛丑 乙酉 辛丑', 'sha')], '盘无食伤就没有流通');
eq(K.liyou(C('庚申 甲申 甲午 壬申'), 'sha').find(z => z.zu === '食').gan.map(g => g.rel), ['克年干庚（七杀）', '合时干壬（偏印），克年干庚（七杀）'], '丙、丁与天干的合克');
const sha = C('辛巳 辛丑 乙酉 乙酉'), m = K.mapOf(sha, 'sha');
eq([K.luck(sha, 'sha', m, gz('戊戌')).tag, K.luck(sha, 'sha', m, gz('乙未')).note, K.luck(sha, 'sha', m, gz('丙申')).tag, K.luck(sha, 'sha', m, gz('甲寅')).tag + K.luck(sha, 'sha', m, gz('甲寅')).note], ['顺', '微根', '杂', '逆得根'], '运程');

const c = B.chart({ y: 1949, mo: 10, d: 1, h: 15, mi: 0, tz: 8, male: true }), A = B.analyze(c);
const p = T.evalPerspective(c, A, c.pillars[2].gan, { 正财: 'yao', 正印: 'ji' }, [], false);
eq([p.active, p.natalRescues.some(x => x.includes('药神') && x.includes('制伏忌神'))], [true, true], '药神制忌写进「救」');
eq(T.hasAnyMark({ 正财: 'yao' }), true, '只标药也算标了');

console.log(`从格自检：${ok} 项通过${bad ? `，${bad} 项不合` : ''}`);
process.exit(bad ? 1 : 0);
