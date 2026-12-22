#!/usr/bin/env python3
"""Baut fonts/fred6-ext.woff2 und fred7-ext.woff2: Fredoka fehlen ğ Ğ ş Ş İ, sie entstehen hier aus vorhandenen Teilen.
Aufruf im Ordner lionstar:  pip install fonttools brotli && python3 tools/fredoka-tr.py"""
from fontTools import subset
from fontTools.ttLib import TTFont
from fontTools.pens.ttGlyphPen import TTGlyphPen
from fontTools.pens.recordingPen import DecomposingRecordingPen
from fontTools.pens.boundsPen import BoundsPen
from fontTools.pens.transformPen import TransformPen

NEW = {0x11F: ('g', 'top', 'breve'), 0x11E: ('G', 'top', 'breve'), 0x15F: ('s', 'bottom', 'cedilla'), 0x15E: ('S', 'bottom', 'cedilla'), 0x130: ('I', 'top', 'dot')}
for w in (6, 7):
    f = TTFont(f'fonts/fred{w}.ttf'); cm = f.getBestCmap(); gs = f.getGlyphSet()
    def bounds(n):
        b = BoundsPen(gs); gs[n].draw(b); return b.bounds
    def rec(n):
        r = DecomposingRecordingPen(gs); r.skipMissingComponents = False; gs[n].draw(r); return r
    names = []
    for cp, (b, where, mark) in NEW.items():
        base = cm[ord(b)]; bb = bounds(base)
        m = {'breve': 0x2D8, 'cedilla': 0xB8, 'dot': 0x2D9}[mark]
        mk = cm[m]; mb = bounds(mk)
        dx = (bb[0] + bb[2]) / 2 - (mb[0] + mb[2]) / 2
        if where == 'bottom': dy = bb[1] - bounds(cm[ord('c')])[1]
        else:
            gap = 70 * f['head'].unitsPerEm / 1000
            dy = bb[3] + gap - mb[1]
        pen = TTGlyphPen(None); rec(base).replay(pen); rec(mk).replay(TransformPen(pen, (1, 0, 0, 1, round(dx), round(dy))))
        n = f'uni{cp:04X}'; f['glyf'][n] = pen.glyph(); f['hmtx'][n] = (f['hmtx'][base][0], 0); names.append((cp, n))
        g = f['glyf'][n]; g.recalcBounds(f['glyf']); f['hmtx'][n] = (f['hmtx'][base][0], g.xMin)
    for t in f['cmap'].tables:
        if t.isUnicode(): t.cmap.update(dict(names))
    f.setGlyphOrder(f.getGlyphOrder())
    o = subset.Options(); o.layout_features = []; o.flavor = 'woff2'; o.name_IDs = ['*']; o.hinting = False
    s = subset.Subsetter(o); s.populate(unicodes=[c for c, _ in names]); s.subset(f)
    f.flavor = 'woff2'; f.save(f'fonts/fred{w}-ext.woff2')
