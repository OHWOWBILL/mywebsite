// kit: pan
/* 049 琴堂指金赋 · 一身二主三煞星，加昼夜
   先看身命走到哪一宫，煞在不在一处；再看昼生的日、夜生的月站得对不对。
   go = [0, 身命所在人事宫, 煞所在人事宫] 或 [1 昼 | 2 夜, 阴 0/1, 被犯 0/1] */
(function () {
  'use strict';
  var G = window.GJT, X = G.xing, M = '午', CHU = ['奴仆', '兄弟'];
  var ju = {
    zong: { at: '049-002', q: '琴堂之法看三般，一身二主三煞星', go: [0, '奴仆', '兄弟'] },
    ming: { at: '049-030', q: '命主更临身命位，子来顾母最多情', go: [0, '命宫', '兄弟'] },
    cai:  { at: '049-036', q: '暗耗刑囚而不守，富比陶朱与石崇', go: [0, '财帛', '兄弟'] },
    xian: { at: '049-033', q: '第三宫中号闲极，五星不得此儿力', go: [0, '兄弟', '奴仆'] },
    tian: { at: '049-031', q: '田宅宫中身命到，贮积金银无破耗', go: [0, '田宅', '兄弟'] },
    nan:  { at: '049-029', q: '男女宫中身命生，官高禄厚福荣增', go: [0, '男女', '兄弟'] },
    nu:   { at: '049-027', q: '奴仆宫中身命逢，纵有奴仆也难用', go: [0, '奴仆', '兄弟'] },
    qi:   { at: '049-025', q: '夫妻宫中身命逢，资财昌盛福兴隆', go: [0, '妻妾', '兄弟'] },
    qi2:  { at: '049-026', q: '或遇凶星临此位，克伤妻妾百凡凶', go: [0, '妻妾', '妻妾'] },
    ji:   { at: '049-023', q: '八煞宫中身命入，福德少年须早发', go: [0, '疾厄', '兄弟'] },
    ji2:  { at: '049-024', q: '若还煞主入命来，暗疾缠身安可说', go: [0, '疾厄', '疾厄'] },
    qian: { at: '049-021', q: '迁移宫中身命至，过房离祖定无疑', go: [0, '迁移', '兄弟'] },
    guan: { at: '049-019', q: '官禄宫中身命逢，格佳位必至三公', go: [0, '官禄', '兄弟'] },
    fu:   { at: '049-017', q: '福德宫中身命来，增添福寿永无灾', go: [0, '福德', '兄弟'] },
    mao:  { at: '049-015', q: '相貌宫中身主居，堂堂容貌更奇躯', go: [0, '相貌', '兄弟'] },
    mao2: { at: '049-016', q: '若见煞星同暗耗，破相为人貌不同', go: [0, '相貌', '相貌'] },
    gao:  { at: '049-009', q: '身命喜高，煞难喜陷', go: [0, '官禄', '官禄'] },
    zhou: { at: '049-005', q: '昼生最喜日居阳，阴宫阴度父先亡', go: [1, 1, 0] },
    ye:   { at: '049-006', q: '夜生最喜月居阴，阳宫阳度母先伤', go: [2, 0, 0] },
    luo:  { at: '049-007', q: '罗犯昼日父先亡', go: [1, 0, 1] },
    ji3:  { at: '049-007', q: '计犯夜月先克母', go: [2, 1, 1] }
  };
  /* 宫：[盘心, 好坏 1 好 -1 弱 0 平, 结论, 理, 句, 煞同来 [盘心, 结论, 理, 句]] */
  var GONG = {
    命宫: ['回家', 1, '回到本宫', '命主又回命宫，书里比作孩子回来照看母亲，最有情。', 'ming'],
    财帛: ['巨富', 1, '钱守得住', '身命同入财帛，没有暗耗刑囚来守，就是大富。', 'cai', ['不守', '有财守不住', '书里的大富，先讲好没有暗耗刑囚。煞一来，这句就不算了。', 'cai']],
    兄弟: ['无力', -1, '使不上力', '第三宫叫闲极，星走到这里没有力气。只有太阳喜欢这里清闲。', 'xian'],
    田宅: ['有积蓄', 1, '家底厚', '身命守着田宅，攒得下，也没有破耗。', 'tian'],
    男女: ['官禄厚', 1, '官高禄厚', '男女宫也算强宫，身命生在这里，福分跟着加。', 'nan'],
    奴仆: ['受累', -1, '手下难用', '身命落到奴仆，人反被小人看轻，一辈子操心。', 'nu'],
    妻妾: ['财旺', 1, '资财昌盛', '身命到妻宫，财和福都旺。书末又注，男的多半入赘。', 'qi', ['妻受损', '克伤妻妾', '还是这一宫，换了凶星来，先伤的就是妻妾。', 'qi2']],
    疾厄: ['早发', 0, '少年早发', '第八宫别处多说凶，这里只说福来得早。煞不在，就不必怕。', 'ji', ['暗疾', '暗疾缠身', '煞主也进来，这一宫的凶才真发作。', 'ji2']],
    迁移: ['离乡', 0, '离祖过房', '身命到了路上，人就不在祖家。不然也是入赘、出继。', 'qian'],
    官禄: ['三公', 1, '位至三公', '身命坐官禄，格局又好，能到最高一等。', 'guan'],
    福德: ['福寿', 1, '添福添寿', '身命坐福德，一生少灾。福德主再回到身命上，更好。', 'fu'],
    相貌: ['堂堂', 0, '容貌堂堂', '相貌宫管的就是长相，身主坐来，人生得好。', 'mao', ['破相', '容貌有损', '煞和暗耗同来，这副好相貌就破了。', 'mao2']]
  };
  var TONG = '<span class="gt-tong">通用</span>';
  function duan(s, h) {
    var g = GONG[s], a = g[5];
    if (s !== h) return [g[0], g[1], g[2], g[3], g[4]];
    if (a) return [a[0], -2, a[1], a[2], a[3]];
    return [g[1] < 0 ? '更弱' : '打折', -2, '煞来，好处打折', '身命要高，煞要低陷。现在煞和身命挤在一处，原来的话就不能照说。' + TONG, 'gao'];
  }
  var TAB = [
    { t: '身命走宫', w: '把「身命」从奴仆宫拖到官禄宫，再把煞也拖过去。' },
    { t: '昼生看日', w: '白天生人看太阳。把日拖到右边阴宫，看父亲那棵树。', x: '日', fan: '罗' },
    { t: '夜生看月', w: '夜里生人看月亮。把月拖到左边阳宫，看母亲那株花。', x: '月', fan: '计' }
  ];
  function tian(ye, yin, fan) {   // 昼日宜阳，夜月宜阴
    var ok = !!yin === !!ye, q = ye ? '母' : '父', x = ye ? '月' : '日', f = ye ? '计' : '罗', j = ye ? 'ye' : 'zhou', jf = ye ? 'ji3' : 'luo';
    if (fan) return [0, q + '先有忧', f + '遮到' + x + '上，' + (ok ? '宫位再对也挡不住。' : '宫位又不对，两样都犯。'), ok ? [jf] : [j, jf]];
    return ok ? [1, q + '安', (ye ? '夜里生，月在阴宫' : '白天生，日在阳宫') + '，各当其时，光是足的。', [j]] : [0, q + '先有忧', (ye ? '夜里生，月却站到阳宫' : '白天生，日却落在阴宫') + '，位置反了，光就弱下去。', [j]];
  }
  function sky(ye) {
    return '<rect class="sm-yang" width="180" height="186"/><rect class="sm-yin" x="180" width="180" height="186"/><text class="sm-ming" x="90" y="20">阳宫</text><text class="sm-ming" x="270" y="20">阴宫</text><path class="sm-hu" d="M84 98Q180 46 276 98"/>' +
      '<path class="sm-di" d="M0 186H360"/>' +
      '<g class="sm-shu fu" transform="translate(-32 0)"><g class="in"><path class="gan" d="M78 186C80 168 76 156 78 138M78 160L62 146M78 154L94 142"/><path class="ye" d="M78 142C58 148 44 134 52 120C46 106 62 94 76 100C88 90 106 98 104 112C114 122 104 142 78 142Z"/></g><text x="78" y="203">父</text></g>' +
      '<g class="sm-shu mu" transform="translate(32 0)"><g class="in"><path class="gan" d="M282 186C284 166 280 150 282 134M282 184C272 166 262 160 250 162M282 184C292 166 302 160 314 162"/><path class="ye" d="M282 138C268 132 262 120 264 110C272 112 276 114 279 120C278 110 280 104 282 100C284 104 286 110 285 120C288 114 292 112 300 110C302 120 296 132 282 138Z"/></g><text x="282" y="203">母</text></g>' +
      '<g class="sm-xing" role="button" tabindex="0" aria-label="' + (ye ? '月' : '日') + '，回车换边"><circle class="sm-hit" r="34"/><g class="d"><circle class="guang" r="44"/><circle class="o" r="23"/><text>' + (ye ? '月' : '日') + '</text></g></g>' +
      '<g class="sm-fan" role="button" tabindex="0" aria-label="' + (ye ? '计' : '罗') + '，回车去遮"><circle class="sm-hit" r="27"/><g class="gt-node wx-' + (ye ? '土' : '火') + '"><circle r="18"/><text>' + (ye ? '计' : '罗') + '</text></g></g>';
  }

  function init(el, api) {
    var s = { tab: -1, yin: 0, fan: 0 }, P = null;
    el.innerHTML = '<div class="t"></div><p class="gt-wen"></p><div class="p"></div><div class="gt-jie" aria-live="polite"></div>';
    var $ = function (q) { return el.querySelector(q); };
    function at(a, b) { return { 身命: X.renGong(M, a), 煞: X.renGong(M, b) }; }
    function say(b, c, p, j) { $('.gt-jie').innerHTML = '<b class="' + c + '">' + b + '</b><p>' + p + '</p>'; api.light(j); }
    function draw() {
      if (!s.tab) {
        var g = P.get().at, a = X.renAt(M, g.身命), b = X.renAt(M, g.煞), d = duan(a, b), mk = {};
        X.REN.forEach(function (n) { var v = GONG[n][1]; mk[X.renGong(M, n)] = v > 0 ? 'good1' : v < 0 ? 'bad1' : ''; });
        mk[g.身命] = d[1] > 0 ? 'good3' : d[1] < 0 ? 'bad3' : 'at';
        var c = d[1] > 0 ? 'good' : d[1] < 0 ? 'bad' : '';
        P.mark(mk).center([{ t: d[0], cls: c }, '身命在' + a]);
        say(d[2], c, d[3], [d[4]]);
      } else {
        var ye = s.tab === 2, r = tian(ye, s.yin, s.fan), v = $('.sm'), x = s.yin ? 228 : 132;
        v.setAttribute('class', 'sm ' + (ye ? 'ye' : 'zhou') + (r[0] ? ' an' : ' you') + (s.fan ? ' fan' : ''));
        $('.sm-xing').style.transform = 'translate(' + x + 'px,80px)';
        $('.sm-fan').style.transform = s.fan ? 'translate(' + (x + 17) + 'px,92px)' : 'translate(180px,236px)';
        say(r[1], r[0] ? 'good' : 'bad', r[2], r[3]);
      }
    }
    function open(i) {
      if (s.tab === i) return;
      s.tab = i; s.fan = 0; s.yin = i === 2 ? 1 : 0;
      $('.t').innerHTML = api.tabs(TAB.map(function (t) { return t.t; }), i, 'data-t'); $('.gt-wen').textContent = TAB[i].w;
      if (!i) { P = api.pan($('.p'), { stars: at(CHU[0], CHU[1]), ming: M, ren: true, drag: true, hint: '身命', look: { 煞: { wx: '火', star: true } }, onChange: draw }); return; }
      $('.p').innerHTML = '<svg class="sm" viewBox="0 0 360 262" role="group" aria-label="' + TAB[i].t + '">' + sky(i === 2) + '</svg>';
      var b = $('.sm-xing'), f = $('.sm-fan'), off, mv, p0;
      b.classList.add('hint');
      function wrap(g, move, end, key) {
        api.drag(g, { start: function (p) { b.classList.remove('hint'); p0 = p; mv = 0; off = null; g.classList.add('na'); }, move: function (p) { mv = Math.max(mv, Math.abs(p.x - p0.x) + Math.abs(p.y - p0.y)); move(p); }, end: function (p, e) { g.classList.remove('na'); if (e.type !== 'pointercancel') { if (mv < 7) key(); else end(p); } draw(); } });
        g.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); b.classList.remove('hint'); key(); draw(); } });
      }
      wrap(b, function (p) { off = off === null ? (s.yin ? 228 : 132) - p0.x : off; var x = Math.max(100, Math.min(260, p.x + off)), n = x > 180 ? 1 : 0; if (n !== s.yin) { s.yin = n; draw(); } b.style.transform = 'translate(' + x + 'px,' + (80 + Math.pow((x - 180) / 80, 2) * 12 - 6) + 'px)'; if (s.fan) f.style.transform = 'translate(' + (x + 17) + 'px,92px)'; }, function () {}, function () { s.yin = 1 - s.yin; });
      wrap(f, function (p) { f.style.transform = 'translate(' + p.x + 'px,' + p.y + 'px)'; }, function (p) { s.fan = p.y < 150 ? 1 : 0; }, function () { s.fan = 1 - s.fan; });
    }
    el.addEventListener('click', function (ev) { var t = ev.target.closest('[data-t]'); if (t) { open(+t.dataset.t); draw(); $('[data-t="' + s.tab + '"]').focus({ preventScroll: true }); } });
    open(0); draw();
    return { go: function (v) { open(v[0]); if (!v[0]) P.hint().set({ at: at(v[1], v[2]) }); else { s.yin = v[1]; s.fan = v[2]; } draw(); } };
  }
  function test(ok) {
    X.REN.forEach(function (n) { ok(GONG[n] && ju[GONG[n][4]], n + ' 无断'); X.REN.forEach(function (h) { ok(ju[duan(n, h)[4]], n + h); }); ok(!(GONG[n][1] > 0) || X.qiang(n), n + ' 好宫应在七强'); });
    ok(tian(0, 0, 0)[0] && !tian(0, 1, 0)[0] && tian(1, 1, 0)[0] && !tian(1, 0, 0)[0], '昼日宜阳，夜月宜阴');
    Object.keys(ju).forEach(function (k) { var g = ju[k].go; if (k !== 'zong') ok(g[0] ? tian(g[0] === 2, g[1], g[2])[3].indexOf(k) >= 0 : duan(g[1], g[2])[4] === k, k + ' 去了不亮'); });
  }
  G.def('049', { zhi: '身命走到哪宫，人就偏哪宫；煞跟来就翻。', ju: ju, init: init, test: test });
})();
