/* Зв'язок телефон-телефон (WebRTC). PeerJS лише знайомить гравців, далі дані йдуть напряму. Поводиться як «кімната» Claude.
   Господар натискає «Грати вдвох» і дістає посилання з кодом, друг його відкриває. Працює з будь-якого звичайного сайту й у додатку */
function peerRoom() {
  const ABC = 'abcdefghjkmnpqrstuvwxyz23456789', rnd6 = () => Array.from(crypto.getRandomValues(new Uint8Array(7)), b => ABC[b % ABC.length]).join(''), PRE = 'last-wagon-', me = 'p' + rnd6() + rnd6();
  const P = new Map(), L = []; let pres = {}, seq = 0, dirty = 0, last = 0, joined = new Set([me]), updated = new Set(), left = [], peer = null, conn = null, other = '', oseq = -1, code = '', join = (location.search.match(/[?&]duo=([a-z0-9]{7})(&|$)/) || [])[1] || '', again = 0, tries = 0, heard = 0, rel = [], relT = 0; const OPT = window.PEER_OPTS || { config: { iceServers: [{ urls: ['stun:stun.l.google.com:19302', 'stun:stun.cloudflare.com:3478'] }] } };
  const mk = (id, p) => ({ peer: id, sameTab: id === me, isMe: id === me, kind: 'viewer', presence: p && typeof p === 'object' ? p : {} }); P.set(me, mk(me, {}));
  const status = t => { link.state = t; here(); }, gone = () => { if (other && P.has(other)) { left.push(P.get(other)); P.delete(other); } other = ''; };
  const wire = c => {
    if (conn && conn !== c) { const o = conn; conn = null; o.close(); gone(); } conn = c;
    const up = () => { oseq = -1; dirty = 1; tries = 0; heard = Date.now(); if (join) status(''); }; c.open ? up() : c.on('open', up);
    c.on('data', m => { if (c !== conn || !m || typeof m !== 'object' || typeof m.i !== 'string' || !/^p[a-z0-9]{14}$/.test(m.i) || !(m.n > oseq || m.i !== other)) return; heard = Date.now(); if (m.i !== other) { gone(); other = m.i; joined.add(other); } else updated.add(other); oseq = m.n; P.set(other, mk(other, m.p)); });
    const end = () => { if (c !== conn) return; conn = null; gone(); if (join) retry(); }; c.on('close', end); c.on('error', end);
  };
  /* запасний канал: поводиться як звичайне з'єднання, тож решта гри різниці не бачить */
  const via = r => { const h = {}, c = { rel: r, open: false, slow: 70, on: (e, f) => { h[e] = f; }, send: o => r.send(o), close: () => { if (c.dead) return; c.dead = 1; c.open = false; if (h.close) h.close(); }, dataChannel: { get bufferedAmount() { return r.wait; } }, got: m => { if (c.dead) return; if (!c.open) { c.open = true; if (h.open) h.open(); } if (h.data) h.data(m); } }; return c; };
  const relays = () => { rel.forEach(r => r.stop()); const id = join || code; rel = RELAYS.map(u => { const r = relay(u, `last-wagon/${id}/${join ? 'g' : 'h'}`, `last-wagon/${id}/${join ? 'h' : 'g'}`, {
    up: () => { if (!join) { link.url = here0() + '?duo=' + code; status(''); } },
    msg: m => { if (conn && conn.rel === r) return conn.got(m); if (join || !m || typeof m.i !== 'string' || (conn && conn.open && Date.now() - heard < 4000)) return; const c = via(r); wire(c); c.got(m); } }); return r; }); };
  const here0 = () => location.origin + location.pathname.replace(/index\.html$/, '');
  const byRelay = () => { const l = rel.filter(r => r.ok); if (!l.length) return false; const c = via(l[relT++ % l.length]); wire(c); clearTimeout(again); again = setTimeout(() => { if (conn === c && !c.open) { conn = null; c.close(); retry(); } }, 6000); return true; };
  const retry = () => { clearTimeout(again); again = setTimeout(dial, Math.min(5000, 1000 + 500 * tries++)); status(tries > 6 ? 'Поки не з’єднує. Хай господар тримає гру відкритою; спробуй інший інтернет: Wi-Fi замість мобільного' : 'З’єднуюся з другом…'); };
  const dial = () => { if (conn && conn.open) return; if (tries > 0 && tries % 3 && byRelay()) return; if (!peer || peer.destroyed) return start(); if (peer.disconnected) { peer.reconnect(); return retry(); } if (!peer.open) return retry(); const c = peer.connect(PRE + join, { serialization: 'json', reliable: false }); if (!c) return retry(); wire(c); clearTimeout(again); again = setTimeout(() => { if (conn === c && !c.open) { conn = null; c.close(); retry(); } }, 4500); };
  const start = () => {
    if (!join && !code) { code = rnd6(); relays(); } if (join && !rel.length) { relays(); clearTimeout(again); again = setTimeout(() => { if (!conn) retry(); }, 5000); } peer = join ? new Peer(OPT) : new Peer(PRE + code, OPT); const p = peer;
    p.on('open', () => { if (p !== peer) return; if (join) dial(); else { link.url = here0() + '?duo=' + code; status(''); } });
    p.on('connection', c => { if (join || (conn && conn.open && Date.now() - heard < 4000)) return c.on('open', () => c.close()); wire(c); });
    p.on('disconnected', () => { if (p === peer && !p.destroyed) setTimeout(() => { if (p === peer && p.disconnected && !p.destroyed) p.reconnect(); }, 1500); });
    p.on('error', e => { if (p !== peer) return; if (e.type === 'peer-unavailable') { conn = null; return retry(); } if (e.type === 'unavailable-id') { code = ''; link.url = ''; p.destroy(); return start(); } if (['network', 'server-error', 'socket-error', 'socket-closed'].includes(e.type)) { if ((!conn || !conn.open) && !rel.some(r => r.ok)) status('Немає зв’язку із сервером знайомств. Перевір інтернет…'); if (p.destroyed) setTimeout(start, 3000); } });
  };
  document.addEventListener('visibilitychange', () => { if (document.hidden || !peer) return; dirty = 1; if (peer.destroyed) start(); else if (peer.disconnected) peer.reconnect(); });
  setInterval(() => { const now = Date.now(); if (conn && conn.rel && !conn.open && now - last > 400) { conn.send({ i: me, n: ++seq, p: pres }); last = now; } if (conn && conn.open) { if ((dirty && now - last >= (conn.slow || 0) || now - last > 1000) && (conn.dataChannel ? conn.dataChannel.bufferedAmount : 0) < 6000) { conn.send({ i: me, n: ++seq, p: pres }); dirty = 0; last = now; } if (other && now - heard > 9000) { const c = conn; conn = null; c.close(); gone(); if (join) retry(); } } }, 33);
  setInterval(() => { if (!joined.size && !updated.size && !left.length) return; const g = s => [...s].map(k => P.get(k)).filter(Boolean), c = { peers: [...P.values()], joined: g(joined), updated: g(updated), left }; joined = new Set(); updated = new Set(); left = []; L.forEach(f => f(c)); }, 16);
  link.guest = !!join; if (join) link.state = 'З’єднуюся з другом…';
  return { begin: () => { if (!peer) start(); }, peers: () => [...P.values()], onPeers: f => { L.push(f); joined = new Set(P.keys()); }, presence: async p => { pres = { ...pres, ...p }; Object.keys(pres).forEach(k => pres[k] === null && delete pres[k]); P.set(me, mk(me, pres)); updated.add(me); dirty = 1; } };
}
