// =========================================================
// 梅花 · 起卦排盘（外框见 /fabao/fabao.js）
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

  // =========================================================
  // 三卦卡片：上下卦选择、爻线、爻辞
  // =========================================================

  const YAO_LABELS = ['初', '二', '三', '四', '五', '上'];
  const WX_LABEL = { mu: '木', huo: '火', tu: '土', jin: '金', shui: '水' };
  const state = {}; // state[type] = { upper, lower, hexagram, dong }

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

  function findHexagram(upper, lower) {
    if (!upper || !lower) return null;
    // 六爻: 从初爻到上爻 = lower.lines(3) + upper.lines(3)
    const lines = [...lower.lines, ...upper.lines];
    return window.HEXAGRAMS.find(h => h.lines.length === 6 && h.lines.every((v, i) => v === lines[i]));
  }
  function trigramOf(lines) {
    return TRIGRAMS.find(t => t.lines.every((v, i) => v === lines[i]));
  }
  function yaoName(hex, idx) {
    const n = hex.lines[idx] ? '九' : '六';
    return idx === 0 ? '初' + n : idx === 5 ? '上' + n : n + YAO_LABELS[idx];
  }

  function renderTriGlyph(lines) {
    // lines: [初,二,三] 从下到上 — render top-to-bottom
    return [...lines].reverse().map(v => `<span class="line ${v ? '' : 'broken'}"></span>`).join('');
  }

  function renderTriPickers(type) {
    const card = document.querySelector(`[data-card="${type}"]`);
    const wrap = card.querySelector('.tri-pickers');
    wrap.innerHTML = `
      <div class="tri-picker" data-pos="upper">
        <span class="tri-picker-label">上卦</span>
        ${buildPickerButton()}
        ${buildPickerMenu()}
      </div>
      <div class="tri-picker" data-pos="lower">
        <span class="tri-picker-label">下卦</span>
        ${buildPickerButton()}
        ${buildPickerMenu()}
      </div>
    `;

    wrap.querySelectorAll('.tri-picker').forEach(picker => {
      const pos = picker.dataset.pos;
      const btn = picker.querySelector('.tri-button');
      const menu = picker.querySelector('.tri-menu');

      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        document.querySelectorAll('.tri-menu.open').forEach(m => { if (m !== menu) m.classList.remove('open'); });
        menu.classList.toggle('open');
      });

      menu.querySelectorAll('.tri-option').forEach((opt, i) => {
        opt.addEventListener('click', () => {
          // 手动改卦后，原来起卦得到的动爻不再适用
          state[type].dong = null;
          setTrigram(type, pos, TRIGRAMS[i]);
          updateHexagram(type);
          menu.classList.remove('open');
          markManual();
        });
      });
    });

    state[type] = { upper: null, lower: null, hexagram: null, dong: null };
  }

  const EMPTY_BUTTON_INNER = `
        <span class="tri-empty">未选</span>
        <svg class="chevron" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M6 9l6 6 6-6"/></svg>
  `;
  function buildPickerButton() {
    return `<button class="tri-button" type="button">${EMPTY_BUTTON_INNER}</button>`;
  }
  function buildPickerMenu() {
    return `
      <div class="tri-menu">
        ${TRIGRAMS.map(t => `
          <button class="tri-option" type="button">
            <span class="g">${renderTriGlyph(t.lines)}</span>
            <span class="nm">
              <span class="ch">${t.name}</span>
              <span class="sub">${t.element}</span>
            </span>
          </button>
        `).join('')}
      </div>
    `;
  }

  function setTrigram(type, pos, trigram) {
    const card = document.querySelector(`[data-card="${type}"]`);
    const picker = card.querySelector(`.tri-picker[data-pos="${pos}"]`);
    const btn = picker.querySelector('.tri-button');
    if (!trigram) {
      btn.innerHTML = EMPTY_BUTTON_INNER;
      btn.classList.remove('filled');
    } else {
      btn.innerHTML = `
        <span class="tri-name">${trigram.name}<span style="font-size:12px;color:var(--ink-4);margin-left:6px;letter-spacing:1px">${trigram.element}</span></span>
        <span style="font-size:20px;color:var(--c);line-height:1;font-family:var(--font-serif)">${trigram.symbol}</span>
      `;
      btn.classList.add('filled');
    }
    picker.querySelectorAll('.tri-option').forEach((opt, i) => opt.classList.toggle('selected', TRIGRAMS[i] === trigram));
    state[type][pos] = trigram;
  }

  function updateHexagram(type) {
    const card = document.querySelector(`[data-card="${type}"]`);
    const matchLbl = card.querySelector('.matched-name');
    const viz = card.querySelector('.yao-viz');
    const body = card.querySelector('.card-body');
    const s = state[type];

    if (!s.upper || !s.lower) {
      s.hexagram = null;
      matchLbl.textContent = s.upper || s.lower ? '请继续选择…' : '';
      matchLbl.classList.remove('ok', 'err');
      viz.classList.remove('ready');
      viz.innerHTML = '';
      body.innerHTML = `<div class="placeholder"><span class="dot-sep"></span>请选择上卦<br>与下卦<span class="dot-sep"></span></div>`;
      return;
    }

    const hex = findHexagram(s.upper, s.lower);
    if (!hex) {
      matchLbl.textContent = '未找到';
      matchLbl.classList.add('err');
      return;
    }

    s.hexagram = hex;
    matchLbl.textContent = '✓ ' + hex.name;
    matchLbl.classList.remove('err');
    matchLbl.classList.add('ok');

    renderYaoLines(type, hex);
    viz.classList.add('ready');

    if (s.dong) {
      viz.querySelector(`.yao-row[data-idx="${s.dong - 1}"]`).classList.add('active');
      showYao(type, hex, s.dong - 1, body);
    } else {
      body.innerHTML = `
        ${renderGuaIntro(hex)}
        <div class="placeholder">
          <span class="dot-sep"></span>
          点击上方爻线<br>查看爻辞
          <span class="dot-sep"></span>
        </div>
      `;
    }
  }

  function renderGuaIntro(hex) {
    const t = window.YAO_TEXT && window.YAO_TEXT[hex.name];
    let html = '<div class="gua-meaning">';
    if (t && t.gua) html += `<div class="gua-ci"><span class="tag">卦辞</span>${t.gua}</div>`;
    if (hex.meaning) html += `<div>${hex.meaning}</div>`;
    if (t && t.extra) html += `<div class="gua-extra"><span class="tag">${t.extra[0]}</span>${t.extra[1]}<div class="gua-extra-note">${t.extra[2]}</div></div>`;
    return html + '</div>';
  }

  function renderYaoLines(type, hex) {
    const card = document.querySelector(`[data-card="${type}"]`);
    const viz = card.querySelector('.yao-viz');
    const body = card.querySelector('.card-body');
    const dong = state[type].dong;
    viz.innerHTML = hex.lines.map((v, i) => `
      <div class="yao-row${dong === i + 1 ? ' dong' : ''}" data-idx="${i}" style="--i:${5 - i}">
        <span class="yao-label">${YAO_LABELS[i]}</span>
        <span class="yao-line ${v ? 'yang' : 'yin'}"></span>
        <span class="yao-mark" title="${dong === i + 1 ? (type === 'bian' ? '此爻由动爻变来' : '动爻') : ''}">${dong === i + 1 ? (type === 'bian' ? '变' : (v ? '○' : '×')) : ''}</span>
      </div>
    `).join('');
    viz.querySelectorAll('.yao-row').forEach(row => {
      row.addEventListener('click', () => {
        viz.querySelectorAll('.yao-row').forEach(r => r.classList.toggle('active', r === row));
        showYao(type, hex, parseInt(row.dataset.idx), body);
      });
    });
  }

  function showYao(type, hex, idx, bodyEl) {
    const t = window.YAO_TEXT && window.YAO_TEXT[hex.name];
    const row = t ? t.yao[idx] : null;
    const isDong = state[type].dong === idx + 1;
    const title = row ? row[0] : yaoName(hex, idx);
    bodyEl.innerHTML = `
      ${renderGuaIntro(hex)}
      <div class="yao-title">${hex.short}卦 · ${title}${isDong ? `<span class="dong-tag">${type === 'bian' ? '变爻' : '动爻'}</span>` : ''}</div>
      ${row ? `
        <div class="yao-yuanwen">${row[1]}</div>
        <div class="yao-sub">白话解读</div>
        <div class="yao-text">${row[2]}</div>
      ` : '<div class="yao-text">（此爻暂无数据）</div>'}
      <details class="yao-detail">
        <summary>原资料详解</summary>
        <div class="yao-detail-body">加载中…</div>
      </details>
    `;
    const det = bodyEl.querySelector('.yao-detail');
    det.addEventListener('toggle', () => {
      if (!det.open) return;
      loadDetail().then(d => {
        const arr = d[hex.name];
        const txt = arr && arr[idx];
        det.querySelector('.yao-detail-body').textContent = txt || '（原资料缺少此爻的详解）';
      });
    });
  }

  // =========================================================
  // 起卦：时间起卦（年月日时）/ 随机起卦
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
  let lastCast = null;

  function applyCast(cast, fromPair) {
    const upper = TRIGRAMS[cast.upper - 1], lower = TRIGRAMS[cast.lower - 1];
    const benLines = [...lower.lines, ...upper.lines];
    const huLines = [benLines[1], benLines[2], benLines[3], benLines[2], benLines[3], benLines[4]];
    const bianLines = benLines.slice();
    bianLines[cast.dong - 1] = 1 - bianLines[cast.dong - 1];

    const fill = (type, lines, dong) => {
      state[type].dong = dong;
      setTrigram(type, 'upper', trigramOf(lines.slice(3)));
      setTrigram(type, 'lower', trigramOf(lines.slice(0, 3)));
      updateHexagram(type);
    };
    fill('ben', benLines, cast.dong);
    fill('hu', huLines, null);
    fill('bian', bianLines, cast.dong);

    const yong = cast.dong <= 3 ? lower : upper;
    const ti = cast.dong <= 3 ? upper : lower;
    const ty = tiYong(ti, yong);
    const ben = state.ben.hexagram, bian = state.bian.hexagram, hu = state.hu.hexagram;

    lastCast = Object.assign({}, cast, {
      ben: ben.name, bian: bian.name, hu: hu.name,
      dongName: yaoName(ben, cast.dong - 1),
      tiyong: `体 ${ti.name}${WX_LABEL[ti.wuxing]} · 用 ${yong.name}${WX_LABEL[yong.wuxing]} — ${ty.text}，${ty.verdict}`,
      manual: false
    });

    if (fromPair) return;          // 二选一：上方信息栏写的是两卦对参
    const info = document.getElementById('qiguaInfo');
    info.innerHTML = `
      <div class="fb-when">
        <span class="fb-tag">${METHOD_NAME[cast.method]}</span>
        <span>${cast.label}</span>
      </div>
      <div class="fb-key">
        <strong>${ben.name}</strong> 之 <strong>${bian.name}</strong>
        <span class="sep">·</span>${lastCast.dongName}动
        <span class="sep">·</span>互 ${hu.name}
      </div>
      <div class="fb-note ${ty.cls}">${lastCast.tiyong}</div>
      ${cast.formula ? `<div class="fb-fine">${cast.formula}</div>` : ''}
    `;
  }

  function markManual() {
    const info = document.getElementById('qiguaInfo');
    if (lastCast && !lastCast.manual && !document.body.classList.contains('pair-mode')) {
      lastCast.manual = true;
      const note = document.createElement('div');
      note.className = 'fb-fine';
      note.textContent = '（已手动调整卦象，上面的起卦结果仅供参考）';
      info.appendChild(note);
    }
  }

  function clearAll() {
    ['ben', 'hu', 'bian'].forEach(type => {
      state[type].dong = null;
      setTrigram(type, 'upper', null);
      setTrigram(type, 'lower', null);
      updateHexagram(type);
    });
    lastCast = null;
    document.getElementById('qiguaInfo').innerHTML = '<div class="fb-note">已清空。可在下方自选上下卦，或重新起卦。</div>';
  }

  // 卦例：与奇门判例同一格式，便于贴进笔记
  function caseMarkdown() {
    const name = t => state[t].hexagram ? state[t].hexagram.name : '—';
    const when = lastCast ? Fabao.fmt(lastCast.date) : Fabao.fmt(new Date());
    const lines = [`## 梅花卦例 · ${when}`, ''];
    if (lastCast) {
      lines.push(`- **起法**：${METHOD_NAME[lastCast.method]}（${lastCast.label}）`);
      lines.push(`- **卦**：${lastCast.ben} 之 ${lastCast.bian} · ${lastCast.dongName}动 · 互 ${lastCast.hu}`);
      lines.push(`- **体用**：${lastCast.tiyong}`);
      if (lastCast.manual) lines.push(`- **手动调整后**：本 ${name('ben')} · 互 ${name('hu')} · 变 ${name('bian')}`);
    } else {
      lines.push(`- **卦**：本 ${name('ben')} · 互 ${name('hu')} · 变 ${name('bian')}（手动选卦）`);
    }
    lines.push('', '### 所问', '', '### 断', '', '#卜部/梅花卦例', '');
    return lines.join('\n');
  }

  // =========================================================
  // 二选一：两件事各起一卦，体用、互、变、月令并排对参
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

  const PAIR_KEY = 'meihua.pair';
  const PRESETS = [['做', '不做'], ['A', 'B']];
  let pairData = null, pairPick = 0;
  const pairNames = () => [0, 1].map(i => (document.getElementById(i ? 'pairB' : 'pairA').value.trim() || PRESETS[1][i]));
  const esc = t => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const wxName = t => `${t.name}${WX_LABEL[t.wuxing]}`;

  function miniGua(lines, dong, tiLow, mark) {
    // 上爻在上；体所在的三爻淡金底
    return `<div class="pg">${[5, 4, 3, 2, 1, 0].map(i => {
      const isTi = tiLow ? i < 3 : i >= 3;
      return `<i class="${lines[i] ? 'y' : 'n'}${isTi ? ' ti' : ''}${dong === i + 1 ? ' d' : ''}">${dong === i + 1 ? mark : ''}</i>`;
    }).join('')}</div>`;
  }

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

  function sideHTML(r, j, name, i) {
    const tiLow = r.cast.dong > 3;
    const blocks = threeOf(r, j).map(b => `
      <div class="pb pb-${b.k}">
        <div class="pb-h"><i>${b.k}</i><strong>${b.hex.short}</strong><b class="${b.rel.cls}">${b.rel.t}</b></div>
        <div class="pb-sk">${b.sk}</div>
        ${b.ci ? `<div class="pb-ci"><span>${b.ci[0]}</span>${b.ci[1]}</div>` : ''}
      </div>`).join('');
    return `
      <article class="pair-side${i === pairPick ? ' on' : ''}" data-side="${i}" tabindex="0" role="button" aria-pressed="${i === pairPick}" aria-label="${esc(name)}：${r.ben.name}之${r.bian.name}，${j.lean}。点开在下方逐爻细看">
        <div class="ps-head">
          <span class="ps-name">${esc(name)}</span>
          <span class="ps-lean ${j.cls}">${j.lean}</span>
        </div>
        <div class="ps-gua">
          ${miniGua(r.benLines, r.cast.dong, tiLow, r.benLines[r.cast.dong - 1] ? '○' : '×')}
          <span class="ps-arrow">之</span>
          ${miniGua(r.bianLines, r.cast.dong, tiLow, '')}
        </div>
        <div class="ps-key"><strong>${r.ben.short}</strong> 之 <strong>${r.bian.short}</strong><small>${r.dongName}动 · 互${r.hu.short}</small></div>
        ${blocks}
        ${j.ws ? `<div class="pr ps-ling"><i>令</i><span>${j.ling.zhi}月${WX_LABEL[j.ling.wx]}</span><b class="${j.ws.cls}">体${j.ws.t}</b></div>` : ''}
      </article>`;
  }

  function pairVerdict(d, names) {
    const [a, b] = d.map(x => x.j.score), diff = a - b;
    if (Math.abs(diff) < 1.5) return { t: `两卦相近，${names[0]}${d[0].j.lean}、${names[1]}${d[1].j.lean}，宜看动爻爻辞再定`, cls: 'warn' };
    const w = diff > 0 ? 0 : 1;
    return { t: `${names[w]}较顺（${names[w]}${d[w].j.lean}，${names[1 - w]}${d[1 - w].j.lean}）`, cls: d[w].j.cls === 'bad' ? 'warn' : 'good' };
  }

  function renderPair() {
    const view = document.getElementById('pairView');
    if (!pairData) { view.innerHTML = ''; return; }
    const names = pairNames();
    view.innerHTML = pairData.map((x, i) => sideHTML(x.r, x.j, names[i], i)).join('');
    view.querySelectorAll('.pair-side').forEach(el => {
      const go = () => { pickSide(+el.dataset.side, true); };
      el.addEventListener('click', go);
      el.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); } });
    });
    const v = pairVerdict(pairData, names), c0 = pairData[0].r.cast;
    const fine = pairData.map((x, i) => x.r.cast.formula ? `${esc(names[i])}：${x.r.cast.formula}` : '').filter(Boolean);
    document.getElementById('qiguaInfo').innerHTML = `
      <div class="fb-when">
        <span class="fb-tag">二选一 · ${METHOD_NAME[c0.method]}</span>
        <span>${c0.method === 'num' ? (lunarLabel(c0.date) || {}).text || '' : c0.label}</span>
      </div>
      <div class="fb-key"><strong>${esc(names[0])}</strong> ${pairData[0].r.ben.name} <span class="sep">·</span> <strong>${esc(names[1])}</strong> ${pairData[1].r.ben.name}</div>
      <div class="fb-note ${v.cls}">${esc(v.t)}</div>
      ${fine.map(f => `<div class="fb-fine">${f}</div>`).join('')}
    `;
    document.querySelectorAll('[data-side-name]').forEach(el => { el.textContent = names[+el.dataset.sideName]; });
  }

  // 下方三张卦卡换成这一边的卦，可逐爻看辞
  function pickSide(i, scroll) {
    pairPick = i;
    if (!pairData) return;
    applyCast(pairData[i].r.cast, true);
    document.querySelectorAll('.pair-side').forEach(el => {
      const on = +el.dataset.side === i;
      el.classList.toggle('on', on); el.setAttribute('aria-pressed', on);
    });
    const lbl = document.querySelector('.dashboard');
    lbl.dataset.side = pairNames()[i];
    if (scroll) lbl.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  function castPair(casts) {
    pairData = casts.map(c => { const r = readCast(c); return { r, j: judge(r, c.date) }; });
    renderPair();
    pickSide(pairPick, false);
  }

  function pairMarkdown() {
    if (!pairData) return null;
    const names = pairNames(), c0 = pairData[0].r.cast;
    const L = [`## 梅花二选一 · ${Fabao.fmt(c0.date)}`, '', `- **起法**：${METHOD_NAME[c0.method]}，两事各起一卦`];
    pairData.forEach(({ r, j }, i) => {
      L.push('', `### ${names[i]}`, '');
      L.push(`- **卦**：${r.ben.name} 之 ${r.bian.name} · ${r.dongName}动 · 互 ${r.hu.name}`);
      if (r.cast.formula) L.push(`- **数**：${r.cast.formula}`);
      else if (r.cast.method === 'num') L.push(`- **数**：${r.cast.label}`);
      threeOf(r, j).forEach(b => {
        L.push(`- **${b.k}卦 ${b.hex.name}**：${b.sk}，${b.rel.t}${b.k === '本' ? `（${j.ty.verdict}）` : ''}`);
        if (b.ci) L.push(`  - ${b.ci[0]}：${b.ci[1]}`);
      });
      if (j.ws) L.push(`- **月令**：${j.ling.zhi}月${WX_LABEL[j.ling.wx]}，体${j.ws.t}`);
      L.push(`- **合看**：${j.lean}`);
    });
    L.push('', `- **对参**：${pairVerdict(pairData, names).t}`);
    return L.join('\n');
  }
  window.MeihuaPair = () => (document.body.classList.contains('pair-mode') ? pairMarkdown() : null);

  function initPaipan() {
    ['ben', 'hu', 'bian'].forEach(renderTriPickers);
    ['ben', 'hu', 'bian'].forEach(updateHexagram);
    document.addEventListener('click', () => {
      document.querySelectorAll('.tri-menu.open').forEach(m => m.classList.remove('open'));
    });

    let method = 'time';
    const METHOD_KEY = 'meihua.method';
    const seg = document.getElementById('methodSeg');
    const dt = document.getElementById('dtInput');
    let when = Fabao.bindWhen(dt, document.getElementById('nowBtn'), d => {
      when = d;
      if (method === 'time') cast();
    });

    function setMethod(m) {
      method = m;
      seg.querySelectorAll('button').forEach(b => b.classList.toggle('on', b.dataset.m === m));
      document.querySelectorAll('[data-for]').forEach(el => { el.hidden = !el.dataset.for.split(' ').includes(m); });
      try { localStorage.setItem(METHOD_KEY, m); } catch (e) { /* 无痕模式 */ }
    }
    function cast() {
      if (mode === 'pair') return cast2();
      if (method === 'num') {
        const a = parseInt(document.getElementById('numA').value, 10);
        const b = parseInt(document.getElementById('numB').value, 10);
        if (!(a > 0) || !(b > 0)) { Fabao.toast('请先报两个正整数'); return; }
        applyCast(castByNumber(a, b, when));
      } else if (method === 'random') {
        applyCast(castRandom());
      } else {
        applyCast(castByTime(when) || castRandom());
      }
    }

    // —— 二选一 ——
    let mode = 'one';
    const MODE_KEY = 'meihua.mode';
    const modeSeg = document.getElementById('modeSeg');
    function cast2() {
      if (method === 'num') {
        const v = ['numA', 'numB', 'numC', 'numD'].map(id => parseInt(document.getElementById(id).value, 10));
        if (!v.every(x => x > 0)) { Fabao.toast('两边各报两个正整数'); return; }
        castPair([castByNumber(v[0], v[1], when), castByNumber(v[2], v[3], when)]);
      } else if (method === 'random') {
        castPair([castRandom(), castRandom()]);
      } else {
        const a = castByTime(when, 1), b = castByTime(when, 2);
        castPair(a && b ? [a, b] : [castRandom(), castRandom()]);
      }
    }
    function setMode(m, recast) {
      mode = m;
      document.body.classList.toggle('pair-mode', m === 'pair');
      modeSeg.querySelectorAll('button').forEach(b => b.classList.toggle('on', b.dataset.mode === m));
      try { localStorage.setItem(MODE_KEY, m); } catch (e) { /* 无痕模式 */ }
      if (!recast) return;
      if (m === 'one') { delete document.querySelector('.dashboard').dataset.side; pairData = null; }
      if (method === 'num' && m === 'pair') {
        const ok = ['numA', 'numB', 'numC', 'numD'].every(id => parseInt(document.getElementById(id).value, 10) > 0);
        if (!ok) { document.getElementById(document.getElementById('numA').value ? 'numC' : 'numA').focus(); return; }
      }
      cast();
    }
    modeSeg.querySelectorAll('button').forEach(b => b.addEventListener('click', () => { if (b.dataset.mode !== mode) setMode(b.dataset.mode, true); }));
    const pA = document.getElementById('pairA'), pB = document.getElementById('pairB'), preset = document.getElementById('pairPreset');
    const syncPreset = () => {
      const k = PRESETS.findIndex(p => p[0] === pA.value.trim() && p[1] === pB.value.trim());
      preset.textContent = k === 1 ? '做 / 不做' : 'A / B';
    };
    try { const sv = JSON.parse(localStorage.getItem(PAIR_KEY) || 'null'); if (sv && sv.length === 2) { pA.value = sv[0]; pB.value = sv[1]; } } catch (e) { /* 无痕模式 */ }
    const saveNames = () => {
      try { localStorage.setItem(PAIR_KEY, JSON.stringify([pA.value, pB.value])); } catch (e) { /* 无痕模式 */ }
      syncPreset(); renderPair();
      if (pairData) document.querySelector('.dashboard').dataset.side = pairNames()[pairPick];
    };
    [pA, pB].forEach(el => el.addEventListener('input', saveNames));
    preset.addEventListener('click', () => {
      const p = PRESETS[preset.textContent.startsWith('A') ? 1 : 0];
      pA.value = p[0]; pB.value = p[1]; saveNames();
    });
    syncPreset();
    ['numC', 'numD'].forEach(id => document.getElementById(id).addEventListener('keydown', e => { if (e.key === 'Enter') cast(); }));

    seg.querySelectorAll('button').forEach(b => b.addEventListener('click', () => {
      setMethod(b.dataset.m);
      if (b.dataset.m === 'num') document.getElementById('numA').focus();
      else cast();
    }));
    ['numA', 'numB'].forEach(id => document.getElementById(id).addEventListener('keydown', e => { if (e.key === 'Enter') cast(); }));
    document.getElementById('castBtn').addEventListener('click', cast);
    document.getElementById('clearBtn').addEventListener('click', () => {
      if (mode === 'pair') { pairData = null; renderPair(); delete document.querySelector('.dashboard').dataset.side; }
      clearAll();
    });
    document.getElementById('copyBtn').addEventListener('click', () => {
      if (mode === 'pair' && pairData) Fabao.copy(pairMarkdown() + '\n\n### 所问\n\n### 断\n\n#卜部/梅花卦例\n', '两卦已复制，可贴入笔记');
      else Fabao.copy(caseMarkdown(), '卦例已复制，可贴入笔记');
    });
    window.MeihuaCase = caseMarkdown;     // 「问 AI」取卦例文字用

    // 旧版把十二长生放在本页的分页里，现已独立成页
    try { localStorage.removeItem('meihua.tab'); localStorage.removeItem('meihua.theme'); } catch (e) { /* 无痕模式 */ }
    let saved = null;
    try { saved = localStorage.getItem(METHOD_KEY); } catch (e) { /* 无痕模式 */ }
    // 从文章卦印链进来（?t=…）时一定按那一刻的时间起卦
    setMethod(saved === 'random' && !(Fabao.linkedTime && Fabao.linkedTime()) ? 'random' : 'time');
    // ?pair=1 直接进二选一；不然沿用上回的选择
    let savedMode = null;
    try { savedMode = localStorage.getItem(MODE_KEY); } catch (e) { /* 无痕模式 */ }
    if (/[?&]pair=1/.test(location.search)) savedMode = 'pair';
    setMode(savedMode === 'pair' ? 'pair' : 'one', false);
    // 打开页面即按此刻起卦（浏览器不支持农历时退回随机）
    if (mode === 'pair') cast2();
    else if (method === 'random') applyCast(castRandom());
    else applyCast(castByTime(when) || castRandom());
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initPaipan);
  } else {
    initPaipan();
  }
})();
