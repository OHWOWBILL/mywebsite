// kit: zhu
/* 117 玉照神应真经 · 一个字是一样东西，两样碰上，才成一件事
   四题：铺子（职业）、人形（疾病）、两盏灯（父母）、走路（兄弟）
   s = { tab, a 柜上左, b 柜上右, hit 来的五行, p 四个天干, xu 兄弟谁在前 } */
(function () {
  'use strict';
  var G = window.GJT, ba = G.ba;
  var ju = {
    yi:   { at: '117-143', q: '辛金为针，丙火为药', go: [0, '丙', '辛'] },
    li:   { at: '117-018', q: '甲为青龙主文书，庚为白虎主道路', go: [0, '甲', '庚'] },
    jiu:  { at: '117-199', q: '酉从魁，酒神。亥登明，浆神', go: [0, '酉', '亥'] },
    bu:   { at: '117-050', q: '凡五行所见所取克日，则易灾疾也', go: [1, ''] },
    tou:  { at: '117-046', q: '甲乙若见庚辛，忌疾生于头面', go: [1, '金'] },
    yan:  { at: '117-045', q: '丙丁岁月，癸壬遇而眼目有疾', go: [1, '水'] },
    pi:   { at: '117-047', q: '水土同来寅卯，平生膈气风痰', go: [1, '木'] },
    gu:   { at: '117-040', q: '庚辛主筋骨，寅卯乃火生之地，来克金', go: [1, '火'] },
    shen: { at: '117-050', q: '金主肺，水主肾，火主心，土主脾胃', go: [1, '土'] },
    yang: { at: '117-002', q: '四阳俱立，定知难有阴尊', go: [2, '甲丙戊庚'] },
    yin:  { at: '117-004', q: '阴覆全逢，不是阳尊老寿', go: [2, '乙丁己辛'] },
    jun:  { at: '117-165', q: '凡命要均平，不可太过不及', go: [2, '甲丁戊庚'] },
    shun: { at: '117-188', q: '如甲见乙顺', go: [3, 0] },
    ni:   { at: '117-188', q: '乙见甲逆', go: [3, 1] }
  };
  var TI = ['做哪一行', '病在哪里', '父母', '兄弟'], HUO = '丙辛甲庚酉亥';
  var MING = { 丙: '药', 辛: '针', 甲: '文书', 庚: '道路', 酉: '酒', 亥: '浆' };
  /* 两样凑得成的，原文各有一条 */
  var HANG = {
    丙辛: ['医', '医家', '丙是药，辛是针。有针有药，出行医的人。原文还要它们落在戌亥、辰巳上。', 'yi'],
    甲庚: ['吏', '跑外差的公吏', '甲管文书，庚管道路。带着公文在路上走，就是商途公吏。', 'li'],
    酉亥: ['酒', '开酒家', '酉是酒，亥是浆。原文说这几处再见辛、丁，主酒食买卖。', 'jiu']
  };
  function hang(a, b) { return HANG[a + b] || HANG[b + a]; }
  /* 来的五行 → 受克的部位 */
  var BU = {
    金: ['木', '伤在头面', '书里以甲乙管头面。金克木，这一处就应。', 'tou'], 水: ['火', '伤在眼目', '丙丁能照东西，管眼睛。水把火扑暗了。', 'yan'],
    木: ['土', '伤在中脘', '戊己管脾胃。土到木旺的地方受克，书里说是膈气风痰。', 'pi'], 火: ['金', '伤在筋骨', '庚辛管筋骨。火来克金，书里说劳骨内热。', 'gu'],
    土: ['水', '伤在肾', '书里说水主肾。土克水，按前四条一样推。', 'shen']
  };
  var YY = [['甲', '乙'], ['丙', '丁'], ['戊', '己'], ['庚', '辛']];
  function yang(p) { return p.split('').filter(function (g) { return G.GAN.indexOf(g) % 2 === 0; }).length; }
  function duan(s) {
    if (s.tab === 0) {
      if (!s.a || !s.b) { var k = s.a || s.b; return ['', k ? '只有' + MING[k] : '柜上空着', k ? '单有一样，还看不出是哪一行。再添一样上去。' : '拖两样东西上来。', ['yi']]; }
      var h = hang(s.a, s.b);
      return h ? ['good', h[1], h[2], [h[3]]] : ['dim', '挂不出招牌', MING[s.a] + '配' + MING[s.b] + '，这几条里没有这个象。字换了一个，原来那条就不应了。', [({ 丙: 'yi', 辛: 'yi', 甲: 'li', 庚: 'li', 酉: 'jiu', 亥: 'jiu' })[s.a]]];
    }
    if (s.tab === 1) { var b = BU[s.hit]; return b ? ['bad', s.hit + '克' + b[0] + '，' + b[1], b[2], [b[3]], s.hit === '土'] : ['', '五行各守一处', '头面、眼目、脾胃、肾、筋骨，各归一行管。', ['bu']]; }
    if (s.tab === 2) {
      var n = yang(s.p);
      return n === 4 ? ['bad', '母亲那盏暗了', '四个天干全是阳，阴的一面没有着落。', ['yang']] : n === 0 ? ['bad', '父亲那盏暗了', '四个天干全是阴，阳的一面没有着落。', ['yin']] : ['good', '两盏都亮', '有阴也有阳，这两条就都不应。', ['jun']];
    }
    return s.xu ? ['bad', '弟弟抢在前头', '先乙后甲叫逆。书里说同类内战，终见交争。', ['ni']] : ['good', '哥哥在前，走得顺', '甲是兄，乙是弟。先甲后乙，次序对了。', ['shun']];
  }
  /* 物件，各在 (0,0) 上下，脚在 0 */
  var TU = {
    丙: '<path d="M-20 0V-22H20V0ZM-26 -22H26V-28H-26ZM-10 -28C-10 -40 10 -40 10 -28"/><path class="x" d="M26 -22L36 -32M-10 -12H10M0 -20V-4M-8 -46c-5 -5 5 -8 0 -14M6 -46c-5 -5 5 -8 0 -14"/>',
    辛: '<path d="M-26 0V-8H26V0Z"/><path class="x" d="M-16 -8V-50M-16 -50V-34M0 -8V-58M16 -8V-46"/><path d="M-19 -34H-13V-50H-19ZM-3 -40H3V-58H-3ZM13 -30H19V-46H13Z"/>',
    甲: '<path d="M-28 -4H28V-34H-28Z"/><path class="x" d="M-20 -28V-10M-10 -28V-10M0 -28V-10M10 -28V-10"/><path d="M-32 0V-38H-26V0ZM26 0V-38H32V0Z"/>',
    庚: '<path d="M-34 0C-22 -20 -12 -28 -8 -46H8C10 -28 22 -18 34 0Z"/><path class="x" d="M0 -4V-12M0 -20V-28M0 -35V-42"/>',
    酉: '<path d="M-10 -44H10V-36C22 -30 24 -20 22 -8C20 0 14 0 0 0S-20 0 -22 -8C-24 -20 -22 -30 -10 -36ZM-13 -50H13V-44H-13Z"/><path class="x" d="M-22 -20H22"/>',
    亥: '<path d="M-26 -26H26C24 -8 14 -2 8 -2V0H-8V-2C-14 -2 -24 -8 -26 -26Z"/><path class="x" d="M-20 -20q5 -4 10 0t10 0t10 0t10 0M-6 -34c-5 -5 5 -8 0 -14M8 -34c-5 -5 5 -8 0 -14"/>'
  };
  function wu(k, x) { return '<g class="wj wx-' + (G.GWX[k] || G.ZWX[k]) + '" data-off="' + k + '" role="button" tabindex="0" aria-label="拿走' + MING[k] + '" transform="translate(' + x + ' 178)"><rect class="hit" x="-44" y="-66" width="88" height="68"/><g class="ru">' + TU[k] + '</g></g>'; }
  var PX = { 木: [146, 34], 火: [180, 46], 土: [180, 122], 水: [180, 150], 金: [150, 190] };
  function jing(s) {
    var o = '', R;
    if (s.tab === 0) {
      R = s.a && s.b && hang(s.a, s.b);
      return '<path class="qiang" d="M44 64H316V218H44Z"/><path class="ding" d="M20 64L56 26H304L340 64Z"/><path class="xi" d="M56 26H304M38 45H322"/><path class="gui" d="M70 180H290V218H70Z"/><path class="xi" d="M143 180V218M217 180V218"/>' +
        '<g class="fan' + (R ? ' on' : '') + '"><path class="xi" d="M180 64V74"/><rect x="156" y="74" width="48" height="50" rx="4"/><text x="180" y="100">' + (R ? R[0] : '') + '</text></g>' + [s.a, s.b].map(function (k, i) { var x = i ? 236 : 124; return k ? wu(k, x) : '<path class="kong" d="M' + (x - 30) + ' 176H' + (x + 30) + 'V126H' + (x - 30) + 'Z"/>'; }).join('');
    }
    if (s.tab === 1) {
      var hurt = s.hit && BU[s.hit][0], c = function (w) { return ' class="bw wx-' + w + (hurt === w ? ' shang' : '') + '"'; };
      o = '<path class="shenti" d="M180 12C160 12 152 28 155 46C157 62 168 72 180 72S203 62 205 46C208 28 200 12 180 12ZM170 70V82C150 84 138 90 132 108L112 158L122 164L146 118V166L140 222H162L178 172H182L198 222H220L214 166V118L238 164L248 158L228 108C222 90 210 84 190 82V70Z"/>' +
        '<g' + c('木') + '><path d="M153 34C152 8 208 8 207 34C196 24 164 24 153 34Z"/></g><g' + c('火') + '><path d="M163 44Q170 37 177 44Q170 50 163 44ZM183 44Q190 37 197 44Q190 50 183 44Z"/></g>' +
        '<g' + c('土') + '><path d="M170 104C164 118 168 130 182 132C196 132 200 118 192 110C186 106 180 112 178 102Z"/></g><g' + c('水') + '><path d="M168 142C158 142 158 160 168 160C173 158 168 150 173 147ZM192 142C202 142 202 160 192 160C187 158 192 150 187 147Z"/></g>' +
        '<g' + c('金') + '><path d="M138 112L118 156M222 112L242 156M156 172L150 216M204 172L210 216"/></g>';
      [['木', '头面', 222, 26, 292], ['火', '眼目', 204, 52, 292], ['土', '脾胃', 200, 112, 292], ['水', '肾', 204, 146, 292], ['金', '筋骨', 214, 196, 292]].forEach(function (b) {
        o += '<path class="yinx' + (hurt === b[0] ? ' on' : '') + '" d="M' + b[2] + ' ' + b[3] + 'H258"/><text class="bm wx-' + b[0] + (hurt === b[0] ? ' on' : '') + '" x="' + b[4] + '" y="' + b[3] + '">' + b[1] + '</text><text class="bz wx-' + b[0] + '" x="334" y="' + b[3] + '">' + b[0] + '</text>';
      });
      if (hurt) { var t = PX[hurt]; o += '<g class="wx-' + s.hit + ' lai"><path class="jian" d="M' + 84 + ' ' + t[1] + 'H' + (t[0] - 30) + 'm0 0l-9 -6m9 6l-9 6"/><circle cx="62" cy="' + t[1] + '" r="21"/><text x="62" y="' + t[1] + '">' + s.hit + '</text></g>'; }
      return o;
    }
    if (s.tab === 2) {
      var n = yang(s.p);
      return '<path class="di" d="M0 218H360"/>' + [[110, n > 0, '父'], [250, n < 4, '母']].map(function (d, i) {
        var x = d[0];
        return '<g class="deng' + (d[1] ? ' on' : '') + '"><circle class="guang" cx="' + x + '" cy="82" r="54"/><path class="ren" d="M' + (x - 30) + ' 218C' + (x - 32) + ' 160 ' + (x - 20) + ' 138 ' + x + ' 138S' + (x + 32) + ' 160 ' + (x + 30) + ' 218Z"/><circle class="ren" cx="' + x + '" cy="118" r="17"/>' + (i ? '<circle class="ren" cx="' + x + '" cy="99" r="7"/>' : '<path class="ren" d="M' + (x - 12) + ' 106H' + (x + 12) + 'L' + (x + 8) + ' 94H' + (x - 8) + 'Z"/>') +
          '<path class="gan2" d="M' + x + ' 18V36"/><path class="zhao" d="M' + (x - 15) + ' 36H' + (x + 15) + 'L' + (x + 20) + ' 52L' + (x + 13) + ' 72H' + (x - 13) + 'L' + (x - 20) + ' 52Z"/><path class="yan" d="M' + x + ' 66C' + (x - 8) + ' 64 ' + (x - 6) + ' 54 ' + x + ' 46C' + (x + 6) + ' 54 ' + (x + 8) + ' 64 ' + x + ' 66Z"/><text x="' + x + '" y="184">' + d[2] + '</text></g>';
      }).join('');
    }
    return '<path class="di" d="M0 218H360"/><path class="xi" d="M30 236H330m0 0l-9 -6m9 6l-9 6"/><text class="qian2" x="340" y="200">前</text>' + (s.xu ? '<path class="zheng" d="M168 92l8 14l-8 12M192 92l-8 14l8 12M180 78v14"/>' : '');
  }
  function xiongdi(w) {   // 大树小草似的两个人
    var z = w ? 1 : .74;
    return '<g transform="scale(' + z + ')"><path class="kua" d="M-4 -50L-16 0M4 -50L18 0"/><path class="shen2" d="M-20 -48C-22 -90 -12 -104 0 -104S22 -90 20 -48Z"/><circle class="shen2" cy="-124" r="17"/></g><text y="' + (-72 * z) + '">' + (w ? '甲' : '乙') + '</text>';
  }

  function init(el, api) {
    var s = { tab: 0, a: '丙', b: '', hit: '', p: '甲丙戊庚', xu: 1 }, built = -1, dong = false;
    el.innerHTML = '<div class="t"></div><p class="gt-wen"></p><div class="gt-stage"><svg viewBox="0 0 360 272" role="group" aria-label="看象"><g class="jing"></g><g class="dong"></g></svg></div><div class="gt-jie" aria-live="polite"></div>';
    var $ = function (q) { return el.querySelector(q); }, $$ = function (q) { return [].slice.call(el.querySelectorAll(q)); }, svg = $('svg');
    function key(g, f) { g.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); f(); } }); }
    function fang(k, left) {
      dong = true;
      if (s.tab === 1) s.hit = s.hit === k ? '' : k;
      else if (s.a === k) s.a = ''; else if (s.b === k) s.b = '';
      else if (left === true) s.a = k; else if (left === false) s.b = k;
      else if (!s.a) s.a = k; else s.b = k;
      draw();
    }
    function build() {
      built = s.tab;
      $('.t').innerHTML = api.tabs(TI, s.tab, 'data-t');
      var D = $('.dong');
      if (s.tab < 2) {
        var T = s.tab ? '金水木火土' : HUO, w = 360 / T.length;
        D.innerHTML = '<path class="pan" d="M0 226H360V272H0Z"/>' + T.split('').map(function (k, i) {
          return '<g class="zi wx-' + (s.tab ? k : G.GWX[k] || G.ZWX[k]) + '" data-k="' + k + '" role="button" tabindex="0" aria-label="' + k + (MING[k] || '') + '" transform="translate(' + (w * (i + .5)) + ' 249)"><rect class="hit" x="' + -w / 2 + '" y="-23" width="' + w + '" height="46"/><g class="m"><g class="d">' + (s.tab ? '<circle class="q" r="19"/><text>' + k + '</text>' : '<text y="-8">' + k + '</text><text class="sm" y="13">' + MING[k] + '</text>') + '</g></g></g>';
        }).join('');
        $$('.zi').forEach(function (g) {
          var k = g.dataset.k, m = g.querySelector('.m'), p0, far;
          api.drag(g, {
            start: function (p) { p0 = p; far = 0; dong = true; svg.classList.remove('hint'); g.parentNode.appendChild(g); },
            move: function (p) { far = Math.max(far, Math.hypot(p.x - p0.x, p.y - p0.y)); m.setAttribute('transform', 'translate(' + (p.x - p0.x) + ' ' + (p.y - p0.y) + ')'); },
            end: function (p, e) { m.removeAttribute('transform'); if (e.type === 'pointercancel') return; if (far < 7) fang(k); else if (p.y < 222 && s.hit !== k && s.a !== k && s.b !== k) fang(k, p.x < 180); }
          });
          key(g, function () { fang(k); });
        });
      } else if (s.tab === 2) {
        D.innerHTML = '<path class="pan" d="M0 226H360V272H0Z"/>' + YY.map(function (y, i) { return '<g class="ping" data-i="' + i + '" role="button" tabindex="0" transform="translate(' + (57 + i * 82) + ' 249)"><rect class="hit" x="-41" y="-23" width="82" height="46"/><g class="d"></g></g>'; }).join('');
        $$('.ping').forEach(function (g) { var i = +g.dataset.i, f = function () { dong = true; var a = s.p.split(''); a[i] = YY[i][a[i] === YY[i][0] ? 1 : 0]; s.p = a.join(''); draw(); }; g.addEventListener('click', f); key(g, f); });
      } else {
        D.innerHTML = '<g class="xd yi wx-木" data-w="0" role="button" tabindex="0" aria-label="乙，弟">' + xiongdi(0) + '<rect class="hit" x="-34" y="-110" width="68" height="116"/></g><g class="xd jia wx-木" data-w="1" role="button" tabindex="0" aria-label="甲，兄">' + xiongdi(1) + '<rect class="hit" x="-40" y="-146" width="80" height="152"/></g>';
        $$('.xd').forEach(function (g) {
          var jia = g.dataset.w === '1', o, far;
          function huan() { dong = true; s.xu = 1 - s.xu; draw(); }
          api.drag(g, {
            start: function (p) { dong = true; svg.classList.remove('hint'); far = 0; o = p.x - (jia !== !!s.xu ? 245 : 115); g.classList.add('na'); g.parentNode.appendChild(g); },
            move: function (p) { var x = Math.max(60, Math.min(300, p.x - o)), q = jia === x > 180; far = Math.max(far, Math.abs(x - 180 - (jia !== !!s.xu ? 65 : -65))); if (q !== !s.xu) { s.xu = q ? 0 : 1; draw(); } g.style.transform = 'translate(' + x + 'px,216px)'; },
            end: function () { g.classList.remove('na'); if (far < 7) huan(); else draw(); }
          });
          key(g, huan);
        });
      }
    }
    function draw() {
      if (built !== s.tab) build();
      var R = duan(s), full = s.a && s.b;
      svg.classList.toggle('hint', !dong);
      $('.jing').innerHTML = jing(s);
      $$('[data-off]').forEach(function (g) { var f = function () { fang(g.dataset.off); }; g.addEventListener('click', f); key(g, f); });
      $$('.zi').forEach(function (g) { var k = g.dataset.k; g.classList.toggle('yong', s.tab ? s.hit === k : s.a === k || s.b === k); g.classList.toggle('tip', s.tab ? k === '金' : k === '辛'); });
      $$('.ping').forEach(function (g) { var k = s.p[+g.dataset.i], y = G.GAN.indexOf(k) % 2; g.setAttribute('aria-label', k + (y ? '，阴' : '，阳') + '，点一下翻面'); g.setAttribute('class', 'ping wx-' + G.GWX[k] + (y ? ' yin' : '')); g.querySelector('.d').innerHTML = '<circle class="q" cx="-10" r="19"/><text x="-10">' + k + '</text><text class="sm" x="24">' + (y ? '阴' : '阳') + '</text>'; });
      $$('.xd').forEach(function (g) { g.style.transform = 'translate(' + ((g.dataset.w === '1') !== !!s.xu ? 245 : 115) + 'px,216px)'; });
      $('.gt-wen').textContent = [full ? '拖一样别的上去换掉其中一样，看招牌还在不在。' : '柜上有药了。把「针」拖上柜台，看挂出什么招牌。', '拖一个五行到这个人身上，看它伤到哪一处。', '点下面的天干翻个面，看哪一盏灯会灭、会亮。', '拖着「甲」走到前面去，看两个人还争不争。'][s.tab];
      if (!s.tab && !s.a && !s.b) $('.gt-wen').textContent = '从下面拖两样东西到柜台上，看挂出什么招牌。';
      $('.gt-jie').innerHTML = '<b class="' + R[0] + '">' + R[1] + '</b>' + (R[4] ? '<span class="gt-tong">通用</span>' : '') + '<p>' + R[2] + '</p>';
      api.light(R[3]);
    }
    function dao(t) { s.tab = t; s.a = '丙'; s.b = ''; s.hit = ''; s.p = '甲丙戊庚'; s.xu = 1; }
    el.addEventListener('click', function (ev) { var t = ev.target.closest('[data-t]'); if (!t) return; dao(+t.dataset.t); dong = false; draw(); $('[data-t="' + s.tab + '"]').focus({ preventScroll: true }); });
    draw();
    return { go: function (v) { dao(v[0]); dong = true; if (!v[0]) { s.a = v[1]; s.b = v[2]; } else s[['', 'hit', 'p', 'xu'][v[0]]] = v[1]; draw(); } };
  }
  function test(ok, text) {
    var n = 0;
    HUO.split('').forEach(function (a) { HUO.split('').forEach(function (b) { if (a === b) return; if (hang(a, b)) n++; var R = duan({ tab: 0, a: a, b: b }); ok(R[3].every(function (k) { return ju[k]; }), a + b); }); });
    ok(n === 6, '三对');
    Object.keys(BU).forEach(function (w) { ok(G.KE[w] === BU[w][0], w + '克' + BU[w][0]); });
    ok(/甲乙主头面，丙丁主眼目。戊己主脾胃腹肚，庚辛主筋骨/.test(text['117-050']), '部位依原文');
    for (var i = 0; i < 16; i++) { var p = YY.map(function (y, k) { return y[i >> k & 1]; }).join(''); ok((duan({ tab: 2, p: p })[0] === 'bad') === (i === 0 || i === 15), p); }
    ok(ba.shishen('甲', '乙') === '劫财', '甲乙同类');
    Object.keys(ju).forEach(function (k) { var g = ju[k].go; if (!g) return; var s = { tab: g[0], a: g[1], b: g[2], hit: g[1], p: g[1], xu: g[1] }; ok(duan(s)[3].indexOf(k) >= 0, k + ' 去了不亮'); });
  }
  G.def('117', { zhi: '一个字是一样东西，两样碰上才成一件事，换一个字就不应。', ju: ju, init: init, test: test });
})();
