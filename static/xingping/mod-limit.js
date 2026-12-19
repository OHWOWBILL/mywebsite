/* =========================================================
   模块四：行限心电图 & 倒限排雷器（mod-limit.js）
   直观看懂「二十八宿宽度不等 → 行限节奏不等」+ 5 关倒限排雷实战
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

  function renderXiuRing(tl, activeSeg) {
    var cx = 145, cy = 145, rOut = 128, rIn = 84;
    var svg = '<svg class="lm-ring-svg" viewBox="0 0 290 290" role="img" aria-label="二十八宿真实宽度圆环">';
    var aCursor = -Math.PI / 2;
    tl.segments.forEach(function (seg) {
      var sweep = (seg.widthDeg / tl.totalDeg) * Math.PI * 2;
      var a1 = aCursor, a2 = aCursor + sweep;
      var large = sweep > Math.PI ? 1 : 0;
      var x1 = cx + Math.cos(a1) * rOut, y1 = cy + Math.sin(a1) * rOut;
      var x2 = cx + Math.cos(a2) * rOut, y2 = cy + Math.sin(a2) * rOut;
      var x3 = cx + Math.cos(a2) * rIn, y3 = cy + Math.sin(a2) * rIn;
      var x4 = cx + Math.cos(a1) * rIn, y4 = cy + Math.sin(a1) * rIn;
      var isAct = activeSeg && seg.xiuIdx === activeSeg.xiuIdx;
      var col = ENG.WX_COLOR[seg.wx] || '#A994E0';
      var d = 'M ' + x1 + ' ' + y1 + ' A ' + rOut + ' ' + rOut + ' 0 ' + large + ' 1 ' + x2 + ' ' + y2 +
        ' L ' + x3 + ' ' + y3 + ' A ' + rIn + ' ' + rIn + ' 0 ' + large + ' 0 ' + x4 + ' ' + y4 + ' Z';
      svg += '<path d="' + d + '" fill="' + col + '" fill-opacity="' + (isAct ? '0.68' : '0.22') + '" stroke="' + (isAct ? '#D9AE4E' : '#17131F') + '" stroke-width="' + (isAct ? '2' : '1') + '"/>';
      if (seg.widthDeg >= 10) {
        var am = (a1 + a2) / 2;
        var lx = cx + Math.cos(am) * ((rOut + rIn) / 2);
        var ly = cy + Math.sin(am) * ((rOut + rIn) / 2);
        svg += '<text x="' + lx + '" y="' + ly + '" text-anchor="middle" dominant-baseline="central" fill="' + (isAct ? '#17131F' : '#EDEBF2') + '" font-size="10.5" font-weight="600" font-family="Noto Serif SC,serif">' + esc(seg.name) + '</text>';
      }
      aCursor = a2;
    });
    svg += '<circle cx="' + cx + '" cy="' + cy + '" r="' + (rIn - 8) + '" fill="#1A1424" stroke="#30283F"/>';
    if (activeSeg) {
      svg += '<text x="' + cx + '" y="' + (cy - 18) + '" text-anchor="middle" fill="#D9AE4E" font-size="20" font-weight="700" font-family="Noto Serif SC,serif">' + esc(activeSeg.name) + '宿</text>';
      svg += '<text x="' + cx + '" y="' + (cy + 6) + '" text-anchor="middle" fill="#EDEBF2" font-size="12">' + esc(activeSeg.full) + '</text>';
      svg += '<text x="' + cx + '" y="' + (cy + 26) + '" text-anchor="middle" fill="#A39DB0" font-size="11">宽 ' + activeSeg.widthDeg.toFixed(1) + '° · 约 ' + activeSeg.spanYears.toFixed(1) + ' 年</text>';
    }
    svg += '</svg>';
    return svg;
  }

  function renderEcgSvg(tl, age, scenarios, activeMineIdx, doneList) {
    var W = 680, H = 175, padL = 26, padR = 16;
    var spanW = W - padL - padR;
    var xOfAge = function (a) { return padL + (a / 80) * spanW; };

    var svg = '<svg class="lm-ecg-svg" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="0至80岁行限心电图">';
    // 底格
    for (var yr = 0; yr <= 80; yr += 10) {
      var gx = xOfAge(yr);
      svg += '<line x1="' + gx + '" y1="22" x2="' + gx + '" y2="144" stroke="#282038" stroke-dasharray="3 3"/>';
      svg += '<text x="' + gx + '" y="162" text-anchor="middle" fill="#9089A0" font-size="10.5">' + yr + '岁</text>';
    }
    // 宿宽彩带
    tl.segments.forEach(function (seg) {
      var sx = xOfAge(seg.startAge), sw = Math.max(1, xOfAge(seg.endAge) - sx);
      var col = ENG.WX_COLOR[seg.wx] || '#A994E0';
      var isAct = age >= seg.startAge && age <= seg.endAge;
      svg += '<rect x="' + sx + '" y="122" width="' + sw + '" height="16" fill="' + col + '" fill-opacity="' + (isAct ? '.75' : '.25') + '" stroke="#130F1A" stroke-width="0.6"/>';
      if (sw >= 22) {
        svg += '<text x="' + (sx + sw / 2) + '" y="133.5" text-anchor="middle" fill="' + (isAct ? '#130F1A' : '#EDEBF2') + '" font-size="9.5" font-family="Noto Serif SC,serif">' + esc(seg.name) + '</text>';
      }
    });

    // 心电波形（平缓推进 + 5 处倒限高压峰）
    var pts = [];
    for (var a = 0; a <= 80; a += 1) {
      var y = 84 + Math.sin(a * 0.45) * 6;
      scenarios.forEach(function (sc) {
        var dist = Math.abs(a - sc.age);
        if (dist <= 2) {
          y -= (dist === 0 ? 48 : dist === 1 ? 24 : 8);
        }
      });
      pts.push(xOfAge(a).toFixed(1) + ',' + y.toFixed(1));
    }
    svg += '<polyline points="' + pts.join(' ') + '" fill="none" stroke="#8DBF97" stroke-width="2" stroke-linejoin="round"/>';

    // 5 处倒限排雷节点
    scenarios.forEach(function (sc, i) {
      var mx = xOfAge(sc.age);
      var isDone = doneList.indexOf(sc.id) >= 0;
      var isSel = i === activeMineIdx;
      var col = isDone ? '#8DBF97' : '#E07A62';
      svg += '<g style="cursor:pointer" data-lm-mine="' + i + '">';
      svg += '<circle cx="' + mx + '" cy="36" r="' + (isSel ? 12 : 9) + '" fill="' + (isDone ? 'rgba(141,191,151,.25)' : 'rgba(224,122,98,.25)') + '" stroke="' + (isSel ? '#D9AE4E' : col) + '" stroke-width="' + (isSel ? 2.2 : 1.4) + '"/>';
      svg += '<text x="' + mx + '" y="36" text-anchor="middle" dominant-baseline="central" fill="#EDEBF2" font-size="10" font-weight="700">' + (isDone ? '✓' : (i + 1)) + '</text>';
      svg += '</g>';
    });

    // 年龄游标线
    var cx = xOfAge(age);
    svg += '<line x1="' + cx + '" y1="16" x2="' + cx + '" y2="145" stroke="#D9AE4E" stroke-width="2"/>';
    svg += '<polygon points="' + (cx - 5) + ',14 ' + (cx + 5) + ',14 ' + cx + ',22" fill="#D9AE4E"/>';
    svg += '</svg>';
    return svg;
  }

  var LimitMod = {
    mount: function (container, ctx) {
      var tl = ENG.computeXiuTimeline(Date.UTC(2000, 0, 1, 12), 21); // 自井宿附近展开对比极明显
      var state = {
        age: 34,
        mineIdx: 0,
        selHazard: null,
        selRescue: null,
        submitted: false
      };

      function segAtAge(age) {
        for (var i = 0; i < tl.segments.length; i++) {
          var s = tl.segments[i];
          if (age >= s.startAge && age <= s.endAge) return s;
        }
        return tl.segments[tl.segments.length - 1];
      }

      function render() {
        var seg = segAtAge(state.age);
        var sc = DATA.LIMIT_SCENARIOS[state.mineIdx];
        var doneList = ctx.getDone('limit');
        var evalRes = state.submitted ? ENG.evalLimitMine(sc, state.selHazard, state.selRescue) : null;

        var html = '<section class="xp-card" style="margin-bottom:16px">' +
          '<div class="xp-card-hd"><h2>二十八宿真实宽度 ↔ 0–80 岁行限心电图</h2><span class="xp-muted">拖动年龄看为何不按宫平分</span></div>' +
          '<div class="lm-top-grid">' +
          '<div id="lmRingWrap">' + renderXiuRing(tl, seg) + '</div>' +
          '<div>' +
          '<div class="lm-ecg-wrap" id="lmEcgWrap">' + renderEcgSvg(tl, state.age, DATA.LIMIT_SCENARIOS, state.mineIdx, doneList) + '</div>' +
          '<div class="lm-age-readout">当前年龄：<strong id="lmAgeNum">' + state.age + '</strong> 岁 · 所行：<b style="color:var(--jin)" id="lmSegText">' + esc(seg.full) + '</b>（宿宽 <span id="lmSegDeg">' + seg.widthDeg.toFixed(1) + '°</span>，占约 <span id="lmSegSpan">' + seg.spanYears.toFixed(1) + '</span> 年）</div>' +
          '<input type="range" id="lmAgeRange" min="0" max="80" step="1" value="' + state.age + '" style="width:100%;accent-color:var(--jin)">' +
          '<p class="xp-muted" style="margin-top:6px">井宿极宽（约 33°）走得漫长，觜宿极窄（约 1°）一晃而过。点击心电图上方 1–5 号红点即可排雷。</p>' +
          '</div></div></section>';

        // 排雷面板
        html += '<section class="xp-card">' +
          '<div class="xp-card-hd"><h3>倒限排雷实战 · ' + esc(sc.title) + '</h3><span class="xp-status formed">' + esc(sc.system) + ' · ' + sc.age + ' 岁高压峰</span></div>' +
          '<div class="lm-mine-btns">';
        DATA.LIMIT_SCENARIOS.forEach(function (item, i) {
          html += '<button type="button" class="xp-pill' + (i === state.mineIdx ? ' on' : '') + (doneList.indexOf(item.id) >= 0 ? ' done' : '') + '" data-lm-mine="' + i + '">' + (i + 1) + ' · ' + esc(item.xiu) + '</button>';
        });
        html += '</div>';

        html += '<div class="ct-scenario" style="margin-bottom:12px"><strong style="color:var(--jin)">' + esc(sc.palace + ' / ' + sc.xiu) + '：</strong>' + esc(sc.setup) + '</div>';

        html += '<div class="lm-q-group"><h4>第一步 · ' + esc(sc.question1) + '</h4><div class="lm-opts">';
        sc.hazards.forEach(function (h) {
          var cls = 'lm-opt';
          if (state.submitted) {
            if (h.id === sc.correctHazard) cls += ' ok';
            else if (h.id === state.selHazard) cls += ' bad';
          } else if (h.id === state.selHazard) cls += ' on';
          html += '<button type="button" class="' + cls + '" data-lm-h="' + esc(h.id) + '">' + esc(h.label) + '</button>';
        });
        html += '</div></div>';

        html += '<div class="lm-q-group"><h4>第二步 · ' + esc(sc.question2) + '</h4><div class="lm-opts">';
        sc.rescues.forEach(function (r) {
          var cls = 'lm-opt';
          if (state.submitted) {
            if (r.id === sc.correctRescue) cls += ' ok';
            else if (r.id === state.selRescue) cls += ' bad';
          } else if (r.id === state.selRescue) cls += ' on';
          html += '<button type="button" class="' + cls + '" data-lm-r="' + esc(r.id) + '">' + esc(r.label) + '</button>';
        });
        html += '</div></div>';

        html += '<div style="display:flex;gap:10px;flex-wrap:wrap">' +
          '<button type="button" class="xp-btn xp-btn-main" data-lm-submit="1"' + (!state.selHazard || !state.selRescue || state.submitted ? ' disabled' : '') + '>提交排雷</button>' +
          (state.submitted && state.mineIdx < DATA.LIMIT_SCENARIOS.length - 1 ? '<button type="button" class="xp-btn xp-btn-gold" data-lm-next="1">下一高压峰 →</button>' : '') +
          '</div>';

        if (evalRes) {
          html += '<div class="xp-feedback ' + (evalRes.allOk ? 'ok' : 'bad') + '">' +
            (evalRes.allOk ? '排雷成功！' : '部分有误（病因' + (evalRes.hazardOk ? '✓' : '✗') + ' / 救应' + (evalRes.rescueOk ? '✓' : '✗') + '）。') +
            esc(evalRes.explain) + '</div>';
          html += refHtml(evalRes.ref);
        }

        html += '</section>';
        container.innerHTML = html;
      }

      function onClick(ev) {
        var el = ev.target.closest('[data-lm-mine],[data-lm-h],[data-lm-r],[data-lm-submit],[data-lm-next]');
        if (!el) return;
        if (el.dataset.lmMine != null) {
          state.mineIdx = +el.dataset.lmMine;
          state.age = DATA.LIMIT_SCENARIOS[state.mineIdx].age;
          state.selHazard = null; state.selRescue = null; state.submitted = false;
          render();
        } else if (el.dataset.lmH && !state.submitted) {
          state.selHazard = el.dataset.lmH; render();
        } else if (el.dataset.lmR && !state.submitted) {
          state.selRescue = el.dataset.lmR; render();
        } else if (el.dataset.lmSubmit) {
          state.submitted = true;
          var sc = DATA.LIMIT_SCENARIOS[state.mineIdx];
          if (ENG.evalLimitMine(sc, state.selHazard, state.selRescue).allOk) ctx.markDone('limit', sc.id);
          render();
        } else if (el.dataset.lmNext) {
          if (state.mineIdx < DATA.LIMIT_SCENARIOS.length - 1) {
            state.mineIdx++;
            state.age = DATA.LIMIT_SCENARIOS[state.mineIdx].age;
            state.selHazard = null; state.selRescue = null; state.submitted = false;
            render();
          }
        }
      }

      function onInput(ev) {
        if (ev.target.id === 'lmAgeRange') {
          state.age = parseInt(ev.target.value, 10) || 0;
          var seg = segAtAge(state.age);
          var doneList = ctx.getDone('limit');
          var ring = container.querySelector('#lmRingWrap');
          var ecg = container.querySelector('#lmEcgWrap');
          if (ring) ring.innerHTML = renderXiuRing(tl, seg);
          if (ecg) ecg.innerHTML = renderEcgSvg(tl, state.age, DATA.LIMIT_SCENARIOS, state.mineIdx, doneList);
          var num = container.querySelector('#lmAgeNum'); if (num) num.textContent = state.age;
          var st = container.querySelector('#lmSegText'); if (st) st.textContent = seg.full;
          var sd = container.querySelector('#lmSegDeg'); if (sd) sd.textContent = seg.widthDeg.toFixed(1) + '°';
          var ss = container.querySelector('#lmSegSpan'); if (ss) ss.textContent = seg.spanYears.toFixed(1);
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

  root.XP_MODS = root.XP_MODS || {};
  root.XP_MODS.limit = LimitMod;
})(this);
