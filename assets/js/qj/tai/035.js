/* 035 碎金总诀 · 人身图。五脏各归一星，把克它的星拖上去，脏腑受伤，外面哪一处出病。
   s = { tab, at }：0 at = {星, 脏} 或 null；1 at = 脏（孛落在哪）；2 at = 已压在身上的几样。
   凶死各条只讲一个通例（三样齐了才算），不逐条做，不套人。 */
(function () {
  'use strict';
  var G = window.GJT, rel = G.rel;
  /* 脏：五行、位置、外面应在哪 */
  var ZANG = {
    肺: { w: '金', x: 148, y: 124, ying: '口鼻' }, 心: { w: '火', x: 210, y: 130, ying: '神' }, 肝: { w: '木', x: 146, y: 180, ying: '目' },
    胃: { w: '土', x: 212, y: 186, ying: '腹' }, 肾: { w: '水', x: 180, y: 236, ying: '耳' }
  };
  var NM = Object.keys(ZANG);
  var ju = {
    wei0: { at: '035-068', q: '土星属胃主康强', go: [0, null] },
    gan:  { at: '035-086', q: '木为肝脏怕逢金', go: [0, '金肝'] },
    ganx: { at: '035-086', q: '遇火须知泄气深', go: [0, '火肝'] },
    fei:  { at: '035-065', q: '罗火相逢必不宜', go: [0, '火肺'] },
    wei:  { at: '035-068', q: '与木同行内必伤', go: [0, '木胃'] },
    shen: { at: '035-090', q: '旺中土计相刑克，耳畔打钟不听音', go: [0, '土肾'] },
    xin:  { at: '035-050', q: '火主心中最可知', go: [0, '水心'] },
    feib: { at: '035-066', q: '更兼水孛喘无疑', go: [1, '肺'] },
    weib: { at: '035-069', q: '孛加虚肿气光黄', go: [1, '胃'] },
    shenb: { at: '035-089', q: '肾水从来怕浸淫，若加孛进祸尤深', go: [1, '肾'] },
    san:  { at: '035-105', q: '主弱煞强行煞限', go: [2, '弱强限'] },
    lin:  { at: '035-036', q: '限到煞宫双女位', go: [2, '限'] }
  };
  var KE = {
    金肝: ['肝伤，应在眼', '肝属木，最怕金。肝的毛病显在眼睛，这一句就列在双眼条下。', 'gan'],
    火肺: ['肺伤，应在喘嗽', '肺属金，火与罗都克它，气就喘上来。', 'fei'],
    木胃: ['胃伤，应在腹', '胃属土，木来克土。书里说吃得少、泛酸、肚子发闷。', 'wei'],
    土肾: ['肾伤，应在耳', '肾属水，土与计来克它，耳朵就听不清。', 'shen'],
    水心: ['心伤，应在神志', '心属火，水能克火。书里没写这一格，照前四处推。', 'xin', 1]
  };
  /* 星到某脏：[结论, 理, 句, 通用, 轻重 2伤 1泄 0无事] */
  function duan(k, o) {
    var w = ZANG[o].w, r = rel(k, w);
    if (r === '克') return KE[k + o].slice(0, 3).concat([KE[k + o][3], 2]);
    if (r === '受生') return ['气被泄去', k === '火' && o === '肝' ? '木去生火，肝气跟着漏掉。没有伤，却虚了一层。' : o + '属' + w + '，' + w + '去生' + k + '，自己先虚一层。', k === '火' && o === '肝' ? 'ganx' : '', !(k === '火' && o === '肝'), 1];
    var li = { 生: k + '生' + w + '，来了反而养它。', 比: '同是' + w + '，自家人，不伤。', 受克: w + '反克' + k + '，它伤不了' + o + '。' }[r];
    return ['不伤', li + '换一颗克得动它的。', '', 1, 0];
  }
  var JIA = {
    肺: ['喘得更重', '罗已经克着肺，水孛再来，书里的口气从「不宜」变成「无疑」。', 'feib'],
    胃: ['闷成虚肿', '只有木，是吃不下、发闷。再加孛，就虚肿发黄。', 'weib'],
    肾: ['祸更深', '孛也是水。肾水本来怕泛滥，土克在前，孛又来搅，伤上加伤。', 'shenb']
  };
  var YUAN = { 肺: '罗', 胃: '木', 肾: '计' }, YW = { 罗: '火', 木: '木', 计: '土' };
  var SAN = ['弱', '强', '限'], SANT = { 弱: '主弱', 强: '煞强', 限: '行煞限' };
  var W = ['把火拖到肺上，看外面哪里出病。再换一颗、换一处。', '三处已伤了一重。把「孛」拖上去，看病怎么加重。', '书里写凶死，多半要几样凑齐。一样样拖到身上。'];

  /* ---------- 画 ---------- viewBox 360×326 */
  function p(c, d) { return '<path class="' + c + '" d="' + d + '"/>'; }
  var XING = {   // 脏的形状，原点在脏心
    肺: 'M-3 -24C-20 -18 -27 4 -24 22C-14 25 -6 20 -2 12ZM3 -24C17 -18 25 2 23 20C14 24 7 20 2 12Z',
    心: 'M0 23C-24 6 -24 -14 -11 -18C-4 -20 0 -14 1 -10C4 -17 12 -20 18 -15C27 -6 18 10 0 23Z',
    肝: 'M-28 2C-28 -18 -6 -22 12 -17C26 -14 30 -8 22 -2C10 6 2 20 -14 20C-24 20 -28 14 -28 2Z',
    胃: 'M-8 -24C-2 -24 -1 -18 1 -14C10 -24 26 -16 26 0C26 18 8 25 -6 20C-16 17 -24 19 -26 12C-22 4 -12 8 -6 2C0 -4 -6 -14 -8 -24Z',
    肾: 'M-10 -20C-28 -22 -34 18 -16 20C-6 20 -6 10 -10 4C-12 -2 -4 -18 -10 -20ZM10 -20C28 -22 34 18 16 20C6 20 6 10 10 4C12 -2 4 -18 10 -20Z'
  };
  var SHEN = 'M168 84V92C150 98 122 96 112 112C102 130 98 190 92 236M192 84V92C210 98 238 96 248 112C258 130 262 190 268 236M122 134C126 176 124 200 118 262M238 134C234 176 236 200 242 262';
  function tu() {
    var h = '<svg viewBox="0 0 360 326" role="group" aria-label="人身图">';
    h += '<g class="sj-ren">' + p('tou', 'M180 14C158 14 152 32 154 50C156 70 168 84 180 84S204 70 206 50C208 32 202 14 180 14Z') + p('', SHEN) + '</g>';
    h += '<g class="sj-ying" data-y="神">' + p('', 'M166 26Q180 18 194 26M170 32Q180 27 190 32') + '</g><g class="sj-ying" data-y="目">' + p('', 'M161 46Q168 40 175 46Q168 51 161 46ZM185 46Q192 40 199 46Q192 51 185 46Z') + '</g><g class="sj-ying" data-y="耳">' + p('', 'M153 42C144 38 144 58 155 60M207 42C216 38 216 58 205 60') + '</g><g class="sj-ying" data-y="口鼻">' + p('', 'M180 50L177 60H182M172 70Q180 74 188 70') + '</g><g class="sj-ying" data-y="腹">' + p('', 'M128 206Q122 236 134 256M232 206Q238 236 226 256') + '</g>';
    h += NM.map(function (o) { var z = ZANG[o]; return '<g class="sj-zang wx-' + z.w + '" data-z="' + o + '" transform="translate(' + z.x + ' ' + z.y + ')">' + p('xing', XING[o]) + p('lie', 'M-4 -22L3 -10L-5 -1L5 9L-1 21') + '<text>' + o + '</text></g>'; }).join('');
    h += '<path class="sj-yin" d=""/><text class="sj-bing" x="322" y="0"></text>';
    return h + '<g class="sj-qian"></g></svg>';
  }
  var YXY = { 神: [200, 28, 26], 目: [204, 46, 46], 耳: [216, 50, 50], 口鼻: [192, 68, 68], 腹: [240, 230, 222] };
  var BING = { 神: '神志', 目: '眼', 耳: '耳', 口鼻: '喘嗽', 腹: '腹' };

  function init(el, api) {
    var tab = 0, at = null, toks = [], held = null, hint = '火';
    el.innerHTML = '<div class="t-tabs">' + api.tabs(['五脏怕谁', '又加一颗', '几样凑齐'], 0, 'data-t') + '</div><p class="gt-wen"></p><div class="gt-stage">' + tu() + '</div><div class="gt-jie" aria-live="polite"></div>';
    function $(q) { return el.querySelector(q); }
    function $$(q) { return [].slice.call(el.querySelectorAll(q)); }
    var qian = $('.sj-qian');

    function mk() {   // 手边的签，换小题才重建
      toks = tab === 0 ? ['金', '木', '水', '火', '土'] : tab === 1 ? ['孛'] : SAN;
      qian.innerHTML = toks.map(function (k) {
        var t = SANT[k] || k, w = SANT[k] ? 24 + t.length * 15 : 0;
        return '<g class="sj-k wx-' + (SANT[k] ? '' : k === '孛' ? '水' : k) + (k === hint ? ' is-ti' : '') + '" data-k="' + k + '" role="button" tabindex="0" aria-label="' + t + '"><circle class="hit" r="24"/>' + (w ? '<rect class="q" x="' + -w / 2 + '" y="-15" width="' + w + '" height="30" rx="5"/>' : '<circle class="q" r="18"/>') + '<text' + (w ? ' class="er"' : '') + '>' + t + '</text></g>';
      }).join('') + (tab === 1 ? Object.keys(YUAN).map(function (o) { var q = bian(o, 0); return '<g class="sj-k yuan wx-' + YW[YUAN[o]] + '" style="transform:translate(' + q.x + 'px,' + q.y + 'px)"><circle class="q" r="15"/><text>' + YUAN[o] + '</text></g>'; }).join('') : '');
      $$('.sj-k[data-k]').forEach(function (g) {
        var k = g.getAttribute('data-k'), p0, far;
        api.drag(g, {
          start: function (q) { p0 = q; far = 0; g.classList.remove('is-ti'); hint = ''; g._o = home(k); },
          move: function (q) {
            far = Math.max(far, Math.hypot(q.x - p0.x, q.y - p0.y));
            if (far < 5) return;
            held = k; g.classList.add('na');
            var x = g._o.x + q.x - p0.x, y = g._o.y + q.y - p0.y;
            mv(g, { x: x, y: y }); near(k, x, y);
          },
          end: function (q, e) {
            held = null; g.classList.remove('na');
            if (far < 5 && e.type !== 'pointercancel') dian(k); else draw();
          }
        });
        g.addEventListener('keydown', function (ev) { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); dian(k); } });
      });
    }
    function bian(o, n) { var z = ZANG[o], l = z.x < 190 ? -1 : 1; return { x: z.x + l * (o === '肾' ? 46 : 40) * (n ? -1 : 1) * (n && o !== '肾' ? .9 : 1), y: z.y + (n ? 10 : -4) }; }
    function home(k) {
      if (tab === 0) { if (at && at[0] === k) return bian(at[1], 0); return { x: 60 + toks.indexOf(k) * 60, y: 300 }; }
      if (tab === 1) return at ? bian(at, 1) : { x: 180, y: 300 };
      var i = SAN.indexOf(k); return at.indexOf(k) >= 0 ? { x: 180, y: 128 + i * 46 } : { x: 76 + i * 104, y: 300 };
    }
    function mv(g, q) { g.style.transform = 'translate(' + q.x.toFixed(1) + 'px,' + q.y.toFixed(1) + 'px)'; }
    /* 手里这颗挨着哪一处 */
    function near(k, x, y) {
      var v;
      if (tab === 2) { v = at.replace(k, ''); if (y < 270 && x > 96 && x < 264) v = SAN.filter(function (s) { return s === k || v.indexOf(s) >= 0; }).join(''); if (v !== at) { at = v; draw(); } return; }
      var b = null, d = 46;
      (tab ? Object.keys(JIA) : NM).forEach(function (o) { var e = Math.hypot(ZANG[o].x - x, ZANG[o].y - y); if (e < d) { d = e; b = o; } });
      v = tab ? b : b && k + b;
      if (v !== at) { at = v; draw(); }
    }
    function dian(k) {
      if (tab === 0) { var o = NM.filter(function (z) { return rel(k, ZANG[z].w) === '克'; })[0]; at = at && at[0] === k ? null : k + o; }
      else if (tab === 1) { var l = Object.keys(JIA), i = l.indexOf(at) + 1; at = l[i] || null; }
      else at = SAN.filter(function (s) { return (s === k) !== (at.indexOf(s) >= 0); }).join('');
      draw();
    }
    function draw() {
      var R, hurt = {}, xu = {}, ying = {}, bing = '', j = [];
      if (tab === 0) {
        if (!at) { R = ['五脏各归一星', '肺金、心火、肝木、胃土、肾水。星安稳，那一处就康强。', '', 0]; j = ['wei0']; }
        else { var o = at[1]; R = duan(at[0], o); if (R[4] === 2) { hurt[o] = 1; ying[ZANG[o].ying] = 1; bing = ZANG[o].ying; } else if (R[4]) xu[o] = 1; j = [R[2]]; }
      } else if (tab === 1) {
        Object.keys(YUAN).forEach(function (o) { hurt[o] = 1; });
        if (at) { R = JIA[at].concat([0, 2]); hurt[at] = 2; ying[ZANG[at].ying] = 1; bing = ZANG[at].ying; j = [R[2]]; }
        else { R = ['各伤一重', '罗克肺，木克胃，计克肾。再添一颗孛，病都会加深。', '', 0, 1]; j = ['fei']; }
      } else {
        var n = at.length;
        R = n === 3 ? ['三样凑齐，才险', '命主弱，煞星强，行限又正走到煞宫。这一条是三样都到了，才下重话。', '', 0, 2] :
          n ? ['还不成句', (at.indexOf('限') >= 0 ? '行到煞限，也要看主弱不弱、煞强不强。' : '先天有这一层，没走到煞限就不发。') + '还差' + ['', '一', '两'][3 - n] + '样。', '', 0, 1] : ['一样都没有', '身上什么都没压着。单见一颗凶星，还不到下断的时候。', '', 1, 0];
        j = [n === 3 || !n || at.indexOf('限') < 0 ? 'san' : 'lin'];
      }
      $$('.sj-zang').forEach(function (g) { var o = g.getAttribute('data-z'); g.setAttribute('class', 'sj-zang wx-' + ZANG[o].w + (hurt[o] ? ' shang s' + hurt[o] : '') + (xu[o] ? ' xu' : '') + (tab === 2 || tab === 1 && !YUAN[o] ? ' tui' : '')); });
      $$('.sj-ying').forEach(function (g) { g.classList.toggle('on', !!ying[g.getAttribute('data-y')]); });
      $('.sj-ren').setAttribute('class', 'sj-ren' + (tab === 2 ? ' n' + at.length : ''));
      var t = $('.sj-bing'), q = YXY[bing];
      t.textContent = BING[bing] || ''; if (q) t.setAttribute('y', q[2]);
      $('.sj-yin').setAttribute('d', q ? 'M' + (q[0] + 4) + ' ' + q[1] + 'L' + (322 - BING[bing].length * 10 - 6) + ' ' + q[2] : '');
      $$('.sj-k[data-k]').forEach(function (g) { var k = g.getAttribute('data-k'); if (k !== held) mv(g, home(k)); });
      $('.gt-jie').innerHTML = '<b class="' + (R[4] === 2 ? 'bad' : R[4] === 0 && !at ? '' : R[4] === 0 ? 'good' : '') + '">' + R[0] + '</b><p>' + R[1] + (R[3] ? '<span class="gt-tong">通用</span>' : '') + (tab === 2 ? '<span class="gt-tong">古说，不拿来套人</span>' : '') + '</p>';
      api.light(j);
    }
    function open(i, v) {
      tab = i; at = v === undefined ? (i === 2 ? '' : null) : v;
      if (v !== undefined) hint = '';
      $$('[data-t]').forEach(function (b, n) { b.setAttribute('aria-selected', String(n === i)); });
      $('.gt-wen').textContent = W[i];
      mk(); draw();
    }
    el.addEventListener('click', function (ev) { var b = ev.target.closest('[data-t]'); if (b) { var i = +b.getAttribute('data-t'); hint = ['火', '孛', '弱'][i]; open(i); } });
    open(0);
    return { go: function (v) { open(v[0], v[1]); } };
  }

  function test(ok) {
    Object.keys(KE).forEach(function (k) { ok(rel(k[0], ZANG[k[1]].w) === '克', k + ' 不是克'); });
    ok(Object.keys(KE).length === 5, '五脏各一克');
    NM.forEach(function (o) { G.ZHI && '金木水火土'.split('').forEach(function (k) { var d = duan(k, o); ok(d[0] && d[1] && (!d[2] || ju[d[2]]), k + o + ' 无断'); ok(d[2] || d[3], k + o + ' 无句而未标通用'); }); });
    ok(rel('火', '金') === '克' && rel(YW.罗, ZANG.肺.w) === '克' && rel(YW.木, ZANG.胃.w) === '克' && rel(YW.计, ZANG.肾.w) === '克', '原有一重');
    Object.keys(ju).forEach(function (k) {
      var g = ju[k].go;
      ok(g[0] === 0 ? !g[1] || ZANG[g[1][1]] && duan(g[1][0], g[1][1])[2] === k : g[0] === 1 ? JIA[g[1]][2] === k : /^弱?强?限?$/.test(g[1]), k + ' 去处');
    });
  }
  G.def('035', { zhi: '五星各管身上一处，哪颗受伤，哪处就病。', ju: ju, init: init, test: test });
})();
