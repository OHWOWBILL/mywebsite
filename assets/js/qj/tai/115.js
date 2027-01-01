/* 115 论小儿／论小儿生时是否 · 生时记不准，拿出生时的样子反推
   一 一圈十二时，中间躺着婴孩：头朝哪方剩三个时，再看仰、侧、覆，只剩一个；二 哭声一条，前段与歌诀说法不一，只能旁证；三 小苗、印作棚、煞作风、财拆棚。
   关煞重叠已在 065。s：{ f 0北1东2南3西, z ''仰侧覆 } | { i 0四正1四生2四库 } | { c 财, k 煞 } */
(function () {
  'use strict';
  var A = '115-001', B = '115-007', Z = window.GJT.ZHI;
  var ju = {
    bei:  { at: '115-009', q: '亥子丑时头向北', go: [0, { f: 0, z: '' }] },
    dong: { at: '115-009', q: '寅卯辰人脚向西', go: [0, { f: 1, z: '' }] },
    nan:  { at: '115-010', q: '巳午未人头南向', go: [0, { f: 2, z: '' }] },
    xi:   { at: '115-010', q: '申酉戌时头顶西', go: [0, { f: 3, z: '' }] },
    yang: { at: '115-013', q: '子午卯酉面仰天', go: [0, { f: 2, z: '仰' }] },
    ce:   { at: '115-013', q: '寅申巳亥侧身眠', go: [0, { f: 1, z: '侧' }] },
    fu:   { at: '115-014', q: '辰戌丑未覆下生', go: [0, { f: 3, z: '覆' }] },
    q0:   { at: B, q: '易产易育，顶正声清', go: [1, { i: 0 }] },
    s0:   { at: '115-016', q: '难产易胎多疾厄，夜啼惊恐不堪闻', go: [1, { i: 0 }] },
    q1:   { at: B, q: '主人物丰满，声粗性急', go: [1, { i: 1 }] },
    s1:   { at: '115-018', q: '啼声缓缓发鬓增', go: [1, { i: 1 }] },
    q2:   { at: B, q: '背父下生，夜啼日吵', go: [1, { i: 2 }] },
    s2:   { at: '115-019', q: '生下之时父不知', go: [1, { i: 2 }] },
    yin:  { at: A, q: '大要身旺，最喜印绶生之', go: [2, {}] },
    cai:  { at: A, q: '无财克之，则易生灾少', go: [2, { c: 1 }] },
    sha:  { at: A, q: '不要官星七煞羊刃伤官太旺', go: [2, { k: 1 }] },
    huai: { at: A, q: '此为生煞坏印之祸也', go: [2, { c: 1, k: 1 }] }
  };
  function P(c, d) { return '<path class="' + c + '" d="' + d + '"/>'; }
  function X(c, x, y, t) { return '<text class="' + c + '" x="' + x + '" y="' + y + '">' + t + '</text>'; }
  function G(x, y, g, c, k) { return '<g transform="translate(' + x + ' ' + y + ')' + (k ? ' scale(' + k + ')' : '') + '"><g class="' + (c || '') + '">' + g + '</g></g>'; }
  /* 骨架：小题、问句、一幅 svg、结果。每题 { t, w, s 起局, tu() 画, on(K) 接手, draw(K) 换样, duan(s) 断 } */
  function tai(ti, H) {
    return function (el, api) {
      var n = 0, built = -1, K = { s: Object.assign({}, ti[0].s), api: api };
      el.innerHTML = '<div class="t"></div><p class="gt-wen"></p><div class="gt-stage"><svg viewBox="0 0 360 ' + H + '" role="group"></svg></div><div class="gt-jie" aria-live="polite"></div>';
      var $ = K.$ = function (q) { return el.querySelector(q); }, svg = K.svg = $('svg');
      K.$$ = function (q) { return [].slice.call(el.querySelectorAll(q)); };
      K.set = function (o) { svg.classList.remove('hint'); if (Object.keys(o).some(function (k) { return K.s[k] !== o[k]; })) { Object.assign(K.s, o); draw(); } };
      function key(g, f) {
        g.setAttribute('role', 'button'); g.setAttribute('tabindex', 0);
        g.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); f(); } });
      }
      /* 可拖可点：内层 .m 跟手，放手叫 drop(落点, 位移)，没动算点 tap() */
      K.tuo = function (g, drop, tap) {
        var m = g.querySelector('.m') || g, p0, far;
        api.drag(g, {
          start: function (p) { p0 = p; far = 0; g.classList.add('na'); svg.classList.remove('hint'); },
          move: function (p) { var x = p.x - p0.x, y = p.y - p0.y; far = Math.max(far, Math.abs(x) + Math.abs(y)); if (drop) m.setAttribute('transform', 'translate(' + x.toFixed(1) + ' ' + y.toFixed(1) + ')'); },
          end: function (p, e) {
            g.classList.remove('na'); if (drop) m.removeAttribute('transform');
            if (e.type === 'pointercancel') return;
            if (far < 7) { if (tap) tap(); } else if (drop) drop(p, far);
          }
        });
        if (tap) key(g, tap);
      };
      /* 沿一串停处拖：at 是 [[x,y]…]，走到哪停处 set(第几) 就叫哪 */
      K.gui = function (g, at, get, set) {
        var p0, o, far;
        function zuo(x, y) { g.style.transform = 'translate(' + x + 'px,' + y + 'px)'; }
        K.seat = function () { if (!g.classList.contains('na')) zuo(at[get()][0], at[get()][1]); };
        function next() { set((get() + 1) % at.length); K.seat(); }
        api.drag(g, {
          start: function (p) { p0 = p; o = at[get()]; far = 0; svg.classList.remove('hint'); },
          move: function (p) {
            far = Math.max(far, Math.abs(p.x - p0.x)); if (far < 5) return;
            g.classList.add('na');
            var x = Math.max(at[0][0], Math.min(at[at.length - 1][0], o[0] + p.x - p0.x)), i = 0, k;
            at.forEach(function (a, j) { if (Math.abs(a[0] - x) < Math.abs(at[i][0] - x)) i = j; });
            k = at[i][0] <= x ? Math.min(i, at.length - 2) : i - 1;
            zuo(x, at[k][1] + (at[k + 1][1] - at[k][1]) * (x - at[k][0]) / (at[k + 1][0] - at[k][0])); set(i);
          },
          end: function () { g.classList.remove('na'); if (far < 5) next(); else K.seat(); }
        });
        key(g, next); K.seat();
      };
      function draw() {
        var T = ti[n], R;
        if (built !== n) {
          built = n; K.seat = null;
          $('.t').innerHTML = api.tabs(ti.map(function (t) { return t.t; }), n, 'data-t');
          svg.setAttribute('class', 'hint'); svg.setAttribute('aria-label', T.t); svg.innerHTML = api.DEFS + T.tu(); T.on(K);
        }
        $('.gt-wen').textContent = T.w;
        T.draw(K); if (K.seat) K.seat(); R = T.duan(K.s);
        $('.gt-jie').innerHTML = '<b class="' + (R.c || '') + '">' + R.b + '</b>' + (R.gu ? '<span class="gt-tong">古说</span>' : '') + '<p>' + R.p + (R.tong ? '<span class="gt-tong">通用</span>' : '') + '</p>';
        api.light(R.j);
      }
      function go(v) { n = v[0]; K.s = Object.assign({}, ti[n].s, v[1]); built = -1; draw(); }
      el.addEventListener('click', function (ev) {
        var t = ev.target.closest('[data-t]');
        if (t) { go([+t.dataset.t]); $('[data-t="' + n + '"]').focus({ preventScroll: true }); }
      });
      draw();
      return { go: function (v) { go(v); svg.classList.remove('hint'); } };
    };
  }
  /* 自核：各题走遍能到的局，都有断、句都在；点原文去得到且点亮本句 */
  function he(ok, ti, ju, all) {
    all.forEach(function (L, i) { L.forEach(function (s) { var R = ti[i].duan(Object.assign({}, ti[i].s, s)); ok(R && R.b && R.p && R.j.length <= 2 && R.j.every(function (k) { return ju[k]; }), i + JSON.stringify(s) + ' 缺断或缺句'); }); });
    Object.keys(ju).forEach(function (k) { var g = ju[k].go; ok(ti[g[0]].duan(Object.assign({}, ti[g[0]].s, g[1])).j.indexOf(k) >= 0, k + ' 去处不点亮本句'); });
  }
  /* 盘：子在下为北，午在上为南，卯左东，酉右西 */
  var CX = 180, CY = 142, FANG = [['北', '亥子丑', 'bei'], ['东', '寅卯辰', 'dong'], ['南', '巳午未', 'nan'], ['西', '申酉戌', 'xi']], ZI = { 仰: ['子午卯酉', 'yang'], 侧: ['寅申巳亥', 'ce'], 覆: ['辰戌丑未', 'fu'] };
  function jiao(f, z) { return FANG[f][1].split('').filter(function (c) { return !z || ZI[z][0].indexOf(c) >= 0; }); }
  function shan(i, r0, r1) {
    function p(r, d) { var a = (90 + i * 30 + d) * Math.PI / 180; return (CX + r * Math.cos(a)).toFixed(1) + ' ' + (CY + r * Math.sin(a)).toFixed(1); }
    return 'M' + p(r1, -15) + 'A' + r1 + ' ' + r1 + ' 0 0 1 ' + p(r1, 15) + 'L' + p(r0, 15) + 'A' + r0 + ' ' + r0 + ' 0 0 0 ' + p(r0, -15) + 'Z';
  }
  function pan() { return Z.split('').map(function (c, i) { var a = (90 + i * 30) * Math.PI / 180; return '<g class="shi" data-c="' + c + '" aria-label="' + c + '时">' + P('sh', shan(i, 92, 134)) + X('zi', (CX + 113 * Math.cos(a)).toFixed(1), (CY + 113 * Math.sin(a)).toFixed(1), c) + '</g>'; }).join(''); }
  function liang(K, a, b) { K.$$('.shi').forEach(function (g) { g.classList.toggle('mid', a.indexOf(g.dataset.c) >= 0); g.classList.toggle('on', b.indexOf(g.dataset.c) >= 0); }); }
  /* 婴孩：头朝上画，身长约 130 */
  var BAO = P('beiz', 'M-26 -14C-32 20 -24 62 0 66C24 62 32 20 26 -14Z'), TAI = {
    仰: BAO + P('beix', 'M-25 4C-8 14 10 10 27 -2M-27 26C-8 36 12 32 27 20') + '<circle class="tou" cy="-36" r="25"/>' + P('fa', 'M-9 -58C-4 -70 8 -68 6 -60C10 -58 2 -54 -9 -58Z') + P('mian', 'M-10 -38V-35M10 -38V-35M-6 -25Q0 -20 6 -25') + P('sai', 'M-17 -29h5M12 -29h5'),
    侧: P('beiz', 'M-12 -14C-26 10 -30 44 -10 64C10 66 24 46 18 26C14 10 16 -4 10 -14Z') + P('beix', 'M-22 12C-8 18 6 14 16 6M-27 36C-10 40 8 36 20 28') + P('tou', 'M-20 -44C-16 -66 22 -66 24 -40C24 -34 30 -32 29 -28C28 -26 24 -26 24 -24C22 -12 -2 -8 -14 -20C-20 -26 -22 -34 -20 -44Z') + P('fa', 'M-20 -42C-18 -66 14 -66 18 -54C4 -56 -6 -46 -8 -30C-14 -28 -20 -32 -20 -42Z') + P('mian', 'M13 -40V-36M18 -22Q21 -21 23 -23M-2 -34a4 5 0 1 0 1 7'),
    覆: BAO + P('beix', 'M0 -12V60M-25 10C-14 20 -6 22 0 22M25 10C14 20 6 22 0 22') + '<circle class="tou" cy="-36" r="25"/>' + P('fa', 'M-25 -38C-25 -70 25 -70 25 -38C25 -24 12 -16 0 -16S-25 -24 -25 -38Z') + P('xuanw', 'M0 -42a5 5 0 1 1 -5 5a9 9 0 1 1 9 9')
  };
  /* 哭声：清、惊、粗、缓、吵 */
  function bo(n, h, k) { var d = 'M0 0', w = 104 / n, i; for (i = 0; i < n; i++) { var s = i % 2 ? 1 : -1, g = h * (k === 'luan' ? [1, .5, .8, .35][i % 4] : 1); d += k === 'jian' || k === 'luan' ? 'l' + w / 2 + ' ' + s * g + 'l' + w / 2 + ' ' + -s * g : 'q' + w / 2 + ' ' + s * g * 2 + ' ' + w + ' 0'; } return d; }
  var ZU = [
    { c: '子午卯酉', a: bo(8, 9), b: bo(13, 26, 'luan'), ba: '好带', bb: '难产惊哭', jie: '两段说反了', p: '前一段说容易生、哭声清，后面歌诀却说难产、夜里惊哭。这一条定不了时辰。', j: ['q0', 's0'] },
    { c: '寅申巳亥', a: bo(8, 24, 'jian'), b: bo(3, 9), ba: '声粗', bb: '声缓', jie: '两段说反了', p: '前一段说哭声粗、性子急，歌诀却说啼声缓缓。只能拿来作旁证。', j: ['q1', 's1'] },
    { c: '辰戌丑未', a: bo(10, 22, 'luan'), b: '', ba: '日夜吵', bb: '父不在旁', jie: '两段合得上', p: '一段说背着父亲生，一段说父亲不知道，是一回事。两处都合，才稍微可信。', j: ['q2', 's2'] }
  ];
  var ti = [
    { t: '头和脸', w: '拖婴孩的头转方向，剩三个时辰；再点右边的睡相，只剩一个。', s: { f: 0, z: '' },
      tu: function () {
        return pan() + '<g class="ying tuo" aria-label="婴孩"><g class="dou" style="--dx:10px;--dy:0"><circle class="hit" r="88"/>' + Object.keys(TAI).map(function (k) { return '<g class="tai t-' + k + '">' + TAI[k] + '</g>'; }).join('') + '</g></g>' +
          Object.keys(ZI).map(function (k, i) { return '<g class="xuan" data-z="' + k + '" aria-label="' + k + '"><rect class="hit" x="316" y="' + (168 + i * 42 - 21) + '" width="44" height="42"/><text x="340" y="' + (168 + i * 42) + '">' + k + '</text></g>'; }).join('');
      },
      on: function (K) {
        var g = K.$('.ying'), ang, a0, p0, far, zs = ['仰', '侧', '覆'];
        K.du = [180, 270, 0, 90][K.s.f]; K.tuozhe = false;
        K.zhuan = function (d) { g.style.transform = 'translate(' + CX + 'px,' + CY + 'px) rotate(' + d + 'deg)'; };
        function jd(p) { return Math.atan2(p.x - CX, CY - p.y) * 180 / Math.PI; }
        function fan() { K.set({ z: zs[(zs.indexOf(K.s.z) + 1) % 3] }); }
        K.api.drag(g, {
          start: function (p) { a0 = jd(p); ang = K.du; p0 = p; far = 0; K.svg.classList.remove('hint'); },
          move: function (p) {
            far = Math.max(far, Math.hypot(p.x - p0.x, p.y - p0.y)); if (far < 6) return;
            K.tuozhe = true; g.classList.add('na');
            var b = jd(p), d = ((b - a0 + 540) % 360) - 180; a0 = b; ang += d; K.zhuan(ang);
            var q = ((Math.round(ang / 90) % 4) + 4) % 4; K.du = Math.round(ang / 90) * 90; K.set({ f: [2, 3, 0, 1][q] });
          },
          end: function () { K.tuozhe = false; g.classList.remove('na'); if (far < 6) fan(); else K.zhuan(K.du); }
        });
        g.setAttribute('role', 'button'); g.setAttribute('tabindex', 0);
        g.addEventListener('keydown', function (e) {
          if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); fan(); }
          else if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); var r = e.key === 'ArrowRight' ? 1 : -1; K.du += 90 * r; K.set({ f: (K.s.f + r + 4) % 4 }); }
        });
        K.$$('.xuan').forEach(function (x) { K.tuo(x, null, function () { K.set({ z: K.s.z === x.dataset.z ? '' : x.dataset.z }); }); });
      },
      draw: function (K) {
        var s = K.s;
        if (!K.tuozhe) K.zhuan(K.du);
        K.$$('.tai').forEach(function (g) { g.classList.toggle('on', g.classList.contains('t-' + (s.z || '仰'))); }); K.$('.ying').classList.toggle('weid', !s.z);
        K.$$('.xuan').forEach(function (g) { g.classList.toggle('on', g.dataset.z === s.z); g.setAttribute('aria-pressed', g.dataset.z === s.z); });
        liang(K, jiao(s.f, ''), s.z ? jiao(s.f, s.z) : []);
      },
      duan: function (s) {
        var F = FANG[s.f], h = jiao(s.f, s.z);
        return s.z ? { b: '只剩' + h[0] + '时', gu: 1, p: '头朝' + F[0] + '定出' + F[1] + '，' + { 仰: '脸朝上', 侧: '侧着身', 覆: '背朝上' }[s.z] + '定出' + ZI[s.z][0] + '，两边都有的只有' + h[0] + '。', j: [F[2], ZI[s.z][1]] }
          : { b: '头朝' + F[0] + '，剩三个时', gu: 1, p: F[1] + '三个时辰都在这一方' + (s.f === 1 ? '。脚向西，头就在东' : '') + '。还要再看一样，才分得开。', j: [F[2]] };
      } },
    { t: '哭声靠得住吗', w: '点盘上一个时辰。左边是前一段的说法，右边是歌诀，看合不合。', s: { i: 0 },
      tu: function () { return pan() + P('ge', 'M180 72V212') + '<g class="lr">' + P('bo a', '') + P('bo b', '') + X('ming la', 140, 176, '') + X('ming lb', 220, 176, '') + '</g>' + X('ming', 140, 92, '前段') + X('ming', 220, 92, '歌诀'); },
      on: function (K) { K.$$('.shi').forEach(function (g) { K.tuo(g, null, function () { K.set({ i: ZU.findIndex(function (z) { return z.c.indexOf(g.dataset.c) >= 0; }) }); }); }); },
      draw: function (K) { var z = ZU[K.s.i]; liang(K, [], z.c); K.$('.a').setAttribute('d', z.a); K.$('.b').setAttribute('d', z.b || 'M0 0H104'); K.$('.b').classList.toggle('wu', !z.b); K.$('.la').textContent = z.ba; K.$('.lb').textContent = z.bb; K.svg.classList.toggle('hebu', K.s.i < 2); },
      duan: function (s) { var z = ZU[s.i]; return { c: s.i < 2 ? 'bad' : 'good', gu: 1, b: z.jie, p: z.p, j: z.j }; } },
    { t: '护苗的棚', w: '小儿像棵苗，印是棚。先把煞拖上来，再拖财。', s: { c: 0, k: 0 },
      tu: function () {
        return P('di', 'M16 222H344') + '<g class="feng">' + P('fengl', 'M8 92H74C92 92 92 70 78 72M4 116H100C120 116 120 142 104 138M14 140H62') + '</g>' +
          '<g class="miao">' + P('jing', 'M180 222C180 200 183 186 180 166') + P('ye', 'M180 168C152 166 146 148 148 138C168 138 180 150 180 168ZM180 176C206 174 214 158 214 148C194 146 180 158 180 176Z') + '</g>' +
          '<g class="peng">' + P('mu', 'M110 222V104H118V222ZM242 222V104H250V222Z') + '<g class="ding2">' + P('cao', 'M88 108C120 98 150 84 180 62C210 84 240 98 272 108Z') + P('caox', 'M180 64V104M150 84L142 104M210 84L218 104M120 98L112 106M240 98L248 106') + X('zi', 180, 92, '印') + '</g></g>' +
          '<g class="chui">' + P('bing', 'M262 42L306 20L309 26L266 50Z') + P('chuit', 'M248 34L264 26L276 54L260 62Z') + '</g>' +
          [['k', '煞', 140, 1], ['c', '财', 220]].map(function (a) { return '<g class="pai tuo" data-k="' + a[0] + '" aria-label="' + a[1] + '"><g class="m"><g class="' + (a[3] ? 'dou' : '') + '"><rect class="hit" x="' + (a[2] - 38) + '" y="226" width="76" height="52"/><rect class="ka" x="' + (a[2] - 20) + '" y="233" width="40" height="40" rx="5"/>' + X('zi', a[2], 254, a[1]) + '</g></g></g>'; }).join('');
      },
      on: function (K) { K.$$('.pai').forEach(function (g) { var k = g.dataset.k; K.tuo(g, function (p) { var o = {}; o[k] = p.y < 222 ? 1 : 0; K.set(o); }, function () { var o = {}; o[k] = 1 - K.s[k]; K.set(o); }); }); },
      draw: function (K) { var s = K.s; K.$$('.pai').forEach(function (g) { g.classList.toggle('on', !!s[g.dataset.k]); }); K.svg.classList.toggle('ta', !!s.c); K.svg.classList.toggle('gua', !!s.k); },
      duan: function (s) { return s.c ? s.k ? { c: 'bad', gu: 1, b: '棚倒风来，险', p: '财坏了印，又去生煞，两头都是它。书里举的那个例子，就坏在这里。', j: ['huai'] } : { c: 'bad', gu: 1, b: '棚没了', p: '财克印，护身的先倒。眼下没风，苗也经不起一点事。', j: ['cai'] } : s.k ? { gu: 1, b: '有棚，顶得住', p: '煞来了，先被印接过去，再生到身上。煞太旺，仍然要当心。', j: ['sha'], tong: 1 } : { c: 'good', gu: 1, b: '有印护着，易养', p: '小儿的命先看身旺不旺，有没有印来生。', j: ['yin'] }; } }
  ];
  window.GJT.def('115', { zhi: '生时记不准，就拿出生时的样子反推回去。', ju: ju, init: tai(ti, 280), test: function (ok) {
    var a = [], seen = '';
    [0, 1, 2, 3].forEach(function (f) { ['', '仰', '侧', '覆'].forEach(function (z) { a.push({ f: f, z: z }); var h = jiao(f, z); ok(h.length === (z ? 1 : 3), FANG[f][0] + z + ' 剩 ' + h.length); if (z) seen += h[0]; }); });
    ok(seen.split('').sort().join('') === Z.split('').sort().join(''), '四方乘三相，十二时各得一次');
    he(ok, ti, ju, [a, [{ i: 0 }, { i: 1 }, { i: 2 }], [[0, 0], [0, 1], [1, 0], [1, 1]].map(function (v) { return { c: v[0], k: v[1] }; })]);
  } });
})();
