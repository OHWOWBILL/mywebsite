// kit: pan
/* 043 十二宫活变看法 · 一座州城里套一个县：宫主是外城，度主是里屋，离命近的那层伤了才真疼。
   命在亥宫（宫主木），亥宫四段宿度：危月、室火、壁水、奎木。
   s = [tab, k]：0 来的星；1 命度在哪一宿；2 '' | gong | zhu | er（宫坏、主坏）；3 凶星所在宫 */
(function () {
  'use strict';
  var G = window.GJT, X = G.xing, Z = G.ZHI, GONG = '木', M = '寅';
  var DU = { 危: '月', 室: '火', 壁: '水', 奎: '木' }, DUS = ['奎', '壁', '室', '危'], WU = ['金', '水', '木', '火', '土'];
  var ju = {
    zhou: { at: '043-002', q: '盖宫主州郡也，度主县邑也。由县而州，县为切近', go: [0, '木'] },
    zhong: { at: '043-004', q: '以宫为轻，度主为重，最怕外星来克命度者为忌', go: [0, '水'] },
    jin:  { at: '043-002', q: '须是以度主为要，宫主次之', go: [0, '金'] },
    bian: { at: '043-013', q: '随其所缠，品藻浅深', go: [1, '奎'] },
    shi:  { at: '043-013', q: '殊不知一宫之星，自有六七等议论', go: [1, '室'] },
    zu:   { at: '043-011', q: '先看其宫，后看其主。凡宫为祖，起星为己', go: [2, ''] },
    chuang: { at: '043-011', q: '若起星居高，无祖业，自创成', go: [2, 'gong'] },
    shou: { at: '043-011', q: '若宫好，主起不好，虽有田宅而不能受用', go: [2, 'zhu'] },
    tian: { at: '043-040', q: '田宅与疾厄相貌同一局', go: [3, '亥'] },
    guan: { at: '043-040', q: '官禄与财帛奴仆同一局', go: [3, '巳'] },
    qi:   { at: '043-040', q: '妻妾与福德兄弟同局也', go: [3, '申'] },
    po:   { at: '043-041', q: '凡看各宫神各主星，俱要论三方对照', go: [3, '午'] }
  };
  var TAB = [
    { t: '外城与里屋', w: '把水拖进城，看它打到外城还是里屋，再换金试。', k: '' },
    { t: '同宫换一度', w: '外面的水没动。把命灯挪到城里另一间屋，再看。', k: '室' },
    { t: '先宫后主', w: '把两张煞签拖到祖屋上、主人身上，看家业怎么变。', k: '' },
    { t: '一星动三宫', w: '拖着凶星走，看它一颗星同时牵动哪三宫。', k: '亥' }
  ];
  /* 来的星 a 对城与屋 */
  function gong(a, du) {
    var g = G.rel(a, GONG), d = G.rel(a, X.wuxing(DU[du])), D = DU[du], w = D === '月' ? '月（属水）' : D;
    var R = d === '克' ? ['打到里屋，重', a + '克度主' + w + '，灯灭了。' + (g === '生' ? '它明明在生宫主木，外城再好也补不回来。' : ''), 'zhong', 'bad'] :
      g === '克' ? ['只伤外城，轻', a + '克宫主木，城墙裂了。' + (d === '受克' ? '里屋的' + w + '反而克得住它，灯还亮着。' : d === '生' ? '它却生着度主' + w + '，灯更亮。' : '里屋没伤着。'), 'jin', ''] :
      d === '生' ? ['养到里屋，好', a + '生度主' + w + '，灯添了油。', 'zhou', 'good'] :
      ['里外都没伤', a + '不克宫主木，也不克度主' + w + '。', 'zhou', ''];
    return { g: g, d: d, R: R };
  }
  var JIA = {
    '':   ['宫好，主也好', '田宅宫是祖上留下的，宫主星是自己。两样都没碰着煞，守得住也用得上。<span class="gt-tong">通用</span>', 'zu', 'good'],
    gong: ['祖业没了，自己盖', '破耗劫守在田宅宫，祖屋塌了。主星站得高，自己另起一座。', 'chuang', 'good'],
    zhu:  ['有屋，享不到', '宫好而主星落得不好，屋在，人住不进去。要拆旧换新才行。', 'shou', 'bad'],
    er:   ['书里没写这一格', '只说了一好一坏的两种。两样都坏，照理是里外都靠不上。<span class="gt-tong">通用</span>', 'zu', 'bad']
  };

  function P(c, d) { return '<path class="' + c + '" d="' + d + '"/>'; }
  /* 有垛口的城墙，俯看一圈 */
  function cheng(x, y, w, h) {
    var o = '<rect class="sx-di" x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '"/><rect class="sx-qiang" x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '"/>', i, d = '';
    for (i = x + 20; i < x + w - 12; i += 16) d += 'M' + i + ' ' + (y - 4) + 'h7M' + i + ' ' + (y + h + 4) + 'h7';
    for (i = y + 20; i < y + h - 12; i += 16) d += 'M' + (x - 4) + ' ' + i + 'v7M' + (x + w + 4) + ' ' + i + 'v7';
    return o + P('sx-duo', d) + [[x, y], [x + w, y], [x, y + h], [x + w, y + h]].map(function (c) { return '<rect class="sx-lou" x="' + (c[0] - 8) + '" y="' + (c[1] - 8) + '" width="16" height="16"/>'; }).join('');
  }
  var DENG = '<circle class="guang" r="30"/><path class="zhan" d="M-13 4Q0 15 13 4M0 11V18M-8 18H8"/><path class="yan" d="M0 -16C6 -8 7 -2 4 2C2 5 -2 5 -4 2C-7 -2 -5 -8 0 -16Z"/>';
  function wu(x, y, w, h, c) { return '<g class="sx-wu" ' + (c ? 'data-wu="' + c + '"' : '') + '><path class="ding" d="M' + (x - 7) + ' ' + y + 'L' + (x + w / 2) + ' ' + (y - 20) + 'L' + (x + w + 7) + ' ' + y + 'Z"/><rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '"/></g>'; }
  function tool(k, x, y, body, lab) { return '<g class="tl" data-k="' + k + '" role="button" tabindex="0" aria-label="' + lab + '"><rect class="hit" x="' + (x - 26) + '" y="' + (y - 24) + '" width="52" height="48"/><g class="tuo"><g class="dou" ><g transform="translate(' + x + ' ' + y + ')">' + body + '</g></g></g></g>'; }
  function star(k) { return '<g class="gt-node wx-' + X.wuxing(k) + '"><circle r="17"/><text>' + k + '</text></g>'; }
  function qian(t, w) { return '<g class="sx-qian"><rect x="' + -w / 2 + '" y="-14" width="' + w + '" height="28" rx="5"/><text>' + t + '</text></g>'; }
  function tu(n) {
    if (n === 0) return cheng(104, 26, 226, 166) + '<text class="sx-zi" x="217" y="48">州城，宫主<tspan class="wx-木">木</tspan></text>' + wu(177, 102, 80, 62) + '<g class="sx-deng" transform="translate(217 130)">' + DENG + '</g><text class="sx-zi" x="217" y="178">县里，度主<tspan class="wx-火">火</tspan></text>' +
      P('sx-lie', 'M104 74l12 10l-9 9l14 12l-10 10M104 132l10 8l-7 10') + '<circle class="sx-wei" cx="46" cy="110" r="21"/><g class="xian"></g>' +
      WU.map(function (k, i) { return tool(k, 52 + i * 64, 240, star(k), k); }).join('');
    if (n === 1) return cheng(20, 92, 320, 164) + '<text class="sx-zi" x="276" y="114">亥宫，宫主<tspan class="wx-木">木</tspan></text><g transform="translate(180 30)">' + star('水') + '</g>' +
      DUS.map(function (d, i) { var x = 58 + i * 81.5; return wu(x - 27, 158, 54, 52, d) + '<text class="sx-du wx-' + X.wuxing(DU[d]) + '" x="' + x + '" y="230">' + d + '<tspan class="z">' + DU[d] + '</tspan></text><rect class="hit" data-du="' + d + '" x="' + (x - 38) + '" y="130" width="76" height="118"/>'; }).join('') +
      '<g class="xian"></g><g class="sx-deng yi" role="slider" tabindex="0" aria-label="命度" aria-valuemin="1" aria-valuemax="4"><circle class="hit" r="30"/><g class="dou">' + DENG + '</g></g>';
    return '<path class="sx-ping" d="M0 200H360"/>' +
      '<g class="sx-zu">' + P('ding', 'M22 104L98 54L174 104Z') + P('body', 'M36 104V200H160V104M82 200V144H114V200M50 124H70V146H50ZM126 124H146V146H126Z') + '</g><g class="sx-yan">' + P('', 'M134 62c-8 -9 8 -15 0 -26M146 70c-8 -9 8 -15 0 -24') + '</g>' +
      '<g class="sx-ta">' + P('ding', 'M18 200L60 150L92 168L128 138L176 200Z') + P('body', 'M58 200L70 170M104 200L98 160M134 200L142 176') + '</g><g class="sx-suo">' + P('', 'M78 150L118 190M118 150L78 190') + '</g>' +
      '<g class="sx-xin">' + P('ding', 'M262 128L304 98L346 128Z') + P('body', 'M272 128V200H336V128M294 200V160H314V200') + '</g>' +
      '<g class="sx-ren">' + '<circle cx="226" cy="140" r="11"/>' + P('', 'M226 151C212 156 209 170 208 200H244C243 170 240 156 226 151M214 166L226 178L238 166') + '</g>' +
      '<text class="sx-zi" x="98" y="18">田宅宫，祖上的</text><text class="sx-zi" x="226" y="112">主星，自己</text>' +
      tool('gong', 98, 240, qian('劫耗', 48), '劫耗，落到田宅宫') + tool('zhu', 226, 240, qian('失陷', 48), '失陷，落到主星');
  }

  function init(el, api) {
    var s = [0, ''], built = -1, B, last, moved = false;
    el.innerHTML = '<div class="t"></div><p class="gt-wen"></p><div class="h"></div><div class="gt-jie" aria-live="polite"></div>';
    var $ = function (q) { return el.querySelector(q); }, $$ = function (q) { return [].slice.call(el.querySelectorAll(q)); };
    function once() { moved = true; var e = $('.hint'); if (e) e.classList.remove('hint'); }
    function set(k) { if (s[1] !== k) { s[1] = k; draw(); } }
    function flip(k) { var a = s[1] === 'er' ? ['gong', 'zhu'] : s[1] ? [s[1]] : [], i = a.indexOf(k); if (i >= 0) a.splice(i, 1); else a.push(k); set(a.length === 2 ? 'er' : a[0] || ''); }
    function bind() {
      $$('.tl').forEach(function (g) {
        var k = g.dataset.k, t = g.querySelector('.tuo'), p0, far;
        function tap() { if (s[0] === 0) set(s[1] === k ? '' : k); else flip(k); }
        api.drag(g, {
          start: function (p) { p0 = p; far = 0; once(); g.classList.add('na'); },
          move: function (p) { var x = p.x - p0.x, y = p.y - p0.y; far = Math.max(far, Math.abs(x) + Math.abs(y)); if (far > 5) t.style.transform = base(g, k, x, y); },
          end: function (p) {
            g.classList.remove('na'); t.style.transform = base(g, k, 0, 0);
            if (far <= 5) { tap(); return; }
            if (s[0] === 0) set(p.y < 205 ? k : s[1] === k ? '' : s[1]);
            else if ((p.y < 205) !== on(k)) flip(k);
          }
        });
        g.addEventListener('keydown', function (ev) { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); once(); tap(); } });
      });
      var y = $('.yi');
      if (y) {
        api.drag(y, { start: once, move: function (p) { set(DUS[Math.max(0, Math.min(3, Math.round((p.x - 58) / 81.5)))]); } });
        y.addEventListener('keydown', function (ev) { var d = { ArrowLeft: 3, ArrowRight: 1, Enter: 1, ' ': 1 }[ev.key]; if (d) { ev.preventDefault(); once(); set(DUS[(DUS.indexOf(s[1]) + d) % 4]); } });
      }
    }
    function on(k) { return s[0] === 0 ? s[1] === k : s[1] === k || s[1] === 'er'; }
    function base(g, k, x, y) {   // 已用上的星停在城外，签贴在屋上
      if (on(k)) { if (s[0] === 0) { x += 46 - (52 + WU.indexOf(k) * 64); y += -130; } else y += k === 'gong' ? -158 : -50; }
      return 'translate(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px)';
    }
    function build() {
      built = s[0]; B = null;
      $('.t').innerHTML = api.tabs(TAB.map(function (t) { return t.t; }), s[0], 'data-j');
      $('.gt-wen').textContent = TAB[s[0]].w;
      if (s[0] === 3) {
        $('.h').innerHTML = '<div class="p"></div>';
        B = api.pan($('.p'), { stars: { 凶星: s[1] }, ming: M, ren: true, drag: ['凶星'], hint: '凶星', look: { 凶星: { wx: '火' } }, onChange: function (v) { s[1] = v.at.凶星; draw(); } });
        return;
      }
      $('.h').innerHTML = '<svg class="' + (moved ? '' : 'hint') + '" viewBox="0 0 360 270" role="group" aria-label="' + TAB[s[0]].t + '">' + api.DEFS + tu(s[0]) + '</svg>';
      bind();
    }
    function draw() {
      if (built !== s[0]) build();
      var k = s[1], R, e, svg = $('.h svg');
      if (s[0] === 0) {
        e = k ? gong(k, '室') : null;
        R = e ? e.R : ['外城是宫，里屋是度', '命就住在里屋。两层都受伤的时候，先看近的。', 'zhou', ''];
        svg.classList.toggle('lie', !!e && e.g === '克');
        deng(e && e.d);
        $('.xian').innerHTML = !e ? '' : (e.g === '克' || e.g === '生' ? api.link({ x: 46, y: 110, r: 18 }, { x: 102, y: 84, r: 0 }, { kind: e.g === '克' ? 'ke' : 'sheng' }) : '') +
          (e.d === '克' || e.d === '生' ? api.link({ x: 46, y: 110, r: 18 }, { x: 217, y: 132, r: 22 }, { kind: e.d === '克' ? 'ke' : 'sheng' }) : '');
      } else if (s[0] === 1) {
        e = gong('水', k); var x = 58 + DUS.indexOf(k) * 81.5;
        R = e.d === '比' ? ['同是水，不伤', k + '度的主星' + (DU[k] === '月' ? '月也属水' : '就是水') + '，来的是同类。', 'bian', ''] : e.d === '克' ? ['水来就灭', '室度主星是火，怕水。宫没换，来的星没换，只差一间屋。', 'shi', 'bad'] : ['水来反好', '奎度主星是木，水正好生它。刚才要命的水，换一间就成了养它的。', 'bian', 'good'];
        $('.yi').style.transform = 'translate(' + x + 'px,180px)'; $('.yi').setAttribute('aria-valuenow', DUS.indexOf(k) + 1); $('.yi').setAttribute('aria-valuetext', k + '度');
        $$('[data-wu]').forEach(function (g) { g.classList.toggle('zhu', g.dataset.wu === k); });
        deng(e.d);
        $('.xian').innerHTML = e.d === '比' ? '' : api.link({ x: 180, y: 30, r: 18 }, { x: x, y: 180, r: 24 }, { kind: e.d === '克' ? 'ke' : 'sheng' });
      } else if (s[0] === 2) {
        R = JIA[k]; ['gong', 'zhu'].forEach(function (c) { svg.classList.toggle(c, on(c)); });
      } else {
        var h = [k].concat(X.sanhe(k)), n = h.map(function (z) { return X.renAt(M, z); }), m = {};
        h.forEach(function (z, i) { m[z] = i ? 'bad1' : 'bad3'; });
        B.mark(m).lines(h.slice(1).map(function (z) { return { a: '凶星', b: z, kind: 'gong', bad: 1 }; }));
        var key = n.indexOf('田宅') >= 0 ? 'tian' : n.indexOf('官禄') >= 0 ? 'guan' : n.indexOf('福德') >= 0 ? 'qi' : 'po';
        R = [n.join('、'), '凶星坐在' + n[0] + '，从三合照到' + n[1] + '和' + n[2] + '，一处坏，三处都要看。' + (key === 'po' ? '这一组书里没列，照三合推。<span class="gt-tong">通用</span>' : ''), key, 'bad'];
      }
      $$('.tl').forEach(function (g) { g.classList.toggle('yong', on(g.dataset.k)); g.setAttribute('aria-pressed', on(g.dataset.k)); g.querySelector('.tuo').style.transform = base(g, g.dataset.k, 0, 0); });
      $('.gt-jie').innerHTML = '<b class="' + R[3] + '">' + R[0] + '</b><p>' + R[1] + '</p>';
      if (s[0] + R[2] !== last) { last = s[0] + R[2]; api.light([R[2]]); }
    }
    function deng(r) { var g = $('.sx-deng'); g.classList.toggle('mie', r === '克'); g.classList.toggle('wang', r === '生'); }
    el.addEventListener('click', function (ev) {
      var t = ev.target.closest('[data-j]'), d = ev.target.closest('[data-du]');
      if (t) go([+t.dataset.j, TAB[t.dataset.j].k]); else if (d) { once(); set(d.dataset.du); }
    });
    function go(v) { var same = built === v[0]; s = v.slice(); if (same && B) B.hint().set({ at: { 凶星: s[1] } }); draw(); }
    draw();
    return { go: go };
  }

  function test(ok, text) {
    ok(G.GONG.亥 === GONG, '亥宫主木');
    DUS.forEach(function (d) { ok(X.XIU.亥.indexOf(d) >= 0 && X.xiuZhu(d) === DU[d], d + ' 度主'); });
    ok(gong('水', '室').R[3] === 'bad' && gong('水', '奎').R[3] === 'good' && /外城/.test(gong('金', '室').R[0]), '两层轻重');
    Z.split('').forEach(function (z) { var n = [z].concat(X.sanhe(z)).map(function (c) { return X.renAt(M, c); }).sort().join(); ok(['田宅,疾厄,相貌', '官禄,财帛,奴仆', '妻妾,福德,兄弟', '命宫,迁移,男女'].map(function (t) { return t.split(',').sort().join(); }).indexOf(n) >= 0, z + n); });
    ok(['tian', 'guan', 'qi', 'po'].every(function (k, i) { return X.renAt(M, ju[k].go[1]) && [['田宅', '疾厄', '相貌'], ['官禄', '财帛', '奴仆'], ['妻妾', '福德', '兄弟'], ['命宫', '迁移', '男女']][i].indexOf(X.renAt(M, ju[k].go[1])) >= 0; }), '同局去处');
  }
  G.def('043', { zhi: '宫主像州，度主像县，贴身那一层伤了才重。', ju: ju, init: init, test: test });
})();
