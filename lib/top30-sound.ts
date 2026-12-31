/**
 * Generated match-3 farm sound effects only (WebAudio oscillators/noise):
 * swap, pop, match, combo, power-ups, win/lose and coins. This module never
 * speaks French: no speech synthesis, no robot voice, no model pronunciation.
 * The learner says every French form himself.
 */

export type Top30SoundKind =
  | "tap"
  | "plant"
  | "water"
  | "feed"
  | "reveal"
  | "coin"
  | "sunny"
  | "nudge"
  | "harvest"
  | "festival"
  | "unlock"
  | "bird"
  | "shop"
  | "swap"
  | "pop"
  | "match"
  | "combo"
  | "power"
  | "win"
  | "lose"
  | "cascade"
  | "special"
  | "chest"
  | "character"
  | "blip"
  | "bonus"
  | "invalid"
  | "specialCreate"
  | "comboCharge"
  | "coinFly"
  | "chestReveal"
  | "event"
  | "phrase"
  | "growth"
  | "rewardChoose"
  | "mystery"
  | "star";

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

function noise(
  ctx: AudioContext,
  start: number,
  duration: number,
  volume: number,
  frequency = 900,
  slideTo?: number,
): void {
  const buffer = ctx.createBuffer(1, Math.max(1, Math.floor(ctx.sampleRate * duration)), ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i += 1) data[i] = (Math.random() * 2 - 1) * (1 - i / data.length);
  const source = ctx.createBufferSource();
  const gain = ctx.createGain();
  const filter = ctx.createBiquadFilter();
  filter.type = "lowpass";
  filter.frequency.setValueAtTime(frequency, start);
  if (slideTo) filter.frequency.exponentialRampToValueAtTime(slideTo, start + duration);
  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.exponentialRampToValueAtTime(volume, start + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
  source.buffer = buffer;
  source.connect(filter).connect(gain).connect(ctx.destination);
  source.start(start);
}

function birdChirp(ctx: AudioContext, start: number): void {
  tone(ctx, 1568, start, 0.09, "sine", 0.035, 2093);
  tone(ctx, 1760, start + 0.11, 0.08, "sine", 0.03, 1318);
}

/** Call only from a user gesture (tap/click) so browsers allow audio. */
export function playTop30Sound(kind: Top30SoundKind, muted: boolean): void {
  if (muted) return;
  const ctx = context();
  if (!ctx) return;
  const now = ctx.currentTime + 0.01;
  switch (kind) {
    case "tap":
      tone(ctx, 520, now, 0.07, "triangle", 0.045, 700);
      break;
    case "plant":
      noise(ctx, now, 0.14, 0.035, 500, 300);
      tone(ctx, 392, now + 0.03, 0.12, "triangle", 0.055, 587);
      break;
    case "water":
      noise(ctx, now, 0.34, 0.075, 1800, 650);
      tone(ctx, 880, now + 0.08, 0.12, "sine", 0.035, 1175);
      tone(ctx, 1046, now + 0.18, 0.14, "sine", 0.04, 1568);
      break;
    case "feed":
      tone(ctx, 523, now, 0.1, "triangle", 0.06);
      tone(ctx, 659, now + 0.08, 0.1, "triangle", 0.06);
      noise(ctx, now + 0.12, 0.1, 0.025, 700, 450);
      break;
    case "reveal":
      tone(ctx, 392, now, 0.14, "sine", 0.055, 784);
      birdChirp(ctx, now + 0.08);
      break;
    case "coin":
      tone(ctx, 1318, now, 0.09, "square", 0.035);
      tone(ctx, 1760, now + 0.07, 0.16, "square", 0.035);
      break;
    case "sunny":
      [523, 659, 784, 1046].forEach((frequency, i) => tone(ctx, frequency, now + i * 0.06, 0.13, "triangle", 0.055));
      birdChirp(ctx, now + 0.16);
      break;
    case "nudge":
      tone(ctx, 330, now, 0.16, "sine", 0.045, 294);
      tone(ctx, 392, now + 0.12, 0.14, "sine", 0.035, 349);
      break;
    case "harvest":
      noise(ctx, now, 0.22, 0.04, 900, 500);
      [523, 659, 784, 1046].forEach((frequency, i) => tone(ctx, frequency, now + i * 0.08, 0.18, "triangle", 0.065));
      tone(ctx, 1318, now + 0.3, 0.2, "sine", 0.05);
      break;
    case "festival":
      [392, 523, 659, 784, 1046].forEach((frequency, i) => tone(ctx, frequency, now + i * 0.09, 0.2, "triangle", 0.065));
      birdChirp(ctx, now + 0.28);
      birdChirp(ctx, now + 0.48);
      break;
    case "unlock":
      [392, 523, 659, 784].forEach((frequency, i) => tone(ctx, frequency, now + i * 0.09, 0.16, "triangle", 0.06));
      break;
    case "bird":
      birdChirp(ctx, now);
      birdChirp(ctx, now + 0.24);
      break;
    case "swap":
      noise(ctx, now, 0.09, 0.03, 1200, 700);
      tone(ctx, 440, now, 0.08, "triangle", 0.04, 660);
      break;
    case "pop":
      tone(ctx, 700, now, 0.07, "sine", 0.06, 1200);
      noise(ctx, now, 0.05, 0.025, 2000, 900);
      break;
    case "match":
      [659, 784, 988].forEach((frequency, i) => tone(ctx, frequency, now + i * 0.05, 0.11, "triangle", 0.055));
      noise(ctx, now + 0.04, 0.12, 0.03, 1600, 800);
      break;
    case "combo":
      [784, 988, 1175, 1568].forEach((frequency, i) => tone(ctx, frequency, now + i * 0.045, 0.12, "square", 0.032));
      birdChirp(ctx, now + 0.14);
      break;
    case "power":
      tone(ctx, 392, now, 0.22, "sawtooth", 0.028, 1175);
      noise(ctx, now, 0.2, 0.045, 600, 2400);
      break;
    case "win":
      [523, 659, 784, 1046, 1318].forEach((frequency, i) => tone(ctx, frequency, now + i * 0.1, 0.22, "triangle", 0.065));
      birdChirp(ctx, now + 0.35);
      birdChirp(ctx, now + 0.6);
      break;
    case "lose":
      [392, 330, 262].forEach((frequency, i) => tone(ctx, frequency, now + i * 0.16, 0.2, "sine", 0.05));
      break;
    case "cascade":
      [880, 1108, 1318, 1760].forEach((frequency, i) => tone(ctx, frequency, now + i * 0.04, 0.1, "triangle", 0.045));
      noise(ctx, now, 0.16, 0.03, 2000, 900);
      break;
    case "special":
      tone(ctx, 523, now, 0.3, "sawtooth", 0.03, 1568);
      noise(ctx, now + 0.05, 0.25, 0.05, 500, 3000);
      birdChirp(ctx, now + 0.18);
      break;
    case "chest":
      noise(ctx, now, 0.12, 0.04, 700, 350);
      [659, 784, 1046, 1318].forEach((frequency, i) => tone(ctx, frequency, now + 0.08 + i * 0.07, 0.16, "triangle", 0.06));
      break;
    case "character":
      tone(ctx, 784, now, 0.08, "sine", 0.05, 1046);
      tone(ctx, 988, now + 0.09, 0.1, "sine", 0.045, 1318);
      break;
    case "blip":
      tone(ctx, 660, now, 0.06, "square", 0.025, 880);
      break;
    case "bonus":
      [1046, 1318, 1568, 2093].forEach((frequency, i) => tone(ctx, frequency, now + i * 0.05, 0.12, "square", 0.03));
      break;
    case "invalid":
      tone(ctx, 160, now, 0.16, "sawtooth", 0.045, 110);
      tone(ctx, 120, now + 0.05, 0.14, "square", 0.03, 90);
      break;
    case "specialCreate":
      tone(ctx, 659, now, 0.22, "triangle", 0.06, 1318);
      [988, 1318, 1760].forEach((frequency, i) => tone(ctx, frequency, now + 0.06 + i * 0.05, 0.14, "square", 0.028));
      noise(ctx, now, 0.2, 0.035, 900, 3200);
      break;
    case "comboCharge":
      tone(ctx, 440, now, 0.24, "sawtooth", 0.026, 1320);
      tone(ctx, 880, now + 0.1, 0.16, "sine", 0.04, 1760);
      break;
    case "coinFly":
      [1568, 1760, 2093, 2349].forEach((frequency, i) => tone(ctx, frequency, now + i * 0.045, 0.09, "square", 0.026));
      break;
    case "chestReveal":
      noise(ctx, now, 0.16, 0.045, 600, 2400);
      [784, 1046, 1318, 1568].forEach((frequency, i) => tone(ctx, frequency, now + 0.07 + i * 0.08, 0.2, "triangle", 0.06));
      birdChirp(ctx, now + 0.3);
      break;
    case "event":
      tone(ctx, 1046, now, 0.1, "triangle", 0.055);
      tone(ctx, 784, now + 0.09, 0.1, "triangle", 0.05);
      tone(ctx, 1318, now + 0.18, 0.16, "triangle", 0.06);
      break;
    case "phrase":
      [587, 880, 1175].forEach((frequency, i) => tone(ctx, frequency, now + i * 0.06, 0.14, "sine", 0.05));
      birdChirp(ctx, now + 0.16);
      break;
    case "growth":
      noise(ctx, now, 0.2, 0.03, 1400, 700);
      [523, 659, 880].forEach((frequency, i) => tone(ctx, frequency, now + 0.05 + i * 0.07, 0.15, "triangle", 0.05));
      break;
    case "rewardChoose":
      [880, 1175, 1568].forEach((frequency, i) => tone(ctx, frequency, now + i * 0.06, 0.15, "square", 0.03));
      break;
    case "mystery":
      tone(ctx, 392, now, 0.18, "sine", 0.05, 587);
      tone(ctx, 587, now + 0.14, 0.18, "sine", 0.045, 880);
      tone(ctx, 1175, now + 0.3, 0.22, "triangle", 0.055);
      break;
    case "star":
      tone(ctx, 1568, now, 0.12, "square", 0.03);
      tone(ctx, 2093, now + 0.08, 0.2, "square", 0.03);
      break;
    case "shop":
      tone(ctx, 988, now, 0.09, "square", 0.032);
      tone(ctx, 1318, now + 0.07, 0.09, "square", 0.032);
      tone(ctx, 1760, now + 0.14, 0.16, "triangle", 0.05);
      break;
  }
}


/* Ambient farm loop: soft breeze noise, occasional birds and gentle music
 * notes. Starts only after a user tap, stops on mute/unmount. Generated
 * sound only — never a voice. */
let ambienceTimer: ReturnType<typeof setInterval> | null = null;
let ambienceStep = 0;
const AMBIENCE_NOTES = [392, 440, 523, 587, 659, 587, 523, 440];

export function startTop30Ambience(muted: boolean): void {
  if (muted || ambienceTimer) return;
  const ctx = context();
  if (!ctx) return;
  const tick = () => {
    const now = ctx.currentTime + 0.02;
    noise(ctx, now, 1.6, 0.012, 420, 260);
    tone(ctx, AMBIENCE_NOTES[ambienceStep % AMBIENCE_NOTES.length], now + 0.2, 0.7, "sine", 0.018);
    if (ambienceStep % 3 === 1) birdChirp(ctx, now + 0.7);
    ambienceStep += 1;
  };
  tick();
  ambienceTimer = setInterval(tick, 2400);
}

export function stopTop30Ambience(): void {
  if (ambienceTimer) clearInterval(ambienceTimer);
  ambienceTimer = null;
}

export function top30AmbiencePlaying(): boolean {
  return ambienceTimer !== null;
}

/** Tiny haptics; respects mute and reduced-motion. */
export function top30Haptic(pattern: number | number[], muted: boolean): void {
  if (muted || typeof navigator === "undefined" || !("vibrate" in navigator)) return;
  try {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    navigator.vibrate(pattern);
  } catch {
    // Haptics are best-effort only.
  }
}
