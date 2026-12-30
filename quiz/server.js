// Server del quiz: serve le pagine e gestisce in tempo reale stato, timer e punteggi.
// Le risposte corrette restano qui: ai telefoni arrivano solo a domanda chiusa.
const http = require('http'), fs = require('fs'), path = require('path');
const { WebSocketServer } = require('ws'), QR = require('qrcode');
const PORT = process.env.PORT || 3000, HOST_KEY = process.env.HOST_KEY || '';
const ROOT = path.join(__dirname, 'public'), CFG = process.env.CONTENUTI || path.join(__dirname, 'contenuti', 'contenuti.json');
const MIME = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.jpg': 'image/jpeg', '.png': 'image/png', '.woff2': 'font/woff2', '.ttf': 'font/ttf', '.otf': 'font/otf' };
let C, S;
function reset() { C = JSON.parse(fs.readFileSync(CFG, 'utf8')); clearTimeout(S && S.timer); S = { phase: 'lobby', i: -1, endsAt: 0, timer: null, players: new Map() }; }
reset();
const N = () => C.domande.length;

const server = http.createServer(async (req, res) => {
  const u = new URL(req.url, 'http://x');
  if (u.pathname === '/') { res.writeHead(302, { Location: '/play' }); return res.end(); }
  if (u.pathname === '/qr.svg') {
    const base = process.env.PUBLIC_URL || `${req.headers['x-forwarded-proto'] || 'http'}://${req.headers.host}`;
    res.writeHead(200, { 'Content-Type': 'image/svg+xml' });
    return res.end(await QR.toString(base.replace(/\/$/, '') + '/play', { type: 'svg', margin: 1, color: { dark: '#2b1d14', light: '#0000' } }));
  }
  const f = { '/host': 'host.html', '/play': 'play.html' }[u.pathname] || u.pathname.slice(1);
  const file = path.join(ROOT, f);
  if (!file.startsWith(ROOT) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) { res.writeHead(404); return res.end('Non trovato'); }
  res.writeHead(200, { 'Content-Type': MIME[path.extname(file)] || 'application/octet-stream' });
  fs.createReadStream(file).pipe(res);
});

const wss = new WebSocketServer({ server });
const send = (ws, o) => ws.readyState === 1 && ws.send(JSON.stringify(o));
const score = p => { const c = p.ans.filter((a, i) => a === C.domande[i].corretta).length; return { c, w: N() - c, win: c >= C.soglia }; };

function snap(role, p) {
  const d = C.domande[S.i], list = [...S.players.values()];
  const o = { t: 'state', phase: S.phase, i: S.i, n: N(), endsAt: S.endsAt, dur: C.tempi.secondiDomanda, now: Date.now(), total: list.length };
  if (d && (S.phase === 'q' || S.phase === 'reveal')) {
    o.q = { testo: d.testo, opzioni: d.opzioni };
    o.answered = list.filter(x => x.ans[S.i] != null).length;
    if (S.phase === 'reveal') { o.corretta = d.corretta; o.spiegazione = d.spiegazione || ''; }
  }
  if (role === 'host') {
    if (S.phase === 'lobby') o.nick = list.map(x => x.nick);
    if (S.phase === 'final') o.salvati = list.filter(x => score(x).win).length;
  } else if (p) {
    o.nick = p.nick; o.mine = S.i >= 0 ? p.ans[S.i] : null;
    if (S.phase === 'final') o.final = score(p);
  }
  return o;
}
function push(only) { // aggiorna host e/o telefoni
  for (const ws of wss.clients) {
    if (!ws.role || (only && ws.role !== only)) continue;
    send(ws, snap(ws.role, ws.role === 'player' ? S.players.get(ws.token) : null));
  }
}
function next() {
  if (++S.i >= N()) { S.phase = 'final'; S.endsAt = 0; return push(); }
  S.phase = 'q'; S.endsAt = Date.now() + C.tempi.secondiDomanda * 1000; push();
  S.timer = setTimeout(close, C.tempi.secondiDomanda * 1000);
}
function close() { clearTimeout(S.timer); S.phase = 'reveal'; S.endsAt = Date.now() + C.tempi.secondiEsito * 1000; push(); S.timer = setTimeout(next, C.tempi.secondiEsito * 1000); }

wss.on('connection', ws => {
  send(ws, { t: 'cfg', titolo: C.titolo, sottotitolo: C.sottotitolo, n: N(), finali: C.finali, esito: C.mostraEsitoSulTelefono, soglia: C.soglia, testoTel: !!C.testoAlternativeSuTelefono, suoni: C.suoni !== false });
  ws.on('message', raw => {
    let m; try { m = JSON.parse(raw); } catch { return; }
    if (m.t === 'host') { if (HOST_KEY && m.key !== HOST_KEY) return send(ws, { t: 'denied' }); ws.role = 'host'; return send(ws, snap('host')); }
    if (m.t === 'join') {
      const nick = String(m.nick || '').trim().slice(0, 16), token = String(m.token || '').slice(0, 40);
      let p = S.players.get(token);
      if (!p) {
        if (S.phase !== 'lobby') return send(ws, { t: 'late' });
        if (!nick) return;
        p = { nick, ans: Array(N()).fill(null) }; S.players.set(token, p);
      }
      ws.role = 'player'; ws.token = token; send(ws, snap('player', p)); return push('host');
    }
    if (ws.role === 'host') {
      if (m.t === 'start' && S.phase === 'lobby' && S.players.size) next();
      if (m.t === 'reset') { reset(); for (const c of wss.clients) if (c.role === 'player') { send(c, { t: 'reset' }); c.role = null; } push('host'); }
    } else if (ws.role === 'player' && m.t === 'ans') {
      const p = S.players.get(ws.token);
      if (p && S.phase === 'q' && m.i === S.i && Date.now() <= S.endsAt && p.ans[S.i] === null && [0, 1, 2, 3].includes(m.k)) {
        p.ans[S.i] = m.k; send(ws, snap('player', p)); push('host');
        if (C.tempi.chiudiSeTuttiHannoRisposto && [...S.players.values()].every(x => x.ans[S.i] !== null)) close();
      }
    }
  });
  ws.on('close', () => ws.role === 'player' && push('host'));
});
server.listen(PORT, () => console.log(`Quiz attivo: host http://localhost:${PORT}/host  |  telefoni http://<indirizzo>:${PORT}/play`));
