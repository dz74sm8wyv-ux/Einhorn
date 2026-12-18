// Kopiert die Web-App (eine Ebene höher) nach www/, ohne Tests, Werkzeuge, Server-Code und Service Worker.
import { cpSync, rmSync, mkdirSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const here = path.dirname(fileURLToPath(import.meta.url)), src = path.resolve(here, '..'), dst = path.join(here, 'www');
rmSync(dst, { recursive: true, force: true }); mkdirSync(dst);
for (const f of ['index.html', 'info.html', 'manifest.webmanifest', 'css', 'js', 'i18n', 'fonts', 'icons', 'img', 'sounds']) {
  try { cpSync(path.join(src, f), path.join(dst, f), { recursive: true }); } catch {}
}
console.log('Web-App nach www/ kopiert.');
