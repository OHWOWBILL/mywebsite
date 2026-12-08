// =========================================================
// 填词器 · 谱与字（不碰页面，node 里也能跑：scripts/tianci/check.js）
// 谱：static/tianci/pu.json，一体一串，p 平、z 仄、c 可平可仄；
//     其后的记号 , 句  . 韵  / 读  ; 叶  ~ 叠  ! 换韵  | 谱里分行。
// 字：static/tianci/zi.json，「声|平水韵韵目|词林正韵部」→ 字串，一字多读就出现在几组里。
// =========================================================
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.TC = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  const CN = '〇一二三四五六七八九十';
  const cnNum = n => n <= 10 ? CN[n] : n < 20 ? '十' + CN[n - 10] : CN[Math.floor(n / 10)] + '十' + (n % 10 ? CN[n % 10] : '');
  const BU_NAME = n => '第' + cnNum(n) + '部';
  const isHan = c => /\p{Script=Han}/u.test(c);

  // —— 字 ——
  function buildZi(data) {
    const Z = Object.create(null);
    for (const k in data.g) {
      const [s, y, b] = k.split('|');
      for (const ch of data.g[k]) (Z[ch] || (Z[ch] = [])).push({ s, y, b: +b });
    }
    return Z;
  }
  // 一字的平仄：p 只平、z 只仄、pz 两读、'' 未收
  function toneOf(reads) {
    if (!reads || !reads.length) return '';
    const p = reads.some(r => r.s === '平'), z = reads.some(r => r.s !== '平');
    return p && z ? 'pz' : p ? 'p' : 'z';
  }

  // —— 谱 ——
  // 返回 { slots, lines, n, q }：slots 每字一格；lines 一韵一行（换段另起），行里再分句（句是 slot 下标数组）
  function parse(pat, q) {
    const slots = [];
    let nSent = 0, duan = 0;
    for (let i = 0; i < pat.length; i++) {
      const c = pat[i];
      if (c === 'p' || c === 'z' || c === 'c') { slots.push({ t: c, m: '', duan, sent: nSent }); continue; }
      const last = slots[slots.length - 1];
      if (c === '|') {
        // 谱里分行处：前段句数够了，下一字起算后段
        if (q && duan === 0 && nSent >= q) duan = 1;
        continue;
      }
      if (!last) continue;
      last.m = c;
      if (c !== '/') nSent++;   // 读不断句
    }
    const lines = [];
    let line = [], chunk = [];
    slots.forEach((s, i) => {
      if (line.length + chunk.length === 0 && lines.length && slots[i - 1].duan !== s.duan) lines[lines.length - 1].duanEnd = true;
      chunk.push(i);
      if (s.m) { line.push(chunk); chunk = []; }
      const next = slots[i + 1];
      if (s.m && (isRhyme(s.m) || !next || next.duan !== s.duan)) { lines.push(line); line = []; }
    });
    if (chunk.length) line.push(chunk);
    if (line.length) lines.push(line);
    return { slots, lines, n: slots.length, q };
  }

  // 一格的角色
  const isRhyme = m => m === '.' || m === ';' || m === '~' || m === '!';
  const MARK_TXT = { ',': '句', '.': '韵', '/': '读', ';': '叶', '~': '叠', '!': '换' };
  const PUNCT = { ',': '，', '.': '。', '/': '、', ';': '。', '~': '。', '!': '。' };

  // 韵脚分组：同一组须同部。
  // 韵（含叠）先按平仄连成一串串，遇「换」另起；占全词韵脚六成以上的那一声为主韵，几串并作一组
  // （如水调歌头苏轼体，平韵贯穿、中间夹两处仄韵）；平仄各半的（菩萨蛮、虞美人一类）是换韵，各串自成一组。叶自成一组。
  function rhymeGroups(P) {
    const runs = [], ye = [];
    let cur = null, total = 0;
    P.slots.forEach((s, i) => {
      if (!isRhyme(s.m)) return;
      const kind = s.t === 'p' ? 'p' : s.t === 'z' ? 'z' : null;
      if (s.m === ';') { ye.push(i); return; }
      total++;
      if (!cur || s.m === '!' || (kind && cur.kind && kind !== cur.kind)) { cur = { ye: false, kind, idx: [] }; runs.push(cur); }
      if (!cur.kind) cur.kind = kind;
      cur.idx.push(i);
    });
    const gs = [];
    ['p', 'z', null].forEach(k => {
      const rs = runs.filter(r => r.kind === k);
      if (!rs.length) return;
      const n = rs.reduce((a, r) => a + r.idx.length, 0);
      if (rs.length > 1 && n / total >= 0.6 && !runs.some(r => r !== rs[0] && r.kind === k && P.slots[r.idx[0]].m === '!')) gs.push({ ye: false, kind: k, idx: [].concat(...rs.map(r => r.idx)) });
      else rs.forEach(r => gs.push(r));
    });
    gs.sort((a, b) => a.idx[0] - b.idx[0]);
    if (ye.length) gs.push({ ye: true, kind: P.slots[ye[0]].t === 'p' ? 'p' : 'z', idx: ye });
    return gs;
  }

  // 一字在某声类下可押的部：平韵只认平声；仄韵认上去（一至十四部）与入声（十五至十九部）
  function busOf(reads, kind) {
    const out = new Set();
    (reads || []).forEach(r => { if (kind === 'p' ? r.s === '平' : r.s !== '平') out.add(r.b); });
    return out;
  }

  // 逐字校：chars 为已填的字（只含汉字）
  function check(P, chars, Z) {
    const res = P.slots.map((s, i) => {
      const ch = chars[i] || '';
      const reads = ch ? (Z[ch] || []) : [];
      const tone = ch ? toneOf(reads) : '';
      let ok = null;
      if (ch && tone) {
        if (s.t === 'c') ok = true;
        else if (tone === 'pz') ok = 'both';
        else ok = tone === s.t;
      }
      return { ch, reads, tone, ok, ru: reads.length > 0 && reads.every(r => r.s === '入') ? 'all' : reads.some(r => r.s === '入') ? 'some' : '' };
    });
    // 韵
    const groups = rhymeGroups(P).map(g => {
      const filled = g.idx.filter(i => res[i].ch);
      const cnt = new Map();
      filled.forEach(i => busOf(res[i].reads, g.kind).forEach(b => cnt.set(b, (cnt.get(b) || 0) + 1)));
      let bu = 0, best = 0;
      // 多数为准；一样多时取先押的那字所在部
      filled.forEach(i => busOf(res[i].reads, g.kind).forEach(b => { if (cnt.get(b) > best) { best = cnt.get(b); bu = b; } }));
      g.bu = bu;
      g.bad = [];
      filled.forEach(i => {
        const bs = busOf(res[i].reads, g.kind);
        res[i].rhyme = { g: g, inBu: bu && res[i].reads.length ? bs.has(bu) : null };
        if (bu && res[i].reads.length && !bs.has(bu)) g.bad.push(i);
      });
      g.idx.forEach(i => { if (!res[i].rhyme) res[i].rhyme = { g: g, inBu: null }; });
      return g;
    });
    const filled = res.filter(r => r.ch).length;
    const toneBad = res.filter(r => r.ok === false).length;
    const unknown = res.filter(r => r.ch && !r.tone).length;
    const rhymeBad = groups.reduce((a, g) => a + g.bad.length, 0);
    return { res, groups, filled, toneBad, unknown, rhymeBad };
  }

  // 按谱排版：一句一断，每段一行行地排
  function layout(P, chars, title) {
    const out = [];
    let line = '';
    P.lines.forEach(ln => {
      ln.forEach(sent => {
        sent.forEach(i => { line += chars[i] || '□'; });
        line += PUNCT[P.slots[sent[sent.length - 1]].m] || '';
      });
      out.push(line); line = '';
      if (ln.duanEnd) out.push('');
    });
    const extra = chars.slice(P.n).join('');
    if (extra) out.push('', '（余字）' + extra);
    return (title ? title + '\n\n' : '') + out.join('\n');
  }

  // 第几段第几句第几字
  function where(P, i) {
    const s = P.slots[i];
    let first = 0;
    for (let k = 0; k < P.slots.length; k++) if (P.slots[k].duan === s.duan) { first = P.slots[k].sent; break; }
    let pos = 0;
    for (let k = i; k >= 0 && P.slots[k].sent === s.sent; k--) pos++;
    const duan = P.q ? (s.duan ? '后段' : '前段') : '';
    return duan + '第' + cnNum(s.sent - first + 1) + '句第' + cnNum(pos) + '字';
  }

  return { buildZi, toneOf, parse, check, layout, where, rhymeGroups, isRhyme, isHan, BU_NAME, MARK_TXT, PUNCT, cnNum };
});
