// kit: zhu
/* 119 正官格／偏官格／七煞格 · 官要清，煞要有制，时上只要一位 */
(function () {
  'use strict';
  var G = window.GJT, ba = G.ba;
  var ju = {
    qing:  { at: '119-034', q: '正官须在月中求，无破无伤贵不休', go: [0, {}] },
    duo:   { at: '119-032', q: '多则论煞，一位名真', go: [0, { put: { s: '辛未' } }] },
    ji:    { at: '119-001', q: '但怕冲，忌见伤官七煞', go: [0, { put: { s: '庚午' } }] },
    maoding: { at: '119-040', q: '八月官星得正名，格中大怕卯和丁', go: [0, { put: { s: '丁卯' } }] },
    cai:   { at: '119-050', q: '正官兴旺喜身强，遇印逢财大吉昌', go: [0, { put: { s: '戊辰' } }] },
    zhi:   { at: '119-063', q: '有制为偏官，无制为七煞', go: [1, { s: '戊申' }] },
    quan:  { at: '119-083', q: '偏官制伏化为权，英俊文章发少年', go: [1, {}] },
    yiwei: { at: '119-164', q: '时上偏官一位强，月辰自旺贵非常', go: [2, {}] },
    chong: { at: '119-161', q: '假如月上又重见，辛苦徒劳百事空', go: [2, { y: '壬申' }] }
  };
  var ti = [
    { t: '官要清', w: '甲木生在酉月，月上一位正官。给空着的时柱放一柱，看官还清不清。',
      pan: { zhu: ['戊子', '辛酉', '甲寅', ''], tray: ['戊辰', '辛未', '庚午', '丁卯'] },
      duan: function (S) {
        return {
          '': { b: '官清', c: 'good', s: '辛金正官只有一位，前头有戊土生它，甲木坐寅，也担得起。', j: ['qing'], links: 'n.g>y.g y.g×r.g', marks: { 'y.g': 'good' } },
          戊辰: { b: '财来生官', c: 'good', s: '又添一个财，官更有力。甲木自己坐得稳，才受得住。', j: ['cai'], links: 'n.g>y.g s.g>y.g y.g×r.g', marks: { 'y.g': 'good' } },
          辛未: { b: '官多，就当煞看', c: 'bad', s: '同样是辛金，一位是官，两位一齐来克，便成了煞。', j: ['duo'], links: 'y.g×r.g s.g×r.g', marks: { 'y.g': 'bad', 's.g': 'bad' } },
          庚午: { b: '官煞相混', c: 'bad', s: '庚是七煞，和正官一左一右夹着甲木，官就不清了。', j: ['ji'], links: 'y.g×r.g s.g×r.g', marks: { 's.g': 'bad' } },
          丁卯: { b: '官被打破', c: 'bad', s: '丁火伤官克辛，卯又冲酉，干上、根下一起坏。', j: ['maoding'], links: 's.g×y.g y.z!s.z -y.g×r.g', marks: { 'y.g': 'hurt', 's.g': 'bad' } }
        }[S.put.s || ''];
      } },
    { t: '煞要有制', w: '巳里的戊土是壬水的煞。点时柱换字，看谁管它。', note: '书中例：老仆王（人名有讹，照录）。换上的戊申是补的。',
      pan: { zhu: ['丙辰', '癸巳', '壬戌', '壬寅'], slots: { s: ['壬寅', '戊申'] }, di: false },
      duan: function (S) {
        return S.c['s.z'] === '寅'
          ? { b: '有制，叫偏官', c: 'good', s: '寅里的甲木克住戊土，这股狠劲管得住，反能拿来用。', j: ['quan'], links: 's.甲×y.戊 -y.戊×r.g', marks: { 'y.戊': 'hurt', 's.甲': 'good' } }
          : { b: '无制，叫七煞', c: 'bad', s: '甲木走了，戊土没人管，时上又露出一个，都冲着壬水来。', j: ['zhi'], links: 'y.戊×r.g s.g×r.g', marks: { 's.g': 'bad' } };
      } },
    { t: '时上一位', w: '煞只在时上一位。点月柱，让月上也出一个煞。', note: '书中例：孛寺永（人名有讹，照录）。换上的壬申是补的。',
      pan: { zhu: ['己巳', '丁卯', '丙午', '壬辰'], slots: { y: ['丁卯', '壬申'] } },
      duan: function (S) {
        return S.c['y.z'] === '卯'
          ? { b: '身强，煞只一位', c: 'good', s: '卯木生丙火，丙又坐午，身子够硬。一位煞压不倒它，正好成器。', j: ['yiwei'], links: 'y.乙>r.g s.g×r.g', marks: { 's.g': 'good', 'r.丁': 'good' } }
          : { b: '月上重见，辛苦', c: 'bad', s: '月上又来一个壬水，生身的卯木也没了，两面受克。', j: ['chong'], links: 'y.g×r.g s.g×r.g', marks: { 'y.g': 'bad', 's.g': 'bad' } };
      } }
  ];
  G.def('119', G.zhuTai({
    zhi: '官只要一位，要清；煞不怕狠，要有人管。', ju: ju, ti: ti,
    more: function (ok, each) {
      each(0, function (S, R) { var n = ['n', 'y', 's'].filter(function (k) { var g = S.c[k + '.g']; return g && /官|煞/.test(ba.shishen('甲', g)); }).length, sh = S.c['s.g'] === '丁'; ok((R.c === 'good') === (n === 1 && !sh), '官清与否不合 ' + S.zhu); });
      each(1, function (S, R) { ok((S.cang('甲').length > 0) === (R.c === 'good'), '制煞不合 ' + S.zhu); });
      each(2, function (S, R) { ok((S.zhu.filter(function (z, i) { return i !== 2 && ba.shishen('丙', z[0]) === '七煞'; }).length === 1) === (R.c === 'good'), '一位不合 ' + S.zhu); });
    }
  }));
})();
