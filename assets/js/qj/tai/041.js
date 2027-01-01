// kit: pan
/* 041 张果老先天口诀 · 都是寅宫立命，动一颗星，人就换了一种
   盘心画那个人的随身一物。另两题：一品盘五颗星各到其位；命度过一条线，命主就换。
   go = [题, 星的位置 | 度, 刚动的那颗] */
(function () {
  'use strict';
  var G = window.GJT, X = G.xing, M = '寅', QIAN = X.renGong(M, '迁移');
  var ju = {
    wu:   { at: '041-020', q: '七者罗星入命，刑煞星高，武将之命也', go: [0, { 罗: '寅' }, '罗'] },
    yi:   { at: '041-019', q: '六者身命稍入局，水木入命宫，医卜之命也', go: [0, { 水: '寅', 木: '寅' }, '木'] },
    seng: { at: '041-021', q: '八者气照身命，妻子官福俱背', go: [0, { 气: '寅' }, '气'] },
    guo:  { at: '041-022', q: '九者身守迁移，主居六三，过房之命也', go: [0, { 月: '午' }, '月'] },
    xian: { at: '041-004', q: '先观主曜，以察身星', go: [0, {}, ''] },
    yp:   { at: '041-011', q: '木同水入轸，月居井，日居昴，火缠尾，更得夜生，此则一品之命也', go: [1, { 日: '酉昴' }] },
    er:   { at: '041-013', q: '次者二曜朝阳，一星伴月，二品之命也', go: [1, { 日: '午张' }] },
    du:   { at: '041-010', q: '若缠尾度，以火为主。或缠箕度，以水为主', go: [2, 20] },
    wei:  { at: '041-010', q: '且如命泊尾火虎，并箕水命者，以火水二星为主', go: [2, 7] }
  };
  var BASE = { 罗: '子', 气: '亥', 水: '卯', 木: '丑', 月: '未' };
  var PIN = { 月: '未井', 日: '酉昴', 水: '巳轸', 木: '巳轸', 火: '寅尾' };
  var TAB = [
    { t: '换一颗星', w: '命坐寅宫。把罗拖进寅宫，看盘心的人变成谁。' },
    { t: '一品盘', w: '四颗都到了家，只差太阳。把日拖到酉宫昴宿。' },
    { t: '差一度', w: '左右拖动「命」，跨过那条线，看命主换成谁。' }
  ];
  function ren(at, k) {   // 刚动的那颗说了算
    var zhao = X.fang(M).concat(M);
    if (k === '罗' && at.罗 === M) return ['dao', '武将', '罗是火的余气，性子刚。书里还要刑煞星高起，才成武将。', ['wu']];
    if (k === '气' && zhao.indexOf(at.气) >= 0) return ['zhu', '僧道', '紫气' + (at.气 === M ? '坐命' : '照命') + '，性情孤清。书里还要妻、子、官、福都背着，才走这条路。', ['seng']];
    if (k === '水' || k === '木') {
      if (at.水 === M && at.木 === M) return ['hu', '医卜', '水和木一同入命，身命又稍稍入局，是行医问卜的人。', ['yi']];
      if (at.水 === M || at.木 === M) return ['ren', '还差一颗', '书里要水、木两颗都到，把' + (at.水 === M ? '木' : '水') + '也拖进寅宫。', ['yi']];
    }
    if (k === '月' && at.月 === QIAN) return ['men', '过房', '月是身星，落到迁移宫，人就离开本家。书里还要命主落在六宫或三宫。', ['guo']];
    return ['ren', '寻常一人', k ? k + '落在' + X.renAt(M, at[k]) + '，这一篇没说这一格。' + (k === '月' ? '把月拖到午宫迁移试试。' : '拖进寅宫试试。') : '先看命宫里坐着谁，再看身星月落在哪里。', ['xian']];
  }
  function pin(s) {   // s: P.get()
    return Object.keys(PIN).filter(function (k) { return s.at[k] + s.xiu[k] !== PIN[k]; });
  }
  var XIU = [['尾', 15, '火'], ['箕', 9.5, '水'], ['斗', 3.8, '木']], ZONG = 28.3;
  function du(d) { var a = 0; for (var i = 0; i < 3; i++) { a += XIU[i][1]; if (d < a) return XIU[i]; } return XIU[2]; }

  /* 随身一物，都画在 80×80 内，心在 0,0 */
  var WU = {
    ren: '<circle cy="-20" r="13"/><path d="M-26 36C-26 8 -16 0 0 0S26 8 26 36Z"/>',
    dao: '<path class="di" d="M-8 24C-22 4 -18 -24 8 -40C4 -24 8 -14 4 -2C2 8 0 16 2 24Z"/><path d="M-12 24H8M-3 24V42M-7 42H1M-4 -14C-2 -22 2 -28 6 -32"/>',
    zhu: '<circle class="di" cy="-4" r="27" stroke-dasharray=".1 9.42" stroke-width="8"/><path d="M0 24V32M-5 32H5M-5 32L-8 44M0 32V44M5 32L8 44"/>',
    hu: '<path class="di" d="M-6 -32H6C5 -26 15 -22 14 -12C14 -6 8 -4 9 0C22 4 26 14 25 22C24 34 12 38 0 38S-24 34 -25 22C-26 14 -22 4 -9 0C-8 -4 -14 -6 -14 -12C-15 -22 -5 -26 -6 -32Z"/><path d="M-4 -33V-40H4V-33M-9 0C-4 4 4 4 9 0M12 0C22 -6 28 -2 32 -10"/>',
    men: '<path class="di" d="M-38 -6L-18 -24L2 -6V26H-38Z"/><path d="M-24 26V8H-12V26M12 16H36M28 8L36 16L28 24M-44 -2L-18 -26L8 -2"/>'
  };
  function init(el, api) {
    var tab = -1, P = null, last = '', d = 7;
    el.innerHTML = '<div class="t"></div><p class="gt-wen"></p><div class="p"></div><div class="gt-jie" aria-live="polite"></div>';
    var $ = function (q) { return el.querySelector(q); };
    function say(b, c, p, j) { $('.gt-jie').innerHTML = '<b class="' + c + '">' + b + '</b><p>' + p + '</p>'; api.light(j); }
    function draw() {
      if (tab === 0) {
        var s = P.get().at, r = ren(s, last), cheng = r[0] !== 'ren', w = P.g.querySelector('.zg-wu');
        if (w.dataset.k !== r[0]) { w.dataset.k = r[0]; w.innerHTML = '<g class="in">' + WU[r[0]] + '</g>'; }
        w.setAttribute('class', 'zg-wu' + (cheng ? ' cheng' : ''));
        var mk = {}; mk[M] = cheng && last !== '月' ? 'at' : 'on'; if (cheng && last === '月') mk[QIAN] = 'at';
        P.mark(mk).lines(last === '气' && cheng && s.气 !== M ? [{ a: '气', b: M, kind: 'gong' }] : []);
        say(r[1], cheng ? '' : 'dim', r[2], r[3]);
      } else if (tab === 1) {
        var g = P.get(), q = pin(g), ye = X.zhou(g.at.日, M) === '夜', ok = !q.length, m2 = {};
        q.forEach(function (k) { m2[PIN[k][0]] = 'on'; }); if (ok) m2[M] = 'good';
        P.star(); Object.keys(PIN).forEach(function (k) { if (q.indexOf(k) < 0) P.star(k, { cls: 'is-zhu' }); });
        P.mark(m2).center(ok ? { t: '一品', cls: 'good' } : [{ t: '差' + '一二三四五'[q.length - 1] + '颗', cls: 'dim' }, ye ? '夜生' : '昼生']);
        if (ok) say('一品', 'good', '水到轸，日到昴，火到尾，都回了自己的宿；月在未宫，也是本宫。太阳沉在地下，正合夜生。', ['yp']);
        else say('还差' + q.join('、'), 'dim', q.map(function (k) { return k + '该在' + PIN[k][0] + '宫' + PIN[k][1] + '宿'; }).join('，') + '。' + (ye ? '' : '太阳还在地上，又成了昼生。') + '不全的，往二品以下另看。', ['er']);
      } else {
        var x = du(d), v = $('svg');
        v.setAttribute('class', 'zg-chi wx-' + x[2]);
        $('.zg-ba').style.transform = 'translateX(' + (30 + d / ZONG * 300) + 'px)';
        $('.zg-zhu').textContent = x[2];
        $('.zg-sheng').textContent = x[0] + '宿';
        [].forEach.call(el.querySelectorAll('.zg-duan'), function (e) { e.classList.toggle('on', e.dataset.x === x[0]); });
        var en = X.en(x[2]), nan = X.nan(x[2]);
        say('命主是' + x[2], '', x[0] === '斗' ? '寅宫末尾还有几度斗宿，斗属木。书里只举了尾和箕。<span class="gt-tong">通用</span>' : '同在寅宫，命落' + x[0] + '度，就以' + x[2] + '为主。主一换，' + en + '成了恩，' + nan + '成了难，整张盘要重看。<span class="gt-tong">恩难通用</span>', [x[0] === '尾' ? 'wei' : 'du']);
      }
    }
    function open(i) {
      if (tab !== i) {
        tab = i; last = '';
        $('.t').innerHTML = api.tabs(TAB.map(function (t) { return t.t; }), i, 'data-t');
        $('.gt-wen').textContent = TAB[i].w;
        if (i === 0) {
          P = api.pan($('.p'), { stars: BASE, ming: M, ren: true, drag: true, hint: '罗', onChange: function (s, why) { var k = Object.keys(was).filter(function (n) { return was[n] !== s.at[n]; })[0]; if (k) last = k; was = s.at; draw(); } });
          P.g.innerHTML = '<g class="zg-wu"></g>'; was = BASE;
        } else if (i === 1) P = api.pan($('.p'), { stars: Object.assign({}, PIN, { 日: '午张' }), ming: M, xiu: true, drag: true, hint: '日', onChange: function (g, why) {
            if (why === 'drop') pin(g).forEach(function (k) { if (g.at[k] === PIN[k][0]) { var a = {}; a[k] = PIN[k]; P.set({ at: a }); } });   // 拖对了宫，就落进该去的宿
            draw();
          } });
        else {
          var h = '<svg class="zg-chi" viewBox="0 0 360 344" role="group" aria-label="寅宫三十度"><circle class="zg-da" cx="180" cy="104" r="62"/><text class="zg-zhu" x="180" y="106"></text><text class="zg-xiao" x="180" y="184">命主</text><text class="zg-sheng" x="180" y="22"></text>', a = 0;
          XIU.forEach(function (x) { var w = x[1] / ZONG * 300, x0 = 30 + a / ZONG * 300; h += '<g class="zg-duan wx-' + x[2] + '" data-x="' + x[0] + '"><rect x="' + (x0 + 1) + '" y="232" width="' + (w - 2) + '" height="44" rx="5"/><text x="' + (x0 + w / 2) + '" y="255">' + x[0] + '</text></g>'; a += x[1]; });
          h += '<text class="zg-xiao" x="180" y="330">寅宫</text><g class="zg-ba" role="slider" tabindex="0" aria-label="命度" aria-valuemin="0" aria-valuemax="28"><rect class="zg-hit" x="-26" y="208" width="52" height="106"/><g class="in"><path d="M0 226V288"/><circle cy="300" r="15"/><text y="301">命</text></g></g></svg>';
          $('.p').innerHTML = h; P = null;
          var b = $('.zg-ba'), set = function (v) { b.classList.remove('hint'); d = Math.max(.6, Math.min(27.8, v)); draw(); }, off;
          b.classList.add('hint');
          api.drag(b, { start: function (p) { off = p.x - (30 + d / ZONG * 300); }, move: function (p) { set((p.x - off - 30) / 300 * ZONG); } });
          b.addEventListener('keydown', function (e) { if (/^Arrow(Left|Right)$/.test(e.key)) { e.preventDefault(); set(d + (e.key === 'ArrowLeft' ? -1 : 1)); } });
        }
      }
      draw();
    }
    var was = BASE;
    el.addEventListener('click', function (ev) { var t = ev.target.closest('[data-t]'); if (t) { open(+t.dataset.t); $('[data-t="' + tab + '"]').focus({ preventScroll: true }); } });
    open(0);
    return { go: function (v) {
      if (v[0] === 2) d = v[1];
      open(v[0]);
      if (!v[0]) { P.hint().set({ at: Object.assign({}, BASE, v[1]) }); was = P.get().at; last = v[2]; draw(); }
      if (v[0] === 1) { P.hint().set({ at: Object.assign({}, PIN, v[1]) }); draw(); }
    } };
  }

  function test(ok) {
    ok(QIAN === '午' && X.renGong(M, '官禄') === '巳', '寅命人事宫');
    ok(PIN.水[1] === '轸' && X.xiuZhu('轸') === '水' && X.xiuZhu('昴') === '日' && X.xiuZhu('尾') === '火' && G.GONG.未 === '月', '各到本家');
    ok(X.zhou('酉', M) === '夜' && X.zhou('午', M) === '昼', '日在昴为夜生');
    Object.keys(PIN).forEach(function (k) { ok(X.stops(PIN[k][0]).indexOf(PIN[k][1]) >= 0, k + ' 宿处'); });
    ok(du(7)[2] === '火' && du(20)[2] === '水' && X.xiuZhu('尾') === '火' && X.xiuZhu('箕') === '水' && X.xiuZhu('斗') === '木', '命度主');
    ok(ren(BASE, '')[0] === 'ren', '起手不合格');
    Object.keys(BASE).forEach(function (k) { G.ZHI.split('').forEach(function (z) { var a = Object.assign({}, BASE); a[k] = z; ok(ju[ren(a, k)[3][0]], k + z); }); });
    Object.keys(ju).forEach(function (k) { var g = ju[k].go; if (!g[0]) ok(ren(Object.assign({}, BASE, g[1]), g[2])[3].indexOf(k) >= 0, k + ' 去了不亮'); });
  }
  G.def('041', { zhi: '同样命坐寅宫，只动一颗星，就是另一种人。', ju: ju, init: init, test: test });
})();
