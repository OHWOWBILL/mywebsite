// kit: pan yan
/* 033 琴堂总诀 · 五星归垣成器，入克它的宫就坏。盘心画一件东西：钟、树、水、火、山，随落处成或毁。
   三十多组短诀取三类：得地失陷、空亡、月逢金罗；凶死与贬语各条不做。 */
(function () {
  'use strict';
  var G = window.GJT, KE = G.KE;
  /* 星：吉宫、凶宫。凶宫全是宫主克它的宫，见自核 */
  var D = {
    金: ['酉', '卯戌', '归酉', '入火宫'], 木: ['寅卯', '辰酉', '到寅卯', '入金宫'], 水: ['巳午未', '子丑', '到南方', '入土宫'],
    火: ['卯戌', '巳申', '归卯戌', '入水宫'], 土: ['辰戌丑未', '寅亥', '归四野', '入木宫']
  };
  function put(k, z) { var p = { at: {} }; p.at[k] = z; return p; }
  function zai(k, zs, t) { return { t: k + t, ok: function (S) { return !!S.at[k] && zs.indexOf(S.at[k]) >= 0; }, fix: put(k, zs[0]) }; }
  function tong(a, b) { return { t: a + b + '同宫', ok: function (S) { return !!S.at[a] && S.at[a] === S.at[b]; }, fix: function (S) { var p = put(b, S.at[a] || '午'); p.at[a] = p.at[b]; return p; } }; }
  var LI = { t: '罗不同宫', ok: function (S) { return !S.at.月 || S.at.罗 !== S.at.月; }, fix: put('罗', '子') };
  function se(k, c) { return function (S) { var m = {}; if (S.at[k]) m[S.at[k]] = c; return m; }; }
  function mk(k, hao, seg, q, jie, li, tg) {
    return { at: '033-' + seg, q: q, jie: jie, ji: hao ? 1 : -1, li: li, tong: tg, tiao: [zai(k, D[k][hao ? 0 : 1], D[k][hao ? 2 : 3])], se: se(k, hao ? 'good' : 'bad'), wu: k + (hao ? '成' : '毁') };
  }
  function kong(k, q, seg, jie, li, hao) { return { at: '033-' + seg, q: q, jie: jie, ji: hao ? 1 : -1, li: li, tiao: [tong(k, '空')], se: se(k, hao ? 'good' : 'bad'), wu: k + (hao ? '成' : '毁') + (k === '金' ? '鸣' : '') }; }

  var duan = {
    jinH: mk('金', 1, '003', '金归西局，大器成材', '大器成材', '酉是金自己的垣。回到家里，铸成一口好钟。'),
    jinB: mk('金', 0, '010', '金归火局，家计消亡', '家计消亡', '卯、戌的宫主是火，火克金。钟还没铸成就化了。'),
    muH: mk('木', 1, '004', '木向阳和，荣华有准', '荣华有准', '阳和是春天的东方，寅又是木的垣。树在这里发得起来。'),
    muB: mk('木', 0, '011', '木入金乡，生愁叹', '生愁叹', '辰、酉的宫主是金，金克木。树被砍断了。'),
    shuiH: mk('水', 1, '005', '水转南方，神藏煞没', '神藏煞没', '巳是水的垣，正在南方。水到这里流得动，煞也收了。'),
    shuiB: mk('水', 0, '012', '水归镇狄，名利不成', '名利不成', '「镇」是土星，这里把「镇狄」读作北方的土宫子、丑。土把水堵干。', true),
    huoH: mk('火', 1, '006', '火归卯戌，慷慨春风', '慷慨春风', '卯、戌的宫主就是火。火回到自己的垣，烧得正旺。'),
    huoB: mk('火', 0, '013', '火入巳申，他乡自立', '他乡自立', '巳、申的宫主是水，水克火。家里待不住，只好出门谋生。'),
    tuH: mk('土', 1, '007', '土归四野，福寿无穷', '福寿无穷', '四野这里按辰戌丑未看，都是土厚的地方。', true),
    tuB: mk('土', 0, '014', '土归寅亥，家业冰消', '家业冰消', '寅、亥的宫主是木，木克土。山根一松，就垮下来。'),

    kJin: kong('金', '金空空则鸣', '026', '空则鸣', '钟肚子里是空的，才敲得响。金遇空亡反而好。', 1),
    kHuo: kong('火', '火空则发', '026', '空则发', '柴堆架空了，火才蹿得起来。火也不怕空。', 1),
    kTu: kong('土', '土空陷', '026', '空则陷', '山底下掏空了，上面就塌。'),
    kMu: kong('木', '木空则折', '027', '空则折', '树心空了，风一来就断。'),
    kShui: kong('水', '水空河海能枯竭', '027', '枯竭', '源头空了，河也会干。'),

    yueJin: { at: '033-084', q: '金月交辉夜最明', jie: '夜最明', ji: 1, tiao: [tong('月', '金'), LI], dui: 'yueLuo', li: '金能生水，月属水。金来同宫，月光更足，书里应在文章和功名。', se: se('月', 'good'), wu: '月成' },
    yueShui: { at: '033-033', q: '金水若还来扶助，不教富贵也聪明', jie: '不富也聪明', ji: 1, tiao: [tong('月', '水'), LI], dui: 'yueLuo', li: '水与月同类，也算帮手。', se: se('月', 'good'), wu: '月成' },
    yueLuo: { at: '033-082', q: '罗伤月明', jie: '月被遮住', ji: -1, tiao: [tong('月', '罗')], dui: 'yueJin', li: '罗睺是遮月的星。它一来，月亮就缺了光。', se: se('月', 'bad'), wu: '月毁' }
  };

  /* 盘心的物象，原点在正中，约 90 见方 */
  function p(c, d) { return '<path class="' + c + '" d="' + d + '"/>'; }
  var WU = {
    金: [p('m', 'M-22 22C-18 10 -19 -2 -16 -14C-13 -25 13 -25 16 -14C19 -2 18 10 22 22Z') + p('', 'M-19 12H19M-6 -23C-6 -33 6 -33 6 -23M-4 22A4 4 0 0 0 4 22') + p('ming', 'M-32 -8C-38 2 -38 12 -32 22M-41 -14C-50 0 -50 16 -41 28M32 -8C38 2 38 12 32 22M41 -14C50 0 50 16 41 28'),
      p('m', 'M-16 -14C-13 -25 13 -25 16 -14C18 -6 15 -4 18 2C21 9 14 10 14 17C14 24 8 23 8 17C8 11 3 12 2 18V26C2 32 -5 32 -5 26V14C-6 8 -12 10 -12 16C-13 21 -19 20 -19 14C-19 7 -18 -5 -16 -14Z') + p('', 'M-34 34C-16 29 18 38 36 33')],
    木: [p('m', 'M-4 34V8C-14 10 -31 7 -30 -7C-35 -18 -25 -28 -16 -27C-12 -39 12 -39 16 -27C27 -28 36 -16 29 -6C31 7 14 11 4 8V34Z') + p('', 'M-28 34H28M0 14V-14M0 -2L-9 -10M0 4L10 -6'),
      p('m', 'M-5 34V10L-1 4L2 9L6 3V34Z') + p('', 'M-28 34H30M4 0L34 14M14 5L20 -6M24 9L34 4M-5 24H-9')],
    水: [p('m', 'M-38 2C-28 -6 -20 -6 -12 2S4 10 12 2S28 -6 38 2V26C28 18 20 18 12 26S-4 34 -12 26S-28 18 -38 26Z') + p('', 'M-38 14C-28 6 -20 6 -12 14S4 22 12 14S28 6 38 14M-26 -10C-18 -16 -12 -16 -4 -10S12 -4 22 -12'),
      p('', 'M-38 8C-24 16 24 16 38 8M-24 12L-18 20L-26 30M-4 14L2 22L-5 31M18 13L12 21L22 30M2 22L12 21M-18 20L-5 31M-12 -4L-9 -9M10 -6L14 -10')],
    火: [p('m', 'M0 32C-22 28 -24 8 -12 -6C-12 2 -6 4 -6 0C-8 -16 4 -22 2 -36C16 -24 26 -6 22 12C20 24 12 31 0 32Z') + p('', 'M0 30C-9 26 -8 14 0 6C8 14 9 26 0 30'),
      p('', 'M-28 32L24 22M-24 22L28 32M0 18C-8 8 8 4 0 -8S8 -22 0 -32')],
    土: [p('m', 'M-40 30L-18 -6L-8 6L8 -24L40 30Z') + p('', 'M2 -13L10 -8L16 -12M-22 1L-16 4L-12 1'),
      p('m', 'M-40 30L-26 8L-16 18L-8 10L-2 30Z') + p('', 'M4 30L10 20L18 30M24 30L29 23L36 30M4 -2L10 -6L14 0L8 5ZM18 10L23 7L26 12L20 15ZM-6 -14L-1 -17L2 -12L-3 -9Z')],
    月: [p('m', 'M0 -30A30 30 0 1 0 0 30A30 30 0 1 0 0 -30Z') + p('', 'M-10 -12A5 5 0 1 0 -9 -12M8 8A7 7 0 1 0 9 8M0 -40V-45M0 40V45M-40 0H-45M40 0H45M28 -28L32 -32M-28 -28L-32 -32M28 28L32 32M-28 28L-32 32'),
      p('hei', 'M0 -30A30 30 0 1 0 0 30A30 30 0 1 0 0 -30Z') + p('m', 'M10 -28A30 30 0 1 1 10 28A36 36 0 0 0 10 -28Z')]
  };
  function ti(t, w, stars, drag, hint, ids) { var q = { at: stars }; return { t: t, w: w, qi: q, di: q, ids: ids, kan: { stars: stars, drag: drag, hint: hint, lord: t === '得地失陷' } }; }
  var PING = { 金: '卯', 木: '亥', 水: '申', 火: '午', 土: '巳' };

  G.yan.tai('033', {
    zhi: '星怕走进克它的宫，回到自己的垣才成器。',
    qi: { at: {} },
    scene: function (host, api, onChange) {
      var P = api.pan(host, { stars: {}, drag: [], lord: true, onChange: onChange });
      P.g.innerHTML = Object.keys(WU).map(function (k) { return [0, 1].map(function (i) { return '<g class="qt-wu wx-' + (k === '月' ? '水' : k) + (i ? ' huai' : '') + '" data-w="' + k + (i ? '毁' : '成') + '">' + WU[k][i] + '</g>'; }).join(''); }).join('');
      P.scope = function (k) { P.set({ stars: k.stars, drag: k.drag, lord: k.lord }); P.hint(k.hint); };
      return P;
    },
    hua: function (j, po, S, P) {
      P.g.querySelectorAll('.qt-wu').forEach(function (g) { var w = g.getAttribute('data-w'); g.classList.toggle('on', !!j && !po && j.wu.slice(0, 2) === w); g.classList.toggle('xiang', !!j && j.wu.length > 2); });
    },
    kong: '书里这一组没断到这个落处，换个地方再放。',
    max: 1,
    ti: [
      ti('得地失陷', '金在卯宫，正被火克。拖它到右边的酉，再试别的。', PING, ['金', '木', '水', '火', '土'], '金', ['jinB', 'jinH', 'muH', 'muB', 'shuiH', 'shuiB', 'huoH', 'huoB', 'tuH', 'tuB']),
      ti('遇到空亡', '把「空」依次拖到五颗星上，看谁响了，谁塌了。', { 金: '酉', 木: '寅', 水: '亥', 火: '午', 土: '未', 空: '酉' }, ['空'], '空', ['kJin', 'kHuo', 'kTu', 'kMu', 'kShui']),
      ti('月亮遇谁', '金陪着月，月光正亮。把罗拖到月旁边，看它缺掉。', { 月: '午', 金: '午', 水: '戌', 罗: '寅' }, ['金', '水', '罗'], '罗', ['yueJin', 'yueLuo', 'yueShui'])
    ],
    duan: duan,
    test: function (ok) {
      Object.keys(D).forEach(function (k) {
        D[k][1].split('').forEach(function (z) { ok(KE[G.GONG[z]] === k, k + '入' + z + ' 宫主不克它'); });
        ok(D[k][0].split('').every(function (z) { return D[k][1].indexOf(z) < 0; }), k + ' 吉凶宫相重');
        if (k !== '土') ok(D[k][0].split('').some(function (z) { return G.GONG[z] === k; }), k + ' 吉宫里没有自己的垣');
      });
      ok(G.SHENG.金 === '水', '金生月');
      Object.keys(duan).forEach(function (k) { ok(WU[duan[k].wu[0]], k + ' 无物象'); });
    }
  });
})();
