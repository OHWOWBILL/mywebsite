/* =========================================================
   星平演道台 · 五个模块共用的小件（xp-ui.js）
   引文、小题标签、四柱表、柱下的生克弧线、十二宫圆盘、右栏的理。
   只管画，不管对错。
   ========================================================= */
(function (root) {
  'use strict';
  var ENG = root.XP_ENGINE, BZ = root.BZ;
  var BOOK = '/guji/xing-ping-hui-hai/';

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  }
  function wxG(g) { return ENG.GAN_WX[g] || '土'; }
  function wxZ(z) { return ENG.ZHI_WX[z] || '土'; }
  function gan(g) { return '<b class="wx-' + wxG(g) + '">' + esc(g) + '</b>'; }
  function gz(s) { return '<span class="gz"><b class="wx-' + wxG(s[0]) + '">' + esc(s[0]) + '</b><b class="wx-' + wxZ(s[1]) + '">' + esc(s[1]) + '</b></span>'; }

  /* 原文：楷体一句，后面是出处，点出处到古籍页那一段 */
  function src(ref) {
    return '<a class="xp-src" href="' + BOOK + esc(ref.slug) + '/#' + esc(ref.id) + '" target="_blank" rel="noopener">《' + esc(ref.title) + '》</a>';
  }
  function quote(ref, text) {
    var t = text || ref.quote;
    if (!/[。？！]$/.test(t)) t += '。';
    return '<q>' + esc(t) + '</q> ' + src(ref);
  }
  function lead(ref, text) { return '<blockquote class="xp-lead">' + quote(ref, text) + '</blockquote>'; }
  function cite(ref, text) { return '<blockquote class="xp-cite">' + quote(ref, text) + '</blockquote>'; }

  /* 小题：一排文字标签，当前的下面一条细线，做过的旁边一个小圆点 */
  function tabs(items, attr) {
    return '<div class="xp-tabs" role="tablist">' + items.map(function (it) {
      return '<button type="button" role="tab" aria-selected="' + !!it.on + '" class="' + (it.on ? 'on' : '') + (it.done ? ' did' : '') + '" ' + attr + '="' + esc(it.k) + '">' + esc(it.t) + '</button>';
    }).join('') + '</div>';
  }
  function seg(items, attr) {
    return '<div class="xp-seg">' + items.map(function (it) {
      return '<button type="button" class="' + (it.on ? 'on' : '') + '" aria-pressed="' + !!it.on + '" ' + attr + '="' + esc(it.k) + '">' + esc(it.t) + '</button>';
    }).join('') + '</div>';
  }

  /* 十神、藏干照八字引擎算，不手写 */
  function ss(dayGan, g) {
    if (!dayGan || !g) return '';
    var n = BZ.shishen(BZ.GAN.indexOf(dayGan), BZ.GAN.indexOf(g));
    return n === '七杀' ? '七煞' : n;
  }
  function cang(z) { return BZ.CANG[BZ.ZHI.indexOf(z)].map(function (i) { return BZ.GAN[i]; }); }
  function cangHtml(z, lit) { return cang(z).map(function (g) { return '<span class="wx-' + wxG(g) + (lit && lit.indexOf(g) >= 0 ? ' lit' : '') + '">' + g + '</span>'; }).join(''); }

  /* 四柱表。cols: [{hd, gz, role, cls, ss, lit, litk}]，rows 挑要哪几行：ss 十神、cg 藏干、role 注。
     lit 含 g 点亮天干，含 z 点亮地支；litk 是要点亮的藏干；raw 是自己写的 [十神, 天干, 地支, 藏干] */
  function pillars(cols, o) {
    o = o || {};
    var rows = o.rows || { ss: 1, cg: 1, role: 1 };
    var h = '<div class="xp-gz' + (o.cls ? ' ' + o.cls : '') + '" style="--n:' + cols.length + '">';
    if (o.lab !== false) {
      h += '<div class="c lab"><i>&nbsp;</i>' + (rows.ss ? '<i>十神</i>' : '') + '<i class="g">天干</i><i class="g">地支</i>' + (rows.cg ? '<i>藏干</i>' : '') + (rows.role ? '<i class="r"></i>' : '') + '</div>';
    }
    cols.forEach(function (c, i) {
      if (c.raw) {
        h += '<div class="c' + (c.cls ? ' ' + c.cls : '') + '" data-col="' + i + '"><i>' + c.hd + '</i>' + (rows.ss ? '<i class="s">' + (c.raw[0] || '&nbsp;') + '</i>' : '') +
          '<i class="g">' + c.raw[1] + '</i><i class="g">' + c.raw[2] + '</i>' + (rows.cg ? '<i class="k">' + c.raw[3] + '</i>' : '') + (rows.role ? '<i class="r">' + (c.role || '&nbsp;') + '</i>' : '') + '</div>';
        return;
      }
      var has = c.gz && c.gz.length === 2, day = has && c.isDay;
      h += '<div class="c' + (c.cls ? ' ' + c.cls : '') + (c.isDay ? ' day' : '') + (has ? '' : ' blank') + '"' + (c.attr || '') + ' data-col="' + i + '">' +
        '<i>' + (c.hd || '&nbsp;') + '</i>' +
        (rows.ss ? '<i class="s">' + (day ? '日主' : has ? esc(c.ss || ss(o.day, c.gz[0])) : '&nbsp;') + '</i>' : '') +
        '<i class="g">' + (has ? '<b class="wx-' + wxG(c.gz[0]) + (/g/.test(c.lit) ? ' lit' : '') + '">' + esc(c.gz[0]) + '</b>' : '') + '</i>' +
        '<i class="g">' + (has ? '<b class="wx-' + wxZ(c.gz[1]) + (/z/.test(c.lit) ? ' lit' : '') + '">' + esc(c.gz[1]) + '</b>' : '') + '</i>' +
        (rows.cg ? '<i class="k">' + (has ? cangHtml(c.gz[1], c.litk) : '&nbsp;') + '</i>' : '') +
        (rows.role ? '<i class="r">' + (c.role || '&nbsp;') + '</i>' : '') + '</div>';
    });
    return h + '</div>';
  }

  /* 柱下的弧线：照各柱真实位置画，字才不会被缩小。links: [从, 到, 字, 好坏] */
  var NS = 'http://www.w3.org/2000/svg';
  function arcs(host, links, colX, opt) {
    opt = opt || {};
    var W = host.clientWidth, step = opt.step || 16, base = opt.base || 22, H = opt.h || 92;
    var svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('width', W); svg.setAttribute('height', H); svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H);
    svg.setAttribute('role', 'img');
    // 同一柱上几条线的端点左右错开，去得远的在外
    var ends = {};
    links.forEach(function (l, k) {
      [[l[0], l[1]], [l[1], l[0]]].forEach(function (p) { (ends[p[0]] = ends[p[0]] || []).push({ k: k, to: p[1] }); });
    });
    var off = {};
    Object.keys(ends).forEach(function (c) {
      var L = ends[c].slice().sort(function (a, b) {
        var da = a.to - c, db = b.to - c, sa = da < 0 ? -1 : 1, sb = db < 0 ? -1 : 1;
        return sa !== sb ? sa - sb : db - da;
      });
      L.forEach(function (e, i) { off[c + ':' + e.k] = (i - (L.length - 1) / 2) * 12; });
    });
    var h = '';
    links.forEach(function (l, k) {
      var x1 = colX(l[0]) + off[l[0] + ':' + k], x2 = colX(l[1]) + off[l[1] + ':' + k];
      var span = Math.abs(l[1] - l[0]), d = base + (span - 1) * step;
      var cls = l[4] ? 'cut' : l[3] > 0 ? 'good' : l[3] < 0 ? 'bad' : l[3] === 0 ? 'mid' : 'base';
      var c = d * 1.333, mx = (x1 + x2) / 2;
      h += '<g class="' + cls + '"><path d="M' + x1 + ' 4C' + x1 + ' ' + (c + 4) + ' ' + x2 + ' ' + (c + 4) + ' ' + x2 + ' 9"/>' +
        '<path class="tip" d="M' + (x2 - 4) + ' 10L' + x2 + ' 3L' + (x2 + 4) + ' 10Z"/>' +
        '<rect x="' + (mx - 10) + '" y="' + (d - 6) + '" width="20" height="20"/>' +
        '<text x="' + mx + '" y="' + (d + 5) + '" text-anchor="middle" dominant-baseline="central">' + esc(l[2]) + '</text></g>';
    });
    svg.innerHTML = h;
    host.replaceChildren(svg);
  }

  /* 右栏：结论一行（金只点在这里），理、原文各一段 */
  function head(title, sub, plain) {
    return '<div class="xp-head"><h2>' + (plain ? title : '<span class="jin">' + title + '</span>') + '</h2>' + (sub ? '<p>' + sub + '</p>' : '') + '</div>';
  }
  function sec(name, html) { return '<section class="xp-sec"><h3>' + name + '</h3><div>' + html + '</div></section>'; }
  function para(t) { return '<p>' + esc(t) + '</p>'; }
  /* 各差在哪：rows [{n, sub, mark, t}] */
  function opts(rows, cls) {
    return '<div class="xp-opts' + (cls ? ' ' + cls : '') + '">' + rows.map(function (r) {
      return '<div><span class="n">' + r.n + (r.sub ? '<small>' + esc(r.sub) + '</small>' : '') + '</span><p>' + (r.mark ? '<b>' + esc(r.mark) + '</b>' : '') + esc(r.t) + '</p></div>';
    }).join('') + '</div>';
  }

  /* 十二宫圆盘：午在上，子在下，顺着地支往右转。画在 360 见方里 */
  var C = 180;
  function pt(r, deg) { var a = deg * Math.PI / 180; return [+(C + Math.cos(a) * r).toFixed(1), +(C + Math.sin(a) * r).toFixed(1)]; }
  function zhiDeg(z) { return (z - 6) * 30 - 90; }
  function lonDeg(lon) { return 45 - lon; }           // 黄经往前走，在盘上是逆着转
  function band(r1, r2, a1, a2) {
    var A = pt(r2, a1), B = pt(r2, a2), E = pt(r1, a2), F = pt(r1, a1), big = Math.abs(a2 - a1) > 180 ? 1 : 0;
    return 'M' + A + 'A' + r2 + ' ' + r2 + ' 0 ' + big + ' 1 ' + B + 'L' + E + 'A' + r1 + ' ' + r1 + ' 0 ' + big + ' 0 ' + F + 'Z';
  }
  function txt(xy, t, cls) { return '<text x="' + xy[0] + '" y="' + xy[1] + '"' + (cls ? ' class="' + cls + '"' : '') + '>' + esc(t) + '</text>'; }
  /* o: r1 r2 宫环内外径，cell(z) 给 {cls, name, sub, attr}，under、over 是自己画的 */
  function disc(o) {
    var r1 = o.r1 || 124, r2 = o.r2 || 174, h = o.under || '';
    for (var z = 0; z < 12; z++) {
      var c = o.cell(z), a = zhiDeg(z), m = pt((r1 + r2) / 2, a), two = c.sub != null;
      h += '<path class="gs' + (c.cls ? ' ' + c.cls : '') + '" data-zhi="' + z + '" d="' + band(r1, r2, a - 15, a + 15) + '"' + (c.attr || '') + '/>' +
        '<g pointer-events="none">' + txt([m[0], m[1] - (two ? 8 : 0)], c.name, 'gz' + (c.tcls ? ' ' + c.tcls : '')) + (two ? txt([m[0], m[1] + 10], c.sub, 'gn' + (c.tcls ? ' ' + c.tcls : '')) : '') + '</g>';
    }
    return '<svg class="xp-disc" viewBox="2 2 356 356" role="img" aria-label="' + esc(o.label || '十二宫') + '">' + h + (o.over || '') + '</svg>';
  }
  /* 一颗星：字垫一块盘色 */
  function star(xy, s, wx, o) {
    o = o || {};
    var r = o.r || 15;
    return '<g class="st' + (o.cls ? ' ' + o.cls : '') + '"' + (o.attr || '') + ' transform="translate(' + xy[0] + ' ' + xy[1] + ')">' +
      (o.hit ? '<circle r="' + o.hit + '" style="fill:transparent;stroke:none"/>' : '') +
      '<circle r="' + r + '"/><text y=".5" class="wx-' + wx + '">' + esc(s) + '</text></g>';
  }

  /* 重画一遍，键盘的焦点留在原来那一颗上 */
  function redraw(box, fn) {
    var a = document.activeElement, sel = '';
    if (a && a !== box && box.contains(a)) {
      for (var i = 0; i < a.attributes.length; i++) if (/^data-/.test(a.attributes[i].name)) { sel = '[' + a.attributes[i].name + '="' + a.attributes[i].value + '"]'; break; }
    }
    fn();
    var b = sel && box.querySelector(sel);
    if (b) b.focus({ preventScroll: true });
  }
  /* 窄屏上理在盘下面：点了以后看不见，就往上推一点，刚点的那颗仍留在屏上 */
  function peek(box) {
    if (root.innerWidth > 1080) return;
    var e = box.querySelector('.xp-side .xp-sec') || box.querySelector('.xp-side .xp-head'), pan = box.querySelector('.xp-pan');
    if (!e || !pan) return;
    var over = e.getBoundingClientRect().bottom + 12 - root.innerHeight, room = pan.getBoundingClientRect().bottom - 48 - 160;
    if (over > 0) root.scrollBy({ top: Math.min(over, Math.max(0, room)), behavior: root.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  }

  root.XP_UI = { redraw: redraw, peek: peek, head: head, sec: sec, para: para, opts: opts, pt: pt, zhiDeg: zhiDeg, lonDeg: lonDeg, band: band, txt: txt, disc: disc, star: star, esc: esc, gan: gan, gz: gz, wxG: wxG, wxZ: wxZ, src: src, quote: quote, lead: lead, cite: cite, tabs: tabs, seg: seg, ss: ss, cang: cang, pillars: pillars, arcs: arcs };
})(this);
