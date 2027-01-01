// kit: zhu
/* 132 三合聚集／四位纯合／六位相乘 · 一圈十二盏灯，六个字点满；四角方框转一格换一套 */
(function () {
  'use strict';
  var G = window.GJT, ba = G.ba, Z12 = G.ZHI.split('');
  var ju = {
    liu:   { at: '132-007', q: '六位相乘，合起十二支神，无有欠缺也', go: [0, '子卯寅酉午巳'] },
    zichou: { at: '132-007', q: '子与丑合，卯与戌合，寅与亥合，辰与酉合，午与未合，已与申合', go: [0, '子'] },
    sheng: { at: '132-004', q: '带寅申巳亥全者，有五行生气', go: [1, '2-'] },
    zheng: { at: '132-004', q: '带子午卯酉全者，有五行旺气', go: [1, '0-'] },
    mu:    { at: '132-004', q: '带辰戌丑未全者，有五行财气', go: [1, '1-'] },
    tai:   { at: '132-004', q: '刚太则折，如漂风暴雨之至，易盛易衰。要以胎代之', go: [1, '0+'] },
    gan:   { at: '132-001', q: '三个乙为之干三合', go: [2, '0干'] },
    zhi:   { at: '132-001', q: '三个寅，为之支三合', go: [2, '1支'] },
    yin:   { at: '132-001', q: '三个木为之纳音三合', go: [2, '2音'] }
  };
  /* 几个小题，四柱的交给 zhuTai，其余自己画。自画的一题：{ t, w, c, tu, all, paint(svg, s), jian(svg, get, set), duan(s) } */
  function hua(o) {
    return {
      t: o.t,
      init: function (el, api) {
        var s = o.all[0];
        el.innerHTML = '<p class="gt-wen">' + o.w + '</p><div class="gt-stage"><svg class="hint ' + o.c + '" viewBox="0 0 360 ' + (o.h || 240) + '" role="group" aria-label="' + o.t + '">' + o.tu + '</svg></div><div class="gt-jie" aria-live="polite"></div>';
        var svg = el.querySelector('svg');
        function draw() {
          var D = o.duan(s);
          svg.setAttribute('data-s', s); o.paint(svg, s);
          el.querySelector('.gt-jie').innerHTML = '<b class="' + (D.c || '') + '">' + D.b + '</b>' + (D.tong ? '<span class="gt-tong">通用</span>' : '') + '<p>' + D.s + '</p>';
          api.light(D.j);
        }
        function set(v) { svg.classList.remove('hint'); if (v !== s) { s = v; draw(); } }
        if (o.jian) o.jian(svg, function () { return s; }, set);
        function tap(e) { var b = e.target.closest('[data-v]'); if (b) { set(o.next ? o.next(s, b.getAttribute('data-v')) : b.getAttribute('data-v')); return true; } }
        svg.addEventListener('click', tap);
        svg.addEventListener('keydown', function (e) { if ((e.key === 'Enter' || e.key === ' ') && tap(e)) e.preventDefault(); });
        draw();
        return { go: function (v) { set(v[1]); } };
      },
      test: function (ok) { o.all.forEach(function (s) { var D = o.duan(s); ok(D && D.b && D.s && D.j.every(function (k) { return ju[k]; }), o.t + ' ' + s + ' 无断'); }); },
      dian: function (g) { return o.all.indexOf(g) >= 0 && o.duan(g).j; }
    };
  }
  function sub(i) { var o = {}; Object.keys(ju).forEach(function (k) { o[k] = { at: ju[k].at, q: ju[k].q }; if (ju[k].go && ju[k].go[0] === i) o[k].go = [0, ju[k].go[1]]; }); return o; }
  function tai(slug, zhi, ti, more) {
    var bu = ti.map(function (x, i) { return x.pan ? G.zhuTai({ zhi: zhi, ju: sub(i), ti: [x] }) : x; });
    G.def(slug, {
      zhi: zhi, ju: ju,
      init: function (el, api) {
        var cur;
        el.innerHTML = '<div class="t-tabs"></div><div class="t-host"></div>';
        function open(i, v) {
          el.firstChild.innerHTML = api.tabs(ti.map(function (x) { return x.t; }), i, 'data-k');
          el.lastChild.innerHTML = '<div></div>';
          cur = bu[i].init(el.lastChild.firstChild, api);
          if (v !== undefined) cur.go([0, v]);
        }
        el.addEventListener('click', function (e) { var b = e.target.closest('[data-k]'), i; if (b) { i = +b.getAttribute('data-k'); open(i); el.querySelector('[data-k="' + i + '"]').focus({ preventScroll: true }); } });
        open(0);
        return { go: function (v) { open(v[0], v[1]); } };
      },
      test: function (ok, text) {
        bu.forEach(function (b) { b.test(ok, text); });
        Object.keys(ju).forEach(function (k) { var g = ju[k].go, b = g && bu[g[0]]; if (b && b.dian) ok((b.dian(g[1]) || []).indexOf(k) >= 0, k + ' 去处不点亮本句'); });
        if (more) more(ok);
      }
    });
  }
  var RG = 94, CY = 120;
  function P(z, cx) { return G.ring(z, cx, CY, RG); }
  function f(n) { return n.toFixed(1); }
  function deng(cx) { return Z12.map(function (z) { var p = P(z, cx); return '<g class="deng wx-' + G.ZWX[z] + '" data-z="' + z + '" transform="translate(' + f(p.x) + ' ' + f(p.y) + ')"><circle r="18"/><text>' + z + '</text></g>'; }).join(''); }
  var HE = { 子: '丑', 卯: '戌', 寅: '亥', 酉: '辰', 午: '未', 巳: '申' }, LIU = '子卯寅酉午巳', WEI = { 子: '年', 卯: '月', 寅: '日', 酉: '时', 午: '胎', 巳: '命' };
  var SUB = []; for (var n = 0; n < 64; n++) SUB.push(LIU.split('').filter(function (z, i) { return n >> i & 1; }).join(''));
  var TAO = [
    ['四正', '子午卯酉', '四支都站在最旺的地方，气势很足。', 'zheng'],
    ['四墓', '辰戌丑未', '四支都是库，五行的财气收在里头。', 'mu'],
    ['四生', '寅申巳亥', '四支都是五行长生的地方，生气足。', 'sheng']
  ];
  var ALL = []; for (n = 0; n < 12; n++) ALL.push(n + '-', n + '+');
  ALL.unshift('0-');
  var PAN = [
    { z: ['乙丑', '乙酉', '丁巳', '乙巳'], y: '金水土火', j: 'gan', k: '干' },
    { z: ['丙寅', '庚寅', '戊寅', '戊午'], y: '火木土火', j: 'zhi', k: '支' },
    { z: ['辛卯', '庚寅', '丙戌', '己亥'], y: '木木土木', j: 'yin', k: '音' }
  ], PAI = ['干', '支', '音'];
  function hang(i, k) { var p = PAN[i]; return k === '音' ? p.y.split('') : p.z.map(function (s) { return s[k === '干' ? 0 : 1]; }); }
  function dup(a) { var b = a.map(function (x) { return a.filter(function (y) { return x === y; }).length; }), m = Math.max.apply(null, b); return { n: m, z: a[b.indexOf(m)] }; }
  var S3 = []; PAN.forEach(function (p, i) { PAI.forEach(function (k) { S3.push(i + k); }); }); S3.splice(S3.indexOf('0支'), 1); S3.unshift('0支');

  tai('132', '单看不起眼的字，凑成一整套才有力量。', [
    hua({
      t: '六位相乘', c: 'liu6', h: 240, all: SUB,
      w: '右边是年月日时胎命六个字。一个个点进圈里，看十二支能不能全亮。',
      tu: '<g class="lian"></g>' + deng(118) + LIU.split('').map(function (z, i) {
        var x = 270 + i % 2 * 56, y = 44 + (i >> 1) * 74;
        return '<g class="zi wx-' + G.ZWX[z] + '" data-v="' + z + '" role="button" tabindex="0" aria-label="' + WEI[z] + '上的' + z + '"><rect class="hit" x="' + (x - 27) + '" y="' + (y - 24) + '" width="54" height="66"/><rect class="kuai" x="' + (x - 20) + '" y="' + (y - 18) + '" width="40" height="36" rx="6"/><text x="' + x + '" y="' + y + '">' + z + '</text><text class="ming" x="' + x + '" y="' + (y + 31) + '">' + WEI[z] + '</text></g>';
      }).join(''),
      next: function (s, v) { return LIU.split('').filter(function (z) { return z === v ? s.indexOf(z) < 0 : s.indexOf(z) >= 0; }).join(''); },
      paint: function (svg, s) {
        var on = s.split('').concat(s.split('').map(function (z) { return HE[z]; }));
        svg.querySelectorAll('.deng').forEach(function (e) { var z = e.getAttribute('data-z'); e.classList.toggle('on', on.indexOf(z) >= 0); e.classList.toggle('zhen', s.indexOf(z) >= 0); });
        svg.querySelectorAll('.zi').forEach(function (e) { e.classList.toggle('yong', s.indexOf(e.getAttribute('data-v')) >= 0); });
        svg.querySelector('.lian').innerHTML = s.split('').map(function (z) { var a = P(z, 118), b = P(HE[z], 118); return '<path d="M' + f(a.x) + ' ' + f(a.y) + 'L' + f(b.x) + ' ' + f(b.y) + '"/>'; }).join('');
        svg.classList.toggle('quan', s.length === 6);
      },
      duan: function (s) {
        if (!s) return { b: '一盏都没亮', c: '', s: '每放进一个字，和它相合的那一支也会跟着亮。', j: ['zichou'] };
        if (s.length === 6) return { b: '十二支全亮', c: 'good', s: '六个字各带来一个合神，凑满一圈，一支都不欠。', j: ['liu'] };
        return { b: s.length * 2 + ' 支亮了', c: '', s: s.split('').map(function (z) { return z + '合' + HE[z]; }).join('，') + '。还差 ' + (12 - s.length * 2) + ' 支。', j: ['zichou'] };
      }
    }),
    hua({
      t: '四位纯合', c: 'si4', h: 240, all: ALL,
      w: '拖着方框转一格，看四个角落在哪四支。转定了，再点当中的胎。',
      tu: '<circle class="pan" cx="180" cy="120" r="112"/><g class="kuang" role="button" tabindex="0" aria-label="转一格"><path d="M180 26L274 120L180 214L86 120Z"/></g>' + deng(180) + '<g class="tai1" data-v="胎" role="button" tabindex="0" aria-label="胎"><circle class="hit" cx="180" cy="120" r="32"/><circle class="tq" cx="180" cy="120" r="24"/><text x="180" y="120">胎</text></g>',
      next: function (s) { return parseInt(s, 10) + (s.slice(-1) === '+' ? '-' : '+'); },
      jian: function (svg, get, set) {
        var d; function zhuan(k) { set(((parseInt(get(), 10) + k) % 12 + 12) % 12 + '-'); }
        function ang(p) { return Math.atan2(p.y - 120, p.x - 180) * 180 / Math.PI; }
        G.drag(svg, {
          start: function (p, e) { if (e.target.closest('.tai1')) return false; d = { a: ang(p), k: 0, x: p.x, y: p.y, go: false }; },
          move: function (p) { var t = ang(p) - d.a; t = ((t + 180) % 360 + 360) % 360 - 180; if (Math.hypot(p.x - d.x, p.y - d.y) > 6) d.go = true; var k = Math.round(t / 30); if (k) { zhuan(k); d.a += k * 30; } },
          end: function (p, e) { if (!d.go && e.type !== 'pointercancel') zhuan(1); }
        });
        svg.querySelector('.kuang').addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); zhuan(1); } });
      },
      paint: function (svg, s) {
        var k = parseInt(s, 10), q = svg.querySelector('.kuang'), o = +(q.getAttribute('data-r') || 0), t = k * 30;
        while (t - o > 180) t -= 360; while (o - t > 180) t += 360;
        q.setAttribute('data-r', t); q.style.transform = 'rotate(' + t + 'deg)';
        svg.querySelectorAll('.deng').forEach(function (e, i) { e.classList.toggle('on', (i - k + 12) % 3 === 0); });
        svg.classList.toggle('you', s.slice(-1) === '+');
      },
      duan: function (s) {
        var T = TAO[parseInt(s, 10) % 3];
        return s.slice(-1) === '+' ? { b: T[0] + '有胎，可以长久', c: 'good', s: '胎从月柱推出来，天干进一位，地支进三位。有它接替，就不怕一时太猛。', j: ['tai'] }
          : { b: T[1] + '，' + T[0], c: 'good', s: T[2] + '只是四样全到，来得猛，也容易折。', j: [T[3]] };
      }
    }),
    hua({
      t: '三合聚集', c: 'san3', h: 240, all: S3,
      w: '一局有三排：天干、地支、纳音。点出有三个一样的那一排，再换一局。',
      tu: PAI.map(function (k, r) { var y = 38 + r * 62; return '<g class="pai" data-v="' + k + '" role="button" tabindex="0" aria-label="' + k + '"><rect class="di1" x="14" y="' + (y - 27) + '" width="332" height="54" rx="6"/><path class="chuan1" d=""/><text class="ming" x="42" y="' + y + '">' + ['天干', '地支', '纳音'][r] + '</text>' + [0, 1, 2, 3].map(function (i) { return '<g class="gz"><circle cx="' + (110 + i * 66) + '" cy="' + y + '" r="20"/><text x="' + (110 + i * 66) + '" y="' + y + '"></text></g>'; }).join('') + '</g>'; }).join('') +
        ['乙丑年', '丙寅年', '辛卯年'].map(function (t, i) { return '<g class="ju1" data-v="' + i + '" role="button" tabindex="0" aria-label="' + t + '这一局"><rect class="hit" x="' + (30 + i * 104) + '" y="196" width="92" height="42"/><text x="' + (76 + i * 104) + '" y="218">' + t + '</text></g>'; }).join(''),
      next: function (s, v) { return PAI.indexOf(v) >= 0 ? s[0] + v : v === s[0] ? s : v + (v === '0' ? '支' : '干'); },
      paint: function (svg, s) {
        svg.querySelectorAll('.pai').forEach(function (e, r) {
          var k = PAI[r], a = hang(+s[0], k), m = dup(a), on = s[1] === k, y = 38 + r * 62, xs = [];
          e.classList.toggle('on', on);
          e.querySelectorAll('.gz').forEach(function (g, i) {
            g.querySelector('text').textContent = a[i];
            var hit = on && m.n === 3 && a[i] === m.z; if (hit) xs.push(110 + i * 66);
            g.setAttribute('class', 'gz wx-' + (k === '音' ? a[i] : G.GWX[a[i]] || G.ZWX[a[i]]) + (hit ? ' hit1' : ''));
          });
          e.querySelector('.chuan1').setAttribute('d', xs.length ? 'M' + xs[0] + ' ' + y + 'H' + xs[2] : '');
        });
        svg.querySelectorAll('.ju1').forEach(function (e, i) { e.classList.toggle('on', i === +s[0]); });
      },
      duan: function (s) {
        var i = +s[0], m = dup(hang(i, s[1])), nm = { 干: '天干', 支: '地支', 音: '纳音' }[s[1]];
        return m.n === 3 ? { b: '三个' + m.z + '，' + nm + '三合', c: 'good', s: '这里的三合，是同一样凑满三位，和申子辰那种三合是两回事。', j: [PAN[i].j] }
          : { b: '这一排不满三个', c: '', s: nm + '是' + hang(i, s[1]).join('、') + '，' + (m.n > 1 ? '最多两个一样。' : '四个都不同。') + '换一排看看。', j: [PAN[i].j] };
      }
    })
  ], function (ok) {
    LIU.split('').forEach(function (z) { ok(ba.liuhe(z, HE[z]), z + HE[z]); });
    ok(LIU.split('').concat(LIU.split('').map(function (z) { return HE[z]; })).sort().join() === Z12.slice().sort().join(), '十二支当全');
    ok(ba.okPan(['甲子', '丁卯', '戊寅', '辛酉']) === '', '六位例盘');
    var TB = { 乙丑: '金', 乙酉: '水', 丁巳: '土', 乙巳: '火', 丙寅: '火', 庚寅: '木', 戊寅: '土', 戊午: '火', 辛卯: '木', 丙戌: '土', 己亥: '木' }, gv = { 甲: 1, 乙: 1, 丙: 2, 丁: 2, 戊: 3, 己: 3, 庚: 4, 辛: 4, 壬: 5, 癸: 5 }, zv = [1, 1, 2, 2, 3, 3];
    PAN.forEach(function (p) {
      ok(ba.okPan(p.z) === '', p.z.join());
      p.z.forEach(function (x, i) { var v = (gv[x[0]] + zv[G.ZHI.indexOf(x[1]) % 6] - 1) % 5; ok('木金水火土'[v] === p.y[i] && TB[x] === p.y[i], '纳音 ' + x); });
      ok(PAI.filter(function (k) { return dup(hang(PAN.indexOf(p), k)).n === 3; }).join() === p.k, '三合只该一排 ' + p.z);
    });
    for (var k = 0; k < 12; k++) ok(TAO[k % 3][1].indexOf(Z12[k]) >= 0 && TAO[k % 3][1].indexOf(Z12[(k + 3) % 12]) >= 0, '四位 ' + k);
  });
})();
