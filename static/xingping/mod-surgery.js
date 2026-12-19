/* =========================================================
   模块一：破格与救应 · 外科手术台 & 星命阵法台（mod-surgery.js）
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

  function wxOfGan(g) { return ENG.GAN_WX[g] || '土'; }
  function wxOfZhi(z) { return ENG.ZHI_WX[z] || '土'; }

  function renderForceSvg(caseDef, state, evalRes) {
    var dm = caseDef.dayMaster;
    var core = caseDef.pillars[caseDef.corePos];
    var findC = function (id) {
      for (var i = 0; i < caseDef.candidates.length; i++) if (caseDef.candidates[i].id === id) return caseDef.candidates[i];
      return null;
    };
    var bCand = findC(state.breakId);
    var rCand = findC(state.rescueId);
    var dmColor = ENG.WX_COLOR[wxOfGan(dm)] || '#A994E0';
    var coreColor = ENG.WX_COLOR[wxOfGan(core.gan)] || '#D9AE4E';
    var broken = evalRes.status === 'broken';
    var rescued = evalRes.status === 'rescued';

    var out = '<svg viewBox="0 0 520 190" role="img" aria-label="五行力场连线图">';
    out += '<defs>' +
      '<marker id="sgArrGold" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,1 L9,5 L0,9 z" fill="#D9AE4E"/></marker>' +
      '<marker id="sgArrBad" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,1 L9,5 L0,9 z" fill="#E07A62"/></marker>' +
      '<marker id="sgArrGood" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,1 L9,5 L0,9 z" fill="#8DBF97"/></marker>' +
      '</defs>';

    // 基础线：提纲 -> 日主
    var baseDash = broken ? '5 4' : '';
    var baseCol = broken ? '#6E5F7A' : '#D9AE4E';
    out += '<line x1="170" y1="96" x2="338" y2="96" stroke="' + baseCol + '" stroke-width="2.5" stroke-dasharray="' + baseDash + '" marker-end="url(#sgArrGold)" opacity="' + (broken ? '.55' : '.95') + '"/>';
    out += '<text x="254" y="84" text-anchor="middle" fill="' + baseCol + '" font-size="12" font-family="Noto Serif SC,serif">' + (rescued ? '复清护局' : broken ? '提纲受损' : '提纲立格') + '</text>';

    // 破局节点
    if (bCand) {
      var bCol = caseDef.breakIds.indexOf(bCand.id) >= 0 ? '#E07A62' : '#A994E0';
      out += '<line x1="140" y1="42" x2="140" y2="66" stroke="' + bCol + '" stroke-width="2.5" marker-end="url(#' + (caseDef.breakIds.indexOf(bCand.id) >= 0 ? 'sgArrBad' : 'sgArrGold') + ')"/>';
      out += '<rect x="86" y="10" width="108" height="32" rx="16" fill="rgba(224,122,98,.16)" stroke="' + bCol + '" stroke-width="1.5"/>';
      out += '<text x="140" y="31" text-anchor="middle" fill="#EDEBF2" font-size="13" font-family="Noto Serif SC,serif">' + esc(bCand.label + '·' + bCand.tag) + '</text>';
    } else {
      out += '<rect x="86" y="10" width="108" height="32" rx="16" fill="none" stroke="#3E3452" stroke-dasharray="4 3"/>';
      out += '<text x="140" y="30" text-anchor="middle" fill="#9089A0" font-size="11.5">待投破局之字</text>';
    }

    // 救应节点
    if (rCand) {
      var rCol = rescued ? '#8DBF97' : '#E07A62';
      out += '<path d="M 380 42 Q 300 8 202 24" fill="none" stroke="' + rCol + '" stroke-width="2.5" marker-end="url(#' + (rescued ? 'sgArrGood' : 'sgArrBad') + ')"/>';
      out += '<rect x="326" y="10" width="108" height="32" rx="16" fill="' + (rescued ? 'rgba(141,191,151,.18)' : 'rgba(224,122,98,.14)') + '" stroke="' + rCol + '" stroke-width="1.5"/>';
      out += '<text x="380" y="31" text-anchor="middle" fill="#EDEBF2" font-size="13" font-family="Noto Serif SC,serif">' + esc(rCand.label + '·' + rCand.tag) + '</text>';
      if (rescued) {
        out += '<text x="268" y="18" text-anchor="middle" fill="#8DBF97" font-size="11.5">制伏 / 通关救应</text>';
      }
    } else if (state.breakId && caseDef.breakIds.indexOf(state.breakId) >= 0) {
      out += '<rect x="326" y="10" width="108" height="32" rx="16" fill="none" stroke="#8DBF97" stroke-dasharray="4 3"/>';
      out += '<text x="380" y="30" text-anchor="middle" fill="#8DBF97" font-size="11.5">待投救应之字</text>';
    }

    // 提纲核心球
    out += '<circle cx="140" cy="108" r="36" fill="#241D31" stroke="' + coreColor + '" stroke-width="' + (broken ? '1.5' : '2.5') + '"/>';
    out += '<text x="140" y="105" text-anchor="middle" fill="' + coreColor + '" font-size="19" font-weight="700" font-family="Noto Serif SC,serif">' + esc(core.gan + core.zhi) + '</text>';
    out += '<text x="140" y="124" text-anchor="middle" fill="#CFCAD9" font-size="11">' + esc(core.role) + '</text>';

    // 日主球
    out += '<circle cx="380" cy="108" r="36" fill="#241D31" stroke="' + dmColor + '" stroke-width="2.5"/>';
    out += '<text x="380" y="105" text-anchor="middle" fill="' + dmColor + '" font-size="19" font-weight="700" font-family="Noto Serif SC,serif">' + esc(dm) + '日</text>';
    out += '<text x="380" y="124" text-anchor="middle" fill="#CFCAD9" font-size="11">我身立极</text>';

    // 底部结论带
    var pillBg = rescued ? 'rgba(141,191,151,.15)' : broken ? 'rgba(224,122,98,.16)' : 'rgba(122,91,192,.15)';
    var pillFg = rescued ? '#8DBF97' : broken ? '#E07A62' : '#D9AE4E';
    out += '<rect x="110" y="156" width="300" height="24" rx="12" fill="' + pillBg + '"/>';
    out += '<text x="260" y="172" text-anchor="middle" fill="' + pillFg + '" font-size="12" font-family="Noto Serif SC,serif">' + esc(evalRes.label) + '（稳度 ' + evalRes.score + '）</text>';

    out += '</svg>';
    return out;
  }

  function renderStarWheel(task, placements, selectedStarId, evalRes) {
    var cx = 220, cy = 220, rOut = 188, rIn = 118, rMid = 153;
    var palaces = DATA.STAR_PALACES;
    var ming = task.mingZhi;
    var left = (ming + 11) % 12, right = (ming + 1) % 12;
    var tri1 = (ming + 4) % 12, tri2 = (ming + 8) % 12;
    var opp = (ming + 6) % 12;

    var posOf = function (zhi, r) {
      var ang = ((zhi - 6) * 30 - 90) * Math.PI / 180;
      return { x: cx + Math.cos(ang) * r, y: cy + Math.sin(ang) * r };
    };

    var svg = '<svg class="st-wheel-svg" viewBox="0 0 440 440" role="img" aria-label="十二宫虚实夹拱沙盘">';
    palaces.forEach(function (p) {
      var a1 = ((p.zhi - 6) * 30 - 105) * Math.PI / 180;
      var a2 = ((p.zhi - 6) * 30 - 75) * Math.PI / 180;
      var x1 = cx + Math.cos(a1) * rOut, y1 = cy + Math.sin(a1) * rOut;
      var x2 = cx + Math.cos(a2) * rOut, y2 = cy + Math.sin(a2) * rOut;
      var x3 = cx + Math.cos(a2) * rIn, y3 = cy + Math.sin(a2) * rIn;
      var x4 = cx + Math.cos(a1) * rIn, y4 = cy + Math.sin(a1) * rIn;

      var isMing = p.zhi === ming;
      var isTri = p.zhi === tri1 || p.zhi === tri2;
      var isClamp = p.zhi === left || p.zhi === right;
      var fill = isMing ? 'rgba(217,174,78,.18)'
        : isTri ? 'rgba(141,191,151,.10)'
        : isClamp ? 'rgba(169,148,224,.10)'
        : p.strong ? '#1F192B' : '#15111D';
      var stroke = isMing ? '#D9AE4E' : '#3A304D';

      var d = 'M ' + x1 + ' ' + y1 + ' A ' + rOut + ' ' + rOut + ' 0 0 1 ' + x2 + ' ' + y2 +
        ' L ' + x3 + ' ' + y3 + ' A ' + rIn + ' ' + rIn + ' 0 0 0 ' + x4 + ' ' + y4 + ' Z';
      svg += '<g class="st-palace-hit" data-st-zhi="' + p.zhi + '">';
      svg += '<path d="' + d + '" fill="' + fill + '" stroke="' + stroke + '" stroke-width="' + (isMing ? 2 : 1) + '"/>';

      var lp = posOf(p.zhi, rMid);
      var roleTag = isMing ? '命' : (p.zhi === left || p.zhi === right) ? '夹' : isTri ? '拱' : p.zhi === opp ? '冲' : '';
      svg += '<text x="' + lp.x + '" y="' + (lp.y - 8) + '" text-anchor="middle" dominant-baseline="central" fill="' + (isMing ? '#D9AE4E' : p.strong ? '#EDEBF2' : '#8C84A0') + '" font-size="13.5" font-family="Noto Serif SC,serif" font-weight="600">' + esc(p.name) + (roleTag ? '·' + roleTag : '') + '</text>';
      svg += '<text x="' + lp.x + '" y="' + (lp.y + 9) + '" text-anchor="middle" dominant-baseline="central" fill="#9089A0" font-size="10.5">' + esc(p.house) + (p.strong ? '强' : '弱') + '</text>';
      svg += '</g>';
    });

    // 内部连线（夹 / 拱 / 冲）
    var mp = posOf(ming, rIn - 6);
    evalRes.rays.forEach(function (ray) {
      var fp = posOf(ray.from, rIn - 6);
      var col = ray.tone === 'gold' ? '#D9AE4E' : ray.tone === 'good' ? '#8DBF97' : '#E07A62';
      var dash = ray.type === 'clamp' ? '4 3' : '';
      svg += '<line x1="' + fp.x + '" y1="' + fp.y + '" x2="' + mp.x + '" y2="' + mp.y + '" stroke="' + col + '" stroke-width="2.2" stroke-dasharray="' + dash + '" opacity=".85"/>';
    });

    // 中心总览
    svg += '<circle cx="' + cx + '" cy="' + cy + '" r="' + (rIn - 28) + '" fill="#191423" stroke="#30283F"/>';
    svg += '<text x="' + cx + '" y="' + (cy - 10) + '" text-anchor="middle" fill="#D9AE4E" font-family="Archivo,sans-serif" font-size="30" font-weight="700">' + evalRes.score + '</text>';
    svg += '<text x="' + cx + '" y="' + (cy + 16) + '" text-anchor="middle" fill="#A39DB0" font-size="11.5" font-family="Noto Serif SC,serif">阵法势能分</text>';

    // 绘制各星曜徽章
    var byZhi = {};
    placements.forEach(function (s) {
      (byZhi[s.zhi] = byZhi[s.zhi] || []).push(s);
    });
    Object.keys(byZhi).forEach(function (zKey) {
      var z = +zKey;
      var list = byZhi[z];
      list.forEach(function (s, idx) {
        var offsetR = rIn - 12 - idx * 24;
        var pt = posOf(z, offsetR);
        var isSel = s.id === selectedStarId;
        var col = s.kind === 'benign' ? '#8DBF97' : '#E07A62';
        svg += '<g style="pointer-events:none">';
        svg += '<circle cx="' + pt.x + '" cy="' + pt.y + '" r="' + (isSel ? 13 : 11) + '" fill="#241D31" stroke="' + (isSel ? '#D9AE4E' : col) + '" stroke-width="' + (isSel ? 2.5 : 1.6) + '"/>';
        svg += '<text x="' + pt.x + '" y="' + pt.y + '" text-anchor="middle" dominant-baseline="central" fill="' + col + '" font-size="11.5" font-weight="700" font-family="Noto Serif SC,serif">' + esc(s.n[0]) + '</text>';
        svg += '</g>';
      });
    });

    svg += '</svg>';
    return svg;
  }

  var SurgeryMod = {
    mount: function (container, ctx) {
      var state = {
        mode: ctx.caseId === 'star' ? 'star' : 'bazi',
        baziIdx: 0,
        breakId: null,
        rescueId: null,
        starIdx: 0,
        starPos: {},
        selectedStarId: null
      };

      // 初始化星曜位置
      function initStarTask(idx) {
        state.starIdx = idx;
        var t = DATA.SURGERY_STAR_TASKS[idx];
        state.starPos = {};
        t.stars.forEach(function (s) { state.starPos[s.id] = s.zhi; });
        state.selectedStarId = t.stars[0].id;
      }
      initStarTask(0);

      function render() {
        var html = '<div class="xp-subtabs">' +
          '<button type="button" class="xp-pill' + (state.mode === 'bazi' ? ' on' : '') + '" data-sg-mode="bazi">子平 · 破格与救应（6 关）</button>' +
          '<button type="button" class="xp-pill' + (state.mode === 'star' ? ' on' : '') + '" data-sg-mode="star">星命 · 一综星机虚实夹拱（4 关）</button>' +
          '</div>';

        if (state.mode === 'bazi') {
          var c = DATA.SURGERY_BAZI[state.baziIdx];
          var evalRes = ENG.evalBaziSurgery(c, { breakId: state.breakId, rescueId: state.rescueId });
          var doneList = ctx.getDone('surgery');

          html += '<div class="xp-subtabs">';
          DATA.SURGERY_BAZI.forEach(function (item, i) {
            var isDone = doneList.indexOf('bz:' + item.id) >= 0;
            html += '<button type="button" class="xp-pill' + (i === state.baziIdx ? ' on' : '') + (isDone ? ' done' : '') + '" data-sg-bazi="' + i + '">' + esc(item.pattern) + '</button>';
          });
          html += '</div>';

          html += '<div class="xp-grid-2">';
          // 左栏：四柱 + 力场 SVG
          html += '<section class="xp-card">' +
            '<div class="xp-card-hd"><h2>' + esc(c.name) + '</h2><span class="xp-status ' + evalRes.status + '">' + esc(evalRes.label) + '</span></div>' +
            '<p class="xp-muted" style="margin-bottom:10px">' + esc(c.subtitle) + '</p>' +
            '<div class="sg-pillars">';
          c.pillars.forEach(function (p, i) {
            html += '<div class="sg-pillar' + (i === c.corePos ? ' is-core' : '') + (i === 2 ? ' is-dm' : '') + '">' +
              '<div class="sg-pos">' + esc(p.pos) + '柱</div>' +
              '<div class="sg-gz"><span class="wx-' + wxOfGan(p.gan) + '">' + esc(p.gan) + '</span><span class="wx-' + wxOfZhi(p.zhi) + '">' + esc(p.zhi) + '</span></div>' +
              '<div class="sg-role">' + esc(p.role) + '</div></div>';
          });
          html += '</div>';

          var findC = function (id) {
            for (var i = 0; i < c.candidates.length; i++) if (c.candidates[i].id === id) return c.candidates[i];
            return null;
          };
          var bc = findC(state.breakId), rc = findC(state.rescueId);
          var isBreakHit = state.breakId && c.breakIds.indexOf(state.breakId) >= 0;
          html += '<div class="sg-slots">' +
            '<div class="sg-slot ' + (isBreakHit ? 'filled-bad' : bc ? 'filled-mid' : '') + '"><small>第一步 · 破局投放</small><strong>' + (bc ? esc(bc.label + '（' + bc.tag + '）') : '尚未投放') + '</strong></div>' +
            '<div class="sg-slot ' + (evalRes.status === 'rescued' ? 'filled-good' : rc ? 'filled-bad' : '') + '"><small>第二步 · 救应投放</small><strong>' + (rc ? esc(rc.label + '（' + rc.tag + '）') : '等待破局后开启') + '</strong></div>' +
            '</div>';

          html += '<div class="sg-svg-wrap">' + renderForceSvg(c, state, evalRes) + '</div>';
          var barCol = evalRes.status === 'rescued' ? 'var(--lv)' : evalRes.status === 'broken' ? 'var(--zhu)' : 'var(--jin)';
          html += '<div class="sg-score-bar"><div class="sg-score-fill" style="width:' + evalRes.score + '%;background:' + barCol + '"></div></div>';
          html += '</section>';

          // 右栏：任务与候选项 + 后置古文印证
          html += '<section class="xp-card">' +
            '<div class="xp-card-hd"><h3>' + (evalRes.phase === 'break' ? '阶段一 · 先当破局者' : evalRes.phase === 'rescue' ? '阶段二 · 再当救兵' : '已通关 · 原文印证') + '</h3>' +
            '<button type="button" class="xp-btn" data-sg-reset="1" style="padding:4px 10px;font-size:12px">重置本关</button></div>';
          html += '<p style="font-size:14px;color:var(--fg-2)">' + esc(evalRes.phase === 'break' ? c.breakGoal : c.rescueGoal) + '</p>';

          html += '<div class="sg-cands">';
          c.candidates.forEach(function (cand) {
            var cls = '';
            if (cand.id === state.breakId) cls = isBreakHit ? ' on-bad' : ' on-mid';
            if (cand.id === state.rescueId) cls = evalRes.status === 'rescued' ? ' on-good' : ' on-bad';
            html += '<button type="button" class="sg-cand' + cls + '" data-sg-pick="' + esc(cand.id) + '">' +
              '<div class="sg-cand-top"><b class="wx-' + esc(cand.wx) + '">' + esc(cand.label) + '</b><em>' + esc(cand.tag) + '</em></div>' +
              '<p>' + esc(cand.desc) + '</p></button>';
          });
          html += '</div>';

          var fbCls = evalRes.status === 'rescued' ? 'ok' : evalRes.status === 'broken' ? 'bad' : 'info';
          html += '<div class="xp-feedback ' + fbCls + '">' + esc(evalRes.reason) + '</div>';

          // 关键设计：古文后置！只有在成功破局或救应后才弹出原句印证
          if (evalRes.status === 'broken' || evalRes.status === 'rescued') {
            c.refs.forEach(function (r) { html += refHtml(r); });
          } else {
            html += '<p class="xp-muted" style="margin-top:14px">提示：先亲手把格局打坏再救活，对应《星平会海》原句会在印证瞬间浮现。</p>';
          }

          if (evalRes.status === 'rescued' && state.baziIdx < DATA.SURGERY_BAZI.length - 1) {
            html += '<div style="margin-top:14px"><button type="button" class="xp-btn xp-btn-main" data-sg-next="1">进入下一关 →</button></div>';
          }
          html += '</section></div>';
        } else {
          // —— 星命：一综星机 ——
          var t = DATA.SURGERY_STAR_TASKS[state.starIdx];
          var placements = t.stars.map(function (s) {
            return Object.assign({}, s, { zhi: state.starPos[s.id] });
          });
          var sRes = ENG.evalStarFormation(t.mingZhi, placements);
          var passed = t.check(sRes);
          if (passed) ctx.markDone('surgery', 'st:' + t.id);
          var sDone = ctx.getDone('surgery');

          html += '<div class="xp-subtabs">';
          DATA.SURGERY_STAR_TASKS.forEach(function (item, i) {
            html += '<button type="button" class="xp-pill' + (i === state.starIdx ? ' on' : '') + (sDone.indexOf('st:' + item.id) >= 0 ? ' done' : '') + '" data-st-task="' + i + '">' + esc(item.title) + '</button>';
          });
          html += '</div>';

          html += '<div class="xp-grid-2">';
          html += '<section class="xp-card st-wheel-wrap">' + renderStarWheel(t, placements, state.selectedStarId, sRes) +
            '<p class="xp-muted">先在右侧选中一颗星曜，再点击圆环上任意宫位挪动它。</p></section>';

          html += '<section class="xp-card">' +
            '<div class="xp-card-hd"><h2>' + esc(t.title) + '</h2><span class="xp-status ' + (passed ? 'rescued' : 'formed') + '">' + (passed ? '阵法已成' : '演练中') + '</span></div>' +
            '<p style="font-size:14px;color:var(--fg-2);margin-bottom:12px">' + esc(t.goal) + '</p>' +
            '<div class="st-star-picker">';
          t.stars.forEach(function (s) {
            var zName = DATA.STAR_PALACES[state.starPos[s.id]].name;
            html += '<button type="button" class="xp-pill' + (state.selectedStarId === s.id ? ' on' : '') + '" data-st-sel="' + esc(s.id) + '">' + esc(s.n) + ' · 今在' + zName + '宫</button>';
          });
          html += '</div>';
          html += '<div class="xp-feedback ' + (passed ? 'ok' : 'info') + '" style="margin-top:12px">' + esc(sRes.summary) + '</div>';
          if (sRes.notes.length) {
            html += '<ul class="st-note-list">' + sRes.notes.map(function (n) { return '<li>' + esc(n) + '</li>'; }).join('') + '</ul>';
          }
          if (passed) {
            html += refHtml(t.ref);
            if (state.starIdx < DATA.SURGERY_STAR_TASKS.length - 1) {
              html += '<div style="margin-top:12px"><button type="button" class="xp-btn xp-btn-main" data-st-next="1">下一阵法 →</button></div>';
            }
          }
          html += '</section></div>';
        }

        container.innerHTML = html;
      }

      function onClick(ev) {
        var btn = ev.target.closest('button, [data-st-zhi]');
        if (!btn) return;
        if (btn.dataset.sgMode) {
          state.mode = btn.dataset.sgMode;
          render();
        } else if (btn.dataset.sgBazi != null) {
          state.baziIdx = +btn.dataset.sgBazi;
          state.breakId = null; state.rescueId = null;
          render();
        } else if (btn.dataset.sgReset) {
          state.breakId = null; state.rescueId = null;
          render();
        } else if (btn.dataset.sgNext) {
          if (state.baziIdx < DATA.SURGERY_BAZI.length - 1) {
            state.baziIdx++; state.breakId = null; state.rescueId = null;
            render();
          }
        } else if (btn.dataset.sgPick) {
          var c = DATA.SURGERY_BAZI[state.baziIdx];
          var pid = btn.dataset.sgPick;
          var breakHit = state.breakId && c.breakIds.indexOf(state.breakId) >= 0;
          if (!breakHit) {
            state.breakId = pid;
            state.rescueId = null;
          } else {
            if (pid === state.breakId) { state.breakId = null; state.rescueId = null; }
            else {
              state.rescueId = pid;
              var r = ENG.evalBaziSurgery(c, { breakId: state.breakId, rescueId: state.rescueId });
              if (r.status === 'rescued') ctx.markDone('surgery', 'bz:' + c.id);
            }
          }
          render();
        } else if (btn.dataset.stTask != null) {
          initStarTask(+btn.dataset.stTask);
          render();
        } else if (btn.dataset.stSel) {
          state.selectedStarId = btn.dataset.stSel;
          render();
        } else if (btn.dataset.stZhi != null && state.selectedStarId) {
          state.starPos[state.selectedStarId] = +btn.dataset.stZhi;
          render();
        } else if (btn.dataset.stNext) {
          if (state.starIdx < DATA.SURGERY_STAR_TASKS.length - 1) {
            initStarTask(state.starIdx + 1);
            render();
          }
        }
      }

      container.addEventListener('click', onClick);
      render();
      return function unmount() { container.removeEventListener('click', onClick); };
    }
  };

  root.XP_MODS = root.XP_MODS || {};
  root.XP_MODS.surgery = SurgeryMod;
})(this);
