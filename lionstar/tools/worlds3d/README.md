# Themen B „Obsidian“ und C „Neon-City“: Quellen der Räume

Im Spiel: `js/world.js` (Ablauf, Kamera, Lichtobjekte), `js/world-shaders.js` (Shader), `js/world-data.js` (Kameradaten, erzeugt), `css/world.css` (Oberfläche), `img/worlds/` (erzeugte Bilder). Thema A bleibt `js/landscape.js`.

Die Räume sind in Blender (pip `bpy` 5.3.1, Cycles, CPU) gerendert und in drei Lichtebenen plus Tiefe zerlegt:

| Datei | Inhalt |
|---|---|
| `<szene>-a.webp` | Grundbild ohne Leuchtlinien |
| `<szene>-l.webp` | nur das Licht der Leuchtlinien und Neonkanten |
| `<szene>-r.webp` | nur das Licht des Rings (B) oder des großen Hologramms (C), halbe Größe |
| `<szene>-z.webp` | Tiefe, logarithmisch, halbe Größe |
| `<szene>.webp` | kleines Standbild (Platzhalter und Ersatz ohne WebGL) |

Szenen: `b|c` + `home|table` + `p` (hochkant) oder `w` (quer).

Neu rendern (ein Ordner `r/` muss daneben liegen, je Szene etwa 4 bis 5 Minuten auf 4 Kernen):

```
python sB.py home p 884 1916 26     # Raum, Format, Breite, Höhe, Strahlen pro Bildpunkt
python sC.py table w 1920 1080 26
python pack.py Bhomep Ctablew       # schreibt img/worlds und js/world-data.js
```

`sprites.py` baut die Hologramm-Bilder (`holo.webp`) aus den Kartendecks, `relief.py` das Löwen-Relief. `welt-bild.cjs` speichert ein Standbild der Welt, `film.mjs` filmt das Spiel bildgenau.
Löwe: Poly Haven „Lion Head“ (CC0). Alles andere ist selbst gebaut, kein Fremdcode.

Heller Modus: `DAY=1 python sB.py home p 884 1916 22` rendert den Marmorsaal, `DAY=1 python sC.py …` die Stadt am Morgen. Die Szenen heißen dann `Bdhomep`, `Cdtablew` usw. Im Spiel gelten sie, sobald „Design: hell“ gewählt ist (`html.day`).
