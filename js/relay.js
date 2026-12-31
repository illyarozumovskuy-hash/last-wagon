/* Запасний канал, коли телефони не бачать одне одного напряму (мобільний інтернет, різні мережі).
   Маленький клієнт MQTT поверх WebSocket: обидва гравці заходять на той самий відкритий сервер і говорять у «темі» з кодом гри.
   Це безкоштовні тестові сервери. Для Play Market потрібен свій. */
const RELAYS = window.RELAYS || ['wss://broker.hivemq.com:8884/mqtt', 'wss://broker.emqx.io:8084/mqtt'];
function relay(url, sub, pub, on) {   // on.up() — готово, on.msg(об'єкт)
  const E = new TextEncoder(), D = new TextDecoder(); let ws = null, ok = false, dead = false, buf = new Uint8Array(0), ping = 0, again = 0;
  const str = s => { const b = E.encode(s); return [b.length >> 8, b.length & 255, ...b]; }, pack = (h, a, b) => { const l = a.length + (b ? b.length : 0), o = [h]; let n = l; do { let q = n % 128; n = n / 128 | 0; if (n) q |= 128; o.push(q); } while (n); const r = new Uint8Array(o.length + l); r.set(o); r.set(a, o.length); if (b) r.set(b, o.length + a.length); return r; };
  const raw = u => { if (ws && ws.readyState === 1) ws.send(u); };
  const eat = () => {
    for (;;) {
      if (buf.length < 2) return; let n = 0, m = 1, i = 1; for (;; i++) { if (i >= buf.length) return; n += (buf[i] & 127) * m; m *= 128; if (!(buf[i] & 128)) break; if (i > 4) return ws.close(); } i++; if (n > 60000) return ws.close(); if (buf.length < i + n) return; const t = buf[0] >> 4, b = buf.slice(i, i + n); buf = buf.slice(i + n);
      if (t === 2) { if (b[1]) return ws.close(); raw(pack(0x82, [0, 1, ...str(sub), 0])); }
      if (t === 9) { ok = true; on.up(); }
      if (t === 3) { const l = b[0] << 8 | b[1]; try { on.msg(JSON.parse(D.decode(b.subarray(2 + l)))); } catch (e) {} }
    }
  };
  const open = () => {
    if (dead) return; try { ws = new WebSocket(url, 'mqtt'); } catch (e) { return; } ws.binaryType = 'arraybuffer'; buf = new Uint8Array(0);
    ws.onopen = () => raw(pack(0x10, [...str('MQTT'), 4, 2, 0, 40, ...str('lw' + Math.random().toString(36).slice(2, 12))])); ws.onmessage = e => { const a = new Uint8Array(e.data), n = new Uint8Array(buf.length + a.length); n.set(buf); n.set(a, buf.length); buf = n; eat(); };
    ws.onclose = () => { ok = false; clearTimeout(again); if (!dead) again = setTimeout(open, 3000); };
  };
  open(); ping = setInterval(() => raw(new Uint8Array([0xc0, 0])), 20000);
  return { get ok() { return ok; }, get wait() { return ws ? ws.bufferedAmount : 0; }, send: o => { if (ok) raw(pack(0x30, str(pub), E.encode(JSON.stringify(o)))); }, stop: () => { dead = true; clearInterval(ping); clearTimeout(again); if (ws) ws.close(); } };
}
