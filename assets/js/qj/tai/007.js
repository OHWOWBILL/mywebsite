/* 007 十二宫吉星凶神注 · 一所宅子就是命宫：凶神上门，看谁来守；再看空亡、岁合的两面；末了按事认神
   状态：[0, 凶神, 守门的|''] | [1, '空亡'|'岁合', '凶'|'吉'|''] | [2, 物] */
(function () {
  'use strict';
  var G = window.GJT;
  var ju = {
    紫微: { at: '007-005', q: '主近贵，能压凶神', go: [0, '大耗', '紫微'] },
    龙德: { at: '007-009', q: '能化凶为吉，压众杀神', go: [0, '大耗', '龙德'] },
    天解: { at: '007-022', q: '到命限，能解一切凶神化吉', go: [0, '丧门', '天解'] },
    赦文: { at: '007-019', q: '入命一生大吉，化恶为善', go: [0, '官符', '赦文'] },
    红鸾: { at: '007-026', q: '有喜则免血脓之灾', go: [0, '血支', '红鸾'] },
    天喜: { at: '007-023', q: '命限值之，主有喜事', go: [0, '大耗', '天喜'] },
    大耗: { at: '007-053', q: '主财不聚，耗散财物也', go: [0, '大耗', ''] },
    丧门: { at: '007-059', q: '主孝服，有破财之事', go: [0, '丧门', ''] },
    官符: { at: '007-052', q: '命限值此，官灾横事，忌日时同到', go: [0, '官符', ''] },
    血支: { at: '007-046', q: '男主血光灾，女主疾厄患', go: [0, '血支', ''] },
    空凶: { at: '007-033', q: '诸杀逢空则吉', go: [1, '空亡', '凶'] },
    空吉: { at: '007-033', q: '命限逢空则凶', go: [1, '空亡', '吉'] },
    合吉: { at: '007-024', q: '合吉星则为福', go: [1, '岁合', '吉'] },
    合凶: { at: '007-024', q: '合凶星则为凶', go: [1, '岁合', '凶'] },
    门: { at: '007-040', q: '主有官事，及病虑破财', go: [2, '门'] },
    柜: { at: '007-054', q: '主事破家财，身命忌犯', go: [2, '柜'] },
    幡: { at: '007-032', q: '主孝服、家宅不宁', go: [2, '幡'] },
    床: { at: '007-055', q: '命限逢之，主争讼，否则灾病', go: [2, '床'] },
    舟: { at: '007-041', q: '此星入命限，忌行船，主有水厄', go: [2, '舟'] },
    印: { at: '007-002', q: '名利文章，赴举选', go: [2, '印'] }
  };
  /* 物：在宅中的位置、管什么事、归它的神（名 + 段号，供核对） */
  var WU = {
    门: { x: 119, t: '官非', s: '官司、口舌从门外来。', n: '白虎040 官符052 飞符052 卷舌037 勾绞061 贯索061 破碎062 的灾036', re: /官/ },
    印: { x: 172, t: '功名', s: '读书赶考、升官进爵看这几位。', n: '科甲002 科名002 文魁004 爵星006 官印007 文昌010 催官016 三台021', re: /文|官|爵|贵|科甲/, ji: 1 },
    柜: { x: 222, t: '破财', s: '有的慢慢耗，有的一下子败，也有招贼的。', n: '大耗053 小耗053 暴败054 阴杀051 亡劫039 天空031', re: /财|失脱/ },
    幡: { x: 268, t: '孝服', s: '主丧服，家宅不安宁。', n: '丧门059 地丧059 披麻058 披头058 天哭032', re: /孝服|丧事/ },
    床: { x: 312, t: '病灾', s: '血光、脓血、缠绵不愈的病，都归这里。', n: '病符055 死符055 伏尸038 血支046 血忌046 血刃048 黄幡056 豹尾056', re: /病|血|同上/ },
    舟: { x: 46, t: '水厄', s: '只此一位，入命限就少行船。', n: '浮沉041', re: /水厄/ }
  };
  var XIONG = { 大耗: ['柜', '钱财聚不住，柜子先遭殃。'], 血支: ['床', '主血光、疾病，床上先有事。'], 丧门: ['幡', '主孝服，也破财。'], 官符: ['门', '官司横事找上门。'] };
  var SHOU = {
    紫微: ['压住了凶神', '紫微坐命，主近贵，凶神近不了身。'], 龙德: ['化凶为吉', '龙德一到，众杀神都压得住。'], 天解: ['一概解开', '天解、地解，不论来的是哪一路凶神。'], 赦文: ['化恶为善', '赦文像一道赦书，恶的也变善。'],
    红鸾: null, 天喜: null
  };
  var HUA = {
    门: '<path d="M-15 0V-66H15V0M-15 -66V0M-9 0V-60H9V0"/><circle cx="4" cy="-30" r="2.4"/>',
    印: '<path d="M-20 0V-22H20V0M-25 -22H25M-9 -22V-36H9V-22M-4 -36C-4 -44 4 -44 4 -36"/>',
    柜: '<path d="M-20 0V-48H20V0ZM0 -48V0M-20 -36H20M-5 -22V-16M5 -22V-16"/><path class="po" d="M-14 -48L-6 -36L-12 -26L-4 -14M14 0l10 3M18 4l12 1"/>',
    幡: '<path d="M-7 0V-72M-7 -68H13M-4 -68V-26L3 -32L10 -26V-68M-14 0H0"/>',
    床: '<path d="M-28 0V-30M28 0V-22M-28 -10H28M-28 -16C-14 -18 -10 -20 -4 -18C10 -24 22 -18 28 -16"/><circle cx="-17" cy="-22" r="6"/>',
    舟: '<path d="M-28 -14C-18 0 18 0 28 -14H-28ZM0 -14V-52L18 -22H0"/><path class="bo" d="M-38 4q6 -5 12 0t12 0t12 0t12 0t12 0t12 0"/>'
  };
  var ZHAI = '<path class="zx-wu" d="M88 66C130 62 176 44 228 16C280 44 326 62 358 66M104 64V98M104 172H352V64M84 172H104M0 172H84"/><path class="zx-nei" d="M104 64H352V172H104Z"/>';

  function init(el, api) {
    var tab = 0, st = [0, '大耗', ''], hint = true, N = {}, svg;
    el.innerHTML = '<div class="t"></div><p class="gt-wen"></p><div class="gt-stage"><svg viewBox="0 0 360 262" role="group" aria-label="一所宅子"></svg></div><div class="zx-xuan"></div><div class="gt-jie" aria-live="polite"></div>';
    var $ = function (q) { return el.querySelector(q); }; svg = $('svg');
    function pai(k, c, x, y) { return '<g class="zx-pai ' + c + '" data-k="' + k + '"' + (x === undefined ? ' role="button" tabindex="0"' : ' style="transform:translate(' + x + 'px,' + y + 'px)"') + '><rect class="hit" x="-28" y="-22" width="56" height="44"/><g class="zx-yao"><rect x="-23" y="-14" width="46" height="28" rx="4"/><text>' + k + '</text></g></g>'; }
    function jie(b, c, p) { $('.gt-jie').innerHTML = '<b class="' + c + '">' + b + '</b><p>' + p + '</p>'; }
    function tuo() { return tab === 0 ? Object.keys(SHOU) : tab === 1 ? [st[1]] : []; }
    function home(k) { var a = tuo(); return [180 + (a.indexOf(k) - (a.length - 1) / 2) * 57, 226]; }
    function spot(k) { return tab === 0 ? (st[2] === k ? [119, 134] : home(k)) : st[2] === '凶' ? [46, 92] : st[2] === '吉' ? [168, 92] : home(k); }
    function put(k, p) { N[k].style.transform = 'translate(' + p[0] + 'px,' + p[1] + 'px)'; }

    function build() {
      var h = '<circle class="zx-guang" cx="228" cy="74" r="62"/>' + ZHAI + '<g class="zx-deng" transform="translate(228 66)"><path d="M0 -50V-12M-8 -12H8M-8 12H8M-8 -12C-15 -6 -15 6 -8 12M8 -12C15 -6 15 6 8 12"/><path class="yan" d="M0 -7C4 -2 4 3 2 5C1 7 -1 7 -2 5C-4 3 -3 -1 0 -7Z"/></g>';
      Object.keys(WU).forEach(function (w) {
        if (w === '舟' ? tab !== 2 : tab === 1 && w !== '柜') return;
        h += '<g class="zx-o" data-o="' + w + '"' + (tab === 2 ? ' role="button" tabindex="0" aria-label="' + WU[w].t + '"' : '') + '><rect class="hit" x="' + (WU[w].x - (w === '舟' ? 40 : 24)) + '" y="98" width="' + (w === '舟' ? 80 : 46) + '" height="96"/><g transform="translate(' + WU[w].x + ' 172)">' + HUA[w] + '</g><text x="' + WU[w].x + '" y="188">' + WU[w].t + '</text></g>';
      });
      if (tab === 0) h += pai(st[1], 'xiong', 46, 134);
      if (tab === 1) h += pai('大耗', 'xiong', 46, 134) + (st[1] === '岁合' ? pai('禄神', 'ji', 168, 134) : pai('命', 'ming', 168, 134));
      h += tuo().map(function (k) { return pai(k, 'tuo'); }).join('') + '<g class="zx-ming"></g>';
      svg.innerHTML = h; N = {};
      tuo().forEach(function (k) {
        var g = N[k] = svg.querySelector('.tuo[data-k="' + k + '"]'), p0, a, far;
        api.drag(g, {
          start: function (p) { p0 = p; a = spot(k); far = 0; hint = false; svg.classList.remove('hint'); },
          move: function (p) { far = Math.max(far, Math.hypot(p.x - p0.x, p.y - p0.y)); if (far < 5) return; g.classList.add('na'); put(k, [a[0] + p.x - p0.x, a[1] + p.y - p0.y]); },
          end: function (p) {
            g.classList.remove('na'); if (far < 5) return tap(k);
            var x = a[0] + p.x - p0.x, y = a[1] + p.y - p0.y;
            st[2] = y > 195 ? (tab === 0 && st[2] !== k ? st[2] : '') : tab === 0 ? k : x < 104 ? '凶' : '吉'; draw();
          }
        });
        g.addEventListener('keydown', function (ev) { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); tap(k); } });
      });
    }
    function tap(k) { hint = false; st[2] = tab === 0 ? (st[2] === k ? '' : k) : { '': '凶', 凶: '吉', 吉: '' }[st[2]]; draw(); }
    function draw() {
      var c = '', hit = '', k = st[1], v = st[2];
      tuo().forEach(function (x) { put(x, spot(x)); });
      if (tab === 0) {
        var X = XIONG[k], ok = v && (SHOU[v] || (v === '红鸾' && k === '血支'));
        hit = X[0]; c = ok ? 'jie' : 'huai';
        if (!v) jie(k + '进门', 'bad', X[1]);
        else if (v === '红鸾') jie(ok ? '正好对症' : '不对症', ok ? 'good' : 'bad', ok ? '命里有喜，红鸾就免去血脓之灾。' : '红鸾只说免血脓之灾，管不到' + WU[X[0]].t + '。换血支来，它才有用。');
        else if (v === '天喜') jie('挡不住', 'bad', '天喜主有喜事，书里没说它能解凶神。');
        else jie(SHOU[v][0], 'good', SHOU[v][1]);
        api.light([v || k]);
      } else if (tab === 1) {
        var kong = k === '空亡';
        c = !v ? 'huai' : kong ? (v === '凶' ? 'jie kongx' : 'huai kongm') : v === '吉' ? 'fu' : 'huai hex'; hit = (!v || v === '吉' && kong || v === '凶' && !kong) ? '柜' : '';
        if (v === '吉' && !kong) hit = '';
        if (!v) jie(kong ? '空亡还没落下' : '岁合还没落下', '', kong ? '放在大耗头上，还是放在命上，结果相反。' : '它自己不带吉凶，合着谁就帮谁。');
        else if (kong) jie(v === '凶' ? '凶神落空' : '命落了空', v === '凶' ? 'good' : 'bad', v === '凶' ? '杀逢空，就使不出力，反算吉。' : '命限自己空了，屋里的灯就灭，算凶。');
        else jie(v === '吉' ? '合吉成福' : '合凶更凶', v === '吉' ? 'good' : 'bad', v === '吉' ? '岁合和禄神站在一起，就添福。' : '岁合和大耗站在一起，就帮着它作恶。');
        api.light(v ? [(kong ? '空' : '合') + v] : kong ? ['空凶', '空吉'] : ['合吉', '合凶']);
      } else {
        var w = WU[k], a = w.n.split(' ').map(function (x) { return x.slice(0, 2); }), n = a.length, top = n > 5 ? Math.ceil(n / 2) : n;
        c = 'kan' + (w.ji ? ' ji' : ''); hit = k;
        svg.querySelector('.zx-ming').innerHTML = a.map(function (x, i) { var r = i < top ? 0 : 1, m = r ? n - top : top; return '<text x="' + (180 + ((r ? i - top : i) - (m - 1) / 2) * 62) + '" y="' + (n > 5 ? 218 + r * 28 : 232) + '">' + x + '</text>'; }).join('');
        jie(w.t, w.ji ? 'good' : 'bad', w.s + (k === '门' || k === '柜' ? '一位神常兼管几样，这里只归一处。' : ''));
        api.light([k]);
      }
      svg.setAttribute('class', c + (hint ? ' hint' : ''));
      [].forEach.call(svg.querySelectorAll('.zx-o'), function (o) { o.classList.toggle('on', o.getAttribute('data-o') === hit); });
    }
    function open(v) {
      st = v.slice(); tab = st[0];
      $('.t').innerHTML = api.tabs(['谁来守门', '空亡与岁合', '按事认神'], tab, 'data-t');
      $('.gt-wen').textContent = tab === 0 ? st[1] + '找上门来。从下面拖一位去守门，看谁挡得住。' : tab === 1 ? (st[1] === '空亡' ? '把空亡拖到门外的大耗头上，再拖到屋里的命上，比一比。' : '把岁合拖给屋里的禄神，再拖给门外的大耗，比一比。') : '点屋里屋外的一样东西，看哪几位神管它。';
      var c = tab === 0 ? Object.keys(XIONG) : tab === 1 ? ['空亡', '岁合'] : [];
      $('.zx-xuan').innerHTML = c.length ? (tab ? '' : '<span>来的是</span>') + c.map(function (x) { return '<button type="button" data-x="' + x + '" aria-pressed="' + (x === st[1]) + '">' + x + '</button>'; }).join('') : '';
      build(); draw();
    }
    el.addEventListener('click', function (ev) {
      var t = ev.target.closest('[data-t],[data-x],[data-o]'); if (!t) return;
      if (t.dataset.o) { if (tab === 2) { hint = false; st[1] = t.dataset.o; draw(); } return; }
      if (t.dataset.t) { hint = true; open([[0, '大耗', ''], [1, '空亡', ''], [2, '柜']][+t.dataset.t]); $('[data-t="' + tab + '"]').focus({ preventScroll: true }); }
      else { open([tab, t.dataset.x, tab ? '' : st[2]]); $('[data-x="' + st[1] + '"]').focus({ preventScroll: true }); }
    });
    svg.addEventListener('keydown', function (ev) { var o = ev.target.closest('[data-o]'); if (o && tab === 2 && (ev.key === 'Enter' || ev.key === ' ')) { ev.preventDefault(); st[1] = o.getAttribute('data-o'); draw(); } });
    open([0, '大耗', '']);
    return { go: function (v) { hint = false; open(v); } };
  }
  function test(ok, text) {
    Object.keys(WU).forEach(function (w) { WU[w].n.split(' ').forEach(function (x) { var t = text['007-' + x.slice(2)], m = x.slice(0, 2); ok(t.indexOf(m) >= 0 || t.indexOf(m[0]) >= 0 && t.indexOf(m[1]) >= 0, m + ' 段号'); ok(WU[w].re.test(t), m + ' 不主' + WU[w].t); }); });
    Object.keys(SHOU).forEach(function (k) { ok(ju[k], k); ok(!!SHOU[k] === /压|化|解/.test(ju[k].q), k + ' 能解与否不合'); });
    Object.keys(XIONG).forEach(function (k) { ok(ju[k] && WU[XIONG[k][0]].n.indexOf(k) >= 0, k + ' 归类'); });
    Object.keys(ju).forEach(function (k) { var g = ju[k].go; ok(g[0] === 0 ? XIONG[g[1]] && (!g[2] || g[2] in SHOU) : g[0] === 1 ? true : WU[g[1]], k + ' 去处'); });
  }
  G.def('007', { zhi: '凶神到命先别慌，看有没有能解它的同到。', ju: ju, init: init, test: test });
})();
