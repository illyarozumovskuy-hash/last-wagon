/* ===== КУЛІ, СПАЛАХИ Й ВОГОНЬ ===== */
/* Геометрія з кольором і прозорістю в кожній вершині: куля зі світінням і хвостом малюється за один виклик */
function rgba(list) {
  const P = [], C = [], v = V(0, 0, 0); list.forEach(([geo, col, a, pos, sc, rot]) => {
    const q = geo.index ? geo.toNonIndexed() : geo, m = new T.Matrix4().compose(V(...(pos || [0, 0, 0])), new T.Quaternion().setFromEuler(new T.Euler(...(rot || [0, 0, 0]))), typeof sc === 'number' ? V(sc, sc, sc) : V(...sc)), p = q.attributes.position, c = COL(col);
    for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).applyMatrix4(m); P.push(v.x, v.y, v.z); C.push(c.r, c.g, c.b, typeof a === 'function' ? a(v) : a); }
  }); const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('color', new T.Float32BufferAttribute(C, 4)); g.computeBoundingSphere(); return g;
}
const FXM = new T.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, side: T.DoubleSide }), fxGeo = {}, tailG = new T.ConeGeometry(1, 1, 10, 6, true).rotateX(-Math.PI / 2).translate(0, 0, -.5);
/* куля летить уздовж +z; k: hero, snipe, help, orb (турель), ball (гармата) */
function shotMesh(k, c, s = 1) {
  const key = k + c, L = { hero: 1.9, snipe: 3.6, help: 1.4, orb: 1.7, ball: 2.2 }[k], w = { hero: .19, snipe: .16, help: .15, orb: .24, ball: .36 }[k];
  if (!fxGeo[key]) { const fade = a => q => a * Math.max(0, 1 + q.z / L) ** 1.6, l = [[tailG, c, fade(.8), 0, [w * 1.25, w * 1.25, L]], [tailG, '#ffffff', fade(.75), 0, [w * .55, w * .55, L * .6]]];
    if (k === 'orb') l.push([G.sph, c, .4, 0, w * 1.9], [G.sph, c, .95, 0, w * 1.15], [G.sph, '#ffffff', 1, 0, w * .65]);
    else if (k === 'ball') l.push([G.sph, '#ff8a2b', .45, 0, w * 1.35], [G.sph, '#241530', 1, 0, w], [G.sph, '#8a7a98', 1, [w * .3, w * .4, w * .55], w * .28]);
    else l.push([G.sph, c, .4, [0, 0, .04], [w * 1.7, w * 1.7, w * 2.7]], [G.sph, c, 1, [0, 0, .06], [w, w, w * 2]], [G.sph, '#fffdf0', 1, [0, 0, .1], [w * .6, w * .6, w * 1.5]]); fxGeo[key] = rgba(l); }
  const m = new T.Mesh(fxGeo[key], FXM); m.scale.setScalar(s); m.renderOrder = 3; return m;
}
/* зірка-спалах, завжди обличчям до камери */
const starG = r => { const s = new T.Shape(); for (let i = 0; i < 16; i++) { const a = i / 16 * 6.2832, q = i % 2 ? r : i % 4 ? .72 : 1; s[i ? 'lineTo' : 'moveTo'](Math.cos(a) * q, Math.sin(a) * q); } return new T.ShapeGeometry(s); };
function starMesh(c) { const k = 'st' + c; if (!fxGeo[k]) { const s = starG(.36); fxGeo[k] = rgba([[new T.CircleGeometry(1, 18), c, .3, 0, 1.05], [s, c, 1, [0, 0, .01], 1.25], [s, '#fffdf0', 1, [0, 0, .02], .7]]); } const m = new T.Mesh(fxGeo[k], FXM); m.renderOrder = 4; m.quaternion.copy(cam.quaternion); m.rotateZ(Math.random() * 6); return m; }
function flash(p, c, k = .3) { const m = starMesh(c); m.position.copy(p); m.scale.setScalar(k * 1.9); W.s.add(m); g.beams.push({ m, l: .085 }); }
/* ---- вогонь: клуби, що ростуть і міняють колір від білого до диму; усі за один виклик ---- */
const FIRE = { max: 340, a: [], m: null, o: new T.Object3D(), c: new T.Color() }, RAMPS = [['#fffbd8', '#ffe15a', '#ff9a2b', '#f0502a', '#6a3a4a'], ['#ffffff', '#b8f2ff', '#58b8ff', '#4a6cf0', '#4a3a78']].map(r => r.map(c => COL(c)));
function fpuff(x, y, z, vx, vy, vz, l, s, r = 0) { if (FIRE.a.length < FIRE.max) FIRE.a.push({ x, y, z, vx, vy, vz, l, t: 0, s, r, q: Math.random() * 6 }); }
function jet(p, to, r, dt, wide = 1) {   // струмінь дугою від дула p до точки to: спершу рівно, далі падає за край даху
  let n = (jet.k || 0) + dt * 120; jet.k = n % 1; for (n |= 0; n-- > 0;) { const w = .3 * wide; if (FIRE.a.length < FIRE.max) FIRE.a.push({ x: p.x, y: p.y, z: p.z, p, to: V(to.x + rnd(-w, w) * 1.6, to.y + rnd(-w, w), to.z + rnd(-w, w)), l: rnd(.36, .5), t: rnd(0, dt), s: rnd(.42, .62) * wide, r, q: Math.random() * 6 }); }
}
function stepFire(dt) {
  if (g) g.zs.forEach(z => { if (z.fire > 0 && alive(z)) { z.fire -= dt; if (Math.random() < dt * 26) { const q = ZOMBIES[z.t].k; fpuff(z.p.x + rnd(-.35, .35) * q, z.p.y + rnd(.3, 1.6) * q, z.p.z + rnd(.1, .5) * q, -1.5, rnd(1.8, 3.2), 0, .45, rnd(.24, .42) * q, z.fr || 0); } } });
  if (!FIRE.m) { if (!FIRE.a.length) return; FIRE.m = new T.InstancedMesh(new T.IcosahedronGeometry(1, 1), new T.MeshBasicMaterial(), FIRE.max); FIRE.m.frustumCulled = false; FIRE.m.setColorAt(0, COL('#fff')); W.s.add(FIRE.m); }
  const M = FIRE.m, o = FIRE.o; FIRE.a = FIRE.a.filter(f => (f.t += dt) < f.l); FIRE.a.forEach((f, i) => {
    const k = f.t / f.l; if (f.to) { const h = 1 - (1 - k) ** 1.7; f.x = lerp(f.p.x, f.to.x, h); f.z = lerp(f.p.z, f.to.z, h); f.y = f.p.y + (f.to.y - f.p.y) * k ** 2.6 + .3 * Math.sin(k * Math.PI); } else { f.x += f.vx * dt; f.y += f.vy * dt; f.z += f.vz * dt; f.vy += 2.4 * dt; } o.position.set(f.x, f.y, f.z); o.rotation.set(f.q + f.t * 5, f.q, 0); o.scale.setScalar(Math.max(.01, f.s * (k < .55 ? .42 + 1.05 * k : 1 - (k - .55) * 1.7))); o.updateMatrix(); M.setMatrixAt(i, o.matrix);
    const R = RAMPS[f.r], q = k * 4, j = Math.min(3, q | 0); M.setColorAt(i, FIRE.c.copy(R[j]).lerp(R[j + 1], q - j));
  }); M.count = FIRE.a.length; M.visible = M.count > 0; M.instanceMatrix.needsUpdate = true; M.instanceColor.needsUpdate = true;
}
