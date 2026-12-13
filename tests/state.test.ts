import { describe, expect, it } from 'vitest';
import { HOW_TO_USE_COPY, I18N } from '../src/data/i18n';
import {
  createDefaultState,
  loadState,
  sanitizeState,
  saveState,
  STORAGE_KEY,
  type StorageLike,
} from '../src/engine/state';

function makeMemoryStorage(initial: Record<string, string> = {}): StorageLike {
  const map = new Map<string, string>(Object.entries(initial));
  return {
    getItem: (key) => map.get(key) ?? null,
    setItem: (key, value) => {
      map.set(key, value);
    },
  };
}

describe('state persistence and sanitization', () => {
  it('returns default state when storage is missing, empty, or throws', () => {
    expect(loadState(null, 5000)).toEqual(createDefaultState(5000));
    expect(loadState(makeMemoryStorage(), 5000)).toEqual(createDefaultState(5000));

    const throwingStorage: StorageLike = {
      getItem: () => {
        throw new Error('SecurityError');
      },
      setItem: () => {},
    };
    expect(loadState(throwingStorage, 5000)).toEqual(createDefaultState(5000));
  });

  it('recovers safely from malformed JSON or non-object values', () => {
    for (const bad of ['{bad json', 'null', '[]', '123', '"hello"', 'true']) {
      const storage = makeMemoryStorage({ [STORAGE_KEY]: bad });
      expect(loadState(storage, 5000)).toEqual(createDefaultState(5000));
    }
  });

  it('clamps out-of-range numbers, rejects invalid enums, and blocks prototype pollution', () => {
    const now = 10_000;
    const payload = JSON.stringify({
      lang: 'fr',
      shell: 'neon',
      muted: 'yes',
      stage: 99,
      bornAt: 99_999,
      lastTick: -50,
      hunger: 999,
      happiness: -20,
      discipline: Number.NaN,
      energy: 55,
      health: 120,
      weight: -5,
      poopCount: 999_999,
      poopTimerSec: 10_000,
      sick: 1,
      sleeping: false,
      dead: 'nope',
      zeroHealthAt: 50_000,
      eggProgress: 42,
    });
    const parsed = JSON.parse(
      `{"__proto__":{"polluted":true},${payload.slice(1)}`,
    ) as unknown;
    const clean = sanitizeState(parsed, now);

    expect(({} as { polluted?: boolean }).polluted).toBeUndefined();
    expect(clean.lang).toBe('en');
    expect(clean.shell).toBe('mint');
    expect(clean.muted).toBe(false);
    expect(clean.stage).toBe(0);
    expect(clean.bornAt).toBe(now);
    expect(clean.lastTick).toBe(now);
    expect(clean.hunger).toBe(100);
    expect(clean.happiness).toBe(0);
    expect(clean.discipline).toBe(70);
    expect(clean.energy).toBe(55);
    expect(clean.health).toBe(100);
    expect(clean.weight).toBe(1);
    expect(clean.poopCount).toBe(2);
    expect(clean.poopTimerSec).toBe(3600);
    expect(clean.sick).toBe(false);
    expect(clean.sleeping).toBe(false);
    expect(clean.dead).toBe(false);
    expect(clean.zeroHealthAt).toBe(now);
    expect(clean.eggProgress).toBe(12);
  });

  it('does not throw when saveState hits storage quota errors', () => {
    const quotaStorage: StorageLike = {
      getItem: () => null,
      setItem: () => {
        throw new Error('QuotaExceededError');
      },
    };
    expect(() => saveState(createDefaultState(1000), quotaStorage)).not.toThrow();
  });
});

function collectKeys(obj: unknown, prefix: string = ''): string[] {
  if (typeof obj !== 'object' || obj === null) return [prefix];
  if (Array.isArray(obj)) {
    return obj.flatMap((item, idx) => collectKeys(item, `${prefix}[${idx}]`));
  }
  return Object.entries(obj).flatMap(([k, v]) =>
    collectKeys(v, prefix ? `${prefix}.${k}` : k),
  );
}

describe('i18n parity', () => {
  it('keeps EN and DE keys and shapes aligned across main and guide copy', () => {
    expect(collectKeys(I18N.en)).toEqual(collectKeys(I18N.de));
    expect(collectKeys(HOW_TO_USE_COPY.en)).toEqual(collectKeys(HOW_TO_USE_COPY.de));
  });
});
