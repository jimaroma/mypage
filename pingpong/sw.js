// 연수피클볼클럽 스마트 자동배정 · PWA 서비스워커 (v2.0.0-stable)
// 요청은 항상 네트워크에서 최신으로 직접 받습니다(오프라인 캐시 덮어쓰기 사고 방지).
// 예전 이름의 캐시가 남아 있으면 새 버전에서 한 번 지웁니다.
const SW_CACHE_VERSION = 'yeonsu-pickleball-v2.0.0';
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => {
  e.waitUntil((async () => {
    try {
      const keys = await caches.keys();
      await Promise.all(keys.filter(k => k !== SW_CACHE_VERSION).map(k => caches.delete(k)));
    } catch (err) {}
    await self.clients.claim();
  })());
});
self.addEventListener('fetch', (e) => {
  e.respondWith(fetch(e.request));
});
