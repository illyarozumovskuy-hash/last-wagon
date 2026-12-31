/* ===== ПАСАЖИРИ Й ПОМІЧНИКИ =====
   Люди чекають на пероні. Кожного можна взяти пасажиром: він сидить у вагоні й платить, коли доїде.
   Наодинці людину можна найняти помічником. Удвох помічників немає: там допомагає друг. */
const ROLES = {
  shot: { n: 'Стрілець', d: 'стріляє найсильніше й пришвидшує прилади на своєму вагоні', k: 'sniper', i: 'dmg' },
  mech: { n: 'Механік', d: 'лагодить і гасить вагони, а між цим стріляє', k: 'mech', i: 'fix' },
  coal: { n: 'Кочегар', d: 'підкидає вугілля, коли топка холоне, а між цим стріляє', k: 'driver', i: 'coal' },
}, RK = Object.keys(ROLES);
const FOLK = [['Оля', 1], ['Тарас', 0], ['Марічка', 1], ['Богдан', 0], ['Соломія', 1], ['Остап', 0], ['Дарина', 1], ['Назар', 0], ['Леся', 1], ['Панас', 0], ['Зоряна', 1], ['Юрко', 0], ['Ганна', 1], ['Левко', 0]];
const FC = [['#4f7fb0', '#ffd36b'], ['#7a9a4a', '#f2b8a0'], ['#b0568a', '#8fe3f5'], ['#d18a35', '#4a5f8f'], ['#5a9a8a', '#ffc53d'], ['#8a6ac0', '#ffe0b0']];
const FX = [-10, -7, 10, 13];   // місця на пероні
const nights = n => n + (n === 1 ? ' станцію' : ' станції'), fareOf = p => Math.round(BAL.fare * p.d0 + 1.5 * g.st), ptsOf = p => Math.round(BAL.farePts * p.d0 * (1 + .12 * g.st));
const seats = c => WAGONS[c.type].seats, taken = c => g.ride.filter(p => p.car === c.id).length, freeCar = () => g.cars.find(c => taken(c) < seats(c)), maxHelp = () => g.cars.length, hirePrice = () => BAL.hire + 6 * g.st + BAL.hireUp * g.help.length;
/* один помічник на один вагон; стрільця ставимо туди, де є прилад */
const freeHome = r => { const l = g.cars.filter(c => !g.help.some(H => H.car === c.id)); return (r === 'shot' && l.find(c => c.slots.some(Boolean))) || l[l.length - 1]; };
/* ---- моделі ---- */
const fGeo = {};
function folkHead(b, p, y) {
  const f = FOLK[p.ni][1], hair = ['#5a3524', '#2b2036', '#b5713a', '#d9a04a'][p.ni % 4], skin = p.ni % 5 === 3 ? '#c98a62' : '#f3c29b';
  b.as('flat').add(G.sph, skin, [0, y, .02], [.27, .27, .25]).add(G.sph, skin, [0, y - .03, .27], [.045, .04, .04]);[-1, 1].forEach(x => b.add(G.sph, '#fffaf0', [x * .1, y + .02, .22], [.062, .075, .045]).add(G.sph, '#3a1f3d', [x * .1, y + .015, .255], [.036, .05, .025]).add(G.lo, '#f28d86', [x * .17, y - .08, .2], [.045, .03, .03])); b.add(G.box, '#a83a3a', [0, y - .12, .245], [.1, .03, .02]);
  b.as('cloth').add(G.sph, hair, [0, y + .07, -.06], [.29, .27, .26]); if (f)[-1, 1].forEach(x => b.add(G.sph, hair, [x * .26, y - .12, -.04], [.09, .2, .1]));
  if (p.r === 'shot') b.add(G.cyl, '#3f6a4a', [0, y + .2, 0], [.4, .05, .38]).add(G.cyl, '#4f7f58', [0, y + .3, 0], [.22, .2, .22]).add(G.cone, '#f0503c', [.18, y + .42, 0], [.04, .28, .04], [0, 0, -.4]);
  if (p.r === 'mech') b.as('metal').add(G.sph, '#ffc53d', [0, y + .15, 0], [.3, .22, .29]).add(G.cyl, '#ffc53d', [0, y + .14, .06], [.33, .04, .34]);
  if (p.r === 'coal') b.add(G.cyl, '#3a3148', [0, y + .22, .02], [.3, .12, .3]).add(G.box, '#2b2036', [0, y + .18, .24], [.34, .04, .2]).as('flat').add(G.sph, '#6a5560', [.12, y - .06, .24], [.07, .04, .02]);
}
function folk(p) {
  const key = p.ni + p.r + p.ci, [A, B] = FC[p.ci]; if (!fGeo[key]) { const b = new Batch('cloth');[-1, 1].forEach(x => b.add(G.cyl, '#4a4468', [x * .11, .22, 0], [.085, .44, .085]).as('metal').add(G.sph, '#2b2036', [x * .11, .05, .05], [.11, .08, .17]).as('cloth')); b.add(G.cone, A, [0, .78, 0], [.36, .8, .3]).add(G.cyl, A, [0, .82, 0], [.24, .4, .2]).add(G.sph, A, [0, 1, 0], [.27, .15, .22]).add(G.cyl, B, [0, 1.12, 0], [.2, .1, .18]).add(G.box, B, [0, .8, .21], [.05, .3, .03]).add(G.cyl, A, [-.3, .82, .02], [.075, .42, .075], [0, 0, -.2]).add(G.box, '#a8683f', [-.44, .4, .02], [.16, .34, .46]).as('metal').add(G.box, '#ffc53d', [-.44, .4, .26], [.17, .06, .03]); folkHead(b, p, 1.4); fGeo[key] = b.build().geometry; }
  const o = new T.Group(), m = new T.Mesh(fGeo[key], MAT), a = new T.Group(); m.castShadow = true; o.add(m, a); a.position.set(.27, 1.02, 0); new Batch('cloth').add(G.cyl, A, [0, .2, 0], [.075, .4, .075]).as('flat').add(G.sph, '#f3c29b', [0, .44, 0], .085).build(MAT, a); o.arm = a; return o;
}
function bust(p) { const k = 'b' + p.ni + p.r; if (!fGeo[k]) { const b = new Batch(); folkHead(b, p, 0); fGeo[k] = b.build().geometry; } return new T.Mesh(fGeo[k], MAT); }
function drawWait() { if (!W.folk) { W.folk = new T.Group(); W.plat.add(W.folk); } W.folk.clear(); g.wait.forEach(p => { p.o = folk(p); p.o.position.set(FX[p.s], 1.12, -3.7); W.folk.add(p.o); }); }
function drawRide() { g.cars.forEach(c => { const l = g.ride.filter(p => p.car === c.id), k = l.map(p => p.id).join(); if (k === (c.rk || '')) return; c.rk = k; if (c.rg) c.g.remove(c.rg); c.rg = new T.Group(); c.g.add(c.rg); l.forEach((p, i) => { const m = bust(p); m.scale.setScalar(1.05); m.position.set(i ? 1.1 : -1.1, 2.06, 1.27); c.rg.add(m); }); }); }
/* ---- хто чекає на наступній станції ---- */
function genPeople() {
  const n = Math.min(4, 2 + (g.st > 1 && Math.random() < .5 ? 1 : 0) + (g.st > 4 ? 1 : 0)), nm = FOLK.map((_, i) => i).filter(i => !g.ride.some(p => p.ni === i) && !g.help.some(p => p.ni === i)).sort(() => Math.random() - .5), rs = [...RK].sort(() => Math.random() - .5), at = [0, 1, 2, 3].sort(() => Math.random() - .5);
  g.wait = Array.from({ length: n }, (_, i) => { const d = 1 + (Math.random() * 3 | 0); return { id: g.pid = (g.pid || 0) + 1, ni: nm[i], r: rs[i % 3], ci: Math.random() * FC.length | 0, d, d0: d, s: at[i] }; }); drawWait();
}
function takeP(id) {
  if (guest()) return cmd('pas', id); const p = g.wait.find(q => q.id === id), c = freeCar(); if (!p || !c || g.phase !== 'stop') return; g.wait = g.wait.filter(q => q !== p); p.car = c.id; g.ride.push(p); drawWait(); drawRide(); ring(V(c.x, ROOF, 0), '#ffd36b', 3.4); burst(W.s, V(c.x, 2.4, 1.4), ['#ffd36b', '#fff8ec'], 14, 3); tune([523, 659]);
}
function hire(id) {
  const p = g.wait.find(q => q.id === id), pr = hirePrice(); if (!p || net.on || g.help.length >= maxHelp() || g.scrap < pr) return; g.scrap -= pr; g.wait = g.wait.filter(q => q !== p); drawWait();
  putHelp(p); ring(V(LOCO - 5, ROOF + .1, .5), '#7fe3ff', 2.6); burst(W.s, V(LOCO - 5, ROOF + 1, .5), ['#7fe3ff', '#fff8ec'], 20, 4); tune([523, 659, 784]);
}
function putHelp(p) {
  g.hired = 1;
  const c = g.cars.find(q => q.id === p.car && !g.help.some(H => H.car === q.id)) || freeHome(p.r); if (!c) return; const h = makeHero(FC[p.ci], ROLES[p.r].k); W.s.add(h.g); fitHero(h, { multi: 0, dmg: 0, rate: 0, chain: 0, fix: p.r === 'mech' ? 1 : 0, heart: 0, legs: 0 }); g.help.push({ ...p, h, sh: blob(W.s, .5), car: c.id, x: LOCO - 5, z: .5, hp: BAL.helpHp, inv: 0, cd: 0, at: 0, wt: 0, face: 0, busy: 0 });
}
const dropHelp = H => { W.s.remove(H.h.g, H.sh); };
function clearPeople() { if (!g) return; g.help.forEach(dropHelp); g.help = []; g.ride = []; g.wait = []; if (W.folk) W.folk.clear(); }
/* ---- доїхали ---- */
function payFares() {
  g.paid = null; let n = 0, s = 0, q = 0; g.ride.forEach(p => { if (--p.d <= 0) { n++; s += fareOf(p); q += ptsOf(p) * g.mult; } }); g.ride = g.ride.filter(p => p.d > 0); if (n) { quest('pass', n); g.paid = { n, s, q: Math.round(q) }; if (!guest()) { g.scrap += s; g.score += q; } burst(W.s, V(g.cars[0].x, 2.4, -2.4), ['#ffd36b', '#fff8ec', '#7fe3ff'], 24, 4); }
  drawRide(); g.help.forEach(H => { H.hp = BAL.helpHp; });
}
function carGone(c) { const n = g.ride.filter(p => p.car === c.id).length; g.ride = g.ride.filter(p => p.car !== c.id); g.help.forEach(H => { if (Math.abs(H.x - c.x) < CAR / 2) H.x = c.x + CAR / 2 + .8; }); g.left = ''; g.help.filter(H => H.car === c.id).forEach(H => { const o = freeHome(H.r); if (o) H.car = o.id; else { g.left = FOLK[H.ni][0]; dropHelp(H); g.help = g.help.filter(q => q !== H); } }); return n; }
const unpaid = n => n ? `. ${n > 1 ? 'Пасажири зістрибнули й не заплатять' : 'Пасажир зістрибнув і не заплатить'}` : '', bye = () => g.left ? `. ${g.left} лишається без вагона й сходить` : '';
/* ---- помічники: прості й передбачувані ---- */
const manned = c => g.help.some(H => H.r === 'shot' && H.hp > 0 && H.car === c.id && Math.abs(H.x - c.x) < CAR / 2);
function hitHelp(H) { if (H.inv > 0 || H.hp <= 0) return; H.hp--; H.inv = 1.6; burst(W.s, V(H.x, ROOF + 1, H.z), '#fff8ec', 6, 2.5); beep(240, .2, 'sawtooth', .07, 110); if (H.hp <= 0) toast(`${FOLK[H.ni][0]} перепочине до станції`, 2600); }
function stepPeople(dt, run, dock) {
  g.wait.forEach((p, i) => { if (!p.o) return; p.o.position.y = 1.12 + Math.abs(Math.sin(g.t * 5 + i * 2)) * .06; p.o.arm.rotation.z = -.5 + Math.sin(g.t * 9 + i) * .45; p.o.rotation.y = Math.sin(g.t * .8 + i) * .25; });
  g.help.forEach((H, i) => {
    const c = g.cars.find(q => q.id === H.car) || g.cars[g.cars.length - 1]; if (!c) return; H.car = c.id; H.inv -= dt; H.cd -= dt; H.at -= dt; H.wt -= dt; let job = '', mv = 0; const down = H.hp <= 0;
    if (!down && (run || dock)) {
      let tx = c.x + .2, tz = i % 2 ? -.55 : .55, bad = null; const bs = beamSide(H.x); if (bs) tz = -bs * .75;
      if (H.r === 'shot') { const j = c.slots.findIndex(Boolean); if (j >= 0) tx = c.x + slotX(j) + (j ? -1 : 1); }
      if (H.r === 'mech') { const mine = q => !g.help.some(o => o !== H && o.r === 'mech' && o.hp > 0 && o.busy === q.id), cs = g.cars.filter(mine); bad = cs.find(q => q.burn) || (H.busy && g.cars.find(q => q.id === H.busy && q.hp < q.mx * .92)) || [...cs].sort((a, b) => a.hp / a.mx - b.hp / b.mx)[0]; if (bad && (bad.burn || bad.hp < bad.mx * (H.busy === bad.id ? .92 : .65))) { H.busy = bad.id; tx = bad.x + .4; } else { bad = null; H.busy = 0; } }
      if (H.r === 'coal') { const alone = g.heat < 22 || !g.help.some(o => o !== H && o.r === 'coal' && o.hp > 0 && o.busy); H.busy = g.heat < 42 && alone ? 1 : g.heat > 82 ? 0 : H.busy; if (H.busy) tx = LOCO - 2.4; }
      g.marks.forEach(m => { const k = 'h' + H.id; if (m.t < .3 || Math.hypot(m.x - H.x, m.z - H.z) > m.r + .4) return; if (m[k] === undefined) m[k] = Math.random() < .65 ? (H.x > m.x ? 1 : -1) : 0; if (m[k]) tx = m.x + m[k] * (m.r + 1); });
      tx = clamp(tx, tail() + .3, LOCO - 2); const dx = tx - H.x, dz = tz - H.z; if (Math.abs(dx) > .12) { mv = Math.sign(dx); H.x += mv * Math.min(Math.abs(dx), 5.4 * dt); } H.z += clamp(dz, -5 * dt, 5 * dt);
      if (Math.abs(dx) < .5) { if (bad && Math.abs(H.x - bad.x) < 1.2) { job = 'fix'; bad.hp = Math.min(bad.mx, bad.hp + BAL.helpFix * dt); if (H.wt < 0) { H.wt = .3; burst(W.s, V(H.x, ROOF + .3, H.z), '#7fe3ff', 2, 2); } } if (H.r === 'coal' && H.busy) { job = 'coal'; g.heat = Math.min(100, g.heat + BAL.helpCoal * dt); if (H.wt < 0) { H.wt = .32; burst(W.s, V(H.x + .8, ROOF + .3, 0), ['#ff8a2b', '#ffd36b'], 2, 2); } } }
      if (run && !job && !mv && H.cd <= 0) { const t = fire(V(H.x, ROOF + .95, H.z), 1, BAL.helpDmg * (H.r === 'shot' ? 1 : BAL.helpHalf) * BAL.helpUp ** g.st, 8, 'help', H.h); if (t) { H.cd = 1 / BAL.helpRate; H.aim = t; H.at = .35; const a = Math.atan2(t.p.x - H.x, t.p.z - H.z); H.face = a; H.h.up(); flash(muzzle(H.h, a, H.x, H.z), '#ffe2ae', .18); } }
    }
    const f = job === 'coal' ? Math.PI / 2 : H.at > 0 && H.aim ? Math.atan2(H.aim.p.x - H.x, H.aim.p.z - H.z) : mv ? mv * Math.PI / 2 : job ? 0 : .3; let d = f - H.face; d = Math.atan2(Math.sin(d), Math.cos(d)); H.face += d * Math.min(1, dt * 12);
    H.h.g.position.set(H.x, ROOF, H.z); H.h.g.rotation.y = H.face; H.h.g.visible = down || H.inv <= 0 || (g.t * 14 | 0) % 2 === 0; H.h.anim(g.t + i * 2 + 3, g.over || down ? 'sit' : job ? 'throw' : mv ? 'run' : 'idle', mv ? .8 : 0, g.over || down ? 0 : H.at, job); H.sh.position.set(H.x, ROOF + .04, H.z);
  });
}
/* ---- картки на станції ---- */
const manI = '<svg viewBox="0 0 24 24" width="24" height="24" fill="currentColor" aria-hidden="true"><circle cx="12" cy="7" r="5"/><path d="M3 22c0-6 4-9 9-9s9 3 9 9z"/></svg>';
const manBtns = () => g.wait.map(p => `<button class="man" data-m="${p.id}" aria-label="${FOLK[p.ni][0]}, пасажир">${manI}</button>`).join('') + g.help.map((H, i) => `<button class="man hp" data-h="${i}" aria-label="${FOLK[H.ni][0]}, помічник">${ico(ROLES[H.r].i)}</button>`).join('');
function manCard(l) {
  if (l.h !== undefined) { const H = g.help[l.h]; if (!H) return ''; const n = g.cars.length - g.cars.findIndex(c => c.id === H.car); return `<div class="info">${ico(ROLES[H.r].i)}<div><b>${FOLK[H.ni][0]}, ${ROLES[H.r].n.toLowerCase()}</b><span>${ROLES[H.r].d}${`. Його вагон ${n} із ${g.cars.length}, рахуючи з хвоста`}</span></div></div>${g.cars.length > 1 ? '<button data-p="next"><b>На інший вагон</b></button>' : ''}<button data-p="bye"><b>Відпустити</b></button><button data-p="x"><b>Готово</b></button>`; }
  const p = g.wait.find(q => q.id === l.m); if (!p) return ''; const R = ROLES[p.r], pr = hirePrice(), full = !freeCar(), much = g.help.length >= maxHelp();
  return `<div class="info">${manI}<div><b>${FOLK[p.ni][0]}</b><span>Їде ${nights(p.d)}. За це ${fareOf(p)} брухту й ${num(ptsOf(p))} очок</span></div></div><button class="buy" data-p="take" ${full ? 'disabled' : ''}><b>${full ? 'Немає місць' : 'Взяти пасажиром'}</b></button>${net.on ? '' : `<button data-p="hire" ${much || g.scrap < pr ? 'disabled' : ''}><span><b>${much ? 'На кожному вагоні вже є помічник' : 'Помічник: ' + R.n.toLowerCase()}</b><small>${R.d}</small></span>${much ? '' : priced(pr)}</button>`}<button data-p="x"><b>Назад</b></button>`;
}
function manAct(a) {
  const l = g.look; if (!l) return; if (a === 'x') g.look = null; if (a === 'take') { g.look = null; takeP(l.m); } if (a === 'hire') { g.look = null; hire(l.m); }
  if (a === 'next') { const H = g.help[l.h], i = g.cars.findIndex(c => c.id === H.car); const to = g.cars[(i - 1 + g.cars.length) % g.cars.length].id, o = g.help.find(q => q.car === to); if (o) o.car = H.car; H.car = to; beep(620, .1, 'triangle', .1, 820); } if (a === 'bye') { const H = g.help[l.h]; g.look = null; dropHelp(H); g.help = g.help.filter(q => q !== H); beep(300, .15, 'triangle', .12, 180); }
}
/* ---- гість отримує людей зі знімка ---- */
const packP = p => [p.id, p.ni, RK.indexOf(p.r), p.ci, p.d, p.d0, p.s, p.car || 0];
const unpackP = a => ({ id: n0(a[0], 0, 1e6), ni: n0(a[1], 0, FOLK.length - 1) | 0, r: RK[n0(a[2], 0, 2) | 0], ci: n0(a[3], 0, FC.length - 1) | 0, d: n0(a[4], 0, 3), d0: n0(a[5], 1, 3), s: n0(a[6], 0, 3) | 0, car: n0(a[7], 0, 1e6) });
function mirrorPeople(w, r) {
  let ch = 0; const k = l => l.map(p => p.id).join(); w = (Array.isArray(w) ? w : []).slice(0, 4).map(unpackP); r = (Array.isArray(r) ? r : []).slice(0, 16).map(unpackP); if (k(w) !== k(g.wait)) { g.wait = w; drawWait(); if (g.look && g.look.m) g.look = null; ch = 1; } if (k(r) !== k(g.ride)) ch = 1; g.ride = r; drawRide(); return ch;
}
