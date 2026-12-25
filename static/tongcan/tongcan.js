/* =========================================================
   命簿（引擎）
   ---------------------------------------------------------
   簿里只有这几种「笔」（op），按时间先后叠起来就是整本簿：
     { op: 'p', id, t, name, rel, birth: { when, male, tz, lon, lat, sun, dst, city }, gone, note }  一个人
     { op: 'e', id, t, pid, kind: 'qian'|'jie'|'yu', at, due, text, li, tags: [], lei, chart: { tool, url, sum }, verdict, vnote, made, k }  一条纪事：一事一条
     { op: 'e', id, t, pid, kind: 'yj', scope: 'yj', cid, dim, text, li, tags: [] }                         一条原局特征，挂在点评 cid 名下；tags 是用到的几家，没标的哪家都看得到
     { op: 'c', id, t, pid, tag, who, ws, wr, gj, xi, ji, dsz, ssz, mz, hua, zong }                           一份点评：tag 是哪家的，几栏见 PING，zong 是总纲
     { op: 'd', id, t, pid, tag, text }                                                                  原始拆盘草稿，一人一家一份
     { op: 'x', id, t }                                                                                  删去某人、某条或某份点评
   一条纪事分三层：text 是「事／断」（发生了什么、断定会发生什么），li 是「理」（依据），vnote 是「验」（事后实况）；哪一层都可以空。
   纪事带 fid 的是「现实印证」：某条原局特征在那一天落到了什么事上。它照样排在时间轴里，也列在那张特征卡下面。
     早先的记录另有 title，读时与 text 上下相接当作「事」（TC.shi），原文不改。
   kind：'yu' 是事前推演，'qian'、'jie' 都是实事复盘（早先分两类，现在一样看待）。made：头一回落笔的时刻，没写就取同 id 最早的一笔。
     拆成几条时各条沿用原来的 made，k 是拆出来的次序。
   记录的 scope：'dy' 挂在一步大运上（at = 交运那年，dy = 大运干支），'ln' 挂在一个流年上（at = 年），
     'ly' 流月（at = 交节那天，to = 下一节前一天，y = 流年，ym = 月柱），'lr' 流日（at = 那天，y、ym 同上，rd = 日柱），空 = 具体时日。
     交节当天两个月都选得到，所以流日归哪个月以 ym 为准，不由日期倒推。
   jx：'ji' 吉、'xiong' 凶、'ping' 平、'' 不标。dim：自写的领域名（整段贴入时原稿上的标签），有就显示它，统计仍按 lei。
   同一 id 取 t 最晚的一笔；最晚的是 x 就当没有。改动从不回头改旧笔，只往后添，所以几台设备各记各的也不会互相覆盖。
   每次落笔是一个文件 data/tongcan/<名>.json = { iv, data }：一串笔的 JSON 用读盘那把钥匙（AES-GCM）封起来。
   Hugo 构建时把这些文件并成 /tongcan/book.json = { v, files: [{ n, iv, data }] }。仓库是公开的，绝不写明文。
   ========================================================= */
(function (root) {
  'use strict';

  var KIND = { qian: '实事', jie: '实事', yu: '推演' };
  var KIND_ORDER = ['qian', 'jie', 'yu'];
  var TAGS = [{ k: 'bazi', n: '八字' }, { k: 'qizheng', n: '七政' }, { k: 'xingpan', n: '占星' }, { k: 'ziwei', n: '紫微' }];
  var TAG_N = {}; TAGS.forEach(function (x) { TAG_N[x.k] = x.n; });
  // 事类与校时事件同一套（/fabao/jiaoshi.js 的 KINDS）
  var LEI = [
    { k: 'qing', n: '感情' }, { k: 'gong', n: '工作' }, { k: 'xue', n: '学业' }, { k: 'qian', n: '迁移' },
    { k: 'cai', n: '钱财' }, { k: 'bing', n: '伤病' }, { k: 'qin', n: '亲人' }, { k: 'ren', n: '人际' }, { k: 'qi', n: '其他' }
  ];
  var LEI_N = {}; LEI.forEach(function (x) { LEI_N[x.k] = x.n; });
  var VERDICT = { ying: '应', ban: '半应', wei: '未应' };
  var JX = { ji: '吉', ping: '平', xiong: '凶' };
  // 原局特征的现成标签（也可自己写）
  var DIMS = ['心性', '人际', '婚姻', '财官', '六亲', '健康', '相貌'];
  // 点评的几栏
  var PING = [{ k: 'ws', n: '旺衰' }, { k: 'wr', n: '旺弱' }, { k: 'gj', n: '格局' }, { k: 'xi', n: '喜' }, { k: 'ji', n: '忌' },
    { k: 'dsz', n: '大十字' }, { k: 'ssz', n: '三巨头' }, { k: 'mz', n: '命主' }, { k: 'hua', n: '四化' }];
  // 各家点评摆哪几栏；旺弱与旺衰是一回事，不再单给，早先写过的照样显示
  var PING_SYS = { bazi: ['gj', 'ws', 'xi', 'ji'], qizheng: ['gj', 'mz', 'xi', 'ji'], xingpan: ['dsz', 'ssz'], ziwei: ['gj', 'hua'] };

  function pad(n) { return String(n).padStart(2, '0'); }
  function uid() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 6); }
  // 文件名：落笔时刻（UTC）＋四位随机，按名排就是按时排
  function fileName(d) {
    d = d || new Date();
    return d.getUTCFullYear() + pad(d.getUTCMonth() + 1) + pad(d.getUTCDate()) + 'T' + pad(d.getUTCHours()) + pad(d.getUTCMinutes()) + pad(d.getUTCSeconds()) +
      '-' + Math.random().toString(36).slice(2, 6);
  }

  // 时间点：'2026' / '2026-11' / '2026-11-21' / '2026-11-21T20:17'（也认空格、斜杠、点）
  function normAt(s) {
    s = String(s == null ? '' : s).trim().replace(/[\/.年月]/g, '-').replace(/日/g, '').replace(/\s+/, 'T').replace(/-+$/, '');
    var m = /^(\d{4})(?:-(\d{1,2})(?:-(\d{1,2})(?:T(\d{1,2}):(\d{2}))?)?)?$/.exec(s);
    if (!m) return '';
    var y = +m[1], mo = m[2] ? +m[2] : 0, d = m[3] ? +m[3] : 0;
    if (y < 1800 || y > 2200 || mo > 12 || d > 31) return '';
    var out = String(y);
    if (mo) out += '-' + pad(mo);
    if (mo && d) out += '-' + pad(d);
    if (mo && d && m[4] != null) { if (+m[4] > 23) return ''; out += 'T' + pad(+m[4]) + ':' + m[5]; }
    return out;
  }
  function parseAt(at) {
    var m = /^(\d{4})(?:-(\d{2})(?:-(\d{2})(?:T(\d{2}):(\d{2}))?)?)?$/.exec(at || '');
    if (!m) return null;
    return { y: +m[1], mo: m[2] ? +m[2] : 0, d: m[3] ? +m[3] : 0, h: m[4] != null ? +m[4] : null, mi: m[5] != null ? +m[5] : null };
  }
  function fmtAt(at) {
    var p = parseAt(at);
    if (!p) return '';
    return p.y + (p.mo ? '.' + pad(p.mo) : '') + (p.d ? '.' + pad(p.d) : '') + (p.h != null ? ' ' + pad(p.h) + ':' + pad(p.mi) : '');
  }
  // 排序用：精度不同的时间点也能比（年＝年初）
  function atKey(at) { var p = parseAt(at); return p ? p.y * 1e8 + p.mo * 1e6 + p.d * 1e4 + (p.h != null ? p.h * 100 + p.mi : 0) : 0; }
  // 预判到期没有：应期（没有就拿时间点）的末尾早于今日
  function overdue(e, now) {
    var p = parseAt(e.due || e.to || e.at);
    if (!p) return false;
    if (!e.due && e.scope === 'dy') p.y += 9;          // 大运管十年
    now = now || new Date();
    var end = new Date(p.y, p.mo ? (p.d ? p.mo - 1 : p.mo) : 12, p.d ? p.d + 1 : 1);
    return end <= now;
  }

  /* ---------------- 合笔 ---------------- */
  function byMade(a, b) { return a._t0 - b._t0 || (a.k || 0) - (b.k || 0); }
  // ops：所有文件解出来的笔，不论先后。返回 { people: [], entries: [], byId }
  function merge(ops) {
    var last = {}, first = {};
    ops.forEach(function (o) {
      if (!o || !o.id || !o.op) return;
      if (o.op !== 'x' && (!first[o.id] || (o.t || 0) < first[o.id])) first[o.id] = o.t || 0;
      var cur = last[o.id];
      if (!cur || (o.t || 0) > (cur.t || 0) || ((o.t || 0) === (cur.t || 0) && o.op === 'x')) last[o.id] = o;
    });
    var people = [], entries = [], comments = [], feats = [], drafts = [];
    Object.keys(last).forEach(function (id) {
      var o = last[id];
      o._t0 = Date.parse(o.sealedAt || '') || o.made || first[id] || o.t || 0;
      if (o.op === 'p') people.push(o);
      else if (o.op === 'e') (o.kind === 'yj' ? feats : entries).push(o);
      else if (o.op === 'c') comments.push(o);
      else if (o.op === 'd') drafts.push(o);
    });
    comments.sort(function (a, b) { return (a.made || a.t) - (b.made || b.t); });
    people.sort(function (a, b) { return (a.name || '').localeCompare(b.name || '', 'zh-Hans-CN') || (a.t - b.t); });
    entries.sort(function (a, b) { return atKey(b.at) - atKey(a.at) || (b._t0 - a._t0) || (a.k || 0) - (b.k || 0); });
    feats.sort(byMade);
    return { people: people, entries: entries, comments: comments, feats: feats, drafts: drafts, byId: last };
  }

  /* ---------------- 封与解 ---------------- */
  var b64d = function (s) { return Uint8Array.from(atob(s), function (c) { return c.charCodeAt(0); }); };
  var b64e = function (buf) {
    var u = new Uint8Array(buf), s = '';
    for (var i = 0; i < u.length; i += 0x8000) s += String.fromCharCode.apply(null, u.subarray(i, i + 0x8000));
    return btoa(s);
  };
  function subtle() { return (root.crypto || {}).subtle; }
  function importKey(raw) { return subtle().importKey('raw', raw, 'AES-GCM', false, ['encrypt', 'decrypt']); }
  // 一串字节 ⇄ { iv, data }
  function sealRaw(key, buf) {
    var iv = root.crypto.getRandomValues(new Uint8Array(12));
    return subtle().encrypt({ name: 'AES-GCM', iv: iv }, key, buf).then(function (out) { return { iv: b64e(iv), data: b64e(out) }; });
  }
  function openRaw(key, box) { return subtle().decrypt({ name: 'AES-GCM', iv: b64d(box.iv) }, key, b64d(box.data)); }
  // 一串笔 ⇄ { iv, data }
  function seal(key, ops) { return sealRaw(key, new TextEncoder().encode(JSON.stringify(ops))); }
  function open(key, box) {
    return openRaw(key, box).then(function (buf) { var v = JSON.parse(new TextDecoder().decode(buf)); return Array.isArray(v) ? v : [v]; });
  }
  // 口诀 → 钥匙：盐与迭代次数写在密文旁边
  function stretch(pw, lock) {
    var S = subtle();
    return S.importKey('raw', new TextEncoder().encode(pw), 'PBKDF2', false, ['deriveBits'])
      .then(function (base) { return S.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: b64d(lock.salt), iterations: lock.iter }, base, 256); })
      .then(function (raw) { return importKey(raw).then(function (key) { return { raw: raw, key: key }; }); });
  }
  // 同上，再拿那份密文验一验口诀，不对就报错
  function deriveKey(pw, lock) {
    return stretch(pw, lock).then(function (k) { return openRaw(k.key, lock).then(function () { return k; }); });
  }

  /* ---------------- 迁入本机旧记 ---------------- */
  // 短而稳的 id：同一条旧记迁几次都是同一个 id，不会重复
  function hid(s) {
    var h1 = 0x811c9dc5, h2 = 0x1000193;
    for (var i = 0; i < s.length; i++) { var c = s.charCodeAt(i); h1 = Math.imul(h1 ^ c, 16777619); h2 = Math.imul(h2 + c, 2246822519) ^ (h2 >>> 13); }
    return 'm' + (h1 >>> 0).toString(36) + (h2 >>> 0).toString(36);
  }
  var VERD_OLD = { hit: 'ying', partial: 'ban', miss: 'wei' };
  // src：{ people: mingbu.people.v1, events: jiaoshi.events.v1, notes: yanli.blind.notes.v1, blind: yanli.blind.prereg.v1, retro: yanli.retro.prereg.v1 }
  // have：簿里已有的人（按生辰认人，免得迁出两个同一人）。返回要落的笔
  function migrate(src, have, t) {
    t = t || Date.now();
    var ops = [], P = (have || []).slice();
    var whenOf = function (p) { return (p.birth && p.birth.when) || ''; };
    function person(when, name, extra) {
      var day = (when || '').slice(0, 10);
      var hit = P.find(function (p) { return whenOf(p) === when && (!name || !p.name || p.name === name); }) ||
        (when.length > 10 ? null : P.find(function (p) { return whenOf(p).slice(0, 10) === day && (!name || p.name === name); }));
      if (hit) return hit.id;
      var b = Object.assign({ when: when }, extra || {});
      var rec = { op: 'p', id: hid('p|' + when + '|' + (name || '')), t: t, name: name || '未名', rel: '', birth: b, note: '' };
      P.push(rec); ops.push(rec);
      return rec.id;
    }
    (src.people || []).forEach(function (p) {
      if (!p || !p.when) return;
      var b = {}; ['when', 'male', 'tz', 'lon', 'lat', 'sun', 'dst', 'city'].forEach(function (k) { if (p[k] != null && p[k] !== '') b[k] = p[k]; });
      person(p.when, p.name || '', b);
    });
    var ev = src.events || {};
    Object.keys(ev).forEach(function (key) {
      var m = /^(\d{4}-\d{2}-\d{2})(?:\|(.*))?$/.exec(key);
      if (!m || !Array.isArray(ev[key])) return;
      var pid = person(m[1], m[2] || '');
      ev[key].forEach(function (e, i) {
        if (!e || !/^\d{4}-\d{2}-\d{2}$/.test(e.d)) return;
        ops.push({ op: 'e', id: hid('ev|' + key + '|' + e.d + '|' + e.k + '|' + (e.n || '') + '|' + i), t: t, pid: pid, kind: 'qian', at: e.d,
          title: e.n || LEI_N[e.k] || '一件事', text: '', tags: ['qizheng'], lei: LEI_N[e.k] ? e.k : 'qi', from: '校时事件' });
      });
    });
    // 演理台：键开头是 y-mo-d-h:mi（出生钟表时间）
    function yanliWhen(k) {
      var m = /^(\d{4})-(\d{1,2})-(\d{1,2})(?:-(\d{1,2}):(\d{1,2}))?/.exec(k);
      if (!m) return '';
      return m[1] + '-' + pad(m[2]) + '-' + pad(m[3]) + (m[4] != null ? 'T' + pad(m[4]) + ':' + pad(m[5]) : '');
    }
    var notes = src.notes || {};
    Object.keys(notes).forEach(function (key) {
      var txt = String(notes[key] || '').trim(), yr = /\|(\d{4})$/.exec(key), when = yanliWhen(key);
      if (!txt || !yr || !when) return;
      ops.push({ op: 'e', id: hid('yn|' + key), t: t, pid: person(when, ''), kind: 'qian', at: yr[1], title: yr[1] + ' 年笔记', text: txt, tags: ['qizheng'], from: '演理台' });
    });
    [['blind', '演理台 · 盲推预记'], ['retro', '演理台 · 溯盘预记']].forEach(function (pair) {
      var S = src[pair[0]] || {};
      Object.keys(S).forEach(function (key) {
        var r = S[key], when = yanliWhen(key);
        if (!r || !r.text || !when || !r.year) return;
        var at = r.year + (r.month ? '-' + pad(r.month) : '');
        var bits = [r.yong && '用 ' + r.yong, r.ti && '体 ' + r.ti, r.polarSnap].filter(Boolean).join(' · ');
        ops.push({ op: 'e', id: hid(pair[0] + '|' + key), t: t, pid: person(when, ''), kind: 'yu', at: at, due: at,
          title: String(r.text).split('\n')[0].slice(0, 30), text: String(r.text) + (bits ? '\n\n（封存时：' + bits + '）' : ''),
          tags: ['qizheng'], verdict: VERD_OLD[r.verdict] || '', vnote: r.actual || '', sealedAt: r.sealedAt || '', from: pair[1] });
      });
    });
    return ops;
  }

  // 按生辰认人（钟表时间＋乾坤）；校过时、差了几分的，同日同性别又同名的只有一位，也认
  function matchBirth(people, b) {
    if (!b || !b.when) return null;
    var k = b.when + '|' + (b.male === false ? 0 : 1);
    for (var i = 0; i < people.length; i++) {
      var q = people[i].birth;
      if (q && q.when && q.when + '|' + (q.male === false ? 0 : 1) === k) return people[i];
    }
    var L = b.name ? people.filter(function (p) {
      var q = p.birth;
      return p.name === b.name && q && q.when && q.when.slice(0, 10) === b.when.slice(0, 10) && (q.male === false) === (b.male === false);
    }) : [];
    return L.length === 1 ? L[0] : null;
  }
  // 一条记录归哪个流年、哪个流月：{ y, ym }。流年以立春换、流月以节换（要有 BZ，没有就按公历年）。
  // 只写到日的，交节当天算新的一月；写到钟点的，按交节时刻分（东八区）。只写年月的只归年。
  function flowOf(e) {
    var p = parseAt(e.at);
    if (!p || e.scope === 'dy') return null;
    if (e.scope === 'ly' || e.scope === 'lr') return { y: e.y || p.y, ym: e.ym || '' };
    if (!p.d || !root.BZ) return { y: p.y, ym: '' };
    var t = Date.UTC(p.y, p.mo - 1, p.d, p.h != null ? p.h : 23, p.h != null ? p.mi : 59) - 8 * 3600e3, hit = null;
    [p.y - 1, p.y].forEach(function (Y) { root.BZ.liuyue(Y).forEach(function (m) { if (m.t <= t) hit = { y: Y, ym: m.name }; }); });
    return hit || { y: p.y, ym: '' };
  }
  var byAt = function (a, b) { return atKey(a.at) - atKey(b.at) || byMade(a, b); };
  // 某人某年（流年）、某流月、某日、某步大运的笔记；年含其下的月日，月含其下的日
  function yearNotes(S, pid, y) {
    return S.entries.filter(function (e) { var f = e.pid === pid && flowOf(e); return f && f.y === y; }).sort(byAt);
  }
  function monthNotes(S, pid, y, ym) {
    return yearNotes(S, pid, y).filter(function (e) { return flowOf(e).ym === ym; });
  }
  function dayNotes(S, pid, day) {
    return S.entries.filter(function (e) { return e.pid === pid && e.scope !== 'ly' && e.scope !== 'dy' && String(e.at).slice(0, 10) === day; }).sort(byAt);
  }
  function dyNotes(S, pid, startYear) {
    return S.entries.filter(function (e) { return e.pid === pid && e.scope === 'dy' && (TC_parse(e.at) || {}).y === startYear; });
  }
  // 某流月可选的日子：自交节当天到下一节当天。末一天（下一节当天）交节前仍属本月，也列上，记 jieT
  function monthDays(y, k, tz) {
    var B = root.BZ, L = B.liuri(y, k, tz), nx = (k < 11 ? B.liuri(y, k + 1, tz) : B.liuri(y + 1, 0, tz))[0];
    return L.map(function (r) { return { at: r.y + '-' + pad(r.mo) + '-' + pad(r.d), rd: r.name, jie: r.jie, jieT: r.jieT }; })
      .concat(nx ? [{ at: nx.y + '-' + pad(nx.mo) + '-' + pad(nx.d), rd: nx.name, jie: nx.jie, jieT: nx.jieT, tail: true }] : []);
  }
  var md = function (at) { var p = parseAt(at); return p ? p.mo + '.' + p.d : ''; };
  function flowLabel(e) {
    if (e.scope === 'ly') return (e.ym || '') + '月 ' + md(e.at) + (e.to ? '–' + md(e.to) : '');
    if (e.scope === 'lr') return (e.ym ? e.ym + '月 ' : '') + (e.rd || '') + '日 ' + md(e.at);
    return '';
  }
  var TC_parse = parseAt;

  /* ---------------- 事、理、验 ---------------- */
  // 「事」：早先的事由与细节上下相接，一字不动
  function shi(e) { return [e.title, e.text].filter(Boolean).join('\n'); }
  // 事后才写下的「推演」：落笔时那一段已经过完，不算铁口直断
  function hindsight(e) { return e.kind === 'yu' && !!e._t0 && overdue(e, new Date(e._t0)); }
  // 应验统计：各家技法 × 领域。只算事前写下、已经核过的；半应算半个。一条标了几家，几家各算一次
  function stats(list) {
    var R = {}, all = { n: 0, s: 0 }, leis = {}, late = 0, open = 0;
    function add(r, c, v) { var o = (R[r] = R[r] || {}); [c, ''].forEach(function (k) { o[k] = o[k] || { n: 0, s: 0 }; o[k].n++; o[k].s += v; }); }
    list.forEach(function (e) {
      if (e.kind !== 'yu') return;
      if (!e.verdict) { open++; return; }
      if (hindsight(e)) { late++; return; }
      var v = e.verdict === 'ying' ? 1 : e.verdict === 'ban' ? .5 : 0, c = LEI_N[e.lei] ? e.lei : '-', t = (e.tags || []).filter(function (x) { return TAG_N[x]; });
      leis[c] = 1; all.n++; all.s += v;
      (t.length ? t : ['-']).forEach(function (r) { add(r, c, v); });
    });
    return { rows: R, leis: LEI.map(function (x) { return x.k; }).concat('-').filter(function (k) { return leis[k]; }), all: all, late: late, open: open };
  }
  // 拆条：原文按行分成几段，只是个起头，怎么断由人定
  function pieces(s) { var L = String(s || '').split(/\n+/).map(function (x) { return x.trim(); }).filter(Boolean); return L.length ? L : ['']; }
  // 拆完对一遍字：原文里有、拆出来没有的字（不计空白与次序）
  function missing(orig, parts) {
    var have = {}, out = '';
    Array.from(parts.join('')).forEach(function (c) { have[c] = (have[c] || 0) + 1; });
    Array.from(orig).forEach(function (c) { if (/\s/.test(c)) return; if (have[c]) have[c]--; else out += c; });
    return out;
  }


  /* ---------------- 整段贴入 ---------------- */
  // 把已经拆好的稿子认成一条条。认这几样：
  //   时间标题「2025 辛亥大运【凶】」「2026 丙午年」「2026年6月」「甲午月」；带日期的一行「2025-05-05｜取象补注：…」；
  //   领域、特征或故事线「【感情】」；「象/断：」「事：」「理法：」「验：」，底下可再分几行；原局的「格局：」「喜：」等
  //   「一、盘面总纲」这类大标题定下面一段归哪里：总纲归点评的总纲，故事线、原局归特征，印证、补记归带日期的纪事
  // 时间标题之前的算原局特征。没标记的行接在上一条后面，带项目符号的另起一条。
  // 返回 { ping: { ws, gj…, zong }, items: [{ when: null | { y, gz, dy, mgz, at }, lab, jx, text, li, vnote, fact }], skip: [没收进来的行] }
  var GZ = '[甲乙丙丁戊己庚辛壬癸][子丑寅卯辰巳午未申酉戌亥]', END = '(?=$|[\\s:：|｜【\\[（(，,])';
  var RE_MARK = /^(象\s*[\/／、]\s*断|事\s*[\/／、]\s*断|断\s*[\/／、]\s*事|象\s*[\/／、]\s*事|断语|断事|象|断|事|实事|理\s*[\/／、]\s*法|理法|理|依据|验证|验|反馈|实况|事后实况)\s*[:：]\s*/;
  var RE_PING = /^(旺衰|旺弱|格局|喜用神|喜用|喜神|喜|忌神|忌)\s*[:：]\s*/;
  var PING_K = { 旺衰: 'ws', 旺弱: 'wr', 格局: 'gj', 喜用神: 'xi', 喜用: 'xi', 喜神: 'xi', 喜: 'xi', 忌神: 'ji', 忌: 'ji' };
  var RE_DY = new RegExp('^(?:(\\d{4})\\s*年?\\s*(?:起\\s*)?)?(' + GZ + ')\\s*(?:大运|运)' + END);
  var RE_LN = new RegExp('^(?:(\\d{4})\\s*年?\\s*(' + GZ + ')\\s*(?:流年|年)?|(\\d{4})\\s*(?:流年|年)?|(' + GZ + ')\\s*(?:流年|年))' + END);
  var RE_LY = new RegExp('^(' + GZ + ')\\s*(?:流月|月)' + END);
  var RE_AT = new RegExp('^(\\d{4}\\s*[-\\/.年]\\s*\\d{1,2}(?:\\s*[-\\/.月]\\s*\\d{1,2})?)\\s*[月日]?' + END);
  var RE_NUM = /^[一二三四五六七八九十]+[、.．]/;
  function jxOf(s) { return /^(大|小|中|偏)?吉$/.test(s) ? 'ji' : /^(大|小|中|偏)?凶$/.test(s) ? 'xiong' : /^(中)?平$/.test(s) ? 'ping' : ''; }
  // 大标题管的是哪一段。只看括号前的字：括号里多半是「放网站某处」的说明
  function sectionOf(s) {
    var h = s.replace(/[（(].*$/, '');
    return /印证|补记|复盘|反馈|纪事/.test(h) ? 'yz' : /大运|流年|节点|岁运/.test(h) ? 'yun' : /总纲|概览/.test(h) ? 'zg' : 'yj';
  }
  function parseDraft(src) {
    var out = { ping: {}, items: [], skip: [] }, when = null, hjx = '', lab = '', jx = '', cur = null, last = '', sec = '', sub = -1, gap = false, zg = [];
    function reset() { hjx = jx = lab = ''; cur = null; last = ''; sub = -1; }
    function fresh() { cur = { when: when, lab: lab, jx: jx || hjx, text: '', li: '', vnote: '' }; if (sec === 'yz' && when) cur.fact = true; out.items.push(cur); last = ''; sub = -1; return cur; }
    function put(k, s) { if (!cur) fresh(); if (s) cur[k] = cur[k] ? cur[k] + '\n' + s : s; last = k; }
    function head(w, rest) { when = w; reset(); if (sec === 'zg' || sec === 'out') sec = ''; return rest; }
    // 行首的【…】：吉凶或标签；其余原样留给后面
    function brackets(s, timed) {
      var m;
      while ((m = /^\s*(?:【\s*([^】]{1,40}?)\s*】|\[\s*([^\]]{1,16}?)\s*\](?!\())\s*/.exec(s))) {
        var b = m[1] || m[2], j = jxOf(b);
        if (j) { if (timed) hjx = j; else { jx = j; if (cur && !cur.text && !cur.li) cur.jx = j; } }
        else { lab = b; jx = ''; cur = null; last = ''; sub = -1; timed = false; if (sec === 'zg' || sec === 'out') sec = 'yj'; }
        s = s.slice(m[0].length);
      }
      return s.replace(/^\s*[:：|｜]\s*/, '').trim();
    }
    var lines = String(src || '').replace(/\r/g, '').replace(/\[cite[^\]]*\]/g, '').split('\n').map(function (raw) { return raw.replace(/\*\*|__/g, '').replace(/[\u200b\u00a0\ufffc]/g, ' ').replace(/\t/g, '    '); });
    // 稿子分了「一、二、三」的，头一个大标题之前是客套话，除非里面已有标记
    var first = lines.findIndex(function (l) { return RE_NUM.test(l.replace(/^[\s#]+/, '')); }), numbered = first >= 0;
    if (first > 0 && !lines.slice(0, first).some(function (l) { var t = l.replace(/^[\s#•◦○●▪▫■□·*\-–—]+/, ''); return RE_MARK.test(t) || RE_PING.test(t) || /^【/.test(t) || RE_DY.test(t) || RE_LN.test(t) || RE_AT.test(t); })) sec = 'out';
    lines.forEach(function (raw) {
      var ind = /^ */.exec(raw)[0].length, s = raw.trim(), m;
      var hash = /^#+\s*/.exec(s), dot = /^(?:[•◦○●▪▫■□·*\-–—]|o(?=\s)|\d{1,2}[.、)](?=\D))\s*/.exec(s);
      if (!s) { gap = true; return; }
      if (hash) s = s.slice(hash[0].length); else if (dot) s = s.slice(dot[0].length);
      if (!s || /^[-—=_]+$/.test(s)) return;
      var wasGap = gap; gap = false;
      if (RE_NUM.test(s) && s.length <= 40 && !/[。；]/.test(s)) {      // 「一、原局总论」
        out.skip.push(s); sec = sectionOf(s); if (sec !== 'yun') when = null; reset(); return;
      }
      var timed = true, rest = null;
      if ((m = RE_DY.exec(s))) rest = head({ dy: m[2], y: +m[1] || 0 }, s.slice(m[0].length));
      else if ((m = RE_AT.exec(s)) && normAt(m[1].replace(/\s+/g, ''))) rest = head({ at: normAt(m[1].replace(/\s+/g, '')) }, s.slice(m[0].length));
      else if ((m = RE_LN.exec(s)) && !(m[3] && (+m[3] < 1800 || +m[3] > 2200))) {
        rest = head({ y: +(m[1] || m[3]) || 0, gz: m[2] || m[4] || '' }, s.slice(m[0].length));
        var mm = RE_LY.exec(rest.trim());
        if (mm) { when.mgz = mm[1]; rest = rest.trim().slice(mm[0].length); }
      } else if (when && (m = RE_LY.exec(s)) && !when.dy) rest = head({ y: when.y || +String(when.at || '').slice(0, 4), gz: when.gz || '', mgz: m[1] }, s.slice(m[0].length));
      else timed = false;
      if (rest != null) {
        // 标题里括着的年份岁数（2025–2034、21–30 岁）是重复的说明，不当正文
        s = rest.replace(/^\s*[（(]\s*[\d\s年岁起至到~～–—\-.]+[）)]\s*/, '');
        var bar = /^\s*[|｜]/.test(s);
        s = brackets(s, true).replace(/^[，,]\s*/, '');
        if (bar && !RE_MARK.test(s) && (m = /^([^:：，。；]{1,12})[:：]\s*(?=\S)/.exec(s))) { lab = m[1].trim(); s = s.slice(m[0].length); }      // 「日期｜取象补注：…」
        if (!s) return;
      } else {
        var s0 = s;
        s = brackets(s, false);
        if (!s) return;
        if (jx && s !== s0) {      // 「【凶】某事」：吉凶只管这一条，不带到下一条
          fresh(); jx = ''; dot = null;
        }
      }
      if (!when && !lab && (m = RE_PING.exec(s)) && !out.ping[PING_K[m[1]]]) { out.ping[PING_K[m[1]]] = s.slice(m[0].length).trim(); return; }
      if ((m = RE_MARK.exec(s))) {
        var k = /^(理|依据)/.test(m[1]) ? 'li' : /^(验|反馈|实况|事后)/.test(m[1]) ? 'vnote' : 'text', body = s.slice(m[0].length).trim();
        if (sec === 'zg' || sec === 'out') sec = 'yj';
        if (k === 'text' && cur && (cur.text || cur.li || cur.vnote)) fresh();
        put(k, body);
        sub = body ? ind + 1 : 0;      // 往后缩进到这么深的项目，都算这一栏的下一层；这一栏只写了个名目，下面的就都是
        if (/^(事|实事)$/.test(m[1])) cur.fact = true;
        return;
      }
      if (sec === 'zg') { zg.push({ ind: ind, s: s }); return; }
      if (sec === 'out') { out.skip.push(s); return; }
      if (numbered && !dot && !timed && s === raw.trim().replace(/^#+\s*/, '')) {
        if (!cur && !lab && /[:：]$/.test(s)) { out.skip.push(s); return; }                                   // 大标题下的引子
        if ((sec === 'yz' || wasGap && cur) && s.length <= 40 && !/[。；，！？….]$/.test(s)) { sec = 'out'; when = null; reset(); out.skip.push(s); return; }      // 隔行另起的小标题：稿子到此为止
      }
      if (dot && cur && (cur.text || cur.li) && !(sub >= 0 && ind >= sub)) fresh();
      put(last || 'text', s);
    });
    out.items = out.items.filter(function (x) { return x.text || x.li || x.vnote; });
    if (zg.length) {
      var base = Math.min.apply(null, zg.map(function (z) { return z.ind; }));
      out.ping.zong = zg.map(function (z) { return (z.ind > base ? '· ' : '') + z.s; }).join('\n');
    }
    return out;
  }
  // 一段话用到了哪几家：看术语。占不准的（六合、七杀、命宫几家都用）不算
  var TAG_RE = { bazi: new RegExp('八字|四柱|日主|日柱|月柱|年柱|时柱|食伤|伤官|食神|比劫|劫财|[正偏][印财官]|建禄|用神|大运|天干|地支|' + GZ + '|[甲乙丙丁戊己庚辛壬癸]{2}(?:五合|合|冲)|[甲乙丙丁戊己庚辛壬癸][木火土金水]'),
    qizheng: /七政|四余|罗睺|计都|紫气|月孛|命度|果老/, xingpan: /占星|星盘|[白牡]羊|金牛|双子|巨蟹|狮子|处女|天秤|天蝎|射手|人马|摩羯|水瓶|双鱼|合相|凯龙|冥王|海王|天王|北交|南交/, ziwei: /紫微|天府|贪狼|廉贞|武曲|破军|巨门|化[禄权科忌]/ };
  function tagsIn(s) { return TAGS.map(function (x) { return x.k; }).filter(function (k) { return TAG_RE[k].test(s || ''); }); }
  // 自写的标签大致归到哪个领域（应验统计用）；归不进就留空
  var LEI_RE = [['qing', /感情|婚|恋|桃花|姻缘|配偶|伴侣/], ['xue', /学业|学习|考试|读书|升学/], ['cai', /财|钱|投资/], ['gong', /工作|事业|职|官|创业/], ['qian', /迁|搬|出行|出国|远行/],
    ['bing', /病|健康|身体|伤|灾/], ['qin', /亲|父|母|家|子女|长辈/], ['ren', /人际|朋友|贵人|小人|社交|合作/], ['qi', /^其他$/]];
  function leiOf(lab) { var h = lab && LEI_RE.filter(function (r) { return r[1].test(lab); })[0]; return h ? h[0] : ''; }

  // 按体系筛：没标体系的特征，哪家都看得到
  function hasTag(o, tag) { return !tag || !(o.tags || []).length || o.tags.indexOf(tag) >= 0; }
  // 某条特征名下的现实印证，按日子排
  function proofs(S, fid) { return S.entries.filter(function (e) { return e.fid === fid; }).sort(byAt); }

  /* ---------------- 簿（浏览器里用：取簿、解、落笔、送仓库） ---------------- */
  // 钥匙与读盘同一把；未送达仓库的文件先存本机 tongcan.pending.v1；GitHub 钥匙存 tongcan.gh.v1
  var BOOK = '/tongcan/book.json', KEY_LS = 'lock_key_mingbu', PEND_LS = 'tongcan.pending.v1', TOK_LS = 'tongcan.gh.v1';
  var REPO = 'OHWOWBILL/mywebsite', DIR = 'data/tongcan/';
  var LOCK = '/ziwei/dingshi.json';      // 各处锁着的脚本同盐同口诀，取最小的一份来验钥匙
  function ls(k, v) {
    try {
      if (arguments.length === 1) return localStorage.getItem(k);
      if (v == null) localStorage.removeItem(k); else localStorage.setItem(k, v);
    } catch (e) { return null; }
  }
  function lsJ(k, d) { try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } }
  function say(m) { if (root.Fabao && root.Fabao.toast) root.Fabao.toast(m); }
  var fileText = function (box) { return JSON.stringify({ iv: box.iv, data: box.data }) + '\n'; };

  function Store() { this.key = null; this.files = []; this.ops = []; this.S = merge([]); this.subs = []; this.bad = 0; this.st = null; this.q = Promise.resolve(); }
  Store.prototype.on = function (f) { this.subs.push(f); };
  // soft：就地编辑存下的，数据换新了，但画面不必马上重画
  Store.prototype.emit = function (soft) { var S = this.S; this.subs.forEach(function (f) { f(S, !!soft); }); };
  // 站上现用的锁。总问一声有没有新的：口诀可能刚在别的设备上换过
  Store.prototype.lock = function () {
    return fetch(LOCK, { cache: 'no-cache' }).then(function (r) { if (!r.ok) throw 0; return r.json(); }).catch(function () { throw new Error('fetch'); });
  };
  // 这把钥匙还开不开得了现用的锁。没联网、没取到就当开得了；刚在这里换过、站点还没重建的（ahead）也不必问
  Store.prototype.fits = function (key) {
    if (this.ahead || (root.navigator || {}).onLine === false) return Promise.resolve(true);
    return this.lock().then(function (box) { return openRaw(key, box).then(function () { return true; }, function () { return false; }); }, function () { return true; });
  };
  // 本机记住的钥匙；没有，或口诀已经换过（stale），就返回 false。旧钥匙先不丢，本机没送出去的几笔还要靠它
  Store.prototype.useSaved = function () {
    var raw = ls(KEY_LS), self = this;
    if (!raw) return Promise.resolve(false);
    return importKey(b64d(raw).buffer).then(function (k) {
      return self.fits(k).then(function (ok) { self.stale = !ok; if (ok) self.key = k; return ok; });
    }, function () { ls(KEY_LS, null); return false; });
  };
  Store.prototype.useRaw = function (raw, keep) {
    var self = this, was = ls(KEY_LS);
    return importKey(raw).then(function (k) {
      self.key = k; self.stale = false;
      return was && was !== b64e(raw) ? self.repend(was, k) : null;
    }).then(function () { ls(KEY_LS, keep ? b64e(raw) : null); });
  };
  // 本机未入簿的几笔若是旧钥匙封的，用新钥匙重封
  Store.prototype.repend = function (was, key) {
    return importKey(b64d(was).buffer).then(function (old) {
      var names = Object.keys(lsJ(PEND_LS, {}));
      return Promise.all(names.map(function (n) {
        return openRaw(old, lsJ(PEND_LS, {})[n]).then(function (buf) { return sealRaw(key, buf); }).then(function (b) { return { n: n, b: b }; }, function () { return null; });
      }));
    }).then(function (L) {
      var pend = lsJ(PEND_LS, {});
      L.forEach(function (x) { if (x && pend[x.n]) { pend[x.n].iv = x.b.iv; pend[x.n].data = x.b.data; } });
      if (L.length) ls(PEND_LS, JSON.stringify(pend));
    }, function () { /* 旧钥匙坏了：几笔照旧留着 */ });
  };
  Store.prototype.load = function () {
    var self = this;
    return fetch(BOOK + '?t=' + Date.now(), { cache: 'no-store' }).then(function (r) { if (!r.ok) throw new Error('fetch'); return r.json(); })
      .catch(function () { self.offline = true; return { files: [] }; })
      .then(function (book) {
        var pend = lsJ(PEND_LS, {}), inBook = {};
        (book.files || []).forEach(function (f) { inBook[f.n] = 1; });
        Object.keys(pend).forEach(function (n) { if (inBook[n]) delete pend[n]; });
        ls(PEND_LS, JSON.stringify(pend));
        self.files = (book.files || []).map(function (f) { return { n: f.n, iv: f.iv, data: f.data, pending: false }; })
          .concat(Object.keys(pend).map(function (n) { return { n: n, iv: pend[n].iv, data: pend[n].data, pending: true }; }));
        self.ops = []; self.bad = 0;
        return Promise.all(self.files.map(function (f) {
          return open(self.key, f).then(function (L) { L.forEach(function (o) { o._f = f.n; o._p = f.pending; self.ops.push(o); }); }, function () { self.bad++; });
        }));
      })
      .then(function () { if (self.st) self.putStaged(); self.adopt(); self.S = merge(self.ops); self.emit(); return self.S; });
  };
  /* 就地编辑：改一格存一次，全攒在同一个文件里先放本机；停笔 IDLE 毫秒再封口送仓库，免得一句话一个提交 */
  var IDLE = 15000, STALE = 60000;
  Store.prototype.putStaged = function () {
    var st = this.st;
    this.ops = this.ops.filter(function (o) { return o._f !== st.n; }).concat(Object.keys(st.ops).map(function (id) { var o = st.ops[id]; o._f = st.n; o._p = true; return o; }));
  };
  Store.prototype.stage = function (newOps) {
    var self = this;
    if (!self.st) self.st = { n: fileName(), ops: {} };
    var st = self.st;
    newOps.forEach(function (o) { o.t = Math.max(Date.now(), ((self.S.byId[o.id] || {}).t || 0) + 1); st.ops[o.id] = o; });
    self.putStaged(); self.S = merge(self.ops);
    self.q = self.q.then(function () { return seal(self.key, Object.keys(st.ops).map(function (id) { return strip(st.ops[id]); })); }).then(function (box) {
      var pend = lsJ(PEND_LS, {}); if (st.done) return;
      box.draft = Date.now(); pend[st.n] = box; ls(PEND_LS, JSON.stringify(pend));
    });
    clearTimeout(self.tick); self.tick = setTimeout(function () { self.flush(); }, IDLE);
    self.emit(true);
    return self.q;
  };
  Store.prototype.flush = function () {
    var self = this, st = self.st;
    clearTimeout(self.tick);
    if (!st) return self.q;
    self.st = null;
    return (self.q = self.q.then(function () { st.done = true; return self.closeDraft(st.n); }));
  };
  // 封口：有钥匙就送，没有就留在「未入簿」里等人送
  Store.prototype.closeDraft = function (n) {
    var pend = lsJ(PEND_LS, {}), box = pend[n];
    if (!box || !box.draft) return;
    delete box.draft; ls(PEND_LS, JSON.stringify(pend));
    if (this.token()) return this.send(n, box);
    this.emit();
  };
  // 别的标签页写到一半就关了，留下的那一份由这里接着送
  Store.prototype.adopt = function () {
    var self = this, pend = lsJ(PEND_LS, {}), wait = false;
    Object.keys(pend).forEach(function (n) {
      if (!pend[n].draft || (self.st && self.st.n === n)) return;
      if (Date.now() - pend[n].draft > STALE) self.q = self.q.then(function () { return self.closeDraft(n); }); else wait = true;
    });
    clearTimeout(self.tack); if (wait) self.tack = setTimeout(function () { self.adopt(); }, STALE + 5000);
  };
  // 还没送出去的有几份（正在写的不算）
  Store.prototype.unsent = function () { var P = lsJ(PEND_LS, {}); return Object.keys(P).filter(function (n) { return !P[n].sent && !P[n].draft; }).length; };
  Store.prototype.pending = function () { return lsJ(PEND_LS, {}); };
  Store.prototype.token = function (v) { if (arguments.length) ls(TOK_LS, v || null); return ls(TOK_LS) || ''; };
  // 一次落笔 = 一个文件；先存本机（未入簿），再送仓库
  Store.prototype.write = function (newOps) {
    var self = this, name = fileName();
    newOps.forEach(function (o) { o.t = o.t || Date.now(); });
    return seal(self.key, newOps.map(strip)).then(function (box) {
      var pend = lsJ(PEND_LS, {}); pend[name] = box; ls(PEND_LS, JSON.stringify(pend));
      self.files.push({ n: name, iv: box.iv, data: box.data, pending: true });
      newOps.forEach(function (o) { o._f = name; o._p = true; self.ops.push(o); });
      self.S = merge(self.ops); self.emit();
      return self.send(name, box);
    });
  };
  Store.prototype.send = function (name, box) {
    var self = this, t = self.token();
    if (t) {
      // 一份一份送：同一条分支上两个提交撞在一起，GitHub 会退回后到的。
      // 送之前看一眼锁：页开着的时候口诀在别处换了，这笔拿旧钥匙封的就先别送
      return (self.line = (self.line || Promise.resolve()).then(function () { return self.fits(self.key); }).then(function (ok) {
        if (ok) return put(1);
        say('口诀在别处换过了。这笔先存本机，刷新后输一次新口诀就送得出去'); self.emit(); return false;
      }));
    }
    function put(again) {
      return fetch('https://api.github.com/repos/' + REPO + '/contents/' + DIR + name + '.json', {
        method: 'PUT',
        headers: { Authorization: 'Bearer ' + t, Accept: 'application/vnd.github+json', 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: '命簿 · 添一笔', content: btoa(fileText(box)), branch: 'main' })
      }).then(function (r) {
        if (r.status === 409 && again) return new Promise(function (f) { setTimeout(f, 1500); }).then(function () { return put(0); });
        if (r.ok) { self.markSent(name); say('已入簿，一两分钟后各设备可见'); return true; }
        say(r.status === 401 || r.status === 403 || r.status === 404 ? 'GitHub 钥匙不认（过期或没给读写权限），这笔先存本机' : '没送到 GitHub（' + r.status + '），这笔先存本机');
        self.emit(); return false;
      }, function () { say('没联上 GitHub，这笔先存本机'); self.emit(); return false; });
    }
    // 没有钥匙：开 GitHub 新建文件页，内容预先填好（太长就复制到剪贴板，手动粘）
    var txt = fileText(box), base = 'https://github.com/' + REPO + '/new/main?filename=' + encodeURIComponent(DIR + name + '.json');
    if (txt.length < 6000) root.open(base + '&value=' + encodeURIComponent(txt), '_blank', 'noopener');
    else {
      (navigator.clipboard ? navigator.clipboard.writeText(txt) : Promise.reject()).then(function () { say('密文较长，已复制；在打开的页里粘上再提交'); }, function () { say('密文较长，请在「未入簿」里点「复制密文」'); });
      root.open(base, '_blank', 'noopener');
    }
    self.emit();
    return Promise.resolve(false);
  };
  Store.prototype.markSent = function (name) {
    var pend = lsJ(PEND_LS, {});
    if (pend[name]) { pend[name].sent = Date.now(); ls(PEND_LS, JSON.stringify(pend)); }
    this.emit();
  };
  Store.prototype.resend = function () {
    var self = this;
    return self.flush().then(function () {
      var pend = lsJ(PEND_LS, {});
      return Object.keys(pend).filter(function (n) { return !pend[n].sent && !pend[n].draft; })
        .reduce(function (p, n) { return p.then(function () { return self.send(n, pend[n]); }); }, Promise.resolve());
    });
  };
  Store.prototype.pendingText = function () {
    var P = lsJ(PEND_LS, {});
    return Object.keys(P).map(function (n) { return DIR + n + '.json\n' + fileText(P[n]); }).join('\n');
  };
  function strip(o) { var c = {}; Object.keys(o).forEach(function (k) { if (k[0] !== '_') c[k] = o[k]; }); return c; }

  var api = { KIND: KIND, KIND_ORDER: KIND_ORDER, TAGS: TAGS, TAG_N: TAG_N, LEI: LEI, LEI_N: LEI_N, VERDICT: VERDICT, JX: JX, PING: PING, PING_SYS: PING_SYS, DIMS: DIMS, shi: shi, hindsight: hindsight, stats: stats, pieces: pieces, missing: missing, parseDraft: parseDraft, tagsIn: tagsIn, hasTag: hasTag, proofs: proofs, leiOf: leiOf, byAt: byAt,
    uid: uid, fileName: fileName, normAt: normAt, parseAt: parseAt, fmtAt: fmtAt, atKey: atKey, overdue: overdue,
    merge: merge, matchBirth: matchBirth, flowOf: flowOf, flowLabel: flowLabel, monthDays: monthDays, yearNotes: yearNotes, monthNotes: monthNotes, dayNotes: dayNotes, dyNotes: dyNotes, strip: strip, Store: Store, KEY_LS: KEY_LS, REPO: REPO, DIR: DIR, LOCK: LOCK, seal: seal, open: open, sealRaw: sealRaw, openRaw: openRaw, fileText: fileText, importKey: importKey, stretch: stretch, deriveKey: deriveKey, migrate: migrate, b64e: b64e, b64d: b64d };
  if (typeof module === 'object' && module.exports) module.exports = api; else root.TC = api;
})(typeof window !== 'undefined' ? window : globalThis);
