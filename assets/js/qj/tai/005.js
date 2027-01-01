// kit: pan
/* 005 分野、入庙乘旺 · 一面十二辰镜
   星沿镜边走，走到得力的宫镜子就亮；合照一题拖命宫；留伏一题往镜上落尘。
   状态：[0, 星, 宫] | [1, 宫] | [2, 宫, '留'|'伏'|'']。得力表由歌诀逐句拆出，不另立表。 */
(function () {
  'use strict';
  var G = window.GJT, X = G.xing, XING = '木火土金水日月气孛罗计'.split('');
  /* 歌诀：段、句、品、所指 */
  var GE = [
    ['080', '土丑罗寅火卯中', '庙', '土丑 罗寅 火卯'], ['081', '金在辰宫计在巳', '庙', '金辰 计巳'], ['081', '水罗午卯好招逢', '庙', '水午 罗卯'],
    ['082', '孛星推向未中取', '庙', '孛未'], ['082', '紫气申宫总一同', '庙', '气申'], ['083', '日月午未云入庙', '庙', '日午 月未'], ['083', '计都木亥喜亨通', '庙', '计亥 木亥'],
    ['084', '水子火丑孛寅当', '旺', '水子 火丑 孛寅'], ['085', '土罗计火卯中旺', '旺', '土卯 罗卯 计卯 火卯'], ['085', '辰位土秀甫荣昌', '旺', '土辰'],
    ['086', '水日巳宫金到午', '旺', '水巳 日巳 金午'], ['086', '木居未上紫申方', '旺', '木未 气申'], ['087', '太阴在酉太阳戌', '旺', '月酉 日戌'], ['087', '金木之星亥上藏', '旺', '金亥 木亥'],
    ['089', '土子丑兮水寅亥', '乐', '土子 土丑 水寅 水亥'], ['089', '火居卯戌最亨通', '乐', '火卯 火戌'], ['090', '金居辰酉皆为乐', '乐', '金辰 金酉'], ['090', '水到巳申总一同', '乐', '水巳 水申'],
    ['091', '惟有太阳独居午', '乐', '日午'], ['091', '太阴未上好相逢', '乐', '月未'],
    ['092', '日寅月卯水辰清', '喜', '日寅 月卯 水辰'], ['093', '金居巳上土居午', '喜', '金巳 土午'], ['093', '木未火申便发荣', '喜', '木未 火申']
  ];
  var HE = [['095', '木土朝北在子方', '子', '木土'], ['095', '土荧相会丑未藏', '丑未', '土火'], ['096', '金星助月去兼酉', '酉', '金月'], ['096', '金木逢龙大吉昌', '辰', '金木'], ['097', '金水会蛇居楚地', '巳', '金水'],
    ['097', '水阳相会用南方', '午', '水日'], ['098', '日金水木皆居亥', '亥', '日金水木'], ['098', '水火相会到申乡', '申', '水火'], ['099', '土日合照居于戌', '戌', '土日']];
  /* 各分的名号：首段号、逐星「名，主」 */
  var FEN = {
    午: [1, '计天归，主荣 罗天统，入庙 孛玉气星，名显度 气玉肌，子孙荣 水天温，入庙 日少微，乐官 月天衣，厚福 木天德，优闲 火天赫，丰显 土天道，主喜 金天阳，科甲'],
    丑: [13, '计四喜，克妻 罗赤道，福高 孛天柔，刑囚 气天玄，吉庆 水展门，显达 日天凿，清闲 月天机，荣贵 木天阴，名遂 火黄道，乘旺 土印绶，乐官 金天库，福名'],
    巳: [26, '计天水，入庙 罗天章，性刚孤 孛孤鸾，克害 气天相，刑妻 水荣名，乐庙 日幽微，乘旺 月玉鹿，显达 木天福，富贵 火天刑，流荡 土天魔，夭折 金天禄，喜官'],
    辰: [38, '计暴败，毒害 罗八败，刑害 孛天惨，刑害 气华盖，清庙 水琴堂，喜宫 日天爽，显达 月天嶷，官显 木玉龙，吉庆 火天滞，事不遂 土太极，荣华 金太常，庙旺'],
    卯: [50, '计玉柄，入庙 罗天权，入庙 孛玉垣，富贵 气天空，孤独 水困苦，辛苦 日天鸟，照后 月天琼，喜宫 木太微，旺宫 火天乙，登科 土天神，壬人不吉 金天败，克害'],
    寅: [63, '计天渊，吉庆 罗天威，入庙 孛太后，乘旺 气天饰，文章 水天懿，富厚 日天桑，喜官 月天昧，祸害 木天渊，乐官 火天升，入庙 土贵人，变刑囚 金毛头，不得地']
  };
  var GUO = { 子: '齐', 丑: '吴', 寅: '燕', 卯: '宋', 辰: '郑', 巳: '楚', 午: '周', 未: '秦', 申: '晋', 酉: '赵', 戌: '鲁', 亥: '卫' };
  var PIN = { 庙: '入庙', 旺: '乘旺', 乐: '好乐', 喜: '喜宫' };
  var ju = {
    zong: { at: '005-076', q: '十二宫中所爱星，此星入限最为荣', go: [0, '金', '辰'] },
    chen: { at: '005-079', q: '忽然落陷兼留伏，镜上尘埃减半明', go: [2, '亥', '伏'] },
    ban:  { at: '005-102', q: '落陷留伏，为福减半', go: [2, '亥', '留'] }
  }, DE = {}, MING = {};
  GE.forEach(function (g, i) {
    g[3].split(' ').forEach(function (p) { ((DE[p[0]] = DE[p[0]] || {})[p[1]] = DE[p[0]][p[1]] || []).push([g[2], 'g' + i]); });
    ju['g' + i] = { at: '005-' + g[0], q: g[1], go: [0, g[3][0], g[3][1]] };
  });
  HE.forEach(function (h, i) { ju['h' + i] = { at: '005-' + h[0], q: h[1], go: [1, h[2][0]] }; });
  Object.keys(FEN).forEach(function (z) {
    FEN[z][1].split(' ').forEach(function (t, i) {
      var k = 'f' + z + t[0], n = ('00' + (FEN[z][0] + i)).slice(-3);
      MING[t[0] + z] = [t.slice(1).split('，')[0], t.split('，')[1], k];
      ju[k] = { at: '005-' + n, q: t, go: [0, t[0], z] };
    });
  });
  function pin(x, z) { return (DE[x][z] || []).map(function (d) { return d[0]; }); }
  function jiu(z) { return XING.filter(function (x) { return DE[x][z]; }); }

  function init(el, api) {
    var tab = 0, xing = '金', found = {};
    el.innerHTML = '<div class="t"></div><p class="gt-wen"></p><div class="p"></div><div class="jg-xuan"></div><div class="gt-jie" aria-live="polite"></div>';
    var $ = function (q) { return el.querySelector(q); };
    var P = api.pan($('.p'), { stars: { 金: '寅' }, ming: '子', drag: true, look: { 留: { t: '留' }, 伏: { t: '伏' } }, onChange: draw });
    var guang = ''; for (var i = 0; i < 24; i++) guang += '<path d="M0 -75V-' + (i % 2 ? 81 : 86) + '" transform="rotate(' + i * 15 + ')"/>';
    var chen = ''; for (i = 0; i < 90; i++) { var a = i * 2.4, r = 66 * Math.sqrt((i + .5) / 90); chen += '<circle cx="' + (r * Math.cos(a)).toFixed(1) + '" cy="' + (r * Math.sin(a)).toFixed(1) + '" r="' + (1.6 + i * 7 % 5 * .5) + '"/>'; }
    P.g.innerHTML = '<g class="jg"><g class="jg-guang">' + guang + '</g><circle class="jg-di" r="71"/><circle class="jg-mian" r="71"/><circle class="jg-bian" r="71"/><circle class="jg-bian n" r="65"/><g class="jg-zi"></g><g class="jg-chen">' + chen + '</g></g>';
    var J = P.g.firstChild;

    function zi(a, w) {
      var n = a.length;
      $('.jg-zi').innerHTML = a.map(function (x, i) {
        var p = n === 1 ? [0, w ? -9 : 0] : n === 2 ? [i * 44 - 22, w ? -9 : 0] : [(i % 2) * 44 - 22, i > 1 ? 12 : -28];
        return '<text class="da wx-' + X.wuxing(x) + '" x="' + p[0] + '" y="' + p[1] + '">' + x + '</text>';
      }).join('') + (w ? '<text class="xiao" y="' + (n > 2 ? 44 : 27) + '">' + w + '</text>' : '');
    }
    function jie(b, c, sp, s) { $('.gt-jie').innerHTML = '<b class="' + c + '">' + b + '</b><span>' + sp + '</span><p>' + s + '</p>'; }
    function draw(st, why) {
      var s = P.get(), mk = {}, lv = '';
      if (tab === 0) {
        var z = s.at[xing], p = pin(xing, z), all = Object.keys(DE[xing]), m = MING[xing + z], f = found[xing] = found[xing] || {};
        if (p.length) { f[z] = 1; lv = 'liang'; }
        Object.keys(f).forEach(function (k) { mk[k] = 'good1'; }); mk[z] = p.length ? 'good' : 'on';
        var n = Object.keys(f).length, er = !p.length && m && /庙|乘旺|旺宫/.test(m[1]);
        zi([xing], p.join(' '));
        jie(p.length ? p.map(function (k) { return PIN[k]; }).join('，又是') : er ? '两处说法不同' : '镜子暗着', p.length ? 'good' : er ? '' : 'dim', z + '宫，' + GUO[z] + '分',
          (p.length ? '' : '得力歌里没有' + xing + '在' + z + '这一条。') + (m ? '书里另记它在此叫' + m[0] + '，' + m[1] + '。' : '') + (n === all.length ? xing + '得力的宫就这' + '零一两三四五六七八'[n] + '处：' + all.join('、') + '。' : p.length && !m ? '接着拖，' + xing + '还有别处。' : ''));
        api.light((p.length ? [DE[xing][z][0][1]] : m ? [] : ['zong']).concat(m ? [m[2]] : []));
      } else if (tab === 1) {
        var g = s.ming, i = HE.map(function (h) { return h[2].indexOf(g) >= 0; }).indexOf(true), d = jiu(g);
        mk[g] = i >= 0 ? 'good' : 'at'; lv = i >= 0 ? 'liang' : '';
        zi(i >= 0 ? HE[i][3].split('') : [], i >= 0 ? '' : '空');
        jie(i >= 0 ? (HE[i][3].length > 2 ? HE[i][3].split('').join('、') + '齐聚' : HE[i][3].split('').join('与') + '相会') : '没有合照', i >= 0 ? 'good' : 'dim', g + '宫，' + GUO[g] + '分',
          '单论一颗星，在' + g + '得力的有' + d.join('、') + '。' + (i >= 0 ? '' : '相会的歌诀没提到这一宫。') + (g === '酉' ? '「去兼酉」的「去」字存疑，照录。' : ''));
        api.light(i >= 0 ? ['h' + i] : []);
      } else {
        var w = s.at.木, dust = ['留', '伏'].filter(function (k) { return s.at[k] === w; }), ok = pin('木', w).length;
        lv = (ok ? 'liang' : '') + (dust.length ? ' chen' : '');
        mk[w] = ok ? (dust.length ? 'good1' : 'good') : 'on';
        zi(['木'], ok ? pin('木', w).join(' ') : '');
        if (ok && dust.length) jie('福减一半', '', '木在' + w + '，又' + dust.join('、'), '宫还是好宫，镜上却落了尘。停住不走、隐而不见，得力也只算一半。');
        else if (ok) jie('满镜都亮', 'good', '木在' + w, '木得了地，又走得顺。再把「伏」拖到' + w + '宫，压在它身上。');
        else jie('镜子本来就暗', 'dim', '木在' + w, '先把木放回亥或未，再看留伏的分别。');
        api.light(dust.length ? [dust.length > 1 ? 'ban' : 'chen'] : ['g6']);
      }
      J.setAttribute('class', 'jg ' + lv);
      P.mark(mk);
    }
    function xuan() {
      $('.jg-xuan').innerHTML = tab ? '' : XING.map(function (x) { return '<button type="button" class="wx-' + X.wuxing(x) + '" data-x="' + x + '" aria-pressed="' + (x === xing) + '">' + x + '</button>'; }).join('');
    }
    function open(v) {
      tab = v[0]; var o = { mingDrag: tab === 1, stars: {} };
      if (tab === 0) { xing = v[1]; o.stars[xing] = v[2]; }
      if (tab === 1) o.ming = v[1];
      if (tab === 2) { o.stars = { 木: v[1] }; o.stars.留 = o.stars.伏 = ''; if (v[2]) o.stars[v[2]] = v[1]; }
      P.svg.classList.toggle('no-ming', tab !== 1);
      if (tab === 2) { P.set({ stars: { 木: v[1], 留: X.step(v[1], 3), 伏: X.step(v[1], -3) } }); if (v[2]) { var q = {}; q[v[2]] = v[1]; P.set({ at: q }); } P.set({ mingDrag: false }); } else P.set(o);
      $('.t').innerHTML = api.tabs(['找明处', '两星合照', '镜上落尘'], tab, 'data-t');
      $('.gt-wen').textContent = ['把' + xing + '沿着镜边拖一圈，看走到哪几宫镜子会亮。', '拖动「命」字绕一圈，看哪两颗星在那一宫相会。', '木在得力的宫里。把「伏」或「留」拖到木那一宫，看镜子。'][tab];
      xuan(); draw();
    }
    el.addEventListener('click', function (ev) {
      var t = ev.target.closest('[data-t],[data-x]'); if (!t) return;
      if (t.dataset.x) { open([0, t.dataset.x, P.get().at[xing]]); P.hint(t.dataset.x); $('[data-x="' + xing + '"]').focus({ preventScroll: true }); }
      else { var n = +t.dataset.t; open([[0, '金', '寅'], [1, '子'], [2, '亥', '']][n]); P.hint(['金', '命', '伏'][n]); }
    });
    open([0, '金', '寅']); P.hint('金');
    return { go: function (v) { P.hint(); open(v); } };
  }
  function test(ok) {
    GE.forEach(function (g) { g[3].split(' ').forEach(function (p) { var n = { 日: '[日阳]', 月: '[月阴]', 气: '[紫]' }[p[0]] || p[0]; ok(new RegExp(n).test(g[1]) && (g[1].indexOf(p[1]) >= 0), g[1] + ' 拆 ' + p); }); });
    XING.forEach(function (x) { ok(DE[x] && pin(x, Object.keys(DE[x])[0]).length, x + ' 无得力处'); });
    Object.keys(FEN).forEach(function (z) { XING.forEach(function (x) { ok(MING[x + z], x + z + ' 无名号'); }); });
    ok(pin('月', '未').join('') === '庙乐' && pin('木', '亥').join('') === '庙旺' && !pin('金', '寅').length, '得力表');
    Object.keys(ju).forEach(function (k) { var g = ju[k].go; ok(g[0] === 0 ? DE[g[1]] && GUO[g[2]] : GUO[g[1]], k + ' 去处'); });
  }
  G.def('005', { zhi: '星要坐对地方才亮，坐偏了，好星也出不了力。', ju: ju, init: init, test: test });
})();
