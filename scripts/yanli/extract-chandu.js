#!/usr/bin/env node
/* =========================================================
   从仓库自有古籍 data/guji/xing-ping-hui-hai.json 抽取观象演理台所用古诀：
     · 023 星曜缠度歌（28 宿 × 11 曜完整歌诀与原文段落锚点）
     · 055 元守星迟流等论（迟留伏逆、金星映日、伏日总诀）
     · 056 生克制化论（恩难用仇余奴、制化通关理法）
   生成 static/yanli/chandu-data.js
   ========================================================= */
'use strict';

const fs = require('fs');
const path = require('path');
const QZ = require('../../static/qizheng/qizheng.js');

const ROOT = path.join(__dirname, '..', '..');
const SRC = path.join(ROOT, 'data', 'guji', 'xing-ping-hui-hai.json');
const OUT = path.join(ROOT, 'static', 'yanli', 'chandu-data.js');

const book = JSON.parse(fs.readFileSync(SRC, 'utf8'));
const xiuNames = QZ.XIU.map(x => x.n);

// 星曜首字/别称映射（顺序亦对应《星曜缠度歌》常规排布）
const STAR_ORDER = ['mu', 'huo', 'tu', 'jin', 'shui', 'ri', 'yue', 'qi', 'bo', 'luo', 'ji'];
const STAR_PATTERNS = [
  { id: 'mu',   re: /^(?:木星?|岁星?|东方木)/ },
  { id: 'huo',  re: /^(?:火星?|荧惑)/ },
  { id: 'tu',   re: /^(?:土星?|镇星)/ },
  { id: 'jin',  re: /^(?:金星?|太白)/ },
  { id: 'shui', re: /^(?:水星?|辰星)/ },
  { id: 'ri',   re: /^(?:太阳|日星?)/ },
  { id: 'yue',  re: /^(?:太阴|月星?(?!孛))/ },
  { id: 'qi',   re: /^(?:紫气|气星?)/ },
  { id: 'bo',   re: /^(?:月孛|孛星?)/ },
  { id: 'luo',  re: /^(?:罗睺|罗星?)/ },
  { id: 'ji',   re: /^(?:计都|计星?)/ }
];

function detectStarHead(text, xiuChar) {
  const s = text.trim();
  // 必须是「星 + (缠|躔|入|临|居|在|守|坐|遇|到|行|度|宿)」或含「号/名」的七言首句，排除末段短评
  if (s.length < 12) return null;
  for (const sp of STAR_PATTERNS) {
    const m = sp.re.exec(s);
    if (!m) continue;
    const rest = s.slice(m[0].length);
    if (/^(?:星)?(?:缠|躔|入|临|居|在|守|坐|遇|到|行)/.test(rest) ||
        rest.indexOf(xiuChar) >= 0 && rest.indexOf(xiuChar) <= 4 && /[号名]|，/.test(rest.slice(0, 14))) {
      return sp.id;
    }
  }
  return null;
}

function isFullQuatrain(text) {
  // 完整四句通常含 3 个以上中文标点或长度 >= 26
  const puncts = (text.match(/[，。；！？]/g) || []).length;
  return puncts >= 4 || text.replace(/〔[^〕]*〕/g, '').length >= 28;
}

function extractTitle(text) {
  const m = /(?:号|名(?:曰)?|作)([\u4e00-\u9fa5]{2,4})(?=[，。；])/.exec(text);
  return m ? m[1] : '';
}

// 1. 解析 023 星曜缠度歌
const p23 = book.pian.find(x => x.slug === '023');
if (!p23) throw new Error('Missing pian 023 in xing-ping-hui-hai.json');

const sections = Array.from({ length: 28 }, () => []);
let curXiu = -1;
p23.p.forEach(item => {
  const t = item.t.trim();
  const hm = /^([角亢氐房心尾箕斗牛女虚危室壁奎娄胃昴毕觜参井鬼柳星张翼轸])度星曜/.exec(t);
  if (hm) {
    curXiu = xiuNames.indexOf(hm[1]);
    return;
  }
  if (curXiu >= 0) sections[curXiu].push(item);
});

const chandu = {}; // key: `${xiuIdx}:${starId}` -> { id, tag, v }
let matched = 0;
const missing = [];

sections.forEach((sec, xiuIdx) => {
  const xiuChar = xiuNames[xiuIdx];
  const found = {};
  for (let i = 0; i < sec.length; i++) {
    const item = sec[i];
    const sid = detectStarHead(item.t, xiuChar);
    if (!sid || found[sid]) continue;
    let verse = item.t.trim();
    // 若此段只有前两句，则拼接下一段（前提是下一段不是下一颗星的开头、也不是宿度总评）
    if (!isFullQuatrain(verse) && i + 1 < sec.length) {
      const next = sec[i + 1];
      const nextStar = detectStarHead(next.t, xiuChar);
      if (!nextStar && next.t.trim().length <= 36) {
        verse = verse + '\n' + next.t.trim();
        i++;
      }
    }
    found[sid] = {
      id: item.id,
      tag: extractTitle(verse),
      v: verse
    };
  }
  STAR_ORDER.forEach(sid => {
    const key = xiuIdx + ':' + sid;
    if (found[sid]) {
      chandu[key] = found[sid];
      matched++;
    } else {
      missing.push({ xiuIdx, xiu: xiuChar, sid });
    }
  });
});

// 2. 抽取 055 / 056 原文精要（附段落锚点）
const p55 = book.pian.find(x => x.slug === '055');
const p56 = book.pian.find(x => x.slug === '056');

const quotes = {
  shengke: {
    pian: '056',
    title: '生克制化论',
    anchor: p56.p[0].id,
    text: '星曜吉凶，系于生克，生克玄机，存乎制化。凡命以生者为恩，克者为难，制难为用，党难为仇，余奴为忌，是以逢恩生为吉，难克为凶。',
    note: '通关之妙，在于两星相战之间得一星承上启下：克者贪生中间之星而忘克，受克者反得中间之星生扶，由冲克转为流转。'
  },
  chiliu: {
    pian: '055',
    title: '元守星迟流等论',
    anchor: p55.p[0].id,
    text: '迟则忌度，留则不行，伏则不见，逆则退行……经云：顺则优游，逆则退缩，留则拘紧抑郁，伏则韬晦无光。用星留于实地，为福久远；煞星留于实地，为祸不休。',
    zongjueAnchor: p55.p[p55.p.length - 1].id,
    zongjue: '五星遇日须当伏，三合逢阳定必留。若是对宫为逆变，不逢阳处是为迟。'
  },
  chenxi: {
    pian: '055',
    title: '元守星迟流等论',
    anchor: p55.p[0].id,
    text: '伏者，用星伏则无力，忌星伏而无灾。金星若在太阳之宫，名曰映进；若作命主在太阳之前，为特进，又名曰金星映日。',
    note: '内行星（水、金）贴近太阳时隐没于日光余晖谓之「伏」或「灼烧」；行至太阳之西则黎明前先出东方（晨见），行至太阳之东则黄昏后留于西方（夕见）。'
  }
};

const banner = [
  '/* =========================================================',
  '   观象演理台 · 《星平会海》古诀索引',
  '   ---------------------------------------------------------',
  '   由 scripts/yanli/extract-chandu.js 从 data/guji/xing-ping-hui-hai.json 自动抽取。',
  `   023 星曜缠度歌覆盖：${matched} / ${28 * 11}（${(matched / 308 * 100).toFixed(1)}%）`,
  '   ========================================================= */',
  '(function (root) {',
  '  \'use strict\';',
  '  var CHANDU_DATA = ' + JSON.stringify({
    total: 28 * 11,
    matched,
    chandu,
    quotes
  }) + ';',
  '  if (typeof module !== \'undefined\' && module.exports) module.exports = CHANDU_DATA;',
  '  else root.QZ_CHANDU_DATA = CHANDU_DATA;',
  '})(this);',
  ''
].join('\n');

fs.mkdirSync(path.dirname(OUT), { recursive: true });
fs.writeFileSync(OUT, banner, 'utf8');
console.log(`Extracted ${matched} / ${28 * 11} (${(matched / 308 * 100).toFixed(1)}%) to ${OUT} (${(banner.length / 1024).toFixed(1)} KB)`);
if (missing.length) {
  console.log('Missing entries:', missing.map(m => `${m.xiu}:${m.sid}`).join(', '));
}
