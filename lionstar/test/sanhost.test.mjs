// Gäste vertrauen dem Gastgeber nicht blind: HTML in Zahlen- oder Textfeldern wird entschärft
globalThis.localStorage ??= { getItem: () => null, setItem() {}, removeItem() {} };
globalThis.window ??= globalThis;
const { sanHost } = await import('../js/net.js');
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('FEHLER:', m); } };
const evil = { k: 'state', lobby: { opts: { nights: '<meta http-equiv="refresh" content="0;url=https://evil.example">', timer: 30, evening: NaN }, players: [{ name: 'Ann"><img src=x onerror=alert(1)>' }] },
  view: { players: [{ total: '<b>x</b>', stars: Infinity }], log: [['{n} zieht', { n: "<script>" }]] }, __proto__: { polluted: 1 } };
const s = sanHost(JSON.parse(JSON.stringify(evil)));
const flat = JSON.stringify(s);
ok(!/[<>"'`]/.test(flat.replace(/\\"/g, '').replace(/"/g, '')), 'keine HTML-Zeichen mehr: ' + flat);
ok(s.lobby.opts.timer === 30, 'Zahlen bleiben');
ok(s.lobby.opts.evening === null || s.lobby.opts.evening === 0, 'NaN wird nicht durchgelassen');
ok(sanHost({ s: Infinity }).s === 0, 'Infinity wird 0');
ok(!({}).polluted, 'kein Prototyp-Eingriff');
let deep = {}; let cur = deep; for (let i = 0; i < 40; i++) { cur.a = {}; cur = cur.a; }
ok(JSON.stringify(sanHost(deep)).length < 200, 'Tiefe begrenzt');
console.log(bad ? `${bad} Fehler` : 'sanHost: alles entschärft');
process.exit(bad ? 1 : 0);
