# Lionstar als App für iPhone, iPad und Android bauen

Diese Hülle (Capacitor 9) packt die fertige Web-App in eine echte Store-App. Das Spiel selbst bleibt dieselbe Web-App aus dem Ordner darüber; die App bekommt zusätzlich Vibration (Haptik), das native Teilen-Menü und einen Startbildschirm.

## Einmalig auf dem Mac einrichten

1. **Xcode** (neueste Version, mindestens 27) aus dem Mac App Store installieren und einmal öffnen (Zusatzkomponenten installieren lassen).
2. **Node.js 24 LTS** von https://nodejs.org/ installieren.
3. Für Android zusätzlich **Android Studio** (mindestens 2026.1.4) von https://developer.android.com/studio.
4. Terminal öffnen und das Projekt holen:
   ```
   git clone https://github.com/dz74sm8wyv-ux/Einhorn.git lionstar-quellcode
   cd lionstar-quellcode
   git checkout claude/project-thread-1dmk4g
   cd lionstar/app
   npm install
   npx cap add ios
   npx cap add android
   npm run icons
   ```

## iPhone-App bauen und hochladen

1. `npm run ios` (kopiert die aktuelle Web-App und öffnet Xcode).
2. In Xcode links auf „App“ klicken, Reiter „Signing & Capabilities“: Team = dein Apple-Konto wählen (Xcode → Settings → Accounts, dort mit deiner Apple-ID anmelden). Bundle Identifier: `de.goldenclawgames.lionstar`. Mit „+ Capability“ die Fähigkeit **In-App Purchase** hinzufügen (für Lionstar Plus, Produkt-ID `de.goldenclawgames.lionstar.plus`).
3. Unter „General“: Version `1.0.0`, Build `1`. Bei jedem neuen Upload die Build-Nummer um 1 erhöhen.
4. iPhone per Kabel anschließen, oben als Ziel wählen, ▶ drücken: Lionstar läuft auf dem eigenen iPhone.
5. Ziel „Any iOS Device“ wählen, Menü „Product → Archive“, danach „Distribute App → App Store Connect → Upload“.
6. In App Store Connect erscheint der Build nach ca. 15 Minuten unter TestFlight.

## Android-App bauen

1. `npm run android` (öffnet Android Studio).
2. Menü „Build → Generate Signed App Bundle or APK → Android App Bundle“. Beim ersten Mal einen neuen Schlüssel anlegen und **Datei plus Passwörter sicher aufbewahren** (ohne sie keine Updates möglich).
3. Die `.aab`-Datei in der Google Play Console im geschlossenen Test hochladen.

## Wichtig bei Updates

- Web-App und Store-App sollten dieselbe Version (`?v=`) haben, sonst bittet Lionstar beim Online-Spiel um „Neu laden“. Also nach jeder Veröffentlichung der Web-App auch die Apps neu bauen (oder umgekehrt).
- Einladungslinks aus der App zeigen auf die öffentliche Seite https://dz74sm8wyv-ux.github.io/Lionstar/, so können App- und Browser-Spieler zusammen spielen.
