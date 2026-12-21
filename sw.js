/* Family Arcade: keeps every game on the device so it plays without internet.
   Uses the internet copy when it can (so updates show up), and the saved copy when offline. */
const VERSION = 'family-arcade-b8398e0562';
const FILES = ["./", "index.html", "arh-city-pixel.html", "sky-jade-fighters.html", "salon-kuku-ceria.html", "turbo-rush.html", "supermarket-mekri.html", "nsl-super-strikers.html", "rak-komik-shs.html", "puzzle-picnic.html", "penang-trip.html", "pulau-shs.html", "nsl-card-maker.html", "nsl-card/clubs.js", "nsl-card/shirts.js", "nsl-card/flags.js", "nsl-card/cutout-data.js", "nsl-card/selfie_segmentation.js", "nsl-card/selfie_segmentation_solution_simd_wasm_bin.js", "nsl-card/photos/0239aa094b75e869.bin", "nsl-card/photos/0301e03e866e7c6f.bin", "nsl-card/photos/0e8e5b3e3758b954.bin", "nsl-card/photos/113d15d5c55fa77d.bin", "nsl-card/photos/297e8ded8b68403e.bin", "nsl-card/photos/2b3eec55d4cc867c.bin", "nsl-card/photos/2e489b240b245848.bin", "nsl-card/photos/2fe45d4ab60cd1ad.bin", "nsl-card/photos/314b4d17263484fc.bin", "nsl-card/photos/35969bae08075bf0.bin", "nsl-card/photos/37d023cc52a68590.bin", "nsl-card/photos/3b732fbe953acfc0.bin", "nsl-card/photos/3bd4bfe07252ab5b.bin", "nsl-card/photos/3cf5109c13cd122b.bin", "nsl-card/photos/40adaeabfe1f3b4e.bin", "nsl-card/photos/43d6cada5f213b6f.bin", "nsl-card/photos/4c2220bd32930e66.bin", "nsl-card/photos/4fa7d65365485f7d.bin", "nsl-card/photos/50010cbc2c74b5f5.bin", "nsl-card/photos/524cc1a04ac64a3a.bin", "nsl-card/photos/535e95e50ac233ce.bin", "nsl-card/photos/555471469d505f82.bin", "nsl-card/photos/5749c316749b8f47.bin", "nsl-card/photos/5873448f8630db9b.bin", "nsl-card/photos/59b2557e202cf7d0.bin", "nsl-card/photos/5e6b13fdc504ece5.bin", "nsl-card/photos/6a5d8c7e93518154.bin", "nsl-card/photos/6e6977993571e474.bin", "nsl-card/photos/71fc36af8ebc7835.bin", "nsl-card/photos/7992d6ee0c68a854.bin", "nsl-card/photos/7ac480f1c0da6182.bin", "nsl-card/photos/7c8daa339c88ec48.bin", "nsl-card/photos/7d93267e0addc281.bin", "nsl-card/photos/80b08e782afc9562.bin", "nsl-card/photos/819c490b9b2f4731.bin", "nsl-card/photos/87fc20f42e6432f2.bin", "nsl-card/photos/899ea0fa99bce232.bin", "nsl-card/photos/8bdd6885ccbf4a4f.bin", "nsl-card/photos/8e6176f26242cfcb.bin", "nsl-card/photos/92d56b74c596fbbe.bin", "nsl-card/photos/96b66befb20da351.bin", "nsl-card/photos/9fc60ab4834e928b.bin", "nsl-card/photos/a317fb3cb09aa5e6.bin", "nsl-card/photos/a323c915fd8891c5.bin", "nsl-card/photos/a55dbdafc0aecb77.bin", "nsl-card/photos/a953e1f7cec93c67.bin", "nsl-card/photos/b2e2f56347b08e08.bin", "nsl-card/photos/b73d1ca45af932ee.bin", "nsl-card/photos/c1dffe5ac2a2371f.bin", "nsl-card/photos/ce6fe6a22d334724.bin", "nsl-card/photos/d1a2d3b6cf4826d8.bin", "nsl-card/photos/ddcf676d82beb340.bin", "nsl-card/photos/e080400fe4cb1e5e.bin", "nsl-card/photos/e324a48a0daf341c.bin", "nsl-card/photos/e5934afc3e483a49.bin", "nsl-card/photos/edd11961ebe1b175.bin", "nsl-card/photos/f025d85c53098f34.bin", "nsl-card/photos/f3046045a6b423ea.bin", "nsl-card/photos/f3f5968b32368462.bin", "nsl-card/photos/f5115658fc29c0de.bin", "nsl-card/photos/fcc67508e146a963.bin", "komik-vm3/p01.jpg", "komik-vm3/p02.jpg", "komik-vm3/p03.jpg", "komik-vm3/p04.jpg", "komik-vm3/p05.jpg", "komik-vm3/p06.jpg", "komik-vm3/p07.jpg", "komik-vm3/p08.jpg", "komik-vm3/p09.jpg", "komik-vm3/p10.jpg", "komik-vm3/p11.jpg", "komik-vm3/p12.jpg", "komik-vm3/p13.jpg", "komik-vm3/p14.jpg", "komik-vm3/p15.jpg", "komik-vm3/p16.jpg", "komik-vm3/p17.jpg", "komik-vm3/p18.jpg", "komik-vm3/p19.jpg", "komik-vm3/p20.jpg", "komik-vm3-en/p01.jpg", "komik-vm3-en/p02.jpg", "komik-vm3-en/p03.jpg", "komik-vm3-en/p04.jpg", "komik-vm3-en/p05.jpg", "komik-vm3-en/p06.jpg", "komik-vm3-en/p07.jpg", "komik-vm3-en/p08.jpg", "komik-vm3-en/p09.jpg", "komik-vm3-en/p10.jpg", "komik-vm3-en/p11.jpg", "komik-vm3-en/p12.jpg", "komik-vm3-en/p13.jpg", "komik-vm3-en/p14.jpg", "komik-vm3-en/p15.jpg", "komik-vm3-en/p16.jpg", "komik-vm3-en/p17.jpg", "komik-vm3-en/p18.jpg", "komik-vm3-en/p19.jpg", "komik-vm3-en/p20.jpg", "manifest.webmanifest", "icon-192.png", "icon-512.png", "icon-maskable-512.png", "apple-touch-icon.png"];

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
