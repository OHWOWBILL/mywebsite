/* 097 寒暖燥湿 · 双生镜（080 藏干日数、081 节气用事共用）
   左为天：太阳走十二宫；右为地：四柱月令。下面一根年轴，从立春到大寒。
   轴自立春起，年柱才可以始终不动（081-018「此以立春日为始」）。每节作十五日，约数。
   过宫照 002「约太阳行度诗」的日数，不照中气当日。书中日数有短有溢，照录，不补。 */
(function () {
  'use strict';
  var G = window.GJT, GAN = G.GAN, ZHI = G.ZHI;
  var JQ = ['立春', '雨水', '惊蛰', '春分', '清明', '谷雨', '立夏', '小满', '芒种', '夏至', '小暑', '大暑', '立秋', '处暑', '白露', '秋分', '寒露', '霜降', '立冬', '小雪', '大雪', '冬至', '小寒', '大寒'];
  var NUM = ['', '一', '二', '三', '四', '五', '六', '七', '八', '九', '十'];
  function han(n) { return n <= 10 ? NUM[n] : n < 20 ? '十' + NUM[n - 10] : NUM[Math.floor(n / 10)] + '十' + NUM[n % 10]; }

  /* 太阳入宫：[宫, 中气, 第几日]，002-009 至 002-015 */
  var RU = [['亥', '雨水', 5], ['戌', '春分', 7], ['酉', '谷雨', 9], ['申', '小满', 10], ['未', '夏至', 9], ['午', '大暑', 8],
    ['巳', '处暑', 9], ['辰', '秋分', 11], ['卯', '霜降', 13], ['寅', '小雪', 12], ['丑', '冬至', 8], ['子', '大寒', 5]];
  var RUD = RU.map(function (r) { return JQ.indexOf(r[1]) * 15 + r[2] - 1; });

  /* 080 各支藏干日数，次序照诀文。0 是「余」，算到三十日 */
  var CANG = { 子: '壬10 癸20', 丑: '癸9 辛3 己0', 寅: '戊7 丙7 甲16', 卯: '甲10 乙20', 辰: '乙9 癸3 戊0', 巳: '庚9 丙16 戊5', 午: '丙10 丁10 己9', 未: '丁9 乙3 己0', 申: '己7 戊3 壬3 庚17', 酉: '庚10 辛20', 戌: '辛9 丁3 戊0', 亥: '戊7 甲5 壬0' };
  var ZI = { 午: '三项相加只有二十九日，少一日，照书。', 巳: '诀文先庚、次丙、后戊，这里照它的次序排。', 丑: '己土收尾，书里只说「余」。', 辰: '戊土收尾，书里只说「余」。', 未: '己土收尾，书里只说「余」。', 戌: '戊土写明十八日。', 亥: '壬水收尾，书里只说「余」。' };
  function cang(z) {
    var sum = 0;
    return CANG[z].split(' ').map(function (s) { var n = +s.slice(1), yu = !n; if (yu) n = 30 - sum; sum += n; return { g: s[0], n: n, yu: yu }; });
  }
  /* 081 一节一格：干+日数；「-」是书里没说的日子，0 是说了归谁、没说几日。寅月两节连写 */
  var YONG = {
    立春: '丙23 甲0', 惊蛰: '-15', 春分: '乙0', 清明: '乙10 癸8', 谷雨: '戊0', 立夏: '戊0', 小满: '-5 丙10', 芒种: '己7 -8', 夏至: '丙丁0',
    小暑: '丁10 乙3 己3', 大暑: '己15', 立秋: '壬10 -5', 处暑: '庚15', 白露: '庚7 辛8', 秋分: '-15', 寒露: '辛7 丁8', 霜降: '己15',
    立冬: '癸7 壬8', 小雪: '-15', 大雪: '壬7 -8', 冬至: '癸0', 小寒: '癸7 辛8', 大寒: '己10 -5' };
  var YZ = {
    惊蛰: '书说乙木「未用事」，没说这几日归谁。', 清明: '乙十日、癸八日，合十八日，比一节多出三日，照书。', 谷雨: '书说「前三戊土盛」，和清明多出的癸水撞在一处，照书。',
    小满: '书说过五日才到丙火，前五日没说。', 芒种: '书只说己土「中停七日」。', 小暑: '三项合十六日，多一日，照书。', 立秋: '书只说壬水十日，余五日没说。', 秋分: '书里没有秋分这一句。',
    霜降: '诀文写的是己土，不是戊土，照书。', 小雪: '书里没有小雪这一句。', 大雪: '书只说壬水七日，余下没说。', 大寒: '书只说己土十日，余五日没说。' };
  function seg(s) { return s.split(' ').map(function (x) { var m = /^(\D+)(\d+)$/.exec(x); return { g: m[1] === '-' ? '' : m[1], n: +m[2] || (m[1] === '甲' ? 7 : 15), yu: m[1] === '甲', wu: !+m[2] }; }); }
  function pick(segs, n) { for (var i = 0, a = 0; i < segs.length; i++) { a += segs[i].n; if (n <= a) return segs[i].g; } return ''; }

  /* ---- 一日的天与地 ---- */
  function at(d) {
    var t = Math.floor(d / 15), m = Math.floor(d / 30), k = 11;
    for (var i = 0; i < 12; i++) if (d >= RUD[i]) k = i;
    var a = RUD[k], b = k === 11 ? RUD[0] + 360 : RUD[k + 1], dd = d < RUD[0] ? d + 360 : d;
    return { jq: JQ[t], t: t, day: d % 15 + 1, zhi: ZHI[(m + 2) % 12], m: m, md: d % 30 + 1, gong: RU[k][0], k: k, f: (dd - a) / (b - a) };
  }
  function yong(d) { var w = at(d); return w.m === 0 ? pick(seg(YONG.立春), w.md) : pick(seg(YONG[w.jq]), w.day); }

  /* ---- 三局，八字虚拟。时柱三换，都合五鼠遁 ---- */
  var JU = {
    乙: { n: '乙木', nian: '辛未', ri: '乙卯', shi: { 火: '丁亥', 水: '癸未', 无: '己卯' } },
    丙: { n: '丙火', nian: '丙午', ri: '丙午', shi: { 火: '丁酉', 水: '壬辰', 无: '甲午' } },
    庚: { n: '庚金', nian: '辛亥', ri: '庚申', shi: { 火: '丙戌', 水: '癸未', 无: '庚辰' } }
  };
  function yue(nian, zhi) { return GAN[(GAN.indexOf(nian[0]) % 5 * 2 + 2 + (ZHI.indexOf(zhi) + 10) % 12) % 10] + zhi; }   // 五虎遁
  function shu(ri, zhi) { return GAN[(GAN.indexOf(ri[0]) % 5 * 2 + ZHI.indexOf(zhi)) % 10] + zhi; }                       // 五鼠遁
  function zhu(s) { var J = JU[s.ri]; return [J.nian, yue(J.nian, at(s.d).zhi), J.ri, J.shi[s.shi]]; }

  function duanq(d) { return d < 90 ? '春' : d < 135 ? '至前' : d < 150 ? '夏至' : d < 180 ? '伏' : d < 270 ? '秋' : d < 300 ? '亥' : d < 315 ? '大雪' : '至后'; }
  /* 断。good 1 得 0 失，缺则不论；huo/shui 这一颗是救(1)是害(0)还是不着力(-)；g 是通用推断 */
  function duan(s) {
    var z = zhu(s), q = duanq(s.d), gs = [z[0][0], z[1][0], z[3][0]], w = at(s.d);
    var shui = gs.filter(function (g) { return G.GWX[g] === '水'; })[0], huo = gs.filter(function (g) { return G.GWX[g] === '火'; })[0];
    var x = shui ? shui + '水' : '', h = huo ? huo + '火' : '';
    if (q === '春' || q === '秋') return { b: '不在寒暖两头', s: '这几象只讲冬夏，' + (q === '春' ? '春' : '秋') + '月的寒暖书里没写。往两头拖。', j: ['wang'] };
    var xia = q === '至前' || q === '夏至' || q === '伏';
    if (s.ri === '乙') {
      if (xia) return x ? { good: 1, shui: 1, huo: 0, g: 1, b: x + '来救', s: '夏木怕焚，' + x + '浇得住。水在夏天力弱，又要金来生它。书举的是甲日，乙日照推。', j: ['jia', 'jia2'] }
        : h ? { good: 0, huo: 0, g: 1, b: h + '成了害', s: '冬天救它的那颗火，到夏天只会再烧一层。书举的是甲日，乙日照推。', j: ['jia'] }
          : { good: 0, g: 1, b: '木怕火焚', s: '月令火旺，天干没有水。换上癸水看看。', j: ['jia'] };
      if (q === '亥') return { good: 0, huo: '-', shui: '-', b: x ? '全阴，另有水制' : '过于寒薄', s: '八字干支全阴，又在亥月。' + (x ? '有水制的，书里另作温和看，不照寒薄断。' : '书说遇暖也难发，但要日干衰弱才全合；这里乙坐卯有根，只合一半。'), j: x ? ['han', 'wen'] : ['han'] };
      if (q === '大雪') return { good: 0, huo: '-', shui: 0, b: x ? '寒上加寒' : h ? '火来早了' : '水凝成冰', s: x ? '阴气正深，天干又透' + x + '。' : h ? '丁火已透，可一阳未动，还解不了冻。四柱不换，再拖过冬至。' : '阴气正深，天干没有火。', j: ['dax'] };
      return h ? { good: 1, huo: 1, b: '一阳解冻', s: (w.zhi === '子' ? '和大雪时八字一字不差，只是过了冬至。' : '至后阳气渐长。') + '丁火透出，没有壬癸来克，合这一象。', j: ['ru'] }
        : x ? { good: 0, shui: 0, b: '冻解不开', s: '至后要见丙丁、不见壬癸，这里恰好相反。', j: ['ru'] }
          : { good: 0, b: '有阳无火', s: '一阳虽动，天干不见丙丁，这一象还不成。', j: ['ru'] };
    }
    if (s.ri === '丙') {
      if (q === '至前') return x ? { good: 0, shui: 0, huo: 0, g: 1, b: '水激反凶', s: '火势还在往上，' + x + '压不住，反把它激怒。书说的是岁运逢水，原局透水照此推。', j: ['ji'] }
        : { good: 0, huo: 0, b: '过于燥烈', s: '夏至之前，火势只升不降，最怕岁运撞上水。', j: ['zao'] };
      if (q === '夏至') return x ? { shui: '-', huo: 0, b: '一阴才生', s: x + '开始站得住了。书要到六月，才作三伏生寒。', j: ['yin'] }
        : { good: 0, huo: 0, b: '阳极无济', s: '阴气虽生，天干没有水接它，火仍太过。', j: ['ji2'] };
      if (q === '伏') return x ? { good: 1, shui: 1, huo: 0, b: '三伏生寒', s: '同是' + x + '，夏至前是激，到六月成了济。只怕戊己透出来克住它。', j: ['fu'] }
        : { good: 0, huo: 0, b: '火太过', s: '六月暑深，该有壬癸来济，天干却不见。', j: ['ji2'] };
      return x ? { good: 0, shui: 0, huo: 1, g: 1, b: '水又成了害', s: '六月救它的那颗水，冬天正当令，只会压住丙火。书里没写丙日冬生。', j: [q === '至后' ? 'yang' : q === '大雪' ? 'dax' : 'wang'] }
        : { good: q === '至后' ? 1 : undefined, huo: q === '至后' ? 1 : '-', g: 1, b: q === '至后' ? '火可用了' : '火还弱', s: q === '至后' ? '一阳已动，火能解冻。书里没写丙日冬生，照这句推。' : '冬水当令，一阳未动。书里没写丙日冬生。', j: [q === '至后' ? 'yang' : q === '大雪' ? 'dax' : 'wang'] };
    }
    if (xia) return x ? { good: 1, shui: 1, huo: 0, g: 1, b: '水来降火', s: '夏火克金，' + x + '制得住火。书里这几象没写庚日夏生。', j: ['wang'] }
      : { good: 0, huo: 0, g: 1, b: h ? '火上加火' : '金怕夏火', s: '夏火克金，' + (h ? '天干再透' + h + '，更重。' : '天干没有水来挡。') + '书里这几象没写庚日夏生。', j: ['wang'] };
    return x ? { good: 0, shui: 0, b: '金寒水冷', s: '庚生冬月，金的气都泄给水，又透' + x + '，是子多母苦。', j: ['leng', 'geng'] }
      : h ? { good: 1, huo: 1, g: 1, b: '有火暖局', s: h + '透出，寒气可解。书里讲的是行东南暖运，也只许安身，家里仍有忧；原局见火照此推。', j: ['dong'] }
        : { good: 0, b: '过于清冷', s: '庚生冬月，天干不见火，只等运里来暖。', j: ['qing'] };
  }

  /* ---- 原文句 ---- go: [小题, 日主, 第几日, 时上] */
  function D(jq, n) { return JQ.indexOf(jq) * 15 + (n || 1) - 1; }
  var ju = {
    wang: { at: '097-007', q: '春木旺寅卯辰，夏火旺巳午未，秋金旺申酉戌，冬水旺亥子丑', go: [0, '乙', D('春分'), '火'] },
    yang: { at: '097-018', q: '火得用，则虽坚冰寒冻，亦可解矣', go: [0, '丙', D('冬至', 3), '火'] },
    ru:   { at: '097-018', q: '如乙日坐亥卯未之神生于至后，见丙丁，无壬癸透克者，当合此象', go: [0, '乙', D('冬至', 3), '火'] },
    dax:  { at: '097-020', q: '大雪时过寒更增，六阳深处水凝冰', go: [0, '乙', D('大雪', 8), '火'] },
    yin:  { at: '097-023', q: '夏以阳极，至后则一阴发生', go: [0, '丙', D('夏至', 3), '水'] },
    fu:   { at: '097-023', q: '生于六月，坐下寅午戌之神，见壬癸为官印，不有戊己透克者', go: [0, '丙', D('大暑'), '水'] },
    ji2:  { at: '097-027', q: '阳极阴生夏用丙丁，则太过得壬水，济之为贵', go: [0, '丙', D('大暑'), '无'] },
    han:  { at: '097-048', q: '四柱纯阴，生于十月，空绝五阳之根，日干又见衰弱', go: [0, '乙', D('小雪'), '火'] },
    wen:  { at: '097-052', q: '有水制者，作温和之性，不在此论', go: [0, '乙', D('小雪'), '水'] },
    zao:  { at: '097-053', q: '四柱纯火，生于夏至之前，其性炎烈', go: [0, '丙', D('芒种', 8), '无'] },
    ji:   { at: '097-055', q: '夏火炎炎势不衰，一逢水激便为灾', go: [0, '丙', D('芒种', 8), '水'] },
    qing: { at: '097-061', q: '此言金本过于清寒，不遇和暖运', go: [0, '庚', D('冬至', 3), '无'] },
    leng: { at: '097-063', q: '金水无成寒到底，清凉难免岁时忧', go: [0, '庚', D('小寒'), '水'] },
    dong: { at: '097-064', q: '东南赖有资身策，犹恐伤妻抱子愁', go: [0, '庚', D('冬至', 3), '火'] },
    geng: { at: '097-065', q: '如庚金生于亥子丑之地，子多母苦之状为太过', go: [0, '庚', D('大雪', 8), '水'] },
    jia:  { at: '097-152', q: '假如甲日夏生，遭火焚化，得壬癸亥子相我为救', go: [0, '乙', D('大暑'), '水'] },
    jia2: { at: '097-152', q: '但水先受火土耗克，不能为我之福，必欲求金，转生水旺', go: [0, '乙', D('小暑'), '水'] }
  };
  /* 080：一支一句；081：一节一句；002：一宫一句 */
  [['子', '002', '假如子上十日壬，中旬下旬方是癸'], ['丑', '003', '丑宫九日癸之余，除却三辛皆属己'], ['寅', '004', '寅宫戊丙各七朝，十六甲木方堪器'], ['卯', '005', '卯宫阳木朝初旬，中下两旬阴木是'],
    ['辰', '006', '三月九朝尤是乙，三日癸库余戊奇'], ['巳', '007', '初夏九日生庚金，十六丙火五戊时'], ['午', '008', '午宫阳火属上旬，丁火十日九日己'], ['未', '009', '未宫九日丁火明，三朝是乙余是己'],
    ['申', '010', '孟秋己七戊三朝，三壬十七庚金备'], ['酉', '011', '酉宫还有十日庚，二十辛金属旺地'], ['戌', '012', '戌宫九日辛金胜，三丁十八戊土具'], ['亥', '013', '亥宫七戊五日甲，余皆壬旺君须记']
  ].forEach(function (x) { ju['c' + x[0]] = { at: '080-' + x[1], q: x[2], go: [1, '乙', (ZHI.indexOf(x[0]) + 10) % 12 * 30 + 4, '火'] }; });
  ju.he = { at: '080-015', q: '每月三十日合而成数', go: [1, '乙', D('夏至', 15), '火'] };
  var JL = {};   // 节气 → 句
  [['001', '立春念三丙火用，余日甲木旺提纲', '立春 雨水'], ['002', '惊蛰乙木未用事，春分乙木正相当', '惊蛰 春分'], ['003', '清明乙木十日管，后来八日癸水洋', '清明'], ['004', '谷雨前三戊土盛，其中土旺要消详', '谷雨'],
    ['005', '立夏又伏戊土取，小满过五丙火光', '立夏 小满'], ['006', '芒种己土相当好，中停七日土高强', '芒种'], ['007', '夏至阴生阳极利，丙丁火旺有主张', '夏至'], ['008', '小暑十日丁火旺，后来三日乙木芳', '小暑'],
    ['009', '己土三日威风胜，大暑十五己土黄', '大暑'], ['010', '立秋十日壬水涨，处暑十五庚金良', '立秋 处暑'], ['011', '白露七日庚金旺，八日辛兮福独行', '白露'], ['012', '寒露七日辛金管，八日丁火又来临', '寒露'],
    ['013', '霜降己土十五日，其中杂气取无妨', '霜降'], ['014', '立冬七日癸水旺，壬水八日更流忙', '立冬'], ['015', '大雪七日壬水管，冬至癸水更潺江', '大雪 冬至'], ['016', '小寒七日癸水养，八日辛金丑库藏', '小寒'], ['017', '大寒十日己土旺，术者精究仔细详', '大寒']
  ].forEach(function (x) { x[2].split(' ').forEach(function (t, i) { JL[t] = 'j' + x[0]; if (!i) ju['j' + x[0]] = { at: '081-' + x[0], q: x[1], go: [2, '乙', D(t, 3), '火'] }; }); });
  ju.shi = { at: '081-018', q: '此以立春日为始', go: [2, '乙', 0, '火'] };
  ju.hou = { at: '081-019', q: '且立春为节，雨水为候，又为中气，余仿此', go: [2, '乙', D('雨水'), '火'] };
  ['大寒五日子相迎', '雨水五日居亥上', '春分初七戌分明', '谷雨九晨临酉位', '小满十日便过申', '夏至九晨归未上', '大暑八日午运行', '处暑当加九日巳', '秋分十一始来辰', '霜降十三乌出卯', '小雪十二始居寅', '冬至八日来丑位']
    .forEach(function (q, i) { ju['r' + (i + 11) % 12] = { at: '002-0' + ('0' + (9 + Math.ceil(i / 2))).slice(-2), q: q, go: [2, '乙', RUD[(i + 11) % 12], '火'] }; });

  /* ---- 画 ---- viewBox 340 × 250 */
  var CX = 80, CY = 82, X0 = 20, XW = 316, T = ['寒暖', '司令', '节气'];
  function X(d) { return X0 + d / 360 * XW; }
  function f(n) { return n.toFixed(1); }
  function wx(c) { return 'wx-' + (G.GWX[c[0]] || G.ZWX[c]); }
  function pol(r, deg) { var a = deg * Math.PI / 180; return f(CX + r * Math.cos(a)) + ' ' + f(CY + r * Math.sin(a)); }
  function shan(i) { var c = 90 + i * 30; return 'M' + pol(76, c - 15) + 'A76 76 0 0 1 ' + pol(76, c + 15) + 'L' + pol(43, c + 15) + 'A43 43 0 0 0 ' + pol(43, c - 15) + 'Z'; }

  function init(el, api) {
    var s = { tab: 0, ri: '乙', d: D('大雪', 8), shi: '火' }, old = {};
    if (api.slug === '080') { s.tab = 1; s.d = D('大雪', 4); }
    if (api.slug === '081') s.tab = 2;
    var h = '<defs><linearGradient id="sj-hn">' + [[0, '#7FA3D6', .5], [45, '#968FA6', .3], [140, '#E07A62', .6], [175, '#E07A62', .6], [230, '#968FA6', .3], [315, '#7FA3D6', .7], [360, '#7FA3D6', .6]].map(function (x) {
      return '<stop offset="' + (x[0] / 360).toFixed(3) + '" stop-color="' + x[1] + '" stop-opacity="' + x[2] + '"/>';
    }).join('') + '</linearGradient></defs>';
    // 天盘
    h += '<g class="sj-pan"><circle class="sj-hit" cx="80" cy="82" r="84"/>';
    for (var i = 0; i < 12; i++) { var p = G.ring(i, CX, CY, 53); h += '<path class="sj-shan" data-g="' + ZHI[i] + '" d="' + shan(i) + '"/><text class="sj-gong" data-g="' + ZHI[i] + '" x="' + f(p.x) + '" y="' + f(p.y) + '">' + ZHI[i] + '</text>'; }
    h += '<text class="sj-jq" x="80" y="72"></text><text class="sj-s" data-t="ri" x="80" y="91"></text><text class="sj-s" data-t="gong" x="80" y="107"></text>' +
      '<g class="sj-ri"><circle r="9"/><circle class="in" r="5"/></g></g>';
    h += '<g class="sj-di"></g>';
    // 年轴
    h += '<g class="sj-zhou" role="slider" tabindex="0" aria-label="出生时令" aria-valuemin="1" aria-valuemax="360"><rect class="sj-hit" x="0" y="174" width="340" height="78"/>' +
      '<text class="sj-s" x="8" y="184">天</text><text class="sj-s" x="8" y="239">地</text>' +
      '<rect x="' + X0 + '" y="196" width="' + XW + '" height="25" fill="url(#sj-hn)"/><g class="sj-tiao"></g>';
    RUD.forEach(function (d, i) { h += '<path class="sj-ke" d="M' + f(X(d)) + ' 178V196"/>'; var e = i === 11 ? 360 : RUD[i + 1]; if (i < 11) h += '<text class="sj-k" data-g="' + RU[i][0] + '" x="' + f(X((d + e) / 2)) + '" y="186">' + RU[i][0] + '</text>'; });
    h += '<text class="sj-k" data-g="子" x="' + f(X(RUD[0] / 2)) + '" y="186">子</text>';
    for (i = 0; i < 12; i++) { h += '<text class="sj-k sj-yk" data-z="' + ZHI[(i + 2) % 12] + '" x="' + f(X(i * 30 + 15)) + '" y="238">' + ZHI[(i + 2) % 12] + '</text>' + (i ? '<path class="sj-ke" d="M' + f(X(i * 30)) + ' 226V246"/>' : ''); }
    for (i = 0; i < 24; i += 3) h += '<path class="sj-ke" d="M' + f(X(i * 15)) + ' 196V221"/><text class="sj-l" x="' + f(X(i * 15) + 3) + '" y="208">' + JQ[i] + '</text>';
    h += '<g class="sj-biao"><path d="M0 193V229"/><circle cy="208.5" r="8"/></g></g>';
    el.innerHTML = '<div class="sj-tou"><div class="sj-tabs"></div><div class="sj-rz gt-row" role="group" aria-label="日主"></div></div><p class="gt-wen"></p><div class="gt-stage"><svg viewBox="0 0 340 250" role="group" aria-label="天盘与四柱">' + h +
      '</svg></div><div class="gt-jie" aria-live="polite"></div>';
    var $ = function (q) { return el.querySelector(q); }, $$ = function (q) { return [].slice.call(el.querySelectorAll(q)); };
    var di = $('.sj-di'), zhou = $('.sj-zhou'), pan = $('.sj-pan');

    function bar(segs, x, w, y, sum, now, num) {
      var o = '', a = 0;
      segs.forEach(function (c) {
        var l = x + a / sum * w, ww = c.n / sum * w; a += c.n;
        var on = c.g && c.g === now;
        o += '<g class="sj-seg' + (on ? ' on' : '') + (c.g ? ' ' + wx(c.g) : ' kong') + '"><rect x="' + f(l + .7) + '" y="' + y + '" width="' + f(ww - 1.4) + '" height="19" rx="2"/>' +
          (c.g ? '<text x="' + f(l + ww / 2) + '" y="' + (y + 10) + '">' + c.g + '</text>' : '') + (num && ww > 11 ? '<text class="sj-n" x="' + f(l + ww / 2) + '" y="' + (y + 27) + '">' + (c.g ? c.yu ? '余' : c.wu ? '' : han(c.n) : '未言') + '</text>' : '') + '</g>';
      });
      return o;
    }
    function drawDi(w, R) {
      var z = zhu(s), xs = [190, 232, 274, 316], BX = 170, BW = 166, o = '';
      var mark = function (g) { if (s.tab) return ''; var v = R[{ 火: 'huo', 水: 'shui' }[G.GWX[g]]]; return v === 1 ? 'jiu' : v === 0 ? 'hai' : v === '-' ? 'ping' : ''; };
      z.forEach(function (c, i) {
        var mk = i % 2 ? mark(c[0]) : '';
        o += '<g class="sj-z' + (i === 1 && old.zhi && old.zhi !== w.zhi || i === 3 && old.shi && old.shi !== c ? ' xin' : '') + '"><text class="sj-s" x="' + xs[i] + '" y="8">' + (i === 2 ? '日主' : '年月日时'[i]) + '</text>' +
          (mk ? '<circle class="sj-mk ' + mk + '" cx="' + xs[i] + '" cy="33" r="15.5"/>' : '') +
          '<text class="sj-gz ' + wx(c[0]) + '" x="' + xs[i] + '" y="34">' + c[0] + '</text><text class="sj-gz ' + wx(c[1]) + '" x="' + xs[i] + '" y="65">' + c[1] + '</text></g>';
      });
      var cs = cang(w.zhi), now = pick(cs, w.md), sum = cs.reduce(function (a, c) { return a + c.n; }, 0);
      if (sum < 30) cs = cs.concat([{ g: '', n: 30 - sum }]);
      o += '<path class="sj-lian" d="M232 78V81M' + BX + ' 84V81H' + (BX + BW) + 'V84"/>' + bar(cs, BX, BW, 84, 30, now, 1);
      var cx = BX + (w.md - .5) / 30 * BW;
      o += '<path class="sj-zhen" d="M' + f(cx) + ' 82V105"/>';
      if (s.tab) {
        var y = 138;
        if (w.m === 0) o += bar(seg(YONG.立春), BX, BW, y, 30, yong(s.d), 1);
        else [0, 1].forEach(function (i) {
          var t = JQ[w.m * 2 + i], g = seg(YONG[t]), n = g.reduce(function (a, c) { return a + c.n; }, 0);
          o += bar(g, BX + i * (BW / 2 + 1), BW / 2 - 1, y, n, t === w.jq ? yong(s.d) : 'x', 1);
        });
        o += '<text class="sj-s sj-z0" x="' + BX + '" y="130">' + (s.tab === 1 ? '081 另一诀' : JQ[w.m * 2]) + '</text>' + (s.tab === 2 ? '<text class="sj-s sj-z0" x="' + (BX + BW / 2 + 1) + '" y="130">' + JQ[w.m * 2 + 1] + '</text>' : '');
      } else {
        o += '<text class="sj-s" x="186" y="144">换时上</text>';
        ['火', '水', '无'].forEach(function (k, i) {
          var g = JU[s.ri].shi[k][0], x = 230 + i * 43, on = s.shi === k;
          o += '<g class="gt-node ' + wx(g) + (on ? ' on' : ' is-ying') + '" data-s="' + k + '" role="button" tabindex="0" aria-pressed="' + on + '" aria-label="时柱换' + JU[s.ri].shi[k] + '"><rect class="sj-hit" x="' + (x - 21.5) + '" y="122" width="43" height="46"/><circle cx="' + x + '" cy="144" r="16"/><text x="' + x + '" y="144.5">' + g + '</text></g>';
        });
      }
      di.innerHTML = o;
      old.zhi = w.zhi; old.shi = z[3];
    }
    function tiao() {   // 轴上一条细线：时上这个字，这一节里得失如何
      var o = '';
      if (!s.tab) for (var i = 0; i < 24; i++) {
        var R = duan({ ri: s.ri, d: i * 15 + 7, shi: s.shi });
        var v = R[{ 火: 'huo', 水: 'shui', 无: 'good' }[s.shi]];
        if (v !== undefined) o += '<rect class="' + (v === 1 ? 'jiu' : v === 0 ? 'hai' : 'ping') + '" x="' + f(X(i * 15)) + '" y="221.5" width="' + f(XW / 24 + .2) + '" height="3.5"/>';
      }
      $('.sj-tiao').innerHTML = o;
    }
    function draw(all) {
      var w = at(s.d), R = duan(s), key = [s.tab, s.ri, s.shi, s.d].join();
      if (all) {
        $('.sj-tabs').innerHTML = api.tabs(T, s.tab, 'data-j');
        $('.sj-rz').innerHTML = s.tab ? '' : Object.keys(JU).map(function (k) { return '<button type="button" data-r="' + k + '" aria-pressed="' + (k === s.ri) + '">' + JU[k].n + '</button>'; }).join('');
        $('.gt-wen').textContent = ['拖年轴：时上这一字，几时是救，几时是害？', '拖年轴，看月支藏干逐日换班，轮到谁？', '慢慢拖过一个月：月支和太阳，哪个先换？'][s.tab];
        tiao();
      }
      // 太阳：本宫从后一支那边进，往前一支那边出
      var a = 90 + ZHI.indexOf(w.gong) * 30 + 15 - w.f * 30;
      $('.sj-ri').setAttribute('transform', 'translate(' + pol(76, a) + ')');
      $('.sj-biao').setAttribute('transform', 'translate(' + f(X(s.d + .5)) + ')');
      $('.sj-jq').textContent = w.jq;
      $('[data-t="ri"]').textContent = '第' + han(w.day) + '日';
      $('[data-t="gong"]').textContent = '日在' + w.gong;
      $$('[data-g]').forEach(function (e) { e.classList.toggle('on', e.getAttribute('data-g') === w.gong); });
      $$('[data-z]').forEach(function (e) { e.classList.toggle('on', e.getAttribute('data-z') === w.zhi); });
      zhou.setAttribute('aria-valuenow', s.d + 1); zhou.setAttribute('aria-valuetext', w.jq + '第' + han(w.day) + '日');
      if (old.key === key) return;
      old.key = key;
      drawDi(w, R);
      var b, p, j, c = '', tong = '', sl = pick(cang(w.zhi), w.md), ys = yong(s.d);
      if (s.tab === 0) { b = R.b; p = R.s; j = R.j; c = R.good === 1 ? 'good' : R.good === 0 ? 'bad' : ''; tong = R.g ? '<span class="gt-tong">通用</span>' : ''; }
      else if (s.tab === 1) {
        b = sl ? sl + G.GWX[sl] + '司令' : '书未言';
        p = w.zhi + '月第' + han(w.md) + '日。' + (ZI[w.zhi] || '') + (!ys ? '081 这一日没说。' : ys.indexOf(sl) >= 0 && sl ? '081 也归' + ys + '，两诀相合。' : '081 说归' + ys + '，两诀不同，并存。');
        j = w.zhi === '午' ? ['c午', 'he'] : ['c' + w.zhi];
      } else {
        var k = w.m, guo = s.d >= RUD[k], r = RU[k];
        b = guo ? '天也换了' : '地先换，天未换';
        p = JQ[k * 2] + '是节，一到就换' + w.zhi + '月；太阳' + (guo ? '到' + r[1] + '第' + han(r[2]) + '日已进' + r[0] + '宫。' : '还在' + w.gong + '宫，要等' + r[1] + '第' + han(r[2]) + '日才进' + r[0] + '宫。') + (YZ[w.jq] || (ys ? '用事的是' + ys + '。' : ''));
        j = ['r' + k, JL[w.jq]];
      }
      var html = '<b class="' + c + '">' + b + '</b>' + tong + '<small class="sj-zhu">八字虚拟，每节约作十五日</small><p>' + p + '</p>';
      if (html !== old.html) { $('.gt-jie').innerHTML = html; old.html = html; }
      if (j.join() !== old.j) { api.light(j); old.j = j.join(); }
    }
    function set(d) { d = Math.round(d); d = Math.max(0, Math.min(359, d)); if (d !== s.d) { s.d = d; draw(); } }
    var mvz = function (p) { set((p.x - X0) / XW * 360 - .5); };
    api.drag(zhou, { start: mvz, move: mvz });
    function mvp(p) {   // 盘上拖太阳：角度反查入宫
      var x = p.x - CX, y = p.y - CY;
      if (x * x + y * y < 200) return;
      var a = (Math.atan2(y, x) * 180 / Math.PI - 75 + 720) % 360, i = Math.floor(a / 30), fr = 1 - (a - i * 30) / 30;
      var k = RU.findIndex(function (r) { return r[0] === ZHI[i]; }), b = k === 11 ? RUD[0] + 360 : RUD[k + 1];
      set(Math.min(b - 1, Math.round(RUD[k] + fr * (b - RUD[k]))) % 360);
    }
    api.drag(pan, { start: mvp, move: mvp });
    function shi(k) { s.shi = k; draw(true); var e = $('[data-s="' + k + '"]'); if (e) e.focus({ preventScroll: true }); }
    el.addEventListener('click', function (ev) {
      var t = ev.target.closest('[data-j],[data-r],[data-s]');
      if (!t) return;
      if (t.hasAttribute('data-s')) return shi(t.getAttribute('data-s'));
      var q = t.hasAttribute('data-j') ? 'data-j' : 'data-r', v = t.getAttribute(q);
      if (q === 'data-j') s.tab = +v; else s.ri = v;
      draw(true);
      $('[' + q + '="' + v + '"]').focus({ preventScroll: true });
    });
    el.addEventListener('keydown', function (ev) {
      var t = ev.target.closest('[data-s]');
      if (t && (ev.key === 'Enter' || ev.key === ' ')) { ev.preventDefault(); shi(t.getAttribute('data-s')); }
      if (ev.target === zhou && /^Arrow(Left|Right)$/.test(ev.key)) { ev.preventDefault(); set(s.d + (ev.key === 'ArrowLeft' ? -1 : 1)); }
    });
    draw(true);
    return { go: function (v) { s.tab = v[0]; s.ri = v[1]; s.d = v[2]; s.shi = v[3]; draw(true); } };
  }

  function test(ok, text) {
    var HU = { 甲: '丙', 己: '丙', 乙: '戊', 庚: '戊', 丙: '庚', 辛: '庚', 丁: '壬', 壬: '壬', 戊: '甲', 癸: '甲' };
    Object.keys(HU).forEach(function (g) { ok(yue(g + '子', '寅')[0] === HU[g], g + '年寅月五虎遁不合'); });
    ok(yue('辛未', '子') === '庚子' && yue('辛未', '未') === '乙未' && yue('辛未', '丑') === '辛丑' && yue('丙午', '午') === '甲午', '月柱');
    Object.keys(JU).forEach(function (r) {
      var J = JU[r];
      [J.nian, J.ri].concat(Object.keys(J.shi).map(function (k) { return J.shi[k]; })).forEach(function (c) { ok(GAN.indexOf(c[0]) % 2 === ZHI.indexOf(c[1]) % 2, c + ' 不成干支'); });
      Object.keys(J.shi).forEach(function (k) {
        ok(shu(J.ri, J.shi[k][1]) === J.shi[k], J.shi[k] + ' 五鼠遁不合');
        ok(k === '无' ? '火水'.indexOf(G.GWX[J.shi[k][0]]) < 0 : G.GWX[J.shi[k][0]] === k, J.shi[k] + ' 五行');
        for (var d = 0; d < 360; d++) {
          var R = duan({ ri: r, d: d, shi: k });
          ok(R.b && R.s && R.j.length && R.j.length < 3 && R.j.every(function (x) { return ju[x]; }), r + k + d + ' 断缺');
        }
      });
    });
    ok('卯' === JU.乙.ri[1] && '寅午戌'.indexOf(JU.丙.ri[1]) >= 0, '坐支不合书');
    // 与原文吉凶相合
    var q = function (r, d, k) { return duan({ ri: r, d: d, shi: k }).good; };
    ok(q('乙', 330, '火') === 1 && q('乙', 320, '火') === 1 && q('乙', 320, '水') === 0 && q('乙', 320, '无') === 0, '一阳解冻');
    ok(q('乙', 307, '火') === 0 && q('乙', 165, '火') === 0 && q('乙', 165, '水') === 1, '乙局冬夏');
    ok(q('丙', 125, '水') === 0 && q('丙', 125, '无') === 0 && q('丙', 165, '水') === 1 && q('丙', 165, '无') === 0, '丙局夏至前后');
    ok(zhu({ ri: '丙', d: 165, shi: '水' }).every(function (c) { return '戊己'.indexOf(c[0]) < 0; }), '三伏局不可透戊己');
    ok(zhu({ ri: '乙', d: 285, shi: '火' }).every(function (c) { return GAN.indexOf(c[0]) % 2 && ZHI.indexOf(c[1]) % 2; }), '亥月纯阴');
    ok(zhu({ ri: '乙', d: 314, shi: '火' }).join() === zhu({ ri: '乙', d: 315, shi: '火' }).join(), '冬至前后八字应同');
    // 日数与诀文
    Object.keys(CANG).forEach(function (z) {
      var c = cang(z), n = c.reduce(function (a, x) { return a + x.n; }, 0);
      ok(n === (z === '午' ? 29 : 30), z + '日数 ' + n);
      c.forEach(function (x) { ok(x.g === '乙' && z === '卯' || x.g === '甲' && z === '卯' || x.g === '丙' && z === '午' || ju['c' + z].q.indexOf(x.g) >= 0, z + ' 无' + x.g); });
    });
    JQ.forEach(function (t, i) { ok(JL[t] || /秋分|小雪/.test(t), t + ' 无句'); ok(YONG[t] || t === '雨水', t + ' 无用事'); });
    Object.keys(YONG).forEach(function (t) {
      var line = text['081-' + (JL[t] || '').slice(1)] || '';
      seg(YONG[t]).forEach(function (x) { ok(!x.g || x.g.split('').every(function (g) { return line.indexOf(g) >= 0 || t === '小暑' && text['081-009'].indexOf(g) === 0; }), t + ' 无' + x.g); });
    });
    RU.forEach(function (r, i) { ok(ju['r' + i].q.indexOf(r[0]) >= 0 && ju['r' + i].q.indexOf(r[1]) === 0 && ju['r' + i].q.indexOf(han(r[2])) >= 0, r[0] + ' 入宫句'); ok(at(RUD[i]).gong === r[0] && at(RUD[i] - 1).gong !== r[0], r[0] + ' 入宫日'); });
    Object.keys(ju).forEach(function (k) {
      var g = ju[k].go; ok(g[0] < 3 && JU[g[1]] && g[2] >= 0 && g[2] < 360 && JU[g[1]].shi[g[3]], k + ' 去处');
      if (!g[0]) ok(duan({ ri: g[1], d: g[2], shi: g[3] }).j.indexOf(k) >= 0, k + ' 去了不亮');
    });
  }
  G.def('097', { ju: ju, init: init, test: test });
})();
