/* Герой: кур'єр у плащі з кошиком. Обличчям дивиться в +z */
function makeHero(col = ['#f0503c', '#ffc53d'], kind = 'driver') {
  const g = new T.Group(), b = new T.Group(); g.add(b);
  const coat = col[0], dk = '#3a1f3d', skin = '#f3c29b', pants = '#2c5f78';
  const lt = COL(coat).multiplyScalar(1.25), low = COL(coat).multiplyScalar(.72), trim = col[1];
  /* плащ із полами, пасок, ґудзики, наплічник */
  const c = new Batch('cloth').add(G.cyl, coat, [0, .82, 0], [.26, .42, .21]).add(G.cone, coat, [0, .74, 0], [.41, .66, .35]).add(G.sph, coat, [0, 1.01, 0], [.29, .16, .23]);
  for (let i = 0; i < 9; i++) { const q = i / 9 * 6.283; c.add(G.box, i % 2 ? low : coat, [Math.sin(q) * .32, .5, Math.cos(q) * .27], [.2, .22, .06], [-.22, q, 0]); }
  c.as('metal').add(G.cyl, '#5a3a2c', [0, .72, 0], [.315, .085, .27]).add(G.box, trim, [0, .72, .27], [.13, .11, .05]).add(G.lo, trim, [0, .86, .225], .028).add(G.lo, trim, [0, .97, .222], .028).as('cloth').add(G.box, lt, [0, .9, .2], [.045, .3, .04]);[-1, 1].forEach(x => c.add(G.box, low, [x * .17, .6, .27], [.13, .1, .05], [-.25, x * .5, 0]).add(G.box, '#5a3a2c', [x * .15, .96, .17], [.05, .32, .05], [-.2, 0, 0]));
  c.add(G.box, '#a8683f', [0, .92, -.27], [.36, .36, .18]).add(G.box, '#c98a4b', [0, 1.04, -.29], [.39, .14, .2]).add(G.cyl, trim, [0, 1.16, -.27], [.08, .42, .08], [0, 0, Math.PI / 2]).as('metal').add(G.box, '#ffe9b0', [0, .97, -.39], [.08, .09, .03]);
  c.build(MAT, b);
  const head = new T.Group(); head.position.set(0, 1.34, .02); b.add(head);
  const hd = new Batch('cloth').add(G.sph, coat, [0, .06, -.07], [.385, .375, .34]).add(G.cone, coat, [0, .36, -.2], [.18, .44, .18], [-.9, 0, 0]).as('flat').add(G.sph, skin, [0, -.02, .09], [.285, .26, .235]).add(G.sph, skin, [0, -.05, .33], [.045, .04, .04])
    .add(G.sph, '#fffaf0', [-.105, 0, .275], [.07, .085, .05]).add(G.sph, '#fffaf0', [.105, 0, .275], [.07, .085, .05]).add(G.sph, dk, [-.1, -.005, .315], [.042, .058, .025]).add(G.sph, dk, [.1, -.005, .315], [.042, .058, .025]).as('glow').add(G.lo, '#ffffff', [-.088, .02, .34], .014).add(G.lo, '#ffffff', [.112, .02, .34], .014).as('flat').add(G.lo, '#f28d86', [-.185, -.09, .25], [.05, .032, .03]).add(G.lo, '#f28d86', [.185, -.09, .25], [.05, .032, .03]).add(G.box, dk, [0, -.135, .305], [.09, .022, .02]);
  for (let i = 0; i < 5; i++) hd.add(G.sph, '#7a4326', [(i - 2) * .085, .165 - Math.abs(i - 2) * .012, .235], [.07, .06, .06], [0, 0, (i - 2) * .3]);   // чубчик
  for (let i = 0; i < 14; i++) { const q = i / 14 * 6.283; hd.as('cloth').add(G.sph, lt, [Math.cos(q) * .3, .03 + Math.sin(q) * .3, .15], [.055, .055, .06]); }
  hd.as('metal').add(G.box, '#5a3a2c', [0, .275, .13], [.6, .06, .28], [.35, 0, 0]);[-.12, .12].forEach(x => hd.add(G.cyl, trim, [x, .3, .24], [.105, .08, .105], [1.2, 0, 0]).as('glow').add(G.cyl, '#8fe3f5', [x, .315, .28], [.075, .03, .075], [1.2, 0, 0]).as('metal')); hd.build(MAT, head);
  const limb = (x, y, c1, c2, l, foot) => { const p = new T.Group(); p.position.set(x, y, 0); b.add(p); const q = new Batch('cloth').add(G.cyl, c1, [0, -l / 2, 0], [.095, l, .095]); foot ? q.as('metal').add(G.sph, c2, [0, -l, .06], [.125, .11, .2]).add(G.cyl, c2, [0, -l + .12, 0], [.12, .16, .12]).add(G.cyl, '#8f5a3c', [0, -l + .21, 0], [.13, .05, .13]).add(G.box, '#1c1226', [0, -l - .08, .06], [.2, .05, .36]) : q.add(G.sph, c1, [0, 0, 0], .115).add(G.cyl, col[1], [0, -l + .07, 0], [.115, .07, .115]).as('metal').add(G.sph, '#5a3a2c', [0, -l, 0], .1).add(G.sph, '#5a3a2c', [x > 0 ? -.07 : .07, -l + .01, .05], .042); q.build(MAT, p); return p; };
  const legs = [limb(-.14, .5, pants, dk, .42, 1), limb(.14, .5, pants, dk, .42, 1)], arms = [limb(-.31, 1.03, coat, col[1], .36), limb(.31, 1.03, coat, col[1], .36)];
  const scarf = [0, 1].map(i => { const p = new T.Group(); p.position.set(i ? .06 : -.06, 1.12, -.16); b.add(p); new Batch('cloth').add(G.box, col[1], [0, 0, -.34], [.15, .05, .68]).add(G.box, '#fff1d6', [0, .004, -.52], [.155, .052, .07]).add(G.box, '#fff1d6', [0, .004, -.62], [.155, .052, .04]).build(MAT, p); return p; }); new Batch('cloth').add(G.cyl, col[1], [0, 1.12, 0], [.23, .12, .2]).add(G.sph, col[1], [0, 1.1, -.17], [.09, .08, .08]).build(MAT, b);
  /* зброя в правій руці: рука опущена — дуло вниз, рука піднята — дуло вперед */
  const gun = new T.Group(); gun.position.set(0, -.36, 0); gun.rotation.x = Math.PI / 2; arms[0].add(gun);
  const tool = { fix: new Batch('wood').add(G.cyl, '#a8683f', [0, .02, .1], [.035, .62, .035], [Math.PI / 2, 0, 0]).as('metal').add(G.box, '#aebbc4', [0, .02, .42], [.13, .34, .14]).build(MAT, arms[1]), coal: new Batch('wood').add(G.cyl, '#a8683f', [0, 0, .2], [.035, .8, .035], [Math.PI / 2, 0, 0]).as('metal').add(G.box, '#8b9aa6', [0, -.02, .7], [.3, .05, .32]).as('stone').add(G.ico, '#2b2036', [0, .08, .7], [.13, .1, .13]).build(MAT, arms[1]) };
  Object.values(tool).forEach(m => { m.position.set(0, -.36, 0); m.rotation.x = Math.PI / 2; m.visible = false; }); let ak = 0, lt0 = 0;
  const gear = new T.Group(); b.add(gear); const load = new T.Group(); load.position.set(0, 1.26, -.38); b.add(load); let had = -1;
  return {
    up() { ak = 1; }, g, b, legs, gear, gun, kind,
    carry(bag) { const n = sum(bag); if (n === had) return; had = n; load.clear(); let i = 0; KEYS.forEach(k => { for (let j = 0; j < Math.min(3, Math.ceil(bag[k] / 3)); j++, i++) { const o = orbMesh(k); o.scale.setScalar(.42); o.position.set(Math.cos(i * 2.4) * .12, (i >> 2) * .13, Math.sin(i * 2.4) * .1); load.add(o); } }); },
    anim(t, m, sp = 1, aim = 0, job = '') {
      const p = t * 6 * (.6 + sp), w = Math.sin(p); b.rotation.set(0, 0, 0); b.position.set(0, 0, 0);
      legs.forEach(l => l.rotation.set(0, 0, 0)); arms.forEach((a, i) => a.rotation.set(0, 0, (i ? 1 : -1) * .25)); head.rotation.set(0, 0, 0); scarf.forEach((s, i) => s.rotation.set(-.9 + sp * .85 + Math.sin(t * 9 + i) * .12, (i ? 1 : -1) * .15 + Math.sin(t * 7 + i * 2) * .12, 0));
      if (m === 'idle') { b.position.y = Math.sin(t * 2.5) * .015; arms.forEach((a, i) => a.rotation.x = Math.sin(t * 2.5) * .06); }
      if (m === 'run') { b.rotation.x = .1 + sp * .22; b.position.y = Math.abs(w) * .1; legs.forEach((l, i) => l.rotation.x = (i ? w : -w) * (.6 + sp * .5)); arms.forEach((a, i) => a.rotation.x = sp > .85 ? 1.1 : (i ? -w : w) * .9); }
      if (m === 'jump') { legs[0].rotation.x = -.7; legs[1].rotation.x = .5; arms.forEach((a, i) => a.rotation.z = (i ? 1 : -1) * 1.9); }
      if (m === 'flip') { const c = .75; b.position.y = c; b.rotation.x = t * 16; b.children.forEach(() => { }); b.position.y = c - Math.cos(b.rotation.x) * c; b.position.z = -Math.sin(b.rotation.x) * c; legs.forEach(l => l.rotation.x = -1.4); }
      if (m === 'dash') { b.rotation.x = 1.15; b.position.y = .35; arms.forEach((a, i) => a.rotation.x = -2.9); legs.forEach((l, i) => l.rotation.x = .2 * (i ? 1 : -1)); }
      if (m === 'sit') { b.position.y = -.32; legs.forEach(l => l.rotation.x = -1.4); arms.forEach(a => a.rotation.x = -.7 + Math.sin(t * 1.7) * .05); }
if (m === 'throw') { arms[1].rotation.x = -1.5 + Math.sin(t * 13) * .75; arms[1].rotation.z = -.35; if (!aim) arms[0].rotation.set(-1.15 + Math.sin(t * 13) * .55, 0, .5); b.rotation.x = .12 + Math.sin(t * 13) * .08; }
      if (m === 'kick') {   // замах, удар ногою вперед, повернення; удар припадає на кінець третини
        const c = ((this.kp || 0) * 3) % 1, a = this.kf > 0 ? 1 : c < .22 ? 1 - c / .22 : 0, u = this.kf > 0 ? 0 : c < .22 ? 0 : c < .72 ? (c - .22) / .5 : 1 - (c - .72) / .28, h = this.kf > 0 ? 1 : Math.max(a, c > .72 ? (c - .72) / .28 : 0);
        legs[1].rotation.x = .95 * u - 1.65 * h; legs[0].rotation.x = -.12 * u + .28 * h; b.rotation.x = .2 * u - .42 * h; b.position.z = -.12 * u + .24 * h; b.position.y = .05 * h; arms.forEach((q, i) => q.rotation.set(-.5 * u + .8 * h, 0, (i ? 1 : -1) * (.6 + .75 * h)));
      }
      if (m === 'joy') { b.position.y = Math.abs(Math.sin(t * 6)) * .4; arms.forEach((a, i) => a.rotation.z = (i ? 1 : -1) * 2.6); }
      tool.fix.visible = m === 'throw' && job === 'fix'; tool.coal.visible = m === 'throw' && job === 'coal'; gun.visible = m !== 'kick' && (m !== 'throw' || aim > 0);
      const dt = clamp(t - lt0, 0, .1); lt0 = t; ak = lerp(ak, aim > 0 ? 1 : 0, 1 - Math.exp(-dt * 16));   // плавно підняти або опустити
      gun.rotation.x = lerp(.62, Math.PI / 2, ak); if (ak < .99 && m !== 'throw' && m !== 'kick') { arms[0].rotation.x = lerp(arms[0].rotation.x * .35 - .12, arms[0].rotation.x, ak); }   // у спокої зброя збоку, дулом уперед і вниз
      if (ak > .01 && m !== 'kick') { const kick = aim > .25 ? (aim - .25) * 1.6 : 0, R = arms[0].rotation, L = arms[1].rotation, up = -Math.PI / 2 - b.rotation.x; R.x = lerp(R.x, up - kick, ak); R.z = lerp(R.z, .26, ak); if (m !== 'throw') { L.x = lerp(L.x, up + .12 - kick, ak); L.z = lerp(L.z, -.72, ak); } }
    },
  };
}
