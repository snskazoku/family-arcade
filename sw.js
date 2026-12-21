/* Family Arcade: keeps every game on the device so it plays without internet.
   Uses the internet copy when it can (so updates show up), and the saved copy when offline. */
const VERSION = 'family-arcade-b70c1b45ba';
const FILES = ["./", "index.html", "arh-city-pixel.html", "sky-jade-fighters.html", "salon-kuku-ceria.html", "turbo-rush.html", "supermarket-mekri.html", "nsl-super-strikers.html", "rak-komik-shs.html", "puzzle-picnic.html", "penang-trip.html", "pulau-shs.html", "nsl-card-maker.html", "nsl-card/clubs.js", "nsl-card/teams.js", "nsl-card/shirts.js", "nsl-card/flags.js", "nsl-card/app.js", "nsl-card/cutout-data.js", "nsl-card/selfie_segmentation.js", "nsl-card/selfie_segmentation_solution_simd_wasm_bin.js", "komik-vm3/p01.jpg", "komik-vm3/p02.jpg", "komik-vm3/p03.jpg", "komik-vm3/p04.jpg", "komik-vm3/p05.jpg", "komik-vm3/p06.jpg", "komik-vm3/p07.jpg", "komik-vm3/p08.jpg", "komik-vm3/p09.jpg", "komik-vm3/p10.jpg", "komik-vm3/p11.jpg", "komik-vm3/p12.jpg", "komik-vm3/p13.jpg", "komik-vm3/p14.jpg", "komik-vm3/p15.jpg", "komik-vm3/p16.jpg", "komik-vm3/p17.jpg", "komik-vm3/p18.jpg", "komik-vm3/p19.jpg", "komik-vm3/p20.jpg", "komik-vm3-en/p01.jpg", "komik-vm3-en/p02.jpg", "komik-vm3-en/p03.jpg", "komik-vm3-en/p04.jpg", "komik-vm3-en/p05.jpg", "komik-vm3-en/p06.jpg", "komik-vm3-en/p07.jpg", "komik-vm3-en/p08.jpg", "komik-vm3-en/p09.jpg", "komik-vm3-en/p10.jpg", "komik-vm3-en/p11.jpg", "komik-vm3-en/p12.jpg", "komik-vm3-en/p13.jpg", "komik-vm3-en/p14.jpg", "komik-vm3-en/p15.jpg", "komik-vm3-en/p16.jpg", "komik-vm3-en/p17.jpg", "komik-vm3-en/p18.jpg", "komik-vm3-en/p19.jpg", "komik-vm3-en/p20.jpg", "manifest.webmanifest", "icon-192.png", "icon-512.png", "icon-maskable-512.png", "apple-touch-icon.png"];

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(VERSION).then((cache) => cache.addAll(FILES)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith('family-arcade-') && k !== VERSION).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return;
  event.respondWith(fromNetworkOrSaved(req));
});

async function fromNetworkOrSaved(req) {
  const cache = await caches.open(VERSION);
  // always ask GitHub for the newest copy (skip the browser's 10-minute memory)
  const network = fetch(req.url, { cache: 'no-cache', credentials: 'same-origin' }).then((res) => {
    if (res && res.ok && res.type === 'basic') cache.put(req, res.clone());
    return res;
  });
  network.catch(() => {});  // handled below; avoids noisy warnings when offline
  try {
    // a slow connection shouldn't keep anyone waiting: after 3.5 s use the saved copy
    return await Promise.race([network, new Promise((_, fail) => setTimeout(() => fail(new Error('slow')), 3500))]);
  } catch (err) {
    const saved = (await cache.match(req, { ignoreSearch: true })) ||
                  (req.mode === 'navigate' ? await cache.match('./') : undefined);
    return saved || network;
  }
}
