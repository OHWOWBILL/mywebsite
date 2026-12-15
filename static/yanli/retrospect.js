/* =========================================================
   观象演理台 · Phase 3 模块 C「带对照组的以事溯盘」（反附会校准器）
   ---------------------------------------------------------
   三大防附会机制：
     1. 核心骨架锁定：只开放【行限主 + 目标领域主宫/宫主 + 流年主星守冲 + 五行生克恩难】，
        默认锁死边缘神煞，杜绝硬拼解释；
     2. 诚实摊手兜底：核心信号低于阈值时明确提示「信号较弱，或在模型分辨率之外」，
        绝不强行编造理由；
     3. 对照组年份反问：用户指认某个诱因后，自动从过去十余年真实星历中检索出现相似
        流年相位但行限/恩星不同的 1～2 个对照组年份，并排对比并反问。
   ========================================================= */
(function (root) {
  'use strict';

  var QZ = root.QZ;
  var NATAL = root.QZ_NATAL;
  var RAD = Math.PI / 180;
  var CX = 210, CY = 210;
  var WX_VAR = { '木': 'var(--wx-mu)', '火': 'var(--wx-huo)', '土': 'var(--wx-tu)', '金': 'var(--wx-jin)', '水': 'var(--wx-shui)' };
  var LS_CALIB = 'yanli.retro.calib.v1';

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
  function loadCalib() { try { return JSON.parse(localStorage.getItem(LS_CALIB) || '{}'); } catch (e) { return {}; } }
  function saveCalib(key, patch) {
    try {
      var all = loadCalib();
      all[key] = Object.assign({}, all[key] || {}, patch);
      localStorage.setItem(LS_CALIB, JSON.stringify(all));
    } catch (e) {}
  }

  function createRetroUI(host) {
    var s = {
      year: 2023,
      domainKey: 'career',
      pickedTriggerId: null,
      lastChartKey: ''
    };

    function calibKey(chart) {
      var i = chart.input;
      return `${i.y}-${i.mo}-${i.d}|${s.year}|${s.domainKey}|${s.pickedTriggerId || ''}`;
    }

    function render() {
      var chart = host.getChart();
      if (!chart) return;
      var cKey = `${chart.utc}|${chart.input.lat}|${chart.input.lon}|${chart.luoji}`;
      var minYear = Math.min(2025, chart.input.y + 1);
      var maxYear = 2025;
      if (cKey !== s.lastChartKey) {
        s.lastChartKey = cKey;
        s.year = Math.max(minYear, Math.min(maxYear, 2023));
        s.pickedTriggerId = null;
      }
      if (s.year < minYear) s.year = minYear;
      if (s.year > maxYear) s.year = maxYear;

      var ev = NATAL.evalDomainYear(chart, s.year, s.domainKey);
      var picked = ev.triggers.find(function (t) { return t.id === s.pickedTriggerId; }) || null;
      var ctrlResult = (!ev.lowSignal && picked)
        ? NATAL.findControlYears(chart, s.year, s.domainKey, picked, 2026)
        : null;

      var stageEl = host.stageEl;
      var ctrlEl = host.ctrlEl;
      var noteEl = host.noteEl;

      // 1. 绘制核心骨架盘面（仅展示目标领域宫位、行限宫、宫主星与核心流年引动星）
      var R1 = 196, R2 = 166, R3 = 132, R4 = 64;
      var starts = QZ.xiuStarts(Date.UTC(s.year, 5, 15, 12, 0));
      var svg = '<svg class="yl-disc" id="retroSvg" viewBox="0 0 420 420" role="img" aria-label="以事溯盘核心骨架盘">';

      // 二十八宿外环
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

      // 十二宫：标出目标领域主宫 + 当年洞微大限宫
      for (var k = 0; k < 12; k++) {
        var ga0 = k * 30, zhi = mod(10 - k, 12), g = chart.gongs[zhi];
        var isDom = ev.domainZhis.indexOf(zhi) >= 0;
        var isLim = zhi === ev.base.daxian.zhi;
        svg += `<path class="gong-seg${isDom ? ' focus' : ''}" d="${arcPath(ga0, ga0 + 30, R2, R3)}"/>`;
        var zp = wheelPt(ga0 + 15, R2 - 12);
        var hp = wheelPt(ga0 + 15, R3 + 11);
        svg += `<text class="gong-zhi${isDom ? ' focus' : ''}" x="${f1(zp[0])}" y="${f1(zp[1])}">${QZ.ZHI[zhi]}</text>`;
        svg += `<text x="${f1(hp[0])}" y="${f1(hp[1])}" text-anchor="middle" dominant-baseline="central" font-family="var(--font-serif)" font-size="9.5" fill="${isDom ? 'var(--gold)' : isLim ? 'var(--ink-2)' : 'var(--ink-faint)'}">${g.house}${isLim ? '·限' : ''}</text>`;
      }
      svg += `<circle class="ring" cx="${CX}" cy="${CY}" r="${R3}"/>`;
      svg += `<circle cx="${CX}" cy="${CY}" r="${R4}" fill="rgba(22,19,17,0.82)" stroke="var(--paper-rule)"/>`;

      svg += '<defs>';
      svg += '<marker id="rArrGold" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M1 1.5 L8.5 5 L1 8.5 Z" fill="var(--gold)"/></marker>';
      svg += '<marker id="rArrRed" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto"><path d="M1 1.5 L8.5 5 L1 8.5 Z" fill="var(--cinnabar)"/></marker>';
      svg += '</defs>';

      // 绘制原局领域宫主星（其余原局星淡化，体现核心骨架锁定）
      var domLordIds = {};
      ev.domainZhis.forEach(function (z) { domLordIds[chart.gongs[z].lord] = true; });
      domLordIds[ev.base.limitLordId] = true;
      var lordCoords = {};

      chart.stars.forEach(function (st) {
        var isCore = !!domLordIds[st.id];
        var pt = wheelPt(st.lon, R3 - 22);
        lordCoords[st.id] = pt;
        var col = WX_VAR[st.wx] || 'var(--ink-1)';
        svg += `<g class="yl-star-node" data-xiu="${st.xiu}" ${isCore ? `data-tether-id="retro-natal-${st.id}"` : ''} transform="translate(${f1(pt[0])},${f1(pt[1])})" opacity="${isCore ? 1 : 0.2}">`;
        if (isCore) {
          svg += `<circle r="14" fill="rgba(24,20,18,0.92)" stroke="var(--gold)" stroke-width="1.3"/>`;
        }
        svg += `<text class="yl-star-glyph" font-size="13.5" fill="${col}" y="-0.5">${st.s}</text>`;
        svg += '</g>';
      });

      // 绘制本年流年触发星（可点击指认）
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
        var stroke = isPicked ? (isNan ? 'var(--cinnabar)' : 'var(--gold)') : 'var(--ink-2)';
        svg += `<g class="yl-star-node blind-pickable" data-retro-trigger="${esc(tr.id)}" data-tether-id="retro-tr-${idx}" data-xiu="${tr.transitXiu}" transform="translate(${f1(pt[0])},${f1(pt[1])})">`;
        svg += `<circle r="${isPicked ? 16.5 : 14.5}" fill="rgba(30,22,20,0.96)" stroke="${stroke}" stroke-width="${isPicked ? 2 : 1.2}"/>`;
        svg += `<text class="yl-star-glyph" font-size="13.5" fill="${col}" y="-0.5">${tr.star.s}</text>`;
        svg += `<text x="12" y="-10" text-anchor="middle" font-family="var(--font-serif)" font-size="9" fill="var(--gold)">流</text>`;
        svg += '</g>';
      });

      // 盘心读数
      svg += `<text x="${CX}" y="${CY - 18}" text-anchor="middle" font-family="var(--font-serif)" font-size="11" fill="var(--ink-muted)">溯盘 · ${ev.domain.name}</text>`;
      svg += `<text x="${CX}" y="${CY + 7}" text-anchor="middle" font-family="var(--font-num)" font-size="24" font-weight="600" fill="${ev.lowSignal ? 'var(--ink-muted)' : 'var(--gold)'}">${s.year}</text>`;
      svg += `<text x="${CX}" y="${CY + 27}" text-anchor="middle" font-family="var(--font-serif)" font-size="10.5" fill="${ev.lowSignal ? 'var(--ink-faint)' : 'var(--ink-2)'}">${ev.lowSignal ? '核心信号偏弱' : '主干分 ' + ev.score.toFixed(1)}</text>`;
      svg += '</svg>';

      stageEl.innerHTML = svg;

      // 2. 下方控件：选择任意过去年份 + 粗粒度领域标签 + 核心骨架锁定提示
      var years = [];
      for (var y = maxYear; y >= minYear; y--) years.push(y);
      ctrlEl.innerHTML = `
        <div class="yl-ctrl-row">
          <label class="yl-inline-label">回溯年份
            <select id="retroYearSel" class="yl-select" aria-label="选择要回溯的过去年份">
              ${years.map(function (yr) { return `<option value="${yr}"${yr === s.year ? ' selected' : ''}>${yr} 年（${yr - chart.input.y}岁）</option>`; }).join('')}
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
        <p class="yl-hint">${esc(ev.domain.desc)}；若信号不足系统将诚实提示，绝不强行附会。</p>`;

      // 3. 右侧面板：诚实摊手兜底 OR 诱因指认 + 对照组年份反问
      if (ev.lowSignal) {
        noteEl.innerHTML = `
          <div class="yl-verdict-head">
            <span class="yl-seal">信号不足 · 诚实留白</span>
            <h2 class="yl-verdict-title">${s.year} 年「${ev.domain.name}」核心信号较弱</h2>
          </div>
          <div class="yl-readout">
            <span>大限<b>${ev.base.daxian.house}（${QZ.ZHI[ev.base.daxian.zhi]}）</b></span>
            <span>核心信号分<b>${ev.score.toFixed(1)} / 阈值 ${ev.threshold}</b></span>
            <span>杂煞图层<b>已锁定</b></span>
          </div>
          <div class="yl-shrug-box">
            <p class="yl-physics">${esc(ev.honestMessage)}</p>
            ${ev.strongerAlt ? `<div class="yl-shrug-alt">同期信号相对偏重于「${ev.strongerAlt}」，可点此切换核查：<button type="button" class="yl-chip on" id="retroSwitchAlt">改看「${ev.strongerAlt}」</button></div>` : ''}
          </div>
          <div class="yl-guji-block">
            <div class="yl-guji-head"><span class="yl-guji-src">反附会原则</span></div>
            <p class="yl-guji-sub">宁可诚实承认当前主干模型看不到清晰信号，也不解锁边缘神煞硬凑解释——这正是区分真验与事后画靶的分水岭。</p>
          </div>`;
      } else {
        var cRec = picked ? (loadCalib()[calibKey(chart)] || {}) : {};
        noteEl.innerHTML = `
          <div class="yl-verdict-head">
            <span class="yl-seal ${picked ? 'cinnabar' : 'gold'}">${picked ? '对照组校准' : '指认诱因'}</span>
            <h2 class="yl-verdict-title">${s.year} 年「${ev.domain.name}」结构检视</h2>
          </div>
          <div class="yl-readout">
            <span>洞微大限<b>${ev.base.daxian.house}（限主${ev.base.limitLord.n}）</b></span>
            <span>领域主宫<b>${ev.primaryGong.house}（宫主${ev.primaryLord.n}）</b></span>
            <span>核心分<b>${ev.score.toFixed(1)}</b></span>
          </div>
          <div class="yl-section">
            <span class="yl-section-label">第一步 · 指认你怀疑的盘面诱因（仅限主干）</span>
            <div class="yl-actor-list">
              ${ev.triggers.map(function (tr) {
                var on = picked && picked.id === tr.id;
                return `<button type="button" class="yl-actor-btn${on ? ' picked ' + (tr.role === 'nan' ? 'cinnabar' : 'gold') : ''}" data-retro-trigger="${esc(tr.id)}">
                  <b>${esc(tr.title)}</b>
                  <span>权重 +${tr.weight.toFixed(1)}${on ? ' · 已指认' : ' · 点此调对照组'}</span>
                </button>`;
              }).join('')}
            </div>
          </div>
          ${picked ? renderControlSection(s.year, ev, picked, ctrlResult, cRec) : `
          <p class="yl-imagery">请先在上方或左侧盘面上点选一条你认为可能触发当年「${ev.domain.name}」事件的盘面诱因，系统将自动检索过去十余年里出现相似流年相位的<strong>对照组年份</strong>，向你发起反附会核验。</p>`}`;
      }

      // 4. 同步上方真实天幕与「天人连线」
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
        utc: Date.UTC(s.year, 5, 15, 12, 0),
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

    function renderControlSection(year, ev, picked, ctrlResult, cRec) {
      var ctrls = ctrlResult.controls;
      var tableHtml = ctrls.length ? `
        <div class="yl-ctrl-grid">
          <div class="yl-ctrl-col target">
            <div class="yl-ctrl-head"><b>${year} 年</b><span>目标年（${ev.base.age}岁）</span></div>
            <p><em>大限：</em>${ev.base.daxian.house}（${QZ.ZHI[ev.base.daxian.zhi]}·${ev.base.limitLord.n}主）</p>
            <p><em>小限：</em>${ev.base.xiaoxian.house}（${QZ.ZHI[ev.base.xiaoxian.zhi]}）</p>
            <p><em>恩星救应：</em>${ev.base.hasEnRescue ? '有恩星照拂' : '无明显恩星救应'}</p>
            <p><em>诱因：</em>${esc(picked.title)}</p>
          </div>
          ${ctrls.map(function (c) {
            return `<div class="yl-ctrl-col">
              <div class="yl-ctrl-head"><b>${c.year} 年</b><span>对照组（${c.age}岁）</span></div>
              <p><em>大限：</em>${c.base.daxian.house}（${QZ.ZHI[c.base.daxian.zhi]}·${c.base.limitLord.n}主）</p>
              <p><em>小限：</em>${c.base.xiaoxian.house}（${QZ.ZHI[c.base.xiaoxian.zhi]}）</p>
              <p><em>恩星救应：</em>${c.base.hasEnRescue ? '有恩星照拂' : '无明显恩星救应'}</p>
              <p><em>相似流年：</em>${esc(c.matchReason)}</p>
            </div>`;
          }).join('')}
        </div>` : '';

      return `
        <div class="yl-guji-block ink-fade">
          <div class="yl-guji-head">
            <span class="yl-guji-src">第二步 · 对照组年份反问（反附会核验）</span>
          </div>
          <p class="yl-physics">${esc(ctrlResult.question)}</p>
          ${tableHtml}
          ${ctrls.length ? `<ul class="yl-diff-list">${ctrls[0].diffs.map(function (d) { return `<li>${esc(d)}</li>`; }).join('')}</ul>` : ''}
        </div>
        <div class="yl-reflect-box">
          <div class="yl-ctrl-row" style="justify-content:flex-start">
            <button type="button" class="yl-chip${cRec.verdict === 'same' ? ' on' : ''}" data-calib-v="same">对照年亦有相似经历</button>
            <button type="button" class="yl-chip${cRec.verdict === 'diff' ? ' on' : ''}" data-calib-v="diff">对照年风平浪静（差异在限主/恩星）</button>
          </div>
          <textarea id="retroNoteIn" rows="2" placeholder="记下你对比两年的复盘心得（仅存本机）…">${esc(cRec.note || '')}</textarea>
        </div>`;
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
          render();
        };
      }

      host.ctrlEl.querySelectorAll('[data-domain]').forEach(function (btn) {
        btn.onclick = function () {
          s.domainKey = btn.dataset.domain;
          s.pickedTriggerId = null;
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
    }

    return { render: render };
  }

  root.QZ_RETRO_UI = createRetroUI;
})(this);
