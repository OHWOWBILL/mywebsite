/* 050 心授玉衡赋 · 命宫是一间屋，谁住进来，屋里就摆什么
   另一题：恩到命主，难守八宫，看那一排年灯。 go = [0, 星] 或 [1, 恩的位置, 难的位置]（''|命|八） */
(function () {
  'use strict';
  var G = window.GJT;
  var ju = {
    月: { at: '050-003', q: '太阴守命，夜里光辉，男主清闲享福', go: [0, '月'] },
    木: { at: '050-004', q: '木星守命，端正清闲', go: [0, '木'] },
    火: { at: '050-005', q: '火星守命，性急无情，为人刚暴，不受人亏', go: [0, '火'] },
    土: { at: '050-006', q: '土星守命，为人厚重，临老骄蹊', go: [0, '土'] },
    金: { at: '050-007', q: '金星守命，好色儒雅，清高义重', go: [0, '金'] },
    孛: { at: '050-008', q: '水孛当头，为人貌美，好爱贪妻', go: [0, '孛'] },
    罗: { at: '050-008', q: '罗星守命，性格刚强', go: [0, '罗'] },
    计: { at: '050-009', q: '计都守命，性格沉吟，勾谋财物', go: [0, '计'] },
    气: { at: '050-010', q: '气星守命，不贪田业，一生好佛崇神，快乐优游，吟歌弄笛', go: [0, '气'] },
    en:  { at: '050-001', q: '年年获福，皆因一主逢恩', go: [1, '命', ''] },
    nan: { at: '050-001', q: '岁岁生灾，只为八宫见难', go: [1, '', '八'] },
    ban: { at: '050-003', q: '如值难星，福减一半', go: [1, '', '命'] }
  };
  var XU = '月木火土金孛罗计气'.split('');
  var WX = { 月: '水', 木: '木', 火: '火', 土: '土', 金: '金', 孛: '水', 罗: '火', 计: '土', 气: '木' };
  var REN = {
    月: ['清闲的人', '窗外一轮月，屋里没有急事。夜里生的更合，月正当令。'],
    木: ['端正的人', '竹子直，也不争。木守命的人站得正，日子清闲。'],
    火: ['急性子', '壶一烧就滚。火守命的人性急，刚暴，吃不得亏。'],
    土: ['厚重的人', '鼎沉，搬不动。为人稳当，到老却容易骄执，书里说还会带病。'],
    金: ['清高的人', '一把扇子，风雅重义。书里也说他好色，两样都写在金上。'],
    孛: ['貌美多情', '一面镜子，照的是好相貌。心也容易被情牵着走。'],
    罗: ['刚强的人', '剑搁在架上，也有寒气。罗是火的余气，也是一副刚性子。'],
    计: ['有算计的人', '话不多，心里拨着算盘，想的是怎样得财。'],
    气: ['世外的人', '笛一支，香一炉。不贪田产，只爱清修和吟唱。']
  };
  /* 陈设：画在 180,120 左右，宽高约 130 */
  var WU = {
    月: '<circle class="c" r="58"/><circle class="d" cx="8" cy="-8" r="26"/><path d="M-58 30C-40 18 -26 28 -12 24S22 34 40 24L48 32M-70 -30C-66 0 -66 40 -76 66M70 -30C66 0 66 40 76 66"/>',
    木: '<g class="dong"><path d="M-16 46V-60M8 46V-70M28 46V-40M-20 14H-12M-20 -20H-12M4 6H12M4 -32H12M24 20H32M24 -8H32"/><path class="d" d="M-16 -44C-32 -50 -40 -44 -48 -34C-34 -32 -24 -34 -16 -44ZM8 -54C24 -62 34 -58 42 -48C28 -44 18 -46 8 -54ZM28 -26C42 -34 52 -30 58 -20C46 -18 36 -18 28 -26ZM-16 -8C-30 -14 -38 -8 -44 2C-32 4 -22 2 -16 -8ZM8 -18C22 -24 30 -18 36 -10C24 -8 14 -10 8 -18Z"/></g><path class="c" d="M-44 46H52L44 68H-36Z"/>',
    火: '<path class="d" d="M-34 66C-46 52 -34 42 -30 34C-26 44 -22 42 -20 34C-14 24 -8 30 -6 22C4 34 10 34 14 26C22 36 30 34 32 42C42 50 42 60 34 66Z"/><g class="dou"><path class="c" d="M-40 20C-46 -14 -24 -28 0 -28S46 -14 40 20ZM40 -2C54 -4 56 -18 66 -20M-34 -24C-34 -60 34 -60 34 -24"/><path class="gai" d="M-20 -34C-16 -42 16 -42 20 -34ZM0 -41V-47"/></g><path d="M-22 -58C-30 -66 -18 -70 -26 -80M2 -62C-6 -70 8 -74 0 -84M26 -58C18 -66 32 -70 24 -80"/>',
    土: '<path class="c" d="M-58 -30H58L50 26C46 36 -46 36 -50 26Z"/><path class="d" d="M-54 -10H54L52 4H-52Z"/><path d="M-62 -30H62M-44 -30V-54H-28V-30M28 -30V-54H44V-30M-40 32L-46 68H-34L-28 34M40 32L46 68H34L28 34M-8 34V66H8V34"/>',
    金: '<path class="c" d="M0 58L-78 -4A98 98 0 0 1 78 -4Z"/><path class="d" d="M-78 -4A98 98 0 0 1 78 -4L46 21A58 58 0 0 0 -46 21Z"/><path d="M0 58L-46 -28M0 58L-16 -40M0 58L16 -40M0 58L46 -28M0 58V70"/>',
    孛: '<circle class="c" cy="-14" r="46"/><circle class="d" cy="-14" r="36"/><path d="M0 32V52M-26 66C-20 52 20 52 26 66ZM-20 -30L-4 -44M-24 -14L10 -40M58 60L84 20M84 20a5 5 0 1 0 1 -1"/>',
    罗: '<path class="d" d="M-82 -6L-72 -12H38V4H-72Z"/><path class="c" d="M38 -18H46V10H38ZM46 -10H78V2H46ZM78 -12a8 8 0 1 1 0 16Z"/><path d="M-50 4V60M-50 4L-58 -4M-50 4L-42 -4M28 4V60M28 4L20 -4M28 4L36 -4M-66 62H44M-50 36H28M86 4C94 18 84 26 92 40"/>',
    计: '<path class="c" d="M-76 -42H76V48H-76Z"/><path d="M-76 -14H76M-52 -42V48M-26 -42V48M0 -42V48M26 -42V48M52 -42V48"/><g class="d">' + [[-52, -26], [-26, -34], [0, -26], [26, -34], [52, -26], [-52, 2], [-52, 14], [-52, 38], [-26, 26], [-26, 38], [0, 2], [0, 26], [0, 38], [26, 2], [26, 14], [26, 26], [52, 26], [52, 38]].map(function (b) { return '<ellipse cx="' + b[0] + '" cy="' + b[1] + '" rx="10" ry="5"/>'; }).join('') + '</g>',
    气: '<path class="c" d="M-26 20H26C32 48 16 56 0 56S-32 48 -26 20ZM-32 20H32M-16 55L-22 68M16 55L22 68"/><path class="yan" d="M0 18C-14 2 14 -8 0 -24S12 -48 2 -64"/><path class="d" d="M-88 -22L-26 -52L-23 -46L-85 -16Z"/><path d="M-70 -27l1 1M-60 -32l1 1M-50 -37l1 1M-40 -42l1 1"/>'
  };
  var TAB = [{ t: '谁住进来', w: '命宫是间屋，木住着，摆的是竹。把「火」拖进屋里。' }, { t: '年年这样', w: '难守着八宫。先把它拖走，再把「恩」拖到命主那边。' }];
  function nian(en, nan) {
    var tong = '<span class="gt-tong">通用</span>';
    if (en === '命' && nan === '八') return ['有福也有灾', '', '恩照着命主，八宫还有难星。两句话都应，看流年先碰上哪一头。' + tong, ['en', 'nan'], 'ban'];
    if (nan === '八') return ['岁岁生灾', 'bad', '八宫是疾厄。难星守在这里不走，每一年都要经过它。', ['nan'], 'an'];
    if (nan === '命') return ['福减一半', 'bad', '书里讲的是月守命遇上难星，福只剩一半。别的星照此看。' + tong, ['ban'], 'ban'];
    if (en === '命') return ['年年获福', 'good', '身主、命主得着恩星，一处有情，年年都受用。', ['en'], 'liang'];
    return ['平平', 'dim', en ? '恩星落在八宫，书里没写这一格。拖到命主那边看看。' : '难走了，恩也没来，灯不明不灭。再把恩请过去。', ['en'], ''];
  }
  function star(k) { return '<g class="gt-node wx-' + WX[k] + '"><circle r="16"/><text>' + k + '</text></g>'; }
  var WEI = { 命: [90, 62], 八: [270, 62] };

  function init(el, api) {
    var s = { tab: 0, z: '木', 恩: '', 难: '八' }, built = -1, seen = {}, show = '';
    el.innerHTML = '<div class="t"></div><p class="gt-wen"></p><div class="gt-stage"><svg viewBox="0 0 360 262" role="group"></svg></div><div class="gt-jie" aria-live="polite"></div>';
    var $ = function (q) { return el.querySelector(q); }, $$ = function (q) { return [].slice.call(el.querySelectorAll(q)); }, svg = $('svg');
    function home(k) { if (s.tab) return k === '恩' ? [146, 234] : [214, 234]; return [22 + XU.indexOf(k) * 39.5, 240]; }
    function pos(k) { return s.tab ? s[k] ? WEI[s[k]] : home(k) : s.z === k ? [180, 38] : home(k); }
    function build() {
      built = s.tab; show = '';
      $('.t').innerHTML = api.tabs(TAB.map(function (t) { return t.t; }), s.tab, 'data-t'); $('.gt-wen').textContent = TAB[s.tab].w;
      svg.setAttribute('class', 'yw' + s.tab + (seen[s.tab] ? '' : ' hint'));
      svg.innerHTML = s.tab ? ['命', '八'].map(function (w) { return '<g class="yw-wei" data-w="' + w + '"><circle cx="' + WEI[w][0] + '" cy="62" r="34"/><text x="' + WEI[w][0] + '" y="14">' + (w === '命' ? '命主' : '八宫疾厄') + '</text></g>'; }).join('') +
        '<path class="yw-sheng" d="M16 116H344"/>' + [0, 1, 2, 3, 4, 5, 6, 7].map(function (i) { return '<g class="yw-deng" style="--i:' + i + '" transform="translate(' + (37 + i * 41) + ' 152)"><path class="x" d="M0 -36V-18"/><ellipse class="g" rx="22" ry="25"/><ellipse class="k" rx="14" ry="17"/><path class="x" d="M-6 -17H6M-6 17H6M0 17V27"/></g>'; }).join('') +
        ['恩', '难'].map(function (k) { return '<g class="yw-x" data-k="' + k + '" role="button" tabindex="0" aria-label="' + k + '星，回车换一处"><circle class="yw-hit" r="28"/><g class="d gt-node wx-' + (k === '恩' ? '木' : '火') + '"><circle r="20"/><text>' + k + '</text></g></g>'; }).join('') :
        '<path class="yw-wu" d="M36 206V56M324 206V56M12 62C36 54 52 36 62 14H298C308 36 324 54 348 62ZM20 206H340"/><path class="yw-men" d="M40 62H320V204H40Z"/><g class="yw-she" transform="translate(180 136)"></g><text class="yw-ming" x="66" y="76">命宫</text>' +
        XU.map(function (k) { return '<g class="yw-x" data-k="' + k + '" role="button" tabindex="0" aria-label="' + k + '守命"><circle class="yw-hit" r="21"/><g class="d">' + star(k) + '</g></g>'; }).join('');
      $$('.yw-x').forEach(function (g) {
        var k = g.dataset.k, off, far, p0;
        function peng() { seen[s.tab] = 1; svg.classList.remove('hint'); }
        function tap() { if (!s.tab) s.z = k; else { var a = ['', '命', '八']; put(a[(a.indexOf(s[k]) + 1) % 3]); } }
        function put(w) { s[k] = w; var o = k === '恩' ? '难' : '恩'; if (w && s[o] === w) s[o] = ''; }
        function where(p) { return p.y > 116 ? '' : p.x < 180 ? '命' : '八'; }
        api.drag(g, {
          start: function (p) { peng(); p0 = p; far = 0; var c = pos(k); off = [c[0] - p.x, c[1] - p.y]; g.classList.add('na'); svg.appendChild(g); },
          move: function (p) { far = Math.max(far, Math.abs(p.x - p0.x) + Math.abs(p.y - p0.y)); var x = Math.max(16, Math.min(344, p.x + off[0])), y = Math.max(16, Math.min(246, p.y + off[1])); if (!s.tab && far > 6 && y < 206 && s.z !== k) { s.z = k; draw(); } g.style.transform = 'translate(' + x + 'px,' + y + 'px)'; if (s.tab) $$('.yw-wei').forEach(function (e) { e.classList.toggle('jie', e.dataset.w === where(p)); }); },
          end: function (p, e) { g.classList.remove('na'); $$('.jie').forEach(function (x) { x.classList.remove('jie'); }); if (e.type !== 'pointercancel') { if (far < 7) tap(); else if (s.tab) put(where(p)); } draw(); }
        });
        g.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); peng(); tap(); draw(); } });
      });
    }
    function draw() {
      if (built !== s.tab) build();
      $$('.yw-x').forEach(function (g) { var c = pos(g.dataset.k); g.style.transform = 'translate(' + c[0] + 'px,' + c[1] + 'px)'; });
      var R, j;
      if (!s.tab) {
        R = [REN[s.z][0], '', REN[s.z][1]]; j = [s.z];
        if (show !== s.z) { show = s.z; $('.yw-she').setAttribute('class', 'yw-she wx-' + WX[s.z] + ' s-' + XU.indexOf(s.z)); $('.yw-she').innerHTML = '<g class="in">' + WU[s.z] + '</g>'; }
      } else { R = nian(s.恩, s.难); j = R[3]; $$('.yw-deng').forEach(function (g, i) { g.setAttribute('class', 'yw-deng ' + (R[4] === 'ban' ? i % 2 ? 'an' : 'liang' : R[4])); }); }
      $('.gt-jie').innerHTML = '<b class="' + R[1] + '">' + R[0] + '</b><p>' + R[2] + '</p>';
      api.light(j);
    }
    function go(v) { s.tab = v[0]; if (v[0]) { s.恩 = v[1]; s.难 = v[2]; } else s.z = v[1]; draw(); }
    el.addEventListener('click', function (ev) { var t = ev.target.closest('[data-t]'); if (t) { go(+t.dataset.t ? [1, '', '八'] : [0, '木']); $('[data-t="' + s.tab + '"]').focus({ preventScroll: true }); } });
    draw();
    return { go: go };
  }
  function test(ok) {
    XU.forEach(function (k) { ok(ju[k] && REN[k] && WU[k] && ju[k].q.indexOf(k) >= 0 || k === '月', k + ' 缺'); });
    ['', '命', '八'].forEach(function (a) { ['', '命', '八'].forEach(function (b) { ok(nian(a, b)[3].every(function (k) { return ju[k]; }), a + b); }); });
    Object.keys(ju).forEach(function (k) { var g = ju[k].go; if (g[0]) ok(nian(g[1], g[2])[3].indexOf(k) >= 0, k + ' 去了不亮'); });
  }
  G.def('050', { zhi: '命宫像一间屋，哪颗星住进来，就是哪种脾气。', ju: ju, init: init, test: test });
})();
