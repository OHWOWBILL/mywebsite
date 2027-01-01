/* 109 爱憎赋／万金赋／妖祥赋 · 命里带的是什么，坑就在什么地方
   一 一辆车走岁运这条山路，换一样货，路上的坑就换地方（万金赋）；二 苗、花、果，灾来得早晚（爱憎赋「苗逢秋旱」一段）；三 枯树逢春、茂树凌霜。
   s：{ z 车上装 官印财, i 走到第几站 } | { i 灾落在 0 苗 1 花 2 果 } | { i 0 霜 1 春 } */
(function () {
  'use strict';
  var A = '109-001', B = '109-004';
  var ZHAN = '印官财煞伤劫'.split('');
  var ju = {
    yin:  { at: B, q: '第一限逢印绶乡，运生生旺必荣昌', go: [0, { z: '印', i: 0 }] },
    yc:   { at: B, q: '若是逢财来害印', go: [0, { z: '印', i: 2 }] },
    bu:   { at: B, q: '印不逢财人不死', go: [0, { z: '印', i: 5 }] },
    gg:   { at: B, q: '官乡会合迁官职', go: [0, { z: '官', i: 1 }] },
    gs:   { at: B, q: '官星怕行七煞运', go: [0, { z: '官', i: 3 }] },
    shan: { at: B, q: '官不逢伤财不劫，寿山高耸岂能摧', go: [0, { z: '官', i: 4 }] },
    fu:   { at: B, q: '有财官运须荣发，财地官乡是福胎', go: [0, { z: '财', i: 1 }] },
    sheng: { at: B, q: '只怕日干元自弱，财多生杀赶身衰', go: [0, { z: '财', i: 3 }] },
    miao: { at: A, q: '苗逢秋旱，而冬禀空虚', go: [1, { i: 0 }] },
    hua:  { at: A, q: '花被春霜，而夏果无成', go: [1, { i: 1 }] },
    ge:   { at: A, q: '伤其格则伤福，破其格则招祸', go: [1, { i: 2 }] },
    ku:   { at: A, q: '枯槁之木，纵逢春而不荣', go: [2, { i: 1 }] },
    mao:  { at: A, q: '茂盛之标，虽凌霜而不败', go: [2, { i: 0 }] }
  };
  function P(c, d) { return '<path class="' + c + '" d="' + d + '"/>'; }
  function X(c, x, y, t) { return '<text class="' + c + '" x="' + x + '" y="' + y + '">' + t + '</text>'; }
  function G(x, y, g, c, k) { return '<g transform="translate(' + x + ' ' + y + ')' + (k ? ' scale(' + k + ')' : '') + '"><g class="' + (c || '') + '">' + g + '</g></g>'; }
  /* 骨架：小题、问句、一幅 svg、结果。每题 { t, w, s 起局, tu() 画, on(K) 接手, draw(K) 换样, duan(s) 断 } */
  function tai(ti, H) {
    return function (el, api) {
      var n = 0, built = -1, K = { s: Object.assign({}, ti[0].s), api: api };
      el.innerHTML = '<div class="t"></div><p class="gt-wen"></p><div class="gt-stage"><svg viewBox="0 0 360 ' + H + '" role="group"></svg></div><div class="gt-jie" aria-live="polite"></div>';
      var $ = K.$ = function (q) { return el.querySelector(q); }, svg = K.svg = $('svg');
      K.$$ = function (q) { return [].slice.call(el.querySelectorAll(q)); };
      K.set = function (o) { svg.classList.remove('hint'); if (Object.keys(o).some(function (k) { return K.s[k] !== o[k]; })) { Object.assign(K.s, o); draw(); } };
      function key(g, f) {
        g.setAttribute('role', 'button'); g.setAttribute('tabindex', 0);
        g.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); f(); } });
      }
      /* 可拖可点：内层 .m 跟手，放手叫 drop(落点, 位移)，没动算点 tap() */
      K.tuo = function (g, drop, tap) {
        var m = g.querySelector('.m') || g, p0, far;
        api.drag(g, {
          start: function (p) { p0 = p; far = 0; g.classList.add('na'); svg.classList.remove('hint'); },
          move: function (p) { var x = p.x - p0.x, y = p.y - p0.y; far = Math.max(far, Math.abs(x) + Math.abs(y)); if (drop) m.setAttribute('transform', 'translate(' + x.toFixed(1) + ' ' + y.toFixed(1) + ')'); },
          end: function (p, e) {
            g.classList.remove('na'); if (drop) m.removeAttribute('transform');
            if (e.type === 'pointercancel') return;
            if (far < 7) { if (tap) tap(); } else if (drop) drop(p, far);
          }
        });
        if (tap) key(g, tap);
      };
      /* 沿一串停处拖：at 是 [[x,y]…]，走到哪停处 set(第几) 就叫哪 */
      K.gui = function (g, at, get, set) {
        var p0, o, far;
        function zuo(x, y) { g.style.transform = 'translate(' + x + 'px,' + y + 'px)'; }
        K.seat = function () { if (!g.classList.contains('na')) zuo(at[get()][0], at[get()][1]); };
        function next() { set((get() + 1) % at.length); K.seat(); }
        api.drag(g, {
          start: function (p) { p0 = p; o = at[get()]; far = 0; svg.classList.remove('hint'); },
          move: function (p) {
            far = Math.max(far, Math.abs(p.x - p0.x)); if (far < 5) return;
            g.classList.add('na');
            var x = Math.max(at[0][0], Math.min(at[at.length - 1][0], o[0] + p.x - p0.x)), i = 0, k;
            at.forEach(function (a, j) { if (Math.abs(a[0] - x) < Math.abs(at[i][0] - x)) i = j; });
            k = at[i][0] <= x ? Math.min(i, at.length - 2) : i - 1;
            zuo(x, at[k][1] + (at[k + 1][1] - at[k][1]) * (x - at[k][0]) / (at[k + 1][0] - at[k][0])); set(i);
          },
          end: function () { g.classList.remove('na'); if (far < 5) next(); else K.seat(); }
        });
        key(g, next); K.seat();
      };
      function draw() {
        var T = ti[n], R;
        if (built !== n) {
          built = n; K.seat = null;
          $('.t').innerHTML = api.tabs(ti.map(function (t) { return t.t; }), n, 'data-t');
          svg.setAttribute('class', 'hint'); svg.setAttribute('aria-label', T.t); svg.innerHTML = api.DEFS + T.tu(); T.on(K);
        }
        $('.gt-wen').textContent = T.w;
        T.draw(K); if (K.seat) K.seat(); R = T.duan(K.s);
        $('.gt-jie').innerHTML = '<b class="' + (R.c || '') + '">' + R.b + '</b>' + (R.gu ? '<span class="gt-tong">古说</span>' : '') + '<p>' + R.p + (R.tong ? '<span class="gt-tong">通用</span>' : '') + '</p>';
        api.light(R.j);
      }
      function go(v) { n = v[0]; K.s = Object.assign({}, ti[n].s, v[1]); built = -1; draw(); }
      el.addEventListener('click', function (ev) {
        var t = ev.target.closest('[data-t]');
        if (t) { go([+t.dataset.t]); $('[data-t="' + n + '"]').focus({ preventScroll: true }); }
      });
      draw();
      return { go: function (v) { go(v); svg.classList.remove('hint'); } };
    };
  }
  /* 自核：各题走遍能到的局，都有断、句都在；点原文去得到且点亮本句 */
  function he(ok, ti, ju, all) {
    all.forEach(function (L, i) { L.forEach(function (s) { var R = ti[i].duan(Object.assign({}, ti[i].s, s)); ok(R && R.b && R.p && R.j.length <= 2 && R.j.every(function (k) { return ju[k]; }), i + JSON.stringify(s) + ' 缺断或缺句'); }); });
    Object.keys(ju).forEach(function (k) { var g = ju[k].go; ok(ti[g[0]].duan(Object.assign({}, ti[g[0]].s, g[1])).j.indexOf(k) >= 0, k + ' 去处不点亮本句'); });
  }
  /* [吉凶, 结果, 理, 句, 通用] */
  var LU = {
    印: { 印: [1, '顺', '印走到印的地方，越生越旺。', 'yin'], 官: [1, '顺', '官来生印，印更有根。', 'yin', 1], 财: [-1, '翻车', '财专克印。装着印，最怕的就是这一站。', 'yc'], 煞: [1, '过得去', '煞虽凶，遇印就去生印，凶气被化掉。', 'bu', 1], 伤: [1, '过得去', '伤官受印管着，闹不起来。', 'bu', 1], 劫: [1, '过得去', '劫来夺财，正好替印挡住仇人。', 'bu', 1] },
    官: { 印: [1, '过得去', '官生印，路走得平。', 'shan', 1], 官: [1, '升迁', '官走到官乡，又有会合，书里说要迁职。', 'gg'], 财: [1, '发', '财来生官，官有了本钱。', 'fu'], 煞: [-1, '翻车', '官最怕混进煞来。一正一偏，两下抢道。', 'gs'], 伤: [-1, '翻车', '伤官专克官。书里的长寿条件，头一条就是官不逢伤。', 'shan'], 劫: [1, '过得去', '劫夺的是财，不直接动官。', 'shan', 1] },
    财: { 印: [1, '过得去', '财克印，伤的不是自己。', 'fu', 1], 官: [1, '发', '财生官，货有了去处。', 'fu'], 财: [1, '发', '财走财地，货越装越满。', 'fu'], 煞: [-1, '险', '财会去生煞，煞回头来克日主。日主本来就弱，更担不起。', 'sheng'], 伤: [1, '过得去', '伤官生财，给车上添货。', 'fu', 1], 劫: [-1, '翻车', '劫是来抢财的。书里说，财不逢劫，寿山才高。', 'shan'] }
  };
  var ZX = ZHAN.map(function (k, i) { return 45 + i * 54; });
  var HUO = {
    官: P('huowu', 'M-15 0V-14H-9V-23H9V-14H15V0ZM-15 -8H-32V-3H-15ZM15 -8H32V-3H15Z'),
    印: P('huowu', 'M-16 0V-16H16V0ZM-8 -16C-8 -22 -5 -24 -5 -28H5C5 -24 8 -22 8 -16Z') + P('hw', 'M-10 -4V-12H10V-4M-4 -4V-8H4V-4'),
    财: P('huowu', 'M-28 0C-28 -6 -26 -9 -22 -9C-20 -14 -8 -14 -6 -9C-2 -9 0 -6 0 0ZM0 0C0 -6 2 -9 6 -9C8 -14 20 -14 22 -9C26 -9 28 -6 28 0ZM-14 -10C-14 -16 -12 -19 -8 -19C-6 -24 6 -24 8 -19C12 -19 14 -16 14 -10Z')
  };
  function xue(x, y, r) { return '<circle class="xue" cx="' + x + '" cy="' + y + '" r="' + r + '"/>'; }
  var SHU = 'M-9 0C-5 -30 -7 -50 -5 -66H5C7 -50 5 -30 9 0ZM-5 -58L-40 -100L-34 -104L-2 -72ZM5 -58L38 -96L33 -100L2 -72ZM-4 -64L-8 -126L-1 -126L4 -64ZM-24 -82L-48 -84L-48 -88L-26 -88ZM22 -80L48 -76V-80L24 -86ZM-5 -96L-22 -120L-18 -122L-4 -104ZM2 -92L18 -118L22 -116L4 -84Z';
  var ti = [
    { t: '坑在哪一站', w: '车上装着印。往右拖，看哪一站过不去；再换上官、换上财。', s: { z: '印', i: 0 },
      tu: function () {
        return ['印', '官', '财'].map(function (k, i) { var x = 120 + i * 60; return '<g class="xuan" data-z="' + k + '" aria-label="装' + k + '"><rect class="hit" x="' + (x - 30) + '" y="24" width="60" height="42"/><text x="' + x + '" y="45">' + k + '</text></g>'; }).join('') +
          P('yan', 'M0 250V176H360V250Z') + ZHAN.map(function (k, i) { var x = ZX[i]; return '<g class="zhan" data-i="' + i + '">' + P('keng', 'M' + (x - 27) + ' 174H' + (x + 27) + 'L' + (x + 16) + ' 206L' + (x + 20) + ' 252H' + (x - 20) + 'L' + (x - 14) + ' 204Z') + P('ban', 'M' + (x - 27) + ' 168H' + (x + 27) + 'V177H' + (x - 27) + 'Z') + P('duan', 'M' + (x - 27) + ' 168H' + (x - 18) + 'L' + (x - 22) + ' 177H' + (x - 27) + 'ZM' + (x + 27) + ' 168H' + (x + 20) + 'L' + (x + 17) + ' 177H' + (x + 27) + 'Z') + X('zi', x, 198, k) + '</g>'; }).join('') +
          '<g class="che tuo" aria-label="车"><g class="dou" style="--dx:20px;--dy:0"><g class="cheng"><rect class="hit" x="-36" y="-70" width="72" height="74"/><g class="huo" transform="translate(0 -28)"></g>' + P('mu', 'M-34 -28H34L28 -14H-28Z') + '<circle class="lun" cx="-16" cy="-8" r="8"/><circle class="lun" cx="16" cy="-8" r="8"/></g></g></g>';
      },
      on: function (K) { K.$$('.xuan').forEach(function (g) { K.tuo(g, null, function () { K.set({ z: g.dataset.z }); }); }); K.gui(K.$('.che'), ZX.map(function (x) { return [x, 168]; }), function () { return K.s.i; }, function (i) { K.set({ i: i }); }); },
      draw: function (K) {
        var s = K.s;
        K.$$('.xuan').forEach(function (g) { var on = g.dataset.z === s.z; g.classList.toggle('on', on); g.setAttribute('aria-pressed', on); });
        K.$('.huo').innerHTML = HUO[s.z];
        K.$$('.zhan').forEach(function (g, i) { var d = LU[s.z][ZHAN[i]]; g.setAttribute('class', 'zhan' + (d[0] < 0 ? ' kong' : '') + (i === s.i ? ' zai' : '')); });
        K.$('.che').classList.toggle('fan', LU[s.z][ZHAN[s.i]][0] < 0);
      },
      duan: function (s) { var d = LU[s.z][ZHAN[s.i]]; return { c: d[0] > 0 ? 'good' : 'bad', b: d[1], p: d[2], j: [d[3]], tong: d[4] }; } },
    { t: '灾来得早晚', w: '灾停在果子上。往左拖到花，再拖到苗，看后面还剩什么。', s: { i: 2 },
      tu: function () {
        return P('di', 'M16 218H344') + P('jt', 'M108 200H132M126 195L132 200L126 205M228 200H252M246 195L252 200L246 205') +
          G(62, 218, '<g class="huo1">' + P('jing', 'M0 0C0 -20 2 -34 0 -48') + P('ye', 'M0 -46C-26 -48 -32 -66 -30 -74C-12 -74 0 -64 0 -46ZM0 -40C22 -42 30 -56 30 -64C12 -66 0 -58 0 -40Z') + '</g><g class="ku1">' + P('jing', 'M0 0C0 -18 -2 -28 8 -36C16 -42 24 -34 24 -24') + P('ye', 'M10 -36C26 -36 32 -24 30 -12C20 -16 12 -24 10 -36Z') + '</g>', 'zu z0') +
          G(180, 218, '<g class="huo1">' + P('jing', 'M0 0C2 -30 -2 -54 0 -78M0 -30C14 -34 22 -44 24 -52') + P('ye', 'M2 -28C22 -28 34 -42 34 -56C16 -56 4 -46 2 -28Z') + [0, 72, 144, 216, 288].map(function (a) { return '<ellipse class="ban1" cx="0" cy="-15" rx="8" ry="13" transform="translate(0 -88) rotate(' + a + ')"/>'; }).join('') + '<circle class="rui" cx="0" cy="-88" r="6"/></g><g class="ku1">' + P('jing', 'M0 0C2 -30 -4 -52 4 -66C10 -76 22 -72 22 -58') + P('ban1', 'M16 -60C12 -46 18 -38 22 -38S34 -46 28 -60Z') + P('ban1', 'M-24 0q6 -6 12 0ZM30 0q6 -5 12 0Z') + '</g>', 'zu z1') +
          G(298, 218, '<g class="huo1">' + P('jing', 'M0 0C2 -34 -2 -60 0 -84M0 -60C-14 -64 -20 -70 -22 -78M0 -50C14 -54 20 -62 22 -68') + P('ye', 'M0 -82C-20 -92 -18 -108 -8 -114C2 -106 6 -96 0 -82ZM2 -84C16 -98 30 -96 36 -88C26 -78 12 -76 2 -84Z') + '<circle class="guo" cx="-23" cy="-64" r="13"/><circle class="guo" cx="23" cy="-54" r="13"/><circle class="guo" cx="2" cy="-44" r="13"/></g><g class="ku1">' + P('jing', 'M0 0C2 -34 -2 -60 0 -84M0 -60C-14 -64 -20 -70 -22 -78M0 -50C14 -54 20 -62 22 -68M0 -84L-12 -100M0 -84L12 -98') + '</g>', 'zu z2') +
          X('ming', 62, 238, '苗') + X('ming', 180, 238, '花') + X('ming', 298, 238, '果') +
          '<g class="zai1 tuo" aria-label="灾"><g class="dou" style="--dx:-20px;--dy:0"><rect class="hit" x="-48" y="-32" width="96" height="66"/><g class="ri1">' + '<circle r="17"/>' + P('mang', 'M0 -24V-30M0 24V30M-24 0H-31M24 0H31M-17 -17L-22 -22M17 17L22 22M-17 17L-22 22M17 -17L22 -22') + '</g><g class="yun">' + P('yunp', 'M-30 12C-44 12 -42 -8 -28 -8C-26 -24 -4 -28 4 -16C18 -24 30 -12 28 -4C42 -4 42 12 30 12Z') + '</g><g class="shuang">' + [[-22, 30], [-4, 40], [14, 28], [26, 44], [-14, 52], [8, 58]].map(function (p) { return P('mang', 'M' + (p[0] - 4) + ' ' + p[1] + 'h8M' + (p[0] - 2) + ' ' + (p[1] - 4) + 'l4 8M' + (p[0] + 2) + ' ' + (p[1] - 4) + 'l-4 8'); }).join('') + '</g></g></g>';
      },
      on: function (K) { K.gui(K.$('.zai1'), [[62, 40], [180, 40], [298, 40]], function () { return K.s.i; }, function (i) { K.set({ i: i }); }); },
      draw: function (K) { var i = K.s.i; K.$$('.zu').forEach(function (g, j) { g.classList.toggle('sun', i < 2 && j >= i); }); K.$('.zai1').classList.toggle('han', i === 0); },
      duan: function (s) { return [{ c: 'bad', b: '从头就空了', p: '苗期遭旱，后面花和果都没有了。伤得越早，丢得越多。', j: ['miao'] }, { c: 'bad', b: '开了花，不结果', p: '前半段好好的，临到成时遭了霜。格局见破，就是这样。', j: ['hua'] }, { b: '果已结成', p: '灾来得晚，成了的东西伤不到根。所以要看格局在哪一步受伤。', j: ['ge'], tong: 1 }][s.i]; } },
    { t: '底子和时候', w: '左边一棵枯树，右边一棵茂树。把霜拖到春那头，看两棵各变多少。', s: { i: 0 },
      tu: function () {
        return '<rect class="tian" width="360" height="256"/>' + P('di', 'M16 210H344') + G(96, 210, P('gan', SHU) + P('xueg', 'M-40 -103L-34 -106L-26 -98M33 -102L39 -98M-9 -127H0M-48 -89H-28M24 -88L48 -82'), 'shu k', 1.05) +
          G(262, 210, P('gan', SHU) + P('ye', 'M0 -148C-32 -152 -54 -130 -46 -108C-66 -98 -58 -66 -30 -68C-18 -54 16 -54 28 -68C58 -64 66 -96 46 -108C54 -132 30 -152 0 -148Z') + P('xueg da', 'M-46 -112C-52 -132 -30 -150 0 -147C28 -150 52 -134 46 -112C36 -122 24 -126 14 -122C2 -132 -14 -128 -20 -122C-32 -126 -40 -120 -46 -112Z') + '<g class="huas">' + [[-34, -90], [-12, -118], [18, -104], [40, -84], [-6, -78], [22, -134], [-28, -126]].map(function (p) { return '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="5.5"/>'; }).join('') + '</g>', 'shu m', 1.05) +
          '<g class="xues">' + [[30, 40], [70, 80], [128, 52], [164, 104], [196, 46], [330, 70], [340, 130], [24, 130], [170, 168], [206, 150], [142, 140], [318, 176]].map(function (p) { return xue(p[0], p[1], 2.6); }).join('') + '</g>' + X('ming', 96, 230, '枯') + X('ming', 262, 230, '茂') +
          P('guid', 'M150 26H210') + '<g class="tk tuo" aria-label="霜与春"><g class="dou" style="--dx:12px;--dy:0"><circle class="hit" r="30"/><circle class="ka" r="20"/><text class="zi sh" y="1">霜</text><text class="zi ch" y="1">春</text></g></g>';
      },
      on: function (K) { K.gui(K.$('.tk'), [[130, 26], [230, 26]], function () { return K.s.i; }, function (i) { K.set({ i: i }); }); },
      draw: function (K) { K.svg.classList.toggle('chun', !!K.s.i); },
      duan: function (s) { return s.i ? { b: '春来了，枯的还是枯', p: '底子先坏了，好运来也接不住。茂的那棵才开得出花。', j: ['ku'] } : { c: 'good', b: '霜来了，茂的不倒', p: '底子厚，坏运来也顶得住。所以先看四柱旺衰，再看运。', j: ['mao'] }; } }
  ];
  window.GJT.def('109', { zhi: '命里带的是什么，就怕岁运碰上什么来坏它。', ju: ju, init: tai(ti, 250), test: function (ok) {
    var a = []; '印官财'.split('').forEach(function (z) { ZHAN.forEach(function (k, i) { a.push({ z: z, i: i }); }); });
    he(ok, ti, ju, [a, [{ i: 0 }, { i: 1 }, { i: 2 }], [{ i: 0 }, { i: 1 }]]);
    ok(a.filter(function (s) { return LU[s.z][ZHAN[s.i]][0] < 0; }).length === 5, '坑：印怕财，官怕煞伤，财怕劫与党煞');
  } });
})();
