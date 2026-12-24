// =========================================================
// 梅花 · 起卦排盘（外框见 /fabao/fabao.js）
// 前两段是起卦与论体用，后三段是盘面、文字、控件。改样子只动后三段；起卦一段有 scripts/meihua/check.js 锁着
// =========================================================

(function () {
  'use strict';

  // —— 八卦定义 —— (lines 从下到上, 1=阳 0=阴)
  const TRIGRAMS = [
    { name: '乾', symbol: '☰', lines: [1,1,1], element: '天', wuxing: 'jin' },
    { name: '兑', symbol: '☱', lines: [1,1,0], element: '泽', wuxing: 'jin' },
    { name: '离', symbol: '☲', lines: [1,0,1], element: '火', wuxing: 'huo' },
    { name: '震', symbol: '☳', lines: [1,0,0], element: '雷', wuxing: 'mu' },
    { name: '巽', symbol: '☴', lines: [0,1,1], element: '风', wuxing: 'mu' },
    { name: '坎', symbol: '☵', lines: [0,1,0], element: '水', wuxing: 'shui' },
    { name: '艮', symbol: '☶', lines: [0,0,1], element: '山', wuxing: 'tu' },
    { name: '坤', symbol: '☷', lines: [0,0,0], element: '地', wuxing: 'tu' }
  ];

  const YAO_LABELS = ['初', '二', '三', '四', '五', '上'];
  const WX_LABEL = { mu: '木', huo: '火', tu: '土', jin: '金', shui: '水' };

  function trigramOf(lines) {
    return TRIGRAMS.find(t => t.lines.every((v, i) => v === lines[i]));
  }
  function yaoName(hex, idx) {
    const n = hex.lines[idx] ? '九' : '六';
    return idx === 0 ? '初' + n : idx === 5 ? '上' + n : n + YAO_LABELS[idx];
  }

  // =========================================================
  // 起卦：时间起卦（年月日时）/ 报数起卦 / 随机起卦
  // =========================================================

  const GAN = '甲乙丙丁戊己庚辛壬癸';
  const ZHI = '子丑寅卯辰巳午未申酉戌亥';
  const LUNAR_MONTH = ['正', '二', '三', '四', '五', '六', '七', '八', '九', '十', '冬', '腊'];
  function lunarDayName(d) {
    if (d === 10) return '初十';
    if (d === 20) return '二十';
    if (d === 30) return '三十';
    const digits = '一二三四五六七八九';
    const tens = ['初', '十', '廿', '三'][Math.floor(d / 10)];
    return tens + digits[(d % 10) - 1];
  }

  // 农历年月日：先查站内农历月表（/fabao/lunar.js，寿星万年历口径），表外才用浏览器内置的 Intl 中国历
  // （Intl 在 2027、2030 春节等十余处差一天，时间起卦会因此换卦）
  function lunarDate(date) {
    const T = window.QJ_LUNAR, r = T && T.toLunar(date.getFullYear(), date.getMonth() + 1, date.getDate());
    if (r) return { year: r.y, month: r.m, day: r.d, leap: r.leap };
    try {
      const parts = new Intl.DateTimeFormat('en-u-ca-chinese', { year: 'numeric', month: 'numeric', day: 'numeric' }).formatToParts(date);
      const get = type => (parts.find(p => p.type === type) || {}).value;
      const year = parseInt(get('relatedYear') || get('year'), 10);
      const monthRaw = get('month') || '';
      const month = parseInt(monthRaw, 10), day = parseInt(get('day'), 10);
      if (!year || !month || !day || year < 1000) return null;
      return { year, month, day, leap: /bis/i.test(monthRaw) };
    } catch (e) {
      return null;
    }
  }

  // 时辰序数：子=1 … 亥=12（23 点起为子时）
  const hourZhiOf = date => Math.floor((date.getHours() + 1) / 2) % 12;

  function lunarLabel(date) {
    const h = date.getHours();
    // 23 点起为子时，按传统算作次日
    const lunar = lunarDate(h === 23 ? new Date(date.getTime() + 3600 * 1000) : date);
    if (!lunar) return null;
    const yearZhi = ((lunar.year - 4) % 12 + 12) % 12;
    const yearGan = ((lunar.year - 4) % 10 + 10) % 10;
    const hourZhi = hourZhiOf(date);
    return {
      lunar, yearZhi, hourZhi,
      text: `${GAN[yearGan]}${ZHI[yearZhi]}年 ${lunar.leap ? '闰' : ''}${LUNAR_MONTH[lunar.month - 1]}月${lunarDayName(lunar.day)} ${ZHI[hourZhi]}时`
    };
  }

  // seq：二选一时按心念先后再加的序数（先念者一、后念者二），像物数占那样加进上卦数；一卦时为 0
  function castByTime(date, seq) {
    const L = lunarLabel(date);
    if (!L) return null;
    const Y = L.yearZhi + 1, M = L.lunar.month, D = L.lunar.day, H = L.hourZhi + 1, K = seq || 0;
    const upperSum = Y + M + D + K, lowerSum = upperSum + H;
    return {
      method: 'time', date,
      upper: (upperSum % 8) || 8,
      lower: (lowerSum % 8) || 8,
      dong: (lowerSum % 6) || 6,
      label: L.text,
      formula: `年${ZHI[L.yearZhi]}(${Y}) + 月(${M}) + 日(${D})${K ? ` + 序(${K})` : ''} = ${upperSum}，÷8 余 ${(upperSum % 8) || 8} → 上卦；`
        + `再加时${ZHI[L.hourZhi]}(${H}) = ${lowerSum}，÷8 余 ${(lowerSum % 8) || 8} → 下卦；÷6 余 ${(lowerSum % 6) || 6} → 动爻`
    };
  }

  // 报数起卦：上数定上卦，下数定下卦，两数之和加时辰数定动爻
  function castByNumber(a, b, date) {
    const L = lunarLabel(date);
    const hz = L ? L.hourZhi : hourZhiOf(date);
    const H = hz + 1, sum = a + b + H;
    return {
      method: 'num', date,
      upper: (a % 8) || 8,
      lower: (b % 8) || 8,
      dong: (sum % 6) || 6,
      label: `报数 ${a}、${b} · ${L ? L.text : ZHI[hz] + '时'}`,
      formula: `上数 ${a} ÷8 余 ${(a % 8) || 8} → 上卦；下数 ${b} ÷8 余 ${(b % 8) || 8} → 下卦；`
        + `${a} + ${b} + 时${ZHI[hz]}(${H}) = ${sum}，÷6 余 ${(sum % 6) || 6} → 动爻`
    };
  }

  function randInt(n) {
    if (window.crypto && crypto.getRandomValues) {
      const a = new Uint32Array(1);
      crypto.getRandomValues(a);
      return a[0] % n;
    }
    return Math.floor(Math.random() * n);
  }
  function castRandom() {
    return { method: 'random', date: new Date(), upper: randInt(8) + 1, lower: randInt(8) + 1, dong: randInt(6) + 1, label: '随机数起卦', formula: '' };
  }

  // 体用：动爻所在的经卦为「用」，另一经卦为「体」
  const SHENG = { mu: 'huo', huo: 'tu', tu: 'jin', jin: 'shui', shui: 'mu' };
  const KE = { mu: 'tu', tu: 'shui', shui: 'huo', huo: 'jin', jin: 'mu' };
  function tiYong(ti, yong) {
    const a = ti.wuxing, b = yong.wuxing;
    if (a === b) return { text: '体用比和', verdict: '吉，事易成', cls: 'good' };
    if (SHENG[b] === a) return { text: '用生体', verdict: '大吉，有进益之喜', cls: 'good' };
    if (KE[a] === b) return { text: '体克用', verdict: '吉，事可成但需费力', cls: 'good' };
    if (SHENG[a] === b) return { text: '体生用', verdict: '有耗损，付出多回报少', cls: 'warn' };
    return { text: '用克体', verdict: '不利，宜谨慎', cls: 'bad' };
  }

  const METHOD_NAME = { time: '时间起卦', num: '报数起卦', random: '随机起卦' };

  // =========================================================
  // 论体用：各卦对体的生克、月令旺衰、两卦对参
  // =========================================================

  // 某卦对体的关系：比和、生体、克体、体生、体克
  const REL = {
    bi:  { t: '比和', s: 1,   cls: 'good' },
    sh:  { t: '生体', s: 2,   cls: 'good' },
    tk:  { t: '体克', s: 0.5, cls: 'good' },
    xie: { t: '泄体', s: -1,  cls: 'warn' },
    ke:  { t: '克体', s: -2,  cls: 'bad' }
  };
  function relTo(ti, x) {
    const a = ti.wuxing, b = x.wuxing;
    if (a === b) return REL.bi;
    if (SHENG[b] === a) return REL.sh;
    if (KE[a] === b) return REL.tk;
    if (SHENG[a] === b) return REL.xie;
    return REL.ke;
  }
  // 月令：按节交月（立春起寅月），节气表外退回农历月
  const JIE_WX = { 立春: 'mu', 惊蛰: 'mu', 清明: 'tu', 立夏: 'huo', 芒种: 'huo', 小暑: 'tu',
    立秋: 'jin', 白露: 'jin', 寒露: 'tu', 立冬: 'shui', 大雪: 'shui', 小寒: 'tu' };
  const JIE_ZHI = { 立春: '寅', 惊蛰: '卯', 清明: '辰', 立夏: '巳', 芒种: '午', 小暑: '未', 立秋: '申', 白露: '酉', 寒露: '戌', 立冬: '亥', 大雪: '子', 小寒: '丑' };
  function monthLing(date) {
    const T = window.QM_JIEQI && window.QM_JIEQI.terms, ms = date.getTime();
    if (T && ms >= T[0].t && ms < T[T.length - 1].t) {
      let lo = 0, hi = T.length - 1;
      while (lo < hi) { const mid = (lo + hi + 1) >> 1; if (T[mid].t <= ms) lo = mid; else hi = mid - 1; }
      for (let k = lo; k >= 0; k--) if (JIE_WX[T[k].n]) return { wx: JIE_WX[T[k].n], zhi: JIE_ZHI[T[k].n] };
    }
    const L = lunarDate(date);
    if (!L) return null;
    const zhi = ZHI[(L.month + 1) % 12];
    return { wx: { 寅: 'mu', 卯: 'mu', 巳: 'huo', 午: 'huo', 申: 'jin', 酉: 'jin', 亥: 'shui', 子: 'shui' }[zhi] || 'tu', zhi };
  }
  function wangShuai(wx, ling) {
    if (wx === ling) return { t: '旺', s: 1, cls: 'good' };
    if (SHENG[ling] === wx) return { t: '相', s: 1, cls: 'good' };
    if (SHENG[wx] === ling) return { t: '休', s: 0, cls: 'warn' };
    if (KE[wx] === ling) return { t: '囚', s: -0.5, cls: 'warn' };
    return { t: '死', s: -1, cls: 'bad' };
  }

  // 不碰页面上的卦卡，只算一卦的本互变与体用
  function readCast(cast) {
    const upper = TRIGRAMS[cast.upper - 1], lower = TRIGRAMS[cast.lower - 1];
    const ben = [...lower.lines, ...upper.lines];
    const hu = [ben[1], ben[2], ben[3], ben[2], ben[3], ben[4]];
    const bian = ben.slice(); bian[cast.dong - 1] = 1 - bian[cast.dong - 1];
    const hex = lines => window.HEXAGRAMS.find(h => h.lines.every((v, i) => v === lines[i]));
    const low = cast.dong <= 3, ti = low ? upper : lower, yong = low ? lower : upper;
    const bianYong = trigramOf(low ? bian.slice(0, 3) : bian.slice(3));
    const huUp = trigramOf(hu.slice(3)), huLow = trigramOf(hu.slice(0, 3));
    const benH = hex(ben);
    return { cast, upper, lower, ti, yong, bianYong, huUp, huLow, benLines: ben, bianLines: bian,
      ben: benH, hu: hex(hu), bian: hex(bian), dongName: yaoName(benH, cast.dong - 1) };
  }

  const LEAN = [
    [2.5, '吉', 'good'], [1, '偏吉', 'good'], [-0.5, '平', 'warn'], [-2.5, '偏凶', 'bad'], [-Infinity, '凶', 'bad']
  ];
  // 本、互、变三卦同权：本看用卦、互看两经卦（取平均）、变看变出的用卦，各对体论生克；月令只作半分参考
  function judge(r, date) {
    const ty = tiYong(r.ti, r.yong);
    const rb = relTo(r.ti, r.yong), rv = relTo(r.ti, r.bianYong), ru = relTo(r.ti, r.huUp), rl = relTo(r.ti, r.huLow);
    const ling = monthLing(date), ws = ling ? wangShuai(r.ti.wuxing, ling.wx) : null;
    const rh = (ru.s + rl.s) / 2;
    const score = rb.s + rh + rv.s + (ws ? ws.s * 0.5 : 0);
    const lean = LEAN.find(x => score >= x[0]);
    return { ty, rb, rv, ru, rl, rh, ling, ws, score, lean: lean[1], cls: lean[2] };
  }

  const esc = t => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const wxName = t => `${t.name}${WX_LABEL[t.wuxing]}`;

  // 三卦各自的辞：本卦取动爻，变卦取变爻（同位），互卦无动爻取卦辞
  function ciOf(hex, idx) {
    const T = window.YAO_TEXT && window.YAO_TEXT[hex.name];
    if (!T) return null;
    if (idx == null) return T.gua ? ['卦辞', T.gua] : null;
    const y = T.yao[idx];
    return y ? [y[0], y[1]] : null;
  }
  const huCls = j => j.rh >= 1 ? 'good' : j.rh >= 0 ? 'warn' : j.rh <= -1.5 ? 'bad' : 'warn';
  const huText = j => j.ru === j.rl ? j.ru.t : `${j.ru.t}·${j.rl.t}`;
  // 三段：名、对体生克、辞
  function threeOf(r, j) {
    const d = r.cast.dong - 1;
    return [
      { k: '本', hex: r.ben, sk: `体${wxName(r.ti)} 用${wxName(r.yong)}`, rel: { t: j.ty.text, cls: j.ty.cls }, ci: ciOf(r.ben, d) },
      { k: '互', hex: r.hu, sk: `${wxName(r.huUp)}、${wxName(r.huLow)}`, rel: { t: huText(j), cls: huCls(j) }, ci: ciOf(r.hu, null) },
      { k: '变', hex: r.bian, sk: `变出${wxName(r.bianYong)}`, rel: j.rv, ci: ciOf(r.bian, d) }
    ];
  }

  function pairVerdict(d, names) {
    const [a, b] = d.map(x => x.j.score), diff = a - b;
    if (Math.abs(diff) < 1.5) return { t: `两卦相近，${names[0]}${d[0].j.lean}、${names[1]}${d[1].j.lean}，宜看动爻爻辞再定`, cls: 'warn' };
    const w = diff > 0 ? 0 : 1;
    return { t: `${names[w]}较顺（${names[w]}${d[w].j.lean}，${names[1 - w]}${d[1 - w].j.lean}）`, cls: d[w].j.cls === 'bad' ? 'warn' : 'good' };
  }

  // =========================================================
  // 盘面：本、互、变三柱并列，每柱自上而下是卦名、上卦、六爻、下卦，柱下是辞
  // 只读 readCast 与 judge 的结果，这里不算卦
  // =========================================================

  const $ = id => document.getElementById(id);
  const TYPES = ['ben', 'hu', 'bian'], ZI = { ben: '本', hu: '互', bian: '变' };
  const PRESETS = [['做', '不做'], ['A', 'B']];
  METHOD_NAME.pick = '自选';
  let mode = 'one', method = 'time', when = null;
  let sides = [];                       // [{ cast, r, j, sel: { ben, hu, bian } }]；sel 是正在读的爻位（0–5），读卦辞为 null
  let cur = { i: 0, type: 'ben' };      // 手机上摊开的那一条辞，「详解」也跟着它
  let names = PRESETS[0].slice();
  const pairNames = () => names.map((n, i) => n.trim() || PRESETS[1][i]);
  const textOf = hex => (window.YAO_TEXT && window.YAO_TEXT[hex.name]) || { gua: '', yao: [] };

  // 泽风大过：象小名大；八纯卦（乾为天）名在前、象在后
  function nameHTML(hex) {
    const n = hex.name, s = hex.short;
    return n.startsWith(s) ? `${s}<small>${n.slice(s.length)}</small>` : `<small>${n.slice(0, -s.length)}</small>${s}`;
  }
  // 经卦旁注：左边是什么，右边对体如何
  const triHTML = (pos, t, role, rel) => `<div class="tri ${pos}${role === '体' ? ' ti' : ''}"><b>${wxName(t)}</b><span>${role ? `<i>${role}</i>` : ''}${rel ? `<em class="${rel.cls}">${rel.t}</em>` : ''}</span></div>`;

  function colHTML(s, i, type) {
    const { r, j } = s, hex = r[type], d = r.cast.dong - 1, tiUp = d < 3;     // 动在下卦则上卦为体
    const tri = {
      ben: up => up === tiUp ? [r.ti, '体'] : [r.yong, '用', j.rb],
      hu: up => up ? [r.huUp, '', j.ru] : [r.huLow, '', j.rl],
      bian: up => up === tiUp ? [r.ti, '体'] : [r.bianYong, '', j.rv]
    }[type];
    const rows = [5, 4, 3, 2, 1, 0].map(k => {
      const dong = type !== 'hu' && k === d, ti = type !== 'hu' && (k > 2) === tiUp, nm = yaoName(hex, k);
      return `<button type="button" class="yao-row${ti ? ' ti' : ''}${dong ? ' dong' : ''}" data-idx="${k}" aria-label="${hex.short}${nm}${dong ? (type === 'bian' ? '，变爻' : '，动爻') : ''}"><i class="yao-label">${nm}</i><span class="yao-line ${hex.lines[k] ? 'yang' : 'yin'}">${dong && type === 'ben' ? '<i class="mk"></i>' : ''}</span></button>`;
    }).join('');
    return `<article class="gua-card ${type}" data-i="${i}" data-card="${type}">
      <button type="button" class="gua-name"><i>${ZI[type]}</i><span class="matched-name ok">${nameHTML(hex)}</span></button>
      ${triHTML('up', ...tri(true))}
      <div class="yao-viz">${rows}</div>
      ${triHTML('lo', ...tri(false))}
    </article>`;
  }

  // 一条辞：左边标目，右边经文、白话；读爻辞时末行带上卦辞
  function ciHTML(s, type) {
    const hex = s.r[type], k = s.sel[type], T = textOf(hex), y = k == null ? null : T.yao[k];
    const dong = type !== 'hu' && k === s.cast.dong - 1;
    const head = (t, jing, bai) => `<h2${dong ? ' class="dong"' : ''}><i>${ZI[type]}</i>${t}</h2><div><p class="jing">${jing}</p>${bai ? `<p class="bai">${bai}</p>` : ''}</div>`;
    const more = (t, x, note) => `<h3>${t}</h3><p class="more">${x}${note ? `<span>${note}</span>` : ''}</p>`;
    if (k == null) return head('卦辞', T.gua, hex.meaning) + (T.extra ? more(...T.extra) : '');
    return (y ? head(y[0], y[1], y[2]) : head(yaoName(hex, k), '（此爻暂无数据）')) + more('卦辞', T.gua);
  }

  const sideHead = (s, i) => `<header class="side" data-i="${i}"><input type="text" class="nm" maxlength="12" value="${esc(names[i])}" aria-label="第${i ? '二' : '一'}个选项"><b class="${s.j.cls}">${s.j.lean}</b>${s.j.ws ? `<span>体${s.j.ws.t}</span>` : ''}</header>`;

  function render() {
    const two = mode === 'pair', pan = $('pan');
    pan.classList.toggle('pair', two);
    pan.innerHTML = sides.map((s, i) => (two ? sideHead(s, i) : '') + TYPES.map(t => colHTML(s, i, t)).join('')
      + TYPES.map(t => `<section class="ci" data-i="${i}" data-card="${t}">${ciHTML(s, t)}</section>`).join('')).join('');
    mark();
    say();
  }

  // 每柱原本该读的那一条：本卦动爻、变卦变爻、互卦卦辞
  const home = (cast, type) => type === 'hu' ? null : cast.dong - 1;

  // 点开别的爻才标出来，原本那一条不标；另记下摊开的是哪一条
  function mark() {
    const pan = $('pan');
    pan.querySelectorAll('.gua-card').forEach(el => {
      const s = sides[el.dataset.i], type = el.dataset.card, k = s.sel[type], away = k !== home(s.cast, type);
      const set = (b, on) => { b.classList.toggle('active', on && away); b.setAttribute('aria-pressed', on); };
      set(el.querySelector('.gua-name'), k == null);
      el.querySelectorAll('.yao-row').forEach(b => set(b, +b.dataset.idx === k));
    });
    pan.querySelectorAll('[data-i]').forEach(el => {
      const on = +el.dataset.i === cur.i;
      el.classList.toggle('on', on);
      el.classList.toggle('cur', on && el.dataset.card === cur.type);
    });
    detail();
  }

  function pick(i, type, k) {
    cur = { i, type };
    if (k !== undefined) {
      sides[i].sel[type] = k;
      $('pan').querySelector(`.ci[data-i="${i}"][data-card="${type}"]`).innerHTML = ciHTML(sides[i], type);
    }
    mark();
  }

  // 盘头两句：哪一刻、什么月令；体用如何
  function say() {
    const { cast, j } = sides[0], two = mode === 'pair', L = lunarLabel(cast.date);
    const [y, d, h] = L ? L.text.split(' ') : ['', '', ZHI[hourZhiOf(cast.date)] + '时'];
    hourLabel(h);
    $('when').textContent = [y + d + (method === 'time' || method === 'num' ? '' : h), j.ling ? `${j.ling.zhi}月${WX_LABEL[j.ling.wx]}${two || !j.ws ? '' : '，体' + j.ws.t}` : ''].filter(Boolean).join(' · ');
    // 两边各自的吉凶写在行首，这里只说哪边顺
    const [key, rest] = two ? [pairVerdict(sides, pairNames()).t.split(/[（，]/)[0], ''] : [j.ty.text, j.ty.verdict];
    $('duan').innerHTML = `<strong>${esc(key)}</strong> ${rest}`;
    const shu = sides.map((s, i) => s.cast.formula ? (two ? pairNames()[i] + '：' : '') + s.cast.formula : '').filter(Boolean);
    $('shu').innerHTML = shu.map(t => `<span>${esc(t)}</span>`).join('');
    Fabao.sum((two ? '二选一 · ' : '') + { time: '时间', num: '报数 ' + nums().join('、'), random: '随机', pick: '自选' }[method] + ' · ' + Fabao.fmt(cast.date));
  }

  // 原资料长篇解读（体积较大，首次需要时再加载）
  let detailData = null, detailPromise = null;
  function loadDetail() {
    if (!detailPromise) {
      detailPromise = fetch('data/yao_detail.json')
        .then(r => r.ok ? r.json() : {})
        .catch(() => ({}))
        .then(d => (detailData = d || {}));
    }
    return detailPromise;
  }
  // 详解跟着正在读的那一爻走；读卦辞时没有这一项
  function detail() {
    const box = $('xiang'), s = sides[cur.i], hex = s.r[cur.type], k = s.sel[cur.type];
    box.hidden = k == null;
    if (k == null) return;
    const t = `${hex.short} ${yaoName(hex, k)}`, body = box.querySelector('div');
    box.querySelector('small').textContent = t;
    if (!box.open || body.dataset.of === t) return;
    body.dataset.of = t;
    if (!detailData) body.textContent = '';
    loadDetail().then(d => {
      if (body.dataset.of !== t) return;
      const txt = (d[hex.name] && d[hex.name][k]) || '（原资料缺少此爻的详解）';
      body.innerHTML = txt.split(/\n+/).filter(x => x.trim()).map(x => `<p>${esc(x.trim())}</p>`).join('');
    });
  }

  // =========================================================
  // 文字：复制、笔记模板、问 AI、分享图
  // =========================================================

  // 一卦记成一条，字句与旧版卦例相同
  const tiyong = ({ r, j }) => `体 ${r.ti.name}${WX_LABEL[r.ti.wuxing]} · 用 ${r.yong.name}${WX_LABEL[r.yong.wuxing]} — ${j.ty.text}，${j.ty.verdict}`;

  function plainText() {
    const two = mode === 'pair', c = sides[0].cast, L = lunarLabel(c.date), N = pairNames();
    const out = [`梅花${two ? '二选一' : ''} · ${Fabao.fmt(c.date)} 周${'日一二三四五六'[c.date.getDay()]}${L ? ' 农历' + L.text.replace(/ /g, '') : ''}`];
    if (!sides.some(s => s.cast.formula)) out.push(METHOD_NAME[c.method]);
    sides.forEach((s, i) => {
      const { r, j } = s;
      if (two) out.push('', `${N[i]}　${j.lean}`);
      if (s.cast.formula) out.push(`${METHOD_NAME[c.method]}　${s.cast.formula}`);
      threeOf(r, j).forEach(b => {
        out.push(`${b.k}　${b.hex.name}${b.k === '本' ? `　${r.dongName}动` : ''}　${b.sk}，${b.rel.t}`);
        if (b.ci) out.push(`　　${b.ci[0]}：${b.ci[1]}`);
      });
      if (j.ws) out.push(`令　${j.ling.zhi}月${WX_LABEL[j.ling.wx]}，体${j.ws.t}`);
    });
    out.push(...(two ? ['', '对参　' + pairVerdict(sides, N).t] : [`断　${sides[0].j.ty.text}，${sides[0].j.ty.verdict}`]));
    return out.join('\n');
  }

  // 笔记模板：与奇门判例同一格式，贴进 Obsidian
  const NOTE_TAIL = ['', '### 所问', '', '### 断', '', '#卜部/梅花卦例', ''];
  function noteText() {
    if (mode === 'pair') return pairNote() + '\n' + NOTE_TAIL.join('\n');
    const { cast, r } = sides[0];
    return [`## 梅花卦例 · ${Fabao.fmt(cast.date)}`, '',
      `- **起法**：${METHOD_NAME[cast.method]}${cast.label ? `（${cast.label}）` : ''}`,
      `- **卦**：${r.ben.name} 之 ${r.bian.name} · ${r.dongName}动 · 互 ${r.hu.name}`,
      `- **体用**：${tiyong(sides[0])}`, ...NOTE_TAIL].join('\n');
  }
  function pairNote() {
    const N = pairNames(), c0 = sides[0].cast;
    const L = [`## 梅花二选一 · ${Fabao.fmt(c0.date)}`, '', `- **起法**：${METHOD_NAME[c0.method]}，两事各起一卦`];
    sides.forEach(({ r, j }, i) => {
      L.push('', `### ${N[i]}`, '');
      L.push(`- **卦**：${r.ben.name} 之 ${r.bian.name} · ${r.dongName}动 · 互 ${r.hu.name}`);
      if (r.cast.formula) L.push(`- **数**：${r.cast.formula}`);
      threeOf(r, j).forEach(b => {
        L.push(`- **${b.k}卦 ${b.hex.name}**：${b.sk}，${b.rel.t}${b.k === '本' ? `（${j.ty.verdict}）` : ''}`);
        if (b.ci) L.push(`  - ${b.ci[0]}：${b.ci[1]}`);
      });
      if (j.ws) L.push(`- **月令**：${j.ling.zhi}月${WX_LABEL[j.ling.wx]}，体${j.ws.t}`);
      L.push(`- **合看**：${j.lean}`);
    });
    L.push('', `- **对参**：${pairVerdict(sides, N).t}`);
    return L.join('\n');
  }

  // 分享图：一卦以「本 之 变」为题；二选一以两边为题
  function shareCard() {
    const s = sides[0], { r, j, cast } = s, T = textOf(r.ben), N = pairNames(), url = link(true);
    const meta = `${METHOD_NAME[cast.method]} ${(lunarLabel(cast.date) || {}).text || Fabao.fmt(cast.date)}`;
    if (mode === 'pair') return { title: N.join(' / '), key: pairVerdict(sides, N).t, meta, url,
      lines: [].concat(...sides.map((x, i) => [[N[i], `${x.r.ben.name} 之 ${x.r.bian.name}，互${x.r.hu.short}，${x.j.ty.text}，${x.j.lean}`], ...threeOf(x.r, x.j).filter(b => b.k === '本' && b.ci).map(b => ['动爻', `${b.ci[0]}　${b.ci[1]}`])])) };
    return { title: `${r.ben.name} 之 ${r.bian.name}`, key: tiyong(s), meta, url, lines: [['卦辞', T.gua], ...threeOf(r, j).filter(b => b.ci).map(b => b.k === '互' ? ['互卦', `${b.hex.name}　${b.ci[1]}`] : [b.k === '本' ? '动爻' : '变爻', b.ci.join('　')])] };
  }

  window.Meihua = { text: plainText, note: noteText, card: shareCard, isPair: () => mode === 'pair' };

  // =========================================================
  // 控件：改了就起，随机要按「起卦」；起法、报数、随机所得都记在网址里，刷新不丢
  // =========================================================

  const KEYS = { mode: 'meihua.mode', method: 'meihua.method', names: 'meihua.pair' };
  const save = (k, v) => { try { localStorage.setItem(KEYS[k], v); } catch (e) { /* 无痕模式 */ } };
  const load = k => { try { return localStorage.getItem(KEYS[k]); } catch (e) { return null; } };
  let hourLabel = () => {}, pinned = false;      // pinned：时刻是指定的，不是「此刻」

  const count = () => mode === 'pair' ? 2 : 1;
  const nums = () => ['numA', 'numB', 'numC', 'numD'].slice(0, count() * 2).map(id => parseInt($(id).value, 10));
  const picks = () => [0, 1].slice(0, count()).map(i => ['U', 'L', 'D'].map(p => +$('pick' + p + i).value));
  // 自选与从网址找回的随机：卦数、动爻现成，不必再起
  const given = (m, [upper, lower, dong], date) => ({ method: m, date, upper, lower, dong, label: m === 'random' ? '随机数起卦' : '', formula: '' });

  function cast() {
    const two = mode === 'pair';
    if (method === 'num') {
      const v = nums();
      if (!v.every(x => x > 0)) return wait(true);
      return show(two ? [castByNumber(v[0], v[1], when), castByNumber(v[2], v[3], when)] : [castByNumber(v[0], v[1], when)]);
    }
    if (method === 'pick') return show(picks().map(p => given('pick', p, when)));
    if (method === 'random') return show(two ? [castRandom(), castRandom()] : [castRandom()]);
    const L = two ? [castByTime(when, 1), castByTime(when, 2)] : [castByTime(when)];
    show(L.map(c => c || castRandom()));         // 浏览器不支持农历时退回随机
  }
  function show(casts) {
    sides = casts.map(c => { const r = readCast(c), sel = {}; TYPES.forEach(t => { sel[t] = home(c, t); }); return { cast: c, r, j: judge(r, c.date), sel }; });
    cur = { i: Math.min(cur.i, sides.length - 1), type: 'ben' };
    wait(false);
    render();
    try { history.replaceState(null, '', link()); } catch (e) { /* 本地直接开文件 */ }
  }
  // 报数还没报齐：旧盘压暗，免得当成新盘
  function wait(on) {
    $('mh').classList.toggle('wait', on);
    document.querySelectorAll('#mh .fb-pf button, #copyBtn').forEach(b => { b.disabled = on; });
    if (on) Fabao.sum((mode === 'pair' ? '二选一 · ' : '') + '报数');
  }

  // 这一盘的网址：?m=num&g=12-34（报数）、?m=random&g=2-5-3（上、下、动）、pair=1、t=时刻。时间起卦而没改过时刻的不带 t，刷新仍是此刻
  function link(full) {
    const q = new URLSearchParams(location.search), set = (k, v) => v ? q.set(k, v) : q.delete(k);
    set('m', method === 'time' ? '' : method);
    set('g', method === 'time' ? '' : (method === 'num' ? nums() : [].concat(...sides.map(s => [s.cast.upper, s.cast.lower, s.cast.dong]))).join('-'));
    set('pair', mode === 'pair' ? '1' : '');
    set('t', full || pinned || method !== 'time' ? Fabao.toLocalInput(sides[0].cast.date) : '');
    const s = q.toString().replace(/%3A/g, ':');
    return location.pathname + (s ? '?' + s : '') + location.hash;
  }

  // 按一卦或二选一、按起法，露出该露的控件
  function fit() {
    document.querySelectorAll('[data-for]').forEach(el => { el.hidden = !el.dataset.for.split(' ').includes(method); });
    document.querySelectorAll('[data-two]').forEach(el => { el.hidden = mode !== 'pair'; });
    $('modeSeg').querySelectorAll('button').forEach(b => b.classList.toggle('on', b.dataset.mode === mode));
    $('methodSeg').querySelectorAll('button').forEach(b => b.classList.toggle('on', b.dataset.m === method));
    document.body.dataset.mode = mode; $('mh').dataset.m = method;
    // 实心紫一屏一个：随机给「起卦」，其余给「复制」
    $('copyBtn').classList.toggle('primary', method !== 'random');
    naming();
  }
  function naming() {
    const N = pairNames();
    document.querySelectorAll('[data-name]').forEach(el => { el.textContent = N[+el.dataset.name]; });
    $('pairPreset').textContent = names[0] === PRESETS[1][0] && names[1] === PRESETS[1][1] ? '做 / 不做' : 'A / B';
  }
  function rename(list) {
    names = list;
    save('names', JSON.stringify(names));
    naming();
    if (sides.length) say();
  }

  // 网址里记着的一局：格式不对就当没有
  function restore(q) {
    const m = q.get('m'), g = (q.get('g') || '').split('-').map(Number), n = count();
    if (m === 'num' && g.length === n * 2 && g.every(x => Number.isInteger(x) && x > 0)) {
      ['numA', 'numB', 'numC', 'numD'].slice(0, g.length).forEach((id, i) => { $(id).value = g[i]; });
      return m;
    }
    const triples = [0, 1].slice(0, n).map(i => g.slice(i * 3, i * 3 + 3));
    if ((m !== 'random' && m !== 'pick') || g.length !== n * 3 || !triples.every(p => p.every((x, k) => Number.isInteger(x) && x >= 1 && x <= (k < 2 ? 8 : 6)))) return null;
    if (m === 'pick') setPicks(triples);
    return { m, casts: triples.map(p => given(m, p, when)) };
  }
  const setPicks = L => L.forEach((p, i) => ['U', 'L', 'D'].forEach((k, x) => { $('pick' + k + i).value = p[x]; }));

  function init() {
    const dt = $('dtInput');
    // 自选：上卦、下卦、动爻三格，按先天数排
    [0, 1].forEach(i => {
      ['U', 'L'].forEach(k => { $('pick' + k + i).innerHTML = TRIGRAMS.map((t, x) => `<option value="${x + 1}">${t.element} ${t.name}</option>`).join(''); });
      $('pickD' + i).innerHTML = YAO_LABELS.map((t, x) => `<option value="${x + 1}">${t}爻</option>`).join('');
      ['U', 'L', 'D'].forEach(k => $('pick' + k + i).addEventListener('change', cast));
    });
    try { const n = JSON.parse(load('names')); if (Array.isArray(n) && n.length === 2) names = n.map(String); } catch (e) { /* 记坏了就当没记 */ }

    when = Fabao.bindWhen(dt, $('nowBtn'), (d, isNow) => { when = d; pinned = !isNow; cast(); });
    pinned = !!Fabao.linkedTime();
    hourLabel = Fabao.stepper($('step'), n => {
      when = new Date(when.getTime() + n * 7200e3); pinned = true;
      dt.value = Fabao.toLocalInput(when);
      cast();
    });

    // 网址上写着的算数（文章卦印、奇门都用 ?t= 链进来，要的是那一刻的一卦）；光着进来才照上回的习惯
    const q = new URLSearchParams(location.search), bare = !q.has('t') && !q.has('m') && !q.has('pair');
    mode = q.get('pair') === '1' || (bare && load('mode') === 'pair') ? 'pair' : 'one';
    const back = restore(q);
    method = back ? back.m || back : bare && load('method') === 'random' ? 'random' : 'time';
    fit();
    if (back && back.casts) show(back.casts); else cast();
    // 随机记着的是它自己的时刻，输入框仍是此刻，换到别的起法才不会带过去
    if (method === 'random') { when = new Date(); when.setSeconds(0, 0); dt.value = Fabao.toLocalInput(when); pinned = false; }

    // 换到自选，先填上眼前这一卦，接着改就是；换到报数，光标落在头一个空格
    const both = () => [0, 1].map(i => { const c = (sides[i] || sides[0]).cast; return [c.upper, c.lower, c.dong]; });
    const turn = () => {
      if (method === 'pick') setPicks(both());
      fit();
      cast();
      const el = method === 'num' && ['numA', 'numB', 'numC', 'numD'].slice(0, count() * 2).map($).find(x => !(parseInt(x.value, 10) > 0));
      if (el) el.focus();
    };
    $('modeSeg').addEventListener('click', e => {
      const b = e.target.closest('button');
      if (b && b.dataset.mode !== mode) { mode = b.dataset.mode; save('mode', mode); turn(); }
    });
    $('methodSeg').addEventListener('click', e => {
      const b = e.target.closest('button');
      if (!b || b.dataset.m === method) return;
      method = b.dataset.m; save('method', method); turn();
      if (method === 'random') Fabao.openFold(false);      // 没有要填的，手机上直接看盘
    });
    ['numA', 'numB', 'numC', 'numD'].forEach(id => {
      $(id).addEventListener('input', cast);
      $(id).addEventListener('keydown', e => { if (e.key === 'Enter' && nums().every(x => x > 0)) { e.target.blur(); Fabao.openFold(false); } });
    });
    $('castBtn').addEventListener('click', cast);
    $('pairPreset').addEventListener('click', () => { rename(PRESETS[$('pairPreset').textContent === 'A / B' ? 1 : 0].slice()); render(); });

    const pan = $('pan');
    pan.addEventListener('click', e => {
      const el = e.target.closest('[data-i]');
      if (!el || e.target.closest('input')) return;
      const i = +el.dataset.i, type = el.dataset.card || cur.type, row = e.target.closest('.yao-row');
      if (row) pick(i, type, +row.dataset.idx);
      else if (e.target.closest('.gua-name')) pick(i, type, null);
      else pick(i, type);
    });
    pan.addEventListener('input', e => {
      if (!e.target.matches('.nm')) return;
      const L = names.slice(); L[+e.target.closest('[data-i]').dataset.i] = e.target.value; rename(L);
    });
    pan.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.matches('.nm')) e.target.blur(); });
    $('xiang').addEventListener('toggle', detail);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
