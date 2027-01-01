// kit: pan
/* 061 政余合格／忌格 · 气孛罗计是木水火土的余气，帮谁乱谁照生克推 */
(function () {
  'use strict';
  var G = window.GJT, Z = G.ZHI, WU = '木火土金水', BEN = { 气: '木', 孛: '水', 罗: '火', 计: '土' }, YU = Object.keys(BEN);
  var ju = {};
  function J(k, n, q, go) { ju[k] = { at: '061-' + ('00' + n).slice(-3), q: q, go: go }; }

  /* ── 余气：五星围成相生一圈，四余挨着本星 */
  var HE = {
    罗木: ['木罗会舍', 1, '木罗在戌宫，缠木度是', 'good', '木生火。罗带火气，木有了去处。'],
    罗土: ['土罗相会', 2, '土罗同在辰宫是', 'good', '火生土。罗来暖土，土更厚实。'],
    计金: ['金计同垣', 3, '金为用神，居垣庙吉，冬生凶', 'good', '土生金。计给金添一个靠山，只是冬天不行。'],
    计木: ['木计逢鱼', 4, '木计与命主同在亥宫是', '', '木克土，本来不和。只有一处例外：亥是木的家，和命主同在那里反而合。'],
    孛水: ['水孛同秦', 6, '水孛同在未宫是', '', '都是水。是好是坏要看落在哪一宫，到「换宫」那一题里试。'],
    气火: ['火气官高', 9, '火气同在官禄宫是', 'good', '木生火。气来添柴，火烧得久。'],
    气木: ['木气连枝', 11, '木气孛在寅亥命宫', 'good', '都是木。像同一棵树上的两根枝。'],
    罗火: ['火遇金罗', 67, '火罗同在午宫是', 'bad', '都是火。两团火挤在午宫，书里列作忌格。'],
    孛火: ['火孛共战', 68, '火为用神则损矣', 'bad', '水克火。孛带水气，火被浇了。'],
    计水: ['水计相刑', 69, '水为用神则凶', 'bad', '土克水。计带土气，水被堵了。'],
    孛土: ['土孛混杂', 71, '土为用神则力轻', 'bad', '土克水，搅在一起成了泥，土也使不上力。'],
    罗金: ['金罗同克', 74, '金为用神则坏矣', 'bad', '火克金。罗带火气，金被烧了。']
  };
  Object.keys(HE).forEach(function (k) { J('h' + k, HE[k][1], HE[k][2], { t: 0, y: k[0], s: k[1] }); });
  function he(y, s) {
    var h = HE[y + s], b = BEN[y], r = G.rel(b, s);
    if (h) return { b: h[0], c: h[3], s: h[4], j: ['h' + y + s], tong: 1 };
    if (r === '比') return { b: '同一种气', c: '', s: y + '是' + b + '的余气，守着自家本星。书里没有单列。', j: [], tong: 1 };
    var ke = r === '克' || r === '受克';
    return { b: ke ? '相克，不和' : '相生，能帮', c: ke ? 'bad' : 'good', s: (r === '克' || r === '生' ? b + r + s : s + r.slice(1) + b) + '。书里没写这一格，照同样的道理推。', j: [], tong: 1 };
  }

  /* ── 日月 */
  var TIAN = {
    日: { 罗: ['火罗犯日', 62, '昼日怕火罗同宫', 0, '太阳已经够热，再来一团火，就犯了它。'], 气: ['木蔽阳光', 64, '昼生忌木气挠', 0, '木气像浓荫，把日光挡住了。'],
      孛: ['四余侵阳', 81, '气孛罗计侵犯太阳', 0, '白天的太阳，四余哪一颗挨近都算侵犯。'], 计: ['四余侵阳', 81, '', 0, '白天的太阳，四余哪一颗挨近都算侵犯。'] },
    望: { 罗: ['月圆火焰', 65, '上弦后，下弦前，夜月忌火罗', 0, '月光正满，不缺火。火再凑上来就太燥。'], 孛: ['太乙抱蟾', 17, '弦望夜诞，月喜孛抱', 1, '孛是水的余气，和月同类，抱着它更润。'],
      气: ['祥云捧月', 20, '气月同宫是，不问前后', 1, '气像一片云托着月，月圆月缺都合。'], 计: ['土计掩月', 63, '夜月忌土计同宫', 0, '计带土气，像尘土把月光盖住。'] },
    晦: { 罗: ['罗月交辉', 13, '晦朔夜生，月宜罗交', 1, '月没有光，正缺一点火来照。同是罗，这回成了帮手。'], 孛: ['书里没写', 0, '', -1, '太乙抱蟾只说弦望，月没有光时没提。'],
      气: ['祥云捧月', 20, '', 1, '气像一片云托着月，月圆月缺都合。'], 计: ['土计掩月', 63, '', 0, '计带土气，像尘土把月光盖住。'] }
  };
  Object.keys(TIAN).forEach(function (t) { YU.forEach(function (y) { var a = TIAN[t][y]; if (a[2]) J('t' + a[1], a[1], a[2], { t: 1, d: t, y: y }); }); });

  /* ── 换宫：水孛 */
  var GONG = { 未: ['水孛同秦', 6, 1, 'h孛水', '到未宫就合。未是月的宫，水气到这里不孤单。'], 寅: ['孛忧水入', 75, 0, 'g寅'], 巳: ['水孛逢楚', 73, 0, 'g巳'], 丑: ['泉枯牛壑', 79, 0, 'g丑', '到丑宫就忌。丑归土管，水被土吸干，所以叫泉枯。'] };
  J('g寅', 75, '孛水同在寅宫是', { t: 2, z: '寅' }); J('g巳', 73, '水孛同在巳宫是', { t: 2, z: '巳' }); J('g丑', 79, '水孛同在丑宫是', { t: 2, z: '丑' });

  /* ── 罗计一条线 */
  var XING = { 木: '辰', 日: '巳', 水: '巳', 金: '午', 月: '未', 火: '未', 土: '申' };
  J('lan', 16, '昼截诸星于东南，夜拦众曜于西北', { t: 3, z: '卯' });
  J('tiao', 57, '罗计拦截，漏出有用之星者贵', { t: 3, z: '未' });
  J('zhong', 15, '罗居午，计居子', { t: 3, z: '午' });
  J('qian', 45, '罗在亥计在巳是', { t: 3, z: '亥' });
  function bian(l) {                                            // 罗右手一边、左手一边、压在线上
    var i = Z.indexOf(l), R = { a: [], b: [], x: [] };
    Object.keys(XING).forEach(function (k) { var d = (Z.indexOf(XING[k]) - i + 12) % 12; R[d % 6 === 0 ? 'x' : d < 6 ? 'a' : 'b'].push(k); });
    return R;
  }
  function lan(l) {
    var R = bian(l), a = R.a.length, b = R.b.length, n = Math.min(a, b), f = (a <= b ? R.a : R.b).join('');
    if (!n) return { b: '罗计拦截', c: 'good', s: '星都在线的一边，一颗也没有漏过去。' + (R.x.length ? R.x.join('') + '压在线上。' : ''), j: ['lan'] };
    if (l === '午') return { b: '罗计中分', c: 'good', s: '罗在午，计在子，正好把一盘星从中间分成两半。', j: ['zhong'] };
    if (l === '亥') return { b: '乾坤定位', c: 'good', s: '罗在亥，亥是天门；计在巳，正对着它。' + f + '被隔在另一边。', j: ['qian'] };
    if (n === 1) return { b: '星跳垣', c: 'good', s: '拦住一边，只漏出' + f + '。漏出来的这颗若正是要用的星，就贵。', j: ['tiao'] };
    return { b: '拦不住', c: '', s: '两边都有星，漏了' + n + '颗，不成拦截。', j: [] };
  }

  var TI = [
    { t: '余气', w: '罗带着火气。把它从火旁边拖到金旁边。', make: function (host, api, say) {
      var at = Object.assign({}, BEN), last = '罗', dong = false, R = 92, W = 143;
      function pt(i, r) { var a = (i * 72 - 90) * Math.PI / 180; return { x: r * Math.cos(a), y: r * Math.sin(a) + 12 }; }
      function of(s) { return pt(WU.indexOf(s), R); }
      var n = {};
      host.innerHTML = '<svg class="yq" viewBox="-172 -156 344 318" role="group" aria-label="五星与四余">' + api.DEFS + '<g class="quan">' + WU.split('').map(function (s, i) { return api.link(Object.assign(of(s), { r: 22 }), Object.assign(pt(i + 1, R), { r: 22 }), { kind: 'sheng' }); }).join('') + '</g><g class="xian"></g>' +
        WU.split('').map(function (s) { var p = of(s); return '<g class="gt-node xing wx-' + s + '" data-s="' + s + '" transform="translate(' + p.x + ' ' + p.y + ')"><circle class="yun" r="31"/><circle class="q" r="22"/><text>' + s + '</text></g>'; }).join('') +
        YU.map(function (y) { return '<g class="yu wx-' + BEN[y] + '" data-y="' + y + '" role="button" tabindex="0"><g><circle class="hit" r="25"/><circle class="q" r="15"/><text>' + y + '</text></g></g>'; }).join('') + '</svg>';
      var svg = host.firstChild;
      YU.forEach(function (y) {
        var g = n[y] = svg.querySelector('[data-y="' + y + '"]'), o;
        api.drag(g, { start: function (p) { hint(); last = y; o = p; g.classList.add('is-na'); svg.appendChild(g); },
          move: function (p) { if (!o) return; g.style.transform = 'translate(' + p.x + 'px,' + p.y + 'px)'; var s = jin(p); if (s !== at[y]) { at[y] = s; draw(y); } },
          end: function () { g.classList.remove('is-na'); draw(); } });
        g.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); hint(); last = y; at[y] = WU[(WU.indexOf(at[y]) + 1) % 5]; draw(); } });
      });
      function hint() { dong = true; n.罗.classList.remove('is-hint'); }
      function jin(p) { var b = null, d = 1e9; WU.split('').forEach(function (s) { var q = pt(WU.indexOf(s), 115), e = Math.hypot(q.x - p.x, q.y - p.y); if (e < d) { d = e; b = s; } }); return b; }
      function draw(held) {
        WU.split('').forEach(function (s) {
          var a = YU.filter(function (y) { return at[y] === s; });
          a.forEach(function (y, i) { if (y === held) return; var q = pt(WU.indexOf(s) + (i - (a.length - 1) / 2) * .26, W); n[y].style.transform = 'translate(' + q.x.toFixed(1) + 'px,' + q.y.toFixed(1) + 'px)'; });
          svg.querySelector('[data-s="' + s + '"]').classList.remove('m-good', 'm-bad');
        });
        YU.forEach(function (y) { var c = he(y, at[y]).c; n[y].setAttribute('aria-label', y + '，在' + at[y] + '旁边，回车挪到下一颗'); if (at[y] !== BEN[y] && c) svg.querySelector('[data-s="' + at[y] + '"]').classList.add('m-' + c); });
        var b = BEN[last], s = at[last], r = G.rel(b, s), ke = r === '克' || r === '受克', f = r === '受克' || r === '受生' ? [s, b] : [b, s];
        svg.querySelector('.xian').innerHTML = b === s ? '' : api.link(Object.assign(of(f[0]), { r: 22 }), Object.assign(of(f[1]), { r: 22 }), { kind: ke ? 'ke' : 'sheng' });
        svg.querySelector('.quan').style.opacity = b === s ? .5 : .25;
        say(dong ? he(last, s) : { b: '各守本星', c: '', s: '气随木，孛随水，罗随火，计随土。金没有余气。', j: [] });
      }
      n.罗.classList.add('is-hint'); draw();
      return { go: function (v) { hint(); at = Object.assign({}, BEN); last = v.y; at[v.y] = v.s; draw(); } };
    } },
    { t: '日月', w: '把罗拖到圆月上，再点「晦朔」比一比。', make: function (host, api, say) {
      var d = '望', on = '', n = {}, NAME = { 日: '白日', 望: '弦望', 晦: '晦朔' };
      host.innerHTML = '<svg class="ry" viewBox="-172 -150 344 300" role="group" aria-label="日月与四余"><rect class="tian" x="-172" y="-150" width="344" height="300" rx="14"/><g class="xy"><circle class="guang" r="92"/><circle class="di" r="62"/><path class="mie" d="M0 -62A62 62 0 1 1 0 62A74 74 0 0 0 0 -62Z"/><g class="zhe"></g></g><path class="ping" d="M-172 78H172"/>' +
        YU.map(function (y) { return '<g class="yu wx-' + BEN[y] + '" data-y="' + y + '" role="button" tabindex="0" aria-label="' + y + '，回车放到天上"><g><circle class="hit" r="27"/><circle class="q" r="19"/><text>' + y + '</text></g></g>'; }).join('') + '</svg><div class="wx-xuan">' + Object.keys(NAME).map(function (k) { return '<button type="button" data-p="' + k + '">' + NAME[k] + '</button>'; }).join('') + '</div>';
      var svg = host.firstChild, xy = svg.querySelector('.xy');
      xy.setAttribute('transform', 'translate(0 -42)');
      function jia(y) { return { x: -108 + YU.indexOf(y) * 72, y: 114 }; }
      function draw(held) {
        YU.forEach(function (y) { if (y === held) return; var q = on === y ? { x: 62, y: 2 } : jia(y); n[y].style.transform = 'translate(' + q.x + 'px,' + q.y + 'px)'; });
        var a = on && TIAN[d][on], c = a ? ['bad', 'good'][a[3]] || '' : '';
        svg.setAttribute('class', 'ry d-' + d + (c ? ' c-' + c : ''));
        svg.querySelector('.zhe').innerHTML = c !== 'bad' ? '' : on === '罗' ? '<g class="wx-火">' + [-50, -25, 0, 25, 50].map(function (x, i) { var h = [20, 44, 58, 44, 20][i]; return '<path d="M' + (x - 11) + ' 58C' + (x - 16) + ' ' + (58 - h) + ' ' + (x + 2) + ' ' + (46 - h) + ' ' + x + ' ' + (22 - h) + 'C' + (x + 15) + ' ' + (44 - h) + ' ' + (x + 14) + ' ' + (62 - h) + ' ' + (x + 11) + ' 58"/>'; }).join('') + '</g>'
          : '<g class="wx-' + BEN[on] + '">' + [-34, -12, 10, 32].map(function (y, i) { var s = i % 2 ? 12 : -12; return '<path d="M' + (-78 + s) + ' ' + y + 'q20 -16 39 0t39 0t39 0t39 0"/>'; }).join('') + '</g>';
        [].forEach.call(host.querySelectorAll('[data-p]'), function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-p') === d); });
        say(a ? { b: a[0], c: c, s: a[4], j: a[1] ? ['t' + a[1]] : [], tong: !!a[1] } : { b: { 日: '白天的太阳', 望: '月光正满', 晦: '月没有光' }[d], c: '', s: '下面四颗，拖一颗上来。', j: [] });
      }
      YU.forEach(function (y) {
        var g = n[y] = svg.querySelector('[data-y="' + y + '"]'), p0, mv;
        api.drag(g, { start: function (p) { g.classList.remove('is-hint'); p0 = p; mv = 0; svg.appendChild(g); g.classList.add('is-na'); },
          move: function (p) { if (Math.hypot(p.x - p0.x, p.y - p0.y) > 4) mv = 1; g.style.transform = 'translate(' + p.x + 'px,' + p.y + 'px)'; var h = Math.hypot(p.x, p.y + 42) < 92 ? y : on === y ? '' : on; if (h !== on) { on = h; draw(y); } },
          end: function () { g.classList.remove('is-na'); if (!mv) on = on === y ? '' : y; draw(); } });
        g.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); on = on === y ? '' : y; draw(); } });
      });
      host.addEventListener('click', function (e) { var b = e.target.closest('[data-p]'); if (b) { d = b.getAttribute('data-p'); draw(); } });
      n.罗.classList.add('is-hint'); draw();
      return { go: function (v) { d = v.d; on = v.y; n.罗.classList.remove('is-hint'); draw(); } };
    } },
    { t: '换宫', w: '把水孛拖到四个虚圈，看哪宫合、哪宫忌。', make: function (host, api, say) {
      var P = api.pan(host, { stars: { 水孛: '酉' }, look: { 水孛: { t: '水孛', wx: '水', star: true } }, lord: true, drag: true, hint: '水孛', onChange: draw }), seen = {};
      P.slots(Object.keys(GONG));
      function draw() {
        var z = P.get().at.水孛, g = GONG[z], m = {}; if (g) seen[z] = 1;
        Object.keys(seen).forEach(function (k) { m[k] = (GONG[k][2] ? 'good' : 'bad') + (k === z ? '' : '1'); }); P.mark(m);
        say(g ? { b: g[0], c: g[2] ? 'good' : 'bad', s: g[4] || '到' + z + '宫就忌。书里只列了宫，没有讲理由。', j: [g[3]], tong: !!g[4] } : { b: '没有立名', c: '', s: '水孛在' + z + '宫，书里没有单列。', j: [] });
      }
      draw();
      return { go: function (v) { P.set({ at: { 水孛: v.z } }); draw(); } };
    } },
    { t: '拦截', w: '拖罗转动这条线，把七颗星全拦在一边。', make: function (host, api, say) {
      var P = api.pan(host, { stars: Object.assign({ 罗: '午', 计: '子' }, XING), drag: '罗', hint: '罗', onChange: draw });
      P.star('罗', { cls: 'is-zhu' });
      function draw() {
        var l = P.get().at.罗, c = api.xing.duigong(l), R = bian(l), i = Z.indexOf(l), r = lan(l), big = R.a.length >= R.b.length ? 1 : -1, lou = big > 0 ? R.b : R.a;
        if (P.get().at.计 !== c) P.set({ at: { 计: c } });
        var q = P.xy(i, P.R.gong0), m = {}; lou.forEach(function (k) { m[XING[k]] = 'at'; });
        P.g.innerHTML = '<path class="lan" d="M' + q.x + ' ' + q.y + 'A' + P.R.gong0 + ' ' + P.R.gong0 + ' 0 0 ' + (big > 0 ? 1 : 0) + ' ' + -q.x + ' ' + -q.y + 'Z"/><path class="xn" d="M' + q.x + ' ' + q.y + 'L' + -q.x + ' ' + -q.y + '"/>';
        P.mark(m); say(r);
      }
      draw();
      return { go: function (v) { P.set({ at: { 罗: v.z } }); draw(); } };
    } }
  ];

  function init(el, api) {
    var cur = -1, inst;
    el.innerHTML = '<div class="t"></div><p class="gt-wen"></p><div class="zy-tu"></div><div class="gt-jie" aria-live="polite"></div>';
    var t = el.children[0], w = el.children[1], jie = el.children[3];
    function say(r) { jie.innerHTML = '<b class="' + (r.c || '') + '">' + r.b + '</b><p>' + r.s + (r.tong ? '<span class="gt-tong">通用</span>' : '') + '</p>'; api.light(r.j); }
    function open(i) {
      cur = i; t.innerHTML = api.tabs(TI.map(function (x) { return x.t; }), i, 'data-t'); w.textContent = TI[i].w;
      var h = document.createElement('div'); h.className = 'zy-tu'; el.replaceChild(h, el.children[2]);
      inst = TI[i].make(h, api, say);
    }
    t.addEventListener('click', function (e) { var b = e.target.closest('[data-t]'); if (b) { open(+b.dataset.t); t.querySelector('[aria-selected=true]').focus({ preventScroll: true }); } });
    open(0);
    return { go: function (v) { if (cur !== v.t) open(v.t); inst.go(v); } };
  }

  function test(ok, text) {
    function ming(n, b) { ok(text['061-' + ('00' + n).slice(-3)].indexOf(b) === 0, b + ' 不是第 ' + n + ' 段的格名'); }
    Object.keys(HE).forEach(function (k) {
      var h = HE[k], r = G.rel(BEN[k[0]], k[1]); ming(h[1], h[0]);
      if (r !== '比' && h[3]) ok((h[3] === 'bad') === (r === '克' || r === '受克'), h[0] + ' 与生克不合');
      ok(h[1] > 61 === (h[3] === 'bad'), h[0] + ' 合忌与原文不合');
    });
    Object.keys(TIAN).forEach(function (t) { YU.forEach(function (y) { var a = TIAN[t][y]; if (!a[1]) return; ming(a[1], a[0]); ok(!!ju['t' + a[1]], a[0]); ok((a[1] > 61) === (a[3] === 0), a[0]); }); });
    Object.keys(GONG).forEach(function (z) { var g = GONG[z]; ming(g[1], g[0]); ok(text['061-' + ('00' + g[1]).slice(-3)].indexOf(z + '宫') > 0 && (g[1] < 61) === !!g[2] && ju[g[3]], g[0]); });
    ok(lan('卯').b === '罗计拦截' && lan('酉').b === '罗计拦截' && lan('午').b === '罗计中分' && lan('亥').b === '乾坤定位' && lan('未').b === '星跳垣', '罗计');
    ['lan', 'tiao', 'zhong', 'qian'].forEach(function (k) { ok(lan(ju[k].go.z).j[0] === k, k); });
  }
  G.def('061', { zhi: '四余各带一行气，相生就帮忙，相克就坏事。', ju: ju, init: init, test: test });
})();
