// 「复制」的格式：头一行是「术名 · 时刻」，命部是「术名 · 名 · 乾造 · 生时」；往下是盘面。
// 纯文字，不带 Markdown 记号，没有的项不写，不附站名。用法：node scripts/fuzhi/check.js
'use strict';
const fs = require('fs'), path = require('path');
const ST = path.join(__dirname, '..', '..', 'static'), lib = f => require(path.join(ST, f));
let bad = 0;
const ok = (c, name) => { console.log((c ? '✓ ' : '✗ ') + name); if (!c) bad++; };

// 一、文字出自引擎文件的：排一局，看头一行与全文
global.window = global.window || {};
lib('meihua/data/hexagrams.js'); lib('meihua/data/yao.js');
const LR = lib('liuren/liuren.js'), JK = lib('jinkou/jinkou.js'), TY = lib('taiyi/taiyi.js'), DY = lib('dayan/dayan.js'), LQ = lib('lingqian/lingqian.js');
const QZ = lib('qizheng/qizheng.js'), HP = lib('hepan/hepan.js'), XM = lib('xingming/xingming.js'), TZ = lib('tizhi/tizhi.js');
const at = new Date(2026, 2, 5, 14, 20), when = '2026-03-05 14:20 周四', born = { y: 1991, mo: 5, d: 7, h: 8, mi: 50, tz: 9, lat: 35.68, lon: 139.69 };
const one = (name, w, male) => HP.person({ when: w, male, name, tz: 9, lon: 139.69, lat: 35.68 });
const ans = {}; TZ.Q.forEach((q, i) => { ans[q.id] = 1 + i % 5; });
const TEXT = [
  ['六壬', LR.text(LR.cast(at), {}), `大六壬 · ${when}`],
  ['金口诀', JK.text(JK.cast(at, {}), {}), `金口诀 · ${when}`],
  ['太乙', TY.text(TY.cast(at, 'hour')), `太乙神数 · ${when} · 时计`],
  ['大衍', DY.text(DY.read([7, 8, 9, 8, 7, 6], window.HEXAGRAMS, window.YAO_TEXT), { when }), `大衍筮法 · ${when}`],
  ['灵签，刚求得', LQ.text(LQ.set('guandi'), LQ.lot('guandi', 4), { when }), `灵签 · ${when}`],
  ['灵签，只是翻看', LQ.text(LQ.set('guandi'), LQ.lot('guandi', 4)), '灵签 · 关帝灵签 第四签'],
  ['七政', QZ.text(QZ.chart(born), { title: '七政四余 · 甲某 · 乾造 · 1991-05-07 08:50' }), '七政四余 · 甲某 · 乾造 · 1991-05-07 08:50'],
  ['合盘', HP.toText(HP.compare(one('甲某', '1991-05-07T08:50', true), one('乙某', '1993-11-20T21:10', false))), '合盘 · 甲某 × 乙某'],
  ['姓名', XM.toText(XM.analyzeName('诸葛亮')), '姓名 · 諸葛亮（诸葛亮）'],
  ['体质', TZ.summary({ v: TZ.verdict(TZ.scores(ans, 'f')), ans, sex: 'f', date: '2026-03-05 14:20' }), '体质辨识 · 2026-03-05 14:20 · 女']
];
TEXT.forEach(([n, t, head]) => {
  const L = t.split('\n');
  ok(L[0].startsWith(head), `${n}：${L[0]}`);
  const wrong = [/undefined|NaN|\[object/, /^#{1,6} |^- \*\*|\*\*/m, /潜蛟阁|ohwowbill/, /——/, /[ \u3000]$/m, /(，| · )$|：$(?!\n )/m].filter(re => re.test(t));
  ok(!wrong.length, `${n}：没有空项、记号与站名` + (wrong.length ? '，却有 ' + wrong.join(' ') : ''));
});

// 二、文字写在页面里的：头一行照同一个写法起
const page = d => fs.readFileSync(path.join(ST, d, d === 'meihua' ? 'js/app.js' : 'index.html'), 'utf8');
const HEAD = {
  liuyao: "F.headline('六爻'", bazi: "Fabao.headline('八字', C.name,", ziwei: "Fabao.headline('紫微斗数', C.name,", qizheng: "F.headline('七政四余', C.name,",
  xingpan: "F.headline('星盘', C.name,", hecan: "F.headline('星命合参', C.name,", jiuxing: "F.headline('九星气学',", zeri: "Fabao.headline('择日', E.name,", kanyu: "Fabao.headline('玄空飞星',",
  qimen: '`奇门 · ${fmt(c.date)} 周', meihua: "`梅花${two ? '二选一' : ''} · ${Fabao.fmt(c.date)} 周", changsheng: '`十二长生 · ${Fabao.stamp(when)}`', huangli: '`黄历 · ${r.key} ${r.week} 农历',
  liunian: '`流年 · ${o.Y}', ziwu: '`子午流注 · ${baseYmd()} 周', yunqi: '`五运六气 · ${R.y}'
};
Object.keys(HEAD).forEach(d => ok(page(d).split(HEAD[d]).length === 2, `${d} 头一行：${HEAD[d]}…`));

console.log(bad ? `${bad} 项不对` : '全部相合');
process.exit(bad ? 1 : 0);
