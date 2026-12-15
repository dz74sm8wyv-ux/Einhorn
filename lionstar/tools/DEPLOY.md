# Lionstar veröffentlichen (eigene Adresse)

Gilt erst nach Florestans „Start“. Bis dahin liegt Lionstar nur im Ordner `lionstar/` auf dem Entwicklungszweig.
Das Einhorn-Spiel (`dz74sm8wyv-ux/tiefstapler`, Branch `main`) wird dabei **nicht** verändert.

## Ziel
- Repo: `dz74sm8wyv-ux/lionstar` (Name entspricht der späteren App im App Store)
- Adresse: https://dz74sm8wyv-ux.github.io/lionstar/
- Zweck: finaler Test mit Freunden vor dem App Store, nicht öffentlich beworben

## Schritte
1. Repo anlegen. Claude kann es nur privat anlegen; GitHub Pages braucht bei kostenlosen Konten ein **öffentliches** Repo.
   Also: Florestan legt `lionstar` öffentlich an (oder stellt das von Claude angelegte Repo auf öffentlich).
2. Claude: Repo klonen und `lionstar/tools/deploy.sh <klon>` ausführen, dann `git push origin main`.
3. Florestan: im Repo unter Settings → Pages „Deploy from a branch“, Branch `main`, Ordner `/` wählen
   (diese Einstellung kann Claude nicht setzen).
4. Nach 1–2 Minuten die Adresse auf dem Handy öffnen, mit 2–3 Geräten eine Runde spielen.

## Hinweise
- Spielstände, Profil und Sprache liegen im Browser unter `ls-*`, getrennt von Einhorn (`ein-*`).
- Netz-Thema `lionstar/v1`: Lionstar-Räume und Einhorn-Räume treffen sich nie.
- Neue Version: `?v=` in `index.html`/`js/*.js` hochzählen und Cache-Namen in `sw.js` erhöhen;
  Geräte mit alter Version bekommen im Raum den Hinweis „Neue Version“.
- Bezahlung (Lionstar Plus) und Werbung sind **nicht** eingebaut.
