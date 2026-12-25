/* =========================================================
   命簿 · 换口诀（引擎）。按钮与表单在 index.html、app.js
   ---------------------------------------------------------
   上锁的几处共用一个口诀：整页的锁屏、各处读盘的脚本、命簿的每一笔。换口诀就是把它们一起重封：
   拿这台设备记着的 GitHub 钥匙读仓库，旧口诀解开，新口诀封上，逐份解一遍对过，再并成一个提交送回去。
   口诀与原文都不离开这台设备；中途断了，仓库里还是老样子。
   哪几处上了锁不列名单，照文件的样子认：以后添了新的，不用来改这里。
   盐不换。所以别的设备若还拿旧钥匙落过几笔，用旧口诀和现在的口诀再走一遍，只会补换那几笔。
   ========================================================= */
(function (root) {
'use strict';
const TC = root.TC || require('./tongcan.js');
const API = 'https://api.github.com/repos/' + TC.REPO + '/git/', MAIN = '/heads/main';
const wait = ms => new Promise(f => setTimeout(f, ms));
const fail = (code, status) => Object.assign(new Error(code), { status: status || 0 });

/* —— 新口诀够不够用 ——
   密文放在公开的网页上，谁都能拿回去慢慢试：短的、纯数字的，一台好机器很快试完；十二位以上混着字母，才算试不动。 */
function weak(pw) {
  if (/[^\x20-\x7e]/.test(pw)) return '只用字母、数字和符号：手机的口令框打不了汉字';
  if (pw !== pw.trim()) return '头尾有空格';
  if (pw.length < 12) return '至少十二位';
  if (/^\d+$/.test(pw) || new Set(pw).size < 6) return '太好猜，混上字母';
  return '';
}

/* —— 认锁 ——
   是锁着的就给 { kind, box, wrap }：box 是密文，wrap 把新密文装回原来的样子；不是就给 null */
const isPage = p => /^static\/[^/]+\/index\.html$/.test(p), isNote = p => p.startsWith(TC.DIR) && p.endsWith('.json');
const maybe = p => isPage(p) || isNote(p) || /^static\/[^/]+\/[^/]+\.json$/.test(p);
function read(path, text) {
  if (isPage(path)) {
    const m = /\bvar BOX = (\{"id":.*\});/.exec(text);
    if (!m) return null;
    const head = text.slice(0, m.index) + 'var BOX = ', tail = ';' + text.slice(m.index + m[0].length);
    return { kind: 'page', box: JSON.parse(m[1]), wrap: b => head + JSON.stringify(b) + tail };
  }
  let box;
  try { box = JSON.parse(text); } catch (e) { return null; }
  if (!box || !box.iv || !box.data) return null;
  if (isNote(path)) return { kind: 'note', box: box, wrap: TC.fileText };
  return box.salt && box.iter ? { kind: 'data', box: box, wrap: b => JSON.stringify(b) + '\n' } : null;
}

/* —— 仓库 —— */
function github(token, get) {
  return async function gh(path, body, method, raw) {
    for (let n = 0; ; n++) {
      let r = null;
      try {
        r = await get(API + path, {
          method: method || (body ? 'POST' : 'GET'), cache: 'no-store',
          headers: Object.assign({ Authorization: 'Bearer ' + token, Accept: raw ? 'application/vnd.github.raw+json' : 'application/vnd.github+json' }, body ? { 'Content-Type': 'application/json' } : {}),
          body: body ? JSON.stringify(body) : undefined
        });
      } catch (e) { /* 没联上，往下等一等再试 */ }
      if (r && r.ok) return raw ? r.text() : r.json();
      const rest = r && (r.status === 403 || r.status === 429) ? +r.headers.get('retry-after') : 0;      // 问得太急，GitHub 叫歇一歇
      if (n >= 2 || (r && r.status < 500 && !rest)) throw fail(r ? 'gh' : 'net', r && r.status);
      await wait(rest ? Math.min(rest, 60) * 1000 : 1000 * (n + 1));
    }
  };
}

/* —— 换 ——
   { token, was, now, say, get }：was 旧口诀，now 新口诀，say(一句话) 报进度，get 换掉 fetch（核对脚本用）。
   给回 { page, data, note：各换了几份，other：几份两个口诀都打不开、没动，sites: [{ url, iv, ls, raw }] 站上哪几处变了 }。
   报错的 message：pw 旧口诀不对，same 没有要换的，net 没联上，gh 仓库不让（status），busy 仓库一直在变，seal 封完对不上 */
async function change(o) {
  const say = o.say || (() => {}), gh = github(o.token, o.get || ((u, i) => fetch(u, i))), seen = new Map();
  const ring = pw => { const got = {}; return L => got[L.salt + L.iter] || (got[L.salt + L.iter] = TC.stretch(pw, L)); };
  const oldKey = ring(o.was), newKey = ring(o.now);
  const open = (k, box) => TC.openRaw(k.key, box).then(b => new Uint8Array(b), () => null);
  const head = async () => (await gh('ref' + MAIN)).object.sha;

  for (let n = 0; n < 4; n++) {
    const at = await head(), base = (await gh('commits/' + at)).tree.sha, tree = await gh('trees/' + base + '?recursive=1');
    if (tree.truncated) throw fail('gh');
    const files = tree.tree.filter(f => f.type === 'blob' && maybe(f.path)), locks = [];
    let i = 0, done = 0;
    await Promise.all(Array.from({ length: 8 }, async () => {
      while (i < files.length) {
        const f = files[i++];
        if (!seen.has(f.sha)) seen.set(f.sha, await gh('blobs/' + f.sha, null, 'GET', true));
        const L = read(f.path, seen.get(f.sha));
        if (L) locks.push(Object.assign(L, { path: f.path, mode: f.mode }));
        say('读仓库 ' + (++done) + ' / ' + files.length);
      }
    }));
    const book = locks.find(L => L.path === 'static' + TC.LOCK);      // 命簿的每一笔没带盐，用这一份的
    if (!book) throw fail('gh');
    say('解开、重封');
    if (!await open(await oldKey(book.box), book.box) && !await open(await newKey(book.box), book.box)) throw fail('pw');
    const out = { page: 0, data: 0, note: 0, other: 0, sites: [] }, next = [];
    for (const L of locks) {
      const salt = L.kind === 'note' ? book.box : L.box, k0 = await oldKey(salt), k1 = await newKey(salt), plain = await open(k0, L.box);
      if (!plain) { if (!await open(k1, L.box)) out.other++; continue; }
      const box = Object.assign({}, L.box, await TC.sealRaw(k1.key, plain)), back = await open(k1, box);
      if (!back || back.length !== plain.length || !back.every((x, j) => x === plain[j])) throw fail('seal');
      out[L.kind]++;
      next.push({ path: L.path, mode: L.mode, type: 'blob', content: L.wrap(box) });
      if (L.kind !== 'note') out.sites.push({ url: L.path.slice(6).replace(/index\.html$/, ''), iv: box.iv, ls: L.kind === 'page' ? 'lock_key_' + box.id : TC.KEY_LS, raw: TC.b64e(k1.raw) });
    }
    if (!next.length) throw fail('same');
    say('送回仓库');
    const t = await gh('trees', { base_tree: base, tree: next });
    const c = await gh('commits', { message: '命簿 · 换口诀', tree: t.sha, parents: [at] });
    let err = null;
    try { await gh('refs' + MAIN, { sha: c.sha, force: false }, 'PATCH'); } catch (e) { err = e; }
    if (!err) return out;
    const now = await head();
    if (now === c.sha) return out;          // 其实送到了，只是回话丢了
    if (now === at) throw err;              // 仓库没动过，是它不让
  }                                         // 这当口又有别的提交进来：照新的样子重来
  throw fail('busy');
}

/* 站点重建好没有：变了的几处各取一次，都见到新封的才算 */
async function live(sites, get) {
  for (const s of sites) if (!s.ok) s.ok = await (get || fetch)(s.url, { cache: 'no-store' }).then(r => r.text()).then(t => t.includes(s.iv), () => false);
  return sites.every(s => s.ok);
}

const api = { weak: weak, read: read, maybe: maybe, change: change, live: live };
if (typeof module === 'object' && module.exports) module.exports = api; else root.HK = api;
})(typeof window !== 'undefined' ? window : globalThis);
