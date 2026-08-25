// Service Worker pour Check-list Voyage
// Change ce numéro à chaque nouvelle version pour déclencher la mise à jour
const CACHE_VERSION = 'v1.4';
const CACHE_NAME = 'checklist-voyage-' + CACHE_VERSION;

const ASSETS = [
  '/',
  '/index.html'
];

// Installation : pré-charge les ressources
self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => cache.addAll(ASSETS))
      // On n'appelle PAS skipWaiting() automatiquement.
      // La nouvelle version attend que l'utilisateur clique sur le bandeau
      // (ou que l'app soit fermée puis rouverte).
  );
});

// Activation : nettoie les anciens caches
self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(keys =>
      Promise.all(
        keys.filter(k => k.startsWith('checklist-voyage-') && k !== CACHE_NAME)
             .map(k => caches.delete(k))
      )
    ).then(() => self.clients.claim())
  );
});

// Message depuis la page : activer immédiatement la nouvelle version
self.addEventListener('message', event => {
  if (event.data && event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
});

// Fetch : stratégie "network first" pour toujours privilégier la dernière version
self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET') return;

  event.respondWith(
    fetch(event.request)
      .then(response => {
        // Met à jour le cache avec la dernière version
        if (response && response.status === 200) {
          const respClone = response.clone();
          caches.open(CACHE_NAME).then(cache => {
            cache.put(event.request, respClone);
          });
        }
        return response;
      })
      .catch(() => {
        // Si offline, sert depuis le cache
        return caches.match(event.request);
      })
  );
});
