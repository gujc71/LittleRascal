/* 개구쟁이들 서비스 워커 — 한 번 열면 인터넷 없이도 모든 게임을 할 수 있게 저장해 둔다.
 *
 * - 게임 목록은 index.html의 GAMES 배열(slug: '...')에서 읽어 오므로, 게임을 추가해도 이 파일은 고칠 필요가 없다.
 * - HTML은 네트워크 우선(새 버전을 바로 보여 주고, 오프라인이면 저장본), 나머지는 저장본을 먼저 보여 주고 뒤에서 갱신한다.
 * - 저장 방식 자체를 바꿨을 때만 VERSION을 올린다. 그러면 예전 저장소는 지워진다.
 */
const VERSION = 'v1';
const CACHE = 'littlerascal-' + VERSION;
const FONT_CACHE = 'littlerascal-fonts';

const CORE = [
  './',
  './index.html',
  './manifest.webmanifest',
  './games/lib/common.js',
  './games/lib/persuade.js',
  './games/lib/friend.js',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/icon-maskable-512.png',
  './icons/apple-touch-icon.png',
  './icons/favicon-32.png'
];

async function precache() {
  const cache = await caches.open(CACHE);
  await cache.addAll(CORE);
  // index.html의 GAMES 배열에서 게임 파일을 찾아 함께 저장한다. 하나가 실패해도 나머지는 저장한다.
  const res = await cache.match('./index.html');
  if (!res) return;
  const html = await res.text();
  const slugs = [...html.matchAll(/slug:\s*'([\w-]+)'/g)].map(m => m[1]);
  await Promise.all(slugs.map(s => cache.add('./games/' + s + '.html').catch(() => {})));
}

self.addEventListener('install', e => {
  e.waitUntil(precache().then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil((async () => {
    const keep = new Set([CACHE, FONT_CACHE]);
    for (const k of await caches.keys()) if (!keep.has(k)) await caches.delete(k);
    await self.clients.claim();
  })());
});

async function networkFirst(req) {
  const cache = await caches.open(CACHE);
  try {
    const res = await fetch(req);
    if (res.ok) cache.put(req, res.clone());
    return res;
  } catch (err) {
    return (await cache.match(req, { ignoreSearch: true })) ||
           (await cache.match('./index.html')) ||
           Response.error();
  }
}

async function staleWhileRevalidate(req, cacheName) {
  const cache = await caches.open(cacheName);
  const hit = await cache.match(req);
  const update = fetch(req).then(res => {
    if (res.ok || res.type === 'opaque') cache.put(req, res.clone());
    return res;
  }).catch(() => hit || Response.error());
  return hit || update;
}

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);

  // 구글 폰트(CSS + 글꼴 파일)도 저장해 두어 오프라인에서도 글꼴이 유지되게 한다.
  if (url.hostname === 'fonts.googleapis.com' || url.hostname === 'fonts.gstatic.com') {
    e.respondWith(staleWhileRevalidate(req, FONT_CACHE));
    return;
  }
  if (url.origin !== self.location.origin) return;

  if (req.mode === 'navigate' || url.pathname.endsWith('.html')) {
    e.respondWith(networkFirst(req));
  } else {
    e.respondWith(staleWhileRevalidate(req, CACHE));
  }
});
