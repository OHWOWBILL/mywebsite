/* =========================================================
   寓意格物台 · 主控与路由（static/yuyicao/app.js）
   支持：?tab=gewu|timeline|logic|cross&case=...&from=...
   无分数、无闯关徽章，仅做安静的案头切换与原文往返。
   ========================================================= */
(function () {
  'use strict';

  var TABS = [
    { key: 'gewu',     label: '格物沙盤', desc: '把喻嘉言的驅賊、潛魚、四運軸與用參托邪，做成可撥弄參數的案頭模型。' },
    { key: 'timeline', label: '平行病程', desc: '沿時間軸並排展開前醫路線、跳步路線與喻氏糾偏線，看清先後次序的代價。' },
    { key: 'logic',    label: '議病與反證', desc: '將長篇醫案摺疊為《議病式》標準欄位，點擊翻轉實測條件觀察結論變化。' },
    { key: 'cross',    label: '微象橫切', desc: '把散落全書的同一表象或心法並排攤開，辨明相似背後的病機分水嶺。' }
  ];

  var params = new URLSearchParams(location.search);
  var activeTab = params.get('tab') || 'gewu';
  if (!TABS.some(function (t) { return t.key === activeTab; })) activeTab = 'gewu';
  var caseId = params.get('case') || '';
  var fromPath = params.get('from') || '';

  var backLink = document.getElementById('yyBackLink');
  if (backLink) {
    if (fromPath && /^\/guji\/yu-yi-cao\//.test(fromPath)) {
      backLink.href = fromPath;
      backLink.textContent = '← 返回展卷';
    } else {
      backLink.href = '/guji/yu-yi-cao/';
      backLink.textContent = '← 《寓意草》';
    }
  }

  var navEl = document.getElementById('yyNav');
  var introEl = document.getElementById('yyIntroText');
  var stageEl = document.getElementById('yyStage');
  var currentUnmount = null;

  function renderNav() {
    navEl.innerHTML = TABS.map(function (t) {
      return '<button type="button" class="yy-nav-btn' + (t.key === activeTab ? ' on' : '') + '" data-yy-tab="' + t.key + '" aria-current="' + (t.key === activeTab ? 'page' : 'false') + '">' + t.label + '</button>';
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

    var mod = window.YY_MODS && window.YY_MODS[tab];
    if (!mod) {
      stageEl.innerHTML = '<div class="yy-card">模組未能載入。</div>';
      return;
    }
    currentUnmount = mod.mount(stageEl, { caseId: caseId });
  }

  navEl.addEventListener('click', function (ev) {
    var btn = ev.target.closest('[data-yy-tab]');
    if (!btn) return;
    switchTab(btn.dataset.yyTab);
  });

  switchTab(activeTab, { keepCase: true });
})();
