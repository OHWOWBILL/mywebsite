/* 089 论运化气／化气十段锦／神趣八法 · 中间一对天干合着，外圈是月、或来敲门的字。化成了两颗并作一颗，搅散了又裂成两颗。
   s = [题, 哪一对 0–4, 外圈拖到的那一格 '']：题 0 月令，1 谁来敲门，2 争合，3 从象 */
(function () {
  'use strict';
  var G = window.GJT, GAN = G.GAN, ZHI = G.ZHI, GWX = G.GWX, ZWX = G.ZWX;
  /* 五合：化神、给化的月（生旺库临官）、十段锦里所用的日干、月上起的干 */
  var HE = [['甲', '己', '土', '辰戌丑未', '甲'], ['乙', '庚', '金', '巳申酉丑', '乙'], ['丙', '辛', '水', '申亥子辰', '辛'], ['丁', '壬', '木', '亥寅卯未', '壬'], ['戊', '癸', '火', '寅巳戌申', '戊']];
  var LONG = '戊庚壬甲丙';                                                    // 甲己起丙寅，数到辰是戊；余仿此
  /* 十段锦：日干 → 来的字 → [吉凶, 结论] */
  var DUAN = {
    甲: { 乙: [0, '妻财暗损'], 丁: [0, '衣禄成空'], 辛: [1, '贵显高门'], 戊: [1, '家殷大富'], 癸: [1, '平生发福'], 壬: [0, '一世飘蓬'], 庚: [0, '家徒四壁'], 丙: [1, '禄享千钟'] },
    乙: { 丙: [0, '处境蹇难'], 壬: [1, '荣华'], 丁: [1, '春花笑日'], 辛: [0, '秋草逢霜'], 己: [1, '满堂金玉'], 甲: [1, '麻麦盈仓'], 戊: [0, '日日劳神'], 癸: [0, '时时费力'] },
    辛: { 戊: [1, '最宜见到'], 庚: [1, '一生喜逢'], 己: [0, '难得发福'], 壬: [0, '难得成名'], 癸: [1, '困而不困'], 甲: [0, '荣而不荣'], 乙: [1, '富贵荣华'], 丁: [0, '伤残穷迫'] },
    壬: { 甲: [1, '多招仆马'], 辛: [1, '广置田庄'], 丙: [1, '英雄豪杰'], 癸: [0, '辛苦经商'], 己: [1, '佩印乘轩'], 戊: [0, '飘蓬落泊'], 庚: [0, '皓首无成'], 乙: [0, '青年不遇'] },
    戊: { 乙: [1, '终能显达'], 壬: [1, '亦自丰隆'], 丁: [1, '众禄拱持'], 甲: [0, '六亲不睦'], 丙: [0, '难寻福禄'], 庚: [1, '易见亨通'], 己: [0, '妻子有损'], 辛: [0, '谋事艰难'] }
  };
  var ju = {
    fang: { at: '089-001', q: '月令生旺，养库临官之地方化', go: [0, 0, '未'] },
    long: { at: '089-001', q: '逢龙即化，变作龙飞在天', go: [0, 0, '辰'] },
    bu:   { at: '089-001', q: '太过不及，皆不能化', go: [0, 0, '卯'] },
    wu:   { at: '089-001', q: '但戊癸化火，南不化午，北不化子', go: [0, 4, '午'] },
    shen: { at: '089-001', q: '寅申乃少阳火，乃化', go: [0, 4, '申'] },
    sg:   { at: '089-010', q: '戊癸南方火焰高，胜光时上显英豪', go: [0, 4, '午'] },
    jin:  { at: '089-022', q: '乙庚金局旺于酉', go: [0, 1, '酉'] },
    dm:   { at: '089-014', q: '丁壬化木喜逢寅，盖世文章迈等伦', go: [0, 3, '寅'] },
    bx:   { at: '089-020', q: '丙辛化合喜逢申，翰苑英蜚气象新', go: [0, 2, '申'] },
    j0:   { at: '089-034', q: '遇乙兮，妻财暗损。逢丁兮，衣禄成空。贵显高门，盖得辛金之力', go: [1, 0, '辛'] },
    j0b:  { at: '089-034', q: '月遇庚金，家徒四壁。时逢丙火，禄享千钟', go: [1, 0, '庚'] },
    j0c:  { at: '089-034', q: '见癸兮，平生发福，逢壬兮，一世飘蓬', go: [1, 0, '壬'] },
    j0d:  { at: '089-034', q: '家殷大富，皆因戊土之功', go: [1, 0, '戊'] },
    ss:   { at: '089-035', q: '甲遇乙劫财，丁盗气，辛官贵，戊偏财', go: [1, 0, '乙'] },
    j1:   { at: '089-037', q: '蹇难兮，生逢丙位，荣华兮，长在壬乡', go: [1, 1, '丙'] },
    j1b:  { at: '089-037', q: '丁火当权，似春花之笑日，辛金持世，若秋草之逢霜', go: [1, 1, '辛'] },
    j1c:  { at: '089-037', q: '最喜己临，满堂金玉。偏宜甲向，麻麦盈仓', go: [1, 1, '己'] },
    j1d:  { at: '089-037', q: '日日劳神，盖为勾陈作乱，时时费力，只因玄武为殃', go: [1, 1, '戊'] },
    j2:   { at: '089-042', q: '四柱最宜见戊，一生只喜逢庚', go: [1, 2, '戊'] },
    j2b:  { at: '089-042', q: '见己兮，何年发福，逢壬兮，何日成名', go: [1, 2, '己'] },
    j2c:  { at: '089-042', q: '癸水旺兮，纵困而不困。甲木旺兮，虽荣而不荣', go: [1, 2, '甲'] },
    j2d:  { at: '089-042', q: '富贵荣华，重重见乙。伤残穷迫，叠叠逢丁', go: [1, 2, '丁'] },
    j3:   { at: '089-046', q: '遇甲兮，多招仆马，逢辛兮，广置田庄', go: [1, 3, '甲'] },
    j3b:  { at: '089-046', q: '丙火相逢，乃英雄之豪杰。癸水相会，为辛苦之经商', go: [1, 3, '癸'] },
    j3c:  { at: '089-046', q: '佩印乘轩，己临官位。飘蓬落泊，戊带煞伤', go: [1, 3, '戊'] },
    j3d:  { at: '089-046', q: '皓首无成，皆为庚金乘旺。青年不遇，盖因乙木为殃', go: [1, 3, '庚'] },
    j4:   { at: '089-048', q: '见乙兮，终能显达，逢壬兮，亦自丰隆', go: [1, 4, '乙'] },
    j4b:  { at: '089-048', q: '众禄拱持，喜丁临于巳位。六亲不睦，缘甲旺于寅宫', go: [1, 4, '甲'] },
    j4c:  { at: '089-048', q: '丙火炎炎，难寻福禄。庚金耿耿，易见亨通', go: [1, 4, '丙'] },
    j4d:  { at: '089-048', q: '妻子损兮，皆因己旺，谋为描兮，盖为辛难', go: [1, 4, '己'] },
    huo:  { at: '089-056', q: '谓之甲己化土，喜行火运', go: [2, 0, '火'] },
    mu:   { at: '089-056', q: '如逢甲乙木生旺运。化不成，反为不吉', go: [2, 0, '木'] },
    zheng: { at: '089-056', q: '八字中露出三甲字，谓之争合', go: [2, 0, '甲'] },
    du:   { at: '089-056', q: '有二个乙字露出，谓妒合，为破格不成', go: [2, 0, '乙'] },
    xian: { at: '089-064', q: '看八字，先明从化为本。从化不成，方论财官', go: [3, 0, ''] },
    cj:   { at: '089-055', q: '甲乙日主无根。地支全金，谓之从金', go: [3, 0, '金'] },
    ct:   { at: '089-055', q: '四柱全土，谓之从土。四柱全水，谓之从水', go: [3, 0, '土'] },
    gen:  { at: '089-055', q: '或天干有甲己字，或有根者不吉', go: [3, 0, '根'] }
  };
  var TI = [
    { t: '月令', w: function (h) { return h[0] + h[1] + '已经合上。拖外圈的月，看转到哪几个月它们真化成' + h[2] + '。'; }, qi: '卯' },
    { t: '化后怕谁', w: function (h) { return h[0] + h[1] + '化成了' + h[2] + '。把外圈的字拖进中间，看谁帮它、谁搅散它。'; }, qi: '' },
    { t: '争合', w: function () { return '甲己化土怕人插手。把四样东西轮流拖进中间。'; }, qi: '', wai: { 甲: '多两甲', 乙: '两个乙', 火: '行火运', 木: '行木运' } },
    { t: '从象', w: function () { return '中间一个乙木，孤身没有根。把四周换成一种气，看它跟不跟着走。'; }, qi: '', wai: { 金: '支全金', 土: '全是土', 水: '全是水', 根: '留条根' } }
  ];
  function wai(s) { return s[0] === 0 ? ZHI.split('') : s[0] === 1 ? GAN.split('').filter(function (g) { return HE[s[1]].indexOf(g) > 1 || HE[s[1]].slice(0, 2).indexOf(g) < 0; }) : Object.keys(TI[s[0]].wai); }

  /* 局 → { m: he 合着 | hua 化成 | san 搅散 | du 独 | cong 从, wx 化神, c, b, p, j, tong } */
  function duan(s) {
    var h = HE[s[1]], k = s[2], n = h[0] + h[1];
    if (s[0] === 0) {
      var w = ZWX[k], R = { m: 'hua', wx: h[2], c: 'good', b: '真化成' + h[2] };
      if (s[1] === 4 && k === '午') return { m: 'liang', wx: '火', c: '', b: '书里两说', p: '前一段说午是君火，不化；后一首歌又说逢午火焰高，正显英豪。', j: ['wu', 'sg'] };
      if (k === '辰') { R.p = n + '从寅月起干，数到辰月正是' + LONG[s[1]] + '，' + h[2] + '自己露了头。五对到辰月都能化。'; R.j = ['long']; return R; }
      if (s[1] === 4 && k === '申') { R.p = '申本来是金，书里却说寅申属少阳火，也给化。'; R.j = ['shen']; return R; }
      if (h[3].indexOf(k) >= 0) { R.p = k + '月正是' + h[2] + '得力的时候，月令肯给，两个字才放下自己。'; R.j = [s[1] === 1 && k === '酉' ? 'jin' : s[1] === 3 && k === '寅' ? 'dm' : s[1] === 2 && k === '申' ? 'bx' : 'fang']; return R; }
      if (s[1] === 4 && k === '子') return { m: 'he', c: '', b: '合而不化', p: '子月水正旺，火起不来。手拉着，还是一个戊、一个癸。', j: ['wu'] };
      return { m: 'he', c: '', b: '合而不化', p: k + '月是' + w + '的时令，' + h[2] + (G.SHENG[w] === h[2] ? '只得它生，还没有当令。' : '不得力。') + '手拉着，还是一个' + h[0] + '、一个' + h[1] + '。', j: ['bu'] };
    }
    if (s[0] === 1) {
      if (!k) return { m: 'hua', wx: h[2], c: '', b: '已化成' + h[2], p: '化成以后还不算完，要看四柱里另外来了谁。', j: ['ss'] };
      var r = h[4], d = DUAN[r][k], ss = shishen(r, k), key = Object.keys(ju).filter(function (x) { return ju[x].at === ['089-034', '089-037', '089-042', '089-046', '089-048'][s[1]] && has(ju[x].q, k); })[0];
      return { m: d[0] ? 'hua' : 'san', wx: h[2], c: d[0] ? 'good' : 'bad', b: d[1], p: '来的是' + k + '。' + (s[1] ? '按' : '书里虽说化了土，仍按') + '日主' + r + '来比，' + k + '是它的' + ss + '。', tong: s[1] ? 1 : 0, j: [key] };
    }
    if (s[0] === 2) return {
      '': { m: 'hua', wx: '土', c: '', b: '一甲配一己', p: '一对一，合得专心，又生在土月，才化得成。', j: ['huo'] },
      甲: { m: 'san', wx: '土', c: 'bad', b: '争合，破了', p: '三个甲抢一个己，谁也合不牢。', j: ['zheng'] },
      乙: { m: 'san', wx: '土', c: 'bad', b: '妒合，破了', p: '乙是克己的木，在旁边搅着，化局也就破了。', j: ['du'] },
      火: { m: 'hua', wx: '土', c: 'good', b: '火来生土', p: '化出来的是土，就喜欢生土的火。', j: ['huo'] },
      木: { m: 'san', wx: '土', c: 'bad', b: '又变回木', p: '木运一旺，来克土，甲也想起自己是木，化不成了。', j: ['mu'] }
    }[k];
    return {
      '': { m: 'du', c: '', b: '先问从不从', p: '看八字先看从不从、化不化。这两样都不成，才轮到财官。', j: ['xian'] },
      金: { m: 'cong', wx: '金', c: 'good', b: '从金', p: '四面都是金，自己又没有根，索性跟着金走。', j: ['cj'] },
      土: { m: 'cong', wx: '土', c: 'good', b: '从土', p: '四面都是土，就跟着土走。带秀气的才吉。', j: ['ct'] },
      水: { m: 'cong', wx: '水', c: 'good', b: '从水', p: '四面都是水，就跟着水走。带秀气的才吉。', j: ['ct'] },
      根: { m: 'gen', wx: '金', c: 'bad', b: '从不成', p: '还有一条根，就舍不得自己。走也走不开，顶又顶不住。', j: ['gen'] }
    }[k];
  }
  var ALIAS = { 戊: '勾陈', 癸: '玄武' };
  function has(q, k) { return q.indexOf(k) >= 0 || (ALIAS[k] && q.indexOf(ALIAS[k]) >= 0); }
  function shishen(r, k) {
    var a = GWX[r], b = GWX[k], t = (GAN.indexOf(r) - GAN.indexOf(k)) % 2 === 0;
    return b === a ? (t ? '比肩' : '劫财') : G.SHENG[a] === b ? (t ? '食神' : '伤官') : G.KE[a] === b ? (t ? '偏财' : '正财') : G.KE[b] === a ? (t ? '七煞' : '正官') : (t ? '偏印' : '正印');
  }

  var CX = 180, CY = 118, R0 = 94;
  function init(el, api) {
    var s = [0, 0, '卯'], built = '', svg, moved = false;
    el.innerHTML = '<div class="t-tabs"></div><p class="gt-wen"></p><div class="gt-stage"></div><div class="gt-jie" aria-live="polite"></div>';
    function $(q) { return el.querySelector(q); }
    function pos(i, n) { var a = s[0] === 0 ? (90 + i * 30) : s[0] === 1 ? (-90 + 22.5 + i * 45) : [-155, -25, 155, 25][i]; a *= Math.PI / 180; return [CX + (s[0] > 1 ? 122 : R0) * Math.cos(a), CY + (s[0] > 1 ? 104 : R0) * Math.sin(a)]; }
    function build() {
      var L = wai(s), t = TI[s[0]];
      built = s[0] + '-' + s[1];
      $('.t-tabs').innerHTML = api.tabs(TI.map(function (t) { return t.t; }), s[0], 'data-j');
      $('.gt-stage').innerHTML = '<svg class="t' + s[0] + (moved ? '' : ' hint') + '" viewBox="0 ' + (s[0] > 1 ? -12 : 5) + ' 360 262" role="group" aria-label="中间一对天干，外圈可拖">' +
        (s[0] < 2 ? '<circle class="quan" cx="' + CX + '" cy="' + CY + '" r="' + R0 + '"/>' : '') +
        '<circle class="men" cx="' + CX + '" cy="' + CY + '" r="58"/>' +
        '<g transform="translate(' + CX + ' ' + CY + ')"><g class="xin"><g class="ke l"><circle r="31"/><text></text></g><g class="ke r"><circle r="31"/><text></text></g><g class="shou"><path d="M-7 0H7"/></g><g class="cheng"><circle r="48"/><text></text></g><g class="genxian"><path d="M0 31C-2 44 -12 48 -18 60M0 31C2 46 12 50 16 62M0 38V58"/></g></g></g>' +
        L.map(function (k, i) {
          var p = pos(i), wx = s[0] === 0 ? '' : GWX[k] || (k === '根' ? '木' : k);
          return '<g class="wai" data-k="' + k + '" transform="translate(' + p[0].toFixed(1) + ' ' + p[1].toFixed(1) + ')"><g class="tok wx-' + wx + '" role="button" tabindex="0" aria-label="' + (t.wai ? t.wai[k] : k + (s[0] ? '来了' : '月')) + '"><circle class="hit" r="' + (s[0] ? 30 : 23) + '"/><g class="dou">' + (t.wai ? '<rect class="pai" x="-36" y="-19" width="72" height="38" rx="6"/>' : s[0] ? '<circle class="pai" r="18"/>' : '') + '<text>' + (t.wai ? t.wai[k] : k) + '</text></g></g></g>';
        }).join('') +
        (s[0] === 0 ? '<g class="yue"><g class="dou"><circle class="hit" r="26"/><circle class="q" r="20"/><text></text></g></g>' : '') +
        (s[0] < 2 ? HE.map(function (h, i) { return '<g class="dui' + (i === s[1] ? ' on' : '') + '" data-h="' + i + '" role="button" tabindex="0" aria-label="换成' + h[0] + h[1] + '" transform="translate(' + (44 + i * 68) + ' 250)"><rect class="hit" x="-33" y="-20" width="66" height="40"/><text>' + h[0] + h[1] + '</text><path d="M-16 14H16"/></g>'; }).join('') : '') + '</svg>';
      svg = $('svg');
      if (s[0] === 0) {
        var A = function (p) { var a = Math.atan2(p.y - CY, p.x - CX) * 180 / Math.PI; return ZHI[(Math.round((a - 90) / 30) + 24) % 12]; };
        var on = { start: function (p) { var d = Math.hypot(p.x - CX, p.y - CY); if (d < 62 || d > 126) return false; touch(); set(A(p)); }, move: function (p) { set(A(p)); } };
        api.drag(svg, on);
      } else [].forEach.call(svg.querySelectorAll('.wai'), dragTok);
    }
    function touch() { moved = true; svg.classList.remove('hint'); }
    function dragTok(w) {
      var g = w.querySelector('.tok'), k = w.getAttribute('data-k'), p0, far, q = pos(wai(s).indexOf(k));
      api.drag(g, {
        start: function (p) { p0 = p; far = 0; touch(); w.parentNode.appendChild(w); g.classList.add('na'); },
        move: function (p) { far = Math.max(far, Math.hypot(p.x - p0.x, p.y - p0.y)); var c = s[2] === k ? home(k) : [0, 0]; if (far > 5) { g.style.transform = 'translate(' + (c[0] + p.x - p0.x) + 'px,' + (c[1] + p.y - p0.y) + 'px)'; svg.classList.toggle('jin', Math.hypot(p.x - CX, p.y - CY) < 74); } },
        end: function (p, e) {
          g.classList.remove('na'); svg.classList.remove('jin');
          if (e.type !== 'pointercancel') { var d = Math.hypot(p.x - CX, p.y - CY); s[2] = far <= 5 ? (s[2] === k ? '' : k) : d < 74 ? k : s[2] === k ? '' : s[2]; }
          draw();
        }
      });
      g.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); touch(); set(s[2] === k ? '' : k); } });
    }
    /* 进到中间时停在两颗上方 */
    function home(k) { var p = pos(wai(s).indexOf(k)), y = s[0] === 1 ? 54 : 50; return [(CX - p[0]), CY - y - p[1]]; }
    function set(k) { if (k !== s[2]) { s[2] = k; draw(); } }
    function draw() {
      if (built !== s[0] + '-' + s[1]) { build(); svg.getBoundingClientRect(); }
      var R = duan(s), h = HE[s[1]], x = $('.xin');
      $('.gt-wen').textContent = TI[s[0]].w(h);
      x.setAttribute('class', 'xin is-' + R.m);
      var one = s[0] === 3, l = one ? '乙' : h[0];
      $('.l').setAttribute('class', 'ke l wx-' + GWX[l]); $('.l text').textContent = l;
      $('.r').setAttribute('class', 'ke r wx-' + GWX[h[1]]); $('.r text').textContent = one ? '' : h[1];
      $('.cheng').setAttribute('class', 'cheng wx-' + (R.wx || '')); if (R.wx) $('.cheng text').textContent = R.wx;
      $('.men').setAttribute('class', 'men wx-' + (one && R.wx || '') + (one && R.wx ? ' on' : ''));
      [].forEach.call(svg.querySelectorAll('.wai'), function (w) { var k = w.getAttribute('data-k'), on = k === s[2], g = w.querySelector('.tok'); w.classList.toggle('on', on); if (s[0]) { var c = on ? home(k) : [0, 0]; g.style.transform = 'translate(' + c[0].toFixed(1) + 'px,' + c[1].toFixed(1) + 'px)'; g.setAttribute('aria-pressed', on); if (on) w.parentNode.appendChild(w); } w.classList.toggle('hao', on && R.c === 'good'); w.classList.toggle('huai', on && R.c === 'bad'); });
      if (s[0] === 0) { var p = pos(ZHI.indexOf(s[2])); $('.yue').style.transform = 'translate(' + p[0].toFixed(1) + 'px,' + p[1].toFixed(1) + 'px)'; $('.yue text').textContent = s[2]; $('.yue').classList.toggle('hao', R.m === 'hua'); }
      $('.gt-jie').innerHTML = '<b class="' + R.c + '">' + R.b + '</b>' + (R.tong ? '<span class="gt-tong">通用</span>' : '') + '<p>' + R.p + '</p>';
      api.light(R.j);
    }
    function pick(ev) {
      var j = ev.target.closest('[data-j]'), h = ev.target.closest('[data-h]'), w = s[0] === 0 && ev.type === 'keydown' && ev.target.closest('.wai');
      if (j) { s = [+j.getAttribute('data-j'), 0, TI[+j.getAttribute('data-j')].qi]; draw(); }
      else if (h) { touch(); s = [s[0], +h.getAttribute('data-h'), s[0] === 0 ? s[2] : '']; draw(); }
      else if (w) set(w.getAttribute('data-k'));
      else return false;
      return true;
    }
    el.addEventListener('click', pick);
    el.addEventListener('keydown', function (e) { if ((e.key === 'Enter' || e.key === ' ') && e.target.closest('svg') && pick(e)) e.preventDefault(); });
    draw();
    return { go: function (v) { moved = true; s = v.slice(); draw(); svg.classList.remove('hint'); } };
  }
  function test(ok) {
    HE.forEach(function (h, i) {
      ok(Math.abs(GAN.indexOf(h[0]) - GAN.indexOf(h[1])) === 5, h[0] + h[1] + ' 五合');
      ok(GWX[LONG[i]] === h[2] && GAN[(GAN.indexOf('丙') + i * 2 + 2) % 10] === LONG[i], '逢龙 ' + h[2]);
      wai([1, i, '']).forEach(function (k) { ok(DUAN[h[4]][k], h[4] + ' 遇 ' + k + ' 缺'); var R = duan([1, i, k]); ok(R.j[0], h[4] + k + ' 无句'); });
      ok(wai([1, i, '']).length === 8, '八个来客');
      ZHI.split('').forEach(function (z) { ok(duan([0, i, z]).p, i + z); });
    });
    ok(shishen('甲', '乙') === '劫财' && shishen('甲', '辛') === '正官' && shishen('甲', '戊') === '偏财' && shishen('甲', '丙') === '食神' && shishen('甲', '癸') === '正印', '与 035 段注相合');
    [2, 3].forEach(function (t) { [''].concat(wai([t, 0, ''])).forEach(function (k) { ok(duan([t, 0, k]).j.every(function (x) { return ju[x]; }), t + k); }); });
    Object.keys(ju).forEach(function (k) { if (k === 'ss') return; ok(duan(ju[k].go).j.indexOf(k) >= 0, k + ' 去处不点亮本句'); });
  }
  ju.ss.go = [1, 0, ''];
  G.def('089', { zhi: '合上只是开头，月令肯给才化得成，化后还怕人来搅。', ju: ju, init: init, test: test });
})();
