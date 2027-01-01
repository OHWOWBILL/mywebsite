/* 092 论生旺 · 生旺表给的是盖子上的字，断要看盖子底下藏着谁。
   s = [题, …]：题 0 揭盖 [0, '亥'|'巳', 揭没揭]；题 1 两套表 [1, 支序 0–11, 乙跟谁走 0 阴死阳生|1 同生同死]；题 2 官库 [2, ''|'木'|'火'] */
(function () {
  'use strict';
  var G = window.GJT, ZHI = G.ZHI;
  var CS = ['长生', '沐浴', '冠带', '临官', '帝旺', '衰', '病', '死', '墓', '绝', '胎', '养'];
  var GAO = [7, 7, 8, 10, 11, 6, 4, 2, 1, 0, 1, 3];                            // 只作高低示意
  var ju = {
    hai:  { at: '092-002', q: '且丙寅属火而绝于亥，本为不好', go: [0, '亥', 0] },
    hai2: { at: '092-005', q: '然亥中有木为印绶，能生丙火，丙日亥时，名为贵格', go: [0, '亥', 1] },
    si:   { at: '092-002', q: '如戊属土，而旺于巳，兼又建禄，本作贵格', go: [0, '巳', 0] },
    si2:  { at: '092-005', q: '然巳乃金生之地，而伤乙官，所以戊日见巳时，虽好用官格，终不显', go: [0, '巳', 1] },
    yin:  { at: '092-002', q: '假如甲木生于亥而死于午，乙木生于午而死于亥', go: [1, 6, 0] },
    nj:   { at: '092-002', q: '责命十有九失，又非的法也', go: [1, 11, 0] },
    chang: { at: '092-001', q: '常法以金生巳，木生亥，水生申，火生寅', go: [1, 11, 1] },
    bie:  { at: '099-098', q: '乙木生于午败于巳' },
    huo:  { at: '092-005', q: '议者切不可恃生旺而言吉，衰败而言凶', go: [1, 3, 1] },
    ku:   { at: '092-008', q: '如无木，则土夺丙丁之官，则浊而不清，亦不显', go: [2, ''] },
    mu:   { at: '092-008', q: '须年月时中有木', go: [2, '木'] },
    tu:   { at: '092-009', q: '无木用火生土，则盗气', go: [2, '火'] }
  };
  function jia(i) { return (i - 11 + 12) % 12; }                                // 甲：亥长生，顺行
  function yi(i, fa) { return fa ? jia(i) : (6 - i + 12) % 12; }                // 乙：午长生，逆行；或与甲同
  function duan(s) {
    if (s[0] === 0) return s[1] === '亥'
      ? s[2] ? { c: 'good', b: '绝处反成贵格', p: '亥里藏着甲木，甲是丙的印，一直在底下添柴，火就旺起来了。', j: ['hai2'] } : { c: 'bad', b: '表上写着：绝', p: '照生旺表，丙火到亥就绝了。只看到这里，会断成不好。', j: ['hai'] }
      : s[2] ? { c: 'bad', b: '得禄反而官不显', p: '巳里藏着庚金，又正是金的长生地。庚克伤乙木，乙是戊的官星。', j: ['si2'] } : { c: 'good', b: '表上写着：禄', p: '照生旺表，戊土到巳又旺又得禄。只看到这里，会断成贵格。', j: ['si'] };
    if (s[0] === 1) {
      var z = ZHI[s[1]], a = CS[jia(s[1])], b = CS[yi(s[1], s[2])], fan = Math.abs(GAO[jia(s[1])] - GAO[yi(s[1], s[2])]);
      if (s[2]) return { c: '', b: '甲乙同在' + a, p: z + '支上，甲乙都算' + a + '。常法只论五行，不分阴阳，书里称它良法。', j: z === '亥' ? ['chang'] : ['chang', 'huo'] };
      return { c: fan > 2 ? 'bad' : '', b: '甲' + a + '，乙' + b, p: fan > 2 ? '同是木，在' + z + '支上一高一低。本篇说照这样断十有九失，可是继善篇注又照样在用。' : '到' + z + '支，两说高低差不多。再拖到亥、子、巳、午看看。', j: z === '午' ? ['yin', 'bie'] : ['nj', 'bie'] };
    }
    return { '': { c: 'bad', b: '官星混浊', p: '丙丁的官是水，收在辰库里。辰本是土，土多水就浑。', j: ['ku'] },
      木: { c: 'good', b: '水清，官显', p: '木克住土，泥沉下去，水清了；木又能生火，日主也有力。', j: ['mu'] },
      火: { c: 'bad', b: '越添越浑', p: '火去生土，土更厚，日主自己的力气也泄掉了。', j: ['tu'] } }[s[1]];
  }
  function P(c, d, t) { return '<path class="' + c + '" d="' + d + '"' + (t ? ' transform="' + t + '"' : '') + '/>'; }
  function T(x, y, t, c) { return '<text x="' + x + '" y="' + y + '"' + (c ? ' class="' + c + '"' : '') + '>' + t + '</text>'; }
  function X(i) { return 26 + i * 28; }
  function Y(k) { return 172 - GAO[k] * 12; }
  function xian(f) { var d = ''; ZHI.split('').forEach(function (z, i) { var y = Y(f(i)); d += i ? 'C' + (X(i) - 14) + ' ' + Y(f(i - 1)) + ' ' + (X(i) - 14) + ' ' + y + ' ' + X(i) + ' ' + y : 'M' + X(0) + ' ' + y; }); return d; }

  /* 一口缸：缸口 y=150，盖子可掀。缸上坐着日主 */
  function gang(s) {
    var hai = s[1] === '亥';
    return '<g class="zhu">' + (hai
      ? '<g class="huo" ><path class="w" d="M0 0C-30 0 -38 -22 -26 -44C-22 -36 -18 -34 -14 -34C-18 -58 -4 -72 4 -88C6 -68 22 -62 24 -42C27 -45 28 -48 29 -52C42 -28 32 0 0 0Z"/>' + T(0, -19, '丙', 'ri') + '</g>'
      : '<g class="shan"><path class="w" d="M-92 0L-46 -44L-30 -32L0 -66L36 -26L52 -38L92 0Z"/>' + T(0, -24, '戊', 'ri') + '</g><g class="ya"><path d="M0 0V-30M0 -12C-14 -14 -18 -24 -18 -28C-8 -28 0 -22 0 -12ZM0 -18C12 -20 18 -30 18 -36C6 -36 0 -28 0 -18Z"/>' + T(0, -50, '乙', 'yi') + '</g>') + '</g>' +
      '<g class="nei"><path class="kong" d="M96 158H264L252 232H108Z"/><g class="cang">' + (hai
        ? '<path class="chai" d="M146 222L206 200M214 222L154 200M140 212H220"/><g class="wx-木">' + T(180, 182, '甲', 'zi') + '</g>'
        : '<path class="fu" d="M150 226L196 178"/><path class="ren" d="M188 170C200 166 212 172 216 186L204 200C200 188 194 182 184 182Z"/><g class="wx-金">' + T(150, 186, '庚', 'zi') + '</g>') + '</g>' +
        '<g class="shang">' + (hai ? '<path d="M164 164C160 150 168 142 164 128M196 164C200 150 192 142 196 128M180 160C176 146 184 138 180 122"/>' : '<path d="M206 164C222 148 236 136 250 124"/>') + '</g></g>' +
      P('bi', 'M88 156H272L256 238H104Z') +
      '<g class="gai" role="button" tabindex="0" aria-label="揭开' + s[1] + '"><g class="dou"><rect class="hit" x="80" y="146" width="200" height="98"/><rect class="ban" x="84" y="150" width="192" height="88" rx="8"/><path class="niu" d="M164 158H196"/>' + T(136, 198, s[1], 'zhi') + T(218, 199, hai ? '绝' : '禄', 'biao') + '</g></g>' +
      [['亥', '丙日亥时'], ['巳', '戊日巳时']].map(function (x, i) { return '<g class="huan' + (x[0] === s[1] ? ' on' : '') + '" data-z="' + x[0] + '" role="button" tabindex="0" transform="translate(' + (110 + i * 140) + ' 264)"><rect class="hit" x="-60" y="-20" width="120" height="40"/>' + T(0, 0, x[1]) + '<path d="M-32 14H32"/></g>'; }).join('');
  }
  function biao(s) {
    return ZHI.split('').map(function (z, i) { return T(X(i), 200, z, 'z z' + i); }).join('') +
      P('di', 'M14 184H346') + '<path class="jx" d="' + xian(jia) + '"/><path class="yx" d=""/>' +
      '<g class="biao-l"><path class="l" d="M0 12V184"/><g class="dou"><circle class="da" cy="200" r="17"/></g><text class="dz" y="200"></text></g><g class="dj"><circle r="15"/><text>甲</text></g><g class="dy"><circle r="15"/><text>乙</text></g>' +
      '<rect class="hit tuo" x="0" y="0" width="360" height="222"/>' +
      ['阴阳分开', '同生同死'].map(function (x, i) { return '<g class="huan' + (i === s[2] ? ' on' : '') + '" data-f="' + i + '" role="button" tabindex="0" transform="translate(' + (110 + i * 140) + ' 264)"><rect class="hit" x="-60" y="-20" width="120" height="40"/>' + T(0, 0, x) + '<path d="M-32 14H32"/></g>'; }).join('');
  }
  function kuT() {
    return '<g class="ku">' + P('shui', 'M104 96H256V196Q256 212 240 212H120Q104 212 104 196Z') +
      '<g class="lizi">' + [[126, 118], [150, 138], [178, 112], [204, 134], [232, 116], [134, 164], [166, 170], [196, 162], [226, 172], [148, 104], [216, 104], [180, 146]].map(function (p, i) { return '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="' + (4 + i % 3 * 2) + '"/>'; }).join('') + '</g>' +
      P('ni', 'M104 186C130 178 150 188 180 182S230 180 256 186V196Q256 212 240 212H120Q104 212 104 196Z') +
      '<g class="guan"><circle cx="180" cy="142" r="22"/>' + T(180, 142, '官') + '</g>' +
      P('bi', 'M98 72V196Q98 218 120 218H240Q262 218 262 196V72M88 72H108M252 72H272') + T(180, 78, '辰库', 'ming') +
      '<g class="gen"><path d="M180 30V112M180 112C168 140 150 150 140 178M180 112C192 140 208 150 220 178M180 112V186"/><path class="ye" d="M180 52C150 52 142 34 146 20C168 20 180 32 180 52ZM180 62C208 62 218 44 216 30C194 30 180 42 180 62Z"/></g>' +
      '<g class="yan">' + [136, 180, 224].map(function (x) { return '<path d="M' + x + ' 244C' + (x - 16) + ' 242 ' + (x - 12) + ' 226 ' + x + ' 218C' + (x + 12) + ' 228 ' + (x + 14) + ' 242 ' + x + ' 244Z"/>'; }).join('') + '</g></g>' +
      ['木', '火'].map(function (k, i) { return '<g class="tok wx-' + k + '" data-k="' + k + '" role="button" tabindex="0" aria-label="放进' + k + '"><circle class="hit" r="32"/><g class="dou"><circle class="q" r="22"/>' + T(0, 0, k) + '</g></g>'; }).join('');
  }
  var TI = [{ t: '揭开看', w: function () { return '缸盖上写的是生旺表的断语。把盖子往旁边拉开，看底下藏着谁。'; }, qi: [0, '亥', 0] },
    { t: '两套表', w: function (s) { return s[2] ? '两条线合成一条了。左右拖着看，再切回阴阳分开。' : '左右拖，看同一支上甲木高、乙木低。再点同生同死，看乙线翻过来。'; }, qi: [1, 6, 0] },
    { t: '丙丁的官库', w: function () { return '官星泡在浑水里。把木或火拖进缸里，看水清不清。'; }, qi: [2, ''] }];

  function init(el, api) {
    var s = TI[0].qi.slice(), built = '', svg, moved = false;
    el.innerHTML = '<div class="t-tabs"></div><p class="gt-wen"></p><div class="gt-stage"></div><div class="gt-jie" aria-live="polite"></div>';
    function $(q) { return el.querySelector(q); }
    function key() { return s[0] + (s[0] === 0 ? s[1] : ''); }
    function touch() { moved = true; svg.classList.remove('hint'); }
    function build() {
      built = key();
      $('.t-tabs').innerHTML = api.tabs(TI.map(function (t) { return t.t; }), s[0], 'data-j');
      $('.gt-stage').innerHTML = '<svg class="t' + s[0] + (moved ? '' : ' hint') + '" viewBox="' + ['0 14 360 270', '0 28 360 256', '0 14 360 270'][s[0]] + '" role="group" aria-label="' + TI[s[0]].t + '">' + [gang, biao, kuT][s[0]](s) + '</svg>';
      svg = $('svg');
      if (s[0] === 0) {
        var g = $('.gai'), x0, far;
        api.drag(g, {
          start: function (p) { x0 = p; far = 0; touch(); g.classList.add('na'); },
          move: function (p) { var d = (s[2] ? 176 : 0) + p.x - x0.x; far = Math.max(far, Math.abs(p.x - x0.x)); gai(Math.max(0, Math.min(176, d))); svg.classList.toggle('kai', d > 88); },
          end: function (p) { g.classList.remove('na'); s[2] = far < 6 ? 1 - s[2] : (s[2] ? 176 : 0) + p.x - x0.x > 50 && !(s[2] && p.x - x0.x < -50) ? 1 : 0; draw(); }
        });
      } else if (s[0] === 1) {
        var on = function (p) { var i = Math.max(0, Math.min(11, Math.round((p.x - 26) / 28))); touch(); if (i !== s[1]) { s[1] = i; draw(); } };
        api.drag($('.tuo'), { start: on, move: on });
      } else [].forEach.call(svg.querySelectorAll('.tok'), function (t) {
        var k = t.getAttribute('data-k'), p0, far;
        api.drag(t, {
          start: function (p) { p0 = p; far = 0; touch(); t.classList.add('na'); },
          move: function (p) { far = Math.max(far, Math.hypot(p.x - p0.x, p.y - p0.y)); var h = s[1] === k ? [180, 20] : home(k); t.style.transform = 'translate(' + (h[0] + p.x - p0.x) + 'px,' + (h[1] + p.y - p0.y) + 'px)'; },
          end: function (p, e) { t.classList.remove('na'); var vat = p.x > 84 && p.x < 276 && p.y < 240; if (e.type !== 'pointercancel') s[1] = far < 6 ? (s[1] === k ? '' : k) : vat ? k : s[1] === k ? '' : s[1]; draw(); }
        });
      });
    }
    function gai(x) { $('.gai').style.transform = 'translate(' + x + 'px,' + (x / 176 * 8) + 'px) rotate(' + (x / 176 * 7) + 'deg)'; }
    function home(k) { return [k === '木' ? 46 : 314, 150]; }
    function draw() {
      if (built !== key()) { build(); svg.getBoundingClientRect(); }
      var R = duan(s);
      $('.gt-wen').textContent = TI[s[0]].w(s);
      if (s[0] === 0) { gai(s[2] ? 176 : 0); svg.classList.toggle('kai', !!s[2]); $('.gai').setAttribute('aria-pressed', !!s[2]); }
      if (s[0] === 1) {
        var x = X(s[1]), a = Y(jia(s[1])), b = Y(yi(s[1], s[2])), m = Math.abs(a - b) < 26, f = function (i) { return yi(i, s[2]); };
        svg.classList.toggle('tong', !!s[2]);
        $('.yx').style.d = 'path("' + xian(f) + '")'; $('.yx').setAttribute('d', xian(f));
        $('.biao-l').style.transform = 'translateX(' + x + 'px)'; $('.dz').textContent = ZHI[s[1]];
        $('.dj').style.transform = 'translate(' + (m ? x - 16 : x) + 'px,' + a + 'px)'; $('.dy').style.transform = 'translate(' + (m ? x + 16 : x) + 'px,' + b + 'px)';
        [].forEach.call(svg.querySelectorAll('.z'), function (e, i) { e.style.opacity = i === s[1] ? 0 : 1; });
        [].forEach.call(svg.querySelectorAll('.huan'), function (e, i) { e.classList.toggle('on', i === s[2]); });
      }
      if (s[0] === 2) {
        svg.classList.toggle('qing', s[1] === '木'); svg.classList.toggle('hun', s[1] === '火');
        [].forEach.call(svg.querySelectorAll('.tok'), function (t) { var k = t.getAttribute('data-k'), on = s[1] === k, h = on ? (k === '木' ? [46, 62] : [180, 262]) : home(k); t.style.transform = 'translate(' + h[0] + 'px,' + h[1] + 'px)'; t.classList.toggle('on', on); t.setAttribute('aria-pressed', on); });
      }
      $('.gt-jie').innerHTML = '<b class="' + R.c + '">' + R.b + '</b><p>' + R.p + '</p>';
      api.light(R.j);
    }
    function pick(ev) {
      var t = ev.target.closest('[data-j]'), z = ev.target.closest('[data-z]'), f = ev.target.closest('[data-f]');
      if (t) s = TI[+t.getAttribute('data-j')].qi.slice();
      else if (z) { touch(); s = [0, z.getAttribute('data-z'), 0]; }
      else if (f) { touch(); s[2] = +f.getAttribute('data-f'); }
      else if (ev.type === 'keydown' && ev.target.closest('.gai')) { touch(); s[2] = 1 - s[2]; }
      else if (ev.type === 'keydown' && ev.target.closest('.tok')) { var k = ev.target.closest('.tok').getAttribute('data-k'); touch(); s[1] = s[1] === k ? '' : k; }
      else return false;
      draw(); return true;
    }
    el.addEventListener('click', pick);
    el.addEventListener('keydown', function (e) { if ((e.key === 'Enter' || e.key === ' ') && e.target.closest('svg') && pick(e)) e.preventDefault(); });
    draw();
    return { go: function (v) { moved = true; s = v.slice(); draw(); svg.classList.remove('hint'); } };
  }
  function test(ok) {
    ok(CS[jia(11)] === '长生' && CS[jia(6)] === '死' && CS[yi(6, 0)] === '长生' && CS[yi(11, 0)] === '死', '甲生亥死午，乙生午死亥');
    ok(CS[yi(5, 0)] === '沐浴', '乙败于巳');
    ok(CS[(11 - 2 + 12) % 12] === '绝' && CS[(5 - 2 + 12) % 12] === '临官', '丙绝于亥，戊禄在巳');
    ok(G.SHENG['木'] === '火' && G.KE['金'] === '木' && G.KE['木'] === '土', '印能生、庚伤乙、木疏土');
    for (var i = 0; i < 12; i++) [0, 1].forEach(function (f) { ok(duan([1, i, f]).j.every(function (k) { return ju[k]; }), i + '-' + f); });
    Object.keys(ju).forEach(function (k) { if (ju[k].go) ok(duan(ju[k].go).j.indexOf(k) >= 0, k + ' 去处不点亮本句'); });
  }
  G.def('092', { zhi: '生旺表只是盖子上的字，断吉凶还要看底下藏着谁。', ju: ju, init: init, test: test });
})();
