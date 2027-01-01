// kit: pan
/* 006 忌宫、解神、乔庙 · 五颗星各有一处最怕的宫，也各有一颗来解的
   状态：[0, 星, 救星|''|null]（null 是星还没进去）| [1, '木'|'孛', 宫] | [2, '昼'|'夜', 宿] */
(function () {
  'use strict';
  var G = window.GJT, X = G.xing, TONG = '<span class="gt-tong">通用</span>';
  var ju = {
    ji:  { at: '006-001', q: '火烧牛角水漂羊，土埋双女命寻常，木打宝瓶须粉碎，金骑人马实凄惶', go: [0, '木', ''] },
    水:  { at: '006-005', q: '水漂白羊喜太阳', go: [0, '水', '日'] },
    火:  { at: '006-005', q: '火烧牛角月增光', go: [0, '火', '月'] },
    木:  { at: '006-006', q: '木打宝瓶罗解救', go: [0, '木', '罗'] },
    金:  { at: '006-006', q: '金骑人马土为祥', go: [0, '金', '土'] },
    土:  { at: '006-007', q: '土埋双女如逢气，反祸为祥不必防', go: [0, '土', '气'] },
    jix: { at: '006-001', q: '第一吉星推木德，反遭难打性强凶', go: [1, '木', '子'] },
    xiong: { at: '006-001', q: '第一凶星推月孛，当生守占反为官', go: [1, '孛', '未'] },
    gen: { at: '006-002', q: '吉星为祸凶星福，但从宫分测根源', go: [1, '木', '卯'] },
    fan: { at: '006-010', q: '物有相反乃相成，此理最为精', go: [2, '昼', '室'] },
    zhou: { at: '006-013', q: '昼火参轸及箕壁，无咎乃大吉', go: [2, '昼', '箕'] },
    ye:  { at: '006-014', q: '夜土角斗及井奎，降福亦如之', go: [2, '夜', '角'] },
    huo: { at: '006-015', q: '火逢水庙俱宜利，刚柔得相济', go: [2, '昼', '参'] },
    tu:  { at: '006-016', q: '土德如居木度中，晦滞乃疏通', go: [2, '夜', '斗'] }
  };
  /* 星：宫、名、救星、落点、凶象、得救、救法之理（通用者标明） */
  var JI = {
    木: { z: '子', n: '木打宝瓶', jiu: '罗', p: [0, 18], x: '木进了瓶，瓶子粉碎。', s: '罗睺一到，瓶又合上了。为什么是罗，书里只给了答案。' },
    水: { z: '戌', n: '水漂白羊', jiu: '日', p: [0, 52], x: '水涨上来，羊给漂走。', s: '太阳一照，水就退了。' },
    火: { z: '酉', n: '火烧牛角', jiu: '月', p: [0, -52], x: '火烧到牛角上，牛要发狂。', s: '月属水，正好压住这把火。', t: 1 },
    金: { z: '寅', n: '金骑人马', jiu: '土', p: [-8, -38], x: '金骑上去坐不稳，马立起来要把它掀下去。', s: '土来生金，金坐稳了，马也落了地。', t: 1 },
    土: { z: '巳', n: '土埋双女', jiu: '气', p: [0, 46], x: '土堆上来，把两个人埋住。', s: '遇上紫气，土就松开，祸反成祥。' }
  };
  var JIU = ['日', '月', '气', '罗', '土'], SHUN = '木水火金土'.split('');
  var YAN = 'M0 0C-22 -4 -20 -24 -8 -36C-9 -27 -3 -25 -2 -31C-1 -42 6 -46 4 -56C16 -42 24 -26 20 -12C18 -4 10 0 0 0Z';
  var NV = 'M-15 58L-10 2C-9 -8 9 -8 10 2L15 58ZM-10 10L-15 30M10 10L15 30';
  var TU = {
    木: '<path class="xi" d="M-18 -76H18M-13 -76V-54C-13 -44 -54 -32 -54 14C-54 46 -38 68 -28 70H28C38 68 54 46 54 14C54 -32 13 -44 13 -54V-76Z"/><path class="hai lie" d="M-13 -58L2 -44L-10 -30L12 -14M54 6L34 14L42 32L24 44M-52 26L-34 32L-38 50L-20 60M28 70L16 56L24 48"/><g class="hai sui"><path d="M-82 72l12 -11l7 11zM62 72l10 -14l9 14zM66 40l11 -5l-3 12z"/></g>',
    水: '<g class="fu"><path class="xi" d="M-34 14C-52 10 -50 -14 -33 -14C-33 -32 -10 -36 -1 -25C9 -38 30 -32 30 -16C47 -16 48 8 33 14C29 27 9 28 2 20C-6 30 -29 28 -34 14Z"/><path class="xi" d="M-38 -16C-48 -26 -62 -20 -66 -8C-70 2 -62 8 -56 4C-48 2 -42 -4 -38 -10M-44 -22C-40 -34 -56 -38 -58 -28M-22 24V50M-10 24V50M14 24V50M26 22V50"/><circle class="yan" cx="-56" cy="-10" r="1.8"/></g><g class="hai shui"><path d="M-96 32q12 -9 24 0t24 0t24 0t24 0t24 0t24 0t24 0t24 0V74H-96Z"/><path class="lang" d="M-84 48q9 -6 18 0t18 0M10 52q9 -6 18 0t18 0"/></g>',
    火: '<path class="xi" d="M-25 -14C-46 -14 -66 -30 -60 -60C-50 -42 -36 -34 -20 -33H20C36 -34 50 -42 60 -60C66 -30 46 -14 25 -14M-25 -18C-28 16 -18 38 -15 54C-10 68 10 68 15 54C18 38 28 16 25 -18M-27 -8C-38 -10 -48 -4 -52 4C-42 8 -32 6 -27 0M27 -8C38 -10 48 -4 52 4C42 8 32 6 27 0M-13 50C-5 42 5 42 13 50"/><circle class="yan" cx="-13" cy="8" r="2.6"/><circle class="yan" cx="13" cy="8" r="2.6"/><g class="hai huo"><path transform="translate(-60 -50) scale(.8)" d="' + YAN + '"/><path transform="translate(58 -50) scale(.8)" d="' + YAN + '"/></g>',
    金: '<g class="ma"><path class="xi" d="M-44 -8C-30 -20 8 -18 26 -16C34 -28 40 -44 50 -52L54 -63L60 -53L78 -36L72 -29L57 -34C52 -20 50 -6 43 6L46 58H37L30 16C10 22 -12 20 -25 14L-31 32L-27 58H-36L-44 30C-52 16 -52 2 -44 -8ZM23 17L21 58H13L14 20M-14 19L-13 58H-21L-24 24M-47 -2C-64 2 -66 22 -60 40M48 -50C40 -44 34 -34 30 -24"/><circle class="yan" cx="60" cy="-44" r="1.8"/></g><path class="hai lie" d="M-74 -52l-12 -8M-66 -66l-8 -12M-52 -74l-2 -13"/><path class="di" d="M-90 60H96"/>',
    土: '<g class="xi"><g transform="translate(-30 4)"><path d="' + NV + '"/><circle cy="-17" r="10"/><path d="M-4 -26a5 4 0 1 1 8 0M-10 -19C-4 -15 4 -15 10 -19"/></g><g transform="translate(30 4)"><path d="' + NV + '"/><circle cy="-17" r="10"/><path d="M-4 -26a5 4 0 1 1 8 0M-10 -19C-4 -15 4 -15 10 -19"/></g></g><g class="hai dui"><path d="M-92 74C-74 40 -58 6 -34 2C-16 -2 10 -6 34 0C58 8 78 42 92 74Z"/></g>'
  };
  var QIAO = { 昼: { x: '火', xiu: '参轸箕壁', w: '水' }, 夜: { x: '土', xiu: '角斗井奎', w: '木' } };

  function init(el, api) {
    var tab = 0, st = [0, '木', null], P = null, hint = true;
    el.innerHTML = '<div class="t"></div><p class="gt-wen"></p><div class="jg-tu"></div><div class="jg-xuan"></div><div class="gt-jie" aria-live="polite"></div>';
    var $ = function (q) { return el.querySelector(q); }, tu = $('.jg-tu'), N = {}, svg;
    function jie(b, c, p) { $('.gt-jie').innerHTML = '<b class="' + c + '">' + b + '</b><p>' + p + '</p>'; }
    function chips(a, cur) { $('.jg-xuan').innerHTML = a.map(function (x) { return '<button type="button" data-x="' + x[0] + '" aria-pressed="' + (x[0] === cur) + '">' + x[1] + '</button>'; }).join(''); }

    /* ---- 忌宫 ---- */
    function spot(k) {
      var J = JI[st[1]];
      if (k === 'zhu') return st[2] === null ? [48, 100] : [186 + J.p[0], 92 + J.p[1]];
      return st[2] === k ? [306, 56] : [60 + JIU.indexOf(k) * 60, 222];
    }
    function place(k, p) { N[k].style.transform = 'translate(' + p[0] + 'px,' + p[1] + 'px)'; }
    function build0() {
      var k = st[1], J = JI[k];
      tu.innerHTML = '<div class="gt-stage"><svg viewBox="0 0 360 250" role="group" aria-label="' + J.n + '"><text class="jg-gong" x="336" y="22">' + J.z + '</text><g class="jg-jing" transform="translate(186 92)">' + TU[k] + '</g>' +
        JIU.concat('zhu').map(function (x) { var c = x === 'zhu' ? k : x; return '<g class="jg-x gt-node wx-' + X.wuxing(c) + '" data-k="' + x + '" role="button" tabindex="0" aria-label="' + c + '"><rect class="jg-hit" x="-28" y="-24" width="56" height="48"/><g class="jg-yao"><circle r="18"/><text>' + c + '</text></g></g>'; }).join('') + '</svg></div>';
      svg = tu.querySelector('svg'); N = {};
      JIU.concat('zhu').forEach(function (x) {
        var g = N[x] = svg.querySelector('[data-k="' + x + '"]'), p0, a, far;
        api.drag(g, {
          start: function (p) { if (x === 'zhu' && st[2] !== null) return false; p0 = p; a = spot(x); far = 0; stop(); },
          move: function (p) { far = Math.max(far, Math.hypot(p.x - p0.x, p.y - p0.y)); if (far < 5) return; g.classList.add('tuo'); place(x, [a[0] + p.x - p0.x, a[1] + p.y - p0.y]); },
          end: function (p) {
            g.classList.remove('tuo'); var X1 = a[0] + p.x - p0.x, Y1 = a[1] + p.y - p0.y;
            act(x, far < 5 ? st[2] !== x : X1 > 84 && Y1 < 180);
          }
        });
        g.addEventListener('keydown', function (ev) { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); act(x, st[2] !== x); } });
      });
    }
    function stop() { hint = false; if (svg) svg.classList.remove('hint'); }
    function act(x, on) { stop(); if (x === 'zhu') { if (on && st[2] === null) st[2] = ''; } else if (st[2] !== null) st[2] = on ? x : st[2] === x ? '' : st[2]; draw0(); }
    function draw0() {
      var k = st[1], J = JI[k], v = st[2], ok = v === J.jiu;
      svg.setAttribute('class', 'k' + SHUN.indexOf(k) + (v === null ? ' wei' : ok ? ' jiu' : ' huai') + (hint ? ' hint' : ''));
      Object.keys(N).forEach(function (x) { place(x, spot(x)); });
      if (v === null) { jie(k + '还没进去', '', J.z + '宫是' + k + '最怕的地方。拖进去看看。'); api.light(['ji']); }
      else if (!v) { jie(J.n, 'bad', J.x + '下面五颗，只有一颗解得开。'); api.light(['ji']); }
      else if (ok) { jie((v === '气' ? '紫气' : v === '罗' ? '罗睺' : v === '日' ? '太阳' : v === '月' ? '月亮' : '土星') + '解了它', 'good', J.s + (J.t ? TONG : '')); api.light([k]); }
      else { jie(v + '解不了', 'bad', '五句解神歌，一宫只认一颗。' + J.n + '，不靠' + v + '。换一颗。'); api.light(['ji']); }
    }

    /* ---- 吉凶翻面 ---- */
    var B = { 木: { m: '酉', z: '子', n: '木', f: '吉星' }, 孛: { m: '辰', z: '未', n: '月孛', f: '凶星' } };
    function build1() {
      tu.innerHTML = '<div></div>'; var k = st[1], o = {}; o[k] = st[2];
      P = api.pan(tu.firstChild, { stars: o, ming: B[k].m, ren: true, drag: true, onChange: function (s) { st[2] = s.at[k]; draw1(); } });
    }
    function draw1() {
      var k = st[1], b = B[k], on = st[2] === b.z, mk = {};
      mk[b.z] = on ? (k === '木' ? 'bad' : 'good') : 'on'; P.mark(mk);
      P.center([{ t: on ? (k === '木' ? '反为难' : '反为官') : b.f, cls: on ? (k === '木' ? 'bad' : 'good') : '' }]);
      if (on) jie(k === '木' ? '吉星成了祸' : '凶星成了福', k === '木' ? 'bad' : 'good', k === '木' ? '木本是头一颗吉星。命在酉，子是官禄宫，偏偏也是木打宝瓶的地方。' : '月孛本是头一颗凶星。命在辰，未是官禄宫，月孛守在这里，反能做官。');
      else jie(k === '木' ? '木是吉星' : '月孛是凶星', '', '名头先别当真。把它拖到亮着的' + b.z + '宫，那是官禄宫。');
      api.light([on ? (k === '木' ? 'jix' : 'xiong') : 'gen']);
    }

    /* ---- 乔庙 ---- */
    function build2() {
      tu.innerHTML = '<div></div>'; var q = QIAO[st[1]], o = {}; o[q.x] = '子';
      P = api.pan(tu.firstChild, { stars: o, xiu: true, drag: true, onChange: function (s) { st[2] = s.xiu[q.x]; draw2(); } });
      var w = {}; w[q.x] = st[2]; P.set({ xiu: w }, { anim: false });
      P.svg.classList.add('jg-qiao');
      [].forEach.call(P.svg.querySelectorAll('.pn-xius text'), function (t) { t.classList.toggle('zhong', q.xiu.indexOf(t.getAttribute('data-xiu')) >= 0); });
    }
    function draw2() {
      var q = QIAO[st[1]], x = st[2], on = q.xiu.indexOf(x) >= 0, mk = {}, z = P.get().at[q.x];
      mk[z] = on ? 'good' : 'on'; P.mark(mk);
      P.center([{ t: on ? '乔庙' : st[1] === '昼' ? '昼' : '夜', cls: on ? 'good' : '' }]);
      if (on) jie(st[1] === '昼' ? '水火相济' : '土得疏通', 'good', st[1] === '昼' ? x + '是水宿。看着是水克火，书里却说刚柔相济，比正庙更奇。' : x + '是木宿。土本来晦滞，木一来松土，反而通了。');
      else jie('不是乔庙', '', q.x + '在' + x + '宿，属' + X.xiuZhu(x) + '。找' + q.w + '的那四宿：' + q.xiu.split('').join('、') + '。');
      api.light(on ? (st[1] === '昼' ? ['zhou', 'huo'] : ['ye', 'tu']) : ['fan']);
    }

    function open(v) {
      st = v.slice(); tab = st[0];
      $('.t').innerHTML = api.tabs(['忌宫与解神', '吉凶翻面', '乔庙'], tab, 'data-t');
      var k = st[1];
      $('.gt-wen').textContent = tab === 0 ? '先把' + k + '拖进画里，再从下面拖一颗星去救。' : tab === 1 ? '把' + B[k].n + '拖到亮着的宫里，看它还' + (k === '木' ? '吉' : '凶') + '不' + (k === '木' ? '吉' : '凶') + '。' : st[1] === '昼' ? '白天生人：把火拖到水的宿上，书里说这样反而好。' : '夜里生人：把土拖到木的宿上，书里说这样反而好。';
      if (tab === 0) { chips(SHUN.map(function (x) { return [x, JI[x].n]; }), k); build0(); draw0(); }
      if (tab === 1) { chips([['木', '命在酉，看木'], ['孛', '命在辰，看月孛']], k); build1(); draw1(); }
      if (tab === 2) { chips([['昼', '昼生看火'], ['夜', '夜生看土']], k); build2(); draw2(); }
    }
    function first(i, k) { return i === 0 ? [0, k || '木', null] : i === 1 ? [1, k || '木', k === '孛' ? '戌' : '卯'] : [2, k || '昼', k === '夜' ? '女' : '室']; }
    el.addEventListener('click', function (ev) {
      var t = ev.target.closest('[data-t],[data-x]'); if (!t) return;
      hint = true;
      open(t.dataset.t !== undefined ? first(+t.dataset.t) : first(tab, t.dataset.x));
      if (tab) P.hint(tab === 1 ? st[1] : QIAO[st[1]].x);
      var f = $(t.dataset.t !== undefined ? '[data-t="' + t.dataset.t + '"]' : '[data-x="' + t.dataset.x + '"]'); if (f) f.focus({ preventScroll: true });
    });
    open(first(0));
    return { go: function (v) { hint = false; open(v); } };
  }
  function test(ok, text) {
    var ge = text['006-005'] + text['006-006'] + text['006-007'], MING = { 日: '太阳', 月: '月', 罗: '罗', 土: '土为祥', 气: '气' }, XING = { 子: '宝瓶', 戌: '白羊', 酉: '牛角', 寅: '人马', 巳: '双女' };
    SHUN.forEach(function (k) { var J = JI[k]; ok(ge.indexOf(J.n) >= 0 && J.n.indexOf(XING[J.z]) >= 0, J.n); ok(ju[k].q.indexOf(J.n) === 0 && ju[k].q.indexOf(MING[J.jiu]) > 0, J.n + ' 解神不合'); ok(TU[k] && JIU.indexOf(J.jiu) >= 0, k); });
    ['昼', '夜'].forEach(function (d) { QIAO[d].xiu.split('').forEach(function (x) { ok(X.xiuZhu(x) === QIAO[d].w, d + x + ' 宿主不合'); ok(text[d === '昼' ? '006-013' : '006-014'].indexOf(x) > 0, d + x); }); });
    ok(X.renAt('酉', '子') === '官禄' && X.renAt('辰', '未') === '官禄', '官禄宫');
    Object.keys(ju).forEach(function (k) { var g = ju[k].go; ok(g[0] === 0 ? JI[g[1]] : g[0] === 1 ? G.ZHI.indexOf(g[2]) >= 0 : QIAO[g[1]] && X.xiuZhu(g[2]), k + ' 去处'); });
  }
  G.def('006', { zhi: '再好的星也有一处最怕，也有一颗来解它。', ju: ju, init: init, test: test });
})();
