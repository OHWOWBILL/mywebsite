/* =========================================================
   三 · 以赋求盘（mod-detective.js）
   给一句赋文：四张盘里找合得上的一张，或补上缺的一柱、一星。
   不合的先划去；点「就是这张」，四张各差在哪一齐写出来。
   ========================================================= */
(function (root) {
  'use strict';
  var D = root.XP_DATA, ENG = root.XP_ENGINE, U = root.XP_UI, BZ = root.BZ, esc = U.esc;
  var HD = ['年', '月', '日', '时'], NO = ['一', '二', '三', '四'], WXS = { '日': '火', '月': '水', '气': '木', '孛': '水', '罗': '火', '计': '土' };

  function mount(box, ctx) {
    var S = { i: 0, pick: null, out: {}, aid: {} };
    D.DETECTIVE_CASES.forEach(function (c, i) { if (c.id === ctx.caseId) S.i = i; });

    function cases() {
      var did = ctx.getDone('detective');
      return '<div class="xp-cases">' + [['pick', '求盘'], ['fill', '补缺']].map(function (g) {
        return '<div class="grp"><small>' + g[1] + '</small>' + U.tabs(D.DETECTIVE_CASES.map(function (c, i) {
          return c.mode === g[0] && { k: i, t: c.title, on: i === S.i, done: did.indexOf(c.id) >= 0 };
        }).filter(Boolean), 'data-case') + '</div>';
      }).join('') + '</div>';
    }

    /* 四柱之间的冲与合，照八字引擎列 */
    function rels(p) {
      var seen = {};
      return BZ.relations(p.map(function (g, i) { return { label: HD[i], gan: BZ.GAN.indexOf(g[0]), zhi: BZ.ZHI.indexOf(g[1]) }; }))
        .filter(function (r) { return /[冲合会]/.test(r.type); })
        .map(function (r) { return r.text.replace(/[年月日时][干支]/g, '').replace(/[、 ]/g, '').replace(/（.*?）/, ''); })
        .filter(function (t) { var k = t.split('').sort().join(''); return seen[k] ? false : (seen[k] = true); });
    }
    function plate(o) {
      if (o.stars) {
        return U.disc({
          r1: 122, r2: 176, label: (o.day ? '昼生' : '夜生') + '，' + o.stars.map(function (s) { return s[0] + '在' + BZ.ZHI[s[1]]; }).join('，'),
          cell: function (z) { return { name: BZ.ZHI[z], cls: z % 2 ? '' : 'yang' }; },
          over: U.txt([180, 180], o.day ? '昼生' : '夜生', 'big') + o.stars.map(function (s) { return U.star(U.pt(92, U.zhiDeg(s[1])), s[0], WXS[s[0]] || s[0], { r: 24 }); }).join('')
        }).replace('xp-disc', 'xp-disc dt-disc');
      }
      return U.pillars(o.pillars.map(function (g, i) { return { hd: HD[i], gz: g, isDay: i === 2 }; }), { day: o.pillars[2][0], lab: false, rows: { ss: S.aid.ss, cg: S.aid.cg } }) +
        (S.aid.rel ? '<p class="rel">' + (rels(o.pillars).map(function (t) { return '<span>' + t + '</span>'; }).join(' ') || '无冲无合') + '</p>' : '');
    }

    function pick(c) {
      var ans = c.answer, done = !!S.pick;
      var lack = function (id) { return c.conds.filter(function (k) { return k.ok.indexOf(id) < 0; }).map(function (k) { return k.t; }); };
      var short = function (id) {            // 不合哪一条，写成一句
        var l = lack(id);
        return l.length > 1 && l.length === c.conds.length ? '两三四'.charAt(l.length - 2) + '条都不合' : '不合' + l.map(function (t) { return '「' + esc(t) + '」'; }).join('');
      };
      var no = function (id) { return '第' + NO[c.options.map(function (o) { return o.id; }).indexOf(id)] + '张'; };
      var side;
      if (!done) {
        side = U.head('要合这几条', '', true) + '<ul class="dt-cond">' + c.conds.map(function (k) { return '<li>' + esc(k.t) + '</li>'; }).join('') + '</ul>';
      } else {
        side = U.head('是' + no(ans), S.pick !== ans ? '<span>选了' + no(S.pick) + '，' + short(S.pick) + '</span>' : '') +
          '<ul class="dt-cond"><li class="hd"><span class="bs">' + NO.map(function (n) { return '<i>' + n + '</i>'; }).join('') + '</span></li>' + c.conds.map(function (k) {
            return '<li>' + esc(k.t) + '<span class="bs">' + c.options.map(function (o) { var y = k.ok.indexOf(o.id) >= 0; return '<i' + (y ? ' class="y"' : '') + '>' + (y ? '合' : '—') + '</i>'; }).join('') + '</span></li>';
          }).join('') + '</ul>' +
          U.opts([ans].concat(c.options.map(function (o) { return o.id; }).filter(function (id) { return id !== ans; })).map(function (id) {
            return { n: no(id), t: c.options.filter(function (o) { return o.id === id; })[0].why };
          }));
      }
      var aids = c.system === 'bazi' ? '<div class="dt-aid" role="group" aria-label="看">' + [['ss', '十神'], ['cg', '藏干'], ['rel', '冲合']].map(function (a) {
        return '<button type="button" data-aid="' + a[0] + '" aria-pressed="' + !!S.aid[a[0]] + '"' + (S.aid[a[0]] ? ' class="on"' : '') + '>' + a[1] + '</button>';
      }).join('') + '</div>' : '<small class="end">铺底的是阳宫</small>';
      return '<div class="xp-ph"><p class="xp-ask">' + esc(c.prompt) + '</p>' + aids + '</div><div class="dt-four">' + c.options.map(function (o, i) {
        var out = S.out[o.id] && !done;
        return '<div class="dt-one' + (out ? ' out' : '') + (done && o.id === ans ? ' yes' : '') + '"><span class="no">' + NO[i] + '</span>' + plate(o) +
          (done ? '<p class="say">' + (lack(o.id).length ? short(o.id) : '句句都合') + '</p>'
            : '<div class="act"><button type="button" data-out="' + o.id + '">' + (out ? '恢复' : '划去') + '</button><button type="button" class="this" data-this="' + o.id + '">就是这张</button></div>') + '</div>';
      }).join('') + '</div>' + (done ? '<div class="xp-ph"><button type="button" class="xp-link end" data-again="1">重来</button></div>' : '') + '\u0000' + side;
    }

    function fill(c) {
      var cur = S.pick && c.choices.filter(function (x) { return x.id === S.pick; })[0], right = c.choices.filter(function (x) { return x.correct; })[0];
      var word = function (x) { return c.cells ? '<b class="wx-' + x.wx + '">' + esc(x.label) + '</b>' : U.gz(x.label); };
      var main;
      if (c.cells) {
        main = '<div class="xp-gz dt-cells" style="--n:' + c.cells.length + '">' + c.cells.map(function (k) {
          var x = k.n ? k : cur && { n: cur.label, wx: cur.wx, sub: cur.wx };
          return '<div class="c' + (k.n ? '' : ' x0' + (x ? ' off' : ' blank now')) + '"' + (!k.n && x ? ' data-again="1"' : '') + '><i>' + k.hd + '</i><i class="g">' + (x ? '<b class="wx-' + x.wx + '">' + x.n + '</b>' : '') + '</i><i>' + (x ? x.sub || '&nbsp;' : '&nbsp;') + '</i></div>';
        }).join('') + '</div>';
      } else {
        main = U.pillars(c.pillars.map(function (g, i) {
          var blank = !g;
          return { hd: HD[i] + '柱', gz: g || (cur && cur.label), isDay: i === 2, cls: blank ? (cur ? 'off' : 'now') : '', attr: blank && cur ? ' data-again="1" title="拿掉"' : '' };
        }), { day: c.pillars[2][0], rows: { ss: 1, cg: 1 } });
      }
      var side = !cur ? U.head('缺一' + (c.cells ? '星' : '柱'), '', true)
        : U.head('补' + esc(right.label), cur !== right ? '<span>放了' + word(cur) + '</span>' : '') + U.sec('理', U.para(cur.explain)) +
          (c.more || []).map(function (r) { return U.sec('原文', U.cite(r)); }).join('') +
          U.opts([right].concat(c.choices).filter(function (x, i, L) { return x !== cur && L.indexOf(x) === i; }).map(function (x) { return { n: word(x), mark: x.correct ? '合' : '不合', t: x.explain }; }));
      return '<div class="xp-ph"><h2>' + esc(c.title) + '</h2>' + (cur ? '<button type="button" class="xp-link end" data-again="1">重来</button>' : '') + '</div>' + main +
        '<p class="xp-ask">' + esc(c.prompt) + '</p><div class="xp-tiles few" style="--n:4">' + c.choices.map(function (x) {
          return '<button type="button" class="xp-tile' + (x === cur ? ' on' : '') + '" data-this="' + x.id + '" aria-pressed="' + (x === cur) + '">' + word(x) + '<small>' + (c.cells ? x.wx : U.ss(c.pillars[2][0], x.label[0])) + '</small></button>';
        }).join('') + '</div>\u0000' + side;
    }

    function render() {
      var c = D.DETECTIVE_CASES[S.i], p = (c.mode === 'pick' ? pick(c) : fill(c)).split('\u0000');
      box.innerHTML = cases() + U.lead(c.ref, c.quote) + '<div class="xp-ws"><section class="xp-pan">' + p[0] + '</section><aside class="xp-side" aria-live="polite">' + p[1] + '</aside></div>';
    }
    function onClick(ev) {
      var e = ev.target.closest('[data-case],[data-aid],[data-out],[data-this],[data-again]');
      if (!e) return;
      var k = e.dataset, c = D.DETECTIVE_CASES[S.i];
      if (k.case != null) { S.i = +k.case; S.pick = null; S.out = {}; ctx.setCase(D.DETECTIVE_CASES[S.i].id); }
      else if (k.aid) S.aid[k.aid] = !S.aid[k.aid];
      else if (k.out) S.out[k.out] = !S.out[k.out];
      else if (k.this) { S.pick = k.this; ctx.markDone('detective', c.id); }
      else if (k.again) { S.pick = null; S.out = {}; }
      U.redraw(box, render);
      if (k.this) U.peek(box);
    }
    box.addEventListener('click', onClick);
    render();
    return function () { box.removeEventListener('click', onClick); };
  }

  root.XP_MODS = root.XP_MODS || {};
  root.XP_MODS.detective = { mount: mount };
})(this);
