/* =========================================================
   命簿 · 盘旁簿记（window.MB）
   ---------------------------------------------------------
   命部各件的盘上、盘下显示「当前这个人」在命簿里的点评与笔记，就地可添可改；
   「记一笔」「点评」两张表单也在这里，命簿页 /tongcan/ 与各盘用的是同一份。
   别的页不必自己引本文件：Fabao.book() 会取齐脚本、开簿，返回 MB（没解过禁制的设备得 null）。
     MB.mount(容器, { tool, tags, birth, up })  birth：() => 生辰，默认命部当前的人；up：「移到盘上」时用的另一个容器
     MB.entry(记录或 null, 预设)、MB.ping(人, 点评或 null)、MB.person(生辰)、MB.store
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
ST.on(s => { S = s; if (window.Fabao && Fabao.people.extra) Fabao.people.extra(s.people); });
const write = ops => ST.write(ops);
MB.personOf = id => S.people.find(p => p.id === id) || null;
MB.person = b => TC.matchBirth(S.people, b || (window.Fabao && Fabao.birth.page()));
MB.curPid = () => (MB.person() || {}).id || '';
MB.noPerson = () => toast('先把此人添进命簿');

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
function verdictHTML(e) {
  if (e.kind !== 'yu') return '';
  const late = !e.verdict && TC.overdue(e);
  return `<div class="tc-v">${e.due ? `<span class="due${late ? ' late' : ''}">应期 ${esc(TC.fmtAt(e.due))}${late ? ' · 已到' : ''}</span>` : late ? '<span class="due late">已到期</span>' : ''}` +
    ['ying', 'ban', 'wei'].map(k => `<button type="button" class="${k}${e.verdict === k ? ' on' : ''}" data-v="${k}" data-id="${esc(e.id)}">${TC.VERDICT[k]}</button>`).join('') + '</div>' +
    (e.vnote ? `<div class="tc-vnote">${esc(e.vnote)}</div>` : '');
}

document.body.insertAdjacentHTML('beforeend', `<div class="fb-modal" id="eModal" role="dialog" aria-modal="true" aria-labelledby="eTitle">
  <form class="fb-modal-card tc-form" id="eForm" autocomplete="off">
    <h2 id="eTitle">记一笔</h2>
    <div class="ctx" id="eCtx" hidden></div>
    <label class="f">何人<select id="ePid"></select></label>
    <div class="f"><span class="fb-label" style="margin:0">挂在</span><div class="chips" id="eScope"></div></div>
    <div class="two" id="eFlow">
      <label class="f" id="eDyL">大运<select id="eDy"></select></label>
      <label class="f" id="eLnL">流年<select id="eLn"></select></label>
      <label class="f" id="eLyL">流月<select id="eLy"></select></label>
      <label class="f" id="eLrL">流日<select id="eLr"></select></label>
    </div>
    <div class="f" id="eAtL"><span class="fb-label" style="margin:0">时日</span>
      <div class="row when"><input type="date" id="eD" min="1800-01-01" max="2199-12-31" aria-label="日期"><input type="time" id="eH" aria-label="钟点（可空）"><button class="fb-btn" type="button" id="eNow">此刻</button></div>
      <input type="text" id="eAt" placeholder="只记得大概就手写：2026-11 或 2026" aria-label="手写时日">
    </div>
    <p class="fb-fine" id="eSay" aria-live="polite"></p>
    <div class="f"><span class="fb-label" style="margin:0">类别</span><div class="chips" id="eKind"></div></div>
    <div class="f" id="eDueL"><span class="fb-label" style="margin:0">应期</span>
      <div class="row when"><input type="date" id="eDueD" min="1800-01-01" max="2199-12-31" aria-label="应期日期"><input type="text" id="eDue" placeholder="或手写：2027-03、2027（可空）" aria-label="手写应期"></div>
    </div>
    <label class="f">事由<input type="text" id="eT" maxlength="60" placeholder="一句话"></label>
    <label class="f">细节<textarea id="eX" placeholder="经过、断语、依据"></textarea></label>
    <div class="f"><span class="fb-label" style="margin:0">各家</span><div class="chips" id="eTags"></div></div>
    <div class="two">
      <div class="f"><span class="fb-label" style="margin:0">吉凶</span><div class="chips" id="eJx"></div></div>
      <label class="f">事类<select id="eLei"></select></label>
    </div>
    <div id="eVBox" hidden>
      <div class="f"><span class="fb-label" style="margin:0">应验</span><div class="chips" id="eV"></div></div>
      <label class="f" style="margin-top:8px">实况<textarea id="eVn" style="min-height:70px" placeholder="后来真的怎样"></textarea></label>
    </div>
    <div class="acts">
      <button class="fb-btn ghost del" type="button" id="eDel" hidden>删去这笔</button>
      <button class="fb-btn ghost" type="button" data-close>不记了</button>
      <button class="fb-btn primary" id="eGo">入 簿</button>
    </div>
  </form>
</div>
<div class="fb-modal" id="cModal" role="dialog" aria-modal="true" aria-labelledby="cTitle">
  <form class="fb-modal-card tc-form" id="cForm" autocomplete="off">
    <h2 id="cTitle">点评</h2>
    <label class="f">谁的点评<input type="text" id="cWho" maxlength="16" placeholder="自断、某师傅、某派……"></label>
    <div class="two">
      <label class="f">旺衰<input type="text" id="cWs" maxlength="40"></label>
      <label class="f">旺弱<input type="text" id="cWr" maxlength="40"></label>
    </div>
    <label class="f">格局<input type="text" id="cGj" maxlength="60"></label>
    <div class="two">
      <label class="f">喜<input type="text" id="cXi" maxlength="60"></label>
      <label class="f">忌<input type="text" id="cJi" maxlength="60"></label>
    </div>
    <label class="f">总结<textarea id="cZ" placeholder="一句断语或一段总论"></textarea></label>
    <div class="acts">
      <button class="fb-btn ghost del" type="button" id="cDel" hidden>删去这份</button>
      <button class="fb-btn ghost" type="button" data-close>不写了</button>
      <button class="fb-btn primary">入 簿</button>
    </div>
  </form>
</div>`);

/* ================ 表单 ================ */
function modal(id, on) {
  $(id).classList.toggle('on', on);
  document.documentElement.classList.toggle('fb-noscroll', on);
}
function bindModal(m) {
  m.addEventListener('click', e => { if (e.target === m || e.target.hasAttribute('data-close')) modal(m.id, false); });
  m.addEventListener('keydown', e => { if (e.key === 'Escape') modal(m.id, false); });
}
['eModal', 'cModal'].forEach(id => bindModal($(id)));
const nowAt = () => { const d = new Date(); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`; };
const atInput = at => (at || '').replace('T', ' ');
function chips(el, name, items, sel, type) {
  el.innerHTML = items.map(([k, n]) => `<label><input type="${type}" name="${name}" value="${k}"${sel.includes(k) ? ' checked' : ''}>${n}</label>`).join('');
}
const picked = el => (el.querySelector('input:checked') || {}).value || '';
/* —— 挂在哪里：大运 → 流年 → 流月 → 流日，逐级选单 —— */
const F = { y: NOW_Y, k: 0, day: '', all: false };          // 选到的流年、第几个流月、哪一天；all：不按大运，直接列年份
const formPerson = () => MB.personOf($('ePid').value);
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
  $('ePid').value = (e && e.pid) || preset.pid || MB.curPid() || (S.people[0] && S.people[0].id) || '';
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
  if (!pid) { modal('eModal', false); MB.noPerson(); return; }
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
  const tags = (e.tags || []).map(t => TC.TAG_N[t]).filter(Boolean).join('·');
  return `<div class="mb-r${on ? ' on' : ''}"><span class="at">${esc(label(e))}</span><div class="tx" data-e="${esc(e.id)}" title="点一下改写">${e.jx ? `<i class="tc-jx ${e.jx}">${TC.JX[e.jx]}</i>` : ''}${e.kind !== 'qian' ? `<i class="k">${TC.KIND[e.kind] || ''}</i>` : ''}${esc([e.title, e.text].filter(Boolean).join('\n'))}${tags ? `<u>${tags}</u>` : ''}${e._p ? '<span class="tc-np"> 未入簿</span>' : ''}</div>${verdictHTML(e)}</div>`;
}
function listHTML(p, f) {
  const mine = S.entries.filter(e => e.pid === p.id), C = chartOf(p.birth), by = C ? C.std.y : null;
  const yearOf = e => e.scope === 'dy' ? (TC.parseAt(e.at) || {}).y : (TC.flowOf(e) || {}).y;
  const asc = (a, b) => (yearOf(a) || 0) - (yearOf(b) || 0) || TC.atKey(a.at) - TC.atKey(b.at) || a.t - b.t;
  let html = S.comments.filter(c => c.pid === p.id).map(c => `<div class="mb-pc" data-c="${esc(c.id)}" title="点一下改写"><b>${esc(c.who || '点评')}</b>${TC.PING.filter(k => c[k.k]).map(k => `<span><i>${k.n}</i>${esc(c[k.k])}</span>`).join('')}${c.zong ? `<p>${esc(c.zong)}</p>` : ''}</div>`).join('');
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
    const b = birth(), f = focusOf();
    box.hidden = !b || !b.when;
    if (box.hidden) return;
    const typing = box.querySelector('.mb-add input');
    if (typing && document.activeElement === typing && typing.dataset.k === b.when) return;      // 正在写名字，不重画
    const p = MB.person(b), n = p ? S.entries.filter(e => e.pid === p.id).length : 0, fold = lsGet(FOLD) === '1';
    const old = box.querySelector('.mb-b'), top = old ? old.scrollTop : 0;
    const moved = p && p.birth.when !== b.when ? `簿上生辰作 ${p.birth.when.replace('T', ' ')}` : '';
    box.innerHTML = `<div class="mb-h"><h3>命簿 · <b>${esc(p ? p.name : b.name || '未名')}</b></h3><small>${p ? n + ' 笔' : '不在簿上'}${moved ? ' · ' + esc(moved) : ''}</small><span class="sp"></span>
      ${p ? `<button type="button" class="fb-btn primary" data-jot>＋ 记一笔</button><button type="button" class="fb-btn" data-ping>＋ 点评</button><a class="fb-btn ghost" href="/tongcan/?pid=${encodeURIComponent(p.id)}">翻簿</a>` : ''}
      ${o.up ? `<button type="button" class="fb-btn ghost" data-pos>${lsGet(POS) === 'up' ? '移到盘下' : '移到盘上'}</button>` : ''}<button type="button" class="fb-btn ghost" data-fold aria-expanded="${!fold}">${fold ? '展开' : '收起'}</button></div>` +
      (fold ? '' : p ? `<div class="mb-b">${listHTML(p, f) || '<p class="mb-em">还没有记录</p>'}</div>`
        : `<form class="mb-add"><input type="text" maxlength="24" aria-label="名字" placeholder="叫什么" value="${esc(b.name || '')}" data-k="${esc(b.when)}"><button class="fb-btn">添进命簿</button></form>`);
    const on = (s, fn) => { const x = box.querySelector(s); if (x) x.onclick = fn; };
    on('[data-jot]', () => MB.jot(o));
    on('[data-ping]', () => pingForm(p, null));
    on('[data-fold]', () => { lsSet(FOLD, fold ? '0' : '1'); draws.forEach(d => d()); });
    on('[data-pos]', () => { lsSet(POS, lsGet(POS) === 'up' ? 'down' : 'up'); place(); draw(); box.scrollIntoView({ block: 'nearest' }); });
    box.querySelectorAll('[data-e]').forEach(x => x.onclick = () => entryForm(S.byId[x.dataset.e]));
    box.querySelectorAll('[data-c]').forEach(x => x.onclick = () => pingForm(p, S.byId[x.dataset.c]));
    box.querySelectorAll('[data-v]').forEach(x => x.onclick = () => MB.verdict(S.byId[x.dataset.id], x.dataset.v));
    const add = box.querySelector('.mb-add');
    if (add) add.onsubmit = ev => { ev.preventDefault(); const i = add.querySelector('input'), v = i.value.trim(); if (!v) { i.focus(); return; } i.blur(); MB.addPerson(v, birth()); };
    // 换了人或换选了运年：簿记自己滚到那一段；只是改了一笔，停在原处
    const bb = box.querySelector('.mb-b');
    if (!bb) return;
    const k = [b.when, f.dy, f.y, f.ym].join('|'), hit = bb.querySelector('.mb-r.on') || bb.querySelector('.mb-dy.on');
    bb.scrollTop = k !== was && hit ? Math.max(0, hit.offsetTop - 40) : k !== was ? 0 : top;
    was = k;
  }
  draws.push(draw);
  draw();
  return { draw: draw };
};
const draws = [], redraw = () => draws.forEach(d => d());
MB.verdict = (e, v) => { if (e) write([Object.assign(TC.strip(e), { t: Date.now(), verdict: e.verdict === v ? '' : v })]); };
ST.on(redraw);
['fabao:birth', 'fabao:focus'].forEach(n => document.addEventListener(n, redraw));
// 别的标签页落了笔：这里也跟着添上
window.addEventListener('storage', e => { if (e.key === 'tongcan.pending.v1' && ST.key) ST.load(); });

Object.assign(MB, { $: $, esc: esc, toast: toast, pad: pad, NOW_Y: NOW_Y, TOOL_N: TOOL_N, chartOf: chartOf, pillarsOf: pillarsOf, gzAt: gzAt, verdictHTML: verdictHTML, modal: modal, bindModal: bindModal, atInput: atInput, nowAt: nowAt, entry: entryForm, ping: pingForm });
})();
