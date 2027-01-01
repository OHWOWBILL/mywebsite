/* 052 流年通天赋 · 命盘是一座宅子，流年的煞是上门的客。
   客进哪间屋，哪间屋有事（题 0）；同来的是谁，应法就变（题 1）；换个主人，同一位客吉凶倒过来（题 2）。
   s = { t 题, k 手上这位客, z 在哪间（'' 在外头）, g 题 1 里先到的那位 } */
(function () {
  'use strict';
  var ju = {
    guanm: { at: '052-002', q: '血刃官符公事起', go: [0, 'guan', 'ming'] },
    guanx: { at: '052-008', q: '官符如到兄弟之宫，讼连眷属', go: [0, 'guan', 'xiong'] },
    guant: { at: '052-009', q: '官符占田宅宫，主兄弟之讼', go: [0, 'guan', 'tian'] },
    qingm: { at: '052-002', q: '擎天游奕，则顿涉生灾', go: [0, 'qing', 'ming'] },
    qingq: { at: '052-008', q: '擎天临于妻位，骨肉相刑', go: [0, 'qing', 'qi'] },
    jiem:  { at: '052-007', q: '值劫煞，须防盗贼', go: [0, 'jie', 'ming'] },
    jiec:  { at: '052-008', q: '火煞劫煞临用财，尤防暗损', go: [0, 'jie', 'cai'] },
    ma:    { at: '052-008', q: '马到迁移逢紫气，千里称人心', go: [0, 'ma', 'qian'] },
    luan:  { at: '052-004', q: '红鸾，主人事无喜则生灾', go: [1, '', '', 'luan'] },
    xi:    { at: '052-006', q: '天喜，主有孕，无则主有脓血之灾', go: [1, '', '', 'xi'] },
    zhuan: { at: '052-003', q: '红鸾乃非吉曜，天喜亦是凶星，遇吉则吉，逢凶作凶', go: [1, 'ji', 'tang', 'luan'] },
    fan:   { at: '052-002', q: '黄幡豹尾到限，则连绵有疾', go: [1, '', '', 'bao'] },
    bao:   { at: '052-008', q: '豹尾若逢金木救，险处生祥', go: [1, 'jin', 'tang', 'bao'] },
    huang: { at: '052-008', q: '黄幡怕与火罗并', go: [1, 'huo', 'tang', 'fan'] },
    muqi:  { at: '052-005', q: '木气虽为吉曜，土命则必生灾', go: [2, 'muqi', 'tu'] },
    tuji:  { at: '052-005', q: '土计本是凶神，木命反能降福', go: [2, 'tuji', 'mu'] }
  };
  /* 客：名、五行（星才有） */
  var KE = {
    guan: { n: '官符' }, qing: { n: '擎天' }, jie: { n: '劫煞' }, ma: { n: '驿马' },
    ji: { n: '吉星', z: '吉', x: '木' }, xiong: { n: '凶星', z: '凶', x: '火' },
    jin: { n: '金', z: '金', x: '金' }, mu: { n: '木', z: '木', x: '木' }, huo: { n: '火', z: '火', x: '火' }, luo: { n: '罗', z: '罗', x: '火' },
    muqi: { n: '木气', z: '木', x: '木' }, tuji: { n: '土计', z: '土', x: '土' }
  };
  var XIAN = { luan: '红鸾', xi: '天喜', bao: '豹尾', fan: '黄幡' };
  /* 屋：x y w h，客的坐处，屋名 */
  var WU = [
    { ming: [124, 52, 92, 126, '命限'], qi: [34, 52, 90, 63, '妻妾'], xiong: [34, 115, 90, 63, '兄弟'], cai: [216, 52, 66, 63, '财帛'], tian: [216, 115, 66, 63, '田宅'], qian: [286, 76, 74, 102, '迁移'] },
    { tang: [60, 30, 240, 148, ''] },
    { mu: [22, 58, 142, 120, '木命'], tu: [196, 58, 142, 120, '土命'] }
  ];
  /* 断：字、吉凶、结论、理、句 */
  var D = [
    { 'guan ming': ['讼', -1, '自己吃官司', '官符管的是公文官司。落在命限，事情就找到本人头上。', 'guanm'],
      'guan xiong': ['讼', -1, '牵连兄弟', '同是官符，换一间屋，官司就从兄弟身上起，还连着家里人。', 'guanx'],
      'guan tian': ['讼', -1, '争的是家产', '进了田宅，兄弟之间为房产田地相争。', 'guant'],
      'qing ming': ['灾', -1, '忽然生灾', '擎天到限，事来得突然。', 'qingm'],
      'qing qi': ['刑', -1, '夫妻相伤', '落在妻位，伤的是枕边人。', 'qingq'],
      'jie ming': ['盗', -1, '防盗贼', '劫煞管抢夺。落在命限，自己要当心。', 'jiem'],
      'jie cai': ['耗', -1, '暗里破财', '落在财帛，钱不知不觉少掉。', 'jiec'],
      'ma qian': ['利', 1, '出门称心', '马本来就爱跑，进迁移正对路。书里还要同宫有紫气。', 'ma'] },
    { luan: ['灾', -1, '无喜反生灾', '红鸾只说要动人事。没有喜事来应，就应成灾。', 'luan'],
      'luan ji': ['喜', 1, '遇吉则吉', '同来的是吉星，红鸾才是喜。', 'zhuan'],
      'luan xiong': ['凶', -1, '逢凶作凶', '同来的是凶星，红鸾跟着它作凶。', 'zhuan'],
      xi: ['血', -1, '天喜带血光', '天喜应在生育。没有喜事，血光就应成疮毒。', 'xi'],
      'xi ji': ['喜', 1, '遇吉则吉', '同来的是吉星，天喜才算喜。', 'zhuan'],
      'xi xiong': ['凶', -1, '逢凶作凶', '名字叫喜，跟了凶星照样是凶。', 'zhuan'],
      bao: ['病', -1, '连绵有疾', '豹尾独自到限，病拖得久。', 'fan'],
      'bao jin': ['祥', 1, '险处生祥', '金来同宫，就有救。', 'bao'],
      'bao mu': ['祥', 1, '险处生祥', '木来同宫，也有救。', 'bao'],
      fan: ['病', -1, '连绵有疾', '黄幡独自到限，病拖得久。', 'fan'],
      'fan huo': ['险', -1, '最怕火罗', '黄幡碰上火，险上加险。', 'huang'],
      'fan luo': ['险', -1, '最怕火罗', '黄幡碰上罗，险上加险。', 'huang'] },
    { 'muqi tu': ['灾', -1, '吉曜反生灾', '木克土。对土命的人，再好的木也是来克自己的。', 'muqi'],
      'tuji mu': ['福', 1, '凶神反降福', '木克土。对木命的人，土计伤不着他，反而送福来。', 'tuji'] }
  ];
  var T = [
    { t: '进哪间屋', w: '官符上门了。把它拖进别的屋，看是谁的事。', ke: ['guan', 'qing', 'jie', 'ma'], qi: ['guan', 'ming', ''] },
    { t: '同谁一道来', w: '红鸾已经进门。再拖一颗进来同坐，看是喜还是灾。', ke: [], qi: ['', '', 'luan'] },
    { t: '主人是谁', w: '把吉星木气送进土命家，再送进木命家。土计也试一回。', ke: ['muqi', 'tuji'], qi: ['muqi', '', ''] }
  ];
  var BAN = { luan: ['ji', 'xiong'], xi: ['ji', 'xiong'], bao: ['jin', 'mu'], fan: ['huo', 'luo'] };
  function kes(s) { return s.t === 1 ? BAN[s.g] : T[s.t].ke; }
  function duan(s) {
    if (s.t === 1) return D[1][s.g + (s.z ? ' ' + s.k : '')];
    if (!s.z) return ['', 0, '客还在门外', s.t ? '两家各住着木命和土命的人，先猜猜谁欢迎它。' : '煞没进屋，今年就没有它的事。', s.t ? 'muqi' : 'guanm'];
    return D[s.t][s.k + ' ' + s.z] || ['', 0, '书里没写', s.t ? '同类相逢，这一篇没有断语。' : '亮着窗的屋，才有这位客的断语。', s.t ? (s.k === 'muqi' ? 'muqi' : 'tuji') : { guan: 'guanm', qing: 'qingm', jie: 'jiem', ma: 'ma' }[s.k]];
  }

  function P(c, d) { return '<path class="' + c + '" d="' + d + '"/>'; }
  var TU = {
    guan: P('zhi', 'M-13 -15H9Q13 -15 13 -11V15H-9Q-13 15 -13 11Z') + P('xi', 'M-7 -8H7M-7 -2H7M-7 4H1') + '<rect class="yin" x="3" y="3" width="7" height="7"/>',
    qing: P('gan', 'M0 -4V19') + P('ren', 'M0 -20L5 -8L0 -2L-5 -8ZM5 -8C14 -10 15 1 9 6C10 0 7 -3 3 -4ZM-5 -7H-11V-4H-3Z'),
    jie: P('ren', 'M-14 8C-9 -8 4 -17 15 -17C12 -5 2 5 -9 12Z') + P('gan', 'M-9 7L-16 16M-15 4L-6 13'),
    ma: P('ma', 'M-9 18C-10 7 -3 3 -2 -2C-6 2 -11 5 -15 3C-18 1 -17 -3 -14 -6L-6 -14L-5 -20L0 -16C11 -14 16 -2 15 18Z') + P('xi', 'M1 -12C8 -8 11 0 10 10') + '<circle class="yan" cx="-5" cy="-8" r="1.5"/>'
  };
  var REN = '<g class="ren-w"><circle cy="-17" r="6"/><path d="M-10 12C-10 -2 -6 -8 0 -8S10 -2 10 12Z"/></g>';
  function ren(x, y, k) { return '<g class="ren-g" transform="translate(' + x + ' ' + y + ') scale(' + (k || 1) + ')">' + REN + '</g>'; }
  function wu(t) {
    return Object.keys(WU[t]).map(function (k) {
      var w = WU[t][k], wai = k === 'qian';
      return '<g class="wu" data-z="' + k + '"><rect class="di" x="' + w[0] + '" y="' + w[1] + '" width="' + w[2] + '" height="' + w[3] + '"/>' +
        (w[4] ? '<text class="ming" x="' + (w[0] + w[2] / 2) + '" y="' + (t === 2 ? 78 : w[1] + 14) + '">' + w[4] + '</text>' : '') + '<text class="ying"></text></g>';
    }).join('');
  }
  var WUDING = [
    P('ding', 'M14 50L46 20H270L302 50') + P('ding x', 'M52 14H264') + P('qiang', 'M34 50V178M282 50V178M124 52V178M216 52V178M34 115H124M216 115H282') +
      P('men', 'M232 178V148H266V178') + P('lu', 'M286 178H356M292 178C304 164 318 164 326 152C332 143 342 140 356 138') ,
    P('ding', 'M36 34L74 10H286L324 34') + P('qiang', 'M60 34V178M300 34V178') + P('liang', 'M60 46H300'),
    P('ding', 'M8 58L40 28H146L178 58M182 58L214 28H320L352 58') + P('qiang', 'M22 58V178M164 58V178M196 58V178M338 58V178')
  ];

  function init(el, api) {
    var s = { t: 0, k: 'guan', z: 'ming', g: '' }, built = '', moved = false, svg, held = null;
    el.innerHTML = '<div class="t-tabs"></div><p class="gt-wen"></p><div class="gt-stage"></div><div class="xuan"></div><div class="gt-jie" aria-live="polite"></div>';
    var $ = function (q) { return el.querySelector(q); }, $$ = function (q) { return [].slice.call(el.querySelectorAll(q)); };
    function home(i, n) { return [180 + (i - (n - 1) / 2) * (n > 2 ? 84 : 110), 218]; }
    function seat(z) {
      var w = WU[s.t][z];
      return s.t === 1 ? [232, 140] : s.t === 2 ? [w[0] + 40, 142] : [w[0] + w[2] / 2, w[1] + w[3] - (z === 'ming' ? 34 : 24)];
    }
    function build() {
      built = s.t + s.g;
      var a = kes(s);
      $('.t-tabs').innerHTML = api.tabs(T.map(function (t) { return t.t; }), s.t, 'data-t');
      $('.gt-wen').textContent = T[s.t].w.replace('红鸾', XIAN[s.g] || '红鸾');
      $('.xuan').innerHTML = s.t === 1 ? Object.keys(XIAN).map(function (k) { return '<button type="button" data-g="' + k + '" aria-pressed="' + (k === s.g) + '">' + XIAN[k] + '</button>'; }).join('') : '';
      $('.gt-stage').innerHTML = '<svg class="t' + s.t + '" viewBox="0 0 360 262" role="group" aria-label="宅子与来客">' + wu(s.t) + WUDING[s.t] + P('tai', 'M0 179H360') +
        (s.t === 1 ? '<g class="deng"><path class="sheng-z" d="M0 46V58"/><ellipse class="guang" cy="76" rx="44" ry="40"/><ellipse class="long" cy="76" rx="21" ry="17"/><path class="sheng-z" d="M-10 60H10M-10 92H10M0 92V104M-9 62C-15 72 -15 80 -9 90M9 62C15 72 15 80 9 90"/></g>' + ren(180, 158, 1.5) +
          '<g class="xian" transform="translate(128 140)"><rect x="-22" y="-14" width="44" height="28" rx="6"/><text>' + XIAN[s.g] + '</text></g>' : s.t === 2 ? ren(116, 162, 1.3) + ren(290, 162, 1.3) : ren(170, 126, .9)) +
        a.map(function (k) {
          var v = KE[k];
          return '<g class="ke' + (v.x ? ' wx-' + v.x : '') + '" data-k="' + k + '" role="button" tabindex="0" aria-label="' + v.n + '"><g class="dou"><circle class="hit" r="30"/>' + (v.z ? '<circle class="q" r="17"/><text class="zi">' + v.z + '</text>' : TU[k]) + (s.t === 1 ? '' : '<text class="kn" y="32">' + v.n + '</text>') + '</g></g>';
        }).join('') + '</svg>';
      svg = $('svg');
      if (!moved) svg.classList.add('hint');
      $$('.ke').forEach(bind);
    }
    function at(p) {
      var r = '';
      Object.keys(WU[s.t]).forEach(function (z) { var w = WU[s.t][z]; if (p.x >= w[0] && p.x < w[0] + w[2] && p.y >= w[1] - 30 && p.y < w[1] + w[3] + (w[1] + w[3] > 170 ? 8 : 0)) r = z; });
      return r;
    }
    function bind(g) {
      var k = g.getAttribute('data-k'), p0, q0, far;
      function pos() { var i = kes(s).indexOf(k); return s.k === k && s.z ? seat(s.z) : home(i, kes(s).length); }
      api.drag(g, {
        start: function (p) { moved = true; svg.classList.remove('hint'); p0 = p; q0 = pos(); far = 0; held = k; g.classList.add('na'); svg.appendChild(g); if (s.k !== k) { s.k = k; s.z = ''; draw(); } },
        move: function (p) {
          far = Math.max(far, Math.abs(p.x - p0.x) + Math.abs(p.y - p0.y));
          var x = Math.max(16, Math.min(344, q0[0] + p.x - p0.x)), y = Math.max(20, Math.min(232, q0[1] + p.y - p0.y)), z = at({ x: x, y: y });
          g.style.transform = 'translate(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px)';
          if (far > 6 && z !== s.z) { s.z = z; draw(); }
        },
        end: function () { held = null; g.classList.remove('na'); if (far < 7) next(k); else draw(); }
      });
      g.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); if (s.k !== k) { s.k = k; s.z = ''; } next(k); } });
    }
    /* 点一下：走到下一间有断语的屋 */
    function next(k) {
      var a = Object.keys(WU[s.t]).filter(function (z) { return s.t || D[0][k + ' ' + z]; });
      s.k = k; s.z = s.t === 1 && s.z ? '' : a[(a.indexOf(s.z) + 1) % a.length]; draw();
    }
    function draw() {
      if (built !== s.t + s.g) { build(); svg.getBoundingClientRect(); }
      var R = duan(s), c = R[1] > 0 ? 'hao' : R[1] < 0 ? 'huai' : '', a = kes(s);
      $$('.wu').forEach(function (g) {
        var z = g.getAttribute('data-z'), on = s.t === 1 || z === s.z, w = WU[s.t][z], t = g.querySelector('.ying');
        g.setAttribute('class', 'wu' + (on ? ' on ' + c : '') + (s.t === 0 && D[0][s.k + ' ' + z] ? ' you' : ''));
        t.textContent = on ? R[0] : '';
        t.setAttribute('x', s.t === 1 ? 274 : s.t === 2 ? w[0] + w[2] / 2 : w[0] + w[2] - (z === 'ming' || z === 'qian' ? w[2] / 2 : 14));
        t.setAttribute('y', s.t === 1 ? 72 : s.t === 2 ? 106 : z === 'ming' ? w[1] + 40 : z === 'qian' ? 56 : w[1] + 38);
      });
      svg.setAttribute('class', 't' + s.t + (c ? ' z-' + c : '') + (svg.classList.contains('hint') ? ' hint' : ''));
      $$('.ke').forEach(function (g) {
        var k = g.getAttribute('data-k'), q = s.k === k && s.z ? seat(s.z) : home(a.indexOf(k), a.length);
        g.classList.toggle('in', s.k === k && !!s.z);
        if (held !== k) g.style.transform = 'translate(' + q[0] + 'px,' + q[1] + 'px)';
      });
      $('.gt-jie').innerHTML = '<b class="' + ({ hao: 'good', huai: 'bad' }[c] || 'dim') + '">' + R[2] + '</b><p>' + R[3] + '</p>';
      api.light([R[4]]);
    }
    function open(t) { var q = T[t].qi; s = { t: t, k: q[0], z: q[1], g: q[2] }; draw(); }
    el.addEventListener('click', function (ev) {
      var t = ev.target.closest('[data-t]'), g = ev.target.closest('[data-g]');
      if (t) { open(+t.dataset.t); $('[data-t="' + s.t + '"]').focus({ preventScroll: true }); }
      else if (g) { s.g = g.dataset.g; s.k = s.z = ''; draw(); $('[data-g="' + s.g + '"]').focus({ preventScroll: true }); }
    });
    open(0);
    return { go: function (v) { moved = true; s = { t: v[0], k: v[1], z: v[2], g: v[3] || '' }; draw(); svg.classList.remove('hint'); } };
  }

  function test(ok) {
    D.forEach(function (d, i) { Object.keys(d).forEach(function (k) { ok(ju[d[k][4]], i + k + ' 无句'); }); });
    T.forEach(function (t, i) {
      (i === 1 ? Object.keys(BAN) : ['']).forEach(function (g) {
        (i === 1 ? BAN[g] : t.ke).forEach(function (k) { Object.keys(WU[i]).concat('').forEach(function (z) { var R = duan({ t: i, k: k, z: z, g: g }); ok(R && ju[R[4]] && KE[k], [i, g, k, z] + ' 无断'); }); });
      });
    });
    Object.keys(ju).forEach(function (k) { var g = ju[k].go, R = duan({ t: g[0], k: g[1], z: g[2], g: g[3] || '' }); ok(R[4] === k && R[0], k + ' 去处不点亮本句'); });
  }
  window.GJT.def('052', { zhi: '流年煞像来客，进哪间屋，应哪间的事。', ju: ju, init: init, test: test });
})();
