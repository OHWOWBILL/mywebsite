/* =========================================================
   仪器一：格物沙盘（mod-gewu.js）
   含 3 台可拨弄物理模型：
     1. 躯壳·驱贼空间流场仪（005 袁仲卿后论）
     2. 坎水藏阳·潜鱼伏龙浮沉缸（003/004 金道宾前后案）
     3. 中州四运轴 & 虚人发表用参仪（018 何茂倩 / 065 伤寒用参）
   ========================================================= */
(function (root) {
  'use strict';
  var DATA = root.YY_DATA;
  var ENG = root.YY_ENGINE;

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  }

  function refHtml(ref) {
    if (!ref) return '';
    return '<div class="yy-ref">' +
      '<q>「' + esc(ref.quote) + '」</q>' +
      '<div class="yy-ref-meta"><span>《寓意草》· ' + esc(ref.title) + '（' + esc(ref.id) + '）</span>' +
      '<a href="/guji/yu-yi-cao/' + esc(ref.slug) + '/#' + esc(ref.id) + '" target="_blank" rel="noopener">展卷原文 →</a></div>' +
      '</div>';
  }

  function renderQuzeiSvg(zoneId, methodId, res) {
    var zMap = {};
    DATA.QUZEI_ZONES.forEach(function (z) { zMap[z.id] = z; });
    var cur = zMap[zoneId];
    var col = res.level === 'fit' ? '#8DBF97' : res.level === 'danger' ? '#E07A62' : '#A994E0';

    var svg = '<svg viewBox="0 0 460 264" role="img" aria-label="軀殼驅賊空間流場剖面">';
    svg += '<defs>' +
      '<marker id="qzArr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,1 L9,5 L0,9 z" fill="' + col + '"/></marker>' +
      '</defs>';

    // 头颅独立阁楼
    svg += '<rect x="190" y="18" width="152" height="54" rx="10" fill="' + (zoneId === 'head' ? 'rgba(217,174,78,.15)' : '#1B1526') + '" stroke="' + (zoneId === 'head' ? '#D9AE4E' : '#3E3452') + '" stroke-width="1.4"/>';
    svg += '<text x="266" y="38" text-anchor="middle" fill="#EDEBF2" font-size="11.5" font-family="Noto Serif SC,serif">頭顱 · 獨立閣樓（腦髓）</text>';
    svg += '<text x="266" y="55" text-anchor="middle" fill="#9089A0" font-size="9.5">自有表裡，鳥巢高巔</text>';

    // 主体躯壳外壳
    svg += '<rect x="26" y="84" width="408" height="158" rx="14" fill="#191423" stroke="#3E3452" stroke-width="1.5"/>';
    svg += '<text x="36" y="102" fill="#8DBF97" font-size="10">◄ 大門（皮毛肌表）</text>';
    svg += '<text x="424" y="102" text-anchor="end" fill="#7FA3D6" font-size="10">後門（二便水道）►</text>';

    // 四个横室 + 下方深寝
    var boxes = [
      { id: 'surface', x: 38, y: 112, w: 86, h: 52, l1: '皮毛', l2: '表之表' },
      { id: 'stomach', x: 132, y: 112, w: 86, h: 52, l1: '肌肉胃腑', l2: '通前後門' },
      { id: 'gall', x: 226, y: 112, w: 80, h: 52, l1: '膽腑', l2: '中庭和解' },
      { id: 'bowel', x: 314, y: 112, w: 108, h: 52, l1: '大小腸·膀胱', l2: '裏之表' },
      { id: 'zang', x: 162, y: 178, w: 208, h: 50, l1: '三陰 · 五臟深寢', l2: '精神魂魄所居（真裏）' }
    ];
    boxes.forEach(function (b) {
      var act = zoneId === b.id;
      var fill = act ? 'rgba(217,174,78,.16)' : (b.id === 'zang' ? '#231623' : '#211B2D');
      var st = act ? '#D9AE4E' : (b.id === 'zang' ? '#6D3E4C' : '#352B46');
      svg += '<g style="cursor:pointer" data-qz-zone="' + b.id + '">';
      svg += '<rect x="' + b.x + '" y="' + b.y + '" width="' + b.w + '" height="' + b.h + '" rx="7" fill="' + fill + '" stroke="' + st + '" stroke-width="' + (act ? 2 : 1) + '"/>';
      svg += '<text x="' + (b.x + b.w / 2) + '" y="' + (b.y + 22) + '" text-anchor="middle" fill="' + (act ? '#D9AE4E' : '#EDEBF2') + '" font-size="11.5" font-family="Noto Serif SC,serif">' + b.l1 + '</text>';
      svg += '<text x="' + (b.x + b.w / 2) + '" y="' + (b.y + 39) + '" text-anchor="middle" fill="#A39DB0" font-size="9.5">' + b.l2 + '</text>';
      svg += '</g>';
    });

    // 路径绘制
    var paths = {
      surface_out: 'M 80 138 L 16 138',
      stomach_front: 'M 174 138 L 16 138',
      stomach_back: 'M 174 138 L 444 138',
      bowel_out: 'M 368 138 L 444 138',
      zang_out: 'M 266 204 L 408 204 L 408 144 L 444 144',
      gall_ease: 'M 244 138 C 254 120, 278 120, 288 138',
      through_zang_back: 'M ' + cur.x + ' 142 L ' + cur.x + ' 204 L 408 204 L 408 142 L 444 142',
      through_zang_front: 'M ' + cur.x + ' 142 L ' + cur.x + ' 204 L 58 204 L 58 142 L 16 142',
      trap_in: 'M ' + cur.x + ' ' + cur.y + ' L 266 200',
      head_out: 'M 344 45 L 444 45 L 444 138 L 434 138',
      head_surface: 'M 190 45 L 152 45',
      head_miss_down: 'M 200 138 L 444 138',
      up_miss: 'M ' + cur.x + ' ' + cur.y + ' L 266 64',
      stay: ''
    };
    var pd = paths[res.path] || '';
    if (pd) {
      svg += '<path d="' + pd + '" fill="none" stroke="' + col + '" stroke-width="2.6" stroke-dasharray="' + (res.level === 'fit' ? '' : '6 4') + '" marker-end="url(#qzArr)" opacity=".92"/>';
    }

    // 外邪圆点
    var exX = cur.x, exY = cur.y;
    svg += '<circle cx="' + exX + '" cy="' + exY + '" r="8" fill="#E07A62" stroke="#17131F" stroke-width="1.5"/>';
    svg += '<text x="' + exX + '" y="' + exY + '" text-anchor="middle" dominant-baseline="central" fill="#17131F" font-size="9" font-weight="700">邪</text>';

    if (res.harmInner) {
      svg += '<rect x="172" y="182" width="188" height="42" rx="6" fill="rgba(224,122,98,.22)" stroke="#E07A62" stroke-dasharray="4 3" style="pointer-events:none"/>';
      svg += '<text x="266" y="254" text-anchor="middle" fill="#E07A62" font-size="11" font-family="Noto Serif SC,serif">⚠ 路徑波及五臟深寢或閉鬱留寇</text>';
    } else if (res.level === 'fit') {
      svg += '<text x="266" y="254" text-anchor="middle" fill="#8DBF97" font-size="11" font-family="Noto Serif SC,serif">✓ 順門驅邪，不擾寢室</text>';
    } else {
      svg += '<text x="266" y="254" text-anchor="middle" fill="#A994E0" font-size="11" font-family="Noto Serif SC,serif">方向偏緩或未中病所</text>';
    }
    svg += '</svg>';
    return svg;
  }

  function renderKanshuiSvg(params, res) {
    var waterTop = 215 - (params.water / 100) * 125; // 90..215
    var yangY = 200 - (res.floatHeight / 100) * 155; // 45..200
    var svg = '<svg viewBox="0 0 420 260" role="img" aria-label="坎水藏陽與潛魚伏龍浮沉缸">';
    svg += '<defs>' +
      '<linearGradient id="ksWater" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#3E6199" stop-opacity=".55"/><stop offset="100%" stop-color="#1E3052" stop-opacity=".85"/></linearGradient>' +
      '<radialGradient id="ksYang"><stop offset="0%" stop-color="#F6D57C" stop-opacity=".95"/><stop offset="55%" stop-color="#D9AE4E" stop-opacity=".45"/><stop offset="100%" stop-color="#D9AE4E" stop-opacity="0"/></radialGradient>' +
      '</defs>';

    // 缸体
    svg += '<rect x="70" y="24" width="280" height="202" rx="14" fill="#181322" stroke="#463B5D" stroke-width="2"/>';
    svg += '<text x="82" y="42" text-anchor="start" fill="#9089A0" font-size="10">陽浮高處 · 面赤汗出</text>';

    // 肾水水位
    svg += '<rect x="72" y="' + waterTop.toFixed(1) + '" width="276" height="' + (224 - waterTop).toFixed(1) + '" rx="6" fill="url(#ksWater)"/>';
    svg += '<line x1="72" y1="' + waterTop.toFixed(1) + '" x2="348" y2="' + waterTop.toFixed(1) + '" stroke="#7FA3D6" stroke-width="1.8" stroke-dasharray="6 4"/>';
    svg += '<text x="82" y="' + Math.min(212, waterTop + 14).toFixed(1) + '" fill="#AFC8EC" font-size="10">坎水封藏水位 ' + params.water + '%</text>';

    // 池底介类（龟鳖/蚌）
    var shellCount = Math.round(params.shellFreq / 25);
    for (var i = 0; i < shellCount; i++) {
      var sx = 126 + i * 56;
      svg += '<ellipse cx="' + sx + '" cy="214" rx="16" ry="7" fill="' + (res.fishChaos ? '#E07A62' : '#9B8A72') + '" opacity=".85"/>';
      svg += '<text x="' + sx + '" y="217" text-anchor="middle" fill="#17131F" font-size="8.5" font-weight="700">介</text>';
    }

    // 鱼群（真阳之象征）
    var fishPts = [
      { x: 160, y: yangY + (res.fishChaos ? -18 : 6) },
      { x: 258, y: yangY + (res.fishChaos ? 22 : -4) },
      { x: 210, y: yangY }
    ];
    fishPts.forEach(function (pt, idx) {
      var r = idx === 2 ? 28 : 16;
      if (idx === 2) svg += '<circle cx="' + pt.x + '" cy="' + pt.y.toFixed(1) + '" r="' + r + '" fill="url(#ksYang)"/>';
      svg += '<circle cx="' + pt.x + '" cy="' + pt.y.toFixed(1) + '" r="' + (idx === 2 ? 12 : 7) + '" fill="' + (res.fishChaos ? '#E07A62' : '#D9AE4E') + '" stroke="#17131F" stroke-width="1"/>';
    });
    svg += '<text x="210" y="' + (yangY + 3).toFixed(1) + '" text-anchor="middle" fill="#17131F" font-size="9.5" font-weight="700">陽</text>';

    // 昼夜印记
    svg += '<text x="338" y="42" text-anchor="end" fill="' + (params.night ? '#7FA3D6' : '#D9AE4E') + '" font-size="10.5">' + (params.night ? '夜服 · 從陰引陽' : '晝服 · 助陽升') + '</text>';
    svg += '<text x="210" y="246" text-anchor="middle" fill="' + (res.fishChaos ? '#E07A62' : res.state === 'embraced' ? '#8DBF97' : '#A39DB0') + '" font-size="11" font-family="Noto Serif SC,serif">' + esc(res.title) + '</text>';
    svg += '</svg>';
    return svg;
  }

  function renderZhongzhouSvg(params, res) {
    var col = res.danger ? '#E07A62' : res.level === 'fit' ? '#8DBF97' : '#D9AE4E';
    var deg = Math.round(res.axisSpeed * 1.4);
    var svg = '<svg viewBox="0 0 420 240" role="img" aria-label="中州四運之軸">';
    // 中州枢轮
    svg += '<circle cx="210" cy="116" r="66" fill="#1B1526" stroke="' + col + '" stroke-width="3" stroke-dasharray="16 ' + (res.danger ? '22' : '8') + '" transform="rotate(' + deg + ' 210 116)"/>';
    svg += '<circle cx="210" cy="116" r="34" fill="#241D31" stroke="' + col + '" stroke-width="1.8"/>';
    svg += '<text x="210" y="112" text-anchor="middle" fill="' + col + '" font-size="13" font-weight="700" font-family="Noto Serif SC,serif">中州</text>';
    svg += '<text x="210" y="129" text-anchor="middle" fill="#CFCAD9" font-size="10">轉速 ' + res.axisSpeed + '</text>';

    // 清升 / 浊降
    svg += '<path d="M 118 168 L 118 58" stroke="#8DBF97" stroke-width="2.5" opacity="' + (0.25 + res.axisSpeed / 140).toFixed(2) + '"/>';
    svg += '<polygon points="118,48 112,62 124,62" fill="#8DBF97" opacity="' + (0.25 + res.axisSpeed / 140).toFixed(2) + '"/>';
    svg += '<text x="118" y="188" text-anchor="middle" fill="#8DBF97" font-size="11">清者升</text>';

    svg += '<path d="M 302 58 L 302 168" stroke="#7FA3D6" stroke-width="2.5" opacity="' + (0.25 + res.axisSpeed / 140).toFixed(2) + '"/>';
    svg += '<polygon points="302,178 296,164 308,164" fill="#7FA3D6" opacity="' + (0.25 + res.axisSpeed / 140).toFixed(2) + '"/>';
    svg += '<text x="302" y="188" text-anchor="middle" fill="#7FA3D6" font-size="11">濁者降</text>';

    svg += '<text x="210" y="218" text-anchor="middle" fill="' + col + '" font-size="12" font-family="Noto Serif SC,serif">' + esc(res.title) + '</text>';
    svg += '</svg>';
    return svg;
  }

  function renderRenShenSvg(params, res) {
    var col = res.level === 'danger' ? '#E07A62' : res.level === 'fit' ? '#8DBF97' : '#D9AE4E';
    var evilX = 210 + (res.exitRatio / 100) * 140; // 左缩入(内)，右托出(表)
    var svg = '<svg viewBox="0 0 420 220" role="img" aria-label="虛人發表用參托邪方向圖">';
    svg += '<rect x="30" y="54" width="360" height="96" rx="12" fill="#191423" stroke="#3E3452" stroke-width="1.5"/>';
    svg += '<line x1="210" y1="54" x2="210" y2="150" stroke="#352B46" stroke-dasharray="4 4"/>';
    svg += '<text x="48" y="42" fill="#E07A62" font-size="11">◄ 深裏（內陷）</text>';
    svg += '<text x="372" y="42" text-anchor="end" fill="#8DBF97" font-size="11">皮表（邪出）►</text>';

    svg += '<line x1="210" y1="102" x2="' + evilX.toFixed(1) + '" y2="102" stroke="' + col + '" stroke-width="3"/>';
    svg += '<circle cx="' + evilX.toFixed(1) + '" cy="102" r="14" fill="' + col + '" stroke="#17131F" stroke-width="2"/>';
    svg += '<text x="' + evilX.toFixed(1) + '" y="102" text-anchor="middle" dominant-baseline="central" fill="#17131F" font-size="11" font-weight="700">邪</text>';

    svg += '<text x="210" y="182" text-anchor="middle" fill="' + col + '" font-size="12.5" font-family="Noto Serif SC,serif">' + esc(res.title) + '</text>';
    svg += '<text x="210" y="202" text-anchor="middle" fill="#A39DB0" font-size="10.5">方向值 ' + (res.exitRatio >= 0 ? '+' : '') + res.exitRatio + '（正值向外托出，負值向內縮入）</text>';
    svg += '</svg>';
    return svg;
  }

  var GewuMod = {
    mount: function (container, ctx) {
      var initModel = ctx.caseId;
      if (['quzei', 'kanshui', 'zhongzhou', 'renshen'].indexOf(initModel) < 0) initModel = 'quzei';
      var state = {
        model: initModel,
        qzZone: 'surface',
        qzMethod: 'sweat',
        ks: { water: 40, yangRatio: 70, night: true, shellFreq: 35 },
        zz: { spleen: 35, purgeForce: 65 },
        rs: { qi: 35, sweat: 65, ginseng: 0, interiorExcess: false }
      };

      function render() {
        var html = '<div class="yy-subtabs">' +
          '<button type="button" class="yy-pill' + (state.model === 'quzei' ? ' on' : '') + '" data-gw-m="quzei">一 · 軀殼驅賊屋</button>' +
          '<button type="button" class="yy-pill' + (state.model === 'kanshui' ? ' on' : '') + '" data-gw-m="kanshui">二 · 坎水藏陽缸</button>' +
          '<button type="button" class="yy-pill' + (state.model === 'zhongzhou' ? ' on' : '') + '" data-gw-m="zhongzhou">三 · 中州四運軸</button>' +
          '<button type="button" class="yy-pill' + (state.model === 'renshen' ? ' on' : '') + '" data-gw-m="renshen">四 · 虛人發表用參</button>' +
          '</div>';

        if (state.model === 'quzei') {
          var qRes = ENG.evalQuzei(state.qzZone, state.qzMethod);
          var zObj = DATA.QUZEI_ZONES.filter(function (z) { return z.id === state.qzZone; })[0];
          html += '<div class="yy-grid-2">' +
            '<section class="yy-card"><div class="yy-card-hd"><h2>軀殼·驅賊空間流場</h2><span class="yy-tag ' + qRes.level + '">' + esc(qRes.title) + '</span></div>' +
            '<div class="gw-svg-frame" id="gwSvgBox">' + renderQuzeiSvg(state.qzZone, state.qzMethod, qRes) + '</div>' +
            '<p class="yy-muted" style="margin-top:8px">可直接點擊剖面圖上的任意房間切換病邪位置，觀察「近大門出大門、近後門出後門」。</p></section>' +
            '<section class="yy-card"><div class="yy-card-hd"><h3>位置與治法向量</h3></div>' +
            '<div class="gw-ctrl-lbl">① 病邪所處深淺</div><div class="gw-btn-group">';
          DATA.QUZEI_ZONES.forEach(function (z) {
            html += '<button type="button" class="gw-zone-btn' + (z.id === state.qzZone ? ' on' : '') + '" data-qz-zone="' + z.id + '">' + esc(z.name) + '</button>';
          });
          html += '</div><div class="gw-ctrl-lbl">② 所施治法方向</div><div class="gw-btn-group">';
          DATA.QUZEI_METHODS.forEach(function (m) {
            html += '<button type="button" class="gw-method-btn' + (m.id === state.qzMethod ? ' on' : '') + '" data-qz-method="' + m.id + '">' + esc(m.name) + '</button>';
          });
          html += '</div>' +
            '<div class="yy-note-box ' + (qRes.level === 'fit' ? 'fit' : qRes.level === 'danger' ? 'danger' : '') + '"><strong>' + esc(qRes.title) + '</strong>' + esc(qRes.note) + '</div>' +
            '<p class="yy-muted" style="margin-top:8px">當前位置解義：' + esc(zObj.desc) + '</p>' +
            refHtml(state.qzZone === 'head' ? DATA.GEWU_REFS.head : DATA.GEWU_REFS.quzei) +
            '</section></div>';
        } else if (state.model === 'kanshui') {
          var kRes = ENG.evalKanshui(state.ks);
          html += '<div class="yy-grid-2">' +
            '<section class="yy-card"><div class="yy-card-hd"><h2>坎水藏陽 · 潛魚伏龍浮沉缸</h2><span id="gwTag" class="yy-tag ' + (kRes.state === 'embraced' ? 'fit' : kRes.fishChaos || kRes.state === 'over_yang' ? 'danger' : 'gold') + '">' + esc(kRes.title) + '</span></div>' +
            '<div class="gw-svg-frame" id="gwSvgBox">' + renderKanshuiSvg(state.ks, kRes) + '</div>' +
            '<div class="gw-metrics">' +
            '<div class="gw-metric"><small>真陽浮越度</small><strong id="ksFloatNum">' + kRes.floatHeight + '%</strong></div>' +
            '<div class="gw-metric"><small>陰陽相抱穩度</small><strong id="ksCohNum">' + kRes.cohesion + '%</strong></div>' +
            '</div></section>' +
            '<section class="yy-card"><div class="yy-card-hd"><h3>撥弄參數觀其升降</h3></div>' +
            '<div class="gw-slider-row"><label><span>腎水封藏水位</span><b id="ksWaterV">' + state.ks.water + '%</b></label><input type="range" min="0" max="100" value="' + state.ks.water + '" data-ks="water"><div class="gw-slider-hints"><span>枯竭露陽</span><span>充盈潛藏</span></div></div>' +
            '<div class="gw-slider-row"><label><span>藥性配比（陽藥佔比）</span><b id="ksYangV">' + state.ks.yangRatio + '%</b></label><input type="range" min="0" max="100" value="' + state.ks.yangRatio + '" data-ks="yangRatio"><div class="gw-slider-hints"><span>純陰寒墜</span><span>七陽三陰(70%)</span><span>純陽蠻補</span></div></div>' +
            '<div class="gw-ctrl-lbl">服藥時辰</div><div class="gw-toggle-row">' +
            '<button type="button" class="gw-toggle-btn' + (state.ks.night ? ' on' : '') + '" data-ks-night="1">夜服（從陰引陽）</button>' +
            '<button type="button" class="gw-toggle-btn' + (!state.ks.night ? ' on' : '') + '" data-ks-night="0">晝服（陽分升散）</button>' +
            '</div>' +
            '<div class="gw-slider-row"><label><span>介類潛鎮頻度（龜鱉／牡蠣之類）</span><b id="ksShellV">' + state.ks.shellFreq + '%</b></label><input type="range" min="0" max="100" value="' + state.ks.shellFreq + '" data-ks="shellFreq"><div class="gw-slider-hints"><span>不用</span><span>適度潛伏</span><span>過瀆(&gt;75%)魚亂</span></div></div>' +
            '<div id="ksNote" class="yy-note-box ' + (kRes.state === 'embraced' ? 'fit' : kRes.fishChaos || kRes.state === 'over_yang' || kRes.state === 'over_yin' ? 'danger' : '') + '"><strong>' + esc(kRes.title) + '</strong>' + esc(kRes.note) + '</div>' +
            refHtml(kRes.fishChaos ? DATA.GEWU_REFS.fish : DATA.GEWU_REFS.kanshui) +
            '</section></div>';
        } else if (state.model === 'zhongzhou') {
          var zRes = ENG.evalZhongzhou(state.zz);
          html += '<div class="yy-grid-2">' +
            '<section class="yy-card"><div class="yy-card-hd"><h2>中州四運軸 · 單腹脹</h2><span id="gwTag" class="yy-tag ' + zRes.level + '">' + esc(zRes.title) + '</span></div>' +
            '<div class="gw-svg-frame" id="gwSvgBox">' + renderZhongzhouSvg(state.zz, zRes) + '</div></section>' +
            '<section class="yy-card"><div class="yy-card-hd"><h3>脾氣底盤 vs 攻瀉力度</h3></div>' +
            '<div class="gw-slider-row"><label><span>中州脾氣底盤</span><b id="zzSpV">' + state.zz.spleen + '%</b></label><input type="range" min="0" max="100" value="' + state.zz.spleen + '" data-zz="spleen"><div class="gw-slider-hints"><span>久病衰微</span><span>壯盛農夫</span></div></div>' +
            '<div class="gw-slider-row"><label><span>悍毒攻瀉力度</span><b id="zzPgV">' + state.zz.purgeForce + '%</b></label><input type="range" min="0" max="100" value="' + state.zz.purgeForce + '" data-zz="purgeForce"><div class="gw-slider-hints"><span>理脾扶運</span><span>峻攻猛瀉</span></div></div>' +
            '<div id="zzNote" class="yy-note-box ' + (zRes.level === 'fit' ? 'fit' : zRes.level === 'danger' ? 'danger' : '') + '"><strong>' + esc(zRes.title) + '</strong>' + esc(zRes.note) + '</div>' +
            refHtml(DATA.GEWU_REFS.zhongzhou) +
            '</section></div>';
        } else {
          var rRes = ENG.evalRenShen(state.rs);
          html += '<div class="yy-grid-2">' +
            '<section class="yy-card"><div class="yy-card-hd"><h2>虛人發表用參儀</h2><span id="gwTag" class="yy-tag ' + rRes.level + '">' + esc(rRes.title) + '</span></div>' +
            '<div class="gw-svg-frame" id="gwSvgBox">' + renderRenShenSvg(state.rs, rRes) + '</div></section>' +
            '<section class="yy-card"><div class="yy-card-hd"><h3>正氣、表藥與人參配伍</h3></div>' +
            '<div class="gw-slider-row"><label><span>素體元氣底盤</span><b id="rsQiV">' + state.rs.qi + '%</b></label><input type="range" min="0" max="100" value="' + state.rs.qi + '" data-rs="qi"><div class="gw-slider-hints"><span>體虛中餒</span><span>元氣大旺</span></div></div>' +
            '<div class="gw-slider-row"><label><span>解表發汗藥勢</span><b id="rsSwV">' + state.rs.sweat + '%</b></label><input type="range" min="0" max="100" value="' + state.rs.sweat + '" data-rs="sweat"><div class="gw-slider-hints"><span>無表藥</span><span>大力發表</span></div></div>' +
            '<div class="gw-slider-row"><label><span>表藥中佐入人參</span><b id="rsGsV">' + state.rs.ginseng + '%</b></label><input type="range" min="0" max="100" value="' + state.rs.ginseng + '" data-rs="ginseng"><div class="gw-slider-hints"><span>不佐參</span><span>三五七分托邪</span><span>大劑溫補</span></div></div>' +
            '<div class="gw-ctrl-lbl">證型切換</div><div class="gw-toggle-row">' +
            '<button type="button" class="gw-toggle-btn' + (!state.rs.interiorExcess ? ' on' : '') + '" data-rs-ex="0">外感在表（待驅）</button>' +
            '<button type="button" class="gw-toggle-btn' + (state.rs.interiorExcess ? ' on' : '') + '" data-rs-ex="1">實邪在內（賊已至家）</button>' +
            '</div>' +
            '<div id="rsNote" class="yy-note-box ' + (rRes.level === 'fit' ? 'fit' : rRes.level === 'danger' ? 'danger' : '') + '"><strong>' + esc(rRes.title) + '</strong>' + esc(rRes.note) + '</div>' +
            refHtml(state.rs.interiorExcess ? DATA.GEWU_REFS.renshen_warn : DATA.GEWU_REFS.renshen) +
            '</section></div>';
        }
        container.innerHTML = html;
      }

      function onClick(ev) {
        var el = ev.target.closest('[data-gw-m],[data-qz-zone],[data-qz-method],[data-ks-night],[data-rs-ex]');
        if (!el) return;
        if (el.dataset.gwM) { state.model = el.dataset.gwM; render(); }
        else if (el.dataset.qzZone) { state.qzZone = el.dataset.qzZone; render(); }
        else if (el.dataset.qzMethod) { state.qzMethod = el.dataset.qzMethod; render(); }
        else if (el.dataset.ksNight != null) { state.ks.night = el.dataset.ksNight === '1'; render(); }
        else if (el.dataset.rsEx != null) { state.rs.interiorExcess = el.dataset.rsEx === '1'; render(); }
      }

      function onInput(ev) {
        var t = ev.target;
        var tagEl = container.querySelector('#gwTag');
        if (t.dataset.ks) {
          state.ks[t.dataset.ks] = +t.value;
          var kr = ENG.evalKanshui(state.ks);
          var kLvl = kr.state === 'embraced' ? 'fit' : kr.fishChaos || kr.state === 'over_yang' || kr.state === 'over_yin' ? 'danger' : 'gold';
          if (tagEl) { tagEl.className = 'yy-tag ' + kLvl; tagEl.textContent = kr.title; }
          container.querySelector('#gwSvgBox').innerHTML = renderKanshuiSvg(state.ks, kr);
          container.querySelector('#ksFloatNum').textContent = kr.floatHeight + '%';
          container.querySelector('#ksCohNum').textContent = kr.cohesion + '%';
          container.querySelector('#ksWaterV').textContent = state.ks.water + '%';
          container.querySelector('#ksYangV').textContent = state.ks.yangRatio + '%';
          container.querySelector('#ksShellV').textContent = state.ks.shellFreq + '%';
          var kn = container.querySelector('#ksNote');
          kn.className = 'yy-note-box ' + (kLvl === 'gold' ? '' : kLvl);
          kn.innerHTML = '<strong>' + esc(kr.title) + '</strong>' + esc(kr.note);
        } else if (t.dataset.zz) {
          state.zz[t.dataset.zz] = +t.value;
          var zr = ENG.evalZhongzhou(state.zz);
          if (tagEl) { tagEl.className = 'yy-tag ' + zr.level; tagEl.textContent = zr.title; }
          container.querySelector('#gwSvgBox').innerHTML = renderZhongzhouSvg(state.zz, zr);
          container.querySelector('#zzSpV').textContent = state.zz.spleen + '%';
          container.querySelector('#zzPgV').textContent = state.zz.purgeForce + '%';
          var zn = container.querySelector('#zzNote');
          zn.className = 'yy-note-box ' + (zr.level === 'fit' ? 'fit' : zr.level === 'danger' ? 'danger' : '');
          zn.innerHTML = '<strong>' + esc(zr.title) + '</strong>' + esc(zr.note);
        } else if (t.dataset.rs) {
          state.rs[t.dataset.rs] = +t.value;
          var rr = ENG.evalRenShen(state.rs);
          if (tagEl) { tagEl.className = 'yy-tag ' + rr.level; tagEl.textContent = rr.title; }
          container.querySelector('#gwSvgBox').innerHTML = renderRenShenSvg(state.rs, rr);
          container.querySelector('#rsQiV').textContent = state.rs.qi + '%';
          container.querySelector('#rsSwV').textContent = state.rs.sweat + '%';
          container.querySelector('#rsGsV').textContent = state.rs.ginseng + '%';
          var rn = container.querySelector('#rsNote');
          rn.className = 'yy-note-box ' + (rr.level === 'fit' ? 'fit' : rr.level === 'danger' ? 'danger' : '');
          rn.innerHTML = '<strong>' + esc(rr.title) + '</strong>' + esc(rr.note);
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

  root.YY_MODS = root.YY_MODS || {};
  root.YY_MODS.gewu = GewuMod;
})(this);
