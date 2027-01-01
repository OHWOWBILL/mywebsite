/* 054 流星克应论 · 命里原守的星是架上的钟，流年的星来敲。同一种才应声。
   命主土：火生土是恩，木克土是难，与书中所举相合。
   s = { t, liu 来敲的星, gua 架上挂着的钟, yue 月支, lai 题 2 里添进来的 } */
(function () {
  'use strict';
  var YUE = '寅卯辰巳午未申酉戌亥子丑', YING = { 火: '寅午戌巳', 木: '亥卯未寅' }, ZHI = { 火: '午', 木: '卯' };
  var ju = {
    ji:   { at: '054-003', q: '原守有吉，而流星亦吉，则能成其吉也', go: { t: 0, liu: '火', gua: '木' } },
    xiong:{ at: '054-003', q: '原守有凶，而流星亦凶，则能成其凶也', go: { t: 0, liu: '木', gua: '火' } },
    huo:  { at: '054-003', q: '必原守身命限有火，然后有火成吉', go: { t: 0, liu: '火', gua: '火' } },
    mu:   { at: '054-003', q: '必原守身命限有木，然后流木成凶', go: { t: 0, liu: '木', gua: '火木' } },
    wu:   { at: '054-003', q: '夏令火旺，午月为火值事，则主大吉', go: { t: 1, liu: '火', yue: '午' } },
    mao:  { at: '054-003', q: '春令木旺，卯月为木值事，则主大凶', go: { t: 1, liu: '木', yue: '卯' } },
    yingm:{ at: '054-001', q: '木星应亥卯未寅年月日时', go: { t: 1, liu: '木', yue: '亥' } },
    yingh:{ at: '054-001', q: '火星应寅午戌巳年月日时', go: { t: 1, liu: '火', yue: '戌' } },
    chen: { at: '054-003', q: '如命立于辰，火罗为难，流年火罗来到此固为凶', go: { t: 2, lai: '' } },
    dong: { at: '054-003', q: '然当生或在冬月夜生。此火有用反得财', go: { t: 2, lai: '夜' } },
    shui: { at: '054-003', q: '更当生罗，被水孛所制，是以流年无凶也', go: { t: 2, lai: '水' } }
  };
  var T = [
    { t: '敲得响吗', w: '架上是命里原有的星。把流火、流木先后拖上去敲，看响不响。', s: { liu: '', gua: '火', yue: '', lai: '' } },
    { t: '哪个月响', w: '拖圆点走过十二个月，看哪个月最响。再换流木敲一遍。', s: { liu: '火', gua: '火木', yue: '丑', lai: '' } },
    { t: '凶的能不响', w: '命在辰属金，火是对头，正敲得凶。拖冬夜或水过去。', s: { liu: '火', gua: '火', yue: '', lai: '' } }
  ];
  /* v 响度 0–3，c 吉凶 */
  function duan(s) {
    var h = s.liu === '火';
    if (s.t === 0) {
      if (!s.liu) return { v: 0, c: 0, b: '流星还没到', p: '火是这个命的恩星，木是难星。架上只挂着火钟，木钟搁在地上，命里原来没有它。', j: ['ji'] };
      if (s.gua.indexOf(s.liu) >= 0) return h ? { v: 2, c: 1, b: '应声，成吉', p: '命里原有火，流火一到就应。恩遇着恩，吉事才成。', j: ['huo'] }
        : { v: 2, c: -1, b: '应声，成凶', p: '命里原有木，流木一到就应。难遇着难，凶事也成。', j: ['mu'] };
      return h ? { v: 0, c: 0, b: '不响，吉不成', p: '火钟摘下来了。流年再好，命里没有可应的，福只从眼前过。', j: ['ji'] }
        : { v: 0, c: 0, b: '不响，凶不成', p: '命里原来没有木，流木敲了个空。把地上的木钟挂上去，再敲一次。', j: ['xiong'] };
    }
    if (s.t === 1) {
      var z = s.yue === ZHI[s.liu], y = YING[s.liu].indexOf(s.yue) >= 0;
      return z ? { v: 3, c: h ? 1 : -1, b: s.yue + '月' + (h ? '，大吉' : '，大凶'), p: (h ? '夏天火旺，午月火当值' : '春天木旺，卯月木当值') + '，这一声最响。', j: [h ? 'wu' : 'mao'] }
        : y ? { v: 2, c: h ? 1 : -1, b: s.yue + '月应', p: (h ? '寅午戌是火的三合，巳也属火' : '亥卯未是木的三合，寅也属木') + '，逢这四个月会应。年、日、时照此看。', j: [h ? 'yingh' : 'yingm'] }
        : { v: 0, c: 0, b: '还没到时候', p: '星来了，命里也有，可是' + s.yue + '月不是' + s.liu + '的月份。', j: [h ? 'yingh' : 'yingm'] };
    }
    return s.lai === '夜' ? { v: 2, c: 1, b: '冬夜用得着火', p: '生在冬月夜里，正缺这把火。声音照响，凶的变成了财。', j: ['dong'] }
      : s.lai === '水' ? { v: 0, c: 0, b: '钟被水按住', p: '命里原有的罗早被水孛制住，流年来敲也发不出声，所以无凶。', j: ['shui'] }
      : { v: 2, c: -1, b: '应声，成凶', p: '火克金。原有火，流年又来火，照前面的道理该凶。看看有没有例外。', j: ['chen'] };
  }

  function P(c, d) { return '<path class="' + c + '" d="' + d + '"/>'; }
  function zhong(k, x, k2) {
    return '<g class="gou" transform="translate(' + x + ' 34)">' + P('sheng-z', 'M0 0V12M-5 12a5 5 0 0 0 10 0') + '</g><g class="zhong wx-' + k + '" data-z="' + k + '"' + (k2 ? '' : ' role="button" tabindex="0" aria-label="' + k + '钟，挂上或摘下"') + ' style="--x:' + x + 'px"><g class="yao"><rect class="hit" x="-38" y="-16" width="76" height="92"/>' +
      P('ting', 'M-6 8V-4A6 6 0 0 1 6 -4V8') + P('shen', 'M-20 8H20L31 68Q0 55 -31 68Z') + P('ru', 'M-22 20H22M-25 51Q0 44 25 51') +
      '<text y="36">' + k + '</text>' + P('shui', 'M-27 46Q-13 40 0 46T27 46L31 68Q0 55 -31 68Z') + '</g></g>';
  }
  function bo(x) { return '<g class="bo" transform="translate(' + x + ' 80)">' + [46, 62, 78].map(function (r, i) { var a = r * .8, b = r * .6; return P('b' + i, 'M' + a + ' ' + -b + 'A' + r + ' ' + r + ' 0 0 1 ' + a + ' ' + b + 'M' + -a + ' ' + -b + 'A' + r + ' ' + r + ' 0 0 0 ' + -a + ' ' + b); }).join('') + '</g>'; }
  function liu(k, n) { return '<g class="liu wx-' + k + '" data-l="' + k + '" role="button" tabindex="0" aria-label="流' + k + '"><g class="dou">' + P('wei', 'M12 -12L44 -30M17 -3L52 -14M5 -17L32 -38') + '<circle class="q" r="16"/><circle class="hit" r="30"/><text>' + k + '</text><text class="n" y="30">' + n + '</text></g></g>'; }
  var JIA = P('jia', 'M76 34H344M90 34V190M330 34V190M80 190H100M320 190H340') + P('jia x', 'M70 28H350');
  var LAI = { 夜: P('yue', 'M6 -16A17 17 0 1 0 15 9A14 14 0 0 1 6 -16Z') + P('xue', 'M14 -17V-9M10 -15L18 -11M18 -15L10 -11'), 水: P('di', 'M0 -19C10 -5 14 1 14 7A14 14 0 0 1 -14 7C-14 1 -10 -5 0 -19Z') };

  function init(el, api) {
    var s = Object.assign({ t: 0 }, T[0].s), built = -1, moved = false, svg, held = '';
    el.innerHTML = '<div class="t-tabs"></div><p class="gt-wen"></p><div class="gt-stage"></div><div class="gt-jie" aria-live="polite"></div>';
    var $ = function (q) { return el.querySelector(q); }, $$ = function (q) { return [].slice.call(el.querySelectorAll(q)); };
    var HX = { 火: 154, 木: 264 };
    function mx(i) { return 21 + i * 29; }
    function build() {
      built = s.t;
      $('.t-tabs').innerHTML = api.tabs(T.map(function (t) { return t.t; }), s.t, 'data-t');
      $('.gt-wen').textContent = T[s.t].w;
      var h = s.t === 0 ? JIA + bo(HX.火) + bo(HX.木) + zhong('火', HX.火) + zhong('木', HX.木) + liu('火', '流火') + liu('木', '流木')
        : s.t === 1 ? JIA + bo(HX.火) + bo(HX.木) + zhong('火', HX.火, 1) + zhong('木', HX.木, 1) + liu('火', '流火') + liu('木', '流木') +
          '<g class="zhou" role="slider" tabindex="0" aria-label="月" aria-valuemin="1" aria-valuemax="12"><rect class="hit" x="0" y="188" width="360" height="52"/>' + P('xian', 'M21 204H340') +
          YUE.split('').map(function (z, i) { return '<path class="gao" data-i="' + i + '" d="M' + mx(i) + ' 204v-1"/><text data-y="' + z + '" x="' + mx(i) + '" y="225">' + z + '</text>'; }).join('') + '<circle class="ba" cy="204" r="9"/></g>'
        : JIA + bo(210) + zhong('火', 210, 1) + liu('火', '流火') + Object.keys(LAI).map(function (k) { return '<g class="lai" data-k="' + k + '" role="button" tabindex="0" aria-label="' + (k === '夜' ? '冬夜生' : '水孛') + '"><g class="dou"><circle class="hit" r="30"/>' + LAI[k] + '<text class="n" y="30">' + (k === '夜' ? '冬夜' : '水孛') + '</text></g></g>'; }).join('');
      $('.gt-stage').innerHTML = '<svg class="t' + s.t + '" viewBox="0 0 360 240" role="group" aria-label="钟架">' + P('tian', 'M0 0H360V240H0Z') + h + '</svg>';
      svg = $('svg');
      if (!moved) svg.classList.add('hint');
      $$('.liu').forEach(s.t === 2 ? function () {} : bindLiu);
      if (s.t === 0) $$('.zhong').forEach(bindZhong);
      if (s.t === 1) bindYue();
      $$('.lai').forEach(bindLai);
    }
    function done() { moved = true; svg.classList.remove('hint'); }
    function key(g, f) { g.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); done(); f(); draw(); } }); }
    function posLiu(k) {
      if (s.t === 2) return [146, 128];
      if (s.liu === k) return [HX[k] - 58, 122];
      return [40, s.t === 1 ? 78 : k === '火' ? 84 : 184];
    }
    function free(g, home, on, tap) {
      var p0, q0, far;
      api.drag(g, {
        start: function (p) { done(); p0 = p; q0 = home(); far = 0; held = g; g.classList.add('na'); },
        move: function (p) {
          var x = q0[0] + p.x - p0.x, y = q0[1] + p.y - p0.y; far = Math.max(far, Math.abs(p.x - p0.x) + Math.abs(p.y - p0.y));
          g.style.transform = 'translate(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px)';
          if (far > 6) { on(x, y); draw(); }
        },
        end: function () { held = ''; g.classList.remove('na'); if (far < 7) tap(); draw(); }
      });
      key(g, tap);
    }
    function bindLiu(g) {
      var k = g.getAttribute('data-l'), tap = function () { s.liu = s.liu === k && s.t === 0 ? '' : k; };
      free(g, function () { return posLiu(k); }, function (x) { if (s.t === 1) { if (x > 84) s.liu = k; } else if (x > 84) s.liu = k; else if (s.liu === k) s.liu = ''; }, tap);
    }
    function bindZhong(g) {
      var k = g.getAttribute('data-z'), on = function (v) { s.gua = ['火', '木'].filter(function (z) { return z === k ? v : s.gua.indexOf(z) >= 0; }).join(''); };
      free(g, function () { return [HX[k], s.gua.indexOf(k) >= 0 ? 50 : 150]; }, function (x, y) { on(y < 100); }, function () { on(s.gua.indexOf(k) < 0); });
    }
    function bindYue() {
      var z = $('.zhou'), mv = function (p) { done(); var i = Math.max(0, Math.min(11, Math.round((p.x - 21) / 29))); if (YUE[i] !== s.yue) { s.yue = YUE[i]; draw(); } };
      api.drag(z, { start: mv, move: mv });
      z.addEventListener('keydown', function (e) { var d = { ArrowLeft: 11, ArrowRight: 1, Enter: 1 }[e.key]; if (d) { e.preventDefault(); done(); s.yue = YUE[(YUE.indexOf(s.yue) + d) % 12]; draw(); } });
    }
    function posLai(k) { return s.lai === k ? [290, 96] : [k === '夜' ? 148 : 272, 198]; }
    function bindLai(g) {
      var k = g.getAttribute('data-k');
      free(g, function () { return posLai(k); }, function (x, y) { s.lai = y < 158 ? k : s.lai === k ? '' : s.lai; }, function () { s.lai = s.lai === k ? '' : k; });
    }
    function draw() {
      if (built !== s.t) { build(); svg.getBoundingClientRect(); }
      var R = duan(s), c = R.c > 0 ? 'hao' : R.c < 0 ? 'huai' : '', hit = s.t === 2 ? '火' : s.liu;
      $$('.zhong').forEach(function (g, i) {
        var k = g.getAttribute('data-z'), up = s.gua.indexOf(k) >= 0, xiang = up && k === hit && R.v > 0;
        g.classList.toggle('di-shang', !up); g.classList.toggle('xiang', xiang);
        g.classList.toggle('men', s.lai === '水');
        if (held !== g) g.style.transform = 'translate(' + (s.t === 2 ? 210 : HX[k]) + 'px,' + (up ? 50 : 150) + 'px)';
        $$('.bo')[i].setAttribute('class', 'bo v' + (xiang ? R.v : 0) + ' ' + c);
      });
      $$('.liu').forEach(function (g) {
        var k = g.getAttribute('data-l'), q = posLiu(k);
        g.classList.toggle('dao', s.t === 2 || s.liu === k);
        if (held !== g) g.style.transform = 'translate(' + q[0] + 'px,' + q[1] + 'px)';
      });
      $$('.lai').forEach(function (g) { var q = posLai(g.getAttribute('data-k')); if (held !== g) g.style.transform = 'translate(' + q[0] + 'px,' + q[1] + 'px)'; });
      svg.classList.toggle('ye', s.lai === '夜');
      if (s.t === 1) {
        var n = YUE.indexOf(s.yue), z = $('.zhou');
        z.setAttribute('aria-valuenow', n + 1); z.setAttribute('aria-valuetext', s.yue + '月');
        $('.ba').style.transform = 'translateX(' + mx(n) + 'px)';
        $$('.gao').forEach(function (g, i) { var v = duan({ t: 1, liu: s.liu, yue: YUE[i] }).v; g.style.transform = 'scaleY(' + [0, 0, 13, 27][v] + ')'; g.setAttribute('class', 'gao ' + (s.liu === '火' ? 'hao' : 'huai')); });
        $$('[data-y]').forEach(function (g) { g.classList.toggle('on', g.getAttribute('data-y') === s.yue); });
      }
      $('.gt-jie').innerHTML = '<b class="' + (R.c > 0 ? 'good' : R.c < 0 ? 'bad' : 'dim') + '">' + R.b + '</b><p>' + R.p + '</p>';
      api.light(R.j);
    }
    el.addEventListener('click', function (ev) {
      var t = ev.target.closest('[data-t]');
      if (t) { s = Object.assign({ t: +t.dataset.t }, T[+t.dataset.t].s); draw(); $('[data-t="' + s.t + '"]').focus({ preventScroll: true }); }
    });
    draw();
    return { go: function (v) { moved = true; s = Object.assign({}, T[v.t].s, v); draw(); svg.classList.remove('hint'); } };
  }

  function test(ok, text) {
    var G = window.GJT;
    ok(G.SHENG['火'] === '土' && G.KE['木'] === '土', '土命火恩木难');
    ['火', '木'].forEach(function (k) {
      var c = YING[k].split(''), i = G.ZHI.indexOf(ZHI[k]);
      ok([0, 4, 8].every(function (d) { return c.indexOf(G.ZHI[(i + d) % 12]) >= 0; }) && c.every(function (z) { return G.ZWX[z] === k || [i, (i + 4) % 12, (i + 8) % 12].indexOf(G.ZHI.indexOf(z)) >= 0; }), k + ' 应支');
      ok(text['054-001'].indexOf(k + '星应' + YING[k]) >= 0, k + ' 应支与原文');
      YUE.split('').forEach(function (y) { var R = duan({ t: 1, liu: k, yue: y }); ok(R.v === (y === ZHI[k] ? 3 : YING[k].indexOf(y) >= 0 ? 2 : 0), k + y + ' 响度'); });
      ['', '火', '木', '火木'].forEach(function (g) { ok((duan({ t: 0, liu: k, gua: g }).v > 0) === (g.indexOf(k) >= 0), k + '敲' + g); });
    });
    Object.keys(ju).forEach(function (k) { ok(duan(Object.assign({}, T[ju[k].go.t].s, ju[k].go)).j.indexOf(k) >= 0, k + ' 去处不点亮本句'); });
  }
  window.GJT.def('054', { zhi: '流年的星来敲钟，命里有同一口，才敲得响。', ju: ju, init: init, test: test });
})();
