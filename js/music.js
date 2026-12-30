/* ===== МУЗИКА ===== Власна мелодія, грає просто з коду: ре мінор, перестук коліс, контрабас, гітарний «пум-па» й акордеон.
   Чотири настрої: меню, станція, дорога, велетень. Змінюються на межі такту */
const NOTE = m => 440 * 2 ** ((m - 69) / 12), CH = { Dm: [50, 62, 65, 69], Gm: [43, 62, 67, 70], Bb: [46, 62, 65, 70], A7: [45, 61, 64, 67], F: [41, 60, 65, 69], C: [48, 60, 64, 67] };
const PA = [['Dm', [74, 0, 77, 76, 74, 0, 69, 0]], ['Dm', [74, 0, 77, 81, 0, 79, 77, 0]], ['Gm', [79, 0, 82, 81, 79, 0, 74, 0]], ['Dm', [77, 0, 76, 74, 0, 0, 0, 0]], ['Bb', [82, 0, 81, 79, 77, 0, 74, 0]], ['Gm', [79, 0, 77, 76, 74, 0, 70, 0]], ['A7', [73, 0, 76, 79, 0, 77, 76, 0]], ['Dm', [74, 0, 0, 0, -1, 0, 0, 0]]];
const PB = [['F', [81, 0, 0, 77, 81, 0, 84, 0]], ['C', [79, 0, 0, 76, 79, 0, 84, 0]], ['Gm', [82, 0, 81, 79, 0, 74, 79, 0]], ['Dm', [81, 0, 0, 0, 77, 0, 0, 0]], ['Bb', [82, 0, 86, 0, 82, 0, 77, 0]], ['Gm', [79, 0, 82, 0, 79, 0, 74, 0]], ['A7', [81, 0, 79, 0, 76, 0, 73, 0]], ['A7', [76, 0, 0, 0, 69, 0, 0, 0]]];
const SONG = [...PA, ...PA, ...PB, ...PA], MOOD = { menu: { bpm: 96, lead: .8, pum: .7, bass: .8, chug: .35, kick: 0, sn: 0 }, dock: { bpm: 96, lead: 0, pum: .75, bass: .8, chug: 0, kick: 0, sn: 0, arp: 1 }, ride: { bpm: 128, lead: 1, pum: 1, bass: 1, chug: 1, kick: .7, sn: .7 }, boss: { bpm: 146, lead: 1, pum: 1, bass: 1.1, chug: 1, kick: 1, sn: 1, low: 1, dbl: 1 } };
const nz = new WeakMap(); function noiseBuf(c) { if (!nz.has(c)) { const b = c.createBuffer(1, c.sampleRate * .3, c.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; nz.set(c, b); } return nz.get(c); }
function voice(c, out, type, f, t, d, v, cut, det = 0, atk = .008) { const o = c.createOscillator(), a = c.createGain(), l = c.createBiquadFilter(); o.type = type; o.frequency.value = f; o.detune.value = det; l.type = 'lowpass'; l.frequency.value = cut; a.gain.setValueAtTime(0, t); a.gain.linearRampToValueAtTime(v, t + atk); a.gain.setValueAtTime(v, t + Math.max(atk, d * .55)); a.gain.exponentialRampToValueAtTime(.0008, t + d); o.connect(l).connect(a).connect(out); o.start(t); o.stop(t + d + .02); }
function hiss(c, out, t, d, v, type, f) { const s = c.createBufferSource(), l = c.createBiquadFilter(), a = c.createGain(); s.buffer = noiseBuf(c); l.type = type; l.frequency.value = f; a.gain.setValueAtTime(v, t); a.gain.exponentialRampToValueAtTime(.0008, t + d); s.connect(l).connect(a).connect(out); s.start(t, Math.random() * .1, d + .02); }
/* один такт: повертає його тривалість */
function playBar(c, out, t, mood, n) {
  const M = MOOD[mood], [ch, mel] = SONG[n % SONG.length], C = CH[ch], q = 60 / M.bpm, e = q / 2, quiet = mood === 'ride' && (n % 32 >> 3) === 1;   // другий куплет у дорозі тихіший
  for (let i = 0; i < 4; i++) {
    if (i % 2 === 0 || M.dbl) voice(c, out, 'triangle', NOTE(i % 4 === 2 ? C[0] + (ch === 'C' ? -5 : 7) - (C[0] > 47 ? 12 : 0) : C[0]), t + i * q, q * .85, .2 * M.bass, 700);
    if (i % 2 || mood === 'boss') C.slice(1).forEach((m, k) => voice(c, out, 'sawtooth', NOTE(m), t + i * q + k * .006, .11, .034 * M.pum, 1500));
    if (M.kick && i % 2 === 0 || M.dbl) { const o = c.createOscillator(), a = c.createGain(), T0 = t + i * q; o.frequency.setValueAtTime(120, T0); o.frequency.exponentialRampToValueAtTime(42, T0 + .11); a.gain.setValueAtTime(.24 * M.kick, T0); a.gain.exponentialRampToValueAtTime(.0008, T0 + .16); o.connect(a).connect(out); o.start(T0); o.stop(T0 + .18); }
    if (M.sn && i % 2) hiss(c, out, t + i * q, .09, .07 * M.sn, 'highpass', 1800);
  }
  if (M.chug) for (let i = 0; i < 16; i++) { const v = [1, .25, .55, .7][i % 4]; hiss(c, out, t + i * q / 4, .035, .05 * v * M.chug, 'bandpass', i % 8 < 4 ? 3400 : 2700); }   // перестук коліс
  if (M.arp) for (let i = 0; i < 8; i++) voice(c, out, 'triangle', NOTE(C[1 + [0, 1, 2, 1][i % 4]] + (i > 3 ? 12 : 0)), t + i * e, e * 1.6, .055, 2200);
  if (M.lead) mel.forEach((m, i) => {
    if (m <= 0) return; let d = 1; while (i + d < 8 && mel[i + d] === 0) d++; const L = d * e * .96, f = NOTE(m - (M.low ? 12 : 0)), v = .05 * M.lead * (quiet ? .45 : 1);
    if (mood === 'menu') { voice(c, out, 'triangle', f, t + i * e, L, v * 1.7, 2600, 0, .02); } else { voice(c, out, 'square', f, t + i * e, L, v * .62, M.low ? 1500 : 2300, -7, .02); voice(c, out, 'sawtooth', f, t + i * e, L, v * .62, M.low ? 1500 : 2300, 7, .02); if (M.low) voice(c, out, 'square', f * 2, t + i * e, L * .6, v * .3, 2600); }
  });
  return 4 * q;
}
const mus = { next: 0, n: 0, mood: '', g: null, sfx: null };
/* звук вмикається після першого дотику: так вимагають браузери */
function audio() {
  if (!ac) { try { ac = new (window.AudioContext || webkitAudioContext)(); } catch (e) { return null; } }
  if (!mus.g) { const k = ac.createDynamicsCompressor(); k.threshold.value = -10; k.ratio.value = 5; k.connect(ac.destination); mus.g = ac.createGain(); mus.sfx = ac.createGain(); mus.g.connect(k); mus.sfx.connect(k); mus.g.gain.value = 0; vol(); }
  if (ac.state === 'suspended' && !document.hidden) ac.resume(); return ac;
}
function vol() { if (!mus.g) return; const t = ac.currentTime, duck = g && g.over ? .35 : 1; mus.g.gain.setTargetAtTime(S.set.mus ** 1.5 * 3.2 * duck, t, .12); mus.sfx.gain.setTargetAtTime(S.set.sfx ** 1.5 * 1.4, t, .03); }
const moodNow = () => mode !== 'play' ? 'menu' : g.phase === 'stop' && !g.over ? 'dock' : g.zs.some(z => z.t === 'boss' && z.hp > 0 && z.st !== 'out') ? 'boss' : 'ride';
setInterval(() => { if (!mus.g || ac.state !== 'running' || !g) return; if (!S.set.mus) { mus.next = 0; return; } const t = ac.currentTime; if (mus.next < t) mus.next = t + .08; if (mus.next - t < .3) { const m = moodNow(); if (m !== mus.mood) { if (mus.mood && m !== 'dock') mus.n -= mus.n % 8; mus.mood = m; } mus.next += playBar(ac, mus.g, mus.next, m, mus.n++); vol(); } }, 70);
['pointerdown', 'keydown', 'touchend'].forEach(e => addEventListener(e, () => audio(), { passive: true }));
