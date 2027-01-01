// kit: zhu
/* 124 杂气财官格 · 一座上锁的库
   s = { tab, kai 哪个支来碰它, ri 日主, ku 哪座库, tou 哪个干透在屋顶 } */
(function () {
  'use strict';
  var G = window.GJT, ba = G.ba;
  var CANG = { 辰: '乙癸戊', 戌: '辛丁戊', 丑: '癸辛己', 未: '丁乙己' };   // 依正文的次序
  var ju = {
    suo:  { at: '124-038', q: '此三者入墓紧要喜冲开', go: [0, ''] },
    chong: { at: '124-042', q: '杂气财官四库中，还须破害与刑冲', go: [0, '未'] },
    ya:   { at: '124-041', q: '财多官旺宜冲破，却忌支干压伏重', go: [0, '子'] },
    辰: { at: '124-001', q: '辰中有乙癸戊字', go: [1, '甲', '辰'] },
    戌: { at: '124-001', q: '戌中有辛丁戊字', go: [1, '甲', '戌'] },
    丑: { at: '124-001', q: '丑中有癸辛己字', go: [1, '甲', '丑'] },
    未: { at: '124-001', q: '未中有丁乙己字', go: [1, '甲', '未'] },
    tou:  { at: '124-040', q: '杂气财官在月宫，天元透露始为丰', go: [2, '辛', ''] },
    cai:  { at: '124-043', q: '天干透出财源格，财多身旺禄相同', go: [2, '己', ''] },
    zhen: { at: '124-044', q: '杂气从来福不轻，天干透出始为真', go: [2, '癸', ''] },
    bao:  { at: '124-045', q: '身强财旺生官禄，运见刑冲聚宝珍', go: [2, '辛', '未'] }
  };
  var TI = ['撞开库门', '里面是什么', '透到屋顶'], RI = '甲丙戊庚壬', KU = '丑辰未戌';
  var LEI = { 正官: '官', 七煞: '煞', 正财: '财', 偏财: '财', 正印: '印', 偏印: '印', 食神: '食', 伤官: '食', 比肩: '劫', 劫财: '劫' };
  var TU = {
    官: '<path d="M-12 2V-4C-12 -14 12 -14 12 -4V2ZM-16 2H16V8H-16ZM-16 5H-27M16 5H27"/>', 煞: '<path d="M-10 4L13 -17L19 -17L18 -11L-4 11ZM-15 1L0 16M-8 8L-17 17"/>',
    财: '<circle r="13"/><path class="k" d="M-4 -4H4V4H-4Z"/>', 印: '<path d="M-5 -12H5L7 0H-7ZM-14 0H14V11H-14Z"/>',
    食: '<path d="M-16 -3H16C15 8 7 12 0 12S-15 8 -16 -3ZM-10 -3C-8 -12 8 -12 10 -3"/>', 劫: '<circle cy="-7" r="6"/><path d="M-11 13C-11 -2 11 -2 11 13Z"/>'
  };
  function guan(k, z) { return ba.chong(k, z) ? '冲' : ba.xing(k, z) ? '刑' : ba.liuhe(k, z) ? '合' : ''; }
  function kai(s) { return s.tab === 1 || /冲|刑/.test(guan(s.ku, s.kai)); }
  function shi(s, g) { return ba.shishen(s.ri, g); }
  function duan(s) {
    if (s.tab === 1) {
      var l = CANG[s.ku].split('').map(function (g) { return { g: g, n: shi(s, g), t: LEI[shi(s, g)] }; }), h = l.filter(function (x) { return /官|财|煞|印/.test(x.t); });
      return [h.length ? 'good' : 'dim', h.length ? '出来的是' + h.map(function (x) { return x.t; }).filter(function (t, i, a) { return a.indexOf(t) === i; }).join('、') : '没有财官', s.ri + '日看' + s.ku + '库：' + l.map(function (x) { return x.g + '是' + x.n; }).join('，') + '。', [s.ku]];
    }
    if (!s.tab) return {
      '': ['dim', '锁着，用不上', '甲木生在丑月。丑是一座库，官、财、印都收在里面。', ['suo']],
      冲: ['good', '一冲就开', '丑未相冲，门撞开了：癸水是印，辛金是官，己土是财。', ['chong']],
      刑: ['good', '刑也开得动', '丑戌相刑。诗里说，破、害、刑、冲都能动库。', ['chong']],
      合: ['bad', '锁得更紧', '子丑相合，把库抱住。书里只说忌压伏，合住也照这个道理看。', ['ya'], 1]
    }[s.kai ? guan(s.ku, s.kai) || '无' : ''] || ['dim', '推不动', '卯和丑不冲、不刑，碰不到这把锁。', ['suo'], 1];
    var o = kai(s), t = s.tou && LEI[shi(s, s.tou)];
    if (!t) return o ? ['', '开了，还没透', '门开了，东西在地下。再有一样透到天干，格才显。', ['ya']] : ['dim', '外面看不见', '库里有官、财、印，天干上一样也没露。', ['suo']];
    if (o) return ['good', '又透又开', '「' + s.tou + '」' + t + '在屋顶亮着，库门也开了，里外接得上。', ['bao']];
    return ['good', '透出「' + t + '」来', '月支藏着' + s.tou + '，天干也见' + s.tou + '，这一格就按「' + t + '」来论。', [t === '官' ? 'tou' : t === '财' ? 'cai' : 'zhen']];
  }
  function bao(g, n, x, y) { return '<g class="kk-bao wx-' + G.GWX[g] + '" transform="translate(' + x + ' ' + y + ')"><g class="b"><g class="kk-tu">' + TU[LEI[n]] + '</g><text class="g" x="-12" y="33">' + g + '</text><text class="n" x="12" y="33">' + LEI[n].replace('食', /食/.test(n) ? '食' : '伤') + '</text></g></g>'; }

  function init(el, api) {
    var s = { tab: 0, kai: '', ri: '甲', ku: '丑', tou: '' }, built = -1, dong = false;
    el.innerHTML = '<div class="t"></div><p class="gt-wen"></p><div class="gt-stage"><svg viewBox="0 0 360 270" role="group" aria-label="库门">' +
      '<path class="kk-di" d="M0 212H360"/><path class="kk-qiang" d="M52 92H308V212H52Z"/><path class="kk-nei" d="M82 104H278V212H82Z"/><g class="li"></g>' +
      '<g class="men zuo"><path d="M82 104H180V212H82Z"/><path class="xi" d="M92 114H170V202H92ZM131 114V202"/></g><g class="men you"><path d="M180 104H278V212H180Z"/><path class="xi" d="M190 114H268V202H190ZM229 114V202"/></g>' +
      '<g class="suo"><path class="huan" d="M170 156V147C170 133 190 133 190 147V156"/><rect x="163" y="155" width="34" height="27" rx="4"/><circle cx="180" cy="166" r="3"/><path class="k" d="M180 167V175"/></g><path class="lian" d="M82 124L278 196M278 124L82 196"/>' +
      '<path class="kk-ding" d="M28 92C60 84 82 66 94 42H266C278 66 300 84 332 92Z"/><path class="xi" d="M94 42H266M70 76H290M122 44L110 90M152 44L148 90M208 44L212 90M238 44L250 90"/>' +
      '<g class="bian" role="button" tabindex="0"><rect class="kk-hit" x="140" y="42" width="80" height="58"/><rect class="b" x="156" y="50" width="48" height="40" rx="4"/><text x="180" y="71"></text></g><g class="qi"></g><g class="chuang"></g><path class="kk-pan" d="M0 222H360V270H0Z"/><g class="tok"></g></svg></div><div class="gt-jie" aria-live="polite"></div>';
    var $ = function (q) { return el.querySelector(q); }, $$ = function (q) { return [].slice.call(el.querySelectorAll(q)); }, svg = $('svg');
    function toks() { return s.tab === 0 ? '未戌子卯' : s.tab === 1 ? RI : '辛己癸未'; }
    function fang(k) {
      dong = true;
      if (s.tab === 1) s.ri = k; else if (ba.CANG[k]) s.kai = s.kai === k ? '' : k; else s.tou = s.tou === k ? '' : k;
      draw();
    }
    function huan() { if (s.tab !== 1) return; dong = true; s.ku = KU[(KU.indexOf(s.ku) + 1) % 4]; draw(); }
    $('.bian').addEventListener('click', huan);
    $('.bian').addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); huan(); } });
    function build() {
      built = s.tab;
      $('.t').innerHTML = api.tabs(TI, s.tab, 'data-t');
      var T = toks(), w = s.tab === 1 ? 66 : 82;
      $('.tok').innerHTML = T.split('').map(function (k, i) {
        var zhi = !!ba.CANG[k];
        return '<g class="kk-tok gt-node wx-' + (G.GWX[k] || G.ZWX[k]) + '" data-k="' + k + '" role="button" tabindex="0" aria-label="' + k + '" transform="translate(' + (180 + (i - (T.length - 1) / 2) * w) + ' 246)"><rect class="kk-hit" x="' + -w / 2 + '" y="-23" width="' + w + '" height="46"/><g class="m"><g class="d">' + (zhi ? '<rect class="q" x="-18" y="-18" width="36" height="36" rx="6"/>' : '<circle class="q" r="19"/>') + '<text>' + k + '</text></g></g></g>';
      }).join('');
      $$('.kk-tok').forEach(function (g) {
        var k = g.dataset.k, m = g.querySelector('.m'), p0, far;
        function on() { return s.tab === 1 ? s.ri === k : s.kai === k || s.tou === k; }
        api.drag(g, {
          start: function (p) { p0 = p; far = 0; dong = true; svg.classList.remove('hint'); g.parentNode.appendChild(g); },
          move: function (p) { far = Math.max(far, Math.hypot(p.x - p0.x, p.y - p0.y)); m.setAttribute('transform', 'translate(' + (p.x - p0.x) + ' ' + (p.y - p0.y) + ')'); },
          end: function (p, e) { m.removeAttribute('transform'); if (e.type === 'pointercancel') return; if (far < 7 || p.y < 216 && !on()) fang(k); }
        });
        g.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); fang(k); } });
      });
    }
    function draw() {
      if (built !== s.tab) build();
      var o = kai(s), R = duan(s), gx = s.kai ? guan(s.ku, s.kai) : '';
      svg.classList.toggle('hint', !dong); svg.classList.toggle('kai', o); svg.classList.toggle('he', gx === '合'); svg.classList.toggle('huanku', s.tab === 1);
      $('.bian text').textContent = s.ku; $('.bian text').setAttribute('class', 'wx-土');
      $('.bian').setAttribute('aria-label', s.ku + '库' + (s.tab === 1 ? '，换一座' : ''));
      $('.li').innerHTML = CANG[s.ku].split('').map(function (g, i) { return bao(g, shi(s, g), 116 + i * 64, 150); }).join('');
      $('.qi').innerHTML = s.tou ? '<path class="gan" d="M180 42V4"/><g class="wx-' + G.GWX[s.tou] + '"><path class="mian" d="M180 4H236L226 20L236 36H180Z"/><text class="z" x="195" y="21">' + s.tou + '</text><text class="z2" x="215" y="21">' + LEI[shi(s, s.tou)] + '</text></g>' : '';
      $('.chuang').innerHTML = s.kai ? '<g class="wx-' + G.ZWX[s.kai] + '"><path class="jian' + (gx === '合' ? ' he' : gx ? '' : ' wu') + '" d="M322 158H292M292 158l8 -6M292 158l8 6"/><rect class="q" x="312" y="140" width="36" height="36" rx="6"/><text class="z" x="330" y="159">' + s.kai + '</text>' + (gx ? '<text class="gx" x="330" y="190">' + gx + '</text>' : '') + '</g>' : '';
      $$('.kk-tok').forEach(function (g) { var k = g.dataset.k, on = s.tab === 1 ? s.ri === k : s.kai === k || s.tou === k; g.classList.toggle(s.tab === 1 ? 'xuan' : 'yong', on); g.setAttribute('aria-pressed', on); });
      $('.gt-wen').textContent = ['丑库锁着。从下面拖一个地支去撞门，看哪个撞得开。', '换下面的日主，同一库东西就换了身份。点匾额可换一座库。', '拖一个天干插上屋顶，再拖「未」去撞门。'][s.tab];
      $('.gt-jie').innerHTML = '<b class="' + R[0] + '">' + R[1] + '</b>' + (R[4] ? '<span class="gt-tong">通用</span>' : '') + '<p>' + R[2] + '</p>';
      api.light(R[3]);
    }
    function dao(t) { s.tab = t; s.kai = s.tou = ''; s.ri = '甲'; s.ku = '丑'; }
    el.addEventListener('click', function (ev) { var t = ev.target.closest('[data-t]'); if (!t) return; dao(+t.dataset.t); dong = false; draw(); $('[data-t="' + s.tab + '"]').focus({ preventScroll: true }); });
    draw();
    return { go: function (v) { dao(v[0]); if (!v[0]) s.kai = v[1]; else if (v[0] === 1) { s.ri = v[1]; s.ku = v[2]; } else { s.tou = v[1]; s.kai = v[2]; } dong = true; draw(); } };
  }
  function test(ok, text) {
    KU.split('').forEach(function (k) {
      ok(text['124-001'].indexOf(k + '中有' + CANG[k] + '字') >= 0, k + '所藏'); ok(CANG[k].split('').sort().join() === ba.cang(k).sort().join(), k + '藏干');
      RI.split('').forEach(function (r) { var R = duan({ tab: 1, ri: r, ku: k, kai: '', tou: '' }); ok(R[1] && ju[R[3][0]], r + k); });
    });
    ok(guan('丑', '未') === '冲' && guan('丑', '戌') === '刑' && guan('丑', '子') === '合' && guan('丑', '卯') === '', '丑与四支');
    ok(duan({ tab: 0, ku: '丑', kai: '卯' })[1] === '推不动', '卯碰丑');
    ok(ba.shishen('甲', '癸') === '正印' && ba.shishen('甲', '辛') === '正官' && ba.shishen('甲', '己') === '正财', '甲日丑库');
    Object.keys(ju).forEach(function (k) { var g = ju[k].go, s = { tab: g[0], kai: g[0] ? g[0] === 2 ? g[2] : '' : g[1], ri: g[0] === 1 ? g[1] : '甲', ku: g[0] === 1 ? g[2] : '丑', tou: g[0] === 2 ? g[1] : '' }; ok(duan(s)[3].indexOf(k) >= 0, k + ' 去了不亮'); });
  }
  G.def('124', { zhi: '辰戌丑未是上锁的库，财官藏在里面，要冲开才用得上。', ju: ju, init: init, test: test });
})();
