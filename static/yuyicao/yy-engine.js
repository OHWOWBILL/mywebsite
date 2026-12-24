/* =========================================================
   寓意格物台 · 纯物理/逻辑演算引擎（static/yuyicao/yy-engine.js）
   UMD：浏览器挂 window.YY_ENGINE，Node 下 require 直接测试。
   ========================================================= */
(function (root) {
  'use strict';
  var isNode = typeof module !== 'undefined' && module.exports;

  // —— 1. 躯壳·驱贼空间流场 ——
  function evalQuzei(zoneId, methodId) {
    var rules = {
      surface: {
        sweat: { level: 'fit', title: '順勢開大門', path: 'surface_out', harmInner: false, note: '邪在皮毛「表之表」，正宜開大門發汗驅邪外散，不入腑臟。' },
        harmonize: { level: 'mismatch', title: '力緩失機', path: 'stay', harmInner: false, note: '邪猶在門外而行和解，未能速開大門驅出，易致稽留。' },
        purge: { level: 'danger', title: '盜未至後門，必欲驅至', path: 'through_zang_back', harmInner: true, note: '邪在皮毛卻強行攻下，等於逼盜賊穿過深寢（五臟）再出後門，大逆自全之道。' },
        close: { level: 'danger', title: '閉門留寇', path: 'trap_in', harmInner: true, note: '外邪在表而溫補閉腠，反將盜賊反鎖屋中，引邪內逼。' },
        wine_rhubarb: { level: 'mismatch', title: '方向錯位', path: 'up_miss', harmInner: false, note: '此為頭巔高巢熱邪之法，非肌表常法。' }
      },
      stomach: {
        sweat: { level: 'fit', title: '解肌出前門', path: 'stomach_front', harmInner: false, note: '胃腑外主肌肉而近大門，故邪偏肌表時可施解肌發汗之法。' },
        harmonize: { level: 'mismatch', title: '宜察表裡偏重', path: 'stay', harmInner: false, note: '胃腑有前門（肌）與後門（腸）兩路，單用和解往往不及針對開門透徹。' },
        purge: { level: 'fit', title: '間可出後門', path: 'stomach_back', harmInner: false, note: '胃腑內通大小腸而近後門，故結實之際亦間有可下之法。' },
        close: { level: 'danger', title: '閉塞中焦', path: 'trap_in', harmInner: true, note: '胃中有邪而閉門固補，邪積互結如袁仲卿案胸高三寸。' },
        wine_rhubarb: { level: 'mismatch', title: '非高巔病位', path: 'up_miss', harmInner: false, note: '邪在中焦胃腑，不假酒力上射頭巔。' }
      },
      gall: {
        sweat: { level: 'danger', title: '汗之逼近寢室', path: 'through_zang_front', harmInner: true, note: '膽腑深藏肝葉、乃寢室之側，去前後門俱遠；強行發汗反耗津擾神。' },
        harmonize: { level: 'fit', title: '惟從和解', path: 'gall_ease', harmInner: false, note: '去前後門俱遠，汗下兩有不宜，惟以和解疏達其機，正合喻氏之訓。' },
        purge: { level: 'danger', title: '下之傷及肝葉', path: 'through_zang_back', harmInner: true, note: '膽腑深藏，強行攻下非但不能直出，反損中土與深寢。' },
        close: { level: 'danger', title: '鬱閉樞機', path: 'trap_in', harmInner: true, note: '邪居膽中而溫補閉塞，鬱熱難散。' },
        wine_rhubarb: { level: 'mismatch', title: '方向錯位', path: 'up_miss', harmInner: false, note: '非頭顱之邪，不宜上達射之。' }
      },
      bowel: {
        sweat: { level: 'danger', title: '已至後門，必欲驅從大門出', path: 'through_zang_front', harmInner: true, note: '邪已在膀胱大小腸「裡之表」，硬發汗則逼邪穿過五臟深寢往大門拖，必傷根本。' },
        harmonize: { level: 'mismatch', title: '力不足達', path: 'stay', harmInner: false, note: '邪逼下竅出路，緩用和解難開燥結。' },
        purge: { level: 'fit', title: '順勢開後門', path: 'bowel_out', harmInner: false, note: '大小腸乃「裡之表」，順後門宣通瀉下，邪即有路可出而不犯深寢。' },
        close: { level: 'danger', title: '閉門留寇', path: 'trap_in', harmInner: true, note: '下竅燥結而反固塞，如大腸閉結而誤投溫補。' },
        wine_rhubarb: { level: 'mismatch', title: '無須酒力上載', path: 'up_miss', harmInner: false, note: '下竅病位用生下即可，毋須借酒力引至高巔。' }
      },
      zang: {
        sweat: { level: 'danger', title: '深寢之中豈可繞行大門', path: 'through_zang_front', harmInner: true, note: '三陰深寢乃精神魂魄所居，逼汗出表力遠途長，恐耗竭真元。' },
        harmonize: { level: 'mismatch', title: '難禦逼寢之邪', path: 'stay', harmInner: true, note: '邪已舍大門而逼近寢室，緩調恐延誤生機。' },
        purge: { level: 'fit', title: '大開後門極力攻之', path: 'zang_out', harmInner: false, note: '「設無他證牽制，惟有大開後門，極力攻之，使從大便出耳。」' },
        close: { level: 'danger', title: '關門養虎', path: 'trap_in', harmInner: true, note: '邪逼五臟卻反行溫補固閉，賊居寢室無路可退。' },
        wine_rhubarb: { level: 'mismatch', title: '非頭巔所居', path: 'up_miss', harmInner: false, note: '邪在深陰而非腦部餘熱。' }
      },
      head: {
        sweat: { level: 'mismatch', title: '輕清可徹表，但難拔深熱', path: 'head_surface', harmInner: false, note: '頭自為一臟，輕清藥可透表之邪，但若熱邪未盡深伏腦殼，單汗難盡。' },
        harmonize: { level: 'mismatch', title: '藥力難達高巔', path: 'stay', harmInner: false, note: '頭位穹然居上，常法難以專力上攻。' },
        purge: { level: 'mismatch', title: '未借酒力，藥往下走', path: 'head_miss_down', harmInner: false, note: '普通下藥但從身之軀殼走下，不能及於頭之軀殼；猶如失射高巢。' },
        close: { level: 'danger', title: '熱閉高巔', path: 'trap_in', harmInner: true, note: '溫補閉鬱，頭瘟熱毒直攻腦髓。' },
        wine_rhubarb: { level: 'fit', title: '鳥巢高巔，射而取之', path: 'head_out', harmInner: false, note: '大黃酒浸，藉酒力上達頭殼，再引其邪下泄，正合「從頭之軀殼分表裡」。' }
      }
    };
    return (rules[zoneId] && rules[zoneId][methodId]) || {
      level: 'mismatch', title: '未定義', path: 'stay', harmInner: false, note: ''
    };
  }

  // —— 2. 坎水藏阳 · 潜鱼伏龙浮沉缸 ——
  // params: { water: 0..100, yangRatio: 0..100 (70=七阳三阴), night: bool, shellFreq: 0..100 }
  function evalKanshui(params) {
    var water = clamp(num(params.water, 45), 0, 100);
    var yangRatio = clamp(num(params.yangRatio, 70), 0, 100);
    var night = !!params.night;
    var shellFreq = clamp(num(params.shellFreq, 35), 0, 100);

    // 水位越高，天然潜藏力越强
    var baseFloat = (100 - water) * 0.72;
    // 配比贴近 70（七分阳三分阴）且夜服：最擅「从阴引阳」
    var ratioDist = Math.abs(yangRatio - 70);
    var pullEffect = 0;
    if (night) {
      pullEffect += Math.max(0, 34 - ratioDist * 0.7);
    } else {
      pullEffect += Math.max(0, 10 - ratioDist * 0.5);
    }
    // 纯阳蛮补（>85）反助浮越
    if (yangRatio > 85) baseFloat += (yangRatio - 85) * 1.4;
    // 纯阴寒坠（<25）久病伤阳
    var coldPenalty = yangRatio < 25 ? (25 - yangRatio) * 0.9 : 0;

    // 介类适度（25..65）助沉伏；超过 75 触发「渎则鱼乱于下」
    var shellEffect = shellFreq <= 65
      ? shellFreq * 0.38
      : 65 * 0.38 - (shellFreq - 65) * 0.45;
    var fishChaos = shellFreq > 75;

    var floatHeight = clamp(Math.round(baseFloat - pullEffect - shellEffect + coldPenalty + (fishChaos ? 18 : 0)), 4, 98);
    var cohesion = clamp(Math.round(100 - floatHeight), 2, 96);

    var state = 'floating';
    var title = '真陽飛越 · 陰不戀陽';
    var note = '腎水偏竭而引導失度，真陽脫離水面向上飄散（面赤、自汗、神魂飄蕩）。';

    if (fishChaos) {
      state = 'chaos';
      title = '瀆則魚亂於下';
      note = '介類潛鎮用之太頻太重，池下反被攪亂！喻氏戒云：「然此法不可瀆也，瀆則魚亂於下矣。」';
    } else if (yangRatio > 88) {
      state = 'over_yang';
      title = '蠻補助升 · 越補越浮';
      note = '近乎純陽重補而不設陰引，如「日服人參徒竭重貲」，孤陽更親上而難歸宅。';
    } else if (yangRatio < 22) {
      state = 'over_yin';
      title = '偏陰失引 · 遏傷真元';
      note = '純陰寒墜而乏陽藥攜帶，難得「同氣相求」外迎之勢，反傷久病元氣。';
    } else if (cohesion >= 68) {
      state = 'embraced';
      title = '陰平陽秘 · 真陽歸宅';
      note = night && ratioDist <= 12
        ? '七分陽藥、三分陰藥而夜服，輔以適度介類潛伏——真陽如魚潛池底，與真陰凝然相戀。'
        : '水位、引勢與潛鎮協調得宜，浮陽漸斂，可轉入「半引半收、大封大固」。';
    } else if (cohesion >= 45) {
      state = 'settling';
      title = '半引半收 · 漸趨相抱';
      note = '浮勢已緩，但尚未穩固歸坎。試將藥性微調近「七陽三陰（70%）」並改「夜服」觀察變化。';
    }

    return {
      floatHeight: floatHeight,
      cohesion: cohesion,
      fishChaos: fishChaos,
      state: state,
      title: title,
      note: note
    };
  }

  // —— 3A. 中州四运轴（何茂倩单腹胀）——
  // params: { spleen: 0..100, purgeForce: 0..100 }
  function evalZhongzhou(params) {
    var spleen = clamp(num(params.spleen, 35), 0, 100);
    var purgeForce = clamp(num(params.purgeForce, 60), 0, 100);
    // 脾虚时猛泻反而使四运停摆更重；脾气尚充（壮盛农夫）方可受泻
    var axisSpeed = clamp(Math.round(spleen * 0.9 - (purgeForce > 35 ? (purgeForce - 35) * ((100 - spleen) / 85) : 0)), 0, 100);
    var danger = spleen < 50 && purgeForce > 55;
    var title, note, level;
    if (danger) {
      level = 'danger';
      title = '悍瀉傷中 · 四運軸停';
      note = '中州本已衰微，再施悍毒攻劫之藥，清愈不升、濁愈不降，縱消一時復腫難救。';
    } else if (spleen >= 70 && purgeForce >= 55) {
      level = 'fit';
      title = '壯盛可瀉 · 攻積通腑';
      note = '正合喻氏邊界：「腫病之可瀉者，但可施之西北壯盛，及田野農夫之流。」';
    } else if (spleen >= 45 && purgeForce <= 35) {
      level = 'fit';
      title = '理脾扶運 · 補中自瀉';
      note = '「善言瀉者，補之中無非瀉也。」扶起中州之軸，清升濁降而脹自消。';
    } else {
      level = 'mismatch';
      title = '虛實未純 · 審慎權衡';
      note = '試對比「脾虛（<40）+ 猛瀉（>60）」與「扶起脾氣 + 緩瀉」，直觀感受軸速變化。';
    }
    return { axisSpeed: axisSpeed, danger: danger, level: level, title: title, note: note };
  }

  // —— 3B. 虚人发表用参仪（伤寒用参法）——
  // params: { qi: 0..100, sweat: 0..100, ginseng: 0..100, interiorExcess: bool }
  function evalRenShen(params) {
    var qi = clamp(num(params.qi, 35), 0, 100);
    var sweat = clamp(num(params.sweat, 65), 0, 100);
    var ginseng = clamp(num(params.ginseng, 0), 0, 100);
    var interiorExcess = !!params.interiorExcess;

    var effDrive = qi + ginseng * 0.85;
    var exitRatio = 0; // -100 (缩入深里) .. +100 (托邪出表)
    var level, title, note;

    if (interiorExcess && ginseng >= 35) {
      exitRatio = -clamp(Math.round(ginseng * 0.9), 15, 95);
      level = 'danger';
      title = '賊已至家，閉門攻之';
      note = '本是實邪內陷而非虛人外感，此時誤用人參溫補固門，反遭凶禍！這正是《人參敗毒散注驗》之戒。';
    } else if (qi < 50 && sweat >= 45 && ginseng < 20) {
      exitRatio = -clamp(Math.round((55 - effDrive) * 1.6), 15, 92);
      level = 'danger';
      title = '氣從中餒 · 邪隨縮入';
      note = '「藥雖外行，氣從中餒。輕者半出不出，留連為困；重者隨元氣縮入，發熱無休。」';
    } else if (sweat < 25) {
      exitRatio = 10;
      level = 'mismatch';
      title = '無表藥之勢，邪猶徘徊';
      note = '光有助氣而無解表藥勢，外邪不會自行乘勢而出。';
    } else if (effDrive >= 65 && sweat >= 45) {
      exitRatio = clamp(Math.round((effDrive - 30) * 0.8 + sweat * 0.35), 35, 98);
      level = 'fit';
      title = '托邪一湧而出';
      note = ginseng >= 20
        ? '少助元氣以為驅邪之主，外邪得表藥之力一湧而去——「全非補養虛弱之意也」。'
        : '元氣本足，無須多佐人參，表藥自能乘勢驅邪。';
    } else {
      exitRatio = clamp(Math.round((effDrive - 50) * 1.2), -30, 30);
      level = 'mismatch';
      title = '半出不出 · 留連為困';
      note = '推力不足以一湧而出，試增少許「人參佐表」感受邪勢轉折。';
    }

    return { exitRatio: exitRatio, level: level, title: title, note: note };
  }

  // —— 4. 反证逻辑树 ——
  function evalLogicTree(caseDef, flippedMap) {
    var refutedCount = 0;
    var total = caseDef.conditions.length;
    var details = caseDef.conditions.map(function (cond) {
      var isFlipped = !!(flippedMap && flippedMap[cond.id]);
      var stillRefutes = isFlipped ? !cond.refutes : cond.refutes;
      if (stillRefutes) refutedCount++;
      return {
        id: cond.id,
        isFlipped: isFlipped,
        stillRefutes: stillRefutes,
        text: isFlipped ? cond.flippedLabel : cond.label,
        note: isFlipped ? cond.noteFalse : cond.noteTrue
      };
    });

    var status, verdict;
    if (refutedCount === total) {
      status = 'refuted';
      verdict = caseDef.verdictRefuted;
    } else if (refutedCount === 0) {
      status = 'confirmed';
      verdict = caseDef.verdictConfirmed;
    } else {
      status = 'partial';
      verdict = caseDef.verdictPartial;
    }

    return { refutedCount: refutedCount, total: total, status: status, verdict: verdict, details: details };
  }

  function num(v, d) { return typeof v === 'number' && isFinite(v) ? v : d; }
  function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }

  var api = {
    evalQuzei: evalQuzei,
    evalKanshui: evalKanshui,
    evalZhongzhou: evalZhongzhou,
    evalRenShen: evalRenShen,
    evalLogicTree: evalLogicTree
  };

  if (isNode) module.exports = api;
  else root.YY_ENGINE = api;
})(this);
