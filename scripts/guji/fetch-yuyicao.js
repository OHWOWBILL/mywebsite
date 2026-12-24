#!/usr/bin/env node
/* 从中医笈成抓取《寓意草》全文（67 篇），生成 data/guji/yu-yi-cao.json
   用法：node scripts/guji/fetch-yuyicao.js */
'use strict';
const fs = require('fs');
const path = require('path');
const https = require('https');

const SRC_URL = 'https://jicheng.tw/tcm/book/%e5%af%93%e6%84%8f%e8%8d%89/index.html';
const OUT_FILE = path.join(__dirname, '..', '..', 'data', 'guji', 'yu-yi-cao.json');

function fetchUrl(url) {
  return new Promise((resolve, reject) => {
    https.get(url, { headers: { 'User-Agent': 'Mozilla/5.0' } }, res => {
      if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
        return fetchUrl(res.headers.location).then(resolve, reject);
      }
      if (res.statusCode !== 200) return reject(new Error('HTTP ' + res.statusCode));
      const chunks = [];
      res.on('data', c => chunks.push(c));
      res.on('end', () => resolve(Buffer.concat(chunks).toString('utf8')));
    }).on('error', reject);
  });
}

function decodeHtml(s) {
  return s
    .replace(/&nbsp;/g, ' ')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&amp;/g, '&');
}

function stripTags(html) {
  return decodeHtml(html.replace(/<[^>]+>/g, ''))
    .replace(/\r/g, '')
    .replace(/[ \t]+/g, ' ')
    .replace(/^\s+|\s+$/g, '');
}

function juanOf(n) {
  if (n <= 2) return '序與綱領';
  if (n <= 17) return '脫陽與傷寒';
  if (n <= 34) return '脹痢與血膈';
  if (n <= 50) return '雜病與誤治';
  return '幼科與方論';
}

function splitLongPara(rawText) {
  // 在自然语境边界温和切分，保持每段阅读透气、随笔挂钩精准
  const markers = [
    /(?=胡卣臣先生曰。)/g,
    /(?=門人問曰。)/g,
    /(?=門人又問曰。)/g,
    /(?=門人請曰。)/g,
    /(?=附[^\s。，]{2,18}　)/g,
    /(?=崇禎癸未)/g,
    /(?=某年者。)/g,
    /(?=蓋人當感後。)/g,
    /(?=一趙姓醫曰。)/g,
    /(?=醫者曰。)/g,
    /(?=於是煎理中湯)/g,
    /(?=答曰。此問亦不可少。)/g
  ];
  let parts = [rawText];
  for (const re of markers) {
    const next = [];
    for (const seg of parts) {
      const chunks = seg.split(re).map(s => s.trim()).filter(Boolean);
      next.push(...chunks);
    }
    parts = next;
  }
  return parts;
}

function pad3(n) {
  return String(n).padStart(3, '0');
}

async function main() {
  const html = await fetchUrl(SRC_URL);
  const sections = html.split(/(?=<h1 data-sec="h1">)/).slice(1);
  if (sections.length !== 67) {
    console.warn(`⚠ 预期 67 篇，实际解析出 ${sections.length} 篇`);
  }

  const pian = [];
  sections.forEach((sec, idx) => {
    const tm = /<h1 data-sec="h1">([\s\S]*?)<\/h1>/.exec(sec);
    if (!tm) return;
    const title = stripTags(tm[1]);
    const slug = pad3(idx);
    const pNodes = [...sec.matchAll(/<div data-sec="p">([\s\S]*?)<\/div>/g)];
    const paras = [];
    let pidx = 0;
    for (const pm of pNodes) {
      const txt = stripTags(pm[1]).replace(/\u3000+/g, '　').trim();
      if (!txt) continue;
      const pieces = txt.length > 260 ? splitLongPara(txt) : [txt];
      for (const piece of pieces) {
        if (!piece) continue;
        pidx++;
        const item = { id: `${slug}-${pad3(pidx)}`, t: piece };
        if (piece.startsWith('胡卣臣先生曰。')) {
          item.k = 'z';
        } else if (/^附[^\s。，]{2,18}　/.test(piece)) {
          const splitAt = piece.indexOf('　');
          const head = piece.slice(0, splitAt).trim();
          const body = piece.slice(splitAt + 1).trim();
          paras.push({ id: `${slug}-${pad3(pidx)}`, t: head, k: 'h' });
          if (body) {
            pidx++;
            paras.push({ id: `${slug}-${pad3(pidx)}`, t: body });
          }
          continue;
        }
        paras.push(item);
      }
    }

    pian.push({
      n: idx,
      slug,
      juan: juanOf(idx),
      title,
      src: SRC_URL,
      p: paras
    });
  });

  const out = { pian };
  fs.mkdirSync(path.dirname(OUT_FILE), { recursive: true });
  fs.writeFileSync(OUT_FILE, JSON.stringify(out, null, 0) + '\n', 'utf8');

  const totalP = pian.reduce((s, x) => s + x.p.length, 0);
  const totalC = pian.reduce((s, x) => s + x.p.reduce((a, b) => a + b.t.length, 0), 0);
  console.log(`✓ 已写入 ${OUT_FILE}：${pian.length} 篇、${totalP} 段、${totalC} 字`);
}

main().catch(err => {
  console.error('✗ 抓取失败：', err);
  process.exit(1);
});
