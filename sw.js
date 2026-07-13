// 寻遗记 Service Worker - 离线缓存（C14）
const CACHE_NAME = 'xunyiji-v2.1';  // 版本升级，强制刷新旧缓存
const CACHE_ASSETS = [
  'index.html',
  'detail.html',
  'booking.html',
  'profile.html',
  'medals.html',
  'my-bookings.html',
  'route.html',
  'story.html',
  'css/style.css',
  'js/app.js',
  'js/data.js',
  'js/index.js',
  'js/detail.js',
  'js/booking.js',
  'js/profile.js',
  'js/medals.js',
  'js/my-bookings.js',
  'js/route.js',
  'js/story.js',
  'data/ich-points.json',
  'data/map-projection.json',
  'images/sichuan-map.svg',
  'manifest.json'
];

// 需要实时更新的资源（数据文件，网络优先）
const NETWORK_FIRST = ['/data/ich-points.json', '/data/map-projection.json'];

// 安装：预缓存核心资源
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return cache.addAll(CACHE_ASSETS).catch(() => {});
    }).then(() => self.skipWaiting())
  );
});

// 激活：清理旧缓存
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) => {
      return Promise.all(
        keys.filter(k => k !== CACHE_NAME).map(k => caches.delete(k))
      );
    }).then(() => self.clients.claim())
  );
});

// 请求拦截：数据文件网络优先，其余缓存优先
self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  const url = new URL(event.request.url);

  // 数据文件：网络优先，确保拿到最新数据
  if (NETWORK_FIRST.some(p => url.pathname.endsWith(p))) {
    event.respondWith(
      fetch(event.request).then((response) => {
        if (response.ok) {
          const clone = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(event.request, clone));
        }
        return response;
      }).catch(() => caches.match(event.request))
    );
    return;
  }

  // 其他资源：缓存优先，网络兜底
  event.respondWith(
    caches.match(event.request).then((cached) => {
      if (cached) return cached;
      return fetch(event.request).then((response) => {
        if (response.ok && event.request.url.startsWith(self.location.origin)) {
          const clone = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(event.request, clone));
        }
        return response;
      }).catch(() => {
        if (event.request.mode === 'navigate') {
          return caches.match('index.html');
        }
      });
    })
  );
});
