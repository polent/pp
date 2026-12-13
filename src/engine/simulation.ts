import type { PetState } from './state';

export type SimulationEvent = 'hatched' | 'died';

export interface SimulationResult {
  changed: boolean;
  events: SimulationEvent[];
}

export function applyElapsedTime(
  state: PetState,
  now: number,
  rng: () => number = Math.random,
): SimulationResult {
  if (state.dead) {
    return { changed: false, events: [] };
  }

  if (now < state.lastTick) {
    state.lastTick = now;
    if (state.bornAt > now) state.bornAt = now;
    if (state.zeroHealthAt !== null && state.zeroHealthAt > now) state.zeroHealthAt = now;
    return { changed: true, events: [] };
  }

  const elapsedSec = (now - state.lastTick) / 1000;
  if (elapsedSec < 1) {
    return { changed: false, events: [] };
  }

  state.lastTick = now;
  const events: SimulationEvent[] = [];

  if (state.stage === 0) {
    state.eggProgress += elapsedSec;
    if (state.eggProgress >= 12) {
      state.stage = 1;
      state.bornAt = now;
      events.push('hatched');
    }
    return { changed: true, events };
  }

  const ageMinutes = (now - state.bornAt) / 60000;
  if (state.stage === 1 && ageMinutes >= 3) state.stage = 2;
  if (state.stage === 2 && ageMinutes >= 10) state.stage = 3;

  const mins = elapsedSec / 60;
  if (state.sleeping) {
    state.energy = Math.min(100, state.energy + mins * 6);
    state.hunger = Math.max(0, state.hunger - mins * 0.8);
    if (state.energy >= 100) state.sleeping = false;
  } else {
    state.hunger = Math.max(0, state.hunger - mins * 1.8);
    state.happiness = Math.max(0, state.happiness - mins * 1.4);
    state.energy = Math.max(0, state.energy - mins * 1.0);
    state.discipline = Math.max(0, state.discipline - mins * 0.4);

    state.poopTimerSec += elapsedSec;
    const poopRolls = Math.min(2, Math.floor(state.poopTimerSec / 180));
    if (poopRolls > 0) {
      state.poopTimerSec %= 180;
      for (let i = 0; i < poopRolls; i += 1) {
        if (state.poopCount < 2 && rng() < 0.35) {
          state.poopCount += 1;
        }
      }
    }
  }

  if (state.poopCount > 0 || state.hunger < 20) {
    state.health = Math.max(0, state.health - mins * 1.2);
  }
  if (state.health < 45) state.sick = true;

  if (state.health <= 0) {
    if (state.zeroHealthAt === null) state.zeroHealthAt = now;
    if (now - state.zeroHealthAt >= 120000) {
      state.dead = true;
      state.sleeping = false;
      events.push('died');
      return { changed: true, events };
    }
  } else {
    state.zeroHealthAt = null;
  }

  return { changed: true, events };
}

export function needsCare(state: PetState): boolean {
  return (
    !state.dead &&
    state.stage > 0 &&
    (state.hunger < 25 || state.poopCount > 0 || state.sick)
  );
}
