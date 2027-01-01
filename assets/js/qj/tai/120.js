// kit: zhu
/* 120 印绶格 · 印被财打断，挑一个字来救；印太多，反要财来 */
(function () {
  'use strict';
  var G = window.GJT, ba = G.ba;
  var ju = {
    yuan: { at: '120-033', q: '印绶无亏享福田', go: [0, {}] },
    po:   { at: '120-001', q: '大忌柱中，财伤印绶', go: [0, { n: '甲子' }] },
    bi:   { at: '120-001', q: '如行运去财便发，比劫去财', go: [0, { n: '甲子', put: { s: '庚寅' } }] },
    guan: { at: '120-001', q: '四柱喜见官星七煞', go: [0, { n: '甲子', put: { s: '丙申' } }] },
    ping: { at: '120-039', q: '印绶不宜身太旺，纵然无事也平常', go: [0, { put: { s: '庚寅' } }] },
    piao: { at: '120-051', q: '木逢壬癸水漂流，日主无根罔度秋', go: [1, {}] },
    fan:  { at: '120-052', q: '岁运若逢财旺运，反凶为吉遇王侯', go: [1, { put: { d: '戊戌' } }] },
    tu:   { at: '120-062', q: '木以水为印，以土为财，喜行土运，以止水流则吉' },
    xi:   { at: '120-031', q: '月逢印绶喜官星，运入官乡福必清', go: [2, { put: { d: '癸亥' } }] },
    jue:  { at: '120-032', q: '死绝运临身不利，后行财运百无成', go: [2, { put: { d: '辛酉' } }] },
    liang: { at: '120-040', q: '除非原命多官煞，却有声名作栋梁', go: [2, { put: { d: '丁巳' } }] },
    yong: { at: '120-001', q: '行官印运便发', go: [2, {}] }
  };
  var ti = [
    { t: '财来破印',
      w: function (S) { return S.c['n.g'] === '己' ? '戊土是印，正生着辛金。点年柱，换成甲木财星，看它断不断。' : S.put.s ? '点时柱拿走，换另一个字再试。' : '印被甲木打断了。从下面挑一个字放进时柱，哪个救得回来？'; },
      pan: { zhu: ['己巳', '戊辰', '辛酉', ''], slots: { n: ['己巳', '甲子'] }, tray: [{ t: '庚寅', to: 's' }, { t: '丙申', to: 's' }, { t: '癸巳', to: 's' }], one: true },
      duan: function (S) {
        var s = S.put.s || '';
        if (S.c['n.g'] === '己') return {
          '': { b: '印得好好的', c: 'good', s: '戊土当令，生着辛金，旁边没有财来碰它。', j: ['yuan'], links: 'y.g>r.g', marks: { 'y.g': 'good' } },
          庚寅: { b: '多出来的帮手', c: '', s: '没有财要去赶，庚金来了只是让自己更旺，反而平常。', j: ['ping'], links: 'y.g>r.g', marks: { 'y.g': 'good' } },
          丙申: { b: '官生印，印生我', c: 'good', s: '丙火是官，先生戊土，印更有源头。', j: ['guan'], links: 's.g>y.g y.g>r.g', marks: { 'y.g': 'good', 's.g': 'good' } },
          癸巳: { b: '印还在', c: '', tong: 1, s: '癸水是食神。眼下没有财让它去生，伤不到戊土。', j: ['yuan'], links: 'y.g>r.g r.g>s.g', marks: { 'y.g': 'good' } }
        }[s];
        return {
          '': { b: '印断了', c: 'bad', s: '甲木是辛金的财。它克住戊土，印就生不到日主。', j: ['po'], links: 'n.g×y.g -y.g>r.g', marks: { 'y.g': 'hurt', 'n.g': 'bad' } },
          庚寅: { b: '比劫去财，救回来', c: 'good', s: '庚金和辛金是一家。它去克住甲木，戊土腾出手，又来生身。', j: ['bi'], links: 's.g×n.g y.g>r.g', marks: { 's.g': 'good', 'y.g': 'good', 'n.g': 'hurt' } },
          丙申: { b: '官在中间接住', c: 'good', tong: 1, s: '甲木去生丙火，丙火再生戊土。财绕了一道，反来帮印。', j: ['guan'], links: 'n.g>s.g s.g>y.g y.g>r.g', marks: { 's.g': 'good', 'y.g': 'good' } },
          癸巳: { b: '越救越坏', c: 'bad', tong: 1, s: '癸水是食神，它生甲木，财更重了，戊土伤得更深。', j: ['po'], links: 's.g>n.g n.g×y.g -y.g>r.g', marks: { 'y.g': 'hurt', 'n.g': 'bad', 's.g': 'bad' } }
        }[s];
      } },
    { t: '印太多', w: '满盘是水，甲木漂着，没有根。试三步运，看哪一步让它停下来。',
      pan: { zhu: ['壬子', '壬子', '甲申', '壬申'], yun: '', tray: [{ t: '戊戌', lab: '财运' }, { t: '癸酉', lab: '印运' }, { t: '甲寅', lab: '比运' }], one: true },
      duan: function (S) {
        return {
          '': { b: '水大木漂', c: 'bad', s: '印本来生我，来得太多，木反而站不住。', j: ['piao'], links: 'y.g>r.g s.g>r.g', marks: { 'n.g': 'bad', 'y.g': 'bad', 's.g': 'bad', 'r.g': 'hurt' } },
          戊戌: { b: '财反而是救星', c: 'good', s: '戊土是财，把水挡住，木才有土可扎。上一题它是祸，这里它是福。', j: ['fan', 'tu'], links: 'd.g×s.g d.g×y.g', marks: { 'd.g': 'good' } },
          癸酉: { b: '水上加水', c: 'bad', s: '金又生水，印更多，木漂得更远。', j: ['piao'], links: 'd.g>r.g s.g>r.g', marks: { 'd.g': 'bad', 's.g': 'bad', 'r.g': 'hurt' } },
          甲寅: { b: '有了根', c: 'good', tong: 1, s: '书里只说无根才漂。寅里有甲木本气，日主踩得住，水就成了养分。', j: ['piao'], links: 's.g>r.g', marks: { 'd.甲': 'good', 'd.z': 'good' } }
        }[S.put.d || ''];
      } },
    { t: '走什么运', w: '乙木是印，癸水是官，格已成。把三步运一个个放上去，看印怎样。', note: '书中例：陈都宪。',
      pan: { zhu: ['癸未', '乙卯', '丙子', '癸巳'], yun: '', tray: [{ t: '癸亥', lab: '官运' }, { t: '辛酉', lab: '财运' }, { t: '丁巳', lab: '劫运' }], one: true },
      duan: function (S) {
        return {
          '': { b: '官印都在', c: 'good', s: '癸水生乙木，乙木生丙火，一路顺着来。', j: ['yong'], links: 'n.g>y.g y.g>r.g', marks: { 'y.g': 'good' } },
          癸亥: { b: '官来添源头', c: 'good', s: '官运再来生印，亥里又藏甲木，印更有力。', j: ['xi'], links: 'd.g>y.g y.g>r.g', marks: { 'y.g': 'good', 'd.g': 'good', 'd.甲': 'good' } },
          辛酉: { b: '印的根断了', c: 'bad', s: '辛金是财，直克乙木。酉又冲卯，木在金地正是死绝。', j: ['jue'], links: 'd.g×y.g d.z!y.z -y.g>r.g', marks: { 'y.g': 'hurt', 'd.g': 'bad', 'y.z': 'hurt' } },
          丁巳: { b: '身旺，靠官撑住', c: '', s: '印多身又旺，本来平常。这张盘原有两重官星，才不至于闲着。', j: ['ping', 'liang'], links: 'n.g×d.g y.g>r.g', marks: { 'n.g': 'good', 's.g': 'good' } }
        }[S.put.d || ''];
      } }
  ];
  G.def('120', G.zhuTai({
    zhi: '印怕财来打坏；印太多了，反要财来挡。', ju: ju, ti: ti,
    more: function (ok, each) {
      each(0, function (S, R) { var cai = S.has('甲'), s = S.put.s; ok((R.c === 'bad') === (cai && s !== '庚寅' && s !== '丙申'), '救印不合 ' + S.zhu); });
      ok(ba.shishen('辛', '甲') === '正财' && ba.shishen('辛', '戊') === '正印' && ba.shishen('辛', '丙') === '正官' && ba.shishen('辛', '庚') === '劫财', '十神');
      ok(!ba.gen('甲', ['子', '子', '申', '申']).you && ba.gen('甲', ['寅']).zhong === '重', '甲木无根');
      ok(ba.cs('乙', '亥') === '死' && ba.cs('甲', '申') === '绝', '死绝');
    }
  }));
})();
