/* ===== МІСЦЕВОСТІ: у кожної своє правило =====
   0 ліс: колоди на колії; 1 місто: стрибають із дахів; 2 пустеля: піщані бурі; 3 гори: мороз студить топку. */
const WX = { n: 260, p: [], k: 0, s: 0 }, STORMS = [[230, 400], [600, 790]];
const cold2 = () => W.b === 3 ? BAL.snowDrain : 1, vis = () => 1 - BAL.stormVis * WX.s;
const blocked = () => g.zs.some(z => z.t === 'log' && z.hp > 0 && z.st === 'log' && z.p.x < LOCO + 7.5);
function planLogs() { g.city = 5; g.logs = W.b ? [] : !g.st ? [600] : g.st % 3 === 2 ? [320, 700] : [75, 575]; }
function stepBiome(dt, v) {
  const ride = g.phase === 'ride' && !g.over, play = mode === 'play';
  if (ride && play && !guest() && !g.tut) {
    if (g.logs && g.logs.length && g.leg > g.logs[0] - 60) { g.logs.shift(); const z = spawn('log'); z.car = null; z.st = 'log'; z.p.set(LOCO + 48, 0, 0); z.m.g.position.copy(z.p); }
    if (W.b === 1 && g.leg > 110 && g.leg < 880 && !(g.evs[0] && g.evs[0].on) && (g.city -= dt) < 0) {   // із дахів міста
      g.city = Math.max(2.8, 6.6 - g.st * .25) / (net.on ? 1.35 : 1) * rnd(.8, 1.2); const w = pick([g, net.mate].filter(Boolean)), z = spawn(pick(['walk', 'walk', 'jump', ...(g.st > 4 ? ['iron'] : [])])), x = clamp(w.x + rnd(-5, 5), tail() + .5, LOCO - 2.3); z.p.set(x + rnd(-1.5, 3), 5.4, -8.5); leap(z, x, rnd(-.7, .7), 1.35, .85, .9);
    }
  }
  const lg = g.zs.find(z => z.t === 'log' && z.hp > 0); if (lg && !lg.said) { lg.said = 1; toast('Колода на колії! Підбіжи до паровоза й розстріляй її. Гудок теж б’є', 3600); beep(260, .5, 'sawtooth', .07, 180); }
  /* буря: видно й стріляти можна лише поблизу */
  const on = play && W.b === 2 && g.phase === 'ride' && STORMS.some(q => g.leg > q[0] && g.leg < q[1]), s0 = WX.s; WX.s = lerp(WX.s, on ? 1 : 0, 1 - Math.exp(-dt * 1.1)); if (on && s0 < .05 && WX.s >= .05) { toast('Піщана буря! Стріляти можна лише зблизька', 3200); beep(140, 1.6, 'sawtooth', .05, 90); }
  const F = W.s.fog, d = cam.position.distanceTo(V(cv.x, 2, 0)); F.near = lerp(34, d - 4, WX.s); F.far = lerp(95, d + 13, WX.s); if (WX.s > .01) F.color.lerp(COL('#d39a62'), WX.s * .8);
  /* сніг і пісок у повітрі */
  const snow = W.b === 3 && (play ? 1 : 0), want = Math.max(snow, WX.s) * (1 - RD.dk); WX.k = lerp(WX.k, want, Math.min(1, dt * 1.5)); if (!WX.m) wxInit(); WX.m.visible = WX.k > .02; if (!WX.m.visible) return;
  const sand = W.b === 2, a = WX.m.geometry.attributes.position; WX.m.material.color.set(sand ? '#f0c48a' : '#ffffff'); WX.m.material.opacity = WX.k * (sand ? .75 : .95); WX.m.material.size = sand ? .85 : .8;
  for (let i = 0; i < WX.n; i++) { let x = a.getX(i), y = a.getY(i), z = a.getZ(i); const r = WX.p[i]; x -= (v * .75 + (sand ? 16 + r * 10 : 1.5)) * dt; y -= (sand ? .5 : 1.8 + r * 1.6) * dt; z += Math.sin(g.t * 1.3 + r * 40) * dt * .8; if (y < 0) y += 13; const X = cv.x; if (x < X - 30) x += 60; if (x > X + 30) x -= 60; a.setXYZ(i, x, y, z); } a.needsUpdate = true;
}
function wxInit() { const P = []; for (let i = 0; i < WX.n; i++) { P.push(rnd(-30, 30), rnd(0, 13), rnd(-14, 13)); WX.p.push(Math.random()); } const q = new T.BufferGeometry(); q.setAttribute('position', new T.Float32BufferAttribute(P, 3)); WX.m = new T.Points(q, new T.PointsMaterial({ map: SOFT, transparent: true, depthWrite: false, size: .24, fog: false })); WX.m.frustumCulled = false; WX.m.visible = false; WX.m.renderOrder = 3; W.s.add(WX.m); }
let logGeo; function logMesh() {
  if (!logGeo) { const b = new Batch('wood'), pi = Math.PI / 2; b.add(G.cyl, '#7a5138', [0, .75, 0], [.62, 5.4, .62], [pi, 0, 0]).add(G.cyl, '#d9b07a', [0, .75, 2.72], [.54, .06, .54], [pi, 0, 0]).add(G.cyl, '#b98a55', [0, .75, 2.76], [.34, .05, .34], [pi, 0, 0]).add(G.cyl, '#d9b07a', [0, .75, 2.8], [.15, .05, .15], [pi, 0, 0]).add(G.cyl, '#6b4632', [.35, 1.35, -1], [.16, 1.1, .16], [.3, 0, -.6]).add(G.cyl, '#6b4632', [-.3, 1.3, .9], [.13, .9, .13], [-.4, 0, .5]).as('stone').add(G.cone, '#2c6b52', [.75, 1.85, -1.2], [.6, 1, .6], [.4, 0, -.6]).add(G.cone, '#3d8a5e', [-.55, 1.75, 1.1], [.45, .8, .45], [-.4, 0, .5]);[-1.7, -.2, 1.5].forEach(z => b.add(G.sph, '#4f9a5a', [-.1, 1.32, z], [.35, .1, .3])); logGeo = b.build().geometry; }
  const o = new T.Group(), m = new T.Mesh(logGeo, MAT), d = new T.Object3D(); m.castShadow = m.receiveShadow = true; o.add(m); return { g: o, legs: [d, d], arm: d };
}
