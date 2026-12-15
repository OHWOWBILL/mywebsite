/* =========================================================
   观象演理台 · Phase 2 模块 B「以盘盲推」（真实生辰的苏格拉底探案）
   ---------------------------------------------------------
   流程（严格不可跳过，必须亲手在宣纸盘面上操作）：
     · 后台静默调用 QZ.chart 与 QZ_NATAL.scanPastTenYears 锁定过去 10 年最清晰
       的 1～2 个目标年份，全程隐藏断语；
     · Step 1：盘面淡化无关星曜，仅高亮当年行限宫，请用户在盘上亲手点出该宫宫主星；
     · Step 2：宫主连线亮起，请用户在盘上亲手勾选对其产生核心作用的难星/恩星，
               每选对一步，宣纸盘面即时绘出生克受力弧线，上方天幕同步点亮星官与天人连线；
     · Step 3：逻辑链拼合后输出留白「象意光谱卡」（领域 + 力学体感 + 开放词云），
               附本地持久化复盘笔记框。
   ========================================================= */
(function (root) {
  'use strict';

  var QZ = root.QZ;
  var NATAL = root.QZ_NATAL;
  var SKY_DATA = root.QZ_SKY_DATA;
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

  // 通用：把本命/流年星曜排开避免在盘面重叠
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
      targetIdx: 0,
      step: 1,              // 1: 选宫主星, 2: 选恩/难星, 3: 象意光谱卡
      foundActors: [],      // 已点对的 keyActors key 列表
      feedback: '',         // 苏格拉底纠错/肯定提示
      feedbackTone: '',     // 'warn' | 'good'
      lastChartKey: ''
    };

    function resetProgress() {
      s.step = 1;
      s.foundActors = [];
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
        s.targetIdx = 0;
        resetProgress();
      }

      if (!chart || !scan || !scan.targets.length) return;
      if (s.targetIdx >= scan.targets.length) s.targetIdx = 0;
      var T = scan.targets[s.targetIdx];

      // 整理 Step 2 候选星（真实关键作用星 + 2 颗干扰星）
      var step2Pool = T.keyActors.concat(T.distractors);
      var step2ByKey = {};
      step2Pool.forEach(function (a) { step2ByKey[a.key] = a; });
      var foundMap = {};
      s.foundActors.forEach(function (k) { foundMap[k] = true; });

      var stageEl = host.stageEl;
      var ctrlEl = host.ctrlEl;
      var noteEl = host.noteEl;

      // 1. 绘制宣纸盲推盘面（SVG 420×420）
      var R1 = 196, R2 = 166, R3 = 132, R4 = 64;
      var starts = QZ.xiuStarts(chart.utc);
      var svg = '<svg class="yl-disc" id="blindSvg" viewBox="0 0 420 420" role="img" aria-label="七政以盘盲推探案盘">';

      // 外圈二十八宿（极简淡线）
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

      // 十二宫环：高亮当年洞微大限宫（盲推不直接写死宫主名）
      var limitZhi = T.daxian.zhi;
      var limitMidLon = mod((10 - limitZhi) * 30 + 15, 360);
      var limitAnchor = wheelPt(limitMidLon, R3 - 4);

      for (var k = 0; k < 12; k++) {
        var ga0 = k * 30, zhi = mod(10 - k, 12), g = chart.gongs[zhi];
        var isLim = zhi === limitZhi;
        var isXiao = zhi === T.xiaoxian.zhi && zhi !== limitZhi;
        svg += `<path class="gong-seg${isLim ? ' focus' : ''}" d="${arcPath(ga0, ga0 + 30, R2, R3)}"/>`;
        var zp = wheelPt(ga0 + 15, R2 - 12);
        var hp = wheelPt(ga0 + 15, R3 + 11);
        svg += `<text class="gong-zhi${isLim ? ' focus' : ''}" x="${f1(zp[0])}" y="${f1(zp[1])}">${QZ.ZHI[zhi]}</text>`;
        svg += `<text x="${f1(hp[0])}" y="${f1(hp[1])}" text-anchor="middle" dominant-baseline="central" font-family="var(--font-serif)" font-size="9.5" fill="${isLim ? 'var(--gold)' : isXiao ? 'var(--ink-2)' : 'var(--ink-faint)'}">${isLim ? g.house + '·限' : g.house}</text>`;
      }
      svg += `<circle class="ring" cx="${CX}" cy="${CY}" r="${R3}"/>`;
      svg += `<circle cx="${CX}" cy="${CY}" r="${R4}" fill="rgba(22,19,17,0.8)" stroke="var(--paper-rule)"/>`;

      // 箭头定义
      svg += '<defs>';
      svg += '<marker id="bArrGold" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M1 1.5 L8.5 5 L1 8.5 Z" fill="var(--gold)"/></marker>';
      svg += '<marker id="bArrRed" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto"><path d="M1 1.5 L8.5 5 L1 8.5 Z" fill="var(--cinnabar)"/></marker>';
      svg += '</defs>';

      // 准备本命星布局
      var natalItems = spreadPositions(chart.stars.map(function (st) {
        return { id: st.id, lon: st.lon, st: st };
      }), 13);
      var natalPos = {};
      natalItems.forEach(function (it) { natalPos[it.id] = wheelPt(it.pos, R3 - 24); });

      // Step 2 & 3：绘出「大限宫 → 宫主星」连线 + 已找到的作用星受力箭头
      var lordPt = natalPos[T.limitLordId];
      if (s.step >= 2 && lordPt) {
        svg += `<path d="M ${f1(limitAnchor[0])} ${f1(limitAnchor[1])} Q ${CX} ${CY} ${f1(lordPt[0])} ${f1(lordPt[1])}" fill="none" stroke="var(--gold)" stroke-width="1.4" stroke-dasharray="4 4" opacity="0.72"/>`;
      }

      // 准备流年候选星坐标（按黄经错开，放在更内侧一环，与原局星清晰区分）
      var transitCandidates = spreadPositions(step2Pool.filter(function (a) { return a.source === 'transit'; }), 22);
      var transitPos = {};
      transitCandidates.forEach(function (a, idx) {
        var pt = wheelPt(a.pos, R4 + 24 + (idx % 2) * 10);
        transitPos[a.key] = pt;
      });

      // 绘制已选对的受力箭头
      T.keyActors.forEach(function (act) {
        if (!foundMap[act.key]) return;
        var fromPt = act.source === 'transit' ? transitPos[act.key] : natalPos[act.id];
        var toPt = lordPt || limitAnchor;
        if (!fromPt || !toPt) return;
        var cls = act.role === 'en' ? 'yl-flow-sheng' : 'yl-flow-ke';
        var mk = act.role === 'en' ? 'url(#bArrGold)' : 'url(#bArrRed)';
        var mx = (fromPt[0] + toPt[0]) / 2 * 0.72 + CX * 0.28;
        var my = (fromPt[1] + toPt[1]) / 2 * 0.72 + CY * 0.28;
        svg += `<path class="${cls}" marker-end="${mk}" d="M ${f1(fromPt[0])} ${f1(fromPt[1])} Q ${f1(mx)} ${f1(my)} ${f1(toPt[0])} ${f1(toPt[1])}"/>`;
      });

      // 绘制本命星曜节点
      natalItems.forEach(function (it) {
        var st = it.st, pt = natalPos[st.id], col = WX_VAR[st.wx] || 'var(--ink-1)';
        var isSeven = !st.yu;
        var isLord = st.id === T.limitLordId;
        var natalActor = step2Pool.find(function (a) { return a.source === 'natal' && a.id === st.id; });
        var isFound = natalActor && foundMap[natalActor.key];

        var clickable = false, dim = false, ringStroke = 'var(--paper-rule-2)', dataAttr = '';
        if (s.step === 1) {
          clickable = isSeven; // Step 1 仅七政可作为宫主候选点击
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

        var op = dim ? 0.24 : 1;
        var tid = isLord ? 'blind-lord' : (isFound ? 'blind-' + natalActor.key : '');
        svg += `<g class="yl-star-node${clickable ? ' blind-pickable' : ''}" ${dataAttr} ${tid ? `data-tether-id="${tid}"` : ''} data-xiu="${st.xiu}" transform="translate(${f1(pt[0])},${f1(pt[1])})" opacity="${op}">`;
        if (clickable || isLord || isFound) {
          svg += `<circle r="${isLord && s.step >= 2 ? 16.5 : 14.5}" fill="rgba(24,20,18,0.92)" stroke="${ringStroke}" stroke-width="${isLord && s.step >= 2 ? 1.8 : 1.2}" ${clickable && s.step === 2 ? 'stroke-dasharray="3 2"' : ''}/>`;
        }
        svg += `<text class="yl-star-glyph" font-size="14" fill="${col}" y="-0.5">${st.s}</text>`;
        svg += '</g>';
      });

      // Step 2 & 3：绘制流年候选星曜节点（标「流」徽记）
      if (s.step >= 2) {
        transitCandidates.forEach(function (act) {
          var pt = transitPos[act.key];
          var isFound = !!foundMap[act.key];
          var col = WX_VAR[act.star.wx] || 'var(--gold)';
          var stroke = isFound ? (act.role === 'en' ? 'var(--gold)' : 'var(--cinnabar)') : 'var(--ink-2)';
          svg += `<g class="yl-star-node${s.step === 2 && !isFound ? ' blind-pickable' : ''}" data-pick-actor="${act.key}" data-tether-id="blind-${act.key}" data-xiu="${act.xiu}" transform="translate(${f1(pt[0])},${f1(pt[1])})">`;
          svg += `<circle r="15.5" fill="rgba(30,22,20,0.96)" stroke="${stroke}" stroke-width="${isFound ? 2 : 1.3}" ${!isFound ? 'stroke-dasharray="3 2"' : ''}/>`;
          svg += `<text class="yl-star-glyph" font-size="13.5" fill="${col}" y="-1">${act.star.s}</text>`;
          svg += `<text x="12" y="-10" text-anchor="middle" font-family="var(--font-serif)" font-size="9" fill="var(--gold)">流</text>`;
          svg += '</g>';
        });
      }

      // 盘心提示
      svg += `<text x="${CX}" y="${CY - 16}" text-anchor="middle" font-family="var(--font-serif)" font-size="11" fill="var(--ink-muted)" letter-spacing="0.16em">目标年份</text>`;
      svg += `<text x="${CX}" y="${CY + 8}" text-anchor="middle" font-family="var(--font-num)" font-size="24" font-weight="600" fill="var(--gold)">${T.year}</text>`;
      svg += `<text x="${CX}" y="${CY + 28}" text-anchor="middle" font-family="var(--font-serif)" font-size="11" fill="var(--ink-2)">${T.age}岁 · ${T.daxian.house}限</text>`;
      svg += '</svg>';

      stageEl.innerHTML = svg;

      // 2. 盘面下方极简控制条：切换系统锁定的 1–2 个强信号年 + 重推本年
      ctrlEl.innerHTML = `
        <div class="yl-ctrl-row">
          ${scan.targets.map(function (item, idx) {
            return `<button type="button" class="yl-chip${idx === s.targetIdx ? ' on' : ''}" data-blind-target="${idx}">强信号年 · ${item.year} 年</button>`;
          }).join('')}
          ${s.step > 1 ? '<button type="button" class="yl-chip" id="blindRetryBtn">重新推演此年</button>' : ''}
        </div>
        <p class="yl-hint">已静默扫描 ${scan.range[0]}–${scan.range[1]} 十年星历，仅凭主干骨架锁定以上年份（断语已隐藏）。</p>`;

      // 3. 右侧苏格拉底分步引导 / 象意光谱卡
      var stepBar = `<div class="yl-step-track" aria-label="推演步骤">
        <span class="${s.step === 1 ? 'on' : 'done'}">① 定行限主</span>
        <span class="sep">→</span>
        <span class="${s.step === 2 ? 'on' : s.step > 2 ? 'done' : ''}">② 辨恩难受力</span>
        <span class="sep">→</span>
        <span class="${s.step === 3 ? 'on' : ''}">③ 观象意光谱</span>
      </div>`;

      var bodyHtml = '';
      if (s.step === 1) {
        bodyHtml = `
          <div class="yl-verdict-head">
            <span class="yl-seal">Step 1 · 不可跳过</span>
            <h2 class="yl-verdict-title">点出 ${T.year} 年的「行限宫主星」</h2>
          </div>
          <div class="yl-readout">
            <span>洞微大限<b>${T.daxian.house} · ${QZ.ZHI[T.daxian.zhi]}宫（${T.daxian.ci}）</b></span>
            <span>流年小限<b>${T.xiaoxian.house} · ${QZ.ZHI[T.xiaoxian.zhi]}宫</b></span>
          </div>
          <div class="yl-section">
            <span class="yl-section-label">动手推演</span>
            <p class="yl-physics">${T.year} 年（${T.age}岁）你的洞微大限正行至<strong>「${QZ.ZHI[T.daxian.zhi]}宫 · ${T.daxian.house}」</strong>（盘面金色高亮处）。请在左侧宣纸盘面上，<strong>亲手点击掌管${QZ.ZHI[T.daxian.zhi]}宫的七政宫主星</strong>。</p>
          </div>
          ${s.feedback ? `<p class="yl-socratic-fb ${s.feedbackTone}">${esc(s.feedback)}</p>` : ''}
          <div class="yl-guji-block">
            <div class="yl-guji-head">
              <span class="yl-guji-src">宫主速查口诀</span>
              <a class="yl-guji-link" href="/guji/xing-ping-hui-hai/011/">《论洞微大限要秘》 ↗</a>
            </div>
            <p class="yl-guji-sub">子丑土、寅亥木、卯戌火、辰酉金、巳申水、午日、未月。先寻限主，再看众星生克。</p>
          </div>`;
      } else if (s.step === 2) {
        var remaining = T.keyActors.length - s.foundActors.length;
        bodyHtml = `
          <div class="yl-verdict-head">
            <span class="yl-seal">Step 2 · 辨认恩难</span>
            <h2 class="yl-verdict-title">勾出引动「${T.limitLord.n}」的核心星曜</h2>
          </div>
          <div class="yl-readout">
            <span>行限宫<b>${T.daxian.house}（${QZ.ZHI[T.daxian.zhi]}）</b></span>
            <span>限主<b>${T.limitLord.n}（属${T.limitLord.wx}）</b></span>
            <span>待寻核心星<b>还差 ${remaining} 颗</b></span>
          </div>
          <div class="yl-section">
            <span class="yl-section-label">动手推演</span>
            <p class="yl-physics">限主<strong>${T.limitLord.n}（属${T.limitLord.wx}）</strong>已连线点亮。盘面上标有虚线环的星曜中，藏着 <strong>${T.keyActors.length} 颗</strong>今年真正对大限或限主构成「恩生 / 难克」的核心作用星（其余为背景干扰星）。请在盘上或下方候选中亲手点出：</p>
          </div>
          <div class="yl-actor-list">
            ${step2Pool.map(function (a) {
              var ok = !!foundMap[a.key];
              return `<button type="button" class="yl-actor-btn${ok ? ' picked ' + (a.role === 'en' ? 'gold' : 'cinnabar') : ''}" data-pick-actor="${a.key}" ${ok ? 'disabled' : ''}>
                <b>${a.source === 'transit' ? '流年' : '原局'}${a.star.n}</b>
                <span>${QZ.ZHI[a.zhi]}宫 · ${a.star.wx}${ok ? ' · ✓ ' + a.roleName : ''}</span>
              </button>`;
            }).join('')}
          </div>
          ${s.feedback ? `<p class="yl-socratic-fb ${s.feedbackTone}">${esc(s.feedback)}</p>` : ''}`;
      } else {
        // Step 3：象意光谱卡 + 本地复盘笔记
        var sp = T.spectrum;
        var savedText = loadNotes()[noteKey(chart, T.year)] || '';
        var tone = T.polarity === 'tension' ? 'cinnabar' : T.polarity === 'support' ? 'jade' : 'gold';
        var toneLabel = T.polarity === 'tension' ? '张力冲克态' : T.polarity === 'support' ? '恩生借力态' : '破立交织态';
        bodyHtml = `
          <div class="yl-verdict-head">
            <span class="yl-seal ${tone}">${toneLabel}</span>
            <h2 class="yl-verdict-title">${T.year} 年 · 象意光谱卡</h2>
          </div>
          <div class="yl-readout">
            <span>触发领域<b>${esc(sp.domains)}</b></span>
            <span>限主<b>${T.limitLord.n}（${T.limitLord.wx}）</b></span>
          </div>
          <div class="yl-section">
            <span class="yl-section-label">力学体感</span>
            <p class="yl-imagery">${esc(sp.sensation)}</p>
          </div>
          <div class="yl-section">
            <span class="yl-section-label">开放意象词云（留白触发记忆，不做事件猜测）</span>
            <div class="yl-word-cloud">
              ${sp.keywords.map(function (w) { return `<span class="yl-kw">${esc(w)}</span>`; }).join('')}
            </div>
          </div>
          <details class="yl-trace-box">
            <summary>查看本年透明权重骨架（主干评分 ${T.score.toFixed(1)}）</summary>
            <ul>
              ${T.factors.map(function (f) { return `<li><span>+${f.weight.toFixed(1)}</span>${esc(f.text)}</li>`; }).join('')}
            </ul>
          </details>
          <div class="yl-reflect-box">
            <label for="blindNoteIn" class="yl-reflect-q">结合以上力学体感，回想你在 <strong>${T.year} 年</strong>（${T.age}岁）的真实经历，是否浮现了某段具体记忆？</label>
            <textarea id="blindNoteIn" rows="3" placeholder="在此写下你的真实复盘感悟（仅保存在本机浏览器，不上传）…">${esc(savedText)}</textarea>
            <span class="yl-reflect-status" id="blindNoteStat">${savedText ? '已存本机' : '输入即自动保存至本机'}</span>
          </div>`;
      }

      noteEl.innerHTML = stepBar + bodyHtml;

      // 4. 同步上方真实二十八宿天幕与「天人连线」
      var focusActor = s.foundActors.length
        ? T.keyActors.find(function (a) { return a.key === s.foundActors[s.foundActors.length - 1]; })
        : null;
      var skyLon = focusActor ? focusActor.lon : (s.step >= 2 ? T.limitLord.lon : limitMidLon);
      var skyXiu = focusActor ? focusActor.xiu : (s.step >= 2 ? T.limitLord.xiu : QZ.xiuOf(limitMidLon, starts).i);
      var skyPlanets = [];
      if (s.step >= 2) {
        skyPlanets.push({ id: T.limitLordId, label: T.limitLord.n + '（限主）', shortLabel: T.limitLord.s, wx: T.limitLord.wx, lon: T.limitLord.lon, lat: 0, haloScale: 1.35 });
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
        utc: Date.UTC(T.year, 5, 15, 12, 0),
        targetLon: skyLon,
        activeXiu: skyXiu,
        highlightXius: s.step >= 2
          ? [T.limitLord.xiu].concat(T.keyActors.filter(function (a) { return foundMap[a.key]; }).map(function (a) { return a.xiu; }))
          : [skyXiu],
        planets: skyPlanets,
        sun: null
      });
      host.setSkyCaption(`<b>${QZ.XIU[skyXiu].full}宿</b> · ${T.year} 年行限${T.daxian.house}（${QZ.ZHI[T.daxian.zhi]}宫）${s.step >= 2 ? ' · 限主' + T.limitLord.n : ' · 请于盘上点出宫主星'}`);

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

      // 5. 绑定事件
      bindEvents(chart, T, step2ByKey);
    }

    function bindEvents(chart, T, step2ByKey) {
      var svgEl = document.getElementById('blindSvg');
      if (svgEl) {
        host.bindHoverTether(svgEl);
        svgEl.addEventListener('click', function (ev) {
          var lordBtn = ev.target.closest('[data-pick-lord]');
          if (lordBtn && s.step === 1) {
            handlePickLord(lordBtn.dataset.pickLord, T);
            return;
          }
          var actBtn = ev.target.closest('[data-pick-actor]');
          if (actBtn && s.step === 2) {
            handlePickActor(actBtn.dataset.pickActor, T, step2ByKey);
          }
        });
      }

      host.noteEl.querySelectorAll('[data-pick-actor]').forEach(function (btn) {
        btn.onclick = function () {
          if (s.step === 2) handlePickActor(btn.dataset.pickActor, T, step2ByKey);
        };
      });

      host.ctrlEl.querySelectorAll('[data-blind-target]').forEach(function (btn) {
        btn.onclick = function () {
          s.targetIdx = +btn.dataset.blindTarget;
          resetProgress();
          render();
        };
      });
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
      if (pickedId === T.limitLordId) {
        s.step = 2;
        s.feedback = `判断准确！${QZ.ZHI[T.daxian.zhi]}宫由「${T.limitLord.n}（属${T.limitLord.wx}）」掌管。现在请在盘上找出今年对它形成生克引动的核心难星或恩星。`;
        s.feedbackTone = 'good';
      } else {
        var picked = QZ.STAR[pickedId];
        s.feedback = `「${picked.n}」并非${QZ.ZHI[T.daxian.zhi]}宫之主。请对照口诀再选：子丑土、寅亥木、卯戌火、辰酉金、巳申水、午日、未月。`;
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
          s.feedback = '';
        } else {
          s.feedback = `已锁定「${cand.label}」：${cand.reason} 受力弧线已绘出，请继续找出其余核心作用星。`;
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
