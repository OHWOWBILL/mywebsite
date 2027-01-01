/* 083 六亲论 · 一张全家福。每个字是一位亲人，又克着另一位；多来一个，就看伤到谁。
   用书里的例：甲日。s = [题, 来的字]：0 男命 1 女命 2 父亲被克，谁来救 */
(function () {
  'use strict';
  var G = window.GJT, W = G.GWX;
  var ju = {
    fu:    { at: '083-001', q: '见甲寅字，克父及妾', go: [0, '甲'] },
    qi:    { at: '083-002', q: '分禄须伤主馈人', go: [0, '乙'] },
    qi2:   { at: '083-024', q: '逢并羊刃比劫重者，必克', go: [0, '乙'] },
    zi:    { at: '083-035', q: '柱中若见伤官气', go: [0, '丁'] },
    zi2:   { at: '083-001', q: '伤官食神多，难为子息', go: [0, '丁'] },
    mu:    { at: '083-001', q: '又伤癸水，克母之义明矣', go: [0, '己'] },
    mu2:   { at: '083-003', q: '正财克母偏财吉', go: [0, '己'] },
    xiong: { at: '083-001', q: '官煞多者，难为兄弟', go: [0, '庚'] },
    xiong2:{ at: '083-015', q: '甲见乙为弟，逢庚辛有克也', go: [0, '庚'] },
    nan:   { at: '083-027', q: '男与财星妻便是', go: [0, ''] },
    nanz:  { at: '083-032', q: '甲见庚为子，见辛为女', go: [0, ''] },
    nv:    { at: '083-001', q: '妇人命取六亲，与男命不同', go: [1, ''] },
    nvz:   { at: '083-001', q: '男取克干为嗣，女取干生为子', go: [1, ''] },
    fq:    { at: '083-024', q: '女人以官星为夫', go: [1, '丁'] },
    fq2:   { at: '083-026', q: '女犯伤官夫早离', go: [1, '丁'] },
    xiao:  { at: '083-037', q: '如逢偏印来相克', go: [1, '壬'] },
    xiao2: { at: '083-036', q: '女以食神为子息', go: [1, '壬'] },
    shuai: { at: '083-006', q: '财旺则父兴，财衰则父败', go: [2, ''] },
    jiu:   { at: '083-006', q: '如庚申字救，庶无大害', go: [2, '庚'] },
    zhu:   { at: '083-006', q: '更得两丁生助，事父之福无穷', go: [2, '丁'] },
    ju:    { at: '083-006', q: '若见甲寅或木局全，必主克父', go: [2, '寅'] }
  };
  /* 人：名、字、脚的位置、形；夫妻子女两套 */
  var TONG = { 父: ['戊', 140, 100, 'fu'], 母: ['癸', 222, 100, 'mu'], 兄弟: ['乙', 48, 216, 'nan'] };
  var JIA = [
    { 妻: ['己', 226, 216, 'nv'], 子: ['庚', 292, 216, 'tong'], 女: ['辛', 332, 216, 'ya'] },
    { 夫: ['辛', 226, 216, 'nan'], 子: ['丙', 292, 216, 'tong'], 女: ['丁', 332, 216, 'ya'] }
  ];
  /* 来的字落在哪（圈心），箭指向谁 */
  var LUO = { 父: [84, 54], 母: [278, 54], 兄弟: [94, 142], 妻: [180, 138], 夫: [180, 138], 子女: [312, 112], 子: [292, 112] };
  var T = [
    { t: '男命', w: '甲日男命的一家人。从下面拖一个字进去，看谁站不住。', zi: '甲乙丁己庚', r: {
      '': ['一家都在', 0, '妻的字是甲所克的，叫财；子女的字来克甲，叫官煞。', ['nan', 'nanz']],
      甲: ['伤到父亲', -1, '父是偏财戊土。又来一个甲，木克土，父先受伤。', ['fu'], '父'],
      乙: ['伤到妻', -1, '妻是正财己土。乙是劫财，专来夺她。', ['qi', 'qi2'], '妻'],
      丁: ['伤到子女', -1, '儿女是庚辛金。丁是伤官，火克金。', ['zi2', 'zi'], '子女'],
      己: ['伤到母亲', -1, '母是印，癸水。己是妻的字，多了就去克水。', ['mu', 'mu2'], '母'],
      庚: ['伤到兄弟', -1, '兄弟是乙木。庚是儿子的字，多了就去克木。', ['xiong', 'xiong2'], '兄弟'] } },
    { t: '女命', w: '换成女命，夫和子女的字都变了。再拖「丁」进去，看这回伤谁。', zi: '甲丁己庚壬', r: {
      '': ['夫看官，子看食伤', 0, '男命拿克我的当子女，女命拿我生的当子女。父母兄弟不变。', ['nvz', 'nv']],
      甲: ['伤到父亲', -1, '父母的看法男女一样，还是木克土。', ['fu'], '父'],
      丁: ['这回伤到夫', -1, '夫是正官辛金。同一个丁，男命伤子女，女命伤夫。', ['fq', 'fq2'], '夫'],
      己: ['伤到母亲', -1, '母仍是癸水，土来克它。', ['mu'], '母'],
      庚: ['伤到兄弟', -1, '兄弟仍是乙木，金来克它。', ['xiong'], '兄弟'],
      壬: ['伤到儿子', -1, '儿子是食神丙火。壬是偏印，水克火。', ['xiao2', 'xiao'], '子'] } },
    { t: '父亲有救没救', w: '甲正克着父亲戊土。拖一个字进去，看谁救得了他。', zi: '庚丁寅', r: {
      '': ['父亲受克', -1, '父就是偏财。这颗星旺，父就兴；它衰，父就败。', ['shuai']],
      庚: ['拦住了', 1, '庚金去克甲木。甲自顾不暇，父亲没有大碍。', ['jiu']],
      丁: ['父亲站稳了', 1, '丁火生戊土，给父亲添力。木也转去生火，不再专克土。<span class="gt-tong">后半句通用</span>', ['zhu']],
      寅: ['伤得更重', -1, '寅是甲的根，木一成党，土就顶不住。书里说不然也主疾病、不睦。', ['ju']] } }
  ];

  function p(d, f, x) { return '<path d="' + d + '" class="' + f + '"' + (x || '') + '/>'; }
  var TOU = {
    fu: p('M-13 -76H13V-86H8V-93H-8V-86H-13Z', 'yi') + p('M-6 -61Q0 -46 6 -61', 'xu'),
    mu: p('M-14 -66C-15 -86 15 -86 14 -66C10 -76 -10 -76 -14 -66Z', 'fa') + '<circle class="fa" cy="-87" r="6"/>' + p('M-12 -88H12', 'xi'),
    nan: p('M-13 -72C-12 -86 12 -86 13 -72Z', 'fa') + p('M-4 -82V-90H4V-82', 'fa'),
    nv: p('M-14 -62C-17 -86 17 -86 14 -62C12 -74 -6 -76 -14 -62Z', 'fa') + '<circle class="fa" cx="-10" cy="-83" r="5"/><circle class="fa" cx="10" cy="-83" r="5"/>',
    tong: p('M-5 -81Q0 -90 5 -81', 'xi'),
    ya: p('M-14 -68C-13 -84 13 -84 14 -68C6 -76 -6 -76 -14 -68Z', 'fa') + '<circle class="fa" cx="-15" cy="-74" r="5"/><circle class="fa" cx="15" cy="-74" r="5"/>'
  };
  function ren(ming, a, k, wo) {
    var xiao = a[3] === 'tong' || a[3] === 'ya', s = k || (xiao ? .66 : .96);
    return '<g class="ren wx-' + W[a[0]] + (wo ? ' wo' : '') + '" data-m="' + ming + '" transform="translate(' + a[1] + ' ' + a[2] + ')"><g class="shen"><g transform="scale(' + s + ')">' +
      p('M0 -56C-14 -56 -21 -50 -24 -38L-21 0H21L24 -38C21 -50 14 -56 0 -56Z', 'yi') + '<circle class="lian" cy="-67" r="13"/>' + TOU[a[3]] + p('M-4.500 -67h.1M4.500 -67h.1', 'yan') + p('M-4 -60.500Q0 -58 4 -60.500', 'xi zui') +
      '</g><text class="zi" y="' + (-27 * s).toFixed(1) + '">' + a[0] + '</text></g><text class="ming" y="12">' + ming + '</text></g>';
  }
  function deng(z, x, y, c) { return '<g class="lai wx-' + (W[z] || G.ZWX[z]) + ' ' + (c || '') + '" transform="translate(' + x + ' ' + y + ')"><g class="ru"><circle r="17"/><text>' + z + '</text></g></g>'; }
  function xian(x1, y1, x2, y2, kind, off) { return '<g class="ru">' + G.link({ x: x1, y: y1, r: 17 }, { x: x2, y: y2, r: 15 }, { kind: kind, off: off }) + '</g>'; }

  function jiating(t, z) {
    var o = '<path class="tai" d="M84 100H278V122H84Z"/><path class="xian" d="M84 100H278M0 216H360"/>', all = Object.assign({}, TONG, JIA[t]), who = (T[t].r[z] || [])[4];
    Object.keys(all).forEach(function (m) { o += ren(m, all[m]); });
    o += ren('我', ['甲', 138, 216, t ? 'nv' : 'nan'], 0, 1);
    if (who) {
      var l = LUO[who], to = who === '子女' ? [[294, 166], [330, 166]] : who === '子' ? [[292, 166]] : [[all[who][1], all[who][2] - 40]];
      o += to.map(function (q) { return xian(l[0], l[1], q[0], q[1], 'ke'); }).join('') + deng(z, l[0], l[1]);
    }
    return o;
  }
  function fuqin(z) {
    var F = { x: 262, y: 130, r: 24 }, o = '<path class="xian" d="M0 216H360"/>' + ren('父', ['戊', 262, 212, 'fu'], 1.7);
    if (z === '庚') o += deng('甲', 146, 130, 'dan') + deng('庚', 56, 130) + xian(56, 130, 146, 130, 'ke') + xian(146, 130, F.x - 20, F.y, 'ke', 1);
    else if (z === '丁') o += deng('甲', 62, 130) + deng('丁', 152, 78) + xian(62, 130, 152, 78, 'sheng') + xian(152, 78, F.x - 18, F.y - 4, 'sheng');
    else o += deng('甲', z ? 120 : 110, z ? 96 : 130) + xian(z ? 120 : 110, z ? 96 : 130, F.x - 20, F.y - (z ? 6 : 0), 'ke') + (z ? deng('寅', 110, 168) + xian(110, 168, F.x - 20, F.y + 10, 'ke') : '');
    return o;
  }

  function init(el, api) {
    var s = [0, ''], built = -1, moved = false;
    el.innerHTML = '<div class="t-tabs"></div><p class="gt-wen"></p><div class="gt-stage"></div><div class="gt-jie" aria-live="polite"></div>';
    var $ = function (q) { return el.querySelector(q); }, $$ = function (q) { return [].slice.call(el.querySelectorAll(q)); };
    function set(z) { moved = true; if (z !== s[1]) { s[1] = z; draw(); } }
    function build() {
      var t = T[s[0]], n = t.zi.length, d = n > 3 ? 66 : 92;
      built = s[0];
      $('.t-tabs').innerHTML = api.tabs(T.map(function (x) { return x.t; }), s[0], 'data-t');
      $('.gt-wen').textContent = t.w;
      $('.gt-stage').innerHTML = '<svg viewBox="0 0 360 296" role="group" aria-label="全家福">' + G.DEFS + '<path class="di" d="M0 238H360V284Q360 296 348 296H12Q0 296 0 284Z"/><g class="jing"></g>' +
        t.zi.split('').map(function (z, i) { return '<g class="zk wx-' + (W[z] || G.ZWX[z]) + '" data-z="' + z + '" role="button" tabindex="0" aria-label="来一个' + z + '" transform="translate(' + (180 + (i - (n - 1) / 2) * d) + ' 267)"><g class="tuo"><g class="dou"><circle class="hit" r="27"/><circle class="q" r="18"/><text>' + z + '</text></g></g></g>'; }).join('') + '</svg>';
      if (!moved) $('svg').classList.add('hint');
      $$('.zk').forEach(function (g) {
        var z = g.getAttribute('data-z'), tuo = g.querySelector('.tuo'), p0, far;
        api.drag(g, {
          start: function (q) { p0 = q; far = 0; moved = true; $('svg').classList.remove('hint'); g.classList.add('na'); g.parentNode.appendChild(g); },
          move: function (q) { var x = q.x - p0.x, y = q.y - p0.y; far = Math.max(far, Math.abs(x) + Math.abs(y)); tuo.setAttribute('transform', 'translate(' + x.toFixed(1) + ' ' + y.toFixed(1) + ')'); },
          end: function (q, e) { g.classList.remove('na'); tuo.removeAttribute('transform'); if (e.type === 'pointercancel') return; if (far < 7) set(s[1] === z ? '' : z); else if (q.y < 232) set(z); }
        });
        g.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); set(s[1] === z ? '' : z); } });
      });
    }
    function draw() {
      if (built !== s[0]) build();
      var R = T[s[0]].r[s[1]], who = R[4] || (s[0] === 2 && R[1] < 0 ? '父' : '');
      $('.jing').innerHTML = s[0] === 2 ? fuqin(s[1]) : jiating(s[0], s[1]);
      $('.jing').getBoundingClientRect();
      $$('.ren').forEach(function (g) { var m = g.getAttribute('data-m'); if (who && who.indexOf(m) >= 0) g.classList.add('shang'); });
      $$('.zk').forEach(function (g) { var on = g.getAttribute('data-z') === s[1]; g.classList.toggle('on', on); g.setAttribute('aria-pressed', on); });
      $('.gt-jie').innerHTML = '<b class="' + (R[1] > 0 ? 'good' : R[1] < 0 ? 'bad' : '') + '">' + R[0] + '</b><p>' + R[2] + '</p>';
      api.light(R[3]);
    }
    el.addEventListener('click', function (ev) { var t = ev.target.closest('[data-t]'); if (t) { var i = +t.dataset.t; s = [i, '']; draw(); $('[data-t="' + i + '"]').focus({ preventScroll: true }); } });
    draw();
    return { go: function (v) { moved = true; s = v.slice(); draw(); $('svg').classList.remove('hint'); } };
  }
  function test(ok) {
    T.forEach(function (t, i) {
      ok(t.zi.split('').every(function (z) { return t.r[z]; }), i + ' 缺字');
      Object.keys(t.r).forEach(function (z) {
        var R = t.r[z]; ok(R[3].every(function (k) { return ju[k]; }), i + z + ' 无句');
        if (!R[4]) return;
        var all = Object.assign({}, TONG, JIA[i]);
        (R[4] === '子女' ? ['子', '女'] : [R[4]]).forEach(function (m) { ok(G.KE[W[z]] === W[all[m][0]], i + z + ' 不克' + m); });
      });
    });
    ok(G.KE[W['庚']] === '木' && G.SHENG[W['丁']] === W['戊'], '救父');
    Object.keys(ju).forEach(function (k) { var R = T[ju[k].go[0]].r[ju[k].go[1]]; ok(R && R[3].indexOf(k) >= 0, k + ' 去处不点亮'); });
  }
  G.def('083', { zhi: '一个字是一位亲人，多来一个，就伤到另一位。', ju: ju, init: init, test: test });
})();
