/* 命簿（页面）。引擎、簿的取解与落笔在 tongcan.js（window.TC）；记一笔、点评两张表单与各盘共用，在 pan.js（window.MB）。 */
(function () {
'use strict';
const { $, esc, toast, pad, NOW_Y, TOOL_N, chartOf, pillarsOf, gzAt, verdictHTML, modal, bindModal, atInput, nowAt } = MB;
const entryForm = MB.entry, pingForm = MB.ping;
const lsGet = k => { try { return localStorage.getItem(k); } catch (e) { return null; } };
const lsSet = (k, v) => { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, v); } catch (e) { /* 无痕模式 */ } };
const lsJSON = (k, d) => { try { const v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } };

const LOCK_SRC = '/xingpan/dupan.json';

const ST = MB.store;
let S = ST.S;
const view = { pid: '', kind: '', tag: '', q: '', rq: '', tab: 'dz' };
ST.on(s => { S = s; if (!$('book').hidden) render(); });

/* ================ 开簿 ================ */
async function fetchJSON(u) { const r = await fetch(u, { cache: 'no-store' }); if (!r.ok) throw new Error('fetch'); return r.json(); }
async function openBook() {
  $('lock').hidden = true; $('opening').hidden = false;
  await ST.load();
  if (ST.offline && !/^(localhost|127\.0\.0\.1)$/.test(location.hostname)) toast('命簿没取到，先显示本机未入簿的几笔');
  if (ST.bad) toast(ST.bad + ' 份解不开（钥匙不同？）');
  $('opening').hidden = true; $('book').hidden = false;
  const cur = matchBirth(window.Fabao && Fabao.birth.page());      // 开簿先翻到命部正看的那位
  if (cur) view.pid = cur.id;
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
  $('pend').innerHTML = `<span>本机有 <b>${names.length}</b> 笔未入命簿${waiting ? `（${waiting} 笔已送出，等站点重建）` : ''}</span>` +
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
  $('roster').querySelectorAll('[data-pid]').forEach(b => b.onclick = () => { pick(b.dataset.pid); window.scrollTo({ top: $('book').offsetTop - 60, behavior: 'smooth' }); });
  const rqIn = $('rq');
  if (rqIn) rqIn.oninput = () => { view.rq = rqIn.value; const pos = rqIn.selectionStart; renderRoster(); const n = $('rq'); n.focus(); n.setSelectionRange(pos, pos); };
}
// 翻到某人：他有生辰，就也成为命部当前的人，去八字、七政各件都是他
function pick(pid) {
  view.pid = pid;
  const p = personOf(pid);
  if (p && p.birth && /T\d/.test(p.birth.when || '') && window.Fabao) Fabao.birth.replace(Object.assign({}, p.birth, { name: p.name }));
  render();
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
  $('list').querySelectorAll('[data-who]').forEach(b => b.onclick = () => pick(b.dataset.who));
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
  const p = matchBirth(window.Fabao && Fabao.birth.page());
  if (p) { view.pid = p.id; render(); }
});

bindModal($('pModal'));
MB.curPid = () => view.pid;
MB.noPerson = () => { personForm(null); toast('先添一人'); };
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
  a.download = '命簿-' + new Date().toISOString().slice(0, 10) + '.json';
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
};
$('forget').onclick = () => { if (confirm('此设备忘掉口诀？（八字、占星读盘也一并锁上）')) { lsSet(TC.KEY_LS, null); location.reload(); } };

/* ================ 从各盘来 ================ */
// ?add=<bazi|qizheng|xingpan|ziwei>&from=<原盘网址>&sum=<盘的一句>[&scope=dy|ln|ly|lr&at=<年或日>&y=<流年>&ym=<月柱>]
// ?pid=<人>[&edit=<记录>][&tab=ping]：翻到某人
function intent() {
  const q = new URLSearchParams(location.search), tool = q.get('add');
  if (q.get('pid') && personOf(q.get('pid'))) {
    history.replaceState(null, '', location.pathname);
    view.tab = q.get('tab') === 'ping' ? 'ping' : 'dz'; pick(q.get('pid'));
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
