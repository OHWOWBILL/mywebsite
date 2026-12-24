// 梅花起卦自检：node scripts/meihua/check.js
// 起卦与画面同在 static/meihua/js/app.js 一个文件里，这里把起卦那几个函数取出来单跑，不开浏览器。
//   一、手推：六十四卦各动六爻，互、变、体用、生克另用一套写法算一遍，与页面里的逐一对上；三种起法的取数也照口诀重算
//   二、成例：《梅花易数》观梅占（革之咸）、牡丹占（姤之鼎）
//   三、旧录：golden.txt 是 2026-12-24 动页面之前录下的一批（时间、报数、随机、二选一），逐字相同；另有三段大样本只比摘要
// 口径经阁主点头改过，才重录：node scripts/meihua/check.js --record
process.env.TZ = 'Asia/Tokyo';
const fs = require('fs'), path = require('path'), vm = require('vm'), crypto = require('crypto');
const root = path.join(__dirname, '../../static'), GOLD = path.join(__dirname, 'golden.txt');
const read = f => fs.readFileSync(path.join(root, f), 'utf8');

/* —— 把页面脚本装进一个空壳里，只取函数，不碰页面 —— */
let seed = 1;                                             // 随机数换成可重放的一串
const draw = () => (seed = (Math.imul(seed, 1103515245) + 12345) >>> 0) >>> 3;
const box = { console, crypto: { getRandomValues: a => { for (let i = 0; i < a.length; i++) a[i] = draw(); return a; } }, document: { readyState: 'loading', addEventListener() {} } };
box.window = box;
box.QJ_LUNAR = require(path.join(root, 'fabao/lunar.js'));
box.QM_JIEQI = require(path.join(root, 'qimen/jieqi.js'));
vm.createContext(box);
vm.runInContext(read('meihua/data/hexagrams.js'), box);
vm.runInContext(read('meihua/data/yao.js'), box);
const src = read('meihua/js/app.js'), at = src.lastIndexOf("if (document.readyState === 'loading')");
if (at < 0) throw new Error('app.js 收尾那几行变了，取不到起卦函数');
const NAMES = ['castByTime', 'castByNumber', 'castRandom', 'readCast', 'judge', 'tiYong', 'relTo', 'monthLing', 'wangShuai', 'lunarLabel', 'TRIGRAMS'];
vm.runInContext(src.slice(0, at) + `window.__mh = { ${NAMES.join(', ')} };\n` + src.slice(at), box);
const M = box.__mh;

let bad = 0, ok = 0;
const eq = (a, b, what) => {
  if (JSON.stringify(a) === JSON.stringify(b)) { ok++; return true; }
  if (++bad <= 20) console.log('✗', what, '\n    得', JSON.stringify(a), '\n    应', JSON.stringify(b));
  return false;
};
const at_ = s => new Date(s);                             // 不带时区的写法按本机时间读

/* ================= 一、手推 ================= */
const GUA = '乾兑离震巽坎艮坤', WX = { 乾: '金', 兑: '金', 离: '火', 震: '木', 巽: '木', 坎: '水', 艮: '土', 坤: '土' };
const BITS = { 乾: '111', 兑: '110', 离: '101', 震: '100', 巽: '011', 坎: '010', 艮: '001', 坤: '000' };   // 自下而上
const nameOf = b => Object.keys(BITS).find(k => BITS[k] === b), ZHI = '子丑寅卯辰巳午未申酉戌亥', NEXT = { 木: '火', 火: '土', 土: '金', 金: '水', 水: '木' };
const rel = (ti, x) => ti === x ? '比和' : NEXT[x] === ti ? '生体' : NEXT[ti] === x ? '泄体' : NEXT[NEXT[ti]] === x ? '体克' : '克体';
const TY = { 比和: '体用比和', 生体: '用生体', 体克: '体克用', 泄体: '体生用', 克体: '用克体' }, YAO = '初二三四五上';
const wxOf = t => ({ mu: '木', huo: '火', tu: '土', jin: '金', shui: '水' })[t.wuxing];
const HEX = {}; box.HEXAGRAMS.forEach(h => { HEX[h.lines.join('')] = h; });
eq(Object.keys(HEX).length, 64, '六十四卦齐全');
eq(M.TRIGRAMS.map(t => t.name).join(''), GUA, '先天八卦数的次序');
eq(M.TRIGRAMS.map(t => t.lines.join('')), [...GUA].map(g => BITS[g]), '八卦爻画');
eq(M.TRIGRAMS.map(wxOf), [...GUA].map(g => WX[g]), '八卦五行');
const months = ['2026-02-20T12:00', '2026-04-20T12:00', '2026-05-20T12:00', '2026-08-20T12:00', '2026-11-20T12:00'];   // 寅辰巳申亥
for (let u = 1; u <= 8; u++) for (let l = 1; l <= 8; l++) for (let d = 1; d <= 6; d++) {
  const U = GUA[u - 1], L = GUA[l - 1], b = BITS[L] + BITS[U];
  const hu = b.slice(1, 4) + b.slice(2, 5), bian = b.slice(0, d - 1) + (b[d - 1] === '1' ? '0' : '1') + b.slice(d);
  const ti = d <= 3 ? U : L, yong = d <= 3 ? L : U, out = nameOf(d <= 3 ? bian.slice(0, 3) : bian.slice(3));
  const r = M.readCast({ upper: u, lower: l, dong: d }), what = `${U}${L}动${d}`;
  const yang = b[d - 1] === '1' ? '九' : '六';
  eq([r.ben.name, r.hu.name, r.bian.name], [HEX[b].name, HEX[hu].name, HEX[bian].name], what + ' 本互变');
  eq([r.benLines.join(''), r.bianLines.join('')], [b, bian], what + ' 爻画');
  eq([r.ti.name, r.yong.name, r.bianYong.name, r.huUp.name, r.huLow.name], [ti, yong, out, nameOf(hu.slice(3)), nameOf(hu.slice(0, 3))], what + ' 体用与互变经卦');
  eq(r.dongName, d === 1 ? '初' + yang : d === 6 ? '上' + yang : yang + YAO[d - 1], what + ' 爻题');
  eq(M.tiYong(r.ti, r.yong).text, TY[rel(WX[ti], WX[yong])], what + ' 体用');
  const j = M.judge(r, at_(months[d % 5]));
  eq([j.rb.t, j.ru.t, j.rl.t, j.rv.t], [yong, nameOf(hu.slice(3)), nameOf(hu.slice(0, 3)), out].map(x => rel(WX[ti], WX[x])), what + ' 各卦对体');
}
// 三种起法的取数：年支、月、日、时与报数照口诀重算（农历取自站内月表）
const mod = (n, k) => n % k || k;
const lunarOf = t => {                                    // 23 点起算次日
  const d = at_(t), n = d.getHours() === 23 ? new Date(d.getTime() + 36e5) : d, r = box.QJ_LUNAR.toLunar(n.getFullYear(), n.getMonth() + 1, n.getDate());
  return { y: (r.y - 4) % 12 + 1, m: r.m, d: r.d, h: Math.floor(((d.getHours() + 1) % 24) / 2) + 1 };
};
const step = (from, n, days, hours) => Array.from({ length: n }, (_, i) => { const d = at_(from); d.setDate(d.getDate() + i * days); d.setHours(d.getHours() + i * hours); const p = x => String(x).padStart(2, '0'); return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}`; });
step('1901-03-01T00:30', 400, 181, 5).forEach((t, i) => {
  const L = lunarOf(t), k = i % 3, s = L.y + L.m + L.d + k, c = M.castByTime(at_(t), k);
  eq([c.upper, c.lower, c.dong], [mod(s, 8), mod(s + L.h, 8), mod(s + L.h, 6)], '时间起卦 ' + t + ' 序' + k);
  const a = i * 7 + 1, b = i * 13 % 97 + 1, n = M.castByNumber(a, b, at_(t));
  eq([n.upper, n.lower, n.dong], [mod(a, 8), mod(b, 8), mod(a + b + L.h, 6)], `报数 ${a}、${b} ${t}`);
});

/* ================= 二、成例 ================= */
// 找到农历某年支某月某日对应的那一天，再按原书的时辰起卦
const findDay = (zhi, m, d, h) => { for (let y = 1950; y < 2090; y++) { if ((y - 4) % 12 !== ZHI.indexOf(zhi)) continue; for (let i = 0; i < 400; i++) { const x = new Date(y, 0, 20 + i), r = box.QJ_LUNAR.toLunar(x.getFullYear(), x.getMonth() + 1, x.getDate()); if (r.y === y && r.m === m && r.d === d && !r.leap) { x.setHours(h); return x; } } } };
const lie = (zhi, m, d, h) => { const r = M.readCast(M.castByTime(findDay(zhi, m, d, h))); return `${r.ben.name}${r.dongName}之${r.bian.name} 互${r.huUp.name}${r.huLow.name} 体${r.ti.name}用${r.yong.name}`; };
eq(lie('辰', 12, 17, 16), '泽火革初九之泽山咸 互乾巽 体兑用离', '观梅占：辰年十二月十七日申时');
eq(lie('巳', 3, 16, 6), '天风姤九五之火风鼎 互乾乾 体巽用乾', '牡丹占：巳年三月十六日卯时');

/* ================= 三、旧录 ================= */
const wx = t => t.name + wxOf(t);
const line = (tag, c, date) => {
  const r = M.readCast(c), j = M.judge(r, date);
  return [tag, `上${c.upper} 下${c.lower} 动${c.dong}`, `${r.ben.name}（${r.dongName}动） 互${r.hu.name} 变${r.bian.name}`, `${r.benLines.join('')} ${r.bianLines.join('')}`,
    `体${wx(r.ti)} 用${wx(r.yong)} ${j.ty.text}，${j.ty.verdict}`, `互${wx(r.huUp)}${j.ru.t}、${wx(r.huLow)}${j.rl.t} 变${wx(r.bianYong)}${j.rv.t}`,
    `${j.ling.zhi}月体${j.ws.t} ${j.score} ${j.lean}`, c.label, c.formula].filter(Boolean).join('｜');
};
// 子时前后、换日、年头年尾、闰月、节气交接、一千九百年起到两千一百年
const T = ['2026-12-24T19:04', '2026-12-24T22:59', '2026-12-24T23:00', '2026-12-24T23:59', '2026-12-25T00:00', '2026-12-25T00:59', '2026-12-25T01:00', '2026-12-31T23:30', '2027-01-01T00:10',
  '2027-02-05T22:59', '2027-02-05T23:00', '2027-02-06T00:30', '2027-02-07T12:00', '2030-02-02T12:00', '2030-02-03T12:00', '2030-02-04T12:00',
  '2025-07-24T12:00', '2025-07-25T12:00', '2025-08-22T23:20', '2025-08-23T12:00', '2023-03-22T08:00', '2023-04-19T21:00', '2033-12-22T09:00', '2033-12-21T23:05', '1984-11-23T10:00', '1987-07-26T15:00',
  '2026-02-04T05:01', '2026-02-04T05:03', '2026-02-04T06:03', '2026-03-05T22:58', '2026-03-05T23:00', '2026-06-21T12:00', '2026-08-07T20:41', '2026-08-07T20:44', '2026-12-07T06:53', '2026-12-07T12:00',
  '1991-05-07T08:50', '1900-01-31T06:00', '1911-10-10T19:00', '1949-10-01T15:00', '1966-05-16T03:00', '2000-01-01T00:00', '2000-02-29T13:00', '2012-12-21T18:00', '2024-02-29T17:00', '2099-12-31T23:59', '2100-12-31T11:00'];
const NUM = [[1, 1], [8, 8], [3, 5], [12, 34], [16, 24], [7, 100], [365, 2026], [2, 6], [99, 1], [64, 384]];
const rows = [];
T.forEach(t => rows.push(line('时间 ' + t, M.castByTime(at_(t)), at_(t))));
T.slice(0, 14).forEach(t => [1, 2].forEach(k => rows.push(line(`时间 ${t} 序${k}`, M.castByTime(at_(t), k), at_(t)))));
NUM.forEach(([a, b], i) => [T[0], T[(i * 5 + 2) % T.length]].forEach(t => rows.push(line(`报数 ${t}`, M.castByNumber(a, b, at_(t)), at_(t)))));
seed = 20261224;
for (let i = 0; i < 24; i++) rows.push(line('随机 ' + T[i], M.castRandom(), at_(T[i])));
// 大样本：时间每隔一阵取一刻、报数满铺、随机五千次，只记摘要
const sum = L => crypto.createHash('sha1').update(L.join('\n')).digest('hex');
const big = [
  ['时间 1900—2100 六千刻', step('1900-02-01T00:00', 6000, 12, 3).map((t, i) => line(t, M.castByTime(at_(t), i % 3), at_(t)))],
  ['报数 一至六十 × 十二时辰', [].concat(...Array.from({ length: 60 }, (_, a) => Array.from({ length: 60 }, (_, b) => { const d = at_('2026-06-21T00:00'); d.setHours((a + b * 5) % 24); return line('', M.castByNumber(a + 1, b + 1, d), d); })))],
  ['随机 五千次', (seed = 7, Array.from({ length: 5000 }, () => { const c = M.castRandom(); return `${c.upper}${c.lower}${c.dong}`; }))]
];
big.forEach(([k, L]) => rows.push(`摘要 ${k}｜${L.length}｜${sum(L)}`));

if (process.argv.includes('--record')) {
  fs.writeFileSync(GOLD, rows.join('\n') + '\n');
  console.log(`已录 ${rows.length} 行到 ${path.relative(process.cwd(), GOLD)}`);
} else {
  const old = fs.readFileSync(GOLD, 'utf8').trimEnd().split('\n');
  eq(rows.length, old.length, '旧录行数');
  old.forEach((x, i) => eq(rows[i], x, '旧录第 ' + (i + 1) + ' 行'));
}
console.log(bad ? `梅花：${bad} 处不对（${ok} 处对）` : `梅花：${ok} 处全对`);
process.exit(bad ? 1 : 0);
