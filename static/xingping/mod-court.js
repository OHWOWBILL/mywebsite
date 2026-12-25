/* =========================================================
   五 · 诸家异同（mod-court.js）
   同一个问题，两家说法并排两栏；点哪一家，盘上就照哪一家画，
   右栏写它的理、两家原文，末了是差在哪里。
   ========================================================= */
(function (root) {
  'use strict';
  var D = root.XP_DATA, U = root.XP_UI, esc = U.esc;
  var HD = ['年柱', '月柱', '日柱', '时柱'];

  /* 每题两家各怎么画：
     cols 照年月日时：ss 改写十神，role 是柱底小字，lit、litk 点亮；links 是柱下的线 [从, 到, 字, 好坏] */
  var DRAW = {
    court_guan_pure: {
      A: { cols: [{ ss: '作煞', lit: 'g', role: '一位' }, { lit: 'z', litk: ['辛'], role: '二位' }, { lit: 'g', role: '受三重克' }, { ss: '作煞', lit: 'g', role: '三位' }], links: [[0, 2, '克', -1], [1, 2, '克', -1], [3, 2, '克', -1]] },
      B: { cols: [{ lit: 'g', role: '正官' }, { lit: 'z', litk: ['辛'], role: '提纲正官' }, { lit: 'gz', role: '坐禄任官' }, { lit: 'g', role: '正官' }], links: [[0, 1, '同', 1], [3, 1, '同', 1], [1, 2, '官', 1]] }
    },
    court_cong_zheng: {
      A: { cols: [{ role: '没有火' }, { role: '没有火' }, { lit: 'g', role: '要印比扶' }, { litk: ['乙'], role: '辰藏乙印' }], links: [[0, 2, '克', -1], [3, 2, '生', 0]] },
      B: { cols: [{ lit: 'g', role: '水旺' }, { lit: 'gz', role: '金生水' }, { lit: 'z', role: '无根，从' }, { lit: 'gz', role: '乙随水去' }], links: [[1, 0, '生', 1], [1, 2, '会', 1], [3, 2, '会', 1]] }
    },
    court_outer_inner: {
      A: { cols: [{ lit: 'z' }, { lit: 'z' }, { lit: 'z', role: '三子并冲' }, {}], out: { ss: '暗冲', litk: '', role: '柱中不见' }, links: [[0, 4, '冲', 0], [1, 4, '冲', 0], [2, 4, '冲', 0]] },
      B: { cols: [{}, {}, { lit: 'g', role: '日主任财官' }, {}], out: { ss: '财官', litk: '丁己', role: '丁财己官' }, links: [[4, 2, '官', 1]] }
    }
  };

  /* 午宫放大：外一层是宫，里一层是宿，流年水星到张 */
  function fan(side) {
    var cx = 180, cy = 330;
    var P = function (r, a) { var t = a * Math.PI / 180; return [(cx + Math.cos(t) * r).toFixed(1), (cy + Math.sin(t) * r).toFixed(1)]; };
    var B = function (r1, r2, a, b) { return 'M' + P(r2, a) + 'A' + r2 + ' ' + r2 + ' 0 0 1 ' + P(r2, b) + 'L' + P(r1, b) + 'A' + r1 + ' ' + r1 + ' 0 0 0 ' + P(r1, a) + 'Z'; };
    var xiu = [['张', '月', -118, -96], ['星', '日', -96, -85], ['柳', '土', -85, -62]], a = side === 'A';
    var h = '<path class="gs' + (a ? ' ming' : '') + '" d="' + B(252, 312, -118, -62) + '"/>' + U.txt(P(290, -90), '午宫', 'gz' + (a ? ' ming' : ' weak')) + U.txt(P(268, -90), '宫主日，属火', 'gn' + (a ? ' ming' : ''));
    xiu.forEach(function (x, i) {
      var on = !a && i === 0, m = (x[2] + x[3]) / 2;
      h += '<path class="gs' + (on ? ' ming' : '') + '" d="' + B(196, 252, x[2], x[3]) + '"/>' + U.txt(P(232, m), x[0], 'gz' + (on ? ' ming' : ' weak')) + U.txt(P(212, m), '度主' + x[1], 'gn' + (on ? ' ming' : ''));
    });
    var s = P(134, -107), e = a ? P(250, -98) : P(194, -107), m = P(a ? 178 : 173, a ? -102.4 : -107), cls = a ? 'bad' : 'good';
    h += '<path class="ln ' + cls + '" d="M' + s + 'L' + e + '"/>' + U.txt(m, a ? '克' : '同', 'lt ' + cls) + U.star(s, '水', '水', { r: 16 }) + '<text class="fine" x="' + (+s[0] + 24) + '" y="' + s[1] + '" style="text-anchor:start">流年到午</text>';
    return '<svg class="xp-disc ct-fan" viewBox="28 14 304 210" role="img" aria-label="午宫张度，流年水星到午">' + h + '</svg>';
  }
  /* 寅宫立命：甲盘木坐命，乙盘空着、左右夹、三方拱 */
  function ring(side) {
    var ming = 2, L = side === 'A' ? [['木', '木', 2]] : [['日', '火', 1], ['月', '水', 3], ['木', '木', 6], ['金', '金', 10]], o = '', s = '';
    L.forEach(function (x) {
      var a = U.pt(94, U.zhiDeg(x[2])), e = U.pt(118, U.zhiDeg(ming)), d = (x[2] - ming + 12) % 12;
      if (d) { var w = d === 1 || d === 11 ? '夹' : '拱'; o += '<path class="ln good" d="M' + a + 'L' + e + '"/>' + U.txt([(a[0] + e[0]) / 2, (a[1] + e[1]) / 2], w, 'lt good'); }
      s += U.star(a, x[0], x[1]);
    });
    return U.disc({
      label: side === 'A' ? '木坐寅宫守命' : '寅宫空着，日月夹、木金拱',
      cell: function (z) { var P = D.STAR_PALACES[z], on = z === ming; return { name: P.name, sub: P.house, cls: on ? 'ming' : '', tcls: on ? 'ming' : 'weak' }; },
      over: o + s
    });
  }

  function mount(box, ctx) {
    var S = { i: 0, side: 'A', seen: {} }, draw = null;
    D.COURT_CASES.forEach(function (c, i) { if (c.id === ctx.caseId) S.i = i; });

    function chart(c) {
      if (c.id === 'court_gong_du') return fan(S.side);
      if (c.id === 'court_real_virtual') return ring(S.side);
      var d = DRAW[c.id][S.side], day = c.pillars[2][0];
      var cols = c.pillars.map(function (g, i) { var x = d.cols[i]; return { hd: HD[i], gz: g, isDay: i === 2, ss: x.ss, lit: x.lit || '', litk: x.litk || [], role: x.role }; });
      if (d.out) cols.push({ hd: '冲出', cls: 'x0', role: d.out.role, raw: [d.out.ss, '', '<b class="wx-火 lit">午</b>', ['丁', '己'].map(function (g) { return '<span class="wx-' + U.wxG(g) + (d.out.litk.indexOf(g) >= 0 ? ' lit' : '') + '">' + g + '</span>'; }).join('')] });
      return U.pillars(cols, { day: day, cls: 'dim' }) + '<div class="xp-arcs"></div>';
    }
    function render() {
      var c = D.COURT_CASES[S.i], did = ctx.getDone('court'), cur = S.side === 'A' ? c.sideA : c.sideB;
      box.innerHTML = '<div class="xp-cases">' + U.tabs(D.COURT_CASES.map(function (x, i) { return { k: i, t: x.title, on: i === S.i, done: did.indexOf(x.id) >= 0 }; }), 'data-case') + '</div>' +
        '<p class="xp-lead ct-q">' + esc(c.q) + '</p><div class="xp-ws"><section class="xp-pan">' +
        '<div class="ct-two" role="tablist" aria-label="两家说法">' + [['A', c.sideA], ['B', c.sideB]].map(function (s) {
          var on = s[0] === S.side;
          return '<button type="button" role="tab" data-side="' + s[0] + '" aria-selected="' + on + '"' + (on ? ' class="on"' : '') + '><b>' + esc(s[1].name) + '</b><span>' + esc(s[1].stance) + '</span></button>';
        }).join('') + '</div><div class="ct-pic">' + chart(c) + '</div>' +
        (c.facts ? '<dl class="lm-dl ct-facts">' + c.facts.map(function (f) { return '<div><dt>' + esc(f[0]) + '</dt><dd>' + esc(f[1]) + '</dd></div>'; }).join('') + '</dl>' : '') +
        '</section><aside class="xp-side" aria-live="polite">' + U.head(esc(cur.name), '', true) +
        U.sec('理', cur.steps.map(U.para).join('')) +
        U.sec('原文', [c.sideA, c.sideB].map(function (s) { return '<p class="ct-who">' + esc(s.name) + '</p>' + U.cite(s.ref, s.lead); }).join('')) +
        U.sec('<span class="jin">断</span>', U.para(c.verdict)) + '</aside></div>';
      var host = box.querySelector('.xp-arcs'), h = 0;
      if (host) {
        // 高度照两家里最长的那条弧留，换一家看时下面不跳
        ['A', 'B'].forEach(function (k) { DRAW[c.id][k].links.forEach(function (l) { h = Math.max(h, 28 + Math.abs(l[1] - l[0]) * 16); }); });
        host.style.height = h + 'px';
      }
      draw = host && function () {
        var x0 = host.getBoundingClientRect().left;
        U.arcs(host, DRAW[c.id][S.side].links, function (i) { var r = box.querySelector('[data-col="' + i + '"]').getBoundingClientRect(); return r.left + r.width / 2 - x0; }, { h: h });
      };
      if (draw) draw();
    }
    function onClick(ev) {
      var e = ev.target.closest('[data-case],[data-side]');
      if (!e) return;
      var c;
      if (e.dataset.case != null) { S.i = +e.dataset.case; S.side = 'A'; ctx.setCase(D.COURT_CASES[S.i].id); }
      else {
        S.side = e.dataset.side; c = D.COURT_CASES[S.i];
        if (S.side === 'B') ctx.markDone('court', c.id);        // 两家都看过才算
      }
      U.redraw(box, render);
    }
    function onResize() { if (draw) draw(); }
    box.addEventListener('click', onClick);
    root.addEventListener('resize', onResize);
    render();
    return function () { box.removeEventListener('click', onClick); root.removeEventListener('resize', onResize); };
  }

  root.XP_MODS = root.XP_MODS || {};
  root.XP_MODS.court = { mount: mount };
})(this);
