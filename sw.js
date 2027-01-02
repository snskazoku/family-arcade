/* SNSKAZOKU Arcade: keeps every game on the device, so the arcade also plays without internet.
   sw.js is put together by tools/release.py (from tools/sw.js). After changing any file of the site, run:  python3 tools/release.py
   The list holds every file with its check sum. A new version only downloads the files that really changed, and carries on
   where it stopped when the internet was lost half-way. */
const VERSION = 'family-arcade-08a81327e1';
const FILES = {"index.html":"5d67d1c6894949a6","online.html":"a88628cd6e488e86","apple-touch-icon.png":"5102e247d5d956c5","arh-city-pixel.html":"7af5d3c6d7468e66","icon-192.png":"b18fcac5279cf47f","icon-512.png":"2b1461b9d2c7f628","icon-maskable-512.png":"b743f8caa5244945","komik-vm3-en/p01.jpg":"7a5b741beb49477f","komik-vm3-en/p02.jpg":"d43dc5e8d4b1dc36","komik-vm3-en/p03.jpg":"59a0b8f66004eef4","komik-vm3-en/p04.jpg":"b47525d0f313b964","komik-vm3-en/p05.jpg":"db0ab0324e40419d","komik-vm3-en/p06.jpg":"577ea442045e5bbc","komik-vm3-en/p07.jpg":"3628e1b0d46b8455","komik-vm3-en/p08.jpg":"f74b50675de64ccb","komik-vm3-en/p09.jpg":"b469fd67a145c81a","komik-vm3-en/p10.jpg":"b0648dd9fa157c93","komik-vm3-en/p11.jpg":"9dcfb8dc1b4ab8ac","komik-vm3-en/p12.jpg":"5bcfbed171695377","komik-vm3-en/p13.jpg":"af2834812cd698d1","komik-vm3-en/p14.jpg":"c84ff7803efa26fd","komik-vm3-en/p15.jpg":"6b5f83156d9b4372","komik-vm3-en/p16.jpg":"d28486a5e5f39ae9","komik-vm3-en/p17.jpg":"87fb7b30cd739fde","komik-vm3-en/p18.jpg":"e0c53cf7cd9e1f64","komik-vm3-en/p19.jpg":"615f9039c348bde1","komik-vm3-en/p20.jpg":"409a46c2a433ee42","komik-vm3/p01.jpg":"6eae520297673913","komik-vm3/p02.jpg":"020e7b1509b0df7c","komik-vm3/p03.jpg":"017f7af46cb36c6d","komik-vm3/p04.jpg":"d4337a1448dce297","komik-vm3/p05.jpg":"db28bc64ffc8893c","komik-vm3/p06.jpg":"4b7691a5f39469ab","komik-vm3/p07.jpg":"47a8261edd44952b","komik-vm3/p08.jpg":"04db429362383f7f","komik-vm3/p09.jpg":"0fd584dc38cff832","komik-vm3/p10.jpg":"236f8b2af5df574a","komik-vm3/p11.jpg":"b28cf927f648f848","komik-vm3/p12.jpg":"4cc5d2beffd2d19f","komik-vm3/p13.jpg":"d769b4d5d30b881b","komik-vm3/p14.jpg":"2abaa3321e8c0aba","komik-vm3/p15.jpg":"8a3a316e9ba8500d","komik-vm3/p16.jpg":"0050354f51f55ffa","komik-vm3/p17.jpg":"85ccaeb86122912b","komik-vm3/p18.jpg":"fd840d5b73958dc0","komik-vm3/p19.jpg":"1ac9abb248ae62b5","komik-vm3/p20.jpg":"632e970159a08982","manifest.webmanifest":"75143641bd9b94e8","nsl-adu-kartu.html":"7511de6fbe211f00","nsl-adu-kartu/logo-blackrouve.webp":"0a0227f91ddf1c28","nsl-adu-kartu/logo-boround.webp":"a2664aac9bc0ed21","nsl-adu-kartu/logo-doublerex.webp":"c8351d027b203725","nsl-adu-kartu/logo-milano.webp":"7f9e5f179a81a637","nsl-adu-kartu/logo-munich.webp":"abad698cffe7cfb0","nsl-adu-kartu/logo-pxg.webp":"1d19a8a6ea75cfee","nsl-adu-kartu/logo-srf.webp":"a8776a012970ea28","nsl-adu-kartu/logo-voltrex.webp":"2d06cef962a19947","nsl-adu-kartu/main-blackrouve.webp":"b27e58fdc5b2a89c","nsl-adu-kartu/main-boround.webp":"95ff141ea5b81e26","nsl-adu-kartu/main-doublerex.webp":"aceed8c70ae11c21","nsl-adu-kartu/main-milano.webp":"6a55c99bcd735b72","nsl-adu-kartu/main-munich.webp":"049145a9281379f3","nsl-adu-kartu/main-pxg.webp":"1d2ebc6d6cc32ae3","nsl-adu-kartu/main-srf.webp":"a6cd2c3656f85c1a","nsl-adu-kartu/main-voltrex.webp":"e54071ffaf3b26f0","nsl-card-maker.html":"b72d68591b490a14","nsl-card/clubs.js":"6657ee7565fa9f83","nsl-card/cutout-data.js":"3f308532f99f9687","nsl-card/flags.js":"f54b6ac2a4e61a7c","nsl-card/photos/0239aa094b75e869.txt":"721187f5bd5c5d9d","nsl-card/photos/0301e03e866e7c6f.txt":"463c3a196d345d3d","nsl-card/photos/0e8e5b3e3758b954.txt":"25f5310fe2c8e0a5","nsl-card/photos/113d15d5c55fa77d.txt":"caa975c11085b273","nsl-card/photos/297e8ded8b68403e.txt":"419c0ce78359c167","nsl-card/photos/2b3eec55d4cc867c.txt":"0431242977af7cb0","nsl-card/photos/2e489b240b245848.txt":"2f4363c0eda6de2c","nsl-card/photos/2fe45d4ab60cd1ad.txt":"72f1e9155bf7a069","nsl-card/photos/314b4d17263484fc.txt":"0999b3c98199790e","nsl-card/photos/35969bae08075bf0.txt":"e28a5bd03c129af9","nsl-card/photos/37d023cc52a68590.txt":"81d910b3199616bf","nsl-card/photos/3b732fbe953acfc0.txt":"72de58511fae2fed","nsl-card/photos/3bd4bfe07252ab5b.txt":"f518ecbc2adc0c4f","nsl-card/photos/3cf5109c13cd122b.txt":"5c9366539c22f911","nsl-card/photos/40adaeabfe1f3b4e.txt":"87a73cd6728cac5d","nsl-card/photos/43d6cada5f213b6f.txt":"759c2c8f7aa21932","nsl-card/photos/4c2220bd32930e66.txt":"c99001e40703c350","nsl-card/photos/4fa7d65365485f7d.txt":"b6902fcb856201f0","nsl-card/photos/50010cbc2c74b5f5.txt":"bf579724af54b793","nsl-card/photos/524cc1a04ac64a3a.txt":"f9812f209927da33","nsl-card/photos/535e95e50ac233ce.txt":"db6249ece920dfa9","nsl-card/photos/555471469d505f82.txt":"d0e1cc410bb3368e","nsl-card/photos/5749c316749b8f47.txt":"e95538c84092513e","nsl-card/photos/5873448f8630db9b.txt":"3762011a58bd3e49","nsl-card/photos/59b2557e202cf7d0.txt":"b2a27161596f21ab","nsl-card/photos/5e6b13fdc504ece5.txt":"2ddfd3091942433a","nsl-card/photos/6a5d8c7e93518154.txt":"e4540cebc3445d48","nsl-card/photos/6e6977993571e474.txt":"9697d85c8dee3af8","nsl-card/photos/71fc36af8ebc7835.txt":"31fd9f911a8d885c","nsl-card/photos/7992d6ee0c68a854.txt":"ea937c846870e9bf","nsl-card/photos/7ac480f1c0da6182.txt":"b38e9b5b9d5423a9","nsl-card/photos/7c8daa339c88ec48.txt":"c72a9a53d17a558b","nsl-card/photos/7d93267e0addc281.txt":"ffe8650ddee157c1","nsl-card/photos/80b08e782afc9562.txt":"aa04768a6eaa84d7","nsl-card/photos/819c490b9b2f4731.txt":"4b1304e9b559a353","nsl-card/photos/87fc20f42e6432f2.txt":"b45171dcf7442f78","nsl-card/photos/899ea0fa99bce232.txt":"fcb1d1687f0972f6","nsl-card/photos/8bdd6885ccbf4a4f.txt":"a48b325e368daec0","nsl-card/photos/8e6176f26242cfcb.txt":"85432c8f93487207","nsl-card/photos/92d56b74c596fbbe.txt":"6c3f89075a46053f","nsl-card/photos/96b66befb20da351.txt":"53e80a614ed6ed6a","nsl-card/photos/9fc60ab4834e928b.txt":"629d466448dd697b","nsl-card/photos/a317fb3cb09aa5e6.txt":"e28196451f74e0c4","nsl-card/photos/a323c915fd8891c5.txt":"467a2b40e82adfe8","nsl-card/photos/a55dbdafc0aecb77.txt":"25fef226623f3bd3","nsl-card/photos/a953e1f7cec93c67.txt":"0856208a2eb209d6","nsl-card/photos/b2e2f56347b08e08.txt":"a911ce89ea0fa94c","nsl-card/photos/b73d1ca45af932ee.txt":"6031ac01433bfe2f","nsl-card/photos/c1dffe5ac2a2371f.txt":"eb33bdab57f78ba3","nsl-card/photos/ce6fe6a22d334724.txt":"2c009106bbefd275","nsl-card/photos/d1a2d3b6cf4826d8.txt":"49eaa85fc78ba98d","nsl-card/photos/ddcf676d82beb340.txt":"0fb34021f5403b82","nsl-card/photos/e080400fe4cb1e5e.txt":"373aa4db8328182c","nsl-card/photos/e324a48a0daf341c.txt":"bd4d59bac6240cf5","nsl-card/photos/e5934afc3e483a49.txt":"2a34e6bca9baa841","nsl-card/photos/edd11961ebe1b175.txt":"a9ded98a974ad59b","nsl-card/photos/f025d85c53098f34.txt":"64e537d7a18873d4","nsl-card/photos/f3046045a6b423ea.txt":"d8db4bd69a8efa6e","nsl-card/photos/f3f5968b32368462.txt":"6cb8e12e971c52bb","nsl-card/photos/f5115658fc29c0de.txt":"dd3ca50747f97010","nsl-card/photos/fcc67508e146a963.txt":"73810a4b535f30e2","nsl-card/selfie_segmentation.js":"a4720d2d2374ec9d","nsl-card/selfie_segmentation_solution_simd_wasm_bin.js":"9406e7e30843bdca","nsl-card/shirts.js":"6b0f56e33dc79659","nsl-super-strikers.html":"b7cadb5063170dd8","online/baloo2-500.woff2":"23a0ae712b1a0362","online/baloo2-700.woff2":"3ae9044d8d24b73b","online/baloo2-800.woff2":"07f3c4e6e26658d6","online/img/a-afnan.webp":"d60448d8376156fc","online/img/a-hikaru.webp":"0dc86c13c87f0868","online/img/a-himari.webp":"56772a4bc58d00c3","online/img/a-hiyori.webp":"a0e0346c2b42a5e2","online/img/a-junes.webp":"2dce2f403334971d","online/img/car-buggy.webp":"45c9562515803db1","online/img/car-exotic.webp":"7280be445018b0ce","online/img/car-formula.webp":"b453fe32644a80a3","online/img/car-muscle.webp":"c2cd1e8ff6c05e89","online/img/car-tuner.webp":"f8fa6c3a52ef5ab4","online/img/car-wedge.webp":"ee8a8af58b5864e9","online/img/cover-arh.webp":"9e443350670c0bd8","online/img/cover-board.webp":"0d875e273f3afed7","online/img/cover-cards.webp":"f4c1742acbf5dc0b","online/img/cover-nsl.webp":"ff475c2791828a8d","online/img/cover-puzzle.webp":"0c24ccc49e00c12e","online/img/cover-quiz.webp":"725f2efde9c264b9","online/img/cover-sky.webp":"42c5a718f778d560","online/img/cover-turbo.webp":"d6235c62cc64c60e","online/img/f-hana.webp":"db7d31b8fd3e7173","online/img/f-kaen.webp":"c55a004790737313","online/img/f-kaze.webp":"c00d9a2ca5f2db9e","online/img/f-midori.webp":"ba99bdccc66edfa0","online/img/f-nami.webp":"a1024b9fd7376795","online/img/f-rai.webp":"29dd6c31c183b31e","online/img/f-tetsu.webp":"1b2e4fafb97cc75c","online/img/f-yuki.webp":"48df57879ebcf035","online/img/mode-boss.webp":"12495a23ce28aed7","online/img/mode-co.webp":"e47d58a44151164b","online/img/mode-ffa.webp":"6d10caf0380425bd","online/img/mode-race.webp":"64f58d0d620f1648","online/img/mode-team.webp":"dd584a1bd0243ae2","online/img/party.webp":"8b0f81d3d3061cf7","online/img/stage-bamboo.webp":"b289635d502f54f7","online/img/stage-desert.webp":"6cf9151ade50652d","online/img/stage-dojo.webp":"1a83919f6f4b51e2","online/img/stage-falls.webp":"493f6d4a4ace2352","online/img/stage-harbor.webp":"831355916e8f6a3d","online/img/stage-rooftop.webp":"820ddbcc92e56786","online/img/stage-shrine.webp":"07dbfcda0691bb9e","online/mqtt.min.js":"b088a7f9045df4e4","penang-trip.html":"8ae854c31838353c","pulau-shs.html":"81ea508336731c41","puzzle-picnic.html":"dfd4ed02f8e51155","rak-komik-shs.html":"c9918831e6eefbd4","salon-kuku-ceria.html":"89728de6635f4905","sky-jade-fighters.html":"b60a12692cd9b569","sns-online.js":"374624863049a6a0","snskazoku-quiz.html":"5aeff178634ce703","snskazoku-quiz/soal.js":"d8c601ef93c1034e","supermarket-mekri.html":"937083e85494aa60","turbo-rush.html":"009191575eaeecb4"};
const HOME = new URL('./', self.location).href, WAIT = 3500;
const sum = async (res) => [...new Uint8Array(await crypto.subtle.digest('SHA-256', await res.arrayBuffer()))].map((b) => b.toString(16).padStart(2, '0')).join('').slice(0, 16);

self.addEventListener('install', (event) => {
  event.waitUntil(saveAll().then(() => self.skipWaiting()));
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith('family-arcade-') && k !== VERSION).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request, url = new URL(req.url);
  if (req.method !== 'GET' || !url.href.startsWith(HOME) || req.headers.has('range')) return;
  const name = decodeURIComponent(url.pathname.slice(new URL(HOME).pathname.length)) || 'index.html', sha = url.searchParams.get('sha');
  event.respondWith(sha ? exactCopy(name, sha) : /\.(webp|png|jpe?g|gif|svg|ico|woff2?)$/i.test(name) ? savedFirst(req, name) : newestCopy(req, name));
});

/* one complete file from the internet. A line that has been quiet for 15 seconds is given up, and the file is asked for again */
async function load(url) {
  for (let n = 1; ; n++) {
    const line = new AbortController();
    let timer = 0;
    const alive = () => { clearTimeout(timer); timer = setTimeout(() => line.abort(), 15000); };
    try {
      alive();
      const res = await fetch(url, { cache: 'no-cache', signal: line.signal }), body = res.clone().body;
      if (body) for (const r = body.getReader(); !(await r.read()).done;) alive();
      return res;
    } catch (err) {
      if (n > 2) throw err;
      await new Promise((go) => setTimeout(go, 1500 * n));
    } finally {
      clearTimeout(timer);
    }
  }
}

/* every file of this version: from the version before when it did not change, otherwise from the internet */
async function saveAll() {
  const cache = await caches.open(VERSION), names = Object.keys(FILES), before = [];
  for (const k of await caches.keys()) if (k.startsWith('family-arcade-') && k !== VERSION) before.push(await caches.open(k));
  const good = async (res, want) => !!res && (!want || await sum(res.clone()) === want);
  const save = async (name) => {
    const want = FILES[name], have = await cache.match(name);
    if (have && want && await good(have, want)) return;
    if (want) for (const old of before) { const res = await old.match(name); if (await good(res, want)) return cache.put(name, res); }
    const res = await load(HOME + name + (want ? '?sha=' + want : ''));
    if (!res.ok || !(await good(res, want))) throw new Error('not complete yet: ' + name);
    await cache.put(name, res);
  };
  let next = 0;
  await Promise.all([1, 2, 3, 4].map(async () => { while (next < names.length) await save(names[next++]); }));
}

/* Put a complete file away and hand out the saved copy of it: that one still arrives when this program is replaced by a newer one at the same moment.
   Without room for it on the device, the file itself is handed out. */
async function keep(cache, name, res) {
  const copy = res.clone();
  await copy.arrayBuffer();   // all of it has to be here
  try { await cache.put(name, res.clone()); return (await cache.match(name)) || res; } catch (err) { return res; }
}

/* pages: the newest copy from the internet, but only when it is complete. On a slow line the saved copy opens after 3.5 seconds */
async function newestCopy(req, name) {
  const cache = await caches.open(VERSION), saved = await cache.match(name);
  const network = fetch(req.url, { cache: 'no-cache', credentials: 'same-origin' }).then((res) => res.ok && res.type === 'basic' ? keep(cache, name, res) : res);
  if (!saved) return network.catch(async (err) => (req.mode === 'navigate' && await cache.match('index.html')) || Promise.reject(err));
  network.catch(() => {});
  try {
    const res = await Promise.race([network, new Promise((_, slow) => setTimeout(() => slow(new Error('slow')), WAIT))]);
    return res.ok ? res : saved;
  } catch (err) {
    return saved;
  }
}

/* pictures and letters: the saved copy at once. New ones come with the next version */
async function savedFirst(req, name) {
  const cache = await caches.open(VERSION), saved = await cache.match(name);
  if (saved) return saved;
  const res = await fetch(req);
  if (res.ok && res.type === 'basic') cache.put(name, res.clone()).catch(() => {});
  return res;
}

/* the online room asks for one exact copy of a game, so that all phones play the same one: never hand out another copy from this device */
async function exactCopy(name, sha) {
  const cache = await caches.open(VERSION), saved = await cache.match(name);
  if (saved && await sum(saved.clone()) === sha) return saved;
  const res = await load(HOME + name + '?sha=' + sha);
  return res.ok && await sum(res.clone()) === sha ? keep(cache, name, res) : res;
}
