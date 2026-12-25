// 子午流注自检：node scripts/ziwu/check.js
// 页面里的算法（static/ziwu/index.html 从「const HR」到 compute() 收尾那一段：时段、五鼠遁、换日、逐时辰取刻、四法合算）按标记截出来用 vm 跑；
// 日柱、时柱取自 /fabao/fabao.js，四法的表与推法取自 /ziwu/liuzhu.js，哪一处动了口径这里都会报。
// 锁住 2026 年元旦起六十日（正好一轮六十甲子，阳日阴日各三十）逐时辰七百二十刻，外加换日、换时辰、年头年尾、闰日的边上，2026-12-25 对着没改过的页面录下：
//   node scripts/ziwu/check.js --record   印出现在的指纹与样例，核过再抄回下面的 LOCK、SAMPLE。
'use strict';
process.env.TZ = 'UTC';                      // 只用本地年月日时，哪个时区都一样；定死一个，免得撞上夏令时的缺口
const fs = require('fs'), path = require('path'), vm = require('vm');
const ROOT = path.join(__dirname, '../../static');
const L = require(path.join(ROOT, 'ziwu/liuzhu.js')), { GAN, ZHI, JING } = L;

const RECORD = process.argv.includes('--record');
let bad = 0;
const eq = (a, b, what) => { if (JSON.stringify(a) !== JSON.stringify(b)) { bad++; console.log('✗ ' + what + '\n  得 ' + JSON.stringify(a) + '\n  应 ' + JSON.stringify(b)); } };
const ok = (c, what) => { if (!c) { bad++; console.log('✗ ' + what); } };
const fnv = s => { let h = 0x811c9dc5; for (const ch of s) { h ^= ch.codePointAt(0); h = Math.imul(h, 0x01000193) >>> 0; } return h.toString(16).padStart(8, '0'); };
const pad = n => String(n).padStart(2, '0');
const ymd = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

/* —— 截出算法 —— */
const cut = (f, a, b, tail) => {
  const s = fs.readFileSync(path.join(ROOT, f), 'utf8'), i = s.indexOf(a), j = s.indexOf(b, i + 1);
  if (i < 0 || j < 0) { console.log(`✗ ${f} 里找不到「${a}」到「${b}」这一段`); process.exit(1); }
  return s.slice(i, tail ? s.indexOf(tail, j) + tail.length : j);
};
const dayHour = vm.runInNewContext(`(() => { 'use strict'; ${cut('fabao/fabao.js', '// —— 干支 ——', 'const pad = n =>')} return dayHour; })()`, { Date, Math });
const Z = vm.runInNewContext(`(() => { 'use strict'; const { GAN, ZHI, JING } = L;
  ${cut('ziwu/index.html', 'const HR = z =>', 'function compute(d) {', '\n  }\n')}
  return { HR, hourGan, short, compute, baseDate, at: (d, z) => { when = d; return at(z); } }; })()`,
  { L, Date, Math, Fabao: { dayHour, linkedTime: () => null } });

/* —— 一刻的四法 —— */
const names = s => s.points.map(p => `${p.name}(${p.jing}${p.kind}${p.wx})`).join('、');
const one = d => {
  const c = Z.compute(d), n = c.nz, b = Z.baseDate(d);
  return {
    d, c, base: ymd(b),
    gz: c.dh.day.name + '日' + c.dh.hour.name + '时',
    zi: `${n.full} 泻${n.xie.name}${n.xie.kind} 补${n.bu.jing}${n.bu.name}${n.bu.kind} 本${n.ben.name} 原${n.yuan.name} 候${ZHI[(c.hz + 1) % 12]}${n.buLater.name}`,
    jia: c.nj.open ? names(c.nj.open) : c.nj.heOpen ? `闭 合${GAN[c.nj.he]}日 ${names(c.nj.heOpen)}` : '闭',
    why: ((c.nj.open || c.nj.heOpen || {}).why || []).join('；'),
    gui: `${c.lg.nums.join('+')}=${c.lg.sum} 除${c.lg.div}余${c.lg.rem} ${c.lg.gua}${c.lg.gong} ${c.lg.point}配${c.lg.pair}`,
    teng: `${c.ft.gua} ${c.ft.point}配${c.ft.pair}`,
    at: ZHI.split('').map((_, z) => Z.at(d, z)).map(t => `${ymd(t)} ${pad(t.getHours())}:${pad(t.getMinutes())}`).join(' ')
  };
};
const SIX = [];                               // 六十日 × 十二时辰，时刻取每个时辰的第二个钟头、错开分钟
for (let i = 0; i < 60; i++) for (let z = 0; z < 12; z++) SIX.push(one(new Date(2026, 0, 1 + i, z * 2, (i * 7 + z * 5) % 60)));
const EDGE = [];                              // 换日、换时辰的边上
[[2025, 12, 31], [2026, 1, 1], [2026, 12, 31], [2024, 2, 28], [2024, 2, 29], [2026, 2, 28], [1991, 5, 7], [1900, 1, 1], [2099, 12, 31]].forEach(([y, m, d]) =>
  [[0, 0], [0, 59], [1, 0], [2, 59], [3, 0], [12, 59], [13, 0], [21, 0], [22, 59], [23, 0], [23, 30], [23, 59]].forEach(([h, n]) => EDGE.push(one(new Date(y, m - 1, d, h, n)))));

/* —— 不靠锁也该成立的 —— */
ok(new Set(SIX.map(x => x.c.dh.day.name)).size === 60, '六十日没有走满六十甲子');
SIX.concat(EDGE).forEach(x => {
  const { c, d } = x, t = `${ymd(d)} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
  ok(Z.hourGan(c.dg, c.hz) === c.hg, `${t} 时干与五鼠遁不合`);
  ok(L.BAMAI[c.lg.point].pair === c.lg.pair && L.BAMAI[c.lg.pair].pair === c.lg.point && L.BAMAI[c.ft.point].pair === c.ft.pair, `${t} 八法主客配不上`);
  ok(c.lg.gong >= 1 && c.lg.gong <= c.lg.div && c.lg.div === (c.dg % 2 ? 6 : 9), `${t} 灵龟除数或宫数不对`);
  ok(c.nj.open || c.nj.he === (c.dg + 5) % 10, `${t} 闭穴时合日不对`);
  for (let z = 0; z < 12; z++) { const h = dayHour(Z.at(d, z)); ok(h.day.name === c.dh.day.name && h.hour.zhi === z, `${t} 换到${ZHI[z]}时，日柱变了或时辰不对`); }
});
eq(ZHI.split('').map((_, z) => Z.HR(z)).join(' '), '23–01 01–03 03–05 05–07 07–09 09–11 11–13 13–15 15–17 17–19 19–21 21–23', '十二时辰的钟点');
eq(['足三里', '足临泣', '足通谷', '关冲'].map(Z.short).join(' '), '三里 临泣 通谷 关冲', '穴名的简称');
for (let g = 0; g < 10; g++) {
  const s = L.najiaSeq(g), t = L.geSteps(g);
  ok(s.length === 6 && s.every((x, k) => x.hz % 2 === s[0].hz % 2 && x.k === k) && s[0].points[0].kind === '井穴', `${GAN[g]}日六步不齐，或不从井穴起`);
  ok(s.every(x => t.some(y => y.k === x.k && x.points.some(p => y.line.indexOf(Z.short(p.name)) >= 0))), `${GAN[g]}日歌诀与开穴对不上`);
}

/* —— 锁 —— */
const line = (L, k) => fnv(L.map(x => `${ymd(x.d)} ${pad(x.d.getHours())}:${pad(x.d.getMinutes())} ${x[k]}`).join('\n'));
const got = {
  干支: line(SIX, 'gz'), 纳子: line(SIX, 'zi'), 纳甲: line(SIX, 'jia'), 纳甲缘由: line(SIX, 'why'), 灵龟: line(SIX, 'gui'), 飞腾: line(SIX, 'teng'),
  边上: fnv(EDGE.map(x => [x.base, x.gz, x.zi, x.jia, x.gui, x.teng].join('｜')).join('\n')),
  逐时辰: line(EDGE, 'at'),
  逐日六穴: fnv(GAN.split('').map((_, g) => L.najiaSeq(g).map(s => s.hour + (s.nextDay ? '次' : '') + names(s)).join(' ')).join('\n')),
  下一开穴: fnv(GAN.split('').map((_, g) => ZHI.split('').map((__, z) => { const n = L.najiaNext(g, z); return n.after + ZHI[n.hz] + (n.nextDay ? '次' : '') + names(n.step); }).join(' ')).join('\n')),
  歌诀与八脉: fnv(JSON.stringify([L.NAJIA_GE, L.FT_GE, L.BAMAI_GE, L.BAMAI, L.GONG, L.GONG_GUA, L.FT, L.FT_GUA, JING]))
};
// 跨过子夜来的开穴、逢输过原并开三穴、闭而取合日、合日亦闭、子初换日、阳日除九、年尾
const SHOW = ['2026-12-25T00:07', '2026-12-26T06:00', '2026-12-25T06:00', '2026-12-25T03:10', '2026-12-24T23:00', '2026-12-24T20:30', '2026-12-31T22:59'];
const sample = t => { const [y, m, d, h, n] = t.split(/\D/).map(Number), x = one(new Date(y, m - 1, d, h, n)); return [x.base, x.gz, x.zi, x.jia, x.gui, x.teng].join('｜'); };

const LOCK = {
  干支: 'e16cf755',
  纳子: '612332b5',
  纳甲: 'fddb6f25',
  纳甲缘由: 'da82eca7',
  灵龟: 'a934c1ac',
  飞腾: 'fbbd2239',
  边上: 'e3fc4347',
  逐时辰: '637b7bff',
  逐日六穴: '2b3c9fc0',
  下一开穴: '84552b79',
  歌诀与八脉: '3a908ba3'
};
const SAMPLE = {
  '2026-12-25T00:07': '2026-12-25｜癸酉日壬子时｜足少阳胆经 泻阳辅经穴 补三焦中渚输穴 本足临泣 原丘墟 候丑侠溪｜关冲(三焦井穴金)｜7+9+6+9=31 除6余1 坎1 申脉配后溪｜乾 公孙配内关',
  '2026-12-26T06:00': '2026-12-26｜甲戌日丁卯时｜手阳明大肠经 泻二间荥穴 补肺太渊输穴 本商阳 原合谷 候辰曲池｜神门(心输穴土)、太溪(肾原穴)、大陵(心包原穴)｜10+10+6+6=32 除9余5 中5 照海配列缺｜兑 照海配列缺',
  '2026-12-25T06:00': '2026-12-25｜癸酉日乙卯时｜手阳明大肠经 泻二间荥穴 补肺太渊输穴 本商阳 原合谷 候辰曲池｜闭 合戊日 曲泉(肝合穴水)｜7+9+8+6=30 除6余0 乾6 公孙配内关｜坤 申脉配后溪',
  '2026-12-25T03:10': '2026-12-25｜癸酉日甲寅时｜手太阴肺经 泻尺泽合穴 补肝曲泉合穴 本经渠 原太渊 候卯太渊｜闭｜7+9+9+7=32 除6余2 坤2 照海配列缺｜乾 公孙配内关',
  '2026-12-24T23:00': '2026-12-25｜癸酉日壬子时｜足少阳胆经 泻阳辅经穴 补三焦中渚输穴 本足临泣 原丘墟 候丑侠溪｜关冲(三焦井穴金)｜7+9+6+9=31 除6余1 坎1 申脉配后溪｜乾 公孙配内关',
  '2026-12-24T20:30': '2026-12-24｜壬申日庚戌时｜手厥阴心包经 泻大陵输穴 补肾复溜经穴 本劳宫 原大陵 候亥中冲｜曲池(大肠合穴土)｜8+9+8+5=30 除9余3 震3 外关配足临泣｜震 外关配足临泣',
  '2026-12-31T22:59': '2026-12-31｜己卯日乙亥时｜手少阳三焦经 泻天井合穴 补心包中冲井穴 本支沟 原阳池 候子中渚｜中封(肝经穴金)｜10+8+8+4=30 除6余0 乾6 公孙配内关｜坤 申脉配后溪'
};

if (RECORD) {
  console.log('const LOCK = ' + JSON.stringify(got, null, 2).replace(/"([^"]+)":/g, '$1:').replace(/"/g, "'") + ';');
  console.log('const SAMPLE = {\n' + SHOW.map(t => `  '${t}': '${sample(t)}'`).join(',\n') + '\n};');
  process.exit(0);
}
SHOW.forEach(t => eq(sample(t), SAMPLE[t], t));
Object.keys(got).forEach(k => eq(got[k], LOCK[k], k));
if (bad) { console.log(`子午流注：${bad} 处不对`); process.exit(1); }
console.log(`子午流注：${SIX.length + EDGE.length} 刻的干支、纳子、纳甲、灵龟、飞腾与换日全对`);
