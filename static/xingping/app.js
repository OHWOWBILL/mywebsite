/* =========================================================
   《星平会海》交互演道台 · 主控与路由（app.js）
   支持：?tab=surgery|mirror|detective|limit|court&case=...&from=...
   ========================================================= */
(function () {
  'use strict';

  var LS_KEY = 'xp:progress';
  var TABS = [
    { key: 'surgery',   label: '破格手术台', total: 10, desc: '先亲手把成格打坏，再投药救活；含子平六格与《一综星机》虚实夹拱沙盘。' },
    { key: 'mirror',    label: '星平双镜台', total: 4,  desc: '同一出生时刻左右分屏：拨动时辰与节气滑杆，看七政与子平如何用不同符号讲同一件事。' },
    { key: 'detective', label: '残盘侦探社', total: 8,  desc: '先看古赋断语，再凭透视滤镜鉴真四盘、补回墨迹遮住的关键一柱或解神。' },
    { key: 'limit',     label: '行限排雷器', total: 5,  desc: '二十八宿宽窄圆环联动 0–80 岁心电图：直观看懂行限节奏，并排雷五大倒限险机。' },
    { key: 'court',     label: '诸家公堂',   total: 5,  desc: '先下注站队，再解锁两派推理链：把汇编古籍里的理法张力变成批判性训练。' }
  ];

  function loadProgress() {
    try { return JSON.parse(localStorage.getItem(LS_KEY) || '{}') || {}; }
    catch (e) { return {}; }
  }
  function saveProgress(p) {
    try { localStorage.setItem(LS_KEY, JSON.stringify(p)); } catch (e) {}
  }

  var progress = loadProgress();
  var params = new URLSearchParams(location.search);
  var activeTab = params.get('tab') || 'surgery';
  if (!TABS.some(function (t) { return t.key === activeTab; })) activeTab = 'surgery';
  var caseId = params.get('case') || '';
  var fromPath = params.get('from') || '';

  var backLink = document.getElementById('xpBackLink');
  if (backLink) {
    if (fromPath && /^\/guji\/xing-ping-hui-hai\//.test(fromPath)) {
      backLink.href = fromPath;
      backLink.textContent = '← 返回展卷';
    } else {
      backLink.href = '/guji/xing-ping-hui-hai/';
      backLink.textContent = '← 《星平会海》';
    }
  }

  var navEl = document.getElementById('xpNav');
  var introEl = document.getElementById('xpIntroText');
  var stageEl = document.getElementById('xpStage');
  var currentUnmount = null;

  function getDone(tab) {
    return Array.isArray(progress[tab]) ? progress[tab] : [];
  }
  function markDone(tab, id) {
    if (!Array.isArray(progress[tab])) progress[tab] = [];
    if (progress[tab].indexOf(id) < 0) {
      progress[tab].push(id);
      saveProgress(progress);
      renderNav();
    }
  }

  function renderNav() {
    navEl.innerHTML = TABS.map(function (t) {
      var cnt = getDone(t.key).length;
      return '<button type="button" class="xp-nav-btn' + (t.key === activeTab ? ' on' : '') + '" data-xp-tab="' + t.key + '" aria-current="' + (t.key === activeTab ? 'page' : 'false') + '">' +
        '<span>' + t.label + '</span>' +
        '<span class="xp-nav-badge">' + cnt + '/' + t.total + '</span>' +
        '</button>';
    }).join('');
  }

  function switchTab(tab, opts) {
    if (currentUnmount) {
      try { currentUnmount(); } catch (e) {}
      currentUnmount = null;
    }
    activeTab = tab;
    if (!opts || !opts.keepCase) caseId = '';
    var nextUrl = new URL(location.href);
    nextUrl.searchParams.set('tab', tab);
    if (caseId) nextUrl.searchParams.set('case', caseId);
    else nextUrl.searchParams.delete('case');
    history.replaceState(null, '', nextUrl.toString());

    renderNav();
    var meta = TABS.filter(function (t) { return t.key === tab; })[0];
    if (introEl && meta) {
      introEl.innerHTML = '<strong>' + meta.label + '：</strong>' + meta.desc;
    }

    var mod = window.XP_MODS && window.XP_MODS[tab];
    if (!mod) {
      stageEl.innerHTML = '<div class="xp-card">模块尚未加载。</div>';
      return;
    }
    currentUnmount = mod.mount(stageEl, {
      caseId: caseId,
      getDone: getDone,
      markDone: markDone
    });
  }

  navEl.addEventListener('click', function (ev) {
    var btn = ev.target.closest('[data-xp-tab]');
    if (!btn) return;
    switchTab(btn.dataset.xpTab);
  });

  switchTab(activeTab, { keepCase: true });
})();
