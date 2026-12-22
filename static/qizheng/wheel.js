/* 七政圆盘：把 QZ.chart 的一盘画成 SVG。七政（/qizheng/）、合参（/hecan/）共用。
   样式在 wheel.css；要先载 /qizheng/qizheng.js。挂 window.QZ_WHEEL = { svg(X, posOut), pt(黄经, 半径), R } */
(function () {
'use strict';
const QZ = window.QZ, ST = QZ.STAR, Z = QZ.ZHI;
const mod = (a, n) => ((a % n) + n) % n;
const xd = (i, deg) => `${QZ.XIU[i].n}${QZ.cnNum(Math.floor(deg))}度`;
const CX = 300, f1 = x => x.toFixed(1);
// 黄经 → 盘上角度：宝瓶（子宫）居下、狮子（午宫）居上，黄经增则逆时针
const ang = lon => (270 + lon - 315) * Math.PI / 180;
const PT = (lon, r) => [CX + r * Math.cos(ang(lon)), CX - r * Math.sin(ang(lon))];
function arc(a0, a1, r1, r2) {
  const [x0, y0] = PT(a0, r1), [x1, y1] = PT(a1, r1), [x2, y2] = PT(a1, r2), [x3, y3] = PT(a0, r2), big = mod(a1 - a0, 360) > 180 ? 1 : 0;
  return `M${f1(x0)} ${f1(y0)} A${r1} ${r1} 0 ${big} 0 ${f1(x1)} ${f1(y1)} L${f1(x2)} ${f1(y2)} A${r2} ${r2} 0 ${big} 1 ${f1(x3)} ${f1(y3)}Z`;
}
function wheelSVG(X, posOut) {
  const R1 = 294, R2 = 252, R3 = 198, R4 = 118;
  let s = '<svg viewBox="0 0 600 600" role="img" aria-label="七政四余圆盘">';
  // 二十八宿
  X.xiu.forEach((x, i) => {
    const a0 = x.start, a1 = x.start + x.width, on = i === X.ming.xiu;
    s += `<path class="xbg x${Math.floor(i / 7)}" data-xiu="${i}" d="${arc(a0, a1, R1, R2)}"/>`;
    const [lx, ly] = PT(a0, R1), [mx, my] = PT(a0, R2);
    s += `<line class="seg" x1="${f1(lx)}" y1="${f1(ly)}" x2="${f1(mx)}" y2="${f1(my)}"/>`;
    const mid = a0 + x.width / 2, narrow = x.width < 3;
    const [nx, ny] = PT(mid, narrow ? R1 + 12 : (R1 + R2) / 2 + 6), [qx, qy] = PT(mid, (R1 + R2) / 2 - 10);
    s += `<text class="xn${on ? ' on' : ''}" x="${f1(nx)}" y="${f1(ny)}"><title>${x.full}宿 · 距星 ${x.star} · 宽 ${x.width.toFixed(1)}°</title>${x.n}</text>`;
    if (!narrow && x.width >= 6) s += `<text class="xl" x="${f1(qx)}" y="${f1(qy)}">${ST[x.lord].s}</text>`;
  });
  s += `<circle class="ring" cx="${CX}" cy="${CX}" r="${R1}"/><circle class="ring" cx="${CX}" cy="${CX}" r="${R2}"/>`;
  for (let d = 0; d < 360; d += 1) {
    const len = d % 10 === 0 ? 7 : d % 5 === 0 ? 4.5 : 2.2, [ax, ay] = PT(d, R2), [bx, by] = PT(d, R2 - len);
    s += `<line class="tick" x1="${f1(ax)}" y1="${f1(ay)}" x2="${f1(bx)}" y2="${f1(by)}"/>`;
  }
  // 十二宫
  for (let k = 0; k < 12; k++) {
    const a0 = k * 30, zhi = mod(10 - k, 12), g = X.gongs[zhi], ming = zhi === X.ming.zhi, shen = zhi === X.shen.zhi;
    s += `<path class="gbg${ming ? ' ming' : shen ? ' shen' : ''}" data-gong-zhi="${zhi}" d="${arc(a0, a0 + 30, R2 - 8, R3)}"/>`;
    const [lx, ly] = PT(a0, R2), [mx, my] = PT(a0, R4);
    s += `<line class="seg" x1="${f1(lx)}" y1="${f1(ly)}" x2="${f1(mx)}" y2="${f1(my)}"/>`;
    const [zx, zy] = PT(a0 + 15, R2 - 21), [cx, cy] = PT(a0 + 6, R2 - 21), [hx, hy] = PT(a0 + 15, R3 + 12);
    s += `<text class="gz" x="${f1(zx)}" y="${f1(zy)}"><title>${Z[zhi]}宫${QZ.CI[zhi]} · ${ST[g.lord].n}主</title>${Z[zhi]}</text><text class="gc" x="${f1(cx)}" y="${f1(cy)}">${ST[g.lord].s}</text>`;
    s += `<text class="gh${ming ? ' ming' : shen ? ' shen' : ''}" x="${f1(hx)}" y="${f1(hy)}">${g.house}${shen ? '·身' : ''}</text>`;
  }
  s += `<circle class="ring" cx="${CX}" cy="${CX}" r="${R3}"/>`;
  // 十一曜：按黄经排开，挤在一起的往旁边让
  const items = X.stars.map(st => ({ st, pos: st.lon })).sort((a, b) => a.pos - b.pos);
  for (let pass = 0; pass < 8; pass++) {
    for (let k = 0; k < items.length; k++) {
      const a = items[k], b = items[(k + 1) % items.length], gap = mod(b.pos - a.pos, 360);
      if (gap < 8.5) { a.pos = mod(a.pos - (8.5 - gap) / 2, 360); b.pos = mod(b.pos + (8.5 - gap) / 2, 360); }
    }
  }
  s += `<circle class="inner" cx="${CX}" cy="${CX}" r="${R4}"/>`;
  items.forEach(({ st, pos }) => {
    const [px, py] = PT(st.lon, R3), [qx, qy] = PT(st.lon, R3 - 7), [gx, gy] = PT(pos, R3 - 24), [dx, dy] = PT(pos, R3 - 45), [rx, ry] = PT(pos, R3 - 60);
    if (posOut) posOut[st.id] = [gx, gy];
    s += `<g class="qz-sn" data-star-id="${st.id}" data-zhi="${st.zhi}" data-xiu="${st.xiu}">`;
    s += `<line class="pin" x1="${f1(px)}" y1="${f1(py)}" x2="${f1(qx)}" y2="${f1(qy)}"/>`;
    s += `<text class="st${st.yu ? ' yu' : ''}" data-w="${st.wx}" data-id="${st.id}" x="${f1(gx)}" y="${f1(gy)}"><title>${st.n} ${xd(st.xiu, st.xdeg)}${st.retro ? ' 逆' : ''}</title>${st.s}</text>`;
    s += `<text class="sd" x="${f1(dx)}" y="${f1(dy)}">${QZ.XIU[st.xiu].n}${Math.floor(st.xdeg)}</text>`;
    if (st.retro || st.still) s += `<text class="sr" x="${f1(rx)}" y="${f1(ry)}">${st.still ? '留' : '逆'}</text>`;
    s += '</g>';
  });
  // 命度（上升点）
  const [ax, ay] = PT(X.asc, R1), [bx, by] = PT(X.asc, R4), [tx, ty] = PT(X.asc, R1 + 14);
  s += `<line class="asc" x1="${f1(ax)}" y1="${f1(ay)}" x2="${f1(bx)}" y2="${f1(by)}"/><text class="ascl" x="${f1(tx)}" y="${f1(ty)}">命</text>`;
  s += `<text class="c1" x="${CX}" y="${CX - 30}">命度</text><text class="c2" x="${CX}" y="${CX + 2}">${xd(X.ming.xiu, X.ming.xdeg)}</text>`;
  s += `<text class="c3" x="${CX}" y="${CX + 30}">命主${ST[X.mingZhu].s} · 度主${ST[X.duZhu].s}</text>`;
  if (posOut) {
    s += '<defs>';
    s += '<marker id="qzArrGold" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M1 1.5 L8.5 5 L1 8.5 Z" fill="var(--qzp-gold, var(--jin))"/></marker>';
    s += '<marker id="qzArrRed" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto"><path d="M1 1.5 L8.5 5 L1 8.5 Z" fill="var(--qzp-zhu, var(--zhu))"/></marker>';
    s += '<marker id="qzArrZi" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M1 1.5 L8.5 5 L1 8.5 Z" fill="var(--qzp-zi-2, var(--zi-2))"/></marker>';
    s += '</defs>';
    s += '<g id="qzOverlay" class="qz-overlay" aria-hidden="true"></g>';
  }
  return s + '</svg>';
}

window.QZ_WHEEL = { svg: wheelSVG, pt: PT, R: { xiu: 294, gong: 252, star: 198, inner: 118 } };
})();
