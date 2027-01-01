/* 024 星曜交会歌 · 两星碰一处
   十一曜两两相配五十五对，罗计永远对着碰不到，书里正好五十四首。逐首判吉凶（主句为准）：j 吉、x 凶、c 一首里分昼夜或分人。
   数出来最整齐的一条：木十对全吉，气九吉一两说，凡有木或气在场的十九对没有一对是凶。 */
(function () {
  'use strict';
  var G = window.GJT, XING = '木火土金水日月气孛罗计';
  var EL = { 木: '木', 火: '火', 土: '土', 金: '金', 水: '水', 日: '火', 月: '水', 气: '木', 孛: '水', 罗: '火', 计: '土' };
  /* 起段、吉凶、白话、诗上、诗下 */
  var T = {
    木火: [3, 'j', '官星福寿都高', '木星会火喜偏饶，值此官星福寿超。', '百六会时家国泰，忠臣孝子满皇朝。'],
    木土: [5, 'j', '稼穑丰登，立功显名', '木星宜与土同宫，百六逢之稼穑丰。', '会此乘轩并衣锦，纪名青史著奇功。'],
    木金: [7, 'j', '喜气相逢，早到公卿', '木星最喜遇金星，喜曜如逢石福兴。', '百六会时多吉庆，人生指日到公卿。'],
    木水: [9, 'j', '一生聪明，能登金榜', '天命之宫木水星，一生聪俊播芳声。', '三方更在高强位，金榜须登第一名。'],
    木气: [11, 'j', '福厚庆长，位至将相', '木星紫气福偏隆，百六逢之庆不穷。', '更在庙宫阴德重，官居将相伯侯同。'],
    木孛: [13, 'j', '有惊忧，也变成吉祥', '木星若也会搀枪，纵有惊忧变吉祥。', '巨蟹宫中如会遇，少年荣折桂枝香。'],
    木罗: [15, 'j', '昼夜都得贵', '木星罗喉同一舍，喜在阳宫分昼夜。', '昼则堂堂韩卫公，夜则魁梧吕仆射。'],
    木计: [17, 'j', '反祸为祥，如渡大河得船', '木星若也计相逢，反祸为祥千福集。', '百六当之福自添，如历巨川舟楫至。'],
    火土: [21, 'c', '性凶；昼土夜火，得地顺行，反能封侯', '火土同宫主性凶，夜荧昼土福偏隆。', '强宫得地兼行顺，万户封侯食万钟。'],
    火金: [23, 'x', '火伤金，主失德，再见恶星更差', '从来荧惑怕伤金，共主阴阳必主淫。', '更有恶星刑战著，不过强仕即悲吟。'],
    火水: [25, 'x', '自相刑，昼生又在阳宫最怕', '火星逢木自相刑，怕在阳宫与昼生。', '不满三旬防横死，若能知命学修行。'],
    火气: [27, 'j', '廉平，有福寿', '火星紫气最廉平，百六逢之处福龄。', '逢生必是人间瑞，龙凤从中第一人。'],
    火孛: [29, 'j', '火能除孛，主官禄威权', '荧惑最能诛孛彗，除扫搀枪为庆瑞。', '官荣爵禄秉威权，百六逢之为富贵。'],
    火罗: [31, 'x', '同类相争，财物不留', '火星最忌见罗喉，害义伤廉大可愁。', '兵火焚烧遭劫掠，金珠丰粟总无留。'],
    火计: [33, 'x', '怪疾，有才学也难安', '火星最忌会计都，令人风疾怪形躯。', '如逢百六多才学，不向封侯也被诛。'],
    土金: [37, 'j', '妻贤禄真，善变多能', '土星若也会金星，妻妾荣华福禄真。', '跃龙门能变化，九州人物更多能。'],
    土水: [39, 'j', '胆气雄壮，能掌兵权', '土星若与水星同，举世孤高胆气雄。', '秉节挥戈文武备，福临百六庆无穷。'],
    土气: [41, 'j', '忠心刚毅，位高有德', '土星紫气喜相依，冠冕荣身职位巍。', '丹赤忠心刚且毅，德施万里足光辉。'],
    土孛: [43, 'x', '怪疾，近小人生殃', '土星不要会搀枪，百六逢之祸害长。', '僻疾怪形须至尊，傭奴群小疾生殃。'],
    土罗: [45, 'x', '一生多困苦', '土星专恶会罗喉，百六天灾大可愁。', '人遇一生多困苦，瘟疫病染坐亡囚。'],
    土计: [47, 'x', '浅薄愚顽，灾凶多', '土宿计都不可逢，人生浅薄更颛蒙。', '诛徒溺水兼痈患，百六天灾万种凶。'],
    金水: [51, 'j', '取官容易，处处吉泰', '金水二星若相会，俯取官荣如拾芥。', '大凡遇此喜非常，百六逢之多吉泰。'],
    金气: [53, 'j', '威加边地，也能佐朝廷', '太白相逢紫气星，彤廷光曜化鲲鲸。', '威加戎狄为真将，燮理阴阳佐帝庭。'],
    金孛: [55, 'j', '温饱，家多财帛', '金星与孛若纵横，百六逢之大吉亨。', '人产遇时须饱暖，家多金帛保康宁。'],
    金罗: [57, 'x', '狠戾，多交恶友', '金星不喜会天首，狠戾奸凶为契友。', '富豪苗裔也卑微，百六当之殃不小。'],
    金计: [59, 'x', '奸巧反愚，破财起病', '金星设若逢天尾，奸计平生愚且诡。', '百六当之大不祥，财破人亡灾病起。'],
    水气: [63, 'j', '有文才，官高家富', '水星紫气要相当，天产斯文福势昌。', '官爵显荣家又富，千斯仓与万斯箱。'],
    水孛: [65, 'x', '主役使，一事难成', '辰星不欲相交替，男则为奴女则婢。', '邪淫浊滥主贫寒，百计千谋无一遂。'],
    水罗: [67, 'x', '穷困暴虐', '水星最忌与罗同，值此须教一世穷。', '不孝不忠多暴虐，不然暗症与官聋。'],
    水计: [69, 'x', '多残疾，涉刑名', '水星计都相照会，缺唇破足并驼背。', '或生癖疾女多淫，不入法场也徒配。'],
    日月: [73, 'j', '文章富贵，有科名', '日月同宫主旧声，文章富贵有科名。', '昼夜分司兼旺庙，始知明主秉钧衡。'],
    日木: [75, 'j', '多福少灾，木得旺更贵', '日木同宫贵显臣，平生多福少灾迍。', '木星是主兼乘旺，必作当朝上贵人。'],
    日火: [77, 'x', '火气太炎，遭灾厄', '日火同宫火气炎，祸盈百六莫逃潜。', '天灾遇此民遭厄，天丧生民害义廉。'],
    日土: [79, 'j', '庆瑞丰饶，百祸消', '日土相逢庆瑞饶，天产人龙佐圣朝。', '生临百六邦家泰，万福攸同百祸消。'],
    日金: [81, 'j', '奇才，福气大', '日金相遇福生民，必产奇才异世伦。', '百六会时天福炽，当知庆瑞在今辰。'],
    日水: [83, 'j', '庆瑞，才名远播', '日水相逢庆瑞盈，欣逢水日贺升平。', '人生值此人中瑞，间世奇才播大名。'],
    日气: [85, 'j', '祥瑞，位至三公', '太阳紫气喜相逢，润泽生民稼穑丰。', '百六会时祥瑞应，人生会此必三公。'],
    日孛: [87, 'c', '不宜居家；昼生多病，夜生安宁', '日孛同宫最不佳，只宜为旅不宜家。', '生逢白昼多火疾，夜则康宁无叹嗟。'],
    日罗: [89, 'x', '太阳被侵，破先代家财', '太阳正照被罗侵，父死他乡儿没亲。', '先代家财多破尽，奔波衣食不如人。'],
    日计: [91, 'c', '官高敢直言；逢朔旦则为奸', '日计相逢景福昌，官尊直谏佐明王。', '相逢朔旦生奸为，百六如逢大不祥。'],
    月木: [95, 'j', '文章得贵人赏识', '月木同宫瑞世儿，文章更得贵人知。', '如当百六真祥瑞，男主封侯女作妃。'],
    月火: [97, 'x', '惹是非，亲缘生灾', '月火同宫最不宜，平生好惹是和非。', '却因继母生灾厄，寿至中年七十希。'],
    月土: [99, 'x', '土掩月光，生来顽愚', '月土会遇大为灾，偏产顽愚怪质骸。', '父母两重人寿夭，忠臣失职窜天涯。'],
    月金: [101, 'j', '扶社稷，官尊', '月金二宿喜相交，百六逢之庆瑞包。', '天产其人扶社稷，官尊裂土与分茅。'],
    月水: [103, 'j', '有天才，温厚而贵', '月水相逢是福媒，人生遇此赋天才。', '温纯德厚荣尊爵，百六当之瑞庆来。'],
    月气: [105, 'j', '少年满腹文章', '月气相逢大吉祥，少年满腹尽文章。', '若逢百六官高贵，福庇生民庆且昌。'],
    月孛: [107, 'j', '精神足，掌权', '月孛原来喜太阴，逢之必定长精神。', '如逢百六加祥瑞，为官必是主权人。'],
    月罗: [109, 'c', '武将扬威；望夜相会则有祸', '太阴天首喜相逢，智将鹰扬塞外威。', '只恐望宵主叛逆，祸临百六主伤悲。'],
    月计: [111, 'x', '奸凶，望夜更坏', '太阴天尾望宵同，爰产奸凶不孝忠。', '不在望时终有怪，投河毒药或瘟逢。'],
    气孛: [115, 'j', '百福相宜，泽及众人', '紫气搀枪两会期，庆来百福尽相宜。', '官居得一人间瑞，泽及生民万汇依。'],
    气罗: [117, 'j', '刚毅英雄，平寇得功名', '紫气罗喉喜会同，人生刚毅足英雄。', '挥戈却自平奸寇，笑取功名反掌中。'],
    气计: [119, 'c', '多财有福；逢百六则有灾', '气曜还同见计都，家多财帛富庄租。', '此宫人产天然福，百六逢之万祸殃。'],
    孛罗: [123, 'c', '可立边功；常人多灾', '孛星若会罗喉宫，勒石燕然纪大功。', '常人遇此必多灾，百六逢之定主凶。'],
    孛计: [125, 'x', '贫薄，多病', '月孛计都不可逢，人生淡薄主贫穷。', '偏招宿疾风痨厄，百六逢之不善终。']
  };
  /* 段文星名与次序对不上的两首 */
  var ZHU = { 火水: '书里写「逢木」。木火前面已说极好，照次序这里应是水。', 水孛: '书里没写星名，照次序是水与孛。' };
  var DUAN = { j: '吉', x: '凶', c: '两说' }, CLS = { j: 'good', x: 'bad', c: 'dim' };
  var ju = {}, ALL = Object.keys(T);
  ALL.forEach(function (k) {
    var t = T[k];
    ju[k + 1] = { at: id(t[0]), q: t[3], go: k };
    ju[k + 2] = { at: id(t[0] + 1), q: t[4], go: k };
  });
  function id(n) { return '024-' + ('00' + n).slice(-3); }
  function dui(a, b) { return T[a + b] ? a + b : T[b + a] ? b + a : ''; }
  function re(k) { var r = G.rel(EL[k[0]], EL[k[1]]); return r === '比' ? '同类' : /生/.test(r) ? '相生' : '相克'; }
  function sel(f) { return ALL.filter(f); }
  function shu(m, v) { return m.filter(function (k) { return T[k][1] === v; }).length; }
  function you(s) { return sel(function (k) { return k.indexOf(s) >= 0; }); }
  /* 全表的看法：一颗星，或一种生克 */
  var KAN = { 木气: sel(function (k) { return /[木气]/.test(k); }) };
  XING.split('').forEach(function (s) { KAN[s] = you(s); });
  ['相生', '相克', '同类'].forEach(function (r) { KAN[r] = sel(function (k) { return re(k) === r; }); });
  function shuo(n) {
    var m = KAN[n], a = shu(m, 'j'), c = shu(m, 'c'), x = shu(m, 'x'), h = '吉 ' + a + '，两说 ' + c + '，凶 ' + x;
    return [h, {
      木气: '十九对里没有一对是凶。连罗、计这样的恶曜，碰到木也转好。',
      木: '十对全吉。书里说木宜与土同宫、最喜遇金：相克也不怕。', 气: '只有碰到计是两说，其余都吉。',
      计: '跟它碰到一处最难好，只有木来能反祸为祥。', 罗: '只有木、气来是吉。', 火: '火只跟木、气、孛合得来。',
      相生: '相生多吉。三对凶的，都是碰上罗或计。', 相克: '吉凶一样多。相克不一定凶，还要看是谁。', 同类: '同类反而多凶，只有木气、月水、月孛三对是吉。'
    }[n] || '木、气来都吉，要防的是下面亮着朱色的那几颗。'];
  }

  function init(el, api) {
    var tab = 0, a = '计', b = '土', cao = 1, kan = '木气', dan = '', shi = {}, dong = false;   // cao：点星时换哪一边；shi：试过的对
    el.innerHTML = '<div class="xj-tabs"></div><p class="gt-wen"></p><div class="gt-stage"><svg class="xj-tai" viewBox="0 0 344 316" role="group" aria-label="两颗星碰到一处"></svg><svg class="xj-biao" viewBox="0 0 344 316" role="group" aria-label="五十四对全表"></svg></div><div class="gt-jie" aria-live="polite"></div>';
    var $ = function (q) { return el.querySelector(q); }, tai = $('.xj-tai'), biao = $('.xj-biao');
    function pos(i) { return i < 6 ? [34.5 + i * 55, 234] : [62 + (i - 6) * 55, 288]; }
    function guang(r0, r1, n) { var h = ''; for (var i = 0; i < n; i++) { var t = i / n * 2 * Math.PI, e = 30 * Math.cos(t); h += 'M' + (172 + e + r0 * Math.cos(t)).toFixed(1) + ' ' + (96 + r0 * Math.sin(t)).toFixed(1) + 'L' + (172 + e + r1 * Math.cos(t)).toFixed(1) + ' ' + (96 + r1 * Math.sin(t)).toFixed(1); } return h; }
    tai.innerHTML = '<g class="xj-hui"><path class="guang" d="' + guang(50, 74, 24) + '"/>' +
      '<g class="bian zuo" data-c="0" role="button" tabindex="0"><circle r="38" cx="138" cy="96"/><text x="130" y="96"></text></g><g class="bian you" data-c="1" role="button" tabindex="0"><circle r="38" cx="206" cy="96"/><text x="214" y="96"></text></g>' +
      '<path class="lie" d="M176 52l-9 17l11 13l-13 15l12 14l-10 13l7 15"/></g>' +
      '<path class="xian" d="M8 198H336"/>' + XING.split('').map(function (c, i) {
        var p = pos(i);
        return '<g class="gt-node xj-xing wx-' + EL[c] + '" data-s="' + c + '" role="button" tabindex="0" aria-label="' + c + '"><rect class="hit" x="' + (p[0] - 26) + '" y="' + (p[1] - 26) + '" width="52" height="52"/><g class="tuo"><g class="dou"><circle cx="' + p[0] + '" cy="' + p[1] + '" r="19"/><text x="' + p[0] + '" y="' + p[1] + '">' + c + '</text></g></g></g>';
      }).join('');
    var xings = [].slice.call(tai.querySelectorAll('.xj-xing')), hui = $('.xj-hui');

    function fang(c, n) {   // 把星 c 放到 n 边；那颗若正在另一边，两边对调
      dong = true;
      if (n ? a === c : b === c) { var t = a; a = b; b = t; } else if (n) b = c; else a = c;
      cao = n; paint(true);
    }
    function paint(peng) {
      var k = dui(a, b), t = T[k];
      if (k) shi[k] = 1;
      [['.zuo', a, 0], ['.you', b, 1]].forEach(function (x) { var g = $(x[0]); g.setAttribute('class', 'bian ' + x[0].slice(1) + ' wx-' + EL[x[1]] + (cao === x[2] ? ' is-cao' : '')); g.lastChild.textContent = x[1]; g.setAttribute('aria-label', x[1] + '，点一下改换这一边'); });
      hui.setAttribute('class', 'xj-hui v-' + (t ? t[1] : 'w'));
      if (peng) { hui.getBoundingClientRect(); hui.classList.add('is-peng'); }
      var zhu = cao ? a : b;
      xings.forEach(function (g) {
        var c = g.getAttribute('data-s'), d = dui(zhu, c);
        g.setAttribute('class', 'gt-node xj-xing wx-' + EL[c] + (c === a || c === b ? ' is-yong' : d && shi[d] ? ' v-' + T[d][1] : '') + (!dong && c === '木' ? ' is-hint' : ''));
      });
      $('.gt-wen').textContent = dong ? '换一颗星拖到圈上，看两颗合不合。试过的留着颜色。' : '计碰到谁都难讨好。把木拖到土那一边试试。';
      jie(k);
    }
    function jie(k) {
      if (!k) { $('.gt-jie').innerHTML = '<b class="dim">碰不到</b><span class="xj-ge">罗与计</span><p>罗在天首，计在天尾，永远隔着半圈相对，所以书里没有这一首。<span class="gt-tong">通用</span></p>'; api.light([]); return; }
      var t = T[k], y = /[木气]/.test(k), r = re(k);
      $('.gt-jie').innerHTML = '<b class="' + CLS[t[1]] + '">' + DUAN[t[1]] + '</b><span class="xj-ge">' + k[0] + '会' + k[1] + '</span><p>' + t[2] + '。</p><p>' + (ZHU[k] || (y ? (t[1] === 'j' ? r === '相克' ? '论五行是相克，有' + (/木/.test(k) ? '木' : '气') + '在场，照样是吉。' : '有' + (/木/.test(k) ? '木' : '气') + '在场。' : '气在场也只保住一半。') : r + (t[1] === 'j' ? r === '相生' ? '，合得来。' : '，这一对却合得来。' : t[1] === 'x' ? r === '相生' ? '，这一对却合不来。' : '，又没有木、气来解。' : '，要看条件。'))) + '</p>';
      api.light([k + 1, k + 2]);
    }
    function grid() {
      var on = {}, W = 28.5, h = '', p = function (i) { return 16 + i * W; }; KAN[kan].forEach(function (k) { on[k] = 1; });
      XING.split('').forEach(function (r, i) {
        XING.split('').forEach(function (c, j) {
          if (j > i) return;
          if (i === j) { h += '<g class="ming wx-' + EL[r] + (kan.indexOf(r) >= 0 ? ' is-on' : '') + '" data-kan="' + r + '" role="button" tabindex="0"><rect x="' + (p(j) - 14) + '" y="' + (p(i) - 14) + '" width="28.5" height="28.5"/><text x="' + p(j) + '" y="' + p(i) + '">' + r + '</text></g>'; return; }
          var k = dui(r, c);
          if (k) h += '<g class="ge v-' + T[k][1] + (on[k] ? ' is-liang' : '') + (k === dan ? ' is-on' : '') + '" data-k="' + k + '" role="button" tabindex="0" aria-label="' + k[0] + '会' + k[1] + '，' + DUAN[T[k][1]] + '"><rect x="' + (p(j) - 12.5) + '" y="' + (p(i) - 12.5) + '" width="25" height="25" rx="3"/>' + (on[k] ? '<text x="' + p(j) + '" y="' + p(i) + '">' + DUAN[T[k][1]][0] + '</text>' : '') + '</g>';
        });
      });
      h += [['木气', '有木或气'], ['相生', '相生'], ['相克', '相克'], ['同类', '同类']].map(function (t, i) { return '<g class="kan' + (kan === t[0] ? ' is-on' : '') + '" data-kan="' + t[0] + '" role="button" tabindex="0"><rect x="238" y="' + (i * 40) + '" width="106" height="40"/><text x="338" y="' + (20 + i * 40) + '">' + t[1] + '</text></g>'; }).join('');
      biao.innerHTML = h;
      if (dan) return jie(dan);
      var s = shuo(kan); $('.gt-jie').innerHTML = '<b>' + s[0] + '</b><span class="xj-ge">' + (kan === '木气' ? '有木或气' : kan) + '，' + KAN[kan].length + ' 对</span><p>' + s[1] + '</p>';
      api.light([{ 木气: '木计1', 木: '木金1', 气: '气罗1', 相生: '金水1', 相克: '木土1', 同类: '火罗1', 罗: '木罗1', 计: '木计1' }[kan] || (KAN[kan].filter(function (k) { return T[k][1] === 'x'; })[0]) + 1]);
    }
    function draw() {
      $('.xj-tabs').innerHTML = api.tabs(['碰一碰', '五十四对'], tab, 'data-t');
      tai.style.display = tab ? 'none' : ''; biao.style.display = tab ? '' : 'none';
      if (tab) { $('.gt-wen').textContent = '点斜边上一颗星，看它碰另外十颗是吉是凶。'; grid(); } else paint();
    }
    xings.forEach(function (g) {
      var c = g.getAttribute('data-s'), tuo = g.querySelector('.tuo'), p0, far, q = pos(XING.indexOf(c));
      api.drag(g, {
        start: function (p) { p0 = p; far = 0; g.parentNode.appendChild(g); g.classList.remove('is-hint'); g.classList.add('is-tuo'); },
        move: function (p) {
          var x = p.x - p0.x, y = p.y - p0.y; far = Math.max(far, Math.abs(x) + Math.abs(y));
          if (far > 6) { tuo.setAttribute('transform', 'translate(' + x.toFixed(1) + ' ' + y.toFixed(1) + ')'); hui.classList.toggle('dai0', p.y < 190 && p.x < 172); hui.classList.toggle('dai1', p.y < 190 && p.x >= 172); }
        },
        end: function (p, e) {
          g.classList.remove('is-tuo'); tuo.removeAttribute('transform'); hui.classList.remove('dai0', 'dai1');
          if (e.type === 'pointercancel') return paint();
          if (far <= 6) fang(c, cao); else if (q[1] + p.y - p0.y < 190) fang(c, p.x < 172 ? 0 : 1); else paint();
        }
      });
    });
    function dian(t) {
      var d = t.dataset;
      if (d.c) { cao = +d.c; paint(); } else if (d.kan) { kan = d.kan; dan = ''; grid(); } else if (d.k) { dan = d.k; grid(); } else if (d.s) fang(d.s, cao);
    }
    el.addEventListener('click', function (ev) {
      var t = ev.target.closest('[data-t],[data-c],[data-kan],[data-k]');
      if (!t) return;
      if (t.dataset.t) { tab = +t.dataset.t; dan = ''; draw(); $('[data-t="' + tab + '"]').focus({ preventScroll: true }); } else dian(t);
    });
    el.addEventListener('keydown', function (ev) {
      var t = (ev.key === 'Enter' || ev.key === ' ') && ev.target.closest('svg [role=button]');
      if (!t) return;
      ev.preventDefault(); var at = ['s', 'c', 'kan', 'k'].filter(function (x) { return t.dataset[x]; })[0], v = t.dataset[at];
      dian(t); var f = $('svg [data-' + at + '="' + v + '"]'); if (f) f.focus({ preventScroll: true });
    });
    draw();
    return { go: function (k) { tab = 0; dong = true; a = k[0]; b = k[1]; cao = 1; draw(); } };
  }

  function test(ok, text) {
    ok(ALL.length === 54, '应有五十四对');
    XING.split('').forEach(function (a, i) { XING.slice(i + 1).split('').forEach(function (b) { ok((a + b === '罗计') !== !!dui(a, b), a + b + ' 缺或多'); }); });
    ALL.forEach(function (k, i) {
      var t = T[k], s = t[3] + t[4], yi = { 木: '木', 火: '火荧', 土: '土', 金: '金太白', 水: '水辰', 日: '日太阳', 月: '月太阴', 气: '气', 孛: '孛搀枪', 罗: '罗天首', 计: '计天尾' };
      ok(text[id(t[0])] === t[3] && text[id(t[0] + 1)] === t[4], k + ' 段号');
      k.split('').forEach(function (c) { ok(ZHU[k] || yi[c].split('').some(function (y) { return s.indexOf(y) >= 0; }), k + ' 诗里不见' + c); });
      ok(!i || T[ALL[i - 1]][0] < t[0], k + ' 次序');
    });
    ok(KAN.木.length === 10 && shu(KAN.木, 'j') === 10, '木十对全吉');
    ok(KAN.木气.length === 19 && !shu(KAN.木气, 'x') && shu(KAN.木气, 'c') === 1, '有木或气无凶');
    ok(sel(function (k) { return re(k) === '相生' && T[k][1] === 'x'; }).every(function (k) { return /[罗计]/.test(k); }) && shu(KAN.相生, 'x') === 3, '相生而凶都碰罗计');
    ok(shu(KAN.相克, 'j') === shu(KAN.相克, 'x'), '相克吉凶一样多');
    ok(shu(KAN.同类, 'x') > shu(KAN.同类, 'j'), '同类多凶');
    ok(shu(KAN.计, 'j') === 1 && dui('木', '计') && T.木计[1] === 'j', '计只木来是吉');
    ok(KAN.罗.filter(function (k) { return T[k][1] === 'j'; }).sort().join() === ['木罗', '气罗'].sort().join(), '罗只木气来是吉');
    ok(KAN.火.filter(function (k) { return T[k][1] === 'j'; }).length === 3, '火只三对吉');
  }
  G.def('024', { zhi: '两星碰到一处，只要有木或气在场，多半是吉。', ju: ju, init: init, test: test });
})();
