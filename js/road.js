/* ===== ПОДІЇ В ДОРОЗІ Й БОСИ: тунель, чужий потяг, червоні кола =====
   Усе рахує ведучий; гість отримує список подій і кола, а позиції виводить сам із пройденого шляху. */
const isBoss = z => !!ZOMBIES[z.t].boss, BOSSES = Object.keys(ZOMBIES).filter(k => ZOMBIES[k].boss === 1), EK = Object.keys(EVENTS), RZ = -5.4, MODW = 12;
const RD = { tun: [], rail: [], port: [], plank: [], beam: [], box: [], dk: 0 };
/* ---- моделі ---- */
function buildRoad() {
  const t = new Batch('stone').add(G.box, '#625b78', [0, 3.3, -3.75], [MODW, 6.6, .6]).add(G.box, '#4a4460', [0, .5, -3.4], [MODW, 1, .5]).add(G.box, '#4a4460', [0, 6.95, -2], [MODW, .7, 3.5]).add(G.box, '#3d3752', [0, 12.2, -2.4], [MODW, 9.9, 3.4]).add(G.box, '#33404a', [0, 17, -9.5], [MODW, .9, 17.6]).add(G.box, '#4a4460', [0, .3, 3.5], [MODW, .6, .5]);
  for (let i = 0; i < 26; i++) { const r = q => { const v = Math.sin(i * 12.99 + q * 78.2) * 43758.5; return v - Math.floor(v); }; t.add(G.box, r(1) > .5 ? '#6d6685' : '#575070', [-5.5 + (i % 9) * 1.35 + (i / 9 | 0) % 2 * .6, 1.5 + (i / 9 | 0) * 1.75 + r(2) * .3, -3.43], [1.1, .5, .12]); if (i < 14) t.add(G.ico, i % 2 ? '#4b4463' : '#443d5a', [-5.6 + r(3) * 11.2, 8 + r(4) * 8.4, -.75], [.7 + r(5) * .8, .5 + r(6) * .7, .35], [r(7), r(8), r(9)]); }
  t.add(G.box, '#7a7294', [-6, 3.3, -3.2], [.9, 6.6, .7]).add(G.box, '#7a7294', [-6, 6.5, -1.9], [.9, .55, 3.4]).add(G.box, '#7a7294', [-6, .55, 3.5], [.9, 1.1, .8]);
  t.as('metal').add(G.cyl, '#8a5a44', [0, 5.6, -3.2], [.13, MODW, .13], [0, 0, Math.PI / 2]).add(G.cyl, '#3f5f6a', [0, 5.2, -3.25], [.08, MODW, .08], [0, 0, Math.PI / 2]);[-2.6, 3].forEach(x => t.add(G.box, '#ffc53d', [x, 6.58, -.95], [1.5, .12, 1.25]).as('flat').add(G.box, '#0d0816', [x, 6.52, -.95], [1.2, .1, 1]).as('metal'));   // люки, звідки падають
  t.as('flat'); t.as('metal').add(G.box, '#2b2440', [0, 4.55, -3.2], [.5, .14, .4]).as('glow').add(G.sph, '#ffe2a0', [0, 4.25, -3.12], .22);
  const p = new Batch('stone'); for (let i = 0; i < 7; i++) p.add(G.box, i % 2 ? '#8d86a6' : '#7b7494', [0, .55 + i * 1.12, -3.2], [1.7, 1.06, 2.1]); p.add(G.box, '#8d86a6', [0, 7.7, -1.4], [2, 1.7, 4.6]).add(G.box, '#a49dbb', [0, 8.7, -1.4], [2.3, .4, 5]).add(G.box, '#7b7494', [0, .8, 3.6], [1.7, 1.6, 1.4]).add(G.box, '#a49dbb', [0, 1.7, 3.6], [2, .3, 1.7]);
  for (let i = 0; i < 6; i++) p.as('metal').add(G.box, i % 2 ? '#fff1d6' : '#f0503c', [0, 7, .1 - i * .5], [2.06, .32, .48]); [[-5, 3, -9, 5], [5, 3, -9, 5], [-2, 9, -8, 6], [2, 9, -8, 6], [0, 13, -9, 6]].forEach(q => p.as('stone').add(G.ico, '#3d3752', q.slice(0, 3), q[3], [q[0], 1, 0]));
  const r = new Batch('stone').add(G.box, '#575157', [0, .01, 0], [MODW, .16, 3.6]).as('metal');[-.85, .85].forEach(z => r.add(G.box, '#a9785a', [0, .28, z], [MODW, .14, .16])); r.as('wood'); for (let i = 0; i < 8; i++) r.add(G.box, i % 3 ? '#5a4038' : '#4a342f', [-5.6 + i * 1.6, .14, 0], [.5, .15, 2.7], [0, (i * .37 % .12) - .06, 0]);
  const mk = (b, n, a) => { const q = b.build().geometry; for (let i = 0; i < n; i++) { const m = new T.Mesh(q, MAT); m.receiveShadow = true; m.visible = false; W.s.add(m); a.push(m); } }; mk(t, 20, RD.tun); tunnelLamps(); mk(p, 2, RD.port); mk(r, 22, RD.rail);
  /* балка опускається на половину даху; золотий ящик висить на гаку */
  const gd = new Batch('metal').add(G.box, '#8a5a44', [0, 6.55, -.6], [.5, .3, 5]).add(G.box, '#ffc53d', [0, 6.55, 1.95], [.56, .36, .2]).build().geometry, bd = new Batch('metal');[-.4, .4].forEach(z => bd.add(G.box, '#2b2440', [0, 1.9, z], [.1, 3.2, .1])); for (let i = 0; i < 5; i++) bd.add(G.box, i % 2 ? '#fff1d6' : '#f0503c', [0, 0, -.52 + i * .26], [.42, .85, .26]); bd.add(G.box, '#2b2440', [0, .46, 0], [.5, .1, 1.36]).add(G.box, '#2b2440', [0, -.46, 0], [.5, .1, 1.36]).as('glow').add(G.sph, '#ff5a3c', [.26, .62, -.5], .13).add(G.sph, '#ff5a3c', [.26, .62, .5], .13);
  const bx = new Batch('metal').add(G.box, '#2b2440', [0, 1.9, 0], [.07, 3.2, .07]).add(G.sph, '#2b2440', [0, .42, 0], .1).as('wood').add(G.box, '#d9903a', [0, 0, 0], [.72, .62, .72]).as('metal');[-.31, .31].forEach(y => bx.add(G.box, '#ffc53d', [0, y, 0], [.8, .12, .8])); bx.as('glow').add(G.box, '#fff0a0', [0, 0, .38], [.24, .24, .04]).add(G.box, '#fff0a0', [.38, 0, 0], [.04, .24, .24]);
  const bg = bd.build().geometry, xg = bx.build().geometry, sg = new T.PlaneGeometry(1, 1.16).rotateX(-Math.PI / 2).translate(-.5, 0, 0), lane = c => new T.MeshBasicMaterial({ color: c, transparent: true, opacity: .5, depthWrite: false, side: T.DoubleSide }), LM = [lane('#ff3b2f'), lane('#ffd23f')];
  [[RD.beam, bg, 0], [RD.box, xg, 1]].forEach(([a, q, n]) => { for (let i = 0; i < 9; i++) { const o = new T.Group(), arm = new T.Mesh(gd, MAT), b = new T.Mesh(q, MAT), st = new T.Mesh(sg, LM[n]); b.castShadow = true; if (!n) o.add(arm); o.add(b); o.b = b; o.st = st; o.visible = st.visible = false; W.s.add(o, st); a.push(o); } });
  /* чужий потяг: іржавий, у шипах і з черепом спереду */
  const c = new Batch(), pi = Math.PI / 2;[-7.6, -.8, 6].forEach((x, i) => { const a = ['#7d4a3a', '#5c6148', '#6f4257'][i]; c.as('metal').add(G.box, '#2b2036', [x, 1.05, 0], [6.2, .26, 2.1]).add(G.box, a, [x, 1.85, 0], [6, 1.5, 2.3]).add(G.box, '#3a2f45', [x, ROOF - .08, 0], [6.3, .2, 2.8]).add(G.box, '#a3683f', [x + 1.2, 1.9, 1.17], [1.5, .9, .1], [0, 0, .12]).add(G.box, '#8b9a8f', [x - 1.5, 1.6, 1.17], [1.2, .7, .1], [0, 0, -.2]);
    [-2.3, -1.2, 1.2, 2.3].forEach(q => c.add(G.cyl, '#8f7a6a', [x + q, .72, 1], [.44, .2, .44], [pi, 0, 0]).add(G.cyl, '#2b2036', [x + q, .72, 1.06], [.3, .2, .3], [pi, 0, 0])); for (let q = 0; q < 5; q++) c.add(G.cone, '#c9b79a', [x - 2.6 + q * 1.3, 1.2, 1.35], [.13, .6, .13], [pi, 0, 0]); for (let q = 0; q < 6; q++) c.as('metal').add(G.box, q % 2 ? '#6b5a58' : '#8a6a52', [x - 2.6 + q * 1.04, ROOF + .36, 1.22], [.98, .78 + q % 3 * .08, .1], [0, 0, (q % 3 - 1) * .05]); [-.4, .9].forEach(q => c.as('glow').add(G.box, '#9be05a', [x + q * 2.1 - .5, 2.2, 1.18], [.6, .34, .05]).as('metal')); });
  c.add(G.cyl, '#4a3a4a', [11.2, 2, 0], [.95, 3.6, .95], [0, 0, pi]).add(G.box, '#2b2036', [11.2, 1, 0], [4.2, .4, 2.1]).add(G.cyl, '#2b2036', [12.2, 3.4, 0], [.3, 1.4, .3]).add(G.cone, '#2b2036', [12.2, 4.1, 0], [.55, .6, .55], [Math.PI, 0, 0]);[10.2, 11.6, 12.6].forEach(x => c.add(G.cyl, '#8f7a6a', [x, .75, 1], [.5, .2, .5], [pi, 0, 0]));
  c.as('stone').add(G.sph, '#efe6d0', [13.3, 2.1, 0], [.75, .85, .8]).add(G.box, '#efe6d0', [13.55, 1.35, 0], [.6, .5, .9]).as('glow').add(G.sph, '#9be05a', [13.85, 2.2, .32], .2).add(G.sph, '#9be05a', [13.85, 2.2, -.32], .2); for (let i = 0; i < 3; i++) {   // трап: петля на чужому даху, гаки чіпляються за наш
    const o = new T.Group(), m = new T.Group(), q = new Batch('wood'); for (let k = 0; k < 7; k++) q.add(G.box, k % 2 ? '#8a6040' : '#a07048', [0, .03, .28 + k * .5], [1.15, .1, .45]); q.as('metal');[-.55, .55].forEach(z => q.add(G.box, '#4a3f52', [z, .06, 1.75], [.1, .16, 3.5]).add(G.cone, '#c9b79a', [z, -.08, 3.4], [.1, .4, .1], [Math.PI, 0, 0])); q.build(MAT, m); o.add(m); o.m = m; o.pad = pad(W.s, '#a6ff4d', 'plank'); { const a = o.arc = new T.Mesh(new T.RingGeometry(.84, 1.02, 48, 1, Math.PI / 2, -Math.PI * 2), new T.MeshBasicMaterial({ color: '#f4ffe0', depthWrite: false, side: T.DoubleSide })); a.position.z = .01; o.pad.add(a); } o.pad.visible = o.visible = false; W.s.add(o); RD.plank.push(o);
  }
  RD.train = new T.Group(); c.build(MAT, RD.train); RD.train.visible = false; RD.train.position.z = RZ; W.s.add(RD.train);
}
/* ---- план поїздки ---- */
function planRoad() {   // на ділянках із босом подій немає; з четвертої станції їх по дві
  g.marks.forEach(m => W.s.remove(m.g)); g.marks = []; const s = g.st; if (s === BAL.final) { g.evs = [{ k: 'final', a: 170 }]; return; } const at = !s || s % 3 === 2 ? [] : s > 3 ? [rnd(180, 210), rnd(610, 630)] : [rnd(300, 460)]; g.evs = at.map(a => ({ k: g.lastEv = g.lastEv === 'tunnel' ? 'raid' : 'tunnel', a: Math.round(a) }));
}
const nextBoss = () => { if (!g.bs || !g.bs.length) g.bs = BOSSES.map(k => [k === g.lb ? 2 : Math.random(), k]).sort((a, b) => a[0] - b[0]).map(q => q[1]); return g.lb = g.bs.shift(); };
const inTunnel = () => { const e = g.evs[0]; return !!e && e.k === 'tunnel' && e.on && e.x < LOCO + 14 && e.x1 > tail(); };
/* балки й ящики: місця залежать лише від події, тому в обох гравців однакові */
function gates(e) {
  if (e.gt) return e.gt; const h = i => { const v = Math.sin(e.a * 7.31 + g.st * 3.7 + i * 12.989) * 43758.5; return v - Math.floor(v); }, gap = g.st < 3 ? 40 : 30 - Math.min(9, g.st), n = Math.min(8, (e.x1 - e.x - 26) / gap | 0); e.gt = [];
  for (let i = 0; i < n; i++) { const s = h(i) < .5 ? -1 : 1; e.gt.push({ k: 0, o: 16 + i * gap, s, i }, { k: 1, o: 16 + i * gap + (h(i + 40) < .4 ? .8 : gap * .5), s: 0, i }); const b = e.gt[e.gt.length - 1]; b.s = b.o - (16 + i * gap) < 1 ? -s : h(i + 20) < .5 ? -1 : 1; } return e.gt;
}
const beamSide = x => { const e = g.evs[0]; if (!e || !e.gt || !inTunnel()) return 0; const b = e.gt.find(q => !q.k && e.x + q.o > x - .8 && e.x + q.o < x + 9); return b ? b.s : 0; };
function stepGates(e, ride) {
  const L = gates(e), y0 = ROOF + .82; L.forEach(q => {
    const o = (q.k ? RD.box : RD.beam)[q.i], x = e.x + q.o, dn = clamp((LOCO + .5 - x) / 2.4, 0, 1), got = q.k && (e.got || 0) >> q.i & 1; if (got && !q.fx) { q.fx = 1; quest('box'); if (x > tail() - 4) { burst(W.s, V(x, y0, q.s * .62), ['#ffc53d', '#fff0a0', '#d9903a'], 18, 4); flash(V(x, y0, q.s * .62), '#ffc53d', .8); tune([784, 1047]); } }
    o.visible = !got && x > -60 && x < LOCO + 60; o.position.x = x; o.b.position.set(0, lerp(5.2, y0 - (q.k ? .1 : 0), dn), q.s * .62); if (q.k) o.b.rotation.y = g.t * 1.6; else o.b.rotation.z = Math.sin(g.t * 5 + q.i) * .05;
    const a = Math.max(tail() - .2, x - (q.k ? 6 : 11)), b = Math.min(LOCO - 1.8, x); o.st.visible = o.visible && b > a + .1; if (o.st.visible) { o.st.position.set(b, ROOF + .1, q.s * .62); o.st.scale.x = b - a; }
    const px = q.px === undefined ? x : q.px; q.px = x; if (guest() && ride && dn >= 1 && !q.k) g.zs.forEach(z => { if (z.st === 'roof' && alive(z) && !isBoss(z) && px >= z.p.x && x < z.p.x && z.p.z * q.s > -.2) quest('beam'); }); if (guest() || !ride || dn < 1) return; const pass = w => px >= w.x && x < w.x;
    team().forEach(w => { if (!pass(w)) return; if (q.k) { if (!got && Math.abs(w.z - q.s * .62) < .85) { e.got = (e.got || 0) | 1 << q.i; const b = 3 + (g.st >> 1); g.scrap += b; g.score += b * 5 * g.mult; } } else if (w.z * q.s > -.2) { hit(w); burst(W.s, V(w.x, ROOF + 1, w.z), ['#f0503c', '#fff1d6'], 10, 4); beep(130, .25, 'square', .12, 60); } });
    if (!q.k) g.zs.forEach(z => { if (z.st === 'roof' && alive(z) && !isBoss(z) && px >= z.p.x && x < z.p.x && z.p.z * q.s > -.2) { quest('beam'); hurtZ(z, 1e9, 0, 'beam'); g.shake = Math.max(g.shake, .12); beep(150, .2, 'square', .1, 60); if (!g.tipB) { g.tipB = 1; toast('Балка збила зомбі! Заманюй їх під удар', 2600); } } });
  });
}
/* трапи з чужого потяга: по них перебігають зомбі, доки герой не постоїть поруч і не скине */
const plankOn = q => q.dn >= 1 && !q.fall, KICK = 1.1;
function stepPlanks(e, f, dt, ride) {
  if (!e.pk) { const h = i => { const v = Math.sin(e.a * 5.17 + g.st * 2.9 + i * 31.7) * 43758.5; return v - Math.floor(v); }, sl = [0, 1, 2].sort((a, b) => h(a) - h(b)); e.pk = [0, 1, 2].slice(0, Math.min(g.st < 2 ? 2 : 3, g.cars.length * 2)).map(i => ({ i, s: sl[i], j: h(i + 9) - .5, at: .215 + i * .14, dn: 0, k: 0, cd: .5 })); }
  const mid = (Math.max(tail(), LOCO - 30) + LOCO) / 2 - 3, lo = Math.max(tail() + 1, mid - 9), hi = LOCO - 3.4; let near = null;
  g.mkick = 0; e.pk.forEach(q => {
    if (q.hx === undefined || !q.said || q.hx < tail() - .5 && !q.fall) {   // трап лягає на край вагона, подалі від кругів ремонту й вугілля
      const w = lerp(lo, hi, (q.s + .5 + q.j * .4) / 3), c = g.cars.flatMap((c, i) => [carX(i) - 2.75, ...(c.type === 'coal' ? [] : [carX(i) + 2.75])]).filter(v => v > tail() - .4 && !e.pk.some(o => o !== q && !o.fall && o.hx !== undefined && Math.abs(o.hx - v) < 2.2)).sort((a, b) => Math.abs(a - w) - Math.abs(b - w)); q.hx = c.length ? c[0] : w;
    }
    const o = RD.plank[q.i], x = q.hx, up = f > q.at && f < .82, cut = (e.got || 0) >> q.i & 1; q.x = x;
    if (up && !q.said) { q.said = 1; beep(200, .3, 'square', .07, 90); if (!guest()) mark(x, -.6, .7, .7); }
    if (cut && !q.fall) { q.fall = .01; quest('plank'); beep(150, .3, 'square', .1, 60); burst(W.s, V(x, ROOF, -1.2), ['#8a6040', '#a07048'], 12, 3.5); if (!guest()) g.zs.forEach(z => { if (z.st === 'drop' && z.pl === q.i && alive(z)) { z.st = 'thrown'; z.vy = 0; z.side = -1; } }); }
    q.jo = Math.max(0, (q.jo || 0) - dt * 4.5); if (q.fall) q.fall += dt; else { const d0 = q.dn; q.dn = clamp(q.dn + (up ? dt / .7 : f >= .82 ? -dt / .5 : 0), 0, 1); if (d0 < 1 && q.dn >= 1) { q.jo = .8; g.shake = Math.max(g.shake, .1); beep(95, .2, 'square', .11, 48); burst(W.s, V(x, ROOF + .1, -1), ['#d9b07a', '#8a6040', '#cdbfa4'], 9, 3); } }
    /* трап вилазить із люка ворожого вагона, коли той уже поруч, і їде разом із ним; після удару летить геть, перекидаючись */
    const r0 = clamp((f - q.at + .055) / .042, 0, 1), ri = f > .85 ? 1 - clamp((f - .85) / .03, 0, 1) : 1 - (1 - r0) ** 2, tx = x + (e.dx || 0) * (1 - q.dn); if (r0 > 0 && !q.rs) { q.rs = 1; beep(150, .5, 'sawtooth', .05, 320); burst(W.s, V(tx, ROOF + .3, RZ + .7), ['#6d6685', '#cdbfa4'], 8, 2.4); }
    if (q.fall) {
      const t = q.fall, y = ROOF + .06 + 8.5 * t - 11 * t * t; q.fx = (q.fx === undefined ? x : q.fx) - g.sp * 17 * (q.gd ? 1 : .55) * dt; if (y < .15 && !q.gd) { q.gd = t; beep(80, .22, 'square', .08, 45); burst(W.s, V(q.fx, .3, RZ + 1.35 - 7.5 * t), ['#d9b07a', '#8a6040', '#cdbfa4'], 12, 3.5); }
      o.visible = t < 2.8; const u = q.gd || t; o.position.set(q.fx, Math.max(.15, y), RZ + 1.35 - 7.5 * u); o.m.rotation.x = q.gd ? 0 : -u * 7.4; o.rotation.y = -u * 1.7; o.m.rotation.z = q.gd ? 0 : u * 2.2 * (q.i % 2 ? 1 : -1);
    } else { o.visible = ri > 0 && f < .885; o.rotation.y = 0; o.position.set(tx + q.jo * rnd(-.06, .06), ROOF + .06 - 3.7 * (1 - ri), lerp(RZ + .72, RZ + 1.35, Math.min(1, q.dn * 2.5)) - .22 * q.jo - (q.n || 0) * .07); o.m.rotation.x = -1.5 * (1 - q.dn ** 2) - .2 * q.jo; o.m.rotation.z = (q.n || 0) * .05 * (q.i % 2 ? 1 : -1); }
    const on = plankOn(q) && ride; o.pad.visible = on; if (!on) return; o.pad.position.set(x, ROOF + .06, .3); o.arc.geometry.setDrawRange(0, Math.round(q.k * 48) * 6); o.pad.scale.setScalar(1 + Math.sin(g.t * 6) * .06); let w = 0;
    [[g, Math.hypot(IN.x, IN.y) > .3], [net.mate, net.mate && net.mate.mv]].forEach(([p, mv]) => { if (p && !mv && !p.down && Math.abs(p.x - x) < 1) { w = 1; if (p === g) near = q; else { g.mkick = 1; if (p.h) p.h.kp = q.k; } } }); q.k = clamp(q.k + (w ? dt : -dt * .5) / KICK, 0, 1); const n = Math.min(3, Math.floor(q.k * 3 + .001)); if (n > (q.n || 0) && w) { q.jo = 1; beep(120 - n * 14, .16, 'square', .13, 50); burst(W.s, V(x, ROOF + .15, -1.15), ['#a07048', '#d9b07a', '#6a4a30'], 6 + n * 4, 3 + n); g.shake = Math.max(g.shake, .08 + n * .04); if (near === q) { buzz(18); hero.kf = .1; if (n > 2) g.kend = .28; } } q.n = n;
    if (q.k >= 1 && !guest()) { e.got = (e.got || 0) | 1 << q.i; const b = 4 + g.st; if (near === q) toast(`Трап скинуто! +${b} брухту`, 1500); g.scrap += b; g.score += b * 5 * g.mult; buzz(30); g.shake = .2; }
  }); return near;
}
function clearRoad() { g.zs.forEach(z => { if (z.st === 'perch') { z.st = 'out'; z.p.x = -80; } }); g.evs.length = 0; }
/* ---- червоне коло: сюди зараз щось упаде ---- */
const markG = { r: new T.RingGeometry(.84, 1, 30), d: new T.CircleGeometry(1, 24) }, markM = { r: new T.MeshBasicMaterial({ color: '#ff3b2f', transparent: true, opacity: .95, depthWrite: false, side: T.DoubleSide }), d: new T.MeshBasicMaterial({ color: '#ff3b2f', transparent: true, opacity: .42, depthWrite: false }) };
const FBALL = new T.MeshBasicMaterial({ color: '#ff8a2b' });
function mark(x, z, r, t, k = 0, x0 = 0, z0 = 0, id = 0) {
  const o = new T.Group(), a = new T.Mesh(markG.r, markM.r), d = new T.Mesh(markG.d, markM.d); a.scale.setScalar(r); o.add(a, d); o.rotation.x = -Math.PI / 2; o.position.set(x, ROOF + .09, z); W.s.add(o); const m = { id: id || (g.mid = (g.mid || 0) + 1), x, z, r, T: t, t: 0, k, x0, z0, g: o, d };
  if (k) { m.rock = new T.Mesh(G.ico, k > 1 ? FBALL : partM.rock = partM.rock || new T.MeshLambertMaterial({ color: '#8d86a6' })); m.rock.scale.setScalar(.5); m.rock.castShadow = true; W.s.add(m.rock); } g.marks.push(m); return m;
}
const near2 = (x, z, r) => [g, net.mate, ...g.help].filter(w => w && !w.down && (w === g || !w.r || w.hp > 0) && Math.hypot(w.x - x, w.z - z) < r);
function stepMarks(dt) {
  g.marks = g.marks.filter(m => {
    m.t += dt; const k = Math.min(1, m.t / m.T); m.d.scale.setScalar(Math.max(.02, m.r * k)); m.g.visible = k < .7 || (g.t * 16 | 0) % 2 === 0;
    if (m.rock) { m.rock.position.set(lerp(m.x0, m.x, k), lerp(4.6, ROOF + .3, k) + 14 * k * (1 - k), lerp(m.z0, m.z, k)); m.rock.rotation.set(m.t * 7, m.t * 5, 0); }
    if (k < 1 && g.phase === 'ride' && !g.over) return true; W.s.remove(m.g); if (!m.rock) return false; W.s.remove(m.rock); if (k < 1) return false;
    burst(W.s, V(m.x, ROOF + .3, m.z), ['#8d86a6', '#c9c2d8', '#ffb02e'], 12, 4); ring(V(m.x, ROOF + .1, m.z), '#ffb02e', m.r * 1.5, .3); beep(90, .2, 'square', .09, 50); g.shake = Math.max(g.shake, .16);
    if (!guest()) { near2(m.x, m.z, m.r).forEach(hit); const c = g.cars.find(q => Math.abs(q.x - m.x) < CAR / 2); if (c && !c.burn) c.hp -= 6 * 1.05 ** g.st; } return false;
  });
}
/* стрибок на дах: спершу коло, потім приземлення */
function leap(z, x, zz, t, r, h) { x = clamp(x, tail() + .3, LOCO - 2); zz = clamp(zz, -1, 1); z.st = 'drop'; z.j = { x0: z.p.x, y0: z.p.y, z0: z.p.z, x1: x, z1: zz, t: 0, T: t, r, h }; mark(x, zz, r, t); }
function stepDrop(z, dt) {
  const j = z.j, p = z.p; if (!j) return; j.t += dt; const k = Math.min(1, j.t / j.T); p.x = lerp(j.x0, j.x1, k); p.z = lerp(j.z0, j.z1, k); p.y = j.h ? lerp(j.y0, ROOF, k) + j.h * 4 * k * (1 - k) : lerp(j.y0, ROOF, clamp((k - .45) / .55, 0, 1) ** 2);
  if (k < 1) return; z.j = null; p.y = ROOF; if (p.x < tail() - .2) { z.st = 'run'; p.y = 0; return; } z.st = 'roof'; const slam = z.t === 'slam'; z.rest = slam ? 1.7 : .5; if (inTunnel()) { const c = g.cars.find(q => Math.abs(q.x - p.x) < CAR / 2); if (c && !c.burn) c.hp -= 4 * 1.05 ** g.st; g.shake = Math.max(g.shake, .12); ring(V(p.x, ROOF + .1, p.z), '#ff7a35', 1.5, .3); } near2(p.x, p.z, j.r).forEach(hit);
  burst(W.s, p.clone(), ['#e8c99a', '#fff8ec'], slam ? 22 : 6, slam ? 5 : 2.4); if (slam) { ring(V(p.x, ROOF + .1, p.z), '#ff7a35', j.r * 1.7, .4); g.shake = .45; buzz(50); beep(70, .4, 'sawtooth', .14, 35); const c = g.cars.find(q => Math.abs(q.x - p.x) < CAR / 2); if (c && !c.burn) c.hp -= 9 * 1.05 ** g.st; } else beep(140, .08, 'square', .05, 80);
}
/* ---- боси, крім першого ---- */
function stepBoss(z, dt) {   // true: рух уже пораховано
  const p = z.p, w = near2(p.x, p.z, 1e3).sort((a, b) => Math.abs(a.x - p.x) - Math.abs(b.x - p.x))[0], go = (x, zz, s) => { const dx = x - p.x, dz = zz - p.z, d = Math.hypot(dx, dz); if (d <= s * dt) { p.x = x; p.z = zz; return true; } p.x += dx / d * s * dt; p.z += dz / d * s * dt; return d < .6; };
  if (ZOMBIES[z.t].boss === 2) { finalPart(z); return true; }
  if (z.t === 'toss' && z.st === 'run') {   // біжить збоку й кидає каміння туди, де стоїть герой
    go(clamp(w.x - 1, tail() + 1, LOCO - 4), -5.3, Math.abs(w.x - p.x) > 9 ? 11 : 5.5); if (guest() || Math.abs(w.x - p.x) > 8 || Math.abs(p.z + 5.3) > 1) { z.cd = Math.max(z.cd, .7); return true; }
    if (z.cd < 0) { const n = z.hp < z.mx * .5 ? 3 : 1; z.cd = n > 1 ? 2.7 : 2; for (let i = 0; i < n; i++) mark(clamp(w.x + (i ? (i > 1 ? -2.7 : 2.7) : 0), tail() + .5, LOCO - 2), w.z, 1.15, 1.05 + i * .12, 1, p.x, p.z); beep(260, .2, 'triangle', .1, 520); } return true;
  }
  if (z.t === 'slam') {   // застрибує на дах і гепає: тікай із кола, а поки відсапується, стріляй
    if (z.st === 'run') { if (go(tail() - 1.4, 0, 9) && !guest()) leap(z, w.x, w.z, 1.25, 1.9, 2.6); return true; }
    if (z.st === 'roof') { p.y = ROOF; if (!guest() && (z.rest -= dt) < 0) leap(z, w.x, w.z, 1.2, 1.9, 2.4); return true; }
  }
  if (z.t === 'hook') {   // чіпляє якір до останнього вагона, і потяг ледве повзе
    if (!g.cars.length) return true; const x = tail() - 4.1; z.car = g.cars[g.cars.length - 1]; if (z.st === 'run') { if (go(x, 0, 9)) { z.st = 'cling'; toast('Якір зачепився! Поки він живий, потяг ледве їде', 3600); g.shake = .5; beep(120, .5, 'sawtooth', .12, 50); } return true; }
    if (z.st === 'cling') { p.x = lerp(p.x, x, Math.min(1, dt * 6)); p.z = Math.sin(g.t * 2) * .3; if (!z.car.burn) z.car.hp -= ZOMBIES.hook.bite * BAL.bitePow ** g.st * dt; if (Math.random() < dt * 14) burst(W.s, V(tail() - .3, 1, rnd(-.6, .6)), ['#ffd36b', '#ffb02e'], 2, 3); return true; }
  } return false;
}
const hooked = () => g.zs.some(z => z.t === 'hook' && z.st === 'cling' && z.hp > 0);
/* зомбі з чужого потяга: вилазять із люків і перебігають трапами */
function raiders(e, f, dt, gap, T0 = () => pick(['walk', 'walk', 'fast', 'jump', 'jump', ...(g.st > 4 ? ['fat'] : [])])) {
        if (e.left === undefined){ e.left = Math.min(30, 11 + g.st * 2); e.pop = 0; } const up = g.zs.filter(q => q.st === 'perch' && alive(q)).length;
        if (e.left > 0 && f < .78 && up < 6 && g.zs.length < 40 && (e.pop -= dt) < 0) { e.pop = f < .1 ? 0 : .5; e.left--; const z = spawn(T0()); z.hp = z.mx = z.hp * .75; z.st = 'perch'; z.off = rnd(-10, 8); z.p.set(e.rx + z.off, ROOF, RZ + rnd(-.6, .6)); if (f > .1) burst(W.s, z.p.clone(), '#6d6685', 4, 2); }   // вилазять із люків, доки не скінчаться
        e.pk.forEach(q => { if (plankOn(q) && f < .8 && (q.cd -= dt) < 0) { q.cd = gap * 1.25; const z = g.zs.filter(o => o.st === 'perch' && alive(o) && o.pl === undefined).sort((a, b) => Math.abs(a.p.x - q.x) - Math.abs(b.p.x - q.x))[0]; if (z) z.pl = q.i; } });
        g.zs.forEach(z => { if (z.st !== 'perch' || z.pl === undefined) return; const q = e.pk[z.pl]; if (!q || !plankOn(q)) { z.pl = undefined; return; } const d = q.x - z.p.x; z.off += clamp(d, -7 * dt, 7 * dt); if (Math.abs(d) < .3) leap(z, q.x, -.8, .6, .5, 0); }); 
}
/* ---- крок події ---- */
function stepRoad(dt, v) {
  stepMarks(dt); const e = g.evs[0], per = 17 / (BAL.meters * (LK().sp || 1)), ride = g.phase === 'ride' && !g.over; let dk = 0, kt = 0, kr = 0;
  if (e && e.k === 'final') { if (g.phase === 'ride' && g.leg > e.a - 60) kr = stepFinal(e, dt, v, ride); } else if (e && g.phase === 'ride' && g.leg > e.a - 130) {
    const E = EVENTS[e.k], x = LOCO + 5 + (e.a - g.leg) * per; if (e.x === undefined || !guest() || Math.abs(x - e.x) > 8) e.x = x; else e.x = lerp(e.x - v * dt, x, Math.min(1, dt * 3)); e.x1 = e.x + E.len * per; e.on = 1; const f = (g.leg - e.a) / E.len;
    if (!e.said) { e.said = 1; toast(E.say, 3400); beep(330, .5, 'sawtooth', .07, 260); if (e.k === 'raid') beep(220, 1, 'sawtooth', .08, 200); }
    if (f > 0 && e.hp === undefined) e.hp = teamHp(); if (f > 0) e.hp = Math.max(e.hp, teamHp());
    if (e.k === 'tunnel') { kt = Math.ceil((e.x1 - e.x) / MODW); dk = clamp((Math.min(e.x1, LOCO) - Math.max(e.x, tail())) / (LOCO - tail()), 0, 1); for (let i = 0; i < RD.tun.length; i++) RD.tun[i].position.x = e.x + MODW / 2 + i * MODW; e.x1 = e.x + kt * MODW; RD.port[0].position.x = e.x; RD.port[1].position.x = e.x1; stepGates(e, ride); }
    else { kr = Math.ceil((e.x1 - e.x) / MODW) + 2; for (let i = 0; i < RD.rail.length; i++) { RD.rail[i].position.set(e.x + MODW / 2 + i * MODW, 0, RZ); } const mid = (Math.max(tail(), LOCO - 30) + LOCO) / 2 - 3, a = clamp(f / .2, 0, 1), b = clamp((f - .84) / .16, 0, 1); e.dx = -60 * (1 - a) ** 2 - 66 * b * b + Math.sin(g.t * .9) * .7; e.rx = mid + e.dx; RD.train.position.x = e.rx; RD.train.position.y = Math.sin(g.t * 11) * .03; RD.train.rotation.x = Math.sin(g.t * 6) * .01; g.kick = stepPlanks(e, f, dt, ride); }
    if (ride && !guest()) {
      const aim = () => pick(team()), gap = Math.max(.5, 1.12 - g.st * .06) / (net.on ? 1.35 : 1) * rnd(.8, 1.2);
      if (e.k === 'tunnel') { const w = aim(); if ((e.cd = (e.cd === undefined ? .4 : e.cd) - dt) < 0 && w.x > e.x + 3 && w.x < e.x1 - 6 && (e.n = (e.n || 0) + 1) < 26 && g.zs.length < 42) { e.cd = gap * (g.st < 3 ? 1.9 : g.st < 6 ? 1.5 : 1.2); const z = spawn(pick(['walk', 'jump', 'fast', ...(g.st > 2 ? ['iron', 'iron'] : []), ...(g.st > 5 ? ['fat'] : [])])), x = clamp(w.x + (Math.random() < .45 ? rnd(-.8, .8) : rnd(-5, 5)), tail() + .5, LOCO - 2.3), q = rnd(-.8, .8); z.p.set(x, 6.3, q); leap(z, x, q, 1.05, .85, 0); } }
      else raiders(e, f, dt, gap);
    }
    if (f > 1 && !e.end) { e.end = 1; if (teamHp() >= e.hp && ride) { quest('clean'); const b = 12 + g.st * 2; if (!guest()) { g.scrap += b; g.score += b * 4 * g.mult; } toast(`Без жодної подряпини! +${b} брухту`, 2600); tune([523, 659, 784]); } }
    if (e.x1 < Math.max(-78, tail() - 26) && f > 1) { g.zs = g.zs.filter(z => z.st !== 'perch' || (W.s.remove(z.m.g), false)); g.evs.shift(); kt = kr = 0; }
  }
  if (!kr) { g.kick = null; RD.plank.forEach(o => o.visible = o.pad.visible = false); }
  if (!kt) [...RD.beam, ...RD.box].forEach(o => o.visible = o.st.visible = false);
  RD.tun.forEach((m, i) => m.visible = i < kt); RD.port.forEach(m => m.visible = kt > 0); RD.rail.forEach((m, i) => m.visible = i < kr); RD.train.visible = kr > 0 && e.k !== 'final'; if (!(kr && e.k === 'final') && KG.o) KG.o.visible = false;
  /* у тунелі темно, світять лише лампи й фара */
  const was = RD.dk; RD.dk = lerp(RD.dk, dk, Math.min(1, dt * 5)); if (was < .3 && RD.dk >= .3) beep(75, 1.6, 'sawtooth', .07, 60); W.hemi.intensity = .72 * (1 - .3 * RD.dk); W.sun.intensity = 1.02 * (1 - .72 * RD.dk); if (RD.dk > .01) W.s.fog.color.lerp(COL('#171026'), RD.dk * .85); if (W.lamp) W.lamp.material.opacity = .16 + .2 * RD.dk;
  if (kt) W.props.forEach(m => m.visible = !(m.position.x > e.x - 4 && m.position.x < e.x1 + 4 && (m.position.z > 0 || m.position.z > -20))); else if (RD.pv) W.props.forEach(m => m.visible = true); RD.pv = kt;
}
