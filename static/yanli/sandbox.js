/* =========================================================
   观象演理台 · Phase 1 反事实沙盘交互控制器
   ---------------------------------------------------------
   包含：
     · 上下分栏拖拽调节与暗红夜视微调态
     · 跨视口「天人连线」SVG 覆层（60fps 实时追踪天幕星官与案头盘面）
     · 实验一：通关与「贪生忘克」（五行力学可拖拽沙盘）
     · 实验二：顺逆伏留与「缠度」联动（二十八宿真实不等宽拖行 + XP 实历留逆轨）
     · 实验三：晨见夕伏与「晦朔/灼烧」（圆形日晷拨盘 + 真实地平高度与晨昏光影）
   ========================================================= */
(function () {
  'use strict';

  var QZ = window.QZ;
  var XP = window.XP;
  var LOGIC = window.QZ_LOGIC;
  var SKY_DATA = window.QZ_SKY_DATA;
  var CHANDU = window.QZ_CHANDU_DATA;

  var $ = function (id) { return document.getElementById(id); };
  var SVG_NS = 'http://www.w3.org/2000/svg';
  var RAD = Math.PI / 180, DEG = 180 / Math.PI;
  function mod(a, n) { return ((a % n) + n) % n; }
  function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function f1(x) { return x.toFixed(1); }

  // 五行色变量名
  var WX_VAR = { '木': 'var(--wx-mu)', '火': 'var(--wx-huo)', '土': 'var(--wx-tu)', '金': 'var(--wx-jin)', '水': 'var(--wx-shui)' };

  /* ================ 全局状态 ================ */
  var state = {
    exp: 'tongguan', // 'tongguan' | 'chandu' | 'chenxi'
    nightVision: false,
    hoverTarget: null, // { selector, xiuIdx, planetId, tone }

    // 实验一：通关与贪生忘克
    exp1: {
      presetIdx: 0,
      medInPlace: true,
      medPos: { x: 210, y: 210 }, // SVG 420x420 内当前拖动坐标
      dragging: false
    },

    // 实验二：顺逆伏留与缠度
    exp2: {
      starId: 'tu',      // 'tu' | 'huo' | 'mu' | 'yue'
      progress: 0.42,    // 真实逆行窗口内进度 0..1
      freeLon: null,     // 手动在宿环拖行时的覆盖黄经；null 表示严格跟踪实历时间轨
      draggingWheel: false,
      lastXiu: -1
    },

    // 实验三：晨见夕伏与灼烧
    exp3: {
      planetKey: 'venus', // 'venus' | 'mercury'
      dayOffset: 0,       // 相对基准日期的天数偏移
      localHour: 19.35,   // 16.5 (黄昏) .. 32.5 (次日 08:30 晨光)
      draggingDial: false
    }
  };

  /* ================ 初始化天幕引擎 ================ */
  var skyDome = new window.SkyDome($('skyCanvas'), {
    data: SKY_DATA,
    logic: LOGIC,
    QZ: QZ,
    onFrame: drawTether
  });

  /* ================ 顶部导航与展卷回链 ================ */
  var params = new URLSearchParams(location.search);
  var fromUrl = params.get('from');
  if (fromUrl && fromUrl.charAt(0) === '/') {
    $('scrollModeLink').href = fromUrl;
    $('scrollModeLink').textContent = '← 展卷模式';
  }
  var initExp = params.get('exp');
  if (initExp === 'tongguan' || initExp === 'chandu' || initExp === 'chenxi') {
    state.exp = initExp;
  }

  /* ================ 暗红夜视微调态 ================ */
  function setNightVision(on) {
    state.nightVision = !!on;
    document.body.classList.toggle('night-vision', state.nightVision);
    $('nvToggle').setAttribute('aria-pressed', state.nightVision ? 'true' : 'false');
    skyDome.setState({ nightVision: state.nightVision });
    try { localStorage.setItem('yanli.nv', state.nightVision ? '1' : '0'); } catch (e) {}
  }
  $('nvToggle').addEventListener('click', function () { setNightVision(!state.nightVision); });
  try {
    if (localStorage.getItem('yanli.nv') === '1') setNightVision(true);
  } catch (e) {}

  /* ================ 天幕穹顶开关（收起后腾出整屏推演空间） ================ */
  var skyOpen = true;
  var skyUserPref = {}; // 按阶段记忆用户手动开关：'sandbox' | 'deduce'
  try { skyUserPref = JSON.parse(localStorage.getItem('yanli.skyPref.v1') || '{}'); } catch (e) { skyUserPref = {}; }

  function applySkyOpen(open) {
    skyOpen = !!open;
    document.body.classList.toggle('sky-collapsed', !skyOpen);
    var btn = $('skyToggle');
    if (btn) {
      btn.setAttribute('aria-pressed', skyOpen ? 'true' : 'false');
      btn.textContent = skyOpen ? '收起天幕' : '抬头观星';
    }
    if (skyOpen) {
      requestAnimationFrame(function () {
        if (skyDome._resize) skyDome._resize();
        drawTether();
      });
    } else {
      $('tetherOverlay').innerHTML = '';
    }
  }

  function syncSkyForPhase(phase) {
    var group = phase === 'sandbox' ? 'sandbox' : 'deduce';
    if (skyUserPref[group] != null) applySkyOpen(skyUserPref[group]);
    // 默认：Phase 1 沙盘保留天幕；Phase 2/3 推演默认收起天幕，不遮挡宣纸案头，随时可一键「抬头观星」
    else applySkyOpen(group === 'sandbox');
  }

  if ($('skyToggle')) {
    $('skyToggle').addEventListener('click', function () {
      var next = !skyOpen;
      var group = currentPhase === 'sandbox' ? 'sandbox' : 'deduce';
      skyUserPref[group] = next;
      try { localStorage.setItem('yanli.skyPref.v1', JSON.stringify(skyUserPref)); } catch (e) {}
      applySkyOpen(next);
    });
  }

  /* ================ 上下分栏拖拽手柄 ================ */
  (function initSplitter() {
    var handle = $('splitHandle');
    var shell = $('ylShell');
    var skyRatio = window.innerWidth <= 860 ? 35 : 42;
    var dragging = false;

    function applyRatio(pct) {
      skyRatio = clamp(pct, 22, 72);
      document.documentElement.style.setProperty('--sky-ratio', skyRatio.toFixed(2) + '%');
      drawTether();
    }

    handle.addEventListener('pointerdown', function (ev) {
      dragging = true;
      handle.classList.add('dragging');
      handle.setPointerCapture(ev.pointerId);
      ev.preventDefault();
    });
    handle.addEventListener('pointermove', function (ev) {
      if (!dragging) return;
      var rect = shell.getBoundingClientRect();
      var pct = ((ev.clientY - rect.top) / rect.height) * 100;
      applyRatio(pct);
    });
    function endDrag() {
      if (!dragging) return;
      dragging = false;
      handle.classList.remove('dragging');
    }
    handle.addEventListener('pointerup', endDrag);
    handle.addEventListener('pointercancel', endDrag);
    handle.addEventListener('dblclick', function () {
      applyRatio(window.innerWidth <= 860 ? 35 : 42);
    });
    handle.addEventListener('keydown', function (ev) {
      if (ev.key === 'ArrowUp') { applyRatio(skyRatio - 4); ev.preventDefault(); }
      else if (ev.key === 'ArrowDown') { applyRatio(skyRatio + 4); ev.preventDefault(); }
    });
  })();

  /* ================ 跨视口「天人连线」渲染 ================ */
  var activeTether = null; // { selector, xiuIdx, planetId, tone }

  function drawTether() {
    var svg = $('tetherOverlay');
    if (!skyOpen) {
      if (svg.childNodes.length) svg.innerHTML = '';
      return;
    }
    var target = state.hoverTarget || activeTether;
    if (!target || !target.selector) {
      if (svg.childNodes.length) svg.innerHTML = '';
      return;
    }
    var el = $('paperStage').querySelector(target.selector);
    if (!el) {
      if (svg.childNodes.length) svg.innerHTML = '';
      return;
    }
    var r = el.getBoundingClientRect();
    var paperRect = $('paperPane').getBoundingClientRect();
    // 若起点被滚出案头可见区则淡隐，绝不穿帮压过顶栏
    if (r.width === 0 || r.bottom < paperRect.top + 4 || r.top > paperRect.bottom) {
      if (svg.childNodes.length) svg.innerHTML = '';
      return;
    }
    var x1 = r.left + r.width / 2;
    var y1 = r.top + r.height / 2;

    var dst = null;
    if (target.planetId) dst = skyDome.getPlanetAnchor(target.planetId);
    if ((!dst || !dst.visible) && target.xiuIdx != null && target.xiuIdx >= 0) {
      dst = skyDome.getXiuAnchor(target.xiuIdx);
    }
    if (!dst || !dst.visible) {
      if (svg.childNodes.length) svg.innerHTML = '';
      return;
    }
    var x2 = dst.x, y2 = dst.y;
    var dy = y1 - y2;
    if (dy < 24) {
      if (svg.childNodes.length) svg.innerHTML = '';
      return;
    }

    var strokeCol = state.nightVision
      ? (target.tone === 'cinnabar' ? '#E37260' : '#D47E6B')
      : (target.tone === 'cinnabar' ? '#E07A62' : '#D9AE4E');

    // 平滑 S 型微光引线（中段轻淡如丝，不遮挡阅读与标签）
    var cx1 = x1;
    var cy1 = y1 - dy * 0.44;
    var cx2 = x2;
    var cy2 = y2 + dy * 0.42;
    var d = `M ${f1(x1)} ${f1(y1)} C ${f1(cx1)} ${f1(cy1)}, ${f1(cx2)} ${f1(cy2)}, ${f1(x2)} ${f1(y2)}`;

    svg.innerHTML =
      `<defs>
        <linearGradient id="ylTetherGrad" x1="${f1(x1)}" y1="${f1(y1)}" x2="${f1(x2)}" y2="${f1(y2)}" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="${strokeCol}" stop-opacity="0.58"/>
          <stop offset="45%" stop-color="${strokeCol}" stop-opacity="0.16"/>
          <stop offset="100%" stop-color="${strokeCol}" stop-opacity="0.86"/>
        </linearGradient>
      </defs>
      <path d="${d}" fill="none" stroke="url(#ylTetherGrad)" stroke-width="1.15" stroke-dasharray="3 4"/>
      <circle cx="${f1(x1)}" cy="${f1(y1)}" r="2.8" fill="${strokeCol}" fill-opacity="0.72"/>
      <circle cx="${f1(x2)}" cy="${f1(y2)}" r="4.5" fill="none" stroke="${strokeCol}" stroke-width="1.15" stroke-opacity="0.88"/>
      <circle cx="${f1(x2)}" cy="${f1(y2)}" r="1.8" fill="${strokeCol}"/>`;
  }

  $('paperPane').addEventListener('scroll', drawTether, { passive: true });

  /* ================ 通用盘面坐标辅助 ================ */
  var CX = 210, CY = 210;
  // 与 static/qizheng/index.html 统一：南上东左（午在上、卯在左、黄经增则逆时针）
  function wheelAng(lon) { return (270 + lon - 315) * RAD; }
  function wheelPt(lon, r) {
    var a = wheelAng(lon);
    return [CX + r * Math.cos(a), CY - r * Math.sin(a)];
  }
  function arcPath(a0, a1, r1, r2) {
    var p0 = wheelPt(a0, r1), p1 = wheelPt(a1, r1), p2 = wheelPt(a1, r2), p3 = wheelPt(a0, r2);
    var big = mod(a1 - a0, 360) > 180 ? 1 : 0;
    return `M${f1(p0[0])} ${f1(p0[1])} A${r1} ${r1} 0 ${big} 0 ${f1(p1[0])} ${f1(p1[1])} L${f1(p2[0])} ${f1(p2[1])} A${r2} ${r2} 0 ${big} 1 ${f1(p3[0])} ${f1(p3[1])}Z`;
  }

  // 把鼠标/触屏客户端坐标转为 SVG viewBox (0..420) 坐标
  function clientToSVG(svgEl, clientX, clientY) {
    var r = svgEl.getBoundingClientRect();
    return {
      x: ((clientX - r.left) / r.width) * 420,
      y: ((clientY - r.top) / r.height) * 420
    };
  }

  /* =========================================================
     实验一：通关与「贪生忘克」（五行力学反事实沙盘）
     ========================================================= */
  var EXP1_UTC = Date.UTC(2026, 5, 15, 12, 0);
  var EXP1_LAYOUT = {
    atk: { x: 146, y: 222 },
    medHome: { x: 210, y: 178 },
    medOut: { x: 378, y: 42 },   // 置于外环右上角留白处，绝不遮压二十八宿与十二宫文字
    tgt: { x: 274, y: 222 },
    palaceCenter: { x: 210, y: 210 },
    palaceRadius: 96
  };

  function getExp1Preset() {
    return LOGIC.TONGGUAN_PRESETS[state.exp1.presetIdx];
  }

  function renderExp1() {
    var preset = getExp1Preset();
    var starts = QZ.xiuStarts(EXP1_UTC);
    var res = LOGIC.evalTongguan(preset, { inPlace: state.exp1.medInPlace }, EXP1_UTC);
    var isResolved = res.mode === 'tongguan';

    $('modeStamp').textContent = '反事实沙盘态 · 可自由拖拽';
    $('modeStamp').className = 'yl-mode-stamp counterfactual';
    if (!fromUrl) $('scrollModeLink').href = '/guji/xing-ping-hui-hai/056/';

    var atk = res.stars[0], med = res.stars[1], tgt = res.stars[2];
    var mp = state.exp1.medPos;
    var ap = EXP1_LAYOUT.atk, tp = EXP1_LAYOUT.tgt;

    // SVG 盘面：外环真实二十八宿与十二宫轮廓 + 中央「本宫力学场」
    var R1 = 186, R2 = 160, R3 = 130, R4 = EXP1_LAYOUT.palaceRadius;
    var s = '<svg class="yl-disc" id="exp1Svg" viewBox="0 0 420 420" role="img" aria-label="通关与贪生忘克力学沙盘">';

    // 1. 淡淡的二十八宿外环（支持悬停点亮天幕）
    for (var i = 0; i < 28; i++) {
      var a0 = starts[i], a1 = starts[(i + 1) % 28], w = mod(a1 - a0, 360);
      var isStarXiu = (i === atk.xiu.i || i === tgt.xiu.i || (isResolved && i === med.xiu.i));
      s += `<path class="xiu-seg${isStarXiu ? ' on' : ''}" data-xiu="${i}" d="${arcPath(a0, a0 + w, R1, R2)}"/>`;
      if (w >= 4.5) {
        var np = wheelPt(a0 + w / 2, (R1 + R2) / 2);
        s += `<text class="xiu-name${isStarXiu ? ' on' : ''}" x="${f1(np[0])}" y="${f1(np[1])}">${QZ.XIU[i].n}</text>`;
      }
    }
    s += `<circle class="ring-soft" cx="${CX}" cy="${CY}" r="${R1}"/><circle class="ring" cx="${CX}" cy="${CY}" r="${R2}"/>`;

    // 2. 十二宫环（高亮本局主宫）
    for (var k = 0; k < 12; k++) {
      var ga0 = k * 30, zhi = mod(10 - k, 12);
      var isFocus = zhi === preset.focusZhi;
      s += `<path class="gong-seg${isFocus ? (isResolved ? ' focus' : ' clash') : ''}" d="${arcPath(ga0, ga0 + 30, R2, R3)}"/>`;
      var zp = wheelPt(ga0 + 15, (R2 + R3) / 2);
      s += `<text class="gong-zhi${isFocus ? ' focus' : ''}" x="${f1(zp[0])}" y="${f1(zp[1])}">${QZ.ZHI[zhi]}</text>`;
    }
    s += `<circle class="ring" cx="${CX}" cy="${CY}" r="${R3}"/>`;

    // 3. 中央「本宫通关场」边界圆（拖出此圆即离开本宫通关位）
    var palaceStroke = isResolved ? 'rgba(217,174,78,0.5)' : 'rgba(224,122,98,0.52)';
    var palaceFill = isResolved ? 'rgba(217,174,78,0.05)' : 'rgba(224,122,98,0.05)';
    s += `<circle cx="${CX}" cy="${CY}" r="${R4}" fill="${palaceFill}" stroke="${palaceStroke}" stroke-width="1.2" stroke-dasharray="5 5"/>`;
    s += `<text x="${CX}" y="138" text-anchor="middle" font-family="var(--font-serif)" font-size="11.5" fill="var(--ink-muted)" letter-spacing="0.14em">${QZ.ZHI[preset.focusZhi]}宫${QZ.CI[preset.focusZhi]} · 受力场</text>`;

    // 宫外暂置区（位于外环右上角清净留白处）
    if (isResolved) {
      s += `<circle cx="${EXP1_LAYOUT.medOut.x}" cy="${EXP1_LAYOUT.medOut.y}" r="24" fill="rgba(23,19,31,0.82)" stroke="var(--paper-rule-2)" stroke-dasharray="3 4"/>`;
      s += `<text x="${EXP1_LAYOUT.medOut.x}" y="${EXP1_LAYOUT.medOut.y + 3}" text-anchor="middle" font-family="var(--font-serif)" font-size="10" fill="var(--ink-faint)">拖出此宫</text>`;
    }

    // 4. 能量弧线（实时跟随土星位置）
    s += '<defs>';
    s += '<marker id="arrGold" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M1 1.5 L8.5 5 L1 8.5 Z" fill="var(--gold)"/></marker>';
    s += '<marker id="arrRed" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto"><path d="M1 1.5 L8.5 5 L1 8.5 Z" fill="var(--cinnabar)"/></marker>';
    s += '</defs>';

    if (isResolved) {
      // 柔和的火→土、土→金双相生流动弧线 + 被化解的极淡虚线
      var m1x = (ap.x + mp.x) / 2 - 12, m1y = (ap.y + mp.y) / 2 - 20;
      var m2x = (mp.x + tp.x) / 2 + 12, m2y = (mp.y + tp.y) / 2 - 20;
      s += `<path class="yl-flow-muted" d="M ${f1(ap.x + 22)} ${f1(ap.y + 4)} Q ${CX} ${f1(ap.y + 32)} ${f1(tp.x - 22)} ${f1(tp.y + 4)}"/>`;
      s += `<path class="yl-flow-sheng" marker-end="url(#arrGold)" d="M ${f1(ap.x + 12)} ${f1(ap.y - 16)} Q ${f1(m1x)} ${f1(m1y)} ${f1(mp.x - 20)} ${f1(mp.y + 6)}"/>`;
      s += `<path class="yl-flow-sheng" marker-end="url(#arrGold)" d="M ${f1(mp.x + 20)} ${f1(mp.y + 6)} Q ${f1(m2x)} ${f1(m2y)} ${f1(tp.x - 12)} ${f1(tp.y - 16)}"/>`;
      s += `<text x="${f1(m1x - 4)}" y="${f1(m1y + 6)}" text-anchor="middle" font-family="var(--font-serif)" font-size="11" fill="var(--gold)">${atk.wx}生${med.wx}</text>`;
      s += `<text x="${f1(m2x + 4)}" y="${f1(m2y + 6)}" text-anchor="middle" font-family="var(--font-serif)" font-size="11" fill="var(--gold)">${med.wx}生${tgt.wx}</text>`;
      s += `<text x="${CX}" y="${f1(ap.y + 28)}" text-anchor="middle" font-family="var(--font-serif)" font-size="10.5" fill="var(--ink-faint)">贪生忘克 · 冲势转柔</text>`;
    } else {
      // 通关断开：暗红朱砂直克光束直劈目标
      s += `<path class="yl-flow-ke" marker-end="url(#arrRed)" d="M ${f1(ap.x + 24)} ${f1(ap.y)} Q ${CX} ${f1(ap.y - 14)} ${f1(tp.x - 24)} ${f1(tp.y)}"/>`;
      s += `<text x="${CX}" y="${f1(ap.y - 20)}" text-anchor="middle" font-family="var(--font-serif)" font-size="12" font-weight="600" fill="var(--cinnabar)">${atk.wx}克${tgt.wx} · 直冲无制</text>`;
    }

    // 5. 三颗星曜印章节点（攻击星、受克星、可拖拽通关星）
    function drawSealNode(star, x, y, opts) {
      var col = WX_VAR[star.wx] || 'var(--ink-1)';
      var stroke = opts.draggable ? 'var(--gold)' : (opts.clashed ? 'var(--cinnabar)' : col);
      var fill = opts.draggable ? 'rgba(38,31,24,0.95)' : 'rgba(26,22,19,0.94)';
      var out = `<g class="yl-star-node${opts.draggable ? ' draggable' : ''}" data-tether-id="exp1-${star.id}" data-xiu="${star.xiu.i}" data-role="${star.role}" transform="translate(${f1(x)},${f1(y)})">`;
      if (opts.draggable) {
        out += `<circle r="25" fill="none" stroke="${isResolved ? 'var(--gold)' : 'var(--ink-faint)'}" stroke-width="1" stroke-dasharray="3 3" opacity="0.72"/>`;
      }
      if (opts.clashed) {
        out += `<circle r="24" fill="var(--cinnabar-soft)" stroke="var(--cinnabar)" stroke-width="1" opacity="0.8"/>`;
      }
      out += `<circle r="19.5" fill="${fill}" stroke="${stroke}" stroke-width="${opts.draggable ? 1.8 : 1.3}"/>`;
      out += `<text class="yl-star-glyph" fill="${col}" y="-1">${star.s}</text>`;
      out += `<text class="yl-star-tag" y="31">${opts.sub}</text>`;
      out += '</g>';
      return out;
    }

    s += drawSealNode(atk, ap.x, ap.y, { sub: atk.n + ' · 攻' });
    s += drawSealNode(tgt, tp.x, tp.y, { sub: tgt.n + (isResolved ? ' · 得生' : ' · 受克'), clashed: !isResolved });
    s += drawSealNode(med, mp.x, mp.y, { sub: isResolved ? med.n + ' · 拖我离宫' : '已离宫 · 拖回', draggable: true });
    s += '</svg>';

    $('paperStage').innerHTML = s;

    // 极简控件：一键移离/归位 + 三组经典五行通关局
    var ctrlHtml = `<div class="yl-ctrl-row">
      <button type="button" class="yl-chip ${isResolved ? 'danger' : 'on'}" id="exp1ToggleBtn">${isResolved ? '移离' + med.n + '（断通关）' : '拖回' + med.n + '（复通关）'}</button>
    </div>
    <div class="yl-ctrl-row">
      ${LOGIC.TONGGUAN_PRESETS.map(function (p, idx) {
        return `<button type="button" class="yl-chip${idx === state.exp1.presetIdx ? ' on' : ''}" data-preset="${idx}">${p.name}</button>`;
      }).join('')}
    </div>
    <p class="yl-hint">亲手拖走中间的「${med.n}」移出虚线宫界，观察能量链断开的瞬间。</p>`;
    $('paperControls').innerHTML = ctrlHtml;

    // 右侧宣纸理法题跋
    var q = CHANDU.quotes.shengke;
    $('paperNote').innerHTML = `
      <div class="yl-verdict-head">
        <span class="yl-seal ${res.tone}">${res.badge}</span>
        <h2 class="yl-verdict-title">${res.label}</h2>
      </div>
      <div class="yl-readout">
        <span>主宫<b>${QZ.ZHI[preset.focusZhi]}宫${QZ.CI[preset.focusZhi]}</b></span>
        <span>格局<b>${isResolved ? atk.wx + '→' + med.wx + '→' + tgt.wx : atk.wx + ' ✕→ ' + tgt.wx}</b></span>
        <span>对应星宿<b>${QZ.XIU[med.xiu.i].full}宿</b></span>
      </div>
      <div class="yl-section">
        <span class="yl-section-label">理法力学</span>
        <p class="yl-physics">${res.physics}</p>
      </div>
      <div class="yl-section">
        <span class="yl-section-label">象意留白</span>
        <p class="yl-imagery">${res.imagery}</p>
      </div>
      <div class="yl-guji-block">
        <div class="yl-guji-head">
          <span class="yl-guji-src">《星平会海 · ${q.title}》</span>
          <a class="yl-guji-link" href="/guji/xing-ping-hui-hai/${q.pian}/#${q.anchor}">展卷读原文 ↗</a>
        </div>
        <p class="yl-guji-verse">${q.text}</p>
        <p class="yl-guji-sub">${preset.context}</p>
      </div>`;

    // 同步上方天幕穹顶（展示三星所在真实二十八宿星官）
    var hlXius = [atk.xiu.i, tgt.xiu.i];
    if (isResolved) hlXius.push(med.xiu.i);
    var skyPlanets = [
      { id: atk.id, label: atk.s, shortLabel: atk.s, wx: atk.wx, lon: atk.lon, lat: 0, haloScale: isResolved ? 1.0 : 1.35 },
      { id: tgt.id, label: tgt.s, shortLabel: tgt.s, wx: tgt.wx, lon: tgt.lon, lat: 0, haloScale: 1.0 }
    ];
    if (isResolved) {
      skyPlanets.push({ id: med.id, label: med.s + '（通关）', shortLabel: med.s, wx: med.wx, lon: med.lon, lat: 0, haloScale: 1.3 });
    }
    skyDome.setState({
      mode: 'ecliptic',
      utc: EXP1_UTC,
      targetLon: preset.mediator.lon,
      activeXiu: isResolved ? med.xiu.i : tgt.xiu.i,
      highlightXius: hlXius,
      planets: skyPlanets,
      sun: null
    });
    $('skyCaption').innerHTML = `<b>${QZ.XIU[med.xiu.i].full}宿</b> · ${isResolved ? med.n + '居宫通关，天幕星官流转平顺' : med.n + '离宫，' + atk.n + '直克' + tgt.n}`;

    // 设置默认「天人连线」：通关时锚定土星，断开时锚定受克之星
    activeTether = {
      selector: `[data-tether-id="exp1-${isResolved ? med.id : tgt.id}"]`,
      xiuIdx: isResolved ? med.xiu.i : tgt.xiu.i,
      planetId: isResolved ? med.id : tgt.id,
      tone: isResolved ? 'gold' : 'cinnabar'
    };

    // 绑定拖拽与点击交互
    bindExp1Events(preset);
    drawTether();
  }

  function bindExp1Events(preset) {
    var svgEl = $('exp1Svg');
    var medNode = svgEl.querySelector('[data-role="mediator"]');

    $('exp1ToggleBtn').onclick = function () {
      state.exp1.medInPlace = !state.exp1.medInPlace;
      state.exp1.medPos = state.exp1.medInPlace
        ? { x: EXP1_LAYOUT.medHome.x, y: EXP1_LAYOUT.medHome.y }
        : { x: EXP1_LAYOUT.medOut.x, y: EXP1_LAYOUT.medOut.y };
      renderExp1();
    };

    $('paperControls').querySelectorAll('[data-preset]').forEach(function (btn) {
      btn.onclick = function () {
        state.exp1.presetIdx = +btn.dataset.preset;
        state.exp1.medInPlace = true;
        state.exp1.medPos = { x: EXP1_LAYOUT.medHome.x, y: EXP1_LAYOUT.medHome.y };
        renderExp1();
      };
    });

    // 直接拖拽土星（通关星）
    medNode.addEventListener('pointerdown', function (ev) {
      state.exp1.dragging = true;
      medNode.setPointerCapture(ev.pointerId);
      ev.preventDefault();
    });

    medNode.addEventListener('pointermove', function (ev) {
      if (!state.exp1.dragging) return;
      var pt = clientToSVG(svgEl, ev.clientX, ev.clientY);
      pt.x = clamp(pt.x, 32, 388);
      pt.y = clamp(pt.y, 32, 388);
      state.exp1.medPos = pt;
      var dist = Math.hypot(pt.x - EXP1_LAYOUT.palaceCenter.x, pt.y - EXP1_LAYOUT.palaceCenter.y);
      var nextInPlace = dist <= EXP1_LAYOUT.palaceRadius - 6;
      if (nextInPlace !== state.exp1.medInPlace) {
        state.exp1.medInPlace = nextInPlace;
      }
      // 实时重绘 SVG 与状态，无卡顿
      renderExp1DuringDrag(preset);
    });

    function stopMedDrag() {
      if (!state.exp1.dragging) return;
      state.exp1.dragging = false;
      // 松手轻吸附到宫内通关位或宫外暂置位，避免盖住文字
      state.exp1.medPos = state.exp1.medInPlace
        ? { x: EXP1_LAYOUT.medHome.x, y: EXP1_LAYOUT.medHome.y }
        : { x: EXP1_LAYOUT.medOut.x, y: EXP1_LAYOUT.medOut.y };
      renderExp1();
    }
    medNode.addEventListener('pointerup', stopMedDrag);
    medNode.addEventListener('pointercancel', stopMedDrag);

    // 悬停盘面任意星曜或二十八宿，立即更新「天人连线」
    bindHoverTether(svgEl);
  }

  // 拖拽中轻量更新（避免重建绑定丢失 pointerCapture）
  function renderExp1DuringDrag(preset) {
    var svgEl = $('exp1Svg');
    if (!svgEl) return;
    var medNode = svgEl.querySelector('[data-role="mediator"]');
    var mp = state.exp1.medPos;
    medNode.setAttribute('transform', `translate(${f1(mp.x)},${f1(mp.y)})`);

    var res = LOGIC.evalTongguan(preset, { inPlace: state.exp1.medInPlace }, EXP1_UTC);
    var isResolved = res.mode === 'tongguan';
    var atk = res.stars[0], med = res.stars[1], tgt = res.stars[2];
    var ap = EXP1_LAYOUT.atk, tp = EXP1_LAYOUT.tgt;

    // 动态重绘能量弧线
    svgEl.querySelectorAll('.yl-flow-sheng, .yl-flow-ke, .yl-flow-muted').forEach(function (el) { el.remove(); });
    var ns = SVG_NS;
    function addPath(cls, d, marker) {
      var p = document.createElementNS(ns, 'path');
      p.setAttribute('class', cls);
      p.setAttribute('d', d);
      if (marker) p.setAttribute('marker-end', marker);
      svgEl.insertBefore(p, svgEl.querySelector('.yl-star-node'));
    }
    if (isResolved) {
      var m1x = (ap.x + mp.x) / 2 - 14, m1y = (ap.y + mp.y) / 2 - 22;
      var m2x = (mp.x + tp.x) / 2 + 14, m2y = (mp.y + tp.y) / 2 - 22;
      addPath('yl-flow-muted', `M ${f1(ap.x + 22)} ${f1(ap.y + 4)} Q ${CX} ${f1(ap.y + 34)} ${f1(tp.x - 22)} ${f1(tp.y + 4)}`);
      addPath('yl-flow-sheng', `M ${f1(ap.x + 12)} ${f1(ap.y - 16)} Q ${f1(m1x)} ${f1(m1y)} ${f1(mp.x - 20)} ${f1(mp.y + 6)}`, 'url(#arrGold)');
      addPath('yl-flow-sheng', `M ${f1(mp.x + 20)} ${f1(mp.y + 6)} Q ${f1(m2x)} ${f1(m2y)} ${f1(tp.x - 12)} ${f1(tp.y - 16)}`, 'url(#arrGold)');
    } else {
      addPath('yl-flow-ke', `M ${f1(ap.x + 24)} ${f1(ap.y)} Q ${CX} ${f1(ap.y - 14)} ${f1(tp.x - 24)} ${f1(tp.y)}`, 'url(#arrRed)');
    }

    // 同步右侧理法与天幕状态
    var seal = $('paperNote').querySelector('.yl-seal');
    var title = $('paperNote').querySelector('.yl-verdict-title');
    var phys = $('paperNote').querySelector('.yl-physics');
    var img = $('paperNote').querySelector('.yl-imagery');
    if (seal) { seal.className = 'yl-seal ' + res.tone; seal.textContent = res.badge; }
    if (title) title.textContent = res.label;
    if (phys) phys.textContent = res.physics;
    if (img) img.textContent = res.imagery;

    skyDome.setState({
      activeXiu: isResolved ? med.xiu.i : tgt.xiu.i,
      planets: isResolved
        ? [
            { id: atk.id, label: atk.s, shortLabel: atk.s, wx: atk.wx, lon: atk.lon, lat: 0, haloScale: 1.0 },
            { id: med.id, label: med.s + '（通关）', shortLabel: med.s, wx: med.wx, lon: med.lon, lat: 0, haloScale: 1.3 },
            { id: tgt.id, label: tgt.s, shortLabel: tgt.s, wx: tgt.wx, lon: tgt.lon, lat: 0, haloScale: 1.0 }
          ]
        : [
            { id: atk.id, label: atk.s, shortLabel: atk.s, wx: atk.wx, lon: atk.lon, lat: 0, haloScale: 1.35 },
            { id: tgt.id, label: tgt.s, shortLabel: tgt.s, wx: tgt.wx, lon: tgt.lon, lat: 0, haloScale: 1.0 }
          ]
    });
    drawTether();
  }

  /* =========================================================
     实验二：顺逆伏留与「缠度」联动（严格 XP/QZ 实历）
     ========================================================= */
  var EXP2_STARS = [
    { id: 'tu',  name: '土星（留逆典范）' },
    { id: 'huo', name: '火星' },
    { id: 'mu',  name: '木星' },
    { id: 'yue', name: '太阴（速历廿八宿）' }
  ];

  function getExp2Snapshot() {
    var starId = state.exp2.starId;
    var star = QZ.STAR[starId];
    var win = LOGIC.getRealRetroWindow(starId);
    var utc = win.start + (win.end - win.start) * state.exp2.progress;
    var realLon = XP.lonOf(star.src, utc);
    var speed = XP.speedOf(star.src, utc);
    var isFree = state.exp2.freeLon != null;
    var lon = isFree ? state.exp2.freeLon : realLon;
    var motion = LOGIC.evalMotionState(starId, speed);
    var chandu = LOGIC.evalChandu(starId, lon, utc);
    return { starId: starId, star: star, win: win, utc: utc, realLon: realLon, lon: lon, speed: speed, motion: motion, chandu: chandu, isFree: isFree };
  }

  function renderExp2(fromDrag) {
    var snap = getExp2Snapshot();
    var starts = QZ.xiuStarts(snap.utc);
    var xiuIdx = snap.chandu.xiu.i;
    var xiuChanged = state.exp2.lastXiu !== xiuIdx;
    state.exp2.lastXiu = xiuIdx;

    $('modeStamp').textContent = snap.isFree ? '黄道自由拖宿 · 实历宿界' : '真实星历 · XP/QZ 实时推演';
    $('modeStamp').className = 'yl-mode-stamp' + (snap.isFree ? ' counterfactual' : '');
    if (!fromUrl) $('scrollModeLink').href = '/guji/xing-ping-hui-hai/023/#' + (snap.chandu.verse ? snap.chandu.verse.id : '');

    // 1. 盘面：真实不等宽二十八宿环 + 十二宫 + 可拖动星曜轨道珠
    var R1 = 202, R2 = 160, R3 = 122, R4 = 86;
    var s = '<svg class="yl-disc" id="exp2Svg" viewBox="0 0 420 420" role="img" aria-label="二十八宿缠度与顺逆留守盘">';

    for (var i = 0; i < 28; i++) {
      var a0 = starts[i], a1 = starts[(i + 1) % 28], w = mod(a1 - a0, 360);
      var on = i === xiuIdx;
      s += `<path class="xiu-seg${on ? ' on' : ''}" data-xiu="${i}" d="${arcPath(a0, a0 + w, R1, R2)}"/>`;
      var mid = a0 + w / 2;
      var np = wheelPt(mid, w < 3 ? R1 + 9 : (R1 + R2) / 2);
      s += `<text class="xiu-name${on ? ' on' : ''}" x="${f1(np[0])}" y="${f1(np[1])}">${QZ.XIU[i].n}</text>`;
    }
    s += `<circle class="ring" cx="${CX}" cy="${CY}" r="${R1}"/><circle class="ring" cx="${CX}" cy="${CY}" r="${R2}"/>`;

    // 十二宫内环
    for (var k = 0; k < 12; k++) {
      var ga0 = k * 30, zhi = mod(10 - k, 12);
      var isCurG = zhi === snap.chandu.gong.zhi;
      s += `<path class="gong-seg${isCurG ? ' focus' : ''}" d="${arcPath(ga0, ga0 + 30, R2, R3)}"/>`;
      var zp = wheelPt(ga0 + 15, (R2 + R3) / 2);
      s += `<text class="gong-zhi${isCurG ? ' focus' : ''}" x="${f1(zp[0])}" y="${f1(zp[1])}">${QZ.ZHI[zhi]}</text>`;
    }
    s += `<circle class="ring-soft" cx="${CX}" cy="${CY}" r="${R3}"/>`;

    // 盘心简净读数（当前宿度 + 行度态）
    s += `<circle cx="${CX}" cy="${CY}" r="${R4}" fill="var(--paper-elev)" stroke="var(--paper-rule)"/>`;
    s += `<text x="${CX}" y="${CY - 22}" text-anchor="middle" font-family="var(--font-serif)" font-size="11.5" fill="var(--ink-muted)" letter-spacing="0.16em">${snap.chandu.gongName}</text>`;
    s += `<text x="${CX}" y="${CY + 4}" text-anchor="middle" font-family="var(--font-serif)" font-size="22" font-weight="600" fill="var(--gold)" letter-spacing="0.08em">${snap.chandu.xiuText}</text>`;
    s += `<text x="${CX}" y="${CY + 28}" text-anchor="middle" font-family="var(--font-serif)" font-size="12" fill="${snap.motion.tone === 'cinnabar' ? 'var(--cinnabar)' : 'var(--ink-2)'}">${snap.motion.name} · ${snap.speed >= 0 ? '+' : ''}${snap.speed.toFixed(3)}°/日</text>`;

    // 黄道指针与可拖拽星曜珠
    var trackR = (R1 + R2) / 2;
    var pOut = wheelPt(snap.lon, R1 + 4), pIn = wheelPt(snap.lon, R3);
    var bp = wheelPt(snap.lon, R2 - 2);
    var col = WX_VAR[snap.star.wx] || 'var(--gold)';
    var haloR = 16 * snap.motion.haloScale;

    s += `<line x1="${f1(pOut[0])}" y1="${f1(pOut[1])}" x2="${f1(pIn[0])}" y2="${f1(pIn[1])}" stroke="var(--gold)" stroke-width="1" stroke-opacity="0.55"/>`;
    s += `<g class="yl-star-node draggable" id="exp2Bead" data-tether-id="exp2-bead" data-xiu="${xiuIdx}" transform="translate(${f1(bp[0])},${f1(bp[1])})">`;
    // 留守光晕凝聚环
    s += `<circle r="${f1(haloR)}" fill="${snap.motion.code === 'still' ? 'rgba(217,174,78,0.22)' : 'rgba(169,148,224,0.12)'}" stroke="${snap.motion.code === 'still' ? 'var(--gold)' : 'none'}" stroke-width="1" stroke-dasharray="3 3"/>`;
    if (snap.motion.code === 'still') {
      s += `<circle r="${f1(haloR * 0.68)}" fill="none" stroke="var(--gold)" stroke-width="1.2" opacity="0.72"/>`;
    }
    s += `<circle r="17" fill="var(--paper-bg)" stroke="${col}" stroke-width="1.8"/>`;
    s += `<text class="yl-star-glyph" fill="${col}" y="-1">${snap.star.s}</text>`;
    s += '</g>';
    s += '</svg>';

    var existingSvg = $('exp2Svg');
    if (fromDrag && existingSvg) {
      // 仅更新内部内容，保持 SVG 容器与 pointerCapture 不断
      var innerStart = s.indexOf('>') + 1;
      var innerEnd = s.lastIndexOf('</svg>');
      existingSvg.innerHTML = s.slice(innerStart, innerEnd);
    } else {
      $('paperStage').innerHTML = s;
      bindExp2WheelEvents();
    }

    // 2. 控件区：选星 + 真实行度时间轨滑块 + 一键跳至留守/逆行
    var rFrac = snap.win.hasRetro ? (snap.win.rTime - snap.win.start) / (snap.win.end - snap.win.start) : null;
    var dFrac = snap.win.hasRetro ? (snap.win.dTime - snap.win.start) / (snap.win.end - snap.win.start) : null;
    var midRetroFrac = snap.win.hasRetro ? (rFrac + dFrac) / 2 : null;

    var ctrlHtml = `<div class="yl-ctrl-row">
      ${EXP2_STARS.map(function (st) {
        return `<button type="button" class="yl-chip${st.id === state.exp2.starId ? ' on' : ''}" data-star="${st.id}">${st.name}</button>`;
      }).join('')}
    </div>
    <div class="yl-slider-box">
      <div class="yl-slider-head">
        <span>${snap.win.hasRetro ? '实历行度轨（顺 → 留 → 逆 → 留 → 顺）' : '实历恒星月轨（遍历二十八宿）'}</span>
        <b>${LOGIC.fmtUTCDate(snap.utc, 8)}</b>
      </div>
      <input type="range" class="yl-range" id="exp2Slider" min="0" max="1000" value="${Math.round(state.exp2.progress * 1000)}" aria-label="拨动星曜实历行度时间">
      <div class="yl-slider-marks">
        <span>${LOGIC.fmtUTCDate(snap.win.start, 8)}</span>
        ${snap.win.hasRetro ? '<span>留逆 · 逆行 · 留顺</span>' : '<span>一月二十八宿</span>'}
        <span>${LOGIC.fmtUTCDate(snap.win.end, 8)}</span>
      </div>
    </div>
    <div class="yl-ctrl-row">
      ${snap.win.hasRetro ? `
        <button type="button" class="yl-chip" data-jump="0.08">顺行</button>
        <button type="button" class="yl-chip${snap.motion.code === 'still' && state.exp2.progress < midRetroFrac ? ' on' : ''}" data-jump="${rFrac.toFixed(4)}">留守（转逆）</button>
        <button type="button" class="yl-chip${snap.motion.code === 'retro' ? ' on' : ''}" data-jump="${midRetroFrac.toFixed(4)}">逆行中段</button>
        <button type="button" class="yl-chip${snap.motion.code === 'still' && state.exp2.progress >= midRetroFrac ? ' on' : ''}" data-jump="${dFrac.toFixed(4)}">留守（转顺）</button>
      ` : ''}
      ${snap.isFree ? '<button type="button" class="yl-chip on" id="exp2ResetReal">回归实历位置</button>' : ''}
    </div>
    <p class="yl-hint">可直接沿外圈二十八宿拖动「${snap.star.s}」跨宿观象，或拨动下方实历轨体验「留守」光晕凝聚。</p>`;

    if (!fromDrag) {
      $('paperControls').innerHTML = ctrlHtml;
      bindExp2ControlEvents();
    } else {
      var resetBtn = $('exp2ResetReal');
      if (snap.isFree && !resetBtn) {
        $('paperControls').innerHTML = ctrlHtml;
        bindExp2ControlEvents();
      }
    }

    // 3. 右侧宣纸理法 + 《星曜缠度歌》墨迹浮现
    var vObj = snap.chandu.verse;
    var clQ = CHANDU.quotes.chiliu;
    var noteHtml = `
      <div class="yl-verdict-head">
        <span class="yl-seal ${snap.motion.tone}">${snap.motion.name}</span>
        <h2 class="yl-verdict-title">${snap.star.n}缠${snap.chandu.xiuInfo.full}宿 · ${snap.chandu.xiuText}</h2>
      </div>
      <div class="yl-readout">
        <span>黄经<b>${snap.lon.toFixed(2)}°</b></span>
        <span>宿宽<b>${snap.chandu.xiu.width.toFixed(1)}°</b></span>
        <span>日行<b>${snap.speed >= 0 ? '+' : ''}${snap.speed.toFixed(4)}°/日</b></span>
        <span>入宫<b>${snap.chandu.gongName}${snap.chandu.yuan ? '（入垣）' : ''}</b></span>
      </div>
      <div class="yl-section">
        <span class="yl-section-label">行度力学 · ${snap.motion.name}</span>
        <p class="yl-physics">${snap.motion.physics} ${snap.chandu.relText}。</p>
      </div>
      <div class="yl-section">
        <span class="yl-section-label">象意留白</span>
        <p class="yl-imagery">${snap.motion.imagery}</p>
      </div>
      <div class="yl-guji-block${xiuChanged ? ' ink-fade' : ''}">
        <div class="yl-guji-head">
          <span class="yl-guji-src">《星平会海 · 星曜缠度歌》${vObj && vObj.tag ? ' · ' + vObj.tag : ''}</span>
          <a class="yl-guji-link" href="/guji/xing-ping-hui-hai/023/${vObj ? '#' + vObj.id : ''}">展卷读此段 ↗</a>
        </div>
        <p class="yl-guji-verse">${vObj ? esc(vObj.v) : '此宿缠度请参《星曜缠度歌》原篇。'}</p>
        <p class="yl-guji-sub">〔迟留总诀〕${clQ.zongjue} <a href="/guji/xing-ping-hui-hai/${clQ.pian}/#${clQ.zongjueAnchor}">见卷四 ↗</a></p>
      </div>`;
    $('paperNote').innerHTML = noteHtml;

    // 4. 同步天幕穹顶（自动平移居中到当前二十八宿，留守时显著放大星曜光晕）
    skyDome.setState({
      mode: 'ecliptic',
      utc: snap.utc,
      targetLon: snap.lon,
      activeXiu: xiuIdx,
      highlightXius: [xiuIdx],
      planets: [{
        id: snap.starId,
        label: snap.star.n + (snap.motion.code === 'still' ? ' · 留守' : snap.motion.code === 'retro' ? ' · 逆' : ''),
        wx: snap.star.wx,
        lon: snap.lon,
        lat: 0,
        haloScale: snap.motion.haloScale
      }],
      sun: null
    });
    $('skyCaption').innerHTML = `<b>${snap.chandu.xiuInfo.full}宿</b>（距星 ${SKY_DATA.mansions[xiuIdx].juName}） · ${snap.star.n}${snap.chandu.xiuText} · ${snap.motion.name}`;

    activeTether = {
      selector: '[data-tether-id="exp2-bead"]',
      xiuIdx: xiuIdx,
      planetId: snap.starId,
      tone: snap.motion.tone === 'cinnabar' ? 'cinnabar' : 'gold'
    };
    drawTether();
  }

  function bindExp2WheelEvents() {
    var svgEl = $('exp2Svg');
    if (!svgEl) return;

    function lonFromPointer(ev) {
      var pt = clientToSVG(svgEl, ev.clientX, ev.clientY);
      var dx = pt.x - CX, dy = CY - pt.y;
      var rad = Math.atan2(dy, dx);
      return mod(rad * DEG + 45, 360);
    }

    svgEl.addEventListener('pointerdown', function (ev) {
      var pt = clientToSVG(svgEl, ev.clientX, ev.clientY);
      var dist = Math.hypot(pt.x - CX, pt.y - CY);
      if (dist < 108 || dist > 212) return;
      state.exp2.draggingWheel = true;
      state.exp2.freeLon = lonFromPointer(ev);
      svgEl.setPointerCapture(ev.pointerId);
      ev.preventDefault();
      renderExp2(true);
    });
    svgEl.addEventListener('pointermove', function (ev) {
      if (!state.exp2.draggingWheel) return;
      state.exp2.freeLon = lonFromPointer(ev);
      renderExp2(true);
    });
    function stopWheelDrag() {
      if (!state.exp2.draggingWheel) return;
      state.exp2.draggingWheel = false;
      renderExp2(false);
    }
    svgEl.addEventListener('pointerup', stopWheelDrag);
    svgEl.addEventListener('pointercancel', stopWheelDrag);

    bindHoverTether(svgEl);
  }

  function bindExp2ControlEvents() {
    $('paperControls').querySelectorAll('[data-star]').forEach(function (btn) {
      btn.onclick = function () {
        state.exp2.starId = btn.dataset.star;
        state.exp2.freeLon = null;
        state.exp2.progress = state.exp2.starId === 'yue' ? 0.15 : 0.42;
        state.exp2.lastXiu = -1;
        renderExp2(false);
      };
    });
    var slider = $('exp2Slider');
    if (slider) {
      slider.oninput = function () {
        state.exp2.freeLon = null;
        state.exp2.progress = Number(slider.value) / 1000;
        renderExp2(false);
      };
    }
    $('paperControls').querySelectorAll('[data-jump]').forEach(function (btn) {
      btn.onclick = function () {
        state.exp2.freeLon = null;
        state.exp2.progress = clamp(parseFloat(btn.dataset.jump), 0, 1);
        renderExp2(false);
      };
    });
    var resetBtn = $('exp2ResetReal');
    if (resetBtn) {
      resetBtn.onclick = function () {
        state.exp2.freeLon = null;
        renderExp2(false);
      };
    }
  }

  /* =========================================================
     实验三：晨见夕伏与「晦朔/灼烧」（日晷拨盘 + 真实太阳高度）
     ========================================================= */
  var DIAL_MIN_H = 16.5; // 16:30 傍晚
  var DIAL_MAX_H = 32.5; // 次日 08:30 晨光

  function hourToDialAngle(h) {
    // 16.5 -> 200° (左偏下黄昏) 经 24.5 -> 90° (正下子夜) 到 32.5 -> -20° (右偏下黎明)
    var frac = clamp((h - DIAL_MIN_H) / (DIAL_MAX_H - DIAL_MIN_H), 0, 1);
    return (215 - frac * 250) * RAD;
  }
  function dialPt(angleRad, r) {
    return [CX + r * Math.cos(angleRad), CY - r * Math.sin(angleRad)];
  }
  function dialArcPath(h0, h1, r) {
    var a0 = hourToDialAngle(h0), a1 = hourToDialAngle(h1);
    var p0 = dialPt(a0, r), p1 = dialPt(a1, r);
    var sweep = Math.abs(h1 - h0) / (DIAL_MAX_H - DIAL_MIN_H) * 250 > 180 ? 1 : 0;
    return `M ${f1(p0[0])} ${f1(p0[1])} A ${r} ${r} 0 ${sweep} 1 ${f1(p1[0])} ${f1(p1[1])}`;
  }

  function renderExp3(fromDrag) {
    var obs = { lat: 39.9, lon: 116.4, tz: 8, name: '北京' };
    var ev = LOGIC.evalVisibility(state.exp3.planetKey, state.exp3.dayOffset, state.exp3.localHour, obs);
    var pInfo = ev.preset;
    var timeStr = LOGIC.fmtLocalTime(state.exp3.localHour);

    $('modeStamp').textContent = `真实星历 · ${obs.name}地平实算`;
    $('modeStamp').className = 'yl-mode-stamp';
    if (!fromUrl) $('scrollModeLink').href = '/guji/xing-ping-hui-hai/055/';

    // 圆形日晷时间拨盘 SVG
    var R_DIAL = 158;
    var curAng = hourToDialAngle(state.exp3.localHour);
    var hp = dialPt(curAng, R_DIAL);

    var s = '<svg class="yl-disc" id="exp3Svg" viewBox="0 0 420 420" role="img" aria-label="黄昏至黎明圆形日晷拨盘">';
    // 外晷刻度盘
    s += `<circle cx="${CX}" cy="${CY}" r="186" fill="none" stroke="var(--paper-rule)" stroke-width="0.8"/>`;
    s += `<circle cx="${CX}" cy="${CY}" r="${R_DIAL}" fill="none" stroke="var(--paper-rule-2)" stroke-width="1" stroke-dasharray="2 5"/>`;

    // 分段暮光/深夜/破晓轨道弧
    s += `<path d="${dialArcPath(16.5, 20.5, R_DIAL)}" fill="none" stroke="rgba(224,122,98,0.48)" stroke-width="7" stroke-linecap="round"/>`;
    s += `<path d="${dialArcPath(20.5, 28.0, R_DIAL)}" fill="none" stroke="rgba(122,91,192,0.38)" stroke-width="7"/>`;
    s += `<path d="${dialArcPath(28.0, 32.5, R_DIAL)}" fill="none" stroke="rgba(217,174,78,0.48)" stroke-width="7" stroke-linecap="round"/>`;

    // 刻度与时辰标注
    var marks = [
      { h: 17, t: '黄昏 17:00' }, { h: 19, t: '19:00' }, { h: 21, t: '21:00' },
      { h: 24, t: '子夜 00:00' }, { h: 27, t: '03:00' }, { h: 29, t: '05:00' }, { h: 31.5, t: '黎明 07:30' }
    ];
    marks.forEach(function (mk) {
      var a = hourToDialAngle(mk.h);
      var t0 = dialPt(a, R_DIAL - 8), t1 = dialPt(a, R_DIAL + 8), lp = dialPt(a, R_DIAL + 28);
      s += `<line x1="${f1(t0[0])}" y1="${f1(t0[1])}" x2="${f1(t1[0])}" y2="${f1(t1[1])}" stroke="var(--paper-rule-2)" stroke-width="1"/>`;
      s += `<text x="${f1(lp[0])}" y="${f1(lp[1])}" text-anchor="middle" dominant-baseline="central" font-family="var(--font-serif)" font-size="10.5" fill="var(--ink-muted)">${mk.t}</text>`;
    });

    // 日晷指针（晷针）
    s += `<line x1="${CX}" y1="${CY}" x2="${f1(hp[0])}" y2="${f1(hp[1])}" stroke="var(--zi-2)" stroke-width="1.4" stroke-opacity="0.72"/>`;

    // 盘心：时刻 + 古籍伏见印章 + 地平高度简示
    s += `<circle cx="${CX}" cy="${CY}" r="96" fill="var(--paper-elev)" stroke="var(--paper-rule-2)"/>`;
    s += `<text x="${CX}" y="${CY - 38}" text-anchor="middle" font-family="var(--font-serif)" font-size="11.5" fill="var(--ink-muted)" letter-spacing="0.16em">${ev.skyPhase}</text>`;
    s += `<text x="${CX}" y="${CY - 4}" text-anchor="middle" font-family="var(--font-num)" font-size="30" font-weight="600" fill="var(--ink-1)" letter-spacing="0.06em">${timeStr}</text>`;
    s += `<text x="${CX}" y="${CY + 25}" text-anchor="middle" font-family="var(--font-serif)" font-size="13.5" font-weight="600" fill="${ev.classical.tone === 'cinnabar' ? 'var(--cinnabar)' : 'var(--gold)'}">${ev.classical.badge} · 距日 ${ev.elong.toFixed(1)}°</text>`;
    s += `<text x="${CX}" y="${CY + 48}" text-anchor="middle" font-family="var(--font-serif)" font-size="11" fill="var(--ink-muted)">日高 ${ev.sun.alt.toFixed(1)}° · 星高 ${ev.planet.alt.toFixed(1)}°</text>`;

    // 晷环底部微型「日-星角距」方位示意节点（作为天人连线起点）
    var pNodeX = CX + clamp(ev.dLon, -45, 45) * 1.45;
    var pNodeY = 336;
    var pCol = WX_VAR[QZ.STAR[pInfo.id].wx];
    s += `<line x1="${CX - 76}" y1="${pNodeY}" x2="${CX + 76}" y2="${pNodeY}" stroke="var(--paper-rule)" stroke-dasharray="2 3"/>`;
    s += `<circle cx="${CX}" cy="${pNodeY}" r="7" fill="rgba(217,174,78,0.22)" stroke="var(--gold)" stroke-width="1.2"/>`;
    s += `<text x="${CX}" y="${pNodeY + 18}" text-anchor="middle" font-family="var(--font-serif)" font-size="10" fill="var(--ink-faint)">日</text>`;
    s += `<g class="yl-star-node" data-tether-id="exp3-planet" data-xiu="${ev.planet.xiu.i}" transform="translate(${f1(pNodeX)},${f1(pNodeY)})">`;
    s += `<circle r="11" fill="var(--paper-bg)" stroke="${pCol}" stroke-width="1.4" opacity="${(0.35 + ev.visScore * 0.65).toFixed(2)}"/>`;
    s += `<text class="yl-star-glyph" font-size="12" fill="${pCol}" y="-0.5">${QZ.STAR[pInfo.id].s}</text>`;
    s += '</g>';

    // 可拖拽日晷时间把柄
    s += `<g class="yl-star-node draggable" id="exp3Handle" transform="translate(${f1(hp[0])},${f1(hp[1])})">`;
    s += `<circle r="21" fill="rgba(122,91,192,0.22)"/>`;
    s += `<circle r="13" fill="var(--paper-elev)" stroke="var(--zi-2)" stroke-width="2"/>`;
    s += `<circle r="4" fill="var(--zi-2)"/>`;
    s += '</g>';
    s += '</svg>';

    var existingDial = $('exp3Svg');
    if (fromDrag && existingDial) {
      var dStart = s.indexOf('>') + 1;
      var dEnd = s.lastIndexOf('</svg>');
      existingDial.innerHTML = s.slice(dStart, dEnd);
    } else {
      $('paperStage').innerHTML = s;
      bindExp3DialEvents();
    }

    // 控件：切金星/水星 + 2026 实历日期滑块（改变真实日距角）+ 快捷天象节点
    var presetsJump = state.exp3.planetKey === 'venus'
      ? [
          { label: '东大距 · 夕见', day: 0, hour: 19.45 },
          { label: '下合 · 灼烧伏日', day: 70, hour: 17.8 },
          { label: '晨见 · 启明映日', day: 100, hour: 29.8 }
        ]
      : [
          { label: '东大距 · 夕见', day: 0, hour: 20.15 },
          { label: '下合 · 灼烧伏日', day: 28, hour: 19.6 },
          { label: '西大距 · 晨见', day: 48, hour: 28.4 }
        ];

    if (!fromDrag) {
      $('paperControls').innerHTML = `
        <div class="yl-ctrl-row">
          <button type="button" class="yl-chip${state.exp3.planetKey === 'venus' ? ' on' : ''}" data-pkey="venus">金星（太白）</button>
          <button type="button" class="yl-chip${state.exp3.planetKey === 'mercury' ? ' on' : ''}" data-pkey="mercury">水星（辰星）</button>
        </div>
        <div class="yl-slider-box">
          <div class="yl-slider-head">
            <span>实历日期（调节星日角距）</span>
            <b>${LOGIC.fmtUTCDate(ev.utc, obs.tz)} · 距日 ${ev.elong.toFixed(1)}°</b>
          </div>
          <input type="range" class="yl-range" id="exp3DateSlider" min="${pInfo.dayMin}" max="${pInfo.dayMax}" step="1" value="${state.exp3.dayOffset}" aria-label="调节实历日期">
          <div class="yl-slider-marks">
            <span>东大距（夕见）</span><span>下合（伏日灼烧）</span><span>西大距（晨见）</span>
          </div>
        </div>
        <div class="yl-ctrl-row">
          ${presetsJump.map(function (j) {
            return `<button type="button" class="yl-chip" data-jday="${j.day}" data-jhour="${j.hour}">${j.label}</button>`;
          }).join('')}
        </div>
        <p class="yl-hint">拨动上方日晷指针从黄昏经子夜至黎明，抬头看星体如何在日光余晖中隐没或跃出地平。</p>`;
      bindExp3ControlEvents();
    } else {
      var headBold = $('paperControls').querySelector('.yl-slider-head b');
      if (headBold) headBold.textContent = `${LOGIC.fmtUTCDate(ev.utc, obs.tz)} · 距日 ${ev.elong.toFixed(1)}°`;
    }

    // 右侧宣纸理法题跋
    var cxQ = CHANDU.quotes.chenxi;
    $('paperNote').innerHTML = `
      <div class="yl-verdict-head">
        <span class="yl-seal ${ev.classical.tone}">${ev.classical.badge}</span>
        <h2 class="yl-verdict-title">${ev.classical.name}</h2>
      </div>
      <div class="yl-readout">
        <span>${pInfo.name.slice(0, 2)}宿度<b>${ev.planet.xiuText}</b></span>
        <span>太阳宿度<b>${ev.sun.xiuText}</b></span>
        <span>此刻肉眼可见<b>${Math.round(ev.visScore * 100)}%</b></span>
      </div>
      <div class="yl-section">
        <span class="yl-section-label">此刻天象 · ${timeStr}（${obs.name}）</span>
        <p class="yl-physics">${ev.momentNote}</p>
      </div>
      <div class="yl-section">
        <span class="yl-section-label">伏见理法</span>
        <p class="yl-physics">${ev.classical.physics}</p>
      </div>
      <div class="yl-section">
        <span class="yl-section-label">象意留白</span>
        <p class="yl-imagery">${ev.classical.imagery}</p>
      </div>
      <div class="yl-guji-block">
        <div class="yl-guji-head">
          <span class="yl-guji-src">《星平会海 · ${cxQ.title}》</span>
          <a class="yl-guji-link" href="/guji/xing-ping-hui-hai/${cxQ.pian}/#${cxQ.anchor}">展卷读原文 ↗</a>
        </div>
        <p class="yl-guji-verse">${cxQ.text}</p>
        <p class="yl-guji-sub">${pInfo.note}</p>
      </div>`;

    // 同步天幕穹顶进入「地平观象模式」
    // 视野方位角智能朝向：黄昏朝西（跟踪日落方位），子夜朝南，黎明朝东（跟踪日出方位）
    var targetAz;
    if (state.exp3.localHour < 21.5) targetAz = ev.sun.az;
    else if (state.exp3.localHour > 26.5) targetAz = ev.sun.az;
    else targetAz = 180;

    skyDome.setState({
      mode: 'horizon',
      utc: ev.utc,
      obs: obs,
      targetAz: targetAz,
      activeXiu: ev.planet.xiu.i,
      highlightXius: [ev.planet.xiu.i, ev.sun.xiu.i],
      sun: ev.sun,
      planets: [{
        id: pInfo.id,
        label: pInfo.name.slice(0, 2) + (ev.visScore > 0.15 ? '' : '（隐）'),
        wx: QZ.STAR[pInfo.id].wx,
        az: ev.planet.az,
        alt: ev.planet.alt,
        opacity: ev.planet.alt > -0.5 ? Math.max(0.08, ev.visScore) : 0,
        haloScale: 0.9 + ev.visScore * 0.45,
        coreR: pInfo.id === 'jin' ? 4.2 : 3.2
      }]
    });

    $('skyCaption').innerHTML = `<b>${ev.skyPhase}</b> · ${obs.name} ${timeStr} · 太阳高度 ${ev.sun.alt.toFixed(1)}° · ${pInfo.name.slice(0, 2)}高度 ${ev.planet.alt.toFixed(1)}°`;

    activeTether = {
      selector: '[data-tether-id="exp3-planet"]',
      xiuIdx: ev.planet.xiu.i,
      planetId: ev.visScore > 0.12 ? pInfo.id : null,
      tone: ev.classical.tone === 'cinnabar' ? 'cinnabar' : 'gold'
    };
    drawTether();
  }

  function bindExp3DialEvents() {
    var svgEl = $('exp3Svg');
    if (!svgEl) return;

    function hourFromPointer(ev) {
      var pt = clientToSVG(svgEl, ev.clientX, ev.clientY);
      var dx = pt.x - CX, dy = CY - pt.y;
      var deg = Math.atan2(dy, dx) * DEG; // -180..180
      // dial angle spans 215° (left dusk) clockwise through 90° (top) to -35° (right dawn)
      var rel = mod(215 - deg, 360);
      if (rel > 305) rel = 0; // 左下死区夹紧到黄昏起点
      var frac = clamp(rel / 250, 0, 1);
      return DIAL_MIN_H + frac * (DIAL_MAX_H - DIAL_MIN_H);
    }

    svgEl.addEventListener('pointerdown', function (ev) {
      var pt = clientToSVG(svgEl, ev.clientX, ev.clientY);
      var dist = Math.hypot(pt.x - CX, pt.y - CY);
      if (dist < 105 || dist > 205) return;
      state.exp3.draggingDial = true;
      state.exp3.localHour = hourFromPointer(ev);
      svgEl.setPointerCapture(ev.pointerId);
      ev.preventDefault();
      renderExp3(true);
    });
    svgEl.addEventListener('pointermove', function (ev) {
      if (!state.exp3.draggingDial) return;
      state.exp3.localHour = hourFromPointer(ev);
      renderExp3(true);
    });
    function stopDialDrag() {
      if (!state.exp3.draggingDial) return;
      state.exp3.draggingDial = false;
      renderExp3(false);
    }
    svgEl.addEventListener('pointerup', stopDialDrag);
    svgEl.addEventListener('pointercancel', stopDialDrag);

    bindHoverTether(svgEl);
  }

  function bindExp3ControlEvents() {
    $('paperControls').querySelectorAll('[data-pkey]').forEach(function (btn) {
      btn.onclick = function () {
        state.exp3.planetKey = btn.dataset.pkey;
        state.exp3.dayOffset = 0;
        state.exp3.localHour = state.exp3.planetKey === 'venus' ? 19.45 : 20.15;
        renderExp3(false);
      };
    });
    var ds = $('exp3DateSlider');
    if (ds) {
      ds.oninput = function () {
        state.exp3.dayOffset = Number(ds.value);
        renderExp3(false);
      };
    }
    $('paperControls').querySelectorAll('[data-jday]').forEach(function (btn) {
      btn.onclick = function () {
        state.exp3.dayOffset = Number(btn.dataset.jday);
        state.exp3.localHour = Number(btn.dataset.jhour);
        renderExp3(false);
      };
    });
  }

  /* ================ 通用悬停联动「天人连线」 ================ */
  function bindHoverTether(svgEl) {
    svgEl.querySelectorAll('[data-xiu]').forEach(function (el) {
      el.addEventListener('pointerenter', function () {
        var idx = +el.dataset.xiu;
        var tid = el.dataset.tetherId;
        state.hoverTarget = {
          selector: tid ? `[data-tether-id="${tid}"]` : `[data-xiu="${idx}"]`,
          xiuIdx: idx,
          tone: 'gold'
        };
        skyDome.setState({ hoverXiu: idx });
        drawTether();
      });
      el.addEventListener('pointerleave', function () {
        state.hoverTarget = null;
        skyDome.setState({ hoverXiu: -1 });
        drawTether();
      });
    });
  }

  /* =========================================================
     三阶切换（Phase 1 反事实沙盘 / Phase 2 以盘盲推 / Phase 3 以事溯盘）
     与 Phase 2 / 3 共用真实生辰栏
     ========================================================= */
  var NATAL = window.QZ_NATAL;
  var CITIES = window.QJ_CITIES;
  var currentPhase = 'sandbox'; // 'sandbox' | 'blind' | 'retro'
  var initPhase = params.get('phase');
  if (initPhase === 'blind' || initPhase === 'retro' || initPhase === 'sandbox') {
    currentPhase = initPhase;
  }

  var CURRENT_YEAR = Math.max(2026, new Date().getFullYear());
  var birthState = {
    profile: null,
    chart: null,
    scan: null,
    futureScan: null,
    formOpen: false
  };

  function pad2(n) { return String(n).padStart(2, '0'); }

  function loadInitialProfile() {
    // 优先继承本站命部共享生辰（若用户曾在 /qizheng/ 或 /bazi/ 排过盘）
    try {
      var raw = JSON.parse(localStorage.getItem('mingbu.birth.v1') || 'null');
      if (raw && raw.when) {
        var m = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/.exec(raw.when);
        if (m && +m[1] >= 1920 && +m[1] <= 2022) {
          var prof = {
            name: raw.name || '我的生辰',
            y: +m[1], mo: +m[2], d: +m[3], h: +m[4], mi: +m[5],
            tz: raw.tz != null ? +raw.tz : 8,
            dst: !!raw.dst,
            lat: raw.lat != null ? +raw.lat : 39.9,
            lon: raw.lon != null ? +raw.lon : 116.4,
            city: raw.city || '北京',
            luoji: 'qing'
          };
          if (typeof raw.male === 'boolean') prof.male = raw.male;
          return prof;
        }
      }
    } catch (e) {}
    return Object.assign({}, NATAL.SAMPLE_PROFILES[0]);
  }

  function setBirthProfile(prof, persist) {
    birthState.profile = Object.assign({}, prof);
    birthState.chart = QZ.chart(birthState.profile);
    birthState.scan = NATAL.scanPastTenYears(birthState.chart, CURRENT_YEAR);
    birthState.futureScan = NATAL.scanFutureYears(birthState.chart, CURRENT_YEAR, 5);
    if (persist) {
      try {
        var when = `${prof.y}-${pad2(prof.mo)}-${pad2(prof.d)}T${pad2(prof.h)}:${pad2(prof.mi)}`;
        var old = JSON.parse(localStorage.getItem('mingbu.birth.v1') || '{}') || {};
        var next = Object.assign({}, old, {
          when: when, tz: prof.tz, dst: !!prof.dst, lat: prof.lat, lon: prof.lon, city: prof.city
        });
        if (typeof prof.male === 'boolean') next.male = prof.male;
        else if (typeof old.male === 'boolean') next.male = old.male;
        localStorage.setItem('mingbu.birth.v1', JSON.stringify(next));
      } catch (e) {}
    }
    renderBirthStrip();
  }

  function renderBirthStrip() {
    var p = birthState.profile, c = birthState.chart;
    if (!p || !c) return;
    $('birthSummary').innerHTML = `
      <div class="meta">
        <span>生辰<b>${esc(p.name ? p.name + ' · ' : '')}${p.y}-${pad2(p.mo)}-${pad2(p.d)} ${pad2(p.h)}:${pad2(p.mi)} ${esc(p.city || '')}</b></span>
        <span>命宫<b class="tag-jin">${QZ.ZHI[c.ming.zhi]}宫${QZ.CI[c.ming.zhi]}</b></span>
        <span>命主<b>${QZ.STAR[c.mingZhu].n}</b></span>
        <span>命度<b>${QZ.xiuText(c.ming.xiu, c.ming.xdeg)}</b></span>
      </div>
      <div class="yl-ctrl-row" style="justify-content:flex-end">
        <button type="button" class="yl-chip${birthState.formOpen ? ' on' : ''}" id="ylEditBirthBtn">${birthState.formOpen ? '收起生辰' : '更换 / 输入我的生辰'}</button>
      </div>`;
    $('birthForm').hidden = !birthState.formOpen;
    $('ylBirthWhen').value = `${p.y}-${pad2(p.mo)}-${pad2(p.d)}T${pad2(p.h)}:${pad2(p.mi)}`;
    if (CITIES && $('ylBirthCity').options.length) {
      var hasCity = CITIES.LIST.some(function (x) { return x[0] === p.city; });
      if (hasCity) $('ylBirthCity').value = p.city;
    }
    $('ylBirthLuoji').value = p.luoji || 'qing';
    $('ylBirthDst').checked = !!p.dst;

    $('ylEditBirthBtn').onclick = function () {
      birthState.formOpen = !birthState.formOpen;
      renderBirthStrip();
    };
  }

  if (CITIES && $('ylBirthCity')) {
    CITIES.mount($('ylBirthCity'));
  }

  $('birthForm').addEventListener('submit', function (ev) {
    ev.preventDefault();
    var m = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/.exec($('ylBirthWhen').value);
    if (!m) return;
    var cityName = $('ylBirthCity').value;
    var cObj = CITIES ? CITIES.byName(cityName) : null;
    var prof = {
      name: '我的生辰',
      y: +m[1], mo: +m[2], d: +m[3], h: +m[4], mi: +m[5],
      city: cObj ? cObj[0] : (birthState.profile.city || '北京'),
      lon: cObj ? cObj[1] : (birthState.profile.lon || 116.4),
      lat: cObj ? cObj[2] : (birthState.profile.lat || 39.9),
      tz: cObj ? cObj[3] : (birthState.profile.tz || 8),
      dst: $('ylBirthDst').checked,
      luoji: $('ylBirthLuoji').value
    };
    if (birthState.profile && typeof birthState.profile.male === 'boolean') {
      prof.male = birthState.profile.male;
    }
    birthState.formOpen = false;
    setBirthProfile(prof, true);
    renderCurrentPhase();
  });

  $('birthForm').querySelectorAll('[data-sample]').forEach(function (btn) {
    btn.onclick = function () {
      var idx = +btn.dataset.sample;
      birthState.formOpen = false;
      setBirthProfile(NATAL.SAMPLE_PROFILES[idx], false);
      renderCurrentPhase();
    };
  });
  $('ylBirthCancel').onclick = function () {
    birthState.formOpen = false;
    renderBirthStrip();
  };

  // 为 Phase 2 与 Phase 3 提供统一宿主桥接
  var phaseHost = {
    getChart: function () { return birthState.chart; },
    getScan: function () { return birthState.scan; },
    getFutureScan: function () { return birthState.futureScan; },
    getCurrentYear: function () { return CURRENT_YEAR; },
    skyDome: skyDome,
    stageEl: $('paperStage'),
    ctrlEl: $('paperControls'),
    noteEl: $('paperNote'),
    setSkyCaption: function (html) { $('skyCaption').innerHTML = html; },
    setActiveTether: function (obj) { activeTether = obj; drawTether(); },
    bindHoverTether: bindHoverTether
  };
  var blindUI = window.QZ_BLIND_UI ? window.QZ_BLIND_UI(phaseHost) : null;
  var retroUI = window.QZ_RETRO_UI ? window.QZ_RETRO_UI(phaseHost) : null;

  /* ================ 实验与三阶切换 ================ */
  function switchExp(name) {
    state.exp = name;
    state.hoverTarget = null;
    skyDome.setState({ hoverXiu: -1 });
    document.querySelectorAll('#expTabs .yl-exp-tab').forEach(function (b) {
      var on = b.dataset.exp === name;
      b.classList.toggle('on', on);
      b.setAttribute('aria-selected', on ? 'true' : 'false');
    });

    if (name === 'tongguan') {
      state.exp1.medPos = state.exp1.medInPlace
        ? { x: EXP1_LAYOUT.medHome.x, y: EXP1_LAYOUT.medHome.y }
        : { x: EXP1_LAYOUT.medOut.x, y: EXP1_LAYOUT.medOut.y };
      renderExp1();
    } else if (name === 'chandu') {
      state.exp2.lastXiu = -1;
      renderExp2(false);
    } else if (name === 'chenxi') {
      renderExp3(false);
    }

    syncURL();
  }

  function renderCurrentPhase() {
    state.hoverTarget = null;
    skyDome.setState({ hoverXiu: -1 });
    syncSkyForPhase(currentPhase);

    $('expBar').hidden = currentPhase !== 'sandbox';
    $('birthStrip').hidden = currentPhase === 'sandbox';
    var isChartFirst = currentPhase === 'blind';
    var innerEl = document.querySelector('.yl-paper-inner');
    var wsEl = document.querySelector('.yl-workspace');
    if (innerEl) innerEl.classList.toggle('is-chart-first', isChartFirst);
    if (wsEl) wsEl.classList.toggle('is-chart-first', isChartFirst);

    document.querySelectorAll('[data-phase]').forEach(function (b) {
      var on = b.dataset.phase === currentPhase;
      b.classList.toggle('on', on);
      if (on) b.setAttribute('aria-current', 'page');
      else b.removeAttribute('aria-current');
    });

    if (currentPhase === 'sandbox') {
      switchExp(state.exp);
    } else {
      if (!birthState.chart) setBirthProfile(loadInitialProfile(), false);
      else renderBirthStrip();
      if (currentPhase === 'blind' && blindUI) {
        if (!fromUrl) $('scrollModeLink').href = '/guji/xing-ping-hui-hai/011/';
        blindUI.render();
      } else if (currentPhase === 'retro' && retroUI) {
        if (!fromUrl) $('scrollModeLink').href = '/guji/xing-ping-hui-hai/012/';
        retroUI.render();
      }
      syncURL();
    }
  }

  function syncURL() {
    try {
      var u = new URL(location.href);
      if (currentPhase === 'sandbox') {
        u.searchParams.delete('phase');
        u.searchParams.set('exp', state.exp);
      } else {
        u.searchParams.set('phase', currentPhase);
        u.searchParams.delete('exp');
      }
      history.replaceState(null, '', u.pathname + u.search);
    } catch (e) {}
  }

  $('expTabs').addEventListener('click', function (ev) {
    var b = ev.target.closest('.yl-exp-tab[data-exp]');
    if (b && b.dataset.exp !== state.exp) switchExp(b.dataset.exp);
  });

  document.querySelectorAll('[data-phase]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var p = btn.dataset.phase;
      if (p && p !== currentPhase) {
        currentPhase = p;
        renderCurrentPhase();
      }
    });
  });

  // 启动天幕动画循环并渲染初始阶段
  renderCurrentPhase();
  // 首帧直接定格目标经度，避免初始进场大幅甩动
  skyDome.setState({ immediateLon: skyDome.state.targetLon, immediateAz: skyDome.state.targetAz });
  skyDome.start();
})();

