/* 097 气象篇 · 一棵树，两个季节
   整篇只证一件事：同一个字，冬天是救，夏天是害。画面建一次，之后只换 class，靠过渡自己走。
   s = { tab, k }：tab 0 k∈''|deng|yu；1 k∈0..3（立冬 大雪 冬至后 小寒）；2 k∈''|shui；3 k∈''|deng
   八字全是虚拟。 */
(function () {
  'use strict';
  var G = window.GJT, GAN = G.GAN, ZHI = G.ZHI;

  var ju = {
    gang: { at: '097-006', q: '是必先观气象规模，乃富贵贫穷之纲领。次论用神出处', go: [0, ''] },
    jie:  { at: '097-018', q: '火得用，则虽坚冰寒冻，亦可解矣', go: [0, 'deng'] },
    jia:  { at: '097-152', q: '假如甲日夏生，遭火焚化，得壬癸亥子相我为救', go: [0, 'yu'] },
    jin:  { at: '097-152', q: '但水先受火土耗克，不能为我之福，必欲求金，转生水旺', go: [0, 'yu'] },
    han:  { at: '097-048', q: '四柱纯阴，生于十月，空绝五阳之根，日干又见衰弱', go: [1, 0] },
    dax:  { at: '097-020', q: '大雪时过寒更增，六阳深处水凝冰', go: [1, 1] },
    ru:   { at: '097-018', q: '乙日坐亥卯未之神生于至后，见丙丁，无壬癸透克者', go: [1, 2] },
    dong: { at: '097-021', q: '一阳动处冬炎热', go: [1, 2] },
    er:   { at: '097-022', q: '冬至一阳生，十二月为二阳', go: [1, 3] },
    zao:  { at: '097-053', q: '四柱纯火，生于夏至之前，其性炎烈', go: [2, ''] },
    guo:  { at: '097-027', q: '阳极阴生夏用丙丁，则太过得壬水，济之为贵', go: [2, ''] },
    ji:   { at: '097-055', q: '夏火炎炎势不衰，一逢水激便为灾', go: [2, 'shui'] },
    cheng: { at: '097-026', q: '相逢壬癸能成用，季月休言水受伤', go: [2, 'shui'] },
    leng: { at: '097-063', q: '金水无成寒到底，清凉难免岁时忧', go: [3, ''] },
    geng: { at: '097-065', q: '如庚金生于亥子丑之地，子多母苦之状为太过', go: [3, ''] },
    nan:  { at: '097-064', q: '东南赖有资身策，犹恐伤妻抱子愁', go: [3, 'deng'] }
  };

  /* 柱：数组里 '' 是空着等人放的那一柱，名在 kong */
  var TONG = '<span class="gt-tong">三伏添火，通用</span>';
  var T = [
    { t: '一字两用', w: '给它一盏灯，还是一场雨？拖进空着的时柱。', kong: '时', tool: ['deng', 'yu'], zi: { deng: '丁卯', yu: '癸酉' },
      zhu: [['辛酉', '庚子', '甲寅', ''], ['辛酉', '乙未', '甲寅', '']],
      r: {
        '':   { zi: ['冻', '焦'], b: '两边都苦', p: '同一个甲木，只差一个月令。该给它什么，先看它冷还是热。', j: ['gang'] },
        deng: { zi: ['救', '害'], ok: [1, 0], b: '丁火：冬天救，夏天害', g: TONG, p: '冬至后阳气已动，见火就解冻。三伏的木本来怕焚，再添一把火，叶子全焦。', j: ['jie'] },
        yu:   { zi: ['害', '救'], ok: [0, 1], b: '癸水：夏天救，冬天害', p: '木被火焚，得水才活；夏天水弱，还要靠酉金生它。冬天要解冻，偏怕壬癸透出来。', j: ['jia', 'jin'] } } },
    { t: '早一步晚一步', w: '灯一直点着。拖动日子，看哪一天冰才肯化。',
      zhou: ['立冬', '大雪', '冬至后', '小寒'], yang: [0, 0, 1, 2], yn: ['六阴', '六阴', '一阳', '二阳'],
      zhu: [['辛酉', '己亥', '乙未', '丁亥'], ['辛酉', '庚子', '乙未', '丁亥'], ['辛酉', '庚子', '乙未', '丁亥'], ['辛酉', '辛丑', '乙未', '丁亥']],
      r: [
        { zi: ['无用'], ok: [0], b: '底下没有阳气', p: '生在十月，四柱全阴，灯点着也接不上。书里还要日干衰弱，才算全合这一象。', j: ['han'] },
        { zi: ['无用'], ok: [0], b: '灯来早了', p: '丁火已经透出，可是一阳未动，冰照样冻着。再往后拖一步。', j: ['dax'] },
        { zi: ['解冻'], ok: [1], b: '一阳动，冰就化', p: '四柱和大雪时一字不差，只过了一个冬至，同一盏灯就有了用。', j: ['ru', 'dong'] },
        { zi: ['解冻'], ok: [1], b: '二阳，灯更得力', p: '十二月阳气又长一层。火能不能用，先看底下有没有阳气接它。', j: ['er'] }] },
    { t: '夏天的火', w: '两炉火都太旺。把这瓢水浇下去。', kong: '时', tool: ['shui'], zi: { shui: '壬辰' }, yin: [0, 2],
      zhu: [['丙午', '甲午', '丙午', '甲午', ''], ['丙午', '乙未', '丙午', '']],
      r: {
        '':   { zi: ['燥', '燥'], b: '都是火太过', p: '看着一样旺。差别在地下：夏至前全是阳，到六月，阴气已经生出来了。', j: ['zao', 'guo'] },
        shui: { zi: ['激', '济'], ok: [0, 1], b: '同一瓢水，早是激，晚是济', p: '夏至前火势正往上冲，岁运来水，反把它激怒。六月阴气已生，壬水来了正好相济，只怕戊己透出来克水。', j: ['ji', 'cheng'] } } },
    { t: '冬天的金', w: '剑冻在冰水里。给它一盏灯，看能暖到几分。', kong: '运', tool: ['deng'], zi: { deng: '丙午' }, ming: '丙火',
      zhu: [['辛亥', '庚子', '庚申', '庚辰', '']],
      r: {
        '':   { zi: ['寒'], ok: [0], b: '寒到底', p: '金本来就凉，生在冬月，气又都泄给水，叫子多母苦。四柱里没有火，只能等运。', j: ['leng', 'geng'] },
        deng: { zi: ['半暖'], b: '能安身，忧还在', p: '运走东南，木火来暖，身子安得住，书里仍说有忧。树遇暖能发芽，金寒过了头，只暖得一半。', j: ['nan'] } } }
  ];

  /* ---------- 画 ---------- viewBox 360×270：景 0–182，四柱 200，手边的东西 246 */
  function P(c, d) { return '<path class="' + c + '" d="' + d + '"/>'; }
  var ZHI0 = [   // 枝：d，粗
    ['M0 2C-3 -18 4 -36 0 -56', 7], ['M0 -54C-3 -74 6 -84 4 -104', 4], ['M0 -44C-12 -58 -26 -62 -40 -78', 3.6], ['M1 -52C14 -64 26 -68 42 -76', 3.6],
    ['M-22 -62C-26 -74 -24 -84 -30 -94', 2.2], ['M20 -65C24 -78 22 -88 28 -98', 2.2], ['M-34 -71C-44 -73 -48 -68 -58 -70', 2.2], ['M34 -72C44 -71 50 -66 60 -68', 2.2],
    ['M3 -86C-4 -94 -8 -98 -12 -110', 1.8], ['M4 -92C10 -100 12 -104 14 -114', 1.8]];
  var YE = [[-58, -70, 190], [-50, -70, 120], [-48, -71, 235], [-40, -78, 215], [-40, -77, 290], [-34, -71, 130], [-30, -94, 250], [-29, -90, 190], [-26, -80, 335], [-24, -72, 200], [-12, -110, 240], [-10, -104, 185], [-5, -96, 320], [4, -104, 275],
    [14, -114, 300], [12, -106, 350], [8, -98, 215], [28, -98, 285], [27, -92, 350], [23, -82, 190], [22, -74, 330], [42, -76, 300], [38, -74, 245], [60, -68, 350], [52, -67, 60], [46, -70, 290], [30, -69, 70], [-14, -60, 120], [1, -72, 340], [0, -66, 195]];
  function tree(x, y, k) {
    var b = ZHI0.map(function (z) { return '<path d="' + z[0] + '" stroke-width="' + z[1] + '"/>'; }).join('');
    var c = ZHI0.map(function (z) { return '<path d="' + z[0] + '" stroke-width="' + (z[1] + 4) + '"/>'; }).join('');
    return '<g transform="translate(' + x + ' ' + y + ') scale(' + k + ')"><g class="qx-shuang">' + c + '</g><g class="qx-gan">' + b + '</g>' +
      '<g class="qx-bing">' + [[-52, -69, 11], [-38, -74, 15], [-25, -63, 10], [-12, -55, 14], [14, -60, 13], [26, -67, 10], [36, -71, 16], [55, -66, 11]].map(function (i) { return '<path d="M' + (i[0] - 2.4) + ' ' + i[1] + 'h4.8l-2.4 ' + i[2] + 'z"/>'; }).join('') + '</g>' +
      YE.map(function (l, i) { return '<g transform="translate(' + l[0] + ' ' + l[1] + ') rotate(' + l[2] + ')"><path class="qx-ye n' + i % 3 + '" d="M0 0Q6 -6.5 15 0Q6 6.5 0 0Z"/></g>'; }).join('') + '</g>';
  }
  /* 灯：挂绳、灯笼骨、一点火；原点在灯心 */
  var DENG = '<circle class="qx-guang" r="34"/><path class="qx-xian" d="M0 -13V-20M-5 -13H5M-5 13H5M-5 -13C-14 -7 -14 7 -5 13M5 -13C14 -7 14 7 5 13"/><path class="qx-xin" d="M0 -8C5 -2 5 3 3 6C1 9 -1 9 -3 6C-5 3 -3 -1 0 -8Z"/>';
  var YUN = '<path class="qx-yun" d="M-14 2C-21 2 -21 -8 -13 -8C-12 -16 0 -18 3 -11C10 -15 17 -9 14 -4C20 -3 19 2 14 2Z"/>';
  var PIAO = '<path class="qx-piao" d="M-16 -4H8C8 7 2 11 -4 11C-10 11 -16 7 -16 -4ZM8 -3L22 -11"/><path class="qx-shui" d="M-14 -1H6C5 6 1 9 -4 9C-9 9 -13 6 -14 -1Z"/>';
  function dots(c, n, x, w, y, h) { var o = ''; for (var i = 0; i < n; i++) o += '<' + (c === 'qx-xue' ? 'circle r="1.5"' : 'path d="M0 0l-2 8"') + ' style="--x:' + (x + (i * 61 % 100) / 100 * w).toFixed(0) + 'px;--y:' + (y + (i * 37 % 100) / 100 * h).toFixed(0) + 'px;animation-delay:-' + (i * 0.37 % 3).toFixed(2) + 's"/>'; return '<g class="' + c + '">' + o + '</g>'; }
  function strata(x, y, w, n, yin) {   // 地下六层：自下而上，n 层已换
    var o = '';
    for (var i = 0; i < 6; i++) { var yy = y - i * 5.4, on = i < n; o += '<g class="qx-ceng' + (on ? ' on' : '') + '">' + P('a', 'M' + (x - w) + ' ' + yy + 'H' + (x + w)) + P('b', 'M' + (x - w) + ' ' + yy + 'H' + (x - 6) + 'M' + (x + 6) + ' ' + yy + 'H' + (x + w)) + '</g>'; }
    return '<g class="qx-di6 ' + (yin ? 'yin' : 'yang') + '">' + o + '</g>';
  }
  function jing(i, x, w, c, ming, body) {
    return '<g class="qx-jing ' + c + '" data-i="' + i + '" transform="translate(' + x + ' 0)"><clipPath id="qx-c' + i + '"><rect width="' + w + '" height="182" rx="8"/></clipPath><g clip-path="url(#qx-c' + i + ')"><rect class="qx-tian" width="' + w + '" height="182"/>' + body + '</g>' +
      '<text class="qx-ming" x="12" y="18">' + ming + '</text><text class="qx-zi" x="' + (w - 12) + '" y="24"></text></g>';
  }
  function dong(cx, gy, k, w) {
    return dots('qx-xue', 22, 0, w, 0, gy) + P('qx-tu', 'M0 ' + gy + 'H' + w + 'V182H0Z') + P('qx-xuedi', 'M0 ' + (gy + 1) + 'C' + w * .2 + ' ' + (gy - 9) + ' ' + w * .36 + ' ' + (gy - 3) + ' ' + w / 2 + ' ' + (gy - 6) + 'S' + w * .84 + ' ' + (gy - 9) + ' ' + w + ' ' + (gy - 2) + 'V' + (gy + 5) + 'H0Z') +
      '<g transform="translate(' + cx + ' ' + (gy + 8) + ')"><ellipse class="qx-chi" rx="56" ry="7"/>' + P('qx-lie', 'M-40 -1L-22 2L-12 -2M14 3L26 -1L42 1M-4 4L6 0') + P('qx-bo', 'M-36 0q6 -3 12 0t12 0M12 2q6 -3 12 0t12 0') + '</g>' + tree(cx, gy, k);
  }
  function xia(cx, gy, w) {
    return '<g class="qx-ri"><circle r="30" cx="46" cy="52"/><circle class="in" r="17" cx="46" cy="52"/></g>' + P('qx-tu', 'M0 ' + gy + 'H' + w + 'V182H0Z') + P('qx-gui', 'M18 ' + gy + 'l7 10l-5 8l8 9M58 ' + gy + 'l-5 8l9 9l-3 12M126 ' + gy + 'l-7 11l8 6l-4 12M156 ' + gy + 'l5 9l-8 7M25 ' + (gy + 10) + 'l13 4M119 ' + (gy + 11) + 'l-15 5') +
      '<g transform="translate(' + cx + ' ' + (gy + 8) + ')"><ellipse class="qx-run" rx="56" ry="7"/>' + P('qx-bo', 'M-36 0q6 -3 12 0t12 0M12 2q6 -3 12 0t12 0') + '</g>' + tree(cx, gy, 1) +
      '<g class="qx-luo">' + [[40, 144, 20], [64, 152, 160], [112, 150, 10], [136, 145, 140], [124, 156, 60]].map(function (l) { return '<path transform="translate(' + l[0] + ' ' + l[1] + ') rotate(' + l[2] + ')" d="M0 0Q5 -5 11 0Q5 3 0 0Z"/>'; }).join('') + '</g>';
  }
  function lai(cx, gy, k) {   // 灯与雨来了之后的样子
    return '<g class="qx-lai-deng" transform="translate(' + (cx + 46 * k) + ' ' + (gy - 51 * k) + ')">' + DENG + '</g><g class="qx-lai-yu"><g transform="translate(' + (cx + 6) + ' 24) scale(1.5 1.1)">' + YUN + '</g>' + dots('qx-yu', 20, cx - 62, 124, 34, 100) + '</g>';
  }
  var YAN = 'M0 0C-22 -4 -20 -24 -8 -36C-9 -27 -3 -25 -2 -31C-1 -42 6 -46 4 -56C16 -42 24 -26 20 -12C18 -4 10 0 0 0Z';
  function lu(i) {
    var gy = 146;
    return P('qx-tu', 'M0 ' + gy + 'H176V182H0Z') + strata(88, 177, 46, T[2].yin[i], 1) +
      P('qx-jia', 'M54 76L44 ' + gy + 'M122 76L132 ' + gy) + '<g class="qx-huo h">' + [[62, .8], [88, 1.06], [114, .8]].map(function (f, n) { return '<g transform="translate(' + f[0] + ' ' + (gy - 3) + ') scale(' + f[1] + ')"><path class="n' + n + '" d="' + YAN + '"/></g>'; }).join('') + '</g>' +
      P('qx-chai', 'M58 ' + (gy - 2) + 'L118 ' + (gy - 9) + 'M58 ' + (gy - 9) + 'L118 ' + (gy - 2)) +
      '<g class="qx-qi">' + P('', 'M74 58c-6 -8 6 -12 0 -22M88 56c-6 -8 6 -14 0 -26M102 58c-6 -8 6 -12 0 -22') + '</g>' +
      P('qx-guo', 'M50 70H126C124 92 108 101 88 101C68 101 52 92 50 70Z') + P('qx-tang', 'M54 76H122C118 91 104 97 88 97C72 97 58 91 54 76Z') + P('qx-po', 'M100 70l-7 9l8 6l-6 15') +
      '<g class="qx-huo q">' + [[64, .9], [90, 1.15], [114, .85]].map(function (f, n) { return '<g transform="translate(' + f[0] + ' 74) scale(' + f[1] + ')"><path class="n' + n + '" d="' + YAN + '"/></g>'; }).join('') + '</g>' +
      '<g class="qx-jian">' + P('', 'M40 52l-9 -8M34 70l-12 -1M46 36l-6 -11M136 52l9 -8M142 70l12 -1M130 36l6 -11') + '</g>';
  }
  function jian() {
    var gy = 138, j = 'M-6 -74V4L0 14L6 4V-74Z', h = 'M-20 -76H20M0 -78V-98M-20 -76l-3 5M20 -76l3 5';
    return dots('qx-xue', 30, 0, 360, 0, gy) + P('qx-tu', 'M0 ' + gy + 'H360V182H0Z') + P('qx-hebing', 'M0 ' + (gy - 2) + 'C80 ' + (gy - 8) + ' 120 ' + (gy + 3) + ' 180 ' + (gy - 3) + 'S290 ' + (gy - 8) + ' 360 ' + (gy - 2) + 'V182H0Z') +
      P('qx-lie', 'M20 152l30 6l14 -5l26 8M100 170l28 -6l16 6M150 152l-14 6') + '<g class="r">' + P('qx-lie', 'M212 154l24 6l18 -6l26 6M270 172l28 -7l22 5M330 152l-20 6') + '</g>' +
      '<ellipse class="qx-rong" cx="246" cy="158" rx="76" ry="13"/>' + P('qx-bo', 'M196 156q8 -4 16 0t16 0t16 0M236 164q8 -4 16 0t16 0t16 0') +
      '<g transform="translate(180 ' + gy + ')"><clipPath id="qx-zuo"><rect x="-40" y="-120" width="40" height="150"/></clipPath><clipPath id="qx-you"><rect x="0" y="-120" width="40" height="150"/></clipPath>' +
      P('qx-ren', j) + P('qx-bing1', h) + P('qx-ji', 'M0 -70V4') + '<circle class="qx-bing1" cy="-103" r="4.5"/>' +
      ['zuo', 'you'].map(function (c) { return '<g class="qx-shuangj ' + c + '" clip-path="url(#qx-' + c + ')"><path d="' + j + 'M-20 -76H20M0 -78V-98" /><path class="z" d="M-18 -74h5l-2.5 15zM-11 -74h4l-2 22zM8 -74h4l-2 17zM14 -74h5l-2.5 21z"/></g>'; }).join('') + '</g>' +
      '<g class="qx-lai-deng" transform="translate(236 122)">' + DENG + '</g>';
  }

  function tu(n) {
    var t = T[n], h = '';
    if (n === 0) h = jing(0, 0, 176, 'dong', '冬至后', dong(88, 148, 1, 176) + lai(88, 148, 1)) + jing(1, 184, 176, 'xia', '三伏', xia(88, 148, 176) + lai(88, 148, 1));
    if (n === 1) h = jing(0, 0, 360, 'dong deng', '', dong(180, 124, .96, 360) + strata(180, 176, 62, 0) + '<text class="qx-yn" x="256" y="163"></text>' + lai(180, 124, .96));
    if (n === 2) h = jing(0, 0, 176, 'lu', '夏至前', lu(0)) + jing(1, 184, 176, 'lu', '六月', lu(1));
    if (n === 3) h = jing(0, 0, 360, 'jin', '冬月', jian());
    // 四柱一行
    t.zhu.forEach(function (z, i) {
      if (n === 1 && i) return;
      var two = n === 0 || n === 2, w = z.length === 5 && two ? 35 : 44, W = two ? 176 : 360, x0 = (two ? i * 184 : 0) + (W - w * z.length) / 2 + w / 2;
      z.forEach(function (c, k) {
        var x = x0 + k * w, kong = !c, nm = n === 2 && i === 0 ? '运' : t.kong;
        h += '<g class="qx-zhu' + (w < 40 ? ' zhai' : '') + (k === 1 ? ' yue' : k === 2 ? ' ri wx-' + G.GWX[c[0]] : '') + (kong ? ' kong' : '') + '" data-z="' + i + k + '">' + (kong ? '<rect x="' + (x - (w < 40 ? 16 : 19)) + '" y="187" width="' + (w < 40 ? 32 : 38) + '" height="26" rx="5"/><text class="ming" x="' + x + '" y="200.5">' + nm + '</text>' : '') + '<text class="v" x="' + x + '" y="200.5">' + c + '</text></g>';
      });
    });
    if (t.tool) t.tool.forEach(function (k, i) {
      var x = t.tool.length === 2 ? 108 + i * 124 : 168, nm = t.ming || { deng: '丁火', yu: '癸水', shui: '壬水' }[k];
      h += '<g class="qx-tool wx-' + (k === 'deng' ? '火' : '水') + '" data-k="' + k + '" role="button" tabindex="0" aria-label="' + nm + '"><rect class="qx-hit" x="' + (x - 30) + '" y="218" width="96" height="52"/><g class="qx-tuo"><g class="qx-dou"><g transform="translate(' + x + ' ' + (k === 'yu' ? 245 : 246) + ')">' +
        (k === 'deng' ? DENG : k === 'yu' ? YUN + P('qx-dian', 'M-9 7l-2 7M0 7l-2 7M9 7l-2 7') : PIAO) + '</g></g></g><text x="' + (x + 42) + '" y="246">' + nm + '</text></g>';
    });
    else h += '<g class="qx-zhou" role="slider" tabindex="0" aria-label="生日节令" aria-valuemin="1" aria-valuemax="4"><rect class="qx-hit" x="0" y="214" width="360" height="56"/>' + P('leng', 'M45 232H180') + P('nuan', 'M180 232H315') +
      t.zhou.map(function (c, i) { return '<circle class="ke" cx="' + (45 + i * 90) + '" cy="232" r="3.5"/><text data-n="' + i + '" x="' + (45 + i * 90) + '" y="256">' + c + '</text>'; }).join('') + '<g class="qx-ba"><g class="qx-dou"><circle r="10" cy="232"/></g></g></g>';
    return h;
  }

  function init(el, api) {
    var s = { tab: 0, k: '' }, built = -1, dongguo = false;
    el.innerHTML = '<div class="qx-tabs"></div><p class="gt-wen"></p><div class="gt-stage"><svg viewBox="0 0 360 270" role="group" aria-label="寒暖对照"></svg></div><div class="gt-jie" aria-live="polite"></div>';
    var $ = function (q) { return el.querySelector(q); }, $$ = function (q) { return [].slice.call(el.querySelectorAll(q)); }, svg = $('svg');

    function build() {
      svg.innerHTML = tu(s.tab); built = s.tab;
      $('.qx-tabs').innerHTML = api.tabs(T.map(function (t) { return t.t; }), s.tab, 'data-j');
      $('.gt-wen').textContent = T[s.tab].w;
      svg.classList.toggle('hint', !dongguo);
      $$('.qx-tool').forEach(function (g) {
        var k = g.getAttribute('data-k'), tuo = g.querySelector('.qx-tuo'), p0, far;
        api.drag(g, {
          start: function (p) { p0 = p; far = 0; dongguo = true; svg.classList.remove('hint'); g.classList.add('tuo'); },
          move: function (p) { var x = p.x - p0.x, y = p.y - p0.y; far = Math.max(far, Math.abs(x) + Math.abs(y)); if (far > 6) { svg.classList.add('deng-fang'); tuo.setAttribute('transform', 'translate(' + x.toFixed(1) + ' ' + y.toFixed(1) + ')'); } },
          end: function (p, e) {
            g.classList.remove('tuo'); svg.classList.remove('deng-fang'); tuo.removeAttribute('transform');
            if (e.type === 'pointercancel') return;
            if (far <= 6) set(s.k === k ? '' : k); else if (p.y < 218) set(k);
          }
        });
      });
      var z = $('.qx-zhou');
      if (z) {
        var mv = function (p) { dongguo = true; svg.classList.remove('hint'); set(Math.max(0, Math.min(3, Math.round((p.x - 45) / 90)))); };
        api.drag(z, { start: mv, move: mv });
      }
    }
    function set(k) { if (s.k !== k) { s.k = k; draw(); } }
    function draw() {
      if (built !== s.tab) { build(); svg.getBoundingClientRect(); }
      var t = T[s.tab], r = t.r[s.k];
      $$('.qx-jing').forEach(function (g, i) {
        ['deng', 'yu', 'shui'].forEach(function (c) { g.classList.toggle(c, s.tab === 1 ? c === 'deng' : s.k === c); });
        if (s.tab === 1) { g.classList.toggle('wei', s.k < 2); g.classList.toggle('er', s.k === 3); }
        if (s.tab === 2) g.classList.toggle('chou', !i);   // 左：被激
        var z = g.querySelector('.qx-zi'); z.textContent = r.zi[i];
        z.setAttribute('class', 'qx-zi' + (r.ok ? r.ok[i] ? ' hao' : ' huai' : ''));
      });
      if (s.tab === 1) {
        t.zhu[s.k].forEach(function (c, k) { $('[data-z="0' + k + '"] .v').textContent = c; });
        $('.qx-ming').textContent = t.zhou[s.k]; $('.qx-yn').textContent = t.yn[s.k];
        $$('.qx-ceng').forEach(function (c, i) { c.classList.toggle('on', i < t.yang[s.k]); });
        $('.qx-ba').style.transform = 'translateX(' + (45 + s.k * 90) + 'px)';
        $$('.qx-zhou [data-n]').forEach(function (e, i) { e.classList.toggle('on', i === s.k); });
        var z = $('.qx-zhou'); z.setAttribute('aria-valuenow', s.k + 1); z.setAttribute('aria-valuetext', t.zhou[s.k]);
      } else {
        $$('.kong').forEach(function (g) { g.classList.toggle('man', !!s.k); if (s.k) { g.querySelector('.v').textContent = t.zi[s.k]; g.classList.remove('wx-火', 'wx-水'); g.classList.add(s.k === 'deng' ? 'wx-火' : 'wx-水'); } });
        $$('.qx-tool').forEach(function (g) { var on = g.getAttribute('data-k') === s.k; g.classList.toggle('yong', on); g.setAttribute('aria-pressed', on); });
      }
      var ok = r.ok, c = ok && ok.length === 1 ? ok[0] ? 'good' : 'bad' : '';
      $('.gt-jie').innerHTML = '<b class="' + c + '">' + r.b + '</b>' + (r.g || '') + '<p>' + r.p + '<span class="gt-tong">八字虚拟</span></p>';
      api.light(r.j);
    }
    el.addEventListener('click', function (ev) {
      var t = ev.target.closest('[data-j]');
      if (!t) return;
      var n = +t.getAttribute('data-j');
      go([n, n === 1 ? 1 : '']);
      $('[data-j="' + n + '"]').focus({ preventScroll: true });
    });
    svg.addEventListener('keydown', function (ev) {
      var t = ev.target.closest('.qx-tool');
      if (t && (ev.key === 'Enter' || ev.key === ' ')) { ev.preventDefault(); var k = t.getAttribute('data-k'); set(s.k === k ? '' : k); }
      if (ev.target.closest('.qx-zhou') && /^Arrow(Left|Right)$/.test(ev.key)) { ev.preventDefault(); set(Math.max(0, Math.min(3, s.k + (ev.key === 'ArrowLeft' ? -1 : 1)))); }
    });
    function go(v) { s.tab = v[0]; s.k = v[1]; draw(); }
    draw();
    return { go: go };
  }

  function test(ok) {
    function yue(n, z) { return GAN[(GAN.indexOf(n[0]) % 5 * 2 + 2 + (ZHI.indexOf(z) + 10) % 12) % 10] + z; }   // 五虎遁
    function shi(r, z) { return GAN[(GAN.indexOf(r[0]) % 5 * 2 + ZHI.indexOf(z)) % 10] + z; }                     // 五鼠遁
    ok(yue('甲子', '寅') === '丙寅' && yue('戊子', '寅') === '甲寅' && shi('甲子', '子') === '甲子' && shi('癸丑', '子') === '壬子', '遁法');
    var YUE = ['子未', '亥子子丑', '午未', '子'];
    T.forEach(function (t, n) {
      t.zhu.forEach(function (z, i) {
        z.filter(Boolean).forEach(function (c) { ok(GAN.indexOf(c[0]) % 2 === ZHI.indexOf(c[1]) % 2, c + ' 不成干支'); });
        ok(z[1][1] === YUE[n][i] && yue(z[0], z[1][1]) === z[1], t.t + z[1] + ' 月柱');
        if (z[3]) ok(shi(z[2], z[3][1]) === z[3], t.t + z[3] + ' 时柱');
        if (!z[3]) Object.keys(t.zi).forEach(function (k) { ok(shi(z[2], t.zi[k][1]) === t.zi[k], t.zi[k] + ' 时柱'); });
      });
      Object.keys(t.r).forEach(function (k) {
        var r = t.r[k];
        ok(r.j.length < 3 && r.j.every(function (x) { return ju[x]; }), t.t + k + ' 无句');
        ok(r.zi.length === (n === 1 ? 1 : t.zhu.length) && (!r.ok || r.ok.length === r.zi.length), t.t + k + ' 结果字数');
      });
    });
    var gan = function (z) { return z.map(function (c) { return c[0] || ''; }).join(''); }, a = T[0].zhu, b = T[1].zhu, c = T[2].zhu, d = T[3].zhu[0];
    ok([0, 2, 3].every(function (k) { return a[0][k] === a[1][k]; }) && a[0][1] !== a[1][1], '两边只许差月柱');
    ok(a[0][2][0] === '甲' && !/[丙丁壬癸]/.test(gan(a[0]) + gan(a[1])), '甲日，原局天干不先见水火');
    ok(G.ZWX[T[0].zi.yu[1]] === '金', '癸水要有金生');
    ok(b[0].every(function (x) { return GAN.indexOf(x[0]) % 2; }), '十月四柱纯阴');
    ok(b[1].join() === b[2].join(), '冬至前后八字应同');
    ok(b[2][2][0] === '乙' && '亥卯未'.indexOf(b[2][2][1]) >= 0 && /[丙丁]/.test(gan(b[2])) && !/[壬癸]/.test(gan(b[2])), '一阳解冻条件');
    ok('寅午戌'.indexOf(c[1][2][1]) >= 0 && !/[戊己]/.test(gan(c[1]) + T[2].zi.shui[0]), '三伏生寒条件');
    ok(d[2][0] === '庚' && !/[丙丁]/.test(gan(d)) && !/[巳午]/.test(d.join('')), '金寒局不见火');
    Object.keys(ju).forEach(function (k) { var g = ju[k].go, r = T[g[0]].r[g[1]]; ok(r && r.j.indexOf(k) >= 0, k + ' 去了不亮'); });
  }
  G.def('097', { zhi: '同一个字，冬天是救，夏天是害。先看寒暖，再谈用神。', ju: ju, init: init, test: test });
})();
