/* 生辰卡的历法格与乾坤格：七政、合参、占星、合盘四页共用（八字、紫微页自己有，不用它）
   历法  公历、农历两格。选农历时出年、月（含闰月）、日、钟点，后面注出公历。换算只调 lunar.js（QJ_LUNAR）
         现成的 toLunar、toSolar、monthsOf，这里不另算；换出来写回页面原来的时间框并触发它的 change，起盘那一套不用改。
   性别  乾造、坤造两格，点了写回原来的下拉框并触发它的 change；下拉框藏起来，id 不改。

   一、页面上放空壳，次序同八字（没有性别的页不写 genSeg、genderIn）：
     <div class="fb-seg" id="calSeg"></div>
     <div class="fb-seg" id="genSeg"></div>
     <select id="genderIn"><option value="1">男命</option><option value="0">女命</option></select>
     <input type="text" id="nameIn">
     <span class="when" id="solarRow"><input type="datetime-local" id="whenIn"></span>
     <span class="when" id="lunarRow" hidden></span>
   二、先引 /fabao/lunar.js 再引本文件，页面脚本里挂上：
     const NL = QJ_NONGLI.mount();                       // 一页一个人
     const NA = QJ_NONGLI.mount({ pre: 'a-' });          // 一页两个人：上面几个 id 各带前缀，a-whenIn、a-calSeg……
     const NB = QJ_NONGLI.mount({ when: 元素, cal: 元素, lunar: 元素, solar: 元素, gen: 元素, gender: 元素 });   // 或直接给元素，缺的不挂
   三、每次起盘，或页面自己改了时间框、下拉框的值以后，调一次 NL.sync()，农历那几格与乾坤格就跟上。
     NL.cal() 问现在是 'solar' 还是 'lunar'；NL.cal('lunar') 切过去。
   时间框是 type=date 的（钟点另有一格、可以不填），农历行就不出钟点，只写回日子。
   时间框原本空着的，年、月、日三样都选了才写回。 */
(function (root) {
  'use strict';
  var ID = { when: 'whenIn', cal: 'calSeg', solar: 'solarRow', lunar: 'lunarRow', gen: 'genSeg', gender: 'genderIn' };
  var LU = typeof module !== 'undefined' && module.exports ? require('./lunar.js') : null;
  function L() { return LU || (LU = root.QJ_LUNAR); }
  function pad(n) { return (n < 10 ? '0' : '') + n; }

  // 公历 'YYYY-MM-DD…' → { y, m, d }；m 照八字页的写法，闰月后面带加号，如 '4+'。月表之外回 null
  function lunarOf(v) {
    var k = /^(\d{4})-(\d{2})-(\d{2})/.exec(v || ''), e = k && L().toLunar(+k[1], +k[2], +k[3]);
    return e ? { y: e.y, m: e.m + (e.leap ? '+' : ''), d: e.d } : null;
  }
  // 农历 → 公历 'YYYY-MM-DD'；这年没有这个闰月、这月没有那一天，回 null
  function solarOf(y, m, d) {
    var s = m && d ? L().toSolar(+y, parseInt(m, 10), +d, /\+$/.test(m)) : null;
    return s ? s.y + '-' + pad(s.m) + '-' + pad(s.d) : null;
  }
  // 某年的各月 [{ v, t, len }]，月表之外为空
  function monthsOf(y) {
    return L().monthsOf(+y).map(function (e) { return { v: e.m + (e.leap ? '+' : ''), t: (e.leap ? '闰' : '') + L().MONTH_CN[e.m - 1] + '月', len: e.len }; });
  }

  function mount(opt) {
    opt = opt || {};
    var doc = opt.doc || root.document, pre = opt.pre || '', E = {}, byId = !opt.when, cal = 'solar', mine = false;
    Object.keys(ID).forEach(function (k) { E[k] = opt[k] || (byId ? doc.getElementById(pre + ID[k]) : null); });
    if (!E.when) return null;

    function el(tag, at, text) {
      var e = doc.createElement(tag);
      Object.keys(at || {}).forEach(function (k) { e.setAttribute(k, at[k]); });
      if (text != null) e.textContent = text;
      return e;
    }
    function fire(e) { e.dispatchEvent(new root.Event('change', { bubbles: true })); }
    function light(box, v) {
      [].forEach.call(box.children, function (b) {
        var on = b.getAttribute('data-v') === v;
        b.classList.toggle('on', on); b.setAttribute('aria-pressed', on ? 'true' : 'false');
      });
    }
    function seg(box, label, list, onPick) {
      box.setAttribute('role', 'group'); box.setAttribute('aria-label', label);
      list.forEach(function (o) {
        var b = el('button', { type: 'button', 'data-v': o[0] }, o[1]);
        b.addEventListener('click', function () { onPick(o[0]); });
        box.appendChild(b);
      });
    }
    function fill(sel, list, v) {
      while (sel.firstChild) sel.removeChild(sel.firstChild);
      list.forEach(function (o) { sel.appendChild(el('option', { value: o[0] }, o[1])); });
      sel.value = v;
    }

    /* —— 乾坤 —— */
    var G = E.gender && E.gen ? E.gender : null;
    function genVal(kun) { return [].filter.call(G.options, function (o) { return /^(0|女)$/.test(o.value) === kun; })[0].value; }
    function syncGen() { if (G) light(E.gen, /^(0|女)$/.test(G.value) ? '0' : '1'); }
    if (G) {
      G.hidden = true;
      seg(E.gen, '乾坤', [['1', '乾造'], ['0', '坤造']], function (v) {
        var to = genVal(v === '0');
        if (G.value === to) return;
        G.value = to; fire(G); syncGen();
      });
      syncGen();
    }

    /* —— 历法 —— */
    var W = E.when, R = E.lunar, dateOnly = W.type === 'date', Y, M, D, T, N;
    if (E.cal && R) {
      seg(E.cal, '历法', [['solar', '公历'], ['lunar', '农历']], setCal);
      var id = function (k) { return byId ? { id: pre + k } : {}; }, at = function (a, k) { return Object.assign(a, id(k)); };
      R.appendChild(Y = el('input', at({ type: 'number', min: '1900', max: '2100', inputmode: 'numeric', placeholder: '农历年', 'aria-label': '农历年' }, 'lyIn')));
      R.appendChild(M = el('select', at({ 'aria-label': '农历月' }, 'lmIn')));
      R.appendChild(D = el('select', at({ 'aria-label': '农历日' }, 'ldIn')));
      if (!dateOnly) R.appendChild(T = el('input', at({ type: 'time', 'aria-label': '出生钟点' }, 'ltIn')));
      R.appendChild(N = el('span', at({ 'class': 'fb-note' }, 'lunarNote')));
      Y.addEventListener('change', function () { months(M.value); days(D.value); write(); });
      M.addEventListener('change', function () { days(D.value); write(); });
      D.addEventListener('change', write);
      if (T) T.addEventListener('change', write);
      setCal('solar');
    }
    // 换了年，月还留在原处；那年没有这个闰月，就落到同一个平月
    function months(keep) {
      var l = monthsOf(Y.value), has = function (v) { return l.some(function (m) { return m.v === v; }); };
      var v = has(keep) ? keep : has(parseInt(keep, 10) + '') ? parseInt(keep, 10) + '' : '';
      fill(M, (v ? [] : [['', '月']]).concat(l.map(function (m) { return [m.v, m.t]; })), v);
    }
    // 换到小月，三十落到廿九
    function days(keep) {
      var e = monthsOf(Y.value).filter(function (m) { return m.v === M.value; })[0], n = e ? e.len : 30, v = +keep ? String(Math.min(+keep, n)) : '', l = [];
      for (var i = 1; i <= n; i++) l.push([String(i), L().dayCN(i)]);
      fill(D, (v ? [] : [['', '日']]).concat(l), v);
    }
    function note(day) {
      N.textContent = day ? '公历 ' + day : Y.value !== '' && !monthsOf(Y.value).length ? '农历只有 1900–2100 年' : '';
    }
    function write() {
      var day = solarOf(Y.value, M.value, D.value);
      note(day);
      if (!day) return;
      var v = dateOnly ? day : day + 'T' + (T.value || '12:00');
      if (T && !T.value) T.value = '12:00';
      if (v === W.value.slice(0, 16)) return;
      W.value = v; mine = true; fire(W); mine = false;
    }
    function read() {
      var lu = lunarOf(W.value), hm = (W.value || '').slice(11, 16);
      Y.value = lu ? String(lu.y) : ''; months(lu ? lu.m : ''); days(lu ? lu.d : '');
      if (T && hm) T.value = hm;
      if (lu || !W.value) note(lu ? W.value.slice(0, 10) : null); else N.textContent = '农历只有 1900–2100 年';
    }
    function setCal(v) {
      cal = v === 'lunar' ? 'lunar' : 'solar';
      light(E.cal, cal);
      (E.solar || W).hidden = cal === 'lunar'; R.hidden = cal !== 'lunar';
      if (cal === 'lunar') read();
    }
    function sync() {
      syncGen();
      if (cal === 'lunar' && !mine) read();
    }
    return { sync: sync, cal: function (v) { if (v && E.cal && R) setCal(v); return cal; }, el: E };
  }

  var api = { mount: mount, lunarOf: lunarOf, solarOf: solarOf, monthsOf: monthsOf };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.QJ_NONGLI = api;
})(typeof window !== 'undefined' ? window : globalThis);
