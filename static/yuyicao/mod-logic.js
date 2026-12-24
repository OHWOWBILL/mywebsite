/* =========================================================
   仪器四：《议病式》结构折叠 + 条件翻转反证逻辑树（mod-logic.js）
   ========================================================= */
(function (root) {
  'use strict';
  var DATA = root.YY_DATA;
  var ENG = root.YY_ENGINE;

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  }

  function refHtml(ref) {
    if (!ref) return '';
    return '<div class="yy-ref">' +
      '<q>「' + esc(ref.quote) + '」</q>' +
      '<div class="yy-ref-meta"><span>《寓意草》· ' + esc(ref.title) + '（' + esc(ref.id) + '）</span>' +
      '<a href="/guji/yu-yi-cao/' + esc(ref.slug) + '/#' + esc(ref.id) + '" target="_blank" rel="noopener">展卷原文 →</a></div>' +
      '</div>';
  }

  var LogicMod = {
    mount: function (container) {
      var state = {
        caseIdx: 0,
        expandAll: true,
        flipped: {} // condId -> bool
      };

      function render() {
        var c = DATA.YIBING_CASES[state.caseIdx];
        var res = ENG.evalLogicTree(c, state.flipped);

        var html = '<div class="yy-subtabs">';
        DATA.YIBING_CASES.forEach(function (item, i) {
          html += '<button type="button" class="yy-pill' + (i === state.caseIdx ? ' on' : '') + '" data-lg-case="' + i + '">' + esc(item.title.split('（')[0]) + '</button>';
        });
        html += '</div>';

        html += '<div class="yy-grid-eq">';
        // 左栏：《议病式》标准骨架折叠
        html += '<section class="yy-card">' +
          '<div class="yy-card-hd"><h2>《議病式》骨架</h2>' +
          '<button type="button" class="yy-pill" data-lg-foldall="1" style="padding:3px 10px;font-size:12px">' + (state.expandAll ? '全部收合' : '全部展開') + '</button></div>' +
          '<p class="yy-muted" style="margin-bottom:10px">將敘事性的長篇古文歸入喻氏《與門人定議病式》（<a href="/guji/yu-yi-cao/002/#002-001" target="_blank" rel="noopener">原式 002</a>）的標準臨床欄位：</p>' +
          '<div class="lg-fold-list">';
        DATA.YIBING_FIELDS.forEach(function (f) {
          html += '<details class="lg-fold-item"' + (state.expandAll ? ' open' : '') + '>' +
            '<summary>' + esc(f.label) + '</summary>' +
            '<p>' + esc(c.yibing[f.key] || '—') + '</p>' +
            '</details>';
        });
        html += '</div>' + refHtml(c.ref) + '</section>';

        // 右栏：条件翻转反证逻辑树
        var badgeCls = res.status === 'refuted' ? 'fit' : res.status === 'confirmed' ? 'danger' : 'gold';
        var badgeTxt = res.status === 'refuted' ? '假設已被反證駁倒' : res.status === 'confirmed' ? '假設條件全部成立' : '邊界混雜 · 待再審';
        html += '<section class="yy-card">' +
          '<div class="yy-card-hd"><h2>反證邏輯樹</h2><span class="yy-tag ' + badgeCls + '">' + badgeTxt + '</span></div>' +
          '<div class="lg-claim">' + esc(c.claim) + '</div>' +
          '<p class="yy-muted">' + esc(c.premise) + '</p>' +
          '<div class="lg-cond-list">';
        res.details.forEach(function (d) {
          html += '<button type="button" class="lg-cond ' + (d.stillRefutes ? 'refutes' : 'supports') + '" data-lg-flip="' + esc(d.id) + '">' +
            '<div class="lg-cond-top"><b>' + esc(d.text) + '</b><em>' + (d.stillRefutes ? '反證成立 · 點此翻轉' : '支持原假設 · 點此復原') + '</em></div>' +
            '<p>' + esc(d.note) + '</p>' +
            '</button>';
        });
        html += '</div>' +
          '<div class="lg-verdict ' + res.status + '"><strong style="font-family:var(--font-title);display:block;margin-bottom:4px">推論結果（' + res.refutedCount + '/' + res.total + ' 項實測反駁原假設）</strong>' + esc(res.verdict) + '</div>' +
          '<div style="margin-top:10px"><button type="button" class="yy-pill" data-lg-reset="1" style="font-size:12px">復原原案實測條件</button></div>' +
          '</section></div>';

        container.innerHTML = html;
      }

      function onClick(ev) {
        var el = ev.target.closest('[data-lg-case],[data-lg-flip],[data-lg-reset],[data-lg-foldall]');
        if (!el) return;
        if (el.dataset.lgCase != null) {
          state.caseIdx = +el.dataset.lgCase;
          state.flipped = {};
          render();
        } else if (el.dataset.lgFlip) {
          var id = el.dataset.lgFlip;
          state.flipped[id] = !state.flipped[id];
          render();
        } else if (el.dataset.lgReset) {
          state.flipped = {};
          render();
        } else if (el.dataset.lgFoldall) {
          state.expandAll = !state.expandAll;
          render();
        }
      }

      container.addEventListener('click', onClick);
      render();
      return function unmount() { container.removeEventListener('click', onClick); };
    }
  };

  root.YY_MODS = root.YY_MODS || {};
  root.YY_MODS.logic = LogicMod;
})(this);
