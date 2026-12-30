/* Інструменти 3D: склеювання форм в одну модель (щоб телефон не гальмував), небо, частинки */
const T = THREE; T.ColorManagement.legacyMode = false;
const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), COL = c => new T.Color(c), clamp = T.MathUtils.clamp, lerp = T.MathUtils.lerp;
const G = {
  sph: new T.SphereGeometry(1, 16, 11), lo: new T.SphereGeometry(1, 9, 6), ico: new T.IcosahedronGeometry(1, 0), cone: new T.ConeGeometry(1, 1, 9), spk: new T.ConeGeometry(1, 1, 5, 1, true),
  box: new T.BoxGeometry(1, 1, 1), cyl: new T.CylinderGeometry(1, 1, 1, 16), disc: new T.CircleGeometry(1, 20),
  body: new T.LatheGeometry(new T.SplineCurve([[0, 0], [.42, .03], [.6, .22], [.62, .45], [.53, .72], [.5, .9], [.46, 1.1], [.3, 1.28], [0, 1.35]].map(p => new T.Vector2(...p))).getPoints(16), 20),
};
Object.keys(G).forEach(k => { if (G[k].index) G[k] = G[k].toNonIndexed(); });
/* Одна мала текстура на всю гру: у кожному каналі свій матеріал. R дошки, G фарбований метал, B камінь і листя, A тканина */
const TEX = (() => {
  const n = 256, d = new Uint8Array(n * n * 4), h = (x, y, s) => { const q = Math.sin(x * 127.1 + y * 311.7 + s * 74.7) * 43758.5453; return q - Math.floor(q); };
  const noise = (u, v, px, py, s) => { const x = u * px, y = v * py, a = Math.floor(x), b = Math.floor(y), f = x - a, g = y - b, k = t => t * t * (3 - 2 * t), w = (i, j) => h((a + i) % px, (b + j) % py, s); return lerp(lerp(w(0, 0), w(1, 0), k(f)), lerp(w(0, 1), w(1, 1), k(f)), k(g)); };
  const scr = Array.from({ length: 26 }, (_, i) => [h(i, 1, 9), h(i, 2, 9), .03 + h(i, 3, 9) * .09, (h(i, 4, 9) - .5) * .5]);
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    const u = x / n, v = y / n, o = (y * n + x) * 4, p = Math.floor(v * 6), e = Math.abs(v * 6 - p - .5) * 2, cut = Math.abs(((u + h(p, 0, 5)) % 1) - .5) < .005;
    let wood = .5 + (h(p, 0, 1) - .5) * .26 + (noise(u, v, 5, 90, p + 2) - .5) * .4 + (noise(u, v, 16, 128, 3) - .5) * .16; if (e > .93 || cut) wood = .12;
    let met = .5 + (noise(u, v, 4, 4, 4) - .5) * .22 + (noise(u, v, 24, 6, 6) - .5) * .12 + (noise(u, v, 128, 128, 8) - .5) * .05; for (const q of scr) { const a = u - q[0], b = v - q[1] - a * q[3]; if (a > 0 && a < q[2] && Math.abs(b) < .003) met += .2; }
    const st = .5 + (noise(u, v, 6, 6, 11) - .5) * .4 + (noise(u, v, 18, 18, 12) - .5) * .42 + (noise(u, v, 60, 60, 13) - .5) * .22, cl = .5 + Math.sin(u * 402.1) * .06 + Math.sin(v * 402.1) * .06 + (noise(u, v, 8, 8, 14) - .5) * .22;
    [wood, met, st, cl].forEach((q, i) => d[o + i] = clamp(q, 0, 1) * 255);
  }
  const t = new T.DataTexture(d, n, n, T.RGBAFormat); t.wrapS = t.wrapT = T.RepeatWrapping; t.magFilter = T.LinearFilter; t.minFilter = T.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true; return t;
})();
const RAMP = (() => { const a = [70, 70, 78, 120, 186, 236, 255, 255], t = new T.DataTexture(new Uint8Array(a.flatMap(v => [v, v, v, 255])), 8, 1, T.RGBAFormat); t.minFilter = t.magFilter = T.LinearFilter; t.needsUpdate = true; return t; })();
const MAT = new T.MeshToonMaterial({ vertexColors: true, gradientMap: RAMP }), LAMB = new T.MeshLambertMaterial({ vertexColors: true }), GLOW = new T.MeshBasicMaterial({ vertexColors: true }), RIM = { value: COL('#9fc4ff') };
/* текстура, світні вікна й контрове світло в одному шейдері */
MAT.onBeforeCompile = q => {
  q.uniforms.tx = { value: TEX }; q.uniforms.rim = RIM;
  q.vertexShader = 'attribute vec3 tuv;varying vec3 vT;\n' + q.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvT=tuv;');
  q.fragmentShader = 'uniform sampler2D tx;uniform vec3 rim;varying vec3 vT;\n' + q.fragmentShader
    .replace('#include <color_fragment>', '#include <color_fragment>\nvec4 tq=texture2D(tx,vT.xy);float tk=floor(vT.z+.5);float tv=tk<.5?tq.r:tk<1.5?tq.g:tk<2.5?tq.b:tk<3.5?tq.a:.5;diffuseColor.rgb*=1.+(tv-.5)*(tk<.5?1.35:tk<1.5?.95:tk<2.5?.62:.9);')
    .replace('#include <output_fragment>', 'if(tk>3.5)outgoingLight=vColor.rgb*(tk>4.5?1.:1.12);else{float fr=1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.);outgoingLight+=rim*fr*fr*fr*.34*(.35+.65*clamp(normal.y*.5+.5,0.,1.));}\n#include <output_fragment>');
};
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
const KIND = { wood: 0, metal: 1, stone: 2, cloth: 3, glow: 4, flat: 6 };
const _e = new T.Euler(), _q = new T.Quaternion();
/* Batch: додаєш скільки завгодно форм — виходить одна модель */
class Batch {
  constructor(k = 'metal') { this.a = []; this.base = null; this.k = k; }
  as(k) { this.k = k; return this; }   // матеріал для наступних форм
  at(x, y, z, k = 1, ry = 0) { this.base = new T.Matrix4().compose(V(x, y, z), new T.Quaternion().setFromEuler(new T.Euler(0, ry, 0)), typeof k === 'number' ? V(k, k, k) : V(...k)); return this; }
  add(g, c, p, s = 1, r = [0, 0, 0], shear = 0) {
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
        const ao = kd > 3 ? 1 : .8 + .2 * clamp(N[o + 1] * .8 + .7, 0, 1); C[o] = c.r * ao; C[o + 1] = c.g * ao; C[o + 2] = c.b * ao;   // знизу темніше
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
