/* =========================================================
   仪器五：全书微象与理法横切对照台（mod-cross.js）
   ========================================================= */
(function (root) {
  'use strict';
  var DATA = root.YY_DATA;

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  }

  var CrossMod = {
    mount: function (container) {
      var state = {
        mode: 'signs', // signs | principles
        idx: 0
      };

      function render() {
        var list = state.mode === 'signs' ? DATA.CROSS_SIGNS : DATA.CROSS_PRINCIPLES;
        if (state.idx >= list.length) state.idx = 0;
        var cur = list[state.idx];

        var html = '<div class="yy-subtabs">' +
          '<button type="button" class="yy-pill' + (state.mode === 'signs' ? ' on' : '') + '" data-cr-mode="signs">四診微象 · 同症異治</button>' +
          '<button type="button" class="yy-pill' + (state.mode === 'principles' ? ' on' : '') + '" data-cr-mode="principles">喻氏心法 · 跨案切片</button>' +
          '</div>';

        html += '<div class="yy-subtabs">';
        list.forEach(function (item, i) {
          html += '<button type="button" class="yy-pill' + (i === state.idx ? ' on' : '') + '" data-cr-idx="' + i + '">' + esc(item.label) + '</button>';
        });
        html += '</div>';

        html += '<div class="cr-summary"><strong style="color:var(--jin)">' + esc(cur.label) + '：</strong>' + esc(cur.summary) + '</div>';

        html += '<div class="' + (cur.cases.length === 2 ? 'yy-grid-eq' : 'yy-grid-3') + '">';
        cur.cases.forEach(function (c) {
          html += '<article class="cr-card">' +
            '<h3>' + esc(c.caseTitle) + '</h3>' +
            '<div class="cr-row"><b>表象／現象</b>' + esc(c.surface) + '</div>' +
            '<div class="cr-row"><b>病機分水嶺</b>' + esc(c.pivot) + '</div>' +
            '<div class="cr-row"><b>治法落點</b>' + esc(c.action) + '</div>' +
            '<div class="cr-foot"><a href="/guji/yu-yi-cao/' + esc(c.ref.slug) + '/#' + esc(c.ref.id) + '" target="_blank" rel="noopener">展卷原文（' + esc(c.ref.id) + '）→</a></div>' +
            '</article>';
        });
        html += '</div>';

        if (cur.extraLink) {
          html += '<div class="tl-links" style="margin-top:16px"><a class="tl-post-chip" href="' + esc(cur.extraLink.href) + '">' + esc(cur.extraLink.title) + ' →</a></div>';
        }

        container.innerHTML = html;
      }

      function onClick(ev) {
        var el = ev.target.closest('[data-cr-mode],[data-cr-idx]');
        if (!el) return;
        if (el.dataset.crMode) {
          state.mode = el.dataset.crMode;
          state.idx = 0;
          render();
        } else if (el.dataset.crIdx != null) {
          state.idx = +el.dataset.crIdx;
          render();
        }
      }

      container.addEventListener('click', onClick);
      render();
      return function unmount() { container.removeEventListener('click', onClick); };
    }
  };

  root.YY_MODS = root.YY_MODS || {};
  root.YY_MODS.cross = CrossMod;
})(this);
