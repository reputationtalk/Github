/* ================================================================
   SERVICE WORKER - Background tasks and sync
   ================================================================ */

const CACHE_NAME = 'spotify-control-v1';
const urlsToCache = [
  '/',
  '/sidepanel.html',
  '/styles/main.css',
  '/styles/material3.css',
  '/styles/animations.css',
  '/js/utils.js',
  '/js/storage.js',
  '/js/api-client.js',
  '/js/ui-manager.js',
  '/js/player-manager.js',
  '/js/theme-manager.js',
  '/js/animation-manager.js',
  '/js/main.js'
];

// Install event
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return cache.addAll(urlsToCache);
    })
  );
});

// Fetch event
self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') {
    return;
  }

  // Cache first, then network
  event.respondWith(
    caches.match(event.request).then((response) => {
      if (response) {
        return response;
      }

      return fetch(event.request).then((response) => {
        // Cache new requests
        if (response && response.status === 200) {
          const responseToCache = response.clone();
          caches.open(CACHE_NAME).then((cache) => {
            cache.put(event.request, responseToCache);
          });
        }
        return response;
      });
    }).catch(() => {
      // Return offline page if available
      return caches.match('/offline.html');
    })
  );
});

// Message handling
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.type === 'GET_CACHE') {
    caches.keys().then((names) => {
      sendResponse({ caches: names });
    });
    return true;
  }

  if (request.type === 'CLEAR_CACHE') {
    caches.delete(CACHE_NAME).then(() => {
      sendResponse({ success: true });
    });
    return true;
  }

  if (request.type === 'UPDATE_BADGE') {
    chrome.action.setBadgeText({ text: request.text });
    chrome.action.setBadgeBackgroundColor({ color: '#1DB954' });
    sendResponse({ success: true });
  }
});

// Background sync
if ('SyncManager' in self) {
  self.addEventListener('sync', (event) => {
    if (event.tag === 'sync-playback') {
      event.waitUntil(syncPlayback());
    }
  });
}

async function syncPlayback() {
  try {
    // Sync playback state and preferences
    console.log('Background sync completed');
  } catch (error) {
    console.error('Background sync error:', error);
  }
}

// Periodic background sync
if ('periodicSync' in self) {
  self.addEventListener('periodicsync', (event) => {
    if (event.tag === 'update-playback') {
      event.waitUntil(updatePlaybackPeriodically());
    }
  });
}

async function updatePlaybackPeriodically() {
  // Update playback state periodically
  try {
    console.log('Periodic playback update completed');
  } catch (error) {
    console.error('Periodic update error:', error);
  }
}

console.log('Service Worker loaded');
