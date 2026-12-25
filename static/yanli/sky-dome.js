/* =========================================================
   观象演理台 · 上半视口天幕穹顶引擎（Canvas 2D）
   ---------------------------------------------------------
   渲染：
     · 真实 Hipparcos J2000 亮星（按视星等明暗层次 + B-V 色温）
     · 二十八宿真实星官连线与距星锚点（高亮当前联动星宿）
     · 极淡地平线山脊轮廓与黄道淡轨
     · 两种观测投影：
         1) ecliptic — 沿黄道观宿（实验一、二），支持丝滑跟随星曜跨宿平移
         2) horizon  — 真实地平坐标观象（实验三），随太阳高度渐变暮光/深夜/破晓
     · 对外提供 getXiuAnchor / getPlanetAnchor 供全屏「天人连线」精准对齐
   ========================================================= */
(function (root) {
  'use strict';

  var RAD = Math.PI / 180;
  function mod(a, n) { return ((a % n) + n) % n; }
  function wrap180(x) { return mod(x + 180, 360) - 180; }
  function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }

  // B-V 色指数 → 克制低饱和暗夜恒星色温
  function starRGB(bv, nightVision) {
    if (nightVision) return [218, 128, 112];
    if (bv < 0.0) return [188, 212, 248];
    if (bv < 0.45) return [232, 236, 244];
    if (bv < 0.95) return [242, 228, 198];
    return [238, 192, 148];
  }

  // 五行行星在天幕中的星光色
  var WX_RGB = {
    '木': [144, 196, 154],
    '火': [224, 122, 98],
    '土': [214, 180, 122],
    '金': [236, 232, 218],
    '水': [138, 178, 224]
  };

  function SkyDome(canvas, opts) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.data = opts.data;   // window.QZ_SKY_DATA
    this.logic = opts.logic; // window.QZ_LOGIC
    this.QZ = opts.QZ;

    // 预计算全部恒星 J2000 黄道坐标，加速黄道观宿投影
    this.starEcl = this.data.stars.map(function (st) {
      return opts.logic.eqToEcl(st[0], st[1], opts.logic.EPS_J2000);
    });

    this.state = {
      mode: 'ecliptic',      // 'ecliptic' | 'horizon'
      utc: Date.UTC(2026, 5, 15, 12, 0),
      centerLon: 45,
      targetLon: 45,
      centerAz: 270,
      targetAz: 270,
      obs: { lat: 39.9, lon: 116.4, tz: 8 },
      activeXiu: -1,
      hoverXiu: -1,
      highlightXius: [],     // 需要浅亮展示的宿（如实验一三星所在宿）
      planets: [],           // [{ id, label, wx, lon, lat, haloScale, dim, glow }]
      sun: null,             // 地平模式太阳 { alt, az, lon }
      nightVision: false
    };

    this.w = 800;
    this.h = 340;
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.xiuScreen = new Array(28);
    this.planetScreen = {};
    this.lastTime = 0;
    this.rafId = 0;
    this.onFrame = opts.onFrame || null;

    this._resize();
    var self = this;
    if (typeof ResizeObserver !== 'undefined') {
      this._ro = new ResizeObserver(function () { self._resize(); });
      this._ro.observe(canvas);
    }
    window.addEventListener('resize', function () { self._resize(); });
  }

  SkyDome.prototype._resize = function () {
    var rect = this.canvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    this.w = rect.width;
    this.h = rect.height;
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.canvas.width = Math.round(this.w * this.dpr);
    this.canvas.height = Math.round(this.h * this.dpr);
    this.renderNow();
  };

  SkyDome.prototype.setState = function (patch) {
    Object.assign(this.state, patch);
    if (patch.immediateLon != null) {
      this.state.centerLon = patch.immediateLon;
      this.state.targetLon = patch.immediateLon;
    }
    if (patch.immediateAz != null) {
      this.state.centerAz = patch.immediateAz;
      this.state.targetAz = patch.immediateAz;
    }
  };

  SkyDome.prototype.start = function () {
    if (this.rafId) return;
    var self = this;
    function tick(ts) {
      self.rafId = requestAnimationFrame(tick);
      var dt = self.lastTime ? Math.min(0.05, (ts - self.lastTime) / 1000) : 0.016;
      self.lastTime = ts;
      self._step(dt, ts / 1000);
      self._draw(ts / 1000);
      if (self.onFrame) self.onFrame();
    }
    this.rafId = requestAnimationFrame(tick);
  };

  SkyDome.prototype._step = function (dt) {
    var k = 1 - Math.exp(-8.5 * dt);
    var dLon = wrap180(this.state.targetLon - this.state.centerLon);
    this.state.centerLon = mod(this.state.centerLon + dLon * k, 360);
    var dAz = wrap180(this.state.targetAz - this.state.centerAz);
    this.state.centerAz = mod(this.state.centerAz + dAz * k, 360);
  };

  SkyDome.prototype.renderNow = function () {
    this._draw(performance.now() / 1000);
    if (this.onFrame) this.onFrame();
  };

  // 黄道观宿投影：(lon, lat) -> [x, y, inView]
  // 黄经自右向左增大（面向南方观天：东在左、西在右，与古星图/七政南上东左一致）
  SkyDome.prototype._projEcliptic = function (lon, lat) {
    var fovLon = this.w < 640 ? 96 : 132;
    var dl = wrap180(lon - this.state.centerLon);
    // 面向南天：黄经大者在东（左侧），黄经小者在西（右侧）
    var nx = 0.5 - dl / fovLon;
    // 轻微穹顶弧度，营造抬头望穹顶的曲面空间感
    var arch = Math.pow(nx - 0.5, 2) * this.h * 0.14;
    var x = nx * this.w;
    var cy = this.h * 0.54 + arch;
    var scaleY = this.h / 72;
    var y = cy - lat * scaleY;
    var visible = x > -60 && x < this.w + 60 && y > -40 && y < this.h + 40;
    return [x, y, visible];
  };

  // 地平观象投影：(az, alt) -> [x, y, inView]
  SkyDome.prototype._projHorizon = function (az, alt) {
    var fovAz = this.w < 640 ? 104 : 142;
    var da = wrap180(az - this.state.centerAz);
    var nx = 0.5 + da / fovAz; // 方位角顺时针（东→南→西）从左向右展开
    var x = nx * this.w;
    var horizY = this.h * 0.78;
    var scaleY = (this.h * 0.72) / 56; // 0°..56° 覆盖地平以上
    var y = horizY - alt * scaleY;
    var visible = x > -50 && x < this.w + 50 && y > -40 && y < this.h + 60;
    return [x, y, visible, horizY];
  };

  SkyDome.prototype._draw = function (timeSec) {
    var ctx = this.ctx, w = this.w, h = this.h, st = this.state;
    var nv = st.nightVision;
    ctx.save();
    ctx.scale(this.dpr, this.dpr);

    // 1. 天幕底色与晨昏光影
    var sunAlt = st.mode === 'horizon' && st.sun ? st.sun.alt : -30;
    var starFade = this._drawSkyBackdrop(ctx, w, h, sunAlt, nv);

    // 2. 计算全部恒星屏幕坐标
    var prec = this.QZ.precess(st.utc);
    var pts = new Array(this.data.stars.length);
    var starList = this.data.stars;
    var starEcl = this.starEcl;

    if (st.mode === 'ecliptic') {
      for (var i = 0; i < starList.length; i++) {
        var e = starEcl[i];
        pts[i] = this._projEcliptic(mod(e.lon + prec, 360), e.lat);
      }
    } else {
      var obs = st.obs;
      for (var j = 0; j < starList.length; j++) {
        var s = starList[j];
        var hz = this.logic.eqToHoriz(s[0], s[1], st.utc, obs.lat, obs.lon);
        pts[j] = this._projHorizon(hz.az, hz.alt);
      }
    }

    // 3. 黄道极淡基准线
    this._drawEclipticCurve(ctx, w, h, st, nv, starFade);

    // 4. 背景真实星野（按星等明暗 + 柔和闪烁）
    var horizY = st.mode === 'horizon' ? h * 0.78 : h * 0.9;
    if (starFade > 0.02) {
      for (var k = 0; k < starList.length; k++) {
        var p = pts[k];
        if (!p || !p[2]) continue;
        if (st.mode === 'horizon' && p[1] > horizY + 2) continue; // 地平以下遮蔽
        var mag = starList[k][2], bv = starList[k][3];
        var bright = clamp((5.4 - mag) / 6.2, 0.08, 1);
        var rad = 0.55 + Math.pow(bright, 1.75) * 1.95;
        var tw = 0.88 + 0.12 * Math.sin(timeSec * (1.1 + (k % 7) * 0.25) + k * 1.7);
        var horizonDim = st.mode === 'horizon' ? clamp((horizY - p[1]) / 32, 0.15, 1) : 1;
        var alpha = clamp((0.18 + bright * 0.76) * tw * starFade * horizonDim, 0, 0.95);
        var rgb = starRGB(bv, nv);

        if (mag < 1.8 && alpha > 0.35) {
          var g = ctx.createRadialGradient(p[0], p[1], 0, p[0], p[1], rad * 4.2);
          g.addColorStop(0, `rgba(${rgb[0]},${rgb[1]},${rgb[2]},${(alpha * 0.38).toFixed(3)})`);
          g.addColorStop(1, `rgba(${rgb[0]},${rgb[1]},${rgb[2]},0)`);
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.arc(p[0], p[1], rad * 4.2, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.fillStyle = `rgba(${rgb[0]},${rgb[1]},${rgb[2]},${alpha.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(p[0], p[1], rad, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // 5. 二十八宿真实星官连线与距星锚点
    var hlSet = {};
    (st.highlightXius || []).forEach(function (idx) { hlSet[idx] = true; });
    var names = [];      // 星官名先记着，等行星题名落定再写，免得叠在一处
    this.data.mansions.forEach(function (m, idx) {
      var isMain = idx === st.activeXiu || idx === st.hoverXiu;
      var isSub = !!hlSet[idx];
      var juPt = pts[m.ju];
      var juVisible = !!(juPt && juPt[2] && (st.mode !== 'horizon' || juPt[1] <= horizY + 4));
      this.xiuScreen[idx] = juPt ? { x: juPt[0], y: juPt[1], visible: juVisible } : { x: w / 2, y: h / 2, visible: false };

      if (starFade < 0.05 && !isMain) return;
      var lineAlpha = isMain ? Math.max(0.75, starFade * 0.92)
        : isSub ? 0.44 * starFade
        : 0.16 * starFade;
      var stroke = nv
        ? (isMain ? `rgba(224,112,96,${lineAlpha.toFixed(3)})` : `rgba(165,78,68,${lineAlpha.toFixed(3)})`)
        : (isMain ? `rgba(217,174,78,${lineAlpha.toFixed(3)})` : isSub ? `rgba(169,148,224,${lineAlpha.toFixed(3)})` : `rgba(163,157,176,${lineAlpha.toFixed(3)})`);

      ctx.strokeStyle = stroke;
      ctx.lineWidth = isMain ? 1.55 : isSub ? 1.05 : 0.75;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';

      var anyVisible = false;
      m.lines.forEach(function (seg) {
        ctx.beginPath();
        var started = false;
        for (var s = 0; s < seg.length; s++) {
          var pt = pts[seg[s]];
          if (!pt) { started = false; continue; }
          if (st.mode === 'horizon' && pt[1] > horizY + 4) { started = false; continue; }
          if (pt[2]) anyVisible = true;
          if (!started) { ctx.moveTo(pt[0], pt[1]); started = true; }
          else {
            var prev = pts[seg[s - 1]];
            // 防止跨越投影边界拉出贯穿全屏的横线
            if (prev && Math.abs(pt[0] - prev[0]) > w * 0.65) ctx.moveTo(pt[0], pt[1]);
            else ctx.lineTo(pt[0], pt[1]);
          }
        }
        ctx.stroke();
      });

      if (!anyVisible) return;

      // 高亮星宿：点亮成员星 + 距星金环 + 楷宋星官题名
      if (isMain || isSub) {
        var seen = {};
        m.lines.forEach(function (seg) {
          seg.forEach(function (sIdx) {
            if (seen[sIdx]) return;
            seen[sIdx] = true;
            var pt = pts[sIdx];
            if (!pt || !pt[2] || (st.mode === 'horizon' && pt[1] > horizY + 2)) return;
            var rGlow = isMain ? 9 : 5.5;
            var col = nv ? '224,112,96' : '216,178,104';
            var gr = ctx.createRadialGradient(pt[0], pt[1], 0, pt[0], pt[1], rGlow);
            gr.addColorStop(0, `rgba(${col},${isMain ? 0.55 : 0.28})`);
            gr.addColorStop(1, `rgba(${col},0)`);
            ctx.fillStyle = gr;
            ctx.beginPath();
            ctx.arc(pt[0], pt[1], rGlow, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = nv ? '#F0A494' : '#F4E5C2';
            ctx.beginPath();
            ctx.arc(pt[0], pt[1], isMain ? 2.4 : 1.7, 0, Math.PI * 2);
            ctx.fill();
          });
        });
      }

      // 距星轻环 & 星官名（避开顶部导航栏 54px 区域）
      if (juVisible && juPt[0] > 28 && juPt[0] < w - 28 && juPt[1] > 48 && juPt[1] < horizY - 14) {
        if (isMain) {
          ctx.strokeStyle = nv ? 'rgba(228,120,104,0.85)' : 'rgba(216,178,104,0.85)';
          ctx.lineWidth = 1.1;
          ctx.beginPath();
          ctx.arc(juPt[0], juPt[1], 6.5 + Math.sin(timeSec * 2.4) * 1.1, 0, Math.PI * 2);
          ctx.stroke();
        }
        names.push({
          x: juPt[0], y: juPt[1], rank: isMain ? 0 : isSub ? 1 : 2,
          text: isMain ? m.juName : m.n,      // 距星名里已带着宿名
          font: (isMain ? '600 14px ' : '400 12px ') + '"Noto Serif SC", "Songti SC", serif',
          fill: isMain
            ? (nv ? 'rgba(244,178,162,0.96)' : 'rgba(236,204,136,0.96)')
            : isSub
              ? (nv ? 'rgba(208,122,108,0.72)' : 'rgba(210,180,122,0.72)')
              : (nv ? `rgba(164,86,78,${(0.36 * starFade).toFixed(3)})` : `rgba(156,172,196,${(0.38 * starFade).toFixed(3)})`)
        });
      }
    }, this);

    // 6. 太阳（地平模式）与行星本体渲染
    if (st.mode === 'horizon' && st.sun) {
      this._drawHorizonSun(ctx, w, h, st.sun, horizY, nv);
    }
    this._drawXiuNames(ctx, w, names, this._drawPlanets(ctx, w, h, st, horizY, timeSec, nv));

    // 7. 底部极淡地平线山脊剪影与方位刻度
    this._drawHorizonSilhouette(ctx, w, h, st, horizY, nv);

    ctx.restore();
  };

  SkyDome.prototype._drawSkyBackdrop = function (ctx, w, h, sunAlt, nv) {
    var grad = ctx.createLinearGradient(0, 0, 0, h);
    var starFade = 1;
    if (nv) {
      grad.addColorStop(0, '#0C0506');
      grad.addColorStop(0.75, '#16090B');
      grad.addColorStop(1, '#200D10');
      starFade = sunAlt > -4 ? clamp((2 - sunAlt) / 8, 0.1, 1) : 1;
    } else if (sunAlt <= -18) {
      // 潜蛟阁紫夜穹顶（与全站 #17131F 无缝衔接）
      grad.addColorStop(0, '#0C0913');
      grad.addColorStop(0.66, '#130F1D');
      grad.addColorStop(1, '#1B1528');
      starFade = 1;
    } else if (sunAlt <= -6) {
      // 天文/航海暮光：紫夜深靛 + 地平低光暗铜余晖
      var t1 = (sunAlt + 18) / 12; // 0..1
      grad.addColorStop(0, lerpHex('#0C0913', '#161126', t1));
      grad.addColorStop(0.62, lerpHex('#130F1D', '#241C36', t1));
      grad.addColorStop(0.86, lerpHex('#1B1528', '#432D36', t1));
      grad.addColorStop(1, lerpHex('#1B1528', '#563632', t1));
      starFade = 1 - t1 * 0.45;
    } else if (sunAlt <= 0) {
      // 民用暮光/破晓：护眼低饱和紫霞琥珀
      var t2 = (sunAlt + 6) / 6;
      grad.addColorStop(0, lerpHex('#161126', '#241D38', t2));
      grad.addColorStop(0.55, lerpHex('#241C36', '#3A2E4B', t2));
      grad.addColorStop(0.82, lerpHex('#432D36', '#6D4840', t2));
      grad.addColorStop(1, lerpHex('#563632', '#865842', t2));
      starFade = 0.55 * (1 - t2 * 0.78);
    } else {
      // 日出后低光柔亮天穹（绝不刺眼纯白）
      var t3 = clamp(sunAlt / 14, 0, 1);
      grad.addColorStop(0, lerpHex('#241D38', '#332C4A', t3));
      grad.addColorStop(0.6, lerpHex('#3A2E4B', '#514A66', t3));
      grad.addColorStop(0.88, lerpHex('#6D4840', '#7D675E', t3));
      grad.addColorStop(1, lerpHex('#865842', '#6F5B54', t3));
      starFade = clamp(0.12 * (1 - t3), 0, 0.12);
    }
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);
    return starFade;
  };

  SkyDome.prototype._drawEclipticCurve = function (ctx, w, h, st, nv, starFade) {
    ctx.save();
    ctx.setLineDash([3, 6]);
    ctx.lineWidth = 0.85;
    ctx.strokeStyle = nv
      ? `rgba(196,94,82,${(0.22 * Math.max(0.35, starFade)).toFixed(3)})`
      : `rgba(169,148,224,${(0.24 * Math.max(0.35, starFade)).toFixed(3)})`;
    ctx.beginPath();
    var started = false;
    var horizY = h * 0.78;
    var eps = this.logic.obliquity(st.utc);
    for (var l = 0; l <= 360; l += 4) {
      var pt;
      if (st.mode === 'ecliptic') {
        pt = this._projEcliptic(l, 0);
      } else {
        var eq = this.logic.eclToEq(l, 0, eps);
        var hz = this.logic.eqToHoriz(eq.ra, eq.dec, st.utc, st.obs.lat, st.obs.lon);
        pt = this._projHorizon(hz.az, hz.alt);
        if (pt[1] > horizY + 6) { started = false; continue; }
      }
      if (!pt[2]) { started = false; continue; }
      if (!started) { ctx.moveTo(pt[0], pt[1]); started = true; }
      else {
        ctx.lineTo(pt[0], pt[1]);
      }
    }
    ctx.stroke();
    ctx.restore();
  };

  SkyDome.prototype._drawHorizonSun = function (ctx, w, h, sun, horizY, nv) {
    var pt = this._projHorizon(sun.az, sun.alt);
    var sx = pt[0], sy = pt[1];
    // 地平余晖散射晕（即便太阳已落入地平以下 0°..-14°，依然在地平线处透出真实方位光晕）
    if (sun.alt > -15) {
      var glowStrength = clamp((sun.alt + 15) / 20, 0, 1);
      var glowR = Math.max(90, w * 0.24) * (0.65 + 0.5 * glowStrength);
      var gy = Math.min(sy, horizY + 8);
      var gr = ctx.createRadialGradient(sx, gy, 2, sx, gy, glowR);
      if (nv) {
        gr.addColorStop(0, `rgba(210,88,68,${(0.42 * glowStrength).toFixed(3)})`);
        gr.addColorStop(0.45, `rgba(155,54,44,${(0.18 * glowStrength).toFixed(3)})`);
        gr.addColorStop(1, 'rgba(120,38,34,0)');
      } else {
        gr.addColorStop(0, `rgba(235,172,102,${(0.55 * glowStrength).toFixed(3)})`);
        gr.addColorStop(0.35, `rgba(198,118,74,${(0.24 * glowStrength).toFixed(3)})`);
        gr.addColorStop(1, 'rgba(130,72,56,0)');
      }
      ctx.fillStyle = gr;
      ctx.beginPath();
      ctx.arc(sx, gy, glowR, 0, Math.PI * 2);
      ctx.fill();
    }
    // 太阳圆轮（地平以上或刚切地平）
    if (sun.alt > -2.5 && pt[2]) {
      ctx.save();
      ctx.beginPath();
      ctx.rect(0, 0, w, horizY + 2);
      ctx.clip();
      var sr = ctx.createRadialGradient(sx, sy, 2, sx, sy, 24);
      sr.addColorStop(0, nv ? 'rgba(248,162,138,0.96)' : 'rgba(255,232,184,0.96)');
      sr.addColorStop(0.45, nv ? 'rgba(216,104,84,0.5)' : 'rgba(238,176,106,0.48)');
      sr.addColorStop(1, 'rgba(238,176,106,0)');
      ctx.fillStyle = sr;
      ctx.beginPath();
      ctx.arc(sx, sy, 24, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = nv ? '#F2B09C' : '#F8E3B5';
      ctx.beginPath();
      ctx.arc(sx, sy, 7.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  };

  // 星官名：要紧的先挑位置（下、上、右、左），四处都有字就写在原位；淡的那些，撞上便不写
  SkyDome.prototype._drawXiuNames = function (ctx, w, names, taken) {
    names.sort(function (a, b) { return a.rank - b.rank; }).forEach(function (n) {
      ctx.font = n.font;
      var tw = ctx.measureText(n.text).width, up = n.y - (n.rank ? 9 : 13), down = n.y + (n.rank ? 15 : 20);
      var at = [[n.x - tw / 2, n.y < 78 ? down : up], [n.x - tw / 2, n.y < 78 ? up : down], [n.x + 14, n.y + 5], [n.x - 14 - tw, n.y + 5]];
      if (n.rank === 2) at.length = 1;
      var free = at.filter(function (p) {
        return p[0] > 4 && p[0] + tw < w - 4 && p[1] > 58 && !taken.some(function (b) {
          return p[0] < b[2] + 3 && p[0] + tw > b[0] - 3 && p[1] - 12 < b[3] && p[1] + 3 > b[1];
        });
      })[0];
      if (!free) { if (n.rank === 2) return; free = at[0]; }
      taken.push([free[0], free[1] - 12, free[0] + tw, free[1] + 3]);
      ctx.textAlign = 'left';
      ctx.fillStyle = n.fill;
      ctx.fillText(n.text, free[0], free[1]);
    });
  };

  SkyDome.prototype._drawPlanets = function (ctx, w, h, st, horizY, timeSec, nv) {
    this.planetScreen = {};
    var self = this;
    var items = (st.planets || []).map(function (pl) {
      var pt = st.mode === 'ecliptic'
        ? self._projEcliptic(pl.lon, pl.lat || 0)
        : self._projHorizon(pl.az, pl.alt);
      return { pl: pl, pt: pt };
    });
    // 若窄屏下多颗行星相邻过近，自动上下错开标注，避免重叠
    var placedLabels = [], taken = [];
    items.forEach(function (item) {
      var pl = item.pl, pt = item.pt;
      var vis = pt[2] && (st.mode !== 'horizon' || pt[1] <= horizY + 3);
      self.planetScreen[pl.id] = { x: pt[0], y: pt[1], visible: vis };
      if (!pt[2]) return;
      if (st.mode === 'horizon' && pt[1] > horizY + 3) return;

      var opacity = pl.opacity != null ? pl.opacity : 1;
      if (opacity <= 0.03) return;

      var rgb = nv ? [232, 124, 106] : (WX_RGB[pl.wx] || [232, 212, 168]);
      var scale = pl.haloScale || 1;
      var pulse = 1 + 0.09 * Math.sin(timeSec * (scale > 1.6 ? 3.2 : 1.8));
      var haloR = 16 * scale * pulse;

      // 外光晕（留守时显著凝聚扩大）
      var gr = ctx.createRadialGradient(pt[0], pt[1], 1, pt[0], pt[1], haloR);
      gr.addColorStop(0, `rgba(${rgb[0]},${rgb[1]},${rgb[2]},${(0.65 * opacity).toFixed(3)})`);
      gr.addColorStop(0.42, `rgba(${rgb[0]},${rgb[1]},${rgb[2]},${(0.24 * opacity).toFixed(3)})`);
      gr.addColorStop(1, `rgba(${rgb[0]},${rgb[1]},${rgb[2]},0)`);
      ctx.fillStyle = gr;
      ctx.beginPath();
      ctx.arc(pt[0], pt[1], haloR, 0, Math.PI * 2);
      ctx.fill();

      // 留守双凝环
      if (scale >= 1.7) {
        ctx.strokeStyle = `rgba(${rgb[0]},${rgb[1]},${rgb[2]},${(0.55 * opacity).toFixed(3)})`;
        ctx.lineWidth = 1.1;
        ctx.beginPath();
        ctx.arc(pt[0], pt[1], 11 * pulse, 0, Math.PI * 2);
        ctx.stroke();
        ctx.strokeStyle = `rgba(${rgb[0]},${rgb[1]},${rgb[2]},${(0.28 * opacity).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(pt[0], pt[1], 18 * pulse, 0, Math.PI * 2);
        ctx.stroke();
      }

      // 星体核心
      ctx.fillStyle = `rgba(252,246,232,${(0.95 * opacity).toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(pt[0], pt[1], pl.coreR || 3.4, 0, Math.PI * 2);
      ctx.fill();
      taken.push([pt[0] - 7, pt[1] - 7, pt[0] + 7, pt[1] + 7]);

      // 行星题名（自动错开邻近标签）
      if (pl.label && opacity > 0.12) {
        var text = (w < 460 && pl.shortLabel) ? pl.shortLabel : pl.label;
        var baseOff = scale >= 1.7 ? 24 : 18;
        var ly = pt[1] + baseOff;
        var conflict = placedLabels.some(function (l) {
          return Math.abs(l.x - pt[0]) < 76 && Math.abs(l.y - ly) < 18;
        });
        if (conflict) ly = pt[1] - 14;
        placedLabels.push({ x: pt[0], y: ly });

        ctx.font = '600 12px "Noto Serif SC", "Songti SC", serif';
        ctx.textAlign = 'center';
        ctx.fillStyle = `rgba(${rgb[0]},${rgb[1]},${rgb[2]},${clamp(opacity + 0.15, 0, 0.96).toFixed(3)})`;
        ctx.fillText(text, pt[0], ly);
        var half = ctx.measureText(text).width / 2;
        taken.push([pt[0] - half, ly - 12, pt[0] + half, ly + 3]);
      }
    });
    return taken;
  };

  SkyDome.prototype._drawHorizonSilhouette = function (ctx, w, h, st, horizY, nv) {
    // 极淡远山地平线剪影
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(0, h);
    var base = st.mode === 'horizon' ? horizY : h - 16;
    var steps = 48;
    for (var i = 0; i <= steps; i++) {
      var x = (i / steps) * w;
      var t = i / steps;
      var ridge = Math.sin(t * 7.2 + 0.8) * 5.5 + Math.sin(t * 17.5 + 2.1) * 2.6 + Math.cos(t * 3.4) * 4;
      ctx.lineTo(x, base + ridge);
    }
    ctx.lineTo(w, h);
    ctx.closePath();
    ctx.fillStyle = nv ? 'rgba(18, 6, 8, 0.94)' : 'rgba(20, 16, 29, 0.94)';
    ctx.fill();

    // 地平微线
    ctx.strokeStyle = nv ? 'rgba(166, 72, 62, 0.22)' : 'rgba(122, 91, 192, 0.28)';
    ctx.lineWidth = 0.8;
    ctx.beginPath();
    ctx.moveTo(0, base);
    ctx.lineTo(w, base);
    ctx.stroke();

    // 地平模式方位标（东 / 东南 / 南 / 西南 / 西 / 北）
    if (st.mode === 'horizon') {
      var dirs = [
        { az: 0, n: '北' }, { az: 45, n: '东北' }, { az: 90, n: '东' }, { az: 135, n: '东南' },
        { az: 180, n: '南' }, { az: 225, n: '西南' }, { az: 270, n: '西' }, { az: 315, n: '西北' }
      ];
      ctx.font = '400 12px "Noto Serif SC", "Songti SC", serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = nv ? 'rgba(204, 114, 100, 0.68)' : 'rgba(169, 148, 224, 0.72)';
      var self = this;
      dirs.forEach(function (d) {
        var pt = self._projHorizon(d.az, 0);
        if (pt[0] > 24 && pt[0] < w - 24) {
          ctx.fillText(d.n, pt[0], base + 17);
        }
      });
    }
    ctx.restore();
  };

  // 返回星宿距星在浏览器视口中的精确坐标（供跨视口「天人连线」使用）
  SkyDome.prototype.getXiuAnchor = function (xiuIdx) {
    var rec = this.xiuScreen[xiuIdx];
    if (!rec) return null;
    var rect = this.canvas.getBoundingClientRect();
    return {
      x: rect.left + clamp(rec.x, 12, this.w - 12),
      y: rect.top + clamp(rec.y, 12, this.h - 12),
      visible: rec.visible && rec.x >= 0 && rec.x <= this.w && rec.y >= 0 && rec.y <= this.h
    };
  };

  SkyDome.prototype.getPlanetAnchor = function (id) {
    var rec = this.planetScreen[id];
    if (!rec) return null;
    var rect = this.canvas.getBoundingClientRect();
    return {
      x: rect.left + clamp(rec.x, 12, this.w - 12),
      y: rect.top + clamp(rec.y, 12, this.h - 12),
      visible: rec.visible && rec.x >= 0 && rec.x <= this.w && rec.y >= 0 && rec.y <= this.h
    };
  };

  function lerpHex(a, b, t) {
    t = clamp(t, 0, 1);
    var ah = parseInt(a.slice(1), 16), bh = parseInt(b.slice(1), 16);
    var ar = (ah >> 16) & 255, ag = (ah >> 8) & 255, ab = ah & 255;
    var br = (bh >> 16) & 255, bg = (bh >> 8) & 255, bb = bh & 255;
    var r = Math.round(ar + (br - ar) * t);
    var g = Math.round(ag + (bg - ag) * t);
    var bl = Math.round(ab + (bb - ab) * t);
    return `rgb(${r},${g},${bl})`;
  }

  root.SkyDome = SkyDome;
})(this);
