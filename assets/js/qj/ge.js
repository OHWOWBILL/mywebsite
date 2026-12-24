// =========================================================
// 入阁 · 首页的另一种看法（layouts/index.html 的 #qj-ge）
// 把潜蛟阁画成一座山：入云从关（山门）登阶，过门庭、汲玄楼（藏经阁）、
// 听雷亭、叩云台、法宝库，到阁顶集云斋。点哪一处，就去哪一处。
// 取名守 place-names 的规矩：不用「殿」，字只取乾卦六爻、虺蛟龙、水云雷三条线。
//
// 线稿全由下面的部件函数现画，数量跟着站点数据走：
//   门庭的门 = data/wushu.toml 的门，书架 = data/sections.toml 的分区，
//   法宝库的宫灯 = 各门 tools（印为「禁」者贴符），书卷 = 文章数。
// 桌面一屏看全山（1440×900），手机纵向一卷（400×1560），两套排布共用部件。
// 构图照即梦参考图 A1：楼阁各坐一方山岩台地，一道宽石阶从驳岸直上阁顶，云雾带横过山腰。
// 远山和雾垫一张即梦生的水墨底图（B1 第三张，static/img/ge/），楼阁仍全是线稿，才能一处一处点、一处一处描金。
// 线条用雾色，只有指到的那一处描金（一屏一处金）。
// 首页打开总是文字版，点「入阁」才换上。在不在阁中只记在本标签页（sessionStorage qj-ge），
// 从下一页返回、点内页「回阁」（?ge=1）时接着在阁中；首页 head 那段小脚本在画面出来前就读。
// =========================================================

(function () {
  'use strict';
  var box = document.getElementById('qj-ge');
  if (!box) return;
  var Q = window.QJ;
  var root = document.documentElement;
  var KEY = 'qj-ge';
  var D = {};
  try { D = JSON.parse(document.getElementById('qj-ge-data').textContent); } catch (e) {}
  var DOORS = D.doors || [], SHELVES = D.shelves || [], POSTS = D.posts || 0;
  var TOOLS = [], seen = {};
  // 云从关门联
  var LIAN = ['云从龙起，方知其势', '水抱渊深，始见其机'];
  (D.tools || []).forEach(function (t) { if (!seen[t.href]) { seen[t.href] = 1; TOOLS.push(t); } });
  var still = window.matchMedia('(prefers-reduced-motion: reduce)');

  function han(n) { return Q && n < 100 ? Q.hanNum(n) : String(n); }
  function f(n) { return Math.round(n * 10) / 10; }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  // 固定种子的随机数：皴笔每次画出来都一样
  function rng(seed) { return function () { seed |= 0; seed = seed + 0x6D2B79F5 | 0; var t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

  // ---------------- 部件 ----------------

  // 歇山顶：x 中心，y 檐口，w 檐宽，h 屋高；檐下一排斗拱
  function roof(x, y, w, h) {
    var L = x - w / 2, R = x + w / 2, t = w * .28;
    var d = 'M' + f(L - w * .06) + ',' + f(y - h * .32) + ' Q' + f(L + w * .1) + ',' + f(y + 1) + ' ' + f(L + w * .22) + ',' + f(y + 1) +
      ' L' + f(R - w * .22) + ',' + f(y + 1) + ' Q' + f(R - w * .1) + ',' + f(y + 1) + ' ' + f(R + w * .06) + ',' + f(y - h * .32) +
      ' Q' + f(R - w * .14) + ',' + f(y - h * .42) + ' ' + f(x + t) + ',' + f(y - h) + ' L' + f(x - t) + ',' + f(y - h) +
      ' Q' + f(L + w * .14) + ',' + f(y - h * .42) + ' ' + f(L - w * .06) + ',' + f(y - h * .32) + ' Z';
    var s = '<path class="ink fill" d="' + d + '"/>';
    // 瓦垄：一垄一道，从正脊斜落到檐口
    var n = Math.max(5, Math.round(w / 7)), tiles = '';
    for (var i = 1; i < n; i++) {
      var u = i / n, bx = L + w * .2 + w * .6 * u, tx = x - t + 2 * t * u;
      tiles += 'M' + f(tx) + ',' + f(y - h + 1.5) + ' L' + f(bx) + ',' + f(y - 1.5) + ' ';
    }
    // 两侧坡面也排几垄，顺着翼角收
    for (var e = 1; e < 4; e++) {
      var v = e / 4;
      tiles += 'M' + f(x - t - (w * .22) * v * .4) + ',' + f(y - h + h * .25 * v) + ' Q' + f(L + w * .14 * v) + ',' + f(y - h * .45) + ' ' + f(L + w * (.06 + .14 * v)) + ',' + f(y - h * .1 * (1 - v)) + ' ';
      tiles += 'M' + f(x + t + (w * .22) * v * .4) + ',' + f(y - h + h * .25 * v) + ' Q' + f(R - w * .14 * v) + ',' + f(y - h * .45) + ' ' + f(R - w * (.06 + .14 * v)) + ',' + f(y - h * .1 * (1 - v)) + ' ';
    }
    // 垂脊、檐口双线
    var ridge = 'M' + f(x - t) + ',' + f(y - h) + ' Q' + f(L + w * .16) + ',' + f(y - h * .5) + ' ' + f(L - w * .03) + ',' + f(y - h * .3) +
      ' M' + f(x + t) + ',' + f(y - h) + ' Q' + f(R - w * .16) + ',' + f(y - h * .5) + ' ' + f(R + w * .03) + ',' + f(y - h * .3) +
      ' M' + f(L + w * .2) + ',' + f(y - 2.2) + ' H' + f(R - w * .2);
    // 斗拱：檐下一攒一攒
    var m = Math.max(4, Math.round(w / 10)), dg = '';
    for (var j = 0; j <= m; j++) {
      var px = L + w * .2 + w * .6 * j / m;
      dg += 'M' + f(px - 2.6) + ',' + f(y + 2) + ' h5.2 M' + f(px - 1.6) + ',' + f(y + 4.4) + ' h3.2 M' + f(px) + ',' + f(y + 1) + ' v4.6 ';
    }
    s += '<path class="ink thin" d="' + tiles + '"/><path class="ink thin" d="' + ridge + '"/><path class="ink hair" d="' + dg + '"/>';
    s += '<path class="ink" d="M' + f(x - t) + ',' + f(y - h) + ' H' + f(x + t) + ' M' + f(x - t) + ',' + f(y - h) + ' q-3,-5 1,-7 M' + f(x + t) + ',' + f(y - h) + ' q3,-5 -1,-7"/>';
    return s;
  }
  // 一层屋身：底 y，宽 w，高 bh；cols 开间；lit 中间一扇亮灯，door 中间开门，rail 底下一道栏杆
  // 墙面 .wall 平时是底色，指到这一处时窗里点灯（见 custom.css）
  function body(x, y, w, bh, cols, o) {
    o = o || {};
    var L = x - w / 2, d = '', s = '<rect class="ink fill wall" x="' + f(L) + '" y="' + f(y - bh) + '" width="' + f(w) + '" height="' + f(bh) + '"/>';
    for (var i = 0; i <= cols; i++) { var cx = L + w * i / cols; d += 'M' + f(cx) + ',' + f(y - bh) + ' V' + f(y) + ' '; }
    d += 'M' + f(L) + ',' + f(y - bh + 4) + ' H' + f(L + w) + ' ';
    // 格扇窗棂
    for (var k = 0; k < cols; k++) {
      if ((o.door || o.lit) && k === Math.floor(cols / 2)) continue;
      var a = L + w * k / cols + 3, b = L + w * (k + 1) / cols - 3, top = y - bh + 8, bot = y - 4;
      if (b - a < 6 || bot - top < 8) continue;
      d += 'M' + f(a) + ',' + f(top + (bot - top) * .55) + ' H' + f(b) + ' ';
      for (var q = 1; q < 3; q++) d += 'M' + f(a + (b - a) * q / 3) + ',' + f(top) + ' V' + f(top + (bot - top) * .55) + ' ';
    }
    s += '<path class="ink thin" d="' + d + '"/>';
    var cw = w / cols;
    if (o.lit) s += '<rect class="lit" x="' + f(x - cw / 2 + 2) + '" y="' + f(y - bh + 7) + '" width="' + f(cw - 4) + '" height="' + f(bh - 10) + '"/>' +
      '<path class="ink thin" d="M' + f(x) + ',' + f(y - bh + 7) + ' V' + f(y - 3) + ' M' + f(x - cw / 2 + 2) + ',' + f(y - bh * .5) + ' H' + f(x + cw / 2 - 2) + '"/>';
    if (o.door) s += '<path class="ink" d="M' + f(x - cw / 2 + 2) + ',' + f(y) + ' V' + f(y - bh + 8) + ' H' + f(x + cw / 2 - 2) + ' V' + f(y) + ' M' + f(x) + ',' + f(y) + ' V' + f(y - bh + 8) + '"/>' +
      '<path class="ink hair" d="M' + f(x - 4) + ',' + f(y - bh * .45) + ' h2 M' + f(x + 2) + ',' + f(y - bh * .45) + ' h2"/>';
    if (o.rail) {
      var r = 'M' + f(L - 4) + ',' + f(y - 6) + ' H' + f(L + w + 4) + ' ';
      for (var z = 0; z <= cols * 3; z++) r += 'M' + f(L - 4 + (w + 8) * z / (cols * 3)) + ',' + f(y - 6) + ' V' + f(y) + ' ';
      s += '<path class="ink hair" d="' + r + '"/>';
    }
    return s;
  }
  function platform(x, y, w, h) {
    h = h || 6;
    var s = '<path class="ink fill" d="M' + f(x - w / 2) + ',' + f(y) + ' h' + f(w) + ' v' + h + ' h' + f(-w) + ' Z"/>';
    var d = '';
    for (var i = 1; i < 6; i++) d += 'M' + f(x - w / 2 + w * i / 6) + ',' + f(y) + ' v' + h + ' ';
    return s + '<path class="ink hair" d="' + d + '"/>';
  }
  // 台基上一圈栏杆：扶手、望柱、栏板
  // gap：正中留一段不拦（对着门、对着阶）
  function rail(x, y, w, h, n, gap) {
    var L = x - w / 2, g = (gap || 0) / 2, d = '';
    [[L, x - g], [x + g, L + w]].forEach(function (seg) {
      if (seg[1] - seg[0] < 4) return;
      var k = Math.max(1, Math.round(n * (seg[1] - seg[0]) / w));
      d += 'M' + f(seg[0]) + ',' + f(y - h) + ' H' + f(seg[1]) + ' M' + f(seg[0]) + ',' + f(y - h * .35) + ' H' + f(seg[1]) + ' ';
      for (var i = 0; i <= k; i++) d += 'M' + f(seg[0] + (seg[1] - seg[0]) * i / k) + ',' + f(y) + ' V' + f(y - h - 2) + ' ';
    });
    return '<path class="ink thin" d="' + d + '"/>';
  }
  function vtext(x, y, str, size, cls) {
    return Array.from(str).map(function (c, i) {
      return '<text class="' + (cls || 'v') + '" x="' + f(x) + '" y="' + f(y + size * (i + 1)) + '" font-size="' + f(size) + '" text-anchor="middle">' + esc(c) + '</text>';
    }).join('');
  }

  // 潜蛟阁：三层，平座栏杆，顶层书斋亮灯
  function ge(x, y, s) {
    var g = platform(x, y, 150 * s, 7 * s), yy = y;
    [[120, 34, 5], [96, 30, 4], [74, 28, 3]].forEach(function (fl, i) {
      var W = fl[0] * s, H = fl[1] * s;
      g += body(x, yy, W, H, fl[2], { door: i === 0, lit: i === 2, rail: i > 0 });
      g += roof(x, yy - H, W * 1.32, (i === 2 ? 30 : 18) * s);
      yy -= H + (i === 2 ? 0 : 14 * s);
    });
    g += '<path class="ink" d="M' + f(x) + ',' + f(yy - 30 * s) + ' v' + f(-16 * s) + '"/><circle class="ink fill" cx="' + f(x) + '" cy="' + f(yy - 48 * s) + '" r="' + f(2.5 * s) + '"/>';
    g += '<path class="ink hair" d="M' + f(x - 5 * s) + ',' + f(yy - 36 * s) + ' h' + f(10 * s) + ' M' + f(x - 3.5 * s) + ',' + f(yy - 40 * s) + ' h' + f(7 * s) + '"/>';
    // 阶
    var st = '';
    for (var i = 1; i < 4; i++) st += 'M' + f(x - 14 * s - i * 3) + ',' + f(y + 7 * s + i * 3) + ' h' + f(28 * s + i * 6) + ' ';
    return g + '<path class="ink hair" d="' + st + '"/>';
  }
  // 山门：三间四柱牌坊，正中竖匾
  function shanmen(x, y, s) {
    var W = 120 * s, H = 58 * s, g = '';
    var xs = [-.5, -.22, .22, .5].map(function (k) { return x + k * W; });
    g += '<path class="ink" d="' + xs.map(function (px) { return 'M' + f(px) + ',' + f(y) + ' V' + f(y - H); }).join(' ') + '"/>';
    g += xs.map(function (px) { return '<rect class="ink fill" x="' + f(px - 4 * s) + '" y="' + f(y - 7 * s) + '" width="' + f(8 * s) + '" height="' + f(7 * s) + '"/>'; }).join('');
    g += '<path class="ink" d="M' + f(xs[0] - 4) + ',' + f(y - H + 10 * s) + ' H' + f(xs[3] + 4) + ' M' + f(xs[0] - 4) + ',' + f(y - H + 16 * s) + ' H' + f(xs[3] + 4) + '"/>';
    g += roof(x, y - H - 2 * s, W * .56, 16 * s);
    g += roof((xs[0] + xs[1]) / 2, y - H + 8 * s, (xs[1] - xs[0]) * 1.4, 12 * s);
    g += roof((xs[2] + xs[3]) / 2, y - H + 8 * s, (xs[3] - xs[2]) * 1.4, 12 * s);
    g += '<rect class="ink fill" x="' + f(x - 8 * s) + '" y="' + f(y - H - 2 * s) + '" width="' + f(16 * s) + '" height="' + f(30 * s) + '"/>';
    g += vtext(x, y - H - 2 * s, '潜蛟阁', 8.5 * s, 'v plaque');
    var st = '';
    for (var i = 0; i < 5; i++) st += 'M' + f(x - W * .2 - i * 4 * s) + ',' + f(y + i * 4 * s) + ' h' + f(W * .4 + i * 8 * s) + ' ';
    return g + '<path class="ink thin" d="' + st + '"/>';
  }
  // 门庭：一道院墙，门数与门印跟 data/wushu.toml 走；没开的门贴封条。
  // W0 给了就按这个宽度砌；gap 是墙正中让给山门的豁口，门分到两边（左边多一扇）
  function ting(x, y, s, W0, gap) {
    var n = Math.max(DOORS.length, 1), W = W0 || Math.max(240, 60 * n) * s, H = 54 * s, g = '', r = rng(23), slots = [];
    var segs = gap ? [[x - W / 2, x - gap / 2, Math.ceil(n / 2)], [x + gap / 2, x + W / 2, Math.floor(n / 2)]] : [[x - W / 2, x + W / 2, n]];
    segs.forEach(function (sg) {
      var a = sg[0], b = sg[1], w = b - a, tiles = '', sto = '', rows = 6, rh = (H - 4 * s) / rows, m = Math.round(w / 7);
      g += '<rect class="ink fill" x="' + f(a) + '" y="' + f(y - H) + '" width="' + f(w) + '" height="' + f(H) + '"/>';
      g += '<path class="ink fill" d="M' + f(a - 8 * s) + ',' + f(y - H) + ' L' + f(a + 4 * s) + ',' + f(y - H - 9 * s) + ' H' + f(b - 4 * s) + ' L' + f(b + 8 * s) + ',' + f(y - H) + ' Z"/>';
      for (var i = 0; i <= m; i++) tiles += 'M' + f(a + 4 * s + (w - 8 * s) * i / m) + ',' + f(y - H - 9 * s) + ' v' + f(9 * s) + ' ';
      g += '<path class="ink thin" d="' + tiles + '"/>';
      // 墙面一皮皮条石，错缝砌
      for (var k = 1; k < rows; k++) {
        var yy = y - H + 4 * s + rh * k;
        sto += 'M' + f(a) + ',' + f(yy) + ' H' + f(b) + ' ';
        for (var sx = a + (k % 2 ? 9 : 0) * s + r() * 6; sx < b; sx += (16 + r() * 10) * s) sto += 'M' + f(sx) + ',' + f(yy) + ' v' + f(-rh) + ' ';
      }
      g += '<path class="ink hair" d="' + sto + '"/>';
      for (var j = 0; j < sg[2]; j++) slots.push(a + w * (j + .5) / sg[2]);
    });
    DOORS.forEach(function (d, i) {
      var dx = slots[i], dw = 26 * s, dh = 32 * s;
      g += '<path class="ink fill door" d="M' + f(dx - dw / 2) + ',' + f(y) + ' V' + f(y - dh + 8 * s) + ' Q' + f(dx) + ',' + f(y - dh - 4 * s) + ' ' + f(dx + dw / 2) + ',' + f(y - dh + 8 * s) + ' V' + f(y) + ' Z"/>';
      g += '<path class="ink thin" d="M' + f(dx) + ',' + f(y) + ' V' + f(y - dh + 2 * s) + ' M' + f(dx - dw / 2 - 3 * s) + ',' + f(y - dh + 8 * s) + ' Q' + f(dx) + ',' + f(y - dh - 10 * s) + ' ' + f(dx + dw / 2 + 3 * s) + ',' + f(y - dh + 8 * s) + '"/>';
      g += '<rect class="ink thin fill" x="' + f(dx - 8 * s) + '" y="' + f(y - dh - 19 * s) + '" width="' + f(16 * s) + '" height="' + f(15.5 * s) + '"/>';
      g += '<text class="seal" x="' + f(dx) + '" y="' + f(y - dh - 7.5 * s) + '" font-size="' + f(11 * s) + '" text-anchor="middle">' + esc(d.seal) + '</text>';
      if (d.shut) g += '<path class="fu" d="M' + f(dx - dw / 2 + 2) + ',' + f(y - dh * .55) + ' L' + f(dx + dw / 2 - 2) + ',' + f(y - dh * .3) + '"/>';
      else g += '<circle class="lamp" cx="' + f(dx + dw / 2 + 5 * s) + '" cy="' + f(y - dh * .55) + '" r="' + f(2 * s) + '"/>';
    });
    return g;
  }
  // 藏经阁：两层；楼下一架一区，架上书脊多少随该区文章数
  function cangjing(x, y, s) {
    var g = platform(x, y, 150 * s, 5 * s);
    g += body(x, y, 120 * s, 36 * s, 1);
    var n = Math.max(SHELVES.length, 1), W = 108 * s, cw = W / n;
    SHELVES.forEach(function (sh, i) {
      var px = x - W / 2 + cw * (i + .5), w = Math.min(cw - 3 * s, 12 * s), top = y - 30 * s;
      g += '<rect class="ink thin" x="' + f(px - w / 2) + '" y="' + f(top) + '" width="' + f(w) + '" height="' + f(25 * s) + '"/>';
      g += '<path class="ink hair" d="M' + f(px - w / 2) + ',' + f(top + 12.5 * s) + ' h' + f(w) + '"/>';
      var k = Math.min(sh.count || 0, 8), sp = '';
      for (var j = 0; j < k; j++) {
        var row = j < 4 ? 0 : 1, col = j % 4, bx = px - w / 2 + 1.5 + (w - 3) * (col + .5) / 4;
        sp += 'M' + f(bx) + ',' + f(top + 12.5 * s * (row + 1) - 1) + ' v' + f(-8 * s) + ' ';
      }
      g += '<path class="ink book" d="' + sp + '"><title>' + esc(sh.name + ' · ' + han(sh.count || 0) + '篇') + '</title></path>';
    });
    g += rail(x, y, 146 * s, 7 * s, 16, 22 * s);
    g += roof(x, y - 36 * s, 150 * s, 16 * s);
    g += body(x, y - 52 * s, 90 * s, 26 * s, 5, { rail: true });
    g += roof(x, y - 78 * s, 124 * s, 24 * s);
    return g;
  }
  // 法宝库：一殿，檐下一件法宝挂一盏宫灯，印为「禁」的贴符
  function fabao(x, y, s) {
    var g = platform(x, y, 150 * s, 5 * s);
    g += body(x, y, 116 * s, 40 * s, 4, { door: true });
    g += rail(x, y, 146 * s, 7 * s, 16, 32 * s);
    g += roof(x, y - 40 * s, 156 * s, 26 * s);
    var n = Math.max(TOOLS.length, 1), W = Math.min(140, 22 * n) * s;
    TOOLS.forEach(function (t, i) {
      var px = x - W / 2 + W * (i + .5) / n, py = y - 34 * s, lock = t.seal === '禁';
      g += '<g class="lantern-g"><title>' + esc(t.name) + '</title>';
      g += '<path class="ink thin" d="M' + f(px) + ',' + f(py - 8 * s) + ' v' + f(5 * s) + '"/>';
      g += '<ellipse class="lantern' + (lock ? ' locked' : '') + '" cx="' + f(px) + '" cy="' + f(py + 2 * s) + '" rx="' + f(4 * s) + '" ry="' + f(5.5 * s) + '"/>';
      g += lock ? '<path class="fu" d="M' + f(px) + ',' + f(py + 7.5 * s) + ' v' + f(9 * s) + '"/>' : '<path class="ink thin" d="M' + f(px) + ',' + f(py + 7.5 * s) + ' v' + f(4 * s) + '"/>';
      g += '</g>';
    });
    return g;
  }
  // 诗亭与碑
  function shiting(x, y, s) {
    var g = platform(x, y, 56 * s, 4 * s);
    g += '<path class="ink" d="M' + f(x - 20 * s) + ',' + f(y) + ' V' + f(y - 30 * s) + ' M' + f(x + 20 * s) + ',' + f(y) + ' V' + f(y - 30 * s) + ' M' + f(x - 8 * s) + ',' + f(y) + ' V' + f(y - 30 * s) + ' M' + f(x + 8 * s) + ',' + f(y) + ' V' + f(y - 30 * s) + '"/>';
    g += '<path class="ink thin" d="M' + f(x - 20 * s) + ',' + f(y - 9 * s) + ' H' + f(x + 20 * s) + ' M' + f(x - 20 * s) + ',' + f(y - 5 * s) + ' H' + f(x + 20 * s) + '"/>';
    g += '<path class="ink fill" d="M' + f(x - 34 * s) + ',' + f(y - 27 * s) + ' Q' + f(x - 14 * s) + ',' + f(y - 30 * s) + ' ' + f(x) + ',' + f(y - 58 * s) + ' Q' + f(x + 14 * s) + ',' + f(y - 30 * s) + ' ' + f(x + 34 * s) + ',' + f(y - 27 * s) + ' Q' + f(x) + ',' + f(y - 33 * s) + ' ' + f(x - 34 * s) + ',' + f(y - 27 * s) + ' Z"/>';
    g += '<path class="ink hair" d="M' + f(x) + ',' + f(y - 57 * s) + ' L' + f(x - 22 * s) + ',' + f(y - 29 * s) + ' M' + f(x) + ',' + f(y - 57 * s) + ' L' + f(x + 22 * s) + ',' + f(y - 29 * s) + ' M' + f(x) + ',' + f(y - 57 * s) + ' V' + f(y - 31 * s) + '"/>';
    g += '<path class="ink" d="M' + f(x) + ',' + f(y - 58 * s) + ' v' + f(-8 * s) + '"/>';
    var bx = x + 40 * s;
    g += '<path class="ink fill" d="M' + f(bx - 7 * s) + ',' + f(y + 4 * s) + ' V' + f(y - 30 * s) + ' Q' + f(bx) + ',' + f(y - 38 * s) + ' ' + f(bx + 7 * s) + ',' + f(y - 30 * s) + ' V' + f(y + 4 * s) + ' Z"/>';
    g += '<path class="ink thin" d="M' + f(bx - 2.5 * s) + ',' + f(y - 26 * s) + ' v' + f(24 * s) + ' M' + f(bx + 2.5 * s) + ',' + f(y - 26 * s) + ' v' + f(18 * s) + '"/>';
    return g;
  }
  // 琴台：一方平石，石上一张琴
  function qintai(x, y, s) {
    var g = '<path class="ink fill" d="M' + f(x - 44 * s) + ',' + f(y) + ' Q' + f(x - 40 * s) + ',' + f(y - 14 * s) + ' ' + f(x - 20 * s) + ',' + f(y - 15 * s) + ' H' + f(x + 26 * s) + ' Q' + f(x + 44 * s) + ',' + f(y - 13 * s) + ' ' + f(x + 46 * s) + ',' + f(y) + ' Z"/>';
    g += '<path class="ink thin" d="M' + f(x - 30 * s) + ',' + f(y - 6 * s) + ' q8,-3 16,0 M' + f(x + 10 * s) + ',' + f(y - 4 * s) + ' q10,-3 22,0"/>';
    g += '<path class="ink fill" d="M' + f(x - 30 * s) + ',' + f(y - 16 * s) + ' Q' + f(x - 32 * s) + ',' + f(y - 22 * s) + ' ' + f(x - 24 * s) + ',' + f(y - 22 * s) + ' H' + f(x + 28 * s) + ' Q' + f(x + 32 * s) + ',' + f(y - 20 * s) + ' ' + f(x + 28 * s) + ',' + f(y - 16 * s) + ' Z"/>';
    g += '<path class="ink thin strings" d="M' + f(x - 22 * s) + ',' + f(y - 20.5 * s) + ' H' + f(x + 26 * s) + ' M' + f(x - 22 * s) + ',' + f(y - 18.5 * s) + ' H' + f(x + 26 * s) + '"/>';
    var hui = '';
    for (var i = 0; i < 7; i++) hui += '<circle class="hui" cx="' + f(x - 16 * s + i * 6 * s) + '" cy="' + f(y - 17.2 * s) + '" r=".7"/>';
    return g + hui;
  }
  // 香案签筒
  function qiantong(x, y, s) {
    var g = '<path class="ink fill" d="M' + f(x - 22 * s) + ',' + f(y - 14 * s) + ' h' + f(44 * s) + ' v' + f(3 * s) + ' h' + f(-44 * s) + ' Z"/>';
    g += '<path class="ink" d="M' + f(x - 18 * s) + ',' + f(y - 11 * s) + ' V' + f(y) + ' M' + f(x + 18 * s) + ',' + f(y - 11 * s) + ' V' + f(y) + '"/>';
    g += '<path class="ink fill" d="M' + f(x - 6 * s) + ',' + f(y - 14 * s) + ' V' + f(y - 30 * s) + ' H' + f(x + 6 * s) + ' V' + f(y - 14 * s) + ' Z"/>';
    g += '<g class="sticks"><path class="ink thin" d="M' + f(x - 3 * s) + ',' + f(y - 30 * s) + ' l-2,-9 M' + f(x) + ',' + f(y - 30 * s) + ' v-11 M' + f(x + 3 * s) + ',' + f(y - 30 * s) + ' l2,-8"/></g>';
    g += '<path class="ink fill" d="M' + f(x + 11 * s) + ',' + f(y - 14 * s) + ' h' + f(7 * s) + ' l-1,-4 h' + f(-5 * s) + ' Z"/>';
    g += '<path class="ink hair smoke" d="M' + f(x + 14.5 * s) + ',' + f(y - 18 * s) + ' c-4,-8 6,-12 0,-22 c-4,-6 4,-10 2,-16"/>';
    return g;
  }
  // 问路石
  function wenlu(x, y, s) {
    var g = '<path class="ink fill" d="M' + f(x - 12 * s) + ',' + f(y) + ' Q' + f(x - 15 * s) + ',' + f(y - 30 * s) + ' ' + f(x - 4 * s) + ',' + f(y - 40 * s) + ' Q' + f(x + 8 * s) + ',' + f(y - 44 * s) + ' ' + f(x + 12 * s) + ',' + f(y - 28 * s) + ' Q' + f(x + 14 * s) + ',' + f(y - 10 * s) + ' ' + f(x + 12 * s) + ',' + f(y) + ' Z"/>';
    g += '<path class="ink hair" d="M' + f(x - 9 * s) + ',' + f(y - 6 * s) + ' q4,-3 8,-1 M' + f(x + 3 * s) + ',' + f(y - 34 * s) + ' q4,2 6,7"/>';
    return g + vtext(x, y - 37 * s, '问路', 9 * s, 'v carve');
  }
  // 渡口：栈桥从驳岸斜伸入水，桥尾泊一只乌篷船；k = 1 往左下伸，-1 往右下
  function dukou(x, y, s, k) {
    k = k || 1;
    var L = 70 * s, dx = -k * L * .55, dy = L * .8, w = 7 * s, bx = x + dx, by = y + dy, pl = '';
    var g = '<path class="ink fill" d="M' + f(x - w) + ',' + f(y) + ' L' + f(x + w) + ',' + f(y) + ' L' + f(bx + w) + ',' + f(by) + ' L' + f(bx - w) + ',' + f(by) + ' Z"/>', st = '';
    // 驳岸上开一道下水的石级
    for (var t = 0; t < 5; t++) st += 'M' + f(x - w - 3) + ',' + f(y - t * 5 * s) + ' h' + f(2 * w + 6) + ' ';
    g += '<path class="ink fill" d="M' + f(x - w - 3) + ',' + f(y) + ' V' + f(y - 24 * s) + ' H' + f(x + w + 3) + ' V' + f(y) + ' Z"/><path class="ink thin" d="' + st + '"/>';
    for (var i = 1; i < 12; i++) pl += 'M' + f(x - w + dx * i / 12) + ',' + f(y + dy * i / 12) + ' h' + f(2 * w) + ' ';
    for (var j = 1; j <= 3; j++) {
      var u = j / 3.2;
      pl += 'M' + f(x - w + dx * u) + ',' + f(y + dy * u) + ' v' + f(8 * s) + ' M' + f(x + w + dx * u) + ',' + f(y + dy * u) + ' v' + f(8 * s) + ' ';
    }
    g += '<path class="ink thin" d="' + pl + '"/>';
    var cx = bx - k * 26 * s, cy = by - 4 * s;
    g += '<g class="boat"><path class="ink fill" d="M' + f(cx - 30 * s) + ',' + f(cy - 4 * s) + ' Q' + f(cx) + ',' + f(cy + 9 * s) + ' ' + f(cx + 30 * s) + ',' + f(cy - 4 * s) + ' Q' + f(cx) + ',' + f(cy + 1 * s) + ' ' + f(cx - 30 * s) + ',' + f(cy - 4 * s) + ' Z"/>';
    g += '<path class="ink fill" d="M' + f(cx - 12 * s) + ',' + f(cy) + ' Q' + f(cx - 11 * s) + ',' + f(cy - 15 * s) + ' ' + f(cx) + ',' + f(cy - 15 * s) + ' Q' + f(cx + 11 * s) + ',' + f(cy - 15 * s) + ' ' + f(cx + 12 * s) + ',' + f(cy) + ' Z"/>';
    g += '<path class="ink hair" d="M' + f(cx - 6 * s) + ',' + f(cy - 13 * s) + ' V' + f(cy) + ' M' + f(cx) + ',' + f(cy - 15 * s) + ' V' + f(cy) + ' M' + f(cx + 6 * s) + ',' + f(cy - 13 * s) + ' V' + f(cy) + '"/>';
    g += '<path class="ink" d="M' + f(cx + 20 * s) + ',' + f(cy - 2 * s) + ' V' + f(cy - 26 * s) + '"/><path class="ink fill flag" d="M' + f(cx + 20 * s) + ',' + f(cy - 26 * s) + ' h' + f(10 * s) + ' l' + f(-2.5 * s) + ',' + f(4 * s) + ' l' + f(2.5 * s) + ',' + f(4 * s) + ' h' + f(-10 * s) + ' Z"/></g>';
    return g + '<path class="ink thin water" d="M' + f(cx - 40 * s) + ',' + f(cy + 8 * s) + ' q8,-3 16,0 t16,0 t16,0 t16,0 t16,0"/>';
  }
  // 白狐：伏着，尾巴圈到身前，两耳竖着
  function fox(x, y, s) {
    var d = 'M' + f(x - 12 * s) + ',' + f(y) + ' Q' + f(x - 13 * s) + ',' + f(y - 8 * s) + ' ' + f(x - 2 * s) + ',' + f(y - 8 * s) +
      ' Q' + f(x + 7 * s) + ',' + f(y - 8.5 * s) + ' ' + f(x + 10 * s) + ',' + f(y - 6 * s) +
      ' L' + f(x + 11.5 * s) + ',' + f(y - 11.5 * s) + ' L' + f(x + 13.5 * s) + ',' + f(y - 7.5 * s) +
      ' L' + f(x + 15.5 * s) + ',' + f(y - 11 * s) + ' L' + f(x + 15.8 * s) + ',' + f(y - 6.2 * s) +
      ' Q' + f(x + 20 * s) + ',' + f(y - 3 * s) + ' ' + f(x + 21.5 * s) + ',' + f(y - 1 * s) +
      ' Q' + f(x + 15 * s) + ',' + f(y + .5 * s) + ' ' + f(x + 10 * s) + ',' + f(y) + ' Z';
    var tail = 'M' + f(x - 11 * s) + ',' + f(y - 2 * s) + ' Q' + f(x - 23 * s) + ',' + f(y - 5 * s) + ' ' + f(x - 21 * s) + ',' + f(y + 1 * s) +
      ' Q' + f(x - 12 * s) + ',' + f(y + 4.5 * s) + ' ' + f(x + 3 * s) + ',' + f(y + 1 * s) + ' Q' + f(x - 8 * s) + ',' + f(y) + ' ' + f(x - 11 * s) + ',' + f(y - 2 * s) + ' Z';
    return '<path class="fox" d="' + d + '"/><path class="fox" d="' + tail + '"/><circle class="fox-eye" cx="' + f(x + 15.5 * s) + '" cy="' + f(y - 4 * s) + '" r="' + f(.7 * s) + '"/>';
  }
  // 蛰庐：崖上一扇锁着的小门
  function xiaomen(x, y, s) {
    return '<path class="ink fill" d="M' + f(x - 6 * s) + ',' + f(y) + ' V' + f(y - 13 * s) + ' Q' + f(x) + ',' + f(y - 19 * s) + ' ' + f(x + 6 * s) + ',' + f(y - 13 * s) + ' V' + f(y) + ' Z"/><circle class="ink thin" cx="' + f(x + 3 * s) + '" cy="' + f(y - 6 * s) + '" r="' + f(1.2 * s) + '"/>';
  }
  // 松针一簇：上沿一串小弧，底边平；针从底心扇出去
  function tuft(cx, cy, w, s) {
    var n = Math.max(4, Math.round(w / (4.5 * s))), h = w * .42, top = [], d = 'M' + f(cx - w) + ',' + f(cy), nd = '';
    for (var i = 0; i <= n; i++) {
      var u = i / n * 2 - 1;
      top.push([cx + u * w, cy - h * Math.pow(Math.max(0, 1 - u * u), .55)]);
    }
    for (var j = 1; j <= n; j++) {
      var a = top[j - 1], b = top[j], rr = Math.hypot(b[0] - a[0], b[1] - a[1]) * .62;
      d += ' A' + f(rr) + ',' + f(rr) + ' 0 0 1 ' + f(b[0]) + ',' + f(b[1]);
    }
    d += ' Q' + f(cx) + ',' + f(cy + 2.5 * s) + ' ' + f(cx - w) + ',' + f(cy) + ' Z';
    top.forEach(function (p, k) { if (k % n) nd += 'M' + f(cx + (p[0] - cx) * .12) + ',' + f(cy) + ' L' + f(cx + (p[0] - cx) * .86) + ',' + f(cy + (p[1] - cy) * .86) + ' '; });
    return '<path class="ink thin fill" d="' + d + '"/><path class="ink hair" d="' + nd + '"/>';
  }
  function pine(x, y, s, fl) {
    fl = fl || 1;
    var g = '<path class="ink" d="M' + f(x) + ',' + f(y) + ' C' + f(x - 4 * s * fl) + ',' + f(y - 14 * s) + ' ' + f(x + 6 * s * fl) + ',' + f(y - 22 * s) + ' ' + f(x + 2 * s * fl) + ',' + f(y - 40 * s) +
      ' M' + f(x + 1 * s * fl) + ',' + f(y - 18 * s) + ' q' + f(-8 * s * fl) + ',' + f(-2 * s) + ' ' + f(-14 * s * fl) + ',' + f(-6 * s) +
      ' M' + f(x + 4 * s * fl) + ',' + f(y - 28 * s) + ' q' + f(8 * s * fl) + ',' + f(-2 * s) + ' ' + f(13 * s * fl) + ',' + f(-7 * s) + '"/>';
    [[-14, -23, 9], [13, -34, 9], [2, -43, 11]].forEach(function (c) { g += tuft(x + c[0] * s * fl, y + c[1] * s, c[2] * s, s); });
    return g;
  }
  // 琴台上那棵大松：双勾树干探出崖外，横出几枝，枝头一簇一簇松针
  function pineBig(x, y, s, k) {
    k = k || 1;
    function P(a, b) { return f(x + a * s * k) + ',' + f(y + b * s); }
    var t = 'M' + P(-4, 0) + ' C' + P(-9, -16) + ' ' + P(2, -26) + ' ' + P(-6, -42) + ' S' + P(-10, -60) + ' ' + P(-2, -72) +
      ' M' + P(4, 0) + ' C' + P(-1, -16) + ' ' + P(9, -26) + ' ' + P(1, -42) + ' S' + P(-4, -60) + ' ' + P(2, -72);
    var br = 'M' + P(-5, -30) + ' C' + P(-16, -30) + ' ' + P(-26, -38) + ' ' + P(-44, -36) +
      ' M' + P(-4, -32) + ' C' + P(-14, -36) + ' ' + P(-20, -44) + ' ' + P(-24, -48) +
      ' M' + P(0, -46) + ' C' + P(10, -48) + ' ' + P(20, -56) + ' ' + P(34, -56) +
      ' M' + P(-5, -56) + ' C' + P(-14, -60) + ' ' + P(-20, -66) + ' ' + P(-30, -68) +
      ' M' + P(0, -70) + ' C' + P(6, -74) + ' ' + P(12, -78) + ' ' + P(18, -78);
    var g = '<path class="ink fill" d="' + t + ' L' + P(-2, -72) + ' Z"/><path class="ink" d="' + br + '"/>', bark = '';
    for (var b = 1; b < 7; b++) bark += 'M' + P(-3 + (b % 2) * 2, -b * 9.5) + ' q' + f(2.5 * s * k) + ',' + f(-1.5 * s) + ' ' + f(4 * s * k) + ',' + f(.5 * s) + ' ';
    g += '<path class="ink hair" d="' + bark + '"/>';
    [[-46, -38, 15], [-26, -50, 11], [36, -58, 14], [-32, -70, 13], [-2, -76, 15], [20, -80, 11], [14, -64, 9]].forEach(function (c) {
      g += tuft(x + c[0] * s * k, y + c[1] * s, c[2] * s, s);
    });
    return g;
  }
  function beidou(x, y, s) {
    var P = [[0, 0], [22, 6], [40, 4], [56, 14], [64, 34], [88, 40], [92, 18]].map(function (a) { return [x + a[0] * s, y + a[1] * s]; });
    return '<path class="dou" d="M' + P.map(function (p) { return f(p[0]) + ',' + f(p[1]); }).join(' L') + ' L' + f(P[3][0]) + ',' + f(P[3][1]) + '"/>' +
      P.map(function (p, i) { return '<circle class="star" cx="' + f(p[0]) + '" cy="' + f(p[1]) + '" r="' + (i === 0 ? 2.4 : 1.8) + '"/>'; }).join('');
  }
  // 月：按此刻月相画（QJ.moonPath），外面一圈淡淡的全轮
  function moon(x, y, r) {
    var p = Q ? Q.moonPath(Q.moon(new Date()).f, r) : 'M0,' + (-r) + 'A' + r + ',' + r + ' 0 1 0 0,' + r + 'A' + (r * .75) + ',' + r + ' 0 1 1 0,' + (-r) + 'Z';
    return '<g transform="translate(' + x + ',' + y + ')"><circle class="moon-o" r="' + r + '"/><path class="moon" d="' + p + '"/></g>';
  }
  // 远景底图：即梦生的水墨远山与雾（B1 第三张），垫在线稿最底下，四边渐隐进夜色。
  // 图随画面一起画，只在入阁时才加载，文字版不多下一张图。
  // Y = [图, x, y, 宽, 高, 纵向渐隐 [淡入起, 淡入止, 淡出起, 淡出止]]，横向两边各隐 14%
  function yuan(Y, id) {
    return '<g class="ge-yuan" mask="url(#ge-yh-' + id + ')"><image href="' + Y[0] + '" x="' + Y[1] + '" y="' + Y[2] + '" width="' + Y[3] + '" height="' + Y[4] +
      '" preserveAspectRatio="none" mask="url(#ge-yv-' + id + ')"/></g>';
  }
  function yuanDefs(Y, id) {
    // 渐隐走 smoothstep，直线渐变的起止处眼睛会看出一道棱
    function ramp(a, b, c, d) {
      var st = [], k;
      for (k = 0; k <= 6; k++) { var u = k / 6; st.push([a + (b - a) * u, u * u * (3 - 2 * u)]); }
      for (k = 0; k <= 6; k++) { var v = k / 6; st.push([c + (d - c) * v, 1 - v * v * (3 - 2 * v)]); }
      return st;
    }
    function grad(gid, x2, stops) {
      return '<linearGradient id="' + gid + '" x1="0" y1="0" x2="' + x2 + '" y2="' + (1 - x2) + '">' +
        stops.map(function (s) { return '<stop offset="' + f(s[0] * 1000) / 1000 + '" stop-color="#fff" stop-opacity="' + f(s[1] * 1000) / 1000 + '"/>'; }).join('') + '</linearGradient>';
    }
    function mask(mid, gid) { return '<mask id="' + mid + '" maskContentUnits="objectBoundingBox"><rect width="1" height="1" fill="url(#' + gid + ')"/></mask>'; }
    return grad('ge-yhg-' + id, 1, ramp(0, .14, .86, 1)) + grad('ge-yvg-' + id, 0, ramp.apply(null, Y[5])) +
      mask('ge-yh-' + id, 'ge-yhg-' + id) + mask('ge-yv-' + id, 'ge-yvg-' + id);
  }
  // 祥云：一道长云脚，尾上打一个卷，卷前两道小弧；flip 往左卷
  function yun(x, y, s, flip) {
    var k = flip ? -1 : 1, len = 90 * s, r = 7 * s, ex = x + k * len;
    var sw = flip ? 1 : 0, d = 'M' + f(x) + ',' + f(y) + ' H' + f(ex);
    // 卷：半圈半圈往里收
    d += ' A' + f(r) + ',' + f(r) + ' 0 0 ' + sw + ' ' + f(ex) + ',' + f(y - 2 * r);
    d += ' A' + f(r * .7) + ',' + f(r * .7) + ' 0 0 ' + sw + ' ' + f(ex) + ',' + f(y - 2 * r + 1.4 * r);
    d += ' A' + f(r * .4) + ',' + f(r * .4) + ' 0 0 ' + sw + ' ' + f(ex) + ',' + f(y - 2 * r + 1.4 * r - .8 * r);
    // 云头两道弧
    var hx = ex - k * 2.6 * r;
    d += ' M' + f(hx) + ',' + f(y) + ' a' + f(r * 1.3) + ',' + f(r * 1.1) + ' 0 0 ' + (flip ? 0 : 1) + ' ' + f(-k * 2.4 * r) + ',' + f(-.2 * r);
    d += ' M' + f(hx - k * 2.6 * r) + ',' + f(y) + ' a' + f(r * .9) + ',' + f(r * .8) + ' 0 0 ' + (flip ? 0 : 1) + ' ' + f(-k * 1.6 * r) + ',' + f(-.1 * r);
    // 云脚下再拖一道短线
    d += ' M' + f(x + k * len * .25) + ',' + f(y + 4 * s) + ' H' + f(ex - k * r * 1.5);
    return '<path class="yun" d="' + d + '"/>';
  }
  // 远山：一道山脊折线，下面填满；脊下按坡向落几笔短皴
  function mountain(pts, H, cls, dens, seed) {
    var d = 'M' + pts.map(function (p) { return p[0] + ',' + p[1]; }).join(' L') + ' L' + pts[pts.length - 1][0] + ',' + (H + 400) + ' L' + pts[0][0] + ',' + (H + 400) + ' Z';
    var r = rng(seed), cun = '';
    for (var i = 1; i < pts.length; i++) {
      var a = pts[i - 1], b = pts[i], dx = b[0] - a[0], dy = b[1] - a[1], len = Math.hypot(dx, dy), n = Math.floor(len / dens);
      for (var j = 0; j < n; j++) {
        var u = (j + r()) / n, px = a[0] + dx * u, py = a[1] + dy * u + 3;
        var l = 6 + r() * 12, ang = Math.atan2(dy, dx) + (dy < 0 ? 1.15 : 1.95) + (r() - .5) * .3;
        cun += 'M' + f(px) + ',' + f(py) + ' l' + f(Math.cos(ang) * l) + ',' + f(Math.abs(Math.sin(ang)) * l) + ' ';
      }
    }
    return '<path class="mt ' + cls + '" d="' + d + '"/><path class="cun ' + cls + '" d="' + cun + '"/>';
  }
  // 折线加细碎起伏后，用 Catmull-Rom 磨成一道顺滑的曲线
  function smooth(pts, jit, r) {
    var q = [pts[0]];
    for (var i = 1; i < pts.length; i++) {
      var a = pts[i - 1], b = pts[i], dx = b[0] - a[0], dy = b[1] - a[1], len = Math.hypot(dx, dy), n = Math.max(1, Math.round(len / 14));
      for (var j = 1; j <= n; j++) {
        var u = j / n, e = j < n ? (r() - .5) * 2 * jit : 0;
        q.push([a[0] + dx * u - dy / len * e, a[1] + dy * u + dx / len * e]);
      }
    }
    var d = 'M' + f(q[0][0]) + ',' + f(q[0][1]);
    for (var k = 0; k < q.length - 1; k++) {
      var p0 = q[k - 1] || q[k], p1 = q[k], p2 = q[k + 1], p3 = q[k + 2] || p2;
      d += ' C' + f(p1[0] + (p2[0] - p0[0]) / 6) + ',' + f(p1[1] + (p2[1] - p0[1]) / 6) + ' ' + f(p2[0] - (p3[0] - p1[0]) / 6) + ',' + f(p2[1] - (p3[1] - p1[1]) / 6) + ' ' + f(p2[0]) + ',' + f(p2[1]);
    }
    return d;
  }
  // 主山（照 A2）：整座山连成一体。一道山脊轮廓，山里从脊上往下拉一道道山脊线，
  // 脊旁几笔披麻皴顺着往下，层层升起的意思就出来了
  function shan(pts, foot, seed) {
    var r = rng(seed), ridge = smooth(pts, 3.2, r), top = pts[0], lines = '', cun = '';
    pts.forEach(function (p) { if (p[1] < top[1]) top = p; });
    // 山顶正中：最高那一截的平均横坐标
    var hi = pts.filter(function (p) { return p[1] < top[1] + 60; }), cx = hi.reduce(function (a, p) { return a + p[0]; }, 0) / hi.length;
    // 某一高度上山体的左右边
    function edge(y) {
      var lo = Infinity, up = -Infinity;
      for (var i = 1; i < pts.length; i++) {
        var a = pts[i - 1], b = pts[i];
        if ((a[1] - y) * (b[1] - y) > 0 || a[1] === b[1]) continue;
        var x = a[0] + (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]);
        lo = Math.min(lo, x); up = Math.max(up, x);
      }
      return [lo, up];
    }
    var fill = ridge + ' L' + f(pts[pts.length - 1][0]) + ',' + foot + ' L' + f(pts[0][0]) + ',' + foot + ' Z';
    // 一道山脊线：从 (x, y) 顺坡往下拉，side 定往哪边斜；返回折点好再分岔
    function spur(x, y, side, len, ang) {
      var q = [[x, y]], n = 4;
      for (var k = 1; k <= n; k++) {
        x += Math.sin(ang) * len / n + (r() - .5) * 8; y += Math.cos(ang) * len / n;
        var e = edge(Math.min(y, foot - 6));
        if (x < e[0] + 6 || x > e[1] - 6) break;
        q.push([x, Math.min(y, foot - 6)]);
      }
      n = q.length - 1;
      if (n < 1) return q.concat([q[0]]);
      lines += smooth(q, 3, r) + ' ';
      // 脊旁披麻：在山脊外侧落几笔，和脊线大致平行
      for (var c = 0; c < 6; c++) {
        var u = .1 + r() * .7, a = q[Math.floor(u * n)], b = q[Math.floor(u * n) + 1], off = (4 + r() * 12) * side, l = .35 + r() * .55;
        cun += 'M' + f(a[0] + off) + ',' + f(a[1] + 3) + ' q' + f((b[0] - a[0]) * l * .5 + (r() - .5) * 4) + ',' + f((b[1] - a[1]) * l * .5) + ' ' + f((b[0] - a[0]) * l) + ',' + f((b[1] - a[1]) * l) + ' ';
      }
      return q;
    }
    pts.forEach(function (p, i) {
      if (i === 0 || i === pts.length - 1 || p[1] > foot - 70) return;
      var side = p[0] < cx ? -1 : 1, ang = (.22 + r() * .32) * side, len = 70 + r() * Math.min(280, (foot - p[1]) * .9);
      var q = spur(p[0] - side * 3, p[1] + 5, side, len, ang);
      // 半山腰再分一岔，往外撇得更开
      if (len > 140 && q.length > 3 && r() < .7) { var m = q[2]; spur(m[0], m[1], side, len * (.35 + r() * .3), ang + side * (.25 + r() * .2)); }
    });
    // 山身里头也起几道脊：越靠两边斜得越开，像一层层从山顶散下来
    var span = foot - top[1];
    for (var k = 0; k < Math.round(span / 22); k++) {
      var y0 = top[1] + 40 + r() * span * .75, e = edge(y0), hw = (e[1] - e[0]) / 2;
      if (!(hw > 30)) continue;
      var x0 = e[0] + 14 + r() * (hw * 2 - 28), t = (x0 - cx) / Math.max(hw, 1), sd = t < 0 ? -1 : 1;
      spur(x0, y0, sd, 50 + r() * Math.min(200, (foot - y0) * .8), sd * (.08 + Math.abs(t) * .5 + r() * .12));
    }
    return '<path class="shan-f" d="' + fill + '"/><path class="shan-c" d="' + cun + '"/><path class="shan-r" d="' + lines + '"/><path class="shan-o" d="' + ridge + '"/>';
  }
  // 山岩台地：顶上平，好让楼阁坐上去；两侧一团团岩块往外鼓、往下放宽，
  // 块与块之间一道岩缝，岩面顺坡落披麻皴。底边不描，用渐隐遮罩没进云雾里（mask 由 scene 给）
  function rock(x, top, w, h, seed, mask) {
    var r = rng(seed), hw = w / 2;
    function side(dir) {
      var n = Math.max(2, Math.round(h / 42)) + Math.floor(r() * 2), px = x + dir * hw * .96, py = top, segs = [];
      for (var i = 1; i <= n; i++) {
        var ny = top + h * (i - .25 * r()) / n, nx = x + dir * hw * (1 + .34 * i / n + (r() - .5) * .1);
        // 有的块鼓一点，有的直上直下，免得一排都像枕头
        var bulge = r() < .45 ? .045 + r() * .03 : .008 + r() * .015;
        var cx = Math.max(dir * px, dir * nx) * dir + dir * w * bulge, cy = py + (ny - py) * (.3 + r() * .4);
        segs.push([cx, cy, nx, ny, px, py]);
        // 岩块底下往里收一截，像下一块垫在底下
        if (i < n) { var ix = nx - dir * w * (.02 + r() * .07), iy = ny + 1 + r() * 6; segs.push(['L', 0, ix, iy, nx, ny]); px = ix; py = iy; }
        else { px = nx; py = ny; }
      }
      return segs;
    }
    function fwd(segs) { return segs.map(function (g) { return g[0] === 'L' ? ' L' + f(g[2]) + ',' + f(g[3]) : ' Q' + f(g[0]) + ',' + f(g[1]) + ' ' + f(g[2]) + ',' + f(g[3]); }).join(''); }
    function back(segs) { return segs.slice().reverse().map(function (g) { return g[0] === 'L' ? ' L' + f(g[4]) + ',' + f(g[5]) : ' Q' + f(g[0]) + ',' + f(g[1]) + ' ' + f(g[4]) + ',' + f(g[5]); }).join(''); }
    var Ls = side(-1), Rs = side(1), lb = Ls[Ls.length - 1], rb = Rs[Rs.length - 1];
    var outline = 'M' + f(lb[2]) + ',' + f(lb[3]) + back(Ls) + ' Q' + f(x - hw * .5) + ',' + f(top - 1.5) + ' ' + f(x) + ',' + f(top) + ' T' + f(x + hw * .96) + ',' + f(top) + fwd(Rs);
    // 岩缝：从每个收口往里拉一道弧
    var cun = '';
    [[Ls, -1], [Rs, 1]].forEach(function (pair) {
      pair[0].forEach(function (g) {
        if (g[0] !== 'L') return;
        var len = w * (.12 + r() * .16);
        cun += 'M' + f(g[2]) + ',' + f(g[3]) + ' q' + f(-pair[1] * len * .5) + ',' + f(-3 - r() * 4) + ' ' + f(-pair[1] * len) + ',' + f(2 + r() * 6) + ' ';
      });
    });
    // 披麻皴：长短几笔一束，略带波折，顺着坡往下往外撇
    var m = Math.round(w * h / 1900);
    for (var c = 0; c < m; c++) {
      var sy = top + 6 + r() * h * .7, lim = hw * (1 + .3 * (sy - top) / h) * .8, sx = x + (r() * 2 - 1) * lim, t = (sx - x) / hw;
      var l = 14 + r() * Math.min(40, h * .45), wv = (r() - .5) * 7, nb = 2 + Math.floor(r() * 3);
      for (var b = 0; b < nb; b++) {
        var ox = sx + b * (2.6 + r() * 1.6) * (t < 0 ? -1 : 1), oy = sy + b * 2, ll = l * (1 - b * .16);
        cun += 'M' + f(ox) + ',' + f(oy) + ' c' + f(wv) + ',' + f(ll * .3) + ' ' + f(t * ll * .5 - wv) + ',' + f(ll * .6) + ' ' + f(t * ll * .7) + ',' + f(ll) + ' ';
      }
    }
    return '<g class="rock" mask="url(#' + mask + ')"><path class="rock-f" d="' + outline + ' Z"/><path class="rock-c" d="' + cun + '"/><path class="rock-o" d="' + outline + '"/></g>';
  }
  // 石阶：两道阶沿，阶面一级一道横，外侧多一道阶墙；段与段折成之字
  function stairs(pts, w) {
    var face = '', side = '', step = '', hw = w / 2;
    for (var i = 1; i < pts.length; i++) {
      var a = pts[i - 1], b = pts[i], k = b[0] > a[0] ? 1 : -1;
      face += 'M' + f(a[0] - hw) + ',' + f(a[1]) + ' L' + f(b[0] - hw) + ',' + f(b[1]) + ' L' + f(b[0] + hw) + ',' + f(b[1]) + ' L' + f(a[0] + hw) + ',' + f(a[1]) + ' Z ';
      side += 'M' + f(a[0] - hw) + ',' + f(a[1]) + ' L' + f(b[0] - hw) + ',' + f(b[1]) + ' M' + f(a[0] + hw) + ',' + f(a[1]) + ' L' + f(b[0] + hw) + ',' + f(b[1]) + ' ';
      // 阶墙：在往下那一侧再描一道，显出厚度
      side += 'M' + f(a[0] - k * (hw + 3)) + ',' + f(a[1] + 3) + ' L' + f(b[0] - k * (hw + 3)) + ',' + f(b[1] + 3) + ' ';
      var n = Math.floor(Math.abs(b[1] - a[1]) / 4.2);
      for (var j = 1; j < n; j++) { var u = j / n, px = a[0] + (b[0] - a[0]) * u, py = a[1] + (b[1] - a[1]) * u; step += 'M' + f(px - hw) + ',' + f(py) + ' h' + f(w) + ' '; }
    }
    // 转折处一方平台，免得折角像闪电
    var land = '';
    for (var q = 1; q < pts.length - 1; q++) {
      var p = pts[q];
      land += 'M' + f(p[0] - hw * 1.35) + ',' + f(p[1] - 3) + ' h' + f(w * 1.35) + ' v6 h' + f(-w * 1.35) + ' Z ';
    }
    return '<path class="stair" d="' + face + '"/><path class="steps" d="' + step + '"/><path class="stair-side" d="' + side + '"/>' +
      (land ? '<path class="stair land" d="' + land + '"/>' : '');
  }
  // 驳岸：山脚一道石砌岸，上沿两道压顶
  function bund(x0, x1, top, h, seed) {
    var r = rng(seed), rows = Math.max(2, Math.round(h / 10)), rh = h / rows, d = '';
    for (var i = 0; i < rows; i++) {
      var y = top + 4 + i * (h - 4) / rows, x = x0 - r() * 20, hh = (h - 4) / rows;
      while (x < x1) {
        var sw = 13 + r() * 15;
        d += 'M' + f(x + 1.5) + ',' + f(y + 1) + ' h' + f(sw - 3) + ' l1,' + f(hh - 2) + ' h' + f(-sw + 1) + ' Z ';
        x += sw;
      }
    }
    return '<rect class="bund" x="' + x0 + '" y="' + top + '" width="' + (x1 - x0) + '" height="' + h + '"/><path class="bund-st" d="' + d + '"/>' +
      '<path class="bund-top" d="M' + x0 + ',' + top + ' H' + x1 + ' M' + x0 + ',' + (top + 3) + ' H' + x1 + '"/>';
  }
  // 水：一行行短波纹
  function water(x0, x1, y0, y1, seed) {
    var r = rng(seed), d = '';
    for (var y = y0 + 7; y < y1; y += 8) {
      for (var x = x0 + r() * 40; x < x1; x += 45 + r() * 70) {
        var l = 12 + r() * 26;
        d += 'M' + f(x) + ',' + f(y + (r() - .5) * 2) + ' q' + f(l / 4) + ',-2 ' + f(l / 2) + ',0 t' + f(l / 2) + ',0 ';
      }
    }
    return '<path class="water" d="' + d + '"/>';
  }

  // 云雾：一团团糊开的雾，几团顶上再勾一道弧边，像参考图里那样上沿亮一点；第五项给 0 就不勾边（水面上的雾）
  function mist(list, id) {
    var r = rng(41), blur = '', edge = '';
    list.forEach(function (m) {
      var n = 5 + Math.floor(m[2] / 90);
      for (var i = 0; i < n; i++) {
        var u = (i + .5) / n * 2 - 1, px = m[0] + u * m[2] * .85, rx = m[2] * (.22 + r() * .14), ry = m[3] * (.8 + r() * .8) * (1 - .4 * u * u);
        var py = m[1] - ry * .3 + (r() - .5) * m[3] * .4;
        blur += '<ellipse cx="' + f(px) + '" cy="' + f(py) + '" rx="' + f(rx) + '" ry="' + f(ry) + '"/>';
        if (m[4] !== 0 && Math.abs(u) < .6 && r() < .7) edge += 'M' + f(px - rx * .7) + ',' + f(py + ry * .15) + ' Q' + f(px) + ',' + f(py - ry * 1.15) + ' ' + f(px + rx * .7) + ',' + f(py + ry * .15) + ' ';
      }
    });
    return '<g class="mist" filter="url(#ge-blur-' + id + ')">' + blur + '</g><path class="mist-l" d="' + edge + '"/>';
  }

  // 名牌：竖排一块签，签下小注（桌面悬停才出注，手机常显）；注给数组就一行一句
  function tag(x, y, name, note, s) {
    var size = 12 * s, h = size * Array.from(name).length + 10 * s, w = size + 9 * s;
    var g = '<rect class="tag" x="' + f(x - w / 2) + '" y="' + f(y) + '" width="' + f(w) + '" height="' + f(h) + '" rx="1.5"/>' + vtext(x, y + 3 * s, name, size, 'v name');
    var lines = [].concat(note || []), ns = 9.5 * s;
    // 多行的注垫一块底，免得压在线稿上读不清
    if (lines.length > 1) {
      var lw = Math.max.apply(null, lines.map(function (l) { return Array.from(l).length; })) * ns + 10 * s;
      g += '<rect class="note-bg" x="' + f(x - lw / 2) + '" y="' + f(y + h + 2 * s) + '" width="' + f(lw) + '" height="' + f(lines.length * 12.5 * s + 4 * s) + '" rx="2"/>';
    }
    lines.forEach(function (line, i) {
      g += '<text class="note" x="' + f(x) + '" y="' + f(y + h + (12 + i * 12.5) * s) + '" font-size="' + f(ns) + '" text-anchor="middle">' + esc(line) + '</text>';
    });
    return g;
  }

  // ---------------- 场所 ----------------
  // id, 去处, 读屏名, 名牌 [名, 注], data-act（不跳页、就地做事的）。线稿与显形（真 3D）共用这一张
  function meta() {
    var locked = TOOLS.filter(function (t) { return t.seal === '禁'; }).length;
    var shi = SHELVES.filter(function (x) { return x.seal === '文'; })[0];
    var yi = SHELVES.filter(function (x) { return x.seal === '异'; })[0];
    return [
      ['dou', '#', '北斗：看此刻天时', ['北斗', '此刻天时'], 'dou'],
      ['ge', '/about/', '集云斋（潜蛟阁顶层书斋）：阁主何人', ['集云斋', '阁主何人']],
      ['fabao', '/tools/', '法宝库：' + han(TOOLS.length) + '件法宝', ['法宝库', han(TOOLS.length) + '件' + (locked ? ' · ' + han(locked) + '件有禁制' : '')]],
      ['qin', '#', '叩云台：轮换音律', ['叩云台', '音律 关/磬/琴'], 'qin'],
      ['fox', yi ? '/posts/#sec-异' : '/posts/', '松下白狐：异闻', null],
      ['men', '#', '蛰庐', null, 'men'],
      ['cang', '/posts/', '汲玄楼（藏经阁）：万法归一，' + han(POSTS) + '篇', ['汲玄楼', ['藏经阁', han(SHELVES.length) + '架' + han(POSTS) + '卷']]],
      ['shi', shi ? '/posts/#sec-文' : '/posts/', '听雷亭：' + (shi ? shi.name : '词章'), ['听雷亭', shi ? shi.name : '词章']],
      ['ting', '/tools/', '五术门庭', ['门庭', DOORS.map(function (d) { return d.seal; }).join('')]],
      ['qian', '#', '签筒：摇一支今日日签', ['签筒', '摇一支日签'], 'qian'],
      ['shanmen', '/', '云从关（山门）：出阁，回文字版。门联：' + LIAN.join('；'), ['云从关', LIAN.concat('出阁 · 回文字版')], 'out'],
      ['wenlu', '/posts/?q=', '问路石：寻物', ['寻物', '问路']],
      ['du', '/about/#去处', '渡口：去处，各平台', ['渡口', '去处 · 各平台']]
    ];
  }
  function places(P, S, T) {
    var art = {
      dou: function () { return beidou(P.dou[0], P.dou[1], S); },
      ge: function () { return ge(P.ge[0], P.ge[1], P.ge[2]); },
      fabao: function () { return fabao(P.fabao[0], P.fabao[1], S); },
      qin: function () { return qintai(P.qin[0], P.qin[1], S); },
      fox: function () { return fox(P.fox[0], P.fox[1], S * 1.3); },
      men: function () { return xiaomen(P.men[0], P.men[1], S); },
      cang: function () { return cangjing(P.cang[0], P.cang[1], S); },
      shi: function () { return shiting(P.shi[0], P.shi[1], S); },
      ting: function () { return ting(P.ting[0], P.ting[1], S, P.ting.length > 4 ? P.ting[2] : 0, P.ting.length > 4 ? P.ting[3] : 0); },
      qian: function () { return qiantong(P.qian[0], P.qian[1], S); },
      shanmen: function () { return shanmen(P.shanmen[0], P.shanmen[1], S); },
      wenlu: function () { return wenlu(P.wenlu[0], P.wenlu[1], S); },
      du: function () { return dukou(P.du[0], P.du[1], S * P.du[2], 1); }
    };
    return meta().map(function (r, i) {
      var p = P[r[0]], t = r[3] ? tag(p[0] + p[p.length - 2], p[1] + p[p.length - 1], r[3][0], r[3][1], T) : '';
      return '<a class="ge-place" id="ge-' + r[0] + '" href="' + r[1] + '" aria-label="' + esc(r[2]) + '" data-i="' + i + '"' + (r[4] ? ' data-act="' + r[4] + '" role="button"' : '') + '>' +
        '<g class="draw" aria-hidden="true">' + art[r[0]]() + '</g>' + (t ? '<g aria-hidden="true">' + t + '</g>' : '') + '</a>';
    }).join('');
  }

  // ---------------- 排布 ----------------
  // 场所坐标 [x, y, 名牌横移, 名牌纵移]；阁、渡口多一个缩放。
  // rocks 是楼阁脚下的山岩台地 [x, 顶, 宽, 高]，big 是琴台大松，mist 是云雾带 [cx, cy, rx, ry]，yuan 是远景底图（见 yuan()）
  var DESK = {
    id: 'd', W: 1440, H: 900, s: 1.15, t: 1.4, sw: 24,
    // 远山由底图出，线稿只留近处一道山影
    ridges: [
      ['mid', [[-380, 620], [-150, 575], [0, 595], [120, 555], [240, 585], [400, 560], [1040, 560], [1200, 585], [1320, 550], [1440, 578], [1620, 560], [1820, 600]], 34]
    ],
    // 主山轮廓：左山脚 → 琴台崖 → 阁顶两峰 → 法宝库肩 → 右山脚
    peak: [[-80, 806], [60, 796], [170, 772], [240, 740], [290, 700], [320, 655], [345, 610], [372, 560], [395, 515], [430, 478], [470, 452], [520, 425], [560, 392], [580, 350], [596, 300], [608, 268], [624, 256], [640, 270], [652, 300],
      [788, 300], [800, 270], [816, 252], [834, 262], [846, 296], [862, 330], [890, 365], [930, 400], [975, 428], [1025, 452], [1075, 480], [1110, 520], [1140, 566], [1168, 615], [1196, 660], [1230, 705], [1280, 748], [1350, 780], [1520, 806]],
    rocks: [[1012, 486, 250, 80], [495, 436, 250, 80], [430, 626, 280, 80], [1065, 644, 220, 80]],
    big: [[420, 436, 1.2, 1]],
    yun: [[150, 380, 1.2], [1240, 420, 1.1, 1], [1360, 560, 1.2, 1], [60, 560, 1]],
    mist: [[460, 505, 260, 18], [1040, 585, 280, 20], [250, 690, 260, 20], [1180, 700, 260, 18], [720, 470, 200, 14], [720, 872, 640, 16, 0]],
    path: [[720, 309], [765, 375], [690, 455], [758, 545], [695, 630], [740, 700], [720, 740], [720, 800]],
    pines: [[300, 626, 1.1, 1], [1170, 644, 1, -1], [900, 486, .9, 1], [850, 300, .85, -1], [1210, 762, .9, -1]],
    bund: [-400, 1840, 800, 24],
    moon: [1260, 110, 26],
    // 远景底图取 B1 第三张的远山和雾那一段（16:10），两边各镜像糊开 240 再渐隐，宽屏也看不出图边
    yuan: ['/img/ge/yuan-d.webp', -240, 0, 1920, 900, [0, .24, .7, 1]],
    p: {
      dou: [200, 90, 140, -20],
      ge: [720, 300, 1.25, 120, -235],
      fabao: [1010, 480, 125, -165],
      qin: [470, 432, -90, -110],
      fox: [552, 428],
      men: [1150, 712],
      cang: [430, 620, -150, -170],
      shi: [1060, 640, 90, -130],
      // 院墙在山脚，正中让出一道豁口给山门：[x, y, 墙宽, 豁口, 名牌横移, 纵移]
      ting: [720, 800, 780, 150, -415, -85],
      qian: [860, 720, 55, -80],
      shanmen: [720, 800, -70, -195],
      wenlu: [1240, 800, 30, -115],
      du: [230, 824, .9, 62, -6]
    }
  };
  var MOB = {
    id: 'm', W: 400, H: 1560, s: 1, sw: 18,
    // 远山由底图出，线稿只留近处一道山影
    ridges: [
      ['mid', [[-120, 840], [0, 820], [30, 760], [80, 700], [130, 720], [180, 640], [240, 650], [300, 600], [350, 640], [400, 620], [520, 650]], 28]
    ],
    peak: [[-40, 1400], [0, 1370], [10, 1290], [0, 1200], [15, 1100], [10, 1000], [30, 900], [25, 800], [45, 720], [70, 650], [95, 590], [105, 530], [112, 480], [118, 452], [128, 444], [138, 470],
      [262, 470], [272, 448], [284, 440], [294, 462], [300, 520], [318, 590], [345, 660], [372, 730], [385, 820], [392, 920], [400, 1020], [410, 1150], [420, 1280], [440, 1400]],
    rocks: [[288, 715, 200, 100], [90, 795, 150, 90], [104, 1005, 200, 120], [312, 1013, 150, 130], [200, 1182, 380, 70], [275, 1268, 110, 60]],
    big: [[50, 795, 1, 1]],
    yun: [[10, 590, .8], [390, 610, .8, 1], [-10, 900, .7], [400, 880, .7, 1], [20, 1200, .7], [395, 1170, .7, 1]],
    mist: [[200, 640, 220, 26], [160, 880, 240, 24], [250, 1140, 260, 26], [180, 1345, 260, 22]],
    path: [[200, 477], [226, 560], [178, 680], [214, 800], [192, 900], [216, 1000], [196, 1080], [200, 1182], [224, 1260], [200, 1395]],
    pines: [[30, 1005, 1, 1], [378, 1013, .9, -1], [365, 715, .8, -1], [95, 477, .9, 1]],
    bund: [-60, 460, 1395, 36],
    moon: [330, 104, 20],
    // 手机用 B1 第三张的上半幅，远山落在阁顶背后，往下渐隐
    yuan: ['/img/ge/yuan-m.webp', -232, -26, 864, 960, [0, .14, .55, 1]],
    p: {
      dou: [40, 96, 130, -10],
      ge: [200, 470, 1.05, 104, -240],
      fabao: [288, 712, 62, -152],
      qin: [95, 792, 55, -102],
      fox: [150, 790],
      men: [372, 1085],
      cang: [104, 1000, -74, -166],
      shi: [312, 1010, 60, -150],
      ting: [200, 1182, -165, -128],
      qian: [275, 1268, 60, -50],
      shanmen: [200, 1395, -110, -150],
      wenlu: [330, 1395, 0, -110],
      du: [140, 1431, 1, 50, 19]
    }
  };

  // 由远及近：远景底图、月、远山、山岩、祥云、石阶、松、驳岸与水、云雾，最后才是场所
  function scene(L) {
    var id = L.id, B = L.bund, bg = (L.yuan ? yuan(L.yuan, id) : '') + moon(L.moon[0], L.moon[1], L.moon[2]);
    L.ridges.forEach(function (r, i) { bg += mountain(r[1], L.H, r[0], r[2], 7 + i * 13 + L.W); });
    if (L.peak) bg += shan(L.peak, L.bund[2] + 6, 77);
    // 听雷亭后面藏一团电光，隔一阵闪一下；画在山岩之后，像远处云里打闪
    bg += '<ellipse class="lei" cx="' + f(L.p.shi[0]) + '" cy="' + f(L.p.shi[1] - 50 * L.s) + '" rx="' + f(80 * L.s) + '" ry="' + f(56 * L.s) + '"/>';
    L.rocks.slice().sort(function (a, b) { return a[1] - b[1]; }).forEach(function (r, i) { bg += rock(r[0], r[1], r[2], r[3], 31 + i * 17, 'ge-fade-' + id); });
    L.yun.forEach(function (y) { bg += yun(y[0], y[1], y[2], y[3]); });
    bg += stairs(L.path, L.sw);
    L.pines.forEach(function (p) { bg += pine(p[0], p[1], p[2], p[3]); });
    L.big.forEach(function (p) { bg += pineBig(p[0], p[1], p[2], p[3]); });
    bg += bund(B[0], B[1], B[2], B[3], 5) + water(B[0], B[1], B[2] + B[3], L.H + 60, 9);
    bg += mist(L.mist, id);
    return '<svg class="ge-svg ge-' + id + '" viewBox="0 0 ' + L.W + ' ' + L.H + '" preserveAspectRatio="xMidYMid meet" focusable="false"><defs>' +
      '<radialGradient id="ge-glow-' + id + '"><stop offset="0" stop-color="#EDEBF2" stop-opacity=".85"/><stop offset="1" stop-color="#EDEBF2" stop-opacity="0"/></radialGradient>' +
      '<linearGradient id="ge-fg-' + id + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff"/><stop offset=".55" stop-color="#fff"/><stop offset="1" stop-color="#000"/></linearGradient>' +
      '<mask id="ge-fade-' + id + '" maskContentUnits="objectBoundingBox"><rect width="1" height="1" fill="url(#ge-fg-' + id + ')"/></mask>' +
      '<filter id="ge-blur-' + id + '" x="-20%" y="-30%" width="140%" height="160%"><feGaussianBlur stdDeviation="11"/></filter>' +
      (L.yuan ? yuanDefs(L.yuan, id) : '') + '</defs><g aria-hidden="true">' + bg + '</g>' + places(L.p, L.s, L.t || L.s) + '</svg>';
  }

  // ---------------- 声与字 ----------------
  function ring(i, v) { if (window.qjYin && window.qjYin.ring) window.qjYin.ring(i, v); }
  var tip = null, tipT = 0;
  function say(text, el) {
    if (!tip) { tip = document.createElement('div'); tip.className = 'qj-ge-tip'; tip.setAttribute('role', 'status'); document.body.appendChild(tip); }
    var r = el.getBoundingClientRect();
    tip.textContent = text;
    tip.style.left = Math.min(Math.max(r.left + r.width / 2, 120), window.innerWidth - 120) + 'px';
    tip.style.top = Math.max(r.top - 12, 70) + 'px';
    tip.classList.add('on');
    clearTimeout(tipT);
    tipT = setTimeout(function () { tip.classList.remove('on'); }, 4200);
  }

  var ACTS = {
    dou: function (a) {
      if (!Q) return;
      var now = new Date(), jq = Q.jieqi(now), lu = Q.lunar(now), mo = Q.moon(now);
      say('此刻 · ' + (lu ? lu.text + ' · ' : '') + Q.dayGZ(now).name + '日' + Q.ZHI[Q.hourZhi(now)] + '时 · ' + jq.name + '第' + han(jq.day) + '日 · 月' + mo.name, a);
    },
    qin: function () {
      var b = Array.prototype.filter.call(document.querySelectorAll('.qj-yin-toggle'), function (x) { return x.offsetParent !== null; })[0];
      if (b) b.click();
    },
    qian: function (a) {
      var b = document.querySelector('.qj-rike-qian');
      if (b) b.click(); else say('今日签筒空了，换个时辰再来。', a);
    },
    men: function (a) { say('蛰庐闭着门。门上刻一行字：题在开发者工具的控制台里。', a); },
    out: function () { mode(false); }
  };

  // ---------------- 画与切换 ----------------
  var drawn = false;
  function draw() {
    if (drawn) return;
    drawn = true;
    var stage = box.querySelector('.qj-ge-stage');
    stage.innerHTML = scene(DESK) + scene(MOB);
    // 每处垫一块透明点按区，线稿之间的空隙也点得中
    stage.querySelectorAll('.ge-place').forEach(function (a) {
      var svg = a.ownerSVGElement;
      if (getComputedStyle(svg).display === 'none') return;
      pad(a);
    });
    stage.querySelectorAll('.ge-place').forEach(function (a) {
      var i = +a.dataset.i;
      a.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') ring(i, .3); });
      a.addEventListener('focus', function () { if (!a.ownerSVGElement.querySelector('.ge-hit')) pad(a); });
    });
  }
  function pad(a) {
    if (a.querySelector('.ge-hit')) return;
    var b = a.getBBox(), r = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
    r.setAttribute('class', 'ge-hit');
    r.setAttribute('x', b.x - 6); r.setAttribute('y', b.y - 6);
    r.setAttribute('width', b.width + 12); r.setAttribute('height', b.height + 12);
    a.insertBefore(r, a.firstChild);
  }
  // 切了排布（转屏、拉窗）后，新露出来的那套补上点按区
  window.addEventListener('resize', function () {
    if (!drawn) return;
    box.querySelectorAll('.ge-svg').forEach(function (svg) {
      if (getComputedStyle(svg).display !== 'none') svg.querySelectorAll('.ge-place').forEach(pad);
    });
  });

  // ---------------- 显形：真 3D ----------------
  // 线稿是全览，一屏看全山、各处直接点。真 3D 的那座山（assets/js/qj3d.js，源码在 tools/qj3d）入阁后在后台建，
  // 建好了在角上浮一枚「山已显形 · 入山」：不理它就一直是线稿，点 × 收成一枚小印「显形」，点「入山」才换上。
  // 显形后画面钉在屏上，往下滚就是沿石阶一站一站登山；角上那枚印换成「线稿」，点了回全览。
  // 每次入阁都先看线稿，要点了「入山」才显形。只有从下一页按返回、或点内页「回阁」回来，
  // 而本标签页里刚才是在 3D 里（sessionStorage qj-ge3d），建好才直接显形，接着逛。
  // 系统设了「减少动态效果」、开了省流量、不支持 WebGL2 的，不建，只看线稿。
  var view = box.querySelector('.qj-ge-view'), hint = box.querySelector('.qj-ge-hint');
  var SRC = box.getAttribute('data-shan'), KEY3 = 'qj-ge3d';
  var RESUME = /[?&]ge=1/.test(location.search);
  try { var nav = performance.getEntriesByType('navigation')[0]; if (nav && nav.type === 'back_forward') RESUME = true; } catch (e) {}
  // 建好的 3D 山叫 yue（岳），别和上面画线稿主山的 shan() 撞名
  var yue = null, building = false, xian = false, run = 0, tick = 0, seal = null;

  function clamp(u) { return u < 0 ? 0 : u > 1 ? 1 : u; }
  function pref3() { try { return sessionStorage.getItem(KEY3); } catch (e) { return null; } }
  function can3() {
    if (!SRC || still.matches) return false;
    if (navigator.connection && navigator.connection.saveData) return false;
    try {
      var g = document.createElement('canvas').getContext('webgl2');
      if (!g) return false;
      var x = g.getExtension('WEBGL_lose_context');
      if (x) x.loseContext();
      return true;
    } catch (e) { return false; }
  }
  function load3() {
    if (yue || building || !can3()) return;
    building = true;
    var go = function () {
      import(SRC).then(function (m) {
        var list = meta().map(function (r, i) { return { id: r[0], href: r[1], aria: r[2], name: r[3] ? r[3][0] : '', note: r[3] ? r[3][1] : null, act: r[4], i: i }; });
        return m.build({ host: view, places: list, data: D, font: getComputedStyle(root).getPropertyValue('--font-title').trim() || 'serif' });
      }).then(function (api) {
        yue = api;
        if (!root.classList.contains('qj-ge-on')) return;
        if (RESUME && pref3() === '1') xianxing(true); else offer();
      }).catch(function (e) {
        building = false;
        if (window.console) console.warn('入阁：山未能显形，仍看线稿', e);
      });
    };
    // 等线稿画完、页面空下来再建，不和它抢
    if (window.requestIdleCallback) requestIdleCallback(go, { timeout: 2500 }); else setTimeout(go, 800);
  }
  // 角上那一枚：offer = 「山已显形 · 入山 ×」，mini = 小印「显形」，back = 显形后的「线稿」
  function stamp(state) {
    if (!seal) {
      seal = document.createElement('div');
      seal.className = 'qj-ge-xian';
      seal.innerHTML = '<span class="xian-t" role="status">山已显形</span><button type="button" class="xian-go"></button><button type="button" class="xian-x" aria-label="收起，先看线稿">×</button>';
      view.appendChild(seal);
      seal.querySelector('.xian-go').addEventListener('click', function () { xianxing(!xian); });
      seal.querySelector('.xian-x').addEventListener('click', function () { stamp('mini'); });
    }
    seal.className = 'qj-ge-xian ' + state;
    var b = seal.querySelector('.xian-go');
    b.textContent = state === 'offer' ? '入山' : state === 'mini' ? '显形' : '线稿';
    b.title = state === 'back' ? '回线稿全览' : '换上真 3D 的山，往下滚登山';
    // 浮出来要有一下过渡，先挂上再亮
    if (state === 'offer') requestAnimationFrame(function () { requestAnimationFrame(function () { seal.classList.add('up'); }); });
    else seal.classList.add('up');
  }
  function offer() { stamp('offer'); }
  function xianxing(on) {
    if (!yue || on === xian) return;
    xian = on;
    try { sessionStorage.setItem(KEY3, on ? '1' : '0'); } catch (e) {}
    box.classList.toggle('qj-ge-3d', on);
    if (on) { measure(); yue.jump(0); yue.show(true); window.scrollTo(0, 0); }
    else {
      yue.show(false);
      box.style.height = box.style.marginTop = '';
      window.scrollTo(0, 0);
    }
    stamp(on ? 'back' : 'mini');
  }
  // 整段 .qj-ge 的高 = 一屏 + 登山要滚的路；顶边提到页首，一进来就钉住
  function measure() {
    box.style.marginTop = '';
    var gap = box.getBoundingClientRect().top + window.scrollY;
    box.style.marginTop = (parseFloat(getComputedStyle(box).marginTop) - gap) + 'px';
    var H = view.clientHeight;
    run = H * yue.stations * .9;
    box.style.height = Math.round(H + run) + 'px';
  }
  function progress() { return run ? clamp(-box.getBoundingClientRect().top / run) : 0; }
  function frame() {
    tick = 0;
    var p = progress();
    yue.go(p);
    if (hint) hint.style.opacity = f(clamp(1 - p / .04));
  }
  window.addEventListener('scroll', function () { if (xian && !tick) tick = requestAnimationFrame(frame); }, { passive: true });
  window.addEventListener('resize', function () { if (xian) { measure(); frame(); } });
  still.addEventListener('change', function () { if (still.matches && xian) xianxing(false); });
  // 键盘停到某处的名牌：滚到看它的那一站
  box.addEventListener('focusin', function (e) {
    var a = e.target.closest && e.target.closest('.ge3-tag');
    if (!xian || !a || !a.matches(':focus-visible')) return;
    var p = yue.stationOf(a.id.replace('ge3-', ''));
    requestAnimationFrame(function () { window.scrollTo(0, window.scrollY + box.getBoundingClientRect().top + p * run); });
  });

  box.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('.ge-place');
    if (!a) return;
    var act = a.dataset.act, i = +a.dataset.i;
    if (act) { e.preventDefault(); ring(i, .55); ACTS[act](a); return; }
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button) return;
    e.preventDefault();
    ring(i, .55);
    a.classList.add('go');
    var href = a.getAttribute('href');
    // 显形时点下一处：镜头朝它推近、画面淡去，像走进去
    if (xian) { yue.dive(a.id.replace(/^ge3?-/, '')); view.classList.add('dive'); }
    setTimeout(function () { location.href = href; }, still.matches ? 0 : xian ? 520 : 260);
  });
  // 从下一页按返回回来（页面从缓存里恢复）时，把推近和描金收回
  window.addEventListener('pageshow', function () {
    view.classList.remove('dive');
    if (yue) yue.undive();
    box.querySelectorAll('.ge-place.go').forEach(function (a) { a.classList.remove('go'); });
  });

  // 听雷：隔八到十五秒，听雷亭后面的云里闪一下
  (function lei() {
    setTimeout(function () {
      if (root.classList.contains('qj-ge-on') && !xian && !document.hidden) box.querySelectorAll('.lei').forEach(function (el) {
        el.classList.remove('on');
        void el.getBoundingClientRect();
        el.classList.add('on');
      });
      lei();
    }, 8000 + Math.random() * 7000);
  })();
  box.addEventListener('keydown', function (e) {
    var a = e.target.closest && e.target.closest('.ge-place[data-act]');
    if (a && e.key === ' ') { e.preventDefault(); a.click(); }
  });

  function mode(on, keep) {
    try { sessionStorage.setItem(KEY, on ? '1' : '0'); } catch (e) {}
    if (!on && xian) xianxing(false);
    root.classList.toggle('qj-ge-on', on);
    if (on) { draw(); if (yue) stamp(seal ? 'mini' : 'offer'); else load3(); }
    if (!keep) {
      window.scrollTo(0, 0);
      var to = on ? box.querySelector('.qj-ge-out') : document.querySelector('.qj-ge-in');
      if (to) to.focus({ preventScroll: true });
    }
  }
  document.querySelectorAll('.qj-ge-in').forEach(function (b) { b.hidden = false; b.addEventListener('click', function () { mode(true); }); });
  box.querySelectorAll('.qj-ge-out').forEach(function (b) { b.addEventListener('click', function () { mode(false); }); });

  // 网址里的 ?ge= 已在 head 读过，这里抹掉，免得分享出去的链接一直带着
  try {
    var u = new URL(location.href);
    if (u.searchParams.has('ge')) { u.searchParams.delete('ge'); history.replaceState(null, '', u.pathname + u.search + u.hash); }
  } catch (e) {}
  if (root.classList.contains('qj-ge-on')) { draw(); load3(); }
})();
