/* =========================================================
   观象演理台 · Phase 2 模块 B「以盘盲推」（真实生辰的苏格拉底探案）
   ---------------------------------------------------------
   流程（严格不可跳过，必须亲手在宣纸盘面上操作）：
     · 后台静默调用 QZ.chart 与 QZ_NATAL.scanPastTenYears 锁定过去 10 年
       落在不同行年宫位、信号最清晰的 2～3 个目标年份，全程隐藏断语；
     · Step 1：盘面淡化无关星曜，高亮当年行年小限宫（每年换宫，附洞微大限底色），
               请用户在盘上亲手点出当年行年宫主星；
     · Step 2：宫主连线亮起，请用户在盘上亲手勾选对其产生核心作用的难星/恩星，
               每选对一步即时绘出生克受力弧线，并实时说明原因；
     · Step 3：逻辑链拼合后完整展示：
               1) 「为何是这几颗星？」逐星受力拆解（绝不静默跳过解释）；
               2) 「细推到月」十二月实历引动节律（点出 1–2 个高峰月，支持点月细看）；
               3) 留白「象意光谱卡」与本机持久化复盘笔记框。
   ========================================================= */
(function (root) {
  'use strict';

  var QZ = root.QZ;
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
      targetIdx: 0,
      step: 1,              // 1: 选当年行年宫主星, 2: 选恩/难核心星, 3: 受力拆解+细推到月+象意光谱卡
      foundActors: [],
      activeMonth: null,    // Step 3 选中的月份（1..12），默认自动选中全年最高峰月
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
        s.targetIdx = 0;
        resetProgress();
      }

      if (!chart || !scan || !scan.targets.length) return;
      if (s.targetIdx >= scan.targets.length) s.targetIdx = 0;
      var T = scan.targets[s.targetIdx];
      var fp = T.focusPalace || T.xiaoxian; // 当年行年小限宫（每年换宫）
      var dx = T.daxian;                    // 洞微大限（十年大势背景宫）
      var moData = T.monthly;
      if (s.step === 3 && !s.activeMonth && moData && moData.peaks.length) {
        s.activeMonth = moData.peaks[0].month;
      }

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

      // 十二宫环：高亮当年行年宫（fp），淡标洞微大限背景宫（dx）
      var focusMidLon = mod((10 - fp.zhi) * 30 + 15, 360);
      var focusAnchor = wheelPt(focusMidLon, R3 - 4);
      var curMonthObj = (s.step === 3 && moData && s.activeMonth) ? moData.months[s.activeMonth - 1] : null;

      for (var k = 0; k < 12; k++) {
        var ga0 = k * 30, zhi = mod(10 - k, 12), g = chart.gongs[zhi];
        var isFocus = zhi === fp.zhi;
        var isDax = zhi === dx.zhi && zhi !== fp.zhi;
        var isSunMo = curMonthObj && curMonthObj.sunZhi === zhi;
        svg += `<path class="gong-seg${isFocus ? ' focus' : ''}" d="${arcPath(ga0, ga0 + 30, R2, R3)}"/>`;
        var zp = wheelPt(ga0 + 15, R2 - 12);
        var hp = wheelPt(ga0 + 15, R3 + 11);
        svg += `<text class="gong-zhi${isFocus ? ' focus' : ''}" x="${f1(zp[0])}" y="${f1(zp[1])}">${QZ.ZHI[zhi]}</text>`;
        var subTxt = isFocus ? g.house + '·行年' : isDax ? g.house + '·大限' : g.house;
        svg += `<text x="${f1(hp[0])}" y="${f1(hp[1])}" text-anchor="middle" dominant-baseline="central" font-family="var(--font-serif)" font-size="9.2" fill="${isFocus ? 'var(--gold)' : isDax ? 'var(--ink-2)' : 'var(--ink-faint)'}">${subTxt}</text>`;
        // Step 3 选月时在对应宫角轻点太阳月令标记
        if (isSunMo) {
          var sp = wheelPt(ga0 + 25, R2 - 10);
          svg += `<text x="${f1(sp[0])}" y="${f1(sp[1])}" text-anchor="middle" dominant-baseline="central" font-family="var(--font-serif)" font-size="9" fill="var(--gold)">日</text>`;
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
      natalItems.forEach(function (it) { natalPos[it.id] = wheelPt(it.pos, R3 - 24); });

      var lordPt = natalPos[T.limitLordId];
      if (s.step >= 2 && lordPt) {
        svg += `<path d="M ${f1(focusAnchor[0])} ${f1(focusAnchor[1])} Q ${CX} ${CY} ${f1(lordPt[0])} ${f1(lordPt[1])}" fill="none" stroke="var(--gold)" stroke-width="1.4" stroke-dasharray="4 4" opacity="0.72"/>`;
      }

      var transitCandidates = spreadPositions(step2Pool.filter(function (a) { return a.source === 'transit'; }), 22);
      var transitPos = {};
      transitCandidates.forEach(function (a, idx) {
        var pt = wheelPt(a.pos, R4 + 24 + (idx % 2) * 10);
        transitPos[a.key] = pt;
      });

      T.keyActors.forEach(function (act) {
        if (!foundMap[act.key]) return;
        var fromPt = act.source === 'transit' ? transitPos[act.key] : natalPos[act.id];
        var toPt = lordPt || focusAnchor;
        if (!fromPt || !toPt) return;
        var cls = act.role === 'en' ? 'yl-flow-sheng' : 'yl-flow-ke';
        var mk = act.role === 'en' ? 'url(#bArrGold)' : 'url(#bArrRed)';
        var mx = (fromPt[0] + toPt[0]) / 2 * 0.72 + CX * 0.28;
        var my = (fromPt[1] + toPt[1]) / 2 * 0.72 + CY * 0.28;
        svg += `<path class="${cls}" marker-end="${mk}" d="M ${f1(fromPt[0])} ${f1(fromPt[1])} Q ${f1(mx)} ${f1(my)} ${f1(toPt[0])} ${f1(toPt[1])}"/>`;
      });

      natalItems.forEach(function (it) {
        var st = it.st, pt = natalPos[st.id], col = WX_VAR[st.wx] || 'var(--ink-1)';
        var isSeven = !st.yu;
        var isLord = st.id === T.limitLordId;
        var natalActor = step2Pool.find(function (a) { return a.source === 'natal' && a.id === st.id; });
        var isFound = natalActor && foundMap[natalActor.key];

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

        var op = dim ? 0.24 : 1;
        var tid = isLord ? 'blind-lord' : (isFound ? 'blind-' + natalActor.key : '');
        svg += `<g class="yl-star-node${clickable ? ' blind-pickable' : ''}" ${dataAttr} ${tid ? `data-tether-id="${tid}"` : ''} data-xiu="${st.xiu}" transform="translate(${f1(pt[0])},${f1(pt[1])})" opacity="${op}">`;
        if (clickable || isLord || isFound) {
          svg += `<circle r="${isLord && s.step >= 2 ? 16.5 : 14.5}" fill="rgba(24,20,18,0.92)" stroke="${ringStroke}" stroke-width="${isLord && s.step >= 2 ? 1.8 : 1.2}" ${clickable && s.step === 2 ? 'stroke-dasharray="3 2"' : ''}/>`;
        }
        svg += `<text class="yl-star-glyph" font-size="14" fill="${col}" y="-0.5">${st.s}</text>`;
        svg += '</g>';
      });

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

      // 盘心读数
      svg += `<text x="${CX}" y="${CY - 18}" text-anchor="middle" font-family="var(--font-serif)" font-size="10.5" fill="var(--ink-muted)" letter-spacing="0.14em">${curMonthObj ? curMonthObj.name + ' · ' + curMonthObj.jieqi.split('·')[0] : '强信号年'}</text>`;
      svg += `<text x="${CX}" y="${CY + 6}" text-anchor="middle" font-family="var(--font-num)" font-size="24" font-weight="600" fill="var(--gold)">${T.year}</text>`;
      svg += `<text x="${CX}" y="${CY + 27}" text-anchor="middle" font-family="var(--font-serif)" font-size="11" fill="var(--ink-2)">${T.age}岁 · ${fp.house}</text>`;
      svg += '</svg>';

      stageEl.innerHTML = svg;

      // 2. 下方控制条：2–3 个不同宫位的强信号年切换 + 重推按钮
      ctrlEl.innerHTML = `
        <div class="yl-ctrl-row">
          ${scan.targets.map(function (item, idx) {
            return `<button type="button" class="yl-chip${idx === s.targetIdx ? ' on' : ''}" data-blind-target="${idx}">${item.year} 年 · ${item.focusPalace.house}</button>`;
          }).join('')}
          ${s.step > 1 ? '<button type="button" class="yl-chip" id="blindRetryBtn">重推此年</button>' : ''}
        </div>
        <p class="yl-hint">已扫描 ${scan.range[0]}–${scan.range[1]} 十年实历，按每年轮转的行年小限锁定以上不同宫位的强信号年（断语已隐藏）。</p>`;

      // 3. 右侧苏格拉底分步引导 / 拆解 + 细推到月 + 象意光谱卡
      var stepBar = `<div class="yl-step-track" aria-label="推演步骤">
        <span class="${s.step === 1 ? 'on' : 'done'}">① 定行年宫主</span>
        <span class="sep">→</span>
        <span class="${s.step === 2 ? 'on' : s.step > 2 ? 'done' : ''}">② 辨恩难受力</span>
        <span class="sep">→</span>
        <span class="${s.step === 3 ? 'on' : ''}">③ 受力拆解与月度定位</span>
      </div>`;

      var bodyHtml = '';
      if (s.step === 1) {
        bodyHtml = `
          <div class="yl-verdict-head">
            <span class="yl-seal">Step 1 · 不可跳过</span>
            <h2 class="yl-verdict-title">点出 ${T.year} 年「${fp.house}」的宫主星</h2>
          </div>
          <div class="yl-readout">
            <span>当年行年（小限）<b>${fp.house} · ${QZ.ZHI[fp.zhi]}宫（${fp.ci}）</b></span>
            <span>十年大限背景<b>${dx.house} · ${QZ.ZHI[dx.zhi]}宫</b></span>
          </div>
          <div class="yl-section">
            <span class="yl-section-label">动手推演</span>
            <p class="yl-physics">洞微大限十年走一宫（底色在「${dx.house}」），而具体到 <strong>${T.year} 年（${T.age}岁）</strong>，流年小限轮转至<strong>「${QZ.ZHI[fp.zhi]}宫 · ${fp.house}」</strong>（盘面金色高亮处）。请在左侧宣纸盘面上，<strong>亲手点击掌管${QZ.ZHI[fp.zhi]}宫的七政宫主星</strong>。</p>
          </div>
          ${s.feedback ? `<p class="yl-socratic-fb ${s.feedbackTone}">${esc(s.feedback)}</p>` : ''}
          <div class="yl-guji-block">
            <div class="yl-guji-head">
              <span class="yl-guji-src">宫主速查口诀</span>
              <a class="yl-guji-link" href="/guji/xing-ping-hui-hai/011/">《论洞微大限要秘》 ↗</a>
            </div>
            <p class="yl-guji-sub">子丑土、寅亥木、卯戌火、辰酉金、巳申水、午日、未月。先寻当年宫主，再看众星生克。</p>
          </div>`;
      } else if (s.step === 2) {
        var remaining = T.keyActors.length - s.foundActors.length;
        bodyHtml = `
          <div class="yl-verdict-head">
            <span class="yl-seal">Step 2 · 辨认恩难</span>
            <h2 class="yl-verdict-title">勾出引动「${T.limitLord.n}」的核心星曜</h2>
          </div>
          <div class="yl-readout">
            <span>当年行年<b>${fp.house}（${QZ.ZHI[fp.zhi]}）</b></span>
            <span>宫主<b>${T.limitLord.n}（属${T.limitLord.wx}）</b></span>
            <span>待寻核心星<b>还差 ${remaining} 颗</b></span>
          </div>
          <div class="yl-section">
            <span class="yl-section-label">动手推演</span>
            <p class="yl-physics">宫主<strong>${T.limitLord.n}（属${T.limitLord.wx}）</strong>已连线点亮。下方与盘面虚线环中藏着 <strong>${T.keyActors.length} 颗</strong>今年真正对行年宫或宫主产生核心引动的星曜（其余为背景干扰星），请逐一点出：</p>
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
        // Step 3：1) 明确解释为何是这几颗星 + 2) 细推到月高峰条 + 3) 象意光谱卡 + 4) 本地笔记
        var sp = T.spectrum;
        var savedText = loadNotes()[noteKey(chart, T.year)] || '';
        var tone = T.polarity === 'tension' ? 'cinnabar' : T.polarity === 'support' ? 'jade' : 'gold';
        var toneLabel = T.polarity === 'tension' ? '张力冲克态' : T.polarity === 'support' ? '恩生借力态' : '破立交织态';
        var peakMonthsShort = moData && moData.peaks.length
          ? moData.peaks.map(function (p) { return p.month + '月'; }).join('、')
          : '全年';

        bodyHtml = `
          <div class="yl-verdict-head">
            <span class="yl-seal ${tone}">${toneLabel}</span>
            <h2 class="yl-verdict-title">${T.year} 年 · 逻辑拆解与象意光谱</h2>
          </div>

          <div class="yl-section">
            <span class="yl-section-label">为何是这 ${T.keyActors.length} 颗核心星？（逐星理法拆解）</span>
            <div class="yl-why-list">
              ${T.keyActors.map(function (a) {
                var isRed = a.role === 'nan';
                return `<div class="yl-why-item${isRed ? ' cinnabar' : ''}">
                  <div class="yl-why-head">
                    <b>${esc(a.label)}</b>
                    <span>权重 +${a.score.toFixed(1)}</span>
                  </div>
                  <p>${esc(a.reason)}</p>
                </div>`;
              }).join('')}
            </div>
          </div>

          ${moData ? renderMonthStrip(moData, s.activeMonth) : ''}

          <div class="yl-readout">
            <span>触发领域<b>${esc(sp.domains)}</b></span>
            <span>宫主<b>${T.limitLord.n}（${T.limitLord.wx}）</b></span>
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
            <summary>查看本年全部透明权重骨架（总分 ${T.score.toFixed(1)}）</summary>
            <ul>
              ${T.factors.map(function (f) { return `<li><span>+${f.weight.toFixed(1)}</span>${esc(f.text)}</li>`; }).join('')}
            </ul>
          </details>

          <div class="yl-reflect-box">
            <label for="blindNoteIn" class="yl-reflect-q">结合以上力学体感，重点回想你在 <strong>${T.year} 年 ${peakMonthsShort}</strong> 左右的真实经历，是否浮现了某段具体记忆？</label>
            <textarea id="blindNoteIn" rows="3" placeholder="在此写下你的真实复盘感悟（仅保存在本机浏览器，不上传）…">${esc(savedText)}</textarea>
            <span class="yl-reflect-status" id="blindNoteStat">${savedText ? '已存本机' : '输入即自动保存至本机'}</span>
          </div>`;
      }

      noteEl.innerHTML = stepBar + bodyHtml;

      // 4. 同步天幕（Step 1 不剧透限主名；展开天幕时自动联动）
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

      bindEvents(chart, T, step2ByKey);
    }

    function renderMonthStrip(moData, activeMonth) {
      var cur = moData.months[(activeMonth || 1) - 1] || moData.months[0];
      return `
        <div class="yl-month-box" aria-label="全年十二月引动节律">
          <div class="yl-month-head">
            <span class="yl-section-label">细推到月 · 实历引动峰值</span>
            <span class="yl-month-peak">高峰窗口：${esc(moData.peakLabel)}</span>
          </div>
          <div class="yl-month-strip">
            ${moData.months.map(function (m) {
              var hPx = Math.max(4, Math.round(m.norm * 34));
              var isOn = m.month === cur.month;
              var cls = 'yl-mo-btn' + (m.isPeak ? ' peak' : '') + (m.tone === 'cinnabar' ? ' cinnabar' : '') + (isOn ? ' on' : '');
              return `<button type="button" class="${cls}" data-blind-month="${m.month}" title="${m.name}（${m.jieqi}）· 强度 ${m.score.toFixed(1)}">
                <span class="yl-mo-bar-wrap"><span class="yl-mo-bar" style="height:${hPx}px"></span></span>
                <span class="yl-mo-lbl">${m.month}</span>
              </button>`;
            }).join('')}
          </div>
          <div class="yl-mo-detail">
            <b>${cur.name}（${cur.jieqi}）</b>${cur.events.length ? cur.events.map(function (e) { return esc(e.text); }).join('；') + '。' : esc(cur.summary)}
          </div>
        </div>`;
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

      host.noteEl.querySelectorAll('[data-blind-month]').forEach(function (btn) {
        btn.onclick = function () {
          s.activeMonth = +btn.dataset.blindMonth;
          render();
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
      var fp = T.focusPalace || T.xiaoxian;
      if (pickedId === T.limitLordId) {
        s.step = 2;
        s.feedback = `判断准确！${QZ.ZHI[fp.zhi]}宫（${fp.house}）由「${T.limitLord.n}（属${T.limitLord.wx}）」掌管。现在请在盘上找出今年对它形成生克引动的核心难星或恩星。`;
        s.feedbackTone = 'good';
      } else {
        var picked = QZ.STAR[pickedId];
        s.feedback = `「${picked.n}」并非${QZ.ZHI[fp.zhi]}宫之主。请对照口诀再选：子丑土、寅亥木、卯戌火、辰酉金、巳申水、午日、未月。`;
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
