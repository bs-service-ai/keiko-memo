// けいこのメモ帳 サービスワーカー(オフラインで動かすための仕組み)
// アプリを更新したときは VERSION の数字を上げてください。
const VERSION = 'keiko-memo-v2';
const FILES = [
  './', 'index.html', 'manifest.webmanifest',
  'fonts/KiwiMaru-Medium.woff2', 'fonts/ZenMaruGothic-Medium.woff2', 'fonts/ZenMaruGothic-Bold.woff2',
  'icons/icon-192.png', 'icons/icon-512.png', 'icons/icon-maskable-192.png', 'icons/icon-maskable-512.png',
  'icons/apple-touch-icon.png', 'icons/favicon-64.png'
];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  if (req.mode === 'navigate') {
    // 画面本体:ネットがあれば最新、なければ保存済みを表示
    e.respondWith(fetch(req).then(r => { const c = r.clone(); caches.open(VERSION).then(x => x.put('index.html', c)); return r; })
      .catch(() => caches.match('index.html')));
    return;
  }
  e.respondWith(caches.match(req).then(hit => hit || fetch(req)));
});
