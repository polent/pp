import { registerSW } from 'virtual:pwa-register';

const UPDATE_THROTTLE_MS = 60_000;
const PERIODIC_CHECK_MS = 60 * 60 * 1000;

export interface PwaUpdater {
  applyPendingUpdate: () => void;
}

export function initPwaUpdates(
  canReloadNow: () => boolean = () => true,
): PwaUpdater {
  if (typeof window === 'undefined' || !('serviceWorker' in navigator)) {
    return { applyPendingUpdate: () => {} };
  }

  let lastCheckAt = 0;
  let pendingUpdate = false;

  const updateSW = registerSW({
    immediate: false,
    onNeedReload() {
      pendingUpdate = true;
      if (canReloadNow()) {
        pendingUpdate = false;
        updateSW(true).catch(() => {});
      }
    },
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

  return {
    applyPendingUpdate() {
      if (pendingUpdate && canReloadNow()) {
        pendingUpdate = false;
        updateSW(true).catch(() => {});
      }
    },
  };
}
