/* Меню, керування, запуск */
const $ = i => document.getElementById(i), show = (i, v) => $(i).hidden = !v; let toT, cam, R, mode = 'menu', TOUCH = matchMedia('(pointer:coarse)').matches, ratio = Math.min(devicePixelRatio || 1, matchMedia('(pointer:coarse)').matches ? 1.5 : 2);
function toast(t, ms = 2600) { if (!t) return; $('toast').textContent = t; show('toast', 1); clearTimeout(toT); toT = setTimeout(() => show('toast', 0), ms); }
const dlg = h => { $('box').innerHTML = h; show('dlg', 1); }, shut = () => show('dlg', 0), isDlg = () => !$('dlg').hidden, num = n => String(Math.round(n)).replace(/\B(?=(\d{3})+$)/g, ' '), xm = m => 'x' + String(m).replace('.', ','), km = m => (m / 1000).toFixed(2).replace('.', ',') + ' км';
const ico = k => `<svg viewBox="0 0 24 24" width="34" height="34" fill="currentColor" aria-hidden="true">${ICON[k]}</svg>`;
function hudTick() {
  if (mode !== 'play') return; $('hearts').textContent = '♥'.repeat(Math.max(0, g.hp)) + '♡'.repeat(Math.max(0, g.max - g.hp)); $('km').textContent = num(g.score); $('kms').textContent = `до станції ${Math.max(0, Math.ceil((BAL.station - g.leg) / 10) * 10)} м`; $('mult').textContent = xm(g.mult); show('mult', g.mult > 1); if (g.scrap !== hudTick.s) { if (g.scrap > hudTick.s) { $('sc').classList.remove('up'); void $('sc').offsetWidth; $('sc').classList.add('up'); } hudTick.s = g.scrap; $('scrap').textContent = g.scrap; } { const k = JSON.stringify(g.up); if (k !== hudTick.u) { hudTick.u = k; $('skills').innerHTML = Object.keys(g.up).map(i => `<i>${ico(i)}${g.up[i] > 1 ? `<b>${g.up[i]}</b>` : ''}</i>`).join(''); } } placeSlots(); { const k = g.evs.map(e => e.k + e.a).join(); if (k !== hudTick.e) { hudTick.e = k; $('evb').innerHTML = g.evs.map(e => `<i style="left:${e.a / BAL.station * 100}%;width:${EVENTS[e.k].len / BAL.station * 100}%"></i>`).join(''); } } $('leg').style.width = g.leg / BAL.station * 100 + '%'; $('heat').style.width = g.heat + '%'; $('heatb').classList.toggle('low', g.heat < 30);
  const h = [...g.cars].reverse().map(c => c.burn ? `<i class="burn">${Math.ceil(c.burn)}</i>` : `<i><u style="height:${c.hp / c.mx * 100}%;background:${c.hp > c.mx * .55 ? '#8fd16a' : c.hp > c.mx * .28 ? '#ffc53d' : '#f0503c'}"></u></i>`).join(''); if (h !== hudTick.h) $('cars').innerHTML = hudTick.h = h; const r = g.horn <= 0; $('horn').style.setProperty('--p', r ? '100%' : (1 - g.horn / (BAL.horn * .82 ** lvl('horn'))) * 100 + '%'); $('horn').classList.toggle('rdy', r);
  const w = g.work === 'coal' ? 'Кидаєш вугілля' : g.work === 'fix' ? (g.fixCar && g.fixCar.burn ? 'Гасиш вагон' : 'Лагодиш вагон') : g.heat <= 0 ? 'Топка згасла! Біжи до вугілля' : ''; if (g.build) { show('work', 0); tipTick(w); } else { $('work').textContent = w; show('work', !!w); }
}
/* на весь екран: сам вмикається, коли рушаєш із телефона; кнопка в кутку вмикає й вимикає */
const FS = { on: () => !!(document.fullscreenElement || document.webkitFullscreenElement), can: () => !!(document.fullscreenEnabled || document.webkitFullscreenEnabled), off: 0 };
async function full(want) {
  const e = document.documentElement; try { if (want && !FS.on()) { await (e.requestFullscreen ? e.requestFullscreen({ navigationUI: 'hide' }) : e.webkitRequestFullscreen()); try { await screen.orientation.lock('landscape'); } catch (x) { } } else if (!want && FS.on()) await (document.exitFullscreen ? document.exitFullscreen() : document.webkitExitFullscreen()); return true; } catch (x) { if (want) { FS.off = 1; fsBtn(); } return false; }
}
function fsBtn() { const b = $('bfs'); show('mtop', mode === 'menu'); show('bfs', FS.can() && !FS.off && !matchMedia('(display-mode: fullscreen)').matches); b.setAttribute('aria-label', FS.on() ? 'Вийти з повного екрана' : 'На весь екран'); b.innerHTML = `<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${FS.on() ? 'M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5' : 'M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5'}"/></svg>`; }
['fullscreenchange', 'webkitfullscreenchange'].forEach(n => document.addEventListener(n, () => { fsBtn(); size(); }));
function menu() { tryOffAll(); if (net.on) netEnd('Ти вийшов'); net.on = 0; if (RUN) { RUN = null; dress(); } mode = 'menu'; $('danger').classList.remove('on'); show('build', 0); show('hud', 0); newRun(); g.phase = 'demo'; g.sp = 1; W.plat.visible = false; show('menu', 1); show('depo', 0); show('stickz', 1); $('stickz').classList.add('all'); $('bdepo').innerHTML = `Депо ${nutI}${num(S.nuts)}`; $('best').textContent = DEV ? 'Режим розробника: усе відкрито, рекорди не пишуться' : S.best ? `Рекорд: ${num(S.best)} очок` : 'Набери якнайбільше очок';  fsBtn(); }
function play() { tryOffAll(); shut(); show('mtop', 0); $('stickz').classList.remove('all'); show('stickz', 0); IN.x = IN.y = 0; $('danger').classList.remove('on'); show('build', 0); show('menu', 0); show('depo', 0); newRun(); mode = 'play'; show('hud', 1); show('bdev', DEV); hudTick.h = ''; g.phase = 'stop'; g.pt = 0; g.asked = 0; g.st = 0; }
function pickUI(o, f, extra = '') { dlg(`<h2>Станція ${g.st}</h2><p>Премія за дорогу: ${g.pay} брухту. Обери одне вміння${net.on ? ' для вас обох' : ' для себе'}</p><div class="ups">${o.map(u => `<button data-u="${u.id}">${ico(u.id)}<b>${u.n}</b><span>${u.d}</span></button>`).join('')}</div>${extra}`); $('box').querySelectorAll('[data-u]').forEach(b => b.onclick = () => f(b.dataset.u)); }
function stationUI(again) {
  const o = offer(); g.of = o.map(u => u.id); const mine = id => { g.pickBy = ''; shut(); takeUp(id); buildUI(); };
  if (net.on && g.st % 2 === 0 && !again) { g.pickBy = 'guest'; dlg('<h2>Друг обирає вміння…</h2><p>Обираєте по черзі: цього разу він.</p><button id="x1">Обрати самому</button>'); $('x1').onclick = () => stationUI(1); return; }   // парні станції — вибір друга
  g.pickBy = net.on ? 'host' : ''; pickUI(o, mine, wk('roll') && !again ? '<button id="xr">Поміняти вміння</button>' : ''); if ($('xr')) $('xr').onclick = () => stationUI(1);
}
/* ===== ДЕПО: сам обираєш, що куди ставити ===== */
function buildUI() { show('toast', 0); g.build = 1; g.sel = null; show('build', 1); show('horn', 0); $('stickz').classList.add('dock'); show('stickz', 1); buildDraw(); }
const priced = (p, t) => `<em class="${g.scrap < p ? 'no' : ''}">${t || p}</em>`;
function tipTick(w) {   // підказка на станції
  const need = g.cars.some(c => c.hp < c.mx - .5), cold = g.heat < 97, t = g.sel || g.look ? '' : w || (need || cold ? 'Стань у коло: ' + [need && 'блакитне лагодить', cold && 'помаранчеве дає вугілля'].filter(Boolean).join(', ') : g.cars.some(c => c.slots.includes(null)) ? 'Торкнися «+» на даху, щоб поставити прилад' : 'Торкнися приладу, щоб покращити його');
  if (t !== tipTick.t || $('tip').hidden === !!t) { tipTick.t = t; $('tip').textContent = t; show('tip', !!t); } $('tip').classList.toggle('do', !!w);
}
function buildDraw() {
  $('slots').innerHTML = g.cars.map((c, i) => c.slots.map((d, j) => `<button data-s="${i},${j}" class="${d ? 'has' : ''} ${g.sel && g.sel[0] === i && g.sel[1] === j ? 'on' : ''}" aria-label="${d ? DEVICES[d.t].n : 'Вільне місце'}">${d ? ico(d.t) + `<b>${d.l}</b>` : '+'}</button>`).join('')).join('');
  $('slots').classList.toggle('many', $('slots').children.length > 6);
  $('slots').querySelectorAll('button').forEach(b => b.onclick = () => { g.look = null; const q = b.dataset.s.split(',').map(Number); g.sel = g.sel && g.sel[0] === q[0] && g.sel[1] === q[1] ? null : q; beep(500, .06); buildDraw(); });
  const p = $('shop'); let h = '';
  ghost(); const lk = g.look; show('slots', !lk);
  if (lk) { const q = lk.w ? WAGONS[lk.w] : DEVICES[lk.d], pr = lk.w ? wagonPrice(lk.w, g.cars.length) : q.price; h = `<div class="info">${lk.d ? ico(lk.d) : ''}<div><b>${lk.w ? q.n + ' вагон' : q.n}</b><span>${q.d}. Поки лише дивишся</span></div></div><button class="buy" data-a="buy" ${g.scrap < pr ? 'disabled' : ''}><b>${g.scrap < pr ? 'Бракує ' + (pr - g.scrap) : 'Купити'}</b>${priced(pr)}</button><button data-a="back"><b>Назад</b></button>`; }
  else if (g.sel) {
    const c = g.cars[g.sel[0]], d = c.slots[g.sel[1]];
    if (d) h = `<div class="info">${ico(d.t)}<div><b>${DEVICES[d.t].n}, рівень ${d.l}</b><span>${DEVICES[d.t].d}</span></div></div><button data-a="up" ${d.l > 2 || g.scrap < upPrice(d) ? 'disabled' : ''}><b>${d.l > 2 ? 'Найвищий рівень' : 'Покращити'}</b>${d.l > 2 ? '' : priced(upPrice(d))}</button><button data-a="sell"><b>Зняти</b><em>повернеш частину</em></button><button data-a="x"><b>Готово</b></button>`;
    else h = Object.entries(DEVICES).filter(([k]) => hasPart(k)).map(([k, q]) => `<button data-d="${k}">${ico(k)}<span><b>${q.n}</b><small>${q.d}</small></span>${priced(q.price)}</button>`).join('');
  } else {
    const n = g.cars.length; h = `<div class="grp">${n < BAL.maxWagons ? Object.entries(WAGONS).map(([k, w]) => `<button data-w="${k}"><span><b>${w.n} вагон</b><small>${w.d}</small></span>${priced(wagonPrice(k, n))}</button>`).join('') : '<div class="info">Довше вже нікуди</div>'}</div>${guest() ? '<div class="info gw">Рушає машиніст</div>' : `<div class="go2"><button class="go" data-r="0">${g.st ? '<b>Спокійна колія</b><small>очки x1</small>' : 'Рушаймо'}</button>${g.st ? `<button class="risk" data-r="1"><b>Небезпечна: очки ${xm(nextMult())}</b><small>зомбі більше й міцніші</small></button>` : ''}</div>`}`;
  }
  p.innerHTML = h; tipTick();
  const on = (s, f) => p.querySelectorAll(s).forEach(b => b.onclick = () => { f(b); if (g.build) buildDraw(); });
  on('[data-d]', b => { g.look = { d: b.dataset.d }; beep(620, .1, 'triangle', .1, 820); }); on('[data-w]', b => { g.look = { w: b.dataset.w }; beep(620, .1, 'triangle', .1, 820); });
  on('[data-a]', b => { const a = b.dataset.a, l = g.look; if (a === 'back') g.look = null; if (a === 'buy' && l) { g.look = null; ghost(); if (l.w) buyWagon(l.w); else if (buyDevice(g.cars[g.sel[0]], g.sel[1], l.d)) g.sel = null; } if (a === 'x') g.sel = null; if (a === 'up') upDevice(g.cars[g.sel[0]].slots[g.sel[1]]); if (a === 'sell') { sellDevice(g.cars[g.sel[0]], g.sel[1]); } });
  on('[data-r]', b => { const first = !g.st; show('build', 0); show('horn', 1); $('stickz').classList.remove('dock'); show('stickz', 1); depart(+b.dataset.r); if (first && S.runs.length < 2) toast('Стріляєш сам, лише бігай. Помаранчеве коло: вугілля. Блакитне: ремонт', 6500); });
}
/* приміряна річ на потязі: ще не куплена, тому злегка пливе в повітрі */
function ghost() {
  if (g.ghost) { g.ghost.par.remove(g.ghost.m); g.ghost = null; } const l = g.look; if (!l) return; if (l.d && (!g.sel || !g.cars[g.sel[0]] || g.cars[g.sel[0]].slots[g.sel[1]])) { g.look = null; return; }
  if (l.w && g.cars.length >= BAL.maxWagons) { g.look = null; return; } const m = l.w ? makeCar(g.cars.length, l.w) : makeDevice(l.d, 1)[0], par = l.w ? W.s : g.cars[g.sel[0]].g; m.position.set(l.w ? carX(g.cars.length) : slotX(g.sel[1]), l.w ? .25 : ROOF + .15, 0); par.add(m); g.ghost = { m, par, y: m.position.y, w: !!l.w };
}
function placeSlots() { if (!g.build) return; $('slots').querySelectorAll('button').forEach(b => { const [i, j] = b.dataset.s.split(',').map(Number), v = V(cx(i) + slotX(j), ROOF + (g.cars[i].slots[j] ? 1.7 : .3), 0).project(cam); b.style.left = (v.x + 1) / 2 * innerWidth / UZ + 'px'; b.style.top = (1 - v.y) / 2 * innerHeight / UZ + 'px'; }); }
function overUI(why, m) { if (!g.over) return; dlg(`<h2>${g.rec ? 'Новий рекорд!' : 'Кінець шляху'}</h2><p>${why}</p><p class="d big">${num(m)}</p><p>Шлях ${km(g.dist)}, зомбі ${g.kills}. ${g.duo ? 'Рекорд удвох' : 'Рекорд'}: ${num(g.duo ? S.best2 : S.best)} очок</p><p class="nut">${nutI}<b>+${g.nuts}</b><span>${goal()}</span></p><div class="two"><button class="go" id="x1">Ще раз</button><button id="x3">Депо</button><button id="x2">Меню</button></div>`); $('x1').onclick = () => { if (net.on) { const w = net.on; menu(); duo(); } else play(); }; $('x2').onclick = () => { shut(); menu(); }; $('x3').onclick = () => { shut(); menu(); depo(); }; }
/* ===== ПОСТІЙНЕ ДЕПО ===== */
const nutI = '<svg class="ni" viewBox="0 0 24 24" width="22" height="22" fill="#d98e00" aria-label="гайки"><path d="M7 2h10l5 10-5 10H7L2 12zM12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8z" fill-rule="evenodd"/></svg>';
let tab = 'loco'; const TABS = { loco: 'Паровози', hero: 'Герої', part: 'Прилади', ws: 'Майстерня' };
function goal() { // найдешевше з невідкритого
  const a = [...Object.entries({ ...LOCOS, ...HEROES }).filter(([k]) => !S.own.includes(k)).map(([, v]) => [v.price, v.n]), ...Object.keys(PARTS).filter(k => !S.own.includes(k)).map(k => [PARTS[k], DEVICES[k].n])].sort((x, y) => x[0] - y[0])[0];
  return !a ? '' : a[0] <= S.nuts ? `«${a[1]}» уже можна відкрити в депо` : `до «${a[1]}» лишилось ${a[0] - S.nuts}`;
}
const tryOffAll = () => { if (g && mode === 'depo') tryOff(); };
function depo() { mode = 'depo'; show('mtop', 0); show('stickz', 0); IN.x = IN.y = 0; g.depo = 1; show('menu', 0); show('depo', 1); depoDraw(); }
function depoDraw() {
  $('nuts').innerHTML = nutI + num(S.nuts); $('tabs').innerHTML = Object.entries(TABS).map(([k, n]) => `<button data-t="${k}" class="${k === tab ? 'on' : ''}">${n}</button>`).join('');
  const buy = (p, max) => max ? '<em>Готово</em>' : `<em class="pr ${S.nuts < p ? 'no' : ''}">${nutI}${p}</em>`; let h = '';
  if (tab === 'loco' || tab === 'hero') h = Object.entries(tab === 'loco' ? LOCOS : HEROES).map(([k, v]) => { const o = S.own.includes(k), on = S[tab] === k; return `<button data-k="${k}" class="${on ? 'on' : ''}"><i style="background:linear-gradient(120deg,${v.c[0]} 58%,${v.c[1]} 58%)"></i><b>${v.n}</b><span>${v.d}</span>${on ? '<em class="ok">Обрано</em>' : o ? '<em>Обрати</em>' : buy(v.price)}</button>`; }).join('');
  if (tab === 'part') h = Object.entries(DEVICES).map(([k, v]) => `<button data-k="${k}">${ico(k)}<b>${v.n}</b><span>${v.d}</span>${hasPart(k) ? '<em class="ok">Відкрито</em>' : buy(PARTS[k])}</button>`).join('');
  if (tab === 'ws') h = Object.entries(WORKS).map(([k, v]) => `<button data-k="${k}"><b>${v.n}</b><span>${v.d}</span><small>${'●'.repeat(wk(k))}${'○'.repeat(v.max - wk(k))}</small>${buy(workPrice(k), wk(k) >= v.max)}</button>`).join('');
  $('goods').innerHTML = h; $('tabs').querySelectorAll('button').forEach(b => b.onclick = () => { tab = b.dataset.t; beep(500, .06); tryOff(); depoDraw(); $('goods').scrollLeft = 0; });
  $('goods').querySelectorAll('button').forEach(b => { if (b.dataset.k === TRY[tab]) b.classList.add('try'); b.onclick = () => { const x = $('goods').scrollLeft; depoTry(b.dataset.k); depoDraw(); $('goods').scrollLeft = x; }; });
  lookBar();
}
/* роздивитися перед покупкою: модель одразу на потязі, гайки не зникають */
const owned = k => tab === 'part' ? hasPart(k) : tab === 'ws' ? wk(k) >= WORKS[k].max : S.own.includes(k), costOf = k => tab === 'part' ? PARTS[k] : tab === 'ws' ? workPrice(k) : (tab === 'loco' ? LOCOS : HEROES)[k].price;
function tryOff() { const d = TRY.loco || TRY.hero || TRY.ws || TRY.part; TRY.loco = TRY.hero = TRY.ws = TRY.part = ''; if (!d) return; g.cars[0].slots.forEach((q, i) => { if (q) { g.cars[0].g.remove(q.m); g.cars[0].slots[i] = null; } }); dress(); }
function depoTry(k, look) {
  tryOff(); if (!look && owned(k) && (tab === 'loco' || tab === 'hero')) return depoBuy(k);   // своє просто обираємо
  TRY[tab] = k; beep(620, .1, 'triangle', .1, 820); if (tab === 'part') { setDevice(g.cars[0], 0, k, 1); setDevice(g.cars[0], 1, k, 3); } else { dress(); ring(V(tab === 'hero' ? g.x : tab === 'ws' && k === 'hull' ? g.cars[0].x : LOCO, tab === 'hero' ? ROOF + .1 : 1.2, 0), '#7fe3ff', tab === 'hero' ? 1.6 : 4.5); }
}
function lookBar() {
  const k = TRY[tab], e = $('look'); show('look', !!k); show('goods', !k); if (!k) return; const v = (tab === 'loco' ? LOCOS : tab === 'hero' ? HEROES : tab === 'part' ? DEVICES : WORKS)[k], own = owned(k), p = own ? 0 : costOf(k), seen = tab !== 'ws' || ['hull', 'stove', 'scrap'].includes(k);
  const ks = Object.keys(tab === 'loco' ? LOCOS : tab === 'hero' ? HEROES : tab === 'part' ? DEVICES : WORKS), go = d => { const n = ks[(ks.indexOf(k) + d + ks.length) % ks.length]; tryOff(); TRY[tab] = ''; depoTry(n, 1); depoDraw(); }, sel = own && (tab === 'loco' || tab === 'hero');
  e.innerHTML = `<button id="lp" aria-label="Попередній">‹</button><div><b>${v.n}</b><small>${tab === 'part' ? 'Перший рівень і найвищий' : own ? (S[tab] === k ? 'Зараз обрано' : 'Уже твоє') : seen ? 'Поки лише дивишся' : 'На потязі цього не видно'}</small></div>${sel ? (S[tab] === k ? '' : '<button class="go" id="lsel">Обрати</button>') : own ? '' : `<button class="go" id="lbuy">Купити ${nutI}${p}</button>`}<button id="lx">До списку</button><button id="ln" aria-label="Наступний">›</button>`; $('lp').onclick = () => go(-1); $('ln').onclick = () => go(1); if ($('lsel')) $('lsel').onclick = () => { tryOff(); depoBuy(k); depoDraw(); }; e.classList.toggle('poor', !own && S.nuts < p);
  if ($('lbuy')) $('lbuy').onclick = () => { if (S.nuts < p) { toast(`Бракує ${p - S.nuts} гайок`); return beep(170, .2); } tryOff(); depoBuy(k); depoDraw(); }; $('lx').onclick = () => { tryOff(); depoDraw(); };
}
function depoBuy(k) {
  const pay = p => { if (S.nuts < p) { toast(`Бракує ${p - S.nuts} гайок`); beep(170, .2); return false; } S.nuts -= p; show('toast', 0); tune([523, 659, 784]); return true; };
  if (tab === 'loco' || tab === 'hero') { if (!S.own.includes(k)) { if (!pay((tab === 'loco' ? LOCOS : HEROES)[k].price)) return; S.own.push(k); } S[tab] = k; dress(); burst(W.s, V(tab === 'loco' ? LOCO : g.x, 3, 1), ['#ffd36b', '#7fe3ff', '#fff8ec'], 26, 5); beep(520, .15, 'triangle', .12, 800); }
  if (tab === 'part' && !hasPart(k) && pay(PARTS[k])) S.own.push(k); if (tab === 'ws' && wk(k) < WORKS[k].max && pay(workPrice(k))) { S.ws[k] = wk(k) + 1; if (k === 'hull') g.cars.forEach(c => c.hp = c.mx = Math.round(WAGONS[c.type].hp * (LK().hp || 1) * (1 + .05 * wk('hull')))); refit(); const x = k === 'hull' ? g.cars[0].x : LOCO - 1; ring(V(x, 1.6, 0), '#ffd36b', 4); burst(W.s, V(x, 2, 1.4), ['#ffd36b', '#fff8ec'], 22, 4); } save();
}
function pause() { if (mode === 'play' && !isDlg() && !g.over) { dlg('<h2>Пауза</h2><div class="two"><button class="go" id="x1">Далі</button><button id="x3">Налаштування</button><button id="x2">Меню</button></div>'); $('x1').onclick = shut; $('x2').onclick = () => { shut(); menu(); }; $('x3').onclick = () => settings(() => { shut(); pause(); }); } }
/* ===== НАЛАШТУВАННЯ ===== */
function settings(back) {
  const O = S.set, sl = (k, n) => `<label class="sl"><span>${n}</span><input type="range" min="0" max="100" step="5" data-v="${k}" value="${Math.round(O[k] * 100)}"><b>${Math.round(O[k] * 100)}</b></label>`, sw = (k, n) => `<button class="sw" role="switch" aria-checked="${!!O[k]}" data-s="${k}"><span>${n}</span><i></i></button>`;
  const seg = (k, n, o) => `<div class="sg"><span>${n}</span>${o.map(([v, t]) => `<button data-g="${k}:${v}" class="${O[k] === v ? 'on' : ''}">${t}</button>`).join('')}</div>`;
  dlg(`<div class="sh"><h2>Налаштування</h2><button class="go" id="x1">Готово</button></div><div class="set"><div class="sc">${sl('mus', 'Музика')}${sl('sfx', 'Звукові ефекти')}${seg('gfx', 'Графіка', [['auto', 'Авто'], ['low', 'Легка'], ['high', 'Гарна']])}${seg('ui', 'Значки', [['s', 'Малі'], ['m', 'Середні'], ['l', 'Великі']])}</div><div class="sws">${navigator.vibrate ? sw('vib', 'Вібрація') : ''}${sw('shake', 'Тряска екрана')}${sw('left', 'Для шульги')}${FS.can() && !FS.off ? `<button class="sw" role="switch" aria-checked="${FS.on()}" id="sfs"><span>На весь екран</span><i></i></button>` : ''}${mode === 'menu' ? `<button class="sw" role="switch" aria-checked="${DEV}" id="sdev"><span>Розробник</span><i></i></button>` : ''}</div></div>`);
  if ($('sdev')) $('sdev').onclick = () => { if (!DEV) return devAsk(); devSet(false); dress(); shut(); menu(); toast('Режим розробника вимкнено, твоє збереження на місці'); };
  $('box').querySelectorAll('[data-v]').forEach(e => { e.oninput = () => { O[e.dataset.v] = e.value / 100; e.nextElementSibling.textContent = e.value; audio(); vol(); }; e.onchange = () => { save(); if (e.dataset.v === 'sfx') tune([523, 659]); }; });
  $('box').querySelectorAll('[data-s]').forEach(e => e.onclick = () => { const k = e.dataset.s; O[k] = O[k] ? 0 : 1; e.setAttribute('aria-checked', !!O[k]); save(); beep(600, .08); if (k === 'vib') buzz(60); if (k === 'left') lefty(); });
  $('box').querySelectorAll('[data-g]').forEach(e => e.onclick = () => { const [k, v] = e.dataset.g.split(':'); O[k] = v; save(); if (k === 'gfx') gfx(); else size(); beep(600, .08); e.parentNode.querySelectorAll('button').forEach(q => q.classList.toggle('on', q === e)); });
  if ($('sfs')) $('sfs').onclick = async e => { const b = e.currentTarget; await full(!FS.on()); b.setAttribute('aria-checked', FS.on()); }; $('x1').onclick = back || shut;
}
/* ===== РЕЖИМ РОЗРОБНИКА ===== */
function devAsk() {
  dlg('<h2>Режим розробника</h2><form id="fd"><input id="pd" type="text" placeholder="Пароль" aria-label="Пароль" autocomplete="off" autocapitalize="off" spellcheck="false"><p id="ed" role="alert"></p><div class="two"><button class="go">Увійти</button><button type="button" id="x1">Назад</button></div></form>');
  $('x1').onclick = () => settings(); $('pd').onkeydown = e => e.stopPropagation(); $('pd').focus();
  $('fd').onsubmit = e => { e.preventDefault(); if (!devKey($('pd').value)) { $('ed').textContent = 'Пароль не підійшов'; $('pd').select(); return beep(170, .2); } devSet(true); dress(); shut(); menu(); tune([523, 659, 784, 1047]); };
}
function devPanel() {
  if (!DEV || mode !== 'play' || isDlg() || g.over) return; const ride = g.phase === 'ride', lim = ride ? '' : 'disabled';
  dlg(`<div class="sh"><h2>Розробник</h2><button class="go" id="x1">Готово</button></div><p id="dt">Станція ${g.st}, вагонів ${g.cars.length}, брухту ${g.scrap}</p><div class="dv"><button class="sw" role="switch" aria-checked="${!!DV.god}" data-x="god"><span>Безсмертя</span><i></i></button><button data-x="scrap">+1000 брухту</button><button data-x="ups">Усі вміння</button><button data-x="train">Повний потяг</button><button data-x="near" ${lim}>До станції</button><button data-x="far" ${lim}>+3 станції</button><button data-x="mob" ${lim}>Натовп зомбі</button><button data-x="tunnel" ${lim}>Тунель</button><button data-x="raid" ${lim}>Чужий потяг</button>${BOSSES.map(k => `<button data-x="b:${k}" ${lim}>${ZOMBIES[k].n}</button>`).join('')}<button data-x="end">Кінець гри</button></div>`);
  $('x1').onclick = shut; $('box').querySelectorAll('[data-x]').forEach(b => b.onclick = () => {
    const x = b.dataset.x; beep(600, .08);
    if (x === 'god') { DV.god = DV.god ? 0 : 1; return b.setAttribute('aria-checked', !!DV.god); }
    if (x === 'scrap') { g.scrap += 1000; if (g.build) buildDraw(); $('dt').textContent = `Станція ${g.st}, вагонів ${g.cars.length}, брухту ${g.scrap}`; return; }
    shut(); if (x === 'ups') UPS.forEach(u => { while (lvl(u.id) < u.max) takeUp(u.id); });
    if (x === 'train') { g.look = g.sel = null; ghost(); const w = ['armor', 'coal', 'pass'], d = Object.keys(DEVICES); while (g.cars.length < BAL.maxWagons) addCar(w[g.cars.length % 3]); refit(); let n = 0; g.cars.forEach(c => c.slots.forEach((q, i) => { if (!q) setDevice(c, i, d[n % d.length], 1 + n % 3); n++; })); if (g.build) buildDraw(); }
    if (x === 'near') g.leg = Math.max(g.leg, BAL.station - 149); if (x === 'far') { g.st += 3; W.b = g.st % BIOMES.length; toast(`${BIOMES[W.b].n}, зомбі як після станції ${g.st}`); }
    if (x[1] === ':') { spawn(x.slice(2)); toast(ZOMBIES[x.slice(2)].say, 3400); } if (EVENTS[x]) { g.zs.forEach(z => { if (z.st === 'perch') z.hp = 0, W.s.remove(z.m.g); }); g.leg = Math.min(g.leg, 500); g.evs = [{ k: x, a: Math.ceil(g.leg) + 45 }]; } if (x === 'mob') for (let i = 0; i < 15; i++) spawn(); if (x === 'end') lose('Кінець за твоїм бажанням');
  });
}
const lefty = () => document.body.classList.toggle('lefty', !!S.set.left);
function gfx() { const q = S.set.gfx, d = devicePixelRatio || 1; ratio = q === 'low' ? Math.min(d, 1) : q === 'high' ? Math.min(d, 2) : Math.min(d, TOUCH ? 1.5 : 2); W.sun.castShadow = q !== 'low'; fr = slow = 0; size(); }
const KD = {}, stick = { id: null, x: 0, y: 0 };
function keys() { if (stick.id !== null || !KD.any) return; const x = (KD.ArrowRight || KD.KeyD ? 1 : 0) - (KD.ArrowLeft || KD.KeyA ? 1 : 0), y = (KD.ArrowDown || KD.KeyS ? 1 : 0) - (KD.ArrowUp || KD.KeyW ? 1 : 0), l = Math.hypot(x, y) || 1; IN.x = x / l; IN.y = y / l; }
addEventListener('keydown', e => { KD[e.code] = KD.any = 1; if (e.repeat) return; if (e.code === 'Space' && mode === 'play' && !isDlg()) { e.preventDefault(); if (document.activeElement) document.activeElement.blur(); horn(); } if (e.code === 'Escape') onBack(); }); addEventListener('keyup', e => KD[e.code] = 0); addEventListener('blur', () => { for (const k in KD) KD[k] = 0; IN.x = IN.y = 0; });
window.onBack = () => { if (mode === 'menu') return false; if (mode === 'depo') { menu(); return true; } if (g.build && (g.look || g.sel)) { if (g.look) g.look = null; else g.sel = null; buildDraw(); return true; } if (!isDlg()) pause(); return true; };
document.addEventListener('visibilitychange', () => { if (document.hidden) { if (!net.on) pause(); if (ac) ac.suspend(); } else if (ac) ac.resume(); });
let UZ = 1; const size = () => { const w = innerWidth, h = innerHeight; UZ = w > h ? clamp(h / 372, .68, 1) : 1; document.documentElement.style.setProperty('--z', UZ); { const e = document.documentElement.style, p = h >= w, k = S.set.ui, u = k === 's' ? .8 : k === 'l' ? clamp(p ? (w - 100) / 245 : (w / UZ - 60) / 568, 1, p ? 1.2 : 1.35) : 1; e.setProperty('--u', u); e.setProperty('--u1', Math.max(1, u)); document.body.classList.toggle('uil', k === 'l'); } R.setPixelRatio(ratio); R.setSize(w, h, false); cam.aspect = w / h; cam.zoom = clamp(cam.aspect / 1.75, .5, 1.12); cam.updateProjectionMatrix(); };
let prev = 0, slow = 0, fr = 0; function loop(t) { const raw = (t - prev) / 1000; prev = t; if (!(isDlg() && mode === 'play' && !g.over && g.phase === 'ride' && !net.on)) { keys(); step(Math.min(.05, raw)); } R.render(W.s, cam); if (S.set.gfx === 'auto' && raw < .2 && ++fr > 60 && !(ratio <= 1 && !W.sun.castShadow)) { slow = slow * .95 + raw * .05; if (slow > .026 && ratio > 1 && fr > 150) { ratio = Math.max(1, ratio - .35); size(); fr = 0; slow = 0; } else if (slow > .03 && ratio <= 1 && fr > 240) { W.sun.castShadow = false; slow = 0; } } requestAnimationFrame(loop); }
(function () {
  try { R = new T.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' }); } catch (e) { $('best').textContent = 'Цей пристрій не показує 3D'; return; }
  R.outputEncoding = T.sRGBEncoding; R.shadowMap.enabled = true; R.shadowMap.type = T.PCFShadowMap; document.body.prepend(R.domElement); cam = new T.PerspectiveCamera(38, 1, .1, 400); addEventListener('resize', size); size(); buildWorld(); buildRoad(); dress(); shade = blob(W.s, .5);
  const z = $('stickz'), base = $('base'), nub = $('nub'), end = () => { stick.id = null; IN.x = IN.y = 0; base.style.opacity = .5; base.style.left = base.style.top = nub.style.transform = ''; };
  z.addEventListener('pointerdown', e => { e.preventDefault(); stick.id = e.pointerId; stick.x = e.clientX; stick.y = e.clientY; z.setPointerCapture(e.pointerId); base.style.opacity = 1; base.style.left = e.clientX / UZ - 60 + 'px'; base.style.top = e.clientY / UZ - 60 + 'px'; });
  z.addEventListener('pointermove', e => { if (e.pointerId !== stick.id) return; const dx = e.clientX - stick.x, dy = e.clientY - stick.y, l = Math.hypot(dx, dy) || 1, k = l < 8 ? 0 : Math.min(1, l / 50); IN.x = dx / l * k; IN.y = dy / l * k; nub.style.transform = `translate(${dx / l * k * 42}px,${dy / l * k * 42}px)`; }); z.addEventListener('pointerup', end); z.addEventListener('pointercancel', end);
  $('horn').addEventListener('pointerdown', e => { e.preventDefault(); horn(); }); $('bpause').onclick = pause; $('bplay').onclick = () => { if (TOUCH && !FS.off) full(true); play(); }; $('bfs').onclick = () => full(!FS.on()); $('bdepo').onclick = depo; $('bduo').onclick = () => { if (TOUCH && !FS.off) full(true); duo(); }; netInit(); $('bback').onclick = menu; $('bgo').onclick = play; $('bset').onclick = () => settings(); $('bdev').onclick = devPanel; lefty(); gfx();
  menu(); requestAnimationFrame(t => { prev = t; loop(t); });
})();
