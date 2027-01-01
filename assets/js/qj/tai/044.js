// kit: pan
/* 044 女命、财帛、兄弟、田宅 · 一颗夫星走十二宫，盘心换一件物事：落到哪宫就说哪宫的事。女命只取星理。
   s = [tab, k]：0 人事宫名；1 '' 或来客；2 '' | cai | tian | er（哪一处有耗） */
(function () {
  'use strict';
  var G = window.GJT, X = G.xing, M = '寅';
  var ju = {
    zong: { at: '044-001', q: '女命以夫星为主，看起在何宫' },
    官禄: { at: '044-001', q: '入官禄得地，主夫有贵' }, 福德: { at: '044-001', q: '入福德，主夫有福' }, 财帛: { at: '044-001', q: '入财帛，主夫有财' },
    兄弟: { at: '044-001', q: '入兄弟，主夫有见弃相嫌' }, 田宅: { at: '044-001', q: '入田宅，主夫有业' }, 奴仆: { at: '044-001', q: '入奴仆，主夫劳碌' },
    男女: { at: '044-001', q: '入男女，主有子息' }, 妻妾: { at: '044-001', q: '入七宫，或因亲而成' }, 疾厄: { at: '044-001', q: '入疾厄，主夫有疾' },
    迁移: { at: '044-001', q: '入迁移，主夫远出，或离祖' }, 相貌: { at: '044-001', q: '入相貌，主夫有貌' }, 命宫: { at: '044-001', q: '入命宫，与吉加临，得用相生，富贵双全' },
    he:  { at: '044-017', q: '吉星入兄弟宫，主兄弟和乐', go: [1, ''] },
    fu:  { at: '044-016', q: '如田财官福入其宫者，主兄弟豪富', go: [1, '财福'] },
    kong: { at: '044-016', q: '空亡的煞劫煞入此，主兄弟贫贱', go: [1, '空劫'] },
    gu:  { at: '044-016', q: '孤寡居之，则孤雁独行', go: [1, '孤寡'] },
    song: { at: '044-016', q: '官符居之，必逞讼', go: [1, '官符'] },
    ma:  { at: '044-016', q: '马星入则兄弟东西', go: [1, '马星'] },
    you: { at: '044-012', q: '田财互垣，身命二主临财', go: [2, ''] },
    cai: { at: '044-012', q: '若财帛不好，未可据言其贫，又看田宅如何', go: [2, 'cai'] },
    wu:  { at: '044-012', q: '若财主失经，刑囚暗耗照财，此是无受用之人', go: [2, 'er'] },
    tian: { at: '044-019', q: '如刑囚暗耗坐其宫，并有恶煞加之，皆主破财', go: [2, 'tian'] }
  };
  X.REN.forEach(function (n) { ju[n].go = [0, n]; });
  ju.zong.go = [0, '命宫'];
  var TAB = [
    { t: '夫星走十二宫', w: '拖着夫星换宫，看盘心的物事跟着换成什么。', k: '疾厄' },
    { t: '兄弟', w: '两只雁，自己和兄弟。把下面的星拖上天看看。', k: '' },
    { t: '财与田', w: '把一张耗签拖到钱罐上，再拖一张到田里。', k: '' }
  ];
  /* 结、理、好坏、画 */
  var FU = {
    命宫: ['富贵双全', '夫星到自己命宫来，还要有吉星、两相得用。', 'good', 'M-16 12Q0 26 16 12M0 21V33M-11 33H11M0 -28C10 -14 12 -4 6 4C3 8 -3 8 -6 4C-12 -4 -9 -14 0 -28Z'],
    财帛: ['夫有财', '财帛宫管钱，就从钱上说。', 'good', 'M0 -34A34 34 0 1 1 -.1 -34ZM0 -28A28 28 0 1 1 -.1 -28ZM-9 -9H9V9H-9Z'],
    兄弟: ['夫情冷淡', '落到兄弟宫，书里说有见弃相嫌。', 'bad', 'M-40 -14C-30 -24 -24 -18 -18 -8C-12 -20 -2 -24 6 -18M0 20C10 10 16 16 22 26C28 14 36 12 44 18'],
    田宅: ['夫有业', '田宅宫管产业，就从产业上说。', 'good', 'M-40 -4L0 -36L40 -4ZM-30 -4V34H30V-4M-9 34V10H9V34'],
    男女: ['有子息', '男女宫管儿女，就从儿女上说。', 'good', 'M0 -34A20 20 0 1 1 -.1 -34ZM0 -28A14 14 0 1 1 -.1 -28ZM0 6V40M-20 -14L-32 -4M20 -14L32 -4M-34 -4a3 3 0 1 0 .1 0M34 -4a3 3 0 1 0 .1 0'],
    奴仆: ['夫劳碌', '奴仆宫管差遣，人就闲不下来。书里说喜近庖厨。', '', 'M-34 -2H34C34 20 20 30 0 30C-20 30 -34 20 -34 -2ZM-34 2H-42V8H-33M34 2H42V8H33M-26 -2C-24 -14 24 -14 26 -2M-4 -14V-19H4V-14'],
    妻妾: ['亲上成亲', '夫星回到夫妻本宫，书里说或因亲而成。', 'good', 'M-13 -22A22 22 0 1 1 -13.1 -22ZM13 -22A22 22 0 1 1 12.9 -22Z'],
    疾厄: ['夫有疾', '疾厄宫管病，就从身体上说。', 'bad', 'M-32 0H32C30 20 18 28 0 28C-18 28 -30 20 -32 0ZM-12 28V33H12V28M8 0L30 -30M-12 -8C-18 -16 -6 -20 -12 -30M0 -8C-6 -16 6 -20 0 -30'],
    迁移: ['夫远行', '迁移宫管出门，或远出，或离开祖居。', '', 'M-40 12H40C34 26 26 30 16 30H-16C-26 30 -34 26 -40 12ZM-4 12V-36M-4 -34C18 -28 26 -12 26 4H-4M-46 38q6 -4 12 0t12 0t12 0t12 0t12 0t12 0t12 0'],
    官禄: ['夫有贵', '官禄宫管功名，还要夫星得地。', 'good', 'M-24 12C-26 -8 -18 -14 -10 -14C-10 -30 12 -32 14 -14C22 -12 26 -4 24 12ZM-24 4C-36 -2 -46 0 -48 6C-44 12 -34 12 -24 10M24 4C36 -2 46 0 48 6C44 12 34 12 24 10M-26 12H26V18H-26Z'],
    福德: ['夫有福', '福德宫管享用，就从福气上说。', 'good', 'M-3 -32H5L4 -24C16 -20 16 -6 8 -2C26 4 26 34 0 34C-26 34 -26 4 -8 -2C-16 -6 -16 -20 -3 -24ZM-9 -2C-4 2 4 2 9 -2M4 -32C10 -38 16 -36 18 -30'],
    相貌: ['夫有貌', '相貌宫管容貌，就从长相上说。', 'good', 'M0 -36A26 26 0 1 1 -.1 -36ZM0 -30A20 20 0 1 1 -.1 -30ZM-4 16V36H4V16M-10 -14L4 -24M-6 -4L12 -18']
  };
  var KE = ['财福', '马星', '孤寡', '官符', '空劫'];
  var XI = {
    '':   ['并肩飞，和乐', '兄弟宫有吉星守着，两不相犯。自己太旺去克他，也要争。', 'he', 'good'],
    财福: ['兄弟富足', '田、财、官、福这些好星进了兄弟宫，好在兄弟身上。', 'fu', 'good'],
    马星: ['一东一西', '马主走动，进了兄弟宫，兄弟各走一方。', 'ma', ''],
    孤寡: ['孤雁独行', '孤辰寡宿守在这里，身边没有同行的。', 'gu', 'bad'],
    官符: ['对面相争', '官符主讼，进了兄弟宫，争讼就出在兄弟之间。', 'song', 'bad'],
    空劫: ['兄弟不振', '空亡、劫煞进来，兄弟那边穷困飞不高。', 'kong', 'bad']
  };
  var CT = {
    '':   ['财田都好', '财与田互换坐宫，身命主又到财上，都是有财的样子。', 'you', 'good'],
    cai:  ['先别说他穷', '钱罐漏了，田还在长。财宫不好，要再看田宅一眼。', 'cai', ''],
    tian: ['田上破财', '耗星坐田宅，又加恶煞，钱罐再满也要往外填。', 'tian', 'bad'],
    er:   ['没有受用', '财有耗，田也有耗，两边都没有接济。', 'wu', 'bad']
  };

  function P(c, d) { return '<path class="' + c + '" d="' + d + '"/>'; }
  var YAN = P('chi', 'M0 -4C2 -20 12 -35 30 -46C33 -30 26 -13 14 -3Z') + P('', 'M-38 6L-46 13L-26 10C-10 15 16 15 30 5C38 -1 43 -7 50 -8L58 -9L50 -13C45 -17 39 -17 33 -13C26 -9 20 -3 8 -4C-8 -6 -26 -1 -38 6Z') + P('chi', 'M-14 1C-24 -14 -42 -25 -52 -44C-28 -40 -2 -26 10 -1C4 4 -6 4 -14 1Z') + '<circle class="yj" cx="45" cy="-11.5" r="1.6"/>';
  function tool(k, x, y, t, lab) { return '<g class="tl" data-k="' + k + '" role="button" tabindex="0" aria-label="' + lab + '"><rect class="hit" x="' + (x - 32) + '" y="' + (y - 24) + '" width="64" height="48"/><g class="tuo"><g class="dou"><g class="xq" transform="translate(' + x + ' ' + y + ')"><rect x="-24" y="-14" width="48" height="28" rx="5"/><text>' + t + '</text></g></g></g></g>'; }
  function tu(n) {
    if (n === 1) return '<rect class="tian" width="360" height="206" rx="8"/>' + P('yun', 'M14 30c20 -14 34 -2 44 -8c16 -12 32 4 46 -2M150 194c18 -10 34 0 44 -5c14 -7 30 4 46 -2') +
      '<g class="yan wo"><g class="in">' + YAN + '</g></g><g class="yan di"><g class="in">' + YAN + '</g></g>' + P('zheng', 'M180 74l-7 13h13l-7 14M180 60V50M160 66l-7 -7M200 66l7 -7') +
      '<text class="zi a" x="110" y="166">自己</text><text class="zi b" x="250" y="166">兄弟</text>' + KE.map(function (k, i) { return tool(k, 44 + i * 68, 240, k, k); }).join('');
    var he = ''; [212, 248, 284, 320].forEach(function (x, i) { [136, 166, 196].forEach(function (y) { he += '<g transform="translate(' + (x + (i % 2 ? 2 : -2)) + ' ' + y + ')">' + P('he', 'M0 0V-22M0 -12C-6 -16 -9 -14 -10 -9M0 -16C6 -20 9 -18 10 -13M0 -22C4 -28 9 -27 11 -22') + '</g>'; }); });
    return '<g class="guan">' + P('bi', 'M52 62H128M58 62C58 74 34 82 34 122C34 172 52 200 90 200C128 200 146 172 146 122C146 82 122 74 122 62') +
      '<g class="qian">' + [[62, 180], [90, 184], [118, 180], [50, 156], [77, 160], [104, 160], [131, 156], [62, 134], [90, 137], [118, 134]].map(function (c) { return '<g transform="translate(' + c[0] + ' ' + c[1] + ')"><circle r="12"/><rect x="-4" y="-4" width="8" height="8"/></g>'; }).join('') + '</g>' + P('lou', 'M34 138l16 10l-9 12l17 12l-8 16') +
      '<g class="sa">' + [[26, 206], [50, 212], [10, 196]].map(function (c) { return '<g transform="translate(' + c[0] + ' ' + c[1] + ')"><circle r="10"/><rect x="-3.5" y="-3.5" width="7" height="7"/></g>'; }).join('') + '</g></g>' +
      '<g class="di4">' + P('geng', 'M196 108H336V202H196ZM196 140H336M196 170H336M231 108V202M266 108V202M301 108V202') + he + '</g>' +
      P('jie', 'M192 76C178 48 160 42 138 52') + '<path class="jt" d="M138 52l9 -7l1 10z"/><text class="zi" x="90" y="40">财帛宫</text><text class="zi" x="266" y="92">田宅宫</text>' + tool('cai', 90, 240, '耗', '耗，落到财帛') + tool('tian', 266, 240, '耗', '耗，落到田宅');
  }

  function init(el, api) {
    var s = [0, '疾厄'], built = -1, B, last, moved = false;
    el.innerHTML = '<div class="t"></div><p class="gt-wen"></p><div class="h"></div><div class="gt-jie" aria-live="polite"></div>';
    var $ = function (q) { return el.querySelector(q); }, $$ = function (q) { return [].slice.call(el.querySelectorAll(q)); };
    function set(k) { if (s[1] !== k) { s[1] = k; draw(); } }
    function on(k) { return s[1] === k || (s[0] === 2 && s[1] === 'er'); }
    function flip(k) { if (s[0] === 1) { set(on(k) ? '' : k); return; } var o = k === 'cai' ? 'tian' : 'cai'; set(on(k) ? (on(o) ? o : '') : on(o) ? 'er' : k); }
    function base(k, x, y) {
      if (on(k)) { if (s[0] === 1) { x += 250 - (44 + KE.indexOf(k) * 68); y -= 212; } else y -= k === 'cai' ? 162 : 86; }
      return 'translate(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px)';
    }
    function once() { moved = true; var e = $('.hint'); if (e) e.classList.remove('hint'); }
    function bind() {
      $$('.tl').forEach(function (g) {
        var k = g.dataset.k, t = g.querySelector('.tuo'), p0, far;
        api.drag(g, {
          start: function (p) { p0 = p; far = 0; once(); g.classList.add('na'); },
          move: function (p) { var x = p.x - p0.x, y = p.y - p0.y; far = Math.max(far, Math.abs(x) + Math.abs(y)); if (far > 5) t.style.transform = base(k, x, y); },
          end: function (p) { g.classList.remove('na'); t.style.transform = base(k, 0, 0); if (far <= 5 || (p.y < 206) !== on(k)) flip(k); }
        });
        g.addEventListener('keydown', function (ev) { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); once(); flip(k); } });
      });
    }
    function build() {
      built = s[0]; B = null;
      $('.t').innerHTML = api.tabs(TAB.map(function (t) { return t.t; }), s[0], 'data-j');
      $('.gt-wen').textContent = TAB[s[0]].w;
      if (!s[0]) {
        $('.h').innerHTML = '<div class="p"></div>';
        B = api.pan($('.p'), { stars: { 夫: X.renGong(M, s[1]) }, ming: M, ren: true, drag: ['夫'], hint: '夫', look: { 夫: { star: true } }, onChange: function (v) { s[1] = X.renAt(M, v.at.夫); draw(); } });
        B.g.innerHTML = '<g class="wu"><path/></g>';
      } else { $('.h').innerHTML = '<svg class="' + (moved ? '' : 'hint') + '" viewBox="0 0 360 270" role="group" aria-label="' + TAB[s[0]].t + '">' + tu(s[0]) + '</svg>'; bind(); }
    }
    function draw() {
      if (built !== s[0]) build();
      var k = s[1], R, keys;
      if (!s[0]) {
        var F = FU[k], m = {}, w = B.g.querySelector('.wu');
        R = F; keys = [k];
        m[X.renGong(M, k)] = F[2] || 'at'; B.mark(m);
        if (w.dataset.n !== k) { w.dataset.n = k; w.firstChild.setAttribute('d', F[3]); w.style.animation = 'none'; w.getBoundingClientRect(); w.style.animation = ''; }
        w.setAttribute('class', 'wu ' + F[2]);
      } else {
        var T = (s[0] === 1 ? XI : CT)[k]; R = [T[0], T[1], T[3]]; keys = [T[2]];
        $('.h svg').setAttribute('class', (moved ? '' : 'hint ') + (k ? s[0] === 1 ? 'k' + KE.indexOf(k) : k === 'er' ? 'cai tian2' : k === 'tian' ? 'tian2' : k : ''));
        $$('.tl').forEach(function (g) { g.classList.toggle('yong', on(g.dataset.k)); g.setAttribute('aria-pressed', on(g.dataset.k)); g.querySelector('.tuo').style.transform = base(g.dataset.k, 0, 0); });
      }
      $('.gt-jie').innerHTML = '<b class="' + R[2] + '">' + R[0] + '</b><p>' + R[1] + '</p>';
      if (keys[0] !== last) { last = keys[0]; api.light(keys); }
    }
    el.addEventListener('click', function (ev) { var t = ev.target.closest('[data-j]'); if (t) go([+t.dataset.j, TAB[t.dataset.j].k]); });
    function go(v) { var same = built === v[0]; s = v.slice(); if (same && B) B.hint().set({ at: { 夫: X.renGong(M, s[1]) } }); draw(); }
    draw();
    return { go: go };
  }

  function test(ok, text) {
    X.REN.forEach(function (n) { ok(FU[n] && FU[n].length === 4 && ju[n], n + ' 缺'); ok(X.renAt(M, X.renGong(M, n)) === n, n + ' 宫位'); });
    KE.concat('').forEach(function (k) { ok(XI[k] && ju[XI[k][2]].go[1] === k, '兄弟 ' + k); });
    Object.keys(CT).forEach(function (k) { ok(ju[CT[k][2]].go[1] === k, '财田 ' + k); });
  }
  G.def('044', { zhi: '同一颗星，落到哪一宫，就说哪一宫的事。', ju: ju, init: init, test: test });
})();
