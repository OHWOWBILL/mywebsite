// 择日引擎自检：node scripts/zeri/check.js
// 锁住 static/zeri/zeri.js 现在的输出（2026-12-24 对着没改过的引擎录下）：读候选时间、逐刻打分、一段日子里找时辰、写成日历事项。
// 它靠 /fabao/tongshu.js 给日子打分、/qimen/core.js 给奇门断语，那两件动了口径，这里也会报，连带重录即可：
//   node scripts/zeri/check.js --record   印出现在的指纹，核过再抄回下面的 LOCK。
'use strict';
process.env.TZ = 'Asia/Tokyo';                       // 民用日、时辰都按本机时区；锁的是东京时间下的结果
const ZR = require('../../static/zeri/zeri.js');
const TS = require('../../static/fabao/tongshu.js');

const RECORD = process.argv.includes('--record');
let bad = 0;
const eq = (a, b, what) => { if (JSON.stringify(a) !== JSON.stringify(b)) { bad++; console.log('✗ ' + what + '\n  得 ' + JSON.stringify(a) + '\n  应 ' + JSON.stringify(b)); } };
const ok = (c, what) => { if (!c) { bad++; console.log('✗ ' + what); } };
const fnv = s => { let h = 0x811c9dc5; for (const ch of s) { h ^= ch.codePointAt(0); h = Math.imul(h, 0x01000193) >>> 0; } return h.toString(16).padStart(8, '0'); };
const p2 = n => String(n).padStart(2, '0');
const iso = d => `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())}T${p2(d.getHours())}:${p2(d.getMinutes())}`;
const at = s => new Date(s);
const f3 = v => (Math.round(v * 1000) / 1000).toString();
const why = L => L.map(x => x.t + f3(x.v) + (x.src || '')).join('、');

/* —— 一、读候选时间：几种写法、接上一行的月份、只写日子、写错的 —— */
const BASE = at('2026-12-24T12:00');
const read = s => ZR.parse(s, BASE).map(iso);
eq(read('11/18 20:00'), ['2026-11-18T20:00'], '月/日 时:分');
eq(read('１１月１８日（水）２０：００'), ['2026-11-18T20:00'], '全角、带星期');
eq(read('11/16 夕方'), ['2026-11-16T17:00'], '夕方按 17 点');
eq(read('明年 1/5 下午3点'), ['2027-01-05T15:00'], '过去两个月以上的算明年；下午三点');
eq(read('2027年2月4日 9時半\n18日（木）20:00\n19日 晚上'), ['2027-02-04T09:30', '2027-02-18T20:00', '2027-02-19T20:00'], '几行，后面只写日子的接上一行的年月');
eq(read('12-31 23:30、1-1 0:15；1.2 7pm'), ['2026-12-31T23:30', '2027-01-01T00:15', '2027-01-02T19:00'], '顿号分号隔开，跨年');
eq(read('3月3日'), ['2027-03-03T12:00'], '不写钟点按中午');
eq(read('2027-02-04 12am\n1/5 12pm\n10/20 朝'), ['2027-02-04T00:00', '2027-01-05T12:00', '2027-10-20T09:00'], '12am、12pm、朝');
eq(read('2/30 10:00\nhello'), [], '没有的日子、没写日子的，不收');

/* —— 二、逐刻打分 —— */
// 要紧的几刻：子时前后、交节前后、闰月、年头年尾、四离四绝杨公忌、岁破、表的两头
const EDGE = [
  '2026-12-24T22:59', '2026-12-24T23:00', '2026-12-24T23:30', '2026-12-25T00:30', '2026-12-25T00:59', '2026-12-25T01:00',
  '2026-02-04T04:30', '2026-02-04T05:01', '2026-02-04T05:03', '2026-02-04T23:10', '2027-02-04T10:45', '2027-02-04T10:47',
  '2026-12-07T09:00', '2026-12-22T05:40', '2026-12-22T06:10', '2026-06-21T17:20', '2026-06-21T17:30',
  '2023-04-01T09:00', '2025-08-01T15:00', '2028-07-01T21:00', '2027-02-05T23:45', '2027-02-06T00:15', '2027-02-06T08:00',
  '2026-12-31T23:30', '2027-01-01T00:15', '2027-01-01T11:00', '2026-11-03T13:00', '2026-11-06T09:00', '2026-12-21T17:00', '2026-12-28T07:00',
  '1901-01-31T12:00', '1949-10-01T15:00', '1988-07-10T09:00', '2099-12-30T19:00'
];
// 平常的日子：1984–2043 六十年里每隔 97 天取一刻，时辰轮着走
const MOMENTS = EDGE.slice();
for (let i = 0, t = Date.UTC(1984, 0, 3); t < Date.UTC(2044, 0, 1); i++, t += 97 * 864e5) {
  const d = new Date(t); MOMENTS.push(`${d.getUTCFullYear()}-${p2(d.getUTCMonth() + 1)}-${p2(d.getUTCDate())}T${p2((i * 5) % 24)}:${p2((i * 7) % 60)}`);
}
// 四种开法：日本历注关、开；填了出生年（冲本命、年命）的也各来一遍
const OPTS = [{ jp: false, sx: null, ming: null }, { jp: true, sx: null, ming: null }, { jp: false, sx: 7, ming: 1991 }, { jp: true, sx: 2, ming: 1986 }];
const line = e => [iso(e.date), e.ev.k, e.total, e.grade, e.dayScore, e.dayGrade, e.hour.name, e.hour.gz, e.hour.shen, e.hourScore, e.qm ? e.qm.grade + f3(e.qm.score) : '—', e.qmScore,
  e.day.gz.name, e.day.jianchu, e.day.shen, e.day.rokuyo, e.hourItems.map(x => x.t + x.v).join('、'), why(e.pros), why(e.cons), e.qm ? e.qm.lines.map(l => l.text).join('；') : ''].join('|');
const got = { eval: {}, search: {}, ics: '' };
let n = 0, grades = {};
TS.EVENTS.forEach(E => {
  let s = '';
  OPTS.forEach(o => MOMENTS.forEach(m => {
    const e = ZR.evalTime(at(m), Object.assign({ ev: E.k }, o));
    if (!e) { bad++; console.log('✗ 排不出', m, E.k); return; }
    s += line(e) + '\n'; n++; grades[e.grade] = (grades[e.grade] || 0) + 1;
    ok(e.grade === ZR.grade(e.total, o.jp), m + ' ' + E.k + ' 分档与总分对不上');
    ok(e.pros.every((x, i) => x.v > 0 && (!i || x.v <= e.pros[i - 1].v)) && e.cons.every((x, i) => x.v < 0 && (!i || x.v >= e.cons[i - 1].v)), m + ' ' + E.k + ' 理由没按轻重排');
  }));
  got.eval[E.k] = fnv(s);
});
// 23 点以后算次日子时：值神、时干支按次日日柱起
const late = ZR.evalTime(at('2026-12-24T23:30'), { ev: '面试' }), early = ZR.evalTime(at('2026-12-25T00:30'), { ev: '面试' });
eq([late.hour.name, late.hour.gz, late.hour.shen], [early.hour.name, early.hour.gz, early.hour.shen], '夜子时与次日早子时同一个时辰');
eq([4.7, 4.6, 1.2, 1.1, -3.3, -3.4, -6.1, -6.2, -6.8].map(s => ZR.grade(s, false)), ['上吉', '吉', '吉', '平', '平', '次', '次', '凶', '凶'], '分档（日本历注关）');
eq([-6.2, -6.8, -6.9].map(s => ZR.grade(s, true)), ['次', '次', '凶'], '分档（日本历注开）');
eq(ZR.evalTime(at('1899-01-04T09:00'), { ev: '面试' }), null, '节气表以前排不出');

/* —— 三、在一段日子里找：把「现在」钉在 2026-12-24 12:00 —— */
const now0 = Date.now;
Date.now = () => at('2026-12-24T12:00').getTime();
const WINS = { 全天: [0, 24], '9–22 点': [9, 22], 上午: [7, 12], 下午: [12, 18], 晚上: [18, 23] };
const from = new Date(2026, 11, 24), to = new Date(2027, 0, 6);
const brief = e => `${iso(e.date)} ${e.span.join('–')} ${e.hour.gz} ${e.grade}${e.total}`;
for (const w in WINS) for (const d of ['all', 'work', 'weekend']) for (const ev of ['面试', '嫁娶', '动土']) {
  const L = ZR.search(from, to, WINS[w], { ev, jp: true, sx: 7, ming: 1991 }, d);
  ok(L.every((e, i) => !i || e.total < L[i - 1].total || (e.total === L[i - 1].total && e.date >= L[i - 1].date)), w + ' ' + d + ' 没按分数排');
  ok(L.every(e => e.date.getTime() >= Date.now() - 3600e3 && e.span[1] - e.span[0] >= 1), w + ' ' + d + ' 列了过去的，或不足一小时的');
  ok(d === 'all' || L.every(e => [0, 6].includes(e.date.getDay()) === (d === 'weekend')), w + ' ' + d + ' 没按平日周末挑');
  got.search[[w, d, ev].join(' ')] = L.length + ':' + fnv(L.map(brief).join('\n'));
}
const top = ZR.search(from, to, [9, 22], { ev: '面试', jp: true, sx: null, ming: null }, 'all');
const TOP = top.slice(0, 5).map(brief);
// 年里换个地方再找一段：2027 年春节前后，签约，日本历注关
const top2 = ZR.search(new Date(2027, 1, 1), new Date(2027, 1, 12), [0, 24], { ev: '签约', jp: false, sx: null, ming: null }, 'all');
const TOP2 = top2.slice(0, 5).map(brief);
Date.now = now0;

/* —— 四、写成日历事项 —— */
got.ics = fnv(top.concat(EDGE.map(m => ZR.evalTime(at(m), { ev: '签约', jp: true }))).map(e => JSON.stringify(ZR.toEvent(e))).join('\n'));
const ev1 = ZR.toEvent(ZR.evalTime(at('2026-12-24T23:30'), { ev: '出行' }));
eq([ev1.title, new Date(ev1.start).toISOString(), new Date(ev1.end).toISOString()], ['出行旅行 · 吉（子时）', '2026-12-24T14:30:00.000Z', '2026-12-24T16:00:00.000Z'], '夜子时到次日一点');

const LOCK = {
  eval: {
    面试: 'f3ecef0b',
    考试: '90ca2e9e',
    签约: '6ad42669',
    开业: 'a66e2036',
    搬家: '9190ea6e',
    出行: '15cb7b7c',
    嫁娶: '2c7a663a',
    求医: '19d39b33',
    动土: '6bf54331',
    祭祀: 'a831e2c2'
  },
  search: {
    '全天 all 面试': '163:2c5c680a',
    '全天 all 嫁娶': '163:6d17ac8c',
    '全天 all 动土': '163:2023ec4c',
    '全天 work 面试': '115:bdd99276',
    '全天 work 嫁娶': '115:738925a1',
    '全天 work 动土': '115:b8211fce',
    '全天 weekend 面试': '48:87973305',
    '全天 weekend 嫁娶': '48:21ac384c',
    '全天 weekend 动土': '48:4a3555cb',
    '9–22 点 all 面试': '97:4448cef6',
    '9–22 点 all 嫁娶': '97:9db72bf3',
    '9–22 点 all 动土': '97:b8ccc5bb',
    '9–22 点 work 面试': '69:57db5607',
    '9–22 点 work 嫁娶': '69:d2906ea1',
    '9–22 点 work 动土': '69:24ebb918',
    '9–22 点 weekend 面试': '28:b937d80c',
    '9–22 点 weekend 嫁娶': '28:e7c3909d',
    '9–22 点 weekend 动土': '28:7f08581a',
    '上午 all 面试': '40:7f713a96',
    '上午 all 嫁娶': '40:30f3c434',
    '上午 all 动土': '40:26ca86ed',
    '上午 work 面试': '28:c13eeaf4',
    '上午 work 嫁娶': '28:2e5638e3',
    '上午 work 动土': '28:0ef2168d',
    '上午 weekend 面试': '12:0e5fc809',
    '上午 weekend 嫁娶': '12:4c055c20',
    '上午 weekend 动土': '12:504c52f1',
    '下午 all 面试': '56:9da759fc',
    '下午 all 嫁娶': '56:688e3a51',
    '下午 all 动土': '56:3f402381',
    '下午 work 面试': '40:b3f041d5',
    '下午 work 嫁娶': '40:27d8c1c6',
    '下午 work 动土': '40:806dff8b',
    '下午 weekend 面试': '16:6b0e1656',
    '下午 weekend 嫁娶': '16:5bc03656',
    '下午 weekend 动土': '16:72a5a519',
    '晚上 all 面试': '42:2d7d3886',
    '晚上 all 嫁娶': '42:a21b29a7',
    '晚上 all 动土': '42:2f9f9235',
    '晚上 work 面试': '30:7d608048',
    '晚上 work 嫁娶': '30:0b0c763b',
    '晚上 work 动土': '30:99065962',
    '晚上 weekend 面试': '12:57ee31c9',
    '晚上 weekend 嫁娶': '12:01ba7367',
    '晚上 weekend 动土': '12:b79de7a0'
  },
  ics: '7b461808',
  top: [
    '2026-12-24T11:00 11–13 丙午 上吉7.6',
    '2027-01-04T21:00 21–22 癸亥 上吉7.2',
    '2026-12-24T19:00 19–21 庚戌 上吉7',
    '2026-12-24T21:00 21–22 辛亥 上吉7',
    '2027-01-05T13:00 13–15 辛未 上吉5.7'
  ],
  top2: [
    '2027-02-01T19:00 19–21 戊戌 上吉9.8',
    '2027-02-01T23:00 23–24 庚子 上吉9.7',
    '2027-02-01T11:00 11–13 甲午 上吉8.6',
    '2027-02-08T05:00 5–7 乙卯 上吉7.9',
    '2027-02-01T07:00 7–9 壬辰 上吉7.7'
  ]
};
if (RECORD) {
  console.log(JSON.stringify(Object.assign({}, got, { top: TOP, top2: TOP2 }), null, 2).replace(/"([^"]+)":/g, (m, k) => /^[\w\u4e00-\u9fff]+$/.test(k) ? k + ':' : `'${k}':`).replace(/"/g, "'"));
} else {
  for (const k in got.eval) eq(got.eval[k], LOCK.eval[k], `「${k}」${MOMENTS.length} 刻 × ${OPTS.length} 种开法的打分与理由`);
  for (const k in got.search) eq(got.search[k], LOCK.search[k], `找时辰：${k}`);
  eq(got.ics, LOCK.ics, '日历事项');
  eq(TOP, LOCK.top, '面试，12/24–1/6，9–22 点，前五');
  eq(TOP2, LOCK.top2, '签约，2/1–2/12，全天，日本历注关，前五');
}
console.log(bad ? `✗ ${bad} 处不对` : `✓ 择日：${n} 刻打分与理由、${Object.keys(got.search).length} 组找时辰、日历事项都与录下的相同（${Object.keys(grades).map(g => g + grades[g]).join(' ')}）`);
// 嫁娶填了新娘出生年才有的那一层，另有一份对照讲义的自检，一并跑
try { require('child_process').execFileSync(process.execPath, [__dirname + '/nvming-check.js'], { stdio: 'inherit' }); } catch (e) { bad++; }
process.exit(bad ? 1 : 0);
