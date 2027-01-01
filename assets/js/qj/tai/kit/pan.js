/* 汲玄楼 · 台面部件「星盘」（assets/css/tai/kit/pan.css，类名 pn-）
   十二宫圆盘，午上子下、巳左未右。星与神煞小签可拖、可点、可连线、可着色。
   用法：篇文件第一行写  // kit: pan
   最小例子：
     init: function (el, api) {
       el.innerHTML = '<p class="gt-wen">把木拖进水旺的宫。</p><div class="p"></div><div class="gt-jie"></div>';
       var P = api.pan(el.querySelector('.p'), { stars: { 木: '午', 水: '子' }, ming: '子', drag: '木', hint: '木', onChange: draw });
       function draw() { var s = P.get(); P.mark(s.at.木 === '子' ? { 子: 'good' } : {}); P.lines([{ a: '水', b: '木', kind: 'sheng' }]); api.light([…]); }
       draw();
       return { go: function (v) { P.set({ at: v }); draw(); } };
     }

   api.pan(host, 选项)
     stars   { 木:'子', 禄:'午' }。十一曜画成圆，其余（禄、刃、空亡…一到两字）画成小方签。宿盘可写 '子女'（宫＋宿）
     ming    命宫；mingDrag:true 可拖「命」                 ren   外圈十二人事宫；lord 宫主小字；xiu 二十八宿圈（星停到宿）
     drag    '木金' | ['木','空亡'] | true（全部）          tray  ['禄','空亡']：盘下托盘，可拖进拖出，不在盘上就停在托盘
     look    { 官:{ t:'官', wx:'木', star:true } } 改某颗的字、五行色、圆或签
     tap     'gong' | 'star' | 'both'：可点的东西；onTap({gong:'子'}) 或 onTap({star:'木'})
     hint    '木'：初次进来让它缓缓动，一碰就停              sky   true：盘心画地平，命宫转它也转，上昼下夜
     onChange(state, why)  why：'drag' 拖着换了宫，'drop' 松手，'key' 回车。P.set 不触发它，自己接着画
   P.get()                 { at:{木:'子',禄:null（在托盘）}, xiu:{木:'女'}, ming:'子' }
   P.set(部分, {anim})     { at:{木:'丑'}, ming:'寅', stars:{…整套换掉}, drag, mingDrag, tray, tap, ren:false（藏起，不挪位）, lord }；默认有过渡，anim:false 直接到位
   P.add(星, 宫)  P.remove(星)
   P.mark({ 子:'good' })   宫着色，整套替换：good bad at（紫，正说的宫） on（微亮） dim（退后）；good1 good2 good3、bad1… 由浅到深
   P.lines([{ a, b, kind, off, bad, bend }])  整套替换。a、b 是宫或星；kind：sheng ke（带箭头）gong（拱）jia（夹）（都指向 b）chong（冲，双向）diao（吊）；off 断了；bad 改朱色；good 改绿；dim 退淡；生克线自动往盘心弯，要直给 bend:0
   P.center('昼') 或 P.center(['拱', {t:'命宫得力', cls:'good'}])  盘心短字，首行大字，余行小字；'' 清掉
   P.star('木', { cls:'is-shang'（受伤）|'is-ying'（不在场）|'is-zhu'（加一圈）|'is-dim', lab:'福星', t, wx, star })  lab:'' 去掉小注；P.star() 全部复原
   P.slots(['巳','未'])    画几个虚位，提示可以落在这里                     P.hint('木')  让它动一动；P.hint() 停
   自己加画：P.g（星下面的 <g>）、P.top（星上面的 <g>）、P.xy('子', 半径)→{x,y}（盘心为 0,0）、P.sect('子', r0, r1)→扇形路径、P.R（各圈半径）、P.svg

   GJT.xing 纯函数（node 里可用）：
     wuxing(星) 日火月水、气木孛水罗火计土；sanhe(宫)→另两宫；duigong；jia(宫)→[后一位, 前一位]；step(宫,n)；fang(宫)→三合两宫＋对宫
     REN 十二人事宫名；renGong(命宫, '财帛')→宫；renAt(命宫, 宫)→'财帛'；qiang(人事宫名)→七强 true（029-009）
     en/nan/yong/chou(主) 生我、克我、我生（制难）、我克（党难）的五行；lei(星, 主)→恩 难 用 仇 同
     zhou(日宫, 命宫)→'昼'|'夜'；shi(日宫, 命宫)→生时；XIU 各宫宿度；xiuZhu(宿)→七政；stops(宫)→该宫可停的宿 */
(function () {
  'use strict';
  var G = window.GJT, Z = G.ZHI;
  var EL = { 日: '火', 月: '水', 气: '木', 孛: '水', 罗: '火', 计: '土', 木: '木', 火: '火', 土: '土', 金: '金', 水: '水' };
  var REN = ['命宫', '财帛', '兄弟', '田宅', '男女', '奴仆', '妻妾', '疾厄', '迁移', '官禄', '福德', '相貌'];
  /* 各宫自初度起所占的宿与宽（古度，同 059） */
  var XIU = {
    子: '女8.9 虚9 危12.6', 亥: '危3.4 室17 壁9 奎1.7', 戌: '奎16.3 娄12.8 胃3.7', 酉: '胃11.5 昴11 毕6.9',
    申: '毕9.6 觜0.5 参9.5 井8.8', 未: '井21.5 鬼2.5 柳3.9', 午: '柳9.6 星6.8 张15.3', 巳: '张2.5 翼20.3 轸10.1',
    辰: '轸8.7 角12 亢9 氐1.1', 卯: '氐14.9 房5 心6 尾3', 寅: '尾15 箕9.5 斗3.8', 丑: '斗19 牛7 女2.1'
  };
  var XZ = { 木: '角斗奎井', 金: '亢牛娄鬼', 土: '氐女胃柳', 日: '房虚昴星', 月: '心危毕张', 火: '尾室觜翼', 水: '箕壁参轸' };
  function mod(n, m) { m = m || 12; return ((n % m) + m) % m; }
  function near(a, b) { return mod(b - a + 6) - 6; }
  function ix(z) { return typeof z === 'number' ? mod(z) : Z.indexOf(z); }
  function step(z, n) { return Z[mod(ix(z) + n)]; }
  function wx(s) { return EL[s] || ''; }
  function back(map, v) { for (var k in map) if (map[k] === v) return k; }
  /* 停处：宫、宿、位置（以宫为单位，度数进则地支退）、宽。不足三度的一丝不设，除非此宿只有这一处 */
  var STOP = [], DUAN = [];
  (function () {
    var all = [];
    for (var i = 0; i < 12; i++) {
      var z = mod(-i), a = XIU[Z[z]].split(' ').map(function (s) { return [s[0], +s.slice(1)]; }), d = 0;
      var sum = a.reduce(function (n, t) { return n + t[1]; }, 0);
      a.forEach(function (t) {
        var p = z + 0.5 - (d + t[1] / 2) / sum, w = t[1] / sum, last = DUAN[DUAN.length - 1];
        all.push({ z: z, x: t[0], p: p, w: w, d: t[1] });
        if (last && last.x === t[0]) last.w += w; else DUAN.push({ x: t[0], a: z + 0.5 - d / sum, w: w });
        d += t[1];
      });
    }
    if (DUAN.length > 28) { var e = DUAN.pop(); DUAN[0].a += e.w; DUAN[0].w += e.w; }   // 女跨丑子，首尾相接
    STOP = all.filter(function (s) { return s.d >= 3 || all.filter(function (t) { return t.x === s.x; }).length === 1; });
  })();
  function stopsIn(z) { z = ix(z); return STOP.filter(function (s) { return s.z === z; }).sort(function (a, b) { return Math.abs(a.p - a.z) - Math.abs(b.p - b.z); }); }

  G.xing = {
    wuxing: wx, REN: REN, XIU: XIU, step: step,
    sanhe: function (z) { return [step(z, 4), step(z, 8)]; },
    duigong: function (z) { return step(z, 6); },
    jia: function (z) { return [step(z, -1), step(z, 1)]; },
    fang: function (z) { return [step(z, 4), step(z, 8), step(z, 6)]; },
    renGong: function (ming, n) { return step(ming, -REN.indexOf(n)); },
    renAt: function (ming, z) { return REN[mod(ix(ming) - ix(z))]; },
    qiang: function (n) { return [0, 1, 3, 4, 6, 9, 10].indexOf(REN.indexOf(n)) >= 0; },
    en: function (m) { return back(G.SHENG, wx(m)); },
    nan: function (m) { return back(G.KE, wx(m)); },
    yong: function (m) { return G.SHENG[wx(m)]; },
    chou: function (m) { return G.KE[wx(m)]; },
    lei: function (s, m) { s = wx(s); m = wx(m); return s === m ? '同' : G.SHENG[s] === m ? '恩' : G.KE[s] === m ? '难' : G.SHENG[m] === s ? '用' : '仇'; },
    zhou: function (ri, ming) { return mod(ix(ri) - ix(ming)) < 6 ? '昼' : '夜'; },
    shi: function (ri, ming) { return Z[mod(3 + ix(ri) - ix(ming))]; },
    xiuZhu: function (x) { for (var k in XZ) if (XZ[k].indexOf(x) >= 0) return k; },
    stops: function (z) { return stopsIn(z).map(function (s) { return s.x; }); }
  };

  var uid = 0;
  function f(n) { return (Math.round(n * 10) / 10).toString(); }
  function pol(p, r) { var a = (90 + p * 30) * Math.PI / 180; return { x: r * Math.cos(a), y: r * Math.sin(a) }; }
  function at(p, r) { var q = pol(p, r); return f(q.x) + ' ' + f(q.y); }
  function sect(p, r0, r1, h) {
    h = h || 0.5;
    return 'M' + at(p - h, r0) + 'L' + at(p - h, r1) + 'A' + r1 + ' ' + r1 + ' 0 0 1 ' + at(p + h, r1) + 'L' + at(p + h, r0) + 'A' + r0 + ' ' + r0 + ' 0 0 0 ' + at(p - h, r0) + 'Z';
  }
  function list(v) { return !v ? [] : typeof v === 'string' ? v.split('') : v.slice(); }
  /* 同宫 n 颗：[偏角（宫）, 第几圈] */
  var PAI = { 1: [[0, 0]], 2: [[0, 0], [0, 1]], 3: [[-.34, 0], [.34, 0], [0, 1]], 4: [[-.34, 0], [.34, 0], [-.42, 1], [.42, 1]], 5: [[-.34, 0], [.34, 0], [-.42, 1], [.42, 1], [0, 2]] };

  G.pan = function (host, o) {
    o = o || {};
    var id = 'pn' + (++uid), S = {}, N = {}, LOOK = {}, order = [], ming = o.ming === undefined ? null : ix(o.ming), pm = ming || 0;
    var dragSet = o.drag, mingDrag = !!o.mingDrag, tray = list(o.tray), tap = o.tap || '', lines = [], held = null, raf = 0, hinted = '';
    /* 各圈半径 */
    var RO = o.ren ? 145 : ming !== null ? 149 : 168, RX = 0;
    if (o.xiu) { RX = RO; RO -= 21; }
    var RI = RO - (o.xiu ? 27 : o.lord ? 38 : 31), R = { out: RX || RO, gong1: RO, gong0: RI, star: RI - 21, in2: RI - 53, in3: RI - 83, ren: 158, ming: o.ren ? 158 : (RX || RO) + 10 };
    var LANE = [R.star, R.in2, Math.max(8, R.in3)], ty = 198, hasTray = tray.length > 0 || o.tray;

    var h = '<defs>' + [['sheng', 'gt-m-sheng'], ['ke', 'gt-m-ke'], ['off', 'gt-m-off'], ['dim', 'gt-m-off']].map(function (m) {
      return '<marker id="' + id + m[0] + '" viewBox="0 0 8 8" refX="5" refY="4" markerWidth="8" markerHeight="8" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="' + m[1] + '" d="M0 0L8 4L0 8L2 4Z"/></marker>';
    }).join('') + '</defs>';
    h += '<circle class="pn-di" r="' + R.out + '"/>';
    if (o.sky) h += '<g class="pn-sky"><circle class="zhou" r="' + RI + '"/><path class="ye" d="M' + -RI + ' 0A' + RI + ' ' + RI + ' 0 0 0 ' + RI + ' 0Z"/><path class="ping" d="M' + -RI + ' 0H-36M36 0H' + RI + '"/></g>';
    h += '<g class="pn-gongs">' + Z.split('').map(function (z, i) {
      var p = pol(i, o.lord && !o.xiu ? RO - 13 : (RO + RI) / 2), q = pol(i, RI + 9), w = G.GONG[z];
      if (o.lord && o.xiu) { q = { x: p.x + 9, y: p.y + 1 }; p.x -= 7; }   // 宿盘地方窄，宫主写在宫名右边
      return '<g class="pn-gong" data-gong="' + z + '"><path d="' + sect(i, RI, RO) + '"/><text class="pn-zhi" x="' + f(p.x) + '" y="' + f(p.y) + '">' + z + '</text>' +
        (o.lord ? '<text class="pn-lord wx-' + wx(w) + '" x="' + f(q.x) + '" y="' + f(q.y) + '">' + w + '</text>' : '') + '</g>';
    }).join('') + '</g>';
    if (o.xiu) h += '<g class="pn-xius">' + DUAN.map(function (d) {
      var k = { 参: -.07, 毕: .05 }[d.x] || 0, q = pol(d.a - d.w / 2 + k, RX - 10);
      return '<path d="M' + at(d.a, RO) + 'L' + at(d.a, RX) + '"/><text class="wx-' + wx(G.xing.xiuZhu(d.x)) + '" data-xiu="' + d.x + '" x="' + f(q.x) + '" y="' + f(q.y) + '">' + d.x + '</text>';
    }).join('') + '</g>';
    if (o.ren) h += '<g class="pn-ren">' + REN.slice(1).map(function (n) { return '<text>' + n + '</text>'; }).join('') + '</g>';
    if (hasTray) h += '<g class="pn-tray"></g>';
    h += '<g class="pn-g"></g><g class="pn-slots"></g><g class="pn-lines"></g><g class="pn-xin"></g>';
    if (ming !== null) h += '<g class="pn-ming"><circle class="pn-hit" r="24"/>' + (o.ren ? '<rect x="-17" y="-11" width="34" height="22" rx="5"/><text>命宫</text>' : '<circle class="pn-mq" r="12"/><text>命</text>') + '</g>';
    h += '<g class="pn-stars"></g><g class="pn-top"></g>';
    var vb = [-172, -172, 344, hasTray ? 392 : 344];
    host.innerHTML = '<svg class="pn' + (o.sky ? ' has-sky' : '') + '" viewBox="' + vb.join(' ') + '" role="group" aria-label="十二宫星盘">' + h + '</svg>';
    var svg = host.firstChild, $ = function (q) { return svg.querySelector(q); };
    var gStars = $('.pn-stars'), gLines = $('.pn-lines'), gXin = $('.pn-xin'), gMing = $('.pn-ming'), gRen = $('.pn-ren'), gSky = $('.pn-sky'), gTray = $('.pn-tray');
    var gongs = [].slice.call(svg.querySelectorAll('.pn-gong'));

    function look(k) { return Object.assign({ t: k, wx: wx(k), star: !!EL[k], cls: '', lab: '' }, (o.look || {})[k], LOOK[k]); }
    function can(k) { return dragSet === true || list(dragSet).indexOf(k) >= 0; }
    function slotX(k) { var n = tray.length, i = tray.indexOf(k), w = Math.min(62, 330 / n); return (i - (n - 1) / 2) * w; }

    /* 定位：把 '子'、'子女'、null 读成一颗的落处 */
    function read(k, v) {
      if (!v) return { z: null, x: '' };
      var z = ix(v[0]);
      if (!o.xiu) return { z: z, x: '', p: z };
      var c = stopsIn(z), s = c.filter(function (t) { return t.x === v[1]; })[0] || c[0];
      return { z: z, x: s.x, p: s.p };
    }
    /* 排位：给每颗算出该停的地方 */
    function layout() {
      var by = {};
      order.forEach(function (k) {
        var s = S[k];
        s.n = 1;
        if (s.z === null) { s.to = { x: slotX(k), y: ty }; s.pol = null; return; }
        (by[s.z] = by[s.z] || []).push(k);
      });
      if (o.xiu) {   // 宿盘：角度不动，挤了就往里让一圈
        var done = [[], [], []];
        order.filter(function (k) { return S[k].z !== null; }).forEach(function (k) {
          var s = S[k], l = 0;
          while (l < 2 && done[l].some(function (p) { return Math.abs(near(p, s.p)) * Math.PI / 6 * LANE[l] < 32; })) l++;
          done[l].push(s.p); s.pol = { p: s.p, r: LANE[l] }; s.to = pol(s.p, LANE[l]);
        });
        return;
      }
      Object.keys(by).forEach(function (z) {
        var a = by[z], n = a.length, t = PAI[Math.min(5, n)];
        if (n === 2 && !by[mod(+z + 1)] && !by[mod(+z - 1)]) t = [[-.38, 0], [.38, 0]];
        a.forEach(function (k, i) {
          var s = S[k], c = t[i] || [(i % 2 ? .5 : -.5), 2];
          s.n = n; s.pol = { p: +z + c[0], r: LANE[c[1]] }; s.to = pol(s.pol.p, s.pol.r);
        });
      });
    }

    function place() {
      order.forEach(function (k) { var s = S[k]; N[k].setAttribute('transform', 'translate(' + f(s.cx) + ' ' + f(s.cy) + ')'); labAt(k); });
      if (gMing) { var q = pol(pm, R.ming); gMing.setAttribute('transform', 'translate(' + f(q.x * (o.ren ? 1.03 : 1)) + ' ' + f(q.y) + ')'); }
      if (gRen) [].forEach.call(gRen.children, function (t, i) { var q = pol(pm - i - 1, R.ren); t.setAttribute('x', f(q.x * 1.03)); t.setAttribute('y', f(q.y)); });
      if (gSky) gSky.setAttribute('transform', 'rotate(' + f((pm - 3.5) * 30) + ')');
      paintLines();
    }
    function labAt(k) { var t = N[k].querySelector('.pn-lab'); if (t) t.setAttribute('y', S[k].cy > 40 ? -26 : 26); }
    /* 走位：盘上的沿圈转，进出托盘的直走 */
    function walk(ms) {
      cancelAnimationFrame(raf);
      layout();
      order.forEach(function (k) { N[k].querySelector('.pn-b').style.transform = S[k].n > 2 && k !== held ? 'scale(.86)' : ''; });
      if (ms && window.matchMedia('(prefers-reduced-motion: reduce)').matches) ms = 0;
      var from = {}, m0 = pm, dm = ming === null || held === '命' ? 0 : near(pm, ming), t0 = 0;
      order.forEach(function (k) {
        var s = S[k], r = Math.hypot(s.cx, s.cy);
        from[k] = { x: s.cx, y: s.cy, r: r, p: Math.atan2(s.cy, s.cx) * 6 / Math.PI - 3 };
        from[k].pol = s.pol && r > 24 && s.cy < 176;
      });
      function one(t) {
        t0 = t0 || t;
        var u = ms ? Math.min(1, (t - t0) / ms) : 1, e = 1 - Math.pow(1 - u, 3);
        order.forEach(function (k) {
          if (k === held) return;
          var s = S[k], a = from[k] || { x: s.to.x, y: s.to.y };
          if (a.pol && u < 1) { var q = pol(a.p + near(a.p, s.pol.p) * e, a.r + (s.pol.r - a.r) * e); s.cx = q.x; s.cy = q.y; }
          else { s.cx = a.x + (s.to.x - a.x) * e; s.cy = a.y + (s.to.y - a.y) * e; }
        });
        if (held !== '命' && ming !== null) pm = u < 1 ? m0 + dm * e : ming;
        place();
        if (u < 1) raf = requestAnimationFrame(one);
      }
      if (ms) raf = requestAnimationFrame(one); else one(1);
    }

    /* 星的样子 */
    function dress(k) {
      var L = look(k), n = N[k], c = can(k), two = L.t.length > 1, w = two ? 38 : 27;
      n.setAttribute('class', 'pn-star gt-node' + (L.wx ? ' wx-' + L.wx : '') + (L.star ? '' : ' pn-qian') + (L.cls ? ' ' + L.cls : '') + (c ? ' is-tuo' : '') + (k === held ? ' is-na' : '') + (k === hinted ? ' is-hint' : ''));
      n.innerHTML = '<g class="pn-b">' + '<circle class="pn-hit" r="24"/>' + (L.star ? '<circle class="pn-q" r="17"/><circle class="pn-zhu" r="21"/>' : '<rect class="pn-q" x="' + -w / 2 + '" y="-13" width="' + w + '" height="26" rx="5"/>') +
        '<text class="pn-t' + (two ? ' er' : '') + '">' + G.esc(L.t) + '</text></g>' + (L.lab ? '<text class="pn-lab">' + G.esc(L.lab) + '</text>' : '');
      if (S[k]) labAt(k);
      say(k);
    }
    function say(k) {
      var n = N[k], c = can(k), b = c || tap === 'star' || tap === 'both', s = S[k];
      if (!b) { n.removeAttribute('role'); n.removeAttribute('tabindex'); return; }
      n.setAttribute('role', 'button'); n.setAttribute('tabindex', '0');
      n.setAttribute('aria-label', look(k).t + (s.z === null ? '，在盘外' : '，在' + Z[s.z] + '宫' + (s.x ? s.x + '宿' : '')) + (c ? '，回车挪一宫' : ''));
    }
    function put(k, v) {
      var s = S[k], r = read(k, v);
      if (!s) {
        s = S[k] = { cx: null }; order.push(k);
        var n = N[k] = document.createElementNS('http://www.w3.org/2000/svg', 'g');
        n.setAttribute('data-star', k); gStars.appendChild(n); bind(k, n);
        Object.assign(s, r); layout();
        s.cx = s.to.x; s.cy = s.to.y; dress(k);
      } else Object.assign(s, r);
      say(k);
    }
    function drop(k) { if (!S[k]) return; delete S[k]; order.splice(order.indexOf(k), 1); N[k].remove(); delete N[k]; }
    function raise(k) { order.forEach(function (j) { if (j !== k) gStars.insertBefore(N[j], N[k]); }); }   // 挪别人，不动手里这颗，免得触摸中断

    function state() {
      var r = { at: {}, xiu: {}, ming: ming === null ? null : Z[ming] };
      order.forEach(function (k) { r.at[k] = S[k].z === null ? null : Z[S[k].z]; if (S[k].x) r.xiu[k] = S[k].x; });
      return r;
    }
    function fire(why) { if (o.onChange) o.onChange(state(), why); }
    function hover(z) { gongs.forEach(function (g, i) { g.classList.toggle('is-hover', i === z); }); }

    /* 拖一颗 */
    function bind(k, n) {
      var off, moved, was, p0;
      G.drag(n, {
        start: function (p) {
          hint();
          was = S[k].z; moved = false; p0 = p; off = { x: S[k].cx - p.x, y: S[k].cy - p.y };
          if (!can(k)) return tap === 'star' || tap === 'both' ? undefined : false;
        },
        move: function (p) {
          if (!can(k)) return;
          if (!moved) {
            if (Math.hypot(p.x - p0.x, p.y - p0.y) < 4) return;
            moved = true; cancelAnimationFrame(raf); held = k; raise(k); n.classList.add('is-na'); svg.classList.add('is-zhua');
            n.querySelector('.pn-b').style.transform = '';
          }
          var s = S[k], x = p.x + off.x, y = p.y + off.y, r = Math.hypot(x, y), T;
          s.cx = Math.max(-168, Math.min(168, x)); s.cy = Math.max(-168, Math.min(hasTray ? ty + 12 : 168, y));
          if (hasTray && tray.indexOf(k) >= 0 && y > 170) T = { z: null, x: '' };
          else if (r < 26) T = s.z === null ? null : { z: s.z, x: s.x, p: s.p };
          else {
            var a = mod(Math.atan2(y, x) * 6 / Math.PI - 3);
            if (o.xiu) { var t = STOP.reduce(function (b, q) { return Math.abs(near(a, q.p)) < Math.abs(near(a, b.p)) ? q : b; }); T = { z: t.z, x: t.x, p: t.p }; }
            else { var z = mod(Math.round(a)); if (s.z !== null && z !== s.z && Math.abs(near(a, s.z)) < 0.56) z = s.z; T = { z: z, x: '', p: z }; }
          }
          if (T && (T.z !== s.z || T.x !== s.x)) { Object.assign(s, T); hover(s.z); say(k); walk(200); fire('drag'); }
          else { hover(s.z); place(); }
        },
        end: function () {
          if (moved) { held = null; n.classList.remove('is-na'); svg.classList.remove('is-zhua'); hover(-1); walk(260); fire('drop'); return; }
          if (tap === 'star' || tap === 'both') { if (o.onTap) o.onTap({ star: k }); }
          else if (S[k].z === null) next(k);   // 托盘里的，点一下也上盘
        }
      });
      n.addEventListener('keydown', function (ev) {
        if (ev.key !== 'Enter' && ev.key !== ' ') return;
        ev.preventDefault(); hint();
        if (can(k)) next(k); else if (o.onTap) o.onTap({ star: k });
      });
    }
    function next(k) {
      var s = S[k];
      if (s.z === null) put(k, Z[ming === null ? 0 : ming]);
      else if (o.xiu) { var i = STOP.slice().sort(function (a, b) { return a.p - b.p; }), c = i.filter(function (t) { return t.p > s.p + 1e-6; })[0] || i[0]; put(k, Z[c.z] + c.x); }
      else put(k, Z[mod(s.z + 1)]);
      walk(260); fire('key');
    }
    if (gMing) {
      G.drag(gMing, {
        start: function () { if (!mingDrag) return false; hint(); cancelAnimationFrame(raf); walk(0); held = '命'; gMing.classList.add('is-na'); svg.classList.add('is-zhua'); },
        move: function (p) {
          if (Math.hypot(p.x, p.y) < 26) return;
          pm = mod(Math.atan2(p.y, p.x) * 6 / Math.PI - 3);
          var z = mod(Math.round(pm));
          if (z !== ming) { ming = z; fire('drag'); }
          place();
        },
        end: function () { held = null; gMing.classList.remove('is-na'); svg.classList.remove('is-zhua'); walk(260); fire('drop'); }
      });
      gMing.addEventListener('keydown', function (ev) { if (mingDrag && (ev.key === 'Enter' || ev.key === ' ')) { ev.preventDefault(); ming = mod(ming + 1); walk(260); fire('key'); } });
    }
    function dressMing() {
      if (!gMing) return;
      gMing.classList.toggle('is-tuo', mingDrag);
      if (mingDrag) { gMing.setAttribute('role', 'button'); gMing.setAttribute('tabindex', '0'); gMing.setAttribute('aria-label', '命宫，回车挪一宫'); }
      else { gMing.removeAttribute('role'); gMing.removeAttribute('tabindex'); }
    }
    function dressGong() {
      var b = tap === 'gong' || tap === 'both';
      gongs.forEach(function (g) {
        g.classList.toggle('is-dian', b);
        if (b) { g.setAttribute('role', 'button'); g.setAttribute('tabindex', '0'); g.setAttribute('aria-label', g.getAttribute('data-gong') + '宫'); } else { g.removeAttribute('role'); g.removeAttribute('tabindex'); }
      });
    }
    $('.pn-gongs').addEventListener('click', function (ev) { var g = ev.target.closest('.pn-gong'); if (g && (tap === 'gong' || tap === 'both') && o.onTap) { hint(); o.onTap({ gong: g.getAttribute('data-gong') }); } });
    /* 外圈人事宫名也当宫点 */
    if (gRen) gRen.addEventListener('click', function (ev) { var i = [].indexOf.call(gRen.children, ev.target); if (i >= 0 && (tap === 'gong' || tap === 'both') && o.onTap) { hint(); o.onTap({ gong: Z[mod(ming - i - 1)] }); } });
    $('.pn-gongs').addEventListener('keydown', function (ev) { if (ev.key !== 'Enter' && ev.key !== ' ') return; var g = ev.target.closest('.pn-gong'); if (g && o.onTap) { ev.preventDefault(); o.onTap({ gong: g.getAttribute('data-gong') }); } });
    function dressTray() {
      if (!gTray) return;
      gTray.innerHTML = tray.map(function (k) { return '<circle cx="' + f(slotX(k)) + '" cy="' + ty + '" r="3"/>'; }).join('');
    }

    /* 线 */
    function end(v) {
      if (S[v]) return S[v].z === null && v !== held ? null : { x: S[v].cx, y: S[v].cy, r: look(v).star ? 19 : 17, s: 1 };
      var i = Z.indexOf(v);
      if (i < 0) return null;
      var q = pol(i, RI); return { x: q.x, y: q.y, r: 0 };
    }
    function paintLines() {
      gLines.innerHTML = lines.map(function (l) {
        var a = end(l.a), b = end(l.b), k = l.kind || 'sheng';
        if (!a || !b) return '';
        var d = Math.hypot(a.x - b.x, a.y - b.y);
        if (d < a.r + b.r + 6) return '';
        var col = l.off ? 'off' : l.bad || k === 'ke' || (k === 'chong' && !l.good) ? 'ke' : k === 'diao' && !l.good ? 'dim' : 'sheng';
        var bend = l.bend, ar = k !== 'diao', mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2;
        if (bend === undefined) bend = k === 'sheng' || k === 'ke' ? Math.hypot(mx, my) * .7 * ((b.y - a.y) * -mx + (b.x - a.x) * my > 0 ? 1 : -1) : 0;   // 生克线往盘心弯，绕开中间的星
        var w = G.arrow(a.x, a.y, b.x, b.y, a.r + 2, b.r + (ar ? 6 : 2), bend);
        return '<g class="pn-l is-' + k + ' c-' + col + (l.off ? ' is-off' : '') + (l.dim ? ' is-dim' : '') + '"><path d="' + w.d + '"' + (ar && !l.dim ? ' marker-end="url(#' + id + col + ')"' : '') + (k === 'chong' && !l.dim ? ' marker-start="url(#' + id + col + ')"' : '') + '/>' +
          (l.off ? '<path class="x" d="M' + f(w.mx - 5) + ' ' + f(w.my - 5) + 'l10 10m0-10l-10 10"/>' : '') + '</g>';
      }).join('');
    }

    function hint(k) {
      if (hinted && N[hinted]) N[hinted].classList.remove('is-hint');
      if (gMing) gMing.classList.toggle('is-hint', k === '命');
      hinted = k || '';
      if (N[hinted]) N[hinted].classList.add('is-hint');
    }

    var P = {
      svg: svg, g: $('.pn-g'), top: $('.pn-top'), R: R,
      get: state,
      set: function (v, a) {
        if (v.tray !== undefined) { tray = list(v.tray); }
        if (v.tap !== undefined) { tap = v.tap; dressGong(); }
        if (v.drag !== undefined) dragSet = v.drag;
        if (v.mingDrag !== undefined) { mingDrag = !!v.mingDrag; dressMing(); }
        if (v.ren !== undefined) svg.classList.toggle('no-ren', !v.ren);
        if (v.lord !== undefined) svg.classList.toggle('no-lord', !v.lord);
        if (v.stars) { order.slice().forEach(function (k) { if (v.stars[k] === undefined && tray.indexOf(k) < 0) drop(k); else if (v.stars[k] === undefined) put(k, null); }); Object.keys(v.stars).forEach(function (k) { put(k, v.stars[k]); }); }
        if (v.at) Object.keys(v.at).forEach(function (k) { put(k, v.at[k]); });
        if (v.xiu) Object.keys(v.xiu).forEach(function (k) { var s = S[k], z = s && s.z !== null && stopsIn(s.z).some(function (t) { return t.x === v.xiu[k]; }) ? s.z : STOP.filter(function (t) { return t.x === v.xiu[k]; }).sort(function (x, y) { return y.w - x.w; })[0].z; put(k, Z[z] + v.xiu[k]); });
        if (v.ming !== undefined && ming !== null) ming = ix(v.ming);
        tray.forEach(function (k) { if (!S[k]) put(k, null); });
        if (v.tray !== undefined) { order.slice().forEach(function (k) { if (S[k].z === null && tray.indexOf(k) < 0) drop(k); }); dressTray(); }
        if (v.drag !== undefined || v.tap !== undefined) order.forEach(dress);
        walk(a && a.anim === false ? 0 : 420);
        return P;
      },
      add: function (k, z) { put(k, z); walk(260); return P; },
      remove: function (k) { if (tray.indexOf(k) >= 0) put(k, null); else drop(k); walk(260); return P; },
      mark: function (m) { m = m || {}; gongs.forEach(function (g, i) { var v = m[Z[i]] || ''; g.classList.remove.apply(g.classList, [].filter.call(g.classList, function (c) { return /^m-/.test(c); })); v.split(' ').forEach(function (c) { if (c) g.classList.add('m-' + c); }); }); return P; },
      lines: function (a) { lines = a || []; paintLines(); return P; },
      center: function (c) {
        var a = (!c ? [] : Array.isArray(c) ? c : [c]).map(function (t) { return typeof t === 'string' ? { t: t } : t; }), y = -(a.length - 1) * 9;
        var w = a.reduce(function (m, t, i) { return Math.max(m, t.t.length * (i ? 12 : 20)); }, 0);
        gXin.innerHTML = a.length ? '<rect x="' + f(-w / 2 - 8) + '" y="' + f(y - 17) + '" width="' + (w + 16) + '" height="' + (34 + (a.length - 1) * 18) + '" rx="12"/>' + a.map(function (t, i) { return '<text class="' + (i ? 'xiao ' : '') + (t.cls || '') + '" y="' + f(y + i * 21) + '">' + G.esc(t.t) + '</text>'; }).join('') : '';
        return P;
      },
      star: function (k, v) {
        if (!k) { LOOK = {}; order.forEach(dress); return P; }
        LOOK[k] = Object.assign(LOOK[k] || {}, v); if (N[k]) dress(k); paintLines(); return P;
      },
      slots: function (a) { $('.pn-slots').innerHTML = (a || []).map(function (z) { var q = pol(ix(z), R.star); return '<circle cx="' + f(q.x) + '" cy="' + f(q.y) + '" r="17"/>'; }).join(''); return P; },
      hint: function (k) { hint(k); return P; },
      xy: function (z, r) { return pol(ix(z), r === undefined ? R.star : r); },
      sect: function (z, r0, r1) { return sect(ix(z), r0, r1); }
    };
    dressMing(); dressGong(); dressTray();
    Object.keys(o.stars || {}).forEach(function (k) { put(k, o.stars[k]); });
    tray.forEach(function (k) { if (!S[k]) put(k, null); });
    layout(); order.forEach(function (k) { S[k].cx = S[k].to.x; S[k].cy = S[k].to.y; });
    walk(0);
    if (o.hint) hint(o.hint);
    return P;
  };
})();
