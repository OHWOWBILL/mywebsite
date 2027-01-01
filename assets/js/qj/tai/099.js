/* 099 继善篇 · 八个字全盖着，揭月令与日主两格，话就说出一大半；其余几格只管它强不强、破不破。
   s = [0, 揭开的几处（顺序字串，n 年 y 月干 z 月支 r 日干 d 日支 s 时）, 时柱 0|1] | [1, 担子 官煞财, 0 弱|1 旺] | [2, 谁动手 岁|日, 有没有救] */
(function () {
  'use strict';
  var G = window.GJT;
  var ju = {
    gang: { at: '099-003', q: '欲知贵贱，先观月令乃提纲', go: [0, '', 0] },
    gan:  { at: '099-005', q: '次断吉凶，专用日干为主本', go: [0, 'zr', 0] },
    yong: { at: '099-012', q: '取用凭于生月，当推究于浅深。发觉在于日时，要消详于强弱', go: [0, 'zrn', 0] },
    wang: { at: '099-007', q: '用神不可损伤，日主最宜健旺', go: [0, 'zrnd', 0] },
    ke:   { at: '099-030', q: '登科甲第，官星临无破之宫', go: [0, 'zrndys', 0] },
    chong: { at: '099-013', q: '官星正气，忌见刑冲', go: [0, 'zrndys', 1] },
    gui:  { at: '099-065', q: '衰则变官为鬼，旺则化鬼为官', go: [1, '官', 0] },
    bang: { at: '099-042', q: '名标金榜，须还身旺逢官', go: [1, '官', 1] },
    zhong: { at: '099-064', q: '杀重身轻，终身有损', go: [1, '煞', 0] },
    quan: { at: '099-062', q: '身强杀浅，假杀为权', go: [1, '煞', 1] },
    pin:  { at: '099-027', q: '财多身弱，正为富屋贫人', go: [1, '财', 0] },
    an:   { at: '099-056', q: '一世安然，财命有气', go: [1, '财', 1] },
    qing: { at: '099-075', q: '若太岁克日干，谓为父怒其子，其情可恕', go: [2, '岁', 0] },
    fan:  { at: '099-075', q: '日犯岁君，灾殃必重', go: [2, '日', 0] },
    bing: { at: '099-078', q: '庚辛来伤甲乙，丙丁先见无危', go: [2, '岁', 1] },
    jiu:  { at: '099-077', q: '五行有救，其年反必为财', go: [2, '日', 1] }
  };
  /* 自拟的一局：壬寅 己酉 甲子，时丙寅或丁卯 */
  var ZHU = ['壬寅', '己酉', '甲子'], SHI = ['丙寅', '丁卯'];
  var TI = [
    { t: '先揭哪格', w: function (s) { return s[1].length > 5 ? '全揭开了。再点时柱，换一个时辰，看成了的格怎么破。' : '八个字都盖着。先点会动的月令，再点日主，看只凭两格能说出多少。'; }, qi: [0, '', 0] },
    { t: '扛不扛得动', w: function () { return '这人就是日主。按住他往上拉，把他养壮，看肩上的担子变成什么。'; }, qi: [1, '官', 0] },
    { t: '流年犯太岁', w: function () { return '点太岁或日主，换谁先动手。再把解救的字拖到两人中间。'; }, qi: [2, '岁', 0] }
  ];
  function duan(s) {
    if (s[0] === 0) {
      var h = function (k) { return s[1].indexOf(k) >= 0; }, n = s[1].length, san = ['', '', ''];
      if (h('z')) san[0] = h('r') ? '用官' : '辛金';
      if (h('r') && h('z') && h('d') && h('n')) san[1] = '身旺';
      if (!h('z')) return { san: san, b: n ? '还说不上话' : '从哪格看起', c: n ? 'bad' : '', p: !n ? '书里说月令是纲领，先看它。不信也可以先点别的试试。' : h('r') ? '知道自己是甲木了，可是不知道生在什么时令，强弱还比不出来。' : '字是看见了，却不知道谁当令、它又是谁的什么。', j: ['gang'] };
      if (!h('r')) return { san: san, b: '当令的是辛金', p: '酉里藏辛，这一局就拿它来用。只是还不知道自己是谁，它算官还是算财，说不准。', c: '', j: ['gang'] };
      if (!san[1]) return { san: san, b: '月令用官', p: n === 2 ? '自己是甲，辛就是正官。八个字只揭两格，这句话已经说出一大半。' : '官定了。接着看年柱和日支有没有根，才知道日主担不担得起。', c: '', j: [n === 2 ? 'gan' : 'yong'] };
      if (n < 6) return { san: san, b: '身旺，担得起官', p: '年上寅是甲的禄，坐下子水又来生它，日主够强。剩下的只看有没有人来破官。', c: 'good', j: ['wang'] };
      san[2] = s[2] ? '破了' : '成格';
      return s[2] ? { san: san, b: '官破，格不成', p: '时上丁是伤官，专克辛；卯又来冲酉。前面句句都好，末了这一柱翻了案。', c: 'bad', j: ['chong'] }
        : { san: san, b: '官星无破，格成', p: '没有丁来伤，没有卯来冲。书里说走到旺运，早年就能登科。', c: 'good', j: ['ke'] };
    }
    if (s[0] === 1) return {
      官0: { b: '官变成鬼', c: 'bad', p: '官本是好东西。人弱，受不住它管，就和鬼没有两样。', j: ['gui'] }, 官1: { b: '扛得起，才是官', c: 'good', p: '担子一点没变，变的是人。身旺逢官，才有名位。', j: ['bang'] },
      煞0: { b: '煞重压身', c: 'bad', p: '煞来得凶，人又轻，一辈子受它的累。', j: ['zhong'] }, 煞1: { b: '煞变成权', c: 'good', p: '人强煞浅，凶的反倒肯听使唤，成了手里的权。', j: ['quan'] },
      财0: { b: '富屋贫人', c: 'bad', p: '满屋是财，自己拿不动，只能替人看管。', j: ['pin'] }, 财1: { b: '财归自己', c: 'good', p: '人有气，财也有气，享用得安稳。', j: ['an'] } }[s[1] + s[2]];
    return { 岁0: { b: '祸轻', c: '', p: '庚年克甲日，像父亲对儿子发火，还有情面可讲。', j: ['qing'] }, 岁1: { b: '无危', c: 'good', p: '丙火先在，克住庚金，这一下就落不到甲木身上。', j: ['bing'] },
      日0: { b: '祸重', c: 'bad', p: '甲日克戊年，像儿子对父亲动手。同样一克，方向反过来就重了。', j: ['fan'] }, 日1: { b: '有救，反得财', c: 'good', p: '己土合住甲木，两边有了情分。书里说，这一年反倒能得财。', j: ['jiu'] } }[s[1] + s[2]];
  }
  function T(x, y, t, c) { return '<text x="' + x + '" y="' + y + '" class="' + (c || '') + '">' + t + '</text>'; }
  function P(c, d) { return '<path class="' + c + '" d="' + d + '"/>'; }
  var X = [57, 139, 221, 303], GE = [['n', 0, 0], ['n', 0, 1], ['y', 1, 0], ['z', 1, 1], ['r', 2, 0], ['d', 2, 1], ['s', 3, 0], ['s', 3, 1]];
  var SS = { 壬: '偏印', 己: '正财', 甲: '日主', 丙: '食神', 丁: '伤官' };
  function gai() {
    return G.DEFS + GE.map(function (g) { return '<g class="ge u-' + g[0] + (g[2] ? ' zhi' : '') + '" data-u="' + g[0] + '" role="button" tabindex="0" aria-label="揭开' + { n: '年柱', y: '月干', z: '月令', r: '日干', d: '日支', s: '时柱' }[g[0]] + '" transform="translate(' + X[g[1]] + ' ' + (62 + g[2] * 70) + ')"><rect class="hit" x="-40" y="-35" width="80" height="70"/><rect class="di" x="-32" y="-29" width="64" height="58" rx="6"/><text class="zi"></text><g class="bu"><g class="dou"><rect x="-32" y="-29" width="64" height="58" rx="6"/><path d="M-32 -11Q-16 -3 0 -11T32 -11"/></g></g></g>'; }).join('') +
      X.map(function (x, i) { return T(x, 18, '', 'ss ss' + i); }).join('') + ['年', '月', '日', '时'].map(function (t, i) { return T(X[i], 178, t, 'ming'); }).join('') +
      '<g class="po"></g>' + ['月令', '日主', '格局'].map(function (t, i) { return '<g class="jie jie' + i + '" transform="translate(' + (64 + i * 116) + ' 230)"><rect x="-52" y="-26" width="104" height="52" rx="6"/>' + T(0, 0, t, 'kong') + T(0, 0, '', 'man') + '</g>' + (i < 2 ? P('jt', 'M' + (118 + i * 116) + ' 226l5 4l-5 4') : ''); }).join('');
  }
  function kang() {
    return P('di', 'M20 226H340') + '<rect class="hit tuo" x="60" y="10" width="240" height="220"/>' +
      '<g class="dan"><path class="sheng" d="M-62 -10L0 -34L62 -10"/><rect x="-62" y="-10" width="124" height="54" rx="6"/><text y="18"></text></g>' +
      '<g class="ren"><path class="shen"/><circle class="tou" r="13"/></g>' +
      P('jt2', 'M324 200V120M314 132L324 120L334 132') +
      ['官', '煞', '财'].map(function (k, i) { return '<g class="huan" data-d="' + k + '" role="button" tabindex="0" transform="translate(' + (100 + i * 80) + ' 250)"><rect class="hit" x="-38" y="-18" width="76" height="38"/>' + T(0, 0, k) + '<path d="M-12 14H12"/></g>'; }).join('');
  }
  function sui() {
    return G.DEFS + '<g class="jian"></g>' +
      '<g class="ren2 a" data-p="岁" role="button" tabindex="0" aria-label="太岁先动手" transform="translate(84 118)"><circle class="q" r="56"/><text class="zi2" y="-6"></text>' + T(0, 30, '太岁', 'ming') + '</g>' +
      '<g class="ren2 b" data-p="日" role="button" tabindex="0" aria-label="日主先动手" transform="translate(292 118)"><circle class="q" r="40"/><text class="zi2" y="-6">甲</text>' + T(0, 22, '日主', 'ming') + '</g>' +
      '<g class="tok" role="button" tabindex="0" aria-label="放进解救的字"><circle class="hit" r="34"/><g class="dou"><circle class="q" r="23"/><text></text></g></g>' + T(244, 232, '来解救', 'ming jiuz');
  }
  /* 人：v 0 弯着腰 – 1 挺直举起 */
  function renD(v) {
    var k = 226, hip = k - 26 - 26 * v, sh = hip - 18 - 22 * v, ox = 18 * (1 - v), f = function (a) { return a.toFixed(1); };
    var top = sh - 34 - 14 * v;
    return { d: 'M160 ' + k + 'L' + f(164 - ox * .5) + ' ' + f((k + hip) / 2 + 2) + 'L180 ' + f(hip) + 'L' + f(196 + ox * .5) + ' ' + f((k + hip) / 2 + 2) + 'L200 ' + k + 'M180 ' + f(hip) + 'L' + f(180 + ox * .5) + ' ' + f(sh) + 'M' + f(180 + ox * .5) + ' ' + f(sh) + 'L' + f(154 - 8 * (1 - v)) + ' ' + f(sh - 4) + 'L' + f(150) + ' ' + f(top + 4) + 'M' + f(180 + ox * .5) + ' ' + f(sh) + 'L' + f(210 + 8 * (1 - v)) + ' ' + f(sh - 4) + 'L' + f(212) + ' ' + f(top + 4),
      hx: 180 + ox * .5, hy: sh - 15, top: top };
  }
  function init(el, api) {
    var s = TI[0].qi.slice(), built = -1, svg, moved = false, V = 0, raf = 0;
    el.innerHTML = '<div class="t-tabs"></div><p class="gt-wen"></p><div class="gt-stage"></div><div class="gt-jie" aria-live="polite"></div>';
    function $(q) { return el.querySelector(q); }
    function $$(q, f) { [].forEach.call(el.querySelectorAll(q), f); }
    function touch() { moved = true; svg.classList.remove('hint'); }
    function ren(v) {
      V = v; var r = renD(v);
      $('.shen').setAttribute('d', r.d); $('.tou').setAttribute('cx', r.hx); $('.tou').setAttribute('cy', r.hy);
      $('.dan').setAttribute('transform', 'translate(180 ' + (r.top - 46) + ')');
    }
    function to(v) {
      cancelAnimationFrame(raf);
      if (matchMedia('(prefers-reduced-motion: reduce)').matches) return ren(v);
      var a = V, t0 = performance.now(); (function f(t) { var k = Math.min(1, Math.max(0, (t - t0) / 320)); ren(a + (v - a) * (1 - Math.pow(1 - k, 3))); if (k < 1) raf = requestAnimationFrame(f); })(t0);
    }
    function build() {
      built = s[0]; cancelAnimationFrame(raf);
      $('.t-tabs').innerHTML = api.tabs(TI.map(function (t) { return t.t; }), s[0], 'data-j');
      $('.gt-stage').innerHTML = '<svg class="t' + s[0] + (moved ? '' : ' hint') + '" viewBox="0 0 360 272" role="group" aria-label="' + TI[s[0]].t + '">' + [gai, kang, sui][s[0]]() + '</svg>';
      svg = $('svg');
      if (s[0] === 1) {
        var p0, v0, far; ren(s[2]);
        api.drag($('.tuo'), {
          start: function (p) { cancelAnimationFrame(raf); p0 = p; v0 = V; far = 0; touch(); },
          move: function (p) { far = Math.max(far, Math.abs(p.y - p0.y)); var v = Math.max(0, Math.min(1, v0 + (p0.y - p.y) / 90)), n = v > .5 ? 1 : 0; if (n !== s[2]) { s[2] = n; draw(1); } ren(v); },
          end: function () { if (far < 5) s[2] = 1 - s[2]; draw(); }
        });
      }
      if (s[0] === 2) {
        var t = $('.tok'), q0, fa;
        api.drag(t, {
          start: function (p) { q0 = p; fa = 0; touch(); t.classList.add('na'); },
          move: function (p) { fa = Math.max(fa, Math.hypot(p.x - q0.x, p.y - q0.y)); var h = hm(); t.style.transform = 'translate(' + (h[0] + p.x - q0.x) + 'px,' + (h[1] + p.y - q0.y) + 'px)'; },
          end: function (p, e) { t.classList.remove('na'); if (e.type !== 'pointercancel') s[2] = fa < 6 ? 1 - s[2] : p.y < 180 ? 1 : 0; draw(); }
        });
      }
    }
    function hm() { return s[2] ? [196, 118] : [188, 232]; }
    function draw(tuo) {
      if (built !== s[0]) { build(); svg.getBoundingClientRect(); }
      var R = duan(s);
      $('.gt-wen').textContent = TI[s[0]].w(s);
      if (s[0] === 0) {
        var z = ZHU.concat(SHI[s[2]]), all = s[1].length > 5, r = s[1].indexOf('r') >= 0;
        $$('.ge', function (e, i) { var g = GE[i], c = z[g[1]][g[2]], on = s[1].indexOf(g[0]) >= 0; e.querySelector('.zi').textContent = c; e.setAttribute('class', 'ge u-' + g[0] + (g[2] ? ' zhi' : '') + ' wx-' + (api.GWX[c] || api.ZWX[c]) + (on ? ' kai' : '') + (on && !r && g[0] !== 'z' ? ' mo' : '') + (all && g[0] === 's' ? ' dong' : '')); });
        $$('.ss', function (e, i) { var c = z[i][0], on = s[1].indexOf('nyrs'[i]) >= 0; e.textContent = on && r ? SS[c] : ''; });
        R.san.forEach(function (t, i) { var e = $('.jie' + i); e.classList.toggle('on', !!t); e.classList.toggle('huai', t === '破了'); e.querySelector('.man').textContent = t; });
        $('.po').innerHTML = all && s[2] ? '<path d="M288 98C260 84 190 92 168 112" marker-end="url(#gt-ke)"/><path d="M284 162C250 186 190 186 160 164" marker-end="url(#gt-ke)"/>' + '<rect class="dian" x="209" y="170" width="24" height="20"/>' + T(221, 180, '冲', 'chong') : '';
      } else if (s[0] === 1) {
        if (!tuo) to(s[2]);
        $('.dan text').textContent = s[2] ? { 官: '官', 煞: '权', 财: '财' }[s[1]] : { 官: '鬼', 煞: '煞', 财: '财' }[s[1]];
        svg.classList.toggle('qiang', !!s[2]); $$('.huan', function (e) { e.classList.toggle('on', e.getAttribute('data-d') === s[1]); });
      } else {
        var a = s[1] === '岁', w = a ? api.arrow(84, 118, 292, 118, 60, 50, 0) : api.arrow(292, 118, 84, 118, 44, 66, 0), h = hm();
        $('.a .zi2').textContent = a ? '庚' : '戊'; $('.a').setAttribute('class', 'ren2 a wx-' + (a ? '金' : '土') + (a ? ' dongshou' : '')); $('.b').setAttribute('class', 'ren2 b wx-木' + (a ? '' : ' dongshou'));
        $('.jian').innerHTML = '<path d="' + w.d + '" marker-end="url(#gt-' + (s[2] ? 'off' : 'ke') + ')"/>'; $('.jian').setAttribute('class', 'jian' + (s[2] ? ' duan' : a ? '' : ' zhong'));
        $('.tok text').textContent = a ? '丙' : '己'; $('.tok').setAttribute('class', 'tok wx-' + (a ? '火' : '土') + (s[2] ? ' on' : '')); $('.tok').style.transform = 'translate(' + h[0] + 'px,' + h[1] + 'px)'; $('.jiuz').style.opacity = s[2] ? 0 : 1;
      }
      $('.gt-jie').innerHTML = '<b class="' + R.c + '">' + R.b + '</b><p>' + R.p + '</p>';
      api.light(R.j);
    }
    function pick(ev) {
      function A(n) { var e = ev.target.closest('[' + n + ']'); return e && e.getAttribute(n); }
      var v;
      if ((v = A('data-j'))) s = TI[+v].qi.slice();
      else if ((v = A('data-u'))) { touch(); if (s[1].indexOf(v) < 0) s[1] += v; else if (v === 's' && s[1].length > 5) s[2] = 1 - s[2]; else return true; }
      else if ((v = A('data-d'))) { touch(); s[1] = v; }
      else if ((v = A('data-p'))) { touch(); s[1] = v; s[2] = 0; }
      else if (ev.type === 'keydown' && ev.target.closest('.tok')) { touch(); s[2] = 1 - s[2]; }
      else return false;
      draw(); return true;
    }
    el.addEventListener('click', pick);
    el.addEventListener('keydown', function (e) { if ((e.key === 'Enter' || e.key === ' ') && e.target.closest('svg') && pick(e)) e.preventDefault(); });
    draw();
    return { go: function (v) { moved = true; s = v.slice(); draw(); svg.classList.remove('hint'); } };
  }
  function test(ok) {
    var q = function (a, b) { return Math.abs(G.GAN.indexOf(a) - G.GAN.indexOf(b)) % 2 === 0; };
    /* 两遁：壬年起壬寅，酉在第八位；甲日起甲子 */
    ok(G.GAN[(8 + 7) % 10] === '己' && G.GAN[2] === '丙' && G.GAN[3] === '丁', '壬年酉月己，甲日寅时丙、卯时丁');
    ZHU.concat(SHI).forEach(function (z) { ok((G.GAN.indexOf(z[0]) - G.ZHI.indexOf(z[1])) % 2 === 0, z); });
    ok(G.KE['金'] === '木' && !q('甲', '辛') && G.KE['火'] === '金' && q('甲', '丙') && !q('甲', '丁') && q('甲', '壬') && !q('甲', '己'), '十神');
    ok((G.ZHI.indexOf('酉') - G.ZHI.indexOf('卯')) === 6, '卯酉冲');
    for (var m = 0; m < 64; m++) { var t = 'nyzrds'.split('').filter(function (c, i) { return m >> i & 1; }).join(''), R = duan([0, t, 0]); ok(R && R.p && ju[R.j[0]], '揭 ' + t); }
    ['官', '煞', '财'].forEach(function (k) { ok(duan([1, k, 0]) && duan([1, k, 1]), k); });
    Object.keys(ju).forEach(function (k) { ok(duan(ju[k].go).j.indexOf(k) >= 0, k + ' 去处不点亮本句'); });
  }
  G.def('099', { zhi: '读盘有先后：先看月令用谁，再看日主担不担得起。', ju: ju, init: init, test: test });
})();
