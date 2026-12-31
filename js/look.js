/* ===== ГРАФІКА =====
   густе оточення одним малюванням, земля з рельєфом і калюжами, дзеркальні відбиття, промені світла, сяйво, кольори як у кіно.
   GFX.q: 0 легка (без усього важкого), 1 телефон, 2 гарна */
const GFX = { sc: 1, q: 0, post: 0, refl: 0, bloom: 1, inst: new Map(), dirty: true, off: 0, wet: 0, bw: [1, 0, 0, 0] };
/* ---- 1. Instancing: усі дерева, будинки й скелі ---- */
const _o = new T.Object3D();
const INS = new Map();
function drawAuto() {   // збираємо зомбі й колеса у спільні моделі
  INS.forEach(q => q.n = 0);
  for (const m of AUTO) { let p = m, v = m.visible; while (p.parent) { p = p.parent; v = v && p.visible; } if (p !== W.s) { if ((m._u = (m._u || 0) + 1) > 900) AUTO.delete(m); continue; } m._u = 0; if (!v) continue;
    let q = INS.get(m.geometry); if (!q) INS.set(m.geometry, q = { n: 0, m: null, max: 0 }); if (q.n >= q.max) { const old = q.m; q.max = q.max ? q.max * 2 : 12; q.m = new T.InstancedMesh(m.geometry, MATA, q.max); q.m.frustumCulled = false; q.m.castShadow = q.m.receiveShadow = true; q.m.matrixAutoUpdate = false; if (old) { q.m.instanceMatrix.array.set(old.instanceMatrix.array); W.s.remove(old); old.dispose(); } W.s.add(q.m); }
    m.matrixWorld.toArray(q.m.instanceMatrix.array, q.n++ * 16); }
  INS.forEach(q => { q.m.count = q.n; q.m.visible = q.n > 0; if (q.n) q.m.instanceMatrix.needsUpdate = true; });
}
function propMesh(geo) { let m = GFX.inst.get(geo); if (!m) { m = new T.InstancedMesh(geo, MAT, W.props.length); m.frustumCulled = false; m.receiveShadow = true; m.matrixAutoUpdate = false; m.setColorAt(0, COL('#fff')); m.count = 0; m.far = W.fark.some(a => a.includes(geo)); m.renderOrder = m.far ? .5 : .2; W.s.add(m); GFX.inst.set(geo, m); } return m; }
/* усі моделі світу завантажуємо у відеокарту одразу, щоб у дорозі не було ривків */
function preload() { [...W.kinds, ...W.fark].flat().forEach(q => { const m = propMesh(q); m.count = 1; m.visible = true; }); const z = Object.keys(ZOMBIES).map(t => zMesh(t).g); z.forEach(o => { o.position.set(0, -60, 0); W.s.add(o); }); if (!WX.m) wxInit(); if (!ST.a) stormInit(); [ST.a, ST.b, WX.m].forEach(m => m.visible = true); W.s.updateMatrixWorld(); drawAuto(); R.setRenderTarget(GFX.post ? PP.rt : null); R.render(W.s, cam); R.setRenderTarget(null); z.forEach(o => { W.s.remove(o); }); [ST.a, ST.b, WX.m].forEach(m => m.visible = false); GFX.dirty = true; }
function drawProps() {
  const N = GFX.q ? W.props.length : 110;
  if (GFX.dirty) {
    GFX.dirty = false; GFX.inst.forEach(m => m.count = 0);
    W.props.forEach((o, i) => { if (i >= N) return; const m = propMesh(o.geometry); o.updateMatrix(); o.im = m; o.ix = m.count; m.setMatrixAt(m.count, o.matrix); m.setColorAt(m.count++, o.tint); });
    GFX.inst.forEach(m => { m.visible = m.count > 0; m.castShadow = GFX.q > 1 && !m.far; m.instanceColor.needsUpdate = true; });
  }
  W.props.forEach((o, i) => { if (i >= N) return; const a = o.im.instanceMatrix.array, k = o.ix * 16; a[k + 12] = o.position.x; a[k + 13] = o.visible ? o.position.y : -500; }); GFX.inst.forEach(m => { if (m.count) m.instanceMatrix.needsUpdate = true; });
  /* світло вуличних ліхтарів */
  let n = 0; W.props.forEach((o, i) => { if (i >= N || !o.visible || !o.geometry.lamp || n >= 40) return; const k = o.scale.x, [lx, ly, lz] = o.geometry.lamp; _o.rotation.set(0, 0, 0); _o.position.set(o.position.x + lx * k, 0, o.position.z + lz * k); _o.scale.set(k, k * ly / 4.4, k); _o.updateMatrix(); W.cones.setMatrixAt(n, _o.matrix); _o.position.y = .04; _o.scale.setScalar(k * 3.4); _o.updateMatrix(); W.pools.setMatrixAt(n++, _o.matrix); });
  W.cones.count = W.pools.count = n; W.cones.visible = W.pools.visible = n > 0; W.cones.instanceMatrix.needsUpdate = W.pools.instanceMatrix.needsUpdate = true;
}
/* ---- 5. Volumetric Light: м'який промінь із порошинками ---- */
function beamMat(c, op) {
  const m = new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending, uniforms: { c: { value: COL(c) }, o: { value: op }, tt: UU.tt },
    vertexShader: 'varying vec2 u;varying vec3 n,v,w;void main(){u=uv;vec4 p=vec4(position,1.);vec3 q=normal;\n#ifdef USE_INSTANCING\np=instanceMatrix*p;q=mat3(instanceMatrix)*q;\n#endif\nw=(modelMatrix*p).xyz;vec4 e=modelViewMatrix*p;v=-e.xyz;n=normalMatrix*q;gl_Position=projectionMatrix*e;}',
    fragmentShader: 'uniform vec3 c;uniform float o,tt;varying vec2 u;varying vec3 n,v,w;float h(vec3 p){return sin(p.x*1.1+sin(p.y*1.7+tt*.4)*1.3)*sin(p.y*1.4+tt*.3)*sin(p.z*1.3+p.x*.6);}void main(){float f=abs(dot(normalize(n),normalize(v)));float a=o*pow(f,1.6)*pow(clamp(u.y,0.,1.),1.5)*(.82+.3*h(w*.8+vec3(tt*1.3,0.,0.)))*smoothstep(1.,.93,u.y);gl_FragColor=vec4(c*a,1.);\n#include <encodings_fragment>\n}' });
  m.opacity = op; m.onBeforeRender = () => { }; return m;
}
function lampBeam(mesh) { mesh.onBeforeRender = () => { const m = mesh.material; m.uniforms.o.value = m.opacity * (GFX.post ? 2.6 : .6); m.uniformsNeedUpdate = true; }; return mesh; }
/* ---- земля: ліс, бруківка з калюжами, піщані брижі, сніг ---- */
const GT = () => dataTex(TN, (u, v) => {
  const a = fbm(u, v, 8, 100, 5), bl = noi(u, v, 230, 110, 105), grass = .5 + (a - .5) * .8 + (bl - .5) * .5, c = cell(u, v, 11, 110), c2 = cell(u, v, 5, 114), asp = .62 + (c[2] - .5) * .16 + (noi(u, v, 150, 150, 113) - .5) * .28 - clamp(.05 - c[1], 0, .05) * 7 - clamp(.022 - c2[1], 0, .022) * 9;
  const wv = v + (fbm(u, v, 3, 120, 3) - .5) * .13, sand = .5 + Math.sin(wv * 6.2832 * 14) * .26 + (noi(u, v, 170, 170, 122) - .5) * .2 + (fbm(u, v, 5, 123, 3) - .5) * .3, snow = .5 + (fbm(u, v, 5, 130, 4) - .5) * .9 + (noi(u, v, 160, 160, 133) - .5) * .12;
  return [grass, asp, sand, snow];
}, 8);
function groundMat() {
  const m = new T.MeshStandardMaterial({ color: BIOMES[0].ground }), U = m.userData.u = { gt: { value: GT() }, tx: { value: TEX }, bw: { value: new T.Vector4(1, 0, 0, 0) }, off: UU.off, wet: { value: 0 }, rf: { value: null }, rk: { value: 0 }, rm: { value: new T.Matrix4() }, tr: { value: new T.Vector3(-10, 8, 1) } };
  m.extensions = { derivatives: true, shaderTextureLOD: true };
  m.onBeforeCompile = q => {
    Object.assign(q.uniforms, UU, U); q.vertexShader = 'uniform mat4 rm;varying vec3 vW;varying vec4 vR;\n' + q.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\nvec4 wq=modelMatrix*vec4(transformed,1.);vW=wq.xyz;vR=rm*wq;');
    q.fragmentShader = 'uniform sampler2D gt,tx,rf;uniform vec4 bw;uniform vec3 tr,skA,skB;uniform float off,wet,rk,bmp,tt,glw;varying vec3 vW;varying vec4 vR;\n' + HEADL + `
vec3 bump(vec3 sp,vec3 N,vec2 dH,float fd){vec3 sX=dFdx(sp),sY=dFdy(sp),a=cross(sY,N),b=cross(N,sX);float det=dot(sX,a)*fd;return normalize(abs(det)*N-sign(det)*(dH.x*a+dH.y*b));}
float gh(vec2 p){return dot(texture2D(gt,p),bw);}
` + q.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
vec2 gp=vec2(vW.x+off,vW.z),g1=gp/8.;float h0=gh(g1),h2=dot(texture2D(gt,gp.yx/24.+.37),bw),big=texture2D(tx,gp/48.).b,mid=texture2D(tx,gp/16.+.2).b;
float hh=h0*.7+h2*.3;vec3 bs=diffuseColor.rgb;
diffuseColor.rgb*=.4+1.2*hh;diffuseColor.rgb*=1.+.35*bw.y-.12*bw.w;
float dirt=smoothstep(.5,.72,big*.6+mid*.5)*bw.x;diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.13,.085,.05)*(.45+1.1*h0),dirt*.75);diffuseColor.rgb+=bs*vec3(.35,.5,0.)*smoothstep(.55,.8,h0)*bw.x*(1.-dirt)*.6;
diffuseColor.rgb*=mix(1.,.72+.56*mid,bw.y+bw.z*.7);diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(.78,.9,1.12),bw.w*smoothstep(.6,.3,hh)*.8);
float pud=smoothstep(.56,.44,big*.62+mid*.42)*wet,ro=.95-.12*bw.w;diffuseColor.rgb*=1.-.35*wet;diffuseColor.rgb*=1.-.55*pud;ro=mix(ro,.55,wet);ro=mix(ro,.12,pud);`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=ro;')
      .replace('#include <normal_fragment_maps>', `vec2 dx=dFdx(g1),dy=dFdy(g1);if(bmp>.5&&vViewPosition.z<56.){normal=bump(-vViewPosition,normal,vec2(dot(texture2DGradEXT(gt,g1+dx,dx,dy),bw)-h0,dot(texture2DGradEXT(gt,g1+dy,dx,dy),bw)-h0)*dot(bw,vec4(.34,.16,.3,.34))*(1.-pud*.95),faceDirection);}`)
      .replace('#include <output_fragment>', `
if(rk>.01){vec3 nw=inverseTransformDirection(normal,viewMatrix);vec2 rp=(texture2D(tx,gp*.21+vec2(tt*.05,tt*.03)).ba+texture2D(tx,gp.yx*.17-vec2(tt*.04,-tt*.05)).ab-1.)*.011*pud;vec2 ru=vR.xy/vR.w+rp+nw.xz*.05*(1.-pud);vec3 rc=texture2D(rf,ru).rgb*.4;float s=mix(.03,.006,pud);rc+=texture2D(rf,ru+vec2(0.,s)).rgb*.2+texture2D(rf,ru-vec2(0.,s)).rgb*.2+texture2D(rf,ru+vec2(s*.5,s*.5)).rgb*.1+texture2D(rf,ru-vec2(s*.5,s*.5)).rgb*.1;float fr=pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),2.);outgoingLight=mix(outgoingLight,rc,rk*wet*mix(.12,.62,pud)*(.55+.45*fr));}
else if(wet>.01)outgoingLight+=mix(skB,skA,.6)*pud*.22;
outgoingLight+=diffuseColor.rgb*vec3(1.,.8,.48)*headl(vec3(vW.x,0.,vW.z))*3.2;
float az=abs(vW.z),ins=smoothstep(tr.x-1.,tr.x+1.5,vW.x)*(1.-smoothstep(tr.y-1.5,tr.y+1.,vW.x));outgoingLight+=(diffuseColor.rgb+.015)*vec3(1.,.62,.26)*ins*smoothstep(1.2,2.6,az)*exp(-max(az-2.4,0.)*.75)*(.75+.25*sin((vW.x)*5.7))*tr.z;
#include <output_fragment>`);
  }; return m;
}
/* ---- 3. Planar Reflections: мокра земля міста ---- */
const RF = { cam: null, rt: null, m: new T.Matrix4() };
function reflect() {
  const on = GFX.q > 1 && GFX.refl && GFX.wet > .02 && RD.dk < .5, U = W.gm.userData.u; U.rk.value = on ? 1 : 0; if (!on || (GFX.fr & 1 && RF.rt)) return;
  if (!RF.rt) { RF.rt = new T.WebGLRenderTarget(16, 16, { type: GFX.ht || T.UnsignedByteType, stencilBuffer: true }); RF.cam = new T.PerspectiveCamera(); U.rf.value = RF.rt.texture; }
  const w = Math.round(R.domElement.width / 2.6), h = Math.round(R.domElement.height / 2.6); if (RF.rt.width !== w || RF.rt.height !== h) RF.rt.setSize(w, h);
  const c = RF.cam; cam.updateMatrixWorld(); const e = cam.matrixWorld.elements, p = V(e[12], -e[13], e[14]), f = V(-e[8], e[9], -e[10]), up = V(e[4], -e[5], e[6]); c.position.copy(p); c.up.copy(up); c.lookAt(p.clone().add(f)); c.projectionMatrix.copy(cam.projectionMatrix); c.projectionMatrixInverse.copy(cam.projectionMatrixInverse); c.updateMatrixWorld();
  U.rm.value.set(.5, 0, 0, .5, 0, .5, 0, .5, 0, 0, .5, .5, 0, 0, 0, 1).multiply(c.projectionMatrix).multiply(c.matrixWorldInverse);
  const hide = [W.gmesh, W.tuft, W.pools, W.rain].filter(m => m && m.visible); hide.forEach(m => m.visible = false); const bp = UU.bmp.value; UU.bmp.value = 0; R.setRenderTarget(RF.rt); R.render(W.s, c); UU.bmp.value = bp; R.shadowMap.autoUpdate = false; hide.forEach(m => m.visible = true); R.setRenderTarget(null);
}
/* ---- 4 і 6. Bloom та Color Grading ---- */
const GRADE = [   // тіні, світло, насиченість, контраст
  [[.84, 1, 1.16], [1.08, 1.02, .9], 1.12, .34], [[.9, .92, 1.2], [1.12, 1, .9], 1.14, .4], [[.94, .93, 1.14], [1.07, 1.01, .92], .98, .3], [[.86, .97, 1.13], [1.05, 1.01, .95], 1.06, .28]];
const PP = { g: GRADE[0].map(q => Array.isArray(q) ? new T.Vector3(...q) : q) };
function postInit() {
  const vs = 'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}', tri = new T.BufferGeometry(); tri.setAttribute('position', new T.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3)); tri.setAttribute('uv', new T.Float32BufferAttribute([0, 0, 2, 0, 0, 2], 2));
  PP.s = new T.Scene(); PP.c = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1); PP.q = new T.Mesh(tri); PP.q.frustumCulled = false; PP.s.add(PP.q);
  const mk = (u, f, x) => new T.ShaderMaterial({ uniforms: u, vertexShader: vs, fragmentShader: 'varying vec2 u;uniform sampler2D t;uniform vec2 d;\n' + f, depthTest: false, depthWrite: false, ...x });
  PP.br = mk({ t: { value: null }, d: { value: new T.Vector2() } }, 'vec3 p(vec2 o){vec3 c=min(texture2D(t,u+o*d).rgb,vec3(6.));float l=max(c.r,max(c.g,c.b));return c*smoothstep(1.02,1.7,l);}void main(){gl_FragColor=vec4((p(vec2(-1.,-1.))+p(vec2(1.,-1.))+p(vec2(-1.,1.))+p(vec2(1.,1.)))*.25,1.);}');
  PP.dn = mk({ t: { value: null }, d: { value: new T.Vector2() } }, 'void main(){vec3 c=texture2D(t,u).rgb*4.;c+=texture2D(t,u+d).rgb+texture2D(t,u-d).rgb+texture2D(t,u+vec2(d.x,-d.y)).rgb+texture2D(t,u+vec2(-d.x,d.y)).rgb;gl_FragColor=vec4(c/8.,1.);}');
  PP.up = mk({ t: { value: null }, d: { value: new T.Vector2() } }, 'void main(){vec3 c=(texture2D(t,u+d*vec2(-2.,0.)).rgb+texture2D(t,u+d*vec2(2.,0.)).rgb+texture2D(t,u+d*vec2(0.,2.)).rgb+texture2D(t,u+d*vec2(0.,-2.)).rgb)+2.*(texture2D(t,u+d).rgb+texture2D(t,u-d).rgb+texture2D(t,u+vec2(d.x,-d.y)).rgb+texture2D(t,u+vec2(-d.x,d.y)).rgb);gl_FragColor=vec4(c/12.,1.);}', { blending: T.AdditiveBlending, transparent: true });
  PP.fi = mk({ t: { value: null }, d: { value: new T.Vector2() }, b: { value: null }, bk: { value: 1 }, sh: { value: PP.g[0] }, hi: { value: PP.g[1] }, sc: { value: new T.Vector2(1.1, .3) }, sp: { value: .16 } }, `uniform sampler2D b;uniform float bk,sp;uniform vec3 sh,hi;uniform vec2 sc;
float L(vec3 c){return sqrt(dot(min(c,vec3(1.)),vec3(.3,.59,.11)));}
/* згладжування країв (FXAA) */
vec3 aa(){vec3 m=texture2D(t,u).rgb,n=texture2D(t,u+d*vec2(-1.,-1.)).rgb,e=texture2D(t,u+d*vec2(1.,-1.)).rgb,s=texture2D(t,u+d*vec2(-1.,1.)).rgb,w=texture2D(t,u+d).rgb;float a=L(n),b=L(e),k=L(s),g=L(w),q=L(m),lo=min(q,min(min(a,b),min(k,g))),hi2=max(q,max(max(a,b),max(k,g)));if(hi2-lo<max(.04,hi2*.09))return m;
vec2 r=vec2(-((a+b)-(k+g)),(a+k)-(b+g));float z=1./(min(abs(r.x),abs(r.y))+max((a+b+k+g)*.03,.008));r=clamp(r*z,-6.,6.)*d;vec3 A=.5*(texture2D(t,u+r*(-1./6.)).rgb+texture2D(t,u+r/6.).rgb),B=A*.5+.25*(texture2D(t,u-r*.5).rgb+texture2D(t,u+r*.5).rgb);float x=L(B);return x<lo||x>hi2?A:B;}
vec3 sharp(vec3 c){vec3 o=vec3(1.),a=min(texture2D(t,u+vec2(d.x,0.)).rgb,o)+min(texture2D(t,u-vec2(d.x,0.)).rgb,o)+min(texture2D(t,u+vec2(0.,d.y)).rgb,o)+min(texture2D(t,u-vec2(0.,d.y)).rgb,o);return max(c+clamp((min(c,o)-a*.25)*sp,-.06,.06),0.);}
void main(){vec3 c=sharp(aa())+texture2D(b,u).rgb*bk;c=mix(c,vec3(.72)+.28*(1.-exp(-(c-.72)/.28)),step(vec3(.72),c));
c=LinearTosRGB(vec4(c,1.)).rgb;float l=dot(c,vec3(.299,.587,.114));c*=mix(sh,vec3(1.),smoothstep(0.,.5,l));c*=mix(vec3(1.),hi,smoothstep(.38,.85,l));c=mix(c,c*c*(3.-2.*c),sc.y);l=dot(c,vec3(.299,.587,.114));c=mix(vec3(l),c,sc.x);
vec2 q=u-.5;c*=1.-smoothstep(.32,.95,length(q*vec2(1.,1.1)))*.38;c+=(fract(sin(dot(gl_FragCoord.xy,vec2(12.99,78.23)))*43758.55)-.5)/200.;gl_FragColor=vec4(c,1.);}`);
}
function postSize() {
  if (!GFX.post) return; const w = R.domElement.width, h = R.domElement.height, rt = (a, b, x) => new T.WebGLRenderTarget(Math.max(2, a | 0), Math.max(2, b | 0), { type: GFX.ht, ...x });
  const W2 = Math.round(w * GFX.sc), H2 = Math.round(h * GFX.sc); if (!PP.rt || PP.rt.width !== W2 || PP.rt.height !== H2) { if (PP.rt) PP.rt.dispose(); PP.rt = rt(W2, H2, { stencilBuffer: true }); } PP.fi.uniforms.sp.value = .16 + (1 - GFX.sc) * 1.1; if (PP.b && PP.bw === w && PP.bh === h) return; if (PP.b) PP.b.forEach(r => r.dispose()); PP.bw = w; PP.bh = h; const k = h > 900 ? 3 : 2; PP.b = [1, 2, 4, 8, 16].map(i => rt(w / k / i, h / k / i, { depthBuffer: false }));
}
const pass = (m, src, dst) => { m.uniforms.t.value = src.texture; m.uniforms.d.value.set(1 / src.width, 1 / src.height); PP.q.material = m; R.setRenderTarget(dst); R.render(PP.s, PP.c); };
function gradeStep(dt) { const G2 = GRADE[W.b], k = 1 - Math.exp(-dt * .8); [0, 1].forEach(i => PP.g[i].lerp(new T.Vector3(...G2[i]), k)); PP.g[2] = lerp(PP.g[2], G2[2], k); PP.g[3] = lerp(PP.g[3], G2[3], k); }
/* ---- один кадр ---- */
function draw() {
  GFX.fr = (GFX.fr || 0) + 1; W.s.matrixWorldAutoUpdate = true; W.s.updateMatrixWorld(); drawAuto(); drawProps(); W.s.matrixWorldAutoUpdate = false; R.shadowMap.autoUpdate = true; frame(); W.s.matrixWorldAutoUpdate = true;
}
function frame() {
  reflect();
  if (!GFX.post) { R.render(W.s, cam); R.shadowMap.autoUpdate = true; return; }
  R.setRenderTarget(PP.rt); R.render(W.s, cam); R.shadowMap.autoUpdate = true;
  const ac = R.autoClear, f = PP.fi.uniforms; if (GFX.bloom) { pass(PP.br, PP.rt, PP.b[0]); for (let i = 1; i < 5; i++) pass(PP.dn, PP.b[i - 1], PP.b[i]); R.autoClear = false; for (let i = 4; i > 0; i--) pass(PP.up, PP.b[i], PP.b[i - 1]); R.autoClear = ac; }
  f.b.value = PP.b[0].texture; f.bk.value = GFX.bloom ? .34 : 0; f.sc.value.set(PP.g[2], PP.g[3]); pass(PP.fi, PP.rt, null);
}
/* рівень графіки: викликається з меню налаштувань і на початку */
function lookLevel(q) {
  const gl = R.getContext(), hf = gl.getExtension('EXT_color_buffer_float') || gl.getExtension('EXT_color_buffer_half_float'); GFX.ht = R.capabilities.isWebGL2 && hf ? T.HalfFloatType : 0;
  GFX.q = q; GFX.post = q && GFX.ht ? 1 : 0; GFX.refl = q > 1; GFX.bloom = 1; GFX.dirty = true; UU.bmp.value = q ? 1 : 0; UU.glw.value = GFX.post ? 1.45 : 1; GLOW.color.setScalar(GFX.post ? 1.3 : 1); if (GFX.post && !PP.s) postInit(); postSize();
}
/* ---- стан на кожен крок ---- */
function stepLook(dt, dx) {
  const U = W.gm.userData.u, k = 1 - Math.exp(-dt * .8), B = GFX.bw; GFX.off = (GFX.off + dx) % 48; UU.tt.value += dt; B.forEach((v, i) => B[i] = lerp(v, i === W.b ? 1 : 0, k)); U.bw.value.set(...B); U.off.value = GFX.off; GFX.wet = B[1] * (1 - RD.dk); U.wet.value = GFX.wet < .02 ? 0 : GFX.wet; gradeStep(dt);
  UU.skA.value.copy(W.sky.material.uniforms.a.value); UU.skB.value.copy(W.sky.material.uniforms.b.value); UU.gnd.value.copy(W.gm.color);
  const night = clamp(1 - B[2] * .75 - B[3] * .55, .2, 1), n = g ? g.cars.length : 3; U.tr.value.set(carX(n - 1) - CAR / 2, LOCO - 4, night * (GFX.post ? 1.15 : .8)); UU.hl.value.set(LOCO + 4, night * (1 - .2 * RD.dk), 0, 0);
  if (W.rays) { const a = [.1, .05, .13, .06][W.b]; W.rays.visible = GFX.q > 0 && RD.dk < .5 && WX.s < .5 && !W.plat.visible; const u = W.rays.material.uniforms; u.o.value = lerp(u.o.value, a, k); u.c.value.lerp(COL(['#9fc6ff', '#d7a8ff', '#ffcf8a', '#d6ecff'][W.b]), k); if (W.rays.visible) { W.rayp.forEach((q, i) => { q.x -= dx; if (q.x < -45) { q.x += 90; q.z = rnd(-15, -6); } _o.position.set(q.x, 7, q.z); _o.rotation.set(0, 0, -.42); _o.scale.set(q.w, 19, 1); _o.updateMatrix(); W.rays.setMatrixAt(i, _o.matrix); }); W.rays.instanceMatrix.needsUpdate = true; } }
  if (W.rain) { W.rain.visible = GFX.q > 0 && GFX.wet > .05; W.rain.material.opacity = .26 * GFX.wet; if (W.rain.visible) { const X = cv.x; W.rainp.forEach((q, i) => { q.y -= 24 * dt; q.x -= dx * .8 + 3 * dt; if (q.y < 0) q.y += 15; if (q.x < X - 26) q.x += 52; if (q.x > X + 26) q.x -= 52; _o.position.set(q.x, q.y, q.z); _o.rotation.set(0, 0, -.16 - dx / Math.max(dt, .001) * .012); _o.scale.set(.011, q.s * .5, 1); _o.updateMatrix(); W.rain.setMatrixAt(i, _o.matrix); }); W.rain.instanceMatrix.needsUpdate = true; } }
}
function lookInit(s) {
  W.gmesh.renderOrder = 1; W.sky.renderOrder = 2;
  const cg = new T.CylinderGeometry(.16, 2.6, 4.3, 18, 1, true).translate(0, 2.15, 0); W.cones = lampBeam(new T.InstancedMesh(cg, beamMat('#ffc070', .2), 40)); W.cones.frustumCulled = false;
  W.pools = new T.InstancedMesh(new T.PlaneGeometry(2, 2).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ map: SOFT, color: '#8a5a26', transparent: true, depthWrite: false, blending: T.AdditiveBlending, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }), 40); W.pools.frustumCulled = false; s.add(W.cones, W.pools);
  W.rays = new T.InstancedMesh(new T.PlaneGeometry(1, 1), new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending, uniforms: { c: { value: COL('#9fc6ff') }, o: { value: 0 }, tt: UU.tt }, vertexShader: 'varying vec2 u;varying float k;void main(){u=uv;k=instanceMatrix[3][2];gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);}', fragmentShader: 'uniform vec3 c;uniform float o,tt;varying vec2 u;varying float k;void main(){float e=smoothstep(0.,.5,u.x)*smoothstep(1.,.5,u.x);float s=.65+.35*sin(u.x*19.+k*9.+tt*.25)*sin(u.x*7.-tt*.17+k);gl_FragColor=vec4(c*o*e*s*smoothstep(0.,.35,u.y)*smoothstep(1.,.7,u.y),1.);\n#include <encodings_fragment>\n}' }), 9); W.rays.frustumCulled = false; W.rayp = Array.from({ length: 9 }, (_, i) => ({ x: i * 10 - 45 + rnd(-3, 3), z: rnd(-15, -6), w: rnd(2.5, 5.5) })); s.add(W.rays);
  W.rain = new T.InstancedMesh(planeG, new T.MeshBasicMaterial({ color: '#c9d8ff', transparent: true, opacity: 0, depthWrite: false, side: T.DoubleSide, fog: false }), 240); W.rain.frustumCulled = false; W.rain.visible = false; W.rainp = Array.from({ length: 240 }, () => ({ x: rnd(-26, 26), y: rnd(0, 15), z: rnd(-9, 12), s: rnd(.5, 1.3) })); s.add(W.rain);
}
/* лампи тунелю: м'який ореол на стіні й промінь униз */
function tunnelLamps() {
  const h = new T.MeshBasicMaterial({ map: SOFT, color: '#c07a34', transparent: true, depthWrite: false, blending: T.AdditiveBlending }), c = beamMat('#ffbe70', .22);
  RD.tun.forEach(m => { const a = new T.Mesh(planeG, h), b = lampBeam(new T.Mesh(W.cones.geometry, c)); a.position.set(0, 4, -3.24); a.scale.setScalar(2.1); b.position.set(0, .1, -3); b.scale.set(.85, .97, .5); m.add(a, b); });
}
/* портрети героїв для депо: малюємо справжню модель один раз і зберігаємо картинку */
const PIC = {};
function heroPic(k) {
  if (PIC[k]) return PIC[k]; const n = 168, h = makeHero(HEROES[k].c, k), rt = new T.WebGLRenderTarget(n, n, { stencilBuffer: true, encoding: T.LinearEncoding }), c = new T.PerspectiveCamera(24, 1, .5, 60), cc = R.getClearColor(new T.Color()), ca = R.getClearAlpha(), bg = W.s.background, d = new Uint8Array(n * n * 4), au = R.shadowMap.autoUpdate, hl = UU.hl.value.y;
  try {
    fitHero(h, { multi: 0, dmg: 0, rate: 0, chain: 0, fix: 0, heart: 0, legs: 0 }); h.anim(0, 'idle'); h.g.position.set(0, 300, 0); h.g.rotation.y = .42; W.s.add(h.g); c.position.set(0, 301.45, 4.1); c.lookAt(0, 301.36, 0); c.updateMatrixWorld(); W.s.background = null; W.sky.visible = false; UU.hl.value.y = 0; R.shadowMap.autoUpdate = false; R.setClearColor(0, 0); R.setRenderTarget(rt); R.clear(); R.render(W.s, c); R.readRenderTargetPixels(rt, 0, 0, n, n, d);
    const e = document.createElement('canvas'); e.width = e.height = n; const x = e.getContext('2d'), im = x.createImageData(n, n); for (let y = 0; y < n; y++) for (let i = 0; i < n * 4; i++) { const v = d[(n - 1 - y) * n * 4 + i]; im.data[y * n * 4 + i] = i % 4 === 3 ? v : 255 * Math.min(1, Math.pow(v / 255, 1 / 2.2) * 1.04); } x.putImageData(im, 0, 0); PIC[k] = e.toDataURL();
  } catch (e) { PIC[k] = ''; }
  R.setRenderTarget(null); R.setClearColor(cc, ca); W.s.background = bg; W.sky.visible = true; UU.hl.value.y = hl; R.shadowMap.autoUpdate = au; W.s.remove(h.g); rt.dispose(); return PIC[k];
}

/* стежимо за плавністю: коли кадр не встигає, трохи зменшуємо роздільність самої 3D-картинки (написи лишаються чіткими), згодом пробуємо повернути */
const FP = { t: 0, n: 0, ok: 0, was: 0, a0: 0, lock: 0 };
function pace(raw) {
  if (!GFX.post || document.hidden || raw > .25) { FP.t = FP.n = 0; return; } FP.t += raw; if (++FP.n < 45) return; const a = FP.t / FP.n, now = performance.now(); FP.t = FP.n = 0; if (now < FP.lock) return;
  const set = v => { GFX.sc = v; postSize(); };
  if (FP.was) { const w = FP.was; FP.was = 0; if (a > FP.a0 * .93) { set(w); FP.lock = now + 45000; return; } }   // не допомогло: гальмує не картинка, тож повертаємо чіткість
  if (a > 1 / 53 && GFX.sc > .64) { FP.ok = 0; FP.was = GFX.sc; FP.a0 = a; set(Math.max(.62, GFX.sc - .14)); }
  else if (a < 1 / 57 && GFX.sc < .99) { if (++FP.ok > 16) { FP.ok = 0; set(Math.min(1, GFX.sc + .07)); } } else FP.ok = 0;
}
/* назва відеокарти для налаштувань */
const gpuName = () => { try { const c = R.getContext(), e = c.getExtension('WEBGL_debug_renderer_info'), n = String(e ? c.getParameter(e.UNMASKED_RENDERER_WEBGL) : ''); return (n.match(/ANGLE \([^,]*, ([^,(]*(?:\((?:TM|R)\)[^,(]*)*)/) || [0, n])[1].replace(/\((TM|R)\)/g, '').replace(/ Direct3D.*| \(0x.*/, '').trim().slice(0, 48); } catch (e) { return ''; } };
