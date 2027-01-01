/* 015 煞刃倒限 · 夜路上的影与刀
   提灯的人是限，影子是煞（克限度的星），刀是刃。灯灭即险。
   s = { tab, at, x, q }：at 各样东西放在哪（''在手边）；x 题二里走到第几处；q 题三里强 1 弱 0。 */
(function () {
  'use strict';
  var G = window.GJT;
  var ju = {
    sha:  { at: '015-001', q: '或当死而不死者，盖因有杀而无刃', go: [0, { 煞: 'lu' }] },
    ren:  { at: '015-001', q: '有不当死而死者，乃是有刃而无杀', go: [0, { 刃: 'lu' }] },
    wu:   { at: '015-001', q: '若无刃无杀，岂能伤命', go: [0, {}] },
    liang: { at: '015-001', q: '若犯原年刃，流年刃，及有杀战，决死无疑', go: [0, { 煞: 'lu', 刃: 'lu' }] },
    ying: { at: '015-001', q: '亦有未至其度而死者，乃谓之凶迎', go: [1, 1] },
    song: { at: '015-001', q: '或过其度而死者，乃谓之凶送', go: [1, 3] },
    guan: { at: '015-005', q: '迎送关中难值取', go: [1, 0] },
    jia:  { at: '015-005', q: '二刃若然夹限命', go: [2, { 阳刃: 'qian' }, 0] },
    qiang: { at: '015-005', q: '还他强者是真机', go: [2, { 阳刃: 'qian', 飞刃: 'hou' }, 1] },
    ruo:  { at: '015-005', q: '弱者必入黄泉境', go: [2, { 阳刃: 'qian', 飞刃: 'hou' }, 0] },
    gong: { at: '015-005', q: '宫主受伤刃合度', go: [3, { 煞: 'gong', 刃: 'du' }] },
    du:   { at: '015-005', q: '度主受伤刃宫死', go: [3, { 煞: 'du', 刃: 'gong' }] },
    tong: { at: '015-005', q: '更嫌刃杀两同来', go: [3, { 煞: 'gong', 刃: 'gong' }] }
  };
  var T = [
    { t: '煞与刃', w: '提灯的人是限。把影子「煞」和刀「刃」拖到他前面，看灯灭不灭。', tok: ['煞', '刃'] },
    { t: '迎与送', w: '煞和刃守在当中。拖着提灯的人走过去，看灯从哪里开始灭。', tok: [] },
    { t: '两刃夹', w: '把两把刀拖到人的前后，再点强弱，看他过不过得去。', tok: ['阳刃', '飞刃'] },
    { t: '宫与度', w: '屋是宫，人是度。把煞拖到一处，刃拖到另一处。', tok: ['煞', '刃'] }
  ];
  var ZX = [36, 108, 180, 252, 324];

  function duan(s) {
    var a = s.at, sh = a.煞, r = a.刃;
    if (s.tab === 0) {
      if (sh && r) return { b: '煞刃齐到，大险', s: '煞是克限度的星，刃给了它手里的刀。原局的刃、流年的刃都算。', j: ['liang'], c: 'bad', mie: 1 };
      if (sh) return { b: '有煞无刃，不倒', s: '难星照样克限，可是手里没有刀。看着该出事的，往往就停在这里。', j: ['sha'], c: 'good' };
      if (r) return { b: '有刃无煞，仍要防', s: '看着不该出事，也有出事的。这时要细看是阳刃还是阴刃：昼忌阳刃，夜忌阴刃。', j: ['ren'], c: '', an: 1 };
      return { b: '路上平安', s: '两样都没有，就没有东西伤得到限。', j: ['wu'], c: 'good' };
    }
    if (s.tab === 1) return [
      { b: '还远', s: '煞刃都在前面，还没碰上。迎和送各隔多远，书里没给度数。', j: ['guan'], c: '' },
      { b: '凶迎', s: '还没走到那一度，已经迎面撞上。', j: ['ying'], c: 'bad', mie: 1 },
      { b: '正当其度', s: '煞和刃都压在这一度上。', j: ['liang'], c: 'bad', mie: 1 },
      { b: '凶送', s: '那一度已经走过，背后还是追了上来。', j: ['song'], c: 'bad', mie: 1 },
      { b: '走远了', s: '过了那一度，也要再走开一段才算脱身。迎和送各隔多远，书里没给度数。', j: ['guan'], c: '' }][s.x];
    if (s.tab === 2) {
      var n = (a.阳刃 ? 1 : 0) + (a.飞刃 ? 1 : 0);
      if (n < 2) return { b: n ? '只有一边' : '前后都空', s: n ? '夹要前后都有刀。把另一把也拖过来。' : '阳刃和飞刃各占一边，才叫夹。', j: ['jia'], c: '' };
      return s.q ? { b: '夹得住，伤不了', s: '限宫主、限度主都强，两边有刀也过得去。', j: ['qiang'], c: 'good' } : { b: '夹住，大险', s: '同样两把刀，限宫主、限度主弱，就过不去。', j: ['ruo'], c: 'bad', mie: 1 };
    }
    if (sh && r) {
      if (sh === r) return { b: '刃煞同来，也忌', s: (sh === 'gong' ? '宫' : '度') + '主受了伤，刃又来同一处。歌诀说，这样更嫌。', j: ['tong'], c: 'bad', mie: 1 };
      return sh === 'gong' ? { b: '宫伤，刃补在度上', s: '宫主已被煞克伤，度主本来没事，刃却合到度上来。', j: ['gong'], c: 'bad', mie: 1 } : { b: '度伤，刃补在宫上', s: '度主已被煞克伤，刃又合到宫上来，连住处也守不住。', j: ['du'], c: 'bad', mie: 1 };
    }
    if (sh) return { b: (sh === 'gong' ? '宫' : '度') + '主受伤，还没到头', s: '只有煞，没有刃。再看刀落在哪里。', j: ['sha'], c: '', an: 1 };
    if (r) return { b: '有刀，还没有伤', s: '宫主、度主都没被克。再看煞落在哪里。', j: ['ren'], c: '' };
    return { b: '宫度都安', s: '限走到一处，宫有宫主，度有度主，要分开看伤。', j: ['wu'], c: 'good' };
  }
  /* 东西该站哪：x y 缩放 转角 */
  function wei(s, k) {
    var a = s.at, v = a[k];
    if (s.tab === 1) return k === '煞' ? [180, 160, 1.3, 0] : s.x < 2 ? [148, 98, 1.3, -66] : s.x > 2 ? [212, 98, 1.3, 66] : [150, 84, 1.2, 158];
    if (!v) return k === '煞' ? [102, 250, .6, 0] : k === '阳刃' ? [36, 246, .72, 0] : k === '飞刃' ? [120, 246, .72, 0] : [222, 246, .72, 0];
    if (s.tab === 0) return k === '煞' ? [244, 176, 1.4, 0] : a.煞 ? [210, 108, 1.35, -66] : [206, 158, 1.4, -24];
    if (s.tab === 2) return v === 'qian' ? [278, 130, 1.4, -64] : [82, 130, 1.4, 64];
    return k === '煞' ? v === 'gong' ? [112, 66, .6, 0] : [116, 172, .86, 0] : v === 'gong' ? [238, 40, .9, 200] : [248, 138, 1, -64];
  }
  var REN = '<circle class="guang" cx="25" cy="-22" r="30"/><path class="gan" d="M4 -31L25 -39V-31"/><path class="deng" d="M20 -31H30M20 -14H30M20 -31C16 -26 16 -19 20 -14M30 -31C34 -26 34 -19 30 -14"/><path class="xin" d="M25 -29C29 -24 28 -18 25 -17C22 -18 21 -24 25 -29Z"/>' +
    '<path class="shen" d="M-7 -40C-13 -26 -15 -10 -14 0H14C15 -10 13 -26 7 -40Z"/><circle class="shen" cy="-44" r="6"/><path class="li" d="M-16 -46C-8 -50 -4 -55 0 -58C4 -55 8 -50 16 -46Z"/><text y="-17"></text>';
  var SHA = '<path class="ying" d="M0 -74C-11 -74 -14 -63 -10 -55C-24 -48 -25 -20 -29 0C-20 -5 -14 3 -7 -1C-2 3 4 3 9 -1C15 3 22 -4 29 0C25 -20 24 -48 10 -55C14 -63 11 -74 0 -74Z"/><path class="yan" d="M-5 -63L-1 -61M5 -63L1 -61"/><text y="-30">煞</text>';
  var DAO = '<path class="ren" d="M-3.5 0C-4 -18 -3 -34 3 -48C7 -34 6 -16 3.5 0Z"/><path class="ba" d="M-8 0H8M0 0V12"/>';

  function init(el, api) {
    var s = { tab: 0, at: {}, x: 0, q: 0 };
    el.innerHTML = '<div class="sr-tabs"></div><p class="gt-wen"></p><svg class="hint" viewBox="0 0 360 268" role="group" aria-label="夜路"><clipPath id="sr-c"><rect width="360" height="204" rx="8"/></clipPath>' +
      '<g clip-path="url(#sr-c)"><rect class="sr-ye" width="360" height="204"/><path class="sr-shan" d="M0 130C40 96 70 108 104 84C140 60 168 104 206 92C250 78 280 48 360 112V204H0Z"/><path class="sr-lu" d="M0 172C60 166 120 176 180 172S300 168 360 172V204H0Z"/><rect class="sr-hong" width="360" height="204"/></g>' +
      '<g class="sr-wu"><path class="wu" d="M84 172V88M276 172V88M64 92C104 84 126 58 134 42H226C234 58 256 84 296 92Z"/><path class="lie" d="M212 42L220 56L210 68L222 88M146 42L152 54L144 64"/><text x="180" y="72">宫主</text></g>' +
      '<g class="sr-zhan">' + ZX.map(function (x, i) { return '<circle cx="' + x + '" cy="186" r="2.5"/>' + (i % 2 || i === 2 ? '<text x="' + x + '" y="220">' + ['', '未到', '正度', '已过'][i] + '</text>' : ''); }).join('') + '</g>' +
      '<g class="sr-tok sr-sha" data-k="煞" role="button" tabindex="0" aria-label="煞"><rect class="hit" x="-46" y="-82" width="92" height="96"/><g class="sr-dou">' + SHA + '</g></g>' +
      '<g class="sr-ren"><rect class="hit" x="-26" y="-66" width="68" height="78"/><g class="sr-dou">' + REN + '</g></g>' +
      ['刃', '阳刃', '飞刃'].map(function (k) { return '<g class="sr-tok sr-dao" data-k="' + k + '" role="button" tabindex="0" aria-label="' + k + '"><rect class="hit" x="-28" y="-56" width="92" height="76"/><g class="sr-dou">' + DAO + '</g></g>'; }).join('') +
      '<g class="sr-ming"></g><g class="sr-q"><text class="tou" x="226" y="236">宫度主</text>' + [['强', 1, 282], ['弱', 0, 330]].map(function (q) { return '<g data-q="' + q[1] + '" role="button" tabindex="0"><rect class="hit" x="' + (q[2] - 22) + '" y="214" width="44" height="44"/><text x="' + q[2] + '" y="236">' + q[0] + '</text><path d="M' + (q[2] - 10) + ' 251h20"/></g>'; }).join('') + '</g></svg><div class="gt-jie" aria-live="polite"></div>';
    var $ = function (q) { return el.querySelector(q); }, $$ = function (q) { return [].slice.call(el.querySelectorAll(q)); }, svg = $('svg'), man = $('.sr-ren');
    function T4(v) { return 'translate(' + v[0] + 'px,' + v[1] + 'px) rotate(' + v[3] + 'deg) scale(' + v[2] + ')'; }
    function touch() { svg.classList.remove('hint'); }
    function manAt() { return [s.tab === 0 ? 100 : s.tab === 1 ? ZX[s.x] : 180, s.tab === 1 ? 190 : 180, s.tab === 1 ? 1.15 : s.tab === 3 ? 1.1 : 1.5, 0]; }

    function draw() {
      var t = T[s.tab], r = duan(s);
      $('.sr-tabs').innerHTML = api.tabs(T.map(function (x) { return x.t; }), s.tab, 'data-j');
      $('.gt-wen').textContent = t.w;
      svg.setAttribute('data-t', s.tab);
      svg.classList.toggle('mie', !!r.mie); svg.classList.toggle('an', !!r.an);
      svg.classList.toggle('qiang', s.tab === 2 && !!s.q);
      svg.classList.toggle('gshang', s.tab === 3 && s.at.煞 === 'gong'); svg.classList.toggle('dshang', s.tab === 3 && s.at.煞 === 'du');
      $$('.sr-tok').forEach(function (g) {
        var k = g.getAttribute('data-k'), on = t.tok.indexOf(k) >= 0, show = on || s.tab === 1 && k.length === 1;
        g.classList.toggle('wu0', !show); g.classList.toggle('ding', !on);
        g.style.transform = T4(wei(s, k)); g.setAttribute('aria-pressed', !!s.at[k]);
        if (on) g.setAttribute('tabindex', 0); else g.removeAttribute('tabindex');
      });
      man.style.transform = T4(manAt());
      man.querySelector('text').textContent = s.tab === 3 ? '度' : '限';
      if (s.tab === 1) { man.setAttribute('tabindex', 0); man.setAttribute('role', 'slider'); man.setAttribute('aria-label', '限'); man.setAttribute('aria-valuenow', s.x); man.setAttribute('aria-valuetext', r.b); } else { man.removeAttribute('tabindex'); man.removeAttribute('role'); }
      $('.sr-ming').innerHTML = t.tok.map(function (k) { var v = wei(s, k); return s.at[k] ? '' : '<text x="' + (v[0] + (k.length > 1 ? 34 : 36)) + '" y="236">' + k + '</text>'; }).join('');
      $$('[data-q]').forEach(function (b) { var on = +b.getAttribute('data-q') === s.q; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
      $('.gt-jie').innerHTML = '<b class="' + r.c + '">' + r.b + '</b><p>' + r.s + '</p>';
      api.light(r.j);
    }
    /* 放：落在台外即收回 */
    function put(k, p) {
      if (!p || p.y > 206) delete s.at[k];
      else if (s.tab === 2) { var o = k === '阳刃' ? '飞刃' : '阳刃', v = p.x > 180 ? 'qian' : 'hou'; if (s.at[o] === v) v = v === 'qian' ? 'hou' : 'qian'; s.at[k] = v; }
      else s.at[k] = s.tab === 3 ? p.y < 100 ? 'gong' : 'du' : 'lu';
      draw();
    }
    $$('.sr-tok').forEach(function (g) {
      var k = g.getAttribute('data-k'), v, p0, far;
      function tap() {   // 点一下：依次放，再收回
        var w = s.tab === 3 ? ['', 'gong', 'du'] : s.tab === 2 ? ['', s.at[k === '阳刃' ? '飞刃' : '阳刃'] === 'qian' ? 'hou' : 'qian'] : ['', 'lu'], i = (w.indexOf(s.at[k] || '') + 1) % w.length;
        if (w[i]) s.at[k] = w[i]; else delete s.at[k]; draw();
      }
      api.drag(g, {
        start: function (p) { if (T[s.tab].tok.indexOf(k) < 0) return false; touch(); v = wei(s, k); p0 = p; far = 0; g.classList.add('tuo'); },
        move: function (p) { far = Math.max(far, Math.abs(p.x - p0.x) + Math.abs(p.y - p0.y)); if (far > 5) g.style.transform = T4([v[0] + p.x - p0.x, v[1] + p.y - p0.y, Math.max(.8, v[2]), v[3]]); },
        end: function (p, e) { g.classList.remove('tuo'); if (e.type === 'pointercancel') draw(); else if (far <= 5) tap(); else put(k, { x: v[0] + p.x - p0.x, y: p.y }); }
      });
      g.addEventListener('keydown', function (ev) { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); touch(); tap(); } });
    });
    var dx = 0;
    api.drag(man, {
      start: function (p) { if (s.tab !== 1) return false; touch(); dx = ZX[s.x] - p.x; man.classList.add('tuo'); },
      move: function (p) { var x = Math.max(36, Math.min(324, p.x + dx)), n = Math.round((x - 36) / 72); if (n !== s.x) { s.x = n; draw(); } man.style.transform = T4([x, 190, 1.15, 0]); },
      end: function () { man.classList.remove('tuo'); draw(); }
    });
    man.addEventListener('keydown', function (ev) { var d = { ArrowLeft: -1, ArrowRight: 1, Enter: 1 }[ev.key]; if (s.tab === 1 && d) { ev.preventDefault(); touch(); s.x = ev.key === 'Enter' ? (s.x + 1) % 5 : Math.max(0, Math.min(4, s.x + d)); draw(); } });
    function pick(ev) { var b = ev.target.closest('[data-q]'); if (b) { touch(); s.q = +b.getAttribute('data-q'); draw(); } }
    $('.sr-q').addEventListener('click', pick);
    $('.sr-q').addEventListener('keydown', function (ev) { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); pick(ev); } });
    $('.sr-tabs').addEventListener('click', function (ev) { var b = ev.target.closest('[data-j]'); if (!b) return; var n = +b.getAttribute('data-j'); svg.classList.add('hint'); go([n, n === 1 ? 0 : {}, 0]); $('[data-j="' + n + '"]').focus({ preventScroll: true }); });
    function go(v) { s = { tab: v[0], at: v[0] === 1 ? {} : Object.assign({}, v[1]), x: v[0] === 1 ? v[1] : 0, q: v[2] || 0 }; draw(); }
    draw();
    return { go: go };
  }
  function test(ok) {
    function S(v) { return { tab: v[0], at: v[0] === 1 ? {} : v[1], x: v[0] === 1 ? v[1] : 0, q: v[2] || 0 }; }
    Object.keys(ju).forEach(function (k) { ok(duan(S(ju[k].go)).j.indexOf(k) >= 0, k + ' 去了不亮'); });
    ok([{}, { 煞: 'lu' }, { 刃: 'lu' }, { 煞: 'lu', 刃: 'lu' }].map(function (a) { return duan(S([0, a])).c; }).join() === 'good,good,,bad', '煞刃四格');
    ok([0, 1, 2, 3, 4].map(function (x) { return duan(S([1, x])).mie ? 1 : 0; }).join('') === '01110', '迎送');
    ['gong', 'du'].forEach(function (a) { ['gong', 'du'].forEach(function (b) { ok(duan(S([3, { 煞: a, 刃: b }])).c === 'bad', a + b); }); });
  }
  G.def('015', { zhi: '光有煞，限未必倒；煞遇上刃，才是大险。', ju: ju, init: init, test: test });
})();
