/* 047 命理何知经 · 一所宅子
   倒着用：先有想问的事，再找管它的那一处，看谁进来。门外的路是迁移，堂屋是命宫，里屋是妻妾，后屋是男女，门前是田宅，天上日月是父母。
   s = { q 第几问, at { 星: 处 }, k 刚动的那颗 } */
(function () {
  'use strict';
  var G = window.GJT;
  var ju = {
    yuan: { at: '047-036', q: '何知妻是远州女，金入迁移里', go: [0, '金', '路'] },
    dai:  { at: '047-029', q: '何知因妻带子归，妻星居五位', go: [0, '金', '子'] },
    zao:  { at: '047-055', q: '可知幼小早成亲，七位吉星临', go: [0, '吉', '妻'] },
    wai:  { at: '047-032', q: '何知外县成家计，九宫逢禄位', go: [1, '禄', '路'] },
    shi:  { at: '047-033', q: '何知出外定危失，九宫多不吉', go: [1, '凶', '路'] },
    pao:  { at: '047-053', q: '何知平生多抛祖，空亡命中遇', go: [2, '空', '命'] },
    di:   { at: '047-056', q: '何知平素无田地，田地逢空位', go: [2, '空', '田'] },
    yi:   { at: '047-058', q: '何知生身移住场，驿马命宫当', go: [2, '马', '命'] },
    li:   { at: '047-031', q: '何知离祖去姻妻，身主入迁移', go: [2, '月', '路'] },
    she:  { at: '047-028', q: '何知将身去入舍，身在妻宫也', go: [2, '月', '妻'] },
    fu:   { at: '047-022', q: '罗火当头掩白光，木克太阳尤且害', go: [3, '罗', '日'] },
    mu:   { at: '047-023', q: '土计当头掩月辉', go: [3, '计', '月'] }
  };
  /* 处：名，扇面 [x,y,w,h]，星落点 */
  var CHU = {
    路: ['迁移', [6, 62, 92, 128], [46, 128]], 命: ['命宫', [108, 96, 78, 94], [147, 138]], 妻: ['妻妾', [189, 96, 78, 94], [228, 138]], 子: ['男女', [270, 96, 78, 94], [309, 138]], 田: ['田宅', [6, 196, 342, 38], [177, 215]],
    日: ['', [38, 4, 84, 74], [92, 46]], 月: ['', [238, 4, 84, 74], [284, 46]]
  };
  var Q = [
    { t: '妻从哪来', w: '妻星是金。把金从里屋拖到门外的路上。', k: { 金: '妻', 吉: null }, guan: ['路'] },
    { t: '出外好不好', w: '出门的事只看这条路。先放「禄」，再放「凶」。', k: { 禄: null, 凶: null }, guan: ['路'] },
    { t: '守得住家吗', w: '把「空」放进堂屋，再放到门前田里。', k: { 空: null, 马: null, 月: null }, guan: ['命', '田'] },
    { t: '父母安不安', w: '日是父，月是母。把「罗」拖到太阳上。', k: { 罗: null, 计: null, 木: null }, guan: ['日', '月'], tian: 1 }
  ];
  var A = [
    { 金路: ['妻是远方人', '', '问的是妻，就盯住妻星。它走到迁移，人便从外地来。', 'yuan'], 金子: ['因妻带子', '', '妻星坐到男女宫，妻和子一起进门。', 'dai'], 吉妻: ['早成亲', 'good', '换一颗吉星进七位，问的就成了迟早：婚事来得早。', 'zao'],
      '': ['妻星在家', 'dim', '金在自己的屋里，没什么可说。问她从哪来，看金走到了哪一处。', 'yuan'] },
    { 禄路: ['外县成家', 'good', '路上有禄，出门能立业。', 'wai'], 凶路: ['出外有失', 'bad', '路上多是凶星，出门就要防险。', 'shi'],
      '': ['先看路', 'dim', '禄也好，凶也好，落不到路上，就答不了出外这一问。', 'wai'] },
    { 空命: ['离开祖业', 'bad', '堂屋空了，祖上的家业留不住。', 'pao'], 空田: ['没有田地', 'bad', '空落到田里，缺的就是田。', 'di'], 马命: ['搬了住处', '', '驿马进了堂屋，人坐不住，要移地方。', 'yi'], 月路: ['离家成亲', '', '月是身。身走到路上，离了祖地去结亲。', 'li'], 月妻: ['入赘', '', '身住进了妻宫，是上门去的。', 'she'],
      '': ['先看堂屋和田', 'dim', '家守不守得住，看堂屋里坐着谁、田里有没有东西。', 'pao'] },
    { 罗日: ['父先有忧', 'bad', '罗火挡在前头，日光被遮。书里说的是早年刑伤，再遇劫亡更重。', 'fu'], 木日: ['父先有忧', 'bad', '木能掩日，书里说比罗火还要害。', 'fu'], 计月: ['母先有忧', 'bad', '土计挡在前头，月光被遮。', 'mu'],
      '': ['日月都亮', 'good', '日月前面没有东西遮着，父母两边都安。<span class="gt-tong">通用</span>', 'fu'] }
  ];
  var WX = { 金: '金', 月: '水', 罗: '火', 计: '土', 木: '木' };
  function da(q, k, z) { return A[q][k + z] || (z ? [CHU[z][0] && q < 3 ? CHU[z][0] + '里没有答案' : '书里没写', 'dim', '「' + k + '」落在这一处，这一篇没说。换一处再放。', A[q][''][3]] : A[q]['']); }

  function xing(k) {
    return '<circle class="zz-hit" r="26"/><g class="d gt-node' + (WX[k] ? ' wx-' + WX[k] : '') + '">' + (WX[k] ? '<circle r="17"/>' : '<rect x="-15" y="-14" width="30" height="28" rx="5"/>') + '<text>' + k + '</text></g>';
  }
  var JING = '<g class="zz-tian"><circle class="guang" cx="80" cy="36" r="34"/><circle class="ri" cx="80" cy="36" r="19"/><text x="80" y="37">日</text></g><g class="zz-tian yue"><circle class="guang" cx="280" cy="36" r="30"/><circle class="ri" cx="280" cy="36" r="17"/><text x="280" y="37">月</text></g>' +
    '<g class="zz-chu" data-z="路"><path class="mian" d="M6 190C18 150 30 120 34 92C52 84 66 88 74 96C70 130 84 162 98 190Z"/><path class="xi" d="M6 190C18 150 30 120 34 92M98 190C84 162 70 130 74 96M4 92C18 74 34 72 48 84C60 66 82 70 98 92M52 186V176M52 164V154M53 144V135"/><text x="52" y="106">迁移</text></g>' +
    [['命', 108], ['妻', 189], ['子', 270]].map(function (r) { return '<g class="zz-chu" data-z="' + r[0] + '"><rect class="mian" x="' + r[1] + '" y="96" width="78" height="94"/><text x="' + (r[1] + 39) + '" y="109">' + CHU[r[0]][0] + '</text></g>'; }).join('') +
    '<path class="zz-wu" d="M108 190V96M186 96V190M189 96V190M267 96V190M270 96V190M348 96V190M98 96H358M96 96C112 92 120 82 128 66H328C336 82 344 92 360 96M128 66H328"/>' +
    '<path class="xi" d="M122 190V172H172V190M130 172V164M164 172V164M201 190V168H255V190M201 176H255M205 168C205 158 251 158 251 168M288 186C300 192 318 192 330 186M293 186V172H325V186M293 178H325"/>' +
    '<g class="zz-chu" data-z="田"><path class="mian" d="M20 196H334L350 234H4Z"/><path class="xi tian" d="M20 196H334L350 234H4ZM70 196L58 234M122 196L116 234M232 196L238 234M284 196L296 234M12 214H150M204 214H342"/><text x="177" y="243"></text></g><text class="zz-tl" x="26" y="225">田宅</text>';

  function init(el, api) {
    var s = { q: 0, at: {}, k: '' }, built = -1, seen = {};
    el.innerHTML = '<div class="t"></div><p class="gt-wen"></p><div class="gt-stage"><svg viewBox="0 0 360 290" role="group" aria-label="一所宅子"></svg></div><div class="gt-jie" aria-live="polite"></div>';
    var $ = function (q) { return el.querySelector(q); }, $$ = function (q) { return [].slice.call(el.querySelectorAll(q)); }, svg = $('svg');
    svg.innerHTML = JING + '<g class="zz-xing"></g>';
    function ji() { return Object.keys(Q[s.q].k); }
    function home(k) { var a = ji(); return [180 + (a.indexOf(k) - (a.length - 1) / 2) * 76, 264]; }
    function where(p) { return (Q[s.q].tian ? ['日', '月'] : ['路', '命', '妻', '子', '田']).filter(function (z) { var r = CHU[z][1]; return p.x >= r[0] - 4 && p.x <= r[0] + r[2] + 4 && p.y >= r[1] - 4 && p.y <= r[1] + r[3]; })[0] || null; }
    function put(k, z) {   // 一处只住一颗，后来的把先到的请出去
      if (z) ji().forEach(function (j) { if (j !== k && s.at[j] === z) s.at[j] = null; });
      s.at[k] = z; s.k = k; draw();
    }
    function build() {
      built = s.q; var T = Q[s.q];
      svg.setAttribute('class', 'q' + s.q + (T.tian ? ' tian' : '') + (seen[s.q] ? '' : ' hint'));
      $('.t').innerHTML = api.tabs(Q.map(function (t) { return t.t; }), s.q, 'data-t');
      $('.gt-wen').textContent = T.w;
      $('.zz-xing').innerHTML = ji().map(function (k) { return '<g class="zz-x" data-k="' + k + '" role="button" tabindex="0" aria-label="' + k + '，回车换一处">' + xing(k) + '</g>'; }).join('');
      $$('.zz-x').forEach(function (g) {
        var k = g.dataset.k, off, far, p0, c;
        function lun() { var a = T.tian ? ['日', '月', null] : ['路', '命', '妻', '子', '田', null]; put(k, a[(a.indexOf(s.at[k]) + 1) % a.length]); }
        function peng() { seen[s.q] = 1; svg.classList.remove('hint'); }
        api.drag(g, {
          start: function (p) { peng(); p0 = p; far = 0; c = s.at[k] ? CHU[s.at[k]][2] : home(k); off = [c[0] - p.x, c[1] - p.y]; g.classList.add('na'); $('.zz-xing').appendChild(g); },
          move: function (p) { far = Math.max(far, Math.abs(p.x - p0.x) + Math.abs(p.y - p0.y)); g.style.transform = 'translate(' + (p.x + off[0]) + 'px,' + (p.y + off[1]) + 'px)'; var z = far > 6 ? where(p) : ''; $$('.zz-chu').forEach(function (e) { e.classList.toggle('jie', e.dataset.z === z); }); },
          end: function (p, e) {
            g.classList.remove('na'); $$('.jie').forEach(function (x) { x.classList.remove('jie'); });
            if (e.type === 'pointercancel') draw(); else if (far < 7) lun(); else put(k, where(p));
          }
        });
        g.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); peng(); lun(); } });
      });
    }
    function draw() {
      if (built !== s.q) build();
      var z = s.at[s.k] || '', r = da(s.q, s.k, s.k === '金' && z === '妻' ? '' : z), zhong = A[s.q][s.k + z];
      $$('.zz-x').forEach(function (g) { var k = g.dataset.k, c = s.at[k] ? CHU[s.at[k]][2] : home(k); g.style.transform = 'translate(' + c[0] + 'px,' + c[1] + 'px)'; });
      $$('.zz-chu').forEach(function (g) {
        var n = g.dataset.z, on = zhong && n === z;
        g.setAttribute('class', 'zz-chu' + (on ? ' on ' + (r[1] || 'at') : !z && Q[s.q].guan.indexOf(n) >= 0 || s.k === '' && Q[s.q].guan.indexOf(n) >= 0 ? ' wen' : '') + (ji().indexOf('空') >= 0 && s.at.空 === n ? ' kong' : ''));
      });
      $$('.zz-tian').forEach(function (g, i) { var n = i ? '月' : '日', by = Q[s.q].tian && ji().filter(function (k) { return s.at[k] === n && A[3][k + n]; })[0]; g.setAttribute('class', 'zz-tian' + (i ? ' yue' : '') + (by ? ' zhe' : '')); });
      $('.gt-jie').innerHTML = '<b class="' + r[1] + '">' + r[0] + '</b><p>' + r[2] + '</p>';
      api.light([r[3]]);
    }
    function go(v) { s = { q: v[0], at: Object.assign({}, Q[v[0]].k), k: v[1] || '' }; if (v[1]) s.at[v[1]] = v[2]; draw(); }
    el.addEventListener('click', function (ev) { var t = ev.target.closest('[data-t]'); if (t) { go([+t.dataset.t]); $('[data-t="' + s.q + '"]').focus({ preventScroll: true }); } });
    go([0]);
    return { go: go };
  }
  function test(ok) {
    Object.keys(ju).forEach(function (k) { var g = ju[k].go, a = A[g[0]][g[1] + g[2]]; ok(a && a[3] === k && g[1] in Q[g[0]].k && CHU[g[2]], k + ' 去了不亮'); });
    A.forEach(function (a) { Object.keys(a).forEach(function (k) { ok(ju[a[k][3]], k + ' 无句'); }); });
  }
  G.def('047', { zhi: '问一件事，先找管它的那一处，再看谁住进来。', ju: ju, init: init, test: test });
})();
