/* 055 元守星迟流等论 · 拖一颗星绕着有太阳的那一圈走：同宫伏，三合留，对宫逆，其余迟。
   后两题把圈拉直成一条路，看煞和主谁在前、谁掉头。
   s = [0, 离日几宫 -5..6, 'yong'|'sha'] | [1, 煞在前 1/0, 第几对] | [2, 金的方向, 火的方向]（1 顺 -1 退） */
(function () {
  'use strict';
  var ju = {
    fu:    { at: '055-004', q: '五星遇日须当伏', go: [0, 0, 'yong'] },
    liu:   { at: '055-004', q: '三合逢阳定必留', go: [0, 4, 'yong'] },
    ni:    { at: '055-005', q: '若是对宫为逆变', go: [0, 6, 'yong'] },
    chi:   { at: '055-005', q: '不逢阳处是为迟', go: [0, 2, 'yong'] },
    fuy:   { at: '055-001', q: '用星伏则无力', go: [0, 0, 'yong'] },
    fus:   { at: '055-001', q: '忌星伏而无灾', go: [0, 0, 'sha'] },
    liuy:  { at: '055-001', q: '用星留于实地，为福久远', go: [0, 4, 'yong'] },
    lius:  { at: '055-001', q: '煞星留于实地，为祸不休', go: [0, 4, 'sha'] },
    tui:   { at: '055-001', q: '退行也，有退为福，有退为祸', go: [0, 6, 'sha'] },
    jian:  { at: '055-001', q: '迟留伏逆减力', go: [0, 2, 'sha'] },
    qian:  { at: '055-006', q: '煞前主后，当膺宰辅之权', go: [1, 1, 0] },
    hou:   { at: '055-006', q: '煞后主前，必有徒流之患', go: [1, 0, 0] },
    bi:    { at: '055-006', q: '如火在前，水在后，其煞逼身，最为利害', go: [1, 0, 0] },
    jinmu: { at: '055-008', q: '须交金向木前行', go: [1, 1, 1] },
    shuihuo: { at: '055-009', q: '更饶水向火前行', go: [1, 1, 0] },
    yuetu: { at: '055-010', q: '最宜月向土前行', go: [1, 0, 2] },
    yuek:  { at: '055-011', q: '土之行迟月行疾，不分前后极难言', go: [1, 1, 2] },
    youq:  { at: '055-012', q: '此煞星不敢进前以克其金，是退而有情', go: [2, 1, -1] },
    fengs: { at: '055-012', q: '如或金星退遇火顺行，是退而逢其煞也', go: [2, -1, 1] },
    li:    { at: '055-012', q: '有退而有力者，有退而无力者', go: [2, -1, -1] }
  };
  var TI = [
    { t: '离太阳多远', w: '拖着星离开太阳，绕一圈，看它哪里藏、哪里停、哪里倒着走。', s: [0, 1, 'yong'] },
    { t: '谁在前头', w: '煞只伤得着前面的星。把煞从后头拖到主星前面去。', s: [1, 0, 0] },
    { t: '谁掉头', w: '火在后面追着金。点一颗星，它就掉头倒退。', s: [2, 1, 1] }
  ];
  var DUI = [['水', '火'], ['金', '木'], ['土', '月']];   // 煞、主
  /* 离日宫数 → 行态；v 快慢，只作示意 */
  function tai(n) { n = Math.abs(n); return n === 0 ? '伏' : n === 4 ? '留' : n === 6 ? '逆' : '迟'; }
  var V = [0, .95, .7, .38, 0, .2, -.5];
  function duan(s) {
    if (s[0] === 0) {
      var k = tai(s[1]), y = s[2] === 'yong';
      return k === '伏' ? { c: y ? -1 : 1, b: y ? '藏住了，帮不上忙' : '藏住了，不作灾', p: '和太阳同宫，光被盖住，看不见。' + (y ? '好星这时使不出力。' : '坏星这时也害不了人。'), j: ['fu', y ? 'fuy' : 'fus'] }
        : k === '留' ? { c: y ? 1 : -1, b: y ? '停住，福长久' : '停住，祸不休', p: '走到太阳的三合，脚步停了。停在实地，' + (y ? '好处一直在。' : '害处也一直在。') + '停在虚地，祸福都没有。', j: ['liu', y ? 'liuy' : 'lius'] }
        : k === '逆' ? { c: 0, b: '掉头倒退', p: '正对太阳，反着走。退是好是坏，看它退向谁，见「谁掉头」。', j: ['ni', 'tui'] }
        : { c: 0, b: '慢慢走', p: '不挨太阳，也不在三合和对宫，就是迟。脚印越密，走得越慢。', j: ['chi'].concat(y ? [] : 'jian') };
    }
    if (s[0] === 1) {
      var d = DUI[s[2]];
      if (s[2] === 2) return s[1] ? { c: -1, b: '月追进土里', p: '土本该算煞，可是土慢月快。月落在后头，自己会撞上去。', tong: 1, j: ['yuek'] }
        : { c: 1, b: '月在前，追不上', p: '这一对例外。月走得快，土再追也够不着，所以月宜在前。', j: ['yuetu', 'yuek'] };
      return s[1] ? { c: 1, b: '煞前主后', p: d[0] + '已经走到前面，伤不着后头的' + d[1] + '。', j: ['qian', s[2] ? 'jinmu' : 'shuihuo'] }
        : { c: -1, b: '煞在后面逼', p: d[0] + '克' + d[1] + '，又紧跟在' + d[1] + '身后，这种最重。', j: s[2] ? ['hou'] : ['hou', 'bi'] };
    }
    return s[1] > 0 ? s[2] > 0 ? { c: -1, b: '煞在后面逼', p: '两颗都顺着走，火一步步追近金。', j: ['hou'] }
      : { c: 1, b: '退得有情', p: '火自己掉头走开，不去克金。煞星倒退，反而是好事。', j: ['youq'] }
      : s[2] > 0 ? { c: -1, b: '退回去撞上煞', p: '金一倒退，正好撞进火里。主星倒退，就怕这一种。', j: ['fengs'] }
      : { c: 0, b: '书里没写', p: '两颗一齐退，这一段没有断语。', j: ['li'] };
  }

  function f(n) { return n.toFixed(1); }
  function P(c, d) { return '<path class="' + c + '" d="' + d + '"/>'; }
  var R = 94, CX = 180, CY = 125;
  function pt(deg, r) { var a = (deg - 90) * Math.PI / 180; return [CX + r * Math.cos(a), CY + r * Math.sin(a)]; }
  function arc(a, b, r) { var p = pt(a, r), q = pt(b, r); return 'M' + f(p[0]) + ' ' + f(p[1]) + 'A' + r + ' ' + r + ' 0 0 1 ' + f(q[0]) + ' ' + f(q[1]); }
  function xing(k, c) { return '<g class="xg wx-' + (window.GJT.GONG.午 === k ? '火' : k === '月' ? '水' : k) + '" data-x="' + c + '" role="button" tabindex="0" aria-label="' + k + '，' + (c === 'sha' ? '煞' : '主') + '"><g class="dou"><circle class="hit" r="34"/>' + (c === 'sha' ? P('zhao', 'M14 -12L118 -50V50L14 12Z') : '') + P('wei', 'M-26 -9H-40M-28 0H-56M-26 9H-40') + '<circle class="q" r="22"/><text>' + k + '</text><text class="n" y="40">' + (c === 'sha' ? '煞' : '主') + '</text></g></g>'; }

  function init(el, api) {
    var s = TI[0].s.slice(), deg = 30, built = '', moved = false, svg, held = false;
    el.innerHTML = '<div class="t-tabs"></div><p class="gt-wen"></p><div class="gt-stage"></div><div class="gt-jie" aria-live="polite"></div>';
    var $ = function (q) { return el.querySelector(q); }, $$ = function (q) { return [].slice.call(el.querySelectorAll(q)); };
    function build() {
      built = s[0] + '' + (s[0] === 1 ? s[2] : '');
      $('.t-tabs').innerHTML = api.tabs(TI.map(function (t) { return t.t; }), s[0], 'data-t');
      $('.gt-wen').textContent = TI[s[0]].w;
      var h;
      if (!s[0]) {
        h = P('quan', arc(0, 179.9, R) + arc(180, 359.9, R));
        for (var i = 0; i < 12; i++) { var a = pt(i * 30 + 15, R - 17), b = pt(i * 30 + 15, R + 17); h += P('ge', 'M' + f(a[0]) + ' ' + f(a[1]) + 'L' + f(b[0]) + ' ' + f(b[1])); }
        h += [['liu', 105, 135], ['liu', 225, 255], ['ni', 165, 195]].map(function (z) { return P('duan ' + z[0], arc(z[1], z[2], R)); }).join('');
        h += P('sanhe', 'M' + [0, 120, 240].map(function (d) { var p = pt(d, R - 24); return f(p[0]) + ' ' + f(p[1]); }).join('L') + 'Z');
        h += '<g transform="translate(180 31)"><circle class="ri-g" r="44"/><circle class="ri-g" r="30"/><circle class="ri" r="17"/><text class="ri-t">日</text></g>';
        h += '<text class="da" x="180" y="124"></text><g class="yin"></g><g class="ying"><circle class="yq" r="16"/></g><g class="xg dong" role="slider" tabindex="0" aria-label="星离太阳几宫" aria-valuemin="0" aria-valuemax="6"><g class="dou"><circle class="hit" r="30"/><circle class="q" r="17"/><text></text></g></g>';
      } else {
        var d = s[0] === 1 ? DUI[s[2]] : ['火', '金'];
        h = P('lu', 'M0 84H360M0 166H360') + P('lu-d', 'M-40 125H400') + xing(d[0], 'sha') + xing(d[1], 'zhu') + P('xiang', 'M318 40H342M335 33L342 40L335 47') + '<text class="qian" x="300" y="40">前</text>';
      }
      $('.gt-stage').innerHTML = '<svg class="t' + s[0] + (s[0] === 1 && s[2] === 2 ? ' tuyue' : '') + '" viewBox="0 0 360 250" role="group" aria-label="' + (s[0] ? '一前一后两颗星' : '太阳与星') + '">' + h + '</svg>' +
        '<div class="huan">' + (s[0] === 0 ? ['yong', 'sha'].map(function (k) { return '<button type="button" data-h="' + k + '">' + (k === 'yong' ? '用星' : '煞星') + '</button>'; }).join('') : s[0] === 1 ? DUI.map(function (d, i) { return '<button type="button" data-h="' + i + '">' + d.join('') + '</button>'; }).join('') : '') + '</div>';
      svg = $('svg');
      if (!moved) svg.classList.add('hint');
      if (!s[0]) bindQuan(); else if (s[0] === 1) bindLu(); else $$('.xg').forEach(function (g) {
        var go = function () { done(); var i = g.getAttribute('data-x') === 'zhu' ? 1 : 2; s[i] = -s[i]; draw(); };
        g.addEventListener('click', go); enter(g, go);
      });
    }
    function done() { moved = true; svg.classList.remove('hint'); }
    function enter(g, fn) { g.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); fn(); } }); }
    function gong(d) { var n = Math.round(d / 30) % 12; return n > 6 ? n - 12 : n; }
    function bindQuan() {
      var g = $('.dong');
      var mv = function (p) {
        if (Math.hypot(p.x - CX, p.y - CY) < 24) return;
        deg = (Math.atan2(p.y - CY, p.x - CX) * 180 / Math.PI + 450) % 360;
        var n = gong(deg); if (n !== s[1]) { s[1] = n; draw(); } else star();
      };
      api.drag(g, { start: function () { done(); held = true; svg.classList.add('na'); }, move: mv, end: function () { held = false; svg.classList.remove('na'); deg = (s[1] * 30 + 360) % 360; star(); } });
      g.addEventListener('keydown', function (e) { var d = { ArrowLeft: -1, ArrowRight: 1, Enter: 1, ' ': 1 }[e.key]; if (d) { e.preventDefault(); done(); deg = (s[1] * 30 + d * 30 + 360) % 360; s[1] = gong(deg); draw(); } });
    }
    /* 星、脚印与走动的影子 */
    function star() {
      var n = Math.abs(s[1]), v = V[n], p = pt(deg, R), h = '';
      $('.dong').style.transform = 'translate(' + f(p[0]) + 'px,' + f(p[1]) + 'px)';
      for (var i = 1; i < 8 && v; i++) { var q = pt(deg + (v > 0 ? 1 : -1) * (6 + Math.abs(v) * 9 * i), R); h += '<circle cx="' + f(q[0]) + '" cy="' + f(q[1]) + '" r="' + f(3.6 - i * .32) + '" opacity="' + f(1 - i * .11) + '"/>'; }
      $('.yin').innerHTML = h;
      var y = $('.ying'); y.style.setProperty('--a', f(deg) + 'deg'); y.style.setProperty('--b', f(deg - v * 42) + 'deg');
      y.setAttribute('class', 'ying' + (v ? '' : ' ting'));
    }
    function bindLu() {
      var g = $('[data-x="sha"]'), x0;
      api.drag(g, {
        start: function (p) { done(); x0 = p.x - (s[1] ? 268 : 84); held = true; g.classList.add('na'); },
        move: function (p) { var x = Math.max(34, Math.min(326, p.x - x0)); g.style.transform = 'translate(' + f(x) + 'px,125px)'; var q = x > (s[1] ? 168 : 184) ? 1 : 0; if (q !== s[1]) { s[1] = q; draw(); } },
        end: function () { held = false; g.classList.remove('na'); draw(); }
      });
      enter(g, function () { done(); s[1] = s[1] ? 0 : 1; draw(); });
      var z = $('[data-x="zhu"]'); z.removeAttribute('role'); z.removeAttribute('tabindex');
    }
    function draw() {
      if (built !== s[0] + '' + (s[0] === 1 ? s[2] : '')) { build(); svg.getBoundingClientRect(); }
      var D = duan(s), c = D.c > 0 ? 'hao' : D.c < 0 ? 'huai' : '';
      if (!s[0]) {
        var k = tai(s[1]), g = $('.dong');
        if (!held) deg = (s[1] * 30 + 360) % 360;
        g.setAttribute('class', 'xg dong ' + s[2] + (k === '伏' ? ' cang' : ''));
        g.querySelector('text').textContent = s[2] === 'yong' ? '用' : '煞';
        g.setAttribute('aria-valuenow', Math.abs(s[1])); g.setAttribute('aria-valuetext', k);
        var t = $('.da'); t.textContent = k; t.setAttribute('class', 'da ' + c);
        $$('.duan.liu').forEach(function (e) { e.classList.toggle('on', k === '留'); }); $('.duan.ni').classList.toggle('on', k === '逆');
        $('.sanhe').classList.toggle('on', k === '留');
        star();
      } else {
        var sha = $('[data-x="sha"]'), zhu = $('[data-x="zhu"]');
        if (s[0] === 1) { if (!held) sha.style.transform = 'translate(' + (s[1] ? 268 : 84) + 'px,125px)'; zhu.style.transform = 'translate(' + (s[1] ? 116 : 226) + 'px,125px)'; }
        else {
          sha.style.transform = 'translate(' + (s[1] < 0 && s[2] > 0 ? 128 : s[2] < 0 ? 96 : 104) + 'px,125px)'; zhu.style.transform = 'translate(' + (s[1] < 0 && s[2] > 0 ? 176 : s[1] < 0 ? 226 : 244) + 'px,125px)';
          sha.classList.toggle('tui', s[2] < 0); zhu.classList.toggle('tui', s[1] < 0);
        }
        zhu.classList.toggle('shou', D.c < 0); zhu.classList.toggle('an', D.c > 0);
      }
      $$('.huan button').forEach(function (b) { b.setAttribute('aria-pressed', String(s[2]) === b.dataset.h); });
      $('.gt-jie').innerHTML = '<b class="' + (D.c > 0 ? 'good' : D.c < 0 ? 'bad' : 'dim') + '">' + D.b + '</b><p>' + D.p + (D.tong ? '<span class="gt-tong">通用</span>' : '') + '</p>';
      api.light(D.j);
    }
    el.addEventListener('click', function (ev) {
      var t = ev.target.closest('[data-t]'), h = ev.target.closest('[data-h]');
      if (t) { s = TI[+t.dataset.t].s.slice(); draw(); $('[data-t="' + s[0] + '"]').focus({ preventScroll: true }); }
      else if (h) { done(); var v = h.dataset.h; if (s[0]) s = [1, 0, +v]; else s[2] = v; draw(); $('[data-h="' + v + '"]').focus({ preventScroll: true }); }
    });
    draw();
    return { go: function (v) { moved = true; s = v.slice(); draw(); svg.classList.remove('hint'); } };
  }

  function test(ok) {
    var all = [], i;
    for (i = -5; i < 7; i++) ['yong', 'sha'].forEach(function (k) { all.push([0, i, k]); });
    [0, 1].forEach(function (q) { [0, 1, 2].forEach(function (d) { all.push([1, q, d]); }); });
    [1, -1].forEach(function (a) { [1, -1].forEach(function (b) { all.push([2, a, b]); }); });
    all.forEach(function (s) { var D = duan(s); ok(D.b && D.j.length && D.j.every(function (k) { return ju[k]; }), s + ' 无断'); });
    ok(tai(0) === '伏' && tai(4) === '留' && tai(-4) === '留' && tai(6) === '逆' && [1, 2, 3, 5].every(function (n) { return tai(n) === '迟' && V[n] > 0; }) && V[6] < 0 && !V[4], '四态');
    DUI.slice(0, 2).forEach(function (d) { ok(window.GJT.KE[d[0]] === d[1], d + ' 相克'); });
    Object.keys(ju).forEach(function (k) { ok(duan(ju[k].go).j.indexOf(k) >= 0, k + ' 去处不点亮本句'); });
  }
  window.GJT.def('055', { zhi: '星离太阳多远，就有伏有留有退，力道跟着变。', ju: ju, init: init, test: test });
})();
