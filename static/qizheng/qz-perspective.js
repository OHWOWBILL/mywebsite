/* ===========================================================
   理法：一年里，一件事（妻、财、子、禄、六亲）的宫和星各碰上什么，写成物象
   -----------------------------------------------------------
   盘在左，话在右；右边指到哪一条，左边圆盘就亮哪几颗星、哪几宫，
   反过来指着盘上一颗星，右边说到它的几条也亮。
   数由 qz-engine.js 算，词由 qz-lexicon.js 挑，这里只管摆：
     read(chart, {year, topic, rel, month, male, now})  取一年一题一月
     html(r, S)   右栏      text(r)   复制用的纯文本
     mount(el, host)        挂上，host 给 chart()、male()、svg()、pos()
   =========================================================== */
(function (root) {
  'use strict';
  var isNode = typeof module !== 'undefined' && module.exports;
  var QZ = isNode ? require('./qizheng.js') : root.QZ, ENG = isNode ? require('./qz-engine.js') : root.QZ_ENGINE;
  var XI = isNode ? require('./qz-xiang.js') : root.QZ_XIANG, LEX = isNode ? require('./qz-lexicon.js') : root.QZ_LEXICON;
  var ZHI = QZ.ZHI, RAD = Math.PI / 180, CX = 300, CY = 300, R2 = 252, R3 = 198, R_TR = 146;

  function mod(a, n) { return ((a % n) + n) % n; }
  function f1(x) { return Number(x).toFixed(1); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function wheelPt(lon, r) { var a = (270 + lon - 315) * RAD; return [CX + r * Math.cos(a), CY - r * Math.sin(a)]; }
  function palaceMidLon(zhi) { return mod(10 - zhi, 12) * 30 + 15; }
  function starMeta(id) { return QZ.STAR[id] || { n: id, s: id, wx: '' }; }
  var pal = function (h) { return h === '命宫' ? h : h + '宫'; };

  /* 一 圆盘上跟着亮的几笔 ==================================== */
  function spreadTransits(transits) {
    var items = (transits || []).map(function (t, idx) {
      return { raw: t, pos: mod(Number(t.lon) || 0, 360), idx: idx };
    }).sort(function (a, b) { return a.pos - b.pos; });
    for (var pass = 0; pass < 6; pass++) {
      for (var i = 0; i < items.length; i++) {
        var a = items[i], b = items[(i + 1) % items.length];
        if (items.length < 2) break;
        var gap = mod(b.pos - a.pos, 360);
        if (gap < 16) {
          var shift = (16 - gap) / 2;
          a.pos = mod(a.pos - shift, 360);
          b.pos = mod(b.pos + shift, 360);
        }
      }
    }
    return items;
  }

  function light(svgEl, chart, starPosMap, spec) {
    if (!svgEl) return;
    var overlay = svgEl.querySelector('#qzOverlay');
    var gbgList = svgEl.querySelectorAll('.gbg[data-gong-zhi]');
    var snList = svgEl.querySelectorAll('.qz-sn[data-star-id]');

    // 先擦掉上一回的
    for (var i = 0; i < gbgList.length; i++) {
      gbgList[i].classList.remove('is-hl-focus', 'is-hl-sub', 'is-hl-shensha', 'is-hl-nan');
    }
    for (var j = 0; j < snList.length; j++) {
      snList[j].classList.remove('is-hl', 'is-en', 'is-nan', 'is-dim');
    }
    if (!spec) {
      if (overlay) overlay.innerHTML = '';
      return;
    }

    var palaces = Array.isArray(spec.palaces) ? spec.palaces : [];
    var natalStars = Array.isArray(spec.natalStars) ? spec.natalStars : [];
    var transits = Array.isArray(spec.transits) ? spec.transits : [];
    var arcs = Array.isArray(spec.arcs) ? spec.arcs : [];

    // 1. 宫铺底色：看的那一宫压过受克的，再压过带到的、神煞的
    var palacePrio = { focus: 4, nan: 3, sub: 2, shensha: 1 };
    var palaceBest = {};
    palaces.forEach(function (p) {
      if (p == null || p.zhi == null) return;
      var z = mod(Math.round(p.zhi), 12);
      var k = p.kind || 'sub';
      var pr = palacePrio[k] || 1;
      if (!palaceBest[z] || pr > palaceBest[z].prio) {
        palaceBest[z] = { zhi: z, kind: k, tag: p.tag || '', prio: pr };
      }
    });
    for (var gi = 0; gi < gbgList.length; gi++) {
      var gz = Number(gbgList[gi].getAttribute('data-gong-zhi'));
      var bp = palaceBest[gz];
      if (bp) {
        gbgList[gi].classList.add('is-hl-' + bp.kind);
      }
    }

    // 2. 有关的星照旧，无关的淡下去
    var natalMap = {};
    natalStars.forEach(function (ns) {
      if (!ns || !ns.id) return;
      natalMap[ns.id] = ns.kind || 'lord';
    });
    var hasAnyNatal = Object.keys(natalMap).length > 0;
    for (var si = 0; si < snList.length; si++) {
      var sid = snList[si].getAttribute('data-star-id');
      if (natalMap[sid]) {
        snList[si].classList.add('is-hl');
        if (natalMap[sid] === 'en') snList[si].classList.add('is-en');
        else if (natalMap[sid] === 'nan') snList[si].classList.add('is-nan');
      } else if (hasAnyNatal) {
        snList[si].classList.add('is-dim');
      }
    }

    if (!overlay) return;

    // 3. 流年的星排在内圈，挤在一起的让一让
    var spreadTr = spreadTransits(transits);
    var transitPtMap = {};
    spreadTr.forEach(function (item) {
      var pt = wheelPt(item.pos, R_TR);
      transitPtMap[item.raw.id] = pt;
      item.pt = pt;
    });

    function resolveEndpoint(ep) {
      if (!ep) return null;
      if (ep.type === 'natal') {
        if (starPosMap && starPosMap[ep.id]) return starPosMap[ep.id];
        if (chart && chart.byId && chart.byId[ep.id]) return wheelPt(chart.byId[ep.id].lon, R3 - 24);
        return null;
      }
      if (ep.type === 'transit') {
        if (ep.id && transitPtMap[ep.id]) return transitPtMap[ep.id];
        if (ep.lon != null) return wheelPt(ep.lon, R_TR);
        return null;
      }
      if (ep.type === 'palace' && ep.zhi != null) {
        return wheelPt(palaceMidLon(mod(Math.round(ep.zhi), 12)), R3 - 2);
      }
      return null;
    }

    function back(p, mx, my, by) { var d = Math.hypot(mx - p[0], my - p[1]) || 1; return [p[0] + (mx - p[0]) / d * by, p[1] + (my - p[1]) / d * by]; }   // 线两头让开字

    var html = '';

    // 4. 神煞落在哪一宫，宫里添一个字（宫名盘上本来就有，不重写）
    Object.keys(palaceBest).forEach(function (zk) {
      var bp = palaceBest[zk];
      if (bp.kind !== 'shensha' || !bp.tag) return;
      var pt = wheelPt(mod(10 - bp.zhi, 12) * 30 + 24, R2 - 20);
      html += '<text class="qzp-palace-tag" x="' + f1(pt[0]) + '" y="' + f1(pt[1]) + '">' + esc(String(bp.tag).slice(0, 2)) + '</text>';
    });

    // 5. 谁碰谁：从流年的星画到受碰的星、宫
    arcs.forEach(function (arcObj) {
      var p1 = resolveEndpoint(arcObj.from);
      var p2 = resolveEndpoint(arcObj.to);
      if (!p1 || !p2) return;
      var dx = p2[0] - p1[0], dy = p2[1] - p1[1];
      if (Math.hypot(dx, dy) < 8) return;
      var mx = (p1[0] + p2[0]) / 2 * 0.74 + CX * 0.26;
      var my = (p1[1] + p2[1]) / 2 * 0.74 + CY * 0.26;
      // 挨着的画直；对着冲的要穿过盘心，往旁边弯一弯，让开当中的命度
      if (Math.hypot(dx, dy) < 70) { mx = (p1[0] + p2[0]) / 2; my = (p1[1] + p2[1]) / 2; }
      var nx = -dy / Math.hypot(dx, dy), ny = dx / Math.hypot(dx, dy), off = ((p1[0] + p2[0]) / 4 + mx / 2 - CX) * nx + ((p1[1] + p2[1]) / 4 + my / 2 - CY) * ny;
      if (Math.hypot(dx, dy) > 200 && Math.abs(off) < 72) { var push = 2 * ((off < 0 ? -72 : 72) - off); mx += nx * push; my += ny * push; }
      p1 = back(p1, mx, my, arcObj.from.type === 'transit' ? 15 : 0);
      p2 = back(p2, mx, my, arcObj.to.type === 'palace' ? 0 : Math.min(16, Math.hypot(dx, dy) / 3));
      var kind = arcObj.kind || 'lord';
      var cls = kind === 'nan' ? 'qzp-arc-nan' : kind === 'en' ? 'qzp-arc-en' : 'qzp-arc-lord';
      var mk = kind === 'nan' ? 'url(#qzArrRed)' : kind === 'en' ? 'url(#qzArrGold)' : 'url(#qzArrZi)';
      html += '<path class="' + cls + (arcObj.linked ? ' is-linked' : '') + '"' +
        (arcObj.key ? ' data-arc-key="' + esc(arcObj.key) + '"' : '') +
        ' pathLength="1" marker-end="' + mk + '" d="M ' + f1(p1[0]) + ' ' + f1(p1[1]) + ' Q ' + f1(mx) + ' ' + f1(my) + ' ' + f1(p2[0]) + ' ' + f1(p2[1]) + '"/>';
    });

    // 6. 流年的星画圈，命里的星没有圈
    spreadTr.forEach(function (item) {
      var tr = item.raw;
      var pt = item.pt;
      var st = starMeta(tr.id);
      var role = tr.role === 'nan' ? 'nan' : tr.role === 'en' ? 'en' : '';
      html += '<g class="qzp-tr-node' + (role ? ' ' + role : '') + '" data-tr-id="' + esc(tr.id) + '" transform="translate(' + f1(pt[0]) + ',' + f1(pt[1]) + ')">' +
        '<title>' + '流年' + esc(st.n) + '</title>' +
        '<circle r="13"/>' +
        '<text class="qzp-tr-glyph" data-w="' + esc(tr.wx || st.wx || '') + '" y="0.5">' + esc(st.s || tr.id) + '</text>' +
      '</g>';
    });

    overlay.innerHTML = html;
  }

  /* 那颗流年星这个月在几度 */
  function findTransitLon(starId, r) {
    var hit = r.overlay.transits.filter(function (t) { return t.id === starId; })[0];
    if (!hit) hit = ((r.M.palace && r.M.palace.events) || []).concat((r.M.star && r.M.star.events) || []).filter(function (e) { return e.starId === starId && e.lon != null; })[0];
    if (hit) return hit.lon;
    var y = r.p.yearData && r.p.yearData.transits && r.p.yearData.transits.byId[starId];
    return y ? y.mainLon : null;
  }

  /* 一条词要亮哪几处 */
  function specOf(chip, r) {
    if (!chip) return r.overlay;
    var chart = r.chart;
    var toneKind = chip.tone === 'cinnabar' ? 'nan' : chip.tone === 'gold' ? 'en' : 'lord';
    var palaces = (chip.highlightPalaces || []).map(function (z, idx) {
      var g = chart && chart.gongs && chart.gongs[z];
      return {
        zhi: z,
        kind: idx === 0 ? (chip.tone === 'cinnabar' ? 'nan' : 'focus') : 'sub',
        tag: g ? g.house : ''
      };
    });

    var natalStars = [];
    var transits = [];
    var trSeen = {};
    (chip.highlightStars || []).forEach(function (s) {
      var m = /^(natal|transit):([a-z]+)$/.exec(String(s));
      if (!m) return;
      if (m[1] === 'natal') {
        natalStars.push({ id: m[2], kind: toneKind });
      } else {
        var lon = findTransitLon(m[2], r);
        if (lon != null && !trSeen[m[2]]) {
          trSeen[m[2]] = true;
          var st = starMeta(m[2]);
          transits.push({
            id: m[2],
            lon: lon,
            wx: st.wx,
            label: '流' + st.s,
            role: chip.tone === 'cinnabar' ? 'nan' : chip.tone === 'gold' ? 'en' : 'neutral'
          });
        }
      }
    });

    var arcs = [];
    (chip.highlightArcKeys || []).forEach(function (key) {
      var mTg = /^tg:([a-z]+)->([a-z]+)->([a-z]+)$/.exec(key);
      if (mTg) {
        var lonNan = findTransitLon(mTg[1], r);
        var lonEn = findTransitLon(mTg[2], r);
        if (lonNan != null && lonEn != null) {
          arcs.push({ key: key + ':1', from: { type: 'transit', id: mTg[1], lon: lonNan }, to: { type: 'transit', id: mTg[2], lon: lonEn }, kind: 'nan', linked: true });
          arcs.push({ key: key + ':2', from: { type: 'transit', id: mTg[2], lon: lonEn }, to: { type: 'natal', id: mTg[3] }, kind: 'en', linked: true });
        }
        return;
      }
      var mTrStar = /^tr:([a-z]+)->([a-z]+):([a-z]+)$/.exec(key);
      if (mTrStar) {
        var lonS = findTransitLon(mTrStar[1], r);
        if (lonS != null) {
          arcs.push({ key: key, from: { type: 'transit', id: mTrStar[1], lon: lonS }, to: { type: 'natal', id: mTrStar[2] }, kind: toneKind, linked: true });
        }
        return;
      }
      var mTrGong = /^tr:([a-z]+)->gong:(\d+):([a-z]+)$/.exec(key);
      if (mTrGong) {
        var lonG = findTransitLon(mTrGong[1], r);
        if (lonG != null) {
          arcs.push({ key: key, from: { type: 'transit', id: mTrGong[1], lon: lonG }, to: { type: 'palace', zhi: Number(mTrGong[2]) }, kind: toneKind, linked: true });
        }
        return;
      }
      var mYt = /^yt:gong:(\d+)->gong:(\d+)$/.exec(key);
      if (mYt) {
        arcs.push({ key: key, from: { type: 'palace', zhi: Number(mYt[1]) }, to: { type: 'palace', zhi: Number(mYt[2]) }, kind: 'lord', linked: true });
        return;
      }
      var mTrack = /^track:([a-z]+)->gong:(\d+)$/.exec(key);
      if (mTrack) {
        arcs.push({ key: key, from: { type: 'natal', id: mTrack[1] }, to: { type: 'palace', zhi: Number(mTrack[2]) }, kind: 'lord', linked: true });
        return;
      }
      var mLim = /^limit:(\d+)->(\d+):([a-z]+)$/.exec(key);
      if (mLim) {
        arcs.push({ key: key, from: { type: 'palace', zhi: Number(mLim[1]) }, to: { type: 'palace', zhi: Number(mLim[2]) }, kind: 'lord', linked: true });
      }
    });

    return {
      palaces: palaces,
      natalStars: natalStars,
      transits: transits,
      arcs: arcs
    };
  }

  /* 二 取一年一题一月 ======================================== */
  var TOPICS = ['overview', 'qi', 'cai', 'zi', 'lu', 'liuqin'], RELS = ['parents', 'siblings', 'spouse', 'children'];
  function topicName(k, male) { return { overview: '总览', qi: male ? '妻' : '夫', cai: '财', zi: '子', lu: '禄', liuqin: '六亲' }[k]; }
  function relName(k, male) { return { parents: '父母', siblings: '兄弟', spouse: male ? '妻' : '夫', children: '儿女' }[k]; }

  function read(chart, o) {
    var male = o.male !== false, topic = TOPICS.indexOf(o.topic) < 0 ? 'overview' : o.topic;
    var p = ENG.evalTopicPerspective(chart, o.year, topic, { male: male, currentYear: o.now }), rel = null;
    if (topic === 'liuqin') {
      var by = function (id) { return p.relatives.filter(function (x) { return x.id === id; })[0]; };
      rel = by(o.rel) || by(p.leadRelativeId) || p.relatives[0];
    }
    var S = rel || p, PT = S.palaceTrack, ST = S.starTrack, MM = S.months, month = o.month >= 1 && o.month <= 12 ? o.month : S.peakMonth || 1, M = MM[month - 1];
    var asYear = Object.assign({}, p.yearData, { focusPalace: { zhi: PT.zhi, ci: PT.ci, house: PT.house, houseK: PT.houseK, lord: PT.lordId }, limitLordId: PT.lordId, limitLord: PT.lord });
    var dyn = ENG.evalMonthDynamics(chart, asYear, PT.monthly.months[month - 1]);
    var W = LEX.synthesizePrimitives({
      chart: chart, year: o.year, month: month, topicKey: topic, relativeKey: rel ? rel.id : null, palaceTrack: PT, starTrack: ST, monthPair: M, resonance: M.resonance,
      natalShensha: p.natalShensha, annualShensha: p.annualShensha, isDay: p.isDay, male: male, yongZhi: PT.zhi, tiZhi: dyn.ti ? dyn.ti.zhi : PT.tiZhi, daxian: p.daxian, xiaoxian: p.xiaoxian
    });
    var r = { chart: chart, p: p, rel: rel, topic: topic, year: o.year, male: male, now: o.now, month: month, M: M, MM: MM, PT: PT, ST: ST, peak: S.peakMonth, quiet: W.lowSignal, chips: W.chips };

    // 宫、星两头合不合，写在月份底下那一句；生克的词当主角，其余收起来
    r.lead = W.lead || null;
    var left = W.chips.filter(function (c) { return !/^topology:track:/.test(c.id); });
    r.main = r.quiet ? left : left.filter(function (c) { return c.main; });
    if (!r.main.length) r.main = left.slice(0, 2);
    r.rest = left.filter(function (c) { return r.main.indexOf(c) < 0; });

    r.overlay = ENG.buildMonthWheelOverlay(chart, { palaceTrack: PT, starTrack: ST, months: MM, peakMonth: S.peakMonth }, [], month);
    r.overlay.arcs.forEach(function (a) {      // 引擎把只是动的也算在扶里；这里分开，不扶不克的画灰线
      [M.palace, M.star].forEach(function (t) {
        if (a.from.type === 'transit' && t.targetStarId === a.to.id && t.events.some(function (e) { return e.starId === a.from.id && e.cat !== 'en' && e.cat !== 'nan'; })) a.kind = 'lord';
      });
    });
    return r;
  }

  /* 三 右栏 ================================================== */
  var gong = function (r, z) { return LEX.gongLabel(r.chart, z); };
  function star(id) { var s = starMeta(id); return '<b data-w="' + s.wx + '">' + s.n + '</b>'; }

  /* 看哪一宫、看哪几颗星 */
  function palaceLine(r) {
    function one(t) { var lz = t.lord && t.lord.zhi != null ? t.lord.zhi : t.lordGong.zhi; return '<b>' + pal(t.house) + '</b>（' + ZHI[t.zhi] + '），宫主' + star(t.lordId || t.lord.id) + (lz === t.zhi ? '守在本宫' : '在' + gong(r, lz)); }
    return one(r.PT) + (r.PT.subPalaceTrack ? '<br>' + one(r.PT.subPalaceTrack) : '');
  }
  function starLine(r) {
    var last = '';
    return r.ST.stars.map(function (x) {
      var s = starMeta(x.id), role = LEX.starRole(r.topic, r.rel && r.rel.id, x.id, r.male, r.p.isDay).replace(s.n, ''), same = role === last;
      last = role;
      return (same ? '' : role) + star(x.id) + '在' + gong(r, x.zhi);
    }).join('，');
  }

  /* 十二个月：中轴是月，往上是宫，往下是星，高低是动静 */
  function bars(r) {
    var all = r.MM.reduce(function (a, m) { return a.concat(m.palace.activityScore, m.star.activityScore); }, [3]), top = Math.max.apply(null, all);
    function parts(t) { var en = t.rawEn || 0, nan = t.rawNan || 0; return { e: en, n: nan, d: Math.max(0, t.activityScore - en - nan) }; }
    function col(t) {
      if (!(t.activityScore > 0)) return '';
      var q = parts(t), sum = q.e + q.n + q.d || 1, h = Math.max(3, t.activityScore / top * 40);
      return ['e', 'n', 'd'].map(function (k) { return q[k] > 0 ? '<i class="' + k + '" style="height:' + f1(h * q[k] / sum) + 'px"></i>' : ''; }).join('');
    }
    function say(n, t) { return n + '动静 ' + f1(t.activityScore) + '，扶 ' + f1(t.rawEn || 0) + '，克 ' + f1(t.rawNan || 0); }
    return '<div class="qzl-mon" role="group" aria-label="十二个月"><span class="ax" aria-hidden="true"><i>宫</i><i>星</i></span>' + r.MM.map(function (m) {
      var on = m.month === r.month;
      return '<button type="button" data-mo="' + m.month + '"' + (on ? ' class="on"' : '') + ' aria-pressed="' + on + '" aria-label="' + m.month + '月" title="' + m.jieqi.replace('·', '、') + '\n' + say('宫　', m.palace) + '\n' + say('星　', m.star) + '">' +
        '<span class="u">' + col(m.palace) + '</span><b' + (m.month === r.peak && m.maxActivity > 0 ? ' class="top"' : '') + '>' + m.month + '</b><span class="v">' + col(m.star) + '</span></button>';
    }).join('') + '</div><p class="fb-key qzl-key"><i class="e"></i>扶<i class="n"></i>克<i class="d"></i>只是动</p>';
  }

  /* 一条词：词、释、来由、应在。数只在悬停里 */
  function kindOf(c) { return c.kind || (/tongguan/.test(c.id) ? 'en' : ''); }
  function row(r, c) {
    var i = r.chips.indexOf(c), k = c.main ? kindOf(c) : '';
    return '<button type="button" class="qzl-w' + (k ? ' ' + k : '') + '" data-i="' + i + '" aria-pressed="false"' + (c.note ? ' title="' + esc(c.note) + '"' : '') + '><b>' + esc(c.text) + '</b><span><em>' + esc(c.gist) + '</em>' +
      '<small>' + esc(c.trace) + '</small>' + (c.ying ? '<small class="y">' + esc(c.ying) + '</small>' : '') + '</span></button>';
  }
  function leadText(r) { return r.quiet ? LEX.LOW_SIGNAL_NOTE : (r.month === r.peak ? '全年最重。' : '') + (r.lead ? r.lead.trace : ''); }

  /* 这一月引哪一段古书 */
  function source(r) {
    var c = r.main[0], k = kindOf(c), S = XI.SRC, at = /^应在(.+?)：/.exec(c.ying || '');
    if (r.quiet) return S.duizhao;
    if (/tongguan/.test(c.id)) return S.huake;
    return k === 'en' || k === 'nan' ? XI.atHouse(k, at ? at[1] : r.PT.house) : S.yuanshou;
  }

  /* 神煞：本命一行，流年一行 */
  var SHA = { qi: ['hongluan', 'tianxi', 'suijia'], cai: ['luxun', 'suijia', 'yima'], zi: ['tianxi', 'hongluan', 'suijia'], lu: ['luxun', 'keming', 'guiren', 'suijia'], overview: ['suijia', 'luxun', 'guiren', 'yima'], liuqin: ['suijia', 'luxun', 'guiren', 'yima'] };
  function shaName(x) { return x.label.replace(/^(本命|流年)/, ''); }
  function shaList(r, s) { return SHA[r.topic].map(function (k) { return s[k]; }).filter(function (x) { return x && x.zhi != null; }); }
  function shaRow(r, s, name) {
    return '<div><span>' + name + s.ganZhi + '</span>' + shaList(r, s).map(function (x) {
      return '<button type="button" data-zhi="' + x.zhi + '" data-sha="' + shaName(x) + '"' + (x.starId ? ' data-star="' + x.starId + '"' : '') + '><b>' + shaName(x) + '</b>' + (x.starId ? starMeta(x.starId).n + '，' : '') + gong(r, x.zhi) + '</button>';
    }).join('') + '</div>';
  }

  /* 换几年再对一对：同一颗星碰过同一处的年份，看哪里一样、哪里不一样 */
  function controls(r) {
    var o = { male: r.male, currentYear: r.now }, id = r.rel && r.rel.id;
    if (!id) return ENG.findTopicControlYears(r.chart, r.year, r.topic, o);
    if (id === 'spouse' || id === 'children') return ENG.findTopicControlYears(r.chart, r.year, id === 'spouse' ? 'qi' : 'zi', o);
    // 父母、兄弟：引擎的六亲一题只认夫妻宫，这里照它找对照年的办法，换成这一位的宫主、主星
    var pk = r.MM[r.peak - 1], e = [].concat(pk.palace.events || [], pk.star.events || []).filter(function (x) { return x.starId !== 'ri' && x.targetStarId; })[0], L = e && r.chart.byId[e.targetStarId];
    return ENG.findControlYears(r.chart, r.year, 'love', L ? { kind: 'transit_lord', starId: e.starId, star: starMeta(e.starId), targetZhi: L.zhi, targetHouse: r.PT.house, lordId: L.id, aspectCode: e.isOpp ? 'chong' : 'shou', weight: e.w || 2 } : null, r.now);
  }
  function compare(r) {
    var K = controls(r), T = K.trigger, byStar = T && /^transit/.test(T.kind || ''), one = T && T.kind === 'transit_lord';
    if (!K.controls || !K.controls.length) return null;
    function touch(who, code) { return '流年' + who + (code === 'sanhe' ? '拱着' : code === 'shou' ? (one ? '挨着' : '守着') : '对着') + (one ? starMeta(T.lordId).n : pal(T.targetHouse)); }
    function same(c) {
      if (!byStar) return '同一步大限';
      var m = /流年(..)(同样|三合)/.exec(c.matchReason);
      return touch(m ? m[1] : starMeta(T.starId).n, /三合/.test(c.matchReason) ? 'sanhe' : /守限/.test(c.matchReason) ? 'shou' : 'chong');
    }
    function facts(y, base, how) {
      var q = read(r.chart, { year: y, topic: r.topic, rel: r.rel && r.rel.id, male: r.male, now: r.now });
      return { year: y, same: how, age: q.p.age, xing: pal(q.p.xiaoxian.house), da: pal(q.p.daxian.house), en: base.hasEnRescue ? '有' : '没有', peak: q.peak + ' 月' };
    }
    return [facts(r.year, r.p.yearData, byStar ? touch(starMeta(T.starId).n, T.aspectCode) : '')].concat(K.controls.map(function (c) { return facts(c.year, c.base, same(c)); }));
  }
  function compareHtml(r) {
    var L = compare(r);
    if (!L) return '<p class="fb-fine">前后这些年没有碰上一样的，没得对。</p>';
    function tr(name, k) { return '<tr><th>' + name + '</th>' + L.map(function (x) { return '<td>' + (x[k] || '') + '</td>'; }).join('') + '</tr>'; }
    return '<table class="qzl-cmp"><thead><tr><th></th>' + L.map(function (x, i) { return '<th>' + (i ? '<button type="button" data-year="' + x.year + '">' + x.year + '</button>' : x.year) + '</th>'; }).join('') + '</tr></thead><tbody>' +
      tr('像在', 'same') + tr('岁数', 'age') + tr('行年', 'xing') + tr('大限', 'da') + tr('恩星', 'en') + tr('最重', 'peak') + '</tbody></table>';
  }

  function html(r, S) {
    var born = r.chart.input.y, D = r.p.daxian, X = r.p.xiaoxian, heavy = S.heavy || {}, ys = '', src = source(r), jq = r.M.jieqi.replace('·', '、');
    for (var y = S.from; y < S.from + 7; y++) ys += '<button type="button" data-year="' + y + '" class="' + (y === r.year ? 'on' : '') + (heavy[y] ? ' dot' : '') + '" aria-pressed="' + (y === r.year) + '"' + (heavy[y] ? ' title="这一年动得重"' : '') + '>' + y + '<small>' + (y - born) + ' 岁</small></button>';
    function seg(cls, name, list, on) { return '<div class="fb-seg ' + cls + '" role="group" aria-label="' + name + '">' + list.map(function (x) { return '<button type="button" ' + x[1] + ' class="' + (x[2] === on ? 'on' : '') + (x[3] ? ' dot' : '') + '" aria-pressed="' + (x[2] === on) + '">' + x[0] + '</button>'; }).join('') + '</div>'; }
    function more(key, name, sub, body) { return '<details class="fb-more qzl-more" data-more="' + key + '"' + (S.open[key] ? ' open' : '') + '><summary>' + name + (sub ? '<small>' + sub + '</small>' : '') + '</summary>' + body + '</details>'; }
    return '<div class="qzl-years"><button type="button" class="go" data-win="-7" aria-label="往前七年"' + (S.from <= born + 1 ? ' disabled' : '') + '>‹</button>' + ys + '<button type="button" class="go" data-win="7" aria-label="往后七年"' + (S.from + 6 >= r.now + 10 ? ' disabled' : '') + '>›</button></div>' +
      '<p class="qzl-base"><b>' + r.p.annualShensha.ganZhi + '年</b><span data-zhi="' + X.zhi + '">行年<b>' + pal(X.house) + '</b></span><span data-zhi="' + D.zhi + '">大限<b>' + pal(D.house) + '</b></span></p>' +
      seg('qzl-topic', '看哪一件', TOPICS.map(function (k) { return [topicName(k, r.male), 'data-topic="' + k + '"', k]; }), r.topic) +
      (r.rel ? seg('qzl-topic', '看哪一位', r.p.relatives.map(function (x) { return [relName(x.id, r.male), 'data-rel="' + x.id + '"', x.id, x.isActive]; }), r.rel.id) : '') +
      '<dl class="fb-dl qzl-two"><div data-tk="palace"><dt>宫</dt><dd>' + palaceLine(r) + '</dd></div><div data-tk="star"><dt>星</dt><dd>' + starLine(r) + '</dd></div></dl>' +
      bars(r) +
      '<h3>' + r.month + ' 月<small>' + jq + '</small></h3><p class="qzl-lead"' + (r.lead ? ' data-i="lead"' : '') + '>' + esc(leadText(r)) + '</p>' +
      '<div class="qzl-list">' + r.main.map(function (c) { return row(r, c); }).join('') + '</div>' +
      '<blockquote class="qzl-src"><p>' + src.text + '</p><a href="' + src.href + '">《星平会海》' + src.t + '</a></blockquote>' +
      (r.rest.length ? more('rest', '其余', r.rest.map(function (c) { return c.text; }).join('、'), '<div class="qzl-list">' + r.rest.map(function (c) { return row(r, c); }).join('') + '</div>') : '') +
      more('sha', '神煞', '', '<div class="qzl-sha">' + shaRow(r, r.p.natalShensha, '本命') + shaRow(r, r.p.annualShensha, '流年') + '</div>') +
      more('cmp', '换几年再对一对', '', S.open.cmp ? compareHtml(r) : '');
  }

  /* 复制：眼前这一年一题一月 */
  function plain(s) { return s.replace(/<br>/g, '；').replace(/<[^>]+>/g, ''); }
  function text(r) {
    var line = function (c) { return c.text + '：' + c.gist + '。' + c.trace + (c.ying || ''); };
    return [r.year + ' ' + r.p.annualShensha.ganZhi + '年，看' + (r.rel ? relName(r.rel.id, r.male) : topicName(r.topic, r.male)) + '：' + r.p.age + ' 岁，行年' + pal(r.p.xiaoxian.house) + '，大限' + pal(r.p.daxian.house),
      '宫：' + plain(palaceLine(r)), '星：' + plain(starLine(r)), r.month + ' 月（' + r.M.jieqi.replace('·', '、') + '）：' + leadText(r)].concat(r.main.map(line), r.rest.length ? ['其余：' + r.rest.map(function (c) { return c.text + '（' + c.gist + '）'; }).join('、')] : []).join('\n');
  }

  /* 四 挂上 ================================================== */
  function mount(el, host) {
    var now = new Date().getFullYear(), LS = 'qizheng.lifa.open', open = {}, live = false, r = null, pin = -1;
    try { open = JSON.parse(localStorage.getItem(LS)) || {}; } catch (e) { open = {}; }
    var S = { year: now, topic: 'overview', rel: null, month: 0, from: now - 3, open: open, heavy: {}, born: '' };

    function slide(f) { S.from = Math.max(host.chart().input.y + 1, Math.min(now + 4, f)); }      // 一排七年，最早生下来第二年，最晚往后十年
    function show(y) { slide(y < S.from || y > S.from + 6 ? y - 3 : S.from); }
    function paint(spec) { light(host.svg(), host.chart(), host.pos(), live && r ? spec : null); }
    function rest() { paint(pin >= 0 ? specOf(r.chips[pin], r) : r && r.overlay); }

    function draw() {
      var C = host.chart();
      if (!live || !C) return;
      var key = [C.utc, C.input.lat, C.input.lon, C.luoji, host.male()].join();
      if (S.born !== key) {      // 换了人：年份留着，夹在这个人的岁数里；动得重的年份另算
        S.born = key; S.month = 0; S.rel = null; pin = -1; S.heavy = {};
        ENG.scanPastTenYears(C, now).targetYears.concat(ENG.scanFutureYears(C, now, 5).targetYears).forEach(function (y) { S.heavy[y] = true; });
        S.year = Math.max(C.input.y + 1, Math.min(now + 10, S.year));
        show(S.year);
      }
      r = read(C, { year: S.year, topic: S.topic, rel: S.rel, month: S.month, male: host.male(), now: now });
      if (pin >= r.chips.length) pin = -1;
      el.innerHTML = html(r, S);
      mark();
      rest();
    }
    function mark() { el.querySelectorAll('.qzl-w').forEach(function (b) { var on = +b.dataset.i === pin; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on ? 'true' : 'false'); }); }
    function go(o) { Object.assign(S, o); pin = -1; draw(); }

    /* 指到哪一处，盘上亮哪一处 */
    function specAt(t) {
      var w = t.closest('[data-i]'), z = t.closest('[data-zhi]'), k = t.closest('[data-tk]');
      if (w) return specOf(w.dataset.i === 'lead' ? r.lead : r.chips[+w.dataset.i], r);
      if (z) return { palaces: [{ zhi: +z.dataset.zhi, kind: z.dataset.sha ? 'shensha' : 'focus', tag: z.dataset.sha || '' }], natalStars: z.dataset.star ? [{ id: z.dataset.star, kind: 'lord' }] : [], transits: [], arcs: [] };
      if (k) return trackSpec(r, k.dataset.tk);
      return null;
    }
    el.addEventListener('mouseover', function (e) { var s = r && specAt(e.target); if (s) paint(s); });
    el.addEventListener('mouseout', function (e) { if (r && e.target.closest('[data-i],[data-zhi],[data-tk]') && !(e.relatedTarget && el.contains(e.relatedTarget) && specAt(e.relatedTarget))) rest(); });
    el.addEventListener('focusin', function (e) { var s = r && specAt(e.target); if (s) paint(s); });
    el.addEventListener('focusout', function () { if (r) rest(); });
    el.addEventListener('click', function (e) {
      var b = e.target.closest('button');
      if (!b || !r) return;
      var d = b.dataset;
      if (d.year) { show(+d.year); go({ year: +d.year, month: 0 }); }
      else if (d.win) { slide(S.from + +d.win); draw(); }      // 只翻年份，看着的那一年不动
      else if (d.topic) go({ topic: d.topic, month: 0 });
      else if (d.rel) go({ rel: d.rel, month: 0 });
      else if (d.mo) go({ month: +d.mo });
      else if (d.i) { pin = pin === +d.i ? -1 : +d.i; mark(); rest(); }
    });
    el.addEventListener('toggle', function (e) {
      var k = e.target.dataset && e.target.dataset.more;
      if (!k || !!S.open[k] === e.target.open) return;
      S.open[k] = e.target.open;
      try { localStorage.setItem(LS, JSON.stringify(S.open)); } catch (x) { /* 无痕模式 */ }
      if (k === 'cmp' && e.target.open) e.target.querySelector('summary').insertAdjacentHTML('afterend', compareHtml(r));
      if (k === 'cmp' && !e.target.open) while (e.target.lastElementChild !== e.target.firstElementChild) e.target.lastElementChild.remove();
    }, true);

    return {
      open: function (on) { live = !!on; if (live) draw(); else paint(null); },
      update: draw,
      /* 盘上指着一颗星：右边说到它的几条亮起来 */
      star: function (id) {
        if (!live || !r) return;
        el.classList.toggle('linked', !!id && r.chips.some(function (c) { return about(c, id); }));
        el.querySelectorAll('.qzl-w').forEach(function (b) { b.classList.toggle('hit', !!id && about(r.chips[+b.dataset.i], id)); });
      },
      text: function () { return r ? text(r) : ''; }
    };
  }
  function about(c, id) { return c.highlightStars.indexOf('natal:' + id) >= 0 || c.highlightStars.indexOf('transit:' + id) >= 0; }

  /* 只看宫、只看星 */
  function trackSpec(r, k) {
    var t = r.M[k], to = k === 'palace' ? r.PT.lordId : t.targetStarId || r.ST.primaryStarId;
    var ev = (t.events || []).filter(function (e) { return e.starId && e.lon != null; }).slice(0, 3);
    var kd = function (e) { return e.cat === 'en' || e.cat === 'nan' ? e.cat : 'neutral'; };
    return {
      palaces: k === 'palace' ? [{ zhi: r.PT.zhi, kind: 'focus' }].concat(r.PT.tiZhi !== r.PT.zhi ? [{ zhi: r.PT.tiZhi, kind: 'sub' }] : []) : r.ST.stars.map(function (x, i) { return { zhi: x.zhi, kind: i ? 'sub' : 'focus' }; }),
      natalStars: k === 'palace' ? [{ id: r.PT.lordId, kind: 'lord' }] : r.ST.stars.map(function (x) { return { id: x.id, kind: 'lord' }; }),
      transits: ev.map(function (e) { return { id: e.starId, lon: e.lon, wx: e.starWx, role: kd(e) }; }),
      arcs: (k === 'palace' && r.PT.zhi !== r.PT.tiZhi ? [{ from: { type: 'palace', zhi: r.PT.zhi }, to: { type: 'natal', id: r.PT.lordId }, kind: 'lord' }] : []).concat(ev.map(function (e) { return { from: { type: 'transit', id: e.starId, lon: e.lon }, to: { type: 'natal', id: to }, kind: kd(e) === 'neutral' ? 'lord' : kd(e) }; }))
    };
  }

  var api = { TOPICS: TOPICS, RELS: RELS, read: read, html: html, text: text, specOf: specOf, trackSpec: trackSpec, light: light, mount: mount };
  if (isNode) module.exports = api;
  else root.QZ_PERSPECTIVE = api;
})(this);
