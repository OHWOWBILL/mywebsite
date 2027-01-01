/* 048 琴堂五星赋 · 一颗孛，四扇门
   孛进哪一处、跟谁作伴，人就成哪一种；它进书斋却坏了清气。另一题：福是担子，身是挑担的人。
   go = [题, 处] 或 [1, 身强 0/1, 福强 0/1] */
(function () {
  'use strict';
  var G = window.GJT;
  var ju = {
    wu:   { at: '048-002', q: '武将功臣，必有火罗计孛入格', go: [0, '营'] },
    jiu:  { at: '048-002', q: '九流者，土孛计同居于官禄', go: [0, '市'] },
    shang: { at: '048-002', q: '孛主迁移漂荡，逢生旺多作商流', go: [0, '渡'] },
    wen:  { at: '048-001', q: '金水缠奎壁之府，无混杂必主文宗', go: [0, '斋'] },
    dan:  { at: '048-002', q: '身弱福强，似病人而挑重担', go: [1, 0, 1] },
    hao:  { at: '048-002', q: '身官俱好，既能富而远贵', go: [1, 1, 1] },
    kong: { at: '048-002', q: '福能保官，福一空而官居不久', go: [1, 1, 0] },
    xian: { at: '048-002', q: '用星不可受伤，身星不可落陷', go: [1, 0, 0] }
  };
  var TAB = [{ t: '一颗孛', w: '孛在当中。把它拖进任一处，看出来什么人。' }, { t: '挑担子', w: '福是担子，身是挑的人。把「身」拖到强那一头。' }];
  var CHU = {
    营: { xy: [0, 0], ming: '入格', ban: ['火', '罗', '计'], r: ['武将', 'good', '火、罗、计本来就是硬星，孛一到，四颗凑齐又合了格，成的是武将。', 'wu'] },
    市: { xy: [184, 0], ming: '官禄宫', ban: ['土', '计'], r: ['九流', '', '同一颗孛，跟土、计挤进官禄宫，做的是九流的营生。', 'jiu'] },
    渡: { xy: [0, 142], ming: '迁移宫', ban: [], r: ['行商', '', '这里只有它自己。孛到迁移就四处走，赶上生旺，多半做买卖。', 'shang'] },
    斋: { xy: [184, 142], ming: '奎壁', ban: ['金', '水'], r: ['清气混了', 'bad', '金水清清静静待在奎壁，本来是文宗。孛一进来就混杂了，这一格也就不成。', 'wen'] }
  };
  var QI = ['文宗先成', '', '金、水在奎壁，没有杂星，这一处已经成了。别的三处都还等着孛。', 'wen'];
  var DAN = {
    '01': ['病人挑重担', 'bad', '福再厚，也要人扛得起。身一弱，好东西反成了拖累。', 'dan'],
    '11': ['挑得稳', 'good', '担子一两没减，只是身强了，富贵就都受得住。', 'hao'],
    '10': ['有力，没担子', 'dim', '身撑得住，可惜福薄。有官也做不长。', 'kong'],
    '00': ['两头都弱', 'bad', '担子轻，人也没力气。先把身扶起来再说。<span class="gt-tong">通用</span>', 'xian']
  };
  var WX = { 火: '火', 罗: '火', 计: '土', 土: '土', 金: '金', 水: '水' };
  /* 四处：画在 176×134 里 */
  var JING = {
    营: '<path class="w" d="M34 112L70 52L106 112ZM70 52V36M70 36L92 42L70 49M58 112L70 84L82 112"/><path class="ren" d="M128 112V46M128 46C116 52 116 66 128 70C140 66 140 52 128 46M120 112H136"/><path class="w" d="M12 112H164"/>',
    市: '<path class="w" d="M30 66H110L120 82H20ZM34 82V112M106 82V112M28 96H112M12 112H164"/><path class="ren" d="M132 40H156V98H132ZM144 40V32M138 52H150M138 62H150M138 72H150M138 82H150"/>',
    渡: '<path class="w" d="M12 104C26 98 34 110 48 104S70 98 84 104S108 110 122 104S146 98 164 104M12 116C26 110 34 122 48 116S70 110 84 116S108 122 122 116S146 110 164 116"/><path class="ren" d="M44 84H134L122 100H58ZM92 84V30M92 34C116 44 122 62 120 76H92ZM84 46C74 54 70 64 70 76H84"/>',
    斋: '<path class="w" d="M22 92H154M32 92V116M144 92V116M12 116H164"/><path class="ren" d="M44 66C56 60 72 62 84 70C96 62 112 60 124 66V88C112 82 96 84 84 92C72 84 56 82 44 88ZM84 70V92M54 72C62 70 70 71 76 74M92 74C98 71 106 70 114 72M138 88L146 50L150 52L142 88Z"/>'
  };
  function star(k, x, y, r) { return '<g class="gt-node wx-' + WX[k] + '" transform="translate(' + x + ' ' + y + ')"><circle r="' + (r || 13) + '"/><text>' + k + '</text></g>'; }
  function tu(n) {
    if (!n) return Object.keys(CHU).map(function (z) {
      var c = CHU[z];
      return '<g class="sj-chu" data-z="' + z + '" transform="translate(' + c.xy + ')"><rect width="176" height="134" rx="8"/><g class="jing">' + JING[z] + '</g><text class="ming" x="12" y="18">' + c.ming + '</text><g class="ban">' + c.ban.map(function (k, i) { return star(k, 158 - (c.ban.length - 1 - i) * 30, 20); }).join('') + '</g></g>';
    }).join('') + '<g class="sj-bei" role="button" tabindex="0" aria-label="孛，回车换一处"><circle class="sj-hit" r="30"/><g class="d gt-node wx-水"><circle r="21"/><text>孛</text></g></g>';
    return '<path class="sj-di" d="M30 200H330"/><g class="sj-kuang"><path class="lan"/><path class="lan"/></g><g class="sj-ti"><path class="tui"/><path class="shen"/><circle r="14"/><path class="shou"/></g><path class="sj-gan"/><text class="sj-fu"></text><text class="sj-fu"></text>' +
      [['shen', '身', 92], ['fu', '福', 268]].map(function (b) { return '<g class="sj-gui" transform="translate(' + b[2] + ' 244)"><path d="M-40 0H40"/><text class="duan" x="-72">弱</text><text class="duan" x="72">强</text><g class="sj-ba" data-w="' + b[0] + '" role="button" tabindex="0" aria-label="' + b[1] + '，回车换强弱"><circle class="sj-hit" r="26"/><g class="d"><circle class="k" r="17"/><text>' + b[1] + '</text></g></g></g>'; }).join('');
  }

  function init(el, api) {
    var s = { tab: 0, z: '', shen: 0, fu: 1 }, built = -1, seen = {}, cur = null, raf = 0;
    el.innerHTML = '<div class="t"></div><p class="gt-wen"></p><div class="sj-tai"><svg viewBox="0 0 360 276" role="group" aria-label="四处"></svg></div><div class="gt-jie" aria-live="polite"></div>';
    var $ = function (q) { return el.querySelector(q); }, $$ = function (q) { return [].slice.call(el.querySelectorAll(q)); }, svg = $('svg');
    function peng() { seen[s.tab] = 1; svg.classList.remove('hint'); }
    function key(g, f) { g.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); peng(); f(); draw(); } }); }
    function wei(z) { return z ? [CHU[z].xy[0] + 30, CHU[z].xy[1] + 54] : [180, 138]; }
    function build() {
      built = s.tab; svg.innerHTML = tu(s.tab); svg.setAttribute('class', 'sj' + s.tab + (seen[s.tab] ? '' : ' hint')); cur = null;
      $('.t').innerHTML = api.tabs(TAB.map(function (t) { return t.t; }), s.tab, 'data-t'); $('.gt-wen').textContent = TAB[s.tab].w;
      var b = $('.sj-bei');
      if (b) {
        var off, far, p0, K = Object.keys(CHU), at = function (p) { return Math.hypot(p.x - 180, p.y - 138) < 26 ? '' : p.x < 180 ? p.y < 138 ? '营' : '渡' : p.y < 138 ? '市' : '斋'; }, lun = function () { s.z = K[(K.indexOf(s.z) + 1) % 4]; };
        api.drag(b, {
          start: function (p) { peng(); p0 = p; far = 0; var c = wei(s.z); off = [c[0] - p.x, c[1] - p.y]; b.classList.add('na'); },
          move: function (p) { var x = Math.max(20, Math.min(340, p.x + off[0])), y = Math.max(20, Math.min(256, p.y + off[1])), z = at({ x: x, y: y }); far = Math.max(far, Math.abs(p.x - p0.x) + Math.abs(p.y - p0.y)); if (z !== s.z && far > 6) { s.z = z; draw(); } b.style.transform = 'translate(' + x + 'px,' + y + 'px)'; },
          end: function () { b.classList.remove('na'); if (far < 7) lun(); draw(); }
        });
        key(b, lun);
        $$('.sj-chu').forEach(function (g) { g.addEventListener('click', function () { peng(); s.z = g.dataset.z; draw(); }); });
      }
      $$('.sj-ba').forEach(function (g) {
        var w = g.dataset.w, x0, q0, mv;
        api.drag(g, {
          start: function (p) { peng(); q0 = p.x; x0 = s[w] ? 40 : -40; mv = 0; g.classList.add('na'); },
          move: function (p) { var x = Math.max(-40, Math.min(40, x0 + p.x - q0)), v = x > 0 ? 1 : 0; mv = Math.max(mv, Math.abs(p.x - q0)); if (v !== s[w]) { s[w] = v; draw(); } g.style.transform = 'translateX(' + x + 'px)'; },
          end: function () { g.classList.remove('na'); if (mv < 6) s[w] = 1 - s[w]; draw(); }
        });
        key(g, function () { s[w] = 1 - s[w]; });
      });
    }
    /* 挑担的人：t 身（0 弱 1 强），f 福（0 轻 1 重） */
    function ren(v) {
      var t = v[0], f = v[1], jin = (1 - t) * f, y = 92 + 14 * (1 - t) + 20 * jin, h = 148 + 16 * jin, k = 4 + 20 * jin, x = 180 - 8 * jin, sag = 4 + 16 * f, D = function (e, d) { e.setAttribute('d', d); };
      if (!$('.sj-gan')) return;
      D($('.sj-gan'), 'M62 ' + (y + sag) + 'Q' + x + ' ' + (y - sag) + ' 298 ' + (y + sag));
      D($('.tui'), 'M172 ' + h + 'L' + (168 - k) + ' ' + (h + 200) / 2 + 'L164 200H152M188 ' + h + 'L' + (192 + k) + ' ' + (h + 200) / 2 + 'L196 200H208');
      D($('.shen'), 'M' + (x - 20) + ' ' + (y + 6) + 'Q' + x + ' ' + (y - 6) + ' ' + (x + 20) + ' ' + (y + 6) + 'L204 ' + (h + 10) + 'H156Z');
      D($('.shou'), 'M' + (x - 19) + ' ' + (y + 8) + 'L' + (x - 40) + ' ' + (y + 24) + 'L' + (x - 48) + ' ' + (y + 2) + 'M' + (x + 19) + ' ' + (y + 8) + 'L' + (x + 40) + ' ' + (y + 24) + 'L' + (x + 48) + ' ' + (y + 2));
      var c = $('.sj-ti circle'); c.setAttribute('cx', x - 8 * jin); c.setAttribute('cy', y - 20 + 7 * jin);
      var w = 16 + 18 * f, g = 16 + 20 * f;
      $$('.lan').forEach(function (e, i) { var X = i ? 298 : 62, t0 = y + sag, b = Math.min(199, t0 + 42 + g); D(e, 'M' + X + ' ' + t0 + 'L' + (X - w) + ' ' + (b - g) + 'M' + X + ' ' + t0 + 'L' + (X + w) + ' ' + (b - g) + 'M' + (X - w) + ' ' + (b - g) + 'H' + (X + w) + 'L' + (X + w - 7) + ' ' + b + 'H' + (X - w + 7) + 'Z'); var q = $$('.sj-fu')[i]; q.textContent = f > .5 ? '福' : ''; q.setAttribute('x', X); q.setAttribute('y', b - g / 2); });
    }
    function zou(to) {
      cancelAnimationFrame(raf); var a = cur, t0 = 0;
      if (!a || matchMedia('(prefers-reduced-motion: reduce)').matches) { cur = to; ren(to); return; }
      raf = requestAnimationFrame(function one(t) { t0 = t0 || t; var u = Math.min(1, (t - t0) / 420), e = 1 - Math.pow(1 - u, 3); cur = to.map(function (v, i) { return a[i] + (v - a[i]) * e; }); ren(cur); if (u < 1) raf = requestAnimationFrame(one); });
    }
    function draw() {
      if (built !== s.tab) { cancelAnimationFrame(raf); build(); }
      var R;
      if (!s.tab) {
        R = s.z ? CHU[s.z].r : QI;
        var c = wei(s.z); $('.sj-bei').style.transform = 'translate(' + c[0] + 'px,' + c[1] + 'px)';
        $$('.sj-chu').forEach(function (g) { var z = g.dataset.z, on = z === s.z; g.setAttribute('class', 'sj-chu' + (z === '斋' ? on ? ' luan' : ' cheng' : on ? ' cheng' : '') + (on ? ' zai' : '')); });
      } else {
        R = DAN['' + s.shen + s.fu]; zou([s.shen, s.fu]);
        $$('.sj-ba').forEach(function (g) { g.style.transform = 'translateX(' + (s[g.dataset.w] ? 40 : -40) + 'px)'; });
        svg.classList.toggle('lei', R === DAN['01']);
      }
      $('.gt-jie').innerHTML = '<b class="' + R[1] + '">' + R[0] + '</b><p>' + R[2] + '</p>';
      api.light([R[3]]);
    }
    function go(v) { s.tab = v[0]; if (v[0]) { s.shen = v[1]; s.fu = v[2]; } else s.z = v[1] || ''; draw(); }
    el.addEventListener('click', function (ev) { var t = ev.target.closest('[data-t]'); if (t) { go(+t.dataset.t ? [1, 0, 1] : [0]); $('[data-t="' + s.tab + '"]').focus({ preventScroll: true }); } });
    draw();
    return { go: go };
  }
  function test(ok) {
    Object.keys(CHU).forEach(function (z) { var c = CHU[z], q = ju[c.r[3]].q; ok(c.ban.every(function (k) { return q.indexOf(k) >= 0; }) && (z === '斋' || q.indexOf('孛') >= 0), z + ' 同伴与原文'); ok(ju[c.r[3]].go[1] === z, z + ' 去处'); });
    Object.keys(DAN).forEach(function (k) { var g = ju[DAN[k][3]].go; ok('' + g[1] + g[2] === k, k + ' 去处'); });
    ok(G.KE.土 === '水', '土克水');
  }
  G.def('048', { zhi: '同一颗星，跟谁作伴、落在哪里，人就不同。', ju: ju, init: init, test: test });
})();
