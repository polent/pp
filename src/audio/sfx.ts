import type { SfxName } from '../engine/actions';

let audioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const Ctx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctx) return null;
  if (!audioCtx) audioCtx = new Ctx();
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

export function playTone(
  freq: number,
  durationMs: number,
  muted: boolean,
  delayMs: number = 0,
  type: OscillatorType = 'square',
): void {
  if (muted) return;
  try {
    const ctx = getAudioContext();
    if (!ctx) return;
    const start = ctx.currentTime + delayMs / 1000;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, start);
    gain.gain.setValueAtTime(0.06, start);
    gain.gain.exponentialRampToValueAtTime(0.001, start + durationMs / 1000);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(start);
    osc.stop(start + durationMs / 1000 + 0.01);
  } catch {
    // Ignore Web Audio errors when autoplay policy blocks before interaction
  }
}

export function playSfx(name: SfxName, muted: boolean): void {
  switch (name) {
    case 'select':
      playTone(880, 45, muted);
      break;
    case 'confirm':
      playTone(1046, 55, muted);
      playTone(1318, 70, muted, 55);
      break;
    case 'cancel':
      playTone(440, 60, muted);
      break;
    case 'win':
      playTone(659, 70, muted);
      playTone(784, 70, muted, 75);
      playTone(1046, 140, muted, 150);
      break;
    case 'lose':
      playTone(392, 90, muted);
      playTone(293, 140, muted, 95);
      break;
    case 'hatch':
      playTone(523, 80, muted);
      playTone(659, 80, muted, 85);
      playTone(784, 80, muted, 170);
      playTone(1046, 180, muted, 255);
      break;
    case 'alert':
      playTone(1174, 80, muted);
      playTone(1174, 80, muted, 140);
      break;
    case 'hungryPeep':
      playTone(1396, 65, muted);
      playTone(1568, 85, muted, 110);
      break;
    case 'farewell':
      playTone(523, 140, muted);
      playTone(440, 140, muted, 160);
      playTone(349, 260, muted, 320);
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
