/* 다무아샵 홈페이지 서비스워커 — 홈 화면 추가(앱 설치) + 가벼운 오프라인 대비 */
var CACHE_NAME = 'damua-shop-v10';
var CORE_ASSETS = [
  './',
  './index.html',
  './css/style.css',
  './js/main.js',
  './manifest.webmanifest',
  './assets/logo.png',
  './assets/icons/icon-192.png',
  './assets/icons/icon-512.png',
  './apple-touch-icon.png'
];

self.addEventListener('install', function (event) {
  event.waitUntil(
    caches.open(CACHE_NAME).then(function (cache) {
      return cache.addAll(CORE_ASSETS);
    }).then(function () {
      return self.skipWaiting();
    })
  );
});

self.addEventListener('activate', function (event) {
  event.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.map(function (key) {
        if (key !== CACHE_NAME) return caches.delete(key);
      }));
    }).then(function () {
      return self.clients.claim();
    })
  );
});

function putInCache(request, response) {
  if (!response || !response.ok || response.type !== 'basic') return;
  var copy = response.clone();
  caches.open(CACHE_NAME).then(function (cache) {
    cache.put(request, copy);
  });
}

self.addEventListener('fetch', function (event) {
  var request = event.request;
  if (request.method !== 'GET') return;

  var url = new URL(request.url);
  // 외부(FormSubmit·폰트 CDN 등) 요청은 서비스워커가 건드리지 않는다.
  if (url.origin !== self.location.origin) return;

  // 페이지 이동: 항상 네트워크 우선(배포 즉시 최신 HTML), 오프라인일 때만 캐시
  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request).then(function (response) {
        putInCache(request, response);
        return response;
      }).catch(function () {
        return caches.match(request).then(function (cached) {
          return cached || caches.match('./index.html');
        });
      })
    );
    return;
  }

  var isCode = /\.(?:css|js|webmanifest)$/i.test(url.pathname);
  if (isCode) {
    // 스타일·스크립트·매니페스트: 네트워크 우선, 실패 시 캐시
    event.respondWith(
      fetch(request).then(function (response) {
        putInCache(request, response);
        return response;
      }).catch(function () {
        return caches.match(request);
      })
    );
    return;
  }

  // 이미지 등 정적 자원: 캐시 우선 + 뒤에서 최신본 갱신
  event.respondWith(
    caches.match(request).then(function (cached) {
      var network = fetch(request).then(function (response) {
        putInCache(request, response);
        return response;
      }).catch(function () {
        return cached;
      });
      return cached || network;
    })
  );
});
