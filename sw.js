// 휴대폰에 담아 두어 인터넷 없이도 열림.
// 화면(index.html)은 인터넷이 되면 늘 새 것을 먼저, 3초 안에 안 오면 담아 둔 것을 엶. 그림 파일은 담아 둔 것 먼저.
// 브라우저가 따로 10분쯤 기억하는 옛 파일을 안 쓰게 cache: 'reload' / 'no-cache' 로 받음.
const BOX = 'bigye-69-backup-v1', WAIT = 3000;
const FILES = ['./', 'index.html', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(BOX).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys()
  .then(ks => Promise.all(ks.filter(k => k.startsWith('bigye-') && k !== BOX).map(k => caches.delete(k))))
  .then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  const page = e.request.mode === 'navigate';
  const got = caches.open(BOX).then(async c => {
    const old = await c.match(page ? './' : e.request, { ignoreSearch: true });
    const fresh = fetch(e.request.url, { cache: 'no-cache' }).then(async r => { if (r.ok) await c.put(page ? './' : e.request, r.clone()); return r; });
    return { old, fresh };
  });
  e.waitUntil(got.then(g => g.fresh).catch(() => {}));
  e.respondWith(got.then(({ old, fresh }) => {
    if (!old) return fresh;
    if (!page) return old;
    return Promise.race([fresh.then(r => r.ok ? r : old, () => old), new Promise(ok => setTimeout(ok, WAIT, old))]);
  }));
});
