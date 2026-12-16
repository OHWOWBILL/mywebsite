/* =========================================================
   观象演理台 · Phase 3 模块 C「带对照组的以事溯盘」（反附会校准器）
   ---------------------------------------------------------
   三大防附会机制 + 细推到月：
     1. 核心骨架锁定：仅开放【洞微大限 + 小限 + 目标领域主宫/宫主 + 流年主星守冲】，
        默认锁死边缘神煞，杜绝硬拼解释；
     2. 诚实摊手兜底：核心信号低于阈值时明确提示「信号较弱，或在模型分辨率之外」；
     3. 对照组年份反问：用户指认诱因后，自动检索近十余年相似流年相位但行限/恩星
        不同的 1～2 个对照组年份并排对比反问，同时标出各自高峰月份便于记忆核对；
     4. 细推到月：支持点选目标年的 12 个月份，定位具体太阳填实与火星/主星精确合冲月。
   ========================================================= */
(function (root) {
  'use strict';

  var QZ = root.QZ;
  var NATAL = root.QZ_NATAL;
  var RAD = Math.PI / 180;
  var CX = 210, CY = 210;
  var WX_VAR = { '木': 'var(--wx-mu)', '火': 'var(--wx-huo)', '土': 'var(--wx-tu)', '金': 'var(--wx-jin)', '水': 'var(--wx-shui)' };
  var LS_CALIB = 'yanli.retro.calib.v1';
  var LS_RPREREG = 'yanli.retro.prereg.v1';

  function mod(a, n) { return ((a % n) + n) % n; }
  function f1(x) { return x.toFixed(1); }
  function pad2(n) { return String(n).padStart(2, '0'); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function wheelAng(lon) { return (270 + lon - 315) * RAD; }
  function wheelPt(lon, r) { var a = wheelAng(lon); return [CX + r * Math.cos(a), CY - r * Math.sin(a)]; }
  function arcPath(a0, a1, r1, r2) {
    var p0 = wheelPt(a0, r1), p1 = wheelPt(a1, r1), p2 = wheelPt(a1, r2), p3 = wheelPt(a0, r2);
    var big = mod(a1 - a0, 360) > 180 ? 1 : 0;
    return `M${f1(p0[0])} ${f1(p0[1])} A${r1} ${r1} 0 ${big} 0 ${f1(p1[0])} ${f1(p1[1])} L${f1(p2[0])} ${f1(p2[1])} A${r2} ${r2} 0 ${big} 1 ${f1(p3[0])} ${f1(p3[1])}Z`;
  }
  function nowStamp() {
    var d = new Date();
    return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())} ${pad2(d.getHours())}:${pad2(d.getMinutes())}`;
  }
  function loadCalib() { try { return JSON.parse(localStorage.getItem(LS_CALIB) || '{}'); } catch (e) { return {}; } }
  function saveCalib(key, patch) {
    try {
      var all = loadCalib();
      all[key] = Object.assign({}, all[key] || {}, patch);
      localStorage.setItem(LS_CALIB, JSON.stringify(all));
    } catch (e) {}
  }
  function loadRPreregs() { try { return JSON.parse(localStorage.getItem(LS_RPREREG) || '{}'); } catch (e) { return {}; } }
  function saveRPrereg(key, rec) {
    try {
      var all = loadRPreregs();
      if (rec == null) delete all[key];
      else all[key] = rec;
      localStorage.setItem(LS_RPREREG, JSON.stringify(all));
    } catch (e) {}
  }

  var VERDICT_META = {
    pending: { label: '待到期观察', cls: '' },
    hit:     { label: '✓ 方向吻合', cls: 'hit' },
    partial: { label: '△ 部分吻合', cls: '' },
    miss:    { label: '✕ 未应验',   cls: 'miss' }
  };

  function createRetroUI(host) {
    var s = {
      year: 2023,
      domainKey: 'career',
      pickedTriggerId: null,
      activeMonth: null,
      draftPrereg: '',
      lastChartKey: ''
    };

    function calibKey(chart) {
      var i = chart.input;
      return `${i.y}-${i.mo}-${i.d}|${s.year}|${s.domainKey}|${s.pickedTriggerId || ''}`;
    }
    function rPreregKey(chart) {
      var i = chart.input;
      return `${i.y}-${i.mo}-${i.d}|${s.year}|${s.domainKey}|${s.activeMonth || 0}`;
    }

    function render() {
      var chart = host.getChart();
      if (!chart) return;
      var curYear = host.getCurrentYear ? host.getCurrentYear() : 2026;
      var cKey = `${chart.utc}|${chart.input.lat}|${chart.input.lon}|${chart.luoji}`;
      var minYear = Math.min(curYear - 1, chart.input.y + 1);
      var maxYear = curYear + 10;
      if (cKey !== s.lastChartKey) {
        s.lastChartKey = cKey;
        s.year = Math.max(minYear, Math.min(maxYear, 2023));
        s.pickedTriggerId = null;
        s.activeMonth = null;
        s.draftPrereg = '';
      }
      if (s.year < minYear) s.year = minYear;
      if (s.year > maxYear) s.year = maxYear;

      var isFuture = s.year >= curYear;
      var ev = NATAL.evalDomainYear(chart, s.year, s.domainKey, true);
      var moData = ev.monthly;
      if (!s.activeMonth && moData && moData.peaks.length) {
        s.activeMonth = moData.peaks[0].month;
      }
      var curMonthObj = (moData && s.activeMonth) ? moData.months[s.activeMonth - 1] : null;
      var picked = ev.triggers.find(function (t) { return t.id === s.pickedTriggerId; }) || null;
      var ctrlResult = (!ev.lowSignal && picked)
        ? NATAL.findControlYears(chart, s.year, s.domainKey, picked, curYear)
        : null;

      var stageEl = host.stageEl;
      var ctrlEl = host.ctrlEl;
      var noteEl = host.noteEl;

      // 1. 绘制核心骨架盘面（紫夜主视觉）
      var R1 = 196, R2 = 166, R3 = 130, R4 = 64;
      var starts = QZ.xiuStarts(curMonthObj ? curMonthObj.utc : Date.UTC(s.year, 5, 15, 12, 0));
      var svg = '<svg class="yl-disc" id="retroSvg" viewBox="0 0 420 420" role="img" aria-label="以事溯盘核心骨架盘">';

      for (var i = 0; i < 28; i++) {
        var a0 = starts[i], w = mod(starts[(i + 1) % 28] - a0, 360);
        var isHi = picked && picked.transitXiu === i;
        svg += `<path class="xiu-seg${isHi ? ' on' : ''}" data-xiu="${i}" d="${arcPath(a0, a0 + w, R1, R2)}"/>`;
        if (w >= 5) {
          var np = wheelPt(a0 + w / 2, (R1 + R2) / 2);
          svg += `<text class="xiu-name${isHi ? ' on' : ''}" x="${f1(np[0])}" y="${f1(np[1])}">${QZ.XIU[i].n}</text>`;
        }
      }
      svg += `<circle class="ring-soft" cx="${CX}" cy="${CY}" r="${R1}"/><circle class="ring" cx="${CX}" cy="${CY}" r="${R2}"/>`;

      for (var k = 0; k < 12; k++) {
        var ga0 = k * 30, zhi = mod(10 - k, 12), g = chart.gongs[zhi];
        var isDom = ev.domainZhis.indexOf(zhi) >= 0;
        var isXiao = zhi === ev.base.xiaoxian.zhi;
        var isSunMo = curMonthObj && curMonthObj.sunZhi === zhi;
        svg += `<path class="gong-seg${isDom ? ' focus' : ''}" d="${arcPath(ga0, ga0 + 30, R2, R3)}"/>`;
        var mp = wheelPt(ga0 + 15, (R2 + R3) / 2);
        svg += `<text class="gong-zhi${isDom ? ' focus' : ''}" x="${f1(mp[0])}" y="${f1(mp[1] - 6.5)}">${QZ.ZHI[zhi]}</text>`;
        svg += `<text x="${f1(mp[0])}" y="${f1(mp[1] + 7.2)}" text-anchor="middle" dominant-baseline="central" font-family="var(--font-serif)" font-size="8.8" fill="${isDom ? 'var(--gold)' : isXiao ? 'var(--ink-2)' : 'var(--ink-faint)'}">${g.house}${isXiao ? '·限' : ''}</text>`;
        if (isSunMo) {
          var sp = wheelPt(ga0 + 25, R2 - 9);
          svg += `<text x="${f1(sp[0])}" y="${f1(sp[1])}" text-anchor="middle" dominant-baseline="central" font-family="var(--font-serif)" font-size="8.5" fill="var(--gold)">日</text>`;
        }
      }
      svg += `<circle class="ring" cx="${CX}" cy="${CY}" r="${R3}"/>`;
      svg += `<circle cx="${CX}" cy="${CY}" r="${R4}" fill="var(--paper-elev)" stroke="var(--paper-rule)"/>`;

      svg += '<defs>';
      svg += '<marker id="rArrGold" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M1 1.5 L8.5 5 L1 8.5 Z" fill="var(--gold)"/></marker>';
      svg += '<marker id="rArrRed" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto"><path d="M1 1.5 L8.5 5 L1 8.5 Z" fill="var(--cinnabar)"/></marker>';
      svg += '</defs>';

      var domLordIds = {};
      ev.domainZhis.forEach(function (z) { domLordIds[chart.gongs[z].lord] = true; });
      domLordIds[ev.base.limitLordId] = true;
      var lordCoords = {};

      chart.stars.forEach(function (st) {
        var isCore = !!domLordIds[st.id];
        var pt = wheelPt(st.lon, R3 - 22);
        lordCoords[st.id] = pt;
        var col = WX_VAR[st.wx] || 'var(--ink-1)';
        svg += `<g class="yl-star-node" data-xiu="${st.xiu}" ${isCore ? `data-tether-id="retro-natal-${st.id}"` : ''} transform="translate(${f1(pt[0])},${f1(pt[1])})" opacity="${isCore ? 1 : 0.22}">`;
        if (isCore) {
          svg += `<circle r="14" fill="var(--paper-bg)" stroke="var(--gold)" stroke-width="1.3"/>`;
        }
        svg += `<text class="yl-star-glyph" font-size="13.5" fill="${col}" y="-0.5">${st.s}</text>`;
        svg += '</g>';
      });

      ev.triggers.forEach(function (tr, idx) {
        if (tr.kind === 'daxian') return;
        var pt = wheelPt(tr.transitLon, R4 + 22 + (idx % 2) * 14);
        var isPicked = picked && picked.id === tr.id;
        var targetPt = tr.kind === 'transit_lord' && lordCoords[tr.lordId]
          ? lordCoords[tr.lordId]
          : wheelPt(mod((10 - tr.targetZhi) * 30 + 15, 360), R3 - 4);
        var isNan = tr.role === 'nan';

        if (isPicked) {
          var mx = (pt[0] + targetPt[0]) / 2 * 0.72 + CX * 0.28;
          var my = (pt[1] + targetPt[1]) / 2 * 0.72 + CY * 0.28;
          svg += `<path class="${isNan ? 'yl-flow-ke' : 'yl-flow-sheng'}" marker-end="${isNan ? 'url(#rArrRed)' : 'url(#rArrGold)'}" d="M ${f1(pt[0])} ${f1(pt[1])} Q ${f1(mx)} ${f1(my)} ${f1(targetPt[0])} ${f1(targetPt[1])}"/>`;
        }

        var col = WX_VAR[tr.star.wx] || 'var(--gold)';
        var stroke = isPicked ? (isNan ? 'var(--cinnabar)' : 'var(--gold)') : 'var(--zi-2)';
        svg += `<g class="yl-star-node blind-pickable" data-retro-trigger="${esc(tr.id)}" data-tether-id="retro-tr-${idx}" data-xiu="${tr.transitXiu}" transform="translate(${f1(pt[0])},${f1(pt[1])})">`;
        svg += `<circle r="${isPicked ? 16.5 : 14.5}" fill="var(--paper-deep)" stroke="${stroke}" stroke-width="${isPicked ? 2 : 1.2}"/>`;
        svg += `<text class="yl-star-glyph" font-size="13.5" fill="${col}" y="-0.5">${tr.star.s}</text>`;
        svg += `<text x="12" y="-10" text-anchor="middle" font-family="var(--font-serif)" font-size="9" fill="var(--zi-2)">流</text>`;
        svg += '</g>';
      });

      svg += `<text x="${CX}" y="${CY - 18}" text-anchor="middle" font-family="var(--font-serif)" font-size="10.5" fill="${isFuture ? 'var(--zi-2)' : 'var(--ink-muted)'}">${curMonthObj ? curMonthObj.name + ' · ' : ''}${isFuture ? '前瞻' : '溯盘'} · ${ev.domain.name}</text>`;
      svg += `<text x="${CX}" y="${CY + 7}" text-anchor="middle" font-family="var(--font-num)" font-size="24" font-weight="600" fill="${ev.lowSignal ? 'var(--ink-muted)' : 'var(--gold)'}">${s.year}</text>`;
      svg += `<text x="${CX}" y="${CY + 27}" text-anchor="middle" font-family="var(--font-serif)" font-size="10.5" fill="${ev.lowSignal ? 'var(--ink-faint)' : 'var(--ink-2)'}">${ev.lowSignal ? '核心信号偏弱' : '主干分 ' + ev.score.toFixed(1)}</text>`;
      svg += '</svg>';

      stageEl.innerHTML = svg;

      // 2. 控件：年份选择（含过去与未来 +10 年） + 粗粒度领域 + 锁定提示
      var years = [];
      for (var y = maxYear; y >= minYear; y--) years.push(y);
      ctrlEl.innerHTML = `
        <div class="yl-ctrl-row">
          <label class="yl-inline-label">${isFuture ? '前瞻年份' : '回溯年份'}
            <select id="retroYearSel" class="yl-select" aria-label="选择要回溯或前瞻的年份">
              ${years.map(function (yr) {
                var tag = yr === curYear ? '·今年' : yr > curYear ? '·未来' : '';
                return `<option value="${yr}"${yr === s.year ? ' selected' : ''}>${yr} 年（${yr - chart.input.y}岁${tag}）</option>`;
              }).join('')}
            </select>
          </label>
          <span class="yl-lock-pill" title="已屏蔽边缘杂煞，仅开放行限主、主宫宫主与五星四余核心生克">核心骨架已锁定 · 杂煞屏蔽</span>
        </div>
        <div class="yl-ctrl-row">
          ${Object.keys(NATAL.DOMAINS).map(function (dk) {
            var dm = NATAL.DOMAINS[dk];
            return `<button type="button" class="yl-chip${dk === s.domainKey ? ' on' : ''}" data-domain="${dk}">${dm.name}</button>`;
          }).join('')}
        </div>
        <p class="yl-hint">${esc(ev.domain.desc)}；支持选过去年份回溯核验，亦可选今明与未来年份封存预记。</p>`;

      var rpKey = rPreregKey(chart);
      var rSealed = loadRPreregs()[rpKey] || null;
      var forwardSealHtml = (isFuture || rSealed) ? renderRetroPrereg(s.year, ev.domain.name, curMonthObj, rSealed) : '';

      // 3. 右侧面板：诚实摊手兜底 OR 诱因指认 + 细推到月 + 历史对照组反问 + 未来封存预记
      if (ev.lowSignal) {
        noteEl.innerHTML = `
          <div class="yl-verdict-head">
            <span class="yl-seal">信号不足 · 诚实留白</span>
            <h2 class="yl-verdict-title">${s.year} 年「${ev.domain.name}」核心信号较弱</h2>
          </div>
          <div class="yl-readout">
            <span>行年小限<b>${ev.base.xiaoxian.house}（${QZ.ZHI[ev.base.xiaoxian.zhi]}）</b></span>
            <span>核心信号分<b>${ev.score.toFixed(1)} / 阈值 ${ev.threshold}</b></span>
            <span>杂煞图层<b>已锁定</b></span>
          </div>
          <div class="yl-shrug-box">
            <p class="yl-physics">${esc(ev.honestMessage)}</p>
            ${ev.strongerAlt ? `<div class="yl-shrug-alt">同期信号相对偏重于「${ev.strongerAlt}」，可点此切换核查：<button type="button" class="yl-chip on" id="retroSwitchAlt">改看「${ev.strongerAlt}」</button></div>` : ''}
          </div>
          ${forwardSealHtml}
          <div class="yl-guji-block">
            <div class="yl-guji-head"><span class="yl-guji-src">反附会原则</span></div>
            <p class="yl-guji-sub">宁可诚实承认当前主干模型看不到清晰信号，也不解锁边缘神煞硬凑解释——这正是区分真验与事后画靶的分水岭。</p>
          </div>`;
      } else {
        var cRec = picked ? (loadCalib()[calibKey(chart)] || {}) : {};
        noteEl.innerHTML = `
          <div class="yl-verdict-head">
            <span class="yl-seal ${picked ? 'cinnabar' : (isFuture ? 'zi' : 'gold')}">${picked ? (isFuture ? '历史对照参照' : '对照组校准') : (isFuture ? '前瞻检视' : '指认诱因')}</span>
            <h2 class="yl-verdict-title">${s.year} 年「${ev.domain.name}」${isFuture ? '结构前瞻' : '结构检视'}</h2>
          </div>
          <div class="yl-readout">
            <span>行年小限<b>${ev.base.xiaoxian.house}（${QZ.ZHI[ev.base.xiaoxian.zhi]}）</b></span>
            <span>领域主宫<b>${ev.primaryGong.house}（宫主${ev.primaryLord.n}）</b></span>
            <span>核心分<b>${ev.score.toFixed(1)}</b></span>
          </div>
          ${moData ? renderMonthStrip(moData, s.activeMonth) : ''}
          <div class="yl-section">
            <span class="yl-section-label">第一步 · ${isFuture ? '点选该年主要触发因子，调取历史相似年份对照' : '指认你怀疑的盘面诱因（仅限主干）'}</span>
            <div class="yl-actor-list">
              ${ev.triggers.map(function (tr) {
                var on = picked && picked.id === tr.id;
                return `<button type="button" class="yl-actor-btn${on ? ' picked ' + (tr.role === 'nan' ? 'cinnabar' : 'gold') : ''}" data-retro-trigger="${esc(tr.id)}">
                  <b>${esc(tr.title)}</b>
                  <span>权重 +${tr.weight.toFixed(1)}${on ? ' · 已选中' : ' · 点此调对照组'}</span>
                </button>`;
              }).join('')}
            </div>
          </div>
          ${picked ? renderControlSection(s.year, ev, picked, ctrlResult, cRec, isFuture) : `
          <p class="yl-imagery">${isFuture ? `点选上方或左侧盘面上的一条触发因子，系统将从你的历史年份中检索出现相似流年相位的<strong>对照组年份</strong>，帮你借过去校准未来预期。` : `请先在上方或左侧盘面上点选一条你怀疑触发当年「${ev.domain.name}」事件的盘面诱因，系统将自动检索近十余年出现相似流年相位的<strong>对照组年份</strong>，向你发起反附会核验。`}</p>`}
          ${forwardSealHtml}`;
      }

      // 4. 同步天幕
      var focusLon, focusXiu, skyPlanets = [], tetherObj = null;
      if (picked && picked.transitLon != null) {
        focusLon = picked.transitLon;
        focusXiu = picked.transitXiu;
        skyPlanets.push({
          id: 'retro-picked',
          label: '流年' + picked.star.n,
          shortLabel: picked.star.s,
          wx: picked.star.wx,
          lon: picked.transitLon,
          lat: 0,
          haloScale: picked.role === 'nan' ? 1.45 : 1.25
        });
        var tIdx = ev.triggers.indexOf(picked);
        tetherObj = {
          selector: `[data-tether-id="retro-tr-${tIdx}"]`,
          xiuIdx: focusXiu,
          planetId: 'retro-picked',
          tone: picked.role === 'nan' ? 'cinnabar' : 'gold'
        };
      } else {
        focusLon = ev.primaryLord.lon;
        focusXiu = ev.primaryLord.xiu;
        skyPlanets.push({
          id: 'retro-lord',
          label: ev.primaryLord.n + '（' + ev.primaryGong.house + '主）',
          shortLabel: ev.primaryLord.s,
          wx: ev.primaryLord.wx,
          lon: ev.primaryLord.lon,
          lat: 0,
          haloScale: 1.2
        });
        tetherObj = {
          selector: `[data-tether-id="retro-natal-${ev.primaryLord.id}"]`,
          xiuIdx: focusXiu,
          planetId: 'retro-lord',
          tone: 'gold'
        };
      }

      host.skyDome.setState({
        mode: 'ecliptic',
        utc: curMonthObj ? curMonthObj.utc : Date.UTC(s.year, 5, 15, 12, 0),
        targetLon: focusLon,
        activeXiu: focusXiu,
        highlightXius: [focusXiu],
        planets: skyPlanets,
        sun: null
      });
      host.setSkyCaption(`<b>${QZ.XIU[focusXiu].full}宿</b> · ${s.year} 年溯盘「${ev.domain.name}」${picked ? ' · 对照组检验：' + picked.title : ''}`);
      host.setActiveTether(tetherObj);

      bindEvents(chart, ev);
    }

    function renderMonthStrip(moData, activeMonth) {
      var cur = moData.months[(activeMonth || 1) - 1] || moData.months[0];
      return `
        <div class="yl-month-box" aria-label="目标年份十二月双维领域引动节律">
          <div class="yl-month-head">
            <span class="yl-section-label">细推到月 · 活跃度与恩难拆解</span>
            <span class="yl-month-peak">高峰月：${esc(moData.peakLabel)}</span>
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
              return `<button type="button" class="${cls}" data-retro-month="${m.month}" title="${m.name}（${m.jieqi}）· ${m.qualityLabel} · 活跃 ${m.activityScore.toFixed(1)}（托底 ${m.supportScore.toFixed(1)} / 实压 ${m.pressureScore.toFixed(1)}）">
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

    function renderRetroPrereg(year, domainName, curMonthObj, sealedRec) {
      var moTxt = curMonthObj ? curMonthObj.name : '全年';
      if (sealedRec) {
        var vm = VERDICT_META[sealedRec.verdict || 'pending'] || VERDICT_META.pending;
        return `
          <div class="yl-prereg-box" id="retroPreregBox">
            <div class="yl-prereg-head">
              <b>先写后验 · ${year} 年 ${esc(moTxt)}「${esc(domainName)}」封存预记</b>
              <span class="yl-prereg-stamp${sealedRec.verdict && sealedRec.verdict !== 'pending' ? ' verified' : ''}">已封存 · ${esc(sealedRec.sealedAt)}</span>
            </div>
            <div class="yl-prereg-sealed">
              <p>${esc(sealedRec.text)}</p>
            </div>
            <div class="yl-prereg-head">
              <b>事后核验（到期回来对照）</b>
              <button type="button" class="yl-chip" id="retroUnsealBtn" style="padding:2px 8px;font-size:11.5px">撤回重封</button>
            </div>
            <div class="yl-verdict-pills">
              ${Object.keys(VERDICT_META).map(function (vk) {
                var item = VERDICT_META[vk];
                var on = (sealedRec.verdict || 'pending') === vk;
                return `<button type="button" class="yl-vpill${on ? ' on ' + item.cls : ''}" data-retro-verdict="${vk}">${item.label}</button>`;
              }).join('')}
            </div>
            <textarea id="retroActualIn" rows="2" placeholder="待这段时间过去后，记下实际发生的情况与事前封存对照…">${esc(sealedRec.actual || '')}</textarea>
            <span class="yl-reflect-status" id="retroPreregStat">${sealedRec.verifiedAt ? `最近核验：${esc(sealedRec.verifiedAt)}（${vm.label}）` : '仅存本机，自动保存'}</span>
          </div>`;
      }
      return `
        <div class="yl-prereg-box" id="retroPreregBox">
          <div class="yl-prereg-head">
            <b>先写后验 · 封存 ${year} 年 ${esc(moTxt)}「${esc(domainName)}」事前预记</b>
            <span class="yl-prereg-stamp">未封存</span>
          </div>
          <textarea id="retroPreregIn" rows="2" placeholder="结合当月双色引动与历史对照组，记下你对 ${year} 年 ${esc(moTxt)}「${esc(domainName)}」的观察预期…">${esc(s.draftPrereg)}</textarea>
          <div class="yl-prereg-actions">
            <span class="yl-reflect-status" id="retroPreregStat">封存后自动打时间戳锁定原文，仅存本机</span>
            <button type="button" class="yl-chip on" id="retroSealBtn">封存预记（写入时间戳）</button>
          </div>
        </div>`;
    }

    function renderControlSection(year, ev, picked, ctrlResult, cRec, isFuture) {
      var ctrls = ctrlResult.controls;
      var tPeaks = ev.monthly && ev.monthly.peaks.length ? ev.monthly.peaks.map(function (p) { return p.month + '月'; }).join('、') : '—';
      var tableHtml = ctrls.length ? `
        <div class="yl-ctrl-grid">
          <div class="yl-ctrl-col target">
            <div class="yl-ctrl-head"><b>${year} 年</b><span>${isFuture ? '前瞻年' : '目标年'}（${ev.base.age}岁）</span></div>
            <p><em>行年小限：</em>${ev.base.xiaoxian.house}（${QZ.ZHI[ev.base.xiaoxian.zhi]}）</p>
            <p><em>洞微大限：</em>${ev.base.daxian.house}</p>
            <p><em>高峰月：</em>${tPeaks}</p>
            <p><em>恩星救应：</em>${ev.base.hasEnRescue ? '有恩星照拂' : '无明显救应'}</p>
            <p><em>因子：</em>${esc(picked.title)}</p>
          </div>
          ${ctrls.map(function (c) {
            var cPeaks = c.monthly && c.monthly.peaks.length ? c.monthly.peaks.map(function (p) { return p.month + '月'; }).join('、') : '—';
            return `<div class="yl-ctrl-col">
              <div class="yl-ctrl-head"><b>${c.year} 年</b><span>历史对照（${c.age}岁）</span></div>
              <p><em>行年小限：</em>${c.base.xiaoxian.house}（${QZ.ZHI[c.base.xiaoxian.zhi]}）</p>
              <p><em>洞微大限：</em>${c.base.daxian.house}</p>
              <p><em>高峰月：</em>${cPeaks}</p>
              <p><em>恩星救应：</em>${c.base.hasEnRescue ? '有恩星照拂' : '无明显救应'}</p>
              <p><em>相似流年：</em>${esc(c.matchReason)}</p>
            </div>`;
          }).join('')}
        </div>` : '';

      return `
        <div class="yl-guji-block ink-fade">
          <div class="yl-guji-head">
            <span class="yl-guji-src">第二步 · ${isFuture ? '历史对照组参照（借过去校准未来）' : '对照组年份反问（反附会核验）'}</span>
          </div>
          <p class="yl-physics">${esc(ctrlResult.question)}</p>
          ${tableHtml}
          ${ctrls.length ? `<ul class="yl-diff-list">${ctrls[0].diffs.map(function (d) { return `<li>${esc(d)}</li>`; }).join('')}</ul>` : ''}
        </div>
        ${isFuture ? '' : `
        <div class="yl-reflect-box">
          <div class="yl-ctrl-row" style="justify-content:flex-start">
            <button type="button" class="yl-chip${cRec.verdict === 'same' ? ' on' : ''}" data-calib-v="same">对照年亦有相似经历</button>
            <button type="button" class="yl-chip${cRec.verdict === 'diff' ? ' on' : ''}" data-calib-v="diff">对照年风平浪静（差异在限主/恩星）</button>
          </div>
          <textarea id="retroNoteIn" rows="2" placeholder="记下你对比两年的复盘心得（仅存本机）…">${esc(cRec.note || '')}</textarea>
        </div>`}`;
    }

    function bindEvents(chart, ev) {
      var svgEl = document.getElementById('retroSvg');
      if (svgEl) {
        host.bindHoverTether(svgEl);
        svgEl.addEventListener('click', function (e) {
          var t = e.target.closest('[data-retro-trigger]');
          if (t) {
            s.pickedTriggerId = t.dataset.retroTrigger;
            render();
          }
        });
      }

      var ySel = document.getElementById('retroYearSel');
      if (ySel) {
        ySel.onchange = function () {
          s.year = +ySel.value;
          s.pickedTriggerId = null;
          s.activeMonth = null;
          s.draftPrereg = '';
          render();
        };
      }

      host.ctrlEl.querySelectorAll('[data-domain]').forEach(function (btn) {
        btn.onclick = function () {
          s.domainKey = btn.dataset.domain;
          s.pickedTriggerId = null;
          s.activeMonth = null;
          s.draftPrereg = '';
          render();
        };
      });

      host.noteEl.querySelectorAll('[data-retro-month]').forEach(function (btn) {
        btn.onclick = function () {
          s.activeMonth = +btn.dataset.retroMonth;
          s.draftPrereg = '';
          render();
        };
      });

      host.noteEl.querySelectorAll('[data-retro-trigger]').forEach(function (btn) {
        btn.onclick = function () {
          s.pickedTriggerId = btn.dataset.retroTrigger;
          render();
        };
      });

      var altBtn = document.getElementById('retroSwitchAlt');
      if (altBtn && ev.strongerAlt) {
        altBtn.onclick = function () {
          var foundKey = Object.keys(NATAL.DOMAINS).find(function (k) { return NATAL.DOMAINS[k].name === ev.strongerAlt; });
          if (foundKey) {
            s.domainKey = foundKey;
            s.pickedTriggerId = null;
            s.activeMonth = null;
            render();
          }
        };
      }

      host.noteEl.querySelectorAll('[data-calib-v]').forEach(function (btn) {
        btn.onclick = function () {
          saveCalib(calibKey(chart), { verdict: btn.dataset.calibV });
          render();
        };
      });

      var ta = document.getElementById('retroNoteIn');
      if (ta) {
        ta.oninput = function () {
          saveCalib(calibKey(chart), { note: ta.value });
        };
      }

      // Phase 3 未来封存预记 + 核验
      var rpKey = rPreregKey(chart);
      var rPreIn = document.getElementById('retroPreregIn');
      if (rPreIn) {
        rPreIn.oninput = function () { s.draftPrereg = rPreIn.value; };
      }
      var rSealBtn = document.getElementById('retroSealBtn');
      if (rSealBtn && rPreIn) {
        rSealBtn.onclick = function () {
          var txt = rPreIn.value.trim();
          if (!txt) {
            var st = document.getElementById('retroPreregStat');
            if (st) st.textContent = '请先写下你的事前预期再封存';
            rPreIn.focus();
            return;
          }
          saveRPrereg(rpKey, {
            year: s.year,
            month: s.activeMonth || 0,
            domainKey: s.domainKey,
            text: txt,
            sealedAt: nowStamp(),
            verdict: 'pending',
            actual: '',
            verifiedAt: null
          });
          s.draftPrereg = '';
          render();
        };
      }
      var rUnsealBtn = document.getElementById('retroUnsealBtn');
      if (rUnsealBtn) {
        rUnsealBtn.onclick = function () {
          var old = loadRPreregs()[rpKey];
          s.draftPrereg = old ? old.text : '';
          saveRPrereg(rpKey, null);
          render();
        };
      }
      host.noteEl.querySelectorAll('[data-retro-verdict]').forEach(function (btn) {
        btn.onclick = function () {
          var rec = loadRPreregs()[rpKey];
          if (!rec) return;
          rec.verdict = btn.dataset.retroVerdict;
          rec.verifiedAt = nowStamp();
          saveRPrereg(rpKey, rec);
          render();
        };
      });
      var rActIn = document.getElementById('retroActualIn');
      if (rActIn) {
        rActIn.oninput = function () {
          var rec = loadRPreregs()[rpKey];
          if (!rec) return;
          rec.actual = rActIn.value;
          rec.verifiedAt = nowStamp();
          saveRPrereg(rpKey, rec);
          var st = document.getElementById('retroPreregStat');
          if (st) st.textContent = `最近核验：${rec.verifiedAt}（已存本机）`;
        };
      }
    }

    return { render: render };
  }

  root.QZ_RETRO_UI = createRetroUI;
})(this);
