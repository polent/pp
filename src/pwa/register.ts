import { registerSW } from 'virtual:pwa-register';

const UPDATE_THROTTLE_MS = 60_000;
const PERIODIC_CHECK_MS = 60 * 60 * 1000;

export function initPwaUpdates(): void {
  if (typeof window === 'undefined' || !('serviceWorker' in navigator)) {
    return;
  }

  let lastCheckAt = 0;

  registerSW({
    immediate: false,
    onRegisteredSW(_swUrl, registration) {
      if (!registration) return;

      const checkForUpdate = (): void => {
        if (typeof navigator !== 'undefined' && navigator.onLine === false) {
          return;
        }
        const now = Date.now();
        if (now - lastCheckAt < UPDATE_THROTTLE_MS) {
          return;
        }
        lastCheckAt = now;
        registration.update().catch(() => {});
      };

      document.addEventListener('visibilitychange', () => {
        if (document.visibilityState === 'visible') {
          checkForUpdate();
        }
      });

      window.addEventListener('online', () => {
        checkForUpdate();
      });

      window.setInterval(() => {
        checkForUpdate();
      }, PERIODIC_CHECK_MS);
    },
  });
}
