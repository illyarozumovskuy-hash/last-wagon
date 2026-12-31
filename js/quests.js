/* ===== ЗАВДАННЯ НА ПОЇЗДКУ =====
   Три цілі одночасно. Поступ рахується за одну поїздку; виконане дає гайки й міняється на нове з наступної поїздки. */
const QUESTS = {
  kill:  { t: n => `Здолай зомбі: ${n}`, v: [60, 130, 240] },
  plank: { t: n => `Скинь трапів: ${n}`, v: [2, 4, 7] },
  pass:  { t: n => `Довези пасажирів: ${n}`, v: [2, 5, 9] },
  box:   { t: n => `Злови ящиків у тунелі: ${n}`, v: [3, 6, 10] },
  beam:  { t: n => `Збий балкою зомбі: ${n}`, v: [1, 3, 6] },
  clean: { t: n => n > 1 ? `Тунелів чи чужих потягів без подряпини: ${n}` : 'Пройди тунель чи чужий потяг без подряпини', v: [1, 2, 3] },
  st:    { t: n => `Доїдь до станції ${n}`, v: [3, 6, 9] },
  boss:  { t: n => `Переможи босів: ${n}`, v: [1, 2, 3] },
  risk:  { t: n => `Рушай небезпечною колією: ${n}`, v: [1, 3, 5] },
  score: { t: n => `Набери очок: ${num(n)}`, v: [2500, 6000, 12000] },
  cars:  { t: n => `Збери вагонів: ${n}`, v: [3, 4, 6] },
  top:   { t: n => `Приладів третього рівня: ${n}`, v: [1, 3, 5] },
  combo: { t: n => `Збери комбінацій приладів: ${n}`, v: [1, 2, 3] },
  save:  { t: n => `Врятуй палаючих вагонів: ${n}`, v: [1, 2, 3] },
  log:   { t: n => `Розбий колод на колії: ${n}`, v: [1, 3, 5] },
}, QPAY = [20, 40, 70], QK = Object.keys(QUESTS);
const okQ = q => q && QUESTS[q.k] && q.l >= 0 && q.l < 3, needQ = q => QUESTS[q.k].v[q.l], doneN = () => S.qn > 0 ? S.qn : 0;
function newQ() { const n = doneN(), l = n < 3 ? 0 : n < 10 ? (Math.random() < .5 ? 0 : 1) : (Math.random() < .45 ? 1 : 2), had = S.q.map(q => q.k), free = QK.filter(k => !had.includes(k) && k !== S.ql); return { k: pick(free), l }; }
function fillQ() { if (!Array.isArray(S.q)) S.q = []; S.q = S.q.filter(q => okQ(q) && !q.ok).slice(0, 3); while (S.q.length < 3) S.q.push(newQ()); }
function questRun() { if (DEV) return; fillQ(); save(); g.qp = {}; }
/* q: додати n; set: значення вже пораховане */
function quest(k, n = 1, set = 0) {
  if (DEV || mode !== 'play' || !g || !g.qp || g.over && k !== 'score' || !S.q) return; const old = g.qp[k] || 0, v = set ? Math.max(old, n) : old + n; if (v === old) return; g.qp[k] = v;
  const q = S.q.find(o => o.k === k && !o.ok); if (!q) return; const m = needQ(q);
  if (v >= m) { q.ok = 1; const p = QPAY[q.l]; S.nuts += p; S.qn = doneN() + 1; S.ql = q.k; g.qnuts = (g.qnuts || 0) + p; save(); tune([523, 659, 784, 1047]); questChip([q], 4200); }
  else if (!set || k === 'st') questChip([q], 2200); else if (old < m / 2 && v >= m / 2) questChip([q], 2200);
}
const questTick = () => { quest('kill', g.kills, 1); quest('score', Math.floor(g.score), 1); quest('cars', g.cars.length, 1); quest('combo', g.cars.filter(c => c.ck).length, 1); quest('top', g.cars.reduce((a, c) => a + c.slots.filter(d => d && d.l > 2).length, 0), 1); };
const qNow = q => q.ok ? needQ(q) : Math.min(needQ(q), g && g.qp && mode === 'play' ? g.qp[q.k] || 0 : 0);
const qRow = (q, i, sw) => `<li class="${q.ok ? 'ok' : ''}"><i style="width:${qNow(q) / needQ(q) * 100}%"></i><span>${QUESTS[q.k].t(needQ(q))}</span><b>${q.ok ? 'Готово' : needQ(q) > 1 && mode === 'play' ? `${num(qNow(q))} з ${num(needQ(q))}` : ''}</b><em>${nutI}${QPAY[q.l]}</em>${sw && !q.ok ? `<button data-q="${i}">Замінити</button>` : ''}</li>`;
const questList = c => !DEV && S.q && S.q.length ? `<ul class="qs ${c || ''}">${S.q.map(q => qRow(q)).join('')}</ul>` : '';
let qT; function questChip(l, ms) { const e = $('qz'); e.innerHTML = `<ul class="qs">${l.map(q => qRow(q)).join('')}</ul>`; show('qz', 1); clearTimeout(qT); qT = setTimeout(() => show('qz', 0), ms); }
function questUI() {
  fillQ(); save(); const sw = !S.qw; dlg(`<div class="sh"><h2>Завдання</h2><button class="go" id="x1">Готово</button></div><ul class="qs big">${S.q.map((q, i) => qRow(q, i, sw)).join('')}</ul><p class="mv">Кожне треба виконати за одну поїздку. ${sw ? 'Одне можна замінити, далі заміна з’явиться після поїздки.' : 'Замінити ще одне можна буде після поїздки.'}</p>`);
  $('x1').onclick = () => { shut(); questBtn(); }; $('box').querySelectorAll('[data-q]').forEach(b => b.onclick = () => { const i = +b.dataset.q; S.ql = S.q[i].k; S.q[i] = newQ(); S.qw = 1; save(); beep(600, .1, 'triangle', .1, 820); questUI(); });
}
function questBtn() { show('bq', mode === 'menu' && !DEV); }
