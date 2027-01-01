// kit: zhu
/* 128 拱禄／拱贵／合禄／井栏叉／六阴朝阳 · 日时两柱撑起一座拱，拱顶那块石头是空的，空着才亮 */
(function () {
  'use strict';
  var G = window.GJT, ba = G.ba;
  var ju = {
    gong:  { at: '128-045', q: '空虚夹一位', go: [0, ''] },
    tian:  { at: '128-062', q: '不宜年月丑字填实，丑中辛官已见，是为白衣之命也', go: [0, '丑'] },
    chong: { at: '128-043', q: '怕刑冲了日时', go: [0, '午'] },
    sha:   { at: '128-043', q: '拱位又怕四柱中有官冲身，七煞之类，皆拱不住', go: [0, '庚'] },
    lu:    { at: '128-026', q: '丁巳日见丁未时，己未日见己巳时，癸亥日见癸丑时，戊辰日见戊午时', go: [1, '巳未丁'] },
    xu:    { at: '128-038', q: '两伴本身非是我，拱藏一位虚中好', go: [1, '辰午戊'] },
    gui:   { at: '128-066', q: '看来辛丑逢辛卯，乙未乙酉格高强', go: [1, '丑卯辛'] },
    jiaxu: { at: '128-065', q: '日遇甲申时甲戌，戊申戊午桂生香', go: [1, '申戌甲'] },
    yi:    { at: '128-001', q: '合卯中乙木，戊日得官星是也', go: [2, {}] },
    qiu:   { at: '128-019', q: '戊日庚申时上逢，如无官印贵秋冬', go: [2, { put: { y: '己酉' } }] },
    ji:    { at: '128-020', q: '甲丙卯寅为忌害', go: [2, { put: { y: '丙午' } }] },
    jing:  { at: '128-089', q: '庚日全逢申子辰，井栏义格制官星', go: [3, { s: '庚辰' }] },
    wu:    { at: '128-099', q: '若柱中有一寅、一午、一戌，亦非此格', go: [3, {}] },
    guilu: { at: '128-093', q: '若是申时归禄格，时逢丙子煞神加', go: [3, { s: '丙子' }] },
    yang:  { at: '128-101', q: '戊来动丙，辛日得官星', go: [4, {}] },
    xi:    { at: '128-130', q: '南方平平最嫌北，西方第一次东方', go: [4, { put: { d: '庚申' } }] },
    bei:   { at: '128-129', q: '若到北方凶且畏，南离冲破主灾殃', go: [4, { put: { d: '癸亥' } }] }
  };
  /* 几个小题，四柱的交给 zhuTai，其余自己画。自画的一题：{ t, w, c, tu, all, paint(svg, s), jian(svg, get, set), duan(s) } */
  function hua(o) {
    return {
      t: o.t,
      init: function (el, api) {
        var s = o.all[0];
        el.innerHTML = '<p class="gt-wen">' + o.w + '</p><div class="gt-stage"><svg class="hint ' + o.c + '" viewBox="0 0 360 ' + (o.h || 240) + '" role="group" aria-label="' + o.t + '">' + o.tu + '</svg></div><div class="gt-jie" aria-live="polite"></div>';
        var svg = el.querySelector('svg');
        function draw() {
          var D = o.duan(s);
          svg.setAttribute('data-s', s); o.paint(svg, s);
          el.querySelector('.gt-jie').innerHTML = '<b class="' + (D.c || '') + '">' + D.b + '</b>' + (D.tong ? '<span class="gt-tong">通用</span>' : '') + '<p>' + D.s + '</p>';
          api.light(D.j);
        }
        function set(v) { svg.classList.remove('hint'); if (v !== s) { s = v; draw(); } }
        if (o.jian) o.jian(svg, function () { return s; }, set);
        function tap(e) { var b = e.target.closest('[data-v]'); if (b) { set(o.next ? o.next(s, b.getAttribute('data-v')) : b.getAttribute('data-v')); return true; } }
        svg.addEventListener('click', tap);
        svg.addEventListener('keydown', function (e) { if ((e.key === 'Enter' || e.key === ' ') && tap(e)) e.preventDefault(); });
        draw();
        return { go: function (v) { set(v[1]); } };
      },
      test: function (ok) { o.all.forEach(function (s) { var D = o.duan(s); ok(D && D.b && D.s && D.j.every(function (k) { return ju[k]; }), o.t + ' ' + s + ' 无断'); }); },
      dian: function (g) { return o.all.indexOf(g) >= 0 && o.duan(g).j; }
    };
  }
  function sub(i) { var o = {}; Object.keys(ju).forEach(function (k) { o[k] = { at: ju[k].at, q: ju[k].q }; if (ju[k].go && ju[k].go[0] === i) o[k].go = [0, ju[k].go[1]]; }); return o; }
  function tai(slug, zhi, ti, more) {
    var bu = ti.map(function (x, i) { return x.pan ? G.zhuTai({ zhi: zhi, ju: sub(i), ti: [x] }) : x; });
    G.def(slug, {
      zhi: zhi, ju: ju,
      init: function (el, api) {
        var cur;
        el.innerHTML = '<div class="t-tabs"></div><div class="t-host"></div>';
        function open(i, v) {
          el.firstChild.innerHTML = api.tabs(ti.map(function (x) { return x.t; }), i, 'data-k');
          el.lastChild.innerHTML = '<div></div>';
          cur = bu[i].init(el.lastChild.firstChild, api);
          if (v !== undefined) cur.go([0, v]);
        }
        el.addEventListener('click', function (e) { var b = e.target.closest('[data-k]'), i; if (b) { i = +b.getAttribute('data-k'); open(i); el.querySelector('[data-k="' + i + '"]').focus({ preventScroll: true }); } });
        open(0);
        return { go: function (v) { open(v[0], v[1]); } };
      },
      test: function (ok, text) {
        bu.forEach(function (b) { b.test(ok, text); });
        Object.keys(ju).forEach(function (k) { var g = ju[k].go, b = g && bu[g[0]]; if (b && b.dian) ok((b.dian(g[1]) || []).indexOf(k) >= 0, k + ' 去处不点亮本句'); });
        if (more) more(ok);
      }
    });
  }
  /* ── 拱 ── 圆心 (180,126)，内 78 外 120；拱顶那块缺着 */
  function pt(r, a) { a = a * Math.PI / 180; return (180 + r * Math.cos(a)).toFixed(1) + ' ' + (126 - r * Math.sin(a)).toFixed(1); }
  function shan(a, b) { return 'M' + pt(120, a) + 'A120 120 0 0 ' + (a > b ? 1 : 0) + ' ' + pt(120, b) + 'L' + pt(78, b) + 'A78 78 0 0 ' + (a > b ? 0 : 1) + ' ' + pt(78, a) + 'Z'; }
  function P(c, d) { return '<path class="' + c + '" d="' + d + '"/>'; }
  function dun(c, x, side) {
    var a = side < 0 ? 180 : 0, k = side < 0 ? -1 : 1, h = '';
    [[0, 24], [24, 48], [48, 73]].forEach(function (v) { h += P('shi', shan(a + k * v[0], a + k * v[1])); });
    return '<g class="dun ' + c + '">' + h + P('shi', 'M' + (x - 24) + ' 126H' + (x + 24) + 'V196H' + (x - 24) + 'Z') + '<text class="g" x="' + x + '" y="145"></text><text class="z" x="' + x + '" y="175"></text></g>';
  }
  var GONG = P('dixian', 'M20 196H340') + dun('zuo', 81, -1) + dun('you', 279, 1) +
    P('kong', shan(105, 75)) + P('ding', shan(104, 76)) + P('lie', 'M172 4L183 18L174 30L186 50') + '<text class="jia" x="180" y="27"></text>' +
    '<g class="deng">' + P('sheng1', 'M180 50V70') + '<circle class="guang" cx="180" cy="98" r="38"/><circle class="zhao" cx="180" cy="98" r="24"/><text x="180" y="98"></text></g><text class="ming" x="81" y="210">日</text><text class="ming" x="279" y="210">时</text>';
  function huaGong(svg, a, b, jia, deng) {
    function put(q, t, wx) { var e = svg.querySelector(q); e.textContent = t; if (wx) e.setAttribute('class', e.getAttribute('class').split(' ')[0] + ' wx-' + wx); }
    put('.zuo .g', a[0], G.GWX[a[0]]); put('.zuo .z', a[1], G.ZWX[a[1]]); put('.you .g', b[0], G.GWX[b[0]]); put('.you .z', b[1], G.ZWX[b[1]]);
    put('.jia', jia, G.ZWX[jia]); put('.deng text', deng);
  }
  function mid(a, b) { return G.ZHI[(G.ZHI.indexOf(a) + G.ZHI.indexOf(b)) / 2]; }
  var LUS = { 丁: '午', 己: '午', 癸: '子', 戊: '巳' }, GUI = { 甲: '丑未', 戊: '丑未', 壬: '卯巳', 乙: '子申', 辛: '午寅' };
  var DUI = ['巳未丁', '未巳己', '亥丑癸', '辰午戊', '寅子甲', '辰寅壬', '申戌甲', '申午戊', '未酉乙', '丑卯辛'];
  function jie(v) {   // 一对日时夹出什么
    var i = G.ZHI.indexOf(v[0]), k = G.ZHI.indexOf(v[1]), m = Math.abs(i - k) === 10 ? '子' : mid(v[0], v[1]), g = v[2];
    return { m: m, t: LUS[g] === m ? '禄' : (GUI[g] || '').indexOf(m) >= 0 ? '贵' : '官' };
  }
  var TIAN = [['丑', '填实'], ['午', '冲子'], ['庚', '克甲']];
  tai('128', '两边夹出来的空位，空着才贵，填实就破。', [
    hua({
      t: '拱贵', c: 'gong gong1', h: 274, all: ['', '丑', '午', '庚'],
      w: '寅和子中间夹着丑，丑是甲的贵人。把下面的字拖上拱去，看灯还亮不亮。',
      tu: GONG + TIAN.map(function (x, i) {
        var cx = 90 + i * 90;
        return '<g class="zi wx-' + (G.ZWX[x[0]] || G.GWX[x[0]]) + '" data-t="' + x[0] + '" role="button" tabindex="0" aria-label="' + x[0] + x[1] + '"><rect class="hit" x="' + (cx - 34) + '" y="222" width="68" height="52"/><g class="tuo"><rect class="kuai" x="' + (cx - 19) + '" y="224" width="38" height="30" rx="6"/><text x="' + cx + '" y="239">' + x[0] + '</text></g><text class="ming" x="' + cx + '" y="265">' + x[1] + '</text></g>';
      }).join(''),
      jian: function (svg, get, set) {
        svg.querySelectorAll('.zi').forEach(function (g) {
          var k = g.getAttribute('data-t'), t = g.querySelector('.tuo'), d;
          G.drag(g, {
            start: function (p) { d = { x: p.x, y: p.y, go: false }; svg.classList.remove('hint'); },
            move: function (p) { if (!d.go && Math.hypot(p.x - d.x, p.y - d.y) < 6) return; d.go = true; t.setAttribute('transform', 'translate(' + (p.x - d.x).toFixed(1) + ' ' + (p.y - d.y).toFixed(1) + ')'); },
            end: function (p, e) { t.removeAttribute('transform'); if (e.type === 'pointercancel') return; if (!d.go) set(get() === k ? '' : k); else if (p.y < 212) set(k); }
          });
          g.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); set(get() === k ? '' : k); } });
        });
      },
      paint: function (svg, s) { huaGong(svg, '甲寅', '甲子', '丑', '贵'); svg.querySelectorAll('.zi').forEach(function (e) { e.classList.toggle('on', e.getAttribute('data-t') === s); }); },
      duan: function (s) {
        return {
          '': { b: '空着，灯亮', c: 'good', s: '甲寅日、甲子时，两柱撑起一座拱。拱顶虚着一个丑，丑里的辛又是甲的官。', j: ['gong'] },
          丑: { b: '填实，格破', c: 'bad', s: '真的丑来占了空位，贵就不用拱了。书中范都事年月两个丑，一生白衣。', j: ['tian'] },
          午: { b: '拱脚被冲', c: 'bad', s: '午冲子，时柱这一边站不住，中间夹的也就掉了。', j: ['chong'] },
          庚: { b: '拱脚被克', c: 'bad', s: '庚是甲的七煞，来打日柱。自己都站不稳，拱不住东西。', j: ['sha'] }
        }[s];
      }
    }),
    hua({
      t: '拱禄与拱贵', c: 'gong gong2', h: 304, all: ['辰午戊'].concat(DUI.filter(function (x) { return x !== '辰午戊'; })),
      w: '点一个日柱，时柱会自己配上。看拱顶夹出哪个字，是它的禄还是贵。',
      tu: GONG + DUI.map(function (v, i) {
        var r = i < 4 ? 0 : 1, n = i < 4 ? i + 1 : i - 4, x = 30 + n * 60, y = 240 + r * 44;
        return (i === 0 ? '<text class="ming" x="30" y="240">拱禄</text>' : '') + '<g class="zi" data-v="' + v + '" role="button" tabindex="0" aria-label="' + v[2] + v[0] + '日' + v[2] + v[1] + '时"><rect class="hit" x="' + (x - 29) + '" y="' + (y - 21) + '" width="58" height="42"/><rect class="kuai" x="' + (x - 27) + '" y="' + (y - 16) + '" width="54" height="32" rx="6"/><text x="' + x + '" y="' + y + '">' + v[2] + v[0] + '</text></g>';
      }).join(''),
      paint: function (svg, s) { var r = jie(s); huaGong(svg, s[2] + s[0], s[2] + s[1], r.m, r.t); svg.querySelectorAll('.zi').forEach(function (e) { e.classList.toggle('on', e.getAttribute('data-v') === s); }); },
      duan: function (s) {
        var r = jie(s), g = s[2], a = g + s[0] + '日' + g + s[1] + '时，';
        if (r.t === '官') return { b: '夹出酉，是官', c: 'good', s: a + '酉不是甲的贵人，里头的辛是甲的官。书里照样列在拱贵。', j: ['jiaxu'], tong: 1 };
        if (r.t === '禄') return { b: '夹出' + r.m + '，是禄', c: 'good', s: a + g + '的禄在' + r.m + '。' + (s === '辰午戊' ? '书中刘知府就是这一格，巳字不宜再见。' : '局里不能再见' + r.m + '。') , j: s === '辰午戊' ? ['xu'] : ['lu'] };
        return { b: '夹出' + r.m + '，是贵人', c: 'good', s: a + r.m + '是' + g + '的贵人，局里不能再见' + r.m + '。', j: [s === '申午戊' ? 'jiaxu' : 'gui'] };
      }
    }),
    { t: '合禄', w: '戊的官是乙，柱里没有。时上的庚会去把卯里的乙合来。给空着的月柱放一柱。', note: '取自书中史春方一局，原表缺月柱，四个月都是补的。',
      pan: { zhu: ['壬午', '', '戊午', '庚申'], tray: [{ t: '己酉', lab: '秋生' }, { t: '丙午', lab: '伤庚' }, { t: '壬寅', lab: '冲申' }, { t: '癸卯', lab: '填实' }], di: true },
      duan: function (S) {
        var M = { a: ['s.z'], kind: 'gong', xu: '卯' }, X = { a: ['s.z'], kind: 'gong', xu: '卯', off: true };
        return {
          '': { b: '合来一位官', c: 'good', s: '乙和庚相合，庚在时上坐着自己的禄，有力把虚的乙木牵过来。', j: ['yi'], links: [M], marks: { 's.g': 'good' } },
          己酉: { b: '秋生，合得更稳', c: 'good', s: '秋天金旺，庚的力气更足，牵得住。', j: ['qiu'], links: [M], marks: { 's.g': 'good', 'y.z': 'good' } },
          丙午: { b: '庚受伤，合不成', c: 'bad', s: '丙火克庚。去牵官的手伤了，官就来不了。', j: ['ji'], links: ['y.g×s.g', X], marks: { 's.g': 'hurt', 'y.g': 'bad' } },
          壬寅: { b: '申被冲，合不成', c: 'bad', s: '寅冲申，庚脚下不稳，牵不住卯里的乙。', j: ['ji'], links: ['y.z!s.z', X], marks: { 's.z': 'hurt', 'y.z': 'bad' } },
          癸卯: { b: '卯填实', c: 'bad', s: '真的卯摆在月上，不必再去合，这一格就不成立。', j: ['ji'], links: '', marks: { 'y.z': 'bad' } }
        }[S.put.y || ''];
      } },
    { t: '井栏叉', w: '申子辰三面成一座井，庚在上头汲水。点时柱换字，看井塌不塌。',
      note: function (S) { return S.c['s.z'] === '午' ? '书中例：宋大夫（日柱原录「庚甲」，照格应是庚申）。' : '年月日用书中宋大夫一局，时柱是换上的。'; },
      pan: { zhu: ['庚子', '庚辰', '庚申', '壬午'], slots: { s: ['壬午', '庚辰', '丙子', '甲申'] }, di: true },
      duan: function (S) {
        var L = [['n.z', '午'], ['y.z', '戌'], ['r.z', '寅']].map(function (x) { return { a: [x[0]], kind: 'chong', xu: x[1] }; }), ok = { 'n.z': 'good', 'y.z': 'good', 'r.z': 'good' };
        return {
          午: { b: '真午一来，井塌', c: 'bad', s: '午直接冲子，又是填实的官。宋大夫就坏在时上这个午字。', j: ['wu'], links: 'n.z!s.z', marks: { 'n.z': 'hurt', 's.z': 'bad' } },
          辰: { b: '井成，冲出官来', c: 'good', s: '申子辰凑齐，满井是水，把对面的寅午戌冲出来。火是庚的官。', j: ['jing'], links: L, marks: ok },
          子: { b: '时上见煞，减半', c: '', s: '井还在，可是丙火露在时上，成了庚的煞，改照煞论。', j: ['guilu'], links: ['s.g×r.g'], marks: { 's.g': 'bad' } },
          申: { b: '改作归禄，减半', c: '', s: '申是庚的禄，落在时上就归归禄格管，不算井栏叉。', j: ['guilu'], links: '', marks: { 's.z': 'good' } }
        }[S.c['s.z']];
      } },
    { t: '六阴朝阳', w: '辛的官是丙，柱里没有，靠时上戊子去动它。拖一步运，看走哪方好。', note: '书中例：张知院。四步运是补的。',
      pan: { zhu: ['戊辰', '辛酉', '辛酉', '戊子'], yun: '', tray: [{ t: '庚申', lab: '西' }, { t: '甲寅', lab: '东' }, { t: '丙午', lab: '南' }, { t: '癸亥', lab: '北' }], di: true },
      duan: function (S) {
        var B = { a: ['s.z'], kind: 'gong', xu: '丙' };
        return {
          '': { b: '阴金朝着阳火', c: 'good', s: '戊子时把虚的丙火引出来，辛就得了官。子只要一位，多了反而不中。', j: ['yang'], links: [B], marks: { s: 'good' } },
          庚申: { b: '西方第一', c: 'good', s: '秋金到了西方，身子最旺，受得起这个官。', j: ['xi'], links: [B], marks: { d: 'good' } },
          甲寅: { b: '东方第二', c: 'good', s: '木是辛的财，财能生官，也走得。', j: ['xi'], links: [B, 'r.g×d.g'], marks: { d: 'good' } },
          丙午: { b: '南方，两说并存', c: '', s: '一句说平平，一句说主灾。丙午来了，虚的官变成真的，子又被午冲。', j: ['xi', 'bei'], links: ['s.z!d.z'], marks: { d: 'bad' } },
          癸亥: { b: '北方最忌', c: 'bad', s: '水来泄金的气，又克那点虚火，官引不出来。', j: ['bei'], links: [{ a: ['s.z'], kind: 'gong', xu: '丙', off: true }], marks: { d: 'bad' } }
        }[S.put.d || ''];
      } }
  ], function (ok) {
    var want = { 巳未丁: '午', 未巳己: '午', 亥丑癸: '子', 辰午戊: '巳', 寅子甲: '丑', 辰寅壬: '卯', 申戌甲: '酉', 申午戊: '未', 未酉乙: '申', 丑卯辛: '寅' };
    DUI.forEach(function (v) { var r = jie(v); ok(r.m === want[v] && ba.okPan(['', '', v[2] + v[0], v[2] + v[1]]) === '', '拱 ' + v + r.m); if (LUS[v[2]] && r.t === '禄') ok(ba.cs(v[2], r.m) === '临官', '禄 ' + v); });
    ok(DUI.filter(function (v) { return jie(v).t === '禄'; }).length === 4 && DUI.filter(function (v) { return jie(v).t === '贵'; }).length === 5, '四禄五贵一官');
  });
})();
