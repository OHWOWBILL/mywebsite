/* 091 论征太岁／论日为主／论月令 · 四柱画成四根柱子，运、年、月是压上屋顶的分量。
   s = [题, 值]。题 0：压上了几样（0–3）；题 1：日柱是谁（'' 壬申 辛亥 甲辰）；题 2：用神挂在哪根柱（'' n y s）。
   书中命例月柱作「乙亥」，按五虎遁乙年亥月当是丁亥，照录，见 .zhu-note。 */
(function () {
  'use strict';
  var G = window.GJT, GW = G.GWX, ZW = G.ZWX;
  var ju = {
    yuan: { at: '091-001', q: '假如乙丑乙亥壬申乙巳，运行辛未丙寅年', go: [0, 0] },
    ke:   { at: '091-001', q: '日干之壬，克太岁之丙。日支申庚，克太岁之寅甲', go: [0, 2] },
    xing: { at: '091-001', q: '又且寅刑巳，巳刑申，申刑寅', go: [0, 2] },
    shang: { at: '091-001', q: '行辛未运，合太岁之木局伤官，皆不为吉', go: [0, 1] },
    wu:   { at: '091-001', q: '其年甲午月，火旺战克已土', go: [0, 3] },
    zheng: { at: '091-001', q: '日干支冲克太岁，曰征', go: [1, '壬申'] },
    hui:  { at: '091-001', q: '日干支合太岁干支，曰晦', go: [1, '辛亥'] },
    man:  { at: '091-001', q: '一年反覆，欲速不达', go: [1, '辛亥'] },
    jiu:  { at: '091-001', q: '但看八字有无救助，仔细推详', go: [1, ''] },
    qing: { at: '091-002', q: '臣犯君之罪，必重；合之，必轻', go: [1, '壬申'] },
    zhu:  { at: '091-004', q: '以日为主，年为本，月为提纲，时为辅佐', go: [2, ''] },
    nian: { at: '091-007', q: '年有用神，得祖宗力', go: [2, 'n'] },
    yue:  { at: '091-007', q: '假令月令有用神，得父母力', go: [2, 'y'] },
    shi:  { at: '091-007', q: '时有用神，得子孙力', go: [2, 's'] }
  };
  var T = [
    { t: '撑到哪步', w: '四柱撑着屋顶。把运、年、月依次拖上去，看哪根柱子先裂。', qi: 0 },
    { t: '征与晦', w: '右边立着太岁丙寅。把一根日柱拖到它旁边，看是撞上还是缠住。', qi: '' },
    { t: '谁来出力', w: '把用神这盏灯挂到年、月、时的柱上，看是谁在帮。', qi: '' }
  ];
  var ZHU = ['乙丑', '乙亥', '壬申', '乙巳'], YA = [['辛未', '大运'], ['丙寅', '流年'], ['甲午', '流月']], RI = ['壬申', '辛亥', '甲辰'], PX = [54, 138, 222, 306], LIE = 'nyrs';
  function duan(s) {
    var v = s[1];
    if (s[0] === 0) return [
      { c: '', b: '还站得住', p: '屋里本来就有一道旧裂：日支申和时支巳相刑。平时不显，先记住它。', j: ['yuan'] },
      { c: '', b: '大运来，水被抽走', p: '亥与未牵成木局，木是壬水的伤官。日主的力气往外泄，柱子虚了，还没倒。', j: ['shang'] },
      { c: 'bad', b: '流年来，日柱撞上太岁', p: '壬克丙，申冲寅，这就是征。寅又补齐寅巳申三刑，旧裂一齐张开。', j: ['ke', 'xing'] },
      { c: 'bad', b: '流月一到，撑不住', p: '午月火旺，战上加战。压垮它的是最后这一月，病根在前面三层。', j: ['wu'] }][v];
    if (s[0] === 1) return { '': { c: '', b: '太岁立在那里', p: '冲克它叫征，合住它叫晦。都要再看八字里有没有救。', j: ['jiu'] },
      壬申: { c: 'bad', b: '征，撞上了', p: '壬克丙，申冲寅，天干地支都顶着太岁。征就是战。', j: ['zheng', 'qing'] },
      辛亥: { c: '', b: '晦，缠住了', p: '辛合丙，亥合寅，比相战轻，只是一年里反复，想快也快不了。', j: ['hui', 'man'] },
      甲辰: { c: 'good', b: '不冲不合，相安', p: '甲木生丙火，辰与寅也不相冲。书里只写了冲克与合，这一格按五行通理看。', j: ['jiu'], tong: 1 } }[v];
    return { '': { c: '', b: '日柱是自己', p: '根在年，提纲在月，时来辅佐。用神落在哪一柱，就是哪一边的人出力。', j: ['zhu'] },
      n: { c: 'good', b: '得祖宗力', p: '年是根本。年上带着官星、印绶，早年就有官，是祖上荫庇来的。', j: ['nian'] },
      y: { c: 'good', b: '得父母力', p: '月是提纲，也是父母、兄弟的位置，离日主最近。', j: ['yue'] },
      s: { c: 'good', b: '得子孙力', p: '时是果实，也是子女的位置，好处来得晚。', j: ['shi'] } }[v];
  }

  function P(c, d, x) { return '<path class="' + c + '" d="' + d + '"' + (x || '') + '/>'; }
  function tx(x, y, t, c) { return '<text x="' + x + '" y="' + y + '" class="' + (c || '') + '">' + t + '</text>'; }
  /* 一根柱：上干下支 */
  function zhu(x, gz, ming, k, y0, y1) {
    return '<g class="zhu" data-z="' + k + '" transform="translate(' + x + ' 0)"><g class="shen"><g class="ti">' + P('mu', 'M-19 ' + y0 + 'H19V' + y1 + 'H-19Z') + P('chu', 'M-25 ' + y1 + 'H25V' + (y1 + 8) + 'H-25Z') +
      tx(0, y0 + 30, gz[0], 'zi wx-' + GW[gz[0]]) + tx(0, y0 + 66, gz[1], 'zi wx-' + ZW[gz[1]]) +
      P('xi', 'M-12 ' + (y0 + 82) + 'L-3 ' + (y0 + 88) + 'L-8 ' + (y0 + 92) + 'L2 ' + (y0 + 96)) + P('da', 'M-19 ' + (y0 + 42) + 'L-4 ' + (y0 + 50) + 'L-12 ' + (y0 + 58) + 'M19 ' + (y0 + 46) + 'L7 ' + (y0 + 52) + 'L14 ' + (y0 + 82) + 'L3 ' + (y0 + 92) + 'L10 ' + y1) + '</g></g>' +
      (ming ? tx(0, y1 + 22, ming, 'ming') : '') + '</g>';
  }
  function pai(gz, k) { return '<g class="tok" data-k="' + k + '" role="button" tabindex="0" aria-label="' + gz + '"><rect class="hit" x="-44" y="-24" width="88" height="48"/><g class="dou"><rect class="ban" x="-31" y="-17" width="62" height="34" rx="6"/>' + tx(-12, 0, gz[0], 'zi wx-' + GW[gz[0]]) + tx(12, 0, gz[1], 'zi wx-' + ZW[gz[1]]) + '</g></g>'; }
  function li(c, d, x, y, t, m) { return '<g class="li ' + c + '">' + P('', d, m ? ' marker-end="url(#gt-ke)"' : '') + (t ? '<circle class="dian" cx="' + x + '" cy="' + y + '" r="11"/>' + tx(x, y, t) : '') + '</g>'; }
  function wu() {
    return G.DEFS + '<g class="fang">' + ZHU.map(function (z, i) { return zhu(PX[i], z, '年月日时'[i], LIE[i], 84, 180); }).join('') + '<g class="liang">' + P('mu', 'M20 70H340V84H20Z') + '</g></g>' +
      li('l0', 'M243 150H286', 264, 150, '刑') + li('l1', 'M138 66V98M138 66C120 92 112 122 119 146', 110, 118, '合') +
      li('l2', 'M222 58V96', 198, 100, '征', 1) + li('l2', 'M238 58C262 70 268 84 284 134', 272, 92, '刑', 1) + li('l3', 'M306 58V96', 334, 100, '战', 1) + YA.map(function (y, i) { return pai(y[0], i); }).join('') + YA.map(function (y, i) { return tx([70, 180, 290][i], 265, y[1], 'ming ya' + i); }).join('');
  }
  function zheng() {
    return G.DEFS + P('di', 'M30 186H330') + '<g class="kong">' + P('xu', 'M108 62H148V184H108Z') + '</g>' + zhu(232, '丙寅', '', 't', 52, 178) + P('mian', 'M200 46H264L256 34H208ZM206 46V58M214 46V60M250 46V60M258 46V58') + tx(232, 20, '太岁', 'ming') +
      RI.map(function (z, i) { return '<g class="ri0" data-r="' + z + '">' + zhu(128, z, '', 'r', 62, 178) + '</g>'; }).join('') +
      P('huo', 'M180 62V50M170 70L160 60M190 70L200 60M180 150V162M168 142L158 152M192 142L202 152') + P('teng', 'M106 84C150 70 210 112 254 92M106 112C150 130 210 92 254 124M106 152C160 130 200 170 254 150') + P('teng ye', 'M150 84c2-9 10-11 15-8c-2 8-9 11-15 8M196 99c6-7 14-5 17 0c-6 6-13 5-17 0M176 112c-2-9 5-14 11-13c1 8-4 13-11 13M180 146c6-6 13-4 16 1c-6 5-12 4-16-1') +
      RI.map(function (z) { return pai(z, z); }).join('');
  }
  function deng() {
    return '<g class="fang">' + ZHU.map(function (z, i) { return '<g class="ren0 r' + LIE[i] + '">' + P('guang', 'M' + (PX[i] - 30) + ' 70H' + (PX[i] + 30) + 'L' + (PX[i] + 38) + ' 212H' + (PX[i] - 38) + 'Z') + zhu(PX[i], ['　　', '　　', '　　', '　　'][i], '', LIE[i], 84, 180) + tx(PX[i], 128, '年月日时'[i], 'zi') + tx(PX[i], 160, ['祖宗', '父母', '自己', '子孙'][i], 'shui') + '</g>'; }).join('') + '<g class="liang">' + P('mu', 'M20 70H340V84H20Z') + P('mu', 'M12 70L60 34H300L348 70Z') + '</g></g>' +
      '<g class="tok deng" data-k="d" role="button" tabindex="0" aria-label="用神"><rect class="hit" x="-34" y="-34" width="68" height="62"/><g class="dou"><circle class="yun" r="30"/>' + P('gou', 'M0 -27V-18') + P('zhao', 'M-15 -18H15C24 -8 24 8 15 18H-15C-24 8 -24 -8 -15 -18Z') + tx(0, 0, '用神') + '</g></g>';
  }

  function init(el, api) {
    var s = [0, 0], built = -1, svg;
    el.innerHTML = '<div class="t-tabs"></div><p class="gt-wen"></p><div class="gt-stage"></div><div class="gt-jie" aria-live="polite"></div>';
    function $(q) { return el.querySelector(q); }
    function at(k) {
      if (s[0] === 0) return +k < s[1] ? [PX[+k + 1], 52] : [[70, 180, 290][k], 238];
      if (s[0] === 1) return s[1] === k ? [128, 238] : [[60, 180, 300][RI.indexOf(k)], 238];
      return s[1] ? [PX[LIE.indexOf(s[1])], 104] : [222, 238];
    }
    function tap(k) {
      if (s[0] === 0) s[1] = +k < s[1] ? +k : s[1] + 1;
      else if (s[0] === 1) s[1] = s[1] === k ? '' : k;
      else s[1] = { '': 'n', n: 'y', y: 's', s: '' }[s[1]];
    }
    function put(k, p) {
      if (s[0] === 0) s[1] = p.y < 190 ? Math.max(s[1], +k === s[1] ? s[1] + 1 : 0) : Math.min(s[1], +k);
      else if (s[0] === 1) s[1] = p.y < 195 ? k : s[1] === k ? '' : s[1];
      else { var i = [0, 1, 3].sort(function (a, b) { return Math.abs(PX[a] - p.x) - Math.abs(PX[b] - p.x); })[0]; s[1] = p.y > 205 || Math.abs(p.x - 222) < 30 ? '' : LIE[i]; }
    }
    function build() {
      built = s[0];
      $('.t-tabs').innerHTML = api.tabs(T.map(function (t) { return t.t; }), s[0], 'data-j');
      $('.gt-wen').textContent = T[s[0]].w;
      $('.gt-stage').innerHTML = '<svg class="hint t' + s[0] + '" viewBox="0 14 360 260" role="group" aria-label="' + T[s[0]].t + '">' + [wu, zheng, deng][s[0]]() + '</svg>';
      svg = $('svg');
      [].forEach.call(svg.querySelectorAll('.tok'), function (g) {
        var k = g.getAttribute('data-k'), p0, a, far;
        api.drag(g, {
          start: function (p) { if (s[0] === 0 && +k > s[1]) return false; p0 = p; a = at(k); far = 0; svg.classList.remove('hint'); g.classList.add('tuo'); },
          move: function (p) { far = Math.max(far, Math.hypot(p.x - p0.x, p.y - p0.y)); if (far > 5) g.style.transform = 'translate(' + (a[0] + p.x - p0.x) + 'px,' + (a[1] + p.y - p0.y) + 'px)'; },
          end: function (p, e) { g.classList.remove('tuo'); if (e.type !== 'pointercancel') { if (far > 5) put(k, { x: a[0] + p.x - p0.x, y: a[1] + p.y - p0.y }); else tap(k); } draw(); }
        });
        g.addEventListener('keydown', function (ev) { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); if (s[0] || +k <= s[1]) { svg.classList.remove('hint'); tap(k); draw(); } } });
      });
    }
    function draw() {
      if (built !== s[0]) build();
      var r = duan(s);
      svg.setAttribute('data-s', s[1]);
      [].forEach.call(svg.querySelectorAll('.tok'), function (g) {
        var k = g.getAttribute('data-k'), p = at(k);
        g.style.transform = 'translate(' + p[0] + 'px,' + p[1] + 'px)';
        g.classList.toggle('deng0', s[0] === 0 && +k > s[1]); g.classList.toggle('shang', s[0] === 0 && +k < s[1]); g.classList.toggle('yong', s[0] === 1 && s[1] === k);
      });
      [].forEach.call(svg.querySelectorAll('.ri0'), function (g) { g.classList.toggle('on', g.getAttribute('data-r') === s[1]); });
      $('.gt-jie').innerHTML = '<b class="' + r.c + '">' + r.b + '</b>' + (r.tong ? '<span class="gt-tong">通用</span>' : '') + '<p>' + r.p + '</p>' + (s[0] === 0 && !s[1] ? '<p class="zhu-note">书中命例。月柱书作「乙亥」，乙年亥月当是丁亥，这里照录。</p>' : '');
      api.light(r.j);
    }
    $('.t-tabs').addEventListener('click', function (ev) { var b = ev.target.closest('[data-j]'); if (b) { var n = +b.getAttribute('data-j'); s = [n, T[n].qi]; draw(); } });
    draw();
    return { go: function (v) { s = v.slice(); draw(); } };
  }
  function test(ok) {
    Object.keys(ju).forEach(function (k) { ok(duan(ju[k].go).j.indexOf(k) >= 0, k + ' 去了不亮'); });
    function chong(a, b) { return Math.abs(G.ZHI.indexOf(a) - G.ZHI.indexOf(b)) === 6; }
    function ke(a, b) { return G.KE[GW[a]] === GW[b]; }
    function he(a, b) { return Math.abs(G.GAN.indexOf(a) - G.GAN.indexOf(b)) === 5; }
    ok(ke('壬', '丙') && chong('申', '寅'), '壬申征丙寅');
    ok(he('辛', '丙') && '寅亥'.length === 2, '辛亥合丙寅');
    ok(!ke('甲', '丙') && !ke('丙', '甲') && !he('甲', '丙') && !chong('辰', '寅'), '甲辰不犯');
    ok(G.SHENG[GW.壬] === '木', '木是壬之食伤');
    ZHU.concat(RI, YA.map(function (y) { return y[0]; })).forEach(function (z) { ok(G.GAN.indexOf(z[0]) % 2 === G.ZHI.indexOf(z[1]) % 2, z + ' 不成柱'); });
  }
  G.def('091', { zhi: '日柱撞上太岁叫征；旧伤叠新伤，才会撑不住。', ju: ju, init: init, test: test });
})();
