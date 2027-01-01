/* ===== КОМБІНАЦІЇ: два різні прилади на одному вагоні підсилюють один одного ===== */
const COMBO = {
  'flame+turret': { n: 'Вогняні кулі', d: 'кулі турелі підпалюють зомбі', c: '#ff9a3d' },
  'tesla+turret': { n: 'Заряджені кулі', d: 'від куль турелі блискавка б’є ще двох', c: '#7fd0ff' },
  'lamp+turret': { n: 'Влучне око', d: 'турель дістає на третину далі', c: '#fff0b0' },
  'bot+turret': { n: 'Подача набоїв', d: 'турель стріляє на третину частіше', c: '#ffc53d' },
  'bot+gun': { n: 'Швидке заряджання', d: 'гармата стріляє на третину частіше', c: '#ffc53d' },
  'flame+gun': { n: 'Запальний снаряд', d: 'після вибуху зомбі горять', c: '#ff7a35' },
  'gun+tesla': { n: 'Електробомба', d: 'вибух глушить зомбі на мить', c: '#7fd0ff' },
  'gun+lamp': { n: 'Під прицілом', d: 'хто у світлі, отримує на третину більше шкоди', c: '#fff0b0' },
  'flame+tesla': { n: 'Плазма', d: 'полум’я синє і вдвічі пекучіше', c: '#6fb6ff' },
  'lamp+tesla': { n: 'Сліпучий розряд', d: 'котушка глушить тих, хто у світлі', c: '#d8f2ff' },
  'bot+tesla': { n: 'Жива броня', d: 'ремонт удвічі швидший, а хто вчепився у вагон, того б’є струм', c: '#7ff0d0' },
}, CK = Object.keys(COMBO), ckey = (a, b) => [a, b].sort().join('+');
const comboKey = c => { const [a, b] = c.slots; if (!a || !b) return ''; const k = ckey(a.t, b.t); return COMBO[k] ? k : ''; };
const comboWith = (c, i, t) => { const o = c.slots[1 - i]; return o ? COMBO[ckey(o.t, t)] : null; };
/* темп і дальність */
const cRate = (c, t) => { const k = c.ck; return (k === 'bot+turret' && t === 'turret') || (k === 'bot+gun' && t === 'gun') ? 1.35 : 1; }, cRange = (k, t) => k === 'lamp+turret' && t === 'turret' ? 1.33 : 1;
const setBurn = (z, dps, s = 2.4, by = '') => { z.brn = s; z.brb = by; z.brd = Math.max(z.brd || 0, dps); z.fire = Math.max(z.fire || 0, s); z.fr = 0; }, setStun = (z, s) => { z.stun = Math.max(z.stun || 0, isBoss(z) ? s * .35 : s); z.zap = Math.max(z.zap || 0, s); };
function stepCombo(dt) {
  g.zs.forEach(z => { if (z.stun > 0) z.stun -= dt; if (z.lit > 0) z.lit -= dt; if (z.brn > 0 && alive(z)) { z.brn -= dt; if ((z.brt = (z.brt || 0) - dt) < 0) { z.brt = .3; hurtZ(z, z.brd * .3, 0, z.brb || 'flame'); } if (z.brn <= 0) z.brd = 0; } });
  g.cars.forEach(c => { const k = comboKey(c); if (k !== (c.ck || '')) { c.ck = k; comboLink(c); if (k && mode === 'play' && !g.quietC) comboNew(c, COMBO[k]); } if (c.cl) { const q = .5 + .5 * Math.sin(g.t * 4 + c.id); c.cl.pulse.position.x = lerp(-1.35, 1.35, (g.t * .6 + c.id * .3) % 1); c.cl.pulse.scale.setScalar(.09 + q * .04); } }); g.quietC = 0;
}
function comboLink(c) {   // світний кабель між приладами
  if (c.cl) { c.g.remove(c.cl); c.cl = null; } if (!c.ck) return; const o = new T.Group(), b = new Batch('metal').add(G.box, '#2b2440', [0, 0, 0], [2.9, .07, .2]).as('glow').add(G.box, COMBO[c.ck].c, [0, .045, 0], [2.8, .03, .08]);[-1.4, 1.4].forEach(x => b.as('metal').add(G.cyl, '#ffc53d', [x, .03, 0], [.16, .12, .16])); b.build(MAT, o); o.pulse = new T.Mesh(G.sph, partM['#fffbe8'] = partM['#fffbe8'] || new T.MeshBasicMaterial({ color: '#fffbe8' })); o.pulse.position.y = .08; o.add(o.pulse); o.position.y = ROOF + .08; c.g.add(o); c.cl = o;
}
function comboNew(c, q) {
  const k = c.ck, first = !DEV && !(S.cmb || []).includes(k); if (first) { S.cmb = [...(S.cmb || []).filter(x => COMBO[x]), k]; S.nuts += 10; save(); }
  toast(`${q.n}: ${q.d}${first ? '. +10 гайок' : ''}`, 4600); setTimeout(() => { if (c.ck === k) { ring(V(c.x, ROOF + .1, 0), q.c, 3.6, .6); burst(W.s, V(c.x, ROOF + .5, 0), [q.c, '#fff8ec'], 18, 4); } }, 350); tune([523, 784, 1047, 1319]);
}
