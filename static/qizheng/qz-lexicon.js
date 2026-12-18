/* =========================================================
   七政四余 · 三层抽象物理/逻辑原语词表与动态合成器（纯计算，无 DOM）
   ---------------------------------------------------------
   三层抽象原语铁律：
     仅表达「作用力与作用态（Force）× 能量质地与变化速率（Element）× 空间与结构拓扑（Topology）」，
     严禁叙事模板、心理学鸡汤、人格形容词、吉凶断语或算命套话。
   支持：
     · /qizheng/ 双轨理法透视（宫轨 × 星轨独立算恩难，不跨轨抵消，每条 trace 精确标明来源轨与目标星）
     · /yanli/ 单轨逐月动态兼容（ctx: { chart, yearData, monthObj }）
     · 低信号平缓月硬上限（2–3 枚 Tier 3 基底原语，绝不凑数）
     · 反模式黑名单与古典专名白名单自检（auditPrimitiveText / auditAllLexicon / auditChip）
   浏览器挂 window.QZ_LEXICON；Node 下 require 即得同一对象。
   ========================================================= */
(function (root) {
  'use strict';
  var isNode = typeof module !== 'undefined' && module.exports;
  var QZ = isNode ? require('./qizheng.js') : (root && root.QZ) || null;

  var ZHI = (QZ && QZ.ZHI) || '子丑寅卯辰巳午未申酉戌亥';
  var CI = (QZ && QZ.CI) || ['玄枵', '星纪', '析木', '大火', '寿星', '鹑尾', '鹑火', '鹑首', '实沈', '大梁', '降娄', '娵訾'];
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

  var WX_GEN = { '木': '火', '火': '土', '土': '金', '金': '水', '水': '木' };
  var WX_KE  = { '木': '土', '土': '水', '水': '火', '火': '金', '金': '木' };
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

  function gongLabel(chart, zhi) {
    if (zhi == null || zhi < 0 || zhi > 11) return '';
    var g = chart && chart.gongs && chart.gongs[zhi];
    var hName = g ? g.house : '';
    return (hName ? hName + '（' : '') + ZHI[zhi] + '宫' + CI[zhi] + (hName ? '）' : '');
  }

  function palaceAspectCode(zhiA, zhiB) {
    if (zhiA == null || zhiB == null) return null;
    var d = mod(zhiA - zhiB, 12);
    if (d === 0) return 'shou';
    if (d === 6) return 'chong';
    if (d === 4 || d === 8) return 'sanhe';
    return null;
  }

  /* ================ 一、Layer 1：力学与作用态原语 ================ */
  var FORCE_PRIMITIVES = {
    en_gen:       { code: 'en_gen',       text: '增益传导', altText: '正向注入', layer: 'force', tone: 'gold',     desc: '上游能量沿相生链单向注入目标节点，净增益大于零' },
    nan_ke:       { code: 'nan_ke',       text: '截断压制', altText: '直克阻断', layer: 'force', tone: 'cinnabar', desc: '异质作用力反向削减或截断目标通道，无中间缓冲' },
    xie_out:      { code: 'xie_out',      text: '定向输出', altText: '外泄分流', layer: 'force', tone: 'muted',    desc: '目标向子节点单向释放势能，同时具制难分流效用' },
    cai_ctrl:     { code: 'cai_ctrl',     text: '主动牵制', altText: '做功消耗', layer: 'force', tone: 'zi',       desc: '目标对客体施加定向约束，伴随持续做功' },
    bi_sync:      { code: 'bi_sync',      text: '同频共振', altText: '并流增强', layer: 'force', tone: 'gold',     desc: '同五行能量叠加，振幅放大而相位一致' },
    dignity_lock: { code: 'dignity_lock', text: '本位锁定', altText: '低阻自稳', layer: 'force', tone: 'gold',     desc: '落入自身管辖宫或宿坐标系，通道阻抗最低' },
    conj:         { code: 'conj',         text: '同位聚合', altText: '焦点重合', layer: 'force', tone: 'zi',       desc: '本宫权重满分，作用源与目标空间重合无衰减' },
    opp:          { code: 'opp',          text: '对冲张力', altText: '轴向拉扯', layer: 'force', tone: 'cinnabar', desc: '180度反向施压，形成显性端点张力差' },
    sanhe:        { code: 'sanhe',        text: '三合回路', altText: '侧翼耦合', layer: 'force', tone: 'muted',    desc: '120度同气三角节点间形成低阻间接联动' },
    tongguan:     { code: 'tongguan',     text: '介质分流', altText: '链式转译', layer: 'force', tone: 'gold',     desc: '中间元素接入相克两端，直克势能沿相生链折减转化' },
    bridge_break: { code: 'bridge_break', text: '桥接中断', altText: '直冲暴露', layer: 'force', tone: 'cinnabar', desc: '中间介质缺位，克制向量失去导流出口直击目标' },
    multi_stack:  { code: 'multi_stack',  text: '高负荷叠加', altText: '多源干涉', layer: 'force', tone: 'zi',     desc: '窄时间窗内多路向量同时注入同一节点，总通量显著高于基线' },
    still:        { code: 'still',        text: '能量滞留', altText: '定点蓄压', layer: 'force', tone: 'cinnabar', desc: '视速度趋零处于顺逆拐点，单位宿度驻留时长与场强倍增' },
    retro:        { code: 'retro',        text: '回溯内折', altText: '逆向重历', layer: 'force', tone: 'cinnabar', desc: '视黄经退度，作用向量由外扩转为内收并重历已过区间' },
    slow:         { code: 'slow',         text: '阻尼减速', altText: '低速行度', layer: 'force', tone: 'muted',    desc: '视速度低于均值，作用过程拉长而推进趋缓' },
    fast:         { code: 'fast',         text: '高速穿透', altText: '疾行掠过', layer: 'force', tone: 'zi',       desc: '视速度高于均值，作用脉冲短促穿透目标区间' },
    direct:       { code: 'direct',       text: '稳态推进', altText: '顺行基线', layer: 'force', tone: 'muted',    desc: '顺行常态速率推进，无强极性拐点，作基底对照' },
    combust:      { code: 'combust',      text: '强光淹没', altText: '信号衰减', layer: 'force', tone: 'cinnabar', desc: '角距落入太阳强辐射灼烧区，独立显化输出显著受抑' },
    hidden:       { code: 'hidden',       text: '遮蔽隐态', altText: '伏日潜行', layer: 'force', tone: 'muted',    desc: '贴近太阳伏藏区，可见信号转入后台隐态' },
    morning:      { code: 'morning',      text: '先导显态', altText: '显态出离', layer: 'force', tone: 'gold',     desc: '脱离日光遮蔽转为晨见，恢复先导独立输出' },
    evening:      { code: 'evening',      text: '余波显态', altText: '显态出离', layer: 'force', tone: 'gold',     desc: '脱离日光遮蔽转为夕见，呈现延展显态输出' },
    fill:         { code: 'fill',         text: '临界显化', altText: '脉冲点亮', layer: 'force', tone: 'zi',       desc: '短周期星过境既定结构，将潜伏势能推过显化阈值' },
    limit_shift:  { code: 'limit_shift',  text: '边界切换', altText: '交限切变', layer: 'force', tone: 'zi',       desc: '大限坐标系临近换宫边界，底层架构发生切变' },
    limit_sync:   { code: 'limit_sync',   text: '双限共振', altText: '双限对轴', layer: 'force', tone: 'zi',       desc: '十年大限与流年小限坐标系同宫叠合或对轴共振' }
  };

  /* ================ 二、Layer 2：五行与星性物理原语（仅能量质地与速率，零人格词） ================ */
  var ELEMENT_PRIMITIVES = {
    'wx:mu':    { code: 'wx:mu',    wx: '木', text: '延展分枝', altText: '顶升发散', layer: 'element', tone: 'muted',    desc: '中低速连续扩张，沿低阻路径向外分叉生长并撑开旧界' },
    'wx:huo':   { code: 'wx:huo',   wx: '火', text: '瞬时脉动', altText: '高热骤燃', layer: 'element', tone: 'muted',    desc: '高频高陡度脉冲，峰值尖锐且升温与扩散迅速' },
    'wx:tu':    { code: 'wx:tu',    wx: '土', text: '高阻压实', altText: '沉降固结', layer: 'element', tone: 'muted',    desc: '极低速高惯性，增大系统阻尼、压缩冗余并筑壁定型' },
    'wx:jin':   { code: 'wx:jin',   wx: '金', text: '刚性切分', altText: '收敛剥离', layer: 'element', tone: 'muted',    desc: '中速高硬度，沿清晰界面刚性裁切、去冗余并定界' },
    'wx:shui':  { code: 'wx:shui',  wx: '水', text: '渗透流变', altText: '低阻迂回', layer: 'element', tone: 'muted',    desc: '高流动性非刚体，遇阻绕行渗入缝隙并随容器重塑形态' },
    'star:ri':  { code: 'star:ri',  starId: 'ri',  wx: '火', text: '显性主频', altText: '定向辐射', layer: 'element', tone: 'gold',     desc: '匀速单向基准载波，周期性照明填实且昼生增益' },
    'star:yue': { code: 'star:yue', starId: 'yue', wx: '水', text: '高频潮汐', altText: '波动承接', layer: 'element', tone: 'gold',     desc: '最快周期载波，高频扫盘放大表层涨落且夜生增益' },
    'yu:luo':   { code: 'yu:luo',   starId: 'luo', wx: '火', text: '偏锋骤扰', altText: '无序尖刺', layer: 'element', tone: 'cinnabar', desc: '月道交点虚体恒逆，在火性脉冲上叠加非线性偏离扰动' },
    'yu:ji':    { code: 'yu:ji',    starId: 'ji',  wx: '土', text: '暗阻截流', altText: '隐性阻尼', layer: 'element', tone: 'cinnabar', desc: '与罗睺恒对轴且恒逆，在土性压实上呈现隐蔽收窄与截流' },
    'yu:qi':    { code: 'yu:qi',    starId: 'qi',  wx: '木', text: '缓速匀释', altText: '长程松弛', layer: 'element', tone: 'gold',     desc: '闰余虚点匀速顺行，低噪声持续释放木性舒张' },
    'yu:bo':    { code: 'yu:bo',    starId: 'bo',  wx: '水', text: '暗流偏振', altText: '深层潜涌', layer: 'element', tone: 'zi',       desc: '月道远地点虚点，在水性流变上呈现高黏度边缘潜流放大' }
  };

  /* ================ 三、Layer 3：空间与结构拓扑原语 ================ */
  var TOPOLOGY_PRIMITIVES = {
    // (A) 果老十二宫（严格对齐 QZ.HOUSES）
    'house:0':  { code: 'house:0',  k: 0,  house: '命宫', text: '本体载体',   altText: '主控中枢',     layer: 'topology', tone: 'muted', desc: '系统核心主体坐标与总控制权界面' },
    'house:1':  { code: 'house:1',  k: 1,  house: '财帛', text: '流量池',     altText: '可调度资源面', layer: 'topology', tone: 'muted', desc: '进出可流动的即时资源交换腔' },
    'house:2':  { code: 'house:2',  k: 2,  house: '兄弟', text: '同层节点',   altText: '并行网络面',   layer: 'topology', tone: 'muted', desc: '平级节点间的信息交换与并列竞合界面' },
    'house:3':  { code: 'house:3',  k: 3,  house: '田宅', text: '存量底座',   altText: '稳态根基域',   layer: 'topology', tone: 'muted', desc: '低频沉淀的固定承载体与后方物理底座' },
    'house:4':  { code: 'house:4',  k: 4,  house: '男女', text: '外延产出',   altText: '衍生投射端',   layer: 'topology', tone: 'muted', desc: '自本体向外生成并延展的衍生输出端口' },
    'house:5':  { code: 'house:5',  k: 5,  house: '奴仆', text: '日常流转面', altText: '细粒度执行环', layer: 'topology', tone: 'muted', desc: '高频重复运作的日常事务与流程执行面' },
    'house:6':  { code: 'house:6',  k: 6,  house: '夫妻', text: '双边界面',   altText: '对称耦合轴',   layer: 'topology', tone: 'muted', desc: '一对一外部镜像体间的耦合与协议界面' },
    'house:7':  { code: 'house:7',  k: 7,  house: '疾厄', text: '隐性承压腔', altText: '底层负载阈',   layer: 'topology', tone: 'muted', desc: '系统内部承压极限、隐性阻滞与排压腔' },
    'house:8':  { code: 'house:8',  k: 8,  house: '迁移', text: '跨域位移',   altText: '外部空间接口', layer: 'topology', tone: 'muted', desc: '脱离原稳态域的空间切换与跨界通道' },
    'house:9':  { code: 'house:9',  k: 9,  house: '官禄', text: '公域位阶',   altText: '规则映射轴',   layer: 'topology', tone: 'muted', desc: '面向公共秩序与外部规则体系的坐标轴' },
    'house:10': { code: 'house:10', k: 10, house: '福德', text: '内省回路',   altText: '深层运算域',   layer: 'topology', tone: 'muted', desc: '非显性后台演算、精神缓冲与内部反馈环' },
    'house:11': { code: 'house:11', k: 11, house: '相貌', text: '表层界面',   altText: '外部观测壳',   layer: 'topology', tone: 'muted', desc: '供外部直接观测的表层形态与封装边界' },
    // 身宫叠加
    'overlay:shen': { code: 'overlay:shen', text: '体感锚点', altText: '实感接收面', layer: 'topology', tone: 'zi', desc: '太阴所在之宫，直觉感知与切身承压落点' },

    // (B) 四类六亲结构拓扑
    'liuqin:parents':  { code: 'liuqin:parents',  text: '庇护源头', altText: '上行依赖轴', layer: 'topology', tone: 'muted', desc: '日月星轨与田宅存量宫位映射的上行庇护源头' },
    'liuqin:siblings': { code: 'liuqin:siblings', text: '同层节点', altText: '横向并行面', layer: 'topology', tone: 'muted', desc: '兄弟宫轨与比助星轨映射的横向并行网络' },
    'liuqin:spouse':   { code: 'liuqin:spouse',   text: '双边界面', altText: '对偶耦合轴', layer: 'topology', tone: 'muted', desc: '夫妻宫轨与对偶星轨映射的双边耦合轴' },
    'liuqin:children': { code: 'liuqin:children', text: '外延产出', altText: '下行衍生端', layer: 'topology', tone: 'muted', desc: '男女宫轨与水月星轨映射的下行衍生输出端' },

    // (C) 体用传导与双轨耦合
    'yt:cross':          { code: 'yt:cross',          text: '跨宫传导', altText: '异位转嫁', layer: 'topology', tone: 'zi',    desc: '用宫与体宫异位，外缘信号经宫主传导至实际承压界面' },
    'yt:local':          { code: 'yt:local',          text: '本位承压', altText: '用体同位', layer: 'topology', tone: 'zi',    desc: '用宫与体宫重合，外力不经转移直接沉淀于原界面' },
    'track:dual_sync':   { code: 'track:dual_sync',   text: '双轨同震', altText: '宫星同向', layer: 'topology', tone: 'gold',  desc: '宫轨与星轨同月显著引动且极性同向，结构共振放大' },
    'track:dual_split':  { code: 'track:dual_split',  text: '双轨分歧', altText: '宫星异向', layer: 'topology', tone: 'zi',    desc: '宫轨与星轨各自独立结算呈相反极性，两轨并行不可抵消' },
    'track:single_bias': { code: 'track:single_bias', text: '单轨偏压', altText: '单侧显动', layer: 'topology', tone: 'muted', desc: '仅宫轨或星轨单侧显著引动，另一轨处于平缓基线' },

    // (D) 四大专题专属双轨界面
    'topic:qi_star':   { code: 'topic:qi_star',   text: '对偶极性核', altText: '星轨对偶源', layer: 'topology', tone: 'zi',    desc: '按男女命切换的自然对偶星轨核心界面' },
    'topic:cai_sync':  { code: 'topic:cai_sync',  text: '流存共振',   altText: '财田同频',   layer: 'topology', tone: 'gold',  desc: '财帛流量池与田宅存量底座同频受力' },
    'topic:cai_split': { code: 'topic:cai_split', text: '流存分压',   altText: '财田异态',   layer: 'topology', tone: 'zi',    desc: '财帛流量池与田宅存量底座呈不同负载态' },
    'topic:zi_star':   { code: 'topic:zi_star',   text: '衍生通道',   altText: '生发星轨',   layer: 'topology', tone: 'zi',    desc: '水月木生发星轨承载的外延衍生通道' },
    'topic:lu_star':   { code: 'topic:lu_star',   text: '公域权衡',   altText: '禄权星轨',   layer: 'topology', tone: 'gold',  desc: '昼日夜木与禄勋科名构筑的公域权衡界面' }
  };

  /* ================ 四、反模式黑名单与古典专名白名单自检 ================ */
  var EXEMPT_PROPER_NOUNS = [
    '天乙贵人', '玉堂贵人', '红鸾', '天喜', '禄勋', '科名星', '岁驾'
  ];

  var PRIMITIVE_FORBIDDEN = [
    // A. 算命断语与吉凶套话
    '贵人相助', '贵人', '小人', '破财消灾', '破财', '发财', '横财', '大吉', '大凶',
    '逢凶化吉', '桃花', '隐秘桃花', '烂桃花', '正缘', '红鸾', '血光', '官非', '牢狱',
    '灾祸', '劫难', '转运', '逆袭', '命中注定', '克夫', '克妻', '旺夫', '发迹',
    // B. 叙事剧情模板词
    '打破僵局', '扭转局势', '沟通化解危机', '化解危机', '契约拉锯', '感情波折', '情感纠葛',
    '职场晋升', '事业突破', '升职加薪', '跳槽', '分手', '复合', '出轨', '第三者', '结婚',
    '离婚', '生子', '买房', '破产', '裁员', '吵架', '冷战', '和好', '拉锯', '破局',
    '外援', '忙而有援', '死扛',
    // C. 心理鸡汤与情绪标签
    '情绪崩溃', '焦虑', '抑郁', '内耗', '安全感', '成就感', '幸福感', '自我怀疑',
    '情绪波动', '心理压力', '心境安宁', '疗愈', '委屈', '孤独', '烦躁', '执念',
    '敏感多疑', '玻璃心',
    // D. 人格形容词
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
    if (typeof chip.trace !== 'string' || chip.trace.indexOf('来源：') !== 0) {
      issues.push('trace must start with 来源：');
    } else {
      var trAudit = auditPrimitiveText(chip.trace);
      if (!trAudit.ok) issues.push('trace:' + trAudit.hits.join(','));
    }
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
    var issues = [];
    var total = 0;
    function scanDict(dictName, dict) {
      Object.keys(dict).forEach(function (k) {
        total++;
        var entry = dict[k];
        var aText = auditPrimitiveText(entry.text, { isChipText: true });
        if (!aText.ok) issues.push(dictName + '.' + k + '.text => ' + aText.hits.join(','));
        if (entry.altText) {
          var aAlt = auditPrimitiveText(entry.altText, { isChipText: true });
          if (!aAlt.ok) issues.push(dictName + '.' + k + '.altText => ' + aAlt.hits.join(','));
        }
        if (entry.desc) {
          var aDesc = auditPrimitiveText(entry.desc);
          if (!aDesc.ok) issues.push(dictName + '.' + k + '.desc => ' + aDesc.hits.join(','));
        }
      });
    }
    scanDict('FORCE_PRIMITIVES', FORCE_PRIMITIVES);
    scanDict('ELEMENT_PRIMITIVES', ELEMENT_PRIMITIVES);
    scanDict('TOPOLOGY_PRIMITIVES', TOPOLOGY_PRIMITIVES);
    return { ok: issues.length === 0, total: total, issues: issues };
  }

  /* ================ 五、星曜/五行/宫位原语查询辅助 ================ */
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

  /* ================ 六、双轨 / 单轨上下文归一化 ================ */
  var LOW_SIGNAL_NOTE = '本月双轨结构信号偏弱，无强星精确合冲，仅留基底拓扑供对照。';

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

  function resolveStarRoleLabel(topicKey, relativeKey, starId, male) {
    var st = starInfo(starId);
    var sn = st ? st.n : (starId || '');
    var eff = topicKey === 'liuqin' ? (relativeKey || 'parents') : topicKey;
    if (eff === 'qi' || eff === 'spouse') return (male ? '妻星' : '夫星') + sn;
    if (eff === 'cai') return '财星' + sn;
    if (eff === 'zi' || eff === 'children') return '子息星' + sn;
    if (eff === 'lu') return '禄星' + sn;
    if (eff === 'parents') return (starId === 'ri' ? '父星' : starId === 'yue' ? '母星' : '庇荫星') + sn;
    if (eff === 'siblings') return '同层星' + sn;
    return '星轨' + sn;
  }

  function resolvePalaceRoleLabel(chart, yongZhi, lordId, topicKey, relativeKey) {
    var st = starInfo(lordId);
    var sn = st ? st.n : (lordId || '');
    var g = chart && chart.gongs && yongZhi != null ? chart.gongs[yongZhi] : null;
    var hName = g ? g.house : '';
    var eff = topicKey === 'liuqin' ? (relativeKey || 'parents') : topicKey;
    if (eff === 'qi' || eff === 'spouse') return '夫妻主' + sn;
    if (eff === 'cai') return (hName === '田宅' ? '田宅主' : '财帛主') + sn;
    if (eff === 'zi' || eff === 'children') return '男女主' + sn;
    if (eff === 'lu') return '官禄主' + sn;
    if (eff === 'parents') return (hName ? hName + '主' : '宫主') + sn;
    if (eff === 'siblings') return '兄弟主' + sn;
    return (hName ? hName + '主' : '宫主') + sn;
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

  function summarizeTrackPolarity(m, targetLabel) {
    if (!m) return targetLabel + '平缓';
    if (m.tongguan && m.tongguan.active) return targetLabel + '得' + m.tongguan.enName + '介质分流';
    var dir = trackDirection(m);
    var lead = m.events && m.events[0];
    var leadSt = lead && starInfo(lead.starId);
    if (dir === 'press') {
      return targetLabel + (leadSt ? '受流年' + leadSt.n + (lead.isOpp ? '正冲' : '直克') : '承压');
    }
    if (dir === 'support') {
      return targetLabel + (leadSt ? '得流年' + leadSt.n + '生扶' : '得恩星托底');
    }
    if (dir === 'mixed') {
      return targetLabel + '多源交叠（活跃' + (m.activityScore || 0).toFixed(1) + '）';
    }
    return targetLabel + '平缓基线';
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

  function extractSunElongation(evt, trackMonth, chart) {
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
      starLabel: starTargetId ? resolveStarRoleLabel(topicKey, relativeKey, starTargetId, male) : '',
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

  /* ================ 七、动态三层原语合成引擎 ================ */
  function buildTrackForceAndElementCandidates(N, trackKey, trackMonth, targetId, targetStar, targetLabel, isSecondary, addCand) {
    if (!trackMonth || !targetStar) return;
    var prefix = N.hasDualTrack ? (trackKey === 'palace' ? '宫轨·' : '星轨·') : '';
    var events = Array.isArray(trackMonth.events) ? trackMonth.events : [];
    var act = trackMonth.activityScore || 0;
    var sup = trackMonth.supportScore || 0;
    var prs = trackMonth.pressureScore || 0;
    var tg = trackMonth.tongguan && trackMonth.tongguan.active ? trackMonth.tongguan : null;
    var targetZhi = targetStar.zhi != null ? targetStar.zhi : N.tiZhi;
    var secondaryPenalty = isSecondary ? 0.35 : 0;

    // Helper to locate event by star name/id
    function findEvtByCat(cat, nameHint) {
      for (var i = 0; i < events.length; i++) {
        var e = events[i];
        var st = starInfo(e.starId);
        if (nameHint && st && st.n === nameHint) return e;
      }
      for (var j = 0; j < events.length; j++) {
        if (events[j].cat === cat) return events[j];
      }
      return null;
    }

    // 1. 五行通关 (tongguan -> 介质分流)
    if (tg) {
      var nanEvt = findEvtByCat('nan', tg.nanName);
      var enEvt = findEvtByCat('en', tg.enName);
      var nanId = (nanEvt && nanEvt.starId) || tg.nanId || null;
      var enId = (enEvt && enEvt.starId) || tg.enId || null;
      var nanSt = starInfo(nanId);
      var enSt = starInfo(enId);
      var nanOrb = extractOrb(nanEvt, targetStar);
      var enOrb = extractOrb(enEvt, targetStar);
      var nanOrbTxt = nanOrb != null ? ',' + nanOrb.toFixed(1) + '°' : '';
      var enOrbTxt = enOrb != null ? ',' + enOrb.toFixed(1) + '°' : '';
      var nanAsp = nanEvt && nanEvt.isOpp ? 'opp' : 'conj';
      var enAsp = enEvt && enEvt.isOpp ? 'opp' : 'conj';
      var tgArcs = [];
      if (nanId && enId && targetId) tgArcs.push('tg:' + nanId + '->' + enId + '->' + targetId);
      if (nanId && targetId) tgArcs.push('tr:' + nanId + '->' + targetId + ':' + nanAsp);
      if (enId && targetId) tgArcs.push('tr:' + enId + '->' + targetId + ':' + enAsp);

      var tgStars = ['natal:' + targetId];
      if (nanId) tgStars.unshift('transit:' + nanId);
      if (enId) tgStars.splice(1, 0, 'transit:' + enId);

      var rawNanVal = typeof trackMonth.rawNan === 'number' ? trackMonth.rawNan.toFixed(1) : prs.toFixed(1);
      var tgTrace = '来源：' + prefix + '流年' + (tg.nanName || (nanSt && nanSt.n) || '难星') +
        '(' + ((nanSt && nanSt.wx) || '') + '难' + nanOrbTxt + ')' + (nanAsp === 'opp' ? '冲' : '合') + targetLabel +
        ' + ' + (tg.enName || (enSt && enSt.n) || '恩星') +
        '(' + ((enSt && enSt.wx) || '') + '恩' + enOrbTxt + ')居中，构成' + (tg.chain || '连续相生') +
        '介质分流（实压由 ' + rawNanVal + ' 折减至 ' + prs.toFixed(1) + '）';

      addCand({
        id: 'force:tongguan:' + trackKey + ':' + (nanId || 'n') + '_' + (enId || 'e') + '_' + targetId,
        text: FORCE_PRIMITIVES.tongguan.text,
        layer: 'force',
        salience: 9.5 - secondaryPenalty,
        tone: 'gold',
        trace: tgTrace,
        highlightStars: tgStars,
        highlightPalaces: [targetZhi],
        highlightArcKeys: tgArcs
      });

      // 通关介质星的 Layer 2 元素原语
      if (enId) {
        var enElem = elementPrimitiveForStar(enId, enSt && enSt.wx);
        if (enElem) {
          addCand({
            id: 'element:' + enElem.code + ':' + trackKey + ':tg_med',
            text: enElem.text,
            layer: 'element',
            salience: 6.8 - secondaryPenalty,
            tone: 'gold',
            trace: '来源：' + prefix + '通关介质流年' + enSt.n + '（' + enSt.wx + '行' + (enOrb != null ? '，距' + targetLabel + ' ' + enOrb.toFixed(1) + '°' : '') + '）切入通道，承接' + ((nanSt && nanSt.wx) || '难') + '势转输' + targetLabel,
            highlightStars: ['transit:' + enId, 'natal:' + targetId],
            highlightPalaces: [targetZhi],
            highlightArcKeys: nanId ? ['tg:' + nanId + '->' + enId + '->' + targetId] : ['tr:' + enId + '->' + targetId + ':' + enAsp]
          });
        }
      }
    }

    // 2. 多星叠加 (multi_stack)
    if (events.length >= 2 && act >= 3.6) {
      var stArr = ['natal:' + targetId];
      var arcArr = [];
      var names = [];
      events.slice(0, 3).forEach(function (e) {
        if (e.starId) {
          stArr.push('transit:' + e.starId);
          var info = starInfo(e.starId);
          if (info) names.push(info.n + ' ' + (e.w || 0).toFixed(1));
          arcArr.push(e.hitLord
            ? ('tr:' + e.starId + '->' + targetId + ':' + (e.isOpp ? 'opp' : 'conj'))
            : ('tr:' + e.starId + '->gong:' + (e.zhi != null ? e.zhi : targetZhi) + ':' + (e.isOpp ? 'chong' : 'shou')));
        }
      });
      var mixedNoTg = !tg && sup >= 1.2 && prs >= 1.2;
      addCand({
        id: 'force:multi_stack:' + trackKey,
        text: mixedNoTg ? FORCE_PRIMITIVES.multi_stack.altText : FORCE_PRIMITIVES.multi_stack.text,
        layer: 'force',
        salience: (act >= 5.5 ? 8.1 : 7.5) - secondaryPenalty,
        tone: 'zi',
        trace: '来源：' + prefix + '本月 ' + events.length + ' 路星历向量集中注入' + targetLabel + '（' + names.join(' + ') + '），总活跃通量 ' + act.toFixed(1),
        highlightStars: stArr,
        highlightPalaces: [targetZhi],
        highlightArcKeys: arcArr
      });
    }

    // 3. 逐条事件力学与元素原语
    events.slice(0, 3).forEach(function (e, idx) {
      var trSt = starInfo(e.starId);
      if (!trSt) return;
      var trWx = e.starWx || trSt.wx;
      var orb = extractOrb(e, targetStar);
      var orbStr = orb != null ? ('（距 ' + orb.toFixed(1) + '°）') : '';
      var isOpp = !!e.isOpp;
      var eZhi = e.zhi != null ? e.zhi : targetZhi;
      var arcKey = e.hitLord
        ? ('tr:' + trSt.id + '->' + targetId + ':' + (isOpp ? 'opp' : 'conj'))
        : ('tr:' + trSt.id + '->gong:' + (N.yongZhi != null ? N.yongZhi : eZhi) + ':' + (isOpp ? 'chong' : 'shou'));
      var evtStars = ['transit:' + trSt.id, 'natal:' + targetId];
      var evtPalaces = isOpp ? [eZhi, targetZhi] : [targetZhi];
      var w = typeof e.w === 'number' ? e.w : 1.5;
      var evtVerb = e.hitLord ? (isOpp ? '正冲' : '合度') : (isOpp ? '对冲' : '入宫填实');
      var evtTargetText = e.hitLord ? targetLabel : (gongLabel(N.chart, N.yongZhi != null ? N.yongZhi : eZhi) + '（' + targetLabel + '）');

      // 3a. 生克主力原语（跳过已由通关覆盖的首位恩/难重复，避免词云冗余；保留主压/主扶）
      var fCode = null, fTone = 'muted', fSal = 0;
      if (e.cat === 'nan' || WX_KE[trWx] === targetStar.wx) {
        fCode = 'nan_ke'; fTone = 'cinnabar'; fSal = Math.min(9.2, 4.5 + w);
        if (tg) fSal -= 2.2; // 通关月由「介质分流」居首
      } else if (e.cat === 'en' || WX_GEN[trWx] === targetStar.wx) {
        fCode = 'en_gen'; fTone = 'gold'; fSal = Math.min(9.0, 4.4 + w);
        if (tg) fSal -= 2.2;
      } else if (trWx === targetStar.wx) {
        fCode = 'bi_sync'; fTone = 'gold'; fSal = Math.min(8.0, 4.0 + w);
      } else if (WX_GEN[targetStar.wx] === trWx) {
        fCode = 'xie_out'; fTone = 'muted'; fSal = Math.min(7.2, 3.8 + w);
      } else if (WX_KE[targetStar.wx] === trWx) {
        fCode = 'cai_ctrl'; fTone = 'zi'; fSal = Math.min(7.2, 3.8 + w);
      }

      if (fCode && idx === 0) {
        var fp = FORCE_PRIMITIVES[fCode];
        var relHead = '';
        if (fCode === 'nan_ke') {
          relHead = WX_KE[trWx] === targetStar.wx
            ? (trWx + '克' + targetStar.wx)
            : (WX_KE[targetStar.wx] === trWx ? (targetStar.wx + '克' + trWx + '做功反向承压') : (trWx + '行对' + targetStar.wx + '行施压'));
        } else if (fCode === 'en_gen') {
          relHead = WX_GEN[trWx] === targetStar.wx
            ? (trWx + '生' + targetStar.wx)
            : (trWx + '行向' + targetStar.wx + '行增益');
        } else {
          relHead = trWx + '与' + targetStar.wx + '同位交互';
        }
        var relDesc = fCode === 'nan_ke'
          ? (relHead + (tg ? '，有介质分流缓冲' : '，无缓冲介质（托底 ' + sup.toFixed(1) + '，实压 ' + prs.toFixed(1) + '）'))
          : fCode === 'en_gen'
            ? (relHead + '，上游增益注入（托底 ' + sup.toFixed(1) + '）')
            : (relHead + '（权重 ' + w.toFixed(1) + '）');
        addCand({
          id: 'force:' + fCode + ':' + trackKey + ':' + trSt.id,
          text: fp.text,
          layer: 'force',
          salience: fSal - secondaryPenalty,
          tone: fTone,
          trace: '来源：' + prefix + '流年' + trSt.n + '（' + trWx + (e.cat === 'nan' ? '难' : e.cat === 'en' ? '恩' : '气') + '）' + evtVerb + evtTargetText + orbStr + '，' + relDesc,
          highlightStars: evtStars,
          highlightPalaces: evtPalaces,
          highlightArcKeys: [arcKey]
        });
      }

      // 3b. 留守 (still)
      if (e.isStill || e.still) {
        addCand({
          id: 'force:still:' + trackKey + ':' + trSt.id,
          text: FORCE_PRIMITIVES.still.text,
          layer: 'force',
          salience: 7.8 - secondaryPenalty - idx * 0.4,
          tone: e.cat === 'nan' ? 'cinnabar' : e.cat === 'en' ? 'gold' : 'zi',
          trace: '来源：' + prefix + '流年' + trSt.n + '本月于' + ZHI[eZhi] + '宫处于顺逆拐点「留守」态，视速度趋零，作用于' + targetLabel + '的场强持续蓄积',
          highlightStars: evtStars,
          highlightPalaces: [eZhi],
          highlightArcKeys: [arcKey]
        });
      }

      // 3c. 逆行 (retro)
      if (e.isRetro || e.retro) {
        addCand({
          id: 'force:retro:' + trackKey + ':' + trSt.id,
          text: FORCE_PRIMITIVES.retro.text,
          layer: 'force',
          salience: 7.1 - secondaryPenalty - idx * 0.4,
          tone: e.cat === 'nan' ? 'cinnabar' : 'zi',
          trace: '来源：' + prefix + '流年' + trSt.n + '当月处于逆行退度态，对' + targetLabel + '的作用向量由外扩转为内折并重历旧度',
          highlightStars: ['transit:' + trSt.id],
          highlightPalaces: [eZhi],
          highlightArcKeys: [arcKey]
        });
      }

      // 3d. 灼烧/伏日/晨夕见 (combust / hidden / morning / evening)
      var elong = extractSunElongation(e, trackMonth, N.chart);
      if (e.combust || (elong != null && elong <= 8.5)) {
        addCand({
          id: 'force:combust:' + trackKey + ':' + trSt.id,
          text: FORCE_PRIMITIVES.combust.text,
          layer: 'force',
          salience: 6.9 - secondaryPenalty,
          tone: 'cinnabar',
          trace: '来源：' + prefix + '流年' + trSt.n + '角距落入太阳强辐射灼烧区' + (elong != null ? '（距日 ' + elong.toFixed(1) + '°）' : '') + '，作用于' + targetLabel + '的独立信号受抑',
          highlightStars: ['transit:' + trSt.id, 'transit:ri'],
          highlightPalaces: [eZhi],
          highlightArcKeys: [arcKey]
        });
      } else if (e.hidden) {
        addCand({
          id: 'force:hidden:' + trackKey + ':' + trSt.id,
          text: FORCE_PRIMITIVES.hidden.text,
          layer: 'force',
          salience: 6.2 - secondaryPenalty,
          tone: 'muted',
          trace: '来源：' + prefix + '流年' + trSt.n + '贴近太阳伏藏区，对' + targetLabel + '的显化输出转入后台隐态',
          highlightStars: ['transit:' + trSt.id, 'transit:ri'],
          highlightPalaces: [eZhi],
          highlightArcKeys: [arcKey]
        });
      } else if (e.visibility === 'morning' || e.visibility === 'evening') {
        var vPrim = FORCE_PRIMITIVES[e.visibility];
        addCand({
          id: 'force:' + e.visibility + ':' + trackKey + ':' + trSt.id,
          text: vPrim.text,
          layer: 'force',
          salience: 5.4 - secondaryPenalty,
          tone: 'gold',
          trace: '来源：' + prefix + '流年' + trSt.n + '脱离日光遮蔽呈' + (e.visibility === 'morning' ? '晨见先导' : '夕见余波') + '显态，定向作用于' + targetLabel,
          highlightStars: ['transit:' + trSt.id, 'natal:' + targetId],
          highlightPalaces: [eZhi],
          highlightArcKeys: [arcKey]
        });
      }

      // 3e. 对冲张力 (opp) / 同位聚合 (conj) / 快星填实 (fill)
      if (isOpp && idx <= 1) {
        addCand({
          id: 'force:opp:' + trackKey + ':' + trSt.id,
          text: FORCE_PRIMITIVES.opp.text,
          layer: 'force',
          salience: (w >= 2.2 ? 6.6 : 5.7) - secondaryPenalty - idx * 0.4,
          tone: e.cat === 'en' ? 'zi' : 'cinnabar',
          trace: '来源：' + prefix + '流年' + trSt.n + '居' + gongLabel(N.chart, eZhi) + '与' + targetLabel + '所在' + gongLabel(N.chart, targetZhi) + '形成180°对向拉扯' + orbStr,
          highlightStars: evtStars,
          highlightPalaces: [eZhi, targetZhi],
          highlightArcKeys: [arcKey]
        });
      } else if (!isOpp && e.hitLord && (orb == null || orb <= 5.5) && idx === 0 && !tg) {
        addCand({
          id: 'force:conj:' + trackKey + ':' + trSt.id,
          text: (orb != null && orb <= 5.0) ? FORCE_PRIMITIVES.conj.altText : FORCE_PRIMITIVES.conj.text,
          layer: 'force',
          salience: 5.9 - secondaryPenalty,
          tone: e.cat === 'nan' ? 'cinnabar' : e.cat === 'en' ? 'gold' : 'zi',
          trace: '来源：' + prefix + '流年' + trSt.n + '与' + targetLabel + '同宫精准聚合' + orbStr + '，空间重合无衰减',
          highlightStars: evtStars,
          highlightPalaces: [targetZhi],
          highlightArcKeys: [arcKey]
        });
      }

      if (e.isFast && (trSt.id === 'ri' || trSt.id === 'huo' || trSt.id === 'jin') && idx <= 1) {
        addCand({
          id: 'force:fill:' + trackKey + ':' + trSt.id,
          text: FORCE_PRIMITIVES.fill.text,
          layer: 'force',
          salience: (e.hitLord ? 5.8 : 6.3) - secondaryPenalty - idx * 0.3,
          tone: e.cat === 'nan' ? 'cinnabar' : e.cat === 'en' ? 'gold' : 'zi',
          trace: '来源：' + prefix + '快星流年' + trSt.n + '过境' + (e.hitLord ? '合冲' + targetLabel : '填实' + gongLabel(N.chart, eZhi)) + orbStr + '，将潜伏势能推过显化阈值',
          highlightStars: evtStars,
          highlightPalaces: [eZhi],
          highlightArcKeys: [arcKey]
        });
      }

      // 3f. 行度速率 (slow / fast) 若显式传入
      if (e.speedState === 'slow' || e.speedState === 'fast') {
        var spPrim = FORCE_PRIMITIVES[e.speedState];
        addCand({
          id: 'force:' + e.speedState + ':' + trackKey + ':' + trSt.id,
          text: spPrim.text,
          layer: 'force',
          salience: 4.9 - secondaryPenalty,
          tone: spPrim.tone,
          trace: '来源：' + prefix + '流年' + trSt.n + '当月处于' + (e.speedState === 'slow' ? '迟行阻尼减速' : '疾行高速穿透') + '速率区间，作用于' + targetLabel,
          highlightStars: evtStars,
          highlightPalaces: [eZhi],
          highlightArcKeys: [arcKey]
        });
      }

      // 3g. Layer 2: 施力流年星的五行/四余/日月物理原语
      if (idx <= 1) {
        var elPrim = elementPrimitiveForStar(trSt.id, trWx);
        if (elPrim) {
          var elSal = (idx === 0 ? 6.7 : 5.9) + Math.min(0.8, w * 0.15) - secondaryPenalty;
          if ((N.isDay && trSt.id === 'ri') || (!N.isDay && trSt.id === 'yue')) elSal += 0.5;
          var targetEl = elementPrimitiveForStar(targetId, targetStar.wx);
          addCand({
            id: 'element:' + elPrim.code + ':' + trackKey + ':' + trSt.id,
            text: elPrim.text,
            layer: 'element',
            salience: elSal,
            tone: e.cat === 'nan' ? 'cinnabar' : e.cat === 'en' ? 'gold' : 'zi',
            trace: '来源：' + prefix + (e.cat === 'nan' ? '施压源' : e.cat === 'en' ? '增益源' : '引动源') +
              '流年' + trSt.n + '（' + (trSt.yu ? trSt.wx + '余' : trSt.wx + '行') + '）' + evtVerb +
              evtTargetText + orbStr + '，以' + elPrim.text + '质地作用于' + (targetEl ? targetEl.text : targetStar.wx + '行'),
            highlightStars: evtStars,
            highlightPalaces: evtPalaces,
            highlightArcKeys: [arcKey]
          });
        }
      }
    });

    // 4. 桥接中断 (bridge_break: 硬压无通关且无恩星托底)
    if (!tg && (trackMonth.quality === 'hard_press' || (prs >= 1.8 && sup < 0.6))) {
      var topNan = findEvtByCat('nan', null);
      var nanWxB = topNan ? (topNan.starWx || (starInfo(topNan.starId) && starInfo(topNan.starId).wx)) : null;
      var needMed = (nanWxB && WX_KE[nanWxB] === targetStar.wx) ? WX_GEN[nanWxB] : null;
      var bbArcs = topNan && topNan.starId
        ? ['tr:' + topNan.starId + '->' + targetId + ':' + (topNan.isOpp ? 'opp' : 'conj')]
        : [];
      addCand({
        id: 'force:bridge_break:' + trackKey,
        text: FORCE_PRIMITIVES.bridge_break.text,
        layer: 'force',
        salience: 6.5 - secondaryPenalty,
        tone: 'cinnabar',
        trace: '来源：' + prefix + targetLabel + '（' + targetStar.wx + '行）受压实值 ' + prs.toFixed(1) + '，盘中缺' + (needMed ? needMed + '行' : '恩星') + '中间介质转译（托底 ' + sup.toFixed(1) + '）',
        highlightStars: topNan && topNan.starId ? ['transit:' + topNan.starId, 'natal:' + targetId] : ['natal:' + targetId],
        highlightPalaces: [targetZhi],
        highlightArcKeys: bbArcs
      });
    }

    // 5. 入垣锁定 (dignity_lock)
    if (targetStar.yuan) {
      addCand({
        id: 'force:dignity_lock:' + trackKey + ':' + targetId,
        text: FORCE_PRIMITIVES.dignity_lock.text,
        layer: 'force',
        salience: (act >= 1.5 ? 4.9 : 4.2) - secondaryPenalty,
        tone: 'gold',
        trace: '来源：' + prefix + targetLabel + '原局入垣于' + gongLabel(N.chart, targetZhi) + '，本位坐标系通道阻抗最低',
        highlightStars: ['natal:' + targetId],
        highlightPalaces: [targetZhi],
        highlightArcKeys: []
      });
    }

    // 6. 目标星自身 Layer 2 物理质地（基底/受压受生对照）
    var selfEl = elementPrimitiveForStar(targetId, targetStar.wx);
    if (selfEl) {
      var selfSal = (trackKey === 'star' ? (act >= 1.5 ? 6.2 : 4.4) : 4.8);
      var dnNote = '';
      if (targetId === 'ri') {
        selfSal += N.isDay ? 0.7 : -0.3;
        dnNote = N.isDay ? '；昼生得时权重增强' : '；夜生权重收敛';
      } else if (targetId === 'yue') {
        selfSal += !N.isDay ? 0.7 : -0.3;
        dnNote = !N.isDay ? '；夜生得时权重增强' : '；昼生权重收敛';
      } else if (N.dayNightFactor != null && trackKey === 'star') {
        dnNote = N.dayNightFactor > 1 ? '；昼夜得时加权' : (N.dayNightFactor < 1 ? '；昼夜权重收敛' : '');
      }
      var selfTone = trackDirection(trackMonth) === 'press' ? 'cinnabar' : (trackDirection(trackMonth) === 'support' ? 'gold' : 'muted');
      addCand({
        id: 'element:' + selfEl.code + ':' + trackKey + ':target',
        text: selfEl.text,
        layer: 'element',
        salience: selfSal,
        tone: selfTone,
        trace: '来源：' + prefix + targetLabel + '（' + targetStar.wx + '行）原局落' + gongLabel(N.chart, targetZhi) + '，构成当前轨道的' + selfEl.text + '基底载波' + dnNote,
        highlightStars: ['natal:' + targetId],
        highlightPalaces: [targetZhi],
        highlightArcKeys: N.yongZhi != null ? ['track:' + targetId + '->gong:' + N.yongZhi] : []
      });
    }
  }

  function buildTopologyAndLimitCandidates(N, addCand) {
    var yongGong = (N.chart && N.yongZhi != null) ? N.chart.gongs[N.yongZhi] : null;
    var tiGong = (N.chart && N.tiZhi != null) ? N.chart.gongs[N.tiZhi] : null;
    var pDir = trackDirection(N.palaceMonth);
    var sDir = trackDirection(N.starMonth);
    var pTone = pDir === 'press' ? 'cinnabar' : (pDir === 'support' ? 'gold' : (pDir === 'mixed' ? 'zi' : 'muted'));

    var ytArc = (N.yongZhi != null && N.tiZhi != null && N.yongZhi !== N.tiZhi)
      ? ['yt:gong:' + N.yongZhi + '->gong:' + N.tiZhi]
      : [];

    // 1. 焦点用宫或六亲主拓扑界面
    var primaryTopo = null;
    var primaryTrace = '';
    var primaryStars = ['natal:' + N.palaceTargetId];
    if (N.starTargetId && N.starTargetStar && N.starTargetStar.zhi === N.yongZhi) {
      primaryStars.push('natal:' + N.starTargetId);
    }
    if (N.topicKey === 'liuqin' || N.topicKey === 'parents' || N.topicKey === 'siblings' || N.topicKey === 'spouse' || N.topicKey === 'children') {
      var rk = N.topicKey === 'liuqin' ? (N.relativeKey || 'parents') : N.topicKey;
      primaryTopo = TOPOLOGY_PRIMITIVES['liuqin:' + rk] || topologyForHouse(yongGong ? yongGong.k : 0);
      primaryTrace = '来源：宫轨·六亲主界面落' + gongLabel(N.chart, N.yongZhi) + '（' + N.palaceLabel + '）' +
        (N.starTargetId ? '并参星轨' + N.starLabel : '') + '，构成当前结构拓扑端口';
    } else {
      primaryTopo = topologyForHouse(yongGong ? yongGong.k : (resolveTopicDefaultPalaceK(N.topicKey, N.relativeKey) || 0));
      primaryTrace = '来源：宫轨·用宫为' + gongLabel(N.chart, N.yongZhi) + '（' + N.palaceLabel + '），构成当前专题外缘输入界面';
    }
    addCand({
      id: 'topology:' + primaryTopo.code + ':yong',
      text: primaryTopo.text,
      layer: 'topology',
      salience: 7.4,
      tone: pTone,
      trace: primaryTrace,
      highlightStars: primaryStars,
      highlightPalaces: N.yongZhi != null ? [N.yongZhi] : [],
      highlightArcKeys: ytArc
    });

    // 2. 体用传导：异宫「跨宫传导」+ 体宫界面 / 同宫「本位承压」
    if (N.yongZhi != null && N.tiZhi != null) {
      if (N.yongZhi !== N.tiZhi) {
        var tiTopo = topologyForHouse(tiGong ? tiGong.k : 0);
        addCand({
          id: 'topology:' + tiTopo.code + ':ti',
          text: tiTopo.text,
          layer: 'topology',
          salience: 6.2,
          tone: pDir === 'press' ? 'cinnabar' : 'zi',
          trace: '来源：宫轨·体位落' + gongLabel(N.chart, N.tiZhi) + '，' + N.palaceLabel + '实际承压与通量最终沉淀于此界面',
          highlightStars: ['natal:' + N.palaceTargetId],
          highlightPalaces: [N.tiZhi],
          highlightArcKeys: ytArc
        });
        addCand({
          id: 'topology:yt:cross',
          text: TOPOLOGY_PRIMITIVES['yt:cross'].text,
          layer: 'topology',
          salience: 6.1,
          tone: 'zi',
          trace: '来源：宫轨·用：' + gongLabel(N.chart, N.yongZhi) + '（' + primaryTopo.text + '）→ 体：' + gongLabel(N.chart, N.tiZhi) + '（' + tiTopo.text + '），外缘信号经' + N.palaceLabel + '跨宫传导',
          highlightStars: ['natal:' + N.palaceTargetId],
          highlightPalaces: [N.yongZhi, N.tiZhi],
          highlightArcKeys: ytArc
        });
      } else {
        addCand({
          id: 'topology:yt:local',
          text: TOPOLOGY_PRIMITIVES['yt:local'].text,
          layer: 'topology',
          salience: 6.2,
          tone: pDir === 'press' ? 'cinnabar' : 'zi',
          trace: '来源：宫轨·' + N.palaceLabel + '守于' + gongLabel(N.chart, N.yongZhi) + '，用宫与体宫同位重合，作用力直接沉淀于' + primaryTopo.text,
          highlightStars: ['natal:' + N.palaceTargetId],
          highlightPalaces: [N.yongZhi],
          highlightArcKeys: []
        });
      }
    }

    // 3. 双轨耦合原语（双轨同震 / 双轨分歧 / 单轨偏压）
    if (N.hasDualTrack && N.resonance && N.resonance !== 'quiet') {
      var pSum = summarizeTrackPolarity(N.palaceMonth, N.palaceLabel);
      var sSum = summarizeTrackPolarity(N.starMonth, N.starLabel || '星轨主星');
      var resStars = ['natal:' + N.palaceTargetId];
      if (N.starTargetId) resStars.push('natal:' + N.starTargetId);
      var pLead = N.palaceMonth && N.palaceMonth.events && N.palaceMonth.events[0];
      var sLead = N.starMonth && N.starMonth.events && N.starMonth.events[0];
      if (pLead && pLead.starId) resStars.push('transit:' + pLead.starId);
      if (sLead && sLead.starId) resStars.push('transit:' + sLead.starId);
      var resPalaces = [];
      if (N.yongZhi != null) resPalaces.push(N.yongZhi);
      if (N.starTargetStar && N.starTargetStar.zhi != null) resPalaces.push(N.starTargetStar.zhi);
      var resArcs = [];
      if (N.starTargetId && N.yongZhi != null) resArcs.push('track:' + N.starTargetId + '->gong:' + N.yongZhi);

      if (N.resonance === 'dual_split') {
        addCand({
          id: 'topology:track:dual_split',
          text: TOPOLOGY_PRIMITIVES['track:dual_split'].text,
          layer: 'topology',
          salience: 7.6,
          tone: 'zi',
          trace: '来源：双轨·宫轨' + pSum + '，而星轨' + sSum + '，两轨独立结算极性相反，呈双轨分歧',
          highlightStars: resStars,
          highlightPalaces: resPalaces,
          highlightArcKeys: resArcs
        });
      } else if (N.resonance === 'dual_sync') {
        var syncTone = (pDir === 'press' && sDir === 'press') ? 'cinnabar' : ((pDir === 'support' && sDir === 'support') ? 'gold' : 'zi');
        addCand({
          id: 'topology:track:dual_sync',
          text: TOPOLOGY_PRIMITIVES['track:dual_sync'].text,
          layer: 'topology',
          salience: 7.3,
          tone: syncTone,
          trace: '来源：双轨·宫轨' + pSum + '，同时星轨' + sSum + '，两轨同月显动同向，呈双轨同震',
          highlightStars: resStars,
          highlightPalaces: resPalaces,
          highlightArcKeys: resArcs
        });
      } else if (N.resonance === 'palace_only' || N.resonance === 'star_only') {
        var activeSide = N.resonance === 'palace_only' ? ('宫轨' + pSum) : ('星轨' + sSum);
        var quietSide = N.resonance === 'palace_only' ? ('星轨' + (N.starLabel || '主星') + '平缓') : ('宫轨' + N.palaceLabel + '平缓');
        addCand({
          id: 'topology:track:single_bias',
          text: TOPOLOGY_PRIMITIVES['track:single_bias'].text,
          layer: 'topology',
          salience: 4.5,
          tone: 'muted',
          trace: '来源：双轨·' + activeSide + '，而' + quietSide + '，仅单侧显动呈单轨偏压',
          highlightStars: resStars,
          highlightPalaces: resPalaces,
          highlightArcKeys: resArcs
        });
      }
    }

    // 4. 四专题专属双轨界面原语
    if (N.topicKey === 'qi' && N.starTargetId) {
      addCand({
        id: 'topology:topic:qi_star',
        text: TOPOLOGY_PRIMITIVES['topic:qi_star'].text,
        layer: 'topology',
        salience: sDir !== 'quiet' ? 5.6 : 4.1,
        tone: sDir === 'press' ? 'cinnabar' : (sDir === 'support' ? 'gold' : 'muted'),
        trace: '来源：星轨·' + (N.male ? '男命' : '女命') + '自然对偶核为' + N.starLabel + '，落' + gongLabel(N.chart, N.starTargetStar && N.starTargetStar.zhi),
        highlightStars: ['natal:' + N.starTargetId],
        highlightPalaces: N.starTargetStar && N.starTargetStar.zhi != null ? [N.starTargetStar.zhi] : [],
        highlightArcKeys: N.yongZhi != null ? ['track:' + N.starTargetId + '->gong:' + N.yongZhi] : []
      });
    } else if (N.topicKey === 'cai') {
      var fsMode = N.subPalace && N.subPalace.flowStockMode;
      var caiSync = fsMode ? (fsMode === 'flow_stock_sync') : (N.resonance === 'dual_sync');
      var caiPrim = caiSync ? TOPOLOGY_PRIMITIVES['topic:cai_sync'] : TOPOLOGY_PRIMITIVES['topic:cai_split'];
      var tianZhi = N.chart && N.chart.houses && N.chart.houses[3] ? N.chart.houses[3].zhi : null;
      addCand({
        id: 'topology:' + caiPrim.code,
        text: caiPrim.text,
        layer: 'topology',
        salience: 5.5,
        tone: caiPrim.tone,
        trace: '来源：双轨·财帛流量池与田宅存量底座' + (caiSync ? '同步受力呈流存共振' : '负载分布异态呈流存分压'),
        highlightStars: N.starTargetId ? ['natal:' + N.palaceTargetId, 'natal:' + N.starTargetId] : ['natal:' + N.palaceTargetId],
        highlightPalaces: tianZhi != null ? [N.yongZhi, tianZhi] : [N.yongZhi],
        highlightArcKeys: []
      });
    } else if (N.topicKey === 'zi' && N.starTargetId) {
      addCand({
        id: 'topology:topic:zi_star',
        text: TOPOLOGY_PRIMITIVES['topic:zi_star'].text,
        layer: 'topology',
        salience: sDir !== 'quiet' ? 5.5 : 4.1,
        tone: sDir === 'press' ? 'cinnabar' : (sDir === 'support' ? 'gold' : 'muted'),
        trace: '来源：星轨·子息衍生通道取' + N.starLabel + '（落' + gongLabel(N.chart, N.starTargetStar && N.starTargetStar.zhi) + '），独立核算生克通量',
        highlightStars: ['natal:' + N.starTargetId],
        highlightPalaces: N.starTargetStar && N.starTargetStar.zhi != null ? [N.starTargetStar.zhi] : [],
        highlightArcKeys: N.yongZhi != null ? ['track:' + N.starTargetId + '->gong:' + N.yongZhi] : []
      });
    } else if (N.topicKey === 'lu') {
      var shBits = [];
      if (N.natalShensha && N.natalShensha.luxun && N.natalShensha.luxun.zhi != null) {
        shBits.push('本命禄勋落' + ZHI[N.natalShensha.luxun.zhi] + '宫');
      }
      if (N.natalShensha && N.natalShensha.keming && N.natalShensha.keming.starId) {
        var kmSt = starInfo(N.natalShensha.keming.starId);
        if (kmSt) shBits.push('本命科名星为' + kmSt.n);
      }
      if (N.annualShensha && N.annualShensha.suijia && N.annualShensha.suijia.zhi != null) {
        shBits.push('流年岁驾居' + ZHI[N.annualShensha.suijia.zhi] + '宫');
      }
      addCand({
        id: 'topology:topic:lu_star',
        text: TOPOLOGY_PRIMITIVES['topic:lu_star'].text,
        layer: 'topology',
        salience: sDir !== 'quiet' ? 5.6 : 4.3,
        tone: sDir === 'press' ? 'cinnabar' : 'gold',
        trace: '来源：星轨·' + (N.isDay ? '昼生重太阳木星' : '夜生重官禄主与木星') + (shBits.length ? '（' + shBits.join('，') + '）' : '') + '，构成公域权衡界面',
        highlightStars: N.starTargetId ? ['natal:' + N.starTargetId] : ['natal:' + N.palaceTargetId],
        highlightPalaces: N.starTargetStar && N.starTargetStar.zhi != null ? [N.starTargetStar.zhi] : [N.yongZhi],
        highlightArcKeys: N.starTargetId && N.yongZhi != null ? ['track:' + N.starTargetId + '->gong:' + N.yongZhi] : []
      });
    }

    // 5. 身宫体感锚点叠加
    if (N.chart && N.chart.shen && (N.chart.shen.zhi === N.yongZhi || N.chart.shen.zhi === N.tiZhi)) {
      addCand({
        id: 'topology:overlay:shen',
        text: TOPOLOGY_PRIMITIVES['overlay:shen'].text,
        layer: 'topology',
        salience: 4.8,
        tone: 'zi',
        trace: '来源：宫轨·身宫（太阴所在' + gongLabel(N.chart, N.chart.shen.zhi) + '）与当前受力宫位重合，叠加体感锚点',
        highlightStars: ['natal:yue'],
        highlightPalaces: [N.chart.shen.zhi],
        highlightArcKeys: []
      });
    }

    // 6. 大限背景宫位 & 交限/双限交会
    if (N.daxian && N.daxian.zhi != null) {
      if (N.daxian.isTransition) {
        addCand({
          id: 'force:limit_shift:' + N.daxian.zhi,
          text: FORCE_PRIMITIVES.limit_shift.text,
          layer: 'force',
          salience: 6.7,
          tone: 'zi',
          trace: '来源：宫轨·洞微大限行至' + gongLabel(N.chart, N.daxian.zhi) + '交界区间，十年底层坐标系进入边界切换',
          highlightStars: N.daxian.lord ? ['natal:' + N.daxian.lord] : [],
          highlightPalaces: [N.daxian.zhi],
          highlightArcKeys: N.xiaoxian && N.xiaoxian.zhi != null ? ['limit:' + N.daxian.zhi + '->' + N.xiaoxian.zhi + ':shift'] : []
        });
      }
      if (N.xiaoxian && N.xiaoxian.zhi != null) {
        var limAsp = palaceAspectCode(N.daxian.zhi, N.xiaoxian.zhi);
        if (limAsp === 'shou' || limAsp === 'chong') {
          addCand({
            id: 'force:limit_sync:' + limAsp,
            text: limAsp === 'shou' ? FORCE_PRIMITIVES.limit_sync.text : FORCE_PRIMITIVES.limit_sync.altText,
            layer: 'force',
            salience: 6.1,
            tone: 'zi',
            trace: '来源：宫轨·洞微大限（' + gongLabel(N.chart, N.daxian.zhi) + '）与流年小限（' + gongLabel(N.chart, N.xiaoxian.zhi) + '）呈' + (limAsp === 'shou' ? '同宫叠合' : '对宫对轴'),
            highlightStars: [],
            highlightPalaces: [N.daxian.zhi, N.xiaoxian.zhi],
            highlightArcKeys: ['limit:' + N.daxian.zhi + '->' + N.xiaoxian.zhi + ':' + limAsp]
          });
        } else if (limAsp === 'sanhe') {
          addCand({
            id: 'force:sanhe:limit',
            text: FORCE_PRIMITIVES.sanhe.text,
            layer: 'force',
            salience: 4.5,
            tone: 'muted',
            trace: '来源：宫轨·洞微大限（' + gongLabel(N.chart, N.daxian.zhi) + '）与流年小限（' + gongLabel(N.chart, N.xiaoxian.zhi) + '）呈120°三合回路联动',
            highlightStars: [],
            highlightPalaces: [N.daxian.zhi, N.xiaoxian.zhi],
            highlightArcKeys: []
          });
        }
      }
      if (N.daxian.zhi !== N.yongZhi && N.daxian.zhi !== N.tiZhi) {
        var dxTopo = topologyForHouse(N.daxian.houseK != null ? N.daxian.houseK : N.daxian.house);
        addCand({
          id: 'topology:' + dxTopo.code + ':daxian',
          text: dxTopo.text,
          layer: 'topology',
          salience: 3.8,
          tone: 'muted',
          trace: '来源：宫轨·洞微大限背景落' + gongLabel(N.chart, N.daxian.zhi) + '，构成十年周期基底拓扑',
          highlightStars: N.daxian.lord ? ['natal:' + N.daxian.lord] : [],
          highlightPalaces: [N.daxian.zhi],
          highlightArcKeys: []
        });
      }
    }
  }

  function buildLowSignalChips(N) {
    var chips = [];
    var sunZhi = N.palaceMonth && N.palaceMonth.sunZhi != null ? N.palaceMonth.sunZhi : null;
    var pAct = (N.palaceMonth && N.palaceMonth.activityScore) || 0;
    var sAct = (N.starMonth && N.starMonth.activityScore) || 0;
    var yongGong = (N.chart && N.yongZhi != null) ? N.chart.gongs[N.yongZhi] : null;
    var tiGong = (N.chart && N.tiZhi != null) ? N.chart.gongs[N.tiZhi] : null;

    // Chip 1 (Tier 3, force): 稳态推进
    chips.push({
      id: 'force:direct:baseline',
      text: FORCE_PRIMITIVES.direct.text,
      layer: 'force',
      tier: 3,
      tone: 'muted',
      trace: '来源：' + (N.hasDualTrack
        ? ('双轨·宫轨' + N.palaceLabel + '活跃 ' + pAct.toFixed(1) + '、星轨' + (N.starLabel || '主星') + '活跃 ' + sAct.toFixed(1) + '，均低于显动阈值，顺行稳态推进')
        : ('宫轨·' + (sunZhi != null ? '本月太阳行经' + gongLabel(N.chart, sunZhi) + '，' : '') + N.palaceLabel + '无强星精确合冲（活跃 ' + pAct.toFixed(1) + '），顺行稳态推进')),
      highlightStars: sunZhi != null ? ['transit:ri', 'natal:' + N.palaceTargetId] : ['natal:' + N.palaceTargetId],
      highlightPalaces: cleanPalaces(sunZhi != null ? [sunZhi] : [N.yongZhi]),
      highlightArcKeys: []
    });

    // Chip 2 (Tier 3, topology): Topic / Focus Palace Interface
    var primaryTopo;
    if (N.topicKey === 'liuqin' || N.topicKey === 'parents' || N.topicKey === 'siblings' || N.topicKey === 'spouse' || N.topicKey === 'children') {
      var rk = N.topicKey === 'liuqin' ? (N.relativeKey || 'parents') : N.topicKey;
      primaryTopo = TOPOLOGY_PRIMITIVES['liuqin:' + rk] || topologyForHouse(yongGong ? yongGong.k : 0);
    } else {
      primaryTopo = topologyForHouse(yongGong ? yongGong.k : (resolveTopicDefaultPalaceK(N.topicKey, N.relativeKey) || 0));
    }
    chips.push({
      id: 'topology:' + primaryTopo.code + ':baseline',
      text: primaryTopo.text,
      layer: 'topology',
      tier: 3,
      tone: 'muted',
      trace: '来源：宫轨·当前基底界面为' + gongLabel(N.chart, N.yongZhi) + '（' + N.palaceLabel + '），本月无强星介入，仅作空间坐标对照',
      highlightStars: cleanStars(['natal:' + N.palaceTargetId]),
      highlightPalaces: cleanPalaces([N.yongZhi]),
      highlightArcKeys: []
    });

    // Chip 3 (Tier 3, topology): 本位承压 or 跨宫传导
    if (N.yongZhi != null && N.tiZhi != null) {
      var isSame = N.yongZhi === N.tiZhi;
      var ytPrim = isSame ? TOPOLOGY_PRIMITIVES['yt:local'] : TOPOLOGY_PRIMITIVES['yt:cross'];
      var tiTopo = topologyForHouse(tiGong ? tiGong.k : 0);
      chips.push({
        id: 'topology:' + ytPrim.code + ':baseline',
        text: ytPrim.text,
        layer: 'topology',
        tier: 3,
        tone: 'muted',
        trace: isSame
          ? ('来源：宫轨·' + N.palaceLabel + '守于' + gongLabel(N.chart, N.yongZhi) + '，用体同位构成静默基底')
          : ('来源：宫轨·用：' + gongLabel(N.chart, N.yongZhi) + '（' + primaryTopo.text + '）→ 体：' + gongLabel(N.chart, N.tiZhi) + '（' + tiTopo.text + '），保持常规跨宫结构路径'),
        highlightStars: cleanStars(['natal:' + N.palaceTargetId]),
        highlightPalaces: cleanPalaces(isSame ? [N.yongZhi] : [N.yongZhi, N.tiZhi]),
        highlightArcKeys: isSame ? [] : ['yt:gong:' + N.yongZhi + '->gong:' + N.tiZhi]
      });
    }

    return {
      chips: chips,
      lowSignal: true,
      lowSignalNote: LOW_SIGNAL_NOTE
    };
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
          trace: c.trace && c.trace.indexOf('来源：') === 0 ? c.trace : ('来源：' + (c.trace || '')),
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
        trace: c.trace,
        highlightStars: c.highlightStars,
        highlightPalaces: c.highlightPalaces,
        highlightArcKeys: c.highlightArcKeys
      };
    });

    return finalChips;
  }

  function synthesizePrimitives(ctx) {
    var N = normalizeContext(ctx);
    var pAct = (N.palaceMonth && N.palaceMonth.activityScore) || 0;
    var sAct = (N.starMonth && N.starMonth.activityScore) || 0;
    var pEvts = (N.palaceMonth && Array.isArray(N.palaceMonth.events)) ? N.palaceMonth.events : [];
    var sEvts = (N.starMonth && Array.isArray(N.starMonth.events)) ? N.starMonth.events : [];
    var allEvts = pEvts.concat(sEvts);

    var hasTongguan = !!((N.palaceMonth && N.palaceMonth.tongguan && N.palaceMonth.tongguan.active) ||
      (N.starMonth && N.starMonth.tongguan && N.starMonth.tongguan.active));
    var hasStill = allEvts.some(function (e) { return !!(e.isStill || e.still); });
    var hasRetro = allEvts.some(function (e) { return !!(e.isRetro || e.retro); });
    var hasStrongAspect = allEvts.some(function (e) { return (e.w || 0) >= 1.5; });

    // Low-signal / quiet month hard cap (2–3 Tier 3 baseline chips, NEVER pad to 6!)
    if (pAct < 1.5 && sAct < 1.5 && !hasTongguan && !hasStill && !hasRetro && !hasStrongAspect) {
      return buildLowSignalChips(N);
    }

    var pool = [];
    function addCand(c) { if (c && c.text) pool.push(c); }

    // 1. Palace track & Star track independent force + element extraction (NO cross-track cancellation!)
    var starPrimary = sAct > pAct + 0.4;
    buildTrackForceAndElementCandidates(
      N, 'palace', N.palaceMonth, N.palaceTargetId, N.palaceTargetStar, N.palaceLabel, starPrimary, addCand
    );
    if (N.starMonth && N.starTargetId && N.starTargetStar) {
      buildTrackForceAndElementCandidates(
        N, 'star', N.starMonth, N.starTargetId, N.starTargetStar, N.starLabel, !starPrimary, addCand
      );
    } else if (N.hasDualTrack && N.starTargetId && N.starTargetStar) {
      // Quiet star track baseline element carrier (e.g. Example 1 太阴 / Example 2 太阳)
      var stEl = elementPrimitiveForStar(N.starTargetId, N.starTargetStar.wx);
      if (stEl) {
        var dnStr = N.starTargetId === 'ri'
          ? (N.isDay ? '昼生得时作背景基准' : '夜生权重收敛')
          : (N.starTargetId === 'yue' ? (!N.isDay ? '夜生得时作背景基准' : '昼生权重收敛') : '作星轨背景基准');
        addCand({
          id: 'element:' + stEl.code + ':star:bg',
          text: stEl.text,
          layer: 'element',
          salience: 4.3,
          tone: (N.starTargetId === 'ri' && N.isDay) || (N.starTargetId === 'yue' && !N.isDay) ? 'gold' : 'muted',
          trace: '来源：星轨·' + N.starLabel + '原局落' + gongLabel(N.chart, N.starTargetStar.zhi) + '，本月未受强冲，' + dnStr,
          highlightStars: ['natal:' + N.starTargetId],
          highlightPalaces: N.starTargetStar.zhi != null ? [N.starTargetStar.zhi] : [],
          highlightArcKeys: N.yongZhi != null ? ['track:' + N.starTargetId + '->gong:' + N.yongZhi] : []
        });
      }
    }

    // 2. Topology + Dual-track coupling + Limit candidates
    buildTopologyAndLimitCandidates(N, addCand);

    // 3. Active-month floor safety: guarantee >= 6 distinct grounded chips covering all 3 layers
    var hasForce = pool.some(function (c) { return c.layer === 'force'; });
    if (!hasForce) {
      addCand({
        id: 'force:direct:active_floor',
        text: FORCE_PRIMITIVES.direct.text,
        layer: 'force',
        salience: 4.2,
        tone: 'muted',
        trace: '来源：宫轨·' + N.palaceLabel + '以常规顺行速率推进，作当前月度力学基线',
        highlightStars: ['natal:' + N.palaceTargetId],
        highlightPalaces: N.yongZhi != null ? [N.yongZhi] : [],
        highlightArcKeys: []
      });
    }
    var hasElem = pool.some(function (c) { return c.layer === 'element'; });
    if (!hasElem && N.palaceTargetStar) {
      var pe = elementPrimitiveForStar(N.palaceTargetId, N.palaceTargetStar.wx);
      if (pe) {
        addCand({
          id: 'element:' + pe.code + ':palace:floor',
          text: pe.text,
          layer: 'element',
          salience: 4.4,
          tone: 'muted',
          trace: '来源：宫轨·' + N.palaceLabel + '属' + N.palaceTargetStar.wx + '行，以' + pe.text + '质地承接当月通量',
          highlightStars: ['natal:' + N.palaceTargetId],
          highlightPalaces: [N.palaceTargetStar.zhi != null ? N.palaceTargetStar.zhi : N.yongZhi],
          highlightArcKeys: []
        });
      }
    }
    // If active month still has fewer than 6 unique texts, add subtle structural baselines from the real chart
    var uniqueTexts = {};
    pool.forEach(function (c) { uniqueTexts[c.text] = true; });
    if (Object.keys(uniqueTexts).length < 6) {
      if (!uniqueTexts[FORCE_PRIMITIVES.direct.text]) {
        addCand({
          id: 'force:direct:aux',
          text: FORCE_PRIMITIVES.direct.text,
          layer: 'force',
          salience: 3.6,
          tone: 'muted',
          trace: '来源：宫轨·' + N.palaceLabel + '背景行度保持顺行基线，衬托主引动信号',
          highlightStars: ['natal:' + N.palaceTargetId],
          highlightPalaces: N.yongZhi != null ? [N.yongZhi] : [],
          highlightArcKeys: []
        });
        uniqueTexts[FORCE_PRIMITIVES.direct.text] = true;
      }
      if (N.chart && N.chart.ming && N.chart.ming.zhi !== N.yongZhi && N.chart.ming.zhi !== N.tiZhi && Object.keys(uniqueTexts).length < 6) {
        var mingTopo = TOPOLOGY_PRIMITIVES['house:0'];
        if (!uniqueTexts[mingTopo.text]) {
          addCand({
            id: 'topology:house:0:aux',
            text: mingTopo.text,
            layer: 'topology',
            salience: 3.5,
            tone: 'muted',
            trace: '来源：宫轨·命宫（' + gongLabel(N.chart, N.chart.ming.zhi) + '）作为全盘本体载体坐标背景',
            highlightStars: N.chart.mingZhu ? ['natal:' + N.chart.mingZhu] : [],
            highlightPalaces: [N.chart.ming.zhi],
            highlightArcKeys: []
          });
          uniqueTexts[mingTopo.text] = true;
        }
      }
      if (N.chart && N.chart.shen && Object.keys(uniqueTexts).length < 6) {
        var shenPrim = TOPOLOGY_PRIMITIVES['overlay:shen'];
        if (!uniqueTexts[shenPrim.text]) {
          addCand({
            id: 'topology:overlay:shen:aux',
            text: shenPrim.text,
            layer: 'topology',
            salience: 3.4,
            tone: 'muted',
            trace: '来源：宫轨·身宫落' + gongLabel(N.chart, N.chart.shen.zhi) + '，作全盘体感锚点背景对照',
            highlightStars: ['natal:yue'],
            highlightPalaces: [N.chart.shen.zhi],
            highlightArcKeys: []
          });
          uniqueTexts[shenPrim.text] = true;
        }
      }
      if (N.chart && N.chart.mingZhu && Object.keys(uniqueTexts).length < 6) {
        var mzStar = N.chart.byId && N.chart.byId[N.chart.mingZhu];
        var mzEl = mzStar && elementPrimitiveForStar(mzStar.id, mzStar.wx);
        if (mzEl && !uniqueTexts[mzEl.text]) {
          addCand({
            id: 'element:' + mzEl.code + ':mingzhu:aux',
            text: mzEl.text,
            layer: 'element',
            salience: 3.3,
            tone: 'muted',
            trace: '来源：宫轨·命主' + mzStar.n + '（' + mzStar.wx + '行）构成全盘本体载波基质',
            highlightStars: ['natal:' + mzStar.id],
            highlightPalaces: [mzStar.zhi],
            highlightArcKeys: []
          });
        }
      }
    }

    var finalChips = assignTiersAndCap(pool);
    return {
      chips: finalChips,
      lowSignal: false,
      lowSignalNote: ''
    };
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
    synthesizePrimitives: synthesizePrimitives
  };

  if (isNode) module.exports = api;
  else root.QZ_LEXICON = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
