// =========================================================
// 填词器 · 页面
// 点格子直接填（一枚浮在当前格上的输入框，输入法打出几个字就落几格，退格回删）；
// 下面的大框是同一份词稿的全文，整段贴入、改字都行，只认汉字，□ 为空格。
// 每格上面是该位平仄，下面是这字的声调（入声标青）。右栏列读音；是韵脚的，再列同韵的字，点了就换上。
// 韵书：平水韵（默认，同韵目为合，同属词林正韵一部的邻韵算通押）或词林正韵（同部为合）。
// 本机存：当前词稿随打随存（tianci.v1），「存稿」另入稿本。
// =========================================================
(function () {
  'use strict';
  const $ = id => document.getElementById(id);
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const LS = 'tianci.v1';
  const SYM = { p: '○', z: '●', c: '◐' };
  const SNAME = { p: '平', z: '仄', c: '可平可仄' };
  const EXAMPLES = {
    '水调歌头': { a: '苏轼', t: '丙辰中秋，欢饮达旦，大醉，作此篇，兼怀子由', s: '明月几时有？把酒问青天。不知天上宫阙，今夕是何年。我欲乘风归去，又恐琼楼玉宇，高处不胜寒。起舞弄清影，何似在人间。\n\n转朱阁，低绮户，照无眠。不应有恨，何事长向别时圆？人有悲欢离合，月有阴晴圆缺，此事古难全。但愿人长久，千里共婵娟。' }
  };
  const DEFAULT_CHIPS = ['水调歌头', '念奴娇', '满江红', '浣溪沙', '临江仙', '谒金门', '少年游'];

  let Z = null, ZB = null, PU = null, YM = null;
  let st = load();
  let P = null, R = null, curSlot = 0;

  function load() {
    let s = null;
    try { s = JSON.parse(localStorage.getItem(LS)); } catch (e) { /* 无痕 */ }
    s = s || {};
    s.cur = s.cur || { tune: '水调歌头', fi: -1, title: '', text: '', id: '' };
    s.drafts = s.drafts || [];
    s.recent = s.recent || [];
    s.yun = s.yun === 'cl' ? 'cl' : 'ps';
    return s;
  }
  function save() { try { localStorage.setItem(LS, JSON.stringify(st)); } catch (e) { /* 无痕 */ } }

  // —— 文本 ↔ 格 ——
  const isTok = c => c === '□' || TC.isHan(c);
  // 每格在全文里的位置与长度（汉字或 □）
  const tokIdx = text => { const out = []; let i = 0; for (const c of text) { if (isTok(c)) out.push([i, c.length]); i += c.length; } return out; };
  const hanIdx = text => tokIdx(text).map(x => x[0]);
  const hanChars = text => [...text].filter(isTok).map(c => c === '□' ? '' : c);
  const realCount = text => hanChars(text).filter(Boolean).length;

  // —— 词牌与体 ——
  function fmtLabel(f, i) {
    if (/^定格|格$/.test(f[1]) && !/字/.test(f[1])) return f[1] + (f[0] ? '（' + f[0] + '）' : '');
    return (i === 0 ? '正体 · ' : '') + f[0] + '体 · ' + f[1];
  }
  function defaultFi(tune) {
    const fs = PU[tune];
    const d = fs.findIndex(f => f[1] === '定格');
    return d >= 0 ? d : 0;
  }
  function setTune(tune, fi) {
    if (!PU[tune]) return false;
    const fs = PU[tune];
    if (fi == null || fi < 0 || fi >= fs.length) fi = defaultFi(tune);
    st.cur.tune = tune; st.cur.fi = fi;
    st.recent = [tune].concat(st.recent.filter(t => t !== tune)).slice(0, 8);
    save();
    $('tuneTxt').textContent = tune;
    $('fmtSel').innerHTML = fs.map((f, i) => `<option value="${i}"${i === fi ? ' selected' : ''}>${esc(fmtLabel(f, i))}</option>`).join('');
    $('exBtn').hidden = !EXAMPLES[tune];
    if (EXAMPLES[tune]) $('exBtn').title = '载入' + EXAMPLES[tune].a + '例词';
    P = TC.parse(fs[fi][2], fs[fi][3]);
    renderChips();
    refresh();
    return true;
  }
  // 手机上输入区收成的那一行：水调歌头 · 毛滂体 · 平水韵
  function foldSum() {
    const f = PU[st.cur.tune][st.cur.fi];
    if (window.Fabao) window.Fabao.sum([st.cur.tune, /字/.test(f[1]) ? f[0] + '体' : f[1], st.yun === 'ps' ? '平水韵' : '词林正韵', st.cur.title].filter(Boolean).join(' · '));
  }
  function renderChips() {
    const list = [...new Set(st.recent.concat(DEFAULT_CHIPS))].filter(t => PU[t]).slice(0, 8);
    $('chips').innerHTML = list.map(t => `<button type="button" data-t="${esc(t)}" class="${t === st.cur.tune ? 'on' : ''}">${esc(t)}</button>`).join('');
  }

  // —— 渲染 ——
  function refresh() {
    if (!P) return;
    const chars = hanChars($('txt').value);
    R = TC.check(P, chars, Z, { yun: st.yun });
    document.querySelectorAll('#yunSeg button').forEach(b => b.classList.toggle('on', b.dataset.y === st.yun));
    renderPu(chars);
    renderKey(chars);
    renderSide();
    foldSum();
  }
  function cellCls(s, r, i) {
    const c = ['tc-c', 't-' + s.t];
    if (TC.isRhyme(s.m)) c.push(s.m === ';' ? 'ye' : 'rh');
    if (r.ch) {
      if (!r.tone) c.push('unk');
      else if (r.ok === false) c.push('bad');
      else if (r.ok === 'both') c.push('both');
      if (r.ru) c.push('ru');
      if (r.rhyme && r.rhyme.inBu === false) c.push('rbad');
      if (r.rhyme && r.rhyme.inBu === 'tong') c.push('rtong');
    }
    if (i === curSlot) c.push('cur');
    return c.join(' ');
  }
  function toneTag(r) {
    if (!r.ch) return '';
    if (!r.tone) return '未收';
    const ss = [...new Set(r.reads.map(x => x.s))];
    return ss.join('');
  }
  function renderPu(chars) {
    const html = P.lines.map(line => `<div class="tc-line${line.duanEnd ? ' duan-end' : ''}">${line.map(chunk => {
      const last = P.slots[chunk[chunk.length - 1]];
      const cells = chunk.map(i => {
        const s = P.slots[i], r = R.res[i];
        const title = `${TC.where(P, i)} · 应${SNAME[s.t]}${TC.isRhyme(s.m) ? ' · ' + TC.MARK_TXT[s.m] : ''}`;
        return `<button type="button" class="${cellCls(s, r, i)}" data-i="${i}" title="${esc(title)}"><i class="sym">${SYM[s.t]}</i><b class="ch">${esc(r.ch)}</b><s class="tn${toneTag(r).length > 2 ? ' l' : ''}">${esc(toneTag(r))}</s></button>`;
      }).join('');
      const p = last.m ? `<span class="tc-p${TC.isRhyme(last.m) ? ' rh' : ''}"><b>${TC.PUNCT[last.m]}</b><small>${TC.MARK_TXT[last.m]}</small></span>` : '';
      return `<span class="tc-chunk">${cells}${p}</span>`;
    }).join('')}</div>`).join('');
    $('pu').innerHTML = html;
    placeIn();
    const extra = chars.length - P.n;
    $('extra').hidden = extra <= 0;
    if (extra > 0) $('extra').textContent = `多出 ${extra} 字：${chars.slice(P.n).join('')}`;
  }
  function renderKey(chars) {
    const n = R.filled;
    const parts = [`<span>${n ? n + ' / ' : ''}${P.n} 字</span>`];
    if (!n) {
      parts.push(`<span>${P.slots.filter(s => s.m && s.m !== '/').length} 句</span>`, `<span>${P.slots.filter(s => TC.isRhyme(s.m)).length} 韵</span>`);
    } else {
      parts.push(R.toneBad ? `<span class="bad">平仄不合 ${R.toneBad} 处</span>` : '<span class="ok">平仄皆合</span>');
      if (R.rhymeBad) parts.push(`<span class="bad">出韵 ${R.rhymeBad} 处</span>`);
      const main = R.groups.find(g => !g.ye && g.bu);
      if (main) parts.push(st.yun === 'ps' && main.ym ? `韵 <strong>${main.ym}</strong>${R.rhymeTong ? `<small>（通押 ${R.rhymeTong}）</small>` : ''}` : `韵 <strong>${TC.BU_NAME(main.bu)}</strong>${main.kind === 'p' ? '平' : main.bu >= 15 ? '入' : '仄'}`);
      if (R.unknown) parts.push(`<span>未收 ${R.unknown} 字</span>`);
    }
    $('keyLine').innerHTML = parts.join('<span class="sep">·</span>');
    $('keyLine').classList.toggle('on', n > 0);      // 手机上：空谱与词牌同一行，填了字另起一行
  }

  // 右栏：字
  function renderSide() {
    const i = Math.min(curSlot, P.n - 1), s = P.slots[i], r = R.res[i];
    const role = TC.isRhyme(s.m) ? (s.m === ';' ? '叶韵' : '韵脚') : s.m === '/' ? '读' : s.m ? '句末' : '';
    let h = `<h3>字<small>${TC.where(P, i)}</small></h3>`;
    h += `<div class="big"><b class="${!r.ch ? 'no' : r.ok === false || (r.rhyme && r.rhyme.inBu === false) ? 'bad' : ''}">${esc(r.ch) || SYM[s.t]}</b><div>此位应<em>${SNAME[s.t]}</em>${role ? '，为' + role : ''}<br>${r.ch ? verdict(r, s) : '尚未填字'}</div></div>`;
    if (r.ch && r.reads.length) {
      h += '<ul class="tc-reads">' + r.reads.map(x => `<li><span class="${x.s === '入' ? 'ru' : x.s === '平' ? 'p' : ''}">${x.s}</span>平水韵 ${esc(x.y)} · 词林正韵${TC.BU_NAME(x.b)}</li>`).join('') + '</ul>';
    } else if (r.ch) h += '<p class="fb-fine">字表未收此字，繁体、异体请换通行简体</p>';
    $('ziBox').innerHTML = h;
    // 手机：输入框上方一行，免得往下翻
    const rd = r.reads.length ? [...new Set(r.reads.map(x => x.s + ' ' + x.y.replace(/^(上平|下平|上声|去声|入声)/, '') + '·' + TC.BU_NAME(x.b).replace('第', '').replace('部', '部')))].join('；') : '';
    $('tip').innerHTML = `<b class="${r.ok === false || (r.rhyme && r.rhyme.inBu === false) ? 'bad' : ''}">${esc(r.ch) || '□'}</b><span>应${SNAME[s.t]}${role ? '·' + role : ''}${r.ch ? '，' + verdict(r, s) : ''}${rd ? '　' + rd : ''}</span>${TC.isRhyme(s.m) ? '<a href="#yunBox">同部字</a>' : ''}`;
    renderYun(i);
  }
  function verdict(r, s) {
    if (!r.tone) return '字表未收';
    const g = r.rhyme && r.rhyme.g;
    const rb = !g ? '' : r.rhyme.inBu === false ? `，<span class="bad">不在${st.yun === 'ps' && g.ym ? g.ym : TC.BU_NAME(g.bu)}，出韵</span>`
      : r.rhyme.inBu === 'tong' ? `，与${g.ym}通押（同属词林${TC.BU_NAME(g.bu)}）` : '';
    if (r.ok === false) return `<span class="bad">此字${r.tone === 'p' ? '平' : '仄'}，不合</span>${rb}`;
    if (r.ok === 'both') return `此字平仄两读，看字义${rb}`;
    return `合${rb}`;
  }

  // 右栏：韵（当前格是韵脚时，列本部字；否则列全词的韵脚）
  let yunBu = 0;   // 手选的部（词林）或韵目（平水），0/'' 为随韵脚
  function renderYun(i) {
    const s = P.slots[i];
    const g = R.res[i].rhyme ? R.res[i].rhyme.g : (R.groups.find(x => !x.ye) || null);
    const kind = g ? g.kind || 'p' : 'p';
    const ps = st.yun === 'ps';
    const sum = R.groups.length ? R.groups.map(x => (x.ye ? '叶' : x.kind === 'p' ? '平' : '仄') + ' ' + (ps && x.ym ? x.ym : x.bu ? TC.BU_NAME(x.bu) : '未定') + ' ' + x.idx.filter(k => R.res[k].ch).length + '/' + x.idx.length).join('　') : '此体无韵';
    let h = `<h3>韵<small>${sum}</small></h3>`;
    let list = '';
    if (ps) {
      const cur = yunBu || (g && g.ym) || '';
      const opts = YM.filter(y => kind === 'p' ? y.s === '平' : y.s !== '平');
      h += `<select id="buSel" aria-label="韵目">${cur ? '' : '<option value="" selected>选一韵看字</option>'}${opts.map(y => `<option value="${y.y}"${y.y === cur ? ' selected' : ''}>${y.y}</option>`).join('')}</select>`;
      if (cur) { const y = YM.find(x => x.y === cur); list = y ? y.c : ''; }
    } else {
      const bu = +yunBu || (g && g.bu) || 0;
      h += `<select id="buSel" aria-label="韵部">${Array.from({ length: 19 }, (_, k) => k + 1).filter(n => kind === 'p' ? n < 15 : true).map(n => `<option value="${n}"${n === bu ? ' selected' : ''}>${TC.BU_NAME(n)}${kind === 'p' ? ' 平声' : n >= 15 ? ' 入声' : ' 上去'}</option>`).join('')}${bu ? '' : '<option value="0" selected>选一部看字</option>'}</select>`;
      if (bu && ZB[bu]) list = (kind === 'p' ? ZB[bu].p : ZB[bu].z) || '';
    }
    if (list) {
      const used = new Set(R.res.map(r => r.ch));
      h += `<div class="list" role="list">${[...list].map(c => `<button type="button" data-c="${c}" class="${used.has(c) ? 'used' : ''}" title="填到当前格">${c}</button>`).join('')}</div>`;
    }
    $('yunBox').innerHTML = h;
  }

  // 右栏：稿本
  function renderGao() {
    const d = st.drafts;
    let h = `<h3>稿本<small>只存在这台设备</small></h3>`;
    h += d.length ? '<ul>' + d.map(x => {
      const first = hanChars(x.text).slice(0, 10).join('');
      const t = new Date(x.t);
      return `<li class="${x.id === st.cur.id ? 'on' : ''}"><button type="button" class="ld" data-id="${x.id}"><b>${esc(x.tune)}${x.title ? '·' + esc(x.title) : ''}</b><small>${esc(first) || '（空）'}…　${t.getMonth() + 1}/${t.getDate()}</small></button><button type="button" class="x" data-del="${x.id}" aria-label="删去此稿">×</button></li>`;
    }).join('') + '</ul>' : '<p class="fb-fine">还没有存稿</p>';
    $('gaoBox').innerHTML = h;
  }

  // —— 交互 ——
  function syncCaret() {
    const ta = $('txt');
    const idx = hanIdx(ta.value);
    const pos = ta.selectionStart;
    let k = idx.findIndex(x => x >= pos);
    if (k < 0) k = idx.length;
    if (ta.selectionEnd > pos) { const j = idx.indexOf(pos); if (j >= 0) k = j; }
    setCur(k);
  }
  function setCur(k) {
    k = Math.max(0, Math.min(k, P ? P.n - 1 : 0));
    if (k === curSlot) return;
    curSlot = k; yunBu = 0;
    if (R) refreshCurOnly();
  }
  function refreshCurOnly() {
    document.querySelectorAll('.tc-c.cur').forEach(el => el.classList.remove('cur'));
    const el = document.querySelector(`.tc-c[data-i="${curSlot}"]`);
    if (el) el.classList.add('cur');
    placeIn();
    renderSide();
  }

  // —— 格中落字 ——
  // 一枚输入框浮在当前格上：字落下去马上清空，输入法拼音在框里显出（.ing）
  let inOn = false;
  function placeIn() {
    const inp = $('cellIn'), el = document.querySelector(`.tc-c[data-i="${curSlot}"] .ch`);
    if (!inp || !el || !inOn) { if (inp) inp.hidden = true; return; }
    const wrap = inp.parentElement.getBoundingClientRect(), r = el.getBoundingClientRect();
    inp.hidden = false;
    inp.style.left = (r.left - wrap.left) + 'px';
    inp.style.top = (r.top - wrap.top) + 'px';
  }
  function focusIn() {
    inOn = true; placeIn();
    const inp = $('cellIn');
    inp.focus({ preventScroll: true });
    const el = document.querySelector('.tc-c.cur');
    if (el) el.scrollIntoView({ block: 'nearest' });
  }
  function pickSlot(i) {
    curSlot = i; yunBu = 0;
    refreshCurOnly();
    focusIn();
  }
  // 改第 k 格：ch 为 '' 即清空成 □；超出已填的，先补 □
  function setSlot(k, ch) {
    const ta = $('txt'), idx = tokIdx(ta.value);
    let v = ta.value;
    const put = ch || '□';
    if (k < idx.length) v = v.slice(0, idx[k][0]) + put + v.slice(idx[k][0] + idx[k][1]);
    else if (ch) v = v + '□'.repeat(k - idx.length) + put;
    ta.value = v.replace(/□+$/, '');
  }
  function commitIn() {
    const inp = $('cellIn');
    const cs = [...inp.value].filter(c => TC.isHan(c));
    inp.value = ''; inp.classList.remove('ing');
    if (!cs.length) return;
    cs.forEach((c, j) => setSlot(curSlot + j, c));
    curSlot = Math.min(curSlot + cs.length, P.n - 1 + (curSlot + cs.length >= P.n ? 0 : 0));
    onText(true);
  }
  function putChar(c) {
    setSlot(curSlot, c);
    onText(true);
  }
  function bindIn() {
    const inp = $('cellIn');
    let composing = false;
    inp.addEventListener('compositionstart', () => { composing = true; inp.classList.add('ing'); });
    inp.addEventListener('compositionend', () => { composing = false; setTimeout(commitIn, 0); });
    inp.addEventListener('input', e => {
      if (composing || e.isComposing) { inp.classList.add('ing'); return; }
      // 拼音字母（未经输入法）留在框里，等输入法；汉字立刻落格
      if (/\p{Script=Han}/u.test(inp.value)) commitIn();
      else inp.classList.toggle('ing', !!inp.value);
    });
    inp.addEventListener('keydown', e => {
      if (composing || e.isComposing || inp.value) return;
      const res = R && R.res;
      if (e.key === 'Backspace') {
        e.preventDefault();
        if (res[curSlot] && res[curSlot].ch) setSlot(curSlot, '');
        else if (curSlot > 0) { curSlot--; setSlot(curSlot, ''); }
        onText(true);
      } else if (e.key === 'Delete') { e.preventDefault(); setSlot(curSlot, ''); onText(true); }
      else if (e.key === 'ArrowLeft') { e.preventDefault(); setCur(curSlot - 1); }
      else if (e.key === 'ArrowRight' || e.key === ' ') { e.preventDefault(); setCur(curSlot + 1); }
      else if (e.key === 'Home') { e.preventDefault(); setCur(0); }
      else if (e.key === 'End') { e.preventDefault(); setCur(realCount($('txt').value)); }
      else if (e.key === 'Escape') { inp.blur(); }
    });
    inp.addEventListener('blur', () => { setTimeout(() => { if (document.activeElement !== inp) { inOn = false; inp.hidden = true; } }, 120); });
    window.addEventListener('resize', placeIn);
  }

  let saveTimer = 0;
  function onText(fromGrid) {
    st.cur.text = $('txt').value;
    clearTimeout(saveTimer); saveTimer = setTimeout(save, 400);
    refresh();
    if (fromGrid !== true) syncCaret();
    const el = document.querySelector('.tc-c.cur');
    if (el && (document.activeElement === $('txt') || inOn)) el.scrollIntoView({ block: 'nearest' });
    if (inOn) $('cellIn').focus({ preventScroll: true });
  }
  function storeDraft() {
    const c = st.cur;
    if (!realCount($('txt').value)) { toast('词稿还空着'); return; }
    if (!c.id) c.id = Date.now().toString(36);
    const d = { id: c.id, tune: c.tune, fi: c.fi, title: c.title, text: $('txt').value, t: Date.now() };
    st.drafts = [d].concat(st.drafts.filter(x => x.id !== c.id)).slice(0, 40);
    save(); renderGao(); toast('已存入稿本');
  }
  const toast = (m, ms) => window.Fabao ? window.Fabao.toast(m, ms) : null;
  const copy = (t, m) => window.Fabao ? window.Fabao.copy(t, m) : null;
  function fullTitle() { return st.cur.tune + (st.cur.title ? '·' + st.cur.title : ''); }

  function aiText() {
    const chars = hanChars($('txt').value);
    const rows = P.slots.map((s, i) => {
      const r = R.res[i];
      if (!r.ch) return null;
      const bad = r.ok === false ? '【平仄不合】' : '';
      const rb = r.rhyme && r.rhyme.inBu === false ? '【出韵】' : '';
      return `${TC.where(P, i)}：${r.ch}（应${SNAME[s.t]}${TC.isRhyme(s.m) ? '，' + TC.MARK_TXT[s.m] : ''}；此字${r.tone === 'pz' ? '平仄两读' : r.tone === 'p' ? '平' : r.tone === 'z' ? '仄' : '未收'}）${bad}${rb}`;
    }).filter(r => r && /【/.test(r));
    const f = PU[st.cur.tune][st.cur.fi];
    return `你是精于宋词格律的老师。下面是我按《钦定词谱》${st.cur.tune}（${fmtLabel(f, st.cur.fi)}）填的词，平仄依平水韵、用韵依${st.yun === 'ps' ? '平水韵' : '词林正韵'}。
请这样帮我：
1. 先指出格律上的问题（下面已列出机器校出的不合处，请复核，并留意两读字在句中该读哪一声）；
2. 每处给两三个改法，尽量不伤原意；
3. 再谈一两句立意与炼字。
别替我整首重写。

【词稿】
${TC.layout(P, chars, fullTitle())}

【机器校出的问题】
${rows.length ? rows.join('\n') : '无'}`;
  }

  function bind() {
    const ta = $('txt');
    ta.addEventListener('input', () => onText());
    bindIn();
    $('yunSeg').addEventListener('click', e => { const b = e.target.closest('button[data-y]'); if (!b || b.dataset.y === st.yun) return; st.yun = b.dataset.y; yunBu = 0; save(); refresh(); });
    ['keyup', 'click', 'select', 'focus'].forEach(e => ta.addEventListener(e, syncCaret));
    document.addEventListener('selectionchange', () => { if (document.activeElement === ta) syncCaret(); });
    $('pu').addEventListener('mousedown', e => { if (e.target.closest('.tc-c')) e.preventDefault(); });   // 不让按钮抢焦点
    $('pu').addEventListener('click', e => { const b = e.target.closest('.tc-c'); if (b) pickSlot(+b.dataset.i); });
    $('yunBox').addEventListener('click', e => { const b = e.target.closest('button[data-c]'); if (b) putChar(b.dataset.c); });
    $('yunBox').addEventListener('change', e => { if (e.target.id === 'buSel') { yunBu = st.yun === 'ps' ? e.target.value : +e.target.value; renderYun(Math.min(curSlot, P.n - 1)); } });
    $('fmtSel').addEventListener('change', e => setTune(st.cur.tune, +e.target.value));
    const tuneIn = $('tuneIn');
    const tryTune = () => { const v = tuneIn.value.trim(); if (PU[v] && v !== st.cur.tune) { setTune(v); tuneIn.value = ''; tuneIn.blur(); } };
    tuneIn.addEventListener('change', tryTune);
    tuneIn.addEventListener('input', () => { if (PU[tuneIn.value.trim()]) tryTune(); });
    tuneIn.addEventListener('keydown', e => { if (e.key === 'Enter') { const v = tuneIn.value.trim(); if (!PU[v]) { const hit = Object.keys(PU).find(k => k.includes(v)); if (hit) { tuneIn.value = hit; tryTune(); } else toast('谱里没有「' + v + '」'); } } });
    $('chips').addEventListener('click', e => { const b = e.target.closest('button[data-t]'); if (b) { setTune(b.dataset.t); if (window.Fabao) window.Fabao.openFold(false); } });
    $('titleIn').addEventListener('input', e => { st.cur.title = e.target.value.trim(); save(); foldSum(); });
    $('saveBtn').onclick = storeDraft;
    $('fmtBtn').onclick = () => {
      const chars = hanChars(ta.value);
      if (!chars.length) return;
      ta.value = TC.layout(P, chars).replace(/(?:□+[，。、]?\s*)+$/, '');
      onText(); toast('已按谱排版');
    };
    $('copyBtn').onclick = () => { const chars = hanChars(ta.value); if (!realCount(ta.value)) { toast('词稿还空着'); return; } copy(TC.layout(P, chars, fullTitle()).replace(/□+/g, '□'), '已复制'); };
    $('aiBtn').onclick = () => { if (!realCount(ta.value)) { toast('词稿还空着'); return; } copy(aiText(), '已复制，贴给任意 AI 即可'); };
    $('exBtn').onclick = () => {
      const ex = EXAMPLES[st.cur.tune];
      if (!ex) return;
      if (realCount(ta.value)) { toast('框里有字，先存稿或点「新稿」'); return; }
      ta.value = ex.s; $('titleIn').value = ''; st.cur.title = '';
      onText(); toast(`${ex.a}《${st.cur.tune}》（${ex.t}）`, 3000);
    };
    $('newBtn').onclick = () => {
      if (realCount(ta.value) && !st.drafts.some(d => d.id === st.cur.id && d.text === ta.value)) storeDraft();
      st.cur = { tune: st.cur.tune, fi: st.cur.fi, title: '', text: '', id: '' };
      ta.value = ''; $('titleIn').value = ''; curSlot = 0;
      save(); onText(); renderGao();
    };
    $('gaoBox').addEventListener('click', e => {
      const del = e.target.closest('[data-del]');
      if (del) {
        st.drafts = st.drafts.filter(d => d.id !== del.dataset.del);
        if (st.cur.id === del.dataset.del) st.cur.id = '';
        save(); renderGao(); return;
      }
      const ld = e.target.closest('[data-id]');
      if (!ld) return;
      const d = st.drafts.find(x => x.id === ld.dataset.id);
      if (!d) return;
      st.cur = { tune: d.tune, fi: d.fi, title: d.title, text: d.text, id: d.id };
      ta.value = d.text; $('titleIn').value = d.title || ''; curSlot = 0;
      setTune(d.tune, d.fi); save(); renderGao();
    });
  }

  function start() {
    Promise.all([fetch('/tianci/zi.json').then(r => r.json()), fetch('/tianci/pu.json').then(r => r.json())]).then(([zi, pu]) => {
      Z = TC.buildZi(zi); ZB = zi.bu; PU = pu.t;
      // 平水韵各韵目的字（韵脚备选）：按源表次序合并同一韵目的几组
      const ym = new Map();
      for (const k in zi.g) { const [sh, y] = k.split('|'); if (!ym.has(y)) ym.set(y, { y, s: sh, c: '' }); ym.get(y).c += zi.g[k]; }
      YM = [...ym.values()];
      $('tuneList').innerHTML = Object.keys(PU).map(k => `<option value="${esc(k)}">`).join('');
      // ?p=词牌 直接开那一牌
      const q = new URLSearchParams(location.search).get('p');
      $('txt').value = st.cur.text || '';
      $('titleIn').value = st.cur.title || '';
      bind();
      if (!(q && setTune(q)) && !setTune(st.cur.tune, st.cur.fi)) setTune('水调歌头');
      renderGao();
    }).catch(() => { $('pu').innerHTML = '<p class="fb-empty">谱没取到，联网后再开</p>'; });
  }
  start();
})();
