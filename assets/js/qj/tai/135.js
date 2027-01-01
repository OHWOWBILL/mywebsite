// kit: zhu
/* 135 诸论口诀 · 八局，每局点出那一个要紧的字。点错了只说它是谁，不计分；点中了说口诀，指回前面学过的篇
   局：zhu 四柱，yun 运，yong 被问的字，da {答案位置:[连线种类, 连到哪]}，w 问，b 口诀，s 理，hui [篇号, 篇名]，cuo {位置:另说} */
(function () {
  'use strict';
  var G = window.GJT, ba = G.ba;
  var ju = {
    guan:  { at: '135-001', q: '官怕伤', go: [0, 's.g'] },
    cai:   { at: '135-001', q: '财怕劫', go: [1, 's.g'] },
    yin:   { at: '135-001', q: '印绶见财，愈多愈灾', go: [2, 's.g'] },
    shang: { at: '135-001', q: '伤官见官，为祸百端', go: [3, 'd.g'] },
    dao:   { at: '135-003', q: '顺食者食前方丈，倒食者箪食豆羹', go: [4, 'd.g'] },
    zhi:   { at: '135-002', q: '七煞宜制，独立为强', go: [5, 's.z'] },
    he:    { at: '135-002', q: '明煞合去，五行和气春风', go: [6, 'y.g'] },
    po:    { at: '135-002', q: '吉神惟怕破害', go: [7, 's.z'] }
  };
  var JU = [
    { zhu: ['戊子', '辛酉', '甲寅', '丁卯'], yong: 'y.g', da: { 's.g': ['ke', 'y.g'], 's.z': ['chong', 'y.z'] }, j: 'guan', hui: [['119', '正官格'], ['134', '喜忌总歌']],
      w: '甲木用月上的辛作官。点出来伤它的那个字。', b: '官怕伤', s: '丁是甲的伤官，专克辛。丁坐下的卯还冲着酉，干上、根下一起动。', note: '取自 119 篇。' },
    { zhu: ['戊辰', '己未', '甲子', '乙亥'], yong: 'y.g', da: { 's.g': ['ke', 'y.g'] }, j: 'cai', hui: [['121', '正财格'], ['134', '喜忌总歌']],
      w: '甲木用月上的己作财。点出来分财的那个字。', b: '财怕劫', s: '乙和甲同类，阴阳不同，叫劫财。它一样要克土，就来争这份己土。', note: '这一局是补的。' },
    { zhu: ['壬申', '壬子', '甲申', '己巳'], yong: 'y.z', da: { 's.g': ['ke', 'y.z'] }, j: 'yin', hui: [['120', '印绶格'], ['133', '谁来救']],
      w: '甲木生在子月，靠水来生。点出会坏印的那个字。', b: '印怕财', s: '己是甲的财，土克水，印就坏了。旁边若有一个甲木挡着，还有得救。', note: '这一局是补的。' },
    { zhu: ['己未', '戊辰', '戊辰', '辛酉'], yun: '乙丑', yong: 's.g', da: { 'd.g': ['ke', 's.g', 1] }, j: 'shang', hui: [['122', '伤官格'], ['133', '伤官见官']],
      w: '戊土生时上的辛，辛是伤官，眼下没事。走到这步运，哪个字会惹祸？', b: '伤官见官', s: '运上的乙是戊的正官，一露面，辛就去克它。', note: '取自 122 篇。' },
    { zhu: ['己未', '戊辰', '戊辰', '庚申'], yun: '丙寅', yong: 's.g', da: { 'd.g': ['ke', 's.g'], 'd.z': ['chong', 's.z'] }, j: 'dao', hui: [['122', '食神格']],
      w: '时上的庚是戊的食神，好比饭碗。点出来夺饭碗的那个字。', b: '食怕枭', s: '丙是戊的偏印，克住庚金，叫枭神夺食。丙坐下的寅又冲着申，两头都伤。', note: '书中例：蜀王。运是补的。' },
    { zhu: ['丙辰', '癸巳', '壬戌', '壬寅'], yong: 'y.z', an: '戊', da: { 's.z': ['ke', 'y.z'] }, j: 'zhi', hui: [['119', '七煞格'], ['134', '煞要制']],
      w: '巳里藏着戊土，是壬水的煞。这回找救它的：哪个字管得住这个煞？', b: '煞要制', s: '寅里的甲木克戊土。煞有人管，反而能拿来用。', note: '书中例：老仆王（人名照录）。',
      cuo: { 'r.z': '戌里也是戊土，和煞是一伙的。' , 'n.z': '辰里也是戊土，和煞是一伙的。' } },
    { zhu: ['庚辰', '乙酉', '甲寅', '戊辰'], yong: 'n.g', da: { 'y.g': ['he', 'n.g'] }, j: 'he', hui: [['130', '贪合忘煞格']],
      w: '年上的庚是甲的煞。干上没有火来制它，哪个字能把它牵走？', b: '煞可以合走', s: '乙和庚相合，庚顾着合，就忘了来克甲。', note: '这一局是补的。' },
    { zhu: ['壬子', '壬子', '壬子', '丙午'], yong: 'r.z', da: { 's.z': ['chong', 'r.z'] }, j: 'po', hui: [['127', '飞天禄马格'], ['128', '拱贵格']],
      w: '三个子想从对面冲出一位虚的官来。点出坏了这一格的那个字。', b: '虚格怕填实', s: '要的是柱里看不见的午。真的午来了，只剩三子一午相冲，格就破了。', note: '书中例：乞丐格。',
      cuo: { 's.g': '丙是壬的财。它不算大碍，要紧的在它脚下。' } }
  ];
  var WEI = { n: '年', y: '月', r: '日', s: '时', d: '运' }, SHU = '一二三四五六七八';
  function zi(J, p) { var k = 'nyrs'.indexOf(p[0]), c = k < 0 ? J.yun : J.zhu[k]; return c[p[2] === 'g' ? 0 : 1]; }
  function wx(c) { return G.GWX[c] || G.ZWX[c]; }
  function ss(J, p) { var c = zi(J, p); return p === 'r.g' ? '日主' : ba.shishen(J.zhu[2][0], p[2] === 'g' ? c : ba.cang(c)[0]); }
  function wei(J) { var l = []; 'nyrs'.split('').concat(J.yun ? ['d'] : []).forEach(function (k) { l.push(k + '.g', k + '.z'); }); return l; }
  function duan(J, p) {
    if (!p) return { b: '找一个字', c: '', s: '随便点，点到谁，就说它是谁。', j: [] };
    if (J.da[p]) return { b: J.b, c: 'good', s: J.s, hui: 1, j: [J.j] };
    var c = zi(J, p), t = J.an || zi(J, J.yong), n = ss(J, p);
    if (p === J.yong) return { b: c + '就是问的那个字', c: '', s: '要找的是另一个，来动它的。', j: [] };
    if (p === 'r.g') return { b: c + '是日主', c: '', s: '日主是自己。看别的字怎么对它，怎么对' + t + '。', j: [] };
    var r = G.rel(wx(c), wx(t)), m = { 比: '它和' + t + '是同类。', 生: '它来生' + t + '，是帮手。', 受生: t + '去生它，它动不了' + t + '。', 受克: '它受' + t + '克，动不了' + t + '。', 克: '它也克' + t + '，只是不在要紧处。' }[r];
    return { b: c + (p[2] === 'z' ? '里主要是' : '是') + n, c: '', s: (J.cuo && J.cuo[p] || m) + '再找。', j: [] };
  }

  function init(el, api) {
    var at = 0, p = '', svg;
    el.innerHTML = '<div class="t-tabs"></div><p class="gt-wen"></p><div class="gt-stage"><svg viewBox="0 0 360 214" role="group" aria-label="四柱"></svg></div><p class="kj-note"></p><div class="gt-jie" aria-live="polite"></div>';
    function $(q) { return el.querySelector(q); } svg = $('svg');
    function xy(J, q) { var l = J.yun ? 'nyrsd' : 'nyrs', d = J.yun ? 66 : 78, i = l.indexOf(q[0]); return { x: 180 + (i - (l.length - 1) / 2) * d + (q[0] === 'd' ? 6 : 0), y: q[2] === 'g' ? 76 : 148, r: 23 }; }
    function lian(J) {
      var d = J.da[p]; if (!d) return '';
      var a = xy(J, p), b = xy(J, d[1]), t, n = Math.abs(a.x - b.x), up = p[2] === 'g' && d[1][2] === 'g', s = a.x > b.x ? 1 : -1;
      if (d[2]) { t = a; a = b; b = t; s = -s; }
      var bend = n < 90 ? 0 : (up ? 1 : p[2] === 'z' && d[1][2] === 'z' ? -1 : 0) * s * (40 + n * .18);
      if (d[0] === 'he') return '<path class="kj-he" d="M' + (Math.min(a.x, b.x) + 25) + ' ' + a.y + 'H' + (Math.max(a.x, b.x) - 25) + '"/><text class="kj-s" x="' + (a.x + b.x) / 2 + '" y="' + (a.y - 14) + '">合</text>';
      return api.link(a, b, { kind: 'ke', bend: bend });
    }
    function draw() {
      var J = JU[at], D = duan(J, p), zhong = !!J.da[p];
      svg.innerHTML = api.DEFS + (J.yun ? '<path class="kj-ge" d="M' + (xy(J, 'd.g').x - 36) + ' 46V176"/>' : '') + '<g class="kj-x">' + lian(J) + '</g>' + wei(J).map(function (q) {
        var o = xy(J, q), c = zi(J, q), g = q[2] === 'g', k = 'kj' + (q === J.yong ? ' yong' : '') + (q === p ? zhong ? ' zhong' : ' kan' : '') + ' wx-' + wx(c);
        return '<g class="' + k + '" data-p="' + q + '" role="button" tabindex="0" aria-label="' + WEI[q[0]] + (g ? '干' : '支') + c + '"><rect class="hit" x="' + (o.x - 33) + '" y="' + (o.y - 36) + '" width="66" height="72"/>' + (g ? '<circle class="k" cx="' + o.x + '" cy="' + o.y + '" r="23"/>' : '<rect class="k" x="' + (o.x - 23) + '" y="' + (o.y - 23) + '" width="46" height="46" rx="6"/>') +
          '<text x="' + o.x + '" y="' + o.y + '">' + c + '</text></g>' + (q === p || q === J.yong && !J.an || q === 'r.g' ? '<text class="kj-s" x="' + o.x + '" y="' + (o.y + (g ? -34 : 33)) + '">' + ss(J, q) + '</text>' : '') + (g ? '<text class="kj-s an" x="' + o.x + '" y="202">' + WEI[q[0]] + '</text>' : '');
      }).join('');
      $('.t-tabs').innerHTML = api.tabs(JU.map(function (x, i) { return SHU[i]; }), at, 'data-j');
      $('.gt-wen').textContent = J.w; $('.kj-note').textContent = J.note;
      $('.gt-jie').innerHTML = '<b class="' + D.c + '">' + D.b + '</b><p>' + D.s + '</p>' + (D.hui ? '<p class="kj-hui">回看 ' + J.hui.map(function (h) { return '<a href="../' + h[0] + '/">' + h[0] + ' ' + h[1] + '</a>'; }).join('') + (at < 7 ? '<button type="button" data-j="' + (at + 1) + '">下一局</button>' : '') + '</p>' : '');
      api.light(D.j);
    }
    function dian(e) { var g = e.target.closest('.kj'); if (!g) return; p = g.getAttribute('data-p'); draw(); if (e.type === 'keydown') { e.preventDefault(); svg.querySelector('[data-p="' + p + '"]').focus({ preventScroll: true }); } }
    svg.addEventListener('click', dian);
    svg.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') dian(e); });
    el.addEventListener('click', function (e) { var b = e.target.closest('[data-j]'); if (!b) return; at = +b.getAttribute('data-j'); p = ''; draw(); $('.t-tabs [data-j="' + at + '"]').focus({ preventScroll: true }); });
    draw();
    return { go: function (v) { at = v[0]; p = v[1]; draw(); } };
  }

  G.def('135', {
    zhi: '口诀落到盘上，就是找出那一个要紧的字。', ju: ju, init: init,
    test: function (ok) {
      JU.forEach(function (J, i) {
        ok(ba.okPan(J.zhu) === '' && (!J.yun || ba.idx(J.yun) >= 0), J.zhu.join());
        Object.keys(J.da).forEach(function (q) {
          var d = J.da[q], a = zi(J, q), b = J.an || zi(J, d[1]), m = (i + 1) + ' 局 ' + a + b;
          if (d[0] === 'chong') ok(ba.chong(a, zi(J, d[1])), m + ' 当冲');
          else if (d[0] === 'he') ok(ba.he5(a, b), m + ' 当合');
          else ok(d[2] ? G.KE[wx(b)] === wx(a) : G.KE[wx(a)] === wx(b), m + ' 当克');
        });
        wei(J).forEach(function (q) { var D = duan(J, q); ok(D.b && D.s && !/undefined/.test(D.b + D.s), (i + 1) + q); });
        ok(ju[J.j].go[0] === i && J.da[ju[J.j].go[1]], '去处 ' + J.j);
      });
      ['s.g 伤官 0', 's.g 劫财 1', 's.g 偏财 2', 'd.g 正官 3', 'd.g 偏印 4'].forEach(function (x) { x = x.split(' '); ok(ss(JU[x[2]], x[0]) === x[1] || x[2] === '2', x + ss(JU[x[2]], x[0])); });
    }
  });
})();
