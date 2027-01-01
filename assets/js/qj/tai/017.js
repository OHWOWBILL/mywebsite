/* 017 太阴太阳倒限 · 日月两门
   地平一线，左卯门日出，右酉门日没。一团光沿天圈走，天色跟着变。
   s = { tab, who, p }：tab 0 自子到卯，1 自午到酉；who 是哪一度的光；p 0–3，走了几宫。 */
(function () {
  'use strict';
  var G = window.GJT;
  var ju = {
    yue: { at: '017-001', q: '殊不知太阴至于日出之所，受彼极阳而反亢也', go: [0, '月', 3] },
    wu:  { at: '017-001', q: '三方四正，合吊飞来，并无恶曜为祸', go: [0, '月', 2] },
    xu:  { at: '017-001', q: '若虚日鼠女土蝠之度，行卯限止是刑克破财，或官符灾病而已，则不至于伤寿', go: [0, '日', 3] },
    ri:  { at: '017-001', q: '是太阳至于极阴之地，阳尽阴绝', go: [1, '日', 3] },
    liu: { at: '017-001', q: '若柳土獐张月鹿之度，行至于此，亦只阴晦灾伤，暗侵怪事', go: [1, '土', 3] },
    men: { at: '017-003', q: '子午乃是黄来路，卯酉呼为之大门', go: [1, '日', 2] }
  };
  /* 各题：起宫、到处、三样命度 */
  var T = [
    { t: '月到日出处', w: '月亮从子宫出发。把它拖到左边的门口。', lu: '子丑寅卯', a0: 90, dao: '房日度', zhu: '月',
      du: { 月: '危月', 日: '虚日', 土: '女土' } },
    { t: '日到日没处', w: '太阳从午宫出发。把它拖到右边的门口。', lu: '午未申酉', a0: 270, dao: '毕月度', zhu: '日',
      du: { 日: '星日', 土: '柳土', 月: '张月' } }
  ];
  function pos(t, p) { var a = (T[t].a0 + p * 30) * Math.PI / 180; return { x: 180 + 96 * Math.cos(a), y: 112 + 96 * Math.sin(a) }; }
  function duan(s) {
    var t = T[s.tab], n = Math.round(s.p), me = s.who === t.zhu, g = t.lu[n];
    if (n < 3) return s.tab
      ? { b: me ? '光还在' : '还没到门口', s: '限走到' + g + '宫。' + (n ? '太阳往西，天色一步步暗下来。' : '午宫正当中天，是太阳最亮的地方。'), j: ['men'], c: '' }
      : { b: me ? '月还亮着' : '还没到门口', s: '限走到' + g + '宫。四面没有凶星，月在夜里走得好好的。', j: ['wu'], c: '' };
    if (me) return s.tab
      ? { b: '日没，光尽', s: '命在' + t.du[s.who] + '，限到酉宫毕月度。没有凶星来犯，是太阳自己走到了极阴的地方。', j: ['ri'], c: 'bad' }
      : { b: '月被日盖过', s: '命在' + t.du[s.who] + '，限到卯宫房日度。没有凶星来犯，是月光撞上了日出。', j: ['yue'], c: 'bad' };
    return s.tab
      ? { b: '阴晦，不断大寿', s: '命在' + t.du[s.who] + '，不是拿太阳当主。同走到酉，只主灾病暗扰。', j: ['liu'], c: '' }
      : { b: '有灾，不伤寿', s: '命在' + t.du[s.who] + '，不是拿月亮当主。同走到卯，止于破财、官符、灾病。', j: ['xu'], c: '' };
  }

  function men(x, n, m) {   // 门楼：两柱一檐
    var t = x + (x < 180 ? -56 : 56);
    return '<g class="ry-men" transform="translate(' + x + ' 112)"><path d="M-20 26V-24M20 26V-24M-26 -24H26"/><path class="ding" d="M-38 -25C-28 -28 -20 -34 -16 -42H16C20 -34 28 -28 38 -25L34 -23H-34Z"/></g><text class="ry-mz" x="' + t + '" y="134">' + n + '</text><text class="ry-ms" x="' + t + '" y="153">' + m + '</text>';
  }
  function init(el, api) {
    var s = { tab: 0, who: '月', p: 0 }, moved = false;
    var xing = [[70, 40], [110, 22], [150, 52], [205, 26], [236, 60], [262, 34], [300, 58], [326, 26], [40, 70], [180, 84]].map(function (p, i) { return '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="' + (i % 3 ? 1.1 : 1.7) + '"/>'; }).join('');
    el.innerHTML = '<div class="ry-tabs"></div><p class="gt-wen"></p><svg class="hint" viewBox="0 0 360 272" role="group" aria-label="日出日没两门">' +
      '<defs><clipPath id="ry-c"><rect width="360" height="224" rx="8"/></clipPath><clipPath id="ry-up"><rect width="360" height="112"/></clipPath>' +
      '<radialGradient id="ry-g1" gradientUnits="userSpaceOnUse" cx="84" cy="112" r="260"><stop offset="0" stop-color="#F2B48E"/><stop offset=".3" stop-color="#B86A62"/><stop offset="1" stop-color="#46537F"/></radialGradient>' +
      '<radialGradient id="ry-g2" gradientUnits="userSpaceOnUse" cx="276" cy="112" r="250"><stop offset="0" stop-color="#D2715A"/><stop offset=".4" stop-color="#6E4058"/><stop offset="1" stop-color="#2A2440"/></radialGradient></defs>' +
      '<g clip-path="url(#ry-c)"><rect class="ry-ye" width="360" height="112"/><g class="ry-xing">' + xing + '</g><rect class="ry-zhou" width="360" height="112"/><rect class="ry-chen" width="360" height="112" fill="url(#ry-g1)"/><rect class="ry-mu" width="360" height="112" fill="url(#ry-g2)"/>' +
      '<g clip-path="url(#ry-up)"><circle class="ry-chu" cx="84" r="36"/></g><g class="ry-yue2"><path transform="translate(298 62)" d="M5 -13A14 14 0 1 0 5 13A11 11 0 1 1 5 -13Z"/></g>' +
      '<rect class="ry-di" y="112" width="360" height="112"/><path class="ry-ping" d="M0 112H360"/></g>' +
      '<path class="ry-lu"/><g class="ry-hao"></g>' + men(84, '卯', '日出') + men(276, '酉', '日没') +
      '<g class="ry-guang" role="slider" tabindex="0" aria-valuemin="0" aria-valuemax="3"><circle class="hit" r="32"/><g class="ry-dou"><circle class="yun" r="28"/><circle class="ti" r="18"/><path class="lie" d="M-6 -17L-1 -6L-7 1L1 16"/><text></text></g></g>' +
      '<g class="ry-huan"></g></svg><div class="gt-jie" aria-live="polite"></div>';
    var $ = function (q) { return el.querySelector(q); }, svg = $('svg'), g = $('.ry-guang');

    function build() {
      var t = T[s.tab], a = pos(s.tab, 0), b = pos(s.tab, 3);
      $('.ry-tabs').innerHTML = api.tabs(T.map(function (x) { return x.t; }), s.tab, 'data-j');
      $('.gt-wen').textContent = t.w;
      svg.setAttribute('data-t', s.tab);
      $('.ry-lu').setAttribute('d', 'M' + a.x.toFixed(1) + ' ' + a.y.toFixed(1) + 'A96 96 0 0 1 ' + b.x.toFixed(1) + ' ' + b.y.toFixed(1));
      $('.ry-hao').innerHTML = [0, 1, 2].map(function (i) { var q = pos(s.tab, i), k = 1 - 38 / 96; return '<text x="' + (180 + (q.x - 180) * k).toFixed(1) + '" y="' + (112 + (q.y - 112) * k).toFixed(1) + '">' + t.lu[i] + '</text><circle cx="' + q.x.toFixed(1) + '" cy="' + q.y.toFixed(1) + '" r="3"/>'; }).join('');
      $('.ry-huan').innerHTML = '<text class="tou" x="58" y="248">命在</text>' + Object.keys(t.du).map(function (k, i) { return '<g data-w="' + k + '" class="ry-' + k + '" role="button" tabindex="0" transform="translate(' + (116 + i * 82) + '  248)"><rect class="hit" x="-20" y="-22" width="80" height="44"/><circle r="9"/><text x="31">' + t.du[k] + '</text></g>'; }).join('');
    }
    function draw() {
      var t = T[s.tab], q = pos(s.tab, s.p), r = duan(s), end = s.p > 2.5, me = s.who === t.zhu, k = s.p / 3;
      g.style.transform = 'translate(' + q.x.toFixed(1) + 'px,' + q.y.toFixed(1) + 'px)';
      g.setAttribute('class', 'ry-guang ry-' + s.who + (end ? me ? ' jin' : ' shang' : '') + (g.classList.contains('tuo') ? ' tuo' : ''));
      g.querySelector('text').textContent = t.du[s.who][1];
      g.setAttribute('aria-label', t.du[s.who] + '的光'); g.setAttribute('aria-valuenow', Math.round(s.p)); g.setAttribute('aria-valuetext', '限到' + t.lu[Math.round(s.p)]);
      $('.ry-chen').style.opacity = s.tab ? 0 : k * k;
      $('.ry-chu').style.transform = 'translateY(' + (s.tab ? 180 : 166 - k * k * 66) + 'px)';
      $('.ry-zhou').style.opacity = s.tab ? 1 - k * k : 0;
      $('.ry-mu').style.opacity = s.tab ? Math.max(0, k < .7 ? k * k * 1.7 : 1 - (k - .7) * 2.4) : 0;
      $('.ry-xing').style.opacity = s.tab ? Math.max(0, k * 2 - 1) : 1 - k;
      $('.ry-yue2').style.opacity = s.tab ? Math.max(0, k * 3 - 2) : 0;
      [].forEach.call(el.querySelectorAll('[data-w]'), function (b) { b.classList.toggle('on', b.getAttribute('data-w') === s.who); b.setAttribute('aria-pressed', b.getAttribute('data-w') === s.who); });
      $('.gt-jie').innerHTML = '<b class="' + r.c + '">' + r.b + '</b><p>' + r.s + '</p>';
      var key = r.j.join();
      if (key !== draw.key) { draw.key = key; api.light(r.j); }
    }
    function touch() { moved = true; svg.classList.remove('hint'); }
    var d = 0;
    function near(p) { var a = Math.atan2(p.y - 112, p.x - 180) * 180 / Math.PI, v = ((a - T[s.tab].a0) % 360 + 540) % 360 - 180; return v / 30; }
    api.drag(g, {
      start: function (p) { touch(); d = s.p - near(p); g.classList.add('tuo'); svg.classList.add('zou'); },
      move: function (p) { var v = near(p) + d; if (v > -3 && v < 6) s.p = Math.max(0, Math.min(3, v)); draw(); },
      end: function () { g.classList.remove('tuo'); svg.classList.remove('zou'); s.p = Math.round(s.p); draw(); }
    });
    g.addEventListener('keydown', function (ev) {
      var k = { ArrowLeft: s.tab ? -1 : 1, ArrowRight: s.tab ? 1 : -1, ArrowUp: s.tab ? -1 : 1, ArrowDown: s.tab ? 1 : -1, Enter: 9 }[ev.key];
      if (!k) return; ev.preventDefault(); touch(); s.p = k === 9 ? (s.p + 1) % 4 : Math.max(0, Math.min(3, s.p + k)); draw();
    });
    function pick(ev) { var b = ev.target.closest('[data-w]'); if (!b) return; touch(); s.who = b.getAttribute('data-w'); draw(); }
    $('.ry-huan').addEventListener('click', pick);
    $('.ry-huan').addEventListener('keydown', function (ev) { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); pick(ev); } });
    $('.ry-tabs').addEventListener('click', function (ev) { var b = ev.target.closest('[data-j]'); if (b) { var n = +b.getAttribute('data-j'); if (!moved) svg.classList.add('hint'); go([n, T[n].zhu, 0]); $('[data-j="' + n + '"]').focus({ preventScroll: true }); } });
    function go(v) { var nt = v[0] !== s.tab; s.tab = v[0]; s.who = v[1]; s.p = v[2]; if (nt) { svg.classList.add('zou'); build(); draw(); svg.getBoundingClientRect(); svg.classList.remove('zou'); } draw(); }
    build(); draw();
    return { go: go };
  }
  function test(ok) {
    var XZ = { 月: '心危毕张', 日: '房虚昴星', 土: '氐女胃柳' };
    T.forEach(function (t, n) {
      Object.keys(t.du).forEach(function (k) {
        ok(t.du[k][1] === k && XZ[k].indexOf(t.du[k][0]) >= 0, t.du[k] + ' 宿与曜不合');
        [0, 1, 2, 3].forEach(function (p) { var r = duan({ tab: n, who: k, p: p }); ok(r.j.every(function (j) { return ju[j]; }), '无句'); ok((r.c === 'bad') === (p === 3 && k === t.zhu), t.t + k + p + ' 断错'); });
      });
      [0, 1, 2, 3].forEach(function (p) { var q = pos(n, p), z = G.ring(t.lu[p], 180, 112, 96); ok(Math.abs(q.x - z.x) + Math.abs(q.y - z.y) < .01, t.lu[p] + ' 宫位'); });
    });
    Object.keys(ju).forEach(function (k) { var v = ju[k].go; ok(duan({ tab: v[0], who: v[1], p: v[2] }).j.indexOf(k) >= 0, k + ' 去了不亮'); });
  }
  G.def('017', { zhi: '没有凶星也会出事：月怕走到日出处，日怕走到日没处。', ju: ju, init: init, test: test });
})();
