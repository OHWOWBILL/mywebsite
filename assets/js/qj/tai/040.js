// kit: pan
/* 040 玉衡经 · 日月先看站得对不对，别的星先看得不得时，禄马先看有没有被冲空；末了十二宫配人身。
   s = [tab, a, b]：0 a 昼|夜，b 日或月所在宫；1 a 木宫，b 月令；2 a 煞宫，b 空亡宫；3 a 凶星宫 */
(function () {
  'use strict';
  var G = window.GJT, Z = G.ZHI;
  var ju = {
    zhou: { at: '040-001', q: '昼生从日，喜居六阳之宫', go: [0, '昼', '巳'] },
    ye:   { at: '040-001', q: '夜生从月，利见六阴之地', go: [0, '夜', '酉'] },
    bei:  { at: '040-003', q: '背太阳于父有憾，背太阴于母有亏', go: [0, '昼', '戌'] },
    chen: { at: '040-001', q: '酉乃西沉', go: [0, '昼', '酉'] },
    shi:  { at: '040-004', q: '得时不须论陷弱，失时何必论高强', go: [1, '寅', '酉'] },
    shi2: { at: '040-018', q: '木居狮子，居官不能享官', go: [1, '午', '酉'] },
    ling: { at: '040-018', q: '木星得令，早岁科名', go: [1, '午', '寅'] },
    zuo:  { at: '040-056', q: '坐禄向马，乃利名显达之人', go: [2, '辰', '子'] },
    chong: { at: '040-034', q: '甲禄在寅，申宫有煞星冲，则为破禄', go: [2, '申', '子'] },
    kong: { at: '040-061', q: '禄怕冲马忌空', go: [2, '辰', '申'] },
    巳: { at: '040-086', q: '阴阳守巽，至老耳目聪明', go: [3, '巳'] },
    申: { at: '040-086', q: '火孛临坤，未免腰背屈曲', go: [3, '申'] },
    午: { at: '040-087', q: '罗居午位，眼必无光', go: [3, '午'] },
    寅: { at: '040-087', q: '水入寅宫，喉风壅塞', go: [3, '寅'] },
    辰: { at: '040-089', q: '脸面萎黄，土计而居辰位', go: [3, '辰'] },
    酉: { at: '040-091', q: '孛罗到酉，心气往来', go: [3, '酉'] },
    子: { at: '040-092', q: '孛罗居于亥子，臂犯疮疽', go: [3, '子'] }
  };
  var TAB = [
    { t: '日月', w: '白天生，先看太阳。把它拖到亮的半边。', s: ['昼', '申'] },
    { t: '得时', w: '木陷在午宫。把月令拖到寅卯，看木翻不翻得过来。', s: ['午', '酉'] },
    { t: '禄马', w: '命坐禄、对着马。把煞拖到申，再换空亡试一次。', s: ['辰', '子'] },
    { t: '宫配人身', w: '拖着凶星走一圈，看它落到哪一宫，伤在身上哪一处。', s: ['午', ''] }
  ];
  var YANG = '子丑寅卯辰巳';
  /* 宫 → 身上哪一处、哪颗星、怎么说 */
  var SHEN = {
    巳: ['耳目', '书里这一宫只说好的：日月守在这里，老来耳聪目明。', 'ermu', 1],
    午: ['眼', '罗睺到午，眼上不利。', 'yan'],
    申: ['腰背', '火与孛到申，又没有制它的星，病在腰背。', 'yao'],
    寅: ['喉', '水到寅，病在喉。', 'hou'],
    辰: ['面色', '土与计到辰，脸色发黄。', 'mian'],
    酉: ['心气', '孛与罗到酉，病在心气。', 'xin'],
    亥: ['手臂', '孛罗到亥子两宫，病在手臂。', 'bi'],
    子: ['手臂', '孛罗到亥子两宫，病在手臂。', 'bi']
  };
  var REN = '<g class="yh-ren" transform="translate(0 -4)">' +
    '<path class="mian" d="M0 -74C-17 -74 -21 -60 -20 -49C-19 -35 -10 -25 0 -25C10 -25 19 -35 20 -49C21 -60 17 -74 0 -74Z"/>' +
    '<path class="ge" d="M-17 -66C-10 -74 10 -74 17 -66M-5 -73C-7 -83 7 -83 5 -73"/>' +
    '<path class="ermu" d="M-20 -52C-27 -56 -27 -41 -19 -43M20 -52C27 -56 27 -41 19 -43"/>' +
    '<path class="yan ermu" d="M-13 -50Q-8 -55 -3 -50Q-8 -47 -13 -50ZM3 -50Q8 -55 13 -50Q8 -47 3 -50Z"/>' +
    '<path class="ge" d="M0 -46V-39M-4 -33H4"/>' +
    '<path class="hou" d="M-7 -27V-13M7 -27V-13"/>' +
    '<path class="ge" d="M-7 -13C-18 -8 -32 -8 -36 3M7 -13C18 -8 32 -8 36 3M-22 16V66M22 16V66"/>' +
    '<path class="bi" d="M-36 3C-42 22 -44 38 -42 58M36 3C42 22 44 38 42 58M-42 58l-4 9M42 58l4 9"/>' +
    '<path class="xin" d="M6 24C-4 17 -3 7 6 11C15 7 16 17 6 24Z"/>' +
    '<path class="yao" d="M-22 42C-10 49 10 49 22 42M-22 50C-10 57 10 57 22 50"/></g>';

  /* 推断。返回 [结, 理, 句, 好坏] */
  function duan(s) {
    var a = s[1], b = s[2];
    if (s[0] === 0) {
      var ri = a === '昼', ok = (YANG.indexOf(b) >= 0) === ri;
      return ok ? [ri ? '太阳得位' : '月亮得位', ri ? '从子到巳是六阳宫，太阳喜欢站在这半边。' : '从午到亥是六阴宫，月亮喜欢站在这半边。', [ri ? 'zhou' : 'ye'], 'good'] :
        [ri ? '太阳失位' : '月亮失位', ri ? (b === '酉' ? '酉是日头落下去的地方，最怕。' : '太阳站到六阴宫去了。') + '太阳背了，应在父亲身上。' : '月亮站到六阳宫去了。月亮背了，应在母亲身上。', b === '酉' ? ['chen', 'bei'] : ['bei'], 'bad'];
    }
    if (s[0] === 1) {
      var de = b === '寅' || b === '卯', xian = a === '午', qiang = G.GONG[a] === '木';
      return de ? ['得时，木站得住', xian ? '午宫是火地，木本来受焚。到了春天得令，同一处反成早年得名。' : '春天是木当令，落在哪一宫都先占了便宜。', xian ? ['ling'] : ['shi'], 'good'] :
        ['失时，木使不上', qiang ? a + '宫是木自己的宫，位置够高。不在春天，位置也救不了它。' : xian ? '不在春天，又陷在火地，有官也享不到。' : '不在春天，木就失了时，换宫帮不上大忙。', xian ? ['shi2'] : ['shi'], 'bad'];
    }
    if (s[0] === 2) {
      var c = a === '申', k = b === '申', g = b === '寅';
      return c ? ['禄被冲破', '寅申正相对。煞在申，一头撞上寅里的禄' + (k ? '，马又落空，两样都坏' : '') + '，衣食就艰难。', k ? ['chong', 'kong'] : ['chong'], 'bad'] :
        k ? ['马落空亡', '禄还好好的，马脚下是空的，跑不起来。', ['kong'], 'bad'] :
        g ? ['书里没写这一格', '空亡落在禄上，这一段只说禄怕冲、马怕空。', ['kong'], ''] :
        ['坐禄向马', '命里坐着禄，抬头对着马。煞与空亡都没碰到它们，主显达。', ['zuo'], 'good'];
    }
    var t = SHEN[a];
    return t ? [a + '，' + t[0], t[1] + '<span class="gt-tong">古说，只看宫怎样配身</span>', [a === '亥' ? '子' : a], t[3] ? 'good' : 'bad'] : [a + '，书里没写', '这一篇没说这一宫配身上哪一处。', [], ''];
  }

  function init(el, api) {
    var s = [0, '昼', '申'], built = -1, P, last;
    el.innerHTML = '<div class="t"></div><p class="gt-wen"></p><div class="h"></div><div class="yh-zy"></div><div class="gt-jie" aria-live="polite"></div>';
    var $ = function (q) { return el.querySelector(q); };
    function xing() { return s[1] === '昼' ? '日' : '月'; }
    function build() {
      built = s[0];
      $('.t').innerHTML = api.tabs(TAB.map(function (t) { return t.t; }), s[0], 'data-j');
      $('.h').innerHTML = '<div class="p"></div>';
      var o = [
        { stars: {}, drag: '日月', hint: xing() },
        { stars: { 木: s[1], 月令: s[2] }, drag: ['木', '月令'], hint: '月令', lord: true },
        { stars: { 禄: '寅', 马: '申', 煞: s[1], 空亡: s[2] }, ming: '寅', drag: ['煞', '空亡'], hint: '煞', look: { 煞: { wx: '火' } } },
        { stars: { 凶星: s[1] }, drag: ['凶星'], hint: '凶星', look: { 凶星: { wx: '火' } } }
      ][s[0]];
      if (!s[0]) o.stars[xing()] = s[2];
      o.onChange = function (v) {
        if (s[0] === 0) s[2] = v.at[xing()]; else if (s[0] === 1) { s[1] = v.at.木; s[2] = v.at.月令; } else if (s[0] === 2) { s[1] = v.at.煞; s[2] = v.at.空亡; } else s[1] = v.at.凶星;
        draw();
      };
      P = api.pan($('.p'), o);
      if (s[0] === 3) P.g.innerHTML = REN;
      if (s[0] === 0) P.g.innerHTML = '<path class="yh-ping" d="' + line(-.5) + '"/>';
      function line(p) { var a = (90 + p * 30) * Math.PI / 180, x = P.R.gong0 * Math.cos(a), y = P.R.gong0 * Math.sin(a); return 'M' + x.toFixed(1) + ' ' + y.toFixed(1) + 'L' + (-x).toFixed(1) + ' ' + (-y).toFixed(1); }
      $('.yh-zy').innerHTML = s[0] ? '' : ['昼', '夜'].map(function (k) { return '<button type="button" data-zy="' + k + '">' + k + '生</button>'; }).join('');
    }
    function draw() {
      if (built !== s[0]) build();
      var R = duan(s), m = {}, c = R[3];
      $('.gt-wen').textContent = s[0] === 0 && s[1] === '夜' ? '夜里生，改看月亮。把它拖到另外半边。' : TAB[s[0]].w;
      if (s[0] === 0) {
        Z.split('').forEach(function (z) { m[z] = (YANG.indexOf(z) >= 0) === (s[1] === '昼') ? 'on' : 'dim'; });
        m[s[2]] = c; P.mark(m).center([s[1] + '生', { t: s[1] === '昼' ? '看太阳' : '看月亮' }]);
        P.star(xing(), { cls: c === 'bad' ? 'is-shang' : 'is-zhu' });
        [].forEach.call(el.querySelectorAll('[data-zy]'), function (b) { b.setAttribute('aria-pressed', b.dataset.zy === s[1]); });
      } else if (s[0] === 1) {
        m.寅 = m.卯 = 'good1'; m[s[1]] = c === 'good' ? 'good3' : 'bad';
        P.mark(m).center([{ t: c === 'good' ? '得时' : '失时', cls: c }, { t: '月令在' + ji(s[2]) }]);
        P.star('木', { cls: c === 'good' ? 'is-zhu' : 'is-shang' });
      } else if (s[0] === 2) {
        var ch = s[1] === '申', k = s[2] === '申';
        m.寅 = ch ? 'bad' : 'good'; m.申 = ch || k ? 'bad' : 'good';
        P.star('禄', { cls: ch ? 'is-shang' : '' }); P.star('马', { cls: k ? 'is-ying' : '' });
        P.mark(m).lines(ch ? [{ a: '申', b: '寅', kind: 'chong' }] : [{ a: '马', b: '禄', kind: 'chong', good: 1, dim: k }]).center('');
      } else {
        m[s[1]] = c || 'on'; P.mark(m);
        var t = SHEN[s[1]];
        [].forEach.call(P.g.querySelectorAll('.yh-ren path'), function (p) { var on = t && p.classList.contains(t[2]); p.classList.toggle('on', !!on); p.classList.toggle('hao', !!(on && t[3])); });
      }
      $('.gt-jie').innerHTML = '<b class="' + c + '">' + R[0] + '</b><p>' + R[1] + '</p>';
      var key = s[0] + R[2].join(); if (key !== last) { last = key; api.light(R[2]); }
    }
    function ji(z) { return { 寅: '春', 卯: '春', 巳: '夏', 午: '夏', 申: '秋', 酉: '秋', 亥: '冬', 子: '冬' }[z] || '四季月'; }
    el.addEventListener('click', function (ev) {
      var t = ev.target.closest('[data-j]'), z = ev.target.closest('[data-zy]');
      if (t) go([+t.dataset.j].concat(TAB[t.dataset.j].s));
      if (z && z.dataset.zy !== s[1]) go([0, z.dataset.zy, s[2]]);
    });
    function go(v) {
      var same = built === v[0]; s = v.slice();
      if (same) { P.hint(); var st = {}; if (s[0] === 0) { st[xing()] = s[2]; P.set({ stars: st }); } else P.set({ at: s[0] === 1 ? { 木: s[1], 月令: s[2] } : s[0] === 2 ? { 煞: s[1], 空亡: s[2] } : { 凶星: s[1] } }); }
      draw();
    }
    draw();
    return { go: go };
  }

  function test(ok, text) {
    ok(text['040-001'].indexOf(YANG + '，六阳也') >= 0, '六阳');
    Object.keys(ju).forEach(function (k) { var R = duan(ju[k].go); ok(R[2].indexOf(k) >= 0, k + ' 去处 ' + R[0]); });
    Z.split('').forEach(function (a) { ok(duan([0, '昼', a])[3] !== duan([0, '夜', a])[3], a + ' 昼夜相反'); Z.split('').forEach(function (b) { [1, 2, 3].forEach(function (t) { var R = duan([t, a, b]); ok(R[0] && R[1] && R[2].every(function (x) { return ju[x]; }), t + a + b); }); }); });
    ok(duan([1, '寅', '酉'])[3] === 'bad' && duan([1, '午', '寅'])[3] === 'good', '得时重于得位');
  }
  G.def('040', { zhi: '白天生看太阳，夜里生看月亮，站对地方才有力。', ju: ju, init: init, test: test });
})();
