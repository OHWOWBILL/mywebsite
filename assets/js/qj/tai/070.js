// kit: pan
/* 070 论男命女命僧道十二宫定位 · 同一圈宫，三种叫法 */
(function () {
  'use strict';
  var G = window.GJT, Z = G.ZHI, X = G.xing, MING = '卯';
  var REN = {
    男: ['命宫', '财帛', '兄弟', '田宅', '男女', '奴仆', '妻妾', '疾厄', '迁移', '官禄', '福德', '相貌'],
    女: ['命宫', '妆奁', '姊妹妯娌', '父母', '子息', '婢奴', '夫主', '疾厄', '闺门', '衣禄', '福德', '相貌'],
    僧道: ['命宫', '衣钵', '徒弟', '本师', '小师', '人缘', '道情', '疾厄', '游行', '师号', '福德', '相貌']
  };
  var WEN = ['自己这个人', '手里有什么', '平辈的人', '根基从哪里来', '下一辈的人', '身边帮忙的人', '一生与谁相对', '身上的病痛', '出门与内外', '名位与供养', '享得到的福', '外面看去的样子'];
  var SHU = '一二三四五六七八九十'.split('').concat('十一', '十二');
  var ju = {
    nan: { at: '070-002', q: '二财帛，三兄弟，四田宅', go: { k: '男', i: 1 } },
    nv: { at: '070-004', q: '二妆奁，三姊妹妯娌，四父母', go: { k: '女', i: 1 } },
    seng: { at: '070-006', q: '二衣钵，三徒弟，四本师', go: { k: '僧道', i: 1 } }
  };
  function tong(i) { return REN.男[i] === REN.女[i] && REN.女[i] === REN.僧道[i]; }
  function init(el, api) {
    var k = '男', i = 1;
    el.innerHTML = '<p class="gt-wen">点盘心换一种人，看「财帛」改叫什么。</p><div></div><div class="gt-jie" aria-live="polite"></div>';
    var P = api.pan(el.children[1], { stars: {}, tap: 'gong', onTap: function (e) { i = X.REN.indexOf(X.renAt(MING, e.gong)); draw(); } }), jie = el.children[2];
    P.svg.classList.add('sf');
    P.top.innerHTML = '<g class="mz">' + X.REN.map(function (n, j) { return '<text></text>'; }).join('') + '</g>' + Object.keys(REN).map(function (n, j) {
      return '<g class="sfx" data-k="' + n + '" role="button" tabindex="0" aria-label="' + n + '命" transform="translate(' + (j - 1) * 50 + ' 0)"><circle r="24"/><text>' + n + '</text></g>';
    }).join('');
    function draw() {
      var m = {}, z = X.renGong(MING, X.REN[i]); m[z] = 'at'; P.mark(m);
      [].forEach.call(P.svg.querySelectorAll('.mz text'), function (t, j) {
        var p = P.xy(X.renGong(MING, X.REN[j]), 106), n = REN[k][j];
        t.setAttribute('class', (j === i ? 'now ' : '') + (k !== '男' && !tong(j) ? 'huan' : ''));
        t.innerHTML = n.length > 2 ? '<tspan x="' + p.x.toFixed(1) + '" y="' + (p.y - 8).toFixed(1) + '">' + n.slice(0, 2) + '</tspan><tspan x="' + p.x.toFixed(1) + '" y="' + (p.y + 8).toFixed(1) + '">' + n.slice(2) + '</tspan>' : '<tspan x="' + p.x.toFixed(1) + '" y="' + p.y.toFixed(1) + '">' + n + '</tspan>';
      });
      [].forEach.call(P.svg.querySelectorAll('.sfx'), function (g) { g.classList.toggle('on', g.dataset.k === k); g.setAttribute('aria-pressed', g.dataset.k === k); });
      jie.innerHTML = '<b>' + REN[k][i] + '</b><p>' + (tong(i) ? '第' + SHU[i] + '宫，三种人都叫' + REN[k][i] + '。命宫、疾厄、福德、相貌这四宫不换名。' : '第' + SHU[i] + '宫，男命叫' + REN.男[i] + '，女命叫' + REN.女[i] + '，僧道叫' + REN.僧道[i] + '。问的都是' + WEN[i] + '。<span class="gt-tong">通用</span>') + '</p>';
      api.light([{ 男: 'nan', 女: 'nv', 僧道: 'seng' }[k]]);
    }
    function huan(e) { var g = e.target.closest('.sfx'); if (!g) return; P.svg.classList.add('dong'); k = g.dataset.k; draw(); }
    P.svg.addEventListener('click', huan);
    P.svg.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { if (e.target.closest('.sfx')) e.preventDefault(); huan(e); } });
    draw();
    return { go: function (v) { k = v.k; i = v.i; draw(); } };
  }
  function test(ok, text) {
    [['男', '070-002'], ['女', '070-004'], ['僧道', '070-006']].forEach(function (a) { REN[a[0]].forEach(function (n, i) { ok(text[a[1]].indexOf(SHU[i] + n) >= 0, a[0] + n); }); });
    ok(REN.男.join() === X.REN.join(), '与星盘宫名同序');
    ok(REN.男.filter(function (n, i) { return tong(i); }).join('') === '命宫疾厄福德相貌', '四宫不换');
  }
  G.def('070', { zhi: '宫还是那十二宫，问的人不同，名字跟着换。', ju: ju, init: init, test: test });
})();
