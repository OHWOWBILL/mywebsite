#!/usr/bin/env node
/* 演理台「全书」的次第：把《星平会海》有台的篇按由浅入深排成六步，出 static/yanli/quanshu-data.js。
   次序在下面 BU 里改；篇名取自 data/guji，主旨取自各篇的台（assets/js/qj/tai/NNN.js 的 zhi）。
   改了台的主旨、次序或 static/yanli/quanshu.js 之后跑一次（顺手把 index.html 里的 ?v= 换成内容指纹），再跑 scripts/pwa/gen-sw.js：
     node scripts/yanli/quanshu.js          写
     node scripts/yanli/quanshu.js --check  只查是否最新、118 篇是否恰好各排一次 */
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm'), crypto = require('crypto');
const ROOT = path.join(__dirname, '..', '..'), at = (...p) => path.join(ROOT, ...p), read = f => fs.readFileSync(f, 'utf8');

const BU = [
  ['天时气象', '顺逆留伏 001 055', '寒暖与藏干 097 080 081', '长生与纳音 074 082'],
  ['星宫神煞', '庙旺与忌宫 004 005 006', '星曜四歌 022 023 024 025', '立命喜忌与主星 021 026 050', '吊冲拱夹 027 043 057', '十二人事宫 044 045 046 070',
    '神煞 007 065 066 067', '人身与病象 035 096 105', '十干物象 088 100 116', '六亲 083 108'],
  ['生克气候', '星曜生克 056 028 051', '五行生克 093 104 110', '看盘的开关 029 030 040', '官煞、从化、取用 084 087 089 095 098'],
  ['格局成败', '日月五星合忌格 059 060 061 062 063', '子平正格 118 119 120 121 122 123', '墓库与羊刃 124 125', '冲、合、拱、夹 126 127 128 129', '合煞合官与小格 130 131 132', '格局生死与喜忌 133 134'],
  ['行限岁运', '限上吉凶与应期 011 012 018', '倒限 013 014 015 016 017', '流年与流星 052 053 054', '大运与太岁 090 091 094 106'],
  ['赋文断盘', '七政赋诀 031 033 039 049', '望斗仙经 036 037 038', '看人断盘 000 041 042 048 058 103 107', '子平赋诀 085 086 099 101 102 109 111 112', '取象倒查 047 115 117', '女命 032 034 113 114', '生旺之争 092', '结业 135']
];
const GONG = { '081': '080' };   // 共用一台的篇，照 layouts/guji/pian.html

const ctx = vm.createContext({ document: {}, console }); ctx.window = ctx;
const run = f => vm.runInContext(read(f), ctx, { filename: f });
const dir = at('assets/js/qj/tai');
run(at('assets/js/qj/guji-tai.js'));
fs.readdirSync(path.join(dir, 'kit')).filter(f => f.endsWith('.js')).forEach(f => run(path.join(dir, 'kit', f)));
const you = fs.readdirSync(dir).filter(f => /^\d{3}\.js$/.test(f)).map(f => { run(path.join(dir, f)); return f.slice(0, 3); }).concat(Object.keys(GONG));
const title = {};
JSON.parse(read(at('data/guji/xing-ping-hui-hai.json'))).pian.forEach(p => { title[p.slug] = p.title; });

const seen = [], err = [];
const bu = BU.map(b => ({ t: b[0], zu: b.slice(1).map(z => {
  const w = z.split(' ');
  return { t: w[0], p: w.slice(1).map(s => {
    const d = ctx.GJT.defs[GONG[s] || s], zhi = d && (typeof d.zhi === 'string' ? d.zhi : d.zhi[s]);
    if (!zhi || !title[s]) err.push(s + ' 没有台或主旨');
    if (seen.includes(s)) err.push(s + ' 排了两次');
    seen.push(s);
    return [s, title[s], zhi];
  }) };
}) }));
you.filter(s => !seen.includes(s)).forEach(s => err.push(s + ' 有台，没排进次第'));
if (err.length) { console.error(err.map(e => '✗ ' + e).join('\n')); process.exit(1); }

const out = '/* 由 scripts/yanli/quanshu.js 生成，勿手改。[篇号, 篇名, 主旨] */\nwindow.YL_QUANSHU = [\n' +
  bu.map(b => '{ t: ' + JSON.stringify(b.t) + ', zu: [\n' + b.zu.map(z => '  { t: ' + JSON.stringify(z.t) + ', p: ' + JSON.stringify(z.p) + ' }').join(',\n') + '\n] }').join(',\n') + '\n];\n';
const DATA = at('static/yanli/quanshu-data.js'), HTML = at('static/yanli/index.html');
const fp = s => crypto.createHash('md5').update(s).digest('hex').slice(0, 8);
const html = read(HTML).replace(/(quanshu-data\.js\?v=)\w+/, '$1' + fp(out)).replace(/(quanshu\.js\?v=)\w+/, '$1' + fp(read(at('static/yanli/quanshu.js'))));
if (process.argv.includes('--check')) {
  const fresh = fs.existsSync(DATA) && read(DATA) === out && read(HTML) === html;
  console.log(fresh ? `✓ 全书次第最新（${seen.length} 篇）` : '✗ 全书次第旧了，请跑 node scripts/yanli/quanshu.js');
  process.exit(fresh ? 0 : 1);
}
fs.writeFileSync(DATA, out); fs.writeFileSync(HTML, html);
console.log(`已写 ${seen.length} 篇`);
