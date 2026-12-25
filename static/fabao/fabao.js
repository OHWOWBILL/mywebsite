// =========================================================
// 法宝库 · 共用外框
// 顶栏、家族条与手机底栏只在这里写一次；各件法宝都在 <body data-tool="…"> 里引入本文件。
// 顶栏六格：易占、命部、三式、通书、堪舆、医部；一格里的几件在第二行切换，手机上这一行就是顶栏。
// 各页共用的小件：
//   Fabao.bindWhen / keepWhen   时间输入与「此刻」，改过的时刻写进网址 ?t=，刷新不丢局
//   Fabao.stepper               「‹ 时辰 ›」翻动按钮
//   Fabao.sum / openFold        手机上把输入区（data-fold）收成一行摘要，点开再改
//   <details class="fb-more" data-keep="名">  次要内容默认收起，开合记在本机
//   术语小词典、印章落笔、摇一摇、分享图（share.js）、本机存档（backup.js）、离线（/sw.js）
// 上了锁的（相部、命簿、读盘、以事定时）只在解过禁制或开着阁主模式的设备上露面：
//   脚本里问 Fabao.unlocked()，页面上给元素加 class="owner-only"。
// =========================================================

(function () {
  'use strict';

  // 只有手机底栏用图标
  const ICONS = {
    meihua: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"><path d="M5 5h14M5 9.5h5.5M13.5 9.5H19M5 14h14M5 18.5h5.5M13.5 18.5H19"/></svg>',
    mingbu: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="8.5"/><path d="M12 6.5l1.4 4.1 4.1 1.4-4.1 1.4-1.4 4.1-1.4-4.1-4.1-1.4 4.1-1.4z"/></svg>',
    sanshi: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><rect x="3.5" y="3.5" width="17" height="17" rx="1.5"/><circle cx="12" cy="12" r="5.6"/><circle cx="12" cy="12" r="1.3" fill="currentColor" stroke="none"/></svg>',
    tongshu: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="5" width="16" height="15" rx="1.5"/><path d="M4 9.5h16M8.5 3.5v3M15.5 3.5v3"/><circle cx="12" cy="14.6" r="1.7" fill="currentColor" stroke="none"/></svg>',
    all: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="4" width="6.5" height="6.5" rx="1.3"/><rect x="13.5" y="4" width="6.5" height="6.5" rx="1.3"/><rect x="4" y="13.5" width="6.5" height="6.5" rx="1.3"/><rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.3"/></svg>'
  };
  // 顶栏六格加相部；men = 归哪一门（法宝库大堂牌角的字）
  const TOOLS = [
    { id: 'yizhan', name: '易占', men: '卜' },
    { id: 'mingbu', name: '命部', men: '命' },
    { id: 'sanshi', name: '三式', men: '卜' },
    { id: 'tongshu', name: '通书', men: '卜' },
    { id: 'kanyu', name: '堪舆', men: '山' },
    { id: 'yibu', name: '医部', men: '医' },
    { id: 'xiangbu', name: '相部', men: '相', href: '/xiangbu/', lock: true }   // 整页加密
  ];
  const FAMILIES = {
    yizhan: {
      name: '易占', lsLast: 'yizhan.last',
      items: [
        { id: 'meihua', name: '梅花', href: '/meihua/' },
        { id: 'liuyao', name: '六爻', href: '/liuyao/' },
        { id: 'dayan', name: '大衍', href: '/dayan/' },
        { id: 'lingqian', name: '灵签', href: '/lingqian/' }
      ]
    },
    mingbu: {
      name: '命部', people: true, lsLast: 'mingbu.last',
      items: [
        { id: 'bazi', name: '八字', href: '/bazi/' },
        { id: 'ziwei', name: '紫微', href: '/ziwei/' },
        { id: 'qizheng', name: '七政', href: '/qizheng/' },
        { id: 'xingpan', name: '占星', href: '/xingpan/' },
        { id: 'hecan', name: '合参', href: '/hecan/' },      // 左八字、右七政（可换占星、紫微）
        { id: 'hepan', name: '合盘', href: '/hepan/' },
        { id: 'xingming', name: '姓名', href: '/xingming/' },
        { id: 'changsheng', name: '长生', href: '/changsheng/', solo: true },   // 速查表，与人无关，不出「人」那一行
        { id: 'tongcan', name: '命簿', href: '/tongcan/', lock: true }   // 整本加密（data/tongcan/）
      ]
    },
    sanshi: {
      name: '三式', lsLast: 'sanshi.last',
      items: [
        { id: 'qimen', name: '奇门', href: '/qimen/' },
        { id: 'liuren', name: '六壬', href: '/liuren/' },
        { id: 'taiyi', name: '太乙', href: '/taiyi/' },
        { id: 'jinkou', name: '金口诀', href: '/jinkou/' }
      ]
    },
    tongshu: {
      name: '通书', lsLast: 'tongshu.last',
      items: [
        { id: 'huangli', name: '黄历', href: '/huangli/' },
        { id: 'zeri', name: '择日', href: '/zeri/' },
        { id: 'liunian', name: '流年', href: '/liunian/' }
      ]
    },
    kanyu: {
      name: '堪舆', lsLast: 'kanyu.last',
      items: [
        { id: 'kanyu', name: '玄空八宅', short: '玄空', href: '/kanyu/' },
        { id: 'jiuxing', name: '九星气学', short: '九星', href: '/jiuxing/' }
      ]
    },
    yibu: {
      name: '医部', lsLast: 'yibu.last',
      items: [
        { id: 'ziwu', name: '子午流注', short: '流注', href: '/ziwu/' },
        { id: 'yunqi', name: '五运六气', short: '运气', href: '/yunqi/' },
        { id: 'tizhi', name: '体质辨识', short: '体质', href: '/tizhi/' }
      ]
    }
  };
  const LS_BIRTH = 'mingbu.birth.v1', LS_FROM = 'mingbu.from', LS_PEOPLE = 'mingbu.people.v1', LS_KU_LAST = 'fabao.last', LS_KEEP = 'fabao.keep';
  const lsGet = k => { try { return localStorage.getItem(k); } catch (e) { return null; } };
  const lsSet = (k, v) => { try { localStorage.setItem(k, v); } catch (e) { /* 无痕模式 */ } };
  const famOf = id => { for (const k in FAMILIES) { const it = FAMILIES[k].items.find(t => t.id === id); if (it) return { key: k, fam: FAMILIES[k], item: it }; } return null; };
  const escH = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  // 这台设备解过哪处禁制（'mingbu' 命簿与读盘、'xiangbu' 相部；不写就是任一处），或开着阁主模式
  const unlocked = k => lsGet('qj-owner') === '1' || (k ? !!lsGet('lock_key_' + k) : !!(lsGet('lock_key_mingbu') || lsGet('lock_key_xiangbu')));
  document.documentElement.classList.toggle('is-owner', unlocked());
  const reduced = () => window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // 用到才取的脚本（分享图、存档、二维码、词典）；同一个只取一回
  const loaded = {};
  function loadScript(src) {
    if (!loaded[src]) loaded[src] = new Promise((ok, bad) => {
      const s = document.createElement('script');
      s.src = src;
      s.onload = () => ok();
      s.onerror = () => { delete loaded[src]; bad(new Error('没取到 ' + src)); };
      document.head.appendChild(s);
    });
    return loaded[src];
  }

  // —— 共享生辰：命部几件谁起了盘就记下来，换一件时带过去，同一个人几种看法 ——
  // { when: 出生地钟表时间 'YYYY-MM-DDTHH:MM', male, name, tz, lon, lat, sun（真太阳时）, dst（夏令时）, city, now（按「此刻」起的） }
  function loadBirth() { try { return JSON.parse(lsGet(LS_BIRTH)) || null; } catch (e) { return null; } }
  // 本页正看的这位。两个标签页各看各人时，这一页认自己起的那一盘
  let here = null;
  function pageBirth() { return here || loadBirth(); }
  function putBirth(nb) {
    here = nb;
    if (personKey(nb) !== personKey(loadBirth())) lsSet(LS_FROM, curTool || '');      // 记下是哪一件换的人；跟着换过来的不算
    lsSet(LS_BIRTH, JSON.stringify(nb));
    document.dispatchEvent(new CustomEvent('fabao:birth'));
  }
  function saveBirth(b) {
    const old = pageBirth() || {}, nb = Object.assign({}, old);
    Object.keys(b).forEach(k => { if (b[k] !== undefined && b[k] !== null && b[k] !== '') nb[k] = b[k]; });
    if (b.name === '') delete nb.name;
    if (b.now == null && nb.when !== old.when) delete nb.now;      // 换了时刻又没说是不是「此刻」起的
    // 换了地方又没给纬度、地名（八字自定义经度、紫微），旧的作废
    if (b.lon != null && old.lon != null && Math.abs(b.lon - old.lon) > 0.005) { if (b.lat == null) delete nb.lat; if (!b.city) delete nb.city; }
    // 换了人，又明说不知道他生在哪儿：不把上一位的地方安到他头上
    if (b.lon === null && nb.when !== old.when) ['lon', 'lat', 'city'].forEach(k => delete nb[k]);
    putBirth(nb);
    // 正在看的是存过的某人：同一生辰就顺手更新他的记录（改了城市、名字之类）
    const list = loadPeople(), i = list.findIndex(p => personKey(p) === personKey(nb));
    if (i >= 0) { list[i] = Object.assign({ id: list[i].id, name: list[i].name }, nb, { name: nb.name || list[i].name }); savePeople(list); }
    refreshMingbuLinks();
    renderPeople();
  }
  // 整份替换共享生辰（不与上一个人的经纬度、城市混在一起）；合盘「对调」之类用
  function replaceBirth(b) {
    const nb = {};
    Object.keys(b || {}).forEach(k => { if (b[k] !== undefined && b[k] !== null && b[k] !== '') nb[k] = b[k]; });
    delete nb.id; delete nb.book;
    putBirth(nb);
    refreshMingbuLinks();
    renderPeople();
  }
  const pad2 = n => String(n).padStart(2, '0');
  function minusHour(when) {
    const m = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/.exec(when || '');
    if (!m) return when;
    const t = new Date(Date.UTC(+m[1], m[2] - 1, +m[3], +m[4] - 1, +m[5]));
    return `${t.getUTCFullYear()}-${pad2(t.getUTCMonth() + 1)}-${pad2(t.getUTCDate())}T${pad2(t.getUTCHours())}:${pad2(t.getUTCMinutes())}`;
  }
  // 把共享生辰写成某件法宝认得的网址参数
  function birthQuery(id, b) {
    if (!b || !b.when || id === 'hepan' || id === 'xingming') return '';
    const q = new URLSearchParams();
    if (id === 'bazi') {
      q.set('d', b.when); q.set('g', b.male === false ? '0' : '1');
      if (b.tz != null) q.set('tz', b.tz);
      if (b.sun && b.lon != null) q.set('lon', b.lon);
      if (b.lon != null) q.set('at', b.lon + ',' + (b.lat != null ? b.lat : ''));      // 出生地跟着人走，不开真太阳时也带
      if (b.dst) q.set('dst', '1');
    } else if (id === 'ziwei') {
      q.set('d', b.dst ? minusHour(b.when) : b.when);       // 紫微不认夏令时，先扣回标准时
      q.set('g', b.male === false ? '女' : '男');
      if (b.sun && b.lon != null) { q.set('lon', b.lon); q.set('tz', b.tz != null ? b.tz : 8); }
    } else if (id === 'xingpan' || id === 'qizheng' || id === 'hecan') {
      q.set('d', b.when);
      if (id !== 'xingpan' && b.sun) q.set('sun', '1');        // 四柱按不按真太阳时，都听八字页那个开关
      if (id !== 'xingpan') q.set('g', b.male === false ? '0' : '1');
      if (b.lat != null) q.set('lat', b.lat);
      if (b.lon != null) q.set('lon', b.lon);
      if (b.tz != null) q.set('tz', b.tz);
      if (b.dst) q.set('dst', '1');
    } else return '';
    if (b.name) q.set('n', b.name);
    return '?' + q.toString();
  }
  function famHref(famKey, id) {
    const F = FAMILIES[famKey], t = F.items.find(x => x.id === id) || F.items[0];
    return t.href + (famKey === 'mingbu' ? birthQuery(t.id, pageBirth()) : '');
  }
  function mingbuHref(id) { return famHref('mingbu', id); }
  const famLast = k => famHref(k, lsGet(FAMILIES[k].lsLast) || FAMILIES[k].items[0].id);
  function refreshMingbuLinks() {
    document.querySelectorAll('[data-fam-item]').forEach(a => { a.href = famHref(a.dataset.fam, a.dataset.famItem); });
    Object.keys(FAMILIES).forEach(k => document.querySelectorAll('.fb-tab[data-tab="' + k + '"]').forEach(tab => { tab.href = famLast(k); }));
  }

  // —— 多人命盘：本机存几个人，命部条上一点就换人 ——
  // [{ id, name, when, male, tz, lon, lat, sun, dst, city }]
  function loadPeople() { try { return JSON.parse(lsGet(LS_PEOPLE)) || []; } catch (e) { return []; } }
  function savePeople(list) { lsSet(LS_PEOPLE, JSON.stringify(list)); }
  function personKey(b) { return b && b.when ? b.when + '|' + (b.male === false ? 0 : 1) : ''; }
  // 命簿里的人（解过禁制的设备，开簿后由 /tongcan/pan.js 送来）：只并进名单显示，不写进本机存档
  let bookPeople = [];
  function allPeople() {
    const list = loadPeople(), seen = {};
    list.forEach(p => { seen[personKey(p)] = 1; });
    return list.concat(bookPeople.filter(p => !seen[personKey(p)]));
  }
  function setBookPeople(L) {
    bookPeople = L.filter(p => p.birth && /T\d/.test(p.birth.when || '') && p.birth.when.length > 10).map(p => Object.assign({}, p.birth, { id: 'b:' + p.id, name: p.name, book: true }));
    renderPeople();
    document.dispatchEvent(new CustomEvent('fabao:people'));
  }
  function currentPerson() { const k = personKey(pageBirth()); return k ? allPeople().find(p => personKey(p) === k) || null : null; }
  function addPerson(name, b) {
    b = b || pageBirth();
    if (!b || !b.when) return null;
    const list = loadPeople(), k = personKey(b), i = list.findIndex(p => personKey(p) === k);
    const rec = Object.assign({}, b, { id: i >= 0 ? list[i].id : Date.now().toString(36), name: name || b.name || '未名' });
    delete rec.now;
    if (i >= 0) list[i] = rec; else list.push(rec);
    savePeople(list);
    return rec;
  }
  function removePerson(id) { savePeople(loadPeople().filter(p => p.id !== id)); }
  // 换成某人：整份替换共享生辰（不与上一个人的经纬度混在一起）
  function usePerson(id) {
    const p = allPeople().find(x => x.id === id);
    if (!p) return null;
    const b = Object.assign({}, p); delete b.id; delete b.book;
    putBirth(b);
    return b;
  }
  // 生辰里的年份、属相（立春前出生算上一年，按 2 月 4 日粗分；要准的另调八字）
  function birthYearOf(b) {
    const m = /^(\d{4})-(\d{2})-(\d{2})/.exec((b && b.when) || '');
    if (!m) return null;
    const y = +m[1], early = +m[2] < 2 || (+m[2] === 2 && +m[3] < 4);
    return { y: y, gzYear: early ? y - 1 : y, sx: ((early ? y - 1 : y) - 4) % 12 };
  }

  let famBar = null, curTool = null;
  function renderPeople() {
    if (!famBar) return;
    const box = famBar.querySelector('.ppl');
    if (!box) return;
    const list = allPeople(), cur = currentPerson(), b = pageBirth(), inBook = {};
    bookPeople.forEach(p => { inBook[personKey(p)] = 1; });
    box.innerHTML = list.map(p => `<span class="pc${cur && cur.id === p.id ? ' on' : ''}"><button type="button" data-pid="${p.id}" title="换成${escH(p.name)}的命盘">${escH(p.name)}</button>${cur && cur.id === p.id && !inBook[personKey(p)] ? `<button type="button" class="x" data-del="${p.id}" title="删掉这个人" aria-label="删掉${escH(p.name)}">×</button>` : ''}</span>`).join('') +
      (b && b.when && !cur ? `<button type="button" class="add" title="把当前这一盘存成一个人，下次一点就换">＋ 存为…</button>` : '');
    const row = box.parentElement;
    row.hidden = !box.innerHTML && !row.querySelector('.jot');
    row.classList.toggle('bare', !list.length && !row.querySelector('.jot'));
    const onc = box.querySelector('.pc.on');
    if (onc && box.scrollWidth > box.clientWidth) box.scrollLeft = onc.offsetLeft - box.offsetLeft - 40;
    box.onwheel = e => { if (box.scrollWidth > box.clientWidth && !e.deltaX) { box.scrollLeft += e.deltaY; e.preventDefault(); } };
    box.querySelectorAll('[data-pid]').forEach(btn => btn.onclick = () => {
      const nb = usePerson(btn.dataset.pid);
      const t = famOf(curTool);
      if (nb && t && t.key === 'mingbu' && !t.item.lock && birthQuery(t.item.id, nb)) location.href = t.item.href + birthQuery(t.item.id, nb);
      else { refreshMingbuLinks(); renderPeople(); document.dispatchEvent(new CustomEvent('fabao:person')); }
    });
    box.querySelectorAll('[data-del]').forEach(btn => btn.onclick = () => {
      const p = loadPeople().find(x => x.id === btn.dataset.del);
      if (p && confirm(`把「${p.name}」从本机删掉？（只删存档，不影响当前这一盘）`)) { removePerson(p.id); renderPeople(); }
    });
    const add = box.querySelector('.add');
    if (add) add.onclick = () => {
      add.outerHTML = `<span class="ask"><input type="text" maxlength="12" placeholder="叫什么" value="${escH((b && b.name) || (list.length ? '' : '本人'))}" aria-label="名字"><button type="button">存</button></span>`;
      const inp = box.querySelector('.ask input'), go = () => { if (addPerson(inp.value.trim() || '未名')) { toast('已存，下次在这里一点就换'); renderPeople(); } };
      inp.focus(); inp.select();
      inp.onkeydown = e => { if (e.key === 'Enter') go(); if (e.key === 'Escape') renderPeople(); };
      box.querySelector('.ask button').onclick = go;
    };
  }

  // —— 记一笔：八字、紫微、七政、占星四件，就在盘上开表单；簿没开成时才带着这一盘去命簿页 ——
  // 只在解过禁制或阁主模式的设备上出现；各页可设 window.TONGCAN_SUM = () => '盘的一句'
  const JOT = { bazi: 1, ziwei: 1, qizheng: 1, xingpan: 1, hecan: 1 };
  function mountJot(row, cur) {
    if (!JOT[cur] || !unlocked('mingbu')) return;
    const a = document.createElement('a');
    a.className = 'jot'; a.href = '/tongcan/'; a.textContent = '记一笔';
    a.title = '把这一盘记进命簿';
    a.onclick = e => {
      e.preventDefault();
      if (window.MB && window.MB.store.key) { window.MB.jot(bookOpt()); return; }
      let sum = '';
      try { sum = typeof window.TONGCAN_SUM === 'function' ? String(window.TONGCAN_SUM() || '') : ''; } catch (err) { /* 盘还没起 */ }
      const q = new URLSearchParams({ add: cur, from: location.pathname + location.search });
      if (sum) q.set('sum', sum.slice(0, 120));
      location.href = '/tongcan/?' + q.toString();
    };
    row.appendChild(a);
  }

  // —— 命簿 ——
  // Fabao.book()：取齐脚本、开簿，得 window.MB（/tongcan/pan.js）；这台设备没解过禁制就得 null，页面上什么都不多出来。
  // 命部各页放 <div data-book="down">（盘下）与 <div data-book="up">（盘上），簿记自动挂上；
  // body 的 data-book-tags 是落笔时打的各家标签，不写就按这一件自己的。
  let bookP = null;
  function book() {
    if (bookP) return bookP;
    if (!lsGet('lock_key_mingbu')) return Promise.resolve(null);
    const css = document.createElement('link');
    css.rel = 'stylesheet'; css.href = '/tongcan/pan.css?v=7';
    document.head.appendChild(css);
    const need = (has, src) => has ? Promise.resolve() : loadScript(src);
    bookP = Promise.all([need(window.QM_JIEQI, '/qimen/jieqi.js?v=1'), need(window.QJ_LUNAR, '/fabao/lunar.js?v=1')])
      .then(() => Promise.all([need(window.BZ, '/bazi/bazi.js?v=4'), need(window.TC, '/tongcan/tongcan.js?v=9')]))
      .then(() => need(window.MB, '/tongcan/pan.js?v=7'))
      .then(() => window.MB.store.useSaved())
      .then(ok => {
        if (ok) return window.MB.store.load().then(() => window.MB);
        if (window.MB.store.stale) toast('口诀换过了，去命簿输一次新的');
        return null;
      })
      .catch(() => { bookP = null; return null; });
    return bookP;
  }
  function bookOpt() {
    const t = document.body.dataset.bookTags;
    return { tool: curTool, tags: t != null ? t.split(',').filter(Boolean) : JOT[curTool] ? [curTool] : [] };
  }
  function mountBook() {
    const down = document.querySelector('[data-book="down"]'), up = document.querySelector('[data-book="up"]');
    if (down || up) book().then(MB => { if (MB) MB.mount(down || up, Object.assign(bookOpt(), { up: down && up })); });
  }
  // 盘上选着哪步运、哪年、哪月、哪日：各页换选时来说一声，簿记据此点亮、预填。不带参数就是问现在选着什么
  let focusV = {};
  function focus(o) {
    if (o) { focusV = o; document.dispatchEvent(new CustomEvent('fabao:focus')); }
    return focusV;
  }

  // —— 当前命盘跟着人走 ——
  const canCarry = () => { const t = famOf(curTool); return !!t && t.key === 'mingbu' && !!birthQuery(curTool, { when: '2000-01-01T00:00' }); };
  // 命部的盘页若空着手打开（书签、底栏、站内链接），先把当前这位的生辰补进网址，页面脚本照网址起盘。
  // 「当前这位」= 有名字的、存过的，或哪怕没写名字、但在八字等页亲手填过生辰的（存时 now: false）；按「此刻」起的不带
  const isSomeone = b => !!b && !!b.when && (b.now === false || (!b.now && !!(b.name || allPeople().some(p => personKey(p) === personKey(b)))));
  function carryBirth() {
    const q = new URLSearchParams(location.search), b = loadBirth();
    if (!canCarry() || q.get('d') || q.get('l') || !isSomeone(b)) return;
    new URLSearchParams(birthQuery(curTool, b)).forEach((v, k) => q.set(k, v));
    try { history.replaceState(null, '', location.pathname + '?' + q.toString() + location.hash); } catch (e) { /* 本地直接开文件 */ }
  }
  // 别的标签页在另一件里换了人，这一页也换过去；同一件开两页是在比两个人，不动。正写着字时不换，只说一声
  window.addEventListener('storage', e => {
    if (e.key !== LS_BIRTH) return;
    const b = loadBirth(), t = famOf(curTool);
    if (!t || t.key !== 'mingbu' || !b || !b.when) return;
    if (!canCarry()) { here = null; refreshMingbuLinks(); renderPeople(); document.dispatchEvent(new CustomEvent('fabao:birth')); document.dispatchEvent(new CustomEvent('fabao:person')); return; }
    if (!isSomeone(b) || lsGet(LS_FROM) === curTool || personKey(b) === personKey(pageBirth())) return;
    const a = document.activeElement;
    if (document.querySelector('.fb-modal.on') || (a && /^(TEXTAREA|INPUT)$/.test(a.tagName) && a.value && a.type !== 'checkbox')) { toast('别的页已换成' + (b.name || '另一个生辰') + '，这里写着字，先不换', 3200); return; }
    location.href = location.pathname + birthQuery(curTool, b);
  });

  // —— 手机底栏：四格固定，位置永远不变；不在这四格里的都亮「全部」 ——
  const DOCK = [['meihua', '梅花', '/meihua/'], ['mingbu', '命部'], ['sanshi', '三式'], ['tongshu', '通书']];
  function mountDock(cur, curTab) {
    const nav = document.createElement('nav');
    nav.className = 'fb-dock';
    nav.setAttribute('aria-label', '常用法宝');
    const cell = (id, name, href, on) => `<a class="fb-tab${on ? ' on' : ''}" href="${href}" data-tab="${id}"${on ? ' aria-current="page"' : ''}>${ICONS[id]}<span>${name}</span></a>`;
    const at = DOCK.find(d => d[0] === cur || d[0] === curTab);
    nav.innerHTML = DOCK.map(d => cell(d[0], d[1], d[2] || famLast(d[0]), d === at)).join('') + cell('all', '全部', '/tools/', !at);
    document.body.appendChild(nav);
  }

  // —— 顶栏与家族条 ——
  // 题头（.fb-head）不再占地方：印缩进家族条，标题留给读屏与搜索引擎。
  // 手机上顶栏收起，家族条吸顶，条首的「潜蛟阁」回大堂。
  function mountShell() {
    const cur = curTool = document.body.dataset.tool;
    carryBirth();
    const F = famOf(cur), curTab = F ? F.key : cur;
    const isKu = cur === 'ku';   // 法宝库大堂 /tools/：正文由 mountKu 现排
    const locked = !!document.querySelector('.lock-wrap');
    // 记下这一家、这一库上回用的是哪件；锁屏页不算，免得每次点进来都落到锁屏
    if (F && !F.item.lock && !locked) { lsSet(F.fam.lsLast, cur); lsSet(LS_KU_LAST, cur); }
    const top = document.createElement('header');
    top.className = 'fb-top';
    top.innerHTML = `
      <a class="fb-back" href="${isKu ? '/' : '/tools/'}" title="${isKu ? '回潜蛟阁' : '回法宝库'}">
        <span class="mark">ohwowbill</span><span class="ge">潜蛟阁</span><span class="ku">法宝库</span>
      </a>
      <nav class="fb-tabs" aria-label="法宝">
        ${TOOLS.filter(t => !t.lock || unlocked(t.id) || (t.id === curTab && !locked)).map(t => `<a class="fb-tab${t.id === curTab ? ' on' : ''}" href="${t.href || FAMILIES[t.id].items[0].href}" data-tab="${t.id}"${t.id === curTab ? ' aria-current="page"' : ''}>${t.name}</a>`).join('')}
      </nav>`;
    document.body.insertBefore(top, document.body.firstChild);
    if (F) {
      const bar = famBar = document.createElement('div');
      bar.className = 'fb-bar';
      const seal = document.querySelector('.fb-head .fb-seal');
      bar.innerHTML = `
        <nav class="fb-fam" aria-label="${F.fam.name}">
          <a class="home" href="/tools/" title="回法宝库">潜蛟阁</a>
          ${seal ? `<span class="fb-seal" aria-hidden="true">${escH(seal.textContent.trim())}</span>` : ''}
          <span class="seg">${F.fam.items.filter(t => !t.lock || t.id === cur || unlocked('mingbu')).map(t => `<a data-fam="${F.key}" data-fam-item="${t.id}" href="${t.href}"${t.short ? ` title="${t.name}"` : ''}${t.id === cur ? ` class="on${t.lock && !unlocked('mingbu') ? ' owner-only' : ''}" aria-current="page"` : ''}>${t.short || t.name}</a>`).join('')}</span>
        </nav>
        ${F.fam.people && !F.item.solo ? '<div class="fb-ppl"><span class="ppl" aria-label="存过的人"></span></div>' : ''}`;
      top.after(bar);
      document.body.classList.add('has-fam');
      if (bar.querySelector('.fb-ppl')) { mountJot(bar.querySelector('.fb-ppl'), cur); renderPeople(); }
      if (F.key === 'mingbu' && !F.item.lock) mountBook();
      // 手机上件数多，当前这件滚进视野
      const on = bar.querySelector('.seg a.on');
      if (on) requestAnimationFrame(() => { const g = on.parentElement; g.scrollLeft = on.offsetLeft - g.offsetLeft - (g.clientWidth - on.offsetWidth) / 2; });
    }
    mountDock(cur, curTab);
    refreshMingbuLinks();
    mountFold();
    mountKeep();
    if (!isKu && !locked) mountWen();
    // 访问统计（不设 cookie），说明见 static/tj.js；法宝各页都经这里代引，不必逐页加标签
    const tj = document.createElement('script');
    tj.defer = true; tj.src = '/tj.js?v=1';
    document.head.appendChild(tj);
  }

  // —— 手机上把输入区收成一行 ——
  // 输入区的容器标 data-fold。盘起好后各页调 Fabao.sum('乾造 1991-05-07 08:50 东京')，手机上就只剩这一行，点了再展开；
  // 电脑上照常摊开。要先填东西才有盘的页面，开页时调 Fabao.openFold(true)。
  let foldEl = null, foldBtn = null;
  function mountFold() {
    foldEl = document.querySelector('[data-fold]');
    if (!foldEl) return;
    foldBtn = document.createElement('button');
    foldBtn.type = 'button'; foldBtn.className = 'fb-sum';
    foldBtn.innerHTML = '<span></span>';
    foldEl.before(foldBtn);
    document.body.classList.add('has-fold');
    foldBtn.onclick = () => openFold(!foldEl.classList.contains('open'));
    openFold(false);
  }
  function openFold(on) {
    if (!foldEl) return;
    foldEl.classList.toggle('open', !!on);
    foldBtn.setAttribute('aria-expanded', on ? 'true' : 'false');
    document.body.classList.toggle('fold-open', !!on);
    window.dispatchEvent(new Event('resize'));      // 按元素位置画线的页面（紫微、奇门）跟着重画
  }
  function sum(t) { if (foldBtn) foldBtn.firstChild.textContent = t; }

  // —— 次要内容默认收起：<details class="fb-more" data-keep="名"><summary>标题</summary>…</details> ——
  // 开合记在本机，同名的（如各页的白话）一处打开，处处打开
  function mountKeep() {
    let K = {};
    try { K = JSON.parse(lsGet(LS_KEEP)) || {}; } catch (e) { /* 记坏了就当没记 */ }
    document.querySelectorAll('details[data-keep]').forEach(d => {
      const k = d.dataset.keep;
      if (k in K) d.open = !!K[k];
      d.addEventListener('toggle', () => { K[k] = d.open ? 1 : 0; lsSet(LS_KEEP, JSON.stringify(K)); });
    });
  }

  // —— 翻动按钮「‹ 时辰 ›」：盘面标题行放一个空的 <span class="fb-step" data-unit="时辰"></span> ——
  // 点一下回调 onStep(-1 或 1)；返回的函数用来改中间那几个字（当前的时辰、日子、年份）
  function stepper(el, onStep) {
    const u = el.dataset.unit || '时辰';
    el.innerHTML = `<button type="button" data-d="-1" title="前一${u}" aria-label="前一${u}">‹</button><b></b><button type="button" data-d="1" title="后一${u}" aria-label="后一${u}">›</button>`;
    el.addEventListener('click', e => { const b = e.target.closest('button'); if (b) onStep(+b.dataset.d); });
    const lab = el.querySelector('b');
    return t => { lab.textContent = t; };
  }

  // —— 延伸阅读：站里讲到这件法宝的文章 ——
  // 名单在 /fabao/wen.json（Hugo 构建时按各篇文章 front matter 的 fabao 生成，见 layouts/index.html）。
  // 取不到（离线、本地直接开文件）就不显示。
  function mountWen() {
    const main = document.querySelector('.fb-main');
    if (!main || !window.fetch) return;
    fetch('/fabao/wen.json').then(r => r.ok ? r.json() : null).then(all => {
      const list = all && all[location.pathname];
      if (!list || !list.length) return;
      const p = document.createElement('p');
      p.className = 'fb-wen';
      p.innerHTML = '<span>延伸阅读</span>' + list.map(w => `<a href="${escH(w.href)}">${escH(w.t)}</a>`).join('');
      const foot = main.querySelector('.fb-foot');
      foot ? main.insertBefore(p, foot) : main.appendChild(p);
    }).catch(() => {});
  }

  let toastEl = null, toastTimer = 0;
  function toast(msg, ms) {
    if (!toastEl) {
      toastEl = document.createElement('div');
      toastEl.className = 'fb-toast';
      toastEl.setAttribute('role', 'status');
      document.body.appendChild(toastEl);
    }
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('show'), ms || 1800);
  }

  // —— 干支 ——
  const GAN = '甲乙丙丁戊己庚辛壬癸';
  const ZHI = '子丑寅卯辰巳午未申酉戌亥';
  function jdn(y, m, d) {
    const a = Math.floor((14 - m) / 12), yy = y + 4800 - a, mm = m + 12 * a - 3;
    return d + Math.floor((153 * mm + 2) / 5) + 365 * yy + Math.floor(yy / 4) - Math.floor(yy / 100) + Math.floor(yy / 400) - 32045;
  }
  // 日柱、时柱（23 点起算次日子时）。1900-01-01 为甲戌日。
  function dayHour(date) {
    const h = date.getHours();
    let J = jdn(date.getFullYear(), date.getMonth() + 1, date.getDate());
    if (h >= 23) J += 1;
    const dayIdx = ((J - 2415021 + 10) % 60 + 60) % 60;
    const hz = Math.floor(((h + 1) % 24) / 2);
    const hg = ((dayIdx % 10) % 5 * 2 + hz) % 10;
    return {
      day: { gan: dayIdx % 10, zhi: dayIdx % 12, name: GAN[dayIdx % 10] + ZHI[dayIdx % 12] },
      hour: { gan: hg, zhi: hz, name: GAN[hg] + ZHI[hz] }
    };
  }

  const pad = n => String(n).padStart(2, '0');
  const toLocalInput = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
  const fmt = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;

  // —— 复制出去的头一行：「术名 · 时刻」，命部是「术名 · 名 · 乾造 · 生时」；没有的一段不写 ——
  const headline = (...parts) => parts.filter(Boolean).join(' · ');
  // 2026-12-25 12:52 周五 农历冬月十七（页面引了农历月表 /fabao/lunar.js 才带农历）
  function stamp(d) {
    const N = window.QJ_LUNAR, L = N && N.toLunar(d.getFullYear(), d.getMonth() + 1, d.getDate());
    return `${fmt(d)} 周${'日一二三四五六'[d.getDay()]}${L ? ' 农历' + N.text(L) : ''}`;
  }
  const geo = (lat, lon) => `${lat < 0 ? '南' : '北'}纬${Math.abs(lat)} ${lon < 0 ? '西' : '东'}经${Math.abs(lon)}`;

  // 网址带 ?t=2024-09-11T12:00 时，开页就排那一刻（文章的发文日卦印从这里链进来）
  function linkedTime() {
    try {
      const t = new URLSearchParams(location.search).get('t');
      const d = t ? new Date(t) : null;
      return d && !isNaN(d) ? d : null;
    } catch (e) { return null; }
  }

  // 改过的时刻写进网址 ?t=，刷新、分享都回到这一刻；按「此刻」就去掉
  function keepWhen(d) {
    try {
      const q = new URLSearchParams(location.search);
      if (d) q.set('t', toLocalInput(d)); else q.delete('t');
      const s = q.toString().replace(/%3A/g, ':');
      history.replaceState(null, '', location.pathname + (s ? '?' + s : '') + location.hash);
    } catch (e) { /* 本地直接开文件 */ }
  }
  // 「此刻」时间控件：datetime 输入 + 「此刻」按钮，改动时回调 onChange(date, isNow)。
  // 页面自己翻时辰（不经输入框）的，翻完也要调一次 keepWhen(date)
  function bindWhen(input, nowBtn, onChange) {
    const now = () => { const d = new Date(); d.setSeconds(0, 0); return d; };
    const first = linkedTime() || now();
    input.value = toLocalInput(first);
    input.addEventListener('change', () => {
      const d = new Date(input.value);
      if (!isNaN(d)) { keepWhen(d); onChange(d, false); }
    });
    nowBtn.addEventListener('click', () => {
      const d = now();
      input.value = toLocalInput(d);
      keepWhen(null);
      onChange(d, true);
    });
    return first;
  }

  function copy(text, okMsg) {
    const done = () => toast(okMsg || '已复制');
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(text).then(done, () => fallback());
    } else fallback();
    function fallback() {
      const ta = document.createElement('textarea');
      ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0';
      document.body.appendChild(ta); ta.select();
      try { document.execCommand('copy'); done(); } catch (e) { toast('复制失败，请手动选取'); }
      ta.remove();
    }
  }

  // —— 问 AI：把盘面连同本站口径包成一段提示词，复制后贴给任意 AI ——
  function askAI(kind, body, rules) {
    const text = `你是熟悉${kind}的老师。下面是我用「潜蛟阁 · 法宝库」（ohwowbill.com）排出的盘${rules ? '，后面附了排盘口径' : ''}。
请这样回答：
1. 先用两三句话说整体；
2. 再分条讲要点，每条说清依据（盘上的哪一项）；
3. 最后说可以怎么做。
盘里没有的信息别编；拿不准就直说。

${body}${rules ? '\n\n【口径】\n' + rules : ''}`;
    (window.Fabao && window.Fabao.copy || copy)(text, '已复制，贴给任意 AI 即可');   // 走 Fabao.copy，测试时可替换
  }

  // —— 分享图：把这一盘画成 3:4 竖图，可存可分享，图上二维码扫了回到这一盘 ——
  // Fabao.share({ title, key, lines: ['…' | ['标签', '…']], meta, url }) ；不给的从页面上取（印、标题、白话卡）
  function share(opt) {
    return loadScript('/fabao/share.js?v=3').then(() => window.FabaoShare.open(opt || {}), () => toast('分享图没载入，联网后再试'));
  }
  // 二维码（Kazuhiko Arase 的 qrcode-generator，MIT，/fabao/vendor/）：{ n, dark(r, c) }
  function qr(text, ecc) {
    return loadScript('/fabao/vendor/qrcode.js?v=1.4.4').then(() => {
      const Q = window.qrcode;
      if (Q.stringToBytesFuncs && Q.stringToBytesFuncs['UTF-8']) Q.stringToBytes = Q.stringToBytesFuncs['UTF-8'];
      const q = Q(0, ecc || 'M');
      q.addData(text, 'Byte');
      q.make();
      return { n: q.getModuleCount(), dark: (r, c) => q.isDark(r, c) };
    });
  }

  // —— 摇一摇：手机晃一下回调一次。iOS 13+ 要在点按里先讨权限，所以只在按钮的点击里调用 ——
  // 返回 Promise<{ ok, stop(), heard() }>；ok 为 false 时带 why（一句话说为什么）
  function shake(onShake, opt) {
    opt = opt || {};
    const DM = window.DeviceMotionEvent;
    if (!DM) return Promise.resolve({ ok: false, why: '这台设备没有动作感应' });
    const ask = typeof DM.requestPermission === 'function' ? DM.requestPermission().catch(() => 'denied') : Promise.resolve('granted');
    return ask.then(st => {
      if (st !== 'granted') return { ok: false, why: '没拿到动作感应的权限，可在浏览器设置里打开' };
      let last = 0, prev = null, prevT = 0, heard = false;
      const th = opt.threshold || 18, gap = opt.gap || 800;
      const on = e => {
        const a = e.accelerationIncludingGravity || e.acceleration;
        if (!a || a.x == null) return;
        heard = true;
        const now = Date.now();
        if (now - prevT < 80) return;      // 每 80 毫秒比一次，晃得猛才算
        if (prev) {
          const d = Math.abs(a.x - prev.x) + Math.abs(a.y - prev.y) + Math.abs(a.z - prev.z);
          if (d > th && now - last > gap) {
            last = now;
            try { if (navigator.vibrate) navigator.vibrate(30); } catch (err) { /* iOS 不震 */ }
            onShake();
          }
        }
        prev = { x: a.x, y: a.y, z: a.z }; prevT = now;
      };
      window.addEventListener('devicemotion', on);
      return { ok: true, stop: () => window.removeEventListener('devicemotion', on), heard: () => heard };
    });
  }

  // —— 术语小词典 ——
  // 白话卡（.bh）与标了 data-gloss 的地方：每处头一回出现的术语描一道虚线，点一下看一句解释。
  // 词条在 /fabao/cidian.js（window.QJ_CIDIAN = [[词, 解释, '别名|别名'], …]），页面上有这类地方才去取。
  // 不想标的地方写 data-gloss="off"。
  const GLOSS = '.bh, [data-gloss]';
  const NO_GLOSS = 'fb-t, a, button, input, textarea, select, option, label, script, style, svg, code, [contenteditable], [data-gloss="off"], .fb-key';
  let gloss = null, glossP = null, gloMO = null, gloTimer = 0, gloPop = null, gloCur = null;
  const gloDirty = new Set();
  function glossLoad() {
    return glossP || (glossP = loadScript('/fabao/cidian.js?v=1').then(() => {
      const map = new Map();
      (window.QJ_CIDIAN || []).forEach(e => {
        if (!e || !e[0] || !e[1]) return;
        map.set(e[0], e);
        String(e[2] || '').split('|').forEach(a => { if (a && !map.has(a)) map.set(a, e); });
      });
      const keys = [...map.keys()].sort((a, b) => b.length - a.length).map(k => k.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
      gloss = keys.length ? { map, re: new RegExp(keys.join('|'), 'g') } : null;
    }, () => { gloss = null; }));
  }
  function glossOne(root) {
    const MAX = 12, seen = new Set();
    root.querySelectorAll('fb-t').forEach(t => { const e = gloss.map.get(t.dataset.t); if (e) seen.add(e[0]); });
    if (seen.size >= MAX) return;
    const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
      acceptNode: x => { const p = x.parentElement; return !p || p.closest(NO_GLOSS) || !x.nodeValue.trim() ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT; }
    });
    const nodes = [];
    while (w.nextNode()) nodes.push(w.currentNode);
    for (const node of nodes) {
      if (seen.size >= MAX) break;
      const s = node.nodeValue;
      let m, last = 0, frag = null;
      gloss.re.lastIndex = 0;
      while ((m = gloss.re.exec(s)) && seen.size < MAX) {
        const e = gloss.map.get(m[0]);
        if (!e || seen.has(e[0])) continue;
        seen.add(e[0]);
        frag = frag || document.createDocumentFragment();
        frag.append(s.slice(last, m.index));
        const t = document.createElement('fb-t');
        t.dataset.t = m[0]; t.tabIndex = 0; t.setAttribute('role', 'button');
        t.textContent = m[0];
        frag.append(t);
        last = m.index + m[0].length;
      }
      if (frag) { frag.append(s.slice(last)); node.replaceWith(frag); }
    }
  }
  function glossFlush() {
    const roots = new Set();
    gloDirty.forEach(x => {
      const el = x.nodeType === 1 ? x : x.parentElement;
      if (!el || !el.isConnected) return;
      const up = el.closest(GLOSS);
      if (up) roots.add(up);
      el.querySelectorAll(GLOSS).forEach(r => roots.add(r));
    });
    gloDirty.clear();
    const list = [...roots].filter(r => r.getAttribute('data-gloss') !== 'off' && !(r.parentElement && r.parentElement.closest(GLOSS)));
    if (!list.length) return;
    glossLoad().then(() => {
      if (!gloss) return;
      gloMO.disconnect();
      list.forEach(r => { if (r.isConnected && !r.closest('[data-gloss="off"]')) glossOne(r); });
      gloMO.observe(document.body, { childList: true, subtree: true, characterData: true });
    });
  }
  function glossShow(t) {
    const e = gloss && gloss.map.get(t.dataset.t);
    if (!e) return;
    if (!gloPop) {
      gloPop = document.createElement('div');
      gloPop.className = 'fb-gloss'; gloPop.id = 'fbGloss'; gloPop.setAttribute('role', 'tooltip');
      document.body.appendChild(gloPop);
    }
    gloPop.innerHTML = `<b>${escH(e[0])}</b>${escH(e[1])}`;
    gloPop.classList.add('on');
    const r = t.getBoundingClientRect(), W = document.documentElement.clientWidth, H = window.innerHeight;
    const w = Math.min(300, W - 24);
    gloPop.style.width = w + 'px';
    gloPop.style.left = Math.round(Math.min(Math.max(12, r.left + r.width / 2 - w / 2), W - w - 12)) + 'px';
    const h = gloPop.offsetHeight, room = H - (W <= 860 ? 84 : 16);
    gloPop.style.top = Math.round(r.bottom + 8 + h > room ? Math.max(8, r.top - h - 8) : r.bottom + 8) + 'px';
    if (gloCur && gloCur !== t) gloCur.removeAttribute('aria-describedby');
    gloCur = t;
    t.setAttribute('aria-describedby', 'fbGloss');
  }
  function glossHide() {
    if (gloPop) gloPop.classList.remove('on');
    if (gloCur) { gloCur.removeAttribute('aria-describedby'); gloCur = null; }
  }
  function glossStart() {
    // 点术语只开词条，不再往下传（免得点到整行的跳转）
    document.addEventListener('click', e => {
      const t = e.target.closest && e.target.closest('fb-t');
      if (t) { e.stopPropagation(); e.preventDefault(); if (gloCur === t) glossHide(); else glossShow(t); return; }
      if (gloCur && !(e.target.closest && e.target.closest('.fb-gloss'))) glossHide();
    }, true);
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape') { if (gloCur) { const t = gloCur; glossHide(); t.focus(); } return; }
      const t = e.target && e.target.closest && e.target.closest('fb-t');
      if (t && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); e.stopPropagation(); if (gloCur === t) glossHide(); else glossShow(t); }
    }, true);
    window.addEventListener('scroll', () => { if (gloCur) glossHide(); }, { passive: true });
    window.addEventListener('resize', () => { if (gloCur) glossHide(); });
    gloMO = new MutationObserver(ms => {
      ms.forEach(m => gloDirty.add(m.target));
      clearTimeout(gloTimer);
      gloTimer = setTimeout(glossFlush, 150);
    });
    gloMO.observe(document.body, { childList: true, subtree: true, characterData: true });
    gloDirty.add(document.body);
    gloTimer = setTimeout(glossFlush, 60);
  }

  // —— 印章落笔：每件法宝的印，本标签页头一回打开时一笔一笔写出来 ——
  // 笔画取自 Make Me a Hanzi（经 hanzi-writer-data，Arphic Public License，见 /fabao/strokes/）
  function writeSeal() {
    const seal = document.querySelector('.fb-bar .fb-seal');
    if (!seal || !seal.offsetWidth || reduced() || !window.fetch) return;
    const ch = (seal.textContent || '').trim();
    if ([...ch].length !== 1) return;
    try { const k = 'fb.seal.' + ch; if (sessionStorage.getItem(k)) return; sessionStorage.setItem(k, '1'); } catch (e) { return; }
    fetch('/fabao/strokes/' + ch.codePointAt(0).toString(16) + '.json').then(r => r.ok ? r.json() : null).then(d => {
      if (!d || !Array.isArray(d.s) || !Array.isArray(d.m) || d.s.length !== d.m.length || !d.s.length) return;
      const id = 'fbs' + Math.random().toString(36).slice(2, 8);
      const segs = d.m.map(pts => {
        // 起笔往回多拉一截，免得笔头留白
        const a = pts[0], b = pts[1] || pts[0], dx = a[0] - b[0], dy = a[1] - b[1], L = Math.hypot(dx, dy) || 1;
        const p = [[a[0] + dx / L * 60, a[1] + dy / L * 60]].concat(pts);
        let len = 0;
        for (let i = 1; i < p.length; i++) len += Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]);
        return { d: 'M' + p.map(q => Math.round(q[0]) + ' ' + Math.round(q[1])).join('L'), len };
      });
      const total = segs.reduce((s, x) => s + x.len, 0) || 1, gap = 45, T = Math.min(1500, 420 + segs.length * 85);
      let t = 150, body = '';
      segs.forEach((s, i) => {
        const dur = Math.max(110, (T - gap * segs.length) * s.len / total);
        body += `<path class="st" clip-path="url(#${id}-${i})" d="${s.d}" style="--l:${Math.ceil(s.len) + 8};animation-duration:${Math.round(dur)}ms;animation-delay:${Math.round(t)}ms"/>`;
        t += dur + gap;
      });
      seal.insertAdjacentHTML('beforeend', `<svg class="fb-seal-w" viewBox="0 0 1024 1024" aria-hidden="true"><defs>${d.s.map((p, i) => `<clipPath id="${id}-${i}"><path d="${p}"/></clipPath>`).join('')}</defs><g transform="translate(0 900) scale(1 -1)">${body}</g></svg>`);
      seal.classList.add('writing');
      // 写完墨色收进印里：笔画淡去，原字浮回
      setTimeout(() => seal.classList.add('written'), t + 120);
      setTimeout(() => { seal.classList.remove('writing', 'written'); const w = seal.querySelector('.fb-seal-w'); if (w) w.remove(); }, t + 900);
    }).catch(() => {});
  }

  // —— 离线与装到桌面：法宝库各页先存一份（/sw.js），断网也能起盘 ——
  let installEvt = null;
  function pwa() {
    const head = document.head, add = (tag, attrs) => { const el = document.createElement(tag); Object.keys(attrs).forEach(k => el.setAttribute(k, attrs[k])); head.appendChild(el); };
    if (!head.querySelector('link[rel="manifest"]')) add('link', { rel: 'manifest', href: '/fabao/app.webmanifest' });
    if (!head.querySelector('link[rel="apple-touch-icon"]')) add('link', { rel: 'apple-touch-icon', href: '/apple-touch-icon.png' });
    if (!head.querySelector('meta[name="apple-mobile-web-app-title"]')) add('meta', { name: 'apple-mobile-web-app-title', content: '法宝库' });
    window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); installEvt = e; document.dispatchEvent(new CustomEvent('fabao:installable')); });
    if ('serviceWorker' in navigator && window.isSecureContext) {
      const go = () => navigator.serviceWorker.register('/sw.js').catch(() => { /* 不支持或被禁用：照常在线用 */ });
      if (document.readyState === 'complete') go(); else window.addEventListener('load', go);
    }
  }
  const standalone = () => (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) || navigator.standalone === true;
  const isIOS = () => /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);

  // —— 法宝库大堂（/tools/，body data-tool="ku"）——
  // 像辞书的部首目录：一组一行，组名大字，右边各件都能直接点；上回用过的放最前「接着用」；
  // 下面一排「我想问」（名单在 data/wenti.yaml，构建时出成 /fabao/wenti.js 的 window.QJ_WENTI），
  // 末尾「本机存档」：导出、导入、扫码带到另一台设备（/fabao/backup.js，用到才取）。
  const KU_ELSE = '<a href="/tianci/">填词</a><a href="/yanzhi/">谚文</a>';
  function storeSummary() {
    let people = 0, recs = 0;
    try {
      for (let i = 0; i < localStorage.length; i++) {
        const k = localStorage.key(i);
        if (!k || /^lock_key_/.test(k)) continue;
        let v = null;
        try { v = JSON.parse(localStorage.getItem(k)); } catch (e) { continue; }
        if (!Array.isArray(v)) continue;
        if (k === LS_PEOPLE) people = v.length; else recs += v.length;
      }
    } catch (e) { /* 无痕模式 */ }
    return people || recs ? `存着${people ? ` ${people} 个人` : ''}${people && recs ? '、' : ''}${recs ? ` ${recs} 条盘例与记录` : ''}` : '这台设备上还没存过盘';
  }
  function withBackup(fn) {
    return loadScript('/fabao/backup.js?v=2').then(() => fn(window.FabaoBackup), () => toast('存档工具没载入，联网后再试'));
  }
  function mountKu() {
    const box = document.getElementById('fbKu');
    if (!box) return;
    const line = (name, href, men, items) => `<section class="ku-g"><h2>${href ? `<a href="${href}">${name}</a>` : name}${men ? `<i title="${men}门">${men}</i>` : ''}</h2><p>${items}</p></section>`;
    const group = t => {
      const F = FAMILIES[t.id];
      return F ? line(t.name, famLast(t.id), t.men, F.items.filter(i => !i.lock || unlocked('mingbu')).map(i => `<a href="${famHref(t.id, i.id)}" data-fam="${t.id}" data-fam-item="${i.id}">${i.name}</a>`).join(''))
        : line(t.name, t.href, t.men, `<a href="${t.href}">打开</a>`);
    };
    const last = famOf(lsGet(LS_KU_LAST));      // 旧版记的是一家的名字，认不出就不显示
    const dh = dayHour(new Date());
    const ask = Array.isArray(window.QJ_WENTI) ? window.QJ_WENTI : [];
    box.innerHTML = `
      <p class="ku-now"><span>此刻</span><b>${dh.day.name}</b>日<b>${dh.hour.name}</b>时${last ? `
        <a class="ku-again" href="${famHref(last.key, last.item.id)}">接着用<b>${last.item.name}</b></a>` : ''}</p>
      <div class="ku-list">${TOOLS.filter(t => !t.lock || unlocked(t.id)).map(group).join('')}${line('另藏', '', '', KU_ELSE)}</div>
      ${ask.length ? `<nav class="ku-ask" aria-label="我想问"><span class="ku-ask-h">我想问</span>${ask.map(a => `<a href="${a.href}" title="${a.a || ''}"${a.home ? '' : ' class="more" hidden'}>${a.q}</a>`).join('')}${ask.some(a => !a.home) ? '<button type="button" class="ku-ask-more">更多</button>' : ''}</nav>` : ''}
      <section class="ku-bk" aria-label="本机存档">
        <span class="ku-bk-h">本机存档</span><span class="ku-bk-s">${storeSummary()}</span>
        <span class="ku-bk-a">
          <button type="button" class="fb-btn" data-bk="qr" title="在另一台设备上扫这个码，就把这里存的人和盘带过去">扫码带走</button>
          <button type="button" class="fb-btn ghost" data-bk="out" title="存成一个文件，换机、备份都行">导出</button>
          <button type="button" class="fb-btn ghost" data-bk="in" title="把导出的文件并回来">导入</button>
          <button type="button" class="fb-btn ghost ku-inst" hidden>装到桌面</button>
        </span>
        <small class="fb-fine">盘与人只存在这台设备的浏览器里，换设备、清浏览器之前先带走或导出。</small>
      </section>`;
    const more = box.querySelector('.ku-ask-more');
    if (more) more.onclick = () => { box.querySelectorAll('.ku-ask a.more').forEach(a => { a.hidden = false; }); more.remove(); };
    const bk = box.querySelector('.ku-bk');
    bk.addEventListener('click', e => {
      const b = e.target.closest('[data-bk]');
      if (!b) return;
      if (b.dataset.bk === 'in') {
        // 选文件得在点按当下开（Safari 不认隔了一拍的 click）
        const inp = document.createElement('input');
        inp.type = 'file'; inp.accept = 'application/json,.json';
        inp.onchange = () => { if (inp.files && inp.files[0]) withBackup(B => B.importFile(inp.files[0])); };
        inp.click();
        return;
      }
      withBackup(B => B[b.dataset.bk === 'qr' ? 'qr' : 'exportFile']());
    });
    document.addEventListener('fabao:store', () => { const s = bk.querySelector('.ku-bk-s'); if (s) s.textContent = storeSummary(); });
    // 装到桌面：安卓、电脑 Chrome 给原生提示；iPhone 只能自己点「分享 → 添加到主屏幕」
    const inst = bk.querySelector('.ku-inst');
    const showInst = () => { if (!standalone()) inst.hidden = false; };
    if (installEvt) showInst();
    document.addEventListener('fabao:installable', showInst);
    if (isIOS() && !standalone()) showInst();
    inst.onclick = () => {
      if (installEvt) { installEvt.prompt(); installEvt.userChoice.then(c => { if (c && c.outcome === 'accepted') inst.hidden = true; }).catch(() => {}); installEvt = null; }
      else if (isIOS()) toast('点 Safari 下方的「分享」，再点「添加到主屏幕」', 4200);
      else toast('浏览器菜单里选「安装」或「添加到主屏幕」', 3600);
    };
    // 另一台设备扫码打开的：#bk=…，问一声再并进来
    if (/^#bk=/.test(location.hash)) withBackup(B => B.fromHash());
  }

  window.Fabao = {
    GAN, ZHI, dayHour, toLocalInput, fmt, headline, stamp, geo, bindWhen, keepWhen, linkedTime, stepper, sum, openFold, unlocked, toast, copy, askAI, FAMILIES, TOOLS,
    loadScript, share, qr, shake, gloss: () => { gloDirty.add(document.body); glossFlush(); },
    birth: { save: saveBirth, replace: replaceBirth, load: loadBirth, page: pageBirth, query: birthQuery, minusHour, yearOf: birthYearOf },
    book, focus,
    people: { list: allPeople, extra: setBookPeople, add: addPerson, remove: removePerson, use: usePerson, current: currentPerson, key: personKey, refresh: () => { refreshMingbuLinks(); renderPeople(); } }
  };
  mountShell();
  pwa();
  if (document.body.dataset.tool === 'ku') mountKu();
  glossStart();
  writeSeal();
})();
