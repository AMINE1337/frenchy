/**
 * Generated game sound effects only (WebAudio oscillators/noise).
 * This module never speaks French: no speech synthesis, no robot voice,
 * no model pronunciation. The learner says every French form himself.
 */

export type Top30SoundKind =
  | "tap"
  | "build"
  | "reveal"
  | "success"
  | "combo"
  | "critical"
  | "wrong"
  | "bossHit"
  | "unlock"
  | "chest";

export const TOP30_SOUND_MUTE_KEY = "frenchy-top30-sound-muted-v1";

let audioContext: AudioContext | null = null;

export function loadTop30SoundMuted(): boolean {
  try {
    return window.localStorage.getItem(TOP30_SOUND_MUTE_KEY) === "1";
  } catch {
    return false;
  }
}

export function saveTop30SoundMuted(muted: boolean): void {
  try {
    window.localStorage.setItem(TOP30_SOUND_MUTE_KEY, muted ? "1" : "0");
  } catch {
    // Mute preference is best-effort only.
  }
}

function context(): AudioContext | null {
  if (typeof window === "undefined") return null;
  const AudioCtor = window.AudioContext
    ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AudioCtor) return null;
  if (!audioContext) audioContext = new AudioCtor();
  if (audioContext.state === "suspended") void audioContext.resume();
  return audioContext;
}

function tone(
  ctx: AudioContext,
  frequency: number,
  start: number,
  duration: number,
  type: OscillatorType,
  volume: number,
  slideTo?: number,
): void {
  const oscillator = ctx.createOscillator();
  const gain = ctx.createGain();
  oscillator.type = type;
  oscillator.frequency.setValueAtTime(frequency, start);
  if (slideTo) oscillator.frequency.exponentialRampToValueAtTime(slideTo, start + duration);
  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.exponentialRampToValueAtTime(volume, start + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
  oscillator.connect(gain).connect(ctx.destination);
  oscillator.start(start);
  oscillator.stop(start + duration + 0.02);
}

function noise(ctx: AudioContext, start: number, duration: number, volume: number): void {
  const buffer = ctx.createBuffer(1, Math.max(1, Math.floor(ctx.sampleRate * duration)), ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i += 1) data[i] = (Math.random() * 2 - 1) * (1 - i / data.length);
  const source = ctx.createBufferSource();
  const gain = ctx.createGain();
  const filter = ctx.createBiquadFilter();
  filter.type = "lowpass";
  filter.frequency.value = 900;
  gain.gain.value = volume;
  source.buffer = buffer;
  source.connect(filter).connect(gain).connect(ctx.destination);
  source.start(start);
}

/** Call only from a user gesture (tap/click) so browsers allow audio. */
export function playTop30Sound(kind: Top30SoundKind, muted: boolean): void {
  if (muted) return;
  const ctx = context();
  if (!ctx) return;
  const now = ctx.currentTime + 0.01;
  switch (kind) {
    case "tap":
      tone(ctx, 520, now, 0.07, "triangle", 0.05, 700);
      break;
    case "build":
      tone(ctx, 440, now, 0.09, "triangle", 0.06);
      tone(ctx, 660, now + 0.06, 0.1, "triangle", 0.06);
      break;
    case "reveal":
      tone(ctx, 392, now, 0.12, "sine", 0.06, 784);
      break;
    case "success":
      tone(ctx, 523, now, 0.11, "triangle", 0.07);
      tone(ctx, 659, now + 0.08, 0.11, "triangle", 0.07);
      tone(ctx, 784, now + 0.16, 0.16, "triangle", 0.07);
      break;
    case "combo":
      [523, 659, 784, 1046].forEach((frequency, i) => tone(ctx, frequency, now + i * 0.06, 0.12, "square", 0.035));
      break;
    case "critical":
      noise(ctx, now, 0.16, 0.08);
      tone(ctx, 880, now, 0.18, "sawtooth", 0.045, 1568);
      tone(ctx, 1318, now + 0.1, 0.2, "triangle", 0.07);
      break;
    case "wrong":
      tone(ctx, 220, now, 0.18, "sawtooth", 0.045, 147);
      noise(ctx, now, 0.12, 0.035);
      break;
    case "bossHit":
      noise(ctx, now, 0.22, 0.1);
      tone(ctx, 196, now, 0.24, "sawtooth", 0.06, 98);
      tone(ctx, 784, now + 0.08, 0.16, "triangle", 0.06);
      break;
    case "unlock":
      [392, 523, 659, 784].forEach((frequency, i) => tone(ctx, frequency, now + i * 0.09, 0.16, "triangle", 0.065));
      break;
    case "chest":
      [523, 659, 784, 1046, 1318].forEach((frequency, i) => tone(ctx, frequency, now + i * 0.1, 0.22, "triangle", 0.07));
      noise(ctx, now + 0.35, 0.25, 0.025);
      break;
  }
}
