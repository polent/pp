import type { SfxName } from '../engine/actions';

let audioCtx: AudioContext | null = null;

function ensureAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const Ctx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctx) return null;
  if (!audioCtx) audioCtx = new Ctx();
  return audioCtx;
}

export function unlockAudio(): void {
  try {
    const ctx = ensureAudioContext();
    if (!ctx) return;
    if ((ctx.state as string) !== 'running') {
      ctx.resume().catch(() => {});
    }
  } catch {
    // Ignore Web Audio errors in restricted contexts
  }
}

function scheduleTone(
  ctx: AudioContext,
  freq: number,
  durationMs: number,
  delayMs: number,
  type: OscillatorType,
): void {
  const start = ctx.currentTime + delayMs / 1000;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, start);
  gain.gain.setValueAtTime(0.06, start);
  gain.gain.exponentialRampToValueAtTime(0.001, start + durationMs / 1000);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.onended = () => {
    osc.disconnect();
    gain.disconnect();
  };
  osc.start(start);
  osc.stop(start + durationMs / 1000 + 0.01);
}

export function playTone(
  freq: number,
  durationMs: number,
  muted: boolean,
  delayMs: number = 0,
  type: OscillatorType = 'square',
  fromUserGesture: boolean = false,
): void {
  if (muted) return;
  try {
    const ctx = fromUserGesture ? ensureAudioContext() : audioCtx;
    if (!ctx) return;
    if (ctx.state === 'running') {
      scheduleTone(ctx, freq, durationMs, delayMs, type);
      return;
    }
    if (fromUserGesture) {
      ctx
        .resume()
        .then(() => {
          if (audioCtx && audioCtx.state === 'running') {
            scheduleTone(audioCtx, freq, durationMs, delayMs, type);
          }
        })
        .catch(() => {});
    }
  } catch {
    // Ignore Web Audio errors when autoplay policy blocks before interaction
  }
}

export function playSfx(
  name: SfxName,
  muted: boolean,
  fromUserGesture: boolean = false,
): void {
  switch (name) {
    case 'select':
      playTone(880, 45, muted, 0, 'square', fromUserGesture);
      break;
    case 'confirm':
      playTone(1046, 55, muted, 0, 'square', fromUserGesture);
      playTone(1318, 70, muted, 55, 'square', fromUserGesture);
      break;
    case 'cancel':
      playTone(440, 60, muted, 0, 'square', fromUserGesture);
      break;
    case 'win':
      playTone(659, 70, muted, 0, 'square', fromUserGesture);
      playTone(784, 70, muted, 75, 'square', fromUserGesture);
      playTone(1046, 140, muted, 150, 'square', fromUserGesture);
      break;
    case 'lose':
      playTone(392, 90, muted, 0, 'square', fromUserGesture);
      playTone(293, 140, muted, 95, 'square', fromUserGesture);
      break;
    case 'hatch':
      playTone(523, 80, muted, 0, 'square', fromUserGesture);
      playTone(659, 80, muted, 85, 'square', fromUserGesture);
      playTone(784, 80, muted, 170, 'square', fromUserGesture);
      playTone(1046, 180, muted, 255, 'square', fromUserGesture);
      break;
    case 'alert':
      playTone(1174, 80, muted, 0, 'square', fromUserGesture);
      playTone(1174, 80, muted, 140, 'square', fromUserGesture);
      break;
    case 'hungryPeep':
      playTone(1396, 65, muted, 0, 'square', fromUserGesture);
      playTone(1568, 85, muted, 110, 'square', fromUserGesture);
      break;
    case 'farewell':
      playTone(523, 140, muted, 0, 'square', fromUserGesture);
      playTone(440, 140, muted, 160, 'square', fromUserGesture);
      playTone(349, 260, muted, 320, 'square', fromUserGesture);
      break;
  }
}

export function triggerHaptic(pattern: number | number[] = 18): void {
  try {
    if (typeof navigator !== 'undefined' && navigator.vibrate) {
      navigator.vibrate(pattern);
    }
  } catch {
    // Ignore unsupported vibration environments
  }
}
