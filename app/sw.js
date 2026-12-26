/* 호오더 · 호식당 아주대점 PWA 서비스워커 (간단 캐시 · 오프라인 안전) */
const CACHE = 'hohorder-v1';
const CORE = ["./", "./index.html", "./manifest.webmanifest", "./icons/icon-192.png", "./icons/icon-512.png", "./icons/icon-maskable-512.png", "./icons/apple-touch-icon.png", "./img/chicken-curry.jpg", "./img/gyudon.jpg", "./img/jjamppong.jpg", "./img/katsu-curry.jpg", "./img/katsu-sando.jpg", "./img/mara-cream-udon.jpg", "./img/mara-jjamppong.jpg", "./img/omelette-curry.jpg", "./img/omelette-hambak.jpg", "./img/omelette-sausage.jpg", "./img/salmon-don.jpg", "./img/shrimp-cream-udon.jpg", "./img/special-hambak.jpg", "./img/special-sausage.jpg", "./img/special-shrimp.jpg", "./img/spicy-gyudon.jpg", "./img/spicy-jjamppong.jpg", "./img/store-exterior.jpg", "./img/store-interior-1.jpg", "./img/store-interior-2.jpg", "./img/store-interior-3.jpg", "./img/udon.jpg"];

self.addEventListener('install', (e) => {
  e.waitUntil(
    caches.open(CACHE).then((c) => c.addAll(CORE)).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  // 페이지 이동은 네트워크 우선, 실패하면 앱(index.html) 캐시로
  if (req.mode === 'navigate') {
    if (url.pathname.indexOf('/menu') !== -1) return; // 다국어 메뉴판은 브라우저 기본 처리
    e.respondWith(
      fetch(req).then((res) => {
        const copy = res.clone();
        caches.open(CACHE).then((c) => c.put('./index.html', copy)).catch(() => {});
        return res;
      }).catch(() => caches.match('./index.html').then((hit) => hit || caches.match('./')))
    );
    return;
  }

  // 정적 파일은 캐시 우선, 없으면 네트워크에서 받아 캐시
  e.respondWith(
    caches.match(req).then((hit) => {
      if (hit) return hit;
      return fetch(req).then((res) => {
        if (res && res.ok) {
          const copy = res.clone();
          caches.open(CACHE).then((c) => c.put(req, copy)).catch(() => {});
        }
        return res;
      }).catch(() => hit);
    })
  );
});
