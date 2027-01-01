// kit: zhu
/* 130 官库、专财、时马、贪合忘煞、三合官星 · 一棵树，一把斧头，一把剪刀
   主图：同一条绳，捆住斧头（合煞）树就保住，捆住剪刀（合官）树就荒了。
   s = { tab, k }：tab 0、1 的 k 是两格的位（1 左 2 右）；tab 2 k∈''|bi|chong；tab 3 是四柱 */
(function () {
  'use strict';
  var G = window.GJT, ba = G.ba;
  var ju = {
    he:    { at: '130-039', q: '合煞不为凶，合官真不美', go: [0, 0] },
    sha:   { at: '130-039', q: '如甲日逢庚为煞，柱中有乙字，为乙与庚合，却为贪合忘煞者为贵', go: [0, 1] },
    guan:  { at: '130-039', q: '如甲日得官，不要见丙丁为贪合忘官者，主贱也', go: [0, 2] },
    wang:  { at: '130-040', q: '忘煞者贵。忘官者败。', go: [0, 3] },
    suo:   { at: '130-018', q: '局钥不开重压伏，漫劳名利一生难', go: [1, 0] },
    chong: { at: '130-001', q: '原无刑冲，行运必要行冲，则发福矣', go: [1, 1] },
    guo:   { at: '130-001', q: '柱内原刑冲，行运不要重见，不可太过，不可不及', go: [1, 2] },
    ma:    { at: '130-032', q: '马者，即财也。时月俱要有财方是此格', go: [2, ''] },
    di:    { at: '130-037', q: '若遇弟兄分散了，资财成败祸来侵', go: [2, 'bi'] },
    kong:  { at: '130-032', q: '柱中忌冲破害落空亡之位', go: [2, 'chong'] },
    yao:   { at: '130-058', q: '巳酉癸日得已中戊土为官，乃无合有合也', go: [3, {}] },
    san:   { at: '130-052', q: '五行刑冲破害，别位之禄难停住', go: [3, { put: { d: '乙亥' } }] }
  };
  var T = [
    { t: '同一个合', w: '拖起这条绳，先捆斧头，再捆剪刀，看两棵树。', zi: [['', '贵'], ['', '败']], tool: [['sheng', '合']],
      r: [
        { b: '斧来砍，剪来修', c: '', p: '树是甲木日主。庚是煞，像斧头；辛是官，像剪刀，修得它成材。', j: ['he'] },
        { b: '合走煞，树保住', c: 'good', p: '乙和庚相合，庚只顾着乙，忘了来砍甲。', j: ['sha'] },
        { b: '合走官，树荒了', c: 'bad', p: '丙和辛相合，辛只顾着丙，没人来修这棵树。', j: ['guan'] },
        { b: '同一条绳，一贵一败', c: '', p: '见到合，先问它合走了谁。合走害你的是好事，合走管你、成全你的是坏事。', j: ['wang'] }] },
    { t: '开库', w: '拖这把「冲」的钥匙，去开左边的库，再去开右边的。', zi: [['锁', '开'], ['开', '破']], tool: [['yao', '冲']],
      r: [
        { b: '财官锁在库里', c: '', p: '辰戌丑未是库。左边原局没有冲，门锁着；右边原局已经有冲，门开着。', j: ['suo'] },
        { b: '没开的，要冲', c: 'good', p: '原局无冲，行运来冲，等于拿到了钥匙，里头的财官才用得上。', j: ['chong'] },
        { b: '开了的，别再冲', c: 'bad', p: '门本来就开着，运上再冲一次，连门都撞坏了。', j: ['guo'] },
        { b: '冲一次是钥匙，两次是祸', c: '', p: '见库别急着找冲，先看原局有没有冲过。', j: ['guo'] }] },
    { t: '时上一匹马', w: '马就是财，拴在时柱上。拖一个字过去，看马还在不在。', tool: [['bi', '比肩'], ['chong', '冲']],
      r: {
        '':  { b: '马拴得稳', c: 'good', p: '甲日生在午时，午里的己土是财。月上还要有财气接着，才算入格。', j: ['ma'] },
        bi:  { b: '兄弟来牵马', c: 'bad', p: '比肩跟日主是一家，也认这匹马。一份财，两个人分。', j: ['di'] },
        chong: { b: '绳断马跑', c: 'bad', p: '子来冲午，拴马的桩先倒了，财留不住。', j: ['kong'] } } },
    { t: '合出来的官', w: '点时柱换掉酉，再把乙亥拖到「运」上，看底下那个巳。' }
  ];
  var PAN = { zhu: ['甲子', '丙寅', '癸丑', '辛酉'], yun: '', slots: { s: ['辛酉', '壬子'] }, tray: [{ t: '乙亥', lab: '冲巳' }], di: true };
  function duan(S) {
    var you = S.c['s.z'] === '酉', hai = S.put.d;
    if (!you) return { b: '缺了酉，叫不来巳', c: '', p: '丑只有一个人，凑不出巳酉丑，这一局就没有官可取。', tong: 1, j: ['yao'], links: '' };
    return hai ? { b: '冲一下就散', c: 'bad', p: '巳本来就不在局里，亥一来冲，它更站不住，官也跟着没了。', j: ['san'], links: [{ a: 'r.z', b: 's.z', kind: 'gong', xu: '巳', off: true }] }
      : { b: '局里没有官，合来一个', c: 'good', p: '丑和酉凑在一起，就把巳叫来了。巳里的戊土，正是癸水的官。', j: ['yao'], links: [{ a: 'r.z', b: 's.z', kind: 'gong', xu: '巳' }] };
  }

  /* ---------- 画 ---------- viewBox 360×276：景 0–206，绳与字 206–276 */
  function P(c, d) { return '<path class="' + c + '" d="' + d + '"/>'; }
  var FU = P('fu-b', 'M0 62L0 -14') + P('fu-t', 'M-5 -20H7V-2H-5C-12 4 -20 8 -28 8C-25 -4 -25 -18 -28 -30C-20 -30 -12 -26 -5 -20Z');
  var JIAN = P('ji-r', 'M-4 -40C4 -26 6 -14 2 0L-8 20M6 -40C0 -26 -4 -14 0 0L10 20') + '<circle class="ji-r" cx="-13" cy="28" r="9"/><circle class="ji-r" cx="15" cy="28" r="9"/><circle class="ji-d" r="2.4" cx="1" cy="0"/>';
  var SHENG = P('rope', 'M-18 4C-18 -10 18 -10 18 4C18 16 -18 16 -18 4ZM-12 -2C-12 -14 20 -12 20 -1M14 12C22 16 26 12 30 18');
  var YAO = '<circle class="yao" cx="-16" r="9"/>' + P('yao', 'M-7 0H24M14 0V9M21 0V7');
  function shu(cx, hao) {
    return '<g transform="translate(' + cx + ' 176)"><g class="shu">' + P('gan', 'M-9 0C-5 -20 -6 -40 -4 -62M9 0C6 -20 6 -40 5 -62M-4 -46C-14 -56 -20 -62 -26 -74M5 -50C14 -58 20 -64 25 -76') +
      P('ye', 'M-40 -66C-54 -76 -50 -96 -36 -100C-34 -116 -14 -124 -2 -116C10 -126 32 -118 34 -102C50 -98 54 -78 40 -68C30 -56 12 -58 2 -62C-10 -56 -30 -56 -40 -66Z') +
      P('ya', hao ? '' : 'M-40 -74C-58 -72 -64 -86 -76 -82M-36 -98C-50 -108 -46 -122 -60 -130M-4 -118C-10 -134 2 -142 -6 -154M24 -112C32 -128 46 -124 50 -140M44 -84C60 -88 62 -102 78 -98M36 -64C50 -56 60 -64 72 -52M-30 -62C-40 -50 -54 -56 -62 -44') +
      (hao ? P('kou', 'M-13 -37L1 -31L-12 -24') : '') + '</g><text class="zhu" y="15">甲</text></g>';
  }
  function jing(i, ming, body) {
    return '<g class="jing" data-i="' + i + '" transform="translate(' + i * 184 + ' 0)" role="button" tabindex="0" aria-label="' + ming + '"><rect class="di" width="176" height="206" rx="8"/><path class="tu" d="M0 176H176"/>' + body +
      '<text class="ming" x="12" y="20">' + ming + '</text><text class="zi" x="164" y="24"></text></g>';
  }
  function ku(kai) {
    return '<g transform="translate(88 176)">' + P('wu', 'M-66 -86L0 -126L66 -86ZM-56 -86V0H56V-86') + '<rect class="nei" x="-30" y="-66" width="60" height="66"/>' +
      '<g class="bao"><circle cx="-12" cy="-10" r="9"/><circle cx="10" cy="-10" r="9"/><circle cx="-1" cy="-26" r="9"/><path d="M-15 -13h6v6h-6zM7 -13h6v6h-6zM-4 -29h6v6h-6z"/></g>' +
      '<g class="men z"><path d="M-30 -66H0V0H-30Z"/></g><g class="men y"><path d="M30 -66H0V0H30Z"/></g>' +
      '<g class="suo"><path d="M-6 -38V-44C-6 -52 6 -52 6 -44V-38"/><rect x="-10" y="-38" width="20" height="16" rx="3"/></g>' + P('sui', 'M-44 -6l-14 -4M44 -4l16 -6M-38 -74l-12 -8M40 -72l12 -10') + '<text class="zhu" y="15">' + (kai ? '原局有冲' : '原局无冲') + '</text></g>';
  }
  var MA = P('ma', 'M-58 -66L-68 -52C-68 -46 -60 -44 -56 -48L-44 -52C-38 -42 -40 -32 -37 -20L-38 2L-44 20L-42 40H-35L-34 22L-27 4C-10 10 8 10 20 2L30 14L26 26L32 40H39L35 26L42 8L44 -8C52 -22 46 -38 32 -40C14 -42 -4 -36 -18 -40C-26 -52 -34 -68 -46 -76L-46 -84L-52 -76Z') +
    P('ma2', 'M-26 2L-22 20L-26 40H-19L-15 20L-13 5M16 4L20 16L14 28L18 40H25L22 28L28 14') + P('zong', 'M-46 -76C-34 -74 -22 -58 -16 -40C-22 -42 -28 -48 -32 -54M44 -30C60 -28 56 -4 62 14C52 8 48 -6 44 -16') + '<circle class="yan" cx="-54" cy="-62" r="1.8"/>';
  function ren(c) { return '<g class="' + c + '"><circle cy="-62" r="9"/><path d="M0 -52C-14 -50 -14 -30 -14 -18H-7L-9 0M0 -52C14 -50 14 -30 14 -18H7L9 0M-7 -18H7"/></g>'; }
  function tu(n) {
    var t = T[n], h = '';
    if (n === 0) h = jing(0, '庚 · 煞', shu(104, 1) + '<g class="qi fu" transform="translate(56 112)"><g class="dong">' + FU + '</g></g><g class="kun" transform="translate(34 138)">' + SHENG + '</g>') +
      jing(1, '辛 · 官', shu(96, 0) + '<g class="qi jian" transform="translate(38 104)"><g class="dong">' + JIAN + '</g></g><g class="kun" transform="translate(32 142)">' + SHENG + '</g>');
    if (n === 1) h = jing(0, '辰库', ku(0)) + jing(1, '辰库', ku(1));
    if (n === 2) h = '<g class="jing ma-jing"><rect class="di" width="360" height="206" rx="8"/><path class="tu" d="M0 176H360"/>' +
      '<g transform="translate(66 176)">' + ren('ren') + '<text class="zhu" y="15">甲 日主</text></g>' +
      '<g class="zhuang" transform="translate(150 176)"><path d="M0 0V-58M-6 0H6"/><text class="zhu" y="15">午时</text></g>' +
      '<g class="xiong" transform="translate(322 176)">' + ren('ren') + '<text class="zhu" y="15">比肩</text></g>' +
      P('xian a', 'M150 156C158 162 164 132 170 126') + P('xian b', 'M148 156l-9 8') + P('xian c', 'M306 142C290 150 274 130 262 126') +
      '<g class="ma-g"><g transform="translate(226 136)"><g class="ma-z">' + MA + '</g></g></g>' + P('chen', 'M176 168h22M168 158h18M186 148h14') + '</g>';
    t.tool.forEach(function (k, i) {
      var x = t.tool.length === 2 ? 108 + i * 136 : 166;
      h += '<g class="tool" data-k="' + k[0] + '" role="button" tabindex="0" aria-label="' + k[1] + '"><rect class="hit" x="' + (x - 40) + '" y="212" width="112" height="60"/><g class="tuo"><g class="dou"><g transform="translate(' + x + ' 242)">' +
        (k[0] === 'sheng' ? SHENG : k[0] === 'yao' ? YAO : '<rect class="kuai" x="-16" y="-16" width="32" height="32" rx="6"/><text class="wx-' + (k[0] === 'bi' ? '木">甲' : '水">子') + '</text>') + '</g></g></g><text class="nm" x="' + (x + 46) + '" y="242">' + k[1] + '</text></g>';
    });
    return h;
  }

  function init(el, api) {
    var s = { tab: 0, k: 0 }, built = -1, moved = false, Z;
    el.innerHTML = '<div class="tb"></div><p class="gt-wen"></p><div class="gt-stage"><svg class="jg" viewBox="0 0 360 276" role="group" aria-label="主图"></svg><div class="zz" hidden></div></div><div class="gt-jie" aria-live="polite"></div>';
    var $ = function (q) { return el.querySelector(q); }, $$ = function (q) { return [].slice.call(el.querySelectorAll(q)); }, svg = $('.jg');
    function apply(k, side) {   // side: 0|1|null
      if (s.tab === 2) return set(s.k === k && side == null ? '' : k);
      if (side == null) side = !(s.k & 1) ? 0 : !(s.k & 2) ? 1 : -1;
      set(side < 0 ? 0 : s.k ^ (1 << side));
    }
    function build() {
      built = s.tab; var z = s.tab === 3;
      $('.tb').innerHTML = api.tabs(T.map(function (t) { return t.t; }), s.tab, 'data-j');
      $('.gt-wen').textContent = T[s.tab].w;
      svg.toggleAttribute('hidden', z); $('.zz').hidden = !z;
      if (z) return;
      svg.innerHTML = tu(s.tab); svg.classList.toggle('hint', !moved);
      $$('.tool').forEach(function (g) {
        var k = g.getAttribute('data-k'), tuo = g.querySelector('.tuo'), p0, far;
        api.drag(g, {
          start: function (p) { p0 = p; far = 0; moved = true; svg.classList.remove('hint'); },
          move: function (p) { var x = p.x - p0.x, y = p.y - p0.y; far = Math.max(far, Math.abs(x) + Math.abs(y)); if (far > 6) { svg.classList.add('fang'); tuo.setAttribute('transform', 'translate(' + x.toFixed(1) + ' ' + y.toFixed(1) + ')'); } },
          end: function (p, e) {
            svg.classList.remove('fang'); tuo.removeAttribute('transform');
            if (e.type === 'pointercancel') return;
            if (far <= 6) return apply(k, null);
            if (p.y > 210) return;
            if (s.tab === 2) return set(k);
            set(s.k | (p.x < 180 ? 1 : 2));
          }
        });
      });
    }
    function set(k) { if (s.k !== k) { s.k = k; draw(); } }
    function say(r, tong) { $('.gt-jie').innerHTML = '<b class="' + r.c + '">' + r.b + '</b>' + (tong ? '<span class="gt-tong">通用</span>' : '') + '<p>' + r.p + '</p>'; api.light(r.j); }
    function sayZ() { var r = duan(Z.get()); say(r, r.tong); }
    function draw() {
      if (built !== s.tab) { build(); svg.getBoundingClientRect(); }
      if (s.tab === 3) {
        var p = Object.assign({}, PAN, { links: function (S) { return duan(S).links; }, onChange: sayZ });
        if (!Z) Z = G.zhu($('.zz'), p); else Z.set(p);
        if (s.k) Z.set(s.k);
        return sayZ();
      }
      var t = T[s.tab];
      if (s.tab < 2) $$('.jing').forEach(function (g, i) {
        var on = !!(s.k >> i & 1); g.classList.toggle('on', on); g.classList.toggle('kai', s.tab === 1 && (i === 1 || on)); g.classList.toggle('po', s.tab === 1 && i === 1 && on);
        if (s.tab === 0) g.querySelector('.ming').textContent = [['庚 · 煞', '乙庚合'], ['辛 · 官', '丙辛合']][i][+on];
        var z = g.querySelector('.zi'); z.textContent = t.zi[i][+on]; z.setAttribute('class', 'zi' + (on ? i ? ' huai' : ' hao' : ''));
      });
      else { $('.ma-jing').setAttribute('class', 'jing ma-jing ' + s.k); $$('.tool').forEach(function (g) { g.classList.toggle('yong', g.getAttribute('data-k') === s.k); }); }
      say(t.r[s.k]);
    }
    function go(v) { s.tab = v[0]; s.k = v[1]; if (v[0] < 2 && v[1] === undefined) s.k = 0; draw(); }
    el.addEventListener('click', function (ev) {
      var t = ev.target.closest('[data-j]'); if (t) { var n = +t.getAttribute('data-j'); go([n, n === 2 ? '' : n === 3 ? null : 0]); return; }
      t = ev.target.closest('.jing[data-i]'); if (t) { moved = true; svg.classList.remove('hint'); apply(null, +t.getAttribute('data-i')); }
    });
    svg.addEventListener('keydown', function (ev) {
      if (ev.key !== 'Enter' && ev.key !== ' ') return;
      var t = ev.target.closest('.tool'), j = ev.target.closest('.jing[data-i]');
      if (t) { ev.preventDefault(); apply(t.getAttribute('data-k'), null); } else if (j) { ev.preventDefault(); apply(null, +j.getAttribute('data-i')); }
    });
    draw();
    return { go: go };
  }

  function test(ok) {
    ok(ba.shishen('甲', '庚') === '七煞' && ba.shishen('甲', '辛') === '正官' && ba.he5('乙', '庚') && ba.he5('丙', '辛'), '官煞与合');
    ok(ba.chong('子', '午') && ba.cang('午').indexOf('己') >= 0 && ba.shishen('甲', '己') === '正财', '时马');
    ok(!ba.okPan(PAN.zhu) && !ba.okPan(PAN.zhu.slice(0, 3).concat('壬子')) && ba.sanhe(['巳', '酉', '丑']) === '金' && ba.shishen('癸', '戊') === '正官' && ba.cang('巳').indexOf('戊') >= 0 && ba.chong('巳', '亥'), '三合官星');
    T.forEach(function (t) { if (t.r) Object.keys(t.r).forEach(function (k) { ok(t.r[k].j.every(function (x) { return ju[x]; }), t.t + k); }); });
    Object.keys(ju).forEach(function (k) {
      var g = ju[k].go, r = g[0] === 3 ? duan({ c: { 's.z': '酉' }, put: (g[1].put || {}) }) : T[g[0]].r[g[1]];
      ok(r && r.j.indexOf(k) >= 0, k + ' 去处未点亮');
    });
  }
  G.def('130', { zhi: '合走的是害你的，就好；合走的是成全你的，就坏。', ju: ju, init: init, test: test });
})();
