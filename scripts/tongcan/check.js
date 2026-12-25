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
const PP = [{ id: 'a', name: '甲', birth: { when: '2004-12-08T20:17', male: true } }, { id: 'b', name: '乙', birth: { when: '2004-12-08T09:00', male: true } }];
eq(TC.matchBirth(PP, { when: '2004-12-08T20:17', male: true }).id, 'a');
eq(TC.matchBirth(PP, { when: '2004-12-08T20:20', male: true, name: '甲' }).id, 'a');
eq(TC.matchBirth(PP, { when: '2004-12-08T20:20', male: false, name: '甲' }), null);
eq(TC.matchBirth(PP, { when: '2004-12-08T20:20', male: true }), null);
eq(TC.matchBirth(PP.concat([{ id: 'c', name: '甲', birth: { when: '2004-12-08T01:00', male: true } }]), { when: '2004-12-08T20:20', male: true, name: '甲' }), null);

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
eq(TC.matchBirth([{ id: 'a', birth: { when: '2004-12-08T20:17', male: true } }], { when: '2004-12-08T20:17' }).id, 'a', '按生辰认人');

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
  people: [{ id: 'k1', name: '本人', when: '2004-12-08T20:17', male: true, tz: 8, lon: 121.56, lat: 25.03, city: '台北' }],
  events: { '2004-12-08|本人': [{ d: '2026-11-21', k: 'qing', n: '偶遇' }], '1990-01-01': [{ d: '2010-06-01', k: 'gong', n: '' }] },
  notes: { '2004-12-8-20:17|2019': '那年搬家' },
  blind: { '2004-12-8-20:17|2027|3': { year: 2027, month: 3, text: '春有远行', verdict: 'hit', actual: '去了东京', yong: '迁移（申）' } },
  retro: {}
};
const M = TC.migrate(src, [], 100);
const P = M.filter(o => o.op === 'p'), E = M.filter(o => o.op === 'e');
eq(P.length, 2, '本人一位，另有一位只知生日的');
ok(E.every(e => P.some(p => p.id === e.pid)), '每笔都挂在人上');
const me = P.find(p => p.name === '本人');
eq(E.filter(e => e.pid === me.id).length, 3, '校时事件、笔记、预记都归本人');
const yu = E.find(e => e.kind === 'yu');
eq([yu.at, yu.verdict, yu.vnote], ['2027-03', 'ying', '去了东京']);
const S2 = TC.merge(M);
eq(TC.migrate(src, S2.people, 200).filter(o => !S2.byId[o.id]).length, 0, '再迁一遍不重复');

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
  await huan();
  console.log('tongcan: ' + n + ' 项通过');
})().catch(e => { console.error(e); process.exit(1); });

// 换口诀：拿内存里的一座假仓库走一遍（口诀、原文都是编的，迭代次数调小免得慢）
async function huan() {
  globalThis.TC = TC;
  const HK = require(path.join(__dirname, '..', '..', 'static', 'tongcan', 'huankou.js'));
  const OLD = 'jia-kou-jue', NEW = 'xin de kou jue 12', enc = x => new TextEncoder().encode(x), dec = b => new TextDecoder().decode(b);
  const lockOf = salt => ({ iter: 1000, salt: TC.b64e(enc(salt)) });
  const A = lockOf('jia-yan-gong-yong'), P1 = lockOf('jia-yan-suo-ping-1'), P2 = lockOf('jia-yan-suo-ping-2');
  const keyOf = async (pw, L) => (await TC.stretch(pw, L)).key;
  const box = async (pw, id, L, txt) => Object.assign({ id: id }, L, await TC.sealRaw(await keyOf(pw, L), enc(txt)));
  const page = b => '<!DOCTYPE html>\n<script>\n  var BOX = ' + JSON.stringify(b) + ';\n  var K = "$&";\n</script>\n';
  const note = async (pw, ops) => TC.fileText(await TC.seal(await keyOf(pw, A), ops));
  const J = b => JSON.stringify(b) + '\n';
  const make = async () => ({
    'static/suo1/index.html': page(await box(OLD, 'suo1', P1, '<p>第一张 $1</p>')),
    'static/suo2/index.html': page(await box(OLD, 'suo2', P2, '<p>第二张</p>')),
    'static/suo3/index.html': page(await box('ling-yi-ge', 'suo3', P2, '<p>别的口诀</p>')),
    'static/ziwei/dingshi.json': J(await box(OLD, 'dupan', A, 'window.A = 1')),
    'static/bazi/dupan.json': J(await box(OLD, 'dupan', A, 'window.B = 2')),
    'static/bazi/index.html': '<p>没上锁的页</p>\n', 'static/tianci/zi.json': '{"id":1}\n', 'README.md': 'x\n',
    'data/tongcan/a.json': await note(OLD, [{ op: 'e', id: 'a', t: 1, text: '第一笔' }]),
    'data/tongcan/b.json': await note(OLD, [{ op: 'e', id: 'b', t: 2, text: '第二笔' }])
  });
  // 假仓库：对象按内容编号；trip(方法, 路径, 仓库) 可以在半路使绊子
  function repo(files, trip) {
    const sha = x => require('crypto').createHash('sha1').update(x).digest('hex'), O = {}, put = x => { const k = sha(JSON.stringify(x)); O[k] = x; return k; };
    const R = { files: files, writes: 0, commit(f, m) { R.files = f; R.head = put({ m: m, tree: put(f), up: R.head || '' }); } };
    R.commit(files, '起头');
    R.get = async (url, o) => {
      const at = url.replace('https://api.github.com/repos/' + TC.REPO + '/git/', ''), b = o.body && JSON.parse(o.body);
      const say = (v, st) => ({ ok: !st, status: st || 200, headers: { get: () => null }, json: async () => v, text: async () => v });
      const t = trip && trip(o.method, at, R);
      if (t) return say({}, t);
      if (o.method !== 'GET') R.writes++;
      let m;
      if (at === 'ref/heads/main') return say({ object: { sha: R.head } });
      if ((m = /^commits\/(\w+)$/.exec(at))) return say({ tree: { sha: O[m[1]].tree } });
      if ((m = /^trees\/(\w+)\?recursive=1$/.exec(at))) { const T = O[m[1]]; return say({ tree: Object.keys(T).map(p => ({ path: p, mode: '100644', type: 'blob', sha: put(T[p]) })) }); }
      if ((m = /^blobs\/(\w+)$/.exec(at))) return say(O[m[1]]);
      if (at === 'trees') { const T = Object.assign({}, O[b.base_tree]); b.tree.forEach(f => { T[f.path] = f.content; }); return say({ sha: put(T) }); }
      if (at === 'commits') return say({ sha: put({ m: b.message, tree: b.tree, up: b.parents[0] }) });
      if (at === 'refs/heads/main') { if (O[b.sha].up !== R.head) return say({}, 422); R.head = b.sha; R.files = O[O[b.sha].tree]; return say({}); }
      throw new Error('没想到的请求 ' + o.method + ' ' + at);
    };
    return R;
  }
  const run = (R, was, now) => HK.change({ token: 't', was: was, now: now, get: R.get }).catch(e => e.message + (e.status || ''));
  const plain = async (R, f, pw, L) => { const X = HK.read(f, R.files[f]); return TC.openRaw(await keyOf(pw, L || X.box), X.box).then(dec, () => null); };

  // 一、照常换：五处一起换，原文一字不差，外框与没上锁的不动，别的口诀封的留着
  const F0 = await make(), R1 = repo(F0), r1 = await run(R1, OLD, NEW);
  eq([r1.page, r1.data, r1.note, r1.other], [2, 2, 2, 1], '各换几份');
  eq([await plain(R1, 'static/suo1/index.html', NEW), await plain(R1, 'static/suo2/index.html', NEW), await plain(R1, 'static/bazi/dupan.json', NEW)], ['<p>第一张 $1</p>', '<p>第二张</p>', 'window.B = 2'], '新口诀解得开，原文不变');
  eq([await plain(R1, 'static/suo1/index.html', OLD), await plain(R1, 'data/tongcan/a.json', OLD, A)], [null, null], '旧口诀打不开了');
  eq((await TC.open(await keyOf(NEW, A), JSON.parse(R1.files['data/tongcan/b.json'])))[0].text, '第二笔');
  const shell = t => t.replace(/var BOX = .*/, '');
  eq(shell(R1.files['static/suo1/index.html']), shell(F0['static/suo1/index.html']), '锁屏外框一字不动');
  eq(['static/suo3/index.html', 'static/bazi/index.html', 'static/tianci/zi.json', 'README.md'].filter(f => R1.files[f] !== F0[f]), [], '不该动的没动');
  eq(R1.writes, 3, '一个提交送完');
  eq(r1.sites.map(s => s.url + ' ' + s.ls).sort(), ['/bazi/dupan.json lock_key_mingbu', '/suo1/ lock_key_suo1', '/suo2/ lock_key_suo2', '/ziwei/dingshi.json lock_key_mingbu'], '这台设备要换的钥匙');
  const s1 = r1.sites.find(s => s.url === '/suo1/');
  eq(dec(await TC.openRaw(await TC.importKey(TC.b64d(s1.raw)), HK.read('static/suo1/index.html', R1.files['static/suo1/index.html']).box)), '<p>第一张 $1</p>', '记下的钥匙开得了新锁');
  const at = f => 'static' + f + (f.endsWith('/') ? 'index.html' : ''), web = F => async u => ({ text: async () => F[at(u)] });
  eq([await HK.live(r1.sites, web(F0)), await HK.live(r1.sites, web(R1.files))], [false, true], '站点重建前后分得清');

  // 二、口诀不对、没有权限、断线：仓库原样
  eq([await run(R1, OLD, NEW), await run(R1, 'cuo-de', 'ye shi cuo de 9')], ['same', 'pw'], '再换一遍没有可换的；旧口诀不对就停');
  const R2 = repo(await make(), (m, at) => m === 'POST' && at === 'trees' ? 403 : 0), h2 = R2.head;
  eq([await run(R2, OLD, NEW), R2.head === h2], ['gh403', true], '钥匙没给写权限');

  // 三、正换着，别的设备又落了一笔：照新的样子重来，那一笔也换上
  let once = 0;
  const late = await note(OLD, [{ op: 'e', id: 'c', t: 3, text: '半路来的' }]);
  const R3 = repo(await make(), (m, at, R) => { if (m === 'PATCH' && !once++) R.commit(Object.assign({}, R.files, { 'data/tongcan/c.json': late }), '添一笔'); return 0; });
  eq((await run(R3, OLD, NEW)).note, 3, '三笔都换了');
  eq((await TC.open(await keyOf(NEW, A), JSON.parse(R3.files['data/tongcan/c.json'])))[0].text, '半路来的');

  // 四、送到了，回话却丢了：认得出其实成了
  const R4 = repo(await make()), g4 = R4.get;
  let cut = 0;
  R4.get = async (u, o) => { const r = await g4(u, o); if (o.method === 'PATCH' && !cut++) throw new Error('断'); return r; };
  eq((await run(R4, OLD, NEW)).page, 2, '回话丢了也算数');

  // 五、换过以后又来了旧钥匙封的一笔：拿旧口诀与现在的口诀，只补换这一笔
  R1.commit(Object.assign({}, R1.files, { 'data/tongcan/d.json': await note(OLD, [{ op: 'e', id: 'd', t: 4, text: '迟到的' }]) }), '添一笔');
  const keep = R1.files['data/tongcan/a.json'], r5 = await run(R1, OLD, NEW);
  eq([r5.page, r5.data, r5.note, r5.sites.length, R1.files['data/tongcan/a.json'] === keep], [0, 0, 1, 0, true], '只补换迟到的');

  // 六、新口诀的起码要求
  eq(['12345678', '123456789012', 'aaaaaaaaaaaaaa', ' shi er wei yi shang', '十二位以上的汉字口诀行不行'].map(x => !!HK.weak(x)), [true, true, true, true, true]);
  eq(HK.weak(NEW), '');
}
