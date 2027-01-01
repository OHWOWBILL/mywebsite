/* 093 生克制化各有所喜所害 · 一根滑杆推多少，看同一件事从好变坏。
   s = [题, 五行, 多少 0–1]：0 生它的添多少（少、够、过） 1 它自己弱还是旺（受克） 2 被克的添到多大（克不动） */
(function () {
  'use strict';
  var G = window.GJT, WU = '金木水火土';
  var ju = {
    s金: { at: '093-002', q: '金赖土生，土多金埋', go: [0, '金', 1] }, s土: { at: '093-002', q: '土赖火生，火多土焦', go: [0, '土', 1] },
    s火: { at: '093-002', q: '火赖木生，木多火炽', go: [0, '火', 1] }, s木: { at: '093-002', q: '木赖水生，水多木漂', go: [0, '木', 1] },
    s水: { at: '093-002', q: '水赖金生，金多水浊', go: [0, '水', 1] },
    w金: { at: '093-001', q: '金旺得火，方成器皿', go: [1, '金', 1] }, w火: { at: '093-001', q: '火旺得水，方成相济', go: [1, '火', 1] },
    w水: { at: '093-001', q: '水旺得土，方成池沼', go: [1, '水', 1] }, w土: { at: '093-001', q: '土旺得木，方能疏通', go: [1, '土', 1] },
    w木: { at: '093-001', q: '木旺得金，方成栋梁', go: [1, '木', 1] },
    r金: { at: '093-005', q: '金衰遇火，必见销镕', go: [1, '金', .12] }, r火: { at: '093-005', q: '火弱逢水，必为熄灭', go: [1, '火', .12] },
    r水: { at: '093-005', q: '水弱逢土，必为淤塞', go: [1, '水', .12] }, r土: { at: '093-005', q: '土衰遇木，必遭倾陷', go: [1, '土', .12] },
    r木: { at: '093-005', q: '木弱逢金，必为砍折', go: [1, '木', .12] },
    k金: { at: '093-004', q: '金能克木，木坚金缺', go: [2, '金', 1] }, k木: { at: '093-004', q: '木能克土，土重木折', go: [2, '木', 1] },
    k土: { at: '093-004', q: '土能克水，水多土流', go: [2, '土', 1] }, k水: { at: '093-004', q: '水能克火，火炎水热', go: [2, '水', 1] },
    k火: { at: '093-004', q: '火能克金，金多火熄', go: [2, '火', 1] }
  };
  /* 每题：滑杆上推的是哪一行（按选中的五行算）、两头的字、分段、各段 [结论, 吉凶, 理] */
  var T = [
    { t: '生得太多', wen: function (w, x) { return '拖下面的「' + x + '」往右添，看' + w + '从缺' + x + '到得生，再到受害。'; }, x: function (w) { return G.WU_MU[w]; }, duan: [.3, .68], tou: ['少', '多'],
      c: {
        金: [['金还单薄', 0, '土生金。土太少，金没有来处。'], ['金得了养', 1, '土厚薄合适，金安稳坐在上面。'], ['金被埋了', -1, '土还是那个生它的土，只是太多，金再也露不出头。']],
        土: [['土还是湿泥', 0, '火生土。火不够，泥坯软着，立不起来。'], ['土烧成了器', 1, '火候合适，土又暖又坚实。'], ['土烧焦了', -1, '火太猛，土焦黑开裂，长不出东西。']],
        火: [['火快断了', 0, '木生火。柴太少，只剩一点火苗。'], ['火烧得稳', 1, '添一把柴，火光正好。'], ['火烧疯了', -1, '柴堆得太高，火一发不可收拾，这叫炽。']],
        木: [['木要枯了', 0, '水生木。水太少，叶子都掉了。'], ['木长得好', 1, '水刚漫过根，枝叶繁茂。'], ['木漂走了', -1, '水淹过树身，根抓不住土，整棵漂起来。']],
        水: [['水还太浅', 0, '金生水。金太少，源头不足。'], ['水又清又满', 1, '金和水相当，水清见底。'], ['水浑了', -1, '金堆得太多，把一池清水搅浑。']]
      } },
    { t: '克它是好是坏', wen: function (w) { return G.KE_MU[w] + '来克' + w + '，力气不变。把「' + w + '」从弱拖到旺，看结果怎么翻转。'; }, x: function (w) { return w; }, duan: [.5], tou: ['弱', '旺'],
      c: {
        金: [['化成一滩', -1, '金本来就少，火一烧就熔掉了。'], ['打成一把剑', 1, '金够硬，火来煅炼，反而成器。']],
        火: [['一浇就灭', -1, '火只有一点，碰上水就完了。'], ['水火相济', 1, '火够旺，水架在上面，正好烧开。']],
        水: [['被土堵死', -1, '水只有一洼，土一压就淤住。'], ['围成池塘', 1, '水够大，要有土作岸，才不乱流。']],
        土: [['根把土掀翻', -1, '土太薄，树根一撑就塌。'], ['根把土松开', 1, '土太厚会板结，要树根来疏通。']],
        木: [['一刀砍断', -1, '木还是小苗，经不起斧头。'], ['做成房梁', 1, '木够粗，斧头修过才成栋梁。']]
      } },
    { t: '克不动', wen: function (w, x) { return w + '本来克' + x + '。把「' + x + '」往大里拖，看' + w + '什么时候反被它伤。'; }, x: function (w) { return G.KE[w]; }, duan: [.55], tou: ['少', '多'],
      c: {
        金: [['砍得动', 0, '小树，斧头一下就进去。'], ['斧口崩了', -1, '树太粗太硬，缺的是斧头。']],
        木: [['钻得进', 0, '土不多，树根扎得开。'], ['树被压断', -1, '土太重，木反而折在里面。']],
        土: [['挡得住', 0, '水不多，一道土堤就够。'], ['堤被冲走', -1, '水太大，土跟着水流掉。']],
        水: [['压得住火', 0, '火不大，一锅水盖在上面，水还凉着。'], ['水反被烧滚', -1, '火太猛，水没灭掉它，自己先沸了。']],
        火: [['熔得了', 0, '金不多，火烧得化。'], ['火被压灭', -1, '金堆得太重，火透不过气来。']]
      } }
  ];
  G.WU_MU = {}; G.KE_MU = {};
  Object.keys(G.SHENG).forEach(function (a) { G.WU_MU[G.SHENG[a]] = a; G.KE_MU[G.KE[a]] = a; });
  function duan(t, v) { var d = T[t].duan, i = 0; while (i < d.length && v >= d[i]) i++; return i; }

  /* ---------- 画：地面 y=204 ---------- */
  function P(d, f, s, w, x) { return '<path d="' + d + '" fill="' + (f || 'none') + '"' + (s ? ' stroke="' + s + '" stroke-width="' + (w || 2.2) + '" stroke-linecap="round" stroke-linejoin="round"' : '') + (x ? ' ' + x : '') + '/>'; }
  function C(x, y, r, f, s, w) { return '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + (f || 'none') + '"' + (s ? ' stroke="' + s + '" stroke-width="' + (w || 2) + '"' : '') + '/>'; }
  function at(x, y, k, s, a) { return '<g transform="translate(' + x.toFixed(1) + ' ' + y.toFixed(1) + ') rotate(' + (a || 0) + ') scale(' + k.toFixed(3) + ')">' + s + '</g>'; }
  var MU = ['#6F5648', '#B08E78'], YE = ['#35503F', '#8DBF97'], HUO = ['#B4543F', '#E07A62'], SHUI = ['#33496C', '#7FA3D6'], TU = ['#5C4A35', '#C9A578'], JIN = ['#5A566A', '#DCD8E6'], HUI = ['#2A2338', '#968FA6'];
  function mix(a, b, t) { function h(c, i) { return parseInt(c.substr(1 + i * 2, 2), 16); } return 'rgb(' + [0, 1, 2].map(function (i) { return Math.round(h(a, i) + (h(b, i) - h(a, i)) * t); }).join() + ')'; }
  function huo(x, y, k) { return at(x, y, k, P('M0 0C-22 0 -28 -16 -19 -32C-16 -26 -13 -25 -10 -25C-13 -42 -3 -53 3 -64C4 -49 16 -45 17 -31C20 -33 20 -35 21 -38C30 -20 23 0 0 0Z', HUO[0], HUO[1], 2) + P('M0 -3C-10 -3 -12 -12 -7 -21C-5 -17 -4 -17 -3 -17C-4 -26 1 -31 4 -36C5 -27 11 -23 11 -13C11 -7 7 -3 0 -3Z', '#F3B49F')); }
  function ding(x, y, k, a) { return at(x, y, k, P('M-26 0L-19 -18H19L26 0Z', JIN[0], JIN[1]) + P('M-19 -18L-13 -25H25L19 -18M25 -25L32 -7L26 0', JIN[0], JIN[1]), a); }
  function tuan(x, w, h, c) { return P('M' + (x - w).toFixed(1) + ' 204C' + (x - w * .7).toFixed(1) + ' ' + (204 - h * 1.33).toFixed(1) + ' ' + (x + w * .7).toFixed(1) + ' ' + (204 - h * 1.33).toFixed(1) + ' ' + (x + w).toFixed(1) + ' 204Z', c || TU[0], TU[1]); }
  function shui(y, x1, x2, c, a) { var d = 'M' + x1 + ' ' + y.toFixed(1), n = Math.round((x2 - x1) / 30), w = (x2 - x1) / n; a = a || 4; for (var i = 0; i < n; i++) d += 'q' + w / 4 + ' ' + -a + ' ' + w / 2 + ' 0t' + w / 2 + ' 0'; return P(d + 'V204H' + x1 + 'Z', c || SHUI[0], SHUI[1]); }
  function guan(k, c) { return P('M0 -32C-26 -30 -36 -50 -24 -62C-26 -82 -4 -92 4 -82C22 -88 34 -70 26 -58C36 -44 22 -30 0 -32Z', c ? c[0] : YE[0], c ? c[1] : YE[1]); }
  function shu(x, y, k, ku, a, cu) { cu = cu || 1; return at(x, y, k, P('M' + -5 * cu + ' 0L' + -3 * cu + ' -40H' + 3 * cu + 'L' + 5 * cu + ' 0Z', MU[0], MU[1]) + (ku ? P('M0 -38C-4 -54 -18 -58 -26 -70M0 -38C2 -56 16 -60 24 -74M0 -40V-84M-12 -58L-14 -74M12 -60L10 -78', '', MU[1], 3) : guan()), a); }
  function chai(x, y, k) { return at(x, y, k || 1, P('M-32 -6H32V6H-32Z', MU[0], MU[1], 1.8) + C(25, 0, 3, 'none', MU[1], 1.3)); }
  function fu(x, y, a, que) { return at(x, y, 1, P('M0 0L64 30', '', MU[1], 7) + P('M-8 -22L14 -12L4 16L-20 26C-32 12 -30 -12 -8 -22Z', JIN[0], JIN[1]) + (que ? P('M-29 2L-16 0L-27 -12ZM-26 20L-14 14L-18 27Z', '#241D30') : ''), a); }
  function jian(x, y, k) { return at(x, y, k, P('M-6 0V-74L0 -88L6 -74V0Z', JIN[0], JIN[1]) + P('M0 -4V-76', '', JIN[1], 1) + P('M-16 0H16V7H-16ZM-4 7H4V26H-4Z', '#5B4650', MU[1])); }
  function qi(x, y, n) { var d = ''; for (var i = 0; i < n; i++) d += 'M' + (x + (i - (n - 1) / 2) * 24) + ' ' + y + 'c-8 -10 8 -16 0 -28'; return P(d, '', HUI[1], 3, 'opacity=".8"'); }
  function guo(x, y, fei) { return P('M' + (x - 50) + ' ' + y + 'H' + (x + 50) + 'C' + (x + 48) + ' ' + (y + 44) + ' ' + (x - 48) + ' ' + (y + 44) + ' ' + (x - 50) + ' ' + y + 'Z', '#3A3548', '#968FA6') + P('M' + (x - 44) + ' ' + (y + 6) + 'q11 -6 22 0t22 0t22 0t22 0', '', SHUI[1]) + (fei ? C(x - 22, y - 8, 4, 'none', SHUI[1]) + C(x + 6, y - 13, 5, 'none', SHUI[1]) + C(x + 26, y - 7, 3.5, 'none', SHUI[1]) : '') + P('M' + (x - 60) + ' ' + (y + 2) + 'H' + (x - 50) + 'M' + (x + 50) + ' ' + (y + 2) + 'H' + (x + 60), '', '#968FA6', 4) + P('M' + (x - 58) + ' ' + (y + 4) + 'V204M' + (x + 58) + ' ' + (y + 4) + 'V204', '', '#968FA6', 3); }
  var X = 180;
  var JING = [
    { 金: function (v, d) { var h = 6 + v * 128; return d < 2 ? tuan(X, 60 + v * 70, h) + ding(X - 3, 206 - h, 1.35) : tuan(X, 60 + v * 70, h) + '<g opacity=".3">' + ding(X - 3, 178, 1.35) + '</g>'; },
      土: function (v, d) { var c = d < 2 ? mix('#4A4438', '#8A5F3C', v / .68) : '#211A22'; return huo(X - 40, 204, .25 + v * 1.1) + huo(X + 42, 204, .25 + v * 1.1) + P(d ? 'M150 178C128 158 132 116 160 108V92H200V108C228 116 232 158 210 178Z' : 'M138 178C124 160 138 130 158 122L164 108L202 114L204 124C234 134 232 166 218 178Z', c, d < 2 ? TU[1] : '#8A6E60', 2.6) + (d === 1 ? P('M141 138H219M143 146H217M154 92H206', '', TU[1], 2) : d === 2 ? P('M176 92l8 20l-14 18l16 22l-8 26M150 128l18 6M212 134l-26 14', '', HUO[1], 2.4) : '') + huo(X, 204, .15 + v * .6); },
      火: function (v, d) { var n = 1 + Math.round(v * 9), o = '', r = [[180, 198], [146, 198], [214, 198], [163, 186], [197, 186], [180, 174], [112, 198], [248, 198], [130, 186], [230, 186]]; for (var i = 0; i < n; i++) o += chai(r[i][0], r[i][1], .6); return (d === 2 ? huo(X - 52, 194, 1.5) + huo(X + 54, 194, 1.5) : '') + huo(X, 196, .3 + v * 2) + o; },
      木: function (v, d) { var y = 200 - v * (d < 2 ? 48 : 92); return d === 2 ? shui(y, 0, 360, 0, 7) + shu(X + 8, y + 22, 1.25, 0, 62) + P('M176 ' + (y + 22).toFixed(1) + 'l-14 -8M176 ' + (y + 26).toFixed(1) + 'l-16 4M180 ' + (y + 30).toFixed(1) + 'l-8 12', '', MU[1], 3) : tuan(X, 70, 20) + shu(X, 190, d ? 1.5 : 1.2, !d) + shui(y, 0, 360).replace('fill=', 'opacity=".75" fill='); },
      水: function (v, d) { var n = Math.round(v * 9), o = '', r = [[180, 0], [140, 0], [220, 0], [160, 1], [200, 1], [180, 2], [104, 0], [256, 0], [124, 1], [238, 1]]; for (var i = 0; i <= n; i++) o += ding(r[i][0], 203 - r[i][1] * 18, .7); var y = 186 - Math.min(v, .68) * 90; return (d === 2 ? o : '') + '<g opacity=".82">' + shui(y, 50, 310, d === 2 ? '#57503F' : '') + '</g>' + (d === 2 ? '<g opacity=".7">' + P('M84 148q14 8 28 0t28 0M196 160q14 8 28 0t28 0M150 142q10 6 20 0', '', TU[1], 3) + '</g>' : o + P('M90 ' + (y + 14).toFixed(0) + 'h26M236 ' + (y + 20).toFixed(0) + 'h30', '', '#C9DAF2', 2)) + P('M50 ' + (y - 14).toFixed(0) + 'V204M310 ' + (y - 14).toFixed(0) + 'V204', '', '#968FA6', 5); } },
    { 金: function (v, d) { return huo(X - 50, 204, 1.1) + huo(X + 52, 204, 1.1) + (d ? huo(X, 204, .7) + jian(X, 168, .85 + v * .35) : huo(X, 204, .7) + P('M132 204C126 190 150 194 156 186C168 178 190 176 200 186C214 190 236 190 230 204Z', JIN[0], JIN[1]) + P('M160 180v-14M176 176v-22M196 180v-12', '', JIN[1], 3)); },
      火: function (v, d) { return d ? guo(X, 96, 0) + huo(X, 204, .5 + v * .6) + huo(X - 32, 204, .3 + v * .4) + huo(X + 32, 204, .3 + v * .4) + qi(X, 84, 3) : huo(X, 204, .12 + v * .5) + P('M104 62L146 50L154 82L116 94Z', '#5B4650', MU[1]) + P('M150 66C178 70 184 110 182 172M153 78C170 84 172 120 172 168', '', SHUI[1], 4) + qi(X + 30, 190, 2); },
      水: function (v, d) { return d ? shui(178 - v * 56, 84, 276) + P('M30 204C44 150 62 124 86 112L98 204ZM330 204C316 150 298 124 274 112L262 204Z', TU[0], TU[1]) + P('M120 160q10 -6 20 0t20 0M196 172q10 -6 20 0t20 0', '', SHUI[1], 1.8) + P('M70 122V98M76 118V104M290 122V96M284 118V104', '', YE[1], 3) : tuan(X, 96, 76) + P('M90 204C104 192 118 200 128 196M232 198C244 192 258 196 270 204', '', SHUI[1], 4) + P('M150 176v8M180 168v8M208 178v8', '', SHUI[1], 3, 'opacity=".5"'); },
      土: function (v, d) { return d ? P('M0 ' + (190 - v * 62).toFixed(1) + 'H360V204H0Z', TU[0], TU[1]) + shu(X, 192 - v * 62, .95) + P('M180 ' + (192 - v * 62).toFixed(1) + 'C176 158 150 158 138 182M180 ' + (192 - v * 62).toFixed(1) + 'C182 162 214 156 224 184M180 ' + (192 - v * 62).toFixed(1) + 'V198', '', MU[1], 3.4) + P('M108 172l14 10M250 168l-12 12M86 190h16M262 192h16', '', '#241D30', 3) : shu(X + 6, 196, 1.35, 0, 12) + P('M104 204L128 ' + (196 - v * 20).toFixed(0) + 'L160 190L172 204ZM192 204L204 186L232 ' + (194 - v * 20).toFixed(0) + 'L262 204Z', TU[0], TU[1]) + P('M178 198C166 186 150 188 140 180M184 198C198 184 214 184 222 176', '', MU[1], 3.4) + P('M118 178l8 7l-12 5ZM246 172l10 5l-11 7Z', TU[0], TU[1]); },
      木: function (v, d) { var w = 14 + v * 14; return d ? P('M70 106L180 58L290 106Z', '#453A5E', MU[1]) + P('M64 106H296V' + (106 + w).toFixed(1) + 'H64Z', MU[0], MU[1], 2.6) + P('M84 ' + (106 + w).toFixed(1) + 'V204H100V' + (106 + w).toFixed(1) + 'M260 ' + (106 + w).toFixed(1) + 'V204H276V' + (106 + w).toFixed(1), MU[0], MU[1]) + P('M80 114H190M210 116H280', '', MU[1], 1.2) : P('M174 204L176 178L186 172L186 204Z', MU[0], MU[1]) + shu(196, 196, .55 + v * .5, 0, 82) + '<g transform="matrix(-1 0 0 1 158 166)">' + fu(0, 0, -62) + '</g>'; } },
    { 金: function (v, d) { var w = 9 + v * 46; return P('M' + (X + 30 - w).toFixed(1) + ' 204L' + (X + 30 - w * .8).toFixed(1) + ' 46H' + (X + 30 + w * .8).toFixed(1) + 'L' + (X + 30 + w).toFixed(1) + ' 204Z', MU[0], MU[1], 2.6) + P('M' + (X + 30 - w * .35).toFixed(1) + ' 60V190M' + (X + 30 + w * .3).toFixed(1) + ' 54V196', '', MU[1], 1.3, 'opacity=".6"') + '<g transform="matrix(-1 0 0 1 ' + (X + 30 - w - (d ? 14 : 0)).toFixed(1) + ' 132)">' + fu(20, 0, -14, d) + '</g>' + (d ? P('M' + (X + 22 - w).toFixed(0) + ' 104l-12 -14M' + (X + 14 - w).toFixed(0) + ' 98l-4 -14M' + (X + 22 - w).toFixed(0) + ' 166l-10 14', '', JIN[1], 3) : ''); },
      木: function (v, d) { var h = 24 + v * 110; return d ? P('M180 204V150L186 138', '', MU[1], 7) + tuan(X, 110 + v * 30, h).replace('fill=', 'fill-opacity=".8" fill=') + shu(190, 212 - h, .7, 1, 74) + P('M174 ' + (214 - h).toFixed(0) + 'l6 -12l6 10l6 -8', '', MU[1], 3) : tuan(X, 90, h) + shu(X, 208 - h, 1.25) + P('M180 ' + (206 - h).toFixed(0) + 'C170 190 150 196 136 202M180 ' + (206 - h).toFixed(0) + 'C192 190 210 196 224 202', '', MU[1], 3.4); },
      土: function (v, d) { var y = 190 - v * 110; return d ? P('M0 ' + y.toFixed(1) + 'C90 ' + (y - 8).toFixed(1) + ' 150 ' + (y - 4).toFixed(1) + ' 190 ' + (y + 24).toFixed(1) + 'C236 160 290 186 360 188V204H0Z', SHUI[0], SHUI[1]) + P('M158 204L170 176L196 184L214 204Z', TU[0], TU[1]) + [[232, 176, 20], [268, 190, -15], [306, 184, 40], [214, 150, -30], [336, 196, 10]].map(function (q) { return at(q[0], q[1], 1, P('M-12 7L-7 -8L9 -6L12 7Z', TU[0], TU[1]), q[2]); }).join('') + P('M40 ' + (y + 30).toFixed(0) + 'q10 -7 20 0t20 0M90 170q10 -7 20 0t20 0', '', SHUI[1]) : shui(y, 0, 180) + P('M150 204L170 104H202L224 204Z', TU[0], TU[1], 2.6) + P('M164 134H209M158 164H215', '', TU[1], 1.2); },
      水: function (v, d) { return guo(X, 90, d) + huo(X, 204, .2 + v * .95) + (d ? huo(X - 38, 204, v * .95) + huo(X + 38, 204, v * .95) + qi(X, 66, 3) : ''); },
      火: function (v, d) { var n = Math.round(1 + v * 9), o = '', r = [[180, 0], [140, 0], [220, 0], [160, 1], [200, 1], [180, 2], [100, 0], [260, 0], [120, 1], [240, 1]]; if (!d) return huo(X - 34, 204, 1.25) + huo(X + 34, 204, 1.25) + ding(X - 3, 148, .6 + v * .7) + P('M166 150c0 10 4 12 2 22M192 150c0 8 -4 14 0 20', '', JIN[1], 4); for (var i = 0; i < n; i++) o += ding(r[i][0], 203 - r[i][1] * 27, 1.05); return o + huo(64, 204, .22) + huo(300, 204, .2) + qi(66, 184, 1) + qi(300, 184, 1) + qi(182, 110, 2); } }
  ];

  function init(el, api) {
    var s = [0, '金', .5], built = -1, moved = false, L = 62, R = 298;
    el.innerHTML = '<div class="t-tabs"></div><p class="gt-wen"></p><div class="gt-stage"></div><div class="gt-jie" aria-live="polite"></div>';
    var $ = function (q) { return el.querySelector(q); }, $$ = function (q) { return [].slice.call(el.querySelectorAll(q)); };
    $('.gt-stage').innerHTML = '<svg viewBox="0 0 360 290" role="group" aria-label="五行多少"><path class="di" d="M0 204H360V278Q360 290 348 290H12Q0 290 0 278Z"/><g class="jing"></g><path class="xian" d="M0 204H360"/>' +
      WU.split('').map(function (w, i) { return '<g class="xuan wx-' + w + '" data-w="' + w + '" role="button" tabindex="0" aria-label="看' + w + '" transform="translate(' + (92 + i * 44) + ' 24)"><rect class="hit" x="-22" y="-22" width="44" height="44"/><text>' + w + '</text><path d="M-9 14H9"/></g>'; }).join('') +
      '<g class="gan"><rect class="hit" x="40" y="222" width="280" height="56"/><path class="cao" d="M' + L + ' 247H' + R + '"/><path class="ke"/><text class="tou" x="25" y="248"></text><text class="tou" x="335" y="248"></text><g class="ba" role="slider" tabindex="0" aria-valuemin="0" aria-valuemax="100"><g class="dou"><circle r="21"/><text></text></g></g></g></svg>';
    if (!moved) $('svg').classList.add('hint');
    function touch() { moved = true; $('svg').classList.remove('hint'); }
    function mv(q) { s[2] = Math.max(0, Math.min(1, (q.x - L) / (R - L))); draw(); }
    api.drag($('.gan'), { start: function (q) { touch(); $('.gan').classList.add('na'); mv(q); }, move: mv, end: function () { $('.gan').classList.remove('na'); } });
    $('.ba').addEventListener('keydown', function (e) { var d = { ArrowLeft: -.08, ArrowRight: .08 }[e.key]; if (d) { e.preventDefault(); touch(); s[2] = Math.max(0, Math.min(1, s[2] + d)); draw(); } });
    $$('.xuan').forEach(function (g) {
      var f = function () { touch(); s[1] = g.getAttribute('data-w'); s[2] = s[0] ? .12 : .5; draw(); };
      g.addEventListener('click', f); g.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); f(); } });
    });
    var last = '';
    function draw() {
      var t = T[s[0]], w = s[1], x = t.x(w), d = duan(s[0], s[2]), r = t.c[w][d], px = L + s[2] * (R - L);
      if (built !== s[0]) { built = s[0]; last = ''; $('.t-tabs').innerHTML = api.tabs(T.map(function (x) { return x.t; }), s[0], 'data-t'); $('.ke').setAttribute('d', t.duan.map(function (k) { return 'M' + (L + k * (R - L)) + ' 241V253'; }).join('')); $$('.tou').forEach(function (e, i) { e.textContent = t.tou[i]; }); }
      $('.jing').innerHTML = JING[s[0]][w](s[2], d);
      $('.ba').setAttribute('transform', 'translate(' + px.toFixed(1) + ' 247)'); $('.ba').setAttribute('class', 'ba wx-' + x); $('.ba').setAttribute('aria-valuenow', Math.round(s[2] * 100)); $('.ba').setAttribute('aria-label', x + '的多少'); $('.ba text').textContent = x;
      var key = s[0] + w + d;
      if (key === last) return;
      last = key;
      $('.gt-wen').textContent = t.wen(w, x);
      $$('.xuan').forEach(function (g) { var on = g.getAttribute('data-w') === w; g.classList.toggle('on', on); g.setAttribute('aria-pressed', on); });
      $('.gt-jie').innerHTML = '<b class="' + (r[1] > 0 ? 'good' : r[1] < 0 ? 'bad' : '') + '">' + r[0] + '</b><p>' + r[2] + '</p>';
      api.light([s[0] === 0 ? 's' + w : s[0] === 1 ? (d ? 'w' : 'r') + w : 'k' + w]);
    }
    el.addEventListener('click', function (ev) { var t = ev.target.closest('[data-t]'); if (t) { var i = +t.dataset.t; s = [i, s[1], i ? .12 : .5]; draw(); $('[data-t="' + i + '"]').focus({ preventScroll: true }); } });
    draw();
    return { go: function (v) { touch(); s = v.slice(); draw(); } };
  }
  function test(ok) {
    WU.split('').forEach(function (w) {
      var q = ju['s' + w].q; ok(q[0] === w && q[2] === T[0].x(w) && G.SHENG[q[2]] === w, '生 ' + w);
      ok(ju['w' + w].q[3] === G.KE_MU[w] && ju['r' + w].q[3] === G.KE_MU[w], '克 ' + w);
      ok(ju['k' + w].q[3] === T[2].x(w), '反 ' + w);
      T.forEach(function (t, i) { ok(t.c[w].length === t.duan.length + 1, i + w); [0, .2, .5, .8, 1].forEach(function (v) { ok(!/NaN|undefined/.test(JING[i][w](v, duan(i, v))), '图 ' + i + w + v); }); });
    });
    Object.keys(ju).forEach(function (k) { var g = ju[k].go, d = duan(g[0], g[2]); ok(k[0] === 'r' ? d === 0 : d === T[g[0]].duan.length, k); });
  }
  G.def('093', { zhi: '生它太多会害它，克得合适反而成全它。', ju: ju, init: init, test: test });
})();
