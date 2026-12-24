#!/usr/bin/env node
// 生辰卡历法格（static/fabao/nongli.js）的核对：公农历来回换得回去；挂在页面上时，选了农历会写回时间框并触发一次 change，
// 两个人各挂一份互不相扰；引了它的页面，空壳与先后次序都对。
'use strict';
const fs = require('fs'), path = require('path');
const S = path.join(__dirname, '..', '..', 'static');
const L = require(path.join(S, 'fabao/lunar.js')), N = require(path.join(S, 'fabao/nongli.js'));
let ok = 0, bad = 0;
const check = (c, n) => { if (c) ok++; else { bad++; console.log('✗', n); } };
const pad = n => String(n).padStart(2, '0');

/* —— 一、换算 —— */
// 历书上查得到的几天：春节、闰月、除夕、大月三十
[['2024-02-10', '2024-1-1'], ['2023-03-22', '2023-2+-1'], ['2020-05-23', '2020-4+-1'], ['2025-07-25', '2025-6+-1'], ['2033-12-22', '2033-11+-1'], ['1991-02-14', '1990-12-30'], ['1991-05-07', '1991-3-23'], ['1900-01-31', '1900-1-1']]
  .forEach(([g, l]) => {
    const [y, m, d] = l.split('-'), u = N.lunarOf(g + 'T08:50');
    check(N.solarOf(y, m, d) === g, `${l} 应是 ${g}，得 ${N.solarOf(y, m, d)}`);
    check(u && `${u.y}-${u.m}-${u.d}` === l, `${g} 应是 ${l}，得 ${JSON.stringify(u)}`);
  });
// 每个月的初一、末日都来回一趟；月末再加一天就没有了
let trips = 0, broken = 0;
for (let y = 1900; y <= 2100; y++) {
  const ms = N.monthsOf(y);
  if (ms.length !== (L.leapOf(y) ? 13 : 12) || ms.some((m, i) => i && m.len !== 29 && m.len !== 30)) broken++;
  for (const m of ms) {
    for (const d of [1, 15, m.len]) { const u = N.lunarOf(N.solarOf(y, m.v, d)); trips++; if (!u || u.y !== y || u.m !== m.v || u.d !== d) broken++; }
    if (N.solarOf(y, m.v, m.len + 1) !== null) broken++;
  }
}
check(!broken, `公农历来回对不上的有 ${broken} 处（共 ${trips} 趟）`);
check(N.solarOf(2024, '2+', 1) === null, '2024 年没有闰二月');
check(N.lunarOf('1890-05-05') === null && N.monthsOf(1890).length === 0, '月表之外要回空');

/* —— 二、挂在页面上（一个够用的假文档） —— */
class El {
  constructor(tag) { this.tag = tag; this.at = {}; this.children = []; this.on = {}; this.hidden = false; this._v = ''; this.textContent = ''; const c = new Set(); this.classList = { toggle: (n, f) => { f ? c.add(n) : c.delete(n); }, contains: n => c.has(n) }; }
  setAttribute(k, v) { this.at[k] = v; if (k === 'value' && this.tag !== 'option') this._v = v; }
  getAttribute(k) { return this.at[k]; }
  get type() { return this.at.type; }
  get firstChild() { return this.children[0] || null; }
  get options() { return this.children; }
  appendChild(c) { this.children.push(c); return c; }
  removeChild(c) { this.children = this.children.filter(x => x !== c); }
  get value() { return this.tag === 'option' ? this.at.value : this._v; }
  set value(v) { this._v = this.tag !== 'select' || this.children.some(o => o.value === String(v)) ? String(v) : ''; }
  addEventListener(t, f) { (this.on[t] = this.on[t] || []).push(f); }
  dispatchEvent(e) { (this.on[e.type] || []).forEach(f => f(e)); }
}
function page(pres, when, type) {
  const by = {};
  pres.forEach(p => {
    ['calSeg', 'genSeg', 'solarRow', 'lunarRow'].forEach(k => { by[p + k] = new El('div'); });
    by[p + 'lunarRow'].hidden = true;
    const w = by[p + 'whenIn'] = new El('input'); w.setAttribute('type', type || 'datetime-local'); w.value = when;
    const g = by[p + 'genderIn'] = new El('select'); ['1', '0'].forEach(v => { const o = new El('option'); o.setAttribute('value', v); g.appendChild(o); }); g.value = '1';
  });
  const doc = { createElement: t => new El(t), getElementById: id => by[id] || find(id) };
  const find = id => Object.values(by).flatMap(e => e.children).find(c => c.at.id === id) || null;
  return { doc, $: id => doc.getElementById(id) };
}
const click = (box, v) => box.children.find(b => b.at['data-v'] === v).dispatchEvent({ type: 'click' });
const pick = (e, v) => { e.value = v; e.dispatchEvent({ type: 'change' }); };
{
  const P = page([''], '1991-05-07T08:50'), $ = P.$, A = N.mount({ doc: P.doc });
  let fired = 0, gen = 0;
  $('whenIn').addEventListener('change', () => { fired++; A.sync(); });
  $('genderIn').addEventListener('change', () => { gen++; });
  check(A.cal() === 'solar' && $('lunarRow').hidden && !$('solarRow').hidden, '开页是公历');
  click($('calSeg'), 'lunar');
  check(A.cal() === 'lunar' && !$('lunarRow').hidden && $('solarRow').hidden, '切到农历，换成农历那几格');
  check([$('lyIn').value, $('lmIn').value, $('ldIn').value, $('ltIn').value].join() === '1991,3,23,08:50', '农历那几格照时间框填');
  check(fired === 0, '只是切换历法，不算改生辰');
  check($('lunarNote').textContent === '公历 1991-05-07', '旁边注出公历');
  pick($('lyIn'), '2023');
  check($('whenIn').value === '2023-05-12T08:50' && fired === 1, '改年，写回时间框并触发一次 change：' + $('whenIn').value + ' ' + fired);
  check($('lmIn').children.length === 13 && $('lmIn').children.some(o => o.value === '2+' && o.textContent === '闰二月'), '2023 年有闰二月');
  pick($('lmIn'), '2+'); pick($('ldIn'), '15');
  check($('whenIn').value === '2023-04-05T08:50' && fired === 3, '闰二月十五：' + $('whenIn').value);
  pick($('ltIn'), '23:20');
  check($('whenIn').value === '2023-04-05T23:20', '改钟点');
  pick($('lyIn'), '2024');
  check($('lmIn').value === '2' && $('whenIn').value === '2024-03-24T23:20', '换到没有这个闰月的年，落到同一个平月：' + $('lmIn').value + ' ' + $('whenIn').value);
  $('whenIn').value = '1991-02-14T06:00'; A.sync();
  check([$('lyIn').value, $('lmIn').value, $('ldIn').value, $('ltIn').value].join() === '1990,12,30,06:00', '页面自己改了时间框，sync 后跟上');
  const n = fired; pick($('lyIn'), '1991');
  check($('ldIn').value === '29' || $('ldIn').value === '30', '换到小月，三十落到廿九'); check(fired === n + 1, '一次改动只触发一次');
  const w = $('whenIn').value; pick($('lyIn'), '1850');
  check($('whenIn').value === w && /1900/.test($('lunarNote').textContent), '月表之外不写回，说一声');
  check($('genderIn').hidden && $('genSeg').children[0].classList.contains('on'), '下拉框藏起，乾造亮着');
  click($('genSeg'), '0');
  check($('genderIn').value === '0' && gen === 1 && $('genSeg').children[1].classList.contains('on'), '点坤造，写回下拉框并触发 change');
  $('genderIn').value = '1'; A.sync();
  check($('genSeg').children[0].classList.contains('on') && gen === 1, '页面自己改了下拉框，sync 后跟上');
}
{
  // 合盘：两个人两份；日子与钟点分开的，农历只写日子；空着的，三样选齐才写
  const P = page(['a-', 'b-'], '', 'date'), $ = P.$, A = N.mount({ doc: P.doc, pre: 'a-' }), B = N.mount({ doc: P.doc, pre: 'b-' });
  let a = 0, b = 0;
  $('a-whenIn').addEventListener('change', () => { a++; }); $('b-whenIn').addEventListener('change', () => { b++; });
  A.cal('lunar');
  check(A.cal() === 'lunar' && B.cal() === 'solar' && $('b-lunarRow').hidden, '一边切农历，另一边不动');
  check(!$('a-ltIn'), '时间框只有日子的，不出钟点');
  pick($('a-lyIn'), '1988'); pick($('a-lmIn'), '10');
  check(a === 0 && $('a-whenIn').value === '', '没选齐不写回');
  pick($('a-ldIn'), '15');
  check(a === 1 && $('a-whenIn').value === '1988-11-23' && b === 0 && $('b-whenIn').value === '', '选齐才写回，且只写自己这边：' + $('a-whenIn').value);
}
check(N.mount({ doc: { getElementById: () => null } }) === null, '页面上没有时间框就不挂');

/* —— 三、引了它的页面 —— */
let pages = 0;
for (const d of fs.readdirSync(S)) {
  const f = path.join(S, d, 'index.html');
  if (!fs.existsSync(f)) continue;
  const h = fs.readFileSync(f, 'utf8'), at = h.indexOf('/fabao/nongli.js');
  if (at < 0) continue;
  pages++;
  const lu = h.indexOf('src="/fabao/lunar.js');
  check(lu > 0 && lu < at, `${d}：lunar.js 要在 nongli.js 前面`);
  check(/QJ_NONGLI\.mount\(/.test(h), `${d}：引了却没挂上`);
  if (/QJ_NONGLI\.mount\(\)/.test(h)) ['whenIn', 'calSeg', 'solarRow', 'lunarRow'].forEach(id => check(h.split(`id="${id}"`).length === 2, `${d}：页面上该有一个 ${id}`));
}
console.log(`农历格：${ok} 过，${bad} 错（换算来回 ${trips} 趟，${pages} 页在用）`);
process.exit(bad ? 1 : 0);
