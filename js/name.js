/* ===== ІМ'Я ГРАВЦЯ: для рекордів і щоб друг бачив, хто поруч ===== */
const nameBtn = () => { $('bname').textContent = S.name ? `Грає ${S.name}` : 'Вписати ім’я'; $('bname').hidden = DEV; };
function nameUI(next) {
  dlg(`<h2>Хто грає?</h2><p>Ім’я буде біля рекордів, а вдвох друг побачить його над твоїм героєм.</p><form id="fn"><input id="nm" type="text" maxlength="12" value="${esc(S.name || '')}" placeholder="Ім’я, до 12 літер" aria-label="Ім’я гравця" autocomplete="off" spellcheck="false"><div class="two"><button class="go">Готово</button><button type="button" id="x1">${S.name ? 'Назад' : 'Пізніше'}</button></div></form>`);
  const e = $('nm'), go = () => { S.nq = 1; save(); shut(); next(); }; e.onkeydown = q => q.stopPropagation(); if (!TOUCH) { e.focus(); e.select(); }
  $('x1').onclick = go; $('fn').onsubmit = q => { q.preventDefault(); S.name = cleanName(e.value); e.blur(); go(); };
}
const askName = next => S.name || S.nq || DEV ? next() : nameUI(next);   // питаємо один раз, далі кнопка в меню
function nameTag(par, t) {
  const c = document.createElement('canvas'), x = c.getContext('2d'), F = '800 44px Nunito, sans-serif'; x.font = F; const w = Math.ceil(x.measureText(t).width) + 36; c.width = w; c.height = 64; x.font = F; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#3a1f3dd9'; x.beginPath(); x.moveTo(20, 2); x.arcTo(w, 2, w, 62, 20); x.arcTo(w, 62, 0, 62, 20); x.arcTo(0, 62, 0, 2, 20); x.arcTo(0, 2, w, 2, 20); x.fill(); x.fillStyle = '#fff8ec'; x.fillText(t, w / 2, 34);
  const m = new T.Sprite(new T.SpriteMaterial({ map: new T.CanvasTexture(c), depthWrite: false, depthTest: false, fog: false, toneMapped: false })); m.scale.set(.52 * w / 64, .52, 1); m.position.y = 2.92; m.renderOrder = 9; m.name = 'tag'; par.add(m); return m;
}
