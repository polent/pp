export type Lang = 'en' | 'de';
export type ShellColor = 'mint' | 'purple' | 'beige' | 'pink';
export type PetStage = 0 | 1 | 2 | 3; // 0=Egg, 1=Baby, 2=Teen, 3=Adult
export type UiMode = 'idle' | 'feedMenu' | 'game' | 'status' | 'flash';

export interface PetState {
  lang: Lang;
  shell: ShellColor;
  muted: boolean;
  stage: PetStage;
  bornAt: number;
  lastTick: number;
  hunger: number;
  happiness: number;
  discipline: number;
  energy: number;
  health: number;
  weight: number;
  poopCount: number;
  poopTimerSec: number;
  sick: boolean;
  sleeping: boolean;
  dead: boolean;
  zeroHealthAt: number | null;
  eggProgress: number;
}

export interface UiState {
  selectedIcon: number;
  mode: UiMode;
  feedChoice: 0 | 1;
  statusPage: 0 | 1;
  gameRound: number;
  gameWins: number;
  gamePetDir: 0 | 1;
  gameResult: 'win' | 'lose' | null;
  flashText: string;
  flashUntil: number;
  animFrame: number;
  lastNotifAt: number;
  lastHungryBuzzAt: number;
}

export const STORAGE_KEY = 'pocketpal_state_v1';

export function createDefaultState(now: number = Date.now()): PetState {
  return {
    lang: 'en',
    shell: 'mint',
    muted: false,
    stage: 0,
    bornAt: now,
    lastTick: now,
    hunger: 85,
    happiness: 85,
    discipline: 70,
    energy: 90,
    health: 100,
    weight: 5,
    poopCount: 0,
    poopTimerSec: 0,
    sick: false,
    sleeping: false,
    dead: false,
    zeroHealthAt: null,
    eggProgress: 0,
  };
}

export function createInitialUiState(): UiState {
  return {
    selectedIcon: -1,
    mode: 'idle',
    feedChoice: 0,
    statusPage: 0,
    gameRound: 1,
    gameWins: 0,
    gamePetDir: 0,
    gameResult: null,
    flashText: '',
    flashUntil: 0,
    animFrame: 0,
    lastNotifAt: 0,
    lastHungryBuzzAt: 0,
  };
}

export interface StorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
}

function getDefaultStorage(): StorageLike | null {
  try {
    return typeof window !== 'undefined' ? window.localStorage : null;
  } catch {
    return null;
  }
}

export function loadState(
  storage: StorageLike | null = getDefaultStorage(),
  now: number = Date.now(),
): PetState {
  if (!storage) return createDefaultState(now);
  try {
    const raw = storage.getItem(STORAGE_KEY);
    if (!raw) return createDefaultState(now);
    const parsed = JSON.parse(raw) as Partial<PetState>;
    return Object.assign(createDefaultState(now), parsed);
  } catch {
    return createDefaultState(now);
  }
}

export function saveState(
  state: PetState,
  storage: StorageLike | null = getDefaultStorage(),
): void {
  if (!storage) return;
  try {
    storage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota or sandbox errors
  }
}

export function resetPetKeepingPrefs(state: PetState, now: number = Date.now()): PetState {
  const fresh = createDefaultState(now);
  fresh.lang = state.lang;
  fresh.shell = state.shell;
  fresh.muted = state.muted;
  return fresh;
}
