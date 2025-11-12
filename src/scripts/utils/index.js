export function showFormattedDate(date, locale = 'en-US', options = {}) {
  return new Date(date).toLocaleDateString(locale, {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    ...options,
  });
}

export function sleep(time = 1000) {
  return new Promise((resolve) => setTimeout(resolve, time));
}

export function transitionHelper({ skipTransition = false, updateDOM }) {
  if (skipTransition || !document.startViewTransition) {
    const updateCallbackDone = Promise.resolve(updateDOM()).then(() => {});
    return {
      ready: Promise.reject(Error('View transitions unsupported')),
      updateCallbackDone,
      finished: updateCallbackDone,
    };
  }
  return document.startViewTransition(updateDOM);
}

export function escapeHtml(s) {
  return String(s)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

export function truncate(s, n) {
  if (!s) return '';
  return s.length > n ? s.slice(0, n - 1) + '…' : s;
}

export function convertBase64ToUint8Array(base64String) {
  const padding = '='.repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/-/g, '+').replace(/_/g, '/');
  const rawData = atob(base64);
  const outputArray = new Uint8Array(rawData.length);

  for (let i = 0; i < rawData.length; i++) {
    outputArray[i] = rawData.charCodeAt(i);
  }
  return outputArray;
}


export function isServiceWorkerAvailable() {
  return 'serviceWorker' in navigator;
}

// function isProductionEnv() {
//   try {
//     return typeof process !== 'undefined' && process.env && process.env.NODE_ENV === 'production';
//   } catch {
//     return false;
//   }
// }

// function isLocalhost() {
//   return (
//     location.hostname === 'localhost' ||
//     location.hostname === '127.0.0.1' ||
//     location.hostname === '[::1]'
//   );
// }

export async function registerServiceWorker() {
  if (!isServiceWorkerAvailable()) {
    console.log('Service Worker API unsupported');
    return;
  }

  try {
    const registration = await navigator.serviceWorker.register('/sw.bundle.js');
    console.log('Service worker telah terpasang', registration);
  } catch (error) {
    console.log('Failed to install service worker: ', error);
  }
}

// export async function registerServiceWorker() {
//   if (!isServiceWorkerAvailable()) {
//     console.log('Service Worker API unsupported');
//     return;
//   }

//   // Jika bukan production → unregister semua SW dan bersihkan cache (aman untuk dev)
//   if (!isProductionEnv()) {
//     try {
//       const regs = await navigator.serviceWorker.getRegistrations();
//       await Promise.all(regs.map(r => r.unregister()));
//       // optional: clear caches (hati-hati jika mau simpan cache dev)
//       if ('caches' in window) {
//         const keys = await caches.keys();
//         await Promise.all(keys.map(k => caches.delete(k)));
//       }
//       console.log('[Dev] Service workers unregistered and caches cleared.');
//     } catch (err) {
//       console.warn('[Dev] Error while unregistering service workers:', err);
//     }
//     return; // jangan register saat develop
//   }

//   // Production: hanya register kalau secure context (https) atau localhost (rare case)
//   const isSecure = location.protocol === 'https:' || isLocalhost();
//   if (!isSecure) {
//     console.warn('Not a secure context — service worker will not be registered.');
//     return;
//   }

//   try {
//     const registration = await navigator.serviceWorker.register('/sw.bundle.js');
//     console.log('Service worker registered (production):', registration);

//     // optional: listen for updates (berguna di production)
//     registration.addEventListener('updatefound', () => {
//       const newWorker = registration.installing;
//       if (newWorker) {
//         newWorker.addEventListener('statechange', () => {
//           if (newWorker.state === 'installed' && navigator.serviceWorker.controller) {
//             console.log('New service worker installed and waiting.');
//             // di sini bisa notify user bahwa ada update
//           }
//         });
//       }
//     });
//   } catch (error) {
//     console.error('Failed to register service worker:', error);
//   }
// }



