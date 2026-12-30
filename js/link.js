/* Зв'язок без Claude: коли гра запущена з комп'ютера (START.bat). Поводиться так само, як «кімната» Claude */
const link = { url: '', wifi: 0, state: '' }, atHome = () => /^(localhost|127\.0\.0\.1)$/.test(location.hostname), hosting = () => !window.claude && (window.NET === 'peer' ? !link.guest : atHome());
function linkRoom() {
  if (window.claude) return null; if (window.NET === 'peer') return peerRoom(); if (!/^http/.test(location.protocol)) return null;
  const me = Array.from(crypto.getRandomValues(new Uint8Array(10)), b => (b % 36).toString(36)).join(''), P = new Map(), L = []; let ws, pres = {}, dirty = 0, wait = 500, joined = new Set([me]), updated = new Set(), left = [], beat = 0, fly = 0, dead = 0; const born = Date.now();
  const mk = (id, p) => ({ peer: id, sameTab: id === me, isMe: id === me, kind: 'viewer', presence: p && typeof p === 'object' ? p : {} }); P.set(me, mk(me, {}));
  const open = () => {
    ws = new WebSocket(location.origin.replace(/^http/, 'ws') + '/link'); ws.onopen = () => { wait = 500; fly = 0; ws.send(JSON.stringify({ t: 'hi', id: me, born, p: pres })); };
    ws.onmessage = e => { let m; try { m = JSON.parse(e.data); } catch (x) { return; } if (m.t === 'url') { link.url = /^(http:\/\/[0-9.]+:\d+|https:\/\/[a-z0-9.-]+\.(trycloudflare\.com|lhr\.[a-z]+))$/.test(m.url) ? m.url : ''; link.wifi = m.wifi ? 1 : 0; link.state = String(m.state || ''); here(); } if (m.t === 'k') fly = Math.max(0, fly - 1); if (m.t === 'old') { dead = 1; dlg('<h2>Гра відкрита в іншій вкладці</h2><p>Цю можна закрити.</p>'); } if (m.t === 'p') ws.send('{"t":"a"}'); if (m.t === 'p' && typeof m.id === 'string' && m.id !== me) { (P.has(m.id) ? updated : joined).add(m.id); P.set(m.id, mk(m.id, m.p)); } if (m.t === 'bye' && P.has(m.id) && m.id !== me) { left.push(P.get(m.id)); P.delete(m.id); } };
    ws.onclose = () => { [...P.keys()].forEach(k => { if (k !== me) { left.push(P.get(k)); P.delete(k); } }); if (dead) return; setTimeout(open, wait); wait = Math.min(4000, wait * 1.6); };
  }; open();
  setInterval(() => { if (ws.readyState === 1 && (dirty || Date.now() - beat > 15000) && ws.bufferedAmount < 20000 && !(dirty && fly >= 4)) { if (dirty) fly++; ws.send(dirty ? JSON.stringify({ t: 'p', p: pres }) : '{}'); dirty = 0; beat = Date.now(); } }, 33);
  setInterval(() => { if (!joined.size && !updated.size && !left.length) return; const g = s => [...s].map(k => P.get(k)).filter(Boolean), c = { peers: [...P.values()], joined: g(joined), updated: g(updated), left }; joined = new Set(); updated = new Set(); left = []; L.forEach(f => f(c)); }, 16);
  return { peers: () => [...P.values()], onPeers: f => { L.push(f); joined = new Set(P.keys()); }, presence: async p => { pres = { ...pres, ...p }; Object.keys(pres).forEach(k => pres[k] === null && delete pres[k]); P.set(me, mk(me, pres)); updated.add(me); dirty = 1; } };
}
