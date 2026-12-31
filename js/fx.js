/* ===== КУЛІ, СПАЛАХИ Й ВОГОНЬ ===== */
/* Геометрія з кольором і прозорістю в кожній вершині: куля зі світінням і хвостом малюється за один виклик */
function rgba(list) {
  const P = [], C = [], v = V(0, 0, 0); list.forEach(([geo, col, a, pos, sc, rot]) => {
    const q = geo.index ? geo.toNonIndexed() : geo, m = new T.Matrix4().compose(V(...(pos || [0, 0, 0])), new T.Quaternion().setFromEuler(new T.Euler(...(rot || [0, 0, 0]))), typeof sc === 'number' ? V(sc, sc, sc) : V(...sc)), p = q.attributes.position, c = COL(col);
    for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).applyMatrix4(m); P.push(v.x, v.y, v.z); C.push(c.r, c.g, c.b, typeof a === 'function' ? a(v) : a); }
  }); const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('color', new T.Float32BufferAttribute(C, 4)); g.computeBoundingSphere(); return g;
}
const FXM = new T.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, side: T.DoubleSide }), fxGeo = {}, tailG = new T.ConeGeometry(1, 1, 10, 6, true).rotateX(-Math.PI / 2).translate(0, 0, -.5);
/* куля летить уздовж +z: тонкий слід, що тане ззаду, і маленька голівка. k: hero, snipe, help, orb (турель), ball (гармата) */
function shotMesh(k, c, s = 1) {
  const key = k + c, L = { hero: 2.1, snipe: 3.6, help: 1.7, orb: 1.7, ball: 1.5 }[k], w = { hero: .068, snipe: .06, help: .055, orb: .06, ball: .17 }[k];
  if (!fxGeo[key]) { const fade = a => q => a * Math.max(0, 1 + q.z / L) ** 1.3; fxGeo[key] = rgba(k === 'ball' ? [[tailG, '#8d8798', fade(.4), 0, [w, w, L]], [G.sph, '#2b2333', 1, 0, w], [G.sph, '#6d6478', 1, [w * .3, w * .45, w * .4], w * .35]] : [[tailG, c, fade(.7), 0, [w, w, L]], [G.sph, '#fff6e2', .95, [0, 0, 0], [w * .95, w * .95, w * 3]]]); }
  const m = new T.Mesh(fxGeo[key], FXM); m.scale.set(s, s, 1); m.renderOrder = 3; return m;
}
/* м'який малий відблиск біля дула: без зірок і без блимання */
const softT = () => { const c = document.createElement('canvas'), x = c.getContext('2d'); c.width = c.height = 64; const q = x.createRadialGradient(32, 32, 0, 32, 32, 32); q.addColorStop(0, 'rgba(255,255,255,1)'); q.addColorStop(.35, 'rgba(255,255,255,.75)'); q.addColorStop(.7, 'rgba(255,255,255,.22)'); q.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = q; x.fillRect(0, 0, 64, 64); return new T.CanvasTexture(c); };
const SOFT = softT(), planeG = new T.PlaneGeometry(2, 2), glowM = {};
function flash(p, c, k = .3) { const m = new T.Mesh(planeG, glowM[c] = glowM[c] || new T.MeshBasicMaterial({ map: SOFT, color: c, transparent: true, opacity: .5, depthWrite: false })); m.quaternion.copy(cam.quaternion); m.position.copy(p); m.scale.setScalar(Math.min(1.3, k * 1.15)); m.renderOrder = 4; W.s.add(m); g.beams.push({ m, l: .06 }); }
/* ---- вогонь: м'які клуби, що ростуть і темнішають до диму; усі за один виклик ---- */
const FIRE = { max: 420, a: [], m: null, o: new T.Object3D(), c: new T.Color() }, RAMPS = [['#ffe9a8', '#ffc04a', '#f58426', '#b8442a', '#4a3a40'], ['#e4f6ff', '#9ad8f5', '#4f9fe0', '#3a5fb0', '#3c3a50']].map(r => r.map(c => COL(c)));
function fpuff(x, y, z, vx, vy, vz, l, s, r = 0) { if (FIRE.a.length < FIRE.max) FIRE.a.push({ x, y, z, vx, vy, vz, l, t: 0, s, r, q: Math.random() * 6 }); }
function jet(p, to, r, dt, wide = 1) {   // струмінь дугою від дула p до точки to: спершу рівно, далі падає за край даху
  let n = (jet.k || 0) + dt * 170; jet.k = n % 1; for (n |= 0; n-- > 0;) { const w = .2 * wide; if (FIRE.a.length < FIRE.max) FIRE.a.push({ x: p.x, y: p.y, z: p.z, p, to: V(to.x + rnd(-w, w) * 1.6, to.y + rnd(-w, w), to.z + rnd(-w, w)), l: rnd(.36, .5), t: rnd(0, dt), s: rnd(.34, .56) * wide, r, q: Math.random() * 6 }); }
}
function stepFire(dt) {
  if (g) g.zs.forEach(z => { if (z.fire > 0 && alive(z)) { z.fire -= dt; if (Math.random() < dt * 26) { const q = ZOMBIES[z.t].k; fpuff(z.p.x + rnd(-.35, .35) * q, z.p.y + rnd(.3, 1.6) * q, z.p.z + rnd(.1, .5) * q, -1.5, rnd(1.8, 3.2), 0, .45, rnd(.26, .42) * q, z.fr || 0); } } });
  const M = FIRE.m, o = FIRE.o; FIRE.a = FIRE.a.filter(f => (f.t += dt) < f.l); FIRE.a.forEach((f, i) => {
    const k = f.t / f.l; if (f.to) { const h = 1 - (1 - k) ** 1.7; f.x = lerp(f.p.x, f.to.x, h); f.z = lerp(f.p.z, f.to.z, h); f.y = f.p.y + (f.to.y - f.p.y) * k ** 2.6 + .3 * Math.sin(k * Math.PI); } else { f.x += f.vx * dt; f.y += f.vy * dt; f.z += f.vz * dt; f.vy += 2.4 * dt; } o.position.set(f.x, f.y, f.z); o.quaternion.copy(cam.quaternion); o.scale.setScalar(Math.max(.01, f.s * (k < .55 ? .42 + 1.05 * k : 1 - (k - .55) * 1.7))); o.updateMatrix(); M.setMatrixAt(i, o.matrix);
    const R = RAMPS[f.r], q = k * 4, j = Math.min(3, q | 0); M.setColorAt(i, FIRE.c.copy(R[j]).lerp(R[j + 1], q - j));
  }); M.count = FIRE.a.length; M.visible = M.count > 0; M.instanceMatrix.needsUpdate = true; M.instanceColor.needsUpdate = true;
}
/* готуємо все наперед, щоб перший постріл чи вогонь не пригальмував гру */
function warmFx() { const m = FIRE.m = new T.InstancedMesh(planeG, new T.MeshBasicMaterial({ map: SOFT, transparent: true, opacity: .62, depthWrite: false }), FIRE.max); m.frustumCulled = false; m.renderOrder = 2; m.setColorAt(0, COL('#fff')); m.count = 0; m.visible = false; W.s.add(m); const a = shotMesh('hero', '#ffd48a'); a.visible = false; W.s.add(a); W.s.add(new T.Mesh(planeG, new T.MeshBasicMaterial({ map: SOFT, transparent: true }))); W.s.children[W.s.children.length - 1].visible = false; R.compile(W.s, cam); }
