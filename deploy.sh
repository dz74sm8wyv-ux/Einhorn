#!/usr/bin/env bash
# Veröffentlicht Tiefstapler auf GitHub Pages.
# Voraussetzung: gh ist mit GitHub angemeldet. Aufruf: ./deploy.sh [repo-name]
set -euo pipefail
REPO="${1:-tiefstapler}"
OWNER="$(gh api user --jq .login)"
cd "$(dirname "$0")"
gh api "repos/$OWNER/$REPO" >/dev/null 2>&1 || gh api user/repos -f name="$REPO" -F private=true >/dev/null
[ -d .git ] || { git init -q -b main; git add -A; git commit -qm "Tiefstapler: erste Version"; }
git remote get-url origin >/dev/null 2>&1 || git remote add origin "https://github.com/$OWNER/$REPO.git"
git push -u origin main
# Pages aktivieren (kostenlose Konten: nur für öffentliche Repos)
if gh api -X POST "repos/$OWNER/$REPO/pages" -f 'source[branch]=main' -f 'source[path]=/' >/dev/null 2>&1 \
   || gh api "repos/$OWNER/$REPO/pages" >/dev/null 2>&1; then
  echo "Fertig: https://$OWNER.github.io/$REPO/  (erste Veröffentlichung dauert 1–2 Minuten)"
else
  echo "Pages konnte nicht aktiviert werden. Repo auf öffentlich stellen:"
  echo "  https://github.com/$OWNER/$REPO/settings  → Danger Zone → Change visibility → Public"
  echo "danach erneut ./deploy.sh ausführen."
fi
