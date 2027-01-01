// kit: pan
/* 057 一综星机 · 命宫放在正上方，盘心一盏灯就是命宫得力多少。
   吉星：守、夹、拱，灯一级亮过一级。煞星：同样三处，都不许。空亡：空位不怕，空星才怕。太岁：叫醒哪些星。 */
(function () {
  'use strict';
  var G = window.GJT, X = G.xing, M = '午';
  var ju = {
    zhi:  { at: '057-003', q: '有实不如有夹，有夹不如有拱', go: [0, '拱'] },
    shi:  { at: '057-003', q: '吉星坐实，胜在强宫', go: [0, '守'] },
    jia:  { at: '057-003', q: '其祸福浅深，只在拱夹二字', go: [0, '夹'] },
    sha1: { at: '057-003', q: '实其恩莫实其煞', go: [1, '守'] },
    sha2: { at: '057-003', q: '天地煞夹身命有空亡', go: [1, '夹'] },
    sha3: { at: '057-003', q: '天煞地煞，切忌拱福扶官', go: [1, '拱'] },
    kong: { at: '057-003', q: '空其位莫空其星', go: [2, '午'] },
    fu:   { at: '057-003', q: '福一空而居官不久', go: [2, '戌'] },
    diao: { at: '057-009', q: '如太岁在申，能吊起子辰二宫', go: [3, '申'] },
    chong:{ at: '057-009', q: '其太岁对宫，并皆冲起，太岁所守之星，并皆填实', go: [3, '寅'] },
    ying: { at: '057-009', q: '其太岁前一位，有星并迎', go: [3, '寅'] }
  };
  var SUO = { 守: ['午', '午'], 夹: ['巳', '未'], 拱: ['寅', '戌'] };
  var TAB = [
    { t: '吉星', w: '把日和月拖到虚圈里，看命宫这盏灯亮多少。', s: { 日: '午', 月: '午' } },
    { t: '煞星', w: '换成天煞、地煞，放进同样三处，再看灯。', s: { 天煞: '午', 地煞: '午' } },
    { t: '空亡', w: '把空亡拖到命宫，再拖到福星身上，看哪一次灯灭。', s: { 福: '戌', 空亡: '子' } },
    { t: '太岁', w: '拖太岁走，看它叫醒哪几颗星。', s: { 木: '子', 金: '辰', 水: '寅', 火: '申', 土: '酉', 月: '卯', 太岁: '丑' } }
  ];
  /* 两颗对命宫成什么势 */
  function shi(a, b) {
    var s = [X.step(M, -1), X.step(M, 1)], h = X.sanhe(M), on = function (z) { return a === z || b === z; };
    return on(s[0]) && on(s[1]) ? '夹' : on(h[0]) && on(h[1]) ? '拱' : on(M) ? '守' : on(X.duigong(M)) ? '对' : on(s[0]) || on(s[1]) ? '半夹' : on(h[0]) || on(h[1]) ? '半拱' : '';
  }
  var JI = {
    守: [1, '实守', '吉星坐在命宫里。好，但只是第一级。', ['shi']],
    夹: [2, '夹', '一左一右贴着命宫，比自己坐进来更得力。', ['jia']],
    拱: [3, '拱', '从三合两头一齐照过来，这一级最高。', ['zhi']],
    半夹: [0, '夹不成', '只有一边，再把另一颗放到命宫的那一旁。', ['jia']],
    半拱: [0, '拱不成', '三合只到了一头，把另一颗放到对过那一头。', ['zhi']],
    对: [0, '在对面', '对面照着，另是一法。这一句只比守、夹、拱。', ['zhi']],
    '': [0, '够不着', '两颗都不在命宫，也不在两旁和三合。', ['zhi']]
  };
  var SHA = {
    守: [1, '煞坐实', '实的该是恩星。煞坐进来，就是实了煞。', ['sha1']],
    夹: [1, '煞夹命', '两旁都是煞。书里又加一层：命再落空亡，行限到这里要防险。', ['sha2']],
    拱: [1, '煞拱', '书里说的是福与官，命宫照此看。好星拱得越有力，煞就越拱不得。', ['sha3'], 1],
    半夹: [0, '夹不成', '只有一边有煞，夹不住。', ['sha2']],
    半拱: [0, '拱不成', '三合只到了一头，拱不成。', ['sha3']],
    对: [0, '在对面', '对面的煞另看冲，这里只看守、夹、拱。', ['sha1']],
    '': [0, '够不着', '煞离开了命宫、两旁和三合。', ['sha1']]
  };
  function sui(z, at) {
    var h = X.sanhe(z), d = X.duigong(z), q = X.step(z, 1), r = { 填实: [], 吊起: [], 冲起: [], 并迎: [] };
    Object.keys(at).forEach(function (k) {
      if (k === '太岁') return;
      var w = at[k] === z ? '填实' : h.indexOf(at[k]) >= 0 ? '吊起' : at[k] === d ? '冲起' : at[k] === q ? '并迎' : '';
      if (w) r[w].push(k);
    });
    return r;
  }

  function init(el, api) {
    var tab = 0;
    el.innerHTML = '<div class="t-tabs"></div><p class="gt-wen"></p><div class="p"></div><div class="yz-ji"></div><div class="gt-jie" aria-live="polite"></div>';
    var $ = function (q) { return el.querySelector(q); }, ji = $('.yz-ji');
    var P = api.pan($('.p'), { stars: TAB[0].s, ming: M, drag: true, hint: '月', look: { 福: { t: '福', wx: '', star: true } }, onChange: draw });
    P.g.innerHTML = '<g class="yz-deng"><circle class="guang" cy="-4" r="40"/><path class="yan" d="M0 -32C7 -20 10 -14 10 -7A10 10 0 0 1 -10 -7C-10 -14 -7 -20 0 -32Z"/><path class="zhan" d="M-20 8H20C18 19 10 23 0 23S-18 19 -20 8ZM0 8V3M-9 30H9M0 23V30"/></g>';
    var deng = P.g.firstChild;

    function draw() {
      var s = P.get().at, T = TAB[tab], R, L = [], mk = {}, lv = 0, tong = '<span class="gt-tong">通用</span>', cls = '', two = Object.keys(T.s);
      P.star(); P.center('');
      if (tab < 2) {
        var w = shi(s[two[0]], s[two[1]]);
        R = (tab ? SHA : JI)[w]; lv = R[0]; cls = lv ? (tab ? 'bad' : 'good') : 'dim';
        if (w === '夹' || w === '拱') L = two.map(function (k) { return { a: k, b: M, kind: w === '夹' ? 'jia' : 'gong', bad: !!tab }; });
        mk[M] = lv ? (tab ? 'bad' : 'good' + lv) : 'on';
        P.slots(w === '夹' || w === '拱' ? [] : ['巳', '未', '寅', '戌', '午'].filter(function (z) { return s[two[0]] !== z && s[two[1]] !== z; }));
        ji.innerHTML = ['守', '夹', '拱'].map(function (k) { return '<button type="button" data-s="' + k + '" aria-pressed="' + (k === w) + '" class="' + (k === w ? cls : '') + '">' + (k === '守' ? '实守' : k) + '</button>'; }).join(tab ? '' : '<i>不如</i>');
      } else {
        ji.innerHTML = ''; P.slots([]);
        if (tab === 2) {
          var z = s.空亡, xing = z === s.福, ff = X.fang(M).concat(M, X.jia(M)).indexOf(s.福) >= 0, ok = ff && !xing;
          lv = ok ? 2 : 0;
          if (ff && s.福 !== M) L = [{ a: '福', b: M, kind: 'gong', off: xing }];
          if (xing) P.star('福', { cls: 'is-shang' });
          mk[M] = ok ? 'good' : 'on'; if (xing) mk[z] = 'bad';
          R = xing ? [0, '空了星', '福星自己落空，照过来的力就断了。', ['kong', 'fu']] : !ff ? [0, '福照不到命', '先把福星拖回命宫，或它的三合、对面、两旁。', ['kong']] :
            z === M ? [0, '只空了位', '命宫落空亡，福星还在，照样照过来，灯不灭。', ['kong']] : [0, '福照着命', '空亡在别处，不相干。', ['kong']];
          cls = xing ? 'bad' : ok ? 'good' : 'dim';
        } else {
          var t = s.太岁, r = sui(t, s), n = [], a = [];
          Object.keys(r).forEach(function (k) { n = n.concat(r[k]); if (r[k].length) a.push(r[k].join('、') + k); });
          Object.keys(s).forEach(function (k) { if (k !== '太岁' && n.indexOf(k) < 0) P.star(k, { cls: 'is-dim' }); });
          X.sanhe(t).forEach(function (q) { mk[q] = 'on'; L.push({ a: '太岁', b: q, kind: 'diao', good: 1 }); });
          mk[X.duigong(t)] = 'on'; mk[X.step(t, 1)] = 'on'; mk[t] = 'at';
          L.push({ a: '太岁', b: X.duigong(t), kind: 'chong' });
          R = [0, n.length ? '叫醒 ' + n.length + ' 颗' : '没有星应', (a.length ? a.join('，') + '。' : '') + '三合吊起，对宫冲起，同宫填实，前一位并迎。其余的今年不动。',
            [r.吊起.length ? 'diao' : 'chong'].concat(r.并迎.length && !r.吊起.length ? 'ying' : [])];
        }
      }
      deng.setAttribute('class', 'yz-deng l' + lv + (tab === 1 && lv ? ' is-sha' : '') + (tab === 3 ? ' is-no' : ''));
      P.mark(mk).lines(L);
      $('.gt-jie').innerHTML = '<b class="' + cls + '">' + R[1] + '</b><p>' + R[2] + (R[4] ? tong : '') + '</p>';
      api.light(R[3]);
    }
    function open(i, at) {
      tab = i;
      $('.t-tabs').innerHTML = api.tabs(TAB.map(function (t) { return t.t; }), i, 'data-t');
      $('.gt-wen').textContent = TAB[i].w;
      P.hint().set({ stars: Object.assign({}, TAB[i].s, at), drag: i === 2 ? ['空亡', '福'] : i === 3 ? ['太岁'] : true });
      draw();
    }
    function pair(i, k) { var a = Object.keys(TAB[i].s), o = {}; o[a[0]] = SUO[k][0]; o[a[1]] = SUO[k][1]; return o; }
    el.addEventListener('click', function (ev) {
      var t = ev.target.closest('[data-t],[data-s]');
      if (!t) return;
      var q = t.dataset.t !== undefined ? '[data-t="' + t.dataset.t + '"]' : '[data-s="' + t.dataset.s + '"]';
      if (t.dataset.t !== undefined) { open(+t.dataset.t); P.hint(['月', '地煞', '空亡', '太岁'][tab]); } else { P.hint().set({ at: pair(tab, t.dataset.s) }); draw(); }
      $(q).focus({ preventScroll: true });
    });
    open(0); P.hint('月');
    return { go: function (v) { open(v[0], v[0] < 2 ? pair(v[0], v[1]) : v[0] === 2 ? { 空亡: v[1] } : { 太岁: v[1] }); } };
  }

  function test(ok, text) {
    ['守', '夹', '拱'].forEach(function (k) { ok(shi(SUO[k][0], SUO[k][1]) === k && shi(SUO[k][1], SUO[k][0]) === k, k + ' 势不合'); });
    ok(JI.守[0] < JI.夹[0] && JI.夹[0] < JI.拱[0], '守夹拱次序');
    G.ZHI.split('').forEach(function (a) { G.ZHI.split('').forEach(function (b) { ok(JI[shi(a, b)] && SHA[shi(a, b)], a + b + ' 无断'); }); });
    var r = sui('申', TAB[3].s);
    ok(r.吊起.join('') === '木金' && r.冲起.join('') === '水' && r.填实.join('') === '火' && r.并迎.join('') === '土', '太岁在申');
    /* 部件纯函数 */
    ok(X.sanhe('申').sort().join('') === '子辰' && X.duigong('子') === '午' && X.jia('子').join('') === '亥丑', '三合对夹');
    ok(X.renGong('寅', '财帛') === '丑' && X.renAt('寅', '巳') === '官禄' && X.renAt('子', '午') === '妻妾', '人事宫');
    ok(X.en('火') === '木' && X.nan('火') === '水' && X.yong('火') === '土' && X.chou('火') === '金', '恩难用仇');
    ok(X.wuxing('气') === '木' && X.wuxing('孛') === '水' && X.wuxing('罗') === '火' && X.wuxing('计') === '土' && X.lei('孛', '日') === '难', '四余五行');
    ok(X.zhou('午', '卯') === '昼' && X.zhou('子', '卯') === '夜' && X.shi('午', '卯') === '午', '昼夜');
    G.ZHI.split('').forEach(function (z) { ok(X.stops(z).length >= 2, z + ' 宿'); });
    var xs = {}; G.ZHI.split('').forEach(function (z) { X.stops(z).forEach(function (x) { xs[x] = X.xiuZhu(x); }); });
    ok(Object.keys(xs).length === 28 && Object.keys(xs).every(function (k) { return xs[k]; }), '二十八宿');
    Object.keys(ju).forEach(function (k) { var g = ju[k].go; ok(TAB[g[0]] && (g[0] < 2 ? SUO[g[1]] : G.ZHI.indexOf(g[1]) >= 0), k + ' 去处'); });
  }
  G.def('057', { zhi: '好星坐命宫，不如两旁夹，更不如三合拱。', ju: ju, init: init, test: test });
})();
