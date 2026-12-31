/* ===== ГРА ВДВОХ =====
   Один телефон (host) рахує все: зомбі, очки, пожежі. Другий (guest) малює те саме й надсилає свої дії.
   Зв'язок зараз іде через «кімнату» сторінки (claude.use('room')). Для Android міняється лише цей канал: link.send / link.peers. */
const net = { on: 0, role: '', room: null, me: '', mate: null, who: null, seen: 0, seq: 0, cmds: [], done: 0, wait: 0, run: '', hc: 0, off: 0 };
const guest = () => net.role === 'guest', ZT = Object.keys(ZOMBIES), ZS = ['run', 'climb', 'cling', 'roof', 'thrown', 'out', 'drop', 'perch', 'log'], DT = Object.keys(DEVICES), WT = Object.keys(WAGONS), n0 = (v, a = -1e6, b = 1e6) => Number.isFinite(+v) ? clamp(+v, a, b) : 0, r1 = v => Math.round(v * 10);
async function netInit() {
  try { net.room = window.claude && window.claude.use ? await window.claude.use('room') : linkRoom(); } catch (e) { net.room = null; }
  if (net.room && !window.claude && /[?&]duo/.test(location.search)) setTimeout(() => { if (mode === 'menu') duo(); }, 60);
  if (net.room) net.room.onPeers(onPeers, () => { net.room = null; if (net.on) netEnd('Зв’язок утрачено'); });
}
const say = p => { if (net.room) net.room.presence(p).catch(() => {}); };
/* --- пошук друга: хто раніше натиснув, той і веде потяг --- */
function duo() {
  if (DEV) { dlg('<h2>Режим розробника</h2><p>Удвох у ньому не грають, щоб другові не записався нечесний рекорд.</p><div class="two"><button class="go" id="x1">Вимкнути й грати вдвох</button><button id="x2">Назад</button></div>'); $('x1').onclick = () => { shut(); devSet(false); dress(); menu(); duo(); }; $('x2').onclick = shut; return; }
  if (!net.room) { dlg('<h2>Грати вдвох</h2><p>Тут немає зв’язку. Обоє маєте увійти в Claude, а друга треба запросити через кнопку Share (поширення за публічним посиланням не підходить).</p><button class="go" id="x1">Зрозуміло</button>'); $('x1').onclick = shut; netInit(); return; }
  if (net.room.begin) net.room.begin();
  net.wait = hosting() ? 1 : Date.now(); net.run = ''; say({ w: { t: net.wait, h: S.hero, o: S.own.filter(k => PARTS[k]) }, g: null, s: null, m: null });
  dlg('<h2>Шукаю друга…</h2><p>' + (window.NET === 'peer' && link.guest ? 'Заходжу до потяга друга.' : hosting() ? 'Друг відкриє посилання, і гра почнеться сама.' : 'Нехай друг відкриє цю саму гру й теж натисне «Грати вдвох». Далі все почнеться само.') + '</p><div id="lnk"></div><p id="here"></p><button id="x1">Скасувати</button>'); $('x1').onclick = () => { net.wait = 0; say({ w: null }); shut(); }; here();
}
function qrShow(l, url) {   // QR-код лише на комп'ютері господаря
  const draw = () => { if (!l.isConnected || l.querySelector('svg')) return; const q = qrcode(0, 'M'); q.addData(url); q.make(); const n = q.getModuleCount(), s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'), p = document.createElementNS(s.namespaceURI, 'path'); let d = ''; for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (q.isDark(y, x)) d += `M${x + 3} ${y + 3}h1v1h-1z`; s.setAttribute('viewBox', `0 0 ${n + 6} ${n + 6}`); s.setAttribute('aria-label', 'QR-код із посиланням на гру'); p.setAttribute('d', d); s.append(p); l.prepend(s); };
  if (window.qrcode) return draw(); const t = document.createElement('script'); t.src = 'js/qr.js'; t.onload = draw; document.head.append(t);
}
function here() {
  const l = $('lnk'), key = link.url + '|' + link.state; if (l && window.NET === 'peer' && link.guest) { l.textContent = link.state; } if (l && hosting() && l.dataset.u !== key) {   // господар бачить посилання для друга
    l.dataset.u = key; l.textContent = ''; const p = document.createElement('p'); p.textContent = link.url ? (link.wifi ? 'Наведи камеру телефона на код або відкрий посилання. Телефон має бути в цьому ж Wi-Fi:' : 'Кинь другові це посилання:') : link.state || 'Готую посилання…'; l.append(p);
    if (link.url) { const i = document.createElement('input'), b = document.createElement('button'); i.readOnly = true; i.value = window.NET === 'peer' ? link.url : link.url + '/?duo'; i.onfocus = () => i.select(); b.className = 'go'; const ph = window.NET === 'peer' && navigator.share && matchMedia('(pointer:coarse)').matches; b.textContent = ph ? 'Надіслати другові' : 'Скопіювати'; b.onclick = async () => { if (ph) { try { await navigator.share({ title: 'Останній вагон', text: 'Го грати вдвох у «Останній вагон»!', url: i.value }); return; } catch (e) { if (e.name === 'AbortError') return; } } try { await navigator.clipboard.writeText(i.value); } catch (e) { i.select(); document.execCommand('copy'); } b.textContent = 'Скопійовано'; }; l.append(i, b); qrShow(l, i.value); }
  }
  const e = $('here'); if (e && net.room) { const n = net.room.peers().filter(p => p.kind === 'viewer' && !p.sameTab).length; e.textContent = n ? `На сторінці ще: ${n}` : 'Поки що ти тут сам'; } }
function onPeers(ch) {
  const ps = ch.peers, me = ps.find(p => p.sameTab); if (!me) return; net.me = me.peer; here();
  if (net.on) { const p = ps.find(q => q.peer === net.who); if (!p || !p.presence.g || p.presence.g.r !== net.run) { if (!net.off) net.off = Date.now(); return; } net.off = 0; if (ch.updated.some(q => q.peer === net.who) || ch.joined.some(q => q.peer === net.who)) { net.seen = Date.now(); hear(p.presence); } return; }
  if (!net.wait) return;
  const inv = ps.find(p => !p.sameTab && p.presence.g && p.presence.g.to === net.me && p.presence.g.lead); if (inv) return netStart('guest', inv, String(inv.presence.g.r).slice(0, 20));
  const q = ps.filter(p => p.kind === 'viewer' && p.presence.w && !p.presence.g).sort((a, b) => n0(a.presence.w.t, 0, 1e15) - n0(b.presence.w.t, 0, 1e15) || (a.peer < b.peer ? -1 : 1)), i = q.findIndex(p => p.sameTab), o = q[i ^ 1];
  if (i >= 0 && i % 2 === 0 && o) netStart('host', o, Math.random().toString(36).slice(2, 10));
}
function netStart(role, p, run) {
  const w = p.presence.w || {}; net.on = 1; net.role = role; net.who = p.peer; net.run = run; net.wait = 0; net.seen = Date.now(); net.off = 0; net.seq = net.done = net.hc = 0; net.cmds = []; net.t = 0; net.last = null; net.parts = Array.isArray(w.o) ? w.o.filter(k => PARTS[k]) : [];
  const hk = HEROES[w.h] ? w.h : HEROES[(p.presence.g || {}).h] ? p.presence.g.h : 'driver'; say({ w: null, g: { to: p.peer, r: run, lead: role === 'host' ? 1 : 0, h: S.hero, o: S.own.filter(k => PARTS[k]), l: S.loco, ws: S.ws } });
  if (role === 'guest') { const a = p.presence.g; RUN = { loco: LOCOS[a.l] ? a.l : 'old', ws: Object.fromEntries(Object.keys(WORKS).map(k => [k, n0((a.ws || {})[k], 0, 5)])) }; net.parts = Array.isArray(a.o) ? a.o.filter(k => PARTS[k]) : []; } else RUN = null;
  dress(); play(); makeMate(hk); toast(role === 'host' ? 'Друг у потязі! Ти машиніст: рушаєш ти' : 'Ти в потязі друга! Став прилади разом із ним', 4000); tune([523, 659, 784]);
}
function makeMate(k) { dropMate(); const h = makeHero(HEROES[k].c, k); W.s.add(h.g); const ar = one(G.cone, '#7fe3ff', [0, 2.35, 0], [.17, .3, .17], [Math.PI, 0, 0], h.g, GLOW); ar.name = 'arrow'; net.mate = { h, k, sh: blob(W.s, .5), x: LOCO - 5.6, z: .4, tx: LOCO - 5.6, tz: .4, mv: 0, face: 0, cd: 0, inv: 0, at: 0, wt: 0, work: '' }; refit(); }
function dropMate() { if (net.mate) { W.s.remove(net.mate.h.g, net.mate.sh); net.mate = null; } }
function netEnd(why) {   // друг пішов
  const wasGuest = guest(), live = mode === 'play' && g && !g.over; net.on = 0; net.role = ''; net.who = null; say({ g: null, s: null, m: null, w: null }); dropMate(); if (wasGuest) { RUN = null; if (live) { dress(); shut(); menu(); dlg(`<h2>${why || 'Друг від’єднався'}</h2><p>Потяг вів він, тому поїздка закінчилась.</p><button class="go" id="x1">Гаразд</button>`); $('x1').onclick = shut; } } else if (live) { toast((why || 'Друг від’єднався') + '. Далі їдеш сам', 4000); if (g.pickBy === 'guest') { g.pickBy = ''; stationUI(); } }
}
/* --- команди гостя --- */
function cmd(...a) { net.cmds.push([++net.seq, ...a]); net.cmds = net.cmds.slice(-12); say({ m: mine() }); }
const mine = () => ({ x: r1(g.x), z: r1(g.z), v: Math.hypot(IN.x, IN.y) > .1 ? 1 : 0, c: net.cmds, ov: g.over ? 1 : 0 });
function doCmd(a) {
  const c = g.cars.find(q => q.id === a[2]), i = a[3] ? 1 : 0; if (g.over) return;
  if (a[1] === 'horn') horn(); if (a[1] === 'skill' && g.pickBy === 'guest' && g.of.includes(a[2])) { g.pickBy = ''; shut(); takeUp(a[2]); buildUI(); }
  if (g.phase !== 'stop' || !g.build) return; if (a[1] === 'dev' && c && i < c.slots.length && DEVICES[a[4]]) buyDevice(c, i, a[4]); if (a[1] === 'up' && c && c.slots[i]) upDevice(c.slots[i]); if (a[1] === 'sell' && c && c.slots[i]) sellDevice(c, i); if (a[1] === 'wag' && WAGONS[a[2]]) buyWagon(a[2]); if (a[1] === 'pas') takeP(a[2]); if (a[1] === 'mv' && c) moveCar(c.id, a[3] > 0 ? 1 : -1); if (a[1] === 'fix') fixAll(); if (g.build) buildDraw();
}
/* --- знімок гри від ведучого --- */
const snap = () => ({ n: ++net.t, p: [r1(g.x), r1(g.z), Math.hypot(IN.x, IN.y) > .1 ? 1 : 0], ph: g.phase === 'stop' ? 1 : 0, bl: g.build ? 2 : g.pickBy ? 1 : 0, of: g.pickBy === 'guest' ? g.of : 0, k: g.risk ? 1 : 0, mu: g.mult, hp: g.hp, mx: g.max, sc: g.scrap, he: r1(g.heat), po: Math.round(g.score), di: Math.round(g.dist), le: Math.round(g.leg), st: g.st, sp: Math.round(g.sp * 100), ho: r1(g.horn), hc: net.hc, pl: W.plat.visible ? r1(W.plat.position.x) : 0, up: g.up, ki: g.kills, ov: g.over ? g.why : 0, wt: g.wait.map(packP), ri: g.ride.map(packP), ev: g.evs.map(e => [EK.indexOf(e.k), e.a, e.got || 0]), mk: g.marks.map(m => [m.id, r1(m.x), r1(m.z), r1(m.r), r1(m.T), m.k, r1(m.x0), r1(m.z0)]),
  c: g.cars.map(c => [c.id, WT.indexOf(c.type), Math.round(c.hp), c.mx, r1(c.burn), r1(c.x), ...c.slots.map(d => d ? DT.indexOf(d.t) * 10 + d.l : 0)]), z: g.zs.filter(z => z.hp > 0).map(z => [z.id, ZT.indexOf(z.t), z.car ? z.car.id : 0, r1(z.off), z.side, ZS.indexOf(z.st), r1(z.p.x), r1(z.p.y), r1(z.p.z)]) });
let sendT = 0;
function netTick(dt) {
  if (!net.on) return; const now = Date.now(); if (net.off && now - net.off > 5000) return netEnd(); if (now - net.seen > 12000) return netEnd(); if (now - net.seen > 2500) toast('Чекаю на друга…', 900);
  if ((sendT -= dt) < 0) { sendT = 1 / 18; say(guest() ? { m: mine() } : { s: snap() }); }
}
function hear(p) { if (!g) return; if (guest()) { if (p.s && p.s !== net.last) { net.last = p.s; mirror(p.s); } } else if (p.m) { const m = p.m, M = net.mate; if (!M) return; M.tx = n0(m.x, -600, 200) / 10; M.tz = n0(m.z, -11, 11) / 10; M.mv = m.v ? 1 : 0; if (Array.isArray(m.c)) m.c.forEach(a => { if (Array.isArray(a) && a[0] > net.done) { net.done = a[0]; doCmd(a); } }); } }
function mirror(s) {
  const M = net.mate; if (!M || g.over) return; if (Array.isArray(s.p)) { M.tx = n0(s.p[0], -600, 200) / 10; M.tz = n0(s.p[1], -11, 11) / 10; M.mv = s.p[2]; }
  /* етапи */
  if (s.ph && g.phase === 'ride') { arrive(); } if (!s.ph && g.phase === 'stop') { shut(); show('build', 0); show('horn', 1); show('stickz', 1); g.st = n0(s.st, 0, 999); depart(s.k ? 1 : 0); }
  g.risk = s.k ? 1 : 0; g.mult = n0(s.mu, 1, 5); g.max = n0(s.mx, 1, 20); if (n0(s.hp, 0, 20) < g.hp) { redFlash(); buzz(40); } g.hp = n0(s.hp, 0, 20); g.heat = n0(s.he, 0, 1000) / 10; g.score = n0(s.po, 0, 1e9); g.dist = n0(s.di, 0, 1e9); g.leg = n0(s.le, 0, 5000); g.st = n0(s.st, 0, 999); g.horn = n0(s.ho, 0, 300) / 10; g.kills = n0(s.ki, 0, 1e6); g.sp += (n0(s.sp, 0, 100) / 100 - g.sp) * .5; if (s.pl) { W.plat.visible = true; const x = n0(s.pl, -900, 2000) / 10; W.plat.position.x = Math.abs(x - W.plat.position.x) > 4 ? x : lerp(W.plat.position.x, x, .3); }
  Object.keys(s.up || {}).forEach(k => { if (UPS.some(u => u.id === k)) while (lvl(k) < n0(s.up[k], 0, 9)) takeUp(k); });
  /* вагони */
  let dirty = g.scrap !== s.sc; g.scrap = n0(s.sc, 0, 1e6); const ids = (Array.isArray(s.c) ? s.c : []).slice(0, 8);[...g.cars].forEach(c => { if (!ids.some(a => a[0] === c.id)) { if (g.cars.length > 1 || !ids.length) loseCar(c); dirty = 1; } });
  ids.forEach((a, i) => { let c = g.cars.find(q => q.id === a[0]); if (!c) { if (g.cars.length === 1 && !net.first) { c = g.cars[0]; c.id = a[0]; } else { c = addCar(WT[n0(a[1], 0, 2)]); c.id = a[0]; refit(); ring(V(c.x, 1, 0), '#ffd36b', 4.5); } dirty = 1; } c.mx = n0(a[3], 1, 9999); c.hp = n0(a[2], 0, c.mx); const b = n0(a[4], 0, 200) / 10; if (b && !c.burn) toast('Вагон палає! Гасіть його'); if (!b && c.burn && g.phase === 'ride') { toast('Вагон урятовано!'); quest('save'); ring(V(c.x, ROOF, 0), '#7fe3ff', 4); } c.burn = b; c.slots.forEach((d, j) => { const v = n0(a[6 + j], 0, 99), t = DT[v / 10 | 0], l = v % 10; if (!v && d) { c.g.remove(d.m); c.slots[j] = null; dirty = 1; } if (v && t && (!d || d.t !== t || d.l !== l)) { setDevice(c, j, t, clamp(l, 1, 3)); dirty = 1; } }); }); net.first = 1; if (g.cars.map(c => c.id).join() !== ids.map(a => a[0]).join()) dirty = 1; g.cars.sort((a, b) => ids.findIndex(q => q[0] === a.id) - ids.findIndex(q => q[0] === b.id));
  if (mirrorPeople(s.wt, s.ri)) dirty = 1;
  /* зомбі */
  const zs = (Array.isArray(s.z) ? s.z : []).slice(0, 60), live = new Set(zs.map(a => a[0])); g.zs.forEach(z => { if (!live.has(z.id) && z.hp > 0) { z.hp = 0; if (z.p.x > -45 && z.st !== 'out') killFx(z); W.s.remove(z.m.g); } });
  zs.forEach(a => { let z = g.zs.find(q => q.id === a[0] && q.hp > 0); const x = n0(a[6], -900, 600) / 10, y = n0(a[7], -10, 100) / 10, zz = n0(a[8], -300, 300) / 10, c = g.cars.find(q => q.id === a[2]) || g.cars[0]; if (!c) return; if (!z) { z = spawn(ZT[n0(a[1], 0, ZT.length - 1)]); z.id = a[0]; z.p.set(x, y, zz); } z.car = c; z.off = n0(a[3], -90, 90) / 10; z.side = a[4] > 0 ? 1 : -1; const st = ZS[n0(a[5], 0, ZS.length - 1)]; if (st !== z.st) { if (st === 'thrown') z.vy = 7; z.st = st; } const ex = x - z.p.x, ez = zz - z.p.z; if (Math.hypot(ex, ez) > 3) { z.p.set(x, y, zz); z.fx = null; } else z.fx = [ex * .7, (y - z.p.y) * .7, ez * .7]; });
  if (g.phase === 'ride') {   // події й червоні кола
    const ev = (Array.isArray(s.ev) ? s.ev : []).slice(0, 3); while (g.evs.length && !ev.some(a => a[1] === g.evs[0].a)) g.evs.shift(); ev.forEach(a => { const o = g.evs.find(e => e.a === a[1]); if (o) o.got = n0(a[2], 0, 65535); if (EK[a[0]] && !g.evs.some(e => e.a === a[1])) g.evs.push({ k: EK[a[0]], a: n0(a[1], 0, 1000) }); });
    (Array.isArray(s.mk) ? s.mk : []).slice(0, 20).forEach(a => { if (n0(a[0], 0, 1e6) > (g.mid2 || 0)) { g.mid2 = n0(a[0], 0, 1e6); mark(n0(a[1], -600, 200) / 10, n0(a[2], -11, 11) / 10, n0(a[3], 1, 40) / 10, n0(a[4], 2, 30) / 10, a[5] ? 1 : 0, n0(a[6], -900, 300) / 10, n0(a[7], -90, 90) / 10, a[0]); } });
  }
  if (n0(s.hc, 0, 1e6) > net.hc) { net.hc = n0(s.hc, 0, 1e6); hornFx(); }
  /* станція */
  if (s.ph && s.bl === 1 && s.of && !g.asked2) { g.asked2 = 1; const of = (Array.isArray(s.of) ? s.of : []).map(k => UPS.find(u => u.id === k)).filter(Boolean); pickUI(of, id => { shut(); cmd('skill', id); }); } if (s.ph && s.bl === 1 && !s.of) toast('Друг обирає вміння…', 700);
  if (s.ph && s.bl === 2 && !g.build) { shut(); buildUI(); } else if (g.build && dirty) buildDraw(); if (!s.ph) g.asked2 = 0;
  if (s.ov) { RUN && 0; shut(); show('build', 0); lose(String(s.ov).slice(0, 60), 1); }
}
/* --- герой друга: однаково працює на обох телефонах; урон рахує лише ведучий --- */
function stepMate(dt, run, dock) {
  const M = net.mate; if (!M) return; const H = HEROES[M.k], k = 1 - Math.exp(-dt * 11); M.x = lerp(M.x, clamp(M.tx, tail(), LOCO - 1.95), k); M.z = lerp(M.z, M.tz, k); M.cd -= dt; M.inv -= dt; M.at -= dt; M.wt -= dt; let w = '', car = null;
  if (run && g.mkick && !M.mv) w = 'plank'; else if ((run || dock) && !M.mv) { if (coalXs().some(x => Math.abs(M.x - x) < .8)) { if (g.heat < (M.work === 'coal' ? 99.5 : 93)) w = 'coal'; } else { car = g.cars.find(c => Math.abs(M.x - c.x) < .95); if (car && car.hp < car.mx - .5) w = 'fix'; } }
  if (w === 'coal') { g.heat = Math.min(100, g.heat + BAL.heatAdd * dt); if (M.wt < 0) { M.wt = .3; burst(W.s, V(M.x + .9, ROOF + .3, 0), ['#ff8a2b', '#ffd36b'], 3, 2); } } if (w === 'fix') { car.hp = Math.min(car.mx, car.hp + BAL.repair * (H.fix || 1) * 2 ** lvl('fix') * dt); if (M.wt < 0) { M.wt = .28; burst(W.s, V(M.x, ROOF + .3, M.z), '#7fe3ff', 3, 2); } } M.work = w;
  if (run && (!w || H.both || w === 'coal' && logIn(M, BAL.range + (H.range || 0))) && M.cd <= 0) { const t = fire(V(M.x, ROOF + .95, M.z), 1 + lvl('multi'), BAL.dmg * (H.dmg || 1) * 1.4 ** lvl('dmg'), BAL.range + (H.range || 0), M.k === 'sniper' ? 'snipe' : 'hero', M.h); if (t) { M.cd = 1 / (BAL.rate * (H.rate || 1) * 1.25 ** lvl('rate')); M.aim = t; M.at = .35; const a = Math.atan2(t.p.x - M.x, t.p.z - M.z); if (!w) { M.face = a; M.h.up(); } flash(muzzle(M.h, a, M.x, M.z), '#ffe2ae', .24); } }
  let f = w === 'coal' ? Math.PI / 2 : w === 'plank' ? Math.PI : w === 'fix' ? 0 : M.at > 0 && M.aim ? Math.atan2(M.aim.p.x - M.x, M.aim.p.z - M.z) : M.mv ? Math.atan2(M.tx - M.x, M.tz - M.z || .01) : M.face, d = f - M.face; d = Math.atan2(Math.sin(d), Math.cos(d)); M.face += d * Math.min(1, dt * 12);
  M.h.g.position.set(M.x, ROOF, M.z); M.h.g.rotation.y = M.face; M.h.g.visible = M.inv <= 0 || (g.t * 14 | 0) % 2 === 0; M.h.anim(g.t + 1, g.over ? 'sit' : w === 'plank' ? 'kick' : w ? 'throw' : M.mv ? 'run' : 'idle', M.mv ? .8 : 0, g.over ? 0 : M.at, w); M.sh.position.set(M.x, ROOF + .04, M.z);
}
