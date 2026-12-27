const VERSION = '834b266d571fd922';
const FILES = ["board.svg","chess-739e4ac5772d24f1.js","chess-8db318f282242310_bg.wasm","fonts/bricolage-grotesque.woff2","icon.svg","icons/192.png","icons/512.png","icons/apple.png","icons/maskable.png","./","manifest.webmanifest","pieces/bB.svg","pieces/bK.svg","pieces/bN.svg","pieces/bP.svg","pieces/bQ.svg","pieces/bR.svg","pieces/wB.svg","pieces/wK.svg","pieces/wN.svg","pieces/wP.svg","pieces/wQ.svg","pieces/wR.svg","style-3931cf01ee4f8bc2.css"];
// Keeps the whole app on the device. `pwa/build.mjs` writes VERSION and FILES above.
// Other apps of the same site share the caches, so this only touches its own.
const PREFIX = 'chess-app-';
const CACHE = PREFIX + VERSION;
const PATIENCE = 3000;

self.addEventListener('install', (event) => {
  self.skipWaiting();
  event.waitUntil(caches.open(CACHE).then((cache) => cache.addAll(FILES.map((file) => new Request(file, { cache: 'reload' })))));
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const old = (await caches.keys()).filter((name) => name.startsWith(PREFIX) && name !== CACHE);
    await Promise.all(old.map((name) => caches.delete(name)));
    await self.clients.claim();
  })());
});

const kept = async (request) => (await caches.open(CACHE)).match(request, { ignoreSearch: true });

/** The latest page if the network answers in time, so that both players have the same version. */
async function page(request) {
  try {
    const answer = await fetch(request, { signal: AbortSignal.timeout(PATIENCE) });
    if (answer.ok) return answer;
  } catch { /* offline, or too slow */ }
  return (await kept('./')) ?? fetch(request);
}

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET' || !request.url.startsWith(self.registration.scope)) return;
  event.respondWith(request.mode === 'navigate' ? page(request) : kept(request).then((answer) => answer ?? fetch(request)));
});
