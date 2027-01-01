/* ===== ОСТАННІЙ БОС: Пожирач, потяг із пащею =====
   Їде поруч після станції BAL.final, і дорога не скінчиться, доки він живий.
   e.sg: 0 під'їжджає, 1 катапульта, 2 трапи, 3 паща-топка, 4 вибухає. Усе рахує ведучий, гість бере етап із події. */
const KG = { o: null, jaw: 0, cat: 0, ht: 0 }, KCAR = { id: 0, x: 0, hp: 1, mx: 1, burn: 0, g: { position: { x: 0 } } }, KX = { kcat: -6.6, king: 2.6 }, KZ = -4.05;
const finalE = () => g.evs.find(e => e.k === 'final'), holdLeg = () => { const e = finalE(); return !!e && (e.sg || 0) < 4 && g.leg > e.a; };
function buildKing() {
  const o = new T.Group(), b = new Batch('metal'), pi = Math.PI / 2, D = '#2a2230', M = '#433548', R = '#7d4032';
  for (let i = -5; i <= 5; i++) b.add(G.cyl, '#6b5560', [i * 2.05, .74, 1.5], [.68, .24, .68], [pi, 0, 0]).add(G.cyl, D, [i * 2.05, .74, 1.58], [.42, .24, .42], [pi, 0, 0]);
  b.add(G.box, D, [0, 1.2, 0], [23, .5, 2.9]);
  /* хвіст: вагон із катапультою */
  b.add(G.box, R, [-7.6, 2.6, 0], [7, 2.6, 2.7]).add(G.box, D, [-7.6, 4, 0], [7.3, .3, 3.1]); for (let i = 0; i < 7; i++) b.add(G.box, i % 2 ? '#8f5340' : '#5f3a3a', [-10.5 + i * .97, 2.6, 1.39], [.86, 2.3, .1], [0, 0, (i % 3 - 1) * .04]).add(G.cone, '#d8c8a8', [-10.5 + i * .97, 1.35, 1.72], [.17, .8, .17], [pi, 0, 0]);
  /* тулуб: котел із ребрами */
  b.add(G.cyl, M, [2.4, 3.5, -.25], [2, 11.4, 2], [0, 0, pi]); for (let i = 0; i < 8; i++) b.add(G.cyl, i % 2 ? '#6a4a3e' : '#564049', [-2.5 + i * 1.5, 3.5, -.25], [2.1, .3, 2.1], [0, 0, pi]);
  b.add(G.box, R, [-2.2, 3.6, -.1], [2.4, 4.2, 2.8]).add(G.box, D, [-2.2, 5.8, -.1], [2.9, .3, 3.3]); [[-.4, 6], [1.8, 6.6], [4, 6], [6.2, 5.6]].forEach(([x, y], i) => b.add(G.cyl, D, [x, y, -.5], [.42, 2.2, .42]).add(G.cyl, '#6b5560', [x, y + 1.05, -.5], [.55, .3, .55]));
  for (let i = 0; i < 6; i++) b.as('stone').add(G.cone, '#e8dcc0', [-2.2 + i * 1.9, 5.55 + (i % 2) * .2, .5], [.24, 1.1, .24], [.5, 0, 0]).as('metal');
  b.add(G.cone, D, [9.8, 2.4, 0], [1.5, 2.6, 1.5], [0, 0, -pi]).add(G.box, '#6b5560', [9.2, 1, 0], [2, .9, 3], [0, 0, -.35]);
  /* обличчя на боку: брови, очі, обід пащі */
  b.add(G.box, D, [2.6, 3.3, 1.15], [5.6, 3.9, .7]).add(G.box, '#7a5a48', [1.25, 5.1, 1.75], [1.9, .42, .5], [0, 0, -.38]).add(G.box, '#7a5a48', [3.95, 5.1, 1.75], [1.9, .42, .5], [0, 0, .38]);
  for (let i = 0; i < 10; i++) b.add(G.lo, '#c9a24a', [.1 + i * .55, 1.5, 1.55], .1);
  b.as('glow').add(G.sph, '#ffd23f', [1.35, 4.62, 1.55], [.5, .42, .2]).add(G.sph, '#ffd23f', [3.85, 4.62, 1.55], [.5, .42, .2]).as('flat').add(G.sph, '#3a0d12', [1.5, 4.56, 1.73], [.16, .26, .08]).add(G.sph, '#3a0d12', [3.7, 4.56, 1.73], [.16, .26, .08]);
  for (let i = 0; i < 4; i++) b.as('glow').add(G.box, '#ff8a2b', [-1.1 + i * .01 - 1.1, 2.6 + i * .62, 1.33], [1.5, .22, .06]);
  b.build(MAT, o);
  /* топка в пащі й дві щелепи */
  KG.fire = new T.Mesh(new T.SphereGeometry(1, 20, 14), new T.MeshBasicMaterial({ color: '#ff9a2b' })); KG.fire.position.set(2.6, 2.95, 1.3); KG.fire.scale.set(2, 1, .35); KG.fire.name = 'kfire'; o.add(KG.fire);
  const jaw = up => { const j = new T.Group(), q = new Batch('metal').add(G.box, up ? '#5d4550' : '#4e3b46', [0, up ? .5 : -.5, 0], [5, 1, .6]).add(G.box, '#8a6a52', [0, up ? .08 : -.08, .1], [5.1, .2, .62]); for (let i = 0; i < 7; i++) q.as('stone').add(G.cone, '#f0e6cc', [-2.1 + i * .7 + (up ? 0 : .35) * (i < 6 ? 1 : 0), up ? -.22 : .22, .2], [.26, .74, .2], [up ? Math.PI : 0, 0, 0]); q.build(MAT, j); j.position.set(2.6, 2.95, 1.7); o.add(j); return j; };
  KG.ju = jaw(1); KG.jd = jaw(0);
  /* катапульта */
  KG.c = new T.Group(); new Batch('wood').add(G.box, '#6a4630', [0, .3, 0], [2.6, .4, 1.5]).add(G.box, '#8a5f3f', [-.9, 1, .55], [.3, 1.5, .25], [0, 0, -.3]).add(G.box, '#8a5f3f', [-.9, 1, -.55], [.3, 1.5, .25], [0, 0, -.3]).as('metal').add(G.cyl, '#c9a24a', [-.7, 1.5, 0], [.16, 1.5, .16], [pi, 0, 0]).add(G.cone, '#d8c8a8', [1.5, .5, .5], [.16, .8, .16], [0, 0, -pi]).add(G.cone, '#d8c8a8', [1.5, .5, -.5], [.16, .8, .16], [0, 0, -pi]).build(MAT, KG.c);
  KG.arm = new T.Group(); new Batch('wood').add(G.box, '#a0724a', [0, 1, 0], [.26, 2.9, .3]).as('metal').add(G.sph, '#6b5560', [0, 2.5, 0], [.55, .32, .55]).as('stone').add(G.ico, '#8d86a6', [0, 2.75, 0], .45).build(MAT, KG.arm); KG.arm.position.set(-.7, 1.5, 0); KG.c.add(KG.arm); KG.c.position.set(-6.6, 4.15, .3); o.add(KG.c);
  o.visible = false; o.position.z = RZ - .1; W.s.add(o); KG.o = o;
}
/* частини боса лежать у загальному списку ворогів, тож у них влучають і герой, і прилади */
function finalPart(z) { const e = finalE(); if (!e || e.rx === undefined) return; z.p.set(e.rx + KX[z.t], z.t === 'king' ? 1.25 : 3.9, KZ); z.st = 'run'; z.shut = z.t === 'king' && !e.op ? 1 : 0; z.stun = 0; if (z.hit > 0) KG.ht = .12; }
function finalKill(z) {
  const e = finalE(), c = z.p.clone().add(V(0, 1.4, 0)); g.shake = .8; buzz([60, 40, 90]); flash(c, '#ffc98a', 1.6); burst(W.s, c, ['#ff8a2b', '#ffd36b', '#5a4038', '#fff1d6'], 60, 9); beep(70, .8, 'sawtooth', .18, 35);
  if (z.t === 'kcat') { quest('boss'); toast('Катапульту розбито! Тепер збий усі трапи', 3600); if (e && !guest()) { e.sg = 2; e.t = 0; } return; }
  if (e && !guest()) { e.sg = 4; e.t = 0; g.leg = Math.max(g.leg, BAL.station - 260); } finalWin();
}
function finalWin() {
  const first = !S.wins; quest('boss'); g.won = 1; if (!guest()) { g.scrap += 200; g.score += 2500 * g.mult; } tune([392, 523, 659, 784, 1047, 1319]);
  if (!DEV) { S.wins = (S.wins || 0) + 1; S.nuts += 150; if (!S.own.includes('gold')) S.own.push('gold'); save(); }
  const e = $('win'); e.innerHTML = `<h2>Гру пройдено!</h2><p>${S.name ? esc(S.name) + (g.mn ? ` і ${esc(g.mn)}` : '') + ': Пожирача' : 'Пожирача'} здолано</p><p class="nut">${nutI}<b>+150</b><span>${first ? 'і паровоз «Золотий експрес» у депо' : 'це вже перемога номер ' + S.wins}</span></p>`; clearTimeout(finalWin.t); finalWin.t = setTimeout(() => { if (mode !== 'play' || g.over) return; show('win', 1); toast('Дорога не закінчується: їдемо далі на рекорд', 4500); finalWin.t = setTimeout(() => show('win', 0), 6000); }, 2300);
  for (let i = 0; i < 9; i++) setTimeout(() => { if (mode !== 'play' || g.over) return; const p = V(lerp(tail(), LOCO + 2, Math.random()), rnd(6.5, 9), rnd(-4, 1)), c = pick(['#ffd36b', '#ff7d8c', '#7fe3ff', '#a6ff4d']); burst(W.s, p, [c, '#fff8ec'], 26, 7); flash(p, c, .8); beep(rnd(500, 900), .12, 'triangle', .05, 300); }, 900 + i * 620);
}
/* смужка здоров'я боса: третина на кожен етап */
function bossBar() {
  const e = finalE(), on = !!e && e.on && (e.sg || 0) < 4; if ($('boss').hidden === on) show('boss', on); if (!on) return false; if (!guest()) { const b = g.zs.find(q => ZOMBIES[q.t].boss === 2 && q.hp > 0); e.hk = b ? b.hp / b.mx : 1; } const sg = e.sg || 0, z = g.zs.find(q => ZOMBIES[q.t].boss === 2 && q.hp > 0), P = e.pk || [], k = guest() ? e.hk === undefined ? 1 : e.hk : z ? z.hp / z.mx : 1, pl = P.length ? 1 - P.reduce((a, q) => a + ((e.got || 0) >> q.i & 1 ? 1 : 0), 0) / P.length : 1;
  const v = [sg < 2 ? (sg ? k : 1) : 0, sg < 3 ? (sg === 2 ? pl : 1) : 0, sg === 3 ? k : 1]; ['k1', 'k2', 'k3'].forEach((i, j) => wid(i, v[j] * 100)); txt('kt', sg < 1 ? 'Пожирач' : sg === 1 ? 'Збий катапульту' : sg === 2 ? 'Збий усі трапи' : e.op ? 'Паща відкрита: бий!' : 'Паща закрита: ухиляйся'); return true;
}
function stepFinal(e, dt, v, ride) {
  if (!KG.o) buildKing(); const o = KG.o; e.sg = e.sg || 0; e.t = e.sgo === e.sg ? (e.t || 0) + dt : 0; const fresh = e.sgo !== e.sg; e.sgo = e.sg; e.on = 1; e.T = (e.T || 0) + dt;
  if (!e.said) { e.said = 1; toast(EVENTS.final.say, 4200); beep(110, 1.6, 'sawtooth', .14, 60); setTimeout(() => beep(85, 1.4, 'sawtooth', .13, 45), 500); g.shake = .5; }
  const mid = (Math.max(tail(), LOCO - 30) + LOCO) / 2 - 1, a = clamp(e.T / 3.2, 0, 1), dead = e.sg === 4, want = e.sg === 1 ? 5.2 : e.sg === 3 ? -3 : 0;   // потрібна частина боса стає навпроти середини нашого потяга
  e.off = lerp(e.off || 0, want, Math.min(1, dt * .9)); e.dx = -62 * (1 - a) ** 2; if (dead) e.back = (e.back || 0) + dt * (4 + e.t * 11); e.rx = mid + e.off + e.dx + (e.sg === 2 ? 0 : Math.sin(g.t * .5) * 3.2 * (1 - (dead ? 1 : 0))) - (e.back || 0);
  o.visible = e.rx > -75; o.position.set(e.rx, Math.sin(g.t * 11) * .04, RZ - .1); o.rotation.x = Math.sin(g.t * 6) * .008; o.rotation.z = dead ? Math.sin(e.t * 21) * .012 : 0;
  const n = RD.rail.length; for (let i = 0; i < n; i++) { const s = ((i * MODW + (e.sh = (e.sh || 0) - v * dt / n) + n * MODW * 50) % (n * MODW)); RD.rail[i].position.set(s - 110, 0, RZ); }
  /* вигляд: щелепи, вогонь, катапульта */
  const open = dead ? 1 : e.sg === 3 && e.op ? 1 : e.sg < 3 ? .12 : .05; KG.jaw = lerp(KG.jaw, open, Math.min(1, dt * 9)); const q = KG.jaw * .78 + Math.sin(g.t * 17) * .02 * KG.jaw; KG.ju.position.y = 2.95 + q; KG.jd.position.y = 2.95 - q; KG.ht -= dt; KG.fire.material.color.set(KG.ht > 0 && e.sg === 3 ? '#fff6d0' : '#ff9a2b'); KG.fire.scale.set(2.1, .25 + q * 1.05, .4); if (v > 1 && Math.random() < dt * 16) fpuff(e.rx + pick([-.4, 1.8, 4, 6.2]), 7.4, RZ - .6, -v * .5, rnd(2, 4), 0, rnd(.3, .6), rnd(.5, .9), 0);
  KG.c.visible = e.sg < 2; KG.cat = Math.max(0, KG.cat - dt * 1.6); KG.arm.rotation.z = .9 - (KG.cat > .55 ? (1 - KG.cat) * 4.4 : KG.cat * 3.6); KG.c.scale.setScalar(KG.ht > 0 && e.sg === 1 ? 1.06 : 1);
  if (e.sg === 3 && e.op && Math.random() < dt * 22) fpuff(e.rx + 2.6 + rnd(-1.6, 1.6), 2.9 + rnd(-.5, .5), RZ + 1.9, -3, rnd(1, 3), rnd(1, 3), rnd(.25, .5), rnd(.3, .6));
  if (dead) { if (e.t < 2.6 && Math.random() < dt * 9) { const p = V(e.rx + rnd(-10, 9), rnd(1.5, 6), RZ + 1.6); flash(p, '#ffc98a', 1.1); burst(W.s, p, ['#ff8a2b', '#ffd36b', '#4a4048'], 20, 7); g.shake = Math.max(g.shake, .25); beep(rnd(60, 110), .35, 'sawtooth', .1, 35); } g.kick = null; RD.plank.forEach(p => p.visible = p.pad.visible = false); if (!guest() && e.rx < -72) { g.evs.shift(); o.visible = false; return 0; } return n; }
  g.kick = e.sg === 2 ? stepPlanks(e, Math.min(.72, .17 + e.t * .055), dt, ride) : null; if (e.sg !== 2) RD.plank.forEach(p => p.visible = p.pad.visible = false);
  if (!ride || guest()) return n;
  /* далі лише ведучий */
  const wv = () => pick(team()) || g, x0 = e.rx + KX[e.sg === 1 ? 'kcat' : 'king'];
  if (e.sg === 0) { if (a >= 1) { e.sg = 1; const z = spawn('kcat'); finalPart(z); e.cd = 1.2; } return n; }
  if (e.sg === 1) { if (!g.zs.some(z => z.t === 'kcat' && z.hp > 0)) { e.sg = 2; return n; } if ((e.cd -= dt) < 0) { const k = g.zs.find(z => z.t === 'kcat'), w = wv(), m = k.hp < k.mx * .5 ? 3 : 2; e.cd = 2.3; KG.cat = 1; for (let i = 0; i < m; i++) mark(clamp(w.x + (i ? (i > 1 ? -2.9 : 2.9) : 0), tail() + .5, LOCO - 2), w.z, 1.15, 1.15 + i * .14, 1, x0, KZ); beep(240, .25, 'triangle', .1, 520); } return n; }
  if (e.sg === 2) {
    raiders(e, .5, dt, Math.max(.75, 1.12 - g.st * .03) / (net.on ? 1.35 : 1), () => pick(['walk', 'walk', 'fast', 'jump', 'iron'])); if (e.left < 1) e.left = 3;
    if (e.pk && e.pk.length && e.pk.every(p => (e.got || 0) >> p.i & 1) && e.t > 2) { e.sg = 3; e.op = 0; e.cd = 1; e.ot = 2.2; g.zs.forEach(z => { if (z.st === 'perch') { z.hp = 0; W.s.remove(z.m.g); } }); const z = spawn('king'); finalPart(z); toast('Трапів немає! Бий у пащу, щойно вона відкриється', 4000); beep(90, 1.3, 'sawtooth', .14, 50); } return n;
  }
  if (e.sg === 3) {
    const z = g.zs.find(q => q.t === 'king' && q.hp > 0); if (!z) { e.sg = 4; return n; } if ((e.ot -= dt) < 0) { e.op = e.op ? 0 : 1; e.ot = e.op ? 5.5 : 2.4; e.cd = Math.min(e.cd, e.op ? 1 : .2); beep(e.op ? 130 : 95, .5, 'sawtooth', .12, e.op ? 60 : 120); g.shake = Math.max(g.shake, .15); }
    if ((e.cd -= dt) < 0) { const w = wv(), low = z.hp < z.mx * .45, m = e.op ? 1 : low ? 4 : 3, s = Math.random() < .5 ? 1 : -1; e.cd = e.op ? (low ? 1.5 : 1.9) : 1.25; for (let i = 0; i < m; i++) mark(clamp(w.x + s * (i - (m > 2 ? 1 : 0)) * 2.7, tail() + .5, LOCO - 2), w.z, 1.15, 1.1 + i * .1, 2, x0, KZ); beep(170, .3, 'sawtooth', .08, 320); }
  } return n;
}
/* нагорода: паровоз у золоті з короною на трубі */
function goldLoco(b) {
  const pi = Math.PI / 2; for (let i = 0; i < 4; i++) b.as('metal').add(G.cyl, '#fff3c4', [.2 + i * 1.05, 1.95, 0], [1.08, .12, 1.08], [0, 0, pi]); for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283; b.add(G.cone, '#ffe27a', [2.9 + Math.cos(a) * .42, 4.35, Math.sin(a) * .42], [.13, .5, .13]).as('glow').add(G.lo, i % 2 ? '#ff5a6e' : '#7fe3ff', [2.9 + Math.cos(a) * .42, 4.66, Math.sin(a) * .42], .08).as('metal'); } b.add(G.cyl, '#ffe27a', [2.9, 4.08, 0], [.52, .2, .52]);
}
