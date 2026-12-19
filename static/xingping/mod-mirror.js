/* =========================================================
   模块二：同生辰·双镜分屏（mod-mirror.js）
   直接复用站内 QZ.chart / QZ_ENGINE 与 BZ.chart / BZ.analyze
   ========================================================= */
(function (root) {
  'use strict';

  var DATA = root.XP_DATA;
  var BZ = root.BZ;
  var QZ = root.QZ;
  var QZ_ENG = root.QZ_ENGINE;
  var ENG = root.XP_ENGINE;

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  }

  function refHtml(ref) {
    if (!ref) return '';
    return '<div class="xp-ref-box">' +
      '<q>「' + esc(ref.quote) + '」</q>' +
      '<div class="xp-ref-meta"><span>《星平会海》· ' + esc(ref.title) + '（' + esc(ref.id) + '）</span>' +
      '<a href="/guji/xing-ping-hui-hai/' + esc(ref.slug) + '/#' + esc(ref.id) + '" target="_blank" rel="noopener">原文 →</a></div>' +
      '</div>';
  }

  function pad(n) { return String(n).padStart(2, '0'); }

  function renderStarMirrorSvg(chart, lens) {
    var cx = 195, cy = 195, rOut = 172, rMid = 122, rIn = 84;
    var hlTargets = lens ? lens.starTargets : [];
    var hlMing = hlTargets.indexOf('ming') >= 0;
    var hlShen = hlTargets.indexOf('shen') >= 0;
    var hlEn = hlTargets.indexOf('enZhu') >= 0;
    var hlNan = hlTargets.indexOf('nanZhu') >= 0;

    var enStar = null, nanStar = null;
    if (QZ_ENG && chart.duZhu) {
      var duWx = QZ.STAR[chart.duZhu].wx;
      ['mu', 'huo', 'tu', 'jin', 'shui'].forEach(function (id) {
        var role = QZ_ENG.enNanRole(duWx, QZ.STAR[id].wx);
        if (role && role.id === 'en') enStar = id;
        if (role && role.id === 'nan') nanStar = id;
      });
    }

    var angOf = function (zhi) { return ((zhi - 6) * 30 - 90) * Math.PI / 180; };
    var svg = '<svg class="mr-wheel" viewBox="0 0 390 390" role="img" aria-label="七政四余同刻圆盘">';

    for (var z = 0; z < 12; z++) {
      var a1 = ((z - 6) * 30 - 105) * Math.PI / 180;
      var a2 = ((z - 6) * 30 - 75) * Math.PI / 180;
      var x1 = cx + Math.cos(a1) * rOut, y1 = cy + Math.sin(a1) * rOut;
      var x2 = cx + Math.cos(a2) * rOut, y2 = cy + Math.sin(a2) * rOut;
      var x3 = cx + Math.cos(a2) * rMid, y3 = cy + Math.sin(a2) * rMid;
      var x4 = cx + Math.cos(a1) * rMid, y4 = cy + Math.sin(a1) * rMid;
      var isMing = z === chart.ming.zhi;
      var isShen = z === chart.shen.zhi;
      var fill = (isMing && hlMing) ? 'rgba(217,174,78,.26)'
        : (isShen && hlShen) ? 'rgba(169,148,224,.22)'
        : isMing ? 'rgba(217,174,78,.1)' : '#1C1626';
      var stroke = (isMing && hlMing) ? '#D9AE4E' : '#352B46';
      var d = 'M ' + x1 + ' ' + y1 + ' A ' + rOut + ' ' + rOut + ' 0 0 1 ' + x2 + ' ' + y2 +
        ' L ' + x3 + ' ' + y3 + ' A ' + rMid + ' ' + rMid + ' 0 0 0 ' + x4 + ' ' + y4 + ' Z';
      svg += '<path d="' + d + '" fill="' + fill + '" stroke="' + stroke + '" stroke-width="' + (isMing ? 1.8 : 1) + '"/>';

      var am = angOf(z);
      var tx = cx + Math.cos(am) * (rMid + 26), ty = cy + Math.sin(am) * (rMid + 26);
      var hname = chart.gongs[z].house.slice(0, 2);
      svg += '<text x="' + tx + '" y="' + (ty - 6) + '" text-anchor="middle" dominant-baseline="central" fill="' + (isMing ? '#D9AE4E' : '#EDEBF2') + '" font-size="12.5" font-family="Noto Serif SC,serif" font-weight="600">' + QZ.ZHI[z] + (isMing ? '·命' : isShen ? '·身' : '') + '</text>';
      svg += '<text x="' + tx + '" y="' + (ty + 11) + '" text-anchor="middle" dominant-baseline="central" fill="#9089A0" font-size="10">' + esc(hname) + '</text>';
    }

    // 内圈星曜
    var byZhi = {};
    chart.stars.forEach(function (s) {
      (byZhi[s.zhi] = byZhi[s.zhi] || []).push(s);
    });
    Object.keys(byZhi).forEach(function (k) {
      var list = byZhi[k];
      list.forEach(function (s, idx) {
        var am = angOf(+k) + (idx - (list.length - 1) / 2) * 0.14;
        var rr = rMid - 20;
        var sx = cx + Math.cos(am) * rr, sy = cy + Math.sin(am) * rr;
        var col = ENG.WX_COLOR[s.wx] || '#EDEBF2';
        var glow = (hlTargets.indexOf(s.id) >= 0) || (hlEn && s.id === enStar) || (hlNan && s.id === nanStar);
        svg += '<circle cx="' + sx + '" cy="' + sy + '" r="' + (glow ? 10 : 8.5) + '" fill="' + (glow ? 'rgba(217,174,78,.22)' : '#241D31') + '" stroke="' + (s.id === nanStar && hlNan ? '#E07A62' : glow ? '#D9AE4E' : col) + '" stroke-width="' + (glow ? 2 : 1.1) + '"/>';
        svg += '<text x="' + sx + '" y="' + sy + '" text-anchor="middle" dominant-baseline="central" fill="' + col + '" font-size="10.5" font-weight="600" font-family="Noto Serif SC,serif">' + esc(s.s) + '</text>';
      });
    });

    svg += '<circle cx="' + cx + '" cy="' + cy + '" r="' + (rIn - 12) + '" fill="#15101E" stroke="#30283F"/>';
    svg += '<text x="' + cx + '" y="' + (cy - 16) + '" text-anchor="middle" fill="' + (chart.day ? '#D9AE4E' : '#7FA3D6') + '" font-size="14" font-weight="700" font-family="Noto Serif SC,serif">' + (chart.day ? '昼生 ☀' : '夜生 ☾') + '</text>';
    svg += '<text x="' + cx + '" y="' + (cy + 5) + '" text-anchor="middle" fill="#EDEBF2" font-size="11.5">命主 ' + esc(QZ.STAR[chart.mingZhu].n) + ' · 度主 ' + esc(QZ.STAR[chart.duZhu].n) + '</text>';
    svg += '<text x="' + cx + '" y="' + (cy + 24) + '" text-anchor="middle" fill="#A39DB0" font-size="10.5">' + esc(QZ.xiuText(chart.ming.xiu, chart.ming.xdeg)) + '</text>';
    svg += '</svg>';

    return { svg: svg, enStar: enStar, nanStar: nanStar };
  }

  function shiftDate(base, hoursDelta, daysDelta) {
    var ms = Date.UTC(base.y, base.mo - 1, base.d, base.h, base.mi || 0);
    ms += (hoursDelta * 3600 + daysDelta * 86400) * 1000;
    var dt = new Date(ms);
    return {
      y: dt.getUTCFullYear(),
      mo: dt.getUTCMonth() + 1,
      d: dt.getUTCDate(),
      h: dt.getUTCHours(),
      mi: dt.getUTCMinutes(),
      tz: base.tz, lat: base.lat, lon: base.lon, city: base.city, sex: base.sex
    };
  }

  var MirrorMod = {
    mount: function (container, ctx) {
      var state = {
        presetId: DATA.MIRROR_PRESETS[0].id,
        base: Object.assign({}, DATA.MIRROR_PRESETS[0]),
        hourOffset: 0,
        dayOffset: 0,
        lensId: DATA.MIRROR_LENSES[0].id
      };

      function getLens() {
        for (var i = 0; i < DATA.MIRROR_LENSES.length; i++) {
          if (DATA.MIRROR_LENSES[i].id === state.lensId) return DATA.MIRROR_LENSES[i];
        }
        return DATA.MIRROR_LENSES[0];
      }

      function renderShell() {
        var html = '<div class="mr-toolbar">';
        DATA.MIRROR_PRESETS.forEach(function (p) {
          html += '<button type="button" class="xp-pill' + (p.id === state.presetId ? ' on' : '') + '" data-mr-preset="' + esc(p.id) + '">' + esc(p.label) + '</button>';
        });
        html += '<label class="mr-field">自定日期 <input type="datetime-local" id="mrCustomDt" min="1920-01-01T00:00" max="2035-12-31T23:59" value="' +
          state.base.y + '-' + pad(state.base.mo) + '-' + pad(state.base.d) + 'T' + pad(state.base.h) + ':' + pad(state.base.mi) + '"></label>';

        html += '<div class="mr-sliders">' +
          '<div class="mr-slider-box"><label><span>连续时辰滑杆（观察左转右稳）</span><b id="mrHourVal"></b></label>' +
          '<input type="range" id="mrHourRange" min="-12" max="12" step="0.5" value="' + state.hourOffset + '"></div>' +
          '<div class="mr-slider-box"><label><span>节气 / 月份滑杆（跨月令换提纲）</span><b id="mrDayVal"></b></label>' +
          '<input type="range" id="mrDayRange" min="-180" max="180" step="1" value="' + state.dayOffset + '"></div>' +
          '</div></div>';

        html += '<div class="mr-lenses" id="mrLenses">';
        DATA.MIRROR_LENSES.forEach(function (l) {
          html += '<button type="button" class="xp-pill' + (l.id === state.lensId ? ' on' : '') + '" data-mr-lens="' + esc(l.id) + '">' + esc(l.name) + ' · ' + esc(l.short) + '</button>';
        });
        html += '</div>';

        html += '<div id="mrBody"></div>';
        container.innerHTML = html;
        updateBody();
      }

      function updateBody() {
        var inp = shiftDate(state.base, state.hourOffset, state.dayOffset);
        var hLabel = (state.hourOffset >= 0 ? '+' : '') + state.hourOffset + 'h';
        var dLabel = (state.dayOffset >= 0 ? '+' : '') + state.dayOffset + '日';
        var hEl = container.querySelector('#mrHourVal');
        var dEl = container.querySelector('#mrDayVal');
        if (hEl) hEl.textContent = hLabel + ' · ' + inp.y + '-' + pad(inp.mo) + '-' + pad(inp.d) + ' ' + pad(inp.h) + ':' + pad(inp.mi);
        if (dEl) dEl.textContent = dLabel + '（' + esc(state.base.city || '定制') + '）';

        var lens = getLens();
        var bz = BZ.chart({ y: inp.y, mo: inp.mo, d: inp.d, h: inp.h, mi: inp.mi, tz: inp.tz, lon: inp.lon, male: inp.sex === 'm' });
        var qz = QZ.chart({ y: inp.y, mo: inp.mo, d: inp.d, h: inp.h, mi: inp.mi, tz: inp.tz, lat: inp.lat, lon: inp.lon });
        var body = container.querySelector('#mrBody');
        if (!bz || !qz || !body) {
          if (body) body.innerHTML = '<div class="xp-card">该日期超出排盘星历范围（1920–2035）。</div>';
          return;
        }
        var az = BZ.analyze(bz);
        var dayGan = bz.pillars[2].gan;
        var starView = renderStarMirrorSvg(qz, lens);
        var enName = starView.enStar ? QZ.STAR[starView.enStar].n : '—';
        var nanName = starView.nanStar ? QZ.STAR[starView.nanStar].n : '—';

        var out = '<div class="xp-grid-equal">';
        // 左镜：七政四余
        out += '<section class="xp-card">' +
          '<div class="xp-card-hd"><h2>左镜 · 七政四余</h2><span class="xp-muted">' + (qz.day ? '昼生' : '夜生') + ' · 命在' + QZ.ZHI[qz.ming.zhi] + '宫</span></div>' +
          starView.svg +
          '<div class="mr-kv">' +
          '<span>命宫：<b>' + QZ.ZHI[qz.ming.zhi] + '（' + esc(QZ.CI[qz.ming.zhi]) + '）</b></span>' +
          '<span>命度：<b>' + esc(QZ.xiuText(qz.ming.xiu, qz.ming.xdeg)) + '</b></span>' +
          '<span>恩主：<b>' + esc(enName) + '</b></span>' +
          '<span>难主：<b>' + esc(nanName) + '</b></span>' +
          '</div>' +
          refHtml(lens.starRef) +
          '</section>';

        // 右镜：子平八字
        var colNames = ['年', '月', '日', '时'];
        var hlCols = lens.baziTargets;
        out += '<section class="xp-card">' +
          '<div class="xp-card-hd"><h2>右镜 · 子平八字</h2><span class="xp-muted">' + (bz.solar ? '真太阳时' : '钟表时') + ' · 日主 ' + esc(BZ.GAN[dayGan]) + '</span></div>' +
          '<div class="mr-bz-grid">';
        bz.pillars.forEach(function (p, i) {
          var isHl = (i === 1 && hlCols.indexOf('month') >= 0) ||
            (i === 2 && hlCols.indexOf('day') >= 0) ||
            (hlCols.indexOf('shishen') >= 0 && i !== 2);
          var gWx = BZ.WX[BZ.GAN_WX[p.gan]];
          var zWx = BZ.WX[BZ.ZHI_WX[p.zhi]];
          var ss = i === 2 ? '日主' : BZ.shishen(dayGan, p.gan);
          var cangStr = BZ.CANG[p.zhi].map(function (cg) { return BZ.GAN[cg]; }).join('');
          out += '<div class="mr-bz-col' + (isHl ? ' hl' : '') + '">' +
            '<div class="ss">' + colNames[i] + ' · ' + esc(ss) + '</div>' +
            '<div class="gz"><div class="wx-' + gWx + '">' + BZ.GAN[p.gan] + '</div><div class="wx-' + zWx + '">' + BZ.ZHI[p.zhi] + '</div></div>' +
            '<div class="cg">藏 ' + esc(cangStr) + '</div></div>';
        });
        out += '</div>';

        // 五行能量条
        var totalW = 0;
        var wxArr = az.wuxing || [];
        wxArr.forEach(function (item) { totalW += (item.weight || 0); });
        if (totalW <= 0) totalW = 1;
        out += '<div class="mr-wx-bars">';
        wxArr.forEach(function (item) {
          var pct = Math.round(((item.weight || 0) / totalW) * 100);
          out += '<div class="mr-wx-row"><span class="wx-' + item.name + '">' + item.name + '</span>' +
            '<div class="mr-wx-track"><div class="mr-wx-fill" style="width:' + pct + '%;background:' + ENG.WX_COLOR[item.name] + '"></div></div>' +
            '<span class="xp-muted">' + esc(item.ws || '') + ' ' + pct + '%</span></div>';
        });
        out += '</div>';

        var dyList = (bz.yun && bz.yun.dayun) ? bz.yun.dayun.slice(0, 4).map(function (u) { return u.name; }).join(' → ') : '—';
        out += '<div class="mr-kv">' +
          (az.geju && az.geju.name ? '<span>格局：<b>' + esc(az.geju.name) + '</b></span>' : '') +
          (az.siling && az.siling.gan ? '<span>司令：<b>' + esc(az.siling.gan) + '</b></span>' : '') +
          (az.tiaohou ? '<span>调候：<b>' + esc(typeof az.tiaohou === 'string' ? az.tiaohou : (az.tiaohou.yong || az.tiaohou.need || az.tiaohou.text || '见月令')) + '</b></span>' : '') +
          '<span>大运序：<b>' + esc(dyList) + '</b></span>' +
          '</div>';
        out += refHtml(lens.baziRef);
        out += '</section></div>';

        out += '<div class="mr-lens-summary"><strong style="color:var(--jin)">同构对照 · ' + esc(lens.name) + '：</strong>' + esc(lens.summary) + '</div>';
        body.innerHTML = out;
        ctx.markDone('mirror', lens.id);
      }

      function onClick(ev) {
        var btn = ev.target.closest('button');
        if (!btn) return;
        if (btn.dataset.mrPreset) {
          var pid = btn.dataset.mrPreset;
          for (var i = 0; i < DATA.MIRROR_PRESETS.length; i++) {
            if (DATA.MIRROR_PRESETS[i].id === pid) {
              state.presetId = pid;
              state.base = Object.assign({}, DATA.MIRROR_PRESETS[i]);
              state.hourOffset = 0; state.dayOffset = 0;
              break;
            }
          }
          renderShell();
        } else if (btn.dataset.mrLens) {
          state.lensId = btn.dataset.mrLens;
          container.querySelectorAll('[data-mr-lens]').forEach(function (el) {
            el.classList.toggle('on', el.dataset.mrLens === state.lensId);
          });
          updateBody();
        }
      }

      function onInput(ev) {
        if (ev.target.id === 'mrHourRange') {
          state.hourOffset = parseFloat(ev.target.value) || 0;
          updateBody();
        } else if (ev.target.id === 'mrDayRange') {
          state.dayOffset = parseInt(ev.target.value, 10) || 0;
          updateBody();
        }
      }

      function onChange(ev) {
        if (ev.target.id === 'mrCustomDt' && ev.target.value) {
          var m = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/.exec(ev.target.value);
          if (m) {
            state.presetId = '';
            state.base = Object.assign({}, state.base, { y: +m[1], mo: +m[2], d: +m[3], h: +m[4], mi: +m[5] });
            state.hourOffset = 0; state.dayOffset = 0;
            renderShell();
          }
        }
      }

      container.addEventListener('click', onClick);
      container.addEventListener('input', onInput);
      container.addEventListener('change', onChange);
      renderShell();
      return function unmount() {
        container.removeEventListener('click', onClick);
        container.removeEventListener('input', onInput);
        container.removeEventListener('change', onChange);
      };
    }
  };

  root.XP_MODS = root.XP_MODS || {};
  root.XP_MODS.mirror = MirrorMod;
})(this);
