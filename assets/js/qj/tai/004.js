/* 004 四余变曜 · 同一颗星，住月殿一个名号，进宝瓶又是一个
   原文只列秦（未宫，月殿）与齐（子宫，宝瓶）两处。状态 [小题, {星: 处}]，处：'殿' | '瓶' */
(function () {
  'use strict';
  var G = window.GJT, WX = { 日: '火', 月: '水', 气: '木', 孛: '水', 罗: '火', 计: '土', 木: '木', 火: '火', 土: '土', 金: '金', 水: '水' };
  var XING = '木火土金水日月气孛罗计'.split('');
  /* 星：[名号, 主, 好坏, 段, 引文] */
  var BIAO = {
    殿: {
      木: ['玉班', '旺喜', 'good', '009', '木玉班，旺喜'], 火: ['天废', '破灾', 'bad', '010', '火天废，破灾'], 土: ['四镇', '月同吉', '', '011', '土四镇，月同吉'],
      金: ['天仓', '水同吉', 'good', '012', '金天仓，水同吉'], 水: ['天乙', '孛同显', 'good', '005', '水天乙，孛同显'], 日: ['天辉', '宫迁', '', '007', '日天辉，宫迁'],
      月: ['天圭', '乐官', 'good', '008', '月天圭，乐官'], 气: ['天禀', '富足', 'good', '004', '气天禀，富足'], 孛: ['天乙', '荣显', 'good', '003', '孛天乙，荣显'],
      罗: ['天厄', '木同吉', '', '002', '罗天厄，木同吉'], 计: ['天鬼', '天刑', 'bad', '001', '计天鬼，天刑']
    },
    瓶: {
      木: ['地劫', '不得地', 'bad', '021', '木地劫，不得地'], 火: ['天坎', '阻滞', 'bad', '022', '火天坎，阻滞'], 土: ['天元', '朝北乐', 'good', '023', '土天元，朝北乐'],
      金: ['玉辂', '福厚', 'good', '024', '金玉辂，福厚'], 水: ['玉池', '朝北旺', 'good', '018', '水玉池，朝北旺'], 日: ['天宜', '夜吉', '', '019', '日天宜，无戌，夜吉'],
      月: ['天姬', '夜吉', '', '020', '月天姬，夜吉'], 气: ['玉清', '水同吉', 'good', '017', '气玉清，水同吉'], 孛: ['天酷', '愚顽', 'bad', '016', '孛天酷，愚顽'],
      罗: ['天暴', '刚强', '', '015', '罗天暴，刚强'], 计: ['天凶', '性毒', 'bad', '014', '计天凶，性毒']
    }
  };
  var ju = {
    tuji:  { at: '004-001', q: '土计犯月殿', go: [1, { 计: '殿' }] },
    bao:   { at: '004-003', q: '太乙抱蟾，孛金相助', go: [1, { 孛: '殿' }] },
    yixing: { at: '004-006', q: '一星抱月，水孛同秦', go: [1, { 水: '殿' }] },
    zhu:   { at: '004-012', q: '金星助月，金缠鬼宿', go: [1, { 金: '殿' }] },
    shui:  { at: '004-018', q: '水清宝瓶，水土朝北', go: [2, { 水: '瓶' }] },
    da:    { at: '004-021', q: '木打宝瓶，木怕逢金', go: [2, { 木: '瓶', 金: '瓶' }] },
    hao:   { at: '004-023', q: '土好宝瓶，土宜见水', go: [2, { 土: '瓶', 水: '瓶' }] }
  };
  ['殿', '瓶'].forEach(function (c) { XING.forEach(function (x) { var b = BIAO[c][x], g = {}; g[x] = c; ju[c + x] = { at: '004-' + b[3], q: b[4], go: [0, g] }; }); });

  var PEI = {
    '': ['月在自己殿里', '', '未宫是月的本宫。谁来作伴，差得很远。', ['殿月']],
    孛: ['太乙抱蟾', 'good', '孛平时多凶，在这里抱着月，反成太乙，主荣显。', ['bao']],
    水: ['一星抱月', 'good', '水来伴月，和孛一样算好。', ['yixing']],
    金: ['金星助月', 'good', '金也帮得上月，鬼宿正在这一宫。', ['zhu']],
    计: ['犯月殿', 'bad', '计是土的余气，浊土盖住月光。', ['tuji']],
    土: ['两说并存', '', '一句说土计犯月殿，一句说土与月同吉。书里没有调和。', ['tuji', '殿土']]
  };
  /* 瓶里至多两颗 */
  function ping(s) {
    var h = function (a) { return s.indexOf(a) >= 0; };
    if (!s) return ['空瓶', '', '子宫就是宝瓶。土、水、金进去没事，木进去要看清楚。', ['hao']];
    if (h('木')) return h('金') ? ['木更怕了', 'bad', '木已经不得地，再碰上金来克它。', ['da']] : s.length > 1 ? ['瓶还是破', 'bad', '木在，瓶就保不住。它和' + s.replace('木', '') + '同在瓶里，书里没单说。', ['瓶木']] : ['木打宝瓶', 'bad', '木一进来，瓶就碎了。木的名号也成了地劫。', ['瓶木', 'da']];
    if (h('土') && h('水')) return ['水土朝北', 'good', '土喜欢这只瓶，又喜欢见水，两样都齐了。', ['hao', 'shui']];
    if (s === '土') return ['土好宝瓶', 'good', '土在这里得乐。再添一颗水更好。', ['hao']];
    if (s === '水') return ['水清宝瓶', 'good', '瓶里盛清水，正是它的去处。', ['shui']];
    if (s === '金') return ['玉辂', 'good', '金在瓶里，主福厚。', ['瓶金']];
    return ['各安其位', 'good', '两颗分开看都得地，书里没单说它们相会。', s.split('').map(function (x) { return '瓶' + x; })];
  }
  var TAB = [
    { t: '换宫换名', w: '把木从月殿拖进宝瓶，看名号怎么变。再从下面换一颗星试。', xing: XING, qu: ['殿', '瓶'], max: 1, s: { 木: '殿' } },
    { t: '谁来陪月', w: '月守在殿里。从下面挑一颗星，拖进去陪它。', xing: ['孛', '水', '金', '土', '计'], qu: ['殿'], max: 1, s: {} },
    { t: '瓶里能放谁', w: '把星拖进瓶里，最多放两颗。看哪颗会把瓶打碎。', xing: ['土', '水', '金', '木'], qu: ['瓶'], max: 2, s: {} }
  ];
  var DIAN = '<circle class="by-yue" r="50"/><path class="by-wu" d="M-62 -44C-40 -48 -22 -58 0 -74C22 -58 40 -48 62 -44M-50 -47V-38H50V-47M-44 -38V58M44 -38V58M-58 58H58M-66 68H66M0 -74V-82"/>';
  var PING = '<path class="by-ping" d="M-15 -78H15M-11 -78V-56C-11 -46 -50 -34 -50 12C-50 44 -34 66 -24 68H24C34 66 50 44 50 12C50 -34 11 -46 11 -56V-78Z"/><path class="by-sui" d="M-11 -58L2 -44L-8 -32L10 -18M50 6L32 14L38 30L22 40M-48 24L-32 30L-36 46L-20 56"/><g class="by-pian"><path d="M-74 70l10 -9l6 9z"/><path d="M58 70l9 -12l7 12z"/><path d="M62 42l9 -4l-2 10z"/></g>';

  function init(el, api) {
    var tab = 0, S = {}, seen = {}, hint = true, N = {};
    el.innerHTML = '<div class="t"></div><p class="gt-wen"></p><div class="gt-stage"><svg viewBox="0 0 360 318" role="group"></svg></div><div class="gt-jie" aria-live="polite"></div>';
    var $ = function (q) { return el.querySelector(q); }, svg = $('svg');
    function cx(c) { return tab ? 180 : c === '殿' ? 92 : 268; }
    function inn(c) { return XING.filter(function (x) { return S[x] === c; }); }
    function home(x) { var a = TAB[tab].xing, i = a.indexOf(x), er = !tab && i > 4, n = tab ? a.length : er ? 6 : 5; return { x: 180 + ((er ? i - 5 : i) - (n - 1) / 2) * 56, y: tab ? 278 : er ? 297 : 258, k: tab ? 1 : .88 }; }
    function spot(x) {
      var c = S[x]; if (!c) return home(x);
      var a = inn(c), n = a.length + (tab === 1 ? 1 : 0), i = a.indexOf(x);
      return { x: cx(c) + (n > 1 ? (tab === 1 ? 30 : i * 58 - 29) : 0), y: tab ? (c === '殿' ? 128 : 146) : c === '殿' ? 102 : 116, k: tab ? 1.35 : 1.1 };
    }
    function place(x, p) { N[x].style.transform = 'translate(' + p.x + 'px,' + p.y + 'px) scale(' + (p.k || 1) + ')'; }

    function build() {
      var T = TAB[tab];
      $('.t').innerHTML = api.tabs(TAB.map(function (t) { return t.t; }), tab, 'data-t');
      $('.gt-wen').textContent = T.w;
      svg.innerHTML = T.qu.map(function (c) {
        return '<g class="by-qu" data-q="' + c + '"><g transform="translate(' + cx(c) + (tab ? ' 126) scale(1.35)' : ' 102)') + '">' + (c === '殿' ? DIAN : PING) + '</g><text class="by-gong" x="' + (cx(c) + (tab ? 104 : 78)) + '" y="42" style="text-anchor:end">' + (c === '殿' ? '未' : '子') + '</text>' +
          '<text class="by-ming" x="' + cx(c) + '" y="201"></text><text class="by-zhu" x="' + cx(c) + '" y="226"></text></g>';
      }).join('') + (tab === 1 ? '<g class="gt-node wx-水" transform="translate(150 128) scale(1.35)"><circle r="17"/><text>月</text></g>' : '') +
        T.xing.map(function (x) { return '<circle class="by-wei" cx="' + home(x).x + '" cy="' + home(x).y + '" r="2.5"/>'; }).join('') +
        T.xing.map(function (x) { return '<g class="by-x gt-node wx-' + WX[x] + '" data-x="' + x + '" role="button" tabindex="0"><rect class="by-hit" x="-28" y="-22" width="56" height="44"/><g class="by-yao"><circle r="17"/><text>' + x + '</text></g></g>'; }).join('');
      N = {};
      T.xing.forEach(function (x) {
        var g = N[x] = svg.querySelector('[data-x="' + x + '"]'), p0, a, far;
        api.drag(g, {
          start: function (p) { p0 = p; a = spot(x); far = 0; hint = false; svg.classList.remove('hint'); },
          move: function (p) { far = Math.max(far, Math.hypot(p.x - p0.x, p.y - p0.y)); if (far < 5) return; g.classList.add('tuo'); place(x, { x: a.x + p.x - p0.x, y: a.y + p.y - p0.y, k: 1.1 }); hot(a.x + p.x - p0.x, a.y + p.y - p0.y); },
          end: function (p) { g.classList.remove('tuo'); var c = far < 5 ? next(x) : hit(a.x + p.x - p0.x, a.y + p.y - p0.y); hot(-99, 0); put(x, c); }
        });
        g.addEventListener('keydown', function (ev) { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); put(x, next(x)); } });
      });
    }
    function hit(x, y) { return y > 232 ? '' : TAB[tab].qu.filter(function (c) { return Math.abs(x - cx(c)) < (tab ? 130 : 88); })[0] || ''; }
    function hot(x, y) { var h = hit(x, y); [].forEach.call(svg.querySelectorAll('.by-qu'), function (q) { q.classList.toggle('hot', x > 0 && q.getAttribute('data-q') === h); }); }
    function next(x) { return tab === 0 ? (S[x] === '殿' ? '瓶' : '殿') : S[x] ? '' : TAB[tab].qu[0]; }
    function put(x, c) {
      hint = false;
      if (!tab && !c) c = S[x] || '';   // 换宫这一题，总有一颗在场
      if (c && !S[x]) { var a = inn(c); if (!tab) { S = {}; seen = {}; } else if (a.length >= TAB[tab].max) delete S[last && last !== x && S[last] && TAB[tab].max > 1 ? a.filter(function (k) { return k !== last; })[0] : a[0]]; }
      if (c) { S[x] = c; last = x; } else delete S[x];
      draw();
    }
    var last = '';
    function draw() {
      var T = TAB[tab], R;
      if (tab === 0) {
        var x = Object.keys(S)[0], c = S[x], b = BIAO[c][x], o = BIAO[c === '殿' ? '瓶' : '殿'][x];
        seen[c] = 1;
        T.qu.forEach(function (q) {
          var g = svg.querySelector('[data-q="' + q + '"]'), v = BIAO[q][x], on = q === c;
          g.setAttribute('class', 'by-qu c-' + (on ? v[2] || 'ping' : 'kong') + (on ? ' on' : '') + (seen[q] ? ' seen' : ''));
          g.querySelector('.by-ming').textContent = seen[q] ? v[0] : ''; g.querySelector('.by-zhu').textContent = seen[q] ? v[1] : '';
        });
        var both = seen.殿 && seen.瓶;
        R = [(x === '日' || x === '月' ? x : x + '星') + '叫' + b[0], b[2], both ? (o[2] === b[2] ? '两处名号不同。在月殿主' + BIAO.殿[x][1] + '，在宝瓶主' + BIAO.瓶[x][1] + '。' : '还是这颗' + x + '，只换了住处：在月殿主' + BIAO.殿[x][1] + '，在宝瓶主' + BIAO.瓶[x][1] + '。') : c === '殿' ? '月殿在未宫，书里叫秦分。再拖到宝瓶里看。' : '宝瓶在子宫，书里叫齐分。再拖到月殿里看。', [c + x]];
      } else {
        R = tab === 1 ? PEI[inn('殿')[0] || ''] : ping(inn('瓶').join(''));
        var g1 = svg.querySelector('.by-qu');
        g1.setAttribute('class', 'by-qu on c-' + (R[1] || 'ping') + (tab === 2 && !inn('瓶').length ? ' kong' : ''));
      }
      T.xing.forEach(function (x) { place(x, spot(x)); N[x].classList.toggle('zai', !!S[x]); N[x].setAttribute('aria-label', x + (S[x] ? '，在' + (S[x] === '殿' ? '月殿' : '宝瓶') : '')); });
      svg.classList.toggle('hint', hint);
      $('.gt-jie').innerHTML = '<b class="' + R[1] + '">' + R[0] + '</b><p>' + R[2] + '</p>';
      api.light(R[3]);
    }
    function open(i, s) { tab = i; S = Object.assign({}, s || TAB[i].s); seen = {}; last = Object.keys(S)[0] || ''; build(); N[TAB[i].xing[0]].classList.add('shou'); draw(); }
    el.addEventListener('click', function (ev) { var t = ev.target.closest('[data-t]'); if (t) { hint = true; open(+t.dataset.t); } });
    open(0);
    return { go: function (v) { hint = false; open(v[0], v[1]); } };
  }
  function test(ok) {
    ['殿', '瓶'].forEach(function (c) { XING.forEach(function (x) { var b = BIAO[c][x]; ok(b[4].indexOf(x + b[0] + '，') === 0 && b[4].indexOf(b[1]) > 0, c + x + ' 名号主事不合'); }); });
    TAB[1].xing.concat('').forEach(function (x) { PEI[x][3].forEach(function (k) { ok(ju[k], '陪月 ' + k); }); });
    '木火土金水'.split('').forEach(function (a) { '木土金水'.split('').forEach(function (b) { if (a === b || a === '火') return; var s = XING.filter(function (x) { return x === a || x === b; }).join(''); ping(s)[3].forEach(function (k) { ok(ju[k], s + ' ' + k); }); ok((ping(s)[1] === 'bad') === (s.indexOf('木') >= 0), s + ' 瓶破不合'); }); });
    Object.keys(ju).forEach(function (k) { var g = ju[k].go, T = TAB[g[0]]; ok(T && Object.keys(g[1]).length <= T.max && Object.keys(g[1]).every(function (x) { return T.xing.indexOf(x) >= 0 && T.qu.indexOf(g[1][x]) >= 0; }), k + ' 去处'); });
  }
  G.def('004', { zhi: '同一颗星，换个宫就换名号，吉凶也跟着换。', ju: ju, init: init, test: test });
})();
