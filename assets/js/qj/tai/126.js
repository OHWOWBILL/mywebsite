// kit: zhu
/* 126 劫财论／刑合格／倒冲格／金神格／魁罡格 · 柱里没有的官，冲出来、刑出来；再来一字绊住它。
   金神画成一块硬铁，进火炉或进水缸 */
(function () {
  'use strict';
  var G = window.GJT, ba = G.ba;
  var ZHI = '柱里没有官，也能从对面把它冲出来。';
  var ju = {
    yuan:  { at: '126-043', q: '此格四柱中元无官星，方用此格', go: [0, {}] },
    chong: { at: '126-062', q: '丙日须逢午字冲，午能冲子吉相逢', go: [0, { put: { y: '壬午' } }] },
    ban:   { at: '126-065', q: '最忌未字相绊合，平生虚利又虚名', go: [0, { put: { y: '壬午', s: '乙未' } }] },
    zi:    { at: '126-063', q: '子癸相逢再见凶', go: [0, { put: { y: '壬午', s: '戊子' } }] },
    xing:  { at: '126-035', q: '但求癸日甲寅时，刑出官星贵可知', go: [1, {}] },
    geng:  { at: '126-036', q: '不喜庚金伤甲木，寅申冲破主忧危', go: [1, { put: { d: '庚申' } }] },
    wu:    { at: '126-007', q: '若四柱中有戊字己字，则减分数', go: [1, { put: { d: '戊戌' } }] },
    si:    { at: '126-038', q: '甲申巳字为家厄', go: [1, { put: { d: '乙巳' } }] },
    jin:   { at: '126-071', q: '金神乃破败之神，要制伏入火乡为胜', go: [2, ''] },
    huo:   { at: '126-078', q: '火制名高爵位峨', go: [2, 'huo'] },
    shui:  { at: '126-071', q: '运入水乡，则为祸矣', go: [2, 'shui'] },
    kui:   { at: '126-085', q: '如日位临者，是福', go: [3, {}] },
    die:   { at: '126-089', q: '魁罡四日最为先，叠叠相逢掌大权', go: [3, { put: { y: '庚辰', s: '庚辰' } }] },
    guan:  { at: '126-090', q: '庚戌庚辰怕官显', go: [3, { put: { s: '丁丑' } }] },
    chongk: { at: '126-096', q: '如逢一位刑冲重，彻骨贫穷不可当', go: [3, { put: { s: '丙戌' } }] }
  };
  function P(c, d) { return '<path class="' + c + '" d="' + d + '"/>'; }
  /* 可拖的东西：at {键:[x,y]}，松手落到最近的去处；点一下换下一处 */
  function tuo(svg, sel, at, get, set) {
    var g = svg.querySelector(sel), ks = Object.keys(at), d;
    function seat() { var p = at[get()]; g.style.transform = 'translate(' + p[0] + 'px,' + p[1] + 'px)'; }
    function done() { svg.classList.remove('hint'); }
    function next() { set(ks[(ks.indexOf(get()) + 1) % ks.length]); seat(); }
    G.drag(g, {
      start: function (p) { var q = at[get()]; d = { x: p.x - q[0], y: p.y - q[1], x0: p.x, y0: p.y, go: false }; done(); },
      move: function (p) {
        if (!d.go && Math.hypot(p.x - d.x0, p.y - d.y0) < 6) return;
        d.go = true; g.classList.add('na');
        g.style.transform = 'translate(' + (p.x - d.x).toFixed(1) + 'px,' + (p.y - d.y).toFixed(1) + 'px)';
      },
      end: function (p) {
        g.classList.remove('na');
        if (!d.go) return next();
        var x = p.x - d.x, y = p.y - d.y, b = ks[0], m = 1e9;
        ks.forEach(function (k) { var v = Math.hypot(at[k][0] - x, at[k][1] - y); if (v < m) { m = v; b = k; } });
        set(b); seat();
      }
    });
    g.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); done(); next(); } });
    return seat;
  }
  function T(c, name, inner, hit) { return '<g class="tuo ' + c + '" role="button" tabindex="0" aria-label="' + name + '"><g class="dou">' + inner + '</g>' + hit + '</g>'; }
  function R(x, y, w, h) { return '<rect class="hit" x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '"/>'; }
  /* 一幅物象台：tu 画，jian 装可拖物，duan(s) 断，all 各态 */
  function wu(o) {
    return {
      t: o.t,
      init: function (el, api) {
        var s = o.all[0];
        el.innerHTML = '<p class="gt-wen">' + o.w + '</p><div class="gt-stage"><svg class="hint ' + o.c + '" viewBox="0 0 360 232" role="group" aria-label="' + o.t + '">' + o.tu + '</svg></div><div class="gt-jie" aria-live="polite"></div>';
        var svg = el.querySelector('svg'), seats = o.jian(svg, function () { return s; }, function (v) { if (v !== s) { s = v; draw(); } });
        function draw() {
          var D = o.duan(s);
          svg.setAttribute('data-s', s);
          el.querySelector('.gt-jie').innerHTML = '<b class="' + (D.c || 'dim') + '">' + D.b + '</b>' + (D.tong ? '<span class="gt-tong">通用</span>' : '') + '<p>' + D.s + '</p>';
          api.light(D.j);
        }
        seats.forEach(function (f) { f(); }); draw();
        return { go: function (v) { s = v[1]; svg.classList.remove('hint'); seats.forEach(function (f) { f(); }); draw(); } };
      },
      test: function (ok) {
        o.all.forEach(function (s) { var D = o.duan(s); ok(D && D.b && D.s && D.j.every(function (k) { return ju[k]; }), o.t + ' ' + s + ' 无断'); });
      },
      dian: function (g) { return o.all.indexOf(g) >= 0 && o.duan(g).j; }
    };
  }
  var ZI = { a: ['y.z'], kind: 'chong', xu: '子' }, ZIX = { a: ['y.z'], kind: 'chong', xu: '子', off: true };
  var SI = { a: ['s.z'], kind: 'xing', xu: '巳' }, SIX = { a: ['s.z'], kind: 'xing', xu: '巳', off: true };
  var ti = [
    { t: '倒冲', w: '丙火要癸水作官，柱里却没有。先放壬午，再给时柱放一个字。',
      note: function (S) { return S.put.s === '戊戌' ? '书中例：赵知府。月干壬是七煞，书里照样收入此格。' : '取自书中赵知府一局，原例是壬午月、戊戌时。'; },
      pan: { zhu: ['庚寅', '', '丙戌', ''], tray: [{ t: '壬午', to: 'y', lab: '月' }, { t: '戊戌', to: 's', lab: '时' }, { t: '乙未', to: 's', lab: '时' }, { t: '戊子', to: 's', lab: '时' }], di: true },
      duan: function (S) {
        var y = S.put.y, s = S.put.s || '';
        if (s === '戊子') return { b: '官露了，不必冲', c: 'bad', s: '真的子水就在柱里，癸官已见。' + (y ? '午再去撞它，是把自己的官撞坏。' : '这一格要原来没有官才成立。'), j: y ? ['zi'] : ['yuan'], links: y ? 'y.z!s.z' : '', marks: { 's.癸': 'bad' } };
        if (!y) return { b: '没有官', c: '', s: '丙的官是癸，癸住在子里。子的对面是午，要靠午去撞。', j: ['yuan'], links: '', marks: { 'r.g': 'at' } };
        if (s === '乙未') return { b: '午被绊住', c: 'bad', s: '未和午相合，午顾着合它，就不去冲子，官出不来。', j: ['ban'], links: ['y.z=s.z', ZIX], marks: { 's.z': 'bad' } };
        return { b: '冲出官来', c: 'good', s: '午去撞对面的子，子里的癸水给丙作官。' + (s ? '局里没有子，也没有未，格就干净。' : '这个子是虚的，柱里看不见。'), j: ['chong'], links: [ZI], marks: { 'y.z': 'good' } };
      } },
    { t: '刑合', w: '癸水的官是戊，藏在巳里。这回靠寅去刑它。拖一步运，看谁来坏事。', note: '书中例：陈侍郎。运是补的。',
      pan: { zhu: ['甲戌', '甲戌', '癸酉', '甲寅'], yun: '', tray: [{ t: '庚申', lab: '伤甲' }, { t: '戊戌', lab: '官露' }, { t: '乙巳', lab: '填实' }], di: true },
      duan: function (S) {
        return {
          '': { b: '刑出官来', c: 'good', s: '寅刑巳，巳里的戊土被刑出来，和癸水相合，成了官。', j: ['xing'], links: [SI], marks: { 's.z': 'good' } },
          庚申: { b: '刑不成', c: 'bad', s: '庚克甲，申冲寅，时柱上下都伤。书里方干一局，就坏在年上有庚。', j: ['geng'], links: ['d.g×s.g s.z!d.z', SIX], marks: { 's.g': 'hurt', 's.z': 'hurt', 'd.g': 'bad' } },
          戊戌: { b: '官已露，减分', c: 'bad', s: '要的就是看不见的官。戊土明摆出来，就用不着去刑了。', j: ['wu'], links: [SIX], marks: { 'd.g': 'bad' } },
          乙巳: { b: '巳字填实', c: 'bad', s: '刑的是虚巳。真的巳来了，虚位被占，书里当作忌。', j: ['si'], links: 's.z~d.z', marks: { 'd.z': 'bad' } }
        }[S.put.d || ''];
      } },
    wu({ t: '金神', c: 'w2', all: ['', 'huo', 'shui'], w: '甲日见癸酉、己巳、乙丑时，叫金神，像一块生铁。拖进火里，再拖进水里。',
      tu: P('di', 'M0 202H360') + '<g class="lu">' + P('yan', 'M78 62Q66 48 76 34T72 12') + P('zhuan', 'M34 202V112Q34 66 78 66T122 112V202Z') + P('kou', 'M50 190V126Q50 88 78 88T106 126V190Z') + P('huo h1', 'M58 190Q48 158 68 138Q68 152 76 154Q72 128 90 112Q88 138 98 150Q110 168 98 190Z') + P('huo h2', 'M70 190Q62 172 78 156Q80 168 86 168Q94 178 86 190Z') + '</g>' +
        '<g class="gang">' + P('shui', 'M244 132H328L320 202H252Z') + P('bo', 'M245 138Q255 130 265 138T286 138T307 138T327 138') + P('kou2', 'M238 122H334M242 122L252 202H320L330 122') + '</g><text class="ming" x="78" y="219">火乡</text><text class="ming" x="286" y="219">水乡</text>' +
        '<g class="tuo jin" role="button" tabindex="0" aria-label="金神"><g class="dou"><g class="tie">' + P('tie-b', 'M-28 12L-22 -10H20L28 12Z') + P('tie-l', 'M-22 -10L-15 -17H26L20 -10M26 -17L34 4L28 12') + '<text y="2">金</text></g><g class="jian">' + P('jian-b', 'M-5 4V-56L0 -66L5 -56V4Z') + P('jian-l', 'M0 2V-54') + P('jian-h', 'M-13 5H13M0 5V23') + '</g><g class="lie2">' + P('lie', 'M-4 -12L4 -3L-5 4L2 12') + '</g></g><rect class="hit" x="-38" y="-32" width="76" height="60"/></g>',
      jian: function (svg, get, set) { return [tuo(svg, '.jin', { '': [180, 190], huo: [78, 162], shui: [286, 166] }, get, set)]; },
      duan: function (s) {
        return s === 'huo' ? { b: '火炼成器', c: 'good', s: '生铁进炉，才成得了器。柱里有火，或者运走火乡，都算。', j: ['huo'] }
          : s === 'shui' ? { b: '遇水成祸', c: 'bad', s: '水一来，炼它的火就灭了，硬脾气没人管。', j: ['shui'] }
          : { b: '性硬，要人管', c: '', s: '金神是破败之神，原样摆着不好用。', j: ['jin'] };
      } }),
    { t: '魁罡', w: '庚辰日是魁罡，喜欢同类成堆。给空着的月柱、时柱放字。', note: '书里没有例盘，这一局是补的。',
      pan: { zhu: ['庚申', '', '庚辰', ''], tray: [{ t: '庚辰', to: 'y', lab: '月' }, { t: '庚辰', to: 's', lab: '时' }, { t: '丁丑', to: 's', lab: '时' }, { t: '丙戌', to: 's', lab: '时' }], di: true },
      duan: function (S) {
        var y = S.put.y, s = S.put.s || '', m = { 'r.z': 'good' };
        if (y) m['y.z'] = 'good';
        if (s === '丁丑') return { b: '怕官露', c: 'bad', s: '丁是庚的正官。别的格盼官，魁罡性子硬，不受人管。', j: ['guan'], links: 's.g×r.g', marks: { 's.g': 'bad' } };
        if (s === '丙戌') return { b: '怕冲', c: 'bad', s: '戌冲辰，丙火又来克庚，日柱上下都不得安。' + (y ? '月上多一个辰也救不了。' : ''), j: ['chongk'], links: 's.g×r.g r.z!s.z', marks: { 's.g': 'bad', 'r.z': 'hurt' } };
        if (s) m['s.z'] = 'good';
        return y || s ? { b: '叠叠相逢，掌权', c: 'good', s: '又来' + (y && s ? '两' : '一') + '个庚辰，全是自己人，气势越堆越大。', j: ['die'], links: '', marks: m }
          : { b: '魁罡独一位', c: '', s: '辰是地魁，戌是天罡。壬辰、庚戌、庚辰、戊戌四日才算。', j: ['kui'], links: '', marks: m };
      } }
  ];

  function sub(i) { var o = {}; Object.keys(ju).forEach(function (k) { o[k] = { at: ju[k].at, q: ju[k].q }; if (ju[k].go[0] === i) o[k].go = [0, ju[k].go[1]]; }); return o; }
  var bu = ti.map(function (x, i) { return x.init ? x : G.zhuTai({ zhi: ZHI, ju: sub(i), ti: [x] }); });

  G.def('126', {
    zhi: ZHI, ju: ju,
    init: function (el, api) {
      var cur;
      el.innerHTML = '<div class="t-tabs"></div><div class="t-host"></div>';
      function open(i, v) {
        el.firstChild.innerHTML = api.tabs(ti.map(function (x) { return x.t; }), i, 'data-k');
        el.lastChild.innerHTML = '<div></div>';
        cur = bu[i].init(el.lastChild.firstChild, api);
        if (v !== undefined) cur.go([0, v]);
      }
      el.addEventListener('click', function (e) { var b = e.target.closest('[data-k]'), i; if (b) { i = +b.getAttribute('data-k'); open(i); el.querySelector('[data-k="' + i + '"]').focus({ preventScroll: true }); } });
      open(0);
      return { go: function (v) { open(v[0], v[1]); } };
    },
    test: function (ok, text) {
      bu.forEach(function (b) { b.test(ok, text); });
      Object.keys(ju).forEach(function (k) { var g = ju[k].go, b = bu[g[0]]; if (b.dian) ok((b.dian(g[1]) || []).indexOf(k) >= 0, k + ' 去处不点亮本句'); });
      ok(ba.shishen('丙', '癸') === '正官' && ba.cang('子')[0] === '癸' && ba.chong('午', '子') && ba.liuhe('午', '未'), '倒冲不合');
      ok(ba.shishen('癸', '戊') === '正官' && ba.cang('巳').indexOf('戊') >= 0 && ba.xing('寅', '巳') && ba.he5('戊', '癸'), '刑合不合');
      ok(ba.okPan(['庚寅', '壬午', '丙戌', '戊戌']) === '' && ba.shishen('庚', '丁') === '正官', '例盘不合');
      ['癸酉', '己巳', '乙丑'].forEach(function (z) { ok(ba.shi('甲', z[1]) === z[0], '金神三时当合甲日 ' + z); });
    }
  });
})();
