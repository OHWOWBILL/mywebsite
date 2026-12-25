/* =========================================================
   七政「理法」：把一个月的引动说成词（QZ_LEXICON，纯计算，无 DOM）
   ---------------------------------------------------------
   哪颗星哪一天守、冲、生、克，由 qz-engine.js 算好拿来；这里只挑词、排先后、写来由。
   一条 = 四个字的词 + 释 + 来由 + 盘上该亮的星、宫、线。词分三层：
     力（force）    生克、行度、冲合、交限
     性（element）  五行与诸曜的性情
     处（topology） 落在哪一宫、哪一件事，宫与星两头合不合
   生克的词在 qz-xiang.js，与演理台同用。宫、星两头各算各的，不相抵。
   这里只给象，不断事：应事的套话、性格形容、替人拿主意的话一概不许出现（见「五」）。
   数只放在 note 里，页面上写进 title。
   浏览器挂 window.QZ_LEXICON；Node 下 require 即得同一对象。
   ========================================================= */
(function (root) {
  'use strict';
  var isNode = typeof module !== 'undefined' && module.exports;
  var QZ = isNode ? require('./qizheng.js') : (root && root.QZ) || null;
  var XI = isNode ? require('./qz-xiang.js') : (root && root.QZ_XIANG) || null;

  var ZHI = (QZ && QZ.ZHI) || '子丑寅卯辰巳午未申酉戌亥';
  var HOUSES = (QZ && QZ.HOUSES) || ['命宫', '财帛', '兄弟', '田宅', '男女', '奴仆', '夫妻', '疾厄', '迁移', '官禄', '福德', '相貌'];
  var LORD = (QZ && QZ.LORD) || ['tu', 'tu', 'mu', 'huo', 'jin', 'shui', 'ri', 'yue', 'shui', 'jin', 'huo', 'mu'];

  var STAR_FALLBACK = {
    ri:   { id: 'ri',   n: '太阳', s: '日', wx: '火', yu: false },
    yue:  { id: 'yue',  n: '太阴', s: '月', wx: '水', yu: false },
    shui: { id: 'shui', n: '水星', s: '水', wx: '水', yu: false },
    jin:  { id: 'jin',  n: '金星', s: '金', wx: '金', yu: false },
    huo:  { id: 'huo',  n: '火星', s: '火', wx: '火', yu: false },
    mu:   { id: 'mu',   n: '木星', s: '木', wx: '木', yu: false },
    tu:   { id: 'tu',   n: '土星', s: '土', wx: '土', yu: false },
    luo:  { id: 'luo',  n: '罗睺', s: '罗', wx: '火', yu: true },
    ji:   { id: 'ji',   n: '计都', s: '计', wx: '土', yu: true },
    qi:   { id: 'qi',   n: '紫气', s: '气', wx: '木', yu: true },
    bo:   { id: 'bo',   n: '月孛', s: '孛', wx: '水', yu: true }
  };
  var STAR_MAP = (QZ && QZ.STAR) || STAR_FALLBACK;
  var VALID_STARS = {};
  Object.keys(STAR_FALLBACK).forEach(function (k) { VALID_STARS[k] = true; });

  var WX_CODE = { '木': 'mu', '火': 'huo', '土': 'tu', '金': 'jin', '水': 'shui' };

  function mod(a, n) { return ((a % n) + n) % n; }
  function wrap180(x) { return mod(x + 180, 360) - 180; }

  function starInfo(id) {
    return (STAR_MAP && STAR_MAP[id]) || STAR_FALLBACK[id] || null;
  }

  function houseIndexByName(name) {
    var idx = HOUSES.indexOf(name);
    return idx >= 0 ? idx : 0;
  }

  function palaceAspectCode(zhiA, zhiB) {
    if (zhiA == null || zhiB == null) return null;
    var d = mod(zhiA - zhiB, 12);
    if (d === 0) return 'shou';
    if (d === 6) return 'chong';
    if (d === 4 || d === 8) return 'sanhe';
    return null;
  }

  function entry(layer) { return function (code, text, gist, tone) { return { code: code, text: text, gist: gist, layer: layer, tone: tone || 'muted' }; }; }
  function dict(layer, rows) { var mk = entry(layer), o = {}; rows.forEach(function (r) { o[r[0]] = mk(r[0], r[1], r[2], r[3]); }); return o; }

  /* ================ 一、力：行度、冲合、交限（生克的词见 qz-xiang.js） ================ */
  var FORCE_PRIMITIVES = dict('force', [
    ['multi_stack',  '几星齐到', '一下子都来、分不出先后', 'zi'],
    ['mixed_stack',  '有扶有克', '一边托着一边压着、看谁先到', 'zi'],
    ['bridge_break', '中无通关', '两头直接碰上、没有缓的余地', 'cinnabar'],
    ['still',        '留而不去', '守在一处、拖长、分量越积越重', 'cinnabar'],
    ['retro',        '逆行回头', '旧事重来、走过的再走一遍、往里收', 'cinnabar'],
    ['slow',         '行迟力久', '慢慢磨、时日拖长'],
    ['fast',         '行疾力短', '一晃就过、来不及细看', 'zi'],
    ['direct',       '顺行平过', '照常走、没有岔子'],
    ['combust',      '近日被焚', '光叫太阳盖住、有力使不出', 'cinnabar'],
    ['hidden',       '伏于日下', '看不见、在底下动'],
    ['morning',      '晨见东方', '刚露头、先走一步', 'gold'],
    ['evening',      '夕见西方', '天黑才亮、收尾的光', 'gold'],
    ['fill',         '填实引动', '本来搁着的、这个月动起来', 'zi'],
    ['opp',          '对宫冲照', '面对面、两头扯、摆到明处', 'cinnabar'],
    ['conj',         '同宫相守', '贴在一处、分不开', 'zi'],
    ['exact',        '同度相会', '紧挨着、力最足', 'zi'],
    ['sanhe',        '三合会照', '隔着也应、力小些'],
    ['dignity_lock', '归垣得地', '在自己家里、站得稳、不求人', 'gold'],
    ['limit_shift',  '交限换宫', '底子要换、旧的没完新的已来', 'zi'],
    ['limit_same',   '两限同宫', '十年的事这一年见', 'zi'],
    ['limit_axis',   '两限相冲', '十年往东、一年往西', 'zi']
  ]);

  /* ================ 二、性：五行照《洪范》，四余是五行之余 ================ */
  var ELEMENT_PRIMITIVES = dict('element', [
    ['wx:mu',    '木曰曲直', '弯着也长、往外伸、压下去又弹起来'],
    ['wx:huo',   '火曰炎上', '往上蹿、藏不住、来得急去得快'],
    ['wx:tu',    '土爰稼穑', '能收能养、慢、沉、定得住'],
    ['wx:jin',   '金曰从革', '改得了形、分得清、收得紧'],
    ['wx:shui',  '水曰润下', '往低处走、绕着过、见缝就渗'],
    ['star:ri',  '日照一方', '照到哪宫哪宫显、一月换一宫', 'gold'],
    ['star:yue', '月有盈亏', '涨落、换得快、借别人的光', 'gold'],
    ['yu:luo',   '火之余焰', '看不见的火、偏、来去没准', 'cinnabar'],
    ['yu:ji',    '土之余尘', '暗里绊脚、蒙着一层、说不清', 'cinnabar'],
    ['yu:qi',    '木之余气', '缓、宽、闲着长', 'gold'],
    ['yu:bo',    '水之余波', '底下搅动、暗流、带着浑', 'zi']
  ]);

  /* ================ 三、处：十二宫、六亲、宫主落处、宫星两头 ================ */
  var TOPOLOGY_PRIMITIVES = dict('topology', [
    ['house:0',  '自家根本', '身子、心性、立不立得住'],
    ['house:1',  '钱粮进出', '进账、出账、手头松紧'],
    ['house:2',  '同辈往来', '兄弟、同行、合伙、分与争'],
    ['house:3',  '家宅根基', '房子、祖业、存下来的、后方'],
    ['house:4',  '儿女作品', '孩子、做出来的东西、往后的事'],
    ['house:5',  '手下杂务', '底下人、日常琐事、跑腿'],
    ['house:6',  '两人相对', '对面那个人、约定、合不合得来'],
    ['house:7',  '身体里头', '病根、暗处、熬着的地方'],
    ['house:8',  '出门在外', '路上、换地方、外头的事'],
    ['house:9',  '职事名分', '上头的规矩、担子、名声'],
    ['house:10', '心境受用', '想不想得开、享用、祖上的荫'],
    ['house:11', '脸面样子', '别人看见的、皮相、体面'],
    ['overlay:shen', '身宫在此', '身子先知道、切身', 'zi'],
    ['liuqin:parents',  '父母长辈', '荫庇、靠山、传下来的'],
    ['liuqin:siblings', '同辈往来', '兄弟、同行、合伙、分与争'],
    ['liuqin:spouse',   '两人相对', '对面那个人、约定、合不合得来'],
    ['liuqin:children', '儿女作品', '孩子、做出来的东西、往后的事'],
    ['yt:local',          '主守本宫', '事起事落都在这一宫', 'zi'],
    ['track:dual_sync',   '宫星同向', '两头说的是一件事', 'gold'],
    ['track:dual_split',  '宫星不一', '一头扶一头克、各算各的', 'zi'],
    ['track:single_bias', '只动一边', '另一头没应、先别说死'],
    ['topic:qi_star:m',  '妻星所在', '妻从哪一宫看过来', 'zi'],
    ['topic:qi_star:f',  '夫星所在', '夫从哪一宫看过来', 'zi'],
    ['topic:cai_sync',   '财田同动', '进出和家底一起动', 'gold'],
    ['topic:cai_split',  '财田相左', '进出和家底走两个方向', 'zi'],
    ['topic:zi_star',    '子息之星', '孩子、作品从哪一宫看过来', 'zi'],
    ['topic:lu_star',    '官禄之星', '名分、俸禄从哪一宫看过来', 'gold']
  ]);
  /* 给提问、复制用的一句：词，后面跟释 */

  /* ================ 四、查词 ================ */
  function elementKeyForStar(starId, starWx) {
    if (starId === 'ri') return 'star:ri';
    if (starId === 'yue') return 'star:yue';
    if (starId === 'luo') return 'yu:luo';
    if (starId === 'ji') return 'yu:ji';
    if (starId === 'qi') return 'yu:qi';
    if (starId === 'bo') return 'yu:bo';
    var info = starInfo(starId);
    var wx = starWx || (info && info.wx);
    var code = WX_CODE[wx];
    return code ? ('wx:' + code) : null;
  }

  function elementPrimitiveForStar(starId, starWx) {
    var key = elementKeyForStar(starId, starWx);
    return key ? ELEMENT_PRIMITIVES[key] : null;
  }

  function topologyForHouse(houseNameOrK) {
    var k = typeof houseNameOrK === 'number' ? houseNameOrK : houseIndexByName(houseNameOrK);
    return TOPOLOGY_PRIMITIVES['house:' + k] || TOPOLOGY_PRIMITIVES['house:0'];
  }

  /* ================ 五、自检：不许出现的词，古典专名除外 ================ */
  var EXEMPT_PROPER_NOUNS = [
    '天乙贵人', '玉堂贵人', '红鸾', '天喜', '禄勋', '科名星', '岁驾'
  ];

  var PRIMITIVE_FORBIDDEN = [
    // 断语、吉凶套话
    '贵人相助', '贵人', '小人', '破财消灾', '破财', '发财', '横财', '大吉', '大凶',
    '逢凶化吉', '桃花', '隐秘桃花', '烂桃花', '正缘', '红鸾', '血光', '官非', '牢狱',
    '灾祸', '劫难', '转运', '逆袭', '命中注定', '克夫', '克妻', '旺夫', '发迹',
    // 应事的剧情
    '打破僵局', '扭转局势', '沟通化解危机', '化解危机', '契约拉锯', '感情波折', '情感纠葛',
    '职场晋升', '事业突破', '升职加薪', '跳槽', '分手', '复合', '出轨', '第三者', '结婚',
    '离婚', '生子', '买房', '破产', '裁员', '吵架', '冷战', '和好', '拉锯', '破局',
    '外援', '忙而有援', '死扛',
    // 情绪标签
    '情绪崩溃', '焦虑', '抑郁', '内耗', '安全感', '成就感', '幸福感', '自我怀疑',
    '情绪波动', '心理压力', '心境安宁', '疗愈', '委屈', '孤独', '烦躁', '执念',
    '敏感多疑', '玻璃心',
    // 性格形容
    '温柔', '暴躁', '聪明', '愚笨', '固执', '多情', '花心', '专一', '善良', '狠毒',
    '慷慨', '吝啬', '内向', '外向', '强势', '懦弱', '傲慢', '自私', '热情', '冷漠',
    '圆滑', '严谨', '冲动'
  ];

  var FORBIDDEN_RE = /(必然|一定会|注定|迎来转机|迎来突破|小心防范|切忌|建议你)/;
  var PUNCT_RE = /[，。！？；：]/;
  var VALID_LAYERS = { force: true, element: true, topology: true };
  var VALID_TONES = { gold: true, cinnabar: true, zi: true, muted: true };

  function auditPrimitiveText(text, opts) {
    var o = opts || {};
    if (o.isGujiQuote) return { ok: true, hits: [] };
    if (text == null || text === '') return { ok: true, hits: [] };
    var raw = String(text);
    var cleaned = raw;

    var exemptList = Array.isArray(o.exemptProperNouns) ? o.exemptProperNouns : EXEMPT_PROPER_NOUNS;
    var sortedExempt = exemptList.slice().sort(function (a, b) { return b.length - a.length; });
    for (var i = 0; i < sortedExempt.length; i++) {
      var term = sortedExempt[i];
      if (term) cleaned = cleaned.split(term).join('');
    }

    var hits = [];
    for (var j = 0; j < PRIMITIVE_FORBIDDEN.length; j++) {
      var bad = PRIMITIVE_FORBIDDEN[j];
      if (cleaned.indexOf(bad) >= 0) hits.push(bad);
    }
    var mRe = cleaned.match(FORBIDDEN_RE);
    if (mRe) hits.push('RE:' + mRe[0]);

    if (o.isChipText) {
      var mPunct = raw.match(PUNCT_RE);
      if (mPunct) hits.push('PUNCT:' + mPunct[0]);
      if (raw.length < 2 || raw.length > 8) hits.push('LEN:' + raw.length);
    }

    return { ok: hits.length === 0, hits: hits };
  }

  function auditChip(chip) {
    var issues = [];
    if (!chip || typeof chip !== 'object') return { ok: false, issues: ['chip is not object'] };
    if (typeof chip.id !== 'string' || !chip.id) issues.push('missing id');
    var tAudit = auditPrimitiveText(chip.text, { isChipText: true });
    if (!tAudit.ok) issues.push('text:' + tAudit.hits.join(','));
    if (!VALID_LAYERS[chip.layer]) issues.push('invalid layer:' + chip.layer);
    if (chip.tier !== 1 && chip.tier !== 2 && chip.tier !== 3) issues.push('invalid tier:' + chip.tier);
    if (!VALID_TONES[chip.tone]) issues.push('invalid tone:' + chip.tone);
    if (typeof chip.gist !== 'string' || !chip.gist) issues.push('missing gist');
    if (typeof chip.trace !== 'string' || !/。$/.test(chip.trace) || !/[日月]|太阳|太阴|[木火土金水]星|罗睺|计都|紫气|月孛|宫/.test(chip.trace)) {
      issues.push('trace must be a sentence that names a star or a palace');
    }
    ['gist', 'trace', 'ying'].forEach(function (k) {
      var au = auditPrimitiveText(chip[k]);
      if (!au.ok) issues.push(k + ':' + au.hits.join(','));
      if (/\d\.\d|undefined|NaN|null/.test(chip[k] || '')) issues.push(k + ' has a raw number or a gap');
    });
    if (!Array.isArray(chip.highlightStars)) {
      issues.push('highlightStars not array');
    } else {
      chip.highlightStars.forEach(function (s) {
        var stripped = String(s).replace(/^(natal|transit):/, '');
        if (!/^(natal|transit):/.test(String(s)) || !VALID_STARS[stripped]) {
          issues.push('invalid highlightStar:' + s);
        }
      });
    }
    if (!Array.isArray(chip.highlightPalaces)) {
      issues.push('highlightPalaces not array');
    } else {
      chip.highlightPalaces.forEach(function (p) {
        if (typeof p !== 'number' || !isFinite(p) || Math.floor(p) !== p || p < 0 || p > 11) {
          issues.push('invalid highlightPalace:' + p);
        }
      });
    }
    if (!Array.isArray(chip.highlightArcKeys)) issues.push('highlightArcKeys not array');
    return { ok: issues.length === 0, issues: issues };
  }

  function auditAllLexicon() {
    var issues = [], total = 0;
    function one(name, text, gist) {
      total++;
      var x = auditPrimitiveText(text, { isChipText: true }), y = auditPrimitiveText(gist);
      if (!x.ok) issues.push(name + '.text => ' + x.hits.join(','));
      if (!gist || !y.ok) issues.push(name + '.gist => ' + (gist ? y.hits.join(',') : 'missing'));
    }
    [FORCE_PRIMITIVES, ELEMENT_PRIMITIVES, TOPOLOGY_PRIMITIVES].forEach(function (d) { Object.keys(d).forEach(function (k) { one(k, d[k].text, d[k].gist); }); });
    Object.keys(XI.W).forEach(function (r) { Object.keys(XI.W[r]).forEach(function (k) { one(r + ':' + k, XI.W[r][k][0], XI.W[r][k][1]); }); });
    return { ok: issues.length === 0, total: total, issues: issues };
  }

  /* ================ 六、把引擎给的一个月理成一份 ================ */
  var LOW_SIGNAL_NOTE = '这个月没有星来碰，照命里的底子看。';

  function cleanStars(arr) {
    var out = [], seen = {};
    (arr || []).forEach(function (item) {
      if (!item || typeof item !== 'string') return;
      var m = item.match(/^(natal|transit):([a-z]+)$/);
      if (!m || !VALID_STARS[m[2]]) return;
      if (!seen[item]) { seen[item] = true; out.push(item); }
    });
    return out;
  }

  function cleanPalaces(arr) {
    var out = [], seen = {};
    (arr || []).forEach(function (z) {
      if (typeof z !== 'number' || !isFinite(z)) return;
      var zi = mod(Math.round(z), 12);
      if (!seen[zi]) { seen[zi] = true; out.push(zi); }
    });
    return out;
  }

  function cleanArcs(arr) {
    var out = [], seen = {};
    (arr || []).forEach(function (a) {
      if (!a || typeof a !== 'string') return;
      if (!seen[a]) { seen[a] = true; out.push(a); }
    });
    return out;
  }

  function pickMonthFromTrack(track, month) {
    if (!track) return null;
    if (track.monthObj) return track.monthObj;
    if (track.currentMonth) return track.currentMonth;
    if (Array.isArray(track.months) && track.months.length) {
      if (month >= 1 && month <= 12) {
        var found = null;
        for (var i = 0; i < track.months.length; i++) {
          if (track.months[i] && track.months[i].month === month) { found = track.months[i]; break; }
        }
        return found || track.months[month - 1] || null;
      }
      return track.months[0];
    }
    if (typeof track.activityScore === 'number' || Array.isArray(track.events)) return track;
    return null;
  }

  function resolveTopicDefaultPalaceK(topicKey, relativeKey) {
    if (topicKey === 'qi' || topicKey === 'spouse') return 6;
    if (topicKey === 'cai') return 1;
    if (topicKey === 'zi' || topicKey === 'children') return 4;
    if (topicKey === 'lu') return 9;
    if (topicKey === 'parents') return 3;
    if (topicKey === 'siblings') return 2;
    if (topicKey === 'liuqin') {
      if (relativeKey === 'parents') return 3;
      if (relativeKey === 'siblings') return 2;
      if (relativeKey === 'spouse') return 6;
      if (relativeKey === 'children') return 4;
      return 0;
    }
    return null;
  }

  function resolveStarRoleLabel(topicKey, relativeKey, starId, male, isDay) {
    var st = starInfo(starId);
    var sn = st ? st.n : (starId || '');
    var eff = topicKey === 'liuqin' ? (relativeKey || 'parents') : topicKey;
    if (eff === 'qi' || eff === 'spouse') return (male ? '妻星' : '夫星') + sn;
    if (eff === 'cai') return (starId === 'tu' ? '田宅星' : '财星') + sn;
    if (eff === 'zi' || eff === 'children') return '子息星' + sn;
    if (eff === 'lu') return '禄星' + sn;
    if (eff === 'parents') return (starId === 'ri' ? '父星' : starId === 'yue' ? '母星' : '恩星') + sn;
    if (eff === 'siblings') return '兄弟星' + sn;
    return (isDay === false ? '夜曜' : '昼曜') + sn;
  }

  function resolvePalaceRoleLabel(chart, yongZhi, lordId, topicKey, relativeKey) {
    var st = starInfo(lordId);
    var sn = st ? st.n : (lordId || '');
    var g = chart && chart.gongs && yongZhi != null ? chart.gongs[yongZhi] : null;
    var hName = g ? g.house : '';
    var eff = topicKey === 'liuqin' ? (relativeKey || 'parents') : topicKey;
    if (eff === 'qi' || eff === 'spouse') return '夫妻宫主' + sn;
    if (eff === 'cai') return (hName === '田宅' ? '田宅宫主' : '财帛宫主') + sn;
    if (eff === 'zi' || eff === 'children') return '男女宫主' + sn;
    if (eff === 'lu') return '官禄宫主' + sn;
    if (eff === 'parents') return (hName === '命宫' ? '命主' : hName ? hName + '宫主' : '宫主') + sn;
    if (eff === 'siblings') return '兄弟宫主' + sn;
    return (hName === '命宫' ? '命主' : hName ? hName + '宫主' : '宫主') + sn;
  }

  function trackDirection(m) {
    if (!m) return 'quiet';
    var act = m.activityScore || 0;
    if (act < 1.5 && !(m.tongguan && m.tongguan.active)) return 'quiet';
    if (m.quality === 'hard_press') return 'press';
    if (m.quality === 'supported' || m.quality === 'tongguan') return 'support';
    var p = m.pressureScore || 0;
    var s = m.supportScore || 0;
    if (p > s + 0.5) return 'press';
    if (s > p + 0.5) return 'support';
    return 'mixed';
  }

  function inferResonance(palaceMonth, starMonth, explicitResonance) {
    if (explicitResonance) return explicitResonance;
    if (!starMonth) return null;
    var pAct = (palaceMonth && palaceMonth.activityScore) || 0;
    var sAct = (starMonth && starMonth.activityScore) || 0;
    var pActive = pAct >= 1.5 || !!(palaceMonth && palaceMonth.tongguan && palaceMonth.tongguan.active);
    var sActive = sAct >= 1.5 || !!(starMonth && starMonth.tongguan && starMonth.tongguan.active);
    if (pActive && sActive) {
      var pDir = trackDirection(palaceMonth);
      var sDir = trackDirection(starMonth);
      if ((pDir === 'press' && sDir === 'support') || (pDir === 'support' && sDir === 'press')) {
        return 'dual_split';
      }
      return 'dual_sync';
    }
    if (pActive && !sActive) return 'palace_only';
    if (!pActive && sActive) return 'star_only';
    return 'quiet';
  }

  function extractOrb(evt, targetStar) {
    if (!evt) return null;
    if (typeof evt.orb === 'number' && isFinite(evt.orb)) return evt.orb;
    if (!evt.hitLord) return null;
    if (typeof evt.lon === 'number' && targetStar && typeof targetStar.lon === 'number') {
      var d0 = Math.abs(wrap180(evt.lon - targetStar.lon));
      var d180 = Math.abs(d0 - 180);
      var orb = Math.min(d0, d180);
      return orb <= 15 ? orb : null;
    }
    return null;
  }

  function extractSunElongation(evt, trackMonth) {
    if (!evt || !evt.starId || evt.starId === 'ri' || evt.starId === 'yue') return null;
    var info = starInfo(evt.starId);
    if (!info || info.yu) return null;
    if (typeof evt.sunElong === 'number') return evt.sunElong;
    if (typeof evt.lon === 'number' && trackMonth && typeof trackMonth.sunLon === 'number') {
      return Math.abs(wrap180(evt.lon - trackMonth.sunLon));
    }
    return null;
  }

  function synthSingleMonthFromYearData(yearData) {
    if (!yearData) return null;
    var act = typeof yearData.score === 'number' ? yearData.score : 0;
    var hasTG = !!yearData.hasTongguan;
    var pol = yearData.polarity || 'mixed';
    var sup = yearData.hasEnRescue ? Math.max(1.8, act * 0.45) : (pol === 'support' ? Math.max(1.8, act * 0.6) : 0.6);
    var prs = pol === 'tension' ? Math.max(2.0, act * 0.55) : (pol === 'support' ? 0.4 : act * 0.35);
    return {
      month: 0,
      name: '全年',
      jieqi: '',
      activityScore: Math.round(act * 10) / 10,
      supportScore: Math.round(sup * 10) / 10,
      pressureScore: Math.round(prs * 10) / 10,
      tongguan: hasTG ? { active: true, chain: '五行通关', nanName: '难星', enName: '恩星' } : null,
      quality: hasTG ? 'tongguan' : (pol === 'tension' ? 'hard_press' : pol === 'support' ? 'supported' : (act >= 2.2 ? 'mixed' : 'calm')),
      events: [],
      hasOpp: false,
      hasRetroOrStill: false,
      hasFastTrigger: false
    };
  }

  function normalizeContext(ctx) {
    ctx = ctx || {};
    var chart = ctx.chart || null;
    var yd = ctx.yearData || null;
    var isDay = typeof ctx.isDay === 'boolean' ? ctx.isDay : (chart ? !!chart.day : true);
    var male = typeof ctx.male === 'boolean' ? ctx.male : true;
    var topicKey = ctx.topicKey || (yd ? 'overview' : 'overview');
    var relativeKey = ctx.relativeKey || null;
    var month = ctx.month != null ? ctx.month : (ctx.monthPair && ctx.monthPair.month != null ? ctx.monthPair.month : (ctx.monthObj && ctx.monthObj.month != null ? ctx.monthObj.month : 0));

    var palaceTrack = ctx.palaceTrack || null;
    var starTrack = ctx.starTrack || null;
    var monthPair = ctx.monthPair || null;

    var palaceMonth = (monthPair && monthPair.palace) || pickMonthFromTrack(palaceTrack, month) || ctx.monthObj || (yd ? synthSingleMonthFromYearData(yd) : null);
    var starMonth = (monthPair && monthPair.star) || pickMonthFromTrack(starTrack, month) || null;
    var hasDualTrack = !!(starMonth || starTrack || (monthPair && monthPair.star) || ctx.resonance);

    // Resolve yongZhi (focus palace zhi)
    var yongZhi = ctx.yongZhi;
    if (yongZhi == null && palaceTrack && palaceTrack.yongZhi != null) yongZhi = palaceTrack.yongZhi;
    if (yongZhi == null && palaceTrack && palaceTrack.palaceZhi != null) yongZhi = palaceTrack.palaceZhi;
    if (yongZhi == null && palaceTrack && palaceTrack.zhi != null) yongZhi = palaceTrack.zhi;
    if (yongZhi == null && yd && (yd.focusPalace || yd.xiaoxian)) yongZhi = (yd.focusPalace || yd.xiaoxian).zhi;
    if (yongZhi == null && chart && chart.houses) {
      var defK = resolveTopicDefaultPalaceK(topicKey, relativeKey);
      if (defK != null && chart.houses[defK]) yongZhi = chart.houses[defK].zhi;
      else if (chart.ming) yongZhi = chart.ming.zhi;
    }
    if (yongZhi != null) yongZhi = mod(Math.round(yongZhi), 12);

    // Resolve palace track target star (lord)
    var palaceTargetId = (palaceMonth && palaceMonth.targetStarId) ||
      (palaceTrack && (palaceTrack.targetStarId || palaceTrack.lordId || (palaceTrack.lord && palaceTrack.lord.id))) ||
      (yd && yd.limitLord && yd.limitLord.id) ||
      (chart && yongZhi != null && chart.gongs[yongZhi] ? chart.gongs[yongZhi].lord : null) ||
      (yongZhi != null ? LORD[yongZhi] : 'tu');
    var palaceTargetStar = (chart && chart.byId && chart.byId[palaceTargetId]) || starInfo(palaceTargetId);

    // Resolve tiZhi (actual load/body palace zhi)
    var tiZhi = ctx.tiZhi;
    if (tiZhi == null && palaceTrack && palaceTrack.tiZhi != null) tiZhi = palaceTrack.tiZhi;
    if (tiZhi == null && palaceMonth && palaceMonth.pressureScore >= 1.2 && palaceMonth.hitZhi != null) tiZhi = palaceMonth.hitZhi;
    if (tiZhi == null && palaceTargetStar && palaceTargetStar.zhi != null) tiZhi = palaceTargetStar.zhi;
    if (tiZhi == null) tiZhi = yongZhi;
    if (tiZhi != null) tiZhi = mod(Math.round(tiZhi), 12);

    // Resolve star track target star (natural significator)
    var starTargetId = (starMonth && starMonth.targetStarId) ||
      (starTrack && (starTrack.targetStarId || starTrack.primaryStarId || (Array.isArray(starTrack.starIds) && starTrack.starIds[0]) || (Array.isArray(starTrack.stars) && starTrack.stars[0] && (starTrack.stars[0].id || starTrack.stars[0])))) ||
      null;
    if (!starTargetId && hasDualTrack) {
      var eff = topicKey === 'liuqin' ? (relativeKey || 'parents') : topicKey;
      if (eff === 'qi' || eff === 'spouse') starTargetId = male ? 'yue' : 'ri';
      else if (eff === 'cai') starTargetId = 'jin';
      else if (eff === 'zi' || eff === 'children') starTargetId = 'shui';
      else if (eff === 'lu') starTargetId = isDay ? 'ri' : 'mu';
      else if (eff === 'parents') starTargetId = isDay ? 'ri' : 'yue';
      else if (eff === 'siblings') starTargetId = 'shui';
    }
    var starTargetStar = starTargetId ? ((chart && chart.byId && chart.byId[starTargetId]) || starInfo(starTargetId)) : null;

    var daxian = ctx.daxian || (yd && yd.daxian) || null;
    var xiaoxian = ctx.xiaoxian || (yd && yd.xiaoxian) || null;
    var resonance = inferResonance(palaceMonth, starMonth, ctx.resonance || (monthPair && monthPair.resonance) || null);
    var dayNightFactor = (starMonth && typeof starMonth.dayNightFactor === 'number')
      ? starMonth.dayNightFactor
      : (starTrack && typeof starTrack.dayNightFactor === 'number' ? starTrack.dayNightFactor : null);

    return {
      chart: chart,
      year: ctx.year || (yd && yd.year) || null,
      month: month,
      topicKey: topicKey,
      relativeKey: relativeKey,
      isDay: isDay,
      male: male,
      hasDualTrack: hasDualTrack,
      palaceTrack: palaceTrack,
      starTrack: starTrack,
      palaceMonth: palaceMonth,
      starMonth: starMonth,
      palaceTargetId: palaceTargetId,
      palaceTargetStar: palaceTargetStar,
      palaceLabel: resolvePalaceRoleLabel(chart, yongZhi, palaceTargetId, topicKey, relativeKey),
      starTargetId: starTargetId,
      starTargetStar: starTargetStar,
      starLabel: starTargetId ? resolveStarRoleLabel(topicKey, relativeKey, starTargetId, male, isDay) : '',
      yongZhi: yongZhi,
      tiZhi: tiZhi,
      daxian: daxian,
      xiaoxian: xiaoxian,
      resonance: resonance,
      dayNightFactor: dayNightFactor,
      natalShensha: ctx.natalShensha || null,
      annualShensha: ctx.annualShensha || null,
      subPalace: (monthPair && monthPair.subPalace) || null
    };
  }

  /* ================ 七、挑词 ================ */
  var pal = function (h) { return h === '命宫' ? h : h + '宫'; };
  /* 「夫妻宫（丑）」 */
  function gongLabel(chart, zhi) {
    if (zhi == null || zhi < 0 || zhi > 11) return '';
    var g = chart && chart.gongs && chart.gongs[zhi];
    return g ? pal(g.house) + '（' + ZHI[zhi] + '）' : ZHI[zhi] + '宫';
  }
  var still = function (e) { return !!(e.isStill || e.still); }, back = function (e) { return !!(e.isRetro || e.retro); };
  function cn(id) { var s = starInfo(id); return s ? (id === 'ri' ? '太阳' : id === 'yue' ? '太阴' : '流年' + s.n) : ''; }
  /* 「流年土星倒行到酉宫」 */
  function came(e, zhi, name) {
    var z = e.zhi != null ? e.zhi : zhi;
    return name(e.starId) + (still(e) ? '停在' : back(e) ? '倒行到' : '走到') + ZHI[z] + '宫';
  }
  /* 星碰宫主、星入那一宫，两样说法 */
  function met(N, e, track, label, targetZhi) {
    if (e.hitLord) return (e.isOpp ? '正对' : '挨着') + label;
    if (track === 'palace') { var g = gongLabel(N.chart, N.yongZhi != null ? N.yongZhi : e.zhi); return e.isOpp ? '对着' + g : '就是' + g.replace(/（.*/, ''); }
    return e.isOpp ? '对着' + label + '所在的' + ZHI[targetZhi] + '宫' : label + '就在这一宫';
  }
  function kindOf(e) { return e.cat === 'en' ? 'en' : e.cat === 'nan' ? 'nan' : 'dong'; }
  function num(v) { return (Math.round(v * 10) / 10).toFixed(1); }

  /* 一头（宫主，或主事的星）这个月碰上的事 */
  function buildTrack(N, trackKey, M, targetId, target, label, secondary, add) {
    if (!M || !target) return;
    var events = Array.isArray(M.events) ? M.events : [];
    var act = M.activityScore || 0, sup = M.supportScore || 0, prs = M.pressureScore || 0;
    var tg = M.tongguan && M.tongguan.active ? M.tongguan : null;
    var targetZhi = target.zhi != null ? target.zhi : N.tiZhi, off = secondary ? 0.35 : 0;
    var house = trackKey === 'palace' ? houseName(N.chart, N.yongZhi) : starHouse(N, targetId, targetZhi);
    function put(c) { c.track = trackKey; add(c); }
    function cnT(id) { return id === targetId && (id === 'ri' || id === 'yue') ? '流年' + starInfo(id).n : cn(id); }   // 来的和受碰的是同一颗，分得出两头
    function find(cat, name) {
      var i, st;
      for (i = 0; i < events.length; i++) { st = starInfo(events[i].starId); if (name && st && st.n === name) return events[i]; }
      for (i = 0; i < events.length; i++) if (events[i].cat === cat) return events[i];
      return null;
    }

    // 1. 通关：克的那颗和生的那颗同月到，生的在当中接着
    if (tg) {
      var nanE = find('nan', tg.nanName), enE = find('en', tg.enName);
      var nanId = (nanE && nanE.starId) || tg.nanId || null, enId = (enE && enE.starId) || tg.enId || null;
      var nanAsp = nanE && nanE.isOpp ? 'opp' : 'conj', enAsp = enE && enE.isOpp ? 'opp' : 'conj';
      var arcs = [], stars = ['natal:' + targetId], g = XI.guan(tg.chain);
      if (nanId && enId && targetId) arcs.push('tg:' + nanId + '->' + enId + '->' + targetId);
      if (nanId && targetId) arcs.push('tr:' + nanId + '->' + targetId + ':' + nanAsp);
      if (enId && targetId) arcs.push('tr:' + enId + '->' + targetId + ':' + enAsp);
      if (nanId) stars.unshift('transit:' + nanId);
      if (enId) stars.splice(1, 0, 'transit:' + enId);
      if (g) put({
        id: 'force:tongguan:' + trackKey + ':' + (nanId || 'n') + '_' + (enId || 'e') + '_' + targetId,
        text: g.text, gist: g.gist, main: true, kind: 'en', layer: 'force', salience: 9.5 - off, tone: 'gold',
        trace: label + '遇' + (cnT(nanId) || tg.nanName) + '来克，' + (cnT(enId) || tg.enName) + '在当中接着：' + g.say + '，克就缓了一层。',
        ying: house ? '应在' + house + '：忙，可是有人接着。' : '',
        note: '克 ' + num(typeof M.rawNan === 'number' ? M.rawNan : prs) + ' 减到 ' + num(prs) + (typeof M.rawEn === 'number' ? '，扶 ' + num(M.rawEn) : ''),
        highlightStars: stars, highlightPalaces: [targetZhi], highlightArcKeys: arcs
      });
      var enP = enId && elementPrimitiveForStar(enId);
      if (enP) put({
        id: 'element:' + enP.code + ':' + trackKey + ':tg_med',
        text: enP.text, gist: enP.gist, layer: 'element', salience: 6.8 - off, tone: 'gold',
        trace: '当中接着的是' + cnT(enId) + '，' + nature(enId) + '。',
        highlightStars: ['transit:' + enId, 'natal:' + targetId], highlightPalaces: [targetZhi],
        highlightArcKeys: nanId ? ['tg:' + nanId + '->' + enId + '->' + targetId] : ['tr:' + enId + '->' + targetId + ':' + enAsp]
      });
    }

    // 2. 几颗星同月到
    var ids = [];
    events.forEach(function (e) { if (e.starId && starInfo(e.starId) && ids.indexOf(e.starId) < 0) ids.push(e.starId); });
    if (events.length >= 2 && ids.length >= 2 && act >= 3.6) {
      var mixed = !tg && sup >= 1.2 && prs >= 1.2, p = FORCE_PRIMITIVES[mixed ? 'mixed_stack' : 'multi_stack'];
      put({
        id: 'force:multi_stack:' + trackKey,
        text: p.text, gist: p.gist, layer: 'force', salience: (act >= 5.5 ? 8.1 : 7.5) - off, tone: 'zi',
        trace: '这个月来碰' + label + '的有' + ids.map(cnT).join('、') + '。', note: '动静 ' + num(act),
        highlightStars: ['natal:' + targetId].concat(ids.slice(0, 3).map(function (id) { return 'transit:' + id; })),
        highlightPalaces: [targetZhi],
        highlightArcKeys: events.slice(0, 3).map(function (e) {
          return e.hitLord ? 'tr:' + e.starId + '->' + targetId + ':' + (e.isOpp ? 'opp' : 'conj')
            : 'tr:' + e.starId + '->gong:' + (e.zhi != null ? e.zhi : targetZhi) + ':' + (e.isOpp ? 'chong' : 'shou');
        })
      });
    }

    // 3. 逐颗说
    var said = {};
    events.slice(0, 3).forEach(function (e, idx) {
      var st = starInfo(e.starId); if (!st) return;
      var wx = e.starWx || st.wx, role = XI.role(target.wx, wx), k = kindOf(e), opp = !!e.isOpp;
      var orb = extractOrb(e, target), zhi = e.zhi != null ? e.zhi : targetZhi, w = typeof e.w === 'number' ? e.w : 1.5;
      var note = '动静 ' + num(w) + (orb != null ? '，相距 ' + num(orb) + '°' : '');
      var arc = e.hitLord ? 'tr:' + st.id + '->' + targetId + ':' + (opp ? 'opp' : 'conj')
        : 'tr:' + st.id + '->gong:' + (N.yongZhi != null ? N.yongZhi : zhi) + ':' + (opp ? 'chong' : 'shou');
      var two = ['transit:' + st.id, 'natal:' + targetId], tone = k === 'nan' ? 'cinnabar' : k === 'en' ? 'gold' : 'zi';
      var who = came(e, targetZhi, cnT), hit = who + '，' + met(N, e, trackKey, label, targetZhi) + '。';
      function state(code, sal, extra) {
        var P = FORCE_PRIMITIVES[code];
        put(Object.assign({ id: 'force:' + code + ':' + trackKey + ':' + st.id, text: P.text, gist: P.gist, layer: 'force', salience: sal, tone: tone, note: note, highlightStars: two, highlightPalaces: [zhi], highlightArcKeys: [arc] }, extra));
      }

      // 3a. 生克的词。引擎只算它「动」、五行却生得着克得着的（多半是太阳照进来），不硬说生克，照填实说
      if (idx <= 1 && !said[st.id]) {
        said[st.id] = true;
        var plain = k === 'dong' && (role === 'en' || role === 'nan');
        var x = plain ? FORCE_PRIMITIVES.fill : XI.word(target.wx, wx);
        var base = k === 'nan' ? 4.5 : k === 'en' ? 4.4 : role === 'bi' ? 4.0 : 3.8, cap = k === 'nan' ? 9.2 : k === 'en' ? 9.0 : role === 'bi' ? 8.0 : 7.2;
        var sal = Math.min(cap, base + w) - (tg && k !== 'dong' ? 2.2 : 0) - idx * 0.6;
        put({
          id: 'force:' + (plain ? 'fill' : x.rel) + ':' + trackKey + ':' + st.id,
          text: x.text, gist: x.gist, main: !(tg && k !== 'dong'), kind: k, layer: 'force', salience: sal - off, tone: tone,
          trace: hit + (plain ? '填实这一宫，只是动。' : k === 'nan' && role !== 'nan' ? '火性烈，进宫先按克看。' : x.say + '。'),
          ying: house ? XI.yingzai(house, k, wx) : '', note: note,
          highlightStars: two, highlightPalaces: opp ? [zhi, targetZhi] : [targetZhi], highlightArcKeys: [arc]
        });
      }

      // 3b. 留、逆
      if (still(e)) state('still', 7.8 - off - idx * 0.4, { trace: cnT(st.id) + '这个月停在' + gongLabel(N.chart, zhi) + '，不往前走。' });
      if (back(e)) state('retro', 7.1 - off - idx * 0.4, { trace: cnT(st.id) + '这个月倒着走，退回走过的度数。', tone: k === 'nan' ? 'cinnabar' : 'zi', highlightStars: ['transit:' + st.id] });

      // 3c. 离太阳远近
      var elong = extractSunElongation(e, M), sun = ['transit:' + st.id, 'transit:ri'];
      if (e.combust || (elong != null && elong <= 8.5)) state('combust', 6.9 - off, { trace: cnT(st.id) + '挨着太阳走，光叫太阳盖住了。', tone: 'cinnabar', highlightStars: sun, note: elong != null ? '离太阳 ' + num(elong) + '°' : note });
      else if (e.hidden) state('hidden', 6.2 - off, { trace: cnT(st.id) + '贴着太阳，夜里看不见。', tone: 'muted', highlightStars: sun });
      else if (e.visibility === 'morning' || e.visibility === 'evening') state(e.visibility, 5.4 - off, { trace: cnT(st.id) + '离开了太阳，' + (e.visibility === 'morning' ? '天亮前在东边看得见。' : '日落后在西边看得见。'), tone: 'gold' });

      // 3d. 冲、同宫、快星填实
      if (opp && idx <= 1) state('opp', (w >= 2.2 ? 6.6 : 5.7) - off - idx * 0.4, { trace: cnT(st.id) + '在' + gongLabel(N.chart, zhi) + '，' + label + '在' + gongLabel(N.chart, targetZhi) + '，两头对着。', tone: k === 'en' ? 'zi' : 'cinnabar', highlightPalaces: [zhi, targetZhi] });
      else if (!opp && e.hitLord && (orb == null || orb <= 5.5) && idx === 0 && !tg) state(orb != null && orb <= 5.0 ? 'exact' : 'conj', 5.9 - off, { trace: cnT(st.id) + '和' + label + '同在' + gongLabel(N.chart, targetZhi) + (orb != null && orb <= 5.0 ? '，度数也挨着。' : '。'), highlightPalaces: [targetZhi] });
      if (e.isFast && !still(e) && !back(e) && (st.id === 'ri' || st.id === 'huo' || st.id === 'jin') && idx <= 1) state('fill', (e.hitLord ? 5.8 : 6.3) - off - idx * 0.3, { trace: hit + '它走得快，一到就把放着的事引出来。' });
      if (e.speedState === 'slow' || e.speedState === 'fast') state(e.speedState, 4.9 - off, { trace: cnT(st.id) + (e.speedState === 'slow' ? '这个月走得慢。' : '这个月走得快。'), tone: FORCE_PRIMITIVES[e.speedState].tone });

      // 3e. 来的那颗星，性情如何
      var ep = idx <= 1 && elementPrimitiveForStar(st.id, wx);
      if (ep) {
        var es = (idx === 0 ? 6.7 : 5.9) + Math.min(0.8, w * 0.15) - off;
        if ((N.isDay && st.id === 'ri') || (!N.isDay && st.id === 'yue')) es += 0.5;
        put({ id: 'element:' + ep.code + ':' + trackKey + ':' + st.id, text: ep.text, gist: ep.gist, layer: 'element', salience: es, tone: tone, note: note,
          trace: '来的是' + cnT(st.id) + '，' + nature(st.id) + '。', highlightStars: two, highlightPalaces: opp ? [zhi, targetZhi] : [targetZhi], highlightArcKeys: [arc] });
      }
    });

    // 4. 受克而没有星接着
    if (!tg && (M.quality === 'hard_press' || (prs >= 1.8 && sup < 0.6))) {
      var N1 = find('nan', null), nw = N1 ? (N1.starWx || (starInfo(N1.starId) && starInfo(N1.starId).wx)) : null, need = nw && XI.KE[nw] === target.wx ? XI.GEN[nw] : null;
      put({
        id: 'force:bridge_break:' + trackKey, text: FORCE_PRIMITIVES.bridge_break.text, gist: FORCE_PRIMITIVES.bridge_break.gist, layer: 'force', salience: 6.5 - off, tone: 'cinnabar',
        trace: label + '属' + target.wx + (need ? '，' + nw + '来克它，当中没有' + need + '来接。' : '，受着克，没有恩星来接。'), note: '克 ' + num(prs) + '，扶 ' + num(sup),
        highlightStars: N1 && N1.starId ? ['transit:' + N1.starId, 'natal:' + targetId] : ['natal:' + targetId], highlightPalaces: [targetZhi],
        highlightArcKeys: N1 && N1.starId ? ['tr:' + N1.starId + '->' + targetId + ':' + (N1.isOpp ? 'opp' : 'conj')] : []
      });
    }

    // 5. 生来入垣
    if (target.yuan) put({
      id: 'force:dignity_lock:' + trackKey + ':' + targetId, text: FORCE_PRIMITIVES.dignity_lock.text, gist: FORCE_PRIMITIVES.dignity_lock.gist, layer: 'force', salience: (act >= 1.5 ? 4.9 : 4.2) - off, tone: 'gold',
      trace: label + '生来在' + gongLabel(N.chart, targetZhi) + '，正是它自己管的一宫。',
      highlightStars: ['natal:' + targetId], highlightPalaces: [targetZhi], highlightArcKeys: []
    });

    // 6. 受碰的这颗星，性情如何
    var se = elementPrimitiveForStar(targetId, target.wx);
    if (se) {
      var ss = trackKey === 'star' ? (act >= 1.5 ? 6.2 : 4.4) : 4.8, dir = trackDirection(M);
      if (targetId === 'ri') ss += N.isDay ? 0.7 : -0.3; else if (targetId === 'yue') ss += !N.isDay ? 0.7 : -0.3;
      put({
        id: 'element:' + se.code + ':' + trackKey + ':target', text: se.text, gist: se.gist, layer: 'element', salience: ss, tone: dir === 'press' ? 'cinnabar' : dir === 'support' ? 'gold' : 'muted',
        trace: label + '在' + gongLabel(N.chart, targetZhi) + '，' + nature(targetId) + dayNight(N, targetId) + '。',
        highlightStars: ['natal:' + targetId], highlightPalaces: [targetZhi], highlightArcKeys: N.yongZhi != null ? ['track:' + targetId + '->gong:' + N.yongZhi] : []
      });
    }
  }

  function nature(id) { var s = starInfo(id); return s ? (s.yu ? '是' + s.wx + '之余' : '属' + s.wx) : ''; }
  function dayNight(N, id) {
    var day = { ri: 1, mu: 1, tu: 1 }, night = { yue: 1, huo: 1, jin: 1 };
    if (!day[id] && !night[id]) return '';
    return '，' + (N.isDay ? '昼生' : '夜生') + ((N.isDay ? day[id] : night[id]) ? '得时' : '失时');
  }
  function houseName(chart, zhi) { var g = chart && chart.gongs && zhi != null ? chart.gongs[zhi] : null; return g ? g.house : ''; }
  /* 主事的星碰上事，应在哪一宫的事：妻星说夫妻，财星说财帛……总览里说它自己落的那一宫 */
  function starHouse(N, id, zhi) {
    var t = N.topicKey === 'liuqin' ? (N.relativeKey || 'parents') : N.topicKey;
    if (t === 'qi' || t === 'spouse') return '夫妻';
    if (t === 'cai') return id === 'tu' ? '田宅' : '财帛';
    if (t === 'zi' || t === 'children') return '男女';
    if (t === 'lu') return '官禄';
    if (t === 'siblings') return '兄弟';
    if (t === 'parents') return '田宅';
    return houseName(N.chart, zhi);
  }

  var FOLK = { liuqin: 1, parents: 1, siblings: 1, spouse: 1, children: 1 }, FOLK_N = { parents: '父母', siblings: '兄弟', spouse: '', children: '儿女' };
  function primary(N) {
    var g = N.chart && N.yongZhi != null ? N.chart.gongs[N.yongZhi] : null, rk = N.topicKey === 'liuqin' ? (N.relativeKey || 'parents') : N.topicKey;
    var P = FOLK[N.topicKey] ? (TOPOLOGY_PRIMITIVES['liuqin:' + rk] || topologyForHouse(g ? g.k : 0)) : topologyForHouse(g ? g.k : (resolveTopicDefaultPalaceK(N.topicKey, N.relativeKey) || 0));
    var folk = !FOLK[N.topicKey] ? '' : rk === 'spouse' ? (N.male ? '妻' : '夫') : FOLK_N[rk] || '';
    return { P: P, trace: (N.topicKey === 'overview' && N.xiaoxian && N.xiaoxian.zhi === N.yongZhi ? '今年行年在' : folk ? '看' + folk + '，先看' : '看') + gongLabel(N.chart, N.yongZhi) + '，' + N.palaceLabel + (N.palaceTargetStar && N.palaceTargetStar.zhi != null ? '在' + gongLabel(N.chart, N.palaceTargetStar.zhi) : '') + '。' };
  }
  function lordPlace(N) {
    var L = N.palaceTargetStar, z = L && L.zhi != null ? L.zhi : N.tiZhi, from = '事起在' + gongLabel(N.chart, N.yongZhi), at = gongLabel(N.chart, N.tiZhi);
    if (N.tiZhi !== z) {      // 受克的月份，引擎把着落挪到来克的那颗星坐的那一宫
      var e = ((N.palaceMonth && N.palaceMonth.events) || []).filter(function (x) { return x.cat === 'nan' && x.zhi === N.tiZhi; })[0], who = e ? '来克的' + cn(e.starId) : '这个月来克的星';
      return N.tiZhi === N.yongZhi ? from + '，' + who + '也坐在这一宫。' : from + '，' + who + '坐在' + at + '，那一宫的事也带到。';
    }
    return N.yongZhi === z ? N.palaceLabel + '就守在' + gongLabel(N.chart, N.yongZhi) + '里。' : from + '，宫主' + (L ? L.n : '') + '落在' + at + '，着落就在这一宫。';
  }
  /* 这一头这个月怎么样。有扶有克按来的星说，跟月柱的颜色对得上；都不是就是只动 */
  function how(M) {
    if (!M || !(M.activityScore > 0)) return '没有动静';
    if (M.tongguan && M.tongguan.active) return '有通关';
    var ev = Array.isArray(M.events) ? M.events : [], en = ev.some(function (e) { return e.cat === 'en'; }), nan = ev.some(function (e) { return e.cat === 'nan'; });
    return en && nan ? '扶克都有' : en ? '得扶' : nan ? '受克' : '只是动';
  }

  function buildPlaces(N, add) {
    var tiG = N.chart && N.tiZhi != null ? N.chart.gongs[N.tiZhi] : null;
    var pDir = trackDirection(N.palaceMonth), sDir = trackDirection(N.starMonth), T = TOPOLOGY_PRIMITIVES;
    var tone = pDir === 'press' ? 'cinnabar' : pDir === 'support' ? 'gold' : pDir === 'mixed' ? 'zi' : 'muted';
    var ytArc = N.yongZhi != null && N.tiZhi != null && N.yongZhi !== N.tiZhi ? ['yt:gong:' + N.yongZhi + '->gong:' + N.tiZhi] : [];
    var lordS = ['natal:' + N.palaceTargetId], starZ = N.starTargetStar && N.starTargetStar.zhi != null ? N.starTargetStar.zhi : null;
    var starArc = N.starTargetId && N.yongZhi != null ? ['track:' + N.starTargetId + '->gong:' + N.yongZhi] : [];
    function put(P, id, salience, tn, trace, stars, palaces, arcs, note) { add({ id: id, text: P.text, gist: P.gist, layer: P.layer, salience: salience, tone: tn, trace: trace, note: note || '', highlightStars: stars, highlightPalaces: palaces, highlightArcKeys: arcs || [] }); }

    // 1. 看哪一宫
    var one = primary(N);
    put(one.P, 'topology:' + one.P.code + ':yong', 7.4, tone, one.trace,
      N.starTargetId && starZ === N.yongZhi ? lordS.concat('natal:' + N.starTargetId) : lordS, N.yongZhi != null ? [N.yongZhi] : [], ytArc);

    // 2. 宫主落在哪
    if (N.yongZhi != null && N.tiZhi != null) {
      if (N.yongZhi !== N.tiZhi) {
        var tiP = topologyForHouse(tiG ? tiG.k : 0);
        put(tiP, 'topology:' + tiP.code + ':ti', 6.2, pDir === 'press' ? 'cinnabar' : 'zi', lordPlace(N), lordS, [N.tiZhi, N.yongZhi], ytArc);
      } else put(T['yt:local'], 'topology:yt:local', 6.2, pDir === 'press' ? 'cinnabar' : 'zi', lordPlace(N), lordS, [N.yongZhi]);
    }

    // 3. 宫、星两头合不合
    if (N.hasDualTrack && N.resonance && N.resonance !== 'quiet') {
      var sN = N.starLabel || '主事的星', p1 = N.palaceMonth && N.palaceMonth.events && N.palaceMonth.events[0], s1 = N.starMonth && N.starMonth.events && N.starMonth.events[0];
      var rs = lordS.concat(N.starTargetId ? ['natal:' + N.starTargetId] : [], p1 && p1.starId ? ['transit:' + p1.starId] : [], s1 && s1.starId ? ['transit:' + s1.starId] : []);
      var rp = [].concat(N.yongZhi != null ? [N.yongZhi] : [], starZ != null ? [starZ] : []);
      if (N.resonance === 'dual_split') put(T['track:dual_split'], 'topology:track:dual_split', 7.6, 'zi', N.palaceLabel + how(N.palaceMonth) + '，' + sN + how(N.starMonth) + (/动$/.test(how(N.palaceMonth) + how(N.starMonth)) || how(N.palaceMonth) === '只是动' ? '。' : '，不相抵。'), rs, rp, starArc);
      else if (N.resonance === 'dual_sync') put(T['track:dual_sync'], 'topology:track:dual_sync', 7.3, pDir === 'press' && sDir === 'press' ? 'cinnabar' : pDir === 'support' && sDir === 'support' ? 'gold' : 'zi',
        N.palaceLabel + how(N.palaceMonth) + '，' + sN + (how(N.starMonth) === how(N.palaceMonth) ? '也' : '') + how(N.starMonth) + '。', rs, rp, starArc);
      else if (N.resonance === 'palace_only' || N.resonance === 'star_only') {
        var po = N.resonance === 'palace_only';
        put(T['track:single_bias'], 'topology:track:single_bias', 4.5, 'muted', (po ? N.palaceLabel + how(N.palaceMonth) + '，' + sN : sN + how(N.starMonth) + '，' + N.palaceLabel) + '没有动静。', rs, rp, starArc);
      }
    }

    // 4. 主事的星
    var sal = function (a, b) { return sDir !== 'quiet' ? a : b; }, tn = sDir === 'press' ? 'cinnabar' : sDir === 'support' ? 'gold' : 'muted', here = '这个月看' + N.starLabel + (starZ != null ? '，在' + gongLabel(N.chart, starZ) : '') + '。';
    if (N.topicKey === 'qi' && N.starTargetId) put(T['topic:qi_star:' + (N.male ? 'm' : 'f')], 'topology:topic:qi_star', sal(5.6, 4.1), tn, (N.male ? '男命以太阴、金星为妻，' : '女命以太阳、火星为夫，') + here, ['natal:' + N.starTargetId], starZ != null ? [starZ] : [], starArc);
    else if (N.topicKey === 'cai') {
      var fs = N.subPalace && N.subPalace.flowStockMode, sync = fs === 'flow_stock_sync', tian = N.chart && N.chart.houses && N.chart.houses[3] ? N.chart.houses[3].zhi : null;
      if (sync || fs === 'flow_stock_split') put(T[sync ? 'topic:cai_sync' : 'topic:cai_split'], 'topology:topic:cai_' + (sync ? 'sync' : 'split'), 5.5, sync ? 'gold' : 'zi', '财帛、田宅两宫的宫主这个月都有星来碰，' + (sync ? '一个方向。' : '一头扶一头克。'), N.starTargetId ? lordS.concat('natal:' + N.starTargetId) : lordS, tian != null ? [N.yongZhi, tian] : [N.yongZhi]);
    } else if (N.topicKey === 'zi' && N.starTargetId) put(T['topic:zi_star'], 'topology:topic:zi_star', sal(5.5, 4.1), tn, '子息看水星、太阴、木星，' + here, ['natal:' + N.starTargetId], starZ != null ? [starZ] : [], starArc);
    else if (N.topicKey === 'lu') {
      var ns = N.natalShensha, as = N.annualShensha, bits = [];
      if (ns && ns.luxun && ns.luxun.zhi != null) bits.push('本命禄勋在' + ZHI[ns.luxun.zhi]);
      if (ns && ns.keming && starInfo(ns.keming.starId)) bits.push('科名是' + starInfo(ns.keming.starId).n);
      if (as && as.suijia && as.suijia.zhi != null) bits.push('今年岁驾在' + ZHI[as.suijia.zhi]);
      put(T['topic:lu_star'], 'topology:topic:lu_star', sal(5.6, 4.3), sDir === 'press' ? 'cinnabar' : 'gold', (N.isDay ? '昼生看太阳、木星，' : '夜生看官禄宫主和木星，') + here + (bits.length ? bits.join('，') + '。' : ''),
        N.starTargetId ? ['natal:' + N.starTargetId] : lordS, starZ != null ? [starZ] : [N.yongZhi], starArc);
    }

    // 5. 身宫
    if (N.chart && N.chart.shen && (N.chart.shen.zhi === N.yongZhi || N.chart.shen.zhi === N.tiZhi)) put(T['overlay:shen'], 'topology:overlay:shen', 4.8, 'zi', '太阴在' + ZHI[N.chart.shen.zhi] + '宫，身宫正落在' + pal(houseName(N.chart, N.chart.shen.zhi)) + '。', ['natal:yue'], [N.chart.shen.zhi]);

    // 6. 大限、行年
    var D = N.daxian, X = N.xiaoxian, F = FORCE_PRIMITIVES;
    if (D && D.zhi != null) {
      var dl = D.lord ? ['natal:' + D.lord] : [];
      if (D.isTransition) put(F.limit_shift, 'force:limit_shift:' + D.zhi, 6.7, 'zi', '大限走到' + gongLabel(N.chart, D.zhi) + '的边上，就要换宫。', dl, [D.zhi], X && X.zhi != null ? ['limit:' + D.zhi + '->' + X.zhi + ':shift'] : []);
      if (X && X.zhi != null) {
        var asp = palaceAspectCode(D.zhi, X.zhi), both = '大限在' + gongLabel(N.chart, D.zhi) + '，行年在' + gongLabel(N.chart, X.zhi);
        if (asp === 'shou') put(F.limit_same, 'force:limit_sync:shou', 6.1, 'zi', '大限和行年同在' + gongLabel(N.chart, D.zhi) + '。', [], [D.zhi, X.zhi], ['limit:' + D.zhi + '->' + X.zhi + ':shou']);
        else if (asp === 'chong') put(F.limit_axis, 'force:limit_sync:chong', 6.1, 'zi', both + '，正对着。', [], [D.zhi, X.zhi], ['limit:' + D.zhi + '->' + X.zhi + ':chong']);
        else if (asp === 'sanhe') put(F.sanhe, 'force:sanhe:limit', 4.5, 'muted', both + '，三合。', [], [D.zhi, X.zhi]);
      }
      if (D.zhi !== N.yongZhi && D.zhi !== N.tiZhi) {
        var dP = topologyForHouse(D.houseK != null ? D.houseK : D.house);
        put(dP, 'topology:' + dP.code + ':daxian', 3.8, 'muted', '大限在' + gongLabel(N.chart, D.zhi) + '，是这些年的底子。', dl, [D.zhi]);
      }
    }
  }

  /* 没有星来碰的月份：只留两三条底子，不凑 */
  function buildLowSignalChips(N) {
    var one = primary(N), D = FORCE_PRIMITIVES.direct, sunZ = N.palaceMonth && N.palaceMonth.sunZhi != null ? N.palaceMonth.sunZhi : null, chips = [{
      id: 'force:direct:baseline', text: D.text, gist: D.gist, layer: 'force', tier: 3, tone: 'muted',
      trace: N.palaceLabel + (N.hasDualTrack && N.starLabel ? '、' + N.starLabel : '') + '，这个月都没有星来碰。',
      note: '动静 ' + num((N.palaceMonth && N.palaceMonth.activityScore) || 0) + (N.hasDualTrack ? '、' + num((N.starMonth && N.starMonth.activityScore) || 0) : ''),
      highlightStars: cleanStars((sunZ != null ? ['transit:ri'] : []).concat('natal:' + N.palaceTargetId)), highlightPalaces: cleanPalaces(sunZ != null ? [sunZ] : [N.yongZhi]), highlightArcKeys: []
    }, {
      id: 'topology:' + one.P.code + ':baseline', text: one.P.text, gist: one.P.gist, layer: 'topology', tier: 3, tone: 'muted', trace: one.trace, note: '',
      highlightStars: cleanStars(['natal:' + N.palaceTargetId]), highlightPalaces: cleanPalaces([N.yongZhi]), highlightArcKeys: []
    }];
    if (N.yongZhi != null && N.tiZhi != null) {
      var same = N.yongZhi === N.tiZhi, tg = N.chart && N.chart.gongs[N.tiZhi], P = same ? TOPOLOGY_PRIMITIVES['yt:local'] : topologyForHouse(tg ? tg.k : 0);
      chips.push({
        id: 'topology:' + P.code + ':ti', text: P.text, gist: P.gist, layer: 'topology', tier: 3, tone: 'muted', trace: lordPlace(N), note: '',
        highlightStars: cleanStars(['natal:' + N.palaceTargetId]), highlightPalaces: cleanPalaces(same ? [N.yongZhi] : [N.yongZhi, N.tiZhi]), highlightArcKeys: same ? [] : ['yt:gong:' + N.yongZhi + '->gong:' + N.tiZhi]
      });
    }
    return { chips: chips, lowSignal: true, lowSignalNote: LOW_SIGNAL_NOTE };
  }

  function assignTiersAndCap(pool) {
    // 1. Deduplicate by text (keep highest salience) and sanitize arrays
    var byText = {};
    pool.forEach(function (c) {
      if (!c || !c.text) return;
      var prev = byText[c.text];
      if (!prev || c.salience > prev.salience) {
        byText[c.text] = {
          id: c.id,
          text: c.text,
          layer: c.layer,
          salience: c.salience,
          tone: VALID_TONES[c.tone] ? c.tone : 'muted',
          gist: c.gist || '', trace: c.trace || '', ying: c.ying || '', note: c.note || '', main: !!c.main, kind: c.kind || '', track: c.track || '',
          highlightStars: cleanStars(c.highlightStars),
          highlightPalaces: cleanPalaces(c.highlightPalaces),
          highlightArcKeys: cleanArcs(c.highlightArcKeys)
        };
      }
    });

    var layerRank = { force: 0, topology: 1, element: 2 };
    var deduped = Object.keys(byText).map(function (k) { return byText[k]; }).sort(function (a, b) {
      if (b.salience !== a.salience) return b.salience - a.salience;
      return (layerRank[a.layer] || 0) - (layerRank[b.layer] || 0);
    });

    // 2. Enforce 3-layer coverage first
    var selected = [];
    var usedIds = {};
    function pick(item) {
      if (!item || usedIds[item.id]) return;
      usedIds[item.id] = true;
      selected.push(item);
    }

    ['force', 'element', 'topology'].forEach(function (ly) {
      for (var i = 0; i < deduped.length; i++) {
        if (deduped[i].layer === ly && !usedIds[deduped[i].id]) {
          pick(deduped[i]);
          break;
        }
      }
    });

    // 3. Fill up to max 10 (preferring salience >= 3.8, then remaining to reach >= 7 if available)
    for (var j = 0; j < deduped.length && selected.length < 10; j++) {
      if (!usedIds[deduped[j].id] && deduped[j].salience >= 4.0) {
        pick(deduped[j]);
      }
    }
    for (var k = 0; k < deduped.length && selected.length < 8; k++) {
      if (!usedIds[deduped[k].id]) pick(deduped[k]);
    }

    selected.sort(function (a, b) {
      if (b.salience !== a.salience) return b.salience - a.salience;
      return (layerRank[a.layer] || 0) - (layerRank[b.layer] || 0);
    });

    // 4. Assign Tiers: Tier 1 (2–3, max 2 per layer), Tier 2 (3–4), Tier 3 (2–3)
    var N = selected.length;
    var t1Max = N >= 9 ? 3 : (N >= 8 ? 3 : 2);
    var t1Min = 2;
    var t1Count = 0;
    var t1ByLayer = { force: 0, element: 0, topology: 0 };
    var tier1 = [], rest = [];

    // First pass: salience >= 7.2 up to t1Max, max 2 per layer
    for (var m = 0; m < selected.length; m++) {
      var item = selected[m];
      if (t1Count < t1Max && item.salience >= 7.2 && t1ByLayer[item.layer] < 2) {
        item.tier = 1;
        tier1.push(item);
        t1Count++;
        t1ByLayer[item.layer]++;
      } else {
        rest.push(item);
      }
    }
    // Second pass: ensure at least t1Min (2) in Tier 1 (or 3 if N === 10 so T2<=4 & T3<=3)
    var t1Need = N === 10 ? 3 : t1Min;
    while (tier1.length < t1Need && rest.length) {
      var idxProm = -1;
      for (var p = 0; p < rest.length; p++) {
        if (t1ByLayer[rest[p].layer] < 2) { idxProm = p; break; }
      }
      if (idxProm < 0) idxProm = 0;
      var prom = rest.splice(idxProm, 1)[0];
      prom.tier = 1;
      tier1.push(prom);
      t1ByLayer[prom.layer]++;
    }

    // Split rest into Tier 2 (3–4) and Tier 3 (2–3)
    var R = rest.length;
    var t3Target;
    if (R >= 7) t3Target = 3;
    else if (R >= 5) t3Target = Math.min(3, Math.max(2, R - 4));
    else if (R === 4) t3Target = 2;
    else t3Target = Math.max(1, R - 2);
    var t2Count = Math.max(0, R - t3Target);

    var tier2 = rest.slice(0, t2Count).map(function (c) { c.tier = 2; return c; });
    var tier3 = rest.slice(t2Count).map(function (c) { c.tier = 3; return c; });

    var finalChips = tier1.concat(tier2, tier3).map(function (c) {
      return {
        id: c.id,
        text: c.text,
        layer: c.layer,
        tier: c.tier,
        tone: c.tone,
        gist: c.gist, trace: c.trace, ying: c.ying, note: c.note, main: c.main, kind: c.kind, track: c.track,
        highlightStars: c.highlightStars,
        highlightPalaces: c.highlightPalaces,
        highlightArcKeys: c.highlightArcKeys
      };
    });

    return finalChips;
  }

  function synthesizePrimitives(ctx) {
    var N = normalizeContext(ctx), P = N.palaceMonth, S = N.starMonth;
    var pAct = (P && P.activityScore) || 0, sAct = (S && S.activityScore) || 0;
    var all = ((P && Array.isArray(P.events)) ? P.events : []).concat((S && Array.isArray(S.events)) ? S.events : []);
    var hot = !!((P && P.tongguan && P.tongguan.active) || (S && S.tongguan && S.tongguan.active)) || all.some(function (e) { return still(e) || back(e) || (e.w || 0) >= 1.5; });
    if (pAct < 1.5 && sAct < 1.5 && !hot) return buildLowSignalChips(N);      // 没有星来碰，也就没有「宫星合不合」这一句

    var pool = [];
    function add(c) { if (c && c.text) pool.push(c); }
    // 宫、星两头各挑各的，不相抵；动得重的一头在前
    var starFirst = sAct > pAct + 0.4;
    buildTrack(N, 'palace', P, N.palaceTargetId, N.palaceTargetStar, N.palaceLabel, starFirst, add);
    if (S && N.starTargetId && N.starTargetStar) buildTrack(N, 'star', S, N.starTargetId, N.starTargetStar, N.starLabel, !starFirst, add);
    buildPlaces(N, add);

    // 三层都要有，不够六条拿命里的底子补
    var D = FORCE_PRIMITIVES.direct, seen = {};
    function base(id, P0, salience, trace, stars, palaces) {
      if (seen[P0.text]) return;
      seen[P0.text] = true;
      add({ id: id, text: P0.text, gist: P0.gist, layer: P0.layer, salience: salience, tone: 'muted', trace: trace, highlightStars: stars, highlightPalaces: palaces, highlightArcKeys: [] });
    }
    pool.forEach(function (c) { seen[c.text] = true; });
    var few = function () { return Object.keys(seen).length < 6; }, C = N.chart, lord = ['natal:' + N.palaceTargetId], yong = N.yongZhi != null ? [N.yongZhi] : [];
    var walk = N.palaceLabel + (N.palaceTargetStar && N.palaceTargetStar.zhi != null ? '在' + gongLabel(C, N.palaceTargetStar.zhi) : '') + '，没有别的星来碰。';
    if (!pool.some(function (c) { return c.layer === 'force'; })) base('force:direct:active_floor', D, 4.2, walk, lord, yong);
    if (!pool.some(function (c) { return c.layer === 'element'; }) && N.palaceTargetStar) {
      var pe = elementPrimitiveForStar(N.palaceTargetId, N.palaceTargetStar.wx);
      if (pe) base('element:' + pe.code + ':palace:floor', pe, 4.4, N.palaceLabel + nature(N.palaceTargetId) + '。', lord, N.palaceTargetStar.zhi != null ? [N.palaceTargetStar.zhi] : yong);
    }
    if (few() && pAct < 1.5) base('force:direct:aux', D, 3.6, walk, lord, yong);
    if (few() && C && C.ming && C.ming.zhi !== N.yongZhi && C.ming.zhi !== N.tiZhi) base('topology:house:0:aux', TOPOLOGY_PRIMITIVES['house:0'], 3.5, '命宫在' + ZHI[C.ming.zhi] + '宫' + (C.mingZhu ? '，命主' + starInfo(C.mingZhu).n : '') + '。', C.mingZhu ? ['natal:' + C.mingZhu] : [], [C.ming.zhi]);
    if (few() && C && C.shen) base('topology:overlay:shen:aux', TOPOLOGY_PRIMITIVES['overlay:shen'], 3.4, '太阴在' + ZHI[C.shen.zhi] + '宫，身宫落在' + pal(houseName(C, C.shen.zhi)) + '。', ['natal:yue'], [C.shen.zhi]);
    var mz = few() && C && C.mingZhu && C.byId && C.byId[C.mingZhu], me = mz && elementPrimitiveForStar(mz.id, mz.wx);
    if (me) base('element:' + me.code + ':mingzhu:aux', me, 3.3, '命主' + mz.n + '在' + gongLabel(C, mz.zhi) + '，' + nature(mz.id) + '。', ['natal:' + mz.id], [mz.zhi]);

    // lead：宫、星两头合不合，一句话；挤不进前十条也给出来，月份底下要用
    return { chips: assignTiersAndCap(pool), lead: pool.filter(function (c) { return /^topology:track:/.test(c.id); })[0] || null, lowSignal: false, lowSignalNote: '' };
  }

  var api = {
    FORCE_PRIMITIVES: FORCE_PRIMITIVES,
    ELEMENT_PRIMITIVES: ELEMENT_PRIMITIVES,
    TOPOLOGY_PRIMITIVES: TOPOLOGY_PRIMITIVES,
    PRIMITIVE_FORBIDDEN: PRIMITIVE_FORBIDDEN,
    FORBIDDEN_RE: FORBIDDEN_RE,
    PUNCT_RE: PUNCT_RE,
    EXEMPT_PROPER_NOUNS: EXEMPT_PROPER_NOUNS,
    LOW_SIGNAL_NOTE: LOW_SIGNAL_NOTE,
    elementKeyForStar: elementKeyForStar,
    elementPrimitiveForStar: elementPrimitiveForStar,
    topologyForHouse: topologyForHouse,
    auditPrimitiveText: auditPrimitiveText,
    auditChip: auditChip,
    auditAllLexicon: auditAllLexicon,
    starRole: resolveStarRoleLabel,
    palaceRole: resolvePalaceRoleLabel,
    gongLabel: gongLabel,
    synthesizePrimitives: synthesizePrimitives
  };

  if (isNode) module.exports = api;
  else root.QZ_LEXICON = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
