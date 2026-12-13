import type { Lang } from '../engine/state';

export interface LcdStrings {
  hatching: string;
  tapB: string;
  meal: string;
  snack: string;
  hungry: string;
  happy: string;
  disc: string;
  energy: string;
  health: string;
  age: string;
  weight: string;
  stage: string;
  stages: [string, string, string, string];
  guess: string;
  left: string;
  right: string;
  win: string;
  lose: string;
  clean: string;
  cured: string;
  scold: string;
  sleep: string;
  lightsOff: string;
  lightsOn: string;
  notifHungry: string;
  notifDirty: string;
  notifSick: string;
  bye: string;
  newEgg: string;
  hungryBadge: string;
  statusNav: string;
  notifDenied: string;
  notifUnsupported: string;
}

export interface AriaCopy {
  langGroup: string;
  shellGroup: string;
  shellMint: string;
  shellPurple: string;
  shellBeige: string;
  shellPink: string;
  soundOn: string;
  soundOff: string;
  notifyEnable: string;
  notifyEnabled: string;
  notifyDenied: string;
  notifyUnsupported: string;
  help: string;
  ledAlert: string;
  lcdIcons: [string, string, string, string, string, string, string];
  attentionIdle: string;
  attentionActive: string;
  btnA: string;
  btnB: string;
  btnC: string;
  installBanner: string;
  resetPet: string;
  closeDialog: string;
  srEgg: string;
  srDead: string;
  srSleeping: string;
  srAwake: string;
  srSick: string;
  srHungry: string;
  srMess: string;
  srFeedMenu: string;
  srGamePrompt: string;
  srGameResult: string;
  srStatusPage0: string;
  srStatusPage1: string;
}

export interface MainCopy {
  pageTitle: string;
  select: string;
  confirm: string;
  cancel: string;
  installTitle: string;
  installDesc: string;
  installBtn: string;
  installedBtn: string;
  modalInstallTitle: string;
  modalInstallDesc: string;
  modalOk: string;
  iosSteps: string;
  androidSteps: string;
  desktopSteps: string;
  resetTitle: string;
  resetText: string;
  resetCancel: string;
  resetConfirm: string;
  localOnly: string;
  imprint: string;
  aria: AriaCopy;
  lcd: LcdStrings;
}

export const I18N: Record<Lang, MainCopy> = {
  en: {
    pageTitle: 'PocketPal — Retro Virtual Pet',
    select: 'Select',
    confirm: 'Confirm',
    cancel: 'Cancel',
    installTitle: 'Install PocketPal',
    installDesc: 'Offline home screen app',
    installBtn: 'Install',
    installedBtn: 'Installed',
    modalInstallTitle: 'Add to Home Screen',
    modalInstallDesc: 'Fullscreen offline handheld mode',
    modalOk: 'Got It',
    iosSteps:
      '1. Tap the Share icon in Safari.\n2. Scroll down and tap "Add to Home Screen".\n3. Launch PocketPal from your home screen.',
    androidSteps:
      '1. Open the browser menu (⋮) in Chrome.\n2. Tap "Install app" or "Add to Home screen".\n3. Launch PocketPal as a standalone app.',
    desktopSteps:
      'Click the install icon in your browser address bar, or open this page on your phone to add PocketPal to your home screen.',
    resetTitle: 'Reset PocketPal?',
    resetText: "This hatches a fresh egg and clears your current pet's progress.",
    resetCancel: 'Keep Pet',
    resetConfirm: 'Reset Egg',
    localOnly: '100% On-Device • No Server',
    imprint: 'Imprint',
    aria: {
      langGroup: 'Language',
      shellGroup: 'Shell color',
      shellMint: 'Pastel Mint',
      shellPurple: 'Atomic Purple',
      shellBeige: 'Retro Beige',
      shellPink: 'Bubblegum Pink',
      soundOn: 'Mute sound',
      soundOff: 'Unmute sound',
      notifyEnable: 'Enable notifications',
      notifyEnabled: 'Notifications enabled',
      notifyDenied: 'Notifications blocked in browser settings',
      notifyUnsupported: 'Notifications not supported in this browser',
      help: 'How to use',
      ledAlert: 'Attention LED',
      lcdIcons: ['Feed', 'Play', 'Clean', 'Medicine', 'Lights', 'Status', 'Discipline'],
      attentionIdle: 'Attention indicator: idle',
      attentionActive: 'Attention indicator: care needed',
      btnA: 'Select (A)',
      btnB: 'Confirm (B)',
      btnC: 'Cancel (C)',
      installBanner: 'Install app banner',
      resetPet: 'Reset pet',
      closeDialog: 'Close dialog',
      srEgg: 'Egg waiting to hatch. Press Confirm (B) or wait.',
      srDead: 'PocketPal passed away. Press Confirm (B) for a new egg.',
      srSleeping: 'Sleeping',
      srAwake: 'Awake',
      srSick: 'sick',
      srHungry: 'hungry',
      srMess: 'needs cleaning',
      srFeedMenu: 'Feed menu. Selected:',
      srGamePrompt: 'Mini-game round {round} of 3. Left (A) or Right (B)?',
      srGameResult: 'Mini-game round {round} of 3: {result}.',
      srStatusPage0: 'Status page 1: {stage}, age {age} hours, weight {weight} grams, hunger {hunger}%, happiness {happiness}%, energy {energy}%.',
      srStatusPage1: 'Status page 2: discipline {discipline}%, health {health}%.',
    },
    lcd: {
      hatching: 'HATCHING!',
      tapB: 'PRESS B!',
      meal: 'MEAL',
      snack: 'SNACK',
      hungry: 'HUNGER',
      happy: 'HAPPY',
      disc: 'DISCIP',
      energy: 'ENERGY',
      health: 'HEALTH',
      age: 'AGE',
      weight: 'WEIGHT',
      stage: 'STAGE',
      stages: ['EGG', 'BABY', 'TEEN', 'ADULT'],
      guess: 'LEFT OR RIGHT?',
      left: 'A:LEFT',
      right: 'B:RIGHT',
      win: 'YOU WIN!',
      lose: 'MISSED!',
      clean: 'CLEANED!',
      cured: 'CURED!',
      scold: 'GOOD PAL!',
      sleep: 'ZZZ...',
      lightsOff: 'LIGHTS OFF',
      lightsOn: 'LIGHTS ON',
      notifHungry: 'Your PocketPal is hungry!',
      notifDirty: 'Your PocketPal needs cleaning!',
      notifSick: 'Your PocketPal needs medicine!',
      bye: 'BYE PAL...',
      newEgg: 'B: NEW EGG',
      hungryBadge: 'FEED!',
      statusNav: 'A/B: PAGE  C: EXIT',
      notifDenied: 'BLOCKED',
      notifUnsupported: 'NO NOTIF',
    },
  },
  de: {
    pageTitle: 'PocketPal — Retro Haustier',
    select: 'Wahl',
    confirm: 'OK',
    cancel: 'Zurück',
    installTitle: 'PocketPal installieren',
    installDesc: 'Offline auf dem Startbildschirm spielen',
    installBtn: 'Installieren',
    installedBtn: 'Installiert',
    modalInstallTitle: 'Zum Home-Bildschirm',
    modalInstallDesc: 'Vollbild-Modus ohne Browserleiste',
    modalOk: 'Verstanden',
    iosSteps:
      '1. Tippe in Safari auf "Teilen".\n2. Wähle "Zum Home-Bildschirm".\n3. Starte PocketPal direkt als App.',
    androidSteps:
      '1. Öffne das Chrome-Menü (⋮).\n2. Tippe auf "App installieren".\n3. Starte PocketPal im Vollbildmodus.',
    desktopSteps:
      'Klicke auf das Installieren-Symbol in der Adressleiste oder öffne die Seite auf deinem Smartphone.',
    resetTitle: 'PocketPal zurücksetzen?',
    resetText: 'Ein neues Ei schlüpft und der aktuelle Fortschritt wird gelöscht.',
    resetCancel: 'Behalten',
    resetConfirm: 'Neues Ei',
    localOnly: '100% Lokal • Kein Server',
    imprint: 'Impressum',
    aria: {
      langGroup: 'Sprache',
      shellGroup: 'Gehäusefarbe',
      shellMint: 'Pastell-Mint',
      shellPurple: 'Atomic Lila',
      shellBeige: 'Retro-Beige',
      shellPink: 'Kaugummi-Rosa',
      soundOn: 'Ton ausschalten',
      soundOff: 'Ton einschalten',
      notifyEnable: 'Benachrichtigungen aktivieren',
      notifyEnabled: 'Benachrichtigungen aktiviert',
      notifyDenied: 'Benachrichtigungen im Browser blockiert',
      notifyUnsupported: 'Benachrichtigungen in diesem Browser nicht unterstützt',
      help: 'Anleitung',
      ledAlert: 'Hinweis-LED',
      lcdIcons: ['Füttern', 'Spielen', 'Putzen', 'Medizin', 'Licht', 'Status', 'Disziplin'],
      attentionIdle: 'Hinweis-Anzeige: inaktiv',
      attentionActive: 'Hinweis-Anzeige: Pflege nötig',
      btnA: 'Wahl (A)',
      btnB: 'OK (B)',
      btnC: 'Zurück (C)',
      installBanner: 'App-Installationsbanner',
      resetPet: 'Haustier zurücksetzen',
      closeDialog: 'Dialog schließen',
      srEgg: 'Ei wartet aufs Schlüpfen. Drücke OK (B) oder warte.',
      srDead: 'PocketPal ist verstorben. Drücke OK (B) für ein neues Ei.',
      srSleeping: 'Schläft',
      srAwake: 'Wach',
      srSick: 'krank',
      srHungry: 'hungrig',
      srMess: 'muss geputzt werden',
      srFeedMenu: 'Fütter-Menü. Ausgewählt:',
      srGamePrompt: 'Minispiel Runde {round} von 3. Links (A) oder Rechts (B)?',
      srGameResult: 'Minispiel Runde {round} von 3: {result}.',
      srStatusPage0: 'Status Seite 1: {stage}, Alter {age} Stunden, Gewicht {weight} Gramm, Hunger {hunger}%, Glück {happiness}%, Energie {energy}%.',
      srStatusPage1: 'Status Seite 2: Disziplin {discipline}%, Gesundheit {health}%.',
    },
    lcd: {
      hatching: 'SCHLÜPFT!',
      tapB: 'DRÜCK B!',
      meal: 'ESSEN',
      snack: 'SNACK',
      hungry: 'HUNGER',
      happy: 'GLÜCK',
      disc: 'DISZIP',
      energy: 'ENERGIE',
      health: 'GESUND',
      age: 'ALTER',
      weight: 'GEWICHT',
      stage: 'STUFE',
      stages: ['EI', 'BABY', 'TEEN', 'GROSS'],
      guess: 'LINKS ODER RECHTS?',
      left: 'A:LINKS',
      right: 'B:RECHTS',
      win: 'GEWONNEN!',
      lose: 'DANEBEN!',
      clean: 'SAUBER!',
      cured: 'GEHEILT!',
      scold: 'BRAV!',
      sleep: 'ZZZ...',
      lightsOff: 'LICHT AUS',
      lightsOn: 'LICHT AN',
      notifHungry: 'Dein PocketPal hat Hunger!',
      notifDirty: 'Dein PocketPal muss geputzt werden!',
      notifSick: 'Dein PocketPal braucht Medizin!',
      bye: 'TSCHÜSS...',
      newEgg: 'B: NEUES EI',
      hungryBadge: 'HUNGER!',
      statusNav: 'A/B: SEITE C: ENDE',
      notifDenied: 'BLOCKIERT',
      notifUnsupported: 'KEIN PUSH',
    },
  },
};

export interface HowToUseCopy {
  pageTitle: string;
  langGroup: string;
  back: string;
  title: string;
  secButtons: string;
  btnA: [string, string];
  btnB: [string, string];
  btnC: [string, string];
  secIcons: string;
  icons: {
    feed: [string, string];
    play: [string, string];
    clean: [string, string];
    med: [string, string];
    light: [string, string];
    stat: [string, string];
    disc: [string, string];
  };
  secLife: string;
  life: [string, string, string];
  localOnly: string;
  imprint: string;
}

export const HOW_TO_USE_COPY: Record<Lang, HowToUseCopy> = {
  en: {
    pageTitle: 'How to Use — PocketPal',
    langGroup: 'Language',
    back: 'Back',
    title: 'How to Use',
    secButtons: '3 Hardware Buttons',
    btnA: ['Select', 'Cycle icons or move left'],
    btnB: ['Confirm', 'Run action or hatch egg'],
    btnC: ['Cancel', 'Return to main screen'],
    secIcons: 'LCD Care Icons',
    icons: {
      feed: ['Feed', 'Meal (+hunger) or Snack (+happy)'],
      play: ['Play', 'Guess Left (A) or Right (B)'],
      clean: ['Clean', 'Flush mess to protect health'],
      med: ['Medicine', 'Cure sickness & boost health'],
      light: ['Lights', 'Sleep mode to restore energy'],
      stat: ['Status', 'View age, weight & meters'],
      disc: ['Discipline', 'Praise or scold to build discipline'],
    },
    secLife: 'Life Cycle & Alerts',
    life: [
      'Evolves in real time: Egg → Baby → Teen → Adult.',
      'Below 25% hunger, PocketPal peeps, vibrates, and flashes FEED!.',
      'If health stays at 0% for 2 minutes, PocketPal passes away—press B to hatch a new egg.',
    ],
    localOnly: '100% On-Device • No Server',
    imprint: 'Imprint',
  },
  de: {
    pageTitle: 'Anleitung — PocketPal',
    langGroup: 'Sprache',
    back: 'Zurück',
    title: 'Anleitung',
    secButtons: '3 Hardware-Tasten',
    btnA: ['Wahl', 'Symbole wählen / Links'],
    btnB: ['OK', 'Aktion starten / Schlüpfen'],
    btnC: ['Zurück', 'Zur Hauptansicht'],
    secIcons: 'LCD-Pflegesymbole',
    icons: {
      feed: ['Füttern', 'Essen (+Hunger) oder Snack'],
      play: ['Spielen', 'Links (A) oder Rechts (B) raten'],
      clean: ['Putzen', 'Schmutz entfernen'],
      med: ['Medizin', 'Krankheit heilen'],
      light: ['Licht', 'Schlafmodus für Energie'],
      stat: ['Status', 'Alter, Gewicht & Balken'],
      disc: ['Disziplin', 'Loben oder ermahnen'],
    },
    secLife: 'Lebenszyklus & Alarme',
    life: [
      'Wächst in Echtzeit: Ei → Baby → Teen → Erwachsen.',
      'Unter 25% Hunger piepst, vibriert und blinkt HUNGER!.',
      'Bei 2 Minuten auf 0% Gesundheit endet das Leben – drücke B für ein neues Ei.',
    ],
    localOnly: '100% Lokal • Kein Server',
    imprint: 'Impressum',
  },
};
