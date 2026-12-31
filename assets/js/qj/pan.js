// =========================================================
// 罗盘（首页）：开场与「开盘」
// 开场：四十一圈转起来，盘上的字飞到空中聚成「潜蛟阁」，再落成一场雨，雨里现出首页大图。
// 何时放由 layouts/index.html 的小脚本定（给 html 加 qj-kai）；往下滚、按 Esc、点一下都可跳过。
// 开盘：诸圈各自随机流转，隔一阵由内而外停到此刻的位置；可指、可拨、可点。天池是此刻的星空。
// WebGL2 只画平面的圈和字，没有模型，没有光照；山中时画布停着。
// 要用时才下载。依赖：qj/pan-sky.js（星表）、qj/pan-rings.js（各圈的字）、fabao/tongshu.js（节气与干支）。
// =========================================================

(function () {
  'use strict';
  const root = document.documentElement,
    hero = document.querySelector('.qj-hero');
  if (!hero || !window.TS) return;

  function make(cv, ui, lost) {
    const $ = q => ui.querySelector(q);
    const R = Math.PI / 180,
      LON = -new Date().getTimezoneOffset() / 4;
    const K = window.QJ_SKY,
      { rings, G, Z, gz } = window.QJ_RINGS;
    const XIU = [
      ['角', 201.3],
      ['亢', 213.22],
      ['氐', 222.72],
      ['房', 239.71],
      ['心', 245.3],
      ['尾', 252.97],
      ['箕', 271.45],
      ['斗', 281.41],
      ['牛', 305.25],
      ['女', 311.92],
      ['虚', 322.89],
      ['危', 331.45],
      ['室', 346.19],
      ['壁', 3.31],
      ['奎', 11.83],
      ['娄', 28.66],
      ['胃', 40.86],
      ['昴', 56.22],
      ['毕', 67.15],
      ['觜', 83.78],
      ['参', 85.19],
      ['井', 95.74],
      ['鬼', 127.9],
      ['柳', 129.41],
      ['星', 141.9],
      ['张', 147.87],
      ['翼', 164.94],
      ['轸', 183.95],
    ];
    const JD = t => t / 864e5 + 2440587.5,
      cen = j => (j - 2451545) / 36525,
      md = (x, n = 360) => ((x % n) + n) % n,
      s = a => Math.sin(a * R),
      c = a => Math.cos(a * R);
    const EPS = 23.439;
    const eq = (l, b) => {
      const x = c(b) * c(l),
        y = c(EPS) * c(b) * s(l) - s(EPS) * s(b),
        z = s(EPS) * c(b) * s(l) + c(EPS) * s(b);
      return [md(Math.atan2(y, x) / R), Math.asin(z) / R];
    };
    function hel(k, T) {
      const e = K.p[k],
        a = e[0] + e[6] * T,
        ec = e[1] + e[7] * T,
        i = e[2] + e[8] * T,
        L = e[3] + e[9] * T,
        w = e[4] + e[10] * T,
        n = e[5] + e[11] * T,
        M = md(L - w) * R;
      let E = M;
      for (let q = 0; q < 8; q++) E = M + ec * Math.sin(E);
      const X = a * (Math.cos(E) - ec),
        Y = a * Math.sqrt(1 - ec * ec) * Math.sin(E),
        o = w - n;
      return [
        (c(o) * c(n) - s(o) * s(n) * c(i)) * X + (-s(o) * c(n) - c(o) * s(n) * c(i)) * Y,
        (c(o) * s(n) + s(o) * c(n) * c(i)) * X + (-s(o) * s(n) + c(o) * c(n) * c(i)) * Y,
        s(o) * s(i) * X + c(o) * s(i) * Y,
      ];
    }
    const PN = [
      ['水', 'mer'],
      ['金', 'ven'],
      ['火', 'mar'],
      ['木', 'jup'],
      ['土', 'sat'],
    ];
    function sunL(T) {
      const M = 357.5291 + 35999.0503 * T;
      return md(280.46646 + 36000.76983 * T + (1.914602 - 0.004817 * T) * s(M) + 0.019993 * s(2 * M) + 0.000289 * s(3 * M));
    } // 当日黄经
    function bodies(t) {
      const T = cen(JD(t)),
        pr = 1.396971 * T,
        E = hel('ter', T),
        o = [];
      o.push(['日', ...eq(sunL(T) - pr, 0)]);
      const L = 218.3165 + 481267.8813 * T,
        D = 297.8502 + 445267.1115 * T,
        M = 357.5291 + 35999.0503 * T,
        m = 134.9634 + 477198.8676 * T,
        F = 93.2721 + 483202.0175 * T;
      const l =
          L +
          6.289 * s(m) +
          1.274 * s(2 * D - m) +
          0.658 * s(2 * D) +
          0.214 * s(2 * m) -
          0.186 * s(M) -
          0.114 * s(2 * F) +
          0.059 * s(2 * D - 2 * m) +
          0.057 * s(2 * D - M - m) +
          0.053 * s(2 * D + m) +
          0.046 * s(2 * D - M) -
          0.041 * s(M - m) -
          0.035 * s(D) -
          0.031 * s(M + m),
        b = 5.128 * s(F) + 0.281 * s(m + F) + 0.278 * s(m - F) + 0.173 * s(2 * D - F) + 0.055 * s(2 * D - m + F) + 0.046 * s(2 * D - m - F);
      o.push(['月', ...eq(l - pr, b)]);
      for (const [n, k] of PN) {
        const h = hel(k, T),
          x = h[0] - E[0],
          y = h[1] - E[1],
          z = h[2] - E[2];
        o.push([n, ...eq(Math.atan2(y, x) / R, Math.atan2(z, Math.hypot(x, y)) / R)]);
      }
      return o;
    }
    const lst = t => {
      const d = JD(t) - 2451545;
      return md(280.46061837 + 360.98564736629 * d + LON - (1.2817 * d) / 36525);
    };
    // 四柱：年月照通书底座的节气表，交节精确到分；子初换日，与八字排盘的默认同
    function pillars(t) {
      const A = window.TS,
        D = 864e5,
        j = q => A.day(new Date(q));
      let m = j(t).jie;
      if (m.jie.t > t) m = j(t - D).jie;
      const d = j(t + 36e5).gz,
        hz = Math.floor(md(new Date(t).getHours() + 1, 24) / 2);
      return [m.year.name + '年', m.month.name + '月', d.name + '日', G[((d.gan % 5) * 2 + hz) % 10] + Z[hz] + '时'];
    }
    const still = matchMedia('(prefers-reduced-motion:reduce)').matches;
    const now = () => Date.now(),
      P0 = pillars(now()),
      yz = Z.indexOf(P0[0][1]),
      mz = Z.indexOf(P0[1][1]);
    const yr = window.TS.day(new Date()).yearNum; // 立春起算的年
    const mi = (mz - 2 + 12) % 12,
      nyF = (() => {
        const y = yr % 9;
        return y === 1 ? 1 : y === 0 ? 2 : ((2 - y + 9 - 1) % 9) + 1;
      })(),
      yy = (((((yz % 3 === 0 ? 8 : yz % 3 === 1 ? 5 : 2) - 1 - mi) % 9) + 9) % 9) + 1;
    const RS = rings({ ny: nyF, yy, mz });
    // 半径
    const R0 = 196,
      X0 = 228;
    let r = X0;
    for (const g of RS) {
      g.r0 = r;
      r += g.h;
      g.r1 = r;
    }
    const RMAX = r,
      NR = RS.length + 1;
    // ---- WebGL：只有平面的圈和字，没有模型、没有光照
    const gl = cv.getContext('webgl2', { antialias: true, alpha: false });
    if (!gl) return null;
    const V = `#version 300 es
precision highp float;uniform vec4 uC;uniform vec2 uT,uV;uniform float uR[48],uZ[48],uE[48];
vec4 pj(vec3 p){float Y=p.y*uT.x+p.z*uT.y,d=-p.y*uT.y+p.z*uT.x;float w=1.-d/2600.;return vec4((uC.x+p.x*uC.z/w)/uV.x*2.-1.,1.-(uC.y-Y*uC.z/w)/uV.y*2.,1.909-1.4545/w,1.)*w;}
`;
    function pg(v, f) {
      const p = gl.createProgram();
      for (const [t, s] of [
        [gl.VERTEX_SHADER, V + v],
        [gl.FRAGMENT_SHADER, '#version 300 es\nprecision highp float;out vec4 o;' + f],
      ]) {
        const h = gl.createShader(t);
        gl.shaderSource(h, s);
        gl.compileShader(h);
        if (!gl.getShaderParameter(h, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(h), s);
        gl.attachShader(p, h);
      }
      gl.linkProgram(p);
      if (!gl.getProgramParameter(p, gl.LINK_STATUS)) console.error(gl.getProgramInfoLog(p));
      const u = {};
      return { p, u: n => (n in u ? u[n] : (u[n] = gl.getUniformLocation(p, n))) };
    }
    const SEG = 180;
    // 圈：gl_VertexID 走一条环带
    const pR = pg(
      `layout(location=0)in vec4 a;layout(location=1)in vec4 b;out vec2 q;flat out vec4 A,B;flat out float I;uniform float uTone[48];flat out float Tn;
void main(){int k=gl_VertexID;float t=float(k/2)/${SEG}.*6.2831853,r=(k&1)==0?a.y:a.z;q=vec2(-sin(t),-cos(t))*r;A=a;B=b;I=a.x;Tn=uTone[int(a.x)];gl_Position=pj(vec3(q,uZ[int(a.x)]));}`,
      `float hh(float x){return fract(sin(x*91.7)*43758.5);}
float lob(float a,float l,float p){return pow(abs(cos(a-l)),p);}
vec3 metal(float tn,float an,float r,float L){float g=hh(floor(r*2.2)),s=lob(an,L+g*.1,26.)*.9+lob(an,L+1.25+g*.16,60.)*.55+lob(an,L-.7,9.)*.18;
 if(tn>1.5)return vec3(.30,.035,.022)*(.75+.2*g)+vec3(.75,.17,.09)*s*.55;
 if(tn>.5)return mix(vec3(.33,.205,.07),vec3(.60,.405,.165),.35+.4*g)+vec3(.62,.50,.27)*s;
 return vec3(.034,.027,.023)*(.8+.4*g)+vec3(.30,.20,.09)*s*.30;}
in vec2 q;flat in vec4 A,B;flat in float I,Tn;uniform float uR2[48],uHot,uFade,uL,uFl;
void main(){float r=length(q),wa0=atan(-q.x,-q.y),an=wa0-uR2[int(I)]-B.x,w=fwidth(r)*.9;
 vec3 bg=metal(Tn,wa0,r,uL),ink=Tn>1.5?vec3(.86,.62,.27):Tn>.5?vec3(.10,.05,.02):vec3(.66,.46,.19);
 ink*=Tn>.5&&Tn<1.5?1.:.65+.7*lob(wa0,uL,18.);
 if(uHot==I)bg=bg*1.25+vec3(.16,.03,.01);
 bg+=vec3(.9,.62,.25)*exp(-pow((r-uFl)/46.,2.))*.5;
 float e=min(r-A.y,A.z-r),k=1.-smoothstep(.35,.35+w*1.6,e);k*=.72;
 float c=6.2831853/B.y,f=abs(fract(an/c)-.5),d=(.5-f)*c*r,wa=max(fwidth(q.x),fwidth(q.y));k=max(k,(1.-smoothstep(.25,.25+wa*1.5,d))*(Tn>.5?.7:.34));
 if(B.w>0.){float c2=6.2831853/B.w,f2=abs(fract((wa0-uR2[int(I)])/c2)-.5),d2=(.5-f2)*c2*r;k=max(k,(1.-smoothstep(.3,.3+wa*1.4,d2))*step(A.z-r,6.)*.9);}
 o=vec4(mix(bg,ink,k)*uFade,1.);}`,
    );
    // 圈有厚薄：每圈的内外立面
    const pW = pg(
      `layout(location=0)in vec4 a;layout(location=1)in vec4 b;uniform float uSide,uTone[48];out vec3 q;flat out float Tn;
void main(){int k=gl_VertexID;float t=float(k/2)/${SEG}.*6.2831853,r=uSide<.5?a.y:a.z,z=uZ[int(a.x)];q=vec3(t,(k&1)==0?0.:1.,r);Tn=uTone[int(a.x)];gl_Position=pj(vec3(vec2(-sin(t),-cos(t))*r,(k&1)==0?z:-72.));}`,
      `float hh(float x){return fract(sin(x*91.7)*43758.5);}
float lob(float a,float l,float p){return pow(abs(cos(a-l)),p);}
vec3 metal(float tn,float an,float r,float L){float g=hh(floor(r*2.2)),s=lob(an,L+g*.1,26.)*.9+lob(an,L+1.25+g*.16,60.)*.55+lob(an,L-.7,9.)*.18;
 if(tn>1.5)return vec3(.30,.035,.022)*(.75+.2*g)+vec3(.75,.17,.09)*s*.55;
 if(tn>.5)return mix(vec3(.33,.205,.07),vec3(.60,.405,.165),.35+.4*g)+vec3(.62,.50,.27)*s;
 return vec3(.034,.027,.023)*(.8+.4*g)+vec3(.30,.20,.09)*s*.30;}
in vec3 q;flat in float Tn;uniform float uFade,uL;void main(){vec3 c=metal(Tn,q.x,q.z,uL)*mix(.75,.06,smoothstep(0.,.35,q.y))+vec3(.55,.38,.15)*(1.-smoothstep(0.,.03,q.y))*.7;o=vec4(c*uFade,1.);}`,
    );
    // 朱漆方底：罗经的外盘
    const pB = pg(
      `uniform vec4 uQ;out vec2 q;void main(){q=(vec2(gl_VertexID&1,gl_VertexID>>1)*2.-1.)*uQ.x;gl_Position=pj(vec3(q,-72.));}`,
      `in vec2 q;uniform float uFade,uL,uB;void main(){vec2 d=abs(q)-uB+70.;float e=length(max(d,0.))+min(max(d.x,d.y),0.)-70.;if(e>0.)discard;float w=fwidth(e);
 float n=sin(q.x*.05+sin(q.y*.011)*3.)*.5+.5,s=pow(max(0.,1.-abs(dot(normalize(q),vec2(cos(uL),sin(uL))))*1.4),3.);vec3 c=vec3(.17,.022,.014)*(.8+.3*n)+vec3(.35,.08,.04)*s*.5;
 float l=min(abs(e+22.),abs(e+30.));c=mix(c,vec3(.80,.58,.25),(1.-smoothstep(1.,1.+w*1.5,l))*.85);c+=vec3(.5,.34,.13)*(1.-smoothstep(0.,4.,-e));o=vec4(c*uFade,1.);}`,
    );
    const pS = pg(
      `uniform vec4 uQ;out vec2 q;void main(){vec2 u=vec2(gl_VertexID&1,gl_VertexID>>1)*2.-1.;q=u;float a=uR[0];vec2 p=u*uQ.x;p=vec2(p.x*cos(a)+p.y*sin(a),-p.x*sin(a)+p.y*cos(a));gl_Position=pj(vec3(p,uZ[0]));}`,
      `in vec2 q;uniform sampler2D uX;uniform float uFade;void main(){if(dot(q,q)>1.)discard;o=vec4(texture(uX,q*vec2(.5,-.5)+.5).rgb*uFade,1.);}`,
    );
    const pL = pg(
      `uniform vec4 uQ;out float q;void main(){float s=float(gl_VertexID&1)*2.-1.,r=mix(uQ.y,uQ.z,float(gl_VertexID>>1)),a=uQ.x;q=r;vec2 d=vec2(-sin(a),-cos(a));gl_Position=pj(vec3(d*r+vec2(-d.y,d.x)*s*uQ.w,18.));}`,
      `in float q;uniform vec4 uK;void main(){o=uK;}`,
    );
    // 字：每个字一张小方片
    const pG = pg(
      `layout(location=0)in vec4 a;layout(location=1)in vec4 b;layout(location=2)in vec4 c;out vec2 uv;out float an2;uniform float uForm,uRain;uniform vec4 uBox;flat out float col;out float lit;
uniform float uTm,uGhost,uIdle;uniform vec3 uM,uP;
float hs(float x,float y){return fract(sin(x*127.1+y*311.7)*43758.5453);}
void main(){int i=int(a.x);float an=a.y+uR[i],r=a.z,s=b.y,sd=c.y;vec2 o=vec2(-sin(an),-cos(an)),t=vec2(-cos(an),sin(an));vec2 p=o*r+t*b.x;
 float e=uE[i],u=uTm*(1.9+2.6*sd)+sd*40.,k=floor(u/3.14159),am=hs(sd,k);
 float hop=abs(sin(u))*(24.+(sd>.8?760.:380.)*am*am),L=e*(34.+26.*sin(uTm*1.7+sd*50.)+hop);
 float u2=uTm*.42+sd*9.,g=step(.982,hs(sd,floor(u2)+7.))*uIdle;L+=g*abs(sin(fract(u2)*9.42))*62.*(1.-fract(u2));
 float md=distance(p,uM.xy);L+=uM.z*exp(-md*md/7000.)*(16.+abs(sin(uTm*(3.+3.*sd)+sd*30.))*52.);
 float pd=abs(distance(p,uP.xy)-uP.z*900.);L+=step(.001,uP.z)*max(0.,1.-pd/110.)*110.*(1.-uP.z)*(.4+sd);
 if(uGhost>.5)L=0.;float z=clamp(L/70.,0.,1.);z=z*z*(3.-2.*z);
 p+=vec2(sin(uTm*2.1+sd*80.),cos(uTm*1.7+sd*60.))*z*16.*e;
 float ph=atan(t.y,t.x)*(1.-z)+sin(uTm*3.+sd*70.)*.28*z;vec3 rt=vec3(cos(ph),sin(ph),0.),up=mix(vec3(-sin(ph),cos(ph),0.),vec3(0.,.25,1.),z*.9);up=normalize(up);
 vec2 q=vec2(gl_VertexID&1,gl_VertexID>>1)*2.-1.;float S=s*.65*(1.+z*(.75+e*(sd>.8?1.1:.35)));an2=an;
 gl_Position=pj(vec3(p,uZ[i]+1.+L)+rt*q.x*S+up*q.y*S);
 if(uForm>0.){float f=smoothstep(sd*.45,sd*.45+.55,uForm);f=f*f*(3.-2.*f);vec4 g=gl_Position;vec2 n=g.xy/g.w,m=uBox.xy+c.zw*uBox.zw+vec2(sin(uTm*3.+sd*60.),cos(uTm*2.6+sd*44.))*.0016;
  vec2 h=m+q*vec2(uV.y/uV.x,1.)*uC.w*(.8+.5*sd);vec2 arc=vec2(sin(sd*40.),cos(sd*23.))*f*(1.-f)*.9;gl_Position=vec4(mix(n,h,f)+arc,mix(g.z/g.w,-.99,step(.02,f)),1.);float rs=fract(sd*17.3)*.5+.1*(1.-m.y),rn=max(0.,uRain-rs)*2.4;gl_Position.y-=rn*rn*1.5;gl_Position.x+=rn*rn*.05;z=max(z,f);}uv=(vec2(mod(b.z,24.),floor(b.z/24.))+vec2(q.x,-q.y)*.48+.5)/24.;col=b.w;lit=z;}`,
      `in vec2 uv;flat in float col;in float lit,an2;uniform sampler2D uX;uniform float uGhost,uFade,uL,uForm;
void main(){float a=texture(uX,uv,-.6).r;float s=pow(abs(cos(an2-uL)),14.)+pow(abs(cos(an2-uL-1.25)),40.)*.6;
 vec3 gold=mix(vec3(.80,.57,.25),vec3(1.,.90,.62),clamp(s+lit*.55,0.,1.)),dim=mix(vec3(.56,.39,.165),vec3(.98,.80,.46),clamp(s*.8+lit*.7,0.,1.));
 vec3 c=col<.5?gold:col<1.5?mix(vec3(.075,.03,.012),gold,smoothstep(.05,.5,lit)):col<2.5?mix(vec3(.86,.20,.11),vec3(1.,.36,.2),s*.6+lit*.3):col<3.5?dim:mix(vec3(.93,.70,.33),vec3(1.,.92,.66),s);
 if(uForm>0.&&col!=2.)c=mix(c,vec3(1.,.86,.52),smoothstep(.3,1.,uForm)*.7);
 if(uGhost>.5)a*=.2;if(a<.02)discard;o=vec4(c*uFade,a);}`,
    );
    // 字形图集
    const glyph = new Map(),
      cells = [],
      id = t => {
        if (!glyph.has(t)) {
          glyph.set(t, cells.length);
          cells.push(t);
        }
        return glyph.get(t);
      };
    const GI = [],
      RI = [];
    function put(ring, ang, rad, items, size, stack, col) {
      const n = items.length;
      items.forEach((t, j) => {
        const off = (j - (n - 1) / 2) * size * 1.06;
        GI.push(ring, ang, stack ? rad - off : rad, 0, stack ? 0 : off, size, id(t), col, 0, Math.random(), 0, 0);
      });
    }
    XIU.forEach((v, i) => {
      const n = XIU[(i + 1) % 28],
        w = md(n[1] - v[1]);
      put(0, (180 - v[1] - w / 2) * R, (R0 + X0) / 2, [v[0]], w < 3 ? 9 : 19, 0, 0);
    });
    const TONE = { 后天八卦: 1, 十二支: 2, 地盘正针: 1, 人盘中针: 2, 天盘缝针: 1, 周天度数: 1 },
      tone = new Float32Array(48);
    RS.forEach((g, i) => {
      tone[i + 1] = TONE[g.n] || 0;
      const L = g.c.length,
        c = 360 / L,
        rad = (g.r0 + g.r1) / 2;
      RI.push(i + 1, g.r0, g.r1, 0, (g.o || 0) * R, L, g.b ? 1 : 0, g.tick || 0);
      g.c.forEach((t, k) => {
        if (!t) return;
        const one = /^[th\d]/.test(t),
          it = one ? [t] : [...t],
          av = ((2 * Math.PI * rad) / L) * 0.88,
          sz =
            one && t[0] === 'h'
              ? g.h * 0.8
              : one && t[0] === 't'
                ? g.h * 0.86
                : /^\d/.test(t)
                  ? g.h * 1.05
                  : g.s
                    ? Math.min(g.h * 0.43, av)
                    : Math.min(g.h * 0.76, av / it.length);
        const hot = typeof g.k === 'function' ? g.k(t) : 0;
        put(
          i + 1,
          (k * c + (g.o || 0)) * R,
          rad,
          it,
          g.s && it.length === 1 ? sz * 1.15 : sz,
          g.s,
          tone[i + 1] === 2 ? 4 : tone[i + 1] === 1 ? 1 : hot ? 2 : g.t || (L <= 12 && !g.r) ? 0 : g.r ? 2 : 3,
        );
      });
    });
    // 三元与分金等以朱字点出的，按各圈规则（k）给
    const CS2 = 96,
      AT = 24 * CS2;
    function atlas() {
      const c = document.createElement('canvas');
      c.width = c.height = AT;
      const x = c.getContext('2d');
      x.fillStyle = '#000';
      x.fillRect(0, 0, AT, AT);
      x.fillStyle = '#fff';
      x.textAlign = 'center';
      x.textBaseline = 'middle';
      cells.forEach((t, i) => {
        const X = ((i % 24) + 0.5) * CS2,
          Y = (((i / 24) | 0) + 0.5) * CS2;
        if (/^[th]\d/.test(t)) {
          const n = +t.slice(1),
            m = t[0] === 'h' ? 6 : 3,
            g = m === 6 ? 10.5 : 18,
            h = m === 6 ? 6 : 9,
            w = 66;
          for (let q = 0; q < m; q++) {
            const on = (n >> (m - 1 - q)) & 1,
              y = Y + ((m - 1) / 2 - q) * g * 1.15 - h / 2;
            if (on) x.fillRect(X - w / 2, y, w, h);
            else {
              x.fillRect(X - w / 2, y, w * 0.42, h);
              x.fillRect(X + w / 2 - w * 0.42, y, w * 0.42, h);
            }
          }
        } else {
          x.font = /^\d/.test(t) ? `500 ${t.length > 2 ? 42 : 46}px "QJ Pan","Noto Serif SC",serif` : '900 72px "QJ Pan","Noto Serif SC",serif';
          x.fillText(t, X, Y + 3);
        }
      });
      return c;
    }
    function tex(src, o) {
      const t = o || gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, t);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src);
      gl.generateMipmap(gl.TEXTURE_2D);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
      const e = gl.getExtension('EXT_texture_filter_anisotropic');
      e && gl.texParameterf(gl.TEXTURE_2D, e.TEXTURE_MAX_ANISOTROPY_EXT, 8);
      return t;
    }
    // 天池：星图。俯看的盘，东在左，所以赤经逆着排
    let sel = '北斗';
    const TS = 1024;
    function chi() {
      const c = document.createElement('canvas');
      c.width = c.height = TS;
      const x = c.getContext('2d'),
        k = TS / 2 / X0;
      x.translate(TS / 2, TS / 2);
      x.scale(k, k);
      const rr = d => ((90 - d) / 145) * R0,
        xy = (ra, de) => {
          const a = (180 - ra) * R,
            r = rr(de);
          return [-Math.sin(a) * r, Math.cos(a) * r];
        },
        line = ls => {
          x.beginPath();
          for (const l of ls) l.forEach((p, i) => (i ? x.lineTo(...xy(...p)) : x.moveTo(...xy(...p))));
          x.stroke();
        };
      x.fillStyle = '#0b0908';
      x.fillRect(-X0, -X0, 2 * X0, 2 * X0);
      x.strokeStyle = '#c99a4c';
      x.lineWidth = 0.8;
      for (const q of [X0 - 0.5, R0]) {
        x.beginPath();
        x.arc(0, 0, q, 0, 7);
        x.stroke();
      }
      x.lineWidth = 0.35;
      x.globalAlpha = 0.5;
      for (const d of [66, 0]) {
        x.beginPath();
        x.arc(0, 0, rr(d), 0, 7);
        x.stroke();
      }
      x.beginPath();
      for (let l = 0; l <= 360; l += 3) x.lineTo(...xy(...eq(l, 0)));
      x.stroke();
      XIU.forEach(v => {
        const a = (180 - v[1]) * R;
        x.beginPath();
        x.moveTo(-Math.sin(a) * rr(66), Math.cos(a) * rr(66));
        x.lineTo(-Math.sin(a) * X0, Math.cos(a) * X0);
        x.stroke();
      });
      for (const l of K.l) {
        x.globalAlpha = l[1] === 1 ? 0.8 : 0.42;
        x.lineWidth = l[1] === 1 ? 0.6 : 0.4;
        line(l[4]);
      }
      x.globalAlpha = 1;
      x.fillStyle = '#fbe9bd';
      for (const p of K.s) {
        if (p[2] > 4.7) continue;
        const q = xy(p[0], p[1]);
        x.beginPath();
        x.arc(...q, Math.max(0.4, 2.1 - p[2] * 0.36), 0, 7);
        x.fill();
      }
      x.textAlign = 'center';
      x.textBaseline = 'middle';
      x.strokeStyle = x.fillStyle = '#e0412c';
      for (const [n, m] of [
        ['北斗', '北斗'],
        [sel, { 斗宿: '南斗', 北极: '北辰' }[sel]],
      ]) {
        if (!m) continue;
        const l = K.l.find(v => v[0] === n);
        x.lineWidth = 1.8;
        line(l[4]);
        l[4].flat().forEach(p => {
          x.beginPath();
          x.arc(...xy(...p), 2.7, 0, 7);
          x.fill();
        });
        if (n !== '北斗') {
          const q = xy(l[2], l[3]);
          x.save();
          x.translate(q[0], q[1]);
          x.rotate(Math.atan2(q[1], q[0]) + Math.PI / 2);
          x.font = '900 13px "QJ Pan","Noto Serif SC",serif';
          x.fillText(m, 0, n === '北极' ? -15 : 16);
          x.restore();
        }
      }
      for (const b of bodies(now())) {
        const q = xy(b[1], b[2]),
          s = b[0] === '日' || b[0] === '月' ? 9 : 7;
        x.fillStyle = b[0] === '日' ? '#e0412c' : '#edc878';
        x.beginPath();
        x.arc(...q, s, 0, 7);
        x.fill();
        x.fillStyle = '#0a0807';
        x.save();
        x.translate(...q);
        x.rotate(Math.atan2(q[1], q[0]) + Math.PI / 2);
        x.font = `900 ${s * 1.3}px "QJ Pan","Noto Serif SC",serif`;
        x.fillText(b[0], 0, 0.4);
        x.restore();
      }
      return c;
    }
    let tA, tS, vG, vR, nG;
    // 每个字在「潜蛟阁」笔画里的落点
    function form() {
      const c = document.createElement('canvas');
      c.width = 720;
      c.height = 240;
      const x = c.getContext('2d', { willReadFrequently: true });
      x.font = '900 232px "QJ Pan","Noto Serif SC",serif';
      x.textAlign = 'center';
      x.textBaseline = 'middle';
      [...'潜蛟阁'].forEach((t, i) => x.fillText(t, 120 + 240 * i, 126));
      const d = x.getImageData(0, 0, 720, 240).data,
        n = GI.length / 12;
      let st = 9,
        p;
      for (; st > 2; st -= 0.2) {
        p = [];
        for (let y = st / 2; y < 240; y += st)
          for (let q = st / 2; q < 720; q += st) if (d[((y | 0) * 720 + (q | 0)) * 4 + 3] > 120) p.push([q / 360 - 1, 1 - y / 120]);
        if (p.length >= n) break;
      }
      for (let i = p.length - 1; i > 0; i--) {
        const k = (Math.random() * (i + 1)) | 0;
        [p[i], p[k]] = [p[k], p[i]];
      }
      for (let i = 0; i < n; i++) {
        const q = p[i % p.length];
        GI[i * 12 + 10] = q[0];
        GI[i * 12 + 11] = q[1];
      }
    }
    function buf(d, s) {
      const v = gl.createVertexArray();
      gl.bindVertexArray(v);
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(d), gl.STATIC_DRAW);
      s.forEach((n, i) => {
        gl.enableVertexAttribArray(i);
        gl.vertexAttribPointer(i, n, gl.FLOAT, false, s.reduce((a, b) => a + b) * 4, s.slice(0, i).reduce((a, b) => a + b, 0) * 4);
        gl.vertexAttribDivisor(i, 1);
      });
      return v;
    }
    // ---- 时间线
    const sm = (a, b, x) => {
        x = Math.min(1, Math.max(0, (x - a) / (b - a)));
        return x * x * x * (x * (x * 6 - 15) + 10);
      },
      mix = (a, b, k) => a + (b - a) * k,
      END = 12.6;
    const spin = RS.map((g, i) => (i % 2 ? -1 : 1) * (g.c.length > 24 ? 1 : i < 9 ? 3 : 2) * 2 * Math.PI),
      off = new Float64Array(NR),
      vel = new Float64Array(NR);
    const rot = new Float32Array(48),
      zz = new Float32Array(48),
      en = new Float32Array(48),
      cam = {};
    let W,
      H,
      D,
      t0 = null,
      op = true,
      frz = null,
      hot = -1,
      ms = { x: 9e3, y: 9e3, k: 0, g: 0 },
      pu = { x: 0, y: 0, t: 9 },
      grab = null;
    function size() {
      D = Math.min(devicePixelRatio || 1, W < 760 ? 2 : 1.75);
      W = hero.clientWidth;
      H = hero.clientHeight;
      cv.width = W * D;
      cv.height = H * D;
    }
    function view(t) {
      const m = W < 760,
        u = Math.min(H / 900, m ? 9 : W / 1250),
        F = m ? [W * 0.5, H * 0.31, (H / 844) * 0.44, 40] : [W * 0.67, H * 0.52, 0.84 * u, 41],
        a = sm(0.5, 3.9, t),
        b = sm(3.1, 5, t),
        c = sm(10, 12, t);
      const s1 = 2.1 * u,
        s2 = m ? (W / 2 / RMAX) * 1.25 : 0.4 * u * 1.0,
        s3 = m ? (0.36 * H) / 844 : 0.56 * u;
      cam.x = mix(W / 2, F[0], c);
      cam.y = mix(mix(H / 2, H * (m ? 0.52 : 0.66), b), F[1], c);
      cam.s = mix(mix(mix(s1, s2, a), s3, b), F[2], c);
      cam.a = mix(mix(mix(0, 14, a), 60, b), F[3], c);
    }
    function at0(px, py, z) {
      const c = Math.cos(cam.a * R),
        s = Math.sin(cam.a * R),
        sx = (px - cam.x) / cam.s,
        sy = (cam.y - py) / cam.s,
        Y = (sy * (2600 - z * c) - z * s * 2600) / (2600 * c - sy * s),
        X = (sx * (2600 + Y * s - z * c)) / 2600;
      return [X, Y, Math.hypot(X, Y), md(Math.atan2(-X, -Y) / R)];
    }
    // 圈有高低，逐圈按各自高度去碰
    function pick(px, py) {
      let b = null,
        bz = -1e9;
      for (let i = 1; i < NR; i++) {
        const g = RS[i - 1],
          p = at0(px, py, zz[i]);
        if (p[2] >= g.r0 && p[2] <= g.r1 && zz[i] > bz) {
          b = p;
          b.i = i;
          bz = zz[i];
        }
      }
      if (b) return b;
      b = at0(px, py, 0);
      b.i = b[2] < X0 ? 0 : b[2] > RMAX ? -1 : RS.findIndex(g => b[2] < g.r1) + 1;
      return b;
    }
    function what(p) {
      const i = p.i;
      if (i < 0) return null;
      if (i === 0) {
        const ra = md(180 - (p[3] - rot[0] / R));
        return ['天池 · 二十八宿', xiu(ra)];
      }
      const g = RS[i - 1],
        L = g.c.length,
        k = ((Math.round(((p[3] - rot[i] / R - (g.o || 0)) / 360) * L) % L) + L) % L;
      return ['第' + cn(i + 1) + '圈 ' + g.n, (g.v || g.c)[k] || '空'];
    }
    let fmk = 0;
    const ph = hero.querySelector('.qj-hero-img');
    let calm = true,
      ct = 0,
      raf = 0,
      seen = true,
      bad = 0;
    // 山中：照片现出来，画布停下，不耗电
    function shan() {
      op = false;
      grab = null;
      hot = -1;
      tip.style.opacity = 0;
      ph.style.transition = 'opacity 1.6s';
      ph.style.opacity = '';
      root.classList.remove('qj-kai', 'qj-yu', 'qj-pan-on');
      clearTimeout(ct);
      ct = setTimeout(() => {
        calm = true;
        cancelAnimationFrame(raf);
        ph.style.transition = '';
      }, 1700);
    }
    // 开盘：照片退下，诸圈各自流转
    function pan() {
      clearTimeout(ct);
      calm = false;
      op = false;
      size();
      text();
      ph.style.transition = 'opacity 1.8s';
      ph.style.opacity = 0;
      root.classList.remove('qj-kai', 'qj-yu');
      root.classList.add('qj-pan-on');
      last = 0;
      nextSet = performance.now() / 1000 + 9;
      run();
    }
    // 开阁：罗盘转起来，字聚成阁名，落成雨，雨里现出照片
    function kai() {
      calm = false;
      op = true;
      t0 = null;
      set = null;
      last = bad = 0;
      nextSet = 1e9;
      clearTimeout(ct);
      size();
      ph.style.transition = '';
      ph.style.opacity = 0;
      root.classList.remove('qj-pan-on');
      root.classList.add('qj-kai');
      run();
    }
    function run() {
      cancelAnimationFrame(raf);
      if (!calm && seen) raf = requestAnimationFrame(frame);
    }
    let last = 0,
      drawn = 0;
    const relief = new Float32Array(48),
      pz = Array.from({ length: 48 }, Math.random),
      want = new Float64Array(NR),
      turn = new Float64Array(NR);
    RS.forEach((g, i) => (relief[i + 1] = tone[i + 1] === 1 ? 15 : tone[i + 1] === 2 ? 9 : ((i * 7) % 5) * 2.2));
    let brk = 0,
      set = null,
      nextSet = 1e9,
      fl = -1,
      lx = 0,
      slow = 0;
    // 定盘：诸圈由内而外停到此刻的位置
    function ding(sk) {
      const n = performance.now() / 1000,
        q = 2 * Math.PI;
      set = {
        t: n,
        a: [...off],
        b: [...off].map((v, i) => {
          const g = i === 0 ? (sk || 0) * R : 0;
          return g + Math.round((v - g) / q) * q;
        }),
        f: 0,
      };
      vel.fill(0);
      nextSet = 1e9;
    }
    // 跟不上就降清晰度，不降流畅
    function perf(dt) {
      if (frz !== null) return;
      slow = dt > 0.026 ? slow + 1 : Math.max(0, slow - 0.5);
      if (slow > 45 && D > 0.9) {
        D = Math.max(0.85, D * 0.8);
        cv.width = W * D;
        cv.height = H * D;
        slow = 0;
      }
    }
    const cn = n => {
      const d = '零一二三四五六七八九';
      return n < 10 ? d[n] : (n < 20 ? '' : d[(n / 10) | 0]) + '十' + (n % 10 ? d[n % 10] : '');
    };
    function frame(T) {
      raf = requestAnimationFrame(frame);
      if (t0 === null) t0 = T;
      let t = (T - t0) / 1000;
      if (frz !== null) t = frz;
      const gap = (T - (last || T)) / 1000,
        dt = Math.min(0.05, gap);
      // 机器实在画不动（多半没有显卡），开场直接收起
      if (op && frz === null && gap > 0.25 && gap < 2 && ++bad > 8) {
        shan();
        return;
      }

      if (op && t > 10.6) root.classList.add('qj-yu');
      if (op && t >= END) shan();
      if (still && !op && T - drawn < 200) return;
      last = drawn = T;
      const L = lst(now());
      view(op ? t : END);
      cam.a += (op ? 0 : 1) * (ms.ty || 0) * 2.2;
      if (!op) {
        const n = T / 1000;
        brk += ((set ? 0 : 1) - brk) * Math.min(1, dt * 1.5);
        if (set) {
          const u = n - set.t;
          let all = true;
          for (let i = 0; i < NR; i++) {
            const k = sm(i * 0.045, 1.5 + i * 0.045, u);
            off[i] = set.a[i] + (set.b[i] - set.a[i]) * k;
            if (k < 1) all = false;
          }
          if (all && !set.f) {
            set.f = n;
            pu = { x: 0, y: 0, t: 0.001 };
            fl = 0;
          }
          if (set.f && n - set.f > 7) {
            set = null;
            nextSet = n + 38;
            for (let i = 0; i < NR; i++) {
              want[i] = 0;
              turn[i] = n + Math.random() * 3;
              vel[i] = 0;
            }
          }
        } else {
          for (let i = 0; i < NR; i++) {
            if (n > turn[i]) {
              const z = Math.random();
              want[i] =
                still || z < 0.16
                  ? 0
                  : (Math.random() < 0.5 ? -1 : 1) * (z > 0.86 ? 0.5 + Math.random() * 0.5 : 0.05 + Math.random() * 0.22) * (i === 0 ? 0.5 : 1);
              turn[i] = n + (z > 0.86 ? 1.2 : 2.5) + Math.random() * (z > 0.86 ? 1.2 : 6);
            }
            if (!grab) vel[i] += (want[i] - vel[i]) * Math.min(1, dt * (Math.abs(vel[i]) > 1.2 ? 0.9 : 1.7));
            if (!grab || Math.abs(i - grab.i) > 9) off[i] += vel[i] * dt;
          }
          if (n > nextSet && !grab && !still) ding();
        }
      }
      rot[0] = L * R + off[0] + (op ? -(1 - sm(0, 10.6, t)) * 2 * Math.PI * 2 : 0);
      for (let i = 1; i < NR; i++) {
        const a = 0.45 + i * 0.035,
          b = 10.4 + i * 0.03;
        rot[i] = op ? -spin[i - 1] * (1 - sm(a, b, t)) : off[i];
        zz[i] = op
          ? Math.sin(i * 0.42 - t * 2.6) * 26 * sm(1, 2.5, t) * (1 - sm(9.6, 11, t)) + relief[i] * sm(1, 3, t)
          : relief[i] + Math.sin((T / 1000) * (0.23 + pz[i] * 0.3) + pz[i] * 40) * 5 * brk + (i === hot ? 16 : 0) * ms.k;
        en[i] = op ? sm(3.5 + i * 0.03, 4.5 + i * 0.03, t) : 0;
      }
      en[0] = op ? sm(3.4, 4.3, t) * 1 : 0;
      const fm = (fmk = op ? sm(6.2, 8, t) : 0);
      ms.k += (ms.g - ms.k) * Math.min(1, dt * 6);
      fl = fl < 0 ? -1 : fl + dt * 900;
      if (fl > 1500) fl = -1;
      lx += ((op ? t * 0.55 : T / 9000 + (ms.lx || 0) * 0.9) - lx) * Math.min(1, dt * 3);
      perf(dt);
      pu.t += dt / 1.3;
      gl.viewport(0, 0, cv.width, cv.height);
      gl.clearColor(0, 0, 0, 1);
      if (op) ph.style.opacity = sm(9.2, 11.8, t);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      const fade = op ? sm(0, 0.9, t) : 1,
        tm = frz !== null ? frz : (T / 1000) % 3600;
      const use = p => {
        gl.useProgram(p.p);
        gl.uniform4f(p.u('uC'), cam.x, cam.y, cam.s, W < 760 ? 0.0085 : 0.0155);
        gl.uniform2f(p.u('uT'), Math.cos(cam.a * R), Math.sin(cam.a * R));
        gl.uniform2f(p.u('uV'), W, H);
        gl.uniform1fv(p.u('uR'), rot);
        gl.uniform1fv(p.u('uZ'), zz);
        gl.uniform1fv(p.u('uE'), en);
        gl.uniform1f(p.u('uFade'), fade * (p === pG ? 1 : (1 - 0.62 * fmk) * (op ? 1 - sm(8.7, 10.2, t) : 1)));
        gl.uniform1fv(p.u('uTone'), tone);
        gl.uniform1f(p.u('uL'), lx);
      };
      gl.enable(gl.DEPTH_TEST);
      gl.disable(gl.BLEND);
      use(pB);
      gl.uniform4f(pB.u('uQ'), RMAX + 130, 0, 0, 0);
      gl.uniform1f(pB.u('uB'), RMAX + 130);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      use(pW);
      gl.bindVertexArray(vR);
      for (const k of [0, 1]) {
        gl.uniform1f(pW.u('uSide'), k);
        gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, (SEG + 1) * 2, RS.length);
      }
      use(pR);
      gl.uniform1f(pR.u('uFl'), fl < 0 ? -999 : fl);
      gl.uniform1fv(pR.u('uR2'), rot);
      gl.uniform1f(pR.u('uHot'), op ? -1 : hot);
      gl.bindVertexArray(vR);
      gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, (SEG + 1) * 2, RS.length);
      gl.bindVertexArray(null);
      use(pS);
      gl.uniform4f(pS.u('uQ'), X0, 0, 0, 0);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, tS);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
      gl.depthMask(false);
      use(pL);
      const ln = (a, r0, r1, w, al) => {
          gl.uniform4f(pL.u('uQ'), a, r0, r1, w);
          gl.uniform4f(pL.u('uK'), 0.86, 0.2, 0.11, al);
          gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
        },
        la = op ? 0 : 1;
      if (la > 0) {
        for (const a of [0, 90, 180, 270]) ln(a * R, X0, RMAX, 0.6, 0.75 * la);
        ln((180 - 206.885) * R + rot[0], ((90 - 49.3) / 145) * R0, mix(X0, RMAX, la), 1.5, la);
      }
      use(pG);
      gl.bindTexture(gl.TEXTURE_2D, tA);
      gl.uniform1f(pG.u('uTm'), tm);
      {
        const m = W < 760,
          bw = m ? 0.9 : Math.min(0.6, (H * 1.5) / W),
          bh = (bw * W) / 3 / H;
        gl.uniform4f(pG.u('uBox'), 0, m ? 0.4 : 0.5, bw, bh);
      }
      gl.uniform1f(pG.u('uForm'), 0);
      gl.uniform1f(pG.u('uIdle'), op || still ? 0 : 1);
      gl.uniform3f(pG.u('uM'), ms.x, ms.y, op || still ? 0 : ms.k);
      gl.uniform3f(pG.u('uP'), pu.x, pu.y, pu.t < 1 ? pu.t : 0);
      gl.bindVertexArray(vG);
      if ((op && t < 8.7) || (!op && (pu.t < 1 || ms.k > 0.02))) {
        gl.uniform1f(pG.u('uGhost'), 1);
        gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, nG);
      }
      gl.uniform1f(pG.u('uGhost'), 0);
      gl.uniform1f(pG.u('uForm'), fm);
      gl.uniform1f(pG.u('uRain'), op ? Math.max(0, (t - 8.7) / 2.9) : 0);
      gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, nG);
      gl.depthMask(true);
      gl.bindVertexArray(null);
    }
    function text() {
      const t = now(),
        a = md(180 - 206.885 + lst(t)),
        d = new Date(t),
        n2 = n => String(n).padStart(2, '0');
      $('.qj-pan-gz').textContent = pillars(t).join(' ');
      $('.qj-pan-inf').textContent =
        `${d.getFullYear()}.${n2(d.getMonth() + 1)}.${n2(d.getDate())} ${n2(d.getHours())}:${n2(d.getMinutes())}，斗柄指${Z[Math.floor(md(a + 15) / 30)]}`;
    }
    // ---- 手
    const tip = $('.qj-pan-tip');
    const at = e => {
      const b = cv.getBoundingClientRect();
      return [e.clientX - b.left, e.clientY - b.top];
    };
    function hov(e) {
      const [ex, ey] = at(e),
        p = pick(ex, ey),
        w = what(p);
      ms.x = p[0];
      ms.y = p[1];
      ms.g = w ? 1 : 0;
      ms.lx = (ex / W) * 2 - 1;
      ms.ty = e.pointerType === 'mouse' ? (ey / H) * 2 - 1 : 0;
      hot = w ? p.i : -1;
      if (w) {
        tip.innerHTML = '';
        tip.append(w[0]);
        const b = document.createElement('b');
        b.textContent = w[1];
        tip.append(b);
        const tw = tip.offsetWidth;
        tip.style.transform = `translate(${Math.min(W - tw - 8, Math.max(8, ex + 16))}px,${Math.max(8, ey - 46)}px)`;
      }
      tip.style.opacity = w ? 1 : 0;
    }
    cv.addEventListener('pointermove', e => {
      if (op) return;
      if (grab) {
        const p = pick(...at(e)),
          d = (md(p[3] - grab.a + 180) - 180) * R,
          n = performance.now(),
          h = Math.max(8, n - grab.t) / 1000;
        grab.m += Math.abs(d);
        for (let i = 0; i < NR; i++) {
          const f = Math.exp(-Math.abs(i - grab.i) * 0.42);
          off[i] += d * f;
          vel[i] = 0.6 * vel[i] + (0.4 * d * f) / h;
        }
        grab.a = p[3];
        grab.t = n;
      }
      hov(e);
    });
    cv.addEventListener('pointerdown', e => {
      if (op) {
        skip();
        return;
      }
      const p = pick(...at(e)),
        i = p.i;
      hov(e);
      if (i < 0) return;
      grab = { i, a: p[3], t: performance.now(), m: 0, p };
      if (set) {
        set = null;
        nextSet = performance.now() / 1000 + 30;
      }
      vel.fill(0);
      try {
        cv.setPointerCapture(e.pointerId);
      } catch (_) {}
    });
    const up = e => {
      if (!grab) return;
      if (grab.m < 0.02 && e.type === 'pointerup') {
        pu = { x: grab.p[0], y: grab.p[1], t: 0.001 };
        fl = Math.max(0, grab.p[2] - 60);
      }
      if (performance.now() - grab.t > 90) vel.fill(0);
      grab = null;
      if (e.pointerType !== 'mouse')
        setTimeout(() => {
          ms.g = 0;
          hot = -1;
          tip.style.opacity = 0;
        }, 1600);
    };
    cv.addEventListener('pointerup', up);
    cv.addEventListener('pointercancel', up);
    cv.addEventListener('pointerleave', () => {
      if (!grab) {
        ms.g = 0;
        hot = -1;
        tip.style.opacity = 0;
      }
    });
    const skip = () => {
      if (op) shan();
    };
    // 要真的滚开了才算跳过：触控板的余势、随手按下的 ⌘ 都不算
    addEventListener('scroll', () => scrollY > 60 && skip(), { passive: true });
    addEventListener('keydown', e => e.key === 'Escape' && skip());
    $('.qj-pan-skip').onclick = skip;
    $('.qj-pan-fix').onclick = () => ding();
    $('.qj-pan-re').onclick = () => {
      tip.style.opacity = 0;
      hot = -1;
      scrollTo({ top: 0, behavior: 'instant' });
      kai();
    };
    $('.qj-pan-out').onclick = () => {
      shan();
      const b = hero.querySelector('.qj-pan-in');
      b && b.focus({ preventScroll: true });
    };
    const stars = ui.querySelectorAll('[data-star]');
    stars.forEach(
      b =>
        (b.onclick = () => {
          sel = b.dataset.star;
          tS = tex(chi(), tS);
          stars.forEach(o => o.classList.toggle('on', o === b));
          ding(sel === '北极' ? 0 : md(K.l.find(v => v[0] === sel)[2] - lst(now()) + 180) - 180);
        }),
    );
    // 滚出视野就停；显卡把画布收走了，回到山中，下次再开重做一份
    new IntersectionObserver(es => {
      seen = es[es.length - 1].isIntersecting;
      last = 0;
      run();
    }).observe(hero);
    cv.addEventListener('webglcontextlost', () => {
      shan();
      lost();
    });
    addEventListener('resize', () => {
      if (!calm) size();
    });
    text();
    setInterval(() => {
      if (!calm) text();
    }, 20000);
    tA = tex(atlas());
    tS = tex(chi());
    form();
    vG = buf(GI, [4, 4, 4]);
    vR = buf(RI, [4, 4]);
    nG = GI.length / 12;
    // at：停在开场的某一秒，截图核对用
    return {
      kai,
      pan,
      at(t) {
        kai();
        frz = t;
      },
      cells,
      get off() {
        return [...off];
      },
    };
  }

  // 画布与浮在上面的字
  function build() {
    const cv = document.createElement('canvas');
    cv.className = 'qj-pan-cv';
    cv.setAttribute('role', 'img');
    cv.setAttribute('aria-label', '罗盘：天池里是此刻的星图，外面四十余圈，指到哪一圈显示圈名');
    const ui = document.createElement('div');
    ui.className = 'qj-pan';
    ui.innerHTML = `<div class="qj-pan-s"><p class="qj-pan-t" aria-hidden="true">潜蛟阁</p>
<p class="qj-pan-v">只手<button type="button" data-star="斗宿">攀南斗</button>，翻身<button type="button" data-star="北极">倚北辰</button>。<br>举头天外望，无我这般人。</p>
<p class="qj-pan-gz"></p><p class="qj-pan-inf"></p>
<div class="qj-pan-b"><button type="button" class="qj-pan-fix" title="诸圈停到此刻的位置">定盘</button><button type="button" class="qj-pan-re">重看开场</button><button type="button" class="qj-pan-out">回山中</button></div></div>
<button type="button" class="qj-pan-skip">跳过</button><div class="qj-pan-tip"></div>`;
    hero.querySelector('.qj-hero-img').after(cv);
    hero.append(ui);
    const drop = () => {
      cv.remove();
      ui.remove();
      inst = null;
    };
    let p = null;
    try {
      p = make(cv, ui, drop);
    } catch (e) {
      console.error(e);
    }
    if (!p) drop();
    return p;
  }

  let inst = null;
  const font = new FontFace('QJ Pan', `url(${hero.dataset.panFont})`, { weight: '900' });
  document.fonts.add(font);
  const ready = Promise.race([font.load().catch(() => {}), new Promise(r => setTimeout(r, 3000))]);
  // how：'kai' 开场，'pan' 开盘。没有 WebGL2 就照常显示大图
  window.QJPan = how =>
    ready.then(() => {
      if (how === 'kai' && scrollY > 60) root.classList.remove('qj-kai'); // 刷新时停在页面中段的，不打扰
      if (how === 'kai' && !root.classList.contains('qj-kai')) return null;
      inst = inst || build();
      if (inst) inst[how]();
      else root.classList.remove('qj-kai');
      return inst;
    });
})();
