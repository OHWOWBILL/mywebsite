/* 038 望斗仙经尾篇 · 一条路从初生走到岁运。每一段先看的宫不同，那一宫得恩路就高，遇煞路就塌。
   s = { tab, i, z } ：0 i 走到第几段，z 六段各是恩(1)煞(0)；1 k 1 命克三 0 三克命；2 yun { 限, 年, 吉 } 各在(1)不在(0)头顶。
   小儿、凶死各句只作古说，不套人。 */
(function () {
  'use strict';
  var G = window.GJT;
  var DUAN = [   // 名、先看哪里、[煞：结论 理 句]、[恩：…]、物象（原点居中，约 30 见方）
    { t: '初生', k: '身命二宫', r: [['根苗受伤', '孩子还没有行限，只看身、命两宫和它们的宫主。忌仇在这里交战，古人说难养。', 'chu0'], ['祸减一半', '有恩星化开，有用星制住，难也减了一半。', 'chu1']],
      d: 'M-14 -6H14C13 6 7 9 0 9S-13 6 -14 -6ZM-14 13Q0 20 14 13M-14 -6C-14 -14 -6 -15 -3 -6' },
    { t: '三朝', k: '生后三日的星', r: [['三日里有险', '古时孩子头三天最难过，所以单看这三日宫。忌曜照进来，书里话说得很重。', 'san0'], ['一生无咎', '命主这一颗没有亏损，头三天站得住，往后都好说。', 'san1']],
      d: 'M-15 -2H15C14 9 8 12 0 12S-14 9 -15 -2ZM-6 -8C-9 -12 -3 -13 -6 -17M4 -8C1 -12 7 -13 4 -17' },
    { t: '交友', k: '命与限、我与彼', r: [['结义成仇', '「主宾」是我和对方。两边的星打起来，交情就伤了。', 'you0'], ['交朋有信', '「体用」是命和限。两样顺着走，朋友也靠得住。', 'you1']],
      d: 'M-15 -8H-3L-5 5H-13ZM3 -8H15L13 5H5ZM-9 5V12M9 5V12M-13 12H-5M5 12H13' },
    { t: '立身', k: '官禄宫', r: [['身犯天条', '官星反过来刑克生我的那一位，功名变成麻烦。', 'guan0'], ['身辅帝阙', '命主走进官禄宫又得局，就能在公家立身。', 'guan1']],
      d: 'M-9 9V-3C-9 -14 9 -14 9 -3V9ZM-9 3H9M-9 6C-15 5 -19 7 -20 10C-16 12 -12 11 -9 9M9 6C15 5 19 7 20 10C16 12 12 11 9 9' },
    { t: '安家', k: '福德宫', r: [['多灾坎坷', '官禄宫太强，命主太弱，担子压在身上歇不下来。', 'fu0'], ['享福优游', '身坐福德宫，命主又不弱，人就真正闲得住。', 'fu1']],
      d: 'M-17 -2C-9 -4 -4 -9 0 -14C4 -9 9 -4 17 -2ZM-12 -3V13H12V-3M-4 13V3H4V13' },
    { t: '岁运', k: '流年', r: [['病缠一年', '「真难」是先天就克命的星。流年又把它引动，病就拖得久。', 'sui0'], ['一世平安', '福德、官禄两宫的宫主都顺着命，流年来了也不怕。', 'sui1']],
      d: 'M0 -14A14 14 0 1 0 0 14A14 14 0 1 0 0 -14ZM0 -9V0L7 4' }
  ];
  var ju = {
    chu0: { at: '038-002', q: '但看身命二宫、二主', go: [0, 0, 0] },
    chu1: { at: '038-005', q: '化难而生恩，用星而制难，祸皆可减一半', go: [0, 0, 1] },
    san0: { at: '038-008', q: '三日加凶三日丧', go: [0, 1, 0] },
    san1: { at: '038-008', q: '使一主之不亏，决终身之无咎', go: [0, 1, 1] },
    you0: { at: '038-010', q: '结义无情，主宾并战', go: [0, 2, 0] },
    you1: { at: '038-010', q: '交朋有信，体用相和', go: [0, 2, 1] },
    guan0: { at: '038-010', q: '官刑生位，则身犯天条', go: [0, 3, 0] },
    guan1: { at: '038-010', q: '主拜官宫，则身辅帝阙', go: [0, 3, 1] },
    fu0: { at: '038-012', q: '多灾坎坷，主怕官宫', go: [0, 4, 0] },
    fu1: { at: '038-012', q: '享福优游。身安福德', go: [0, 4, 1] },
    sui0: { at: '038-022', q: '患阻长年，真难与年作梗', go: [0, 5, 0] },
    sui1: { at: '038-022', q: '无灾一世，福官与命相成', go: [0, 5, 1] },
    pin: { at: '038-018', q: '先贫后富主欺三', go: [1, 1] },
    fuh: { at: '038-018', q: '先富后贫兄弟克', go: [1, 0] },
    dang: { at: '038-049', q: '当生星辰须急，而流年星辰又不可不推也', go: [2, '年'] },
    dong: { at: '038-052', q: '洞微既作凶神，便推流年相应', go: [2, '限年'] },
    ji: { at: '038-048', q: '审有吉神之助，使无凶曜之侵', go: [2, '限年吉'] }
  };
  /* 岁与限对不对得上：[结论, 理, 句, 色, 陷多深] */
  function sui(x, n, j) {
    if (x && n) return j ? ['有吉神扶住', '云还在，灯也在。路只陷下一点，人走得过去。', 'ji', 'good', 34] : ['两头对上，才应', '大限先有了凶神，流年再来相应。两片云连在一处，路就塌了。', 'dong', 'bad', 98];
    if (x) return ['大限凶，还差流年', '洞微就是大限。它单独坏着，事情还悬着，要去查哪一年来应它。', 'dong', '', 30];
    if (n) return ['只有流年凶', '先天和大限都没事，流年单独来，落不重。<span class="gt-tong">通用</span>', 'dang', '', 22];
    return ['路是平的', '先看先天，再看大限，末了才看流年。', 'dang', '', 0];
  }
  var W = ['点「恩」换成煞，看路塌不塌。再拖小人往前走。', '把「命」「兄」上下对调，看路的高低怎么反。', '把两片云都拖到正中，再把灯拖过去。'];
  var XS = [32, 91, 150, 210, 269, 328], GAO = 92, DI = 164;

  function init(el, api) {
    var s = { tab: 0, i: 0, z: [1, 1, 0, 1, 1, 1], k: 1, yun: { 限: 0, 年: 0, 吉: 0 } }, Y = null, px = XS[0], raf = 0, held = null, hint = '星';
    var NS = 'http://www.w3.org/2000/svg';
    function p(c, d) { return '<path class="' + c + '" d="' + d + '"/>'; }
    var YUN = 'M-30 8C-44 8 -44 -12 -28 -12C-26 -28 0 -30 6 -18C20 -26 36 -14 30 -2C42 0 40 10 28 10Z';
    el.innerHTML = '<div class="t-tabs">' + api.tabs(['一生一条路', '先贫后富', '年限对不对'], 0, 'data-t') + '</div><p class="gt-wen"></p><div class="gt-stage"><svg viewBox="0 0 360 262" role="group" aria-label="一条路">' +
      p('lu-di', '') + p('lu-xian', '') +
      '<g class="g0">' + DUAN.map(function (d, i) { return '<g class="duan" data-i="' + i + '" role="button" tabindex="0" aria-label="走到' + d.t + '"><rect class="hit" x="' + (XS[i] - 29) + '" y="196" width="58" height="62"/><g transform="translate(' + XS[i] + ' 215)">' + p('wu', d.d) + '</g><text x="' + XS[i] + '" y="246">' + d.t + '</text></g>'; }).join('') +
      '<g class="xing" role="button" tabindex="0"><circle class="hit" r="26"/><g class="in"><circle class="q" r="17"/><text></text></g></g></g>' +
      '<g class="g1">' + p('ke', 'M180 46V60M175 54L180 61L185 54') + '<text x="40" y="246">早年</text><text x="320" y="246">晚年</text>' +
      ['命', '兄'].map(function (k) { return '<g class="zhu" data-k="' + k + '" role="button" tabindex="0" aria-label="对调"><circle class="hit" r="26"/><circle class="q" r="19"/><text>' + k + '</text></g>'; }).join('') + '</g>' +
      '<g class="g2"><g class="yu">' + [152, 166, 180, 194, 208].map(function (x, i) { return '<path d="M' + x + ' ' + (72 + i % 2 * 8) + 'l-4 12M' + (x + 4) + ' ' + (98 + i % 2 * 8) + 'l-4 12"/>'; }).join('') + '</g>' +
      [['限', '大限'], ['年', '流年']].map(function (k) { return '<g class="yun" data-y="' + k[0] + '" role="button" tabindex="0" aria-label="' + k[1] + '">' + p('', YUN) + '<text y="-3">' + k[1] + '</text></g>'; }).join('') +
      '<g class="yun deng" data-y="吉" role="button" tabindex="0" aria-label="吉神"><circle class="hit" r="28"/><circle class="guang" r="30"/>' + p('', 'M0 -16V-24M-6 -16H6M-6 14H6M-6 -16C-18 -9 -18 7 -6 14M6 -16C18 -9 18 7 6 14') + '<text class="ji" y="-1">吉</text></g></g>' +
      '<g class="ren" role="slider" tabindex="0" aria-label="小人" aria-valuemin="1" aria-valuemax="6"><circle class="hit" cy="-18" r="26"/><circle class="tou" cy="-33" r="6"/>' + p('', 'M0 -27V-12M0 -12L-6 0M0 -12L6 0M0 -23L-8 -16M0 -23L8 -17') + '</g></svg></div><div class="gt-jie" aria-live="polite"></div>';
    function $(q) { return el.querySelector(q); }
    function $$(q) { return [].slice.call(el.querySelectorAll(q)); }
    var svg = $('svg'), ren = $('.ren');

    /* 六个高度 → 一条顺的路 */
    function want() {
      if (s.tab === 0) return s.z.map(function (v) { return v ? GAO : DI; });
      if (s.tab === 1) return [170, 166, 148, 124, 100, 92].map(function (v, i, a) { return s.k ? v : a[5 - i]; });
      var d = sui(s.yun.限, s.yun.年, s.yun.吉)[4]; return [140, 140, 140 + d * .8, 140 + d * .8, 140, 140];
    }
    function yAt(x) {
      for (var i = 0; i < 5 && x > XS[i + 1]; i++);
      var u = Math.max(0, Math.min(1, (x - XS[i]) / (XS[i + 1] - XS[i]))); u = u * u * (3 - 2 * u);
      return Y[i] + (Y[i + 1] - Y[i]) * u;
    }
    function road() {
      var d = 'M0 ' + Y[0].toFixed(1) + 'L' + XS[0] + ' ' + Y[0].toFixed(1);
      for (var i = 0; i < 5; i++) { var m = (XS[i] + XS[i + 1]) / 2; d += 'C' + m + ' ' + Y[i].toFixed(1) + ' ' + m + ' ' + Y[i + 1].toFixed(1) + ' ' + XS[i + 1] + ' ' + Y[i + 1].toFixed(1); }
      d += 'L360 ' + Y[5].toFixed(1);
      $('.lu-xian').setAttribute('d', d); $('.lu-di').setAttribute('d', d + (s.tab === 2 ? 'V262H0Z' : 'V196H0Z'));
      ren.setAttribute('transform', 'translate(' + px.toFixed(1) + ' ' + yAt(px).toFixed(1) + ')');
    }
    function go_(x) {
      cancelAnimationFrame(raf);
      var b = want(), a = Y || b, x0 = px, t0 = 0, still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (held === '人') x = px;
      function one(t) {
        t0 = t0 || t; var u = still ? 1 : Math.min(1, (t - t0) / 420), e = 1 - Math.pow(1 - u, 3);
        Y = a.map(function (v, i) { return v + (b[i] - v) * e; }); if (held !== '人') px = x0 + (x - x0) * e;
        road(); if (u < 1) raf = requestAnimationFrame(one);
      }
      if (!Y) { Y = b; px = x; road(); } else raf = requestAnimationFrame(one);
    }
    function put(g, x, y) { g.style.transform = 'translate(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px)'; }
    function yunAt(k) { var on = s.yun[k]; return k === '限' ? [on ? 140 : 56, 46] : k === '年' ? [on ? 220 : 304, 46] : [on ? 262 : 320, on ? 96 : 222]; }

    function draw() {
      var R, cls, j, x = 180;
      svg.setAttribute('class', 't' + s.tab + (hint ? ' ti' : ''));
      if (s.tab === 0) {
        var D = DUAN[s.i], v = s.z[s.i], r = D.r[v];
        x = XS[s.i]; cls = v ? 'good' : 'bad';
        R = '<b class="' + cls + '">' + r[0] + '</b><span class="kan">' + D.t + '看' + D.k + '</span><p>' + r[1] + '</p>'; j = r[2];
        $$('.duan').forEach(function (g, i) { g.classList.toggle('on', i === s.i); g.classList.toggle('huai', !s.z[i]); });
        var X = $('.xing'); X.setAttribute('class', 'xing ' + cls); X.querySelector('text').textContent = v ? '恩' : '煞'; X.setAttribute('aria-label', (v ? '恩' : '煞') + '，回车对换');
        put(X, XS[s.i], 26);
        ren.setAttribute('aria-valuenow', s.i + 1); ren.setAttribute('aria-valuetext', D.t);
      } else if (s.tab === 1) {
        cls = s.k ? 'good' : 'bad'; x = 304;
        R = s.k ? '<b class="good">先难后得</b><p>命宫第一，兄弟第三。命主克得动兄弟主，所以先难后获。</p>' : '<b class="bad">先得后空</b><p>兄弟主反过来克命主，开头顺，越往后越弱。</p>';
        j = s.k ? 'pin' : 'fuh';
        $$('.zhu').forEach(function (g) { var k = g.getAttribute('data-k'); if (held !== k) put(g, 180, (k === '命') === !!s.k ? 24 : 86); });
      } else {
        var t = sui(s.yun.限, s.yun.年, s.yun.吉); cls = t[3]; j = t[2];
        R = '<b class="' + cls + '">' + t[0] + '</b><p>' + t[1] + '</p>';
        $$('.yun').forEach(function (g) { var k = g.getAttribute('data-y'); g.classList.toggle('in', !!s.yun[k]); if (held !== k) put(g, yunAt(k)[0], yunAt(k)[1]); });
        $('.yu').classList.toggle('xia', !!(s.yun.限 && s.yun.年));
      }
      $('.lu-xian').setAttribute('class', 'lu-xian ' + (s.tab === 0 ? '' : cls)); ren.setAttribute('class', 'ren ' + cls);
      go_(x);
      $('.gt-jie').innerHTML = R;
      api.light([j]);
    }
    function open(i) {
      s.tab = i; W[i] && ($('.gt-wen').textContent = W[i]);
      $$('[data-t]').forEach(function (b, n) { b.setAttribute('aria-selected', String(n === i)); });
      draw();
    }
    /* 动手：一律一碰就停掉提示 */
    function bind(g, k, tap, move) {
      var p0, o, far;
      api.drag(g, {
        start: function (q) { if (g === ren && s.tab) return false; p0 = q; far = 0; hint = ''; svg.classList.remove('ti'); var m = /translate\(([-\d.]+)px, ?([-\d.]+)px\)/.exec(g.style.transform); o = m ? [+m[1], +m[2]] : [px, 0]; },
        move: function (q) { far = Math.max(far, Math.hypot(q.x - p0.x, q.y - p0.y)); if (far < 5 || !move) return; held = k; g.classList.add('na'); move(o[0] + q.x - p0.x, o[1] + q.y - p0.y); },
        end: function (q, e) { held = null; g.classList.remove('na'); if (far < 5 && e.type !== 'pointercancel') tap(); else draw(); }
      });
      g.addEventListener('keydown', function (ev) { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); hint = ''; tap(); } });
    }
    function huan() { s.z[s.i] = s.z[s.i] ? 0 : 1; draw(); }
    bind($('.xing'), '星', huan);
    bind(ren, '人', function () { s.i = (s.i + 1) % 6; draw(); }, function (x) {
      px = Math.max(XS[0], Math.min(XS[5], x)); var n = 0; XS.forEach(function (v, i) { if (Math.abs(v - px) < Math.abs(XS[n] - px)) n = i; });
      if (n !== s.i) { s.i = n; draw(); } else road();
    });
    ren.addEventListener('keydown', function (ev) { if (!s.tab && /^Arrow(Left|Right)$/.test(ev.key)) { ev.preventDefault(); s.i = Math.max(0, Math.min(5, s.i + (ev.key === 'ArrowLeft' ? -1 : 1))); draw(); } });
    $$('.duan').forEach(function (g) { var i = +g.getAttribute('data-i'); g.addEventListener('click', function () { s.i = i; draw(); }); g.addEventListener('keydown', function (ev) { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); s.i = i; draw(); } }); });
    $$('.zhu').forEach(function (g) {
      var k = g.getAttribute('data-k');
      bind(g, k, function () { s.k = s.k ? 0 : 1; draw(); }, function (x, y) {
        y = Math.max(20, Math.min(100, y)); put(g, 180, y);
        var v = (k === '命') === (y < 55) ? 1 : 0; if (v !== s.k) { s.k = v; draw(); }
      });
    });
    $$('.yun').forEach(function (g) {
      var k = g.getAttribute('data-y');
      bind(g, k, function () { s.yun[k] = s.yun[k] ? 0 : 1; draw(); }, function (x, y) {
        put(g, Math.max(40, Math.min(320, x)), Math.max(26, Math.min(222, y)));
        var v = Math.abs(x - 180) < (k === '吉' ? 100 : 62) && y < 170 ? 1 : 0; if (v !== s.yun[k]) { s.yun[k] = v; draw(); }
      });
    });
    el.addEventListener('click', function (ev) { var b = ev.target.closest('[data-t]'); if (b) { hint = '1'; open(+b.getAttribute('data-t')); } });
    open(0);
    return { go: function (v) {
      hint = '';
      if (v[0] === 0) { s.i = v[1]; s.z[v[1]] = v[2]; } else if (v[0] === 1) s.k = v[1];
      else Object.keys(s.yun).forEach(function (k) { s.yun[k] = v[1].indexOf(k) >= 0 ? 1 : 0; });
      open(v[0]);
    } };
  }

  function test(ok) {
    DUAN.forEach(function (d, i) { [0, 1].forEach(function (v) { var k = d.r[v][2]; ok(ju[k] && ju[k].go.join() === [0, i, v].join(), d.t + v + ' 句与去处不合'); }); });
    [0, 1].forEach(function (x) { [0, 1].forEach(function (n) { [0, 1].forEach(function (j) { var t = sui(x, n, j); ok(ju[t[2]] && t[0] && t[1], '岁限 ' + x + n + j); }); }); });
    ok(sui(1, 1, 0)[4] > sui(1, 1, 1)[4] && sui(1, 1, 1)[4] > sui(0, 0, 0)[4] && sui(1, 1, 0)[4] > sui(1, 0, 0)[4], '陷的深浅次序');
    ['dang', 'dong', 'ji'].forEach(function (k) { var g = ju[k].go[1]; ok(sui(g.indexOf('限') >= 0, g.indexOf('年') >= 0, g.indexOf('吉') >= 0)[2] === k, k + ' 去处'); });
    ok(G.esc, '共用件');
  }
  G.def('038', { zhi: '年纪走到哪一段，先看的宫就换到哪一处。', ju: ju, init: init, test: test });
})();
