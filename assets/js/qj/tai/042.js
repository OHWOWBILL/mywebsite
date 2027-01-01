/* 042 后天口诀／至宝论 · 一座牌坊
   匾是格名，两根柱是成格的两颗星，柱脚是它们落的地方。柱脚不对，匾还写着，人却不是那个人。
   s = { tab, l, r }：tab 0 的 l、r 是站在戌、子上的星；其余是左右柱脚 */
(function () {
  'use strict';
  var G = window.GJT, X0 = [96, 264];
  var ju = {
    jw:  { at: '042-015', q: '水漂白羊之宫，木入宝瓶之地', go: [0, '水', '木'] },
    jw2: { at: '042-015', q: '若使水子木戌，非此论也', go: [0, '木', '水'] },
    qi:  { at: '042-025', q: '又问唐符国印，守命为奇', go: [1, '实', '实'] },
    kong: { at: '042-026', q: '甲寅旬中，子丑空亡之地，土空则崩，何富之有', go: [1, '空', '空'] },
    han: { at: '042-020', q: '命居于败乡，地耗破碎守照，得斗杓为聪明文善之人', go: [2, '败', '破'] },
    shang: { at: '042-022', q: '值斗杓，兼禄动，长生得局入格，此为上格，贵命矣', go: [2, '禄', '生'] },
    zhong: { at: '042-022', q: '无贵禄守命，得生旺官，亦为中格', go: [2, '败', '生'] },
    xia: { at: '042-022', q: '有劫刃耗的相刑，则为下格', go: [2, '刃', '破'] }
  };
  var TAB = [
    { t: '经纬夹拱', w: '匾上写着贵格，人却是个买卖人。把水拖到右边，和木对调。', bian: '经纬夹拱', l: '水', r: '木' },
    { t: '唐符国印', w: '符和印都踩在空地上。把「实」拖到两根柱脚下。', bian: '唐符国印', l: '空', r: '空', zhu: ['符', '印'], kuai: ['实', '空'] },
    { t: '斗杓坐命', w: '同一块匾，换柱脚。先把「禄」和「生」拖到两边，再试「刃」。', bian: '斗杓坐命', l: '败', r: '破', zhu: ['', ''], kuai: ['禄', '生', '刃', '败', '破'] }
  ];
  var MING = { 空: '空亡', 实: '不空', 禄: '禄', 生: '长生', 刃: '劫刃', 败: '败乡', 破: '破碎' };
  function han(s, c) { return s.l === c || s.r === c; }
  /* 返回 [左柱稳, 右柱稳, 门里的人, 结论, 好坏, 理, 原文] */
  function duan(s) {
    if (s.tab === 0) return s.l === '水' ? [0, 0, '商贾', '不成贵格', 'bad', '甲寅生人，命在亥，木在子、水在戌，两边夹得整整齐齐。可是两颗都踩错了地方，木伤福德，水伤财帛，好星反倒坏事。', ['jw']] :
      [1, 1, '', '对调，另论', 'good', '还是水和木夹着命宫，只对调了座位：水回子，木到戌。老仙说，这样就不能照前面那样断了。', ['jw2']];
    if (s.tab === 1) {
      var a = s.l === '实' ? 1 : 0, b = s.r === '实' ? 1 : 0;
      return a && b ? [1, 1, '', '符印得用', 'good', '符守身，印守命，脚下不空，才当得起「守命为奇」。<span class="gt-tong">不空一格，通用</span>', ['qi']] :
        a || b ? [a, b, '', '还塌着一边', 'bad', (a ? '命在丑' : '身在子') + '仍是空亡，匾照样挂不平。', ['kong']] :
          [0, 0, '不富不贵', '土空则崩', 'bad', '丙辰生人，命在丑，身在子，符印一个不少。丙辰在甲寅旬，子丑正好空亡，地是空的，印也就按不实。', ['kong']];
    }
    var ok = { 禄: 1, 生: 1 }, L = ok[s.l] || 0, R = ok[s.r] || 0;
    if (han(s, '刃')) return [L, R, '', '下格', 'bad', '斗杓还坐在命上，劫刃一来相刑，格就落到最下一等。', ['xia']];
    if (han(s, '禄') && han(s, '生')) return [1, 1, '', '上格，贵命', 'good', '甲戌生人，命在寅，也是斗杓坐命。多了禄和长生托着，同一块匾就立住了。', ['shang']];
    if (han(s, '生')) return [L, R, '', '中格', '', '没有贵禄守命，得了生旺，也还撑得起半边。', ['zhong']];
    if (han(s, '禄')) return [L, R, '', '还差长生', 'dim', '书里说的上格，要禄动，还要长生得局。只有禄的这一格，书里没写。', ['shang']];
    return [0, 0, '寒儒', '有才，不贵', 'bad', '戊寅生人，命在酉，正坐斗杓，所以聪明能文。脚下却是败乡，又有破碎照着，一生清寒。', ['han']];
  }
  var WX = { 水: '水', 木: '木' };
  function kuai(k) { return '<path class="pf-shi ' + ('实禄生'.indexOf(k) >= 0 ? 'hao' : k === '空' ? 'kong' : 'huai') + '" d="M-27 -14H27L33 14H-33Z"/><text>' + k + '</text>'; }
  function tu(t) {
    var T = TAB[t], h = '<path class="pf-di" d="M16 226H344"/>';
    h += '<g class="pf-ren"><circle cx="180" cy="165" r="10"/><path d="M159 225C159 192 167 181 180 181S201 192 201 225Z"/></g><text class="pf-shui" x="180" y="243"></text>';
    h += X0.map(function (x, i) {
      var c = i ? 'r' : 'l';
      return '<g class="pf-zhu ' + c + '"><path d="M' + (x - 11) + ' 92H' + (x + 11) + 'V198H' + (x - 11) + 'Z"/>' + (t ? '<text x="' + x + '" y="146">' + T.zhu[i] + '</text>' : '') + '</g>' +
        '<g class="pf-jiao ' + c + '" transform="translate(' + x + ' 212)">' + (t ? '' : '<path class="pf-shi" d="M-27 -14H27L33 14H-33Z"/><text>' + (i ? '子' : '戌') + '</text>') + '</g>';
    }).join('');
    h += '<g class="pf-ding"><path class="pf-liang" d="M70 78H290V94H70Z"/><path class="pf-wa" d="M44 56C62 54 72 44 82 30H278C288 44 298 54 316 56C306 62 300 66 290 66H70C60 66 54 62 44 56Z"/><path class="pf-ji" d="M82 30C74 26 72 20 74 14M278 30C286 26 288 20 286 14M110 31V62M145 31V62M180 31V62M215 31V62M250 31V62"/>' +
      '<g class="pf-bian"><path class="pf-sheng" d="M136 92V104M224 92V104"/><rect x="122" y="102" width="116" height="34" rx="4"/><text x="180" y="120">' + T.bian + '</text></g></g>';
    if (!t) h += ['木', '水'].map(function (k) { return '<g class="pf-xing" data-k="' + k + '" role="button" tabindex="0" aria-label="' + k + '，回车对调"><circle class="pf-hit" r="30" cy="160"/><g class="d gt-node wx-' + WX[k] + '"><circle r="20" cy="160"/><text y="161">' + k + '</text></g></g>'; }).join('');
    else h += T.kuai.map(function (k, i) { var x = 180 + (i - (T.kuai.length - 1) / 2) * 70; return '<g class="pf-tuo" data-k="' + k + '" role="button" tabindex="0" aria-label="' + MING[k] + '"><rect class="pf-hit" x="' + (x - 34) + '" y="254" width="68" height="44"/><g class="m"><g class="d" transform="translate(' + x + ' 276)">' + kuai(k) + '</g></g></g>'; }).join('');
    return h;
  }

  function init(el, api) {
    var s = { tab: 0, l: '水', r: '木' }, built = -1, seen = {};
    el.innerHTML = '<div class="t"></div><p class="gt-wen"></p><div class="gt-stage"><svg viewBox="0 0 360 302" role="group" aria-label="牌坊"></svg></div><div class="gt-jie" aria-live="polite"></div>';
    var $ = function (q) { return el.querySelector(q); }, $$ = function (q) { return [].slice.call(el.querySelectorAll(q)); }, svg = $('svg');
    function peng() { seen[s.tab] = 1; svg.classList.remove('hint'); }
    function swap() { var t = s.l; s.l = s.r; s.r = t; draw(); }
    function key(g, f) { g.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); peng(); f(); } }); }
    function build() {
      built = s.tab; svg.innerHTML = tu(s.tab); svg.classList.toggle('hint', !seen[s.tab]);
      svg.setAttribute('viewBox', s.tab ? '0 10 360 290' : '0 4 360 256');
      $('.t').innerHTML = api.tabs(TAB.map(function (t) { return t.t; }), s.tab, 'data-t');
      $('.gt-wen').textContent = TAB[s.tab].w;
      $$('.pf-xing').forEach(function (g) {
        var k = g.dataset.k, x0, q0, mv;
        api.drag(g, {
          start: function (p) { peng(); q0 = p.x; x0 = X0[s.l === k ? 0 : 1]; mv = 0; g.classList.add('na'); svg.appendChild(g); },
          move: function (p) { var x = Math.max(70, Math.min(290, x0 + p.x - q0)); mv = Math.max(mv, Math.abs(p.x - q0)); if ((x > 180) !== (s.r === k)) swap(); g.style.transform = 'translateX(' + x + 'px)'; },
          end: function () { g.classList.remove('na'); if (mv < 6) swap(); else draw(); }
        });
        key(g, swap);
      });
      $$('.pf-tuo').forEach(function (g) {
        var k = g.dataset.k, m = g.querySelector('.m'), p0, far;
        function lun() { s[s.l === k ? 'r' : 'l'] = k; draw(); }
        api.drag(g, {
          start: function (p) { peng(); p0 = p; far = 0; svg.appendChild(g); },
          move: function (p) { far = Math.max(far, Math.abs(p.x - p0.x) + Math.abs(p.y - p0.y)); m.setAttribute('transform', 'translate(' + (p.x - p0.x) + ' ' + (p.y - p0.y) + ')'); $$('.pf-jiao').forEach(function (e, i) { e.classList.toggle('jie', p.y < 250 && (p.x > 180) === !!i); }); },
          end: function (p, e) {
            m.removeAttribute('transform'); $$('.pf-jiao').forEach(function (e) { e.classList.remove('jie'); });
            if (e.type === 'pointercancel') return;
            if (far < 7) lun(); else if (p.y < 250) { s[p.x > 180 ? 'r' : 'l'] = k; draw(); }
          }
        });
        key(g, lun);
      });
    }
    function draw() {
      if (built !== s.tab) { build(); svg.getBoundingClientRect(); }
      var d = duan(s), a = d[0] ? 0 : 12, b = d[1] ? 0 : 12;
      if (s.tab) ['l', 'r'].forEach(function (c) { var g = $('.pf-jiao.' + c); if (g.dataset.v !== s[c]) { g.dataset.v = s[c]; g.innerHTML = '<g class="in">' + kuai(s[c]) + '</g>'; } });
      else $$('.pf-xing').forEach(function (g) { g.style.transform = 'translateX(' + X0[s.l === g.dataset.k ? 0 : 1] + 'px)'; });
      $('.pf-ding').style.transform = 'translateY(' + (a + b) / 2 + 'px) rotate(' + (Math.atan2(b - a, 168) * 180 / Math.PI).toFixed(2) + 'deg)';
      $('.pf-zhu.l').style.transform = a ? 'translateY(8px) rotate(-5deg)' : ''; $('.pf-zhu.r').style.transform = b ? 'translateY(8px) rotate(5deg)' : '';
      svg.classList.toggle('ta', !!(a || b)); svg.classList.toggle('li', !a && !b);
      $('.pf-shui').textContent = d[2];
      $('.gt-jie').innerHTML = '<b class="' + d[4] + '">' + d[3] + '</b><p>' + d[5] + '</p>';
      api.light(d[6]);
    }
    el.addEventListener('click', function (ev) { var t = ev.target.closest('[data-t]'); if (!t) return; var n = +t.dataset.t; go([n, TAB[n].l, TAB[n].r]); $('[data-t="' + n + '"]').focus({ preventScroll: true }); });
    function go(v) { s = { tab: v[0], l: v[1], r: v[2] }; draw(); }
    draw();
    return { go: go };
  }
  function test(ok) {
    ok(Math.floor((G.GAN.indexOf('丙') - G.ZHI.indexOf('辰') + 12) % 12) === 10, '丙辰旬首在寅');   // 旬空 = 干位已尽之后两支
    var z = (G.ZHI.indexOf('辰') + 10 - G.GAN.indexOf('丙')) % 12; ok(G.ZHI[z] === '子' && G.ZHI[z + 1] === '丑', '丙辰旬空子丑');
    TAB.forEach(function (T, t) {
      var K = T.kuai || ['水', '木'];
      K.forEach(function (l) { K.forEach(function (r) { var d = duan({ tab: t, l: l, r: r }); ok(d[3] && d[6].every(function (k) { return ju[k]; }), T.t + l + r); }); });
      ok(duan({ tab: t, l: T.l, r: T.r })[4] === 'bad', T.t + ' 起手应是假贵格');
    });
    Object.keys(ju).forEach(function (k) { var g = ju[k].go; ok(duan({ tab: g[0], l: g[1], r: g[2] })[6].indexOf(k) >= 0, k + ' 去了不亮'); });
  }
  G.def('042', { zhi: '贵格只是一块匾，柱脚不实，匾就挂不住。', ju: ju, init: init, test: test });
})();
