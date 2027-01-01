/* =========================================================
   观象演理台 · 外框与「拨星」
   ---------------------------------------------------------
   · 天幕高低、夜视、牵线（盘上一颗星连到天上那颗）
   · 拨星三题：通关与贪生忘克、顺逆伏留、晨见夕伏
   · 生辰一句，三个阶段的切换
   星历与判断都在 qizheng-logic.js / natal-engine.js，这里只管画、只管说。
   ========================================================= */
(function () {
  'use strict';

  var QZ = window.QZ, XP = window.XP, LOGIC = window.QZ_LOGIC, NATAL = window.QZ_NATAL;
  var SKY_DATA = window.QZ_SKY_DATA, CHANDU = window.QZ_CHANDU_DATA, CITIES = window.QJ_CITIES, U = window.YL_UI;
  var $ = function (id) { return document.getElementById(id); };
  var mod = U.mod, clamp = U.clamp, f1 = U.f1, pad2 = U.pad2, esc = U.esc, C = U.C;
  var STAGE = $('paperStage'), CTRL = $('paperControls'), NOTE = $('paperNote'), CAP = $('skyCaption');

  var params = new URLSearchParams(location.search);
  var fromUrl = params.get('from');
  if (!(fromUrl && fromUrl.charAt(0) === '/' && fromUrl.charAt(1) !== '/')) fromUrl = null;
  var QUAN = window.YL_QUAN;
  var phase = /^(blind|retro|sandbox)$/.test(params.get('phase')) ? params.get('phase') : params.get('exp') ? 'sandbox' : 'quan';
  var exp = /^(tongguan|chandu|chenxi)$/.test(params.get('exp')) ? params.get('exp') : 'tongguan';

  var skyDome = new window.SkyDome($('skyCanvas'), { data: SKY_DATA, logic: LOGIC, QZ: QZ, onFrame: drawTether });

  /* ================ 顶栏右边三样 ================ */
  var readLink = $('scrollModeLink');
  if (fromUrl) { readLink.href = fromUrl; readLink.textContent = '回原文'; }
  function setRead(href) { if (!fromUrl) readLink.href = '/guji/xing-ping-hui-hai/' + href; }

  var nightVision = false;
  function setNightVision(on) {
    nightVision = !!on;
    document.body.classList.toggle('night-vision', nightVision);
    $('nvToggle').setAttribute('aria-pressed', nightVision);
    skyDome.setState({ nightVision: nightVision });
    try { localStorage.setItem('yanli.nv', nightVision ? '1' : '0'); } catch (e) {}
  }
  $('nvToggle').onclick = function () { setNightVision(!nightVision); };
  try { if (localStorage.getItem('yanli.nv') === '1') setNightVision(true); } catch (e) {}

  // 天幕的开合按阶段记：拨星一份，断年、证事一份
  var skyOpen = true, skyPref = U.load('yanli.skyPref.v1');
  function applySky(open) {
    skyOpen = !!open;
    document.body.classList.toggle('sky-collapsed', !skyOpen);
    $('skyToggle').setAttribute('aria-pressed', skyOpen);
    $('skyToggle').textContent = skyOpen ? '收天幕' : '看天';
    if (skyOpen) requestAnimationFrame(function () { if (skyDome._resize) skyDome._resize(); drawTether(); });
    else drawTether();
  }
  function skyGroup() { return phase === 'sandbox' ? 'sandbox' : phase === 'quan' ? (QUAN.pian ? 'pian' : 'quan') : 'deduce'; }
  // 练一篇时先收起天幕，把地方让给台；手机上的目录也是
  function skyDefault() { var g = skyGroup(); return g === 'pian' ? false : g === 'quan' ? innerWidth > 860 : true; }
  $('skyToggle').onclick = function () {
    skyPref[skyGroup()] = !skyOpen; U.save('yanli.skyPref.v1', skyPref); applySky(!skyOpen);
  };

  // 天幕底边上下拖
  (function () {
    var bar = $('splitHandle'), root = document.documentElement, on = false;
    function set(px) { root.style.setProperty('--sky-h', Math.round(clamp(px, 140, innerHeight * .7)) + 'px'); }
    bar.addEventListener('pointerdown', function (e) { on = true; bar.classList.add('dragging'); bar.setPointerCapture(e.pointerId); e.preventDefault(); });
    bar.addEventListener('pointermove', function (e) { if (on) set(e.clientY); });
    function end() { on = false; bar.classList.remove('dragging'); }
    bar.addEventListener('pointerup', end); bar.addEventListener('pointercancel', end);
    bar.addEventListener('dblclick', function () { root.style.removeProperty('--sky-h'); });
    bar.addEventListener('keydown', function (e) {
      var d = e.key === 'ArrowUp' ? -24 : e.key === 'ArrowDown' ? 24 : 0;
      if (d) { set($('skyPane').offsetHeight + d); e.preventDefault(); }
    });
  })();

  /* ================ 牵线：盘上那颗星连到天上那颗 ================ */
  var tether = null, hover = null, lastTether = '';   // { selector, xiuIdx, planetId }
  function drawTether() {
    var d = '', T = hover || tether, a, b;
    if (skyOpen && T) {
      var el = STAGE.querySelector(T.selector), r = el && el.getBoundingClientRect();
      if (r && r.width) a = [r.left + r.width / 2, r.top + r.height / 2];
      if (T.planetId) b = skyDome.getPlanetAnchor(T.planetId);
      if ((!b || !b.visible) && T.xiuIdx >= 0) b = skyDome.getXiuAnchor(T.xiuIdx);
      if (a && b && b.visible && a[1] - b.y > 40 && a[1] > $('skyPane').offsetHeight + 8) {
        var h = a[1] - b.y;
        d = `<path d="M${f1(b.x)} ${f1(b.y + 9)}C${f1(b.x)} ${f1(b.y + h * .42)} ${f1(a[0])} ${f1(a[1] - h * .44)} ${f1(a[0])} ${f1(a[1])}"/><circle cx="${f1(b.x)}" cy="${f1(b.y)}" r="8"/>`;
      }
    }
    if (d !== lastTether) { lastTether = d; $('tetherSky').innerHTML = d; $('tetherOverlay').innerHTML = d; }
  }
  addEventListener('scroll', drawTether, { passive: true });

  // 指着一宿，天上那一宿跟着亮
  function bindHoverTether(svg) {
    svg.addEventListener('pointerover', function (e) {
      if (e.pointerType === 'touch') return;
      var el = e.target.closest('[data-xiu]'); if (!el) return;
      hover = { selector: el.dataset.k ? `[data-k="${el.dataset.k}"] .g` : `[data-xiu="${el.dataset.xiu}"]`, xiuIdx: +el.dataset.xiu };
      skyDome.setState({ hoverXiu: hover.xiuIdx });
    });
    svg.addEventListener('pointerout', function (e) {
      if (!e.target.closest('[data-xiu]')) return;
      hover = null; skyDome.setState({ hoverXiu: -1 });
    });
  }
  function onMap() { var m = {}; [].slice.call(arguments).forEach(function (i) { m[i] = true; }); return m; }
  function press(box, attr, val) { box.querySelectorAll('[' + attr + ']').forEach(function (b) { var on = b.getAttribute(attr) === String(val); b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); }); }

  /* =========================================================
     一、通关与贪生忘克
     盘心就是那一宫：克的在左，被克的在右，当中一颗星接着。
     把当中那颗拖到盘上别的宫去，克就直接落下来；拖回本宫，又接上。
     ========================================================= */
  var E1 = { utc: Date.UTC(2026, 5, 15, 12, 0), i: 0, lon: null, pos: null, key: '',
    r: [200, 172, 138], hub: 98, band: 118, atk: [148, 238], tgt: [272, 238], home: [210, 164] };
  // 象：物是哪一样看五行，人事看这股克落到谁身上
  var X1 = {
    huo_tu_jin: ['炉火本要熔金，先烧成了灰土，土里又养出金来。急着来催的那股劲，先耗在垫底的活上，成品反从这底子里出来。',
      '熔过了是一滩水、一股毒烟；火候正好，就锻成了器。事来得急，退得也快，成败看金有多厚。'],
    mu_huo_tu: ['树根本要把土撑裂，先砍下来烧了，灰落回地里，土反而厚了一层。来挤占的那股劲，先烧成了热闹，剩下的都归了本家。',
      '树根扎进土里，一寸一寸往外撑，地面就裂了。不是一下子的事，是被人慢慢占进来；压下去，它还弹回来。'],
    jin_shui_mu: ['斧刃本要落在树上，夜里先凝了一层露，露水渗到根底，树又抽出枝来。来裁减的人先松了口，那点余地，正够缓过来。',
      '斧子落在树上，断口齐整。事情了得干脆：该裁的裁掉，留下的也定了形，再长就不是原来的样子。']
  };

  function preset1() { return LOGIC.TONGGUAN_PRESETS[E1.i]; }
  function open1() {
    var P = preset1(), z = P.focusZhi, R = LOGIC.evalTongguan(P, {}, E1.utc), S = R.stars;
    E1.lon = P.mediator.lon; E1.pos = E1.home; E1.key = '';
    STAGE.innerHTML = `<svg class="yl-disc" viewBox="0 0 420 420" role="group" aria-label="${QZ.ZHI[z]}宫三星生克">
      <g>${U.rings({ utc: E1.utc, r: E1.r, key: z, on: onMap(S[0].xiu.i, S[2].xiu.i) })}</g>
      <circle class="cr" cx="${C}" cy="${C}" r="${E1.hub}"/>
      <text class="fine" x="${C}" y="126">${QZ.ZHI[z]}宫 ${QZ.CI[z]}</text>
      <g id="lk1"></g>
      ${U.star({ id: S[0].id, x: E1.atk[0], y: E1.atk[1], r: 19, tag: S[0].n, attr: `data-xiu="${S[0].xiu.i}"` })}
      ${U.star({ id: S[2].id, x: E1.tgt[0], y: E1.tgt[1], r: 19, tag: S[2].n, attr: `data-xiu="${S[2].xiu.i}"` })}
      ${U.star({ id: S[1].id, x: C, y: C, r: 19, hit: 30, cls: 'key', tag: S[1].n, attr: 'id="med1" tabindex="0" role="button"' })}
      <text class="tip" x="0" y="410">拖动星曜</text></svg>`;
    CTRL.innerHTML = `<div class="yl-row"><div class="yl-seg">${LOGIC.TONGGUAN_PRESETS.map(function (p, i) {
      return `<button type="button" data-p1="${i}" title="${esc(p.name)}">${p.name.split(' ')[0]}</button>`; }).join('')}</div>
      <button type="button" class="yl-link push" id="mv1"></button></div>`;
    press(CTRL, 'data-p1', E1.i);
    CTRL.querySelectorAll('[data-p1]').forEach(function (b) { b.onclick = function () { E1.i = +b.dataset.p1; open1(); }; });
    var svg = STAGE.firstChild, med = $('med1');
    function flip() { E1.lon = inHome() ? mod(P.mediator.lon + 90, 360) : P.mediator.lon; E1.pos = null; paint1(); }
    $('mv1').onclick = flip;
    med.onkeydown = function (e) { if (e.key === 'Enter' || e.key === ' ') { flip(); e.preventDefault(); } };
    U.draggable(med, svg, {
      move: function (p) {
        var dx = p[0] - C, dy = p[1] - C, d = Math.hypot(dx, dy);
        if (d <= E1.hub + 4) {   // 还在宫里：跟着手走，天上那颗在本宫三十度里挪
          var k = d > 72 ? 72 / d : 1; E1.pos = [C + dx * k, C + dy * k];
          E1.lon = clamp(P.mediator.lon - dx * .15, S[1].zhi === z ? gong0(z) + .5 : 0, gong0(z) + 29.5);
        } else { E1.lon = U.lonAt(p[0], p[1]); E1.pos = U.pt(E1.lon, E1.band); }
        paint1();
      },
      end: function () { if (inHome()) E1.lon = P.mediator.lon; E1.pos = null; paint1(); }
    });
    bindHoverTether(svg);
    paint1();
  }
  function gong0(z) { return mod(10 - z, 12) * 30; }
  function inHome() { return QZ.gongOf(E1.lon).zhi === preset1().focusZhi; }

  function paint1() {
    var P = preset1(), R = LOGIC.evalTongguan(P, { lon: E1.lon }, E1.utc), ok = R.mode === 'tongguan';
    var A = R.stars[0], M = R.stars[1], T = R.stars[2], z = P.focusZhi, G = QZ.ZHI[z], svg = STAGE.firstChild;
    var pos = E1.pos || (ok ? E1.home : U.pt(E1.lon, E1.band));
    $('med1').setAttribute('transform', `translate(${f1(pos[0])},${f1(pos[1])})`);
    $('med1').setAttribute('aria-label', ok ? `${M.n}在${G}宫，拖出去通关就断` : `${M.n}在${QZ.ZHI[M.zhi]}宫，拖回${G}宫又通`);
    $('lk1').innerHTML = ok
      ? `<path class="gap" d="M${E1.atk[0] + 24} ${E1.atk[1]}H${E1.tgt[0] - 24}"/>` + U.link(E1.atk, pos, 'sheng', '生', { bend: -10 }) + U.link(pos, E1.tgt, 'sheng', '生', { bend: -10 })
      : `<circle class="gap" cx="${E1.home[0]}" cy="${E1.home[1]}" r="19"/>` + U.link(E1.atk, E1.tgt, 'ke', '克');
    svg.querySelectorAll('.xs, .xn').forEach(function (el, i) {   // 宿的格与字成对排
      var x = i >> 1; el.classList.toggle('on', x === A.xiu.i || x === M.xiu.i || x === T.xiu.i);
    });

    // 天上：当中那颗跟着挪；挪得不远，三颗都留在天幕里，远了就只跟着它
    var off = LOGIC.wrap180(M.lon - P.mediator.lon), far = Math.abs(off);
    skyDome.setState({
      mode: 'ecliptic', utc: E1.utc, sun: null, activeXiu: M.xiu.i, highlightXius: [A.xiu.i, M.xiu.i, T.xiu.i],
      targetLon: mod(P.mediator.lon + (off < 0 ? -1 : 1) * (far <= 90 ? far / 2 : 45 + (far - 90) * 1.5), 360),
      planets: [A, M, T].map(function (s) { return { id: s.id, label: s.s, wx: s.wx, lon: s.lon, lat: 0, haloScale: s === M || !ok && s === A ? 1.3 : 1 }; })
    });
    tether = { selector: '#med1 .g', xiuIdx: M.xiu.i, planetId: M.id };

    var key = [E1.i, ok, M.zhi, M.xiu.i].join();
    if (key === E1.key) return;
    E1.key = key;
    CAP.innerHTML = `${QZ.XIU[M.xiu.i].full} <small>${M.n}在${QZ.ZHI[M.zhi]}宫</small>`;
    $('mv1').textContent = (ok ? '移走' : '放回') + M.n;
    var q = U.fromData(CHANDU.quotes.shengke);
    NOTE.innerHTML = U.head(ok ? '贪生忘克' : A.wx + '克' + T.wx, [['主宫', `${G}宫${QZ.CI[z]}`], ['对应星宿', QZ.XIU[M.xiu.i].full]]) +
      U.sec('理', ok
        ? `<p>${A.wx}本克${T.wx}。${M.n}坐在${G}宫当中，${A.wx}先生${M.wx}，${M.wx}再生${T.wx}，克就成了生。</p>`
        : `<p>${M.n}走到${QZ.ZHI[M.zhi]}宫，${G}宫里${A.wx}与${T.wx}当中空着，${A.wx}径直克${T.wx}。</p>`) +
      U.sec('象', `<p>${X1[P.id][ok ? 0 : 1]}</p>`) +
      U.sec('原文', U.quote(q));
  }

  /* =========================================================
     二、顺逆伏留
     日子拖着走，星照实历走；也可以直接把星拖到别的宿上，看换了主人怎么样。
     ========================================================= */
  var E2 = { id: 'tu', t: .42, free: null, key: '', r: [200, 168, 132], bead: 110, hub: 82 };
  var E2_STARS = ['tu', 'huo', 'mu', 'yue'];
  var X2 = {
    tu: { direct: '牛车走在田埂上，一步是一步。事照旧例办，急不来。', fast: '冻土开了，车走得比平日顺。积了许久的事，这一阵能往前挪几格。',
      slow: '车轮陷进泥里，一圈转得比一圈慢。手上的事越办越沉。', still: '碾盘停在一处，底下的谷子越碾越细。事压在一个地方，不散。', retro: '填好的土又挖开重夯。旧账、旧屋、旧约，要翻出来再办一回。' },
    huo: { direct: '火顺着柴走，烧到哪里亮到哪里。事来得快，过得也快。', fast: '风助着火，一下就过了山头。当天的事当天见分晓。',
      slow: '柴湿，烟比火大。催得急，动得慢，人先躁了。', still: '灶火对着一处烧，锅底先红，再烧就穿。急事都堆在这一处。', retro: '火往回卷，烧过的地方又冒烟。以为过去的那场气，又回头了。' },
    mu: { direct: '枝条顺着春天往外伸，一天一寸。该长的事，自己会长。', fast: '一场雨后拔节，夜里听得见响。人事、文书都走得快。',
      slow: '新枝顶着墙根，长得慢了，还在顶。事有进，只是一点一点。', still: '枝条压弯了，绷在那里不动。劲都攒着，一松手就弹回来。', retro: '藤往回绕，又缠上旧架子。从前的人、从前的约，重新搭上。' },
    yue: { direct: '潮照着时辰来去。一日换一宿，心思也跟着换。', fast: '大潮，水过得急，滩上留不住东西。话说过就过了。',
      slow: '小潮，水涨得慢，退得也慢。一件小事在心里多搁几天。', still: '', retro: '' }
  };
  var MOVE = { direct: '顺', fast: '疾', slow: '迟', still: '留', retro: '逆' };
  function perDay(v) { v = Math.abs(v); return v >= 1 ? v.toFixed(1) + '°' : (v * 60).toFixed(v * 60 < 9.95 ? 1 : 0) + '′'; }

  function snap2() {
    var S = QZ.STAR[E2.id], W = LOGIC.getRealRetroWindow(E2.id), utc = W.start + (W.end - W.start) * E2.t;
    var v = XP.speedOf(S.src, utc), lon = E2.free != null ? E2.free : XP.lonOf(S.src, utc);
    var at = function (t) { return (t - W.start) / (W.end - W.start); };
    return { S: S, W: W, utc: utc, v: v, lon: lon, m: LOGIC.evalMotionState(E2.id, v), c: LOGIC.evalChandu(E2.id, lon, utc),
      r: W.hasRetro ? at(W.rTime) : null, d: W.hasRetro ? at(W.dTime) : null };
  }
  function open2() {
    var N = snap2();
    E2.key = '';
    CTRL.innerHTML = `<div class="yl-row"><div class="yl-seg">${E2_STARS.map(function (id) { return `<button type="button" data-s2="${id}">${QZ.STAR[id].n}</button>`; }).join('')}</div>
      <span class="yl-day push" id="day2"></span></div>
      <div class="yl-track"><input type="range" id="rng2" min="0" max="1000" aria-label="日子">${N.W.hasRetro
        ? [[N.r, '留'], [(N.r + N.d) / 2, '逆'], [N.d, '留']].map(function (m) { return mark(m[0], m[1], `data-t2="${m[0].toFixed(4)}"`); }).join('') : ''}</div>`;
    press(CTRL, 'data-s2', E2.id);
    CTRL.querySelectorAll('[data-s2]').forEach(function (b) { b.onclick = function () { E2.id = b.dataset.s2; E2.free = null; E2.t = E2.id === 'yue' ? .15 : .42; open2(); }; });
    CTRL.querySelectorAll('[data-t2]').forEach(function (b) { b.onclick = function () { E2.free = null; E2.t = +b.dataset.t2; paint2(); }; });
    $('rng2').oninput = function () { E2.free = null; E2.t = this.value / 1000; paint2(); };

    STAGE.innerHTML = `<svg class="yl-disc" viewBox="0 0 420 420" role="group" aria-label="${N.S.n}缠度">
      <g id="ring2"></g><circle class="cr" cx="${C}" cy="${C}" r="${E2.r[2]}"/><circle class="cr" cx="${C}" cy="${C}" r="${E2.hub}"/>
      <g id="hub2"></g><line class="pin" id="pin2"/>
      ${U.star({ id: E2.id, x: C, y: C, r: 18, hit: 30, cls: 'key', attr: 'id="bead2"' })}
      <text class="tip" x="0" y="410">拖动星曜</text></svg>`;
    var svg = STAGE.firstChild;
    function put(p) { E2.free = U.lonAt(p[0], p[1]); paint2(); }
    U.draggable($('bead2'), svg, { move: put });
    svg.addEventListener('click', function (e) { var p = U.svgAt(svg, e), d = Math.hypot(p[0] - C, p[1] - C); if (d > E2.hub && d < 212 && !e.target.closest('#bead2')) put(p); });
    bindHoverTether(svg);
    paint2();
  }
  // 轨下的记号：位置就是真日子的位置（滑块半径 9px 要扣掉）
  function mark(t, name, attr) { return `<button type="button" class="mk" style="left:calc(9px + (100% - 18px)*${t.toFixed(4)})" ${attr}>${name}</button>`; }

  function rel2(S, c) {
    var lord = QZ.STAR[c.xiuInfo.lord], L = c.xiuInfo.full + '归' + lord.n + '管', T = c.xiuRel.type;
    var a = c.shengdian ? `${c.xiuInfo.full}正归它自己管，叫升殿。`
      : T === 'beisheng' ? `${L}，${lord.wx}生${S.wx}，住着有得养。` : T === 'sheng' ? `${L}，${S.wx}生${lord.wx}，气往外给。`
      : T === 'beike' ? `${L}，${lord.wx}克${S.wx}，住着受制。` : T === 'ke' ? `${L}，${S.wx}克${lord.wx}，它压着主人。` : `${L}，同是${S.wx}，合得来。`;
    return a + (c.yuan ? `${c.gongName}也归它管，叫入垣。` : '');
  }
  function li2(N) {
    var n = N.S.n, x = N.c.xiuText, k = N.m.code, after = N.r != null && E2.t > (N.r + N.d) / 2;
    if (E2.free != null) return `${n}移到${x}，在${N.c.gongName}。`;
    if (k === 'still') return `${n}停在${x}，一日走不到${Math.ceil(Math.abs(N.v) * 60) || 1}′，再过去就${after ? '转回顺行' : '要倒退'}。`;
    if (k === 'retro') return `${n}倒着走，一日退${perDay(N.v)}，走过的宿度又走一遍。`;
    if (k === 'slow') return `${n}走得慢，一日${perDay(N.v)}，不到平日的一半。`;
    if (k === 'fast') return `${n}走得快，一日${perDay(N.v)}，过了平日的数。`;
    return `${n}照常往前走，一日${perDay(N.v)}。`;
  }

  function paint2() {
    var N = snap2(), c = N.c, x = c.xiu.i, free = E2.free != null, word = MOVE[N.m.code];
    var a = U.pt(N.lon, E2.bead), p0 = U.pt(N.lon, E2.bead + 18), p1 = U.pt(N.lon, E2.r[0] + 5);
    $('bead2').setAttribute('transform', `translate(${f1(a[0])},${f1(a[1])})`);
    ['x1', 'y1', 'x2', 'y2'].forEach(function (k, i) { $('pin2').setAttribute(k, f1((i < 2 ? p0 : p1)[i % 2])); });
    $('rng2').value = Math.round(E2.t * 1000);
    $('day2').innerHTML = free ? '<button type="button" class="yl-link" id="back2">回到实历</button>' : LOGIC.fmtUTCDate(N.utc, 8);
    if (free) $('back2').onclick = function () { E2.free = null; paint2(); };
    CTRL.querySelectorAll('.mk').forEach(function (b) { b.classList.toggle('on', !free && Math.abs(+b.dataset.t2 - E2.t) < .012); });
    $('hub2').innerHTML = `<text class="fine" x="${C}" y="${C - 30}">${c.gongName}</text><text class="big" x="${C}" y="${C}">${c.xiuText}</text>` +
      `<text class="fine" x="${C}" y="${C + 30}">${free ? '主人 ' + QZ.STAR[c.xiuInfo.lord].n : word + ' · 一日' + (N.v < 0 ? '退' : '') + perDay(N.v)}</text>`;

    skyDome.setState({
      mode: 'ecliptic', utc: N.utc, sun: null, targetLon: N.lon, activeXiu: x, highlightXius: [x],
      planets: [{ id: E2.id, label: N.S.n + (!free && /still|retro/.test(N.m.code) ? ' ' + word : ''), wx: N.S.wx, lon: N.lon, lat: 0, haloScale: free ? 1.2 : N.m.haloScale }]
    });
    tether = { selector: '#bead2 .g', xiuIdx: x, planetId: E2.id };
    CAP.innerHTML = `${c.xiuInfo.full} <small>距星${SKY_DATA.mansions[x].juName}</small>`;

    var ringKey = x + ',' + c.gong.zhi + ',' + Math.floor(N.utc / 864e6);
    if ($('ring2').dataset.k !== ringKey) { $('ring2').dataset.k = ringKey; $('ring2').innerHTML = U.rings({ utc: N.utc, r: E2.r, key: c.gong.zhi, on: onMap(x) }); }

    var key = [E2.id, x, c.gong.zhi, free, li2(N)].join();
    if (key === E2.key) return;
    E2.key = key;
    var v = c.verse, cl = CHANDU.quotes.chiliu, lord = QZ.STAR[c.xiuInfo.lord];
    setRead('023/' + (v ? '#' + v.id : ''));
    NOTE.innerHTML = U.head(`${N.S.n}缠${c.xiuInfo.full}`, [['宿度', c.xiuText], ['在', c.gongName], free ? ['主人', lord.n] : ['行度', word]]) +
      U.sec('理', `<p>${li2(N)}${rel2(N.S, c)}</p>`) +
      U.sec('象', `<p>${free ? U.wu(N.S.wx, lord.wx) + '。' : X2[E2.id][N.m.code]}</p>`) +
      U.sec('原文', (v ? U.quote({ t: '星曜缠度歌' + (v.tag ? ' · ' + v.tag : ''), href: '/guji/xing-ping-hui-hai/023/#' + v.id, text: v.v }) : '') +
        `<p class="s">〔迟留总诀〕${esc(cl.zongjue)} <a href="/guji/xing-ping-hui-hai/${cl.pian}/#${cl.zongjueAnchor}">《星平会海 · ${esc(cl.title)}》</a></p>`);
  }

  /* =========================================================
     三、晨见夕伏
     盘是一夜：左边黄昏，顶上子夜，右边天明。拨时辰看它隐现，拖日子看它离太阳多远。
     ========================================================= */
  var E3 = { k: 'venus', day: 0, h: 19.35, key: '', R: 158, obs: { lat: 39.9, lon: 116.4, tz: 8, name: '北京' } };
  var H0 = 16.5, H1 = 32.5;
  var E3_AT = {   // [天数, 时刻, 记号]
    venus: [[0, 19.45, '夕见'], [70, 17.8, '伏'], [100, 29.8, '晨见']],
    mercury: [[0, 20.15, '夕见'], [28, 19.6, '伏'], [48, 28.4, '晨见']]
  };
  var X3 = {
    jin: { evening: '太白挂在西天，收工的人一抬头就看见。名声在后半场，别人散了它还亮着。', morning: '天没亮它先上来，赶早的人照着它出门。走在头里，有人跟。',
      hidden: '剑收进鞘里，锋还在，只是不露。手里有的东西暂时拿不出来。', combust: '金子掉进炉口，跟火一个颜色，分不出来。这一段，做了也不显。' },
    shui: { evening: '傍晚池面还剩一点亮，转眼就暗。消息到得晚，留得短。', morning: '草尖上的露水，太阳一高就没了。赶早听到的消息，要赶早用。',
      hidden: '水渗进地里，面上是干的。事在底下走，外头看不见。', combust: '水浇在热铁上，一声响，成了汽。话没落地就散了。' }
  };
  function hAng(h) { return (215 - clamp((h - H0) / (H1 - H0), 0, 1) * 250) * Math.PI / 180; }
  function hPt(h, r) { var a = hAng(h); return [C + r * Math.cos(a), C - r * Math.sin(a)]; }
  function hArc(a, b, r) { var p = hPt(a, r), q = hPt(b, r); return `M${f1(p[0])} ${f1(p[1])}A${r} ${r} 0 ${(b - a) / (H1 - H0) * 250 > 180 ? 1 : 0} 1 ${f1(q[0])} ${f1(q[1])}`; }
  function hOf(p) {
    var rel = mod(215 - Math.atan2(C - p[1], p[0] - C) * 180 / Math.PI, 360);
    return H0 + clamp((rel > 305 ? 0 : rel) / 250, 0, 1) * (H1 - H0);
  }

  function open3() {
    var P = LOGIC.INNER_PRESETS[E3.k], S = QZ.STAR[P.id];
    E3.key = '';
    CTRL.innerHTML = `<div class="yl-row"><div class="yl-seg"><button type="button" data-k3="venus">金星</button><button type="button" data-k3="mercury">水星</button></div>
      <span class="yl-day push" id="day3"></span></div>
      <div class="yl-track"><input type="range" id="rng3" min="${P.dayMin}" max="${P.dayMax}" step="1" aria-label="日子">${E3_AT[E3.k].map(function (m) {
        return mark((m[0] - P.dayMin) / (P.dayMax - P.dayMin), m[2], `data-d3="${m[0]}" data-h3="${m[1]}"`); }).join('')}</div>`;
    press(CTRL, 'data-k3', E3.k);
    CTRL.querySelectorAll('[data-k3]').forEach(function (b) { b.onclick = function () { E3.k = b.dataset.k3; E3.day = 0; E3.h = E3.k === 'venus' ? 19.45 : 20.15; open3(); }; });
    CTRL.querySelectorAll('[data-d3]').forEach(function (b) { b.onclick = function () { E3.day = +b.dataset.d3; E3.h = +b.dataset.h3; paint3(); }; });
    $('rng3').oninput = function () { E3.day = +this.value; paint3(); };

    var dial = [[17, '17'], [19, '19'], [21, '21'], [24, '子夜'], [27, '3'], [29, '5'], [31.5, '7:30']].map(function (m) {
      var a = hPt(m[0], E3.R - 6), b = hPt(m[0], E3.R + 6), t = hPt(m[0], E3.R + 24);
      return `<path class="tick" d="M${f1(a[0])} ${f1(a[1])}L${f1(b[0])} ${f1(b[1])}"/><text class="fine" x="${f1(t[0])}" y="${f1(t[1])}">${m[1]}</text>`;
    }).join('');
    STAGE.innerHTML = `<svg class="yl-disc" viewBox="0 0 420 420" role="group" aria-label="一夜的时辰">
      <path class="cr" d="${hArc(H0, H1, E3.R)}"/><path class="dusk" d="${hArc(H0, 20.5, E3.R)}"/><path class="dusk" d="${hArc(28, H1, E3.R)}"/>${dial}
      <circle class="cr" cx="${C}" cy="${C}" r="104"/><g id="hub3"></g><path class="tick" d="M110 358H310"/>
      <g class="st sm" transform="translate(${C},358)"><circle class="body" r="14"/><text class="g wh">日</text></g>
      ${U.star({ id: P.id, x: C, y: 358, r: 14, cls: 'sm key', attr: 'id="pl3"' })}<text class="fine" id="gap3" x="${C}" y="388"></text>
      <line class="pin" id="pin3"/><g class="st" id="knob3" tabindex="0" role="slider" aria-label="时辰" aria-valuemin="16.5" aria-valuemax="32.5"><circle class="hit" r="30"/><circle class="body" r="11"/><circle class="dot" r="4"/></g>
      <text class="tip" x="0" y="410">拨动时辰</text></svg>`;
    var svg = STAGE.firstChild, knob = $('knob3');
    U.draggable(knob, svg, { move: function (p) { E3.h = hOf(p); paint3(); } });
    knob.onkeydown = function (e) { var d = /Right|Up/.test(e.key) ? .25 : /Left|Down/.test(e.key) ? -.25 : 0; if (d) { E3.h = clamp(E3.h + d, H0, H1); paint3(); e.preventDefault(); } };
    svg.addEventListener('click', function (e) { var p = U.svgAt(svg, e), d = Math.hypot(p[0] - C, p[1] - C); if (d > 112 && d < 206 && p[1] < 330 && !e.target.closest('#knob3')) { E3.h = hOf(p); paint3(); } });
    paint3();
  }

  function deg(v) { return Math.abs(v).toFixed(0) + '°'; }
  function paint3() {
    var V = LOGIC.evalVisibility(E3.k, E3.day, E3.h, E3.obs), P = V.preset, S = QZ.STAR[P.id], k = V.classical.code;
    var time = LOGIC.fmtLocalTime(E3.h), when = V.skyPhase.split(/ [·/] /)[0], e = V.elong.toFixed(1) + '°';
    var name = k === 'evening' ? '夕见' : k === 'morning' ? (V.sameGong && P.id === 'jin' ? '晨见 · 金星映日' : '晨见') : k === 'hidden' ? '伏' : '合日';
    var a = hPt(E3.h, E3.R), b = hPt(E3.h, 104);
    $('knob3').setAttribute('transform', `translate(${f1(a[0])},${f1(a[1])})`);
    $('knob3').setAttribute('aria-valuenow', E3.h.toFixed(2)); $('knob3').setAttribute('aria-valuetext', time);
    ['x1', 'y1', 'x2', 'y2'].forEach(function (q, i) { $('pin3').setAttribute(q, f1((i < 2 ? b : a)[i % 2])); });
    // 日在当中，星在日东画左、在日西画右，与天幕、与盘同向
    $('pl3').setAttribute('transform', `translate(${f1(C - clamp(V.dLon, -50, 50) * 1.9)},358)`);
    $('gap3').textContent = '离日' + e;
    $('hub3').innerHTML = `<text class="fine" x="${C}" y="${C - 44}">${when}</text><text class="huge" x="${C}" y="${C - 10}">${time}</text>` +
      `<text class="big" x="${C}" y="${C + 28}">${name.split(' ')[0]}</text><text class="fine" x="${C}" y="${C + 56}">${V.planet.alt > 0 ? '星高' + deg(V.planet.alt) : '星在地平下'}</text>`;
    $('rng3').value = E3.day;
    $('day3').textContent = LOGIC.fmtUTCDate(V.utc, E3.obs.tz);
    CTRL.querySelectorAll('.mk').forEach(function (m) { m.classList.toggle('on', +m.dataset.d3 === E3.day); });

    skyDome.setState({
      mode: 'horizon', utc: V.utc, obs: E3.obs, targetAz: E3.h < 21.5 || E3.h > 26.5 ? V.sun.az : 180,
      activeXiu: V.planet.xiu.i, highlightXius: [V.planet.xiu.i, V.sun.xiu.i], sun: V.sun,
      planets: [{ id: P.id, label: S.n, wx: S.wx, az: V.planet.az, alt: V.planet.alt, opacity: V.planet.alt > -.5 ? Math.max(.08, V.visScore) : 0,
        haloScale: .9 + V.visScore * .45, coreR: P.id === 'jin' ? 4.2 : 3.2 }]
    });
    tether = V.visScore > .12 ? { selector: '#pl3 .g', xiuIdx: V.planet.xiu.i, planetId: P.id } : null;
    CAP.innerHTML = `${when} <small>${E3.obs.name} ${time}</small>`;

    var see = V.planet.alt <= -.5 ? '此刻它在地平线下。' : V.sun.alt > 2 ? '此刻天光盖着，看不见。'
      : V.visScore > .45 ? `此刻高${deg(V.planet.alt)}，看得清。` : V.visScore > .12 ? `此刻高${deg(V.planet.alt)}，贴着余晖，要找才看得见。` : '此刻被余晖吞着。';
    var li = k === 'evening' ? `${S.n}在太阳东边${e}，日落之后还留在西天。` : k === 'morning' ? `${S.n}在太阳西边${e}，天没亮先从东边升起。${V.sameGong && P.id === 'jin' ? '又与太阳同宫，叫金星映日。' : ''}`
      : k === 'hidden' ? `${S.n}离太阳${e}，不足${P.hideDeg}°，天黑了也看不见，叫伏。` : `${S.n}离太阳只有${e}，同升同落，全在日光里。`;
    var key = [P.id, k, li, see].join();
    if (key === E3.key) return;
    E3.key = key;
    NOTE.innerHTML = U.head(S.n + name, [[S.n, V.planet.xiuText], ['太阳', V.sun.xiuText]]) +
      U.sec('理', `<p>${li}${see}</p>`) + U.sec('象', `<p>${X3[P.id][k]}</p>`) + U.sec('原文', U.quote(U.fromData(CHANDU.quotes.chenxi)));
  }

  /* =========================================================
     生辰：断年、证事共用。八字页排过的人自动带过来；没有就用示例，写明是示例
     ========================================================= */
  var CUR = Math.max(2026, new Date().getFullYear());
  var B = { p: null, chart: null, scan: null, future: null, open: false, sample: false };

  function loadProfile() {
    var r = U.load('mingbu.birth.v1'), m = r.when && /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/.exec(r.when);
    if (m && +m[1] >= 1920 && +m[1] <= 2022) {
      var p = { name: r.name || '', y: +m[1], mo: +m[2], d: +m[3], h: +m[4], mi: +m[5], tz: r.tz != null ? +r.tz : 8, dst: !!r.dst,
        lat: r.lat != null ? +r.lat : 39.9, lon: r.lon != null ? +r.lon : 116.4, city: r.city || '北京', luoji: 'qing' };
      if (typeof r.male === 'boolean') p.male = r.male;
      return p;
    }
    return sampleOf(0);
  }
  function sampleOf(i) { return Object.assign({}, NATAL.SAMPLE_PROFILES[i], { sample: true }); }

  function whenOf(p) { return `${p.y}-${pad2(p.mo)}-${pad2(p.d)}T${pad2(p.h)}:${pad2(p.mi)}`; }
  function setBirth(p, persist) {
    B.p = p; B.chart = QZ.chart(p);
    B.scan = NATAL.scanPastTenYears(B.chart, CUR); B.future = NATAL.scanFutureYears(B.chart, CUR, 5);
    if (persist) {   // 与命部各页同一份；换了时刻就是换了人，名字和「此刻」不跟着留
      var old = U.load('mingbu.birth.v1'), when = whenOf(p);
      if (old.when !== when) { delete old.name; delete old.now; }
      Object.assign(old, { when: when, tz: p.tz, dst: !!p.dst, lat: p.lat, lon: p.lon, city: p.city });
      if (typeof p.male === 'boolean') old.male = p.male;
      U.save('mingbu.birth.v1', old);
    }
    birthLine();
  }
  function birthLine() {
    var p = B.p, c = B.chart;
    $('birthSummary').innerHTML = `<span><span class="who">${p.sample ? '示例' : esc(p.name || '')}</span> <b>${whenOf(p).replace('T', ' ')}</b> ${esc(p.city || '')}</span>` +
      `<span class="more">命宫 <b>${QZ.ZHI[c.ming.zhi]}宫</b></span><span class="more">命主 <b>${QZ.STAR[c.mingZhu].n}</b></span><span class="more">命度 <b>${QZ.xiuText(c.ming.xiu, c.ming.xdeg)}</b></span>` +
      `<button type="button" class="yl-link push" id="swap" aria-expanded="${B.open}">换生辰</button>`;
    $('birthForm').hidden = !B.open;
    $('ylBirthWhen').value = whenOf(p);
    if (CITIES && CITIES.byName(p.city)) $('ylBirthCity').value = p.city;
    $('ylBirthLuoji').value = p.luoji || 'qing';
    $('ylBirthDst').checked = !!p.dst;
    $('swap').onclick = function () { B.open = !B.open; birthLine(); };
  }
  if (CITIES) CITIES.mount($('ylBirthCity'));
  $('birthForm').addEventListener('submit', function (ev) {
    ev.preventDefault();
    var m = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/.exec($('ylBirthWhen').value); if (!m) return;
    var c = CITIES && CITIES.byName($('ylBirthCity').value), o = B.p;
    var p = { y: +m[1], mo: +m[2], d: +m[3], h: +m[4], mi: +m[5], city: c ? c[0] : o.city || '北京', lon: c ? c[1] : o.lon, lat: c ? c[2] : o.lat, tz: c ? c[3] : o.tz,
      dst: $('ylBirthDst').checked, luoji: $('ylBirthLuoji').value };
    if (typeof o.male === 'boolean' && !o.sample) p.male = o.male;
    if (!o.sample && whenOf(o) === whenOf(p)) p.name = o.name;
    B.open = false; setBirth(p, true); render();
  });
  $('birthForm').querySelectorAll('[data-sample]').forEach(function (b) {
    b.onclick = function () { B.open = false; setBirth(sampleOf(+b.dataset.sample), false); render(); };
  });
  $('ylBirthCancel').onclick = function () { B.open = false; birthLine(); };

  var host = {
    getChart: function () { return B.chart; }, getScan: function () { return B.scan; }, getFutureScan: function () { return B.future; }, getCurrentYear: function () { return CUR; },
    skyDome: skyDome, stageEl: STAGE, ctrlEl: CTRL, noteEl: NOTE,
    setSkyCaption: function (html) { CAP.innerHTML = html; },
    setActiveTether: function (t) { tether = t; },
    bindHoverTether: bindHoverTether
  };
  var blindUI = window.QZ_BLIND_UI(host), retroUI = window.QZ_RETRO_UI(host);

  /* ================ 三个阶段、三题的切换 ================ */
  function render() {
    hover = null; tether = null;
    skyDome.setState({ hoverXiu: -1 });
    applySky(skyPref[skyGroup()] === undefined ? skyDefault() : skyPref[skyGroup()]);
    var dan = phase === 'sandbox', quan = phase === 'quan';
    document.body.classList.toggle('deduce', !dan && !quan);
    $('expBar').hidden = !dan; $('birthStrip').hidden = dan || quan;
    $('quanPane').hidden = !quan; $('paperStage').parentNode.hidden = quan;
    document.querySelectorAll('[data-phase]').forEach(function (b) {
      var on = b.dataset.phase === phase; b.classList.toggle('on', on);
      if (on) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current');
    });
    document.querySelectorAll('[data-exp]').forEach(function (b) { var on = b.dataset.exp === exp; b.classList.toggle('on', on); b.setAttribute('aria-selected', on); });
    if (quan) {
      CAP.innerHTML = '';
      setRead(QUAN.pian ? QUAN.pian + '/' : '');
      QUAN.show();
      return;
    }
    if (dan) {
      setRead(exp === 'tongguan' ? '056/' : exp === 'chandu' ? '023/' : '055/');
      (exp === 'tongguan' ? open1 : exp === 'chandu' ? open2 : open3)();
    } else {
      if (!B.chart) setBirth(loadProfile(), false);
      setRead(phase === 'blind' ? '011/' : '012/');
      (phase === 'blind' ? blindUI : retroUI).render();
    }
    try {
      var u = new URL(location.href);
      u.searchParams.delete('pian'); u.searchParams.delete('bu');
      if (dan) { u.searchParams.delete('phase'); u.searchParams.set('exp', exp); } else { u.searchParams.set('phase', phase); u.searchParams.delete('exp'); }
      history.replaceState(null, '', u.pathname + u.search);
    } catch (e) {}
  }
  $('expTabs').onclick = function (e) { var b = e.target.closest('[data-exp]'); if (b && b.dataset.exp !== exp) { exp = b.dataset.exp; render(); } };
  document.querySelectorAll('[data-phase]').forEach(function (b) { b.onclick = function () { if (b.dataset.phase === 'quan') { if (phase !== 'quan' || QUAN.pian) location.href = '/yanli/'; return; } if (b.dataset.phase !== phase) { phase = b.dataset.phase; render(); scrollTo(0, 0); } }; });

  render();
  // 头一帧直接停在该看的地方，不从别处甩过来
  skyDome.setState({ immediateLon: skyDome.state.targetLon, immediateAz: skyDome.state.targetAz });
  skyDome.start();
})();
