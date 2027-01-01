// kit: zhu
/* 127 日贵／日德／建禄／归禄／飞天禄马 · 前三柱一样，时上换一个字，格就从成到破 */
(function () {
  'use strict';
  var G = window.GJT, ba = G.ba;
  var ju = {
    chong: { at: '127-118', q: '庚壬日主重重子，倒冲禄马号飞天', go: [0, {}] },
    ban:   { at: '127-098', q: '若四柱中有丑字，则子不能去冲矣', go: [0, { s: '辛丑' }] },
    shi:   { at: '127-116', q: '不合又见丙午时，则重见，所以为极贫者', go: [0, { s: '丙午' }] },
    jian:  { at: '127-056', q: '建禄生提月，财官喜透天', go: [1, {}] },
    zhi:   { at: '127-054', q: '运行丙戌丁亥制煞乡，为大贵之命也', go: [1, { put: { d: '丁亥' } }] },
    wang:  { at: '127-057', q: '不宜身再旺，官地是良缘', go: [1, { put: { d: '乙卯' } }] },
    sha:   { at: '127-063', q: '不宜重见煞，火土得衣粮', go: [1, { put: { d: '庚申' } }] },
    gui:   { at: '127-080', q: '此格四柱无一点官星，方为富贵', go: [2, {}] },
    guan:  { at: '127-073', q: '日禄归时最忌官星，喜见财星', go: [2, { put: { d: '辛酉' } }] },
    cai:   { at: '127-082', q: '归禄逢财名利全，干头不忌透财源', go: [2, { put: { d: '戊戌' } }] },
    gchong: { at: '127-087', q: '若见比肩分劫禄，刑冲破害更难当', go: [2, { put: { d: '甲申' } }] },
    de:    { at: '127-011', q: '壬戌、庚辰、丙辰、甲寅、戊辰是', go: [3, {}] },
    sheng: { at: '127-023', q: '运逢身旺心慈善，日德居多福自丰', go: [3, { put: { d: '乙亥' } }] },
    po:    { at: '127-012', q: '喜逢居禄身旺之地，忌见刑冲破害之乡', go: [3, { put: { d: '庚申' } }] },
    kui:   { at: '127-027', q: '甲寅还宜虑庚辰', go: [3, { put: { d: '庚辰' } }] },
    niu:   { at: '127-002', q: '此例甲戊庚牛羊之例', go: [4, '甲'] },
    tu:    { at: '127-002', q: '癸卯癸巳乃壬癸兔蛇藏', go: [4, '癸'] },
    zhu:   { at: '127-002', q: '丁酉丁亥乃丙丁猪鸡位', go: [4, '丁'] },
    si:    { at: '127-001', q: '太乙贵人有四日', go: [4, '乙'] }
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
  var LU = function (p) { return { a: p + '.甲', b: 'r.g', kind: 'gong', lab: '禄' }; };
  function wu6(off) { return { a: ['n.z', 'y.z', 'r.z'], kind: 'chong', xu: '午', off: off }; }
  /* 天乙贵人：甲戊庚牛羊，乙己鼠猴，丙丁猪鸡，壬癸兔蛇，六辛马虎（066 篇的歌诀） */
  var GUI = { 甲: '丑未', 戊: '丑未', 庚: '丑未', 乙: '子申', 己: '子申', 丙: '亥酉', 丁: '亥酉', 壬: '卯巳', 癸: '卯巳', 辛: '午寅' };
  function zuo(g) { return GUI[g].split('').filter(function (z) { return ba.idx(g + z) >= 0; }); }
  var CX = 124, CY = 122, R = 94;
  function pos(z) { return G.ring(z, CX, CY, R); }
  function gx(g) { return G.GAN.indexOf(g) % 2 ? 322 : 268; }
  function gy(g) { return 46 + (G.GAN.indexOf(g) >> 1) * 42; }
  var gui = hua({
    t: '日贵', c: 'gui', all: G.GAN.split(''),
    w: '每个日干有两位贵人，亮在圈上。点右边的字，看谁能正好坐上去。',
    tu: '<g class="xian"></g>' + G.ZHI.split('').map(function (z) { var p = pos(z); return '<g class="zuo wx-' + G.ZWX[z] + '" data-z="' + z + '" transform="translate(' + p.x.toFixed(1) + ' ' + p.y.toFixed(1) + ')"><circle r="18"/><text>' + z + '</text></g>'; }).join('') +
      '<text class="ming" x="268" y="14">阳干</text><text class="ming" x="322" y="14">阴干</text>' +
      G.GAN.split('').map(function (g) { return '<g class="gan wx-' + G.GWX[g] + '" data-v="' + g + '" role="button" tabindex="0" aria-label="日干' + g + '"><rect class="hit" x="' + (gx(g) - 26) + '" y="' + (gy(g) - 21) + '" width="52" height="42"/><circle cx="' + gx(g) + '" cy="' + gy(g) + '" r="17"/><text x="' + gx(g) + '" y="' + gy(g) + '">' + g + '</text></g>'; }).join('') +
      '<g class="xin"><circle cx="' + CX + '" cy="' + CY + '" r="25"/><text x="' + CX + '" y="' + CY + '"></text></g>',
    paint: function (svg, s) {
      var ok = zuo(s);
      svg.querySelectorAll('.gan').forEach(function (e) { e.classList.toggle('on', e.getAttribute('data-v') === s); });
      svg.querySelectorAll('.zuo').forEach(function (e) { var z = e.getAttribute('data-z'), h = GUI[s].indexOf(z) >= 0; e.classList.toggle('gui1', h); e.classList.toggle('zuo1', h && ok.indexOf(z) >= 0); });
      svg.querySelector('.xin').setAttribute('class', 'xin wx-' + G.GWX[s]); svg.querySelector('.xin text').textContent = s;
      svg.querySelector('.xian').innerHTML = G.DEFS + GUI[s].split('').map(function (z) { var p = pos(z); return G.link({ x: CX, y: CY, r: 25 }, { x: p.x, y: p.y, r: 18 }, { kind: 'sheng', off: ok.indexOf(z) < 0 }); }).join('');
    },
    duan: function (s) {
      var z = GUI[s].split(''), ok = zuo(s);
      if (ok.length) return { b: z.map(function (x) { return s + x; }).join('、'), c: 'good', s: '阴干配阴支，贵人就在脚下。书里说' + (s === '癸' ? '这两日宜昼生' : '这两日宜夜生') + '，都怕刑冲、空亡。', j: [s === '癸' ? 'tu' : 'zhu', 'si'] };
      var yin = G.GAN.indexOf(s) % 2;
      return { b: s + '坐不上去', c: '', s: s + '是' + (yin ? '阴干' : '阳干') + '，' + z.join('、') + '是' + (yin ? '阳支' : '阴支') + '，六十日里没有' + s + z[0] + '这一天。十干试完，只有丁、癸坐得上。', j: ['甲戊庚'.indexOf(s) >= 0 ? 'niu' : 'si'] };
    }
  });
  tai('127', '格成不成，常常只差一个字。', [
    { t: '飞天禄马', w: '三个子一齐去撞对面的午，撞出官来。点时柱换字，前三柱不动。',
      note: function (S) { return { 辰: '书中例：鲁尚书。', 午: '书中例：乞丐格。', 丑: '时柱辛丑是补的。' }[S.c['s.z']]; },
      pan: { zhu: ['壬子', '壬子', '壬子', '甲辰'], slots: { s: ['甲辰', '丙午', '辛丑'] }, di: true },
      duan: function (S) {
        return {
          辰: { b: '冲出官来', c: 'good', s: '壬的官是己，藏在午里。柱里没有午，三个子把它从对面冲出来，官就来了。', j: ['chong'], links: [wu6()], marks: {} },
          午: { b: '午填实，格破', c: 'bad', s: '真的午摆在时上，被三个子围着冲，官跟着一起坏了。', j: ['shi'], links: 'r.z!s.z', marks: { 's.z': 'hurt' } },
          丑: { b: '子被丑绊住', c: 'bad', s: '丑和子相合，子顾着合它，就不去冲午，官出不来。', j: ['ban'], links: ['r.z=s.z', wu6(true)], marks: { 's.z': 'bad' } }
        }[S.c['s.z']];
      } },
    { t: '建禄', w: '甲的禄是寅，这一局落在月上。拖一步运进来，看它怕不怕煞。', note: '书中例：贺丞相。乙卯、庚申两运是补的。',
      pan: { zhu: ['辛丑', '庚寅', '甲辰', '乙亥'], yun: '', tray: [{ t: '丁亥', lab: '制煞' }, { t: '乙卯', lab: '身更旺' }, { t: '庚申', lab: '煞又来' }] },
      duan: function (S) {
        return {
          '': { b: '禄在月，喜见官', c: 'good', s: '生在自己当令的月份，甲木很硬，正要天干的庚辛来管。', j: ['jian'], links: [LU('y'), 'y.g×r.g'], marks: { 'y.z': 'good' } },
          丁亥: { b: '煞有制，大贵', c: 'good', s: '丁火管住庚金，煞听了话，就能拿来用。', j: ['zhi'], links: [LU('y'), 'd.g×y.g'], marks: { 'd.g': 'good', 'y.g': 'hurt' } },
          乙卯: { b: '身太旺了', c: 'bad', s: '甲木本来就硬，又来一片木，连庚金也管不动它。', j: ['wang'], links: [LU('y')], marks: { d: 'bad' } },
          庚申: { b: '煞重，禄又被冲', c: 'bad', s: '一个庚管得住人，两个庚就伤人，申还把寅里的禄冲动了。', j: ['sha'], links: ['d.g×r.g', 'y.z!d.z'], marks: { 'd.g': 'bad', 'y.z': 'hurt' } }
        }[S.put.d || ''];
      } },
    { t: '归禄', w: '还是甲的禄，换到时上。先放辛酉，和上一题比一比。', note: '书中例：钱参政。三步运是补的。',
      pan: { zhu: ['丙午', '癸巳', '甲子', '丙寅'], yun: '', tray: [{ t: '辛酉', lab: '官' }, { t: '戊戌', lab: '财' }, { t: '甲申', lab: '冲禄' }] },
      duan: function (S) {
        return {
          '': { b: '禄在时，不见官', c: 'good', s: '四柱里没有一点庚辛，时上这口禄才安稳。', j: ['gui'], links: [LU('s')], marks: { 's.z': 'good' } },
          辛酉: { b: '见官就坏', c: 'bad', s: '同一个禄，落在月上喜官，落在时上却最忌官。', j: ['guan'], links: [LU('s'), 'd.g×r.g'], marks: { 'd.g': 'bad' } },
          戊戌: { b: '逢财，名利全', c: 'good', s: '有禄撑腰，甲木担得起这份财。', j: ['cai'], links: [LU('s'), 'r.g×d.g'], marks: { 'd.g': 'good', 's.z': 'good' } },
          甲申: { b: '禄被分，又被冲', c: 'bad', s: '来的甲要分这口禄，申又正冲寅。', j: ['gchong'], links: 's.z!d.z', marks: { 'd.g': 'bad', 's.z': 'hurt' } }
        }[S.put.d || ''];
      } },
    { t: '日德', w: '甲寅是五个日德之一。拖一步运进来，看它喜什么、怕什么。', note: '书中例：黄都督。三步运是补的。',
      pan: { zhu: ['己未', '己巳', '甲寅', '丙寅'], yun: '', tray: [{ t: '乙亥', lab: '身旺' }, { t: '庚申', lab: '冲日' }, { t: '庚辰', lab: '魁罡' }], di: true },
      duan: function (S) {
        return {
          '': { b: '甲寅，日德', c: '', s: '只有五日算日德，甲寅是其中一日，坐在自己的禄上。', j: ['de'], links: '', marks: { r: 'good' } },
          乙亥: { b: '身旺，福厚', c: 'good', s: '亥水生木，寅亥又相合，甲木站得更稳。', j: ['sheng'], links: 'r.z=d.z', marks: { r: 'good' } },
          庚申: { b: '日柱被冲', c: 'bad', s: '庚克甲，申冲寅，这份德上下都受伤。', j: ['po'], links: 'd.g×r.g r.z!d.z', marks: { 'r.z': 'hurt', 'd.g': 'bad' } },
          庚辰: { b: '遇着魁罡', c: 'bad', s: '日德性善，魁罡性刚，两样合不来。书里点名，甲寅要防庚辰。', j: ['kui'], links: 'd.g×r.g', marks: { d: 'bad' } }
        }[S.put.d || ''];
      } },
    gui
  ], function (ok) {
    ok(G.GAN.split('').filter(function (g) { return zuo(g).length; }).join('') === '丁癸', '日贵当只有丁癸');
    ok(ba.shishen('壬', '己') === '正官' && ba.cang('午').indexOf('己') >= 0 && ba.liuhe('子', '丑') && ba.cs('甲', '寅') === '临官', '飞天禄马不合');
    ['壬戌', '庚辰', '丙辰', '甲寅', '戊辰'].forEach(function (x) { ok(ba.idx(x) >= 0, x); });
  });
})();
