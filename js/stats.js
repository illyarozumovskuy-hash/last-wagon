/* ===== ЦИФРИ: скільки шкоди, міцності й користі дає кожна річ. Усе береться з тих самих формул, за якими рахує гра ===== */
const zBase = (s = g.st) => (BAL.hp + BAL.hpUp * s) * BAL.hpPow ** s * BAL.late ** Math.max(0, s - BAL.lateFrom) * BAL.late2 ** Math.max(0, s - 8);   // здоров'я звичайного зомбі
const spikeL = c => Math.min(4, lvl('spike') + (c && WAGONS[c.type] && WAGONS[c.type].spike || 0));
const spikeDps = (l, s = g.st) => l * Math.max(.9 * (1 + s * .15), .13 * zBase(s));   // шкода за секунду; росте разом із зомбі, тому шипи не застарівають
const wagonHp = t => Math.round(WAGONS[t].hp * (LK().hp || 1) * (1 + .05 * wk('hull')));
const wagonNote = t => WAGONS[t].spike ? `, шипи ${n1(spikeDps(spikeL({ type: t })))} шкоди за с` : t === 'coal' ? ', вугілля можна кидати просто тут' : '';
const n1 = v => (v >= 100 ? String(Math.round(v)) : String(Math.round(v * 10) / 10)).replace('.', ','), cap = s => s[0].toUpperCase() + s.slice(1);
function devStat(t, l) { const D = DEVICES[t], k = 1.6 ** (l - 1); return { hit: D.dmg * k, dps: D.dmg * k / D.cd, r: D.range + (l - 1) * .5, heal: t === 'bot' ? D.heal * k : 0, slow: t === 'lamp' ? Math.round((1 - (.55 - (l - 1) * .07)) * 100) : 0, n: t === 'tesla' ? 2 + l : t === 'turret' ? 1 : 0 }; }
function devLine(t, l) { const q = devStat(t, l); return t === 'bot' ? `лагодить ${n1(q.heal)} за с` : t === 'lamp' ? `сповільнює на ${q.slow}%, дістає на ${n1(q.r)} м` : `${n1(q.dps)} шкоди за с${q.n > 1 ? ` кожному з ${q.n}` : q.n ? '' : ' кожному'}, дістає на ${n1(q.r)} м`; }
const devShort = (t, l) => { const q = devStat(t, l); return t === 'bot' ? `+${n1(q.heal)} за с` : t === 'lamp' ? `повільніші на ${q.slow}%` : `${n1(q.dps)} шкоди/с`; };
const heroStat = (d = lvl('dmg'), r = lvl('rate')) => { const hit = BAL.dmg * (HK().dmg || 1) * 1.4 ** d, rate = BAL.rate * (HK().rate || 1) * 1.25 ** r; return { hit, rate, dps: hit * rate, r: BAL.range + (HK().range || 0) }; };
const heatSec = l => 100 / (BAL.heatDrain * (LK().drain || 1) * (1 - .05 * wk('stove')) * .75 ** l);
function upDiff(id) {   // що саме зміниться, якщо взяти вміння зараз
  const l = lvl(id), to = (a, b) => `${n1(a)} → ${n1(b)}`;
  return { dmg: () => `Твій постріл: ${to(heroStat(l).hit, heroStat(l + 1).hit)} шкоди`, rate: () => `Пострілів за с: ${to(heroStat(0, l).rate, heroStat(0, l + 1).rate)}`, multi: () => `Цілей за раз: ${l + 1} → ${l + 2}`, legs: () => `Швидкість: ${to(BAL.walk * (HK().walk || 1) * 1.18 ** l, BAL.walk * (HK().walk || 1) * 1.18 ** (l + 1))} м за с`,
    coal: () => `Повної топки вистачає на ${Math.round(heatSec(l))} → ${Math.round(heatSec(l + 1))} с`, fix: () => `Твій ремонт: ${to(BAL.repair * (HK().fix || 1) * 2 ** l, BAL.repair * (HK().fix || 1) * 2 ** (l + 1))} за с`, spike: () => `Кожному: ${to(l ? spikeDps(l) : 0, spikeDps(l + 1))} шкоди за с`,
    chain: () => `Ще цілей: ${l} → ${l + 1}, по ${Math.round(CHAIN * 100)}% шкоди`, horn: () => `Гудок раз на ${to(BAL.horn * .82 ** l, BAL.horn * .82 ** (l + 1))} с`, heart: () => `Сердець: ${g.max} → ${g.max + 1}` }[id]();
}
/* хто скільки шкоди завдав за поїздку */
const DMG = { hero: 'Ти', mate: 'Друг', help: 'Помічники', turret: 'Турелі', flame: 'Вогнемети', tesla: 'Котушки', gun: 'Гармати', bot: 'Ремонтник зі струмом', spike: 'Шипи', chain: 'Електротрос', horn: 'Гудок', dragon: 'Вогонь Дракона', beam: 'Балки в тунелі' };
function dmgList() { const a = Object.entries(g.dm || {}).filter(([k, v]) => DMG[k] && v > 0).sort((x, y) => y[1] - x[1]), s = a.reduce((q, x) => q + x[1], 0) || 1; return a.map(([k, v]) => ({ k, n: k === 'mate' && g.mn ? g.mn : DMG[k], v, p: v / s * 100 })); }
const pc = p => p < 1 ? 'менше 1%' : Math.round(p) + '%';
const topDmg = () => { const l = dmgList().slice(0, 4); return l.length ? `<p class="mv">Шкода: ${l.map(q => `${esc(q.k === 'hero' || q.k === 'mate' ? q.n : q.n.toLowerCase().replace('дракона', 'Дракона'))} ${pc(q.p)}`).join(', ')}</p>` : ''; };
function numsUI(back) {
  const H = heroStat(), L = dmgList(), hp = zBase() * (net.on ? BAL.duoHp : 1), row = (...a) => `<tr>${a.map((x, i) => `<t${i ? 'd' : 'h'}>${x}</t${i ? 'd' : 'h'}>`).join('')}</tr>`, head = (...a) => `<tr class="h">${a.map(x => `<td>${x}</td>`).join('')}</tr>`;
  const sp = lvl('spike'), zn = { walk: 'Звичайний', fast: 'Прудкий', jump: 'Стрибунець', fat: 'Товстун', iron: 'У латах' };
  dlg(`<div class="sh"><h2>Цифри</h2><button class="go" id="y1">Готово</button></div><div class="nums">
  <section><h3>Хто скільки шкоди завдав</h3>${L.length ? `<ul class="bars">${L.map(q => `<li><span>${esc(q.n)}</span><i><u style="width:${Math.max(1, q.p)}%"></u></i><b>${pc(q.p)}</b></li>`).join('')}</ul>` : '<p class="mv">З’явиться, щойно почнеш стріляти.</p>'}</section>
  <section><h3>Ти: ${HK().n.toLowerCase()}</h3><p class="mv">${n1(H.hit)} шкоди за постріл, ${n1(H.rate)} пострілів за с. Разом ${n1(H.dps)} за с${lvl('multi') ? ` кожній із ${1 + lvl('multi')} цілей` : ''}, дістаєш на ${n1(H.r)} м.</p></section>
  <section><h3>Прилади, шкода за секунду</h3><table>${head('', 'Рівень 1', 'Рівень 2', 'Рівень 3', 'Б’є')}${Object.keys(DEVICES).map(t => { const q = [1, 2, 3].map(l => devStat(t, l)), f = x => t === 'bot' ? `+${n1(x.heal)}` : t === 'lamp' ? `−${x.slow}%` : n1(x.dps); return row(DEVICES[t].n, ...q.map(f), t === 'bot' ? 'лагодить вагон' : t === 'lamp' ? 'сповільнює всіх' : t === 'turret' ? 'одного' : t === 'tesla' ? '3, 4 або 5' : t === 'gun' ? 'усіх у вибуху' : 'усіх поруч'); }).join('')}</table></section>
  <section><h3>Вагони</h3><table>${head('', 'Міцність', 'Шипи', 'Прилади', 'Люди')}${Object.entries(WAGONS).map(([t, w]) => row(w.n, wagonHp(t), spikeL({ type: t }) ? n1(spikeDps(spikeL({ type: t }))) + ' за с' : 'немає', w.slots, w.seats)).join('')}</table><p class="mv">Шипи ранять кожного, хто вчепився у вагон. ${sp ? '' : 'Їх дає вміння «Шипи на бортах», а в броньованого вони свої. '}Звичайного зомбі шипи ${Math.max(1, sp)} рівня вбивають десь за ${Math.round(hp / spikeDps(Math.max(1, sp)))} с.</p></section>
  <section><h3>Зомбі ${g.st ? `після станції ${g.st}` : 'на початку'}</h3><table>${head('', 'Здоров’я', 'Гризе вагон', 'Твоїх пострілів')}${Object.entries(zn).filter(([t]) => ZOMBIES[t].from <= g.st).map(([t, n]) => { const z = ZOMBIES[t], h = z.hp * hp; return row(n, n1(h), z.bite ? n1(z.bite * BAL.bitePow ** g.st) + ' за с' : 'б’є тебе', Math.ceil(h / H.hit)); }).join('')}</table></section></div>`);
  $('y1').onclick = back; $('dlg').scrollTop = 0;
}
