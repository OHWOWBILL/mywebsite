// kit: pan
/* 066 诸吉星类 · 十干各有一个家叫禄；天福、天厨、印绶遇禄，都是某个亲戚的家 */
(function () {
  'use strict';
  var G = window.GJT, Z = G.ZHI, X = G.xing, GAN = G.GAN;
  var LU = { 甲: '寅', 乙: '卯', 丙: '巳', 戊: '巳', 丁: '午', 己: '午', 庚: '申', 辛: '酉', 壬: '亥', 癸: '子' };
  function yy(g) { return GAN.indexOf(g) % 2; }
  function zhao(w, y) { return GAN.split('').filter(function (g) { return G.GWX[g] === w && yy(g) === y; })[0]; }
  function back(m, v) { for (var k in m) if (m[k] === v) return k; }
  /* 正官克我、阴阳相反；食神我生、阴阳相同；正印生我、阴阳相反 */
  var QIN = {
    官: { n: '天福', f: function (g) { return zhao(back(G.KE, G.GWX[g]), 1 - yy(g)); }, s: '克我的正官' },
    食: { n: '天厨', f: function (g) { return zhao(G.SHENG[G.GWX[g]], yy(g)); }, s: '我生的食神' },
    印: { n: '印禄', f: function (g) { return zhao(back(G.SHENG, G.GWX[g]), 1 - yy(g)); }, s: '生我的正印' }
  };
  var ju = {};
  function J(k, n, q, go) { ju[k] = { at: '066-' + ('00' + n).slice(-3), q: q, go: go }; }
  /* 歌诀：哪一段说哪几个干 */
  var GE = {
    官: [[27, '甲爱金鸡乙爱猴，丁猪丙鼠己寅头', '甲乙丁丙己', '酉申亥子寅'], [28, '戊寻玉兔庚壬马，辛癸逢蛇福禄优', '戊庚壬辛癸', '卯午午巳巳']],
    食: [[19, '甲丙爱行双女游', '甲丙', '巳巳'], [20, '乙丁狮子巳金牛', '乙丁己', '午午酉'], [21, '戊坐阴阳庚鱼腹', '戊庚', '申亥'], [22, '癸用天蝎壬人马', '癸壬', '卯寅'], [23, '辛到宝瓶禄自由', '辛', '子']],
    印: [[103, '甲来寻鼠乙寻猪，丙卯丁寅壬酉居', '甲乙丙丁壬', '子亥卯寅酉'], [104, '癸猴一位偏相喜，乙辛逢巳最为良', '癸辛', '申巳'], [105, '更有戊庚临马位', '戊庚', '午午']]
  };
  Object.keys(GE).forEach(function (k) { GE[k].forEach(function (a, i) { J(k + i, a[0], a[1], { t: 0, g: a[2][0], k: k }); }); });
  function ge(k, g) { for (var i = 0; i < GE[k].length; i++) if (GE[k][i][2].indexOf(g) >= 0) return k + i; return '印1'; }

  /* 三合 */
  var ZU = { 申: '申子辰', 子: '申子辰', 辰: '申子辰', 寅: '寅午戌', 午: '寅午戌', 戌: '寅午戌', 巳: '巳酉丑', 酉: '巳酉丑', 丑: '巳酉丑', 亥: '亥卯未', 卯: '亥卯未', 未: '亥卯未' };
  function zu(n) { var z = ZU[n]; return { z: z, 马: X.duigong(z[0]), 将: z[1], 盖: z[2] }; }
  J('ma0', 107, '寅午戌马居申，申子辰马居寅', { t: 1, n: '子' });
  J('ma1', 108, '巳酉丑马在亥，亥卯未马在巳', { t: 1, n: '卯' });
  J('jiang0', 237, '寅午戌在午，巳酉丑在酉', { t: 1, n: '午' });
  J('jiang1', 238, '申子辰在子，亥卯未在卯', { t: 1, n: '申' });

  /* 一个禄的四周：甲禄在寅 */
  var ZHOU = {
    寅: ['正逢其禄', 'zhenglu', '寅就是甲的家，直接碰上。'], 丑: ['夹禄的一边', 'jialu', '丑贴在寅后面。卯也来，就把禄夹在中间。'], 卯: ['夹禄的一边', 'jialu', '卯贴在寅前面。丑也来，就把禄夹在中间。'],
    亥: ['暗禄', 'anlu', '亥和寅相合。四柱不见寅，也能把它暗暗带出来。'], 巳: ['天厨禄', 'chulu', '甲生丙，丙是食神。巳是丙的家。'],
    酉: ['天福贵人', '官0', '辛克甲，辛是正官。酉是辛的家。'], 子: ['印绶遇禄', '印0', '癸生甲，癸是正印。子是癸的家。']
  };
  J('zhenglu', 58, '甲禄在寅', { t: 2, z: '寅' });
  J('jialu', 81, '前有卯，后有丑', { t: 2, z: '卯' });
  J('anlu', 92, '寅与亥合', { t: 2, z: '亥' });
  J('chulu', 64, '假如甲生人逢巳，是甲食丙', { t: 2, z: '巳' });
  J('po', 50, '若有恶煞相刑冲及落空亡之地，不为贵也', { t: 3 });

  var TI = [
    { t: '禄与贵', w: '每个天干都坐在自己的禄上。拖「我」换一个天干。', make: function (host, api, say) {
      var me = '甲', k = '官', R1 = 150, R0 = 118, PX = {};
      function xy(z, r, d) { var a = (90 + (Z.indexOf(z) + (d || 0)) * 30) * Math.PI / 180; return { x: +(r * Math.cos(a)).toFixed(1), y: +(r * Math.sin(a)).toFixed(1) }; }
      function sec(z) { var a = xy(z, R0, -.5), b = xy(z, R1, -.5), c = xy(z, R1, .5), d = xy(z, R0, .5); return 'M' + a.x + ' ' + a.y + 'L' + b.x + ' ' + b.y + 'A' + R1 + ' ' + R1 + ' 0 0 1 ' + c.x + ' ' + c.y + 'L' + d.x + ' ' + d.y + 'A' + R0 + ' ' + R0 + ' 0 0 0 ' + a.x + ' ' + a.y + 'Z'; }
      GAN.split('').forEach(function (g) { PX[g] = Object.assign(xy(LU[g], g === '戊' || g === '己' ? 58 : 95), { r: 16 }); });
      host.innerHTML = '<svg class="lu" viewBox="-176 -174 352 348" role="group" aria-label="十干坐禄">' + api.DEFS + '<g class="zhi">' + Z.split('').map(function (z) { var p = xy(z, 134); return '<g data-z="' + z + '"><path d="' + sec(z) + '"/><text x="' + p.x + '" y="' + p.y + '">' + z + '</text></g>'; }).join('') + '</g><g class="xian"></g>' +
        GAN.split('').map(function (g) { return '<g class="gan gt-node wx-' + G.GWX[g] + '" data-g="' + g + '" role="button" tabindex="0" aria-label="我是' + g + '" transform="translate(' + PX[g].x + ' ' + PX[g].y + ')"><circle class="hit" r="21"/><circle class="q" r="16"/><text>' + g + '</text></g>'; }).join('') +
        '<g class="ming"></g><g class="wo"><g><circle class="hit" r="27"/><circle class="h" r="21"/><g class="bq"><circle r="10"/><text>我</text></g></g></g></svg>';
      var svg = host.firstChild, wo = svg.querySelector('.wo'), moved;
      function at(p) { wo.style.transform = 'translate(' + p.x + 'px,' + p.y + 'px)'; }
      function near(p) { return GAN.split('').reduce(function (b, g) { return Math.hypot(PX[g].x - p.x, PX[g].y - p.y) < Math.hypot(PX[b].x - p.x, PX[b].y - p.y) ? g : b; }); }
      function bq() { var p = PX[me], r = Math.hypot(p.x, p.y); wo.querySelector('.bq').setAttribute('transform', 'translate(' + (-p.x / r * 27).toFixed(1) + ' ' + (-p.y / r * 27).toFixed(1) + ')'); }
      function draw() {
        var q = {}, by = {}, s = '';
        svg.querySelectorAll('[data-z]').forEach(function (n) { n.removeAttribute('class'); });
        svg.querySelectorAll('.gan').forEach(function (n) { n.classList.remove('is-qin'); n.classList.toggle('is-wo', n.dataset.g === me); });
        Object.keys(QIN).forEach(function (j) { var g = q[j] = QIN[j].f(me); (by[LU[g]] = by[LU[g]] || []).push(j); svg.querySelector('[data-g="' + g + '"]').classList.add('is-qin');
          s += api.link(PX[j === '食' ? me : g], PX[j === '食' ? g : me], { kind: j === '官' ? 'ke' : 'sheng', bend: 0 }); });
        svg.querySelector('.xian').innerHTML = s;
        svg.querySelector('.ming').innerHTML = Object.keys(by).map(function (z) {
          svg.querySelector('[data-z="' + z + '"]').setAttribute('class', by[z].indexOf(k) >= 0 ? 'on now' : 'on');
          var p = xy(z, 163), side = Math.abs(p.x) > 110, w = by[z].map(function (j) { return QIN[j].n; });
          return w.map(function (n, i) { return '<text class="' + (by[z][i] === k ? 'now' : '') + '" x="' + (side ? p.x * 1.0 : p.x + (w.length > 1 ? (i - .5) * 34 : 0)) + '" y="' + (p.y + (side && w.length > 1 ? (i - .5) * 16 : 0)) + '">' + n + '</text>'; }).join('');
        }).join('');
        bq();
        var g = q[k];
        say({ b: QIN[k].n + '在' + LU[g], c: 'good', s: '我是' + me + '，' + QIN[k].s + '是' + g + '，' + g + '的禄在' + LU[g] + '。' + QIN[k].n + '就是' + g + '的家。' + (k === '印' && me === '己' ? '歌诀写作乙辛，乙字疑是己。' : ''), j: [ge(k, me)], tong: 1 });
      }
      api.drag(wo, { start: function () { wo.classList.remove('is-hint'); moved = 0; wo.classList.add('is-na'); }, move: function (p) { moved = 1; at(p); var g = near(p); if (g !== me) { me = g; draw(); } }, end: function () { wo.classList.remove('is-na'); at(PX[me]); } });
      svg.addEventListener('click', function (e) { var n = e.target.closest('.gan'); if (n) { wo.classList.remove('is-hint'); me = n.dataset.g; at(PX[me]); draw(); } });
      svg.addEventListener('keydown', function (e) { var n = e.target.closest('.gan'); if (n && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); me = n.dataset.g; at(PX[me]); draw(); } });
      var x = document.createElement('div'); x.className = 'lu-xuan';
      x.innerHTML = Object.keys(QIN).map(function (j) { return '<button type="button" data-k="' + j + '">' + { 官: '官的禄', 食: '食神的禄', 印: '印的禄' }[j] + '</button>'; }).join(''); host.appendChild(x);
      function press() { x.querySelectorAll('button').forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.k === k); }); }
      x.addEventListener('click', function (e) { var b = e.target.closest('[data-k]'); if (b) { k = b.dataset.k; press(); draw(); } });
      wo.classList.add('is-hint'); at(PX[me]); press(); draw();
      return { go: function (v) { me = v.g; k = v.k; wo.classList.remove('is-hint'); at(PX[me]); press(); draw(); } };
    } },
    { t: '三合', w: '拖「年」从子到辰，三颗吉星不动。再拖到午看看。', make: function (host, api, say) {
      var S = zu('子'), P = api.pan(host, { stars: { 年: '子', 马: S.马, 将: S.将, 盖: S.盖 }, look: { 年: { t: '年', wx: '', star: true } }, drag: '年', hint: '年', onChange: draw });
      P.star('马', { lab: '驿马' }); P.star('将', { lab: '将星' }); P.star('盖', { lab: '华盖' }); P.star('年', { cls: 'is-zhu' });
      function draw() {
        var n = P.get().at.年, s = zu(n), m = {}; P.set({ at: { 马: s.马, 将: s.将, 盖: s.盖 } });
        s.z.split('').forEach(function (z) { m[z] = 'at'; }); P.mark(m);
        var q = s.z.split('').map(function (z) { var p = P.xy(z, P.R.gong0); return p.x + ' ' + p.y; });
        P.g.innerHTML = '<path class="san" d="M' + q.join('L') + 'Z"/>';
        say({ b: s.z + '，同一组', c: '', s: '头一个字' + s.z[0] + '的对面是驿马' + s.马 + '，中间' + s.将 + '是将星，末尾' + s.盖 + '是华盖。', tong: 1, j: [(s.z[0] === '寅' || s.z[0] === '申') ? 'ma0' : 'ma1', (s.z[0] === '寅' || s.z[0] === '巳') ? 'jiang0' : 'jiang1'] });
      }
      draw();
      return { go: function (v) { P.set({ at: { 年: v.n } }); draw(); } };
    } },
    { t: '禄四周', w: '甲的禄在寅。拖「见」走一圈，看哪些支和它有关系。', make: function (host, api, say) {
      var seen = {}, P = api.pan(host, { stars: { 甲: '寅', 见: '辰' }, look: { 甲: { t: '甲禄', wx: '木' }, 见: { t: '见', wx: '', star: true } }, drag: ['见'], hint: '见', onChange: draw });
      function draw() {
        var z = P.get().at.见, r = ZHOU[z], m = { 寅: 'at' }; if (r) seen[z] = 1;
        Object.keys(seen).forEach(function (k) { m[k] = k === z ? 'good' : 'good1'; }); P.mark(m);
        P.lines(!r || z === '寅' ? [] : [{ a: '见', b: '甲', kind: 'jia', bend: 0 }]).center(Object.keys(seen).length === 7 ? ['七处', '都从寅推出'] : '');
        say(r ? { b: r[0], c: 'good', s: r[2], j: [r[1]] } : { b: '没有名目', c: '', s: '甲生人见' + z + '，这几条里没有提到。', j: [] });
      }
      draw();
      return { go: function (v) { P.set({ at: { 见: v.z } }); draw(); } };
    } },
    { t: '不为贵', w: '贵人坐在丑。拖「空」到它身上，拖「煞」到对面。', make: function (host, api, say) {
      var P = api.pan(host, { stars: { 贵: '丑', 空: '辰', 煞: '酉' }, look: { 贵: { t: '贵', wx: '木' }, 空: { t: '空', wx: '' }, 煞: { t: '煞', wx: '火' } }, drag: '空煞', hint: '空', onChange: draw });
      function draw() {
        var at = P.get().at, k = at.空 === '丑', c = at.煞 === '未', x = at.煞 === '戌', bad = k || c || x;
        P.mark({ 丑: bad ? 'bad' : 'good' }).star('贵', { cls: bad ? 'is-shang' : 'is-zhu' });
        P.lines(c ? [{ a: '煞', b: '贵', kind: 'chong' }] : x ? [{ a: '煞', b: '贵', kind: 'ke', bend: 0 }] : []);
        say(bad ? { b: '不为贵了', c: 'bad', s: [k ? '贵人落在空亡里，像有官职没有衙门。' : '', c ? '煞在未，和丑对冲。' : x ? '煞在戌，和丑相刑。' : ''].join(''), j: ['po'] } : { b: '贵人还在', c: 'good', s: '没有落空，也没有煞来刑冲。', j: [] });
      }
      draw();
      return { go: function () { P.set({ at: { 空: '丑', 煞: '酉' } }); draw(); } };
    } }
  ];

  function init(el, api) {
    var cur = -1, inst;
    el.innerHTML = '<div class="t"></div><p class="gt-wen"></p><div></div><div class="gt-jie" aria-live="polite"></div>';
    var t = el.children[0], w = el.children[1], jie = el.children[3];
    function say(r) { jie.innerHTML = '<b class="' + (r.c || '') + '">' + r.b + '</b><p>' + r.s + (r.tong ? '<span class="gt-tong">通用</span>' : '') + '</p>'; api.light(r.j); }
    function open(i) {
      cur = i; t.innerHTML = api.tabs(TI.map(function (x) { return x.t; }), i, 'data-t'); w.textContent = TI[i].w;
      var h = document.createElement('div'); el.replaceChild(h, el.children[2]); inst = TI[i].make(h, api, say);
    }
    t.addEventListener('click', function (e) { var b = e.target.closest('[data-t]'); if (b) { open(+b.dataset.t); t.querySelector('[aria-selected=true]').focus({ preventScroll: true }); } });
    open(0);
    return { go: function (v) { if (cur !== v.t) open(v.t); inst.go(v); } };
  }
  function test(ok, text) {
    function T(n) { return text['066-' + ('00' + n).slice(-3)]; }
    var lu = [58, 59, 60, 61].map(T).join('');
    GAN.split('').forEach(function (g) {
      ok(new RegExp(g + '[戊己]?禄在' + LU[g]).test(lu), g + ' 禄');
      Object.keys(QIN).forEach(function (k) { if (k + g === '印己') return; var a = GE[k][+ge(k, g)[1]]; ok(a[3][a[2].indexOf(g)] === LU[QIN[k].f(g)], g + QIN[k].n + ' 推出' + LU[QIN[k].f(g)] + '，歌诀是' + a[3][a[2].indexOf(g)]); });
    });
    ok(GAN.split('').every(function (g) { return T(95).indexOf(g + '食' + QIN.食.f(g)) >= 0; }), '十干食禄');
    Z.split('').forEach(function (z) { var s = zu(z), m = (T(107) + T(108)).indexOf(s.z + '马居' + s.马) >= 0 || T(108).indexOf(s.z + '马在' + s.马) >= 0; ok(m, s.z + ' 马'); ok((T(237) + T(238)).indexOf(s.z + '在' + s.将) >= 0, s.z + ' 将星'); ok(new RegExp(s.z + '人得.' + s.盖).test(T(129) + T(130)), s.z + ' 华盖'); });
    Object.keys(ZHOU).forEach(function (z) { ok(ju[ZHOU[z][1]], z); });
  }
  G.def('066', { zhi: '认准一个禄字，天福、天厨、印禄都推得出。', ju: ju, init: init, test: test });
})();
