/* SNSKAZOKU Arcade: keeps every game on the device, so the arcade also plays without internet.
   sw.js is put together by tools/release.py (from tools/sw.js). After changing any file of the site, run:  python3 tools/release.py
   The list holds every file with its check sum. A new version only downloads the files that really changed, and carries on
   where it stopped when the internet was lost half-way. */
const VERSION = '{{VERSION}}';
const FILES = {{FILES}};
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
