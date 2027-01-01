/* 039 琴堂指金歌 · 一杆秤
   命主在左，煞在右。实、助使一头变重，空、制使一头变轻；秤往命主这边沉，命就成。
   另两题：恩与煞的先后向背；恩与难落在哪一柱，应在哪一段年纪。
   s = { tab, z 主这头放了什么, s 煞那头放了什么, face 前面是火还是木, en, nan 落在第几段 } */
(function () {
  'use strict';
  var G = window.GJT;
  var ju = {
    kong: { at: '039-007', q: '身命得助嫌虚脱，会煞逢空发', go: [0, '', '空'] },
    xing: { at: '039-009', q: '身命遇煞不逢空，处世有刑凶', go: [0, '', '实'] },
    shi:  { at: '039-003', q: '逢生坐实占高强，名利两荣昌', go: [0, '实', ''] },
    qiang: { at: '039-097', q: '主强须要煞无气，不能为我制', go: [0, '实', '制'] },
    shi2: { at: '039-098', q: '煞星与主不并立，煞强主必失', go: [0, '', '助'] },
    zhi:  { at: '039-099', q: '煞微得助愁愈盛，受制威难逞', go: [0, '', '制'] },
    jiu:  { at: '039-096', q: '主煞坐实又同宫，妨处要当穷', go: [0, '实', '实'] },
    mo:   { at: '039-105', q: '煞星全没身命实，福好终身吉', go: [0, '实', '空'] },
    xiang: { at: '039-110', q: '忽然生煞同其局，向背分荣辱', go: [1, 0] },
    bei:  { at: '039-110', q: '火罗在箕度，木气在尾度，土在其中，谓之向煞背生，则辱', go: [1, 1] },
    en:   { at: '039-046', q: '恩星登驾少年荣，时逢末主兴', go: [2, 0, 2] },
    nan:  { at: '039-049', q: '如守驾则初年艰辛，守日月中年破败，守时末主孤贫', go: [2, 2, 0] }
  };
  var TAB = [
    { t: '主与煞', w: '煞太重，秤歪了。拖一个「空」到煞那一头。' },
    { t: '向与背', w: '人在中间，脸朝左。把火拖到另一边，看他对着什么走。' },
    { t: '早与晚', w: '左右拖动恩和难，看一生哪一段高，哪一段低。' }
  ];
  var LI = { '': 0, 实: 1, 助: 1, 空: -1, 制: -1 };
  var YAN = { 实: '坐实', 助: '得助', 空: '落空', 制: '受制', '': '平平' };
  function cheng(z, s) {   // 秤：>0 命主沉
    var d = LI[z] - LI[s];
    if (z === '实' && s === '实') return [0, '两下都实', '主和煞一样重，吉凶还定不了，要再查谁当令、谁受制。', ['jiu']];
    if (d > 0) return [d, '主压得住煞', s === '空' ? '煞落了空，使不上力。命主不动，秤自己就回来了。' : s === '制' ? '煞被别的星克住，逞不了威。' : '命主' + YAN[z] + '，分量比煞重。',
      z === '实' && s === '空' ? ['mo'] : z && s === '制' ? ['qiang'] : s === '空' ? ['kong'] : s === '制' ? ['zhi'] : ['shi']];
    if (d < 0) return [d, '煞强，主失', z === '空' || z === '制' ? '命主自己' + YAN[z] + '，煞不用很重也压得过来。' : '煞' + YAN[s] + '，命主撑不住。让煞落空、受制，或给命主添力都行。',
      z === '空' ? ['kong'] : s === '实' ? ['xing'] : ['shi2']];
    return [0, '两下相持', '一样轻重，谁也压不住谁。再给哪一头添一样，才分得出高下。', ['shi2']];
  }
  var DUAN = ['少年', '中年', '晚景'], X = [70, 180, 290];
  function gao(en, nan, i) { return (en === i ? 1 : 0) - (nan === i ? 1 : 0); }

  function disc(t, wx, r) { return '<circle r="' + (r || 22) + '"/><text>' + t + '</text>'; }
  var KUAI = ['实', '助', '空', '制'];
  function kuai(k) {
    return '<rect class="qs-k ' + (LI[k] > 0 ? 'zhong' : 'qing') + '" x="-17" y="-15" width="34" height="30" rx="5"/><text class="qs-kt">' + k + '</text>';
  }
  function tu(n) {
    if (n === 0) return '<path class="qs-jia" d="M180 44V188M146 192H214M160 188H200"/><circle class="qs-zhou" cx="180" cy="44" r="5"/>' +
      '<g class="qs-liang"><path class="qs-jia" d="M76 44H284"/></g>' +
      ['z', 's'].map(function (p, i) {
        return '<g class="qs-pan ' + p + '" data-x="' + (i ? 284 : 76) + '"><path class="qs-sheng" d="M0 0L-46 96M0 0L46 96"/><path class="qs-die" d="M-56 96H56C50 112 28 116 0 116S-50 112 -56 96Z"/>' +
          '<g class="qs-xing" transform="translate(0 70)"><g class="qs-da gt-node wx-' + (i ? '木' : '土') + '">' + disc(i ? '煞' : '主') + '</g></g><g class="qs-fang" role="button" tabindex="0" transform="translate(0 36)"></g></g>';
      }).join('') +
      KUAI.map(function (k, i) { return '<g class="qs-tuo" data-k="' + k + '" role="button" tabindex="0" aria-label="' + YAN[k] + '，回车换一头放"><rect class="qs-hit" x="' + (51 + i * 66) + '" y="204" width="60" height="46"/><g class="m"><g class="d" transform="translate(' + (81 + i * 66) + ' 226)">' + kuai(k) + '</g></g></g>'; }).join('');
    if (n === 1) return '<path class="qs-lu" d="M14 196H346"/><path class="qs-jian" d="M150 214H92M100 209L92 214L100 219"/><text class="qs-xiao" x="180" y="214">脸朝这边</text>' +
      '<ellipse class="qs-guang" cx="0" cy="150" rx="72" ry="66"/>' +
      '<g class="qs-ren"><path d="M172 74C163 74 160 82 163 89L158 95L163 98C163 104 168 107 174 106L174 112C158 118 154 150 150 194H212C210 152 206 120 192 112L191 103C200 96 199 78 186 74Z"/><path d="M176 120C178 146 176 170 172 192"/><circle class="qs-yan" cx="169" cy="88" r="1.6"/></g><text class="wx-土 qs-tu" x="186" y="152">土</text>' +
      '<g class="qs-huo" role="button" tabindex="0" aria-label="火，回车换到另一边"><rect class="qs-hit" x="-44" y="92" width="88" height="110"/><g class="d"><path class="yan" d="M0 190C-26 186 -26 160 -10 144C-11 154 -5 156 -3 150C-2 138 7 132 5 118C22 136 30 156 24 174C22 184 12 190 0 190Z"/><path class="chai" d="M-24 195L24 185M-24 185L24 195"/></g><text class="wx-火" y="106">火</text><text class="qs-xiao" y="78">生我</text></g>' +
      '<g class="qs-ji"><path d="M0 196C-2 176 2 160 0 128M0 176C-12 168 -18 160 -26 156M0 164C12 156 18 146 26 144M0 148C-8 140 -12 134 -18 130M-12 167l-2 -9M-20 159l-8 2M12 156l0 -10M20 148l8 4M0 184l8 -4M0 138l7 -6M0 128l-5 -7M0 128l5 -7"/><text class="wx-木" y="106">木</text><text class="qs-xiao" y="78">克我</text></g>' +
      '<text class="qs-xiao qs-du" x="78" y="236"></text><text class="qs-xiao qs-du" x="282" y="236"></text><text class="qs-gong" x="180" y="40"></text>';
    return '<path class="qs-mian" d=""/><path class="qs-xian" d=""/><path class="qs-dian" d="M18 128H342"/>' + X.map(function (x, i) { return '<path class="qs-dian" d="M' + x + ' 206V34"/><text class="qs-duan" x="' + x + '" y="222">' + DUAN[i] + '</text><text class="qs-xiao" x="' + x + '" y="241">' + ['年支', '日、月支', '时支'][i] + '</text>'; }).join('') +
      '<g class="qs-zhu en" data-w="en" role="button" tabindex="0" aria-label="恩星，回车挪一段"><circle class="qs-hit" r="27"/><g class="d gt-node wx-木">' + disc('恩') + '</g></g><g class="qs-zhu nan" data-w="nan" role="button" tabindex="0" aria-label="难星，回车挪一段"><circle class="qs-hit" r="27"/><g class="d gt-node wx-火">' + disc('难') + '</g></g>';
  }

  function init(el, api) {
    var s = { tab: 0, z: '', s: '实', bei: 0, en: 0, nan: 1 }, built = -1, raf = 0, cur = null;
    el.innerHTML = '<div class="t"></div><p class="gt-wen"></p><div class="gt-stage"><svg viewBox="0 0 360 252" role="group" aria-label="主与煞"></svg></div><div class="gt-jie" aria-live="polite"></div>';
    var $ = function (q) { return el.querySelector(q); }, $$ = function (q) { return [].slice.call(el.querySelectorAll(q)); }, svg = $('svg'), dong = false;
    function peng() { dong = true; svg.classList.remove('hint'); }
    function key(g, f) { g.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); peng(); f(); draw(); } }); }

    function build() {
      svg.innerHTML = tu(s.tab); built = s.tab;
      svg.classList.toggle('hint', !dong || s.tab > 0);
      $('.t').innerHTML = api.tabs(TAB.map(function (t) { return t.t; }), s.tab, 'data-t');
      $('.gt-wen').textContent = TAB[s.tab].w;
      if (s.tab === 0) {
        $$('.qs-tuo').forEach(function (g) {
          var k = g.dataset.k, m = g.querySelector('.m'), p0, far;
          function lun() { if (s.s !== k) s.s = k; else { s.s = ''; s.z = k; } }
          api.drag(g, {
            start: function (p) { p0 = p; far = 0; peng(); svg.appendChild(g); },
            move: function (p) { far = Math.max(far, Math.abs(p.x - p0.x) + Math.abs(p.y - p0.y)); m.setAttribute('transform', 'translate(' + (p.x - p0.x) + ' ' + (p.y - p0.y) + ')'); $$('.qs-pan').forEach(function (e, i) { e.classList.toggle('jie', p.y < 200 && (p.x > 180) === !!i); }); },
            end: function (p, e) {
              m.removeAttribute('transform'); $$('.qs-pan').forEach(function (e) { e.classList.remove('jie'); });
              if (e.type === 'pointercancel') return;
              if (far < 7) lun(); else if (p.y < 200) s[p.x > 180 ? 's' : 'z'] = k; else return;
              draw();
            }
          });
          key(g, lun);
        });
        $$('.qs-pan').forEach(function (g, i) { var f = g.querySelector('.qs-fang'), off = function () { s[i ? 's' : 'z'] = ''; }; f.addEventListener('click', function () { off(); draw(); }); key(f, off); });
      }
      if (s.tab === 1) {
        var h = $('.qs-huo'), x0, q0, mv;
        api.drag(h, {
          start: function (p) { peng(); q0 = p.x; x0 = s.bei ? 282 : 78; mv = 0; h.classList.add('na'); },
          move: function (p) { var x = Math.max(50, Math.min(310, x0 + p.x - q0)), b = x > 180 ? 1 : 0; mv = Math.max(mv, Math.abs(p.x - q0)); if (b !== s.bei) { s.bei = b; draw(); } h.style.transform = 'translateX(' + x + 'px)'; },
          end: function () { h.classList.remove('na'); if (mv < 6) s.bei = 1 - s.bei; draw(); }
        });
        key(h, function () { s.bei = 1 - s.bei; });
      }
      if (s.tab === 2) $$('.qs-zhu').forEach(function (g) {
        var w = g.dataset.w;
        api.drag(g, {
          start: function () { peng(); g.classList.add('na'); svg.appendChild(g); },
          move: function (p) { var x = Math.max(40, Math.min(320, p.x)), n = Math.max(0, Math.min(2, Math.round((x - 70) / 110))); if (s[w] !== n) { s[w] = n; draw(); } g.style.transform = 'translate(' + x + 'px,' + (w === 'en' ? 42 : 184) + 'px)'; },
          end: function () { g.classList.remove('na'); draw(); }
        });
        key(g, function () { s[w] = (s[w] + 1) % 3; });
      });
      cur = null;
    }
    /* 起伏：三处高低插成一条平滑的线 */
    function xian(h) {
      var y = h.map(function (v) { return 128 - v * 42; }), p = [[18, (y[0] + 128) / 2], [70, y[0]], [180, y[1]], [290, y[2]], [342, (y[2] + 128) / 2]], d = 'M' + p[0];
      for (var i = 1; i < p.length; i++) { var c = (p[i][0] - p[i - 1][0]) * .45; d += 'C' + (p[i - 1][0] + c) + ' ' + p[i - 1][1] + ' ' + (p[i][0] - c) + ' ' + p[i][1] + ' ' + p[i][0] + ' ' + p[i][1]; }
      $('.qs-xian').setAttribute('d', d); $('.qs-mian').setAttribute('d', d + 'V206H18Z');
    }
    function zou(to, f) {   // 从眼下的样子走到新样子
      cancelAnimationFrame(raf);
      var a = cur, t0 = 0;
      if (!a || matchMedia('(prefers-reduced-motion: reduce)').matches) { cur = to; f(to); return; }
      raf = requestAnimationFrame(function one(t) {
        t0 = t0 || t; var u = Math.min(1, (t - t0) / 420), e = 1 - Math.pow(1 - u, 3);
        cur = to.map(function (v, i) { return a[i] + (v - a[i]) * e; }); f(cur);
        if (u < 1) raf = requestAnimationFrame(one);
      });
    }
    function heng(v) {
      var a = v[0] * Math.PI / 180, lg = $('.qs-liang');
      if (!lg) return;
      lg.setAttribute('transform', 'rotate(' + v[0] + ' 180 44)');
      $$('.qs-pan').forEach(function (g, i) { var k = i ? 1 : -1; g.setAttribute('transform', 'translate(' + (180 + k * 104 * Math.cos(a)).toFixed(1) + ' ' + (44 + k * 104 * Math.sin(a)).toFixed(1) + ')'); });
    }
    function draw() {
      if (built !== s.tab) { cancelAnimationFrame(raf); build(); }
      var R, c;
      if (s.tab === 0) {
        R = cheng(s.z, s.s); c = R[0] > 0 ? 'good' : R[0] < 0 ? 'bad' : 'dim';
        zou([-R[0] * 7], heng);
        $$('.qs-pan').forEach(function (g, i) {
          var k = i ? s.s : s.z, f = g.querySelector('.qs-fang');
          f.innerHTML = k ? '<rect class="qs-hit" x="-22" y="-21" width="44" height="42"/>' + kuai(k) : '';
          if (k) { f.setAttribute('tabindex', '0'); f.setAttribute('aria-label', '拿掉「' + k + '」'); } else f.removeAttribute('tabindex');
          g.querySelector('.qs-da').setAttribute('class', 'qs-da gt-node wx-' + (i ? '木' : '土') + ' l' + LI[k]);
        });
      } else if (s.tab === 1) {
        var b = s.bei;
        c = b ? 'bad' : 'good';
        $('.qs-huo').style.transform = 'translateX(' + (b ? 282 : 78) + 'px)'; $('.qs-ji').style.transform = 'translateX(' + (b ? 78 : 282) + 'px)'; $('.qs-guang').style.transform = 'translateX(' + (b ? 282 : 78) + 'px)';
        $('.qs-gong').textContent = b ? '寅宫' : '亥宫';
        $$('.qs-du').forEach(function (t, i) { t.textContent = (b ? ['尾度', '箕度'] : ['室度', '壁度'])[i]; });
        R = b ? [0, '向煞背生，辱', '还是这三颗，火到了背后，迎面先撞上克我的木。', ['bei']] : [0, '向生背煞，荣', '命主属土，火生我，木克我。三颗同宫，迎面是火，木在背后。', ['xiang']];
      } else {
        zou([0, 1, 2].map(function (i) { return gao(s.en, s.nan, i); }), function (v) { if ($('.qs-xian')) xian(v); });
        $('.qs-zhu.en').style.transform = 'translate(' + X[s.en] + 'px,42px)'; $('.qs-zhu.nan').style.transform = 'translate(' + X[s.nan] + 'px,184px)';
        var same = s.en === s.nan; c = same ? 'dim' : s.nan < s.en ? 'good' : '';
        R = same ? [0, DUAN[s.en] + '有喜有忧', '恩和难挤在同一段，要再看谁实谁空。<span class="gt-tong">通用</span>', ['en', 'nan']] :
          [0, DUAN[s.en] + '好，' + DUAN[s.nan] + '难', '同一颗恩星，落年支应得早，落时支应得晚。难星也照这样分。', ['en', 'nan']];
      }
      $('.gt-jie').innerHTML = '<b class="' + c + '">' + R[1] + '</b><p>' + R[2] + '</p>';
      api.light(R[3]);
    }
    el.addEventListener('click', function (ev) { var t = ev.target.closest('[data-t]'); if (t) { s.tab = +t.dataset.t; draw(); $('[data-t="' + s.tab + '"]').focus({ preventScroll: true }); } });
    draw();
    return { go: function (v) { s.tab = v[0]; if (!v[0]) { s.z = v[1]; s.s = v[2]; } else if (v[0] === 1) s.bei = v[1]; else { s.en = v[1]; s.nan = v[2]; } draw(); } };
  }

  function test(ok) {
    var K = ['', '实', '助', '空', '制'];
    K.forEach(function (z) { K.forEach(function (s) { var r = cheng(z, s); ok(r[3].length && r[3].every(function (k) { return ju[k]; }), z + s + ' 无句'); ok((r[0] > 0) === (LI[z] > LI[s]), z + s + ' 秤向'); }); });
    ok(cheng('', '实')[0] < 0 && cheng('', '空')[0] > 0 && cheng('', '制')[0] > 0 && cheng('', '助')[0] < 0, '煞坐实凶，逢空受制则解');
    ok(G.SHENG.火 === '土' && G.KE.木 === '土' && G.GONG.子 === '土', '子丑命土，火生木克');
    Object.keys(ju).forEach(function (k) { var g = ju[k].go; if (!g[0]) ok(cheng(g[1], g[2])[3].indexOf(k) >= 0, k + ' 去了不亮'); });
  }
  G.def('039', { zhi: '遇煞不一定凶，要看命主和煞哪一头更重。', ju: ju, init: init, test: test });
})();
