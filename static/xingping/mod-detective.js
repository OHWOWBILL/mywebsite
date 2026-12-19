/* =========================================================
   模块三：残盘破案侦探社（mod-detective.js）
   含 4 关「四盘鉴真」+ 4 关「残盘补字」
   ========================================================= */
(function (root) {
  'use strict';
  var DATA = root.XP_DATA;
  var ENG = root.XP_ENGINE;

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

  function colorGZ(gz) {
    if (!gz || gz.length < 2) return esc(gz);
    var g = gz[0], z = gz[1];
    return '<span class="wx-' + (ENG.GAN_WX[g] || '土') + '">' + esc(g) + '</span>' +
      '<span class="wx-' + (ENG.ZHI_WX[z] || '土') + '">' + esc(z) + '</span>';
  }

  var DetectiveMod = {
    mount: function (container, ctx) {
      var state = {
        idx: 0,
        activeFilters: {},
        eliminated: {},
        picked: null,
        submitted: false,
        fillPick: null
      };

      function resetCase(i) {
        state.idx = i;
        state.activeFilters = {};
        state.eliminated = {};
        state.picked = null;
        state.submitted = false;
        state.fillPick = null;
      }

      function render() {
        var cases = DATA.DETECTIVE_CASES;
        var c = cases[state.idx];
        var doneList = ctx.getDone('detective');

        var html = '<div class="xp-subtabs">';
        cases.forEach(function (item, i) {
          var isDone = doneList.indexOf(item.id) >= 0;
          html += '<button type="button" class="xp-pill' + (i === state.idx ? ' on' : '') + (isDone ? ' done' : '') + '" data-dt-idx="' + i + '">' +
            (item.mode === 'pick' ? '鉴真' : '补字') + ' ' + (i + 1) + '</button>';
        });
        html += '</div>';

        html += '<section class="xp-card">' +
          '<div class="xp-card-hd"><h2>' + esc(c.title) + '</h2>' +
          '<span class="xp-status ' + (c.mode === 'pick' ? 'formed' : 'unchanged') + '">' +
          (c.system === 'bazi' ? '子平' : '七政') + ' · ' + (c.mode === 'pick' ? '四盘鉴真' : '残盘补字') + '</span></div>' +
          '<blockquote class="dt-quote">「' + esc(c.quote) + '」</blockquote>' +
          '<p style="font-size:14.5px;color:var(--fg-2);margin-bottom:12px">' + esc(c.prompt) + '</p>';

        if (c.mode === 'pick') {
          html += '<div class="dt-filters"><span class="xp-muted" style="align-self:center">透视滤镜：</span>';
          c.filters.forEach(function (f) {
            var on = !!state.activeFilters[f.key];
            html += '<button type="button" class="xp-pill' + (on ? ' on' : '') + '" data-dt-filter="' + esc(f.key) + '">' + esc(f.label) + '</button>';
          });
          html += '</div>';

          html += '<div class="dt-opts">';
          c.options.forEach(function (opt) {
            var isElim = !!state.eliminated[opt.id];
            var isSel = state.picked === opt.id;
            var cls = 'dt-opt';
            if (state.submitted) {
              if (opt.id === c.answer) cls += ' correct';
              else if (isSel) cls += ' wrong';
            } else {
              if (isSel) cls += ' selected';
              if (isElim) cls += ' eliminated';
            }
            html += '<div class="' + cls + '" data-dt-opt="' + esc(opt.id) + '" role="button" tabindex="0">';
            html += '<div class="dt-opt-hd"><b>盘 ' + esc(opt.id) + '</b>';
            if (!state.submitted) {
              html += '<button type="button" class="dt-elim-btn" data-dt-elim="' + esc(opt.id) + '">' + (isElim ? '撤销排除' : '标为排除') + '</button>';
            }
            html += '</div>';

            if (opt.pillars) {
              html += '<div class="dt-mini-pillars">' + opt.pillars.map(function (gz) {
                return '<span>' + colorGZ(gz) + '</span>';
              }).join('') + '</div>';
            } else {
              html += '<p style="font-size:13.5px;line-height:1.65;color:var(--fg)">' + esc(opt.starSummary) + '</p>';
            }

            var shownTags = c.filters.filter(function (f) { return state.activeFilters[f.key]; });
            if (shownTags.length) {
              html += '<div class="dt-filter-tags">' + shownTags.map(function (f) {
                return '<span>' + esc(f.label) + '：' + esc(opt.tags[f.key]) + '</span>';
              }).join('') + '</div>';
            }

            if (state.submitted) {
              html += '<p class="dt-opt-why">' + (opt.id === c.answer ? '✓ ' : '✗ ') + esc(opt.whyCorrect || opt.whyWrong) + '</p>';
            }
            html += '</div>';
          });
          html += '</div>';

          html += '<div style="margin-top:14px;display:flex;gap:10px;flex-wrap:wrap">' +
            '<button type="button" class="xp-btn xp-btn-main" data-dt-submit="1"' + (!state.picked || state.submitted ? ' disabled' : '') + '>提交锁定</button>' +
            (state.submitted && state.idx < cases.length - 1 ? '<button type="button" class="xp-btn xp-btn-gold" data-dt-next="1">下一案件 →</button>' : '') +
            '</div>';

          if (state.submitted) {
            var ok = state.picked === c.answer;
            html += '<div class="xp-feedback ' + (ok ? 'ok' : 'bad') + '">' +
              (ok ? '破案成功！你准确剥离了干扰项，锁定符合古籍结构的真盘。' : '判断偏了：正确答案是「盘 ' + esc(c.answer) + '」。对比各盘透视标签可看清差异。') + '</div>';
            html += refHtml(c.ref);
          }
        } else {
          // —— 残盘补字 ——
          var previewLabel = state.fillPick ? (function () {
            for (var i = 0; i < c.choices.length; i++) if (c.choices[i].id === state.fillPick) return c.choices[i].label;
            return '？';
          })() : '？';

          if (c.pillars) {
            html += '<div class="dt-fill-board">' + c.pillars.map(function (gz, i) {
              var miss = i === c.missingIndex;
              return '<div class="dt-fill-slot' + (miss ? ' missing' : '') + '">' + (miss ? esc(previewLabel) : colorGZ(gz)) + '</div>';
            }).join('') + '</div>';
          } else if (c.starSlots) {
            html += '<div class="dt-fill-board" style="grid-template-columns:repeat(3,minmax(0,1fr))">' + c.starSlots.map(function (s, i) {
              var miss = i === c.starSlots.length - 1;
              return '<div class="dt-fill-slot' + (miss ? ' missing' : '') + '"><div class="xp-muted" style="font-size:11px;margin-bottom:4px">' + esc(s.slot) + '</div>' + esc(miss ? previewLabel : s.val) + '</div>';
            }).join('') + '</div>';
          }

          html += '<div class="dt-fill-choices">';
          c.choices.forEach(function (ch) {
            var cls = 'dt-opt';
            if (state.submitted) {
              if (ch.correct) cls += ' correct';
              else if (ch.id === state.fillPick) cls += ' wrong';
            } else if (ch.id === state.fillPick) {
              cls += ' selected';
            }
            html += '<button type="button" class="' + cls + '" data-dt-fill="' + esc(ch.id) + '">' +
              '<div class="dt-opt-hd"><b style="font-size:17px">' + esc(ch.label) + '</b><span class="xp-muted">' + esc(ch.note) + '</span></div>' +
              (state.submitted ? '<p class="dt-opt-why">' + (ch.correct ? '✓ ' : '✗ ') + esc(ch.explain) + '</p>' : '') +
              '</button>';
          });
          html += '</div>';

          html += '<div style="margin-top:14px;display:flex;gap:10px;flex-wrap:wrap">' +
            '<button type="button" class="xp-btn xp-btn-main" data-dt-submit="1"' + (!state.fillPick || state.submitted ? ' disabled' : '') + '>核验补字</button>' +
            (state.submitted && state.idx < cases.length - 1 ? '<button type="button" class="xp-btn xp-btn-gold" data-dt-next="1">下一案件 →</button>' : '') +
            '</div>';

          if (state.submitted) {
            var chosen = null;
            c.choices.forEach(function (ch) { if (ch.id === state.fillPick) chosen = ch; });
            var fok = chosen && chosen.correct;
            html += '<div class="xp-feedback ' + (fok ? 'ok' : 'bad') + '">' +
              (fok ? '还原成功！残盘与古赋条件完全严丝合缝。' : '未能成立古赋条件，请核对上方各候选字的逐条反驳说明。') + '</div>';
            html += refHtml(c.ref);
          }
        }

        html += '</section>';
        container.innerHTML = html;
      }

      function onClick(ev) {
        var elim = ev.target.closest('[data-dt-elim]');
        if (elim) {
          ev.stopPropagation();
          var eid = elim.dataset.dtElim;
          state.eliminated[eid] = !state.eliminated[eid];
          if (state.eliminated[eid] && state.picked === eid) state.picked = null;
          render();
          return;
        }
        var btn = ev.target.closest('[data-dt-idx],[data-dt-filter],[data-dt-opt],[data-dt-fill],[data-dt-submit],[data-dt-next]');
        if (!btn) return;
        if (btn.dataset.dtIdx != null) { resetCase(+btn.dataset.dtIdx); render(); }
        else if (btn.dataset.dtFilter) {
          var fk = btn.dataset.dtFilter;
          state.activeFilters[fk] = !state.activeFilters[fk];
          render();
        } else if (btn.dataset.dtOpt && !state.submitted) {
          state.picked = btn.dataset.dtOpt;
          state.eliminated[state.picked] = false;
          render();
        } else if (btn.dataset.dtFill && !state.submitted) {
          state.fillPick = btn.dataset.dtFill;
          render();
        } else if (btn.dataset.dtSubmit) {
          var c = DATA.DETECTIVE_CASES[state.idx];
          state.submitted = true;
          var ok = false;
          if (c.mode === 'pick') ok = state.picked === c.answer;
          else c.choices.forEach(function (ch) { if (ch.id === state.fillPick && ch.correct) ok = true; });
          if (ok) ctx.markDone('detective', c.id);
          render();
        } else if (btn.dataset.dtNext) {
          if (state.idx < DATA.DETECTIVE_CASES.length - 1) { resetCase(state.idx + 1); render(); }
        }
      }

      container.addEventListener('click', onClick);
      render();
      return function unmount() { container.removeEventListener('click', onClick); };
    }
  };

  root.XP_MODS = root.XP_MODS || {};
  root.XP_MODS.detective = DetectiveMod;
})(this);
