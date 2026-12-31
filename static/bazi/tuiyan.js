/* =========================================================
   八字常规模式 · 从业者推演工作台核心引擎（tuiyan.js）
   ---------------------------------------------------------
   UMD：浏览器挂 window.BZ_TUIYAN，Node 下 require 直接测试。
   复用 /bazi/bazi.js（window.BZ），严格沿用阳顺阴逆十二长生口径。

   三层职责：
     1. scanNatalSignals(C, A)     —— 原局客观特征提醒（只报事实与位置，不下吉凶死结论）
     2. evalTaijiVitality(...)     —— 转移太极（六亲/十神）重算十神 + 阳顺阴逆十二长生旺衰
     3. evalPerspective(...)       —— 按十神喜忌视角实时扫描原局病药与岁运「破与救」
   ========================================================= */
(function (root) {
  'use strict';

  var isNode = typeof module !== 'undefined' && module.exports;
  var B = isNode ? require('./bazi.js') : root.BZ;
  if (!B) return;

  var GAN = B.GAN, ZHI = B.ZHI, WX = B.WX, GAN_WX = B.GAN_WX, ZHI_WX = B.ZHI_WX, CANG = B.CANG;
  var PNAME = B.PILLAR_NAME;

  var SS_ORDER = ['正官', '七杀', '正印', '偏印', '比肩', '劫财', '食神', '伤官', '正财', '偏财'];
  var STRONG_STAGES = { '长生': 1, '冠带': 1, '临官': 1, '帝旺': 1 };
  var WEAK_STAGES = { '病': 1, '死': 1, '墓': 1, '绝': 1 };

  // 天干五合
  var GAN_HE_WX = { '0-5': 2, '1-6': 3, '2-7': 4, '3-8': 0, '4-9': 1 };
  function isGanHe(g1, g2) {
    var a = Math.min(g1, g2), b = Math.max(g1, g2);
    return b - a === 5 ? GAN_HE_WX[a + '-' + b] : -1;
  }
  function ganHePartner(g) { return (g + 5) % 10; }
  function isZhiChong(z1, z2) { return Math.abs(z1 - z2) === 6; }
  var LIUHE_MAP = { 0: 1, 1: 0, 2: 11, 11: 2, 3: 10, 10: 3, 4: 9, 9: 4, 5: 8, 8: 5, 6: 7, 7: 6 };
  function isZhiHe(z1, z2) { return LIUHE_MAP[z1] === z2; }

  // 五行生克：0木 1火 2土 3金 4水
  function wxGen(w) { return (w + 1) % 5; }    // w 生谁
  function wxKe(w) { return (w + 2) % 5; }     // w 克谁
  function wxBeKe(w) { return (w + 3) % 5; }   // 谁克 w
  function wxBeGen(w) { return (w + 4) % 5; }  // 谁生 w

  // 由日主(或太极干)与十神名反查唯一天干
  function ganOfShishen(dg, ssName) {
    for (var g = 0; g < 10; g++) {
      if (B.shishen(dg, g) === ssName) return g;
    }
    return -1;
  }

  function stageTier(st) {
    if (STRONG_STAGES[st]) return 'strong';
    if (WEAK_STAGES[st]) return 'weak';
    return 'mid';
  }

  function stageNote(st) {
    if (st === '临官') return '禄地得气';
    if (st === '帝旺') return '旺极之位';
    if (st === '长生') return '生气初旺';
    if (st === '冠带') return '渐旺成形';
    if (st === '墓') return '入墓受藏';
    if (st === '绝') return '绝地气微';
    if (st === '死') return '气退无力';
    if (st === '病') return '气衰受阻';
    if (st === '衰') return '退气平缓';
    if (st === '沐浴') return '败地浮荡';
    if (st === '胎') return '受气初萌';
    if (st === '养') return '蓄气待发';
    return '';
  }

  // 六亲正偏互代：盘中无偏取正、无正取偏（乾/坤造自适应，返回全部十神选项与互代说明）
  function taijiMeta(C, A) {
    var dg = C.pillars[2].gan;
    var male = !!C.male;
    var counts = (A && A.ssCount) ? A.ssCount : (function () {
      var m = {};
      SS_ORDER.forEach(function (n) { m[n] = { gan: 0, cang: 0 }; });
      C.pillars.forEach(function (p, i) {
        if (i !== 2) m[B.shishen(dg, p.gan)].gan++;
        CANG[p.zhi].forEach(function (g) { m[B.shishen(dg, g)].cang++; });
      });
      return m;
    })();

    function has(ss) { return counts[ss] && (counts[ss].gan + counts[ss].cang > 0); }
    function presence(ss) {
      if (!counts[ss]) return '无';
      return counts[ss].gan > 0 ? '透' : counts[ss].cang > 0 ? '藏' : '无';
    }

    var rules = [
      { role: '父', primary: '偏财', fallback: '正财', core: true },
      { role: '母', primary: '正印', fallback: '偏印', core: true },
      male
        ? { role: '妻', primary: '正财', fallback: '偏财', core: true }
        : { role: '夫', primary: '正官', fallback: '七杀', core: true },
      male
        ? { role: '子', primary: '七杀', fallback: '正官', core: true }
        : { role: '子', primary: '伤官', fallback: '食神', core: true },
      male
        ? { role: '女', primary: '正官', fallback: '七杀', core: true }
        : { role: '女', primary: '食神', fallback: '伤官', core: true },
      { role: '同辈', primary: '比肩', fallback: '劫财', core: false },
      { role: '异辈', primary: '劫财', fallback: '比肩', core: false }
    ];

    var roleTags = {};
    var subFlags = {};
    var notes = {};
    SS_ORDER.forEach(function (s) { roleTags[s] = []; subFlags[s] = false; notes[s] = []; });

    var substitutions = [];
    var missing = [];

    rules.forEach(function (r) {
      if (has(r.primary)) {
        roleTags[r.primary].push(r.role);
        notes[r.primary].push('盘中见' + r.primary + '（' + presence(r.primary) + '），正取论' + r.role);
      } else if (has(r.fallback)) {
        roleTags[r.fallback].push(r.role + '(代)');
        subFlags[r.fallback] = true;
        var msg = '无' + r.primary + '而见' + r.fallback + '，以' + r.fallback + '论' + r.role;
        notes[r.fallback].push(msg);
        notes[r.primary].push('盘中无' + r.primary + '，' + r.role + '已转参' + r.fallback);
        if (r.core) substitutions.push(msg);
      } else {
        roleTags[r.primary].push(r.role + '(无)');
        notes[r.primary].push(r.primary + '与' + r.fallback + '盘中俱无');
        if (r.core) missing.push(r.role + '星（' + r.primary + '/' + r.fallback + '）盘中俱无');
      }
    });

    // 排序：核心六亲在前的顺序
    var displayOrder = male
      ? ['偏财', '正印', '正财', '七杀', '正官', '比肩', '劫财', '偏印', '食神', '伤官']
      : ['偏财', '正印', '正官', '伤官', '食神', '比肩', '劫财', '偏印', '正财', '七杀'];

    var options = [
      { id: 'dm', ss: null, label: '命主', role: '日主', gan: dg, presence: '主', substituted: false, note: '以原局日主立极', group: 'core' }
    ];

    displayOrder.forEach(function (ss) {
      var tags = roleTags[ss];
      var roleTxt = tags.length ? tags.join('/') : (presence(ss) === '无' ? '盘无' : presence(ss));
      options.push({
        id: ss,
        ss: ss,
        label: ss,
        role: roleTxt,
        gan: ganOfShishen(dg, ss),
        presence: presence(ss),
        substituted: subFlags[ss],
        note: notes[ss].length ? notes[ss].join('；') : ('以' + ss + '立极（原局' + presence(ss) + '）'),
        group: tags.length ? 'liuqin' : 'more'
      });
    });

    return {
      options: options,
      substitutions: substitutions,
      missing: missing
    };
  }

  function taijiOptions(C, A) {
    return taijiMeta(C, A).options;
  }

  // 十神喜忌快捷模板（仅作起手参考，点击后仍可任意微调）
  function xijiPresets(isShifted) {
    if (isShifted) {
      return [
        { id: 'protect', label: '扶护此太极', map: { 正印: 'xi', 偏印: 'xi', 比肩: 'xi', 劫财: 'xi', 七杀: 'ji', 正官: 'ji', 伤官: 'ji', 正财: 'ji', 偏财: 'ji' } },
        { id: 'flow', label: '食财流通', map: { 食神: 'xi', 正财: 'xi', 偏财: 'xi', 正官: 'xi', 偏印: 'ji', 劫财: 'ji', 七杀: 'ji' } },
        { id: 'clear', label: '清空标注', map: {} }
      ];
    }
    return [
      { id: 'weak', label: '身弱喜印比', map: { 正印: 'xi', 偏印: 'xi', 比肩: 'xi', 劫财: 'xi', 七杀: 'ji', 正官: 'ji', 伤官: 'ji', 偏财: 'ji', 正财: 'ji' } },
      { id: 'strong', label: '身强喜财官食', map: { 正财: 'xi', 偏财: 'xi', 正官: 'xi', 七杀: 'xi', 食神: 'xi', 伤官: 'xi', 比肩: 'ji', 劫财: 'ji', 正印: 'ji', 偏印: 'ji' } },
      { id: 'zhengguan', label: '正官格常理', map: { 正官: 'xi', 正财: 'xi', 偏财: 'xi', 正印: 'xi', 伤官: 'ji', 七杀: 'ji' } },
      { id: 'yinsou', label: '印绶格常理', map: { 正印: 'xi', 正官: 'xi', 七杀: 'xi', 比肩: 'xi', 正财: 'ji', 偏财: 'ji' } },
      { id: 'zhengcai', label: '正财格常理', map: { 正财: 'xi', 偏财: 'xi', 食神: 'xi', 伤官: 'xi', 正官: 'xi', 比肩: 'ji', 劫财: 'ji' } },
      { id: 'shishen', label: '食神格常理', map: { 食神: 'xi', 偏财: 'xi', 正财: 'xi', 比肩: 'xi', 偏印: 'ji', 七杀: 'ji' } },
      { id: 'shayin', label: '煞印格常理', map: { 正印: 'xi', 偏印: 'xi', 比肩: 'xi', 劫财: 'xi', 正财: 'ji', 偏财: 'ji' } },
      { id: 'clear', label: '清空标注', map: {} }
    ];
  }

  /* =========================================================
     1. 原局客观特征提醒（只报事实与位置，不下吉凶结论）
     ========================================================= */
  function scanNatalSignals(C, A) {
    var P = C.pillars, dg = P[2].gan;
    var signals = [];

    // 收集天干（年0、月1、时3）与地支本气（0..3）上的十神出现位置
    var ganPos = {}, zhiMainPos = {}, anyPos = {};
    SS_ORDER.forEach(function (s) { ganPos[s] = []; zhiMainPos[s] = []; anyPos[s] = []; });
    [0, 1, 3].forEach(function (i) {
      var s = B.shishen(dg, P[i].gan);
      ganPos[s].push(i);
      anyPos[s].push({ idx: i, where: PNAME[i] + '干' + GAN[P[i].gan], exposed: true });
    });
    for (var i = 0; i < 4; i++) {
      var cg = CANG[P[i].zhi];
      var mainSS = B.shishen(dg, cg[0]);
      zhiMainPos[mainSS].push(i);
      cg.forEach(function (g, j) {
        var s = B.shishen(dg, g);
        anyPos[s].push({ idx: i, where: PNAME[i] + '支' + ZHI[P[i].zhi] + (j === 0 ? '本气' : '藏') + GAN[g], exposed: false, main: j === 0 });
      });
    }

    function minDist(arrA, arrB) {
      var d = 99;
      arrA.forEach(function (a) { arrB.forEach(function (b) { if (a !== b) d = Math.min(d, Math.abs(a - b)); }); });
      return d;
    }
    function posDesc(arr, kind) {
      return arr.map(function (idx) { return PNAME[idx] + kind; }).join('、');
    }
    function hasExposed(list) {
      return list.some(function (s) { return ganPos[s] && ganPos[s].length > 0; });
    }

    // 1) 伤官见官
    var sgG = ganPos['伤官'], zgG = ganPos['正官'];
    var sgM = zhiMainPos['伤官'], zgM = zhiMainPos['正官'];
    if ((sgG.length && zgG.length) || (sgG.length && zgM.indexOf(1) >= 0) || (zgG.length && sgM.indexOf(1) >= 0)) {
      var bothExp = sgG.length && zgG.length;
      var dist = bothExp ? minDist(sgG, zgG) : 1;
      var cues = [];
      if (hasExposed(['正财', '偏财'])) cues.push('天干有财星可作通关线索');
      if (hasExposed(['正印', '偏印'])) cues.push('天干有印星可作制伤线索');
      signals.push({
        kind: 'tension',
        tag: '伤官见官',
        title: bothExp ? ('伤官（' + posDesc(sgG, '干') + '）与正官（' + posDesc(zgG, '干') + '）同透') : '伤官与正官干支相见（涉月令）',
        detail: (bothExp ? (dist === 1 ? '两干贴身相邻' : '两干隔柱相望') : '一透一藏于月令') + (cues.length ? '；' + cues.join('，') : '；天干暂未见财印透出缓冲') + '。'
      });
    }

    // 2) 官杀混杂
    var qsG = ganPos['七杀'], qsM = zhiMainPos['七杀'];
    if ((zgG.length && qsG.length) || (zgG.length && qsM.indexOf(1) >= 0) || (qsG.length && zgM.indexOf(1) >= 0)) {
      var heCue = [];
      [0, 1, 3].forEach(function (idx) {
        var s = B.shishen(dg, P[idx].gan);
        if (s !== '正官' && s !== '七杀') return;
        [0, 1, 2, 3].forEach(function (j) {
          if (j !== idx && isGanHe(P[idx].gan, P[j].gan) >= 0) {
            heCue.push(PNAME[idx] + '干' + s + '与' + PNAME[j] + '干' + GAN[P[j].gan] + '相合');
          }
        });
      });
      signals.push({
        kind: 'tension',
        tag: '官杀混杂',
        title: '正官与七杀同现于原局',
        detail: (zgG.length && qsG.length ? '天干双透（正官在' + posDesc(zgG, '干') + '，七杀在' + posDesc(qsG, '干') + '）' : '干透月藏相混') +
          (heCue.length ? '；原局存在合绊：' + heCue.join('、') + '（可察是否去留清纯）' : '；未见天干合去留纯') + '。'
      });
    }

    // 3) 财印相战
    var caiG = ganPos['正财'].concat(ganPos['偏财']);
    var yinG = ganPos['正印'].concat(ganPos['偏印']);
    if (caiG.length && yinG.length) {
      var dCY = minDist(caiG, yinG);
      var cyCues = [];
      if (hasExposed(['正官', '七杀'])) cyCues.push('天干有官杀通关');
      if (hasExposed(['比肩', '劫财'])) cyCues.push('天干有比劫护印');
      signals.push({
        kind: 'tension',
        tag: '财印同透',
        title: '财星（' + posDesc(caiG, '干') + '）与印星（' + posDesc(yinG, '干') + '）并见天干',
        detail: (dCY === 1 ? '贴身相克' : '隔柱分立') + (cyCues.length ? '；' + cyCues.join('，') : '；天干无官杀通关或比劫隔阻') + '（需辨印重喜财还是印轻忌财）。'
      });
    }

    // 4) 枭神夺食
    var xiaoG = ganPos['偏印'], shiG = ganPos['食神'];
    var xiaoM = zhiMainPos['偏印'], shiM = zhiMainPos['食神'];
    if ((xiaoG.length && shiG.length) || (xiaoG.length && shiM.indexOf(1) >= 0) || (shiG.length && xiaoM.indexOf(1) >= 0)) {
      var dXS = (xiaoG.length && shiG.length) ? minDist(xiaoG, shiG) : 1;
      var xsCue = hasExposed(['偏财', '正财']) ? '天干有财星透出可制偏印' : '天干未见财星制枭';
      signals.push({
        kind: 'tension',
        tag: '枭食同见',
        title: (xiaoG.length && shiG.length) ? ('偏印（' + posDesc(xiaoG, '干') + '）与食神（' + posDesc(shiG, '干') + '）同透') : '偏印与食神干支相见（涉月令）',
        detail: (dXS === 1 ? '位置紧邻' : '位置相隔') + '；' + xsCue + '。'
      });
    }

    // 5) 比劫夺财
    var biCount = ganPos['比肩'].length + ganPos['劫财'].length + zhiMainPos['比肩'].length + zhiMainPos['劫财'].length;
    if (caiG.length && biCount >= 2) {
      var bcCue = [];
      if (hasExposed(['食神', '伤官'])) bcCue.push('天干有食伤泄比生财');
      if (hasExposed(['正官', '七杀'])) bcCue.push('天干有官杀制劫');
      signals.push({
        kind: 'tension',
        tag: '比劫见财',
        title: '比劫成势（干支本气共 ' + biCount + ' 处）而财透' + posDesc(caiG, '干'),
        detail: (bcCue.length ? bcCue.join('，') : '天干暂未见官杀制劫或食伤通关') + '，宜核查日主强弱与财星根气。'
      });
    }

    // 6) 阳刃逢冲
    if (dg % 2 === 0) {
      var renZhi = -1;
      for (var z = 0; z < 12; z++) { if (B.stage(dg, z) === '帝旺') { renZhi = z; break; } }
      var renPos = [], chongPos = [];
      for (var p = 0; p < 4; p++) {
        if (P[p].zhi === renZhi) renPos.push(p);
        if (isZhiChong(P[p].zhi, renZhi)) chongPos.push(p);
      }
      if (renPos.length && chongPos.length) {
        signals.push({
          kind: 'tension',
          tag: '羊刃逢冲',
          title: '日主羊刃' + ZHI[renZhi] + '（' + posDesc(renPos, '支') + '）受' + posDesc(chongPos, '支') + '六冲',
          detail: '原局已有冲刃结构，岁运再遇冲合并临须重点留意。'
        });
      }
    }

    // 7) 天干五合羁绊
    var heList = [];
    for (var a = 0; a < 4; a++) {
      for (var b = a + 1; b < 4; b++) {
        var hw = isGanHe(P[a].gan, P[b].gan);
        if (hw >= 0) {
          var sA = a === 2 ? '日主' : B.shishen(dg, P[a].gan);
          var sB = b === 2 ? '日主' : B.shishen(dg, P[b].gan);
          heList.push(PNAME[a] + '干' + GAN[P[a].gan] + '(' + sA + ')合' + PNAME[b] + '干' + GAN[P[b].gan] + '(' + sB + ')');
        }
      }
    }
    if (heList.length) {
      signals.push({
        kind: 'struct',
        tag: '天干五合',
        title: heList.join('；'),
        detail: '原局存在天干相合，须留意贪合忘克、合绊用神或合去忌神之象。'
      });
    }

    // 8) 月令提纲 / 日支夫妻宫合冲
    var keyRels = A.relations.filter(function (r) {
      return (r.type === '冲' || r.type === '合' || r.type === '会') &&
        r.members.some(function (m) { return m === 1 || m === 2; }) &&
        r.text.indexOf('支') >= 0;
    });
    if (keyRels.length) {
      signals.push({
        kind: 'struct',
        tag: '提纲/日支',
        title: keyRels.slice(0, 3).map(function (r) { return r.text; }).join('；'),
        detail: '涉及月令提纲或日支宫位的地支合冲，直接影响根气稳固度。'
      });
    }

    return signals;
  }

  /* =========================================================
     2. 转移太极重算与十二长生旺衰（严格阳顺阴逆）
     ========================================================= */
  function recomputeCols(cols, activeGan) {
    return cols.map(function (c) {
      var st = B.stage(activeGan, c.zhi);
      return Object.assign({}, c, {
        origGanSS: c.ganSS,
        ganSS: B.shishen(activeGan, c.gan),
        cang: c.cang.map(function (h) {
          return Object.assign({}, h, { origSS: h.ss, ss: B.shishen(activeGan, h.gan) });
        }),
        origXingyun: c.xingyun,
        xingyun: st,
        stageTier: stageTier(st)
      });
    });
  }

  // 评估某柱（干支）对太极干的直接作用标签
  function pillarEffectOnGan(activeGan, colGan, colZhi) {
    var ss = B.shishen(activeGan, colGan);
    var st = B.stage(activeGan, colZhi);
    var notes = [];
    if (isGanHe(activeGan, colGan) >= 0) notes.push('干合太极(' + GAN[colGan] + '合' + GAN[activeGan] + ')');
    else if (ss === '正印' || ss === '偏印') notes.push('天干生扶');
    else if (ss === '比肩' || ss === '劫财') notes.push('天干帮扶');
    else if (ss === '七杀' || ss === '正官') notes.push('天干克制');
    else if (ss === '食神' || ss === '伤官') notes.push('天干泄气');
    else notes.push('天干耗气');

    var tier = stageTier(st);
    if (st === '临官') notes.push('支临禄地');
    else if (st === '帝旺') notes.push('支临帝旺');
    else if (st === '长生') notes.push('支得长生');
    else if (st === '墓') notes.push('支落墓库');
    else if (st === '绝') notes.push('支入绝地');
    else if (st === '死' || st === '病') notes.push('支处' + st + '地');

    // 地支主气五行与太极干生克
    var zw = ZHI_WX[colZhi], aw = GAN_WX[activeGan];
    if (zw === wxBeKe(aw)) notes.push('地支克身');
    else if (zw === wxBeGen(aw)) notes.push('地支生身');

    return { ss: ss, stage: st, tier: tier, notes: notes };
  }

  function evalTaijiVitality(C, A, activeGan, extraCols, selDy) {
    var P = C.pillars, aw = GAN_WX[activeGan], ling = ZHI_WX[P[1].zhi];
    var dayKong = A.dayKong;

    // 原局透干与通根
    var touSelf = [], touSame = [], roots = [];
    for (var i = 0; i < 4; i++) {
      if (P[i].gan === activeGan) touSelf.push(PNAME[i] + '干' + GAN[P[i].gan]);
      else if (GAN_WX[P[i].gan] === aw) touSame.push(PNAME[i] + '干' + GAN[P[i].gan]);
      CANG[P[i].zhi].forEach(function (g, j) {
        if (GAN_WX[g] === aw) {
          roots.push({
            pillar: PNAME[i], zhi: ZHI[P[i].zhi], gan: GAN[g],
            exact: g === activeGan,
            qi: j === 0 ? '本气' : j === 1 ? '中气' : '余气'
          });
        }
      });
    }

    // 原局四支十二长生
    var natalStages = P.map(function (p, idx) {
      var st = B.stage(activeGan, p.zhi);
      var clashed = P.some(function (q, j) { return j !== idx && isZhiChong(p.zhi, q.zhi); });
      return {
        role: PNAME[idx] + '支',
        zhi: p.zhi,
        zhiName: ZHI[p.zhi],
        stage: st,
        tier: stageTier(st),
        note: stageNote(st),
        isKong: idx !== 2 && dayKong.indexOf(p.zhi) >= 0,
        clashed: clashed
      };
    });

    // 当前选中的时间切片（大运/流年/流月/流日/流时）十二长生
    var timeStages = (extraCols || []).map(function (c) {
      var eff = pillarEffectOnGan(activeGan, c.gan, c.zhi);
      // 检查是否冲原局太极干的禄/根支
      var clashRoot = [];
      P.forEach(function (p, idx) {
        if (isZhiChong(c.zhi, p.zhi)) {
          var stP = B.stage(activeGan, p.zhi);
          if (stP === '临官' || stP === '帝旺' || stP === '长生' || ZHI_WX[p.zhi] === aw) {
            clashRoot.push('冲' + PNAME[idx] + '支' + ZHI[p.zhi] + '(' + stP + ')');
          } else if (stP === '墓') {
            clashRoot.push('冲开' + PNAME[idx] + '支墓库' + ZHI[p.zhi]);
          }
        }
      });
      return {
        role: c.role,
        sub: c.sub || '',
        name: c.name,
        gan: c.gan,
        zhi: c.zhi,
        ganSS: eff.ss,
        stage: eff.stage,
        tier: eff.tier,
        note: stageNote(eff.stage),
        notes: eff.notes.concat(clashRoot)
      };
    });

    // 10步大运长生轨迹
    var dayunTrack = C.yun.dayun.map(function (d, k) {
      var st = B.stage(activeGan, d.zhi);
      return {
        idx: k, name: d.name, startYear: d.startYear, startAge: d.startAge,
        ganSS: B.shishen(activeGan, d.gan),
        stage: st, tier: stageTier(st)
      };
    });

    // 当前大运下的流年长生轨迹
    var liunianTrack = [];
    if (selDy != null && selDy >= 0 && C.yun.dayun[selDy]) {
      var d0 = C.yun.dayun[selDy];
      for (var y = d0.startYear; y < d0.startYear + 10; y++) {
        var gi = B.yearGZ(y), z = gi % 12, g = gi % 10;
        var stY = B.stage(activeGan, z);
        liunianTrack.push({
          year: y, name: B.gzName(gi),
          ganSS: B.shishen(activeGan, g),
          stage: stY, tier: stageTier(stY)
        });
      }
    }

    return {
      gan: activeGan,
      ganName: GAN[activeGan],
      wx: aw,
      wxName: WX[aw],
      yinyang: activeGan % 2 ? '阴干逆行' : '阳干顺行',
      monthWS: B.wangshuai(aw, ling),
      touSelf: touSelf,
      touSame: touSame,
      roots: roots,
      natalStages: natalStages,
      timeStages: timeStages,
      dayunTrack: dayunTrack,
      liunianTrack: liunianTrack
    };
  }

  /* =========================================================
     3. 视角锁定后的「破与救」动态雷达（按十神喜忌）
     ========================================================= */
  function ssOf(activeGan, g) { return B.shishen(activeGan, g); }
  // 药神也是喜用一边的字：破与救照喜神算，只是话里称「药神」
  function rawMark(activeGan, xijiMap, g) { return (xijiMap && xijiMap[ssOf(activeGan, g)]) || 'xian'; }
  function markOfGan(activeGan, xijiMap, g) {
    var m = rawMark(activeGan, xijiMap, g);
    return m === 'yao' ? 'xi' : m;
  }
  function xiName(activeGan, xijiMap, g) { return rawMark(activeGan, xijiMap, g) === 'yao' ? '药神' : '喜神'; }
  function markOfZhi(activeGan, xijiMap, z) {
    return markOfGan(activeGan, xijiMap, CANG[z][0]);
  }
  function hasAnyMark(xijiMap) {
    if (!xijiMap) return false;
    for (var k in xijiMap) {
      if (xijiMap[k] === 'xi' || xijiMap[k] === 'ji' || xijiMap[k] === 'yao') return true;
    }
    return false;
  }

  // 给定忌神干 jiGan 和喜神干 xiGan，推算救应之药（制忌、合忌、通关）
  function medicineFor(activeGan, jiGan, xiGan) {
    var meds = [];
    var jw = GAN_WX[jiGan];
    // 1. 制忌（克忌神五行）
    var keW = wxBeKe(jw);
    meds.push(B.shishen(activeGan, keW * 2) + '/' + B.shishen(activeGan, keW * 2 + 1) + '（' + WX[keW] + '制' + WX[jw] + '）');
    // 2. 合去忌神
    var hp = ganHePartner(jiGan);
    meds.push(GAN[hp] + '·' + B.shishen(activeGan, hp) + '（合绊' + GAN[jiGan] + '）');
    // 3. 若忌神克喜神，求通关五行
    if (xiGan != null && wxKe(jw) === GAN_WX[xiGan]) {
      var tgW = wxGen(jw);
      meds.push(B.shishen(activeGan, tgW * 2) + '/' + B.shishen(activeGan, tgW * 2 + 1) + '（' + WX[tgW] + '通关化忌生喜）');
    }
    return meds;
  }

  function evalPerspective(C, A, activeGan, xijiMap, extraCols, isShifted) {
    if (!hasAnyMark(xijiMap)) {
      return { active: false, natalBreaks: [], natalRescues: [], timeBreaks: [], timeRescues: [], needed: [] };
    }
    var P = C.pillars;
    var natalXiGans = [], natalJiGans = [], natalXiZhis = [], natalJiZhis = [];

    for (var i = 0; i < 4; i++) {
      // 命主视角下日干本身不参与十神喜忌；转移太极时日干也参与重算十神
      if (isShifted || i !== 2) {
        var mg = markOfGan(activeGan, xijiMap, P[i].gan);
        if (mg === 'xi') natalXiGans.push({ idx: i, gan: P[i].gan, ss: ssOf(activeGan, P[i].gan), label: PNAME[i] + '干' + GAN[P[i].gan] + '(' + ssOf(activeGan, P[i].gan) + ')' });
        if (mg === 'ji') natalJiGans.push({ idx: i, gan: P[i].gan, ss: ssOf(activeGan, P[i].gan), label: PNAME[i] + '干' + GAN[P[i].gan] + '(' + ssOf(activeGan, P[i].gan) + ')' });
      }
      var mz = markOfZhi(activeGan, xijiMap, P[i].zhi);
      var zSS = ssOf(activeGan, CANG[P[i].zhi][0]);
      if (mz === 'xi') natalXiZhis.push({ idx: i, zhi: P[i].zhi, ss: zSS, label: PNAME[i] + '支' + ZHI[P[i].zhi] + '(' + zSS + ')' });
      if (mz === 'ji') natalJiZhis.push({ idx: i, zhi: P[i].zhi, ss: zSS, label: PNAME[i] + '支' + ZHI[P[i].zhi] + '(' + zSS + ')' });
    }

    var natalBreaks = [], natalRescues = [], needed = [];

    // 原局病药扫描
    natalJiGans.forEach(function (jg) {
      natalXiGans.forEach(function (xg) {
        if (wxKe(GAN_WX[jg.gan]) === GAN_WX[xg.gan]) {
          var dist = Math.abs(jg.idx - xg.idx) === 1 ? '贴身直克' : '隔柱相克';
          natalBreaks.push('原局' + jg.label + dist + xg.label);
          // 检查原局有无通关
          var tgW = wxGen(GAN_WX[jg.gan]);
          var hasTG = [0, 1, 2, 3].some(function (k) {
            return (isShifted || k !== 2) && GAN_WX[P[k].gan] === tgW;
          });
          if (hasTG) natalRescues.push('原局天干已有' + WX[tgW] + '行透出，可作通关缓冲');
          else needed.push({ target: jg.label + '克' + xg.label, meds: medicineFor(activeGan, jg.gan, xg.gan) });
        }
        if (isGanHe(jg.gan, xg.gan) >= 0) {
          natalBreaks.push('原局' + jg.label + '合绊' + xiName(activeGan, xijiMap, xg.gan) + xg.label);
        }
      });
      // 检查原局是否已有字制忌或合忌
      var cured = false;
      natalXiGans.forEach(function (xg) {
        if (wxKe(GAN_WX[xg.gan]) === GAN_WX[jg.gan]) {
          natalRescues.push('原局' + xiName(activeGan, xijiMap, xg.gan) + xg.label + '制伏忌神' + jg.label);
          cured = true;
        }
      });
      if (!cured && !needed.some(function (n) { return n.target.indexOf(jg.label) === 0; })) {
        needed.push({ target: '原局透忌 ' + jg.label, meds: medicineFor(activeGan, jg.gan, null) });
      }
    });

    natalJiZhis.forEach(function (jz) {
      natalXiZhis.forEach(function (xz) {
        if (isZhiChong(jz.zhi, xz.zhi)) {
          natalBreaks.push('原局忌支' + jz.label + '六冲喜支' + xz.label + (xz.idx === 1 ? '（动摇提纲）' : ''));
        }
      });
    });

    // 当前选中时间切片（大运/流年/流月/流日/流时）的实时破与救
    var timeBreaks = [], timeRescues = [];
    (extraCols || []).forEach(function (col) {
      var res = evalSingleExtra(C, activeGan, xijiMap, natalXiGans, natalJiGans, natalXiZhis, natalJiZhis, col.gan, col.zhi, col.role + (col.sub ? '(' + col.sub + ')' : '') + ' ' + col.name, isShifted);
      res.breaks.forEach(function (b) { timeBreaks.push(b); });
      res.rescues.forEach(function (r) { timeRescues.push(r); });
      res.needed.forEach(function (n) { needed.push(n); });
    });

    return {
      active: true,
      natalXiCount: natalXiGans.length + natalXiZhis.length,
      natalJiCount: natalJiGans.length + natalJiZhis.length,
      natalBreaks: natalBreaks,
      natalRescues: natalRescues,
      timeBreaks: timeBreaks,
      timeRescues: timeRescues,
      needed: needed.slice(0, 4)
    };
  }

  function evalSingleExtra(C, activeGan, xijiMap, natalXiGans, natalJiGans, natalXiZhis, natalJiZhis, g, z, prefix, isShifted) {
    var breaks = [], rescues = [], needed = [];
    var mg = markOfGan(activeGan, xijiMap, g);
    var mz = markOfZhi(activeGan, xijiMap, z);
    var gSS = ssOf(activeGan, g);
    var zSS = ssOf(activeGan, CANG[z][0]);
    var gw = GAN_WX[g];

    // 1. 干支本身落喜/忌
    if (mg === 'xi') rescues.push(prefix + ' · 天干' + GAN[g] + '(' + gSS + ')为' + xiName(activeGan, xijiMap, g) + '透出');
    if (mg === 'ji') breaks.push(prefix + ' · 天干' + GAN[g] + '(' + gSS + ')为忌神透出');
    if (mz === 'xi') rescues.push(prefix + ' · 地支' + ZHI[z] + '(' + zSS + ')为' + xiName(activeGan, xijiMap, CANG[z][0]) + '得地');
    if (mz === 'ji') breaks.push(prefix + ' · 地支' + ZHI[z] + '(' + zSS + ')为忌神得势');

    // 2. 天干对原局喜忌的克、合、通关
    natalXiGans.forEach(function (xg) {
      if (isGanHe(g, xg.gan) >= 0) {
        breaks.push(prefix + ' · 天干' + GAN[g] + '合绊原局' + xiName(activeGan, xijiMap, xg.gan) + xg.label);
      } else if (wxKe(gw) === GAN_WX[xg.gan]) {
        breaks.push(prefix + ' · 天干' + GAN[g] + '(' + gSS + ')直克原局' + xiName(activeGan, xijiMap, xg.gan) + xg.label);
        needed.push({ target: prefix + '克' + xg.label, meds: medicineFor(activeGan, g, xg.gan) });
      }
    });
    natalJiGans.forEach(function (jg) {
      if (isGanHe(g, jg.gan) >= 0) {
        rescues.push(prefix + ' · 天干' + GAN[g] + '(' + gSS + ')合去原局忌神' + jg.label);
      } else if (wxKe(gw) === GAN_WX[jg.gan]) {
        rescues.push(prefix + ' · 天干' + GAN[g] + '(' + gSS + ')制伏原局忌神' + jg.label);
      }
      // 检查是否给原局忌克喜通关
      natalXiGans.forEach(function (xg) {
        if (wxKe(GAN_WX[jg.gan]) === GAN_WX[xg.gan] && gw === wxGen(GAN_WX[jg.gan])) {
          rescues.push(prefix + ' · 天干' + GAN[g] + '(' + gSS + ')居中通关，化' + jg.label + '生' + xg.label);
        }
      });
    });

    // 3. 地支六冲原局喜支/忌支
    natalXiZhis.forEach(function (xz) {
      if (isZhiChong(z, xz.zhi)) {
        breaks.push(prefix + ' · 地支' + ZHI[z] + '冲拔原局喜支' + xz.label + (xz.idx === 1 ? '（冲提纲）' : ''));
      }
    });
    natalJiZhis.forEach(function (jz) {
      if (isZhiChong(z, jz.zhi)) {
        rescues.push(prefix + ' · 地支' + ZHI[z] + '冲去原局忌支' + jz.label);
      }
    });

    // 4. 转移太极时，叠加十二长生极点提示
    if (isShifted) {
      var st = B.stage(activeGan, z);
      if (st === '临官' || st === '帝旺' || st === '长生') {
        rescues.push(prefix + ' · 太极干' + GAN[activeGan] + '在' + ZHI[z] + '处「' + st + '」旺地得气');
      } else if (st === '墓' || st === '绝' || st === '死') {
        breaks.push(prefix + ' · 太极干' + GAN[activeGan] + '在' + ZHI[z] + '落「' + st + '」地气弱');
      }
    }

    return { breaks: breaks, rescues: rescues, needed: needed };
  }

  // 快速给大运/流年按钮打「破 / 救 / 战」标记
  function evalTimelineBadge(C, activeGan, xijiMap, gzIdx, isShifted) {
    if (!hasAnyMark(xijiMap)) return null;
    var P = C.pillars;
    var natalXiGans = [], natalJiGans = [], natalXiZhis = [], natalJiZhis = [];
    for (var i = 0; i < 4; i++) {
      if (isShifted || i !== 2) {
        var mg = markOfGan(activeGan, xijiMap, P[i].gan);
        if (mg === 'xi') natalXiGans.push({ idx: i, gan: P[i].gan, label: PNAME[i] + '干' + GAN[P[i].gan] });
        if (mg === 'ji') natalJiGans.push({ idx: i, gan: P[i].gan, label: PNAME[i] + '干' + GAN[P[i].gan] });
      }
      var mz = markOfZhi(activeGan, xijiMap, P[i].zhi);
      if (mz === 'xi') natalXiZhis.push({ idx: i, zhi: P[i].zhi, label: PNAME[i] + '支' + ZHI[P[i].zhi] });
      if (mz === 'ji') natalJiZhis.push({ idx: i, zhi: P[i].zhi, label: PNAME[i] + '支' + ZHI[P[i].zhi] });
    }
    var g = gzIdx % 10, z = gzIdx % 12;
    var res = evalSingleExtra(C, activeGan, xijiMap, natalXiGans, natalJiGans, natalXiZhis, natalJiZhis, g, z, B.gzName(gzIdx), isShifted);
    var bN = res.breaks.length, rN = res.rescues.length;
    if (!bN && !rN) return { tone: 'flat', tag: '', tip: '' };
    var tone = bN && rN ? 'mix' : rN ? 'jiu' : 'po';
    var tag = tone === 'mix' ? '战' : tone === 'jiu' ? '救' : '破';
    var tip = res.rescues.concat(res.breaks).join('；');
    return { tone: tone, tag: tag, tip: tip };
  }

  var api = {
    SS_ORDER: SS_ORDER,
    ganOfShishen: ganOfShishen,
    stageTier: stageTier,
    stageNote: stageNote,
    taijiMeta: taijiMeta,
    taijiOptions: taijiOptions,
    xijiPresets: xijiPresets,
    scanNatalSignals: scanNatalSignals,
    recomputeCols: recomputeCols,
    evalTaijiVitality: evalTaijiVitality,
    evalPerspective: evalPerspective,
    evalTimelineBadge: evalTimelineBadge,
    hasAnyMark: hasAnyMark
  };

  if (isNode) module.exports = api;
  else root.BZ_TUIYAN = api;
})(this);
