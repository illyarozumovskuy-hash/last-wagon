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
/* кожна людина має власну зовнішність: зачіска, одяг, речі. h волосся, s шкіра, k зачіска, o одяг, i річ, x дрібниці */
const LOOKS = [
  { h: '#8a4a2a', k: 'braids', o: 'dress', i: 'basket', x: 'wreath' }, { h: '#3a2a2c', k: 'short', o: 'jacket', i: 'pack' }, { h: '#d9a04a', k: 'pony', o: 'sweater', i: 'cat', x: 'freck' }, { h: '#6b4a34', k: 'side', o: 'vest', i: 'case', x: 'mous' },
  { h: '#2b2036', k: 'bob', o: 'coat', i: 'umbr', x: 'glass' }, { h: '#b5713a', k: 'curly', o: 'sweater', i: 'guitar', x: 'freck' }, { h: '#5a3524', k: 'long', o: 'dress', i: 'flow', s: '#d99a72' }, { h: '#2b2036', k: 'short', o: 'coat', i: 'case', s: '#b87a54', x: 'beard' },
  { h: '#c9502e', k: 'bun', o: 'jacket', i: 'pack', x: 'freck' }, { h: '#e4e0e6', k: 'side', o: 'vest', i: 'book', x: 'old' }, { h: '#f0cf7a', k: 'braids', o: 'coat', i: 'case' }, { h: '#d9a04a', k: 'curly', o: 'jacket', i: 'guitar' },
  { h: '#dcd6dc', k: 'bun', o: 'dress', i: 'basket', x: 'gran' }, { h: '#4a3024', k: 'side', o: 'sweater', i: 'cat', x: 'glass' },
];
function folkHead(b, p, y) {
  const L = LOOKS[p.ni] || LOOKS[0], f = FOLK[p.ni][1], H = L.h, HL = COL(H).multiplyScalar(1.28), skin = L.s || '#f6cba6', old = L.x === 'old' || L.x === 'gran', n = p.ni; b.as('flat');
  face(b, skin, { y, w: .275, lash: f, lashA: -.16, brow: H, browH: old ? .045 : .028, browA: -.18, iris: ['#4a7f9a', '#5a3a2a', '#4f8f5a', '#6a4a8a'][n % 4] }); b.as('flat');[-1, 1].forEach(x => b.add(G.sph, skin, [x * .275, y - .02, .04], [.045, .065, .045]).add(G.box, '#b8443c', [x * .034, y - .145, .302], [.082, .024, .02], [0, 0, x * .34]));
  if (L.x === 'freck')[-1, 1].forEach(x => [0, 1, 2].forEach(i => b.add(G.lo, '#c9805a', [x * (.13 + i * .035), y - .055 - i % 2 * .03, .29 - i * .012], .012)));
  b.as('cloth').add(G.sph, H, [0, y + .06, -.075], [.31, .29, .26]);
  if (L.k !== 'curly') { b.add(G.sph, H, [-.12, y + .165, .19], [.17, .075, .1], [0, 0, .35]).add(G.sph, HL, [.11, y + .18, .19], [.17, .065, .1], [0, 0, -.3]); }
  if (L.k === 'braids')[-1, 1].forEach(x => { for (let i = 0; i < 5; i++) b.add(G.sph, i % 2 ? HL : H, [x * (.27 + i * .012), y - .1 - i * .085, .06 + i * .012], [.075 - i * .006, .062, .07]); b.add(G.sph, '#f0503c', [x * .325, y - .51, .11], .042).add(G.cone, H, [x * .33, y - .58, .11], [.045, .1, .045], [Math.PI, 0, 0]); });
  if (L.k === 'pony') { b.add(G.cyl, '#7fe3ff', [0, y + .12, -.32], [.07, .05, .07], [1.2, 0, 0]).add(G.sph, HL, [0, y + .05, -.42], [.12, .15, .12]).add(G.sph, H, [0, y - .12, -.45], [.1, .19, .09]);[-1, 1].forEach(x => b.add(G.sph, H, [x * .262, y - .04, .1], [.045, .14, .06])); }
  if (L.k === 'bob') { b.add(G.sph, H, [0, y - .05, -.1], [.34, .24, .25]);[-1, 1].forEach(x => b.add(G.sph, x > 0 ? HL : H, [x * .275, y - .09, .06], [.075, .2, .13])); }
  if (L.k === 'long') { b.add(G.sph, H, [0, y - .2, -.17], [.31, .38, .16]);[-1, 1].forEach(x => b.add(G.sph, x > 0 ? HL : H, [x * .275, y - .16, .03], [.07, .3, .1])); }
  if (L.k === 'bun') { b.add(G.sph, HL, [0, y + .1, -.36], .14).add(G.cyl, '#ffc53d', [0, y + .09, -.28], [.1, .04, .1], [1.4, 0, 0]);[-1, 1].forEach(x => b.add(G.sph, H, [x * .268, y - .02, .09], [.04, .13, .05])); }
  if (L.k === 'curly') for (let i = 0; i < 16; i++) { const a = i * 2.4, r = i / 16; if (p.r && r > .42) break; b.add(G.lo, i % 3 ? H : HL, [Math.cos(a) * .29 * (1 - r * .35), y + .05 + r * .24 + (Math.sin(a) > .3 ? .09 : 0), Math.sin(a) * .25 * (1 - r * .35) - .02], .105); }
  if (L.k === 'side' || L.k === 'short')[-1, 1].forEach(x => b.add(G.box, H, [x * .275, y - .03, .07], [.04, .15, .1]));
  if (L.x === 'mous')[-1, 1].forEach(x => b.add(G.sph, H, [x * .075, y - .105, .315], [.09, .036, .04], [0, 0, x * -.28]));
  if (L.x === 'beard' || L.x === 'old') { b.add(G.sph, H, [0, y - .2, .13], [.22, .13, .17]);[-1, 1].forEach(x => b.add(G.sph, H, [x * .21, y - .13, .1], [.07, .13, .12]).add(G.sph, HL, [x * .07, y - .1, .315], [.085, .034, .04], [0, 0, x * -.25])); b.as('flat').add(G.box, '#b8443c', [0, y - .152, .318], [.09, .024, .02]); }
  if (L.x === 'glass' || old) { b.as('metal');[-1, 1].forEach(x => { for (let i = 0; i < 10; i++) { const a = i * .628; b.add(G.box, '#3a2a34', [x * .108 + Math.cos(a) * .088, y + Math.sin(a) * .088, .345], [.018, .06, .02], [0, 0, a]); } b.add(G.box, '#3a2a34', [x * .24, y + .01, .23], [.02, .02, .2]); }); b.add(G.box, '#3a2a34', [0, y + .01, .36], [.05, .02, .02]); }
  if (L.x === 'gran') { b.as('cloth').add(G.sph, '#c2453c', [0, y + .085, -.09], [.335, .3, .275]).add(G.cone, '#c2453c', [0, y - .12, -.27], [.2, .3, .08], [Math.PI, 0, 0]); for (let i = 0; i < 8; i++) b.add(G.lo, i % 2 ? '#ffd36b' : '#fff1d6', [Math.cos(i * .785) * .3, y + .16 + Math.sin(i * 1.57) * .05, Math.sin(i * .785) * .24 - .08], .035); }
  /* за шапкою видно, що людина вміє */
  if (p.r === 'shot') b.as('leaf').add(G.cyl, '#3f7a4a', [0, y + .235, -.02], [.45, .035, .43], [-.06, 0, .08]).add(G.cyl, '#4b8a56', [0, y + .33, -.03], [.255, .19, .245], [-.06, 0, .08]).add(G.sph, '#4b8a56', [0, y + .415, -.035], [.25, .08, .24]).as('cloth').add(G.cyl, '#5a3a2c', [0, y + .275, -.03], [.265, .055, .255], [-.06, 0, .08]).as('flat').add(G.lo, '#fff8ec', [.27, y + .39, -.08], [.035, .11, .06], [-.3, 0, -.5]).add(G.lo, '#f0503c', [.34, y + .5, -.12], [.035, .1, .055], [-.3, 0, -.5]);
  else if (p.r === 'mech') b.as('metal').add(G.sph, '#ffc53d', [0, y + .16, -.02], [.335, .25, .335]).add(G.cyl, '#ffc53d', [0, y + .15, .015], [.365, .035, .385]).add(G.box, '#ffdf85', [0, y + .29, -.03], [.08, .23, .52]).add(G.box, '#3f8fb0', [0, y + .235, .315], [.24, .1, .05]).as('glow').add(G.box, '#bff0ff', [0, y + .235, .345], [.19, .055, .02]);
  else if (p.r === 'coal') b.as('cloth').add(G.cyl, '#4a4058', [0, y + .245, -.02], [.325, .13, .32]).add(G.cyl, '#5d5270', [0, y + .32, -.04], [.35, .05, .345], [-.1, 0, 0]).add(G.cyl, '#d8432f', [0, y + .205, -.015], [.33, .035, .325]).add(G.sph, '#2b2036', [0, y + .185, .27], [.24, .025, .15], [.2, 0, 0]).as('metal').add(G.cyl, '#ffc53d', [0, y + .26, .31], [.05, .03, .05], [HPI, 0, 0]);
  if (L.x === 'wreath' && p.r !== 'mech') { const c = ['#f0503c', '#ffd36b', '#ffffff', '#7fa8f0', '#f28db0']; b.as('leaf'); for (let i = 0; i < 9; i++) { const a = -.15 + i * .43; if (Math.sin(a) < -.2) continue; b.add(G.lo, '#4f9a4a', [Math.cos(a) * .325, y + .15, Math.sin(a) * .3 - .02], [.06, .05, .05]).as('flat').add(G.lo, c[i % 5], [Math.cos(a) * .335, y + .185, Math.sin(a) * .315], .058).add(G.lo, '#ffc53d', [Math.cos(a) * .37, y + .19, Math.sin(a) * .355], .022).as('leaf'); } }
}
function folkBody(b, p, A, B) {
  const L = LOOKS[p.ni] || LOOKS[0], D = COL(A).multiplyScalar(.68), H = COL(A).multiplyScalar(1.3), W = '#fff3e0', R = '#d8432f', skin = L.s || '#f6cba6', o = L.o, pants = ['#3f5f8f', '#6b4a3a', '#4a4468', '#5a6a4a'][p.ni % 4];
  const boot = c => [-1, 1].forEach(x => b.as('metal').add(G.sph, c, [x * .115, .065, .05], [.1, .075, .165]).add(G.box, '#1c1226', [x * .115, .015, .05], [.17, .03, .3]));
  if (o === 'dress') {   // вишиванка, спідниця з облямівкою, фартушок
    boot('#a8392e');[-1, 1].forEach(x => b.as('cloth').add(G.cyl, W, [x * .105, .24, 0], [.065, .3, .065])); b.add(G.cone, A, [0, .62, 0], [.4, .66, .36]).add(G.cyl, A, [0, .34, 0], [.385, .1, .345]).add(G.cyl, B, [0, .335, 0], [.392, .035, .352]).add(G.cyl, W, [0, .395, 0], [.378, .02, .338]);
    b.add(G.cyl, W, [0, .87, 0], [.215, .34, .175]).add(G.sph, W, [0, 1.01, 0], [.255, .13, .2]).add(G.cyl, R, [0, .72, 0], [.225, .085, .185]).add(G.box, W, [0, .52, .285], [.26, .34, .03], [-.36, 0, 0]).add(G.box, R, [0, .4, .345], [.26, .045, .035], [-.36, 0, 0]); for (let i = 0; i < 5; i++) b.add(G.box, i % 2 ? '#2b2036' : R, [0, .82 + i * .055, .178 + Math.min(i, 2) * .008], [.1, .035, .025]);[-1, 1].forEach(x => { for (let i = 0; i < 4; i++) b.add(G.box, i % 2 ? '#2b2036' : R, [x * .085, .83 + i * .06, .17], [.022, .03, .025]); }); b.as('metal'); for (let i = 0; i < 7; i++) b.add(G.lo, '#f0503c', [Math.sin((i - 3) * .42) * .17, 1.09 - Math.cos((i - 3) * .42) * .035, Math.cos((i - 3) * .42) * .15 + .01], .032);
  } else if (o === 'coat') {   // пальто з коміром, поясом і ґудзиками
    boot('#4a3040');[-1, 1].forEach(x => b.as('cloth').add(G.cyl, pants, [x * .11, .24, 0], [.082, .3, .082])); b.add(G.cone, A, [0, .72, 0], [.375, .76, .32]).add(G.cyl, D, [0, .365, 0], [.352, .05, .302]).add(G.cyl, A, [0, .86, 0], [.24, .34, .195]).add(G.sph, A, [0, 1.02, 0], [.275, .13, .215]).as('metal').add(G.cyl, '#6b432c', [0, .71, 0], [.27, .06, .225]).add(G.box, '#ffd36b', [0, .71, .225], [.09, .08, .03]).as('cloth');
    [-1, 1].forEach(x => { b.add(G.box, H, [x * .1, 1.0, .185], [.11, .2, .045], [-.12, x * .3, x * .42]).add(G.box, D, [x * .19, .56, .235], [.13, .035, .05], [-.2, x * .5, 0]); [.62, .52, .84].forEach((y, i) => b.as('metal').add(G.lo, '#ffd36b', [x * .055, y, i > 1 ? .205 : .255 + (.62 - y) * .25], .021).as('cloth')); }); b.add(G.cyl, B, [0, 1.115, .01], [.2, .1, .175]).add(G.box, B, [.09, .95, .235], [.1, .3, .04], [-.1, 0, .1]).add(G.box, W, [.1, .84, .25], [.1, .04, .042], [-.1, 0, .1]);
  } else if (o === 'jacket') {   // дутик і джинси
    boot(B);[-1, 1].forEach(x => b.as('cloth').add(G.cyl, pants, [x * .115, .31, 0], [.092, .44, .095]).add(G.cyl, COL(pants).multiplyScalar(1.5), [x * .115, .13, 0], [.1, .05, .105])); b.add(G.cyl, pants, [0, .53, 0], [.2, .12, .165]); [0, 1, 2, 3].forEach(i => b.add(G.sph, i % 2 ? H : A, [0, .63 + i * .125, 0], [.285 - i * .008 + (i === 1 ? .01 : 0), .095, .235])); b.add(G.cyl, D, [0, .565, 0], [.255, .05, .21]).as('metal').add(G.box, '#ffe9b0', [0, .82, .232], [.025, .44, .02]).as('cloth').add(G.cyl, B, [0, 1.12, -.01], [.225, .12, .2]).add(G.sph, W, [0, 1.14, .02], [.18, .06, .17]);
  } else if (o === 'vest') {   // сорочка, жилет, краватка-метелик
    boot('#3a2620');[-1, 1].forEach(x => b.as('cloth').add(G.cyl, pants, [x * .11, .33, 0], [.09, .48, .092])); b.add(G.cyl, pants, [0, .55, 0], [.215, .14, .18]).add(G.cyl, W, [0, .87, 0], [.225, .36, .18]).add(G.sph, W, [0, 1.02, 0], [.26, .12, .2]);[-1, 1].forEach(x => b.add(G.box, A, [x * .125, .84, .1], [.17, .44, .2], [0, x * .25, x * .05]).add(G.box, H, [x * .07, .99, .196], [.055, .18, .03], [-.1, 0, x * .4])); b.add(G.cyl, A, [0, .82, -.02], [.24, .4, .185]).add(G.box, W, [0, .98, .19], [.12, .16, .03], [-.1, 0, 0]);
    [0, 1, 2].forEach(i => b.as('metal').add(G.lo, '#ffd36b', [0, .87 - i * .085, .215], .021)); b.add(G.box, '#ffd36b', [.12, .8, .218], [.1, .014, .014], [0, 0, -.3]).as('cloth');[-1, 1].forEach(x => b.add(G.cone, B, [x * .07, 1.09, .205], [.055, .12, .04], [0, 0, x * HPI])); b.add(G.sph, B, [0, 1.09, .215], .03);
  } else {   // смугастий светр
    boot('#f1e6d8');[-1, 1].forEach(x => b.as('cloth').add(G.cyl, pants, [x * .115, .32, 0], [.095, .46, .097])); b.add(G.cyl, pants, [0, .54, 0], [.215, .14, .18]); for (let i = 0; i < 6; i++) b.add(G.cyl, i % 2 ? B : A, [0, .63 + i * .07, 0], [.262 - Math.abs(i - 2) * .006, .072, .213]); b.add(G.sph, A, [0, 1.03, 0], [.27, .11, .213]).add(G.cyl, D, [0, .585, 0], [.255, .05, .205]).add(G.cyl, H, [0, 1.12, 0], [.19, .1, .17]);
  }
  /* ліва рука тримає річ */
  const sl = o === 'dress' || o === 'vest' ? W : A; b.as('cloth').add(G.sph, sl, [-.265, 1.0, 0], [.1, .1, .1]).add(G.cyl, sl, [-.315, .84, .03], [o === 'dress' ? .092 : .078, .32, .082], [-.1, 0, -.16]).add(G.cyl, o === 'dress' ? R : B, [-.345, .7, .05], [.084, .05, .084], [-.1, 0, -.16]).as('skin').add(G.sph, skin, [-.355, .635, .06], [.066, .07, .068]);
  const X = -.4, i = L.i; b.as('metal');
  if (i === 'case') { b.add(G.box, '#a8683f', [X - .03, .36, .06], [.17, .36, .48]).add(G.box, '#c98a4b', [X - .03, .36, .06], [.18, .37, .06]).add(G.box, '#5a3a2c', [X - .03, .57, .06], [.05, .04, .2]);[-.13, .13].forEach(z => b.add(G.box, '#5a3a2c', [X - .03, .36, .06 + z], [.182, .37, .035])); b.as('flat').add(G.lo, '#7fe3ff', [X - .125, .42, .06], [.01, .07, .07]).add(G.lo, '#f0503c', [X - .125, .3, -.12], [.01, .055, .055]); }
  if (i === 'pack') { b.as('cloth').add(G.box, B, [0, .84, -.31], [.42, .5, .22]).add(G.box, COL(B).multiplyScalar(.75), [0, .74, -.43], [.3, .22, .08]).add(G.cyl, '#7a9a5a', [0, 1.13, -.31], [.085, .46, .085], [0, 0, HPI]).as('metal').add(G.cyl, '#c9d6de', [.26, .74, -.3], [.05, .2, .05]).as('cloth');[-1, 1].forEach(x => b.add(G.box, COL(B).multiplyScalar(.75), [x * .15, .92, .2], [.05, .3, .05], [-.12, 0, 0])); }
  if (i === 'basket') { b.as('wood').add(G.cyl, '#b8864a', [X, .42, .1], [.19, .16, .17]).add(G.cyl, '#d9a866', [X, .5, .1], [.205, .04, .185]); for (let q = 0; q < 7; q++) { const a = q / 6 * Math.PI; b.add(G.box, '#a07038', [X + Math.cos(a) * .18, .5 + Math.sin(a) * .17, .1], [.03, .1, .03], [0, 0, a]); } b.as('metal'); [[-.07, 0, '#e0402f'], [.08, .05, '#e0402f'], [0, -.07, '#8fc24a'], [0, .09, '#f0a03d']].forEach(([x, z, c]) => b.add(G.sph, c, [X + x, .54, .1 + z], .072)); }
  if (i === 'cat') { b.as('wood').add(G.box, '#d9a866', [X, .32, .1], [.28, .3, .42]).as('flat').add(G.box, '#3a2a34', [X, .33, .305], [.22, .22, .02]).add(G.sph, '#f0a050', [X, .32, .31], [.085, .08, .05]);[-1, 1].forEach(x => b.add(G.cone, '#f0a050', [X + x * .05, .405, .31], [.03, .06, .02]).add(G.lo, '#2b1730', [X + x * .033, .33, .358], .015)); b.add(G.lo, '#f28d86', [X, .305, .362], .012).as('metal').add(G.box, '#6b432c', [X, .53, .1], [.04, .05, .2]); }
  if (i === 'umbr') b.as('cloth').add(G.cone, B, [X, .44, .08], [.075, .56, .075], [Math.PI, 0, 0]).as('metal').add(G.cyl, '#5a3a2c', [X, .7, .08], [.018, .16, .018]).add(G.cyl, '#c9d6de', [X, .1, .08], [.014, .14, .014]);
  if (i === 'guitar') b.as('wood').add(G.sph, '#c9783a', [.05, .68, -.3], [.26, .24, .09]).add(G.sph, '#c9783a', [.13, .95, -.3], [.19, .17, .085]).add(G.box, '#5a3524', [.29, 1.35, -.3], [.07, .62, .05], [0, 0, -.32]).add(G.box, '#3a2620', [.4, 1.68, -.3], [.11, .17, .06], [0, 0, -.32]).as('cloth').add(G.box, '#5a3a2c', [0, .86, .215], [.05, .56, .03], [-.05, 0, -.75]);
  if (i === 'book') { b.as('cloth'); [['#c2453c', 0], ['#3f8fb0', .06], ['#ffc53d', .12]].forEach(([c, y], q) => b.add(G.box, c, [X + .06, .56 + y, .14], [.24 - q * .02, .055, .3], [0, q * .2, 0]).add(G.box, W, [X + .06, .56 + y, .148], [.22 - q * .02, .035, .3], [0, q * .2, 0])); }
  if (i === 'flow') { b.as('cloth').add(G.cone, W, [X + .03, .66, .13], [.12, .3, .12], [Math.PI - .25, 0, 0]).as('leaf'); for (let q = 0; q < 5; q++) b.add(G.lo, '#4f9a4a', [X + .03 + Math.cos(q * 1.26) * .1, .79, .17 + Math.sin(q * 1.26) * .1], .055); b.as('flat'); for (let q = 0; q < 8; q++) b.add(G.lo, ['#f0503c', '#ffd36b', '#f28db0', '#ffffff'][q % 4], [X + .03 + Math.cos(q * 2.4) * .1 * (q ? 1 : 0), .85 + q % 2 * .04, .18 + Math.sin(q * 2.4) * .1 * (q ? 1 : 0)], .055); }
}
function folk(p) {
  const key = p.ni + p.r + p.ci, [A, B] = FC[p.ci], L = LOOKS[p.ni] || LOOKS[0], sl = L.o === 'dress' || L.o === 'vest' ? '#fff3e0' : A, skin = L.s || '#f6cba6'; if (!fGeo[key]) { LOD(.12, () => { const b = new Batch('cloth'); folkBody(b, p, A, B); folkHead(b, p, 1.4); fGeo[key] = b.build().geometry; }); }
  const ak = 'a' + p.ni + p.ci; if (!fGeo[ak]) { const b = new Batch('cloth').add(G.sph, sl, [0, 0, 0], .1).add(G.cyl, sl, [0, .17, 0], [L.o === 'dress' ? .092 : .078, .34, .082]).add(G.cyl, L.o === 'dress' ? '#d8432f' : B, [0, .33, 0], [.086, .05, .086]).as('skin').add(G.sph, skin, [0, .42, 0], [.07, .075, .045]).add(G.sph, skin, [-.07, .405, .01], [.03, .045, .028], [0, 0, .7]);[-1, 0, 1].forEach(i => b.add(G.sph, skin, [i * .04, .5, 0], [.022, .05, .024], [0, 0, -i * .2])); fGeo[ak] = b.build().geometry; }
  const o = new T.Group(), m = new T.Mesh(fGeo[key], MAT), a = new T.Mesh(fGeo[ak], MAT); m.castShadow = a.castShadow = m.receiveShadow = true; a.position.set(.26, 1.0, 0); o.add(m, a); o.arm = a; return o;
}
function bust(p) { const k = 'b' + p.ni + p.r; if (!fGeo[k]) { const b = new Batch(); folkHead(b, p, 0); fGeo[k] = b.build().geometry; } return new T.Mesh(fGeo[k], MAT); }
function drawWait() { if (!W.folk) { W.folk = new T.Group(); W.plat.add(W.folk); } W.folk.clear(); g.wait.forEach(p => p.o = null); }
function nextFolk() { const p = g.wait.find(p => !p.o); if (p && W.folk) { p.o = folk(p); p.o.position.set(FX[p.s], 1.12, -3.7); W.folk.add(p.o); } }   // по одній людині за кадр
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
  nextFolk(); g.wait.forEach((p, i) => { if (!p.o) return; { const w = (g.t * .45 + i * .37) % 1 < .62 ? 1 : 0; p.wv = lerp(p.wv || 0, w, Math.min(1, dt * 7)); p.o.position.y = 1.12 + Math.abs(Math.sin(g.t * 5 + i * 2)) * .07 * p.wv; p.o.arm.rotation.z = lerp(-2.75, -.5 + Math.sin(g.t * 11 + i) * .4, p.wv); p.o.rotation.z = Math.sin(g.t * 2 + i) * .02; } p.o.rotation.y = Math.sin(g.t * .8 + i) * .25; });
  g.help.forEach((H, i) => {
    const c = g.cars.find(q => q.id === H.car) || g.cars[g.cars.length - 1]; if (!c) return; H.car = c.id; H.inv -= dt; H.cd -= dt; H.at -= dt; H.wt -= dt; let job = '', mv = 0; const down = H.hp <= 0;
    if (!down && (run || dock)) {
      let tx = c.x + .2, tz = i % 2 ? -.55 : .55, bad = null; const bs = beamSide(H.x); if (bs) tz = -bs * .75;
      if (H.r === 'shot') { const j = c.slots.findIndex(Boolean); if (j >= 0) tx = c.x + slotX(j, c) + (j ? -1 : 1); }
      if (H.r === 'mech') { const mine = q => !g.help.some(o => o !== H && o.r === 'mech' && o.hp > 0 && o.busy === q.id), cs = g.cars.filter(mine); bad = cs.find(q => q.burn) || (H.busy && g.cars.find(q => q.id === H.busy && q.hp < q.mx * .92)) || [...cs].sort((a, b) => a.hp / a.mx - b.hp / b.mx)[0]; if (bad && (bad.burn || bad.hp < bad.mx * (H.busy === bad.id ? .92 : .65))) { H.busy = bad.id; tx = fixX(bad) + .4; } else { bad = null; H.busy = 0; } }
      if (H.r === 'coal') { const alone = g.heat < 22 || !g.help.some(o => o !== H && o.r === 'coal' && o.hp > 0 && o.busy); H.busy = g.heat < 42 && alone ? 1 : g.heat > 82 ? 0 : H.busy; if (H.busy) tx = LOCO - 2.4; }
      g.marks.forEach(m => { const k = 'h' + H.id; if (m.t < .3 || Math.hypot(m.x - H.x, m.z - H.z) > m.r + .4) return; if (m[k] === undefined) m[k] = Math.random() < .65 ? (H.x > m.x ? 1 : -1) : 0; if (m[k]) tx = m.x + m[k] * (m.r + 1); });
      tx = clamp(tx, tail() + .3, LOCO - 2); const dx = tx - H.x, dz = tz - H.z; if (Math.abs(dx) > .12) { mv = Math.sign(dx); H.x += mv * Math.min(Math.abs(dx), 5.4 * dt); } H.z += clamp(dz, -5 * dt, 5 * dt);
      if (Math.abs(dx) < .5) { if (bad && Math.abs(H.x - fixX(bad)) < 1.2) { job = 'fix'; bad.hp = Math.min(bad.mx, bad.hp + BAL.helpFix * dt); if (H.wt < 0) { H.wt = .3; burst(W.s, V(H.x, ROOF + .3, H.z), '#7fe3ff', 2, 2); } } if (H.r === 'coal' && H.busy) { job = 'coal'; g.heat = Math.min(100, g.heat + BAL.helpCoal * dt); if (H.wt < 0) { H.wt = .32; burst(W.s, V(H.x + .8, ROOF + .3, 0), ['#ff8a2b', '#ffd36b'], 2, 2); } } }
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
