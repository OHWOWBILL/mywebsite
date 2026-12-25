/* =========================================================
   四 · 行限（mod-limit.js）
   一只环：外圈二十八宿照实宽，里圈十二宫；一条零到八十岁的轴。
   拖到哪一岁，环上就指到哪一宿、哪一宫；走到险处，问是哪一种、怎么解。
   宿的宽窄问 XP_ENGINE.computeXiuTimeline；岁差取成书的明万历间，
   这样宿与宫对得上书里说的（氐在卯、星在午、参在申、女在子）。
   ========================================================= */
(function (root) {
  'use strict';
  var D = root.XP_DATA, ENG = root.XP_ENGINE, U = root.XP_UI, QZ = root.QZ, esc = U.esc;
  var EPOCH = Date.UTC(1600, 0, 1, 12);
  var GROUP = { '木': '木、气', '火': '火、罗', '土': '土、计', '金': '金', '水': '水、孛' };
  /* 险处的原局：[星, 落在哪一宿]，tag 写在限宫边上 */
  var PUT = {
    lim_chandu: { stars: [['土', 0], ['木', 9], ['金', 2]] },
    lim_sharen: { stars: [['木', 24], ['气', 24]], tag: '刃' },
    lim_yunu: { stars: [['孛', 20]] },
    lim_gongdu: { stars: [['木', 9], ['气', 9]] }
  };
  var WXS = { '木': '木', '气': '木', '火': '火', '土': '土', '金': '金', '水': '水', '孛': '水' };

  function mount(box, ctx) {
    var tl = ENG.computeXiuTimeline(EPOCH, D.LIMIT_START), SC = D.LIMIT_SCENARIOS;
    var S = { age: SC[0].age, sc: 0, ans: {} };
    SC.forEach(function (s, i) { if (s.id === ctx.caseId) { S.sc = i; S.age = s.age; } });

    function segAt(a) {
      for (var i = 0; i < tl.segments.length; i++) if (a < tl.segments[i].endAge) return tl.segments[i];
      return tl.segments[27];
    }
    /* 这一岁在哪：宿、入宿几度、宫 */
    function at(a) {
      var g = segAt(a), f = Math.min(1, Math.max(0, (a - g.startAge) / g.spanYears)), deg = g.widthDeg * (1 - f);
      var lon = (g.startDeg + deg) % 360, zhi = ((10 - Math.floor(lon / 30)) % 12 + 12) % 12, lord = QZ.XIU[g.xiuIdx].lord;
      return { g: g, i: g.xiuIdx, n: g.name, deg: Math.floor(deg), lon: lon, zhi: zhi, lord: lord, wx: QZ.STAR[lord].wx, s: QZ.STAR[lord].s, gong: QZ.STAR[QZ.LORD[zhi]] };
    }
    function scAt(a) {
      var i = segAt(a).xiuIdx;
      for (var k = 0; k < SC.length; k++) if (SC[k].xiu === null ? SC[k].age === a : SC[k].xiu === i) return k;
      return -1;
    }

    function ring(p) {
      var h = '', o = '', st = tl.starts, sc = SC[S.sc], put = sc && PUT[sc.id];
      for (var i = 0; i < 28; i++) {
        var a2 = U.lonDeg(st[i]), w = tl.widths[i], on = i === p.i;
        h += '<path class="xs' + (on ? ' on' : '') + '" d="' + U.band(138, 176, a2 - w, a2) + '"/>';
        if (w > 4) h += U.txt(U.pt(157, a2 - w / 2), QZ.XIU[i].n, 'xn' + (on ? ' on' : ''));
      }
      SC.forEach(function (s) { if (s.xiu !== null) { var m = U.lonDeg(st[s.xiu]) - tl.widths[s.xiu] / 2, d = U.pt(176, m); h += '<circle class="xian" cx="' + d[0] + '" cy="' + d[1] + '" r="2.6"/>'; } });
      var a = U.lonDeg(p.lon);
      o += '<path class="nd" d="M' + U.pt(44, a) + 'L' + U.pt(62, a) + 'M' + U.pt(138, a) + 'L' + U.pt(176, a) + '"/>';
      if (put) {
        put.stars.forEach(function (s, k) {
          var same = put.stars.filter(function (x) { return x[1] === s[1]; }), j = same.indexOf(s) - (same.length - 1) / 2;
          o += U.star(U.pt(80, U.lonDeg(st[s[1]]) - tl.widths[s[1]] / 2 + j * 20), s[0], WXS[s[0]], { r: 13 });
        });
      }
      o += U.txt([180, 180], S.age + ' 岁', 'big');
      return U.disc({
        r1: 98, r2: 138, label: '限度环，' + S.age + ' 岁行到' + p.n + '宿', under: h, over: o,
        cell: function (z) {
          var on = z === p.zhi;
          return { name: QZ.ZHI[z], sub: QZ.STAR[QZ.LORD[z]].s + (on && put && put.tag ? '·' + put.tag : ''), cls: on ? 'ming' : '', tcls: on ? 'ming' : '' };
        }
      });
    }

    /* 轴：按版心实宽画，字不缩；两头各让出半个滑块 */
    function xOf(a, W) { return 9 + (W - 18) * a / 80; }
    function axis() {
      var host = box.querySelector('.lm-axis'), W = host.clientWidth, cur = at(S.age).i, h = '';
      tl.segments.forEach(function (g) {
        var x = xOf(g.startAge, W), w = xOf(g.endAge, W) - x;
        h += '<rect class="sg' + (g.xiuIdx === cur ? ' on' : '') + '" x="' + x.toFixed(1) + '" y="0.5" width="' + w.toFixed(1) + '" height="25"/>';
        if (w >= 12) h += '<text class="' + (g.xiuIdx === cur ? 'on' : '') + '" x="' + (x + w / 2).toFixed(1) + '" y="13">' + g.name + '</text>';
      });
      for (var y = 0; y <= 80; y += 10) h += '<text class="yr" x="' + xOf(y, W).toFixed(1) + '" y="76">' + y + '</text>';
      var x0 = xOf(S.age, W);
      host.querySelector('svg').outerHTML = '<svg width="' + W + '" height="84" aria-hidden="true">' + h + '<path class="nd" d="M' + x0 + ' 0V38"/></svg>';
      host.querySelectorAll('[data-sc]').forEach(function (b) { b.style.left = xOf(SC[+b.dataset.sc].age, W) + 'px'; b.classList.toggle('on', +b.dataset.sc === S.sc); });
    }

    /* 度主喜忌：日度照书上「木气乃土日之杀」，不按五行推 */
    function likes(p) {
      if (p.lord === 'ri') return [['难', '木、气', '书上说木气乃土日之杀']];
      var G = ENG.wxRel, L = ['木', '火', '土', '金', '水'], f = function (r) { return L.filter(function (x) { return G(x, p.wx) === r; })[0]; };
      var nan = f('ke'), en = f('gen'), yong = L.filter(function (x) { return G(x, nan) === 'ke'; })[0], chou = L.filter(function (x) { return G(x, nan) === 'gen'; })[0];
      return [['恩', GROUP[en], en + '生' + p.wx], ['难', GROUP[nan], nan + '克' + p.wx], ['用', GROUP[yong], '制得住' + nan], ['仇', GROUP[chou], '反去生' + nan]];
    }
    function rows(L) {
      return '<dl class="lm-dl">' + L.map(function (r) { return '<div><dt>' + esc(r[0]) + '</dt><dd>' + esc(r[1]) + (r[2] ? '<small>' + esc(r[2]) + '</small>' : '') + '</dd></div>'; }).join('') + '</dl>';
    }
    function yearText(y) { var m = Math.round(y * 12), a = Math.floor(m / 12), b = m % 12; return (a ? a + ' 年' : '') + (b ? (a ? '零 ' : '') + b + ' 个月' : ''); }

    function paint() {
      var p = at(S.age), sc = SC[S.sc], q = function (s) { return box.querySelector(s); }, ans = sc && (S.ans[sc.id] = S.ans[sc.id] || {});
      q('.lm-ring').innerHTML = ring(p);
      axis();
      var name = p.n + p.s + '度';
      q('.lm-facts').innerHTML = '<h2>' + (sc && sc.xiu === null ? sc.title : name) + '</h2>' + rows(sc ? sc.facts : [
        ['限度', p.n + (p.deg ? QZ.cnNum(p.deg) : '初') + '度，' + p.s + '为度主'], ['限宫', QZ.ZHI[p.zhi] + '，' + p.gong.s + '为宫主'],
        ['宿宽', p.g.widthDeg.toFixed(1) + '°，走 ' + yearText(p.g.spanYears)]
      ]);
      q('.lm-q').innerHTML = !sc ? '' : '<p class="xp-ask">' + esc(sc.question1) + '</p><div class="lm-opt">' + sc.hazards.map(function (h) {
        return '<button type="button" data-h="' + h.id + '" aria-pressed="' + (ans.h === h.id) + '"' + (ans.h === h.id ? ' class="on"' : '') + '>' + esc(h.label) + '</button>';
      }).join('') + '</div>' + (ans.h ? '<p class="xp-ask">' + esc(sc.question2) + '</p><div class="lm-opt two">' + sc.rescues.map(function (r) {
        return '<button type="button" data-r="' + r.id + '" aria-pressed="' + (ans.r === r.id) + '"' + (ans.r === r.id ? ' class="on"' : '') + '>' + esc(r.label) + '</button>';
      }).join('') + '</div>' : '');

      var side;
      if (sc && ans.h) {
        var pick = function (L, id) { return L.filter(function (x) { return x.id === id; })[0]; };
        var hz = pick(sc.hazards, sc.correctHazard), my = pick(sc.hazards, ans.h), ok = ENG.evalLimitMine(sc, ans.h, ans.r);
        side = U.head(esc(hz.label), ok.hazardOk ? '' : '<span>选了' + esc(my.label) + '</span>') + U.sec('理', U.para(hz.why)) +
          U.opts(sc.hazards.filter(function (x) { return x !== hz; }).map(function (x) { return { n: '不是', mark: x.label, t: x.why }; }));
        if (ans.r) {
          var rs = pick(sc.rescues, sc.correctRescue), no = sc.rescues.filter(function (x) { return x !== rs; })[0];
          side += U.sec('解', '<p><b>' + esc(rs.label) + '</b></p>' + U.para(rs.why) + '<p><small>不是「' + esc(no.label) + '」：' + esc(no.why) + '</small></p>') + U.sec('原文', U.cite(sc.ref));
        }
      } else {
        var lk = likes(p);
        side = U.head(S.age + ' 岁，行到' + name, '', true) + (sc && sc.xiu === null ? '' : rows(lk)) +
          (sc ? '' : U.sec('理', U.para(p.lord === 'ri' ? '限行日度，怕木气藏在度里。' : '限行' + p.wx + '度，见' + GROUP[pickWx(lk, '恩')] + '是恩，见' + GROUP[pickWx(lk, '难')] + '是难；难星到了，要有' + GROUP[pickWx(lk, '用')] + '来制。') + U.para('宿有宽窄，走的年数就不一样：井宿三十度走近七年，觜宿一度只三个月。')));
      }
      q('.xp-side').innerHTML = side;
      box.querySelectorAll('[data-case]').forEach(function (b) { var on = +b.dataset.case === S.sc; b.classList.toggle('on', on); b.setAttribute('aria-selected', on); b.classList.toggle('did', ctx.getDone('limit').indexOf(SC[+b.dataset.case].id) >= 0); });
    }
    function pickWx(L, k) { return L.filter(function (r) { return r[0] === k; })[0][1][0]; }

    box.innerHTML = '<div class="xp-cases">' + U.tabs(SC.map(function (s, i) { return { k: i, t: s.title }; }), 'data-case') + '</div>' + U.lead(D.LIMIT_LEAD.ref, D.LIMIT_LEAD.text) +
      '<div class="xp-ws"><section class="xp-pan"><div class="lm"><div class="lm-ring"></div><div class="lm-facts"></div>' +
      '<div class="lm-line"><div class="lm-marks">' + '</div><div class="lm-axis">' + SC.map(function (s, i) { return '<button type="button" data-sc="' + i + '">' + esc(s.mark) + '</button>'; }).join('') +
      '<svg></svg><input type="range" class="xp-range" id="lmAge" min="0" max="80" step="1" value="' + S.age + '" aria-label="岁数"></div></div>' +
      '<div class="lm-q"></div></div></section><aside class="xp-side" aria-live="polite"></aside></div>';
    paint();

    function go(i) { S.sc = i; S.age = SC[i].age; box.querySelector('#lmAge').value = S.age; ctx.setCase(SC[i].id); paint(); }
    function onClick(ev) {
      var e = ev.target.closest('[data-case],[data-sc],[data-h],[data-r]');
      if (!e) return;
      var k = e.dataset, sc = SC[S.sc];
      if (k.case != null) return go(+k.case);
      if (k.sc != null) return go(+k.sc);
      if (k.h) S.ans[sc.id].h = k.h;
      if (k.r) { S.ans[sc.id].r = k.r; ctx.markDone('limit', sc.id); }
      paint();
    }
    function onInput(ev) { if (ev.target.id === 'lmAge') { S.age = +ev.target.value; S.sc = scAt(S.age); paint(); } }
    function onResize() { axis(); }
    box.addEventListener('click', onClick);
    box.addEventListener('input', onInput);
    root.addEventListener('resize', onResize);
    return function () {
      box.removeEventListener('click', onClick);
      box.removeEventListener('input', onInput);
      root.removeEventListener('resize', onResize);
    };
  }

  root.XP_MODS = root.XP_MODS || {};
  root.XP_MODS.limit = { mount: mount };
})(this);
