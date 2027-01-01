/* 096 五行主人形貌疾病 · 一个人，换一行就换一副身架；被克，样子变，病处亮出来。
   s = [0, 第几行] 或 [1, 五行, ''|ke|jiu]。断死命诀不做。 */
(function () {
  'use strict';
  var G = window.GJT, WU = '木火土金水';
  var ju = {
    x木: { at: '096-001', q: '木日主，为人昂藏而瘦，挺直，面长，头隆额耸', go: [0, 0] },
    x火: { at: '096-001', q: '火日主，为人上尖下阔，上锐下丰，燥急，举止而不定', go: [0, 1] },
    x土: { at: '096-001', q: '土日主，为人肥大，敦厚而重实，背隆而腰厚', go: [0, 2] },
    x金: { at: '096-001', q: '金日主，为人形貌清小而直，方平而正', go: [0, 3] },
    x水: { at: '096-001', q: '形起而浮，润而厚，尝俯而下，眉粗眼大', go: [0, 4] },
    p木: { at: '096-004', q: '甲乙日干弱，怕行庚辛申酉岁运', go: [1, '木', ''] }, p火: { at: '096-004', q: '丙丁日干弱，怕行壬癸亥子岁运', go: [1, '火', ''] },
    p土: { at: '096-004', q: '戊己日干弱，怕行甲乙寅卯岁运', go: [1, '土', ''] }, p金: { at: '096-004', q: '庚辛日干弱，怕行丙丁巳午岁运', go: [1, '金', ''] },
    p水: { at: '096-004', q: '壬癸日干弱，怕行戊己辰戌丑未岁运', go: [1, '水', ''] },
    z木: { at: '096-001', q: '有制则不兴旺，反矮小', go: [1, '木', 'ke'] }, z火: { at: '096-001', q: '若有制，则主为人面黄，赤色', go: [1, '火', 'ke'] },
    z土: { at: '096-001', q: '若遇木克之，定主瘦弱矮小，而面色微黄', go: [1, '土', 'ke'] }, z金: { at: '096-001', q: '逢火克之，太过，则破其相矣', go: [1, '金', 'ke'] },
    z水: { at: '096-001', q: '若遇制，则面有紫黑色', go: [1, '水', 'ke'] },
    b木: { at: '096-003', q: '甲乙主肝胆之病、风疾、骨疼', go: [1, '木', 'ke'] }, b火: { at: '096-003', q: '丙丁心与小肠病，潮热焦渴', go: [1, '火', 'ke'] },
    b土: { at: '096-003', q: '戊己脾胃之疾，面黄、黄肿、肚肿', go: [1, '土', 'ke'] }, b金: { at: '096-003', q: '庚辛主肺与大肠病，咳嗽气喘', go: [1, '金', 'ke'] },
    b水: { at: '096-003', q: '壬癸肾与膀胱疝气', go: [1, '水', 'ke'] },
    j木: { at: '096-007', q: '丙丁若来相救助', go: [1, '木', 'jiu'] }, j火: { at: '096-009', q: '土木若来救和解', go: [1, '火', 'jiu'] },
    j土: { at: '096-011', q: '干头若有庚辛助，却似春风发旧枝', go: [1, '土', 'jiu'] }, j金: { at: '096-017', q: '若是干头逢戊己', go: [1, '金', 'jiu'] },
    f金: { at: '096-001', q: '遇土则肥大丰隆', go: [1, '金', 'jiu'] }
  };
  /* 身架：身高 肩 腰 摆 头宽 头高 顶 颌 俯 眼 眉 */
  var XING = {
    木: [138, 21, 14, 18, 13, 45, 14, 10, 0, 1.9, 1.8], 火: [106, 12, 24, 42, 16, 42, 3, 20, 0, 2, 2.2], 土: [98, 35, 45, 38, 20, 38, 19, 22, 0, 2, 2.4],
    金: [98, 20, 15, 17, 14, 31, 19, 18, 0, 1.8, 1.8], 水: [92, 27, 34, 29, 19, 37, 17, 18, 11, 3.6, 4.6]
  };
  var HOU = {
    木ke: [84, 19, 16, 18, 13, 31, 12, 12, 5, 1.8, 1.8], 火ke: [100, 12, 20, 32, 15, 39, 4, 17, 4, 2, 2.2], 土ke: [82, 19, 15, 17, 14, 31, 13, 13, 5, 2, 2.2],
    金ke: [96, 19, 14, 16, 14, 31, 18, 17, 3, 1.8, 1.8], 水ke: [88, 26, 32, 28, 19, 36, 17, 18, 15, 3.4, 4.6], 金jiu: [104, 31, 37, 33, 18, 36, 20, 21, 0, 1.9, 2]
  };
  var MIAN = { 木: '#3F4358', 火: '#8C5A24', 土: '#85743A', 金: '#4A4160', 水: '#2C1638' };
  /* 病处：身高上的几成、左右、圈大小 */
  var BING = {
    木: { n: ['肝胆', '筋骨'], d: [[-.62, -9, 13], [-.1, -11, 9], [-.1, 11, 9]] }, 火: { n: ['心', '小肠'], d: [[-.76, 5, 12], [-.36, 0, 13]] },
    土: { n: ['脾胃', '面黄肚肿'], d: [[-.5, 0, 18]] }, 金: { n: ['肺', '大肠'], d: [[-.76, -8, 11], [-.76, 8, 11], [-.34, 0, 12]] }, 水: { n: ['肾', '膀胱'], d: [[-.42, -11, 10], [-.42, 11, 10], [-.22, 0, 11]] }
  };
  var YI = {
    木: ['瘦长挺直', '像一棵树：个子高，脸长，额头高起。'], 火: ['上尖下宽', '像一团火：头顶尖，下身阔，人坐不住，胡须也少。'], 土: ['厚实敦重', '像一座土丘：肩背隆起，腰身厚，人也讲信用。'],
    金: ['清小方正', '像一块打好的金：个子不大，骨架端正，偏瘦。'], 水: ['圆润微俯', '像水往低处流：身子圆厚，常低着头，眉粗眼大。']
  };
  var KE = {
    木: ['长不高了', '金来砍木，高个子缩成矮小。病在肝胆，也在筋骨。'], 火: ['脸色黄赤', '水来浇火，脸上变色。病在心和小肠，多见潮热口渴。'], 土: ['厚的变瘦了', '木来克土，胖大的反而瘦小，脸色发黄。病在脾胃。'],
    金: ['破了相', '火来炼金，火太过，端正的脸就留了伤。病在肺和大肠，多咳喘。'], 水: ['脸色紫黑', '土来堵水，脸色发暗。病在肾和膀胱。']
  };
  var JIU = {
    木: ['火', '火先去管住金，木就缓过来了。'], 火: ['土', '土把水挡住，火又亮起来。'], 土: ['金', '金把木砍住，土像春风吹过的老枝，又发了芽。'],
    金: ['土', '火去生土，土再生金。克它的力转了个弯，变成来养它，人还更丰厚。'], 水: ['木', '木把土管住，水又流得动。<span class="gt-tong">书里没写水怎么救，这格通用</span>']
  };
  var T = ['长什么样', '被克以后'];
  function keMu(w) { return WU.split('').filter(function (k) { return G.KE[k] === w; })[0]; }
  function P(d, c, x) { return '<path class="' + c + '" d="' + d + '"' + (x || '') + '/>'; }
  function n(v) { return v.toFixed(1); }
  /* 画人：脚在 0,0 */
  function ren(a, mian, shang) {
    var H = a[0], s = a[1], w = a[2], m = a[3], hw = a[4], hh = a[5], tw = a[6], jw = a[7], y = -H, c = H * .5;
    var shen = 'M0 ' + n(y) + 'C' + n(-s * .6) + ' ' + n(y) + ' ' + n(-s) + ' ' + n(y + 4) + ' ' + n(-s) + ' ' + n(y + 16) + 'C' + n(-s) + ' ' + n(y + H * .28) + ' ' + n(-w) + ' ' + n(-c - H * .12) + ' ' + n(-w) + ' ' + n(-c) + 'C' + n(-w) + ' ' + n(-H * .3) + ' ' + n(-m) + ' ' + n(-H * .2) + ' ' + n(-m) + ' -6H' + n(m) + 'C' + n(m) + ' ' + n(-H * .2) + ' ' + n(w) + ' ' + n(-H * .3) + ' ' + n(w) + ' ' + n(-c) + 'C' + n(w) + ' ' + n(-c - H * .12) + ' ' + n(s) + ' ' + n(y + H * .28) + ' ' + n(s) + ' ' + n(y + 16) + 'C' + n(s) + ' ' + n(y + 4) + ' ' + n(s * .6) + ' ' + n(y) + ' 0 ' + n(y) + 'Z';
    var bi = [-1, 1].map(function (k) { var x = Math.max(s, w * .92) + 7; return 'M' + n(k * (s - 2)) + ' ' + n(y + 13) + 'C' + n(k * (x + 3)) + ' ' + n(y + H * .25) + ' ' + n(k * (x + 3)) + ' ' + n(-c - 4) + ' ' + n(k * x) + ' ' + n(-H * .36); }).join('');
    var tou = 'M0 0C' + n(-jw) + ' 0 ' + n(-hw * 1.1) + ' ' + n(-hh * .22) + ' ' + n(-hw) + ' ' + n(-hh * .52) + 'C' + n(-hw * .95) + ' ' + n(-hh * .8) + ' ' + n(-tw) + ' ' + n(-hh) + ' 0 ' + n(-hh) + 'C' + n(tw) + ' ' + n(-hh) + ' ' + n(hw * .95) + ' ' + n(-hh * .8) + ' ' + n(hw) + ' ' + n(-hh * .52) + 'C' + n(hw * 1.1) + ' ' + n(-hh * .22) + ' ' + n(jw) + ' 0 0 0Z';
    var ey = -hh * .5, ex = hw * .42;
    return P('M' + n(-m * .5) + ' -7V0H' + n(-m * .5 - 8) + 'M' + n(m * .5) + ' -7V0H' + n(m * .5 + 8), 'xian3') + P(bi, 'bi') + P(shen, 'yi') + P('M0 ' + n(y) + 'L' + n(-s * .32) + ' ' + n(y + 14) + 'M0 ' + n(y) + 'L' + n(s * .32) + ' ' + n(y + 14) + 'L0 ' + n(y + 20) + 'M' + n(-w * .98) + ' ' + n(-c + 3) + 'Q0 ' + n(-c + 11) + ' ' + n(w * .98) + ' ' + n(-c + 3), 'xian1') +
      '<g transform="translate(0 ' + n(y + 1) + ') rotate(' + n(a[8]) + ')">' + '<path class="tou" d="' + tou + '" style="fill:' + mian + '"/>' + P('M' + n(-hw * .9) + ' ' + n(-hh * .72) + 'Q0 ' + n(-hh * .86) + ' ' + n(hw * .9) + ' ' + n(-hh * .72), 'xian1') + '<circle class="ji" cy="' + n(-hh - 4) + '" r="5"/>' +
      '<circle class="yan" cx="' + n(-ex) + '" cy="' + n(ey) + '" r="' + n(a[9]) + '"/><circle class="yan" cx="' + n(ex) + '" cy="' + n(ey) + '" r="' + n(a[9]) + '"/>' +
      '<path class="mei" style="stroke-width:' + n(a[10]) + '" d="M' + n(-ex - 5) + ' ' + n(ey - 7) + 'h10M' + n(ex - 5) + ' ' + n(ey - 7) + 'h10"/>' + P(shang ? 'M-4 ' + n(-hh * .17) + 'q4 -3 8 0' : 'M-4 ' + n(-hh * .2) + 'q4 3 8 0', 'xian1') +
      (shang === '金' ? P('M' + n(ex - 2) + ' ' + n(ey - 12) + 'l7 20M' + n(ex - 4) + ' ' + n(ey - 1) + 'l11 -4M' + n(ex) + ' ' + n(ey + 5) + 'l9 -4', 'ba') : '') + '</g>';
  }

  function init(el, api) {
    var s = [0, 0], built = '', moved = false, cur = XING['木'].slice(), raf = 0, jing;
    var calm = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
    el.innerHTML = '<div class="t-tabs"></div><p class="gt-wen"></p><div class="gt-stage"></div><div class="gt-jie" aria-live="polite"></div>';
    var $ = function (q) { return el.querySelector(q); }, $$ = function (q) { return [].slice.call(el.querySelectorAll(q)); };
    function enter(g, f) { g.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); f(); } }); }
    function touch() { moved = true; $('svg').classList.remove('hint'); }
    var mian = '#4A4160', shang = '';
    function hua() { jing.innerHTML = ren(cur, mian, shang); bing(); }
    function bing() {
      var b = $('.bing'); if (!b) return;
      b.innerHTML = shang ? BING[s[1]].d.map(function (q) { return '<g transform="translate(' + q[1] + ' ' + n(q[0] * cur[0]) + ')"><circle class="b2" r="' + q[2] + '"/><circle class="b1" r="' + q[2] * .5 + '"/></g>'; }).join('') : '';
    }
    function to(t, now) {
      cancelAnimationFrame(raf);
      if (now || calm) { cur = t.slice(); return hua(); }
      var a = cur.slice(), t0 = performance.now();
      (function f(x) { var k = Math.min(1, Math.max(0, (x - t0) / 360)), e = k * (2 - k); cur = a.map(function (v, i) { return v + (t[i] - v) * e; }); hua(); if (k < 1) raf = requestAnimationFrame(f); })(t0);
    }
    function build() {
      built = s[0] + (s[0] ? s[1] : '');
      $('.t-tabs').innerHTML = api.tabs(T, s[0], 'data-t');
      var o = '<svg viewBox="0 0 360 290" role="group" aria-label="五行人形">' + G.DEFS + '<path class="di" d="M0 214H360V278Q360 290 348 290H12Q0 290 0 278Z"/><path class="xian" d="M0 214H360"/>';
      if (!s[0]) o += '<g class="ren" transform="translate(180 213)"></g><g class="gui"><rect class="hit" x="10" y="222" width="340" height="60"/><path class="cao" d="M52 252H308"/>' + WU.split('').map(function (w, i) { return '<g class="wz wx-' + w + '" data-i="' + i + '" role="button" tabindex="0" aria-label="' + w + '" transform="translate(' + (52 + i * 64) + ' 252)"><circle class="dd" r="15"/><text>' + w + '</text></g>'; }).join('') + '<g class="huan"><g class="dou"><circle r="22"/></g></g></g>';
      else {
        var w = s[1], k = keMu(w), j = JIU[w][0];
        o += WU.split('').map(function (x, i) { return '<g class="xuan wx-' + x + (x === w ? ' on' : '') + '" data-w="' + x + '" role="button" tabindex="0" aria-label="换成' + x + '" transform="translate(26 ' + (30 + i * 41) + ')"><rect class="hit" x="-24" y="-20" width="48" height="41"/><text>' + x + '</text><path d="M-9 14H9"/></g>'; }).join('') +
          '<g class="ren wx-' + w + '" transform="translate(186 213)"></g><g class="bing" transform="translate(186 213)"></g><g class="jian"></g>' +
          [['ke', k, '来克'], ['jiu', j, '来救']].map(function (z, i) { return '<g class="zk wx-' + z[1] + '" data-z="' + z[0] + '" role="button" tabindex="0" aria-label="' + z[1] + z[2] + '" transform="translate(' + (106 + i * 148) + ' 252)"><g class="tuo"><g class="dou"><rect class="hit" x="-30" y="-26" width="96" height="52"/><circle r="18"/><text>' + z[1] + '</text></g></g><text class="ming" x="42">' + z[2] + '</text></g>'; }).join('');
      }
      $('.gt-stage').innerHTML = o + '</svg>'; jing = $('.ren');
      if (!moved) $('svg').classList.add('hint');
      if (!s[0]) {
        var g = $('.gui');
        var x0 = function (q) { return Math.max(0, Math.min(4, (q.x - 52) / 64)); };
        var mv = function (q) { var x = x0(q), a = Math.floor(x), f = x - a, A = XING[WU[a]], B = XING[WU[Math.min(4, a + 1)]]; cancelAnimationFrame(raf); cur = A.map(function (v, i) { return v + (B[i] - v) * f; }); hua(); $('.huan').style.transform = 'translate(' + n(52 + x * 64) + 'px,252px)'; if (Math.round(x) !== s[1]) { s[1] = Math.round(x); wen(); } };
        var far, p0;
        api.drag(g, { start: function (q) { touch(); p0 = q; far = 0; }, move: function (q) { far = Math.max(far, Math.abs(q.x - p0.x)); if (far > 5) { g.classList.add('na'); mv(q); } }, end: function (q) { g.classList.remove('na'); s[1] = Math.round(x0(far > 5 ? q : p0)); draw(); } });
        $$('.wz').forEach(function (e) { enter(e, function () { touch(); s[1] = +e.getAttribute('data-i'); draw(); }); });
      } else {
        $$('.xuan').forEach(function (e) { var f = function () { touch(); s = [1, e.getAttribute('data-w'), '']; draw(); }; e.addEventListener('click', f); enter(e, f); });
        $$('.zk').forEach(function (e) {
          var z = e.getAttribute('data-z'), tuo = e.querySelector('.tuo'), p0, far, set = function (v) { touch(); s[2] = v; draw(); };
          api.drag(e, {
            start: function (q) { p0 = q; far = 0; touch(); e.classList.add('na'); e.parentNode.appendChild(e); },
            move: function (q) { var x = q.x - p0.x, y = q.y - p0.y; far = Math.max(far, Math.abs(x) + Math.abs(y)); tuo.setAttribute('transform', 'translate(' + n(x) + ' ' + n(y) + ')'); },
            end: function (q, ev) { e.classList.remove('na'); tuo.removeAttribute('transform'); if (ev.type === 'pointercancel') return; if (far < 7) set(s[2] === z ? '' : z); else if (q.y < 212) set(z); }
          });
          enter(e, function () { set(s[2] === z ? '' : z); });
        });
      }
    }
    function wen() {
      var w = s[0] ? s[1] : WU[s[1]], r, k, c = '';
      if (!s[0]) { r = YI[w]; k = ['x' + w]; $('.ren').setAttribute('class', 'ren wx-' + w); $$('.wz').forEach(function (e, i) { e.classList.toggle('on', i === s[1]); }); }
      else if (!s[2]) { r = ['还好好的', '日干弱的时候，最怕走到' + keMu(w) + '旺的运和年。']; k = ['p' + w]; }
      else if (s[2] === 'ke') { r = KE[w]; c = 'bad'; k = ['z' + w, 'b' + w]; }
      else { r = ['缓过来了', JIU[w][1]]; c = 'good'; k = w === '金' ? ['j金', 'f金'] : [ju['j' + w] ? 'j' + w : 'p' + w]; }
      $('.gt-wen').textContent = s[0] ? '这是' + w + '日主的人。把「' + keMu(w) + '」拖到身上，看哪里变样；再拖「' + JIU[w][0] + '」来救。' : '拖着环从木走到水，看同一个人的身架怎么变。';
      $('.gt-jie').innerHTML = '<b class="' + c + '">' + r[0] + '</b><p>' + r[1] + '</p>';
      api.light(k);
    }
    function draw() {
      if (built !== s[0] + (s[0] ? s[1] : '')) build();
      wen();
      if (!s[0]) { mian = '#4A4160'; shang = ''; $('.huan').style.transform = 'translate(' + (52 + s[1] * 64) + 'px,252px)'; return to(XING[WU[s[1]]]); }
      var w = s[1], z = s[2], k = keMu(w), j = JIU[w][0], o = '';
      mian = z === 'ke' ? MIAN[w] : '#4A4160'; shang = z === 'ke' ? w : '';
      $$('.zk').forEach(function (e) { var on = e.getAttribute('data-z') === z || (z === 'jiu'); e.classList.toggle('on', on); e.setAttribute('aria-pressed', on); });
      function q(x, y, c, d) { return '<g class="lai wx-' + c + (d ? ' dan' : '') + '" transform="translate(' + x + ' ' + y + ')"><circle r="17"/><text>' + c + '</text></g>'; }
      if (z === 'ke') o = G.link({ x: 82, y: 124, r: 17 }, { x: 152, y: 124, r: 2 }, { kind: 'ke' }) + q(82, 124, k) + BING[w].n.map(function (t, i) { return '<text class="bn" x="262" y="' + (118 + i * 26) + '">' + t + '</text>'; }).join('');
      if (z === 'jiu') o = w === '金' ? G.link({ x: 82, y: 160, r: 17 }, { x: 82, y: 84, r: 17 }, { kind: 'sheng' }) + G.link({ x: 82, y: 84, r: 17 }, { x: 146, y: 112, r: 2 }, { kind: 'sheng' }) + q(82, 160, k) + q(82, 84, j)
        : G.link({ x: 82, y: 70, r: 17 }, { x: 82, y: 142, r: 17 }, { kind: 'ke' }) + G.link({ x: 82, y: 142, r: 17 }, { x: 150, y: 142, r: 2 }, { kind: 'ke', off: 1 }) + q(82, 142, k, 1) + q(82, 70, j);
      $('.jian').innerHTML = o;
      to(HOU[w + z] || XING[w]);
    }
    el.addEventListener('click', function (ev) { var t = ev.target.closest('[data-t]'); if (t) { var i = +t.dataset.t; s = i ? [1, '木', ''] : [0, 0]; draw(); $('[data-t="' + i + '"]').focus({ preventScroll: true }); } });
    draw();
    return { go: function (v) { moved = true; s = v.slice(); draw(); touch(); } };
  }
  function test(ok) {
    WU.split('').forEach(function (w) {
      var j = JIU[w][0]; ok(G.KE[keMu(w)] === w, w); ok(G.KE[j] === keMu(w) || (G.SHENG[keMu(w)] === j && G.SHENG[j] === w), '救 ' + w);
      ok(HOU[w + 'ke'] && YI[w] && KE[w] && BING[w] && MIAN[w], w + ' 缺'); ok(!/NaN|undefined/.test(ren(XING[w], '#000') + ren(HOU[w + 'ke'], '#000', w)), '图 ' + w);
      var ZI = { 木: '庚辛', 火: '壬癸', 土: '甲乙', 金: '丙丁', 水: '戊己' }; ok(ju['p' + w].q.indexOf('怕行' + ZI[w]) > 0 && G.GWX[ZI[w][0]] === keMu(w), '怕 ' + w);
    });
    ok(ju.j金.q && G.GWX['戊'] === JIU.金[0], '救金');
  }
  G.def('096', { zhi: '五行各有长相；被克了，样子会变，病也跟着来。', ju: ju, init: init, test: test });
})();
