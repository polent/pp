import { I18N } from '../data/i18n';
import { SPRITES, type SpriteBitmap } from '../data/sprites';
import type { PetState, UiState } from '../engine/state';

const PIXEL_COLOR = '#232B1E';
const GHOST_COLOR = 'rgba(35, 43, 30, 0.14)';

function drawBitmap(
  ctx: CanvasRenderingContext2D,
  bitmap: SpriteBitmap,
  x: number,
  y: number,
  scale: number = 2,
): void {
  for (let r = 0; r < bitmap.length; r += 1) {
    const row = bitmap[r];
    for (let c = 0; c < row.length; c += 1) {
      if (row[c] === '1') {
        ctx.fillStyle = GHOST_COLOR;
        ctx.fillRect(x + c * scale + 1, y + r * scale + 1, scale, scale);
        ctx.fillStyle = PIXEL_COLOR;
        ctx.fillRect(x + c * scale, y + r * scale, scale, scale);
      }
    }
  }
}

function drawTextCenter(
  ctx: CanvasRenderingContext2D,
  text: string,
  y: number,
  size: number = 8,
): void {
  ctx.fillStyle = PIXEL_COLOR;
  ctx.font = `bold ${size}px "Red Hat Mono", monospace`;
  ctx.textAlign = 'center';
  ctx.fillText(text, 48, y);
}

function drawBar(
  ctx: CanvasRenderingContext2D,
  label: string,
  value: number,
  y: number,
): void {
  ctx.fillStyle = PIXEL_COLOR;
  ctx.font = 'bold 7px "Red Hat Mono", monospace';
  ctx.textAlign = 'left';
  ctx.fillText(label, 6, y);
  ctx.strokeStyle = PIXEL_COLOR;
  ctx.lineWidth = 1;
  ctx.strokeRect(44, y - 6, 44, 6);
  const fillW = Math.round((Math.max(0, Math.min(100, value)) / 100) * 40);
  ctx.fillRect(46, y - 4, fillW, 2);
}

function getStageSprite(state: PetState): SpriteBitmap {
  if (state.stage === 1) return SPRITES.baby;
  if (state.stage === 2) return SPRITES.teen;
  return SPRITES.adult;
}

export function describeLCD(
  state: PetState,
  ui: UiState,
  now: number = Date.now(),
): string {
  const copy = I18N[state.lang];
  const t = copy.lcd;
  const a = copy.aria;

  if (ui.mode === 'flash' && now <= ui.flashUntil) {
    return ui.flashText;
  }
  if (ui.mode === 'feedMenu') {
    const choice = ui.feedChoice === 0 ? t.meal : t.snack;
    return `${a.srFeedMenu} ${choice}`;
  }
  if (ui.mode === 'status') {
    if (ui.statusPage === 0) {
      const ageHrs = Math.max(0, Math.floor((now - state.bornAt) / 3600000));
      return a.srStatusPage0
        .replace('{stage}', t.stages[state.stage])
        .replace('{age}', String(ageHrs))
        .replace('{weight}', String(state.weight))
        .replace('{hunger}', String(Math.round(state.hunger)))
        .replace('{happiness}', String(Math.round(state.happiness)))
        .replace('{energy}', String(Math.round(state.energy)));
    }
    return a.srStatusPage1
      .replace('{discipline}', String(Math.round(state.discipline)))
      .replace('{health}', String(Math.round(state.health)));
  }
  if (ui.mode === 'game') {
    if (ui.gameResult) {
      return a.srGameResult
        .replace('{round}', String(ui.gameRound))
        .replace('{result}', ui.gameResult === 'win' ? t.win : t.lose);
    }
    return a.srGamePrompt.replace('{round}', String(ui.gameRound));
  }
  if (state.dead) return a.srDead;
  if (state.stage === 0) return a.srEgg;

  const parts = [t.stages[state.stage], state.sleeping ? a.srSleeping : a.srAwake];
  if (state.sick) parts.push(a.srSick);
  if (!state.sleeping && state.hunger < 25) parts.push(a.srHungry);
  if (state.poopCount > 0) parts.push(a.srMess);
  if (ui.selectedIcon >= 0 && ui.selectedIcon < a.lcdIcons.length) {
    parts.push(a.lcdIcons[ui.selectedIcon]);
  }
  return parts.join(', ');
}

export function renderLCD(
  ctx: CanvasRenderingContext2D,
  state: PetState,
  ui: UiState,
  now: number = Date.now(),
  reducedMotion: boolean = false,
): void {
  ctx.clearRect(0, 0, 96, 72);

  if (ui.mode === 'flash' && now > ui.flashUntil) {
    ui.mode = 'idle';
  }

  const t = I18N[state.lang].lcd;

  if (ui.mode === 'flash') {
    drawTextCenter(ctx, ui.flashText, 38, 9);
    return;
  }

  if (ui.mode === 'feedMenu') {
    drawTextCenter(ctx, ui.feedChoice === 0 ? `> ${t.meal}` : `  ${t.meal}`, 30, 9);
    drawTextCenter(ctx, ui.feedChoice === 1 ? `> ${t.snack}` : `  ${t.snack}`, 48, 9);
    return;
  }

  if (ui.mode === 'status') {
    if (ui.statusPage === 0) {
      const ageHrs = Math.max(0, Math.floor((now - state.bornAt) / 3600000));
      drawTextCenter(ctx, `${t.stage}: ${t.stages[state.stage]}`, 14, 7);
      drawTextCenter(ctx, `${t.age}: ${ageHrs}H  ${t.weight}: ${state.weight}G`, 25, 6);
      drawBar(ctx, t.hungry, state.hunger, 40);
      drawBar(ctx, t.happy, state.happiness, 54);
      drawBar(ctx, t.energy, state.energy, 67);
    } else {
      drawBar(ctx, t.disc, state.discipline, 24);
      drawBar(ctx, t.health, state.health, 42);
      drawTextCenter(ctx, t.statusNav, 64, 6);
    }
    return;
  }

  if (ui.mode === 'game') {
    drawTextCenter(ctx, `${ui.gameRound}/3`, 12, 7);
    const sprite = getStageSprite(state);
    if (ui.gameResult) {
      drawTextCenter(ctx, ui.gameResult === 'win' ? t.win : t.lose, 26, 8);
      const offset = ui.gamePetDir === 0 ? -18 : 18;
      drawBitmap(ctx, sprite, 32 + offset, 34, 2);
    } else {
      drawTextCenter(ctx, t.guess, 22, 7);
      drawBitmap(ctx, sprite, 32, 28, 2);
      drawTextCenter(ctx, `${t.left}  ${t.right}`, 67, 6);
    }
    return;
  }

  if (state.dead) {
    const floatY = !reducedMotion && ui.animFrame % 2 !== 0 ? -1 : 0;
    drawBitmap(ctx, SPRITES.memorial, 32, 16 + floatY, 2);
    drawTextCenter(ctx, t.bye, 56, 7);
    drawTextCenter(ctx, t.newEgg, 67, 6);
    return;
  }

  const bob = !reducedMotion && ui.animFrame % 2 !== 0 ? -2 : 0;
  if (state.stage === 0) {
    const wobble = reducedMotion ? 0 : ui.animFrame % 2 === 0 ? -1 : 1;
    drawBitmap(ctx, SPRITES.egg, 32 + wobble, 20, 2);
    drawTextCenter(ctx, t.tapB, 64, 7);
    return;
  }

  const sprite = getStageSprite(state);
  drawBitmap(ctx, sprite, 32, 20 + (state.sleeping ? 2 : bob), 2);

  if (state.sleeping) {
    drawTextCenter(ctx, !reducedMotion && ui.animFrame % 2 === 0 ? 'Z' : 'ZZZ', 16, 8);
  }
  if (state.sick) {
    drawTextCenter(ctx, '+', 16, 10);
  }
  if (!state.sleeping && state.hunger < 25 && (reducedMotion || ui.animFrame % 2 === 0)) {
    ctx.fillStyle = PIXEL_COLOR;
    ctx.font = 'bold 6px "Red Hat Mono", monospace';
    ctx.textAlign = 'left';
    ctx.fillText(t.hungryBadge, 4, 12);
  }
  for (let i = 0; i < state.poopCount; i += 1) {
    drawBitmap(ctx, SPRITES.poop, 72 - i * 16, 52, 1.5);
  }
}
