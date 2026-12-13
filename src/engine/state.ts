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

const VALID_SHELLS: ReadonlySet<string> = new Set(['mint', 'purple', 'beige', 'pink']);

function clampNumber(value: unknown, min: number, max: number, fallback: number): number {
  return typeof value === 'number' && Number.isFinite(value)
    ? Math.min(max, Math.max(min, value))
    : fallback;
}

function sanitizeTimestamp(value: unknown, now: number, fallback: number): number {
  return typeof value === 'number' && Number.isFinite(value) && value >= 0
    ? Math.min(now, value)
    : fallback;
}

export function sanitizeState(raw: unknown, now: number = Date.now()): PetState {
  const defaults = createDefaultState(now);
  if (typeof raw !== 'object' || raw === null || Array.isArray(raw)) {
    return defaults;
  }
  const obj = raw as Record<string, unknown>;
  const stageVal = obj.stage;
  const stage: PetStage =
    stageVal === 0 || stageVal === 1 || stageVal === 2 || stageVal === 3 ? stageVal : defaults.stage;

  return {
    lang: obj.lang === 'de' ? 'de' : 'en',
    shell: typeof obj.shell === 'string' && VALID_SHELLS.has(obj.shell) ? (obj.shell as ShellColor) : defaults.shell,
    muted: typeof obj.muted === 'boolean' ? obj.muted : defaults.muted,
    stage,
    bornAt: sanitizeTimestamp(obj.bornAt, now, defaults.bornAt),
    lastTick: sanitizeTimestamp(obj.lastTick, now, defaults.lastTick),
    hunger: clampNumber(obj.hunger, 0, 100, defaults.hunger),
    happiness: clampNumber(obj.happiness, 0, 100, defaults.happiness),
    discipline: clampNumber(obj.discipline, 0, 100, defaults.discipline),
    energy: clampNumber(obj.energy, 0, 100, defaults.energy),
    health: clampNumber(obj.health, 0, 100, defaults.health),
    weight: clampNumber(obj.weight, 1, 99, defaults.weight),
    poopCount: Math.round(clampNumber(obj.poopCount, 0, 2, defaults.poopCount)),
    poopTimerSec: clampNumber(obj.poopTimerSec, 0, 3600, defaults.poopTimerSec),
    sick: typeof obj.sick === 'boolean' ? obj.sick : defaults.sick,
    sleeping: typeof obj.sleeping === 'boolean' ? obj.sleeping : defaults.sleeping,
    dead: typeof obj.dead === 'boolean' ? obj.dead : defaults.dead,
    zeroHealthAt:
      obj.zeroHealthAt === null
        ? null
        : typeof obj.zeroHealthAt === 'number' && Number.isFinite(obj.zeroHealthAt) && obj.zeroHealthAt >= 0
          ? Math.min(now, obj.zeroHealthAt)
          : null,
    eggProgress: clampNumber(obj.eggProgress, 0, 12, defaults.eggProgress),
  };
}

export function loadState(
  storage: StorageLike | null = getDefaultStorage(),
  now: number = Date.now(),
): PetState {
  if (!storage) return createDefaultState(now);
  try {
    const raw = storage.getItem(STORAGE_KEY);
    if (!raw) return createDefaultState(now);
    const parsed: unknown = JSON.parse(raw);
    return sanitizeState(parsed, now);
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
