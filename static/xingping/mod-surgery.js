/* =========================================================
   一 · 成败救应（mod-surgery.js）
   子平六格：放一个字看格怎么破，再放一个字看救不救得回来。
   星入宫四题：把星挪到各宫，看虚实夹拱。
   对错问 XP_ENGINE，话都在 XP_DATA。
   ========================================================= */
(function (root) {
  'use strict';
  var D = root.XP_DATA, ENG = root.XP_ENGINE, U = root.XP_UI, QZ = root.QZ, esc = U.esc;
  var HD = ['年柱', '月柱', '日柱', '时柱'];

  function find(list, id) { for (var i = 0; i < list.length; i++) if (list[i].id === id) return i; return -1; }

  function mount(box, ctx) {
    var S = { star: false, i: 0, put: null, save: null, seen: false, pos: {}, sel: null };

    function enter(star, i) {
      S.star = star; S.i = i; S.put = S.save = null; S.seen = false;
      if (star) {
        var t = D.SURGERY_STAR_TASKS[i];
        S.pos = {}; t.stars.forEach(function (s) { S.pos[s.id] = s.zhi; });
        S.sel = t.stars[0].id;
      }
    }
    var b = find(D.SURGERY_BAZI, ctx.caseId), st = find(D.SURGERY_STAR_TASKS, ctx.caseId);
    if (st >= 0 || ctx.caseId === 'star') enter(true, Math.max(0, st)); else enter(false, Math.max(0, b));

    function cases() {
      var did = ctx.getDone('surgery');
      return '<div class="xp-cases"><div class="grp">' + U.tabs(D.SURGERY_BAZI.map(function (c, i) {
        return { k: i, t: c.pattern, on: !S.star && i === S.i, done: did.indexOf('bz:' + c.id) >= 0 };
      }), 'data-bz') + '</div><div class="grp"><small>星入宫</small>' + U.tabs(D.SURGERY_STAR_TASKS.map(function (t, i) {
        return { k: i, t: t.title, on: S.star && i === S.i, done: did.indexOf('st:' + t.id) >= 0 };
      }), 'data-st') + '</div></div>';
    }

    /* —— 子平六格 —— */
    function bazi() {
      var c = D.SURGERY_BAZI[S.i], day = c.dayMaster;
      var get = function (id) { return id ? c.candidates[find(c.candidates, id)] : null; };
      var put = get(S.put), save = get(S.save), hit = put && c.breakIds.indexOf(put.id) >= 0;
      var ok = ENG.evalBaziSurgery(c, { breakId: S.put, rescueId: S.save }).status === 'rescued';
      if (ok) { S.seen = true; ctx.markDone('surgery', 'bz:' + c.id); }
      var M = c.marks || ['破', '不破'];

      var cols = c.pillars.map(function (p, i) { return { hd: HD[i], gz: p.gan + p.zhi, role: esc(p.role), isDay: i === 2 }; });
      cols.push({ hd: '添', gz: put && put.label, cls: 'x0' + (put ? ' off' : ' now'), attr: put ? ' data-off="put" title="拿掉"' : '' });
      cols.push({ hd: '再添', gz: save && save.label, cls: save ? 'off' : hit ? 'now' : '', attr: save ? ' data-off="save" title="拿掉"' : '' });

      var name = function (x) { return U.gz(x.label); };
      var put1 = function (w, x) { return '<span>' + w + ' ' + name(x) + ' ' + esc(x.tag) + '</span>'; };
      var side;
      if (!put) {
        side = U.head(c.marks ? '纯一' : '成格') + U.sec('理', U.para(c.stand));
      } else if (!save) {
        side = U.head(hit ? (c.marks ? '混杂' : '破格') : M[1], put1('添', put)) + U.sec('理', U.para(c.put[put.id].t));
        if (hit) {
          side += U.sec('原文', U.cite(c.refs[c.proof.put[0]], c.proof.put[1])) +
            U.opts(c.candidates.filter(function (x) { return x !== put; }).map(function (x) {
              return { n: name(x), sub: x.tag, mark: M[c.breakIds.indexOf(x.id) >= 0 ? 0 : 1], t: c.put[x.id].t };
            }));
        }
      } else {
        var says = c.save[put.id], good = c.rescueByBreak[put.id];
        side = U.head(ok ? '有救' : '救不回', put1('添', put) + put1('再添', save)) + U.sec('理', U.para(says[save.id].t));
        if (ok) side += U.sec('原文', U.cite(c.refs[c.proof.save[0]], c.proof.save[1]));
        if (S.seen) {
          side += U.opts(c.candidates.filter(function (x) { return x !== put && x !== save; }).map(function (x) {
            return { n: name(x), sub: x.tag, mark: good.indexOf(x.id) >= 0 ? '有救' : '救不回', t: says[x.id].t };
          }));
        }
      }

      box.innerHTML = cases() + U.lead(c.refs[c.lead[0]], c.lead[1]) +
        '<div class="xp-ws"><section class="xp-pan">' +
        '<div class="xp-ph"><h2>' + esc(c.pattern) + '</h2><small>' + esc(c.subtitle) + '</small>' + (put ? '<button type="button" class="xp-link end" data-off="put">重来</button>' : '') + '</div>' +
        U.pillars(cols, { day: day }) + '<div class="xp-arcs"></div>' +
        '<p class="xp-ask">' + (hit ? '再放哪个字救得回来？' : esc(c.ask || '放哪个字会破？')) + '</p>' +
        '<div class="xp-tiles">' + c.candidates.map(function (x) {
          var on = x === put || x === save;
          return '<button type="button" class="xp-tile' + (on ? ' on' : '') + '" data-pick="' + x.id + '" aria-pressed="' + on + '">' + U.gz(x.label) + '<small>' + esc(x.tag) + '</small></button>';
        }).join('') + '</div></section><aside class="xp-side" aria-live="polite">' + side + '</aside></div>';

      var L = c.base.map(function (l) { return l.slice(0, 3); });
      if (put) c.put[put.id].l.forEach(function (l) { L.push([l[0], l[1], l[2], l[3], ok && l[3] < 0]); });
      if (save) L = L.concat(c.save[put.id][save.id].l);
      drawArcs(L);
    }
    function drawArcs(L) {
      var host = box.querySelector('.xp-arcs');
      draw = function () {
        var x0 = host.getBoundingClientRect().left;
        U.arcs(host, L, function (i) { var r = box.querySelector('[data-col="' + i + '"]').getBoundingClientRect(); return r.left + r.width / 2 - x0; }, { h: 104 });
      };
      draw();
    }
    var draw = null;

    /* —— 星入宫 —— */
    function starSay(s, z, t, all) {
      var P = D.STAR_PALACES[z], d = (z - t.mingZhi + 12) % 12, where = P.name + '宫' + P.house + '，' + P.tier;
      var home = QZ.LORD[z] === s.id;
      if (s.kind === 'benign') {
        var both = all.filter(function (x) { return x.kind === 'benign' && x.id !== s.id; }).map(function (x) { return (S.pos[x.id] - t.mingZhi + 12) % 12; });
        if (d === 0) return '坐在命宫，强宫得力，这是实守。' + (home ? '寅宫本属木，木来又是归垣。' : '');
        if (d === 1 || d === 11) return where + '。紧挨着命宫，夹住一边' + (both.indexOf(12 - d) >= 0 ? '，另一边也有星，夹成了。' : '，另一边还空着。');
        if (d === 4 || d === 8) return where + '。与寅三合，从三方照命' + (both.indexOf(12 - d) >= 0 ? '，两方都有星，拱成了。' : '，拱住一方。');
        if (d === 6) return where + '。正对命宫，从对宫照过来。';
        return where + '。' + (P.strong ? '力用得足，却照不到命宫。' : '弱宫里有力使不出，也照不到命宫。') + (home ? '倒是归垣。' : '');
      }
      if (d === 0) return '占着命宫，又是强宫，煞坐实了。';
      if (d === 4 || d === 8) return where + '。与寅三合，煞照得进命宫。';
      if (d === 6) return where + '。正冲命宫。';
      return where + '。' + (P.strong ? '离了命宫，却占着强宫，煞得了力。' : '落在弱宫，又不照命，有力使不出。');
    }
    function stars() {
      var t = D.SURGERY_STAR_TASKS[S.i], ming = t.mingZhi;
      var all = t.stars.map(function (s) { return { id: s.id, n: s.n, kind: s.kind, zhi: S.pos[s.id] }; });
      var done = t.check(ENG.evalStarFormation(ming, all));
      if (done) ctx.markDone('surgery', 'st:' + t.id);

      var at = {}, xy = {}, lines = '', over = '';
      t.stars.forEach(function (s) { (at[S.pos[s.id]] = at[S.pos[s.id]] || []).push(s.id); });
      t.stars.forEach(function (s) {
        var g = at[S.pos[s.id]], k = g.indexOf(s.id) - (g.length - 1) / 2;
        xy[s.id] = U.pt(94, U.zhiDeg(S.pos[s.id]) + k * 22);
      });
      t.stars.forEach(function (s) {
        var d = (S.pos[s.id] - ming + 12) % 12, w = { 1: '夹', 11: '夹', 4: '拱', 8: '拱', 6: s.kind === 'benign' ? '照' : '冲' }[d];
        if (!w || (s.kind !== 'benign' && w === '夹')) return;
        if (s.kind !== 'benign' && w === '拱') w = '照';
        var a = xy[s.id], e = U.pt(118, U.zhiDeg(ming)), m = [(a[0] + e[0]) / 2, (a[1] + e[1]) / 2], cls = s.kind === 'benign' ? 'good' : 'bad';
        lines += '<path class="ln ' + cls + '" d="M' + a + 'L' + e + '"/>' + U.txt(m, w, 'lt ' + cls);
      });
      t.stars.forEach(function (s) {
        over += U.star(xy[s.id], s.n, s.wx, { cls: 'drag' + (S.sel === s.id ? ' on' : ''), hit: 24, attr: ' data-star="' + s.id + '" tabindex="0" role="button" aria-label="' + s.n + '，在' + D.STAR_PALACES[S.pos[s.id]].name + '宫"' });
      });

      box.innerHTML = cases() + U.lead(t.ref, t.lead) +
        '<div class="xp-ws"><section class="xp-pan">' +
        '<div class="xp-ph"><h2>命立寅宫</h2><small>铺底的是强宫</small><button type="button" class="xp-link end" data-again="1">重来</button></div>' +
        U.disc({
          label: '命立寅宫的十二宫',
          cell: function (z) {
            var P = D.STAR_PALACES[z];
            return { name: P.name, sub: P.house, cls: 'pick' + (z === ming ? ' ming' : P.strong ? ' strong' : ''), tcls: z === ming ? 'ming' : P.strong ? '' : 'weak' };
          },
          over: lines + over
        }) +
        '<p class="xp-ask">' + esc(t.ask) + '</p>' +
        '<div class="xp-tiles few" style="--n:' + t.stars.length + '">' + t.stars.map(function (s) {
          return '<button type="button" class="xp-tile' + (S.sel === s.id ? ' on' : '') + '" data-sel="' + s.id + '" aria-pressed="' + (S.sel === s.id) + '"><b class="wx-' + s.wx + '">' + s.n + '</b><small>' + s.tag + ' · 在' + D.STAR_PALACES[S.pos[s.id]].name + '</small></button>';
        }).join('') + '</div></section><aside class="xp-side" aria-live="polite">' +
        (done ? U.head(esc(t.done)) : U.head('未成', '', true)) +
        t.stars.map(function (s) { return U.sec('<b class="wx-' + s.wx + '">' + s.n + '</b>', U.para(starSay(s, S.pos[s.id], t, t.stars))); }).join('') +
        (done ? U.sec('理', U.para(t.why)) + U.sec('原文', U.cite(t.ref)) : '') + '</aside></div>';
    }

    function render() { draw = null; U.redraw(box, S.star ? stars : bazi); }
    function go(star, i) { enter(star, i); ctx.setCase((star ? D.SURGERY_STAR_TASKS : D.SURGERY_BAZI)[i].id); render(); }

    /* 拖星：按住挪到别的宫，松手落下；没挪动就算选中。选中以后点宫也落得下去 */
    var drag = null;
    function svgPos(ev) {
      var svg = box.querySelector('.xp-disc'), r = svg.getBoundingClientRect();
      return [2 + (ev.clientX - r.left) * 356 / r.width, 2 + (ev.clientY - r.top) * 356 / r.height];
    }
    function zhiAt(p) {
      var dx = p[0] - 180, dy = p[1] - 180;
      if (dx * dx + dy * dy < 900) return -1;
      return ((Math.round((Math.atan2(dy, dx) * 180 / Math.PI + 90) / 30) + 6) % 12 + 12) % 12;
    }
    function onDown(ev) {
      var g = ev.target.closest && ev.target.closest('[data-star]');
      if (!g) return;
      ev.preventDefault();
      drag = { id: g.dataset.star, g: g, p: svgPos(ev), z: -1, moved: false };
      g.setPointerCapture(ev.pointerId);
    }
    function onMove(ev) {
      if (!drag) return;
      var p = svgPos(ev);
      if (!drag.moved && Math.abs(p[0] - drag.p[0]) + Math.abs(p[1] - drag.p[1]) < 6) return;
      drag.moved = true;
      drag.g.setAttribute('transform', 'translate(' + p[0].toFixed(1) + ' ' + p[1].toFixed(1) + ')');
      var z = zhiAt(p);
      if (z !== drag.z) {
        drag.z = z;
        box.querySelectorAll('.gs.over').forEach(function (e) { e.classList.remove('over'); });
        var e = z >= 0 && box.querySelector('.gs[data-zhi="' + z + '"]');
        if (e) e.classList.add('over');
      }
    }
    function onUp() {
      if (!drag) return;
      var d = drag; drag = null;
      S.sel = d.id;
      if (d.moved && d.z >= 0) S.pos[d.id] = d.z;
      render();
      if (d.moved) U.peek(box);
    }
    function onKey(ev) {
      var g = ev.target.closest && ev.target.closest('[data-star]');
      if (!g || (ev.key !== 'ArrowLeft' && ev.key !== 'ArrowRight')) return;
      ev.preventDefault();
      S.sel = g.dataset.star; S.pos[S.sel] = (S.pos[S.sel] + (ev.key === 'ArrowRight' ? 1 : 11)) % 12;
      render();
      box.querySelector('[data-star="' + S.sel + '"]').focus();
    }

    function onClick(ev) {
      var e = ev.target.closest('[data-bz],[data-st],[data-off],[data-pick],[data-again],[data-sel],.gs[data-zhi]');
      if (!e) return;
      var k = e.dataset;
      if (k.bz != null) return go(false, +k.bz);
      if (k.st != null) return go(true, +k.st);
      if (k.again) enter(true, S.i);
      else if (k.sel) S.sel = k.sel;
      else if (k.zhi != null) S.pos[S.sel] = +k.zhi;
      else if (k.off === 'put') { S.put = S.save = null; S.seen = false; }
      else if (k.off === 'save') S.save = null;
      else if (k.pick) {
        var c = D.SURGERY_BAZI[S.i], hit = c.breakIds.indexOf(S.put) >= 0;
        if (k.pick === S.put) { S.put = S.save = null; S.seen = false; }
        else if (k.pick === S.save) S.save = null;
        else if (hit) S.save = k.pick;
        else S.put = k.pick;
      }
      render();
      if (k.pick || k.zhi != null) U.peek(box);
    }
    function onResize() { if (draw) draw(); }

    box.addEventListener('click', onClick);
    box.addEventListener('pointerdown', onDown);
    box.addEventListener('pointermove', onMove);
    box.addEventListener('pointerup', onUp);
    box.addEventListener('pointercancel', onUp);
    box.addEventListener('keydown', onKey);
    root.addEventListener('resize', onResize);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(onResize);
    render();
    return function () {
      box.removeEventListener('click', onClick);
      box.removeEventListener('pointerdown', onDown);
      box.removeEventListener('pointermove', onMove);
      box.removeEventListener('pointerup', onUp);
      box.removeEventListener('pointercancel', onUp);
      box.removeEventListener('keydown', onKey);
      root.removeEventListener('resize', onResize);
    };
  }

  root.XP_MODS = root.XP_MODS || {};
  root.XP_MODS.surgery = { mount: mount };
})(this);
