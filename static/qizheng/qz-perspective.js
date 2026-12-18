/* =========================================================
   七政四余 · 理法透视与共用 UI 构件（qz-perspective.js）
   ---------------------------------------------------------
   全局导出：window.QZ_PERSPECTIVE（UMD，Node 下 module.exports 可直接测试）
   依赖顺序：xingpan.js -> qizheng.js -> qz-engine.js -> qz-lexicon.js -> qz-perspective.js

   导出清单：
     1. renderMonthStrip(moData, activeMonth, opts)
        — 共用十二月双色叠柱节律条（支持单轨 /yanli/ 与双轨 宫轨+星轨点 /qizheng/）
     2. renderTiYongCard(dyn, opts)
        — 体用分层卡（支持 abstractOnly 纯拓扑无叙事模式）
     3. renderPolarities(polarities, opts)
        — 三维极性游标卡（供 /yanli/ 与透视复用）
     4. renderPrimitiveCloud(primResult, opts)
        — 三层抽象逻辑原语词条云 + 固定单行悬浮溯源槽 + 低信号诚实提示
     5. renderControlCompare(ctrlResult, opts)
        — 内联「对照同类年份」历史对照展开卡 + 低信号摊手
     6. applyWheelOverlay(svgEl, chart, starPosMap, spec)
        — 600×600 七政圆盘 SVG #qzOverlay 覆层渲染（null 即清零恢复裸盘）
     7. buildChipOverlaySpec(chip, baseOverlay, chart, persp, activeMonth)
        — 由单枚原语词条生成精准局部圆盘高亮 spec
     8. mountPerspectivePanel(containerEl, host)
        — 挂载 /qizheng/ 默认折叠「理法透视」面板（六大专题 + 六亲雷达 + 双向圆盘溯源）
   ========================================================= */
(function (root) {
  'use strict';

  var isNode = typeof module !== 'undefined' && module.exports;
  var QZ = isNode ? require('./qizheng.js') : (root && root.QZ) || null;
  var ENG = isNode ? require('./qz-engine.js') : (root && root.QZ_ENGINE) || null;
  var LEX = isNode ? require('./qz-lexicon.js') : (root && root.QZ_LEXICON) || null;

  var RAD = Math.PI / 180;
  var CX = 300, CY = 300;
  var R1 = 294, R2 = 252, R3 = 198, R4 = 118, R_TR = R4 + 28; // 146

  var LAYER_GLYPH = { force: '▲', element: '●', topology: '▢' };
  var TOPIC_ORDER = ['overview', 'qi', 'cai', 'zi', 'lu', 'liuqin'];
  var TOPIC_TAB_LABEL = {
    overview: '行年总览',
    qi: '妻 · 感情',
    cai: '财 · 资财',
    zi: '子 · 子嗣/产出',
    lu: '禄 · 官禄事业',
    liuqin: '六亲'
  };

  function mod(a, n) { return ((a % n) + n) % n; }
  function f1(x) { return Number(x).toFixed(1); }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  }
  function wheelAng(lon) { return (270 + lon - 315) * RAD; }
  function wheelPt(lon, r) {
    var a = wheelAng(lon);
    return [CX + r * Math.cos(a), CY - r * Math.sin(a)];
  }
  function palaceMidLon(zhi) {
    var k = mod(10 - zhi, 12);
    return mod(k * 30 + 15, 360);
  }
  function zhiName(zhi) {
    return (QZ && QZ.ZHI && QZ.ZHI[zhi]) || '';
  }
  function starMeta(id) {
    return (QZ && QZ.STAR && QZ.STAR[id]) || { id: id, n: id || '', s: id || '', wx: '' };
  }

  function trackIsNan(m) {
    if (!m) return false;
    return m.quality === 'hard_press' || (m.pressureScore > m.supportScore + 0.4 && !(m.tongguan && m.tongguan.active));
  }

  function starDotMeta(dualItem) {
    if (!dualItem || !dualItem.star) {
      return { cls: 'idle', title: '星轨平缓' };
    }
    var s = dualItem.star;
    var res = dualItem.resonance;
    if (res === 'dual_split') {
      return { cls: 'split', title: '双轨分歧：宫轨与星轨极性相反（' + s.targetLabel + ' · ' + s.qualityLabel + '）' };
    }
    if (res === 'dual_sync') {
      return {
        cls: trackIsNan(s) ? 'nan' : 'sync',
        title: '双轨同震：宫轨与星轨同向共振（' + s.targetLabel + ' · ' + s.qualityLabel + '）'
      };
    }
    if (res === 'star_only') {
      return { cls: 'star_only', title: '单轨偏压·星轨：' + s.targetLabel + '（' + s.qualityLabel + '）' };
    }
    if (s.activityScore >= 1.5 || (s.tongguan && s.tongguan.active)) {
      return {
        cls: trackIsNan(s) ? 'nan' : 'en',
        title: '星轨激活：' + s.targetLabel + '（' + s.qualityLabel + '）'
      };
    }
    return { cls: 'idle', title: '星轨平缓基线' };
  }

  /* ================ 1. 共用十二月双色节律条 ================ */
  function renderMonthStrip(moData, activeMonth, opts) {
    opts = opts || {};
    var dualMonths = Array.isArray(opts.dualMonths) && opts.dualMonths.length === 12 ? opts.dualMonths : null;
    var months = (moData && Array.isArray(moData.months) && moData.months.length)
      ? moData.months
      : (dualMonths ? dualMonths.map(function (d) { return Object.assign({ month: d.month, name: d.name, jieqi: d.jieqi }, d.palace); }) : []);
    if (!months.length) return '';

    var attr = opts.attr || 'data-qzp-month';
    var showStarDot = opts.showStarDot != null ? !!opts.showStarDot : !!dualMonths;
    var title = opts.title || (dualMonths ? '十二月双轨节律 · 宫轨叠柱 × 星轨微点' : '细推到月 · 活跃度与恩难拆解');
    var curIdx = Math.max(0, Math.min(months.length - 1, (activeMonth || 1) - 1));
    var cur = months[curIdx] || months[0];
    var curDual = dualMonths ? dualMonths[curIdx] : null;
    var peakLabel = opts.peakLabel || (moData && moData.peakLabel) || '全年分布较平缓';
    var interactive = !!opts.interactiveLines;

    var barsHtml = months.map(function (m, idx) {
      var dm = dualMonths ? dualMonths[idx] : null;
      var pm = dm ? dm.palace : m;
      var enPx = pm.supportScore > 0 ? Math.max(3, Math.round((pm.supportNorm || 0) * 34)) : 0;
      var nanPx = pm.pressureScore > 0 ? Math.max(3, Math.round((pm.pressureNorm || 0) * 34)) : 0;
      var isOn = (dm ? dm.month : m.month) === (curDual ? curDual.month : cur.month);
      var hasTg = !!(pm.tongguan && pm.tongguan.active);
      var isPeak = dm ? !!dm.isPeak : !!m.isPeak;
      var isCinn = pm.quality === 'hard_press';
      var cls = 'qzp-mo-btn' + (isPeak ? ' peak' : '') + (isCinn ? ' cinnabar' : '') + (isOn ? ' on' : '');
      var segs = (enPx === 0 && nanPx === 0)
        ? '<span class="qzp-mo-seg idle" style="height:4px"></span>'
        : (nanPx > 0 ? '<span class="qzp-mo-seg nan" style="height:' + nanPx + 'px"></span>' : '') +
          (enPx > 0 ? '<span class="qzp-mo-seg en" style="height:' + enPx + 'px"></span>' : '');
      var starDotHtml = '';
      if (showStarDot) {
        var sd = starDotMeta(dm);
        starDotHtml = '<span class="qzp-mo-star-dot ' + sd.cls + '" title="' + esc(sd.title) + '"></span>';
      }
      var moNum = dm ? dm.month : m.month;
      var moJieqi = dm ? dm.jieqi : (m.jieqi || '');
      var btnTitle = moNum + '月（' + moJieqi + '）· 宫轨' + (pm.qualityLabel || '') +
        (dm && dm.resonanceLabel ? ' · ' + dm.resonanceLabel : '');
      return '<button type="button" class="' + cls + '" ' + attr + '="' + moNum + '" aria-pressed="' + (isOn ? 'true' : 'false') + '" title="' + esc(btnTitle) + '">' +
        '<span class="qzp-mo-bar-wrap">' +
          (hasTg ? '<span class="qzp-mo-tg-mark" title="五行通关折减"></span>' : '') +
          '<span class="qzp-mo-stack">' + segs + '</span>' +
        '</span>' +
        starDotHtml +
        '<span class="qzp-mo-lbl">' + moNum + '月</span>' +
      '</button>';
    }).join('');

    var detailHtml = '';
    if (curDual) {
      var p = curDual.palace;
      var s = curDual.star;
      var resCode = curDual.resonance || 'quiet';
      var resLabel = curDual.resonanceLabel || '平缓基线';
      var resIsNan = resCode === 'dual_sync' && trackIsNan(p);
      var pIsNan = trackIsNan(p);
      var sIsNan = trackIsNan(s);

      var tgNotes = [];
      if (p && p.tongguan && p.tongguan.active) {
        tgNotes.push('宫轨通关（' + p.targetLabel + '）：' + p.tongguan.chain + ' — ' + p.tongguan.detail);
      }
      if (s && s.tongguan && s.tongguan.active) {
        tgNotes.push('星轨通关（' + s.targetLabel + '）：' + s.tongguan.chain + ' — ' + s.tongguan.detail);
      }

      var subLineHtml = '';
      if (curDual.subPalace && curDual.subPalace.flowStockLabel) {
        var sp = curDual.subPalace;
        var spNan = sp.quality === 'hard_press' || sp.pressureScore > sp.supportScore + 0.4;
        subLineHtml = '<div class="qzp-mo-track-line palace' + (spNan ? ' is-nan' : '') + '">' +
          '<span class="qzp-mo-track-tag">' + esc(sp.flowStockLabel) + '</span>' +
          '<div class="qzp-mo-track-text"><b>辅宫 · ' + esc(sp.house) + '存量底座</b> · ' +
            '<span class="qzp-mo-qual ' + esc(sp.quality || '') + '">' + esc(sp.qualityLabel || '') + '</span> ' +
            '<span class="qzp-mo-scores">恩 <em>' + sp.supportScore.toFixed(1) + '</em> · 难 <i>' + sp.pressureScore.toFixed(1) + '</i> · 活 ' + sp.activityScore.toFixed(1) + '</span>' +
          '</div>' +
        '</div>';
      }

      detailHtml = '<div class="qzp-mo-detail">' +
        '<div class="qzp-mo-detail-head">' +
          '<span class="qzp-mo-detail-left">' +
            '<b>' + curDual.month + '月（' + esc(curDual.jieqi) + '）</b>' +
            '<span class="qzp-res-badge ' + esc(resCode) + (resIsNan ? ' is-nan' : '') + '">' + esc(resLabel) + '</span>' +
          '</span>' +
          '<span class="qzp-mo-scores">双轨独立结算 · 不跨轨抵消</span>' +
        '</div>' +
        tgNotes.map(function (t) { return '<div class="qzp-mo-tg-note">' + esc(t) + '</div>'; }).join('') +
        '<div class="qzp-mo-track-list">' +
          '<div class="qzp-mo-track-line palace' + (pIsNan ? ' is-nan' : '') + (interactive ? ' is-interactive' : '') + '" data-qzp-track="palace">' +
            '<span class="qzp-mo-track-tag">宫轨</span>' +
            '<div class="qzp-mo-track-text">' +
              '<b>' + esc(p.targetLabel || p.targetStarName || '宫主') + (p.targetStarWx ? '（' + esc(p.targetStarWx) + '）' : '') + '</b> ' +
              '<span class="qzp-mo-qual ' + esc(p.quality || '') + '">' + esc(p.qualityLabel || '') + '</span> ' +
              '<span class="qzp-mo-scores">恩 <em>' + p.supportScore.toFixed(1) + '</em> · 难 <i>' + p.pressureScore.toFixed(1) + '</i> · 活 ' + p.activityScore.toFixed(1) + '</span>' +
              '<div><em>' + esc(p.summary || '') + '</em></div>' +
            '</div>' +
          '</div>' +
          (s ? '<div class="qzp-mo-track-line star' + (sIsNan ? ' is-nan' : '') + (interactive ? ' is-interactive' : '') + '" data-qzp-track="star">' +
            '<span class="qzp-mo-track-tag">星轨</span>' +
            '<div class="qzp-mo-track-text">' +
              '<b>' + esc(s.targetLabel || s.targetStarName || '象征星') + (s.targetStarWx ? '（' + esc(s.targetStarWx) + (s.dayNightLabel ? ' · ' + esc(s.dayNightLabel) : '') + '）' : '') + '</b> ' +
              '<span class="qzp-mo-qual ' + esc(s.quality || '') + '">' + esc(s.qualityLabel || '') + '</span> ' +
              '<span class="qzp-mo-scores">恩 <em>' + s.supportScore.toFixed(1) + '</em> · 难 <i>' + s.pressureScore.toFixed(1) + '</i> · 活 ' + s.activityScore.toFixed(1) + '</span>' +
              '<div><em>' + esc(s.summary || '') + '</em></div>' +
            '</div>' +
          '</div>' : '') +
          subLineHtml +
        '</div>' +
      '</div>';
    } else {
      detailHtml = '<div class="qzp-mo-detail">' +
        '<div class="qzp-mo-detail-head">' +
          '<span class="qzp-mo-detail-left">' +
            '<b>' + cur.month + '月（' + esc(cur.jieqi || '') + '）</b>' +
            '<span class="qzp-mo-qual ' + esc(cur.quality || '') + '">' + esc(cur.qualityLabel || '') + '</span>' +
          '</span>' +
          '<span class="qzp-mo-scores">恩托底 <em>' + (cur.supportScore || 0).toFixed(1) + '</em> · 难实压 <i>' + (cur.pressureScore || 0).toFixed(1) + '</i> · 活跃 ' + (cur.activityScore || 0).toFixed(1) + '</span>' +
        '</div>' +
        (cur.tongguan && cur.tongguan.active ? '<div class="qzp-mo-tg-note">五行通关：' + esc(cur.tongguan.chain) + ' — ' + esc(cur.tongguan.detail) + '</div>' : '') +
        '<div>' + esc(cur.summary || '') + '</div>' +
      '</div>';
    }

    return '<div class="qzp-month-box"' + (opts.id ? ' id="' + esc(opts.id) + '"' : '') + ' aria-label="' + esc(title) + '">' +
      '<div class="qzp-month-head">' +
        '<span class="qzp-sec-label">' + esc(title) + '</span>' +
        '<span class="qzp-month-peak">高峰：' + esc(peakLabel) + '</span>' +
      '</div>' +
      '<div class="qzp-month-legend" aria-hidden="true">' +
        '<span><i class="qzp-leg-dot en"></i>恩星托底</span>' +
        '<span><i class="qzp-leg-dot nan"></i>难星实压</span>' +
        '<span><i class="qzp-leg-dot tg"></i>通关折减</span>' +
        (showStarDot ? '<span><i class="qzp-leg-dot star"></i>下方菱点＝星轨态（金同震/朱框分歧/紫单星）</span>' : '<span>柱高＝活跃度</span>') +
      '</div>' +
      '<div class="qzp-month-strip">' + barsHtml + '</div>' +
      detailHtml +
    '</div>';
  }

  /* ================ 2. 共用体用分层卡 ================ */
  function renderTiYongCard(dyn, opts) {
    opts = opts || {};
    if (!dyn || !dyn.yong || !dyn.ti) return '';
    var yongHouse = dyn.yong.house || '';
    var tiHouse = dyn.ti.house || '';
    var yongDesc = dyn.yong.broad || '';
    var tiDesc = dyn.ti.broad || '';
    var tiExtra = dyn.ti.extra || '';

    if (opts.abstractOnly && LEX && typeof LEX.topologyForHouse === 'function') {
      var yTopo = LEX.topologyForHouse(yongHouse);
      var tTopo = LEX.topologyForHouse(tiHouse);
      var yZhiTxt = dyn.yong.zhi != null ? '（' + zhiName(dyn.yong.zhi) + '宫）' : '';
      var tZhiTxt = dyn.ti.zhi != null ? '（' + zhiName(dyn.ti.zhi) + '宫）' : '';
      yongDesc = yZhiTxt + ' · ' + yTopo.text + '（' + yTopo.desc + '）';
      tiDesc = tZhiTxt + ' · ' + tTopo.text + '（' + tTopo.desc + '）';
      tiExtra = (dyn.yong.zhi != null && dyn.ti.zhi != null && dyn.yong.zhi === dyn.ti.zhi)
        ? ' · 本位承压'
        : ' · 跨宫传导';
    }

    return '<div class="qzp-tiyong"' + (opts.id ? ' id="' + esc(opts.id) + '"' : '') + ' aria-label="体用分层结构">' +
      '<div class="qzp-ty-row">' +
        '<span class="qzp-ty-badge yong">用 · 界面</span>' +
        '<div class="qzp-ty-body"><b>' + esc(yongHouse) + '</b><span>' + esc(yongDesc) + '</span></div>' +
      '</div>' +
      '<div class="qzp-ty-row">' +
        '<span class="qzp-ty-badge ti">体 · 承压</span>' +
        '<div class="qzp-ty-body"><b>' + esc(tiHouse) + '</b><span>' + esc(tiDesc) + esc(tiExtra) + '</span></div>' +
      '</div>' +
    '</div>';
  }

  /* ================ 3. 共用三维极性标尺 ================ */
  function renderPolarities(polarities, opts) {
    opts = opts || {};
    if (!Array.isArray(polarities) || !polarities.length) return '';
    return '<div class="qzp-polar-box"' + (opts.id ? ' id="' + esc(opts.id) + '"' : '') +
      ' aria-label="' + esc(opts.ariaLabel || '极性坐标') + '">' +
      polarities.map(function (p) {
        var val = Math.max(0, Math.min(100, Number(p.val) || 50));
        var isRight = val >= 58;
        return '<div class="qzp-polar-row" data-polar="' + esc(p.id || '') + '">' +
          '<div class="qzp-polar-top">' +
            '<em>' + esc(p.label || '') + '</em>' +
            '<span class="qzp-polar-tag">' + esc(p.tag || '') + '</span>' +
          '</div>' +
          '<div class="qzp-polar-track" role="img" aria-label="' + esc((p.label || '') + '：' + (p.tag || '')) + '">' +
            '<span class="qzp-polar-mid" aria-hidden="true"></span>' +
            '<span class="qzp-polar-dot' + (isRight ? ' right' : '') + '" style="left:' + val + '%"></span>' +
          '</div>' +
          '<div class="qzp-polar-ends">' +
            '<span>◀ ' + esc(p.left || '') + '</span>' +
            '<span>' + esc(p.right || '') + ' ▶</span>' +
          '</div>' +
        '</div>';
      }).join('') +
    '</div>';
  }

  /* ================ 4. 三层抽象逻辑原语词条云 ================ */
  function renderPrimitiveCloud(primResult, opts) {
    opts = opts || {};
    var res = primResult || { chips: [], lowSignal: false, lowSignalNote: '' };
    var chips = Array.isArray(res.chips) ? res.chips : [];
    var pinnedId = opts.pinnedId || null;
    var linkedMap = null;
    if (Array.isArray(opts.linkedIds) && opts.linkedIds.length) {
      linkedMap = {};
      opts.linkedIds.forEach(function (id) { linkedMap[id] = true; });
    }
    var title = opts.title || '抽象逻辑原语 · 力学 × 星质 × 拓扑';
    var defaultHint = opts.defaultTraceHint || '悬停或点击原语词条，查看星历溯源并高亮左盘星宫连线';
    var activeTrace = opts.traceText || '';
    var isPinnedTrace = !!opts.tracePinned;
    if (!activeTrace && pinnedId) {
      var pc = chips.find(function (c) { return c.id === pinnedId; });
      if (pc) { activeTrace = pc.trace; isPinnedTrace = true; }
    }
    var traceCls = 'qzp-prim-trace ' + (isPinnedTrace ? 'is-pinned' : (activeTrace ? 'is-active' : 'is-idle'));

    var chipsHtml = chips.map(function (c, idx) {
      var isPinned = pinnedId && c.id === pinnedId;
      var isLinked = linkedMap ? !!linkedMap[c.id] : false;
      var isDimmed = linkedMap ? !isLinked : false;
      var cls = 'qzp-prim tier-' + (c.tier || 3) + ' tone-' + (c.tone || 'muted') +
        (isPinned ? ' is-pinned' : '') +
        (isLinked ? ' is-linked' : '') +
        (isDimmed ? ' is-dimmed' : '');
      var glyph = LAYER_GLYPH[c.layer] || '•';
      return '<button type="button" class="' + cls + '" data-prim-id="' + esc(c.id) + '" data-prim-idx="' + idx + '" aria-pressed="' + (isPinned ? 'true' : 'false') + '">' +
        '<span class="qzp-prim-glyph" aria-hidden="true">' + glyph + '</span>' +
        esc(c.text) +
      '</button>';
    }).join('');

    return '<div class="qzp-prim-box"' + (opts.id ? ' id="' + esc(opts.id) + '"' : '') + ' aria-label="抽象逻辑原语词条云">' +
      '<div class="qzp-prim-head">' +
        '<span class="qzp-sec-label">' + esc(title) + '</span>' +
        '<span class="qzp-prim-legend" aria-hidden="true"><span>▲ 力学</span><span>● 星质</span><span>▢ 拓扑</span></span>' +
      '</div>' +
      '<div class="qzp-prim-cloud">' + chipsHtml + '</div>' +
      '<div class="' + traceCls + '" data-qzp-trace role="status" aria-live="polite">' +
        (isPinnedTrace ? '<span class="qzp-prim-trace-pin">已锁定</span>' : '') +
        '<span>' + esc(activeTrace || defaultHint) + '</span>' +
      '</div>' +
      (res.lowSignal ? '<div class="qzp-prim-low-note">' + esc(res.lowSignalNote || '本月双轨结构信号偏弱，无强星精确合冲，仅留基底拓扑供对照。') + '</div>' : '') +
    '</div>';
  }

  /* ================ 5. 内联「对照同类年份」对比卡 ================ */
  function renderControlCompare(ctrlResult, opts) {
    opts = opts || {};
    var jumpYears = Array.isArray(opts.jumpYears) ? opts.jumpYears : [];
    var jumpHtml = jumpYears.length
      ? '<div class="qzp-shrug-jumps"><span class="qzp-sec-sub">可跳转较强年份：</span>' +
          jumpYears.map(function (j) {
            return '<button type="button" class="qzp-jump-pill" data-qzp-jump-year="' + j.year + '">' +
              j.year + '年' + (j.label ? ' · ' + esc(j.label) : '') +
            '</button>';
          }).join('') +
        '</div>'
      : '';

    if (!ctrlResult || (ctrlResult.lowSignal && (!ctrlResult.controls || !ctrlResult.controls.length))) {
      return '<div class="qzp-shrug">' +
        '<b>低信号诚实摊手 · 暂不硬寻对照</b>' +
        '<span>当前年份在本专题的双轨主干信号偏弱，缺乏高置信流年守冲锚点，故不强行拉取历史年份作附会比对。</span>' +
        jumpHtml +
      '</div>';
    }

    var targetPersp = opts.targetPersp || null;
    var controls = Array.isArray(ctrlResult.controls) ? ctrlResult.controls : [];

    if (!controls.length) {
      return '<div class="qzp-shrug">' +
        '<b>近十余年罕见慢星配置 · 无近邻同类对照</b>' +
        '<span>' + esc(ctrlResult.question || '近十余年历史中未检索到同相位重复配置，请以当年洞微大限、小限与恩星通路结构独立核查。') + '</span>' +
        jumpHtml +
      '</div>';
    }

    var targetColHtml = '<div class="qzp-ctrl-col target">' +
      '<div class="qzp-ctrl-head">' +
        '<b>' + ctrlResult.targetYear + '年（当前）</b>' +
        '<span>' + (targetPersp ? (targetPersp.age + '岁 · ' + esc(targetPersp.daxian.house) + '大限') : esc(ctrlResult.topicName || '')) + '</span>' +
      '</div>' +
      (targetPersp
        ? '<div>小限 <em>' + esc(targetPersp.xiaoxian.house) + '（' + zhiName(targetPersp.xiaoxian.zhi) + '宫）</em> · 峰值 <em>' + targetPersp.peakScore.toFixed(1) + '</em></div>' +
          '<div>高峰：<em>' + esc(targetPersp.peakLabel) + '</em></div>'
        : '') +
      (ctrlResult.trigger && ctrlResult.trigger.title
        ? '<div>锚点：<em>' + esc(ctrlResult.trigger.title) + '</em></div>'
        : '') +
    '</div>';

    var ctrlColsHtml = controls.map(function (c) {
      var diffsHtml = Array.isArray(c.diffs) && c.diffs.length
        ? '<ul class="qzp-ctrl-diff">' + c.diffs.map(function (d) { return '<li>' + esc(d) + '</li>'; }).join('') + '</ul>'
        : '';
      return '<div class="qzp-ctrl-col">' +
        '<div class="qzp-ctrl-head">' +
          '<b>' + c.year + '年（对照）</b>' +
          '<span>' + c.age + '岁 · ' + esc(c.base && c.base.daxian ? c.base.daxian.house : '') + '大限</span>' +
        '</div>' +
        '<div>相似点：<em>' + esc(c.matchReason || '') + '</em></div>' +
        (c.monthly && c.monthly.peakLabel ? '<div>高峰：<em>' + esc(c.monthly.peakLabel) + '</em></div>' : '') +
        diffsHtml +
        '<div style="margin-top:6px"><button type="button" class="qzp-jump-pill" data-qzp-jump-year="' + c.year + '">切换至 ' + c.year + ' 年透视</button></div>' +
      '</div>';
    }).join('');

    return '<div class="qzp-sec-head">' +
        '<span class="qzp-sec-label">同类流年对照 · 剥离大限与通关变量</span>' +
        (ctrlResult.lowSignal ? '<span class="qzp-sec-sub">注：当前年主信号偏弱，对照仅作结构参看</span>' : '') +
      '</div>' +
      '<div class="qzp-ctrl-grid">' + targetColHtml + ctrlColsHtml + '</div>' +
      (ctrlResult.question ? '<div class="qzp-prim-low-note">' + esc(ctrlResult.question) + '</div>' : '');
  }

  /* ================ 6. 600×600 圆盘 SVG #qzOverlay 覆层 ================ */
  function spreadTransits(transits) {
    var items = (transits || []).map(function (t, idx) {
      return { raw: t, pos: mod(Number(t.lon) || 0, 360), idx: idx };
    }).sort(function (a, b) { return a.pos - b.pos; });
    for (var pass = 0; pass < 6; pass++) {
      for (var i = 0; i < items.length; i++) {
        var a = items[i], b = items[(i + 1) % items.length];
        if (items.length < 2) break;
        var gap = mod(b.pos - a.pos, 360);
        if (gap < 16) {
          var shift = (16 - gap) / 2;
          a.pos = mod(a.pos - shift, 360);
          b.pos = mod(b.pos + shift, 360);
        }
      }
    }
    return items;
  }

  function applyWheelOverlay(svgEl, chart, starPosMap, spec) {
    if (!svgEl) return;
    var overlay = svgEl.querySelector('#qzOverlay');
    var gbgList = svgEl.querySelectorAll('.gbg[data-gong-zhi]');
    var snList = svgEl.querySelectorAll('.qz-sn[data-star-id]');

    // 先清零旧状态
    for (var i = 0; i < gbgList.length; i++) {
      gbgList[i].classList.remove('is-hl-focus', 'is-hl-sub', 'is-hl-shensha', 'is-hl-nan');
    }
    for (var j = 0; j < snList.length; j++) {
      snList[j].classList.remove('is-hl', 'is-en', 'is-nan', 'is-dim');
    }
    if (!spec) {
      if (overlay) overlay.innerHTML = '';
      return;
    }

    var palaces = Array.isArray(spec.palaces) ? spec.palaces : [];
    var natalStars = Array.isArray(spec.natalStars) ? spec.natalStars : [];
    var transits = Array.isArray(spec.transits) ? spec.transits : [];
    var arcs = Array.isArray(spec.arcs) ? spec.arcs : [];

    // 1. 高亮十二宫扇区（优先级：focus > nan > sub > shensha）
    var palacePrio = { focus: 4, nan: 3, sub: 2, shensha: 1 };
    var palaceBest = {};
    palaces.forEach(function (p) {
      if (p == null || p.zhi == null) return;
      var z = mod(Math.round(p.zhi), 12);
      var k = p.kind || 'sub';
      var pr = palacePrio[k] || 1;
      if (!palaceBest[z] || pr > palaceBest[z].prio) {
        palaceBest[z] = { zhi: z, kind: k, tag: p.tag || '', prio: pr };
      }
    });
    for (var gi = 0; gi < gbgList.length; gi++) {
      var gz = Number(gbgList[gi].getAttribute('data-gong-zhi'));
      var bp = palaceBest[gz];
      if (bp) {
        gbgList[gi].classList.add('is-hl-' + bp.kind);
      }
    }

    // 2. 高亮本命星曜并淡化无关星曜
    var natalMap = {};
    natalStars.forEach(function (ns) {
      if (!ns || !ns.id) return;
      natalMap[ns.id] = ns.kind || 'lord';
    });
    var hasAnyNatal = Object.keys(natalMap).length > 0;
    for (var si = 0; si < snList.length; si++) {
      var sid = snList[si].getAttribute('data-star-id');
      if (natalMap[sid]) {
        snList[si].classList.add('is-hl');
        if (natalMap[sid] === 'en') snList[si].classList.add('is-en');
        else if (natalMap[sid] === 'nan') snList[si].classList.add('is-nan');
      } else if (hasAnyNatal) {
        snList[si].classList.add('is-dim');
      }
    }

    if (!overlay) return;

    // 3. 计算流年过境星坐标（R_TR = R4 + 28 = 146）
    var spreadTr = spreadTransits(transits);
    var transitPtMap = {};
    spreadTr.forEach(function (item) {
      var pt = wheelPt(item.pos, R_TR);
      transitPtMap[item.raw.id] = pt;
      item.pt = pt;
    });

    function resolveEndpoint(ep) {
      if (!ep) return null;
      if (ep.type === 'natal') {
        if (starPosMap && starPosMap[ep.id]) return starPosMap[ep.id];
        if (chart && chart.byId && chart.byId[ep.id]) return wheelPt(chart.byId[ep.id].lon, R3 - 24);
        return null;
      }
      if (ep.type === 'transit') {
        if (ep.id && transitPtMap[ep.id]) return transitPtMap[ep.id];
        if (ep.lon != null) return wheelPt(ep.lon, R_TR);
        return null;
      }
      if (ep.type === 'palace' && ep.zhi != null) {
        return wheelPt(palaceMidLon(mod(Math.round(ep.zhi), 12)), R3 - 2);
      }
      return null;
    }

    var html = '';

    // 4. 绘制宫位角标（落在宫扇区右缘 a0 + 24, r = R2 - 20，避开地支/宫主/宫名）
    Object.keys(palaceBest).forEach(function (zk) {
      var bp = palaceBest[zk];
      if (!bp.tag) return;
      var k = mod(10 - bp.zhi, 12);
      var tagTxt = String(bp.tag).replace(/^本命|^流年/, '').slice(0, 3);
      var pt = wheelPt(k * 30 + 24, R2 - 20);
      var tCls = 'qzp-palace-tag' + (bp.kind === 'sub' ? ' sub' : bp.kind === 'shensha' ? ' shensha' : '');
      html += '<text class="' + tCls + '" x="' + f1(pt[0]) + '" y="' + f1(pt[1]) + '">' + esc(tagTxt) + '</text>';
    });

    // 5. 绘制流年/体用受力弧线
    arcs.forEach(function (arcObj) {
      var p1 = resolveEndpoint(arcObj.from);
      var p2 = resolveEndpoint(arcObj.to);
      if (!p1 || !p2) return;
      var dx = p2[0] - p1[0], dy = p2[1] - p1[1];
      if (Math.hypot(dx, dy) < 8) return;
      var mx = (p1[0] + p2[0]) / 2 * 0.74 + CX * 0.26;
      var my = (p1[1] + p2[1]) / 2 * 0.74 + CY * 0.26;
      var kind = arcObj.kind || 'lord';
      var cls = kind === 'nan' ? 'qzp-arc-nan' : kind === 'en' ? 'qzp-arc-en' : 'qzp-arc-lord';
      var mk = kind === 'nan' ? 'url(#qzArrRed)' : kind === 'en' ? 'url(#qzArrGold)' : 'url(#qzArrZi)';
      html += '<path class="' + cls + (arcObj.linked ? ' is-linked' : '') + '"' +
        (arcObj.key ? ' data-arc-key="' + esc(arcObj.key) + '"' : '') +
        ' marker-end="' + mk + '" d="M ' + f1(p1[0]) + ' ' + f1(p1[1]) + ' Q ' + f1(mx) + ' ' + f1(my) + ' ' + f1(p2[0]) + ' ' + f1(p2[1]) + '"/>';
    });

    // 6. 绘制流年星节点
    spreadTr.forEach(function (item) {
      var tr = item.raw;
      var pt = item.pt;
      var st = starMeta(tr.id);
      var role = tr.role === 'nan' ? 'nan' : tr.role === 'en' ? 'en' : '';
      html += '<g class="qzp-tr-node' + (role ? ' ' + role : '') + '" data-tr-id="' + esc(tr.id) + '" transform="translate(' + f1(pt[0]) + ',' + f1(pt[1]) + ')">' +
        '<title>' + esc((tr.label || ('流年' + st.n)) + (tr.wx ? '（' + tr.wx + '）' : '')) + '</title>' +
        '<circle r="12.5"/>' +
        '<text class="qzp-tr-glyph" data-w="' + esc(tr.wx || st.wx || '') + '" y="0.5">' + esc(st.s || tr.id) + '</text>' +
        '<text class="qzp-tr-tag" x="10.5" y="-9.5">流</text>' +
      '</g>';
    });

    overlay.innerHTML = html;
  }

  /* ================ 7. 原语词条 → 精准局部圆盘高亮 spec ================ */
  function findTransitLon(starId, baseOverlay, persp, activeMonth) {
    if (baseOverlay && Array.isArray(baseOverlay.transits)) {
      var found = baseOverlay.transits.find(function (t) { return t.id === starId; });
      if (found && found.lon != null) return found.lon;
    }
    var mIdx = Math.max(0, Math.min(11, (activeMonth || 1) - 1));
    var mp = persp && Array.isArray(persp.months) ? persp.months[mIdx] : null;
    if (mp) {
      var allEvts = ((mp.palace && mp.palace.events) || []).concat((mp.star && mp.star.events) || []);
      for (var i = 0; i < allEvts.length; i++) {
        if (allEvts[i].starId === starId && allEvts[i].lon != null) return allEvts[i].lon;
      }
    }
    if (persp && persp.yearData && persp.yearData.transits && persp.yearData.transits.byId && persp.yearData.transits.byId[starId]) {
      return persp.yearData.transits.byId[starId].mainLon;
    }
    return null;
  }

  function buildChipOverlaySpec(chip, baseOverlay, chart, persp, activeMonth) {
    if (!chip) return baseOverlay || null;
    var toneKind = chip.tone === 'cinnabar' ? 'nan' : chip.tone === 'gold' ? 'en' : 'lord';
    var palaces = (chip.highlightPalaces || []).map(function (z, idx) {
      var g = chart && chart.gongs && chart.gongs[z];
      return {
        zhi: z,
        kind: idx === 0 ? (chip.tone === 'cinnabar' ? 'nan' : 'focus') : 'sub',
        tag: g ? g.house : ''
      };
    });

    var natalStars = [];
    var transits = [];
    var trSeen = {};
    (chip.highlightStars || []).forEach(function (s) {
      var m = /^(natal|transit):([a-z]+)$/.exec(String(s));
      if (!m) return;
      if (m[1] === 'natal') {
        natalStars.push({ id: m[2], kind: toneKind });
      } else {
        var lon = findTransitLon(m[2], baseOverlay, persp, activeMonth);
        if (lon != null && !trSeen[m[2]]) {
          trSeen[m[2]] = true;
          var st = starMeta(m[2]);
          transits.push({
            id: m[2],
            lon: lon,
            wx: st.wx,
            label: '流' + st.s,
            role: chip.tone === 'cinnabar' ? 'nan' : chip.tone === 'gold' ? 'en' : 'neutral'
          });
        }
      }
    });

    var arcs = [];
    (chip.highlightArcKeys || []).forEach(function (key) {
      var mTg = /^tg:([a-z]+)->([a-z]+)->([a-z]+)$/.exec(key);
      if (mTg) {
        var lonNan = findTransitLon(mTg[1], baseOverlay, persp, activeMonth);
        var lonEn = findTransitLon(mTg[2], baseOverlay, persp, activeMonth);
        if (lonNan != null && lonEn != null) {
          arcs.push({ key: key + ':1', from: { type: 'transit', id: mTg[1], lon: lonNan }, to: { type: 'transit', id: mTg[2], lon: lonEn }, kind: 'nan', linked: true });
          arcs.push({ key: key + ':2', from: { type: 'transit', id: mTg[2], lon: lonEn }, to: { type: 'natal', id: mTg[3] }, kind: 'en', linked: true });
        }
        return;
      }
      var mTrStar = /^tr:([a-z]+)->([a-z]+):([a-z]+)$/.exec(key);
      if (mTrStar) {
        var lonS = findTransitLon(mTrStar[1], baseOverlay, persp, activeMonth);
        if (lonS != null) {
          arcs.push({ key: key, from: { type: 'transit', id: mTrStar[1], lon: lonS }, to: { type: 'natal', id: mTrStar[2] }, kind: toneKind, linked: true });
        }
        return;
      }
      var mTrGong = /^tr:([a-z]+)->gong:(\d+):([a-z]+)$/.exec(key);
      if (mTrGong) {
        var lonG = findTransitLon(mTrGong[1], baseOverlay, persp, activeMonth);
        if (lonG != null) {
          arcs.push({ key: key, from: { type: 'transit', id: mTrGong[1], lon: lonG }, to: { type: 'palace', zhi: Number(mTrGong[2]) }, kind: toneKind, linked: true });
        }
        return;
      }
      var mYt = /^yt:gong:(\d+)->gong:(\d+)$/.exec(key);
      if (mYt) {
        arcs.push({ key: key, from: { type: 'palace', zhi: Number(mYt[1]) }, to: { type: 'palace', zhi: Number(mYt[2]) }, kind: 'lord', linked: true });
        return;
      }
      var mTrack = /^track:([a-z]+)->gong:(\d+)$/.exec(key);
      if (mTrack) {
        arcs.push({ key: key, from: { type: 'natal', id: mTrack[1] }, to: { type: 'palace', zhi: Number(mTrack[2]) }, kind: 'lord', linked: true });
        return;
      }
      var mLim = /^limit:(\d+)->(\d+):([a-z]+)$/.exec(key);
      if (mLim) {
        arcs.push({ key: key, from: { type: 'palace', zhi: Number(mLim[1]) }, to: { type: 'palace', zhi: Number(mLim[2]) }, kind: 'lord', linked: true });
      }
    });

    return {
      palaces: palaces,
      natalStars: natalStars,
      transits: transits,
      arcs: arcs
    };
  }

  /* ================ 8. /qizheng/ 默认折叠「理法透视」面板 ================ */
  function buildShenshaPillsHtml(persp, activeZhis) {
    var ns = persp.natalShensha;
    var as = persp.annualShensha;
    var key = persp.topicKey;
    var hitSet = {};
    (activeZhis || []).forEach(function (z) { if (z != null) hitSet[z] = true; });

    function pickList(sh, scope) {
      var list = [];
      if (key === 'qi') {
        list = [sh.hongluan, sh.tianxi, sh.suijia];
      } else if (key === 'cai') {
        list = [sh.luxun, sh.suijia, sh.yima];
      } else if (key === 'zi') {
        list = [sh.tianxi, sh.hongluan, sh.suijia];
      } else if (key === 'lu') {
        list = [sh.luxun, sh.keming, sh.guiren, sh.suijia];
      } else {
        list = [sh.suijia, sh.luxun, sh.guiren, sh.yima];
      }
      return list.filter(Boolean).map(function (item) {
        var isHit = item.zhi != null && !!hitSet[item.zhi];
        var loc = item.kind === 'keming'
          ? (item.starName || '') + '·' + zhiName(item.zhi)
          : zhiName(item.zhi) + '（' + (item.house || '') + '）';
        return '<button type="button" class="qzp-sha-pill ' + scope + (isHit ? ' is-hit' : '') + '" ' +
          'data-sha-zhi="' + item.zhi + '" data-sha-label="' + esc(item.label) + '" ' +
          (item.starId ? 'data-sha-star="' + esc(item.starId) + '" ' : '') +
          'title="' + esc(item.text || item.label) + '">' +
          esc(item.label) + '<small>·' + esc(loc) + '</small>' +
        '</button>';
      }).join('');
    }

    return '<div class="qzp-sha-row" aria-label="本命与流年神煞">' +
      '<div class="qzp-sha-group">' +
        '<span class="qzp-sha-lbl">本命神煞（' + esc(ns.ganZhi) + '）</span>' +
        pickList(ns, 'natal') +
      '</div>' +
      '<div class="qzp-sha-group">' +
        '<span class="qzp-sha-lbl">流年神煞（' + esc(as.ganZhi) + '）</span>' +
        pickList(as, 'annual') +
      '</div>' +
    '</div>';
  }

  function buildTrackCardsHtml(chart, palaceTrack, starTrack, curDual) {
    var pM = curDual ? curDual.palace : null;
    var sM = curDual ? curDual.star : null;
    var pNan = trackIsNan(pM);
    var pEn = pM && !pNan && (pM.quality === 'supported' || pM.quality === 'tongguan');
    var sNan = trackIsNan(sM);
    var sEn = sM && !sNan && (sM.quality === 'supported' || sM.quality === 'tongguan');

    var lord = palaceTrack.lord;
    var lordGong = palaceTrack.lordGong;
    var lordPill = '<span class="qzp-star-pill" data-w="' + esc(lord.wx) + '"><b>' + esc(lord.n) + '</b><small>' +
      zhiName(lord.zhi) + '宫·' + esc(lordGong ? lordGong.house : '') + (lord.yuan ? '·入垣' : '') + '</small></span>';

    var subPalaceTxt = '';
    if (palaceTrack.subPalaceTrack) {
      var spt = palaceTrack.subPalaceTrack;
      subPalaceTxt = '<div class="qzp-track-weight">存量辅宫：<b>' + esc(spt.house) + '</b>（' + zhiName(spt.zhi) + '宫 · 宫主' + esc(spt.lord.n) + '落' + zhiName(spt.lord.zhi) + '）</div>';
    }

    var starPills = (starTrack.stars || []).map(function (stEntry) {
      var st = stEntry.star;
      var dn = stEntry.dayNight || { factor: 1, label: '' };
      return '<span class="qzp-star-pill" data-w="' + esc(st.wx) + '"><b>' + esc(st.n) + '</b>' +
        '<small>' + zhiName(st.zhi) + '·' + esc(stEntry.house) + ' · ×' + dn.factor + (dn.label ? ' ' + esc(dn.label) : '') + '</small>' +
      '</span>';
    }).join('');

    return '<div class="qzp-dual-grid">' +
      '<div class="qzp-track-card palace is-interactive' + (pNan ? ' is-nan' : pEn ? ' is-en' : '') + '" data-qzp-track-card="palace">' +
        '<div class="qzp-track-head">' +
          '<span class="qzp-track-kicker">宫轨 · 宫主太极</span>' +
          (pM ? '<span class="qzp-track-score">当月 恩<em>' + pM.supportScore.toFixed(1) + '</em> / 难<i>' + pM.pressureScore.toFixed(1) + '</i></span>' : '') +
        '</div>' +
        '<div class="qzp-track-main">' + esc(palaceTrack.label) + '<small>' + zhiName(palaceTrack.zhi) + '宫' + esc(palaceTrack.ci || '') + '</small></div>' +
        '<div class="qzp-track-stars">' + lordPill + '</div>' +
        subPalaceTxt +
      '</div>' +
      '<div class="qzp-track-card star is-interactive' + (sNan ? ' is-nan' : sEn ? ' is-en' : '') + '" data-qzp-track-card="star">' +
        '<div class="qzp-track-head">' +
          '<span class="qzp-track-kicker">星轨 · 自然象征</span>' +
          (sM ? '<span class="qzp-track-score">当月 恩<em>' + sM.supportScore.toFixed(1) + '</em> / 难<i>' + sM.pressureScore.toFixed(1) + '</i></span>' : '') +
        '</div>' +
        '<div class="qzp-track-main">' + esc(starTrack.label) + '</div>' +
        '<div class="qzp-track-stars">' + starPills + '</div>' +
        (starTrack.yinYangNote ? '<div class="qzp-track-weight">' + esc(starTrack.yinYangNote) + '</div>' : '') +
      '</div>' +
    '</div>';
  }

  function buildLiuqinRadarHtml(persp, selectedRelId) {
    var active = persp.activeRelatives || [];
    var quiet = persp.quietRelatives || [];
    var parentsRel = (persp.relatives || []).find(function (r) { return r.id === 'parents'; });

    function renderRelCard(rel) {
      var pkM = rel.months[rel.peakMonth - 1];
      var isNan = pkM && trackIsNan(pkM.palace);
      var isSel = rel.id === selectedRelId;
      var cls = 'qzp-lq-card ' + (rel.isActive ? 'active' : 'quiet') + (isNan && rel.isActive ? ' is-nan' : '') + (isSel ? ' selected' : '');
      var sigNames = (rel.starTrack.stars || []).map(function (st) { return st.star.n; }).join(' / ');
      return '<button type="button" class="' + cls + '" data-qzp-rel="' + esc(rel.id) + '" aria-pressed="' + (isSel ? 'true' : 'false') + '">' +
        '<div class="qzp-lq-head">' +
          '<span class="qzp-lq-name">' + esc(rel.name) + '</span>' +
          '<span class="qzp-res-badge ' + esc(pkM ? pkM.resonance : 'quiet') + '">' + (rel.isActive ? '峰值 ' + rel.peakScore.toFixed(1) : '平缓') + '</span>' +
        '</div>' +
        '<div class="qzp-lq-tracks">宫轨：<b>' + esc(rel.palaceTrack.house) + '</b>（主' + esc(rel.palaceTrack.lord.n) + '） · 星轨：<b>' + esc(sigNames) + '</b></div>' +
        '<div class="qzp-lq-summary">' + esc(rel.summary) + '</div>' +
      '</button>';
    }

    var activeHtml = active.length
      ? '<div class="qzp-lq-grid">' + active.map(renderRelCard).join('') + '</div>'
      : '<div class="qzp-prim-low-note">本年四类六亲双轨峰值均低于活跃阈值（2.2），属平缓对照年；可展开下方卡片逐项查看基底结构。</div>';

    var quietHtml = quiet.length
      ? '<details class="qzp-lq-quiet-wrap"' + (active.length === 0 ? ' open' : '') + '>' +
          '<summary>其余 ' + quiet.length + ' 项本年结构平缓（点击展开）</summary>' +
          '<div class="qzp-lq-grid">' + quiet.map(renderRelCard).join('') + '</div>' +
        '</details>'
      : '';

    var schoolNoteHtml = parentsRel && parentsRel.schoolNote
      ? '<div class="qzp-lq-school-note"><b>果老口径说明：</b>' + esc(parentsRel.schoolNote) + '</div>'
      : '';

    return activeHtml + quietHtml + schoolNoteHtml;
  }

  function mountPerspectivePanel(containerEl, host) {
    if (!containerEl || !host) return null;

    var curYearDefault = (host.getCurrentYear && host.getCurrentYear()) || new Date().getFullYear() || 2026;
    var state = {
      open: false,
      era: 'future',         // 'past' | 'future'
      year: curYearDefault,
      topicKey: 'overview',
      activeMonth: null,
      relativeId: null,
      qiCompareOpposite: false,
      ctrlOpen: false,
      ctrlCacheKey: '',
      ctrlResult: null,
      pinnedChipId: null,
      wheelLinkedStarId: null,
      lastChartKey: '',
      // Cached render context for fast hover without DOM rebuild
      ctx: null
    };

    var scanCache = { key: '', past: null, future: null };

    function getScans(chart) {
      var curY = (host.getCurrentYear && host.getCurrentYear()) || curYearDefault;
      var k = chart.utc + '|' + chart.input.lat + '|' + chart.input.lon + '|' + chart.luoji + '|' + curY;
      if (scanCache.key !== k) {
        scanCache.key = k;
        scanCache.past = ENG.scanPastTenYears(chart, curY);
        scanCache.future = ENG.scanFutureYears(chart, curY, 5);
      }
      return scanCache;
    }

    function clearWheel() {
      var svg = host.getWheelSvg && host.getWheelSvg();
      var chart = host.getChart && host.getChart();
      var posMap = host.getStarPosMap && host.getStarPosMap();
      applyWheelOverlay(svg, chart, posMap, null);
    }

    function applyCurrentOverlay(customSpec) {
      if (!state.open || !state.ctx) {
        clearWheel();
        return;
      }
      var svg = host.getWheelSvg && host.getWheelSvg();
      var posMap = host.getStarPosMap && host.getStarPosMap();
      applyWheelOverlay(svg, state.ctx.chart, posMap, customSpec !== undefined ? customSpec : state.ctx.overlaySpec);
    }

    function updateTraceBar(text, isPinned) {
      var el = containerEl.querySelector('[data-qzp-trace]');
      if (!el) return;
      el.className = 'qzp-prim-trace ' + (isPinned ? 'is-pinned' : (text ? 'is-active' : 'is-idle'));
      el.innerHTML = (isPinned ? '<span class="qzp-prim-trace-pin">已锁定</span>' : '') +
        '<span>' + esc(text || '悬停或点击原语词条，查看星历溯源并高亮左盘星宫连线') + '</span>';
    }

    function syncChipHighlightClasses(linkedIds) {
      var map = null;
      if (Array.isArray(linkedIds) && linkedIds.length) {
        map = {};
        linkedIds.forEach(function (id) { map[id] = true; });
      }
      var btns = containerEl.querySelectorAll('.qzp-prim[data-prim-id]');
      for (var i = 0; i < btns.length; i++) {
        var id = btns[i].getAttribute('data-prim-id');
        var isPin = state.pinnedChipId && id === state.pinnedChipId;
        btns[i].classList.toggle('is-pinned', !!isPin);
        btns[i].setAttribute('aria-pressed', isPin ? 'true' : 'false');
        if (map) {
          btns[i].classList.toggle('is-linked', !!map[id]);
          btns[i].classList.toggle('is-dimmed', !map[id]);
        } else {
          btns[i].classList.remove('is-linked', 'is-dimmed');
        }
      }
    }

    function restoreRestingVisuals() {
      if (!state.ctx) return;
      if (state.pinnedChipId) {
        var pinned = state.ctx.primResult.chips.find(function (c) { return c.id === state.pinnedChipId; });
        if (pinned) {
          updateTraceBar(pinned.trace, true);
          applyCurrentOverlay(buildChipOverlaySpec(pinned, state.ctx.overlaySpec, state.ctx.chart, state.ctx.persp, state.ctx.activeMonth));
          return;
        }
      }
      updateTraceBar('', false);
      applyCurrentOverlay(state.ctx.overlaySpec);
    }

    function buildTrackOverlay(trackKey) {
      if (!state.ctx) return null;
      var c = state.ctx;
      var mp = c.activeDualMonth;
      var pt = c.activePalaceTrack;
      var st = c.activeStarTrack;
      if (trackKey === 'palace') {
        var pEvts = (mp && mp.palace && mp.palace.events) || [];
        var pTr = [], pArcs = [];
        if (pt.zhi !== pt.tiZhi) {
          pArcs.push({ from: { type: 'palace', zhi: pt.zhi }, to: { type: 'natal', id: pt.lordId }, kind: 'lord' });
        }
        pEvts.slice(0, 3).forEach(function (ev) {
          if (!ev.starId || ev.lon == null) return;
          var role = ev.cat === 'nan' ? 'nan' : ev.cat === 'en' ? 'en' : 'neutral';
          pTr.push({ id: ev.starId, lon: ev.lon, wx: ev.starWx, label: '流' + starMeta(ev.starId).s, role: role });
          pArcs.push({ from: { type: 'transit', id: ev.starId, lon: ev.lon }, to: { type: 'natal', id: pt.lordId }, kind: role === 'nan' ? 'nan' : 'en' });
        });
        return {
          palaces: [{ zhi: pt.zhi, kind: 'focus', tag: pt.house }].concat(pt.tiZhi !== pt.zhi ? [{ zhi: pt.tiZhi, kind: 'sub', tag: '体' }] : []),
          natalStars: [{ id: pt.lordId, kind: 'lord' }],
          transits: pTr,
          arcs: pArcs
        };
      }
      if (trackKey === 'star') {
        var sEvts = (mp && mp.star && mp.star.events) || [];
        var sTr = [], sArcs = [];
        var sNatals = (st.stars || []).map(function (x) { return { id: x.id, kind: 'sig' }; });
        var targetStarId = (mp && mp.star && mp.star.targetStarId) || st.primaryStarId;
        sEvts.slice(0, 3).forEach(function (ev) {
          if (!ev.starId || ev.lon == null) return;
          var role = ev.cat === 'nan' ? 'nan' : ev.cat === 'en' ? 'en' : 'neutral';
          sTr.push({ id: ev.starId, lon: ev.lon, wx: ev.starWx, label: '流' + starMeta(ev.starId).s, role: role });
          if (targetStarId) {
            sArcs.push({ from: { type: 'transit', id: ev.starId, lon: ev.lon }, to: { type: 'natal', id: targetStarId }, kind: role === 'nan' ? 'nan' : 'en' });
          }
        });
        return {
          palaces: (st.stars || []).map(function (x, i) { return { zhi: x.zhi, kind: i === 0 ? 'focus' : 'sub', tag: x.star.s }; }),
          natalStars: sNatals,
          transits: sTr,
          arcs: sArcs
        };
      }
      return c.overlaySpec;
    }

    function render() {
      var chart = host.getChart && host.getChart();
      if (!chart || !ENG) {
        containerEl.innerHTML = '';
        return;
      }
      var curY = (host.getCurrentYear && host.getCurrentYear()) || curYearDefault;
      var chartKey = chart.utc + '|' + chart.input.lat + '|' + chart.input.lon + '|' + chart.luoji;
      var minYear = chart.input.y + 1;
      var maxYear = curY + 10;

      if (chartKey !== state.lastChartKey) {
        state.lastChartKey = chartKey;
        state.activeMonth = null;
        state.relativeId = null;
        state.pinnedChipId = null;
        state.ctrlOpen = false;
        state.ctrlResult = null;
        state.ctrlCacheKey = '';
      }
      if (state.year < minYear) state.year = minYear;
      if (state.year > maxYear) state.year = maxYear;

      var baseMale = host.getMale ? host.getMale() !== false : true;
      var effMale = (state.topicKey === 'qi' && state.qiCompareOpposite) ? !baseMale : baseMale;

      // 折叠态仅做轻量限宫计算，零额外覆层
      if (!state.open) {
        var ageLite = state.year - chart.input.y + 0.5;
        var dxLite = ENG.dongweiAtAge(chart, ageLite);
        var xxLite = ENG.xiaoxianAtAge(chart, ageLite);
        state.ctx = null;
        containerEl.innerHTML = '<div class="qzp-drawer" data-open="false">' +
          '<button type="button" class="qzp-bar" data-qzp-toggle aria-expanded="false">' +
            '<span class="qzp-bar-main">' +
              '<span class="qzp-bar-title">理法透视<span class="qzp-bar-badge">双轨</span></span>' +
              '<span class="qzp-bar-summary"><b>' + state.year + '年</b> · 小限<b class="jin">' + esc(xxLite.house) + '</b>（' + zhiName(xxLite.zhi) + '） · 大限<b>' + esc(dxLite.house) + '</b></span>' +
            '</span>' +
            '<span class="qzp-bar-actions">' +
              '<span class="qzp-bar-toggle">展开理法透视 <span class="qzp-chev">▾</span></span>' +
            '</span>' +
          '</button>' +
          '<div class="qzp-body" hidden></div>' +
        '</div>';
        clearWheel();
        bindEvents();
        return;
      }

      // 展开态：完整双轨理法推演
      var scans = getScans(chart);
      var persp = ENG.evalTopicPerspective(chart, state.year, state.topicKey, {
        male: effMale,
        currentYear: curY
      });

      var activeRel = null;
      var activePalaceTrack = persp.palaceTrack;
      var activeStarTrack = persp.starTrack;
      var activeDualMonths = persp.months;
      var activePeakMonth = persp.peakMonth;
      var activePeakLabel = persp.peakLabel;

      if (state.topicKey === 'liuqin' && Array.isArray(persp.relatives) && persp.relatives.length) {
        activeRel = persp.relatives.find(function (r) { return r.id === state.relativeId; }) ||
          persp.relatives.find(function (r) { return r.id === persp.leadRelativeId; }) ||
          persp.relatives[0];
        state.relativeId = activeRel.id;
        activePalaceTrack = activeRel.palaceTrack;
        activeStarTrack = activeRel.starTrack;
        activeDualMonths = activeRel.months;
        activePeakMonth = activeRel.peakMonth;
        activePeakLabel = activeRel.peakLabel;
      }

      if (!state.activeMonth || state.activeMonth < 1 || state.activeMonth > 12) {
        state.activeMonth = activePeakMonth || 1;
      }
      var curDual = activeDualMonths[state.activeMonth - 1] || activeDualMonths[0];

      // 逐月体用卡（以当月宫轨实时结算）
      var topicYearProxy = Object.assign({}, persp.yearData, {
        focusPalace: {
          zhi: activePalaceTrack.zhi,
          ci: activePalaceTrack.ci,
          house: activePalaceTrack.house,
          houseK: activePalaceTrack.houseK,
          lord: activePalaceTrack.lordId
        },
        limitLordId: activePalaceTrack.lordId,
        limitLord: activePalaceTrack.lord
      });
      var curPalaceMonthObj = activePalaceTrack.monthly.months[state.activeMonth - 1];
      var dyn = ENG.evalMonthDynamics(chart, topicYearProxy, curPalaceMonthObj);

      // 抽象逻辑原语词条云
      var primResult = LEX ? LEX.synthesizePrimitives({
        chart: chart,
        year: state.year,
        month: state.activeMonth,
        topicKey: state.topicKey,
        relativeKey: activeRel ? activeRel.id : null,
        palaceTrack: activePalaceTrack,
        starTrack: activeStarTrack,
        monthPair: curDual,
        resonance: curDual ? curDual.resonance : null,
        natalShensha: persp.natalShensha,
        annualShensha: persp.annualShensha,
        isDay: persp.isDay,
        male: effMale,
        yongZhi: activePalaceTrack.zhi,
        tiZhi: dyn.ti ? dyn.ti.zhi : activePalaceTrack.tiZhi,
        daxian: persp.daxian,
        xiaoxian: persp.xiaoxian
      }) : { chips: [], lowSignal: false, lowSignalNote: '' };

      if (state.pinnedChipId && !primResult.chips.some(function (c) { return c.id === state.pinnedChipId; })) {
        state.pinnedChipId = null;
      }

      // 构建当前月圆盘覆层
      var dualCoreForOverlay = {
        palaceTrack: activePalaceTrack,
        starTrack: activeStarTrack,
        months: activeDualMonths,
        peakMonth: activePeakMonth
      };
      var overlaySpec = ENG.buildMonthWheelOverlay(
        chart,
        dualCoreForOverlay,
        state.topicKey === 'liuqin' ? [] : persp.shenshaHighlights,
        state.activeMonth
      );

      // 对照同类年份（仅在展开时惰性计算并缓存）
      var ctrlHtml = '';
      if (state.ctrlOpen) {
        var cKey = chartKey + '|' + state.year + '|' + state.topicKey + '|' + (effMale ? '1' : '0');
        if (state.ctrlCacheKey !== cKey) {
          state.ctrlCacheKey = cKey;
          state.ctrlResult = ENG.findTopicControlYears(chart, state.year, state.topicKey, {
            male: effMale,
            currentYear: curY
          });
        }
        var jumpPool = (scans.past.targets || []).concat(scans.future.targets || [])
          .filter(function (t) { return t.year !== state.year; })
          .slice(0, 4)
          .map(function (t) { return { year: t.year, label: t.focusPalace.house }; });
        ctrlHtml = renderControlCompare(state.ctrlResult, { targetPersp: persp, jumpYears: jumpPool });
      }

      // 年份轨道
      var activeScan = state.era === 'past' ? scans.past : scans.future;
      var strongSet = {};
      (scans.past.targetYears || []).concat(scans.future.targetYears || []).forEach(function (y) { strongSet[y] = true; });
      var railYears = [];
      for (var ry = activeScan.range[0]; ry <= activeScan.range[1]; ry++) {
        if (ry >= minYear && ry <= maxYear) railYears.push(ry);
      }
      var allYearOptions = [];
      for (var ay = maxYear; ay >= minYear; ay--) {
        allYearOptions.push('<option value="' + ay + '"' + (ay === state.year ? ' selected' : '') + '>' + ay + '年（' + (ay - chart.input.y) + '岁）</option>');
      }

      var railHtml = '<div class="qzp-yr-rail' + (state.era === 'future' ? ' future' : '') + '">' +
        railYears.map(function (yr) {
          var isOn = yr === state.year;
          var isStrong = !!strongSet[yr];
          var rec = activeScan.allYears.find(function (x) { return x.year === yr; });
          var dotCls = isStrong ? (rec && rec.polarity === 'tension' ? 'nan' : '') : 'empty';
          return '<button type="button" class="qzp-yr-btn' + (isStrong ? ' strong' : '') + (isOn ? ' on' : '') + '" data-qzp-year="' + yr + '">' +
            '<span>' + yr + '</span>' +
            '<span class="qzp-yr-dot ' + dotCls + '"></span>' +
            '<span class="qzp-yr-age">' + (yr - chart.input.y) + '岁</span>' +
          '</button>';
        }).join('') +
      '</div>';

      // 六大专题页签
      var tabsHtml = '<div class="qzp-tabs" role="tablist" aria-label="理法专题">' +
        TOPIC_ORDER.map(function (tk) {
          var on = tk === state.topicKey;
          return '<button type="button" role="tab" class="qzp-tab' + (on ? ' on' : '') + '" data-qzp-topic="' + tk + '" aria-selected="' + (on ? 'true' : 'false') + '">' +
            esc(TOPIC_TAB_LABEL[tk]) +
          '</button>';
        }).join('') +
      '</div>';

      var resCode = curDual ? curDual.resonance : 'quiet';
      var resLabel = curDual ? curDual.resonanceLabel : '平缓基线';
      var resIsNan = resCode === 'dual_sync' && curDual && trackIsNan(curDual.palace);

      var qiToggleHtml = state.topicKey === 'qi'
        ? '<div class="qzp-gender-seg" role="group" aria-label="妻夫星轨快切">' +
            '<button type="button" class="' + (effMale ? 'on' : '') + '" data-qzp-qi-track="male">男命轨</button>' +
            '<button type="button" class="' + (!effMale ? 'on' : '') + '" data-qzp-qi-track="female">女命轨</button>' +
          '</div>'
        : '';

      var dayNightHtml = persp.isDay
        ? '<span class="qzp-daynight-pill" title="《星平会海·分昼夜》昼生喜日木土">昼生得时：<b>日木土</b></span>'
        : '<span class="qzp-daynight-pill" title="《星平会海·分昼夜》夜生爱月火金">夜生得时：<b>月火金</b></span>';

      var activeZhis = [activePalaceTrack.zhi, activePalaceTrack.tiZhi, persp.xiaoxian.zhi];
      var refsText = (persp.topic && persp.topic.classicalRefs) ? persp.topic.classicalRefs.join(' · ') : '';

      var bodyHtml =
        // 1. 工具栏（过去10年/未来 + 任意年下拉 + 男女切换 + 昼夜得时 + 年份快选轨）
        '<div class="qzp-toolbar">' +
          '<div class="qzp-toolbar-top">' +
            '<div class="qzp-toolbar-left">' +
              '<div class="qzp-era-seg" role="group" aria-label="时间区间">' +
                '<button type="button" class="' + (state.era === 'past' ? 'on' : '') + '" data-qzp-era="past">过去10年</button>' +
                '<button type="button" class="' + (state.era === 'future' ? 'on' : '') + '" data-qzp-era="future">今明与未来</button>' +
              '</div>' +
              '<select data-qzp-year-select aria-label="任意年份" style="font-size:12px;padding:3px 7px;border-radius:6px;background:var(--qzp-card);color:var(--qzp-fg);border:1px solid var(--qzp-rule-2)">' +
                allYearOptions.join('') +
              '</select>' +
            '</div>' +
            '<div class="qzp-toolbar-right">' +
              '<div class="qzp-gender-seg" role="group" aria-label="命主性别">' +
                '<button type="button" class="' + (baseMale ? 'on' : '') + '" data-qzp-gender="1">男命</button>' +
                '<button type="button" class="' + (!baseMale ? 'on' : '') + '" data-qzp-gender="0">女命</button>' +
              '</div>' +
              dayNightHtml +
            '</div>' +
          '</div>' +
          railHtml +
          '<div class="qzp-toolbar-meta">' +
            '<span>行年 <b>' + state.year + '年（' + persp.age + '岁）</b> · 小限 <b>' + esc(persp.xiaoxian.house) + '（' + zhiName(persp.xiaoxian.zhi) + '）</b> · 洞微大限 <b>' + esc(persp.daxian.house) + '（' + zhiName(persp.daxian.zhi) + '）</b></span>' +
            '<span>悬停词条或月轨即亮左盘</span>' +
          '</div>' +
        '</div>' +

        // 2. 六大专题页签
        tabsHtml +

        // 3. 专题标题 + 双轨共振态 + 妻轨快切 + [对照同类年份]
        '<div class="qzp-ctrl-wrap">' +
          '<div class="qzp-dual-head">' +
            '<div class="qzp-dual-title">' +
              esc(activeRel ? activeRel.name : persp.topic.name) +
              '<span class="qzp-res-badge ' + esc(resCode) + (resIsNan ? ' is-nan' : '') + '">' + esc(resLabel) + '</span>' +
            '</div>' +
            '<div class="qzp-toolbar-right">' +
              qiToggleHtml +
              '<button type="button" class="qzp-ctrl-trigger' + (state.ctrlOpen ? ' on' : '') + '" data-qzp-ctrl-toggle aria-expanded="' + (state.ctrlOpen ? 'true' : 'false') + '">' +
                (state.ctrlOpen ? '收起同类年份对照' : '对照同类年份') +
              '</button>' +
            '</div>' +
          '</div>' +
          '<div class="qzp-ctrl-panel"' + (state.ctrlOpen ? '' : ' hidden') + '>' + ctrlHtml + '</div>' +
        '</div>' +

        // 4. 本命神煞 vs 流年神煞严分条
        buildShenshaPillsHtml(persp, activeZhis) +

        // 5. 六亲雷达矩阵（仅六亲页签）
        (state.topicKey === 'liuqin' ? buildLiuqinRadarHtml(persp, state.relativeId) : '') +

        // 6. 宫轨 × 星轨双轨摘要卡
        buildTrackCardsHtml(chart, activePalaceTrack, activeStarTrack, curDual) +

        // 7. 共用 12 月双色叠柱节律条
        renderMonthStrip(activePalaceTrack.monthly, state.activeMonth, {
          attr: 'data-qzp-month',
          dualMonths: activeDualMonths,
          peakLabel: activePeakLabel,
          showStarDot: true,
          interactiveLines: true
        }) +

        // 8. 体 / 用分层卡（纯抽象拓扑模式，零叙事词）
        renderTiYongCard(dyn, { abstractOnly: true }) +

        // 9. 三层抽象逻辑原语词条云（双向溯源）
        renderPrimitiveCloud(primResult, {
          title: '抽象逻辑原语 · ' + state.activeMonth + '月（' + esc(curDual ? curDual.jieqi : '') + '）',
          pinnedId: state.pinnedChipId
        }) +

        // 10. 古典出处与底栏演理台入口
        (refsText ? '<div class="qzp-guji-ref"><span><b>《星平会海》口径</b>' + esc(refsText) + '</span></div>' : '') +
        '<div class="qzp-foot-bar">' +
          '<span>仅用核心行限与双轨实历，低信号如实标注</span>' +
          '<a class="qzp-yanli-link" href="/yanli/?phase=blind">前往演理台做盲推/封存核验 ↗</a>' +
        '</div>';

      containerEl.innerHTML = '<div class="qzp-drawer is-open" data-open="true">' +
        '<button type="button" class="qzp-bar" data-qzp-toggle aria-expanded="true">' +
          '<span class="qzp-bar-main">' +
            '<span class="qzp-bar-title">理法透视<span class="qzp-bar-badge">双轨</span></span>' +
            '<span class="qzp-bar-summary"><b>' + state.year + '年</b> · 小限<b class="jin">' + esc(persp.xiaoxian.house) + '</b>（' + zhiName(persp.xiaoxian.zhi) + '） · 大限<b>' + esc(persp.daxian.house) + '</b></span>' +
          '</span>' +
          '<span class="qzp-bar-actions">' +
            '<span class="qzp-bar-toggle">收起 <span class="qzp-chev">▾</span></span>' +
          '</span>' +
        '</button>' +
        '<div class="qzp-body">' + bodyHtml + '</div>' +
      '</div>';

      state.ctx = {
        chart: chart,
        persp: persp,
        activeRel: activeRel,
        activePalaceTrack: activePalaceTrack,
        activeStarTrack: activeStarTrack,
        activeDualMonths: activeDualMonths,
        activeDualMonth: curDual,
        activeMonth: state.activeMonth,
        primResult: primResult,
        overlaySpec: overlaySpec
      };

      restoreRestingVisuals();
      bindEvents();
    }

    function bindEvents() {
      var toggleBtn = containerEl.querySelector('[data-qzp-toggle]');
      if (toggleBtn) {
        toggleBtn.onclick = function () {
          state.open = !state.open;
          if (!state.open) {
            state.pinnedChipId = null;
          }
          render();
        };
      }
      if (!state.open) return;

      // 过去/未来切换
      containerEl.querySelectorAll('[data-qzp-era]').forEach(function (btn) {
        btn.onclick = function () {
          var era = btn.getAttribute('data-qzp-era');
          if (era === state.era) return;
          state.era = era;
          var scans = getScans(state.ctx.chart);
          var targetScan = era === 'past' ? scans.past : scans.future;
          if (state.year < targetScan.range[0] || state.year > targetScan.range[1]) {
            state.year = (targetScan.targets && targetScan.targets.length)
              ? targetScan.targets[0].year
              : targetScan.range[0];
          }
          state.activeMonth = null;
          state.pinnedChipId = null;
          state.ctrlOpen = false;
          render();
        };
      });

      // 年份按钮
      containerEl.querySelectorAll('[data-qzp-year]').forEach(function (btn) {
        btn.onclick = function () {
          var yr = Number(btn.getAttribute('data-qzp-year'));
          if (!isFinite(yr) || yr === state.year) return;
          state.year = yr;
          state.activeMonth = null;
          state.pinnedChipId = null;
          state.ctrlOpen = false;
          render();
        };
      });

      // 任意年份下拉
      var yrSel = containerEl.querySelector('[data-qzp-year-select]');
      if (yrSel) {
        yrSel.onchange = function () {
          var yr = Number(yrSel.value);
          if (!isFinite(yr)) return;
          var curY = (host.getCurrentYear && host.getCurrentYear()) || curYearDefault;
          state.year = yr;
          state.era = yr < curY ? 'past' : 'future';
          state.activeMonth = null;
          state.pinnedChipId = null;
          state.ctrlOpen = false;
          render();
        };
      }

      // 性别切换（与主表单同步）
      containerEl.querySelectorAll('[data-qzp-gender]').forEach(function (btn) {
        btn.onclick = function () {
          var male = btn.getAttribute('data-qzp-gender') !== '0';
          state.qiCompareOpposite = false;
          state.pinnedChipId = null;
          if (host.setMale) host.setMale(male);
          else render();
        };
      });

      // 妻专题：男命轨 / 女命轨快速对照
      containerEl.querySelectorAll('[data-qzp-qi-track]').forEach(function (btn) {
        btn.onclick = function () {
          var wantMale = btn.getAttribute('data-qzp-qi-track') === 'male';
          var baseMale = host.getMale ? host.getMale() !== false : true;
          state.qiCompareOpposite = (wantMale !== baseMale);
          state.activeMonth = null;
          state.pinnedChipId = null;
          render();
        };
      });

      // 六大专题切换
      containerEl.querySelectorAll('[data-qzp-topic]').forEach(function (btn) {
        btn.onclick = function () {
          var tk = btn.getAttribute('data-qzp-topic');
          if (!tk || tk === state.topicKey) return;
          state.topicKey = tk;
          state.activeMonth = null;
          state.pinnedChipId = null;
          state.qiCompareOpposite = false;
          state.ctrlOpen = false;
          render();
        };
      });

      // 对照同类年份展开
      var ctrlBtn = containerEl.querySelector('[data-qzp-ctrl-toggle]');
      if (ctrlBtn) {
        ctrlBtn.onclick = function () {
          state.ctrlOpen = !state.ctrlOpen;
          render();
        };
      }

      // 对照卡跳转年份
      containerEl.querySelectorAll('[data-qzp-jump-year]').forEach(function (btn) {
        btn.onclick = function () {
          var yr = Number(btn.getAttribute('data-qzp-jump-year'));
          if (!isFinite(yr)) return;
          var curY = (host.getCurrentYear && host.getCurrentYear()) || curYearDefault;
          state.year = yr;
          state.era = yr < curY ? 'past' : 'future';
          state.activeMonth = null;
          state.pinnedChipId = null;
          state.ctrlOpen = false;
          render();
        };
      });

      // 六亲卡片切换
      containerEl.querySelectorAll('[data-qzp-rel]').forEach(function (btn) {
        btn.onclick = function () {
          var rid = btn.getAttribute('data-qzp-rel');
          if (!rid || rid === state.relativeId) return;
          state.relativeId = rid;
          state.activeMonth = null;
          state.pinnedChipId = null;
          render();
        };
      });

      // 十二月点击切换
      containerEl.querySelectorAll('[data-qzp-month]').forEach(function (btn) {
        btn.onclick = function () {
          var mo = Number(btn.getAttribute('data-qzp-month'));
          if (!isFinite(mo) || mo === state.activeMonth) return;
          state.activeMonth = mo;
          state.pinnedChipId = null;
          render();
        };
      });

      // 原语词条悬停 / 聚焦 / 点击锁定 → 双向圆盘溯源
      containerEl.querySelectorAll('.qzp-prim[data-prim-idx]').forEach(function (btn) {
        var idx = Number(btn.getAttribute('data-prim-idx'));
        var chip = state.ctx && state.ctx.primResult.chips[idx];
        if (!chip) return;

        function previewChip() {
          updateTraceBar(chip.trace, state.pinnedChipId === chip.id);
          applyCurrentOverlay(buildChipOverlaySpec(chip, state.ctx.overlaySpec, state.ctx.chart, state.ctx.persp, state.ctx.activeMonth));
        }

        btn.onmouseenter = previewChip;
        btn.onfocus = previewChip;
        btn.onmouseleave = function () { restoreRestingVisuals(); };
        btn.onblur = function () { restoreRestingVisuals(); };
        btn.onclick = function () {
          state.pinnedChipId = (state.pinnedChipId === chip.id) ? null : chip.id;
          syncChipHighlightClasses(null);
          restoreRestingVisuals();
        };
      });

      // 宫轨 / 星轨卡与月度双轨行悬停 → 单独高亮对应轨
      containerEl.querySelectorAll('[data-qzp-track-card], [data-qzp-track]').forEach(function (el) {
        var tk = el.getAttribute('data-qzp-track-card') || el.getAttribute('data-qzp-track');
        el.onmouseenter = function () {
          var spec = buildTrackOverlay(tk);
          if (spec) applyCurrentOverlay(spec);
        };
        el.onmouseleave = function () { restoreRestingVisuals(); };
      });

      // 本命 / 流年神煞 pill 悬停 → 点亮对应宫位
      containerEl.querySelectorAll('.qzp-sha-pill[data-sha-zhi]').forEach(function (btn) {
        var zhi = Number(btn.getAttribute('data-sha-zhi'));
        var lbl = btn.getAttribute('data-sha-label') || '';
        var sid = btn.getAttribute('data-sha-star') || '';
        btn.onmouseenter = function () {
          applyCurrentOverlay({
            palaces: [{ zhi: zhi, kind: 'shensha', tag: lbl }],
            natalStars: sid ? [{ id: sid, kind: 'en' }] : [],
            transits: [],
            arcs: []
          });
        };
        btn.onmouseleave = function () { restoreRestingVisuals(); };
      });
    }

    // 反向联动：从 /qizheng/ 圆盘悬停/点击本命星曜 → 反向高亮关联原语词条
    function highlightFromWheel(starId) {
      if (!state.open || !state.ctx || !starId) return;
      var chart = state.ctx.chart;
      var st = chart && chart.byId ? chart.byId[starId] : null;
      var chips = state.ctx.primResult.chips || [];
      var matched = chips.filter(function (c) {
        var inStars = (c.highlightStars || []).some(function (s) {
          return s === 'natal:' + starId || s === 'transit:' + starId;
        });
        var inPalace = st && (c.highlightPalaces || []).indexOf(st.zhi) >= 0;
        return inStars || inPalace;
      });
      if (matched.length) {
        syncChipHighlightClasses(matched.map(function (c) { return c.id; }));
        updateTraceBar('盘面联动：' + (st ? st.n : starId) + '关联原语 → ' + matched.map(function (c) { return c.text; }).join(' · '), false);
      } else {
        syncChipHighlightClasses(null);
        updateTraceBar('盘面联动：' + (st ? st.n : starId) + '当前月未直接进入本专题核心受力链', false);
      }
    }

    function clearWheelLink() {
      if (!state.open || !state.ctx) return;
      syncChipHighlightClasses(null);
      restoreRestingVisuals();
    }

    render();

    return {
      update: render,
      isOpen: function () { return state.open; },
      setOpen: function (flag) {
        state.open = !!flag;
        if (!state.open) state.pinnedChipId = null;
        render();
      },
      highlightFromWheel: highlightFromWheel,
      clearWheelLink: clearWheelLink,
      getState: function () { return Object.assign({}, state); }
    };
  }

  var api = {
    renderMonthStrip: renderMonthStrip,
    renderTiYongCard: renderTiYongCard,
    renderPolarities: renderPolarities,
    renderPrimitiveCloud: renderPrimitiveCloud,
    renderControlCompare: renderControlCompare,
    applyWheelOverlay: applyWheelOverlay,
    buildChipOverlaySpec: buildChipOverlaySpec,
    mountPerspectivePanel: mountPerspectivePanel
  };

  if (isNode) module.exports = api;
  else root.QZ_PERSPECTIVE = api;
})(this);
