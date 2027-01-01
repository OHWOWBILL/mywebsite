// kit: yan
/* 102 捷驰千里马 · 中和为贵：五样东西，各有盛弱。生它、克它都只有刚好那一下成器。
   局 S = { z: 五行, w: 1 盛|0 弱, k: -2 生它的多 -1 有生 0 无 1 有克 2 克它的多 }。画的是物象，不另下断。 */
(function () {
  'use strict';
  var G = window.GJT, A = '102-004', B = '102-006';
  var SH = { 木: '水', 火: '木', 土: '火', 金: '土', 水: '金' }, KE = { 木: '金', 火: '水', 土: '木', 金: '火', 水: '土' };
  var MING = { 木: ['木弱', '木盛'], 水: ['水浅', '水多'], 火: ['火弱', '火炎'], 金: ['金弱', '金盛'], 土: ['土薄', '土厚'] };

  /* ───── 画 ───── */
  function g(wx, d, x, y, s, r) { return '<g class="wx-' + wx + '" transform="translate(' + x + ' ' + y + ')' + (r ? 'rotate(' + r + ')' : '') + (s && s !== 1 ? 'scale(' + s + ')' : '') + '">' + d + '</g>'; }
  function p(d, c) { return '<path d="' + d + '"' + (c ? ' class="' + c + '"' : '') + '/>'; }
  var DI = 186;
  function shu(x, s, r) { return g('木', p('M-7 0C-4 -30 -5 -50 -6 -70M7 0C5 -30 5 -50 6 -70M0 -62L-22 -84M1 -66L20 -92') + p('M-30 -70C-58 -70 -60 -104 -36 -108C-38 -136 -2 -148 8 -130C32 -142 54 -120 42 -102C62 -92 50 -66 28 -70C14 -58 -12 -58 -30 -70Z', 'shi'), x, DI, s, r); }
  function luan(x) { return g('木', p('M-36 -92C-52 -100 -50 -124 -32 -122M10 -132C2 -156 30 -160 34 -142M46 -104C66 -112 74 -88 56 -80M-24 -60C-42 -52 -52 -62 -50 -74M30 -66C40 -50 58 -56 54 -70M-8 -96C2 -108 16 -100 10 -88'), x, DI, 1.1); }
  function miao(x, s, r, ye) { return g('木', p('M0 0C2 -18 -2 -34 0 -52') + (ye ? p('M0 -30C-20 -32 -26 -46 -26 -52C-10 -52 0 -44 0 -30ZM0 -42C16 -44 24 -58 24 -66C8 -64 0 -56 0 -42Z', 'shi') : p('M0 -34C-12 -34 -16 -24 -18 -16M0 -50C12 -50 16 -40 18 -30')), x, DI, s, r); }
  function zhuang(x, s) { return g('木', p('M-16 0L-12 -24H12L16 0') + '<ellipse cx="0" cy="-24" rx="12" ry="4"/>', x, DI, s); }
  function fang() { return g('木', p('M-62 0V-74M62 0V-74M-70 0H-54M54 0H70', 'cu') + p('M-84 -74H84', 'cu') + p('M-84 -76L0 -128L84 -76M0 -128V-74M-40 -102V-74M40 -102V-74'), 170, DI); }
  function fu(x, y, s, r) { return g('金', p('M0 0L0 -64', 'bing') + p('M-5 -58H5C14 -60 20 -66 24 -72C34 -60 34 -42 24 -30C20 -36 14 -42 5 -44H-5Z', 'shi'), x, y, s, r); }
  function lang(x0, x1, y, n) {
    for (var s = '', i = 0; i < n; i++) { s += 'M' + x0 + ' ' + (y + i * 13); for (var x = x0; x < x1 - 1; x += 24) s += 'q6 -9 12 0t12 0'; }
    return g('水', p(s), 0, 0);
  }
  function di(x, s, d) { return g('土', p('M-34 0L-14 -52H14L34 0Z', 'shi') + p('M-20 -18H-6M4 -18H20M-12 -36H10'), x, d || DI, s); }
  function qiu(rx, h, c) { return g('土', p('M' + -rx + ' 0C' + -rx * .6 + ' ' + -h * 1.3 + ' ' + rx * .6 + ' ' + -h * 1.3 + ' ' + rx + ' 0Z', 'shi') + (c || ''), 170, DI); }
  function lie(d) { return p(d || 'M-30 0L-24 -18L-34 -30M10 0L4 -22L16 -36M46 0L42 -14'); }
  function yan(x, y, s) { return g('火', p('M0 0C-24 -5 -24 -30 -9 -46C-8 -34 2 -36 0 -62C20 -46 27 -10 0 0Z', 'shi') + p('M0 -4C-8 -10 -5 -20 2 -28C8 -18 9 -9 0 -4'), x, y, s); }
  function chai(x, y, s) { return g('木', p('M-34 -4L30 -16M-30 -16L34 -4', 'cu'), x, y, s); }
  function yanqi(x, y) { return '<g class="hui">' + p('M' + x + ' ' + y + 'c-10 -12 10 -20 0 -34c-8 -12 8 -18 2 -30') + '</g>'; }
  function kuang(x, y, s) { return g('金', p('M-38 0L-46 -26L-20 -54L18 -58L44 -32L38 0Z', 'shi') + p('M-46 -26L-12 -30L18 -58M-12 -30L-4 0M-12 -30L44 -32'), x, y, s); }
  function jian(x, y) { return g('金', p('M0 -148L8 -134V-34H-8V-134Z', 'shi') + p('M0 -140V-34') + p('M-24 -34H24', 'cu') + p('M-4 -32V-8H4V-32') + '<circle cx="0" cy="-3" r="5"/>', x, y); }
  function rong(w) { return g('金', p('M' + -w + ' 0C' + -w * 1.1 + ' -14 ' + -w * .6 + ' -12 ' + -w * .4 + ' -18C' + -w * .1 + ' -26 ' + w * .2 + ' -10 ' + w * .5 + ' -16C' + w * .8 + ' -20 ' + w * 1.1 + ' -8 ' + w + ' 0Z', 'shi'), 170, DI); }
  function shi(x, y, s) { return g('金', p('M-26 0L-30 -20L-8 -36L20 -30L30 -6L26 0Z', 'shi') + p('M-30 -20L-4 -18L20 -30M-4 -18L0 0'), x, y, s); }
  function he(x, s) { return g('木', p('M0 0V-44M0 -10C-10 -14 -14 -24 -14 -30M0 -16C10 -20 14 -30 14 -36M0 -44C-6 -50 -5 -58 0 -62C5 -58 6 -50 0 -44ZM0 -40C-9 -42 -10 -50 -9 -54M0 -40C9 -42 10 -50 9 -54'), x, DI, s); }
  function ding(y) { return p('M-52 -62H52M-46 -62C-50 -22 -30 -12 0 -12C30 -12 50 -22 46 -62M-34 -17L-42 14M34 -17L42 14M-40 -62V-78H-26V-62M26 -62V-78H40V-62'); }

  var HUA = {
    木: function (w, k) {
      if (w) return k === 0 ? shu(170, 1.12) + luan(170) : k === 1 ? fang() + fu(282, DI, .8, 14) : k === 2 ? zhuang(110, 1) + zhuang(170, 1.4) + zhuang(228, 1) + fu(66, DI - 4, 1, -16) + fu(262, DI - 2, 1.1, 16) + fu(176, 140, 1, 30)
        : k === -1 ? shu(170, 1.12) + luan(170) + lang(122, 218, DI + 1, 1) : shu(178, 1.05, 14) + lang(26, 314, 146, 4);
      return k === 0 ? miao(170, 1.3, 0) : k === 1 ? miao(160, 1.3, -38) + fu(206, DI, 1, 6) : k === 2 ? zhuang(170, .7) + fu(104, DI, 1.1, -12) + fu(214, DI, 1.2, 14)
        : k === -1 ? miao(170, 1.9, 0, 1) + lang(122, 218, DI + 1, 1) : miao(178, 1.3, 62) + lang(26, 314, 158, 3);
    },
    水: function (w, k) {
      if (w) return k === 0 ? lang(14, 326, 104, 7) : k === 1 ? di(62, 1.25) + di(278, 1.25) + lang(110, 230, 140, 4) : k === 2 ? di(74, 2) + di(266, 2) + di(170, 1.5) + lang(146, 194, 102, 1)
        : k === -1 ? shi(170, 96, 1.1) + lang(14, 326, 104, 7) : shi(92, 74, 1.2) + shi(170, 62, 1.3) + shi(248, 74, 1.2) + lang(14, 326, 78, 9);
      return k === 0 ? lang(134, 206, 182, 1) + '<g class="hui">' + p('M60 186L76 176L92 184M232 186L252 174L270 184') + '</g>' : k === 1 ? di(170, 1.5) + lang(224, 272, 184, 1) : k === 2 ? qiu(140, 76, lie('M-70 0L-58 -26L-74 -40M0 0L-8 -32L10 -52M62 0L54 -24L70 -36'))
        : k === -1 ? shi(112, 168, 1.2) + lang(130, 250, 176, 2) + g('水', p('M0 0C12 4 10 24 14 34'), 142, 140) : shi(70, 168, 1.3) + shi(118, 128, 1.3) + shi(80, 104, 1) + g('水', p('M0 0C26 2 24 40 26 66M0 8C18 10 16 40 18 66M0 16C10 18 8 40 10 66'), 158, 102) + lang(150, 318, 170, 3);
    },
    火: function (w, k) {
      if (w) return k === 0 ? yan(70, DI, 1.5) + yan(124, DI, 2) + yan(178, DI, 2.5) + yan(232, DI, 2) + yan(280, DI, 1.4) : k === 1 ? g('金', ding(), 170, 148, 1.15) + lang(122, 218, 96, 1) + yan(142, DI, .8) + yan(170, DI, 1) + yan(198, DI, .8) + yanqi(150, 66) + yanqi(190, 66)
        : k === 2 ? yanqi(120, 130) + yanqi(170, 120) + yanqi(222, 130) + lang(14, 326, 142, 4) : k === -1 ? chai(170, DI, 1.5) + yan(140, 170, 1.9) + yan(188, 170, 2.3) : chai(110, DI, 1.4) + chai(230, DI, 1.4) + chai(170, 166, 1.5) + yan(66, DI, 1.8) + yan(118, 164, 2.1) + yan(176, 150, 2.3) + yan(230, 164, 2.1) + yan(280, DI, 1.7);
      return k === 0 ? yan(170, DI, .7) : k === 1 ? yan(170, DI, .6) + yanqi(170, 138) + lang(110, 230, DI, 1) : k === 2 ? yanqi(170, 124) + lang(14, 326, 142, 4)
        : k === -1 ? chai(170, DI, 1.5) + yan(170, 172, 1.7) : chai(120, DI, 1.5) + chai(220, DI, 1.5) + chai(170, 162, 1.7) + chai(170, 138, 1.4) + yan(262, DI, .6) + yanqi(170, 112);
    },
    金: function (w, k) {
      if (w) return k === 0 ? kuang(170, DI, 1.9) : k === 1 ? jian(170, DI) + yan(122, DI, 1) + yan(218, DI, 1) : k === 2 ? yan(84, 174, 1.8) + yan(140, 168, 2.1) + yan(200, 168, 2.1) + yan(256, 174, 1.8) + rong(126)
        : k === -1 ? qiu(120, 40) + kuang(170, 152, 1.4) : qiu(150, 128, p('M-96 -40C-50 -70 50 -70 96 -40M-60 -76C-30 -92 30 -92 60 -76') ) + kuang(170, 182, .6);
      return k === 0 ? kuang(170, DI, .6) : k === 1 ? yan(170, 174, 1.3) + rong(44) : k === 2 ? yan(112, 174, 1.8) + yan(170, 166, 2.2) + yan(228, 174, 1.8) + rong(84)
        : k === -1 ? qiu(96, 34) + kuang(170, 158, .95) : qiu(150, 128, p('M-96 -40C-50 -70 50 -70 96 -40M-60 -76C-30 -92 30 -92 60 -76')) + kuang(170, 182, .35);
    },
    土: function (w, k) {
      if (w) return k === 0 ? qiu(150, 122) : k === 1 ? qiu(156, 26, p('M-90 -6C-40 -16 40 -16 90 -6')) + [74, 106, 138, 170, 202, 234, 266].map(function (x, i) { return he(x, 1.25 + .1 * (3 - Math.abs(i - 3))); }).join('') : k === 2 ? qiu(150, 30, lie()) + shu(76, .8) + shu(132, .95) + shu(200, 1) + shu(264, .8)
        : k === -1 ? qiu(140, 110) + yan(170, DI, .9) : qiu(140, 110, lie('M-70 -30L-50 -50L-62 -70M0 -40L-12 -64L8 -86M60 -24L50 -50L66 -62')) + yan(110, DI, 1.2) + yan(170, DI, 1.5) + yan(230, DI, 1.2);
      return k === 0 ? qiu(70, 12) : k === 1 ? qiu(110, 14, lie('M-60 0L-54 -8M50 0L46 -9')) + miao(150, .9, -8) + miao(194, .9, 10) : k === 2 ? qiu(110, 12, lie('M-60 0L-54 -8M50 0L46 -9')) + shu(96, .8) + shu(170, 1) + shu(246, .8)
        : k === -1 ? qiu(110, 56) + yan(170, DI, .7) : qiu(90, 26, lie('M-40 0L-34 -14M0 0L-4 -18M36 0L32 -12')) + yan(84, DI, 1.5) + yan(256, DI, 1.5) + yan(170, 168, 1.3);
    }
  };

  /* ───── 主图 ───── */
  var X0 = 46, XD = 62, YY = 226, WW = ['弱', '盛'];
  function scene(host, api, onChange) {
    var S = { z: '木', w: 1, k: 0 }, dong = false, last = '';
    host.innerHTML = '<svg viewBox="0 0 340 272" role="group" aria-label="盛弱与生克"><g class="zh-wu"></g><path class="zh-di" d="M10 ' + DI + 'H330"/>' +
      '<rect class="zh-hit" data-w="t" x="60" y="40" width="220" height="146"/>' +
      [1, 0].map(function (w, i) { return '<g class="zh-w" data-w="' + w + '" role="button" tabindex="0" transform="translate(' + (36 + i * 62) + ' 16)"><rect x="-31" y="-20" width="62" height="40"/><text></text><path d="M-16 15H16"/></g>'; }).join('') +
      '<g class="zh-gui"><rect x="0" y="' + (YY - 22) + '" width="340" height="66"/><path d="M' + X0 + ' ' + YY + 'H' + (X0 + XD * 4) + '"/>' +
      [-2, -1, 0, 1, 2].map(function (k, i) { return '<g data-k="' + k + '" role="button" tabindex="0"><circle cx="' + (X0 + XD * i) + '" cy="' + YY + '" r="4"/><text x="' + (X0 + XD * i) + '" y="' + (YY + 30) + '"></text></g>'; }).join('') +
      '<g class="zh-zhu"><g><circle r="16"/><text></text></g></g></g></svg>';
    function $(s) { return host.querySelector(s); }
    var svg = $('svg'), wu = $('.zh-wu'), gui = $('.zh-gui'), zhu = $('.zh-zhu');
    function slide(x) { zhu.style.transform = 'translate(' + x + 'px,' + YY + 'px)'; }
    function draw(drag) {
      var key = S.z + S.w + S.k, c = S.k < 0 ? SH[S.z] : S.k > 0 ? KE[S.z] : '';
      if (key !== last) { wu.innerHTML = '<g class="zh-in">' + HUA[S.z](S.w, S.k) + '</g>'; last = key; }
      host.querySelectorAll('.zh-w').forEach(function (e) { var w = +e.getAttribute('data-w'); e.querySelector('text').textContent = MING[S.z][w]; e.setAttribute('aria-pressed', String(w === S.w)); });
      gui.querySelectorAll('[data-k]').forEach(function (e) {
        var k = +e.getAttribute('data-k'), x = k < 0 ? SH[S.z] : KE[S.z], t = k === 0 ? '不加' : (Math.abs(k) === 2 ? x + '多' : '加' + x);
        e.querySelector('text').textContent = t; e.setAttribute('aria-pressed', String(k === S.k)); e.setAttribute('aria-label', t);
      });
      zhu.setAttribute('class', 'zh-zhu' + (c ? ' wx-' + c : '') + (drag ? ' is-tuo' : '') + (dong ? '' : ' is-ti'));
      zhu.querySelector('text').textContent = c;
      if (!drag) slide(X0 + XD * (S.k + 2));
    }
    function set(q, opt) { S = Object.assign({}, S, q); draw(opt && opt.drag); onChange(S); }
    function to(k, drag) { dong = true; if (k !== S.k) set({ k: k }, { drag: drag }); else if (!drag) draw(); }
    function hit(t) { dong = true; var w = t.getAttribute('data-w'); set({ w: w === 't' ? 1 - S.w : +w }); }
    svg.addEventListener('click', function (ev) { var t = ev.target.closest('[data-w]'); if (t) hit(t); });
    svg.addEventListener('keydown', function (ev) {
      var t = ev.target.closest('[data-w],[data-k]');
      if (!t || (ev.key !== 'Enter' && ev.key !== ' ')) return;
      ev.preventDefault();
      if (t.hasAttribute('data-w')) hit(t); else to(+t.getAttribute('data-k'));
    });
    function near(x) { return Math.max(-2, Math.min(2, Math.round((x - X0) / XD) - 2)); }
    api.drag(gui, {
      move: function (q) { slide(Math.max(X0, Math.min(X0 + XD * 4, q.x))); zhu.classList.add('is-tuo'); to(near(q.x), true); },
      end: function (q, e) { zhu.classList.remove('is-tuo'); if (e.type === 'pointercancel') draw(); else to(near(q.x)); }
    });
    draw();
    return { get: function () { return Object.assign({}, S); }, set: set };
  }

  /* ───── 断语 ───── */
  function W(z, w) { return { t: MING[z][w], ok: function (S) { return S.z === z && S.w === w; }, fix: { z: z, w: w } }; }
  function K(t, ok, k, po) { return { t: t, ok: function (S) { return ok(S.k); }, fix: { k: k }, po: po }; }
  function wuKe(z) { return K('没有' + KE[z], function (k) { return k <= 0; }, 0); }
  function wuSheng(z) { return K('没有' + SH[z], function (k) { return k >= 0; }, 0); }
  function feng(z, t) { return K(t, function (k) { return k >= 1; }, 1); }
  function buguo(z) { return K(KE[z] + '不过头', function (k) { return k <= 1; }, 1, KE[z] + '加过了头，原来成器的东西反被它毁了。'); }
  function keDuo(z) { return K(KE[z] + '多', function (k) { return k === 2; }, 2); }
  function shDuo(z) { return K(SH[z] + '多', function (k) { return k === -2; }, -2); }
  function deSheng(z) { return K('得' + SH[z], function (k) { return k <= -1; }, -1); }
  function shBuguo(z) { return K(SH[z] + '不过头', function (k) { return k >= -1; }, -1, SH[z] + '本来是养它的，给得太多，它反而受不住。'); }

  var duan = {
    taiguo:    { at: A, q: '太过无克制者贫贱', jie: '太过，贫贱', ji: -1, tiao: [W('木', 1), wuKe('木')], li: '木长得太盛，没有金来修，枝条乱生，派不上用场。', tong: true },
    dongliang: { at: A, q: '木盛逢金，造作栋梁之器', jie: '栋梁之器', ji: 1, tiao: [W('木', 1), feng('木', '逢金'), buguo('木')], li: '金克木。木有余，斧子削去多的，剩下的正好成材。', tong: true, dui: 'quange' },
    quange:    { at: B, q: '青龙全从革之金，且贫且贱', jie: '且贫且贱', ji: -1, tiao: [W('木', 1), keDuo('木')], li: '青龙是木，从革是金。四面都是金，再盛的木也砍光了。', tong: true, dui: 'dongliang' },
    jinli:     { at: B, q: '金丽木弱，行商坐贾之人', jie: '行商坐贾', ji: 0, tiao: [W('木', 0), feng('木', '逢金')], li: '同一把斧子，落在弱木上就不是修，是伤。', tong: true, dui: 'dongliang' },
    shuiduo:   { at: B, q: '春木水多，贫贱之辈', jie: '贫贱', ji: -1, tiao: [W('木', 1), shDuo('木')], li: '春木已经旺，水还在生它，根都泡住了。', tong: true },
    buji:      { at: A, q: '不及无生扶者夭刑', jie: '不及，险', ji: -1, tiao: [W('木', 0), wuSheng('木')], li: '木自己弱，又没有水来养，立不住。', tong: true },
    xisheng:   { at: B, q: '不及者，喜生我扶我', jie: '得生扶', ji: 1, tiao: [W('木', 0), deSheng('木'), shBuguo('木')], li: '弱的先别克，先养。水来生木，苗就站起来了。', tong: true, dui: 'dongliang' },

    tgShui:    { ju: 'taiguo', jie: '太过，贫贱', ji: -1, tiao: [W('水', 1), wuKe('水')], li: '水漫开了，没有土来拦，到处是水，哪里都用不上。', tong: true },
    difang:    { at: A, q: '水多遇土，修防堤岸之功', jie: '修防堤岸', ji: 1, tiao: [W('水', 1), feng('水', '遇土'), buguo('水')], li: '土克水。水多，两岸一筑，水就归了河道。', tong: true, dui: 'tuning' },
    tuning:    { at: B, q: '土凝水竭，破祖离乡之客', jie: '破祖离乡', ji: -1, tiao: [W('水', 0), feng('水', '遇土')], li: '水本来就少，土一压就干了。', tong: true, dui: 'difang' },
    dianruo:   { at: B, q: '冬水金盛，颠弱之人', jie: '颠弱', ji: -1, tiao: [W('水', 1), shDuo('水')], li: '冬水已经满了，金还在生，越生越泛滥。', tong: true, dui: 'tiquan' },
    tiquan:    { at: A, q: '水浅金多，号曰体全之象', jie: '体全之象', ji: 1, tiao: [W('水', 0), shDuo('水')], li: '水浅，正缺来源。金多，泉眼就不断。', tong: true, dui: 'dianruo' },
    bjShui:    { ju: 'buji', jie: '不及，险', ji: -1, tiao: [W('水', 0), wuSheng('水')], li: '水浅，又没有金来生，很快就干。', tong: true },

    tgHuo:     { ju: 'taiguo', jie: '太过，贫贱', ji: -1, tiao: [W('火', 1), wuKe('火')], li: '火烧得太旺，没有水来管，只会烧光。', tong: true },
    jiji:      { at: A, q: '火炎有水，名为既济之文', jie: '既济之文', ji: 1, tiao: [W('火', 1), feng('火', '有水'), buguo('火')], li: '水克火。水在上，火在下，两样合起来能煮熟东西。', tong: true, dui: 'xuanwu' },
    xuanwu:    { at: B, q: '朱雀三合玄武，穷窘之徒', jie: '穷窘', ji: -1, tiao: [W('火', 1), keDuo('火')], li: '朱雀是火，玄武是水。三合成一片水，火就灭了。', tong: true, dui: 'jiji' },
    bjHuo:     { ju: 'buji', jie: '不及，险', ji: -1, tiao: [W('火', 0), wuSheng('火')], li: '火只剩一点，没有木接着烧，就要灭。', tong: true },
    xsHuo:     { ju: 'xisheng', jie: '得生扶', ji: 1, tiao: [W('火', 0), deSheng('火'), shBuguo('火')], li: '添一把柴，小火就烧起来。柴压得太多，又会闷住。', tong: true },

    tgJin:     { ju: 'taiguo', jie: '太过，贫贱', ji: -1, tiao: [W('金', 1), wuKe('金')], li: '一大块顽铁，没有火来炼，成不了东西。', tong: true },
    jianfeng:  { at: A, q: '火煅秋金，铸作剑锋之器', jie: '剑锋之器', ji: 1, tiao: [W('金', 1), feng('金', '火煅'), buguo('金')], li: '火克金。秋金够硬，经得起炼，炼过才有锋。', tong: true, dui: 'chunjin' },
    tuchong:   { at: B, q: '金生秋月土重重，贫无寸铁', jie: '贫无寸铁', ji: -1, tiao: [W('金', 1), shDuo('金')], li: '秋金自己够旺，土还一层层来生，金被埋住了。', tong: true },
    chunjin:   { at: B, q: '春金多火，不夭则贫', jie: '不险则贫', ji: -1, tiao: [W('金', 0), keDuo('金')], li: '春天的金弱，火一多就化成水，铸不成器。', tong: true, dui: 'jianfeng' },
    bjJin:     { ju: 'buji', jie: '不及，险', ji: -1, tiao: [W('金', 0), wuSheng('金')], li: '金薄，又没有土来生，经不起事。', tong: true },
    xsJin:     { ju: 'xisheng', jie: '得生扶', ji: 1, tiao: [W('金', 0), deSheng('金'), shBuguo('金')], li: '土来生金，薄金慢慢养厚。土太多，又埋住它。', tong: true },

    tgTu:      { ju: 'taiguo', jie: '太过，贫贱', ji: -1, tiao: [W('土', 1), wuKe('土')], li: '厚厚一堆土，没有木来疏松，什么也长不出。', tong: true },
    jiase:     { at: A, q: '木疏厚土，培成稼穑之禾', jie: '稼穑之禾', ji: 1, tiao: [W('土', 1), feng('土', '木疏'), buguo('土')], li: '木克土。根扎进去，土松开了，正好种庄稼。', tong: true },
    bjTu:      { ju: 'buji', jie: '不及，险', ji: -1, tiao: [W('土', 0), wuSheng('土')], li: '土太薄，又没有火来生，承不住东西。', tong: true },
    xsTu:      { ju: 'xisheng', jie: '得生扶', ji: 1, tiao: [W('土', 0), deSheng('土'), shBuguo('土')], li: '火来生土，薄土渐渐厚实。火太大，又把它烤裂。', tong: true }
  };

  G.yan.tai('102', {
    zhi: '太多的要削，不够的要养，刚刚好才成器。',
    qi: { z: '木', w: 1, k: 0 },
    scene: scene,
    kong: '书里没写这一格。下面的句子只差一样，点它就补上。',
    ti: [
      { t: '木', w: '把圆点拖向金，一格一格加，看树什么时候成梁。', qi: {}, ids: ['taiguo', 'dongliang', 'quange', 'jinli', 'shuiduo', 'buji', 'xisheng'] },
      { t: '水', w: '给大水加一点土。再点「水浅」，同样的土还加不加得？', qi: { z: '水' }, ids: ['tgShui', 'difang', 'tuning', 'dianruo', 'tiquan', 'bjShui'] },
      { t: '火', w: '水能灭火，也能成事。给大火一格一格加水。', qi: { z: '火' }, ids: ['tgHuo', 'jiji', 'xuanwu', 'bjHuo', 'xsHuo'] },
      { t: '金', w: '加火炼它。再点「金弱」，用同样的火试一次。', qi: { z: '金' }, ids: ['tgJin', 'jianfeng', 'tuchong', 'chunjin', 'bjJin', 'xsJin'] },
      { t: '土', w: '厚土长不出东西。加什么，才种得成庄稼？', qi: { z: '土' }, ids: ['tgTu', 'jiase', 'bjTu', 'xsTu'] }
    ],
    duan: duan,
    test: function (ok) {
      Object.keys(MING).forEach(function (z) {
        ok(G.SHENG[SH[z]] === z && G.KE[KE[z]] === z, z + ' 生克错');
        [0, 1].forEach(function (w) { [-2, -1, 0, 1, 2].forEach(function (k) { ok(HUA[z](w, k).indexOf('undefined') < 0 && HUA[z](w, k).indexOf('NaN') < 0, z + w + k + ' 画缺'); }); });
      });
    }
  });
  G.yan.hua102 = HUA;
})();
