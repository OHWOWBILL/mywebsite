/* 045 男女、奴仆、夫妻、疾厄 · 先由星定数，再由吉凶添减。
   s = [tab, k]：0 星＋添减（'水吉'）；1 主奴马三位（'弱强' 或 '强弱马'）；2、3 一位来客或空 */
(function () {
  'use strict';
  var G = window.GJT, WU = ['水', '火', '木', '金', '土'], HAN = ['', '一', '二', '三', '四', '五'];
  var JIA = [['吉', '吉星'], ['强', '主居强宫'], ['远', '凶在对照'], ['凶', '凶星刑克']];
  var ju = {
    shu: { at: '045-001', q: '水宫一数，火二、木三、金四、土五', go: [0, '木'] },
    ji:  { at: '045-001', q: '加吉星则足其数', go: [0, '木吉'] },
    xiong: { at: '045-001', q: '加凶星刑克者必孤', go: [0, '木凶'] },
    qiang: { at: '045-001', q: '若主起在强实宫，各添其数', go: [0, '木强'] },
    yuan: { at: '045-001', q: '若凶星三方对照者稍轻', go: [0, '木远'] },
    duo: { at: '045-004', q: '男女宫有火罗计孛，及化刑囚暗耗，皆主其人多子', go: [0, '火'] },
    qi:  { at: '045-012', q: '奴星强则欺主', go: [1, '弱强'] },
    shi: { at: '045-012', q: '奴星弱则不能欺其主', go: [1, '强弱'] },
    sheng: { at: '045-013', q: '本星坐于强旺之地，更加吉星生之，必主奴仆丰盛', go: [1, '强强'] },
    dadi: { at: '045-013', q: '大抵以身命高强为上也', go: [1, '弱弱'] },
    tao: { at: '045-012', q: '如驿马在奴仆之宫，多主逃走', go: [1, '强弱马'] },
    hao: { at: '045-015', q: '如妻宫是禄贵长生帝旺之地，皆主好妻美貌多能', go: [2, '禄贵'] },
    huai: { at: '045-015', q: '如是死绝的煞劫煞之宫，皆不得好妻', go: [2, '劫煞'] },
    gu:  { at: '045-015', q: '更会孤寡恶宿，必主无妻', go: [2, '孤寡'] },
    da:  { at: '045-015', q: '如妻主是煞星坐强实殿驾，或守财帛田宅，主妻多做大模样', go: [2, '煞强'] },
    zheng: { at: '045-016', q: '若得其正位，必主妻有姿色而贤', go: [2, ''] },
    er:  { at: '045-019', q: '八煞之宫，非特主人疾厄，亦主人一生操权', go: [3, ''] },
    quan: { at: '045-019', q: '若权星印星禄星福星居之，皆主其人有重权', go: [3, '权印'] },
    bing: { at: '045-021', q: '如有火罗计孛，刑囚暗耗，诸凶并会其上者，皆主重疾', go: [3, '凶星'] },
    dai: { at: '045-021', q: '如无星而三方对照，有凶星者，主带疾', go: [3, '凶照'] }
  };
  var TAB = [
    { t: '子女几个', w: '把一颗星拖到枝上，看结几个果，再点吉凶。', k: '' },
    { t: '主与奴', w: '拖两边的星，强往上，弱往下，看谁牵着谁走。', k: '弱强' },
    { t: '妻宫', w: '一对合卺杯。把下面的签拖到桌上。', k: '' },
    { t: '疾厄宫', w: '这一宫藏着一碗药、一方印。拖签进去看出来哪样。', k: '' }
  ];
  var KE = { 2: ['禄贵', '煞强', '劫煞', '孤寡'], 3: ['权印', '凶照', '凶星'] };
  var DAN = {
    2: { '': ['妻主得正位', '妻星守住自己的位置，没有水孛来侵，书里说有姿色而贤。', 'zheng', 'good'], 禄贵: ['好妻，多能', '妻宫落在禄贵、长生、帝旺上，宫本身就好。', 'hao', 'good'], 煞强: ['妻强过夫', '妻主是煞星，又坐强实的宫，或守住财田，家里由妻做主。', 'da', ''], 劫煞: ['婚事不美', '妻宫落在死绝、的煞、劫煞上，宫先坏了。', 'huai', 'bad'], 孤寡: ['只剩一杯', '煞地之外再会孤辰寡宿，成双的就散了。', 'gu', 'bad'] },
    3: { '': ['病也在此，权也在此', '疾厄又叫八煞宫。别一见它就往凶处说，先看谁来坐。', 'er', ''], 权印: ['掌重权', '权、印、禄、福这几颗坐进来，同一个宫说的是权柄。', 'quan', 'good'], 凶照: ['带疾', '宫里没有星，凶星从三方对照过来，比坐在里面轻一等。', 'dai', 'bad'], 凶星: ['重疾', '火罗计孛、刑囚暗耗一齐坐进来，才往重病上说。', 'bing', 'bad'] }
  };
  function zi(k) {   // 子女：星与添减
    var x = k[0], a = k[1] || '', n = WU.indexOf(x) + 1;
    if (!x) return { n: 0, R: ['枝上还空着', '男女宫落什么星，先看它是五行里哪一行。', ['shu'], ''] };
    var h = HAN[n] + '个';
    return { n: n, a: a, R: a === '吉' ? [h + '，个个养成', '有吉星来加，' + x + '的数目就足。', ['ji'], 'good'] : a === '强' ? [h + '，还能再添', '主星飞到强实的宫，数目往上加。加多少书里没说，先画一朵花。', ['qiang'], 'good'] :
      a === '远' ? [h + '，减得轻', '凶星没坐进来，只从三方或对面照着，伤得轻些。轻到几个，书里没说。', ['yuan'], ''] : a === '凶' ? ['果子落了，主孤', '凶星坐进来刑克，本来有' + HAN[n] + '个的数也保不住。', ['xiong'], 'bad'] :
      x === '火' ? ['火，两个', '另有一句说火罗计孛守这里多子，只是多而不得力。两说并存。', ['shu', 'duo'], ''] : [x + '，' + h, '这是底数，还没算吉凶。', ['shu'], ''] };
  }
  function nu(k) {
    return k[2] ? ['奴仆逃走', '驿马主走动，落到奴仆宫，缰绳就牵不住人。', 'tao', 'bad'] : { 强弱: ['使唤得动', '主星强，奴星弱，缰绳在自己手里。', 'shi', 'good'], 弱强: ['反被奴欺', '主星弱，奴星强，牵绳的反被拖着跑。', 'qi', 'bad'], 强强: ['奴仆丰盛', '奴仆宫主星得力是人手多，自己也强，才压得住。', 'sheng', 'good'], 弱弱: ['先看自己', '两边都弱，书里没有明写，只说要紧的是身命高强。', 'dadi', ''] }[k];
  }

  function P(c, d) { return '<path class="' + c + '" d="' + d + '"/>'; }
  var MA = P('yuan', 'M17 10L13 42H6L8 10M-17 8L-13 42H-20L-27 14') + P('', 'M-44 -22C-30 -32 -6 -26 14 -28C24 -36 32 -52 42 -62L45 -71L51 -62C58 -56 64 -48 70 -41C73 -34 68 -29 62 -31C56 -33 52 -37 48 -39C45 -30 41 -18 37 -8C35 0 32 4 30 8L33 42H25L20 12C6 14 -12 12 -22 8L-31 22L-27 42H-35L-41 22C-47 10 -52 -8 -44 -22Z') + P('xian', 'M-46 -18C-64 -16 -64 8 -59 24M40 -58C30 -50 26 -38 16 -30');
  function tool(k, x, y, body, lab, w) { w = w || 56; return '<g class="tl" data-k="' + k + '" role="button" tabindex="0" aria-label="' + lab + '"><rect class="hit" x="' + (x - w / 2) + '" y="' + (y - 22) + '" width="' + w + '" height="44"/><g class="tuo"><g class="dou"><g class="xq" transform="translate(' + x + ' ' + y + ')">' + body + '</g></g></g></g>'; }
  function qian(t) { return '<rect x="-25" y="-14" width="50" height="28" rx="5"/><text>' + t + '</text>'; }
  var GUO = [[92, 96], [146, 76], [200, 92], [250, 70], [300, 88], [326, 52]];
  function tu(n) {
    if (n === 0) return P('zhi', 'M0 62C40 60 70 52 110 44C160 34 210 46 260 34C300 26 330 20 360 22') + P('zhi xi', 'M92 48V74M146 39V54M200 41V70M250 36V48M300 27V66M326 23V32') +
      [[60, 52, 200], [118, 42, 320], [172, 39, 160], [226, 40, 330], [280, 30, 200], [342, 20, 330]].map(function (l) { return '<path class="ye" transform="translate(' + l[0] + ' ' + l[1] + ') rotate(' + l[2] + ')" d="M0 0Q12 -11 28 0Q12 11 0 0Z"/>'; }).join('') +
      P('ping', 'M0 172H360') + GUO.map(function (g, i) { return '<g class="guo" data-i="' + i + '" style="--y:' + (156 - g[1]) + 'px"><g transform="translate(' + g[0] + ' ' + g[1] + ')">' + (i < 5 ? P('', 'M0 -18C-4 -24 -18 -18 -18 -3C-18 10 -8 17 0 17C8 17 18 10 18 -3C18 -18 4 -24 0 -18Z') + P('wen', 'M0 -18C6 -8 6 4 2 12') : '') + '</g></g>'; }).join('') +
      '<g class="hua">' + [0, 72, 144, 216, 288].map(function (a) { return '<ellipse rx="5" ry="8" cy="-9" transform="rotate(' + a + ')"/>'; }).join('') + '<circle r="3.5"/></g>' +
      WU.map(function (k, i) { return tool(k, 52 + i * 64, 203, '<circle class="wx-' + k + '" r="17"/><text class="da wx-' + k + '">' + k + '</text>', k); }).join('') +
      JIA.map(function (j, i) { return '<g class="jia" data-a="' + j[0] + '" role="button" tabindex="0"><rect class="hit" x="' + (i * 90) + '" y="226" width="90" height="44"/><text x="' + (45 + i * 90) + '" y="250">' + j[1] + '</text><path d="M' + (18 + i * 90) + ' 264h54"/></g>'; }).join('');
    if (n === 1) return P('ping', 'M62 196H298') + ['主', '奴'].map(function (t, i) { var x = i ? 332 : 28; return P('gan', 'M' + x + ' 36V196') + '<text class="zi" x="' + x + '" y="14">强</text><text class="zi" x="' + x + '" y="218">弱</text><g class="ba" data-b="' + i + '" role="button" tabindex="0" aria-label="' + t + '星强弱"><rect class="hit" x="-26" y="-30" width="52" height="60"/><g class="dou"><circle r="18"/><text>' + t + '</text></g></g>'; }).join('') +
      '<path class="sheng"/><g class="ren"><circle cx="0" cy="-66" r="10"/>' + P('', 'M0 -55C-12 -52 -15 -40 -14 -14L-18 0M0 -55C12 -52 14 -40 12 -14L16 0M-14 -18H12M6 -46L26 -36') + '</g><g class="ma">' + MA + '</g>' + tool('马', 180, 242, qian('驿马'), '驿马，落到奴仆宫');
    if (n === 2) return P('ping', 'M40 172H320M62 172V204M298 172V204') + P('suo', 'M128 166C150 190 210 190 232 166') + [0, 1].map(function (i) { return '<g class="bei b' + i + '"><g>' + P('', 'M-30 -62H30C30 -34 18 -22 5 -19V-6C14 -5 19 -3 20 0H-20C-19 -3 -14 -5 -5 -6V-19C-18 -22 -30 -34 -30 -62Z') + P('jiu', 'M-27 -52H27') + '</g></g>'; }).join('') +
      '<g class="qi2">' + P('', 'M118 88c-7 -9 7 -15 0 -25M134 88c-7 -9 7 -15 0 -25M226 88c-7 -9 7 -15 0 -25M242 88c-7 -9 7 -15 0 -25') + '</g><text class="zi z0" x="128" y="192">夫</text><text class="zi z1" x="232" y="192">妻</text>' + KE[2].map(function (k, i) { return tool(k, 54 + i * 84, 240, qian(k), k); }).join('');
    return P('men', 'M84 196V44C84 22 276 22 276 44V196Z') + P('men', 'M70 196H290') + '<text class="zi" x="180" y="52">八煞宫</text>' +
      '<g class="yao"><g>' + P('', 'M-38 0H38C36 24 22 34 0 34C-22 34 -36 24 -38 0ZM-14 34V40H14V34M12 0L36 -34') + P('xian', 'M-16 -10C-24 -20 -8 -26 -16 -38M-2 -10C-10 -20 6 -26 -2 -38') + '</g></g>' +
      '<g class="yin"><g>' + P('', 'M-34 8H34V38H-34ZM-24 8C-24 -4 -14 -8 -10 -8V-20C-14 -34 14 -34 10 -20V-8C14 -8 24 -4 24 8') + P('xian', 'M-20 17H-6V29H-20ZM6 17H20M6 23H20M13 17V30') + '</g></g>' + P('zhao', 'M8 70L64 98M352 70L296 98M56 90l8 8l-11 2M304 90l-8 8l11 2') + KE[3].map(function (k, i) { return tool(k, 90 + i * 90, 240, qian(k), k); }).join('');
  }

  function init(el, api) {
    var s = [0, ''], built = -1, last, moved = false;
    el.innerHTML = '<div class="t"></div><p class="gt-wen"></p><div class="h"></div><div class="gt-jie" aria-live="polite"></div>';
    var $ = function (q) { return el.querySelector(q); }, $$ = function (q) { return [].slice.call(el.querySelectorAll(q)); };
    function set(k) { if (s[1] !== k) { s[1] = k; draw(); } }
    function once() { moved = true; var e = $('.hint'); if (e) e.classList.remove('hint'); }
    function on(k) { return s[0] === 1 ? !!s[1][2] : s[0] === 0 ? s[1][0] === k : s[1] === k; }
    function put(k, v) { if (s[0] === 0) set(v ? k : ''); else if (s[0] === 1) set(s[1].slice(0, 2) + (v ? '马' : '')); else set(v ? k : ''); }
    function base(k, x, y) {
      if (on(k)) {
        if (s[0] === 0) { x += 32 - (52 + WU.indexOf(k) * 64); y += 28 - 203; } else if (s[0] === 1) y -= 210;
        else { x += 180 - (s[0] === 2 ? 54 + KE[2].indexOf(k) * 84 : 90 + KE[3].indexOf(k) * 90); y -= s[0] === 2 ? 212 : 214; if (k === '凶照') { x -= 142; y += 28; } }
      }
      return 'translate(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px)';
    }
    function key(g, fn) { g.addEventListener('keydown', function (ev) { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); once(); fn(); } }); }
    function bind() {
      $$('.tl').forEach(function (g) {
        var k = g.dataset.k, t = g.querySelector('.tuo'), p0, far, lim = s[0] === 0 ? 176 : 212;
        api.drag(g, {
          start: function (p) { p0 = p; far = 0; once(); g.classList.add('na'); },
          move: function (p) { var x = p.x - p0.x, y = p.y - p0.y; far = Math.max(far, Math.abs(x) + Math.abs(y)); if (far > 5) t.style.transform = base(k, x, y); },
          end: function (p) { g.classList.remove('na'); t.style.transform = base(k, 0, 0); if (far <= 5) put(k, !on(k)); else if ((p.y < lim) !== on(k)) put(k, p.y < lim); }
        });
        key(g, function () { put(k, !on(k)); });
      });
      $$('.ba').forEach(function (g) {
        var i = +g.dataset.b, far, p0;
        function qr(v) { var a = s[1].split(''); a[i] = v; set(a.join('')); }
        api.drag(g, {
          start: function (p) { p0 = p; far = 0; once(); g.classList.add('na'); },
          move: function (p) { far = Math.max(far, Math.abs(p.y - p0.y)); if (far < 5) return; var y = Math.max(44, Math.min(188, p.y)); g.style.transform = 'translate(' + (i ? 332 : 28) + 'px,' + y + 'px)'; qr(y < 116 ? '强' : '弱'); },
          end: function () { g.classList.remove('na'); if (far < 5) qr(s[1][i] === '强' ? '弱' : '强'); pos(); }
        });
        key(g, function () { qr(s[1][i] === '强' ? '弱' : '强'); pos(); });
      });
      $$('.jia').forEach(function (g) { function f() { if (s[1]) set(s[1][0] + (s[1][1] === g.dataset.a ? '' : g.dataset.a)); } g.addEventListener('click', f); key(g, f); });
    }
    function pos() { $$('.ba').forEach(function (g, i) { if (!g.classList.contains('na')) g.style.transform = 'translate(' + (i ? 332 : 28) + 'px,' + (s[1][i] === '强' ? 48 : 184) + 'px)'; }); }
    function build() {
      built = s[0];
      $('.t').innerHTML = api.tabs(TAB.map(function (t) { return t.t; }), s[0], 'data-j');
      $('.gt-wen').textContent = TAB[s[0]].w;
      $('.h').innerHTML = '<svg viewBox="0 0 360 270" role="group" aria-label="' + TAB[s[0]].t + '">' + tu(s[0]) + '</svg>'; bind();
    }
    function draw() {
      if (built !== s[0]) build();
      var k = s[1], R, c = '', svg = $('.h svg');
      if (s[0] === 0) {
        var z = zi(k); R = z.R;
        $$('.guo').forEach(function (g, i) { g.classList.toggle('you', i < z.n); });
        c = 'a' + ('吉强远凶'.indexOf(z.a || '无') + 1) + (k ? ' has' : '');
        if (z.n) { var q = GUO[Math.min(5, z.n)]; $('.hua').setAttribute('transform', 'translate(' + q[0] + ' ' + (q[1] - 16) + ')'); }
        $$('.jia').forEach(function (g) { g.setAttribute('aria-pressed', k[1] === g.dataset.a); });
      } else if (s[0] === 1) {
        R = nu(k); R = [R[0], R[1], [R[2]], R[3]];
        c = { 强弱: 'n0', 弱强: 'n1', 强强: 'n2', 弱弱: 'n3' }[k.slice(0, 2)] + (k[2] ? ' pao' : '');
        pos();
        $('.sheng').setAttribute('d', k[2] ? '' : { n0: 'M153 153Q172 176 228 154', n1: 'M116 169L196 124', n2: 'M138 153Q158 172 196 142', n3: 'M136 169Q160 190 212 164' }[c]);
      } else { R = DAN[s[0]][k]; R = [R[0], R[1], [R[2]], R[3]]; c = k ? 'k' + KE[s[0]].indexOf(k) : ''; }
      svg.setAttribute('class', 's' + s[0] + ' ' + c + (moved ? '' : ' hint'));
      $$('.tl').forEach(function (g) { g.setAttribute('aria-pressed', on(g.dataset.k)); g.querySelector('.tuo').style.transform = base(g.dataset.k, 0, 0); });
      $('.gt-jie').innerHTML = '<b class="' + R[3] + '">' + R[0] + '</b><p>' + R[1] + '</p>';
      if (R[2].join() !== last) { last = R[2].join(); api.light(R[2]); }
    }
    el.addEventListener('click', function (ev) { var t = ev.target.closest('[data-j]'); if (t) go([+t.dataset.j, TAB[t.dataset.j].k]); });
    function go(v) { s = v.slice(); draw(); }
    draw();
    return { go: go };
  }

  function test(ok, text) {
    WU.forEach(function (x, i) { ok(text['045-001'].indexOf(i ? x + HAN[i + 1] : '水宫一数') >= 0, x + '数'); ['', '吉', '强', '远', '凶'].forEach(function (a) { var z = zi(x + a); ok(z.n === i + 1 && z.R[2].every(function (k) { return ju[k]; }), x + a); }); });
    Object.keys(ju).forEach(function (k) { var g = ju[k].go, a = g[0] === 0 ? zi(g[1]).R[2] : g[0] === 1 ? [nu(g[1])[2]] : [DAN[g[0]][g[1]][2]]; ok(a.indexOf(k) >= 0, k + ' 去处'); });
    [2, 3].forEach(function (n) { KE[n].forEach(function (k) { ok(DAN[n][k], n + k); }); });
  }
  G.def('045', { zhi: '子女先由星定个数，再看吉凶是添是减。', ju: ju, init: init, test: test });
})();
