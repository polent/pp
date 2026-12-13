import './styles/main.css';
import { playSfx, triggerHaptic } from './audio/sfx';
import { I18N } from './data/i18n';
import {
  advanceGameRound,
  pressA,
  pressB,
  pressC,
  type ActionEffects,
} from './engine/actions';
import { applyElapsedTime, needsCare } from './engine/simulation';
import {
  createInitialUiState,
  loadState,
  resetPetKeepingPrefs,
  saveState,
  type Lang,
  type ShellColor,
} from './engine/state';
import { hydrateIcons, setIcon } from './ui/icons';
import { initPwaUpdates } from './pwa/register';
import { renderLCD } from './ui/lcdRenderer';

interface BeforeInstallPromptEvent extends Event {
  prompt(): Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

const SHELL_CLASSES: Record<ShellColor, { bg: string; theme: string }> = {
  mint: { bg: 'bg-shell-mint', theme: '#A8D5C2' },
  purple: { bg: 'bg-shell-purple', theme: '#9B8AD4' },
  beige: { bg: 'bg-shell-beige', theme: '#E5DEC9' },
  pink: { bg: 'bg-shell-pink', theme: '#F2B5C4' },
};

const LANG_ACTIVE_CLASS =
  'min-h-6 px-gutter-sm py-1 rounded-full font-label text-label-sm bg-light-primary text-light-on-primary transition-colors duration-state-change';
const LANG_INACTIVE_CLASS =
  'min-h-6 px-gutter-sm py-1 rounded-full font-label text-label-sm text-light-on-surface-variant hover:text-light-on-surface transition-colors duration-state-change';

function getEl<T extends HTMLElement>(id: string): T {
  const el = document.getElementById(id);
  if (!el) throw new Error(`Missing element #${id}`);
  return el as T;
}

function main(): void {
  initPwaUpdates();
  hydrateIcons();

  let state = loadState();
  const ui = createInitialUiState();
  let gameTimerId: number | null = null;
  let deferredPrompt: BeforeInstallPromptEvent | null = null;
  let isInstalled =
    window.matchMedia?.('(display-mode: standalone)').matches ||
    (navigator as Navigator & { standalone?: boolean }).standalone === true;

  const canvas = getEl<HTMLCanvasElement>('lcd-canvas');
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas 2D context unavailable');
  const lcdCtx = ctx;

  function clearGameTimer(): void {
    if (gameTimerId !== null) {
      window.clearTimeout(gameTimerId);
      gameTimerId = null;
    }
  }

  function showFlash(text: string, durationMs: number = 1300): void {
    ui.mode = 'flash';
    ui.flashText = text;
    ui.flashUntil = Date.now() + durationMs;
  }

  function updateLCDIcons(): void {
    document.querySelectorAll<HTMLElement>('.lcd-icon').forEach((el) => {
      const idx = Number(el.dataset.lcdIdx);
      if (idx === ui.selectedIcon) {
        el.classList.remove('text-lcd-pixel/35');
        el.classList.add('text-lcd-pixel', 'bg-lcd-pixel/15');
      } else {
        el.classList.add('text-lcd-pixel/35');
        el.classList.remove('text-lcd-pixel', 'bg-lcd-pixel/15');
      }
    });

    const careNeeded = needsCare(state);
    const attnEl = getEl<HTMLElement>('lcd-attention');
    const ledEl = getEl<HTMLElement>('led-alert');
    if (careNeeded) {
      attnEl.classList.remove('text-lcd-pixel/25');
      attnEl.classList.add('text-lcd-pixel');
      ledEl.classList.remove('bg-light-on-surface/20');
      ledEl.classList.add('bg-light-error');
    } else {
      attnEl.classList.add('text-lcd-pixel/25');
      attnEl.classList.remove('text-lcd-pixel');
      ledEl.classList.add('bg-light-on-surface/20');
      ledEl.classList.remove('bg-light-error');
    }

    const glass = getEl<HTMLElement>('lcd-glass');
    if (state.sleeping) {
      glass.classList.remove('bg-lcd-bg');
      glass.classList.add('bg-lcd-bg-sleep');
    } else {
      glass.classList.add('bg-lcd-bg');
      glass.classList.remove('bg-lcd-bg-sleep');
    }
  }

  function redraw(): void {
    updateLCDIcons();
    renderLCD(lcdCtx, state, ui, Date.now());
  }

  function handleEffects(effects: ActionEffects): void {
    if (effects.cancelGameTimer) clearGameTimer();
    if (effects.haptic !== undefined) triggerHaptic(effects.haptic);
    if (effects.sfx) playSfx(effects.sfx, state.muted);
    if (effects.flashKey) {
      showFlash(I18N[state.lang].lcd[effects.flashKey], effects.flashDurationMs);
    }
    if (effects.save) saveState(state);
    if (effects.scheduleNextRound) {
      clearGameTimer();
      gameTimerId = window.setTimeout(() => {
        gameTimerId = null;
        if (ui.mode !== 'game') return;
        const finished = advanceGameRound(state, ui);
        if (finished) saveState(state);
        redraw();
      }, 900);
    }
    redraw();
  }

  function maybeHungryVibration(now: number): void {
    if (state.dead || state.stage === 0 || state.sleeping || state.hunger >= 25) return;
    if (now - ui.lastHungryBuzzAt < 30000) return;
    ui.lastHungryBuzzAt = now;
    triggerHaptic([160, 80, 160]);
    playSfx('hungryPeep', state.muted);
  }

  function maybeSendNotification(now: number): void {
    if (now - ui.lastNotifAt < 60000) return;
    if (typeof Notification === 'undefined' || Notification.permission !== 'granted') return;
    const t = I18N[state.lang].lcd;
    let msg = '';
    if (state.sick) msg = t.notifSick;
    else if (state.poopCount > 0) msg = t.notifDirty;
    else if (state.hunger < 25) msg = t.notifHungry;
    if (msg) {
      ui.lastNotifAt = now;
      try {
        new Notification('PocketPal', { body: msg });
      } catch {
        // Ignore notification errors in restricted contexts
      }
    }
  }

  function tickSimulation(now: number = Date.now()): void {
    const res = applyElapsedTime(state, now);
    if (!res.changed) return;

    for (const ev of res.events) {
      if (ev === 'hatched') {
        playSfx('hatch', state.muted);
        showFlash(I18N[state.lang].lcd.hatching, 1800);
      } else if (ev === 'died') {
        clearGameTimer();
        ui.mode = 'idle';
        ui.selectedIcon = -1;
        playSfx('farewell', state.muted);
      }
    }

    if (!state.dead && state.stage > 0) {
      maybeHungryVibration(now);
      maybeSendNotification(now);
    }
    saveState(state);
  }

  function updateInstallButton(): void {
    const btn = getEl<HTMLButtonElement>('btn-install');
    const lbl = getEl<HTMLElement>('lbl-install');
    const t = I18N[state.lang];
    btn.disabled = isInstalled;
    lbl.textContent = isInstalled ? t.installedBtn : t.installBtn;
  }

  function applyShell(shellKey: string): void {
    const validKey: ShellColor = shellKey in SHELL_CLASSES ? (shellKey as ShellColor) : 'mint';
    state.shell = validKey;
    const el = getEl<HTMLElement>('device-shell');
    Object.values(SHELL_CLASSES).forEach((c) => el.classList.remove(c.bg));
    el.classList.add(SHELL_CLASSES[validKey].bg);
    if (validKey === 'purple') el.classList.add('device-casing-atomic');
    else el.classList.remove('device-casing-atomic');

    getEl<HTMLMetaElement>('meta-theme-color').setAttribute(
      'content',
      SHELL_CLASSES[validKey].theme,
    );

    document.querySelectorAll<HTMLElement>('[data-shell]').forEach((b) => {
      const swatch = b.querySelector<HTMLElement>('[data-shell-swatch]') ?? b;
      const isSelected = b.dataset.shell === validKey;
      b.setAttribute('aria-pressed', String(isSelected));
      if (isSelected) {
        swatch.classList.add('border-2', 'border-light-on-surface');
        swatch.classList.remove('border', 'border-light-outline');
      } else {
        swatch.classList.remove('border-2', 'border-light-on-surface');
        swatch.classList.add('border', 'border-light-outline');
      }
    });
    saveState(state);
  }

  function applyLanguage(lang: Lang): void {
    state.lang = lang === 'de' ? 'de' : 'en';
    const t = I18N[state.lang];
    document.documentElement.lang = state.lang;
    getEl('lbl-btn-a').textContent = t.select;
    getEl('lbl-btn-b').textContent = t.confirm;
    getEl('lbl-btn-c').textContent = t.cancel;
    getEl('pwa-title').textContent = t.installTitle;
    getEl('pwa-desc').textContent = t.installDesc;
    updateInstallButton();
    getEl('modal-install-title').textContent = t.modalInstallTitle;
    getEl('modal-install-desc').textContent = t.modalInstallDesc;
    getEl('lbl-modal-ok').textContent = t.modalOk;
    getEl('modal-reset-title').textContent = t.resetTitle;
    getEl('modal-reset-text').textContent = t.resetText;
    getEl('lbl-reset-cancel').textContent = t.resetCancel;
    getEl('lbl-reset-confirm').textContent = t.resetConfirm;
    getEl('lbl-local-only').textContent = t.localOnly;
    getEl('link-imprint').textContent = t.imprint;

    const btnEn = getEl('lang-en');
    const btnDe = getEl('lang-de');
    if (state.lang === 'en') {
      btnEn.className = LANG_ACTIVE_CLASS;
      btnDe.className = LANG_INACTIVE_CLASS;
    } else {
      btnDe.className = LANG_ACTIVE_CLASS;
      btnEn.className = LANG_INACTIVE_CLASS;
    }
    saveState(state);
    renderLCD(lcdCtx, state, ui, Date.now());
  }

  function updateAudioIcon(): void {
    setIcon(getEl('icon-sound'), state.muted ? 'volume_off' : 'volume_up');
  }

  function updateNotifyIcon(): void {
    const granted =
      typeof Notification !== 'undefined' && Notification.permission === 'granted';
    setIcon(
      getEl('icon-notify'),
      granted ? 'notifications_active' : 'notifications_off',
    );
  }

  // Hardware buttons A, B, C
  getEl('hw-btn-a').addEventListener('click', () => {
    handleEffects(pressA(state, ui));
  });
  getEl('hw-btn-b').addEventListener('click', () => {
    const res = pressB(state, ui, Date.now());
    state = res.state;
    handleEffects(res.effects);
  });
  getEl('hw-btn-c').addEventListener('click', () => {
    handleEffects(pressC(ui));
  });

  // Direct tap on LCD top/bottom icons
  document.querySelectorAll<HTMLElement>('.lcd-icon').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (state.dead || state.stage === 0) return;
      clearGameTimer();
      ui.mode = 'idle';
      ui.gameResult = null;
      ui.selectedIcon = Number(btn.dataset.lcdIdx);
      const res = pressB(state, ui, Date.now());
      state = res.state;
      handleEffects(res.effects);
    });
  });

  // Shell color buttons
  document.querySelectorAll<HTMLElement>('[data-shell]').forEach((btn) => {
    btn.addEventListener('click', () => {
      triggerHaptic(12);
      applyShell(btn.dataset.shell ?? 'mint');
    });
  });

  // Language buttons
  getEl('lang-en').addEventListener('click', () => applyLanguage('en'));
  getEl('lang-de').addEventListener('click', () => applyLanguage('de'));

  // Sound & Notifications
  getEl('btn-sound').addEventListener('click', () => {
    state.muted = !state.muted;
    updateAudioIcon();
    if (!state.muted) playSfx('select', state.muted);
    saveState(state);
  });

  getEl('btn-notify').addEventListener('click', () => {
    if (typeof Notification === 'undefined') return;
    Notification.requestPermission()
      .then(() => {
        updateNotifyIcon();
      })
      .catch(() => {});
  });

  // PWA Install Prompt & Instructions Modal
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferredPrompt = e as BeforeInstallPromptEvent;
  });

  window.addEventListener('appinstalled', () => {
    isInstalled = true;
    deferredPrompt = null;
    updateInstallButton();
  });

  const modalInstall = getEl<HTMLDialogElement>('modal-install');
  getEl('btn-install').addEventListener('click', () => {
    if (isInstalled) return;
    if (deferredPrompt) {
      deferredPrompt
        .prompt()
        .then(() => deferredPrompt?.userChoice)
        .then((choice) => {
          if (choice?.outcome === 'accepted') {
            isInstalled = true;
            updateInstallButton();
          }
          deferredPrompt = null;
        })
        .catch(() => {
          deferredPrompt = null;
        });
      return;
    }
    const ua = navigator.userAgent || '';
    const t = I18N[state.lang];
    let steps = t.desktopSteps;
    if (/iPad|iPhone|iPod/.test(ua)) steps = t.iosSteps;
    else if (/Android/.test(ua)) steps = t.androidSteps;
    const stepsEl = getEl('modal-install-steps');
    stepsEl.textContent = steps;
    stepsEl.style.whiteSpace = 'pre-line';
    modalInstall.showModal();
  });
  getEl('modal-install-close').addEventListener('click', () => modalInstall.close());
  getEl('modal-install-ok').addEventListener('click', () => modalInstall.close());

  // Reset Modal
  const modalReset = getEl<HTMLDialogElement>('modal-reset');
  getEl('btn-reset-trigger').addEventListener('click', () => modalReset.showModal());
  getEl('modal-reset-cancel').addEventListener('click', () => modalReset.close());
  getEl('modal-reset-confirm').addEventListener('click', () => {
    clearGameTimer();
    state = resetPetKeepingPrefs(state, Date.now());
    ui.mode = 'idle';
    ui.selectedIcon = -1;
    ui.gameResult = null;
    saveState(state);
    modalReset.close();
    redraw();
  });

  // Init & Loop
  applyShell(state.shell);
  applyLanguage(state.lang);
  updateAudioIcon();
  updateNotifyIcon();
  tickSimulation(Date.now());
  redraw();

  if (document.fonts?.ready) {
    document.fonts.ready.then(() => {
      renderLCD(lcdCtx, state, ui, Date.now());
    });
  }

  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') {
      tickSimulation(Date.now());
      redraw();
    }
  });

  window.setInterval(() => {
    ui.animFrame += 1;
    tickSimulation(Date.now());
    redraw();
  }, 650);
}

main();
