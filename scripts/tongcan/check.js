#!/usr/bin/env node
// 命簿引擎核对：时间点写法、合笔（后笔压前笔、删）、旧记迁入（不重复）、封与解
'use strict';
const assert = require('assert');
const path = require('path');
const TC = require(path.join(__dirname, '..', '..', 'static', 'tongcan', 'tongcan.js'));

let n = 0;
const ok = (c, m) => { assert.ok(c, m); n++; };
const eq = (a, b, m) => { assert.deepStrictEqual(a, b, m); n++; };

// 时间点
eq(TC.normAt('2026'), '2026');
eq(TC.normAt('2026-1'), '2026-01');
eq(TC.normAt('2026/11/21'), '2026-11-21');
eq(TC.normAt('2026-11-21 20:17'), '2026-11-21T20:17');
eq(TC.normAt('2026年11月21日'), '2026-11-21');
eq(TC.normAt('2026-13'), '');
eq(TC.normAt('明年'), '');
ok(TC.atKey('2026-11-21T20:17') > TC.atKey('2026-11-21') && TC.atKey('2026-11') > TC.atKey('2026'), '精度不同也能排');
ok(TC.overdue({ at: '2026-11' }, new Date(2026, 11, 1)) && !TC.overdue({ at: '2026-11' }, new Date(2026, 10, 30, 23)), '月末才算到期');
ok(TC.overdue({ at: '2020', due: '2026' }, new Date(2027, 0, 1)) && !TC.overdue({ at: '2020', due: '2026' }, new Date(2026, 11, 31)), '应期优先');

// 认人：生辰全同；校过时差几分的，同日同性别同名也认，有两位就不猜
const PP = [{ id: 'a', name: '甲', birth: { when: '1991-05-07T08:50', male: true } }, { id: 'b', name: '乙', birth: { when: '1991-05-07T21:00', male: true } }];
eq(TC.matchBirth(PP, { when: '1991-05-07T08:50', male: true }).id, 'a');
eq(TC.matchBirth(PP, { when: '1991-05-07T08:53', male: true, name: '甲' }).id, 'a');
eq(TC.matchBirth(PP, { when: '1991-05-07T08:53', male: false, name: '甲' }), null);
eq(TC.matchBirth(PP, { when: '1991-05-07T08:53', male: true }), null);
eq(TC.matchBirth(PP.concat([{ id: 'c', name: '甲', birth: { when: '1991-05-07T01:00', male: true } }]), { when: '1991-05-07T08:53', male: true, name: '甲' }), null);

// 事、理、验：旧记录的事由与细节接成「事」；事后补记的推演不计入应验；拆条不丢字
eq(TC.shi({ title: '入学', text: '搬家\n换城' }), '入学\n搬家\n换城');
eq(TC.shi({ text: '只有细节' }), '只有细节');
{
  const D = (y, m, d) => new Date(y, m - 1, d).getTime();
  const M = TC.merge([
    { op: 'e', id: 'a', t: D(2026, 1, 1), pid: 'p', kind: 'yu', at: '2026', scope: 'ln', text: '旧' },
    { op: 'e', id: 'a', t: D(2027, 2, 1), pid: 'p', kind: 'yu', at: '2026', scope: 'ln', text: '新', verdict: 'ying', tags: ['bazi', 'qizheng'], lei: 'qing' },
    { op: 'e', id: 'b', t: D(2027, 2, 1), pid: 'p', kind: 'yu', at: '2026', scope: 'ln', text: '补', verdict: 'ying', tags: ['bazi'] },
    { op: 'e', id: 'c', t: D(2027, 2, 1), made: D(2026, 3, 1), k: 1, pid: 'p', kind: 'yu', at: '2026', scope: 'ln', text: '拆出来的', verdict: 'ban', tags: ['bazi'], lei: 'cai' },
    { op: 'e', id: 'd', t: D(2026, 3, 1), pid: 'p', kind: 'yu', at: '2029', scope: 'ln', text: '未到' },
    { op: 'e', id: 'f', t: 5, pid: 'p', cid: 'c1', kind: 'yj', scope: 'yj', at: '', dim: '婚姻', text: '象' }
  ]);
  eq([M.entries.length, M.feats.length], [4, 1], '原局特征不混进纪事');
  ok(!TC.hindsight(M.byId.a) && TC.hindsight(M.byId.b) && !TC.hindsight(M.byId.c), '以头一回落笔的时刻论先后');
  const R = TC.stats(M.entries);
  eq([R.all, R.late, R.open], [{ n: 2, s: 1.5 }, 1, 1]);
  eq(R.rows.bazi[''], { n: 2, s: 1.5 }); eq(R.rows.bazi.cai, { n: 1, s: .5 }); eq(R.rows.qizheng.qing, { n: 1, s: 1 });
  eq(R.leis, ['qing', 'cai']);
}
// 整段贴入
{
  const D = TC.parseDraft(`一、原局总论
格局：伤官佩印
喜：水木
• 【家境、庇荫与财禄】
  ◦ 象/断：长辈庇荫；
财在暗处。
  ◦ 理法：原局合象多。
○ **【体貌】**
○ 象/断：体格壮。

二、关键大运与流年节点
### 2025 辛亥大运【凶】
- 断语：难以利己（自身难享其成）。
- 理法：寅亥化木。
2026 丙午年【平】
【自身状态】
断语：助力小。[cite: 3]
【感情】【凶】
断语：口角。
理法：午未合。
2026年会换工作
2031 辛亥年
- 甲事
- 【吉】乙事
- 丙事
甲午月【吉】
事：得一物。
验：确有
2024年3月 搬家`);
  eq(D.ping, { gj: '伤官佩印', xi: '水木' });
  eq(D.skip, ['一、原局总论', '二、关键大运与流年节点']);
  eq(D.items.map(x => [x.when && (x.when.dy || x.when.mgz || x.when.at || x.when.y), x.lab, x.jx, x.text, x.li]), [
    [null, '家境、庇荫与财禄', '', '长辈庇荫；\n财在暗处。', '原局合象多。'],
    [null, '体貌', '', '体格壮。', ''],
    ['辛亥', '', 'xiong', '难以利己（自身难享其成）。', '寅亥化木。'],
    [2026, '自身状态', 'ping', '助力小。', ''],
    [2026, '感情', 'xiong', '口角。', '午未合。\n2026年会换工作'],
    [2031, '', '', '甲事', ''], [2031, '', 'ji', '乙事', ''], [2031, '', '', '丙事', ''],
    ['甲午', '', 'ji', '得一物。', ''],
    ['2024-03', '', '', '搬家', '']]);
  eq([D.items[8].vnote, D.items[8].fact, D.items[8].when.y], ['确有', true, 2031]);
  eq(TC.parseDraft('随手一段话').items.length, 1);
  eq([TC.leiOf('感情'), TC.leiOf('自身状态')], ['qing', '']);
}
// 整段贴入：总纲、故事线、理法下再分几行、带日期的补记（人与内容都是编的）
{
  const src = `你按行星写的时候很顺，搬进来会散。
整理后：测试丙（占星原局）
一、盘面总纲（放「点评」头部）

* 能量分布：内多于外。
* 三巨头：
   * 日白羊 3 宫：“跑腿的人”。
   * 月摩羯 12 宫：“守门的人”。
* 跨体系对照（八字）：八字属食神格。

二、核心故事线（放网站「原局维度卡片」）
把笔记聚成两条，每条一张卡片：

* 【快慢拉扯：嘴快 vs 手慢】
   * 象/断：答应得快，动手得慢（事后又懊恼）。
   * 理法：
      * 嘴快：水星白羊 3 宫（抢话）。
      * 手慢：土星金牛 4 宫；对应八字甲己合。
* 【守门：独处】
   * 象/断：爱关门。
   * 理法：月亮摩羯 12 宫（独处）。

三、现实印证与动态补记（放网站「节点纪事 / 复盘区」）
讨论区里的几条评论，拆到时间里：

* 2025-05-06｜取象补注：以月为门。
* 2025/09/20｜现实锚定：所断“门”，应在搬家。

归档的两个建议
1. 分开处理
草稿照写。
这样对得上吗？`, D = TC.parseDraft(src);
  eq(D.ping.zong, '能量分布：内多于外。\n三巨头：\n· 日白羊 3 宫：“跑腿的人”。\n· 月摩羯 12 宫：“守门的人”。\n跨体系对照（八字）：八字属食神格。');
  const want = [
    [null, '快慢拉扯：嘴快 vs 手慢', '答应得快，动手得慢（事后又懊恼）。', '嘴快：水星白羊 3 宫（抢话）。\n手慢：土星金牛 4 宫；对应八字甲己合。'],
    [null, '守门：独处', '爱关门。', '月亮摩羯 12 宫（独处）。'],
    ['2025-05-06', '取象补注', '以月为门。', ''], ['2025-09-20', '现实锚定', '所断“门”，应在搬家。', '']];
  const got = d => d.items.map(x => [x.when && x.when.at, x.lab, x.text, x.li]);
  eq(got(D), want);
  eq(got(TC.parseDraft(src.replace(/^ +/gm, ''))), want, '复制时丢了缩进也一样');
  ok(D.items[2].fact && D.items[3].fact);
  eq(D.skip.length, 11); eq(TC.missing(src, [D.ping.zong, D.skip.join('')].concat(D.items.map(x => [x.lab, x.text, x.li, x.when && x.when.at].join('')))).replace(/[*.｜：:【】\/象断理法\-\d]/g, ''), '', '没收的都列在略去里');
  eq(D.items.map(x => TC.tagsIn(x.lab + x.text + x.li)), [['bazi', 'xingpan'], ['xingpan'], [], []]);
}
{
  const M = TC.merge([{ op: 'd', id: 'd', t: 1, pid: 'p', tag: 'xingpan', text: '草稿' }, { op: 'e', id: 'f', t: 1, pid: 'p', kind: 'yj', cid: 'c', tags: ['bazi', 'xingpan'] },
    { op: 'e', id: 'y2', t: 2, pid: 'p', fid: 'f', kind: 'jie', at: '2026-02-01', text: '乙' }, { op: 'e', id: 'y1', t: 3, pid: 'p', fid: 'f', kind: 'jie', at: '2025-02-01', text: '甲' }]);
  eq([M.drafts.length, M.entries.length, TC.proofs(M, 'f').map(e => e.text)], [1, 2, ['甲', '乙']]);
  eq([TC.hasTag(M.feats[0], 'xingpan'), TC.hasTag(M.feats[0], 'ziwei'), TC.hasTag({}, 'ziwei')], [true, false, true]);
}
eq(TC.pieces('甲\n\n 乙 \n丙'), ['甲', '乙', '丙']);
eq(TC.missing('甲乙 丙\n甲', ['丙甲', '甲乙']), '');
eq(TC.missing('甲乙丙', ['甲', '丙']), '乙');

// 合笔
const S = TC.merge([
  { op: 'p', id: 'a', t: 1, name: '甲' },
  { op: 'e', id: 'e1', t: 2, pid: 'a', kind: 'yu', at: '2027', title: '旧' },
  { op: 'e', id: 'e1', t: 5, pid: 'a', kind: 'yu', at: '2027', title: '新', verdict: 'ying' },
  { op: 'e', id: 'e2', t: 3, pid: 'a', kind: 'qian', at: '2020-05' },
  { op: 'x', id: 'e2', t: 4 },
  { op: 'e', id: 'e3', t: 6, pid: 'a', kind: 'jie', at: '2025-01-01' }
]);
eq(S.people.length, 1);
eq(S.entries.map(e => e.id), ['e1', 'e3'], '删去的不见，按时间点倒排');
eq(S.entries[0].title, '新', '同 id 取最晚一笔');

// 断事笔记：大运、流年、点评
const D = TC.merge([
  { op: 'e', id: 'd1', t: 1, pid: 'a', kind: 'qian', scope: 'dy', at: '2024', dy: '戊寅', text: '寅申冲开财官印库' },
  { op: 'e', id: 'l1', t: 1, pid: 'a', kind: 'yu', scope: 'ln', at: '2026', jx: 'ji', text: '寅午戌三合' },
  { op: 'e', id: 'l2', t: 2, pid: 'a', kind: 'jie', at: '2026-03-06', text: '卯月己酉日' },
  { op: 'c', id: 'c1', t: 3, pid: 'a', who: '自断', gj: '伤官格' },
  { op: 'c', id: 'c1', t: 4, pid: 'a', who: '自断', gj: '伤官格', xi: '水木' }
]);
eq(TC.dyNotes(D, 'a', 2024).map(e => e.id), ['d1'], '大运笔记');
eq(TC.yearNotes(D, 'a', 2026).map(e => e.id), ['l1', 'l2'], '流年笔记不混进大运，按时序');
eq(TC.yearNotes(D, 'a', 2024).length, 0, '大运那年不算流年笔记');
eq([D.comments.length, D.comments[0].xi], [1, '水木'], '点评取最晚一份');
eq(TC.matchBirth([{ id: 'a', birth: { when: '1991-05-07T08:50', male: true } }], { when: '1991-05-07T08:50' }).id, 'a', '按生辰认人');

// 流月、流日：2026-04-05 己酉日清明 02:40 交节，卯月辰月都选得到，归哪月以记下的 ym 为准
globalThis.BZ = require(path.join(__dirname, '..', '..', 'static', 'bazi', 'bazi.js'));
const kMao = BZ.liuyue(2026).findIndex(m => m.zhi === 3), dm = TC.monthDays(2026, kMao, 8);
eq([BZ.liuyue(2026)[kMao].name, dm[0].at], ['辛卯', '2026-03-05'], '卯月自惊蛰起');
eq([dm[dm.length - 1].at, dm[dm.length - 1].rd, dm[dm.length - 1].tail], ['2026-04-05', '己酉', true], '卯月己酉日 = 清明当天交节前');
eq(TC.monthDays(2026, kMao + 1, 8)[0].at, '2026-04-05', '辰月也从这天起');
eq(TC.flowOf({ at: '2026-04-05T01:00' }).ym, '辛卯'); eq(TC.flowOf({ at: '2026-04-05T12:00' }).ym, '壬辰');
eq(TC.flowOf({ at: '2027-01-20' }).y, 2026, '立春前归上一流年'); eq(TC.flowOf({ at: '2027-02-10' }).y, 2027);
const R = TC.merge([
  { op: 'e', id: 'm', t: 1, pid: 'a', scope: 'ly', at: '2026-03-05', to: '2026-04-04', y: 2026, ym: '辛卯' },
  { op: 'e', id: 'r', t: 1, pid: 'a', scope: 'lr', at: '2026-04-05', y: 2026, ym: '辛卯', rd: '己酉' },
  { op: 'e', id: 'c', t: 1, pid: 'a', scope: 'ly', at: '2027-01-05', to: '2027-02-03', y: 2026, ym: '辛丑' }
]);
eq(TC.monthNotes(R, 'a', 2026, '辛卯').map(e => e.id), ['m', 'r']);
eq(TC.yearNotes(R, 'a', 2026).map(e => e.id), ['m', 'r', 'c'], '丑月虽在次年公历，仍归本流年');
eq(TC.dayNotes(R, 'a', '2026-04-05').map(e => e.id), ['r']);
ok(!TC.overdue({ scope: 'dy', at: '2024' }, new Date(2026, 11, 22)) && TC.overdue({ scope: 'dy', at: '2024' }, new Date(2034, 0, 1)), '大运预判满十年才到期');
ok(!TC.overdue(R.byId.m, new Date(2026, 2, 20)) && TC.overdue(R.byId.m, new Date(2026, 3, 5)), '流月过完才到期');

// 迁入
const src = {
  people: [{ id: 'k1', name: '林测', when: '1991-05-07T08:50', male: true, tz: 9, lon: 139.69, lat: 35.69, city: '东京' }],
  events: { '1991-05-07|林测': [{ d: '2015-09-01', k: 'xue', n: '入学' }], '1990-01-01': [{ d: '2010-06-01', k: 'gong', n: '' }] },
  notes: { '1991-5-7-8:50|2019': '那年搬家' },
  blind: { '1991-5-7-8:50|2027|3': { year: 2027, month: 3, text: '春有远行', verdict: 'hit', actual: '去了东京', yong: '迁移（申）' } },
  retro: {}
};
const M = TC.migrate(src, [], 100);
const P = M.filter(o => o.op === 'p'), E = M.filter(o => o.op === 'e');
eq(P.length, 2, '林测一位，另有一位只知生日的');
ok(E.every(e => P.some(p => p.id === e.pid)), '每笔都挂在人上');
const me = P.find(p => p.name === '林测');
eq(E.filter(e => e.pid === me.id).length, 3, '校时事件、笔记、预记都归林测');
const yu = E.find(e => e.kind === 'yu');
eq([yu.at, yu.verdict, yu.vnote], ['2027-03', 'ying', '去了东京']);
const S2 = TC.merge(M);
eq(TC.migrate(src, S2.people, 200).filter(o => !S2.byId[o.id]).length, 0, '再迁一遍不重复');

// 八字推演的喜忌药：一人一盘一份，后写的盖过先写的
const S3 = TC.merge([{ op: 'm', id: 'xj-a-1', t: 1, pid: 'a', ge: 'sha', m: { dm: { 正官: 'xi' } } }, { op: 'm', id: 'xj-a-1', t: 2, pid: 'a', ge: 'sha', m: { dm: { 正官: 'xi', 正财: 'yao' } } }]);
eq(S3.marks.map(o => o.m.dm), [{ 正官: 'xi', 正财: 'yao' }], '喜忌药取后写的一份');

// 封与解
(async () => {
  const raw = globalThis.crypto.getRandomValues(new Uint8Array(32));
  const key = await TC.importKey(raw);
  const ops = [{ op: 'e', id: 'z', t: 1, title: '中文 ✓ 星命同参', text: 'x'.repeat(100000) }];
  const box = await TC.seal(key, ops);
  ok(!JSON.stringify(box).includes('星命'), '密文里没有明文');
  eq(await TC.open(key, box), ops, '解回原样');
  const name = TC.fileName(new Date(Date.UTC(2026, 11, 21, 16, 5, 9)));
  ok(/^20261221T160509-[a-z0-9]{1,4}$/.test(name), '文件名 ' + name);
  console.log('tongcan: ' + (n + 1) + ' 项通过');
})().catch(e => { console.error(e); process.exit(1); });
