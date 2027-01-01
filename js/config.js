/* ===== ОСТАННІЙ ВАГОН: усі числа балансу тут ===== */
const BAL = {
  hearts: 5, duoHearts: 4, revive: 3, reviveHp: 2,       // удвох у кожного свої серця; скільки секунд піднімати друга
  walk: 7.2, range: 9, dmg: 1, rate: 3.4,       // герой
  ram: 6,                                                 // за скільки секунд паровоз сам розтрощить колоду
  heatDrain: 2.5, heatAdd: 24, repair: 13,                 // топка й ремонт
  final: 10,                                               // після цієї станції чекає останній бос
  station: 1000, meters: 25,                               // метрів між станціями, метрів за секунду на повному ходу
  maxWagons: 6, duoMany: 1.5, duoHp: 1.32, start: 45, horn: 18, burn: 8, saveAt: .35,        // скільки секунд горить зламаний вагон і до якого рівня його треба полагодити
  riskMany: 1.4, riskHp: 1.25, riskPay: 1.15, mult: 1.5, multStep: .25, multMax: 3,                               // множник очок: небезпечна колія x1.5, далі +0.25 за кожну поспіль
  fare: 9, farePts: 55, hire: 45, hireUp: 30, helpHalf: .5, helpHp: 3, helpDmg: .5, helpUp: 1.13, helpRate: 1.6, helpBoost: 1.3, helpFix: 5, helpCoal: 12,   // пасажири й помічники
  spawn: .42, spawnUp: .15, hp: 2.6, hpUp: .7, hpPow: 1.15, bitePow: 1.07, late: 1.06, lateFrom: 4, late2: 1.1, snowDrain: 1.4, stormVis: .32,             // зомбі: скільки за секунду та наскільки живучі
};
const ZOMBIES = {
  walk:  { pay: 3, hp: 1,   sp: 5.2, bite: 3.4, k: 1,    c: '#7fb069', from: 0 },
  fast:  { pay: 3, hp: .6,  sp: 9,   bite: 2.6, k: .85,  c: '#b6d94c', from: 1 },
  jump:  { pay: 4, hp: .9,  sp: 6,   bite: 0,   k: .95,  c: '#c26bb0', from: 1 },   // залазить на дах і йде на героя
  fat:   { pay: 9, hp: 4.5, sp: 3.8, bite: 9,   k: 1.55, c: '#5f8f7a', from: 2 },
  iron:  { pay: 7, hp: 2.3, sp: 4.8, bite: 5,   k: 1.08, c: '#93a86a', from: 4 },   // у відрі й латах
  log:   { pay: 6, hp: 3.2, sp: 0, bite: 0,    k: 1,    c: '#a07048', from: 99 },   // колода на колії в лісі
  /* боси: щотретя станція, порядок щоразу інший */
  boss:  { pay: 60, hp: 7,   sp: 5, bite: 4.5, k: 3.1, c: '#8a5a9e', from: 99, boss: 1, n: 'Велетень', say: 'Ззаду велетень! Бережи останній вагон' },
  toss:  { pay: 60, hp: 5.5, sp: 5, bite: 0,   k: 2.5, c: '#6f8f5a', from: 99, boss: 1, n: 'Каменяр', say: 'Каменяр! Тікай із червоних кіл' },
  slam:  { pay: 60, hp: 6.5, sp: 5, bite: 0,   k: 1.9, c: '#c2663f', from: 99, boss: 1, n: 'Стрибун', say: 'Стрибун лізе на дах! Не стій у колі' },
  hook:  { pay: 60, hp: 6.5, sp: 5, bite: 3,   k: 2.4, c: '#4f8794', from: 99, boss: 1, n: 'Якір', say: 'Ззаду Якір! Не дай йому зачепитись' },
  /* частини останнього боса: катапульта на даху й паща-топка. boss: 2, бо по черзі зі звичайними не виходять */
  kcat:  { pay: 90, hp: 4.5,  sp: 0, bite: 0, k: 1.5, c: '#8a5a44', from: 99, boss: 2, n: 'Катапульта' },
  king:  { pay: 300, hp: 7.5, sp: 0, bite: 0, k: 1.9, c: '#ff8a2b', from: 99, boss: 2, n: 'Пожирач' },
};
/* Події в дорозі: len — довжина в метрах */
const EVENTS = {
  tunnel: { len: 260, say: 'Тунель! Ухиляйся від балок і лови ящики' },
  raid:   { len: 330, say: 'Чужий потяг! Стань біля трапа, щоб скинути його' },
  final:  { len: 300, say: 'Це Пожирач, останній бос! Збий катапульту в нього на даху' },
};
const BIOMES = [
  { n: 'Нічний ліс', tip: 'на колії лежать колоди',   top: '#16264f', bot: '#4b7f8c', ground: '#2f5d50', light: '#cfe0ff' },
  { n: 'Мертве місто', tip: 'зомбі стрибають із дахів', top: '#241a45', bot: '#a8577a', ground: '#4a4560', light: '#ffd9e6' },
  { n: 'Світанкова пустеля', tip: 'налітають піщані бурі', top: '#5a5aa8', bot: '#ffb27a', ground: '#c98a5a', light: '#ffe6c4' },
  { n: 'Снігові гори', tip: 'топка холоне швидше', top: '#1d3b66', bot: '#a9d3e6', ground: '#b7cddd', light: '#eef7ff' },
];
/* Покращення на станції. max — скільки разів можна взяти */
const UPS = [
  { id: 'dmg',   n: 'Важкі кулі',      d: 'Шкода +40%', max: 6 },
  { id: 'rate',  n: 'Швидкий затвор',  d: 'Стріляєш на 25% частіше', max: 6 },
  { id: 'multi', n: 'Подвійний ствол', d: 'Ще одна куля в іншого зомбі', max: 3 },
  { id: 'legs',  n: 'Прудкі ноги',     d: 'Бігаєш на 18% швидше', max: 3 },
  { id: 'coal',  n: 'Добре вугілля',   d: 'Топка холоне на 25% повільніше', max: 3 },
  { id: 'fix',   n: 'Великий молоток', d: 'Ремонт удвічі швидший, усі вагони +30', max: 2 },
  { id: 'spike', n: 'Шипи на бортах',  d: 'Ранять усіх, хто чіпляється до вагонів', max: 3 },
  { id: 'chain', n: 'Електротрос',     d: 'Блискавка перескакує на сусіднього зомбі. Кожен рівень додає ще одного', max: 3 },
  { id: 'horn',  n: 'Гучний гудок',    d: 'Гудок готовий на 18% швидше', max: 3 },
  { id: 'heart', n: 'Аптечка',         d: 'Зайве серце і повне лікування', max: 3 },
];
/* ===== ВАГОНИ: slots — місця під прилади ===== */
const WAGONS = {
  pass:  { n: 'Звичайний', d: '2 прилади, 2 пасажири',         price: 70,  hp: 100, slots: 2, seats: 2 },
  armor: { n: 'Броньований', d: '2 прилади, 1 пасажир, власні шипи', price: 120, hp: 230, slots: 2, seats: 1, spike: 1 },
  coal:  { n: 'Вугільний', d: '2 прилади, 2 пасажири, своя купа вугілля', price: 90, hp: 100, slots: 2, seats: 2, sx: [-2.45, 2.25], fx: -.95, kx: .75 },   // sx: місця приладів, fx: круг ремонту, kx: круг вугілля
};
const wagonPrice = (t, n) => WAGONS[t].price + 35 * (n - 1);
/* ===== ПРИЛАДИ на дах: рівні 1–3, кожен рівень x1.6 сили ===== */
const DEVICES = {
  turret: { n: 'Турель',     d: 'стріляє далеко, по одному',      price: 40, range: 8.5, dmg: .85, cd: .5 },
  flame:  { n: 'Вогнемет',   d: 'палить усіх поруч',               price: 55, range: 4.4, dmg: .5,  cd: .22 },
  tesla:  { n: 'Котушка',    d: 'струм б’є одразу трьох',          price: 70, range: 6.5, dmg: 1.5, cd: 1.5 },
  gun:    { n: 'Гармата',    d: 'повільна, вибух б’є натовп',       price: 80, range: 11, dmg: 3.4, cd: 2.3 },
  bot:    { n: 'Ремонтник',  d: 'сам потроху лагодить свій вагон', price: 65, range: 1, dmg: 0,   cd: 1, heal: 2 },
  lamp:   { n: 'Прожектор',  d: 'сліпить: зомбі вдвічі повільніші', price: 35, range: 5.5, dmg: 0,   cd: 1 },
};
const upPrice = d => Math.round(DEVICES[d.t].price * (.7 + d.l * .5));
/* ===== ДЕПО: відкривається назавжди за гайки ===== */
const LOCOS = {
  old:    { n: 'Стара Зозуля', d: 'надійна, без фокусів', price: 0, c: ['#2f4858', '#f0503c', '#ffc53d'] },
  bull:   { n: 'Бульдог',      d: 'усі вагони на 30% міцніші', price: 140, hp: 1.3, c: ['#5b6b3a', '#8a9a4a', '#e8dfb0'] },
  arrow:  { n: 'Стріла',       d: 'на 20% швидший хід і очки, але топка жере більше', price: 260, sp: 1.2, drain: 1.15, c: ['#2b5fa8', '#e9f1ff', '#7fe3ff'] },
  dragon: { n: 'Дракон',       d: 'голова сама палить усіх зомбі у вогняному колі біля паровоза й першого вагона', price: 420, fire: 1, range: 9.5, c: ['#7a2438', '#2b1730', '#ff8a2b'] },
  gold:   { n: 'Золотий експрес', d: 'за перемогу над Пожирачем: вагони на 20% міцніші, хід на 10% швидший', price: 0, win: 1, hp: 1.2, sp: 1.1, c: ['#d99a1c', '#b3202f', '#fff3c4'] },
};
const HEROES = {
  driver: { n: 'Машиніст',  d: 'усього потроху', price: 0, c: ['#f0503c', '#ffc53d'] },
  mech:   { n: 'Механік',   d: 'лагодить удвічі швидше', price: 110, fix: 2, c: ['#2f7fb8', '#ff9a3d'] },
  sniper: { n: 'Снайперка', d: 'б’є далі й на 70% сильніше, але рідше', price: 210, range: 3.5, dmg: 1.7, rate: .72, c: ['#3f7a4a', '#d8e36a'] },
  circus: { n: 'Циркач',    d: 'бігає на 20% швидше й стріляє навіть за роботою', price: 330, walk: 1.2, both: 1, c: ['#8a3fa8', '#7fe3ff'] },
};
const PARTS = { tesla: 70, gun: 160, bot: 230 };      // прилади, які треба відкрити; решта доступні одразу
const WORKS = {
  scrap: { n: 'Запас брухту',  d: '+8 брухту на старті',   base: 35, max: 5 },
  hull:  { n: 'Міцні вагони',  d: '+5% міцності',           base: 45, max: 5 },
  stove: { n: 'Добра піч',     d: 'топка холоне на 5% повільніше', base: 40, max: 5 },
  roll:  { n: 'Ще один вибір', d: 'раз на станцію можна поміняти вміння', base: 150, max: 1 },
};
const workPrice = k => Math.round(WORKS[k].base * (1 + .8 * (S.ws[k] || 0)));
const ICON = {
  gun: '<path d="M3 15l12-8 3 4-12 8zM5 17a4 4 0 1 0 6 1z"/>', bot: '<path d="M11 2h2v3h5v9H6V5h5zM8 8v3h2V8zM14 8v3h2V8zM4 16h16v5H4z" fill-rule="evenodd"/>',
  dmg: '<path d="M9 21V9c0-3 1-5 3-7 2 2 3 4 3 7v12z"/>', rate: '<path d="M3 5l8 7-8 7zM12 5l8 7-8 7z"/>', multi: '<path d="M5 21V9l2-4 2 4v12zM15 21V9l2-4 2 4v12z"/>', legs: '<path d="M5 4h6v9l9 3v4H5z"/>', coal: '<path d="M4 15l3-7 6-3 6 4 1 7-5 4H8z"/>', fix: '<path d="M4 4h12v6H4zM9 10h3v12H9z"/>', turret: '<path d="M4 20h16v-4H4zM8 15V9h7v6zM15 10h7v3h-7z"/>', spike: '<path d="M2 20l4-14 4 14zM9 20l4-14 4 14zM16 20l3-10 3 10z"/>', chain: '<path d="M2 12h5l3-6 4 12 3-6h5" fill="none" stroke="currentColor" stroke-width="3" stroke-linejoin="round"/>', horn: '<path d="M3 9h5l9-5v16l-9-5H3zM19 8c2 2 2 6 0 8"/>', heart: '<path d="M12 21C4 15 2 11 2 8a5 5 0 0 1 10-2 5 5 0 0 1 10 2c0 3-2 7-10 13z"/>', flame: '<path d="M13 2c1 5 7 7 7 13a8 8 0 0 1-16 0c0-4 3-5 4-9 2 1 3 2 3 4 2-2 2-5 2-8z"/>', tesla: '<path d="M13 2L4 14h6l-1 8 9-12h-6z"/>', lamp: '<path d="M3 8h8v8H3zM11 9l10-5v16l-10-5z"/>', wagon: '<path d="M3 5h18v11H3z"/><circle cx="7" cy="18" r="3"/><circle cx="17" cy="18" r="3"/>',
};
const rnd = (a, b) => a + Math.random() * (b - a), pick = a => a[Math.random() * a.length | 0];
const SAVE = 'last-wagon-v3'; let S = { best: 0, runs: [], snd: 1, nuts: -1, loco: 'old', hero: 'driver', own: ['old', 'driver'], ws: {} };
try { S = { ...S, ...JSON.parse(localStorage.getItem(SAVE) || '{}') }; } catch (e) {}
if (S.nuts < 0) S.nuts = Math.floor(S.best / 80);      // за рекорд, поставлений до появи депо
/* Рейтинг один на всіх: сам (можна з помічниками) чи вдвох. log: p очки, d удвох, h з помічником, st станція */
const cleanName = s => Array.from(String(s || '').replace(/[\u0000-\u001f<>&"`\u200b-\u200f\u202a-\u202e]/g, '').replace(/\s+/g, ' ').trim()).slice(0, 12).join(''), esc = s => String(s).replace(/[&<>"]/g, c => `&#${c.charCodeAt(0)};`);   // ім'я: до 12 знаків, без розмітки
S.name = cleanName(S.name);
const TOP = 10, okLog = l => (Array.isArray(l) ? l : []).filter(r => r && r.p > 0 && r.p < 1e9).map(r => ({ p: Math.round(r.p), d: r.d ? 1 : 0, h: r.h ? 1 : 0, st: r.st > 0 && r.st < 1e4 ? Math.round(r.st) : 0, n: cleanName(r.n), m: cleanName(r.m), w: r.w ? 1 : 0 })).sort((a, b) => b.p - a.p).slice(0, TOP);
const logOld = o => { const l = okLog([...(o.log || (o.runs || []).map(p => ({ p }))), ...(o.best2 > 0 ? [{ p: o.best2, d: 1 }] : [])]); if (o.best > 0 && !l.some(r => r.p === o.best)) l.unshift({ p: o.best, d: 0, h: 0, st: 0 }); return okLog(l); };
S.log = logOld(S); S.best = Math.max(S.best || 0, S.best2 || 0); delete S.best2;
const addRun = r => { const old = S.best || 0; r = okLog([r])[0]; S.best = Math.max(old, r ? r.p : 0); if (!r) return { rec: false, at: 0 }; S.log = okLog([...(S.log || []), r]); return { rec: r.p > old, at: S.log.findIndex(q => q.p === r.p && q.d === r.d) + 1 }; };
if (!LOCOS[S.loco]) S.loco = 'old'; if (!HEROES[S.hero]) S.hero = 'driver';
const SET0 = { mus: .5, sfx: .8, vib: 1, shake: 1, left: 0, gfx: 'auto', ui: 'm' }; { const old = S.set; S.set = { ...SET0, ...(old || {}) }; if (!old && S.snd === 0) S.set.mus = S.set.sfx = 0; ['mus', 'sfx'].forEach(k => S.set[k] = Math.min(1, Math.max(0, +S.set[k] || 0))); }
const buzz = p => { if (S.set.vib && navigator.vibrate) try { navigator.vibrate(p); } catch (e) {} };
if (!['s', 'm', 'l'].includes(S.set.ui)) S.set.ui = 'm';
const TRY = { loco: '', hero: '', ws: '', part: '' };   // що зараз лише роздивляємось, без покупки
let RUN = null;       // у чужому потязі діє паровоз і майстерня друга
const nutsFor = m => Math.max(5, Math.floor(m / 80)), wk = k => (RUN ? RUN.ws : S.ws)[k] || 0, LK = () => LOCOS[RUN ? RUN.loco : TRY.loco || S.loco], HK = () => HEROES[TRY.hero || S.hero], hasPart = k => !PARTS[k] || S.own.includes(k) || (net.on && net.parts.includes(k));
const put = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
/* ===== РЕЖИМ РОЗРОБНИКА: окреме збереження, де все відкрито. Рекорди й гайки гравця не змінюються ===== */
let DEV = false, MAIN = null; const DV = { god: 0 };
const save = () => { if (!DEV) return put(SAVE, S); S.nuts = 99999; put(SAVE + '-dev', { loco: S.loco, hero: S.hero, ws: S.ws }); put(SAVE, MAIN); };
const devKey = s => { s = s.toLowerCase().replace(/[^a-z0-9]/g, ''); let h = 5381; for (let i = 0; i < 30000; i++) for (let j = 0; j < s.length; j++) h = (Math.imul(h, 33) ^ s.charCodeAt(j) ^ (i & 255)) >>> 0; return h === 784771845; };
function devSet(on) {
  if (on === DEV) return; DV.god = 0; if (!on) { DEV = false; S = MAIN; MAIN = null; S.dev = 0; return save(); }
  let d = {}; try { d = JSON.parse(localStorage.getItem(SAVE + '-dev') || '{}') || {}; } catch (e) {} MAIN = S; MAIN.dev = 1; DEV = true;
  S = { best: 0, runs: [], log: [], nuts: 99999, own: [...Object.keys(LOCOS), ...Object.keys(HEROES), ...Object.keys(PARTS)], loco: LOCOS[d.loco] ? d.loco : MAIN.loco, hero: HEROES[d.hero] ? d.hero : MAIN.hero, ws: d.ws || {}, set: MAIN.set }; save();
}
let ac; function beep(f, d = .12, type = 'sine', v = .12, to) { if (!S.set.sfx || !audio()) return; try { const o = ac.createOscillator(), g = ac.createGain(), n = ac.currentTime; o.type = type; o.frequency.setValueAtTime(f, n); if (to) o.frequency.exponentialRampToValueAtTime(to, n + d); g.gain.setValueAtTime(v, n); g.gain.exponentialRampToValueAtTime(.001, n + d); o.connect(g).connect(mus.sfx); o.start(); o.stop(n + d); } catch (e) {} }
const tune = a => a.forEach((f, i) => setTimeout(() => beep(f, .2, 'triangle', .14), i * 110));
if (S.dev) devSet(true);
