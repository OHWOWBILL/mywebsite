/* 汲玄楼 · 古籍阅读器（layouts/guji/*.html）
   ─ 字号、竖排：存本机 localStorage「gj:fs」「gj:vert」
   ─ 上次读到：每部书一条「gj:<书>」，记篇、段、篇名；书柜与书页的「续读」据此生成
   ─ 书内搜索：点进搜索框才去取全文 JSON（约 700KB，浏览器会缓存）
   ─ 段号：点左侧小号复制该段网址，日后写随笔挂钩用 */
(function () {
  'use strict';
  var LS = window.localStorage;
  function get(k) { try { return LS.getItem(k); } catch (e) { return null; } }
  function set(k, v) { try { LS.setItem(k, v); } catch (e) {} }
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function esc(s) { return s.replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  /* ── 续读 ── */
  $$('[data-gj-resume]').forEach(function (el) {
    var book = el.getAttribute('data-gj-resume');
    var r; try { r = JSON.parse(get('gj:' + book) || 'null'); } catch (e) { r = null; }
    if (!r || !r.url) return;
    var a = document.createElement(el.closest('a') ? 'span' : 'a');
    a.className = 'gj-btn gj-btn-resume';
    if (a.tagName === 'A') a.href = r.url;
    a.textContent = '续读 · ' + r.title;
    el.replaceWith(a);
    if (a.tagName === 'SPAN') {           // 书柜：整函是一个链接，续读另开一条路
      a.addEventListener('click', function (ev) { ev.preventDefault(); location.href = r.url; });
    }
  });

  /* ── 书内搜索 ── */
  var dataCache = {};
  function load(url) {
    if (!dataCache[url]) dataCache[url] = fetch(url).then(function (r) { return r.json(); });
    return dataCache[url];
  }
  function search(d, q, base) {
    var hits = [], max = 60, total = 0;
    d.pian.forEach(function (p) {
      if (p.title.indexOf(q) >= 0) { if (hits.length < max) hits.push({ url: base + p.slug + '/', where: p.juan + ' · ' + p.title, snip: '' }); total++; }
      p.p.forEach(function (x) {
        var i = x.t.indexOf(q);
        if (i < 0) return;
        total++;
        if (hits.length >= max) return;
        var a = Math.max(0, i - 18), b = Math.min(x.t.length, i + q.length + 24);
        var snip = (a ? '…' : '') + esc(x.t.slice(a, i)) + '<mark>' + esc(q) + '</mark>' + esc(x.t.slice(i + q.length, b)) + (b < x.t.length ? '…' : '');
        hits.push({ url: base + p.slug + '/#' + x.id, where: p.juan + ' · ' + p.title.replace(/／/g, '　'), snip: snip });
      });
    });
    return { hits: hits, total: total };
  }
  $$('[data-gj-seek]').forEach(function (form) {
    var input = $('input', form), out = $('.gj-hits', form);
    var url = form.getAttribute('data-gj-seek'), base = form.getAttribute('data-gj-base');
    var t = 0;
    input.addEventListener('focus', function () { load(url); }, { once: true });
    input.addEventListener('input', function () {
      clearTimeout(t);
      t = setTimeout(function () {
        var q = input.value.trim();
        if (!q) { out.innerHTML = ''; return; }
        out.innerHTML = '<p class="gj-hit-n">检索中…</p>';
        load(url).then(function (d) {
          if (input.value.trim() !== q) return;
          var r = search(d, q, base);
          if (!r.total) { out.innerHTML = '<p class="gj-hit-n">书中无「' + esc(q) + '」。</p>'; return; }
          out.innerHTML = '<p class="gj-hit-n">得 ' + r.total + ' 处' + (r.total > r.hits.length ? '，列前 ' + r.hits.length : '') + '</p>' +
            r.hits.map(function (h) { return '<a class="gj-hit" href="' + h.url + '"><span>' + esc(h.where) + '</span>' + (h.snip ? '<q>' + h.snip + '</q>' : '') + '</a>'; }).join('');
        }).catch(function () { out.innerHTML = '<p class="gj-hit-n">全文未能取到，稍后再试。</p>'; });
      }, 180);
    });
  });

  /* ── 阅读器 ── */
  var reader = $('#gj-reader');
  if (!reader) return;
  var text = $('#gj-text'), root = document.documentElement;
  var book = reader.dataset.gjBook;
  var toast = $('#gj-toast'), toastT = 0;
  function say(s) {
    if (!toast) return;
    toast.textContent = s; toast.classList.add('on');
    clearTimeout(toastT); toastT = setTimeout(function () { toast.classList.remove('on'); }, 1600);
  }

  // 字号：五档
  var SIZES = [0.94, 1.04, 1.16, 1.3, 1.46];
  var fs = parseInt(get('gj:fs'), 10); if (!(fs >= 0 && fs < SIZES.length)) fs = 2;
  function applyFs() { reader.style.setProperty('--gj-fs', SIZES[fs] + 'rem'); }
  applyFs();

  // 竖排
  var vbtn = $('[data-gj="vert"]', reader);
  function applyVert(on) {
    reader.classList.toggle('is-vert', on);
    vbtn.setAttribute('aria-pressed', on ? 'true' : 'false');
    vbtn.textContent = on ? '横' : '竖';
  }
  applyVert(get('gj:vert') === '1');
  // 竖排时滚轮改作左右翻：向下滚 = 往左读
  text.addEventListener('wheel', function (ev) {
    if (!reader.classList.contains('is-vert') || Math.abs(ev.deltaX) > Math.abs(ev.deltaY)) return;
    text.scrollLeft -= ev.deltaY;
    ev.preventDefault();
  }, { passive: false });

  var drawer = $('#gj-drawer'), mbtn = $('[data-gj="mulu"]', reader);
  function openDrawer(on) {
    drawer.hidden = !on;
    mbtn.setAttribute('aria-expanded', on ? 'true' : 'false');
    if (on) {
      var cur = $('[aria-current="page"]', drawer);
      if (cur) cur.scrollIntoView({ block: 'center' });
    }
  }
  reader.addEventListener('click', function (ev) {
    var b = ev.target.closest('[data-gj]');
    if (!b) return;
    var k = b.getAttribute('data-gj');
    if (k === 'smaller' && fs > 0) { fs--; set('gj:fs', fs); applyFs(); }
    else if (k === 'bigger' && fs < SIZES.length - 1) { fs++; set('gj:fs', fs); applyFs(); }
    else if (k === 'vert') {
      var at = current();
      var on = !reader.classList.contains('is-vert');
      applyVert(on); set('gj:vert', on ? '1' : '0');
      if (at) goTo(at, false);
    }
    else if (k === 'mulu') openDrawer(drawer.hidden);
  });
  document.addEventListener('keydown', function (ev) {
    if (ev.key === 'Escape' && !drawer.hidden) { openDrawer(false); mbtn.focus(); return; }
    if (ev.target.closest('input, textarea, [contenteditable]') || ev.metaKey || ev.ctrlKey || ev.altKey) return;
    var vert = reader.classList.contains('is-vert');
    var nextKey = vert ? 'ArrowLeft' : 'ArrowRight', prevKey = vert ? 'ArrowRight' : 'ArrowLeft';
    if (ev.key === nextKey && reader.dataset.gjNext) location.href = reader.dataset.gjNext;
    else if (ev.key === prevKey && reader.dataset.gjPrev) location.href = reader.dataset.gjPrev;
  });

  // 段号：点一下复制该段网址
  text.addEventListener('click', function (ev) {
    var a = ev.target.closest('.gj-pid');
    if (!a) return;
    ev.preventDefault();
    var id = a.parentNode.id;
    history.replaceState(null, '', '#' + id);
    mark(a.parentNode);
    var url = location.href;
    if (navigator.clipboard) navigator.clipboard.writeText(url).then(function () { say('已记下此段 · ' + id); }, function () { say(id); });
    else say(id);
  });

  // 阁主小笔：每段右侧一支，点开 GitHub 新建随笔，front matter 与引文预填
  if (root.classList.contains('qj-owner')) {
    var bookT = reader.dataset.gjBookt || '', pianT = (reader.dataset.gjTitle || '').replace(/／/g, '·');
    $$('.gj-p', text).forEach(function (p) {
      var pen = document.createElement('a');
      pen.className = 'gj-pen'; pen.textContent = '✎';
      pen.setAttribute('aria-label', '就此段写随笔'); pen.title = '就此段写随笔';
      pen.target = '_blank'; pen.rel = 'noopener';
      pen.addEventListener('click', function () {
        var d = new Date(), z = function (n) { return String(n).padStart(2, '0'); };
        var today = d.getFullYear() + '-' + z(d.getMonth() + 1) + '-' + z(d.getDate());
        var quote = p.textContent.replace(/[\s✎]+/g, '').trim();
        var fm = '---\ntitle: ""\ndate: ' + today + '\ncategories: ["随笔"]\nguji:\n  - book: ' + book + '\n    at: "' + p.id + '"\n---\n\n'
          + '> ' + quote + '\n>\n> ——《' + bookT + '·' + pianT + '》\n\n';
        pen.href = 'https://github.com/ohwowbill/mywebsite/new/main?filename=content/posts/guji-' + book + '-' + p.id + '/index.md&value=' + encodeURIComponent(fm);
      });
      p.appendChild(pen);
    });
  }

  function mark(p) {
    $$('.gj-p.is-at', text).forEach(function (x) { x.classList.remove('is-at'); });
    p.classList.add('is-at');
  }
  function goTo(id, hl) {
    var p = document.getElementById(id);
    if (!p) return;
    if (reader.classList.contains('is-vert')) {
      var tr = text.getBoundingClientRect(), pr = p.getBoundingClientRect();
      text.scrollLeft += pr.right - tr.right + 16;
      var bar = $('.gj-bar', reader);
      var off = bar ? (parseFloat(getComputedStyle(bar).top) || 0) + bar.offsetHeight + 12 : 120;
      window.scrollTo(0, tr.top + window.scrollY - off);
    } else {
      p.scrollIntoView({ block: 'start' });
    }
    if (hl) mark(p);
  }
  // 当前读到哪一段：横排看视口上沿，竖排看文框右沿
  var paras = $$('.gj-p', text);
  function current() {
    var vert = reader.classList.contains('is-vert');
    var edge = vert ? text.getBoundingClientRect().right - 8 : 90;
    for (var i = 0; i < paras.length; i++) {
      var r = paras[i].getBoundingClientRect();
      if (vert ? r.left < edge : r.bottom > edge) return paras[i].id;
    }
    return paras.length ? paras[paras.length - 1].id : null;
  }
  var saveT = 0;
  function save() {
    clearTimeout(saveT);
    saveT = setTimeout(function () {
      var id = current();
      var path = location.pathname;
      set('gj:' + book, JSON.stringify({
        url: path + (id && id !== paras[0].id ? '#' + id : ''),
        title: reader.dataset.gjTitle.replace(/／/g, '　'),
        at: id, t: Date.now()
      }));
    }, 400);
  }
  window.addEventListener('scroll', save, { passive: true });
  text.addEventListener('scroll', save, { passive: true });
  save();

  if (location.hash.length > 1) {
    var h = decodeURIComponent(location.hash.slice(1));
    if (document.getElementById(h)) requestAnimationFrame(function () { goTo(h, true); });
  }
})();
