/* =========================================================
   命簿 · 盘旁簿记（window.MB）
   ---------------------------------------------------------
   命部各件的盘上、盘下显示「当前这个人」在命簿里的点评与笔记，就地可添可改；
   「记一笔」的弹窗、点评的就地活页也在这里，命簿页 /tongcan/ 与各盘用的是同一份。
   别的页不必自己引本文件：Fabao.book() 会取齐脚本、开簿，返回 MB（没解过禁制的设备得 null）。
     MB.mount(容器, { tool, tags, birth, up })  birth：() => 生辰，默认命部当前的人；up：「移到盘上」时用的另一个容器
     MB.entry(记录或 null, 预设)、MB.item(记录, { when, foot })、MB.ping(人, 点评或 null, 哪家)、MB.paste(人, 标签)、MB.person(生辰)、MB.store
   盘上换选大运流年时调 Fabao.focus({ dy, y, ym, day })，簿记里相应的几笔会亮，「记一笔」也预填到那里。
   ========================================================= */
(function () {
'use strict';
const $ = id => document.getElementById(id);
const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const toast = m => window.Fabao ? Fabao.toast(m) : alert(m);
const pad = n => String(n).padStart(2, '0');
const NOW_Y = new Date().getFullYear();
const TOOL_N = { bazi: '八字', qizheng: '七政', xingpan: '占星', ziwei: '紫微', hecan: '合参' };
const lsGet = k => { try { return localStorage.getItem(k); } catch (e) { return null; } };
const lsSet = (k, v) => { try { localStorage.setItem(k, v); } catch (e) { /* 无痕模式 */ } };

const ST = new TC.Store();
let S = ST.S;
const MB = window.MB = { store: ST };
ST.on((s, soft) => { S = s; if (soft) later(); if (window.Fabao && Fabao.people.extra) Fabao.people.extra(s.people); });
const write = ops => ST.write(ops);
MB.personOf = id => S.people.find(p => p.id === id) || null;
MB.person = b => TC.matchBirth(S.people, b || (window.Fabao && Fabao.birth.page()));
MB.curPid = () => (MB.person() || {}).id || '';
MB.noPerson = () => toast('先把此人添进命簿');

const chartCache = {};
// 晚子时（23–24 点）日柱算当日还是次日，听八字页那个开关
const ziOf = () => { try { return (JSON.parse(localStorage.getItem('bazi.view.v1')) || {}).zi === 'same' ? 'same' : 'next'; } catch (e) { return 'next'; } };
function chartOf(b) {
  if (!b || !b.when || !window.BZ) return null;
  const zi = ziOf(), k = zi + JSON.stringify(b);
  if (k in chartCache) return chartCache[k];
  const m = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/.exec(b.when);
  let C = null;
  if (m) try { C = BZ.chart({ y: +m[1], mo: +m[2], d: +m[3], h: +m[4], mi: +m[5], tz: b.tz != null ? b.tz : 8, dst: !!b.dst, lon: b.sun && b.lon != null ? b.lon : undefined, male: b.male !== false, zi }); } catch (e) { C = null; }
  return (chartCache[k] = C);
}
const pillarsOf = b => { const C = chartOf(b); return C ? C.pillars.map(p => p.name).join(' ') : ''; };
// 某时间点的干支（年、年月、年月日、年月日时），按东八区；只写年时不分立春前后
function gzAt(at) {
  const p = TC.parseAt(at);
  if (!p || !window.BZ) return '';
  try {
    if (!p.mo) return BZ.gzName(BZ.yearGZ(p.y)) + '年';
    const C = BZ.chart({ y: p.y, mo: p.mo, d: p.d || 15, h: p.h != null ? p.h : 12, mi: p.mi || 0, tz: 8, male: true, zi: ziOf() });
    if (!C) return '';
    const n = C.pillars.map(x => x.name), lab = ['年', '月', '日', '时'];
    return n.slice(0, p.h != null ? 4 : p.d ? 3 : 2).map((x, i) => x + lab[i]).join(' ');
  } catch (e) { return ''; }
}
/* ================ 一条纪事 ================
   命簿的时间轴、全部记录、盘旁簿记、八字盘的运年下面，都是这一种小条：
     时间 [领域]【吉凶】            [未验 应 半应 未应]
     事 …
     理 …（没写就留一个淡淡的「＋ 补写理法」）
     验 …
   点按由下面一处统一听（data-mb），各处只管摆。 */
let vEd = null;          // 正在写验证：{ id, v, note }
const HIDE = 'mingbu.hideli';
const syncLi = () => document.documentElement.classList.toggle('mb-noli', lsGet(HIDE) === '1');
syncLi();
const liText = () => lsGet(HIDE) === '1' ? '显示理法' : '隐藏理法';
const layer = (n, cls, act, id, s) => `<div class="it-r ${cls}"><b>${n}</b><div data-mb="${act}" data-id="${esc(id)}" title="点一下改写">${esc(s)}</div></div>`;
const canSplit = s => TC.pieces(s).length > 1 || s.length > 60;
const day = t => { const d = new Date(t); return `${d.getFullYear()}.${pad(d.getMonth() + 1)}.${pad(d.getDate())}`; };
function itemHTML(e, o) {
  o = o || {};
  const id = esc(e.id), yu = e.kind === 'yu', shi = TC.shi(e), ed = yu && vEd && vEd.id === e.id ? vEd : null;
  const late = yu && !e.verdict && TC.overdue(e), hind = TC.hindsight(e);
  const tags = (e.tags || []).map(t => TC.TAG_N[t]).filter(Boolean).join(' · ');
  const note = [yu && e._t0 ? (hind ? '事后补记' : '断于 ' + day(e._t0)) : '', yu && e.due ? '应期 ' + TC.fmtAt(e.due) : '', late ? '已到期' : ''].filter(Boolean).join(' · ');
  const vb = (k, n) => `<button type="button" class="${k || 'no'}${((ed ? ed.v : e.verdict) || '') === k ? ' on' : ''}" data-mb="v" data-v="${k}" data-id="${id}">${n}</button>`;
  const head = (o.when ? `<span class="at">${o.when}</span>` : '') + (e.dim || TC.LEI_N[e.lei] ? `<span class="lei">${esc(e.dim || TC.LEI_N[e.lei])}</span>` : '') + (e.jx ? `<span class="tc-jx ${e.jx}">【${TC.JX[e.jx]}】</span>` : '') +
    (note ? `<small class="${late ? 'late' : ''}">${esc(note)}</small>` : '') + (e.fid ? `<small>印证${S.byId[e.fid] && S.byId[e.fid].dim ? '「' + esc(S.byId[e.fid].dim) + '」' : '原局'}</small>` : '') + (e._p ? '<span class="tc-np">未入簿</span>' : '') +
    (yu ? `<span class="sp"></span><span class="it-v" role="group" aria-label="验证">${vb('', '未验')}${vb('ying', '应')}${vb('ban', '半应')}${vb('wei', '未应')}</span>` : '');
  return `<article class="it${yu ? ' yu' : ''}${o.on ? ' on' : ''}">${head ? `<div class="it-h">${head}</div>` : ''}` +
    (shi ? layer(yu ? '断' : '事', 'shi', 'edit', e.id, shi) : '') + (e.li ? layer('理', 'li', 'li', e.id, e.li) : '') +
    (ed ? `<div class="it-fb"><textarea data-fb aria-label="事后实况" placeholder="实况">${esc(ed.note)}</textarea><div><button type="button" class="fb-btn ghost" data-mb="vno">取消</button><button type="button" class="fb-btn" data-mb="vgo">入簿</button></div></div>`
      : yu && e.vnote ? layer('验', 'yan', 'vnote', e.id, e.vnote) : '') +
    `<div class="it-f">${e.li ? '' : `<button type="button" class="addli" data-mb="li" data-id="${id}">＋ 补写理法</button>`}${yu && e.verdict && !e.vnote && !ed ? `<button type="button" data-mb="vnote" data-id="${id}">＋ 补写实况</button>` : ''}${canSplit(shi) ? `<button type="button" data-mb="split" data-id="${id}">拆成几条</button>` : ''}${tags ? `<span>${tags}</span>` : ''}${o.foot || ''}</div></article>`;
}
/* ================ 点评：就地写的活页 ================
   不开弹窗，写的时候盘一直看得见。哪一格都直接打字，离开或停手一秒就存（ST.stage 先存本机，停笔十几秒并成一个文件送仓库）。
   可写的格子带 data-f（哪一栏）与 data-id（哪条记录）；正在写时整块不重画，放下笔再画。 */
const CE = (() => { const d = document.createElement('div'); try { d.contentEditable = 'plaintext-only'; return 'plaintext-only'; } catch (e) { return 'true'; } })();
const cell = (o, k, cls, ph, one) => `<span class="ce ${cls}" contenteditable="${CE}" role="textbox"${one ? ' data-one' : ' aria-multiline="true"'} aria-label="${ph}" data-ph="${ph}" data-f="${k}" data-id="${esc(o.id)}" spellcheck="false">${esc(o[k])}</span>`;
let nC = null, nF = null;          // 刚添、还没落过笔的一份点评、一条特征
let held = 0, down = false;
const typing = () => { const a = document.activeElement; return !!(a && a.matches && a.matches('[data-f], [data-ytx], [data-yat], [data-fb]')); };
MB.hold = box => { if (!typing() || !box.contains(document.activeElement)) return false; held = held || 1; return true; };
function later() { clearTimeout(held); held = setTimeout(calm, 250); }
function calm() {
  if (typing() || down) return;
  held = 0;
  if (nF) nF = null;               // 空着就离开的新卡片，收掉
  ST.emit();
}
document.addEventListener('pointerdown', ev => { down = true; if (ev.target.closest && ev.target.closest('[data-keep]')) ev.preventDefault(); }, true);
document.addEventListener('mousedown', ev => { if (ev.target.closest && ev.target.closest('[data-keep]')) ev.preventDefault(); }, true);      // 点标签、体系时光标不离开正文
['pointerup', 'pointercancel'].forEach(n => document.addEventListener(n, () => { down = false; if (held) later(); }, true));
const recOf = id => S.byId[id] || (nC && nC.id === id ? nC : nF && nF.id === id ? nF : null);
const blankC = c => !c.zong && !TC.PING.some(k => c[k.k]);
function putRec(o, d) {
  const isNew = !S.byId[o.id], n = Object.assign(TC.strip(o), d), ops = [];
  if (!isNew) n.made = o.made || o._t0;
  if (nC && nC.id === n.id) nC = n;
  if (nF && nF.id === n.id) nF = n;
  if (n.op === 'c') { if (isNew && blankC(n)) return; ops.push(n); if (isNew) nC = null; }
  else {
    if (isNew && !n.text && !n.li) return;
    if (nC && nC.id === n.cid) { ops.push(nC); nC = null; }
    ops.push(n); if (isNew) nF = null;
  }
  ST.stage(ops);
}
function saveCell(el) {
  clearTimeout(el._t);
  if (!el._d) return;
  el._d = false;
  const o = recOf(el.dataset.id), v = el.innerText.replace(/\u00a0/g, ' ').replace(/\s+$/, '');
  if (o && (o[el.dataset.f] || '') !== v) putRec(o, { [el.dataset.f]: v });
}
document.addEventListener('input', ev => {
  const el = ev.target;
  if (!el.matches || !el.matches('[data-f]')) return;
  if (!el.innerText.trim()) el.textContent = '';          // 删空后浏览器会留一个换行，占位字就出不来
  el._d = true; clearTimeout(el._t); el._t = setTimeout(() => saveCell(el), 1000);
});
// 正在写的那张卡：光标一离开不马上收，等重画时再收。不然按下鼠标的一刻页面变矮，要点的按钮就挪开了
document.addEventListener('focusin', ev => { const c = ev.target.closest && ev.target.closest('.fc'); if (c) c.classList.add('act'); });
document.addEventListener('focusout', ev => { if (!ev.target.matches) return; if (ev.target.matches('[data-f]')) { saveCell(ev.target); later(); } else if (held) later(); });
document.addEventListener('keydown', ev => {
  const el = ev.target;
  if (!el.matches || !el.matches('[data-f]') || ev.isComposing) return;
  if (ev.key === 'Escape') el.blur();
  else if (ev.key === 'Enter' && el.hasAttribute('data-one')) {
    ev.preventDefault();
    const L = [...el.closest('.pg').querySelectorAll('[data-f]')], nx = L[L.indexOf(el) + 1];
    if (nx) caretEnd(nx); else el.blur();
  }
});
if (CE === 'true') document.addEventListener('paste', ev => {
  if (!ev.target.closest || !ev.target.closest('[data-f]')) return;
  ev.preventDefault(); document.execCommand('insertText', false, ev.clipboardData.getData('text/plain'));
});
function caretEnd(el) {
  el.focus({ preventScroll: true }); el.scrollIntoView({ block: 'nearest' });
  const s = window.getSelection(); s.selectAllChildren(el); s.collapseToEnd();
}
document.addEventListener('click', ev => { const k = ev.target.closest && ev.target.closest('.pp'); if (k && !ev.target.closest('.ce')) caretEnd(k.querySelector('.ce')); });      // 点「格局」二字也能写
function focusCell(id, k, box) {
  const el = [...(box && box.isConnected ? box : document).querySelectorAll(`[data-f="${k}"]`)].find(x => x.dataset.id === id);
  if (el) caretEnd(el);
}

// 一份点评属哪家：写明了的照写明的；早先没写的看名下特征，再看题名，都没有当八字
function sysOf(c) {
  if (c.tag) return c.tag;
  const n = {}; S.feats.forEach(f => { if (f.cid === c.id) (f.tags || []).forEach(t => { n[t] = (n[t] || 0) + 1; }); });
  const top = Object.keys(n).sort((a, b) => n[b] - n[a])[0], t = TC.TAGS.find(x => (c.who || '').includes(x.n));
  return t ? t.k : top || 'bazi';
}
MB.comments = (pid, tag) => S.comments.concat(nC && !S.byId[nC.id] ? [nC] : []).filter(c => c.pid === pid && (!tag || c === nC || sysOf(c) === tag || S.feats.some(f => f.cid === c.id && (f.tags || []).includes(tag))));

let yEd = null;          // 正在写现实印证：{ fid, at, text }
// 特征名下的印证：一行一件，日子在前
function proofHTML(f) {
  const ed = yEd && yEd.fid === f.id ? yEd : null;
  return TC.proofs(S, f.id).map(e => `<div class="it-r yan pf"><b>${esc(TC.flowLabel(e) || TC.fmtAt(e.at) || '时日未详')}</b><div data-mb="edit" data-id="${esc(e.id)}">${esc(TC.shi(e) || e.li)}</div></div>`).join('') +
    (ed ? `<div class="it-fb"><input type="date" data-yat min="1800-01-01" max="2199-12-31" aria-label="日期" value="${esc(ed.at)}"><textarea data-ytx aria-label="现实印证" placeholder="现实印证">${esc(ed.text)}</textarea><div><button type="button" class="fb-btn ghost" data-mb="yno">取消</button><button type="button" class="fb-btn" data-mb="ygo">入簿</button></div></div>` : '');
}
const np = o => o._p ? '<span class="tc-np">未入簿</span>' : '';
const X = (act, id, n) => `<button type="button" class="x" data-mb="${act}" data-id="${esc(id)}" aria-label="${n}" title="${n}">×</button>`;
function featHTML(f) {
  const id = esc(f.id), t = f.tags || [];
  return `<article class="fc"><div class="fc-h">${cell(f, 'dim', 'fc-l', '标签', true)}${np(f)}<span class="sp"></span>${X('fdel', f.id, '删去这条')}</div>` +
    (f.dim ? '' : `<div class="tg fc-d">${TC.DIMS.map(d => `<button type="button" data-keep data-mb="fdim" data-v="${d}" data-id="${id}">${d}</button>`).join('')}</div>`) +
    cell(f, 'text', 'fc-x', '象') + cell(f, 'li', 'fc-li', '理法') + proofHTML(f) +
    `<div class="fc-f">${S.byId[f.id] && !(yEd && yEd.fid === f.id) ? `<button type="button" data-mb="proof" data-id="${id}">＋ 现实印证</button>` : ''}<span class="sp"></span><span class="fc-t" role="group" aria-label="体系">${TC.TAGS.map(x => `<button type="button" data-keep data-mb="ftag" data-v="${x.k}" data-id="${id}" aria-pressed="${t.includes(x.k)}">${x.n}</button>`).join('')}</span></div></article>`;
}
// tag：只看用到这一家的特征
function pingHTML(c, tag) {
  const id = esc(c.id), sys = sysOf(c), L = S.feats.filter(f => f.cid === c.id && TC.hasTag(f, tag)).concat(nF && nF.cid === c.id && !S.byId[nF.id] ? [nF] : []);
  const has = TC.PING.filter(k => c[k.k]), em = TC.PING_SYS[sys].filter(k => !c[k]).map(k => TC.PING.find(x => x.k === k));
  const prop = (k, e) => `<span class="pp${e ? ' em' : ''}"><i>${k.n}</i>${cell(c, k.k, '', k.n, true)}</span>`;
  return `<section class="pg"><header class="pg-top">${cell(c, 'who', 'pg-who', '谁的点评', true)}${np(c)}<span class="sg" role="group" aria-label="体系">${TC.TAGS.map(t => `<button type="button" data-mb="csys" data-v="${t.k}" data-id="${id}" aria-pressed="${t.k === sys}">${t.n}</button>`).join('')}</span><span class="sp"></span><button type="button" class="lk" data-mb="paste" data-id="${id}">整段导入</button>${X('cdel', c.id, '删去这份点评')}</header>` +
    `<div class="pg-p">${has.map(k => prop(k)).join('')}${em.map(k => prop(k, true)).join('')}</div>` +
    cell(c, 'zong', 'pg-z', '总纲') + (S.byId[c.id] && canSplit(c.zong || '') ? `<button type="button" class="lk pg-s" data-mb="split" data-id="${id}">拆成特征</button>` : '') +
    `<div class="pg-m"><b>原局特征</b><span class="sp"></span><button type="button" class="lk" data-mb="featnew" data-id="${id}">＋ 记一条</button></div>${L.map(featHTML).join('')}</section>`;
}
// 点评里各个按钮
function pingAct(act, b, root) {
  const id = b.dataset.id, v = b.dataset.v, o = recOf(id);
  if (!o) return;
  if (act === 'csys') { putRec(o, { tag: v }); ST.emit(); return; }
  if (act === 'paste') { pasteForm(MB.personOf(o.pid), null, o); return; }
  if (act === 'ftag') {      // 光标还在卡片里，不重画，只改这一颗
    const t = o.tags || [], on = !t.includes(v);
    b.setAttribute('aria-pressed', on);
    putRec(o, { tags: on ? t.concat(v) : t.filter(x => x !== v) });
    return;
  }
  if (act === 'fdim') {
    const el = b.closest('.fc').querySelector('[data-f="dim"]'), had = typing();
    el.textContent = v; b.parentNode.hidden = true;
    putRec(o, { dim: v });
    if (had) focusCell(id, 'text', b.closest('.fc'));
    return;
  }
  if (act === 'featnew') {
    nF = { op: 'e', id: TC.uid(), made: Date.now(), pid: o.pid, cid: o.id, kind: 'yj', scope: 'yj', at: '', dim: '', text: '', li: '', tags: [sysOf(o)] };
    ST.emit(); focusCell(nF.id, 'text', root); return;
  }
  if (act === 'fdel') {
    if (nF && nF.id === id) { nF = null; ST.emit(); return; }
    const n = TC.proofs(S, id).length;
    if (!confirm(`删去「${o.dim || '这条特征'}」？${n ? `\n${n} 条现实印证仍留在时间轴里` : ''}`)) return;
    ST.stage([{ op: 'x', id: id }]); ST.emit(); return;
  }
  if (act === 'cdel') {
    if (nC && nC.id === id) { nC = nF = null; ST.emit(); return; }
    const L = S.feats.filter(f => f.cid === id);
    if (!confirm(`删去这份点评${L.length ? `和名下 ${L.length} 条特征` : ''}？`)) return;
    ST.stage([o].concat(L).map(x => ({ op: 'x', id: x.id }))); ST.emit();
  }
}
// 添一份点评：就地开一张空页
function pingForm(p, c, tag) {
  if (!p) { MB.noPerson(); return; }
  if (!c) c = nC = { op: 'c', id: TC.uid(), made: Date.now(), pid: p.id, who: '自断', tag: tag || pageTags()[0] || 'bazi' };
  lsSet(FOLD, '0');
  ST.emit(); focusCell(c.id, 'zong');
  const a = document.activeElement; if (a && a.closest('.pg')) a.closest('.pg').scrollIntoView({ block: 'center' });
}
const pageTags = () => { const d = document.body.dataset, t = d.bookTags != null ? d.bookTags.split(',') : [d.tool]; return t.filter(x => TC.TAG_N[x]); };      // 在哪家的盘上写，就先标哪家
const featRec = (c, f, i, t) => ({ op: 'e', id: TC.uid() + i, t: t, made: t, k: i, pid: c.pid, cid: c.id, kind: 'yj', scope: 'yj', at: '', dim: f.lab.trim(), text: f.text.trim(), li: f.li.trim(), tags: f.tags || pageTags() });
// 原始拆盘草稿：逐星逐相位写的那份，平时收着。tag 空就列各家的
const dOpen = new Set();
function draftHTML(pid, tag, add) {
  const L = S.drafts.filter(d => d.pid === pid && (!tag || d.tag === tag));
  return `<div class="dr">${L.map(d => `<details data-dr="${esc(d.id)}"${dOpen.has(d.id) ? ' open' : ''}><summary>原始拆盘草稿${tag ? '' : ' · ' + (TC.TAG_N[d.tag] || '')}${d._p ? ' <span class="tc-np">未入簿</span>' : ''}</summary><div class="dr-t">${esc(d.text)}</div><button type="button" class="pg-add" data-mb="draft" data-id="${esc(d.id)}">改草稿</button></details>`).join('')}` +
    (add && !L.some(d => d.tag === add) ? `<button type="button" class="pg-add" data-mb="draftnew" data-pid="${esc(pid)}" data-tag="${add}">＋ 原始拆盘草稿</button>` : '') + '</div>';
}
document.addEventListener('toggle', ev => { const d = ev.target; if (d.dataset && d.dataset.dr) dOpen[d.open ? 'add' : 'delete'](d.dataset.dr); }, true);
// 重画后把光标放回刚才那一处的实况框
function openV(root, e, v) {
  vEd = { id: e.id, v: v, note: vEd && vEd.id === e.id ? vEd.note : e.vnote || '' };
  ST.emit();
  const t = root && root.querySelector('[data-fb]');
  if (t) { t.focus(); t.setSelectionRange(t.value.length, t.value.length); }
}
document.addEventListener('input', ev => {
  if (!yEd || !ev.target.matches) return;
  if (ev.target.matches('[data-yat]')) yEd.at = ev.target.value; else if (ev.target.matches('[data-ytx]')) yEd.text = ev.target.value;
});
document.addEventListener('input', ev => { if (vEd && ev.target.matches && ev.target.matches('[data-fb]')) vEd.note = ev.target.value; });
document.addEventListener('click', ev => {
  const b = ev.target.closest && ev.target.closest('[data-mb]');
  if (!b) return;
  if (String(window.getSelection()).trim() && !/^BUTTON$/.test(b.tagName)) return;      // 在选字，不是要改
  const e = S.byId[b.dataset.id], act = b.dataset.mb, root = b.closest('.mb, .tc-note, #list');
  if (/^(csys|paste|ftag|fdim|featnew|fdel|cdel)$/.test(act)) { pingAct(act, b, root); return; }
  if (act === 'resend') { ST.resend(); return; }
  if (act === 'hideli') { lsSet(HIDE, lsGet(HIDE) === '1' ? '0' : '1'); syncLi(); ST.emit(); return; }
  if (act === 'vno') { vEd = null; ST.emit(); return; }
  if (act === 'vgo') {
    const o = vEd && S.byId[vEd.id], d = vEd;
    if (!o) return;
    const rec = Object.assign(TC.strip(o), { t: Date.now(), made: o.made || o._t0, verdict: d.v, vnote: d.note.trim() });
    ['verdict', 'vnote'].forEach(k => { if (!rec[k]) delete rec[k]; });
    vEd = null;
    write([rec]); return;
  }
  if (act === 'yno') { yEd = null; ST.emit(); return; }
  if (act === 'ygo') {
    const f = yEd && S.byId[yEd.fid], d = yEd;
    if (!f) return;
    if (!d.text.trim()) { root.querySelector('[data-ytx]').focus(); return; }
    if (!TC.normAt(d.at)) { root.querySelector('[data-yat]').focus(); return; }
    yEd = null;
    write([{ op: 'e', id: TC.uid(), t: Date.now(), pid: f.pid, fid: f.id, kind: 'jie', at: TC.normAt(d.at), text: d.text.trim(), tags: f.tags || [] }]); return;
  }
  if (act === 'draftnew') { draftForm({ pid: b.dataset.pid, tag: b.dataset.tag }); return; }
  if (!e) return;
  if (act === 'draft') { draftForm(e); return; }
  if (act === 'proof') { yEd = { fid: e.id, at: todayStr(), text: '' }; ST.emit(); const t = root && root.querySelector('[data-ytx]'); if (t) t.focus(); return; }
  if (act === 'edit') entryForm(e);
  else if (act === 'li') entryForm(e, null, 'li');
  else if (act === 'v') { if (b.dataset.v || e.verdict || vEd) openV(root, e, b.dataset.v); }
  else if (act === 'vnote') openV(root, e, e.verdict || '');
  else if (act === 'split') splitForm(e);
});

const CAL = (id, n) => `<button type="button" class="cal" data-cal="${id}" aria-label="${n}"><svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.2" aria-hidden="true"><rect x="2" y="3" width="12" height="11" rx="1.5"/><path d="M2 6.5h12M5.5 1.5v3M10.5 1.5v3"/></svg><input type="date" id="${id}" tabindex="-1" aria-hidden="true" min="1800-01-01" max="2199-12-31"></button>`;
document.body.insertAdjacentHTML('beforeend', `<div class="fb-modal" id="eModal" role="dialog" aria-modal="true" aria-label="记一笔">
  <form class="fb-modal-card tc-form ef" id="eForm" autocomplete="off">
    <div class="ef-r"><select id="ePid" class="who" aria-label="何人"></select><div class="sg" id="eKind" role="group" aria-label="类型"></div><span class="sp"></span><button class="lk" type="button" id="ePaste">整段导入</button></div>
    <div class="ef-r"><div class="sg" id="eScope" role="group" aria-label="时间"></div>
      <span class="ef-at" id="eFlow"><select id="eDy" aria-label="大运"></select><select id="eLn" aria-label="流年"></select><select id="eLy" aria-label="流月"></select><select id="eLr" aria-label="流日"></select></span>
      <span class="ef-at" id="eAtL"><input type="text" id="eAt" placeholder="2026-11-21 20:17" aria-label="日期，可只写年月">${CAL('eD', '选日期')}<button class="lk" type="button" id="eNow">此刻</button></span>
      <small id="eSay" aria-live="polite"></small></div>
    <div class="wr"><textarea id="eX" class="shi"></textarea><textarea id="eLi" class="li" placeholder="理法" aria-label="理法"></textarea><textarea id="eVn" class="yan" placeholder="实况" aria-label="事后实况"></textarea></div>
    <div class="ef-r" id="eVBox"><span class="ef-at"><input type="text" id="eDue" placeholder="应期" aria-label="应期，如 2027-03">${CAL('eDueD', '选应期')}</span><div class="sg" id="eV" role="group" aria-label="验证"></div></div>
    <div class="ef-r"><select id="eLei" class="cap" aria-label="领域"></select><div class="tg jx" id="eJx" role="group" aria-label="吉凶"></div><span class="sp"></span><div class="tg" id="eTags" role="group" aria-label="体系"></div></div>
    <div class="ctx" id="eCtx" hidden></div>
    <div class="acts">
      <button class="fb-btn ghost del" type="button" id="eDel" hidden>删除</button>
      <button class="fb-btn ghost" type="button" data-close>取消</button>
      <button class="fb-btn primary" id="eGo">入 簿</button>
    </div>
  </form>
</div>
<div class="fb-modal" id="sModal" role="dialog" aria-modal="true" aria-labelledby="sTitle">
  <form class="fb-modal-card tc-form sp-form" id="sForm" autocomplete="off">
    <h2 id="sTitle">拆成几条</h2>
    <div id="sList"></div>
    <p class="fb-fine" id="sMiss" role="status"></p>
    <div class="acts">
      <button class="fb-btn ghost" type="button" data-close>取消</button>
      <button class="fb-btn primary" id="sGo">入 簿</button>
    </div>
  </form>
</div>
<div class="fb-modal" id="gModal" role="dialog" aria-modal="true" aria-labelledby="gTitle">
  <form class="fb-modal-card tc-form sp-form" id="gForm" autocomplete="off">
    <h2 id="gTitle">原始拆盘草稿</h2>
    <textarea id="gX" aria-label="草稿" placeholder="逐星、逐相位"></textarea>
    <div class="acts">
      <button class="fb-btn ghost del" type="button" id="gDel" hidden>删去草稿</button>
      <button class="fb-btn ghost" type="button" data-close>取消</button>
      <button class="fb-btn primary">入 簿</button>
    </div>
  </form>
</div>
<div class="fb-modal" id="dModal" role="dialog" aria-modal="true" aria-labelledby="dTitle">
  <form class="fb-modal-card tc-form sp-form" id="dForm" autocomplete="off">
    <h2 id="dTitle">整段导入</h2>
    <textarea id="dSrc" aria-label="稿子" placeholder="【感情】&#10;象/断：……&#10;理法：……&#10;&#10;2026 丙午年【平】&#10;断语：……&#10;理法：……"></textarea>
    <div id="dView" hidden>
      <div class="two" id="dOfL"><label class="f">原局特征归到<select id="dOf"></select></label><label class="f" id="dWhoL">谁的点评<input type="text" id="dWho" maxlength="16"></label></div>
      <label class="f" id="dZL">总纲<textarea id="dZ" class="li"></textarea></label>
      <div class="f"><span class="fb-label" style="margin:0">体系</span><div class="tg" id="dTags"></div></div>
      <div id="dList" class="sp-list"></div>
    </div>
    <p class="fb-fine" id="dSay" role="status"></p>
    <details class="dr" id="dSkip" hidden></details>
    <div class="acts">
      <button class="fb-btn ghost lead" type="button" id="dBack" hidden>回去改稿</button>
      <button class="fb-btn ghost" type="button" data-close>取消</button>
      <button class="fb-btn primary" id="dGo">分 条</button>
    </div>
  </form>
</div>
`);

/* ================ 表单 ================ */
const snap = m => [...m.querySelectorAll('input, textarea, select')].map(i => i.type === 'checkbox' || i.type === 'radio' ? i.checked : i.value).join('\u0001');
function modal(id, on) {
  $(id).classList.toggle('on', on);
  document.documentElement.classList.toggle('fb-noscroll', on);
  if (on) { $(id).scrollTop = 0; growAll($(id)); $(id)._was = snap($(id)); }
}
// 正文框跟着字长高；浏览器自己会的（field-sizing）就不管
const GROW = !(window.CSS && CSS.supports('field-sizing', 'content'));
function grow(t) { if (GROW) { t.style.height = 'auto'; t.style.height = t.scrollHeight + 'px'; } }
function growAll(m) { if (GROW) m.querySelectorAll('textarea').forEach(grow); }
document.addEventListener('input', ev => { if (ev.target.matches && ev.target.matches('.tc-form textarea, .it-fb textarea, .tc-note textarea')) grow(ev.target); });
function bindModal(m) {
  // 写了一半时，误点外面不关；按 Esc 先问一声
  m.addEventListener('click', e => { if (e.target.hasAttribute('data-close') || (e.target === m && snap(m) === m._was)) modal(m.id, false); });
  m.addEventListener('keydown', e => { if (e.key === 'Escape' && (snap(m) === m._was || confirm('写了还没入簿，丢掉？'))) modal(m.id, false); });
}
['eModal', 'sModal', 'dModal', 'gModal'].forEach(id => bindModal($(id)));
const nowAt = () => { const d = new Date(); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`; };
const atInput = at => (at || '').replace('T', ' ');
function chips(el, name, items, sel, type) {
  el.innerHTML = items.map(([k, n]) => `<label><input type="${type}" name="${name}" value="${k}"${sel.includes(k) ? ' checked' : ''}>${n}</label>`).join('');
}
const picked = el => (el.querySelector('input:checked') || {}).value || '';
/* —— 挂在哪里：大运 → 流年 → 流月 → 流日，逐级选单 —— */
const F = { y: NOW_Y, k: 0, day: '' };          // 选到的流年、第几个流月、哪一天
const formPerson = () => MB.personOf($('ePid').value);
const formTz = () => { const p = formPerson(); return p && p.birth && p.birth.tz != null ? p.birth.tz : 8; };
const formChart = () => { const p = formPerson(); return p ? chartOf(p.birth) : null; };
const todayStr = () => nowAt().slice(0, 10);
function flowFrom(o) {          // 由一条记录、预设或日期定出 F
  const p = TC.parseAt(o.at);
  F.y = o.y || (o.scope === 'dy' || o.scope === 'ln' ? p && p.y : p && (TC.flowOf(o) || {}).y) || TC.flowOf({ at: todayStr() }).y;
  const f = p && p.d ? TC.flowOf(o) : TC.flowOf({ at: todayStr() });
  F.k = Math.max(0, BZ.liuyue(F.y).findIndex(m => m.name === (o.ym || (f && f.y === F.y ? f.ym : ''))));
  F.day = p && p.d ? o.at.slice(0, 10) : todayStr();
}
const opt = (v, n, on) => `<option value="${esc(v)}"${on ? ' selected' : ''}>${esc(n)}</option>`;
const jxOpts = v => opt('', '吉凶', !v) + Object.keys(TC.JX).map(k => opt(k, TC.JX[k], k === v)).join('');
const mdOf = at => { const p = TC.parseAt(at); return p.mo + '/' + p.d; };
const hm = (t, tz) => { const d = new Date(t + tz * 3600e3); return pad(d.getUTCHours()) + ':' + pad(d.getUTCMinutes()); };
function drawFlow() {
  const sc = picked($('eScope')), C = formChart(), tz = formTz(), lv = { dy: 1, ln: 2, ly: 3, lr: 4 }[sc] || 0;
  $('eFlow').hidden = !lv; $('eAtL').hidden = !!lv;
  $('eDy').hidden = lv !== 1; $('eLn').hidden = lv < 2; $('eLy').hidden = lv < 3; $('eLr').hidden = lv < 4;
  if (!lv) { say(); return; }
  const D = C ? C.yun.dayun : [], by = C ? C.std.y : null;
  if (lv === 1) {
    let cur = D.find(d => F.y >= d.startYear && F.y <= d.endYear);
    if (!cur && D.length) { cur = D[0]; F.y = cur.startYear; }
    $('eDy').innerHTML = D.length ? D.map(d => opt(d.startYear, `${d.name} · ${d.startYear}–${d.endYear}`, d === cur)).join('') : '<option value="">没有生辰，排不出大运</option>';
    say(); return;
  }
  // 流年一张单子，按大运分组；没有生辰的直接列年份
  const row = y => opt(y, `${y} ${BZ.gzName(BZ.yearGZ(y))}${by != null && y >= by ? ` · ${y - by + 1}岁` : ''}`, y === F.y), span = (a, b) => Array.from({ length: Math.max(0, b - a + 1) }, (_, i) => row(a + i)).join('');
  const grp = (n, a, b) => b < a ? '' : `<optgroup label="${n}">${span(a, b)}</optgroup>`, end = D.length ? D[D.length - 1].endYear : 0;
  $('eLn').innerHTML = D.length ? grp('童限', by, C.yun.start.y - 1) + D.map(d => grp(d.name + '大运', d.startYear, d.endYear)).join('') + grp('生前', Math.min(F.y, by - 60), by - 1) + grp('其后', end + 1, Math.max(F.y, end)) : span(Math.min(F.y, 1900), Math.max(F.y, 2099));
  if (lv < 3) { say(); return; }
  const M = BZ.liuyue(F.y);
  F.k = Math.min(M.length - 1, F.k);
  $('eLy').innerHTML = M.map((m, k) => { const L = TC.monthDays(F.y, k, tz); return opt(k, `${m.name}月 · ${m.jie} ${mdOf(L[0].at)}`, k === F.k); }).join('');
  if (lv < 4) { say(); return; }
  const L = TC.monthDays(F.y, F.k, tz);
  if (!L.some(r => r.at === F.day)) F.day = L[0].at;
  $('eLr').innerHTML = L.map(r => opt(r.at, `${mdOf(r.at)} ${r.rd}日${r.jie ? ` · ${r.jie} ${hm(r.jieT, tz)} ${r.tail ? '前' : '起'}` : ''}`, r.at === F.day)).join('');
  say();
}
// 把选到的写成记录里的时间几项
function flowRec() {
  const sc = picked($('eScope'));
  if (sc === 'dy') { const d = ((formChart() || { yun: { dayun: [] } }).yun.dayun).find(x => F.y >= x.startYear && F.y <= x.endYear); return d ? { at: String(d.startYear), dy: d.name } : null; }
  if (sc === 'ln') return { at: String(F.y) };
  const m = BZ.liuyue(F.y)[F.k], L = TC.monthDays(F.y, F.k, formTz());
  if (sc === 'ly') return { at: L[0].at, to: L.filter(r => !r.tail).pop().at, y: F.y, ym: m.name };
  const r = L.find(x => x.at === F.day);
  return { at: r.at, y: F.y, ym: m.name, rd: r.rd };
}
// 底下一行：选出来的是哪天、什么干支
function say() {
  const sc = picked($('eScope'));
  let t = '';
  if (!sc) { const at = TC.normAt($('eAt').value); t = at ? gzAt(at) : ''; }
  else if (sc === 'ly' || sc === 'lr') { const r = flowRec(); t = `${BZ.gzName(BZ.yearGZ(F.y))}年 ${TC.flowLabel(Object.assign({ scope: sc }, r))}`; }
  $('eSay').textContent = t;
}
$('eDy').onchange = () => { const y = +$('eDy').value; F.y = NOW_Y >= y && NOW_Y <= y + 9 ? NOW_Y : y; drawFlow(); };
$('eLn').onchange = () => { F.y = +$('eLn').value; drawFlow(); };
$('eLy').onchange = () => { F.k = +$('eLy').value; drawFlow(); };
$('eLr').onchange = () => { F.day = $('eLr').value; say(); };
// 手写与日历合一：点小日历选了日子，填进手写框，原先写的钟点留着
$('eAt').oninput = say;
$('eD').onchange = () => { const d = $('eD').value, m = /\d{1,2}:\d{2}\s*$/.exec($('eAt').value); if (d) $('eAt').value = d + (m ? ' ' + m[0].trim() : ''); say(); };
$('eDueD').onchange = () => { if ($('eDueD').value) $('eDue').value = $('eDueD').value; };
document.addEventListener('click', ev => {
  const b = ev.target.closest && ev.target.closest('[data-cal]'); if (!b) return;
  const i = $(b.dataset.cal), at = TC.normAt(b.previousElementSibling.value), p = TC.parseAt(at);
  i.value = p && p.d ? at.slice(0, 10) : '';
  try { i.showPicker(); } catch (e) { i.focus(); }
});
function syncForm() {
  const yu = picked($('eKind')) === 'yu', n = yu ? '断语' : '事';
  $('eVBox').hidden = !yu;
  $('eVn').hidden = !yu || (!picked($('eV')) && !$('eVn').value);      // 核过才写实况
  $('eX').placeholder = n; $('eX').setAttribute('aria-label', n);
}
let eEdit = null, eCtx = null;
function entryForm(e, preset, at) {
  eEdit = e || null; preset = preset || {};
  eCtx = e ? e.chart || null : preset.chart || null;
  const opts = S.people.map(p => `<option value="${esc(p.id)}">${esc(p.name)}${p.rel ? '（' + esc(p.rel) + '）' : ''}</option>`).join('');
  $('ePid').innerHTML = (S.people.length ? '' : '<option value="">（簿上还没有人）</option>') + opts;
  $('ePid').value = (e && e.pid) || preset.pid || MB.curPid() || (S.people[0] && S.people[0].id) || '';
  const scope = e ? e.scope || '' : preset.scope || '';
  chips($('eScope'), 'es', [['dy', '大运'], ['ln', '流年'], ['ly', '流月'], ['lr', '流日'], ['', '日期']], [scope], 'radio');
  const src = Object.assign({}, e || preset, { scope: scope, at: TC.normAt((e ? e.at : preset.at) || '') });
  flowFrom(src);
  const y0 = scope ? F.y : 0;
  const kind0 = (e && e.kind) || preset.kind || (scope && y0 ? (y0 < NOW_Y ? 'jie' : 'yu') : 'jie');
  chips($('eKind'), 'ek', [['shi', '实事复盘'], ['yu', '事前推演']], [kind0 === 'yu' ? 'yu' : 'shi'], 'radio');
  chips($('eTags'), 'et', TC.TAGS.map(t => [t.k, t.n]), (e && e.tags) || preset.tags || [], 'checkbox');
  chips($('eV'), 'ev', [['', '未验'], ['ying', '应'], ['ban', '半应'], ['wei', '未应']], [(e && e.verdict) || ''], 'radio');
  chips($('eJx'), 'ej', [['ji', '吉'], ['ping', '平'], ['xiong', '凶']], [(e && e.jx) || ''], 'checkbox');
  $('eLei').innerHTML = '<option value="">领域</option>' + TC.LEI.map(x => `<option value="${x.k}">${x.n}</option>`).join('');
  $('eLei').value = (e && e.lei) || '';
  $('eAt').value = scope ? '' : atInput(src.at);
  $('eDue').value = atInput(e && e.due);
  $('eX').value = e ? TC.shi(e) : '';
  $('eLi').value = (e && e.li) || '';
  $('eVn').value = (e && e.vnote) || '';
  $('eCtx').hidden = !eCtx;
  if (eCtx) $('eCtx').innerHTML = `${esc(TOOL_N[eCtx.tool] || '')}${eCtx.sum ? ' · ' + esc(eCtx.sum) : ''} <button type="button" class="x" id="eCtxX" aria-label="不带原盘" title="不带原盘">×</button>`;
  if (eCtx) $('eCtxX').onclick = () => { eCtx = null; $('eCtx').hidden = true; };
  $('eModal').setAttribute('aria-label', e ? '改这一笔' : '记一笔');
  $('eDel').hidden = !e; $('ePaste').hidden = !!e;
  [$('eKind'), $('eV')].forEach(x => x.querySelectorAll('input').forEach(i => i.onchange = syncForm));
  let was = scope;
  $('eScope').querySelectorAll('input').forEach(i => i.onchange = () => {      // 换挂法时把已选的时间带过去
    const sc = picked($('eScope')), at = TC.normAt($('eAt').value);
    if (!was && at) flowFrom({ at: at });
    if (!sc && was === 'lr') $('eAt').value = F.day;
    was = sc;
    drawFlow();
  });
  $('ePid').onchange = drawFlow;
  drawFlow(); syncForm();
  modal('eModal', true);
  setTimeout(() => $(at === 'li' ? 'eLi' : 'eX').focus(), 60);
}
$('eNow').onclick = () => { $('eAt').value = nowAt(); say(); };
$('eJx').addEventListener('change', ev => { if (ev.target.checked) $('eJx').querySelectorAll('input').forEach(i => { i.checked = i === ev.target; }); });      // 三选一，再点一下取消
$('eForm').addEventListener('keydown', ev => { if (ev.key === 'Enter' && (ev.metaKey || ev.ctrlKey)) { ev.preventDefault(); $('eForm').requestSubmit(); } });
$('eForm').addEventListener('submit', async ev => {
  ev.preventDefault();
  const pid = $('ePid').value;
  if (!pid) { modal('eModal', false); MB.noPerson(); return; }
  const scope = picked($('eScope'));
  let W;
  if (scope) {
    W = flowRec();
    if (!W) { toast('此人没有生辰，挂不上大运'); return; }
  } else {
    W = { at: TC.normAt($('eAt').value) };
    if ($('eAt').value.trim() && !W.at) { toast('日期认不出，写成 2026-11-21 20:17、2026-11 或 2026'); $('eAt').focus(); return; }
  }
  const due = TC.normAt($('eDue').value);
  if ($('eDue').value.trim() && !due) { toast('应期认不出，写成 2027-03 或 2027'); $('eDue').focus(); return; }
  const yu = picked($('eKind')) === 'yu', kind = yu ? 'yu' : eEdit && eEdit.kind !== 'yu' ? eEdit.kind : 'jie';
  const text = $('eX').value.trim(), li = $('eLi').value.trim();
  if (!text && !li) { toast('还没写正文'); $('eX').focus(); return; }
  const old = eEdit ? TC.strip(eEdit) : { op: 'e', id: TC.uid() };
  ['at', 'to', 'y', 'ym', 'rd', 'dy'].forEach(k => delete old[k]);
  const rec = Object.assign(old, W, {
    op: 'e', t: Date.now(), pid: pid, kind: kind, scope: scope, title: '', text: text, li: li,
    tags: [...$('eTags').querySelectorAll('input:checked')].map(i => i.value), lei: $('eLei').value, jx: picked($('eJx'))
  }, yu ? { due: due, verdict: picked($('eV')), vnote: $('eVn').value.trim() } : {});      // 改成实事时，原先写过的应期、实况仍留在记录里
  if (eEdit) { rec.made = rec.made || eEdit._t0; if ((eEdit.lei || '') !== $('eLei').value) delete rec.dim; }      // 改选了领域，原先自写的标签就不要了
  if (eCtx) rec.chart = eCtx; else delete rec.chart;
  ['lei', 'due', 'verdict', 'vnote', 'scope', 'jx', 'li', 'title', 'made'].forEach(k => { if (!rec[k]) delete rec[k]; });
  modal('eModal', false);
  await write([rec]);
});
$('eDel').onclick = () => {
  if (!eEdit || !confirm('删去这一笔？')) return;
  modal('eModal', false);
  write([{ op: 'x', id: eEdit.id, t: Date.now() }]);
};

/* —— 原始拆盘草稿 —— */
let gOf = null;
function draftForm(d) {
  gOf = d;
  $('gTitle').textContent = '原始拆盘草稿 · ' + (TC.TAG_N[d.tag] || '');
  $('gX').value = d.text || '';
  $('gDel').hidden = !d.id;
  modal('gModal', true);
  setTimeout(() => $('gX').focus(), 60);
}
$('gForm').addEventListener('submit', ev => {
  ev.preventDefault();
  const text = $('gX').value.replace(/\s+$/, '');
  if (!text.trim()) { $('gX').focus(); return; }
  const rec = { op: 'd', id: gOf.id || TC.uid(), t: Date.now(), pid: gOf.pid, tag: gOf.tag, text: text };
  dOpen.add(rec.id);
  modal('gModal', false);
  write([rec]);
});
$('gDel').onclick = () => {
  if (!gOf.id || !confirm('删去这份草稿？')) return;
  modal('gModal', false);
  write([{ op: 'x', id: gOf.id, t: Date.now() }]);
};

/* —— 拆成几条 ——
   旧的整段原样摆出来，先按行分好，断在哪里、哪些字归「理」都由人定；按了入簿才落笔。
   第一条沿用原来那条，其余是新的几条，时间、各家、头一回落笔的时刻都照原来的。拆完对一遍字，少了字先问。 */
let sOf = null, sP = [];
function splitForm(o) {
  sOf = o;
  const ping = o.op === 'c', src = ping ? o.zong : TC.shi(o);
  sP = TC.pieces(src).map((x, i) => ({ text: x, li: !ping && !i ? o.li || '' : '', lab: ping ? '' : o.lei || '', jx: ping ? '' : o.jx || '' }));
  $('sTitle').textContent = ping ? '拆成几条特征' : '拆成几条';
  drawSplit();
  modal('sModal', true);
}
const splitSrc = () => sOf.op === 'c' ? sOf.zong : TC.shi(sOf) + (sOf.li || '');
function sayMiss() {
  const m = TC.missing(splitSrc(), sP.map(p => p.text + p.li));
  $('sMiss').textContent = m ? `原文还有 ${m.length} 个字不在下面各条里：${m.slice(0, 40)}` : `共 ${sP.length} 条，原文的字都在`;
  $('sMiss').classList.toggle('bad', !!m);
  return m;
}
function drawSplit(i, k, pos) {
  const ping = sOf.op === 'c';
  $('sList').innerHTML = sP.map((p, n) => `<section class="sp-i" data-n="${n}"><div class="sp-h"><b>${n + 1}</b>` +
    (ping ? `<input type="text" data-k="lab" list="sDims" maxlength="40" placeholder="标签" aria-label="标签" value="${esc(p.lab)}">`
      : `<select data-k="lab" aria-label="领域">${opt('', '领域', !p.lab)}${TC.LEI.map(x => opt(x.k, x.n, x.k === p.lab)).join('')}</select><select data-k="jx" aria-label="吉凶">${jxOpts(p.jx)}</select>`) +
    `<span class="sp"></span>${n ? '<button type="button" data-s="up">并到上一条</button>' : ''}</div>
    <div class="wr"><textarea data-k="text" aria-label="${ping ? '象' : '事'}" placeholder="${ping ? '象' : '事'}">${esc(p.text)}</textarea><textarea data-k="li" class="li" aria-label="理法" placeholder="理法">${esc(p.li)}</textarea></div>
    <div class="sp-a"><button type="button" data-s="cut">从光标处断开</button><button type="button" data-s="li">光标后归到理法</button></div></section>`).join('') + (ping ? `<datalist id="sDims">${TC.DIMS.map(x => `<option value="${x}">`).join('')}</datalist>` : '');
  sayMiss(); growAll($('sList'));
  if (i != null) { const t = $('sList').querySelector(`[data-n="${i}"] [data-k="${k || 'text'}"]`); if (t) { t.focus(); if (pos != null) t.setSelectionRange(pos, pos); } }
}
$('sList').addEventListener('input', ev => {
  const s = ev.target.closest('[data-n]'), k = ev.target.dataset.k;
  if (s && k) { sP[+s.dataset.n][k] = ev.target.value; sayMiss(); }
});
$('sList').addEventListener('click', ev => {
  const b = ev.target.closest('[data-s]'); if (!b) return;
  const s = b.closest('[data-n]'), n = +s.dataset.n, p = sP[n], c = s.querySelector('[data-k="text"]').selectionStart;
  const join = (a, b) => [a, b].filter(Boolean).join('\n');
  if (b.dataset.s === 'up') { const q = sP[n - 1], at = q.text.length; q.text = join(q.text, p.text); q.li = join(q.li, p.li); sP.splice(n, 1); drawSplit(n - 1, 'text', at); return; }
  const a = p.text.slice(0, c).trim(), z = p.text.slice(c).trim();
  if (!z || (!a && b.dataset.s === 'cut')) { toast('先把光标点到要断开的地方'); return; }
  p.text = a;
  if (b.dataset.s === 'cut') { sP.splice(n + 1, 0, { text: z, li: '', lab: p.lab, jx: p.jx }); drawSplit(n + 1, 'text', 0); }
  else { p.li = join(z, p.li); drawSplit(n, 'li', 0); }
});
$('sForm').addEventListener('submit', ev => {
  ev.preventDefault();
  const L = sP.map(p => ({ text: p.text.trim(), li: p.li.trim(), lab: (p.lab || '').trim(), jx: p.jx })).filter(p => p.text || p.li), m = sayMiss();
  if (!L.length) return;
  if (m && !confirm(`原文有 ${m.length} 个字不在拆出的条目里：${m.slice(0, 60)}\n仍要入簿？`)) return;
  const t = Date.now(), made = sOf.made || sOf._t0, ops = [];
  if (sOf.op === 'c') {
    const c = Object.assign(TC.strip(sOf), { t: t }); delete c.zong;
    ops.push(c);
    L.forEach((p, i) => ops.push({ op: 'e', id: TC.uid() + i, t: t, made: made, k: i, pid: sOf.pid, cid: sOf.id, kind: 'yj', scope: 'yj', at: '', dim: p.lab, text: p.text, li: p.li }));
  } else L.forEach((p, i) => {
    const r = Object.assign(TC.strip(sOf), { t: t, made: made, k: i, title: '', text: p.text, li: p.li, lei: p.lab, jx: p.jx });
    if (i) { r.id = TC.uid() + i; delete r.verdict; delete r.vnote; }      // 应验与实况留在第一条，其余各条重新核
    if (p.lab !== (sOf.lei || '')) delete r.dim;
    ['title', 'li', 'lei', 'jx'].forEach(k => { if (!r[k]) delete r[k]; });
    ops.push(r);
  });
  modal('sModal', false);
  write(ops);
});

/* —— 整段贴入：外面拆好的稿子，认成一条条，看过再入簿 —— */
let dP = null, dR = null, dTags = [];
// 稿上的时间落到此人的运年上；对不上的写在 warn 里
function placeAt(w, C, dyNow) {
  const D = C ? C.yun.dayun : [], gzY = y => BZ.gzName(BZ.yearGZ(y));
  if (w.at) return { scope: '', at: w.at };
  if (w.dy) {
    const d = D.find(x => x.name === w.dy);
    if (d) return { scope: 'dy', at: String(d.startYear), dy: d.name, d: d, warn: w.y && Math.abs(w.y - d.startYear) > 1 ? `稿上写 ${w.y} 起，盘上是 ${d.startYear} 起` : '' };
    return { scope: 'dy', at: w.y ? String(w.y) : '', dy: w.dy, bad: !w.y, warn: C ? `此人的盘上没有${w.dy}大运` : '此人没有生辰，没法核对大运' };
  }
  let y = w.y;
  if (!y) {      // 只写了干支：先在上文那步大运里找，再找离今年最近的
    const a = dyNow ? dyNow.startYear : NOW_Y - 30, L = Array.from({ length: dyNow ? 10 : 61 }, (_, i) => a + i).filter(v => gzY(v) === w.gz);
    y = L.sort((p, q) => Math.abs(p - NOW_Y) - Math.abs(q - NOW_Y))[0] || 0;
    if (!y) return { scope: 'ln', at: '', bad: true, warn: `认不出${w.gz}是哪一年` };
  }
  const warn = w.gz && gzY(y) !== w.gz ? `${y} 是${gzY(y)}，稿上写${w.gz}` : '';
  if (w.mgz) {
    const k = BZ.liuyue(y).findIndex(m => m.name === w.mgz);
    if (k < 0) return { scope: 'ln', at: String(y), warn: `${y} 年没有${w.mgz}月` };
    const L = TC.monthDays(y, k, dP.birth && dP.birth.tz != null ? dP.birth.tz : 8);
    return { scope: 'ly', at: L[0].at, to: L.filter(r => !r.tail).pop().at, y: y, ym: w.mgz, warn: warn };
  }
  return { scope: 'ln', at: String(y), warn: warn };
}
// c：从哪份点评上点进来的，原局特征先归它
let dC = null;
function pasteForm(p, tags, c) {
  if (!p) { MB.noPerson(); return; }
  dP = p; dR = null; dC = c || null;
  if (!tags && c && c.tag) tags = [c.tag];
  modal('eModal', false);
  $('dTitle').textContent = '整段导入 · ' + p.name;
  $('dSrc').value = '';
  dTags = tags && tags.length ? tags : pageTags();
  stepD(false);
  modal('dModal', true);
  setTimeout(() => $('dSrc').focus(), 60);
}
function stepD(on) {
  $('dSrc').hidden = on; $('dView').hidden = $('dBack').hidden = !on;
  $('dGo').textContent = on ? '入 簿' : '分 条';
  if (!on) { dR = null; $('dSay').textContent = ''; $('dSkip').hidden = true; }
}
function readDraft() {
  const R = TC.parseDraft($('dSrc').value), C = chartOf(dP.birth);
  let dyNow = null, dup = 0;
  // 每条先看用语认是哪几家；认不出的随整篇：在盘上贴的随那张盘，不然随稿里用得最多的一家
  const seen = R.items.map(x => TC.tagsIn([x.lab, x.text, x.li].join('\n'))), cnt = k => seen.filter(t => t.includes(k)).length;
  const main = dTags.length ? dTags : [TC.TAGS.map(t => t.k).sort((a, b) => cnt(b) - cnt(a))[0]];
  const L = R.items.map((x, i) => {
    const r = { key: 'n:' + i, tags: seen[i].length ? seen[i] : main, fid: '', yj: !x.when, lab: x.lab, lei: '', jx: x.jx, text: x.text, li: x.li, vnote: x.vnote };
    if (r.yj) return r;
    r.W = placeAt(x.when, C, dyNow);
    if (r.W.d) dyNow = r.W.d;
    const y = +String(r.W.at).slice(0, 4) + (r.W.scope === 'dy' ? 9 : 0);
    r.kind = x.fact || (y && y < NOW_Y) || (x.when.at && TC.overdue({ at: r.W.at })) ? 'jie' : 'yu';
    r.lei = TC.leiOf(x.lab);
    return r;
  }).filter(r => {      // 同一处、同样的话已在簿上，就不再收
    const had = r.yj ? S.feats.some(f => f.pid === dP.id && f.text === r.text && (f.li || '') === r.li) : S.entries.some(e => e.pid === dP.id && (e.scope || '') === r.W.scope && e.at === r.W.at && TC.shi(e) === r.text && (e.li || '') === r.li);
    if (had) dup++;
    return !had;
  });
  const ping = TC.PING.filter(k => R.ping[k.k]), zong = R.ping.zong || '';
  if (!L.length && !ping.length && !zong) { $('dSay').textContent = dup ? `这 ${dup} 条簿上都有了` : '没认出条目'; return; }
  dR = { items: L, ping: R.ping, skip: R.skip, dup: dup, tag: main[0] };
  const cs = S.comments.filter(c => c.pid === dP.id);
  // 总纲各盘各写：已有的那份写过别的总纲，就另起一份
  const free = c => !zong || !c.zong || c.zong === zong, mine = c => dC ? c.id === dC.id : sysOf(c) === main[0];
  let at = cs.findIndex(c => mine(c) && free(c));
  if (at < 0 && !dC) at = cs.findIndex(c => !c.zong && !TC.PING.some(k => c[k.k]) && free(c));
  $('dOfL').hidden = !L.some(r => r.yj) && !ping.length && !zong;
  $('dZL').hidden = !zong; $('dZ').value = zong;
  chips($('dTags'), 'dt', TC.TAGS.map(t => [t.k, t.n]), main, 'checkbox');
  $('dOf').innerHTML = cs.map((c, i) => opt(c.id, `${c.who || '点评'} · ${TC.TAG_N[sysOf(c)]}`, i === at)).join('') + opt('', '新的一份', at < 0);
  $('dWho').value = (dC && nC === dC && dC.who) || '自断';
  $('dOf').onchange = () => { $('dWhoL').hidden = !!$('dOf').value; };
  $('dOf').onchange();
  stepD(true); drawDraft();
}
function drawDraft() {
  const pg = TC.PING.filter(k => dR.ping[k.k]).map(k => `<span><i>${k.n}</i>${esc(dR.ping[k.k])}</span>`).join('');
  let was = null;
  const cards = dR.items.filter(r => r.yj).map(r => [r.key, r.lab || r.text.slice(0, 12)]).concat(S.feats.filter(f => f.pid === dP.id).map(f => [f.id, f.dim || f.text.slice(0, 12)]));
  $('dList').innerHTML = (pg ? `<div class="pg-h">${pg}</div>` : '') + dR.items.map((r, n) => {
    const at = r.yj ? '原局' : r.W.bad ? '时日未详' : r.W.scope === 'dy' ? `${r.W.at} ${r.W.dy}大运` : label(Object.assign({}, r.W)), hd = at !== was ? `<h3 class="mb-dy">${esc(at)}</h3>` : '';
    was = at;
    return hd + `<section class="sp-i" data-n="${n}"><div class="sp-h"><b>${n + 1}</b><input type="text" data-k="lab" maxlength="40" placeholder="${r.yj ? '标签' : '领域'}" aria-label="标签" value="${esc(r.lab)}">` +
      (r.yj ? '' : `<select data-k="lei" aria-label="统计归到">${opt('', '不分领域', !r.lei)}${TC.LEI.map(x => opt(x.k, x.n, x.k === r.lei)).join('')}</select><select data-k="jx" aria-label="吉凶">${jxOpts(r.jx)}</select><select data-k="kind" aria-label="记什么">${opt('jie', '实事', r.kind === 'jie')}${opt('yu', '推演', r.kind === 'yu')}</select>`) +
      `<span class="sp-t" role="group" aria-label="用哪家看的">${TC.TAGS.map(t => `<button type="button" data-tg="${t.k}" aria-pressed="${r.tags.includes(t.k)}">${t.n}</button>`).join('')}</span>` + (!r.yj && r.kind === 'jie' && !r.W.scope && cards.length ? `<select data-k="fid" aria-label="印证哪张特征卡">${opt('', '不挂特征卡', !r.fid)}${cards.map(([k, n]) => opt(k, '印证「' + n + '」', k === r.fid)).join('')}</select>` : '') +
      `<span class="sp"></span><button type="button" class="x" data-del aria-label="去掉这条" title="去掉这条">×</button></div>${!r.yj && r.W.warn ? `<p class="sp-w">${esc(r.W.warn)}</p>` : ''}
      <div class="wr"><textarea data-k="text" aria-label="${r.yj ? '象' : '事或断语'}" placeholder="${r.yj ? '象' : '事'}">${esc(r.text)}</textarea><textarea data-k="li" class="li" aria-label="理法" placeholder="理法">${esc(r.li)}</textarea>${r.vnote ? `<textarea data-k="vnote" class="yan" aria-label="实况">${esc(r.vnote)}</textarea>` : ''}</div></section>`;
  }).join('');
  sayDraft(); growAll($('dList'));
}
function sayDraft() {
  $('dSay').textContent = `共 ${dR.items.length} 条` + (dR.dup ? `，另有 ${dR.dup} 条簿上已有，没再收` : '');
  $('dSkip').hidden = !dR.skip.length;
  $('dSkip').innerHTML = `<summary>略去 ${dR.skip.length} 行</summary><div class="dr-t">${esc(dR.skip.join('\n'))}</div>`;
}
$('dList').addEventListener('input', ev => {
  const s = ev.target.closest('[data-n]'), k = ev.target.dataset.k;
  if (!s || !k) return;
  const r = dR.items[+s.dataset.n]; r[k] = ev.target.value;
  if (k === 'lab' && !r.yj) { r.lei = TC.leiOf(r.lab); s.querySelector('[data-k="lei"]').value = r.lei; }
});
$('dList').addEventListener('click', ev => { if (ev.target.closest('[data-del]')) { const b = $('dForm').scrollTop; dR.items.splice(+ev.target.closest('[data-n]').dataset.n, 1); drawDraft(); $('dForm').scrollTop = b; } });
$('dList').addEventListener('click', ev => {
  const b = ev.target.closest('[data-tg]'); if (!b) return;
  const r = dR.items[+b.closest('[data-n]').dataset.n], k = b.dataset.tg;
  r.tags = r.tags.includes(k) ? r.tags.filter(x => x !== k) : r.tags.concat(k);
  b.setAttribute('aria-pressed', r.tags.includes(k));
});
$('dTags').addEventListener('change', ev => {      // 上面一勾，各条都跟着
  const k = ev.target.value, on = ev.target.checked, top = $('dForm').scrollTop;
  dR.items.forEach(r => { r.tags = r.tags.filter(x => x !== k).concat(on ? k : []); });
  drawDraft(); $('dForm').scrollTop = top;
});
$('dSrc').addEventListener('paste', () => setTimeout(() => { if (TC.parseDraft($('dSrc').value).items.length > 1) readDraft(); }, 0));      // 贴进来认得出就直接分
$('dBack').onclick = () => { stepD(false); $('dSrc').focus(); };
$('dForm').addEventListener('submit', ev => {
  ev.preventDefault();
  if (!dR) { readDraft(); return; }
  const t = Date.now(), ops = [], idOf = {}, zong = $('dZ').value.trim();
  const L = dR.items.filter(r => r.text.trim() || r.li.trim() || (r.vnote || '').trim()), yj = L.filter(r => r.yj), pk = TC.PING.filter(k => dR.ping[k.k]);
  if (yj.length || pk.length || zong) {
    const old = S.byId[$('dOf').value], c = old ? TC.strip(old) : { op: 'c', id: TC.uid(), made: t, pid: dP.id, tag: dR.tag, who: $('dWho').value.trim() || '自断' };
    if (dC && nC === dC) nC = null;
    let touched = !old;
    pk.forEach(k => {      // 那份点评上已写了别的，不盖掉，另记成一条特征
      const v = dR.ping[k.k];
      if (!c[k.k]) { c[k.k] = v; touched = true; } else if (c[k.k] !== v) yj.unshift({ lab: k.n, text: v, li: '', tags: [] });
    });
    if (zong && c.zong !== zong) { c.zong = c.zong ? c.zong + '\n\n' + zong : zong; touched = true; }
    if (touched) ops.push(Object.assign(c, { t: t }));
    yj.forEach((r, i) => { const f = featRec({ id: c.id, pid: dP.id }, r, i, t); idOf[r.key] = f.id; ops.push(f); });
  }
  L.filter(r => !r.yj).forEach((r, i) => {
    const W = Object.assign({}, r.W); ['d', 'warn', 'bad'].forEach(k => delete W[k]);
    const lab = r.lab.trim(), rec = Object.assign({ op: 'e', id: TC.uid() + 'n' + i, t: t, made: t, k: i, pid: dP.id, kind: r.kind, tags: r.tags, fid: idOf[r.fid] || (S.byId[r.fid] ? r.fid : '') }, W, { text: r.text.trim(), li: r.li.trim(), vnote: (r.vnote || '').trim(), lei: r.lei, jx: r.jx, dim: lab && lab !== TC.LEI_N[r.lei] ? lab : '' });
    ['li', 'vnote', 'lei', 'jx', 'dim', 'scope', 'fid'].forEach(k => { if (!rec[k]) delete rec[k]; });
    ops.push(rec);
  });
  if (!ops.length) { toast('没有要入簿的'); return; }
  modal('dModal', false);
  write(ops);
});
$('ePaste').onclick = () => pasteForm(MB.personOf($('ePid').value), [...$('eTags').querySelectorAll('input:checked')].map(i => i.value));

/* ================ 盘旁簿记 ================ */
const POS = 'mingbu.bookpos', FOLD = 'mingbu.bookfold';
const focusOf = () => (window.Fabao && Fabao.focus && Fabao.focus()) || {};
// 一条记录前面的时间：流年只写年与干支，细到月日的写全
function label(e) {
  const y = (TC.flowOf(e) || {}).y;
  if (e.scope === 'dy') return (e.dy || '') + '大运';
  if (!y) return '时日未详';
  if (!TC.parseAt(e.at).mo) return `${y} ${BZ.gzName(BZ.yearGZ(y))}`;
  const fl = TC.flowLabel(e);
  return fl ? `${y} ${fl}` : `${TC.fmtAt(e.at)}${TC.parseAt(e.at).d ? ' ' + (gzAt(e.at).split(' ')[2] || '') : ''}`;
}
function rowHTML(e, f) {
  const fl = TC.flowOf(e), on = !!fl && f.y != null && fl.y === f.y && (!f.ym || !fl.ym || fl.ym === f.ym);
  return itemHTML(e, { when: esc(label(e)), on: on });
}
function listHTML(p, f) {
  const mine = S.entries.filter(e => e.pid === p.id), C = chartOf(p.birth), by = C ? C.std.y : null;
  const yearOf = e => e.scope === 'dy' ? (TC.parseAt(e.at) || {}).y : (TC.flowOf(e) || {}).y;
  const asc = (a, b) => (yearOf(a) || 0) - (yearOf(b) || 0) || TC.byAt(a, b);
  let html = MB.comments(p.id).map(c => `<div class="mb-pc">${pingHTML(c)}</div>`).join('');
  const segs = C ? (C.yun.start.y > by ? [{ kid: true, startYear: by, endYear: C.yun.start.y - 1 }] : []).concat(C.yun.dayun) : [];
  const left = new Set(mine);
  segs.forEach(d => {
    const L = mine.filter(e => { const y = yearOf(e); return y >= d.startYear && y <= d.endYear && !(d.kid && e.scope === 'dy'); }).sort((a, b) => (b.scope === 'dy') - (a.scope === 'dy') || asc(a, b));
    if (!L.length) return;
    L.forEach(e => left.delete(e));
    html += `<div class="mb-dy${f.dy === d.startYear ? ' on' : ''}">${d.kid ? '童限' : d.name + '大运'}<small>${d.startYear}–${d.endYear} · ${d.startYear - by + 1}–${d.endYear - by + 1} 岁</small></div>` + L.map(e => rowHTML(e, f)).join('');
  });
  const rest = [...left].sort(asc);
  if (rest.length) html += (segs.length ? '<div class="mb-dy">其他</div>' : '') + rest.map(e => rowHTML(e, f)).join('');
  return html;
}
// 选在盘上的那一段，写成「记一笔」的预设
function presetOf(f) {
  if (f.day && f.ym) return { scope: 'lr', at: f.day, y: f.y, ym: f.ym };
  if (f.ym) return { scope: 'ly', y: f.y, ym: f.ym };
  if (f.y != null) return { scope: 'ln', at: String(f.y) };
  if (f.dy != null && f.dy > 0) return { scope: 'dy', at: String(f.dy) };
  return { scope: '', at: nowAt() };
}
// 落笔打哪几家的标签：body 的 data-book-tags 随时可改（合参右边换盘时会改），没写就用挂上时给的
const tagsOf = o => { const t = document.body.dataset.bookTags; return t != null ? t.split(',').filter(Boolean) : o.tags || []; };
// 在盘旁开「记一笔」；人不在簿上就先去添
MB.jot = function (o) {
  o = o || {};
  const p = MB.person(o.birth && o.birth());
  if (!p) { const i = document.querySelector('.mb-add input'); if (i) { i.scrollIntoView({ block: 'center' }); i.focus(); } MB.noPerson(); return; }
  const pre = presetOf(focusOf());
  let sum = '';
  try { sum = window.TONGCAN_SUM ? String(window.TONGCAN_SUM() || '').slice(0, 120) : ''; } catch (e) { /* 盘还没起 */ }
  entryForm(null, Object.assign(pre, { pid: p.id, tags: tagsOf(o), chart: pre.scope || !TOOL_N[o.tool] ? null : { tool: o.tool, url: location.pathname + location.search, sum: sum } }));
};
// 把盘上这个人添进命簿
MB.addPerson = function (name, b) {
  const nb = {};
  ['when', 'male', 'tz', 'lon', 'lat', 'sun', 'dst', 'city'].forEach(k => { if (b[k] != null && b[k] !== '') nb[k] = b[k]; });
  return write([{ op: 'p', id: TC.uid(), t: Date.now(), name: name, rel: '', birth: nb, note: '' }]);
};
MB.mount = function (el, o) {
  o = Object.assign({ tags: [] }, o);
  const box = document.createElement('section');
  box.className = 'fb-card mb'; box.setAttribute('aria-label', '簿中所记');
  const place = () => (o.up && lsGet(POS) === 'up' ? o.up : el).appendChild(box);
  place();
  let was = '';
  const birth = () => o.birth ? o.birth() : window.Fabao && Fabao.birth.page();
  function draw() {
    if (MB.hold(box)) return;
    const b = birth(), f = focusOf(), un = ST.unsent();
    box.hidden = !b || !b.when;
    if (box.hidden) return;
    const typing = box.querySelector('.mb-add input');
    if (typing && document.activeElement === typing && typing.dataset.k === b.when) return;      // 正在写名字，不重画
    const p = MB.person(b), n = p ? S.entries.filter(e => e.pid === p.id).length : 0, fold = lsGet(FOLD) === '1';
    const old = box.querySelector('.mb-b'), top = old ? old.scrollTop : 0;
    const moved = p && p.birth.when !== b.when ? `簿上生辰作 ${p.birth.when.replace('T', ' ')}` : '';
    box.innerHTML = `<div class="mb-h"><h3>命簿 · ${esc(p ? p.name : b.name || '未名')}</h3><small>${p ? n + ' 笔' : '不在簿上'}${moved ? ' · ' + esc(moved) : ''}</small><span class="sp"></span>${p ? '<button type="button" class="fb-btn" data-jot>＋ 记一笔</button><button type="button" class="fb-btn" data-ping>＋ 点评</button>' : ''}<span class="mb-as">${p ? `<a class="fb-btn ghost" href="/tongcan/?pid=${encodeURIComponent(p.id)}">翻簿</a>` : ''}${un ? `<button type="button" class="fb-btn ghost" data-mb="resend">未送 ${un}</button>` : ''}${p && !fold ? `<button type="button" class="fb-btn ghost" data-mb="hideli">${liText()}</button>` : ''}${o.up ? `<button type="button" class="fb-btn ghost" data-pos>${lsGet(POS) === 'up' ? '移到盘下' : '移到盘上'}</button>` : ''}<button type="button" class="fb-btn ghost" data-shut aria-expanded="${!fold}">${fold ? '展开' : '收起'}</button></span></div>` +
      (fold ? '' : p ? `<div class="mb-b">${listHTML(p, f) || '<p class="mb-em">还没有记录</p>'}</div>${draftHTML(p.id, tagsOf(o).length === 1 ? tagsOf(o)[0] : '', tagsOf(o).length === 1 && tagsOf(o)[0] === 'xingpan' ? 'xingpan' : '')}`
        : `<form class="mb-add"><input type="text" maxlength="24" aria-label="名字" placeholder="叫什么" value="${esc(b.name || '')}" data-k="${esc(b.when)}"><button class="fb-btn">添进命簿</button></form>`);
    const on = (s, fn) => { const x = box.querySelector(s); if (x) x.onclick = fn; };
    on('[data-jot]', () => MB.jot(o));
    on('[data-ping]', () => { pingForm(p, null); });
    on('[data-shut]', () => { lsSet(FOLD, fold ? '0' : '1'); draws.forEach(d => d()); });
    on('[data-pos]', () => { lsSet(POS, lsGet(POS) === 'up' ? 'down' : 'up'); place(); draw(); box.scrollIntoView({ block: 'nearest' }); });
    const add = box.querySelector('.mb-add');
    if (add) add.onsubmit = ev => { ev.preventDefault(); const i = add.querySelector('input'), v = i.value.trim(); if (!v) { i.focus(); return; } i.blur(); MB.addPerson(v, birth()); };
    // 换了人或换选了运年：簿记自己滚到那一段；只是改了一笔，停在原处
    const bb = box.querySelector('.mb-b');
    if (!bb) return;
    const k = [b.when, f.dy, f.y, f.ym].join('|'), hit = bb.querySelector('.it.on') || bb.querySelector('.mb-dy.on');
    bb.scrollTop = k !== was && hit ? Math.max(0, hit.offsetTop - 40) : k !== was ? 0 : top;
    was = k;
  }
  draws.push(draw);
  draw();
  return { draw: draw };
};
const draws = [], redraw = () => draws.forEach(d => d());
ST.on(redraw);
['fabao:birth', 'fabao:focus'].forEach(n => document.addEventListener(n, redraw));
// 别的标签页落了笔：这里也跟着添上
window.addEventListener('storage', e => { if (e.key === 'tongcan.pending.v1' && ST.key) ST.load(); });

Object.assign(MB, { $: $, esc: esc, toast: toast, pad: pad, NOW_Y: NOW_Y, TOOL_N: TOOL_N, chartOf: chartOf, pillarsOf: pillarsOf, gzAt: gzAt, item: itemHTML, pingCard: pingHTML, drafts: draftHTML, liText: liText, modal: modal, bindModal: bindModal, atInput: atInput, nowAt: nowAt, entry: entryForm, ping: pingForm, paste: pasteForm });
})();
