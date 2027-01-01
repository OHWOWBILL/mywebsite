/* 部件 zhu · 四柱台（子平各篇共用）。用它的篇，文件首行写：// kit: zhu
   ─────────────────────────────────────────────────────────────
   三层，按需取用：
   一 GJT.ba        纯函数：十神、藏干、合冲刑害、两遁、根、长生……（node 里可跑）
   二 GJT.zhu(host, o)   画一副四柱，可点换、可拖放，力线自己避字
   三 GJT.zhuTai({…})    整台：小题 + 问句 + 四柱 + 结果 + 引文 + 自核。多数篇只写数据与一个 duan(S) 就成

   【位置】 n 年 y 月 r 日 s 时 d 大运 l 流年。'y' 整柱，'y.g' 干，'y.z' 支，'y.癸' 月支里藏的癸。

   【线】 一个字符串，空格分开，前加 - 即断了（虚线打叉）：
     'n.g>y.g' 生   'n.g×r.g' 克   'y.g=r.g' 合   'y.z!s.z' 冲   'n.z~y.z' 刑   'n.z?y.z' 害
     或对象 { a, b, kind:'sheng|ke|he|chong|xing|hai|gong', off, lab }；合冲刑害线中自带一字，lab:'' 不写。
     虚出来的字：{ a:'r.z', b:'s.z', kind:'gong', xu:'子' } 两支夹一空位；
                 { a:['n.z','y.z'], kind:'chong'|'he', xu:'子' } 几支一起冲出、合出一个字；shi:true 填实了。

   【记号】 { 'y.g':'good' } good 得力 · bad 为害 · hurt 受伤 · dim 不论 · at 正看这里。整柱 'y'、藏干 'y.癸' 也可。

   【最小例子 · 整台】
     GJT.def('122', GJT.zhuTai({
       zhi: '一句主旨',
       ju: { guan: { at:'122-032', q:'逐字引文', go:[0, { s:'辛酉', put:{ d:'乙丑' } }] } },   // [第几小题, 给 Z.set 的局]
       ti: [{ t:'小题名', w:'现在要你做什么', note:'书中例某某',                                // note 可省，也可是 fn(S)
              pan: { zhu:['己未','戊辰','戊辰','庚申'], yun:'', slots:{ s:['庚申','辛酉'] }, tray:['乙丑','癸亥'] },
              duan: function (S) {       // S 见 Z.get()。返回：
                return { b:'一句结果', c:'good'|'bad'|'', s:'一两句理', j:['guan'], tong:0|1, links:'s.g×d.g', marks:{ 'd.g':'hurt' } };
              } }],
       more: function (ok, each, text) {}   // 另加的自核，可省。each(第几题, fn(S, D)) 走遍那一题能到的局
     }));
     自核已包：能到的每个局干支成柱、合两遁；每条线生克合冲不错；每个 j 有句；每个 go 到得了且点亮本句。

   【最小例子 · 只要四柱】
     var Z = GJT.zhu(host, { zhu:['甲子','丙寅','戊辰','庚申'], slots:{ 's':['庚申','辛酉'] }, links:function (S) { return 'y.g>r.g'; }, onChange:function (S, why) {} });

   【o】 zhu    四柱。缺字用全角空格，如 '　子'；整柱空写 ''（空位，等字来填）
        yun nian  null 不画这一柱；'' 画个空位；'壬申'；单写一支 '子' 也可（只有支）
        slots  点一下换下一个，下一个字作小圈压在旁边。{ 's':['庚申','辛酉'], 'n.g':['丙','丁'] }，头一个须是起局
        tray   台下一排字，点或拖进去，再点拿走。'乙丑' 或 { t:'乙丑', to:'d'|['n','s'], lab:'官运' }
               不写 to：进同类的空位；没有空位而有运柱，进运柱。to 指着有字的柱，就暂时盖住它，拿走复原
        one    true：台下的字一次只放一个
        ss     天干上标十神（默认 true）；{ 七煞:'偏官' } 改称呼；fn(位置, 十神, 干) 自定；false 不标
        cang   true 全画；'lit'（默认）只亮线与记号用到的，其余压暗；false 不画
        links marks  fn(S)
        di     true 一开始就留出支下的地方（合冲拱要用；不写则用到时自动长高，只长不缩。整台 zhuTai 会先走一遍替你留好）
        hint   false 不要进来时那一下轻动
        name   { s:'时' } 改柱名；lab 给读屏的图名
   【Z】 get() → { zhu:[四柱], yun, nian, c:{ 'y.g':'丙', … }（空是 ''）, put:{ 位置:字 }, has(字) 干支里有没有明见, cang(字) → 藏在哪几处 ['y.癸'] }
        set(部分) 换局：{ s:'辛酉' } {'n.g':'丙'} { put:{ d:'乙丑' } } 或上面任何一项 o；给了 zhu 就清掉放进去的字。不触发 onChange
        draw() 重画   hint(位置|'tray') 轻动一下   svg
   onChange(S, { by:'slot'|'put'|'take', at, zi })：只在读者动手后叫。
   画面宽 320，手机上约 1:1；高 218，支下有线 +36，有 tray +58。 */
(function () {
  'use strict';
  var G = window.GJT, GAN = G.GAN, ZHI = G.ZHI, GWX = G.GWX, ZWX = G.ZWX;

  /* ───── 一 纯函数 ───── */
  var CANG = { 子: '癸', 丑: '己癸辛', 寅: '甲丙戊', 卯: '乙', 辰: '戊乙癸', 巳: '丙庚戊', 午: '丁己', 未: '己丁乙', 申: '庚壬戊', 酉: '辛', 戌: '戊辛丁', 亥: '壬甲' };
  var SS = ['比肩', '劫财', '食神', '伤官', '偏财', '正财', '七煞', '正官', '偏印', '正印'];
  var HUA = '土金水木火', WU = '木火土金水';
  var CS = ['长生', '沐浴', '冠带', '临官', '帝旺', '衰', '病', '死', '墓', '绝', '胎', '养'], CS0 = [11, 6, 2, 9, 2, 9, 5, 0, 8, 3];
  var LIU = { 子丑: '土', 寅亥: '木', 卯戌: '火', 辰酉: '金', 巳申: '水', 午未: '土' }, SAN = { 申子辰: '水', 寅午戌: '火', 巳酉丑: '金', 亥卯未: '木' };
  var HAI = '子未 丑午 寅巳 卯辰 申亥 酉戌', XING = '寅巳 巳申 寅申 丑戌 戌未 丑未 子卯 辰辰 午午 酉酉 亥亥';
  function gi(g) { return GAN.indexOf(g); }
  function zi(z) { return ZHI.indexOf(z); }
  function md(a, n) { return ((a % n) + n) % n; }
  function pair(s, a, b) { return s.indexOf(a + b) >= 0 || s.indexOf(b + a) >= 0; }
  var ba = {
    CANG: CANG, SS: SS,
    shishen: function (ri, g) { return SS[md(WU.indexOf(GWX[g]) - WU.indexOf(GWX[ri]), 5) * 2 + (gi(ri) % 2 === gi(g) % 2 ? 0 : 1)]; },
    cang: function (z) { return CANG[z] ? CANG[z].split('') : []; },                                   // 本气、中气、余气
    he5: function (a, b) { return a && b && Math.abs(gi(a) - gi(b)) === 5 ? HUA[Math.min(gi(a), gi(b))] : ''; },   // 五合，给化的五行
    chong: function (a, b) { return !!a && !!b && zi(a) >= 0 && zi(b) >= 0 ? md(zi(a) - zi(b), 12) === 6 : false; },
    liuhe: function (a, b) { return LIU[a + b] || LIU[b + a] || ''; },
    sanhe: function (zs) {                                                                             // 传一串支；三支全给五行，不全给 ''
      for (var k in SAN) if (k.split('').every(function (z) { return zs.indexOf(z) >= 0; })) return SAN[k];
      return '';
    },
    banhe: function (a, b) { for (var k in SAN) if (a !== b && k.indexOf(a) >= 0 && k.indexOf(b) >= 0) return SAN[k]; return ''; },   // 三合里的两支
    xing: function (a, b) { return !!a && !!b && pair(XING, a, b); },                                  // 三刑、子卯、自刑
    hai: function (a, b) { return !!a && !!b && pair(HAI, a, b); },
    kong: function (gz) { var i = ba.idx(gz), x = (i - i % 10) % 12; return [ZHI[md(x + 10, 12)], ZHI[md(x + 11, 12)]]; },
    yue: function (ng, z) { return GAN[(gi(ng) % 5 * 2 + 2 + md(zi(z) - 2, 12)) % 10]; },               // 五虎遁：年干、月支 → 月干
    shi: function (rg, z) { return GAN[(gi(rg) % 5 * 2 + zi(z)) % 10]; },                               // 五鼠遁：日干、时支 → 时干
    gen: function (ri, zs, yin) {                                                                      // 根：支中藏的同类；yin 为真，生它的也算
      var l = [];
      zs.forEach(function (z, i) { ba.cang(z).forEach(function (g, k) { if (GWX[g] === GWX[ri] || (yin && G.SHENG[GWX[g]] === GWX[ri])) l.push({ i: i, zhi: z, gan: g, k: k }); }); });
      return { you: l.length > 0, zhong: !l.length ? '无' : l.some(function (x) { return x.k === 0; }) ? '重' : '轻', list: l };   // 有本气根为重，只中余气为轻
    },
    /* 十二长生：阳顺阴逆，戊己随丙丁。书中别处有阴阳同生、土随水长生的说法，用到时先对本篇原文 */
    cs: function (g, z) { return CS[gi(g) % 2 ? md(CS0[gi(g)] - zi(z), 12) : md(zi(z) - CS0[gi(g)], 12)]; },
    jiazi: function (i) { i = md(i, 60); return GAN[i % 10] + ZHI[i % 12]; },
    idx: function (gz) { for (var i = 0; i < 60; i++) if (ba.jiazi(i) === gz) return i; return -1; },
    okPan: function (p) {                                                                              // 四柱成不成立：干支同阴阳、月合五虎遁、时合五鼠遁；缺的字不查。返回 '' 或错处
      var e = '';
      function f(s, i) { var x = s && s[i]; return x && x !== '　' && x !== ' ' ? x : ''; }
      p.forEach(function (s) { var a = f(s, 0), b = f(s, 1); if (a && gi(a) < 0 || b && zi(b) < 0) e = s + ' 不是干支'; else if (a && b && gi(a) % 2 !== zi(b) % 2) e = s + ' 不成柱'; });
      if (!e && f(p[0], 0) && f(p[1], 0) && f(p[1], 1) && ba.yue(p[0][0], p[1][1]) !== p[1][0]) e = p[0][0] + '年 ' + p[1] + ' 月不合五虎遁';
      if (!e && f(p[2], 0) && f(p[3], 0) && f(p[3], 1) && ba.shi(p[2][0], p[3][1]) !== p[3][0]) e = p[2][0] + '日 ' + p[3] + ' 时不合五鼠遁';
      return e;
    }
  };
  G.ba = ba;

  /* ───── 线的写法 ───── */
  var OP = { '>': 'sheng', '×': 'ke', '=': 'he', '!': 'chong', '~': 'xing', '?': 'hai' }, ZI = { he: '合', chong: '冲', xing: '刑', hai: '害' };
  function parse(l) {
    if (!l) return [];
    if (typeof l !== 'string') return [].concat.apply([], l.map(function (x) { return typeof x === 'string' ? parse(x) : [x]; }));
    return l.split(' ').filter(Boolean).map(function (t) {
      var off = t[0] === '-', m = /^(.+?)([>×=!~?])(.+)$/.exec(off ? t.slice(1) : t);
      return { a: m[1], b: m[3], kind: OP[m[2]], off: off };
    });
  }

  /* ───── 局 ───── */
  var LIE = 'nyrsdl', MING = { n: '年', y: '月', r: '日', s: '时', d: '运', l: '流年' };
  function two(s) { s = s || ''; return s.length === 1 ? (zi(s) >= 0 ? ['', s] : [s, '']) : [s[0], s[1]].map(function (c) { return !c || c === ' ' || c === '　' ? '' : c; }); }
  function Ju(o) {   // 不碰 DOM 的那一半：底子 B、放进去的 P
    var me = { o: {}, B: {}, P: [] };
    function write(at, v) { if (at.length === 1) me.B[at] = two(v); else me.B[at[0]][at[2] === 'g' ? 0 : 1] = v; }
    me.items = function () {
      return (me.o.tray || []).map(function (x) {
        if (typeof x === 'string') x = { t: x };
        var k = x.t.length > 1 ? '' : gi(x.t) >= 0 ? '.g' : '.z', to = x.to ? [].concat(x.to) : null;
        if (!to) {
          to = LIE.split('').filter(function (c) { return me.B[c] && (k ? !me.B[c][k === '.g' ? 0 : 1] : !me.B[c][0] && !me.B[c][1]); });
          if (me.B.d) to = to.filter(function (c) { return c !== 'd'; }).concat('d');
          to = to.map(function (c) { return c + k; });
        }
        return { t: x.t, to: to, lab: x.lab };
      });
    };
    me.set = function (p) {
      if (p.zhu) { me.P = []; p.zhu.forEach(function (z, i) { me.B[LIE[i]] = two(z); }); }
      if ('yun' in p) me.B.d = p.yun == null ? null : two(p.yun);
      if ('nian' in p) me.B.l = p.nian == null ? null : two(p.nian);
      Object.keys(p).forEach(function (k) { if (/^[nyrsdl](\.[gz])?$/.test(k)) write(k, p[k]); else if (k !== 'put' && k !== 'zhu' && k !== 'yun' && k !== 'nian') me.o[k] = p[k]; });
      if (p.put) {
        me.P = []; var T = me.items();
        Object.keys(p.put).forEach(function (at) { if (p.put[at]) me.P.push({ at: at, t: p.put[at], i: T.findIndex(function (x) { return x.t === p.put[at] && x.to.indexOf(at) >= 0; }) }); });
      }
    };
    me.get = function () {
      var c = {}, S = { c: c, put: {} };
      LIE.split('').forEach(function (k) { var b = me.B[k]; if (b) { c[k + '.g'] = b[0]; c[k + '.z'] = b[1]; } });
      me.P.forEach(function (p) { S.put[p.at] = p.t; if (p.at.length === 1) { var t = two(p.t); c[p.at + '.g'] = t[0]; c[p.at + '.z'] = t[1]; } else c[p.at] = p.t; });
      function z(k) { return me.B[k] ? (c[k + '.g'] || c[k + '.z'] ? (c[k + '.g'] || '　') + (c[k + '.z'] || '　') : '') : null; }
      S.zhu = ['n', 'y', 'r', 's'].map(z); S.yun = z('d'); S.nian = z('l');
      S.has = function (x) { return Object.keys(c).some(function (k) { return c[k] === x; }); };
      S.cang = function (g) { return Object.keys(c).filter(function (k) { return k[2] === 'z' && c[k] && CANG[c[k]].indexOf(g) >= 0; }).map(function (k) { return k[0] + '.' + g; }); };
      return S;
    };
    me.cyc = function (at) {   // 点换：下一个字
      var l = (me.o.slots || {})[at], now = me.get().c, cur = at.length > 1 ? now[at] : (now[at + '.g'] || '') + (now[at + '.z'] || ''), i = l.indexOf(cur);
      return l[(i + 1) % l.length];
    };
    me.free = function (it) { var i; for (i = 0; i < it.to.length; i++) if (!me.P.some(function (p) { return p.at === it.to[i]; })) return it.to[i]; return it.to[0]; };
    me.place = function (i, at) { me.P = me.o.one ? [] : me.P.filter(function (p) { return p.at !== at && p.i !== i; }); me.P.push({ at: at, t: me.items()[i].t, i: i }); };
    me.take = function (at) { me.P = me.P.filter(function (p) { return p.at !== at; }); };
    /* 走遍读者能到的每个局（自核与留高用） */
    me.all = function () {
      var out = [], sl = Object.keys(me.o.slots || {}), T = me.items(), B0 = JSON.stringify(me.B), P0 = me.P;
      function puts(i) { if (i === T.length) { out.push({ B: JSON.stringify(me.B), P: me.P.slice() }); return; }
        puts(i + 1);
        T[i].to.forEach(function (at) { if (me.P.some(function (p) { return p.at === at; }) || me.o.one && me.P.length) return; me.P.push({ at: at, t: T[i].t, i: i }); puts(i + 1); me.P.pop(); });
      }
      (function go(i) { if (i === sl.length) { me.P = []; return puts(0); } me.o.slots[sl[i]].forEach(function (v) { write(sl[i], v); go(i + 1); }); })(0);
      me.B = JSON.parse(B0); me.P = P0;
      return out.map(function (x) { var b = me.B, p = me.P, S; me.B = JSON.parse(x.B); me.P = x.P; S = me.get(); me.B = b; me.P = p; return S; });
    };
    me.set(o);
    return me;
  }
  function useDi(L) { return L.some(function (x) { return x.xu || (x.a[2] === 'z' && x.b[2] === 'z' && x.a[0] !== x.b[0]); }); }

  /* ───── 二 四柱 ───── */
  var GY = 70, BT = 126, CY = 142, ZY = 174, BB = 196, NY = 208, XY = 233;
  function f1(n) { return n.toFixed(1); }

  G.zhu = function (host, o) {
    var M = Ju(o), di = !!o.di, old = null, oldL = {}, touched = false;
    host.innerHTML = '<svg class="zu" role="group">' + G.DEFS + '<g class="zu-bg"></g><g class="zu-lines"></g><g class="zu-cols"></g><g class="zu-tray"></g><g class="zu-fly"></g></svg>';
    var svg = host.firstChild;
    function $(c) { return svg.querySelector('.zu-' + c); }
    var X, K, lie, H;

    function layout() {
      lie = LIE.split('').filter(function (k) { return M.B[k]; });
      var n = lie.length;
      K = [{ d: 76, r: 20, w: 70, c: 20, cf: 14 }, { d: 61, r: 19, w: 57, c: 18, cf: 14 }, { d: 52, r: 18, w: 49, c: 15, cf: 12 }][n - 4];
      X = {};
      lie.forEach(function (k, i) { X[k] = 160 + (i - (n - 1) / 2) * K.d + (n > 4 ? (i > 3 ? 5 : -2) : 0); });
    }
    function cangX(k, g, z) { var a = ba.cang(z), i = a.indexOf(g); return X[k] + (i - (a.length - 1) / 2) * K.c; }

    /* 一条线的骨架：返回三次曲线四点 */
    function bone(a, b, c) {
      var ka = a[0], kb = b[0], ta = a[2], tb = b[2], xa = X[ka], xb = X[kb], s = xb > xa ? 1 : -1, span = Math.abs(lie.indexOf(ka) - lie.indexOf(kb)), r = K.r, h;
      function low(k, t) { return t === 'z' ? [X[k], BT - 3] : [cangX(k, t, c[k + '.z']), CY - 10]; }
      if (ta === 'g' && tb === 'g') {
        var zhong = lie.slice(Math.min(lie.indexOf(ka), lie.indexOf(kb)) + 1, Math.max(lie.indexOf(ka), lie.indexOf(kb)));
        if (zhong.every(function (k) { return !c[k + '.g']; })) {   // 相邻，或中间空着：直来直去
          var x0 = xa + s * (r + (ka === 'r' ? 7 : 3)), x1 = xb - s * (r + (kb === 'r' ? 10 : 7));
          return [[x0, GY], [x0 + (x1 - x0) / 3, GY], [x0 + (x1 - x0) * 2 / 3, GY], [x1, GY]];
        }
        h = (span > 3 ? 64 : span > 2 ? 58 : 44);                   // 隔着字：从上头越过去，避开十神
        var ya = GY - r * .72 - 3, yb = GY - r * .72 - (kb === 'r' ? 8 : 5);
        xa += s * (r * .72 + 2); xb -= s * (r * .72 + (kb === 'r' ? 7 : 4));
        return [[xa, ya], [xa + s * 14, ya - h], [xb - s * 14, yb - h], [xb, yb]];
      }
      if (ta === 'z' && tb === 'z' && ka !== kb) {                  // 支与支：从下头绕
        h = span > 2 ? 48 : span > 1 ? 40 : 28;
        return [[xa + s * 14, BB + 2], [xa + s * 18, BB + h], [xb - s * 18, BB + h], [xb - s * 14, BB + 3]];
      }
      if (ta !== 'g' && tb !== 'g') {                               // 藏干与藏干：盒上拱过
        var p = low(ka, ta), q = low(kb, tb); h = ka === kb ? 16 : 25;
        return [[p[0], p[1]], [p[0] + (q[0] - p[0]) * .15, p[1] - h], [q[0] - (q[0] - p[0]) * .15, q[1] - h], [q[0], q[1] - 1]];
      }
      var up = ta === 'g' ? ka : kb, lo = ta === 'g' ? low(kb, tb) : low(ka, ta), dx = lo[0] - X[up], rr = r + (up === 'r' ? 6 : 3) + (ta === 'g' ? 0 : 4);
      var ang = Math.max(-.95, Math.min(.95, dx / 110)), g0 = [X[up] + Math.sin(ang) * rr, GY + Math.cos(ang) * rr];
      var w = ka === kb && Math.abs(dx) < 3 ? [[g0[0], g0[1]], [g0[0], g0[1] + 8], [lo[0], lo[1] - 8], lo] : [g0, [g0[0] + dx * .16, g0[1] + 20], [lo[0] - dx * .12, lo[1] - 30], lo];
      return ta === 'g' ? w : w.reverse();
    }
    function half(p, t) {   // 曲线取前一段
      function m(a, b) { return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]; }
      var a = m(p[0], p[1]), b = m(p[1], p[2]), c = m(p[2], p[3]), d = m(a, b), e = m(b, c);
      return [p[0], a, d, m(d, e)];
    }
    function path(p) { return 'M' + f1(p[0][0]) + ' ' + f1(p[0][1]) + 'C' + p.slice(1).map(function (q) { return f1(q[0]) + ' ' + f1(q[1]); }).join(' '); }
    function line(x, c, isNew) {
      var cls = 'gt-link zu-l is-' + x.kind + (x.off ? ' is-off' : '') + (isNew ? ' is-new' : ''), lab = x.lab !== undefined ? x.lab : ZI[x.kind] || '', s = '';
      if (x.xu) {
        var as = [].concat(x.a, x.b || []), gx = as.reduce(function (t, a) { return t + X[a[0]]; }, 0) / as.length;
        if (as.length === 1) gx += (gx > 200 ? -1 : 1) * 34;
        as.forEach(function (a) {
          var sg = gx >= X[a[0]] ? 1 : -1, x0 = X[a[0]] + sg * 14, x1 = gx - sg * 17, n = Math.abs(gx - X[a[0]]) < 20;
          if (n) { x0 = X[a[0]] + sg * 12; x1 = gx + sg * 12; }
          s += '<path d="' + path([[x0, BB + 2], [x0 + sg * 2, BB + 22], [n ? x1 : x1 - sg * 18, n ? XY - 20 : XY], [x1, n ? XY - 12 : XY]]) + '"' + (x.kind === 'chong' ? ' marker-end="url(#gt-' + (x.off ? 'off' : 'ke') + ')"' : '') + '/>';
          if (x.off) s += '<path class="x" d="M' + f1(x0 + sg * 2) + ' ' + (BB + 14) + 'm-4-4l8 8m0-8l-8 8"/>';
        });
        return '<g class="' + cls + '">' + s + '<g class="zu-xu' + (x.shi ? ' is-shi' : '') + ' wx-' + (ZWX[x.xu] || GWX[x.xu]) + '"><circle cx="' + f1(gx) + '" cy="' + XY + '" r="15"/><text x="' + f1(gx) + '" y="' + XY + '">' + x.xu + '</text></g></g>';
      }
      var p = bone(x.a, x.b, c), mid = half(p, .5)[3], jin = Math.abs(lie.indexOf(x.a[0]) - lie.indexOf(x.b[0])) === 1 && x.a[2] === x.b[2], ly = !jin ? 0 : x.a[2] === 'g' ? -11 : x.a[2] === 'z' ? 12 : 0, t1 = lab && !ly ? .36 : .45, mk = x.off ? 'off' : x.kind === 'sheng' ? 'sheng' : x.kind === 'ke' || x.kind === 'chong' ? 'ke' : '';
      if (x.kind === 'chong') {   // 两头相撞
        s = '<path d="' + path(half(p, t1)) + '" marker-end="url(#gt-' + mk + ')"/><path d="' + path(half(p.slice().reverse(), t1)) + '" marker-end="url(#gt-' + mk + ')"/>';
      } else s = '<path d="' + path(p) + '"' + (mk && (x.kind === 'sheng' || x.kind === 'ke') && !(x.off && jin) ? ' marker-end="url(#gt-' + mk + ')"' : '') + '/>';
      if (x.off && !(lab && ZI[x.kind] && !ly)) s += '<path class="x" d="M' + f1(mid[0] - 5) + ' ' + f1(mid[1] - 5) + 'l10 10m0-10l-10 10"/>';
      if (lab) s += '<text class="zu-lab" x="' + f1(mid[0]) + '" y="' + f1(mid[1] + ly) + '">' + lab + '</text>';
      return '<g class="' + cls + '">' + s + '</g>';
    }

    function ssOf(at, g, ri) {
      var o = M.o.ss;
      if (o === false || !g || !ri) return '';
      if (at === 'r.g') return '日主';
      var n = ba.shishen(ri, g);
      return typeof o === 'function' ? o(at, n, g) || '' : o && o[n] || n;
    }
    function jump(at, t) { return ' data-at="' + at + '" role="button" tabindex="0" aria-label="' + t + '"'; }

    function draw() {
      layout();
      var S = M.get(), c = S.c, o = M.o, L = parse(o.links && o.links(S)), mk = (o.marks && o.marks(S)) || {}, T = M.items(), sl = o.slots || {}, lit = {}, bg = '', s = '', hit = '', nowL = {};
      if (useDi(L)) di = true;
      H = NY + 10 + (di ? 36 : 0);
      L.forEach(function (x) { [].concat(x.a, x.b || []).forEach(function (p) { lit[p] = 1; }); });
      Object.keys(mk).forEach(function (p) { lit[p] = 1; });
      svg.setAttribute('viewBox', '0 0 320 ' + (H + (T.length ? 58 : 0)));
      svg.classList.toggle('is-gao', di && T.length > 0);
      svg.setAttribute('aria-label', o.lab || '四柱 ' + S.zhu.join(' ') + (S.yun ? ' 运' + S.yun : ''));
      lie.forEach(function (k) {
        var x = X[k], g = c[k + '.g'], z = c[k + '.z'], full = g || z, nm = (o.name || {})[k] || MING[k], luck = k === 'd' || k === 'l';
        var can = function (p) { return T.some(function (t) { return t.to.indexOf(p) >= 0; }); }, put = function (p) { return S.put[p] !== undefined; };
        function huan(k, i, now) { var p = k + (i ? '.z' : '.g'), v = put(k) || put(p) ? '' : sl[p] ? M.cyc(p) : sl[k] ? two(M.cyc(k))[i] : ''; return v === now ? '' : v; }   // 压在后头的下一个字
        function cls(p, zi) { return (mk[p] || mk[k] ? ' is-' + (mk[p] || mk[k]) : '') + (put(p) || put(k) ? ' is-put' : '') + (old && old[p] !== zi && zi ? ' is-new' : ''); }
        if (k === 'd') bg += '<path class="zu-ge" d="M' + f1(x - K.w / 2 - 5) + ' ' + (GY - 20) + 'V' + BB + '"/>';
        /* 干 */
        if (g) {
          var nx = huan(k, 0, g), lab = ssOf(k + '.g', g, c['r.g']);
          s += '<g class="zu-g wx-' + GWX[g] + (k === 'r' ? ' is-ri' : '') + cls(k + '.g', g) + '">' + (k === 'r' ? '<circle class="zu-ri" cx="' + f1(x) + '" cy="' + GY + '" r="' + (K.r + 4) + '"/>' : '') +
            '<circle class="zu-he" cx="' + f1(x) + '" cy="' + GY + '" r="' + K.r + '"/><text x="' + f1(x) + '" y="' + GY + '">' + g + '</text></g>' +
            (lab ? '<text class="zu-ss' + (k === 'r' ? ' is-ri' : '') + '" x="' + f1(x) + '" y="' + (GY - K.r - 12) + '">' + lab + '</text>' : '') +
            (nx ? '<g class="zu-huan wx-' + GWX[nx] + '"><circle cx="' + f1(x + K.r) + '" cy="' + (GY + 17) + '" r="9"/><text x="' + f1(x + K.r) + '" y="' + (GY + 17) + '">' + nx + '</text></g>' : '');
        } else if (!(luck && full)) s += '<circle class="zu-kong" cx="' + f1(x) + '" cy="' + GY + '" r="' + K.r + '"/>';
        /* 支 */
        bg += '<rect class="zu-di' + (z ? '' : ' is-kong') + (z && (mk[k + '.z'] || mk[k]) ? ' is-' + (mk[k + '.z'] || mk[k]) : '') + '" x="' + f1(x - K.w / 2) + '" y="' + BT + '" width="' + K.w + '" height="' + (BB - BT) + '" rx="6"/>';
        if (z) {
          var nz = huan(k, 1, z);
          s += '<g class="zu-z wx-' + ZWX[z] + cls(k + '.z', z) + '"><text x="' + f1(x) + '" y="' + (o.cang === false ? 161 : ZY) + '">' + z + '</text></g>';
          if (o.cang !== false) ba.cang(z).forEach(function (h) {
            var p = k + '.' + h;
            s += '<text class="zu-c wx-' + GWX[h] + (lit[p] ? ' is-lit' : o.cang === true ? '' : ' is-an') + (mk[p] ? ' is-' + mk[p] : '') + '" style="font-size:' + (lit[p] && K.cf > 12 ? 16 : K.cf) + 'px" x="' + f1(cangX(k, h, z)) + '" y="' + CY + '">' + h + '</text>';
          });
          if (nz) s += '<g class="zu-huan wx-' + ZWX[nz] + '"><circle cx="' + f1(x + K.w / 2 - 10) + '" cy="' + (BB - 11) + '" r="9"/><text x="' + f1(x + K.w / 2 - 10) + '" y="' + (BB - 11) + '">' + nz + '</text></g>';
        }
        s += '<text class="zu-ming" x="' + f1(x) + '" y="' + NY + '">' + nm + '</text>';
        function rect(p) {
          var v = { y: p[2] === 'g' ? GY - 24 : p[2] === 'z' ? BT : GY - 24, h: p[2] === 'g' ? 50 : p[2] === 'z' ? BB - BT : NY + 9 - GY + 24 }, zi = p.length > 1 ? c[p] : S[k === 'd' ? 'yun' : k === 'l' ? 'nian' : 'zhu'];
          if (Array.isArray(zi)) zi = zi[LIE.indexOf(k)];
          var t = put(p) ? nm + zi + '，点一下拿走' : sl[p] ? nm + (zi || '空') + '，换成' + (M.cyc(p) || '空') : nm + '，空位，点一下放字';
          hit += '<rect class="zu-hit"' + jump(p, t) + ' x="' + f1(x - K.d / 2 + 1) + '" y="' + v.y + '" width="' + (K.d - 2) + '" height="' + v.h + '" rx="6"/>';
        }
        [k, k + '.g', k + '.z'].forEach(function (p) { if (sl[p] || put(p) || (can(p) && !(p.length > 1 ? c[p] : full))) rect(p); });
      });
      $('lines').innerHTML = L.map(function (x) { var id = [].concat(x.a, x.b || '').join() + x.kind + (x.off ? '-' : '') + (x.xu || ''); nowL[id] = 1; return line(x, c, old && !oldL[id]); }).join('');
      $('bg').innerHTML = bg;
      $('cols').innerHTML = s + hit;
      drawTray(T, c['r.g']);
      oldL = nowL; old = c;
    }
    function trayX(T, i) { return 160 + (i - (T.length - 1) / 2) * Math.min(68, 312 / T.length); }
    function token(it, x, y, cls, attr, ri) {
      var t = two(it.t), w = it.t.length > 1, lab = it.lab !== undefined ? it.lab : t[0] && ri ? ssOf('t.g', t[0], ri) : '';
      return '<g class="zu-tok' + cls + '"' + (attr || '') + '><rect class="zu-th" x="' + f1(x - 24) + '" y="' + (y - 20) + '" width="48" height="52"/><rect class="zu-tb" x="' + f1(x - (w ? 24 : 16)) + '" y="' + (y - 15) + '" width="' + (w ? 48 : 32) + '" height="30" rx="6"/>' +
        (w ? '<text class="wx-' + (GWX[t[0]] || '') + '" x="' + f1(x - 9) + '" y="' + y + '">' + t[0] + '</text><text class="wx-' + ZWX[t[1]] + '" x="' + f1(x + 9) + '" y="' + y + '">' + t[1] + '</text>'
           : '<text class="wx-' + (GWX[it.t] || ZWX[it.t]) + '" x="' + f1(x) + '" y="' + y + '">' + it.t + '</text>') +
        (lab ? '<text class="zu-tl" x="' + f1(x) + '" y="' + (y + 24) + '">' + lab + '</text>' : '') + '</g>';
    }
    function drawTray(T, ri) {
      $('tray').innerHTML = T.map(function (it, i) {
        var used = M.P.some(function (p) { return p.i === i; });
        return token(it, trayX(T, i), H + 20, used ? ' is-used' : '', ' data-t="' + i + '" role="button" tabindex="0" aria-pressed="' + used + '" aria-label="' + (used ? '拿走' : '放进') + it.t + (it.lab ? ' ' + it.lab : '') + '"', ri);
      }).join('');
    }

    /* —— 动手 —— */
    function did(why, sel) {
      touched = true; svg.classList.remove('is-hint');
      draw();
      var f = sel && svg.querySelector(sel); if (f) f.focus({ preventScroll: true });
      if (M.o.onChange) M.o.onChange(M.get(), why);
    }
    function tapAt(at) {
      var T = M.items(), sel = '[data-at="' + at + '"]';
      if (M.P.some(function (p) { return p.at === at; })) { M.take(at); return did({ by: 'take', at: at, zi: '' }, sel); }
      if ((M.o.slots || {})[at]) { var v = M.cyc(at), u = {}; u[at] = v; M.set(u); return did({ by: 'slot', at: at, zi: v }, sel); }
      var i = T.findIndex(function (t, k) { return t.to.indexOf(at) >= 0 && !M.P.some(function (p) { return p.i === k; }); });
      if (i >= 0) { M.place(i, at); did({ by: 'put', at: at, zi: T[i].t }, sel); }
    }
    function tapTok(i) {
      var was = M.P.filter(function (p) { return p.i === i; })[0], it = M.items()[i], sel = '[data-t="' + i + '"]';
      if (was) { M.take(was.at); return did({ by: 'take', at: was.at, zi: '' }, sel); }
      var at = M.free(it); M.place(i, at); did({ by: 'put', at: at, zi: it.t }, sel);
    }
    svg.addEventListener('click', function (ev) {
      var t = ev.target.closest('[data-at]'); if (t) return tapAt(t.getAttribute('data-at'));
      t = ev.target.closest('[data-t]'); if (t && !ev.detail) tapTok(+t.getAttribute('data-t'));   // 手指与鼠标走下面的拖；这里只接读屏
    });
    svg.addEventListener('keydown', function (ev) {
      var t = ev.target.closest('[data-at],[data-t]');
      if (!t || (ev.key !== 'Enter' && ev.key !== ' ')) return;
      ev.preventDefault();
      if (t.hasAttribute('data-at')) tapAt(t.getAttribute('data-at')); else tapTok(+t.getAttribute('data-t'));
    });
    var D = null;
    function near(it, p) {
      var best = null, d0 = 52;
      it.to.forEach(function (at) { var y = at.length === 1 ? Math.max(GY, Math.min(ZY, p.y)) : at[2] === 'g' ? GY : 161, d = Math.hypot(p.x - X[at[0]], p.y - y); if (d < d0) { d0 = d; best = at; } });
      return best;
    }
    G.drag($('tray'), {
      start: function (p, e) { var t = e.target.closest('[data-t]'); if (!t) return false; D = { i: +t.getAttribute('data-t'), x: p.x, y: p.y, go: false }; },
      move: function (p) {
        if (!D.go && Math.hypot(p.x - D.x, p.y - D.y) < 7) return;
        var it = M.items()[D.i]; D.go = true; D.at = near(it, p);
        $('fly').innerHTML = it.to.map(function (at) {
          var x = f1(X[at[0]] - K.w / 2 - 1), y = at[2] === 'z' ? BT - 1 : GY - 27, h = at[2] === 'g' ? 54 : at[2] === 'z' ? BB - BT + 2 : BB - GY + 28;
          return '<rect class="zu-luo' + (at === D.at ? ' is-on' : '') + '" x="' + x + '" y="' + y + '" width="' + (K.w + 2) + '" height="' + h + '" rx="8"/>';
        }).join('') + token(it, p.x, p.y - 14, ' is-fly', '', M.get().c['r.g']);
        $('tray').children[D.i].classList.add('is-used');
      },
      end: function (p, e) {
        $('fly').innerHTML = '';
        var d = D; D = null;
        if (e.type === 'pointercancel') return draw();
        if (!d.go) return tapTok(d.i);
        if (d.at) { M.place(d.i, d.at); return did({ by: 'put', at: d.at, zi: M.items()[d.i].t }); }
        if (M.P.some(function (q) { return q.i === d.i; })) { M.P = M.P.filter(function (q) { return q.i !== d.i; }); return did({ by: 'take', zi: '' }); }
        draw();
      }
    });

    function hint(at) {
      var t = at === 'tray' || !at && M.items().length ? svg.querySelector('[data-t]') : null, k = at || Object.keys(M.o.slots || {})[0], l = [];
      if (t) l = [t];
      else if (k && k !== 'tray') {
        var i = lie.indexOf(k[0]);
        if (k[2] !== 'z') l.push($('cols').querySelectorAll('.zu-g, .zu-kong')[i]);
        if (k[2] !== 'g') l.push($('cols').querySelectorAll('.zu-z')[i]);
      }
      l.forEach(function (e) { if (!e) return; e.classList.remove('zu-hint', 'is-new'); void e.getBoundingClientRect(); e.classList.add('zu-hint'); });
    }
    draw();
    if (o.hint !== false) setTimeout(function () { if (!touched) hint(); }, 700);
    return {
      svg: svg, draw: draw, hint: hint, get: function () { return M.get(); },
      set: function (p) { if (p.zhu) { di = !!p.di; } if (p.zhu && !p.keep) old = null; M.set(p); draw(); }
    };
  };

  /* ───── 三 整台 ───── */
  var KONG = { yun: null, nian: null, slots: null, tray: null, one: false, ss: true, cang: 'lit', di: false, name: null };
  function juOf(t) { var p = Object.assign({}, KONG, t.pan); p.links = function (S) { return t.duan(S).links; }; p.marks = function (S) { return t.duan(S).marks; }; return p; }
  function liuDi(p) { return p.di || Ju(p).all().some(function (S) { return useDi(parse(p.links(S))); }); }
  G.zhuTai = function (D) {
    return {
      zhi: D.zhi, ju: D.ju,
      init: function (el, api) {
        var at = 0, Z;
        el.innerHTML = (D.ti.length > 1 ? '<div class="t-tabs"></div>' : '') + '<p class="gt-wen"></p><div class="gt-stage zu-stage"></div><p class="zu-note"></p><div class="gt-jie zu-jie" aria-live="polite"></div>';
        function $(s) { return el.querySelector(s); }
        function say() {
          var t = D.ti[at], S = Z.get(), R = t.duan(S), n = typeof t.note === 'function' ? t.note(S) : t.note;
          $('.gt-wen').textContent = typeof t.w === 'function' ? t.w(S) : t.w;
          $('.zu-note').textContent = n || ''; $('.zu-note').hidden = !n;
          $('.gt-jie').innerHTML = '<b class="' + (R.c || '') + '">' + R.b + '</b>' + (R.tong ? '<span class="gt-tong">通用</span>' : '') + '<p>' + R.s + '</p>';
          api.light(R.j);
        }
        function pan(i) { var p = juOf(D.ti[i]); p.di = liuDi(p); p.onChange = say; return p; }
        function open(i) {
          at = i;
          if ($('.t-tabs')) $('.t-tabs').innerHTML = api.tabs(D.ti.map(function (t) { return t.t; }), at, 'data-j');
          Z.set(pan(i));
        }
        Z = G.zhu($('.zu-stage'), pan(0));
        open(0); say();
        el.addEventListener('click', function (ev) { var b = ev.target.closest('[data-j]'); if (b) { open(+b.getAttribute('data-j')); say(); if (D.ti[at].hint !== false) Z.hint(); } });
        return { go: function (v) { open(v[0]); if (v[1]) Z.set(v[1]); say(); } };
      },
      test: function (ok, text) {
        function each(i, f) { Ju(juOf(D.ti[i])).all().forEach(function (S) { f(S, D.ti[i].duan(S)); }); }
        function chk(S, L, m) {
          L.forEach(function (x) {
            var n = m + ' 线 ' + x.a + ' ' + x.kind + ' ' + (x.b || x.xu);
            function zi1(p) { var t = S.c[p]; if (p[2] !== 'g' && p[2] !== 'z') t = ba.cang(S.c[p[0] + '.z']).indexOf(p[2]) >= 0 ? p[2] : ''; return t; }
            var as = [].concat(x.a, x.b || []).map(zi1);
            if (!as.every(Boolean)) return ok(false, n + ' 那里没有字');
            if (x.xu) return as.forEach(function (z) { if (x.kind === 'chong') ok(ba.chong(z, x.xu), n); else if (x.kind === 'he') ok(ba.liuhe(z, x.xu) || ba.banhe(z, x.xu), n); });
            var a = as[0], b = as[1], w = function (c) { return GWX[c] || ZWX[c]; };
            ok({ sheng: function () { return G.SHENG[w(a)] === w(b); }, ke: function () { return G.KE[w(a)] === w(b); }, he: function () { return ba.he5(a, b) || ba.liuhe(a, b) || ba.banhe(a, b); },
              chong: function () { return ba.chong(a, b) || GWX[a] && Math.abs(gi(a) - gi(b)) === 6; }, xing: function () { return ba.xing(a, b); }, hai: function () { return ba.hai(a, b); }, gong: function () { return true; } }[x.kind](), n + '（' + a + b + '）不合');
          });
        }
        D.ti.forEach(function (t, i) {
          Object.keys(t.pan.slots || {}).forEach(function (k) { var S = Ju(juOf(t)).get(), v = k.length > 1 ? S.c[k] : (S.c[k + '.g'] || '') + (S.c[k + '.z'] || ''); ok(t.pan.slots[k].indexOf(v) >= 0, t.t + ' 起局不在可换的字里 ' + k); });
          each(i, function (S, R) {
            var m = t.t + ' ' + S.zhu.join(' ') + (S.yun ? ' 运' + S.yun : '') + (S.nian ? ' 年' + S.nian : '');
            var e = ba.okPan(S.zhu) || ba.okPan(['', '', '', '', S.yun || '', S.nian || '']); ok(!e || t.pan.xu, m + ' ' + e);
            ok(R && R.b && R.s && R.j, m + ' 缺断');
            R.j.forEach(function (k) { ok(D.ju[k], m + ' 无句 ' + k); });
            chk(S, parse(R.links), m);
            Object.keys(R.marks || {}).forEach(function (p) { ok(p.length === 1 || (p[2] === 'g' || p[2] === 'z' ? S.c[p] : S.cang(p[2]).indexOf(p) >= 0), m + ' 记号 ' + p + ' 那里没有字'); });
          });
        });
        Object.keys(D.ju).forEach(function (k) {
          var g = D.ju[k].go; if (!g) return;
          ok(D.ti[g[0]], k + ' 去处不存在'); if (!D.ti[g[0]]) return;
          var M = Ju(juOf(D.ti[g[0]])), all = M.all().map(function (S) { return S.zhu + S.yun + S.nian; }); if (g[1]) M.set(g[1]);
          var S = M.get();
          ok(all.indexOf(S.zhu + S.yun + S.nian) >= 0, k + ' 那个局读者到不了');
          ok(D.ti[g[0]].duan(S).j.indexOf(k) >= 0, k + ' 到了那一格却没点亮');
        });
        if (D.more) D.more(ok, each, text);
      }
    };
  };
})();
