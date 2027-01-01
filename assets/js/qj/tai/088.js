/* 088 十干体象／地支十二咏 · 左阳右阴两幅小景，同一样东西加进去，两边不一样。
   s = [对, 加进去的]：对 0 甲乙 1 丙丁 2 戊己 3 庚辛 4 壬癸 5 子卯 */
(function () {
  'use strict';
  var G = window.GJT;
  var ju = {
    jia:  { at: '088-001', q: '甲木天干作首排', go: [0, ''] },
    yi:   { at: '088-007', q: '只宜阳地不宜阴', go: [0, ''] },
    jiaj: { at: '088-006', q: '然而成器得用，必藉金以成其材', go: [0, '金'] },
    yij:  { at: '088-008', q: '刻断何当苦用金', go: [0, '金'] },
    jiat: { at: '088-002', q: '欲存天地千年久，直向沙泥万丈埋', go: [0, '土'] },
    yit:  { at: '088-009', q: '西行土重祸犹侵', go: [0, '土'] },
    jiah: { at: '088-003', q: '化成灰炭火为灾', go: [0, '火'] },
    yih:  { at: '088-009', q: '南去火炎灾不浅', go: [0, '火'] },
    bing: { at: '088-013', q: '丙火明明一太阳', go: [1, ''] },
    ding: { at: '088-019', q: '丁火其形一烛灯', go: [1, ''] },
    bingm:{ at: '088-016', q: '惟怕成林木作殃', go: [1, '木'] },
    dingm:{ at: '088-021', q: '虽少乾柴尤可引', go: [1, '木'] },
    bings:{ at: '088-018', q: '湿木不能生火，而反能晦火之光', go: [1, '湿木'] },
    dings:{ at: '088-021', q: '纵多湿木不能生', go: [1, '湿木'] },
    bingw:{ at: '088-016', q: '江湖死水安能克', go: [1, '水'] },
    wu:   { at: '088-025', q: '戊土城墙堤岸同', go: [2, ''] },
    ji:   { at: '088-036', q: '己土广厚，其象如田畴然', go: [2, ''] },
    wus:  { at: '088-025', q: '振江河海要根重', go: [2, '水'] },
    jis:  { at: '088-032', q: '水金旺处身还弱', go: [2, '水'] },
    jih:  { at: '088-032', q: '火土功成局最奇', go: [2, '火'] },
    wuh:  { at: '088-030', q: '则化火生身，反太过之祸矣', go: [2, '火'] },
    wuj:  { at: '088-027', q: '力薄不胜金漏泄', go: [2, '金'] },
    jij:  { at: '088-033', q: '失令岂能埋剑戟', go: [2, '金'] },
    geng: { at: '088-037', q: '庚金顽钝性偏刚', go: [3, ''] },
    xin:  { at: '088-043', q: '辛金珠玉性通灵', go: [3, ''] },
    gengh:{ at: '088-042', q: '庚金顽钝，得火制而成器', go: [3, '火'] },
    xinh: { at: '088-044', q: '成就不劳炎火煅', go: [3, '火'] },
    gengs:{ at: '088-042', q: '若沉于水底，则终无出用之期', go: [3, '水'] },
    xins: { at: '088-043', q: '最爱阳和沙水清', go: [3, '水'] },
    gengt:{ at: '088-040', q: '不逢冲破即埋藏', go: [3, '土'] },
    xint: { at: '088-046', q: '何愁厚土没其形', go: [3, '土'] },
    ren:  { at: '088-049', q: '壬水汪洋并百川', go: [4, ''] },
    gui:  { at: '088-055', q: '癸水应非雨露么', go: [4, ''] },
    rent: { at: '088-054', q: '落土为之堤防', go: [4, '土'] },
    rens: { at: '088-050', q: '干支多聚成漂荡', go: [4, '水'] },
    guis: { at: '088-055', q: '根通亥子即江河', go: [4, '水'] },
    renh: { at: '088-050', q: '火土重逢涸本源', go: [4, '火'] },
    guih: { at: '088-057', q: '午寅戌备要中和', go: [4, '火'] },
    zi:   { at: '088-063', q: '溪涧汪洋不尽清', go: [5, ''] },
    mao:  { at: '088-075', q: '卯木繁华禀气深', go: [5, ''] },
    zih:  { at: '088-066', q: '柱内申辰来合局，即成江海发涛声', go: [5, '合'] },
    maoh: { at: '088-077', q: '喜逢三合便成林', go: [5, '合'] },
    zic:  { at: '088-065', q: '若逢午破应无定', go: [5, '冲'] },
    maoc: { at: '088-077', q: '我见六冲应落叶', go: [5, '冲'] }
  };
  /* 每格：左景结果、吉凶、右景结果、吉凶、结论、理、句 */
  var T = [
    { z: ['甲', '屋柱', '乙', '花木'], w: '左边是甲，右边是乙，都属木。拖「金」进去，看两边各成什么样。', r: {
      '': ['', 0, '', 0, '都是木，不是一种木', '甲是立在屋里的柱，没有根也没有叶。乙是连根带叶的花木，要晒太阳。', ['jia', 'yi']],
      金: ['成材', 1, '砍断', -1, '柱子要刀，花怕刀', '木头经过斧凿才做得成梁柱。活的花木挨一刀，命就断了。', ['jiaj', 'yij']],
      土: ['立得久', 1, '压垮', -1, '柱要深埋，花怕重土', '柱脚埋得深，才能站得久。花木碰上西方重土，土去生金，金又来伤它。', ['jiat', 'yit']],
      火: ['成灰', -1, '烤枯', -1, '火多了，两样都遭殃', '甲得一点火还算文明，多了就烧成炭。乙爱的是和暖阳光，不是大火。', ['jiah', 'yih']] } },
    { z: ['丙', '太阳', '丁', '灯烛'], w: '丙是太阳，丁是一盏灯。拖「木」进去，看谁更亮，谁被遮住。', r: {
      '': ['', 0, '', 0, '一个照天下，一个照一屋', '丙自己会亮，不靠谁来生。丁要有油有柴，才亮得久。', ['bing', 'ding']],
      木: ['被遮住', -1, '烧旺', 1, '木遮太阳，却养灯火', '树长成林，太阳的光就透不下来。灯火得一把干柴，立刻烧旺。', ['bingm', 'dingm']],
      湿木: ['发暗', -1, '点不着', -1, '湿木帮不上忙', '木能生火，说的是干木。湿木只冒烟，再多也生不出火来。', ['bings', 'dings']],
      水: ['照样亮', 1, '扑灭', -1, '江湖灭不了太阳', '死水再大，也够不着天上。灯就不同，一瓢水就灭。<span class="gt-tong">灯遇水：通用</span>', ['bingw']] } },
    { z: ['戊', '城墙', '己', '田土'], w: '戊是城墙，己是田。拖「水」进去，看谁挡得住，谁被泡软。', r: {
      '': ['', 0, '', 0, '墙要厚，田要松', '戊用来挡水守城，看根基。己用来长庄稼，看时令。', ['wu', 'ji']],
      水: ['挡得住', 1, '泡弱', -1, '墙能挡水，田会淹', '城墙底下有根，江河也冲不动。田里水太旺，土就没了力气。', ['wus', 'jis']],
      火: ['太过', -1, '庄稼熟', 1, '田爱暖，墙别再加火', '田土得火，五谷才熟。墙本来就旺、又有印的，再添火就干过了头。', ['wuh', 'jih']],
      金: ['漏泄', -1, '埋不住', -1, '土薄就怕金多', '土生金，金多把土的力气漏光。墙会裂，薄田也埋不住剑戟。', ['wuj', 'jij']] } },
    { z: ['庚', '顽铁', '辛', '珠玉'], w: '庚是一块铁，辛是一颗珠。拖「火」进去，看谁成器，谁被毁。', r: {
      '': ['', 0, '', 0, '铁要炼，珠要养', '庚又钝又硬，不炼不成东西。辛生来就是珠玉，要润着。', ['geng', 'xin']],
      火: ['成器', 1, '烧坏', -1, '铁要火，珠怕火', '顽铁经火才打得成剑，成了器就别再进火。珠玉一烧，质地就坏。', ['gengh', 'xinh']],
      水: ['沉底', -1, '更润', 1, '铁沉水底，珠在水里发光', '铁掉进深水，再也没有出来用的日子。珠玉得清水一洗，更亮。', ['gengs', 'xins']],
      土: ['埋没', -1, '不怕埋', 1, '铁怕埋，珠不怕', '土一重，铁就埋在里面，要冲破才出得来。辛坐在根上时，厚土也盖不住它。', ['gengt', 'xint']] } },
    { z: ['壬', '大海', '癸', '雨露'], w: '壬是大海，癸是雨露。再拖「水」进去，看谁泛滥，谁成了河。', r: {
      '': ['', 0, '', 0, '一个嫌多，一个嫌少', '壬水本来就漫天下，要有堤。癸水只是一点雨露，要有源头。', ['ren', 'gui']],
      水: ['漂荡', -1, '成江河', 1, '海怕再多，雨盼汇流', '海上再添水，就漫得没有边。雨露通了亥子的根，才汇成江河。', ['rens', 'guis']],
      土: ['有了堤', 1, '渗干', -1, '大水要堤，小水怕土', '大海得土来拦，水才不乱流。几滴雨落进厚土，转眼就没了。<span class="gt-tong">癸遇土：通用</span>', ['rent']],
      火: ['见底', -1, '要中和', 0, '财也不能多到把水烤干', '火是水的财。壬遇火又遇土，源头会干。癸也用得着火，只是两边要相当。', ['renh', 'guih']] } },
    { z: ['子', '溪涧', '卯', '花树'], w: '地支先看合和冲。把「合」拖进去，再换成「冲」，看水和树怎么变。', r: {
      '': ['', 0, '', 0, '单独一支，气还小', '子月是溪涧里的水，卯月是正繁华的树。成不成势，要看旁边来了谁。', ['zi', 'mao']],
      合: ['成江海', 1, '成林', 1, '一合就成势', '子遇申辰，溪水汇成江海。卯遇亥未，一棵树连成一片林。', ['zih', 'maoh']],
      冲: ['不定', -1, '落叶', -1, '一冲就散', '午来冲子，水四处乱溅。酉来冲卯，叶子掉了一地。', ['zic', 'maoc']] } }
  ];
  var MING = ['甲乙', '丙丁', '戊己', '庚辛', '壬癸', '地支'];

  /* ---------- 画：每幅宽 180，地面 y=176 ---------- */
  function P(d, f, s, w, x) { return '<path d="' + d + '" fill="' + (f || 'none') + '"' + (s ? ' stroke="' + s + '" stroke-width="' + (w || 2) + '" stroke-linecap="round" stroke-linejoin="round"' : '') + (x ? ' ' + x : '') + '/>'; }
  function C(x, y, r, f, s, w, e) { return '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + (f || 'none') + '"' + (s ? ' stroke="' + s + '" stroke-width="' + (w || 2) + '"' : '') + (e ? ' ' + e : '') + '/>'; }
  function at(x, y, k, s, c) { return '<g transform="translate(' + x + ' ' + y + ') scale(' + k + ')"' + (c ? ' class="' + c + '"' : '') + '>' + s + '</g>'; }
  var MU = ['#6F5648', '#B08E78'], YE = ['#35503F', '#8DBF97'], HUO = ['#B4543F', '#E07A62'], SHUI = ['#33496C', '#7FA3D6'], TU = ['#5C4A35', '#C9A578'], JIN = ['#5A566A', '#DCD8E6'], HUI = ['#2A2338', '#968FA6'];
  function huo(x, y, k) { return at(x, y, k, '<g class="tiao">' + P('M0 0C-22 0 -28 -16 -19 -32C-16 -26 -13 -25 -10 -25C-13 -42 -3 -53 3 -64C4 -49 16 -45 17 -31C20 -33 20 -35 21 -38C30 -20 23 0 0 0Z', HUO[0], HUO[1], 2) + P('M0 -3C-10 -3 -12 -12 -7 -21C-5 -17 -4 -17 -3 -17C-4 -26 1 -31 4 -36C5 -27 11 -23 11 -13C11 -7 7 -3 0 -3Z', '#F3B49F') + '</g>'); }
  function ri(x, y, r, a) { var o = C(x, y, r, HUO[0], HUO[1], 2.4); for (var i = 0; i < 12; i++) { var t = i * Math.PI / 6; o += P('M' + (x + (r + 7) * Math.cos(t)).toFixed(1) + ' ' + (y + (r + 7) * Math.sin(t)).toFixed(1) + 'L' + (x + (r + (i % 2 ? 13 : 19)) * Math.cos(t)).toFixed(1) + ' ' + (y + (r + (i % 2 ? 13 : 19)) * Math.sin(t)).toFixed(1), '', HUO[1], 2.4); } return '<g opacity="' + (a || 1) + '">' + o + '</g>'; }
  function lang(y, h, a) { var d = 'M0 ' + y; for (var i = 0; i < 6; i++) d += 'q7.5 ' + -(a || 4) + ' 15 0t15 0'; return P(d + 'V' + (y + h) + 'H0Z', SHUI[0], SHUI[1], 2); }
  function tuan(x, w, h) { return P('M' + (x - w) + ' 176C' + (x - w * .7) + ' ' + (176 - h) + ' ' + (x + w * .7) + ' ' + (176 - h) + ' ' + (x + w) + ' 176Z', TU[0], TU[1]); }
  function hua(x, y, k, ku) { var a = ku ? HUI : YE, f = ku ? HUI : ['#7A4258', '#D9A0B4']; return at(x, y, k, P('M0 0C2 -20 -4 -40 0 -66M0 -24C10 -30 16 -36 18 -46M-1 -36C-12 -40 -18 -46 -20 -56', '', a[1], 3) + P('M0 -14C14 -14 22 -20 24 -28C10 -30 2 -24 0 -14ZM0 -8C-14 -8 -22 -14 -24 -22C-10 -24 -2 -18 0 -8Z', a[0], a[1]) + [[0, -74, 9], [20, -52, 7], [-22, -62, 7]].map(function (q) { var o = ''; for (var i = 0; i < 5; i++) { var t = i * 1.257 - 1.57; o += C((q[0] + q[2] * .8 * Math.cos(t)).toFixed(1), (q[1] + q[2] * .8 * Math.sin(t)).toFixed(1), q[2] * .6, f[0], f[1], 1.5); } return o + C(q[0], q[1], q[2] * .35, f[1]); }).join('')); }
  function shu(x, y, k, tu) { return at(x, y, k, P('M-5 0L-3 -40H3L5 0Z', MU[0], MU[1]) + (tu ? P('M0 -38C-4 -54 -18 -58 -26 -70M0 -38C2 -56 16 -60 24 -74M0 -40V-84M-12 -58L-14 -74M12 -60L10 -78', '', MU[1], 3) : P('M0 -32C-26 -30 -36 -50 -24 -62C-26 -82 -4 -92 4 -82C22 -88 34 -70 26 -58C36 -44 22 -30 0 -32Z', YE[0], YE[1]))); }
  function zhu(c, h) { return P('M80 176V' + (176 - h) + 'H100V176Z', c[0], c[1], 2.2) + P('M87 ' + (184 - h) + 'V170M94 ' + (190 - h) + 'V164', '', c[1], 1, 'opacity=".6"'); }
  function dun() { return P('M70 176L74 166H106L110 176Z', '#4A4558', '#968FA6'); }
  function deng(h) { return P('M62 176H118M90 176V132M78 176L90 166L102 176', '', MU[1], 3) + P('M64 120C66 134 114 134 116 120Z', '#5B4650', MU[1], 2.2) + P('M90 120V112', '', '#DCD8E6', 2) + (h ? huo(90, 114, h) : P('M90 108C84 98 98 92 90 80C84 70 96 64 92 54', '', HUI[1], 2, 'opacity=".8"')); }
  function chai(c, x) { return at(x, 170, 1, [[-18, 0], [18, 0], [0, -11]].map(function (q) { return P('M' + (q[0] - 17) + ' ' + (q[1] - 5) + 'H' + (q[0] + 17) + 'V' + (q[1] + 5) + 'H' + (q[0] - 17) + 'Z', c[0], c[1], 1.8) + C(q[0] + 12, q[1], 2.4, 'none', c[1], 1.2); }).join('')); }
  function qiang(x, lie) { var o = P('M' + (x - 34) + ' 176V82H' + (x - 22) + 'V92H' + (x - 10) + 'V82H' + (x + 10) + 'V92H' + (x + 22) + 'V82H' + (x + 34) + 'V176Z', TU[0], TU[1], 2.4), i, d = ''; for (i = 0; i < 5; i++) { d += 'M' + (x - 34) + ' ' + (108 + i * 15) + 'h68'; for (var j = 0; j < 3; j++) d += 'M' + (x - 24 + j * 22 + (i % 2) * 11) + ' ' + (108 + i * 15) + 'v' + (i < 4 ? 15 : 8); } return o + P(d, '', TU[1], 1, 'opacity=".55"') + (lie ? P('M' + (x + 2) + ' 92l-9 20l12 15l-14 18l9 30M' + (x + 5) + ' 127l16 12', '', '#14101C', 4) : ''); }
  function tian(k) { var o = P('M8 176L42 128H138L172 176Z', k < 0 ? '#3F3A44' : TU[0], TU[1], 2.2), d = ''; [[56, 30], [76, 62], [104, 118], [124, 150]].forEach(function (q) { d += 'M' + q[0] + ' 130L' + q[1] + ' 174'; }); o += P(d, '', TU[1], 1.3, 'opacity=".6"'); [[52, 142, .8], [90, 140, .8], [128, 142, .8], [36, 164, 1], [90, 164, 1], [146, 164, 1]].forEach(function (q) { o += at(q[0], q[1], q[2], k > 0 ? P('M0 6C-1 -6 1 -16 6 -24M0 2L-7 -8M0 0L8 -8', '', YE[1], 2) + P('M6 -24q-7 -2 -8 -10q8 0 8 10q2 -8 9 -7q-1 7 -9 7', '#C9A578', '#E6CFA6', 1) : k < 0 ? P('M0 6C1 0 6 -2 9 2', '', HUI[1], 2) : P('M0 6V-6M0 0L-6 -6M0 0L6 -6', '', YE[1], 2)); }); return o; }
  function jian(x, y, a, k) { return '<g transform="translate(' + x + ' ' + y + ') rotate(' + a + ') scale(' + (k || 1) + ')">' + P('M-6 0V-74L0 -88L6 -74V0Z', JIN[0], JIN[1], 2.2) + P('M0 -4V-76', '', JIN[1], 1) + P('M-16 0H16V7H-16ZM-4 7H4V26H-4Z', '#5B4650', MU[1]) + '</g>'; }
  function tie(x, y) { return at(x, y, 1, P('M-36 0L-40 -26L-20 -48L14 -50L38 -28L34 0Z', JIN[0], JIN[1], 2.4) + P('M-20 -48L-8 -24L-36 0M-8 -24L20 -20L14 -50M20 -20L34 0', '', JIN[1], 1.2, 'opacity=".7"')); }
  function zhuyu(x, y, c, g) { return C(x, y, 21, c[0], c[1], 2.4) + P('M' + (x - 12) + ' ' + (y - 5) + 'C' + (x - 10) + ' ' + (y - 13) + ' ' + (x - 4) + ' ' + (y - 15) + ' ' + x + ' ' + (y - 15), '', '#F4F2FA', 2.4, c === HUI ? 'opacity=".2"' : '') + (g ? P([0, 45, 90, 135, 180, 225, 270, 315].map(function (t) { var a = t * Math.PI / 180; return 'M' + (x + 29 * Math.cos(a)).toFixed(1) + ' ' + (y + 29 * Math.sin(a)).toFixed(1) + 'L' + (x + 38 * Math.cos(a)).toFixed(1) + ' ' + (y + 38 * Math.sin(a)).toFixed(1); }).join(''), '', JIN[1], 2) : ''); }
  function yu(n, y) { var d = ''; for (var i = 0; i < n; i++) { var x = 34 + (i * 37) % 116, v = y + (i * 23) % 50; d += 'M' + x + ' ' + v + 'l-4 11'; } return P(d, '', SHUI[1], 2.4, 'class="yu"'); }
  function yun() { return P('M52 74C36 74 36 54 54 54C56 36 82 34 88 46C102 34 126 42 124 58C142 58 142 74 128 74Z', '#3A3A52', SHUI[1], 2.2); }
  function he() { return P('M90 104C70 118 124 128 96 142C70 154 60 160 40 176H150C156 160 120 156 128 142C140 126 86 118 96 104Z', SHUI[0], SHUI[1], 2) + P('M84 164q10 -5 20 0M100 148q7 -4 14 0', '', SHUI[1], 1.5); }

  var JING = {
    甲: function (k) { return k === '金' ? P('M18 74L90 36L162 74ZM30 74V86H150V74Z', '#453A5E', MU[1], 2.2) + P('M34 176V86H46V176ZM134 176V86H146V176Z', MU[0], MU[1], 2.2) + zhu(MU, 90) + P('M26 176H154', '', '#968FA6', 4) : k === '土' ? zhu(MU, 118) + tuan(90, 62, 46) + P('M80 142V176H100V142', 'none', MU[1], 1.4, 'stroke-dasharray="3 5"') : k === '火' ? zhu(['#17121F', '#6A5F82'], 84) + huo(72, 176, .8) + huo(110, 176, .95) + huo(91, 104, .6) + P('M40 172h10M130 173h12M52 166h5', '', HUI[1], 3) : dun() + at(0, -10, 1, zhu(MU, 110)); },
    乙: function (k) { return k === '金' ? P('M90 176C91 166 88 158 90 150L95 147', '', YE[1], 4) + '<g transform="translate(112 170) rotate(78)">' + hua(0, 0, 1.05, 1) + '</g>' + at(54, 112, .9, P('M-26 -26L4 4', '', MU[1], 5) + P('M0 -10L22 6C18 18 8 24 -2 22L-10 2Z', JIN[0], JIN[1])) : k === '土' ? '<g transform="translate(86 158) rotate(-42)">' + hua(0, 0, 1, 1) + '</g>' + tuan(100, 66, 62) : k === '火' ? '<g transform="translate(90 176) rotate(12)">' + hua(0, 0, 1.25, 1) + '</g>' + huo(48, 176, .9) + huo(134, 176, 1) : hua(90, 176, 1.35); },
    丙: function (k) { return k === '木' ? ri(90, 76, 30, .45) + shu(36, 176, 1.35) + shu(144, 176, 1.35) + shu(90, 178, 1.5) : k === '湿木' ? ri(96, 80, 25, .5) + P('M52 128C44 114 62 108 54 92M90 128C82 112 98 106 90 88M126 128C118 114 136 108 128 92', '', HUI[1], 4, 'opacity=".8"') + chai(SHUI, 62) + chai(SHUI, 122) : k === '水' ? ri(104, 82, 28) + lang(136, 40, 6) + P('M70 150h40M78 160h24M84 168h12', '', HUO[1], 2.4) : ri(90, 92, 34); },
    丁: function (k) { return k === '木' ? deng(1.15) + chai(MU, 38) : k === '湿木' ? deng(.34) + chai(SHUI, 38) + P('M38 146C30 134 46 128 38 112', '', HUI[1], 4, 'opacity=".8"') : k === '水' ? deng(0) + P('M126 54L154 40L164 62L138 74Z', '#5B4650', MU[1]) + P('M130 58C112 62 104 78 102 102M134 68C118 76 112 88 110 106', '', SHUI[1], 3.4) : deng(.7); },
    戊: function (k) { return k === '水' ? P('M0 102q7 -6 14 0t14 0t14 0t14 0V176H0Z', SHUI[0], SHUI[1], 2) + qiang(88) : k === '火' ? qiang(90, 1) + ri(136, 58, 14) + huo(34, 176, .75) + huo(148, 176, .75) : k === '金' ? qiang(90, 1) + [[30, 170, 20], [48, 172, 64], [146, 170, -22], [132, 173, -70]].map(function (q) { return jian(q[0], q[1] - 8, q[2], .5); }).join('') : qiang(90); },
    己: function (k) { return k === '水' ? tian(-1) + '<g opacity=".82">' + P('M0 150q7.500 -6 15 0t15 0t15 0t15 0t15 0t15 0t15 0t15 0t15 0t15 0t15 0t15 0V176H0Z', SHUI[0], SHUI[1]) + '</g>' : k === '火' ? ri(118, 64, 19) + tian(1) : k === '金' ? tian(-1) + jian(56, 148, 6, .72) + jian(92, 152, -5, .8) + jian(128, 148, 9, .72) : tian(0); },
    庚: function (k) { return k === '火' ? huo(60, 176, .8) + huo(122, 176, .8) + huo(91, 176, .6) + jian(91, 142, 0, 1.05) : k === '水' ? lang(66, 110, 5) + at(0, 0, 1, tie(90, 174), 'yin') : k === '土' ? '<g opacity=".34">' + tie(90, 174) + '</g>' + P('M8 176C30 84 150 84 172 176Z', 'rgba(92,74,53,.72)', TU[1], 2.2) : tie(90, 176); },
    辛: function (k) { return k === '火' ? huo(54, 176, 1) + huo(128, 176, 1) + zhuyu(90, 126, HUI) + P('M84 106l5 14l-8 10l9 16M89 120l12 6', '', '#14101C', 3) : k === '水' ? zhuyu(90, 104, JIN, 1) + P('M14 146q9 -7 19 0t19 0t19 0t19 0t19 0t19 0t19 0t19 0V176H14Z', SHUI[0], SHUI[1]) : k === '土' ? tuan(90, 70, 58) + zhuyu(90, 118, JIN, 1) : zhuyu(90, 122, JIN) + P('M58 176L66 148H114L122 176Z', '#5B4650', MU[1]); },
    壬: function (k) { return k === '水' ? lang(70, 106, 11) + at(96, 64, 1, '<g class="piao">' + P('M-26 0H26L16 13H-16ZM0 0V-26L16 -6H0', '#5B4650', MU[1]) + '</g>') + P('M10 104q9 -8 18 0t18 0M104 120q9 -8 18 0t18 0', '', SHUI[1], 2) : k === '土' ? P('M0 112q7 -5 14 0t14 0t14 0t14 0t14 0t14 0t14 0V176H0Z', SHUI[0], SHUI[1]) + P('M86 176L102 92H128L158 176Z', TU[0], TU[1], 2.4) + P('M99 112H134M94 134H142M90 156H150', '', TU[1], 1.1, 'opacity=".6"') : k === '火' ? ri(112, 70, 24) + P('M0 138C40 150 50 168 90 168S140 150 180 138V176H0Z', TU[0], TU[1]) + P('M62 164q9 -4 18 0t18 0t18 0C104 172 76 172 62 164Z', SHUI[0], SHUI[1]) + P('M22 150l8 10M150 152l-6 8M38 158l10 6', '', '#14101C', 2.4) : lang(116, 60, 5) + P('M14 136q9 -6 18 0t18 0M92 150q9 -6 18 0t18 0', '', SHUI[1], 1.8); },
    癸: function (k) { return yun() + (k === '水' ? yu(8, 84) + he() : k === '土' ? yu(5, 80) + tuan(90, 80, 52) + P('M60 156v6M88 150v7M116 157v6', '', SHUI[1], 2, 'opacity=".5"') : k === '火' ? yu(5, 82) + huo(90, 176, .8) : yu(8, 88) + P('M62 174q28 -8 56 0Z', SHUI[0], SHUI[1])); },
    子: function (k) { return k === '合' ? lang(74, 102, 10) + P('M20 112q10 -9 20 0t20 0M96 104q10 -9 20 0t20 0M52 142q10 -9 20 0t20 0t20 0', '', SHUI[1], 2) : k === '冲' ? P('M10 176C40 164 30 150 62 158C70 132 84 160 92 154C104 130 112 160 128 156C146 150 150 166 172 176Z', SHUI[0], SHUI[1]) + P('M60 140l-12 -24M78 130l-5 -32M100 128l4 -36M120 138l14 -24M138 150l20 -14M42 152l-20 -14', '', SHUI[1], 3) + C(50, 96, 4, SHUI[1]) + C(108, 78, 4, SHUI[1]) + C(146, 106, 4, SHUI[1]) + C(72, 82, 3, SHUI[1]) : P('M60 92C96 104 50 122 80 134C112 146 70 160 60 176H108C112 160 138 148 108 132C86 122 112 106 76 92Z', SHUI[0], SHUI[1]) + P('M44 128c-10 -2 -16 6 -12 12h16c4 -4 2 -10 -4 -12ZM128 168c-8 -2 -14 4 -10 10h20c4 -4 -2 -10 -10 -10Z', '#4A4558', '#968FA6'); },
    卯: function (k) { return k === '合' ? shu(40, 172, 1.05) + shu(140, 172, 1.05) + shu(66, 176, 1.2) + shu(118, 176, 1.2) + shu(91, 178, 1.4) : k === '冲' ? shu(90, 176, 1.45, 1) + [[36, 168, 10], [60, 172, 60], [124, 170, -30], [148, 166, 20], [106, 173, 80], [46, 126, 40], [138, 120, -50], [122, 96, 10], [52, 88, -20]].map(function (q) { return '<g transform="translate(' + q[0] + ' ' + q[1] + ') rotate(' + q[2] + ')">' + P('M-8 0Q0 -7 8 0Q0 7 -8 0Z', YE[0], YE[1], 1.5) + '</g>'; }).join('') : shu(90, 176, 1.45); }
  };
  var XIAO = {
    金: P('M-14 16L2 -4', '', MU[1], 4.5) + P('M-4 -12L14 2C10 12 2 14 -4 10L-10 -2Z', JIN[0], JIN[1]),
    火: huo(0, 17, .52), 土: P('M-20 14C-14 -14 14 -14 20 14Z', TU[0], TU[1]), 水: P('M0 -17C10 -4 13 1 13 6A13 13 0 0 1 -13 6C-13 1 -10 -4 0 -17Z', SHUI[0], SHUI[1]),
    木: at(0, 17, .38, shu(0, 0, 1)), 湿木: at(0, -3, .48, chai(SHUI, 0).replace('translate(0 170)', 'translate(0 20)')) + P('M-8 -20l-2 5M0 -23l-2 5M8 -20l-2 5', '', SHUI[1], 1.8),
    合: P('M-16 8A10 10 0 0 1 -2 -8M16 -8A10 10 0 0 1 2 8M-7 7L7 -7', '', YE[1], 2.6), 冲: P('M-17 0H-4M-9 -5L-4 0L-9 5M17 0H4M9 -5L4 0L9 5', '', HUO[1], 2.6)
  };

  function init(el, api) {
    var s = [0, ''], built = -1, moved = false;
    el.innerHTML = '<div class="t-tabs"></div><p class="gt-wen"></p><div class="gt-stage"></div><div class="gt-jie" aria-live="polite"></div>';
    var $ = function (q) { return el.querySelector(q); }, $$ = function (q) { return [].slice.call(el.querySelectorAll(q)); };
    function set(z) { moved = true; if (z !== s[1]) { s[1] = z; draw(); } }
    function build() {
      var t = T[s[0]], wu = Object.keys(t.r).slice(1), n = wu.length;
      built = s[0];
      $('.t-tabs').innerHTML = api.tabs(MING, s[0], 'data-t');
      $('.gt-wen').textContent = t.w;
      $('.gt-stage').innerHTML = '<svg viewBox="0 0 360 292" role="group" aria-label="' + t.z.join('') + '"><clipPath id="tx-c"><path d="M0 0H179V176H0Z"/></clipPath><path class="di" d="M0 226H360V280Q360 292 348 292H12Q0 292 0 280Z"/><g class="jing"></g>' +
        '<path class="xian" d="M0 176H360M180 30V166"/>' + [0, 1].map(function (i) { return '<text class="gan" x="' + (24 + i * 182) + '" y="24">' + t.z[i * 2] + '</text><text class="xiang" x="' + (58 + i * 182) + '" y="25">' + t.z[i * 2 + 1] + '</text>'; }).join('') + '<g class="guo"></g>' +
        wu.map(function (z, i) { return '<g class="zk" data-z="' + z + '" role="button" tabindex="0" aria-label="加' + z + '" transform="translate(' + (180 + (i - (n - 1) / 2) * 108) + ' 259)"><g class="tuo"><g class="dou"><rect class="hit" x="-46" y="-27" width="92" height="54"/><g transform="translate(-18 0)">' + XIAO[z] + '</g><text x="' + (z.length > 1 ? 24 : 18) + '">' + z + '</text></g></g></g>'; }).join('') + '</svg>';
      if (!moved) $('svg').classList.add('hint');
      $$('.zk').forEach(function (g) {
        var z = g.getAttribute('data-z'), tuo = g.querySelector('.tuo'), p0, far;
        api.drag(g, {
          start: function (q) { p0 = q; far = 0; moved = true; $('svg').classList.remove('hint'); g.classList.add('na'); g.parentNode.appendChild(g); },
          move: function (q) { var x = q.x - p0.x, y = q.y - p0.y; far = Math.max(far, Math.abs(x) + Math.abs(y)); tuo.setAttribute('transform', 'translate(' + x.toFixed(1) + ' ' + y.toFixed(1) + ')'); },
          end: function (q, e) { g.classList.remove('na'); tuo.removeAttribute('transform'); if (e.type === 'pointercancel') return; if (far < 7) set(s[1] === z ? '' : z); else if (q.y < 222) set(z); }
        });
        g.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); set(s[1] === z ? '' : z); } });
      });
    }
    function draw() {
      if (built !== s[0]) build();
      var t = T[s[0]], R = t.r[s[1]];
      $('.jing').innerHTML = '<g clip-path="url(#tx-c)"><g>' + JING[t.z[0]](s[1]) + '</g></g><g transform="translate(181 0)" clip-path="url(#tx-c)"><g>' + JING[t.z[2]](s[1]) + '</g></g>';
      $('.guo').innerHTML = [0, 1].map(function (i) { var j = R[i * 2 + 1]; return '<text class="' + (j > 0 ? 'hao' : j < 0 ? 'huai' : '') + '" x="' + (90 + i * 180) + '" y="202">' + R[i * 2] + '</text>'; }).join('');
      $$('.zk').forEach(function (g) { var on = g.getAttribute('data-z') === s[1]; g.classList.toggle('on', on); g.setAttribute('aria-pressed', on); });
      $('.gt-jie').innerHTML = '<b>' + R[4] + '</b><p>' + R[5] + '</p>';
      api.light(R[6]);
    }
    el.addEventListener('click', function (ev) { var t = ev.target.closest('[data-t]'); if (t) { var i = +t.dataset.t; s = [i, '']; draw(); $('[data-t="' + i + '"]').focus({ preventScroll: true }); } });
    draw();
    return { go: function (v) { moved = true; s = v.slice(); draw(); $('svg').classList.remove('hint'); } };
  }
  function test(ok) {
    T.forEach(function (t, i) { Object.keys(t.r).forEach(function (z) {
      var R = t.r[z]; ok(R[6].length && R[6].every(function (k) { return ju[k] && ju[k].go[0] === i && ju[k].go[1] === z; }), i + z + ' 句不合');
      ok(R[6].length === 2 || R[5].indexOf('通用') > 0, i + z + ' 一边无句须标通用');
      [0, 2].forEach(function (n) { ok(JING[t.z[n]](z).indexOf('undefined') < 0, i + z); });
      if (z) ok(XIAO[z], z);
    }); });
    Object.keys(ju).forEach(function (k) { var R = T[ju[k].go[0]].r[ju[k].go[1]]; ok(R && R[6].indexOf(k) >= 0, k); });
  }
  G.def('088', { zhi: '先认清它是什么：刀能让柱子成材，也能把花砍断。', ju: ju, init: init, test: test });
})();
