import { describe, expect, it } from 'vitest';
import { applyElapsedTime, needsCare } from '../src/engine/simulation';
import { createDefaultState } from '../src/engine/state';

describe('applyElapsedTime', () => {
  it('ignores elapsed time under 1 second', () => {
    const start = 1_000_000;
    const state = createDefaultState(start);
    const res = applyElapsedTime(state, start + 500);
    expect(res.changed).toBe(false);
    expect(state.eggProgress).toBe(0);
  });

  it('hatches egg after 12 seconds and sets bornAt', () => {
    const start = 1_000_000;
    const state = createDefaultState(start);
    const res = applyElapsedTime(state, start + 12_000);
    expect(res.changed).toBe(true);
    expect(res.events).toEqual(['hatched']);
    expect(state.stage).toBe(1);
    expect(state.bornAt).toBe(start + 12_000);
  });

  it('evolves baby -> teen at 3m and teen -> adult at 10m', () => {
    const start = 1_000_000;
    const state = createDefaultState(start);
    state.stage = 1;
    state.bornAt = start;
    state.lastTick = start;

    applyElapsedTime(state, start + 3 * 60_000, () => 0.99);
    expect(state.stage).toBe(2);

    applyElapsedTime(state, start + 10 * 60_000, () => 0.99);
    expect(state.stage).toBe(3);
  });

  it('decays awake stats and rolls poop every 180 seconds', () => {
    const start = 1_000_000;
    const state = createDefaultState(start);
    state.stage = 1;
    state.bornAt = start;
    state.lastTick = start;

    applyElapsedTime(state, start + 180_000, () => 0.1);
    expect(state.hunger).toBeCloseTo(85 - 3 * 1.8, 5);
    expect(state.happiness).toBeCloseTo(85 - 3 * 1.4, 5);
    expect(state.energy).toBeCloseTo(90 - 3 * 1.0, 5);
    expect(state.discipline).toBeCloseTo(70 - 3 * 0.4, 5);
    expect(state.poopCount).toBe(1);
  });

  it('restores energy while sleeping and wakes up at 100%', () => {
    const start = 1_000_000;
    const state = createDefaultState(start);
    state.stage = 1;
    state.sleeping = true;
    state.energy = 80;
    state.hunger = 80;
    state.lastTick = start;

    applyElapsedTime(state, start + 240_000, () => 0.1);
    expect(state.energy).toBe(100);
    expect(state.sleeping).toBe(false);
    expect(state.hunger).toBeCloseTo(80 - 4 * 0.8, 5);
  });

  it('marks sick below 45% health and dies after 2 minutes at 0% health', () => {
    const start = 1_000_000;
    const state = createDefaultState(start);
    state.stage = 1;
    state.poopCount = 1;
    state.health = 1;
    state.lastTick = start;

    const first = applyElapsedTime(state, start + 60_000, () => 0.99);
    expect(first.events).toEqual([]);
    expect(state.health).toBe(0);
    expect(state.sick).toBe(true);
    expect(state.zeroHealthAt).toBe(start + 60_000);
    expect(state.dead).toBe(false);

    const second = applyElapsedTime(state, start + 180_000, () => 0.99);
    expect(second.events).toEqual(['died']);
    expect(state.dead).toBe(true);
    expect(state.sleeping).toBe(false);
  });

  it('flags needsCare only when alive, hatched, and hungry/dirty/sick', () => {
    const state = createDefaultState(1000);
    expect(needsCare(state)).toBe(false);

    state.stage = 1;
    expect(needsCare(state)).toBe(false);

    state.hunger = 24;
    expect(needsCare(state)).toBe(true);

    state.hunger = 80;
    state.poopCount = 1;
    expect(needsCare(state)).toBe(true);

    state.poopCount = 0;
    state.sick = true;
    expect(needsCare(state)).toBe(true);

    state.dead = true;
    expect(needsCare(state)).toBe(false);
  });

  it('resets lastTick and clamps timestamps on backwards clock skew', () => {
    const start = 100_000;
    const state = createDefaultState(start);
    state.stage = 1;
    state.bornAt = 100_000;
    state.lastTick = 100_000;
    state.zeroHealthAt = 95_000;

    const skewedNow = 90_000;
    const skewed = applyElapsedTime(state, skewedNow);
    expect(skewed.changed).toBe(true);
    expect(skewed.events).toEqual([]);
    expect(state.lastTick).toBe(skewedNow);
    expect(state.bornAt).toBe(skewedNow);
    expect(state.zeroHealthAt).toBe(skewedNow);

    const next = applyElapsedTime(state, skewedNow + 60_000, () => 0.99);
    expect(next.changed).toBe(true);
    expect(state.hunger).toBeCloseTo(85 - 1.8, 5);
  });

  it('returns changed=false and does not mutate lastTick when dead', () => {
    const start = 10_000;
    const state = createDefaultState(start);
    state.stage = 2;
    state.dead = true;
    state.lastTick = start;

    const res = applyElapsedTime(state, start + 60_000);
    expect(res).toEqual({ changed: false, events: [] });
    expect(state.lastTick).toBe(start);
  });
});
