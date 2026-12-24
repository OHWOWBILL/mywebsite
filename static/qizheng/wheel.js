/* 七政圆盘：把 QZ.chart 的一盘画成 SVG。七政（/qizheng/）、合参（/hecan/）共用。
   样式在 wheel.css；要先载 /qizheng/qizheng.js。挂 window.QZ_WHEEL = { svg(X, posOut), pt(黄经, 半径), side(黄经), R } */
(function () {
'use strict';
const QZ = window.QZ, ST = QZ.STAR, Z = QZ.ZHI;
const mod = (a, n) => ((a % n) + n) % n;
const xd = (i, deg) => `${QZ.XIU[i].n}${QZ.cnNum(Math.floor(deg))}度`;
const CX = 300, f1 = x => x.toFixed(1);
// 黄经 → 盘上角度：宝瓶（子宫）居下、狮子（午宫）居上，黄经增则逆时针
const ang = lon => (270 + lon - 315) * Math.PI / 180;
const PT = (lon, r) => [CX + r * Math.cos(ang(lon)), CX - r * Math.sin(ang(lon))];
// 沿弧往哪边走是「左、上」：上半圈黄经增是往左，下半圈是往右
const side = lon => Math.sin(ang(lon)) + Math.cos(ang(lon)) >= 0 ? 1 : -1;
function arc(a0, a1, r1, r2) {
  const [x0, y0] = PT(a0, r1), [x1, y1] = PT(a1, r1), [x2, y2] = PT(a1, r2), [x3, y3] = PT(a0, r2), big = mod(a1 - a0, 360) > 180 ? 1 : 0;
  return `M${f1(x0)} ${f1(y0)} A${r1} ${r1} 0 ${big} 0 ${f1(x1)} ${f1(y1)} L${f1(x2)} ${f1(y2)} A${r2} ${r2} 0 ${big} 1 ${f1(x3)} ${f1(y3)}Z`;
}
function wheelSVG(X, posOut) {
  const R1 = 294, R2 = 252, R3 = 198, R4 = 118, RG = 221;
  let s = '<svg viewBox="0 0 600 600" role="img" aria-label="七政四余圆盘">', t = '';      // s 是线与底色，t 是字：先画线后写字，字都压在线上
  const line = (c, l1, r1, l2, r2) => { const [ax, ay] = PT(l1, r1), [bx, by] = PT(l2, r2); return `<line class="${c}" x1="${f1(ax)}" y1="${f1(ay)}" x2="${f1(bx)}" y2="${f1(by)}"/>`; };
  const text = (c, lon, r, w) => { const [x, y] = PT(lon, r); return `<text class="${c}" x="${f1(x)}" y="${f1(y)}">${w}</text>`; };
  // 二十八宿
  X.xiu.forEach((x, i) => {
    const a0 = x.start, a1 = x.start + x.width, mid = a0 + x.width / 2, narrow = x.width < 3;
    s += `<path class="xbg x${Math.floor(i / 7)}" data-xiu="${i}" d="${arc(a0, a1, R1, R2)}"/>` + line('seg', a0, R1, a0, R2);
    t += text(i === X.ming.xiu ? 'xn on' : 'xn', mid, narrow ? R1 + 12 : (R1 + R2) / 2 + 6, `<title>${x.full}宿 · 距星 ${x.star} · 宽 ${x.width.toFixed(1)}°</title>${x.n}`);
    if (!narrow && x.width >= 6) t += text('xl', mid, (R1 + R2) / 2 - 10, ST[x.lord].s);
  });
  s += `<circle class="ring" cx="${CX}" cy="${CX}" r="${R1}"/><circle class="ring" cx="${CX}" cy="${CX}" r="${R2}"/>`;
  for (let d = 0; d < 360; d += 1) s += line('tick', d, R2, d, R2 - (d % 10 === 0 ? 7 : d % 5 === 0 ? 4.5 : 2.2));
  // 十二宫：支、宫名、宫主三样沿着弧排开，支总在左（两侧的宫在上），横写的字才不会撞在一起
  for (let k = 0; k < 12; k++) {
    const a0 = k * 30, zhi = mod(10 - k, 12), g = X.gongs[zhi], ming = zhi === X.ming.zhi, shen = zhi === X.shen.zhi, mark = ming ? ' ming' : shen ? ' shen' : '';
    const at = d => a0 + 15 + side(a0 + 15) * d;
    s += `<path class="gbg${mark}" data-gong-zhi="${zhi}" d="${arc(a0, a0 + 30, R2 - 8, R3)}"/>` + line('seg', a0, R2, a0, R4);
    t += text('gz' + mark, at(6.5), RG, `<title>${Z[zhi]}宫${QZ.CI[zhi]} · ${ST[g.lord].n}主</title>${Z[zhi]}`) + text('gc', at(-11.5), RG, ST[g.lord].s) +
      text('gh' + mark, at(-3), RG, g.house + (shen ? '<tspan class="sh">·身</tspan>' : ''));
  }
  s += `<circle class="ring" cx="${CX}" cy="${CX}" r="${R3}"/><circle class="inner" cx="${CX}" cy="${CX}" r="${R4}"/>` + line('asc', X.asc, R1, X.asc, R4);
  // 十一曜：按黄经排开，挤在一起的往旁边让
  const items = X.stars.map(st => ({ st, pos: st.lon })).sort((a, b) => a.pos - b.pos);
  for (let pass = 0; pass < 8; pass++) {
    for (let k = 0; k < items.length; k++) {
      const a = items[k], b = items[(k + 1) % items.length], gap = mod(b.pos - a.pos, 360);
      if (gap < 8.5) { a.pos = mod(a.pos - (8.5 - gap) / 2, 360); b.pos = mod(b.pos + (8.5 - gap) / 2, 360); }
    }
  }
  items.forEach(({ st, pos }) => {
    const [gx, gy] = PT(pos, R3 - 24);
    if (posOut) posOut[st.id] = [gx, gy];
    t += `<g class="qz-sn" data-star-id="${st.id}" data-zhi="${st.zhi}" data-xiu="${st.xiu}">` + line('pin', st.lon, R3, st.lon, R3 - 7) +
      `<text class="st${st.yu ? ' yu' : ''}" data-w="${st.wx}" data-id="${st.id}" x="${f1(gx)}" y="${f1(gy)}"><title>${st.n} ${xd(st.xiu, st.xdeg)}${st.retro ? ' 逆' : ''}</title>${st.s}</text>` +
      text('sd', pos, R3 - 45, QZ.XIU[st.xiu].n + Math.floor(st.xdeg)) + (st.retro || st.still ? text('sr', pos, R3 - 60, st.still ? '留' : '逆') : '') + '</g>';
  });
  // 命度（上升点）
  t += text('ascl', X.asc, R1 + 14, '命') + `<text class="c1" x="${CX}" y="${CX - 30}">命度</text><text class="c2" x="${CX}" y="${CX + 2}">${xd(X.ming.xiu, X.ming.xdeg)}</text>` +
    `<text class="c3" x="${CX}" y="${CX + 30}">命主${ST[X.mingZhu].s} · 度主${ST[X.duZhu].s}</text>`;
  if (posOut) {      // 理法透视在盘上画的箭头
    const arrow = (id, size, fill) => `<marker id="${id}" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="${size}" markerHeight="${size}" orient="auto"><path d="M1 1.5 L8.5 5 L1 8.5 Z" fill="${fill}"/></marker>`;
    t += '<defs>' + arrow('qzArrGold', 6, 'var(--qzp-gold, var(--jin))') + arrow('qzArrRed', 6.5, 'var(--qzp-zhu, var(--zhu))') + arrow('qzArrZi', 6, 'var(--qzp-zi-2, var(--zi-2))') + '</defs><g id="qzOverlay" class="qz-overlay" aria-hidden="true"></g>';
  }
  return s + t + '</svg>';
}

window.QZ_WHEEL = { svg: wheelSVG, pt: PT, side, R: { xiu: 294, gong: 252, star: 198, inner: 118 } };
})();
