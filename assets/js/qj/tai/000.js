/* 000 序 · 四个人照为人该得什么、实际得了什么；再看一本传抄错的书怎样把命算反
   状态 [小题, v]：小题 0 的 v 是已揭晓的人（'孔李颜盗' 的子串），小题 1 的 v 是 '讹' | '真' */
(function () {
  'use strict';
  var G = window.GJT;
  var ju = {
    wen:  { at: '000-001', q: '岂天之有意丰啬耶，抑亦人之自致耶，是不然', go: [0, ''] },
    yi:   { at: '000-001', q: '盖人之形性虽同，而命之五行不能则一', go: [0, '孔李颜盗'] },
    孔:   { at: '000-001', q: '仲尼不得位', go: [0, '孔'] },
    李:   { at: '000-001', q: '李广不封侯', go: [0, '李'] },
    颜:   { at: '000-001', q: '颜回宜寿而不寿', go: [0, '颜'] },
    盗:   { at: '000-001', q: '盗跖宜夭而不夭', go: [0, '盗'] },
    xu:   { at: '000-001', q: '每见术士许人富者以贫终，论人贱者以贵显', go: [1, '讹'] },
    e:    { at: '000-001', q: '非命之渺茫也，由命家之书，不得其真，差讹相传故也', go: [1, '讹'] },
    zhen: { at: '000-001', q: '盖贫终者正命贫也，贵显者正命贵也', go: [1, '真'] }
  };
  /* li 照理在上（1）在下（0）；实际恰好相反 */
  var REN = [
    { k: '孔', n: '孔子', t: '得位', li: 1, b: '孔子没得位', s: '论德行学问，他该居高位。' },
    { k: '李', n: '李广', t: '封侯', li: 1, b: '李广没封侯', s: '论本领战功，他该封侯。' },
    { k: '颜', n: '颜回', t: '长寿', li: 1, b: '颜回早死', s: '论为人，他该活得长。' },
    { k: '盗', n: '盗跖', t: '长寿', li: 0, b: '盗跖反而长寿', s: '论作恶，他该活不长。' }
  ];
  var X = [84, 166, 248, 330], Y = { 1: 92, m: 186, 0: 280 };
  var SHEN = 'M0 -40C-7 -38 -12 -32 -13 -22L-17 0H17L13 -22C12 -32 7 -38 0 -40Z';
  var WU = {   // 各人随身一物
    孔: 'M-7 -54H7M-5 -58H5M-9 -20H9V-10H-9ZM-3 -20V-10M3 -20V-10',
    李: 'M-6 -56L0 -62L6 -56M17 -44C30 -32 30 -10 17 2M17 -44V2',
    颜: 'M-5 -56C-2 -60 2 -60 5 -56M-6 -24C-6 -32 6 -32 6 -24C12 -18 9 -8 0 -8S-12 -18 -6 -24Z',
    盗: 'M-9 -52H9M8 -54L15 -58M15 -12L27 -44C32 -36 29 -24 20 -10Z'
  };
  function ren(r) { return '<path class="xu-shen" d="' + SHEN + '"/><circle class="xu-tou" cy="-48" r="8"/><path class="xu-wu" d="' + WU[r.k] + '"/>'; }
  function shu(c) {   // 摊开的书
    return '<g class="xu-shu ' + c + '"><path class="ye" d="M0 -22C-16 -32 -40 -32 -56 -26V24C-40 18 -16 18 0 28C16 18 40 18 56 24V-26C40 -32 16 -32 0 -22Z"/><path class="ji" d="M0 -22V28"/><path class="zi" d="' +
      (c === 'e' ? 'M-46 -14L-38 -8M-38 -14L-46 -8M-32 -14h7M-46 0h8M-31 -3L-24 3M-24 -3L-31 3M-46 12h7M-32 11h8M12 -12h8M28 -15L35 -8M35 -15L28 -8M12 1L19 7M19 1L12 7M28 3h9M12 14h8M28 14h8' : 'M-46 -12H-12M-46 -1H-12M-46 10H-12M12 -12H46M12 -1H46M12 10H46') + '"/></g>';
  }

  function init(el, api) {
    var tab = 0, kai = '', shuB = '讹', last = '', hinted = true, timer = 0;
    el.innerHTML = '<div class="t"></div><p class="gt-wen"></p><div class="gt-stage"><svg viewBox="0 0 360 304" role="group"></svg></div><div class="gt-jie" aria-live="polite"></div>';
    var $ = function (q) { return el.querySelector(q); }, svg = $('svg');
    function pos(g, x, y) { g.style.transform = 'translate(' + x + 'px,' + y + 'px)'; }

    function build() {
      $('.t').innerHTML = api.tabs(['四个人', '算错的书'], tab, 'data-t');
      $('.gt-wen').textContent = tab ? '两条线都穿过术士手里的书。把下面的真本拖上来，换掉它。' : '照他的为人，该得，还是不该得？把四个人一个个拖上去或拖下来。';
      if (!tab) {
        svg.innerHTML = '<rect class="xu-tai" width="360" height="116" rx="8"/><rect class="xu-tai d" y="210" width="360" height="94" rx="8"/><text class="xu-da" x="27" y="62">得</text><text class="xu-da" x="27" y="258">不得</text>' +
          REN.map(function (r, i) {
            return '<text class="xu-t" x="' + X[i] + '" y="16">' + r.t + '</text><g class="xu-ying" data-y="' + r.k + '" style="transform:translate(' + X[i] + 'px,' + Y[r.li] + 'px)"><path d="' + SHEN + '"/><circle cy="-48" r="8"/></g>' +
              '<path class="xu-gui" data-g="' + r.k + '" d="M' + X[i] + ' ' + (r.li ? 118 : 206) + 'V' + (r.li ? 208 : 116) + '"/>' +
              '<g class="xu-ren" data-r="' + r.k + '" role="button" tabindex="0" aria-label="' + r.n + '"><g class="xu-yao"><rect class="xu-hit" x="-36" y="-66" width="72" height="88"/>' + ren(r) + '<text y="13">' + r.n + '</text></g></g>';
          }).join('');
        REN.forEach(function (r, i) {
          var g = svg.querySelector('[data-r="' + r.k + '"]'), y0, p0, y;
          api.drag(g, {
            start: function (p) { if (kai.indexOf(r.k) >= 0) return false; hinted = false; svg.classList.remove('hint'); p0 = p.y; y = y0 = Y.m; g.classList.add('tuo'); },
            move: function (p) { y = Math.max(Y[1], Math.min(Y[0], y0 + p.y - p0)); pos(g, X[i], y); },
            end: function () { g.classList.remove('tuo'); var d = y - y0; if (Math.abs(d) < 5) jie2(r, r.li); else if (Math.abs(d) < 30) pos(g, X[i], Y.m); else jie2(r, d < 0 ? 1 : 0); }
          });
          g.addEventListener('keydown', function (ev) { if ((ev.key === 'Enter' || ev.key === ' ') && kai.indexOf(r.k) < 0) { ev.preventDefault(); jie2(r, r.li); } });
        });
      } else {
        svg.innerHTML = '<text class="xu-t" x="34" y="44" style="text-anchor:start">命</text><text class="xu-t" x="34" y="200" style="text-anchor:start">断语</text>' +
          '<g class="xu-xian e"><path d="M130 62C130 110 250 120 250 180"/><path d="M250 62C250 110 130 120 130 180"/></g><g class="xu-xian z"><path d="M130 62V180"/><path d="M250 62V180"/></g>' +
          '<text class="xu-zi" x="130" y="42">贫</text><text class="xu-zi" x="250" y="42">贵</text><text class="xu-zi d1" x="130" y="202"></text><text class="xu-zi d2" x="250" y="202"></text>' +
          '<g class="xu-b be" role="button" tabindex="0" aria-label="传抄的书">' + shu('e') + '</g><g class="xu-b bz" role="button" tabindex="0" aria-label="真本"><g class="xu-yao">' + shu('z') + '</g></g>' +
          '<text class="xu-t xu-nm" x="190" y="292"></text>';
        ['讹', '真'].forEach(function (k) {
          var g = svg.querySelector(k === '讹' ? '.be' : '.bz'), p0, x, y;
          api.drag(g, {
            start: function (p) { if (shuB === k) return false; hinted = false; svg.classList.remove('hint'); p0 = p; x = 190; y = 256; g.classList.add('tuo'); g.parentNode.appendChild(g); },
            move: function (p) { x = 190 + p.x - p0.x; y = 256 + p.y - p0.y; pos(g, x, y); },
            end: function () { g.classList.remove('tuo'); if (y < 190 || Math.hypot(x - 190, y - 256) < 5) shuB = k; draw(); }
          });
          g.addEventListener('keydown', function (ev) { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); shuB = shuB === '讹' ? '真' : '讹'; draw(); } });
        });
      }
      svg.classList.toggle('hint', hinted);
    }
    /* 先停在读者放的地方，再落到实际 */
    function jie2(r, guess) {
      var i = REN.indexOf(r), g = svg.querySelector('[data-r="' + r.k + '"]');
      kai += r.k; last = r.k; pos(g, X[i], Y[guess]);
      $('.gt-jie').innerHTML = '<b class="dim">' + (guess ? '该得' : '不该得') + '</b><p>再看实际。</p>';
      clearTimeout(timer); timer = setTimeout(draw, 650);
    }
    function say(b, c, s) { $('.gt-jie').innerHTML = '<b class="' + c + '">' + b + '</b><p>' + s + '</p>'; }
    function draw() {
      clearTimeout(timer);
      if (!tab) {
        REN.forEach(function (r, i) {
          var on = kai.indexOf(r.k) >= 0;
          pos(svg.querySelector('[data-r="' + r.k + '"]'), X[i], on ? Y[1 - r.li] : Y.m);
          ['[data-r="', '[data-y="', '[data-g="'].forEach(function (a) { svg.querySelector(a + r.k + '"]').classList.toggle('on', on); });
        });
        var R = REN.filter(function (r) { return r.k === last; })[0];
        if (kai.length === 4) { say('四个人，个个相反', '', '不怪天偏心，也不怪人自找。人的形性相同，命里的五行不同。'); api.light(['yi']); }
        else if (R) { say(R.b, '', R.s + '虚影是照理该在的地方，人却在另一头。'); api.light([R.k]); }
        else { say('该得的，就得得到吗', '', '圣人、名将、贤人、大盗，各放一回。'); api.light(['wen']); }
      } else {
        var z = shuB === '真';
        svg.setAttribute('class', (hinted ? 'hint ' : '') + (z ? 'zhen' : 'chuan'));
        pos(svg.querySelector('.be'), 190, z ? 256 : 122); pos(svg.querySelector('.bz'), 190, z ? 122 : 256);
        svg.querySelector('.d1').textContent = z ? '贫' : '贵'; svg.querySelector('.d2').textContent = z ? '贵' : '贫';
        svg.querySelector('.xu-nm').textContent = z ? '传抄本' : '真本';
        say(z ? '断语对上了命' : '命没变，断语反了', z ? 'good' : 'bad', z ? '贫的本来命贫，贵的本来命贵。书真，话就准。' : '书一路传抄传错了。照着它断，该贫的许他富，该贵的说他贱。');
        api.light([z ? 'zhen' : 'e']);
      }
    }
    function open(v) { tab = v[0]; if (tab) shuB = v[1]; else { kai = v[1]; last = v[1].slice(-1); } build(); draw(); }
    el.addEventListener('click', function (ev) { var t = ev.target.closest('[data-t]'); if (t) { hinted = true; open([+t.dataset.t, +t.dataset.t ? '讹' : '']); } });
    open([0, '']);
    return { go: open };
  }
  function test(ok, text) {
    REN.forEach(function (r) { ok(text['000-001'].indexOf(r.k === '孔' ? '仲尼' : r.n) >= 0, r.n + ' 不见于序'); ok(WU[r.k], r.n + ' 无图'); });
    ok(REN.filter(function (r) { return r.li; }).length === 3, '照理三得一不得');
    Object.keys(ju).forEach(function (k) { var g = ju[k].go; ok(g[0] ? g[1] === '讹' || g[1] === '真' : g[1].split('').every(function (c) { return !c || '孔李颜盗'.indexOf(c) >= 0; }), k + ' 去处'); });
  }
  G.def('000', { zhi: '为人好坏，定不了贵贱寿夭，各人的命不同。', ju: ju, init: init, test: test });
})();
