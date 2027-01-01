/* 087 身弱论 · 弃命从煞论 · 拔根台
   四柱摆开，日主的根（支中藏的印比）画成真根须，天干的印比是虚线扶手。点一柱换成无根的字，
   拔到一处不剩，压向日主的朱线翻成日主跟着走的绿线。再挑一步运，看根会不会又长回来。
   书里只给日主与月令，其余的字照五虎遁、五鼠遁补成。从与不从只问有没有根，不打分。 */
(function () {
  'use strict';
  var G = window.GJT, GAN = G.GAN, ZHI = G.ZHI;
  /* 支中藏干，本气、中气、余气（抄自 static/bazi/bazi.js 的 CANG） */
  var CANG = { 子: '癸', 丑: '己癸辛', 寅: '甲丙戊', 卯: '乙', 辰: '戊乙癸', 巳: '丙庚戊', 午: '丁己', 未: '己丁乙', 申: '庚壬戊', 酉: '辛', 戌: '戊辛丁', 亥: '壬甲' };
  var QI = ['本气', '中气', '余气'], MING = ['年', '月', '日', '时'], CU = [8, 5.5, 3.2];

  /* p：四柱，[有根的字, 无根的字]，只一项即不能换。yun：[名, 给日主添根否, 拔掉原局的根否] */
  var JU = [
    { t: '乙木酉月', ri: '乙', cong: '煞', g: '乙木、酉月', p: [['戊子', '戊戌'], ['辛酉'], ['乙未', '乙酉'], ['己卯', '辛巳']], yun: [['丑运'], ['寅运', 1]],
      w: '点一柱换字，把乙木的根一条条拔掉。' },
    { t: '丙火申月', ri: '丙', cong: '煞', g: '丙火、申月', p: [['甲戌', '己丑'], ['壬申'], ['丙午', '丙子'], ['庚寅', '戊子']], yun: [['北方', 0, 1], ['南方', 1]],
      w: '拔根，再换运：南方对有根、无根正相反。' },
    { t: '丁火酉月', ri: '丁', cong: '财', g: '丁火、酉月', p: [['戊戌', '戊申'], ['辛酉'], ['丁巳', '丁酉'], ['丁未', '辛丑']], yun: [['北方'], ['南方', 1]],
      w: '满局是财。拔尽丁火的根，再走南北两运。' },
    { t: '己土亥月', ri: '己', cong: '财', g: '己土、亥月', p: [['戊子', '癸酉'], ['癸亥'], ['己丑', '己亥'], ['壬申', '癸酉']], yun: [['东方'], ['南方', 1]],
      w: '逐柱换字。壬申一柱像是全财，也藏着一点根。' },
    { t: '戊寅日', ri: '戊', cong: '煞', g: '戊寅日，卯月借自第 46 段', p: [['癸卯'], ['乙卯'], ['戊寅', '戊子'], ['丙辰', '乙卯']], yun: [['北方'], ['南方', 1]],
      w: '同是有根逢煞，戊寅却不怕。换掉寅字比一比。' }
  ];

  /* 状态：[局, 年月日时各取第几个字, 运（-1 不看）] */
  var ju = {
    wugen: { at: '087-057', q: '无根，言休囚犯绝', go: [0, '0000', -1] },
    jycai: { at: '087-057', q: '柱中俱是财多，舍命而从之', go: [3, '1011', -1] },
    genqi: { at: '087-056', q: '命逢根气，命损无猜', go: [0, '1001', -1] },
    hsha:  { at: '087-054', q: '弃命从煞，须要会煞', go: [0, '1011', -1] },
    hcai:  { at: '087-053', q: '弃命从财，须要会财', go: [2, '1011', -1] },
    jisha: { at: '087-055', q: '从财忌煞', go: [3, '1011', 0] },
    xicai: { at: '087-055', q: '从煞喜财', go: [4, '0011', 0] },
    shenyou: { at: '087-031', q: '甲乙无根，怕逢申酉', go: [0, '1011', -1] },
    jianshui: { at: '087-035', q: '乙木酉月，见水为奇', go: [0, '0011', -1] },
    chou:  { at: '087-036', q: '有根丑绝', go: [0, '0000', 0] },
    yin:   { at: '087-036', q: '无则寅危', go: [0, '1011', 1] },
    zishen: { at: '087-005', q: '丙火无根，子申全见', go: [1, '1011', -1] },
    bing:  { at: '087-039', q: '丙火申提，无根从煞', go: [1, '1011', -1] },
    nan:   { at: '087-040', q: '有根南旺', go: [1, '0000', 1] },
    tuo:   { at: '087-040', q: '脱根寿促', go: [1, '0000', 0] },
    yanghuo: { at: '087-041', q: '阳火无根，水乡必忌', go: [1, '1011', 0] },
    ding:  { at: '087-043', q: '阴火酉月，弃命就财', go: [2, '1011', -1] },
    bei:   { at: '087-044', q: '北方入格', go: [2, '1011', 0] },
    zai:   { at: '087-044', q: '南则为灾', go: [2, '1011', 1] },
    bijian: { at: '087-020', q: '比肩透露，格中反忌', go: [2, '1010', -1] },
    ji:    { at: '087-045', q: '戊己亥月，身弱为弃', go: [3, '1011', -1] },
    jiebi: { at: '087-046', q: '嫌根劫比', go: [3, '0011', -1] },
    mao:   { at: '087-046', q: '卯月同推', go: [4, '0011', -1] },
    yinmu: { at: '087-011', q: '己入亥月，怕逢阴木', go: [3, '0000', 0] },
    wuyin: { at: '087-021', q: '戊寅日主，何愁煞旺', go: [4, '0001', -1] },
    luhuo: { at: '087-022', q: '露火成名', go: [4, '0000', -1] },
    piao:  { at: '087-022', q: '水来漂荡', go: [4, '0001', 0] }
  };

  function fu(ri, g) { var r = G.rel(G.GWX[ri], G.GWX[g]); return r === '比' || r === '受生'; }       // 比劫印
  function ya(ri, g) { var r = G.rel(G.GWX[ri], G.GWX[g]); return r === '克' || r === '受克'; }       // 财官煞
  function zhu4(J, st) { return J.p.map(function (x, i) { return x[+st[i]] || x[0]; }); }
  /* 日主的依靠：支里的根，干上的扶手 */
  function kao(J, st) {
    var out = [];
    zhu4(J, st).forEach(function (gz, i) {
      if (i !== 2 && fu(J.ri, gz[0])) out.push({ i: i, gan: gz[0], fu: 1 });
      CANG[gz[1]].split('').forEach(function (g, k) { if (fu(J.ri, g)) out.push({ i: i, zhi: gz[1], gan: g, k: k }); });
    });
    return out;
  }
  function shuo(K) {
    var g = K.filter(function (x) { return !x.fu; }), f = K.filter(function (x) { return x.fu; }), s = [];
    if (g.length) s.push(MING[g[0].i] + '支' + g[0].zhi + '里的' + g.map(function (x) { return x.gan + '（' + QI[x.k] + '）'; }).join('、'));
    if (f.length) s.push(MING[f[0].i] + '干' + f[0].gan);
    return s.join('，和');
  }
  var TONG = '<span class="gt-tong">通用</span>', MEI = '书里没写这一格。';

  /* 断：b 一句结果，c 好坏（'' 两可），s 理，j 原文句，tong 由通理推出 */
  function duan(at, st, y) {
    var J = JU[at], K = kao(J, st), n = {}, c = '从' + J.cong, zhu;
    K.forEach(function (x) { n[x.i] = 1; });
    zhu = Object.keys(n).length;
    function R(b, c, s, j, tong) { return { b: b, c: c, s: s, j: j, tong: tong, cong: !zhu && !(y >= 0 && J.yun[y][1]), zhu: zhu }; }
    if (y >= 0) {
      if (at === 0) return y === 0
        ? (zhu ? R('有根，丑运绝', 'bad', '丑与酉会成金，煞更重，乙木那点根守不住。', ['chou'])
               : R('无根，丑运未写', '', MEI + '丑酉会金合「须要会煞」，可丑里又藏癸水，生得着乙木。', ['hsha'], 1))
        : (zhu ? R('有根，寅运帮身', '', MEI + '寅里甲木是乙的根，身有依靠，不是从格怕根的情形。', ['wugen'], 1)
               : R('无根，寅运危', 'bad', '已经从了煞，寅里的甲木又给它接上根，从不下去了。', ['yin', 'genqi']));
      if (at === 1) return y === 1
        ? (zhu ? R('有根，南方旺', 'good', '有根就不从，走火地是帮身。', ['nan'])
               : R('从煞又逢根', 'bad', '同一步南方，对无根的丙火是把拔掉的根种回来。', ['genqi']))
        : (zhu ? R('脱了根，凶', 'bad', '身靠着根才站得住，根一脱就倒。书里没指明哪步运脱根，这里取水地。', ['tuo'], 1)
               : R('两说并存', '', '水是煞，从煞要会煞，本该合。书里讲阳火无根，却说水乡必忌。', ['yanghuo', 'hsha']));
      if (at === 2) return y === 0
        ? (zhu ? R('不从，北方添压', '', MEI + '水来克火，丁火还没弃命，只能硬受。', ['wugen'], 1)
               : R('北方入格', 'good', '书里明说入格。另有一句「从财忌煞」，水正是丁火的煞，两说并存。', ['bei', 'jisha']))
        : (zhu ? R('不从，南方帮身', '', MEI + '有根的丁火到火地，是得帮手。', ['wugen'], 1)
               : R('南方为灾', 'bad', '火地把丁火的根种了回来，还要和财相争。', ['zai', 'genqi']));
      if (at === 3) return y === 0
        ? (zhu ? R('怕逢阴木', 'bad', '亥月的己土本来就弱，再来乙木克它。', ['yinmu'])
               : R('从财忌煞', 'bad', '木是己土的煞，又把水的力气泄走，从财怕它。', ['jisha', 'yinmu'], 1))
        : (zhu ? R('不从，南方帮身', '', MEI + '火生土，还没弃命的己土用得上。', ['wugen'], 1)
               : R('从财又逢根', 'bad', '火土之地，印和比劫都来了，弃了的命又想自立。', ['genqi', 'jiebi']));
      return y === 0
        ? (n[2] ? R('水来漂荡', 'bad', '戊寅不怕煞，怕的是水：水生木助煞，又灭寅里的丙火。', ['piao'], 1)
           : zhu ? R('不从，北方不利', '', MEI + '水来生煞，又伤时上丙火。', ['jiebi'], 1)
           : R('从煞喜财', 'good', '同一步北方，戊寅怕它漂荡；换成无根的戊子，水是财，生着煞，反而喜。', ['xicai', 'piao']))
        : (n[2] ? R('火来帮身', '', MEI + '照「露火成名」推，火能化煞生土，应当是好的。', ['luhuo'], 1)
           : zhu ? R('不从，南方帮身', '', MEI + '火生土，身有依靠。', ['jiebi'], 1)
           : R('从煞又逢根', 'bad', '没有寅字的戊土已经从了煞，火土一到，根又回来。', ['genqi']));
    }
    if (!zhu) return [
      R('弃命从煞', 'good', '一处根都没有，乙木跟着金走。书里也有「怕逢申酉」一句，两说并存。', ['hsha', 'shenyou']),
      R('弃命从煞', 'good', '丙火无根，顺着水走。第 5、6 段又说子申全见、无制无生是贫贱，此局有戊己制水，不全合那一句。', ['bing', 'zishen']),
      R('弃命从财', 'good', '丁火无根，酉丑会金，一局俱是财，舍了自己跟它走。', ['ding', 'hcai']),
      R('弃命从财', 'good', '己土无根，满局是水。弱到底，反而有了去处。', ['ji', 'jycai']),
      R('弃命从煞', 'good', '寅换成子，戊土就没了根，和亥月同一推法，只能跟着木走。', ['mao', 'hsha'])
    ][at];
    if (at === 4 && n[2]) return zhu > 1
      ? R('不从，露火成名', 'good', '丙火露在时上，木生火、火生土，煞化成了生身的印。', ['luhuo', 'wuyin'], 1)
      : R('不从，也不怕煞', 'good', '别的局剩一根就险，这里不怕。寅虽是煞，里头的丙火能化它生土。', ['wuyin', 'genqi'], 1);
    if (zhu > 1) return R('不从', '', '一两三'[zhu - 1] + '柱里还有扶它的字。' + (at === 3 ? '支里有根、干上有劫，都算牵绊。' : '有根就不算弃命，仍照身弱看。'), [at === 3 ? 'jiebi' : 'wugen']);
    var ge = '只剩' + shuo(K) + '。';
    if (at === 0 && n[0]) return R('两说并存', '', ge + '水能化金生木，书里说见水为奇；照从煞论，它又是坏事的那点根。', ['jianshui', 'genqi']);
    if (at === 2 && n[3]) return R('从不了，险', 'bad', ge + '比肩透出来，丁火就不肯舍己从财。', ['bijian', 'genqi']);
    if (at === 3 && n[0]) return R('从不了，险', 'bad', ge + '支里已经没有根，单这一个劫财露着，书里也嫌。', ['jiebi', 'genqi']);
    return R('从不了，险', 'bad', ge + '靠它站不住，有它又舍不下，两头落空。', at >= 3 ? ['jiebi', 'genqi'] : ['genqi'], 1);
  }

  /* —— 画 —— */
  var X = [42, 120, 198, 276], GY = 44, CY = 154, ZY = 188, YX = [120, 237], YY = 259;
  function f1(n) { return n.toFixed(1); }
  /* 一条根：自日干往下，越走越细，旁出几根须。pts 为三次曲线四点 */
  function gen(p, w, cls) {
    var L = [], Rr = [], xu = '', N = 18, i;
    function at(t, k) { var u = 1 - t; return u * u * u * p[0][k] + 3 * u * u * t * p[1][k] + 3 * u * t * t * p[2][k] + t * t * t * p[3][k]; }
    for (i = 0; i <= N; i++) {
      var t = i / N, a = Math.max(0, t - .02), b = Math.min(1, t + .02), dx = at(b, 0) - at(a, 0), dy = at(b, 1) - at(a, 1), d = Math.sqrt(dx * dx + dy * dy) || 1;
      var h = w / 2 * (1 - .68 * t), x = at(t, 0), y = at(t, 1), nx = -dy / d, ny = dx / d;
      L.push(f1(x + nx * h) + ' ' + f1(y + ny * h)); Rr.unshift(f1(x - nx * h) + ' ' + f1(y - ny * h));
      if (i === 8 || i === 11 || i === 14) { var s = i === 11 ? -1 : 1, l = 6 + w; xu += 'M' + f1(x) + ' ' + f1(y) + 'q' + f1(s * nx * l * .5 + dx / d * 2) + ' ' + f1(s * ny * l * .5 + dy / d * 2) + ' ' + f1(s * nx * l + dx / d * l) + ' ' + f1(s * ny * l + dy / d * l); }
    }
    return '<g class="bg-gen' + (cls || '') + '"><path d="M' + L.join('L') + 'L' + Rr.join('L') + 'Z"/><path class="xu" d="' + xu + '"/></g>';
  }
  function cx(i, k, n) { return X[i] + (k - (n - 1) / 2) * 23; }
  function genTo(i, zhi, k, cls) {
    var x = cx(i, k, CANG[zhi].length), x0 = X[2] + (x - X[2]) * .07;
    return gen([[x0, GY + 21], [x0 + (x - x0) * .2, GY + 62], [x, CY - 62], [x, CY - 9]], CU[k], cls);
  }

  function init(el, api) {
    var at = 0, st = '0000', y = -1, old = [];
    el.innerHTML = '<div class="t-tabs"></div><p class="gt-wen"></p><div class="gt-stage"><svg viewBox="0 0 320 280" role="group" aria-label="四柱与日主的根"></svg></div><p class="bg-zhu"></p><div class="gt-jie" aria-live="polite"></div>';
    var tabs = el.querySelector('.t-tabs'), wen = el.querySelector('.gt-wen'), svg = el.querySelector('svg'), zhu = el.querySelector('.bg-zhu'), jie = el.querySelector('.gt-jie');

    function draw(fresh) {
      var J = JU[at], P = zhu4(J, st), K = kao(J, st), D = duan(at, st, y), s = api.DEFS, di = '', xian = '', ren = '', now = [];
      var ri = { x: X[2], y: GY, r: 23 }, tuo = y >= 0 && J.yun[y][2], wx = J.cong === '煞' ? null : G.KE[G.GWX[J.ri]];
      if (!wx) Object.keys(G.KE).forEach(function (k) { if (G.KE[k] === G.GWX[J.ri]) wx = k; });
      tabs.innerHTML = api.tabs(JU.map(function (j) { return j.t; }), at, 'data-j');
      wen.textContent = J.w;
      function li(a, bend) {   // 财煞压来；从了就掉头
        xian += D.cong ? api.link(ri, a, { kind: 'sheng', bend: -(bend || 0) }) : api.link(a, ri, { kind: 'ke', bend: bend });
      }
      P.forEach(function (gz, i) {
        var can = J.p[i].length > 1, cang = CANG[gz[1]].split(''), x = X[i], n = cang.length;
        di += '<rect class="bg-tu" x="' + (x - 36) + '" y="138" width="72" height="72" rx="6"/>';
        if (i !== 2) {
          var g = { x: x, y: GY, r: 19 };
          if (ya(J.ri, gz[0])) li(g, i === 0 ? 46 : 0);
          else if (fu(J.ri, gz[0])) xian += '<path class="bg-fu" d="' + api.arrow(x, GY, X[2], GY, 21, 25, i === 0 ? 46 : 0).d + '"/>';
        }
        if (ya(J.ri, cang[0])) li({ x: cx(i, 0, n), y: CY, r: 7 }, i === 2 ? (n > 1 ? 8 : 0) : i === 3 ? 12 : -12);
        cang.forEach(function (g, k) {
          var k1 = fu(J.ri, g);
          if (k1) { now.push([i, gz[1], k]); xian += genTo(i, gz[1], k, tuo ? ' is-tuo' : ''); }
          ren += '<text class="bg-cang wx-' + G.GWX[g] + (k1 ? ' is-gen' : '') + '" x="' + cx(i, k, n) + '" y="' + CY + '">' + g + '</text>';
        });
        ren += '<g class="gt-node wx-' + G.GWX[gz[0]] + '">' + (i === 2 && D.cong ? '<circle class="bg-cong wx-' + wx + '" cx="' + x + '" cy="' + GY + '" r="24"/>' : '') +
          '<circle cx="' + x + '" cy="' + GY + '" r="19"/>' + (i === 2 && !D.cong ? '<circle class="zhu" cx="' + x + '" cy="' + GY + '" r="23"/>' : '') + '<text x="' + x + '" y="' + GY + '">' + gz[0] + '</text></g>' +
          '<text class="bg-zhi wx-' + G.ZWX[gz[1]] + '" x="' + x + '" y="' + ZY + '">' + gz[1] + '</text>' +
          '<text class="bg-huan" x="' + x + '" y="223">' + MING[i] + (can ? '　换' + J.p[i][1 - st[i]] : '') + '</text>';
        if (can) ren += '<rect class="bg-hit" data-z="' + i + '" role="button" tabindex="0" aria-label="' + MING[i] + '柱' + gz + '，换成' + J.p[i][1 - st[i]] + '" x="' + (x - 38) + '" y="' + (i === 2 ? 18 : 22) + '" width="76" height="212" rx="6"/>';
      });
      if (!fresh) old.forEach(function (o) { if (!now.some(function (q) { return q.join() === o.join(); })) xian += genTo(o[0], o[1], o[2], ' is-ba'); });
      old = now;
      ren += '<text class="bg-huan" x="' + X[0] + '" y="' + YY + '">走一步运</text>';
      J.yun.forEach(function (u, k) {
        var on = y === k, x = YX[k];
        if (on && u[1]) xian += gen([[X[2] + 5, GY + 21], [X[2] + 14, GY + 50], [x, GY + 50], [x, YY - 13]], 7, ' is-yun');
        ren += '<g class="bg-yun' + (on ? ' is-on' : '') + '" data-y="' + k + '" role="button" tabindex="0" aria-pressed="' + on + '"><rect x="' + (x - 34) + '" y="' + (YY - 21) + '" width="68" height="42"/><text x="' + x + '" y="' + YY + '">' + u[0] + '</text><path d="M' + (x - 17) + ' ' + (YY + 14) + 'h34"/></g>';
      });
      svg.innerHTML = s + di + xian + ren;
      zhu.textContent = '补字成局：书里只给' + J.g + '，余字补成。';
      jie.innerHTML = '<b class="' + D.c + '">' + D.b + '</b>' + (D.tong ? TONG : '') + '<p>' + D.s + '</p>';
      api.light(D.j);
    }
    function act(t) {
      if (t.dataset.j !== undefined) { at = +t.dataset.j; st = JU[at].p.map(function () { return '0'; }).join(''); y = -1; return draw(true); }
      var a = t.dataset.z !== undefined ? 'data-z' : 'data-y', v = +t.getAttribute(a);
      if (a === 'data-z') st = st.slice(0, v) + (1 - st[v]) + st.slice(v + 1); else y = y === v ? -1 : v;
      draw();
      var f = svg.querySelector('[' + a + '="' + v + '"]'); if (f) f.focus({ preventScroll: true });
    }
    el.addEventListener('click', function (ev) { var t = ev.target.closest('[data-j],[data-z],[data-y]'); if (t) act(t); });
    svg.addEventListener('keydown', function (ev) {
      var t = ev.target.closest('[data-z],[data-y]');
      if (t && (ev.key === 'Enter' || ev.key === ' ')) { ev.preventDefault(); act(t); }
    });
    draw(true);
    return { go: function (v) { at = v[0]; st = v[1]; y = v[2]; draw(true); } };
  }

  function test(ok) {
    var YUE = '寅卯辰巳午未申酉戌亥子丑';
    function gi(c) { return GAN.indexOf(c); }
    function states(J) {
      var a = [''];
      J.p.forEach(function (x) { var b = []; a.forEach(function (s) { x.forEach(function (_, k) { b.push(s + k); }); }); a = b; });
      return a;
    }
    /* 月令字不许动；每个可换的字：头一个有依靠，后一个全无 */
    JU.forEach(function (J, i) {
      states(J).forEach(function (st) {
        var P = zhu4(J, st), m = P.join(' ');
        P.forEach(function (gz) { ok(gi(gz[0]) % 2 === ZHI.indexOf(gz[1]) % 2, m + ' ' + gz + ' 不成干支'); });
        ok((gi(P[0][0]) % 5 * 2 + 2 + YUE.indexOf(P[1][1])) % 10 === gi(P[1][0]), m + ' 五虎遁不合');
        ok((gi(P[2][0]) % 5 * 2 + ZHI.indexOf(P[3][1])) % 10 === gi(P[3][0]), m + ' 五鼠遁不合');
        ok(P[2][0] === J.ri, m + ' 日主不合');
        var han = {}, K = kao(J, st);
        K.forEach(function (x) { han[x.i] = 1; });
        J.p.forEach(function (x, k) { ok(!!han[k] === (x.length > 1 && st[k] === '0'), m + ' ' + MING[k] + '柱有根无根不合'); });
        [-1, 0, 1].forEach(function (y) {
          var D = duan(i, st, y);
          ok(D && D.b && D.s && D.j.length && D.j.length < 3, m + ' 运' + y + ' 缺断');
          D.j.forEach(function (k) { ok(ju[k], m + ' 无句 ' + k); });
          ok(D.cong === (!K.length && !(y >= 0 && J.yun[y][1])), m + ' 运' + y + ' 从与根不合');
          if (!K.length && y >= 0 && J.yun[y][1]) ok(D.c === 'bad', m + ' 从而逢根当险');
        });
      });
      /* 添根之运确有印比 */
      ok(J.yun[1][0] === '寅运' ? CANG['寅'].split('').some(function (g) { return fu(J.ri, g); }) : fu(J.ri, '丙'), J.t + ' 添根之运无印比');
    });
    Object.keys(ju).forEach(function (k) {
      var g = ju[k].go, J = JU[g[0]];
      ok(J && states(J).indexOf(g[1]) >= 0 && g[2] < J.yun.length, k + ' 去处不存在');
      ok(duan(g[0], g[1], g[2]).j.indexOf(k) >= 0, k + ' 到了那一格却没点亮');
    });
    [['yin', 'bad'], ['chou', 'bad'], ['nan', 'good'], ['tuo', 'bad'], ['bing', 'good'], ['ding', 'good'], ['bei', 'good'], ['zai', 'bad'], ['genqi', 'bad'], ['jisha', 'bad'], ['xicai', 'good'], ['wuyin', 'good'], ['luhuo', 'good'], ['piao', 'bad']].forEach(function (x) {
      var g = ju[x[0]].go; ok(duan(g[0], g[1], g[2]).c === x[1], x[0] + ' 吉凶与原文不合');
    });
  }
  G.def('087', { zhi: '弱到没有根，反而可以从；留一点根，才最为难。', ju: ju, init: init, test: test });
})();
