/* 014 余奴伤主限 · 主人的座位
   气孛罗计是木水火土的余奴。奴自己进了主的屋，坐上主的座，主就被挤下来。
   s = { tab, zhu, v }：题一 zhu 是拖动的奴之主，v 是进了谁家；题二 v 是进屋来救的星；题三 v 是点开的宿。 */
(function () {
  'use strict';
  var G = window.GJT;
  var NU = { 木: '气', 水: '孛', 火: '罗', 土: '计' }, ZHU = '木水火土'.split('');
  var D = {
    木: { at: 1, q: '如气缠四木度，则伤木', jie: { 水孛: '水孛则能生木', 金: '见金则能制气' },
      xiu: { 斗: 2, 角: 2, 井: 2, 奎: 0 }, zhong: '如秋月斗角井度最忌', qing: '牵度可解', s2: '秋天的木正弱，这三度最忌。', s0: '同在秋天，书里说这一度可解。原文作「牵」，四木度里只有奎没提到，照奎看。' },
    水: { at: 3, q: '如孛缠四水度，则伤水', jie: { 木气: '木气能泄孛', 土计: '土计能制孛' },
      xiu: { 参: 2, 壁: 2, 箕: 2, 轸: 0 }, zhong: '惟参壁箕度，忌之尤甚', qing: '犯轸祸轻', s2: '孛落在这三度，水主伤得最重。', s0: '同是水度，轸上祸轻。' },
    火: { at: 5, q: '如罗缠四火度，则伤火', jie: { 水孛: '水孛克罗', 木气: '木气生火' },
      xiu: { 尾: 2, 室: 2, 翼: 0, 觜: 1 }, zhong: '惟尾室二度，极怕遇之', qing: '翼度祸轻', s2: '罗落在这两度，火主最怕。', s0: '同是火度，翼上祸轻。', s1: '书里没单说觜度轻重，只归在四火度里。' },
    土: { at: 7, q: '如计缠四土度，则伤土', jie: { 火罗: '火罗生土', 木气: '木气制计' } }
  };
  var ju = { yu: { at: '014-009', q: '划度者，余奴伤主也', go: [0, '木', ''] } };
  ZHU.forEach(function (z) {
    var d = D[z], p = '014-00' + d.at;
    ju[z + 's'] = { at: p, q: d.q, go: [0, z, z] };
    Object.keys(d.jie).forEach(function (k) { ju[z + k] = { at: p, q: d.jie[k], go: [1, z, k] }; });
    if (d.xiu) { ju[z + 'z'] = { at: p, q: d.zhong, go: [2, z, Object.keys(d.xiu)[0]] }; ju[z + 'q'] = { at: p, q: d.qing, go: [2, z, { 木: '奎', 水: '轸', 火: '翼' }[z]] }; }
  });
  var T = [
    { t: '奴占主座', w: function () { return '四家各有主人，门外是他们的余奴。把奴拖进屋，看谁家的主被挤下座。'; } },
    { t: '谁来救', w: function (z) { return NU[z] + '占了' + z + '的座。从下面拖一颗星进屋，把它请下来。'; } },
    { t: '哪一度最怕', w: function (z) { return '点' + z + '家的四间房，看奴进哪一间伤得最重。'; } }
  ];
  function wx(k) { return { 气: '木', 罗: '火', 计: '土', 孛: '水' }[k[0]] || k[0]; }
  function duan(s) {
    var z = s.zhu, n = NU[z], d = D[z], v = s.v, w, c;
    if (s.tab === 0) {
      if (!v) return { b: '主都坐得稳', s: '气随木，孛随水，罗随火，计随土，本来是跟着主的。', j: ['yu'], c: '' };
      if (v === z) return { b: n + '伤了' + z + '主', s: n + '跟' + z + '同类，一进' + z + '度就把主的位子占了。限走到' + z + '度，便有险。', j: [z + 's'], c: 'bad' };
      return { b: '不是它的主', s: '余奴犯主，要' + n + '进' + z + '家才算。进了' + v + '家，这一篇不论。', j: ['yu'], c: '' };
    }
    if (s.tab === 1) {
      if (!v) return { b: z + '主没了座', s: '主星没有帮手，限走到' + z + '度就险。', j: [z + 's'], c: 'bad' };
      w = wx(v); c = G.rel(w, z);
      return c === '生' ? { b: '扶起主人', s: v + '生' + z + '，主有了力气，坐得回去。', j: [z + v], c: 'good', lu: '扶' } :
        G.KE[w] === z ? { b: '制住余奴', s: v + '克得住' + n + '。它也克' + z + '，所以这里取的只是制奴。', j: [z + v], c: 'good', lu: '制' } :
        G.KE[w] === wx(n) ? { b: '制住余奴', s: v + '克住' + n + '，座位就空了出来。', j: [z + v], c: 'good', lu: '制' } : { b: '引开余奴', s: n + '去生' + v + '，力气泄走，座位就让了出来。', j: [z + v], c: 'good', lu: '泄' };
    }
    if (!d.xiu) return { b: '四间没分轻重', s: '计进四土度，书里只说伤土，没分哪一度更重。', j: [z + 's'], c: '' };
    if (!v) return { b: '四间不一样重', s: '同一颗奴星，落在同一家的不同度里，轻重有别。', j: [z + 's'], c: '' };
    c = d.xiu[v];
    return c === 2 ? { b: v + '度最忌', s: d.s2, j: [z + 'z'], c: 'bad' } : c ? { b: v + '度没细说', s: d.s1, j: [z + 's'], c: '' } : { b: v + '度' + (z === '木' ? '可解' : '祸轻'), s: d.s0, j: [z + 'q'], c: 'good' };
  }

  /* ---------- 画 ---------- 人：一颗星当头，袍子在下；奴矮一截 */
  function ren(k, cls, nu) {
    return '<g class="nz-ren wx-' + wx(k) + ' ' + cls + '" data-k="' + k + '"><rect class="hit" x="-26" y="-60" width="52" height="66"/><g class="nz-dou"><path class="pao" d="' + (nu ? 'M-8 -20C-12 -13 -14 -6 -15 2H15C14 -6 12 -13 8 -20Z' : 'M-10 -22C-16 -14 -19 -6 -20 2H20C19 -6 16 -14 10 -22Z') + '"/><circle cy="' + (nu ? -32 : -37) + '" r="' + (nu ? 14 : 17) + '"/>' +
      (nu ? '' : '<path class="guan" d="M-9 -54H9L6 -61H-6Z"/>') + '<text y="' + (nu ? -32 : -37) + '">' + k + '</text></g></g>';
  }
  var ZUO = '<path class="zuo" d="M-20 2V-44H20V2M-27 2H27M-22 2V14M22 2V14"/>';
  function X(i) { return 48 + i * 88; }

  function init(el, api) {
    var s = { tab: 0, zhu: '木', v: '' }, last = '';
    el.innerHTML = '<div class="nz-tabs"></div><p class="gt-wen"></p><svg class="hint" viewBox="0 0 360 264" role="group" aria-label="主与余奴"><rect class="nz-di" width="360" height="206" rx="8"/><rect class="nz-di nz-d2" width="360" height="240" rx="8"/><g class="nz-jing"></g><g class="nz-xing"></g><g class="nz-xuan"></g></svg><div class="gt-jie" aria-live="polite"></div>';
    var $ = function (q) { return el.querySelector(q); }, $$ = function (q) { return [].slice.call(el.querySelectorAll(q)); }, svg = $('svg');
    function mv(g, x, y, r, k) { g.style.transform = 'translate(' + x + 'px,' + y + 'px) rotate(' + (r || 0) + 'deg) scale(' + (k || 1) + ')'; }

    function build() {
      var h = '', g = '', z = s.zhu;
      $('.nz-tabs').innerHTML = api.tabs(T.map(function (x) { return x.t; }), s.tab, 'data-j');
      svg.setAttribute('data-t', s.tab);
      if (s.tab === 0) {
        h = ZHU.map(function (k, i) { return '<g class="nz-wu" data-h="' + k + '" transform="translate(' + X(i) + ' 0)"><rect class="li" x="-37" y="44" width="74" height="86"/><path class="ding" d="M-44 46C-36 42 -30 32 -26 20H26C30 32 36 42 44 46Z"/><path class="zhu" d="M-37 46V130M37 46V130M-42 130H42"/><g transform="translate(0 114)">' + ZUO + '</g><text class="ming" y="146">' + k + '度</text></g>'; }).join('');
        g = ZHU.map(function (k) { return ren(k, 'zhu0'); }).join('') + ZHU.map(function (k) { return ren(NU[k], 'nu0', 1); }).join('');
      } else if (s.tab === 1) {
        h = '<g class="nz-wu da" data-h="' + z + '"><rect class="li" x="50" y="42" width="260" height="112"/><path class="ding" d="M26 46C52 40 66 26 72 10H288C294 26 308 40 334 46Z"/><path class="zhu" d="M50 46V154M310 46V154M38 154H322"/><text class="bian" x="180" y="29">' + z + '度</text><g transform="translate(180 128) scale(1.35)">' + ZUO + '</g></g>';
        g = ren(z, 'zhu0') + ren(NU[z], 'nu1', 1) + Object.keys(D[z].jie).map(function (k) { return '<g class="gt-node wx-' + wx(k) + ' jiu" data-k="' + k + '" role="button" tabindex="0"><rect class="hit" x="-28" y="-26" width="56" height="52"/><circle r="20"/><text class="er">' + k + '</text></g>'; }).join('');
      } else {
        var x = D[z].xiu ? Object.keys(D[z].xiu) : '氐女胃柳'.split('');
        h = '<path class="nz-chang" d="M4 40C16 36 24 26 28 12H332C336 26 344 36 356 40Z"/>' + x.map(function (k, i) { return '<g class="nz-wu fang" data-x="' + k + '" transform="translate(' + X(i) + ' 0)"' + (D[z].xiu ? ' role="button" tabindex="0" aria-label="' + k + '度"' : '') + '><rect class="li" x="-41" y="40" width="82" height="132"/><path class="zhu" d="M-41 40V172M41 40V172M-44 172H44"/><g transform="translate(0 148)">' + ZUO + '</g><text class="xiu" y="62">' + k + '</text></g>'; }).join('');
        g = ren(z, 'zhu0') + ren(NU[z], 'nu1', 1);
      }
      $('.nz-jing').innerHTML = h; $('.nz-xing').innerHTML = g;
      $('.nz-xuan').innerHTML = s.tab === 0 ? '' : '<text class="tou" x="40" y="236">奴犯主</text>' + ZHU.map(function (k, i) { return '<g data-z="' + k + '" class="wx-' + k + (k === z ? ' on' : '') + '" role="button" tabindex="0" aria-pressed="' + (k === z) + '"><rect class="hit" x="' + (74 + i * 68) + '" y="214" width="68" height="44"/><text x="' + (108 + i * 68) + '" y="236">' + NU[k] + '犯' + k + '</text><path d="M' + (88 + i * 68) + ' 252h40"/></g>'; }).join('');
      $$('.nu0, .jiu').forEach(bind);
      last = s.tab + (s.tab ? z : '');
    }
    function kit() { return Object.keys(D[s.zhu].jie); }
    function home(k) { return s.tab ? [140 + kit().indexOf(k) * 80, 182] : [X(ZHU.map(function (z) { return NU[z]; }).indexOf(k)), 216]; }
    function draw(hold) {
      if (last !== s.tab + (s.tab ? s.zhu : '')) { build(); svg.getBoundingClientRect(); }
      var r = duan(s), z = s.zhu, n = NU[z];
      $('.gt-wen').textContent = T[s.tab].w(z);
      if (s.tab === 0) {
        ZHU.forEach(function (k, i) {
          var hit = s.v === k && k === z, m = $('.zhu0[data-k="' + k + '"]'), u = $('.nu0[data-k="' + NU[k] + '"]'), yes = k === z && s.v;
          $('.nz-wu[data-h="' + k + '"]').classList.toggle('mie', hit); m.classList.toggle('dao', hit);
          if (hit) mv(m, X(i) + 23, 128, 20, .7); else mv(m, X(i), 112);
          if (hold !== NU[k]) { var t = ZHU.indexOf(s.v); if (yes) hit ? mv(u, X(i), 110) : mv(u, X(t) + 24, 128, 0, .8); else mv(u, X(i), 216); }
          u.setAttribute('role', 'button'); u.setAttribute('tabindex', 0); u.setAttribute('aria-label', NU[k] + (yes ? '，在' + s.v + '家' : '，在门外'));
        });
      } else if (s.tab === 1) {
        var ok = !!s.v; $('.nz-wu').classList.toggle('mie', !ok); $('.nz-wu').classList.toggle('liang', ok);
        $('.zhu0').classList.toggle('dao', !ok);
        if (ok) { mv($('.zhu0'), 180, 124, 0, 1.25); mv($('.nu1'), r.lu === '泄' ? 286 : 258, 150, r.lu === '制' ? 74 : 0, 1); }
        else { mv($('.zhu0'), 98, 150, -20, .95); mv($('.nu1'), 180, 124, 0, 1.3); }
        $$('.jiu').forEach(function (g) { var k = g.getAttribute('data-k'), on = s.v === k, q = on ? [r.lu === '扶' ? 112 : 224, r.lu === '扶' ? 104 : 84] : home(k); if (r.lu === '泄' && on) q = [252, 92]; if (hold !== k) mv(g, q[0], q[1]); g.setAttribute('aria-label', k + (on ? '，已进屋' : '')); });
      } else {
        var x = D[z].xiu || {}, c = x[s.v], i = s.v ? Object.keys(x).indexOf(s.v) : -1;
        $$('.fang').forEach(function (g) { var k = g.getAttribute('data-x'); g.classList.toggle('mie', k === s.v && c === 2); g.classList.toggle('ban', k === s.v && c === 1); g.classList.toggle('liang', k === s.v && c === 0); g.setAttribute('aria-pressed', k === s.v); });
        $('.nu1').classList.toggle('yin', i < 0); $('.zhu0').classList.toggle('yin', i < 0); $('.zhu0').classList.toggle('dao', c === 2);
        if (i >= 0) { if (c === 2) { mv($('.zhu0'), X(i) + 24, 168, 20, .72); mv($('.nu1'), X(i), 146); } else { mv($('.zhu0'), X(i) - (c ? 14 : 8), 146, c ? -14 : 0); mv($('.nu1'), X(i) + 25, 168, 0, c ? .85 : .7); } }
      }
      $('.gt-jie').innerHTML = '<b class="' + r.c + '">' + r.b + '</b><p>' + r.s + '</p>';
      api.light(r.j);
    }
    function touch() { svg.classList.remove('hint'); }
    function bind(g) {
      var k = g.getAttribute('data-k'), d, far, q0;
      function here() { var m = g.style.transform.match(/translate\(([-\d.]+)px, ?([-\d.]+)px/); return [+m[1], +m[2]]; }
      function own() { return ZHU.filter(function (z) { return NU[z] === k; })[0]; }
      function put(v) { if (s.tab === 0) { s.zhu = own(); s.v = v; } else s.v = v ? k : ''; }
      function tap() { if (s.tab === 0) put(s.zhu === own() && s.v ? '' : own()); else put(s.v !== k); draw(); }
      api.drag(g, {
        start: function (p) { touch(); q0 = here(); d = [q0[0] - p.x, q0[1] - p.y]; far = 0; g.classList.add('na'); },
        move: function (p) {
          var x = Math.max(18, Math.min(342, p.x + d[0])), y = Math.max(40, Math.min(224, p.y + d[1]));
          far = Math.max(far, Math.hypot(x - q0[0], y - q0[1])); if (far < 5) return;
          mv(g, x, y);
          if (s.tab === 0) { var v = y < 166 ? ZHU[Math.max(0, Math.min(3, Math.round((x - 48) / 88)))] : ''; if (v !== s.v || s.zhu !== own()) { put(v); draw(k); } }
          else { var inn = y < 156; if (inn !== (s.v === k)) { put(inn); draw(k); } }
        },
        end: function () { g.classList.remove('na'); if (far < 5) tap(); else draw(); }
      });
      g.addEventListener('keydown', function (ev) { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); touch(); tap(); } });
    }
    function tou(n, z) { return n === 2 && D[z].xiu ? Object.keys(D[z].xiu)[0] : ''; }   // 题三一进来先有一间住着
    function pick(ev) {
      var b = ev.target.closest('[data-z]'), x = ev.target.closest('.fang[role]');
      if (b) { touch(); s.zhu = b.getAttribute('data-z'); s.v = tou(s.tab, s.zhu); draw(); }
      if (x) { touch(); s.v = x.getAttribute('data-x'); draw(); }
    }
    svg.addEventListener('click', pick);
    svg.addEventListener('keydown', function (ev) { if ((ev.key === 'Enter' || ev.key === ' ') && ev.target.closest('[data-z], .fang')) { ev.preventDefault(); pick(ev); } });
    $('.nz-tabs').addEventListener('click', function (ev) { var b = ev.target.closest('[data-j]'); if (!b) return; var n = +b.getAttribute('data-j'); svg.classList.add('hint'); go([n, s.zhu, tou(n, s.zhu)]); $('[data-j="' + n + '"]').focus({ preventScroll: true }); });
    function go(v) { s = { tab: v[0], zhu: v[1], v: v[2] }; draw(); }
    draw();
    return { go: go };
  }
  function test(ok) {
    Object.keys(ju).forEach(function (k) { var g = ju[k].go; ok(duan({ tab: g[0], zhu: g[1], v: g[2] }).j.indexOf(k) >= 0, k + ' 去了不亮'); });
    ZHU.forEach(function (z) {
      ok(wx(NU[z]) === z, z + ' 奴');
      Object.keys(D[z].jie).forEach(function (k) {
        var r = duan({ tab: 1, zhu: z, v: k }), q = D[z].jie[k], e = /生/.test(q) ? '扶' : /泄/.test(q) ? '泄' : '制';
        ok(r.lu === e, z + k + r.lu + e);
      });
    });
  }
  G.def('014', { zhi: '气孛罗计是跟班。跟班坐上主人的座，主星反受其伤。', ju: ju, init: init, test: test });
})();
