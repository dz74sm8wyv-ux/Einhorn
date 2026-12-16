#!/usr/bin/env bash
# Lionstar in ein eigenes Repo (eigene GitHub-Pages-Adresse) übertragen.
# Erst ausführen, wenn Florestan „Start“ gegeben hat. Das Einhorn-Repo bleibt unverändert.
#
#   tools/deploy.sh <pfad-zum-geklonten-ziel-repo>
#
# Kopiert die Web-App (ohne Tests und Werkzeuge) in das Ziel-Repo, prüft sie und committet.
# Gepusht wird bewusst nicht automatisch: danach `git -C <ziel> push origin main`.
set -euo pipefail
SRC="$(cd "$(dirname "$0")/.." && pwd)"
DST="${1:?Ziel-Repo-Ordner angeben}"
[ -d "$DST/.git" ] || { echo "Kein Git-Repo: $DST"; exit 1; }

# 1. Vorher alles prüfen
node "$SRC/test/engine.test.mjs" | tail -1
node "$SRC/test/i18n.test.mjs" | tail -1

# 2. Dateien übertragen (alte Dateien im Ziel ersetzen, .git bleibt)
find "$DST" -mindepth 1 -maxdepth 1 ! -name .git -exec rm -rf {} +
tar -C "$SRC" --exclude=./test --exclude=./tools --exclude=./app --exclude=./package.json --exclude=.wrangler --exclude=node_modules -cf - . | tar -C "$DST" -xf -
touch "$DST/.nojekyll"
# GitHub-Action für den Matchmaking-Server (Cloudflare) liegt im Ziel unter .github/workflows
mkdir -p "$DST/.github/workflows" && cp "$SRC/worker/deploy-worker.yml" "$DST/.github/workflows/worker.yml"
cat > "$DST/README.md" <<'MD'
# Lionstar

Ein Kartenspiel unter dem Sternenhimmel – als Web-App zum Installieren (PWA).
Testversion für Freunde. Spielen: einfach die GitHub-Pages-Adresse dieses Repos öffnen.
MD

# 3. Schnellprüfung: alle Module syntaktisch in Ordnung, keine Test-Hooks aktiv
for f in "$DST"/js/*.js "$DST"/i18n/*.js; do node --check "$f"; done
grep -q "lionstar/v1" "$DST/js/net.js" || { echo "Netz-Thema fehlt"; exit 1; }

cd "$DST"
git add -A
git commit -qm "Lionstar $(date +%Y-%m-%d) aus tiefstapler/lionstar" && echo "Commit erstellt. Jetzt: git -C $DST push origin main"
