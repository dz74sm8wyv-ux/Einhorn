// Hintergrund-Thread: erzeugt Landschafts-Kacheln, damit die Animation flüssig bleibt
import { genChunk, setUnicorn, CW } from './landgen.js?v=30';
onmessage = e => {
  const m = e.data;
  if (m.uni) { setUnicorn(m.uni); return; }
  const cv = new OffscreenCanvas(CW, m.hh), g = cv.getContext('2d');
  const meta = genChunk(g, m.id, m.c, m.hh, m.f);
  const bmp = cv.transferToImageBitmap();
  postMessage({ key: m.key, bmp, meta }, [bmp]);
};
