/* =========================================================
   《星平会海》交互演道台 · 数据集（xp-data.js）
   ---------------------------------------------------------
   设计约束：
     1. 剔除全部排盘起例、手算口诀、掌诀与历法换算练习；
     2. 聚焦理法内化、边界试错、星平同构、逆向破案、倒限排雷与诸家辩析；
     3. 每条 ref 均精确对应 data/guji/xing-ping-hui-hai.json 的真实 slug 与 id。

   UMD：浏览器挂 window.XP_DATA，Node 下 module.exports 直接导出。
   ========================================================= */
(function (root) {
  'use strict';

  var isNode = typeof module !== 'undefined' && module.exports;

  var SURGERY_BAZI = [
    {
      id: 'zhengguan',
      name: '正官格 · 忌伤怕混',
      pattern: '正官格',
      subtitle: '甲木生酉月，官星清纯',
      pillars: [
        { pos: '年', gan: '戊', zhi: '辰', role: '财星生官' },
        { pos: '月', gan: '辛', zhi: '酉', role: '提纲正官' },
        { pos: '日', gan: '甲', zhi: '寅', role: '日主得禄' },
        { pos: '时', gan: '丙', zhi: '寅', role: '身强任官' }
      ],
      dayMaster: '甲',
      corePos: 1, // 月柱辛酉
      breakGoal: '先当「破局者」：只投放一个干支，把清纯的正官格彻底打坏。',
      rescueGoal: '角色反转：现在你是「救兵」，再动一枚干支把破掉的正官格救活。',
      candidates: [
        { id: 'ding', gan: '丁', zhi: '卯', label: '丁卯', tag: '伤官', wx: '火', desc: '伤官见官，直克辛金' },
        { id: 'geng', gan: '庚', zhi: '申', label: '庚申', tag: '七煞', wx: '金', desc: '官煞混杂，攻身太急' },
        { id: 'gui', gan: '癸', zhi: '亥', label: '癸亥', tag: '正印', wx: '水', desc: '制伤护官，泄金生身' },
        { id: 'yi', gan: '乙', zhi: '巳', label: '乙巳', tag: '劫财', wx: '木', desc: '乙庚相合，羁绊七煞' },
        { id: 'wu', gan: '戊', zhi: '子', label: '戊子', tag: '偏财', wx: '土', desc: '财生官旺，不伤官体' },
        { id: 'ji', gan: '己', zhi: '未', label: '己未', tag: '正财', wx: '土', desc: '合甲生官，助官有情' }
      ],
      breakIds: ['ding', 'geng'],
      rescueByBreak: {
        ding: ['gui'],
        geng: ['yi', 'ding']
      },
      breakNotes: {
        ding: '伤官丁火透出，直接冲克提纲辛金正官，贵气受损，清纯之局立破。',
        geng: '庚申七煞介入，与原本辛酉正官混杂，变成「官煞混杂」，甲木受夹击。'
      },
      rescueNotes: {
        gui: '癸水正印透出：一方面制伏丁火伤官，另一方面化辛金官星生扶甲木，「伤官见官，印运不妨」。',
        yi: '乙木劫财合住庚金七煞（乙庚合），去煞留官，正官恢复清纯。',
        ding: '虽见庚申混杂，火乡丙丁可制伏七煞暴气，使之不致直伤甲木。'
      },
      refs: [
        { slug: '119', id: '119-001', title: '正官格', quote: '夫正官者，六格之正气。忠信之尊名，虽治国齐家之道，只喜一位。多则论煞，不宜入格。惟月内有官星者为正。时上兼有财星者，真贵人也。但怕冲，忌见伤官七煞。' },
        { slug: '133', id: '133-007', title: '伤官说', quote: '伤官见官，印运不妨。' }
      ]
    },
    {
      id: 'yinsou',
      name: '印绶格 · 财坏比护',
      pattern: '印绶格',
      subtitle: '甲日子月，癸水正印当令',
      pillars: [
        { pos: '年', gan: '壬', zhi: '申', role: '长生生印' },
        { pos: '月', gan: '癸', zhi: '子', role: '提纲正印' },
        { pos: '日', gan: '甲', zhi: '寅', role: '日主有根' },
        { pos: '时', gan: '庚', zhi: '午', role: '官煞生印' }
      ],
      dayMaster: '甲',
      corePos: 1,
      breakGoal: '直击印绶格的死穴：投放一枚干支，坏掉月令子中癸水用神。',
      rescueGoal: '印绶已被财星克伤：投放一枚干支，让癸水免于破灭。',
      candidates: [
        { id: 'ji', gan: '己', zhi: '未', label: '己未', tag: '正财', wx: '土', desc: '正财直克癸水正印' },
        { id: 'wu', gan: '戊', zhi: '戌', label: '戊戌', tag: '偏财', wx: '土', desc: '厚土截水，财伤印绶' },
        { id: 'jia', gan: '甲', zhi: '卯', label: '甲卯', tag: '比肩', wx: '木', desc: '比肩制土，护卫癸水' },
        { id: 'yi', gan: '乙', zhi: '亥', label: '乙亥', tag: '劫财', wx: '木', desc: '木气疏土，解财坏印' },
        { id: 'xin', gan: '辛', zhi: '酉', label: '辛酉', tag: '正官', wx: '金', desc: '官生印绶，顺势相滋' },
        { id: 'ding', gan: '丁', zhi: '巳', label: '丁巳', tag: '伤官', wx: '火', desc: '火生土旺，暗助财势' }
      ],
      breakIds: ['ji', 'wu'],
      rescueByBreak: {
        ji: ['jia', 'yi'],
        wu: ['jia', 'yi']
      },
      breakNotes: {
        ji: '己土正财直接克坏月令子中癸水正印，这正是卷十《格局生死引用》点名的「甲日以子中癸水为用，大忌己土财乡」。',
        wu: '戊戌燥土偏财克截癸水，印绶根基受创，庇荫断绝。'
      },
      rescueNotes: {
        jia: '甲木比肩透出，回制己/戊土财星，使土不敢贪克癸水——「若柱中又见甲木，则土财受制，癸水不死」。',
        yi: '乙木劫财疏通厚土，分担财势，间接护住癸水印绶。'
      },
      refs: [
        { slug: '133', id: '133-002', title: '格局生死引用', quote: '如甲日以子中癸水为用，大忌己土财乡。若柱中又见甲木，则土财受制，癸水不死。' },
        { slug: '120', id: '120-001', title: '印绶格', quote: '大忌柱中，财伤印绶，如行运去财便发，比劫去财。' }
      ]
    },
    {
      id: 'zhengcai',
      name: '正财格 · 劫夺官护',
      pattern: '正财格',
      subtitle: '丙火生酉月，财星藏而身强',
      pillars: [
        { pos: '年', gan: '戊', zhi: '午', role: '食神帮身' },
        { pos: '月', gan: '辛', zhi: '酉', role: '提纲正财' },
        { pos: '日', gan: '丙', zhi: '寅', role: '日主得气' },
        { pos: '时', gan: '己', zhi: '亥', role: '伤官生财' }
      ],
      dayMaster: '丙',
      corePos: 1,
      breakGoal: '破坏「藏财丰厚、身强任财」的平衡：让辛金正财遭遇分夺。',
      rescueGoal: '比劫已经入局夺财：再放一枚干支，或镇住劫财，或转化火气护财。',
      candidates: [
        { id: 'ding', gan: '丁', zhi: '巳', label: '丁巳', tag: '劫财', wx: '火', desc: '劫财帮凶，直夺辛财' },
        { id: 'bing', gan: '丙', zhi: '午', label: '丙午', tag: '比肩羊刃', wx: '火', desc: '比肩羊刃，分夺财星' },
        { id: 'gui', gan: '癸', zhi: '亥', label: '癸亥', tag: '正官', wx: '水', desc: '官星制劫，财旺生官' },
        { id: 'ren', gan: '壬', zhi: '子', label: '壬子', tag: '七煞', wx: '水', desc: '煞制火劫，反成威权' },
        { id: 'wu', gan: '戊', zhi: '辰', label: '戊辰', tag: '食神', wx: '土', desc: '泄火生金，通关护财' },
        { id: 'jia', gan: '甲', zhi: '卯', label: '甲卯', tag: '偏印', wx: '木', desc: '木再生火，火愈旺夺金' }
      ],
      breakIds: ['ding', 'bing'],
      rescueByBreak: {
        ding: ['gui', 'ren', 'wu'],
        bing: ['gui', 'ren', 'wu']
      },
      breakNotes: {
        ding: '丁巳劫财临旺，与丙火齐争辛酉正财，正如《格局生死》所忌「正财偏财，见比有分夺劫财羊刃」。',
        bing: '丙午羊刃重见，火炽金熔，财星受猛烈分夺。'
      },
      rescueNotes: {
        gui: '癸水正官透出，财旺生官、官制劫火，护财且显贵。',
        ren: '壬子水势制伏炎火劫刃，守住辛酉财根。',
        wu: '戊辰湿土食神泄火气以生辛金，变夺财为生财之源。'
      },
      refs: [
        { slug: '121', id: '121-001', title: '正财格', quote: '运行比劫分财，惟恐命元伤尽。运行遇此，乃为灾祸。……所谓逢财看煞是也，见官尤妙，藏财露官者，当作贵推。' },
        { slug: '133', id: '133-001', title: '格局生死引用', quote: '正财偏财，见比有分夺劫财羊刃，又见岁运冲合必死。' }
      ]
    },
    {
      id: 'shishen',
      name: '食神格 · 枭夺财制',
      pattern: '食神格',
      subtitle: '甲木见丙火食神，喜财吐秀',
      pillars: [
        { pos: '年', gan: '戊', zhi: '申', role: '财星泄秀' },
        { pos: '月', gan: '丙', zhi: '寅', role: '食神透出' },
        { pos: '日', gan: '甲', zhi: '午', role: '日主通火' },
        { pos: '时', gan: '己', zhi: '巳', role: '财局护食' }
      ],
      dayMaster: '甲',
      corePos: 1,
      breakGoal: '找到食神格最怕的克星，让丙火食神骤然失色。',
      rescueGoal: '食神已遭偏印倒食压制：投入一枚干支「去枭护食」。',
      candidates: [
        { id: 'ren', gan: '壬', zhi: '子', label: '壬子', tag: '偏印（枭）', wx: '水', desc: '倒食夺食，直冲丙午' },
        { id: 'wu', gan: '戊', zhi: '戌', label: '戊戌', tag: '偏财', wx: '土', desc: '偏财制枭，救出食神' },
        { id: 'ji', gan: '己', zhi: '未', label: '己未', tag: '正财', wx: '土', desc: '厚土挡水，财旺生金' },
        { id: 'geng', gan: '庚', zhi: '申', label: '庚申', tag: '七煞', wx: '金', desc: '食神本制煞，但生壬水' },
        { id: 'ding', gan: '丁', zhi: '卯', label: '丁卯', tag: '伤官', wx: '火', desc: '木火叠加，反混食伤' },
        { id: 'yi', gan: '乙', zhi: '亥', label: '乙亥', tag: '劫财', wx: '木', desc: '助木泄水，难挡壬冲' }
      ],
      breakIds: ['ren'],
      rescueByBreak: {
        ren: ['wu', 'ji']
      },
      breakNotes: {
        ren: '壬子偏印（倒食）骤入，既克月干丙火，又冲日支午火，正是「食神忌印绶」「偏印克食神，非贫夭寿」。'
      },
      rescueNotes: {
        wu: '戊土偏财当头截制壬水枭神，令其无法夺食，且食神生财一气流通。',
        ji: '己土财星制水护丙，虽不如戊土直接，亦能缓解枭神夺食之急。'
      },
      refs: [
        { slug: '122', id: '122-001', title: '食神格', quote: '食神惟提纲有者要身旺，食神旺有财星。四柱忌印绶官煞，比肩羊刃为祸。' },
        { slug: '108', id: '108-001', title: '金玉赋', quote: '或逢偏印克食神，非贫夭寿。' }
      ]
    },
    {
      id: 'shayin',
      name: '煞印格 · 财破比救',
      pattern: '煞印格',
      subtitle: '甲木申月七煞重，全赖癸壬印星化煞',
      pillars: [
        { pos: '年', gan: '庚', zhi: '申', role: '七煞重重' },
        { pos: '月', gan: '壬', zhi: '申', role: '偏印化煞' },
        { pos: '日', gan: '甲', zhi: '辰', role: '日主偏弱' },
        { pos: '时', gan: '癸', zhi: '酉', role: '官印相随' }
      ],
      dayMaster: '甲',
      corePos: 1,
      breakGoal: '切断化煞之桥：让七煞与印绶从「相生」退回「攻身」。',
      rescueGoal: '印绶已被财星破坏：放一枚干支，重新扶身并打掉破印之财。',
      candidates: [
        { id: 'wu', gan: '戊', zhi: '戌', label: '戊戌', tag: '偏财', wx: '土', desc: '财来破印，反党七煞' },
        { id: 'ji', gan: '己', zhi: '未', label: '己未', tag: '正财', wx: '土', desc: '财坏印绶，煞失转化' },
        { id: 'jia', gan: '甲', zhi: '寅', label: '甲寅', tag: '比肩禄', wx: '木', desc: '比肩制财，助身扛煞' },
        { id: 'yi', gan: '乙', zhi: '卯', label: '乙卯', tag: '劫财羊刃', wx: '木', desc: '羊刃敌煞，兼制财土' },
        { id: 'xin', gan: '辛', zhi: '酉', label: '辛酉', tag: '正官', wx: '金', desc: '官煞更重，印弱难化' },
        { id: 'bing', gan: '丙', zhi: '午', label: '丙午', tag: '食神', wx: '火', desc: '火虽制煞，但生土助财' }
      ],
      breakIds: ['wu', 'ji'],
      rescueByBreak: {
        wu: ['jia', 'yi'],
        ji: ['jia', 'yi']
      },
      breakNotes: {
        wu: '戊戌偏财克伤壬癸水之印绶，同时土又生金助起庚申七煞——「煞旺财旺破印，反起凶而不吉」。',
        ji: '己未财星坏印，让七煞失去印绶缓冲，直逼弱木日主。'
      },
      rescueNotes: {
        jia: '甲寅比肩既制土财护住壬癸印绶，又给日主补根扛煞。',
        yi: '乙卯劫财（羊刃）帮身敌煞并制财，呼应《煞印格》「或有羊刃帮助，乃为大贵之命」。'
      },
      refs: [
        { slug: '123', id: '123-001', title: '煞印格', quote: '夫煞印者，日干原弱，亦遇多煞无制，全赖印绶滋身化煞。或有羊刃帮助，乃为大贵之命，煞旺财旺破印，反起凶而不吉。' }
      ]
    },
    {
      id: 'guansha',
      name: '官煞混杂 · 火制或合',
      pattern: '官煞混杂',
      subtitle: '甲木辛酉纯官，试混庚申再制伏',
      pillars: [
        { pos: '年', gan: '辛', zhi: '未', role: '正官清纯' },
        { pos: '月', gan: '辛', zhi: '酉', role: '提纲正官' },
        { pos: '日', gan: '甲', zhi: '寅', role: '日主有根' },
        { pos: '时', gan: '辛', zhi: '未', role: '虽多仍纯' }
      ],
      dayMaster: '甲',
      corePos: 1,
      breakGoal: '验证卷十《论官煞混杂》：三个辛官仍算纯一，投入哪一枚才会立刻变成「混杂为煞」？',
      rescueGoal: '庚申七煞已混入：用制伏或羁绊的手法，平息混杂之害。',
      candidates: [
        { id: 'geng', gan: '庚', zhi: '申', label: '庚申', tag: '七煞', wx: '金', desc: '阳金混阴金，混杂成煞' },
        { id: 'xin', gan: '辛', zhi: '巳', label: '辛巳', tag: '正官', wx: '金', desc: '同为辛金，纯一不杂' },
        { id: 'bing', gan: '丙', zhi: '午', label: '丙午', tag: '食神', wx: '火', desc: '行火乡制伏暴金' },
        { id: 'ding', gan: '丁', zhi: '巳', label: '丁巳', tag: '伤官', wx: '火', desc: '火乡制煞，但慎伤辛官' },
        { id: 'yi', gan: '乙', zhi: '卯', label: '乙卯', tag: '劫财', wx: '木', desc: '乙庚相合，留辛清官' },
        { id: 'ren', gan: '壬', zhi: '子', label: '壬子', tag: '偏印', wx: '水', desc: '金生水旺，不制反生' }
      ],
      breakIds: ['geng'],
      rescueByBreak: {
        geng: ['bing', 'ding', 'yi']
      },
      breakNotes: {
        geng: '辛金三见仍属纯一；唯独庚申阳金一入，立刻触发「官星要纯不要杂……若有金或庚申，则混杂为煞，以伤其身」。'
      },
      rescueNotes: {
        bing: '丙午食神火乡强有力制伏庚金七煞（丙辛虽隔不急），令金不致直伤甲木。',
        ding: '丁巳火乡同具制伏之力，但兼有克辛之虞，不如丙火或乙合稳妥。',
        yi: '乙木劫财合去庚金七煞（去煞留官），局中复归辛金纯官。'
      },
      refs: [
        { slug: '133', id: '133-004', title: '论官煞混杂要制伏', quote: '官星要纯不要杂。假如甲木用辛金为官，若年是辛，月是酉，时上亦是辛官，虽多亦不妨，盖纯一则好。若有金或庚申，则混杂为煞，以伤其身。要行火乡制伏，则发福也。' }
      ]
    }
  ];

  // 卷四《一综星机》十二宫强弱与虚实夹拱沙盘
  var STAR_PALACES = [
    { zhi: 0, name: '子', ci: '宝瓶', house: '福德', strong: true, tier: '近强' },
    { zhi: 1, name: '丑', ci: '摩羯', house: '相貌', strong: false, tier: '陷害' },
    { zhi: 2, name: '寅', ci: '人马', house: '命宫', strong: true, tier: '高强' },
    { zhi: 3, name: '卯', ci: '天蝎', house: '财帛', strong: true, tier: '近强' },
    { zhi: 4, name: '辰', ci: '天秤', house: '兄弟', strong: false, tier: '闭极' },
    { zhi: 5, name: '巳', ci: '双女', house: '田宅', strong: true, tier: '高强' },
    { zhi: 6, name: '午', ci: '狮子', house: '男女', strong: true, tier: '次强' },
    { zhi: 7, name: '未', ci: '巨蟹', house: '奴仆', strong: false, tier: '陷害' },
    { zhi: 8, name: '申', ci: '阴阳', house: '夫妻', strong: true, tier: '高强' },
    { zhi: 9, name: '酉', ci: '金牛', house: '疾厄', strong: false, tier: '恶弱' },
    { zhi: 10, name: '戌', ci: '白羊', house: '迁移', strong: false, tier: '次弱' },
    { zhi: 11, name: '亥', ci: '双鱼', house: '官禄', strong: true, tier: '高强' }
  ];

  var SURGERY_STAR_TASKS = [
    {
      id: 'star_solid',
      title: '壹 · 吉星实守',
      mingZhi: 2, // 寅宫
      stars: [
        { id: 'mu', n: '木（恩吉）', wx: '木', kind: 'benign', zhi: 7 },
        { id: 'huo', n: '火（难煞）', wx: '火', kind: 'malefic', zhi: 2 }
      ],
      goal: '把木星（吉星）挪入强宫命位（寅宫），将火星（凶煞）挪离强宫落到弱陷虚位（如酉/丑/未），体验「吉星坐实胜在强宫，凶星落虚胜居恶地」。',
      check: function (res) { return res.benignInMing && !res.maleficStrong; },
      ref: { slug: '057', id: '057-003', title: '一综星机', quote: '大要十二宫主所紧，吉星坐实，胜在强宫，凶星落虚，胜居恶地。' }
    },
    {
      id: 'star_clamp',
      title: '贰 · 有实不如有夹',
      mingZhi: 2, // 寅宫，左右夹为丑(1)与卯(3)
      stars: [
        { id: 'ri', n: '日（吉）', wx: '火', kind: 'benign', zhi: 2 },
        { id: 'yue', n: '月（吉）', wx: '水', kind: 'benign', zhi: 4 }
      ],
      goal: '不要让吉星全挤在寅宫本身，试着把两颗吉星分别摆在命宫左右相邻的丑宫与卯宫，形成「日月夹命」，比较夹宫与单守的得分差异。',
      check: function (res) { return res.clampBenign >= 2; },
      ref: { slug: '057', id: '057-003', title: '一综星机', quote: '有实不如有夹，有夹不如有拱，空其位莫空其星，实其恩莫实其煞。' }
    },
    {
      id: 'star_arch',
      title: '叁 · 有夹不如有拱',
      mingZhi: 2, // 寅宫，三方拱为午(6)、戌(10)，对冲为申(8)
      stars: [
        { id: 'mu', n: '木（恩吉）', wx: '木', kind: 'benign', zhi: 3 },
        { id: 'jin', n: '金（吉曜）', wx: '金', kind: 'benign', zhi: 1 }
      ],
      goal: '把两颗吉星分别摆入寅宫的三合方（午宫与戌宫），形成「三方拱照命宫」，感受为何古书说「有夹不如有拱」。',
      check: function (res) { return res.trineBenign >= 2; },
      ref: { slug: '057', id: '057-003', title: '一综星机', quote: '专以虚实二字，并强弱拱夹蓦越，定人品出处高下……有夹不如有拱。' }
    },
    {
      id: 'star_empty',
      title: '肆 · 空位实恩',
      mingZhi: 2,
      stars: [
        { id: 'mu', n: '木（恩主）', wx: '木', kind: 'benign', zhi: 10 },
        { id: 'tu', n: '土（难煞）', wx: '土', kind: 'malefic', zhi: 2 }
      ],
      goal: '把难煞（土星）清出命宫与三合强位，同时让恩主（木星）占据官禄（亥）或三方拱位（午/戌），验证「实其恩莫实其煞」。',
      check: function (res) { return res.maleficThreat === 0 && (res.trineBenign >= 1 || res.benignInStrong >= 1); },
      ref: { slug: '057', id: '057-003', title: '一综星机', quote: '空其位莫空其星，实其恩莫实其煞。' }
    }
  ];

  // 模块二：同生辰·双镜分屏
  var MIRROR_PRESETS = [
    { id: 'day_summer', label: '夏昼 · 北京（1994）', y: 1994, mo: 8, d: 18, h: 14, mi: 20, tz: 8, lat: 39.9, lon: 116.4, city: '北京', sex: 'm' },
    { id: 'night_winter', label: '冬夜 · 上海（1990）', y: 1990, mo: 12, d: 21, h: 23, mi: 10, tz: 8, lat: 31.23, lon: 121.47, city: '上海', sex: 'f' },
    { id: 'spring_dawn', label: '春晓 · 成都（1988）', y: 1988, mo: 3, d: 5, h: 6, mi: 30, tz: 8, lat: 30.67, lon: 104.06, city: '成都', sex: 'm' },
    { id: 'autumn_dusk', label: '秋暮 · 广州（1998）', y: 1998, mo: 10, d: 8, h: 18, mi: 15, tz: 8, lat: 23.13, lon: 113.26, city: '广州', sex: 'f' }
  ];

  var MIRROR_LENSES = [
    {
      id: 'anchor',
      name: '定立极点',
      short: '命度 vs 月令',
      summary: '星命先立「命宫 + 命度主」（取决于出生时刻的东方上升点）；子平先立「日干为主 + 月令提纲」（取决于太阳所处节气）。拨动时辰滑杆时，左边命宫狂转，右边只有时柱在变。',
      starTargets: ['ming', 'duZhu', 'mingZhu'],
      baziTargets: ['day', 'month'],
      starRef: { slug: '019', id: '019-003', title: '五星起例', quote: '十二宫中，如子丑二宫属土，则以土为主星……当论宫则论宫，当论度则论度，不可谬于所属，而失其真也。' },
      baziRef: { slug: '099', id: '099-003', title: '继善篇', quote: '欲知贵贱，先观月令乃提纲。月令乃八字之纲领，更知节气之深浅，以知祸福。' }
    },
    {
      id: 'light',
      name: '昼夜寒暖',
      short: '日夜曜 vs 气候',
      summary: '星命用太阳在地上/地下的「昼夜之分」定七政喜忌（昼生喜日木土，夜生喜月火金）；子平用四季「寒暖燥湿」定气候调候（如冬寒夏暑）。拨动时辰跨过日出日落，看左边昼夜标签瞬翻！',
      starTargets: ['ri', 'yue', 'mu', 'huo', 'tu', 'jin', 'shui'],
      baziTargets: ['month', 'tiaohou'],
      starRef: { slug: '030', id: '030-014', title: '二十四要法', quote: '昼生者，喜太阳木土气计水孛于阳宫阳度；夜生者，爱太阴火金罗于阴宫阴度。' },
      baziRef: { slug: '108', id: '108-001', title: '金玉赋', quote: '一气流行，则冬寒而夏暑。……论财官之轻重，察气候之浅深。' }
    },
    {
      id: 'power',
      name: '恩难与财官',
      short: '十主 vs 六神',
      summary: '两者底层都是同一套五行生克角色表：星命把生命度者叫「恩主」、克命度者叫「难主」；子平把生克日干者拆为「财官印食煞伤」。换一套符号，演的是同一出受力分析。',
      starTargets: ['enZhu', 'nanZhu', 'mingZhu'],
      baziTargets: ['shishen', 'day'],
      starRef: { slug: '020', id: '020-031', title: '专论十主', quote: '恩居恩地喜非常，若在仇乡富不长。……难居难地事如何，大限行来灾病多。' },
      baziRef: { slug: '118', id: '118-005', title: '取格指诀', quote: '专以日干为主本，而取提纲为用，次年月日时为实，逢官看财，逢财看煞，逢煞看印，逢印看官。' }
    },
    {
      id: 'timing',
      name: '应期节奏',
      short: '洞微限 vs 大运',
      summary: '把星命的「洞微大限（按宿度走）+ 流年星」与子平的「大运看支 + 岁君看干」放在一起看：都是在静态原局上叠加一条随时间移动的触发指针，拨动月份滑杆感受两套指针的不同步性。',
      starTargets: ['ming', 'shen', 'houses'],
      baziTargets: ['dayun', 'month'],
      starRef: { slug: '011', id: '011-001', title: '论洞微大限要秘', quote: '洞微所急者，限主也；所发者，庙宫也；所辅者，行年也……守限则交入一二年见应，对冲则三四年见应。' },
      baziRef: { slug: '090', id: '090-001', title: '论大运', quote: '子平之法，大运看支，岁君看干，交运同接木，何也？' }
    }
  ];

  // 模块三：残盘破案侦探社（4 关四盘鉴真 + 4 关残盘补字）
  var DETECTIVE_CASES = [
    // —— 四盘鉴真（Pick 1 of 4）——
    {
      id: 'det_pick_1',
      mode: 'pick',
      system: 'bazi',
      title: '案一 · 癸印遇财有救否',
      quote: '如甲日以子中癸水为用，大忌己土财乡。若柱中又见甲木，则土财受制，癸水不死。',
      ref: { slug: '133', id: '133-002', title: '格局生死引用', quote: '如甲日以子中癸水为用，大忌己土财乡。若柱中又见甲木，则土财受制，癸水不死。' },
      prompt: '哪一张命盘真正符合「以子中癸水为用、遇己土破印却因又见甲木而得救」？',
      filters: [
        { key: 'shishen', label: '透视十神' },
        { key: 'cang', label: '透视藏干' },
        { key: 'rel', label: '透视冲克' }
      ],
      options: [
        {
          id: 'A',
          pillars: ['庚申', '戊子', '甲午', '丙寅'],
          tags: { shishen: '年煞·月偏财·时食神', cang: '子藏癸水', rel: '子午相冲，无甲透干制土' },
          whyWrong: '虽然月支藏癸水，但干头透出戊土而非己土，且柱中并未再见甲木制财。'
        },
        {
          id: 'B',
          pillars: ['甲寅', '戊子', '甲辰', '己巳'],
          tags: { shishen: '年比肩·月偏财·时正财', cang: '子藏癸水', rel: '年甲克月戊/时己，子水受护' },
          whyCorrect: '甲日生子月用癸水，时干见己土财星威胁癸水，但年干再透甲木比肩制土护印，完全契合原文结构。'
        },
        {
          id: 'C',
          pillars: ['丙午', '戊子', '乙卯', '己丑'],
          tags: { shishen: '年伤官·月正财·时偏财', cang: '子藏癸水', rel: '日主乙木，并非甲日' },
          whyWrong: '日干为乙木而非甲木，干头也无甲木比肩救护癸水。'
        },
        {
          id: 'D',
          pillars: ['壬申', '丙子', '甲申', '己巳'],
          tags: { shishen: '年偏印·月食神·时正财', cang: '子藏癸水', rel: '时己直接觊觎子癸，无甲木制土' },
          whyWrong: '有甲日、子癸与己土，但缺了「柱中又见甲木」这一关键救应字。'
        }
      ],
      answer: 'B'
    },
    {
      id: 'det_pick_2',
      mode: 'pick',
      system: 'bazi',
      title: '案二 · 官星虽多仍清纯',
      quote: '官星要纯不要杂。假如甲木用辛金为官，若年是辛，月是酉，时上亦是辛官，虽多亦不妨，盖纯一则好。',
      ref: { slug: '133', id: '133-004', title: '论官煞混杂要制伏', quote: '官星要纯不要杂。假如甲木用辛金为官，若年是辛，月是酉，时上亦是辛官，虽多亦不妨，盖纯一则好。若有金或庚申，则混杂为煞，以伤其身。' },
      prompt: '四张甲木酉月盘都金气旺盛，哪一张属于「虽多仍纯，不作混杂论」？',
      filters: [
        { key: 'shishen', label: '透视十神' },
        { key: 'cang', label: '透视藏干' },
        { key: 'rel', label: '透视纯杂' }
      ],
      options: [
        {
          id: 'A',
          pillars: ['庚申', '辛酉', '甲寅', '辛未'],
          tags: { shishen: '年七煞·月正官·时正官', cang: '申藏庚壬戊，酉藏辛', rel: '庚申混入辛酉 → 混杂' },
          whyWrong: '年柱庚申阳金七煞混入，破坏辛官纯一。'
        },
        {
          id: 'B',
          pillars: ['辛未', '辛酉', '甲子', '庚午'],
          tags: { shishen: '年正官·月正官·时七煞', cang: '酉藏辛', rel: '时干庚金露头 → 混杂' },
          whyWrong: '时柱庚午虽有火，但庚金七煞透出，已非纯官。'
        },
        {
          id: 'C',
          pillars: ['辛巳', '辛酉', '甲寅', '辛未'],
          tags: { shishen: '年正官·月正官·时正官', cang: '巳藏丙庚戊，酉藏辛', rel: '三透辛金无庚申 → 纯一' },
          whyCorrect: '年月时三透辛金，无庚申煞星混入，正是「虽多亦不妨，盖纯一则好」之例。'
        },
        {
          id: 'D',
          pillars: ['辛丑', '丁酉', '甲寅', '辛未'],
          tags: { shishen: '年正官·月伤官·时正官', cang: '酉藏辛', rel: '月干丁火伤官见官' },
          whyWrong: '月干丁火伤官直冲辛酉正官，已成伤官见官而非纯官。'
        }
      ],
      answer: 'C'
    },
    {
      id: 'det_pick_3',
      mode: 'pick',
      system: 'star',
      title: '案三 · 昼夜星各得其所',
      quote: '昼生者，喜太阳木土气计水孛于阳宫阳度；夜生者，爱太阴火金罗于阴宫阴度。',
      ref: { slug: '030', id: '030-014', title: '二十四要法', quote: '昼生者，喜太阳木土气计水孛于阳宫阳度；夜生者，爱太阴火金罗于阴宫阴度。' },
      prompt: '哪一张星曜简盘真正符合《二十四要法》「各得昼夜之分、喜曜得位」？',
      filters: [
        { key: 'time', label: '昼夜分盘' },
        { key: 'yinyang', label: '宫位阴阳' },
        { key: 'match', label: '主曜配合' }
      ],
      options: [
        {
          id: 'A',
          starSummary: '昼生 ｜ 太阳在丑（阴）· 太阴在午（阳）· 火星在寅（阳）',
          tags: { time: '昼生', yinyang: '丑阴 / 午阳 / 寅阳', match: '日落阴、火夜曜得阳，反背' },
          whyWrong: '昼生太阳反落阴宫，且夜曜火星反占阳宫，阴阳失次。'
        },
        {
          id: 'B',
          starSummary: '昼生 ｜ 太阳在午（阳）· 木星在寅（阳）· 土星在子（阳）',
          tags: { time: '昼生', yinyang: '午阳 / 寅阳 / 子阳', match: '日木土三昼曜全居阳宫' },
          whyCorrect: '昼生喜太阳、木、土，且三曜皆落阳宫（午、寅、子），正合「阳星居昼，各得其所」。'
        },
        {
          id: 'C',
          starSummary: '夜生 ｜ 太阳在申（阳）· 木星在戌（阳）· 土星在辰（阳）',
          tags: { time: '夜生', yinyang: '申阳 / 戌阳 / 辰阳', match: '夜生反逢日木土强曜' },
          whyWrong: '夜生最忌昼曜当权，此盘却是日木土主导，违背「夜里须忌日里星」。'
        },
        {
          id: 'D',
          starSummary: '夜生 ｜ 太阴在子（阳）· 金星在申（阳）· 火星在午（阳）',
          tags: { time: '夜生', yinyang: '子阳 / 申阳 / 午阳', match: '夜曜虽对，但全落阳宫' },
          whyWrong: '虽属夜生配夜曜（月火金），但三曜皆居阳宫，未入阴宫阴度。'
        }
      ],
      answer: 'B'
    },
    {
      id: 'det_pick_4',
      mode: 'pick',
      system: 'star',
      title: '案四 · 命理何知 · 财库与孤神',
      quote: '何知先贫而后富，财星旺于库。',
      ref: { slug: '047', id: '047-020', title: '命理何知经', quote: '何知先贫而后富，财星旺于库。' },
      prompt: '对照辰戌丑未四库与五行归库，哪一张子平简化盘最符合「财星旺于库、冲闭待发」？',
      filters: [
        { key: 'shishen', label: '透视财星' },
        { key: 'ku', label: '透视墓库' },
        { key: 'rel', label: '透视旺衰' }
      ],
      options: [
        {
          id: 'A',
          pillars: ['丙午', '甲午', '甲午', '丁卯'],
          tags: { shishen: '四柱不见土财星', ku: '无辰戌丑未', rel: '火木通明，无财库' },
          whyWrong: '满盘木火，根本不见财星与墓库。'
        },
        {
          id: 'B',
          pillars: ['甲寅', '丙寅', '戊辰', '乙卯'],
          tags: { shishen: '水财仅暗藏辰中一点', ku: '辰为水库', rel: '木旺泄水，财衰无源' },
          whyWrong: '日主戊土以水为财，辰虽为水库，但满盘木火盗泄水气，财星衰弱而非「旺于库」。'
        },
        {
          id: 'C',
          pillars: ['壬申', '癸丑', '戊辰', '辛酉'],
          tags: { shishen: '年月壬癸水财旺透', ku: '日支辰为水库', rel: '金水相生，财旺归库' },
          whyCorrect: '戊土日主以水为财，年月壬癸水财得申酉生助，并归入日支辰土水库之中，正是「财星旺于库」。'
        },
        {
          id: 'D',
          pillars: ['庚申', '辛酉', '庚申', '乙酉'],
          tags: { shishen: '时干乙木正财虚浮', ku: '无未木库', rel: '金众克木，财星受破' },
          whyWrong: '乙木财星无根且受众金克夺，无库可藏，反成群劫夺财。'
        }
      ],
      answer: 'C'
    },
    // —— 残盘补字（Fill missing slot）——
    {
      id: 'det_fill_1',
      mode: 'fill',
      system: 'bazi',
      title: '案五 · 补全「飞天禄马」',
      quote: '庚壬日主重重子，倒冲禄马号飞天。',
      ref: { slug: '127', id: '127-118', title: '飞天禄马格', quote: '庚壬日主重重子，倒冲禄马号飞天。' },
      prompt: '墨迹遮住了时柱。要让这张盘成立《飞天禄马格》（以子冲午中丁火官星），应当补回哪一柱？',
      pillars: ['丙子', '庚子', '壬子', '【?】'],
      missingIndex: 3,
      choices: [
        { id: 'A', label: '庚子', note: '再添一子，四子合力倒冲午官', correct: true, explain: '庚壬日主逢重重子水，正借多子暗冲午中丁火官星，且无丑绊午填，飞天禄马成立。' },
        { id: 'B', label: '戊午', note: '午火现身填实官星', correct: false, explain: '原局最怕「填实」，午火一出现便不再是暗冲飞天，反而破格。' },
        { id: 'C', label: '辛丑', note: '子丑相合绊住子水', correct: false, explain: '丑合子水，羁绊冲势，无法倒冲午宫禄马。' },
        { id: 'D', label: '丙寅', note: '寅午拱火泄子水', correct: false, explain: '寅木泄子水之势，削弱倒冲午官的力量。' }
      ]
    },
    {
      id: 'det_fill_2',
      mode: 'fill',
      system: 'bazi',
      title: '案六 · 补全「食神夺食危局」',
      quote: '或逢偏印克食神，非贫夭寿。',
      ref: { slug: '108', id: '108-001', title: '金玉赋', quote: '或逢偏印克食神，非贫夭寿。' },
      prompt: '此盘日主丙火、月干戊土食神旺相。墨迹遮住年柱，若古赋断它「偏印夺食受损」，被遮的年柱应是？',
      pillars: ['【?】', '戊午', '丙寅', '辛卯'],
      missingIndex: 0,
      choices: [
        { id: 'A', label: '甲子', note: '甲木偏印直克戊土食神', correct: true, explain: '丙日以戊土为食神，甲木为偏印（枭神）。年透甲木并坐子冲午，正是「偏印克食神」。' },
        { id: 'B', label: '庚申', note: '偏财泄食神生财', correct: false, explain: '庚金为偏财，食神生财反而是喜神流通，并非枭神夺食。' },
        { id: 'C', label: '壬辰', note: '七煞与食神相制', correct: false, explain: '壬水为七煞，食神制煞乃贵格之象，非偏印夺食。' },
        { id: 'D', label: '己巳', note: '伤官与比禄助身', correct: false, explain: '己土为伤官，非偏印克食神。' }
      ]
    },
    {
      id: 'det_fill_3',
      mode: 'fill',
      system: 'star',
      title: '案七 · 补全「余奴犯主」',
      quote: '如气缠四木度，则伤木，或木气同缠，谓之余奴犯主，限至木度决死。',
      ref: { slug: '014', id: '014-001', title: '论余奴伤主限', quote: '如气缠四木度，则伤木，或木气同缠，谓之余奴犯主，限至木度决死。有水孛金在木度，可解。' },
      prompt: '大限正行至「角木度」，紫气与木星同缠危殆。要让此限得解（而不致倒限），应补入哪颗救神入木度？',
      starSlots: [
        { slot: '限度', val: '角木度（主：木）' },
        { slot: '原守', val: '紫气（余奴犯主）' },
        { slot: '解神', val: '【?】' }
      ],
      choices: [
        { id: 'A', label: '金星', note: '金能制气（克木之余）', correct: true, explain: '原文直断「有水孛金在木度，可解。水孛则能生木，见金则能制气」。' },
        { id: 'B', label: '火星', note: '火来泄木气', correct: false, explain: '火星泄木之元气，并不能制伏紫气余奴。' },
        { id: 'C', label: '土星', note: '土反受木克', correct: false, explain: '木克土，土星在木度受制，无力解紫气犯主。' },
        { id: 'D', label: '罗睺', note: '火之余气助燥', correct: false, explain: '罗睺非水孛金，无制气或生木之解。' }
      ]
    },
    {
      id: 'det_fill_4',
      mode: 'fill',
      system: 'bazi',
      title: '案八 · 补全「印绶格化煞」',
      quote: '夫煞印者，日干原弱，亦遇多煞无制，全赖印绶滋身化煞。',
      ref: { slug: '123', id: '123-001', title: '煞印格', quote: '夫煞印者，日干原弱，亦遇多煞无制，全赖印绶滋身化煞。或有羊刃帮助，乃为大贵之命，煞旺财旺破印，反起凶而不吉。' },
      prompt: '日主甲木偏弱，年月皆是庚申七煞。墨迹遮住时柱，要成全「煞印相生」，应补入哪一柱？',
      pillars: ['庚申', '庚申', '甲午', '【?】'],
      missingIndex: 3,
      choices: [
        { id: 'A', label: '癸酉', note: '癸水正印泄金生木', correct: true, explain: '癸水正印引化重重金煞转生甲木日主，通关成功，成煞印格。' },
        { id: 'B', label: '戊戌', note: '偏财破印助煞', correct: false, explain: '戊土生金助煞，彻底切断印绶救应之机。' },
        { id: 'C', label: '己未', note: '正财生煞党恶', correct: false, explain: '财旺助煞，日主更弱，大忌。' },
        { id: 'D', label: '辛巳', note: '官煞再加混杂', correct: false, explain: '辛金助长金威，无水化解，身弱难承。' }
      ]
    }
  ];

  // 模块四：行限心电图 & 倒限排雷器（5 关实战，不考手算 formula）
  var LIMIT_SCENARIOS = [
    {
      id: 'lim_chandu',
      title: '雷一 · 缠度受克',
      system: '星命 · 卷首',
      age: 34,
      xiu: '氐土度',
      palace: '卯宫（木）',
      setup: '行限至氐土度（限度主：土）。原局土星反缠「角木度」，木星又缠「女土度」，形成土木互缠相克。同度伴见【金星】。',
      question1: '这一处高压峰属于哪种倒限病因？',
      hazards: [
        { id: 'chandu', label: '缠度受克（限主值克）' },
        { id: 'yunu', label: '余奴伤主（四余犯主）' },
        { id: 'sharen', label: '煞刃倒限（阳刃藏杀）' },
        { id: 'suijun', label: '日犯岁君（太岁交战）' }
      ],
      correctHazard: 'chandu',
      question2: '同度伴见的「金星」在这里起什么作用？',
      rescues: [
        { id: 'save', label: '有解：土生金、金制木，化克为生' },
        { id: 'worse', label: '加重：金星泄土，雪上加霜' }
      ],
      correctRescue: 'save',
      explain: '土缠四木、木缠四土本主大凶；但若二度之中会见金星、火罗或气计，如原文「土生金，金去制水/木无害」，即可解倒限。',
      ref: { slug: '013', id: '013-002', title: '论缠度倒限直指', quote: '且如土缠四木，木缠四土，限至土度，必死。若土木所缠二度中，有金气计火罗可解。' }
    },
    {
      id: 'lim_yunu',
      title: '雷二 · 余奴伤主',
      system: '星命 · 卷首',
      age: 46,
      xiu: '参水度',
      palace: '申宫（水）',
      setup: '行限至参水度（限度主：水）。原局「月孛」（水之余奴）正同缠水度，且水当令太旺，度内并无木气与土计。',
      question1: '这一处高压峰属于哪种倒限病因？',
      hazards: [
        { id: 'chandu', label: '缠度受克（限主值克）' },
        { id: 'yunu', label: '余奴伤主（孛犯水主）' },
        { id: 'sharen', label: '煞刃倒限（刃中藏杀）' },
        { id: 'gongdu', label: '宫度倒限（孤宫失陷）' }
      ],
      correctHazard: 'yunu',
      question2: '若度内并无木气与土计，此限是否可解？',
      rescues: [
        { id: 'save', label: '有解：参宿自能化孛' },
        { id: 'worse', label: '无解：缺木泄孛、缺土制孛，属真险' }
      ],
      correctRescue: 'worse',
      explain: '月孛是水之余奴；「孛缠四水度，则伤水」，且参壁箕三度忌之尤甚。必须有木气泄孛或土计制孛方可化解，缺之则为真危。',
      ref: { slug: '014', id: '014-003', title: '论余奴伤主限', quote: '如孛缠四水度，则伤水。或水孛同缠，谓之余奴犯主，限至水度决死。惟参壁箕度，忌之尤甚。……有木气土计，在水度可解。木气能泄孛，土计能制孛。' }
    },
    {
      id: 'lim_sharen',
      title: '雷三 · 煞刃倒限',
      system: '星命 · 卷首',
      age: 29,
      xiu: '星日度',
      palace: '午宫（阳刃宫）',
      setup: '丙戊生人，阳刃在午、飞刃在子。大限行至午宫「星日度」（刃度），度内恰有「木气」（土日之杀）伏藏，又值流年太岁引动。',
      question1: '这一处高压峰属于哪种倒限病因？',
      hazards: [
        { id: 'yunu', label: '余奴伤主' },
        { id: 'sharen', label: '煞刃倒限（刃中藏杀）' },
        { id: 'chandu', label: '缠度受克' },
        { id: 'suijun', label: '日犯岁君' }
      ],
      correctHazard: 'sharen',
      question2: '仅「有刃无杀」或「有杀无刃」时，倒限凶度如何变化？',
      rescues: [
        { id: 'save', label: '单见难定生死，必须杀刃并会才最凶' },
        { id: 'worse', label: '只要见午宫就必死无疑' }
      ],
      correctRescue: 'save',
      explain: '原文强调「有杀而无刃」往往当死不死；只有当刃宫刃度之中藏有克限之杀星（刃中藏杀），才成真正的高危倒限。',
      ref: { slug: '015', id: '015-003', title: '论煞刃倒限', quote: '且如丙戊生人，阳刃在午，飞刃在子，大限行午子为二刃宫。午属日，子属土，星柳虚女为刃度。若星柳虚女度内有木气，木气乃土日之杀，即是刃中藏杀。' }
    },
    {
      id: 'lim_gongdu',
      title: '雷四 · 宫度倒限',
      system: '星命 · 卷首',
      age: 58,
      xiu: '虚日 / 女土',
      palace: '子宫（危虚女）',
      setup: '大限行入子宫虚女土度，原守有木气相犯；但本命并非刃年，流年太岁亦未合冲照到此度。',
      question1: '这一处高压峰属于哪种倒限病因？',
      hazards: [
        { id: 'gongdu', label: '宫度倒限（宫度失配）' },
        { id: 'suijun', label: '日犯岁君' },
        { id: 'yunu', label: '余奴伤主' },
        { id: 'sharen', label: '煞刃倒限' }
      ],
      correctHazard: 'gongdu',
      question2: '既无刃又无太岁相犯，此限应如何定性？',
      rescues: [
        { id: 'save', label: '纵凶不死：无煞刃太岁交会不作必死断' },
        { id: 'worse', label: '见木气即必死无疑' }
      ],
      correctRescue: 'save',
      explain: '《论宫度倒限》开篇即定铁律：「有煞刃，遇太岁必伤，无煞刃，纵凶不死」「原守与流年无刃无太岁相犯不死」。',
      ref: { slug: '016', id: '016-002', title: '论宫度倒限', quote: '如限宫限度受伤原守，与流年无刃无太岁相犯不死。' }
    },
    {
      id: 'lim_suijun',
      title: '雷五 · 日犯岁君',
      system: '子平 · 卷六',
      age: 41,
      xiu: '流年戊土',
      palace: '大运甲木',
      setup: '甲日主生于寅卯亥未旺木之时，流年逢戊土太岁，构成「日犯岁君」。但原局地支兼带巳酉庚辛金局透干。',
      question1: '这一处高压峰属于哪种风险机制？',
      hazards: [
        { id: 'suijun', label: '日犯岁君（甲克戊土太岁）' },
        { id: 'chandu', label: '缠度受克' },
        { id: 'yunu', label: '余奴伤主' },
        { id: 'gongdu', label: '宫度倒限' }
      ],
      correctHazard: 'suijun',
      question2: '原局带有「庚辛酉巳金局」，此时结果如何？',
      rescues: [
        { id: 'save', label: '有救则吉：金能制木护太岁，反解凶灾' },
        { id: 'worse', label: '加重：金再克身，必死无疑' }
      ],
      correctRescue: 'save',
      explain: '甲克戊土太岁本是犯上大凶，但「有救则吉，乃八字庚辛酉巳金局是也。经云：戊己愁逢甲乙，干头须要庚辛」——有金制甲即解。',
      ref: { slug: '090', id: '090-005', title: '论太岁吉凶', quote: '甲乙生寅卯亥未日时者，犯克太岁，决死无疑。有救则吉，乃八字庚辛酉巳金局是也。经云：戊己愁逢甲乙，干头须要庚辛。' }
    }
  ];

  // 模块五：诸家公堂（5 宗纯理法冲突判案，严禁排盘起例题）
  var COURT_CASES = [
    {
      id: 'court_gong_du',
      title: '案一 · 宫主 vs 度主谁优先？',
      badge: '星命理法',
      scenario: '某命立于午宫张度：午宫宫主是太阳（火性），张宿度主却是太阴（水性）。恰逢流年火星来到午宫——按宫主论是同气比助，按度主论是火克月度？你先断哪一边权重更高？',
      sideA: {
        name: '重宫主派',
        stance: '以十二宫五行宫主为纲领，统摄一宫荣枯。',
        quote: '子丑宫属土，寅亥木位真。卯戌原为火，辰酉本属金。巳申寻居水，午位太阳星，巨蟹无所配，未上对太阴。',
        ref: { slug: '019', id: '019-002', title: '五星起例', quote: '子丑宫属土，寅亥木位真。卯戌原为火，辰酉本属金。巳申寻居水，午位太阳星。' },
        steps: [
          '前提：宫分是回归黄道的大环境（月令与气候骨架）。',
          '证据：判断大势吉凶与十二宫人事（财帛、官禄）时，先看宫主强弱。',
          '边界：若星曜刚过宫界或无贴身宿度冲突，宫主即可定基调。'
        ]
      },
      sideB: {
        name: '重度主派',
        stance: '看精细生死与行限应期，必须紧扣二十八宿度主。',
        quote: '当论宫则论宫，当论度则论度，不可谬于所属，而失其真也。……倒限之法，须详论度。',
        ref: { slug: '016', id: '016-001', title: '论宫度倒限', quote: '倒限之法，须详论度。有煞刃，遇太岁必伤，无煞刃，纵凶不死。' },
        steps: [
          '前提：宫粗而度细，二十八宿度主决定贴身承受生克的「靶心」。',
          '证据：卷首全部倒限篇（013–016）一律以度主受克为触发判据。',
          '边界：不能拿宫主替代度主去断具体哪一年发生灾厄。'
        ]
      },
      verdict: '《星平会海》本身并不强行二选一：看格局大势与宫位人事偏「宫主」，看细密倒限与贴身克应偏「度主」。学理上最忌把两者混为一谈。'
    },
    {
      id: 'court_guan_pure',
      title: '案二 · 正官多位，算「多则论煞」还是「纯一不妨」？',
      badge: '同书自相矛盾',
      scenario: '甲木日主生于酉月，年干是辛，月支是酉（本气辛），时干又是辛。同在一卷（卷十）里，两篇原文给出了截然相反的第一印象！',
      sideA: {
        name: '《正官格》：只喜一位',
        stance: '正官过旺重见，气势转暴，应当按煞论处。',
        quote: '夫正官者，六格之正气。忠信之尊名，虽治国齐家之道，只喜一位。多则论煞，不宜入格。',
        ref: { slug: '119', id: '119-001', title: '正官格', quote: '只喜一位。多则论煞，不宜入格。' },
        steps: [
          '前提：正官重在约束适度，以清贵而非压迫为贵。',
          '证据：身弱之人连遇三个辛金官星，克身过重，体感与七煞无异。',
          '边界：原文隐含了「身不够强时官多反成压迫」的条件。'
        ]
      },
      sideB: {
        name: '《论官煞混杂》：虽多不妨',
        stance: '只要不混入庚金七煞，辛官再多仍属纯一。',
        quote: '假如甲木用辛金为官，若年是辛，月是酉，时上亦是辛官，虽多亦不妨，盖纯一则好。若有金或庚申，则混杂为煞。',
        ref: { slug: '133', id: '133-004', title: '论官煞混杂要制伏', quote: '若年是辛，月是酉，时上亦是辛官，虽多亦不妨，盖纯一则好。' },
        steps: [
          '前提：这里讨论的是「纯 vs 杂」（性质问题），不是「强 vs 弱」（数量问题）。',
          '证据：同性相干（庚申）才会带来方向混乱；纯辛则规则一致。',
          '边界：一旦日主极弱或无印化官，纯官重见依然需要扶身。'
        ]
      },
      verdict: '这正是「汇编书」最值得辩析之处：119 篇从**负荷量**警告「官多身弱似煞」，133 篇从**纯粹度**强调「不混庚金仍不算杂」。先辨清争论的是「量」还是「质」，矛盾立刻解开。'
    },
    {
      id: 'court_cong_zheng',
      title: '案三 · 身极弱时，扶抑正格还是弃命从煞？',
      badge: '子平临界点',
      scenario: '丙火日主生于申月，地支申子辰水局一片，天干又无木火一点根气。此时该拼命「找一点微弱印比去扶」，还是干脆「弃命从煞」？',
      sideA: {
        name: '扶抑正格派',
        stance: '仍以日干为主本，按月令提纲寻印比扶身。',
        quote: '欲知贵贱，先观月令乃提纲。……次断吉凶，专用日干为主本。三元要成格局，四柱喜见财官。',
        ref: { slug: '099', id: '099-003', title: '继善篇', quote: '欲知贵贱，先观月令乃提纲。' },
        steps: [
          '前提：只要日主尚有微根可托，就有「扶起日主、担起财煞」的可能。',
          '证据：一般正格遇煞旺身弱，行印比运即能反败为胜。',
          '边界：若强行扶一个毫无根气的日主，反而会「激怒旺神」酿祸。'
        ]
      },
      sideB: {
        name: '弃命从煞派',
        stance: '无根可依时顺从大势，反以见财煞为喜、见比印为忌。',
        quote: '丙火申提，无根从煞。……弃命从煞，须要会煞。从财忌煞，从煞喜财。',
        ref: { slug: '087', id: '087-039', title: '弃命从煞论', quote: '丙火申提，无根从煞。……从财忌煞，从煞喜财。' },
        steps: [
          '前提：必须满足「完全无根、满局会煞」的严苛相变门槛。',
          '证据：一旦跨过临界点，喜忌表完全反转——原本救命的印比变成破局的忌神。',
          '边界：但凡原局多出一点实根或强印，从格便不纯，退回普通偏弱格。'
        ]
      },
      verdict: '这就像物理中的「相变临界点」：有根则扶（常规力学），彻底无根则从（反向动力学）。学习者最易犯的错，就是把「偏弱」误判为「从格」，导致喜忌彻底写反。'
    },
    {
      id: 'court_real_virtual',
      title: '案四 · 实守主星 vs 虚夹虚拱，哪个更贵？',
      badge: '星命核心观',
      scenario: '同样是吉星助力命宫：甲盘是吉星直接坐在命宫（实守）；乙盘是命宫空空荡荡，但左右两宫夹着日月、三合两宫拱照恩星（虚夹/虚拱）。',
      sideA: {
        name: '实守优先派',
        stance: '先看命宫本宫坐落何星与何煞，实有其物方为可靠。',
        quote: '一宫宫主……二宫度主……三宫星者，谓日月木火土金水气孛罗计……以布七曜。',
        ref: { slug: '029', id: '029-005', title: '入门四十四看法', quote: '三宫星者，谓日月木火土金水气孛罗计，兼文魁名甲宫印。' },
        steps: [
          '前提：初学盘面时，同宫守命的星曜影响力最直观、最刚性。',
          '证据：实星落本宫可直接引动入庙乘旺与流年填实效应。',
          '边界：若本宫被凶煞实占，吉星拱照未必来得及救援。'
        ]
      },
      sideB: {
        name: '虚夹虚拱派（一综星机）',
        stance: '实星易遭忌煞填塞或克害；虚拱夹照则留有余地，格局更大。',
        quote: '吉星坐实，胜在强宫，凶星落虚，胜居恶地……有实不如有夹，有夹不如有拱，空其位莫空其星。',
        ref: { slug: '057', id: '057-003', title: '一综星机', quote: '有实不如有夹，有夹不如有拱，空其位莫空其星，实其恩莫实其煞。' },
        steps: [
          '前提：古星命讲究「实则易伤、虚则有情」。',
          '证据：吉星在左右或三方拱夹，不受同宫混杂牵累，且能同时照应多宫。',
          '边界：必须「空其位不空其星」——如果连拱夹的吉星本身也落陷无力，就只剩空架子。'
        ]
      },
      verdict: '入门先辨实守（看地基），进阶再品拱夹（看拓扑）。正如《一综星机》补了一句关键前提：「空其位莫空其星」——虚不是没有，而是势能从外围汇入。'
    },
    {
      id: 'court_outer_inner',
      title: '案五 · 飞天禄马等外格，是独立体系还是正格变体？',
      badge: '卷十总览',
      scenario: '卷十后半列了数十个奇名外格（飞天禄马、拱禄、拱贵、井栏义、六阴朝阳）。读到这里极易发懵：难道每个格局都要单独背一套绝密公式？',
      sideA: {
        name: '独立奇格派',
        stance: '专立特例格名，强调「暗冲、虚邀、不可填实」的特殊忌讳。',
        quote: '庚壬日主重重子，倒冲禄马号飞天。',
        ref: { slug: '127', id: '127-118', title: '飞天禄马格', quote: '庚壬日主重重子，倒冲禄马号飞天。' },
        steps: [
          '前提：原局明面上见不到正官正财时，需靠地支冲合机制去寻找隐性官星。',
          '证据：如飞天禄马极怕「填实」（见午反破），这与正格「见官为喜」正好相反。',
          '边界：如果盲目套用普通正官格公式，就会错判其大运吉凶。'
        ]
      },
      sideB: {
        name: '正格统一派',
        stance: '剥去奇名，本质仍绕不开「财官印食煞伤」六事与五行生克。',
        quote: '专以日干为主，配合月令。看六事财官，印伤食煞，俱清奇，为福贵人也。……立法先详生与死，次分贵贱吉凶看。',
        ref: { slug: '118', id: '118-005', title: '取格指诀', quote: '专以日干为主，配合月令。看六事财官，印伤食煞，俱清奇，为福贵人也。' },
        steps: [
          '前提：古人喜立名目，但暗冲出来的本质依然是「官星」或「禄马」。',
          '证据：例如《合禄格》以庚申合卯中乙木，落点仍回到「戊日得官星」（128-001）。',
          '边界：若为背名字而忽略背后的五行喜忌，便沦为死记硬背。'
        ]
      },
      verdict: '学外格最快的方法是**「翻译回正格目标」**：飞天禄马 = 冲出隐形官星；合禄 = 合出隐形官星。名字是壳，财官印食与生克流通才是骨。'
    }
  ];

  // 古籍阅读器「活字伴读」关键词典与典型力学图
  var ATLAS_TERMS = {
    '正官': { cat: '十神', wx: '金/克我', desc: '异性克日主之神：代表规则、官职与克制边界。只喜清纯，忌伤官直冲与七煞混杂。', link: 'surgery', linkLabel: '去格局手术台练破/救' },
    '七煞': { cat: '十神', wx: '克我(同性)', desc: '同性克日主之神：冲击猛烈，无制则为祸，有食神制伏或印绶化煞则反成威权。', link: 'surgery', linkLabel: '去格局手术台演练化煞' },
    '偏官': { cat: '十神', wx: '克我(同性)', desc: '即七煞：有制伏称偏官，无制伏称七煞。', link: 'surgery', linkLabel: '去格局手术台演练' },
    '印绶': { cat: '十神', wx: '生我', desc: '生日主之神：护身化煞、制伤护官；最忌财星破印，遇比劫可救。', link: 'surgery', linkLabel: '去手术台试财坏印' },
    '正财': { cat: '十神', wx: '我克(异性)', desc: '受我克制之星：能生官、制枭，但最忌身弱财多与比劫羊刃分夺。', link: 'surgery', linkLabel: '去手术台试劫夺财' },
    '偏财': { cat: '十神', wx: '我克(同性)', desc: '偏财能直接制伏偏印（枭神），救出食神。', link: 'surgery', linkLabel: '去手术台试去枭' },
    '食神': { cat: '十神', wx: '我生(同性)', desc: '温和泄秀之星，能生财也能制煞；最怕偏印（倒食）夺食。', link: 'surgery', linkLabel: '去手术台演练食神' },
    '伤官': { cat: '十神', wx: '我生(异性)', desc: '锐利泄秀之星，容易直冲正官（「伤官见官」），但配印即可缓冲。', link: 'surgery', linkLabel: '去手术台演练' },
    '比肩': { cat: '十神', wx: '同我', desc: '帮身护印之星；印绶遇财时可制财救印，财格身弱时可分财为忌。', link: 'surgery', linkLabel: '去手术台演练' },
    '劫财': { cat: '十神', wx: '同我(异性)', desc: '夺财力极强，但也能「合煞留官」解决官煞混杂。', link: 'surgery', linkLabel: '去手术台演练' },
    '羊刃': { cat: '神煞/十神', wx: '旺极', desc: '帝旺极锋之位：身弱可帮身敌煞，财格则夺财；在七政中遇杀星即「煞刃倒限」。', link: 'limit', linkLabel: '去倒限排雷器看煞刃' },
    '月令': { cat: '提纲', wx: '节气', desc: '八字总提纲（太阳所在节气月建），决定全盘寒暖与五行旺衰基调。', link: 'mirror', linkLabel: '去双镜台对照命度与月令' },
    '提纲': { cat: '提纲', wx: '月令', desc: '即月令：如一国纲纪，取格与看气候均先从提纲入手。', link: 'mirror', linkLabel: '去双镜台看定立极点' },
    '太岁': { cat: '时间触发', wx: '流年干', desc: '当年干支之主，不可轻犯；与日干构成克战即「日犯岁君」。', link: 'limit', linkLabel: '去倒限排雷器演练' },
    '洞微': { cat: '星命限法', wx: '宿度', desc: '按二十八宿真实宽度推行的行限法，故各宫所历年数不等。', link: 'limit', linkLabel: '去行限心电图看宽窄' },
    '倒限': { cat: '星命险机', wx: '限度受克', desc: '行限触及受克宿度、余奴伤主、煞刃会杀或太岁冲照之高危节点。', link: 'limit', linkLabel: '去倒限排雷器排雷' },
    '余奴': { cat: '星命四余', wx: '气孛罗计', desc: '紫气（木余）、月孛（水余）、罗睺（火余）、计都（土余）；余奴犯主星即「余奴伤主」。', link: 'limit', linkLabel: '去倒限排雷器看余奴' },
    '命宫': { cat: '星命立极', wx: '十二宫', desc: '由出生时刻东方上升点定出，是星命排布财帛、官禄等十二人事宫的起点。', link: 'mirror', linkLabel: '去双镜台拖动时辰看旋转' },
    '度主': { cat: '星命立极', wx: '二十八宿', desc: '命度或行限所踏宿度之主星，断贴身生死与倒限比宫主更细。', link: 'court', linkLabel: '去诸家公堂辩宫主与度主' },
    '宫主': { cat: '星命立极', wx: '十二宫', desc: '十二宫所属五星（子丑土、寅亥木、卯戌火、辰酉金、巳申水、午日、未月）。', link: 'court', linkLabel: '去诸家公堂辩宫主与度主' },
    '恩主': { cat: '星命十主', wx: '生我', desc: '生扶命度主之星，相当于子平中的「印星」角色。', link: 'mirror', linkLabel: '去双镜台对照恩难与财官' },
    '难主': { cat: '星命十主', wx: '克我', desc: '克制命度主之星，相当于子平中的「官煞」角色。', link: 'mirror', linkLabel: '去双镜台对照恩难与财官' },
    '拱': { cat: '星命拓扑', wx: '三合', desc: '三方（相隔四宫）虚照命宫，《一综星机》云「有夹不如有拱」。', link: 'surgery', linkLabel: '去星命阵法台摆拱照' },
    '夹': { cat: '星命拓扑', wx: '邻宫', desc: '命宫左右两邻宫并守吉星，形成夹护之势。', link: 'surgery', linkLabel: '去星命阵法台摆夹宫' },
    '入庙': { cat: '星命旺衰', wx: '得地', desc: '星曜居于本管或得生之宫，力量发挥最稳。', link: 'yanli', linkLabel: '去观象演理台实景看' },
    '太阳': { cat: '七政', wx: '火/昼曜', desc: '昼生主曜，为父为官；入午宫入庙。', link: 'mirror', linkLabel: '去双镜台看昼夜变化' },
    '太阴': { cat: '七政', wx: '水/夜曜', desc: '夜生主曜，为母为身；所在之宫即身宫。', link: 'mirror', linkLabel: '去双镜台看昼夜变化' },
    '紫气': { cat: '四余', wx: '木余', desc: '木之余气，缓行吉曜；但缠木度反成「余奴犯木」。', link: 'limit', linkLabel: '去倒限排雷器看气犯木' },
    '月孛': { cat: '四余', wx: '水余', desc: '水之余气，月亮平远地点；缠水度易成「孛犯水主」。', link: 'limit', linkLabel: '去倒限排雷器看孛犯水' },
    '罗睺': { cat: '四余', wx: '火余', desc: '火之余气（交点），性烈助火；若木土战克间得火罗亦能通关。', link: 'limit', linkLabel: '去倒限排雷器看解神' },
    '计都': { cat: '四余', wx: '土余', desc: '土之余气（交点），能制月孛、助土抗木。', link: 'limit', linkLabel: '去倒限排雷器看解神' }
  };

  var ATLAS_DIAGRAMS = {
    '118': {
      title: '取格指诀 · 四神循环链',
      ref: '118-005',
      caption: '点任意节点体验「假设此环断裂」，看为什么古人排成闭环。',
      nodes: [
        { id: 'guan', label: '官', sub: '受克之规', x: 60, y: 40, color: '#DCD8E6' },
        { id: 'cai', label: '财', sub: '生官制枭', x: 200, y: 40, color: '#C9A578' },
        { id: 'sha', label: '煞', sub: '需印转化', x: 200, y: 120, color: '#E07A62' },
        { id: 'yin', label: '印', sub: '护官化煞', x: 60, y: 120, color: '#7FA3D6' }
      ],
      edges: [
        { from: 'guan', to: 'cai', label: '逢官看财' },
        { from: 'cai', to: 'sha', label: '逢财看煞' },
        { from: 'sha', to: 'yin', label: '逢煞看印' },
        { from: 'yin', to: 'guan', label: '逢印看官' }
      ]
    },
    '133': {
      title: '格局生死 · 破格与救应三角',
      ref: '133-002',
      caption: '点掉「甲木比肩」节点，观察己土如何立刻击穿癸水用神。',
      nodes: [
        { id: 'ji', label: '己土', sub: '财来破印', x: 60, y: 80, color: '#C9A578' },
        { id: 'gui', label: '癸水', sub: '子中用神', x: 140, y: 30, color: '#7FA3D6' },
        { id: 'jia', label: '甲木', sub: '比肩救应', x: 220, y: 80, color: '#8DBF97' }
      ],
      edges: [
        { from: 'ji', to: 'gui', label: '财坏印', kind: 'ke' },
        { from: 'jia', to: 'ji', label: '比肩制财', kind: 'save' },
        { from: 'gui', to: 'jia', label: '印生身', kind: 'sheng' }
      ]
    },
    '057': {
      title: '一综星机 · 虚实夹拱力场',
      ref: '057-003',
      caption: '点掉三方「拱星」，体验为何「有夹不如有拱」。',
      nodes: [
        { id: 'ming', label: '命宫', sub: '空位受照', x: 140, y: 78, color: '#D9AE4E' },
        { id: 'jia1', label: '左邻', sub: '夹护', x: 58, y: 40, color: '#A994E0' },
        { id: 'jia2', label: '右邻', sub: '夹护', x: 222, y: 40, color: '#A994E0' },
        { id: 'gong', label: '三方', sub: '虚拱', x: 140, y: 132, color: '#8DBF97' }
      ],
      edges: [
        { from: 'jia1', to: 'ming', label: '夹' },
        { from: 'jia2', to: 'ming', label: '夹' },
        { from: 'gong', to: 'ming', label: '拱照', kind: 'save' }
      ]
    },
    '014': {
      title: '余奴伤主 · 气犯木度解救图',
      ref: '014-001',
      caption: '点掉「金星/水孛」解神，看紫气如何孤立伤木。',
      nodes: [
        { id: 'qi', label: '紫气', sub: '余奴', x: 55, y: 42, color: '#8DBF97' },
        { id: 'mu', label: '木度', sub: '限主', x: 140, y: 80, color: '#D9AE4E' },
        { id: 'jin', label: '金星', sub: '制气解', x: 225, y: 42, color: '#DCD8E6' },
        { id: 'shui', label: '水孛', sub: '生木解', x: 225, y: 120, color: '#7FA3D6' }
      ],
      edges: [
        { from: 'qi', to: 'mu', label: '犯主', kind: 'ke' },
        { from: 'jin', to: 'qi', label: '制气', kind: 'save' },
        { from: 'shui', to: 'mu', label: '生木', kind: 'sheng' }
      ]
    },
    '013': {
      title: '缠度倒限 · 土木互缠通关',
      ref: '013-002',
      caption: '点掉「金星」，观察木克土的直接冲击。',
      nodes: [
        { id: 'mu', label: '木度', sub: '值克', x: 55, y: 80, color: '#8DBF97' },
        { id: 'tu', label: '土星', sub: '限主', x: 145, y: 80, color: '#C9A578' },
        { id: 'jin', label: '金星', sub: '通关', x: 230, y: 80, color: '#DCD8E6' }
      ],
      edges: [
        { from: 'mu', to: 'tu', label: '直克', kind: 'ke' },
        { from: 'tu', to: 'jin', label: '土生金', kind: 'sheng' },
        { from: 'jin', to: 'mu', label: '制木解', kind: 'save' }
      ]
    }
  };

  var api = {
    SURGERY_BAZI: SURGERY_BAZI,
    STAR_PALACES: STAR_PALACES,
    SURGERY_STAR_TASKS: SURGERY_STAR_TASKS,
    MIRROR_PRESETS: MIRROR_PRESETS,
    MIRROR_LENSES: MIRROR_LENSES,
    DETECTIVE_CASES: DETECTIVE_CASES,
    LIMIT_SCENARIOS: LIMIT_SCENARIOS,
    COURT_CASES: COURT_CASES,
    ATLAS_TERMS: ATLAS_TERMS,
    ATLAS_DIAGRAMS: ATLAS_DIAGRAMS
  };

  if (isNode) module.exports = api;
  else root.XP_DATA = api;
})(this);
