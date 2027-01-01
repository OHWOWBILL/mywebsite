/* 汲玄楼 · 台面（layouts/guji/pian.html · #gj-tai）
   一篇一台：先动手，再回原文。每篇的台另成一份 assets/js/qj/tai/<篇号>.js，只在那一篇挂。
   台里的一份：
     // kit: pan zhu                                                  // 首行注明要用的部件 assets/js/qj/tai/kit/*.js
     GJT.def('056', {
       zhi: '克它的不一定真凶，看有没有人来化、来制。',               // 一句话主旨：这一篇到底在说什么
       ju: { zhi: { at: '056-006', q: '得用以制其克者', go: {…} } },   // 原文句，q 必须逐字见于该段
       init: function (el, api) { …; return { go: function (v) {} }; } // 点原文句 → go(ju.go)
     });
   api.light(['zhi'])：点亮原文句，并在台下「原文」处引出。
   引文逐字核对：node scripts/guji/check.js */
(function () {
  'use strict';
  var defs = {}, start = null;
  var WX = { 木: '#8DBF97', 火: '#E07A62', 土: '#C9A578', 金: '#DCD8E6', 水: '#7FA3D6' };
  var SHENG = { 木: '火', 火: '土', 土: '金', 金: '水', 水: '木' };
  var KE = { 木: '土', 土: '水', 水: '火', 火: '金', 金: '木' };
  var GAN = '甲乙丙丁戊己庚辛壬癸', ZHI = '子丑寅卯辰巳午未申酉戌亥';
  var GWX = { 甲: '木', 乙: '木', 丙: '火', 丁: '火', 戊: '土', 己: '土', 庚: '金', 辛: '金', 壬: '水', 癸: '水' };
  var ZWX = { 子: '水', 丑: '土', 寅: '木', 卯: '木', 辰: '土', 巳: '火', 午: '火', 未: '土', 申: '金', 酉: '金', 戌: '土', 亥: '水' };
  /* 十二宫宫主（七政） */
  var GONG = { 子: '土', 丑: '土', 寅: '木', 亥: '木', 卯: '火', 戌: '火', 辰: '金', 酉: '金', 巳: '水', 申: '水', 午: '日', 未: '月' };

  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function rel(a, b) { return a === b ? '比' : SHENG[a] === b ? '生' : KE[a] === b ? '克' : SHENG[b] === a ? '受生' : '受克'; }
  /* 两点之间的箭头：两端各让开 ra、rb，可带弯度 bend（正为左弯） */
  function arrow(x1, y1, x2, y2, ra, rb, bend) {
    var dx = x2 - x1, dy = y2 - y1, d = Math.sqrt(dx * dx + dy * dy) || 1, ux = dx / d, uy = dy / d;
    bend = bend || 0;
    var cx = (x1 + x2) / 2 + uy * bend, cy = (y1 + y2) / 2 - ux * bend;
    function cut(x, y, r) { var ex = cx - x, ey = cy - y, e = Math.sqrt(ex * ex + ey * ey) || 1; return [x + ex / e * r, y + ey / e * r]; }
    var a = cut(x1, y1, ra), b = cut(x2, y2, rb), f = function (n) { return n.toFixed(1); };
    return { d: 'M' + f(a[0]) + ' ' + f(a[1]) + 'Q' + f(cx) + ' ' + f(cy) + ' ' + f(b[0]) + ' ' + f(b[1]), mx: (a[0] + 2 * cx + b[0]) / 4, my: (a[1] + 2 * cy + b[1]) / 4 };
  }
  /* 一条生克线。o: kind 'sheng'|'ke'|'dong'，off 断了（虚线打叉），bend */
  function link(a, b, o) {
    var w = arrow(a.x, a.y, b.x, b.y, a.r + 3, b.r + 7, o.bend);
    return '<g class="gt-link is-' + o.kind + (o.off ? ' is-off' : '') + '"><path d="' + w.d + '" marker-end="url(#gt-' + (o.off ? 'off' : o.kind) + ')"/>' +
      (o.off ? '<path class="x" d="M' + (w.mx - 5) + ' ' + (w.my - 5) + 'l10 10m0-10l-10 10"/>' : '') + '</g>';
  }
  var DEFS = '<defs>' + [['sheng', 'gt-m-sheng'], ['ke', 'gt-m-ke'], ['dong', 'gt-m-off'], ['off', 'gt-m-off']].map(function (m) {
    return '<marker id="gt-' + m[0] + '" viewBox="0 0 8 8" refX="5" refY="4" markerWidth="7" markerHeight="7" markerUnits="userSpaceOnUse" orient="auto"><path class="' + m[1] + '" d="M0 0L8 4L0 8L2 4Z"/></marker>';
  }).join('') + '</defs>';
  /* 十二宫圆盘上的位置：午在上，子在下，巳左未右（古盘向） */
  function ring(zhi, cx, cy, r) {
    var i = typeof zhi === 'number' ? zhi : ZHI.indexOf(zhi), a = (90 + i * 30) * Math.PI / 180;
    return { x: cx + r * Math.cos(a), y: cy + r * Math.sin(a) };
  }
  /* 拖：鼠标与手指同一套。move 收到 SVG 坐标（el 是 svg 里的东西）或页面坐标 */
  function drag(el, on) {
    el.style.touchAction = 'none';
    /* svg 里的 g 上 touch-action 不可靠，手指横拖会被当成滚页，在 touchstart 拦住 */
    if (el.ownerSVGElement) el.addEventListener('touchstart', function (ev) { ev.preventDefault(); }, { passive: false });
    el.addEventListener('pointerdown', function (ev) {
      if (ev.button) return;
      var svg = el.ownerSVGElement || (el.tagName === 'svg' ? el : null);
      function pt(e) {
        if (!svg) return { x: e.clientX, y: e.clientY };
        var p = svg.createSVGPoint(); p.x = e.clientX; p.y = e.clientY;
        return p.matrixTransform(svg.getScreenCTM().inverse());
      }
      if (on.start && on.start(pt(ev), ev) === false) return;
      ev.preventDefault();
      function mv(e) { if (e.pointerId === ev.pointerId) on.move(pt(e), e); }
      function up(e) {
        if (e.pointerId !== ev.pointerId) return;
        window.removeEventListener('pointermove', mv); window.removeEventListener('pointerup', up); window.removeEventListener('pointercancel', up);
        if (on.end) on.end(pt(e), e);
      }
      window.addEventListener('pointermove', mv); window.addEventListener('pointerup', up); window.addEventListener('pointercancel', up);
    });
  }
  /* 小题：一排文字，当前的下面一条线 */
  function tabs(items, cur, attr) {
    return '<div class="gt-tabs" role="tablist">' + items.map(function (t, i) {
      return '<button type="button" role="tab" aria-selected="' + (i === cur) + '" ' + attr + '="' + i + '">' + esc(t) + '</button>';
    }).join('') + '</div>';
  }

  var GJT = window.GJT = {
    def: function (slug, d) { defs[slug] = d; if (start) start(); },   // 同一份脚本里随后登记，登记即开台
    defs: defs, WX: WX, SHENG: SHENG, KE: KE, GAN: GAN, ZHI: ZHI, GWX: GWX, ZWX: ZWX, GONG: GONG,
    esc: esc, rel: rel, arrow: arrow, link: link, DEFS: DEFS, ring: ring, drag: drag, tabs: tabs
  };
  if (!document.addEventListener || !document.getElementById) return;   // 核对脚本只取数

  start = function () {
    var reader = document.getElementById('gj-reader'), box = document.getElementById('gj-tai'), text = document.getElementById('gj-text');
    if (!box || !defs[box.dataset.tai]) return;
    var slug = reader.dataset.gjSlug, def = defs[box.dataset.tai], ju = def.ju || {};
    box.innerHTML = (def.zhi ? '<p class="gt-zhi">' + esc(typeof def.zhi === 'string' ? def.zhi : def.zhi[slug]) + '</p>' : '') + '<div class="gt-body"></div><div class="gt-yuan" aria-live="polite"></div>';
    var body = box.querySelector('.gt-body'), yuan = box.lastChild, spans = {};

    /* 原文句：在本篇正文里包一层，点得回台面 */
    function wrap(k) {
      var j = ju[k], p = j.at.slice(0, 3) === slug && document.getElementById(j.at);
      if (!p) return;
      var nodes = [], s = '', w = document.createTreeWalker(p, NodeFilter.SHOW_TEXT, null), n;
      while ((n = w.nextNode())) if (!n.parentElement.closest('.gj-pid, .gj-pen')) { nodes.push([n, s.length]); s += n.data; }
      var a = s.indexOf(j.q), b = a + j.q.length;
      if (a < 0) return;
      spans[k] = [];
      nodes.forEach(function (x) {
        var n = x[0], from = Math.max(0, a - x[1]), to = Math.min(n.data.length, b - x[1]);
        if (from >= to) return;
        if (to < n.data.length) n.splitText(to);
        if (from > 0) n = n.splitText(from);
        var e = document.createElement('span');
        e.className = 'gt-ju'; e.setAttribute('data-ju', k);
        n.parentNode.replaceChild(e, n); e.appendChild(n);
        spans[k].push(e);
      });
    }
    Object.keys(ju).forEach(wrap);

    var lit = [];
    function light(keys) {
      lit.forEach(function (e) { e.classList.remove('is-lit'); });
      lit = [];
      keys = (keys || []).filter(function (k) { return ju[k]; });
      keys.forEach(function (k) { (spans[k] || []).forEach(function (e) { e.classList.add('is-lit'); lit.push(e); }); });
      yuan.innerHTML = keys.map(function (k) {
        var j = ju[k], here = j.at.slice(0, 3) === slug;
        return '<a href="' + (here ? '#' + j.at : reader.dataset.gjBase ? reader.dataset.gjBase + j.at.slice(0, 3) : '../' + j.at.slice(0, 3) + '/#' + j.at) + '"' + (here ? ' data-to="' + esc(k) + '"' : '') + '><q>' + esc(j.q) + '</q><small>' + (here ? '' : j.at.slice(0, 3) + ' · ') + '第 ' + (+j.at.slice(4)) + ' 段</small></a>';
      }).join('');
    }
    yuan.addEventListener('click', function (ev) {
      var a = ev.target.closest('[data-to]');
      if (!a) return;
      ev.preventDefault();
      var e = (spans[a.getAttribute('data-to')] || [])[0];
      if (!e) return;
      e.scrollIntoView({ block: 'center', inline: 'center', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    });

    var api = Object.assign({ slug: slug, light: light }, GJT);
    var inst = def.init(body, api) || {};
    text.addEventListener('click', function (ev) {
      var s = ev.target.closest('.gt-ju');
      if (!s || ev.target.closest('.gj-term, a') || String(window.getSelection())) return;
      var j = ju[s.getAttribute('data-ju')];
      if (!inst.go || j.go === undefined) return;
      if (reader.classList.contains('is-tai-off')) fold(false);
      inst.go(j.go);
      var r = box.getBoundingClientRect();
      if (r.bottom < 160 || r.top > innerHeight - 160) box.scrollIntoView({ block: 'start' });
    });

    /* 收起：静读时只留原文，记在本机 */
    var btn = reader.querySelector('[data-gj-tai]');
    if (!btn) return;                            // 演理台里没有这一收
    function fold(off) {
      reader.classList.toggle('is-tai-off', off);
      btn.setAttribute('aria-pressed', String(!off));
      try { localStorage.setItem('gj:tai', off ? '0' : '1'); } catch (e) {}
    }
    btn.addEventListener('click', function () { fold(!reader.classList.contains('is-tai-off')); });
    try { if (localStorage.getItem('gj:tai') === '0') fold(true); } catch (e) {}
  };
})();
