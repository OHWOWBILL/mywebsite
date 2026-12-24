/* =========================================================
   寓意格物台 · 数据集（static/yuyicao/yy-data.js）
   ---------------------------------------------------------
   原则：去游戏化（无分数、无闯关徽章、无刷题），以案头仪器伴读《寓意草》。
   所有 ref 均精确对应 data/guji/yu-yi-cao.json 的真实 slug 与 id。
   UMD：浏览器挂 window.YY_DATA，Node 下 module.exports 导出。
   ========================================================= */
(function (root) {
  'use strict';
  var isNode = typeof module !== 'undefined' && module.exports;

  // —— 仪器一：格物沙盘配置 ——
  var QUZEI_ZONES = [
    { id: 'surface', name: '皮毛 · 表之表', sub: '近大門', desc: '外感初客肌表，邪在軀殼最外層，尚未內傳。', x: 58, y: 120 },
    { id: 'stomach', name: '肌肉 · 胃腑', sub: '近大門兼通腸', desc: '胃腑外主肌肉而近大門，內通大小腸而近後門，隨證可解肌或攻下。', x: 162, y: 120 },
    { id: 'gall', name: '膽腑 · 中庭', sub: '深藏肝葉', desc: '膽居兩門之間，去前後門俱遠，汗下兩有不宜，惟從和解。', x: 266, y: 120 },
    { id: 'bowel', name: '大小腸 · 膀胱', sub: '裏之表（後門）', desc: '靠近下竅水道與後門，乃「裡之表」的出路。', x: 370, y: 120 },
    { id: 'zang', name: '三陰 · 深寢', sub: '五臟藏神處', desc: '精神魂魄所居，真裡也；不可令邪久留，無他證牽制則開後門急攻。', x: 266, y: 204 },
    { id: 'head', name: '頭顱 · 獨立閣樓', sub: '腦為髓之海', desc: '頭自有軀殼包藏腦髓，不可與身之軀殼混為一談；邪居高巔當上達而取之。', x: 206, y: 46 }
  ];

  var QUZEI_METHODS = [
    { id: 'sweat', name: '開大門 · 發汗解表', short: '發汗' },
    { id: 'harmonize', name: '調中庭 · 和解', short: '和解' },
    { id: 'purge', name: '開後門 · 攻下逐邪', short: '攻下' },
    { id: 'close', name: '閉門溫補 · 留寇', short: '閉門' },
    { id: 'wine_rhubarb', name: '酒浸大黃 · 射高巔', short: '上達' }
  ];

  var GEWU_REFS = {
    quzei: { slug: '005', id: '005-009', title: '辨袁仲卿小男死證再生', quote: '如盜至人家。近大門則驅從大門出。近後門則驅從後門出。正不使其深入而得窺寢室耳。若盜未至後門。必欲驅至。及已至後門。必欲驅從大門出。皆非自全之道也。' },
    head: { slug: '005', id: '005-010', title: '辨袁仲卿小男死證再生', quote: '若熱已平復。當慮熱邪未盡。用下藥時。大黃必須酒浸。藉酒力以上達。所謂鳥巢高巔。射而取之之法也。' },
    kanshui: { slug: '003', id: '003-001', title: '論金道賓真陽上脫之症', quote: '引用之法。上脫者。用七分陽藥。三分陰藥而夜服。從陰以引其陽。下脫者。用七分陰藥。三分陽藥而晝服。從陽以引其陰。' },
    fish: { slug: '004', id: '004-001', title: '金道賓後案', quote: '畜魚千頭者。必置介類於池中。不則其魚乘雷雨而冉冉騰散。……然此法不可瀆也。瀆則魚亂於下矣。' },
    lamp: { slug: '004', id: '004-001', title: '金道賓後案', quote: '盞中加油。則燈愈明。爐中覆灰。則火不息之說。亦早已言之矣。' },
    zhongzhou: { slug: '018', id: '018-001', title: '面議何茂倩令嬡病單腹脹', quote: '而單單腹腫。則中州之地。久窒其四運之軸。而清者不升。濁者不降。互相結聚。牢不可破。實因脾氣之衰微所致。而瀉脾之藥。尚敢漫用乎。' },
    renshen: { slug: '065', id: '065-001', title: '論治傷寒藥中宜用人參之法', quote: '若元氣素弱之人。藥雖外行。氣從中餒。輕者半出不出。留連為困。重者隨元氣縮入。發熱無休。去生遠矣。' },
    renshen_warn: { slug: '065', id: '065-003', title: '附人參敗毒散注驗', quote: '譬之賊已至家。閉門攻之。反遭凶禍者有之。此則誤用人參為溫補。不得借之為口實也。' }
  };

  // —— 仪器二：平行病程分岔图（4 案）——
  var TIMELINE_CASES = [
    {
      id: 'yuan',
      title: '袁仲卿小男 · 死證再生',
      subtitle: '從誤用金石寒涼，到「先倒車、再通燥結、後生津」的分步轉機',
      stages: ['T0 · 落水發熱', 'T1 · 誤治昏迷', 'T2 · 脈仍不出', 'T3 · 索酒與轉歸'],
      tracks: [
        {
          id: 'prev',
          name: '前醫路線（驚風鎮墜）',
          tone: 'muted',
          desc: '以金石寒涼藥鎮墜外邪，斷「鼻如煙煤，肺氣已絕」。',
          nodes: [
            { title: '定名驚風', pulse: '浮數（夾食）', sign: '大熱呻吟，冷濕外感兼食停胃中', pos: '肌表 / 胃口', note: '忽略跌僕入水與夾食，徑投鎮驚清熱丸散。' },
            { title: '斷為死證', pulse: '止似蛛絲，過指全無', sign: '昏迷不醒，胸高三寸，鼻如煙煤', pos: '前藥塞於胃口之上', note: '誤認肺氣已絕，束手待斃。' },
            { title: '藥滯愈深', pulse: '絕', sign: '外邪受寒涼逼入臟腑', pos: '深陷', note: '若再續投寒涼鎮墜，則正氣難復。' },
            { title: '結局', pulse: '—', sign: '生機斷絕', pos: '—', note: '「千中千死，萬中萬死」。' }
          ]
        },
        {
          id: 'skip',
          name: '跳步路線（逕自攻下／發汗）',
          tone: 'warn',
          desc: '雖識得非肺絕，卻跳過「理中運轉前藥」直接攻邪。',
          nodes: [
            { title: '識出外感', pulse: '浮數', sign: '夾食傷寒底子', pos: '肌表 / 胃口', note: '若初起無誤藥，尚可用五積散一舉而散。' },
            { title: '跳步強攻', pulse: '極微', sign: '前二日寒涼丸散仍堵胃口', pos: '上脘阻塞', note: '未先吐運前藥，新藥壓在舊藥之上，胸突不平。' },
            { title: '關竅愈壅', pulse: '散而不出', sign: '寒涼與攻藥交結', pos: '腸胃阻隔', note: '「車拋錨在歧途」，未倒車而硬加油門。' },
            { title: '結局', pulse: '無根', sign: '虛脫或邪結加重', pos: '—', note: '先後次序一亂，良法亦失效。' }
          ]
        },
        {
          id: 'yu',
          name: '喻氏路線（分步糾偏）',
          tone: 'gold',
          desc: '先理中吐出前藥 → 再理中降熱 → 玄明粉開腸燥 → 頻灌生津。',
          nodes: [
            { title: '追問何至此極', pulse: '原屬夾食外感', sign: '落水受冷濕，食停胃中', pos: '肌表 / 胃中', note: '「如初起即比夾食傷寒例，用五積散治之。」' },
            { title: '先以理中倒車', pulse: '微有吞意', sign: '灌理中湯一盞，前二日所受之藥一齊俱出', pos: '胸突頓平，頸稍硬', note: '把誤入歧途的寒涼藥先運出體外，這是轉機第一關。' },
            { title: '玄明粉開燥結', pulse: '脈未出但熱漸退', sign: '再少灌理中，繼以玄明粉化水連灌三次', pos: '大腸燥結打開，夜下黑糞', note: '既見「鼻如煙煤」是腸燥之徵，此時方得按傷寒下例開結。' },
            { title: '生津收功', pulse: '漸復', sign: '次早忽言「我要酒吃」→ 頻灌生津藥', pos: '津液回潤，一日而蘇', note: '索酒是津傷未復的信號，順勢生津而終獲再生。' }
          ]
        }
      ],
      refs: [
        { slug: '005', id: '005-003', title: '辨袁仲卿小男死證再生', quote: '蓋煙煤不過大腸燥結之徵。若果肺絕。當汗出大喘。何得身熱無汗。又何得胸高而氣不逼。且鼻準有微潤耶。' },
        { slug: '005', id: '005-004', title: '辨袁仲卿小男死證再生', quote: '於是煎理中湯一盞與服。灌入喉中。大啖一口。果然從前二日所受之藥。一齊俱出。胸突頓平。……以玄明粉一味化水。連灌三次。以開其大腸之燥結。是夜下黑糞甚多。' }
      ],
      postLinks: [
        { title: '閣主隨筆 · 袁仲卿案（上）', href: '/posts/yu-yi-cao-yuan-zhong-qing-shang/' },
        { title: '閣主隨筆 · 袁仲卿案（下）', href: '/posts/yu-yi-cao-yuan-zhong-qing-xia/' }
      ]
    },
    {
      id: 'jin',
      title: '金道賓 · 真陽上脫前後案',
      subtitle: '從「服人參斤許無功」到「外迎 → 介類潛伏 → 大封大固」的緩治全線',
      stages: ['T0 · 醉而使內', 'T1 · 蠻補三年', 'T2 · 外迎與潛鎮', 'T3 · 封固與自持'],
      tracks: [
        {
          id: 'prev',
          name: '前醫路線（單投人參蠻補）',
          tone: 'muted',
          desc: '不識脫陽病所，泛投人參斤許。',
          nodes: [
            { title: '本實先撥', pulse: '右尺如控弦貫索', sign: '腎水驟竭，陽脫一分', pos: '坎水失藏', note: '大醉大勞亂其常度，營魄不能自主。' },
            { title: '日服人參', pulse: '上中仍銳', sign: '閉目轉盼身非己有，恍若離魂', pos: '陽浮於上', note: '「若不識病所。而博搜以冀弋獲。雖日服人參。徒竭重貲。究鮮實益。」' },
            { title: '重藥誤投', pulse: '愈亢', sign: '久病反投重藥，轉增竭絕', pos: '散越難收', note: '陽性親上，無引導則越補越浮。' },
            { title: '結局', pulse: '—', sign: '遷延不固，春發轉劇', pos: '—', note: '冬無所藏，春無所生，眩掉動搖。' }
          ]
        },
        {
          id: 'skip',
          name: '急躁路線（過瀆介類重鎮）',
          tone: 'warn',
          desc: '急求速效，反復猛用介類潛鎮之法。',
          nodes: [
            { title: '求治心切', pulse: '右尺弦勁', sign: '神魂飄蕩三年', pos: '真陽露外', note: '初時略知用重治怯，但失於節度。' },
            { title: '略見沉降', pulse: '暫緩', sign: '浮越稍斂', pos: '下趨', note: '本應順勢轉入半引半收。' },
            { title: '瀆則魚亂', pulse: '擾動不安', sign: '重濁過度，氣機反亂', pos: '池下魚亂', note: '「然此法不可瀆也。瀆則魚亂於下矣。」' },
            { title: '結局', pulse: '不穩', sign: '反失中和', pos: '—', note: '引而不固，沉而不和。' }
          ]
        },
        {
          id: 'yu',
          name: '喻氏路線（引 → 潛 → 固 → 養）',
          tone: 'gold',
          desc: '從陰引陽，繼以三法煎劑與介類適度潛伏，終歸封固與人事把持。',
          nodes: [
            { title: '審察可治', pulse: '左尺和平，右尺控弦', sign: '絕欲三年，得於懲創者深', pos: '寸中脫出一分', note: '「以有法治之也。且再經寒暑。陰陽有漸入之機。」' },
            { title: '七陽三陰夜服', pulse: '漸趨和緩', sign: '澀固脫、重治怯、補理虛三法並進', pos: '從陰以引其陽', note: '久病宜平，徐徐引導使陰陽忽不覺其相抱。' },
            { title: '外迎與介類伏潛', pulse: '逐漸歸位', sign: '如池中置介類，引魚潛伏不動', pos: '真陽復返其宅', note: '既效即收手，轉入半引半收之法。' },
            { title: '大封大固與戒慎', pulse: '沉斂', sign: '三才封髓／金鎖正元之意，兼積精氣神', pos: '凝然與真陰相戀', note: '「盞中加油則燈愈明，爐中覆灰則火不息。」' }
          ]
        }
      ],
      refs: [
        { slug: '003', id: '003-001', title: '論金道賓真陽上脫之症', quote: '引用之法。上脫者。用七分陽藥。三分陰藥而夜服。從陰以引其陽。' },
        { slug: '004', id: '004-001', title: '金道賓後案', quote: '初以煎劑治之。劑中兼用三法。一者以澀固脫。一者以重治怯。一者以補理虛。……其次用半引半收之法。又其次用大封大固之法。' }
      ],
      postLinks: [
        { title: '閣主隨筆 · 寓意草（一）', href: '/posts/yu-yi-cao-yi/' }
      ]
    },
    {
      id: 'huang_cr',
      title: '黃長人 · 假寒真熱立擔承案',
      subtitle: '身熱已退後忽「戰慄如冰」：薑桂溫補 vs 調胃承氣急下',
      stages: ['T0 · 病勢演變', 'T1 · 忽見寒厥', 'T2 · 投藥分岐', 'T3 · 結果與悟理'],
      tracks: [
        {
          id: 'prev',
          name: '前醫路線（誤作陰證薑桂）',
          tone: 'muted',
          desc: '見戰慄手足如冰，遂合就薑桂溫熱之藥。',
          nodes: [
            { title: '熱退十餘日', pulse: '（失察前症）', sign: '犯房勞病傷寒，守不服藥之戒', pos: '津液暗爍', note: '誤以為無藥則邪自去。' },
            { title: '疑為陰證', pulse: '伏', sign: '昏沉、戰慄、手足如冰', pos: '熱邪深伏', note: '未辨「一起便直中」與「傳經漸發厥」之天壤。' },
            { title: '合就薑桂', pulse: '亂', sign: '熱上加熱，躁擾愈烈', pos: '邪熱焚內', note: '若服薑桂，立致內潰而斃。' },
            { title: '結局', pulse: '絕', sign: '藥入口中，出生入死', pos: '—', note: '喻氏所以堅持「各立擔承」以阻之。' }
          ]
        },
        {
          id: 'yu',
          name: '喻氏路線（陽證用下）',
          tone: 'gold',
          desc: '確認傳經熱厥，以調胃承氣類下藥直泄內熱。',
          nodes: [
            { title: '追溯病初', pulse: '熱伏於裡', sign: '初起發熱，煎熬津液，鼻乾口渴便秘', pos: '陽明內結', note: '「凡傷寒病。初起發熱……漸至發厥者。不問而知為熱也。」' },
            { title: '力阻薑桂', pulse: '沉伏有力（暗熱）', sign: '人事昏惑，與直中陰證「醒則了了」迥別', pos: '熱深厥深', note: '主家言之不入，遂約各立擔承以救其急。' },
            { title: '徑投下藥', pulse: '出而漸和', sign: '通其內閉，熱邪有路可去', pos: '開後門泄熱', note: '陽氣得通，厥逆反解。' },
            { title: '結局', pulse: '復常', sign: '轉危為安', pos: '—', note: '並藉此為門人徹底辨清真寒厥與熱厥。' }
          ]
        }
      ],
      refs: [
        { slug: '006', id: '006-001', title: '辨黃長人傷寒疑難危證', quote: '身熱已退。十餘日外。忽然昏沉。渾身戰慄。手足如冰。舉家忙亂。亟請余至。一醫已合就薑桂之藥矣。' },
        { slug: '006', id: '006-003', title: '辨黃長人傷寒疑難危證', quote: '蓋陰厥得之陰證。一起便直中陰經。唇青面白。遍體冷汗。便利不渴。身蜷多睡。醒則人事了了。與傷寒傳經之熱邪。轉入轉深。人事昏惑者。萬萬不同。' }
      ],
      postLinks: []
    },
    {
      id: 'daiyang',
      title: '黃起潛 · 老翁戴陽證',
      subtitle: '頭面甚紅的假熱：表散逼汗 vs 參附收陽兼蔥白透表',
      stages: ['T0 · 素體與誘因', 'T1 · 戴陽顯象', 'T2 · 治法分岐', 'T3 · 結局對照'],
      tracks: [
        {
          id: 'prev',
          name: '更醫路線（純行表散）',
          tone: 'muted',
          desc: '見發熱頭面紅，駭喻氏為偏僻，改投純表散藥。',
          nodes: [
            { title: '望八下元虛憊', pulse: '空豁', sign: '春月病溫，老翁看似勢輕', pos: '下元本虧', note: '陰不戀陽，易浮於上。' },
            { title: '頭面甚紅', pulse: '豁大而空', sign: '陽浮於上，與表邪相合', pos: '戴陽於頭面', note: '表象似熱實為孤陽無依。' },
            { title: '連投麻黃表散', pulse: '浮散', sign: '躁急欲死，大汗將脫', pos: '孤陽飛越', note: '「不知者更行表散。則孤陽飛越。而危殆立至矣。」' },
            { title: '結局', pulse: '散絕', sign: '（附案石開曉亦因四劑麻黃而幾死）', pos: '脫陽危殆', note: '表散愈猛，真陽愈散。' }
          ]
        },
        {
          id: 'yu',
          name: '喻氏路線（陶節庵法：參附引歸＋蔥白透表）',
          tone: 'gold',
          desc: '收拾陽氣歸下元，同時借少許蔥白透散在表之邪。',
          nodes: [
            { title: '辨老幼虛實', pulse: '脈空而虛', sign: '同時病溫而老翁與曙修治法各異', pos: '表邪合上浮之陽', note: '不因年少年老做刻板判斷，專審元氣根基。' },
            { title: '定名戴陽', pulse: '豁大而空', sign: '頭面赤紅而下元虛寒', pos: '孤陽戴於上', note: '「此證從古至今。只有陶節庵立法甚妙。」' },
            { title: '參附納陽＋蔥白', pulse: '收斂平緩', sign: '日落後愈見真機，汗止身安', pos: '陽歸下元，邪從表解', note: '先安內之根基，再輕透外邪，絕不硬拔。' },
            { title: '結局', pulse: '安和', sign: '石開曉附案如法二劑而愈', pos: '歸位安平', note: '「總因其人平素下虛。是以真陽易於上越耳。」' }
          ]
        }
      ],
      refs: [
        { slug: '011', id: '011-001', title: '辨黃起潛曙修時氣傷寒', quote: '望八老翁。下元虛憊。陽浮於上。與在表之邪相合。所謂戴陽之證也。陽已戴於頭面。不知者更行表散。則孤陽飛越。而危殆立至矣。' },
        { slug: '011', id: '011-003', title: '附傷寒戴陽證', quote: '詢其所繇。云連服麻黃藥四劑。遂爾躁急欲死。然後知傷風亦有戴陽證。' }
      ],
      postLinks: []
    }
  ];

  // —— 仪器四：《议病式》结构折叠 + 条件翻转逻辑树 ——
  var YIBING_FIELDS = [
    { key: 'timePlace', label: '年月地 · 運氣四時五方' },
    { key: 'person', label: '齡形色聲 · 形志苦樂' },
    { key: 'history', label: '始日與舊藥驗否' },
    { key: 'signs', label: '晝夜寒熱 · 飲食二便 · 脈象' },
    { key: 'diagnosis', label: '依經斷名 · 標本先後' },
    { key: 'method', label: '汗吐下和寒溫補瀉 · 方制' }
  ];

  var YIBING_CASES = [
    {
      id: 'yb_yuan',
      title: '袁仲卿小男案（駁「肺氣已絕」）',
      ref: { slug: '005', id: '005-003', title: '辨袁仲卿小男死證再生', quote: '蓋煙煤不過大腸燥結之徵。若果肺絕。當汗出大喘。何得身熱無汗。又何得胸高而氣不逼。且鼻準有微潤耶。' },
      yibing: {
        timePlace: '小兒入水捉蟚蜞為戲，偶僕水中，感冷濕之氣。',
        person: '童幼之體，陰不足陽有餘，腠理未密，不耐傷寒。',
        history: '大熱呻吟，諸小兒醫投鎮驚清熱丸散二日，遂至昏迷、胸高三寸。',
        signs: '脈似蛛絲、過指全無；滴湯二茶匙微有吞意；鼻如煙煤而鼻準微潤；身熱無汗、氣不逼。',
        diagnosis: '非驚風亦非肺絕，乃夾食傷寒誤投寒涼壅塞胃口，兼大腸燥結。',
        method: '先理中湯運轉吐出前藥（倒車）→ 再減投理中 → 玄明粉開腸燥 → 頻灌生津。'
      },
      claim: '前醫假設：鼻如煙煤 ＝ 肺氣已絕（不可救）',
      premise: '若真屬「肺氣已絕」，必同時見到「汗出」「大喘氣逼」「鼻準枯焦」。點擊下方任意實測條件翻轉它，觀察推論是否隨之動搖：',
      conditions: [
        { id: 'nosweat', label: '身熱無汗', flippedLabel: '大汗淋漓（已翻轉）', refutes: true, noteTrue: '無汗說明腠理閉鬱而非肺氣潰散外脫。', noteFalse: '若見大汗不止，則肺衛外脫之疑驟升。' },
        { id: 'no_gasp', label: '胸高而氣不逼（無大喘）', flippedLabel: '大喘氣促（已翻轉）', refutes: true, noteTrue: '肺主氣，絕則必大喘；今不喘故非肺絕。', noteFalse: '若確見大喘抬肩，肺氣竭絕之證便具其一。' },
        { id: 'moist_nose', label: '鼻準微潤（非盡枯焦）', flippedLabel: '鼻準枯槁如灰（已翻轉）', refutes: true, noteTrue: '津氣尚存一線生機，可望回轉。', noteFalse: '若鼻準亦全枯槁，則危候大重。' }
      ],
      verdictRefuted: '三項實測均與「肺氣已絕」的必備條件相反 → 原死刑判決被推翻，鼻煤當改辨為「大腸燥結」，治有生機。',
      verdictPartial: '部分必備條件開始成立，不可輕率樂觀，須再核查吞嚥與脈根，謹慎決定治法與預後。',
      verdictConfirmed: '若三項條件同時翻轉為「大汗、大喘、鼻準枯焦」，則前醫「肺氣已絕」的判準便真正成立，屬真危之候。'
    },
    {
      id: 'yb_chen',
      title: '陳彥質案（駁「陰陽俱脫，無可治」）',
      ref: { slug: '021', id: '021-001', title: '面議陳彥質臨危之證有五可治', quote: '若果陰血脫盡。則目盲無所視。今雙眸尚炯。是所脫者下焦之陰。而上焦之陰猶存也。' },
      yibing: {
        timePlace: '舊冬大下血數斗，延至春月木旺土衰之際。',
        person: '素體肥健，患腸風三十年；因謀慮憂鬱過傷肝脾。',
        history: '彼時未及大補急固，拖至下痢二十餘行、肛脫三五寸。',
        signs: '面色浮腫不澤，唇焦口乾，鼻孔黑煤；然雙眸尚炯、偶汗而非淋漓、胃尚能容穀。',
        diagnosis: '雖現種種死象，實為下焦陰脫、脾陽受損，上焦與他臟尚存根本（有五可治）。',
        method: '不可為外症所駭，當據「五可治」急圖固脫扶脾。'
      },
      claim: '俗見假設：下血肛脫、鼻孔黑煤 ＝ 陰陽俱脫（絕症）',
      premise: '喻氏用「反證法」劃出陰陽真脫的邊界——點擊翻轉實測條件，看何時才算真脫盡：',
      conditions: [
        { id: 'eyes', label: '雙眸尚炯（未目盲）', flippedLabel: '目盲無所視（已翻轉）', refutes: true, noteTrue: '上焦之陰猶存，未至陰血脫盡。', noteFalse: '目盲則精血上竭，陰脫已深。' },
        { id: 'sweat_rare', label: '汗出不過偶有、見鬼止二次', flippedLabel: '魄汗淋漓、滿目鬼像（已翻轉）', refutes: true, noteTrue: '僅脾中之陽暫脫，他臟之陽猶存。', noteFalse: '陽氣若盡越於外，則難挽回。' },
        { id: 'stomach', label: '胃中尚能容穀少許', flippedLabel: '嘔吐噦逆、水穀不納（已翻轉）', refutes: true, noteTrue: '後天胃氣未絕，藥石尚可轉輸。', noteFalse: '胃氣既絕，藥無受納之處。' }
      ],
      verdictRefuted: '三項「真脫盡」的必備條件皆不成立 → 可借箸籌出「可治」之機，死裡求生。',
      verdictPartial: '部分根氣動搖，生機已縮窄，當急固尚存之陰陽並明告病家險候。',
      verdictConfirmed: '若目盲、魄汗淋漓、水穀全拒並現，則陰陽俱脫、胃氣已絕，確屬難治。'
    },
    {
      id: 'yb_huang',
      title: '黃長人案（駁「直中陰證」）',
      ref: { slug: '006', id: '006-003', title: '辨黃長人傷寒疑難危證', quote: '蓋陰厥得之陰證。一起便直中陰經。唇青面白。遍體冷汗。便利不渴。身蜷多睡。醒則人事了了。與傷寒傳經之熱邪。轉入轉深。人事昏惑者。萬萬不同。' },
      yibing: {
        timePlace: '傷寒十餘日外，身熱已退後之關鍵節點。',
        person: '犯房勞，素守不服藥之戒。',
        history: '熱退後忽見戰慄手足如冰，另一醫已合就薑桂溫熱之藥。',
        signs: '昏沉不省、渾身戰慄、手足如冰；初起曾發熱熬津、口渴便秘。',
        diagnosis: '非直中陰經真寒厥，實為傳經熱邪深伏致「熱深厥深」。',
        method: '力阻薑桂，各立擔承，改以陽明下藥泄內伏之熱。'
      },
      claim: '前醫假設：戰慄手足如冰 ＝ 直中陰證（當服薑桂）',
      premise: '將「真陰厥」的三項必備邊界擺在桌上；翻轉條件以體會為何薑桂在此案是毒藥：',
      conditions: [
        { id: 'onset', label: '初起發熱熬津（非一起直中）', flippedLabel: '一起即寒、全無發熱（已翻轉）', refutes: true, noteTrue: '病史明是傳經熱邪漸變發厥，非直中陰經。', noteFalse: '若起病便無熱而直寒，方合直中陰證。' },
        { id: 'thirst', label: '前曾口渴便秘（非便利不渴）', flippedLabel: '小便清利、口不渴（已翻轉）', refutes: true, noteTrue: '津液遭熱邪煎熬之鐵證。', noteFalse: '便利不渴方屬真寒無熱之徵。' },
        { id: 'mind', label: '人事昏惑（非醒則了了）', flippedLabel: '身蜷多睡、醒則了了（已翻轉）', refutes: true, noteTrue: '熱邪攻擾神明，與陰寒靜睡了了截然相反。', noteFalse: '醒則神清了了，乃陰寒證常態。' }
      ],
      verdictRefuted: '與真陰厥之病史、津液、神識俱相反 → 確屬陽證熱厥，投薑桂必焚斃，當泄熱。',
      verdictPartial: '寒熱證據混雜，不可驟投峻熱或峻下，須再詳審脈象沉滑與舌苔燥潤。',
      verdictConfirmed: '唯有同時滿足「起病直中無熱、便利不渴、醒則了了」，薑桂溫裡方是正法。'
    },
    {
      id: 'yb_jin',
      title: '金道賓案（駁「可單用人參蠻補」）',
      ref: { slug: '003', id: '003-001', title: '論金道賓真陽上脫之症', quote: '若不識病所。而博搜以冀弋獲。雖日服人參。徒竭重貲。究鮮實益。' },
      yibing: {
        timePlace: '每歲至冬而發，至春轉劇（冬無所藏，春無所生）。',
        person: '曾醉而使內，其後絕欲三年，得於懲創者深。',
        history: '服人參斤許，諸無所苦，而神魂飄蕩未寧。',
        signs: '左尺和平，右尺如控弦、如貫索、上中甚銳；閉目轉盼則身非己有。',
        diagnosis: '真陽上脫（寸中脫出一分，孤而無耦），久病之候。',
        method: '宜平不宜重偏；七陽三陰夜服外迎 → 三法煎劑 → 介類潛伏 → 大封大固。'
      },
      claim: '前醫假設：虛損脫症 ＝ 但服人參重補即可（不究引法）',
      premise: '翻轉關鍵體徵，觀察何以「識病所＋辨新久」決定了能不能硬補：',
      conditions: [
        { id: 'float_yang', label: '閉目離魂、右尺控弦（陽欲上脫）', flippedLabel: '氣虛倦怠、無飛揚象（已翻轉）', refutes: true, noteTrue: '浮越之陽須「從陰引之」，單補反助其升。', noteFalse: '若僅單純氣虛無上脫，甘溫益氣方對證。' },
        { id: 'chronic', label: '久病三年（陰陽漸入）', flippedLabel: '暴發新脫（陰陽驟乖）（已翻轉）', refutes: true, noteTrue: '久病誤投重藥轉增竭絕，只宜平緩引用。', noteFalse: '新病暴脫方可借峻偏之力救敝。' },
        { id: 'restraint', label: '絕欲三年（人事能自守）', flippedLabel: '猶縱慾不止（已翻轉）', refutes: true, noteTrue: '本基可收桑榆，故喻氏斷「可治」。', noteFalse: '藥石雖能暫收，不節情欲終復崩散。' }
      ],
      verdictRefuted: '陽浮而久、且病人能自制 → 必須棄蠻補而行「引用＋潛鎮＋封固」之緩治。',
      verdictPartial: '部分條件改變，需相應調整偏/平比例與守法，不可套用同一成方。',
      verdictConfirmed: '若屬新病純虛氣餒而不見上脫浮越，人參補元反成正法。'
    },
    {
      id: 'yb_wu',
      title: '吳叔寶案（駁「無病即無患」）',
      ref: { slug: '034', id: '034-001', title: '論吳叔寶無病而得死脈', quote: '始為診之。見脈躁而不靜。勁而不柔。疑所傷甚大。乃翁漫不介意。無非恃體之堅固耳。' },
      yibing: {
        timePlace: '因治長公聖符之暇日索診；至冬月胸腹痛、次年四月嘔血。',
        person: '稟受元陽甚旺，素恃體堅，過飲滾酒熱鹽。',
        history: '此前常發癰疽疔毒，膿潰鬥許而陽不乏，久從暗耗。',
        signs: '無明顯外苦，而脈躁而不靜、勁而不柔。',
        diagnosis: '「無病而得死脈」：根基暗損而真象暫為稟賦厚實所掩。',
        method: '撤土先防；忌以滾酒熱鹽與潤滯藥再誤。'
      },
      claim: '常人假設：平素健壯、眼下無病 ＝ 可高枕無憂',
      premise: '這是《寓意草》最警醒人的一案——點擊翻轉條件，辨明「體壯掩病」與「真正安康」：',
      conditions: [
        { id: 'pulse', label: '脈躁而不靜、勁而不柔', flippedLabel: '脈象和緩從容有胃氣（已翻轉）', refutes: true, noteTrue: '失柔和之胃氣，即「無病得死脈」之先兆。', noteFalse: '脈有柔和沖和之意，方稱平脈。' },
        { id: 'hidden_drain', label: '素發大毒、久從暗耗', flippedLabel: '平素節攝無大耗（已翻轉）', refutes: true, noteTrue: '如國之祖功雖隆，實已暗耗入衰季。', noteFalse: '未經歷反復大耗，本元尚稱充實。' },
        { id: 'habit', label: '過飲滾酒熱鹽灼傷胃氣', flippedLabel: '飲食沖和不傷脘胃（已翻轉）', refutes: true, noteTrue: '滾酒傷上脘清陽與沖和之氣，預伏膈症之根。', noteFalse: '胃中沖和無損，不致釀成痰膈。' }
      ],
      verdictRefuted: '外壯只是祖蔭假象，脈失中和與暗耗已成事實 → 必須及早防微，絕不可恃健妄為。',
      verdictPartial: '已有隱憂苗頭，雖未必成危候，亦當減耗調攝以防後患。',
      verdictConfirmed: '唯脈象沖和、平素無耗、飲食有節，才是真康健。'
    }
  ];

  // —— 仪器五：全书微象与理法横切对照台 ——
  var CROSS_SIGNS = [
    {
      id: 'sign_ginseng',
      label: '誤用 / 善用人參',
      summary: '同一味人參，在《寓意草》裡既是金道賓的「徒竭重貲」、又是賊已至家的「閉門攻之」，也是虛人傷寒表藥的「托邪神助」。',
      cases: [
        { caseTitle: '金道賓真陽上脫（003）', surface: '神魂飄蕩，服人參斤許', pivot: '陽已上脫而無引導', action: '棄蠻補，改七陽三陰夜服外迎', ref: { slug: '003', id: '003-001' } },
        { caseTitle: '黃曙修體虛病溫（011）', surface: '氣止一絲，頭身重著', pivot: '冬不藏精，元氣無力托邪出表', action: '表藥中佐人參七分，汗出勢減', ref: { slug: '011', id: '011-001' } },
        { caseTitle: '傷寒用參總論（065）', surface: '外感需發表之虛體 vs 實邪在內', pivot: '看元氣素弱托邪，還是賊已至家閉門', action: '虛弱表藥用參三五七分；實邪閉門大忌', ref: { slug: '065', id: '065-003' } }
      ]
    },
    {
      id: 'sign_nose',
      label: '鼻如煙煤 / 面色如丹',
      summary: '古醫最易被臉上驚人的危色嚇住，喻昌則教人看「伴隨證」與「鼻準微潤」，拆穿假死象。',
      cases: [
        { caseTitle: '袁仲卿小男（005）', surface: '鼻如煙煤', pivot: '無汗不喘且鼻準微潤 → 大腸燥結而非肺絕', action: '先理中吐藥，後玄明粉開燥結', ref: { slug: '005', id: '005-003' } },
        { caseTitle: '陳彥質（021）', surface: '鼻孔黑煤、唇焦口乾', pivot: '雙眸尚炯、胃能容穀 → 上焦之陰猶存', action: '判「五可治」，不為死象所駭', ref: { slug: '021', id: '021-001' } },
        { caseTitle: '黃起潛老翁（011）', surface: '頭面赤紅（戴陽）', pivot: '下元虛憊，孤陽浮越合表邪', action: '參附收陽歸下元，佐蔥白透表', ref: { slug: '011', id: '011-001' } }
      ]
    },
    {
      id: 'sign_sweat',
      label: '汗出 / 無汗',
      summary: '同一種汗出，必須配合寒熱、神識與脈根才能判別是邪解、肺脫還是陰陽相乖。',
      cases: [
        { caseTitle: '袁仲卿小男（005）', surface: '身熱無汗', pivot: '反證「肺氣已絕」不成立', action: '先解壅滯，不急鎮墜', ref: { slug: '005', id: '005-003' } },
        { caseTitle: '黃長人（006）', surface: '戰慄如冰而無冷汗', pivot: '與陰證遍體冷汗截然有別 → 熱厥', action: '阻薑桂，改下法泄熱', ref: { slug: '006', id: '006-003' } },
        { caseTitle: '石開曉附案（011）', surface: '服參附後逼汗如雨', pivot: '前服麻黃四劑導致躁急戴陽', action: '以參附收陽，再劑而汗止身安', ref: { slug: '011', id: '011-003' } }
      ]
    },
    {
      id: 'sign_belly',
      label: '單腹脹 / 胸突滿',
      summary: '同樣是肚子脹硬或胸高突出，一者是寒涼藥堵胃口，一者是脾虛四運停擺，一者是火鬱兼窠囊。',
      cases: [
        { caseTitle: '袁仲卿小男（005）', surface: '胸高三寸', pivot: '寒涼鎮驚藥與食停胃口之上', action: '理中湯吐出前藥，胸突頓平', ref: { slug: '005', id: '005-004' } },
        { caseTitle: '何茂倩令嬡（018）', surface: '單單腹腫', pivot: '中州久窒四運之軸，脾氣衰微', action: '忌悍毒猛瀉，專以理脾扶運', ref: { slug: '018', id: '018-001' } },
        { caseTitle: '吳聖符（033）', surface: '腹大如箕、胃生酸水', pivot: '吞吐皆酸，腎氣丸助火反如適燕南指', action: '剛柔相濟兼論善後防窠囊', ref: { slug: '033', id: '033-001' } }
      ]
    },
    {
      id: 'sign_pulse',
      label: '異常脈象（弦絕 / 死脈）',
      summary: '《寓意草》不唯脈獨斷，必合形色病史與「有根無根」反復勘驗。',
      cases: [
        { caseTitle: '金道賓（003）', surface: '左尺和平，右尺如控弦貫索', pivot: '醉而使內致右腎真陽欲脫', action: '七陽三陰夜服緩引', ref: { slug: '003', id: '003-001' } },
        { caseTitle: '袁仲卿小男（005）', surface: '脈似蛛絲，過指全無', pivot: '邪閉關竅所致假絕，滴湯尚微吞', action: '倒車通閉，脈隨之漸復', ref: { slug: '005', id: '005-001' } },
        { caseTitle: '吳叔寶（034）', surface: '無病而脈躁勁不柔', pivot: '元陽素旺掩蓋暗耗', action: '先告危兆，戒滾酒熱鹽', ref: { slug: '034', id: '034-001' } }
      ]
    },
    {
      id: 'sign_dizzy',
      label: '眩掉動搖 / 喘促',
      summary: '見風喘表象，不拘於肝肺本臟，常須溯回腎水與三陰根本（與閣中《原病式》對讀尤明）。',
      cases: [
        { caseTitle: '金道賓後案（004）', surface: '眩掉動搖有風象（原病式：諸風掉眩皆屬肝木）', pivot: '實因腎水日竭，冬無所藏、春無所生', action: '三法固脫補虛，介類潛陽歸腎', ref: { slug: '004', id: '004-001' } },
        { caseTitle: '浦君藝喘病（042）', surface: '喘病遷延童年錮疾', pivot: '本之於肺，兼三陰而以少陰腎為最劇', action: '先議明病機，不獨治肺', ref: { slug: '042', id: '042-001' } }
      ],
      extraLink: { title: '站內對讀 · 必背（一）原病式', href: '/posts/bi-bei-yi-yuan-bing-shi/' }
    }
  ];

  var CROSS_PRINCIPLES = [
    {
      id: 'p_pre',
      label: '先議病，後用藥',
      summary: '全書第一總綱：寧可先釐清病所與機轉，不可急躁試方。',
      cases: [
        { caseTitle: '先議病後用藥（001）', surface: '「議藥不議病之世界」', pivot: '識病則一二藥通神；不識病則凡藥傷人', action: '先立議病規矩準繩', ref: { slug: '001', id: '001-001' } },
        { caseTitle: '吳聖符案（033）', surface: '諸醫漫用龐雜煎方', pivot: '先折明病起與病變，再定銖兩先後', action: '「每每議先於藥，究竟桴鼓相應」', ref: { slug: '033', id: '033-005' } },
        { caseTitle: '浦君藝喘病（042）', surface: '童年錮疾非易瘳', pivot: '詳剖喘病兼少陰腎病之形', action: '先議後藥，果獲全瘳', ref: { slug: '042', id: '042-002' } }
      ]
    },
    {
      id: 'p_reverse',
      label: '先糾誤治，再治本病',
      summary: '接手前醫爛攤子時，必須先把吃進去堵路的藥與邪勢退出，不能直接往原書方子上跳。',
      cases: [
        { caseTitle: '袁仲卿小男（005）', surface: '鎮驚寒藥塞胃口', pivot: '不吐前藥則新藥莫透', action: '理中倒車吐前藥，再行下法', ref: { slug: '005', id: '005-004' } },
        { caseTitle: '石開曉戴陽（011）', surface: '麻黃四劑逼陽上越', pivot: '先止誤汗浮越之勢', action: '參附納陽回元', ref: { slug: '011', id: '011-003' } }
      ]
    },
    {
      id: 'p_time',
      label: '治分新久 · 偏與平',
      summary: '同樣的陰陽失衡，剛發之「新病」與積累之「久病」要用完全不同的藥力坡度。',
      cases: [
        { caseTitle: '金道賓前案（003）', surface: '絕欲三年之久病', pivot: '新病宜偏，久病宜平', action: '徐徐引用，忌以重藥猛投', ref: { slug: '003', id: '003-001' } },
        { caseTitle: '王玉原善後（012）', surface: '感後元氣已虛而邪熱未淨', pivot: '單補留熱、單清傷虛', action: '細辨補脾補胃與飲食調攝', ref: { slug: '012', id: '012-002' } }
      ]
    },
    {
      id: 'p_aftercare',
      label: '善後防復 · 治未病',
      summary: '病退一半最忌鬆懈或濫補耗散，既防餘熱與窠囊復發，也防年高體重誤用耗氣藥。',
      cases: [
        { caseTitle: '王玉原餘熱（012）', surface: '十年餘熱未盡去', pivot: '外病雖愈，內調尚居其半', action: '飲食藥餌雙法善後', ref: { slug: '012', id: '012-002' } },
        { caseTitle: '吳聖符窠囊（033）', surface: '引許叔微三十年飲澼案', pivot: '濁物久聚有根柢區界', action: '善後究根以防復作', ref: { slug: '033', id: '033-007' } },
        { caseTitle: '華太夫人餌術（060）', surface: '體盛氣脹已勿藥', pivot: '「地氣上為雲」陰盛乘陽位', action: '忌效瘦胎散耗氣，宜通天氣包地', ref: { slug: '060', id: '060-001' } }
      ]
    },
    {
      id: 'p_prognosis',
      label: '死裡求生 & 撤土先防',
      summary: '既不被危象嚇倒去尋生機，也不被壯貌迷惑而忽略暗耗死脈。',
      cases: [
        { caseTitle: '陳彥質五可治（021）', surface: '下血肛脫，眾斷必死', pivot: '上焦陰存、胃氣未絕', action: '條陳五可治，力挽危局', ref: { slug: '021', id: '021-001' } },
        { caseTitle: '吳叔寶死脈（034）', surface: '無病而索立案', pivot: '脈躁勁不柔，暗耗已深', action: '預告險兆，惜終不納', ref: { slug: '034', id: '034-001' } }
      ]
    }
  ];

  var api = {
    QUZEI_ZONES: QUZEI_ZONES,
    QUZEI_METHODS: QUZEI_METHODS,
    GEWU_REFS: GEWU_REFS,
    TIMELINE_CASES: TIMELINE_CASES,
    YIBING_FIELDS: YIBING_FIELDS,
    YIBING_CASES: YIBING_CASES,
    CROSS_SIGNS: CROSS_SIGNS,
    CROSS_PRINCIPLES: CROSS_PRINCIPLES
  };

  if (isNode) module.exports = api;
  else root.YY_DATA = api;
})(this);
