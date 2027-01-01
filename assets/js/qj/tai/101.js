/* 101 涯泉摘锦 · 验赋台
   上半是引擎 yanFu，下半是这一篇的数据。换一篇赋，只换下半：
     yanFu({
       tabs: [{ t: 小题名, w: 问句, s: 起局, ids: [这一组的断语] }],
       duan: { 键: { at, q: 逐字引文, j: 结论(引文里的原字), c: 条件, l: 线, f: 1 吉 -1 凶 0 平, s: 为什么, dui: 成对的键, g: 点原文时补的局 } }
     })
   局与条件同一写法，空格分开：日旺 日衰；印轻 印旺 印无 印有（轻旺皆可）；运财 运财官（两运皆可）；「伤旺|运食」两样居其一。
   运：身 食（食伤） 财 官 印。局里没写的神是「无」，没写日主当日旺。线：'财>官' 生、'财×印' 克，前加「-」即断了。 */
(function () {
  'use strict';
  var G = window.GJT;

  /* ───── 引擎 ───── */
  var P = { 日: [170, 42], 食: [262, 70], 伤: [300, 130], 财: [240, 210], 官: [122, 216], 杀: [56, 180], 印: [62, 86] };
  var SHEN = Object.keys(P), WU = { 日: 0, 食: 1, 伤: 1, 财: 2, 官: 3, 杀: 3, 印: 4 };   // 以日主起，顺数相生
  var YUN = [['', '原局'], ['身', '身旺'], ['食', '食伤'], ['财', '财'], ['官', '官'], ['印', '印']], X0 = 32, XD = 55.2, YY = 272;
  var TAI = { 旺: [2], 轻: [1], 衰: [0], 无: [0], 有: [1, 2] };

  function parse(s) {
    var S = { 日: 2, 运: '' };
    SHEN.forEach(function (k) { if (k !== '日') S[k] = 0; });
    return (s || '').split(' ').filter(Boolean).reduce(put, S);
  }
  function put(S, c) {   // 补上一个条件，取它的头一种写法
    c = c.split('|')[0];
    var T = Object.assign({}, S);
    T[c[0]] = c[0] === '运' ? c[1] : TAI[c[1]][0];
    return T;
  }
  function met(S, c) {
    return c.split('|').some(function (x) { return x[0] === '运' ? !!S.运 && x.indexOf(S.运, 1) > 0 : TAI[x[1]].indexOf(S[x[0]]) >= 0; });
  }
  function que(S, d) { return d.c.split(' ').filter(function (c) { return !met(S, c); }); }   // 还缺哪几样
  function word(c) {
    c = c.split('|')[0];
    if (c[0] === '运') return ({ 身: '身旺', 食: '食伤' }[c[1]] || c[1]) + '运';
    return c[0] === '日' ? '日主' + c[1] : c[1] === '无' ? '无' + c[0] : c[1] === '有' ? '有' + c[0] : c[0] + c[1];
  }
  function lines(l) { return l.split(' ').filter(Boolean).map(function (x) { var off = x[0] === '-'; if (off) x = x.slice(1); return { a: x[0], b: x[2], ke: x[1] === '×', off: off }; }); }

  function yanFu(D) {
    var KEYS = Object.keys(D.duan), ju = {};
    KEYS.forEach(function (k) { ju[k] = { at: D.duan[k].at, q: D.duan[k].q, go: k }; });
    function li(S) { return KEYS.filter(function (k) { return !que(S, D.duan[k]).length; }); }
    function ben(k) { var d = D.duan[k]; return d.c.split(' ').reduce(put, parse(d.g)); }

    function init(el, api) {
      var at = 0, S = parse(D.tabs[0].s), jiao = null, po = null;   // jiao 正看的一句，po 刚破的一句
      var bg = '';
      [['日', '食'], ['食', '财'], ['财', '官'], ['官', '印'], ['印', '日'], ['日', '财'], ['食', '官'], ['财', '印'], ['官', '日'], ['印', '食']].forEach(function (x) {
        function p(k) { return k === '食' ? [281, 100] : k === '官' ? [89, 198] : P[k]; }
        bg += 'M' + p(x[0]) + 'L' + p(x[1]);
      });
      el.innerHTML = '<div class="t-tabs"></div><p class="gt-wen"></p><div class="gt-stage"><svg viewBox="0 0 340 316" role="group" aria-label="十神与行运">' + api.DEFS +
        '<path class="yf-bg" d="' + bg + '"/><g class="yf-net"></g>' +
        SHEN.map(function (k) {
          return '<g class="yf-shen" data-s="' + k + '" role="button" tabindex="0" transform="translate(' + P[k] + ')"><circle class="hit" r="32"/><circle class="yun"/><circle class="he"/>' +
            '<text>' + k + '</text><text class="tai"></text></g>';
        }).join('') +
        '<g class="yf-gui"><rect x="0" y="' + (YY - 20) + '" width="340" height="62"/><path d="M' + X0 + ' ' + YY + 'H' + (X0 + XD * 5) + '"/>' +
        YUN.map(function (y, i) { return '<g data-y="' + i + '" role="button" tabindex="0" aria-label="' + (i ? '走' + y[1] + '运' : '不走运，只看原局') + '"><circle cx="' + (X0 + XD * i) + '" cy="' + YY + '" r="4"/><text x="' + (X0 + XD * i) + '" y="' + (YY + 29) + '">' + y[1] + '</text></g>'; }).join('') +
        '<g class="yf-zhu"><circle r="15"/><text>运</text></g></g></svg></div><div class="gt-jie yf-jie" aria-live="polite"></div><div class="yf-cha"></div>';
      function $(s) { return el.querySelector(s); }
      var net = $('.yf-net'), gui = $('.yf-gui'), zhu = $('.yf-zhu'), jie = $('.gt-jie'), cha = $('.yf-cha'), node = {};
      SHEN.forEach(function (k) { node[k] = $('[data-s="' + k + '"]'); });

      function yunTo(k) { return S.运 && (S.运 === '身' ? k === '日' : S.运 === '食' ? k === '食' || k === '伤' : S.运 === k); }
      function R(k) { return k === '日' ? [21, 21, 31][S[k]] : [16, 19, 30][S[k]]; }
      function slide(x) { zhu.style.transform = 'translate(' + x + 'px,' + YY + 'px)'; }

      function draw(drag) {
        var on = li(S).sort(function (a, b) { return (b === jiao) - (a === jiao) || D.duan[b].c.split(' ').length - D.duan[a].c.split(' ').length; });
        var tab = D.tabs[at], two = on.slice(0, 2);
        $('.t-tabs').innerHTML = api.tabs(D.tabs.map(function (t) { return t.t; }), at, 'data-j');
        $('.gt-wen').textContent = tab.w;
        /* 神 */
        SHEN.forEach(function (k) {
          var n = node[k], r = R(k), y = yunTo(k), w = k === '日' ? (S[k] ? '旺' : '衰') : ['无', '轻', '旺'][S[k]], a = k === '日' ? 0 : r * .72 + 9;
          n.setAttribute('class', 'yf-shen t' + (k === '日' && !S[k] ? 1 : S[k]) + (y ? ' is-yun' : ''));
          n.querySelector('.he').setAttribute('r', r);
          n.querySelector('.yun').setAttribute('r', y ? r + 9 : r);
          var t = n.querySelector('.tai');
          t.textContent = k === '日' ? '日主' + w : w;
          t.setAttribute('x', k === '日' ? -(r + 32) : (P[k][0] < 150 ? -1 : 1) * (a + (y ? 7 : 0))); t.setAttribute('y', k === '日' ? -14 : (k === '食' ? -1 : 1) * (a + (y ? 5 : 0)));
          n.setAttribute('aria-label', (k === '日' ? '日主' : k) + '，' + w + (y ? '，逢运' : '') + '，点一下换');
        });
        /* 线 */
        var seen = {}, s = '';
        two.forEach(function (k) {
          lines(D.duan[k].l).forEach(function (x) {
            if (seen[x.a + x.b]) return; seen[x.a + x.b] = 1;
            function p(c) { return { x: P[c][0], y: P[c][1], r: R(c) + (yunTo(c) ? 9 : 0) }; }
            s += api.link(p(x.a), p(x.b), { kind: x.ke ? 'ke' : 'sheng', off: x.off });
          });
        });
        net.innerHTML = s;
        /* 运 */
        var yi = YUN.findIndex(function (y) { return y[0] === S.运; });
        if (!drag) slide(X0 + XD * yi);
        gui.querySelectorAll('[data-y]').forEach(function (g, i) { g.setAttribute('aria-pressed', String(i === yi)); });
        /* 立的 */
        jie.innerHTML = two.length ? two.map(function (k, i) {
          var d = D.duan[k];
          return '<div><b class="' + (d.f > 0 ? 'good' : d.f < 0 ? 'bad' : '') + '">' + d.j + '</b>' + (i && d.f * D.duan[two[0]].f < 0 ? '<small>两句并立，赋里没有分高下</small>' : '') + '<p>' + d.s + '<span class="gt-tong">通用</span></p></div>';
        }).join('')
          : '<div><b class="dim">没有对得上的断语</b><p>台上收的 ' + KEYS.length + ' 句，这个局一句也不合。</p></div>';
        /* 差的：同立的第三句、刚破的、成对的、只差一样的 */
        var rows = on.slice(2).map(function (k) { return [k, '同立']; });
        function add(k, t) { if (k && on.indexOf(k) < 0 && !rows.some(function (r) { return r[0] === k; })) rows.push([k, t]); }
        add(po, '刚破');
        if (two[0]) add(D.duan[two[0]].dui, '对看');
        KEYS.filter(function (k) { return que(S, D.duan[k]).length === 1; }).map(function (k) {
          return [k, (tab.ids.indexOf(k) >= 0 ? 10 : 0) + D.duan[k].c.split(' ').length];
        }).sort(function (a, b) { return b[1] - a[1]; }).forEach(function (x) { add(x[0], '只差'); });
        cha.innerHTML = rows.slice(0, two.length > 1 ? 1 : 2).map(function (r) {
          var q = que(S, D.duan[r[0]]);
          return '<button type="button" data-d="' + r[0] + '"><small>' + r[1] + '</small><span>' + (q.length && { 刚破: '缺', 对看: '换成' }[r[1]] || '') + q.map(word).join('、') + '</span><q>' + D.duan[r[0]].j + '</q></button>';
        }).join('');
        api.light(two);
        jiao = two[0] || null;
      }
      function set(T, want, drag) {   // 人动了一样
        var was = li(S).indexOf(jiao) >= 0 ? jiao : po;
        S = T; if (want) jiao = want;
        po = was && li(S).indexOf(was) < 0 ? was : null;
        draw(drag);
      }
      function tap(k) { var T = Object.assign({}, S); T[k] = k === '日' ? (S[k] ? 0 : 2) : (S[k] + 1) % 3; set(T); }
      function yun(i, drag) { if (YUN[i][0] !== S.运) set(Object.assign({}, S, { 运: YUN[i][0] }), null, drag); else if (!drag) draw(); }

      el.addEventListener('click', function (ev) {
        var t = ev.target.closest('[data-j],[data-s],[data-d]');
        if (!t) return;
        if (t.hasAttribute('data-j')) { at = +t.getAttribute('data-j'); S = parse(D.tabs[at].s); jiao = D.tabs[at].ids[0]; po = null; draw(); }
        else if (t.hasAttribute('data-s')) tap(t.getAttribute('data-s'));
        else { var k = t.getAttribute('data-d'); set(que(S, D.duan[k]).reduce(put, S), k); }
      });
      $('svg').addEventListener('keydown', function (ev) {
        var t = ev.target.closest('[data-s],[data-y]');
        if (!t || (ev.key !== 'Enter' && ev.key !== ' ')) return;
        ev.preventDefault();
        if (t.hasAttribute('data-s')) tap(t.getAttribute('data-s')); else yun(+t.getAttribute('data-y'));
      });
      function near(x) { return Math.max(0, Math.min(5, Math.round((x - X0) / XD))); }
      function mv(p) { slide(Math.max(X0, Math.min(X0 + XD * 5, p.x))); yun(near(p.x), true); }
      api.drag(gui, { start: function (p) { if (Math.abs(p.x - X0 - XD * near(p.x)) > 30) return false; }, move: function (p) { zhu.classList.add('is-tuo'); mv(p); }, end: function (p, e) { zhu.classList.remove('is-tuo'); if (e.type === 'pointercancel') draw(); else yun(near(p.x)); } });

      function go(k) {
        var i = D.tabs.findIndex(function (t) { return t.ids.indexOf(k) >= 0; });
        if (i >= 0) at = i;
        S = ben(k); jiao = k; po = null; draw();
      }
      draw();
      return { go: go };
    }

    function test(ok) {
      var TK = /^(日[旺衰]|[印食伤财官杀][旺轻无有]|运[身食财官印]+)$/, all = [].concat.apply([], D.tabs.map(function (t) { return t.ids; }));
      KEYS.forEach(function (k) {
        var d = D.duan[k], S = ben(k);
        d.c.split(/[ |]/).concat((d.g || '').split(' ').filter(Boolean)).forEach(function (c) { ok(TK.test(c), k + ' 条件写法 ' + c); });
        ok(d.q.indexOf(d.j) >= 0, k + ' 结论不是原字');
        ok(li(S).indexOf(k) >= 0, k + ' 点原文去到的局，这句不立');
        ok(!d.dui || D.duan[d.dui].dui === k, k + ' 不成对');
        ok(all.filter(function (x) { return x === k; }).length === 1, k + ' 须恰在一个小题里');
        d.c.split(' ').forEach(function (c) {   // 动任一条件，断语即破
          var T = Object.assign({}, S), x = c[0];
          [0, 1, 2].some(function (v) { if (x === '运') T.运 = ''; else if (x !== '日' || v !== 1) T[x] = v; return !met(T, c); });
          ok(que(T, d).length > 0, k + ' 去了「' + c + '」仍立');
        });
        lines(d.l).forEach(function (x) { var n = (WU[x.b] - WU[x.a] + 5) % 5; ok(n === (x.ke ? 2 : 1), k + ' 线 ' + x.a + x.b + ' 生克不合'); });
      });
      D.tabs.forEach(function (t) { ok(li(parse(t.s)).indexOf(t.ids[0]) >= 0, t.t + ' 起局不立头一句'); });
    }
    return { ju: ju, init: init, test: test };
  }

  /* ───── 数据：涯泉摘锦 ───── */
  var A = '101-002';
  G.def('101', yanFu({
    tabs: [
      { t: '日主财官', w: '换一步运，这句断语还立得住吗？', s: '日旺 财轻 官轻 运财', ids: ['fafu', 'ronghua', 'youyou', 'pinhan', 'fubugui', 'guichang'] },
      { t: '印逢财', w: '同是走财运，把印点旺再看。', s: '日衰 印轻 运财', ids: ['nanke', 'feirun', 'hansuan', 'nansui', 'pingchang'] },
      { t: '杀与印', w: '杀和印，轻重对调再看。', s: '日衰 印旺 杀轻', ids: ['kedi', 'qiangjian', 'tuoshou', 'yinggan'] },
      { t: '伤官见财', w: '伤官生财。日主点衰，再走食伤运。', s: '日旺 伤轻 财轻', ids: ['fenghuang', 'fengbo'] },
      { t: '食神制杀', w: '食神制杀又生财。把日主点衰再看。', s: '日旺 食旺 杀轻 财轻', ids: ['liangquan', 'zishao'] }
    ],
    duan: {
      youyou:    { at: A, q: '日主旺，财官旺，一生福禄优游', j: '一生福禄优游', f: 1, c: '日旺 财旺 官旺', l: '日×财 财>官 官×日', dui: 'pinhan', s: '财生官，官克日主。日主旺，担得起，两样都为我用。' },
      pinhan:    { at: A, q: '日干衰，财官衰，一世贫寒到老', j: '一世贫寒到老', f: -1, c: '日衰 财轻 官轻', l: '', dui: 'youyou', s: '日主无力去取财官，财官自己也弱，两头都借不上。' },
      fafu:      { at: A, q: '日主旺而财官衰，运遇财官发福', j: '发福', f: 1, c: '日旺 财轻 官轻 运财官', l: '日×财 财>官', dui: 'ronghua', s: '日主有余力，缺的是财官。运把财官补起来，正好担得住。' },
      ronghua:   { at: A, q: '日主衰而财官旺，运行身旺最荣华', j: '最荣华', f: 1, c: '日衰 财旺 官旺 运身', l: '日×财 财>官 官×日', dui: 'fafu', s: '财官够了，日主担不起。运来帮身，财官才归我用。' },
      fubugui:   { at: A, q: '财既官柔而富不贵', j: '富不贵', f: 0, c: '财旺 官轻', l: '财>官', dui: 'guichang', s: '财有力，官柔弱，所以有财而官不显。「财既」照录，这里当财旺读。' },
      guichang:  { at: A, q: '官旺财绝，纵贵也常', j: '纵贵也常', f: 0, c: '官旺 财无', l: '-财>官', dui: 'fubugui', s: '官要靠财来生。财绝了，官虽旺，后头没有接济。' },
      nanke:     { at: A, q: '印轻若行财地，俄然梦入南柯', j: '俄然梦入南柯', f: -1, c: '印轻 运财', g: '日衰', l: '财×印 -印>日', dui: 'feirun', s: '财克印。印本来就轻，再受一克，日主断了来源，主凶。' },
      feirun:    { at: A, q: '印旺若入财乡，自然家肥屋润', j: '自然家肥屋润', f: 1, c: '印旺 运财', g: '日衰', l: '财×印 印>日', dui: 'nanke', s: '财克印。印旺经得起克，去掉多余的，财也得用。' },
      hansuan:   { at: A, q: '印旺财轻身更弱，有学寒酸之人', j: '有学寒酸之人', f: -1, c: '印旺 财轻 日衰', l: '印>日', s: '印旺，所以有学。身弱财又轻，所以寒酸。' },
      nansui:    { at: A, q: '印被财伤。难遂青云之志', j: '难遂青云之志', f: -1, c: '印轻 财旺', g: '日衰', l: '财×印 -印>日', s: '财在局里就克着印。印轻受伤，生不了日主。' },
      pingchang: { at: A, q: '印绶若行身旺运，到底平常', j: '到底平常', f: 0, c: '印有 运身', l: '印>日', s: '印已经在生日主，运又来帮身，只添了扶，没添出用处。' },
      kedi:      { at: A, q: '印旺杀轻，文章科第', j: '文章科第', f: 1, c: '印旺 杀轻', g: '日衰', l: '杀>印 印>日', dui: 'qiangjian', s: '杀生印，印生日主。印旺，把轻杀全化了，主文。' },
      qiangjian: { at: A, q: '印轻杀旺，枪剑成名', j: '枪剑成名', f: 1, c: '印轻 杀旺', g: '日衰', l: '杀>印 杀×日', dui: 'kedi', s: '印轻，化不尽旺杀，杀的刚气还在，主武。' },
      tuoshou:   { at: A, q: '七杀印生身旺相，唾手功名', j: '唾手功名', f: 1, c: '杀有 印有 日旺', l: '杀>印 印>日', s: '杀本来克日主，中间有印，杀去生印，印来生身。' },
      yinggan:   { at: A, q: '财多煞旺，营干富家', j: '营干富家', f: 1, c: '财旺 杀旺', l: '财>杀', s: '财生煞，两样都旺，连成一气。' },
      fenghuang: { at: A, q: '伤官主旺若逢财，身到凤凰台', j: '身到凤凰台', f: 1, c: '伤有 日旺 财有|运财', l: '日>伤 伤>财', dui: 'fengbo', s: '日主旺，去生伤官，伤官又去生财，旺气有了去处。' },
      fengbo:    { at: A, q: '伤官身弱见伤官，平地起风波', j: '平地起风波', f: -1, c: '伤有 日衰 运食|伤旺', l: '日>伤', dui: 'fenghuang', s: '伤官泄日主的气。身已经弱，再见伤官，越泄越空。' },
      liangquan: { at: A, q: '食神制杀生财，富贵两全之人', j: '富贵两全之人', f: 1, c: '食旺 杀有 财有', l: '食×杀 食>财', s: '食神一面克住杀，一面生出财。' },
      zishao:    { at: A, q: '食多杀少又身柔，子少而性无发越', j: '子少而性无发越', f: -1, c: '食旺 杀轻 日衰', l: '日>食 食×杀', s: '食神多，把轻杀克过了头，又泄着弱的日主。' }
    }
  }));
})();
