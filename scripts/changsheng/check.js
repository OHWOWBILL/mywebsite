// 十二长生自检：node scripts/changsheng/check.js [另一份页面]
// 表与算法写在 static/changsheng/index.html 里，用 vm 取出来跑，改版面时防着误伤：
//   一、stageOf(干, 支) 一百二十格，与改版之前录下的逐格相同；
//   二、旺衰分级 POWER、十干五行、十二支五行，与录下的相同；
//   三、另用不出自程序的旧诀对一遍：长生所在、十干之禄（临官）、墓库、阳顺阴逆各走一周不重不漏。
const fs = require('fs'), path = require('path'), vm = require('vm');
const page = process.argv[2] || path.join(__dirname, '../../static/changsheng/index.html');
const html = fs.readFileSync(page, 'utf8');

const take = name => {
  const m = new RegExp(`^[ \\t]*const ${name} = [\\s\\S]*?;[ \\t]*(?://.*)?$`, 'm').exec(html);
  if (!m) throw new Error('页面里找不到 ' + name);
  return m[0];
};
const NAMES = ['STAGES', 'IS_YANG', 'START', 'GAN_WX', 'ZHI_WX', 'WX_CN', 'POWER', 'MEANING', 'stageOf'];
const box = vm.createContext({});
vm.runInContext(NAMES.map(take).join('\n') + `\nthis.X = { ${NAMES.join(', ')} };`, box);
const X = box.X;

let bad = 0, ok = 0;
const eq = (a, b, what) => {
  if (JSON.stringify(a) !== JSON.stringify(b)) { bad++; console.log('✗', what, '\n    得', JSON.stringify(a), '\n    应', JSON.stringify(b)); }
  else { ok++; console.log('✓', what); }
};
const GAN = [...'甲乙丙丁戊己庚辛壬癸'], ZHI = [...'子丑寅卯辰巳午未申酉戌亥'];
const row = g => ZHI.map((_, z) => X.stageOf(g, z)).join(' ');

/* —— 一、一百二十格：改版前（2026-12-24）录下 —— */
const TABLE = {
  甲: '沐浴 冠带 临官 帝旺 衰 病 死 墓 绝 胎 养 长生',
  乙: '病 衰 帝旺 临官 冠带 沐浴 长生 养 胎 绝 墓 死',
  丙: '胎 养 长生 沐浴 冠带 临官 帝旺 衰 病 死 墓 绝',
  丁: '绝 墓 死 病 衰 帝旺 临官 冠带 沐浴 长生 养 胎',
  戊: '胎 养 长生 沐浴 冠带 临官 帝旺 衰 病 死 墓 绝',
  己: '绝 墓 死 病 衰 帝旺 临官 冠带 沐浴 长生 养 胎',
  庚: '死 墓 绝 胎 养 长生 沐浴 冠带 临官 帝旺 衰 病',
  辛: '长生 养 胎 绝 墓 死 病 衰 帝旺 临官 冠带 沐浴',
  壬: '帝旺 衰 病 死 墓 绝 胎 养 长生 沐浴 冠带 临官',
  癸: '临官 冠带 沐浴 长生 养 胎 绝 墓 死 病 衰 帝旺'
};
GAN.forEach((g, i) => eq(row(i), TABLE[g], `${g}：子至亥`));

/* —— 二、分级、五行、说法 —— */
eq(X.POWER, { 长生: 'rising', 沐浴: 'neutral', 冠带: 'rising', 临官: 'strong', 帝旺: 'peak', 衰: 'fading', 病: 'fading', 死: 'dead', 墓: 'weak', 绝: 'dead', 胎: 'rising', 养: 'neutral' }, '旺衰分级');
eq(GAN.map((_, i) => X.WX_CN[X.GAN_WX[i]]).join(''), '木木火火土土金金水水', '十干五行');
eq(ZHI.map((_, i) => X.WX_CN[X.ZHI_WX[i]]).join(''), '水土木木土火火土金金土水', '十二支五行');
eq(Object.keys(X.MEANING).filter(k => X.MEANING[k]).join(), X.STAGES.join(), '十二宫说法齐全');

/* —— 三、旧诀 —— */
const at = (g, s) => ZHI.filter((_, z) => X.stageOf(GAN.indexOf(g), z) === s).join('');
eq(GAN.map(g => at(g, '长生')).join(''), '亥午寅酉寅酉巳子申卯', '长生：甲亥乙午，丙戊寅、丁己酉，庚巳辛子，壬申癸卯');
eq(GAN.map(g => at(g, '临官')).join(''), '寅卯巳午巳午申酉亥子', '禄（临官）：甲禄寅、乙禄卯、丙戊禄巳、丁己禄午、庚禄申、辛禄酉、壬禄亥、癸禄子');
eq(GAN.map(g => at(g, '墓')).join(''), '未戌戌丑戌丑丑辰辰未', '墓：甲未乙戌，丙戊戌、丁己丑，庚丑辛辰，壬辰癸未');
GAN.forEach((g, i) => {
  const from = ZHI.indexOf(at(g, '长生')), d = i % 2 ? -1 : 1;
  eq(X.STAGES.map((_, k) => X.stageOf(i, ((from + d * k) % 12 + 12) % 12)).join(''), '长生沐浴冠带临官帝旺衰病死墓绝胎养', `${g}${i % 2 ? '阴干逆行' : '阳干顺行'}一周`);
});

console.log(bad ? `\n${bad} 处不符` : `\n全部相符（${ok} 项）`);
process.exit(bad ? 1 : 0);
