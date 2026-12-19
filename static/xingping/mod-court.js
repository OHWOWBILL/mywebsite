/* =========================================================
   模块五：诸家公堂 · 理法冲突判案台（mod-court.js）
   只收录纯理法/断法分歧，剔除排盘起例类分歧
   ========================================================= */
(function (root) {
  'use strict';
  var DATA = root.XP_DATA;

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  }

  function refHtml(ref) {
    if (!ref) return '';
    return '<div class="xp-ref-box">' +
      '<q>「' + esc(ref.quote) + '」</q>' +
      '<div class="xp-ref-meta"><span>《星平会海》· ' + esc(ref.title) + '（' + esc(ref.id) + '）</span>' +
      '<a href="/guji/xing-ping-hui-hai/' + esc(ref.slug) + '/#' + esc(ref.id) + '" target="_blank" rel="noopener">直达原文 →</a></div>' +
      '</div>';
  }

  var CourtMod = {
    mount: function (container, ctx) {
      var state = {
        idx: 0,
        bets: {} // caseId -> 'A' | 'B'
      };

      function render() {
        var cases = DATA.COURT_CASES;
        var c = cases[state.idx];
        var bet = state.bets[c.id] || null;
        var doneList = ctx.getDone('court');

        var html = '<div class="xp-subtabs">';
        cases.forEach(function (item, i) {
          html += '<button type="button" class="xp-pill' + (i === state.idx ? ' on' : '') + (doneList.indexOf(item.id) >= 0 ? ' done' : '') + '" data-ct-idx="' + i + '">案 ' + (i + 1) + ' · ' + esc(item.badge) + '</button>';
        });
        html += '</div>';

        html += '<section class="xp-card">' +
          '<div class="xp-card-hd"><h2>' + esc(c.title) + '</h2><span class="xp-status ' + (bet ? 'rescued' : 'formed') + '">' + (bet ? '已下注 · 推理链已解锁' : '请先站队开庭') + '</span></div>' +
          '<div class="ct-scenario">' + esc(c.scenario) + '</div>' +
          '<div class="xp-grid-equal">';

        ['A', 'B'].forEach(function (sideKey) {
          var s = sideKey === 'A' ? c.sideA : c.sideB;
          var isPicked = bet === sideKey;
          html += '<div class="xp-card ct-side' + (isPicked ? ' picked' : '') + '" style="background:var(--bg-3)">' +
            '<div class="xp-card-hd"><h3>' + (sideKey === 'A' ? '甲方' : '乙方') + ' · ' + esc(s.name) + '</h3>' +
            '<button type="button" class="xp-btn' + (isPicked ? ' xp-btn-gold' : '') + '" data-ct-bet="' + sideKey + '">' + (isPicked ? '已站此方 ✓' : '我先站' + (sideKey === 'A' ? '甲' : '乙') + '方') + '</button></div>' +
            '<p style="font-size:13.5px;color:var(--fg-2)">' + esc(s.stance) + '</p>' +
            refHtml(s.ref);

          if (bet) {
            html += '<ul class="ct-steps">' + s.steps.map(function (st) { return '<li>' + esc(st) + '</li>'; }).join('') + '</ul>';
          } else {
            html += '<div class="ct-locked">先点击上方按钮下注站队，即可展开本派的「前提 → 证据 → 边界」推理链。</div>';
          }
          html += '</div>';
        });

        html += '</div>';

        if (bet) {
          var verdictText = esc(c.verdict).replace(/\*\*([^*]+)\*\*/g, '<strong style="color:var(--jin)">$1</strong>');
          html += '<div class="ct-verdict"><h3>合议判词 · 破局关键</h3><p>' + verdictText + '</p>';
          if (state.idx < cases.length - 1) {
            html += '<div style="margin-top:12px"><button type="button" class="xp-btn xp-btn-main" data-ct-next="1">审理下一案 →</button></div>';
          }
          html += '</div>';
        }

        html += '</section>';
        container.innerHTML = html;
      }

      function onClick(ev) {
        var btn = ev.target.closest('[data-ct-idx],[data-ct-bet],[data-ct-next]');
        if (!btn) return;
        if (btn.dataset.ctIdx != null) { state.idx = +btn.dataset.ctIdx; render(); }
        else if (btn.dataset.ctBet) {
          var c = DATA.COURT_CASES[state.idx];
          state.bets[c.id] = btn.dataset.ctBet;
          ctx.markDone('court', c.id);
          render();
        } else if (btn.dataset.ctNext) {
          if (state.idx < DATA.COURT_CASES.length - 1) { state.idx++; render(); }
        }
      }

      container.addEventListener('click', onClick);
      render();
      return function unmount() { container.removeEventListener('click', onClick); };
    }
  };

  root.XP_MODS = root.XP_MODS || {};
  root.XP_MODS.court = CourtMod;
})(this);
