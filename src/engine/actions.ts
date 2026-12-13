import type { LcdStrings } from '../data/i18n';
import { resetPetKeepingPrefs, type PetState, type UiState } from './state';

export type SfxName =
  | 'select'
  | 'confirm'
  | 'cancel'
  | 'win'
  | 'lose'
  | 'hatch'
  | 'alert'
  | 'hungryPeep'
  | 'farewell';

export interface ActionEffects {
  sfx?: SfxName;
  flashKey?: Exclude<keyof LcdStrings, 'stages'>;
  flashDurationMs?: number;
  save?: boolean;
  scheduleNextRound?: boolean;
  cancelGameTimer?: boolean;
  haptic?: number;
  resetDone?: boolean;
}

export function pressA(
  state: PetState,
  ui: UiState,
  rng: () => number = Math.random,
): ActionEffects {
  if (state.dead) {
    return { sfx: 'select', haptic: 18 };
  }

  if (ui.mode === 'feedMenu') {
    ui.feedChoice = ui.feedChoice === 0 ? 1 : 0;
    return { sfx: 'select', haptic: 18 };
  }

  if (ui.mode === 'status') {
    ui.statusPage = ui.statusPage === 0 ? 1 : 0;
    return { sfx: 'select', haptic: 18 };
  }

  if (ui.mode === 'game' && !ui.gameResult) {
    return submitGameGuess(ui, 0, rng);
  }

  if (ui.mode === 'idle') {
    ui.selectedIcon = (ui.selectedIcon + 1) % 7;
  }

  return { sfx: 'select', haptic: 18 };
}

export function pressB(
  state: PetState,
  ui: UiState,
  now: number = Date.now(),
  rng: () => number = Math.random,
): { state: PetState; effects: ActionEffects } {
  if (state.dead) {
    const nextState = resetPetKeepingPrefs(state, now);
    ui.mode = 'idle';
    ui.selectedIcon = -1;
    return {
      state: nextState,
      effects: {
        sfx: 'confirm',
        haptic: 24,
        save: true,
        cancelGameTimer: true,
        resetDone: true,
      },
    };
  }

  if (state.stage === 0) {
    state.eggProgress += 4;
    if (state.eggProgress >= 12) {
      state.stage = 1;
      state.bornAt = now;
      return {
        state,
        effects: {
          sfx: 'hatch',
          flashKey: 'hatching',
          flashDurationMs: 1600,
          haptic: 24,
          save: true,
        },
      };
    }
    return {
      state,
      effects: { sfx: 'confirm', haptic: 24, save: true },
    };
  }

  if (ui.mode === 'feedMenu') {
    if (ui.feedChoice === 0) {
      state.hunger = Math.min(100, state.hunger + 25);
      state.weight = Math.min(99, state.weight + 2);
    } else {
      state.happiness = Math.min(100, state.happiness + 20);
      state.hunger = Math.min(100, state.hunger + 10);
      state.weight = Math.min(99, state.weight + 3);
    }
    return {
      state,
      effects: {
        sfx: 'confirm',
        flashKey: ui.feedChoice === 0 ? 'meal' : 'snack',
        flashDurationMs: 1000,
        haptic: 24,
        save: true,
      },
    };
  }

  if (ui.mode === 'status') {
    ui.statusPage = ui.statusPage === 0 ? 1 : 0;
    return {
      state,
      effects: { sfx: 'select', haptic: 24 },
    };
  }

  if (ui.mode === 'game' && !ui.gameResult) {
    return {
      state,
      effects: submitGameGuess(ui, 1, rng),
    };
  }

  if (ui.mode === 'idle' && ui.selectedIcon >= 0) {
    switch (ui.selectedIcon) {
      case 0:
        ui.mode = 'feedMenu';
        ui.feedChoice = 0;
        return { state, effects: { sfx: 'confirm', haptic: 24 } };
      case 1:
        ui.mode = 'game';
        ui.gameRound = 1;
        ui.gameWins = 0;
        ui.gameResult = null;
        return { state, effects: { sfx: 'confirm', haptic: 24 } };
      case 2:
        state.poopCount = 0;
        state.health = Math.min(100, state.health + 10);
        return {
          state,
          effects: {
            sfx: 'win',
            flashKey: 'clean',
            flashDurationMs: 1000,
            haptic: 24,
            save: true,
          },
        };
      case 3:
        state.sick = false;
        state.health = Math.min(100, state.health + 35);
        return {
          state,
          effects: {
            sfx: 'win',
            flashKey: 'cured',
            flashDurationMs: 1100,
            haptic: 24,
            save: true,
          },
        };
      case 4:
        state.sleeping = !state.sleeping;
        return {
          state,
          effects: {
            sfx: 'confirm',
            flashKey: state.sleeping ? 'lightsOff' : 'lightsOn',
            flashDurationMs: 1000,
            haptic: 24,
            save: true,
          },
        };
      case 5:
        ui.mode = 'status';
        ui.statusPage = 0;
        return { state, effects: { sfx: 'confirm', haptic: 24 } };
      case 6:
        state.discipline = Math.min(100, state.discipline + 20);
        return {
          state,
          effects: {
            sfx: 'confirm',
            flashKey: 'scold',
            flashDurationMs: 1000,
            haptic: 24,
            save: true,
          },
        };
    }
  }

  return { state, effects: { haptic: 24 } };
}

export function pressC(ui: UiState): ActionEffects {
  ui.mode = 'idle';
  ui.selectedIcon = -1;
  ui.gameResult = null;
  return {
    sfx: 'cancel',
    haptic: 15,
    cancelGameTimer: true,
  };
}

export function submitGameGuess(
  ui: UiState,
  guessDir: 0 | 1,
  rng: () => number = Math.random,
): ActionEffects {
  const petDir: 0 | 1 = rng() < 0.5 ? 0 : 1;
  ui.gamePetDir = petDir;
  if (guessDir === petDir) {
    ui.gameResult = 'win';
    ui.gameWins += 1;
    return { sfx: 'win', scheduleNextRound: true, haptic: 20 };
  }
  ui.gameResult = 'lose';
  return { sfx: 'lose', scheduleNextRound: true, haptic: 20 };
}

export function advanceGameRound(state: PetState, ui: UiState): boolean {
  ui.gameResult = null;
  if (ui.gameRound >= 3) {
    if (ui.gameWins >= 2) {
      state.happiness = Math.min(100, state.happiness + 25);
    } else {
      state.happiness = Math.min(100, state.happiness + 10);
    }
    state.energy = Math.max(0, state.energy - 10);
    ui.mode = 'idle';
    ui.selectedIcon = -1;
    return true;
  }
  ui.gameRound += 1;
  return false;
}
