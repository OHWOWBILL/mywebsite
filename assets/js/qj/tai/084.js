/* 084 子平举要／撮要 · 官是灯，煞是刀。灯该挂出来，刀该收在窖里。
   地面以上是天干（露），以下是地支（藏），人站在当中。s = [题, 值]
   题 0 值两字，官、煞各在 u 上 d 下；题 1、2 值是拿上来的那样；题 3 值是哪一股风 */
(function () {
  'use strict';
  var ju = {
    fu:   { at: '084-004', q: '露官藏煞方为福', go: [0, 'ud'] },
    huo:  { at: '084-004', q: '露煞藏官是祸胎', go: [0, 'du'] },
    ju:   { at: '084-005', q: '煞官俱露将何拟', go: [0, 'uu'] },
    zhi:  { at: '084-005', q: '露煞露官煞有制', go: [1, 'zhi'] },
    cai:  { at: '084-005', q: '或有财生之，方福', go: [1, 'you'] },
    hguan: { at: '084-009', q: '贪合忘官荣不足', go: [2, 'bing'] },
    hsha: { at: '084-009', q: '贪合忘煞为己福', go: [2, 'yi'] },
    bing: { at: '084-014', q: '甲以辛为官，有丙合之', go: [2, 'bing'] },
    yi:   { at: '084-014', q: '甲以庚为煞，有乙合之', go: [2, 'yi'] },
    guan: { at: '084-016', q: '用之为官不可伤', go: [3, 'guan'] },
    jie:  { at: '084-016', q: '用之为财不可劫', go: [3, 'cai'] },
    yin:  { at: '084-017', q: '用之印绶不可坏', go: [3, 'yin'] },
    shi:  { at: '084-017', q: '用之食神不可破', go: [3, 'shi'] },
    lu:   { at: '084-018', q: '用之为禄不可冲', go: [3, 'lu'] },
    sha:  { at: '084-018', q: '若有七煞须有制', go: [3, 'sha'] }
  };
  var T = [
    { t: '露与藏', w: '刀悬在上，灯埋在下。上下拖，让它们换位。', qi: 'du', r: {
      du: { c: -1, b: '煞露官藏，是祸胎', p: '天干是人人看得见的地方。凶的摆在明处，好的埋着使不上力。', j: ['huo'] },
      ud: { c: 1, b: '官露煞藏，为福', p: '灯挂高处，照见这个人；刀收在窖里，伤不着。', j: ['fu'] },
      uu: { c: 0, b: '都露，叫混杂', p: '灯下悬着刀，好处也使不安稳。要另找东西来救，见下一题。', j: ['ju'] },
      dd: { c: 0, b: '都藏，不显', p: '刀没有出来，灯也照不到人。书里没写这一格。', tong: 1, j: ['fu'] } } },
    { t: '都露怎么救', w: '灯刀都在外头。拖刀鞘或油壶上去救一救。', qi: '', wu: [['zhi', '制煞'], ['you', '财']], r: {
      '': { c: -1, b: '混杂', p: '小人挟制着君子。灯是亮的，人却不敢动。', j: ['ju'] },
      zhi: { c: 1, b: '煞有制', p: '刀入了鞘，挂在外面也不伤人，灯照旧亮着。', j: ['zhi'] },
      you: { c: 1, b: '财来生官', p: '添了油，灯火大起来，压得住刀的寒光。', j: ['cai'] } } },
    { t: '被合走', w: '甲日，灯是辛，刀是庚。拖丙或乙上去合它。', qi: '', wu: [['bing', '丙'], ['yi', '乙']], r: {
      '': { c: 0, b: '官煞都在', p: '合就是牵走。牵走好的是损失，牵走坏的是福气。', j: ['bing', 'yi'] },
      bing: { c: -1, b: '官被合走', p: '丙合辛，灯让人提走了。剩下一把刀，富贵不足。', j: ['hguan', 'bing'] },
      yi: { c: 1, b: '煞被合走', p: '乙合庚，刀让人牵住，顾不上伤人。', j: ['hsha', 'yi'] } } },
    { t: '用什么护什么', w: '点下面一股风，看它专吹灭哪一盏灯。', qi: '', r: {
      '': { c: 0, b: '灯都亮着，刀还露着', p: '每盏灯只怕一股风。用的是哪盏，只须防那一股。', j: [] },
      guan: { c: -1, b: '伤官吹灭官', p: '伤官克官。靠官的命，最怕再走伤官。', j: ['guan'] },
      cai: { c: -1, b: '劫财夺走财', p: '劫财是同辈，专来分钱。', j: ['jie'] },
      yin: { c: -1, b: '财坏了印', p: '财克印。财是好东西，碰上靠印的命就成了害。', j: ['yin'] },
      shi: { c: -1, b: '枭神破了食', p: '枭就是偏印，专克食神。', j: ['shi'] },
      lu: { c: -1, b: '冲散了禄', p: '禄在地支上，不怕克，只怕对面的字来冲。', j: ['lu'] },
      sha: { c: 1, b: '煞有了制', p: '只有煞反过来：别的要护，它要管。', j: ['sha'] } } }
  ];
  var DENGS = [['guan', '官'], ['cai', '财'], ['yin', '印'], ['shi', '食'], ['lu', '禄'], ['sha', '煞']];
  var FENG = [['yin', '财星'], ['guan', '伤官'], ['lu', '逢冲'], ['cai', '劫财'], ['shi', '枭神'], ['sha', '制煞']];

  function P(c, d) { return '<path class="' + c + '" d="' + d + '"/>'; }
  /* 灯与刀：都以挂点为原点往下画 */
  function deng(z) { return '<circle class="yun" cy="38" r="62"/>' + P('xian', 'M0 0V16') + P('gai', 'M-11 16H11') + P('zhao', 'M-11 17C-27 24 -27 52 -11 59H11C27 52 27 24 11 17Z') + P('gai', 'M-11 59H11M0 59V70') + '<text y="38">' + z + '</text>'; }
  function dao(z) { return P('xian', 'M0 0V3') + P('bing', 'M0 3A5 5 0 1 1 -.01 3ZM-4 13H4V30H-4ZM-4 19L4 16M-4 25L4 22') + P('hu', 'M-15 31H15') + P('ren', 'M-10 33H10C11 55 15 72 21 84C4 84 -8 72 -10 52Z') + P('qiao', 'M-14 35H14C15 56 20 74 28 89C4 90 -12 76 -14 54Z') + '<text y="57">' + z + '</text>'; }
  var REN = '<g class="ren" transform="translate(180 148)"><circle cy="-45" r="8"/>' + P('', 'M0 -37V-16M0 -16L-9 0M0 -16L9 0M0 -32L-13 -20M0 -32L13 -20') + '</g>';
  var TOOL = {
    zhi: P('qiao', 'M-11 -24H11V10L0 26L-11 10Z'),
    you: P('hu-y', 'M-12 24C-18 8 -10 0 -7 -8H7C10 0 18 8 12 24ZM-5 -8V-18H5V-8M10 4C18 0 20 -8 22 -14'),
    bing: '<circle class="q wx-火" r="19"/>', yi: '<circle class="q wx-木" r="19"/>'
  };

  function init(el, api) {
    var s = [0, 'du'], built = -1, moved = false, svg;
    el.innerHTML = '<div class="t-tabs"></div><p class="gt-wen"></p><div class="gt-stage"></div><div class="gt-jie" aria-live="polite"></div>';
    var $ = function (q) { return el.querySelector(q); }, $$ = function (q) { return [].slice.call(el.querySelectorAll(q)); };
    function build() {
      var t = s[0], h;
      built = t;
      $('.t-tabs').innerHTML = api.tabs(T.map(function (x) { return x.t; }), t, 'data-t');
      $('.gt-wen').textContent = T[t].w;
      if (t === 3) h = P('liang-m', 'M10 26H350') + DENGS.map(function (d, i) {
          return '<g class="wu ' + (d[0] === 'sha' ? 'dao' : 'deng') + ' up" data-d="' + d[0] + '" style="--x:' + (35 + i * 58) + 'px;--y:26px"><g class="shen">' + (d[0] === 'sha' ? dao('煞') : deng(d[1])) + '</g></g>';
        }).join('') + '<path class="feng"/>' + FENG.map(function (f, i) {
          return '<g class="fk" data-f="' + f[0] + '" role="button" tabindex="0" aria-label="' + f[1] + '" transform="translate(' + (35 + i * 58) + ' 226)"><rect class="hit" x="-29" y="-30" width="58" height="60"/><text>' + f[1] + '</text></g>';
        }).join('');
      else h = '<rect class="jiao" x="0" y="149" width="360" height="121"/>' + P('di', 'M0 149H360') + P('liang-m', 'M62 148V18M298 148V18M44 18H316') + REN +
        (t === 0 ? '<text class="ceng" x="24" y="84">天干</text><text class="ceng" x="24" y="210">地支</text>' : '') +
        ['deng', 'dao'].map(function (k, i) {
          return '<g class="wu ' + k + '" data-k="' + i + '"' + (t ? '' : ' role="button" tabindex="0" aria-label="' + ['官', '煞'][i] + '，上下换位"') + ' style="--x:' + [112, 248][i] + 'px"><g class="shen"><rect class="hit" x="-38" y="-6" width="76" height="106"/>' + (i ? dao('煞') : deng('官')) + '</g></g>';
        }).join('') +
        (T[t].wu || []).map(function (w, i) {
          return '<g class="tool" data-w="' + w[0] + '" role="button" tabindex="0" aria-label="' + w[1] + '" transform="translate(' + [112, 248][i] + ' 200)"><g class="tuo"><g class="dou"><rect class="hit" x="-36" y="-34" width="72" height="90"/>' + TOOL[w[0]] +
            (t === 2 ? '<text class="zi wx-' + (i ? '木' : '火') + '">' + w[1] + '</text>' : '<text class="ming" y="44">' + w[1] + '</text>') + '</g></g></g>';
        }).join('');
      $('.gt-stage').innerHTML = '<svg class="t' + t + '" viewBox="0 0 360 270" role="group" aria-label="灯与刀">' + h + '</svg>';
      svg = $('svg');
      if (!moved) svg.classList.add('hint');
      if (t === 0) $$('.wu').forEach(shang);
      else if (t < 3) $$('.tool').forEach(yong);
      else $$('.fk').forEach(function (g) { act(g, function () { set(s[1] === g.dataset.f ? '' : g.dataset.f); }, true); });
    }
    function touch() { moved = true; svg.classList.remove('hint'); }
    function set(v) { touch(); if (s[1] !== v) { s[1] = v; draw(); } }
    function act(g, f, tap) {
      if (tap) g.addEventListener('click', f);
      g.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); f(); } });
    }
    function ud(i, v) { var a = s[1].split(''); a[i] = v || (a[i] === 'u' ? 'd' : 'u'); set(a.join('')); }
    function shang(g) {
      var i = +g.getAttribute('data-k'), p0, y0, far;
      api.drag(g, {
        start: function (p) { touch(); p0 = p.y; y0 = s[1][i] === 'u' ? 18 : 160; far = 0; g.classList.add('na'); },
        move: function (p) { far = Math.max(far, Math.abs(p.y - p0)); var y = Math.max(18, Math.min(160, y0 + p.y - p0)); g.style.setProperty('--y', y.toFixed(1) + 'px'); ud(i, y < 89 ? 'u' : 'd'); },
        end: function (p, e) { g.classList.remove('na'); if (far < 6 && e.type !== 'pointercancel') ud(i); seat(); }
      });
      act(g, function () { ud(i); });
    }
    function yong(g) {
      var k = g.getAttribute('data-w'), tuo = g.querySelector('.tuo'), p0, far;
      api.drag(g, {
        start: function (p) { touch(); p0 = p; far = 0; g.classList.add('na'); },
        move: function (p) { var x = p.x - p0.x, y = p.y - p0.y; far = Math.max(far, Math.abs(x) + Math.abs(y)); tuo.setAttribute('transform', 'translate(' + x.toFixed(1) + ' ' + y.toFixed(1) + ')'); },
        end: function (p, e) { g.classList.remove('na'); tuo.removeAttribute('transform'); if (e.type === 'pointercancel') return; if (far < 7) set(s[1] === k ? '' : k); else if (p.y < 150) set(k); }
      });
      act(g, function () { set(s[1] === k ? '' : k); });
    }
    function seat() { if (s[0] < 3) $$('.wu').forEach(function (g, i) { if (!g.classList.contains('na')) g.style.setProperty('--y', (s[0] || s[1][i] === 'u' ? 18 : 160) + 'px'); }); }
    function draw() {
      if (built !== s[0]) { build(); svg.getBoundingClientRect(); }
      var t = s[0], v = s[1], R = T[t].r[v];
      if (t < 3) $$('.wu').forEach(function (g, i) { g.classList.toggle('up', !!t || v[i] === 'u'); });
      svg.setAttribute('class', 't' + t + ' v-' + v + (svg.classList.contains('hint') ? ' hint' : ''));
      svg.classList.toggle('xian-ren', t === 0 ? v[1] === 'u' : t === 1 ? !v : v !== 'yi');
      $$('.tool').forEach(function (g) { g.classList.toggle('on', g.dataset.w === v); g.setAttribute('aria-pressed', g.dataset.w === v); });
      $$('.fk').forEach(function (g) { g.classList.toggle('on', g.dataset.f === v); g.setAttribute('aria-pressed', g.dataset.f === v); });
      $$('[data-d]').forEach(function (g) { g.classList.toggle('mie', g.dataset.d === v && v !== 'sha'); g.classList.toggle('zhi', v === 'sha' && g.dataset.d === 'sha'); });
      if (t === 3) {
        var a = FENG.findIndex(function (f) { return f[0] === v; }), b = DENGS.findIndex(function (d) { return d[0] === v; }), f = $('.feng');
        f.setAttribute('d', v ? 'M' + (35 + a * 58) + ' 204C' + (35 + a * 58) + ' 160 ' + (35 + b * 58) + ' 176 ' + (35 + b * 58) + ' 134' : 'M0 0');
        f.setAttribute('class', 'feng' + (v === 'sha' ? ' hao' : ''));
      }
      seat();
      $('.gt-jie').innerHTML = '<b class="' + (R.c > 0 ? 'good' : R.c < 0 ? 'bad' : '') + '">' + R.b + '</b><p>' + R.p + (R.tong ? '<span class="gt-tong">通用</span>' : '') + '</p>';
      api.light(R.j);
    }
    el.addEventListener('click', function (ev) {
      var t = ev.target.closest('[data-t]');
      if (t) { var i = +t.dataset.t; s = [i, T[i].qi]; draw(); $('[data-t="' + i + '"]').focus({ preventScroll: true }); }
    });
    draw();
    return { go: function (v) { moved = true; s = v.slice(); draw(); svg.classList.remove('hint'); } };
  }
  function test(ok) {
    var ba = null, G = window.GJT, used = {};
    T.forEach(function (t, i) { ok(t.r[t.qi], i + ' 起局'); Object.keys(t.r).forEach(function (k) { t.r[k].j.forEach(function (x) { ok(ju[x], i + k + ' 无句 ' + x); used[x] = 1; }); }); });
    Object.keys(ju).forEach(function (k) { var R = T[ju[k].go[0]].r[ju[k].go[1]]; ok(used[k] && R && R.j.indexOf(k) >= 0, k + ' 去处不点亮本句'); });
    ok(G.KE[G.GWX['辛']] === '木' && G.KE[G.GWX['庚']] === '木' && Math.abs(G.GAN.indexOf('丙') - G.GAN.indexOf('辛')) === 5 && Math.abs(G.GAN.indexOf('乙') - G.GAN.indexOf('庚')) === 5, '官煞与合');
    ok(FENG.length === DENGS.length && FENG.every(function (f) { return T[3].r[f[0]]; }), '六股风');
  }
  window.GJT.def('084', { zhi: '好的官要露在明处，凶的煞要收在暗处。', ju: ju, init: init, test: test });
})();
