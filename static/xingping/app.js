/* =========================================================
   星平演道台 · 路由与进度（app.js）
   ?tab=surgery|mirror|detective|limit|court&case=小题&from=/guji/xing-ping-hui-hai/…/
   做过的小题记在这台设备上：localStorage xp:progress
   ========================================================= */
(function () {
  'use strict';

  var LS_KEY = 'xp:progress';
  var TABS = [
    { key: 'surgery', label: '成败救应' },
    { key: 'mirror', label: '星平对照' },
    { key: 'detective', label: '以赋求盘' },
    { key: 'limit', label: '行限' },
    { key: 'court', label: '诸家异同' }
  ];

  function load() {
    try { return JSON.parse(localStorage.getItem(LS_KEY) || '{}') || {}; } catch (e) { return {}; }
  }
  var progress = load();
  var params = new URLSearchParams(location.search);
  var tab = params.get('tab') || '';
  if (!TABS.some(function (t) { return t.key === tab; })) tab = 'surgery';
  var caseId = params.get('case') || '';
  var from = params.get('from') || '';

  if (/^\/guji\/xing-ping-hui-hai\/[\w-]+\/?$/.test(from)) {
    var back = document.getElementById('xpBackLink');
    back.href = from;
    back.querySelector('.t').textContent = '返回原篇';
  }

  var nav = document.getElementById('xpNav');
  var stage = document.getElementById('xpStage');
  var unmount = null;

  function writeUrl() {
    var u = new URL(location.href);
    u.searchParams.set('tab', tab);
    if (caseId) u.searchParams.set('case', caseId); else u.searchParams.delete('case');
    history.replaceState(null, '', u.toString());
  }

  var ctx = {
    getDone: function (k) { return Array.isArray(progress[k]) ? progress[k] : []; },
    markDone: function (k, id) {
      if (!Array.isArray(progress[k])) progress[k] = [];
      if (progress[k].indexOf(id) >= 0) return;
      progress[k].push(id);
      try { localStorage.setItem(LS_KEY, JSON.stringify(progress)); } catch (e) {}
    },
    setCase: function (id) { caseId = id || ''; writeUrl(); }
  };

  function open(k, keep) {
    if (unmount) { unmount(); unmount = null; }
    tab = k;
    if (!keep) caseId = '';
    writeUrl();
    Array.prototype.forEach.call(nav.children, function (e) {
      var on = e.dataset.tab === tab;
      e.classList.toggle('on', on);
      if (on) e.setAttribute('aria-current', 'page'); else e.removeAttribute('aria-current');
    });
    stage.className = 'm-' + k;
    ctx.caseId = caseId;
    unmount = window.XP_MODS[k].mount(stage, ctx);
  }

  nav.innerHTML = TABS.map(function (t) { return '<button type="button" data-tab="' + t.key + '">' + t.label + '</button>'; }).join('');
  nav.addEventListener('click', function (ev) {
    var b = ev.target.closest('[data-tab]');
    if (b && b.dataset.tab !== tab) { open(b.dataset.tab); window.scrollTo(0, 0); }
  });

  open(tab, true);
})();
