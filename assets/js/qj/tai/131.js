// kit: zhu
/* 131 天地德合、君臣庆会、禄马同乡、日德秀气 · 一块劈成两半的符，上下都要扣得上
   s = { tab, k }：0 k 是放上来的那一柱；1 k 是六十甲子的序；2 k 是日柱；3 四柱 */
(function () {
  'use strict';
  var G = window.GJT, ba = G.ba, GAN = G.GAN, ZHI = G.ZHI;
  var ju = {
    fu:   { at: '131-009', q: '凡支干俱合，是为天地德合', go: [0, '己丑'] },
    tian: { at: '131-009', q: '干合者，得贤人之心，本乎天者亲上', go: [0, '己未'] },
    di:   { at: '131-009', q: '支合者，得众人之心，本乎地者亲下', go: [0, '乙丑'] },
    zai:  { at: '131-009', q: '干为天之清气，支为地之厚载', go: [0, ''] },
    xun:  { at: '131-011', q: '干支俱合，在一旬之内见之，是为君臣庆会', go: [1, 0] },
    li:   { at: '131-011', q: '假如甲戌见己卯，戊辰见癸酉之类，并在一旬之内是也', go: [1, 10] },
    ma:   { at: '131-014', q: '六壬生临午位，号曰禄马同乡', go: [2, '壬午'] },
    si:   { at: '131-014', q: '癸日坐向巳宫，乃作财官双美者是也', go: [2, '癸巳'] },
    ji:   { at: '131-019', q: '禄即官星马即财也', go: [2, '壬子'] },
    xiu:  { at: '131-007', q: '此格要天干三个乙字，地支巳酉丑全', go: [3, {}] },
    pa:   { at: '131-007', q: '怕冲克，大运同', go: [3, { put: { d: '辛卯' } }] }
  };
  var T = [
    { t: '天地德合', w: '左边是甲子这半块符。从下面拖一块来，看哪块上下都扣得上。' },
    { t: '君臣庆会', w: '一行是一旬。拖动亮着的那一柱，看与它相合的那柱，几时落到同一行。' },
    { t: '禄马同乡', w: '点下面任一个日柱，看它脚下藏着谁。找出官和财都在的那一柱。' },
    { t: '日德秀气', w: '点日柱换掉巳，再把辛卯拖到「运」上，看三合还齐不齐。' }
  ];
  var PAI = ['己未', '乙丑', '己丑', '庚午'];
  function he(a, b) { return { g: !!ba.he5(a[0], b[0]), z: !!ba.liuhe(a[1], b[1]) }; }
  var FU = {
    '': { b: '还缺半块', c: '', p: '上头的齿是天干，底下的齿是地支。', j: ['zai'] },
    己丑: { b: '天地德合', c: 'good', p: '甲己合在上，子丑合在下，严丝合缝。', j: ['fu'] },
    己未: { b: '只合了天', c: '', p: '甲己扣上了，子和未相害，底下张着口。', j: ['tian'] },
    乙丑: { b: '只合了地', c: '', p: '子丑扣上了，甲和乙合不来，上头张着口。', j: ['di'] },
    庚午: { b: '上下都顶着', c: 'bad', p: '庚来克甲，午来冲子，半点合不拢。', j: ['fu'], tong: 1 }
  };
  function ban(i) {   // 干支都合的那一柱，六十甲子里只有一个
    var a = ba.jiazi(i);
    for (var n = 0; n < 60; n++) { var h = he(a, ba.jiazi(n)); if (h.g && h.z) return n; }
  }
  function xun(i) {
    var n = ban(i), a = ba.jiazi(i), b = ba.jiazi(n), t = Math.floor(i / 10) === Math.floor(n / 10);
    return t ? { b: '同在一旬', c: 'good', p: a + '和' + b + '干支都合，又在同一行，像臣子就在君王跟前，这叫君臣庆会。', j: ['li'] }
      : { b: '合得上，隔着旬', c: '', p: a + '配' + b + '，干支都合，只是不在同一行，算天地德合，还不到君臣庆会。', j: ['xun'] };
  }
  var RI = ['壬子', '壬寅', '壬辰', '壬午', '壬申', '壬戌', '癸丑', '癸卯', '癸巳', '癸未', '癸酉', '癸亥'];
  function xiang(r) {
    var l = ba.cang(r[1]).map(function (g) { return ba.shishen(r[0], g); }), g = l.indexOf('正官') >= 0, c = l.indexOf('正财') >= 0;
    if (g && c) return { b: r + '，官财同坐', c: 'good', p: '书里把官叫禄，把财叫马。两样挤在一个支里，就叫禄马同乡。', j: [r === '壬午' ? 'ma' : 'si'] };
    return { b: g ? '有官，没有正财' : c ? '有正财，没有官' : '正官正财都不在', c: '', p: r + '坐下藏的是' + l.join('、') + '，凑不成禄马同乡。', j: ['ji'] };
  }
  var PAN = { zhu: ['乙丑', '乙酉', '乙巳', '丁丑'], yun: '', slots: { r: ['乙巳', '乙亥'] }, tray: [{ t: '辛卯', lab: '冲酉' }] };
  function duan(S) {
    var q = S.c['r.z'] === '巳', y = S.put.d;
    var L = (q ? 'n.z=y.z y.z=r.z' : 'n.z=y.z') + (y ? ' y.z!d.z' : '') + (q ? '' : '');
    return q && !y ? { b: '三乙，三合全', c: 'good', p: '天干三个乙，地支巳酉丑凑齐，少一样都不算。', j: ['xiu'], links: L }
      : q ? { b: '运来冲酉', c: 'bad', p: '三合全靠中间这个酉。卯一来冲它，整个局就散了，大运来冲也一样怕。', j: ['pa'], links: '-n.z=y.z -y.z=r.z y.z!d.z' }
      : { b: y ? '本来就缺，又来冲' : '少了巳', c: y ? 'bad' : '', p: y ? '酉丑只有两个，再被卯一冲，更不成格。' : '乙还是三个，巳换成亥，三合缺一角，不入此格。', j: [y ? 'pa' : 'xiu'], links: y ? '-n.z=y.z y.z!d.z' : 'n.z=y.z' };
  }

  /* ---------- 画 ---------- viewBox 360×276 */
  /* 符：齿口在 x=0。左片齿向右凸：上圆（干）下尖（支）。右片按合不合开口 */
  function zuo() { return 'M-104 -74Q-104 -84 -94 -84H0V-62C6 -66 24 -60 24 -46C24 -32 6 -26 0 -30V26L22 46L0 66V84H-94Q-104 84 -104 74Z'; }
  function you(h) {
    return 'M104 -74Q104 -84 94 -84H0V' + (h.g ? '-62C6 -66 24 -60 24 -46C24 -32 6 -26 0 -30' : '-60L-12 -60V-32L0 -32') + 'V' + (h.z ? '26L22 46L0 66' : '30L-12 30V62L0 62') + 'V84H94Q104 84 104 74Z';
  }
  function zi(gz, x, c) { return '<text class="da wx-' + G.GWX[gz[0]] + '" x="' + x + '" y="-46">' + gz[0] + '</text><text class="da wx-' + G.ZWX[gz[1]] + '" x="' + x + '" y="46">' + gz[1] + '</text>'; }
  function tu(n) {
    var h = '<rect class="di" width="360" height="276" rx="8"/>';
    if (n === 0) {
      h += '<g transform="translate(174 104)"><g class="zuo"><path class="fu" d="' + zuo() + '"/>' + zi('甲子', -56) + '</g><path class="ying" d="' + you({ g: 1, z: 1 }) + '"/><g class="you"></g></g>';
      PAI.forEach(function (p, i) { h += '<g class="tool" data-k="' + p + '" role="button" tabindex="0" aria-label="' + p + '"><rect class="hit" x="' + (26 + i * 80) + '" y="206" width="68" height="64"/><g class="tuo"><g class="dou" transform="translate(' + (60 + i * 80) + ' 239)"><rect class="kuai" x="-27" y="-17" width="54" height="34" rx="6"/><text class="wx-' + G.GWX[p[0]] + '" x="-11">' + p[0] + '</text><text class="wx-' + G.ZWX[p[1]] + '" x="11">' + p[1] + '</text></g></g></g>'; });
    }
    if (n === 1) {
      for (var r = 0; r < 6; r++) h += '<rect class="hang" data-r="' + r + '" x="8" y="' + (11 + r * 43) + '" width="344" height="40" rx="6"/>';
      h += '<path class="lian" d=""/>';
      for (var i = 0; i < 60; i++) { var x = 27 + i % 10 * 34, y = 31 + Math.floor(i / 10) * 43; h += '<g class="ge" data-i="' + i + '" transform="translate(' + x + ' ' + y + ')"><circle r="16"/><text>' + ba.jiazi(i) + '</text></g>'; }
    }
    if (n === 2) {
      h += '<path class="tu" d="M0 84H360"/><path class="dong" d="M76 84H284V146Q284 156 274 156H86Q76 156 76 146Z"/><g class="ren"></g><g class="cang"></g>';
      RI.forEach(function (p, i) { h += '<g class="ri" data-r="' + p + '" role="button" tabindex="0" aria-label="' + p + '" transform="translate(' + (35 + i % 6 * 58) + ' ' + (190 + (i / 6 | 0) * 48) + ')"><rect class="hit" x="-28" y="-23" width="56" height="46"/><rect class="kuai" x="-25" y="-18" width="50" height="36" rx="6"/><text>' + p + '</text></g>'; });
    }
    return h;
  }

  function init(el, api) {
    var s = { tab: 0, k: '' }, built = -1, moved = false, Z, zou = {};
    el.innerHTML = '<div class="tb"></div><p class="gt-wen"></p><div class="gt-stage"><svg class="jg" viewBox="0 0 360 276" role="group" aria-label="主图"></svg><div class="zz" hidden></div></div><div class="gt-jie" aria-live="polite"></div>';
    var $ = function (q) { return el.querySelector(q); }, $$ = function (q) { return [].slice.call(el.querySelectorAll(q)); }, svg = $('.jg');
    function set(k) { if (s.k !== k) { s.k = k; draw(); } }
    function build() {
      built = s.tab; var z = s.tab === 3;
      $('.tb').innerHTML = api.tabs(T.map(function (t) { return t.t; }), s.tab, 'data-j');
      $('.gt-wen').textContent = T[s.tab].w;
      svg.toggleAttribute('hidden', z); $('.zz').hidden = !z;
      if (z) return;
      svg.innerHTML = tu(s.tab); svg.classList.toggle('hint', !moved);
      $$('.tool').forEach(function (g) {
        var k = g.getAttribute('data-k'), tuo = g.querySelector('.tuo'), p0, far;
        api.drag(g, {
          start: function (p) { p0 = p; far = 0; moved = true; svg.classList.remove('hint'); },
          move: function (p) { var x = p.x - p0.x, y = p.y - p0.y; far = Math.max(far, Math.abs(x) + Math.abs(y)); if (far > 6) { svg.classList.add('fang'); tuo.setAttribute('transform', 'translate(' + x.toFixed(1) + ' ' + y.toFixed(1) + ')'); } },
          end: function (p, e) {
            svg.classList.remove('fang'); tuo.removeAttribute('transform');
            if (e.type === 'pointercancel') return;
            if (far <= 6) set(s.k === k ? '' : k); else if (p.y < 200) set(k);
          }
        });
      });
    }
    /* 六十甲子：在格子上拖着走 */
    api.drag(svg, {
      start: function (p, e) { if (s.tab !== 1) return false; moved = true; svg.classList.remove('hint'); this.move(p); },
      move: function (p) { var c = Math.max(0, Math.min(9, Math.round((p.x - 27) / 34))), r = Math.max(0, Math.min(5, Math.round((p.y - 31) / 43))); set(r * 10 + c); }
    });
    function say(r) { $('.gt-jie').innerHTML = '<b class="' + r.c + '">' + r.b + '</b>' + (r.tong ? '<span class="gt-tong">通用</span>' : '') + '<p>' + r.p + '</p>'; api.light(r.j); }
    function draw() {
      if (built !== s.tab) { build(); svg.getBoundingClientRect(); }
      svg.style.touchAction = s.tab === 1 ? 'none' : 'manipulation';
      if (s.tab === 3) {
        var p = Object.assign({}, PAN, { di: true, links: function (S) { return duan(S).links; }, onChange: function () { say(duan(Z.get())); } });
        if (!Z) Z = G.zhu($('.zz'), p); else Z.set(p);
        if (s.k) Z.set(s.k);
        return say(duan(Z.get()));
      }
      if (s.tab === 0) {
        var h = s.k ? he('甲子', s.k) : {}, y = $('.you'), c = 'you' + (h.g && h.z ? ' quan' : h.g ? ' shang' : h.z ? ' xia' : s.k ? ' ding' : '');
        $('.ying').style.opacity = s.k ? 0 : 1;
        y.innerHTML = s.k ? '<path class="fu" d="' + you(h) + '"/>' + zi(s.k, 62) : '';
        y.setAttribute('class', 'you yuan'); y.getBoundingClientRect(); y.setAttribute('class', c);
        $('.zuo').setAttribute('class', 'zuo' + (h.g && h.z ? ' quan' : ''));
        $$('.tool').forEach(function (g) { g.classList.toggle('yong', g.getAttribute('data-k') === s.k); });
        return say(FU[s.k]);
      }
      if (s.tab === 1) {
        var n = ban(s.k), A = [27 + s.k % 10 * 34, 31 + (s.k / 10 | 0) * 43], B = [27 + n % 10 * 34, 31 + (n / 10 | 0) * 43], t = (s.k / 10 | 0) === (n / 10 | 0), d = Math.hypot(B[0] - A[0], B[1] - A[1]), ux = (B[0] - A[0]) / d * 17, uy = (B[1] - A[1]) / d * 17;
        if (t) zou[Math.min(s.k, n)] = zou[Math.max(s.k, n)] = 1;
        $('.lian').setAttribute('d', 'M' + (A[0] + ux) + ' ' + (A[1] + uy) + 'L' + (B[0] - ux) + ' ' + (B[1] - uy)); $('.lian').classList.toggle('tong', t);
        $$('.ge').forEach(function (g, i) { g.setAttribute('class', 'ge' + (i === s.k ? ' zhu1' : i === n ? ' ban' : '') + (t && (i === s.k || i === n) ? ' tong' : '') + (zou[i] ? ' zou' : '')); });
        $$('.hang').forEach(function (g, i) { g.classList.toggle('tong', t && i === (s.k / 10 | 0)); });
        return say(xun(s.k));
      }
      var l = ba.cang(s.k[1]);
      $('.ren').innerHTML = '<circle class="sh wx-' + G.GWX[s.k[0]] + '" cx="180" cy="48" r="25"/><text class="da wx-' + G.GWX[s.k[0]] + '" x="180" y="48">' + s.k[0] + '</text><text class="zhi" x="106" y="120">' + s.k[1] + '</text>';
      $('.cang').innerHTML = l.map(function (g, i) {
        var n = ba.shishen(s.k[0], g), m = n === '正官' ? '禄 官' : n === '正财' ? '马 财' : n, x = 206 + (i - (l.length - 1) / 2) * 52;
        return '<g class="ss' + (n === '正官' || n === '正财' ? ' lm' : '') + ' wx-' + G.GWX[g] + '" transform="translate(' + x + ' 112)"><circle r="16"/><text>' + g + '</text><text class="ming" y="30">' + m + '</text></g>';
      }).join('');
      $$('.ri').forEach(function (g) { var q = g.getAttribute('data-r'); if (q === s.k) zou[q] = 1; g.setAttribute('class', 'ri' + (q === s.k ? ' on' : '') + (zou[q] ? xiang(q).c ? ' you1' : ' kan' : '')); });
      say(xiang(s.k));
    }
    function go(v) { s.tab = v[0]; s.k = v[1]; draw(); }
    el.addEventListener('click', function (ev) {
      var t = ev.target.closest('[data-j]'); if (t) { var n = +t.getAttribute('data-j'); return go([n, ['', 0, '壬子', null][n]]); }
      t = ev.target.closest('.ri'); if (t) set(t.getAttribute('data-r'));
    });
    svg.addEventListener('keydown', function (ev) {
      if (ev.key !== 'Enter' && ev.key !== ' ') return;
      var t = ev.target.closest('.tool,.ri'); if (!t) return;
      ev.preventDefault(); var k = t.getAttribute('data-k') || t.getAttribute('data-r'); set(s.tab === 0 && s.k === k ? '' : k);
    });
    draw();
    return { go: go };
  }

  function test(ok) {
    var e = { 己丑: [1, 1], 己未: [1, 0], 乙丑: [0, 1], 庚午: [0, 0] };
    PAI.forEach(function (p) { var h = he('甲子', p); ok(+h.g === e[p][0] && +h.z === e[p][1] && ba.idx(p) >= 0, '符 ' + p); });
    var t = []; for (var i = 0; i < 60; i++) { var n = ban(i); ok(n >= 0 && ban(n) === i, '配 ' + i); if ((i / 10 | 0) === (n / 10 | 0) && i < n) t.push(ba.jiazi(i) + ba.jiazi(n)); }
    ok(t.length === 6 && t.indexOf('甲戌己卯') >= 0 && t.indexOf('戊辰癸酉') >= 0, '同旬六对 ' + t);
    ok(RI.filter(function (r) { return xiang(r).c; }).join() === '壬午,癸巳', '禄马同乡只有两日');
    [['乙巳', ''], ['乙巳', 1], ['乙亥', ''], ['乙亥', 1]].forEach(function (x) { ok(!ba.okPan(['乙丑', '乙酉', x[0], '丁丑']), x[0]); });
    ok(ba.sanhe(['巳', '酉', '丑']) === '金' && ba.chong('酉', '卯') && ba.idx('辛卯') >= 0, '日德');
    Object.keys(ju).forEach(function (k) {
      var g = ju[k].go, r = g[0] === 0 ? FU[g[1]] : g[0] === 1 ? xun(g[1]) : g[0] === 2 ? xiang(g[1]) : duan({ c: { 'r.z': '巳' }, put: g[1].put || {} });
      ok(r && r.j.indexOf(k) >= 0, k + ' 去处未点亮');
    });
  }
  G.def('131', { zhi: '天干一合，地支一合，上下都扣得上，才算真合。', ju: ju, init: init, test: test });
})();
