import { describe, expect, it } from 'vitest';
import {
  advanceGameRound,
  pressA,
  pressB,
  pressC,
} from '../src/engine/actions';
import { createDefaultState, createInitialUiState } from '../src/engine/state';

describe('hardware button actions', () => {
  it('hatches the egg after 3 B presses', () => {
    let state = createDefaultState(1000);
    const ui = createInitialUiState();

    let res = pressB(state, ui, 1100);
    state = res.state;
    expect(state.stage).toBe(0);
    expect(state.eggProgress).toBe(4);
    expect(res.effects.sfx).toBe('confirm');

    res = pressB(state, ui, 1200);
    state = res.state;
    expect(state.stage).toBe(0);
    expect(state.eggProgress).toBe(8);

    res = pressB(state, ui, 1300);
    state = res.state;
    expect(state.stage).toBe(1);
    expect(state.bornAt).toBe(1300);
    expect(res.effects.sfx).toBe('hatch');
    expect(res.effects.flashKey).toBe('hatching');
  });

  it('cycles icons 0..6 wrapping with A', () => {
    const state = createDefaultState(1000);
    state.stage = 1;
    const ui = createInitialUiState();

    for (let expected = 0; expected < 7; expected += 1) {
      pressA(state, ui);
      expect(ui.selectedIcon).toBe(expected);
    }
    pressA(state, ui);
    expect(ui.selectedIcon).toBe(0);
  });

  it('handles Feed Meal and Snack menu flow', () => {
    let state = createDefaultState(1000);
    state.stage = 1;
    state.hunger = 50;
    state.happiness = 50;
    state.weight = 10;
    const ui = createInitialUiState();

    ui.selectedIcon = 0;
    let res = pressB(state, ui, 2000);
    state = res.state;
    expect(ui.mode).toBe('feedMenu');
    expect(ui.feedChoice).toBe(0);

    // Confirm Meal
    res = pressB(state, ui, 2100);
    state = res.state;
    expect(state.hunger).toBe(75);
    expect(state.weight).toBe(12);
    expect(res.effects.flashKey).toBe('meal');

    // Toggle to Snack with A and confirm
    pressA(state, ui);
    expect(ui.feedChoice).toBe(1);
    res = pressB(state, ui, 2200);
    state = res.state;
    expect(state.happiness).toBe(70);
    expect(state.hunger).toBe(85);
    expect(state.weight).toBe(15);
    expect(res.effects.flashKey).toBe('snack');
  });

  it('handles Clean, Medicine, Lights, Status, and Discipline actions', () => {
    let state = createDefaultState(1000);
    state.stage = 2;
    state.poopCount = 2;
    state.sick = true;
    state.health = 30;
    state.discipline = 40;
    const ui = createInitialUiState();

    // Clean
    ui.selectedIcon = 2;
    let res = pressB(state, ui, 2000);
    expect(state.poopCount).toBe(0);
    expect(state.health).toBe(40);
    expect(res.effects.flashKey).toBe('clean');

    // Medicine
    ui.selectedIcon = 3;
    res = pressB(state, ui, 2100);
    expect(state.sick).toBe(false);
    expect(state.health).toBe(75);
    expect(res.effects.flashKey).toBe('cured');

    // Lights
    ui.selectedIcon = 4;
    res = pressB(state, ui, 2200);
    expect(state.sleeping).toBe(true);
    expect(res.effects.flashKey).toBe('lightsOff');

    // Status page toggle
    ui.selectedIcon = 5;
    pressB(state, ui, 2300);
    expect(ui.mode).toBe('status');
    expect(ui.statusPage).toBe(0);
    pressA(state, ui);
    expect(ui.statusPage).toBe(1);
    pressB(state, ui, 2350);
    expect(ui.statusPage).toBe(0);

    // Cancel returns to idle
    const cancelEff = pressC(ui);
    expect(ui.mode).toBe('idle');
    expect(ui.selectedIcon).toBe(-1);
    expect(cancelEff.cancelGameTimer).toBe(true);

    // Discipline
    ui.selectedIcon = 6;
    res = pressB(state, ui, 2400);
    expect(state.discipline).toBe(60);
    expect(res.effects.flashKey).toBe('scold');
  });

  it('runs 3-round Play mini-game and awards happiness on win', () => {
    let state = createDefaultState(1000);
    state.stage = 1;
    state.happiness = 50;
    state.energy = 80;
    const ui = createInitialUiState();

    ui.selectedIcon = 1;
    pressB(state, ui, 2000);
    expect(ui.mode).toBe('game');
    expect(ui.gameRound).toBe(1);

    // Round 1: guess left (A) vs rng=0.1 -> pet left -> win
    let eff = pressA(state, ui, () => 0.1);
    expect(eff.scheduleNextRound).toBe(true);
    expect(ui.gameResult).toBe('win');
    expect(advanceGameRound(state, ui)).toBe(false);
    expect(ui.gameRound).toBe(2);

    // Round 2: guess right (B) vs rng=0.9 -> pet right -> win
    const res2 = pressB(state, ui, 2100, () => 0.9);
    expect(res2.effects.scheduleNextRound).toBe(true);
    expect(ui.gameResult).toBe('win');
    expect(advanceGameRound(state, ui)).toBe(false);
    expect(ui.gameRound).toBe(3);

    // Round 3: guess left (A) vs rng=0.9 -> pet right -> lose
    pressA(state, ui, () => 0.9);
    expect(ui.gameResult).toBe('lose');
    expect(advanceGameRound(state, ui)).toBe(true);

    // 2 wins -> +25 happiness, -10 energy
    expect(state.happiness).toBe(75);
    expect(state.energy).toBe(70);
    expect(ui.mode).toBe('idle');
    expect(ui.selectedIcon).toBe(-1);
  });

  it('resets pet on B when dead while keeping language, shell, and mute prefs', () => {
    const state = createDefaultState(1000);
    state.lang = 'de';
    state.shell = 'purple';
    state.muted = true;
    state.stage = 3;
    state.dead = true;
    const ui = createInitialUiState();
    ui.selectedIcon = 2;

    const { state: nextState, effects } = pressB(state, ui, 9999);
    expect(nextState.dead).toBe(false);
    expect(nextState.stage).toBe(0);
    expect(nextState.lang).toBe('de');
    expect(nextState.shell).toBe('purple');
    expect(nextState.muted).toBe(true);
    expect(ui.selectedIcon).toBe(-1);
    expect(effects.resetDone).toBe(true);
  });
});
