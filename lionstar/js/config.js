// Adresse des eigenen Lionstar-Servers (Cloudflare Worker), ohne Pfad. Leer = noch nicht eingerichtet:
// dann zeigt „Online“ „kommt bald“, und Spiele mit Freunden laufen über die öffentlichen MQTT-Server.
// Nach dem Einrichten (siehe worker/ANLEITUNG.md) hier eintragen, z. B.
// const SERVER = 'wss://lionstar-match.DEINNAME.workers.dev';
// Tests (TS_BROKERS gesetzt) laufen über lokale Server, nicht über den echten.
const SERVER = window.LS_SERVER ?? (window.TS_BROKERS ? '' : 'wss://lionstar-match.goldenclawgames.workers.dev');
// Online-Suche nach fremden Mitspielern
export const MATCH_URL = window.LS_MATCH_URL || (SERVER ? SERVER + '/match' : '');
// Spielnachrichten über das eigene Relais (Datenschutz: Vertrag mit Cloudflare statt öffentlicher Server)
export const RELAY_URL = window.LS_RELAY_URL || (SERVER ? SERVER + '/relay' : '');
// Anbieter für Impressum und Kontakt (Inhaber). Leer = „Angaben folgen“. Vor dem Store-Start ausfüllen.
export const OWNER = window.LS_OWNER || { name: 'Florestan Leander Schirbel – Golden Claw Games', street: 'Waldstraße 25a', city: '04571 Rötha', email: 'kontakt@goldenclawgames.de', phone: '' };
