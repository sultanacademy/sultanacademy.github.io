const CACHE_NAME = 'sultan-academy-v2';

self.addEventListener('install', () => {
    self.skipWaiting();
});

self.addEventListener('activate', (e) => {
    e.waitUntil(
        caches.keys().then(keys =>
            Promise.all(keys.filter(k => k !== CACHE_NAME).map(k => caches.delete(k)))
        )
    );
    self.clients.claim();
});

self.addEventListener('fetch', (e) => {
    if (e.request.method !== 'GET' || !e.request.url.startsWith(self.location.origin)) return;
    e.respondWith(
        fetch(e.request)
            .then(res => {
                if (res && res.status === 200 && e.request.url.startsWith(self.location.origin)) {
                    const copy = res.clone();
                    caches.open(CACHE_NAME).then(c => c.put(e.request, copy));
                }
                return res;
            })
            .catch(() => caches.match(e.request))
    );
});

// Telefon/brauzer bağlı olanda gələn bildirişi göstərir
self.addEventListener('push', (e) => {
    let data = { title: 'Sultan Academy', body: 'You have a new notification!', url: 'chat.html' };
    try {
        if (e.data) data = { ...data, ...e.data.json() };
    } catch {}

    e.waitUntil(
        self.registration.showNotification(data.title, {
            body: data.body,
            icon: 'logo.png',
            badge: 'logo.png',
            vibrate: [200, 100, 200],
            data: { url: data.url || 'chat.html' }
        })
    );
});

// Bildirişə basanda tətbiqi/səhifəni açır
self.addEventListener('notificationclick', (e) => {
    e.notification.close();
    const targetUrl = e.notification.data?.url || 'chat.html';
    e.waitUntil(
        clients.matchAll({ type: 'window', includeUncontrolled: true }).then(winList => {
            for (const client of winList) {
                if ('focus' in client) {
                    client.navigate(targetUrl);
                    return client.focus();
                }
            }
            return clients.openWindow(targetUrl);
        })
    );
});
