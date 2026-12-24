/* =========================================================
   仪器二：平行病程分岔图（mod-timeline.js）
   无闯关、无计分，拖动时间游标同步对比「前医线 / 跳步线 / 喻氏纠偏线」
   ========================================================= */
(function (root) {
  'use strict';
  var DATA = root.YY_DATA;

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

  function renderBranchSvg(c, stageIdx) {
    var W = 680, H = 186;
    var xs = [70, 250, 430, 610];
    var trackCount = c.tracks.length;
    var yOf = function (tIdx, sIdx) {
      if (sIdx === 0) return 92; // 共同起点分岔
      if (trackCount === 2) return tIdx === 0 ? 140 : 44;
      if (tIdx === 0) return 146; // 前医灰线（下行）
      if (tIdx === 1) return 96;  // 跳步虚线（中滞）
      return 42;                  // 喻氏金线（上行转机）
    };

    var svg = '<svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="平行病程分岔图">';
    // 竖向阶段网格线
    c.stages.forEach(function (st, i) {
      var act = i === stageIdx;
      svg += '<line x1="' + xs[i] + '" y1="18" x2="' + xs[i] + '" y2="162" stroke="' + (act ? '#D9AE4E' : '#2A2238') + '" stroke-width="' + (act ? '1.8' : '1') + '" stroke-dasharray="' + (act ? '' : '3 4') + '"/>';
      svg += '<text x="' + xs[i] + '" y="176" text-anchor="middle" fill="' + (act ? '#D9AE4E' : '#9089A0') + '" font-size="10.5" font-family="Noto Serif SC,serif">' + esc(st) + '</text>';
    });

    // 各条轨道连线与节点
    c.tracks.forEach(function (tr, tIdx) {
      var col = tr.tone === 'gold' ? '#D9AE4E' : tr.tone === 'warn' ? '#A994E0' : '#7B738D';
      var dash = tr.tone === 'warn' ? '6 4' : '';
      var d = '';
      for (var i = 0; i < xs.length; i++) {
        var px = xs[i], py = yOf(tIdx, i);
        if (i === 0) d += 'M ' + px + ' ' + py;
        else {
          var prevX = xs[i - 1], prevY = yOf(tIdx, i - 1);
          var cx = (prevX + px) / 2;
          d += ' C ' + cx + ' ' + prevY + ', ' + cx + ' ' + py + ', ' + px + ' ' + py;
        }
      }
      svg += '<path d="' + d + '" fill="none" stroke="' + col + '" stroke-width="' + (tr.tone === 'gold' ? '2.8' : '1.8') + '" stroke-dasharray="' + dash + '" opacity="' + (tr.tone === 'muted' ? '.7' : '.95') + '"/>';

      xs.forEach(function (px, i) {
        var py = yOf(tIdx, i);
        var act = i === stageIdx;
        svg += '<g style="cursor:pointer" data-tl-stage="' + i + '">';
        svg += '<circle cx="' + px + '" cy="' + py + '" r="' + (act ? 8.5 : 5.5) + '" fill="' + (act ? col : '#1E1828') + '" stroke="' + col + '" stroke-width="2"/>';
        if (i === 3 || (i > 0 && act)) {
          svg += '<text x="' + px + '" y="' + (py - 12) + '" text-anchor="middle" fill="' + (act ? '#EDEBF2' : col) + '" font-size="10" font-family="Noto Serif SC,serif">' + esc(tr.nodes[i].title) + '</text>';
        }
        svg += '</g>';
      });
    });

    svg += '</svg>';
    return svg;
  }

  var TimelineMod = {
    mount: function (container, ctx) {
      var initIdx = 0;
      if (ctx.caseId) {
        DATA.TIMELINE_CASES.forEach(function (c, i) { if (c.id === ctx.caseId) initIdx = i; });
      }
      var state = { caseIdx: initIdx, stageIdx: 1 };

      function render() {
        var c = DATA.TIMELINE_CASES[state.caseIdx];
        var html = '<div class="yy-subtabs">';
        DATA.TIMELINE_CASES.forEach(function (item, i) {
          html += '<button type="button" class="yy-pill' + (i === state.caseIdx ? ' on' : '') + '" data-tl-case="' + i + '">' + esc(item.title) + '</button>';
        });
        html += '</div>';

        html += '<section class="yy-card">' +
          '<div class="yy-card-hd"><h2>' + esc(c.title) + '</h2><span class="yy-muted">' + esc(c.subtitle) + '</span></div>' +
          '<div class="tl-svg-wrap" id="tlSvgWrap">' + renderBranchSvg(c, state.stageIdx) + '</div>' +
          '<div class="tl-scrubber">' +
          '<span>時間游標</span>' +
          '<input type="range" id="tlRange" min="0" max="3" step="1" value="' + state.stageIdx + '">' +
          '<b id="tlStageText">' + esc(c.stages[state.stageIdx]) + '</b>' +
          '</div>';

        html += '<div id="tlCards" class="' + (c.tracks.length === 3 ? 'yy-grid-3' : 'yy-grid-eq') + '">' + renderTrackCards(c, state.stageIdx) + '</div>';

        if (c.refs && c.refs.length) {
          c.refs.forEach(function (r) { html += refHtml(r); });
        }
        if (c.postLinks && c.postLinks.length) {
          html += '<div class="tl-links">' + c.postLinks.map(function (pl) {
            return '<a class="tl-post-chip" href="' + esc(pl.href) + '">' + esc(pl.title) + ' →</a>';
          }).join('') + '</div>';
        }
        html += '</section>';
        container.innerHTML = html;
      }

      function renderTrackCards(c, sIdx) {
        return c.tracks.map(function (tr) {
          var n = tr.nodes[sIdx];
          return '<article class="tl-track-card ' + tr.tone + '">' +
            '<div class="tl-track-hd"><h3>' + esc(tr.name) + '</h3></div>' +
            '<div class="tl-track-node">' + esc(n.title) + '</div>' +
            '<div class="tl-kv"><b>脈象</b>' + esc(n.pulse) + '</div>' +
            '<div class="tl-kv"><b>外症</b>' + esc(n.sign) + '</div>' +
            '<div class="tl-kv"><b>病位</b>' + esc(n.pos) + '</div>' +
            '<div class="tl-kv" style="margin-top:auto;padding-top:6px;border-top:1px dashed var(--rule)">' + esc(n.note) + '</div>' +
            '</article>';
        }).join('');
      }

      function onClick(ev) {
        var el = ev.target.closest('[data-tl-case],[data-tl-stage]');
        if (!el) return;
        if (el.dataset.tlCase != null) {
          state.caseIdx = +el.dataset.tlCase;
          state.stageIdx = 1;
          render();
        } else if (el.dataset.tlStage != null) {
          state.stageIdx = +el.dataset.tlStage;
          var c = DATA.TIMELINE_CASES[state.caseIdx];
          container.querySelector('#tlRange').value = state.stageIdx;
          container.querySelector('#tlSvgWrap').innerHTML = renderBranchSvg(c, state.stageIdx);
          container.querySelector('#tlStageText').textContent = c.stages[state.stageIdx];
          container.querySelector('#tlCards').innerHTML = renderTrackCards(c, state.stageIdx);
        }
      }

      function onInput(ev) {
        if (ev.target.id === 'tlRange') {
          state.stageIdx = parseInt(ev.target.value, 10) || 0;
          var c = DATA.TIMELINE_CASES[state.caseIdx];
          container.querySelector('#tlSvgWrap').innerHTML = renderBranchSvg(c, state.stageIdx);
          container.querySelector('#tlStageText').textContent = c.stages[state.stageIdx];
          container.querySelector('#tlCards').innerHTML = renderTrackCards(c, state.stageIdx);
        }
      }

      container.addEventListener('click', onClick);
      container.addEventListener('input', onInput);
      render();
      return function unmount() {
        container.removeEventListener('click', onClick);
        container.removeEventListener('input', onInput);
      };
    }
  };

  root.YY_MODS = root.YY_MODS || {};
  root.YY_MODS.timeline = TimelineMod;
})(this);
