/* 013 缠度倒限直指 · 主星在谁家
   限走到土度，先找土星今在哪家：在木家受克，屋里灯灭；在火家受生，灯亮。再看屋里还来了谁。
   s = { tab, zhu, v }：zhu 限度主；v 题一是主星所在之家，题二三是进屋的星（''没有），题四是缠日的星。 */
(function () {
  'use strict';
  var G = window.GJT, WU = '木火土金水';
  var SU = { 木: '角斗奎井', 火: '尾室觜翼', 土: '氐女胃柳', 金: '亢牛娄鬼', 水: '箕壁参轸' };
  function bei(m, x) { for (var k in m) if (m[k] === x) return k; }
  function sha(z) { return bei(G.KE, z); }
  function mu(z) { return bei(G.SHENG, z); }
  function wx(k) { return { 气: '木', 罗: '火', 计: '土', 孛: '水' }[k[0]] || k[0]; }

  /* 句：[段, 引文]。x 受克，f 受生；j 屋里来了谁能解，无 是没来；li 例外；h 受生时谁减力、谁添福 */
  var B = {
    土: { x: [1, '或土起值克，乃缠角斗井奎四木度，则凶'], f: [1, '或土起逢生，乃缠尾室觜翼四火度，则吉'], li: '水当令，或煞正生旺的月份，仍解不开。',
      j: { 无: [2, '若土木所缠二度中，有金气计火罗可解'], 金: [2, '若会金解，则是土生金'], 气: [2, '若会木气同行，则是二煞不攻一'], 计: [2, '或土计同缠，则是煞不攻二'], 火罗: [2, '或逢火罗，则是泄木而生火，助土为吉'] },
      h: { 无: [4, '又如土缠火，火缠土，限至土度，必发'], 水孛: [4, '火遇水孛，受克，土遇水孛，则相敌'], 金: [4, '火金战争，土金泄气'], 计: [4, '土遇计为主奴同会'], 罗: [4, '二母争权也'], 木气: [4, '火会木气则福厚', 1] } },
    木: { x: [6, '且如木缠金，金缠水，限至木度，必死'], f: [8, '又如木缠水，水缠木，限至木水必发'], li: '火罗要在夏月、落在金度才解；跟木挤在一处，反把木烧了，叫灰飞烟灭。',
      j: { 无: [6, '若有火罗水孛气星，在金木二度中可解'], 火罗: [6, '但得夏月火罗犯金度，可解'], 水孛: [6, '水孛解则金生水，水生木'], 气: [6, '气解，则是一煞不攻二'] },
      h: { 无: [8, '倘水木二度中，犯土计火罗气孛者减力'], 土计: [8, '如木会土计，则相敌'], 火罗: [8, '如木会火罗为泄气'], 气: [8, '如木见气，谓主奴同舍'], 孛: [8, '水孛同缠，乃二母争权'], 金: [8, '得水金相生，其福倍增', 1] } },
    金: { x: [10, '且如金缠火，火缠金，限至金度，必死'], f: [12, '又如金缠土，土缠金，限至金度必发'], li: '四五月火罗生旺，仍解不开。',
      j: { 无: [10, '若有土计水孛罗，在金火二度中，可解'], 土计: [10, '土计解，则是泄火生金'], 水孛: [10, '水孛解，则是金生水，水克火'], 罗: [10, '罗解则是二煞不攻一，或罗伤金度亦死'] },
      h: { 无: [12, '或金土二度中，犯木气水孛计者，减力'], 木气: [12, '土见木气则受制，金见木气则抗摘'], 水孛: [12, '金见水孛，乃泄气；土见水孛为战争'], 计: [12, '如金见计土同行，谓二母争权，乃姑息太过'] } },
    火: { x: [14, '且如火缠水，水缠火，限至火度，必死'], f: [16, '又如火缠木，木缠火，限至火度必发'], li: '七八月和冬令，仍解不开。',
      j: { 无: [14, '有木气孛罗土计，在火水二度中，可解'], 木气: [14, '木气解，则是泄水生火'], 孛: [14, '孛解，则二煞不攻一'], 罗: [14, '罗解则是一煞不攻二'], 土计: [14, '土计解，则是土克水'] },
      h: { 无: [16, '有土计金罗气，在火木二度者，则减力'], 土计: [16, '如火见土计，为泄气'], 金: [16, '火会金而相克，木会金则受制'], 罗: [16, '火遇罗，则谓主奴同舍'], 气: [16, '木遇气，则二恩不为恩'], 水孛: [16, '如遇水孛，展转相生，其福最厚', 1] } },
    水: { x: [18, '且如水缠土，土缠水，限至水度必死'], f: [21, '又如水缠金，金缠水，限至水度必发'], li: '土得令，或有生助，仍解不开。',
      j: { 无: [19, '在水土二度中，可解'], 金: [19, '金解，泄土生水'], 孛: [19, '孛解，一煞不攻二'], 木气: [19, '木气解，则是水生木，木克土'], 计: [19, '计解，二煞不攻一'] },
      h: { 无: [21, '有火罗木气孛在水金二度者，减力'], 火罗: [21, '水会火罗则相敌，金会火罗而相战'], 木气: [21, '水见木气乃泄气，金见木气为仇怒'], 孛: [21, '水会孛，谓主奴同舍'], 土计: [22, '水金会土计，获福无量', 1] } }
  };
  var RI = {   // 四日度：宿、宫、宫主五行
    屋: [['虚', '子', '土'], ['房', '卯', '火'], ['星', '午', '日'], ['昴', '酉', '金']],
    木: { 虚: -1, 星: -1, 房: 1, s: '虚在子宫属土，木来就克；房在卯宫属火，木来就生。', q: [[24, '限至星虚二度必死'], [26, '限至房度必发']] },
    火: { 昴: -1, 虚: 1, s: '昴在酉宫属金，火来就克；虚在子宫属土，火来就生。', q: [[28, '限至昴度必死'], [30, '限至虚度必发']] },
    水: { 房: -1, 星: 1, 昴: 1, s: '房在卯宫属火，水来就克。到星、昴两度，书里说发。', q: [[33, '限至房度，必死'], [35, '限至星昴度，必发']] }
  };
  var ju = { qu: { at: '013-001', q: '只取目今某岁行到某限某度下', go: [0, '土', '土'] } };
  function P(n) { return '013-' + ('00' + n).slice(-3); }
  Object.keys(B).forEach(function (z) {
    var b = B[z];
    ju[z + 'x'] = { at: P(b.x[0]), q: b.x[1], go: [0, z, sha(z)] };
    if (z !== '土') ju[z + 'f'] = { at: P(b.f[0]), q: b.f[1], go: [0, z, mu(z)] };
    else ju.土f = { at: P(1), q: b.f[1], go: [0, '土', '火'] };
    ['j', 'h'].forEach(function (t) { Object.keys(b[t]).forEach(function (k) { ju[z + t + k] = { at: P(b[t][k][0]), q: b[t][k][1], go: [t === 'j' ? 1 : 2, z, k === '无' ? '' : k] }; }); });
  });
  '木火水'.split('').forEach(function (k) { RI[k].q.forEach(function (q, i) { ju['日' + k + i] = { at: P(q[0]), q: q[1], go: [3, '日', k] }; }); });

  var T = [
    { t: '主星在谁家', w: function (z) { return '限正走到' + z + '度。把' + z + '星拖进各家，看' + z + '度的灯是灭是亮。'; } },
    { t: '谁来解', w: function (z) { return z + '星困在' + sha(z) + '家受克。从下面拖一颗星进屋救它。'; } },
    { t: '谁减力', w: function (z) { return z + '星在' + mu(z) + '家受生，本来要发。拖一颗星进屋，看是添福还是减力。'; } },
    { t: '日度有四处', w: function () { return '把木、火、水拖到太阳边上，看四个日度哪家亮、哪家灭。'; } }
  ];
  /* 判：返回 b c s j，deng 灯：1 亮 0 平 -1 灭 */
  function duan(s) {
    var z = s.zhu, v = s.v, r, b = B[z], k, w;
    if (s.tab === 0) {
      r = G.rel(v, z);
      if (r === '克') return { deng: -1, c: 'bad', b: z + '困在' + v + '家，凶', s: v + '克' + z + '，主星先受了伤。限一走到' + z + '度，险就出来。', j: [z + 'x'] };
      if (r === '生') return { deng: 1, c: 'good', b: z + '住在' + v + '家，发', s: v + '生' + z + '，主星养足了力。限走到' + z + '度，就能发。', j: [z + 'f'] };
      return { deng: 0, c: '', b: r === '比' ? '在自己家' : '不在这两处', s: '这一篇只论受克、受生两头，' + z + '星' + (r === '比' ? '在本家' : '在' + v + '家') + '书里没写。', j: ['qu'] };
    }
    if (s.tab === 3) { r = RI[v]; return v ? { c: '', b: '日同' + v + '星，四处不一样', s: r.s, j: ['日' + v + 0, '日' + v + 1] } : { c: '', b: '都是日度', s: '虚、房、星、昴都归太阳管，可各自坐在不同的宫里。', j: [] }; }
    var y = s.tab === 1 ? sha(z) : mu(z);
    if (s.tab === 1) {
      if (!v) return { deng: -1, c: 'bad', b: y + '克' + z + '，没有救', s: '屋里只有它们两个。下面这几颗，书里说都能解。' , j: [z + 'j无'] };
      w = wx(v);
      k = w === y ? ['二煞不攻一', v + '和' + y + '同类，两个煞挤在一处，反倒不来打' + z + '。'] : w === z ? ['一煞不攻二', v + '和' + z + '同类，有人分担，一个煞顾不过来两头。'] :
        G.SHENG[y] === w ? ['泄煞生主', y + '去生' + w + '，' + w + '再来生' + z + '，克的力气转成了生。'] : G.SHENG[z] === w ? ['子来制煞', z + '生出' + w + '，' + w + '回头克' + y + '。'] : ['制煞', w + '直接克住' + y + '。'];
      return { deng: 1, c: 'good', b: k[0], s: k[1] + (z === '木' && v !== '火罗' ? '' : b.li), j: [z + 'j' + v] };
    }
    if (!v) return { deng: 1, c: 'good', b: y + '生' + z + '，要发', s: '母家养着它。再来一颗星，多半是搅局，少数能添福。', j: [z + 'h无'] };
    w = wx(v);
    if (b.h[v][2]) return { deng: 2, c: 'good', b: '福更厚', s: G.SHENG[w] === y ? w + '生' + y + '，' + y + '再生' + z + '，一路接着生下来。' : '书里说这样获福最多。', j: [z + 'h' + v] };
    k = w === y ? ['二母争权', v + '和' + y + '同类，两个都来当母，反成搅扰。' + (z === '金' ? '要是计单独来，书里又说福力尤佳。' : '')] : w === z ? ['主奴同舍', v + '是' + z + '的余奴，跟主挤在一屋，分了它的力。'] :
      G.SHENG[z] === w ? ['泄了主的气', z + '要去生' + w + '，力气漏掉了。'] : G.KE[w] === y ? ['母先受伤', w + '克' + y + '，生' + z + '的源头断了一半。'] : ['跟主相敌', w + '和' + z + '相克，屋里不安宁。'];
    return { deng: 0, c: '', b: k[0] + '，减力', s: k[1], j: [z + 'h' + v] };
  }

  /* ---------- 画 ---------- */
  function X(i) { return 40 + i * 70; }
  function wu(x, k, big) {   // 一家：檐、柱、门里一盏灯
    return '<g class="cd-wu" data-h="' + k + '" transform="translate(' + x + ' 0)"><rect class="li" x="-27" y="52" width="54" height="72"/><path class="ding" d="M-35 54C-26 50 -22 42 -19 32H19C22 42 26 50 35 54Z"/><path class="zhu" d="M-27 54V124M27 54V124M-33 124H33"/>' +
      '<text class="ming" y="144">' + big + '</text></g>';
  }
  function star(k, cls, r) { return '<g class="gt-node wx-' + wx(k) + ' ' + cls + '" data-k="' + k + '"><circle class="hit0" r="26"/><circle r="' + (r || 19) + '"/><text' + (k.length > 1 ? ' class="er"' : '') + '>' + k + '</text></g>'; }

  function init(el, api) {
    var s = { tab: 0, zhu: '土', v: '木' }, last = '';
    s.v = '';   // 起局：主星还在自己门口
    el.innerHTML = '<div class="cd-tabs"></div><p class="gt-wen"></p><svg class="hint" viewBox="0 0 360 264" role="group" aria-label="主星在谁家">' + api.DEFS + '<rect class="cd-di" width="360" height="206" rx="8"/><g class="cd-jing"></g><g class="cd-xing"></g><g class="cd-xuan"></g></svg><div class="gt-jie" aria-live="polite"></div>';
    var $ = function (q) { return el.querySelector(q); }, $$ = function (q) { return [].slice.call(el.querySelectorAll(q)); }, svg = $('svg');
    function mv(g, x, y) { g.style.transform = 'translate(' + x + 'px,' + y + 'px)'; }
    function kit() { return s.tab === 3 ? ['木', '火', '水'] : Object.keys(B[s.zhu][s.tab === 1 ? 'j' : 'h']).slice(1); }
    function home(k) { var a = kit(), i = a.indexOf(k); return [180 + (i - (a.length - 1) / 2) * 62, s.tab === 3 ? 234 : 184]; }

    function build() {
      var h = '', g = '', z = s.zhu, y = s.tab === 1 ? sha(z) : mu(z);
      $('.cd-tabs').innerHTML = api.tabs(T.map(function (x) { return x.t; }), s.tab, 'data-j');
      svg.setAttribute('data-t', s.tab);
      if (s.tab === 0) {
        h = WU.split('').map(function (k, i) { return wu(X(i), k, k + '度'); }).join('') + '<path class="cd-xian"/><g class="cd-ren" style="transform:translate(' + X(WU.indexOf(z)) + 'px,0)"><path d="M0 152V160M-6 160H6M-6 184H6M-6 160C-16 165 -16 179 -6 184M6 160C16 165 16 179 6 184"/><text y="172">限</text></g>';
        g = star(z, 'tuo0', 20);
      } else if (s.tab === 3) {
        h = '<circle class="cd-wei" cx="222" cy="34" r="19"/>' + RI.屋.map(function (w, i) { return '<g class="cd-riwu" data-r="' + w[0] + '" transform="translate(' + (54 + i * 84) + ' 46) scale(.86)"><rect class="li" x="-27" y="52" width="54" height="72"/><path class="ding" d="M-35 54C-26 50 -22 42 -19 32H19C22 42 26 50 35 54Z"/><path class="zhu" d="M-27 54V124M27 54V124"/><text class="xiu" y="80">' + w[0] + '</text><text class="jg" y="106"></text></g><text class="ming" x="' + (54 + i * 84) + '" y="164">' + w[1] + '宫' + (w[2] === '日' ? '' : '属' + w[2]) + '</text>'; }).join('');
        g = '<g class="gt-node cd-ri" style="transform:translate(160px,34px)"><circle r="22"/><text>日</text></g>' + kit().map(function (k) { return star(k, 'tuo0'); }).join('');
      } else {
        h = '<path class="cd-da" d="M58 150V48M302 150V48M34 52C60 46 74 32 80 14H280C286 32 300 46 326 52ZM46 150H314"/><rect class="cd-li" x="59" y="53" width="242" height="96"/><text class="ming" x="180" y="34">' + y + '家</text><circle class="cd-wei" cx="180" cy="122" r="20"/><g class="cd-lk"></g>';
        g = star(y, 'zhu0', 22) + star(z, 'zhu1', 22) + kit().map(function (k) { return star(k, 'tuo0'); }).join('');
      }
      $('.cd-jing').innerHTML = h; $('.cd-xing').innerHTML = g;
      $('.cd-xuan').innerHTML = s.tab === 3 ? '' : '<text class="tou" x="40" y="240">限走到</text>' + WU.split('').map(function (k, i) { return '<g data-z="' + k + '" class="wx-' + k + (k === z ? ' on' : '') + '" role="button" tabindex="0" aria-pressed="' + (k === z) + '"><rect class="hit" x="' + (76 + i * 54) + '" y="218" width="54" height="44"/><text x="' + (103 + i * 54) + '" y="240">' + k + '度</text><path d="M' + (88 + i * 54) + ' 256h30"/></g>'; }).join('');
      if (s.tab === 1 || s.tab === 2) { mv($('.zhu0'), 104, 92); mv($('.zhu1'), 256, 92); }
      $$('.tuo0').forEach(bind);
      last = s.tab + s.zhu;
    }
    function spot(k) {   // 这颗现在该在哪
      if (s.tab === 0) return s.v ? [X(WU.indexOf(s.v)), 90] : [X(WU.indexOf(s.zhu)), 90];
      if (s.v === k) return s.tab === 3 ? [222, 34] : [180, 122];
      return home(k);
    }
    function lk(r) {   // 屋里的线
      var z = s.zhu, y = s.tab === 1 ? sha(z) : mu(z), P = { x: 104, y: 92, r: 22 }, Q = { x: 256, y: 92, r: 22 }, H = { x: 180, y: 122, r: 19 }, h = '', w = s.v && wx(s.v);
      if (!w) return api.link(P, Q, { kind: s.tab === 1 ? 'ke' : 'sheng' });
      h = api.link(P, Q, { kind: s.tab === 1 ? 'ke' : r.deng ? 'sheng' : 'dong', off: s.tab === 1, bend: 24 });
      if (w !== y && w !== z) [[y, P], [z, Q]].forEach(function (t) {
        var e = G.rel(w, t[0]);
        h += e === '克' ? api.link(H, t[1], { kind: 'ke' }) : e === '生' ? api.link(H, t[1], { kind: 'sheng' }) : e === '受生' ? api.link(t[1], H, { kind: 'sheng' }) : api.link(t[1], H, { kind: 'ke' });
      });
      return h;
    }
    function draw(hold) {
      if (last !== s.tab + s.zhu) { build(); svg.getBoundingClientRect(); }
      var r = s.tab === 0 && !s.v ? { deng: 0, c: '', b: '先找' + s.zhu + '星', s: s.zhu + '度归' + s.zhu + '星管：' + SU[s.zhu].split('').join('、') + '四宿。度好不好，看它的主星今在谁家。', j: ['qu'] } : duan(s);
      $('.gt-wen').textContent = T[s.tab].w(s.zhu);
      $$('.tuo0').forEach(function (g) { var k = g.getAttribute('data-k'), q = spot(k); g.classList.toggle('jin', s.tab > 0 && s.v === k); if (hold !== k) mv(g, q[0], q[1]); g.setAttribute('aria-label', k + '星' + (s.v === k ? '，已进屋' : '')); });
      if (s.tab === 0) {
        $$('.cd-wu').forEach(function (g) { var k = g.getAttribute('data-h'); g.setAttribute('class', 'cd-wu' + (k === s.zhu ? ' zi' + (r.deng > 0 ? ' liang' : r.deng < 0 ? ' mie' : '') : k === s.v ? ' ke' : '')); });
        $('.cd-ren').setAttribute('class', 'cd-ren' + (r.deng > 0 ? ' liang' : r.deng < 0 ? ' mie' : ''));
        var a = X(WU.indexOf(s.v || s.zhu)), b = X(WU.indexOf(s.zhu));
        $('.cd-xian').setAttribute('d', r.deng ? api.arrow(a, 112, b, 148, 14, 24, a < b ? -46 : 46).d : 'M0 0'); $('.cd-xian').setAttribute('marker-end', r.deng ? 'url(#gt-' + (r.deng > 0 ? 'sheng' : 'ke') + ')' : ''); $('.cd-xian').setAttribute('class', 'cd-xian ' + (r.deng > 0 ? 'liang' : 'mie'));
      } else if (s.tab === 3) {
        $$('.cd-riwu').forEach(function (g) { var k = g.getAttribute('data-r'), v = s.v ? RI[s.v][k] || 0 : 0; g.setAttribute('class', 'cd-riwu' + (v > 0 ? ' liang' : v < 0 ? ' mie' : '')); g.querySelector('.jg').textContent = !s.v ? '' : v > 0 ? '发' : v < 0 ? '凶' : '未写'; });
      } else {
        $('.cd-lk').innerHTML = lk(r);
        $('.cd-li').setAttribute('class', 'cd-li' + (r.deng > 1 ? ' liang hou' : r.deng > 0 ? ' liang' : r.deng < 0 ? ' mie' : ''));
        $('.zhu1').classList.toggle('is-shang', r.deng < 0);
      }
      $('.gt-jie').innerHTML = '<b class="' + r.c + '">' + r.b + '</b><p>' + r.s + '</p>';
      api.light(r.j);
    }
    function touch() { svg.classList.remove('hint'); }
    function bind(g) {
      var k = g.getAttribute('data-k'), d, far, q0;
      g.setAttribute('role', 'button'); g.setAttribute('tabindex', 0);
      function tap() { if (s.tab === 0) s.v = WU[(WU.indexOf(s.v || s.zhu) + 1) % 5]; else s.v = s.v === k ? '' : k; draw(); }
      api.drag(g, {
        start: function (p) { touch(); q0 = spot(k); d = [q0[0] - p.x, q0[1] - p.y]; far = 0; g.classList.add('na'); g.parentNode.lastChild !== g && [].slice.call(g.parentNode.children).forEach(function (o) { if (o !== g) g.parentNode.insertBefore(o, g); }); },
        move: function (p) {
          var x = Math.max(20, Math.min(340, p.x + d[0])), y = Math.max(20, Math.min(244, p.y + d[1]));
          far = Math.max(far, Math.hypot(x - q0[0], y - q0[1])); if (far < 5) return;
          mv(g, x, y);
          if (s.tab === 0) { var n = WU[Math.max(0, Math.min(4, Math.round((x - 40) / 70)))]; if (n !== s.v) { s.v = n; draw(k); } }
          else { var inn = y < (s.tab === 3 ? 80 : 152); if (inn !== (s.v === k)) { s.v = inn ? k : ''; draw(k); } }
        },
        end: function () { g.classList.remove('na'); if (far < 5) tap(); else draw(); }
      });
      g.addEventListener('keydown', function (ev) { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); touch(); tap(); } });
    }
    function pick(ev) { var b = ev.target.closest('[data-z]'); if (b) { touch(); s.zhu = b.getAttribute('data-z'); s.v = ''; draw(); } }
    $('.cd-xuan').addEventListener('click', pick);
    $('.cd-xuan').addEventListener('keydown', function (ev) { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); pick(ev); } });
    $('.cd-tabs').addEventListener('click', function (ev) { var b = ev.target.closest('[data-j]'); if (!b) return; var n = +b.getAttribute('data-j'); svg.classList.add('hint'); go([n, s.zhu === '日' ? '土' : s.zhu, '']); $('[data-j="' + n + '"]').focus({ preventScroll: true }); });
    function go(v) { s = { tab: v[0], zhu: v[1], v: v[2] }; draw(); }
    draw();
    return { go: go };
  }
  function test(ok) {
    Object.keys(ju).forEach(function (k) { var g = ju[k].go; ok(duan({ tab: g[0], zhu: g[1], v: g[2] }).j.indexOf(k) >= 0, k + ' 去了不亮'); });
    WU.split('').forEach(function (z) {
      ok(B[z].x[1].indexOf(sha(z)) >= 0 && B[z].f[1].indexOf(mu(z)) >= 0, z + ' 克生之家与原文');
      WU.split('').forEach(function (h) { var c = duan({ tab: 0, zhu: z, v: h }).c; ok(c === (h === sha(z) ? 'bad' : h === mu(z) ? 'good' : ''), z + h); });
      /* 书里点名的解法与推得的一致 */
      Object.keys(B[z].j).slice(1).forEach(function (k) {
        var b = duan({ tab: 1, zhu: z, v: k }).b, q = B[z].j[k][1];
        ok(!/二煞/.test(q) || b === '二煞不攻一', z + k + b); ok(!/煞不攻二/.test(q) || b === '一煞不攻二', z + k + b); ok(!/泄/.test(q) || b === '泄煞生主', z + k + b);
      });
      Object.keys(B[z].h).slice(1).forEach(function (k) {
        var b = duan({ tab: 2, zhu: z, v: k }).b, q = B[z].h[k][1];
        ok(!/主奴/.test(q) || /主奴/.test(b), z + k + b); ok(!/二母/.test(q) || /二母/.test(b), z + k + b); ok(!/福/.test(q) || /福/.test(b), z + k + b);
      });
    });
    '木火水'.split('').forEach(function (k) { RI.屋.forEach(function (w) { var v = RI[k][w[0]] || 0; if (w[2] === '日' || !v || w[0] === '昴' && k === '水') return; ok(G.rel(k, w[2]) === (v < 0 ? '克' : '生'), '日度 ' + w[0] + k); }); });
  }
  G.def('013', { zhi: '限走到哪度，先找那度的主星：在仇家受克就险，在母家受生就发。', ju: ju, init: init, test: test });
})();
