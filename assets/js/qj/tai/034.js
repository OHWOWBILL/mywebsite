// kit: yan
/* 034 女命总诀 · 一颗星好不好，看同宫里还有谁。
   主图是一道月洞门：门里就是这一宫，星拖进拖出；门里一丛兰，配得好就开，配坏了就垂。
   局 S = { 气:1, 金:0 … }：1 在门里，0 在门外。贬语各条不做。 */
(function () {
  'use strict';
  var G = window.GJT, CX = 180, CY = 112, RM = 98, YT = 262;
  var WX = { 木: '木', 金: '金', 水: '水', 气: '木', 罗: '火', 计: '土' };                  // 余下的是小签：忌、煞、得地
  var SHEN = ['气', '金', '木', '水', '罗', '计', '忌', '煞', '得地'];
  function you(k, po) { var f = {}; f[k] = 1; return { t: (k === '忌' ? '化成忌曜' : k === '煞' ? '流年恶煞' : k), ok: function (S) { return !!S[k]; }, fix: f, po: po }; }
  function wu(k, t) { var f = {}; f[k] = 0; return { t: t, ok: function (S) { return !S[k]; }, fix: f }; }

  /* 场：给 yan.tai 用，get / set / scope / hua */
  function men(host, api, onChange) {
    var S = {}, kan = [], N = {}, held = null, ming = '', lit = null, cls = '';
    SHEN.forEach(function (k) { S[k] = 0; });
    function p(c, d) { return '<path class="' + c + '" d="' + d + '"/>'; }
    host.innerHTML = '<svg viewBox="0 0 360 290" role="group" aria-label="月洞门，门里是同一宫">' +
      '<g class="nm-qiang">' + p('wa', 'M0 26H92M268 26H360M0 33H84M276 33H360' + [6, 20, 34, 48, 62, 76, 284, 298, 312, 326, 340, 354].map(function (x) { return 'M' + x + ' 26a5 5 0 0 0 0 7'; }).join('')) + p('di', 'M0 212H360') + '</g>' +
      '<circle class="nm-men" cx="' + CX + '" cy="' + CY + '" r="' + RM + '"/><circle class="nm-kuang" cx="' + CX + '" cy="' + CY + '" r="' + (RM + 7) + '"/>' +
      '<g class="nm-lan" transform="translate(' + CX + ' ' + (CY + 34) + ')">' +
      [[-1, 'M0 0C-6 -22 -20 -36 -38 -38'], [-1, 'M0 0C-4 -28 -12 -46 -20 -58'], [1, 'M0 0C2 -26 14 -46 26 -52'], [1, 'M0 0C8 -18 22 -30 40 -28']].map(function (l, i) { return '<path class="ye y' + i + '" d="' + l[1] + '"/>'; }).join('') +
      '<g class="hua"><path class="geng" d="M0 0C1 -28 -2 -48 4 -66"/>' + [[4, -66, -20], [-3, -46, -70], [7, -34, 40]].map(function (h) { return '<g transform="translate(' + h[0] + ' ' + h[1] + ') rotate(' + h[2] + ')"><path class="ban" d="M0 0C-9 -5 -10 -14 0 -18C10 -14 9 -5 0 0ZM0 0C-10 2 -16 -3 -15 -10C-8 -11 -2 -7 0 0ZM0 0C10 2 16 -3 15 -10C8 -11 2 -7 0 0Z"/></g>'; }).join('') + '</g>' + p('tu', 'M-22 2H22') + '</g>' +
      '<g class="nm-xian"></g><text class="nm-ming" x="' + CX + '" y="228"></text><g class="nm-xing"></g></svg>';
    var svg = host.firstChild, gx = svg.querySelector('.nm-xing'), line = svg.querySelector('.nm-xian');
    SHEN.forEach(function (k) {
      var g = document.createElementNS('http://www.w3.org/2000/svg', 'g'), w = k.length > 1 ? 42 : 30;
      g.setAttribute('role', 'button'); g.setAttribute('tabindex', '0');
      g.innerHTML = '<circle class="hit" r="23"/>' + (WX[k] ? '<circle class="q" r="18"/>' : '<rect class="q" x="' + -w / 2 + '" y="-14" width="' + w + '" height="28" rx="5"/>') + '<text' + (k.length > 1 ? ' class="er"' : '') + '>' + k + '</text>';
      gx.appendChild(g); N[k] = { g: g };
      var p0, far;
      api.drag(g, {
        start: function (q) { p0 = { x: q.x - N[k].x, y: q.y - N[k].y, ox: q.x, oy: q.y }; far = 0; hint(); },
        move: function (q) {
          far = Math.max(far, Math.hypot(q.x - p0.ox, q.y - p0.oy));
          if (far < 5) return;
          held = k; N[k].x = Math.max(20, Math.min(340, q.x - p0.x)); N[k].y = Math.max(16, Math.min(272, q.y - p0.y));
          var v = Math.hypot(N[k].x - CX, N[k].y - CY) < RM - 4 ? 1 : 0;
          if (v !== S[k]) one(k, v); else place();
        },
        end: function (q, e) { held = null; if (far < 5 && e.type !== 'pointercancel') one(k, S[k] ? 0 : 1); else place(); }
      });
      g.addEventListener('keydown', function (ev) { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); hint(); one(k, S[k] ? 0 : 1); } });
    });
    function one(k, v) { var o = {}; o[k] = v; set(o); }
    function hint(k) { SHEN.forEach(function (x) { N[x].g.classList.toggle('is-ti', x === k); }); }
    function place() {
      var inn = kan.filter(function (k) { return S[k]; }), n = inn.length;
      kan.forEach(function (k, i) {
        var q = N[k];
        if (k !== held) {
          if (S[k]) { var a = (n === 1 ? -90 : n === 2 ? 180 + inn.indexOf(k) * 180 : -90 + (n === 4 ? 45 : 0) + inn.indexOf(k) * 360 / n) * Math.PI / 180; q.x = CX + 72 * Math.cos(a); q.y = CY + 72 * Math.sin(a) + (n === 1 ? 2 : 0); }
          else { q.x = CX + (i - (kan.length - 1) / 2) * 60; q.y = YT; }
        }
        q.g.style.transform = 'translate(' + q.x.toFixed(1) + 'px,' + q.y.toFixed(1) + 'px)';
      });
      SHEN.forEach(function (k) {
        var see = kan.indexOf(k) >= 0;
        N[k].g.setAttribute('class', 'nm-x' + (WX[k] ? ' wx-' + WX[k] : '') + (S[k] ? ' in' : '') + (see ? '' : ' no') + (k === held ? ' na' : '') + (N[k].g.classList.contains('is-ti') ? ' is-ti' : ''));
        N[k].g.setAttribute('tabindex', see ? '0' : '-1'); N[k].g.setAttribute('aria-hidden', String(!see));
        N[k].g.setAttribute('aria-label', k + (S[k] ? '，在门里，回车拿出' : '，在门外，回车放进'));
      });
      var L = kan.filter(function (k) { return S[k] && lit && lit.indexOf(k) >= 0; });
      line.innerHTML = L.length > 1 ? '<path class="' + cls + '" d="M' + L.map(function (k) { return N[k].x.toFixed(1) + ' ' + N[k].y.toFixed(1); }).join('L') + (L.length > 2 ? 'Z' : '') + '"/>' : '';
    }
    function set(o) { Object.keys(o).forEach(function (k) { S[k] = o[k]; }); place(); onChange(); }
    return {
      get: function () { return Object.assign({}, S); }, set: set,
      scope: function (k) { kan = k.shen; ming = k.ming; SHEN.forEach(function (x) { S[x] = 0; }); svg.querySelector('.nm-ming').textContent = ming; hint(k.hint); place(); },
      hua: function (x, j, po) {
        cls = !j || po ? '' : j.ji > 0 ? 'good' : j.ji ? 'bad' : ''; lit = j && !po ? x : null;
        svg.setAttribute('class', cls); place();
      }
    };
  }

  var duan = {
    jmq: { at: '034-008', q: '妇人最喜金木气，旺夫贵子常有利', jie: '最喜', ji: 1, tiao: [you('金'), you('木'), you('气')], xian: ['金', '木', '气'],
      li: '气本来孤，有木作伴，又有金来修它，就不孤了。书里说落在官禄、福德宫最好。' },
    shuiqi: { at: '034-014', q: '妇人最怕见水气', jie: '最怕', ji: -1, dui: 'jmq', tiao: [you('水'), you('气'), wu('金', '没有金'), wu('木', '没有木')], xian: ['水', '气'],
      li: '气没有同伴，只有冷水来养，越养越孤。古人据此断六亲缘薄，听作古说。' },
    muluo: { at: '034-011', q: '妇人最喜见木罗，一生更有福德多', jie: '福德多', ji: 1, tiao: [you('木'), you('罗')], xian: ['木', '罗'],
      li: '木生火，罗属火。一个给，一个亮，福德宽厚。' },
    lanxin: { at: '034-012', q: '金气相逢在其命，兰心蕙性伶俐过', jie: '兰心蕙性', ji: 1, tiao: [you('木'), you('罗'), you('金'), you('气')], xian: ['木', '罗', '金', '气'],
      li: '木罗已有福德，再添金与气，福之外又多了聪明。' },

    quan: { at: '034-017', q: '若非忌曜权最盛', jie: '权最盛', ji: 1, dui: 'buxi', tiao: [you('金'), you('水'), wu('忌', '不化忌'), wu('煞', '没有流年煞')], xian: ['金', '水'],
      li: '金生水，两颗都清。只要自己不是忌曜，反而最有权柄。' },
    buxi: { at: '034-017', q: '妇人不喜金水并', jie: '不喜', ji: -1, dui: 'quan', tiao: [you('金'), you('水'), you('忌')], xian: ['金', '水', '忌'],
      li: '还是这两颗星，一旦成了忌曜，越是相生，坏得越快。' },
    liunian: { at: '034-018', q: '流年恶煞并其身', jie: '这一年要防险', ji: -1, dui: 'quan', tiao: [you('金'), you('水'), you('忌'), you('煞')], xian: ['金', '水', '忌', '煞'],
      li: '忌曜是本来就有的，流年的煞再并上来才应事。古人应在生产上，听作古说。' },

    zhongquan: { at: '034-002', q: '妇人只要罗计全，罗计得地主重权', jie: '主重权', ji: 1, tiao: [you('罗'), you('计'), you('得地')], xian: ['罗', '计', '得地'],
      li: '罗计本是凶曜。两颗都在，又落在得力的宫，凶性就成了掌权的本事。' },
    meidi: { ju: 'zhongquan', jie: '权还使不出', ji: 0, tong: true, dui: 'zhongquan', tiao: [you('罗'), you('计'), wu('得地', '没有得地')], xian: ['罗', '计'],
      li: '书里的话带着两层：要全，还要得地。少了得地，这一句不能算。' }
  };
  function ti(t, w, shen, hint, qi, ids, ming) { return { t: t, w: w, qi: qi, ids: ids, kan: { shen: shen, hint: hint, ming: ming } }; }
  var QI = {}; SHEN.forEach(function (k) { QI[k] = 0; });

  G.yan.tai('034', {
    zhi: '同一颗气星，配金木是福，配水就孤。',
    qi: QI, scene: men, max: 1,
    kong: '门里这几颗凑不成书里的句子，再放进或拿出一颗。',
    ti: [
      ti('气星配谁', '把水拖出门，换金和木进来，看兰花开不开。', ['水', '气', '金', '木', '罗'], '水', { 水: 1, 气: 1 }, ['shuiqi', 'jmq', 'muluo', 'lanxin'], '同一宫'),
      ti('金水同来', '把「忌」拖进门，再添「煞」，看花怎么垂下来。', ['金', '水', '忌', '煞'], '忌', { 金: 1, 水: 1 }, ['quan', 'buxi', 'liunian'], '命宫'),
      ti('罗计凑齐', '罗计都在了，还缺一样。把「得地」拖进来。', ['罗', '计', '得地'], '得地', { 罗: 1, 计: 1 }, ['meidi', 'zhongquan'], '命宫')
    ],
    duan: duan,
    test: function (ok) {
      ok(G.SHENG.金 === '水' && G.SHENG.木 === '火' && G.SHENG.水 === '木', '生克');
      Object.keys(duan).forEach(function (k) { duan[k].xian.forEach(function (x) { ok(duan[k].tiao.some(function (c) { return c.ok((function (o) { o[x] = 1; return o; })({})) && c.fix[x] === 1; }), k + ' 连了没要求的 ' + x); }); });
    }
  });
})();
