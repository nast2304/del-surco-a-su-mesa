// Service worker mínimo de "Del surco a su mesa".
// Algunos navegadores (Brave, Samsung Internet, Chrome antiguos) solo ofrecen
// "Instalar app" si hay un service worker con manejador de "fetch".
// No guarda datos: todo se pide a la red. Si no hay señal al abrir una página,
// muestra un aviso en lugar de la pantalla de error del navegador.

const PAGINA_SIN_SENAL = `<!doctype html>
<html lang="es"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Sin conexión · Del surco a su mesa</title>
<style>
  body{margin:0;min-height:100vh;display:flex;align-items:center;justify-content:center;
       font-family:system-ui,sans-serif;background:#fafaf9;color:#1c1917;text-align:center;padding:24px}
  h1{color:#2c7d38;font-size:1.5rem;margin:16px 0 8px}
  button{margin-top:16px;padding:10px 20px;border:0;border-radius:6px;background:#2c7d38;color:#fff;font-size:1rem}
</style></head>
<body><div>
  <img src="/iconos/icon-192.png" alt="" width="72" height="72" style="border-radius:16px">
  <h1>Sin conexión</h1>
  <p>Revisa tu señal o datos móviles y vuelve a intentarlo.</p>
  <button onclick="location.reload()">Reintentar</button>
</div></body></html>`;

self.addEventListener("install", (evento) => {
  // Guarda solo el ícono que usa la página "Sin conexión"
  evento.waitUntil(caches.open("del-surco-v1").then((c) => c.add("/iconos/icon-192.png")));
  self.skipWaiting();
});

self.addEventListener("activate", (evento) => {
  evento.waitUntil(self.clients.claim());
});

self.addEventListener("fetch", (evento) => {
  const { request } = evento;
  if (request.method !== "GET") return; // formularios y acciones van directo al servidor

  if (request.mode === "navigate") {
    evento.respondWith(
      fetch(request).catch(
        () => new Response(PAGINA_SIN_SENAL, { headers: { "Content-Type": "text/html; charset=utf-8" } }),
      ),
    );
    return;
  }

  if (new URL(request.url).pathname === "/iconos/icon-192.png") {
    evento.respondWith(caches.match(request).then((r) => r || fetch(request)));
  }
});
