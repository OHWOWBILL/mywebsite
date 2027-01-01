/* 100 天元秀气巫咸经 · 一条山路六处落脚。山的高低照十二长生（通用），灯亮不亮照本篇原话；
   低谷里也有亮灯的，地下藏着帮手。s = [题, 干, 支]：0 一个干走六处 1 一支来五个干 */
(function () {
  'use strict';
  var G = window.GJT, GAN = G.GAN, ZHI = G.ZHI;
  var BU = ['长生', '沐浴', '冠带', '临官', '帝旺', '衰', '病', '死', '墓', '绝', '胎', '养'];
  var GAO = [.68, .5, .7, .9, 1, .72, .46, .2, .16, .02, .18, .4];
  var QI = { 甲: '亥', 乙: '午', 丙: '寅', 丁: '酉', 戊: '寅', 己: '酉', 庚: '巳', 辛: '子', 壬: '申', 癸: '卯' };
  var CANG = { 子: '癸', 丑: '己癸辛', 寅: '甲丙戊', 卯: '乙', 辰: '戊乙癸', 巳: '丙庚戊', 午: '丁己', 未: '己丁乙', 申: '庚壬戊', 酉: '辛', 戌: '戊辛丁', 亥: '壬甲' };
  /* 灯 1 亮 0 半明 -1 灭；帮手或对头（支中藏的字）；结论；理；段；原句 */
  var D = {
    甲寅: [1, '甲', '到了自己家', '寅中藏着甲，是甲的禄。', 1, '甲木旺兮生居寅'], 甲申: [-1, '庚', '金旺木衰', '申里的庚金正旺，专来克它。', 1, '申乃金旺木衰之乡'],
    甲戌: [0, '丁', '木虚而心善', '戌是火库，木被泄得虚，书里只说它怀善。', 2, '戌乃火库木虚，故怀善'], 甲辰: [1, '癸', '有水来养', '辰是水局，里面的水生木。', 2, '居辰也，性柔而厚仁'],
    甲子: [1, '癸', '败地逢养', '照步数是沐浴，书里却喜它，冬天生的更好。', 3, '生于子，偏宜冬月'], 甲午: [1, '', '死地没死', '书里说它午生未死，合天赦的格。', 3, '午生未死，天赦之格'],
    乙卯: [1, '乙', '禄上加禄', '卯里藏着乙，正是它自己。', 9, '支藏重禄'], 乙未: [1, '乙', '阴木的本乡', '未里藏着乙，又和亥卯合成木局。', 9, '在未也，阴木正乡'],
    乙亥: [1, '甲', '死地有甲扶', '乙到亥虽是死地，甲却在这里长生，还是木的地方。', 10, '虽衰而不失局'], 乙酉: [-1, '辛', '被金砍伤', '酉里辛金正旺。不能化金，就只有受伤。', 10, '值于酉，无化而体须伤'],
    乙巳: [0, '庚', '看化不化', '巳里藏庚，乙庚相合，能从金化才好。', 11, '育于巳，宜从金化'], 乙丑: [0, '辛', '看化不化', '丑是金局，能化才有福。', 11, '丑乃金局，有化为福'],
    丙寅: [1, '甲', '火刚生起', '丙在寅长生，里面有甲木添柴。', 16, '丙火临寅有秀，不贵亦必长年'], 丙午: [1, '丁', '火到最旺', '午是火的正位，有礼，也终究显达。', 16, '有礼而终显禄'],
    丙申: [-1, '壬', '最怕秋天', '申里藏着壬水，秋天火又弱。', 17, '居于申，切畏秋生'], 丙子: [0, '癸', '看通不通月气', '子里只有水。通了月气又有化，才不俗。', 17, '在于子，有化非俗'],
    丙辰: [-1, '癸', '失了地利', '辰里有水有土，火被泄又被克，冬天更差。', 18, '长生在辰宫，失地利'], 丙戌: [1, '丁', '库里有火', '戌是火库，丁藏在里面帮它。', 18, '戌火于之德也'],
    丁酉: [1, '辛', '生在财上', '丁到酉长生，酉里的辛金是它的财。', 24, '丁火居酉地，干和而最贵'], 丁亥: [1, '壬', '和官星相合', '亥里藏壬，丁壬一合化木，木又生火。', 24, '在亥也，有犯而名升'],
    丁巳: [1, '庚', '自旺又见财', '巳是火的旺地，里面还藏着庚金。', 24, '值巳也，财旺富足'], 丁丑: [-1, '癸', '最怕冬天', '丑里有癸水，冬天生的火更弱。', 24, '临丑也，最畏冬生'],
    丁未: [0, '丁', '旺地，只怕癸', '未里有丁，自己有根。见了癸水才发愁。', 25, '愁逢癸水，生于小吉'], 丁卯: [null, '', '书里没写', '这一篇讲丁火，独独没有提到卯。', 0, ''],
    戊子: [1, '癸', '坐下有财', '子里的癸水是戊的财，通了月气就衣食丰厚。', 31, '戊土临子，通发旺'], 戊午: [1, '丁', '火来生土', '午里有丁火。能化火，又合时令，就是贵命。', 31, '居于午位，有化名迁'],
    戊申: [1, '壬', '病地反有文才', '照步数是病，书里却说秋生的有文才。', 32, '秋降临申，文学辩博'], 戊寅: [0, '甲', '怕春天木旺', '寅里的甲木克土，春天尤其要当心。', 32, '春生寅位，亦恐灾屯'],
    戊辰: [1, '戊', '坐在本位', '辰里藏着戊，是土自己的地方。', 33, '生居辰，自居正位'], 戊戌: [1, '戊', '入墓反而坚实', '戌里藏着戊。土归了土，一世安稳。', 33, '育于戌，一世完坚'],
    己卯: [1, '乙', '病地反聪明', '照步数是病，书里却说他聪明有辩才。', 39, '己土居卯，聪明智辩'], 己巳: [1, '丙', '有火来生', '巳里藏着丙火和戊土，一个生它，一个帮它。', 39, '在巳也，足信多才'],
    己亥: [1, '甲', '弱地逢合', '亥里藏甲，甲己相合化土，反成健旺。', 39, '值于亥，从天健旺'], 己酉: [0, '辛', '有化才除灾', '酉里只有金来泄土，要能化才免灾。', 39, '育于酉，有化除灾'],
    己丑: [1, '己', '坐在本位', '丑里藏着己，是坚实的土。', 39, '临丑也，自居正位'], 己未: [0, '己', '只怕失时', '未也是它的正位，不当令就差了。', 39, '逢未也，只恐时衰'],
    庚寅: [1, '戊', '绝地有土生', '庚到寅是绝地，寅里却藏着戊土来生它。', 45, '庚金居寅，衰中有喜'], 庚申: [1, '庚', '到了自己家', '申里藏着庚，是庚的禄。', 45, '自身引至申上，健禄旺贵命也'],
    庚辰: [0, '癸', '看时辰引不引', '辰里有水。时上接得住，才贵。', 46, '临辰也，须凭时引'], 庚戌: [-1, '丁', '掉进火库', '戌里藏着丁火，又不当令，金就受克。', 46, '金入火局，失月气'],
    庚午: [1, '己', '困住又得救', '午里丁火克它，己土又生它。先难后吉。', 47, '生于午，虽困而终藏言吉'], 庚子: [1, '癸', '死地逢滋助', '庚到子是死地，书里说有滋助就不用愁。', 47, '值于子逢滋助，至迈无忧'],
    辛卯: [1, '乙', '绝地里有财', '辛到卯是绝地，卯里的乙木却是它的财。', 53, '辛金居卯，败中有助'], 辛巳: [0, '庚', '死地，内有金局', '巳里藏着庚金，和得住才算福。', 53, '在巳则无，内逢金局'],
    辛酉: [1, '辛', '到了自己家', '酉里藏着辛，是辛的禄。', 54, '酉中逢禄，自上旺乡'], 辛未: [-1, '丁', '福薄', '未里的丁火克它，书里说它福薄。', 54, '未上逢衰，应获鲜福'],
    辛丑: [1, '己', '有土来助', '丑里藏着己土和辛金，金不会破散。', 55, '丑为本位有助，金无破散'], 辛亥: [-1, '壬', '漏了气', '亥里的壬水泄金，又是沐浴的败地。', 55, '亥中沐浴，失时也'],
    壬寅: [1, '丙', '水火相济', '寅里藏着丙火，水和火正好配上。', 61, '壬水在寅，必能既济'], 壬子: [1, '癸', '水到最旺', '子里全是水，源头不断。', 61, '临子兮，源流滔滔'],
    壬申: [1, '庚', '有金作源头', '申里藏着庚金，生出水来，是壬的学堂。', 62, '值申兮学堂显赫'], 壬辰: [1, '癸', '入库反多福', '辰是水库，水有地方存。', 62, '居辰则福禄多招'],
    壬戌: [1, '丁', '凶里藏着财', '戌里藏着丁火，正是壬的财。', 63, '生于戌，凶中有吉'], 壬午: [1, '丁', '财官都在', '午里丁是财，己是官。', 63, '育于午，巧富家豪'],
    癸卯: [1, '乙', '水刚生起', '癸到卯长生，书里叫它学堂。', 69, '癸水生卯，学堂健旺'], 癸巳: [1, '戊', '弱地逢合', '巳里藏戊，戊癸合化火，火是它的财。', 69, '守于巳，化火为祥'],
    癸未: [-1, '己', '有土来克', '未里藏着己土，专克癸水。', 70, '未上有已故也'], 癸亥: [1, '壬', '水到最旺', '亥里有壬水，人也爱读书。', 70, '在亥则好乐文章'],
    癸酉: [0, '辛', '看通不通月气', '酉里的辛金能生它，还得合时令。', 71, '居酉也，宜通月气'], 癸丑: [1, '癸', '坐下有根', '丑里藏着癸水，书里说他灵巧。', 71, '值丑也，时巧无疑']
  };
  function bu(g, z) { var d = ZHI.indexOf(z) - ZHI.indexOf(QI[g]); return (GAN.indexOf(g) % 2 ? 12 - d : d + 12) % 12; }
  var ju = {};
  Object.keys(D).forEach(function (k) { var d = D[k]; if (d[5]) ju[k] = { at: '100-' + ('00' + d[4]).slice(-3), q: d[5], go: [0, k[0], k[1]] }; });
  function zhis(g) { var o = GAN.indexOf(g) % 2; return ZHI.split('').filter(function (z, i) { return i % 2 === o; }); }
  function gans(z) { var o = ZHI.indexOf(z) % 2; return GAN.split('').filter(function (g, i) { return i % 2 === o; }); }
  function n(v) { return v.toFixed(1); }

  function init(el, api) {
    var s = [0, '庚', '申'], built = '', moved = false, cur = null, raf = 0, na = false, px = 0;
    var calm = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
    el.innerHTML = '<div class="t-tabs"></div><p class="gt-wen"></p><div class="gt-stage"></div><div class="gt-jie" aria-live="polite"></div>';
    var $ = function (q) { return el.querySelector(q); }, $$ = function (q) { return [].slice.call(el.querySelectorAll(q)); };
    function enter(g, f) { g.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); f(); } }); }
    function touch() { moved = true; $('svg').classList.remove('hint'); }
    function pts() { return s[0] ? gans(s[2]).map(function (g) { return g + s[2]; }) : zhis(s[1]).map(function (z) { return s[1] + z; }); }
    function X(i) { return s[0] ? 44 + i * 68 : 35 + i * 58; }
    function idx() { return pts().indexOf(s[1] + s[2]); }
    function yAt(x) {   // 山脊高：相邻两点间余弦过渡
      var m = cur.length, i = 0; if (x <= X(0)) return cur[0]; if (x >= X(m - 1)) return cur[m - 1];
      while (x > X(i + 1)) i++;
      var t = (x - X(i)) / (X(i + 1) - X(i)); return cur[i] + (cur[i + 1] - cur[i]) * (1 - Math.cos(t * Math.PI)) / 2;
    }
    function shan() {
      var d = 'M0 ' + n(cur[0]); for (var x = 4; x <= 360; x += 4) d += 'L' + x + ' ' + n(yAt(x));
      $('.shan').setAttribute('d', d + 'V244H0Z'); $('.ji').setAttribute('d', d);
      $$('.deng').forEach(function (g, i) { g.setAttribute('transform', 'translate(' + (X(i) + 22) + ' ' + n(yAt(X(i) + 22)) + ')'); });
      zou(px);
    }
    function zou(x) { px = x; $('.ren').setAttribute('transform', 'translate(' + n(x - 10) + ' ' + n(yAt(x - 10) + 1) + ')'); }
    function to() {
      var t = pts().map(function (k) { return 190 - 96 * GAO[bu(k[0], k[1])]; });
      cancelAnimationFrame(raf);
      if (!cur || cur.length !== t.length || calm) { cur = t; return shan(); }
      var a = cur.slice(), t0 = performance.now();
      (function f(x) { var k = Math.min(1, Math.max(0, (x - t0) / 420)), e = k * (2 - k); cur = a.map(function (v, i) { return v + (t[i] - v) * e; }); shan(); if (k < 1) raf = requestAnimationFrame(f); })(t0);
    }
    function build() {
      built = String(s[0]);
      var m = s[0] ? 5 : 6, xia = (s[0] ? ZHI : GAN).split(''), dx = s[0] ? 28.6 : 34.4;
      $('.t-tabs').innerHTML = api.tabs(['一个人走六处', '一处来五个人'], s[0], 'data-t');
      var o = '<svg viewBox="0 0 360 296" role="group" aria-label="山路"><path class="shan"/><path class="ji"/><path class="di" d="M0 244H360V284Q360 296 348 296H12Q0 296 0 284Z"/>';
      for (var i = 0; i < m; i++) o += '<g class="deng"><path class="gan" d="M0 0V-36H-9"/><circle class="yun" cx="-9" cy="-24" r="15"/><path class="long" d="M-15 -31H-3L-1 -24L-3 -17H-15L-17 -24Z"/><path class="sui" d="M-9 -36V-31M-9 -17V-12"/></g><g class="zuo" data-i="' + i + '" role="button" tabindex="0" transform="translate(' + X(i) + ' 232)"><rect class="hit" x="-28" y="-150" width="56" height="162"/><text></text></g>';
      o += '<g class="cang"></g><g class="ren"><g class="dou"><circle class="hit" cy="-28" r="32"/><path class="yi" d="M0 -38C-10 -38 -14 -34 -15 -26L-13 0H13L15 -26C14 -34 10 -38 0 -38Z"/><circle class="lian" cy="-47" r="9"/><path class="guan" d="M-9 -50H9V-56H4V-61H-4V-56H-9Z"/><text y="-18"></text></g></g>' +
        xia.map(function (c, i) { return '<g class="xuan' + (s[0] ? '' : ' wx-' + G.GWX[c]) + '" data-c="' + c + '" role="button" tabindex="0" aria-label="换成' + c + '" transform="translate(' + n(180 + (i - (xia.length - 1) / 2) * dx) + ' 269)"><rect class="hit" x="' + n(-dx / 2) + '" y="-24" width="' + n(dx) + '" height="50"/><text>' + c + '</text><path d="M-9 14H9"/></g>'; }).join('') + '</svg>';
      $('.gt-stage').innerHTML = o; cur = null;
      if (!moved) $('svg').classList.add('hint');
      function pick(i) { var k = pts()[i]; s[1] = k[0]; s[2] = k[1]; }
      function near(x) { var b = 0; for (var i = 1; i < m; i++) if (Math.abs(X(i) - x) < Math.abs(X(b) - x)) b = i; return b; }
      api.drag($('.ren'), {
        start: function () { touch(); na = true; $('.ren').classList.add('na'); },
        move: function (q) { var x = Math.max(X(0), Math.min(X(m - 1), q.x)); zou(x); var i = near(x); if (i !== idx()) { pick(i); wen(); } },
        end: function () { na = false; $('.ren').classList.remove('na'); zou(X(idx())); }
      });
      $$('.zuo').forEach(function (g, i) { var f = function () { touch(); pick(i); draw(); }; g.addEventListener('click', f); enter(g, f); });
      $$('.xuan').forEach(function (g) {
        var f = function () { touch(); var c = g.getAttribute('data-c'), i = idx(); if (s[0]) { s[2] = c; s[1] = gans(c)[i]; } else { s[1] = c; s[2] = zhis(c)[i]; } draw(); };
        g.addEventListener('click', f); enter(g, f);
      });
    }
    function wen() {
      var k = s[1] + s[2], d = D[k], i = idx(), b = BU[bu(s[1], s[2])], w = G.GWX[s[1]], cs = CANG[s[2]].split('');
      $('.ren').setAttribute('class', 'ren wx-' + w + (na ? ' na' : '')); $('.ren text').textContent = s[1];
      $$('.zuo').forEach(function (g, j) { var q = pts()[j]; g.classList.toggle('on', j === i); g.querySelector('text').textContent = s[0] ? q[0] : q[1]; g.setAttribute('aria-label', q); });
      $$('.deng').forEach(function (g, j) { var l = D[pts()[j]][0]; g.setAttribute('class', 'deng d' + (l === null ? 'w' : l < 0 ? 'm' : l)); });
      $$('.xuan').forEach(function (g) { var on = g.getAttribute('data-c') === (s[0] ? s[2] : s[1]); g.classList.toggle('on', on); g.setAttribute('aria-pressed', on); });
      var cx = Math.max(6 + cs.length * 13, Math.min(354 - cs.length * 13, X(i)));
      $('.cang').innerHTML = cs.map(function (c, j) { return '<g class="wx-' + G.GWX[c] + (c === d[1] ? ' shi' : '') + '" transform="translate(' + n(cx + (j - (cs.length - 1) / 2) * 25) + ' 207)"><circle r="11.5"/><text>' + c + '</text></g>'; }).join('');
      $('.gt-wen').textContent = s[0] ? '五个日干都坐在' + s[2] + '。拖着人一个个看，再点下面换一支。' : '拖着' + s[1] + '走完六支。山低是气衰，灯亮是书里说好，看低处有没有亮灯。';
      $('.gt-jie').innerHTML = '<b class="' + (d[0] > 0 ? 'good' : d[0] < 0 ? 'bad' : '') + '">' + d[2] + '</b><span class="bu">' + k + '，十二长生在「' + b + '」</span><span class="gt-tong">通用</span><p>' + d[3] + '</p>';
      api.light(ju[k] ? [k] : []);
    }
    function draw() {
      if (built !== String(s[0])) build();
      px = X(idx()); wen(); to();
    }
    el.addEventListener('click', function (ev) { var t = ev.target.closest('[data-t]'); if (t) { var i = +t.dataset.t; s = [i, s[1], s[2]]; draw(); $('[data-t="' + i + '"]').focus({ preventScroll: true }); } });
    draw();
    return { go: function (v) { s = v.slice(); draw(); touch(); } };
  }
  function test(ok, text) {
    var c = 0;
    GAN.split('').forEach(function (g) {
      ok(zhis(g).length === 6, g);
      zhis(g).forEach(function (z) { var d = D[g + z]; c++; ok(d, g + z + ' 缺'); ok(!d[1] || CANG[z].indexOf(d[1]) >= 0, g + z + ' 藏干无 ' + d[1]); ok(d[0] === null || ju[g + z], g + z + ' 无句'); });
    });
    ok(c === 60 && Object.keys(D).length === 60, '六十日');
    /* 本篇自己提到的步数，与十二长生表相合 */
    ok(bu('乙', '亥') === 7 && bu('甲', '子') === 1 && bu('辛', '亥') === 1 && bu('丙', '寅') === 0 && bu('壬', '申') === 0 && bu('癸', '卯') === 0 && bu('庚', '申') === 3 && bu('辛', '酉') === 3 && bu('甲', '寅') === 3, '步数');
    ok(text['100-002'].indexOf('戌乃火库') > 0, '戌');
  }
  G.def('100', { zhi: '坐在衰地也未必差，要看那一支里藏着谁。', ju: ju, init: init, test: test });
})();
