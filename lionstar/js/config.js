// Adresse des Matchmaking-Servers (Cloudflare Worker). Leer = „Online“ zeigt „kommt bald“.
// Nach dem Einrichten (siehe worker/ANLEITUNG.md) hier die Worker-Adresse eintragen, z. B.
// export const MATCH_URL = 'wss://lionstar-match.DEINNAME.workers.dev/match';
export const MATCH_URL = window.LS_MATCH_URL || '';
