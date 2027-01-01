// kit: zhu
/* 123 煞印格／杂气印绶格 · 煞直冲日主，插进印，力道转弯；财来拆印 */
(function () {
  'use strict';
  var G = window.GJT, ba = G.ba;
  var ju = {
    shuai: { at: '123-011', q: '煞旺身衰煞不济，平生多事惹连邅', go: [0, {}] },
    hua:   { at: '123-001', q: '全赖印绶滋身化煞', go: [0, { put: { y: '壬午' } }] },
    po:    { at: '123-001', q: '煞旺财旺破印，反起凶而不吉', go: [0, { put: { y: '壬午', s: '戊辰' } }] },
    ji:    { at: '123-018', q: '忌逢申酉', go: [1, {}] },
    xi:    { at: '123-018', q: '乙酉生人喜见子午', go: [1, { put: { s: '丙子' } }] },
    kanli: { at: '123-007', q: '富贵坎离宫', go: [1, { put: { s: '壬午' } }] },
    kundui: { at: '123-007', q: '贫穷坤兑守', go: [1, { put: { s: '甲申' } }] },
    ju:    { at: '123-008', q: '六丙生人亥字多，煞星拘印反中和', go: [2, {}] },
    dong:  { at: '123-009', q: '东方行运兴名利', go: [2, { put: { d: '己卯' } }] },
    xifang: { at: '123-009', q: '运转西方受折磨', go: [2, { put: { d: '壬申' } }] },
    tou:   { at: '123-021', q: '此命杂气中月令透出丙丁火为印绶', go: [3, {}] },
    tan:   { at: '123-021', q: '行子运乃终，是贪财坏印也', go: [3, { put: { d: '戊子' } }] },
    chun:  { at: '123-061', q: '杂气印绶格清纯，天干透出始为真', go: [3, { s: '丁巳' }] }
  };
  var ti = [
    { t: '煞印相生', w: '庚煞直冲甲木。把壬水放进空着的月柱，再放戊土。',
      pan: { zhu: ['庚戌', '', '甲午', '甲戌'], tray: [{ t: '壬午', to: 'y' }, { t: '戊辰', to: 's' }] },
      duan: function (S) {
        var y = S.put.y, s = S.put.s;
        return y && s ? { b: '印被拆了', c: 'bad', s: '戊土是财，克住壬水。中间这座桥一断，庚金又直冲过来。', j: ['po'], links: 's.g×y.g -y.g>r.g n.g×r.g', marks: { 'y.g': 'hurt', 's.g': 'bad', 'n.g': 'bad' } }
          : y ? { b: '克变成了生', c: 'good', s: '庚金先去生壬水，壬水再来生甲木，煞的力气绕一道弯，成了扶身的。', j: ['hua'], links: 'n.g>y.g y.g>r.g -n.g×r.g', marks: { 'y.g': 'good' } }
          : s ? { b: '财去帮煞', c: 'bad', tong: 1, s: '没有印，戊土就去生庚金，煞更重。', j: ['shuai'], links: 's.g>n.g n.g×r.g', marks: { 'n.g': 'bad', 's.g': 'bad' } }
          : { b: '煞直冲日主', c: 'bad', s: '甲木没有根，庚金一路过来，中间没有人拦。', j: ['shuai'], links: 'n.g×r.g', marks: { 'n.g': 'bad' } };
      } },
    { t: '乙木酉月', w: '乙木生酉月，又坐酉，满眼是煞。挑一个时辰来救它。',
      pan: { zhu: ['戊戌', '辛酉', '乙酉', ''], tray: [{ t: '丙子', lab: '子时' }, { t: '壬午', lab: '午时' }, { t: '甲申', lab: '申时' }] },
      duan: function (S) {
        return {
          '': { b: '煞太重', c: 'bad', s: '辛金透在月上，酉又是它的根，乙木自己没有根。', j: ['ji'], links: 'y.g×r.g', marks: { 'y.g': 'bad' } },
          丙子: { b: '子水化煞', c: 'good', s: '子是坎宫。辛生癸，癸生乙，还是借印转弯。', j: ['xi'], links: 'y.g>s.癸 s.癸>r.g -y.g×r.g', marks: { 's.癸': 'good' } },
          壬午: { b: '午火制煞', c: 'good', s: '午是离宫，丁火直接克住辛金；干上的壬水又来生乙。', j: ['kanli'], links: 's.丁×y.g s.g>r.g -y.g×r.g', marks: { 'y.g': 'hurt', 's.丁': 'good' } },
          甲申: { b: '煞更重', c: 'bad', s: '坤兑是申酉，都是金地。庚金也来克，甲木坐在申上帮不动。', j: ['kundui'], links: 'y.g×r.g s.庚×r.g', marks: { 'y.g': 'bad', 's.庚': 'bad' } }
        }[S.put.s || ''];
      } },
    { t: '行运助印', w: '丙火逢三个亥，煞里带着印。往东走、往西走，各试一步运。',
      pan: { zhu: ['己亥', '乙亥', '丙子', '己亥'], yun: '', tray: [{ t: '己卯', lab: '东方' }, { t: '壬申', lab: '西方' }] },
      duan: function (S) {
        return {
          '': { b: '煞里有印', c: 'good', s: '亥藏壬水，是煞，也藏甲木，是印。乙木透出来，水都去生木。', j: ['ju'], links: 'y.壬>y.g y.g>r.g', marks: { 'y.g': 'good' } },
          己卯: { b: '印得了根', c: 'good', s: '东方是木。乙木有卯作根，水再多也化得动。', j: ['dong'], links: 'y.壬>y.g y.g>r.g d.乙>r.g', marks: { 'y.g': 'good', 'd.乙': 'good' } },
          壬申: { b: '印被金伤', c: 'bad', s: '西方是金，是丙火的财。金克乙木，又生壬水，煞没人化了。', j: ['xifang'], links: 'd.庚×y.g -y.g>r.g d.g×r.g', marks: { 'y.g': 'hurt', 'd.g': 'bad' } }
        }[S.put.d || ''];
      } },
    { t: '贪财坏印', w: '戌库里的火透到月上，成了印。走一步子运，再点时柱换掉癸水。',
      note: function (S) { return S.c['s.g'] === '癸' ? '书中例：葛待诏。' : '原例葛待诏是癸丑时，这里换成丁巳来比。'; },
      pan: { zhu: ['庚寅', '丙戌', '戊子', '癸丑'], yun: '', slots: { s: ['癸丑', '丁巳'] }, tray: [{ t: '戊子', lab: '子运' }] },
      duan: function (S) {
        var d = S.put.d;
        return S.c['s.g'] === '癸'
          ? d ? { b: '财把印打坏了', c: 'bad', s: '子运是癸水的根，时上的财得了势，一齐来灭丙火。', j: ['tan'], links: 's.g×y.g d.癸×y.g -y.g>r.g', marks: { 'y.g': 'hurt', 's.g': 'bad', 'd.癸': 'bad' } }
              : { b: '有印，旁边有财', c: '', s: '丙火生戊土，是好的。时上癸水能克它，眼下还不算强。', j: ['tou'], links: 'y.g>r.g s.g×y.g', marks: { 'y.g': 'good' } }
          : d ? { b: '伤不到底', c: '', tong: 1, s: '书里没写这一格。干上没有财接应，丙丁两个印还站得住。', j: ['chun'], links: 'd.癸×s.g y.g>r.g', marks: { 'y.g': 'good' } }
              : { b: '印清', c: 'good', s: '丙丁都透出来生戊土，干上没有财。', j: ['chun'], links: 'y.g>r.g s.g>r.g', marks: { 'y.g': 'good' } };
      } }
  ];
  G.def('123', G.zhuTai({
    zhi: '煞来克我，中间有印接住，就变成生我。', ju: ju, ti: ti,
    more: function (ok, each) {
      ok(ba.gen('甲', ['戌', '午', '戌']).you === false && ba.gen('乙', ['戌', '酉', '酉']).you === false, '日主不该有根');
      each(0, function (S, R) { ok((S.has('壬') && !S.has('戊')) === (R.c === 'good'), '化煞不合 ' + S.zhu); });
      ok(ba.cang('申')[0] === '庚' && ba.cang('亥').join('') === '壬甲', '藏干不合');
    }
  }));
})();
