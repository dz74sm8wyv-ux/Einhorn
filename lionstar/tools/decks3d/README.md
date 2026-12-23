# Kartendecks in 3D

Fünf Decks (`gold`, `crystal`, `marble`, `neon`, `savanna`), gerendert mit Blender als Python-Modul. Das Ergebnis liegt in `img/decks` (fertige Karten) und `img/holo` (Ebenen für den Schiller auf der groß gezeigten Karte, `js/holo.js`).

Vorbereiten (Arbeitsordner = dieser Ordner oder `DECKS_W=/pfad/`, mit Schrägstrich am Ende):

- Python 3.13: `pip install bpy==5.3.1 scikit-image scipy pillow svgpathtools fonttools brotli`
- `glr/assets/meshes/lion_head/lion_head_1k.gltf`: Poly Haven „Lion Head“ (CC0), polyhaven.com/a/lion_head
- `ph/`: Git-Klon von github.com/waysidemapping/pinhead (Tiersilhouetten, CC0)
- `fonts/`: Cinzel 700, Outfit 500, Bodoni Moda 600, Exo 2 600, Marcellus 400 (alle SIL OFL, aus @fontsource, woff2 mit fonttools in ttf umwandeln, Name wie `cinzel-latin-700.ttf`)
- leerer Ordner `r/` für die Rohbilder

Rendern und verpacken, rund 30 Sekunden je Karte auf 4 Kernen:

    python run.py 600 24 1 gold:0 gold:back gold:komet
    python pack.py ../../img gold:0 gold:back gold:komet

Karten: `back`, `0` bis `12`, `wunschruf`, `brueller`, `finsternis`, `komet`, `pranke`. Danach `node test/decks.test.mjs`.
