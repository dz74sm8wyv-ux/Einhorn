// Brücke zu den App-Plugins (Capacitor). Lionstar wird ohne Bündler ausgeliefert, deshalb ruft niemand registerPlugin() aus
// @capacitor/core auf, und window.Capacitor.Plugins bliebe in der App leer: Vibration, Statusleiste und „Bildschirm an“ liefen ins Leere.
// Hier wird für jedes Plugin, das die App meldet (PluginHeaders), ein schlanker Stellvertreter angelegt, der direkt nativePromise() nutzt.
export function initNative() {
  const c = window.Capacitor;
  if (!c?.isNativePlatform?.() || typeof c.nativePromise !== 'function') return;
  const P = (c.Plugins = c.Plugins || {});
  for (const h of c.PluginHeaders || []) {
    if (!h?.name || P[h.name]) continue;
    P[h.name] = new Proxy({}, { get: (_, m) => (m === 'then' || typeof m !== 'string') ? undefined
      : m === 'addListener' ? (eventName, cb) => { const id = c.nativeCallback(h.name, 'addListener', { eventName }, cb); return Promise.resolve({ remove: () => c.nativeCallback(h.name, 'removeListener', { eventName, callbackId: id }, () => {}) }); }
      : (o = {}) => c.nativePromise(h.name, m, o) });
  }
}
initNative();
