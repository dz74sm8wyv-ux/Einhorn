# Tiefstapler

Privates Online-Kartenspiel für 2–5 Freunde als installierbare Web-App (PWA).
Reine statische Seite – kein eigener Server: Wer einen Raum erstellt, ist Gastgeber;
die anderen verbinden sich per 5-stelligem Raumcode direkt (WebRTC über den öffentlichen PeerJS-Vermittler).

- `js/engine.js` – Spielregeln, Wertung, Spielende (läuft beim Gastgeber)
- `js/net.js` – Räume, Beitritt, Wiederverbinden
- `js/app.js` – Oberfläche
- `test/engine.test.mjs` – Regeltests (`node test/engine.test.mjs`)
- `test/e2e.mjs` – 3-Spieler-Browsertest (braucht lokalen PeerJS-Server und Playwright)

Hinweis: Der Gastgeber muss die App geöffnet lassen, solange gespielt wird. Der Spielstand
wird beim Gastgeber gespeichert; nach Neuladen „Spiel als Gastgeber fortsetzen“ wählen.
