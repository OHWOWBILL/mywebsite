// 断年、证事要用到的数，压成一行一年，供 check.js 与 golden.json 逐字对。
// golden.json 录自改版之前的引擎；引擎本来就该一行不动，对不上就是引擎或星历被碰过。
'use strict';

const CUR = 2026;

module.exports = function snapshot(QZ, NATAL) {
  const out = {};
  const mo = m => m.months.map(x => [x.activityScore, x.rawEn, x.rawNan].join('/')).join(' ') + ' 重' + m.peaks.map(p => p.month).join(',');
  NATAL.SAMPLE_PROFILES.slice(0, 2).forEach((p, i) => {
    const c = QZ.chart(p), who = i ? '乙' : '甲';
    out[who + ' 星位'] = c.stars.map(s => s.id + s.lon.toFixed(4)).join(' ') + ' 命' + c.ming.zhi;
    const past = NATAL.scanPastTenYears(c, CUR), fut = NATAL.scanFutureYears(c, CUR, 5);
    out[who + ' 引动重'] = past.targetYears.concat(fut.targetYears).join(',');
    past.allYears.concat(fut.allYears).forEach(a => {
      const T = NATAL.getBlindYearData(c, a.year, past, fut, CUR);
      out[`${who} ${T.year}`] = `宫${T.focusPalace.zhi}${T.focusPalace.house} 限${T.daxian.zhi} 主${T.limitLordId}@${T.limitLord.zhi} ` +
        T.keyActors.map(k => `${k.key}=${k.roleName}${k.score}`).join(' ') + ' | ' + mo(T.monthly);
    });
    [2016, 2019, 2023, 2025, 2027, 2030].forEach(y => Object.keys(NATAL.DOMAINS).forEach(d => {
      const e = NATAL.evalDomainYear(c, y, d, true);
      out[`${who} ${y} ${d}`] = `${e.lowSignal ? '看不出' : '看得出'}${e.score} 主${e.primaryLord.id}@${e.primaryZhi} ` + e.triggers.map(t => `${t.id}=${t.role || ''}${t.weight}`).join(' ') + ' | ' + mo(e.monthly) +
        (e.triggers[0] ? ' | 对' + NATAL.findControlYears(c, y, d, e.triggers[0], CUR).controls.map(x => x.year).join(',') : '');
    }));
  });
  return out;
};

// node scripts/yanli/snapshot.js <另一份 static 目录> 可从别的版本录一份出来看
if (require.main === module) {
  const root = require('path').resolve(process.argv[2] || require('path').join(__dirname, '../../static'));
  const s = module.exports(require(root + '/qizheng/qizheng.js'), require(root + '/yanli/natal-engine.js'));
  process.stdout.write(JSON.stringify(s, null, 1) + '\n');
}
