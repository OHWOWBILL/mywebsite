// kit: zhu yan
/* 086 五言独步／四言独步 · 一句配一个让它成立的局，点一柱换字就把它推翻。
   每题四柱只有一两柱可换，换出来的几局恰好各归一句 */
(function () {
  'use strict';
  var G = window.GJT;
  function pan(zhu, slots, o) { return Object.assign({ zhu: zhu, slots: slots, yun: null, tray: null, one: false }, o); }
  function T(t, at, v, po) { var f = {}; f[at] = v; return { t: t, ok: function (S) { return S.c[at + '.g'] + S.c[at + '.z'] === v; }, fix: f, po: po }; }
  var P = [
    pan(['戊子', '辛酉', '甲寅', '丁卯'], { n: ['戊子', '癸亥'], s: ['丁卯', '乙丑'] }),
    pan(['甲午', '丙寅', '甲辰', '戊辰'], { n: ['甲午', '己未'], y: ['丙寅', '丙子'] }),
    pan(['乙亥', '己丑', '甲辰', '丙寅'], { n: ['乙亥', '乙未', '乙卯'], y: ['己丑', '乙酉'] }),
    pan(['戊子', '甲寅', '甲子', '癸酉'], { s: ['癸酉', '丙寅'] }, { yun: '', tray: [{ t: '丁巳', to: 'd', lab: '火运' }, { t: '壬子', to: 'd', lab: '水运' }, { t: '戊辰', to: 'd', lab: '土运' }] })
  ];
  function yun(t, v) { return { t: t, ok: function (S) { return S.put.d === v; }, fix: { put: { d: v } } }; }
  var JIN = function () { return T('时带金神', 's', '癸酉', '时柱换掉，就不是金神，走什么运都用不上这一句。'); };
  var duan = {
    mao: { at: '086-096', q: '八月官星，大忌卯丁', qi: P[0], jie: '官星破了', ji: -1, li: '丁火克辛金，卯木冲酉金，官的干支两头都受伤。',
      tiao: [T('时上丁卯', 's', '丁卯', '时上没有丁卯，就没有东西来伤官。'), T('没有癸水', 'n', '戊子', '年上来了癸水克住丁火，这一句就不灵了。')], xian: 's.g×y.g s.z!y.z', se: { 'y.g': 'hurt', 's.g': 'bad' } },
    bing: { at: '086-002', q: '格中如去病，财禄两相随', qi: P[0], jie: '去了病，反而贵', ji: 1, li: '丁火是病，癸水是药。癸克住丁，辛官又站得稳。', dui: 'mao',
      tiao: [T('有病：丁卯', 's', '丁卯', '没有病，药也就用不上。'), T('有药：癸水', 'n', '癸亥', '药撤了，丁火又来伤官。')], xian: 'n.g×s.g -s.g×y.g', se: { 'n.g': 'good', 's.g': 'hurt' } },
    wu: { at: '086-001', q: '有病方为贵，无伤不是奇', qi: P[0], jie: '没病，也就平常', ji: 0, li: '官星干净，没有人伤它，也显不出谁的功劳。',
      tiao: [T('没有丁卯', 's', '乙丑', '丁卯一来，局里就有了病。')], se: { 'y.g': 'at' } },
    duo: { at: '086-108', q: '时上偏财，怕逢兄弟', qi: P[1], jie: '兄弟夺财', ji: -1, li: '甲木自己够旺了，年上又一个甲，只会来分时上的戊土。',
      tiao: [T('年上有甲', 'n', '甲午', '没有兄弟来争，财就归自己。'), T('月令不是印', 'y', '丙寅', '月令换成印，兄弟反倒成了帮手。')], xian: 'n.g×s.g', se: { 'n.g': 'bad', 's.g': 'hurt' } },
    hu: { at: '086-109', q: '月印逢财，比肩不忌', qi: P[1], jie: '兄弟护印', ji: 1, li: '月令子水是印，怕戊土来克。同一个甲，这回是替印挡财。', dui: 'duo',
      tiao: [T('月令是印', 'y', '丙子', '月令不是印，就没有东西要护。'), T('年上有甲', 'n', '甲午', '兄弟走了，印没有人挡。')], xian: 'n.g×s.g -s.g×y.癸', se: { 'n.g': 'good', 's.g': 'hurt' } },
    shang: { at: '086-101', q: '印无比肩，忌见财伤', qi: P[1], jie: '财来伤印', ji: -1, li: '年上换成己土，财更多，印前头没有人挡。',
      tiao: [T('月令是印', 'y', '丙子'), T('年上无比肩', 'n', '己未', '有甲木克住土，印就伤不着。')], xian: 's.g×y.癸 n.g×y.癸', se: { 'y.癸': 'hurt', 's.g': 'bad' } },
    wang: { at: '086-041', q: '月生逢主旺，贵气福重添', qi: P[1], jie: '身旺，财归自己', ji: 1, li: '甲生寅月，身子够硬，没有兄弟来分，戊土担得住。',
      tiao: [T('月令身旺', 'y', '丙寅'), T('年上无比肩', 'n', '己未', '兄弟一到，又要来分财。')], xian: 'r.g×s.g', se: { 's.g': 'good' } },
    ku: { at: '086-078', q: '财官临库，不冲不发', qi: P[2], jie: '库没有开', ji: 0, li: '辛是官，己是财，都收在丑库里。没有未来冲，取不出来。',
      tiao: [T('月令丑库', 'y', '己丑'), { t: '没有未冲', ok: function (S) { return S.c['n.z'] !== '未'; }, fix: { n: '乙亥' }, po: '未把库冲开了。' }], se: { 'y.辛': 'dim', 'y.己': 'dim' } },
    kai: { ju: 'ku', qi: P[2], jie: '一冲，库开了', ji: 1, li: '未来冲丑，库门一开，里头的财官才用得上。', dui: 'po',
      tiao: [T('月令丑库', 'y', '己丑', '月令换掉，就不是库，用不着冲。'), T('年支未来冲', 'n', '乙未', '没有冲，库又关上了。')], xian: 'n.z!y.z', se: { 'y.辛': 'good', 'y.己': 'good' } },
    po: { at: '086-080', q: '提纲有用，最怕刑冲', qi: P[2], jie: '一冲，官坏了', ji: -1, li: '酉就是官星本身，摆在明处。卯来冲它，直接受伤。', dui: 'kai',
      tiao: [T('月令酉官', 'y', '乙酉', '月令不是酉，卯冲不着官。'), T('年支卯来冲', 'n', '乙卯', '冲的人走了，官就安稳。')], xian: 'n.z!y.z', se: { 'y.辛': 'hurt' } },
    an: { at: '086-114', q: '月令财官，遇之发福', qi: P[2], jie: '官星安稳', ji: 1, li: '官在月令上，没有人冲，本来就用得着。',
      tiao: [T('月令酉官', 'y', '乙酉'), { t: '没有卯冲', ok: function (S) { return S.c['n.z'] !== '卯'; }, fix: { n: '乙亥' }, po: '卯来冲酉，官坐不稳。' }], se: { 'y.辛': 'good' } },
    huo: { at: '086-127', q: '更行火地，名利当时', qi: P[3], jie: '火来炼金，成名', ji: 1, li: '金神性子硬，像没打过的铁。火运一到，才炼得成器。',
      tiao: [JIN(), yun('行火运', '丁巳')], xian: 'd.g×s.辛', se: { 's.辛': 'good' } },
    shui: { at: '086-131', q: '水乡不发，土重名真', qi: P[3], jie: '水乡不发', ji: -1, li: '水正好灭火。火起不来，金神就没有人管。',
      tiao: [JIN(), yun('行水运', '壬子')], xian: 's.辛>d.g', se: { 'd.g': 'bad' } },
    tu: { ju: 'shui', qi: P[3], jie: '土重，名真', ji: 1, li: '甲生春月，木旺，戊土是它的财，也养着酉金。',
      tiao: [JIN(), yun('行土运', '戊辰')], xian: 'd.g>s.辛 r.g×d.g', se: { 'd.g': 'good' } },
    huozhi: { at: '086-128', q: '甲日金神，偏宜火制', qi: P[3], jie: '金神等火', ji: 0, li: '甲日酉时，带了金神。原局没有火透出来，要看行运。',
      tiao: [JIN(), { t: '还没走运', ok: function (S) { return !S.put.d; }, fix: { put: {} }, po: '运已经来了。' }], se: { s: 'at' } }
  };
  G.yan.tai('086', {
    zhi: '口诀一句只管一种局，改掉一个字就不灵。',
    qi: P[0], max: 1, kong: '时柱不是金神，这几句都管不着它。',
    scene: function (host, api, onChange) { return G.zhu(host, Object.assign({ onChange: onChange, hint: true }, P[0])); },
    ti: [
      { t: '病与药', w: '时上丁卯来伤官。点年柱，换成癸水试试。', qi: P[0], di: P[0], ids: ['mao', 'bing', 'wu'] },
      { t: '兄弟好坏', w: '年上甲来分戊土。点月柱换成子，它反而有功。', qi: P[1], di: P[1], ids: ['duo', 'hu', 'shang', 'wang'] },
      { t: '冲开与冲坏', w: '财官锁在丑库里。点年柱，换一个未来冲它。', qi: P[2], di: P[2], ids: ['ku', 'kai', 'po', 'an'] },
      { t: '金神', w: '时柱癸酉叫金神。把火运、水运、土运轮流拖进去。', qi: P[3], di: P[3], ids: ['huozhi', 'huo', 'shui', 'tu'] }
    ],
    duan: duan,
    test: function (ok) {
      P.forEach(function (p, i) {                                                          // 每副四柱、每个可换的字都合两遁
        var ks = Object.keys(p.slots);
        (function go(n, z) {
          if (n === ks.length) { var e = G.ba.okPan(z); return ok(!e, '第' + i + '题 ' + z + ' ' + e); }
          p.slots[ks[n]].forEach(function (v) { var y = z.slice(); y['nyrs'.indexOf(ks[n])] = v; go(n + 1, y); });
        })(0, p.zhu);
      });
      ok(G.ba.chong('未', '丑') && G.ba.chong('卯', '酉'), '冲');
      ok(G.ba.shishen('甲', '辛') === '正官' && G.ba.shishen('甲', '丁') === '伤官' && G.ba.shishen('甲', '戊') === '偏财', '十神');
    }
  });
})();
