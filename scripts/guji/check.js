#!/usr/bin/env node
/* 台面核对：每份台里引的原文句，须逐字见于它标的那一段。
   台另有 test(ok) 者一并跑（推演、表格自核）。用法：node scripts/guji/check.js [篇号] */
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');
const ROOT = path.join(__dirname, '..', '..');
const book = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/guji/xing-ping-hui-hai.json'), 'utf8'));
const text = {};
book.pian.forEach(p => p.p.forEach(x => { text[x.id] = x.t; }));
const ctx = vm.createContext({ document: {}, console });
ctx.window = ctx;
const run = f => vm.runInContext(fs.readFileSync(f, 'utf8'), ctx, { filename: f });
run(path.join(ROOT, 'assets/js/qj/guji-tai.js'));
const dir = path.join(ROOT, 'assets/js/qj/tai'), only = process.argv[2];
let n = 0, bad = 0;
const kits = {};
const ok = (c, msg) => { n++; if (!c) { bad++; console.error('✗ ' + msg); } };
fs.readdirSync(dir).filter(f => /^\d{3}\.js$/.test(f) && (!only || f === only + '.js')).forEach(f => {
  const slug = f.slice(0, 3);
  const src = fs.readFileSync(path.join(dir, f), 'utf8'), kit = /^\/\/ kit:([^\n]*)/.exec(src);
  if (kit) kit[1].trim().split(/\s+/).forEach(k => { if (!kits[k]) { kits[k] = 1; run(path.join(dir, 'kit', k + '.js')); } });
  run(path.join(dir, f));
  const d = ctx.GJT.defs[slug];
  ok(d && typeof d.init === 'function', slug + ' 未登记');
  if (!d) return;
  Object.keys(d.ju || {}).forEach(k => {
    const j = d.ju[k];
    ok(text[j.at] && text[j.at].includes(j.q), `${slug} ${k}：「${j.q}」不见于 ${j.at}`);
  });
  ok(d.zhi, slug + ' 缺主旨 zhi');
  if (d.test) d.test((c, m) => ok(c, slug + ' ' + m), text);
});
console.log(`台面核对 ${n} 项，误 ${bad}`);
process.exit(bad ? 1 : 0);
