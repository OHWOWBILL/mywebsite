/* =========================================================
   观象演理台 · 三个阶段共用的一份（YL_UI），断年、证事合用的几样，接着是「断年」（QZ_BLIND_UI）
   ---------------------------------------------------------
   共用的一份只管画和说：圆盘的环、星、生克的箭头，五行的象，右栏三段。
   星位、恩难、通关、月度都由 qizheng-logic.js、natal-engine.js 算好拿来，这里一个数都不算。
   ========================================================= */
(function (root) {
  'use strict';

  var need = typeof require === 'function' ? require : function () { return null; };
  var QZ = root.QZ || need('../qizheng/qizheng.js');
  var LOGIC = root.QZ_LOGIC || need('./qizheng-logic.js');

  var C = 210, RAD = Math.PI / 180;
  function mod(a, n) { return ((a % n) + n) % n; }
  function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }
  function f1(x) { return x.toFixed(1); }
  function pad2(n) { return String(n).padStart(2, '0'); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  /* ================ 一、圆盘 ================
     与七政正盘同向：午在上、卯在左，黄经增则逆时针 */
  function pt(lon, r) { var a = (lon - 45) * RAD; return [C + r * Math.cos(a), C - r * Math.sin(a)]; }
  function lonAt(x, y) { return mod(Math.atan2(C - y, x - C) / RAD + 45, 360); }
  function arc(a0, a1, r1, r2) {
    var p0 = pt(a0, r1), p1 = pt(a1, r1), p2 = pt(a1, r2), p3 = pt(a0, r2), big = mod(a1 - a0, 360) > 180 ? 1 : 0;
    return `M${f1(p0[0])} ${f1(p0[1])}A${r1} ${r1} 0 ${big} 0 ${f1(p1[0])} ${f1(p1[1])}L${f1(p2[0])} ${f1(p2[1])}A${r2} ${r2} 0 ${big} 1 ${f1(p3[0])} ${f1(p3[1])}Z`;
  }
  var QUAD = { '青龙': 0, '玄武': 1, '白虎': 2, '朱雀': 3 };
  var WXC = { '木': 'wm', '火': 'wh', '土': 'wt', '金': 'wj', '水': 'ws' };

  /* 二十八宿环 + 十二宫环。o：utc；r=[外,宿内,宫内]；on 亮的宿；key 金色的宫；two 紫色的宫；house 各宫名 */
  function rings(o) {
    var R1 = o.r[0], R2 = o.r[1], R3 = o.r[2], st = QZ.xiuStarts(o.utc), s = '', i, k, p;
    for (i = 0; i < 28; i++) {
      var w = mod(st[(i + 1) % 28] - st[i], 360), on = o.on && o.on[i] ? ' on' : '', X = QZ.XIU[i];
      s += `<path class="xs x${QUAD[X.xiang] || 0}${on}" data-xiu="${i}" d="${arc(st[i], st[i] + w, R1, R2)}"><title>${X.full}</title></path>`;
      p = pt(st[i] + w / 2, w < 3 ? R1 + 9 : (R1 + R2) / 2);
      s += `<text class="xn${on}" x="${f1(p[0])}" y="${f1(p[1])}">${X.n}</text>`;
    }
    for (k = 0; k < 12; k++) {
      var z = mod(10 - k, 12), c = o.key === z ? ' key' : o.two && o.two[z] ? ' two' : '';
      s += `<path class="gs${c}" data-zhi="${z}" d="${arc(k * 30, k * 30 + 30, R2, R3)}"/>`;
      if (o.house) {
        p = pt(k * 30 + 15, (R2 + R3) / 2); s += `<text class="gz${c}" x="${f1(p[0])}" y="${f1(p[1] - 7)}">${QZ.ZHI[z]}</text>`;
        s += `<text class="gh${c}" x="${f1(p[0])}" y="${f1(p[1] + 9)}">${esc(o.house[z])}</text>`;
      } else {
        p = pt(k * 30 + 15, (R2 + R3) / 2); s += `<text class="gz${c}" x="${f1(p[0])}" y="${f1(p[1])}">${QZ.ZHI[z]}</text>`;
      }
    }
    return s;
  }

  /* 一颗星。o：id 或 s/wx，x y，r 圈的大小（0 不画圈），cls，tag 星下小字，attr */
  function star(o) {
    var S = o.id ? QZ.STAR[o.id] : o;
    return `<g class="st ${o.cls || ''}" transform="translate(${f1(o.x)},${f1(o.y)})" ${o.attr || ''}>` +
      (o.hit ? `<circle class="hit" r="${o.hit}"/>` : '') +
      (o.halo ? `<circle class="halo" r="${f1(o.halo)}"/>` : '') +
      (o.r ? `<circle class="body" r="${o.r}"/>` : '') +
      `<text class="g ${WXC[S.wx] || ''}">${S.s}</text>` +
      (o.tag ? `<text class="t" y="${(o.r || 12) + 12}">${esc(o.tag)}</text>` : '') + '</g>';
  }

  /* 从 p 到 q 一支箭：sheng 绿、ke 朱、dong 灰。bend 弯多少，r0 r1 两头让开星 */
  function link(p, q, kind, text, o) {
    o = o || {};
    var r0 = o.r0 == null ? 23 : o.r0, r1 = o.r1 == null ? 25 : o.r1, dx = q[0] - p[0], dy = q[1] - p[1], L = Math.hypot(dx, dy);
    if (L < r0 + r1 + 10) return '';
    var b = o.bend || 0, m = [(p[0] + q[0]) / 2 - dy / L * b, (p[1] + q[1]) / 2 + dx / L * b];
    function to(a, r) { var l = Math.hypot(m[0] - a[0], m[1] - a[1]) || 1; return [a[0] + (m[0] - a[0]) * r / l, a[1] + (m[1] - a[1]) * r / l]; }
    var s = to(p, r0), e = to(q, r1), l = Math.hypot(e[0] - m[0], e[1] - m[1]) || 1, u = [(e[0] - m[0]) / l, (e[1] - m[1]) / l];
    var h = [e[0] - u[0] * 9, e[1] - u[1] * 9], t = [.25 * s[0] + .5 * m[0] + .25 * h[0], .25 * s[1] + .5 * m[1] + .25 * h[1]];
    return `<path class="lk ${kind}" d="M${f1(s[0])} ${f1(s[1])}Q${f1(m[0])} ${f1(m[1])} ${f1(h[0])} ${f1(h[1])}"/>` +
      `<path class="ah ${kind}" d="M${f1(e[0])} ${f1(e[1])}L${f1(h[0] - u[1] * 4.5)} ${f1(h[1] + u[0] * 4.5)}L${f1(h[0] + u[1] * 4.5)} ${f1(h[1] - u[0] * 4.5)}Z"/>` +
      (text ? `<text class="lt ${kind}" x="${f1(t[0])}" y="${f1(t[1])}">${text}</text>` : '');
  }

  /* 星各就各位：挨得太近就互相让开，沿圈、进退都行，只是不出自己那一宫。
     items [{ lon, big }]，big 是占多大（半径）；r 平常站的那一圈，lo、hi 进退的限度 */
  function seat(items, r, lo, hi) {
    var a = items.map(function (it, i) { var p = pt(it.lon, r + i * .3); return Object.assign({}, it, { x: p[0], y: p[1], home: Math.floor(mod(it.lon, 360) / 30) * 30 }); });
    for (var n = 0, hit = true; hit && n < 200; n++) {
      hit = false;
      a.forEach(function (p, i) {
        a.slice(i + 1).forEach(function (q) {
          var dx = q.x - p.x, dy = q.y - p.y, d = Math.hypot(dx, dy) || 1, k = (p.big + q.big - d) / d / 2;
          if (k > .005) { hit = true; p.x -= dx * k; p.y -= dy * k; q.x += dx * k; q.y += dy * k; }
        });
      });
      if (hit) a.forEach(function (s) {
        var w = mod(lonAt(s.x, s.y) - s.home + 165, 360) - 165, c = pt(s.home + clamp(w, 3, 27), clamp(Math.hypot(s.x - C, s.y - C), lo, hi));
        s.x = c[0]; s.y = c[1];
      });
    }
    return a;
  }

  function svgAt(svg, ev) {
    var r = svg.getBoundingClientRect(), v = svg.viewBox.baseVal;
    return [v.x + (ev.clientX - r.left) / r.width * v.width, v.y + (ev.clientY - r.top) / r.height * v.height];
  }
  /* 拖：鼠标、手指同一套。手指按在星上时不让页面跟着滚 */
  function draggable(el, svg, h) {
    var on = false;
    function end() { if (!on) return; on = false; if (h.end) h.end(); }
    el.classList.add('drag');
    el.addEventListener('touchstart', function (e) { e.preventDefault(); }, { passive: false });
    el.addEventListener('pointerdown', function (e) {
      if (e.button) return;
      on = true; try { el.setPointerCapture(e.pointerId); } catch (x) {}
      e.preventDefault(); e.stopPropagation();
      if (h.start) h.start(svgAt(svg, e), e);
    });
    el.addEventListener('pointermove', function (e) { if (on) h.move(svgAt(svg, e), e); });
    el.addEventListener('pointerup', end); el.addEventListener('pointercancel', end);
  }
  /* 点盘：认离手指最近的那颗（28 个单位以内，手机上也有 40px） */
  function nearest(pts, p, max) {
    var hit = null, d = max || 28;
    pts.forEach(function (o) { var k = Math.hypot(o.x - p[0], o.y - p[1]); if (k < d) { d = k; hit = o; } });
    return hit;
  }

  /* ================ 二、五行的话 ================
     与七政「理法」同用一份：/qizheng/qz-xiang.js */
  var XI = root.QZ_XIANG;

  /* ================ 三、右栏 ================ */
  function sec(name, html, cls) { return `<section class="yl-sec${cls ? ' ' + cls : ''}"><h3>${name}</h3><div>${html}</div></section>`; }
  function head(title, rows) {
    return `<div class="yl-head"><h2>${title}</h2>${rows && rows.length ? '<p>' + rows.map(function (r) { return `<span${r[2] ? ` title="${esc(r[2])}"` : ''}>${r[0]}${r[1] ? `<b>${r[1]}</b>` : ''}</span>`; }).join('') + '</p>' : ''}</div>`;
  }
  /* 原文：照录，出处点开到古籍页那一段 */
  function quote(q) { return `<p class="q">${esc(q.text)}</p><p class="s"><a href="${q.href}">《星平会海 · ${esc(q.t)}》</a></p>`; }
  function fromData(q) { return { t: q.title, href: `/guji/xing-ping-hui-hai/${q.pian}/#${q.anchor}`, text: q.text }; }

  /* 本机记着的几本 */
  function load(key) { try { return JSON.parse(localStorage.getItem(key) || '{}') || {}; } catch (e) { return {}; } }
  function save(key, all) { try { localStorage.setItem(key, JSON.stringify(all)); } catch (e) {} }

  root.YL_UI = {
    C: C, mod: mod, clamp: clamp, f1: f1, pad2: pad2, esc: esc,
    pt: pt, lonAt: lonAt, arc: arc, rings: rings, star: star, link: link, seat: seat, svgAt: svgAt, draggable: draggable, nearest: nearest, WXC: WXC,
    GEN: XI.GEN, KE: XI.KE, X: XI.X, HOUSE: XI.HOUSE, HOW: XI.HOW,
    role: XI.role, wu: XI.wu, say: XI.say, xiang: XI.xiang, CALM: XI.CALM,
    sec: sec, head: head, quote: quote, fromData: fromData, SRC: XI.SRC, atHouse: XI.atHouse, EN_AT: XI.EN_AT, NAN_AT: XI.NAN_AT, load: load, save: save
  };
})(this);

/* =========================================================
   断年、证事合用：命盘、年份、十二个月、记
   ========================================================= */
(function (root) {
  'use strict';
  var QZ = root.QZ, U = root.YL_UI;
  if (!QZ) return;
  var mod = U.mod, f1 = U.f1, pad2 = U.pad2, esc = U.esc, C = U.C, ZHI = QZ.ZHI;

  /* ---- 命盘：外头宿环、宫环带宫名；里头一圈是命里的星，再里一圈是流年走到的 ---- */
  var RING = [202, 177, 133], RN = 113, RT = 62;
  function mid(z) { return mod(10 - z, 12) * 30 + 15; }
  function pal(h) { return h === '命宫' ? h : h + '宫'; }   // 进句子的宫名：官禄宫、命宫
  /* o：chart；key 金色的宫；two 紫色的宫；on 亮的宿；natal 按星 id 给样子 { cls, attr, r }；
     tr 流年的星 [{ k, id, lon, xiu, cls, attr }]；ties 箭头 [{ from, to, kind, text }]（id、tr 的 k、'宫'+支序）；mid 当中三行字；tip、label */
  function disc(o) {
    var c = o.chart, at = {}, s = '', house = c.gongs.map(function (g) { return g.house; });
    var tr = o.tr || [], N = U.seat(c.stars.map(function (x) { return { lon: x.lon, st: x, big: (o.natal || {})[x.id] ? 14.5 : 9 }; }), RN, tr.length ? 103 : 66, 119);
    var T = U.seat(tr.map(function (x) { return Object.assign({ big: 14.5 }, x); }), RT, 40, 72);
    N.forEach(function (x) { at[x.st.id] = [x.x, x.y]; });
    T.forEach(function (x) { at[x.k] = [x.x, x.y]; });
    function where(k) { return at[k] || U.pt(mid(+String(k).slice(1)), RING[2]); }
    if (T.length) s += `<circle class="cr" cx="${C}" cy="${C}" r="88"/>`;
    var said = [], words = '';
    (o.ties || []).forEach(function (t) {
      var p = where(t.from), q = where(t.to), L = Math.hypot(p[0] - q[0], p[1] - q[1]);
      if (t.kind === 'own') { s += `<path class="own" d="M${f1(p[0])} ${f1(p[1])}L${f1(q[0] + (p[0] - q[0]) * 16 / (L || 1))} ${f1(q[1] + (p[1] - q[1]) * 16 / (L || 1))}"/>`; return; }
      // 两支箭挨着走、说的又是同一个字，字只写一回
      var m = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2], dup = said.some(function (x) { return x[2] === t.text && Math.hypot(x[0] - m[0], x[1] - m[1]) < 30; });
      if (!dup) said.push([m[0], m[1], t.text]);
      var a = U.link(p, q, t.kind, L > 92 && !dup ? t.text : '', { r0: 17, r1: String(t.to).charAt(0) === '宫' ? 3 : 18, bend: L > 92 ? 14 : 0 }).split('<text');
      s += a[0]; if (a[1]) words += '<text' + a[1];
    });
    s += words;
    if (o.mid) s += `<text class="fine" x="${C}" y="${C - 27}">${o.mid[0]}</text><text class="huge" x="${C}" y="${C}">${o.mid[1]}</text><text class="fine" x="${C}" y="${C + 28}">${o.mid[2]}</text>`;
    N.sort(function (x, y) { return x.big - y.big; }).forEach(function (x) {   // 要点的、说到的那几颗画在上头
      var a = (o.natal || {})[x.st.id], p = at[x.st.id];
      s += U.star({ id: x.st.id, x: p[0], y: p[1], r: a ? 14 : 0, hit: a && /pick/.test(a.cls) ? 22 : 0, cls: 'sm ' + (a ? a.cls : 'dim'),
        attr: `data-k="${x.st.id}" data-xiu="${x.st.xiu}" ${a && a.attr || ''}` });
    });
    T.forEach(function (x) {
      var p = at[x.k];
      s += U.star({ id: x.id, x: p[0], y: p[1], r: 14, hit: /pick/.test(x.cls) ? 22 : 0, cls: 'sm ' + (x.cls || ''), attr: `data-k="${esc(x.k)}" data-xiu="${x.xiu}" ${x.attr || ''}` });
    });
    return `<svg class="yl-disc" viewBox="0 0 420 420" role="group" aria-label="${esc(o.label || '命盘')}"><g>${U.rings({ utc: c.utc, r: RING, key: o.key, two: o.two, on: o.on, house: house })}</g>${s}${o.tip ? `<text class="tip" x="0" y="410">${o.tip}</text>` : ''}</svg>`;
  }

  /* ---- 一排年份：过去十年，一竖，往后六年；再早再晚的在末了那个下拉里 ---- */
  function years(o) {
    var a = '', opt = '', y;
    for (y = o.from; y <= o.to; y++) {
      if (y === o.cur && y > o.from) a += '<i class="bar" aria-hidden="true"></i>';
      a += `<button type="button" data-yr="${y}" class="${y === o.sel ? 'on' : ''}${o.dot && o.dot[y] ? ' dot' : ''}" aria-pressed="${y === o.sel}" title="${y - o.born} 岁${o.dot && o.dot[y] ? '，引动重' : ''}"><span>${y}</span><small>${o.small(y)}</small></button>`;
    }
    for (y = o.max; y >= o.min; y--) if (y < o.from || y > o.to) opt += `<option value="${y}"${y === o.sel ? ' selected' : ''}>${y}　${y - o.born} 岁</option>`;
    return `<div class="yl-years" role="group" aria-label="年份">${a}${opt ? `<select data-any aria-label="别的年份" class="${o.sel < o.from || o.sel > o.to ? 'on' : ''}"><option value="">别的年</option>${opt}</select>` : ''}</div>`;
  }
  /* 年份那一排不必每步重画，画过就只挪「当前」，手机上滑到哪儿还在哪儿 */
  function mountYears(box, key, o, pick) {
    var bar = box.firstElementChild;
    if (!bar || bar.dataset.y !== key) {
      box.innerHTML = years(o); bar = box.firstElementChild; bar.dataset.y = key;
      bar.addEventListener('click', function (e) { var b = e.target.closest('[data-yr]'); if (b) pick(+b.dataset.yr); });
      var any = bar.querySelector('[data-any]');
      if (any) any.onchange = function () { if (any.value) pick(+any.value); };
      var on = bar.querySelector('button.on');
      if (on) bar.scrollLeft = on.offsetLeft - (bar.clientWidth - on.offsetWidth) / 2;
    }
  }

  /* ---- 轻、中、重：数只写在 title 里 ---- */
  function level(v) { return v >= 4.5 ? '重' : v >= 2.2 ? '中' : '轻'; }
  function top(mo) { return mo.peaks.slice().sort(function (a, b) { return b.activityScore - a.activityScore; }); }
  function least(mo) {
    var lo = Math.min.apply(null, mo.months.map(function (m) { return m.activityScore; }));
    return mo.months.filter(function (m) { return m.activityScore === lo; });
  }
  function names(list) { return list.map(function (m) { return m.month; }).join('、') + ' 月'; }
  function heavy(mo) { var P = top(mo); return P.length ? `最重在 ${P[0].month} 月${P[1] ? `，其次 ${P[1].month} 月` : ''}` : '十二个月都轻'; }

  /* ---- 十二个月：先只有月名，点了才起柱 ---- */
  function months(mo, sel, open) {
    var P = top(mo), low = least(mo);
    return `<div class="yl-mon${open ? ' open' : ''}" role="group" aria-label="十二个月">` + mo.months.map(function (m) {
      var tag = !open ? '' : m === P[0] ? '重' : P[1] === m ? '次' : low.indexOf(m) >= 0 ? '轻' : '';
      var H = open ? Math.max(m.activityScore > 0 ? 3 : 0, m.norm * 46) : 0, all = m.activityScore || 1, rest = Math.max(0, m.activityScore - m.rawEn - m.rawNan);
      function bar(c, v) { return v > 0 && H ? `<i class="${c}" style="height:${f1(H * v / all)}px"></i>` : ''; }
      return `<button type="button" data-mo="${m.month}" class="${m.month === sel ? 'on' : ''}${m === P[0] && open ? ' top' : ''}" aria-pressed="${m.month === sel}" aria-label="${m.month}月"` +
        (open ? ` title="动静 ${m.activityScore}，扶 ${m.rawEn}，克 ${m.rawNan}"` : '') +
        `><span class="col">${tag ? `<em>${tag}</em>` : ''}${bar('d', rest)}${bar('n', m.rawNan)}${bar('e', m.rawEn)}</span><span>${m.month}<u>月</u></span><small>${m.jieqi.split('·')[1]}</small></button>`;
    }).join('') + '</div>' + (open ? '<p class="yl-key"><i class="e"></i>扶<i class="n"></i>克<i class="d"></i>只是动</p>' : '');
  }

  /* 这个月谁来了：太阳过宫、流年的星合冲。一件一句，末了一字是扶、克、动 */
  var ZQ = ['大寒', '冬至', '小雪', '霜降', '秋分', '处暑', '大暑', '夏至', '小满', '谷雨', '春分', '雨水'];   // 交这个中气，太阳进这一宫
  /* prev：同一颗星这个月已经说过的那一件。还在原宫就说「也」，换了宫就分先后（引擎一个月取两天，五号和十八号） */
  function event(e, lord, house, prev) {
    var kind = e.cat === 'en' ? 'en' : e.cat === 'nan' ? 'nan' : 'dong', r = U.role(lord.wx, e.starWx), sun = e.starId === 'ri', palace = /:palace$/.test(e.key), Z = ZHI[e.zhi] + '宫', n = QZ.STAR[e.starId].n;
    var stay = prev && prev.zhi === e.zhi, later = prev && (mod(e.lon - prev.lon, 360) < 180) !== !!(e.isRetro || e.starId === 'luo' || e.starId === 'ji');
    var who = stay ? n + '也' : sun ? `太阳过了${ZQ[e.zhi]}，` + (e.zhi === lord.zhi && !palace ? `就在${Z}，` : `走到${Z}，`) :
      '流年' + n + (prev ? (later ? (e.isRetro ? '随后退进' : '随后进了') : '先前还在') : e.isStill ? '停在' : e.isRetro ? '倒行到' : '走到') + Z + '，';
    if (/:still$/.test(e.key)) return `<p title="动静 ${e.w}">${stay ? n + '停着不走，又重一层' : `流年${n}停在${Z}不走`}。${U.say(lord.wx, e.starWx)}，<b class="${kind}">${kind === 'en' ? '扶' : kind === 'nan' ? '克' : '只是动'}</b>。</p>`;
    var to = palace ? (e.isOpp ? '对着' : '照进') + pal(house) : (e.isOpp ? '正对' : '挨着') + lord.n;
    var why = kind === 'nan' && r !== 'nan' ? '火性烈，进宫先按' : (kind === 'dong' && (r === 'en' || r === 'nan') ? '填实这一宫' : U.say(lord.wx, e.starWx)) + '，';
    return `<p title="${e.orb != null ? '相距 ' + e.orb + '°，' : ''}动静 ${e.w}">${who}${to}。${why}<b class="${kind}">${kind === 'en' ? '扶' : kind === 'nan' ? '克' : '只是动'}</b>${kind === 'nan' && r !== 'nan' ? '看' : ''}。</p>`;
  }
  var CALM = U.CALM;
  /* 一个月的理、象、原文 */
  function monthSay(mo, m, lord, house) {
    var P = top(mo), T = m.tongguan, E = m.events, first = E[0], lv = level(m.activityScore), li = '';
    if (m === P[0]) li = `${m.month} 月，${lv}${lv === '轻' ? '。一年里最重的也就是它。' : '，一年里最重的就是它。'}`;
    else if (m === P[1]) li = `${m.month} 月，${lv}，只比 ${P[0].month} 月轻。`;
    else li = `${m.month} 月，${lv}。`;
    var seen = {}, why = E.length ? E.map(function (e) { var p = seen[e.starId]; seen[e.starId] = e; return event(e, lord, house, p); }).join('') : `<p>太阳在${ZHI[m.sunZhi]}宫，流年的星也都不挨着${lord.n}，没人来动它。</p>`;
    if (T) { var w = T.chain.split('→'); why += `<p>${T.nanName}来克，${T.enName}在当中接着：${w[0]}生${w[1]}，${w[1]}生${w[2]}，克就缓了一层。</p>`; }
    return {
      li: `<p>${li}</p>` + why,
      xiang: T ? U.X.guan[T.chain.replace(/→/g, '')] + '。应在' + house + '：忙，可是有人接着。' : first ? U.xiang(lord.wx, first.starWx, house, first.cat === 'en' ? 'en' : first.cat === 'nan' ? 'nan' : 'dong') : CALM[lord.wx],
      src: T ? U.SRC.huake : first && first.starId !== 'ri' ? U.SRC.yuanshou : U.SRC.keying
    };
  }

  /* ---- 记：过去的年写实际出了什么；往后的先写下，到时再验 ---- */
  var VERDICT = { pending: '还没到', hit: '应了', partial: '应了一半', miss: '没应' };
  function stamp() { var d = new Date(); return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())} ${pad2(d.getHours())}:${pad2(d.getMinutes())}`; }
  /* o：when 「2019 年」；title 小字里的叫法，没给就用 when；note 旧话；rec 先写下的那条；ahead 是不是往后；draft 没写完的 */
  function memo(o) {
    if (o.rec) {
      var v = o.rec.verdict || 'pending';
      return U.sec('记', `<div class="yl-memo"><p>${esc(o.rec.text)}</p><small>${esc(o.title || o.when)}，${esc(o.rec.sealedAt)} 写下</small>
        <div class="yl-row"><div class="yl-seg">${Object.keys(VERDICT).map(function (k) { return `<button type="button" data-verdict="${k}" class="${k === v ? 'on' : ''}" aria-pressed="${k === v}">${VERDICT[k]}</button>`; }).join('')}</div><button type="button" class="yl-link push" data-unseal>撤回重写</button></div>
        <textarea rows="2" data-actual aria-label="到时实际怎样" placeholder="到时实际怎样">${esc(o.rec.actual || '')}</textarea><small data-stat>${o.rec.verifiedAt ? esc(o.rec.verifiedAt) + ' 验过' : '只存在这台设备上'}</small></div>`);
    }
    if (o.ahead) return U.sec('记', `<div class="yl-memo"><textarea rows="2" data-draft aria-label="${esc(o.when)}，先写下" placeholder="${esc(o.when)}会怎样，先写下">${esc(o.draft || '')}</textarea>
      <div class="yl-row"><button type="button" class="yl-btn" data-seal>先写下，到时再验</button><small data-stat>写下就不改，只存在这台设备上</small></div></div>`);
    return U.sec('记', `<div class="yl-memo"><textarea rows="2" data-note aria-label="${esc(o.when)}实际出了什么事" placeholder="${esc(o.when)}实际出了什么事">${esc(o.note || '')}</textarea><small data-stat>${o.note ? '记着了' : '只存在这台设备上'}</small></div>`);
  }
  /* 记过的几条：点开跳回那一年 */
  function ledger(list) {
    if (!list.length) return '';
    return `<details class="yl-list"><summary>记过 ${list.length} 条</summary><ul>${list.map(function (x) {
      return `<li><button type="button" data-jump="${esc(x.jump)}"><b>${esc(x.when)}</b><span>${esc(x.text)}</span>${x.verdict ? `<small>${VERDICT[x.verdict] || ''}</small>` : ''}</button></li>`; }).join('')}</ul></details>`;
  }
  /* 记的几个动作，断年、证事各传各的存法 */
  function bindMemo(box, h) {
    function q(s) { return box.querySelector(s); }
    var stat = q('[data-stat]'), note = q('[data-note]'), draft = q('[data-draft]'), act = q('[data-actual]');
    if (note) note.oninput = function () { h.note(note.value); stat.textContent = '记着了'; };
    if (draft) {
      draft.oninput = function () { h.draft(draft.value); };
      q('[data-seal]').onclick = function () { var t = draft.value.trim(); if (t) h.seal(t, stamp()); else { stat.textContent = '还没写'; draft.focus(); } };
    }
    if (act) {
      act.oninput = function () { var t = stamp(); h.patch({ actual: act.value, verifiedAt: t }); stat.textContent = t + ' 验过'; };
      box.querySelectorAll('[data-verdict]').forEach(function (b) { b.onclick = function () { h.patch({ verdict: b.dataset.verdict, verifiedAt: stamp() }, true); }; });
      q('[data-unseal]').onclick = h.unseal;
    }
    box.querySelectorAll('[data-jump]').forEach(function (b) { b.onclick = function () { h.jump(b.dataset.jump); }; });
  }
  /* 换了一步、一年：右栏的头若已滚到天幕后面，拉回来 */
  function backTo(el) {
    var d = el.getBoundingClientRect().top - document.getElementById('skyPane').offsetHeight - 8;
    if (d < 0) scrollBy(0, d);
  }
  /* 重画右栏之后，键盘焦点还回原来那个钮；那个钮没了，就到接着该按的那个 */
  function repaint(box, html) {
    var a = document.activeElement, k = a && box.contains(a) && [].slice.call(a.attributes).filter(function (x) { return /^data-/.test(x.name); })[0];
    box.innerHTML = html;
    if (k) { var b = box.querySelector(`[${k.name}="${k.value.replace(/"/g, '\\"')}"]`); b = b || box.querySelector('.yl-pick, .yl-next button, .yl-memo button'); if (b) b.focus({ preventScroll: true }); }
  }

  /* 一个月里来的星，画到里圈，箭头指着宫主或那一宫 */
  function monthStars(m, lordId, zhi) {
    var st = QZ.xiuStarts(m.utc), seen = {}, tr = [], ties = [];
    m.events.forEach(function (e, i) {
      var kind = e.cat === 'en' ? 'sheng' : e.cat === 'nan' ? 'ke' : 'dong', k = seen[e.starId];
      if (!k) { k = seen[e.starId] = 't' + i; tr.push({ k: k, id: e.starId, lon: e.lon, xiu: QZ.xiuOf(e.lon, st).i, cls: 'is-' + (e.cat === 'en' ? 'en' : e.cat === 'nan' ? 'nan' : 'no') }); }
      ties.push({ from: k, to: e.hitLord ? lordId : '宫' + zhi, kind: kind, text: kind === 'sheng' ? '生' : kind === 'ke' ? '克' : '动' });
    });
    return { tr: tr, ties: ties };
  }
  /* 天幕转到第一颗，标上几颗；sel 盘上牵线的那颗 */
  function lookUp(host, utc, list, cap, sel) {
    var a = list[0], xiu = QZ.xiuOf(a.lon, QZ.xiuStarts(utc)).i;
    host.skyDome.setState({ mode: 'ecliptic', utc: utc, sun: null, targetLon: a.lon, activeXiu: xiu, highlightXius: [xiu],
      planets: list.filter(function (x) { return x.star; }).map(function (x, i) { return { id: 'sky:' + x.id, label: x.star.n, shortLabel: x.star.s, wx: x.star.wx, lon: x.lon, lat: 0, haloScale: i ? 1.1 : 1.35 }; }) });
    host.setSkyCaption(`${QZ.XIU[xiu].full} <small>${cap}</small>`);
    host.setActiveTether(sel ? { selector: `[data-k="${sel}"] .g`, xiuIdx: xiu, planetId: 'sky:' + a.id } : null);
  }
  function monthSky(host, m, year) {
    var seen = {}, e = m.events[0], list = m.events.filter(function (x) { return seen[x.starId] ? false : (seen[x.starId] = true); }).map(function (x) { return { id: x.starId, star: QZ.STAR[x.starId], lon: x.lon }; });
    lookUp(host, m.utc, list, `${year} 年 ${m.month} 月，${QZ.STAR[e.starId].n}在${ZHI[e.zhi]}宫`, 't0');
  }
  /* 点盘认最近的那颗，键盘回车也行 */
  function tapStars(svg, fn) {
    svg.addEventListener('click', function (e) {
      var h = U.nearest([].map.call(svg.querySelectorAll('.pick'), function (g) { var t = g.transform.baseVal[0].matrix; return { x: t.e, y: t.f, el: g }; }), U.svgAt(svg, e), 26);
      if (h) fn(h.el);
    });
    svg.addEventListener('keydown', function (e) { var g = e.target.closest('.pick'); if (g && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); fn(g); } });
  }

  Object.assign(U, { pal: pal, monthStars: monthStars, lookUp: lookUp, monthSky: monthSky, tapStars: tapStars, disc: disc, mid: mid, mountYears: mountYears, level: level, top: top, least: least, names: names, heavy: heavy, months: months, event: event, monthSay: monthSay,
    VERDICT: VERDICT, memo: memo, ledger: ledger, bindMemo: bindMemo, backTo: backTo, repaint: repaint });
})(this);

/* =========================================================
   断年：一 定宫主　二 辨恩难　三 看应在哪月
   ========================================================= */
(function (root) {
  'use strict';
  var QZ = root.QZ, NATAL = root.QZ_NATAL, U = root.YL_UI;
  if (!QZ) return;
  var esc = U.esc, ZHI = QZ.ZHI;
  var LS_NOTES = 'yanli.blind.notes.v1', LS_PREREG = 'yanli.blind.prereg.v1';

  /* 宫主的样子，先是物 */
  var LORD = {
    tu: '一块田，种下去才有收，急不来', mu: '一棵树，一年长一圈，看不见它动', huo: '一炉火，有柴就旺，没柴就灭', jin: '一把刀，磨过才利，不磨就钝',
    shui: '一道活水，有来处就不断', ri: '日头，照到哪里，哪里看得见', yue: '月亮，有圆有缺，月月不同'
  };
  var NOUN = { '命宫': '自己', '财帛': '钱', '兄弟': '同辈', '田宅': '家里', '男女': '儿女、手上的作品', '奴仆': '底下人、杂事', '夫妻': '对面那个人', '疾厄': '身子',
    '迁移': '出门的事', '官禄': '职事', '福德': '心里', '相貌': '脸面' };
  var STEPS = ['一 定宫主', '二 辨恩难', '三 看应在哪月'];
  function gz(z) { return ZHI[z] + '宫'; }

  /* 这颗星掌哪几宫 */
  function owns(chart, id) { return chart.gongs.filter(function (g) { return g.lord === id; }).map(function (g) { return g.zhi; }).sort(function (a, b) { return a - b; }); }
  function ownsText(chart, id) {
    var z = owns(chart, id), n = QZ.STAR[id].n;
    return z.length === 1 ? `${n}只掌${gz(z[0])}，${ZHI[z[0]]}是${chart.gongs[z[0]].house}` : `${n}掌${ZHI[z[0]]}、${ZHI[z[1]]}两宫，${ZHI[z[0]]}是${chart.gongs[z[0]].house}，${ZHI[z[1]]}是${chart.gongs[z[1]].house}`;
  }

  /* 第二步的几颗星：引擎挑出的恩难，加上几颗不扶不克的。五行上能扶能克、却照不到这一宫的不拿来问，免得两说 */
  function pool(T) {
    var order = QZ.STARS.map(function (s) { return s.id; });
    return T.keyActors.concat(T.distractors.filter(function (d) { var r = U.role(T.limitLord.wx, d.star.wx); return r !== 'en' && r !== 'nan'; }))
      .slice().sort(function (a, b) { return order.indexOf(a.id) - order.indexOf(b.id); });
  }
  /* 扶、克、都不是。引擎叫「引动星」的只是动，不算扶也不算克 */
  function truth(a) { return !a.isCorrect || a.roleName === '引动星' ? 'no' : a.role === 'en' ? 'en' : 'nan'; }
  var WORD = { en: '扶', nan: '克', no: '都不是' };
  function nameOf(a) { return (a.source === 'transit' ? '流年' : '') + a.star.n; }

  /* 一颗星的理 */
  function why(a, T) {
    var L = T.limitLord, F = T.focusPalace, k = truth(a), at = (T.focusPalace.zhi - a.zhi + 12) % 12, onLord = /限主/.test(a.label || ''), n = nameOf(a);
    var t = a.source === 'transit' ? n + '走到' + gz(a.zhi) : n + '生在' + gz(a.zhi);
    if (!a.isCorrect && at !== 0 && at !== 6 && at !== 4 && at !== 8) t += `，照不到${gz(F.zhi)}`;
    else if (onLord) t += a.aspect.code === 'shou' ? `，跟${L.n}同宫` : `，正对着${L.n}`;
    else t += at === 0 ? `，就在${U.pal(F.house)}里` : at === 6 ? `，对着${U.pal(F.house)}` : `，跟${U.pal(F.house)}三合，拱过来，力轻`;
    if (a.stillAny) t += '，这一年还停过'; else if (a.retroAny) t += '，这一年还倒着走过';
    t += '。';
    if (a.star.yu) t += `${a.star.n}是${a.star.wx}的余气。`;
    var s = U.say(L.wx, a.star.wx);
    if (k === 'en') return t + `${s}，扶的是宫主${L.n}。`;
    if (k === 'nan') return t + `${s}，克的是宫主${L.n}。`;
    return t + `${s}，不算扶，也不算克${a.isCorrect ? '，只把这一宫的事引动' : ''}。`;
  }
  function look(a, T) {
    var k = truth(a);
    if (!a.isCorrect) return `${U.wu(T.limitLord.wx, a.star.wx)}。只是隔着宫，${T.focusPalace.house}这一年不看它。`;
    return U.xiang(T.limitLord.wx, a.star.wx, T.focusPalace.house, k === 'no' ? 'dong' : k);
  }
  function source(a, T) {
    var k = truth(a);
    return k === 'no' ? U.SRC.duizhao : a.source === 'transit' ? (k === 'en' ? U.SRC.enlai : U.SRC.nanlai) : U.atHouse(k, T.focusPalace.house);
  }
  /* 几颗都看完，一句收住 */
  function sum(T) {
    var n = { en: 0, nan: 0, no: 0 }, num = ['', '一', '两']; T.keyActors.forEach(function (a) { n[truth(a)]++; });
    if (n.en && n.nan) return `一扶一克${T.hasTongguan ? '，扶的在当中接着，克就缓了' : ''}。`;
    if (n.en) return `${num[n.en]}颗扶，没有克的。`;
    if (n.nan) return `${num[n.nan]}颗克，没有扶的。`;
    return n.no ? '没有扶，也没有克，只是动。' : '没有扶，也没有克，这一年平。';
  }

  function createBlindUI(host) {
    var S = { year: null, chart: '', mem: {} };
    function fresh() { return { step: 1, far: 1, miss: null, ans: {}, at: null, month: null, draft: '' }; }
    function st() { return S.mem[S.year] || (S.mem[S.year] = fresh()); }

    function pre(chart) { var i = chart.input; return `${i.y}-${i.mo}-${i.d}-${i.h}:${i.mi}`; }
    function noteKey(chart, y) { return pre(chart) + '|' + y; }
    function preKey(chart, y, m) { return `${pre(chart)}|${y}|${m || 0}`; }
    function records(chart) {
      var p = pre(chart) + '|', N = U.load(LS_NOTES), R = U.load(LS_PREREG), out = [];
      Object.keys(N).forEach(function (k) { if (k.indexOf(p) === 0 && N[k]) { var y = +k.slice(p.length); out.push({ y: y, m: 0, jump: y + '|0', when: y + ' 年', text: N[k] }); } });
      Object.keys(R).forEach(function (k) { var r = R[k]; if (k.indexOf(p) === 0) out.push({ y: r.year, m: r.month, jump: r.year + '|' + r.month, when: `${r.year} 年${r.month ? ' ' + r.month + ' 月' : ''}`, text: r.text, verdict: r.verdict || 'pending' }); });
      return out.sort(function (a, b) { return a.y - b.y || a.m - b.m; });
    }

    function render() {
      var chart = host.getChart(), scan = host.getScan(), fut = host.getFutureScan(), cur = host.getCurrentYear();
      if (!chart || !scan) return;
      var ck = `${chart.utc}|${chart.input.lat}|${chart.input.lon}|${chart.luoji}`, min = Math.min(cur - 1, chart.input.y + 1), max = cur + 10;
      if (ck !== S.chart) { S.chart = ck; S.year = null; S.mem = {}; }
      if (!S.year || S.year < min || S.year > max) S.year = scan.targets.length ? scan.targets[0].year : cur - 1;

      var T = NATAL.getBlindYearData(chart, S.year, scan, fut, cur), s = st(), F = T.focusPalace, L = T.limitLord, P = pool(T), mo = T.monthly;
      var m = s.month ? mo.months[s.month - 1] : null, a = P.filter(function (x) { return x.key === s.at; })[0], judged = P.every(function (x) { return s.ans[x.key]; });

      // 年份一排
      var dot = {}, hs = {};
      scan.targetYears.concat(fut.targetYears).forEach(function (y) { dot[y] = true; });
      scan.allYears.concat(fut.allYears).forEach(function (x) { hs[x.year] = x.focusPalace.house; });
      U.mountYears(host.ctrlEl, 'blind|' + ck + '|' + S.year, { from: scan.range[0], to: fut.range[1], cur: cur, sel: S.year, min: min, max: max, born: chart.input.y, dot: dot, small: function (y) { return hs[y]; } },
        function (y) { S.year = y; render(); });

      paint(chart, T, s, P, m, a);
      note(chart, T, s, P, m, a, judged, cur);
      sky(chart, T, s, m, a);
      bind(chart, T, s, P, cur);
    }

    /* ---- 盘 ---- */
    function paint(chart, T, s, P, m, a) {
      var F = T.focusPalace, L = T.limitLord, natal = {}, tr = [], ties = [], on = {};
      if (s.step === 1) {
        chart.stars.forEach(function (x) { if (!x.yu) natal[x.id] = { cls: 'pick' + (s.miss === x.id ? ' no' : ''), attr: `data-lord="${x.id}" tabindex="0" role="button" aria-label="${x.n}"` }; });
      } else {
        natal[L.id] = { cls: 'key', attr: '' };
        on[L.xiu] = true;
        ties.push({ from: '宫' + F.zhi, to: L.id, kind: 'own' });
      }
      if (s.step === 2) P.forEach(function (x) {
        var k = s.ans[x.key] ? truth(x) : '', cls = 'pick' + (k ? ' is-' + k : '') + (s.at === x.key ? ' at' : ''), attr = `data-act="${x.key}" tabindex="0" role="button" aria-label="${nameOf(x)}"`;
        if (x.source === 'transit') tr.push({ k: x.key, id: x.id, lon: x.lon, xiu: x.xiu, cls: cls, attr: attr }); else natal[x.id] = { cls: cls, attr: attr };
        if (k && x.isCorrect) ties.push({ from: x.source === 'transit' ? x.key : x.id, to: k === 'no' && !/限主/.test(x.label || '') ? '宫' + F.zhi : L.id, kind: k === 'en' ? 'sheng' : k === 'nan' ? 'ke' : 'dong', text: k === 'en' ? '生' : k === 'nan' ? '克' : '动' });
        if (s.at === x.key) on[x.xiu] = true;
      });
      if (s.step === 3 && m) { var M = U.monthStars(m, L.id, F.zhi); tr = M.tr; ties = ties.concat(M.ties); }
      host.stageEl.innerHTML = U.disc({ chart: chart, key: F.zhi, on: on, natal: natal, tr: tr, ties: ties, mid: s.step === 1 ? [T.age + ' 岁', T.year, '行到' + F.house] : null,
        tip: s.step === 1 ? '点一颗星' : tr.length ? '里圈流年，外圈命里' : '', label: `${T.year} 年命盘，行年${F.house}在${gz(F.zhi)}` });
    }

    /* ---- 右栏 ---- */
    function note(chart, T, s, P, m, a, judged, cur) {
      var F = T.focusPalace, L = T.limitLord, D = T.daxian, mo = T.monthly, Z = gz(F.zhi), rows, body;
      if (s.step === 1) {
        rows = [['行年', Z], ['大限', `${D.house} · ${gz(D.zhi)}`]];
        body = `<p class="yl-ask">${T.year} 年行到${F.house}（${Z}），宫主是哪颗星？</p>` +
          U.sec('理', s.miss ? `<p>${ownsText(chart, s.miss)}，不管${Z}。</p>` : `<p>${T.age} 岁，小限走到${Z}，${Z}是${F.house}。先认这一宫归哪颗星，再看那颗星受扶还是受克。</p>`) +
          U.sec('象', s.miss ? `<p>${LORD[s.miss]}。${NOUN[F.house]}这一年不照这个样子走。</p>` : '<p>一年落在一间屋里，先问这屋归谁。屋主过得好，屋里的事就顺。</p>') + U.sec('原文', U.quote(U.SRC.dongwei));
      } else if (s.step === 2) {
        rows = [['宫主', L.n], ['在', `${gz(L.zhi)}${QZ.xiuText(L.xiu, L.xdeg)}`]];
        body = (P.length ? `<p class="yl-ask">哪颗扶${L.n}，哪颗克${L.n}？</p><div class="yl-rows">${P.map(function (x) {
          var k = truth(x), got = s.ans[x.key];
          return `<div class="${s.at === x.key ? 'on' : ''}" data-row="${x.key}"${got && x.score ? ` title="分量 ${x.score}"` : ''}><span class="nm">${nameOf(x)}</span><span class="ps">${gz(x.zhi)} · ${x.star.wx}</span>` +
            (got ? `<span class="rt"><b class="${k === 'no' ? 'dong' : k}">${k === 'no' && x.isCorrect ? '只是动' : WORD[k]}</b></span>`
              : `<span class="rt">${['en', 'nan', 'no'].map(function (w) { return `<button type="button" class="yl-pick" data-say="${x.key}|${w}">${WORD[w]}</button>`; }).join('')}</span>`) + '</div>'; }).join('')}</div>` : '') +
          (judged ? `<div class="yl-next"><p>${sum(T)}</p><button type="button" class="yl-btn primary" data-go="3">看应在哪月</button></div>` : '') +
          (a && s.ans[a.key]
            ? U.sec('理', `<p>${s.ans[a.key] !== truth(a) ? `不是${s.ans[a.key] === 'no' ? '两不沾' : WORD[s.ans[a.key]]}。` : ''}${why(a, T)}</p>`) + U.sec('象', `<p>${look(a, T)}</p>`) + U.sec('原文', U.quote(source(a, T)))
            : U.sec('理', `<p>${ownsText(chart, L.id)}。它生在${gz(L.zhi)}，${L.zhi === F.zhi ? '就坐在这一宫' : '落在' + U.pal(chart.gongs[L.zhi].house)}${chart.gongs[L.zhi].lord === L.id ? '，是它自己的宫，站得稳' : ''}。这一年的${F.house}，全看它受扶还是受克。</p>`) +
              U.sec('象', `<p>${LORD[L.id]}。${NOUN[F.house]}这一年照这个样子走。</p>`) + U.sec('原文', U.quote(U.SRC.gongzhu)));
      } else {
        var tp = U.top(mo), lo = U.least(mo), say = m && U.monthSay(mo, m, L, F.house);
        rows = m && !tp.length ? [['十二个月', '都轻']] : m ? [['最重', tp[0].month + ' 月']].concat(tp[1] ? [['其次', tp[1].month + ' 月']] : []).concat(lo.length < 7 ? [['最轻', U.names(lo)]] : []) : [['宫主', L.n], ['在', gz(L.zhi)]];
        body = (m ? '' : `<p class="yl-ask">哪个月动得最重？</p>`) + U.months(mo, s.month, !!m) +
          (m ? U.sec('理', say.li) + U.sec('象', `<p>${say.xiang}</p>`) + U.sec('原文', U.quote(say.src)) + memoOf(chart, T, s, cur)
            : U.sec('理', `<p>太阳一个月过一宫。它走到${Z}、对着${Z}，或是碰着${L.n}，那个月就动；流年的星碰上也一样。</p>`) +
              U.sec('象', '<p>年是锅里的水，月是灶下那把柴。水早就热着，哪个月添柴，哪个月滚。</p>') + U.sec('原文', U.quote(U.SRC.keying)));
      }
      U.repaint(host.noteEl, `<nav class="yl-steps" aria-label="三步">${STEPS.map(function (t, i) {
        return `<button type="button" data-go="${i + 1}" class="${s.step === i + 1 ? 'on' : ''}"${s.step === i + 1 ? ' aria-current="step"' : ''}${i + 1 > s.far ? ' disabled' : ''}>${t}</button>`; }).join('')}</nav>` +
        U.head(`${T.year} 年 · ${F.house}`, rows) + body + U.ledger(records(chart)));
    }
    function memoOf(chart, T, s, cur) {
      var rec = U.load(LS_PREREG)[preKey(chart, T.year, s.month)], when = `${T.year} 年 ${s.month} 月`;
      return T.year >= cur || rec ? U.memo({ when: when, ahead: true, rec: rec, draft: s.draft }) : U.memo({ when: T.year + ' 年', note: U.load(LS_NOTES)[noteKey(chart, T.year)] });
    }

    /* ---- 天幕 ---- */
    function sky(chart, T, s, m, a) {
      var L = T.limitLord, F = T.focusPalace, utc = m && s.step === 3 ? m.utc : Date.UTC(T.year, 5, 15, 12, 0), lord = { id: 'lord', star: L, lon: L.lon };
      if (s.step === 1) return U.lookUp(host, utc, [{ id: 'gong', lon: U.mid(F.zhi) }], `行年${F.house}，在${gz(F.zhi)}`, null);
      if (s.step === 3 && m && m.events.length) return U.monthSky(host, m, T.year);
      if (s.step === 2 && a) return U.lookUp(host, utc, [{ id: a.key, star: a.star, lon: a.lon }, lord], `${nameOf(a)}在${gz(a.zhi)}`, a.source === 'transit' ? a.key : a.id);
      U.lookUp(host, utc, [lord], `宫主${L.n}在${gz(L.zhi)}`, L.id);
    }

    /* ---- 动手 ---- */
    function bind(chart, T, s, P, cur) {
      var svg = host.stageEl.firstChild, box = host.noteEl;
      function lord(id) { if (id === T.limitLordId) { s.miss = null; s.step = 2; s.far = Math.max(s.far, 2); } else s.miss = id; render(); }
      function act(k) { s.at = k; render(); }
      function press(el) { if (el.dataset.lord) lord(el.dataset.lord); else if (el.dataset.act) act(el.dataset.act); }
      host.bindHoverTether(svg);
      U.tapStars(svg, press);

      box.querySelectorAll('[data-go]').forEach(function (b) { b.onclick = function () { var n = +b.dataset.go; s.step = n; s.far = Math.max(s.far, n); if (n === 2) s.at = null; render(); U.backTo(box); }; });
      box.querySelectorAll('[data-say]').forEach(function (b) { b.onclick = function () { var k = b.dataset.say.split('|'); s.ans[k[0]] = k[1]; s.at = k[0]; render(); }; });
      box.querySelectorAll('[data-row]').forEach(function (r) {
        r.addEventListener('click', function (e) { if (!e.target.closest('button') && s.at !== r.dataset.row) act(r.dataset.row); });
      });
      box.querySelectorAll('[data-mo]').forEach(function (b) { b.onclick = function () { s.month = +b.dataset.mo; s.draft = ''; render(); }; });

      var pk = preKey(chart, T.year, s.month);
      function put(rec) { var all = U.load(LS_PREREG); if (rec) all[pk] = rec; else delete all[pk]; U.save(LS_PREREG, all); }
      U.bindMemo(box, {
        note: function (v) { var all = U.load(LS_NOTES); all[noteKey(chart, T.year)] = v; U.save(LS_NOTES, all); },
        draft: function (v) { s.draft = v; },
        seal: function (text, at) {
          var d = NATAL.evalMonthDynamics(chart, T, T.monthly.months[s.month - 1]);   // 当时的体用、极性一并存着，格式照旧
          put({ year: T.year, month: s.month, text: text, sealedAt: at, yong: `${d.yong.house}（${ZHI[d.yong.zhi]}）`, ti: `${d.ti.house}（${ZHI[d.ti.zhi]}）`,
            polarSnap: d.polarities.map(function (p) { return p.label + ':' + p.tag; }).join(' / '), verdict: 'pending', actual: '', verifiedAt: null });
          s.draft = ''; render();
        },
        unseal: function () { var r = U.load(LS_PREREG)[pk]; s.draft = r ? r.text : ''; put(null); render(); },
        patch: function (x, again) { var r = U.load(LS_PREREG)[pk]; if (!r) return; put(Object.assign(r, x)); if (again) render(); },
        jump: function (j) {
          var k = j.split('|'); S.year = +k[0];
          var t = NATAL.getBlindYearData(chart, S.year, host.getScan(), host.getFutureScan(), cur), n = st(), tp = U.top(t.monthly)[0];
          pool(t).forEach(function (x) { n.ans[x.key] = n.ans[x.key] || truth(x); });
          n.step = n.far = 3; n.month = +k[1] || n.month || (tp ? tp.month : 1); render(); scrollTo(0, 0);
        }
      });
    }

    return { render: render, reset: function () { S.mem = {}; } };
  }

  root.QZ_BLIND_UI = createBlindUI;
  root.YL_BLIND = { pool: pool, truth: truth, why: why, look: look, source: source, sum: sum, ownsText: ownsText };
})(this);
