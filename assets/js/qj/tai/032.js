// kit: pan yan
/* 032 女命警诀 · 神煞论几重、论制不制。十六类里只取讲得出道理的四组；贬语与人事丑恶各类不做。 */
(function () {
  'use strict';
  var G = window.GJT, KE = G.KE, ZHENG = '子卯午酉', REN = ['刃', '刃二', '刃三'], KONG = ['寅', '戌', '辰'];
  function at(o) { return { at: o }; }
  function chong(S) { return REN.filter(function (k) { return S.at[k] && S.at[k] === S.ming; }).length; }
  /* 让命宫里正好 n 重刃 */
  function bai(n) { return function (S) { var o = {}; REN.forEach(function (k, i) { o[k] = i < n ? S.ming : KONG[i]; }); return at(o); }; }
  var SHOU = { t: '木守四正', ok: function (S) { return !!S.at.木 && ZHENG.indexOf(S.at.木) >= 0; }, fix: at({ 木: '午' }) };
  function hui(S) { return S.at.禄 === '申' && S.at.马 === '申'; }
  var ZHONG = { t: '禄马都在命', ok: function (S) { return !!S.at.禄 && S.at.禄 === S.ming && S.at.马 === S.ming; }, fix: function (S) { return at({ 禄: S.ming, 马: S.ming }); } };

  var duan = {
    quan: { at: '032-081', q: '一重羊刃为权柄', jie: '为权柄', ji: 1, dui: 'xiong',
      tiao: [{ t: '命里一重刃', ok: function (S) { return chong(S) === 1; }, fix: bai(1) }],
      li: '刃是刀。只带一把，是握在手里的权。', se: function (S) { var m = {}; m[S.ming] = 'good'; return m; } },
    xiong: { at: '032-081', q: '三两重来凶最甚', jie: '凶最甚', ji: -1, dui: 'quan',
      tiao: [{ t: '命里两三重刃', ok: function (S) { return chong(S) > 1; }, fix: bai(2) }],
      li: '刀多了手握不住，反过来伤自己。同一个羊刃，差的只是几重。', se: function (S) { var m = {}; m[S.ming] = chong(S) > 2 ? 'bad3' : 'bad'; return m; } },

    zhi: { at: '032-045', q: '有制克他方作福', jie: '制得住，作福', ji: 1, dui: 'shenqian', tong: true,
      tiao: [{ t: '命主克咸池', ok: function (S) { return !!S.at.池 && KE.火 === G.ZWX[S.at.池]; }, fix: at({ 池: '酉' }) }],
      li: '午宫命主属火，酉属金，火克得住它。释文说这样就不为凶。', xian: [{ a: '午', b: '池', kind: 'ke' }], se: { 酉: 'good' } },
    shenqian: { at: '032-044', q: '须看其中有浅深', jie: '制不住，要细看', ji: -1, dui: 'zhi', tong: true,
      tiao: [{ t: '咸池克命主', ok: function (S) { return !!S.at.池 && KE[G.ZWX[S.at.池]] === '火'; }, fix: at({ 池: '子' }) }],
      li: '子属水，反来克火，主客倒过来了。书里只说有浅有深，没有一口断死。', xian: [{ a: '池', b: '午', kind: 'ke' }], se: { 子: 'bad' } },

    lumaji: { at: '032-041', q: '禄马重则吉', jie: '重则吉', ji: 1, dui: 'fan',
      tiao: [ZHONG, { t: '时不刑命', ok: function (S) { return S.at.时 !== '卯'; }, fix: at({ 时: '巳' }) }],
      li: '禄是俸，马是动。两样聚在命里，没有别的来搅，是吉。', se: { 子: 'good' } },
    fan: { at: '032-041', q: '太多而有子卯无礼刑', jie: '替人操心', ji: -1, dui: 'lumaji',
      tiao: [ZHONG, { t: '子卯相刑', ok: function (S) { return S.at.时 === '卯'; }, fix: at({ 时: '卯' }) }],
      li: '禄马太多又逢子卯刑，福气变成闲事。书里说这是身闲心不闲。', xian: [{ a: '时', b: '子', kind: 'ke' }], se: { 卯: 'bad', 子: 'bad1' } },

    yifu: { at: '032-006', q: '又有紫木太阳守四正宫', jie: '有才有福', ji: 1, dui: 'wanfu',
      tiao: [SHOU, { t: '禄马会长生', ok: hui, fix: at({ 禄: '申', 马: '申' }) }],
      li: '木守四正给的是福，禄马到长生给的是才。两样齐了，书里叫益夫荣子。', se: { 子: 'good1', 卯: 'good1', 午: 'good1', 酉: 'good1', 申: 'good' } },
    wanfu: { at: '032-026', q: '挑罗织锦浑无用，积玉堆金却有余', jie: '手拙福厚', ji: 1, dui: 'yifu',
      tiao: [SHOU, { t: '禄马不会长生', ok: function (S) { return !hui(S); }, fix: at({ 禄: '未', 马: '巳' }) }],
      li: '少了禄马，人不算灵巧。木还守着四正，福照样厚。', se: { 子: 'good1', 卯: 'good1', 午: 'good1', 酉: 'good1' } }
  };
  function ti(t, w, stars, ming, drag, hint, ids) { var q = { at: stars, ming: ming }; return { t: t, w: w, qi: q, di: q, ids: ids, kan: { stars: stars, ming: ming, drag: drag, hint: hint } }; }

  G.yan.tai('032', {
    zhi: '同一个神煞，一重、有制是福，重了、没制就成累。',
    qi: { at: {}, ming: '午' },
    scene: function (host, api, onChange) {
      var P = api.pan(host, { stars: {}, ming: '午', drag: [], onChange: onChange, look: { 刃二: { t: '刃' }, 刃三: { t: '刃' } } });
      P.g.innerHTML = REN.map(function () { return '<g class="jj-dao"><path class="shen" d="M0 -44C7 -32 7 -6 5 12H-5V-34Z"/><path class="ba" d="M-11 12H11M0 12V31M-4 31H4"/></g>'; }).join('');
      P.dao = P.g.querySelectorAll('.jj-dao');
      P.scope = function (k) { P.set({ stars: k.stars, ming: k.ming, drag: k.drag }); P.hint(k.hint); };
      return P;
    },
    hua: function (j, po, S, P) {
      var n = chong(S);
      P.slots(S.at.木 ? ZHENG.split('').filter(function (z) { return z !== S.at.木; }) : []);
      /* 一把，刀尖朝外；多了，刀尖都转回来对着自己 */
      [].forEach.call(P.dao, function (d, i) {
        d.setAttribute('class', 'jj-dao' + (S.at.刃 && i < n ? n > 1 ? ' hui' : ' wo' : ''));
        d.style.transform = n > 1 ? 'rotate(' + (i * 360 / Math.max(n, 2) + 90) + 'deg) translateY(-52px) rotate(180deg)' : 'rotate(20deg)';
      });
      P.center(S.at.池 ? ['命主属火'] : '');
    },
    kong: '这一局还不合书里的句子。下面的只差一样。',
    max: 1,
    ti: [
      ti('羊刃几重', '命宫里已有一把刃。再拖一把进去，看刀尖朝哪边。', { 刃: '午', 刃二: '戌', 刃三: '寅' }, '午', REN, '刃二', ['quan', 'xiong']),
      ti('咸池受制', '咸池在子，水来克火。把「池」拖到酉，让火去克它。', { 池: '子' }, '午', ['池'], '池', ['shenqian', 'zhi']),
      ti('禄马太多', '禄马都到了命。把「时」拖到卯，看福怎么变成操心。', { 禄: '子', 马: '子', 时: '巳' }, '子', ['时', '禄', '马'], '时', ['lumaji', 'fan']),
      ti('福与才', '木守四正是福。把禄、马拖到「生」旁边，才也来。', { 木: '卯', 禄: '未', 马: '巳', 生: '申' }, '午', ['木', '禄', '马'], '禄', ['wanfu', 'yifu'])
    ],
    duan: duan,
    test: function (ok) {
      ok(KE.火 === G.ZWX.酉 && KE[G.ZWX.子] === '火' && G.xing.wuxing(G.GONG.午) === '火', '咸池生克');
      ok([0, 1, 2, 3].every(function (n) { return chong({ ming: '午', at: bai(n)({ ming: '午' }).at }) === n; }), '几重');
      ok(G.xing.sanhe('申').indexOf('子') >= 0, '申为水之长生');
    }
  });
})();
