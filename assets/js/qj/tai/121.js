/* 121 正财格／偏财格 · 财是一副担子
   s = { tab, n 筐里几枚, yin 印来扶, xiong 兄弟, guan 官, gai 盖上, pian 偏财那一题里添了什么 } */
(function () {
  'use strict';
  var G = window.GJT;
  var ju = {
    xi:   { at: '121-001', q: '夫正财者，喜身旺印绶', go: [0, { n: 2 }] },
    duo:  { at: '121-052', q: '身弱多财力不胜，生官化鬼反来侵', go: [0, { n: 5 }] },
    yin:  { at: '121-001', q: '月令财多身弱，用印扶之', go: [0, { n: 4, yin: 1 }] },
    you:  { at: '121-040', q: '财多身弱本堪羞，印绶遭逢更可忧', go: [0, { n: 4, yin: 1 }] },
    bi:   { at: '121-036', q: '身弱财多不为奇，比肩多值却相宜', go: [0, { n: 4, xiong: 1 }] },
    wang: { at: '121-048', q: '正财得位正当权，日主高强财万千', go: [1, {}] },
    fen:  { at: '121-035', q: '怕逢兄弟来相会，一生名利被分张', go: [1, { xiong: 1 }] },
    cang: { at: '121-001', q: '财神宜藏，藏则丰厚。露则浮荡', go: [1, { xiong: 1, gai: 1 }] },
    guan: { at: '121-042', q: '财神身旺喜官星，运入官乡发利名', go: [1, { xiong: 1, guan: 1 }] },
    dao:  { at: '121-001', q: '不可见官星，恐盗财气也', go: [1, { guan: 1 }] },
    yi:   { at: '121-087', q: '时上偏财一位佳，不逢冲破享荣华', go: [2, ''] },
    chong: { at: '121-056', q: '只要时上一位，不要多，而二处不要再见，财却怕冲', go: [2, '财'] },
    dong: { at: '121-093', q: '若见偏财遇动星，田园破尽苦还贫', go: [2, '冲'] },
    di:   { at: '121-098', q: '兄弟若来分夺去，功名不遂祸随生', go: [2, '兄'] }
  };
  var TI = ['身弱挑担', '身强挑担', '时上偏财'];
  var TOK = [[['cai', '财'], ['yin', '印'], ['xiong', '兄弟']], [['xiong', '兄弟'], ['guan', '官'], ['gai', '藏']], [['财', '再来一枚'], ['冲', '冲'], ['兄', '兄弟']]];
  /* 弯到几分：0 直立，1 压垮 */
  function wan(s) { if (s.tab) return 0; var c = 2 + (s.yin ? 2 : 0) + (s.xiong ? 2 : 0); return Math.max(0, Math.min(1, (s.n - c) / 2)); }
  function duan(s) {
    if (s.tab === 2) return {
      '': ['good', '一枚，清清楚楚', '偏财只在时上一位，别处没有，也没有东西来撞它。', ['yi'], ''],
      财: ['bad', '多了就不清', '月上再来一枚，时上那一位就不专了。', ['chong'], ''],
      冲: ['bad', '一撞就破', '财怕冲。时上被冲，这一份就保不住。', ['dong'], ''],
      兄: ['bad', '兄弟来分', '这一点和正财一样，比劫见财就分。', ['di'], '']
    }[s.pian];
    if (s.tab) {
      if (s.xiong && !s.gai && !s.guan) return ['bad', '兄弟分走一半', '身强的人自己挑得动。兄弟来了不出力，只分钱。', ['fen']];
      if (s.xiong && s.guan) return ['good', '官拦住兄弟', '官克比劫。有他站在中间，兄弟伸不了手。', ['guan'], 1];
      if (s.xiong) return ['good', '看不见，分不着', '财藏在支里，盖着盖子，兄弟来了也不知道有多少。', ['cang']];
      if (s.guan) return ['', '有官，两种说法', '正文怕官星盗了财气。诗里说身旺的人反喜见官，好拿财去养他。', ['guan', 'dao']];
      if (s.gai) return ['good', '藏着更厚', '财不露在干上，没人惦记。', ['cang']];
      return ['good', '挑得稳稳的', '同样的担子，身强就不觉得重。', ['wang']];
    }
    var k = wan(s), b = s.yin || s.xiong;
    if (!s.n) return ['dim', '空担子', '没有财，也就没有重量。', ['xi']];
    if (k >= 1) return ['bad', '担不动了', (b ? '有人扶也有限。' : '') + '财多，身却弱，担子反过来压人。找人来扶，或者点筐拿走几枚。', ['duo']];
    if (k > 0) return ['bad', '腰弯了', '再加一枚就要压垮。这时候看的是身，不是财。', ['duo']];
    if (s.yin && s.xiong && s.n > 2) return ['good', '两样都来扶', '印添力气，兄弟分重量，再多几枚也抬得走。', ['yin', 'bi']];
    if (s.yin && s.n > 2) return ['good', '印来扶身', '印生我，同样的担子又挑得起。诗里却说遇印更可忧，两说并存。', ['yin', 'you']];
    if (s.xiong && s.n > 2) return ['good', '兄弟来分担', '两个人抬一筐。身弱的时候，比肩是帮手。', ['bi']];
    return ['', '这点财，挑得动', '身弱不等于不能有财，要看多少。', ['xi']];
  }
  function qian(x, y) { return '<g class="dz-qian" transform="translate(' + x.toFixed(1) + ' ' + y.toFixed(1) + ')"><ellipse rx="12" ry="5.5"/><path d="M-3 -1.5H3V1.5H-3Z"/></g>'; }
  function dui(x, y, n) { var s = '', i; for (i = 0; i < n; i++) s += qian(x + (i % 2 ? 13 : -13) * (n > 1 ? 1 : 0), y - (i >> 1) * 8); return s; }
  function kuang(x, y, n, gai, top) {   // 筐底在 y
    return '<path class="dz-sheng" d="M' + x + ' ' + top.toFixed(1) + 'L' + (x - 27) + ' ' + (y - 30).toFixed(1) + 'M' + x + ' ' + top.toFixed(1) + 'L' + (x + 27) + ' ' + (y - 30).toFixed(1) + '"/>' + dui(x, y - 32, n) +
      '<path class="dz-kuang" d="M' + (x - 30) + ' ' + (y - 32).toFixed(1) + 'H' + (x + 30) + 'L' + (x + 21) + ' ' + y.toFixed(1) + 'H' + (x - 21) + 'Z"/><path class="dz-wen" d="M' + (x - 27) + ' ' + (y - 21).toFixed(1) + 'H' + (x + 27) + 'M' + (x - 24) + ' ' + (y - 11).toFixed(1) + 'H' + (x + 24) + '"/>' +
      (gai ? '<path class="dz-gai" d="M' + (x - 33) + ' ' + (y - 31).toFixed(1) + 'C' + (x - 26) + ' ' + (y - 58).toFixed(1) + ' ' + (x + 26) + ' ' + (y - 58).toFixed(1) + ' ' + (x + 33) + ' ' + (y - 31).toFixed(1) + 'Z"/>' : '');
  }
  /* 人：脚在 (x,212)，k 弯腰屈膝；w 粗细；arm 手伸到哪 */
  function ren(x, k, w, c, arm, t) {
    var hy = 164 + k * 26, sy = hy - 46 + k * 10, sx = x + k * 20, f = function (n) { return n.toFixed(1); };
    return '<g class="dz-ren ' + c + '" style="stroke-width:' + w + 'px"><path d="M' + f(x - 4) + ' ' + f(hy) + 'L' + f(x - 12 - k * 12) + ' ' + f((hy + 212) / 2) + 'L' + (x - 12) + ' 212M' + f(x + 4) + ' ' + f(hy) + 'L' + f(x + 12 + k * 22) + ' ' + f((hy + 212) / 2) + 'L' + (x + 12) + ' 212"/><path style="stroke-width:' + w * 1.9 + 'px" d="M' + x + ' ' + f(hy - 4) + 'L' + f(sx) + ' ' + f(sy + 8) + '"/><path style="stroke-width:' + w * .8 + 'px" d="M' + f(sx) + ' ' + f(sy + 6) + 'L' + arm.map(f).join(' ') + '"/><circle cx="' + f(sx + k * 12) + '" cy="' + f(sy - 18 + k * 8) + '" r="13"/></g>' +
      (t ? '<text class="dz-t" x="' + f(x) + '" y="228">' + t + '</text>' : '');
  }
  function jing(s, k) {
    var di = '<path class="dz-di" d="M0 216H360"/>', n = s.n, o = '';
    if (s.tab === 2) {
      ['年', '月', '日', '时'].forEach(function (t, i) {
        var x = 66 + i * 76, po = i === 3 && s.pian === '冲', c = (i === 3 && s.pian !== '兄') || (i === 1 && s.pian === '财');
        o += (c && !po ? '<g transform="translate(' + x + ' 122)" class="dz-da' + (i === 3 ? '' : ' duo') + '"><circle r="20"/><path d="M-6 -6H6V6H-6Z"/></g>' : '') + '<path class="dz-zhu' + (i === 3 ? ' on' : '') + '" d="M' + (x - 20) + ' 150H' + (x + 20) + 'V160H' + (x + 13) + 'V204H' + (x + 20) + 'V215H' + (x - 20) + 'V204H' + (x - 13) + 'V160H' + (x - 20) + 'Z"/><text class="dz-zt" x="' + x + '" y="183">' + t + '</text>';
        if (po) o += '<g class="dz-da po"><path d="M282 104A20 20 0 0 0 286 142L294 128L286 118Z"/><path d="M302 100A20 20 0 0 1 306 138L300 124L308 114Z"/></g><path class="dz-ji" d="M338 84L312 108M312 108L316 96M312 108L324 106"/>';
      });
      if (s.pian === '兄') o += ren(332, .1, 6, 'xiong', [314, 140], '') + '<g transform="translate(306 128) scale(.72)" class="dz-da"><circle r="20"/><path d="M-6 -6H6V6H-6Z"/></g>';
      return di + o;
    }
    if (!s.tab && s.xiong) {   // 两个人抬
      var y1 = 125 + k * 36;
      return di + ren(96, k, 7, 'wo', [112, y1 + 2], '我') + ren(264, k, 7, 'xiong', [248, y1 + 2], '兄弟') + (s.yin ? yin(96, k) : '') + '<path class="dz-dan" d="M70 ' + y1.toFixed(1) + 'Q180 ' + (y1 + 8 + n * 3).toFixed(1) + ' 290 ' + y1.toFixed(1) + '"/>' + kuang(180, 192 + k * 20, n, 0, y1 + 4 + n * 1.5);
    }
    var x = s.tab ? 124 : 180, d = s.tab ? 74 : 92, y = (s.tab ? 120 : 125) + k * 36, sag = 4 + n * 2.6, by = Math.min(212, 192 + k * 26), fen = s.tab && s.xiong && !s.gai && !s.guan, a = Math.ceil(n / 2), b = n - a;
    o = di + ren(x, k, s.tab ? 10 : 6.5, 'wo', [x + 24 + k * 20, y + 3], '我') + (s.yin ? yin(x, k) : '') +
      '<path class="dz-dan" d="M' + (x - d - 4) + ' ' + (y + sag).toFixed(1) + 'Q' + (x + k * 20) + ' ' + (y - sag).toFixed(1) + ' ' + (x + d + 4) + ' ' + (y + sag).toFixed(1) + '"/>' + kuang(x - d, by, a, s.gai, y + sag) + kuang(x + d, by, fen ? 0 : b, s.gai, y + sag);
    if (s.tab && s.xiong) o += ren(316, 0, 6.5, 'xiong' + (fen ? '' : ' tui'), fen ? [294, 156] : [322, 158], '兄弟') + (fen ? dui(282, 158, 3) : '');
    if (s.guan) o += ren(s.xiong ? 262 : 290, 0, 7, 'guan', [s.xiong ? 284 : 306, 138], '官') + '<path class="dz-mao" transform="translate(' + (s.xiong ? 262 : 290) + ' 100)" d="M-13 -4V-9C-13 -20 13 -20 13 -9V-4ZM-17 -4H17V1H-17ZM-17 -1H-32M17 -1H32"/>';
    return o;
  }
  function yin(x, k) { return '<g class="dz-yin" transform="translate(' + (x - 34) + ' ' + (150 + k * 26) + ')"><path d="M-5 -18H5L7 -6H-7ZM-13 -6H13V6H-13Z"/><path class="tui" d="M16 -2H26M26 -2L21 -7M26 -2L21 3"/></g>'; }
  var TU = {
    cai: '<circle r="13"/><path class="k" d="M-4 -4H4V4H-4Z"/>', 财: '<circle r="13"/><path class="k" d="M-4 -4H4V4H-4Z"/>',
    yin: '<path d="M-5 -12H5L7 0H-7ZM-14 0H14V11H-14Z"/>', guan: '<path transform="translate(-4 2) scale(.8)" d="M-12 2V-4C-12 -14 12 -14 12 -4V2ZM-16 2H16V8H-16ZM-16 5H-28M16 5H28"/>',
    gai: '<path d="M-17 8C-13 -12 13 -12 17 8ZM-4 -7V-12H4V-7"/>', 冲: '<path d="M-14 -11L12 9M12 9L9 -3M12 9L-1 9"/>'
  };
  TU.xiong = TU.兄 = '<circle cx="0" cy="-7" r="6"/><path d="M-11 13C-11 -2 11 -2 11 13Z"/>';

  function init(el, api) {
    var s = { tab: 0, n: 2, yin: 0, xiong: 0, guan: 0, gai: 0, pian: '' }, built = -1, dong = false, cur = 0, raf = 0;
    el.innerHTML = '<div class="t"></div><p class="gt-wen"></p><div class="gt-stage"><svg viewBox="0 48 360 236" role="group" aria-label="挑担"><g class="jing"></g><rect class="dz-hit dz-qu" x="40" y="60" width="280" height="156" role="button" tabindex="0" aria-label="拿走一枚"/><g class="tok"></g></svg></div><div class="gt-jie" aria-live="polite"></div>';
    var $ = function (q) { return el.querySelector(q); }, $$ = function (q) { return [].slice.call(el.querySelectorAll(q)); }, svg = $('svg');
    function fang(k) {
      if (s.tab === 2) s.pian = s.pian === k ? '' : k;
      else if (k === 'cai') s.n = Math.min(6, s.n + 1);
      else s[k] = s[k] ? 0 : 1;
      dong = true; draw();
    }
    function qu() { if (s.tab === 0 && s.n) { s.n--; dong = true; draw(); } }
    $('.dz-qu').addEventListener('click', qu);
    $('.dz-qu').addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); qu(); } });
    function build() {
      built = s.tab;
      $('.t').innerHTML = api.tabs(TI, s.tab, 'data-t');
      $('.tok').innerHTML = '<path class="dz-pan" d="M0 236H360V284H0Z"/>' + TOK[s.tab].map(function (t, i) { return '<g class="dz-tok k-' + t[0] + '" data-k="' + t[0] + '" role="button" tabindex="0" aria-label="' + t[1] + '" transform="translate(' + (66 + i * 114) + ' 260)"><rect class="dz-hit" x="-52" y="-23" width="104" height="46"/><g class="m"><g class="d"><g class="dz-tu" transform="translate(-20 0)">' + TU[t[0]] + '</g><text x="' + (t[1].length > 2 ? 34 : t[1].length > 1 ? 20 : 12) + '">' + t[1] + '</text></g></g></g>'; }).join('');
      $$('.dz-tok').forEach(function (g) {
        var k = g.dataset.k, m = g.querySelector('.m'), p0, far;
        api.drag(g, {
          start: function (p) { p0 = p; far = 0; dong = true; svg.classList.remove('hint'); },
          move: function (p) { far = Math.max(far, Math.hypot(p.x - p0.x, p.y - p0.y)); m.setAttribute('transform', 'translate(' + (p.x - p0.x) + ' ' + (p.y - p0.y) + ')'); },
          end: function (p, e) { m.removeAttribute('transform'); if (e.type === 'pointercancel') return; if (far < 7) fang(k); else if (p.y < 232 && (k === 'cai' || (s.tab === 2 ? s.pian !== k : !s[k]))) fang(k); }
        });
        g.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); fang(k); } });
      });
    }
    function draw() {
      if (built !== s.tab) build();
      var k = wan(s), R = duan(s), t0 = 0, a = cur, J = $('.jing');
      svg.classList.toggle('hint', !dong);
      cancelAnimationFrame(raf);
      if (a === k || matchMedia('(prefers-reduced-motion: reduce)').matches) { cur = k; J.innerHTML = jing(s, k); }
      else raf = requestAnimationFrame(function one(t) { t0 = t0 || t; var u = Math.min(1, (t - t0) / 320); cur = a + (k - a) * (1 - Math.pow(1 - u, 3)); J.innerHTML = jing(s, cur); if (u < 1) raf = requestAnimationFrame(one); });
      $('.dz-qu').style.display = s.tab === 0 && s.n ? '' : 'none';
      $$('.dz-tok').forEach(function (g) { var x = g.dataset.k, on = s.tab === 2 ? s.pian === x : x !== 'cai' && !!s[x]; g.classList.toggle('on', on); g.setAttribute('aria-pressed', on); });
      $('.gt-wen').textContent = s.tab === 2 ? '时上有一枚偏财。拖一样东西上去，看它怎么坏。' : s.tab ? '这个人身强。把兄弟拖过来，再想办法护住这副担子。' : k >= 1 ? '拖印或兄弟来帮他，也可以点筐拿走一枚。' : '这个人身弱。把铜钱一枚枚拖进筐里，看他什么时候挑不动。';
      $('.gt-jie').innerHTML = '<b class="' + R[0] + '">' + R[1] + '</b>' + (R[4] ? '<span class="gt-tong">通用</span>' : '') + '<p>' + R[2] + '</p>';
      api.light(R[3]);
    }
    function kai(t, v) { s.tab = t; s.n = t ? 6 : 2; s.yin = s.xiong = s.guan = s.gai = 0; s.pian = ''; if (t === 2) s.pian = v || ''; else Object.assign(s, v || {}); }
    el.addEventListener('click', function (ev) { var t = ev.target.closest('[data-t]'); if (!t) return; kai(+t.dataset.t); dong = false; draw(); $('[data-t="' + s.tab + '"]').focus({ preventScroll: true }); });
    draw();
    return { go: function (v) { kai(v[0], v[1]); dong = true; draw(); } };
  }
  function test(ok) {
    function S(t, v) { return t === 2 ? { tab: 2, pian: v } : Object.assign({ tab: t, n: t ? 6 : 2 }, v); }
    Object.keys(ju).forEach(function (k) { ok(duan(S(ju[k].go[0], ju[k].go[1]))[3].indexOf(k) >= 0, k + ' 去了不亮'); });
    for (var n = 0; n < 7; n++) for (var y = 0; y < 2; y++) for (var x = 0; x < 2; x++) { var v = { tab: 0, n: n, yin: y, xiong: x }; ok(duan(v)[3].every(function (k) { return ju[k]; }) && (duan(v)[0] === 'bad') === (wan(v) > 0), n + '枚'); }
    ok(wan(S(0, { n: 4 })) === 1 && wan(S(0, { n: 4, xiong: 1 })) === 0 && wan(S(0, { n: 4, yin: 1 })) === 0, '身弱财多，扶之则起');
    ok(duan(S(1, { xiong: 1 }))[0] === 'bad' && duan(S(0, { n: 4, xiong: 1 }))[0] === 'good', '同是兄弟，身弱是帮手，身强是对手');
    ok(jing(S(1, { xiong: 1, guan: 1 }), 0).indexOf('NaN') < 0 && jing(S(0, { n: 5 }), 1).indexOf('undefined') < 0, '图');
  }
  G.def('121', { zhi: '财是副担子：身弱，盼兄弟来抬；身强，怕兄弟来分。', ju: ju, init: init, test: test });
})();
