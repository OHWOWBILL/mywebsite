/* 082 五行自生旺墓败病死绝定局 · 一个人的一生
   s = [题, 值]：0 值 = 十二步之一；1 值 = 地支（五行五个人站在同一支上）；2 值 = '' | jiu | si；3 值 = '' | chong */
(function () {
  'use strict';
  var G = window.GJT, ZHI = G.ZHI;
  var BU = ['长生', '沐浴', '冠带', '临官', '帝旺', '衰', '病', '死', '墓', '绝', '胎', '养'];
  /* 表：纳音五行逐支（082-007 至 011）。书里只列八步，冠带衰胎养没列 */
  var WU = ['金', '水', '木', '火', '土'], QI = { 金: 5, 水: 8, 木: 11, 火: 2, 土: 8 };
  var LIE = { 长生: '生', 帝旺: '旺', 临官: '临官', 墓: '墓', 沐浴: '败', 病: '病', 死: '死', 绝: '绝' };
  var BIAO = {
    金: '自生辛巳，自旺癸酉，自临官壬申，自墓乙丑，自败甲午，自病辛亥，自死甲子，自绝壬寅',
    水: '自生甲申，自旺丙子，自临官癸亥，自墓壬辰，自败乙酉，自病甲寅，自死乙卯，自绝癸巳',
    木: '自生己亥，自旺辛卯，自临官庚寅，自墓癸未，自败壬子，自病己巳，自死壬午，自绝庚申',
    火: '自生丙寅，自旺戊午，自临官乙巳，自墓甲戌，自败丁卯，自病丙申，自死丁酉，自绝乙亥',
    土: '自生戊申，自旺庚子，自临官丁亥，自墓丙辰，自败己酉，自病戊寅，自死己卯，自绝丁巳'
  };
  function bu(w, z) { return (z - QI[w] + 12) % 12; }
  var ZHU = {};   // 五行+支 → 干支
  WU.forEach(function (w) { BIAO[w].split('，').forEach(function (x) { ZHU[w + x.slice(-1)] = x; }); });

  var ju = {
    b0: { at: '082-017', q: '长生若也得相逢，生下须招祖业隆', go: [0, 0] },
    b1: { at: '082-025', q: '犹人初生浴于水中，无力撑持极险', go: [0, 1] },
    b2: { at: '082-031', q: '如人年到十五，可以冠带', go: [0, 2] },
    b3: { at: '082-037', q: '临官帝旺者，如人年至四五十', go: [0, 3] },
    b4: { at: '082-033', q: '临官帝旺最为奇', go: [0, 4] },
    b5: { at: '082-043', q: '五行以此比人至六七十已老', go: [0, 5] },
    b6: { at: '082-001', q: '如逢沐浴衰病，不为吉也', go: [0, 6] },
    b7: { at: '082-002', q: '至于死绝如无救助者，真为死矣', go: [0, 7] },
    b8: { at: '082-049', q: '墓库如死者埋葬于地', go: [0, 8] },
    b9: { at: '082-051', q: '绝中逢旺少人知，却去当生命里推', go: [0, 9] },
    b10: { at: '082-055', q: '五行如人受气于母腹中，以待胎成而生', go: [0, 10] },
    b11: { at: '082-057', q: '胎养须宜细审详，半凶半吉两相当', go: [0, 11] },
    duo: { at: '082-012', q: '命中带自生自旺多者，主富贵', go: [1, 3] },
    shao: { at: '082-012', q: '带自败自绝多者，主贫贱', go: [1, 5] },
    jiu: { at: '082-040', q: '若得吉神来救助，变灾为福始亨通', go: [2, 'jiu'] },
    shuai: { at: '082-039', q: '纳音衰病死重逢，成败之中见吉凶', go: [2, ''] },
    si:  { at: '082-041', q: '衰病两逢兼值死', go: [2, 'si'] },
    lu:  { at: '082-048', q: '悭贪不使一文钱，至老人呼守钱虏', go: [3, ''] },
    kai: { at: '082-049', q: '若财官印藏库中，须刑冲可用其财吉', go: [3, 'chong'] }
  };
  WU.forEach(function (w, i) { BIAO[w].split('，').forEach(function (x) { ju[x] = { at: '082-0' + ('0' + (7 + i)).slice(-2), q: x, go: [1, ZHI.indexOf(x.slice(-1))] }; }); });

  var YI = [   // 结论, 1 吉 0 半 -1 不吉, 理
    ['刚落地', 1, '一股气有了头。命里逢长生，像生在有底子的人家。'],
    ['赤条条泡在水里', -1, '刚出生就下水洗，光着身子，自己站不住。书里又把这一步叫「败」。'],
    ['戴上帽子，成年了', 1, '到这一步才能自己立家业。书里说起头苦，中年转好。'],
    ['出门做官', 1, '本事长成，该有的位子也有了。'],
    ['一生最高处', 1, '力气和名位都到顶。往前再走一步，就开始老了。'],
    ['开始老了', -1, '还站得住，只是不再往上长。'],
    ['拄上拐杖', -1, '气漏得多、补得少。有帮手还能好转。'],
    ['躺下了', -1, '这股气用完了。书里留了一句话：没有救助，才算真死。'],
    ['埋进土里，也存进库里', 0, '墓就是库。人埋下去，东西也收在里面，得有人来开。'],
    ['地面上什么也没有', -1, '旧的断尽，新的还没来。这时碰上旺气，反能接起来。'],
    ['又怀上了', 0, '接到一点新气，成不成还不知道，所以只算半吉。'],
    ['养在肚子里', 0, '快要出世。遇贵神就好，遇恶煞就坏，也算半吉。再走一步，又是长生。']
  ];
  var T = [
    { t: '走完一生', w: '拖着圈上的环走一圈，看这个人每一步是什么光景。' },
    { t: '同一支五个人', w: '五行各是一个人。拖动下面的地支，看谁正当年，谁躺下了。' },
    { t: '老病有救', w: '他正走在病的那一步。拖一样过来，看他站不站得起来。', wu: ['jiu', 'si'] },
    { t: '库要冲开', w: '财收在墓库里，门锁着。把「冲」拖到门上。', wu: ['chong'] }
  ];
  var R = {
    '2': ['还有两条路', 0, '人老了、病了，好坏没有定，要看后面来的是谁。', 'shuai'],
    '2jiu': ['灾变成福', 1, '有吉神来扶，老病也能挺过去。看见衰病死，先找有没有救。', 'jiu'],
    '2si': ['又添一重', -1, '衰、病已经占了，再压上死，又没有人扶，这才算凶。', 'si'],
    '3': ['有钱，花不出来', 0, '财归了库，数目不小，可是门不开。书里笑这种人是守钱虏。', 'lu'],
    '3chong': ['库开了，财能用', 1, '墓库平时怕人动，里面藏着财官印时，反要刑冲来开门。', 'kai']
  };

  /* ---------- 画 ---------- 人的脚在 (0,0) */
  function p(d, f, s, w, x) { return '<path d="' + d + '" fill="' + (f || 'none') + '"' + (s ? ' stroke="' + s + '" stroke-width="' + (w || 2) + '" stroke-linecap="round" stroke-linejoin="round"' : '') + (x || '') + '/>'; }
  function c(x, y, r, f, s, w) { return '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + f + '"' + (s ? ' stroke="' + s + '" stroke-width="' + (w || 2) + '"' : '') + '/>'; }
  var F = 'var(--ren)', S = 'var(--c)', M = 'var(--mian)';
  function pao(h, w) { var t = -h; return p('M0 ' + t + 'C' + -w * .34 + ' ' + t + ' ' + -w * .52 + ' ' + (t + 6) + ' ' + -w * .6 + ' ' + (t + 20) + 'L' + -w * .5 + ' 0H' + w * .5 + 'L' + w * .6 + ' ' + (t + 20) + 'C' + w * .52 + ' ' + (t + 6) + ' ' + w * .34 + ' ' + t + ' 0 ' + t + 'Z', F, S) + p('M0 ' + t + 'L-8 ' + (t + 14) + 'M0 ' + t + 'L8 ' + (t + 14) + 'M0 ' + (t + 14) + 'V-3', '', S, 1.3, ' opacity=".7"'); }
  var REN = [
    function () { return p('M-22 0C-30 -14 -20 -28 -4 -26C12 -26 22 -14 20 0Z', F, S) + c(14, -32, 12, M, S) + p('M14 -44q4 -6 7 -2M10 -32h.1M18 -32h.1M12 -27q3 2 5 0M-22 -2q-8 0 -10 -6M16 -4q8 0 9 -7', '', S, 2); },
    function () { return c(0, -46, 12, M, S) + p('M-12 -34C-16 -30 -16 -24 -16 -20H16C16 -24 16 -30 12 -34C6 -36 -6 -36 -12 -34Z', M, S) + p('M-4 -46h.1M4 -46h.1M-3 -40q3 -2 6 0', '', S, 2) + p('M-34 -24H34L28 0H-28Z', '#5B4650', '#B08E78') + p('M-34 -24H34M-31 -13H31M-18 -24L-15 0M0 -24V0M18 -24L15 0', '', '#B08E78', 1.3) + p('M-28 -25q7 -6 14 0t14 0t14 0t14 0', '#4A6FA6', '#7FA3D6', 1.6) + p('M-26 -40l-3 6M26 -42l3 6M-22 -54l-2 5', '', '#7FA3D6'); },
    function () { return pao(50, 34) + c(0, -60, 12, M, S) + p('M-11 -66C-9 -74 9 -74 11 -66ZM-5 -72V-82H5V-72', F, S) + p('M-4 -59h.1M4 -59h.1M-3 -54q3 2 6 0', '', S); },
    function () { return pao(66, 46) + c(0, -77, 13, M, S) + p('M-13 -82H13V-90H8V-98H-8V-90H-13Z', F, S) + p('M-13 -86H-32M13 -86H32', '', S, 4) + p('M-4 -76h.1M4 -76h.1M-5 -70q5 3 10 0', '', S) + p('M-4 -50H4V-26H-4Z', '#DCD8E6', S, 1.3); },
    function () { return pao(76, 66) + c(0, -88, 14, M, S) + p('M-14 -94H14V-104H-14ZM-24 -104H24L20 -110H-20Z', F, S) + p('M-22 -104v12M-17 -104v9M17 -104v9M22 -104v12', '', S, 2, ' stroke-dasharray="1 4"') + p('M-5 -88h.1M5 -88h.1M-6 -81q6 4 12 0', '', S) + p('M-38 -46H-20M20 -46H38M-12 -40H12', '', S, 1.4); },
    function () { return '<g transform="rotate(4)">' + pao(64, 46) + c(3, -75, 13, M, S) + p('M-9 -82C-6 -92 12 -92 15 -82', '', S) + p('M-3 -62C0 -48 8 -48 10 -62', '#DCD8E6', '#968FA6', 1.4) + p('M0 -75h.1M8 -75h.1', '', S) + '</g>'; },
    function () { return p('M26 0V-46C26 -52 34 -52 34 -46', '', '#B08E78', 3) + p('M-18 0L-22 -34C-22 -50 -4 -60 14 -52L20 -40L10 -32L12 0Z', F, S) + c(24, -56, 12, M, S) + p('M18 -46C22 -34 30 -36 32 -46', '#DCD8E6', '#968FA6', 1.4) + p('M22 -57l4 1M30 -56l3 0M14 -38L28 -34', '', S); },
    function () { return p('M-46 0V-10H46V0', '#3A3046', '#8A8099', 1.6) + p('M-22 -10C-22 -26 20 -24 42 -16V-10Z', F, S) + c(-32, -19, 10, M, S) + p('M-36 -20h4M-30 -20h3', '', S, 1.6); },
    function () { return p('M-46 0C-34 -34 34 -34 46 0Z', '#3A3046', '#8A8099') + p('M-9 -4V-24C-9 -32 9 -32 9 -24V-4Z', '#5A5170', '#C9C3D6', 1.6) + p('M-20 24H20V48H-20Z', '#5B4650', S) + p('M-20 32H20M-4 30H4V38H-4Z', '', S, 1.6) + p('M-12 24V16M12 24V16', '', '#8A8099', 1.3, ' stroke-dasharray="2 4"'); },
    function () { return p('M-30 -1l5 -8M-6 -1l-3 -6M14 -1l5 -9M34 -1l-4 -6', '', '#5A5170', 1.8) + '<circle cy="34" r="15" fill="none" stroke="var(--off)" stroke-width="1.6" stroke-dasharray="2 5"/>'; },
    function () { return c(0, 34, 20, F, S) + c(3, 31, 5, M, S, 1.6) + p('M1 36C-7 37 -6 44 1 43', '', S, 2.4); },
    function () { return p('M0 8C-22 8 -30 24 -28 38C-26 54 -12 58 0 58C12 58 26 54 28 38C30 24 22 8 0 8Z', F, S) + c(7, 24, 9, M, S, 1.8) + p('M4 32C-14 30 -18 48 -2 50C10 52 14 42 6 40C0 39 -2 43 2 44', M, S, 2) + p('M0 8V0', '', S); }
  ];
  function ren(i, x, y, k, w) { return '<g class="ren wx-' + w + '" transform="translate(' + x + ' ' + y + ') scale(' + k + ')">' + REN[i]() + '</g>'; }
  /* 圈：地上八步，地下四步 */
  var DX = 180, DY = 156;
  var POS = BU.map(function (b, i) {
    var a = (i < 8 ? 176 - i * 24.6 : -(34 + (i - 8) * 37.5)) * Math.PI / 180;
    return { x: DX + 154 * Math.cos(a), y: DY - (i < 8 ? 132 : 104) * Math.sin(a) };
  });
  function quan(t) { var i = Math.floor(t) % 12, b = (i + 1) % 12, f = t - Math.floor(t); return { x: POS[i].x * (1 - f) + POS[b].x * f, y: POS[i].y * (1 - f) + POS[b].y * f }; }
  var TU = {
    jiu: function () { return '<g class="wx-木" transform="translate(0 20) scale(.44)">' + REN[3]() + '</g>'; },
    si: function () { return p('M-20 16V-12C-20 -24 20 -24 20 -12V16Z', '#3A3046', '#8A8099') + p('M-5 -10V8M5 -10V8', '', '#8A8099'); },
    chong: function () { return p('M-3 -2L-16 18', '', '#B08E78', 5) + p('M-14 -12L4 -20L14 -4L-2 6Z', '#8D889C', '#DCD8E6'); }
  }, TN = { jiu: '吉神', si: '死', chong: '冲' };

  function init(el, api) {
    var s = [0, 0], built = -1, na = false, moved = false;
    el.innerHTML = '<div class="t-tabs"></div><p class="gt-wen"></p><div class="gt-stage"></div><div class="gt-jie" aria-live="polite"></div>';
    var $ = function (q) { return el.querySelector(q); }, $$ = function (q) { return [].slice.call(el.querySelectorAll(q)); };
    function enter(g, f) { g.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); f(); } }); }
    function set(v) { moved = true; if (v !== s[1]) { s[1] = v; draw(); } }

    function build() {
      var t = s[0], o = '<svg viewBox="0 0 360 292" role="group" aria-label="' + T[t].t + '"><clipPath id="sw-c"><rect width="360" height="292" rx="12"/></clipPath><g clip-path="url(#sw-c)"><path class="tian" d="M0 0H360V292H0Z"/>';
      built = t;
      $('.t-tabs').innerHTML = api.tabs(T.map(function (x) { return x.t; }), t, 'data-t');
      $('.gt-wen').textContent = T[t].w;
      var gy = [172, 128, 206, 206][t];
      o += '<path class="di" d="M0 ' + gy + 'H360V' + (t === 1 ? 206 : t > 1 ? 222 : 292) + 'H0Z"/>' + (t ? '<path class="xia" d="M0 ' + (t === 1 ? 206 : 222) + 'H360V292H0Z"/>' : '') + '<path class="xian" d="M0 ' + gy + 'H360"/></g>';
      if (t === 0) {
        var d = ''; for (var i = 0; i <= 96; i++) { var q = quan(i / 8 % 12); d += (i ? 'L' : 'M') + q.x.toFixed(1) + ' ' + q.y.toFixed(1); }
        o += '<path class="lu" d="' + d + 'Z"/><g class="zhong"></g>' + POS.map(function (q, i) { return '<g class="dian" data-i="' + i + '" role="button" tabindex="0" transform="translate(' + q.x.toFixed(1) + ' ' + q.y.toFixed(1) + ')"><circle class="di0" r="17"/><text>' + BU[i] + '</text><circle r="24" fill="transparent"/></g>'; }).join('') +
          '<g class="huan"><circle r="28" fill="transparent"/><g class="dou"><circle class="h" r="20"/></g></g>';
      } else if (t === 1) {
        o += '<g class="wu"></g>' + ZHI.split('').map(function (z, i) { return '<g class="zhi" data-i="' + i + '" role="button" tabindex="0" aria-label="' + z + '"><rect x="' + (7 + i * 28.8) + '" y="226" width="28.8" height="62" fill="transparent"/><text x="' + (21.4 + i * 28.8) + '" y="258">' + z + '</text></g>'; }).join('') +
          '<g class="huan"><circle r="24" fill="transparent"/><g class="dou"><circle class="h" r="15"/></g></g>';
      } else {
        o += '<g class="zhong"></g>' + T[t].wu.map(function (k, i, a) { return '<g class="wj" data-k="' + k + '" role="button" tabindex="0" aria-label="' + TN[k] + '" transform="translate(' + (a.length > 1 ? 120 + i * 120 : 180) + ' 250)"><g class="tuo"><g class="dou"><rect x="-44" y="-30" width="88" height="62" fill="transparent"/><g class="tux" transform="translate(-16 0)">' + TU[k]() + '</g><text class="ming" x="22" y="2">' + TN[k] + '</text></g></g></g>'; }).join('');
      }
      $('.gt-stage').innerHTML = o + '</svg>';
      if (!moved) $('svg').classList.add('hint');
      if (t === 0) {
        api.drag($('.huan'), { start: on, end: off, move: function (q) {
          var b = 0, bd = 1e9; for (var i = 0; i < 96; i++) { var r = quan(i / 8), e = (r.x - q.x) * (r.x - q.x) + (r.y - q.y) * (r.y - q.y); if (e < bd) { bd = e; b = i; } }
          var r2 = quan(b / 8); $('.huan').style.transform = 'translate(' + r2.x.toFixed(1) + 'px,' + r2.y.toFixed(1) + 'px)'; set(Math.round(b / 8) % 12); } });
        $$('.dian').forEach(tap);
      } else if (t === 1) {
        api.drag($('.huan'), { start: on, end: off, move: function (q) { var x = Math.max(21.4, Math.min(338.2, q.x)); $('.huan').style.transform = 'translate(' + x.toFixed(1) + 'px,258px)'; set(Math.round((x - 21.4) / 28.8)); } });
        $$('.zhi').forEach(tap);
      } else $$('.wj').forEach(function (g) {
        var k = g.getAttribute('data-k'), tu = g.querySelector('.tuo'), p0, far;
        api.drag(g, {
          start: function (q) { p0 = q; far = 0; $('svg').classList.remove('hint'); g.classList.add('na'); g.parentNode.appendChild(g); },
          move: function (q) { var x = q.x - p0.x, y = q.y - p0.y; far = Math.max(far, Math.abs(x) + Math.abs(y)); tu.setAttribute('transform', 'translate(' + x.toFixed(1) + ' ' + y.toFixed(1) + ')'); },
          end: function (q, e) { g.classList.remove('na'); tu.removeAttribute('transform'); if (e.type === 'pointercancel') return; if (far < 7) set(s[1] === k ? '' : k); else if (q.y < 212) set(k); }
        });
        enter(g, function () { set(s[1] === k ? '' : k); });
      });
    }
    function on() { na = true; $('.huan').classList.add('na'); $('svg').classList.remove('hint'); }
    function off() { na = false; $('.huan').classList.remove('na'); seat(); }
    function tap(g) { var f = function () { $('svg').classList.remove('hint'); set(+g.getAttribute('data-i')); }; g.addEventListener('click', f); enter(g, f); }
    function seat() { var q = s[0] ? { x: 21.4 + s[1] * 28.8, y: 258 } : POS[s[1]]; $('.huan').style.transform = 'translate(' + q.x.toFixed(1) + 'px,' + q.y.toFixed(1) + 'px)'; }

    function draw() {
      if (built !== s[0]) build();
      var t = s[0], v = s[1], r, keys, tong = '';
      if (t === 0) {
        r = YI[v]; keys = ['b' + v];
        $('.zhong').innerHTML = ren(v, 180, 172, 1.02, '水');
        $$('.dian').forEach(function (g, i) { g.classList.toggle('on', i === v); });
      } else if (t === 1) {
        var z = ZHI.charAt(v);
        $('.wu').innerHTML = WU.map(function (w, i) {
          var b = bu(w, v), zz = ZHU[w + z], x = 36 + i * 72;
          return ren(b, x, 128, .62, w) + '<text class="bu' + (b === 4 || b === 3 || !b ? ' hao' : '') + '" x="' + x + '" y="184">' + BU[b] + '</text><text class="wx wx-' + w + '" x="' + x + '" y="20">' + w + '</text>';
        }).join('');
        $$('.zhi').forEach(function (g, i) { g.classList.toggle('on', i === v); });
        r = duan(v); keys = r[3];
      } else {
        r = R[t + v]; keys = [r[3]];
        $('.zhong').innerHTML = t === 2 ? '<g class="wx-水" transform="translate(180 206) scale(1.35)">' + (v === 'jiu' ? '<g transform="translate(-10 0) scale(.95)">' + REN[5]() + '</g>' : v === 'si' ? REN[7]() : REN[6]()) + '</g>' + (v === 'jiu' ? '<g class="ren wx-木" transform="translate(232 206) scale(1.15)">' + REN[3]() + '</g>' + p('M196 130L218 142', '', '#8DBF97', 5) : v === 'si' ? '<g class="ren">' + p('M126 150V104C126 84 236 84 236 104V150Z', '#3A3046', '#8A8099') + '<text class="da" x="181" y="122">死</text></g>' : '') : ku(v);
        $$('.wj').forEach(function (g) { var o = g.getAttribute('data-k') === v; g.classList.toggle('yong', o); g.setAttribute('aria-pressed', o); });
      }
      if (t < 2 && !na) seat();
      $('.gt-jie').innerHTML = '<b class="' + (r[1] > 0 ? 'good' : r[1] < 0 ? 'bad' : 'zhongping') + '">' + r[0] + '</b>' + (t === 0 ? '<span class="pin">' + (v === 8 ? '看开不开' : r[1] > 0 ? '吉' : r[1] < 0 ? '不吉' : '半吉') + '</span>' : '') + '<p>' + r[2] + '</p>';
      api.light(keys);
    }
    el.addEventListener('click', function (ev) { var t = ev.target.closest('[data-t]'); if (t) { var i = +t.dataset.t; s = [i, [0, 3, '', ''][i]]; draw(); $('[data-t="' + i + '"]').focus({ preventScroll: true }); } });
    draw();
    return { go: function (v) { moved = true; s = v.slice(); draw(); $('svg').classList.remove('hint'); } };
  }
  function ku(v) {
    var k = v === 'chong', o = p('M62 206C76 84 284 84 298 206Z', '#3A3046', '#8A8099', 2.4) + p('M132 206V128H228V206Z', '#17121F', '#C9A578', 2.4) + p('M124 128H236V118H124Z', '#6E583F', '#C9A578');
    var bi = '';
    [[150, 198], [172, 198], [194, 198], [214, 198], [161, 186], [183, 186], [204, 186], [172, 174], [194, 174]].forEach(function (q) { bi += c(q[0], q[1], 8, '#8A6E4C', '#C9A578', 1.8) + p('M' + (q[0] - 2.4) + ' ' + (q[1] - 2.4) + 'h4.8v4.8h-4.8z', '#17121F', '#C9A578', 1); });
    o += bi;
    if (k) o += '<g class="ren">' + p('M132 128L104 138V214L132 206Z', '#5B4650', '#B08E78') + p('M228 128L256 138V214L228 206Z', '#5B4650', '#B08E78') + [[248, 200], [272, 202], [110, 202], [292, 198], [84, 200]].map(function (q) { return c(q[0], q[1], 8, '#8A6E4C', '#C9A578', 1.8) + p('M' + (q[0] - 2.4) + ' ' + (q[1] - 2.4) + 'h4.8v4.8h-4.8z', '#17121F', '#C9A578', 1); }).join('') + '</g>';
    else o += p('M132 128H180V206H132ZM180 128H228V206H180Z', '#5B4650', '#B08E78') + p('M140 138H172V198H140ZM188 138H220V198H188Z', '', '#8A6E60', 1.3) + p('M172 162V156C172 146 188 146 188 156V162', '', '#DCD8E6', 3) + p('M167 162H193V182H167Z', '#8D889C', '#DCD8E6') + p('M180 169V175', '', '#17121F', 3);
    return o;
  }
  /* 一支上五个人的结论 */
  function duan(v) {
    var z = ZHI.charAt(v), by = {}, zi = [];
    WU.forEach(function (w) { var b = bu(w, v); (by[b] = by[b] || []).push(w); });
    function n(b) { return by[b] ? by[b].join('') : ''; }
    var hao = n(4) || n(3) || '', b = n(4) ? z + '：' + n(4) + '正当家' : n(3) ? z + '：' + n(3) + '做了官' : z + '：' + n(8) + '入了库';
    var li = [[4, '在帝旺'], [3, '在临官'], [0, '刚出生'], [1, '还泡在水里'], [6, '病着'], [7, '躺下了'], [8, '埋进库里'], [9, '断了气']].filter(function (x) { return n(x[0]); }).map(function (x) { return n(x[0]).split('').join('、') + x[1]; }).join('，');
    var first = by[4] || by[3] || by[8];
    zi.push(ZHU[first[0] + z]);
    zi.push('辰戌丑未'.indexOf(z) < 0 ? 'duo' : '');
    if (z === '巳') zi = [ZHU['水巳'], 'shao'];
    return [b, hao ? 1 : 0, '同一个' + z + '，' + li + '。', zi.filter(Boolean)];
  }

  function test(ok) {
    var NY = '金火木土金火水土金木水土火木水金火木水土金火木土金火水土金木水土火木水'.split('');
    NY = '海金炉火大木路土剑金山火涧水城土白金杨木井水屋土霹火松木长水沙金山火平木壁土箔金灯火天水驿土钗金桑木溪水沙土天火石木海水'.replace(/./g, function (x, i) { return i % 2 ? x : ''; }).split('');
    WU.forEach(function (w) {
      BIAO[w].split('，').forEach(function (x) {
        var g = G.GAN.indexOf(x.slice(-2, -1)), z = ZHI.indexOf(x.slice(-1)), n = -1;
        for (var i = 0; i < 60; i++) if (i % 10 === g && i % 12 === z) n = i;
        ok(n >= 0 && NY[n >> 1] === w, w + x + ' 纳音不合');
        ok('自' + LIE[BU[bu(w, z)]] === x.slice(0, -2), w + x + ' 步数不合');
      });
    });
    for (var i = 0; i < 12; i++) { var d = duan(i); ok(d[3].length && d[3].every(function (k) { return ju[k]; }), ZHI[i] + ' 无句'); ok(d[2].indexOf('undefined') < 0, ZHI[i]); ok(ju['b' + i].go[1] === i, 'b' + i); }
    Object.keys(R).forEach(function (k) { ok(ju[R[k][3]] && String(ju[R[k][3]].go[0]) + ju[R[k][3]].go[1] === k, k); });
  }
  G.def('082', { zhi: '五行也像人：生、长、旺、老、藏，藏完再来。', ju: ju, init: init, test: test });
})();
