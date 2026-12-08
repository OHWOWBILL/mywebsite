// 填词器自检：node scripts/tianci/check.js
// 拿苏轼《水调歌头·明月几时有》对定格：平仄应无一处不合，八个韵脚同在词林正韵第七部（平声）。
'use strict';
const fs = require('fs'), path = require('path');
const TC = require('../../static/tianci/tianci.js');
const dir = path.join(__dirname, '../../static/tianci');
const Z = TC.buildZi(JSON.parse(fs.readFileSync(path.join(dir, 'zi.json'), 'utf8')));
const PU = JSON.parse(fs.readFileSync(path.join(dir, 'pu.json'), 'utf8')).t;
let bad = 0;
const ok = (c, msg) => { if (!c) { bad++; console.log('✗ ' + msg); } };

const sdgt = PU['水调歌头'];
ok(sdgt && sdgt.length >= 8, '水调歌头 应有八体以上');
const dingIdx = sdgt.findIndex(f => f[1] === '定格');
ok(dingIdx >= 0, '水调歌头 应有定格');
const P = TC.parse(sdgt[dingIdx][2], sdgt[dingIdx][3]);
ok(P.n === 95, '定格应 95 字，得 ' + P.n);
ok(P.slots.filter(s => s.duan === 0).length === 48, '前段应 48 字');
const su = '明月几时有把酒问青天不知天上宫阙今夕是何年我欲乘风归去又恐琼楼玉宇高处不胜寒起舞弄清影何似在人间' +
  '转朱阁低绮户照无眠不应有恨何事长向别时圆人有悲欢离合月有阴晴圆缺此事古难全但愿人长久千里共婵娟';
const chars = [...su];
ok(chars.length === 95, '例词 95 字');
const R = TC.check(P, chars, Z, { yun: 'cl' });
const Rp = TC.check(P, chars, Z);
ok(R.toneBad === 0, '苏词平仄应全合，不合处：' + R.res.map((r, i) => r.ok === false ? TC.where(P, i) + r.ch : '').filter(Boolean).join(' '));
ok(R.unknown === 0, '例词应字字有收');
ok(R.groups.length === 1 && R.groups[0].bu === 7 && R.groups[0].idx.length === 8, '韵：一组八脚，第七部；得 ' + R.groups.map(g => g.bu + '/' + g.idx.length).join(','));
ok(R.rhymeBad === 0, '韵脚应无出韵');
// 平水韵：天年眠圆全娟属下平一先；寒（上平十四寒）、间（上平十五删）同在词林第七部，算通押
ok(Rp.groups[0].ym === '下平一先' && Rp.rhymeBad === 0 && Rp.rhymeTong === 2, '平水韵：一先为主，寒、间通押；得 ' + Rp.groups[0].ym + ' 出韵' + Rp.rhymeBad + ' 通押' + Rp.rhymeTong);
ok(R.res[15].ru === 'all' && R.res[15].ch === '阙', '「阙」是入声');
ok(TC.where(P, 15) === '前段第三句第六字', 'where：' + TC.where(P, 15));
// 改一个韵脚为「风」（第一部），应报出韵；改「青」为「白」（入声），应报平仄不合
const c2 = chars.slice(); c2[9] = '风'; c2[8] = '白';
const R2 = TC.check(P, c2, Z, { yun: 'cl' });
const R2p = TC.check(P, c2, Z);
ok(R2p.rhymeBad === 1, '平水韵下「风」也出韵');
ok(R2.rhymeBad === 1 && R2.groups[0].bad[0] === 9, '「风」应出韵');
ok(R2.res[8].ok === false, '「白」在平位应不合');
// 排版
const L = TC.layout(P, chars);
ok(L.split('\n')[0] === '明月几时有，把酒问青天。', '排版首行：' + L.split('\n')[0]);
ok(L.includes('\n\n转朱阁，低绮户，照无眠。'), '后段另起');
// 夹叶仄韵格：「去」「宇」叶仄
const jx = sdgt.findIndex(f => f[1] === '夹叶仄韵格');
const Pj = TC.parse(sdgt[jx][2], sdgt[jx][3]);
const Rj = TC.check(Pj, chars, Z, { yun: 'cl' });
ok(Rj.groups.length === 3 && Rj.groups[0].idx.length === 8 && Rj.groups[0].bu === 7, '夹叶格：平韵一组八脚，仄韵两组；得 ' + Rj.groups.map(g => g.kind + g.bu + '/' + g.idx.length).join(','));
// 全谱都能解析
let n = 0;
for (const k in PU) for (const f of PU[k]) { const p = TC.parse(f[2], f[3]); if (!p.n) bad++; n++; }
console.log(bad ? `✗ ${bad} 处不对` : `✓ 填词器：苏词对定格全合，${Object.keys(PU).length} 牌 ${n} 体都能解析`);
process.exit(bad ? 1 : 0);
