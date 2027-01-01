/* 095 论实法／论情性 · 一座牌坊，匾只挂在月柱上。别的柱子怎么换，匾都不动；月柱一换，匾就换。
   s = [0, 月支, 年日时换成水的几处 'nrs'] | [1, 日 1–30] | [2, 逢谁] | [3, 五行, -1 不及|0 得中|1 太过] */
(function () {
  'use strict';
  var G = window.GJT;
  /* 庚日：月支 → 取用的藏干、格 */
  var GE = { 午: ['丁', '正官格'], 子: ['癸', '伤官格'], 卯: ['乙', '财格'], 巳: ['丙', '七煞格'], 亥: ['壬', '食神格'], 丑: ['己', '印格'] };
  var YUAN = { n: '寅', r: '戌', s: '寅' };
  var KAN = {
    官: ['财', '财来生官，官才有源头。先找四柱里有没有财。', 'kg'], 财: ['煞', '财会去养煞。要是见了煞，就先顾煞，别再走财旺的运。', 'kc'],
    煞: ['印', '印能把煞化掉，转过来生身。有印就不怕煞。', 'ks'], 印: ['官', '官能生印。有官煞在，又走官煞的运，也算贵格。', 'ky'], 伤官: ['财', '伤官生财，力气有了去处，就不专去伤官。', 'kh']
  };
  var XING = {
    木: ['仁', ['少了仁心', '木太弱，心里容易生妒。'], ['慈祥恺悌', '木得中，怜孤念寡，肯帮人。'], ['执拗性偏', '木太多反倒折断，人也偏执。'], 'mu', 'mu2'],
    火: ['礼', ['有始无终', '火太弱，尖巧好妒，做事没有长劲。'], ['恭敬威仪', '火得中，懂辞让，质重淳朴。'], ['聪明性燥', '火太多，聪明，可是性子急躁。'], 'huo', 'huo2'],
    土: ['信', ['面带忧色', '土太薄，神色总像有心事。'], ['言行相顾', '土得中，敦厚至诚，说到做到。'], ['固执愚朴', '土太厚，人就板住了，转不过弯。'], 'tu', 'tu2'],
    金: ['义', ['想得多，决断少', '金太弱，悭吝，做事容易受挫。'], ['刚毅能决', '金得中，仗义疏财，知廉耻。'], ['好斗贪欲', '金太多，锋芒伤人，少了仁心。'], 'jin', 'jin2'],
    水: ['智', ['胆小无谋', '水太少，没有主意，人也瘦小。'], ['志足多谋', '水得中，聪明，有文才，想得远。'], ['诡诈飘荡', '水太多就四处漫开。书里没写太过二字，照上下文归在这一格。'], 'shui', 'shui2']
  };
  var ju = {
    ti:  { at: '095-001', q: '凡命用月令提纲，勿于傍求年日时为格', go: [0, '午', ''] },
    shuo: { at: '095-004', q: '月令用金只用金，用火只用火，八字水多却取水，不来取火，况此差矣', go: [0, '午', 'nrs'] },
    zi:  { at: '095-003', q: '取月令支中所藏之物，如子宫单取癸水之类', go: [0, '子', ''] },
    yi:  { at: '095-004', q: '皆以月令为用，不可以年取格', go: [0, '卯', ''] },
    qs:  { at: '095-005', q: '若初旬二三日生，当取丙火；在中旬十八日，当取甲', go: [1, 2] },
    jq:  { at: '099-003', q: '寅中有艮土余气七日半' },
    jz:  { at: '099-003', q: '丙火寄生又七日半，甲木正令，共十五日' },
    kg:  { at: '095-004', q: '月令通官柱中遇财，财生官妙矣', go: [2, '官'] },
    kc:  { at: '095-004', q: '但见煞，则以煞为重，不可又行财旺之乡', go: [2, '财'] },
    ks:  { at: '095-004', q: '逢煞看印，逢印看官。以印用不怕煞', go: [2, '煞'] },
    ky:  { at: '095-004', q: '但有官煞在。运行官煞乡，亦作贵格', go: [2, '印'] },
    kh:  { at: '095-002', q: '逢伤官看财', go: [2, '伤官'] },
    mu:  { at: '095-007', q: '恻隐之心，慈祥恺悌，济物利民', go: [3, '木', 0] },
    mu2: { at: '095-007', q: '太过则折，执拗性偏，不及少仁，心生妒意', go: [3, '木', 1] },
    huo: { at: '095-007', q: '辞让之心，恭敬威仪，质重淳朴', go: [3, '火', 0] },
    huo2: { at: '095-007', q: '太过则鞠恭，聪明，性燥，须赤。不及则黄瘦尖巧妒毒，有始无终', go: [3, '火', 1] },
    jin: { at: '095-007', q: '仗义疏财，敢勇豪杰，知廉耻', go: [3, '金', 0] },
    jin2: { at: '095-007', q: '太过则无仁心，好斗贪欲，不及则多三思，少果决悭吝，作事挫志', go: [3, '金', 1] },
    shui: { at: '095-007', q: '志足多谋，机关深远，文学聪明', go: [3, '水', 0] },
    shui2: { at: '095-007', q: '谲诈飘荡，无力倾覆，阴谋好恶。不及则胆小无谋', go: [3, '水', 1] },
    tu:  { at: '095-008', q: '诚实之心，敦厚至诚，言行相顾', go: [3, '土', 0] },
    tu2: { at: '095-008', q: '太过则愚朴，固执如痴。不及则颜色似忧', go: [3, '土', 1] }
  };
  var TI = [
    { t: '取格', w: '先点年、日、时三根柱，全换成水。再点发亮的月柱，看匾什么时候才换字。', qi: [0, '午', ''] },
    { t: '深浅', w: '人生在寅月。把太阳往右拖，看这一天该取土、取火还是取木。', qi: [1, 2] },
    { t: '接着看谁', w: '格取好了，下一眼看哪里。点一个字，看箭头指向谁。', qi: [2, '官'] },
    { t: '性情', w: '把下面的圆钮往两头拖，看东西太少、太多，人变成什么性子。', qi: [3, '木', 0] }
  ];
  function yu(d) { return d <= 7 ? '土' : d <= 15 ? '丙' : '甲'; }              // 继善篇注：七日半、七日半、十五日
  function ben(d) { return d === 2 || d === 3 ? '丙' : d === 18 ? '甲' : ''; }   // 本篇只点了这几天
  function duan(s) {
    if (s[0] === 0) {
      var g = GE[s[1]], n = s[2].length;
      return { c: '', b: s[1] !== '午' ? '换成' + g[1] : n ? '仍是' + g[1] : g[1], p: s[1] !== '午' ? '庚日改生在' + s[1] + '月，取' + s[1] + '里的' + g[0] + '，匾马上换字。' + (n ? '刚才动别的柱子，它可没有理会。' : '') : n === 3 && s[1] === '午' ? '三根柱子全是水，匾上一个字也没动。月令是火，就只取火。' : n ? '换了' + '一两三'[n - 1] + '根柱子，月令还是' + s[1] + '，格也还是它。那些字只管帮它、伤它。'
        : '庚日生在' + s[1] + '月，取' + s[1] + '里的' + g[0] + '。' + g[0] + '对庚来说是' + g[1].replace('格', '') + '，格就定了。', j: [n && s[1] === '午' ? 'shuo' : s[1] === '子' ? 'zi' : s[1] === '午' ? 'ti' : 'yi'] };
    }
    if (s[0] === 1) {
      var a = yu(s[1]), b = ben(s[1]);
      return b && a !== b ? { c: '', b: '两说不合', p: '本篇说初二三就取丙火，继善篇的注说头七天半还是土的余气。两种都照录。', j: ['qs', 'jq'] }
        : { c: '', b: '取' + (a === '土' ? '余气的土' : a + (a === '甲' ? '木' : '火')), p: b ? '到了十八日，两处说法一样，都取甲木。' : '本篇只点了初二三和十八两处，其余日子照继善篇的注来分。', j: b ? ['qs', 'jz'] : [a === '土' ? 'jq' : 'jz'] };
    }
    if (s[0] === 2) { var k = KAN[s[1]]; return { c: '', b: '逢' + s[1] + '，看' + k[0], p: k[1], j: [k[2]] }; }
    var x = XING[s[1]], r = x[s[2] + 2];
    return { c: s[2] ? 'bad' : 'good', b: r[0], p: r[1], j: [x[s[2] ? 5 : 4]] };
  }
  function P(c, d) { return '<path class="' + c + '" d="' + d + '"/>'; }
  function T(x, y, t, c) { return '<text x="' + x + '" y="' + y + '" class="' + (c || '') + '">' + t + '</text>'; }
  var ZX = { n: 62, y: 141, r: 219, s: 298 }, ZN = { n: '年', y: '月', r: '日', s: '时' };
  function fang() {
    return P('di', 'M14 232H346') + P('ding', 'M18 92C40 88 46 80 50 72H310C314 80 320 88 342 92Z') + P('liang', 'M34 92H326V106H34Z') +
      '<path class="sheng" d="M141 106V72"/><g class="bian"><rect x="76" y="16" width="208" height="50" rx="5"/><text x="180" y="42"></text></g>' +
      ['n', 'y', 'r', 's'].map(function (k) { return '<g class="zhu-' + k + ' zhu" data-k="' + k + '" role="button" tabindex="0" aria-label="换' + ZN[k] + '柱" transform="translate(' + ZX[k] + ' 0)"><rect class="hit" x="-38" y="96" width="76" height="166"/><g class="dou"><rect class="shen" x="-19" y="106" width="38" height="126"/><path class="bo" d="M-19 128q5 -6 10 0t10 0t10 0t8 0M-19 210q5 -6 10 0t10 0t10 0t8 0"/><text class="zhi" y="172"></text></g>' + (k === 'r' ? T(0, 136, '庚', 'ri') : '') + T(0, 249, ZN[k], 'ming') + '</g>'; }).join('');
  }
  function DX(d) { return 30 + (d - 1) * 300 / 29; }
  function rili() {
    var e = [1, 7.9, 15.4, 30];
    return P('hu', 'M30 96Q180 0 330 96') + '<path class="xian" d="M0 60V242"/>' +
      [['土', 0], ['火', 1], ['木', 2]].map(function (x) { var a = DX(e[x[1]]), b = DX(e[x[1] + 1]); return '<g class="duan wx-' + x[0] + '" data-d="' + '土丙甲'[x[1]] + '"><rect x="' + (a + 1) + '" y="128" width="' + (b - a - 2) + '" height="46" rx="4"/>' + T((a + b) / 2, 151, ['土', '丙', '甲'][x[1]], 'da') + '</g>'; }).join('') +
      [['火', 2, 3, '丙'], ['木', 18, 18, '甲']].map(function (x) { return '<g class="duan wx-' + x[0] + '" data-b="' + x[3] + '"><rect x="' + (DX(x[1]) - 14) + '" y="200" width="' + (DX(x[2]) - DX(x[1]) + 28) + '" height="40" rx="4"/>' + T((DX(x[1]) + DX(x[2])) / 2, 220, x[3], 'da') + '</g>'; }).join('') +
      T(334, 116, '继善篇的注', 'shuo') + T(334, 220, '本篇只点了两处', 'shuo') +
      '<g class="ri-g"><g class="dou"><circle class="hit" r="30"/><circle class="q" r="21"/><text></text></g></g><rect class="hit tuo" x="0" y="0" width="360" height="250"/>';
  }
  var W5 = { 财: [180, 44], 官: [290, 112], 印: [250, 216], 煞: [110, 216], 伤官: [70, 112] };
  function lu() {
    return G.DEFS + '<g class="jian"></g>' + Object.keys(W5).map(function (k) { return '<g class="wu" data-w="' + k + '" role="button" tabindex="0" aria-label="逢' + k + '" transform="translate(' + W5[k][0] + ' ' + W5[k][1] + ')"><circle class="hit" r="36"/><circle class="q" r="28"/>' + T(0, 0, k, k.length > 1 ? 'xiao' : '') + '</g>'; }).join('');
  }
  /* 五样东西，[不及, 得中, 太过] */
  var HUO = 'M0 0C-30 0 -38 -22 -26 -44C-22 -36 -18 -34 -14 -34C-18 -58 -4 -72 4 -88C6 -68 22 -62 24 -42C27 -45 28 -48 29 -52C42 -28 32 0 0 0Z';
  function tr(d, x, y, k, r) { return '<path d="' + d + '" transform="translate(' + x + ' ' + y + ')scale(' + k + ')' + (r ? 'rotate(' + r + ')' : '') + '"/>'; }
  function lang(y, x0, x1, n) { var d = '', i, x; for (i = 0; i < n; i++) { d += 'M' + x0 + ' ' + (y + i * 15); for (x = x0; x < x1; x += 28) d += 'q7 -11 14 0t14 0'; } return '<path class="xi" d="' + d + '"/>'; }
  var SHU = 'M-7 0C-4 -28 -5 -42 -6 -58C-44 -52 -56 -84 -36 -96C-38 -124 -4 -134 8 -118C32 -130 52 -110 42 -92C60 -78 44 -54 8 -58C5 -42 4 -28 7 0Z', JIAN = 'M0 -128L8 -114V-32H24V-26H4V-6H-4V-26H-24V-32H-8V-114Z';
  var WU = {
    木: [tr('M-2 0C0 -14 -2 -26 0 -36C-16 -36 -20 -46 -20 -52C-8 -52 0 -46 0 -36C0 -44 8 -50 18 -50C18 -40 10 -32 2 -32C2 -20 2 -8 2 0Z', 180, 186, 1), tr(SHU, 180, 186, 1.2), tr('M-12 0L-9 -46L-2 -34L4 -50L12 0Z', 110, 186, 1.2) + tr(SHU, 132, 142, 1.35, 76)],
    火: [tr(HUO, 180, 186, .4), tr(HUO, 180, 186, 1.4), tr(HUO, 74, 186, 1.5) + tr(HUO, 282, 186, 1.5) + tr(HUO, 180, 186, 2.05)],
    土: [tr('M-40 0C-20 -14 20 -14 40 0Z', 180, 186, 1), tr('M-92 0C-50 -76 50 -76 92 0Z', 180, 186, 1), tr('M-170 0V-120C-120 -168 120 -168 170 -120V0Z', 180, 186, 1)],
    金: [tr('M0 -34L7 -24V-16H14V-11H3V0H-3V-11H-14V-16H-7V-24Z', 180, 186, 1), tr(JIAN, 180, 186, 1.25), [-62, -31, 0, 31, 62].map(function (r) { return tr(JIAN, 180 + r * .6, 182, 1.1, r); }).join('')],
    水: [tr('M0 -24C10 -10 14 -4 14 4A14 14 0 0 1 -14 4C-14 -4 -10 -10 0 -24Z', 180, 168, 1), lang(140, 82, 274, 4), '<rect class="man" x="0" y="34" width="360" height="152"/>' + lang(40, -10, 360, 10)]
  };
  function xing(s) {
    return T(46, 40, '', 'de') + '<g class="wutu"></g>' + P('di', 'M14 187H346') +
      P('gui', 'M70 214H290') + [-1, 0, 1].map(function (k) { return '<circle class="dian" cx="' + (180 + k * 110) + '" cy="214" r="4"/>' + T(180 + k * 110, 238, ['不及', '得中', '太过'][k + 1], 'ming m' + (k + 1)); }).join('') +
      '<rect class="hit tuo" x="30" y="10" width="300" height="240"/><g class="niu" role="slider" tabindex="0" aria-label="多少" aria-valuemin="-1" aria-valuemax="1" aria-valuenow="0"><g class="dou"><circle class="q" r="13"/></g></g>' +
      '木火土金水'.split('').map(function (k, i) { return '<g class="huan wx-' + k + '" data-x="' + k + '" role="button" tabindex="0" transform="translate(' + (44 + i * 68) + ' 270)"><rect class="hit" x="-33" y="-18" width="66" height="38"/>' + T(0, 0, k) + '<path d="M-10 14H10"/></g>'; }).join('');
  }
  function init(el, api) {
    var s = TI[0].qi.slice(), built = -1, svg, moved = false;
    el.innerHTML = '<div class="t-tabs"></div><p class="gt-wen"></p><div class="gt-stage"></div><div class="gt-jie" aria-live="polite"></div>';
    function $(q) { return el.querySelector(q); }
    function $$(q, f) { [].forEach.call(el.querySelectorAll(q), f); }
    function touch() { moved = true; svg.classList.remove('hint'); }
    function build() {
      built = s[0];
      $('.t-tabs').innerHTML = api.tabs(TI.map(function (t) { return t.t; }), s[0], 'data-j');
      $('.gt-wen').textContent = TI[s[0]].w;
      $('.gt-stage').innerHTML = '<svg class="t' + s[0] + (moved ? '' : ' hint') + '" viewBox="0 0 360 ' + [264, 250, 264, 290][s[0]] + '" role="group" aria-label="' + TI[s[0]].t + '">' + [fang, rili, lu, xing][s[0]](s) + '</svg>';
      svg = $('svg');
      var on = s[0] === 1 ? function (p) { touch(); var d = Math.max(1, Math.min(30, Math.round((p.x - 30) * 29 / 300) + 1)); if (d !== s[1]) { s[1] = d; draw(); } }
        : function (p) { touch(); var k = p.x < 125 ? -1 : p.x > 235 ? 1 : 0; if (k !== s[2]) { s[2] = k; draw(); } };
      if ($('.tuo')) api.drag($('.tuo'), { start: on, move: on });
      if (s[0] === 3) api.drag($('.niu'), { start: on, move: on });
    }
    function draw() {
      if (built !== s[0]) { build(); svg.getBoundingClientRect(); }
      var R = duan(s);
      if (s[0] === 0) {
        ['n', 'y', 'r', 's'].forEach(function (k) { var z = k === 'y' ? s[1] : s[2].indexOf(k) >= 0 ? '子' : YUAN[k], g = $('.zhu-' + k); g.querySelector('.zhi').textContent = z; g.setAttribute('class', 'zhu-' + k + ' zhu wx-' + api.ZWX[z] + (api.ZWX[z] === '水' ? ' shui' : '')); });
        $('.bian text').textContent = GE[s[1]][1]; $('.bian').setAttribute('class', 'bian wx-' + api.GWX[GE[s[1]][0]]); $('.sheng').setAttribute('class', 'sheng wx-' + api.GWX[GE[s[1]][0]]);
      } else if (s[0] === 1) {
        var x = DX(s[1]), u = (x - 30) / 300;
        $('.ri-g').style.transform = 'translate(' + x + 'px,' + (96 - 192 * u * (1 - u)) + 'px)'; $('.ri-g text').textContent = s[1]; $('.xian').style.transform = 'translateX(' + x + 'px)';
        $$('.duan', function (g) { g.classList.toggle('on', g.getAttribute('data-d') === yu(s[1]) || !!ben(s[1]) && g.getAttribute('data-b') === ben(s[1])); });
      } else if (s[0] === 2) {
        var a = W5[s[1]], k = KAN[s[1]][0], b = W5[k], w = api.arrow(a[0], a[1], b[0], b[1], 32, 37, s[1] === '印' ? -18 : 0);
        $('.jian').innerHTML = '<path d="' + w.d + '" marker-end="url(#gt-dong)"/>';
        $$('.wu', function (g) { var n = g.getAttribute('data-w'); g.classList.toggle('on', n === s[1]); g.classList.toggle('to', n === k); });
      } else {
        $('.wutu').innerHTML = WU[s[1]][s[2] + 1]; $('.wutu').setAttribute('class', 'wutu wx-' + s[1]);
        $('.de').textContent = XING[s[1]][0]; $('.de').setAttribute('class', 'de wx-' + s[1] + (s[2] ? ' an' : ''));
        $('.niu').style.transform = 'translate(' + (180 + s[2] * 110) + 'px,214px)'; $('.niu').setAttribute('aria-valuenow', s[2]);
        $$('.huan', function (g) { g.classList.toggle('on', g.getAttribute('data-x') === s[1]); }); $$('.ming', function (g, i) { g.classList.toggle('on', i === s[2] + 1); });
      }
      $('.gt-jie').innerHTML = '<b class="' + R.c + '">' + R.b + '</b><p>' + R.p + '</p>';
      api.light(R.j);
    }
    function pick(ev) {
      function A(n) { var e = ev.target.closest('[' + n + ']'); return e && e.getAttribute(n); }
      var v;
      if ((v = A('data-j'))) s = TI[+v].qi.slice();
      else if ((v = A('data-k'))) { touch(); if (v === 'y') { var m = Object.keys(GE); s[1] = m[(m.indexOf(s[1]) + 1) % m.length]; } else s[2] = s[2].indexOf(v) >= 0 ? s[2].replace(v, '') : s[2] + v; }
      else if ((v = A('data-w'))) { touch(); s[1] = v; }
      else if ((v = A('data-x'))) { touch(); s[1] = v; s[2] = 0; }
      else return false;
      draw(); return true;
    }
    el.addEventListener('click', pick);
    el.addEventListener('keydown', function (e) {
      if (!e.target.closest('svg')) return;
      if (s[0] === 3 && e.target.closest('.niu') && /^Arrow/.test(e.key)) { s[2] = Math.max(-1, Math.min(1, s[2] + (/Left|Down/.test(e.key) ? -1 : 1))); e.preventDefault(); return draw(); }
      if ((e.key === 'Enter' || e.key === ' ') && pick(e)) e.preventDefault();
    });
    draw();
    return { go: function (v) { moved = true; s = v.slice(); draw(); svg.classList.remove('hint'); } };
  }
  function test(ok) {
    var W = { 正官格: [1, '火'], 七煞格: [0, '火'], 伤官格: [1, '水'], 食神格: [0, '水'], 财格: [1, '木'], 印格: [1, '土'] }, CANG = { 午: '丁', 子: '癸', 卯: '乙', 巳: '丙', 亥: '壬', 丑: '己' };
    Object.keys(GE).forEach(function (z) { var g = GE[z], w = W[g[1]]; ok(CANG[z] === g[0] && G.GWX[g[0]] === w[1] && (Math.abs(G.GAN.indexOf(g[0]) - 6) % 2) === w[0], '庚日' + z + '月 ' + g[1]); });
    for (var d = 1; d < 31; d++) ok(duan([1, d]).j.every(function (k) { return ju[k]; }), '日' + d);
    Object.keys(XING).forEach(function (x) { [-1, 0, 1].forEach(function (k) { ok(duan([3, x, k]).j.every(function (q) { return ju[q]; }) && WU[x][k + 1], x + k); }); });
    Object.keys(KAN).forEach(function (k) { ok(W5[KAN[k][0]], k); });
    Object.keys(ju).forEach(function (k) { if (ju[k].go) ok(duan(ju[k].go).j.indexOf(k) >= 0, k + ' 去处不点亮本句'); });
  }
  G.def('095', { zhi: '取格只认月令，年日时的字再多也拉不走它。', ju: ju, init: init, test: test });
})();
