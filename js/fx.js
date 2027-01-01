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
  const m = new T.Mesh(fxGeo[key], FXM); m.scale.set(s, s, .12); m.userData = { L, d: 0 }; m.renderOrder = 3; return m;
}
/* м'який малий відблиск біля дула: без зірок і без блимання */
const softT = () => { const c = document.createElement('canvas'), x = c.getContext('2d'); c.width = c.height = 64; const q = x.createRadialGradient(32, 32, 0, 32, 32, 32); q.addColorStop(0, 'rgba(255,255,255,1)'); q.addColorStop(.35, 'rgba(255,255,255,.75)'); q.addColorStop(.7, 'rgba(255,255,255,.22)'); q.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = q; x.fillRect(0, 0, 64, 64); return new T.CanvasTexture(c); };
const SOFT = softT(), planeG = new T.PlaneGeometry(2, 2), glowM = {};
function flash(p, c, k = .3) { const m = new T.Mesh(planeG, glowM[c] = glowM[c] || new T.MeshBasicMaterial({ map: SOFT, color: c, transparent: true, opacity: .5, depthWrite: false })); m.quaternion.copy(cam.quaternion); m.position.copy(p); m.scale.setScalar(Math.min(1.3, k * 1.15)); m.renderOrder = 4; W.s.add(m); g.beams.push({ m, l: .06 }); }
/* ---- вогонь: м'які клуби, що ростуть і темнішають до диму; усі за один виклик ---- */
const FIRE = { max: 560, a: [], m: null, o: new T.Object3D(), c: new T.Color() }, RAMPS = [['#ffe9a8', '#ffc04a', '#f58426', '#b8442a', '#4a3a40'], ['#e4f6ff', '#9ad8f5', '#4f9fe0', '#3a5fb0', '#3c3a50']].map(r => r.map(c => COL(c)));
function fpuff(x, y, z, vx, vy, vz, l, s, r = 0) { if (FIRE.a.length < FIRE.max) FIRE.a.push({ x, y, z, vx, vy, vz, l, t: 0, s, r, q: Math.random() * 6 }); }
function jet(p, to, r, dt, wide = 1, mid = null, lf = 1) {   // струмінь дугою від дула p до точки to: спершу рівно, далі падає за край даху
  let n = (jet.k || 0) + dt * 170; jet.k = n % 1; for (n |= 0; n-- > 0;) { const w = .2 * wide; if (FIRE.a.length < FIRE.max) FIRE.a.push({ x: p.x, y: p.y, z: p.z, p, mid, to: V(to.x + rnd(-w, w) * 1.6, to.y + rnd(-w, w), to.z + rnd(-w, w)), l: rnd(.36, .5) * lf, t: rnd(0, dt), s: rnd(.34, .56) * wide, r, q: Math.random() * 6 }); }
}
function stepFire(dt) {
  if (g) g.zs.forEach(z => { if (z.fire > 0 && alive(z)) { z.fire -= dt; if (Math.random() < dt * 26) { const q = ZOMBIES[z.t].k; fpuff(z.p.x + rnd(-.35, .35) * q, z.p.y + rnd(.3, 1.6) * q, z.p.z + rnd(.1, .5) * q, -1.5, rnd(1.8, 3.2), 0, .45, rnd(.26, .42) * q, z.fr || 0); } } });
  const M = FIRE.m, o = FIRE.o; FIRE.a = FIRE.a.filter(f => (f.t += dt) < f.l); FIRE.a.forEach((f, i) => {
    const k = f.t / f.l; if (f.to) { const h = 1 - (1 - k) ** 1.7; if (f.mid) { const i = 1 - h; f.x = i * i * f.p.x + 2 * i * h * f.mid.x + h * h * f.to.x; f.z = i * i * f.p.z + 2 * i * h * f.mid.z + h * h * f.to.z; } else { f.x = lerp(f.p.x, f.to.x, h); f.z = lerp(f.p.z, f.to.z, h); } f.y = f.p.y + (f.to.y - f.p.y) * k ** 2.6 + .3 * Math.sin(k * Math.PI); } else { f.x += f.vx * dt; f.y += f.vy * dt; f.z += f.vz * dt; f.vy += 2.4 * dt; } o.position.set(f.x, f.y, f.z); o.quaternion.copy(cam.quaternion); o.scale.setScalar(Math.max(.01, f.s * (k < .55 ? .42 + 1.05 * k : 1 - (k - .55) * 1.7))); o.updateMatrix(); M.setMatrixAt(i, o.matrix);
    const R = RAMPS[f.r], q = k * 4, j = Math.min(3, q | 0); M.setColorAt(i, FIRE.c.copy(R[j]).lerp(R[j + 1], q - j));
  }); M.count = FIRE.a.length; M.visible = M.count > 0; M.instanceMatrix.needsUpdate = true; M.instanceColor.needsUpdate = true;
}
/* ---- блискавка: ламана лінія, що тремтить; усі розряди малюються за два виклики ---- */
const BOLT = { max: 420, a: [], m: [], o: new T.Object3D(), snd: 0 };
function zap(a, b, w = 1, l = .24) { if (BOLT.a.length < 60) BOLT.a.push({ a: a.clone(), b: b.clone(), w, l, t: 0, k: 9, p: [] }); }
function stepBolts(dt) {
  BOLT.snd -= dt; if (g) g.zs.forEach(z => { if (z.zap > 0 && alive(z)) { z.zap -= dt; if (Math.random() < dt * 22) { const k = ZOMBIES[z.t].k, q = () => V(z.p.x + rnd(-.42, .42) * k, z.p.y + rnd(.3, 1.6) * k, z.p.z + rnd(.05, .45) * k); zap(q(), q(), .6, .12); } } });
  let n = 0; const o = BOLT.o, [A, B] = BOLT.m; BOLT.a = BOLT.a.filter(q => (q.t += dt) < q.l); BOLT.a.forEach(q => {
    if ((q.k += dt) > .055) { q.k = 0; const L = q.a.distanceTo(q.b), c = Math.max(2, Math.ceil(L / .5)), j = Math.min(.2, L * .16); q.p = Array.from({ length: c + 1 }, (_, i) => { const v = q.a.clone().lerp(q.b, i / c); return i && i < c ? v.add(V(rnd(-j, j), rnd(-j, j) + Math.sin(i / c * Math.PI) * L * .06, rnd(-j, j))) : v; }); }
    const f = q.w * (1 - q.t / q.l * .7); for (let i = 1; i < q.p.length && n < BOLT.max; i++, n++) { const a = q.p[i - 1], b = q.p[i]; o.position.copy(a).lerp(b, .5); o.lookAt(b); const L = a.distanceTo(b); o.scale.set(.05 * f, .05 * f, L * 1.04); o.updateMatrix(); A.setMatrixAt(n, o.matrix); o.scale.set(.17 * f, .17 * f, L * 1.1); o.updateMatrix(); B.setMatrixAt(n, o.matrix); }
  }); [A, B].forEach(m => { m.count = n; m.visible = n > 0; m.instanceMatrix.needsUpdate = true; });
}
/* розряд від підстреленого зомбі до сусідів: кожен рівень «Електротроса» додає ще одну ланку */
const CHAIN = .65;   // скільки шкоди лишається в кожного наступного
function chainOn(z, d, n) {
  const seen = [z], c = q => q.p.clone().add(V(0, .95 * ZOMBIES[q.t].k, 0)); let a = z; z.zap = .22;
  while (n-- > 0) { let b = null, bd = 4.2; g.zs.forEach(o => { if (!aimed(o) || seen.includes(o)) return; const l = o.p.distanceTo(a.p); if (l < bd) { bd = l; b = o; } }); if (!b) break; zap(c(a), c(b)); b.zap = .35; seen.push(b); d *= CHAIN; hurtZ(b, d, 0, 'chain'); a = b; }
  if (seen.length > 1 && BOLT.snd < 0) { BOLT.snd = .12; beep(1500, .06, 'sawtooth', .018, 420); }
}
/* ---- коло на землі: куди дістає прилад чи дракон ---- */
const RNG = {};
function rangeRing(k, on, x, r, c, op) {
  let m = RNG[k]; if (!m) { if (!on) return; m = RNG[k] = new T.Group(); m.add(new T.Mesh(new T.RingGeometry(.982, 1, 80), new T.MeshBasicMaterial({ color: c, transparent: true, depthWrite: false })), new T.Mesh(new T.CircleGeometry(1, 60), new T.MeshBasicMaterial({ color: c, transparent: true, depthWrite: false }))); m.rotation.x = -Math.PI / 2; m.position.y = .43; m.op = 0; W.s.add(m); }
  m.op += ((on ? op : 0) - m.op) * .15; m.visible = m.op > .01; if (on) { m.position.x = x; m.scale.setScalar(r); } m.children[0].material.opacity = m.op; m.children[1].material.opacity = m.op * .16;
}
function stepRange() {
  let d = null, x = 0; if (g.build) { const q = g.sel && g.cars[g.sel[0]], s = q && q.slots[g.sel[1]]; if (s) d = [s.t, s.l, comboKey(q)]; else if (g.look && g.look.d && q) d = [g.look.d, 1, ckey(g.look.d, (q.slots[1 - g.sel[1]] || {}).t || '')]; if (d) x = q.x + slotX(g.sel[1], q); } else if (mode === 'depo' && TRY.part) { d = [TRY.part, 1]; x = g.cars[0].x + slotX(0); }
  const D = d && DEVICES[d[0]]; rangeRing('dev', !!D && D.range > 1, x, D ? (D.range + (d[1] - 1) * .5) * cRange(d[2], d[0]) : 1, '#7fe3ff', .75);
}
/* ---- паровоз «Дракон»: голова на носі повертається до зомбі, а вогонь загинається вздовж потяга ---- */
const DRG = { x: 1.45, hx: 4.05, hy: 2.28, max: 1.15, i: 0, sw: 0, a: Math.PI / 2, br: 0 };
function stepDragon(dt, run) {
  const H = loco.userData.dh, demo = mode === 'depo' && tab === 'loco', R = LOCOS.dragon.range * vis(), X = LOCO + DRG.x; if (!H) { rangeRing('drg', 0); return; }
  const n = run ? g.zs.filter(aimed).map(z => [z, Math.hypot(z.p.x - X, z.p.z)]).filter(q => q[1] < R).sort((a, b) => a[1] - b[1]) : []; if ((DRG.sw -= dt) < 0) { DRG.sw = .55; DRG.i++; }
  let to = null; if (n.length) { const z = n[DRG.i % Math.min(3, n.length)][0]; to = V(z.p.x, z.p.y + .8, z.p.z); } else if (demo && g.t % 2.6 < 1.7) { const a = .5 + Math.sin(g.t * 1.2) * .8; to = V(X + 1 + Math.sin(a - .6) * 7, .9, Math.cos(a - .6) * 7); }
  const HX = LOCO + DRG.hx, F = Math.PI / 2; let want = F + Math.sin(g.t * .7) * .12; if (to) { const d = Math.atan2(to.x - HX, to.z) - F; want = F + clamp(Math.atan2(Math.sin(d), Math.cos(d)), -DRG.max, DRG.max); } const df = want - DRG.a; DRG.a += df * Math.min(1, dt * 8); DRG.br = lerp(DRG.br, to ? 1 : 0, Math.min(1, dt * 10));
  H.rotation.y = DRG.a; H.position.y = DRG.hy + Math.sin(g.t * 3) * .025; H.jaw.rotation.z = -.06 - DRG.br * .42;
  if (to && Math.abs(df) < .35) { const s = Math.sin(DRG.a), c = Math.cos(DRG.a), p = V(HX + s * 1.95, H.position.y - .3, c * 1.95), l = Math.hypot(to.x - p.x, to.z - p.z), k = Math.min(3.2, l * .5); jet(p, to, 0, dt, 1.2, V(p.x + s * k, 0, p.z + c * k), 1 + clamp((l - 4) * .06, 0, .7)); if ((DRG.w = (DRG.w || 0) - dt) < 0) { DRG.w = .2; beep(rnd(55, 75), .28, 'sawtooth', .022, 40); } }
  if (n.length && (g.df = (g.df || 0) - dt) < 0) { g.df = .3; n.forEach(([z]) => { z.fire = .8; z.fr = 0; hurtZ(z, .75 * 1.12 ** g.st, 0, 'dragon'); }); }
  rangeRing('drg', run || demo || g.phase === 'stop', X, R, '#ff9a3d', demo ? .75 : n.length ? .5 : .26);
}
/* готуємо все наперед, щоб перший постріл чи вогонь не пригальмував гру */
function warmFx() { const m = FIRE.m = new T.InstancedMesh(planeG, new T.MeshBasicMaterial({ map: SOFT, transparent: true, opacity: .62, depthWrite: false }), FIRE.max); m.frustumCulled = false; m.renderOrder = 2; m.setColorAt(0, COL('#fff')); m.count = 0; m.visible = false; W.s.add(m); BOLT.m = [['#f2fbff', 1], ['#6fb6e8', .34]].map(([c, o], i) => { const b = new T.InstancedMesh(new T.BoxGeometry(1, 1, 1), new T.MeshBasicMaterial({ color: c, transparent: true, opacity: o, depthWrite: false }), BOLT.max); b.frustumCulled = false; b.renderOrder = 4 - i; b.count = 0; b.visible = false; W.s.add(b); return b; }); const a = shotMesh('hero', '#ffd48a'); a.visible = false; W.s.add(a); W.s.add(new T.Mesh(planeG, new T.MeshBasicMaterial({ map: SOFT, transparent: true }))); W.s.children[W.s.children.length - 1].visible = false; const H = []; W.s.traverse(o => { if (!o.visible) { o.visible = true; H.push(o); } }); R.setRenderTarget(GFX.post ? PP.rt : null); R.compile(W.s, cam); R.setRenderTarget(null); H.forEach(o => o.visible = false); }
