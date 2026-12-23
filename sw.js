const CACHE_NAME = 'brk-descuentos-v3';
const ASSETS = ['./', './index.html', './brk-ui/shell.css', './brk-ui/sesion.js', './brk-ui/clave.js', './brk-ui/dialogo.js', './brk-ui/dialogo.css', './brk-login/login.css', './brk-login/logo.png', './brk-login/GeistMono-Light.ttf', './brk-login/GeistMono-SemiBold.ttf', './brk-login/IndustryInc-Base.woff2', './manifest.json', './icon-192.png', './icon-512.png'];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS))
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter(k => k !== CACHE_NAME).map(k => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  // Network-first para que siempre traiga datos frescos de Supabase;
  // cache solo como respaldo para los archivos estáticos de la app.
  event.respondWith(
    fetch(event.request, { cache: 'no-cache' }).then((res) => {
      // Guarda la última versión de los archivos propios (nunca datos de Supabase)
      if (event.request.method === 'GET' && res.ok && res.type === 'basic') {
        const copia = res.clone();
        caches.open(CACHE_NAME).then((c) => c.put(event.request, copia));
      }
      return res;
    }).catch(() => caches.match(event.request))
  );
});
