/* Інструменти 3D: склеювання форм в одну модель (щоб телефон не гальмував), небо, частинки */
const T = THREE; T.ColorManagement.legacyMode = false;
const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), COL = c => new T.Color(c), clamp = T.MathUtils.clamp, lerp = T.MathUtils.lerp;
const G = {
  sph: new T.SphereGeometry(1, 16, 11), lo: new T.SphereGeometry(1, 9, 6), ico: new T.IcosahedronGeometry(1, 0), cone: new T.ConeGeometry(1, 1, 9), spk: new T.ConeGeometry(1, 1, 5, 1, true),
  box: new T.BoxGeometry(1, 1, 1), cyl: new T.CylinderGeometry(1, 1, 1, 16), disc: new T.CircleGeometry(1, 20), cl: new T.CylinderGeometry(1, 1, 1, 8),
  body: new T.LatheGeometry(new T.SplineCurve([[0, 0], [.42, .03], [.6, .22], [.62, .45], [.53, .72], [.5, .9], [.46, 1.1], [.3, 1.28], [0, 1.35]].map(p => new T.Vector2(...p))).getPoints(16), 20),
};
Object.keys(G).forEach(k => { if (G[k].index) G[k] = G[k].toNonIndexed(); });
/* Дві текстури на всю гру, у кожному каналі висота свого матеріалу: з неї шейдер робить і колір, і рельєф, і блиск.
   TEX: R дошки, G фарбований метал, B камінь, A тканина. TEX2: R цегла, G хвоя й листя, B іржа та бруд, A шаруваті скелі */
const TN = 512, _pr = (() => { const a = new Float32Array(8192); let s = 1234567; for (let i = 0; i < 8192; i++) { s = (s * 1103515245 + 12345) & 0x7fffffff; a[i] = s / 0x7fffffff; } return a; })();
const hsh = (a, b, s) => _pr[(a * 73 + b * 1571 + s * 619) & 8191];
const noi = (u, v, px, py, s) => { const x = u * px, y = v * py, a = Math.floor(x), b = Math.floor(y); let f = x - a, g = y - b; f = f * f * (3 - 2 * f); g = g * g * (3 - 2 * g); const a0 = a % px, a1 = (a + 1) % px, b0 = b % py, b1 = (b + 1) % py, p = hsh(a0, b0, s), q = hsh(a0, b1, s); return (p + (hsh(a1, b0, s) - p) * f) * (1 - g) + (q + (hsh(a1, b1, s) - q) * f) * g; };
const fbm = (u, v, p, s, o = 4) => { let r = 0, a = .5, t = 0; for (let i = 0; i < o; i++) { r += noi(u, v, p << i, p << i, s + i) * a; t += a; a *= .52; } return r / t; };
const cell = (u, v, n, s) => { const x = u * n, y = v * n, a = Math.floor(x), b = Math.floor(y); let d1 = 9, d2 = 9, id = 0; for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) { const p = (a + i + n) % n, q = (b + j + n) % n, dx = a + i + .15 + hsh(p, q, s) * .7 - x, dy = b + j + .15 + hsh(p, q, s + 1) * .7 - y, d = Math.sqrt(dx * dx + dy * dy); if (d < d1) { d2 = d1; d1 = d; id = hsh(p, q, s + 2); } else if (d < d2) d2 = d; } return [d1, d2 - d1, id]; };
const dataTex = (n, f, an = 4) => { const d = new Uint8Array(n * n * 4); for (let y = 0, o = 0; y < n; y++) for (let x = 0; x < n; x++) { const q = f(x / n, y / n); for (let i = 0; i < 4; i++) d[o++] = q[i] < 0 ? 0 : q[i] > 1 ? 255 : q[i] * 255; } const t = new T.DataTexture(d, n, n, T.RGBAFormat); t.wrapS = t.wrapT = T.RepeatWrapping; t.magFilter = T.LinearFilter; t.minFilter = T.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = an; t.needsUpdate = true; return t; };
const TEX = (() => {
  const h = (a, b, s) => hsh(a, b, s), scr = Array.from({ length: 40 }, (_, i) => [h(i, 1, 9), h(i, 2, 9), .03 + h(i, 3, 9) * .13, (h(i, 4, 9) - .5) * .6, .0012 + h(i, 5, 9) * .0018]);
  return dataTex(TN, (u, v) => {
    const p = Math.floor(v * 6), pv = v * 6 - p, e = Math.abs(pv - .5) * 2, off = h(p, 0, 5), su = (u + off) % 1, cut = Math.abs(su - .5) < .003, kx = h(p, 3, 7), kn = Math.hypot((((su - kx) % 1 + 1) % 1 - .12) * 9, (pv - .5) * 1.6);   // сучок
    const warp = v + (noi(u, v, 6, 6, 21) - .5) * .02 + Math.exp(-kn * kn * 5) * .02, gr = noi(u, warp, 4, 72, p + 2), fine = noi(u, v, 20, 250, 3);
    let wood = .52 + (h(p, 0, 1) - .5) * .22 + (gr - .5) * .42 + (fine - .5) * .09 - Math.exp(-kn * kn * 14) * .3; if (gr > .83) wood -= .16; if (e > .94) wood = .08 + (1 - e) * 2; if (cut) wood = .1; const nl = Math.hypot((Math.abs(su - .5) - .02) * 160, (Math.abs(pv - .5) - .3) * 26); if (nl < 1) wood = .2;
    let met = .5 + (fbm(u, v, 4, 4, 3) - .5) * .16 + (noi(u, v, 180, 180, 8) - .5) * .05; for (const q of scr) { const a = u - q[0], b = v - q[1] - a * q[3]; if (a > 0 && a < q[2] && Math.abs(b) < q[4]) met = .9; }
    const c = cell(u, v, 9, 40), st = .56 + (fbm(u, v, 6, 11, 4) - .5) * .7 + (c[2] - .5) * .16 - clamp(.07 - c[1], 0, .07) * 6;
    const wa = Math.sin(u * TN * .785), wb = Math.sin(v * TN * .785), cl = .5 + (((u * TN / 8 | 0) + (v * TN / 8 | 0)) % 2 ? wa : wb) * .13 + (fbm(u, v, 5, 14, 3) - .5) * .34;
    return [wood, met, st, cl];
  });
})();
const TEX2 = dataTex(TN, (u, v) => {
  const ro = Math.floor(v * 14), bv = v * 14 - ro, bu = (u * 7 + (ro % 2) * .5) % 7, bc = Math.floor(bu), bx = bu - bc, ed = Math.min(bx * 2, (1 - bx) * 2, bv, 1 - bv); let br = ed < .07 ? .16 : .56 + (hsh(bc, ro, 50) - .5) * .42 + (noi(u, v, 90, 90, 51) - .5) * .22; if (hsh(bc, ro, 52) > .95) br = .22;
  const nd = noi(u, v, 120, 26, 60), lf = .3 + nd * .45 + (fbm(u, v, 10, 61, 3) - .5) * .7, ru = fbm(u, v, 3, 70, 6), wv = v + (fbm(u, v, 3, 80, 3) - .5) * .12, sr = .5 + (noi(u, (wv % 1 + 1) % 1, 2, 16, 82) - .5) * .7 + (noi(u, (wv % 1 + 1) % 1, 5, 64, 83) - .5) * .35 + (noi(u, v, 70, 70, 84) - .5) * .16;
  return [br, lf, clamp((ru - .5) * 3 + .5, 0, 1), sr];
});
/* спільні для всіх матеріалів значення: небо, фара, світло вікон, сила рельєфу й сяйва */
const UU = { rim: { value: COL('#9fc4ff') }, skA: { value: COL('#16264f') }, skB: { value: COL('#4b7f8c') }, gnd: { value: COL('#2f5d50') }, bmp: { value: 1 }, glw: { value: 1 }, hl: { value: new T.Vector4(13, 1, 0, 0) }, tt: { value: 0 }, off: { value: 0 } }, RIM = UU.rim;
const HEADL = 'uniform vec4 hl;float headl(vec3 w){vec2 d=vec2(w.x-hl.x+9.,w.z);float a=abs(d.y)/max(d.x,.1);return hl.y*smoothstep(9.,11.5,d.x)*(1.-smoothstep(12.,40.,d.x))*(1.-smoothstep(.12,.3,a))*(1.-smoothstep(4.,9.,w.y));}\n';
/* м'які тіні: 9 проб замість 17, на око однаково, а відеокарті легше */
{ const c = T.ShaderChunk.shadowmap_pars_fragment, a = c.indexOf('shadow = (', c.indexOf('defined( SHADOWMAP_TYPE_PCF )')), e = '( 1.0 / 17.0 );', b = c.indexOf(e, a); if (a > 0 && b > 0) T.ShaderChunk.shadowmap_pars_fragment = c.slice(0, a) + 'shadow = (' + ['dx0,dy0', '0.,dy0', 'dx1,dy0', 'dx0,0.', '0.,0.', 'dx1,0.', 'dx0,dy1', '0.,dy1', 'dx1,dy1'].map(q => `texture2DCompare(shadowMap,shadowCoord.xy+vec2(${q}),shadowCoord.z)`).join('+') + ')/9.;' + c.slice(b + e.length); }
const MAT = new T.MeshStandardMaterial({ vertexColors: true }), GLOW = new T.MeshBasicMaterial({ vertexColors: true });
/* PBR: у кожного матеріалу свій рельєф, шорсткість і металевість; подряпини до голого металу, іржа, цегла, хвоя */
MAT.extensions = { derivatives: true, shaderTextureLOD: true };
MAT.onBeforeCompile = q => {
  Object.assign(q.uniforms, UU, { tx: { value: TEX }, tx2: { value: TEX2 } });
  q.vertexShader = 'attribute vec3 tuv;varying vec3 vT;varying vec3 vW;varying float vS;\n' + q.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvT=tuv;vS=0.;').replace('#include <project_vertex>', '#include <project_vertex>\nvec4 wq=vec4(transformed,1.);\n#ifdef USE_INSTANCING\nwq=instanceMatrix*wq;vS=(floor(fract(instanceMatrix[3][2]*7.31)*50.)+1.)/51.;\n#endif\nvW=(modelMatrix*wq).xyz;');
  q.fragmentShader = 'uniform sampler2D tx,tx2;uniform vec3 rim,skA,skB,gnd;uniform float bmp,glw,off;varying vec3 vT;varying vec3 vW;varying float vS;\n' + HEADL + `
float hq(vec4 a,vec4 b,float k){return k<.5?a.r:k<1.5?a.g:k<2.5?a.b:k<3.5?a.a:k<7.5?b.r:k<8.5?b.g:k<10.5?b.a:.5;}
float h1(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
vec3 bump(vec3 sp,vec3 N,vec2 dH,float fd){vec3 sX=dFdx(sp),sY=dFdy(sp),a=cross(sY,N),b=cross(N,sX);float det=dot(sX,a)*fd;return normalize(abs(det)*N-sign(det)*(dH.x*a+dH.y*b));}
` + q.fragmentShader
    .replace('#include <color_fragment>', `#include <color_fragment>
float tk=floor(vT.z+.5),win=0.;vec2 uv0=tk>11.5?vec2(vW.x+off,vW.z+vW.y)*1.5:vT.xy;float pt=smoothstep(.42,.75,dot(vColor.rgb,vec3(.3,.6,.1)));bool lum=tk>3.5&&tk<6.5;vec4 ta=texture2D(tx,uv0),tb=texture2D(tx2,uv0);float tv=hq(ta,tb,tk),wear=texture2D(tx2,vT.xy*.31).b,ro=.85,me=0.,hs=.02;if(tk<.5||(tk>1.5&&tk<2.5))tv=mix(tv,.52,pt*.78);
if(tk<.5){diffuseColor.rgb*=.42+1.16*tv;ro=.86-.2*tv;hs=.05*(1.-pt*.9);}
else if(tk<1.5){float sc=smoothstep(.74,.86,tv),ru=smoothstep(.8,.98,wear+(ta.b-.5)*.5);diffuseColor.rgb*=.78+.44*tv;ro=.36+.2*ta.b;me=.25;diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.5,.52,.55),sc*.45);me=mix(me,.8,sc);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.2,.085,.04)*(.5+ta.b),ru*.42);ro=mix(ro,.95,ru);me*=1.-ru;hs=.012+.03*ru;if(ru>.05)tv=mix(tv,ta.b,ru);}
else if(tk<2.5){diffuseColor.rgb*=(.42+1.12*tv)*(1.-.2*pt);hs=.09*(1.-pt*.9);}
else if(tk<3.5){diffuseColor.rgb*=.5+tv;ro=.95;hs=.014;}
else if(tk>6.5&&tk<7.5){diffuseColor.rgb*=tv<.25?1.25-tv:.5+.9*tv;diffuseColor.rgb*=.72+.5*wear;hs=.06;}
else if(tk>7.5&&tk<8.5){diffuseColor.rgb*=.3+1.3*tv;diffuseColor.rgb+=vec3(.05,.045,0.)*tv*tv*vColor.g;ro=.8;hs=.1;}
else if(tk>8.5&&tk<9.5){vec2 m=vT.xy/.42,c=floor(m/vec2(1.5,1.9)),f=fract(m/vec2(1.5,1.9));float w=step(.24,f.x)*step(f.x,.76)*step(.26,f.y)*step(f.y,.78);diffuseColor.rgb*=.5+.9*tb.r;if(w>.5){float r=h1(c+floor(vS*51.+.5)*1.7);win=step(.62,r);diffuseColor.rgb=win>.5?mix(vec3(1.,.55,.18),vec3(1.,.8,.42),h1(c+3.))*(.55+.45*f.y):vec3(.03,.035,.06);ro=.2;}hs=.04;}
else if(tk>9.5&&tk<10.5){diffuseColor.rgb*=.4+1.2*tv;ro=.95;hs=.14;}
else if(tk>11.5){tv=ta.b;diffuseColor.rgb*=.12+1.5*tv;diffuseColor.rgb*=mix(vec3(1.12,1.02,.92),vec3(.9,.96,1.08),texture2D(tx,uv0*.27).b);hs=.05;ro=.9;}
else if(tk>10.5){diffuseColor.rgb*=.8+.4*ta.b;diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(.72,.62,.7),smoothstep(.6,.9,wear)*.6);tv=ta.b;ro=.48;hs=.016;}

#ifndef NOVAR
if(vS>0.)diffuseColor.rgb*=.8+.4*vS;
#endif
`)
    .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=ro;').replace('#include <metalnessmap_fragment>', 'float metalnessFactor=me;')
    .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
vec2 dx=dFdx(uv0),dy=dFdy(uv0);if(!lum&&bmp>.5&&win<.5&&vViewPosition.z<44.){float k=tk>8.5&&tk<9.5?7.:tk>10.5?2.:tk;float h0=hq(ta,tb,k);vec4 gx,gy;if(k>6.5){gx=texture2DGradEXT(tx2,uv0+dx,dx,dy);gy=texture2DGradEXT(tx2,uv0+dy,dx,dy);}else{gx=texture2DGradEXT(tx,uv0+dx,dx,dy);gy=texture2DGradEXT(tx,uv0+dy,dx,dy);}vec2 dH=vec2(hq(gx,gx,k)-h0,hq(gy,gy,k)-h0)*hs;normal=bump(-vViewPosition,normal,dH,faceDirection);}`)
    .replace('#include <output_fragment>', `if(lum)outgoingLight=vColor.rgb*(tk>4.5?1.:1.12*glw);else if(win>.5)outgoingLight=diffuseColor.rgb*1.1*glw;else{
vec3 vd=normalize(vViewPosition);float fr=1.-clamp(dot(normal,vd),0.,1.);outgoingLight+=rim*fr*fr*fr*.2*(.35+.65*clamp(normal.y*.5+.5,0.,1.));
vec3 rv=inverseTransformDirection(reflect(-vd,normal),viewMatrix);vec3 sk=mix(skB,skA,smoothstep(.02,.6,rv.y));sk=mix(gnd*.5,sk,smoothstep(-.12,.06,rv.y))+skB*exp(-abs(rv.y-.05)*9.)*.7;float gl=(1.-ro)*(1.-ro);outgoingLight+=sk*mix(vec3(.05),diffuseColor.rgb*1.4+.1,me)*(gl+.5*pow(fr,4.)*(1.-ro))*2.4;
outgoingLight+=diffuseColor.rgb*vec3(1.,.8,.48)*headl(vW)*1.5;}
#include <output_fragment>`);
};
/* однакові деталі, що рухаються (зомбі, колеса), теж малюємо гуртом: сама модель невидима, її місце щокадру йде в спільну */
const MATA = MAT.clone(); MATA.defines = { ...MATA.defines, NOVAR: 1 }; MATA.onBeforeCompile = MAT.onBeforeCompile; MATA.extensions = MAT.extensions;
const AUTO = new Set(), auto = m => { m.layers.mask = 0; AUTO.add(m); return m; };
/* коробка зі знятими фасками: краї ловлять світло */
const boxes = {};
function cbox(w, h, d) {
  const key = [w, h, d].map(v => v.toFixed(3)).join(); if (boxes[key]) return boxes[key];
  const S = [w / 2, h / 2, d / 2], b = Math.min(.055, Math.min(w, h, d) * .26), P = [], N = [], pt = (s, ax) => S.map((v, i) => s[i] * (i === ax ? v : v - b));
  const tri = (a, c, e) => { let u = V(...a), v = V(...c), q = V(...e), n = v.clone().sub(u).cross(q.clone().sub(u)).normalize(); if (n.dot(u.clone().add(v).add(q)) < 0) { [v, q] = [q, v]; n.negate(); } [u, v, q].forEach(k => { P.push(k.x, k.y, k.z); N.push(n.x, n.y, n.z); }); }, quad = (a, c, e, f) => { tri(a, c, e); tri(a, e, f); };
  for (let ax = 0; ax < 3; ax++) { const i = (ax + 1) % 3, j = (ax + 2) % 3, s = (x, y, z) => { const r = []; r[ax] = x; r[i] = y; r[j] = z; return r; };
    for (const x of [-1, 1]) quad(...[[-1, -1], [1, -1], [1, 1], [-1, 1]].map(q => pt(s(x, ...q), ax)));
    for (const y of [-1, 1]) for (const z of [-1, 1]) quad(pt(s(-1, y, z), i), pt(s(1, y, z), i), pt(s(1, y, z), j), pt(s(-1, y, z), j)); }
  for (const x of [-1, 1]) for (const y of [-1, 1]) for (const z of [-1, 1]) tri(pt([x, y, z], 0), pt([x, y, z], 1), pt([x, y, z], 2));
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); return boxes[key] = g;
}
const PBOX = G.box.clone(), LOD = (v, f) => { const o = Batch.lod; Batch.lod = v; try { return f(); } finally { Batch.lod = o; } };
const KIND = { wood: 0, metal: 1, stone: 2, cloth: 3, glow: 4, flat: 6, brick: 7, leaf: 8, facade: 9, rock: 10, skin: 11, gravel: 12 };
const _e = new T.Euler(), _q = new T.Quaternion();
/* Batch: додаєш скільки завгодно форм — виходить одна модель */
class Batch {
  constructor(k = 'metal') { this.a = []; this.base = null; this.k = k; }
  as(k) { this.k = k; return this; }   // матеріал для наступних форм
  at(x, y, z, k = 1, ry = 0) { this.base = new T.Matrix4().compose(V(x, y, z), new T.Quaternion().setFromEuler(new T.Euler(0, ry, 0)), typeof k === 'number' ? V(k, k, k) : V(...k)); return this; }
  add(g, c, p, s = 1, r = [0, 0, 0], shear = 0) {
    if (Batch.lod) { const q = typeof s === 'number' ? [s, s, s] : s, L = Batch.lod; if (g === G.sph && Math.max(...q) < L) g = G.lo; else if (g === G.cyl && Math.max(q[0], q[2]) < L * .55) g = G.cl; else if (g === G.box && Math.min(...q) < L * .45) g = PBOX; }   // дрібне здалеку не потребує багато трикутників
    if (g === G.box) { const q = typeof s === 'number' ? [s, s, s] : s; g = cbox(...q.map(Math.abs)); s = 1; }
    const m = new T.Matrix4().compose(V(...p), _q.setFromEuler(_e.set(...r)), typeof s === 'number' ? V(s, s, s) : V(...s));
    if (shear) { const h = new T.Matrix4(); h.elements[9] = shear; h.elements[13] = -shear * p[2]; m.premultiply(h); }
    if (this.base) m.premultiply(this.base);
    this.a.push([g, m, c.isColor ? c : COL(c), KIND[this.k]]); return this;
  }
  build(mat = MAT, parent) {
    let n = 0; this.a.forEach(q => n += q[0].attributes.position.count);
    const P = new Float32Array(n * 3), N = new Float32Array(n * 3), C = new Float32Array(n * 3), U = new Float32Array(n * 3), e1 = V(), e2 = V(), v = V(), nm = new T.Matrix3(); let o = 0;
    for (const [g, m, c, kd] of this.a) {
      const p = g.attributes.position, q = g.attributes.normal; nm.getNormalMatrix(m);
      for (let i = 0; i < p.count; i++, o += 3) {
        v.fromBufferAttribute(p, i).applyMatrix4(m).toArray(P, o); v.fromBufferAttribute(q, i).applyMatrix3(nm).normalize().toArray(N, o);
        const ao = kd > 3 && kd < 7 ? 1 : .8 + .2 * clamp(N[o + 1] * .8 + .7, 0, 1); C[o] = c.r * ao; C[o + 1] = c.g * ao; C[o + 2] = c.b * ao;   // знизу темніше
        if (i % 3 === 2) { const a = o - 6, b = o - 3; e1.set(P[b] - P[a], P[b + 1] - P[a + 1], P[b + 2] - P[a + 2]); e2.set(P[o] - P[a], P[o + 1] - P[a + 1], P[o + 2] - P[a + 2]); e1.cross(e2); const x = Math.abs(e1.x), y = Math.abs(e1.y), z = Math.abs(e1.z), I = y >= x && y >= z ? [0, 2] : x > z ? [2, 1] : [0, 1]; for (const q of [a, b, o]) { U[q] = P[q + I[0]] * .42; U[q + 1] = P[q + I[1]] * .42; U[q + 2] = kd; } }
      }
    }
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.BufferAttribute(P, 3)); g.setAttribute('normal', new T.BufferAttribute(N, 3)); g.setAttribute('color', new T.BufferAttribute(C, 3)); g.setAttribute('tuv', new T.BufferAttribute(U, 3));
    const o3 = new T.Mesh(g, mat); if (mat === MAT) o3.castShadow = o3.receiveShadow = true; if (parent) parent.add(o3); return o3;
  }
}
const one = (g, c, p, s, r, par, mat) => new Batch().add(g, c, p, s, r).build(mat, par);

/* Сцена з небом */
const SKY_DAY = ['#3f8fc4', '#86c5cf', '#ffd9a0', '#ffb184', '#f58d73'], SKY_FIRE = ['#3b1c52', '#7c2f63', '#d2503f', '#f98d4a', '#ffbf5e'];
function world(sky, fogC, near, far) {
  const s = new T.Scene(), c = document.createElement('canvas'); c.width = 4; c.height = 256;
  const x = c.getContext('2d'), g = x.createLinearGradient(0, 0, 0, 256); [0, .35, .58, .74, 1].forEach((p, i) => g.addColorStop(p, sky[i])); x.fillStyle = g; x.fillRect(0, 0, 4, 256);
  const t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding; s.background = t; s.fog = new T.Fog(fogC, near, far);
  s.add(new T.HemisphereLight('#ffe9d0', '#7f8fa6', .8));
  const l = new T.DirectionalLight('#fff0d0', .85); l.position.set(9, 15, 8); s.add(l, l.target); s.sun = l; return s;
}
const blobM = new T.MeshBasicMaterial({ color: '#241030', transparent: true, opacity: .2, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
const blob = (par, r = .6) => { const o = new T.Mesh(G.disc, blobM); o.rotation.x = -Math.PI / 2; o.scale.setScalar(r); par.add(o); return o; };
const addCloud = (s, x, y, z, k) => { const b = new Batch();[[0, 0, 1], [1.1, -.2, .75], [-1.1, -.25, .7], [.4, .45, .7]].forEach(a => b.add(G.lo, '#fff1de', [a[0], a[1], 0], [a[2], a[2] * .62, a[2] * .6])); const o = b.build(CLOUDM, s); o.position.set(x, y, z); o.scale.setScalar(k); return o; };
const CLOUDM = new T.MeshBasicMaterial({ vertexColors: true, fog: false });
function palm(b, x, y, z, k = 1, lean = .25) {
  b.at(x, y, z, k); for (let i = 0; i < 7; i++) b.add(G.cyl, '#a8683f', [lean * i * i * .045, .25 + i * .48, 0], [.2 - i * .013, .54, .2 - i * .013]);
  const tx = lean * 1.62 + .05; for (let i = 0; i < 7; i++) { const a = i / 7 * 6.283, c = Math.cos(a), s = Math.sin(a);[[.5, .13, -.05, .6], [1.15, -.02, -.5, .55], [1.6, -.38, -1, .4]].forEach(q => { const m = new T.Euler(0, -a, q[2], 'YXZ'), e = new T.Euler().setFromQuaternion(new T.Quaternion().setFromEuler(m)); b.add(G.lo, i % 2 ? '#2f8f57' : '#57b45a', [tx + c * q[0], 3.45 + q[1], s * q[0]], [q[3], .045, .23], [e.x, e.y, e.z]); }); }
  [0, 2, 4].forEach(a => b.add(G.lo, '#6b3f2a', [tx + Math.cos(a) * .22, 3.3, Math.sin(a) * .22], .17)); b.base = null;
}
function arch(b, c1, c2, w) { [-1, 1].forEach(s => { b.add(G.cyl, c1, [s * w, 1.2, 0], [.17, 2.4, .17]).add(G.lo, c2, [s * w, 2.5, 0], .27); }); b.add(G.box, c2, [0, 2.15, 0], [w * 2, .55, .16]); for (let i = 0; i < 8; i++)for (let j = 0; j < 2; j++)if ((i + j) % 2) b.add(G.box, '#fff8ec', [(i - 3.5) * w * .23, 2.02 + j * .26, .07], [w * .23, .26, .08]); }

/* Частинки */
const parts = [], partM = {};
function burst(sc, p, c, n = 12, v = 2.6) {
  for (let i = 0; i < n && parts.length < 160; i++) {
    const q = Array.isArray(c) ? c[i % c.length] : c, o = new T.Mesh(G.ico, partM[q] = partM[q] || new T.MeshBasicMaterial({ color: q }));
    o.position.copy(p); o.scale.setScalar(rnd(.08, .16)); o.v = V(rnd(-.75, .75) * v, Math.random() * v + 1, rnd(-.75, .75) * v); o.l = .9; o.sc = sc; sc.add(o); parts.push(o);
  }
}
function stepParts(dt) { for (let i = parts.length; i--;) { const o = parts[i]; o.l -= dt; o.v.y -= 9 * dt; o.position.addScaledVector(o.v, dt); o.scale.multiplyScalar(1 - dt * 1.2); if (o.l < 0) { o.sc.remove(o); parts.splice(i, 1); } } }
