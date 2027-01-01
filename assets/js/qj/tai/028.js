/* 028 五星变局 · 一宫三角
   上面一件物就是这一宫现在当的五行；它与下面两宫成三合。把星放进三角的哪一角，物就变成什么。
   子宫不靠三合，看宿度（危、虚）与岁君纳音；亥宫放什么都不变。
   一次只放一颗。格：[变成什么, 结论, 理, 引句, 通用?] */
(function () {
  'use strict';
  var G = window.GJT;
  var ju = {
    yin:  { at: '028-013', q: '寅宫属木局为火，水孛如来作木数。', go: [0, '水', 0] },
    yin2: { at: '028-014', q: '木气设如临午戌，此宫变局又为火。', go: [0, '木', 1] },
    yin3: { at: '028-015', q: '寅午戌会成火局', go: [0, '木', 2] },
    yin4: { at: '028-016', q: '如寅宫有水孛二星或三合，则水能生木，则以木论', go: [0, '水', 1] },
    yin5: { at: '028-016', q: '设有木星到，不能生火，则以火论', go: [0, '木', 0] },
    mao:  { at: '028-018', q: '卯宫端的火之垣，水孛临垣又为木。', go: [1, '水', 0] },
    mao2: { at: '028-019', q: '木气合局是火垣，三合水孛为木局。', go: [1, '水', 1] },
    mao3: { at: '028-020', q: '亥卯未会局，变为木局也', go: [1, '水', 2] },
    si:   { at: '028-027', q: '巳宫本以水为垣，亦作金神论本元。', go: [2, '', 0] },
    si2:  { at: '028-028', q: '酉丑两宫逢土计，定为金局更何言。', go: [2, '土', 1] },
    si3:  { at: '028-029', q: '如无土计真为水，余宿闲神不必言。', go: [2, '木', 1] },
    si4:  { at: '028-031', q: '巳与申合，取为水，巳酉丑会局为金', go: [2, '土', 2] },
    zi:   { at: '028-002', q: '水土原来旺居子，二者如何可兼取。', go: [3, '', 0] },
    zi2:  { at: '028-003', q: '危月乃是水之精，虚日则以土为主。', go: [3, '度', 1] },
    zi3:  { at: '028-004', q: '虽然如此分轻重，又看岁君何党与。', go: [3, '水', 0] },
    zi4:  { at: '028-005', q: '若是火土为纳音，此宫端的属于土。', go: [3, '火', 0] },
    hai:  { at: '028-057', q: '亥乃木垣真属木，木尾又在亥中安。', go: [4, '', 0] },
    hai2: { at: '028-058', q: '若还火星经游处，便得当年木主看。', go: [4, '火', 0] },
    hai3: { at: '028-059', q: '惟此数中无反覆，闲神限宿不须观。', go: [4, '水', 1] }
  };
  /* jiao：上、左下、右下三角；x：星 → 三角各自的结果（null 为放不进） */
  var T = [
    { t: '寅宫', w: '寅本来是一棵树。把木拖到午或戌，看它变成什么。', jiao: ['寅', '午', '戌'], ben: ['木', '本来是木', '没有星来，寅就当木看。', ['yin']], kan: '木', x: {
      木: [['火', '变成火', '注里说木星到寅，也以火论。', ['yin5', 'yin2']], ['火', '变成火', '寅午戌三合火局。木落在午，助起火来，寅就不再当木。', ['yin2', 'yin3']], ['火', '变成火', '戌也在这个三合里，木落在戌，一样把寅变成火。', ['yin2', 'yin3']]],
      水: [['木', '还是木', '水来生木，寅就照木论，火局起不来。', ['yin', 'yin4']], ['木', '还是木', '水落在三合里，照样生寅木。', ['yin', 'yin4']], ['木', '还是木', '水落在三合里，照样生寅木。', ['yin', 'yin4']]] } },
    { t: '卯宫', w: '卯本来是一团火。把水拖到三个角里任一处。', jiao: ['卯', '亥', '未'], ben: ['火', '本来是火', '卯与戌合，取它属火。', ['mao']], kan: '水', x: {
      水: [['木', '变成木', '水孛亲自临卯，火就改当木。', ['mao']], ['木', '变成木', '亥卯未三合木局，有水来养，卯就当木。', ['mao2', 'mao3']], ['木', '变成木', '水落在未也算：三合里有水，就成木局。', ['mao2', 'mao3']]],
      木: [['火', '还是火', '来的是木气，反倒去生火，卯仍是火垣。', ['mao2']], ['火', '还是火', '来的是木气，反倒去生火，卯仍是火垣。', ['mao2']], ['火', '还是火', '来的是木气，反倒去生火，卯仍是火垣。', ['mao2']]] } },
    { t: '巳宫', w: '巳本来是水。把土拖到酉或丑，再换木试试。', jiao: ['巳', '酉', '丑'], ben: ['水', '本来是水', '巳与申合，取它属水。', ['si', 'si3']], kan: '土', x: {
      土: [['水', '没写', '诗只说酉、丑两宫逢土。土直接到巳，书里没写，这里仍画作水。', ['si2']], ['金', '变成金', '巳酉丑三合金局。土生金，局就成了，巳改当金。', ['si2', 'si4']], ['金', '变成金', '土在丑也一样，金局成，巳改当金。', ['si2', 'si4']]],
      木: [['水', '还是水', '不是土、计，就是闲神，不用管。', ['si3']], ['水', '还是水', '落在三合里也不算。要变，非土、计不可。', ['si3']], ['水', '还是水', '落在三合里也不算。要变，非土、计不可。', ['si3']]] } },
    { t: '子宫', w: '子半水半土。把度放到危或虚，再把火放上岁君。', jiao: ['岁君', '危', '虚'], ben: ['水土', '水土各半', '水和土都旺在子，要看别的来定。', ['zi']], kan: '度', gong: '子', x: {
      度: [null, ['水', '当水看', '落在危宿，危属月，是水之精。', ['zi2']], ['土', '当土看', '落在虚宿，以土为主。', ['zi2']]],
      火: [['土', '定是土', '当年纳音属火，火生土，这一宫就是土。', ['zi4']], null, null],
      土: [['土', '定是土', '当年纳音属土，土来相帮，这一宫就是土。', ['zi4']], null, null],
      水: [['水', '偏向水', '书里只明说火、土两种纳音。水来帮水，是照「看岁君帮谁」推的。', ['zi3', 'zi4'], 1], null, null] } },
    { t: '亥宫不变', w: '亥是一棵不变的树。把火、水、金都拖进去试试。', jiao: ['亥', '卯', '未'], ben: ['木', '始终是木', '亥与寅合属木，木又生在亥，里外都是木。', ['hai']], kan: '火', x: {
      火: [['木', '还是木', '书里特地点出火星：就算它经过，仍旧当木看。', ['hai2']], ['木', '还是木', '火星经过的地方，仍旧当木看。', ['hai2', 'hai3']], ['木', '还是木', '火星经过的地方，仍旧当木看。', ['hai2', 'hai3']]],
      水: [['木', '还是木', '十二宫里只有亥没有反覆，别的星都不用看。', ['hai3']], ['木', '还是木', '十二宫里只有亥没有反覆，别的星都不用看。', ['hai3']], ['木', '还是木', '十二宫里只有亥没有反覆，别的星都不用看。', ['hai3']]],
      金: [['木', '还是木', '十二宫里只有亥没有反覆，别的星都不用看。', ['hai3']], ['木', '还是木', '十二宫里只有亥没有反覆，别的星都不用看。', ['hai3']], ['木', '还是木', '十二宫里只有亥没有反覆，别的星都不用看。', ['hai3']]] } }
  ];
  var YE = [[-42, -48], [-36, -56], [-32, -64], [-24, -60], [-14, -72], [-12, -90], [-4, -80], [6, -74], [14, -88], [20, -78], [32, -68], [38, -60], [44, -56], [26, -58], [-20, -74], [2, -92]];
  var YAN = 'M0 0C-20 -4 -18 -22 -8 -33C-8 -25 -3 -23 -2 -29C-1 -39 5 -43 4 -52C15 -39 22 -24 18 -11C16 -4 9 0 0 0Z';
  var WU = {   // 原点在脚下，高约九十
    木: '<path class="gan" d="M0 2C-3 -20 3 -36 0 -58M0 -34C-12 -46 -22 -48 -32 -62M0 -42C12 -52 22 -54 32 -66M0 -58C-4 -72 -10 -76 -12 -88M0 -58C5 -70 10 -76 14 -86"/>' + YE.map(function (p) { return '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="7"/>'; }).join(''),
    火: '<path class="gan" d="M-34 4L34 -6M-34 -6L34 4"/><path class="shi" transform="translate(-20 -4)" d="' + YAN + '"/><path class="shi" transform="translate(20 -4) scale(.95)" d="' + YAN + '"/><path class="shi" transform="translate(0 -4) scale(1.6)" d="' + YAN + '"/>',
    水: '<path class="xian" d="M-50 -14q12.5 -12 25 0t25 0t25 0t25 0M-40 -34q10 -10 20 0t20 0t20 0t20 0M-28 -53q7 -8 14 0t14 0t14 0t14 0M-44 4q11 -9 22 0t22 0t22 0t22 0"/>',
    土: '<path class="xian" d="M-54 4C-40 -42 -20 -58 0 -58C20 -58 40 -42 54 4ZM-30 -22h16M8 -34h14M14 -12h18M-12 -6h14"/>',
    金: '<path class="xian" d="M-8 -76V-14L0 4L8 -14V-76ZM-20 -78H20M0 -80V-94M0 -70V-20"/>'
  };
  var POS = [[180, 124], [66, 196], [294, 196]];

  function init(el, api) {
    var tab = 0, s = '', n = 0, dong = false, built = -1;
    el.innerHTML = '<div class="bj-tabs"></div><p class="gt-wen"></p><div class="gt-stage"><svg viewBox="0 0 360 290" role="group" aria-label="一宫与它的三合"></svg></div><div class="gt-jie" aria-live="polite"></div>';
    var $ = function (q) { return el.querySelector(q); }, $$ = function (q) { return [].slice.call(el.querySelectorAll(q)); }, svg = $('svg');
    function keng(c) { return T[tab].x[c].map(function (r, i) { return r ? i : -1; }).filter(function (i) { return i >= 0; }); }
    function build() {
      var t = T[tab], k = Object.keys(t.x);
      svg.innerHTML = '<path class="bj-san' + (tab === 3 ? ' is-xu' : '') + '" d="M180 124L66 196H294Z"/><g class="bj-pan"><circle class="lun" cx="180" cy="62" r="60"/>' + Object.keys(WU).map(function (w) { return '<g class="bj-wu wx-' + w + '" data-w="' + w + '" transform="translate(180 104) scale(.84)">' + WU[w] + '</g>'; }).join('') + '</g>' +
        '<text class="bj-da" x="16" y="26">' + (t.gong || t.jiao[0]) + '宫</text><text class="bj-dang" x="344" y="26"></text>' +
        t.jiao.map(function (c, i) { return '<g class="bj-jiao" data-n="' + i + '"><circle cx="' + POS[i][0] + '" cy="' + POS[i][1] + '" r="25"/><text class="' + (c.length > 1 ? 'chang' : '') + '" x="' + POS[i][0] + '" y="' + POS[i][1] + '">' + c + '</text></g>'; }).join('') +
        k.map(function (c, i) {
          return '<g class="gt-node bj-xing wx-' + (c === '度' ? 'du' : c) + '" data-s="' + c + '" data-x="' + (180 + (i - (k.length - 1) / 2) * 58) + '" role="button" tabindex="0" aria-label="放' + c + '"><g class="tuo"><g class="dou"><circle class="hit" r="27"/><circle class="ti" r="20"/><text>' + c + '</text></g></g></g>';
        }).join('');
      $$('.bj-xing').forEach(function (g) {
        var c = g.getAttribute('data-s'), p0, far, b;
        api.drag(g, {
          start: function (p) { p0 = p; far = 0; b = wei(g); dong = true; g.parentNode.appendChild(g); g.classList.remove('is-hint'); g.classList.add('is-tuo'); liang(c, -1); },
          move: function (p) { var x = p.x - p0.x, y = p.y - p0.y; far = Math.max(far, Math.abs(x) + Math.abs(y)); if (far > 5) { pos(g, b[0] + x, b[1] + y); liang(c, jin(c, b[0] + x, b[1] + y)); } },
          end: function (p, e) {
            g.classList.remove('is-tuo'); liang('', -1);
            if (e.type !== 'pointercancel') {
              if (far <= 5) dian(c);
              else { var j = jin(c, b[0] + p.x - p0.x, b[1] + p.y - p0.y); if (j >= 0) { s = c; n = j; } else if (s === c) s = ''; }
            }
            draw();
          }
        });
      });
      built = tab;
    }
    /* 离哪一角最近，六十以内才算 */
    function jin(c, x, y) { var b = -1, d = 62; keng(c).forEach(function (i) { var e = Math.hypot(x - POS[i][0], y - POS[i][1]); if (i === 0) e = Math.min(e, Math.hypot(x - 180, y - 70)); if (e < d) { d = e; b = i; } }); return b; }
    function liang(c, j) { $$('.bj-jiao').forEach(function (g, i) { g.classList.toggle('is-ke', !!c && !!T[tab].x[c][i]); g.classList.toggle('is-jin', i === j); }); }
    /* 点一下：依次放进能放的角（先两旁、后正宫），放完一轮收回 */
    function dian(c) {
      var k = keng(c); if (k[0] === 0 && k.length > 1) k = k.slice(1).concat(0);
      var i = s === c ? k.indexOf(n) + 1 : 0;
      if (i < k.length) { s = c; n = k[i]; } else s = '';
    }
    function wei(g) { return g.getAttribute('data-s') === s ? POS[n] : [+g.getAttribute('data-x'), 256]; }
    function pos(g, x, y) { g.querySelector('.tuo').style.transform = 'translate(' + x + 'px,' + y + 'px)'; }
    function draw() {
      if (built !== tab) { build(); svg.getBoundingClientRect(); }
      var t = T[tab], r = s ? t.x[s][n] : t.ben, bian = s && r[0] !== t.ben[0];
      $('.bj-tabs').innerHTML = api.tabs(T.map(function (x) { return x.t; }), tab, 'data-t');
      $('.gt-wen').textContent = t.w;
      $$('.bj-wu').forEach(function (g) { var w = g.getAttribute('data-w'); g.classList.toggle('on', r[0].indexOf(w) >= 0); g.classList.toggle('ban', r[0].length > 1); });
      $('.bj-dang').textContent = r[0].length > 1 ? '水、土' : '当' + r[0]; $('.bj-dang').setAttribute('class', 'bj-dang wx-' + r[0][0]);
      $('.lun').setAttribute('class', 'lun wx-' + r[0][0]);
      $$('.bj-xing').forEach(function (g) { var p = wei(g), c = g.getAttribute('data-s'); pos(g, p[0], p[1]); g.classList.toggle('is-hint', !dong && c === t.kan); });
      $$('.bj-jiao').forEach(function (g, i) { g.classList.toggle('is-you', !!s && i === n); });
      $('.bj-san').classList.toggle('on', !!bian && tab !== 3);
      $('.gt-jie').innerHTML = '<b' + (r[1] === '没写' ? ' class="dim"' : '') + '>' + r[1] + '</b>' + (s ? '<span class="bj-ge">' + (s === '度' ? '度在' + t.jiao[n] : tab === 3 ? '岁君纳音属' + s : s + '到' + t.jiao[n]) + '</span>' : '') + (r[4] ? '<span class="gt-tong">通用</span>' : '') + '<p>' + r[2] + '</p>';
      api.light(r[3]);
    }
    el.addEventListener('click', function (ev) {
      var t = ev.target.closest('[data-t]');
      if (t) { tab = +t.dataset.t; s = ''; dong = false; draw(); $('[data-t="' + tab + '"]').focus({ preventScroll: true }); }
    });
    el.addEventListener('keydown', function (ev) {
      var t = (ev.key === 'Enter' || ev.key === ' ') && ev.target.closest('.bj-xing');
      if (t) { ev.preventDefault(); dong = true; dian(t.getAttribute('data-s')); draw(); }
    });
    draw();
    return { go: function (v) { tab = v[0]; s = v[1]; n = v[2]; dong = true; draw(); } };
  }

  function test(ok) {
    var yong = {}, HE = { 申子辰: '水', 寅午戌: '火', 亥卯未: '木', 巳酉丑: '金' };
    T.forEach(function (t, i) {
      var all = [t.ben]; Object.keys(t.x).forEach(function (s) { ok(t.x[s].length === 3, t.t + s + ' 三角'); all = all.concat(t.x[s].filter(Boolean)); });
      all.forEach(function (r) { ok(r[3].length && r[3].length < 3 && r[3].every(function (k) { yong[k] = 1; return ju[k]; }), t.t + r[1] + ' 引句'); ok(r[0].split('').every(function (c) { return WU[c]; }), t.t + ' 无此物'); });
      ok(t.x[t.kan], t.t + ' 提示的星');
      if (i === 3) return;
      var he = Object.keys(HE).filter(function (h) { return t.jiao.every(function (z) { return h.indexOf(z) >= 0; }); })[0];
      ok(he, t.t + ' 三角不是三合');
      ok(t.ben[0] === G.GONG[t.jiao[0]], t.t + ' 本来的五行即宫主');
      if (i < 3) all.forEach(function (r) { ok(r[0] === t.ben[0] || r[0] === HE[he], t.t + ' 只在本垣与合局之间变'); });
      else all.forEach(function (r) { ok(r[0] === '木', '亥不变'); });
    });
    Object.keys(ju).forEach(function (k) { var g = ju[k].go, t = T[g[0]], r = g[1] ? t.x[g[1]][g[2]] : t.ben; ok(yong[k] && r && r[3].indexOf(k) >= 0, k + ' 去了不亮'); });
  }
  G.def('028', { zhi: '一宫的五行会变，要看三合里来了谁。', ju: ju, init: init, test: test });
})();
