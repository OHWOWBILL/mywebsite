// kit: zhu
/* 122 食神格／伤官格 · 同一个局、同一步运，食神与伤官两样结果 */
(function () {
  'use strict';
  var G = window.GJT, ba = G.ba;
  var ju = {
    shi:    { at: '122-014', q: '申时戊日食神奇', go: [0, {}] },
    hun:    { at: '122-001', q: '四柱忌印绶官煞', go: [0, { put: { d: '乙丑' } }] },
    xiao:   { at: '122-015', q: '甲丙卯寅来克破，遇而不遇主孤凄', go: [0, { put: { d: '丙寅' } }] },
    shicai: { at: '122-016', q: '食神生旺喜生财，日主刚强福禄来', go: [0, { put: { d: '癸亥' } }] },
    wu:     { at: '122-032', q: '伤官务要伤尽', go: [0, { s: '辛酉' }] },
    guan:   { at: '122-032', q: '伤官见官，为祸百端', go: [0, { s: '辛酉', put: { d: '乙丑' } }] },
    buyi:   { at: '122-001', q: '得此者不宜印绶', go: [0, { s: '辛酉', put: { d: '丙寅' } }] },
    youzhi: { at: '122-072', q: '伤官不可例言凶，有制还他衣禄丰', go: [0, { s: '辛酉', put: { d: '丙寅' } }] },
    shangcai: { at: '122-074', q: '财有官无是福基', go: [0, { s: '辛酉', put: { d: '癸亥' } }] },
    jin:    { at: '122-061', q: '此格伤官伤尽，柱中多火', go: [1, {}] },
    bei:    { at: '122-061', q: '喜行北方水旺之乡，去火存金', go: [1, { put: { d: '壬子' } }] },
    yun:    { at: '122-032', q: '一逢官运，必然见祸', go: [1, { put: { d: '乙卯' } }] },
    bujin:  { at: '122-032', q: '伤之不尽，官来乘旺，其祸不可言', go: [1, { s: '乙卯' }] },
    jinshui: { at: '122-063', q: '金水伤官要见官', go: [2, {}] }
  };
  var ti = [
    { t: '食神与伤官', w: '把官运乙丑拖到「运」上。再点时柱，食神换成伤官，走同一步运。',
      note: function (S) { return S.c['s.g'] === '庚' ? '书中例：蜀王。' : '原例蜀王是庚申时，这里换成辛酉来比。'; },
      pan: { zhu: ['己未', '戊辰', '戊辰', '庚申'], yun: '', slots: { s: ['庚申', '辛酉'] }, tray: ['乙丑', '丙寅', '癸亥'], di: true },
      duan: function (S) {
        var d = S.put.d || '';
        return S.c['s.g'] === '庚' ? {
          '': { b: '食神清', c: 'good', s: '戊土生出庚金，庚又坐申，只有一位，没有官煞和印来搅。', j: ['shi'], links: 'r.g>s.g', marks: { 's.g': 'good' } },
          乙丑: { b: '官来，只是不清', c: '', tong: 1, s: '乙和庚相合，彼此牵住，打不起来。书里也忌食神见官，没说成大祸。', j: ['hun'], links: 'r.g>s.g s.g=d.g', marks: {} },
          丙寅: { b: '枭神夺食', c: 'bad', s: '丙是偏印，克住庚金，寅又冲申。食神上下都伤，有等于没有。', j: ['xiao'], links: 'd.g×s.g s.z!d.z -r.g>s.g', marks: { 's.g': 'hurt', 'd.g': 'bad' } },
          癸亥: { b: '食神生财', c: 'good', s: '戊生庚，庚生癸，一路顺下去，力气有了去处。', j: ['shicai'], links: 'r.g>s.g s.g>d.g', marks: { 'd.g': 'good' } }
        }[d] : {
          '': { b: '伤官，就怕官来', c: '', s: '干上没有官，眼下无事。辰、未里还藏着乙木，不算伤尽。', j: ['wu'], links: 'r.g>s.g', marks: { 'n.乙': 'at', 'y.乙': 'at', 'r.乙': 'at' } },
          乙丑: { b: '伤官见官', c: 'bad', s: '同是这步乙丑，庚跟它合，辛却直接去克。官被打伤，祸就来了。', j: ['guan'], links: 'r.g>s.g s.g×d.g', marks: { 'd.g': 'hurt', 's.g': 'bad' } },
          丙寅: { b: '两说并存', c: '', s: '丙来合住辛，伤官收敛。一句说不宜见印，一句说有制反而好。', j: ['buyi', 'youzhi'], links: 's.g=d.g', marks: {} },
          癸亥: { b: '伤官生财', c: 'good', s: '辛去生癸，有财可生，就不去找官的麻烦。', j: ['shangcai'], links: 'r.g>s.g s.g>d.g', marks: { 'd.g': 'good' } }
        }[d];
      } },
    { t: '伤官伤尽', w: '伤尽，是一点官都没有。走一步运试试，再点时柱，让官留在局里。',
      note: function (S) { return S.c['s.g'] === '丁' ? '书中例：长寿平章。' : '原例长寿平章是丁巳时，这里换成乙卯来比。'; },
      pan: { zhu: ['壬戌', '己酉', '戊午', '丁巳'], yun: '', slots: { s: ['丁巳', '乙卯'] }, tray: ['壬子', '乙卯'], di: true },
      duan: function (S) {
        var d = S.put.d || '';
        return S.c['s.g'] === '丁' ? {
          '': { b: '伤尽了', c: 'good', s: '酉里辛金是伤官。四柱找不到一点木，它没有官可伤。', j: ['jin'], links: 'r.g>y.辛', marks: { 'y.辛': 'good' } },
          壬子: { b: '去火存金', c: 'good', s: '午、巳的火太多，要烧坏酉金。水运把火压下去，金就保住了。', j: ['bei'], links: 'r.g>y.辛 d.g×s.丙 r.z!d.z', marks: { 'y.辛': 'good', 's.丙': 'hurt' } },
          乙卯: { b: '官运一到就坏', c: 'bad', s: '局里伤尽，运上却送来一个官，辛金正好克它，卯酉又相冲。', j: ['yun'], links: 'y.辛×d.g y.z!d.z', marks: { 'd.g': 'hurt' } }
        }[d] : {
          '': { b: '没伤尽', c: 'bad', s: '官就露在时上，辛金天天跟它打。', j: ['bujin'], links: 'y.辛×s.g y.z!s.z', marks: { 's.g': 'hurt' } },
          壬子: { b: '水去帮官', c: 'bad', tong: 1, s: '书里没写这一格。同是水运，局里有木，水就去生木，官更旺，争得更凶。', j: ['bujin'], links: 'd.g>s.g y.辛×s.g y.z!s.z', marks: { 's.g': 'hurt' } },
          乙卯: { b: '官上加官', c: 'bad', s: '局里那个还没伤尽，运上又来一个。', j: ['bujin'], links: 'y.辛×s.g y.辛×d.g y.z!s.z', marks: { 's.g': 'hurt', 'd.g': 'hurt' } }
        }[d];
      } },
    { t: '金水例外', w: '伤官都怕官，唯独金水这一家要见官。点时柱，把丁火拿走比一比。',
      note: function (S) { return S.c['s.g'] === '丁' ? '书中例：严丞相。' : '原例严丞相是丁丑时，这里换成戊寅来比。'; },
      pan: { zhu: ['乙丑', '戊子', '庚午', '丁丑'], slots: { s: ['丁丑', '戊寅'] } },
      duan: function (S) {
        return S.c['s.g'] === '丁'
          ? { b: '要见官', c: 'good', tong: 1, s: '庚金生在子月，金寒水冷。丁火正官来，正好给它取暖。', j: ['jinshui'], links: 'r.g>y.癸 s.g×r.g', marks: { 's.g': 'good' } }
          : { b: '少了那点火', c: '', tong: 1, s: '丁火只藏在午里，没有透出来，这一局还是冷。', j: ['jinshui'], links: 'r.g>y.癸', marks: { 'r.丁': 'at' } };
      } }
  ];
  G.def('122', G.zhuTai({
    zhi: '同是日主生出来的，食神怕枭，伤官怕官。', ju: ju, ti: ti,
    more: function (ok, each) {
      ok(ba.shishen('戊', '庚') === '食神' && ba.shishen('戊', '辛') === '伤官' && ba.shishen('戊', '乙') === '正官' && ba.shishen('戊', '丙') === '偏印' && ba.shishen('戊', '癸') === '正财', '十神不合');
      each(0, function (S, R) { if (S.yun[0] === '乙') ok((R.c === 'bad') === (S.c['s.g'] === '辛'), '同来一官，两样不合'); });
      each(1, function (S, R) { var n = S.cang('乙').length + S.cang('甲').length + (S.has('乙') ? 1 : 0); ok((n === 0) === (R.c === 'good'), '伤尽不合 ' + S.zhu + S.yun); });
    }
  }));
})();
