/* =========================================================
   观象演理台 · Phase 2 模块 B「以盘盲推」（真实生辰的苏格拉底探案）
   ---------------------------------------------------------
   Stage 1 重构：
     1. 解除「仅限 3 年」硬锁定：支持完整十年时间轴（2016–2025）与生后任意年份
        下拉自由切换，强信号年仅作金点角标与快捷推荐，普通年份可作盲测对照组；
     2. 星盘主视觉重塑：左侧扩大星盘占比与留白，右侧收缩为精简结论面板；
        将逐星理法拆解与权重公式收纳至面板底部默认折叠抽屉；
     3. 盘文双向联动：悬停/点击星盘星曜或宫位，同步高亮相位受力弧线、右侧条目
        与盘下轻读条。
   ========================================================= */
(function (root) {
  'use strict';

  var QZ = root.QZ;
  var NATAL = root.QZ_NATAL;
  var RAD = Math.PI / 180;
  var CX = 210, CY = 210;
  var WX_VAR = { '木': 'var(--wx-mu)', '火': 'var(--wx-huo)', '土': 'var(--wx-tu)', '金': 'var(--wx-jin)', '水': 'var(--wx-shui)' };
  var LS_NOTES = 'yanli.blind.notes.v1';

  function mod(a, n) { return ((a % n) + n) % n; }
  function f1(x) { return x.toFixed(1); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function wheelAng(lon) { return (270 + lon - 315) * RAD; }
  function wheelPt(lon, r) { var a = wheelAng(lon); return [CX + r * Math.cos(a), CY - r * Math.sin(a)]; }
  function arcPath(a0, a1, r1, r2) {
    var p0 = wheelPt(a0, r1), p1 = wheelPt(a1, r1), p2 = wheelPt(a1, r2), p3 = wheelPt(a0, r2);
    var big = mod(a1 - a0, 360) > 180 ? 1 : 0;
    return `M${f1(p0[0])} ${f1(p0[1])} A${r1} ${r1} 0 ${big} 0 ${f1(p1[0])} ${f1(p1[1])} L${f1(p2[0])} ${f1(p2[1])} A${r2} ${r2} 0 ${big} 1 ${f1(p3[0])} ${f1(p3[1])}Z`;
  }
  function loadNotes() { try { return JSON.parse(localStorage.getItem(LS_NOTES) || '{}'); } catch (e) { return {}; } }
  function saveNote(key, val) {
    try {
      var all = loadNotes();
      all[key] = val;
      localStorage.setItem(LS_NOTES, JSON.stringify(all));
    } catch (e) {}
  }

  function spreadPositions(items, minGap) {
    var arr = items.map(function (it) { return Object.assign({}, it, { pos: it.lon }); })
      .sort(function (a, b) { return a.pos - b.pos; });
    for (var pass = 0; pass < 8; pass++) {
      for (var k = 0; k < arr.length; k++) {
        var a = arr[k], b = arr[(k + 1) % arr.length];
        var gap = mod(b.pos - a.pos, 360);
        if (gap < minGap) {
          a.pos = mod(a.pos - (minGap - gap) / 2, 360);
          b.pos = mod(b.pos + (minGap - gap) / 2, 360);
        }
      }
    }
    return arr;
  }

  function createBlindUI(host) {
    var s = {
      selectedYear: null,   // 任意年份（不锁死在 3 个强信号年）
      step: 1,              // 1: 定行年宫主, 2: 辨恩难受力, 3: 推演结论与月度定位
      foundActors: [],
      activeMonth: null,
      feedback: '',
      feedbackTone: '',
      lastChartKey: ''
    };

    function resetProgress() {
      s.step = 1;
      s.foundActors = [];
      s.activeMonth = null;
      s.feedback = '';
      s.feedbackTone = '';
    }

    function noteKey(chart, year) {
      var i = chart.input;
      return `${i.y}-${i.mo}-${i.d}-${i.h}:${i.mi}|${year}`;
    }

    function render() {
      var chart = host.getChart();
      var scan = host.getScan();
      var cKey = chart ? `${chart.utc}|${chart.input.lat}|${chart.input.lon}|${chart.luoji}` : '';
      if (cKey !== s.lastChartKey) {
        s.lastChartKey = cKey;
        s.selectedYear = (scan && scan.targets && scan.targets.length) ? scan.targets[0].year : 2025;
        resetProgress();
      }

      if (!chart || !scan) return;
      var minYear = Math.min(2025, chart.input.y + 1);
      var maxYear = 2025;
      if (!s.selectedYear || s.selectedYear < minYear || s.selectedYear > maxYear) {
        s.selectedYear = (scan.targets && scan.targets.length) ? scan.targets[0].year : maxYear;
      }

      var T = NATAL.getBlindYearData(chart, s.selectedYear, scan);
      var fp = T.focusPalace || T.xiaoxian;
      var dx = T.daxian;
      var moData = T.monthly;
      if (s.step === 3 && !s.activeMonth && moData && moData.peaks.length) {
        s.activeMonth = moData.peaks[0].month;
      }

      var step2Pool = T.keyActors.concat(T.distractors);
      var step2ByKey = {};
      step2Pool.forEach(function (a) { step2ByKey[a.key] = a; });
      var foundMap = {};
      s.foundActors.forEach(function (k) { foundMap[k] = true; });
      var strongSet = {};
      (scan.targetYears || []).forEach(function (yr) { strongSet[yr] = true; });

      var stageEl = host.stageEl;
      var ctrlEl = host.ctrlEl;
      var noteEl = host.noteEl;

      // 1. 绘制大尺度宣纸盲推盘面（SVG 420×420，扩大显示占比）
      var R1 = 198, R2 = 168, R3 = 132, R4 = 64;
      var starts = QZ.xiuStarts(chart.utc);
      var svg = '<svg class="yl-disc" id="blindSvg" viewBox="0 0 420 420" role="img" aria-label="七政以盘盲推探案盘">';

      for (var i = 0; i < 28; i++) {
        var a0 = starts[i], w = mod(starts[(i + 1) % 28] - a0, 360);
        var isHiXiu = (s.step >= 2 && i === T.limitLord.xiu) ||
          T.keyActors.some(function (a) { return foundMap[a.key] && a.xiu === i; });
        svg += `<path class="xiu-seg${isHiXiu ? ' on' : ''}" data-xiu="${i}" d="${arcPath(a0, a0 + w, R1, R2)}"/>`;
        if (w >= 5) {
          var np = wheelPt(a0 + w / 2, (R1 + R2) / 2);
          svg += `<text class="xiu-name${isHiXiu ? ' on' : ''}" x="${f1(np[0])}" y="${f1(np[1])}">${QZ.XIU[i].n}</text>`;
        }
      }
      svg += `<circle class="ring-soft" cx="${CX}" cy="${CY}" r="${R1}"/><circle class="ring" cx="${CX}" cy="${CY}" r="${R2}"/>`;

      var focusMidLon = mod((10 - fp.zhi) * 30 + 15, 360);
      var focusAnchor = wheelPt(focusMidLon, R3 - 4);
      var curMonthObj = (s.step === 3 && moData && s.activeMonth) ? moData.months[s.activeMonth - 1] : null;

      for (var k = 0; k < 12; k++) {
        var ga0 = k * 30, zhi = mod(10 - k, 12), g = chart.gongs[zhi];
        var isFocus = zhi === fp.zhi;
        var isDax = zhi === dx.zhi && zhi !== fp.zhi;
        var isSunMo = curMonthObj && curMonthObj.sunZhi === zhi;
        svg += `<path class="gong-seg${isFocus ? ' focus' : ''}" data-gong-zhi="${zhi}" d="${arcPath(ga0, ga0 + 30, R2, R3)}"/>`;
        var mp = wheelPt(ga0 + 15, (R2 + R3) / 2);
        svg += `<text class="gong-zhi${isFocus ? ' focus' : ''}" x="${f1(mp[0])}" y="${f1(mp[1] - 6.5)}">${QZ.ZHI[zhi]}</text>`;
        var subTxt = isFocus ? g.house + '·行' : isDax ? g.house + '·大' : g.house;
        svg += `<text x="${f1(mp[0])}" y="${f1(mp[1] + 7.2)}" text-anchor="middle" dominant-baseline="central" font-family="var(--font-serif)" font-size="8.8" fill="${isFocus ? 'var(--gold)' : isDax ? 'var(--ink-2)' : 'var(--ink-faint)'}">${subTxt}</text>`;
        if (isSunMo) {
          var sp = wheelPt(ga0 + 25, R2 - 9);
          svg += `<text x="${f1(sp[0])}" y="${f1(sp[1])}" text-anchor="middle" dominant-baseline="central" font-family="var(--font-serif)" font-size="8.5" fill="var(--gold)">日</text>`;
        }
      }
      svg += `<circle class="ring" cx="${CX}" cy="${CY}" r="${R3}"/>`;
      svg += `<circle cx="${CX}" cy="${CY}" r="${R4}" fill="rgba(22,19,17,0.8)" stroke="var(--paper-rule)"/>`;

      svg += '<defs>';
      svg += '<marker id="bArrGold" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M1 1.5 L8.5 5 L1 8.5 Z" fill="var(--gold)"/></marker>';
      svg += '<marker id="bArrRed" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto"><path d="M1 1.5 L8.5 5 L1 8.5 Z" fill="var(--cinnabar)"/></marker>';
      svg += '</defs>';

      var natalItems = spreadPositions(chart.stars.map(function (st) {
        return { id: st.id, lon: st.lon, st: st };
      }), 13);
      var natalPos = {};
      natalItems.forEach(function (it) { natalPos[it.id] = wheelPt(it.pos, R3 - 23); });

      var lordPt = natalPos[T.limitLordId];
      if (s.step >= 2 && lordPt) {
        svg += `<path data-arc-key="lord" d="M ${f1(focusAnchor[0])} ${f1(focusAnchor[1])} Q ${CX} ${CY} ${f1(lordPt[0])} ${f1(lordPt[1])}" fill="none" stroke="var(--gold)" stroke-width="1.4" stroke-dasharray="4 4" opacity="0.72"/>`;
      }

      var transitCandidates = spreadPositions(step2Pool.filter(function (a) { return a.source === 'transit'; }), 22);
      var transitPos = {};
      transitCandidates.forEach(function (a, idx) {
        var pt = wheelPt(a.pos, R4 + 24 + (idx % 2) * 10);
        transitPos[a.key] = pt;
      });

      T.keyActors.forEach(function (act) {
        if (!foundMap[act.key] && s.step !== 3) return;
        var fromPt = act.source === 'transit' ? transitPos[act.key] : natalPos[act.id];
        var toPt = lordPt || focusAnchor;
        if (!fromPt || !toPt) return;
        var cls = act.role === 'en' ? 'yl-flow-sheng' : 'yl-flow-ke';
        var mk = act.role === 'en' ? 'url(#bArrGold)' : 'url(#bArrRed)';
        var mx = (fromPt[0] + toPt[0]) / 2 * 0.72 + CX * 0.28;
        var my = (fromPt[1] + toPt[1]) / 2 * 0.72 + CY * 0.28;
        svg += `<path class="${cls}" data-arc-key="${esc(act.key)}" marker-end="${mk}" d="M ${f1(fromPt[0])} ${f1(fromPt[1])} Q ${f1(mx)} ${f1(my)} ${f1(toPt[0])} ${f1(toPt[1])}"/>`;
      });

      natalItems.forEach(function (it) {
        var st = it.st, pt = natalPos[st.id], col = WX_VAR[st.wx] || 'var(--ink-1)';
        var isSeven = !st.yu;
        var isLord = st.id === T.limitLordId;
        var natalActor = step2Pool.find(function (a) { return a.source === 'natal' && a.id === st.id; });
        var isFound = natalActor && (foundMap[natalActor.key] || (s.step === 3 && natalActor.isCorrect));

        var clickable = false, dim = false, ringStroke = 'var(--paper-rule-2)', dataAttr = '';
        if (s.step === 1) {
          clickable = isSeven;
          dim = !isSeven;
          ringStroke = isSeven ? 'rgba(201,164,92,0.52)' : 'transparent';
          if (isSeven) dataAttr = `data-pick-lord="${st.id}"`;
        } else if (s.step === 2) {
          if (isLord) {
            ringStroke = 'var(--gold)';
          } else if (natalActor) {
            clickable = !isFound;
            ringStroke = isFound ? (natalActor.role === 'en' ? 'var(--gold)' : 'var(--cinnabar)') : 'rgba(236,229,216,0.55)';
            dataAttr = `data-pick-actor="${natalActor.key}"`;
          } else {
            dim = true;
          }
        } else {
          dim = !(isLord || isFound);
          ringStroke = isLord ? 'var(--gold)' : isFound ? (natalActor.role === 'en' ? 'var(--gold)' : 'var(--cinnabar)') : 'transparent';
        }

        var op = dim ? 0.28 : 1;
        var tid = isLord ? 'blind-lord' : (isFound ? 'blind-' + natalActor.key : '');
        var linkKey = isFound ? natalActor.key : (isLord && s.step >= 2 ? 'lord' : '');
        svg += `<g class="yl-star-node${clickable ? ' blind-pickable' : ''}" ${dataAttr} ${linkKey ? `data-link-key="${esc(linkKey)}"` : ''} data-star-id="${st.id}" ${tid ? `data-tether-id="${tid}"` : ''} data-xiu="${st.xiu}" transform="translate(${f1(pt[0])},${f1(pt[1])})" opacity="${op}">`;
        if (clickable || isLord || isFound) {
          svg += `<circle r="${isLord && s.step >= 2 ? 16.5 : 14.5}" fill="rgba(24,20,18,0.92)" stroke="${ringStroke}" stroke-width="${isLord && s.step >= 2 ? 1.8 : 1.2}" ${clickable && s.step === 2 ? 'stroke-dasharray="3 2"' : ''}/>`;
        } else {
          svg += `<circle r="13" fill="transparent"/>`;
        }
        svg += `<text class="yl-star-glyph" font-size="14" fill="${col}" y="-0.5">${st.s}</text>`;
        svg += '</g>';
      });

      if (s.step >= 2) {
        transitCandidates.forEach(function (act) {
          var pt = transitPos[act.key];
          var isFound = !!foundMap[act.key] || (s.step === 3 && act.isCorrect);
          var col = WX_VAR[act.star.wx] || 'var(--gold)';
          var stroke = isFound ? (act.role === 'en' ? 'var(--gold)' : 'var(--cinnabar)') : 'var(--ink-2)';
          svg += `<g class="yl-star-node${s.step === 2 && !isFound ? ' blind-pickable' : ''}" data-pick-actor="${act.key}" data-link-key="${esc(act.key)}" data-tether-id="blind-${act.key}" data-xiu="${act.xiu}" transform="translate(${f1(pt[0])},${f1(pt[1])})">`;
          svg += `<circle r="15.5" fill="rgba(30,22,20,0.96)" stroke="${stroke}" stroke-width="${isFound ? 2 : 1.3}" ${!isFound ? 'stroke-dasharray="3 2"' : ''}/>`;
          svg += `<text class="yl-star-glyph" font-size="13.5" fill="${col}" y="-1">${act.star.s}</text>`;
          svg += `<text x="12" y="-10" text-anchor="middle" font-family="var(--font-serif)" font-size="9" fill="var(--gold)">流</text>`;
          svg += '</g>';
        });
      }

      svg += `<text x="${CX}" y="${CY - 18}" text-anchor="middle" font-family="var(--font-serif)" font-size="10.5" fill="var(--ink-muted)" letter-spacing="0.14em">${curMonthObj ? curMonthObj.name + ' · ' + curMonthObj.jieqi.split('·')[0] : (T.isStrong ? '强信号推荐' : '盲测对照年')}</text>`;
      svg += `<text x="${CX}" y="${CY + 6}" text-anchor="middle" font-family="var(--font-num)" font-size="24" font-weight="600" fill="var(--gold)">${T.year}</text>`;
      svg += `<text x="${CX}" y="${CY + 27}" text-anchor="middle" font-family="var(--font-serif)" font-size="11" fill="var(--ink-2)">${T.age}岁 · ${fp.house}</text>`;
      svg += '</svg>';

      stageEl.innerHTML = svg;

      // 2. 盘面下方：轻读联动条 + 完整十年时间轴（强信号角标推荐，自由切任意年份）
      var tenYears = [];
      for (var y = scan.range[0]; y <= scan.range[1]; y++) tenYears.push(y);
      var allYearsOpt = [];
      for (var ay = maxYear; ay >= minYear; ay--) allYearsOpt.push(ay);

      var defaultWhisper = s.step === 1
        ? `悬停盘面宫位或星曜可查看所在宿度 · 请点击掌管「${QZ.ZHI[fp.zhi]}宫」的宫主星`
        : s.step === 2
          ? `悬停星曜可对照宫位与受力 · 请点出核心作用星`
          : `悬停盘上流年星或宫位，同步高亮对应连线与右侧条目`;

      ctrlEl.innerHTML = `
        <div class="yl-wheel-whisper" id="wheelInspectLine">${esc(defaultWhisper)}</div>
        <div class="yl-year-bar" aria-label="年份自由切换">
          <div class="yl-year-rail">
            ${tenYears.map(function (yr) {
              var isStrong = !!strongSet[yr];
              var isOn = yr === T.year;
              var cls = 'yl-yr-btn' + (isStrong ? ' strong' : '') + (isOn ? ' on' : '');
              return `<button type="button" class="${cls}" data-blind-year="${yr}" title="${yr} 年${isStrong ? '（强信号推荐）' : '（普通对照年）'}">
                <span>${yr}</span>
                <span class="yl-yr-dot${isStrong ? '' : ' empty'}" aria-hidden="true"></span>
              </button>`;
            }).join('')}
          </div>
          <div class="yl-year-meta">
            <div class="yl-strong-jumps">
              <span>强信号推荐：</span>
              ${scan.targets.map(function (item) {
                return `<button type="button" class="yl-jump-pill${item.year === T.year ? ' on' : ''}" data-blind-year="${item.year}">${item.year}·${item.focusPalace.house}</button>`;
              }).join('')}
            </div>
            <div class="yl-ctrl-row" style="gap:6px">
              <select id="blindAnyYear" class="yl-select" aria-label="任选年份盲测">
                ${allYearsOpt.map(function (yr) {
                  return `<option value="${yr}"${yr === T.year ? ' selected' : ''}>${yr}年（${yr - chart.input.y}岁${strongSet[yr] ? ' ★' : ''}）</option>`;
                }).join('')}
              </select>
              ${s.step > 1 ? '<button type="button" class="yl-chip" id="blindRetryBtn">重推</button>' : ''}
            </div>
          </div>
        </div>`;

      // 3. 右侧：精简推演结论面板（理法拆解折叠至底部抽屉，不喧宾夺主）
      var stepBar = `<div class="yl-step-track" aria-label="推演步骤">
        <span class="${s.step === 1 ? 'on' : 'done'}">① 定行年宫主</span>
        <span class="sep">→</span>
        <span class="${s.step === 2 ? 'on' : s.step > 2 ? 'done' : ''}">② 辨恩难受力</span>
        <span class="sep">→</span>
        <span class="${s.step === 3 ? 'on' : ''}">③ 结论与月度定位</span>
      </div>`;

      var bodyHtml = '';
      if (s.step === 1) {
        bodyHtml = `
          <div class="yl-verdict-head">
            <span class="yl-seal">${T.isStrong ? '强信号年 · Step 1' : '普通对照年 · Step 1'}</span>
            <h2 class="yl-verdict-title">点出 ${T.year} 年「${fp.house}」宫主星</h2>
          </div>
          <div class="yl-readout">
            <span>当年行年<b>${fp.house} · ${QZ.ZHI[fp.zhi]}宫</b></span>
            <span>大限底色<b>${dx.house} · ${QZ.ZHI[dx.zhi]}宫</b></span>
          </div>
          <p class="yl-physics">在左侧星盘上，亲手点击掌管<strong>「${QZ.ZHI[fp.zhi]}宫」</strong>的七政宫主星。</p>
          ${s.feedback ? `<p class="yl-socratic-fb ${s.feedbackTone}">${esc(s.feedback)}</p>` : ''}
          <details class="yl-trace-box">
            <summary>查看宫主速查口诀</summary>
            <p class="yl-guji-sub" style="margin-top:6px">子丑土、寅亥木、卯戌火、辰酉金、巳申水、午日、未月。</p>
          </details>`;
      } else if (s.step === 2) {
        var remaining = T.keyActors.length - s.foundActors.length;
        bodyHtml = `
          <div class="yl-verdict-head">
            <span class="yl-seal">Step 2 · 辨认恩难</span>
            <h2 class="yl-verdict-title">勾出引动「${T.limitLord.n}」的核心星</h2>
          </div>
          <div class="yl-readout">
            <span>行年<b>${fp.house}（${QZ.ZHI[fp.zhi]}）</b></span>
            <span>宫主<b>${T.limitLord.n}（${T.limitLord.wx}）</b></span>
            <span>待寻<b>${remaining} 颗</b></span>
          </div>
          <p class="yl-physics">在左侧虚线星曜或下方候选中，勾出今年真正构成「恩生 / 难克」的 <strong>${T.keyActors.length} 颗</strong>核心星：</p>
          <div class="yl-actor-list">
            ${step2Pool.map(function (a) {
              var ok = !!foundMap[a.key];
              return `<button type="button" class="yl-actor-btn${ok ? ' picked ' + (a.role === 'en' ? 'gold' : 'cinnabar') : ''}" data-pick-actor="${a.key}" data-link-key="${esc(a.key)}" ${ok ? 'disabled' : ''}>
                <b>${a.source === 'transit' ? '流年' : '原局'}${a.star.n}</b>
                <span>${QZ.ZHI[a.zhi]}宫 · ${a.star.wx}${ok ? ' · ✓ ' + a.roleName : ''}</span>
              </button>`;
            }).join('')}
          </div>
          ${s.feedback ? `<p class="yl-socratic-fb ${s.feedbackTone}">${esc(s.feedback)}</p>` : ''}`;
      } else {
        // Step 3：双色月柱 + 体用分层 + 逐月动态力学体感 + 3 组可证伪极性标尺 + 动态词云；底层理法拆解折叠至底部
        var dyn = NATAL.evalMonthDynamics(chart, T, curMonthObj);
        var savedText = loadNotes()[noteKey(chart, T.year)] || '';
        var isQuiet = T.keyActors.length === 0;
        var tone = dyn.quality === 'hard_press' ? 'cinnabar'
          : (dyn.quality === 'tongguan' || dyn.quality === 'supported') ? 'gold'
          : (isQuiet ? 'jade' : (T.polarity === 'tension' ? 'cinnabar' : 'gold'));
        var toneLabel = curMonthObj ? dyn.qualityLabel : (isQuiet ? '平缓普通年' : '综合态');
        var focusMonthTxt = curMonthObj ? curMonthObj.name : (moData && moData.peaks.length
          ? moData.peaks.map(function (p) { return p.month + '月'; }).join('、') : '全年');

        bodyHtml = `
          <div class="yl-verdict-head">
            <span class="yl-seal ${tone}">${esc(toneLabel)}</span>
            <h2 class="yl-verdict-title">${T.year} 年 · ${curMonthObj ? curMonthObj.name : '全年'}推演</h2>
          </div>

          ${moData ? renderMonthStrip(moData, s.activeMonth) : ''}

          <div class="yl-tiyong-card" aria-label="体用分层结构">
            <div class="yl-ty-row">
              <span class="yl-ty-badge yong">用 · 外缘触发</span>
              <div class="yl-ty-body"><b>${esc(dyn.yong.house)}（${QZ.ZHI[dyn.yong.zhi]}宫）</b><span>${esc(dyn.yong.broad)}</span></div>
            </div>
            <div class="yl-ty-row">
              <span class="yl-ty-badge ti">体 · 实际承压</span>
              <div class="yl-ty-body"><b>${esc(dyn.ti.house)}（${QZ.ZHI[dyn.ti.zhi]}宫）</b><span>${esc(dyn.ti.broad)}${esc(dyn.ti.extra)}</span></div>
            </div>
          </div>

          <div class="yl-section">
            <span class="yl-section-label">力学体感 · ${esc(dyn.monthLabel)}</span>
            <p class="yl-imagery" id="blindSensation">${esc(dyn.sensation)}</p>
          </div>

          <div class="yl-section">
            <span class="yl-section-label">盲测极性坐标 · ${esc(dyn.monthLabel)}</span>
            <div class="yl-polar-box" id="blindPolarityBox">
              ${dyn.polarities.map(function (p) {
                var isRight = p.val >= 58;
                return `<div class="yl-polar-row" data-polar="${esc(p.id)}">
                  <div class="yl-polar-top">
                    <em>${esc(p.label)}</em>
                    <span class="yl-polar-tag">${esc(p.tag)}</span>
                  </div>
                  <div class="yl-polar-track" role="img" aria-label="${esc(p.label)}：${esc(p.tag)}">
                    <span class="yl-polar-mid" aria-hidden="true"></span>
                    <span class="yl-polar-dot${isRight ? ' right' : ''}" style="left:${p.val}%"></span>
                  </div>
                  <div class="yl-polar-ends">
                    <span>◀ ${esc(p.left)}</span>
                    <span>${esc(p.right)} ▶</span>
                  </div>
                </div>`;
              }).join('')}
            </div>
          </div>

          <div class="yl-section">
            <span class="yl-section-label">开放意象词云 · ${esc(dyn.monthLabel)}</span>
            <div class="yl-word-cloud" id="blindWordCloud">
              ${dyn.keywords.map(function (w) { return `<span class="yl-kw">${esc(w)}</span>`; }).join('')}
            </div>
          </div>

          <div class="yl-reflect-box">
            <label for="blindNoteIn" class="yl-reflect-q">回想 <strong>${T.year} 年 ${esc(focusMonthTxt)}</strong> 的真实经历，以上体用落点与三组方向坐标是否呼应？</label>
            <textarea id="blindNoteIn" rows="2" placeholder="记下你的盲测对照感悟（仅存本机）…">${esc(savedText)}</textarea>
            <span class="yl-reflect-status" id="blindNoteStat">${savedText ? '已存本机' : '输入即自动保存至本机'}</span>
          </div>

          <details class="yl-trace-box" id="blindWhyDrawer">
            <summary>查看理法依据与逐星拆解（${T.keyActors.length} 颗核心星 · 宫主${T.limitLord.n}）</summary>
            ${T.keyActors.length ? `
              <div class="yl-why-list" style="margin-top:10px">
                ${T.keyActors.map(function (a) {
                  var isRed = a.role === 'nan';
                  return `<div class="yl-why-item${isRed ? ' cinnabar' : ''}" data-link-key="${esc(a.key)}">
                    <div class="yl-why-head">
                      <b>${esc(a.label)}</b>
                      <span>权重 +${a.score.toFixed(1)}</span>
                    </div>
                    <p>${esc(a.reason)}</p>
                  </div>`;
                }).join('')}
              </div>` : '<p class="yl-guji-sub" style="margin-top:8px">本年主干星曜对行年宫主未构成强克或强恩，属平稳普通年份。</p>'}
            ${T.factors.length ? `<ul>${T.factors.map(function (f) { return `<li><span>+${f.weight.toFixed(1)}</span>${esc(f.text)}</li>`; }).join('')}</ul>` : ''}
          </details>`;
      }

      noteEl.innerHTML = stepBar + bodyHtml;

      // 4. 同步天幕（Step 1 不剧透限主名）
      var focusActor = s.foundActors.length
        ? T.keyActors.find(function (a) { return a.key === s.foundActors[s.foundActors.length - 1]; })
        : null;
      var skyLon = focusActor ? focusActor.lon : (s.step >= 2 ? T.limitLord.lon : focusMidLon);
      var skyXiu = focusActor ? focusActor.xiu : (s.step >= 2 ? T.limitLord.xiu : QZ.xiuOf(focusMidLon, starts).i);
      var skyPlanets = [];
      if (s.step >= 2) {
        skyPlanets.push({ id: T.limitLordId, label: T.limitLord.n + '（宫主）', shortLabel: T.limitLord.s, wx: T.limitLord.wx, lon: T.limitLord.lon, lat: 0, haloScale: 1.35 });
      }
      T.keyActors.forEach(function (a) {
        if (foundMap[a.key] || s.step === 3) {
          skyPlanets.push({
            id: a.key,
            label: (a.source === 'transit' ? '流' : '') + a.star.s + '·' + a.roleName,
            shortLabel: a.star.s,
            wx: a.star.wx,
            lon: a.lon,
            lat: 0,
            haloScale: a.role === 'nan' ? 1.45 : 1.25
          });
        }
      });

      host.skyDome.setState({
        mode: 'ecliptic',
        utc: curMonthObj ? curMonthObj.utc : Date.UTC(T.year, 5, 15, 12, 0),
        targetLon: skyLon,
        activeXiu: skyXiu,
        highlightXius: s.step >= 2
          ? [T.limitLord.xiu].concat(T.keyActors.filter(function (a) { return foundMap[a.key]; }).map(function (a) { return a.xiu; }))
          : [skyXiu],
        planets: skyPlanets,
        sun: null
      });
      host.setSkyCaption(`<b>${QZ.XIU[skyXiu].full}宿</b> · ${T.year} 年行年${fp.house}（${QZ.ZHI[fp.zhi]}宫）${s.step >= 2 ? ' · 宫主' + T.limitLord.n : ' · 请于盘上点出宫主星'}`);

      if (focusActor) {
        host.setActiveTether({
          selector: `[data-tether-id="blind-${focusActor.key}"]`,
          xiuIdx: focusActor.xiu,
          planetId: focusActor.key,
          tone: focusActor.role === 'en' ? 'gold' : 'cinnabar'
        });
      } else if (s.step >= 2) {
        host.setActiveTether({
          selector: '[data-tether-id="blind-lord"]',
          xiuIdx: T.limitLord.xiu,
          planetId: T.limitLordId,
          tone: 'gold'
        });
      } else {
        host.setActiveTether(null);
      }

      bindEvents(chart, T, step2ByKey, defaultWhisper);
    }

    function renderMonthStrip(moData, activeMonth) {
      var cur = moData.months[(activeMonth || 1) - 1] || moData.months[0];
      return `
        <div class="yl-month-box" aria-label="全年十二月双维引动节律">
          <div class="yl-month-head">
            <span class="yl-section-label">细推到月 · 活跃度与恩难拆解</span>
            <span class="yl-month-peak">高峰：${esc(moData.peakLabel)}</span>
          </div>
          <div class="yl-month-legend" aria-hidden="true">
            <span><i class="yl-leg-dot en"></i>恩星托底/缓冲</span>
            <span><i class="yl-leg-dot nan"></i>难星实压</span>
            <span><i class="yl-leg-dot tg"></i>通关折减</span>
            <span>柱高＝活跃度</span>
          </div>
          <div class="yl-month-strip">
            ${moData.months.map(function (m) {
              var enPx = m.supportScore > 0 ? Math.max(3, Math.round((m.supportNorm || 0) * 34)) : 0;
              var nanPx = m.pressureScore > 0 ? Math.max(3, Math.round((m.pressureNorm || 0) * 34)) : 0;
              var isOn = m.month === cur.month;
              var hasTg = !!(m.tongguan && m.tongguan.active);
              var cls = 'yl-mo-btn' + (m.isPeak ? ' peak' : '') + (m.quality === 'hard_press' ? ' cinnabar' : '') + (isOn ? ' on' : '');
              var segs = (enPx === 0 && nanPx === 0)
                ? '<span class="yl-mo-seg idle" style="height:3px"></span>'
                : `${nanPx > 0 ? `<span class="yl-mo-seg nan" style="height:${nanPx}px"></span>` : ''}${enPx > 0 ? `<span class="yl-mo-seg en" style="height:${enPx}px"></span>` : ''}`;
              return `<button type="button" class="${cls}" data-blind-month="${m.month}" title="${m.name}（${m.jieqi}）· ${m.qualityLabel} · 活跃 ${m.activityScore.toFixed(1)}（托底 ${m.supportScore.toFixed(1)} / 实压 ${m.pressureScore.toFixed(1)}）">
                <span class="yl-mo-bar-wrap">
                  ${hasTg ? '<span class="yl-mo-tg-mark" title="五行通关折减"></span>' : ''}
                  <span class="yl-mo-stack">${segs}</span>
                </span>
                <span class="yl-mo-lbl">${m.month}</span>
              </button>`;
            }).join('')}
          </div>
          <div class="yl-mo-detail">
            <div class="yl-mo-detail-head">
              <b>${cur.name}（${cur.jieqi}）</b>
              <span class="yl-mo-qual ${esc(cur.quality)}">${esc(cur.qualityLabel)}</span>
            </div>
            <div class="yl-mo-scores">活跃 ${cur.activityScore.toFixed(1)} · <em>托底 ${cur.supportScore.toFixed(1)}</em> · <i>实压 ${cur.pressureScore.toFixed(1)}</i>${cur.tongguan ? `（原克 ${cur.rawNan.toFixed(1)} 经通关折减）` : ''}</div>
            ${cur.tongguan ? `<div class="yl-mo-tg-note">通关救应：${esc(cur.tongguan.detail)}。</div>` : ''}
            <div>${cur.events.length ? cur.events.map(function (e) { return esc(e.text); }).join('；') + '。' : esc(cur.summary)}</div>
          </div>
        </div>`;
    }

    // 盘文双向联动高亮辅助
    function setCrossHighlight(key, whisperHtml, defaultWhisper) {
      var svgEl = document.getElementById('blindSvg');
      var whisper = document.getElementById('wheelInspectLine');
      if (whisper) whisper.innerHTML = whisperHtml || esc(defaultWhisper);

      var scope = [svgEl, host.noteEl];
      scope.forEach(function (rootEl) {
        if (!rootEl) return;
        rootEl.querySelectorAll('.is-linked').forEach(function (el) { el.classList.remove('is-linked'); });
        rootEl.querySelectorAll('.is-dimmed').forEach(function (el) { el.classList.remove('is-dimmed'); });
      });
      if (!key || !svgEl) return;

      var arcs = svgEl.querySelectorAll('[data-arc-key]');
      if (arcs.length) {
        arcs.forEach(function (p) {
          if (p.dataset.arcKey === key) p.classList.add('is-linked');
          else p.classList.add('is-dimmed');
        });
      }
      scope.forEach(function (rootEl) {
        if (!rootEl) return;
        rootEl.querySelectorAll(`[data-link-key="${key}"]`).forEach(function (el) {
          el.classList.add('is-linked');
        });
      });
    }

    function bindEvents(chart, T, step2ByKey, defaultWhisper) {
      var svgEl = document.getElementById('blindSvg');
      if (svgEl) {
        host.bindHoverTether(svgEl);

        // 点击星盘：Step 1 选宫主，Step 2 选核心星，Step 3 点星/宫自动展开并定位理法依据
        svgEl.addEventListener('click', function (ev) {
          var lordBtn = ev.target.closest('[data-pick-lord]');
          if (lordBtn && s.step === 1) {
            handlePickLord(lordBtn.dataset.pickLord, T);
            return;
          }
          var actBtn = ev.target.closest('[data-pick-actor]');
          if (actBtn && s.step === 2) {
            handlePickActor(actBtn.dataset.pickActor, T, step2ByKey);
            return;
          }
          var linkedNode = ev.target.closest('[data-link-key]');
          if (linkedNode && s.step === 3) {
            var k = linkedNode.dataset.linkKey;
            var act = step2ByKey[k];
            var drawer = document.getElementById('blindWhyDrawer');
            if (drawer && act) drawer.open = true;
            setCrossHighlight(k, act ? `<b>${esc(act.label)}</b>${esc(act.reason)}` : `<b>宫主 ${T.limitLord.n}</b>落${QZ.ZHI[T.limitLord.zhi]}宫（${QZ.xiuText(T.limitLord.xiu, T.limitLord.xdeg)}）`, defaultWhisper);
            return;
          }
          var gongEl = ev.target.closest('[data-gong-zhi]');
          if (gongEl) {
            var z = +gongEl.dataset.gongZhi;
            var g = chart.gongs[z];
            var resStars = g.stars.length ? g.stars.map(function (id) { return QZ.STAR[id].n; }).join('、') : '空宫';
            var lordHint = s.step === 1 && z === (T.focusPalace || T.xiaoxian).zhi ? '宫主待你点出' : `宫主${QZ.STAR[g.lord].n}`;
            setCrossHighlight(null, `<b>${QZ.ZHI[z]}宫 · ${g.house}（${g.ci}）</b>${lordHint} · 宫内：${resStars}`, defaultWhisper);
          }
        });

        // 悬停星盘宫位与星曜：实时高亮相位线 + 轻读条 + 右侧联动项
        svgEl.querySelectorAll('[data-gong-zhi]').forEach(function (el) {
          el.addEventListener('pointerenter', function () {
            el.classList.add('is-hovered');
            var z = +el.dataset.gongZhi, g = chart.gongs[z];
            var resStars = g.stars.length ? g.stars.map(function (id) { return QZ.STAR[id].n; }).join('、') : '空宫';
            var lordHint = s.step === 1 && z === (T.focusPalace || T.xiaoxian).zhi ? '请点击此宫的宫主星' : `宫主${QZ.STAR[g.lord].n}`;
            var whisper = document.getElementById('wheelInspectLine');
            if (whisper) whisper.innerHTML = `<b>${QZ.ZHI[z]}宫 · ${g.house}</b>${lordHint} · ${resStars}`;
          });
          el.addEventListener('pointerleave', function () {
            el.classList.remove('is-hovered');
            var whisper = document.getElementById('wheelInspectLine');
            if (whisper) whisper.textContent = defaultWhisper;
          });
        });

        svgEl.querySelectorAll('.yl-star-node').forEach(function (el) {
          el.addEventListener('pointerenter', function () {
            var k = el.dataset.linkKey;
            var act = k && step2ByKey[k];
            if (act) {
              setCrossHighlight(k, `<b>${act.source === 'transit' ? '流年' : '原局'}${act.star.n}</b>落${QZ.ZHI[act.zhi]}宫（属${act.star.wx}）${s.step === 3 ? ' · ' + esc(act.label) : ''}`, defaultWhisper);
            } else if (k === 'lord') {
              setCrossHighlight('lord', `<b>当年宫主 ${T.limitLord.n}</b>落${QZ.ZHI[T.limitLord.zhi]}宫 · ${QZ.xiuText(T.limitLord.xiu, T.limitLord.xdeg)}（属${T.limitLord.wx}）`, defaultWhisper);
            } else if (el.dataset.starId) {
              var st = chart.byId[el.dataset.starId];
              var whisper = document.getElementById('wheelInspectLine');
              if (st && whisper) whisper.innerHTML = `<b>原局${st.n}</b>落${QZ.ZHI[st.zhi]}宫（${chart.gongs[st.zhi].house}）· ${QZ.xiuText(st.xiu, st.xdeg)}（属${st.wx}）`;
            }
          });
          el.addEventListener('pointerleave', function () {
            setCrossHighlight(null, null, defaultWhisper);
          });
        });
      }

      // 右侧条目悬停反向点亮左侧星盘连线
      host.noteEl.querySelectorAll('[data-link-key]').forEach(function (el) {
        el.addEventListener('pointerenter', function () {
          var k = el.dataset.linkKey, act = step2ByKey[k];
          setCrossHighlight(k, act ? `<b>${esc(act.label || (act.star.n))}</b>落${QZ.ZHI[act.zhi]}宫（属${act.star.wx}）` : null, defaultWhisper);
        });
        el.addEventListener('pointerleave', function () {
          setCrossHighlight(null, null, defaultWhisper);
        });
      });

      host.noteEl.querySelectorAll('[data-pick-actor]').forEach(function (btn) {
        btn.onclick = function () {
          if (s.step === 2) handlePickActor(btn.dataset.pickActor, T, step2ByKey);
        };
      });

      host.noteEl.querySelectorAll('[data-blind-month]').forEach(function (btn) {
        btn.onclick = function () {
          s.activeMonth = +btn.dataset.blindMonth;
          render();
        };
      });

      // 十年时间轴 + 强信号推荐按钮 + 任意年份下拉
      host.ctrlEl.querySelectorAll('[data-blind-year]').forEach(function (btn) {
        btn.onclick = function () {
          var yr = +btn.dataset.blindYear;
          if (yr && yr !== s.selectedYear) {
            s.selectedYear = yr;
            resetProgress();
            render();
          }
        };
      });
      var anySel = document.getElementById('blindAnyYear');
      if (anySel) {
        anySel.onchange = function () {
          s.selectedYear = +anySel.value;
          resetProgress();
          render();
        };
      }
      var retry = document.getElementById('blindRetryBtn');
      if (retry) {
        retry.onclick = function () { resetProgress(); render(); };
      }

      var ta = document.getElementById('blindNoteIn');
      if (ta) {
        ta.oninput = function () {
          saveNote(noteKey(chart, T.year), ta.value);
          var st = document.getElementById('blindNoteStat');
          if (st) st.textContent = '已自动保存至本机';
        };
      }
    }

    function handlePickLord(pickedId, T) {
      var fp = T.focusPalace || T.xiaoxian;
      if (pickedId === T.limitLordId) {
        // 若普通年份无显著核心作用星（keyActors 为空），直接进入 Step 3 展示平缓年结论
        if (!T.keyActors.length) {
          s.step = 3;
          s.activeMonth = (T.monthly && T.monthly.peaks.length) ? T.monthly.peaks[0].month : 6;
          s.feedback = '';
        } else {
          s.step = 2;
          s.feedback = `判断准确！${QZ.ZHI[fp.zhi]}宫（${fp.house}）由「${T.limitLord.n}（属${T.limitLord.wx}）」掌管。现在请勾出今年对它形成生克引动的核心星曜。`;
          s.feedbackTone = 'good';
        }
      } else {
        var picked = QZ.STAR[pickedId];
        s.feedback = `「${picked.n}」并非${QZ.ZHI[fp.zhi]}宫之主。请对照口诀：子丑土、寅亥木、卯戌火、辰酉金、巳申水、午日、未月。`;
        s.feedbackTone = 'warn';
      }
      render();
    }

    function handlePickActor(key, T, step2ByKey) {
      var cand = step2ByKey[key];
      if (!cand) return;
      if (cand.isCorrect) {
        if (s.foundActors.indexOf(key) < 0) s.foundActors.push(key);
        if (s.foundActors.length >= T.keyActors.length) {
          s.step = 3;
          s.activeMonth = (T.monthly && T.monthly.peaks.length) ? T.monthly.peaks[0].month : 6;
          s.feedback = '';
        } else {
          s.feedback = `已锁定「${cand.label}」：${cand.reason} 请继续找出其余核心星曜。`;
          s.feedbackTone = 'good';
        }
      } else {
        s.feedback = cand.hint;
        s.feedbackTone = 'warn';
      }
      render();
    }

    return { render: render, reset: resetProgress };
  }

  root.QZ_BLIND_UI = createBlindUI;
})(this);
