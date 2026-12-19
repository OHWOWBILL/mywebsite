/* =========================================================
   《星平会海》交互演道台 · 纯推理评估引擎（xp-engine.js）
   ---------------------------------------------------------
   UMD：浏览器挂 window.XP_ENGINE，Node 下 require 直接测试。
   复用站点既有 /bazi/bazi.js 与 /qizheng/qizheng.js，绝不重复造轮子。
   ========================================================= */
(function (root) {
  'use strict';
  var isNode = typeof module !== 'undefined' && module.exports;
  var QZ = isNode ? require('../qizheng/qizheng.js') : (root && root.QZ) || null;
  var DATA = isNode ? require('./xp-data.js') : (root && root.XP_DATA) || null;

  var WX_COLOR = {
    '木': '#8DBF97',
    '火': '#E07A62',
    '土': '#C9A578',
    '金': '#DCD8E6',
    '水': '#7FA3D6'
  };

  var GAN_WX = {
    '甲': '木', '乙': '木',
    '丙': '火', '丁': '火',
    '戊': '土', '己': '土',
    '庚': '金', '辛': '金',
    '壬': '水', '癸': '水'
  };

  var ZHI_WX = {
    '子': '水', '丑': '土', '寅': '木', '卯': '木',
    '辰': '土', '巳': '火', '午': '火', '未': '土',
    '申': '金', '酉': '金', '戌': '土', '亥': '水'
  };

  var GEN = { '木': '火', '火': '土', '土': '金', '金': '水', '水': '木' };
  var KE = { '木': '土', '土': '水', '水': '火', '火': '金', '金': '木' };

  function wxRel(a, b) {
    if (!a || !b) return 'neutral';
    if (a === b) return 'same';
    if (GEN[a] === b) return 'gen';
    if (KE[a] === b) return 'ke';
    if (GEN[b] === a) return 'be_gen';
    if (KE[b] === a) return 'be_ke';
    return 'neutral';
  }

  function findCand(caseDef, id) {
    if (!id) return null;
    for (var i = 0; i < caseDef.candidates.length; i++) {
      if (caseDef.candidates[i].id === id) return caseDef.candidates[i];
    }
    return null;
  }

  /* —— 1. 子平格局手术评估 —— */
  function evalBaziSurgery(caseDef, state) {
    var breakId = state && state.breakId || null;
    var rescueId = state && state.rescueId || null;
    var bCand = findCand(caseDef, breakId);
    var rCand = findCand(caseDef, rescueId);

    var dmWx = GAN_WX[caseDef.dayMaster];
    var corePillar = caseDef.pillars[caseDef.corePos];
    var coreWx = GAN_WX[corePillar.gan];

    var links = [];
    // 基础力场：提纲核心与日主关系
    var baseRel = wxRel(coreWx, dmWx);
    links.push({
      from: 'core',
      to: 'dm',
      type: baseRel === 'ke' ? '克' : baseRel === 'gen' ? '生' : baseRel === 'be_gen' ? '泄' : '耗',
      tone: 'base'
    });

    if (!breakId) {
      return {
        status: 'formed',
        phase: 'break',
        score: 86,
        label: '成格 · 清纯稳态',
        reason: '当前四柱维持「' + caseDef.pattern + '」原始平衡，请先投放一枚干支尝试打坏它。',
        triggerRule: null,
        links: links
      };
    }

    var isBreak = caseDef.breakIds.indexOf(breakId) >= 0;
    if (!isBreak) {
      links.push({ from: 'break', to: 'core', type: '助/平', tone: 'neutral' });
      return {
        status: 'unchanged',
        phase: 'break',
        score: 82,
        label: '未破 · 未中死穴',
        reason: bCand ? ('「' + bCand.label + '（' + bCand.tag + '）」并未直接击中此格要害，反而顺势辅助或影响有限。再换一个干支试试。') : '未选中有效干支。',
        triggerRule: null,
        links: links
      };
    }

    links.push({ from: 'break', to: 'core', type: '破', tone: 'bad' });

    if (!rescueId) {
      return {
        status: 'broken',
        phase: 'rescue',
        score: 24,
        label: '破格 · 结构失衡',
        reason: caseDef.breakNotes[breakId] || '核心格局已破。',
        triggerRule: bCand ? (bCand.label + ' → 破' + caseDef.pattern) : null,
        links: links
      };
    }

    var validRescues = (caseDef.rescueByBreak && caseDef.rescueByBreak[breakId]) || [];
    var isRescued = validRescues.indexOf(rescueId) >= 0;

    if (isRescued) {
      links.push({ from: 'rescue', to: 'break', type: '救', tone: 'good' });
      return {
        status: 'rescued',
        phase: 'done',
        score: 94,
        label: '救应成功 · 死局复生',
        reason: caseDef.rescueNotes[rescueId] || '救应得法，格局复清。',
        triggerRule: rCand ? (rCand.label + ' 救 ' + (bCand ? bCand.label : '')) : null,
        links: links
      };
    }

    links.push({ from: 'rescue', to: 'break', type: '无功', tone: 'bad' });
    return {
      status: 'broken',
      phase: 'rescue',
      score: 18,
      label: '救应未中 · 病灶仍在',
      reason: rCand ? ('投入「' + rCand.label + '（' + rCand.tag + '）」未能化解「' + (bCand ? bCand.label : '') + '」带来的破坏。再换一味药试试。') : '救应未中。',
      triggerRule: null,
      links: links
    };
  }

  /* —— 2. 卷四《一综星机》星命阵法评估 —— */
  function mod12(n) { return ((n % 12) + 12) % 12; }

  function evalStarFormation(mingZhi, placements) {
    var palaces = (DATA && DATA.STAR_PALACES) || [];
    var strongSet = {};
    palaces.forEach(function (p) { strongSet[p.zhi] = !!p.strong; });

    var left = mod12(mingZhi - 1);
    var right = mod12(mingZhi + 1);
    var tri1 = mod12(mingZhi + 4);
    var tri2 = mod12(mingZhi + 8);
    var opp = mod12(mingZhi + 6);

    var score = 50;
    var benignInMing = false;
    var clampBenign = 0;
    var trineBenign = 0;
    var benignInStrong = 0;
    var maleficStrong = false;
    var maleficThreat = 0;
    var rays = [];
    var notes = [];

    placements.forEach(function (st) {
      var z = mod12(st.zhi);
      var isBenign = st.kind === 'benign';
      var isStrong = !!strongSet[z];
      var isMing = z === mingZhi;
      var isClamp = z === left || z === right;
      var isTrine = z === tri1 || z === tri2;
      var isOpp = z === opp;

      if (isBenign) {
        if (isMing) { benignInMing = true; score += 16; notes.push(st.n + ' 实守命宫（+16）'); }
        if (isClamp) { clampBenign++; score += 20; rays.push({ from: z, to: mingZhi, type: 'clamp', tone: 'good' }); notes.push(st.n + ' 夹护命宫（+20）'); }
        if (isTrine) { trineBenign++; score += 24; rays.push({ from: z, to: mingZhi, type: 'trine', tone: 'gold' }); notes.push(st.n + ' 三方拱照（+24）'); }
        if (isOpp) { score += 14; rays.push({ from: z, to: mingZhi, type: 'opp', tone: 'good' }); notes.push(st.n + ' 对宫朝照（+14）'); }
        if (isStrong) { benignInStrong++; score += 8; }
      } else {
        if (isMing) { maleficThreat += 2; maleficStrong = true; score -= 24; notes.push(st.n + ' 实占命宫（-24）'); }
        else if (isOpp || isTrine) { maleficThreat += 1; maleficStrong = isStrong || maleficStrong; score -= 12; rays.push({ from: z, to: mingZhi, type: isOpp ? 'opp' : 'trine', tone: 'bad' }); notes.push(st.n + (isOpp ? ' 对冲命宫' : ' 三方相犯') + '（-12）'); }
        else if (isStrong) { maleficStrong = true; score -= 8; notes.push(st.n + ' 落强宫未化（-8）'); }
        else { score += 10; notes.push(st.n + ' 落弱陷虚位（+10，凶星落虚胜居恶地）'); }
      }
    });

    if (clampBenign >= 2) {
      score += 10;
      notes.push('双吉成夹：触发「有实不如有夹」（+10）');
    }
    if (trineBenign >= 2) {
      score += 18;
      notes.push('双吉拱命：触发「有夹不如有拱」（+18）');
    }

    score = Math.max(0, Math.min(120, score));
    var summary = trineBenign >= 2
      ? '三方拱照大格：虚势汇入命宫，正合「有夹不如有拱」。'
      : clampBenign >= 2
      ? '左右夹护成形：吉气挟持而不挤占本位，胜过单星实守。'
      : maleficThreat === 0 && benignInMing
      ? '吉实凶虚：恩曜守强、凶煞远避，底盘稳健。'
      : maleficThreat > 0
      ? '命垣受逼：尝试将凶煞移出命宫与三方对冲，落于弱陷虚位。'
      : '尚未成形：可拖动或点选星曜至命宫、左右夹宫（丑/卯）或三方拱宫（午/戌）。';

    return {
      score: score,
      benignInMing: benignInMing,
      clampBenign: clampBenign,
      trineBenign: trineBenign,
      benignInStrong: benignInStrong,
      maleficStrong: maleficStrong,
      maleficThreat: maleficThreat,
      rays: rays,
      notes: notes,
      summary: summary
    };
  }

  /* —— 3. 二十八宿真实宽度 → 0–80 岁洞微大限节奏 —— */
  function computeXiuTimeline(utcMs, startXiuIdx) {
    var ms = typeof utcMs === 'number' && isFinite(utcMs) ? utcMs : Date.UTC(2000, 0, 1, 12);
    var starts = QZ.xiuStarts(ms);
    var widths = [];
    var total = 0;
    for (var i = 0; i < 28; i++) {
      var w = ((starts[(i + 1) % 28] - starts[i]) % 360 + 360) % 360;
      widths.push(w);
      total += w;
    }

    // 从 startXiuIdx 起按逆行方向映射 0–80 岁，直观展现「井宿极宽、觜宿极窄」
    var offset = typeof startXiuIdx === 'number' ? ((startXiuIdx % 28) + 28) % 28 : 0;
    var segments = [];
    var ageCursor = 0;
    for (var k = 0; k < 28; k++) {
      var idx = (offset - k + 28) % 28;
      var deg = widths[idx];
      var spanYears = (deg / total) * 80;
      segments.push({
        order: k,
        xiuIdx: idx,
        name: QZ.XIU[idx].n,
        full: QZ.XIU[idx].full,
        wx: QZ.XIU[idx].wx,
        startDeg: starts[idx],
        widthDeg: deg,
        startAge: ageCursor,
        endAge: ageCursor + spanYears,
        spanYears: spanYears
      });
      ageCursor += spanYears;
    }
    return {
      totalDeg: total,
      segments: segments,
      widths: widths,
      starts: starts
    };
  }

  /* —— 4. 倒限排雷判定 —— */
  function evalLimitMine(scenario, selectedHazard, selectedRescue) {
    var hOk = selectedHazard === scenario.correctHazard;
    var rOk = selectedRescue === scenario.correctRescue;
    return {
      hazardOk: hOk,
      rescueOk: rOk,
      allOk: hOk && rOk,
      explain: scenario.explain,
      ref: scenario.ref
    };
  }

  var api = {
    WX_COLOR: WX_COLOR,
    GAN_WX: GAN_WX,
    ZHI_WX: ZHI_WX,
    wxRel: wxRel,
    evalBaziSurgery: evalBaziSurgery,
    evalStarFormation: evalStarFormation,
    computeXiuTimeline: computeXiuTimeline,
    evalLimitMine: evalLimitMine
  };

  if (isNode) module.exports = api;
  else root.XP_ENGINE = api;
})(this);
