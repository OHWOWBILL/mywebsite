// kit: zhu
/* 133 格局生死引用／官煞混杂／伤官说 · 山上滚下一块己土，要填了癸水那口塘；坡上有没有一棵甲木 */
(function () {
  'use strict';
  var G = window.GJT, ba = G.ba;
  var ju = {
    yong:  { at: '133-002', q: '甲日以子中癸水为用，大忌己土财乡', go: [0, 'R'] },
    jiu:   { at: '133-002', q: '若柱中又见甲木，则土财受制，癸水不死', go: [0, 'TR'] },
    bijie: { at: '133-001', q: '如柱比肩，庶几有解', go: [0, 'T'] },
    yin:   { at: '133-001', q: '印绶见财，行财运', go: [0, ''] },
    chun:  { at: '133-004', q: '虽多亦不妨，盖纯一则好', go: [1, {}] },
    za:    { at: '133-004', q: '若有金或庚申，则混杂为煞，以伤其身', go: [1, { s: '庚午' }] },
    huo:   { at: '133-004', q: '要行火乡制伏，则发福也', go: [1, { s: '庚午', put: { d: '丙午' } }] },
    duo:   { at: '119-032', q: '多则论煞，一位名真' },
    jian:  { at: '133-009', q: '四柱见伤官不宜见官', go: [2, {}] },
    yinyun: { at: '133-007', q: '伤官见官，印运不妨', go: [2, { put: { d: '癸巳' } }] },
    cai:   { at: '133-009', q: '又有财乡，则皆有分，委多而不能伤官', go: [2, { put: { d: '戊戌' } }] },
    chong: { at: '133-001', q: '官煞重见，混杂冲刃', go: [2, { put: { d: '庚子' } }] }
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
  tai('133', '岁运来破格，局里先有救的字，就倒不了。', [
    hua({
      t: '谁来救', c: 'po', h: 250, all: ['', 'R', 'T', 'TR'],
      w: '塘里的癸水是要用的字，坡顶的己土要来填它。先点石头推下去，再把甲木栽到坡上，重推一次。',
      tu: '<g class="tang">' + P('shui', 'M244 190Q296 180 348 190L338 222Q296 234 254 222Z') + P('bo', 'M256 194q9 -5 18 0t18 0t18 0t18 0t16 0') + '<text class="wx-水" x="296" y="211">癸</text></g>' +
        P('shan', 'M0 92H84L236 188Q240 190 244 190L254 222Q296 236 338 222L348 190H360V250H0Z') + P('an', 'M0 92H84L236 188Q240 190 244 190L254 222Q296 236 338 222L348 190H360') +
        P('keng', 'M163 142L171 156L185 156') +
        '<g class="shu" role="button" tabindex="0" aria-label="甲木"><g class="dou">' + P('gan1', 'M-5 0V-44H5V0Z') + P('guan1', 'M0 -98L24 -66H13L30 -38H-30L-13 -66H-24Z') + '<text class="wx-木" x="0" y="-57">甲</text></g><rect class="hit" x="-34" y="-102" width="68" height="106"/></g>' +
        '<g class="shitou" data-v="R" role="button" tabindex="0" aria-label="己土，推下去"><circle class="hit" r="34"/><g class="gun">' + P('kuai1', 'M-22 -6L-14 -21L6 -24L22 -12L24 8L10 22L-12 21L-24 8Z') + '</g><text class="wx-土">己</text></g>',
      next: function (s, v) {
        if (v === 'R') return s.indexOf('R') >= 0 ? s.replace('R', '') : s + 'R';
        return s.indexOf('T') >= 0 ? '' : 'T';       // 栽树或拔树，石头都回坡顶
      },
      jian: function (svg, get, set) {
        var g = svg.querySelector('.shu'), d;
        function dao(on) { set(on === undefined ? (get().indexOf('T') >= 0 ? '' : 'T') : on ? 'T' : ''); }
        G.drag(g, {
          start: function (p) { d = { x: p.x, y: p.y, go: false, o: get().indexOf('T') >= 0 ? [180, 153] : [52, 240] }; svg.classList.remove('hint'); },
          move: function (p) { if (!d.go && Math.hypot(p.x - d.x, p.y - d.y) < 6) return; d.go = true; g.style.transition = 'none'; g.style.transform = 'translate(' + (d.o[0] + p.x - d.x).toFixed(1) + 'px,' + (d.o[1] + p.y - d.y).toFixed(1) + 'px)'; },
          end: function (p, e) { g.style.transition = ''; g.style.transform = ''; if (e.type === 'pointercancel') return; if (!d.go) dao(); else dao(p.x > 105); }
        });
        g.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); dao(); } });
      },
      paint: function () {},
      duan: function (s) {
        return {
          '': { b: '用的是癸水', c: '', s: '甲日生人，靠子里的癸水来生。己土是甲的财，也正是癸水最怕的。', j: ['yin'] },
          R: { b: '水被填了，格破', c: 'bad', s: '坡上没有遮拦，行到土的运，癸水挡不住。', j: ['yong'] },
          T: { b: '坡上有了甲木', c: '', s: '甲是日主的比肩，木能克土。现在再推一次石头。', j: ['bijie'] },
          TR: { b: '土被木挡住', c: 'good', s: '同一步运，同一块石头，柱里多一个甲，癸水就保住了。', j: ['jiu'] }
        }[s];
      }
    }),
    { t: '官煞混杂', w: '甲木的官是辛，这里有三位。点时柱把一个辛换成庚，再拖火运进来。',
      note: '书中只说年辛、月酉、时辛，其余的字和火运是补的。',
      pan: { zhu: ['辛丑', '丁酉', '甲子', '辛未'], yun: '', slots: { s: ['辛未', '庚午'] }, tray: [{ t: '丙午', lab: '火乡' }] },
      duan: function (S) {
        var h = S.put.d, za = S.c['s.g'] === '庚';
        if (!za) return h ? { b: '官本来清，不必制', c: '', tong: 1, s: '书里没写这一格。丙来合辛，丁又克辛，一局清官反被动了。', j: ['chun'], links: 'd.g=s.g y.g×n.g', marks: { 'd.g': 'at' } }
          : { b: '纯是官，多也不妨', c: 'good', s: '三位都是辛，不算混。119 篇却说多了就当煞看，两说并存。', j: ['chun', 'duo'], links: 'n.g×r.g s.g×r.g', marks: { 'n.g': 'good', 's.g': 'good', 'y.辛': 'good' } };
        return h ? { b: '火来制伏，发福', c: 'good', s: '丙火克住庚金，煞退了，留下的官才清。', j: ['huo'], links: 'd.g×s.g', marks: { 's.g': 'hurt', 'd.g': 'good' } }
          : { b: '官煞混杂', c: 'bad', s: '辛是官，庚是煞，一起来克甲木。局里只多了这一个庚，就变了味。', j: ['za'], links: 'n.g×r.g s.g×r.g', marks: { 's.g': 'bad' } };
      } },
    { t: '伤官见官', w: '时上的丁要去伤年上的辛。拖一步运进来，看谁能拦下。', note: '书里没有例盘，这一局和三步运都是补的。',
      pan: { zhu: ['辛未', '甲午', '甲寅', '丁卯'], yun: '', tray: [{ t: '癸巳', lab: '印' }, { t: '戊戌', lab: '财' }, { t: '庚子', lab: '煞' }] },
      duan: function (S) {
        return {
          '': { b: '伤官见官', c: 'bad', s: '丁火是甲的伤官，辛金是甲的官。两个都露着，丁就去克辛。', j: ['jian'], links: 's.g×n.g', marks: { 'n.g': 'hurt', 's.g': 'bad' } },
          癸巳: { b: '印来管住伤官', c: 'good', s: '癸水克丁火，伤官收了手，官就得救。', j: ['yinyun'], links: 'd.g×s.g -s.g×n.g', marks: { 'd.g': 'good', 's.g': 'hurt' } },
          戊戌: { b: '财在中间接走', c: 'good', s: '丁去生戊，戊再去生辛。伤官有了别的事做，就不去伤官星。', j: ['cai'], links: 's.g>d.g d.g>n.g', marks: { 'd.g': 'good' } },
          庚子: { b: '官煞重见，更乱', c: 'bad', s: '原来的官还没得救，又来一个煞，子还冲动了午。', j: ['chong'], links: 's.g×n.g d.g×r.g y.z!d.z', marks: { 'n.g': 'hurt', 'd.g': 'bad' } }
        }[S.put.d || ''];
      } }
  ], function (ok) {
    ok(ba.cang('子')[0] === '癸' && ba.shishen('甲', '己') === '正财' && ba.shishen('甲', '癸') === '正印' && G.KE['土'] === '水' && G.KE['木'] === '土' && ba.cang('酉')[0] === '辛', '己癸甲不合');
    ok(ba.shishen('甲', '丁') === '伤官' && ba.shishen('甲', '辛') === '正官' && ba.shishen('甲', '庚') === '七煞', '伤官官煞不合');
  });
})();
