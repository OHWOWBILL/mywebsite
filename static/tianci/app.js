// =========================================================
// 填词器 · 页面
// 框里随手填，只认汉字，按顺序落进谱的格子；每格上面是该位平仄，下面是这字的声调（入声标青）。
// 点一格：框里选中那个字，右边列出它的平水韵、词林正韵读音；是韵脚的，再列同部的字，点了就换上。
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

  let Z = null, ZB = null, PU = null;
  let st = load();
  let P = null, R = null, curSlot = 0;

  function load() {
    let s = null;
    try { s = JSON.parse(localStorage.getItem(LS)); } catch (e) { /* 无痕 */ }
    s = s || {};
    s.cur = s.cur || { tune: '水调歌头', fi: -1, title: '', text: '', id: '' };
    s.drafts = s.drafts || [];
    s.recent = s.recent || [];
    return s;
  }
  function save() { try { localStorage.setItem(LS, JSON.stringify(st)); } catch (e) { /* 无痕 */ } }

  // —— 文本 ↔ 格 ——
  const hanIdx = text => { const out = []; let i = 0; for (const c of text) { if (TC.isHan(c)) out.push(i); i += c.length; } return out; };
  const hanChars = text => [...text].filter(TC.isHan);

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
  function renderChips() {
    const list = [...new Set(st.recent.concat(DEFAULT_CHIPS))].filter(t => PU[t]).slice(0, 8);
    $('chips').innerHTML = list.map(t => `<button type="button" data-t="${esc(t)}" class="${t === st.cur.tune ? 'on' : ''}">${esc(t)}</button>`).join('');
  }

  // —— 渲染 ——
  function refresh() {
    if (!P) return;
    const chars = hanChars($('txt').value);
    R = TC.check(P, chars, Z);
    renderPu(chars);
    renderKey(chars);
    renderSide();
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
        return `<button type="button" class="${cellCls(s, r, i)}" data-i="${i}" title="${esc(title)}"><i class="sym">${SYM[s.t]}</i><b class="ch">${esc(r.ch)}</b><s class="tn">${esc(toneTag(r))}</s></button>`;
      }).join('');
      const p = last.m ? `<span class="tc-p${TC.isRhyme(last.m) ? ' rh' : ''}"><b>${TC.PUNCT[last.m]}</b><small>${TC.MARK_TXT[last.m]}</small></span>` : '';
      return `<span class="tc-chunk">${cells}${p}</span>`;
    }).join('')}</div>`).join('');
    $('pu').innerHTML = html;
    const extra = chars.length - P.n;
    $('extra').hidden = extra <= 0;
    if (extra > 0) $('extra').textContent = `多出 ${extra} 字：${chars.slice(P.n).join('')}`;
  }
  function renderKey(chars) {
    const n = Math.min(chars.length, P.n);
    const parts = [`<span>${n} / ${P.n} 字</span>`];
    if (n) {
      parts.push(R.toneBad ? `<span class="bad">平仄不合 ${R.toneBad} 处</span>` : '<span class="ok">平仄皆合</span>');
      if (R.rhymeBad) parts.push(`<span class="bad">出韵 ${R.rhymeBad} 处</span>`);
      const main = R.groups.find(g => !g.ye && g.bu);
      if (main) parts.push(`韵 <strong>${TC.BU_NAME(main.bu)}</strong>${main.kind === 'p' ? '平' : main.bu >= 15 ? '入' : '仄'}`);
      if (R.unknown) parts.push(`<span>未收 ${R.unknown} 字</span>`);
    }
    $('keyLine').innerHTML = parts.join('<span class="sep">·</span>');
  }

  // 右栏：字
  function renderSide() {
    const i = Math.min(curSlot, P.n - 1), s = P.slots[i], r = R.res[i];
    const role = TC.isRhyme(s.m) ? (s.m === ';' ? '叶韵' : '韵脚') : s.m === '/' ? '读' : s.m ? '句末' : '';
    let h = `<div class="tc-h"><h2>字</h2><small>${TC.where(P, i)}</small></div>`;
    h += `<div class="big"><b class="${r.ok === false || (r.rhyme && r.rhyme.inBu === false) ? 'bad' : ''}">${esc(r.ch) || '　'}</b><div>此位应<em>${SNAME[s.t]}</em>${role ? '，为' + role : ''}<br>${r.ch ? verdict(r, s) : '尚未填字'}</div></div>`;
    if (r.ch && r.reads.length) {
      h += '<ul class="tc-reads">' + r.reads.map(x => `<li><span class="${x.s === '入' ? 'ru' : x.s === '平' ? 'p' : ''}">${x.s}</span>平水韵 ${esc(x.y)} · 词林正韵${TC.BU_NAME(x.b)}</li>`).join('') + '</ul>';
    } else if (r.ch) h += '<p class="tc-note">字表未收此字（繁体、异体请换通行简体再看）</p>';
    $('ziBox').innerHTML = h;
    // 手机：输入框上方一行，免得往下翻
    const rd = r.reads.length ? [...new Set(r.reads.map(x => x.s + ' ' + x.y.replace(/^(上平|下平|上声|去声|入声)/, '') + '·' + TC.BU_NAME(x.b).replace('第', '').replace('部', '部')))].join('；') : '';
    $('tip').innerHTML = `<b class="${r.ok === false || (r.rhyme && r.rhyme.inBu === false) ? 'bad' : ''}">${esc(r.ch) || '□'}</b><span>应${SNAME[s.t]}${role ? '·' + role : ''}${r.ch ? '，' + verdict(r, s) : ''}${rd ? '　' + rd : ''}</span>${TC.isRhyme(s.m) ? '<a href="#yunBox">同部字</a>' : ''}`;
    renderYun(i);
  }
  function verdict(r, s) {
    if (!r.tone) return '字表未收';
    const rb = r.rhyme && r.rhyme.inBu === false ? `，<span class="bad">不在${TC.BU_NAME(r.rhyme.g.bu)}，出韵</span>` : '';
    if (r.ok === false) return `<span class="bad">此字${r.tone === 'p' ? '平' : '仄'}，不合</span>${rb}`;
    if (r.ok === 'both') return `此字平仄两读，看字义${rb}`;
    return `合${rb}`;
  }

  // 右栏：韵（当前格是韵脚时，列本部字；否则列全词的韵脚）
  let yunBu = 0;
  function renderYun(i) {
    const s = P.slots[i];
    const g = R.res[i].rhyme ? R.res[i].rhyme.g : (R.groups.find(x => !x.ye) || null);
    const kind = g ? g.kind || 'p' : 'p';
    const bu = (TC.isRhyme(s.m) && yunBu) || (g && g.bu) || yunBu || 0;
    let h = `<div class="tc-h"><h2>韵</h2><small>${R.groups.length ? R.groups.map(x => (x.ye ? '叶' : x.kind === 'p' ? '平' : '仄') + ' ' + (x.bu ? TC.BU_NAME(x.bu) : '未定') + ' ' + x.idx.filter(k => R.res[k].ch).length + '/' + x.idx.length).join('　') : '此体无韵'}</small></div>`;
    h += `<div class="fb-row"><select id="buSel" aria-label="韵部">${Array.from({ length: 19 }, (_, k) => k + 1).filter(n => kind === 'p' ? n < 15 : true).map(n => `<option value="${n}"${n === bu ? ' selected' : ''}>${TC.BU_NAME(n)}${kind === 'p' ? ' 平声' : n >= 15 ? ' 入声' : ' 上去'}</option>`).join('')}${bu ? '' : '<option value="0" selected>选一部看字</option>'}</select></div>`;
    if (bu && ZB[bu]) {
      const used = new Set(R.res.map(r => r.ch));
      const list = (kind === 'p' ? ZB[bu].p : (ZB[bu].z || '')) || '';
      h += `<div class="list" role="list">${[...list].map(c => `<button type="button" data-c="${c}" class="${used.has(c) ? 'used' : ''}" title="${TC.isRhyme(s.m) ? '换到这一格' : '填到当前格'}">${c}</button>`).join('')}</div>`;
    }
    $('yunBox').innerHTML = h;
  }

  // 右栏：稿本
  function renderGao() {
    const d = st.drafts;
    let h = `<div class="tc-h"><h2>稿本</h2><small>只存在这台设备</small></div>`;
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
    // 选中了一个字：停在那个字上
    if (ta.selectionEnd > pos) { const j = idx.indexOf(pos); if (j >= 0) k = j; }
    k = Math.min(k, P ? P.n - 1 : 0);
    if (k !== curSlot) { curSlot = k; yunBu = 0; if (R) { refreshCurOnly(); } }
  }
  function refreshCurOnly() {
    document.querySelectorAll('.tc-c.cur').forEach(el => el.classList.remove('cur'));
    const el = document.querySelector(`.tc-c[data-i="${curSlot}"]`);
    if (el) { el.classList.add('cur'); if (document.activeElement === $('txt')) el.scrollIntoView({ block: 'nearest' }); }
    renderSide();
  }
  function pickSlot(i) {
    const ta = $('txt'), idx = hanIdx(ta.value);
    curSlot = i; yunBu = 0;
    ta.focus({ preventScroll: true });
    if (i < idx.length) ta.setSelectionRange(idx[i], idx[i] + 1);
    else ta.setSelectionRange(ta.value.length, ta.value.length);
    refreshCurOnly();
  }
  function putChar(c) {
    const ta = $('txt'), idx = hanIdx(ta.value), i = curSlot;
    let v = ta.value, at;
    if (i < idx.length) { v = v.slice(0, idx[i]) + c + v.slice(idx[i] + 1); at = idx[i]; }
    else { at = v.length; v += c; }
    ta.value = v;
    onText();
    ta.focus({ preventScroll: true });
    ta.setSelectionRange(at, at + 1);
    refreshCurOnly();
  }
  let saveTimer = 0;
  function onText() {
    st.cur.text = $('txt').value;
    clearTimeout(saveTimer); saveTimer = setTimeout(save, 400);
    refresh();
    syncCaret();
    const el = document.querySelector('.tc-c.cur');
    if (el && document.activeElement === $('txt')) el.scrollIntoView({ block: 'nearest' });
  }
  function storeDraft() {
    const c = st.cur;
    if (!hanChars($('txt').value).length) { toast('词稿还空着'); return; }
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
    return `你是精于宋词格律的老师。下面是我按《钦定词谱》${st.cur.tune}（${fmtLabel(f, st.cur.fi)}）填的词，平仄依平水韵、用韵依词林正韵。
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
    ta.addEventListener('input', onText);
    ['keyup', 'click', 'select', 'focus'].forEach(e => ta.addEventListener(e, syncCaret));
    document.addEventListener('selectionchange', () => { if (document.activeElement === ta) syncCaret(); });
    $('pu').addEventListener('click', e => { const b = e.target.closest('.tc-c'); if (b) pickSlot(+b.dataset.i); });
    $('yunBox').addEventListener('click', e => { const b = e.target.closest('button[data-c]'); if (b) putChar(b.dataset.c); });
    $('yunBox').addEventListener('change', e => { if (e.target.id === 'buSel') { yunBu = +e.target.value; renderYun(Math.min(curSlot, P.n - 1)); } });
    $('fmtSel').addEventListener('change', e => setTune(st.cur.tune, +e.target.value));
    const tuneIn = $('tuneIn');
    const tryTune = () => { const v = tuneIn.value.trim(); if (PU[v] && v !== st.cur.tune) { setTune(v); tuneIn.value = ''; tuneIn.blur(); } };
    tuneIn.addEventListener('change', tryTune);
    tuneIn.addEventListener('input', () => { if (PU[tuneIn.value.trim()]) tryTune(); });
    tuneIn.addEventListener('keydown', e => { if (e.key === 'Enter') { const v = tuneIn.value.trim(); if (!PU[v]) { const hit = Object.keys(PU).find(k => k.includes(v)); if (hit) { tuneIn.value = hit; tryTune(); } else toast('谱里没有「' + v + '」'); } } });
    $('chips').addEventListener('click', e => { const b = e.target.closest('button[data-t]'); if (b) setTune(b.dataset.t); });
    $('titleIn').addEventListener('input', e => { st.cur.title = e.target.value.trim(); save(); });
    $('saveBtn').onclick = storeDraft;
    $('fmtBtn').onclick = () => {
      const chars = hanChars(ta.value);
      if (!chars.length) return;
      ta.value = TC.layout(P, chars).replace(/□/g, '');
      onText(); toast('已按谱排版');
    };
    $('copyBtn').onclick = () => { const chars = hanChars(ta.value); if (!chars.length) { toast('词稿还空着'); return; } copy(TC.layout(P, chars, fullTitle()).replace(/□+/g, '□'), '已复制'); };
    $('aiBtn').onclick = () => { if (!hanChars(ta.value).length) { toast('词稿还空着'); return; } copy(aiText(), '已复制，贴给任意 AI 即可'); };
    $('exBtn').onclick = () => {
      const ex = EXAMPLES[st.cur.tune];
      if (!ex) return;
      if (hanChars(ta.value).length) { toast('框里有字，先存稿或点「新稿」'); return; }
      ta.value = ex.s; $('titleIn').value = ''; st.cur.title = '';
      onText(); toast(`${ex.a}《${st.cur.tune}》（${ex.t}）`, 3000);
    };
    $('newBtn').onclick = () => {
      if (hanChars(ta.value).length && !st.drafts.some(d => d.id === st.cur.id && d.text === ta.value)) storeDraft();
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
