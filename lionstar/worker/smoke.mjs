// Prüft den echten Lionstar-Server nach dem Installieren: Erreichbarkeit, Online-Suche und Relais.
//   node worker/smoke.mjs wss://lionstar-match.NAME.workers.dev
const BASE = (process.argv[2] || '').replace(/\/$/, ''), ORIGIN = 'https://dz74sm8wyv-ux.github.io';
if (!BASE) { console.log('Adresse fehlt'); process.exit(1); }
const sleep = ms => new Promise(r => setTimeout(r, ms));
const open = url => new Promise((res, rej) => { const w = new WebSocket(url, { headers: { Origin: ORIGIN } }); w.got = []; w.onmessage = e => w.got.push(String(e.data)); w.onopen = () => res(w); w.onerror = e => rej(new Error('Verbindung fehlgeschlagen: ' + url)); setTimeout(() => rej(new Error('Zeitüberschreitung: ' + url)), 15000); });
const ok = [], bad = [];
const check = (name, cond, info = '') => (cond ? ok : bad).push(name + (info ? ' (' + info + ')' : ''));

const h = await fetch(BASE.replace(/^ws/, 'http') + '/health').then(r => r.text()).catch(e => 'ERR ' + e.message);
check('Server erreichbar', h === 'ok', h);
const f = await fetch(BASE.replace(/^ws/, 'http') + '/match', { headers: { Origin: 'https://evil.example' } }).then(r => r.status).catch(() => 0);
check('Fremde Seiten abgewiesen', f === 403, 'Status ' + f);

// Online-Suche: zwei Spieler für einen 2er-Tisch
const q = `mode=normal&size=2&v=smoke${Date.now() % 100000}`;
const m1 = await open(`${BASE}/match?${q}&name=Test1`), m2 = await open(`${BASE}/match?${q}&name=Test2`);
await sleep(2500);
const mt = [m1, m2].map(w => w.got.map(x => JSON.parse(x)).find(m => m.k === 'match'));
check('Online-Suche bringt zwei Spieler zusammen', mt[0] && mt[1] && mt[0].code === mt[1].code && (!!mt[0].host) !== (!!mt[1].host), JSON.stringify(mt));
check('Server vergibt die Namen', mt[0]?.players?.every(n => /^(Löwe|Lion|León|Aslan) [1-9][0-9]{2}$/.test(n)), JSON.stringify(mt[0]?.players));
m1.close(); m2.close();

// Relais: gespeicherte Nachricht, Weiterleitung, Trennung der Räume
const R = [...crypto.getRandomValues(new Uint8Array(16))].map(b => b.toString(16).padStart(2, '0')).join(''), P = 'lionstar/v1/' + R;
const a = await open(`${BASE}/relay?r=${R}`);
a.send(JSON.stringify({ s: [P + '/up/+'] }));
a.send(JSON.stringify({ p: P + '/host', d: 'KEY', r: true }));
a.send(JSON.stringify({ p: 'lionstar/v1/' + 'b'.repeat(32) + '/x', d: 'evil' }));
await sleep(800);
const b = await open(`${BASE}/relay?r=${R}`);
b.send(JSON.stringify({ s: [P + '/host'] }));
await sleep(800);
b.send(JSON.stringify({ p: P + '/up/1', d: 'MOVE' }));
await sleep(1200);
check('Relais: gespeicherte Nachricht kommt an', b.got.some(x => x.includes('KEY')), JSON.stringify(b.got));
check('Relais: Spielzug wird weitergeleitet', a.got.some(x => x.includes('MOVE')), JSON.stringify(a.got));
check('Relais: fremder Raum gesperrt', !b.got.some(x => x.includes('evil')) && !a.got.some(x => x.includes('evil')));
a.send(JSON.stringify({ p: P + '/host', d: '', r: true })); await sleep(300);
a.close(); b.close();

console.log('Bestanden:\n  ' + ok.join('\n  '));
if (bad.length) { console.log('FEHLER:\n  ' + bad.join('\n  ')); process.exit(1); }
console.log('Alles in Ordnung.'); process.exit(0);
