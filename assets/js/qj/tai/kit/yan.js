/* 部件 yan：「验断」——给任意主图配一组断语，局面一变就判哪句立、哪句破、哪句只差一样。附主图 heng「十神衡」。
   主图 scene 只须有 get()、set(partial, { anim })，变了叫 onChange。GJT.pan（星盘）、GJT.zhu（四柱）、GJT.heng（十神衡）直接接得上，断语里写了 xian（线）、se（着色）就自动画到图上，刚破时线变虚打叉。
   自画的图可选：scene.hua(线, ju, po) 画当前那句；scene.scope(kan) 换小题时收放图上的东西。

   一、整篇（赋、歌诀多半用这个，台面、小题、点原文、自核都管了）：
     // kit: yan
     GJT.yan.tai('101', {
       zhi: '财官要日主担得起，才算自己的。',
       qi: { 日: 2, 财: 0, 官: 0, 运: '' },                      // 总起局，每次换题、点原文先回到它
       scene: function (host, api, onChange) { return GJT.heng(host, { onChange: onChange }); },
       ti: [{ t: '财官', w: '把运拖到财。', qi: { 财: 1 }, ids: ['fafu'], kan: { shen: '日财官', yun: true } }],   // qi 补在总起局上；只判 ids 里的句；di 点原文时的底局，缺省用总起局
       duan: { fafu: { at: '101-002', q: '日主旺而财官衰，运遇财官发福', jie: '发福', ji: 1, li: '缺的是财官，运来补上。', tong: true,
         tiao: [{ t: '日主旺', ok: function (S) { return S.日 === 2; }, fix: { 日: 2 } }, …], xian: '日×财' } },
       ju: {}, test: fn(ok, text), merge, max, kong: '一句都不合时的话', hua: fn(ju, po, S, scene), done: fn(el, api, scene, Y)   // 都可省
     });
   二、只要断语区：
     var Y, sc = api.pan(host, { onChange: function () { if (Y) Y.update(); } });
     Y = api.yan(host2, { scene: sc, ju: [{ k: 'ju 里的键', tiao: […], jie: '结论', ji: 1, li: '一句理' }], max: 2 });
     Y.update()；Y.go(k) 让这句立起来；Y.scope([k…], k0) 只判这几句、先看 k0；Y.now() → { zhu, po, li }。
   一条断语：tiao 条件 { t 短名, ok(S), fix 补丁或 S=>补丁，写法同 scene.set（没有就点不动）, po 缺了它会怎样 }；ji 1 吉 -1 凶 0 平；li ≤ 44 字；tong 标「通用」；
     qi 点原文时先摆的局；dui 成对的另一句的键，优先列出；xian 线、se 着色，写法照各主图（pan：[{a,b,kind}] 与 {子:'good'}；zhu：'y.g>r.g' 与 {'y.g':'good'}；heng：'财>官 -日×财'），也可是 S=>；
     ju 借用另一句的引文（同一句原文管几处时，只在一处写 at、q）。
   自核：GJT.yan.test(ok, ju, [局面…], merge)：每句立得起来、每个条件真能使它破、每个 fix 单独补得回。merge(S, 补丁) 缺省按键并一层，四柱的 {'y.g':'丙'}、{s:'辛酉'}、{put:…} 也认得。
   四柱：总起局 qi 写 { zhu:[…], yun:'' }，ok 里用 S.c['y.g']、S.has('丙')。星盘：qi 写 { at:{…}, ming:'子' }，ok 里用 S.at.木、S.ming。

   主图 heng：var h = GJT.heng(host, { shen: '日财官', yun: true, init: {…}, onChange: fn })。
     局 S = { 日: 2 旺|0 衰, 食/伤/财/官/杀/印: 0 无|1 轻|2 旺, 运: ''|'身'|'食'|'财'|'官'|'印' }。h.scope({ shen, yun, ti: 该动的那一颗或 '运' })；线 '财>官 -日×财'：> 生，× 克，前加 - 是断了。
     条件简写：GJT.heng.tiao('日旺 财轻 运财官') → tiao 数组；「有」轻旺都算，「无」，「伤旺|运食」两样居其一。 */
(function () {
  'use strict';
  var G = window.GJT, esc = G.esc;
  function plain(o) { return !!o && typeof o === 'object' && !Array.isArray(o); }
  function merge(S, p) {
    if (S && S.zhu && !S.c) S = heZhu({}, S);                                             // 补丁写法的四柱，先化成局
    if (S && S.c && S.has || p && p.zhu) return heZhu(S, p || {});
    return plus(S, p);
  }
  function plus(S, p) {
    var T = Object.assign({}, S);
    Object.keys(p || {}).forEach(function (k) { T[k] = plain(p[k]) && plain(T[k]) ? Object.assign({}, T[k], p[k]) : p[k]; });
    return T;
  }
  /* 四柱的局（同 GJT.zhu 的 get()）打补丁 */
  function heZhu(S, p) {
    var c = Object.assign({}, S && S.c), put = Object.assign({}, p.zhu ? {} : S && S.put), CANG = G.ba ? G.ba.CANG : {};
    function w(k, v) { if (k.length > 1) { c[k] = v; return; } v = v || ''; if (v.length === 1) v = G.ZHI.indexOf(v) >= 0 ? ' ' + v : v + ' '; c[k + '.g'] = (v[0] || '').trim(); c[k + '.z'] = (v[1] || '').trim(); }
    (p.zhu || []).forEach(function (v, i) { w('nyrs'[i], v); });
    if ('yun' in p) w('d', p.yun); if ('nian' in p) w('l', p.nian);
    Object.keys(p).forEach(function (k) { if (/^[nyrsdl](\.[gz])?$/.test(k)) w(k, p[k]); });
    if (p.put) { put = p.put; Object.keys(put).forEach(function (k) { w(k, put[k]); }); }
    function z(k) { return c[k + '.g'] || c[k + '.z'] ? (c[k + '.g'] || '　') + (c[k + '.z'] || '　') : ''; }
    return { c: c, put: put, zhu: ['n', 'y', 'r', 's'].map(z), yun: z('d'), nian: z('l'),
      has: function (x) { return Object.keys(c).some(function (k) { return c[k] === x; }); },
      cang: function (g) { return Object.keys(c).filter(function (k) { return k[2] === 'z' && CANG[c[k]] && CANG[c[k]].indexOf(g) >= 0; }).map(function (k) { return k[0] + '.' + g; }); } };
  }
  /* 把当前那句画到主图上 */
  function hua(sc, j, po, S) {
    function val(v) { return typeof v === 'function' ? v(S) : v; }
    var x = j && val(j.xian), m = j && !po && val(j.se) || {};
    if (po && typeof x === 'string') x = x.split(' ').filter(Boolean).map(function (t) { return t[0] === '-' ? t : '-' + t; }).join(' ');
    else if (po && x) x = x.map(function (t) { return Object.assign({}, t, { off: true }); });
    if (sc.hua) sc.hua(x, j, po);
    else if (sc.lines && sc.mark) { sc.mark(m); sc.lines(x || []); }
    else if (S.c && S.zhu) sc.set({ links: function () { return x || ''; }, marks: function () { return m; } });
  }
  function que(S, j) { return j.tiao.filter(function (c) { return !c.ok(S); }); }          // 缺哪几样
  function fixOf(c, S) { return typeof c.fix === 'function' ? c.fix(S) : c.fix; }
  /* 把这句缺的一样样补上；补丁合成一份 */
  function bu(S, j, mg) {
    var P = {}, n = 3, q;
    while (n-- && (q = que(S, j).filter(function (c) { return c.fix; })).length) q.forEach(function (c) { if (c.ok(S)) return; var p = fixOf(c, S); S = mg(S, p); P = plus(P, p); });
    return { S: S, P: P };
  }

  /* ───── 断语区 ───── */
  function yan(host, o) {
    var api = this && this.light ? this : o.api || {}, JU = {}, KEYS = o.ju.map(function (j) { JU[j.k] = j; return j.k; });
    var mg = o.merge || merge, max = o.max == null ? 2 : o.max, scope = KEYS, zhu = null, po = null, sig = '', base = null, held = false, want = null;
    host.innerHTML = '<div class="yn" aria-live="polite"><div class="yn-zhu"></div><div class="yn-cha" style="--n:' + max + '"></div></div>';
    var eZhu = host.querySelector('.yn-zhu'), eCha = host.querySelector('.yn-cha');

    function li(S) { return scope.filter(function (k) { return !que(S, JU[k]).length; }); }
    function snap() { base = { zhu: zhu, po: po, li: li.last || [] }; }
    /* 一次拖动里跨过好几宫，刚破的仍以动手前那句算 */
    function down() { snap(); held = true; }
    function up() { setTimeout(function () { held = false; }, 0); }
    window.addEventListener('pointerdown', down, true); window.addEventListener('pointerup', up, true); window.addEventListener('pointercancel', up, true);

    function ji(j) { return j.ji > 0 ? 'good' : j.ji < 0 ? 'bad' : ''; }
    function tiao(j, S) { return '<span class="yn-tiao">' + j.tiao.map(function (c) { return '<i' + (c.ok(S) ? '' : ' class="is-que"') + '>' + esc(c.t) + '</i>'; }).join('') + '</span>'; }
    function update(force) {
      var S = o.scene.get(), s = scope.map(function (k) { return JU[k].tiao.map(function (c) { return c.ok(S) ? 1 : 0; }).join(''); }).join('.');
      if (s === sig && force !== true) return;
      sig = s;
      if (!held) snap();
      var on = li(S), n = function (k) { return JU[k].tiao.length; }, was = base.zhu || base.po;
      function sheng(k) { return base.li.indexOf(k) < 0 ? 1 : 0; }                         // 新立的先说
      on.sort(function (a, b) { return (b === want) - (a === want) || sheng(b) - sheng(a) || (b === base.zhu) - (a === base.zhu) || n(b) - n(a); });
      li.last = on; zhu = on[0] || null;
      po = was && scope.indexOf(was) >= 0 && on.indexOf(was) < 0 ? was : null;
      want = null;
      draw(S, on);
    }
    function draw(S, on) {
      var j = JU[zhu || po], rows = [];
      if (zhu) eZhu.innerHTML = '<b class="' + ji(j) + '">' + esc(j.jie) + '</b>' + tiao(j, S) + '<p>' + esc(j.li) + (j.tong ? '<span class="gt-tong">通用</span>' : '') + '</p>';
      else if (po) {
        var q = que(S, j);
        eZhu.innerHTML = '<b class="yn-po">' + esc(j.jie) + '</b>' + tiao(j, S) + '<p>' + esc(q[0].po || '少了「' + q.map(function (c) { return c.t; }).join('」「') + '」，这一句就不成立。') + '</p>';
      } else eZhu.innerHTML = '<b class="dim">没有一句对得上</b><p>' + esc(o.kong || '下面的句子只差一样，点它就补上。') + '</p>';
      function add(k, t) { if (k && k !== (zhu || (t === '补回' ? null : po)) && !rows.some(function (r) { return r[0] === k; })) rows.push([k, t]); }
      if (zhu) add(po, '刚破');
      on.slice(1).forEach(function (k) { add(k, '也立'); });
      var d = j && j.dui;
      if (d && on.indexOf(d) < 0 && scope.indexOf(d) >= 0 && que(S, JU[d]).every(function (c) { return c.fix; })) add(d, '对看');
      scope.filter(function (k) { var q = que(S, JU[k]); return q.length === 1 && q[0].fix; }).sort(function (a, b) { return JU[b].tiao.length - JU[a].tiao.length; }).forEach(function (k) { add(k, '只差'); });
      if (!zhu) add(po, '补回');                                                            // 上头已写了它缺什么，有空位才再列
      eCha.innerHTML = rows.slice(0, max).map(function (r) {
        var j = JU[r[0]], p = r[1] === '刚破' || r[1] === '补回';
        return '<button type="button" data-yn="' + esc(r[0]) + '"><small>' + r[1] + '</small>' + (p || r[1] === '也立' ? tiao(j, S) : '<span class="yn-tiao">' + que(S, j).map(function (c) { return '<i>' + esc(c.t) + '</i>'; }).join('') + '</span>') +
          '<q class="' + (p ? 'yn-po' : ji(j)) + '">' + esc(j.jie) + '</q></button>';
      }).join('');
      hua(o.scene, j || null, !zhu && !!po, S); if (o.hua) o.hua(j || null, !zhu && !!po, S, o.scene);
      if (api.light) api.light(j ? [j.ju || j.k] : []);
    }
    function now() { return { zhu: zhu, po: po, li: (li.last || []).slice() }; }
    function li_(k, S) {                                                                    // 让 k 立起来
      want = k; snap();
      o.scene.set(bu(S || o.scene.get(), JU[k], mg).P, { anim: true });
      want = k; update(true); want = null;
    }
    function go(k) {
      if (JU[k].qi) o.scene.set(JU[k].qi, { anim: true });
      li_(k); po = null; draw(o.scene.get(), li.last);
    }
    function setScope(ids, k0) { scope = ids || KEYS; zhu = po = null; li.last = []; base = { zhu: null, po: null, li: [] }; want = k0 || null; held = false; var w = want; snap(); want = w; update(true); }
    eCha.addEventListener('click', function (ev) {
      var b = ev.target.closest('[data-yn]');
      if (b) { held = false; li_(b.getAttribute('data-yn')); }
    });
    update(true);
    return { update: update, go: go, scope: setScope, now: now };
  }

  /* 自核 */
  yan.test = function (ok, ju, qi, mg) {
    mg = mg || merge; qi = [].concat(qi).map(function (q) { return mg({}, q); });
    var chi = qi.slice();
    ju.forEach(function (j) { chi.push(bu(mg(qi[0], j.qi || {}), j, mg).S); });
    ju.forEach(function (j, i) {                                                            // 再把每个补丁都打一遍，凑出够多的局面
      var S = chi[qi.length + i];
      ok(!que(S, j).length, j.k + ' 点原文去到的局，这句不立');
      ok(j.li && j.li.length <= 46, j.k + ' 理缺或超过两行');
      ok(!j.dui || ju.some(function (x) { return x.k === j.dui; }), j.k + ' 无成对的 ' + j.dui);
      ju.forEach(function (x) { x.tiao.forEach(function (c) { if (c.fix) chi.push(mg(S, fixOf(c, S))); }); });
    });
    ju.forEach(function (j) {
      j.tiao.forEach(function (c) {
        ok(chi.some(function (S) { return !c.ok(S); }), j.k + ' 条件「' + c.t + '」从来不破');
        if (c.fix) ok(chi.every(function (S) { var q = que(S, j); return q.length !== 1 || q[0] !== c || !que(mg(S, fixOf(c, S)), j).length; }), j.k + ' 只差「' + c.t + '」，补了仍不立');
      });
    });
  };

  /* ───── 整篇 ───── */
  yan.tai = function (slug, D) {
    var mg = D.merge || merge, ju = {}, list = Object.keys(D.duan).map(function (k) { var d = D.duan[k]; if (!d.ju) ju[k] = { at: d.at, q: d.q, go: k }; return Object.assign({ k: k }, d); });
    var qi = D.qi || {};
    function at0(t) { return mg(qi, t.qi || {}); }
    function init(el, api) {
      el.innerHTML = '<div class="t-tabs"></div><p class="gt-wen"></p><div class="gt-stage"></div><div class="yn-host"></div>';
      var tabs = el.querySelector('.t-tabs'), wen = el.querySelector('.gt-wen'), at = -1, Y, ready = false;
      var sc = D.scene(el.querySelector('.gt-stage'), api, function () { if (ready) Y.update(); });
      tabs.innerHTML = D.ti.length > 1 ? api.tabs(D.ti.map(function (t) { return t.t; }), 0, 'data-yt') : '';
      function ti(i, k) {
        var t = D.ti[i]; ready = false; at = i;
        tabs.querySelectorAll('[data-yt]').forEach(function (b, n) { b.setAttribute('aria-selected', String(n === i)); });
        wen.textContent = t.w;
        if (sc.scope) sc.scope(t.kan || null, t);
        sc.set(k ? t.di || qi : (D.merge || plus)(qi, t.qi || {}), { anim: true });                 // 交给主图的是补丁原样，slots、tray 也带得过去
        if (Y) Y.scope(t.ids, t.ids[0]);
        ready = true;
      }
      ti(0);
      Y = api.yan(el.querySelector('.yn-host'), { scene: sc, ju: list, merge: D.merge, max: D.max, kong: D.kong, hua: D.hua });
      Y.scope(D.ti[0].ids, D.ti[0].ids[0]);
      tabs.addEventListener('click', function (ev) { var b = ev.target.closest('[data-yt]'); if (b) ti(+b.getAttribute('data-yt')); });
      if (D.done) D.done(el, api, sc, Y);
      return { go: function (k) {
        var i = D.ti.findIndex(function (t) { return t.ids.indexOf(k) >= 0; });
        ti(i, k); ready = false; Y.go(k); ready = true;
      } };
    }
    function test(ok, text) {
      yan.test(ok, list, [qi].concat(D.ti.map(at0)), mg);
      list.forEach(function (j) { ok(D.ti.filter(function (t) { return t.ids.indexOf(j.k) >= 0; }).length === 1, j.k + ' 须恰在一个小题里'); });
      D.ti.forEach(function (t) {
        t.ids.forEach(function (k) { ok(D.duan[k], t.t + ' 无句 ' + k); });
        var S = at0(t);
        ok(t.ids.some(function (k) { return que(S, D.duan[k]).length <= 1; }), t.t + ' 起局离哪一句都远');
      });
      if (D.test) D.test(ok, text);
    }
    G.def(slug, { zhi: D.zhi, ju: Object.assign(ju, D.ju), init: init, test: test });
  };
  yan.que = que; yan.bu = bu; yan.merge = merge;
  G.yan = yan;

  /* ───── 主图：十神衡 ───── */
  var P = { 日: [170, 42], 食: [262, 70], 伤: [300, 130], 财: [240, 210], 官: [122, 216], 杀: [56, 180], 印: [62, 86] };
  var SHEN = Object.keys(P), WU = { 日: 0, 食: 1, 伤: 1, 财: 2, 官: 3, 杀: 3, 印: 4 };     // 以日主起，顺数相生
  var YUN = [['', '原局'], ['身', '身旺'], ['食', '食伤'], ['财', '财'], ['官', '官'], ['印', '印']], X0 = 32, XD = 55.2, YY = 272;
  var TAI = { 旺: [2], 轻: [1], 衰: [0], 无: [0], 有: [1, 2] };
  function xian(l) { return (l || '').split(' ').filter(Boolean).map(function (x) { var off = x[0] === '-'; if (off) x = x.slice(1); return { a: x[0], b: x[2], ke: x[1] === '×', off: off }; }); }

  function heng(host, o) {
    o = o || {};
    var S = Object.assign({ 日: 2, 食: 0, 伤: 0, 财: 0, 官: 0, 杀: 0, 印: 0, 运: '' }, o.init), kan = { shen: SHEN.join(''), yun: true }, line = [], dong = false;
    host.innerHTML = '<svg class="yn-heng" viewBox="0 0 340 316" role="group" aria-label="十神与行运">' + G.DEFS + '<g class="yn-wu"><g class="yn-net"></g>' +
      SHEN.map(function (k) {
        return '<g class="yn-shen" data-s="' + k + '" role="button" transform="translate(' + P[k] + ')"><circle class="hit" r="32"/><circle class="yun"/><circle class="he"/><text>' + k + '</text><text class="tai"></text></g>';
      }).join('') + '</g><g class="yn-gui"><rect x="0" y="' + (YY - 20) + '" width="340" height="62"/><path d="M' + X0 + ' ' + YY + 'H' + (X0 + XD * 5) + '"/>' +
      YUN.map(function (y, i) { return '<g data-y="' + i + '" role="button" aria-label="' + (i ? '走' + y[1] + '运' : '不走运，只看原局') + '"><circle cx="' + (X0 + XD * i) + '" cy="' + YY + '" r="4"/><text x="' + (X0 + XD * i) + '" y="' + (YY + 29) + '">' + y[1] + '</text></g>'; }).join('') +
      '<g class="yn-bead"><g><circle r="15"/><text>运</text></g></g></g></svg>';
    function $(s) { return host.querySelector(s); }
    var svg = $('svg'), net = $('.yn-net'), gui = $('.yn-gui'), bead = $('.yn-bead'), node = {};
    SHEN.forEach(function (k) { node[k] = $('[data-s="' + k + '"]'); });
    function yunTo(k) { return !!S.运 && (S.运 === '身' ? k === '日' : S.运 === '食' ? k === '食' || k === '伤' : S.运 === '官' ? k === '官' || k === '杀' : S.运 === k); }
    function R(k) { return k === '日' ? [20, 20, 31][S[k]] : [16, 19, 30][S[k]]; }
    function kanTo(k) { return kan.shen.indexOf(k) >= 0; }
    function slide(x) { bead.style.transform = 'translate(' + x + 'px,' + YY + 'px)'; }
    function draw(drag) {
      svg.classList.toggle('no-yun', !kan.yun);
      SHEN.forEach(function (k) {
        var n = node[k], see = kanTo(k), r = see ? R(k) : 3, y = see && yunTo(k), w = k === '日' ? (S[k] ? '旺' : '衰') : ['无', '轻', '旺'][S[k]], a = r * .72 + 9 + (y ? 7 : 0);
        n.setAttribute('class', 'yn-shen t' + (k === '日' && !S[k] ? 1 : S[k]) + (y ? ' is-yun' : '') + (see ? '' : ' is-no') + (!dong && kan.ti === k ? ' is-ti' : ''));
        n.setAttribute('tabindex', see ? '0' : '-1'); n.setAttribute('aria-hidden', String(!see));
        n.querySelector('.he').setAttribute('r', r); n.querySelector('.yun').setAttribute('r', y ? r + 9 : r);
        var t = n.querySelector('.tai');
        t.textContent = k === '日' ? '日主' + w : w;
        t.setAttribute('x', k === '日' ? -(r + 32) : (P[k][0] < 150 ? -1 : 1) * a); t.setAttribute('y', k === '日' ? -14 : (k === '食' ? -1 : 1) * a);
        n.setAttribute('aria-label', (k === '日' ? '日主' : k) + '，' + w + (y ? '，逢运' : '') + '，点一下换');
      });
      net.innerHTML = line.filter(function (x) { return kanTo(x.a) && kanTo(x.b); }).map(function (x) {
        function p(c) { return { x: P[c][0], y: P[c][1], r: R(c) + (yunTo(c) ? 9 : 0) }; }
        return G.link(p(x.a), p(x.b), { kind: x.ke ? 'ke' : 'sheng', off: x.off });
      }).join('');
      var yi = YUN.findIndex(function (y) { return y[0] === S.运; });
      if (!drag) slide(X0 + XD * yi);
      bead.classList.toggle('is-ti', !dong && kan.ti === '运');
      gui.querySelectorAll('[data-y]').forEach(function (g, i) { g.setAttribute('aria-pressed', String(i === yi)); g.setAttribute('tabindex', kan.yun ? '0' : '-1'); });
    }
    function set(p, opt) { S = Object.assign({}, S, p); draw(opt && opt.drag); if (o.onChange) o.onChange(S); }
    function tap(k) { if (!kanTo(k)) return; var p = {}; p[k] = k === '日' ? (S[k] ? 0 : 2) : (S[k] + 1) % 3; dong = true; set(p); }
    function yun(i, drag) { dong = true; if (YUN[i][0] !== S.运) set({ 运: YUN[i][0] }, { drag: drag }); else if (!drag) draw(); }
    svg.addEventListener('click', function (ev) { var t = ev.target.closest('[data-s]'); if (t) tap(t.getAttribute('data-s')); });
    svg.addEventListener('keydown', function (ev) {
      var t = ev.target.closest('[data-s],[data-y]');
      if (!t || (ev.key !== 'Enter' && ev.key !== ' ')) return;
      ev.preventDefault();
      if (t.hasAttribute('data-s')) tap(t.getAttribute('data-s')); else yun(+t.getAttribute('data-y'));
    });
    function near(x) { return Math.max(0, Math.min(5, Math.round((x - X0) / XD))); }
    G.drag(gui, {
      start: function () { return kan.yun; },
      move: function (p) { bead.classList.add('is-tuo'); slide(Math.max(X0, Math.min(X0 + XD * 5, p.x))); yun(near(p.x), true); },
      end: function (p, e) { bead.classList.remove('is-tuo'); if (e.type === 'pointercancel') draw(); else yun(near(p.x)); }
    });
    if (o.shen) kan.shen = o.shen;
    if (o.yun === false) kan.yun = false;
    draw();
    return {
      el: svg, get: function () { return Object.assign({}, S); }, set: set,
      hua: function (x) { line = xian(x); draw(bead.classList.contains('is-tuo')); },
      scope: function (k) { kan = Object.assign({ shen: SHEN.join(''), yun: true }, k); draw(); }
    };
  }
  /* 条件简写 */
  function one(x) {
    var a = x[0], b = x.slice(1);
    if (a === '运') return { t: '行' + b.split('').map(function (c) { return ({ 食: '食伤', 身: '身旺' }[c] || c) + '运'; }).join('或'), ok: function (S) { return !!S.运 && b.indexOf(S.运) >= 0; }, fix: { 运: b[0] } };
    var fix = {}; fix[a] = TAI[b][0];
    return { t: a === '日' ? '日主' + b : b === '有' || b === '无' ? b + a : a + b, ok: function (S) { return TAI[b].indexOf(S[a]) >= 0; }, fix: fix };
  }
  heng.tiao = function (s) {
    return s.split(' ').filter(Boolean).map(function (c) {
      var L = c.split('|').map(one);
      return L.length === 1 ? L[0] : { t: L.map(function (x) { return x.t; }).join('或'), ok: function (S) { return L.some(function (x) { return x.ok(S); }); }, fix: L[0].fix };
    });
  };
  heng.QI = { 日: 2, 食: 0, 伤: 0, 财: 0, 官: 0, 杀: 0, 印: 0, 运: '' };
  heng.test = function (ok, duan) {                                                         // 每句的连线须合生克
    Object.keys(duan).forEach(function (k) { xian(duan[k].xian).forEach(function (x) { ok((WU[x.b] - WU[x.a] + 5) % 5 === (x.ke ? 2 : 1), k + ' 线 ' + x.a + x.b + ' 生克不合'); }); });
  };
  G.heng = heng;
})();
