/* =========================================================
   从格（cong.js）：给推演工作台用
   ---------------------------------------------------------
   UMD：浏览器挂 window.BZ_CONG，Node 下 require 直接测试。复用 /bazi/bazi.js，不改排盘。

   一、scan(C, 类)     —— 印、比在哪几处，逢冲、落空、入局与否；真从、假从、难从的分界是拿任铁樵所举命造校出来的
   二、mapOf(C, 类)    —— 此类的喜、忌，和「盘上真有这个病」时才立的药
   三、luck(C, 类, 喜忌, 干支) —— 一步运、一年：顺、逆、药、杂，兼看有没有让日主得根
   四、books / cases / ganLines —— 古籍原文与古例

   药的依据：任铁樵《滴天髓阐微·假从》「假行真运」一段，逐病给药；书上没写的（tui: true）按《神峰通考》病药说推。
   引《星平会海》的带 id，与 data/guji 逐字相同（scripts/cong/check.js 核对），可点去原书那一段。
   ========================================================= */
(function (root) {
  'use strict';
  var isNode = typeof module !== 'undefined' && module.exports;
  var B = isNode ? require('./bazi.js') : root.BZ;
  if (!B) return;
  var GAN = B.GAN, ZHI = B.ZHI, GAN_WX = B.GAN_WX, ZHI_WX = B.ZHI_WX, CANG = B.CANG, PNAME = B.PILLAR_NAME;
  var QI = ['本气', '中气', '余气'];

  // 十神五组
  var ZU = { 印: ['正印', '偏印'], 比: ['比肩', '劫财'], 食: ['食神', '伤官'], 财: ['正财', '偏财'], 官: ['正官', '七杀'] };
  var ZU_N = { 印: '印', 比: '比劫', 食: '食伤', 财: '财', 官: '官杀' };
  var ZU_OF = {};
  Object.keys(ZU).forEach(function (k) { ZU[k].forEach(function (s) { ZU_OF[s] = k; }); });

  // shen 所从之神；xi、ji 喜忌；bing 各病之药（先者为主）；tui 是书上没明写、按病药说推的
  var TYPES = {
    sha: { n: '从杀', shen: ['官'], xi: ['官', '财'], ji: ['印', '比', '食'],
      bing: { 比: { yao: ['官'] }, 食: { yao: ['财'] }, 印: { yao: ['财'] } } },
    cai: { n: '从财', shen: ['财'], xi: ['财', '食'], ji: ['印', '比'],
      bing: { 比: { yao: ['官', '食'] }, 印: { yao: ['财'] }, 官: { yao: ['食'] } } },
    er: { n: '从儿', shen: ['食'], xi: ['食', '财'], ji: ['印', '官'],
      bing: { 印: { yao: ['财'], tui: true }, 官: { yao: ['食'], tui: true } } },
    shi: { n: '从势', shen: [], xi: ['财', '官', '食'], ji: ['印', '比'],
      bing: { 比: { yao: ['官'], tui: true }, 印: { yao: ['财'], tui: true } } },
    wang: { n: '从旺', shen: ['比'], xi: ['比', '印'], ji: ['官', '财'],
      bing: { 官: { yao: ['印'], tui: true }, 财: { yao: ['比'], tui: true } } },
    qiang: { n: '从强', shen: ['印', '比'], xi: ['印', '比'], ji: ['官', '财', '食'],
      bing: { 官: { yao: ['印'], tui: true }, 财: { yao: ['比'], tui: true }, 食: { yao: ['印'], tui: true } } }
  };
  var ORDER = ['sha', 'cai', 'er', 'shi', 'wang', 'qiang'];
  var weakType = function (t) { return t === 'sha' || t === 'cai' || t === 'shi'; };      // 以日主无根为成格条件的三类

  // 某一组在原局的每一处：天干（日干不算）与四支藏干
  function placesOf(C, zu) {
    var P = C.pillars, dg = P[2].gan, dw = GAN_WX[dg], out = [];
    P.forEach(function (p, i) {
      if (i !== 2 && ZU_OF[B.shishen(dg, p.gan)] === zu) out.push({ zu: zu, ss: B.shishen(dg, p.gan), i: i, gan: p.gan, tou: true, where: PNAME[i] + '干' + GAN[p.gan], note: [] });
    });
    P.forEach(function (p, i) {
      CANG[p.zhi].forEach(function (g, j) {
        if (ZU_OF[B.shishen(dg, g)] === zu) out.push({ zu: zu, ss: B.shishen(dg, g), i: i, gan: g, zhi: p.zhi, qi: j, tou: false, where: PNAME[i] + '支' + ZHI[p.zhi] + '（' + QI[j] + GAN[g] + '）', note: [] });
      });
    });
    var rels = B.relations(P.map(function (p, i) { return { gan: p.gan, zhi: p.zhi, label: PNAME[i] }; })), kong = B.kongOf(P[2].idx);
    out.forEach(function (x) {
      rels.forEach(function (r) {
        if (r.members.indexOf(x.i) < 0) return;
        var m, onGan = /干/.test(r.text);
        if (x.tou !== onGan) return;
        if (x.tou) { if (r.type === '合') x.note.push('被合'); return; }
        if (r.type === '冲') { x.note.push('逢冲'); if (!(GAN_WX[x.gan] === 2 && ZHI_WX[x.zhi] === 2)) x.chong = true; }      // 辰戌、丑未相冲，土不为冲所拔
        else if ((m = /三[合会](.)[局方]$/.exec(r.text))) {
          x.note.push('入' + m[0]);
          var w = B.WX.indexOf(m[1]);
          if (w !== GAN_WX[x.gan] && !((zu === '印' || zu === '比') && (w === dw || w === (dw + 4) % 5))) x.hua = true;
        }
      });
      if (x.note.indexOf('被合') >= 0) x.he = true;
      // 还当得起一用的：透干未合，或本气、中气未冲未化。余气、被合、被冲、入了别局的只列出来，不算病
      x.live = x.tou ? !x.he : x.qi < 2 && !x.chong && !x.hua;
      if (!x.tou && x.i !== 2 && kong.indexOf(x.zhi) >= 0) x.note.push('落空');
      x.note = x.note.filter(function (n, k, L) { return L.indexOf(n) === k; });
    });
    return out;
  }

  // 照书核一遍。lv：真 / 假 / 难（从儿不管身强弱，从旺从强看有没有逆神）
  function scan(C, t) {
    var T = TYPES[t], P = C.pillars, dg = P[2].gan;
    var fu = placesOf(C, '印').concat(placesOf(C, '比'));
    var bing = Object.keys(T.bing).map(function (z) { return { zu: z, n: ZU_N[z], at: placesOf(C, z), yao: T.bing[z].yao, tui: !!T.bing[z].tui }; }).filter(function (b) { b.live = b.at.some(function (x) { return x.live; }); return b.at.length; }), huo = bing.filter(function (b) { return b.live; });
    var shen = T.shen.reduce(function (L, z) { return L.concat(placesOf(C, z)); }, []);
    var lv, why;
    if (weakType(t)) {
      // 本气之根、本气之印才立得住身。未伤的，从不成；被冲、比劫入了别局的，是假从；印入了别局，如戌印入火局，等于化去
      var ben = fu.filter(function (x) { return x.qi === 0; }), shi = ben.filter(function (x) { return !x.chong && !x.hua; }), shang = ben.filter(function (x) { return x.chong || x.zu === '比' && x.hua; });
      if (shi.length) { lv = '难'; why = shi[0].where.replace(/（.*/, '') + '是' + (shi[0].zu === '比' ? '本气根' : '本气印') + '，未伤'; }
      else if (shang.length) { lv = '假'; why = shang[0].where.replace(/（.*/, '') + (shang[0].zu === '比' ? '有根' : '有印') + '而' + (shang[0].chong ? '逢冲' : '入局'); }
      else { lv = '真'; why = fu.length ? '印比不成根' : '无一处印比'; }
      if (t === 'shi' && lv !== '难' && ['官', '财', '食'].some(function (z) { return !placesOf(C, z).length; })) { lv = '难'; why = '财、官、食伤未齐'; }
    } else if (t === 'er') {
      var men = ZU_OF[B.shishen(dg, CANG[P[1].zhi][0])] === '食', cai = placesOf(C, '财').length > 0;
      lv = !men ? '难' : cai && !huo.length ? '真' : '假';
      why = !men ? '食伤不在提纲' : !cai ? '有儿而无财' : huo.length ? '有儿有财，杂' + huo.map(function (b) { return b.n; }).join('、') : '儿又得儿';
    } else {
      var ling = ZU_OF[B.shishen(dg, CANG[P[1].zhi][0])], ok = ling === '比' || ling === '印';
      lv = !ok ? '难' : huo.length ? '假' : '真';
      why = !ok ? '月令不在印比' : huo.length ? '杂' + huo.map(function (b) { return b.n; }).join('、') : '全局印比';
    }
    if (T.shen.length && !shen.some(function (x) { return x.tou || x.qi === 0; })) { lv = '难'; why = '所从之神不显'; }
    return { type: t, name: T.n, lv: lv, why: why, fu: fu, shen: shen, bing: bing };
  }

  // 从杀而盘有食伤，另有「流通」一取：食伤泄日主、比劫之气去生财，不与官杀相抗，于是食伤为药。
  // 盘无食伤就没有这一取；无财转接，食伤仍会直克官杀，cai 记下来给页面提一句
  function tong(C, t) {
    if (t !== 'sha' || !placesOf(C, '食').length) return null;
    return { cai: placesOf(C, '财').length > 0 };
  }
  // 喜忌药：所从之神恒为喜；别的字，盘上真有它能去的病才算药。liu：按流通取
  function mapOf(C, t, liu) {
    var T = TYPES[t], zu = {}, out = {};
    liu = liu && !!tong(C, t);
    T.xi.forEach(function (z) { zu[z] = 'xi'; });
    T.ji.forEach(function (z) { zu[z] = 'ji'; });
    scan(C, t).bing.forEach(function (b) { if (b.live && !(liu && b.zu === '食')) b.yao.forEach(function (z) { if (T.shen.indexOf(z) < 0) zu[z] = 'yao'; }); });
    if (liu) zu['食'] = 'yao';
    Object.keys(zu).forEach(function (z) { ZU[z].forEach(function (s) { out[s] = zu[z]; }); });
    return out;
  }

  // 一步运、一年。干看本字，支看本气；得根另记：支里藏着日主同气，本气为重
  function luck(C, t, map, idx) {
    var P = C.pillars, dg = P[2].gan, g = idx % 10, z = idx % 12, dw = GAN_WX[dg];
    var a = map[B.shishen(dg, g)] || '', b = map[B.shishen(dg, CANG[z][0])] || '', ms = [a, b];
    var ji = ms.indexOf('ji') >= 0, yao = ms.indexOf('yao') >= 0, xi = yao || ms.indexOf('xi') >= 0;
    var o = { gan: a, zhi: b, tag: ji && xi ? '杂' : ji ? '逆' : yao ? '药' : xi ? '顺' : '平', tone: ji && xi ? 'mix' : ji ? 'weak' : xi ? 'strong' : 'mid', note: '' };
    if (!weakType(t)) return o;
    var k = CANG[z].map(function (x) { return GAN_WX[x]; }).indexOf(dw);
    var chong = P.some(function (p) { return Math.abs(p.zhi - z) === 6 && CANG[p.zhi].some(function (x) { return GAN_WX[x] === dw; }); });
    o.note = k === 0 ? '得根' : chong ? '冲根' : k > 0 ? '微根' : '';
    return o;
  }

  // 五组十神在这一类里为什么取、为什么舍
  var LIYOU = {
    sha: { 官: '所从之神', 财: '生官杀，又制印', 食: '制官杀，书以为忌', 印: '泄官杀，又生比劫', 比: '与官杀相抗' },
    cai: { 财: '所从之神', 食: '生财，又化比劫', 官: '泄财；比劫争财时却能制之', 印: '生日主，又克食伤', 比: '夺财' },
    er: { 食: '所从之神', 财: '儿又得儿，又制印', 官: '泄财克身，与食伤不睦', 印: '克食伤，最忌', 比: '生食伤，不作忌；财轻则怕争财' },
    shi: { 财: '引食伤，助官杀，最宜', 官: '次于财', 食: '又次于官杀', 印: '生日主，又克食伤', 比: '帮身夺财' },
    wang: { 比: '所从之神', 印: '生旺神', 食: '泄旺神之秀，印轻可行', 财: '引比劫相争', 官: '犯旺' },
    qiang: { 印: '所从之神', 比: '所从之神', 食: '与印相克', 财: '破印', 官: '触怒强神' }
  };
  // 十神参考：每组一行理由，两个字各看它与原局天干（连日主）合谁、克谁
  function liyou(C, t) {
    var P = C.pillars, dg = P[2].gan, liu = tong(C, t);
    return ['官', '财', '食', '印', '比'].map(function (z) {
      var why = LIYOU[t][z];
      if (liu && z === '食') why = '泄比劫而生财，流通之药；书以其制官杀为忌';
      if (liu && z === '印') why += '，还克食伤，断其流通';
      if (liu && z === '比') why += '；有食伤可化';
      return { zu: z, n: ZU_N[z], why: why, gan: ZU[z].map(function (ss) {
        var g = -1, he = [], ke = [];
        for (var k = 0; k < 10; k++) if (B.shishen(dg, k) === ss) g = k;
        P.forEach(function (p, i) {
          var who = i === 2 ? '日主' : PNAME[i] + '干' + GAN[p.gan] + '（' + B.shishen(dg, p.gan) + '）';
          if (Math.abs(p.gan - g) === 5) he.push(who);
          else if (i !== 2 && (GAN_WX[g] + 2) % 5 === GAN_WX[p.gan]) ke.push(who);
        });
        return { gan: g, ss: ss, rel: (he.length ? ['合' + he.join('、')] : []).concat(ke.length ? ['克' + ke.join('、')] : []).join('，') };
      }) };
    });
  }

  /* ---------------- 古籍 ---------------- */
  var DTS = '《滴天髓阐微》', ZPZQ = '《子平真诠·论杂格》', SFTK = '《神峰通考》', XPHH = '《星平会海》';
  var BING_BOOK = [
    { s: SFTK + '病药说类', q: '何以为之病？原八字中原所害之神也；何以为之药？如八字原有所害之字，而得一字以去之' },
    { s: XPHH + '五言独步', id: '086-001', q: '有病方为贵，无伤不是奇。' },
    { s: XPHH + '五言独步', id: '086-002', q: '格中如去病，财禄两相随。' }
  ];
  var ZHEN = { s: DTS + '从象', q: '日主孤立无气，无地人元，绝无一毫生扶之意，财官强甚，乃为真从也。' };
  var BOOKS = {
    sha: [ZHEN,
      { s: DTS + '假从', q: '如从官杀，有比劫帮身，逢官运而名高；有食伤破官，行财运而禄重。有印绶泄官，要财运以破印，谓假行真运，不贵亦富，反此者凶' },
      { s: ZPZQ, q: '有弃命从煞者，四柱皆煞，而日主无根，舍而从之，格成大贵。若有伤食，则煞受制而不从，有印则印以化煞而不从。……运喜财官，不宜身旺，食伤则尤忌矣。' },
      { s: DTS + '假从 · 丙申造，丑为伤官', q: '杀势愈旺，格成从杀，用财更妙。年支丑土，生金晦火，故身出官家，早登科甲' },
      { s: SFTK + '弃命从杀格', q: '就要有财，生起其杀，行财杀运，以生用其杀也。畏见八字有根处，及制杀运' },
      { s: XPHH + '六神篇', id: '098-008', q: '此言煞旺太过，日主无依，又加用财生煞，则日愈弱而煞愈旺矣。当之不能，远之不可，只得弃命相从，以免侵凌之患。运行财煞旺地，不易始终之心。一遇岁运归禄日主持强，乃与煞战，以寡敌众，岂能胜乎，凶可知矣。' },
      { s: XPHH + '六神篇', id: '098-063', q: '此言从煞未成之格。日主衰弱，未肯弃命而从财煞。若大运行遇资扶之地，必与财煞争敌，敌之不胜，反遭财煞之害，愈见弱矣。' },
      { s: XPHH + '弃命从煞论', id: '087-054', q: '弃命从煞，须要会煞。' },
      { s: XPHH + '弃命从煞论', id: '087-055', q: '从财忌煞，从煞喜财。' }],
    cai: [ZHEN,
      { s: DTS + '假从', q: '如从财有比劫分争行官杀运必贵，行食伤运必富。有印绶暗生要行财运；有官杀泄气之气，要行食伤运。' },
      { s: DTS + '从象', q: '盖从财最忌比劫运，柱中有食伤，能化比劫生财之妙也。' },
      { s: ZPZQ, q: '四柱皆财而身无气，舍而从之，格成大贵。若透印则身赖印生而不从，有官煞则亦无从财兼从煞之理，其格不成。……运喜伤食财乡，不宜身旺。' },
      { s: SFTK + '弃命从财格', q: '此则不论阴阳日主皆从也。财乃吾妻，身主无力，不能任其财也，只得舍命而从之。' },
      { s: XPHH + '弃命从财格', id: '129-061', q: '此格乃身弱。四柱中全无印绶比肩扶助，天干透财，地支会财，得高寿。行财旺之运，忌煞印之乡。' },
      { s: XPHH + '弃命从煞论', id: '087-053', q: '弃命从财，须要会财。' }],
    er: [
      { s: DTS + '顺局', q: '一出门来只见儿，吾儿成气构门闾：从儿不管身强弱，只要吾儿又得儿。' },
      { s: DTS + '顺局', q: '只见儿者，食伤多也；构门闾者，月建逢食伤也，月为门户，必要食伤在提纲也；不论身强弱者，四柱虽有比劫仍去生助食伤也；吾儿又得儿者，必要局中有财，以成生育之意也。' },
      { s: DTS + '顺局', q: '是以从儿格最忌印运，次忌官运。' }],
    shi: [
      { s: DTS + '从象', q: '从势者，日主无根，四柱财官食伤并旺，不分强弱，又无劫印生扶日主，又不能从一神而去，惟有和解之可也。视其财官食伤之中，何其独旺，则从旺者之势。' },
      { s: DTS + '从象', q: '如三者均停，不分强弱，须行财运以和之，引通食伤之气，助其财官之势则吉；行官杀运次之；行食伤运又次之；如行比劫印绶，必凶无疑。' }],
    wang: [
      { s: DTS + '从象', q: '从旺者，四柱皆比劫，无官杀之制，有印绶之生，旺之极者，从其旺神也。' },
      { s: DTS + '从象', q: '如局中印轻，行伤食亦佳；官杀运，谓之犯旺，凶祸立至；遇财星，群劫相争，九死一生。' }],
    qiang: [
      { s: DTS + '从象', q: '从强者，四柱印绶重重，比劫叠叠，日主又当令。绝无一毫财星官杀之气，谓二人同心，强之极矣，可顺而不可逆也。' },
      { s: DTS + '从象', q: '印绶运亦佳，食伤运有印绶冲克必凶，财官运为触怒强神，大凶。' }]
  };
  // 从杀分阴阳干，各引一句
  var YINYANG = [
    { s: SFTK + '弃命从杀格', q: '若六阳日干，见杀多，只或作杀重身轻看，若日主全无气，亦作弃命看，亦畏见根死。' },
    { s: SFTK + '弃命从杀格', q: '但六阴日干有从之之理，如妇人属阴，亦有从人之道。' }
  ];
  // 《弃命从煞论》按日干逐条：甲乙同一条，余各归各
  var LINES = {
    0: [['087-031', '甲乙无根，怕逢申酉。'], ['087-032', '煞合逢之，双目必朽。'], ['087-033', '甲木无根，生于丑月。'], ['087-034', '水多转贵，金土则折。']],
    1: [['087-031', '甲乙无根，怕逢申酉。'], ['087-032', '煞合逢之，双目必朽。'], ['087-035', '乙木酉月，见水为奇。'], ['087-036', '有根丑绝，无则寅危。']],
    2: [['087-039', '丙火申提，无根从煞。'], ['087-040', '有根南旺，脱根寿促。'], ['087-041', '阳火无根，水乡必忌。']],
    3: [['087-042', '阴火无根，水乡有救。'], ['087-043', '阴火酉月，弃命就财。'], ['087-044', '北方入格，南则为灾。']],
    4: [['087-045', '戊己亥月，身弱为弃。'], ['087-046', '卯月同推，嫌根劫比。']],
    5: [['087-045', '戊己亥月，身弱为弃。'], ['087-046', '卯月同推，嫌根劫比。']],
    6: [['087-047', '庚金无根，寅宫火局。'], ['087-048', '南方有贵，须防寿促。']],
    7: [['087-049', '辛己阴柔，休囚官煞。'], ['087-050', '运限加金，聪明显达。']],
    8: [['087-051', '壬日戌提，癸干未月。'], ['087-052', '运喜东方，逢冲则绝。']],
    9: [['087-051', '壬日戌提，癸干未月。'], ['087-052', '运喜东方，逢冲则绝。']]
  };
  // 任铁樵所举命造（从象、假从、顺局三章），断语节录
  var CASES = {
    sha: [
      { p: '辛巳 辛丑 乙酉 乙酉', q: '支全金局，干透两辛，从杀斯真。……乙未运，冲破金局，木得蟠根，不禄。' },
      { p: '丁卯 壬寅 庚午 丙戌', q: '庚生寅月，支全火局，财生杀旺，绝无一毫生扶之意' },
      { p: '癸巳 乙卯 己亥 癸酉', jia: 1, q: '春土虚脱，杀势当权，财遇旺支，喜其巳亥逢冲破印，格成弃命从杀。第卯酉冲杀，巳酉半会金局，不作真从而论。' },
      { p: '丁丑 壬寅 丙申 壬辰', jia: 1, q: '嫩木逢金，紧贴相冲，运根拔尽，申金又辰土生扶，杀势愈旺，格成从杀，用财更妙。' },
      { p: '乙卯 己卯 戊辰 癸亥', jia: 1, q: '四柱绝无金气。又得亥时，水旺生木，又无火以生化之，格取从官，非身衰论也。' },
      { p: '癸亥 乙卯 己未 丁卯', jia: 1, q: '时干丁火，被年上癸水克去，未土又会木局，不得不从杀矣。' }],
    cai: [
      { p: '戊戌 丙辰 乙未 丙戌', q: '似乎财多身弱，但四柱皆财，其势必从。春土气虚，得丙火发实之，且火乃木之秀气，土乃火之秀气，三者为全' },
      { p: '壬寅 壬寅 庚寅 戊寅', q: '四支皆寅，戊土虽生犹死。喜其两壬透干年月，引通庚金，生扶嫩木而从财也。' },
      { p: '丙寅 庚寅 壬午 乙巳', q: '木当令，而火逢生，一点庚金临绝，丙火力能锻之，从财格真。' }],
    er: [
      { p: '丁卯 壬寅 癸卯 丙辰', q: '支全寅、卯、辰，东方一气，格成水木从儿，以时干丙火为用，所谓儿又生儿。' },
      { p: '己未 丁丑 丙戌 戊戌', q: '满局皆土，格成火土从儿' },
      { p: '甲午 丁丑 甲午 丙寅', q: '木虽进气，又逢禄比帮身，所谓从儿不论身强弱，非身弱论也。' },
      { p: '壬寅 辛亥 辛亥 壬辰', q: '壬水当权，财逢生旺，金水两涵，格取从儿。' }],
    shi: [
      { p: '丙戌 壬辰 癸巳 甲寅', q: '柱中财、官、伤三者并旺，印星伏而无气，日主休囚无根，惟官星当令，须从官星之势。……至亥运帮身，冲去巳火，不禄。所谓弱之极者不可益也。' }],
    wang: [
      { p: '癸卯 乙卯 甲寅 乙亥', q: '支逢两卯之旺、寅之禄，亥之生，干有乙之助，癸之印旺之极矣，从其旺神。' },
      { p: '丙午 甲午 丙午 甲午', q: '四柱皆刃，天干并透甲丙，强旺极矣，可顺而不可逆也。' }],
    qiang: []
  };
  // 与本盘日干同字的古例排前，同五行的次之
  function casesOf(C, t) {
    var dg = C.pillars[2].gan;
    var near = function (c) { var g = GAN.indexOf(c.p.split(' ')[2][0]); return g === dg ? 0 : GAN_WX[g] === GAN_WX[dg] ? 1 : 2; };
    return CASES[t].map(function (c, i) { return { c: c, i: i }; }).sort(function (a, b) { return near(a.c) - near(b.c) || a.i - b.i; }).map(function (x) { return x.c; });
  }
  function booksOf(C, t) {
    var dg = C.pillars[2].gan, L = BOOKS[t].slice();
    if (t === 'sha') L.push(YINYANG[dg % 2]);
    return L;
  }
  function ganLines(C) { return LINES[C.pillars[2].gan].map(function (x) { return { s: XPHH + '弃命从煞论', id: x[0], q: x[1] }; }); }

  var api = { TYPES: TYPES, ORDER: ORDER, ZU: ZU, ZU_N: ZU_N, ZU_OF: ZU_OF, placesOf: placesOf, scan: scan, mapOf: mapOf, tong: tong, liyou: liyou, luck: luck,
    BING_BOOK: BING_BOOK, BOOKS: BOOKS, LINES: LINES, CASES: CASES, booksOf: booksOf, casesOf: casesOf, ganLines: ganLines, DTS: DTS };
  if (isNode) module.exports = api; else root.BZ_CONG = api;
})(this);
