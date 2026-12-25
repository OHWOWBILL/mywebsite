/* =========================================================
   二 · 星平对照（mod-mirror.js）
   同一刻：四柱在左，星盘在右。翻时辰、翻节气，或拖时刻，
   两边各动什么，右栏写出来；换一个看点，两边相当的字同时亮。
   排盘全问 BZ、QZ、QZ_ENGINE，这里只画。
   ========================================================= */
(function (root) {
  'use strict';
  var D = root.XP_DATA, U = root.XP_UI, BZ = root.BZ, QZ = root.QZ, QE = root.QZ_ENGINE, esc = U.esc;
  var HOUR = 3600e3, DAY = 86400e3, GEN = QE.WX_GEN, KE = QE.WX_KE;
  var FIVE = ['mu', 'qi', 'huo', 'luo', 'tu', 'ji', 'jin', 'shui', 'bo'];      // 五星与四余；日月不入恩难
  var DAYSET = ['ri', 'mu', 'tu', 'qi', 'ji', 'shui', 'bo'], NIGHTSET = ['yue', 'huo', 'jin', 'luo'];
  var HD = ['年柱', '月柱', '日柱', '时柱'];

  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function wall(p) { return Date.UTC(p.y, p.mo - 1, p.d, p.h, p.mi || 0); }
  function sn(id) { return QZ.STAR[id].s; }
  function cn(n) { return QZ.cnNum(n) === '初' ? '当' : QZ.cnNum(n); }

  function mount(box, ctx) {
    var S = { lens: 0, preset: 0, geo: D.MIRROR_PRESETS[0], w: wall(D.MIRROR_PRESETS[0]), age: 30, from: null, slide: false };
    D.MIRROR_LENSES.forEach(function (l, i) { if (l.id === ctx.caseId) S.lens = i; });

    /* —— 算：两张盘，加上恩难、限、运 —— */
    function calc(w) {
      var t = new Date(w), g = S.geo;
      var q = { y: t.getUTCFullYear(), mo: t.getUTCMonth() + 1, d: t.getUTCDate(), h: t.getUTCHours(), mi: t.getUTCMinutes(), tz: g.tz, lat: g.lat, lon: g.lon, male: g.sex === 'm' };
      if (q.y < 1920 || q.y > 2035) return null;
      var bz = BZ.chart(q), qz = QZ.chart(q);
      if (!bz || !qz) return null;
      var body = QZ.STAR[qz.duZhu].wx, role = {};
      FIVE.forEach(function (id) {
        var x = QZ.STAR[id].wx;
        role[id] = GEN[x] === body ? '恩' : KE[x] === body ? '难' : GEN[body] === x ? '用' : KE[body] === x ? '仇' : '';
      });
      role[qz.duZhu] = '身';
      return { w: w, q: q, bz: bz, qz: qz, az: BZ.analyze(bz), role: role, gz: bz.pillars.map(function (p) { return p.name; }), term: bz.qi.prev };
    }
    function limAt(c, age) { return QE.dongweiAtAge(c.qz, age - 0.5); }        // 与七政页同一算法：取当年年中
    function yunAt(c, age) {
      var y = c.q.y + age - 1, L = c.bz.yun.dayun;
      for (var i = 0; i < L.length; i++) if (y >= L[i].startYear && y <= L[i].endYear) return L[i];
      return null;
    }
    function limRanges(c) {
      var R = {}, last = -1;
      for (var a = 1; a <= 100; a++) { var z = limAt(c, a).zhi; if (z !== last && R[z]) break; (R[z] = R[z] || [a, a])[1] = a; last = z; }
      return R;
    }

    /* —— 右边星盘 —— */
    function spread(L, min) {
      L.sort(function (a, b) { return a.at - b.at; });
      for (var n = 0; n < 60; n++) {
        for (var i = 0; i < L.length; i++) {
          var a = L[i], b = L[(i + 1) % L.length], gap = b.at - a.at + (i === L.length - 1 ? 360 : 0);
          if (gap < min) { a.at -= (min - gap) / 2; b.at += (min - gap) / 2; }
        }
      }
      return L;
    }
    function wheel(c, lens) {
      var qz = c.qz, st = QZ.xiuStarts(qz.utc), asc = U.lonDeg(qz.asc), h = '', o = '';
      if (lens === 'light') {
        var A = U.pt(118, asc + 180), B = U.pt(118, asc + 360);
        h += '<path class="night" d="M' + A + 'A118 118 0 0 1 ' + B + 'Z"/>';
        o += '<path class="hz" d="M' + A + 'L' + U.pt(48, asc + 180) + 'M' + U.pt(48, asc) + 'L' + B + '"/>';        // 中间让出字来
      }
      for (var i = 0; i < 28; i++) {
        var w = ((st[(i + 1) % 28] - st[i]) % 360 + 360) % 360, a2 = U.lonDeg(st[i]), on = lens === 'anchor' && i === qz.ming.xiu;
        h += '<path class="xs' + (on ? ' on' : '') + '" d="' + U.band(160, 177, a2 - w, a2) + '"/>';
        if (w > 4 || on) h += U.txt(U.pt(168.5, a2 - w / 2), QZ.XIU[i].n, 'xn' + (on ? ' on' : ''));
      }
      o += '<path class="asc' + (lens === 'anchor' ? ' on' : '') + '" d="M' + U.pt(lens === 'anchor' ? 62 : 104, asc) + 'L' + U.pt(118, asc) + '"/>';

      var good = qz.day ? DAYSET : NIGHTSET, dim = lens === 'timing' || lens === 'anchor';
      spread(qz.stars.map(function (s) { return { s: s, at: U.lonDeg(s.lon), real: U.lonDeg(s.lon) }; }), 15.5).forEach(function (x) {
        var s = x.s, lit = lens === 'light' ? good.indexOf(s.id) >= 0 : lens === 'power' ? /[身恩难]/.test(c.role[s.id] || '') : false;
        var r = lens === 'power' && c.role[s.id];
        o += '<path class="tk" d="M' + U.pt(118, x.real) + 'L' + U.pt(106, x.at) + '"/>' +
          U.star(U.pt(95, x.at), s.s, s.wx, { r: 11, cls: lit ? 'lit' : 'dim' }) + (r ? U.txt(U.pt(75, x.at), r, 'rl' + (lit ? ' lit' : '')) : '');
      });
      o += U.txt([180, 164], qz.day ? '昼生' : '夜生', 'mid' + (lens === 'light' ? ' lit' : '')) +
        U.txt([180, 184], QZ.xiuText(qz.ming.xiu, qz.ming.xdeg), 'fine') +
        U.txt([180, 201], '度主 ' + sn(qz.duZhu), 'fine');

      var lim = lens === 'timing' && limAt(c, S.age).zhi, R = lens === 'timing' && limRanges(c);
      return U.disc({
        r1: 118, r2: 160, label: '七政四余盘', under: h, over: o,
        cell: function (z) {
          var g = qz.gongs[z], ming = z === qz.ming.zhi, on = lens === 'timing' ? z === lim : lens === 'anchor' && ming;
          return { name: QZ.ZHI[z], sub: R ? (R[z] ? R[z][0] + '–' + R[z][1] : '') : g.house === '命宫' ? '命宫' : g.house, cls: (on ? 'ming' : '') + (R ? ' pick' : ''), tcls: on || ming ? 'ming' : dim ? 'weak' : '' };
        }
      });
    }

    /* —— 左边四柱 —— */
    function isYin(s) { return /印/.test(s); }
    function isGuan(s) { return /官|[煞杀]/.test(s) && s !== '伤官'; }
    function gzTable(c, lens) {
      var day = c.gz[2][0], th = lens === 'light' && c.az.tiaohou ? c.az.tiaohou.y : '';
      var want = function (g) { var s = U.ss(day, g); return lens === 'power' ? isYin(s) || isGuan(s) : th.indexOf(g) >= 0; };
      return U.pillars(c.gz.map(function (g, i) {
        var o = { hd: HD[i], gz: g, isDay: i === 2, lit: '', litk: [] };
        if (i === 2 && (lens === 'anchor' || lens === 'power')) o.lit = 'g';
        if (i === 1 && (lens === 'anchor' || lens === 'light')) o.lit += 'z';
        if (lens === 'light' || lens === 'power') {
          if (i !== 2 && want(g[0])) o.lit += 'g';
          o.litk = U.cang(g[1]).filter(want);
        }
        return o;
      }), { day: day, cls: lens === 'timing' ? '' : 'dim', rows: { ss: 1, cg: 1 } });
    }
    function yunStrip(c) {
      var cur = yunAt(c, S.age);
      return '<div class="mr-yun">' + c.bz.yun.dayun.slice(0, 8).map(function (d) {
        return '<button type="button" data-age="' + d.startAge + '"' + (d === cur ? ' class="on"' : '') + '><small>' + d.startAge + '</small>' + U.gz(d.name) + '</button>';
      }).join('') + '</div>';
    }

    /* —— 两边相当的几样，一行一对 —— */
    function pairs(c, lens) {
      var qz = c.qz, bz = c.bz, az = c.az, day = c.gz[2][0], th = az.tiaohou, R = [];
      if (lens === 'anchor') {
        var n = Math.floor((bz.utc - bz.jie.prev.t) / DAY);
        R.push(['身', '命度' + QZ.xiuText(qz.ming.xiu, qz.ming.xdeg) + '，度主' + sn(qz.duZhu), '日主' + day + U.wxG(day)]);
        R.push(['纲', '命宫' + QZ.ZHI[qz.ming.zhi] + '，宫主' + sn(qz.mingZhu), '月令' + c.gz[1][1] + '，' + bz.jie.prev.n + '后' + cn(n) + '日']);
      } else if (lens === 'light') {
        var good = qz.day ? DAYSET : NIGHTSET;
        var ok = good.filter(function (id) { return qz.byId[id].zhi % 2 === (qz.day ? 0 : 1); });
        var seen = th ? th.stems.map(function (x) {
          return x.gan + (x.tou.length ? '透' + x.tou.join('') + '干' : x.cang.length ? '藏' + x.cang.map(function (k) { return k.pillar; }).join('') + '支' : '不见');
        }).join('，') : '';
        R.push(['看', '太阳在' + QZ.ZHI[qz.byId.ri.zhi] + '，地平' + (qz.day ? '上，昼生' : '下，夜生'), (th ? th.month + '，' + th.season : c.gz[1][1] + '月') + '，' + bz.jie.prev.n + '后']);
        R.push(['喜', good.map(sn).join('') + '，宜' + (qz.day ? '阳宫' : '阴宫'), th ? day + '日生' + c.gz[1][1] + '月，用' + th.y : '']);
        R.push(['得', ok.length ? ok.map(function (id) { return sn(id) + '在' + QZ.ZHI[qz.byId[id].zhi]; }).join('，') : '都不在' + (qz.day ? '阳宫' : '阴宫'), seen]);
      } else if (lens === 'power') {
        var star = function (r) { return FIVE.filter(function (id) { return c.role[id] === r; }).map(function (id) { return sn(id) + '在' + QZ.ZHI[qz.byId[id].zhi]; }).join('，'); };
        var gan = function (re) {
          var tou = [], cang = [];
          c.gz.forEach(function (g, i) {
            if (i !== 2 && re.test(U.ss(day, g[0]))) tou.push(g[0]);
            U.cang(g[1]).forEach(function (k) { if (re.test(U.ss(day, k)) && cang.indexOf(k) < 0) cang.push(k); });
          });
          cang = cang.filter(function (k) { return tou.indexOf(k) < 0; });
          return (tou.length ? tou.join('') + '透' : '') + (tou.length && cang.length ? '，' : '') + (cang.length ? cang.join('') + '藏' : '') || '不见';
        };
        R.push(['身', '度主' + QZ.STAR[qz.duZhu].n + '，属' + QZ.STAR[qz.duZhu].wx, '日主' + day + U.wxG(day)]);
        R.push(['生', '恩：' + star('恩'), '印：' + gan(/印/)]);
        R.push(['克', '难：' + star('难'), '官煞：' + gan(/正官|[七偏][煞杀]/)]);
        R.push(['制', '用：' + star('用'), '食伤：' + gan(/食神|伤官/)]);
        R.push(['党', '仇：' + star('仇'), '财：' + gan(/^[正偏]财$/)]);
      } else {
        var l = limAt(c, S.age), rg = limRanges(c)[l.zhi], y = yunAt(c, S.age), nz = limAt(c, rg[1] + 1), L = bz.yun.dayun;
        var nx = y ? yunAt(c, y.endAge + 1) : L[0];
        R.push(['在', QZ.ZHI[l.zhi] + '宫，' + l.house + '限', y ? y.name + '运' : '未起运']);
        R.push(['起讫', rg[0] + ' 至 ' + rg[1] + ' 岁', y ? y.startAge + ' 至 ' + y.endAge + ' 岁' : '1 至 ' + (L[0].startAge - 1) + ' 岁']);
        R.push(['下一', (rg[1] + 1) + ' 岁入' + QZ.ZHI[nz.zhi] + '宫' + nz.house, nx ? nx.startAge + ' 岁换' + nx.name : '']);
      }
      return '<table class="mr-pair"><thead><tr><th></th><th>星盘</th><th>四柱</th></tr></thead><tbody>' + R.map(function (r) {
        return '<tr><th>' + r[0] + '</th><td>' + esc(r[1]) + '</td><td>' + esc(r[2]) + '</td></tr>';
      }).join('') + '</tbody></table>';
    }
    function title(c, lens) {
      var qz = c.qz, th = c.az.tiaohou;
      if (lens === 'anchor') return '命在' + QZ.ZHI[qz.ming.zhi] + '，令在' + c.gz[1][1];
      if (lens === 'light') return (qz.day ? '昼生' : '夜生') + (th ? '，' + th.season : '');
      if (lens === 'power') return '度主' + QZ.STAR[qz.duZhu].n + '，日主' + c.gz[2][0] + U.wxG(c.gz[2][0]);
      return S.age + ' 岁';
    }

    /* —— 刚才这一翻，两边各动了什么 —— */
    function moved(a, b) {
      var L = [], R = [], z = function (c) { return QZ.ZHI[c.qz.ming.zhi]; }, x = function (c) { return QZ.xiuText(c.qz.ming.xiu, c.qz.ming.xdeg); };
      L.push(z(a) !== z(b) ? '命宫' + z(a) + '换' + z(b) : '命宫仍在' + z(b));
      if (x(a) !== x(b)) L.push('命度' + x(a) + '到' + x(b));
      if (a.qz.day !== b.qz.day) L.push((a.qz.day ? '昼' : '夜') + '生换' + (b.qz.day ? '昼' : '夜') + '生');
      b.gz.forEach(function (g, i) { if (g !== a.gz[i]) R.push(HD[i] + a.gz[i] + '换' + g); });
      return ['星盘：' + L.join('，'), '四柱：' + (R.length ? R.join('，') + (R.length < 4 ? '，其余不动' : '') : '一字不动')];
    }

    /* —— 摆出来 —— */
    var cur = calc(S.w);
    function whenText(c) { return c.q.y + '-' + pad(c.q.mo) + '-' + pad(c.q.d) + 'T' + pad(c.q.h) + ':' + pad(c.q.mi); }
    function paint() {
      var c = cur, l = D.MIRROR_LENSES[S.lens], q = function (s) { return box.querySelector(s); };
      q('[data-lab=h]').textContent = c.gz[3][1] + '时';
      q('[data-lab=t]').textContent = c.term.n;
      q('[data-lab=c]').textContent = S.geo.city;
      q('.mr-gz').innerHTML = gzTable(c, l.id) + (l.id === 'timing' ? yunStrip(c) : '');
      q('.mr-disc').innerHTML = wheel(c, l.id);
      var r = q('#mrMin'); if (!S.slide) r.value = c.q.h * 60 + c.q.mi;
      q('#mrWhen').value = whenText(c);
      q('.xp-side').innerHTML = U.head(title(c, l.id), l.id === 'timing' ? '<span>' + (c.q.y + S.age - 1) + ' 年</span>' : '') + pairs(c, l.id) +
        (S.from && S.from.w !== c.w ? U.sec('变', moved(S.from, c).map(function (t) { return '<p>' + t + '。</p>'; }).join('')) : '') + U.sec('理', U.para(l.text));
      q('.mr-chg').textContent = S.from && S.from.w !== c.w ? short(S.from, c) : '';
    }
    function short(a, b) {          // 手机上右栏在盘下面，翻动时先在盘头写一句
      var L = [], za = a.qz.ming.zhi, zb = b.qz.ming.zhi;
      if (za !== zb) L.push('命宫' + QZ.ZHI[za] + '换' + QZ.ZHI[zb]);
      if (a.qz.day !== b.qz.day) L.push(b.qz.day ? '夜生换昼生' : '昼生换夜生');
      b.gz.forEach(function (g, i) { if (g !== a.gz[i] && L.length < 3) L.push(HD[i] + '换' + g); });
      return L.join('，') || '宫与柱都没换';
    }
    /* 翻过、拖过，才算做过 */
    function did() {
      ctx.markDone('mirror', D.MIRROR_LENSES[S.lens].id);
      box.querySelector('[data-lens="' + S.lens + '"]').classList.add('did');
    }
    function render() {
      var l = D.MIRROR_LENSES[S.lens], did = ctx.getDone('mirror');
      box.innerHTML = '<div class="xp-cases">' + U.tabs(D.MIRROR_LENSES.map(function (x, i) { return { k: i, t: x.name, on: i === S.lens, done: did.indexOf(x.id) >= 0 }; }), 'data-lens') + '</div>' +
        '<div class="mr-leads">' + U.lead(l.starRef, l.starLead) + U.lead(l.baziRef, l.baziLead) + '</div>' +
        '<div class="xp-ws"><section class="xp-pan"><div class="mr">' +
        '<div class="mr-step"><span class="xp-step"><button type="button" data-hour="-1" aria-label="前一时辰">‹</button><b data-lab="h"></b><button type="button" data-hour="1" aria-label="后一时辰">›</button></span>' +
        '<span class="xp-step"><button type="button" data-term="-1" aria-label="前一节气">‹</button><b data-lab="t"></b><button type="button" data-term="1" aria-label="后一节气">›</button></span></div>' +
        '<p class="mr-chg"></p><div class="mr-gz"></div><div class="mr-disc"></div>' +
        '<div class="mr-when">' + (l.id === 'timing' ?
          '<label class="mr-sl"><span>岁</span><input type="range" class="xp-range" id="mrAge" min="1" max="80" value="' + S.age + '" aria-label="岁数"></label>' :
          '') + '<label class="mr-sl"' + (l.id === 'timing' ? ' hidden' : '') + '><span>时刻</span><input type="range" class="xp-range" id="mrMin" min="0" max="1435" step="5" aria-label="时刻"></label>' +
        '<label class="mr-sl"><span data-lab="c"></span><input type="datetime-local" id="mrWhen" min="1920-01-01T00:00" max="2035-12-31T23:59" aria-label="年月日时"></label>' +
        U.seg(D.MIRROR_PRESETS.map(function (p, i) { return { k: i, t: p.label.split(' · ')[0], on: i === S.preset }; }), 'data-preset') + '</div>' +
        '</div></section><aside class="xp-side" aria-live="polite"></aside></div>';
      paint();
    }
    function to(w, keep) {
      var c = calc(w);
      if (!c) return;
      if (!keep) S.from = cur;
      S.w = w; cur = c;
      did();
    }

    function onClick(ev) {
      var e = ev.target.closest('[data-lens],[data-preset],[data-hour],[data-term],[data-age],.gs.pick');
      if (!e) return;
      var k = e.dataset;
      if (k.lens != null) { S.lens = +k.lens; S.from = null; ctx.setCase(D.MIRROR_LENSES[S.lens].id); return render(); }
      if (k.preset != null) {
        S.preset = +k.preset; S.geo = D.MIRROR_PRESETS[S.preset]; S.w = wall(S.geo); S.from = null; cur = calc(S.w);
        box.querySelectorAll('[data-preset]').forEach(function (b) { var on = +b.dataset.preset === S.preset; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
      } else if (k.hour) to(S.w + 2 * HOUR * k.hour);
      else if (k.term) {
        var T = BZ.TERMS, u = S.w - S.geo.tz * HOUR, i = 0;
        while (i < T.length - 1 && T[i + 1].t <= u) i++;
        var t = T[i + +k.term];
        if (t) to(Math.floor((t.t + S.geo.tz * HOUR) / DAY) * DAY + DAY + S.w % DAY);        // 过节一日，时刻不变
      } else if (k.age) age(+k.age);
      else if (k.zhi != null) { var r = limRanges(cur)[k.zhi]; if (r) age(r[0]); }
      paint();
    }
    function age(a) { S.age = Math.max(1, Math.min(80, a)); var r = box.querySelector('#mrAge'); if (r) r.value = S.age; did(); }
    function onInput(ev) {
      if (ev.target.id === 'mrMin') {
        if (!S.slide) { S.slide = true; S.from = cur; }
        to(Math.floor(S.w / DAY) * DAY + ev.target.value * 60e3, true);
        paint();
      } else if (ev.target.id === 'mrAge') { age(+ev.target.value); paint(); }
    }
    function onChange(ev) {
      if (ev.target.id === 'mrMin') S.slide = false;
      if (ev.target.id === 'mrWhen') {
        var m = /^(\d{4})-(\d\d)-(\d\d)T(\d\d):(\d\d)/.exec(ev.target.value);
        if (m) to(Date.UTC(+m[1], m[2] - 1, +m[3], +m[4], +m[5]));
        paint();
      }
    }
    box.addEventListener('click', onClick);
    box.addEventListener('input', onInput);
    box.addEventListener('change', onChange);
    render();
    return function () {
      box.removeEventListener('click', onClick);
      box.removeEventListener('input', onInput);
      box.removeEventListener('change', onChange);
    };
  }

  root.XP_MODS = root.XP_MODS || {};
  root.XP_MODS.mirror = { mount: mount };
})(this);
