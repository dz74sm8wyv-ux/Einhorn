// Prüft das eigene Relais (worker/src/index.js, Klasse Room). Vorher: cd worker && npx wrangler dev --port 8787
const R = 'a'.repeat(32), P = 'lionstar/v1/' + R, U = `ws://127.0.0.1:8787/relay?r=${R}`;
const open = () => new Promise((res, rej) => { const w = new WebSocket(U, { headers: { Origin: 'http://127.0.0.1:8080' } }); w.got = []; w.onmessage = e => w.got.push(e.data); w.onopen = () => res(w); w.onerror = rej; });
const sleep = ms => new Promise(r => setTimeout(r, ms));
const a = await open();
a.send(JSON.stringify({ w: { t: P + '/hp', d: '0', r: true } }));
a.send(JSON.stringify({ s: [P + '/up/+'] }));
a.send(JSON.stringify({ p: P + '/host', d: 'KEY', r: true }));
a.send(JSON.stringify({ p: 'lionstar/v1/' + 'b'.repeat(32) + '/x', d: 'evil' }));
await sleep(300);
const b = await open();
b.send(JSON.stringify({ s: [P + '/host', P + '/hp'] }));
await sleep(300);
b.send(JSON.stringify({ p: P + '/up/123', d: 'MOVE' }));
b.send('ping');
await sleep(300);
console.log('A got', a.got); console.log('B got', b.got);
a.close(); await sleep(500);
console.log('B after A drop', b.got.slice(-1));
const c = await open(); c.send(JSON.stringify({ s: [P + '/#'] })); await sleep(300); console.log('C retained', c.got);
// clean leave: no will
c.send(JSON.stringify({ w: { t: P + '/pr/c', d: '0', r: false } })); c.send(JSON.stringify({ bye: 1 })); await sleep(400);
console.log('B after clean leave', b.got.length);
b.close(); process.exit(0);
