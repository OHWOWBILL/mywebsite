/* 星命同参 · 总簿（页面）。引擎、簿的取解与落笔在 tongcan.js（window.TC）。 */
(function () {
'use strict';
const $ = id => document.getElementById(id);
const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const toast = m => window.Fabao ? Fabao.toast(m) : alert(m);
const lsGet = k => { try { return localStorage.getItem(k); } catch (e) { return null; } };
const lsSet = (k, v) => { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, v); } catch (e) { /* 无痕模式 */ } };
const lsJSON = (k, d) => { try { const v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } };
const pad = n => String(n).padStart(2, '0');
const NOW_Y = new Date().getFullYear();

const LOCK_SRC = '/xingpan/dupan.json';
const TOOL_N = { bazi: '八字', qizheng: '七政', xingpan: '占星', ziwei: '紫微' };

const ST = new TC.Store();
let S = ST.S;
const view = { pid: '', kind: '', tag: '', q: '', rq: '', tab: 'dz' };
ST.on(s => { S = s; if (!$('book').hidden) render(); });

/* ================ 开簿 ================ */
async function fetchJSON(u) { const r = await fetch(u, { cache: 'no-store' }); if (!r.ok) throw new Error('fetch'); return r.json(); }
async function openBook() {
  $('lock').hidden = true; $('opening').hidden = false;
  await ST.load();
  if (ST.offline && !/^(localhost|127\.0\.0\.1)$/.test(location.hostname)) toast('总簿没取到，先显示本机未入簿的几笔');
  if (ST.bad) toast(ST.bad + ' 份解不开（钥匙不同？）');
  $('opening').hidden = true; $('book').hidden = false;
  render();
  intent();
}
async function boot() {
  try { if (await ST.useSaved()) { await openBook(); return; } } catch (e) { /* 再输口诀 */ }
  $('lock').hidden = false; $('opening').hidden = true;
  setTimeout(() => $('pw').focus(), 50);
}
$('lock').addEventListener('submit', async e => {
  e.preventDefault();
  $('go').disabled = true; $('msg').textContent = '';
  try {
    const lock = await fetchJSON(LOCK_SRC);
    const R = await TC.deriveKey($('pw').value, lock);
    await ST.useRaw(R.raw, $('keep').checked);
    $('pw').value = '';
    await openBook();
  } catch (err) {
    $('msg').textContent = err && err.message === 'fetch' ? '没取到钥匙，联网后再试' : '口诀不对，禁制未动';
  }
  $('go').disabled = false;
});
const write = ops => ST.write(ops);

function renderPend() {
  const pend = ST.pending(), names = Object.keys(pend);
  $('pend').hidden = !names.length;
  if (!names.length) return;
  const waiting = names.filter(n => pend[n].sent).length;
  $('pend').innerHTML = `<span>本机有 <b>${names.length}</b> 笔未入总簿${waiting ? `（${waiting} 笔已送出，等站点重建）` : ''}</span>` +
    `<button class="fb-btn" type="button" id="pendGo">再送</button><button class="fb-btn ghost" type="button" id="pendCp">复制密文</button>`;
  $('pendGo').onclick = () => ST.resend();
  $('pendCp').onclick = () => navigator.clipboard.writeText(ST.pendingText()).then(() => toast('已复制：每段一行文件名，下一行内容'), () => toast('复制没成'));
}

/* ================ 人 ================ */
const personOf = id => S.people.find(p => p.id === id) || null;
const pending = o => !!(o && o._p);
function birthLine(b) {
  if (!b || !b.when) return '生辰未详';
  return b.when.replace('T', ' ') + ' · ' + (b.male === false ? '坤' : '乾') + (b.city ? ' · ' + b.city : '');
}
const chartCache = {};
function chartOf(b) {
  if (!b || !b.when || !window.BZ) return null;
  const k = JSON.stringify(b);
  if (k in chartCache) return chartCache[k];
  const m = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/.exec(b.when);
  let C = null;
  if (m) try { C = BZ.chart({ y: +m[1], mo: +m[2], d: +m[3], h: +m[4], mi: +m[5], tz: b.tz != null ? b.tz : 8, dst: !!b.dst, lon: b.sun && b.lon != null ? b.lon : undefined, male: b.male !== false }); } catch (e) { C = null; }
  return (chartCache[k] = C);
}
const pillarsOf = b => { const C = chartOf(b); return C ? C.pillars.map(p => p.name).join(' ') : ''; };
// 某时间点的干支（年、年月、年月日、年月日时），按东八区；只写年时不分立春前后
function gzAt(at) {
  const p = TC.parseAt(at);
  if (!p || !window.BZ) return '';
  try {
    if (!p.mo) return BZ.gzName(BZ.yearGZ(p.y)) + '年';
    const C = BZ.chart({ y: p.y, mo: p.mo, d: p.d || 15, h: p.h != null ? p.h : 12, mi: p.mi || 0, tz: 8, male: true });
    if (!C) return '';
    const n = C.pillars.map(x => x.name), lab = ['年', '月', '日', '时'];
    return n.slice(0, p.h != null ? 4 : p.d ? 3 : 2).map((x, i) => x + lab[i]).join(' ');
  } catch (e) { return ''; }
}
function ageAt(b, at) {
  const p = TC.parseAt(at), m = /^(\d{4})-(\d{2})-(\d{2})/.exec((b && b.when) || '');
  if (!p || !m) return null;
  let a = p.y - +m[1];
  if (p.mo && (p.mo < +m[2] || (p.mo === +m[2] && p.d && p.d < +m[3]))) a--;
  return a;
}
// 在别的法宝里看这个人：整份换成此人的生辰再去
function openIn(tool, p) {
  const b = Object.assign({}, p.birth, { name: p.name });
  if (window.Fabao) Fabao.birth.replace(b);
  location.href = ({ bazi: '/bazi/', ziwei: '/ziwei/', qizheng: '/qizheng/', xingpan: '/xingpan/' })[tool] + (window.Fabao ? Fabao.birth.query(tool, b) : '');
}
const matchBirth = b => TC.matchBirth(S.people, b);

/* ================ 画 ================ */
function renderRoster() {
  const c = {};
  S.entries.forEach(e => { c[e.pid] = (c[e.pid] || 0) + 1; });
  const rq = view.rq.trim();
  const list = S.people.filter(p => !rq || (p.name + (p.rel || '')).includes(rq));
  $('roster').innerHTML = `<h3>名录 · ${S.people.length}</h3>` +
    (S.people.length > 8 ? `<input type="search" id="rq" placeholder="找人" value="${esc(view.rq)}" aria-label="找人">` : '') +
    `<button type="button" class="tc-who${view.pid ? '' : ' on'}" data-pid=""><span class="n">众人</span><span class="c">${S.entries.length}</span></button>` +
    list.map(p => `<button type="button" class="tc-who${view.pid === p.id ? ' on' : ''}${p.gone ? ' gone' : ''}" data-pid="${esc(p.id)}" title="${esc(birthLine(p.birth))}"><span class="n">${esc(p.name)}</span><span class="r">${esc(p.rel || '')}</span><span class="c">${c[p.id] || ''}</span></button>`).join('');
  $('roster').querySelectorAll('[data-pid]').forEach(b => b.onclick = () => { view.pid = b.dataset.pid; render(); window.scrollTo({ top: $('book').offsetTop - 60, behavior: 'smooth' }); });
  const rqIn = $('rq');
  if (rqIn) rqIn.oninput = () => { view.rq = rqIn.value; const pos = rqIn.selectionStart; renderRoster(); const n = $('rq'); n.focus(); n.setSelectionRange(pos, pos); };
}
function renderPerson() {
  const p = personOf(view.pid);
  $('person').hidden = $('ptabs').hidden = !p;
  if (!p) return;
  const pz = pillarsOf(p.birth), has = p.birth && p.birth.when;
  $('person').innerHTML = `<div class="tc-person-h"><b>${esc(p.name)}</b>${p.rel ? `<span>${esc(p.rel)}</span>` : ''}<span>${esc(birthLine(p.birth))}</span>${p.gone ? `<span>卒 ${esc(TC.fmtAt(p.gone) || p.gone)}</span>` : ''}${pending(p) ? '<span class="tc-np">未入簿</span>' : ''}</div>` +
    (pz ? `<div class="tc-pz">${pz}</div>` : '') +
    (p.note ? `<div class="tc-pnote">${esc(p.note)}</div>` : '') +
    `<div class="tc-links">${has ? ['bazi', 'ziwei', 'qizheng', 'xingpan'].map(t => `<button class="fb-btn" type="button" data-open="${t}">${TOOL_N[t]}</button>`).join('') : ''}` +
    `<button class="fb-btn primary" type="button" data-add>＋ 记一笔</button><button class="fb-btn ghost" type="button" data-edit>改</button></div>`;
  $('person').querySelectorAll('[data-open]').forEach(b => b.onclick = () => openIn(b.dataset.open, p));
  $('person').querySelector('[data-add]').onclick = () => entryForm(null, { pid: p.id });
  $('person').querySelector('[data-edit]').onclick = () => personForm(p);
  const T = [['dz', '断事笔记'], ['ping', '点评'], ['all', '全部记录']];
  $('ptabs').innerHTML = T.map(([k, n]) => `<button type="button" class="${view.tab === k ? 'on' : ''}" data-tab="${k}">${n}</button>`).join('');
  $('ptabs').querySelectorAll('button').forEach(b => b.onclick = () => { view.tab = b.dataset.tab; render(); });
}
function match(e) {
  if (view.pid && e.pid !== view.pid) return false;
  if (view.kind) {
    if (view.kind === 'yu-open') { if (e.kind !== 'yu' || e.verdict) return false; }
    else if (e.kind !== view.kind) return false;
  }
  if (view.tag && !(e.tags || []).includes(view.tag)) return false;
  const q = view.q.trim();
  if (q) {
    const p = personOf(e.pid);
    if (![e.title, e.text, e.vnote, e.dy, p && p.name, p && p.rel, e.chart && e.chart.sum].some(s => s && String(s).includes(q))) return false;
  }
  return true;
}
function verdictHTML(e) {
  if (e.kind !== 'yu') return '';
  const late = !e.verdict && TC.overdue(e);
  return `<div class="tc-v">${e.due ? `<span class="due${late ? ' late' : ''}">应期 ${esc(TC.fmtAt(e.due))}${late ? ' · 已到' : ''}</span>` : late ? '<span class="due late">已到期</span>' : ''}` +
    ['ying', 'ban', 'wei'].map(k => `<button type="button" class="${k}${e.verdict === k ? ' on' : ''}" data-v="${k}" data-id="${esc(e.id)}">${TC.VERDICT[k]}</button>`).join('') + '</div>' +
    (e.vnote ? `<div class="tc-vnote">${esc(e.vnote)}</div>` : '');
}
const atLabel = e => e.scope === 'dy' ? `${esc(e.dy || '')}大运 · ${esc(e.at)} 起` : TC.flowLabel(e) ? `${e.y} ${esc(TC.flowLabel(e))}` : esc(TC.fmtAt(e.at) || '时日未详');
function entryHTML(e) {
  const p = personOf(e.pid), gz = e.scope === 'dy' || TC.flowLabel(e) ? '' : gzAt(e.at), age = p && e.scope !== 'dy' ? ageAt(p.birth, e.at) : null;
  const tags = (e.tags || []).map(t => `<span class="tc-tag">${esc(TC.TAG_N[t] || t)}</span>`).join('');
  return `<article class="fb-card tc-e k-${esc(e.kind)}">
    <div class="tc-e-h"><span class="tc-k">${esc(TC.KIND[e.kind] || '')}</span><span class="tc-at">${atLabel(e)}</span>${gz ? `<span class="tc-gz">${gz}</span>` : ''}${age != null && age >= 0 ? `<span class="tc-gz">${age} 岁</span>` : ''}${e.jx ? `<span class="tc-jx ${e.jx}">【${TC.JX[e.jx]}】</span>` : ''}${!view.pid && p ? `<button type="button" class="tc-e-who" data-who="${esc(p.id)}">${esc(p.name)}</button>` : ''}${pending(e) ? '<span class="tc-np">未入簿</span>' : ''}</div>
    ${e.title ? `<div class="tc-e-t">${esc(e.title)}</div>` : ''}
    ${e.text ? `<div class="tc-e-x">${esc(e.text)}</div>` : ''}
    ${verdictHTML(e)}
    <div class="tc-e-f">${tags}${e.lei && TC.LEI_N[e.lei] ? `<span>${TC.LEI_N[e.lei]}</span>` : ''}${e.chart && e.chart.url ? `<a class="tc-chart" href="${esc(e.chart.url)}">${esc((TOOL_N[e.chart.tool] || '') + (e.chart.sum ? ' · ' + e.chart.sum : ' 原盘'))}</a>` : ''}${e.from ? `<span>迁自${esc(e.from)}</span>` : ''}<span class="sp"></span><button class="fb-btn ghost" type="button" data-edit="${esc(e.id)}">改</button></div>
  </article>`;
}
function bindList() {
  $('list').querySelectorAll('[data-edit]').forEach(b => b.onclick = () => entryForm(S.byId[b.dataset.edit]));
  $('list').querySelectorAll('[data-who]').forEach(b => b.onclick = () => { view.pid = b.dataset.who; render(); });
  $('list').querySelectorAll('[data-v]').forEach(b => b.onclick = () => {
    const e = S.byId[b.dataset.id]; if (!e) return;
    write([Object.assign(TC.strip(e), { t: Date.now(), verdict: e.verdict === b.dataset.v ? '' : b.dataset.v })]);
  });
}
function renderList() {
  const L = S.entries.filter(match);
  let html = '', yr = null;
  L.forEach(e => {
    const y = (TC.parseAt(e.at) || {}).y || '';
    if (y !== yr) { html += `<div class="tc-yr">${y || '时日未详'}</div>`; yr = y; }
    html += entryHTML(e);
  });
  if (!L.length) html = `<p class="fb-empty">${S.people.length ? (S.entries.length ? '没有合这几样的记录' : '簿上还没有记录') : '簿上还没有人<br>先添一人，或在簿务里迁入本机旧记'}</p>`;
  $('list').innerHTML = html;
  bindList();
}

/* —— 断事笔记：按大运、流年排的时间线（仿断事笔记本） —— */
function txtHTML(e, cls) {
  const body = [e.title, e.text].filter(Boolean).join('\n');
  return `<div class="tc-txt${cls ? ' ' + cls : ''}" data-edit="${esc(e.id)}" title="点一下改写">${esc(body)}${pending(e) ? '<span class="tc-np"> 未入簿</span>' : ''}</div>`;
}
function fineHTML(e) {
  const p = TC.parseAt(e.at), fl = TC.flowLabel(e);
  const lab = fl || TC.fmtAt(e.at).slice(5) + ' ' + gzAt(e.at).split(' ').slice(p.d ? 2 : 1).join(' ');
  return `<div class="tc-txt" data-edit="${esc(e.id)}"><b>${esc(lab)}</b>${e.kind !== 'qian' ? `<i>${TC.KIND[e.kind]}</i>` : ''}${e.jx ? `<i class="tc-jx ${e.jx}">${TC.JX[e.jx]}</i>` : ''}${esc([e.title, e.text].filter(Boolean).join('：'))}${pending(e) ? '<span class="tc-np"> 未入簿</span>' : ''}</div>` +
    (e.kind === 'yu' ? verdictHTML(e) : '');
}
function yearNode(p, y, L, age) {
  const main = L.filter(e => !TC.parseAt(e.at).mo), fine = L.filter(e => TC.parseAt(e.at).mo);
  const jx = (main.find(e => e.jx) || {}).jx;
  return `<div class="tc-yn"><span class="tc-dot"></span>
    <h5>${y}年 ${BZ.gzName(BZ.yearGZ(y))}${jx ? `<span class="tc-jx ${jx}">【${TC.JX[jx]}】</span>` : ''}<small>${age != null ? age + ' 岁' : ''}</small></h5>
    ${main.map(e => txtHTML(e) + (e.kind === 'yu' ? verdictHTML(e) : '')).join('')}
    ${fine.length ? `<div class="tc-fine">${fine.map(fineHTML).join('')}</div>` : ''}
    <button type="button" class="tc-addln" data-ly="${y}">＋ 记此年流月、流日</button>
  </div>`;
}
function renderDZ(p) {
  const C = chartOf(p.birth), mine = S.entries.filter(e => e.pid === p.id && match(e));
  const byYear = {}, dyN = {}, loose = [];
  mine.forEach(e => {
    const y = e.scope === 'dy' ? (TC.parseAt(e.at) || {}).y : (TC.flowOf(e) || {}).y;      // 按流年归，立春前的归上一年
    if (!y) { loose.push(e); return; }
    if (e.scope === 'dy') (dyN[y] = dyN[y] || []).push(e);
    else (byYear[y] = byYear[y] || []).push(e);
  });
  Object.keys(byYear).forEach(y => byYear[y].sort((a, b) => TC.atKey(a.at) - TC.atKey(b.at) || a.t - b.t));
  const by = C ? C.std.y : null;
  let html = '';
  if (C) {
    const blocks = [];
    if (C.yun.start.y > by) blocks.push({ name: '童限', startYear: by, endYear: C.yun.start.y - 1, kid: true });
    C.yun.dayun.forEach(d => blocks.push(d));
    blocks.forEach(d => {
      const now = NOW_Y >= d.startYear && NOW_Y <= d.endYear;
      const years = Array.from({ length: d.endYear - d.startYear + 1 }, (_, i) => d.startYear + i);
      const has = years.some(y => byYear[y]) || dyN[d.startYear];
      if (!has && !now) return;          // 没记过的大运不铺开，只留当下这一步
      const dn = dyN[d.startYear] || [];
      html += `<section class="tc-dy"><span class="tc-dot"></span>
        <div class="tc-dyh${now ? ' now' : ''}"><h4>${d.startYear}年 ${d.kid ? '童限' : d.name + '大运'}<small>${d.startYear}–${d.endYear} · ${d.startYear - by + 1}–${d.endYear - by + 1} 岁</small>${dn.find(e => e.jx) ? `<span class="tc-jx ${dn.find(e => e.jx).jx}">【${TC.JX[dn.find(e => e.jx).jx]}】</span>` : ''}</h4>
          ${dn.map(e => txtHTML(e) + (e.kind === 'yu' ? verdictHTML(e) : '')).join('')}
          ${d.kid ? '' : `<button type="button" class="tc-addln" data-dy="${d.startYear}|${d.name}">${dn.length ? '＋ 再记这步大运' : '＋ 记这步大运'}</button>`}
        </div>
        ${years.filter(y => byYear[y]).map(y => yearNode(p, y, byYear[y], y - by + 1)).join('')}
        <div class="tc-years" aria-label="记流年">${years.map(y => `<button type="button" class="${byYear[y] ? 'has' : ''}${y === NOW_Y ? ' now' : ''}" data-ln="${y}" title="记 ${y} 年">${BZ.gzName(BZ.yearGZ(y))}<br>${String(y).slice(2)}</button>`).join('')}</div>
      </section>`;
    });
    const before = Object.keys(byYear).map(Number).filter(y => y < by);
    if (before.length) html = `<section class="tc-dy"><span class="tc-dot"></span><div class="tc-dyh"><h4>生前</h4></div>${before.map(y => yearNode(p, y, byYear[y], null)).join('')}</section>` + html;
  } else {
    Object.keys(byYear).map(Number).sort((a, b) => a - b).forEach(y => {
      html += `<section class="tc-dy"><span class="tc-dot"></span>${yearNode(p, y, byYear[y], null).replace('class="tc-yn"', 'class="tc-yn" style="padding-left:0"').replace('<span class="tc-dot"></span>', '')}</section>`;
    });
    if (!html) html = '<p class="fb-empty">此人没有生辰，排不出大运<br>记的事按年份排在这里</p>';
  }
  if (loose.length) html += `<section class="tc-dy"><span class="tc-dot"></span><div class="tc-dyh"><h4>时日未详</h4>${loose.map(e => txtHTML(e)).join('')}</div></section>`;
  $('list').innerHTML = `<div class="tc-tl">${html}</div>`;
  $('list').querySelectorAll('[data-dy]').forEach(b => b.onclick = () => { const [y, n] = b.dataset.dy.split('|'); entryForm(null, { pid: p.id, scope: 'dy', at: y, dy: n }); });
  $('list').querySelectorAll('[data-ly]').forEach(b => b.onclick = () => entryForm(null, { pid: p.id, scope: 'ly', y: +b.dataset.ly }));
  $('list').querySelectorAll('[data-ln]').forEach(b => b.onclick = () => {
    const y = +b.dataset.ln, main = (byYear[y] || []).find(e => e.scope === 'ln' || !TC.parseAt(e.at).mo);
    main ? entryForm(main) : entryForm(null, { pid: p.id, scope: 'ln', at: String(y) });
  });
  bindList();
}

/* —— 点评：几份并排（旺衰、旺弱、格局、喜、忌、总结） —— */
function renderPing(p) {
  const L = S.comments.filter(c => c.pid === p.id);
  $('list').innerHTML = `<div class="tc-ping">${L.map(c => `<article class="fb-card tc-pc" data-c="${esc(c.id)}"><h4>${esc(c.who || '点评')}${pending(c) ? '<span class="tc-np"> 未入簿</span>' : ''}</h4>` +
    TC.PING.map(f => `<div class="r"><i>${f.n}</i><span class="${c[f.k] ? '' : 'em'}">${esc(c[f.k] || '—')}</span></div>`).join('') +
    (c.zong ? `<div class="z">${esc(c.zong)}</div>` : '') + '</article>').join('')}<button type="button" class="fb-card tc-pc add" id="cAdd">＋ 添一份点评</button></div>`;
  $('list').querySelectorAll('[data-c]').forEach(a => a.onclick = () => pingForm(p, S.byId[a.dataset.c]));
  $('cAdd').onclick = () => pingForm(p, null);
}

function renderBar() {
  const K = [['', '全部'], ['qian', '已验前事'], ['jie', '节点纪事'], ['yu', '预判'], ['yu-open', '待应']];
  $('kindSeg').innerHTML = K.map(([k, n]) => `<button type="button" class="${view.kind === k ? 'on' : ''}" data-k="${k}">${n}</button>`).join('');
  $('tagSeg').innerHTML = [['', '各家']].concat(TC.TAGS.map(t => [t.k, t.n])).map(([k, n]) => `<button type="button" class="${view.tag === k ? 'on' : ''}" data-t="${k}">${n}</button>`).join('');
  $('kindSeg').querySelectorAll('button').forEach(b => b.onclick = () => { view.kind = b.dataset.k; render(); });
  $('tagSeg').querySelectorAll('button').forEach(b => b.onclick = () => { view.tag = b.dataset.t; render(); });
  const yu = S.entries.filter(e => e.kind === 'yu'), done = yu.filter(e => e.verdict), hit = done.filter(e => e.verdict === 'ying').length + done.filter(e => e.verdict === 'ban').length * .5;
  $('sum').innerHTML = `<b>${S.people.length}</b> 人 · <b>${S.entries.length}</b> 笔` + (done.length ? ` · 预判已核 ${done.length}，应 ${Math.round(hit / done.length * 100)}%` : '');
}
function renderMain() {
  const p = personOf(view.pid);
  if (!p || view.tab === 'all') renderList();
  else if (view.tab === 'ping') renderPing(p);
  else renderDZ(p);
}
function render() { renderBar(); renderRoster(); renderPerson(); renderMain(); renderPend(); }
$('q').addEventListener('input', () => { view.q = $('q').value; renderMain(); });
document.addEventListener('fabao:person', () => {          // 命部条上换了人：簿也翻到那人
  const p = matchBirth(window.Fabao && Fabao.birth.load());
  if (p) { view.pid = p.id; render(); }
});

/* ================ 表单 ================ */
function modal(id, on) {
  $(id).classList.toggle('on', on);
  document.documentElement.classList.toggle('fb-noscroll', on);
}
document.querySelectorAll('.fb-modal').forEach(m => {
  m.addEventListener('click', e => { if (e.target === m || e.target.hasAttribute('data-close')) modal(m.id, false); });
  m.addEventListener('keydown', e => { if (e.key === 'Escape') modal(m.id, false); });
});
const nowAt = () => { const d = new Date(); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`; };
const atInput = at => (at || '').replace('T', ' ');
function chips(el, name, items, sel, type) {
  el.innerHTML = items.map(([k, n]) => `<label><input type="${type}" name="${name}" value="${k}"${sel.includes(k) ? ' checked' : ''}>${n}</label>`).join('');
}
const picked = el => (el.querySelector('input:checked') || {}).value || '';
/* —— 挂在哪里：大运 → 流年 → 流月 → 流日，逐级选单 —— */
const F = { y: NOW_Y, k: 0, day: '', all: false };          // 选到的流年、第几个流月、哪一天；all：不按大运，直接列年份
const formPerson = () => personOf($('ePid').value);
const formTz = () => { const p = formPerson(); return p && p.birth && p.birth.tz != null ? p.birth.tz : 8; };
const formChart = () => { const p = formPerson(); return p ? chartOf(p.birth) : null; };
const todayStr = () => nowAt().slice(0, 10);
function flowFrom(o) {          // 由一条记录、预设或日期定出 F
  const p = TC.parseAt(o.at);
  F.all = false;
  F.y = o.y || (o.scope === 'dy' || o.scope === 'ln' ? p && p.y : p && (TC.flowOf(o) || {}).y) || TC.flowOf({ at: todayStr() }).y;
  const f = p && p.d ? TC.flowOf(o) : TC.flowOf({ at: todayStr() });
  F.k = Math.max(0, BZ.liuyue(F.y).findIndex(m => m.name === (o.ym || (f && f.y === F.y ? f.ym : ''))));
  F.day = p && p.d ? o.at.slice(0, 10) : todayStr();
}
const opt = (v, n, on) => `<option value="${esc(v)}"${on ? ' selected' : ''}>${esc(n)}</option>`;
const mdOf = at => { const p = TC.parseAt(at); return p.mo + '/' + p.d; };
const hm = (t, tz) => { const d = new Date(t + tz * 3600e3); return pad(d.getUTCHours()) + ':' + pad(d.getUTCMinutes()); };
function drawFlow() {
  const sc = picked($('eScope')), C = formChart(), tz = formTz(), lv = { dy: 1, ln: 2, ly: 3, lr: 4 }[sc] || 0;
  $('eFlow').hidden = !lv; $('eAtL').hidden = !!lv;
  $('eLnL').hidden = lv < 2; $('eLyL').hidden = lv < 3; $('eLrL').hidden = lv < 4;
  if (!lv) { say(); return; }
  const D = C ? C.yun.dayun : [], by = C ? C.std.y : null;
  const segs = (lv > 1 && C && C.yun.start.y > by ? [{ name: '童限', startYear: by, endYear: C.yun.start.y - 1, kid: true }] : []).concat(D);
  let cur = segs.find(d => F.y >= d.startYear && F.y <= d.endYear);
  if (!cur && lv === 1 && segs.length) { cur = segs[0]; F.y = cur.startYear; }
  $('eDyL').hidden = lv > 1 && !segs.length;
  $('eDy').innerHTML = segs.length ? segs.map(d => opt(d.startYear, `${d.name} · ${d.startYear}–${d.endYear}`, !F.all && d === cur)).join('') + (lv > 1 ? opt('', '其他年份', F.all || !cur) : '')
    : '<option value="">（此人没有生辰，排不出大运）</option>';
  if (lv < 2) { say(); return; }
  const lo = cur && !F.all ? cur.startYear : 1900, hi = cur && !F.all ? cur.endYear : 2099;
  F.y = Math.min(hi, Math.max(lo, F.y));
  $('eLn').innerHTML = Array.from({ length: hi - lo + 1 }, (_, i) => lo + i).map(y => opt(y, `${y} ${BZ.gzName(BZ.yearGZ(y))}${by != null && y >= by ? ` · ${y - by + 1}岁` : ''}${y === NOW_Y ? ' · 今年' : ''}`, y === F.y)).join('');
  if (lv < 3) { say(); return; }
  const M = BZ.liuyue(F.y);
  F.k = Math.min(M.length - 1, F.k);
  $('eLy').innerHTML = M.map((m, k) => { const L = TC.monthDays(F.y, k, tz); return opt(k, `${m.name}月 · ${m.jie} ${mdOf(L[0].at)} 起`, k === F.k); }).join('');
  if (lv < 4) { say(); return; }
  const L = TC.monthDays(F.y, F.k, tz), today = todayStr();
  if (!L.some(r => r.at === F.day)) F.day = L[0].at;
  $('eLr').innerHTML = L.map(r => opt(r.at, `${mdOf(r.at)} ${r.rd}日${r.jie ? ` · ${r.jie} ${hm(r.jieT, tz)} ${r.tail ? '前' : '起'}` : ''}${r.at === today ? ' · 今天' : ''}`, r.at === F.day)).join('');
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
$('eDy').onchange = () => { const v = $('eDy').value; F.all = !v; if (v) { const y = +v, d = formChart().yun.dayun.find(x => x.startYear === y); F.y = d && NOW_Y >= d.startYear && NOW_Y <= d.endYear ? NOW_Y : y; } drawFlow(); };
$('eLn').onchange = () => { F.y = +$('eLn').value; drawFlow(); };
$('eLy').onchange = () => { F.k = +$('eLy').value; drawFlow(); };
$('eLr').onchange = () => { F.day = $('eLr').value; say(); };
// 日历与手写两边同步，以手写框的值为准
function pickToText() { const d = $('eD').value; if (!d) $('eH').value = ''; $('eAt').value = d ? d + ($('eH').value ? ' ' + $('eH').value : '') : ''; say(); }
function textToPick() { const at = TC.normAt($('eAt').value), p = TC.parseAt(at); $('eD').value = p && p.d ? at.slice(0, 10) : ''; $('eH').value = p && p.h != null ? at.slice(11) : ''; say(); }
$('eD').onchange = $('eH').onchange = pickToText;
$('eAt').oninput = textToPick;
$('eDueD').onchange = () => { $('eDue').value = $('eDueD').value; };
const dueToPick = () => { const at = TC.normAt($('eDue').value), p = TC.parseAt(at); $('eDueD').value = p && p.d ? at.slice(0, 10) : ''; };
$('eDue').oninput = dueToPick;
function syncForm() {
  const k = picked($('eKind'));
  $('eDueL').hidden = k !== 'yu';
  $('eVBox').hidden = k !== 'yu';
}
let eEdit = null, eCtx = null;
function entryForm(e, preset) {
  eEdit = e || null; preset = preset || {};
  eCtx = e ? e.chart || null : preset.chart || null;
  const opts = S.people.map(p => `<option value="${esc(p.id)}">${esc(p.name)}${p.rel ? '（' + esc(p.rel) + '）' : ''}</option>`).join('');
  $('ePid').innerHTML = (S.people.length ? '' : '<option value="">（簿上还没有人）</option>') + opts;
  $('ePid').value = (e && e.pid) || preset.pid || view.pid || (S.people[0] && S.people[0].id) || '';
  const scope = e ? e.scope || '' : preset.scope || '';
  chips($('eScope'), 'es', [['dy', '大运'], ['ln', '流年'], ['ly', '流月'], ['lr', '流日'], ['', '具体时日']], [scope], 'radio');
  const src = Object.assign({}, e || preset, { scope: scope, at: TC.normAt((e ? e.at : preset.at) || '') });
  flowFrom(src);
  const y0 = scope ? F.y : 0;
  const kind0 = (e && e.kind) || preset.kind || (scope && y0 ? (y0 < NOW_Y ? 'qian' : 'yu') : 'jie');
  chips($('eKind'), 'ek', TC.KIND_ORDER.map(k => [k, TC.KIND[k]]), [kind0], 'radio');
  chips($('eTags'), 'et', TC.TAGS.map(t => [t.k, t.n]), (e && e.tags) || preset.tags || [], 'checkbox');
  chips($('eV'), 'ev', [['', '待'], ['ying', '应'], ['ban', '半应'], ['wei', '未应']], [(e && e.verdict) || ''], 'radio');
  chips($('eJx'), 'ej', [['', '不标'], ['ji', '吉'], ['xiong', '凶']], [(e && e.jx) || ''], 'radio');
  $('eLei').innerHTML = '<option value="">（不分）</option>' + TC.LEI.map(x => `<option value="${x.k}">${x.n}</option>`).join('');
  $('eLei').value = (e && e.lei) || '';
  $('eAt').value = scope ? '' : atInput(src.at);
  $('eDue').value = atInput(e && e.due); dueToPick();
  $('eT').value = (e && e.title) || '';
  $('eX').value = (e && e.text) || '';
  $('eVn').value = (e && e.vnote) || '';
  $('eCtx').hidden = !eCtx;
  if (eCtx) $('eCtx').innerHTML = `带着：${esc(TOOL_N[eCtx.tool] || '')}${eCtx.sum ? ' · ' + esc(eCtx.sum) : ''} <button type="button" class="fb-btn ghost" id="eCtxX" style="padding:0 8px;font-size:12px">不带</button>`;
  if (eCtx) $('eCtxX').onclick = () => { eCtx = null; $('eCtx').hidden = true; };
  $('eTitle').textContent = e ? '改这一笔' : '记一笔';
  $('eDel').hidden = !e;
  $('eKind').querySelectorAll('input').forEach(i => i.onchange = syncForm);
  let was = scope;
  $('eScope').querySelectorAll('input').forEach(i => i.onchange = () => {      // 换挂法时把已选的时间带过去
    const sc = picked($('eScope')), at = TC.normAt($('eAt').value);
    if (!was && at) flowFrom({ at: at });
    if (!sc && was === 'lr') $('eAt').value = F.day;
    was = sc;
    if (!sc) textToPick();
    drawFlow();
  });
  $('ePid').onchange = drawFlow;
  textToPick(); drawFlow(); syncForm();
  modal('eModal', true);
  setTimeout(() => (e || scope ? $('eX') : $('eT')).focus(), 60);
}
$('eNow').onclick = () => { $('eAt').value = nowAt(); textToPick(); };
$('eForm').addEventListener('submit', async ev => {
  ev.preventDefault();
  const pid = $('ePid').value;
  if (!pid) { modal('eModal', false); personForm(null); toast('先添一人'); return; }
  const scope = picked($('eScope'));
  let W;
  if (scope) {
    W = flowRec();
    if (!W) { toast('此人没有生辰，挂不上大运'); return; }
  } else {
    W = { at: TC.normAt($('eAt').value) };
    if ($('eAt').value.trim() && !W.at) { toast('时间点写法认不出：如 2026-11-21 20:17、2026-11、2026'); $('eAt').focus(); return; }
  }
  const due = TC.normAt($('eDue').value);
  if ($('eDue').value.trim() && !due) { toast('应期写法认不出'); $('eDue').focus(); return; }
  const kind = picked($('eKind')) || 'jie';
  const title = $('eT').value.trim(), text = $('eX').value.trim();
  if (!title && !text) { toast('事由与细节至少写一样'); $('eX').focus(); return; }
  const old = eEdit ? TC.strip(eEdit) : { op: 'e', id: TC.uid() };
  ['at', 'to', 'y', 'ym', 'rd', 'dy'].forEach(k => delete old[k]);
  const rec = Object.assign(old, W, {
    op: 'e', t: Date.now(), pid: pid, kind: kind, scope: scope, title: title, text: text,
    tags: [...$('eTags').querySelectorAll('input:checked')].map(i => i.value), lei: $('eLei').value, jx: picked($('eJx')),
    due: kind === 'yu' ? due : '', verdict: kind === 'yu' ? picked($('eV')) : '',
    vnote: kind === 'yu' ? $('eVn').value.trim() : ''
  });
  if (eCtx) rec.chart = eCtx; else delete rec.chart;
  ['lei', 'due', 'verdict', 'vnote', 'scope', 'jx'].forEach(k => { if (!rec[k]) delete rec[k]; });
  modal('eModal', false);
  await write([rec]);
});
$('eDel').onclick = () => {
  if (!eEdit || !confirm('删去这一笔？')) return;
  modal('eModal', false);
  write([{ op: 'x', id: eEdit.id, t: Date.now() }]);
};

let pEdit = null, pBirth = null, pAfter = null;
function geoLine(b) {
  if (!b) return '';
  const bits = [];
  if (b.lon != null) bits.push('经 ' + b.lon);
  if (b.lat != null) bits.push('纬 ' + b.lat);
  if (b.tz != null) bits.push('UTC' + (b.tz >= 0 ? '+' : '') + b.tz);
  if (b.sun) bits.push('真太阳时');
  if (b.dst) bits.push('夏令时');
  return bits.length ? '经纬与时区：' + bits.join(' · ') : '';
}
function fillPerson(b, name) {
  pBirth = Object.assign({}, b || {});
  $('pW').value = (b && b.when) || '';
  $('pG').value = b && b.male === false ? '0' : '1';
  $('pC').value = (b && b.city) || '';
  if (name != null && !$('pN').value) $('pN').value = name;
  $('pGeo').textContent = geoLine(b);
}
function personForm(p) {
  pEdit = p || null;
  $('pN').value = (p && p.name) || '';
  $('pR').value = (p && p.rel) || '';
  $('pX').value = (p && p.note) || '';
  $('pGone').value = atInput(p && p.gone);
  fillPerson(p ? p.birth : null, null);
  const cur = window.Fabao && Fabao.birth.load();
  const curFree = cur && cur.when && !matchBirth(cur);
  $('pFromCur').hidden = !!p || !curFree;
  if (curFree) {
    $('pFromCur').textContent = '取命部正看的这位：' + (cur.name ? cur.name + ' · ' : '') + cur.when.replace('T', ' ');
    $('pFromCur').onclick = () => { fillPerson(cur, cur.name || ''); };
  }
  $('pTitle').textContent = p ? '改此人' : '添一人';
  $('pDel').hidden = !p;
  modal('pModal', true);
  setTimeout(() => $('pN').focus(), 60);
}
$('pW').addEventListener('change', () => { if (pBirth && pBirth.when !== $('pW').value) { pBirth = {}; $('pGeo').textContent = ''; } });
$('pForm').addEventListener('submit', async ev => {
  ev.preventDefault();
  const name = $('pN').value.trim();
  if (!name) { $('pN').focus(); return; }
  const gone = TC.normAt($('pGone').value);
  if ($('pGone').value.trim() && !gone) { toast('卒日写法认不出'); return; }
  const b = Object.assign({}, pBirth || {});
  const w = $('pW').value;
  if (w) b.when = w; else delete b.when;
  b.male = $('pG').value !== '0';
  const city = $('pC').value.trim(); if (city) b.city = city; else delete b.city;
  if (!b.when) ['tz', 'lon', 'lat', 'sun', 'dst'].forEach(k => delete b[k]);
  delete b.name; delete b.id;
  const rec = Object.assign(pEdit ? TC.strip(pEdit) : { op: 'p', id: TC.uid() }, { op: 'p', t: Date.now(), name: name, rel: $('pR').value.trim(), birth: b, note: $('pX').value.trim() });
  if (gone) rec.gone = gone; else delete rec.gone;
  modal('pModal', false);
  view.pid = rec.id;
  await write([rec]);
  if (pAfter) { const f = pAfter; pAfter = null; f(rec); }
});
$('pDel').onclick = () => {
  if (!pEdit) return;
  const n = S.entries.filter(e => e.pid === pEdit.id).length;
  if (!confirm(`删去「${pEdit.name}」${n ? `和名下 ${n} 笔记录` : ''}？`)) return;
  modal('pModal', false);
  const t = Date.now(), id = pEdit.id;
  view.pid = '';
  write([{ op: 'x', id: id, t: t }].concat(S.entries.filter(e => e.pid === id).map(e => ({ op: 'x', id: e.id, t: t })), S.comments.filter(c => c.pid === id).map(c => ({ op: 'x', id: c.id, t: t }))));
};
$('addE').onclick = () => entryForm(null, {});
$('addP').onclick = () => personForm(null);

let cEdit = null, cPid = '';
const C_F = { cWs: 'ws', cWr: 'wr', cGj: 'gj', cXi: 'xi', cJi: 'ji' };
function pingForm(p, c) {
  cEdit = c || null; cPid = p.id;
  $('cTitle').textContent = (c ? '改点评 · ' : '点评 · ') + p.name;
  $('cWho').value = (c && c.who) || (S.comments.some(x => x.pid === p.id) ? '' : '自断');
  Object.keys(C_F).forEach(id => { $(id).value = (c && c[C_F[id]]) || ''; });
  $('cZ').value = (c && c.zong) || '';
  $('cDel').hidden = !c;
  modal('cModal', true);
  setTimeout(() => $(c ? 'cZ' : 'cWho').focus(), 60);
}
$('cForm').addEventListener('submit', async ev => {
  ev.preventDefault();
  const rec = Object.assign(cEdit ? TC.strip(cEdit) : { op: 'c', id: TC.uid(), made: Date.now() }, { op: 'c', t: Date.now(), pid: cPid, who: $('cWho').value.trim(), zong: $('cZ').value.trim() });
  Object.keys(C_F).forEach(id => { const v = $(id).value.trim(); if (v) rec[C_F[id]] = v; else delete rec[C_F[id]]; });
  if (!TC.PING.some(f => rec[f.k]) && !rec.zong) { toast('至少写一栏'); return; }
  modal('cModal', false);
  await write([rec]);
});
$('cDel').onclick = () => {
  if (!cEdit || !confirm('删去这份点评？')) return;
  modal('cModal', false);
  write([{ op: 'x', id: cEdit.id, t: Date.now() }]);
};

/* ================ 簿务 ================ */
$('setBtn').onclick = () => { const on = $('set').hidden; $('set').hidden = !on; $('setBtn').setAttribute('aria-expanded', on); if (on) renderSet(); };
function oldSrc() {
  return { people: lsJSON('mingbu.people.v1', []), events: lsJSON('jiaoshi.events.v1', {}), notes: lsJSON('yanli.blind.notes.v1', {}),
    blind: lsJSON('yanli.blind.prereg.v1', {}), retro: lsJSON('yanli.retro.prereg.v1', {}) };
}
function freshMig() { return TC.migrate(oldSrc(), S.people).filter(o => !S.byId[o.id]); }
function renderSet() {
  $('tokSt').textContent = ST.token() ? '此设备已记住 GitHub 钥匙：落笔直接存进仓库，一两分钟后各设备可见。' : '此设备没有 GitHub 钥匙：每次落笔会打开 GitHub 新建文件页（内容已填好密文），点 Commit 即入簿。';
  const M = freshMig(), np = M.filter(o => o.op === 'p').length, ne = M.length - np;
  $('migSt').textContent = M.length ? `本机命部存的人、七政校时事件、演理台笔记与预记里，还有 ${np} 人、${ne} 笔没进簿。` : '本机的旧记都已在簿上。';
  $('migGo').disabled = !M.length;
}
$('tokSave').onclick = () => { const v = $('tok').value.trim(); if (!v) { $('tok').focus(); return; } ST.token(v); $('tok').value = ''; renderSet(); toast('记住了'); };
$('tokDel').onclick = () => { ST.token(''); renderSet(); };
$('migGo').onclick = async () => {
  const M = freshMig();
  if (!M.length) return;
  $('migGo').disabled = true;
  await write(M);
  renderSet();
};
$('dump').onclick = () => {
  const data = { at: new Date().toISOString(), people: S.people.map(TC.strip), entries: S.entries.map(TC.strip), comments: S.comments.map(TC.strip) };
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' }));
  a.download = '星命同参-' + new Date().toISOString().slice(0, 10) + '.json';
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
};
$('forget').onclick = () => { if (confirm('此设备忘掉口诀？（八字、占星读盘也一并锁上）')) { lsSet(TC.KEY_LS, null); location.reload(); } };

/* ================ 从各盘来 ================ */
// ?add=<bazi|qizheng|xingpan|ziwei>&from=<原盘网址>&sum=<盘的一句>[&scope=dy|ln|ly|lr&at=<年或日>&y=<流年>&ym=<月柱>]
// ?pid=<人>[&edit=<记录>]：翻到某人（八字页上点细到月日的笔记时来这里改）
function intent() {
  const q = new URLSearchParams(location.search), tool = q.get('add');
  if (q.get('pid') && personOf(q.get('pid'))) {
    history.replaceState(null, '', location.pathname);
    view.pid = q.get('pid'); view.tab = 'dz'; render();
    if (q.get('edit') && S.byId[q.get('edit')]) entryForm(S.byId[q.get('edit')]);
    return;
  }
  if (!tool) return;
  history.replaceState(null, '', location.pathname);
  const chart = TOOL_N[tool] ? { tool: tool, url: q.get('from') || '', sum: q.get('sum') || '' } : null;
  if (chart && !/^\/[a-z]+\//.test(chart.url)) chart.url = '';
  const scope = /^(dy|ln|ly|lr)$/.test(q.get('scope') || '') ? q.get('scope') : '';
  const preset = { tags: chart ? [tool] : [], chart: scope ? null : chart, at: scope ? q.get('at') || '' : nowAt(), scope: scope, y: +q.get('y') || 0, ym: q.get('ym') || '' };
  const cur = window.Fabao && Fabao.birth.load(), p = matchBirth(cur);
  if (p) { view.pid = p.id; render(); entryForm(null, Object.assign(preset, { pid: p.id })); return; }
  if (cur && cur.when) {
    personForm(null);
    fillPerson(cur, cur.name || '');
    toast('此人还不在簿上，先添上');
    pAfter = rec => entryForm(null, Object.assign(preset, { pid: rec.id }));
    return;
  }
  entryForm(null, preset);
}

boot();
})();
