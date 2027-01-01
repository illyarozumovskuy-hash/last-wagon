/* ===== НЕЗАКІНЧЕНА ПОЇЗДКА Й ПЕРЕНЕСЕННЯ ЗБЕРЕЖЕННЯ =====
   На кожній станції (наодинці) записуємо весь стан. Закрив гру чи вона оновилась: продовжуєш із цієї станції.
   Постійне (гайки, рекорди, куплене) лежить окремо, у S. Перед онлайн-рейтингом рахунок треба перевіряти не тут. */
const TRIP = SAVE + '-trip', DUO = TRIP + '2', getTrip = (key = TRIP) => { if (DEV) return null; try { const t = JSON.parse(localStorage.getItem(key) || 'null'); return okTrip(t) ? t : null; } catch (e) { return null; } }, dropTrip = (key = TRIP) => { try { localStorage.removeItem(key); } catch (e) {} }, getDuo = () => getTrip(DUO);   // спільна поїздка лежить окремо, у ведучого
const fin = (v, a, b) => typeof v === 'number' && v >= a && v <= b, okP = p => p && fin(p.ni, 0, FOLK.length - 1) && ROLES[p.r] && fin(p.ci, 0, FC.length - 1) && fin(p.d0, 1, 3);
const okTrip = t => !!t && t.v === 1 && fin(t.st, 1, 9999) && fin(t.score, 0, 1e9) && fin(t.scrap, 0, 1e7) && fin(t.hp, 1, 99) && fin(t.max, 1, 99) && fin(t.heat, 0, 100) && t.up && Object.keys(t.up).every(k => UPS.some(u => u.id === k) && fin(t.up[k], 1, 20)) && Array.isArray(t.cars) && t.cars.length > 0 && t.cars.length <= BAL.maxWagons && t.cars.every(c => WAGONS[c.t] && fin(c.hp, 0, 1e5) && fin(c.mx, 1, 1e5) && Array.isArray(c.s) && c.s.every(d => !d || (DEVICES[d[0]] && fin(d[1], 1, 3)))) && ['wait', 'ride', 'help'].every(k => Array.isArray(t[k]) && t[k].every(okP));
function keepTrip() {
  if (DEV || guest() || mode !== 'play' || !g || g.over || g.phase !== 'stop' || !g.st) return; const P = p => ({ id: p.id, ni: p.ni, r: p.r, ci: p.ci, d: p.d, d0: p.d0, s: p.s, car: p.car });
  put(g.co ? DUO : TRIP, { v: 1, at: Date.now(), st: g.st, score: Math.round(g.score), scrap: g.scrap, kills: g.kills, dm: g.dm, mn: g.mn || '', won: g.won ? 1 : 0, hired: g.hired ? 1 : 0, qp: g.qp || {}, hp: g.hp, mh: net.mate ? net.mate.hp : net.mh || 0, max: g.max, heat: g.heat, up: g.up, pay: g.pay, paid: g.paid || null, picked: g.picked === g.st, lastEv: g.lastEv, lb: g.lb, bs: g.bs || [], cid: g.cid, pid: g.pid, cars: g.cars.map(c => ({ t: c.type, id: c.id, hp: c.hp, mx: c.mx, s: c.slots.map(d => d ? [d.t, d.l] : null) })), wait: g.wait.map(P), ride: g.ride.map(P), help: g.help.map(P) });
}
function resumeTrip(t) {
  play(); g.cars.forEach(c => W.s.remove(c.g)); g.cars = []; Object.assign(g, { st: t.st, score: t.score, scrap: t.scrap, kills: t.kills || 0, dm: t.dm && typeof t.dm === 'object' ? { ...t.dm } : {}, mn: cleanName(t.mn), won: t.won ? 1 : 0, hired: t.hired ? 1 : 0, qp: t.qp && typeof t.qp === 'object' ? { ...t.qp } : {}, hp: t.hp, max: t.max, heat: t.heat, up: { ...t.up }, pay: t.pay || 0, paid: t.paid, lastEv: t.lastEv, lb: t.lb, bs: (t.bs || []).filter(k => ZOMBIES[k] && ZOMBIES[k].boss), dist: t.st * BAL.station, pid: t.pid });
  t.cars.forEach(q => { const c = addCar(q.t); c.id = q.id; c.hp = q.hp; c.mx = q.mx; q.s.slice(0, c.slots.length).forEach((d, i) => d && setDevice(c, i, d[0], d[1], 1)); }); g.cid = Math.max(t.cid || 0, ...g.cars.map(c => c.id)); g.x = LOCO - 4.4; W.b = (t.st - 1) % BIOMES.length; g.quietC = 1;
  g.wait = t.wait; g.ride = t.ride.filter(p => g.cars.some(c => c.id === p.car)); t.help.slice(0, g.cars.length).forEach(putHelp); drawWait(); drawRide(); refit(); g.hp = t.hp; if (t.picked) { g.asked = 1; g.picked = g.st; buildUI(); }
}
/* недограну поїздку зараховуємо, коли гравець починає нову */
function cashTrip(t, duo = 0) { const n = nutsFor(t.score), { rec } = addRun({ p: t.score, d: duo, h: t.help.length ? 1 : t.hired, st: t.st, n: S.name, m: duo ? t.mn : '', w: t.won }); S.nuts += n; S.runs = [...S.runs, t.score].sort((a, b) => b - a).slice(0, 5); save(); dropTrip(duo ? DUO : TRIP); toast(`За стару поїздку гайок: +${n}${rec ? ' і новий рекорд' : ''}`, 3200); }
function goPlay() {
  const t = getTrip(); if (!t) { const f = fresh(); play(); if (f) tutStart(); return; } dlg(`<h2>Є недограна поїздка</h2><p>Станція ${t.st}, ${num(t.score)} очок, вагонів: ${t.cars.length}. Якщо почнеш нову, за цю отримаєш гайок: ${nutsFor(t.score)}</p><div class="two"><button class="go" id="x1">Продовжити</button><button id="x2">Нова поїздка</button></div>`);
  $('x1').onclick = () => resumeTrip(t); $('x2').onclick = () => { shut(); play(); cashTrip(t); };
}
addEventListener('pagehide', keepTrip); document.addEventListener('visibilitychange', () => { if (document.hidden) keepTrip(); });
try { if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {}); } catch (e) {}   // просимо браузер не чистити збереження
/* ---- перенести на іншу адресу чи телефон ---- */
const b64 = s => btoa(String.fromCharCode(...new TextEncoder().encode(s))), un64 = s => new TextDecoder().decode(Uint8Array.from(atob(s), c => c.charCodeAt(0))), sum = s => { let h = 7; for (const c of s) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h.toString(36); };
function saveCode() { const { name, wins, best, log, runs, q, qn, cmb, tut, nuts, own, loco, hero, ws } = S, b = b64(JSON.stringify({ name, wins, best, log, runs, q, qn, cmb, tut, nuts, own, loco, hero, ws, trip: getTrip() })); return `LW1.${b}.${sum(b)}`; }
function readCode(s) {
  const m = s.replace(/\s+/g, '').match(/LW1\.([A-Za-z0-9+/=]+)\.([a-z0-9]+)/); if (!m || sum(m[1]) !== m[2]) return null; try {
    const o = JSON.parse(un64(m[1])), n = (v, d = 0) => fin(v, 0, 1e9) ? Math.round(v) : d, own = ['old', 'driver', ...(Array.isArray(o.own) ? o.own : []).filter(k => LOCOS[k] || HEROES[k] || PARTS[k])];
    return { name: cleanName(o.name), wins: n(o.wins), best: Math.max(n(o.best), n(o.best2)), log: logOld(o), q: Array.isArray(o.q) ? o.q.filter(okQ).slice(0, 3).map(q => ({ k: q.k, l: q.l | 0, ok: q.ok ? 1 : 0 })) : [], qn: n(o.qn), cmb: (Array.isArray(o.cmb) ? o.cmb : []).filter(k => COMBO[k]), tut: n(o.tut), runs: (Array.isArray(o.runs) ? o.runs : []).map(v => n(v)).slice(0, 5), nuts: n(o.nuts), own: [...new Set(own)], loco: own.includes(o.loco) && LOCOS[o.loco] ? o.loco : 'old', hero: own.includes(o.hero) && HEROES[o.hero] ? o.hero : 'driver', ws: Object.fromEntries(Object.keys(WORKS).map(k => [k, fin((o.ws || {})[k], 0, 5) ? o.ws[k] : 0])), trip: okTrip(o.trip) ? o.trip : null };
  } catch (e) { return null; }
}
function moveUI() {
  dlg(`<div class="sh"><h2>Перенести гру</h2><button class="go" id="x1">Готово</button></div><p class="mv">Скопіюй код тут, а на іншому телефоні чи адресі встав його в це саме вікно.</p><textarea id="mc" rows="3" aria-label="Код збереження" spellcheck="false" autocomplete="off"></textarea><p id="ed" role="status"></p><div class="two"><button id="mcp">Скопіювати мій код</button><button id="mld">Завантажити вставлений</button></div>`);
  const T0 = $('mc'), say = (t, ok) => { $('ed').textContent = t; $('ed').style.color = ok ? '#2f7d4f' : ''; }; T0.onkeydown = e => e.stopPropagation(); $('x1').onclick = () => settings();
  $('mcp').onclick = async () => { T0.value = saveCode(); T0.select(); let ok = false; try { await navigator.clipboard.writeText(T0.value); ok = true; } catch (e) { try { ok = document.execCommand('copy'); } catch (x) {} } say(ok ? 'Код скопійовано' : 'Виділи код і скопіюй його сам', ok); };
  $('mld').onclick = () => { const o = readCode(T0.value); if (!o) { say('Встав сюди повний код, він починається з LW1'); return beep(170, .2); } const { trip, ...rest } = o;
    dlg(`<h2>Замінити збереження?</h2><p>У коді: рекорд ${num(o.best)}, гайок ${num(o.nuts)}, куплено ${o.own.length - 2}${trip ? `, поїздка на станції ${trip.st}` : ''}.</p><p>Тут зараз: рекорд ${num(S.best)}, гайок ${num(S.nuts)}, куплено ${S.own.length - 2}. Це зникне.</p><div class="two"><button class="go" id="y1">Замінити</button><button id="y2">Назад</button></div>`);
    $('y2').onclick = moveUI; $('y1').onclick = () => { Object.assign(S, rest); save(); if (trip) put(TRIP, trip); else dropTrip(); dress(); shut(); menu(); toast('Збереження перенесено'); tune([523, 659, 784]); }; };
}
