# Online-Matchmaking einrichten (einmalig, ca. 10 Minuten)

Der Server hat zwei Aufgaben: Er sucht Mitspieler zusammen (Raumcode) und leitet ab dann auch
alle Spielnachrichten weiter (eigenes Relais statt öffentlicher MQTT-Server). Die Nachrichten sind
Ende-zu-Ende verschlüsselt; der Server sieht keine Karten.

1. Kostenloses Konto anlegen: https://dash.cloudflare.com/sign-up
2. Im Dashboard unter **Workers & Pages** einmal „Workers“ öffnen, damit die Adresse
   `DEINNAME.workers.dev` angelegt wird (Name frei wählbar).
3. **API-Token**: Profil (oben rechts) → *API Tokens* → *Create Token* → Vorlage
   **„Edit Cloudflare Workers“** → *Continue* → *Create Token*. Token kopieren.
4. **Account-ID**: steht im Dashboard rechts unter *Account ID* (Workers-Übersicht).
5. Im GitHub-Repo **Lionstar** → *Settings* → *Secrets and variables* → *Actions* →
   *New repository secret*:
   - `CLOUDFLARE_API_TOKEN` = Token aus Schritt 3
   - `CLOUDFLARE_ACCOUNT_ID` = ID aus Schritt 4
6. Repo → *Actions* → „Matchmaking-Server (Cloudflare)“ → *Run workflow*.
   Danach läuft der Server unter `https://lionstar-match.DEINNAME.workers.dev`.
7. Claude die Adresse schicken – dann wird der „Online“-Knopf freigeschaltet und das Relais
   eingeschaltet (`js/config.js`, `SERVER = 'wss://lionstar-match.DEINNAME.workers.dev'`).
8. Datenschutz: Cloudflares Auftragsverarbeitungsvertrag (https://www.cloudflare.com/dpa/) gilt für
   Kunden mit dem Self-Serve-Vertrag; als Nachweis das PDF herunterladen und aufbewahren.

Kosten: Der Free-Plan reicht für den Start (Durable Objects mit SQLite sind dort enthalten,
WebSockets schlafen zwischen Nachrichten und kosten dann nichts). Wird es viel, kostet
Workers Paid 5 $ im Monat.
