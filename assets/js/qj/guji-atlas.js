/* =========================================================
   汲玄楼 · 活字力学伴读层（assets/js/qj/guji-atlas.js）
   仅在《星平会海》阅读器挂载：
     1. 非破坏式标注 .gj-p 正文中的核心术语（跳过 .gj-pid/.gj-an/.gj-que/.gj-pen）；
     2. 顶栏「活字」按钮开关，默认开启，存 localStorage['gj:huozi']；
     3. 点击活字打开伴读卡：显示术语定位、星平对照、直达 /xingping/ 对应演道台；
     4. 对关键篇目（118/133/057/014/013）提供带「反事实开关」的迷你力学 SVG 图。
   ========================================================= */
(function () {
  'use strict';

  var LS_KEY = 'gj:huozi';
  var reader = document.getElementById('gj-reader');
  var textEl = document.getElementById('gj-text');
  if (!reader || !textEl || reader.dataset.gjBook !== 'xing-ping-hui-hai') return;

  var TERMS = {
    '正官': { cat: '十神', wx: '克我(异)', desc: '规则与官职之星。只喜清纯，忌伤官直冲与七煞混杂。', tab: 'surgery', label: '去破格手术台演练' },
    '七煞': { cat: '十神', wx: '克我(同)', desc: '暴烈攻身之星，须食神制伏或印绶化煞方显贵气。', tab: 'surgery', label: '去破格手术台演练' },
    '偏官': { cat: '十神', wx: '克我(同)', desc: '即七煞，有制伏者多称偏官。', tab: 'surgery', label: '去破格手术台演练' },
    '印绶': { cat: '十神', wx: '生我', desc: '化煞护官、生身庇荫之神；忌财星破印，遇比劫可救。', tab: 'surgery', label: '去手术台试财坏印' },
    '正财': { cat: '十神', wx: '我克(异)', desc: '生官制枭之星；忌身弱财多与比劫羊刃分夺。', tab: 'surgery', label: '去手术台试劫夺财' },
    '偏财': { cat: '十神', wx: '我克(同)', desc: '能制偏印（枭神）救出食神。', tab: 'surgery', label: '去手术台试去枭' },
    '食神': { cat: '十神', wx: '我生(同)', desc: '温和泄秀、生财制煞；最忌偏印倒食。', tab: 'surgery', label: '去手术台练食神' },
    '伤官': { cat: '十神', wx: '我生(异)', desc: '锐利泄秀，易冲正官（「伤官见官」），配印可解。', tab: 'surgery', label: '去手术台练伤官' },
    '比肩': { cat: '十神', wx: '同我', desc: '印格遇财可制财救印，财格身弱则易分夺。', tab: 'surgery', label: '去手术台演练' },
    '劫财': { cat: '十神', wx: '同我(异)', desc: '能夺财，也能「合煞留官」平息混杂。', tab: 'surgery', label: '去手术台演练' },
    '羊刃': { cat: '旺极/煞刃', wx: '帝旺', desc: '锋芒极强：身弱能帮身敌煞，七政中遇杀星即成煞刃倒限。', tab: 'limit', label: '去倒限排雷器看煞刃' },
    '月令': { cat: '提纲', wx: '节气', desc: '八字总提纲，主司寒暖燥湿与五行旺衰。', tab: 'mirror', label: '去双镜台对照命度与月令' },
    '提纲': { cat: '提纲', wx: '月令', desc: '即月令：取格与审气候先观提纲。', tab: 'mirror', label: '去双镜台对照立极' },
    '太岁': { cat: '流年', wx: '岁君', desc: '当年之主；与日干克战即「日犯岁君」。', tab: 'limit', label: '去倒限排雷器看太岁' },
    '洞微': { cat: '限法', wx: '宿度', desc: '按二十八宿真实宽度行限，故各宫所历年数不等。', tab: 'limit', label: '去行限心电图看宽窄' },
    '倒限': { cat: '险机', wx: '限度受克', desc: '行限触及受克宿度、余奴伤主、煞刃会杀或太岁冲照之高危节点。', tab: 'limit', label: '去倒限排雷器排雷' },
    '余奴': { cat: '四余', wx: '气孛罗计', desc: '木气、水孛、火罗、土计四余；余奴犯主星即「余奴伤主」。', tab: 'limit', label: '去倒限排雷器看余奴' },
    '命宫': { cat: '星命立极', wx: '十二宫', desc: '由出生时刻东方上升点所立，布十二人事宫之始。', tab: 'mirror', label: '去双镜台看时辰旋转' },
    '度主': { cat: '星命立极', wx: '二十八宿', desc: '命度或行限所踏宿度之主，断倒限比宫主更细。', tab: 'court', label: '去诸家公堂辩宫与度' },
    '宫主': { cat: '星命立极', wx: '十二宫', desc: '十二宫主星，定大环境基调。', tab: 'court', label: '去诸家公堂辩宫与度' },
    '恩主': { cat: '十主', wx: '生我', desc: '生扶命度主之星，类比子平之印星。', tab: 'mirror', label: '去双镜台对照恩难与财官' },
    '难主': { cat: '十主', wx: '克我', desc: '克制命度主之星，类比子平之官煞。', tab: 'mirror', label: '去双镜台对照恩难与财官' },
    '拱': { cat: '星命拓扑', wx: '三合', desc: '三方虚照命宫，《一综星机》云「有夹不如有拱」。', tab: 'surgery', caseId: 'star', label: '去星命阵法台摆拱照' },
    '夹': { cat: '星命拓扑', wx: '邻宫', desc: '左右邻宫并守吉星夹护命宫。', tab: 'surgery', caseId: 'star', label: '去星命阵法台摆夹宫' },
    '入庙': { cat: '旺衰', wx: '得地', desc: '星曜居本管或旺地，力量稳固。', href: '/yanli/', label: '去观象演理台实景看' },
    '太阳': { cat: '七政', wx: '火/昼', desc: '昼生主曜，主父主官；入午宫入庙。', tab: 'mirror', label: '去双镜台看昼夜变化' },
    '太阴': { cat: '七政', wx: '水/夜', desc: '夜生主曜，主母主身；所在宫即身宫。', tab: 'mirror', label: '去双镜台看昼夜变化' },
    '紫气': { cat: '四余', wx: '木余', desc: '木之余气，缓行吉曜；但缠木度反成「余奴犯木」。', tab: 'limit', label: '去倒限排雷器看余奴' },
    '月孛': { cat: '四余', wx: '水余', desc: '水之余气，月亮远地点；缠水度忌「孛犯水主」。', tab: 'limit', label: '去倒限排雷器看余奴' },
    '罗睺': { cat: '四余', wx: '火余', desc: '火之余气（交点）；土木战克间得火罗亦能通关。', tab: 'limit', label: '去倒限排雷器看解神' },
    '计都': { cat: '四余', wx: '土余', desc: '土之余气（交点）；能制月孛、助土抗木。', tab: 'limit', label: '去倒限排雷器看解神' }
  };

  var DIAGRAMS = {
    '118': {
      title: '取格指诀 · 四神循环链',
      caption: '点击任意节点模拟「缺此一环」，观察闭环断裂。',
      nodes: [
        { id: 'guan', label: '官', sub: '受克之规', x: 56, y: 38, color: '#DCD8E6' },
        { id: 'cai', label: '财', sub: '生官制枭', x: 204, y: 38, color: '#C9A578' },
        { id: 'sha', label: '煞', sub: '需印转化', x: 204, y: 118, color: '#E07A62' },
        { id: 'yin', label: '印', sub: '护官化煞', x: 56, y: 118, color: '#7FA3D6' }
      ],
      edges: [
        { from: 'guan', to: 'cai', label: '逢官看财' },
        { from: 'cai', to: 'sha', label: '逢财看煞' },
        { from: 'sha', to: 'yin', label: '逢煞看印' },
        { from: 'yin', to: 'guan', label: '逢印看官' }
      ]
    },
    '133': {
      title: '格局生死 · 破格与救应三角',
      caption: '点掉「甲木比肩」，看己土如何击穿癸水用神。',
      nodes: [
        { id: 'ji', label: '己土', sub: '财来破印', x: 56, y: 82, color: '#C9A578' },
        { id: 'gui', label: '癸水', sub: '子中用神', x: 130, y: 30, color: '#7FA3D6' },
        { id: 'jia', label: '甲木', sub: '比肩救应', x: 204, y: 82, color: '#8DBF97' }
      ],
      edges: [
        { from: 'ji', to: 'gui', label: '坏印', color: '#E07A62' },
        { from: 'jia', to: 'ji', label: '制财', color: '#8DBF97' },
        { from: 'gui', to: 'jia', label: '生身', color: '#7FA3D6' }
      ]
    },
    '057': {
      title: '一综星机 · 虚实夹拱力场',
      caption: '点掉「三方」虚拱，对比单夹与拱照势能。',
      nodes: [
        { id: 'ming', label: '命宫', sub: '空位受照', x: 130, y: 74, color: '#D9AE4E' },
        { id: 'jia1', label: '左邻', sub: '夹护', x: 52, y: 36, color: '#A994E0' },
        { id: 'jia2', label: '右邻', sub: '夹护', x: 208, y: 36, color: '#A994E0' },
        { id: 'gong', label: '三方', sub: '虚拱', x: 130, y: 128, color: '#8DBF97' }
      ],
      edges: [
        { from: 'jia1', to: 'ming', label: '夹', color: '#A994E0' },
        { from: 'jia2', to: 'ming', label: '夹', color: '#A994E0' },
        { from: 'gong', to: 'ming', label: '拱照', color: '#D9AE4E' }
      ]
    },
    '014': {
      title: '余奴伤主 · 气犯木度解救',
      caption: '点掉「金星/水孛」，看紫气如何孤立伤木。',
      nodes: [
        { id: 'qi', label: '紫气', sub: '余奴', x: 52, y: 42, color: '#8DBF97' },
        { id: 'mu', label: '木度', sub: '限主', x: 130, y: 78, color: '#D9AE4E' },
        { id: 'jin', label: '金星', sub: '制气', x: 208, y: 42, color: '#DCD8E6' },
        { id: 'shui', label: '水孛', sub: '生木', x: 208, y: 118, color: '#7FA3D6' }
      ],
      edges: [
        { from: 'qi', to: 'mu', label: '犯主', color: '#E07A62' },
        { from: 'jin', to: 'qi', label: '制气', color: '#8DBF97' },
        { from: 'shui', to: 'mu', label: '生木', color: '#7FA3D6' }
      ]
    },
    '013': {
      title: '缠度倒限 · 土木互缠通关',
      caption: '点掉「金星」，观察木克土的直接冲击。',
      nodes: [
        { id: 'mu', label: '木度', sub: '值克', x: 50, y: 78, color: '#8DBF97' },
        { id: 'tu', label: '土星', sub: '限主', x: 130, y: 78, color: '#C9A578' },
        { id: 'jin', label: '金星', sub: '通关', x: 210, y: 78, color: '#DCD8E6' }
      ],
      edges: [
        { from: 'mu', to: 'tu', label: '直克', color: '#E07A62' },
        { from: 'tu', to: 'jin', label: '生金', color: '#C9A578' },
        { from: 'jin', to: 'mu', label: '制木', color: '#8DBF97' }
      ]
    }
  };

  var TERM_KEYS = Object.keys(TERMS).sort(function (a, b) { return b.length - a.length; });
  var TERM_RE = new RegExp('(' + TERM_KEYS.map(function (k) { return k.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }).join('|') + ')', 'g');

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  }

  function isEnabled() {
    try { return localStorage.getItem(LS_KEY) !== '0'; } catch (e) { return true; }
  }
  function setEnabled(on) {
    try { localStorage.setItem(LS_KEY, on ? '1' : '0'); } catch (e) {}
  }

  var annotated = false;
  function annotate() {
    if (annotated) return;
    annotated = true;
    var paras = textEl.querySelectorAll('.gj-p');
    paras.forEach(function (p) {
      if (p.classList.contains('gj-b') || p.classList.contains('gj-z')) return;
      var walker = document.createTreeWalker(p, NodeFilter.SHOW_TEXT, null);
      var targets = [];
      var node;
      while ((node = walker.nextNode())) {
        var par = node.parentNode;
        if (!par || par.closest('.gj-pid, .gj-an, .gj-que, .gj-pen, .gj-term')) continue;
        if (TERM_RE.test(node.nodeValue)) {
          TERM_RE.lastIndex = 0;
          targets.push(node);
        }
      }
      targets.forEach(function (tn) {
        var val = tn.nodeValue;
        TERM_RE.lastIndex = 0;
        var frag = document.createDocumentFragment();
        var last = 0, m;
        while ((m = TERM_RE.exec(val))) {
          if (m.index > last) frag.appendChild(document.createTextNode(val.slice(last, m.index)));
          var btn = document.createElement('button');
          btn.type = 'button';
          btn.className = 'gj-term';
          btn.dataset.term = m[1];
          btn.textContent = m[1];
          frag.appendChild(btn);
          last = m.index + m[1].length;
        }
        if (last < val.length) frag.appendChild(document.createTextNode(val.slice(last)));
        tn.parentNode.replaceChild(frag, tn);
      });
    });
  }

  function applyToggle(on) {
    reader.classList.toggle('is-huozi-off', !on);
    var tb = reader.querySelector('[data-gj="huozi"]');
    if (tb) tb.setAttribute('aria-pressed', on ? 'true' : 'false');
    if (on) annotate();
  }

  // 创建伴读力学浮卡
  var panel = document.createElement('aside');
  panel.className = 'gj-atlas';
  panel.hidden = true;
  panel.setAttribute('aria-label', '活字力学伴读');
  reader.appendChild(panel);

  var slug = reader.dataset.gjSlug || '';
  var diag = DIAGRAMS[slug] || null;
  var disabledNodes = {};

  function renderDiagramSvg() {
    if (!diag) return '';
    var map = {};
    diag.nodes.forEach(function (n) { map[n.id] = n; });
    var svg = '<svg class="gj-atlas-svg" viewBox="0 0 260 156" role="img" aria-label="' + esc(diag.title) + '">';
    diag.edges.forEach(function (e) {
      var a = map[e.from], b = map[e.to];
      if (!a || !b) return;
      var dead = disabledNodes[e.from] || disabledNodes[e.to];
      var col = dead ? '#473D5C' : (e.color || '#D9AE4E');
      svg += '<line x1="' + a.x + '" y1="' + a.y + '" x2="' + b.x + '" y2="' + b.y + '" stroke="' + col + '" stroke-width="2" stroke-dasharray="' + (dead ? '4 4' : '') + '" opacity="' + (dead ? '.45' : '.9') + '"/>';
      var mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2 - 4;
      svg += '<text x="' + mx + '" y="' + my + '" text-anchor="middle" fill="' + col + '" font-size="9.5">' + esc(dead ? '已断' : e.label) + '</text>';
    });
    diag.nodes.forEach(function (n) {
      var off = !!disabledNodes[n.id];
      svg += '<g class="gj-atlas-node" data-an="' + esc(n.id) + '" style="cursor:pointer" opacity="' + (off ? '.4' : '1') + '">' +
        '<circle cx="' + n.x + '" cy="' + n.y + '" r="20" fill="#1E1828" stroke="' + (off ? '#574B6E' : n.color) + '" stroke-width="' + (off ? '1' : '2') + '"/>' +
        '<text x="' + n.x + '" y="' + (n.y - 3) + '" text-anchor="middle" dominant-baseline="central" fill="' + (off ? '#8C84A0' : n.color) + '" font-size="11.5" font-weight="700">' + esc(n.label) + '</text>' +
        '<text x="' + n.x + '" y="' + (n.y + 11) + '" text-anchor="middle" dominant-baseline="central" fill="#A39DB0" font-size="7.5">' + esc(off ? '已去' : n.sub) + '</text>' +
        '</g>';
    });
    svg += '</svg>';
    return svg;
  }

  function openAtlas(termKey) {
    var info = TERMS[termKey];
    if (!info) return;
    var url = info.href || ('/xingping/?tab=' + info.tab + (info.caseId ? '&case=' + info.caseId : '') + '&from=' + encodeURIComponent(location.pathname));
    var html = '<div class="gj-atlas-hd">' +
      '<div><strong>' + esc(termKey) + '</strong><span>' + esc(info.cat + ' · ' + info.wx) + '</span></div>' +
      '<button type="button" class="gj-atlas-x" data-atlas-close="1" aria-label="关闭">×</button>' +
      '</div>' +
      '<p class="gj-atlas-desc">' + esc(info.desc) + '</p>' +
      '<a class="gj-atlas-go" href="' + esc(url) + '">' + esc(info.label) + ' →</a>';
    if (diag) {
      html += '<div class="gj-atlas-diag">' +
        '<h4>' + esc(diag.title) + '</h4>' +
        renderDiagramSvg() +
        '<p class="gj-atlas-cap">' + esc(diag.caption) + '</p>' +
        '</div>';
    }
    panel.innerHTML = html;
    panel.hidden = false;
  }

  reader.addEventListener('click', function (ev) {
    var toggle = ev.target.closest('[data-gj="huozi"]');
    if (toggle) {
      var next = reader.classList.contains('is-huozi-off');
      setEnabled(next);
      applyToggle(next);
      if (!next) panel.hidden = true;
      return;
    }
    var term = ev.target.closest('.gj-term');
    if (term && !reader.classList.contains('is-huozi-off')) {
      openAtlas(term.dataset.term);
      return;
    }
    if (ev.target.closest('[data-atlas-close]')) {
      panel.hidden = true;
      return;
    }
    var node = ev.target.closest('[data-an]');
    if (node) {
      var id = node.dataset.an;
      disabledNodes[id] = !disabledNodes[id];
      var svgWrap = panel.querySelector('.gj-atlas-svg');
      if (svgWrap) svgWrap.outerHTML = renderDiagramSvg();
    }
  });

  document.addEventListener('keydown', function (ev) {
    if (ev.key === 'Escape' && !panel.hidden) panel.hidden = true;
  });

  applyToggle(isEnabled());
})();
