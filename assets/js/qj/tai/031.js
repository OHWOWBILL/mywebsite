// kit: pan yan
/* 031 步天警句 · 同一颗星，凶不凶看它落在哪、旁边有谁。星盘 + 验断。
   二十多组警句里只取能在盘上严格判的；讲女命、贱格的不做。 */
(function () {
  'use strict';
  var G = window.GJT, X = G.xing, KE = G.KE, SHENG = G.SHENG;
  var ZHU = { 日: '火', 月: '水' };
  function zhu(m) { var g = G.GONG[m]; return ZHU[g] || g; }                         // 命主的五行
  function at(k, z) { var p = { at: {} }; p.at[k] = z; return p; }
  function ming(z) { return { t: '命在' + z, ok: function (S) { return S.ming === z; }, fix: { ming: z } }; }
  function zai(k, zs, t) { return { t: t || k + '在' + zs, ok: function (S) { return !!S.at[k] && zs.indexOf(S.at[k]) >= 0; }, fix: at(k, zs[0]) }; }
  function bu(k, z, to, t, po) { return { t: t, po: po, ok: function (S) { return S.at[k] !== (typeof z === 'function' ? z(S) : z); }, fix: at(k, to) }; }

  /* 余奴救主：亥命，卯未是它的三合 */
  var ZHAO = { t: '金照命', ok: function (S) { return '亥卯未'.indexOf(S.at.金 || '无') >= 0; }, fix: at('金', '未') };
  function qiZhao(S) { return '亥卯未'.indexOf(S.at.气 || '无') >= 0; }

  var duan = {
    shishi: { at: '031-006', q: '水生于申，旺于子，他得势，我必受制', jie: '我必受制', ji: -1, dui: 'shouzhi',
      tiao: [ming('卯'), zai('水', '子申', '水在申、子'), bu('土', function (S) { return S.at.水; }, '午', '土不同宫')],
      li: '卯宫命主是火，最怕水。申是水的长生，子是水的帝旺。水有了力，火就受克。',
      xian: [{ a: '水', b: '卯', kind: 'ke' }], se: function (S) { var m = { 卯: 'bad' }; m[S.at.水] = 'at'; return m; } },
    shouzhi: { at: '031-006', q: '或败于酉，制于土局，彼自受制', jie: '彼自受制', ji: 1, dui: 'shishi',
      tiao: [ming('卯'), { t: '水在酉或遇土', ok: function (S) { return S.at.水 === '酉' || S.at.水 === S.at.土; }, fix: at('水', '酉') }],
      li: '水到酉是败地，和土同宫又被土克。它自己都顾不过来，克不到火。',
      xian: [{ a: '水', b: '卯', kind: 'ke', off: true }], se: function (S) { var m = { 卯: 'good' }; m[S.at.水] = 'at'; return m; } },

    shouming: { at: '031-127', q: '仇难守命最无良', jie: '最无良', ji: -1, dui: 'shenming',
      tiao: [{ t: '克命主的星在命宫', ok: function (S) { var z = zhu(S.ming); return ['土', '火'].some(function (k) { return KE[k] === z && S.at[k] === S.ming; }); },
        fix: function (S) { var z = zhu(S.ming); return KE.土 === z ? at('土', S.ming) : KE.火 === z ? at('火', S.ming) : { ming: '申', at: { 土: '申' } }; } }],
      li: '克我的星叫难星。它就坐在命宫里，中间没有别的东西替我挡。', se: function (S) { var m = {}; m[S.ming] = 'bad'; return m; } },
    shenming: { at: '031-113', q: '申命不怕土居酉', jie: '不怕', ji: 1, dui: 'youming', tiao: [ming('申'), zai('土', '酉')],
      li: '申宫命主是水，本来怕土。酉属金，土先去生金，金又来生水。', xian: [{ a: '酉', b: '申', kind: 'sheng', bend: -34 }], se: { 酉: 'at', 申: 'good' } },
    youming: { at: '031-113', q: '酉命何怕子生火', jie: '何怕', ji: 1, dui: 'shenming', tiao: [ming('酉'), zai('火', '子')],
      li: '酉宫命主是金，本来怕火。子宫属土，火先去生土，土又来生金。', xian: [{ a: '子', b: '酉', kind: 'sheng', bend: 40 }], se: { 子: 'at', 酉: 'good' } },

    posi: { at: '031-057', q: '假如命在亥中居，却有金来破室庐', jie: '破室庐', ji: -1, dui: 'jiuzhu',
      tiao: [ming('亥'), ZHAO, { t: '紫气不照', ok: function (S) { return !qiZhao(S); }, fix: at('气', '午') }],
      li: '亥宫命主是木，最怕金。金在命宫或三合，都照得到命。', xian: [{ a: '金', b: '亥', kind: 'ke' }], se: { 亥: 'bad' } },
    jiuzhu: { at: '031-059', q: '奴星反为敌相抗，本主依然得自如', jie: '依然得自如', ji: 1, dui: 'posi',
      tiao: [ming('亥'), ZHAO, { t: '紫气也来照', ok: qiZhao, fix: at('气', '卯') }],
      li: '紫气是木的余气，像木家的仆人。它来照命，替主人挡住金。',
      xian: [{ a: '气', b: '亥', kind: 'sheng' }, { a: '金', b: '亥', kind: 'ke', off: true }], se: { 亥: 'good' } },

    shasha: { at: '031-100', q: '更有凶星来煞位，相逢必定见灾殃', jie: '必见灾殃', ji: -1, dui: 'jilin', tiao: [ming('寅'), zai('金', '巳', '金在劫煞')],
      li: '寅宫命主是木，怕金。金长生在巳，又正落在劫煞上，煞才真成了煞。', xian: [{ a: '金', b: '寅', kind: 'ke' }], se: { 巳: 'bad', 寅: 'bad1' } },
    shakong: { at: '031-099', q: '煞地无星不必防', jie: '不必防', ji: 1, dui: 'shasha',
      tiao: [{ t: '劫煞宫没有星', ok: function (S) { return ['金', '水', '土'].every(function (k) { return S.at[k] !== '巳'; }); },
        fix: function (S) { var p = { at: {} }, to = { 金: '酉', 水: '子', 土: '未' }; ['金', '水', '土'].forEach(function (k) { if (S.at[k] === '巳') p.at[k] = to[k]; }); return p; } }],
      li: '劫煞只是一个位置。没有凶星坐进去，它自己伤不了人。', se: { 巳: 'on' } },
    jilin: { at: '031-101', q: '吉曜临垣始吉祥', jie: '始吉祥', ji: 1, dui: 'shasha', tiao: [ming('寅'), zai('水', '巳', '水在劫煞')],
      li: '水生木，是命主的恩星。同一个煞位，恩星坐进去反而吉。', xian: [{ a: '水', b: '寅', kind: 'sheng' }], se: { 巳: 'good', 寅: 'good1' } },
    xianshen: { at: '031-101', q: '闲神入煞何干预', jie: '何干预', ji: 0, tong: true, tiao: [ming('寅'), zai('土', '巳', '土在劫煞'), bu('金', '巳', '酉', '金不在')],
      li: '土不生木也不克木，与命主无干，这里当它是闲神。', se: { 巳: 'on' } },

    chaojun: { at: '031-092', q: '主星若是朝君位，定是当朝作贵臣', jie: '作贵臣', ji: 1, dui: 'muyi',
      tiao: [ming('亥'), { t: '木与日同宫', ok: function (S) { return !!S.at.木 && S.at.木 === S.at.日; }, fix: function (S) { var z = S.at.日 || '午'; return { at: { 木: z, 日: z } }; } }],
      li: '日是君。亥宫命主是木，木与日同宫，像臣子到了君前，所以主贵。', se: function (S) { var m = {}; m[S.at.日] = 'good'; return m; } },
    muyi: { at: '031-093', q: '设若母星依日月，必能大富贵其身', jie: '大富贵', ji: 1, dui: 'chaojun',
      tiao: [ming('亥'), { t: '水与日同宫', ok: function (S) { return !!S.at.水 && S.at.水 === S.at.日; }, fix: function (S) { var z = S.at.日 || '午'; return { at: { 水: z, 日: z } }; } }],
      li: '水生木，是木的母星。母星靠着日，书里的释文说：不算贵，是大富。', se: function (S) { var m = {}; m[S.at.日] = 'good'; return m; } },
    ruku: { at: '031-065', q: '主如入库为人晦，纵有文星也不光', jie: '不光', ji: -1, dui: 'chaojun', tiao: [ming('亥'), zai('木', '未')],
      li: '未是木的库。主星收进库里，像灯放进柜子，有本事也显不出来。', se: { 未: 'bad' } }
  };
  function ti(t, w, at, m, drag, hint, ids, look) { var q = { at: at, ming: m }; return { t: t, w: w, qi: q, di: q, ids: ids, kan: { stars: at, ming: m, drag: drag, hint: hint, look: look } }; }

  G.yan.tai('031', {
    zhi: '同一颗星凶不凶，要看落在哪、旁边有谁。',
    qi: { at: {}, ming: '卯' },
    scene: function (host, api, onChange) {
      var P = api.pan(host, { stars: { 水: '子', 土: '午' }, ming: '卯', drag: '水土', lord: true, hint: '水', onChange: onChange }), first = true;
      P.scope = function (k) {
        P.set({ stars: k.stars, ming: k.ming, drag: k.drag });
        P.star();
        if (k.look) Object.keys(k.look).forEach(function (s) { P.star(s, k.look[s]); });
        P.hint(k.hint);
      };
      return P;
    },
    hua: function (j, po, S, P) { P.center([S.ming + '命属' + zhu(S.ming)].concat({ t: '怕' + X.nan(zhu(S.ming)), cls: 'xiao' })); },
    kong: '台上收的句子，这一局都不合。下面的只差一样。',
    ti: [
      ti('难星落处', '命属火，怕水。把水从子拖到酉，看它还凶不凶。', { 水: '子', 土: '午' }, '卯', '水土', '水', ['shishi', 'shouzhi']),
      ti('难星转生', '命属水，怕土。把土从命宫拖到隔壁的酉。', { 土: '申', 火: '午' }, '申', '土火', '土', ['shouming', 'shenming', 'youming']),
      ti('余奴救主', '命属木，金正照着命。把「气」拖到卯，替木挡一挡。', { 金: '未', 气: '午' }, '亥', '金气', '气', ['posi', 'jiuzhu']),
      ti('劫煞', '巳宫是劫煞，现在空着。先拖金进去，再换水试试。', { 金: '酉', 水: '子', 土: '未', 劫: '巳' }, '寅', '金水土', '金', ['shakong', 'shasha', 'jilin', 'xianshen'], { 劫: { t: '劫', star: false } }),
      ti('主星', '命属木。把木从库里拖出来，放到日的那一宫。', { 木: '未', 日: '午', 水: '子' }, '亥', '木水日', '木', ['ruku', 'chaojun', 'muyi'])
    ],
    duan: duan,
    test: function (ok) {
      ok(zhu('卯') === '火' && zhu('申') === '水' && zhu('酉') === '金' && zhu('亥') === '木' && zhu('寅') === '木', '宫主与原文不合');
      ok(KE.水 === '火' && KE.土 === '水' && KE.火 === '金' && KE.金 === '木' && SHENG.水 === '木', '生克不合');
      ok(G.ZWX.酉 === '金' && G.GONG.子 === '土', '酉生水、子生金的中间宫不合');
      ok(X.sanhe('亥').sort().join('') === ['卯', '未'].sort().join(''), '亥的三合');
    }
  });
})();
