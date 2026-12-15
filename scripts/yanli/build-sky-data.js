#!/usr/bin/env node
/* =========================================================
   从开源星表 ofrohn/d3-celestial (BSD-3-Clause, 基于 ESA Hipparcos 星表与传统中国星官连线)
   构建 static/yanli/sky-data.js

   用法：
     node scripts/yanli/build-sky-data.js [源数据目录]
   若目录为空或未传，默认从 GitHub raw 拉取到临时缓存后再转换。
   ========================================================= */
'use strict';

const fs = require('fs');
const path = require('path');
const https = require('https');
const QZ = require('../../static/qizheng/qizheng.js');

const ROOT = path.join(__dirname, '..', '..');
const OUT = path.join(ROOT, 'static', 'yanli', 'sky-data.js');
const BASE_URL = 'https://raw.githubusercontent.com/ofrohn/d3-celestial/master/data/';
const FILES = ['stars.6.json', 'constellations.cn.json', 'constellations.lines.cn.json', 'starnames.cn.json'];

const RAD = Math.PI / 180, DEG = 180 / Math.PI;
const EPS_J2000 = 23.4392911;

function eqToEcl(ra, dec) {
  const sR = Math.sin(ra * RAD), cR = Math.cos(ra * RAD);
  const sD = Math.sin(dec * RAD), cD = Math.cos(dec * RAD);
  const sE = Math.sin(EPS_J2000 * RAD), cE = Math.cos(EPS_J2000 * RAD);
  const lon = ((Math.atan2(sR * cE + Math.tan(dec * RAD) * sE, cR) * DEG) % 360 + 360) % 360;
  const lat = Math.asin(Math.max(-1, Math.min(1, sD * cE - cD * sE * sR))) * DEG;
  return { lon, lat };
}

function normRA(x) { return ((x % 360) + 360) % 360; }
function angDiff(a, b) { return Math.abs(((a - b + 540) % 360) - 180); }
function sepDeg(ra1, dec1, ra2, dec2) {
  const dRa = angDiff(ra1, ra2) * Math.cos(((dec1 + dec2) / 2) * RAD);
  const dDec = dec1 - dec2;
  return Math.hypot(dRa, dDec);
}
function r3(x) { return Math.round(x * 1000) / 1000; }
function r2(x) { return Math.round(x * 100) / 100; }

function fetchText(url) {
  return new Promise((resolve, reject) => {
    https.get(url, res => {
      if (res.statusCode !== 200) { reject(new Error(`HTTP ${res.statusCode}: ${url}`)); return; }
      let buf = '';
      res.setEncoding('utf8');
      res.on('data', c => { buf += c; });
      res.on('end', () => resolve(buf));
    }).on('error', reject);
  });
}

async function loadData(srcDir) {
  const out = {};
  for (const name of FILES) {
    const localPath = srcDir ? path.join(srcDir, name) : null;
    if (localPath && fs.existsSync(localPath)) {
      out[name] = JSON.parse(fs.readFileSync(localPath, 'utf8'));
    } else {
      console.log('Fetching', BASE_URL + name);
      const txt = await fetchText(BASE_URL + name);
      if (localPath) {
        fs.mkdirSync(srcDir, { recursive: true });
        fs.writeFileSync(localPath, txt);
      }
      out[name] = JSON.parse(txt);
    }
  }
  return out;
}

(async () => {
  const srcDir = process.argv[2] || null;
  const data = await loadData(srcDir);

  const rawStars = data['stars.6.json'].features;
  const rawCns = data['constellations.cn.json'].features;
  const rawLines = data['constellations.lines.cn.json'].features;
  const snames = data['starnames.cn.json'];

  const cnByName = {};
  rawCns.forEach(f => { cnByName[f.properties.name] = f; });
  const linesById = {};
  rawLines.forEach(f => { linesById[f.id] = f.geometry.coordinates; });

  // 全部星表索引（供星官顶点匹配）
  const catalog = rawStars.map(f => {
    const ra = normRA(f.geometry.coordinates[0]);
    const dec = f.geometry.coordinates[1];
    const mag = Number(f.properties.mag);
    const bv = f.properties.bv === '' || f.properties.bv == null ? 0.2 : Number(f.properties.bv);
    const cn = (snames[String(f.id)] && snames[String(f.id)].name) || '';
    return { hip: f.id, ra, dec, mag, bv: isFinite(bv) ? bv : 0.2, cn };
  });

  // 精选输出星表：保留全部 mag <= 4.4 亮星 + 二十八宿星官全部顶点星
  const picked = [];
  const hipToIdx = new Map();
  function addStar(s) {
    if (s.hip != null && hipToIdx.has(s.hip)) return hipToIdx.get(s.hip);
    const idx = picked.length;
    picked.push([r3(s.ra), r3(s.dec), r2(s.mag), r2(s.bv)]);
    if (s.hip != null) hipToIdx.set(s.hip, idx);
    return idx;
  }

  // 先加背景亮星（Vmag <= 4.4，覆盖全天肉眼主要亮星）
  catalog.filter(s => s.mag <= 4.4).sort((a, b) => a.mag - b.mag).forEach(addStar);

  // 为星官顶点匹配最近 Hipparcos 恒星（若 stars.6 中无则保留原始坐标点）
  function matchVertex(raRaw, dec) {
    const ra = normRA(raRaw);
    let best = null, bestSep = 999;
    for (let i = 0; i < catalog.length; i++) {
      const s = catalog[i];
      if (Math.abs(s.dec - dec) > 0.15) continue;
      const d = sepDeg(ra, dec, s.ra, s.dec);
      if (d < bestSep) { bestSep = d; best = s; }
    }
    if (best && bestSep < 0.08) return { idx: addStar(best), star: best };
    // 暗于 6 等的星官成员星，保留原始精确 J2000 坐标
    const idx = addStar({ hip: null, ra, dec, mag: 5.2, bv: 0.2, cn: '' });
    return { idx, star: { hip: null, ra, dec, mag: 5.2, bv: 0.2, cn: '' } };
  }

  // 构建二十八宿星官（按 QZ.XIU 0..27 顺序严格对齐）
  const mansions = QZ.XIU.map((x, idx) => {
    const cname = x.n + '宿';
    const cnFeat = cnByName[cname];
    if (!cnFeat) throw new Error('Missing constellation in d3-celestial: ' + cname);
    const rawSegs = linesById[cnFeat.id];
    if (!rawSegs || !rawSegs.length) throw new Error('Missing lines for: ' + cname);

    const uniqueStars = new Map();
    const lines = rawSegs.map(seg => seg.map(pt => {
      const m = matchVertex(pt[0], pt[1]);
      uniqueStars.set(m.idx, m.star);
      return m.idx;
    }));

    // 定位距星：在星官成员星中找 J2000 黄经最贴近 QZ.XIU[idx].lon0 者
    let juIdx = -1, juStar = null, bestDiff = 999;
    for (const [sIdx, st] of uniqueStars.entries()) {
      const ecl = eqToEcl(st.ra, st.dec);
      const d = angDiff(ecl.lon, x.lon0);
      if (d < bestDiff) { bestDiff = d; juIdx = sIdx; juStar = st; }
    }
    if (bestDiff > 0.05) {
      throw new Error(`Determinative star mismatch for ${cname}: diff=${bestDiff.toFixed(4)}°`);
    }

    // 计算星官视觉中心（圆均值避免跨越 0°/360° 跳变）
    let sx = 0, sy = 0, sd = 0, cnt = 0;
    for (const st of uniqueStars.values()) {
      sx += Math.cos(st.ra * RAD);
      sy += Math.sin(st.ra * RAD);
      sd += st.dec;
      cnt++;
    }
    const cenRa = normRA(Math.atan2(sy, sx) * DEG);
    const cenDec = sd / cnt;

    return {
      i: idx,
      n: x.n,
      name: cname,
      ju: juIdx,
      juName: juStar.cn || (cname + '距星'),
      juHip: juStar.hip || null,
      c: [r3(cenRa), r3(cenDec)],
      lines
    };
  });

  const banner = [
    '/* =========================================================',
    '   观象演理台 · 真实恒星表与二十八宿星官连线（J2000）',
    '   ---------------------------------------------------------',
    '   由 scripts/yanli/build-sky-data.js 自动转换生成，勿手写坐标。',
    '   数据来源与授权：',
    '     · 恒星坐标/星等/色指数：ESA Hipparcos 星表 via ofrohn/d3-celestial (stars.6.json)',
    '     · 二十八宿星官连线与星名：ofrohn/d3-celestial (constellations.lines.cn.json, starnames.cn.json)',
    '     · 开源许可：BSD-3-Clause License, Copyright (c) 2015, Olaf Frohn.',
    '   字段说明：',
    '     · stars: [raDeg, decDeg, vMag, bvColorIndex] (J2000)',
    '     · mansions[0..27]: 与 QZ.XIU 严格同序，ju 为距星下标，lines 为星官连线顶点下标数组',
    '   ========================================================= */',
    '(function (root) {',
    '  \'use strict\';',
    '  var SKY_DATA = ' + JSON.stringify({
      source: 'ofrohn/d3-celestial (BSD-3-Clause) / ESA Hipparcos J2000',
      stars: picked,
      mansions: mansions
    }) + ';',
    '  if (typeof module !== \'undefined\' && module.exports) module.exports = SKY_DATA;',
    '  else root.QZ_SKY_DATA = SKY_DATA;',
    '})(this);',
    ''
  ].join('\n');

  fs.mkdirSync(path.dirname(OUT), { recursive: true });
  fs.writeFileSync(OUT, banner, 'utf8');
  console.log(`Wrote ${OUT}: ${picked.length} stars, ${mansions.length} mansions, ${(banner.length / 1024).toFixed(1)} KB`);
})().catch(err => {
  console.error(err);
  process.exit(1);
});
