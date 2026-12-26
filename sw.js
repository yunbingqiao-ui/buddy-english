// Service Worker：缓存静态资源，让 PWA 可离线使用
const CACHE_NAME = "buddy-english-v1";
const ASSETS = [
  "./",
  "./index.html",
  "./manifest.json",
  "./css/style.css",
  "./js/data.js",
  "./js/vocab.js",
  "./js/alphabet.js",
  "./js/svg.js",
  "./js/store.js",
  "./js/tts.js",
  "./js/chat.js",
  "./js/app.js",
  "./icons/icon-192.png",
  "./icons/icon-512.png",
];

// 安装：预缓存所有资源
self.addEventListener("install", (e) => {
  e.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS))
  );
  self.skipWaiting();
});

// 激活：清理旧缓存
self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.map((k) => (k !== CACHE_NAME ? caches.delete(k) : null)))
    )
  );
  self.clients.claim();
});

// 请求拦截：优先用缓存，未命中则联网并缓存
self.addEventListener("fetch", (e) => {
  // 跳过非 GET 请求和 API 请求
  if (e.request.method !== "GET") return;
  if (e.request.url.includes("/chat") || e.request.url.includes("/stt")) return;

  e.respondWith(
    caches.match(e.request).then((cached) => {
      if (cached) return cached;
      return fetch(e.request).then((res) => {
        // 只缓存同源、成功响应
        if (res.ok && new URL(e.request.url).origin === location.origin) {
          const clone = res.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(e.request, clone));
        }
        return res;
      }).catch(() => cached);
    })
  );
});
