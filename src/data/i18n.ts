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
}

export interface MainCopy {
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
  lcd: LcdStrings;
}

export const I18N: Record<Lang, MainCopy> = {
  en: {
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
    },
  },
  de: {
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
    },
  },
};

export interface HowToUseCopy {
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
  };
  secLife: string;
  life: [string, string, string];
  localOnly: string;
  imprint: string;
}

export const HOW_TO_USE_COPY: Record<Lang, HowToUseCopy> = {
  en: {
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
