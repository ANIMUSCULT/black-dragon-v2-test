/* Black Dragon service worker. Registered only by the app (the WebView injects the registration), never by the
   website on its own, so browsers on desktop and phone behave exactly as before.
   Source: bd-v2-app/site/sw.js. Copied to bd-v2/sw.js and bd-v2-deploy/sw.js by bd-v2-app/site/sync.sh.

   films and sounds (media/…, and the black-dragon-v2-media, -songs and -films repos): kept after their first play, then served from
     the phone. Films are asked for in byte ranges, so a kept film answers ranges itself; a film not yet kept plays
     from the network while one full copy downloads quietly behind it.
   everything else on the site (page, scripts, fonts): network first, so updates arrive as soon as they are
     pushed; the last good copy is used only when there is no connection. */
const MEDIA_CACHE = 'bd-media-1';
const SHELL_CACHE = 'bd-shell-1';
const KEEP = [MEDIA_CACHE, SHELL_CACHE];
const MEDIA_FILE = /\.(mp4|webm|mp3|m4a|aac|ogg|opus|wav|flac|jpg|jpeg|png|webp)$/i;
const SCOPE = new URL(self.registration.scope).pathname;
const pending = new Set();

self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (!KEEP.includes(k)) await caches.delete(k);
  await self.clients.claim();
})()));

const isMedia = u => MEDIA_FILE.test(u.pathname) &&
  (u.pathname.startsWith(SCOPE + 'media/') || u.pathname.startsWith('/black-dragon-v2-media/') ||
   u.pathname.startsWith('/black-dragon-v2-songs/') || u.pathname.startsWith('/black-dragon-v2-films/'));/* the songs and films repos */
const isShell = u => (u.origin === location.origin && u.pathname.startsWith(SCOPE)) ||
  u.host === 'fonts.googleapis.com' || u.host === 'fonts.gstatic.com';

self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET') return;
  const u = new URL(r.url);
  if (u.protocol !== 'https:' && u.protocol !== 'http:') return;
  if (isMedia(u)) e.respondWith(media(r, u));
  else if (isShell(u)) e.respondWith(shell(r));
});

/* the key drops the query, so the film retry (?r=…) and the plain address share one kept copy */
const keyOf = u => u.origin + u.pathname;

async function media(r, u) {
  const cache = await caches.open(MEDIA_CACHE);
  const key = keyOf(u);
  const range = r.headers.get('range');
  const hit = await cache.match(key);
  if (hit) return range ? slice(hit, range) : hit;
  if (!range) {
    const res = await fetch(r);
    if (res.status === 200) cache.put(key, res.clone()).catch(() => {});
    return res;
  }
  keepLater(cache, key);
  return fetch(r);
}

/* one full download per file, behind the range requests the player makes */
function keepLater(cache, key) {
  if (pending.has(key)) return;
  pending.add(key);
  fetch(key).then(res => res.status === 200 ? cache.put(key, res) : null)
    .catch(() => {}).finally(() => pending.delete(key));
}

async function slice(res, range) {
  const blob = await res.blob();
  const size = blob.size;
  const m = /bytes=(\d*)-(\d*)/.exec(range);
  let start = m && m[1] ? +m[1] : 0;
  let end = m && m[2] ? +m[2] : size - 1;
  if (m && !m[1] && m[2]) { start = Math.max(0, size - +m[2]); end = size - 1; }
  end = Math.min(end, size - 1);
  if (start >= size || start > end) {
    return new Response(null, { status: 416, headers: { 'Content-Range': `bytes */${size}` } });
  }
  return new Response(blob.slice(start, end + 1), {
    status: 206,
    headers: {
      'Content-Type': res.headers.get('content-type') || 'video/mp4',
      'Content-Range': `bytes ${start}-${end}/${size}`,
      'Content-Length': String(end - start + 1),
      'Accept-Ranges': 'bytes',
    },
  });
}

async function shell(r) {
  const cache = await caches.open(SHELL_CACHE);
  try {
    const res = await fetch(r);
    const font = new URL(r.url).host.startsWith('fonts.');
    if ((res.ok && (res.type === 'basic' || res.type === 'cors')) || (font && res.type === 'opaque')) {
      const copy = res.clone();
      /* one copy per address: drop the older stamps (?v=…) of the same file */
      const path = new URL(r.url).pathname;
      for (const old of await cache.keys()) {
        if (old.url !== r.url && new URL(old.url).pathname === path) cache.delete(old);
      }
      cache.put(r, copy).catch(() => {});
    }
    return res;
  } catch (err) {
    const kept = (await cache.match(r)) || (await cache.match(r, { ignoreSearch: true }));
    if (kept) return kept;
    throw err;
  }
}
