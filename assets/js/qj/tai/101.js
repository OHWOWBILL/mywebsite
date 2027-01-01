// kit: yan
/* 101 涯泉摘锦：日主担不担得起财官。十神衡 + 验断。 */
(function () {
  'use strict';
  var G = window.GJT, T = G.heng.tiao, A = '101-002';
  var duan = {
    youyou:    { at: A, tong: true, q: '日主旺，财官旺，一生福禄优游', jie: '一生福禄优游', ji: 1, tiao: T('日旺 财旺 官旺'), xian: '日×财 财>官 官×日', dui: 'pinhan', li: '财生官，官克日主。日主旺，担得起，两样都为我用。' },
    pinhan:    { at: A, tong: true, q: '日干衰，财官衰，一世贫寒到老', jie: '一世贫寒到老', ji: -1, tiao: T('日衰 财轻 官轻'), xian: '', dui: 'youyou', li: '日主无力去取财官，财官自己也弱，两头都借不上。' },
    fafu:      { at: A, tong: true, q: '日主旺而财官衰，运遇财官发福', jie: '发福', ji: 1, tiao: T('日旺 财轻 官轻 运财官'), xian: '日×财 财>官', dui: 'ronghua', li: '日主有余力，缺的是财官。运把财官补起来，正好担得住。' },
    ronghua:   { at: A, tong: true, q: '日主衰而财官旺，运行身旺最荣华', jie: '最荣华', ji: 1, tiao: T('日衰 财旺 官旺 运身'), xian: '日×财 财>官 官×日', dui: 'fafu', li: '财官够了，日主担不起。运来帮身，财官才归我用。' },
    fubugui:   { at: A, tong: true, q: '财既官柔而富不贵', jie: '富不贵', ji: 0, tiao: T('财旺 官轻'), xian: '财>官', dui: 'guichang', li: '财有力，官柔弱，所以有财而官不显。「财既」照录，这里当财旺读。' },
    guichang:  { at: A, tong: true, q: '官旺财绝，纵贵也常', jie: '纵贵也常', ji: 0, tiao: T('官旺 财无'), xian: '-财>官', dui: 'fubugui', li: '官要靠财来生。财绝了，官虽旺，后头没有接济。' },
    nanke:     { at: A, tong: true, q: '印轻若行财地，俄然梦入南柯', jie: '俄然梦入南柯', ji: -1, tiao: T('印轻 运财'), qi: { 日: 0 }, xian: '财×印 -印>日', dui: 'feirun', li: '财克印。印本来就轻，再受一克，日主断了来源，主凶。' },
    feirun:    { at: A, tong: true, q: '印旺若入财乡，自然家肥屋润', jie: '自然家肥屋润', ji: 1, tiao: T('印旺 运财'), qi: { 日: 0 }, xian: '财×印 印>日', dui: 'nanke', li: '财克印。印旺经得起克，去掉多余的，财也得用。' },
    hansuan:   { at: A, tong: true, q: '印旺财轻身更弱，有学寒酸之人', jie: '有学寒酸之人', ji: -1, tiao: T('印旺 财轻 日衰'), xian: '印>日', li: '印旺，所以有学。身弱财又轻，所以寒酸。' },
    nansui:    { at: A, tong: true, q: '印被财伤。难遂青云之志', jie: '难遂青云之志', ji: -1, tiao: T('印轻 财旺'), qi: { 日: 0 }, xian: '财×印 -印>日', li: '财在局里就克着印。印轻受伤，生不了日主。' },
    pingchang: { at: A, tong: true, q: '印绶若行身旺运，到底平常', jie: '到底平常', ji: 0, tiao: T('印有 运身'), xian: '印>日', li: '印已经在生日主，运又来帮身，只添了扶，没添出用处。' },
    kedi:      { at: A, tong: true, q: '印旺杀轻，文章科第', jie: '文章科第', ji: 1, tiao: T('印旺 杀轻'), qi: { 日: 0 }, xian: '杀>印 印>日', dui: 'qiangjian', li: '杀生印，印生日主。印旺，把轻杀全化了，主文。' },
    qiangjian: { at: A, tong: true, q: '印轻杀旺，枪剑成名', jie: '枪剑成名', ji: 1, tiao: T('印轻 杀旺'), qi: { 日: 0 }, xian: '杀>印 杀×日', dui: 'kedi', li: '印轻，化不尽旺杀，杀的刚气还在，主武。' },
    tuoshou:   { at: A, tong: true, q: '七杀印生身旺相，唾手功名', jie: '唾手功名', ji: 1, tiao: T('杀有 印有 日旺'), xian: '杀>印 印>日', li: '杀本来克日主，中间有印，杀去生印，印来生身。' },
    yinggan:   { at: A, tong: true, q: '财多煞旺，营干富家', jie: '营干富家', ji: 1, tiao: T('财旺 杀旺'), xian: '财>杀', li: '财生煞，两样都旺，连成一气。' },
    fenghuang: { at: A, tong: true, q: '伤官主旺若逢财，身到凤凰台', jie: '身到凤凰台', ji: 1, tiao: T('伤有 日旺 财有|运财'), xian: '日>伤 伤>财', dui: 'fengbo', li: '日主旺，去生伤官，伤官又去生财，旺气有了去处。' },
    fengbo:    { at: A, tong: true, q: '伤官身弱见伤官，平地起风波', jie: '平地起风波', ji: -1, tiao: T('伤有 日衰 运食|伤旺'), xian: '日>伤', dui: 'fenghuang', li: '伤官泄日主的气。身已经弱，再见伤官，越泄越空。' },
    liangquan: { at: A, tong: true, q: '食神制杀生财，富贵两全之人', jie: '富贵两全之人', ji: 1, tiao: T('食旺 杀有 财有'), xian: '食×杀 食>财', li: '食神一面克住杀，一面生出财。' },
    zishao:    { at: A, tong: true, q: '食多杀少又身柔，子少而性无发越', jie: '子少而性无发越', ji: -1, tiao: T('食旺 杀轻 日衰'), xian: '日>食 食×杀', li: '食神多，把轻杀克过了头，又泄着弱的日主。' }
  };
  G.yan.tai('101', {
    zhi: '财官再好，也要日主担得起，才归自己用。',
    qi: G.heng.QI,
    scene: function (host, api, onChange) { return G.heng(host, { onChange: onChange }); },
    ti: [
      { t: '日主财官', w: '把「运」拖到身旺，看「发福」还成不成立。', qi: { 财: 1, 官: 1, 运: '财' }, ids: ['fafu', 'ronghua', 'youyou', 'pinhan', 'fubugui', 'guichang'], kan: { shen: '日财官', ti: '运' } },
      { t: '印逢财', w: '财运来克印。把印点旺，再看。', qi: { 日: 0, 印: 1, 运: '财' }, ids: ['nanke', 'feirun', 'hansuan', 'nansui', 'pingchang'], kan: { shen: '日财印', ti: '印' } },
      { t: '杀与印', w: '点杀、点印，让两边轻重对调。', qi: { 日: 0, 印: 2, 杀: 1 }, ids: ['kedi', 'qiangjian', 'tuoshou', 'yinggan'], kan: { shen: '日印杀财', yun: false, ti: '杀' } },
      { t: '伤官见财', w: '把日主点衰，再把伤官点旺。', qi: { 伤: 1, 财: 1 }, ids: ['fenghuang', 'fengbo'], kan: { shen: '日伤财', ti: '日' } },
      { t: '食神制杀', w: '把日主点衰，看食神还顾不顾得过来。', qi: { 食: 2, 杀: 1, 财: 1 }, ids: ['liangquan', 'zishao'], kan: { shen: '日食财杀', yun: false, ti: '日' } }
    ],
    duan: duan,
    test: function (ok) {
      G.heng.test(ok, duan);
      Object.keys(duan).forEach(function (k) { ok(duan[k].q.indexOf(duan[k].jie) >= 0, k + ' 结论不是原字'); });
    }
  });
})();
