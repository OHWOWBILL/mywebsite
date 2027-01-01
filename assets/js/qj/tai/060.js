// kit: pan
/* 060 五星合格／忌格 · 归垣则合，入克宫则忌；再看宿、看同宫、看时令、看有没有人来救 */
(function () {
  'use strict';
  var G = window.GJT, Z = G.ZHI, WU = '木火土金水'.split('');
  var ju = {};
  function J(k, n, q, go) { ju[k] = { at: '060-' + ('00' + n).slice(-3), q: q, go: go }; return k; }

  /* ── 归垣：五颗星各有家。垣十宫、忌二十宫，都从宫主的生克来 */
  var YUAN = { 木: ['岁星居垣', 1, '木在寅亥二宫是'], 火: ['荧惑居垣', 7, '火在卯戌二宫是'], 土: ['镇星居垣', 17, '土在子丑二宫是'], 金: ['太白居垣', 26, '金在辰酉二宫是'], 水: ['辰星居垣', 40, '水在巳申二宫是'] };
  var JI = {
    木金: ['木入金乡', 67, '木在辰酉二宫是'], 木土: ['木入土室', 68, '木居子丑二宫是'], 火水: ['火居水地', 70, '火在巳申二宫是'], 火金: ['火到金乡', 74, '火居辰酉二宫是'],
    土木: ['土在木宫', 77, '土在寅亥二宫是'], 土水: ['土居水地', 80, '土在巳申二宫是'], 金火: ['金乘火位', 82, '卯戌二宫是'], 金木: ['金在木宫', 85, '金居寅亥二宫是'],
    水土: ['水居土室', 93, '水在子丑二宫是'], 水火: ['水乘火位', 91, '水在卯戌宫是']
  };
  WU.forEach(function (w) { J('y' + w, YUAN[w][1], YUAN[w][2], { t: 0, k: w, z: jia(w)[0] }); });
  Object.keys(JI).forEach(function (k) { J('j' + k, JI[k][1], JI[k][2], { t: 0, k: k[0], z: jia(k[1])[0] }); });
  J('jinwu', 86, '金在午宫是', { t: 0, k: '金', z: '午' });
  J('shuiwu', 48, '水星在午宫是', { t: 0, k: '水', z: '午' });
  J('rumiao', 61, '俱各入庙归垣', { t: 0, all: 1 });
  function jia(w) { return Z.split('').filter(function (z) { return G.GONG[z] === w; }); }
  function gong(s, z) {
    var g = G.GONG[z], r = G.rel(s, g);
    if (g === s) return { b: YUAN[s][0], c: 'good', s: z + '宫归' + s + '管，' + s + '回到自己家里。', j: ['y' + s] };
    if (s + z === '金午') return { b: '金居日分', c: 'bad', s: '午是太阳的宫。太阳属火，金到这里受克。', j: ['jinwu'], tong: 1 };
    if (s + z === '水午') return { b: '水名荣显', c: 'good', s: '午是太阳的宫。水星常跟着太阳走，书里把这一宫算作荣显。', j: ['shuiwu'], tong: 1 };
    if (JI[s + g] && (r === '受克' || r === '克')) return { b: JI[s + g][0], c: 'bad', s: z + '宫归' + g + '管，' + (r === '克' ? s + '要去克' + g + '，住着也费力。' : g + '来克' + s + '，住着就受伤。'), j: ['j' + s + g], tong: 1 };
    return { b: '没有立名', c: '', s: g === '日' || g === '月' ? z + '宫归' + g + '管，' + s + '到这里，书里没有单列一格。' : z + '宫归' + g + '管，和' + s + '相生，书里没有单列一格。', j: [] };
  }

  /* ── 升殿：宫里再分宿 */
  var DIAN = { 木: ['木星升殿', 2, '木缠角斗奎井四宿是'], 火: ['火星升殿', 8, '火缠尾室觜翼四宿'], 土: ['土星升殿', 18, '土缠女胃柳氐四宿是'], 金: ['金星升殿', 27, '金缠亢牛娄鬼四宿是'], 水: ['水星升殿', 41, '水缠箕壁参轸四宿是'] };
  var DU = {
    木辰角: ['木缠角宿', 6, '木在辰宫，缠角度是', 1], 木辰亢: ['木触金龙', 65, '木在辰宫亢度者是', 0], 木子危: ['木打宝瓶', 64, '木在子宫危女度是', 0], 木子女: 0,
    火亥室: ['火照天门', 9, '火在亥宫缠室度是', 1], 火酉胃: ['火烧牛角', 71, '火在酉宫胃度者是', 0], 土子虚: ['土好宝瓶', 19, '土星在子宫虚度是', 1], 土辰亢: ['土归郑国', 25, '土星在辰宫亢度是', 1],
    土巳轸: ['土埋双女', 76, '土在巳宫轸度者是', 0], 金未鬼: ['金缠鬼宿', 30, '金星入未宫鬼度是', 1], 金寅箕: ['金嫌人马', 81, '金在寅宫箕度者是', 0], 水子虚: ['水清宝瓶', 49, '水在子宫虚度是', 1],
    水戌娄: ['水泛白羊', 90, '水在戌宫娄胃度者是', 0], 水戌胃: 0
  };
  DU.木子女 = DU.木子危; DU.水戌胃 = DU.水戌娄;
  var DIANXIU = { 木: '斗', 火: '尾', 土: '女', 金: '牛', 水: '参' };
  WU.forEach(function (w) { J('d' + w, DIAN[w][1], DIAN[w][2], { t: 1, k: w, x: DIANXIU[w] }); });
  Object.keys(DU).forEach(function (k) { if (k !== '木子女' && k !== '水戌胃') J('x' + k, DU[k][1], DU[k][2], { t: 1, k: k[0], z: k[1], x: k[2] }); });
  function du(s, z, x) {
    var g = gong(s, z), zi = G.xing.xiuZhu(x), d = DU[s + z + x], dk = d && (ju['x' + s + z + x] ? 'x' + s + z + x : s === '木' ? 'x木子危' : 'x水戌娄');
    var dian = zi === s, shuo = z + '宫归' + G.GONG[z] + '管，' + x + '宿归' + zi + '管。', j = [];
    if (d) j.push(dk);
    if (dian) j.push('d' + s);
    if (d) return { b: d[0], c: d[3] ? 'good' : 'bad', s: shuo + (dian ? (g.c === 'bad' ? '宫是别人的，宿却是自家的，仍算升殿。' : '停在自家的宿上，也算升殿。') : d[3] ? '书里单把这一宿挑出来说好。' : zi === '金' && s === '木' ? '外头是金，里头还是金，碰个正着。' : '书里单把这一宿挑出来说忌。'), j: j };
    if (dian) return { b: DIAN[s][0], c: 'good', s: shuo + (g.c === 'bad' ? '单看宫是' + g.b + '，看宿却回了家，两句并存。' : '停在自家的宿上，叫升殿。'), j: j.concat(g.c === 'bad' ? g.j : []) };
    return { b: g.b, c: g.c, s: shuo + (g.c ? '宿上没有回家，还是照宫来断。' : '两头都没有立名。'), j: g.j };
  }

  /* ── 同宫：相克则忌，落在其中一家的地盘上，有几处翻过来 */
  var HUI = {
    金木辰: ['金木逢龙', 39, '金木二星，同在辰宫角亢度是', 1, '本来相克。辰是金的家，宫里又有木的角宿，各有落脚处。'],
    土水子: ['土宜见水', 22, '土水二星同在子宫是', 1, '本来相克。子宫归土，又是水旺的地方，两边都不吃亏。'],
    土水亥: ['水土朝北', 44, '水土二星，同在亥子二宫是', 1, '本来相克。亥子在北方，水到这里有力，不怕土。'],
    土水申: ['水土相会', 45, '水土二星，同在申宫是', 1, '本来相克。申是水的家，水在家里不怕土。'],
    金水巳: ['金水会蛇', 37, '金水同会巳宫轸度是', 1, '金生水，巳又是水的家。要停在轸宿才算。'],
    金水辰: ['水润金明', 46, '金水同在辰宫是', 1, '金生水，辰又是金的家。'],
    火土丑: ['土荧相会', 23, '土火二星，同在丑宫是', 1, '火生土，丑又是土的家。'],
    火土酉: ['火土骑牛', 16, '火土二星，同在酉丑二宫是', 1, '火生土。酉宫叫金牛，所以说骑牛。'],
    火土辰: ['火土昼逢', 15, '火土二星，在辰酉二宫是，喜昼生', 1, '火生土。白天生的更合。'],
    火金午: ['金火同居', 87, '金火同在午宫是', 0, '火克金。午是太阳的宫，火气更重。'],
    火金寅: ['金愁见火', 89, '金火同在寅宫是', 0, '火克金。寅属木，木又去生火。'],
    木土: ['木土相克', 69, '木星遇土同宫是', 0, '木克土，挤在一宫就打起来。'],
    火金: ['火金交战', 72, '火金相克之故', 0, '火克金，挤在一宫就打起来。'],
    土水: ['土水相激', 79, '土克水之故', 0, '土克水，挤在一宫就打起来。换到亥、子、申再看。'],
    金木: ['金木共缠', 88, '金木同宫度，相克之故', 0, '金克木，挤在一宫就打起来。换到辰宫再看。'],
    火水: ['水火同步', 94, '水火相克之故', 0, '水克火，挤在一宫就打起来。'],
    金水: ['金水会合', 35, '金水二星同宫是', 1, '金生水，同宫就顺。']
  };
  var HU = { 金木: '午', 火土: '酉', 火金: '未', 木土: '未', 土水: '午', 火水: '未', 金水: '未' };
  Object.keys(HUI).forEach(function (k) { J('h' + k, HUI[k][1], HUI[k][2], { t: 2, a: k[0], b: k[1], z: k[2] || HU[k] }); });
  function pair(a, b) { return WU.indexOf(a) < WU.indexOf(b) ? (a + b).replace('木金', '金木') : (b + a).replace('木金', '金木'); }
  function hui(a, b, z) {
    var p = pair(a, b), k = HUI[p + z] ? p + z : p, h = HUI[k];
    if (h) return { b: h[0], c: h[3] ? 'good' : 'bad', s: h[4], j: ['h' + k], tong: 1, p: p };
    return { b: '同宫相生', c: '', s: a + '和' + b + '相生，这一宫书里没有单列一格。', j: [], p: p };
  }

  /* ── 得时：同一对星，换个季节 */
  var JIE = '春夏秋冬';
  var SHI = {
    火土: ['火土高强', 14, '夏生火炎土燥，余月昼夜皆吉', { 夏: '夏天本来就热，火再添一把，土要烤焦。' }, '火生土。不在夏天，就不会太燥。'],
    土金: ['土金坚实', 24, '秋冬土运金寒，余月皆妙', { 秋: '天凉下来，土不厚，金也发冷。', 冬: '天寒地冻，土和金都没有暖气。' }, '土生金，天气又暖，生得出来。'],
    金水: ['金水相涵', 34, '冬生金寒水冷，余时昼夜皆吉', { 冬: '金和水本来就冷，冬天生更冷。' }, '金生水。不在冬天，就不会太冷。'],
    木火: ['木火文明', 3, '冬春月生，无分昼夜为妙', {}, '天还冷，木能发火取暖，所以妙。']
  };
  Object.keys(SHI).forEach(function (k) { J('s' + k, SHI[k][1], SHI[k][2], { t: 3, p: k, m: k === '木火' ? 2 : k === '火土' ? 5 : k === '土金' ? 8 : 0 }); });
  var RI = { 木: ['青龙扶砚', 53, '寅卯月生木日同宫是'], 火: ['朱雀衔符', 54, '巳午月生，火日同宫是'], 土: ['勾陈镇殿', 55, '辰戌丑未月生，土日同宫是'], 金: ['白虎从驾', 56, '申酉月生，金日同宫是'], 水: ['玄武持旌', 57, '亥子月生，水日同宫是'] };
  WU.forEach(function (w) { J('r' + w, RI[w][1], RI[w][2], { t: 3, p: '日', m: Z.split('').findIndex(function (z) { return G.ZWX[z] === w && z !== '丑'; }) }); });
  function jieOf(m) { return JIE[Math.floor(((m + 10) % 12) / 3)]; }          // 寅卯辰为春
  function shi(p, m) {
    var q = jieOf(m);
    if (p === '日') { var w = G.ZWX[Z[m]]; return { b: RI[w][0], c: 'good', s: Z[m] + '月' + w + '当令，陪着太阳的就要是' + w + '。换一个月，就换一颗星。', j: ['r' + w], w: w }; }
    var t = SHI[p], bad = t[3][q], wu = p === '木火' && '夏秋'.indexOf(q) >= 0;
    return wu ? { b: '书里没写', c: '', s: '只说冬春月生为妙，' + q + '天生的没有提。', j: ['s' + p] }
      : { b: bad ? t[0] + '，不合时' : t[0], c: bad ? 'bad' : 'good', s: bad || t[4], j: ['s' + p], tong: 1 };
  }

  /* ── 有救 */
  var JIU = {
    水: { z: '卯', w: '水到了火家。把日拖进卯宫，再换金进去比一比。', o: { 日: ['有太阳在则吉', 92, '有太阳在则吉', 1, '太阳来了，水有依靠，反而算吉。'], 金: ['更怕', 91, '又怕逢金', 0, '金生水，水更盛，和火争得更凶。'] } },
    木: { z: '辰', w: '木到了金家。把罗拖进辰宫，看金还凶不凶。', o: { 罗: ['有罗解救', 66, '有罗星能解救', 1, '罗属火，火去制金，木就松了口气。'] } },
    金: { z: '寅', w: '金到了木家。把土拖进寅宫，给它添个靠山。', o: { 土: ['有土为祥', 83, '有土星为祥', 1, '土生金，金有了靠山，就站得住。'] } },
    土: { z: '寅', w: '土到了木家。把气拖进寅宫，看看书里怎么说。', o: { 气: ['有气则吉', 78, '有气星解则吉', 1, '气也属木，却能解土的围。书里只给了结论，没有讲理由。'] } }
  };
  Object.keys(JIU).forEach(function (k) { Object.keys(JIU[k].o).forEach(function (o) { J('q' + k + o, JIU[k].o[o][1], JIU[k].o[o][2], { t: 4, k: k, o: o }); }); });
  function jiu(k, h) {
    if (!h.length) { var r = gong(k, JIU[k].z); return { b: r.b, c: 'bad', s: r.s, j: r.j, tong: 1 }; }
    if (h.length > 1) return { b: '一救一怕', c: '', s: '两颗都在，书里没有说听谁的。', j: h.map(function (o) { return 'q' + k + o; }) };
    var t = JIU[k].o[h[0]];
    return { b: t[0], c: t[3] ? 'good' : 'bad', s: t[4], j: ['q' + k + h[0]], tong: h[0] !== '气' };
  }

  /* ───── 台面 ───── */
  function pick(a, cur, cls) { return '<div class="wx-xuan">' + a.map(function (k) { return '<button type="button" data-p="' + k + '" aria-pressed="' + (k === cur) + '"' + (cls ? ' class="wx-' + k + '"' : '') + '>' + (k === '日' ? '日与令星' : k) + '</button>'; }).join('') + '</div>'; }
  function onPick(host, fn) { host.addEventListener('click', function (e) { var b = e.target.closest('[data-p]'); if (!b) return; host.querySelectorAll('[data-p]').forEach(function (x) { x.setAttribute('aria-pressed', x === b); }); fn(b.getAttribute('data-p')); }); }
  function press(host, k) { host.querySelectorAll('[data-p]').forEach(function (x) { x.setAttribute('aria-pressed', x.getAttribute('data-p') === k); }); }

  var TI = [
    { t: '归垣', w: '五颗星都走错了门。把木拖回寅或亥，再送别的回家。', make: function (host, api, say) {
      var cuo = { 木: '酉', 火: '申', 土: '亥', 金: '卯', 水: '丑' }, last = '木';
      var P = api.pan(host, { stars: cuo, lord: true, drag: true, hint: '木', onChange: function (S) { WU.forEach(function (k) { if (S.at[k] !== old[k]) last = k; }); draw(); } }), old = P.get().at;
      function draw() {
        var at = P.get().at, m = {}, n = 0; old = at;
        WU.forEach(function (k) { var c = gong(k, at[k]).c; if (G.GONG[at[k]] === k) n++; if (c === 'bad') m[at[k]] = 'bad'; else if (c && !m[at[k]]) m[at[k]] = 'good'; });
        P.mark(m).center(n === 5 ? ['入庙', '五星都在家'] : [n + '／5', '在家']);
        var r = gong(last, at[last]);
        if (n === 5) r = { b: '五星入庙', c: 'good', s: '木火土金水都回了自己的宫。合格就是这么来的。', j: ['rumiao'] };
        say(r);
      }
      draw();
      return { go: function (v) { var a = {}; if (v.all) WU.forEach(function (w) { a[w] = jia(w)[0]; }); else { a[v.k] = v.z; last = v.k; } P.set({ at: a }); draw(); } };
    } },
    { t: '升殿', w: '木在辰宫亢宿，正碰着金。往旁边挪到角宿，看看。', make: function (host, api, say) {
      var k = '木', KAI = { 木: '辰亢', 火: '酉胃', 土: '巳轸', 金: '寅箕', 水: '戌娄' };
      host.innerHTML = '<div></div>' + pick(WU, k, 1);
      var P = api.pan(host.firstChild, { stars: { 木: '辰亢' }, xiu: true, lord: true, drag: true, hint: '木', onChange: draw });
      function draw() {
        var S = P.get(), z = S.at[k], x = S.xiu[k], r = du(k, z, x), m = {}; m[z] = r.c || 'on';
        P.mark(m).center([x + '宿', { t: '归' + G.xing.xiuZhu(x) + '管', cls: '' }]);
        P.svg.querySelectorAll('[data-xiu]').forEach(function (t) { t.classList.toggle('wx-jia', G.xing.xiuZhu(t.getAttribute('data-xiu')) === k); });
        say(r);
      }
      function huan(n, pos) { k = n; var s = {}; s[k] = pos || KAI[k]; P.set({ stars: s }); press(host, k); draw(); }
      onPick(host, huan); draw();
      return { go: function (v) { huan(v.k, v.z ? v.z + v.x : { 斗: '丑斗', 尾: '寅尾', 女: '子女', 牛: '丑牛', 参: '申参' }[v.x]); } };
    } },
    { t: '同宫', w: '把木拖去和金同宫，两个相克。再把这一对搬到辰宫。', make: function (host, api, say) {
      var last = '木', old, MING = ['金木逢龙', '水土朝北', '金水会蛇', '火土骑牛', '火金交战'];
      host.innerHTML = '<div></div>' + pick(MING, '');
      var P = api.pan(host.firstChild, { stars: { 木: '寅', 金: '午', 土: '子', 水: '申', 火: '戌' }, lord: true, drag: true, hint: '木', onChange: function (S) { WU.forEach(function (k) { if (S.at[k] !== old[k]) last = k; }); draw(); } });
      function draw() {
        var at = old = P.get().at, m = {}, L = [], best = null;
        WU.forEach(function (a, i) { WU.slice(i + 1).forEach(function (b) {
          if (at[a] !== at[b]) return;
          var r = hui(a, b, at[a]); m[at[a]] = m[at[a]] === 'bad' ? 'bad' : r.c || m[at[a]] || 'on';
          if (!best || a === last || b === last) best = r;
        }); });
        P.mark(m); press(host, best ? best.b : '');
        if (!best) { var z = at[last], g = gong(last, z); best = { b: '还没碰上', c: 'dim', s: last + '独自在' + z + '宫。拖一颗和它同宫。', j: [] }; }
        P.center(best.p ? [best.p[0] + best.p[1], { 生: '相生', 受生: '相生', 克: '相克', 受克: '相克' }[G.rel(best.p[0], best.p[1])]] : '');
        say(best);
      }
      function zou(a, b, z) { var s = {}; s[a] = s[b] = z; WU.forEach(function (k) { if (k !== a && k !== b && P.get().at[k] === z) s[k] = G.xing.step(z, 3 + WU.indexOf(k)); }); last = a; P.set({ at: s }); draw(); }
      onPick(host, function (n) { Object.keys(HUI).forEach(function (k) { if (HUI[k][0] === n) { var g = ju['h' + k].go; zou(g.a, g.b, g.z); } }); });
      draw();
      return { go: function (v) { zou(v.a, v.b, v.z); } };
    } },
    { t: '得时', w: '火土本来相生。拖外圈的圆点转到夏天，看它变不变。', make: function (host, api, say) {
      var p = '火土', m = 1, pos = 1;
      function pt(i, r) { var a = (i * 30 - 210) * Math.PI / 180; return [(r * Math.cos(a)).toFixed(1), (r * Math.sin(a)).toFixed(1)]; }   // i 自寅起
      function sec(i, n, a, b) { return 'M' + pt(i - .5, a) + 'L' + pt(i - .5, b) + 'A' + b + ' ' + b + ' 0 0 1 ' + pt(i + n - .5, b) + 'L' + pt(i + n - .5, a) + 'A' + a + ' ' + a + ' 0 0 0 ' + pt(i - .5, a) + 'Z'; }
      host.innerHTML = '<svg class="wx-shi" viewBox="-172 -172 344 344" role="group" aria-label="四季盘"><g class="ji">' + JIE.split('').map(function (q, i) { var c = pt(i * 3 + 1, 102); return '<path d="' + sec(i * 3, 3, 66, 136) + '"/><text x="' + c[0] + '" y="' + c[1] + '">' + q + '</text>'; }).join('') +
        '</g><circle class="gui" r="152"/>' + Z.split('').map(function (z, i) { var c = pt(i, 152); return '<circle class="ke" cx="' + c[0] + '" cy="' + c[1] + '" r="2.5"/>'; }).join('') +
        '<g class="er"></g><g class="na" role="button" tabindex="0" aria-label="生月，回车挪一月"><g><circle class="hit" r="26"/><circle class="d" r="17"/><text></text></g></g></svg>' + pick(Object.keys(SHI).concat('日'), p);
      var svg = host.firstChild, na = svg.querySelector('.na'), ji = svg.querySelectorAll('.ji path');
      na.classList.add('is-hint');
      function place() { var c = pt(pos, 152); na.setAttribute('transform', 'translate(' + c + ')'); }
      function draw() {
        var zi = (m + 2) % 12, r = shi(p, zi), a = p === '日' ? ['日', r.w] : p.split('');
        na.querySelector('text').textContent = Z[zi];
        ji.forEach(function (e, i) { e.setAttribute('class', i === Math.floor(m / 3) ? 'm-' + (r.c || 'on') : ''); });
        svg.querySelector('.er').innerHTML = a.map(function (k, i) { return '<g class="gt-node wx-' + (k === '日' ? '火' : k) + '" transform="translate(' + (i ? 23 : -23) + ' 0)"><circle r="19"/><text>' + k + '</text></g>'; }).join('') + (r.c === 'bad' ? '<path class="lie" d="M-5 -24L4 -8L-4 6L5 24"/>' : '');
        say(r);
      }
      function zou(n) { m = pos = (n + 12) % 12; place(); draw(); }
      api.drag(na, { start: function () { na.classList.remove('is-hint'); }, move: function (q) { pos = ((Math.atan2(q.y, q.x) * 180 / Math.PI + 210) / 30 + 24) % 12; place(); var n = Math.round(pos) % 12; if (n !== m) { m = n; draw(); } }, end: function () { zou(m); } });
      svg.querySelector('.ji').addEventListener('click', function (e) { var i = [].indexOf.call(ji, e.target.closest('path')); if (i >= 0) zou(i * 3 + 1); });
      na.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); zou(m + 1); } });
      onPick(host, function (k) { p = k; draw(); });
      place(); draw();
      return { go: function (v) { p = v.p; press(host, p); zou(v.m - 2); } };
    } },
    { t: '有救', w: JIU.水.w, make: function (host, api, say, wen) {
      var k = '水', PARK = ['午', '戌'];
      host.innerHTML = '<div></div>' + pick(Object.keys(JIU), k, 1);
      var P = api.pan(host.firstChild, { stars: { 水: '卯', 日: '午', 金: '戌' }, lord: true, drag: '日金', hint: '日', onChange: draw });
      function draw() {
        var at = P.get().at, z = JIU[k].z, h = Object.keys(JIU[k].o).filter(function (o) { return at[o] === z; }), r = jiu(k, h), m = {};
        m[z] = r.c || 'on'; P.mark(m).star(k, { cls: r.c === 'bad' ? 'is-shang' : 'is-zhu' }); say(r);
      }
      function huan(n, o) {
        k = n; var os = Object.keys(JIU[k].o), s = {}; s[k] = JIU[k].z; os.forEach(function (x, i) { s[x] = x === o ? JIU[k].z : PARK[i]; });
        P.set({ stars: s, drag: os }); P.star(); P.hint(o ? '' : os[0]); press(host, k); wen(JIU[k].w); draw();
      }
      onPick(host, function (n) { huan(n); }); draw();
      return { go: function (v) { huan(v.k, v.o); } };
    } }
  ];

  function init(el, api) {
    var cur = -1, inst;
    el.innerHTML = '<div class="t"></div><p class="gt-wen"></p><div class="wx-tu"></div><div class="gt-jie" aria-live="polite"></div>';
    var t = el.children[0], w = el.children[1], jie = el.children[3];
    function say(r) {
      jie.innerHTML = '<b class="' + (r.c || '') + '">' + r.b + '</b><p>' + r.s + (r.tong ? '<span class="gt-tong">通用</span>' : '') + '</p>';
      api.light(r.j.slice(0, 2));
    }
    function open(i) {
      cur = i; t.innerHTML = api.tabs(TI.map(function (x) { return x.t; }), i, 'data-t'); w.textContent = TI[i].w;
      var h = document.createElement('div'); h.className = 'wx-tu'; el.replaceChild(h, el.children[2]);
      inst = TI[i].make(h, api, say, function (s) { w.textContent = s; });
    }
    t.addEventListener('click', function (e) { var b = e.target.closest('[data-t]'); if (b) { open(+b.dataset.t); t.querySelector('[aria-selected=true]').focus({ preventScroll: true }); } });
    open(0);
    return { go: function (v) { if (cur !== v.t) open(v.t); inst.go(v); } };
  }

  function test(ok, text) {
    function ming(k, b) { ok(text[ju[k].at].indexOf(b) >= 0 || text[ju[k].at].indexOf(b.slice(0, 4)) >= 0, k + ' 格名「' + b + '」不在原段'); }
    WU.forEach(function (w) {
      ming('y' + w, YUAN[w][0]); ming('d' + w, DIAN[w][0]); ming('r' + w, RI[w][0]);
      jia(w).forEach(function (z) { ok(YUAN[w][2].indexOf(z) >= 0, w + '垣' + z); });
      Object.keys(G.xing.XIU).join('').split('').forEach(function (z) { G.xing.stops(z).forEach(function (x) { ok((G.xing.xiuZhu(x) === w) === (DIAN[w][2].slice(2).indexOf(x) >= 0), w + '殿' + x); ok(du(w, z, x).j.every(function (k) { return ju[k]; }), w + z + x + ' 引文'); }); });
      Z.split('').forEach(function (z, m) { ok(gong(w, z).j.every(function (k) { return ju[k]; }), w + z); if (G.ZWX[z] === w) ok(RI[w][2].indexOf(z) >= 0 && shi('日', m).w === w, '令星' + z); });
    });
    Object.keys(JI).forEach(function (k) { ming('j' + k, JI[k][0]); ok(G.KE[k[0]] === k[1] || G.KE[k[1]] === k[0], k + ' 不相克'); jia(k[1]).forEach(function (z) { ok(JI[k][2].indexOf(z) >= 0, k + z); }); });
    ok(Object.keys(JI).length === 10, '五星各两处忌宫');
    Object.keys(DU).forEach(function (k) { ok(G.xing.stops(k[1]).indexOf(k[2]) >= 0, k + ' 停不到'); });
    Object.keys(HUI).forEach(function (k) { ming('h' + k, HUI[k][0]); var g = ju['h' + k].go; ok(hui(g.a, g.b, g.z).j[0] === 'h' + k, k + ' 去不到'); if (k.length === 2 && !HUI[k][3]) ok(G.KE[k[0]] === k[1] || G.KE[k[1]] === k[0], k); });
    Object.keys(SHI).forEach(function (k) { ming('s' + k, SHI[k][0]); });
    ok(shi('火土', 5).c === 'bad' && shi('火土', 8).c === 'good' && shi('金水', 0).c === 'bad' && shi('土金', 9).c === 'bad' && shi('木火', 1).c === 'good' && jieOf(2) === '春' && jieOf(1) === '冬', '时令');
  }
  G.def('060', { zhi: '五星回到自己家就合格，走进相克的宫就犯忌。', ju: ju, init: init, test: test });
})();
