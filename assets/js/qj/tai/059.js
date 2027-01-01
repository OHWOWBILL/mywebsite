/* 059 太阳太阴格 · 日月台
   日、月、命宫三样可拖，落定即判格。格全写成「名、句、判、理」一行，判只用落宫、宿度、日月相距、命宫四件事。
   昼夜不另设：书里安命是「太阳宫起生时，顺数至卯止」（019-014），反过来由日到命宫的距离就知生时；命宫这头即日出处，地平随命宫转。
   宫分十二、宿分二十八，星总停在某宫某宿的正中。 */
(function () {
  'use strict';
  var G = window.GJT, Z = G.ZHI;
  /* 各宫自初度起所占的宿与宽（古度，危十二度过亥一类旧法）；不足三度的一丝不设停处 */
  var XIU = {
    子: '女8.9 虚9 危12.6', 亥: '危3.4 室17 壁9 奎1.7', 戌: '奎16.3 娄12.8 胃3.7', 酉: '胃11.5 昴11 毕6.9',
    申: '毕9.6 觜0.5 参9.5 井8.8', 未: '井21.5 鬼2.5 柳3.9', 午: '柳9.6 星6.8 张15.3', 巳: '张2.5 翼20.3 轸10.1',
    辰: '轸8.7 角12 亢9 氐1.1', 卯: '氐14.9 房5 心6 尾3', 寅: '尾15 箕9.5 斗3.8', 丑: '斗19 牛7 女2.1'
  };
  var RI = '星虚房昴', YUE = '张危毕心';
  var REN = ['命宫', '财帛', '兄弟', '田宅', '男女', '奴仆', '妻妾', '疾厄', '迁移', '官禄', '福德', '相貌'];
  /* 停处：z 宫，x 宿，p 盘上位置（以宫为单位，宫心为整数；度数进则地支退） */
  var STOP = [];
  Z.split('').forEach(function (c, z) {
    var a = XIU[c].split(' ').map(function (s) { return [s[0], +s.slice(1)]; }), sum = a.reduce(function (n, t) { return n + t[1]; }, 0), d = 0;
    a.forEach(function (t) {
      if (t[1] >= 3) STOP.push({ z: z, x: t[0], p: z + 0.5 - (d + t[1] / 2) / sum, w: t[1] / sum });
      d += t[1];
    });
  });
  function mod(n, m) { m = m || 12; return ((n % m) + m) % m; }
  function near(a, b) { return mod(b - a + 6) - 6; }                  // a 到 b 的最短路，带向
  function stopAt(p) { return STOP.reduce(function (b, s) { return Math.abs(near(p, s.p)) < Math.abs(near(p, b.p)) ? s : b; }); }
  function stop(c, x) { return STOP.filter(function (s) { return Z[s.z] === c && (!x || s.x === x); }).sort(function (a, b) { return Math.abs(a.p - a.z) - Math.abs(b.p - b.z); })[0]; }
  function zhou(S) { return mod(S.s.z - S.g) < 6; }                   // 卯至申为昼，酉至寅为夜
  function shi(S) { return Z[mod(3 + S.s.z - S.g)]; }
  function at(t, cs) { return cs.indexOf(Z[t.z]) >= 0; }
  function gap(S) { return Math.abs(near(S.s.z, S.m.z)); }
  function yuR(c) { return function (S) { return at(S.s, c); }; }
  function yuM(c) { return function (S) { return at(S.m, c); }; }

  /* 格：k 键 [段, 引文, 组, 合1忌0, 名, 先后, 判, 理] */
  var GE = {}, ju = {};
  function ge(k, n, q, zu, ji, ming, xu, pan, li) {
    GE[k] = { k: k, zu: zu, ji: ji, ming: ming, xu: xu, pan: pan, li: li };
    ju[k] = { at: '059-' + ('00' + n).slice(-3), q: q, go: { k: k } };
  }
  var SE = '寅卯辰巳午未', NW = '申酉戌亥子丑';
  ge('juyuan', 1, '日居午，月居未', 0, 1, '日月居垣', 1, function (S) { return at(S.s, '午') && at(S.m, '未'); }, '午宫归日管，未宫归月管，两个都在自己家里。');
  ge('riwei', 11, '日居午位，为太阳居垣', 0, 1, '日居日位', 5, yuR('午'), '午宫归日管，日在自己家里。');
  ge('yueyuan', 12, '月居未宫，为太阴居垣', 0, 1, '月入月垣', 5, yuM('未'), '未宫归月管，月在自己家里。');
  ge('diju', 18, '太阳在午宫星度是', 0, 1, '日帝居阳', 4, function (S) { return at(S.s, '午') && S.s.x === '星'; }, '午是日的宫，星是日的宿，宫和宿都是自家的。');
  ge('shiyuan', 46, '名曰阴阳失位', 0, 0, '日月失垣', 1, function (S) { return at(S.s, '未') && at(S.m, '午'); }, '日在月家，月在日家，两个都住错了门。');
  GE.shiyuan.tong = true;   // 书里只说「失位」，按 051、052 两条同见算
  ge('riyue', 51, '日在未宫是也', 0, 0, '日居月位', 5, yuR('未'), '未是月的家，日到这里是客。');
  ge('yueri', 52, '月在午宫是也', 0, 0, '月到日宫', 5, yuM('午'), '午是日的家，月到这里是客。');

  function xiu(w, l) { return function (S) { return l.indexOf(S[w].x) >= 0; }; }
  var rr = xiu('s', RI), mm = xiu('m', YUE), rm = xiu('s', YUE), mr = xiu('m', RI);
  ge('shengdian', 2, '日缠日度，月缠月度', 1, 1, '日月升殿', 1, function (S) { return rr(S) && mm(S); }, '比居垣更细一层：日停日宿，月停月宿。');
  ge('richan', 13, '日缠星虚房昴，又曰太阳升殿', 1, 1, '日到日缠', 6, rr, '星、虚、房、昴四宿归日，日停在上面就叫升殿。');
  ge('yuechan', 14, '月缠张危毕心，又曰太阴升殿', 1, 1, '月升月殿', 6, mm, '张、危、毕、心四宿归月，月停在上面就叫升殿。');
  ge('fusang', 17, '太阳在寅宫是，缠房宿度是', 1, 1, '日出扶桑', 4, function (S) { return at(S.s, '寅') || S.s.x === '房'; }, '扶桑是日出的地方。书里认两处：寅宫，或房宿。');
  ge('shidian', 47, '名曰阳阴失缠', 1, 0, '日月失殿', 1, function (S) { return rm(S) && mr(S); }, '日停在月宿，月停在日宿，度上互相占了位。');
  GE.shidian.tong = true;   // 同上，按 053、054 两条同见算
  ge('rizhan', 53, '日居心张危毕度', 1, 0, '日缠月度', 6, rm, '心、张、危、毕是月的宿，日停错了度。');
  ge('yuezhan', 54, '月居星虚房昴度', 1, 0, '月缠日宿', 6, mr, '星、虚、房、昴是日的宿，月停错了度。');

  ge('liushao', 20, '太阴在未宫柳度是', 2, 1, '月挂柳梢', 3, function (S) { return at(S.m, '未') && S.m.x === '柳'; }, '未宫末尾有一点柳宿，月停在那里就是挂柳梢。');
  [['tianmen', 19, '亥', '月在天门', '亥宫属乾，乾为天，所以叫天门。'],
   ['canghai', 21, '酉', '月在沧海', '月到酉宫，书里取名沧海。'],
   ['hantan', 22, '戌', '月照寒潭', '月到戌宫，书里取名寒潭。'],
   ['leimen', 23, '卯', '月坐雷门', '卯宫属震，震为雷，所以叫雷门。'],
   ['kunshan', 24, '申', '月在坤山', '申宫属坤，所以叫坤山。'],
   ['fengguang', 25, '巳', '月泊风光', '巳宫属巽，巽为风，所以叫风光。']].forEach(function (t) {
    ge(t[0], t[1], '太阴在' + t[2] + '宫是', 2, 1, t[3], 5, yuM(t[2]), t[4]);
    GE[t[0]].tong = '亥卯申巳'.indexOf(t[2]) >= 0;
  });
  ge('chaodou', 26, '月在丑宫是', 2, 1, '太阴朝斗', 5, yuM('丑'), '丑宫里有斗宿，月到这里叫朝斗。');
  GE.chaodou.tong = true;

  ge('dongxi', 15, '寅卯辰日东，申酉戌日西', 3, 1, '日东月西', 7, function (S) { return at(S.s, '寅卯辰') && at(S.m, '申酉戌'); }, '日从东边起，月在西边，各在自己那一头。');
  ge('nanbei', 16, '巳午未日南，亥子丑曰北', 3, 1, '日南月北', 7, function (S) { return at(S.s, '巳午未') && at(S.m, '亥子丑'); }, '南属火，日喜在南；北属水，月喜在北。');
  GE.nanbei.tong = true;
  ge('dedi', 10, '日居东南，月在西北，故曰得地', 3, 1, '阴阳得地', 8, function (S) { return at(S.s, SE) && at(S.m, NW); }, '寅到未是东南，归日；申到丑是西北，归月。');
  ge('xidong', 48, '谓之阴阳背行', 3, 0, '日西月东', 7, function (S) { return at(S.s, '申酉戌') && at(S.m, '寅卯辰'); }, '日该在东却在西，月该在西却在东，走反了。');
  ge('beinan', 49, '谓之日月相反', 3, 0, '日北月南', 7, function (S) { return at(S.s, '亥子丑') && at(S.m, '巳午未'); }, '日落到北边，月跑到南边，刚好反过来。');
  ge('shisuo', 55, '日居西北，月在东南，故云失所', 3, 0, '日月失所', 8, function (S) { return at(S.s, NW) && at(S.m, SE); }, '日月都站到了对方那半边。');

  ge('bingming', 9, '月本无光，借日为明，昼生合格', 4, 1, '日月并明', 9, zhou, '月的光是借来的，日在地平上才有得借。');
  ge('juhui', 56, '晦朔夜生，日既无光，月光安在', 4, 0, '阴阳俱晦', 1, function (S) { return !zhou(S) && S.s.z === S.m.z; }, '同宫正是晦朔，月没有光；又夜生，日也沉了。');
  ge('hanyue', 58, '冬月寒凝昼生者吉，乃阴倚阳暖', 4, 0, '寒月单行', 4, function (S) { return at(S.s, '寅丑子') && S.s.z !== S.m.z; },
    function (S) { return zhou(S) ? '日在寅丑子是冬三月。昼生有日来暖，就算有救。' : '日在寅丑子是冬三月。夜生没有日来暖，月更寒。'; });
  GE.hanyue.jiu = zhou; GE.hanyue.tong = true;

  ge('tonggong', 3, '日月共守一宫，是又谓阴阳得合', 5, 1, '日月同宫', 3, function (S) { return S.s.z === S.m.z; }, '一阴一阳同住一宫，叫得合。');
  ge('hebi', 28, '日月同宫，或对照，或三合皆是', 5, 1, '日月合璧', 4, function (S) { return [0, 4, 6].indexOf(gap(S)) >= 0; },
    function (S) { var d = gap(S); return (d === 0 ? '日月同在一宫' : d === 6 ? '日月隔着盘心正对' : '日月隔四宫，成三合') + '，彼此照得到。要庙旺才贵。'; });
  ge('yuchao', 4, '日在子宫，月在丑宫是', 5, 1, '日月遇朝', 2, function (S) { return at(S.s, '子') && at(S.m, '丑'); }, '子丑正对午未，日月隔盘朝着自己的家。');
  GE.yuchao.tong = true;
  ge('chaotian', 5, '日月同在亥宫是', 5, 1, '日月朝天', 2, function (S) { return at(S.s, '亥') && at(S.m, '亥'); }, '亥是天门，日月一同到天门，叫朝天。');
  ge('chaobei', 6, '日月同在巳宫是', 5, 1, '日月朝北', 2, function (S) { return at(S.s, '巳') && at(S.m, '巳'); }, '巳在亥的对面，日月同在巳宫，望着北边。');
  GE.chaobei.tong = true;
  ge('shouzhao', 7, '日月守身命宫，或对照身命宫是', 5, 1, '日月守照', 3, function (S) { return mod(S.s.z - S.g, 6) === 0 && mod(S.m.z - S.g, 6) === 0; }, '日月坐在命宫里叫守，在命宫对面叫照。');

  /* 拱是三合，夹是两旁（029-069、029-071）；宿主、命主另算，这里只看宫 */
  [['ming', 37, '日月拱命夹命宫', 0, '命'], ['cai', 38, '日月拱财夹财宫', 1, '财'], ['tian', 39, '日月拱田夹田宫', 3, '田'],
   ['guan', 40, '日月拱官夹官宫', 9, '官'], ['fu', 41, '日月拱福夹福宫', 10, '福'], ['qi', 42, '日月拱妻，夹妻宫', 6, '妻'],
   ['si', 43, '日月拱男女夹男女宫', 4, '嗣'], ['nu', 65, '日月拱奴夹奴宫', 5, '奴仆'], ['ji', 66, '日月拱夹疾厄，', 7, '疾厄'],
   ['qian', 67, '日月拱夹迁移，', 8, '迁移'], ['xiong', 68, '日月拱夹兄弟，', 2, '兄弟'], ['xiang', 69, '日月拱夹相貌，', 11, '相貌']].forEach(function (t) {
    var ok = t[1] < 45;
    ge('g_' + t[0], t[1], t[2], 6, ok ? 1 : 0, '日月拱夹' + t[4], 2, function (S) {
      var a = near(mod(S.g - t[3]), S.s.z), b = near(mod(S.g - t[3]), S.m.z);
      return a === -b && (Math.abs(a) === 1 || Math.abs(a) === 4);
    }, function (S) {
      var g = REN[t[3]].replace('命宫', '命') + '宫';
      return (gap(S) === 2 ? '日月一左一右，夹着' : '日月从三合两头拱着') + g + '。' + (ok ? '七强之一，故吉。' : '五弱之一，故凶。');
    });
    GE['g_' + t[0]].duan = t[4]; GE['g_' + t[0]].gong = t[3];
  });

  /* 总论 */
  function zong(k, n, q, go) { ju[k] = { at: '059-' + ('00' + n).slice(-3), q: q, go: go }; go.lun = k; }
  zong('n12', 27, '凡命中合一二格者，不贵必然大富', { s: '辰角', m: '未井', g: '卯', k: 'yueyuan' });
  zong('n34', 27, '合三四格者，非六卿之职即郎官之位', { s: '卯尾', m: '戌胃', g: '寅', k: 'hantan' });
  zong('n56', 27, '合五六格者非公侯即宰相之命也', { s: '巳翼', m: '亥危', g: '卯', k: 'hebi' });
  zong('jiu', 50, '犯忌格者，有救则吉，无救则凶', { s: '寅尾', m: '戌娄', g: '寅', k: 'hanyue' });
  zong('miao', 30, '日月合璧，须庙旺为贵', { s: '午星', m: '子危', g: '卯', k: 'hebi' });
  zong('qiang', 44, '日月拱夹七强者皆吉', { k: 'g_cai' });
  zong('ruo', 70, '日月拱夹，五弱者皆凶', { k: 'g_ji' });

  var ZU = [
    { t: '归垣', w: '日的家在午，月的家在未，拖回去看看。' },
    { t: '升殿', w: '盘边标了日宿、月宿，停上去看看。' },
    { t: '月到', w: '月走到哪一宫，就有哪一个格名。' },
    { t: '方位', w: '日归东南，月归西北，拖反了看看。' },
    { t: '昼夜', w: '转动命宫，地平跟着转，看日沉下去。' },
    { t: '会合', w: '让日月同宫、对照、三合，看合不合。', no: '互垣、联辉、包五星、包四余要有别的星，这台上没有。' },
    { t: '拱夹', w: '日月一边一个，看中间是哪一宫。', no: '禄马、斗贵、刃雄、孤寡等要先有年煞，这台上没有。' }
  ];

  var ALL = Object.keys(GE).map(function (k) { return GE[k]; });
  function shiHe(g, S) { return g.ji || (g.jiu && g.jiu(S)) ? 1 : 0; }   // 忌格得救，算在合的一边
  function hits(S) { return ALL.filter(function (g) { return g.pan(S); }).sort(function (a, b) { return a.xu - b.xu; }); }
  /* 走到某一格：路最短，另一边的格越少越好 */
  function find(k, S) {
    var g = GE[k], best = null, c = 1e9;
    if (g.pan(S)) return S;
    for (var n = 0; n < 12; n++) STOP.forEach(function (s) { STOP.forEach(function (m) {
      var T = { s: s, m: m, g: n }, d = Math.abs(near(S.s.p, s.p)) + Math.abs(near(S.m.p, m.p)) + 1.5 * Math.abs(near(S.g, n));
      if (d >= c || !g.pan(T)) return;
      var side = shiHe(g, T);
      d += 0.7 * ALL.filter(function (x) { return x.pan(T) && shiHe(x, T) !== side; }).length;
      if (d < c) { c = d; best = T; }
    }); });
    return best;
  }
  function read(v, S) { return v.s ? { s: stop(v.s[0], v.s[1]), m: stop(v.m[0], v.m[1]), g: Z.indexOf(v.g) } : find(v.k, S); }
  var START = { s: stop('巳', '翼'), m: stop('申', '参'), g: 3 };

  function init(el, api) {
    var S = START, zu = 0, pick = '', lun = '', seen = {}, pos = { s: S.s.p, m: S.m.p, g: S.g }, raf = 0, last = '';
    var C = 180, R = 76, f = function (n) { return n.toFixed(1); };
    function pt(p, r) { var a = (90 + p * 30) * Math.PI / 180; return [C + r * Math.cos(a), C + r * Math.sin(a)]; }
    function wai(p) { var q = pt(p, 158); return [C + (q[0] - C) * 1.045, q[1]]; }   // 外圈宫名：左右略放开
    function xy(p, r) { var q = pt(p, r); return f(q[0]) + ' ' + f(q[1]); }
    function arc(p, h, r) { return 'M' + xy(p - h, r) + 'A' + r + ' ' + r + ' 0 0 1 ' + xy(p + h, r); }
    function sect(z, r, q) { return arc(z, 0.5, q) + 'L' + xy(z + 0.5, r) + 'A' + r + ' ' + r + ' 0 0 0 ' + xy(z - 0.5, r) + 'Z'; }
    function text(p, r, t, c) { var q = pt(p, r); return '<text class="' + c + '" x="' + f(q[0]) + '" y="' + f(q[1]) + '">' + t + '</text>'; }

    var s = '<defs><clipPath id="ry-c"><circle cx="180" cy="180" r="116"/></clipPath><clipPath id="ry-l"><path class="liang"/></clipPath><radialGradient id="ry-g"><stop offset="0" class="ry-g0"/><stop offset=".45" class="ry-g1"/><stop offset="1" class="ry-g2"/></radialGradient></defs>';
    s += '<g clip-path="url(#ry-c)"><circle class="ry-ye" cx="180" cy="180" r="116"/><circle class="ry-zhou" cx="180" cy="180" r="116"/><circle class="ry-guang" r="150" fill="url(#ry-g)"/>' +
      '<g class="ry-di"><g class="ry-xing">' + [[62, 40], [88, 88], [120, 30], [40, 84], [142, 58], [12, 92], [168, 96], [103, 60], [28, 54], [74, 104], [135, 100], [152, 30]].map(function (t) {
        var a = (180 + t[0]) * Math.PI / 180; return '<circle cx="' + f(180 + t[1] * Math.cos(a)) + '" cy="' + f(180 + t[1] * Math.sin(a)) + '" r="1"/>';
      }).join('') + '</g><path class="ry-tu" d="M60 180H300V300H60Z"/><path class="ry-ping" d="M64 180H154M206 180H296"/></g></g>';
    for (var i = 0; i < 12; i++) s += '<path class="ry-gong" data-z="' + i + '" d="' + sect(i, 117, 147) + '"/>';
    for (i = 0; i < 12; i++) s += text(i, 132, Z[i], 'ry-zhi');
    STOP.forEach(function (t) {
      var r = RI.indexOf(t.x) >= 0, m = YUE.indexOf(t.x) >= 0;
      if (!r && !m && t.x !== '柳') return;
      var c = r ? ' is-ri' : m ? ' is-yue' : '';
      if (t.x === '柳' && Z[t.z] !== '未') return;
      s += '<path class="ry-xiu' + c + '" d="' + arc(t.p, t.w / 2 - 0.015, 113.5) + '"/>';
      if ('酉毕 亥危'.indexOf(Z[t.z] + t.x) < 0) s += text(t.p + ({ 房: 0.06, 心: -0.08, 毕: 0.12, 昴: 0.05 }[t.x] || 0), 103, t.x, 'ry-xm' + c);
    });
    s += '<g class="ry-lian"><path/><path/></g><text class="ry-zy" x="180" y="172"></text><text class="ry-shi" x="180" y="193"></text>';
    s += '<g class="ry-ren"></g>';
    s += '<g class="ry-h ry-ming" role="button" tabindex="0" aria-label="命宫，回车挪一宫"><circle class="ry-hit" r="25"/><rect x="-18" y="-12" width="36" height="24" rx="5"/><text>命宫</text></g>';
    s += '<g class="ry-h ry-yue" role="button" tabindex="0" aria-label="月，回车挪一宫"><circle class="ry-hit" r="27"/><circle class="an" r="16"/><path class="liang"/><text>月</text><text class="ry-an" clip-path="url(#ry-l)">月</text></g>';
    s += '<g class="ry-h ry-ri" role="button" tabindex="0" aria-label="日，回车挪一宫"><circle class="ry-hit" r="27"/><circle class="ti" r="17"/><text>日</text></g>';
    el.innerHTML = '<div class="ry-t"></div><p class="gt-wen"></p><div class="ry-pan"><svg viewBox="-4 10 368 340" role="group" aria-label="十二宫日月盘">' + s + '</svg></div><div class="gt-jie" aria-live="polite"></div><div class="ry-ge"></div>';
    var $ = function (q) { return el.querySelector(q); }, svg = $('svg');
    var nR = $('.ry-ri'), nM = $('.ry-yue'), nG = $('.ry-ming'), liang = el.querySelectorAll('.liang'), ren = $('.ry-ren'), lian = el.querySelectorAll('.ry-lian path'), gong = el.querySelectorAll('.ry-gong');
    ren.innerHTML = REN.slice(1).map(function (n) { return '<text>' + n + '</text>'; }).join('');

    /* 每帧：只挪位置与明暗 */
    function place() {
      var a = pt(pos.s, R), sep = Math.abs(near(pos.s, pos.m)) * 30, rm = sep >= 30 ? R : 40 + (R - 40) * Math.max(0, (sep - 15) / 15), b = pt(pos.m, rm), c = wai(pos.g);
      nR.setAttribute('transform', 'translate(' + f(a[0]) + ' ' + f(a[1]) + ')');
      nM.setAttribute('transform', 'translate(' + f(b[0]) + ' ' + f(b[1]) + ')');
      nG.setAttribute('transform', 'translate(' + f(c[0]) + ' ' + f(c[1]) + ')');
      Array.prototype.forEach.call(ren.children, function (t, i) { var q = wai(pos.g - i - 1); t.setAttribute('x', f(q[0])); t.setAttribute('y', f(q[1])); });
      /* 月相：离日越远越亮，亮的一边朝日 */
      var e = near(pos.m, pos.s) * Math.PI / 6, k = Math.cos(e), r = 16;
      var ld = 'M0 -16A16 16 0 0 1 0 16A' + f(Math.abs(k) * r) + ' 16 0 0 ' + (k > 0 ? 0 : 1) + ' 0 -16Z', lt = 'rotate(' + f(Math.atan2(a[1] - b[1], a[0] - b[0]) * 180 / Math.PI) + ')';
      Array.prototype.forEach.call(liang, function (n) { n.setAttribute('d', ld); n.setAttribute('transform', lt); });
      /* 地平随命宫转；日高则天亮 */
      var h = Math.sin((pos.s - pos.g) * Math.PI / 6), day = Math.max(0, Math.min(1, 0.45 + h * 1.5));
      $('.ry-di').setAttribute('transform', 'rotate(' + f((pos.g - 3) * 30) + ' 180 180)');
      $('.ry-zhou').style.opacity = f(day * 100) / 100;
      $('.ry-xing').style.opacity = f((1 - day) * 70) / 100;
      var gu = $('.ry-guang'); gu.setAttribute('cx', f(a[0])); gu.setAttribute('cy', f(a[1])); gu.style.opacity = f((0.35 + day * 0.65) * 100) / 100;
      line(a, b);
    }
    var goal = null;
    function line(a, b) {
      var d = ['', ''];
      if (goal === 'he') {   // 正对时让开盘心的字
        if (gap(S) === 6) d = [a, b].map(function (q) { var k = 30 / Math.max(30, Math.hypot(q[0] - C, q[1] - C)); return 'M' + f(q[0]) + ' ' + f(q[1]) + 'L' + f(C + (q[0] - C) * k) + ' ' + f(C + (q[1] - C) * k); });
        else d[0] = 'M' + f(a[0]) + ' ' + f(a[1]) + 'L' + f(b[0]) + ' ' + f(b[1]);
      }
      else if (goal !== null) d = [a, b].map(function (q) { return 'M' + f(q[0]) + ' ' + f(q[1]) + 'L' + xy(goal, 116); });
      lian[0].setAttribute('d', d[0]); lian[1].setAttribute('d', d[1]);
    }
    function walk(ms) {
      cancelAnimationFrame(raf);
      var from = { s: pos.s, m: pos.m, g: pos.g }, to = { s: near(from.s, S.s.p), m: near(from.m, S.m.p), g: near(from.g, S.g) }, t0 = 0;
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) ms = 0;
      function step(t) {
        t0 = t0 || t;
        var k = ms ? Math.min(1, (t - t0) / ms) : 1, e = 1 - Math.pow(1 - k, 3);
        ['s', 'm', 'g'].forEach(function (w) { pos[w] = from[w] + to[w] * e; });
        place();
        if (k < 1) raf = requestAnimationFrame(step);
      }
      if (ms) raf = requestAnimationFrame(step); else step(1);
    }

    function btn(g, t, c) { return '<button type="button" data-k="' + g.k + '" class="' + c + '"' + (t !== g.ming ? ' aria-label="' + g.ming + '"' : '') + '>' + t + '</button>'; }
    function names() {
      var H = hits(S);
      $('.ry-t').innerHTML = api.tabs(ZU.map(function (z) { return z.t; }), zu, 'data-zu');
      $('.gt-wen').textContent = ZU[zu].w;
      $('.ry-ge').innerHTML = [1, 0].map(function (j) {
        var a = ALL.filter(function (g) { return g.zu === zu && g.ji === j; });
        return a.length ? '<div class="ry-row"><i>' + (j ? '合' : '忌') + '</i><span>' + a.map(function (g) {
          return btn(g, g.duan || g.ming, H.indexOf(g) >= 0 ? (shiHe(g, S) ? 'good' : 'bad') : seen[g.k] ? 'yi' : 'wei');
        }).join('') + '</span></div>' : '';
      }).join('') + '<p class="ry-zhu">' + (ZU[zu].no || '淡的还没碰到，点它，日月自己走过去。') + '</p>';
    }
    /* 落定（或拖过一宿）：判格、写字 */
    function tell(force) {
      var key = S.s.p + '|' + S.m.p + '|' + S.g + '|' + pick;
      if (key === last && !force) return;
      last = key;
      var H = hits(S), m = H.filter(function (g) { return g.k === pick; })[0] || H[0], he = H.filter(function (g) { return shiHe(g, S); }), ji = H.filter(function (g) { return !shiHe(g, S); });
      H.forEach(function (g) { seen[g.k] = 1; });
      $('.ry-zy').textContent = zhou(S) ? '昼' : '夜';
      $('.ry-shi').textContent = shi(S) + '时';
      goal = !m ? null : m.gong !== undefined ? mod(S.g - m.gong) : m.k === 'hebi' && gap(S) ? 'he' : m.k === 'shouzhao' ? S.g : null;
      Array.prototype.forEach.call(gong, function (p, i) {
        p.setAttribute('class', 'ry-gong' + (goal === i ? (shiHe(m, S) ? ' is-good' : ' is-bad') : i === S.s.z || i === S.m.z ? ' is-on' : ''));
      });
      $('.ry-lian').setAttribute('class', 'ry-lian' + (m && !shiHe(m, S) ? ' is-bad' : ''));
      var wei = '<span class="ry-wei">日' + Z[S.s.z] + '宫' + S.s.x + '宿，月' + Z[S.m.z] + '宫' + S.m.x + '宿</span>';
      function row(a, n) { a = a.filter(function (g) { return g !== m; }); return a.length ? '<i>' + n + '</i>' + a.map(function (g) { return btn(g, g.ming, n === '也合' ? 'good' : 'bad'); }).join('') : ''; }
      if (m) {
        var li = typeof m.li === 'function' ? m.li(S) : m.li;
        $('.gt-jie').innerHTML = '<div class="ry-tou"><b class="' + (shiHe(m, S) ? 'good' : 'bad') + '">' + m.ming + '</b>' + (m.jiu && m.jiu(S) ? '<em>忌格有救</em>' : '') + wei + '</div><p>' + li + (m.tong ? '<span class="gt-tong">通用</span>' : '') + '</p><div class="ry-tong">' + row(he, '也合') + row(ji, '也犯') + '</div>';
      } else $('.gt-jie').innerHTML = '<div class="ry-tou"><b>没有格</b>' + wei + '</div><p>这样摆，书里没有立名目。再挪一宫试试。</p>';
      names();
      var n = he.length;
      api.light(m ? [m.k, lun || (ji.length || m.jiu ? 'jiu' : m.k === 'hebi' ? 'miao' : n > 4 ? 'n56' : n > 2 ? 'n34' : 'n12')] : []);
    }

    function hold(node, w) {
      api.drag(node, {
        start: function () { cancelAnimationFrame(raf); pick = lun = ''; node.classList.add('is-na'); svg.classList.add('is-tuo'); },
        move: function (p) {
          var dx = p.x - C, dy = p.y - C;
          if (dx * dx + dy * dy < 120) return;
          pos[w] = mod(Math.atan2(dy, dx) * 6 / Math.PI - 3);
          var T = { s: S.s, m: S.m, g: S.g };
          T[w] = w === 'g' ? mod(Math.round(pos.g)) : stopAt(pos[w]);
          S = T; tell(); place();
        },
        end: function () { node.classList.remove('is-na'); svg.classList.remove('is-tuo'); tell(); walk(280); }
      });
      node.addEventListener('keydown', function (ev) {
        if (ev.key !== 'Enter' && ev.key !== ' ') return;
        ev.preventDefault(); pick = lun = '';
        var T = { s: S.s, m: S.m, g: S.g };
        T[w] = w === 'g' ? mod(S.g + 1) : stop(Z[mod(S[w].z + 1)]);
        S = T; tell(); walk(280);
      });
    }
    hold(nR, 's'); hold(nM, 'm'); hold(nG, 'g');
    function go(v) {
      S = read(v, S); pick = v.k; lun = v.lun || ''; zu = GE[v.k].zu;
      tell(true); walk(700);
    }
    el.addEventListener('click', function (ev) {
      var t = ev.target.closest('[data-zu],[data-k]');
      if (!t) return;
      if (t.dataset.zu !== undefined) { zu = +t.dataset.zu; names(); var b = $('.ry-t [aria-selected="true"]'); if (b) b.focus({ preventScroll: true }); return; }
      var k = t.dataset.k, inGe = !!t.closest('.ry-ge');
      go({ k: k });
      var n = $((inGe ? '.ry-ge' : '.gt-jie') + ' [data-k="' + k + '"]'); if (n) n.focus({ preventScroll: true });
    });
    tell(); place();
    return { go: go };
  }

  function test(ok, text) {
    var hit = {}, all = [];
    for (var g = 0; g < 12; g++) STOP.forEach(function (s) { STOP.forEach(function (m) { all.push({ s: s, m: m, g: g }); }); });
    all.forEach(function (S) { ALL.forEach(function (x) { if (x.pan(S)) (hit[x.k] = hit[x.k] || []).push(S); }); });
    ok(Object.keys(XIU).join('').length === 12 && STOP.every(function (t) { return stopAt(t.p) === t && Math.abs(t.p - t.z) < 0.5; }), '停处不在本宫');
    ALL.forEach(function (x) {
      var H = hit[x.k] || [], t = text[ju[x.k].at];
      ok(H.length && H.length < all.length, x.ming + ' 没有位置触发');
      ok(t.indexOf(x.gong === undefined ? x.ming : '日月拱夹' + x.duan) === 0, x.ming + ' 名与原文不合');
      ok(typeof x.zu === 'number' && ZU[x.zu], x.ming + ' 无归类');
      var T = find(x.k, START);
      ok(T && x.pan(T), x.ming + ' 走不到');
      /* 原文写明「太阳／太阴在某宫」「日月同在某宫」的，逐宫核 */
      var q = /(太阳|太阴|日月同|日|月)(?:居|在)([子丑寅卯辰巳午未申酉戌亥])[宫位，。]/g, r, by = { s: {}, m: {} };
      while ((r = q.exec(t))) {
        if (r[1] !== '月' && r[1] !== '太阴') by.s[r[2]] = 1;
        if (r[1] !== '日' && r[1] !== '太阳') by.m[r[2]] = 1;
      }
      ['s', 'm'].forEach(function (w) {
        var cs = Object.keys(by[w]);
        if (cs.length === 1 && x.k !== 'fusang') ok(H.every(function (S) { return Z[S[w].z] === cs[0]; }), x.ming + ' 宫位与原文不合');
      });
    });
    function set(k, w, by) { var o = {}; hit[k].forEach(function (S) { o[by === 'x' ? S[w].x : Z[S[w].z]] = 1; }); return Object.keys(o).sort().join(''); }
    function srt(s) { return s.split('').sort().join(''); }
    /* 宿度：照 013、014、053、054 段里的四个字 */
    [['richan', 's', '059-013', /。日缠(.{4})/], ['yuechan', 'm', '059-014', /月缠(.{4})/], ['rizhan', 's', '059-053', /日居(.{4})/], ['yuezhan', 'm', '059-054', /月居(.{4})/]].forEach(function (a) {
      ok(set(a[0], a[1], 'x') === srt(a[3].exec(text[a[2]])[1]), GE[a[0]].ming + ' 宿与原文不合');
    });
    ok(set('liushao', 'm', 'x') === '柳' && set('diju', 's', 'x') === '星', '柳度、星度');
    /* 方位：照 015、016 段 */
    var E = /^日东月西。(...)日东，(...)日西/.exec(text['059-015']), N = /^日南月北。(...)日南，(...)曰北/.exec(text['059-016']);
    ok(set('dongxi', 's') === srt(E[1]) && set('dongxi', 'm') === srt(E[2]) && set('xidong', 's') === srt(E[2]) && set('xidong', 'm') === srt(E[1]), '东西');
    ok(set('nanbei', 's') === srt(N[1]) && set('nanbei', 'm') === srt(N[2]) && set('beinan', 's') === srt(N[2]) && set('beinan', 'm') === srt(N[1]), '南北');
    ok(set('dedi', 's') === srt(E[1] + N[1]) && set('dedi', 'm') === srt(E[2] + N[2]) && set('shisuo', 's') === srt(E[2] + N[2]), '得地失所');
    /* 正反两面不会同现；同宫必合璧；昼夜 */
    [['juyuan', 'shiyuan'], ['shengdian', 'shidian'], ['dongxi', 'xidong'], ['nanbei', 'beinan'], ['dedi', 'shisuo'], ['bingming', 'juhui']].forEach(function (p) {
      ok(!hit[p[0]].some(function (S) { return GE[p[1]].pan(S); }), GE[p[0]].ming + ' 与 ' + GE[p[1]].ming + ' 同现');
    });
    ok(hit.tonggong.every(GE.hebi.pan), '同宫未合璧');
    /* 019-014：太阳宫起生时，顺数至卯即命宫 */
    ok(/太阳宫起生时，顺数至卯止，即是命宫/.test(text['019-014']), '安命法');
    for (var s = 0; s < 12; s++) for (var h = 0; h < 12; h++) ok(shi({ s: { z: s }, g: mod(s + 3 - h) }) === Z[h], '生时与命宫不合');
    ok(hit.hanyue.some(zhou) && hit.hanyue.some(function (S) { return !zhou(S); }), '寒月两面');
    /* 拱夹：七强皆合，五弱皆忌；拱与夹都有 */
    ok(/拱者，三合也/.test(text['029-069']) && /夹者，两傍也/.test(text['029-071']), '拱夹释义');
    var qi = ALL.filter(function (x) { return x.gong !== undefined; });
    ok(qi.filter(function (x) { return x.ji; }).length === 7 && qi.filter(function (x) { return !x.ji; }).length === 5, '七强五弱');
    qi.forEach(function (x) { [2, 4].forEach(function (d) { ok(hit[x.k].some(function (S) { return gap(S) === d; }), x.ming + (d === 2 ? ' 缺夹' : ' 缺拱')); }); });
    Object.keys(ju).forEach(function (k) { var v = ju[k].go, T = read(v, START); ok(T && T.s && T.m && T.g >= 0 && GE[v.k].pan(T), k + ' 去处不存在'); });
    [['n12', 1, 2], ['n34', 3, 4], ['n56', 5, 6]].forEach(function (a) { var S = read(ju[a[0]].go, START), H = hits(S); ok(H.length >= a[1] && H.length <= a[2] && H.every(function (g) { return shiHe(g, S); }), a[0] + ' 合格之数不合'); });
    var M = read(ju.miao.go, START); ok(GE.shengdian.pan(M), '庙旺合璧');
    var J = read(ju.jiu.go, START), a = hits(J); ok(GE.hanyue.jiu(J) && a.length, '有救');
  }
  G.def('059', { zhi: '日月成格，不过是各归其位、昼夜得时、彼此照见。', ju: ju, init: init, test: test });
})();
