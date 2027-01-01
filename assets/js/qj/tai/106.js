/* 106 珞琭子消息赋 · 一道潮
   气不看多少，看它往哪头走。船在潮线上走一遍十二宫；再看源与流、烟与焰，起头和收尾怎么相反。 */
(function () {
  'use strict';
  var ju = {
    jin:  { at: '106-001', q: '将来者进，成功者退', go: [0, { 船: '长生' }] },
    jue:  { at: '106-001', q: '其为有也，是从无而立有', go: [0, { 船: '绝' }] },
    yu:   { at: '106-002', q: '年虽逢于冠带，尚有余灾', go: [0, { 船: '冠带' }] },
    fu:   { at: '106-002', q: '运初至于衰乡，犹披甚福', go: [0, { 船: '衰' }] },
    ying: { at: '106-002', q: '祸旬向未言福，可以迎推', go: [0, { 船: '养' }] },
    ni:   { at: '106-002', q: '绕入衰乡论灾，宜其逆课', go: [0, { 船: '病' }] },
    yuan: { at: '106-001', q: '初凶后吉，似源浊而流清', go: [1, { 时: 'tou' }] },
    gen:  { at: '106-001', q: '始吉终凶，类根甘而裔苦', go: [1, { 时: 'wei' }] },
    guan: { at: '106-001', q: '观乎萌兆，察以其元', go: [1, { 时: 'zhong' }] },
    yan:  { at: '106-002', q: '火势将兴，故先烟而后焰', go: [2, { 日: 'yan' }] },
    xian: { at: '106-002', q: '每见凶中有吉，吉乃先凶', go: [2, { 日: 'huo' }] },
    zhao: { at: '106-002', q: '吉中有凶，凶为吉兆', go: [2, { 日: 'jin' }] }
  };
  function P(c, d) { return '<path class="' + c + '" d="' + d + '"/>'; }
  function G(x, y, g, k, c) { return '<g' + (c ? ' class="' + c + '"' : '') + ' transform="translate(' + x + ' ' + y + ')' + (k ? ' scale(' + k + ')' : '') + '">' + g + '</g>'; }
  function X(c, x, y, t) { return '<text class="' + c + '" x="' + x + '" y="' + y + '">' + t + '</text>'; }
  /* 潮线：绝在左底，帝旺在顶，墓在右底 */
  var GONG = ['绝', '胎', '养', '长生', '沐浴', '冠带', '临官', '帝旺', '衰', '病', '死', '墓'];
  function gx(i) { return 30 + i * 27.3; }
  function gy(x) { var i = (x - 30) / 27.3, k = i <= 7 ? i / 7 : 1 - (i - 7) / 4.6; return 182 - 92 * (1 - Math.cos(Math.PI * Math.max(0, Math.min(1, k)))) / 2; }
  var XIAN = '', SEAT = {}, i, x;
  for (x = -10; x <= 370; x += 6) XIAN += (XIAN ? 'L' : 'M') + x + ' ' + gy(x).toFixed(1);
  GONG.forEach(function (g, i) { SEAT[g] = [gx(i), gy(gx(i))]; });
  var CHUAN = P('fan', 'M2 -14V-54C22 -46 28 -28 26 -14Z') + P('wei0', 'M0 -12V-58') + P('chuan', 'M-28 -12H30C26 2 20 6 12 6H-12C-20 6 -25 0 -28 -12Z');
  function rail(a, y) { return function (x) { x = Math.max(a[0], Math.min(a[1], x)); return [x, y(x)]; }; }
  function tian(x) { return 92 - 46 * Math.sin(Math.PI * (x - 30) / 300); }
  var HUO = 'M0 0C-26 0 -34 -20 -26 -40C-20 -54 -14 -56 -14 -72C-2 -64 4 -54 5 -44C10 -48 12 -52 12 -58C26 -44 32 -24 22 -10C17 -2 8 0 0 0Z';
  function qian(x, t, c) { return '<text class="ge zi ' + c + '" x="' + x[0] + '" y="' + x[1] + '">' + t + '</text>'; }
  var T = [
    { t: '涨与退', w: '船停在冠带。沿潮线拖到帝旺，再拖过顶，看气是来还是去。', h: 236, qi: { 船: '冠带' }, ding: 1,
      jing: P('hai', XIAN + 'V240H-10Z') + P('xian', XIAN) + P('bo', 'M20 214q10 -6 20 0t20 0t20 0M150 200q10 -6 20 0t20 0t20 0M262 216q10 -6 20 0t20 0t20 0') + P('ge jt jt1', 'M150 46H196M188 39L196 46L188 53') +
        '<g class="jinl">' + P('jt', 'M40 128C80 124 108 104 130 78M119 80L131 76L131 89') + X('zi', 62, 98, '进') + '</g><g class="tuil">' + P('jt', 'M268 84C282 104 298 124 326 134M314 138L327 135L320 124') + X('zi', 318, 100, '退') + '</g>',
      tok: { 船: { h: [0, 0], r: 42, d: [16, -9], n: '船', g: CHUAN } }, seat: SEAT, rail: rail([30, 330], gy),
      qian: '<g class="qian">' + GONG.map(function (g, i) { return '<text class="gm zi g-' + i + '" x="' + Math.max(30, Math.min(326, gx(i))) + '" y="' + (gy(gx(i)) + 28) + '">' + g + '</text>'; }).join('') + '</g>' },
    { t: '源与根', w: '上面一条河，下面一根藤。拖中间的框，从起头走到收尾。', h: 250, qi: { 时: 'tou' }, ding: 1,
      jing: '<defs><linearGradient id="t106a"><stop offset=".12" stop-color="#7A654C"/><stop offset=".5" stop-color="#5A6A82"/><stop offset=".88" stop-color="#5F9BD8"/></linearGradient></defs>' +
        P('he', 'M0 46C60 26 110 62 180 48S300 30 360 50V98C300 82 250 104 180 100S60 82 0 100Z') + P('bo', 'M210 66q10 -6 20 0t20 0M286 76q10 -6 20 0t20 0M268 54q8 -5 16 0t16 0') + '<g class="sha">' + [[14, 64], [30, 78], [46, 58], [58, 84], [72, 66], [88, 80], [104, 68], [24, 92], [122, 84], [140, 72]].map(function (p) { return '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="' + (4 - p[0] / 55) + '"/>'; }).join('') + '</g>' +
        P('di', 'M0 196H112C118 214 110 232 100 250H0Z') + P('gen', 'M58 198C50 200 46 214 50 226C54 238 58 242 60 246C64 236 72 226 70 212C69 202 66 198 58 198Z') + P('xu', 'M50 220L36 226M69 220L84 228M54 234L44 242') +
        P('teng', 'M60 198C60 168 84 158 112 162S156 184 184 172S232 146 262 152S300 164 306 172') + [[92, 160, -30], [132, 168, 150], [172, 176, -40], [214, 158, 150], [250, 152, -50]].map(function (l) { return '<path class="ye" transform="translate(' + l[0] + ' ' + l[1] + ') rotate(' + l[2] + ')" d="M0 0C8 -14 24 -14 32 0C24 12 8 12 0 0Z"/>'; }).join('') +
        P('gua', 'M306 172C320 176 326 196 320 214C316 226 308 232 302 228C292 220 290 180 306 172Z') + P('you', 'M304 184L310 190M312 180L317 188M298 196L304 200M310 202L317 206M300 212L306 216'),
      tok: { 时: { h: [0, 0], r: 1, d: [18, 0], n: '起头到收尾', g: '<rect class="hit" x="-46" y="-112" width="92" height="224"/><rect class="kuang" x="-46" y="-112" width="92" height="224" rx="8"/>' + P('ba', 'M-7 -8V8M0 -8V8M7 -8V8') } },
      seat: { tou: [58, 125], zhong: [180, 125], wei: [302, 125] }, rail: rail([58, 302], function () { return 125; }),
      qian: '<g class="qian">' + qian([58, 72], '浊', 'huai at') + qian([58, 150], '甘', 'hao at') + qian([302, 72], '清', 'hao aw') + qian([302, 138], '苦', 'huai aw') + '</g>' },
    { t: '先烟后焰', w: '刚点着的一堆柴。把日头往右拖，等一等再下结论。', h: 240, qi: { 日: 'yan' }, ding: 1,
      jing: P('gui', 'M30 92' + (function () { for (var d = '', x = 36; x <= 330; x += 6) d += 'L' + x + ' ' + tian(x).toFixed(1); return d; })()) + P('di', 'M0 200H360V250H0Z') +
        '<g class="yans">' + P('yanw', 'M176 168C150 150 196 138 172 116S196 92 176 70') + P('yanw', 'M190 166C214 150 178 136 202 118S184 96 206 78') + P('yanw', 'M164 170C138 158 158 142 140 126') + '</g>' + G(180, 196, P('huo', HUO) + P('xin', 'M0 -2C-12 -2 -15 -14 -9 -24C-5 -31 -2 -33 -2 -40C6 -34 13 -22 10 -11C8 -4 5 -2 0 -2Z'), 1.5, 'huos') +
        '<g class="huix">' + P('hui', 'M134 204C146 186 166 184 180 186S216 186 226 204Z') + '<circle class="xing" cx="164" cy="196" r="2.5"/><circle class="xing" cx="186" cy="192" r="3"/><circle class="xing" cx="204" cy="198" r="2.2"/></g>' + G(180, 200, P('mu', 'M-42 -6L38 8V16L-42 2ZM42 -6L-38 8V16L42 2ZM-30 -16L10 -22L12 -14L-28 -8Z'), 0, 'chai'),
      tok: { 日: { h: [0, 0], r: 32, d: [20, -8], n: '日头', g: '<circle class="ri" r="15"/>' + P('mang', 'M0 -21V-26M0 21V26M-21 0H-26M21 0H26M-15 -15L-18 -18M15 15L18 18M-15 15L-18 18M15 -15L18 -18') } },
      seat: { yan: [44, tian(44)], huo: [180, tian(180)], jin: [316, tian(316)] }, rail: rail([34, 326], tian) }
  ];
  var DU = {
    绝: [1, '绝处有来气', '看着什么都没有，新的一口气正从这里起。古注说，五行临绝，反能建贵。', ['jue']],
    胎: [1, '气刚萌', '还看不出样子，方向已经朝上。祸快尽的时候，就可以先推福。', ['ying']],
    养: [1, '气在养', '还没出头，方向朝上。祸快尽的时候，就可以先推福。', ['ying']],
    长生: [1, '来的在长', '气才起来，分量还轻，往后一步比一步多。', ['jin']],
    沐浴: [1, '来的在长', '气才起来，分量还轻，往后一步比一步多。', ['jin']],
    冠带: [0, '在涨，还有余灾', '大势已经朝上，上一段的晦气还没退净。别见冠带就全说好。', ['yu']],
    临官: [1, '来势正足', '还在往上走，离顶只差一步。', ['jin']],
    帝旺: [0, '到顶，就要退', '气最满，也最没有余地。事已做成，往下只剩退。', ['jin']],
    衰: [0, '在退，还有余福', '顶刚过，水还高着。运才到衰乡，仍享先前的福。', ['fu']],
    病: [-1, '去的在消', '入了衰乡，要往回看：前面积下多少，现在就退多少。', ['ni']],
    死: [-1, '去的在消', '成过的气往回收，落一步低一步。', ['jin']],
    墓: [-1, '收到底', '旧气收进库里，再过一步又到绝处，新气从那里起。', ['jin']]
  };
  function duan(s) {
    var t = s[0], a = s[1];
    if (t === 0) { var g = a.船 || '冠带', n = GONG.indexOf(g), d = DU[g]; return { c: d[0], k: 'a' + n + (n < 7 ? ' jins' : n > 7 ? ' tuis' : ''), b: d[1], p: d[2], j: d[3] }; }
    if (t === 1) return { tou: { c: 0, k: 'ztou', b: '起头：河浊，根甜', p: '只看这一头，会说河坏藤好。先别下断语，往后拖。', j: ['yuan'] }, zhong: { c: 0, k: 'zzhong', b: '半路：两边都在变', p: '河水渐清，藤味渐苦。往哪头变，早就由源头和根定下了。', j: ['guan'] }, wei: { c: 0, k: 'zwei', b: '收尾：河清，瓜苦', p: '好坏正好掉了个头。断运先分清是起头还是收尾。', j: ['yuan', 'gen'] } }[a.时 || 'tou'];
    return { yan: { c: 0, k: 'yyan', b: '只见烟，呛人', p: '看着是坏事，其实火正要起来。吉事来之前，常先有这一阵凶。', j: ['yan'] }, huo: { c: 1, k: 'yhuo', b: '烟散，火旺', p: '刚才的烟就是火的前兆。先凶后吉，凶里头已经有吉。', j: ['xian'] }, jin: { c: -1, k: 'yjin', b: '烧过头，只剩灰', p: '最旺的时候，柴也烧得最快。吉里头又藏着下一段凶。', j: ['zhao'] } }[a.日 || 'yan'];
  }
  /* 台架：一题一景。s = [题, {物: 处}]，'' 是手边；景只建一次，之后换 class 与位置。
     题 { t 名, w 问, h 高, qi 起手, jing 景, tok {物: {h 手边处, g 画, n 名, d 提示往哪动}}, seat {处: [x, y]}, solo 一次只放一件, swap 对调, ding 无手边, rail 沿线走 } */
  function init(el, api) {
    var s = [0, T[0].qi], built = -1, moved = false, svg, na = '';
    el.innerHTML = '<div class="t-tabs"></div><p class="gt-wen"></p><div class="gt-stage"></div><div class="gt-jie" aria-live="polite"></div>';
    var $ = function (q) { return el.querySelector(q); }, C = function (o) { return Object.assign({}, o); };
    function build() {
      var t = T[s[0]];
      built = s[0];
      $('.t-tabs').innerHTML = api.tabs(T.map(function (x) { return x.t; }), s[0], 'data-t');
      $('.gt-wen').textContent = t.w;
      $('.gt-stage').innerHTML = '<svg viewBox="0 0 360 ' + t.h + '" role="group" aria-label="' + t.t + '">' + api.DEFS + t.jing + Object.keys(t.tok).map(function (k, i) {
        var o = t.tok[k], d = o.d || [0, 0];
        return '<g class="tok k-' + i + '" data-k="' + k + '" role="button" tabindex="0" aria-label="' + (o.n || k) + '"><g class="' + (o.d ? 'dou' : '') + '" style="--dx:' + d[0] + 'px;--dy:' + d[1] + 'px"><circle class="hit" r="' + (o.r || 28) + '"/>' + o.g + '</g></g>';
      }).join('') + (t.qian || '') + '</svg>';
      svg = $('svg');
      [].forEach.call(svg.querySelectorAll('.tok'), bind);
    }
    function put(k, v) {
      var t = T[s[0]], a = C(s[1]), old = a[k] || '';
      if (old === v) return;
      if (v) Object.keys(t.tok).forEach(function (x) { if (x !== k && a[x] && (t.solo || a[x] === v)) a[x] = t.swap ? old : ''; });
      a[k] = v; s = [s[0], a]; draw();
    }
    function bind(g) {
      var k = g.getAttribute('data-k'), t = T[s[0]], off, p0, go, ks = Object.keys(t.seat);
      if (!t.ding) ks = [''].concat(ks);
      function xy(v) { return v ? t.seat[v] : t.tok[k].h; }
      function next() { put(k, ks[(ks.indexOf(s[1][k] || '') + 1) % ks.length]); seat(); }
      function done() { moved = true; svg.classList.remove('hint'); }
      api.drag(g, {
        start: function (p) { done(); var q = xy(s[1][k] || ''); off = [p.x - q[0], p.y - q[1]]; p0 = p; go = false; na = k; },
        move: function (p) {
          if (!go && Math.abs(p.x - p0.x) + Math.abs(p.y - p0.y) < 6) return;
          if (!go) { go = true; g.classList.add('na'); g.parentNode.insertBefore(g, t.qian ? svg.querySelector('.qian') : null); }
          var x = Math.max(20, Math.min(340, p.x - off[0])), y = Math.max(20, Math.min(t.h - 16, p.y - off[1]));
          if (t.rail) { var r = t.rail(x, y); x = r[0]; y = r[1]; }
          g.style.transform = 'translate(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px)';
          var best = ks[0], bd = 1e9;
          ks.forEach(function (v) { var q = xy(v), d = Math.hypot(q[0] - x, q[1] - y); if (d < bd) { bd = d; best = v; } });
          put(k, best);
        },
        end: function () { na = ''; g.classList.remove('na'); if (go) seat(); else next(); }
      });
      g.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); done(); next(); } });
    }
    function seat() {
      var t = T[s[0]];
      [].forEach.call(svg.querySelectorAll('.tok'), function (g) {
        var k = g.getAttribute('data-k'), v = s[1][k], q = v ? t.seat[v] : t.tok[k].h;
        g.classList.toggle('on', !!v);
        if (k !== na) g.style.transform = 'translate(' + q[0] + 'px,' + q[1] + 'px)';
      });
    }
    function draw() {
      if (built !== s[0]) { build(); seat(); svg.getBoundingClientRect(); }
      var R = duan(s);
      svg.setAttribute('class', 't' + s[0] + ' ' + (R.k || '') + (moved ? '' : ' hint'));
      seat();
      $('.gt-jie').innerHTML = '<b class="' + (R.c > 0 ? 'good' : R.c < 0 ? 'bad' : 'dim') + '">' + R.b + '</b>' + (R.g ? '<span class="gt-tong">' + R.g + '</span>' : '') + '<p>' + R.p + '</p>';
      api.light(R.j);
    }
    el.addEventListener('click', function (ev) {
      var t = ev.target.closest('[data-t]');
      if (t) { s = [+t.dataset.t, T[+t.dataset.t].qi]; built = -1; draw(); $('[data-t="' + s[0] + '"]').focus({ preventScroll: true }); }
    });
    draw();
    return { go: function (v) { moved = true; s = [v[0], C(v[1])]; draw(); } };
  }
  /* 每一种摆法都要有断；每句原文点过去都要亮自己 */
  function test(ok) {
    T.forEach(function (t, i) {
      var all = [{}], ks = Object.keys(t.seat).concat(t.ding ? [] : ['']);
      Object.keys(t.tok).forEach(function (k) {
        var n = [];
        all.forEach(function (a) { ks.forEach(function (v) {
          var used = Object.keys(a).filter(function (x) { return a[x]; });
          if (v && used.some(function (x) { return t.solo || a[x] === v; })) return;
          var b = Object.assign({}, a); b[k] = v; n.push(b);
        }); });
        all = n;
      });
      ok(all.length, t.t + ' 无摆法');
      all.forEach(function (a) { var R = duan([i, a]); ok(R && R.b && R.p && R.j.length && R.j.length < 3 && R.j.every(function (x) { return ju[x]; }), t.t + JSON.stringify(a) + ' 无断'); });
    });
    Object.keys(ju).forEach(function (k) { ok(duan(ju[k].go).j.indexOf(k) >= 0, k + ' 去处不点亮本句'); });
  }
  window.GJT.def('106', { zhi: '断吉凶别只看气有多少，要看它在来还是在去。', ju: ju, init: init, test: test });
})();
