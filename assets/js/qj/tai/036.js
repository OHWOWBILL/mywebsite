// kit: pan
/* 036 望斗仙经首篇 · 经文是谜面，夹注是谜底。
   上头一联经文，每半句有一个词是暗号；把星拖到你猜的宫，对了，词底下就现出谜底。挪开，又不应了。 */
(function () {
  'use strict';
  var G = window.GJT;
  var ju = {
    jing: { at: '036-023', q: '阳君火木守荆周，片言入相', go: [0, 0, 0] },
    jingz: { at: '036-023', q: '荆周乃离明之地', go: [0, 0, 1] },
    qin: { at: '036-023', q: '阴后水金归秦赵，一举成名', go: [0, 1, 0] },
    qinz: { at: '036-023', q: '秦赵乃阴柔之宫，金水助月之光华', go: [0, 1, 1] },
    chu: { at: '036-027', q: '包含万象身居楚', go: [1, 0, 0] },
    chuz: { at: '036-027', q: '楚者，巳也', go: [1, 0, 1] },
    xie: { at: '036-027', q: '智过千夫命守邪', go: [1, 1, 0] },
    xiez: { at: '036-027', q: '那者，亥也', go: [1, 1, 1] },
    qiu: { at: '036-037', q: '秋蟾升殿，生成诗礼之家', go: [2, 0, 0] },
    qiuz: { at: '036-037', q: '张月鹿五度至十二度也', go: [2, 0, 1] },
    xia: { at: '036-037', q: '夏日临垣，长在荣华之室', go: [2, 1, 0] },
    xiaz: { at: '036-037', q: '昴日鸡八度至十度是也', go: [2, 1, 1] },
    dao: { at: '036-055', q: '笑里藏刀身见刃', go: [3, 0, 0] },
    daoz: { at: '036-055', q: '暗毒之人，非要持身之刃', go: [3, 0, 1] },
    du: { at: '036-055', q: '怒中无毒煞居空', go: [3, 1, 0] },
    duz: { at: '036-055', q: '倘煞落空亡者，其人怒中无怒', go: [3, 1, 1] }
  };
  /* 半句：j 经 z 注；ci 暗号词、di 谜底；k 要拖的、zhong 该落的宫（取首宫示范） */
  var T = [
    { t: '荆周与秦赵', w: '把日拖到你猜的「荆周」。猜不出，点那两个字。', s: { 日: '子', 月: '卯' }, ban: [
      { j: 'jing', z: 'jingz', ci: '荆周', di: '巳、午', k: '日', zhong: '午巳', ti: '地名代宫位。「荆周」配着日和火木，往天上最亮的那一边找。', li: '荆是巳，周是午，都在正南。日在这里照得最亮，木火又帮它，所以主贵。' },
      { j: 'qin', z: 'qinz', ci: '秦赵', di: '未、酉', k: '月', zhong: '酉未', ti: '「秦赵」配着月和金水。丑卯巳未酉亥属阴，往西边这几宫找。', li: '秦是未，赵是酉，都是阴宫。月到这里得地，又有金水添光。' }] },
    { t: '楚与邪', w: '两个字各藏一宫。把「身」和「命」拖过去。', s: { 身: '寅', 命: '酉' }, ban: [
      { j: 'chu', z: 'chuz', ci: '楚', di: '巳', k: '身', zhong: '巳', ti: '楚也是国名，和上一题的「荆」说的是同一处。', li: '楚就是巳宫，书里叫地户。身在这里，所以说胸中装得下万象。' },
      { j: 'xie', z: 'xiez', ci: '邪', di: '亥', k: '命', zhong: '亥', ti: '和楚正好相对：一个地户在东南，一个天门在西北。', li: '亥宫叫天门。经文作「邪」，夹注作「那」，都照录，说的都是亥。' }] },
    { t: '秋月与夏日', w: '「殿」和「垣」是哪一宿？拖月和日去找。', s: { 月: '子', 日: '寅' }, xiu: 1, ban: [
      { j: 'qiu', z: 'qiuz', ci: '殿', di: '午宫张宿', k: '月', zhong: '午', ti: '二十八宿各归日月五星。归月的有心、危、毕、张，这一宿在正南。', li: '张宿归月管，叫张月鹿，五到十二度在午宫。月回本宿，叫升殿。' },
      { j: 'xia', z: 'xiaz', ci: '垣', di: '酉宫昴宿', k: '日', zhong: '酉', ti: '归日的有房、虚、昴、星，这一宿在正西。', li: '昴宿归日管，叫昴日鸡，在酉宫。夏日最盛，又回本宿，所以主荣华。' }] },
    { t: '刀与毒', w: '这一联说的是两颗星。把刃拖给身，把煞拖给空。', s: { 刃: '子', 煞: '辰', 身: '寅', 空: '申' }, ding: ['身', '空'], ban: [
      { j: 'dao', z: 'daoz', ci: '刀', di: '羊刃', k: '刃', zhong: '寅', ti: '刀就是羊刃。它贴在谁身边，谁就是笑里藏刀的人。', li: '羊刃落在身宫，外面看不出，锋芒藏在里头。书里拿李猫作例。' },
      { j: 'du', z: 'duz', ci: '无毒', di: '落空亡', k: '煞', zhong: '申', ti: '煞是毒。怎样才算有煞却没有毒？', li: '煞落进空亡，只剩一个架子。脾气发得大，心里没有毒。书里拿张翼德作例。' }] }
  ];

  function init(el, api) {
    var tab = 0, ban = 0;
    el.innerHTML = '<div class="t-tabs"></div><p class="gt-wen"></p><div class="gt-stage"><p class="wd-jing"></p><div class="p"></div></div><div class="gt-jie" aria-live="polite"></div>';
    function $(q) { return el.querySelector(q); }
    var P = api.pan($('.p'), { stars: T[0].s, drag: ['日', '月'], hint: '日', onChange: function (s, why) { pick(s); draw(); } }), last = T[0].s;
    function dui(b, s) { return b.zhong.indexOf((s || P.get().at)[b.k] || '无') >= 0; }
    /* 动了哪颗，就讲哪半句 */
    function pick(s) { T[tab].ban.forEach(function (b, i) { if (s.at[b.k] !== last[b.k]) ban = i; }); last = s.at; }
    function draw() {
      var t = T[tab], at = P.get().at, b = t.ban[ban], ok = dui(b, at), m = {}, L = [];
      $('.wd-jing').innerHTML = t.ban.map(function (x, i) {
        var q = ju[x.j].q.split('，')[0], n = q.lastIndexOf(x.ci), y = dui(x, at);
        return '<span class="' + (i === ban ? 'on' : '') + '">' + api.esc(q.slice(0, n)) + '<button type="button" data-b="' + i + '" class="' + (y ? 'kai' : '') + '" aria-label="' + x.ci + '，看谜底">' + x.ci + '<small>' + (y ? x.di : '？') + '</small></button>' + api.esc(q.slice(n + x.ci.length)) + '</span>';
      }).join('');
      t.ban.forEach(function (x, i) { if (dui(x, at)) { x.zhong.split('').forEach(function (z) { m[z] = i === ban ? 'good1' : 'on'; }); m[at[x.k]] = i === ban ? 'good' : 'good1'; } });
      if (!ok && at[b.k] !== t.s[b.k]) m[at[b.k]] = 'bad1';
      P.mark(m);
      P.star(b.k, { cls: ok ? 'is-zhu' : '' }); P.star(t.ban[1 - ban].k, { cls: '' });
      P.center(ok ? [{ t: '应了', cls: 'good' }] : ['不应']);
      $('.gt-jie').innerHTML = '<b class="' + (ok ? 'good' : '') + '">' + (ok ? b.ci + '，说的是' + b.di : '「' + b.ci + '」指什么？') + '</b><p>' + (ok ? b.li : b.ti) + '</p>';
      api.light([ok ? b.z : b.j]);
    }
    function open(i, k, jie) {
      var t = T[i], s = Object.assign({}, t.s), b = t.ban[k];
      tab = i; ban = k;
      if (jie) s[b.k] = b.zhong[0];
      last = s;
      $('.t-tabs').innerHTML = api.tabs(T.map(function (x) { return x.t; }), i, 'data-t');
      $('.gt-wen').textContent = t.w;
      P.hint(); P.star();
      P.set({ stars: s, drag: t.ban.map(function (x) { return x.k; }) });
      /* 秋月夏日：把日月各自的宿标在宫里，宿名随猜的宫走 */
      P.g.innerHTML = t.xiu ? [['午', '张'], ['酉', '昴'], ['子', '危虚'], ['卯', '心房']].map(function (x) { var q = P.xy(x[0], 62); return '<text class="wd-xiu" x="' + q.x.toFixed(1) + '" y="' + q.y.toFixed(1) + '">' + x[1] + '</text>'; }).join('') : '';
      draw();
    }
    el.addEventListener('click', function (ev) {
      var a = ev.target.closest('[data-t]'), b = ev.target.closest('[data-b]');
      if (a) { var i = +a.getAttribute('data-t'); open(i, 0); P.hint(T[i].ban[0].k); $('[data-t="' + i + '"]').focus({ preventScroll: true }); }
      if (b) {
        var n = +b.getAttribute('data-b'), x = T[tab].ban[n], o = {};
        ban = n; P.hint();
        if (!dui(x)) { o[x.k] = x.zhong[0]; P.set({ at: o }); last = P.get().at; }
        draw(); $('[data-b="' + n + '"]').focus({ preventScroll: true });
      }
    });
    open(0, 0); P.hint('日');
    return { go: function (v) { open(v[0], v[1], v[2]); } };
  }

  function test(ok, text) {
    T.forEach(function (t, i) {
      t.ban.forEach(function (b, n) {
        ok(ju[b.j].q.indexOf(b.ci) >= 0, b.ci + ' 不在经文里');
        ok(b.zhong.indexOf(t.s[b.k]) < 0, t.t + ' 一进来就已猜中');
        ok(ju[b.j].go.join() === [i, n, 0].join() && ju[b.z].go.join() === [i, n, 1].join(), t.t + n + ' 去处');
      });
    });
    /* 谜底宫位与别篇所记地名相合 */
    var di = text['037-027'];
    ['赵酉', '秦未', '楚巳', '周午'].forEach(function (x) { ok(di.indexOf(x) >= 0, x + ' 不见于中篇'); });
    ok(text['038-046'].indexOf('荆吴，巳辰也') >= 0, '荆为巳');
  }
  G.def('036', { zhi: '经文不明说，地名、刀刃都是宫和星的暗号。', ju: ju, init: init, test: test });
})();
