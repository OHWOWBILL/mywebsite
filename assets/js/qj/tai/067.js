// kit: pan
/* 067 诸凶星类 · 劫煞、亡神、桃花、指背都是三合五行走到的一步，年份换组，一齐挪动 */
(function () {
  'use strict';
  var G = window.GJT, Z = G.ZHI, X = G.xing;
  var BU = ['长生', '沐浴', '冠带', '临官', '帝旺', '衰', '病', '死', '墓', '绝', '胎', '养'];
  var ZU = ['申子辰', '亥卯未', '寅午戌', '巳酉丑'], WX = ['水', '木', '火', '金'];
  /* 煞 → 第几步；引文各组一句 */
  var SHA = {
    指背: { i: 0, k: 163, q: ['申子辰生逢申是', '亥卯未生逢亥是', '寅午戌生逢寅是', '巳酉丑生逢巳是'] },
    桃花: { i: 1, k: [33, 34, 32, 35], q: ['申子辰，鸡叫乱人伦', '亥卯未，鼠子当头忌', '寅午戌，兔从茅里出', '巳酉丑，跃马南方走'] },
    亡神: { i: 3, k: 14, q: ['申子辰，亥上勿堪论', '亥卯未，逢寅切须忌', '寅午戌，巳上动纸笔', '巳酉丑，逢申须剑手'] },
    劫煞: { i: 9, k: 11, q: ['申子辰，巳上化灰尘', '亥卯未，申上勿遭值', '寅午戌，亥上不须说', '巳酉丑，寅上休开口'] }
  };
  var ju = {};
  function J(k, n, q, go) { ju[k] = { at: '067-' + ('00' + n).slice(-3), q: q, go: go }; }
  Object.keys(SHA).forEach(function (s) { ZU.forEach(function (z, i) { var k = SHA[s].k; J(s + i, k[i] || k, SHA[s].q[i], { t: 0, s: s, u: i }); }); });
  function wei(u, i) { return X.step(ZU[u][0], i); }

  J('guanfu', 136, '以年支顺数第五位是也', { t: 1, n: '子' });
  J('fanyin', 113, '对宫为返吟', { t: 1, n: '午' });
  J('disang', 22, '其法俱皆在本命生年前第三位是也', { t: 1, n: '寅' });
  J('tianxiong', 124, '第九位为天雄', { t: 1, n: '丑' });
  var FANG = ['寅卯辰', '巳午未', '申酉戌', '亥子丑'], GU = [[153, '寅卯辰人怕巳丑'], [153, '巳午未人畏申辰'], [154, '申酉戌人嫌亥未'], [154, '亥子丑人寅戌嗔']];
  GU.forEach(function (g, i) { J('gu' + i, g[0], g[1], { t: 2, n: FANG[i][1] }); });
  var REN = { 寅: ['甲', '甲禄到寅，卯为羊刃'], 卯: ['乙', '乙禄到卯，辰为羊刃'], 巳: ['丙戊', '丙戊禄在巳，午为羊刃'], 午: ['丁己', '丁己禄居午，未为羊刃'], 申: ['庚', '庚禄居申，酉为羊刃'], 酉: ['辛', '辛禄到酉，戌为羊刃'], 亥: ['壬', '壬禄到亥，子为羊刃'], 子: ['癸', '癸禄居子，丑为羊刃'] };
  Object.keys(REN).forEach(function (z) { J('ren' + z, 49, REN[z][1], { t: 3, z: z }); });
  J('fei', 51, '羊刃对宫为飞刃', { t: 3, z: '寅' });
  var XUN = { 子: [84, '甲子旬中空戌亥'], 戌: [84, '甲戌旬中空申酉'], 申: [85, '甲申旬中空午未'], 午: [85, '甲午旬中空辰巳'], 辰: [86, '甲辰旬中空寅卯'], 寅: [86, '甲寅旬中空子丑'] };
  Object.keys(XUN).forEach(function (z) { J('xun' + z, XUN[z][0], XUN[z][1], { t: 4, z: z }); });

  var TI = [
    { t: '三合', w: '往左拖下面这条地支，看四个煞脚下换成谁。', make: function (host, api, say) {
      var D = 27, X0 = 18.5, u = 0, off = 0, sel = '劫煞';
      function cx(i) { return X0 + D * i; }
      function gao(i) { return 128 - 62 * Math.cos((i - 4) * Math.PI / 6); }                 // 帝旺最高
      var d = ''; for (var i = -.6; i <= 11.61; i += .2) d += (d ? 'L' : 'M') + cx(i).toFixed(1) + ' ' + gao(i).toFixed(1);
      host.innerHTML = '<div class="gt-stage"><svg class="lu2" viewBox="0 0 334 312" role="group" aria-label="十二步与地支带"><defs><clipPath id="l2c"><rect x="2" y="226" width="330" height="46" rx="6"/></clipPath></defs><path class="di" d="M4 128H330"/><path class="shan" d="' + d + '"/>' +
        BU.map(function (b, i) { var s = b.length > 1; return '<g class="bu"><path d="M' + cx(i) + ' ' + (gao(i) + 4) + 'V222"/><text x="' + cx(i) + '" y="204">' + (s ? '<tspan x="' + cx(i) + '" dy="-7">' + b[0] + '</tspan><tspan x="' + cx(i) + '" dy="14">' + b[1] + '</tspan>' : b) + '</text></g>'; }).join('') +
        Object.keys(SHA).map(function (s) { var i = SHA[s].i; return '<g class="sha" data-s="' + s + '" role="button" tabindex="0" aria-label="' + s + '" transform="translate(' + cx(i) + ' ' + gao(i) + ')"><rect class="hit" x="-20" y="-34" width="40" height="44"/><path d="M0 0V-10"/><rect class="q" x="-19" y="-34" width="38" height="24" rx="5"/><text y="-22">' + s + '</text></g>'; }).join('') +
        '<rect class="dai" x="2" y="226" width="330" height="46" rx="6"/><g clip-path="url(#l2c)"><g class="zhi">' + [-2, -1, 0, 1, 2, 3].map(function (r) { return Z.split('').map(function (z, i) { return '<text data-i="' + (i + r * 12) + '" x="' + (cx(i + r * 12)) + '" y="249">' + z + '</text>'; }).join(''); }).join('') + '</g></g><rect class="tuo" x="0" y="220" width="334" height="58" role="slider" tabindex="0" aria-label="年份组" aria-valuemin="1" aria-valuemax="4"/><text class="zu" x="167" y="298"></text></svg></div>';
      var svg = host.querySelector('svg'), zhi = svg.querySelector('.zhi'), tuo = svg.querySelector('.tuo'), x0, o0;
      /* off：带子左移几格。长生对着第 8 + off 位（申） */
      function put() { zhi.style.transform = 'translate(' + (-(8 + off) * D).toFixed(1) + 'px,0)'; }
      function draw() {
        u = ((Math.round(off / 3) % 4) + 4) % 4; var s = SHA[sel], z = wei(u, s.i), base = 8 + Math.round(off / 3) * 3;
        zhi.querySelectorAll('text').forEach(function (t) { var i = (+t.dataset.i - base), a = ''; if (i >= 0 && i < 12) { if (i % 4 === 0) a = 'ju'; if (i === s.i) a = 'now'; else if (Object.keys(SHA).some(function (k) { return SHA[k].i === i; }) && !a) a = 'you'; } t.setAttribute('class', a); });
        svg.querySelectorAll('.sha').forEach(function (n) { n.classList.toggle('now', n.dataset.s === sel); });
        svg.querySelector('.zu').textContent = ZU[u] + '年生，三合属' + WX[u];
        tuo.setAttribute('aria-valuenow', u + 1); tuo.setAttribute('aria-valuetext', ZU[u]);
        say({ b: sel + '在' + z, c: '', s: WX[u] + '长生在' + ZU[u][0] + (s.i ? '，走到' + BU[s.i] + '是' + z + '。' + BU[s.i] + '这一步' : '。长生这一步') + '就叫' + sel + '，换一组年份也一样。', tong: 1, j: [sel + u] });
      }
      api.drag(tuo, { start: function (p) { svg.classList.remove('is-hint'); x0 = p.x; o0 = off; zhi.classList.add('is-na'); }, move: function (p) { off = o0 - (p.x - x0) / D; put(); if (((Math.round(off / 3) % 4) + 4) % 4 !== u) draw(); }, end: function () { zhi.classList.remove('is-na'); off = Math.round(off / 3) * 3; gui(); } });
      function gui() { put(); draw(); setTimeout(function () { var m = ((off % 12) + 12) % 12; if (m !== off) { zhi.classList.add('is-na'); off = m; put(); draw(); zhi.getBoundingClientRect(); zhi.classList.remove('is-na'); } }, 330); }
      tuo.addEventListener('keydown', function (e) { var k = { ArrowLeft: 3, Enter: 3, ArrowRight: -3 }[e.key]; if (k) { e.preventDefault(); off += k; gui(); } });
      svg.addEventListener('click', function (e) { var n = e.target.closest('.sha'); if (n) { sel = n.dataset.s; draw(); } });
      svg.addEventListener('keydown', function (e) { var n = e.target.closest('.sha'); if (n && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); sel = n.dataset.s; draw(); } });
      svg.classList.add('is-hint'); put(); draw();
      return { go: function (v) { sel = v.s; off = v.u * 3; svg.classList.remove('is-hint'); put(); draw(); } };
    } },
    { t: '太岁', w: '拖「年」走一格，看四个煞怎么跟着它转。', make: function (host, api, say) {
      var C = { 丧: [2, '地丧'], 符: [4, '官符'], 返: [6, '返吟'], 虎: [8, '天雄'] }, KS = Object.keys(C), S = { 年: '子' };
      KS.forEach(function (k) { S[k] = X.step('子', C[k][0]); });
      var P = api.pan(host, { stars: S, look: { 年: { t: '年', wx: '', star: true }, 丧: { t: '地丧' }, 符: { t: '官符' }, 返: { t: '返吟' }, 虎: { t: '天雄' } }, drag: '年', hint: '年', onChange: function () { draw(); } });
      P.star('年', { cls: 'is-zhu' });
      function draw(j) {
        var n = P.get().at.年, a = {}; KS.forEach(function (k) { a[k] = X.step(n, C[k][0]); }); P.set({ at: a });
        P.mark({}).lines(KS.map(function (k) { return { a: '年', b: k, kind: 'diao', bend: 0 }; }));
        P.mark(KS.reduce(function (m, k) { m[a[k]] = 'on'; return m; }, {}));
        say({ b: '隔几位，永远不变', c: '', s: '从' + n + '起数，第三位地丧，第五位官符，对面返吟，第九位天雄。', j: j || ['guanfu', 'fanyin'] });
      }
      draw();
      return { go: function (v, k) { P.set({ at: { 年: v.n } }); draw(k); } };
    } },
    { t: '孤寡', w: '拖「年」换一个方向，看站在这一排前后的是谁。', make: function (host, api, say) {
      var P = api.pan(host, { stars: { 年: '卯', 孤: '巳', 寡: '丑' }, look: { 年: { t: '年', wx: '', star: true }, 孤: { t: '孤辰' }, 寡: { t: '寡宿' } }, drag: '年', hint: '年', onChange: draw });
      P.star('年', { cls: 'is-zhu' });
      function draw() {
        var n = P.get().at.年, i = FANG.findIndex(function (f) { return f.indexOf(n) >= 0; }), f = FANG[i], g = X.step(f[2], 1), k = X.step(f[0], -1), m = {};
        P.set({ at: { 孤: g, 寡: k } }); f.split('').forEach(function (z) { m[z] = 'at'; }); m[g] = m[k] = 'on'; P.mark(m).center([f, '同一方']);
        say({ b: '前孤后寡', c: '', s: f + '三支连成一方。往前多一步是' + g + '，叫孤辰；往后多一步是' + k + '，叫寡宿。', j: ['gu' + i] });
      }
      draw();
      return { go: function (v) { P.set({ at: { 年: v.n } }); draw(); } };
    } },
    { t: '羊刃', w: '拖「禄」走一圈，看羊刃和飞刃跟在哪里。', make: function (host, api, say) {
      var P = api.pan(host, { stars: { 禄: '寅', 刃: '卯', 飞: '酉' }, look: { 禄: { t: '禄', wx: '木', star: true }, 刃: { t: '羊刃', wx: '火' }, 飞: { t: '飞刃', wx: '火' } }, drag: '禄', hint: '禄', onChange: function () { draw(); } });
      function draw(k) {
        var z = P.get().at.禄, r = REN[z], a = X.step(z, 1), b = X.step(z, 7), m = {};
        P.set({ at: { 刃: a, 飞: b } });
        if (r) { m[z] = 'good1'; m[a] = 'bad'; m[b] = 'bad1'; }
        P.star('禄', { t: '禄', cls: r ? '' : 'is-ying' }).star('刃', { cls: r ? '' : 'is-dim' }).star('飞', { cls: r ? '' : 'is-dim' }).mark(m).lines(r ? [{ a: '刃', b: '飞', kind: 'chong' }] : []).center(r ? r[0] : '');
        say(r ? { b: '过禄一步是刃', c: '', s: r[0].split('').join('、') + '的禄在' + z + '，再往前一步' + a + '就是羊刃，对面' + b + '是飞刃。', j: k ? ['fei'] : ['ren' + z] } : { b: '这里没有禄', c: 'dim', s: '辰戌丑未四支，不是哪个天干的禄。再挪一宫。', j: [] });
      }
      draw();
      return { go: function (v, k) { P.set({ at: { 禄: v.z } }); draw(k); } };
    } },
    { t: '旬空', w: '十个天干坐十二个位子，总空两个。拖「甲」换一旬。', make: function (host, api, say) {
      var q = '子', P = api.pan(host, { stars: { 甲: '子' }, look: { 甲: { wx: '木', star: true } }, drag: ['甲'], hint: '甲', onChange: function (S, why) { var z = S.at.甲; if (XUN[z]) { q = z; draw(); } else if (why !== 'drag') { P.set({ at: { 甲: q = X.step(z, why === 'key' ? 1 : -1) } }); draw(); } } });
      function draw() {
        var a = X.step(q, 10), b = X.step(q, 11), m = {}; m[a] = m[b] = 'bad';
        P.mark(m).slots([a, b]).center(['甲' + q + '旬', '空' + a + b]);
        P.g.innerHTML = G.GAN.split('').slice(1).map(function (g, i) { var p = P.xy(X.step(q, i + 1)); return '<g class="gt-node zuo wx-' + G.GWX[g] + '" transform="translate(' + p.x + ' ' + p.y + ')"><circle r="15"/><text>' + g + '</text></g>'; }).join('');
        say({ b: a + b + '落空', c: 'bad', s: '从甲' + q + '排到癸' + X.step(q, 9) + '，天干用完了。' + a + '和' + b + '没有天干来坐，所以叫空亡。', j: ['xun' + q], tong: 1 });
      }
      draw();
      return { go: function (v) { q = v.z; P.set({ at: { 甲: q } }); draw(); } };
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
    return { go: function (v) { if (cur !== v.t) open(v.t); var k = Object.keys(ju).filter(function (x) { return ju[x].go === v; })[0]; inst.go(v, v.t === 1 || k === 'fei' ? [k] : null); } };
  }
  function test(ok) {
    var SX = { 鸡: '酉', 鼠: '子', 兔: '卯', 马: '午' };
    Object.keys(SHA).forEach(function (s) { ZU.forEach(function (z, u) { var q = SHA[s].q[u], r = q.slice(3), want = wei(u, SHA[s].i); ok(q.slice(0, 3) === z && r.split('').some(function (c) { return (SX[c] || c) === want; }), s + z + ' 推得' + want); }); });
    FANG.forEach(function (f, i) { var q = GU[i][1]; ok(q.indexOf(f) === 0 && q.slice(3).indexOf(X.step(f[2], 1)) >= 0 && q.slice(3).indexOf(X.step(f[0], -1)) >= 0, f + ' 孤寡'); });
    Object.keys(REN).forEach(function (z) { ok(REN[z][1].indexOf(z + '，' + X.step(z, 1) + '为羊刃') > 0, z + ' 刃'); });
    Object.keys(XUN).forEach(function (z) { ok(XUN[z][1] === '甲' + z + '旬中空' + X.step(z, 10) + X.step(z, 11), z + ' 旬空'); });
  }
  G.def('067', { zhi: '劫煞、亡神、桃花同出三合，一动齐动。', ju: ju, init: init, test: test });
})();
