/* ===== НАВЧАННЯ В ПЕРШІЙ ПОЇЗДЦІ =====
   Кроки чекають, доки гравець справді зробить дію. Поки триває навчання, програти не можна й станція не наближається. */
const fresh = () => !DEV && !S.tut && !S.best && !(S.runs || []).length;
function tutStart() { g.tut = { i: 0, t: 0 }; g.spT = 99; }
function tutEnd(skip) { if (!g.tut) return; g.tut = null; S.tut = Math.max(S.tut || 0, 1); show('coach', 0); show('cue', 0); g.spT = 3; if (skip) { S.tut = 2; toast('Повторити навчання можна в налаштуваннях', 3000); } else { S.nuts += 30; toast('Чудово! Тримай 30 гайок. Доїдь до станції й бережи вагони', 4500); questChip(S.q, 9000); tune([523, 659, 784, 1047]); } save(); }
const TUT = [
  { t: () => TOUCH ? 'Веди пальцем по лівій половині екрана, щоб бігати дахом' : 'Бігай стрілками або клавішами WASD', go: () => { g.tut.x = g.x; }, ok: () => Math.abs(g.x - g.tut.x) > 3.2 },
  { t: () => 'Стріляєш сам. Просто підбіжи ближче до зомбі', go: () => { for (let i = 0; i < 3; i++) { const z = spawn('walk'); z.hp = z.mx = 3; z.p.set(g.cars[0].x - 2 + i * 2, 0, 9 + i); } g.tut.k = g.kills; }, ok: () => g.kills >= g.tut.k + 3 || !g.zs.some(alive) },
  { t: () => g.work === 'coal' ? 'Чудово, тримай так, доки смужка вогню не заповниться' : 'Топка холоне, а без вогню потяг ледве їде. Стань у помаранчеве коло й зачекай', go: () => { g.heat = 28; }, at: () => V(LOCO - 2.5, ROOF + .4, 0), ok: () => g.heat > 75 },
  { t: () => g.work === 'fix' ? 'Саме так, лагодь далі' : 'Зомбі гризуть вагони. Стань у блакитне коло, щоб полагодити', go: () => { g.cars[0].hp = g.cars[0].mx * .5; }, at: () => V(g.cars[0].x, ROOF + .4, 0), ok: () => g.cars[0].hp > g.cars[0].mx * .85 },
  { t: () => 'Зомбі забагато! Гудок скидає їх із потяга. Тисни на нього', go: () => { g.horn = 0; for (let i = 0; i < 6; i++) { const z = spawn('walk'); z.side = i % 2 ? 1 : -1; z.p.set(g.cars[0].x - 2.5 + i, 0, z.side * 3.4); } }, el: '#horn', ok: () => g.horn > 0 },
];
function tutBuild() {   // станція: що саме зараз відкрито, те й підказуємо
  const l = g.look, has = g.cars.some(c => c.slots.some(Boolean));
  if (has) return ['Турель стріляє сама. Рушаймо!', '[data-r="0"]']; if (l && l.d) return g.scrap < DEVICES[l.d].price ? ['На це поки бракує брухту. Натисни «Назад» і обери турель', '[data-a="back"]'] : ['Подивись на прилад на даху й натисни «Купити»', '[data-a="buy"]'];
  if (l) return ['Це знадобиться пізніше. Натисни «Назад»', '[data-a="back"],[data-p="x"]']; if (g.sel) return ['Обери турель, на неї якраз вистачає брухту', '[data-d="turret"]']; return ['Торкнися «+» на даху, щоб поставити перший прилад', '#slots [data-s]'];
}
function coach(t, n, btn) { const k = t + n; if (coach.k !== k || $('coach').hidden) { coach.k = k; $('coach').innerHTML = `<p>${t}</p><div><small>${n}</small><button id="cs">${btn}</button></div>`; show('coach', 1); $('cs').onclick = () => { if (g.tut) tutEnd(1); else { S.tut = 2; save(); show('coach', 0); show('cue', 0); } }; } }
function cueAt(x, y, w, arrow) { const e = $('cue'); show('cue', 1); e.classList.toggle('ar', !!arrow); e.style.cssText = arrow ? `left:${x - 22 * UZ}px;top:${y - 58 * UZ}px;width:${44 * UZ}px;height:${46 * UZ}px` : `left:${x - w[0] / 2 - 6}px;top:${y - w[1] / 2 - 6}px;width:${w[0] + 12}px;height:${w[1] + 12}px`; }
function cueEl(s) { const e = document.querySelector(s), r = e && e.getBoundingClientRect(); if (r && r.width) cueAt(r.left + r.width / 2, r.top + r.height / 2, [r.width, r.height]); else show('cue', 0); }
function stepTut(dt) {
  if (mode !== 'play' || isDlg()) { if (!$('coach').hidden) { show('coach', 0); show('cue', 0); } return; }
  if (!g.tut) { if (S.tut === 1 && g.st === 1 && g.build && !net.on) coach('На станції купуй вагони й прилади, бери людей із перону. Потім обери колію: небезпечна важча, зате дає більше очок', '', 'Зрозуміло'); else if (!$('coach').hidden) { show('coach', 0); show('cue', 0); if (S.tut === 1 && g.st > 0) { S.tut = 2; save(); } } return; }
  const t = g.tut, n = TUT.length + 1; if (g.phase === 'stop') { if (g.build) { const [m, s] = tutBuild(); coach(m, `Крок 1 з ${n}`, 'Пропустити'); cueEl(s); } return; }
  g.leg = Math.min(g.leg, 260); g.score = Math.min(g.score, 250); g.dist = g.leg; g.spT = 99; g.cars.forEach(c => c.hp = Math.max(c.hp, c.mx * .3)); const q = TUT[t.i]; if (!q) return tutEnd();
  if (!t.on) { t.w = (t.w || 0) + dt; if (t.w < 1) { show('cue', 0); return; } t.on = 1; t.w = 0; q.go(); }
  coach(q.t(), `Крок ${t.i + 2} з ${n}`, 'Пропустити'); if (q.el) cueEl(q.el); else if (q.at && !g.work) { const v = q.at().project(cam); cueAt((v.x + 1) / 2 * innerWidth, (1 - v.y) / 2 * innerHeight, 0, 1); } else show('cue', 0);
  if (q.ok()) { t.i++; t.on = 0; beep(784, .12, 'triangle', .12, 1047); }
}
