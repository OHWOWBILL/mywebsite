/* =========================================================
   观象演理台 · 三个阶段共用的一份（YL_UI），接着是「断年」（QZ_BLIND_UI）
   ---------------------------------------------------------
   共用的一份只管画和说：圆盘的环、星、生克的箭头，五行的象，右栏三段。
   星位、恩难、通关、月度都由 qizheng-logic.js、natal-engine.js 算好拿来，这里一个数都不算。
   ========================================================= */
(function (root) {
  'use strict';

  var need = typeof require === 'function' ? require : function () { return null; };
  var QZ = root.QZ || need('../qizheng/qizheng.js');
  var LOGIC = root.QZ_LOGIC || need('./qizheng-logic.js');

  var C = 210, RAD = Math.PI / 180;
  function mod(a, n) { return ((a % n) + n) % n; }
  function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }
  function f1(x) { return x.toFixed(1); }
  function pad2(n) { return String(n).padStart(2, '0'); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  /* ================ 一、圆盘 ================
     与七政正盘同向：午在上、卯在左，黄经增则逆时针 */
  function pt(lon, r) { var a = (lon - 45) * RAD; return [C + r * Math.cos(a), C - r * Math.sin(a)]; }
  function lonAt(x, y) { return mod(Math.atan2(C - y, x - C) / RAD + 45, 360); }
  function arc(a0, a1, r1, r2) {
    var p0 = pt(a0, r1), p1 = pt(a1, r1), p2 = pt(a1, r2), p3 = pt(a0, r2), big = mod(a1 - a0, 360) > 180 ? 1 : 0;
    return `M${f1(p0[0])} ${f1(p0[1])}A${r1} ${r1} 0 ${big} 0 ${f1(p1[0])} ${f1(p1[1])}L${f1(p2[0])} ${f1(p2[1])}A${r2} ${r2} 0 ${big} 1 ${f1(p3[0])} ${f1(p3[1])}Z`;
  }
  var QUAD = { '青龙': 0, '玄武': 1, '白虎': 2, '朱雀': 3 };
  var WXC = { '木': 'wm', '火': 'wh', '土': 'wt', '金': 'wj', '水': 'ws' };

  /* 二十八宿环 + 十二宫环。o：utc；r=[外,宿内,宫内]；on 亮的宿；key 金色的宫；two 紫色的宫；house 各宫名 */
  function rings(o) {
    var R1 = o.r[0], R2 = o.r[1], R3 = o.r[2], st = QZ.xiuStarts(o.utc), s = '', i, k, p;
    for (i = 0; i < 28; i++) {
      var w = mod(st[(i + 1) % 28] - st[i], 360), on = o.on && o.on[i] ? ' on' : '', X = QZ.XIU[i];
      s += `<path class="xs x${QUAD[X.xiang] || 0}${on}" data-xiu="${i}" d="${arc(st[i], st[i] + w, R1, R2)}"><title>${X.full}</title></path>`;
      p = pt(st[i] + w / 2, w < 3 ? R1 + 9 : (R1 + R2) / 2);
      s += `<text class="xn${on}" x="${f1(p[0])}" y="${f1(p[1])}">${X.n}</text>`;
    }
    for (k = 0; k < 12; k++) {
      var z = mod(10 - k, 12), c = o.key === z ? ' key' : o.two && o.two[z] ? ' two' : '';
      s += `<path class="gs${c}" data-zhi="${z}" d="${arc(k * 30, k * 30 + 30, R2, R3)}"/>`;
      if (o.house) {
        p = pt(k * 30 + 15, R2 - (R2 - R3) * .32); s += `<text class="gz${c}" x="${f1(p[0])}" y="${f1(p[1] - 2)}">${QZ.ZHI[z]}</text>`;
        s += `<text class="gh${c}" x="${f1(p[0])}" y="${f1(p[1] + 14)}">${esc(o.house[z])}</text>`;
      } else {
        p = pt(k * 30 + 15, (R2 + R3) / 2); s += `<text class="gz${c}" x="${f1(p[0])}" y="${f1(p[1])}">${QZ.ZHI[z]}</text>`;
      }
    }
    return s;
  }

  /* 一颗星。o：id 或 s/wx，x y，r 圈的大小（0 不画圈），cls，tag 星下小字，attr */
  function star(o) {
    var S = o.id ? QZ.STAR[o.id] : o;
    return `<g class="st ${o.cls || ''}" transform="translate(${f1(o.x)},${f1(o.y)})" ${o.attr || ''}>` +
      (o.hit ? `<circle class="hit" r="${o.hit}"/>` : '') +
      (o.halo ? `<circle class="halo" r="${f1(o.halo)}"/>` : '') +
      (o.r ? `<circle class="body" r="${o.r}"/>` : '') +
      `<text class="g ${WXC[S.wx] || ''}">${S.s}</text>` +
      (o.tag ? `<text class="t" y="${(o.r || 12) + 12}">${esc(o.tag)}</text>` : '') + '</g>';
  }

  /* 从 p 到 q 一支箭：sheng 绿、ke 朱、dong 灰。bend 弯多少，r0 r1 两头让开星 */
  function link(p, q, kind, text, o) {
    o = o || {};
    var r0 = o.r0 == null ? 23 : o.r0, r1 = o.r1 == null ? 25 : o.r1, dx = q[0] - p[0], dy = q[1] - p[1], L = Math.hypot(dx, dy);
    if (L < r0 + r1 + 10) return '';
    var b = o.bend || 0, m = [(p[0] + q[0]) / 2 - dy / L * b, (p[1] + q[1]) / 2 + dx / L * b];
    function to(a, r) { var l = Math.hypot(m[0] - a[0], m[1] - a[1]) || 1; return [a[0] + (m[0] - a[0]) * r / l, a[1] + (m[1] - a[1]) * r / l]; }
    var s = to(p, r0), e = to(q, r1), l = Math.hypot(e[0] - m[0], e[1] - m[1]) || 1, u = [(e[0] - m[0]) / l, (e[1] - m[1]) / l];
    var h = [e[0] - u[0] * 9, e[1] - u[1] * 9], t = [.25 * s[0] + .5 * m[0] + .25 * h[0], .25 * s[1] + .5 * m[1] + .25 * h[1]];
    return `<path class="lk ${kind}" d="M${f1(s[0])} ${f1(s[1])}Q${f1(m[0])} ${f1(m[1])} ${f1(h[0])} ${f1(h[1])}"/>` +
      `<path class="ah ${kind}" d="M${f1(e[0])} ${f1(e[1])}L${f1(h[0] - u[1] * 4.5)} ${f1(h[1] + u[0] * 4.5)}L${f1(h[0] + u[1] * 4.5)} ${f1(h[1] - u[0] * 4.5)}Z"/>` +
      (text ? `<text class="lt ${kind}" x="${f1(t[0])}" y="${f1(t[1])}">${text}</text>` : '');
  }

  /* 挨得太近的星沿圈让开 */
  function spread(items, gap) {
    var a = items.map(function (it) { return Object.assign({}, it, { pos: it.lon }); }).sort(function (x, y) { return x.pos - y.pos; });
    for (var n = 0; n < 10; n++) for (var k = 0; k < a.length && a.length > 1; k++) {
      var p = a[k], q = a[(k + 1) % a.length], g = mod(q.pos - p.pos, 360);
      if (g < gap) { p.pos = mod(p.pos - (gap - g) / 2, 360); q.pos = mod(q.pos + (gap - g) / 2, 360); }
    }
    return a;
  }

  function svgAt(svg, ev) {
    var r = svg.getBoundingClientRect(), v = svg.viewBox.baseVal;
    return [v.x + (ev.clientX - r.left) / r.width * v.width, v.y + (ev.clientY - r.top) / r.height * v.height];
  }
  /* 拖：鼠标、手指同一套。手指按在星上时不让页面跟着滚 */
  function draggable(el, svg, h) {
    var on = false;
    function end() { if (!on) return; on = false; if (h.end) h.end(); }
    el.classList.add('drag');
    el.addEventListener('touchstart', function (e) { e.preventDefault(); }, { passive: false });
    el.addEventListener('pointerdown', function (e) {
      if (e.button) return;
      on = true; try { el.setPointerCapture(e.pointerId); } catch (x) {}
      e.preventDefault(); e.stopPropagation();
      if (h.start) h.start(svgAt(svg, e), e);
    });
    el.addEventListener('pointermove', function (e) { if (on) h.move(svgAt(svg, e), e); });
    el.addEventListener('pointerup', end); el.addEventListener('pointercancel', end);
  }
  /* 点盘：认离手指最近的那颗（28 个单位以内，手机上也有 40px） */
  function nearest(pts, p, max) {
    var hit = null, d = max || 28;
    pts.forEach(function (o) { var k = Math.hypot(o.x - p[0], o.y - p[1]); if (k < d) { d = k; hit = o; } });
    return hit;
  }

  /* ================ 二、五行的话 ================
     先是物，再是事。生、克、同、泄（主去生它）、耗（主去克它）各五样，通关五样 */
  var GEN = { '木': '火', '火': '土', '土': '金', '金': '水', '水': '木' };
  var KE = { '木': '土', '土': '水', '水': '火', '火': '金', '金': '木' };
  var X_SHENG = {
    '木火': '添一把柴，火就旺', '火土': '烧过的灰落下来，成了土', '土金': '矿埋在土里，一点点养成',
    '金水': '石缝里渗出一线水，细，但不断', '水木': '水渗到根底，枝叶自己往上长'
  };
  var X_KE = {
    '木土': '树根往土里钻，把地撑裂', '土水': '筑一道堤，水走不动，越积越浑', '水火': '水绕过来，往缝里渗，火从底下灭起',
    '火金': '炉火舔着金，先软后化，冒一股毒烟', '金木': '斧子落在树上，断口齐整'
  };
  var X_TONG = {
    '木': '两棵树争一块天，枝叶缠在一起', '火': '两堆火并到一处，火头更高', '土': '土上加土，厚了，也沉了',
    '金': '两把刀碰在一起，响，也卷刃', '水': '两股水汇到一处，涨得快'
  };
  var X_XIE = {
    '木火': '自家的柴添进去，火旺了，柴也短了', '火土': '烧得旺，落下的灰也厚，火自己先矮了', '土金': '土里长出矿来，土就松了',
    '金水': '刃上凝了露，摸着就凉', '水木': '水都叫树吸走了，塘面低下去'
  };
  var X_HAO = {
    '木土': '树根扎进土里，抓得牢，也扎得费力', '土水': '堤拦着水，水要漫，堤要补', '水火': '水火一处，拿水看着火',
    '火金': '炉子里有金，烧着它，火也耗着', '金木': '斧子有木可砍，出活，也磨刃'
  };
  var X_GUAN = {
    '木火土': '柴先烧成灰，灰落回地里，土没裂，反厚了', '火土金': '炉火先烧成了灰土，土里又养出金来',
    '土金水': '土里养出矿，矿缝里渗出水来，水没堵死', '金水木': '斧刃上先凝了露，露水渗到根底，树又抽了枝',
    '水木火': '水先叫树吸了去，树成了柴，火没灭'
  };
  /* 各宫的事：扶、克、只是动 */
  var HOUSE = {
    '命宫': ['自己站得住', '自己先扛着', '自己要挪一步'],
    '财帛': ['钱有处来', '钱往外走', '钱要动一动'],
    '兄弟': ['同辈搭手', '同辈来分', '同辈的事找上门'],
    '田宅': ['家里添一层', '家里不安生', '家里要变一变'],
    '男女': ['儿女、手上的作品有进展', '为儿女、作品操心', '儿女、作品的事提上来'],
    '奴仆': ['底下人得力', '底下人拖累，杂事缠手', '手头杂事多起来'],
    '夫妻': ['对面那个人肯帮', '跟对面那个人较劲', '两个人的事摆上桌面'],
    '疾厄': ['身子缓过来', '身子先叫停', '身子的事提上来'],
    '迁移': ['出门有人接', '路上绊脚', '要出门'],
    '官禄': ['职事有人托', '职事上被人压着', '职事上有变动'],
    '福德': ['心里宽', '心里不静', '心思活了'],
    '相貌': ['脸上有光彩', '脸面上挂不住', '样子要改一改']
  };
  /* 怎么来、怎么去，看来的那颗是什么 */
  var HOW = {
    en: { '木': '一添就旺', '火': '忙过一场才落下来', '土': '慢，是实的', '金': '细，但不断', '水': '不声不响，自己往上长' },
    nan: { '火': '来得急，退得也快', '水': '不声不响，慢慢渗', '木': '一点点占进来，压下去又弹回来', '金': '一刀两断，干脆', '土': '压着不动，日子一长就埋下去了' },
    dong: { '木': '往外伸', '火': '说来就来', '土': '来得慢，去得也慢', '金': '定下来就不改', '水': '来来回回' }
  };
  /* 来的星与宫主：en 生它、nan 克它、bi 同类、xie 它去生、cai 它去克 */
  function role(lordWx, wx) {
    if (GEN[wx] === lordWx) return 'en';
    if (KE[wx] === lordWx) return 'nan';
    if (wx === lordWx) return 'bi';
    return GEN[lordWx] === wx ? 'xie' : 'cai';
  }
  function wu(lordWx, wx) {
    var r = role(lordWx, wx);
    return r === 'en' ? X_SHENG[wx + lordWx] : r === 'nan' ? X_KE[wx + lordWx] : r === 'bi' ? X_TONG[wx] : r === 'xie' ? X_XIE[lordWx + wx] : X_HAO[lordWx + wx];
  }
  /* 「木生火」「火克金」「同是土」 */
  function say(lordWx, wx) {
    var r = role(lordWx, wx);
    return r === 'en' ? wx + '生' + lordWx : r === 'nan' ? wx + '克' + lordWx : r === 'bi' ? '同是' + wx : r === 'xie' ? lordWx + '生' + wx : lordWx + '克' + wx;
  }
  /* 象：物一句，事一句 */
  function xiang(lordWx, wx, house) {
    var r = role(lordWx, wx), h = HOUSE[house] || HOUSE['命宫'], k = r === 'en' ? 'en' : r === 'nan' ? 'nan' : 'dong';
    return wu(lordWx, wx) + '。应在' + house + '：' + h[k === 'en' ? 0 : k === 'nan' ? 1 : 2] + '，' + HOW[k][wx] + '。';
  }

  /* ================ 三、右栏 ================ */
  function sec(name, html, cls) { return `<section class="yl-sec${cls ? ' ' + cls : ''}"><h3>${name}</h3><div>${html}</div></section>`; }
  function head(title, rows) {
    return `<div class="yl-head"><h2>${title}</h2>${rows && rows.length ? '<p>' + rows.map(function (r) { return `<span${r[2] ? ` title="${esc(r[2])}"` : ''}>${r[0]}${r[1] ? `<b>${r[1]}</b>` : ''}</span>`; }).join('') + '</p>' : ''}</div>`;
  }
  /* 原文：照录，出处点开到古籍页那一段 */
  var SRC = {
    gongzhu: { t: '五星起例、先看三星', href: '/guji/xing-ping-hui-hai/019/#019-002', text: '子丑宫属土，寅亥木位真。卯戌原为火，辰酉本属金。巳申寻居水，午位太阳星，巨蟹无所配，未上对太阴。' },
    liunian: { t: '流年论', href: '/guji/xing-ping-hui-hai/053/#053-002', text: '凡流年祸福，必从当生祸福为究，止以命宫为定，方判吉凶。且如一般行限，一般流年星辰到而祸福并不同者，何也？必须先看身命限度，当生有无吉凶星守照，方可言之。' },
    keying: { t: '流星克应论', href: '/guji/xing-ping-hui-hai/054/#054-001', text: '恩煞流星，流照命限，为祸为福，克应之期。有以日时守照而应者，如某日恩星来守限，某日煞来照命之类。有以年月日时而应类者，如木星应亥卯未寅年月日时，火星应寅午戌巳年月日时之类。' }
  };
  function quote(q) { return `<p class="q">${esc(q.text)}</p><p class="s"><a href="${q.href}">《星平会海 · ${esc(q.t)}》</a></p>`; }
  function fromData(q) { return { t: q.title, href: `/guji/xing-ping-hui-hai/${q.pian}/#${q.anchor}`, text: q.text }; }

  /* 本机记着的几本 */
  function load(key) { try { return JSON.parse(localStorage.getItem(key) || '{}') || {}; } catch (e) { return {}; } }
  function save(key, all) { try { localStorage.setItem(key, JSON.stringify(all)); } catch (e) {} }

  root.YL_UI = {
    C: C, mod: mod, clamp: clamp, f1: f1, pad2: pad2, esc: esc,
    pt: pt, lonAt: lonAt, arc: arc, rings: rings, star: star, link: link, spread: spread, svgAt: svgAt, draggable: draggable, nearest: nearest, WXC: WXC,
    GEN: GEN, KE: KE, X: { sheng: X_SHENG, ke: X_KE, tong: X_TONG, xie: X_XIE, hao: X_HAO, guan: X_GUAN }, HOUSE: HOUSE, HOW: HOW,
    role: role, wu: wu, say: say, xiang: xiang,
    sec: sec, head: head, quote: quote, fromData: fromData, SRC: SRC, load: load, save: save
  };
})(this);

/* =========================================================
   观象演理台 · Phase 2 模块 B「以盘盲推」（真实生辰的苏格拉底探案）
   ---------------------------------------------------------
   Stage 1 重构：
     1. 解除「仅限 3 年」硬锁定：支持完整十年时间轴（2016–2025）与生后任意年份
        下拉自由切换，强信号年仅作金点角标与快捷推荐，普通年份可作盲测对照组；
     2. 星盘主视觉重塑：左侧扩大星盘占比与留白，右侧收缩为精简结论面板；
        将逐星理法拆解与权重公式收纳至面板底部默认折叠抽屉；
     3. 盘文双向联动：悬停/点击星盘星曜或宫位，同步高亮相位受力弧线、右侧条目
        与盘下轻读条。
   ========================================================= */
(function (root) {
  'use strict';

  var QZ = root.QZ;
  var NATAL = root.QZ_NATAL;
  var RAD = Math.PI / 180;
  var CX = 210, CY = 210;
  var WX_VAR = { '木': 'var(--wx-mu)', '火': 'var(--wx-huo)', '土': 'var(--wx-tu)', '金': 'var(--wx-jin)', '水': 'var(--wx-shui)' };
  var LS_NOTES = 'yanli.blind.notes.v1';
  var LS_PREREG = 'yanli.blind.prereg.v1';

  function mod(a, n) { return ((a % n) + n) % n; }
  function f1(x) { return x.toFixed(1); }
  function pad2(n) { return String(n).padStart(2, '0'); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function wheelAng(lon) { return (270 + lon - 315) * RAD; }
  function wheelPt(lon, r) { var a = wheelAng(lon); return [CX + r * Math.cos(a), CY - r * Math.sin(a)]; }
  function arcPath(a0, a1, r1, r2) {
    var p0 = wheelPt(a0, r1), p1 = wheelPt(a1, r1), p2 = wheelPt(a1, r2), p3 = wheelPt(a0, r2);
    var big = mod(a1 - a0, 360) > 180 ? 1 : 0;
    return `M${f1(p0[0])} ${f1(p0[1])} A${r1} ${r1} 0 ${big} 0 ${f1(p1[0])} ${f1(p1[1])} L${f1(p2[0])} ${f1(p2[1])} A${r2} ${r2} 0 ${big} 1 ${f1(p3[0])} ${f1(p3[1])}Z`;
  }
  function nowStamp() {
    var d = new Date();
    return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())} ${pad2(d.getHours())}:${pad2(d.getMinutes())}`;
  }
  function loadNotes() { try { return JSON.parse(localStorage.getItem(LS_NOTES) || '{}'); } catch (e) { return {}; } }
  function saveNote(key, val) {
    try {
      var all = loadNotes();
      all[key] = val;
      localStorage.setItem(LS_NOTES, JSON.stringify(all));
    } catch (e) {}
  }
  function loadPreregs() { try { return JSON.parse(localStorage.getItem(LS_PREREG) || '{}'); } catch (e) { return {}; } }
  function savePrereg(key, rec) {
    try {
      var all = loadPreregs();
      if (rec == null) delete all[key];
      else all[key] = rec;
      localStorage.setItem(LS_PREREG, JSON.stringify(all));
    } catch (e) {}
  }

  var VERDICT_META = {
    pending: { label: '待到期观察', cls: '' },
    hit:     { label: '✓ 方向吻合', cls: 'hit' },
    partial: { label: '△ 部分吻合', cls: '' },
    miss:    { label: '✕ 未应验',   cls: 'miss' }
  };

  function spreadPositions(items, minGap) {
    var arr = items.map(function (it) { return Object.assign({}, it, { pos: it.lon }); })
      .sort(function (a, b) { return a.pos - b.pos; });
    for (var pass = 0; pass < 8; pass++) {
      for (var k = 0; k < arr.length; k++) {
        var a = arr[k], b = arr[(k + 1) % arr.length];
        var gap = mod(b.pos - a.pos, 360);
        if (gap < minGap) {
          a.pos = mod(a.pos - (minGap - gap) / 2, 360);
          b.pos = mod(b.pos + (minGap - gap) / 2, 360);
        }
      }
    }
    return arr;
  }

  function createBlindUI(host) {
    var s = {
      eraMode: 'past',      // 'past' (回顾过去10年) | 'future' (前瞻今明与未来)
      selectedYear: null,   // 任意年份（过去/今年/未来均开放）
      step: 1,              // 1: 定行年宫主, 2: 辨恩难受力, 3: 推演结论与月度/预记核验
      foundActors: [],
      activeMonth: null,
      draftPrereg: '',
      feedback: '',
      feedbackTone: '',
      lastChartKey: ''
    };

    function resetProgress() {
      s.step = 1;
      s.foundActors = [];
      s.activeMonth = null;
      s.draftPrereg = '';
      s.feedback = '';
      s.feedbackTone = '';
    }

    function chartPrefix(chart) {
      var i = chart.input;
      return `${i.y}-${i.mo}-${i.d}-${i.h}:${i.mi}`;
    }
    function noteKey(chart, year) {
      return `${chartPrefix(chart)}|${year}`;
    }
    function preregKey(chart, year, month) {
      return `${chartPrefix(chart)}|${year}|${month || 0}`;
    }
    function listChartPreregs(chart) {
      var pref = chartPrefix(chart) + '|';
      var all = loadPreregs();
      return Object.keys(all).filter(function (k) { return k.indexOf(pref) === 0; })
        .map(function (k) { return Object.assign({ key: k }, all[k]); })
        .sort(function (a, b) { return (a.year - b.year) || (a.month - b.month); });
    }

    function render() {
      var chart = host.getChart();
      var scan = host.getScan();
      var futureScan = host.getFutureScan ? host.getFutureScan() : null;
      var curYear = host.getCurrentYear ? host.getCurrentYear() : 2026;
      var cKey = chart ? `${chart.utc}|${chart.input.lat}|${chart.input.lon}|${chart.luoji}` : '';
      if (cKey !== s.lastChartKey) {
        s.lastChartKey = cKey;
        s.eraMode = 'past';
        s.selectedYear = (scan && scan.targets && scan.targets.length) ? scan.targets[0].year : (curYear - 1);
        resetProgress();
      }

      if (!chart || !scan) return;
      var minYear = Math.min(curYear - 1, chart.input.y + 1);
      var maxYear = curYear + 10;
      if (!s.selectedYear || s.selectedYear < minYear || s.selectedYear > maxYear) {
        s.selectedYear = (scan.targets && scan.targets.length) ? scan.targets[0].year : (curYear - 1);
      }

      var T = NATAL.getBlindYearData(chart, s.selectedYear, scan, futureScan, curYear);
      var fp = T.focusPalace || T.xiaoxian;
      var dx = T.daxian;
      var moData = T.monthly;
      if (s.step === 3 && !s.activeMonth && moData && moData.peaks.length) {
        s.activeMonth = moData.peaks[0].month;
      }

      var step2Pool = T.keyActors.concat(T.distractors);
      var step2ByKey = {};
      step2Pool.forEach(function (a) { step2ByKey[a.key] = a; });
      var foundMap = {};
      s.foundActors.forEach(function (k) { foundMap[k] = true; });
      var strongSet = {};
      (scan.targetYears || []).forEach(function (yr) { strongSet[yr] = true; });
      if (futureScan && futureScan.targetYears) {
        futureScan.targetYears.forEach(function (yr) { strongSet[yr] = true; });
      }
      var chartLedger = listChartPreregs(chart);
      var sealedYearMap = {};
      chartLedger.forEach(function (item) { sealedYearMap[item.year] = true; });

      var stageEl = host.stageEl;
      var ctrlEl = host.ctrlEl;
      var noteEl = host.noteEl;

      // 1. 绘制大尺度紫夜盲推盘面（SVG 420×420）
      var R1 = 198, R2 = 168, R3 = 132, R4 = 64;
      var starts = QZ.xiuStarts(chart.utc);
      var svg = '<svg class="yl-disc" id="blindSvg" viewBox="0 0 420 420" role="img" aria-label="七政以盘盲推探案盘">';

      for (var i = 0; i < 28; i++) {
        var a0 = starts[i], w = mod(starts[(i + 1) % 28] - a0, 360);
        var isHiXiu = (s.step >= 2 && i === T.limitLord.xiu) ||
          T.keyActors.some(function (a) { return foundMap[a.key] && a.xiu === i; });
        svg += `<path class="xiu-seg${isHiXiu ? ' on' : ''}" data-xiu="${i}" d="${arcPath(a0, a0 + w, R1, R2)}"/>`;
        if (w >= 5) {
          var np = wheelPt(a0 + w / 2, (R1 + R2) / 2);
          svg += `<text class="xiu-name${isHiXiu ? ' on' : ''}" x="${f1(np[0])}" y="${f1(np[1])}">${QZ.XIU[i].n}</text>`;
        }
      }
      svg += `<circle class="ring-soft" cx="${CX}" cy="${CY}" r="${R1}"/><circle class="ring" cx="${CX}" cy="${CY}" r="${R2}"/>`;

      var focusMidLon = mod((10 - fp.zhi) * 30 + 15, 360);
      var focusAnchor = wheelPt(focusMidLon, R3 - 4);
      var curMonthObj = (s.step === 3 && moData && s.activeMonth) ? moData.months[s.activeMonth - 1] : null;

      for (var k = 0; k < 12; k++) {
        var ga0 = k * 30, zhi = mod(10 - k, 12), g = chart.gongs[zhi];
        var isFocus = zhi === fp.zhi;
        var isDax = zhi === dx.zhi && zhi !== fp.zhi;
        var isSunMo = curMonthObj && curMonthObj.sunZhi === zhi;
        svg += `<path class="gong-seg${isFocus ? ' focus' : ''}" data-gong-zhi="${zhi}" d="${arcPath(ga0, ga0 + 30, R2, R3)}"/>`;
        var mp = wheelPt(ga0 + 15, (R2 + R3) / 2);
        svg += `<text class="gong-zhi${isFocus ? ' focus' : ''}" x="${f1(mp[0])}" y="${f1(mp[1] - 6.5)}">${QZ.ZHI[zhi]}</text>`;
        var subTxt = isFocus ? g.house + '·行' : isDax ? g.house + '·大' : g.house;
        svg += `<text x="${f1(mp[0])}" y="${f1(mp[1] + 7.2)}" text-anchor="middle" dominant-baseline="central" font-family="var(--font-serif)" font-size="8.8" fill="${isFocus ? 'var(--gold)' : isDax ? 'var(--ink-2)' : 'var(--ink-faint)'}">${subTxt}</text>`;
        if (isSunMo) {
          var sp = wheelPt(ga0 + 25, R2 - 9);
          svg += `<text x="${f1(sp[0])}" y="${f1(sp[1])}" text-anchor="middle" dominant-baseline="central" font-family="var(--font-serif)" font-size="8.5" fill="var(--gold)">日</text>`;
        }
      }
      svg += `<circle class="ring" cx="${CX}" cy="${CY}" r="${R3}"/>`;
      svg += `<circle cx="${CX}" cy="${CY}" r="${R4}" fill="var(--paper-elev)" stroke="var(--paper-rule)"/>`;

      svg += '<defs>';
      svg += '<marker id="bArrGold" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M1 1.5 L8.5 5 L1 8.5 Z" fill="var(--gold)"/></marker>';
      svg += '<marker id="bArrRed" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto"><path d="M1 1.5 L8.5 5 L1 8.5 Z" fill="var(--cinnabar)"/></marker>';
      svg += '</defs>';

      var natalItems = spreadPositions(chart.stars.map(function (st) {
        return { id: st.id, lon: st.lon, st: st };
      }), 13);
      var natalPos = {};
      natalItems.forEach(function (it) { natalPos[it.id] = wheelPt(it.pos, R3 - 23); });

      var lordPt = natalPos[T.limitLordId];
      if (s.step >= 2 && lordPt) {
        svg += `<path data-arc-key="lord" d="M ${f1(focusAnchor[0])} ${f1(focusAnchor[1])} Q ${CX} ${CY} ${f1(lordPt[0])} ${f1(lordPt[1])}" fill="none" stroke="var(--zi-2)" stroke-width="1.4" stroke-dasharray="4 4" opacity="0.78"/>`;
      }

      var transitCandidates = spreadPositions(step2Pool.filter(function (a) { return a.source === 'transit'; }), 22);
      var transitPos = {};
      transitCandidates.forEach(function (a, idx) {
        var pt = wheelPt(a.pos, R4 + 24 + (idx % 2) * 10);
        transitPos[a.key] = pt;
      });

      T.keyActors.forEach(function (act) {
        if (!foundMap[act.key] && s.step !== 3) return;
        var fromPt = act.source === 'transit' ? transitPos[act.key] : natalPos[act.id];
        var toPt = lordPt || focusAnchor;
        if (!fromPt || !toPt) return;
        var cls = act.role === 'en' ? 'yl-flow-sheng' : 'yl-flow-ke';
        var mk = act.role === 'en' ? 'url(#bArrGold)' : 'url(#bArrRed)';
        var mx = (fromPt[0] + toPt[0]) / 2 * 0.72 + CX * 0.28;
        var my = (fromPt[1] + toPt[1]) / 2 * 0.72 + CY * 0.28;
        svg += `<path class="${cls}" data-arc-key="${esc(act.key)}" marker-end="${mk}" d="M ${f1(fromPt[0])} ${f1(fromPt[1])} Q ${f1(mx)} ${f1(my)} ${f1(toPt[0])} ${f1(toPt[1])}"/>`;
      });

      natalItems.forEach(function (it) {
        var st = it.st, pt = natalPos[st.id], col = WX_VAR[st.wx] || 'var(--ink-1)';
        var isSeven = !st.yu;
        var isLord = st.id === T.limitLordId;
        var natalActor = step2Pool.find(function (a) { return a.source === 'natal' && a.id === st.id; });
        var isFound = natalActor && (foundMap[natalActor.key] || (s.step === 3 && natalActor.isCorrect));

        var clickable = false, dim = false, ringStroke = 'var(--paper-rule-2)', dataAttr = '';
        if (s.step === 1) {
          clickable = isSeven;
          dim = !isSeven;
          ringStroke = isSeven ? 'rgba(169,148,224,0.62)' : 'transparent';
          if (isSeven) dataAttr = `data-pick-lord="${st.id}"`;
        } else if (s.step === 2) {
          if (isLord) {
            ringStroke = 'var(--gold)';
          } else if (natalActor) {
            clickable = !isFound;
            ringStroke = isFound ? (natalActor.role === 'en' ? 'var(--gold)' : 'var(--cinnabar)') : 'rgba(207,202,217,0.58)';
            dataAttr = `data-pick-actor="${natalActor.key}"`;
          } else {
            dim = true;
          }
        } else {
          dim = !(isLord || isFound);
          ringStroke = isLord ? 'var(--gold)' : isFound ? (natalActor.role === 'en' ? 'var(--gold)' : 'var(--cinnabar)') : 'transparent';
        }

        var op = dim ? 0.28 : 1;
        var tid = isLord ? 'blind-lord' : (isFound ? 'blind-' + natalActor.key : '');
        var linkKey = isFound ? natalActor.key : (isLord && s.step >= 2 ? 'lord' : '');
        svg += `<g class="yl-star-node${clickable ? ' blind-pickable' : ''}" ${dataAttr} ${linkKey ? `data-link-key="${esc(linkKey)}"` : ''} data-star-id="${st.id}" ${tid ? `data-tether-id="${tid}"` : ''} data-xiu="${st.xiu}" transform="translate(${f1(pt[0])},${f1(pt[1])})" opacity="${op}">`;
        if (clickable || isLord || isFound) {
          svg += `<circle r="${isLord && s.step >= 2 ? 16.5 : 14.5}" fill="var(--paper-bg)" stroke="${ringStroke}" stroke-width="${isLord && s.step >= 2 ? 1.8 : 1.2}" ${clickable && s.step === 2 ? 'stroke-dasharray="3 2"' : ''}/>`;
        } else {
          svg += `<circle r="13" fill="transparent"/>`;
        }
        svg += `<text class="yl-star-glyph" font-size="14" fill="${col}" y="-0.5">${st.s}</text>`;
        svg += '</g>';
      });

      if (s.step >= 2) {
        transitCandidates.forEach(function (act) {
          var pt = transitPos[act.key];
          var isFound = !!foundMap[act.key] || (s.step === 3 && act.isCorrect);
          var col = WX_VAR[act.star.wx] || 'var(--gold)';
          var stroke = isFound ? (act.role === 'en' ? 'var(--gold)' : 'var(--cinnabar)') : 'var(--zi-2)';
          svg += `<g class="yl-star-node${s.step === 2 && !isFound ? ' blind-pickable' : ''}" data-pick-actor="${act.key}" data-link-key="${esc(act.key)}" data-tether-id="blind-${act.key}" data-xiu="${act.xiu}" transform="translate(${f1(pt[0])},${f1(pt[1])})">`;
          svg += `<circle r="15.5" fill="var(--paper-deep)" stroke="${stroke}" stroke-width="${isFound ? 2 : 1.3}" ${!isFound ? 'stroke-dasharray="3 2"' : ''}/>`;
          svg += `<text class="yl-star-glyph" font-size="13.5" fill="${col}" y="-1">${act.star.s}</text>`;
          svg += `<text x="12" y="-10" text-anchor="middle" font-family="var(--font-serif)" font-size="9" fill="var(--zi-2)">流</text>`;
          svg += '</g>';
        });
      }

      var eraBadge = T.era === 'future' ? '未来前瞻' : T.era === 'present' ? '今年演理' : (T.isStrong ? '强信号推荐' : '盲测对照年');
      svg += `<text x="${CX}" y="${CY - 18}" text-anchor="middle" font-family="var(--font-serif)" font-size="10.5" fill="${T.era !== 'past' ? 'var(--zi-2)' : 'var(--ink-muted)'}" letter-spacing="0.14em">${curMonthObj ? curMonthObj.name + ' · ' + curMonthObj.jieqi.split('·')[0] : eraBadge}</text>`;
      svg += `<text x="${CX}" y="${CY + 6}" text-anchor="middle" font-family="var(--font-num)" font-size="24" font-weight="600" fill="var(--gold)">${T.year}</text>`;
      svg += `<text x="${CX}" y="${CY + 27}" text-anchor="middle" font-family="var(--font-serif)" font-size="11" fill="var(--ink-2)">${T.age}岁 · ${fp.house}</text>`;
      svg += '</svg>';

      stageEl.innerHTML = svg;

      // 2. 盘面下方：轻读联动条 + 回顾过去/前瞻未来切换 + 年份时间轴 + 任意年份下拉
      var activeScan = (s.eraMode === 'future' && futureScan) ? futureScan : scan;
      var railYears = [];
      for (var y = activeScan.range[0]; y <= activeScan.range[1]; y++) railYears.push(y);
      var allYearsOpt = [];
      for (var ay = maxYear; ay >= minYear; ay--) allYearsOpt.push(ay);

      var defaultWhisper = s.step === 1
        ? `悬停盘面宫位或星曜可查看宿度 · 请点击掌管「${QZ.ZHI[fp.zhi]}宫」的宫主星`
        : s.step === 2
          ? `悬停星曜可对照宫位与受力 · 请点出核心作用星`
          : `悬停盘上任意星曜或宫位，同步高亮对应连线与右侧条目`;

      ctrlEl.innerHTML = `
        <div class="yl-wheel-whisper" id="wheelInspectLine">${esc(defaultWhisper)}</div>
        <div class="yl-era-switch" role="tablist" aria-label="时间方向切换">
          <button type="button" role="tab" class="yl-era-btn${s.eraMode === 'past' ? ' on' : ''}" data-era="past" aria-selected="${s.eraMode === 'past'}">回顾过去（${scan.range[0]}–${scan.range[1]}）</button>
          <button type="button" role="tab" class="yl-era-btn${s.eraMode === 'future' ? ' on' : ''}" data-era="future" aria-selected="${s.eraMode === 'future'}">前瞻未来（${futureScan ? futureScan.range[0] + '–' + futureScan.range[1] : curYear + '起'}）</button>
        </div>
        <div class="yl-year-bar" aria-label="年份自由切换">
          <div class="yl-year-rail${s.eraMode === 'future' ? ' future' : ''}">
            ${railYears.map(function (yr) {
              var isStrong = !!strongSet[yr];
              var isOn = yr === T.year;
              var hasSeal = !!sealedYearMap[yr];
              var cls = 'yl-yr-btn' + (isStrong ? ' strong' : '') + (isOn ? ' on' : '');
              return `<button type="button" class="${cls}" data-blind-year="${yr}" title="${yr} 年${isStrong ? '（重点推荐）' : '（普通对照）'}${hasSeal ? ' · 已有封存预记' : ''}">
                ${hasSeal ? '<span class="yl-yr-seal" title="已有封存预记">印</span>' : ''}
                <span>${yr}</span>
                <span class="yl-yr-dot${isStrong ? '' : ' empty'}" aria-hidden="true"></span>
              </button>`;
            }).join('')}
          </div>
          <div class="yl-year-meta">
            <div class="yl-strong-jumps">
              <span>${s.eraMode === 'future' ? '前瞻关注年：' : '强信号推荐：'}</span>
              ${activeScan.targets.map(function (item) {
                return `<button type="button" class="yl-jump-pill${item.year === T.year ? ' on' : ''}" data-blind-year="${item.year}">${item.year}·${item.focusPalace.house}</button>`;
              }).join('')}
            </div>
            <div class="yl-ctrl-row" style="gap:6px">
              <select id="blindAnyYear" class="yl-select" aria-label="任选过去或未来年份">
                ${allYearsOpt.map(function (yr) {
                  var tag = yr === curYear ? '·今年' : yr > curYear ? '·未来' : '';
                  return `<option value="${yr}"${yr === T.year ? ' selected' : ''}>${yr}年（${yr - chart.input.y}岁${tag}${strongSet[yr] ? ' ★' : ''}${sealedYearMap[yr] ? ' 印' : ''}）</option>`;
                }).join('')}
              </select>
              ${s.step > 1 ? '<button type="button" class="yl-chip" id="blindRetryBtn">重推</button>' : ''}
            </div>
          </div>
        </div>`;

      // 3. 右侧：精简推演结论面板（支持过去回溯复盘 & 未来先写后验封存）
      var stepBar = `<div class="yl-step-track" aria-label="推演步骤">
        <span class="${s.step === 1 ? 'on' : 'done'}">① 定行年宫主</span>
        <span class="sep">→</span>
        <span class="${s.step === 2 ? 'on' : s.step > 2 ? 'done' : ''}">② 辨恩难受力</span>
        <span class="sep">→</span>
        <span class="${s.step === 3 ? 'on' : ''}">③ ${T.era !== 'past' ? '前瞻预记与月度' : '结论与月度定位'}</span>
      </div>`;

      var ledgerHtml = chartLedger.length ? `
        <details class="yl-trace-box" id="blindPreregLedger">
          <summary>我的封存预记台账（${chartLedger.length} 条 · 点击跳转核验）</summary>
          <div class="yl-ledger-list">
            ${chartLedger.map(function (item) {
              var vm = VERDICT_META[item.verdict || 'pending'] || VERDICT_META.pending;
              return `<button type="button" class="yl-ledger-item" data-jump-prereg="${item.year}|${item.month}">
                <b>${item.year}年${item.month}月</b>
                <em>${esc(item.text)}</em>
                <span class="yl-ledger-tag ${vm.cls}">${vm.label}</span>
              </button>`;
            }).join('')}
          </div>
        </details>` : '';

      var bodyHtml = '';
      var dynForSeal = null;
      if (s.step === 1) {
        var step1Seal = T.era === 'future' ? '未来前瞻 · Step 1'
          : T.era === 'present' ? '今年演理 · Step 1'
          : (T.isStrong ? '强信号年 · Step 1' : '普通对照年 · Step 1');
        bodyHtml = `
          <div class="yl-verdict-head">
            <span class="yl-seal ${T.era !== 'past' ? 'zi' : ''}">${step1Seal}</span>
            <h2 class="yl-verdict-title">点出 ${T.year} 年「${fp.house}」宫主星</h2>
          </div>
          <div class="yl-readout">
            <span>当年行年<b>${fp.house} · ${QZ.ZHI[fp.zhi]}宫</b></span>
            <span>大限底色<b>${dx.house} · ${QZ.ZHI[dx.zhi]}宫</b></span>
          </div>
          <p class="yl-physics">在左侧星盘上，亲手点击掌管<strong>「${QZ.ZHI[fp.zhi]}宫」</strong>的七政宫主星${T.era !== 'past' ? '，完成后即可查看逐月极性坐标并封存事前预记。' : '。'}</p>
          ${s.feedback ? `<p class="yl-socratic-fb ${s.feedbackTone}">${esc(s.feedback)}</p>` : ''}
          <details class="yl-trace-box">
            <summary>查看宫主速查口诀</summary>
            <p class="yl-guji-sub" style="margin-top:6px">子丑土、寅亥木、卯戌火、辰酉金、巳申水、午日、未月。</p>
          </details>
          ${ledgerHtml}`;
      } else if (s.step === 2) {
        var remaining = T.keyActors.length - s.foundActors.length;
        bodyHtml = `
          <div class="yl-verdict-head">
            <span class="yl-seal zi">Step 2 · 辨认恩难</span>
            <h2 class="yl-verdict-title">勾出引动「${T.limitLord.n}」的核心星</h2>
          </div>
          <div class="yl-readout">
            <span>行年<b>${fp.house}（${QZ.ZHI[fp.zhi]}）</b></span>
            <span>宫主<b>${T.limitLord.n}（${T.limitLord.wx}）</b></span>
            <span>待寻<b>${remaining} 颗</b></span>
          </div>
          <p class="yl-physics">在左侧虚线星曜或下方候选中，勾出 ${T.year} 年真正构成「恩生 / 难克」的 <strong>${T.keyActors.length} 颗</strong>核心星：</p>
          <div class="yl-actor-list">
            ${step2Pool.map(function (a) {
              var ok = !!foundMap[a.key];
              return `<button type="button" class="yl-actor-btn${ok ? ' picked ' + (a.role === 'en' ? 'gold' : 'cinnabar') : ''}" data-pick-actor="${a.key}" data-link-key="${esc(a.key)}" ${ok ? 'disabled' : ''}>
                <b>${a.source === 'transit' ? '流年' : '原局'}${a.star.n}</b>
                <span>${QZ.ZHI[a.zhi]}宫 · ${a.star.wx}${ok ? ' · ✓ ' + a.roleName : ''}</span>
              </button>`;
            }).join('')}
          </div>
          ${s.feedback ? `<p class="yl-socratic-fb ${s.feedbackTone}">${esc(s.feedback)}</p>` : ''}
          ${ledgerHtml}`;
      } else {
        // Step 3：双色月柱 + 体用分层 + 逐月动态力学体感 + 3 组可证伪极性标尺 + 动态词云 + 先写后验封存卡
        var dyn = NATAL.evalMonthDynamics(chart, T, curMonthObj);
        dynForSeal = dyn;
        var savedText = loadNotes()[noteKey(chart, T.year)] || '';
        var pKey = preregKey(chart, T.year, curMonthObj ? curMonthObj.month : 0);
        var sealedRec = loadPreregs()[pKey] || null;
        var isForwardSlot = T.year >= curYear || !!sealedRec;
        var isQuiet = T.keyActors.length === 0;
        var tone = dyn.quality === 'hard_press' ? 'cinnabar'
          : (dyn.quality === 'tongguan' || dyn.quality === 'supported') ? 'gold'
          : (isQuiet ? 'jade' : (T.polarity === 'tension' ? 'cinnabar' : 'gold'));
        var toneLabel = curMonthObj ? dyn.qualityLabel : (isQuiet ? '平缓普通年' : '综合态');
        var focusMonthTxt = curMonthObj ? curMonthObj.name : (moData && moData.peaks.length
          ? moData.peaks.map(function (p) { return p.month + '月'; }).join('、') : '全年');

        var recordBlockHtml = '';
        if (isForwardSlot) {
          if (sealedRec) {
            var vm = VERDICT_META[sealedRec.verdict || 'pending'] || VERDICT_META.pending;
            recordBlockHtml = `
              <div class="yl-prereg-box" id="blindPreregBox">
                <div class="yl-prereg-head">
                  <b>先写后验 · ${T.year} 年 ${esc(focusMonthTxt)} 封存预记</b>
                  <span class="yl-prereg-stamp${sealedRec.verdict && sealedRec.verdict !== 'pending' ? ' verified' : ''}">已封存 · ${esc(sealedRec.sealedAt)}</span>
                </div>
                <div class="yl-prereg-sealed">
                  <p>${esc(sealedRec.text)}</p>
                  <div class="yl-prereg-snap">封存快照：用 ${esc(sealedRec.yong)} → 体 ${esc(sealedRec.ti)} ｜ ${esc(sealedRec.polarSnap)}</div>
                </div>
                <div class="yl-prereg-head">
                  <b>事后核验（到期回来对照）</b>
                  <button type="button" class="yl-chip" id="blindUnsealBtn" style="padding:2px 8px;font-size:11.5px">撤回重封</button>
                </div>
                <div class="yl-verdict-pills">
                  ${Object.keys(VERDICT_META).map(function (vk) {
                    var item = VERDICT_META[vk];
                    var on = (sealedRec.verdict || 'pending') === vk;
                    return `<button type="button" class="yl-vpill${on ? ' on ' + item.cls : ''}" data-prereg-verdict="${vk}">${item.label}</button>`;
                  }).join('')}
                </div>
                <textarea id="blindActualIn" rows="2" placeholder="等这段时间过去后，记下实际发生的经历，与上方带时间戳的事前原文严格对照…">${esc(sealedRec.actual || '')}</textarea>
                <span class="yl-reflect-status" id="blindPreregStat">${sealedRec.verifiedAt ? `最近核验：${esc(sealedRec.verifiedAt)}（${vm.label}）` : '核验内容仅存本机，自动保存'}</span>
              </div>`;
          } else {
            recordBlockHtml = `
              <div class="yl-prereg-box" id="blindPreregBox">
                <div class="yl-prereg-head">
                  <b>先写后验 · 封存 ${T.year} 年 ${esc(focusMonthTxt)} 事前预记</b>
                  <span class="yl-prereg-stamp">未封存</span>
                </div>
                <p class="yl-guji-sub" style="margin-top:0">结合上方体用落点与三组极性坐标，写下你对 <strong>${T.year} 年 ${esc(focusMonthTxt)}</strong> 的观察预期。封存后自动打时间戳并锁定原文，待月份过去后再回来核验，杜绝事后诸葛亮。</p>
                <textarea id="blindPreregIn" rows="2" placeholder="例如：本月重点留意合作契约拉锯，预期精力消耗偏重但有外援可借力…">${esc(s.draftPrereg)}</textarea>
                <div class="yl-prereg-actions">
                  <span class="yl-reflect-status" id="blindPreregStat">仅存本机浏览器，不上传服务器</span>
                  <button type="button" class="yl-chip on" id="blindSealBtn">封存预记（写入时间戳）</button>
                </div>
              </div>`;
          }
        } else {
          recordBlockHtml = `
            <div class="yl-reflect-box">
              <label for="blindNoteIn" class="yl-reflect-q">回想 <strong>${T.year} 年 ${esc(focusMonthTxt)}</strong> 的真实经历，以上体用落点与三组方向坐标是否呼应？</label>
              <textarea id="blindNoteIn" rows="2" placeholder="记下你的盲测对照感悟（仅存本机）…">${esc(savedText)}</textarea>
              <span class="yl-reflect-status" id="blindNoteStat">${savedText ? '已存本机' : '输入即自动保存至本机'}</span>
            </div>`;
        }

        bodyHtml = `
          <div class="yl-verdict-head">
            <span class="yl-seal ${tone}">${esc(toneLabel)}</span>
            <h2 class="yl-verdict-title">${T.year} 年 · ${curMonthObj ? curMonthObj.name : '全年'}${T.era !== 'past' ? '前瞻' : '推演'}</h2>
          </div>

          ${moData ? root.QZ_PERSPECTIVE.renderMonthStrip(moData, s.activeMonth, {
            attr: 'data-blind-month',
            title: '细推到月 · 活跃度与恩难拆解',
            showStarDot: false
          }) : ''}

          ${root.QZ_PERSPECTIVE.renderTiYongCard(dyn, { abstractOnly: false })}

          <div class="yl-section">
            <span class="yl-section-label">力学体感 · ${esc(dyn.monthLabel)}</span>
            <p class="yl-imagery" id="blindSensation">${esc(dyn.sensation)}</p>
          </div>

          <div class="yl-section">
            <span class="yl-section-label">盲测极性坐标 · ${esc(dyn.monthLabel)}</span>
            ${root.QZ_PERSPECTIVE.renderPolarities(dyn.polarities, { id: 'blindPolarityBox' })}
          </div>

          <div class="yl-section">
            <span class="yl-section-label">开放意象词云 · ${esc(dyn.monthLabel)}</span>
            <div class="yl-word-cloud" id="blindWordCloud">
              ${dyn.keywords.map(function (w) { return `<span class="yl-kw">${esc(w)}</span>`; }).join('')}
            </div>
          </div>

          ${recordBlockHtml}

          ${ledgerHtml}

          <details class="yl-trace-box" id="blindWhyDrawer">
            <summary>查看理法依据与逐星拆解（${T.keyActors.length} 颗核心星 · 宫主${T.limitLord.n}）</summary>
            ${T.keyActors.length ? `
              <div class="yl-why-list" style="margin-top:10px">
                ${T.keyActors.map(function (a) {
                  var isRed = a.role === 'nan';
                  return `<div class="yl-why-item${isRed ? ' cinnabar' : ''}" data-link-key="${esc(a.key)}">
                    <div class="yl-why-head">
                      <b>${esc(a.label)}</b>
                      <span>权重 +${a.score.toFixed(1)}</span>
                    </div>
                    <p>${esc(a.reason)}</p>
                  </div>`;
                }).join('')}
              </div>` : '<p class="yl-guji-sub" style="margin-top:8px">本年主干星曜对行年宫主未构成强克或强恩，属平稳普通年份。</p>'}
            ${T.factors.length ? `<ul>${T.factors.map(function (f) { return `<li><span>+${f.weight.toFixed(1)}</span>${esc(f.text)}</li>`; }).join('')}</ul>` : ''}
          </details>`;
      }

      noteEl.innerHTML = stepBar + bodyHtml;

      // 4. 同步天幕（Step 1 不剧透限主名）
      var focusActor = s.foundActors.length
        ? T.keyActors.find(function (a) { return a.key === s.foundActors[s.foundActors.length - 1]; })
        : null;
      var skyLon = focusActor ? focusActor.lon : (s.step >= 2 ? T.limitLord.lon : focusMidLon);
      var skyXiu = focusActor ? focusActor.xiu : (s.step >= 2 ? T.limitLord.xiu : QZ.xiuOf(focusMidLon, starts).i);
      var skyPlanets = [];
      if (s.step >= 2) {
        skyPlanets.push({ id: T.limitLordId, label: T.limitLord.n + '（宫主）', shortLabel: T.limitLord.s, wx: T.limitLord.wx, lon: T.limitLord.lon, lat: 0, haloScale: 1.35 });
      }
      T.keyActors.forEach(function (a) {
        if (foundMap[a.key] || s.step === 3) {
          skyPlanets.push({
            id: a.key,
            label: (a.source === 'transit' ? '流' : '') + a.star.s + '·' + a.roleName,
            shortLabel: a.star.s,
            wx: a.star.wx,
            lon: a.lon,
            lat: 0,
            haloScale: a.role === 'nan' ? 1.45 : 1.25
          });
        }
      });

      host.skyDome.setState({
        mode: 'ecliptic',
        utc: curMonthObj ? curMonthObj.utc : Date.UTC(T.year, 5, 15, 12, 0),
        targetLon: skyLon,
        activeXiu: skyXiu,
        highlightXius: s.step >= 2
          ? [T.limitLord.xiu].concat(T.keyActors.filter(function (a) { return foundMap[a.key]; }).map(function (a) { return a.xiu; }))
          : [skyXiu],
        planets: skyPlanets,
        sun: null
      });
      host.setSkyCaption(`<b>${QZ.XIU[skyXiu].full}宿</b> · ${T.year} 年行年${fp.house}（${QZ.ZHI[fp.zhi]}宫）${s.step >= 2 ? ' · 宫主' + T.limitLord.n : ' · 请于盘上点出宫主星'}`);

      if (focusActor) {
        host.setActiveTether({
          selector: `[data-tether-id="blind-${focusActor.key}"]`,
          xiuIdx: focusActor.xiu,
          planetId: focusActor.key,
          tone: focusActor.role === 'en' ? 'gold' : 'cinnabar'
        });
      } else if (s.step >= 2) {
        host.setActiveTether({
          selector: '[data-tether-id="blind-lord"]',
          xiuIdx: T.limitLord.xiu,
          planetId: T.limitLordId,
          tone: 'gold'
        });
      } else {
        host.setActiveTether(null);
      }

      bindEvents(chart, T, step2ByKey, defaultWhisper, scan, futureScan, curYear, curMonthObj, dynForSeal);
    }

    // 盘文双向联动高亮辅助
    function setCrossHighlight(key, whisperHtml, defaultWhisper) {
      var svgEl = document.getElementById('blindSvg');
      var whisper = document.getElementById('wheelInspectLine');
      if (whisper) whisper.innerHTML = whisperHtml || esc(defaultWhisper);

      var scope = [svgEl, host.noteEl];
      scope.forEach(function (rootEl) {
        if (!rootEl) return;
        rootEl.querySelectorAll('.is-linked').forEach(function (el) { el.classList.remove('is-linked'); });
        rootEl.querySelectorAll('.is-dimmed').forEach(function (el) { el.classList.remove('is-dimmed'); });
      });
      if (!key || !svgEl) return;

      var arcs = svgEl.querySelectorAll('[data-arc-key]');
      if (arcs.length) {
        arcs.forEach(function (p) {
          if (p.dataset.arcKey === key) p.classList.add('is-linked');
          else p.classList.add('is-dimmed');
        });
      }
      scope.forEach(function (rootEl) {
        if (!rootEl) return;
        rootEl.querySelectorAll(`[data-link-key="${key}"]`).forEach(function (el) {
          el.classList.add('is-linked');
        });
      });
    }

    function bindEvents(chart, T, step2ByKey, defaultWhisper, scan, futureScan, curYear, curMonthObj, dynForSeal) {
      var svgEl = document.getElementById('blindSvg');
      if (svgEl) {
        host.bindHoverTether(svgEl);

        svgEl.addEventListener('click', function (ev) {
          var lordBtn = ev.target.closest('[data-pick-lord]');
          if (lordBtn && s.step === 1) {
            handlePickLord(lordBtn.dataset.pickLord, T);
            return;
          }
          var actBtn = ev.target.closest('[data-pick-actor]');
          if (actBtn && s.step === 2) {
            handlePickActor(actBtn.dataset.pickActor, T, step2ByKey);
            return;
          }
          var linkedNode = ev.target.closest('[data-link-key]');
          if (linkedNode && s.step === 3) {
            var k = linkedNode.dataset.linkKey;
            var act = step2ByKey[k];
            var drawer = document.getElementById('blindWhyDrawer');
            if (drawer && act) drawer.open = true;
            setCrossHighlight(k, act ? `<b>${esc(act.label)}</b>${esc(act.reason)}` : `<b>宫主 ${T.limitLord.n}</b>落${QZ.ZHI[T.limitLord.zhi]}宫（${QZ.xiuText(T.limitLord.xiu, T.limitLord.xdeg)}）`, defaultWhisper);
            return;
          }
          var gongEl = ev.target.closest('[data-gong-zhi]');
          if (gongEl) {
            var z = +gongEl.dataset.gongZhi;
            var g = chart.gongs[z];
            var resStars = g.stars.length ? g.stars.map(function (id) { return QZ.STAR[id].n; }).join('、') : '空宫';
            var lordHint = s.step === 1 && z === (T.focusPalace || T.xiaoxian).zhi ? '宫主待你点出' : `宫主${QZ.STAR[g.lord].n}`;
            setCrossHighlight(null, `<b>${QZ.ZHI[z]}宫 · ${g.house}（${g.ci}）</b>${lordHint} · 宫内：${resStars}`, defaultWhisper);
          }
        });

        svgEl.querySelectorAll('[data-gong-zhi]').forEach(function (el) {
          el.addEventListener('pointerenter', function () {
            el.classList.add('is-hovered');
            var z = +el.dataset.gongZhi, g = chart.gongs[z];
            var resStars = g.stars.length ? g.stars.map(function (id) { return QZ.STAR[id].n; }).join('、') : '空宫';
            var lordHint = s.step === 1 && z === (T.focusPalace || T.xiaoxian).zhi ? '请点击此宫的宫主星' : `宫主${QZ.STAR[g.lord].n}`;
            var whisper = document.getElementById('wheelInspectLine');
            if (whisper) whisper.innerHTML = `<b>${QZ.ZHI[z]}宫 · ${g.house}</b>${lordHint} · ${resStars}`;
          });
          el.addEventListener('pointerleave', function () {
            el.classList.remove('is-hovered');
            var whisper = document.getElementById('wheelInspectLine');
            if (whisper) whisper.textContent = defaultWhisper;
          });
        });

        svgEl.querySelectorAll('.yl-star-node').forEach(function (el) {
          el.addEventListener('pointerenter', function () {
            var k = el.dataset.linkKey;
            var act = k && step2ByKey[k];
            if (act) {
              setCrossHighlight(k, `<b>${act.source === 'transit' ? '流年' : '原局'}${act.star.n}</b>落${QZ.ZHI[act.zhi]}宫（属${act.star.wx}）${s.step === 3 ? ' · ' + esc(act.label) : ''}`, defaultWhisper);
            } else if (k === 'lord') {
              setCrossHighlight('lord', `<b>当年宫主 ${T.limitLord.n}</b>落${QZ.ZHI[T.limitLord.zhi]}宫 · ${QZ.xiuText(T.limitLord.xiu, T.limitLord.xdeg)}（属${T.limitLord.wx}）`, defaultWhisper);
            } else if (el.dataset.starId) {
              var st = chart.byId[el.dataset.starId];
              var whisper = document.getElementById('wheelInspectLine');
              if (st && whisper) whisper.innerHTML = `<b>原局${st.n}</b>落${QZ.ZHI[st.zhi]}宫（${chart.gongs[st.zhi].house}）· ${QZ.xiuText(st.xiu, st.xdeg)}（属${st.wx}）`;
            }
          });
          el.addEventListener('pointerleave', function () {
            setCrossHighlight(null, null, defaultWhisper);
          });
        });
      }

      host.noteEl.querySelectorAll('[data-link-key]').forEach(function (el) {
        el.addEventListener('pointerenter', function () {
          var k = el.dataset.linkKey, act = step2ByKey[k];
          setCrossHighlight(k, act ? `<b>${esc(act.label || (act.star.n))}</b>落${QZ.ZHI[act.zhi]}宫（属${act.star.wx}）` : null, defaultWhisper);
        });
        el.addEventListener('pointerleave', function () {
          setCrossHighlight(null, null, defaultWhisper);
        });
      });

      host.noteEl.querySelectorAll('[data-pick-actor]').forEach(function (btn) {
        btn.onclick = function () {
          if (s.step === 2) handlePickActor(btn.dataset.pickActor, T, step2ByKey);
        };
      });

      host.noteEl.querySelectorAll('[data-blind-month]').forEach(function (btn) {
        btn.onclick = function () {
          s.activeMonth = +btn.dataset.blindMonth;
          s.draftPrereg = '';
          render();
        };
      });

      // 回顾过去 / 前瞻未来切换
      host.ctrlEl.querySelectorAll('[data-era]').forEach(function (btn) {
        btn.onclick = function () {
          var nextEra = btn.dataset.era;
          if (nextEra && nextEra !== s.eraMode) {
            s.eraMode = nextEra;
            var targetScan = (nextEra === 'future' && futureScan) ? futureScan : scan;
            s.selectedYear = (targetScan && targetScan.targets && targetScan.targets.length)
              ? targetScan.targets[0].year
              : (nextEra === 'future' ? curYear : curYear - 1);
            resetProgress();
            render();
          }
        };
      });

      // 时间轴 + 快捷推荐按钮 + 任意年份下拉
      host.ctrlEl.querySelectorAll('[data-blind-year]').forEach(function (btn) {
        btn.onclick = function () {
          var yr = +btn.dataset.blindYear;
          if (yr && yr !== s.selectedYear) {
            s.selectedYear = yr;
            s.eraMode = yr >= curYear ? 'future' : 'past';
            resetProgress();
            render();
          }
        };
      });
      var anySel = document.getElementById('blindAnyYear');
      if (anySel) {
        anySel.onchange = function () {
          var yr = +anySel.value;
          s.selectedYear = yr;
          s.eraMode = yr >= curYear ? 'future' : 'past';
          resetProgress();
          render();
        };
      }
      var retry = document.getElementById('blindRetryBtn');
      if (retry) {
        retry.onclick = function () { resetProgress(); render(); };
      }

      // 过去年份自由笔记
      var ta = document.getElementById('blindNoteIn');
      if (ta) {
        ta.oninput = function () {
          saveNote(noteKey(chart, T.year), ta.value);
          var st = document.getElementById('blindNoteStat');
          if (st) st.textContent = '已自动保存至本机';
        };
      }

      // 未来/当年：封存预记 + 事后核验
      var curMo = curMonthObj ? curMonthObj.month : 0;
      var pKey = preregKey(chart, T.year, curMo);
      var preIn = document.getElementById('blindPreregIn');
      if (preIn) {
        preIn.oninput = function () { s.draftPrereg = preIn.value; };
      }
      var sealBtn = document.getElementById('blindSealBtn');
      if (sealBtn && preIn && dynForSeal) {
        sealBtn.onclick = function () {
          var txt = preIn.value.trim();
          if (!txt) {
            var st = document.getElementById('blindPreregStat');
            if (st) st.textContent = '请先写下你的事前观察预期再封存';
            preIn.focus();
            return;
          }
          savePrereg(pKey, {
            year: T.year,
            month: curMo,
            text: txt,
            sealedAt: nowStamp(),
            yong: `${dynForSeal.yong.house}（${QZ.ZHI[dynForSeal.yong.zhi]}）`,
            ti: `${dynForSeal.ti.house}（${QZ.ZHI[dynForSeal.ti.zhi]}）`,
            polarSnap: dynForSeal.polarities.map(function (p) { return `${p.label}:${p.tag}`; }).join(' / '),
            verdict: 'pending',
            actual: '',
            verifiedAt: null
          });
          s.draftPrereg = '';
          render();
        };
      }

      var unsealBtn = document.getElementById('blindUnsealBtn');
      if (unsealBtn) {
        unsealBtn.onclick = function () {
          var old = loadPreregs()[pKey];
          s.draftPrereg = old ? old.text : '';
          savePrereg(pKey, null);
          render();
        };
      }

      host.noteEl.querySelectorAll('[data-prereg-verdict]').forEach(function (btn) {
        btn.onclick = function () {
          var rec = loadPreregs()[pKey];
          if (!rec) return;
          rec.verdict = btn.dataset.preregVerdict;
          rec.verifiedAt = nowStamp();
          savePrereg(pKey, rec);
          render();
        };
      });

      var actIn = document.getElementById('blindActualIn');
      if (actIn) {
        actIn.oninput = function () {
          var rec = loadPreregs()[pKey];
          if (!rec) return;
          rec.actual = actIn.value;
          rec.verifiedAt = nowStamp();
          savePrereg(pKey, rec);
          var st = document.getElementById('blindPreregStat');
          if (st) st.textContent = `最近核验：${rec.verifiedAt}（已存本机）`;
        };
      }

      // 台账跳转：直接打开该已封存年月的 Step 3 核验页
      host.noteEl.querySelectorAll('[data-jump-prereg]').forEach(function (btn) {
        btn.onclick = function () {
          var parts = btn.dataset.jumpPrereg.split('|');
          var yr = +parts[0], mo = +parts[1];
          s.selectedYear = yr;
          s.eraMode = yr >= curYear ? 'future' : 'past';
          s.step = 3;
          s.activeMonth = mo || 1;
          var targetT = NATAL.getBlindYearData(chart, yr, scan, futureScan, curYear);
          s.foundActors = targetT.keyActors.map(function (a) { return a.key; });
          s.feedback = '';
          render();
        };
      });
    }

    function handlePickLord(pickedId, T) {
      var fp = T.focusPalace || T.xiaoxian;
      if (pickedId === T.limitLordId) {
        // 若普通年份无显著核心作用星（keyActors 为空），直接进入 Step 3 展示平缓年结论
        if (!T.keyActors.length) {
          s.step = 3;
          s.activeMonth = (T.monthly && T.monthly.peaks.length) ? T.monthly.peaks[0].month : 6;
          s.feedback = '';
        } else {
          s.step = 2;
          s.feedback = `判断准确！${QZ.ZHI[fp.zhi]}宫（${fp.house}）由「${T.limitLord.n}（属${T.limitLord.wx}）」掌管。现在请勾出今年对它形成生克引动的核心星曜。`;
          s.feedbackTone = 'good';
        }
      } else {
        var picked = QZ.STAR[pickedId];
        s.feedback = `「${picked.n}」并非${QZ.ZHI[fp.zhi]}宫之主。请对照口诀：子丑土、寅亥木、卯戌火、辰酉金、巳申水、午日、未月。`;
        s.feedbackTone = 'warn';
      }
      render();
    }

    function handlePickActor(key, T, step2ByKey) {
      var cand = step2ByKey[key];
      if (!cand) return;
      if (cand.isCorrect) {
        if (s.foundActors.indexOf(key) < 0) s.foundActors.push(key);
        if (s.foundActors.length >= T.keyActors.length) {
          s.step = 3;
          s.activeMonth = (T.monthly && T.monthly.peaks.length) ? T.monthly.peaks[0].month : 6;
          s.feedback = '';
        } else {
          s.feedback = `已锁定「${cand.label}」：${cand.reason} 请继续找出其余核心星曜。`;
          s.feedbackTone = 'good';
        }
      } else {
        s.feedback = cand.hint;
        s.feedbackTone = 'warn';
      }
      render();
    }

    return { render: render, reset: resetProgress };
  }

  root.QZ_BLIND_UI = createBlindUI;
})(this);
