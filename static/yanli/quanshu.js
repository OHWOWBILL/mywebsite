/* 演理台 ·「全书」
   /yanli/            六步目录，一步一屏（?bu=1…6）
   /yanli/?pian=056   那一篇的台，右边只留台上用得着的原文段
   台与原文都从阅读器那一页取（/guji/xing-ping-hui-hai/056/），这里不另存一份。
   次第在 scripts/yanli/quanshu.js 里改。 */
window.YL_QUAN = (function () {
  'use strict';
  var BOOK = '/guji/xing-ping-hui-hai/', BU = window.YL_QUANSHU, NUM = '一二三四五六', KEY = 'yanli.quan.v1';
  var params = new URLSearchParams(location.search), box = document.getElementById('quanPane');
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var ming = function (t) { return esc(t).replace(/／/g, '<i>／</i>'); };
  var flat = [];
  BU.forEach(function (b, i) { b.zu.forEach(function (z) { z.p.forEach(function (p) { flat.push({ s: p[0], t: p[1], bu: i, zu: z.t }); }); }); });
  var at = flat.findIndex(function (p) { return p.s === params.get('pian'); });
  var bu = at >= 0 ? flat[at].bu : Math.min(6, Math.max(1, +params.get('bu') || 0)) - 1;
  var seen = [];
  try { seen = JSON.parse(localStorage.getItem(KEY)) || []; } catch (e) {}
  if (at < 0 && !params.get('bu')) {           // 没指明哪一步：停在上次练的那一步
    var last = flat.find(function (p) { return p.s === seen[seen.length - 1]; });
    if (last) bu = last.bu;
  }

  function mulu() {
    box.innerHTML = '<div class="yq-bu" role="tablist" aria-label="六步">' + BU.map(function (b, i) {
      return '<button type="button" role="tab" data-bu="' + i + '" aria-selected="' + (i === bu) + '"><small>' + NUM[i] + '</small>' + b.t + '</button>';
    }).join('') + '</div>' + BU[bu].zu.map(function (z) {
      return '<section class="yq-zu"><h2>' + z.t + '</h2><ol>' + z.p.map(function (p) {
        return '<li><a href="?pian=' + p[0] + '"' + (seen.indexOf(p[0]) >= 0 ? ' class="seen"' : '') + '><b>' + ming(p[1]) + '</b><span>' + esc(p[2]) + '</span><small>' + p[0] + '</small></a></li>';
      }).join('') + '</ol></section>';
    }).join('') +
      '<p class="yq-dao"><span>用四柱练</span><a href="/xingping/?tab=surgery">成败救应</a><a href="/xingping/?tab=mirror">星平对照</a><a href="/xingping/?tab=detective">以赋求盘</a><a href="/xingping/?tab=limit">行限</a><a href="/xingping/?tab=court">诸家异同</a></p>';
  }
  box.addEventListener('click', function (e) {
    var b = e.target.closest('[data-bu]');
    if (!b) return;
    bu = +b.dataset.bu; mulu();
    history.replaceState(null, '', location.pathname + '?bu=' + (bu + 1));
    box.querySelector('[aria-selected="true"]').focus({ preventScroll: true });
    if (box.getBoundingClientRect().top < 0) scrollTo(0, 0);
  });

  function step(p, rel, w) { return p ? '<a rel="' + rel + '" href="?pian=' + p.s + '"><small>' + w + '</small> ' + esc(p.t.split('／')[0]) + '</a>' : '<span></span>'; }
  function pian() {
    var p = flat[at], url = BOOK + p.s + '/';
    document.title = p.t.replace(/／/g, '　') + ' · 演理台';
    box.innerHTML = '<div class="yq-lu"><a href="?bu=' + (p.bu + 1) + '">' + NUM[p.bu] + ' ' + BU[p.bu].t + '</a><span>' + p.zu + '</span></div><h2 class="yq-ming">' + ming(p.t) + '</h2>' +
      '<div class="gj-reader yq-pian" id="gj-reader" data-gj-slug="' + p.s + '" data-gj-base="?pian="><section id="gj-tai" aria-label="台面"></section><article id="gj-text" lang="zh-Hans"></article></div>' +
      '<nav class="yq-pager" aria-label="上一篇、下一篇">' + step(flat[at - 1], 'prev', '上一篇') + step(flat[at + 1], 'next', '下一篇') + '</nav>';
    var fail = function () { document.getElementById('gj-tai').innerHTML = '<p class="yq-fail">没取到这一篇。<a href="' + url + '">去原文页看</a></p>'; };
    fetch(url).then(function (r) { if (!r.ok) throw 0; return r.text(); }).then(function (h) {
      var doc = new DOMParser().parseFromString(h, 'text/html'), q = function (s) { return doc.querySelector(s); };
      var tai = q('#gj-tai'), css = q('link[href*="guji-tai-"]'), js = q('script[src*="guji-tai-"]'), text = document.getElementById('gj-text');
      doc.querySelectorAll('#gj-text > .gj-p').forEach(function (s) {
        var e = document.createElement('p'), n = s.querySelector('.gj-pid');
        if (n) { n.textContent = n.dataset.n; n.setAttribute('href', url + '#' + s.id); n.title = '到原文这一段'; }
        e.id = s.id; e.innerHTML = s.innerHTML; text.appendChild(e);
      });
      var box2 = document.getElementById('gj-tai'); box2.className = tai.className; box2.dataset.tai = tai.dataset.tai;
      var l = document.createElement('link'); l.rel = 'stylesheet'; l.href = css.getAttribute('href');
      l.onload = function () {
        var s = document.createElement('script'); s.src = js.getAttribute('src'); s.onerror = fail;
        s.onload = function () {
          text.querySelectorAll('p').forEach(function (e) { if (!e.querySelector('.gt-ju')) e.remove(); });
          var t = document.createElement('p'); t.className = 'yq-quan';
          t.innerHTML = '<a href="' + url + '">读全篇</a>' + Array.prototype.map.call(doc.querySelectorAll('.gj-tool-yan'), function (a) {
            return '<a href="' + esc(a.getAttribute('href')) + '">' + (/^\/xingping/.test(a.getAttribute('href')) ? '到演道台练' : '对着夜空看') + '</a>';
          }).join('');
          text.appendChild(t);
          seen = seen.filter(function (x) { return x !== p.s; }).concat(p.s);
          try { localStorage.setItem(KEY, JSON.stringify(seen)); } catch (e) {}
        };
        document.body.appendChild(s);
      };
      l.onerror = fail; document.head.appendChild(l);
    }).catch(fail);
  }

  var done = false;
  return {
    pian: at >= 0 ? flat[at].s : '',
    show: function () { if (done) return; done = true; (at >= 0 ? pian : mulu)(); }
  };
})();
