/* 098 六神篇 · 一杆秤，左边是日主，右边是官煞或财。秤杆中间一个空位，放进去的字会往两头加减；两头平了才算好。
   s = [题, 起局 0|1, 放进空位的字 '']。JU[题].ju[起局]：z 左 [字, 斤两 1–3]，y 右，w 候选；w[字] = [左增减, 右增减, 好坏, 结论, 理, 句, 通用] */
(function () {
  'use strict';
  var G = window.GJT;
  var ju = {
    ma:   { at: '098-003', q: '正官佩印，不如乘马', go: [0, 0, '财'] },
    yi:   { at: '098-003', q: '假如身旺官轻，多见印绶，则日主愈强，而官愈翳矣', go: [0, 0, '印'] },
    li:   { at: '098-003', q: '官旺宜印，弱则宜财，此不易之理也', go: [0, 1, '印'] },
    sh:   { at: '098-008', q: '加用财生煞，则日愈弱而煞愈旺矣', go: [1, 0, '财'] },
    ren:  { at: '098-103', q: '众煞混行，一仁可化', go: [1, 0, '印'] },
    pan:  { at: '098-103', q: '若见煞多，力不能制，制之则反致叛', go: [1, 0, '食'] },
    jie:  { at: '098-094', q: '若能用印化煞，使降于我', go: [1, 0, '印'] },
    qin:  { at: '098-108', q: '一煞倡乱，独力可擒', go: [1, 1, '食'] },
    wei:  { at: '098-110', q: '一煞为妖应有限，不逢财印未为过', go: [1, 1, '财'] },
    yao:  { at: '098-018', q: '却要印旺，流年助我根本，反能进爵迁官', go: [2, 0, '印'] },
    zai:  { at: '098-020', q: '身旺诚能掌大财，财多身弱便为灾', go: [2, 0, '财'] },
    fen:  { at: '098-068', q: '身弱财多，当之不能，行遇比劫分财助气，而祸反轻', go: [2, 0, '劫'] },
    zhan: { at: '098-098', q: '倘柱中有财为用，或岁运见财，惹起比肩混劫为祸', go: [2, 1, '劫'] },
    su:   { at: '098-203', q: '如见一位七煞合刃弃财，以苏财困', go: [2, 1, '煞'] },
    gao:  { at: '098-052', q: '要行财旺之运，克太过之印，生不及之煞，煞印相停，必能超越', go: [3, 0, '财'] },
    hai:  { at: '098-052', q: '若印轻逢财，乃为大害', go: [3, 1, '财'] },
    jiu:  { at: '098-016', q: '若无比劫来相救，罢职投闲归故乡', go: [3, 1, '劫'] },
    zhong: { at: '098-052', q: '凡命印重煞轻，终不能贵', go: [3, 0, ''] }
  };
  var TI = [
    { t: '用官', w: '官星太轻，秤往日主这头沉。同一个空位，先放印，再放财，看哪个能扳平。', huan: ['官轻', '官重'], ju: [
      { z: ['身', 3], y: ['官', 1], di: ['身旺官轻', '官压不住这么强的日主，要有人来帮官。', ['ma']], w: {
        印: [1, -1, -1, '更歪了', '印去生日主，又泄官的气。本来就轻的官，更看不见了。', ['yi']],
        财: [-1, 1, 1, '不如乘马', '马就是财。财生官，又克住印，两头才平。', ['ma']] } },
      { z: ['身', 1], y: ['官', 3], di: ['官旺身轻', '这回反过来，官太重，日主撑不起。', ['li']], w: {
        印: [1, -1, 1, '这回该用印', '印泄官生身，两头才平。同一个印，换了局面就成了对的。', ['li']],
        财: [-1, 1, -1, '更歪了', '财又去生官，官更重，日主更撑不住。', ['li']] } }] },
    { t: '用煞', w: '两个煞压着日主。把印、食、财轮流放进空位，看谁能解围。', huan: ['煞多', '一煞'], ju: [
      { z: ['身', 1], y: ['煞', 3], di: ['煞重身轻', '煞是来克我的，又多又旺，日主没有依靠。', ['sh']], w: {
        印: [1, -1, 1, '化煞为我用', '印接住煞，再转来生我。煞越多，越要用印来化。', ['ren']],
        食: [0, 0, -1, '制不住，反叛', '食神本能制煞，可惜寡不敌众，越打它越凶。', ['pan']],
        财: [-1, 1, -1, '更歪了', '财是养煞的。放财进去，等于给对头添兵。', ['sh']] } },
      { z: ['身', 2], y: ['煞', 3], di: ['一煞作乱', '只有一个煞，来势凶，人手却单薄。', ['qin']], w: {
        食: [0, -1, 1, '一食就够', '煞只有一个，一位食神就拿得住，用不着绕弯去化。', ['qin']],
        印: [1, 0, 0, '用不着', '书里说，一煞只要不碰财印，就不算过分。放印反倒多余。', ['wei']],
        财: [-1, 0, -1, '替煞撑腰', '本来一个煞成不了气候，财一来，它又有了后援。', ['wei']] } }] },
    { t: '用财', w: '财多，日主扛不动。把三个字轮流放进空位，看谁能帮它分担。', huan: ['财多', '比劫多'], ju: [
      { z: ['身', 1], y: ['财', 3], di: ['财多身弱', '财再多，拿不动也是灾。', ['zai']], w: {
        印: [2, 0, 1, '财逢印，迁官', '印补足日主的根本，财才担得起来。', ['yao']],
        劫: [1, -1, 1, '分财，祸轻', '平日最怕劫财。财多到扛不动时，它来分一点，反倒救了急。', ['fen']],
        财: [0, 1, -1, '更歪了', '已经扛不动，还要再加。', ['zai']] } },
      { z: ['劫', 3], y: ['财', 1], di: ['人多财少', '一群兄弟盯着一点财。', ['zhan']], w: {
        印: [1, 0, -1, '更歪了', '书里没写这一格。按理印又去生日主那一伙，抢的人更有力气。', ['zhan'], 1],
        劫: [1, -1, -1, '又来一个抢', '同一个劫，刚才是帮手，这回成了祸头。', ['zhan']],
        煞: [-1, 1, 1, '见煞，财得救', '煞把羊刃合走，没有人劫财，财才喘过气来。', ['su']] } }] },
    { t: '贪财坏印', w: '都说贪财会坏印。先把财放进来看一看，再把印改成轻的，放同一个财。', huan: ['印重', '印轻'], ju: [
      { z: ['印', 3], y: ['煞', 1], di: ['印重煞轻', '印太厚，煞被化得没了力气，贵不起来。', ['zhong']], w: {
        财: [-1, 1, 1, '贪财反而高升', '财克掉多余的印，又生起太弱的煞，两头刚好停当。', ['gao']],
        印: [1, 0, -1, '更歪了', '书里没写这一格。按理印已经太多，再添只会更闷。', ['zhong'], 1] } },
      { z: ['印', 1], y: ['煞', 2], di: ['印轻', '全靠这一点印撑着。', ['hai']], w: {
        财: [-1, 1, -1, '印坏，罢职', '同一个财，印厚时是药，印薄时要命。', ['hai']],
        劫: [1, 0, 1, '先有人挡财', '比劫专管住财。有它在，财来了也伤不着印。', ['jiu']] } }] }
  ];
  function J(s) { return TI[s[0]].ju[s[1]]; }
  function duan(s) {
    var j = J(s), a = j.z[1], b = j.y[1], x = s[2] && j.w[s[2]];
    if (!x) return { a: a, b: b, c: '', t: j.di[0], p: j.di[1], j: j.di[2] };
    return { a: a + x[0], b: b + x[1], da: x[0], db: x[1], c: x[2] > 0 ? 'good' : x[2] < 0 ? 'bad' : '', t: x[3], p: x[4], j: x[5], tong: x[6], ping: x[2] > 0 };
  }
  function T(x, y, t, c) { return '<text x="' + x + '" y="' + y + '" class="' + (c || '') + '">' + t + '</text>'; }
  var CX = 180, CY = 62, L = 118;

  function init(el, api) {
    var s = [0, 0, ''], built = '', svg, moved = false;
    el.innerHTML = '<div class="t-tabs"></div><p class="gt-wen"></p><div class="gt-stage"></div><div class="gt-jie" aria-live="polite"></div>';
    function $(q) { return el.querySelector(q); }
    function touch() { moved = true; svg.classList.remove('hint'); }
    function home(k) { var n = Object.keys(J(s).w); return [CX + (n.indexOf(k) - (n.length - 1) / 2) * 74, 236]; }
    function build() {
      built = s[0] + '-' + s[1];
      var j = J(s), t = TI[s[0]];
      $('.t-tabs').innerHTML = api.tabs(TI.map(function (t) { return t.t; }), s[0], 'data-j');
      $('.gt-wen').textContent = s[1] ? '两头轻重换过来了。把刚才好用的那个字再放一次，看还灵不灵。' : t.w;
      $('.gt-stage').innerHTML = '<svg class="' + (moved ? '' : 'hint') + '" viewBox="0 0 360 264" role="group" aria-label="一杆秤，中间一个空位"><path class="jia" d="M180 66V188M146 190H214"/>' +
        '<g class="gan"><path d="M' + (CX - L) + ' ' + CY + 'H' + (CX + L) + '"/></g>' +
        ['zuo', 'you'].map(function (c, i) { return '<g class="' + c + ' pan"><path class="sheng" d="M0 0L-38 92M0 0L38 92"/><path class="die" d="M-46 92H46C40 108 -40 108 -46 92Z"/><g class="fen"><circle r="38" cy="54"/><text y="54">' + (i ? j.y : j.z)[0] + '</text></g></g>'; }).join('') +
        '<g class="li-z"><path/></g><g class="li-y"><path/></g>' +
        '<circle class="kong" cx="180" cy="62" r="25"/>' +
        Object.keys(j.w).map(function (k) { return '<g class="tok" data-k="' + k + '" role="button" tabindex="0" aria-label="放' + k + '"><circle class="hit" r="34"/><g class="dou"><circle class="q" r="23"/><text>' + k + '</text></g></g>'; }).join('') +
        t.huan.map(function (x, i) { return '<g class="huan' + (i === s[1] ? ' on' : '') + '" data-h="' + i + '" role="button" tabindex="0" transform="translate(' + (i ? 318 : 42) + ' 236)"><rect class="hit" x="-34" y="-22" width="68" height="44"/>' + T(0, 0, x) + '<path d="M-20 14H20"/></g>'; }).join('') + '</svg>';
      svg = $('svg');
      [].forEach.call(svg.querySelectorAll('.tok'), function (g) {
        var k = g.getAttribute('data-k'), p0, far;
        api.drag(g, {
          start: function (p) { p0 = p; far = 0; touch(); g.classList.add('na'); },
          move: function (p) { far = Math.max(far, Math.hypot(p.x - p0.x, p.y - p0.y)); var h = s[2] === k ? [CX, CY] : home(k); g.style.transform = 'translate(' + (h[0] + p.x - p0.x) + 'px,' + (h[1] + p.y - p0.y) + 'px)'; svg.classList.toggle('jin', p.y < 150); },
          end: function (p, e) { g.classList.remove('na'); svg.classList.remove('jin'); if (e.type !== 'pointercancel') s[2] = far < 6 ? (s[2] === k ? '' : k) : p.y < 150 ? k : s[2] === k ? '' : s[2]; draw(); }
        });
      });
    }
    function draw() {
      if (built !== s[0] + '-' + s[1]) { build(); svg.getBoundingClientRect(); }
      var R = duan(s), d = R.ping ? 0 : R.a - R.b, ang = Math.max(-15, Math.min(15, -d * 5)), r = ang * Math.PI / 180;
      $('.gan').style.transform = 'rotate(' + ang + 'deg)';
      $('.zuo').style.transform = 'translate(' + (CX - L * Math.cos(r)) + 'px,' + (CY - L * Math.sin(r)) + 'px)';
      $('.you').style.transform = 'translate(' + (CX + L * Math.cos(r)) + 'px,' + (CY + L * Math.sin(r)) + 'px)';
      function da(v) { return 'scale(' + [.38, .5, .72, .92, 1.08][Math.max(0, Math.min(4, v))] + ')'; }
      $('.zuo .fen').style.transform = da(R.ping ? 2 : R.a); $('.you .fen').style.transform = da(R.ping ? 2 : R.b);
      [['.li-z', R.da, -1], ['.li-y', R.db, 1]].forEach(function (x) {
        var v = x[1] || 0, e = $(x[0]), a = CX + x[2] * 30, b = CX + x[2] * 82;
        e.setAttribute('class', x[0].slice(1) + ' li' + (v > 0 ? ' jia-le' : v < 0 ? ' jian-le' : ''));
        e.firstChild.setAttribute('d', 'M' + a + ' ' + (CY + 14) + 'Q' + (CX + x[2] * 62) + ' ' + (CY + 30) + ' ' + b + ' ' + (CY + 52) + 'm' + (-x[2] * 11) + ' -1l' + (x[2] * 11) + ' 1l' + (-x[2] * 2) + ' -11');
      });
      [].forEach.call(svg.querySelectorAll('.tok'), function (g) { var k = g.getAttribute('data-k'), on = s[2] === k, h = on ? [CX, CY] : home(k); g.style.transform = 'translate(' + h[0] + 'px,' + h[1] + 'px)'; g.setAttribute('aria-pressed', on); g.classList.toggle('hao', on && R.c === 'good'); g.classList.toggle('huai', on && R.c === 'bad'); });
      svg.classList.toggle('man', !!s[2]); svg.classList.toggle('ping', !!R.ping);
      $('.gt-jie').innerHTML = '<b class="' + R.c + '">' + R.t + '</b>' + (R.tong ? '<span class="gt-tong">通用</span>' : '') + '<p>' + R.p + '</p>';
      api.light(R.j);
    }
    function pick(ev) {
      var t = ev.target.closest('[data-j]'), h = ev.target.closest('[data-h]'), k = ev.type === 'keydown' && ev.target.closest('.tok');
      if (t) s = [+t.getAttribute('data-j'), 0, ''];
      else if (h) { touch(); var i = +h.getAttribute('data-h'); s = [s[0], i, TI[s[0]].ju[i].w[s[2]] ? s[2] : '']; }   // 换局时字留在空位里，看同一个字变好变坏
      else if (k) { touch(); k = k.getAttribute('data-k'); s[2] = s[2] === k ? '' : k; }
      else return false;
      draw(); return true;
    }
    el.addEventListener('click', pick);
    el.addEventListener('keydown', function (e) { if ((e.key === 'Enter' || e.key === ' ') && e.target.closest('svg') && pick(e)) e.preventDefault(); });
    draw();
    return { go: function (v) { moved = true; s = v.slice(); draw(); svg.classList.remove('hint'); } };
  }
  function test(ok) {
    TI.forEach(function (t, i) {
      t.ju.forEach(function (j, n) {
        [''].concat(Object.keys(j.w)).forEach(function (k) {
          var R = duan([i, n, k]); ok(R.t && R.j.every(function (q) { return ju[q]; }), t.t + n + k);
          ok(!k || R.c !== 'good' || Math.abs(R.a - R.b) < Math.abs(j.z[1] - j.y[1]) || (i === 3 && n), t.t + n + k + ' 说好，秤却没有更平');
          ok(!k || R.c !== 'bad' || Math.abs(R.a - R.b) >= Math.abs(j.z[1] - j.y[1]), t.t + n + k + ' 说坏，秤却更平');
        });
      });
    });
    Object.keys(ju).forEach(function (k) { ok(duan(ju[k].go).j.indexOf(k) >= 0, k + ' 去处不点亮本句'); });
  }
  TI[1].ju[0].w.印[5] = ['ren', 'jie'];
  G.def('098', { zhi: '同一个空位放印还是放财，先看两头谁轻谁重。', ju: ju, init: init, test: test });
})();
