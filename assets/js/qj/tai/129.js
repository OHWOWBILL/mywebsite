// kit: zhu
/* 129 弃命从财／从煞／夹丘／福德／专印合官 · 没有根的船顺水走，锚一着底就翻 */
(function () {
  'use strict';
  var G = window.GJT, ba = G.ba;
  var ju = {
    cai:   { at: '129-061', q: '四柱中全无印绶比肩扶助', go: [0, ''] },
    hui:   { at: '129-069', q: '但有舍命而从之，必为福矣', go: [0, 'shun'] },
    yin:   { at: '129-061', q: '行财旺之运，忌煞印之乡', go: [0, 'gen'] },
    jisha: { at: '129-061', q: '从财忌煞', go: [0, 'jiao'] },
    ruo:   { at: '129-045', q: '六己日身弱皆然', go: [1, ''] },
    bei:   { at: '129-045', q: '火命最要运行北方，又忌见根', go: [1, 'shun'] },
    xicai: { at: '129-046', q: '从煞喜财', go: [1, 'jiao'] },
    jia:   { at: '129-001', q: '虚拱丑中己土为财库', go: [2, {}] },
    shi:   { at: '129-016', q: '夹丘之格少人知，拱夹休填四库支', go: [2, { put: { d: '甲戌' } }] },
    guan:  { at: '129-001', q: '官煞及惹绊，则拱不住矣', go: [2, { put: { d: '己卯' } }] },
    quan:  { at: '129-019', q: '若得巳酉丑三合金局全者，尤贵', go: [3, { put: { y: '己巳' } }] },
    huo:   { at: '129-022', q: '秀气火来侵克破，须教名利一时休', go: [3, { put: { y: '庚午' } }] },
    po:    { at: '129-019', q: '仍忌刑冲破害', go: [3, { put: { y: '丁卯' } }] },
    yuan:  { at: '129-073', q: '四柱中元无官星，方用此格', go: [4, {}] },
    dong:  { at: '129-075', q: '日干癸水时庚申，身旺秋冬主贵人', go: [4, { put: { y: '庚子' } }] },
    yinc:  { at: '129-075', q: '大忌寅来冲秀气', go: [4, { put: { y: '庚寅' } }] },
    wu:    { at: '129-073', q: '若四柱中有戊己字，则坏其格', go: [4, { put: { y: '戊戌' } }] },
    bing:  { at: '129-073', q: '丙字伤庚，则减福', go: [4, { put: { y: '丙申' } }] }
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
  function P(c, d) { return '<path class="' + c + '" d="' + d + '"/>'; }
  var HE = '', i;
  for (i = 0; i < 4; i++) HE += P('liu l' + i, 'M' + (-120 + i * 23) + ' ' + (138 + i * 15) + 'q15 -7 30 0t30 0t30 0t30 0t30 0t30 0t30 0t30 0t30 0t30 0t30 0t30 0t30 0t30 0t30 0t30 0t30 0t30 0');
  /* 一条河一只船。yun：三步运，键即船的样子 shun 顺流、gen 着根、jiao 触礁 */
  function chuan(t, c, w, zhu, yun, duan) {
    return hua({
      t: t, c: 'he ' + c, h: 262, w: w, all: [''].concat(yun.map(function (y) { return y[0]; })),
      tu: '<g class="zhu4">' + zhu.map(function (z, k) { return '<text class="' + (k === 2 ? 'ri' : '') + '" x="' + (96 + k * 56) + '" y="18">' + z + '</text>'; }).join('') + '</g>' +
        P('shuimian', 'M-60 126H420V206H-60Z') + HE + P('di', 'M-60 206H420') +
        '<g class="jiao">' + P('shi', 'M262 206L274 150L288 118L302 136L312 128L326 168L340 206Z') + '</g>' +
        '<g class="chuan"><g class="yao">' + P('mao', 'M-26 6V66M-38 54Q-36 70 -26 70T-14 54M-32 14H-20') + P('wei', 'M0 2V-64') + '<g class="fan">' + P('bu', 'M4 -62Q46 -46 38 -10H4Z') + '<text x="20" y="-31">' + zhu[2][0] + '</text></g>' + P('shen', 'M-50 -4H54Q46 20 30 22H-32Q-46 18 -50 -4Z') + '</g></g>' +
        yun.map(function (y, k) {
          var x = 72 + k * 108;
          return '<g class="zi" data-t="' + y[0] + '" role="button" tabindex="0" aria-label="运走' + y[1] + y[2] + '"><rect class="hit" x="' + (x - 48) + '" y="210" width="96" height="52"/><g class="tuo"><rect class="kuai" x="' + (x - 27) + '" y="213" width="54" height="30" rx="6"/><text class="wx-' + G.ZWX[y[1][0]] + '" x="' + x + '" y="228">' + y[1] + '</text></g><text class="ming" x="' + x + '" y="254">' + y[2] + '</text></g>';
        }).join(''),
      jian: function (svg, get, set) {
        svg.querySelectorAll('.zi').forEach(function (g) {
          var k = g.getAttribute('data-t'), t = g.querySelector('.tuo'), d;
          G.drag(g, {
            start: function (p) { d = { x: p.x, y: p.y, go: false }; svg.classList.remove('hint'); },
            move: function (p) { if (!d.go && Math.hypot(p.x - d.x, p.y - d.y) < 6) return; d.go = true; t.setAttribute('transform', 'translate(' + (p.x - d.x).toFixed(1) + ' ' + (p.y - d.y).toFixed(1) + ')'); },
            end: function (p, e) { t.removeAttribute('transform'); if (e.type === 'pointercancel') return; if (!d.go) set(get() === k ? '' : k); else if (p.y < 206) set(k); }
          });
          g.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); set(get() === k ? '' : k); } });
        });
      },
      paint: function (svg, s) { svg.querySelectorAll('.zi').forEach(function (e) { e.classList.toggle('on', e.getAttribute('data-t') === s); }); },
      duan: duan
    });
  }
  var WANG = ['庚申', '乙酉', '丙申', '己丑'], DING = ['壬子', '壬子', '丁丑', '庚子'];
  var SI = { a: ['s.z'], kind: 'gong', xu: '巳' }, SIX = { a: ['s.z'], kind: 'gong', xu: '巳', off: true };
  tai('129', '自己没有根，就跟着强的走，别半路又生根。', [
    chuan('从财', 'cong1', '丙火没有根，像这只没下锚的船，满河都是财。把一步运拖进河里，看船怎么走。', WANG, [['shun', '申酉', '财乡'], ['gen', '寅卯', '印乡'], ['jiao', '亥子', '煞乡']], function (s) {
      return {
        '': { b: '没有根，随水走', c: '', s: '书中王十万一局，丙火四面是金。月干有一点乙木，却坐在酉上，又被年干庚合走，靠不住，书里仍作无依看。', j: ['cai'], tong: 1 },
        shun: { b: '顺流，发福', c: 'good', s: '财更旺，水更急。船本来就跟着水走，只会走得更快。', j: ['hui'] },
        gen: { b: '锚着了底，船要翻', c: 'bad', s: '寅卯木来生丙火，它又想自己站住，偏偏水正急，两头都落空。', j: ['yin'] },
        jiao: { b: '撞上礁石', c: 'bad', s: '水是丙火的煞。财反过来去养煞，煞再来打自己。', j: ['jisha'] }
      }[s];
    }),
    chuan('从煞', 'cong2', '换成满河是煞。上一题拖进煞乡会触礁，再拖一次，看这回怎样。', DING, [['shun', '亥子', '煞乡'], ['jiao', '申酉', '财乡'], ['gen', '巳午', '见根']], function (s) {
      return {
        '': { b: '没有根，跟着煞走', c: '', s: '书里没有从煞的例盘，这一局是补的。丁火满眼是水，天干地支都没有木火。', j: ['ruo'], tong: 1 },
        shun: { b: '北方顺流', c: 'good', s: '从了谁，谁旺就好。火命从煞，最要走北方水地。', j: ['bei'] },
        jiao: { b: '从煞喜财', c: 'good', s: '金能生水，等于给这条河添水。从财怕煞，从煞却喜财，反不过来。', j: ['xicai'] },
        gen: { b: '锚着了底，船要翻', c: 'bad', s: '南方火地，丁火的根又长回来，和满河的水顶上了。', j: ['bei'] }
      }[s];
    }),
    { t: '夹丘', w: '日支酉、时支亥，中间夹着戌，戌里藏着癸水的财。拖一步运，看财库还夹不夹得住。', note: '书中例：张尚书。两步运是补的。',
      pan: { zhu: ['丙辰', '辛卯', '癸酉', '癸亥'], yun: '', tray: [{ t: '甲戌', lab: '填实' }, { t: '己卯', lab: '煞' }], di: true },
      duan: function (S) {
        var M = { a: 'r.z', b: 's.z', kind: 'gong', xu: '戌' };
        return {
          '': { b: '暗夹一座财库', c: 'good', s: '戌里有丁火，是癸的财。看不见，却有酉亥两边守着，这叫夹丘。', j: ['jia'], links: [M], marks: { 'r.z': 'good', 's.z': 'good' } },
          甲戌: { b: '财库填实', c: 'bad', s: '真的戌来了，空位被占，夹的就不是暗财。书中金丞相年上有戌，编书人也疑他另有取法。', j: ['shi'], links: [{ a: 'r.z', b: 's.z', kind: 'gong', xu: '戌', shi: true }], marks: { 'd.z': 'bad' } },
          己卯: { b: '夹不住了', c: 'bad', s: '己是癸的煞，来打日主；卯又冲酉，守库的一边先松了。', j: ['guan'], links: ['d.g×r.g r.z!d.z', { a: 'r.z', b: 's.z', kind: 'gong', xu: '戌', off: true }], marks: { 'r.z': 'hurt', 'd.g': 'bad' } }
        }[S.put.d || ''];
      } },
    { t: '福德', w: '五个阴干坐在巳、酉、丑上，都叫福德。给空着的月柱放字，看金局凑不凑得齐。', note: '书里没有例盘，这一局是补的。',
      pan: { zhu: ['己丑', '', '己酉', '乙丑'], tray: [{ t: '己巳', to: 'y', lab: '补全' }, { t: '庚午', to: 'y', lab: '见火' }, { t: '丁卯', to: 'y', lab: '冲酉' }], di: true },
      duan: function (S) {
        return {
          '': { b: '还差一个巳', c: '', s: '己土坐酉，已经算福德。书里说三支凑全的更贵。', j: ['quan'], links: 'n.z=r.z', marks: { 'r.z': 'good' } },
          己巳: { b: '金局全，尤贵', c: 'good', s: '巳酉丑凑成金，是土生出来的秀气。', j: ['quan'], links: 'y.z=r.z r.z=s.z', marks: { 'y.z': 'good', 'r.z': 'good', 's.z': 'good' } },
          庚午: { b: '火来克破', c: 'bad', s: '这份秀气全在金上，午火一来就把金烤坏。', j: ['huo'], links: '-n.z=r.z', marks: { 'y.z': 'bad', 'r.z': 'hurt' } },
          丁卯: { b: '酉被冲', c: 'bad', s: '卯冲酉，金局从中间断开，丁火又在上头克金。', j: ['po'], links: 'y.z!r.z', marks: { 'y.z': 'bad', 'r.z': 'hurt' } }
        }[S.put.y || ''];
      } },
    { t: '专印合官', w: '癸的官是戊，柱里没有，靠时上庚申去合巳里的戊。给空着的月柱放一柱。', note: '书里没有例盘，这一局是补的。',
      pan: { zhu: ['辛酉', '', '癸酉', '庚申'], tray: [{ t: '庚子', lab: '冬生' }, { t: '庚寅', lab: '冲申' }, { t: '戊戌', lab: '官露' }, { t: '丙申', lab: '伤庚' }], di: true },
      duan: function (S) {
        return {
          '': { b: '合来一位官', c: 'good', s: '申和巳相合，把巳里的戊土带了出来。庚又是癸的印，所以叫专印合官。', j: ['yuan'], links: [SI], marks: { 's.z': 'good' } },
          庚子: { b: '冬生，身旺', c: 'good', s: '癸水在冬天正旺，担得起合来的官。', j: ['dong'], links: [SI], marks: { 'y.z': 'good', 's.z': 'good' } },
          庚寅: { b: '寅冲申，合不成', c: 'bad', s: '全靠申去合巳，申被冲动，就合不住了。', j: ['yinc'], links: ['y.z!s.z', SIX], marks: { 's.z': 'hurt' } },
          戊戌: { b: '官已露，格坏', c: 'bad', s: '戊土摆在明处，就不必再去合，改照六格看。', j: ['wu'], links: [SIX], marks: { 'y.g': 'bad' } },
          丙申: { b: '丙伤庚，减福', c: 'bad', s: '合还在，可是庚金受了伤，力气打了折扣。', j: ['bing'], links: ['y.g×s.g', SI], marks: { 's.g': 'hurt', 'y.g': 'bad' } }
        }[S.put.y || ''];
      } }
  ], function (ok) {
    [WANG, DING].forEach(function (p) {
      ok(ba.okPan(p) === '', p.join()); ok(!ba.gen(p[2][0], p.map(function (z) { return z[1]; }), true).you, p[2] + ' 当无根');
      p.forEach(function (z, i) { if (i !== 2) ok(z === '乙酉' || ['比', '受生'].indexOf(G.rel(G.GWX[p[2][0]], G.GWX[z[0]])) < 0, p[2] + ' 干上当无印比'); });
    });
    ok(ba.cang('戌').indexOf('丁') >= 0 && ba.shishen('癸', '己') === '七煞' && ba.sanhe(['巳', '酉', '丑']) === '金' && ba.liuhe('巳', '申') && ba.shishen('癸', '戊') === '正官', '夹丘福德专印');
  });
})();
