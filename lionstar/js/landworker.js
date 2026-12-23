// Hintergrund-Thread: erzeugt Landschafts-Kacheln, damit die Animation flüssig bleibt
import { genChunk, setUnicorn, setRose, CW } from './landgen.js?v=41';
onmessage = e => {
  const m = e.data;
  if (m.uni) { setUnicorn(m.uni, m.kind); return; }
  try {
    setRose(m.rose);
    const R = m.R || 1, cv = new OffscreenCanvas(Math.round(CW * R), Math.round((m.hh + (m.ex || 0)) * R)), g = cv.getContext('2d');
    const meta = genChunk(g, m.id, m.c, m.hh, m.f, R, m.ex || 0);
    const bmp = cv.transferToImageBitmap();
    postMessage({ key: m.key, bmp, meta }, [bmp]);
  } catch (err) { postMessage({ key: m.key, err: String(err) }); } // Hauptthread übernimmt dann
};
