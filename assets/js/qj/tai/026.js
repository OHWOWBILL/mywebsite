/* 026 主星守宫歌 · 一座桥，两户人家
   左是命宫，右是另一宫。命主走过去，心力就落在那一宫；那宫的主走过来，它管的事就上门；两头对走，书里叫互垣。
   s = { tab, g, a }：tab 0 只命主走、1 只宫主来、2 两人都走；g 是哪一宫；a 已过桥没有（tab 2 用 0–3 的二进制：1 命主已去，2 宫主已来） */
(function () {
  'use strict';
  var G = window.GJT;
  var ju = {
    tianq: { at: '026-004', q: '身命主宫坐田宅，千仓万箱无破克。', go: [0, '田宅'] },
    tianl: { at: '026-005', q: '田宅之主入命来，管取珍珠多蓄积。', go: [1, '田宅'] },
    nanq:  { at: '026-006', q: '身命主宫守子孙，母乃附子岂无恩。', go: [0, '男女'] },
    nanl:  { at: '026-007', q: '子主若还回顾母，官高禄厚世推尊。', go: [1, '男女'] },
    nuq:   { at: '026-008', q: '身命主，入奴仆，纵是吉星也劳碌。', go: [0, '奴仆'] },
    nuq2:  { at: '026-009', q: '身心放下作闲人，犹忌小人生反覆。', go: [0, '奴仆'] },
    qiq:   { at: '026-010', q: '身命主，入妻宫，妻财昌盛貌雍容。', go: [0, '妻妾'] },
    qil:   { at: '026-011', q: '妻主若还来入命，定招外舍横财通。', go: [1, '妻妾'] },
    shaq:  { at: '026-012', q: '身命主，入八煞，财禄少年当早发。', go: [0, '疾厄'] },
    shal:  { at: '026-013', q: '若还煞星来入命，疾厄缠身难解脱。', go: [1, '疾厄'] },
    yiq:   { at: '026-014', q: '身命主，入迁移，过房出祖定无疑。', go: [0, '迁移'] },
    yiq2:  { at: '026-015', q: '若不赘居并入舍，也须偏产庶生儿。', go: [0, '迁移'] },
    cai:   { at: '026-018', q: '财帛主，田宅主，身命二星喜相遇。', go: [1, '财帛'] },
    cai2:  { at: '026-019', q: '若无暗曜与刑囚，可与石崇斗豪富。', go: [1, '财帛'] },
    xian:  { at: '026-022', q: '闲极主，入命宫，纵为吉曜总成空。', go: [1, '兄弟'] },
    xian2: { at: '026-023', q: '白日只宜闲袖手，不知衣禄自何从。', go: [1, '兄弟'] },
    guanl: { at: '026-025', q: '官禄主，入命宫，纵为忌曜不成空。', go: [1, '官禄'] },
    guanh: { at: '026-026', q: '命主若还入官禄，互垣终是拜三公。', go: [2, '官禄'] },
    ful:   { at: '026-028', q: '福德主，入命来，断主福寿永无灾。', go: [1, '福德'] },
    fuh:   { at: '026-029', q: '命主若还居福德，互垣终是拜三台。', go: [2, '福德'] },
    hu:    { at: '026-030', q: '官禄福德二主，互类入命，非贵即富。', go: [2, '官禄'] },
    mao:   { at: '026-032', q: '相貌主，入命乡，命居相貌貌堂堂。', go: [1, '相貌'] },
    mao2:  { at: '026-033', q: '若是煞尾来会此，破相多灾貌不扬。', go: [1, '相貌'] }
  };
  /* 每条：吉凶（j x c）、结论、理、引句 */
  var QU = {
    田宅: ['j', '心在家业', '命主坐进田宅，仓满箱满，家业守得住。', ['tianq']],
    男女: ['j', '心在儿女', '好比母亲依着儿子，彼此有恩。', ['nanq']],
    妻妾: ['j', '妻财得力', '命主去了妻宫，妻与财都旺。', ['qiq']],
    官禄: ['j', '心在功名', '书里把这一句接在官禄主入命之后，两头都走才算全。', ['guanh']],
    福德: ['j', '心在享福', '书里把这一句接在福德主入命之后，两头都走才算全。', ['fuh']],
    相貌: ['j', '相貌堂堂', '命主居相貌宫，仪表好。', ['mao']],
    迁移: ['c', '离家出祖', '命主到了迁移，人就不守原来的家：过房、入赘，或是偏房所生。', ['yiq', 'yiq2']],
    奴仆: ['x', '一生替人忙', '就算命主是吉星，进了奴仆宫也劳碌，还要防小人。', ['nuq', 'nuq2']],
    疾厄: ['j', '反而早发', '进的是恶弱之宫，书里却说少年早发。换成煞来入命，就反过来。', ['shaq']]
  };
  var LAI = {
    田宅: ['j', '家财上门', '田宅主来命宫，积蓄跟着来。', ['tianl']],
    男女: ['j', '儿女回顾', '子主回头顾母，书里说官高禄厚。', ['nanl']],
    妻妾: ['j', '外财上门', '妻主来命宫，带来妻家或外面的财。', ['qil']],
    财帛: ['j', '财来相就', '财帛主、田宅主都喜欢与身命主相遇，只怕夹着暗曜、刑囚。', ['cai', 'cai2']],
    官禄: ['j', '功名上门', '官禄主就算是忌曜，来了也不落空。', ['guanl']],
    福德: ['j', '福寿上门', '福德主来命宫，福寿无灾。', ['ful']],
    相貌: ['j', '相貌堂堂', '相貌主来命宫，仪表好。再会着煞与计就破相。', ['mao', 'mao2']],
    兄弟: ['x', '到手成空', '兄弟宫主又叫闲极主。它来了，就算是吉曜，事情也落空。', ['xian', 'xian2']],
    疾厄: ['x', '病痛上门', '疾厄宫主带着煞来，缠住就难脱身。', ['shal']]
  };
  var HU = {
    官禄: ['j', '互垣，拜三公', '官禄主来就我，我也去就官禄。单走一头是好，两头对走最贵。', ['guanh', 'hu']],
    福德: ['j', '互垣，拜三台', '福德主来就我，我也去就福德。两头对走，非贵即富。', ['fuh', 'hu']],
    田宅: ['j', '来去都好', '书里两头分开说，一头是仓满，一头是财来。', ['tianq', 'tianl']],
    男女: ['j', '母子相顾', '书里两头分开说，母依子，子又顾母。', ['nanq', 'nanl']],
    妻妾: ['j', '来去都好', '书里两头分开说，都落在财上。', ['qiq', 'qil']],
    疾厄: ['c', '一好一坏', '我去它那里能早发，它来我这里就缠身。谁走过桥，结果正相反。', ['shaq', 'shal']]
  };
  var HUA = {   // 右边那户门里的东西，原点在中
    田宅: 'M-15 13H15V-11H-15ZM-5 -11V13M5 -11V13M-15 1H15',
    男女: 'M0 -15A5 5 0 1 0 .1 -15M-9 13C-9 0 9 0 9 13ZM-5 -14L-9 -18M5 -14L9 -18',
    奴仆: 'M8 -16L-2 2M-7 0L4 5M-7 0L-14 13L2 15L4 5M-8 13L-3 4M-3 14L0 5',
    妻妾: 'M-6 -7A8.5 8.5 0 1 0 -5.9 -7M6 -7A8.5 8.5 0 1 0 6.1 -7',
    疾厄: 'M-12 0H12C12 9 6 13 0 13C-6 13 -12 9 -12 0ZM4 0L12 -14M-6 -5C-9 -9 -3 -10 -6 -15M0 -5C-3 -9 3 -10 0 -15',
    迁移: 'M-16 4H16L10 13H-10ZM0 4V-15L11 -2H0',
    官禄: 'M-9 4V-3C-9 -14 9 -14 9 -3V4M-9 4H9V9H-9ZM-9 6L-19 3M9 6L19 3',
    福德: 'M-11 -3H11C11 6 7 9 0 9C-7 9 -11 6 -11 -3ZM-7 8L-9 14M7 8L9 14M0 -3V-9C-5 -12 4 -14 0 -18',
    相貌: 'M0 -15A10.5 10.5 0 1 0 .1 -15M0 6V15M-6 15H6',
    财帛: 'M-14 -3H14V12H-14ZM-14 -3C-14 -13 14 -13 14 -3M-3 -3V3H3V-3',
    兄弟: 'M-16 2Q-11 -8 -6 0Q-1 -8 4 2M0 11Q5 1 9 9Q13 1 17 11M-10 -10Q-6 -17 -3 -11Q1 -17 5 -10'
  };
  var TAB = [
    { t: '命主去哪一宫', b: QU, w: '把命主拖过桥，看心力落在哪里。下面可以换一户。', wei: ['命主还在家', '把它拖过桥，看那一户怎么变。'] },
    { t: '谁来命宫', b: LAI, w: '把对岸的宫主拖过桥来，看带来的是福是祸。', wei: ['它还没来', '把对岸的宫主拖过桥来。'] },
    { t: '两头对走', b: HU, w: '两个人都拖过桥，看对走比单走强多少。', wei: ['两人都在家', '先拖一个，再拖另一个。'] }
  ];
  var DI = 140, X0 = 66, X1 = 294;
  /* 人走的路：两头平地，中间拱桥 */
  function y(x) { return x < 124 || x > 236 ? DI : DI - 26 * Math.sin((x - 124) / 112 * Math.PI); }
  function ren() { return '<circle class="hit" cy="-22" r="30"/><circle class="tou" cy="-40" r="8"/><path class="shen" d="M-9 -30H9L15 0H-15Z"/><text y="-14"></text>'; }
  function jia(x, c) { return '<g class="zs-jia ' + c + '" transform="translate(' + x + ' ' + DI + ')"><path class="qiang" d="M-46 0V-64H46V0Z"/><path class="yan" d="M-60 -62C-44 -68 -34 -78 -28 -88H28C34 -78 44 -68 60 -62"/><text class="ming" y="-105"></text><g class="hua" transform="translate(0 -44)"><path d=""/></g></g>'; }

  function init(el, api) {
    var tab = 0, g = '田宅', qu = false, lai = false, dong = false;
    el.innerHTML = '<div class="zs-tabs"></div><p class="gt-wen"></p><div class="gt-stage"><svg viewBox="0 18 360 246" role="group" aria-label="命宫与另一宫隔一座桥"></svg></div><div class="gt-jie" aria-live="polite"></div>';
    var $ = function (q) { return el.querySelector(q); }, svg = $('svg');
    svg.innerHTML = jia(X0, 'zuo') + jia(X1, 'you') + '<path class="di" d="M0 140H124M236 140H360"/><path class="qiao" d="M124 140Q180 88 236 140M140 140Q180 103 220 140M152 118V127M180 108V121M208 118V127"/><path class="shui" d="M130 150q8 -4 16 0t16 0t16 0t16 0t16 0t16 0M146 158q8 -4 16 0t16 0t16 0t16 0"/>' +
      '<g class="zs-hu"></g><g class="zs-ren ming" data-r="0" role="button" tabindex="0" aria-label="命主"><g class="dou">' + ren() + '</g></g><g class="zs-ren gong" data-r="1" role="button" tabindex="0" aria-label="宫主"><g class="dou">' + ren() + '</g></g>';
    var rens = [].slice.call(svg.querySelectorAll('.zs-ren')), hu = $('.zs-hu'), tuo = -1;
    function put(i, x) { rens[i].style.transform = 'translate(' + x + 'px,' + y(x) + 'px)'; }
    function jieguo() {
      var t = TAB[tab], n = (qu ? 1 : 0) + (lai ? 1 : 0);
      if (!n) return ['', t.wei[0], t.wei[1], []];
      if (n === 2) return HU[g];
      return (qu ? QU : LAI)[g];
    }
    function draw() {
      var t = TAB[tab], ks = Object.keys(t.b), r = jieguo();
      $('.zs-tabs').innerHTML = api.tabs(TAB.map(function (x) { return x.t; }), tab, 'data-t');
      $('.gt-wen').textContent = t.w;
      $('.zuo .ming').textContent = '命宫'; $('.you .ming').textContent = g + '宫';
      $('.you .hua path').setAttribute('d', HUA[g]);
      /* 哪一户起变化：命主去则右，宫主来则左 */
      var q = qu ? QU[g][0] : '', l = lai ? LAI[g][0] : '';
      $('.zuo').setAttribute('class', 'zs-jia zuo v-' + l); $('.you').setAttribute('class', 'zs-jia you v-' + q);
      svg.classList.toggle('is-hu', qu && lai); svg.classList.toggle('is-ji', tab === 2 && qu && !lai);
      rens.forEach(function (e, i) {
        e.style.display = i ? tab === 0 ? 'none' : '' : tab === 1 ? 'none' : '';
        e.querySelector('text').textContent = i ? g[0] : '命';
        e.classList.toggle('is-hint', !dong && i === (tab === 1 ? 1 : 0)); e.classList.toggle('is-tuo', tuo === i);
        if (tuo !== i) put(i, i ? lai ? X0 + (tab === 2 && !qu ? 24 : 0) : X1 + (tab ? 18 : 0) : qu ? X1 + (tab === 2 && !lai ? -24 : 18) : X0);
      });
      /* 两人同在一户时各让半步 */
      if (tab === 2 && tuo < 0 && qu !== lai) { if (qu) put(1, X1 + 22); else put(0, X0 - 24); }
      var n = ks.length, h = Math.ceil(n / 2) > 4 || n > 6 ? 5 : 3;
      hu.innerHTML = ks.map(function (k, i) {
        var row = Math.floor(i / h), c = Math.min(h, n - row * h), x = 180 + (i % h - (c - 1) / 2) * 68, yy = 198 + row * 42;
        return '<g class="zs-xuan' + (k === g ? ' is-on' : '') + '" data-g="' + k + '" role="button" tabindex="0"><rect class="hit" x="' + (x - 34) + '" y="' + (yy - 21) + '" width="68" height="42"/><text x="' + x + '" y="' + yy + '">' + k + '</text><path d="M' + (x - 16) + ' ' + (yy + 14) + 'h32"/></g>';
      }).join('');
      var ban = tab === 2 && qu !== lai;
      $('.gt-jie').innerHTML = '<b class="' + ({ j: 'good', x: 'bad' }[r[0]] || 'dim') + '">' + r[1] + '</b><p>' + r[2] + (ban ? '再把另一个也拖过桥。' : '') + '</p>';
      api.light(r[3]);
    }
    rens.forEach(function (e, i) {
      var x0, p0, far, x;
      api.drag(e, {
        start: function (p) { dong = true; tuo = i; p0 = p; far = 0; x0 = x = (i ? !lai : qu) ? X1 : X0; e.classList.add('is-tuo'); e.classList.remove('is-hint'); },
        move: function (p) {
          far = Math.max(far, Math.abs(p.x - p0.x)); if (far < 4) return;
          x = Math.max(X0, Math.min(X1, x0 + p.x - p0.x)); put(i, x);
          var guo = i ? x < 180 : x > 180; if (guo !== (i ? lai : qu)) { if (i) lai = guo; else qu = guo; draw(); }
        },
        end: function () { tuo = -1; if (far < 4) zou(i); else draw(); }
      });
    });
    function zou(i) { if (i) lai = !lai; else qu = !qu; draw(); }
    function dian(t) {
      if (t.dataset.g) { g = t.dataset.g; dong = true; draw(); return '[data-g="' + g + '"]'; }
      dong = true; zou(+t.dataset.r); return '[data-r="' + t.dataset.r + '"]';
    }
    el.addEventListener('click', function (ev) {
      var t = ev.target.closest('[data-t],[data-g]');
      if (!t) return;
      if (t.dataset.t) { tab = +t.dataset.t; qu = lai = false; dong = false; if (tab === 2) g = '官禄'; else if (!TAB[tab].b[g]) g = '田宅'; draw(); $('[data-t="' + tab + '"]').focus({ preventScroll: true }); } else dian(t);
    });
    el.addEventListener('keydown', function (ev) {
      var t = (ev.key === 'Enter' || ev.key === ' ') && ev.target.closest('svg [role=button]');
      if (t) { ev.preventDefault(); $(dian(t)).focus({ preventScroll: true }); }
    });
    draw();
    return { go: function (v) { tab = v[0]; g = v[1]; qu = tab !== 1; lai = tab !== 0; dong = true; draw(); } };
  }

  function test(ok, text) {
    var yong = {};
    TAB.forEach(function (t, i) {
      Object.keys(t.b).forEach(function (g) {
        var r = t.b[g];
        ok(HUA[g] && 'jxc'.indexOf(r[0]) >= 0 && r[3].length && r[3].length < 3, t.t + g + ' 缺项');
        r[3].forEach(function (k) { ok(ju[k], k + ' 无句'); yong[k] = 1; });
        if (i === 2) ok(QU[g] && LAI[g], g + ' 两头都要有');
      });
    });
    ok(QU.疾厄[0] === 'j' && LAI.疾厄[0] === 'x' && HU.疾厄[0] === 'c', '疾厄去好来坏');
    ok(/互垣/.test(text['026-026']) && /互垣/.test(text['026-029']), '互垣只见官禄福德');
    Object.keys(ju).forEach(function (k) { var g = ju[k].go, r = TAB[g[0]].b[g[1]]; ok(yong[k] && r && r[3].indexOf(k) >= 0, k + ' 去了不亮'); });
  }
  G.def('026', { zhi: '命主落在哪一宫，人一生的心力就用在哪里。', ju: ju, init: init, test: test });
})();
