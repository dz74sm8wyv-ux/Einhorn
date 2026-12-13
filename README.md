# Tiefstapler

Privates Online-Kartenspiel für 2–5 Freunde als installierbare Web-App (PWA).
Reine statische Seite – kein eigener Server: Wer einen Raum erstellt, ist Gastgeber;
die anderen treten per 5-stelligem Raumcode bei. Die Nachrichten laufen über zwei öffentliche
MQTT-Broker (HiveMQ, EMQX) gleichzeitig – funktioniert damit in jedem Netz (WLAN, Mobilfunk).

Sicherheit: Jeder Spieler hat ein eigenes Schlüsselpaar (ECDH P-256); alle Nachrichten zwischen
Gastgeber und Spieler sind mit AES-256-GCM Ende-zu-Ende verschlüsselt. Broker und Mitspieler
sehen keine verdeckten Karten. Aktionen tragen einen Zähler (kein Wiederabspielen), alle Eingaben
werden beim Gastgeber geprüft, Namen werden escaped, und eine Content-Security-Policy blockiert
fremde Skripte.

- `js/engine.js` – Spielregeln, Wertung, Spielende (läuft beim Gastgeber)
- `js/net.js` – Räume, Beitritt, Wiederverbinden
- `js/app.js` – Oberfläche
- `test/engine.test.mjs` – Regeltests (`node test/engine.test.mjs`)
- `test/e2e.mjs` – 3-Spieler-Browsertest (braucht lokale MQTT-Broker und Playwright)

Hinweis: Der Gastgeber muss die App geöffnet lassen, solange gespielt wird. Der Spielstand
wird beim Gastgeber gespeichert; nach Neuladen „Spiel als Gastgeber fortsetzen“ wählen.
