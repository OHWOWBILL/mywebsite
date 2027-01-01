/* 080 天地干支暗藏总诀、081 又论节气 · 一个月里轮流当令
   点一个月支，拖针到某一日。上带 080，下带 081（一节作十五日），两诀说法不同的日子，中间标红。
   日数照诀文抄，短的溢的都不补。 */
(function () {
  'use strict';
  var G = window.GJT, ZHI = G.ZHI;
  var JQ = ['立春', '雨水', '惊蛰', '春分', '清明', '谷雨', '立夏', '小满', '芒种', '夏至', '小暑', '大暑', '立秋', '处暑', '白露', '秋分', '寒露', '霜降', '立冬', '小雪', '大雪', '冬至', '小寒', '大寒'];
  var NUM = ['', '一', '二', '三', '四', '五', '六', '七', '八', '九', '十'];
  function han(n) { return n <= 10 ? NUM[n] : n < 20 ? '十' + NUM[n - 10] : NUM[Math.floor(n / 10)] + '十' + NUM[n % 10]; }

  /* 080 各支藏干日数，次序照诀文。0 是「余」，算到三十日 */
  var CANG = { 子: '壬10 癸20', 丑: '癸9 辛3 己0', 寅: '戊7 丙7 甲16', 卯: '甲10 乙20', 辰: '乙9 癸3 戊0', 巳: '庚9 丙16 戊5', 午: '丙10 丁10 己9', 未: '丁9 乙3 己0', 申: '己7 戊3 壬3 庚17', 酉: '庚10 辛20', 戌: '辛9 丁3 戊0', 亥: '戊7 甲5 壬0' };
  /* 081 一节一格：干+日数；「-」是书里没说的日子，0 是说了归谁、没说几日。寅月两节连写 */
  var YONG = {
    立春: '丙23 甲0', 惊蛰: '-15', 春分: '乙0', 清明: '乙10 癸8', 谷雨: '戊0', 立夏: '戊0', 小满: '-5 丙10', 芒种: '己7 -8', 夏至: '丙丁0',
    小暑: '丁10 乙3 己3', 大暑: '己15', 立秋: '壬10 -5', 处暑: '庚15', 白露: '庚7 辛8', 秋分: '-15', 寒露: '辛7 丁8', 霜降: '己15',
    立冬: '癸7 壬8', 小雪: '-15', 大雪: '壬7 -8', 冬至: '癸0', 小寒: '癸7 辛8', 大寒: '己10 -5' };
  var ZHU = { 午: '上诀三项合二十九日，少一日，照书。', 辰: '下诀癸水八日，比清明一节多出三日，照书。', 未: '下诀小暑三项合十六日，多一日，照书。' };
  function cang(z) {
    var a = 0, o = CANG[z].split(' ').map(function (s) { var n = +s.slice(1), yu = !n; if (yu) n = 30 - a; var r = { g: s[0], a: a, n: n, l: yu ? '余' : han(n) + '日' }; a += n; return r; });
    if (a < 30) o.push({ g: '', a: a, n: 30 - a });
    return o;
  }
  function yong(z) {
    var m = (ZHI.indexOf(z) + 10) % 12, o = [];
    (m ? [0, 1] : [0]).forEach(function (i) {
      var end = m ? 15 : 30, a = 0;
      YONG[JQ[m * 2 + i]].split(' ').forEach(function (x) {
        var k = /^(\D+)(\d+)$/.exec(x), w = Math.min(+k[2] || end, end - a);   // 多出一节的日子只画到节尽
        o.push({ g: k[1] === '-' ? '' : k[1], a: i * 15 + a, n: w, l: k[1] === '-' ? '' : +k[2] ? han(+k[2]) + '日' : k[1] === '甲' ? '余' : '' }); a += w;
      });
    });
    return o;
  }
  function pick(segs, d) { return segs.filter(function (s) { return d > s.a && d <= s.a + s.n; })[0].g; }
  function he(a, b) { return !a || !b ? '' : b.indexOf(a) >= 0 ? 'he' : 'bu'; }

  var ju = {}, J0 = {}, J1 = {};
  [['子', '002', '假如子上十日壬，中旬下旬方是癸'], ['丑', '003', '丑宫九日癸之余，除却三辛皆属己'], ['寅', '004', '寅宫戊丙各七朝，十六甲木方堪器'], ['卯', '005', '卯宫阳木朝初旬，中下两旬阴木是'],
    ['辰', '006', '三月九朝尤是乙，三日癸库余戊奇'], ['巳', '007', '初夏九日生庚金，十六丙火五戊时'], ['午', '008', '午宫阳火属上旬，丁火十日九日己'], ['未', '009', '未宫九日丁火明，三朝是乙余是己'],
    ['申', '010', '孟秋己七戊三朝，三壬十七庚金备'], ['酉', '011', '酉宫还有十日庚，二十辛金属旺地'], ['戌', '012', '戌宫九日辛金胜，三丁十八戊土具'], ['亥', '013', '亥宫七戊五日甲，余皆壬旺君须记']
  ].forEach(function (x) { J0[x[0]] = 'c' + x[0]; ju['c' + x[0]] = { at: '080-' + x[1], q: x[2], go: [x[0], 5] }; });
  [['001', '立春念三丙火用，余日甲木旺提纲', '立春 雨水'], ['002', '惊蛰乙木未用事，春分乙木正相当', '惊蛰 春分'], ['003', '清明乙木十日管，后来八日癸水洋', '清明'], ['004', '谷雨前三戊土盛，其中土旺要消详', '谷雨'],
    ['005', '立夏又伏戊土取，小满过五丙火光', '立夏 小满'], ['006', '芒种己土相当好，中停七日土高强', '芒种'], ['007', '夏至阴生阳极利，丙丁火旺有主张', '夏至'], ['008', '小暑十日丁火旺，后来三日乙木芳', '小暑'],
    ['009', '己土三日威风胜，大暑十五己土黄', '大暑'], ['010', '立秋十日壬水涨，处暑十五庚金良', '立秋 处暑'], ['011', '白露七日庚金旺，八日辛兮福独行', '白露'], ['012', '寒露七日辛金管，八日丁火又来临', '寒露'],
    ['013', '霜降己土十五日，其中杂气取无妨', '霜降'], ['014', '立冬七日癸水旺，壬水八日更流忙', '立冬'], ['015', '大雪七日壬水管，冬至癸水更潺江', '大雪 冬至'], ['016', '小寒七日癸水养，八日辛金丑库藏', '小寒'], ['017', '大寒十日己土旺，术者精究仔细详', '大寒']
  ].forEach(function (x) {
    x[2].split(' ').forEach(function (t, i) { J1[t] = 'j' + x[0]; if (!i) { var n = JQ.indexOf(t); ju['j' + x[0]] = { at: '081-' + x[0], q: x[1], go: [ZHI[(Math.floor(n / 2) + 2) % 12], n % 2 * 15 + 5] }; } });
  });

  /* viewBox 360×282 */
  var X0 = 10, W = 340, YA = 126, YB = 186, H = 36;
  function X(d) { return X0 + d / 30 * W; }
  function f(n) { return n.toFixed(1); }

  function init(el, api) {
    var s = { z: api.slug === '081' ? '戌' : '子', d: api.slug === '081' ? 11 : 6 }, old = '', A, B;
    var h = '';
    for (var i = 0; i < 12; i++) {
      var z = ZHI[(i + 2) % 12], x = 30 + i % 6 * 60, y = 20 + Math.floor(i / 6) * 42;
      h += '<g class="yl-zhi wx-' + G.ZWX[z] + '" data-z="' + z + '" role="button" tabindex="0" aria-label="' + z + '月"><rect x="' + (x - 29) + '" y="' + (y - 20) + '" width="58" height="40" rx="6"/><text x="' + x + '" y="' + y + '">' + z + '</text></g>';
    }
    h += '<g class="yl-dai" role="slider" tabindex="0" aria-label="月中第几日" aria-valuemin="1" aria-valuemax="30"><rect class="yl-hit" x="0" y="98" width="360" height="184"/><g class="yl-zhen"><path class="xian" d="M0 ' + YA + 'V246"/></g><g class="yl-duan"></g><text class="yl-ming" x="350" y="102">上 080，下 081</text>' +
      '<g class="yl-zhen"><path class="jian" d="M-5 ' + YA + 'h10l-5 7zM-5 ' + (YB + H) + 'h10l-5 -7z"/><g class="yl-dou"><path class="xian" d="M0 240V246"/><circle cy="251" r="9"/></g><text y="273"></text></g></g>';
    el.innerHTML = '<p class="gt-wen">点一个月支，再拖针，看那天轮到哪个字。</p><div class="gt-stage"><svg viewBox="0 0 360 282" role="group" aria-label="月令分日">' + h + '</svg></div><div class="gt-jie" aria-live="polite"></div>';
    var $ = function (q) { return el.querySelector(q); }, $$ = function (q) { return [].slice.call(el.querySelectorAll(q)); }, dai = $('.yl-dai'), svg = $('svg');
    svg.classList.add('hint');

    function bar(segs, y, k) {
      return segs.map(function (c) {
        var x = X(c.a) + .8, w = c.n / 30 * W - 1.6, m = x + w / 2;
        return '<g class="yl-seg' + (c.g ? ' wx-' + G.GWX[c.g[0]] : ' kong') + '" data-b="' + k + '" data-a="' + c.a + '" data-n="' + c.n + '"><rect x="' + f(x) + '" y="' + y + '" width="' + f(w) + '" height="' + H + '" rx="3"/><text class="g" x="' + f(m) + '" y="' + (y + H / 2) + '">' + (c.g || (w > 50 ? '书未言' : '')) + '</text>' +
          (c.l ? '<text class="n" x="' + f(m) + '" y="' + (k ? y + H + 11 : y - 10) + '">' + c.l + '</text>' : '') + '</g>';
      }).join('');
    }
    function yue() {
      A = cang(s.z); B = yong(s.z);
      var m = (ZHI.indexOf(s.z) + 10) % 12, o = bar(A, YA, 0) + bar(B, YB, 1);
      for (var d = 1, from = 0, k0 = ''; d <= 31; d++) {   // 中间一道：不合处标红
        var k = d > 30 ? 'x' : he(pick(A, d), pick(B, d));
        if (k !== k0) { if (k0 === 'bu') { var w = X(d - 1) - X(from); o += '<rect class="yl-bu" x="' + f(X(from) + .8) + '" y="' + (YA + H + 3) + '" width="' + f(w - 1.6) + '" height="18" rx="3"/>' + (w > 30 ? '<text class="yl-but" x="' + f(X(from) + w / 2) + '" y="' + (YA + H + 12.5) + '">不合</text>' : ''); } from = d - 1; k0 = k; }
      }
      $('.yl-duan').innerHTML = o;
      $$('.yl-zhi').forEach(function (e) { var on = e.getAttribute('data-z') === s.z; e.classList.toggle('on', on); e.setAttribute('aria-pressed', on); });
      return m;
    }
    function draw() {
      if (old !== s.z) { yue(); old = s.z; }
      var m = (ZHI.indexOf(s.z) + 10) % 12, t = JQ[m * 2 + (s.d > 15 ? 1 : 0)], a = pick(A, s.d), b = pick(B, s.d), k = he(a, b), x = X(s.d - .5);
      $$('.yl-zhen').forEach(function (e) { e.setAttribute('transform', 'translate(' + f(x) + ' 0)'); });
      var lab = $('.yl-zhen text'); lab.textContent = '第' + han(s.d) + '日'; lab.setAttribute('x', f(Math.max(0, 32 - x) - Math.max(0, x - 328)));
      dai.setAttribute('aria-valuenow', s.d); dai.setAttribute('aria-valuetext', lab.textContent);
      $$('.yl-seg').forEach(function (e) { var p = +e.getAttribute('data-a'), n = +e.getAttribute('data-n'); e.classList.toggle('on', s.d > p && s.d <= p + n); });
      var wx = function (g) { return g + G.GWX[g[0]]; };
      var b0 = a && b ? k === 'he' ? '两诀都归' + wx(a) : '上诀归' + wx(a) + '，下诀归' + wx(b) : a ? wx(a) + '当令' : b ? '下诀归' + wx(b) : '书未言';
      var p = s.z + '月第' + han(s.d) + '日，约在' + t + '。' + (k === 'he' ? '生在这一天，就拿' + a + '论月令。' : k === 'bu' ? '同一天两首诀说法不同，两说并存。' : a ? '下诀没说这一天归谁。' : '上诀没说这一天归谁。') + (ZHU[s.z] || '');
      $('.gt-jie').innerHTML = '<b>' + b0 + '</b><p>' + p + '<span class="gt-tong">一节约作十五日</span></p>';
      var j = [J0[s.z], J1[t]].filter(Boolean);
      if (api.slug === '081') j.reverse();
      if (j.join() !== draw.j) { draw.j = j.join(); api.light(j); }
    }
    function set(z, d) { s.z = z; s.d = Math.max(1, Math.min(30, d)); svg.classList.remove('hint'); draw(); }
    var mv = function (p) { var d = Math.max(1, Math.min(30, Math.ceil((p.x - X0) / W * 30))); if (d !== s.d) set(s.z, d); };
    api.drag(dai, { start: mv, move: mv });
    el.addEventListener('click', function (ev) { var t = ev.target.closest('[data-z]'); if (t) set(t.getAttribute('data-z'), s.d); });
    svg.addEventListener('keydown', function (ev) {
      var t = ev.target.closest('[data-z]');
      if (t && (ev.key === 'Enter' || ev.key === ' ')) { ev.preventDefault(); set(t.getAttribute('data-z'), s.d); }
      if (ev.target === dai && /^Arrow(Left|Right)$/.test(ev.key)) { ev.preventDefault(); set(s.z, s.d + (ev.key === 'ArrowLeft' ? -1 : 1)); }
    });
    draw();
    return { go: function (v) { set(v[0], v[1]); } };
  }

  function test(ok, text) {
    ZHI.split('').forEach(function (z) {
      var A = cang(z), B = yong(z), sum = A.reduce(function (a, c) { return a + (c.g ? c.n : 0); }, 0), line = text[ju[J0[z]].at];
      ok(sum === (z === '午' ? 29 : 30), z + ' 日数 ' + sum);
      A.forEach(function (c) { ok(!c.g || line.indexOf(c.g) >= 0 || z === '卯' || z === '午' && c.g === '丙', z + ' 诀中无' + c.g); });
      [A, B].forEach(function (S) { var a = 0; S.forEach(function (c) { ok(c.a === a && c.n > 0, z + ' 段不相接'); a += c.n; }); ok(a === 30, z + ' 未满三十日'); });
    });
    JQ.forEach(function (t) {
      ok(YONG[t] || t === '雨水', t + ' 无用事'); ok(J1[t] || /秋分|小雪/.test(t), t + ' 无句');
      var l = J1[t] ? text[ju[J1[t]].at] : '';
      (YONG[t] || '').replace(/[甲乙丙丁戊己庚辛壬癸]/g, function (g) { ok(l.indexOf(g) >= 0 || t === '小暑' && text['081-009'].indexOf(g) === 0, t + ' 诀中无' + g); });
    });
    Object.keys(ju).forEach(function (k) { var g = ju[k].go, n = (ZHI.indexOf(g[0]) + 10) % 12 * 2 + (g[1] > 15 ? 1 : 0); ok(J0[g[0]] === k || J1[JQ[n]] === k, k + ' 去了不亮'); });
    ok(pick(cang('子'), 10) === '壬' && pick(cang('子'), 11) === '癸', '子月照 080-015');
    ok(he('戊', '己') === 'bu' && he('丁', '丙丁') === 'he' && he('', '己') === '', '合不合');
  }
  G.def('080', { zhi: { '080': '一个月里当令的不止一个字，要看生在哪几天。', '081': '每过几天换一个字用事，生在哪天用哪个。' }, ju: ju, init: init, test: test });
})();
