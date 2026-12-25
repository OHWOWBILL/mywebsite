/* =========================================================
   观象演理台 · 证事（QZ_RETRO_UI）
   ---------------------------------------------------------
   一年里出过一件事，回头看是谁引动的；点一条，盘上画给你看。
   再把同样相位的那几年找出来，自己对一对，免得凑巧当成了道理。
   只看大限、行年、宫主与流年七政四余的守冲，杂煞不计；看不出就直说看不出。
   数都由 natal-engine.js 算好拿来，这里只管画、只管说。
   ========================================================= */
(function (root) {
  'use strict';
  var QZ = root.QZ, NATAL = root.QZ_NATAL, U = root.YL_UI;
  if (!QZ) return;
  var esc = U.esc, ZHI = QZ.ZHI;
  var LS_CALIB = 'yanli.retro.calib.v1', LS_PREREG = 'yanli.retro.prereg.v1';
  var CALIB = { same: '那几年也有事', diff: '那几年没事' };
  function gz(z) { return ZHI[z] + '宫'; }

  function kindOf(t) { return t.role === 'en' ? 'en' : t.role === 'nan' ? 'nan' : 'dong'; }
  var WORD = { en: '扶', nan: '克', dong: '只是动' };
  function strength(w) { return w >= 2.2 ? '重' : w >= 1.4 ? '中' : '轻'; }
  function nameOf(t) { return t.kind === 'daxian' ? '大限' : '流年' + t.star.n; }
  /* 在哪一宫、怎么照过来。没点之前只说到这里 */
  function place(t, ev, chart) {
    var shou = t.aspectCode === 'shou';
    if (t.kind === 'daxian') return shou ? `走到${chart.gongs[t.targetZhi].house}` : `在${ev.base.daxian.house}，对着${chart.gongs[t.targetZhi].house}`;
    if (t.kind === 'transit_lord') return `${gz(t.transitZhi)}，${shou ? '跟' + QZ.STAR[t.lordId].n + '同宫' : '对着' + QZ.STAR[t.lordId].n}`;
    return `${gz(t.transitZhi)}，${shou ? '守着' : '对着'}${t.targetHouse}`;
  }
  function why(t, ev, chart) {
    var shou = t.aspectCode === 'shou', D = ev.base.daxian;
    if (t.kind === 'daxian') {
      var h = chart.gongs[t.targetZhi].house;
      return (shou ? `大限走到${U.pal(h)}` : `大限在${U.pal(D.house)}，对着${U.pal(h)}`) + `，这一步从 ${Math.floor(D.fromAge)} 岁走到 ${Math.floor(D.toAge)} 岁。${h}的事这些年都重，不单在今年。`;
    }
    var L = QZ.STAR[t.lordId], k = kindOf(t), s = `流年${t.star.n}走到${gz(t.transitZhi)}${t.retroAny ? '，其间倒着走过一段' : ''}，`;
    if (t.kind === 'transit_lord') s += (shou ? '跟' : '正对着') + `${U.pal(t.targetHouse)}的宫主${L.n}${shou ? '同宫' : ''}`;
    else s += (shou ? `就守在${U.pal(t.targetHouse)}` : `对着${U.pal(t.targetHouse)}`) + `。${t.targetHouse}归${L.n}管`;
    s += '。';
    if (t.star.yu) s += `${t.star.n}是${t.star.wx}的余气。`;
    return s + U.say(L.wx, t.star.wx) + (k === 'en' ? `，扶的是${L.n}。` : k === 'nan' ? `，克的是${L.n}。` : '，不扶也不克，只把这一宫引动。');
  }
  function look(t, chart) {
    if (t.kind === 'daxian') return `渠改了道，这些年的水都往${chart.gongs[t.targetZhi].house}流。`;
    return U.xiang(QZ.STAR[t.lordId].wx, t.star.wx, t.targetHouse, kindOf(t));
  }
  function source(t) {
    if (t.kind === 'daxian') return U.SRC.dongwei;
    var k = kindOf(t);
    return t.kind === 'transit_lord' ? U.SRC.xianzhu : k === 'dong' ? U.SRC.duizhao : U.atHouse(k, t.targetHouse);
  }
  /* 对照的那一年是哪里一样 */
  function same(c, t, chart) {
    if (t.kind === 'daxian') return '同一步大限';
    var m = /流年(..)(同样|三合)/.exec(c.matchReason), to = t.kind === 'transit_lord' ? QZ.STAR[t.lordId].n : t.targetHouse;
    return `流年${m ? m[1] : t.star.n}${/三合/.test(c.matchReason) ? '拱着' : /守限/.test(c.matchReason) ? (t.kind === 'transit_lord' ? '挨着' : '守着') : '对着'}${to}`;
  }

  function createRetroUI(host) {
    var S = { year: null, dom: 'career', chart: '', mem: {} };
    function st() { var k = S.year + '|' + S.dom; return S.mem[k] || (S.mem[k] = { pick: null, month: null, view: 'who', draft: '' }); }
    function pre(chart) { var i = chart.input; return `${i.y}-${i.mo}-${i.d}|`; }
    function calKey(chart, s) { return `${pre(chart)}${S.year}|${S.dom}|${s.pick || ''}`; }
    function preKey(chart, s) { return `${pre(chart)}${S.year}|${S.dom}|${s.month || 0}`; }
    function records(chart) {
      var p = pre(chart), out = [], C = U.load(LS_CALIB), R = U.load(LS_PREREG);
      function nm(k) { return (NATAL.DOMAINS[k] || NATAL.DOMAINS.career).name; }
      Object.keys(C).forEach(function (k) {
        var q = k.slice(p.length).split('|'), r = C[k]; if (k.indexOf(p) || !(r.note || r.verdict)) return;
        out.push({ y: +q[0], m: 0, jump: [q[0], q[1], 0, q.slice(2).join('|')].join('|'), when: `${q[0]} 年 · ${nm(q[1])}`, text: r.note || CALIB[r.verdict] });
      });
      Object.keys(R).forEach(function (k) { var r = R[k]; if (!k.indexOf(p)) out.push({ y: r.year, m: r.month, jump: [r.year, r.domainKey, r.month, ''].join('|'), when: `${r.year} 年${r.month ? ' ' + r.month + ' 月' : ''} · ${nm(r.domainKey)}`, text: r.text, verdict: r.verdict || 'pending' }); });
      return out.sort(function (a, b) { return a.y - b.y || a.m - b.m; });
    }

    function render() {
      var chart = host.getChart(), scan = host.getScan(), fut = host.getFutureScan(), cur = host.getCurrentYear(); if (!chart) return;
      var ck = `${chart.utc}|${chart.input.lat}|${chart.input.lon}|${chart.luoji}`, min = Math.min(cur - 1, chart.input.y + 1), max = cur + 10;
      if (ck !== S.chart) { S.chart = ck; S.year = null; S.mem = {}; }
      S.year = U.clamp(S.year || 2023, min, max);

      var s = st(), ev = NATAL.evalDomainYear(chart, S.year, S.dom, true), mo = ev.monthly;
      var t = !ev.lowSignal && ev.triggers.filter(function (x) { return x.id === s.pick; })[0] || null, m = !ev.lowSignal && s.month ? mo.months[s.month - 1] : null;
      if (s.view === 'month' && !m) s.view = 'who';

      U.mountYears(host.ctrlEl, 'retro|' + ck + '|' + S.year, { from: scan.range[0], to: fut.range[1], cur: cur, sel: S.year, min: min, max: max, born: chart.input.y, small: function (y) { return (y - chart.input.y) + ' 岁'; } },
        function (y) { S.year = y; render(); });
      paint(chart, ev, s, t, m);
      U.repaint(host.noteEl, note(chart, ev, s, t, m, cur));
      sky(ev, s, t, m);
      bind(chart, s);
    }

    /* ---- 盘 ---- */
    function paint(chart, ev, s, t, m) {
      var L = ev.primaryLord, natal = {}, tr = [], ties = [{ from: '宫' + ev.primaryZhi, to: L.id, kind: 'own' }], on = {}, two = {};
      natal[L.id] = { cls: 'key' }; on[L.xiu] = true;
      ev.domainZhis.slice(1).forEach(function (z) { two[z] = true; });
      if (s.view === 'month' && m) {
        var M = U.monthStars(m, L.id, ev.primaryZhi); tr = M.tr; ties = ties.concat(M.ties);
      } else if (!ev.lowSignal) ev.triggers.forEach(function (x) {
        if (x.kind === 'daxian') return;
        var is = t === x, k = kindOf(x);
        tr.push({ k: x.id, id: x.starId, lon: x.transitLon, xiu: x.transitXiu, cls: 'pick' + (is ? ' at is-' + (k === 'dong' ? 'no' : k) : ''), attr: `data-tr="${esc(x.id)}" tabindex="0" role="button" aria-label="${nameOf(x)}"` });
        if (!is) return;
        on[x.transitXiu] = true;
        if (x.kind === 'transit_lord' && x.lordId !== L.id) natal[x.lordId] = { cls: 'at' };
        ties.push({ from: x.id, to: x.kind === 'transit_lord' ? x.lordId : '宫' + x.targetZhi, kind: k === 'en' ? 'sheng' : k === 'nan' ? 'ke' : 'dong', text: k === 'en' ? '生' : k === 'nan' ? '克' : '动' });
      });
      if (t && t.kind === 'daxian' && s.view === 'who') two[ev.base.daxian.zhi] = true;
      host.stageEl.innerHTML = U.disc({ chart: chart, key: ev.primaryZhi, two: two, on: on, natal: natal, tr: tr, ties: ties, tip: tr.length ? '里圈流年，外圈命里' : '', label: `${S.year} 年命盘，看${ev.primaryGong.house}` });
    }

    /* ---- 右栏 ---- */
    function note(chart, ev, s, t, m, cur) {
      var L = ev.primaryLord, H = ev.primaryGong.house, mo = ev.monthly, ahead = S.year >= cur, body, order = QZ.STARS.map(function (x) { return x.id; });
      var seg = `<div class="yl-seg" role="group" aria-label="事类">${Object.keys(NATAL.DOMAINS).map(function (k) { return `<button type="button" data-dom="${k}" class="${k === S.dom ? 'on' : ''}" aria-pressed="${k === S.dom}">${NATAL.DOMAINS[k].name}</button>`; }).join('')}</div>`;
      var head = U.head(`${S.year} 年 · ${H}`, [['宫主', L.n], ['在', `${gz(L.zhi)}${QZ.xiuText(L.xiu, L.xdeg)}`], ['行年', ev.base.xiaoxian.house], ['大限', ev.base.daxian.house]]);
      if (ev.lowSignal) {
        body = U.sec('理', `<p title="${ev.score}">大限、行年、宫主、流年守冲，四样都没有重重地落在${U.pal(H)}。这一年${ev.domain.name}上真有事，多半不从这一宫来，不硬凑。</p>` +
            (ev.strongerAlt ? `<p>同一年${ev.strongerAlt}那边动得重些。<button type="button" class="yl-link in" data-alt="${ev.strongerAlt}">看${ev.strongerAlt}</button></p>` : '')) +
          U.sec('象', `<p>${U.CALM[L.wx]}</p>`) + U.sec('原文', U.quote(U.SRC.duizhao));
      } else {
        var rows = ev.triggers.slice().sort(function (a, b) { return order.indexOf(a.starId) - order.indexOf(b.starId); }).map(function (x) {
          var is = t === x, k = kindOf(x);
          return `<button type="button" class="row${is ? ' on' : ''}" data-tr="${esc(x.id)}" aria-pressed="${is}"${is ? ` title="分量 ${x.weight}"` : ''}><span class="nm">${nameOf(x)}</span><span class="ps">${place(x, ev, chart)}</span>${is ? `<span class="rt">${x.kind === 'daxian' ? '' : `<b class="${k}">${WORD[k]}</b>`}<span class="dong">${strength(x.weight)}</span></span>` : ''}</button>`;
        }).join('');
        body = `<p class="yl-ask">${ahead ? '谁会来引动？' : '是谁引动的？'}</p><div class="yl-rows">${rows}</div><p class="yl-tiny">只看七政四余，杂煞不计</p>` +
          (t ? U.sec('理', `<p>${why(t, ev, chart)}</p>`) + U.sec('象', `<p>${look(t, chart)}</p>`) + U.sec('原文', U.quote(source(t))) : '') +
          month(ev, s, m, L, H, ahead) + (t ? pair(chart, ev, s, t, m, cur, ahead) : '');
      }
      var rec = U.load(LS_PREREG)[preKey(chart, s)];
      if (ahead || rec) { var w = `${S.year} 年${s.month && !ev.lowSignal ? ' ' + s.month + ' 月' : ''}`; body += U.memo({ when: w + ev.domain.name + '上', title: w + ' · ' + ev.domain.name, ahead: true, rec: rec, draft: s.draft }); }
      return seg + head + body + U.ledger(records(chart));
    }
    function month(ev, s, m, L, H, ahead) {
      var mo = ev.monthly, say = m && U.monthSay(mo, m, L, H);
      return U.sec('月', `<p>${m ? U.heavy(mo) : ahead ? '会应在哪个月？' : '那件事出在哪个月？'}</p>` + U.months(mo, s.month, !!m) + (m ? `<div class="yl-say">${say.li}<p class="x">${say.xiang}</p></div>` : ''), 'wide');
    }
    /* 换几年再对一对 */
    function pair(chart, ev, s, t, m, cur, ahead) {
      var R = NATAL.findControlYears(chart, S.year, S.dom, t, cur), Y = R.controls, rec = U.load(LS_CALIB)[calKey(chart, s)] || {};
      if (!Y.length) return U.sec('对', `<p>换几年再对一对：往回十来年，没有第二年是这样的。单凭这一颗，不下断语。</p>`, 'wide');
      function peaks(mo) { return mo && mo.peaks.length ? U.names(mo.peaks) : '都轻'; }
      function row(h, a, f) { return `<tr><th scope="row">${h}</th><td>${a}</td>${Y.map(function (c) { return `<td>${f(c)}</td>`; }).join('')}</tr>`; }
      var ask = ahead ? `先想想那${Y.length > 1 ? '两' : '一'}年${ev.domain.name}上怎样，再写 ${S.year} 年。` : `那${Y.length > 1 ? '两' : '一'}年${ev.domain.name}上，有没有出过事？`;
      return U.sec('对', `<p>换几年再对一对。${ask}</p>
        <table class="yl-tab2"><thead><tr><th></th><th scope="col">${S.year}</th>${Y.map(function (c) { return `<th scope="col"><button type="button" class="yl-link" data-year="${c.year}" title="翻到这一年">${c.year}</button></th>`; }).join('')}</tr></thead><tbody>
        ${row('岁数', ev.base.age, function (c) { return c.age; })}
        ${row('相位', t.kind === 'daxian' ? '大限' + ev.base.daxian.house : nameOf(t) + (t.aspectCode === 'shou' ? (t.kind === 'transit_lord' ? '挨着' : '守着') : '对着') + (t.kind === 'transit_lord' ? QZ.STAR[t.lordId].n : t.targetHouse), function (c) { return same(c, t, chart); })}
        ${row('行年', ev.base.xiaoxian.house, function (c) { return c.base.xiaoxian.house; })}
        ${row('大限', ev.base.daxian.house, function (c) { return c.base.daxian.house; })}
        ${row('恩星', ev.base.hasEnRescue ? '有' : '没有', function (c) { return c.base.hasEnRescue ? '有' : '没有'; })}
        ${row('最重', m ? peaks(ev.monthly) : '—', function (c) { return peaks(c.monthly); })}</tbody></table>` + `<div class="yl-say">${U.quote(U.SRC.liunian)}</div>` +
        (ahead ? '' : `<div class="yl-memo"><div class="yl-row"><div class="yl-seg">${Object.keys(CALIB).map(function (k) { return `<button type="button" data-calib="${k}" class="${rec.verdict === k ? 'on' : ''}" aria-pressed="${rec.verdict === k}">${CALIB[k]}</button>`; }).join('')}</div></div>
          <textarea rows="2" data-cal-note aria-label="几年对下来怎么看" placeholder="几年对下来，写一句">${esc(rec.note || '')}</textarea><small>只存在这台设备上</small></div>`), 'wide');
    }

    /* ---- 天幕 ---- */
    function sky(ev, s, t, m) {
      var L = ev.primaryLord, utc = m && s.view === 'month' ? m.utc : Date.UTC(S.year, 5, 15, 12, 0);
      if (m && s.view === 'month' && m.events.length) return U.monthSky(host, m, S.year);
      if (t && t.transitLon != null) return U.lookUp(host, utc, [{ id: t.id, star: t.star, lon: t.transitLon }, { id: 'lord', star: L, lon: L.lon }], `${nameOf(t)}在${gz(t.transitZhi)}`, t.id);
      U.lookUp(host, utc, [{ id: 'lord', star: L, lon: L.lon }], `${ev.primaryGong.house}宫主${L.n}在${gz(L.zhi)}`, L.id);
    }

    /* ---- 动手 ---- */
    function bind(chart, s) {
      var svg = host.stageEl.firstChild, box = host.noteEl;
      function pick(id) { s.pick = id; s.view = 'who'; render(); }
      function each(sel, fn) { box.querySelectorAll(sel).forEach(fn); }
      host.bindHoverTether(svg);
      U.tapStars(svg, function (g) { pick(g.dataset.tr); });
      each('[data-tr]', function (b) { b.onclick = function () { pick(b.dataset.tr); }; });
      each('[data-dom]', function (b) { b.onclick = function () { S.dom = b.dataset.dom; render(); }; });
      each('[data-mo]', function (b) { b.onclick = function () { s.month = +b.dataset.mo; s.view = 'month'; render(); }; });
      each('[data-year]', function (b) { b.onclick = function () { S.year = +b.dataset.year; render(); scrollTo(0, 0); }; });
      each('[data-alt]', function (b) { b.onclick = function () { Object.keys(NATAL.DOMAINS).forEach(function (k) { if (NATAL.DOMAINS[k].name === b.dataset.alt) S.dom = k; }); render(); }; });
      function cal(patch) { var all = U.load(LS_CALIB), k = calKey(chart, s); all[k] = Object.assign({}, all[k] || {}, patch); U.save(LS_CALIB, all); }
      each('[data-calib]', function (b) { b.onclick = function () { cal({ verdict: b.dataset.calib }); render(); }; });
      each('[data-cal-note]', function (a) { a.oninput = function () { cal({ note: a.value }); }; });

      var pk = preKey(chart, s);
      function put(rec) { var all = U.load(LS_PREREG); if (rec) all[pk] = rec; else delete all[pk]; U.save(LS_PREREG, all); }
      U.bindMemo(box, {
        draft: function (v) { s.draft = v; },
        seal: function (text, at) { put({ year: S.year, month: s.month || 0, domainKey: S.dom, text: text, sealedAt: at, verdict: 'pending', actual: '', verifiedAt: null }); s.draft = ''; render(); },
        unseal: function () { var r = U.load(LS_PREREG)[pk]; s.draft = r ? r.text : ''; put(null); render(); },
        patch: function (x, again) { var r = U.load(LS_PREREG)[pk]; if (!r) return; put(Object.assign(r, x)); if (again) render(); },
        jump: function (j) {
          var k = j.split('|'); S.year = +k[0]; S.dom = NATAL.DOMAINS[k[1]] ? k[1] : 'career';
          var n = st(), id = k.slice(3).join('|');
          if (+k[2]) { n.month = +k[2]; n.view = 'month'; } else if (id) { n.pick = id; n.view = 'who'; }
          render(); scrollTo(0, 0);
        }
      });
    }

    return { render: render };
  }

  root.QZ_RETRO_UI = createRetroUI;
  root.YL_RETRO = { kindOf: kindOf, strength: strength, nameOf: nameOf, place: place, why: why, look: look, source: source, same: same };
})(this);
