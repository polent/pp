import './styles/main.css';
import { playSfx, triggerHaptic, unlockAudio } from './audio/sfx';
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
  STORAGE_KEY,
  type Lang,
  type ShellColor,
} from './engine/state';
import { initPwaUpdates } from './pwa/register';
import { hydrateIcons, setIcon } from './ui/icons';
import { describeLCD, renderLCD } from './ui/lcdRenderer';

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

const PASSIVE_SAVE_INTERVAL_MS = 15_000;

function getEl<T extends HTMLElement>(id: string): T {
  const el = document.getElementById(id);
  if (!el) throw new Error(`Missing element #${id}`);
  return el as T;
}

function isIosDevice(): boolean {
  const ua = navigator.userAgent || '';
  return (
    /iPad|iPhone|iPod/.test(ua) ||
    (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)
  );
}

function main(): void {
  hydrateIcons();

  let state = loadState();
  const ui = createInitialUiState();
  let gameTimerId: number | null = null;
  let lastSavedAt = 0;
  let dirty = false;
  let lastLcdLabel = '';
  let lastLiveText = '';
  let deferredPrompt: BeforeInstallPromptEvent | null = null;
  let isInstalled =
    window.matchMedia?.('(display-mode: standalone)').matches ||
    (navigator as Navigator & { standalone?: boolean }).standalone === true;

  const motionQuery = window.matchMedia?.('(prefers-reduced-motion: reduce)');
  let reducedMotion = motionQuery?.matches ?? false;

  const canvas = getEl<HTMLCanvasElement>('lcd-canvas');
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas 2D context unavailable');
  const lcdCtx = ctx;

  // Cached DOM references
  const lcdIcons = Array.from(document.querySelectorAll<HTMLElement>('.lcd-icon'));
  const shellBtns = Array.from(document.querySelectorAll<HTMLElement>('[data-shell]'));
  const attnEl = getEl<HTMLElement>('lcd-attention');
  const ledEl = getEl<HTMLElement>('led-alert');
  const glassEl = getEl<HTMLElement>('lcd-glass');
  const liveEl = getEl<HTMLElement>('lcd-live');
  const deviceShell = getEl<HTMLElement>('device-shell');
  const metaTheme = getEl<HTMLMetaElement>('meta-theme-color');
  const groupLang = getEl<HTMLElement>('group-lang');
  const groupShell = getEl<HTMLElement>('group-shell');
  const btnEn = getEl<HTMLButtonElement>('lang-en');
  const btnDe = getEl<HTMLButtonElement>('lang-de');
  const btnSound = getEl<HTMLButtonElement>('btn-sound');
  const iconSound = getEl<HTMLElement>('icon-sound');
  const btnNotify = getEl<HTMLButtonElement>('btn-notify');
  const iconNotify = getEl<HTMLElement>('icon-notify');
  const btnHelp = getEl<HTMLAnchorElement>('btn-help');
  const hwBtnA = getEl<HTMLButtonElement>('hw-btn-a');
  const hwBtnB = getEl<HTMLButtonElement>('hw-btn-b');
  const hwBtnC = getEl<HTMLButtonElement>('hw-btn-c');
  const lblBtnA = getEl<HTMLElement>('lbl-btn-a');
  const lblBtnB = getEl<HTMLElement>('lbl-btn-b');
  const lblBtnC = getEl<HTMLElement>('lbl-btn-c');
  const pwaBanner = getEl<HTMLElement>('pwa-banner');
  const pwaTitle = getEl<HTMLElement>('pwa-title');
  const pwaDesc = getEl<HTMLElement>('pwa-desc');
  const btnInstall = getEl<HTMLButtonElement>('btn-install');
  const lblInstall = getEl<HTMLElement>('lbl-install');
  const btnResetTrigger = getEl<HTMLButtonElement>('btn-reset-trigger');
  const lblLocalOnly = getEl<HTMLElement>('lbl-local-only');
  const linkImprint = getEl<HTMLAnchorElement>('link-imprint');
  const modalInstall = getEl<HTMLDialogElement>('modal-install');
  const modalInstallTitle = getEl<HTMLElement>('modal-install-title');
  const modalInstallDesc = getEl<HTMLElement>('modal-install-desc');
  const modalInstallClose = getEl<HTMLButtonElement>('modal-install-close');
  const modalInstallSteps = getEl<HTMLElement>('modal-install-steps');
  const modalInstallOk = getEl<HTMLButtonElement>('modal-install-ok');
  const lblModalOk = getEl<HTMLElement>('lbl-modal-ok');
  const modalReset = getEl<HTMLDialogElement>('modal-reset');
  const modalResetTitle = getEl<HTMLElement>('modal-reset-title');
  const modalResetText = getEl<HTMLElement>('modal-reset-text');
  const modalResetCancel = getEl<HTMLButtonElement>('modal-reset-cancel');
  const lblResetCancel = getEl<HTMLElement>('lbl-reset-cancel');
  const modalResetConfirm = getEl<HTMLButtonElement>('modal-reset-confirm');
  const lblResetConfirm = getEl<HTMLElement>('lbl-reset-confirm');

  const pwaUpdater = initPwaUpdates(
    () => ui.mode === 'idle' && !modalInstall.open && !modalReset.open,
  );

  function persistState(force: boolean = false, now: number = Date.now()): void {
    dirty = true;
    if (!force && now - lastSavedAt < PASSIVE_SAVE_INTERVAL_MS) return;
    saveState(state);
    lastSavedAt = now;
    dirty = false;
  }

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
    const aria = I18N[state.lang].aria;
    for (const el of lcdIcons) {
      const idx = Number(el.dataset.lcdIdx);
      if (idx === ui.selectedIcon) {
        el.classList.remove('text-lcd-pixel/70');
        el.classList.add('text-lcd-pixel', 'bg-lcd-pixel/15', 'ring-1', 'ring-lcd-pixel/60');
        el.setAttribute('aria-current', 'true');
      } else {
        el.classList.add('text-lcd-pixel/70');
        el.classList.remove('text-lcd-pixel', 'bg-lcd-pixel/15', 'ring-1', 'ring-lcd-pixel/60');
        el.removeAttribute('aria-current');
      }
    }

    const careNeeded = needsCare(state);
    attnEl.setAttribute('aria-label', careNeeded ? aria.attentionActive : aria.attentionIdle);
    if (careNeeded) {
      attnEl.classList.remove('text-lcd-pixel/60');
      attnEl.classList.add('text-lcd-pixel');
      ledEl.classList.remove('bg-light-on-surface/20');
      ledEl.classList.add('bg-light-error');
    } else {
      attnEl.classList.add('text-lcd-pixel/60');
      attnEl.classList.remove('text-lcd-pixel');
      ledEl.classList.add('bg-light-on-surface/20');
      ledEl.classList.remove('bg-light-error');
    }

    if (state.sleeping) {
      glassEl.classList.remove('bg-lcd-bg');
      glassEl.classList.add('bg-lcd-bg-sleep');
    } else {
      glassEl.classList.add('bg-lcd-bg');
      glassEl.classList.remove('bg-lcd-bg-sleep');
    }
  }

  function redraw(announce: boolean = false, now: number = Date.now()): void {
    updateLCDIcons();
    renderLCD(lcdCtx, state, ui, now, reducedMotion);

    const summary = describeLCD(state, ui, now);
    if (summary !== lastLcdLabel) {
      canvas.setAttribute('aria-label', summary);
      lastLcdLabel = summary;
    }
    if (announce && summary !== lastLiveText) {
      liveEl.textContent = summary;
      lastLiveText = summary;
    }

    pwaUpdater.applyPendingUpdate();
  }

  function handleEffects(effects: ActionEffects): void {
    if (effects.cancelGameTimer) clearGameTimer();
    if (effects.haptic !== undefined) triggerHaptic(effects.haptic);
    if (effects.sfx) playSfx(effects.sfx, state.muted, true);
    if (effects.flashKey) {
      showFlash(I18N[state.lang].lcd[effects.flashKey], effects.flashDurationMs);
    }
    if (effects.save) persistState(true);
    if (effects.scheduleNextRound) {
      clearGameTimer();
      gameTimerId = window.setTimeout(() => {
        gameTimerId = null;
        if (ui.mode !== 'game') return;
        const finished = advanceGameRound(state, ui);
        if (finished) persistState(true);
        redraw(true);
      }, 900);
    }
    redraw(true);
  }

  function maybeHungryVibration(now: number): void {
    if (state.dead || state.stage === 0 || state.sleeping || state.hunger >= 25) return;
    if (now - ui.lastHungryBuzzAt < 30000) return;
    ui.lastHungryBuzzAt = now;
    triggerHaptic([160, 80, 160]);
    playSfx('hungryPeep', state.muted, false);
  }

  function showNotificationMessage(msg: string): void {
    const showFallback = (): void => {
      try {
        new Notification('PocketPal', { body: msg, icon: './icons/icon-192.png' });
      } catch {
        // Ignore notification errors in restricted contexts
      }
    };

    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.ready
        .then((reg) => {
          if (typeof reg.showNotification === 'function') {
            return reg.showNotification('PocketPal', {
              body: msg,
              icon: './icons/icon-192.png',
            });
          }
          showFallback();
          return undefined;
        })
        .catch(() => {
          showFallback();
        });
      return;
    }

    showFallback();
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
      showNotificationMessage(msg);
    }
  }

  function tickSimulation(now: number = Date.now()): boolean {
    const res = applyElapsedTime(state, now);
    if (!res.changed) return false;

    for (const ev of res.events) {
      if (ev === 'hatched') {
        playSfx('hatch', state.muted, false);
        showFlash(I18N[state.lang].lcd.hatching, 1800);
      } else if (ev === 'died') {
        clearGameTimer();
        ui.mode = 'idle';
        ui.selectedIcon = -1;
        playSfx('farewell', state.muted, false);
      }
    }

    if (!state.dead && state.stage > 0) {
      maybeHungryVibration(now);
      maybeSendNotification(now);
    }

    persistState(res.events.length > 0, now);
    return res.events.length > 0;
  }

  function updateInstallButton(): void {
    const t = I18N[state.lang];
    btnInstall.disabled = isInstalled;
    lblInstall.textContent = isInstalled ? t.installedBtn : t.installBtn;
  }

  function applyShell(shellKey: string, persist: boolean = true): void {
    const validKey: ShellColor = shellKey in SHELL_CLASSES ? (shellKey as ShellColor) : 'mint';
    state.shell = validKey;
    Object.values(SHELL_CLASSES).forEach((c) => deviceShell.classList.remove(c.bg));
    deviceShell.classList.add(SHELL_CLASSES[validKey].bg);
    if (validKey === 'purple') deviceShell.classList.add('device-casing-atomic');
    else deviceShell.classList.remove('device-casing-atomic');

    metaTheme.setAttribute('content', SHELL_CLASSES[validKey].theme);

    for (const b of shellBtns) {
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
    }
    if (persist) persistState(true);
  }

  function updateAudioIcon(): void {
    const aria = I18N[state.lang].aria;
    setIcon(iconSound, state.muted ? 'volume_off' : 'volume_up');
    btnSound.setAttribute('aria-pressed', String(!state.muted));
    btnSound.setAttribute('aria-label', state.muted ? aria.soundOff : aria.soundOn);
  }

  function updateNotifyIcon(): void {
    const aria = I18N[state.lang].aria;
    const supported = typeof Notification !== 'undefined';
    const perm = supported ? Notification.permission : 'denied';
    const granted = supported && perm === 'granted';
    setIcon(iconNotify, granted ? 'notifications_active' : 'notifications_off');
    btnNotify.setAttribute('aria-pressed', String(granted));
    if (!supported) {
      btnNotify.setAttribute('aria-label', aria.notifyUnsupported);
    } else if (perm === 'denied') {
      btnNotify.setAttribute('aria-label', aria.notifyDenied);
    } else {
      btnNotify.setAttribute('aria-label', granted ? aria.notifyEnabled : aria.notifyEnable);
    }
  }

  function applyLanguage(lang: Lang, persist: boolean = true): void {
    state.lang = lang === 'de' ? 'de' : 'en';
    const t = I18N[state.lang];
    const aria = t.aria;
    document.documentElement.lang = state.lang;
    document.title = t.pageTitle;

    lblBtnA.textContent = t.select;
    lblBtnB.textContent = t.confirm;
    lblBtnC.textContent = t.cancel;
    hwBtnA.setAttribute('aria-label', aria.btnA);
    hwBtnB.setAttribute('aria-label', aria.btnB);
    hwBtnC.setAttribute('aria-label', aria.btnC);

    groupLang.setAttribute('aria-label', aria.langGroup);
    groupShell.setAttribute('aria-label', aria.shellGroup);
    const shellLabels: Record<ShellColor, string> = {
      mint: aria.shellMint,
      purple: aria.shellPurple,
      beige: aria.shellBeige,
      pink: aria.shellPink,
    };
    for (const b of shellBtns) {
      const key = b.dataset.shell as ShellColor | undefined;
      if (key && key in shellLabels) {
        b.setAttribute('aria-label', shellLabels[key]);
      }
    }
    for (const el of lcdIcons) {
      const idx = Number(el.dataset.lcdIdx);
      if (idx >= 0 && idx < aria.lcdIcons.length) {
        el.setAttribute('aria-label', aria.lcdIcons[idx]);
      }
    }

    btnHelp.setAttribute('aria-label', aria.help);
    ledEl.setAttribute('title', aria.ledAlert);
    pwaBanner.setAttribute('aria-label', aria.installBanner);
    btnResetTrigger.setAttribute('aria-label', aria.resetPet);
    modalInstallClose.setAttribute('aria-label', aria.closeDialog);

    pwaTitle.textContent = t.installTitle;
    pwaDesc.textContent = t.installDesc;
    updateInstallButton();
    modalInstallTitle.textContent = t.modalInstallTitle;
    modalInstallDesc.textContent = t.modalInstallDesc;
    lblModalOk.textContent = t.modalOk;
    modalResetTitle.textContent = t.resetTitle;
    modalResetText.textContent = t.resetText;
    lblResetCancel.textContent = t.resetCancel;
    lblResetConfirm.textContent = t.resetConfirm;
    lblLocalOnly.textContent = t.localOnly;
    linkImprint.textContent = t.imprint;

    btnEn.setAttribute('aria-pressed', String(state.lang === 'en'));
    btnDe.setAttribute('aria-pressed', String(state.lang === 'de'));
    if (state.lang === 'en') {
      btnEn.className = LANG_ACTIVE_CLASS;
      btnDe.className = LANG_INACTIVE_CLASS;
    } else {
      btnDe.className = LANG_ACTIVE_CLASS;
      btnEn.className = LANG_INACTIVE_CLASS;
    }

    updateAudioIcon();
    updateNotifyIcon();
    if (persist) persistState(true);
    redraw(true);
  }

  // Hardware buttons A, B, C
  hwBtnA.addEventListener('click', () => {
    unlockAudio();
    handleEffects(pressA(state, ui));
  });
  hwBtnB.addEventListener('click', () => {
    unlockAudio();
    const res = pressB(state, ui, Date.now());
    state = res.state;
    handleEffects(res.effects);
  });
  hwBtnC.addEventListener('click', () => {
    unlockAudio();
    handleEffects(pressC(ui));
  });

  // Direct tap on LCD top/bottom icons
  for (const btn of lcdIcons) {
    btn.addEventListener('click', () => {
      if (state.dead || state.stage === 0) return;
      unlockAudio();
      clearGameTimer();
      ui.mode = 'idle';
      ui.gameResult = null;
      ui.selectedIcon = Number(btn.dataset.lcdIdx);
      const res = pressB(state, ui, Date.now());
      state = res.state;
      handleEffects(res.effects);
    });
  }

  // Shell color buttons
  for (const btn of shellBtns) {
    btn.addEventListener('click', () => {
      triggerHaptic(12);
      applyShell(btn.dataset.shell ?? 'mint', true);
    });
  }

  // Language buttons
  btnEn.addEventListener('click', () => applyLanguage('en', true));
  btnDe.addEventListener('click', () => applyLanguage('de', true));

  // Sound & Notifications
  btnSound.addEventListener('click', () => {
    state.muted = !state.muted;
    updateAudioIcon();
    if (!state.muted) {
      unlockAudio();
      playSfx('select', state.muted, true);
    }
    persistState(true);
  });

  btnNotify.addEventListener('click', () => {
    const t = I18N[state.lang].lcd;
    if (typeof Notification === 'undefined') {
      showFlash(t.notifUnsupported, 1400);
      redraw(true);
      return;
    }
    if (Notification.permission === 'denied') {
      updateNotifyIcon();
      showFlash(t.notifDenied, 1400);
      redraw(true);
      return;
    }
    Notification.requestPermission()
      .then((perm) => {
        updateNotifyIcon();
        if (perm === 'denied') {
          showFlash(t.notifDenied, 1400);
          redraw(true);
        }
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

  btnInstall.addEventListener('click', () => {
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
    if (isIosDevice()) steps = t.iosSteps;
    else if (/Android/.test(ua)) steps = t.androidSteps;
    modalInstallSteps.textContent = steps;
    modalInstall.showModal();
  });
  modalInstallClose.addEventListener('click', () => modalInstall.close());
  modalInstallOk.addEventListener('click', () => modalInstall.close());
  modalInstall.addEventListener('close', () => pwaUpdater.applyPendingUpdate());

  // Reset Modal
  btnResetTrigger.addEventListener('click', () => modalReset.showModal());
  modalResetCancel.addEventListener('click', () => modalReset.close());
  modalResetConfirm.addEventListener('click', () => {
    unlockAudio();
    clearGameTimer();
    state = resetPetKeepingPrefs(state, Date.now());
    ui.mode = 'idle';
    ui.selectedIcon = -1;
    ui.gameResult = null;
    persistState(true);
    modalReset.close();
    redraw(true);
  });
  modalReset.addEventListener('close', () => pwaUpdater.applyPendingUpdate());

  // Multi-tab sync
  window.addEventListener('storage', (e) => {
    if (e.key !== STORAGE_KEY) return;
    clearGameTimer();
    state = loadState();
    ui.mode = 'idle';
    ui.selectedIcon = -1;
    ui.gameResult = null;
    applyShell(state.shell, false);
    applyLanguage(state.lang, false);
    redraw(true);
  });

  motionQuery?.addEventListener?.('change', (e) => {
    reducedMotion = e.matches;
    redraw(false);
  });

  // Init & Loop
  applyShell(state.shell, false);
  applyLanguage(state.lang, false);
  tickSimulation(Date.now());
  redraw(true);

  if (document.fonts?.ready) {
    document.fonts.ready.then(() => {
      renderLCD(lcdCtx, state, ui, Date.now(), reducedMotion);
    });
  }

  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') {
      if (dirty) persistState(true);
      return;
    }
    if (document.visibilityState === 'visible') {
      const importantEvent = tickSimulation(Date.now());
      redraw(importantEvent);
    }
  });

  window.addEventListener('pagehide', () => {
    if (dirty) persistState(true);
  });

  window.setInterval(() => {
    if (document.hidden) return;
    ui.animFrame += 1;
    const importantEvent = tickSimulation(Date.now());
    redraw(importantEvent);
  }, 650);
}

main();
