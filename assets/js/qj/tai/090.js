/* 090 论大运／论太岁 · 十二步运连成一圈树枝，四个转角是接木。
   s = [题, 值]。题 0：值 i 是 ZHI[i] 交 ZHI[i+1] 的接口；题 1：风起没起；题 2：谁来救（'' 庚 丙 己）。 */
(function () {
  'use strict';
  var G = window.GJT, Z = G.ZHI, W = G.ZWX;
  var ju = {
    zhuan: { at: '090-001', q: '此乃转角接木，东南西北四方转角，谓之接木', go: [0, 4] },
    si:    { at: '090-001', q: '格局凶者死，格局善者灾', go: [0, 1] },
    jia:   { at: '090-001', q: '且如甲戌接癸亥，此乃干支接木', go: [0, 10] },
    lian:  { at: '090-001', q: '气之相连，皆非接木之说', go: [0, 2] },
    feng:  { at: '090-003', q: '犹忌大风摇动则折', go: [1, 1] },
    hua:   { at: '090-003', q: '谓之移花，虽有忌星亦不损之', go: [1, 1] },
    yun:   { at: '090-003', q: '转用交运，如同换木', go: [1, 0] },
    fan:   { at: '090-007', q: '木年克土之故，谓之日犯岁君，主凶', go: [2, ''] },
    geng:  { at: '090-007', q: '倘柱中原有庚金制其甲，甲已受制则不能克戊土，谓五行有救', go: [2, '庚'] },
    bing:  { at: '090-005', q: '或丙丁火局焚木，有灾勿咎', go: [2, '丙'] },
    ji:    { at: '090-005', q: '或得己合甲亦解之，大抵太岁不可伤之', go: [2, '己'] }
  };
  var T = [
    { t: '转角', w: '拖着嫩芽沿树枝走一圈，看中间放大的接口。', qi: 2 },
    { t: '起风', w: '把流年这阵恶风拖到两棵树中间，看哪一棵折。', qi: 0 },
    { t: '犯太岁', w: '甲日的矛正指着戊年太岁。从下面拖一个字去拦住它。', qi: '' }
  ];
  var FANG = ['北方水气', '东方木气', '南方火气', '西方金气'], L = 46, R = 314, U = 32, D = 228, C = [[L, D], [L, U], [R, U], [R, D]];
  function fang(i) { return Math.floor((i + 1) % 12 / 3); }                     // 亥子丑 0，寅卯辰 1，巳午未 2，申酉戌 3
  function jiao(i) { return fang(i) !== fang((i + 1) % 12); }
  function pos(u) {                                                            // u 绕圈 0–12，自丑寅角起
    u = (u + 12) % 12; var a = C[Math.floor(u / 3)], b = C[(Math.floor(u / 3) + 1) % 4], f = u % 3 / 3;
    return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f];
  }
  function near(p) {
    var best = 0, d0 = 1e9;
    for (var u = 0; u < 12; u += .05) { var q = pos(u), d = Math.hypot(p.x - q[0], p.y - q[1]); if (d < d0) { d0 = d; best = u; } }
    return best;
  }
  function duan(s) {
    var v = s[1];
    if (s[0] === 0) {
      var a = Z[v], b = Z[(v + 1) % 12], f = FANG[fang(v)], g = FANG[fang((v + 1) % 12)];
      return jiao(v) ? { c: 'bad', b: a + '交' + b + '，转角接木', p: a + '是' + f + '，' + b + '是' + g + '，两截木头不同根，全靠接口长拢。格局好的也要受灾，格局差的更险。', j: v === 10 ? ['jia'] : v === 1 ? ['si'] : ['zhuan'] }
        : { c: 'good', b: a + '交' + b + '，一气相连', p: '两步都是' + f + '，枝条本来就连着，不用接，交运也就平顺。', j: ['lian'] };
    }
    if (s[0] === 1) return v ? { c: 'bad', b: '同一阵风，只折接口', p: '左边寅交卯是移花，摇一摇就过去。右边丑交寅是接木，新接的那一截禁不起。', j: ['feng', 'hua'] }
      : { c: '', b: '无风，两棵都站着', p: '左边一根到底，右边是两截绑在一起的。', j: ['yun'] };
    return { '': { c: 'bad', b: '日犯岁君', p: '太岁是一年里的天子，日干去克它，是以下犯上。', j: ['fan'] },
      庚: { c: 'good', b: '有救，反而得财', p: '庚金先制住甲，矛就断了。戊本来是甲的偏财，这一年反倒进财。', j: ['geng'] },
      丙: { c: '', b: '有灾，不算大咎', p: '火把木烧去，甲也就没有力气去犯太岁。', j: ['bing'] },
      己: { c: 'good', b: '合住，解了', p: '甲去合己，顾不上克戊。', j: ['ji'] } }[v];
  }

  function P(c, d, x) { return '<path class="' + c + '" d="' + d + '"' + (x || '') + '/>'; }
  function tx(x, y, t, c) { return '<text x="' + x + '" y="' + y + '" class="' + (c || '') + '">' + t + '</text>'; }
  var YE = 'M0 0C4 -12 16 -14 22 -8C18 2 8 5 0 0Z';
  function ye(x, y, r, k) { return P('ye', YE, ' transform="translate(' + x + ' ' + y + ') rotate(' + r + ') scale(' + (k || 1) + ')"'); }
  /* 放大的接口 */
  function da(i) {
    var a = Z[i], b = Z[(i + 1) % 12], j = jiao(i);
    return '<g class="da"><g class="zhi wx-' + W[j ? a : Z[(fang(i) * 3 + 0) % 12]] + '">' + (j ? P('mu', 'M96 178L168 134L180 158L108 202Z') + ye(122, 164, -50) : P('mu', 'M92 124H180V152H92Z') + ye(128, 124, -30)) + tx(j ? 138 : 124, j ? 168 : 138, a) + '</g>' +
      '<g class="zhi wx-' + W[j ? b : Z[fang(i) * 3]] + '">' + (j ? P('mu', 'M192 158L204 134L272 178L260 202Z') + ye(246, 160, 10) : P('mu', 'M179 124H268V152H179Z') + ye(226, 124, -30) + ye(206, 152, 70, .8)) + tx(j ? 230 : 236, j ? 168 : 138, b) + '</g>' +
      (j ? P('feng', 'M180 128V140M186 126L183 146L189 156L185 168') + P('sheng', 'M166 130L172 166M176 126L179 168M196 128L191 166') : P('nian', 'M104 131H168M196 145H256')) + '</g>' + tx(180, 84, j ? '接木' : '连枝', 'dz ' + (j ? 'ke' : 'sg'));
  }
  function quan() {
    var s = '';
    for (var k = 0; k < 4; k++) {
      var a = C[k], b = C[(k + 1) % 4], ux = (b[0] - a[0]) / 1, uy = (b[1] - a[1]) / 1, n = Math.hypot(ux, uy); ux /= n; uy /= n;
      var p = [a[0] + ux * 4, a[1] + uy * 4], q = [b[0] - ux * 4, b[1] - uy * 4];
      s += '<g class="wx-' + '木火金水'[k] + '">' + P('zh', 'M' + p + 'L' + q);
      for (var t = 0; t < 3; t++) {
        var u = pos(k * 3 + t + .5), z = Z[(k * 3 + 2 + t) % 12], off = [[-24, 0], [0, -20], [24, 0], [0, 21]][k];
        s += tx(u[0] + off[0], u[1] + off[1], z, 'zn') + ye(u[0] + [6, -8, -6, 10][k], u[1] + [0, 6, 0, -6][k], [-10, 60, 190, 240][k], .62);
      }
      s += '</g>';
    }
    return s + C.map(function (c, k) { var sx = c[0] === L ? 1 : -1, sy = c[1] === U ? 1 : -1; return P('bang', 'M' + (c[0] - 9 * sx) + ' ' + (c[1] + 14 * sy) + 'h' + 18 * sx + 'M' + (c[0] + 14 * sx) + ' ' + (c[1] - 9 * sy) + 'v' + 18 * sy + 'M' + (c[0] - 8 * sx) + ' ' + (c[1] - 8 * sy) + 'L' + (c[0] + 9 * sx) + ' ' + (c[1] + 9 * sy)); }).join('');
  }
  var FENG = '<g class="tok feng0" role="button" tabindex="0" aria-label="恶风"><circle class="hit" r="42"/><g class="dou">' + P('fx', 'M-34 -8H14C26 -8 26 -24 15 -24C8 -24 6 -17 10 -14M-28 2H26C40 2 40 18 28 18C21 18 20 11 24 9M-34 12H4C14 12 13 25 4 25') + '</g></g>';
  function shu(x, jie) {
    return '<g class="shu" transform="translate(' + x + ' 0)"><g class="wx-' + (jie ? '水' : '木') + '">' + P('mu', 'M-11 232V158H11V232Z') + tx(0, 196, jie ? '丑' : '寅') + '</g>' +
      '<g class="' + (jie ? 'duan' : 'yao') + ' wx-木">' + P('mu', jie ? 'M-10 157L0 148L10 157V92H-10Z' : 'M-11 160H11L8 92H-8Z') + P('zhix', 'M0 92V62M-4 104L-34 74M4 104L34 76M0 78L-16 54M0 78L16 52') + [[-34, 74, 200], [-30, 70, 250], [34, 76, -20], [30, 72, -70], [-16, 54, 230], [16, 52, -40], [0, 62, -90], [-4, 60, 200], [4, 60, -20]].map(function (y) { return ye(y[0], y[1], y[2], 1.05); }).join('') + tx(0, 126, jie ? '寅' : '卯') + '</g>' +
      (jie ? P('bang', 'M-14 150H14M-14 156H14M-14 162H14') : '') + tx(0, 246, jie ? '接木' : '移花', 'dz') + '</g>';
  }
  function sui() {
    return '<g transform="translate(0 -34)">' + P('tai', 'M206 196H344V212H206ZM218 180H332V196H218ZM230 164H320V180H230Z') + '<g class="wx-土"><path class="mian" d="M243 96H307L301 86H249ZM248 96V110M256 96V112M294 96V112M302 96V110"/><circle class="q" cx="275" cy="132" r="25"/>' + tx(275, 132, '戊') + '</g>' + tx(275, 68, '太岁', 'dz') +
      '<g class="mao"><path class="gan0" d="M92 148L150 142"/><g class="jiant"><path class="gan0" d="M148 142L222 135"/><path class="ren0" d="M220 125L242 133L222 145Z"/></g></g><g class="jia wx-木"><circle class="q" cx="74" cy="150" r="25"/>' + tx(74, 150, '甲') + '</g>' + tx(74, 196, '日主', 'dz') + P('huo', 'M52 126C44 108 56 104 54 90C68 98 66 108 74 112C78 100 74 92 84 84C86 100 102 106 97 126') + P('jie0', 'M100 152C108 144 118 144 124 152C118 160 108 160 100 152M124 152H134') + '</g>';
  }
  var TS = { 庚: [[108, 232], [136, 84]], 丙: [[180, 232], [74, 48]], 己: [[252, 232], [152, 118]] };

  function init(el, api) {
    var s = [0, 2], built = -1, svg;
    el.innerHTML = '<div class="t-tabs"></div><p class="gt-wen"></p><div class="gt-stage"></div><div class="gt-jie" aria-live="polite"></div>';
    function $(q) { return el.querySelector(q); }
    function mv(e, p) { e.style.transform = 'translate(' + p[0] + 'px,' + p[1] + 'px)'; }
    function key(g, f) { g.addEventListener('keydown', function (ev) { var d = { ArrowLeft: -1, ArrowDown: -1, ArrowRight: 1, ArrowUp: 1, Enter: 1, ' ': 1 }[ev.key]; if (d) { ev.preventDefault(); svg.classList.remove('hint'); f(d); draw(); } }); }
    function build() {
      built = s[0];
      $('.t-tabs').innerHTML = api.tabs(T.map(function (t) { return t.t; }), s[0], 'data-j');
      $('.gt-wen').textContent = T[s[0]].w;
      $('.gt-stage').innerHTML = '<svg class="hint t' + s[0] + '" viewBox="0 0 360 256" role="group" aria-label="' + T[s[0]].t + '">' + (s[0] === 0 ? quan() + '<g class="zhong"></g><g class="tok ya" role="button" tabindex="0" aria-label="嫩芽"><circle class="hit" r="30"/><g class="dou"><circle class="q" r="15"/>' + P('yaz', 'M0 9V-2M0 1C-9 1 -10 -6 -9 -9C-3 -9 0 -5 0 -1C0 -6 4 -10 9 -10C10 -4 6 0 0 1') + '</g></g>'
        : s[0] === 1 ? P('di', 'M20 232H340') + shu(92, 0) + shu(268, 1) + FENG
        : sui() + Object.keys(TS).map(function (k) { return '<g class="tok zi0 wx-' + G.GWX[k] + '" data-k="' + k + '" role="button" tabindex="0" aria-label="' + k + '"><circle class="hit" r="30"/><g class="dou"><circle class="q" r="19"/>' + tx(0, 0, k) + '</g></g>'; }).join('')) + '</svg>';
      svg = $('svg');
      [].forEach.call(svg.querySelectorAll('.tok'), function (g) {
        var k = g.getAttribute('data-k'), p0, a, far;
        function home() { return s[0] === 1 ? s[1] ? [180, 110] : [180, 38] : TS[k][s[1] === k ? 1 : 0]; }
        api.drag(g, {
          start: function (p) { p0 = p; far = 0; svg.classList.remove('hint'); g.classList.add('tuo'); a = s[0] ? home() : 0; },
          move: function (p) {
            far = Math.max(far, Math.hypot(p.x - p0.x, p.y - p0.y)); if (far < 6) return;
            if (!s[0]) { var u = near(p); mv(g, pos(u)); var i = (Math.round(u) + 1) % 12; if (i !== s[1]) { s[1] = i; draw(1); } } else mv(g, [a[0] + p.x - p0.x, a[1] + p.y - p0.y]);
          },
          end: function (p, e) {
            g.classList.remove('tuo');
            if (e.type !== 'pointercancel') {
              if (s[0] === 1) s[1] = far < 6 ? 1 - s[1] : p.y > 72 ? 1 : 0;
              else if (s[0] === 2) s[1] = far < 6 ? s[1] === k ? '' : k : p.y < 198 ? k : s[1] === k ? '' : s[1];
              else if (far < 6) s[1] = (s[1] + 1) % 12;
            }
            draw();
          }
        });
        key(g, function (d) { if (!s[0]) s[1] = (s[1] + d + 12) % 12; else if (s[0] === 1) s[1] = 1 - s[1]; else s[1] = s[1] === k ? '' : k; });
      });
    }
    function draw(ing) {
      if (built !== s[0]) build();
      var r = duan(s);
      if (!s[0]) { $('.zhong').innerHTML = da(s[1]); svg.classList.toggle('xian', jiao(s[1])); if (!ing) mv($('.ya'), pos((s[1] + 11) % 12)); }
      if (s[0] === 1) { svg.classList.toggle('gua', !!s[1]); mv($('.feng0'), s[1] ? [180, 110] : [180, 38]); }
      if (s[0] === 2) { svg.setAttribute('data-j', s[1]); [].forEach.call(svg.querySelectorAll('.zi0'), function (g) { var k = g.getAttribute('data-k'); mv(g, TS[k][s[1] === k ? 1 : 0]); g.setAttribute('aria-pressed', s[1] === k); }); }
      $('.gt-jie').innerHTML = '<b class="' + r.c + '">' + r.b + '</b><p>' + r.p + '</p>';
      api.light(r.j);
    }
    $('.t-tabs').addEventListener('click', function (ev) { var b = ev.target.closest('[data-j]'); if (b) { var n = +b.getAttribute('data-j'); s = [n, T[n].qi]; draw(); } });
    draw();
    return { go: function (v) { s = v.slice(); draw(); } };
  }
  function test(ok) {
    Object.keys(ju).forEach(function (k) { ok(duan(ju[k].go).j.indexOf(k) >= 0, k + ' 去了不亮'); });
    ok(Z.split('').map(function (z, i) { return jiao(i) ? z + Z[(i + 1) % 12] : ''; }).join('') === '丑寅辰巳未申戌亥', '四转角');
    for (var i = 0; i < 12; i++) ok(FANG[fang(i)].indexOf(['水', '木', '火', '金'][fang(i)]) > 0 && (W[Z[i]] === '土' || FANG[fang(i)].indexOf(W[Z[i]]) > 0), '方气 ' + Z[i]);
    ok(G.KE[G.GWX.甲] === G.GWX.戊 && G.KE[G.GWX.庚] === '木' && G.SHENG.木 === G.GWX.丙, '生克');
  }
  G.def('090', { zhi: '交运像给树接枝，换到另一方的那个接口最险。', ju: ju, init: init, test: test });
})();
