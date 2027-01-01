// kit: pan
/* 030 二十四要法 · 星没有换，换昼夜、换季节、换它和太阳的远近，好坏就翻面。
   s = [tab, k]：0 时辰；1 季节 0..4；2 木所在宫（日固定在午）；3 木所在宫（日总在对面，木常是逆行） */
(function () {
  'use strict';
  var G = window.GJT, X = G.xing, Z = G.ZHI, RI = '午';
  var ZHOU = '木土水气计孛', YE = '月金火罗';
  var JI = ['春', '夏', '秋', '冬', '四季月'], LING = ['木', '火', '金', '水', '土'], HEI = ['土', '金', '木', '火', ''], XING5 = ['木', '土', '水', '火', '金'];
  var ju = {
    zhou: { at: '030-012', q: '昼生日木土为奇', go: [0, '巳'] },
    ye:   { at: '030-013', q: '月火金星为夜曜', go: [0, '亥'] },
    fan:  { at: '030-015', q: '日生怕逢中宵宿，夜里须忌日里星', go: [0, '亥'] },
    ling: { at: '030-009', q: '春木夏火秋金冬水四季月土皆为令星', go: [1, 0] },
    hei:  { at: '030-090', q: '凡春土，夏金，秋木，冬火，为黑道之星，又为休废之曜', go: [1, 1] },
    fu:   { at: '030-023', q: '五星遇日须当伏', go: [2, '午'] },
    chi:  { at: '030-025', q: '五星近太阳则迟', go: [2, '巳'] },
    liu:  { at: '030-023', q: '三合逢阳便是留', go: [2, '寅'] },
    ni:   { at: '030-024', q: '要识对宫为逆度', go: [2, '子'] },
    shun: { at: '030-024', q: '不逢阳处顺行周', go: [2, '申'] },
    hao:  { at: '030-030', q: '但凡迟留伏逆在于庙旺受生之地，恩情之度，不相克战，又在君前礼不相拘，反能为吉', go: [3, '寅'] },
    huai: { at: '030-030', q: '若迟留伏逆在于克泄鬼制之宫，相战相克之乡，又在君后死绝之地，不祥之甚', go: [3, '酉'] }
  };
  var TAB = [
    { t: '昼夜', w: '把太阳拖到地平线下面，看哪些星亮起来。', k: '巳' },
    { t: '四时', w: '拖动季节，看哪颗星升起，哪颗星沉到地下。', k: 0 },
    { t: '离太阳远近', w: '拖着木绕太阳走一圈，看它几时慢，几时退。', k: '申' },
    { t: '退也分地方', w: '木一直在太阳对面，是逆行。拖它换一宫，看退得好不好。', k: '辰' }
  ];

  function xyf(p, r) { var a = (90 + p * 30) * Math.PI / 180; return { x: +(r * Math.cos(a)).toFixed(1), y: +(r * Math.sin(a)).toFixed(1) }; }
  function isZhou(z) { var i = Z.indexOf(z); return i >= 3 && i < 9; }
  function dong(z) {   // 木对太阳：伏 迟 留 逆 顺
    var d = (Z.indexOf(z) - Z.indexOf(RI) + 12) % 12;
    return d === 0 ? '伏' : d === 1 || d === 11 ? '迟' : d === 4 || d === 8 ? '留' : d === 6 ? '逆' : '顺';
  }
  var DONG = {
    伏: ['伏，看不见了', '与太阳同宫，光被盖住。书里拿君臣作比，臣子近君就收敛。', 'fu', 'bad', '看不见'],
    迟: ['迟，走得慢', '挨近太阳，脚步慢下来，落在后面。', 'chi', '', '走得慢'],
    留: ['留，停住不动', '太阳从三合照过来，它就停在原处。', 'liu', '', '停住'],
    逆: ['逆，往回退', '与太阳正对面，它掉头往回走。', 'ni', 'bad', '往回退'],
    顺: ['顺，照常走', '不碰太阳的这几处，它顺着走，有气。', 'shun', 'good', '往前走']
  };
  function di(z) {   // 逆行的木落在这一宫：宫主与木
    var w = X.wuxing(G.GONG[z]), r = G.rel(w, '木');
    return r === '比' ? ['好', '退回自己家', '宫主也是木，木在自己宫里。', 'hao'] :
      r === '生' ? ['好', '退到生它的宫', '宫主属水，水生木，是受生之地。', 'hao'] :
      r === '克' ? ['坏', '退进克它的宫', '宫主是金，金克木，又退又受制。', 'huai'] :
      r === '受生' ? ['坏', '退进泄它的宫', '宫主属火，木去生火，气被泄掉。', 'huai'] : ['平', '书里没写这一宫', '宫主是土，木克土，既不生它也不伤它。', ''];
  }

  function node(k, x, y) { return '<g class="gt-node ey-x wx-' + X.wuxing(k) + '" data-x="' + k + '" style="transform:translate(' + x + 'px,' + y + 'px)"><circle r="15"/><text>' + k + '</text></g>'; }
  function tian() {
    return '<clipPath id="ey-c"><rect width="360" height="282" rx="8"/></clipPath><g clip-path="url(#ey-c)"><rect class="ey-tian" width="360" height="282"/><rect class="ey-di" y="155" width="360" height="127"/></g>' +
      '<ellipse class="ey-gui" cx="180" cy="155" rx="152" ry="112"/><path class="ey-ping" d="M0 155H360"/>' +
      ZHOU.split('').map(function (k, i) { return node(k, 86 + i * 37.6, 102); }).join('') + YE.split('').map(function (k, i) { return node(k, 123.6 + i * 37.6, 135); }).join('') +
      '<text class="ey-da" x="180" y="196"></text><text class="ey-xiao" x="180" y="220"></text>' +
      '<g class="ey-ri" role="button" tabindex="0" aria-label="太阳"><circle class="hit" r="26"/><g class="in"><circle class="g" r="27"/><circle class="o" r="17"/><text>日</text></g></g>';
  }
  function shi4() {
    return '<clipPath id="ey-c"><rect width="360" height="206" rx="8"/></clipPath><g clip-path="url(#ey-c)"><rect class="ey-tian" width="360" height="206"/><rect class="ey-di" y="146" width="360" height="60"/></g><path class="ey-ping" d="M0 146H360"/><g class="ey-xian"></g>' +
      XING5.map(function (k, i) { return node(k, 52 + i * 64, 104); }).join('') +
      '<g class="ey-zhou" role="slider" tabindex="0" aria-label="季节" aria-valuemin="1" aria-valuemax="5"><rect class="hit" y="208" width="360" height="62"/><path d="M44 228H316"/>' +
      JI.map(function (c, i) { return '<circle class="ke" cx="' + (44 + i * 68) + '" cy="228" r="3.5"/><text data-n="' + i + '" x="' + (44 + i * 68) + '" y="254">' + c + '</text>'; }).join('') + '<g class="ba"><circle class="in" r="10" cy="228"/></g></g>';
  }

  function init(el, api) {
    var s = [0, '巳'], built = -1, P, last, moved = false;
    el.innerHTML = '<div class="t"></div><p class="gt-wen"></p><div class="h"></div><div class="gt-jie" aria-live="polite"></div>';
    var $ = function (q) { return el.querySelector(q); };
    function set(k) { if (s[1] !== k) { s[1] = k; draw(); } }
    function once() { moved = true; var e = $('.hint'); if (e) e.classList.remove('hint'); }
    function build() {
      built = s[0]; P = null;
      $('.t').innerHTML = api.tabs(TAB.map(function (t) { return t.t; }), s[0], 'data-j');
      $('.gt-wen').textContent = TAB[s[0]].w;
      var h = $('.h');
      if (s[0] < 2) {
        h.innerHTML = '<svg class="' + (moved ? '' : 'hint') + '" viewBox="0 0 360 282" role="group" aria-label="' + TAB[s[0]].t + '">' + api.DEFS + (s[0] ? shi4() : tian()) + '</svg>';
        var g = $(s[0] ? '.ey-zhou' : '.ey-ri'), mv = s[0] ? function (p) { set(Math.max(0, Math.min(4, Math.round((p.x - 44) / 68)))); } :
          function (p) { var a = Math.atan2((p.y - 155) / 112, (p.x - 180) / 152); ri(a); set(Z[(Math.round((a * 180 / Math.PI + 270) / 30)) % 12]); };
        api.drag(g, { start: function (p) { once(); g.classList.add('na'); if (s[0]) mv(p); }, move: mv, end: function () { g.classList.remove('na'); if (!s[0]) ri(); } });
        g.addEventListener('keydown', function (ev) {
          var d = { ArrowLeft: -1, ArrowRight: 1, Enter: 1, ' ': 1 }[ev.key]; if (!d) return;
          ev.preventDefault(); once();
          if (s[0]) set((s[1] + d + 5) % 5); else { set(X.step(s[1], d)); ri(); }
        });
        if (!s[0]) ri();
        return;
      }
      h.innerHTML = '<div class="p"></div>';
      P = api.pan($('.p'), {
        stars: s[0] === 2 ? { 日: RI, 木: s[1] } : { 日: X.duigong(s[1]), 木: s[1] }, drag: '木', hint: '木', lord: s[0] === 3,
        onChange: function (v) { s[1] = v.at.木; draw(); }
      });
      P.g.innerHTML = '<defs><marker id="ey-j" viewBox="0 0 8 8" refX="4" refY="4" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto"><path class="ey-j" d="M0 0L8 4L0 8L2 4Z"/></marker></defs><path class="ey-zou"/>';
    }
    /* 太阳摆到某时辰；拖着时给的是角 */
    function ri(a) { if (a === undefined) a = (Z.indexOf(s[1]) * 30 - 270) * Math.PI / 180; $('.ey-ri').style.transform = 'translate(' + (180 + 152 * Math.cos(a)).toFixed(1) + 'px,' + (155 + 112 * Math.sin(a)).toFixed(1) + 'px)'; }
    /* 木脚下的走向：d>0 顺行（度数进，地支退），d<0 倒退，0 停住 */
    function zou(z, d) {
      var r = P.R.star - 32, i = Z.indexOf(z), o = '';
      if (d === 0) { var a = xyf(i - .13, r - 5), b = xyf(i - .13, r + 5), c = xyf(i + .13, r - 5), e = xyf(i + .13, r + 5); o = 'M' + a.x + ' ' + a.y + 'L' + b.x + ' ' + b.y + 'M' + c.x + ' ' + c.y + 'L' + e.x + ' ' + e.y; }
      else if (d) { var f = xyf(i + d * .5, r), t = xyf(i - d * .5, r); o = 'M' + f.x + ' ' + f.y + 'A' + r + ' ' + r + ' 0 0 ' + (d > 0 ? 0 : 1) + ' ' + t.x + ' ' + t.y; }
      var p = P.g.querySelector('.ey-zou'); p.setAttribute('d', o); if (d) p.setAttribute('marker-end', 'url(#ey-j)'); else p.removeAttribute('marker-end');
    }
    function draw() {
      if (built !== s[0]) build();
      var k = s[1], R, m = {};
      if (s[0] === 0) {
        var d = isZhou(k), svg = $('svg');
        svg.classList.toggle('ye', !d);
        [].forEach.call(el.querySelectorAll('.ey-x'), function (g) { var on = (ZHOU.indexOf(g.dataset.x) >= 0) === d; g.classList.toggle('liang', on); g.classList.toggle('an', !on); });
        $('.ey-da').textContent = d ? '昼生' : '夜生'; $('.ey-xiao').textContent = k + '时';
        R = d ? ['木土得用', '白天生人，日木土水气计孛顺手。月金火罗到了白天就是孤星，减福。', ['zhou'], ''] : ['金火得用', '夜里生人，月金火罗顺手。方才还是好星的木和土，入夜反成孤克。', ['ye', 'fan'], ''];
      } else if (s[0] === 1) {
        var l = LING[k], hei = HEI[k] || G.KE[l];
        XING5.forEach(function (x, i) { var g = $('.ey-x[data-x="' + x + '"]'); g.style.transform = 'translate(' + (52 + i * 64) + 'px,' + (x === l ? 40 : x === hei ? 176 : 104) + 'px)'; g.classList.toggle('liang', x === l); g.classList.toggle('an', x === hei); });
        var pt = function (x, y) { return { x: 52 + XING5.indexOf(x) * 64, y: y, r: 16 }; };
        $('.ey-xian').innerHTML = api.link(pt(l, 40), pt(hei, 176), { kind: 'ke' });
        $('.ba').style.transform = 'translateX(' + (44 + k * 68) + 'px)';
        [].forEach.call(el.querySelectorAll('[data-n]'), function (t, i) { t.classList.toggle('on', i === k); });
        $('.ey-zhou').setAttribute('aria-valuenow', k + 1); $('.ey-zhou').setAttribute('aria-valuetext', JI[k]);
        R = [l + '当令，' + hei + '失时', (HEI[k] ? '命主是' + l + '，得时为贵。' + hei + '被当令的' + l + '克住，叫黑道之星，使不出力。' : '四季末月土当令。书里只列四季的黑道星，照同一个理推，这时失时的是水。<span class="gt-tong">通用</span>'), HEI[k] ? ['ling', 'hei'] : ['ling'], ''];
      } else if (s[0] === 2) {
        var x = dong(k), D = DONG[x];
        R = [D[0], D[1] + (x === '迟' ? '多近才算，书里没给度数，这里取左右邻宫。' : ''), [D[2]], D[3]];
        m[k] = { good: 'good', bad: 'bad', '': 'at' }[D[3]];
        P.star('木', { cls: x === '伏' ? 'is-ying' : 'is-zhu' });
        P.mark(m).lines(x === '留' ? [{ a: '日', b: '木', kind: 'gong', dim: 1 }] : x === '逆' ? [{ a: '日', b: '木', kind: 'chong', dim: 1 }] : []).center(x);
        zou(k, { 伏: null, 迟: .5, 留: 0, 逆: -1.3, 顺: 1.5 }[x]);
      } else {
        var t = di(k), c = { 好: 'good', 坏: 'bad', 平: '' }[t[0]];
        if (P.get().at.日 !== X.duigong(k)) P.set({ at: { 日: X.duigong(k) } });
        m[k] = c || 'on'; P.mark(m).lines([{ a: '日', b: '木', kind: 'chong', dim: 1 }]).center('');
        P.star('木', { cls: c === 'bad' ? 'is-shang' : 'is-zhu' });
        zou(k, -1.3);
        R = [t[1], t[2] + (c === 'good' ? '退着走也不算坏，书里还要它在太阳前面。' : c === 'bad' ? '同是逆行，落在这里才真的不好。' : '只按克它泄它两条论，这里不断吉凶。'), [t[3]], c];
      }
      $('.gt-jie').innerHTML = '<b class="' + R[3] + '">' + R[0] + '</b><p>' + R[1] + '</p>';
      var key = s[0] + R[2].join() + (s[0] === 1 ? k : ''); if (key !== last) { last = key; api.light(R[2]); }
    }
    el.addEventListener('click', function (ev) { var t = ev.target.closest('[data-j]'); if (t) go([+t.dataset.j, TAB[t.dataset.j].k]); });
    function go(v) { var same = built === v[0]; s = v.slice(); if (same && P) P.hint().set({ at: { 木: s[1] } }); draw(); if (same && !s[0]) ri(); }
    draw();
    return { go: go };
  }

  function test(ok, text) {
    var hv = text['030-090'], lv = text['030-009'];
    [0, 1, 2, 3].forEach(function (i) { ok(hv.indexOf(JI[i] + HEI[i]) >= 0, '黑道 ' + JI[i]); ok(lv.indexOf(JI[i] + LING[i]) >= 0, '令星 ' + JI[i]); ok(G.KE[LING[i]] === HEI[i], '黑道即令星所克'); });
    var t = text['030-014']; ZHOU.split('').forEach(function (x) { ok(t.slice(0, t.indexOf('夜生')).indexOf(x) >= 0, '昼曜 ' + x); });
    var y = t.slice(t.indexOf('夜生'), t.indexOf('如合此')); ok(['阴', '火', '金', '罗'].every(function (x) { return y.indexOf(x) >= 0; }), '夜曜');
    ok(Z.split('').filter(isZhou).join('') === '卯辰巳午未申', '昼时');
    ok(Z.split('').map(dong).join('') === '逆顺留顺顺迟伏迟顺顺留顺', '迟留 ' + Z.split('').map(dong).join(''));
    ok(['寅', '亥', '巳', '申', '未'].every(function (z) { return di(z)[0] === '好'; }) && ['辰', '酉', '卯', '戌', '午'].every(function (z) { return di(z)[0] === '坏'; }), '逆行分地');
    Object.keys(DONG).forEach(function (k) { ok(dong(ju[DONG[k][2]].go[1]) === k, k + ' 去处'); });
    ok(di(ju.hao.go[1])[0] === '好' && di(ju.huai.go[1])[0] === '坏' && isZhou(ju.zhou.go[1]) && !isZhou(ju.ye.go[1]), '去处');
  }
  G.def('030', { zhi: '星还是那颗星，换了昼夜季节，好坏就翻面。', ju: ju, init: init, test: test });
})();
