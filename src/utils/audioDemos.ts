import type { LessonAudioDemoId } from '../types/domain';

export interface AudioDemoSpec {
  id: LessonAudioDemoId;
  title: string;
  subtitle: string;
  problemLabel: string;
  fixedLabel: string;
  listenCue: string;
  sundayTip: string;
}

export type AudioDemoVariant = 'problem' | 'fixed';

export interface AudioDemoPlayerState {
  activeDemoId: LessonAudioDemoId | null;
  variant: AudioDemoVariant;
  volume: number;
  isPlaying: boolean;
}

export const AUDIO_DEMO_SPECS: AudioDemoSpec[] = [
  {
    id: 'hpf-rumble',
    title: 'Mic Rumble & HVAC Thump',
    subtitle: '24 dB/oct high-pass filter clearing stage footsteps and air-handler roar',
    problemLabel: 'No HPF (Full Rumble)',
    fixedLabel: 'HPF 120 Hz ON',
    listenCue: 'Focus on the deep low-end thumps and background hum underneath the voice cadence.',
    sundayTip: 'Engage HPF (100–120 Hz) on every speech and vocal mic before touching EQ.',
  },
  {
    id: 'vocal-mud',
    title: 'Muddy / Boxy Vocal',
    subtitle: 'Removing thick 350 Hz low-mid buildup so consonants step forward',
    problemLabel: 'Untrimmed 350 Hz Mud',
    fixedLabel: 'LM -5 dB @ 350 Hz',
    listenCue: 'Listen for the heavy "blanket over the speaker" chestiness dropping away on B.',
    sundayTip: 'Cut 3–5 dB around 250–350 Hz before boosting treble to add clarity.',
  },
  {
    id: 'compression-even',
    title: 'Dynamic Speech & Leveling',
    subtitle: '4:1 compressor holding loud emphasis peaks steady while lifting soft words',
    problemLabel: 'Uncompressed Jumps',
    fixedLabel: '4:1 Comp (-18 dB Thr, Even)',
    listenCue: 'Notice the wide quiet-to-loud swings on A versus steady, intelligible volume on B.',
    sundayTip: 'Aim for 3–6 dB of gain reduction on normal pastor peaks with light makeup gain.',
  },
  {
    id: 'gate-chopping',
    title: 'Over-Gated Soft Prayer',
    subtitle: 'Why high gate thresholds chop soft word starts and trailing syllables',
    problemLabel: 'Aggressive Gate (Chops Words)',
    fixedLabel: 'Gate Off / 18 dB Depth',
    listenCue: 'Catch the clipped breathy word endings and abrupt dead-air dropouts on A.',
    sundayTip: 'Leave gates OFF on pastor/prayer mics — use gentle depth or mute scenes instead.',
  },
  {
    id: 'polarity-cancel',
    title: 'Dual-Mic Polarity Cancellation',
    subtitle: 'In-polarity summation versus inverted phase wiping out bass and punch',
    problemLabel: 'Inverted Ø (Hollow, No Bass)',
    fixedLabel: 'In-Polarity (Full Punch)',
    listenCue: 'Hear the kick and low-mid body suddenly disappear on A, leaving a thin papery sound.',
    sundayTip: 'Check Ø polarity anytime two mics cover one source (kick in/out, snare top/bottom).',
  },
  {
    id: 'feedback-notch',
    title: 'Narrow Feedback Ring',
    subtitle: 'Surgical high-Q notch cutting a piercing 3.15 kHz howl without dulling tone',
    problemLabel: '3.15 kHz Ringing',
    fixedLabel: '-12 dB Notch @ 3.15 kHz',
    listenCue: 'Track the steady high ringing tone sitting over the voice and room noise.',
    sundayTip: 'Pull the fader down first, then use a tight Q = 6–10 notch on the exact ringing pitch.',
  },
  {
    id: 'reverb-predelay',
    title: 'Reverb Clarity & Pre-Delay',
    subtitle: 'Separating consonant attacks from the sanctuary tail with 45 ms pre-delay',
    problemLabel: '0 ms Pre-Delay (Washed Out)',
    fixedLabel: '45 ms Pre-Delay (Clear Words)',
    listenCue: 'Hear each syllable onset pop clearly before the reverb bloom opens up on B.',
    sundayTip: 'Set 30–50 ms of pre-delay on worship vocal verbs so lyrics stay crisp in live rooms.',
  },
  {
    id: 'clipping-headroom',
    title: 'Digital Clipping vs. Headroom',
    subtitle: 'Clean analog-style headroom versus harsh 0 dBFS waveform crunch',
    problemLabel: '0 dBFS Clip (Harsh Crackle)',
    fixedLabel: '-18 dBFS / 0 dB SQ (Clean)',
    listenCue: 'Listen to the fuzzy harmonic grit on loud chord attacks at matched loudness.',
    sundayTip: 'Back down preamp Gain or engage the −20 dB Pad so peaks hover around −18 to −12 dBFS.',
  },
  {
    id: 'ground-hum',
    title: 'Acoustic DI Ground-Loop Hum',
    subtitle: 'Eliminating 60/120 Hz electrical buzz at the source without cutting guitar tone',
    problemLabel: '60/120 Hz Hum ON',
    fixedLabel: 'DI GND Lift ON (Clean)',
    listenCue: 'Listen underneath the strummed chords for the steady wall-power hum disappearing on B.',
    sundayTip: 'Mute briefly and flip the DI GND Lift switch instead of carving away bass with EQ.',
  },
  {
    id: 'de-esser-sibilance',
    title: 'Harsh Vocal Sibilance',
    subtitle: 'Taming sharp 6.5 kHz "S" bursts while leaving natural vocal brightness intact',
    problemLabel: 'Uncontrolled 6.5 kHz "S"',
    fixedLabel: 'De-Esser Cut @ 6.5 kHz',
    listenCue: 'Focus on the stinging high-frequency "S/T" bursts jumping out on A.',
    sundayTip: 'Use a split-band De-Esser around 5–7.5 kHz so bright headsets stay smooth, not dull.',
  },
];

const SAFETY_CEILING_GAIN = Math.pow(10, -6 / 20);
const CROSSFADE_TC_SEC = 0.014; // ~42ms to 95% settled
const FADE_IN_TC_SEC = 0.01;
const FADE_OUT_TC_SEC = 0.009;
const RETIRE_DELAY_MS = 95;

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

function resolveAudioContextConstructor(): (new () => AudioContext) | null {
  if (typeof window === 'undefined') return null;
  if (typeof window.AudioContext === 'function') {
    return window.AudioContext;
  }
  if ('webkitAudioContext' in window) {
    const candidate = (window as { webkitAudioContext?: unknown }).webkitAudioContext;
    if (typeof candidate === 'function') {
      return candidate as new () => AudioContext;
    }
  }
  return null;
}

function mulberry32(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state += 0x6d2b79f5;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function createPinkNoiseArray(sampleCount: number, seed: number): Float32Array {
  const rng = mulberry32(seed);
  const out = new Float32Array(sampleCount);
  let b0 = 0;
  let b1 = 0;
  let b2 = 0;
  let b3 = 0;
  let b4 = 0;
  let b5 = 0;
  let b6 = 0;

  for (let i = 0; i < sampleCount; i++) {
    const white = rng() * 2 - 1;
    b0 = 0.99886 * b0 + white * 0.0555179;
    b1 = 0.99332 * b1 + white * 0.0750759;
    b2 = 0.96900 * b2 + white * 0.1538520;
    b3 = 0.86650 * b3 + white * 0.3104856;
    b4 = 0.55000 * b4 + white * 0.5329522;
    b5 = -0.7616 * b5 - white * 0.0168980;
    out[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.045;
    b6 = white * 0.115926;
  }

  return out;
}

function createBufferFromArray(ctx: AudioContext, data: Float32Array): AudioBuffer {
  const buffer = ctx.createBuffer(1, data.length, ctx.sampleRate);
  buffer.getChannelData(0).set(data);
  return buffer;
}

function smoothStep(edge0: number, edge1: number, x: number): number {
  const t = clamp((x - edge0) / (edge1 - edge0), 0, 1);
  return t * t * (3 - 2 * t);
}

function synthesizeVocalCadence(
  sampleRate: number,
  durationSec: number,
  baseHz: number,
  syllables: Array<{ start: number; dur: number; amp: number; pitchShift?: number }>,
  seed: number,
  breathAmount = 0.055,
): Float32Array {
  const count = Math.floor(sampleRate * durationSec);
  const out = new Float32Array(count);
  const rng = mulberry32(seed);
  let phase = 0;

  for (let i = 0; i < count; i++) {
    const t = i / sampleRate;
    let env = 0;
    let pitch = baseHz;

    for (const syl of syllables) {
      const dt = t - syl.start;
      if (dt >= 0 && dt <= syl.dur) {
        const attack = Math.min(0.035, syl.dur * 0.2);
        const release = Math.min(0.11, syl.dur * 0.35);
        const rise = smoothStep(0, attack, dt);
        const fall = 1 - smoothStep(syl.dur - release, syl.dur, dt);
        const localEnv = rise * fall * syl.amp;
        if (localEnv > env) {
          env = localEnv;
          const contour = Math.sin((dt / syl.dur) * Math.PI) * 0.07;
          pitch = baseHz * (1 + (syl.pitchShift ?? 0) + contour);
        }
      }
    }

    const vibrato = 1 + 0.008 * Math.sin(2 * Math.PI * 5.1 * t);
    phase += (2 * Math.PI * pitch * vibrato) / sampleRate;

    const harmonics =
      Math.sin(phase) * 0.42 +
      Math.sin(phase * 2) * 0.3 +
      Math.sin(phase * 3) * 0.21 +
      Math.sin(phase * 4) * 0.14 +
      Math.sin(phase * 5) * 0.1 +
      Math.sin(phase * 6) * 0.07 +
      Math.sin(phase * 8) * 0.045;

    const breath = (rng() * 2 - 1) * breathAmount;
    out[i] = (harmonics * 0.34 + breath) * env;
  }

  return out;
}

function createRumbleVoiceBuffer(ctx: AudioContext): AudioBuffer {
  const durationSec = 3.2;
  const count = Math.floor(ctx.sampleRate * durationSec);
  const voice = synthesizeVocalCadence(
    ctx.sampleRate,
    durationSec,
    136,
    [
      { start: 0.12, dur: 0.36, amp: 0.92, pitchShift: 0.03 },
      { start: 0.56, dur: 0.28, amp: 0.85, pitchShift: -0.02 },
      { start: 0.96, dur: 0.44, amp: 0.96, pitchShift: 0.05 },
      { start: 1.62, dur: 0.34, amp: 0.88, pitchShift: -0.04 },
      { start: 2.08, dur: 0.42, amp: 0.94, pitchShift: 0.02 },
      { start: 2.6, dur: 0.38, amp: 0.82, pitchShift: -0.03 },
    ],
    101,
    0.04,
  );
  const thumpOffsets = [0.24, 0.82, 1.48, 2.05, 2.74];
  const out = new Float32Array(count);

  for (let i = 0; i < count; i++) {
    const t = i / ctx.sampleRate;
    const hvac =
      Math.sin(2 * Math.PI * 38 * t) * 0.17 +
      Math.sin(2 * Math.PI * 52 * t + 0.8) * 0.13 * (0.72 + 0.28 * Math.sin(2 * Math.PI * 0.625 * t)) +
      Math.sin(2 * Math.PI * 66 * t + 1.9) * 0.07;

    let thump = 0;
    for (const offset of thumpOffsets) {
      const dt = t - offset;
      if (dt >= 0 && dt < 0.36) {
        const freq = 36 + 34 * Math.exp(-dt * 11);
        const env = Math.sin(Math.min(1, dt / 0.014) * (Math.PI / 2)) * Math.exp(-dt * 8.5);
        thump += Math.sin(2 * Math.PI * freq * dt) * env * 0.44;
      }
    }

    out[i] = clamp(voice[i] * 0.92 + hvac + thump, -0.92, 0.92);
  }

  return createBufferFromArray(ctx, out);
}

function createMudVocalBuffer(ctx: AudioContext): AudioBuffer {
  const durationSec = 3.0;
  const voice = synthesizeVocalCadence(
    ctx.sampleRate,
    durationSec,
    148,
    [
      { start: 0.1, dur: 0.38, amp: 0.92, pitchShift: 0.02 },
      { start: 0.56, dur: 0.32, amp: 0.88, pitchShift: 0.06 },
      { start: 0.98, dur: 0.48, amp: 0.96, pitchShift: -0.02 },
      { start: 1.66, dur: 0.36, amp: 0.9, pitchShift: 0.04 },
      { start: 2.1, dur: 0.46, amp: 0.95, pitchShift: -0.04 },
    ],
    202,
    0.055,
  );
  return createBufferFromArray(ctx, voice);
}

function createDynamicSpeechBuffer(ctx: AudioContext): AudioBuffer {
  // ~16 dB swing between quiet (0.16) and loud (1.0) syllables.
  const durationSec = 3.8;
  const voice = synthesizeVocalCadence(
    ctx.sampleRate,
    durationSec,
    142,
    [
      { start: 0.12, dur: 0.38, amp: 0.16, pitchShift: -0.05 },
      { start: 0.58, dur: 0.34, amp: 0.18, pitchShift: -0.02 },
      { start: 1.04, dur: 0.44, amp: 1.0, pitchShift: 0.09 },
      { start: 1.56, dur: 0.28, amp: 0.86, pitchShift: 0.05 },
      { start: 2.02, dur: 0.42, amp: 0.15, pitchShift: -0.04 },
      { start: 2.52, dur: 0.38, amp: 0.19, pitchShift: -0.01 },
      { start: 3.02, dur: 0.46, amp: 0.98, pitchShift: 0.08 },
    ],
    303,
    0.045,
  );
  for (let i = 0; i < voice.length; i++) {
    voice[i] = clamp(voice[i] * 1.48, -0.82, 0.82);
  }
  return createBufferFromArray(ctx, voice);
}

function createPrayerGateBuffers(ctx: AudioContext): { clean: AudioBuffer; gated: AudioBuffer } {
  const durationSec = 3.6;
  const sampleRate = ctx.sampleRate;
  const count = Math.floor(sampleRate * durationSec);
  const clean = synthesizeVocalCadence(
    sampleRate,
    durationSec,
    128,
    [
      { start: 0.14, dur: 0.56, amp: 0.72, pitchShift: 0.01 },
      { start: 0.88, dur: 0.48, amp: 0.64, pitchShift: -0.03 },
      { start: 1.54, dur: 0.66, amp: 0.78, pitchShift: 0.04 },
      { start: 2.4, dur: 0.52, amp: 0.6, pitchShift: -0.02 },
      { start: 3.02, dur: 0.4, amp: 0.52, pitchShift: -0.05 },
    ],
    404,
    0.07,
  );

  // Subtle room air floor so hard gate drops to dead silence are immediately noticeable
  const roomFloor = createPinkNoiseArray(count, 405);
  for (let i = 0; i < count; i++) {
    clean[i] = clamp(clean[i] * 1.15 + roomFloor[i] * 0.22, -0.8, 0.8);
  }

  // Aggressive gate envelope: rms detector chops soft onsets, trailing syllables & quiet tails
  const gated = new Float32Array(count);
  let env = 0;
  let gateOpen = false;
  let gateGain = 0;
  const openThr = 0.125;
  const closeThr = 0.098;
  const attackCoef = Math.exp(-1 / (sampleRate * 0.004));
  const releaseCoef = Math.exp(-1 / (sampleRate * 0.014));
  const gateOpenCoef = Math.exp(-1 / (sampleRate * 0.002));
  const gateCloseCoef = Math.exp(-1 / (sampleRate * 0.006));

  for (let i = 0; i < count; i++) {
    const abs = Math.abs(clean[i]);
    env = abs > env ? env * attackCoef + abs * (1 - attackCoef) : env * releaseCoef + abs * (1 - releaseCoef);
    if (!gateOpen && env >= openThr) gateOpen = true;
    else if (gateOpen && env <= closeThr) gateOpen = false;

    const target = gateOpen ? 1 : 0;
    const coef = target > gateGain ? gateOpenCoef : gateCloseCoef;
    gateGain = gateGain * coef + target * (1 - coef);
    gated[i] = clean[i] * gateGain;
  }

  return {
    clean: createBufferFromArray(ctx, clean),
    gated: createBufferFromArray(ctx, gated),
  };
}

function createPolarityBuffers(ctx: AudioContext): { mic1: AudioBuffer; mic2: AudioBuffer } {
  const durationSec = 2.0;
  const sampleRate = ctx.sampleRate;
  const count = Math.floor(sampleRate * durationSec);
  const mic1 = new Float32Array(count);
  const mic2 = new Float32Array(count);
  const rng = mulberry32(505);

  const kicks = [0.0, 0.5, 1.0, 1.375];
  const snares = [0.5, 1.5];
  const bassNotes = [
    { start: 0.0, freq: 55.0 },
    { start: 0.5, freq: 65.41 },
    { start: 1.0, freq: 73.42 },
    { start: 1.5, freq: 61.74 },
  ];

  // Build low-mid body & high air separately so mic2 shares polarity-sensitive bass
  // while slight air offset keeps inverted sum hollow rather than pure silence.
  const body = new Float32Array(count);
  const air = new Float32Array(count);

  for (const offset of kicks) {
    const start = Math.floor(offset * sampleRate);
    const len = Math.floor(0.34 * sampleRate);
    for (let i = 0; i < len && start + i < count; i++) {
      const t = i / sampleRate;
      const freq = 52 + 120 * Math.exp(-t * 26);
      const env = Math.exp(-t * 8.5);
      body[start + i] += Math.sin(2 * Math.PI * freq * t) * env * 0.52;
      air[start + i] += (rng() * 2 - 1) * Math.exp(-t * 80) * 0.12;
    }
  }

  for (const note of bassNotes) {
    const start = Math.floor(note.start * sampleRate);
    const len = Math.floor(0.46 * sampleRate);
    for (let i = 0; i < len && start + i < count; i++) {
      const t = i / sampleRate;
      const env = Math.sin(Math.min(1, t / 0.015) * (Math.PI / 2)) * Math.exp(-t * 4.2);
      body[start + i] +=
        (Math.sin(2 * Math.PI * note.freq * t) * 0.34 +
          Math.sin(2 * Math.PI * note.freq * 2 * t) * 0.18 +
          Math.sin(2 * Math.PI * note.freq * 3 * t) * 0.07) *
        env;
    }
  }

  for (const offset of snares) {
    const start = Math.floor(offset * sampleRate);
    const len = Math.floor(0.24 * sampleRate);
    for (let i = 0; i < len && start + i < count; i++) {
      const t = i / sampleRate;
      const tone = Math.sin(2 * Math.PI * 192 * t) * Math.exp(-t * 18) * 0.25;
      const snap = (rng() * 2 - 1) * Math.exp(-t * 16) * 0.34;
      body[start + i] += tone;
      air[start + i] += snap;
    }
  }

  const airShift = Math.max(1, Math.floor(0.00022 * sampleRate)); // ~0.22 ms comb offset on transients
  for (let i = 0; i < count; i++) {
    const delayedAir = air[(i - airShift + count) % count];
    mic1[i] = clamp(body[i] + air[i], -0.85, 0.85);
    mic2[i] = clamp(body[i] * 0.94 + delayedAir * 0.82, -0.85, 0.85);
  }

  return {
    mic1: createBufferFromArray(ctx, mic1),
    mic2: createBufferFromArray(ctx, mic2),
  };
}

function createFeedbackBedBuffer(ctx: AudioContext): AudioBuffer {
  const durationSec = 3.0;
  const count = Math.floor(ctx.sampleRate * durationSec);
  const pink = createPinkNoiseArray(count, 606);
  const voice = synthesizeVocalCadence(
    ctx.sampleRate,
    durationSec,
    152,
    [
      { start: 0.15, dur: 0.42, amp: 0.72, pitchShift: 0.03 },
      { start: 0.72, dur: 0.36, amp: 0.68, pitchShift: -0.02 },
      { start: 1.32, dur: 0.48, amp: 0.75, pitchShift: 0.04 },
      { start: 2.04, dur: 0.44, amp: 0.7, pitchShift: -0.03 },
    ],
    607,
    0.05,
  );
  const out = new Float32Array(count);
  for (let i = 0; i < count; i++) {
    out[i] = clamp(pink[i] * 0.45 + voice[i] * 0.7, -0.85, 0.85);
  }
  return createBufferFromArray(ctx, out);
}

function createReverbStabsBuffer(ctx: AudioContext): AudioBuffer {
  const durationSec = 2.8;
  const sampleRate = ctx.sampleRate;
  const count = Math.floor(sampleRate * durationSec);
  const voice = synthesizeVocalCadence(
    sampleRate,
    durationSec,
    196,
    [
      { start: 0.12, dur: 0.22, amp: 0.95, pitchShift: 0.0 },
      { start: 0.82, dur: 0.2, amp: 0.92, pitchShift: 0.12 },
      { start: 1.52, dur: 0.22, amp: 0.95, pitchShift: 0.2 },
      { start: 2.22, dur: 0.18, amp: 0.86, pitchShift: -0.08 },
    ],
    707,
    0.05,
  );
  const rng = mulberry32(708);
  const out = new Float32Array(count);
  const hitStarts = [0.12, 0.82, 1.52, 2.22];

  for (let i = 0; i < count; i++) {
    const t = i / sampleRate;
    let consonant = 0;
    for (const start of hitStarts) {
      const dt = t - start;
      if (dt >= 0 && dt < 0.045) {
        const env = Math.sin((dt / 0.045) * Math.PI);
        consonant += (rng() * 2 - 1) * env * 0.24;
      }
    }
    out[i] = clamp(voice[i] * 1.1 + consonant, -0.88, 0.88);
  }

  return createBufferFromArray(ctx, out);
}

function createSanctuaryImpulseResponse(ctx: AudioContext): AudioBuffer {
  const durationSec = 2.1;
  const sampleRate = ctx.sampleRate;
  const length = Math.floor(sampleRate * durationSec);
  const buffer = ctx.createBuffer(2, length, sampleRate);
  const earlyTaps = [
    { ms: 12, gain: 0.42 },
    { ms: 21, gain: 0.34 },
    { ms: 33, gain: 0.26 },
    { ms: 46, gain: 0.19 },
  ];

  for (let ch = 0; ch < 2; ch++) {
    const data = buffer.getChannelData(ch);
    const rng = mulberry32(750 + ch * 31);
    let lp = 0;

    for (let i = 0; i < length; i++) {
      const t = i / sampleRate;
      const white = rng() * 2 - 1;
      // Gentle low-pass damping so the hall tail decays warmly like a wood sanctuary
      const alpha = 0.22 - 0.12 * (t / durationSec);
      lp += (white - lp) * alpha;
      const decay = Math.pow(1 - t / durationSec, 2.75);
      data[i] = lp * decay * 0.85;
    }

    for (const tap of earlyTaps) {
      const offset = Math.floor(((tap.ms + ch * 2.5) / 1000) * sampleRate);
      if (offset < length) {
        data[offset] += tap.gain * (ch === 0 ? 1 : -0.9);
      }
    }
  }

  return buffer;
}

function createWarmChordBuffer(ctx: AudioContext): AudioBuffer {
  const durationSec = 2.4;
  const sampleRate = ctx.sampleRate;
  const count = Math.floor(sampleRate * durationSec);
  const out = new Float32Array(count);
  const chords = [
    { start: 0.0, freqs: [146.83, 220.0, 293.66, 369.99] }, // D major
    { start: 0.6, freqs: [164.81, 246.94, 329.63, 415.3] }, // E major
    { start: 1.2, freqs: [130.81, 196.0, 261.63, 329.63] }, // C major
    { start: 1.8, freqs: [110.0, 164.81, 220.0, 277.18] }, // A major
  ];

  for (const chord of chords) {
    const start = Math.floor(chord.start * sampleRate);
    const len = Math.floor(0.58 * sampleRate);
    for (let i = 0; i < len && start + i < count; i++) {
      const t = i / sampleRate;
      const env = Math.sin(Math.min(1, t / 0.014) * (Math.PI / 2)) * Math.exp(-t * 3.6);
      let sum = 0;
      for (let s = 0; s < chord.freqs.length; s++) {
        const f = chord.freqs[s];
        sum +=
          (Math.sin(2 * Math.PI * f * t) * 0.16 + Math.sin(2 * Math.PI * f * 2 * t) * 0.03) /
          (s * 0.18 + 1);
      }
      sum += Math.sin(2 * Math.PI * (64 + 72 * Math.exp(-t * 24)) * t) * Math.exp(-t * 13) * 0.19;
      out[start + i] += sum * env;
    }
  }

  for (let i = 0; i < count; i++) {
    out[i] = clamp(out[i], -0.82, 0.82);
  }
  return createBufferFromArray(ctx, out);
}

function createHardClipCurve(): Float32Array<ArrayBuffer> {
  const samples = 2048;
  const curve = new Float32Array(new ArrayBuffer(samples * 4));
  const knee = 0.26;
  for (let i = 0; i < samples; i++) {
    const x = (i * 2) / (samples - 1) - 1;
    if (Math.abs(x) <= knee) {
      curve[i] = x / knee;
    } else {
      curve[i] = Math.sign(x) * (0.98 + 0.02 * Math.tanh((Math.abs(x) - knee) * 14));
    }
  }
  return curve;
}

function createAcousticStrumBuffer(ctx: AudioContext): AudioBuffer {
  const durationSec = 2.0;
  const sampleRate = ctx.sampleRate;
  const count = Math.floor(sampleRate * durationSec);
  const out = new Float32Array(count);
  const strings = [110.0, 164.81, 220.0, 277.18, 329.63, 440.0];
  const strumOffsets = [0.0, 1.0];

  for (const offset of strumOffsets) {
    for (let s = 0; s < strings.length; s++) {
      const start = Math.floor((offset + s * 0.018) * sampleRate);
      const len = Math.floor(0.95 * sampleRate);
      const f = strings[s];
      for (let i = 0; i < len && start + i < count; i++) {
        const t = i / sampleRate;
        const env = Math.sin(Math.min(1, t / 0.005) * (Math.PI / 2)) * Math.exp(-t * (2.6 + s * 0.35));
        const body =
          Math.sin(2 * Math.PI * f * t) * 0.55 +
          Math.sin(2 * Math.PI * f * 2 * t) * 0.24 * Math.exp(-t * 3.8) +
          Math.sin(2 * Math.PI * f * 3 * t) * 0.1 * Math.exp(-t * 5.5);
        out[start + i] += (body * 0.14 * env) / (s * 0.15 + 1);
      }
    }
  }

  for (let i = 0; i < count; i++) {
    out[i] = clamp(out[i], -0.82, 0.82);
  }
  return createBufferFromArray(ctx, out);
}

function createSibilanceBuffers(ctx: AudioContext): { vocal: AudioBuffer; sibilance: AudioBuffer } {
  const durationSec = 3.2;
  const sampleRate = ctx.sampleRate;
  const count = Math.floor(sampleRate * durationSec);
  const vocal = synthesizeVocalCadence(
    sampleRate,
    durationSec,
    162,
    [
      { start: 0.16, dur: 0.34, amp: 0.9, pitchShift: 0.03 },
      { start: 0.72, dur: 0.3, amp: 0.84, pitchShift: -0.02 },
      { start: 1.24, dur: 0.38, amp: 0.92, pitchShift: 0.05 },
      { start: 1.88, dur: 0.34, amp: 0.88, pitchShift: 0.0 },
      { start: 2.48, dur: 0.36, amp: 0.9, pitchShift: -0.03 },
    ],
    901,
    0.04,
  );
  const rng = mulberry32(902);
  const bursts = [
    { start: 0.07, dur: 0.11 },
    { start: 0.5, dur: 0.1 },
    { start: 1.14, dur: 0.12 },
    { start: 1.62, dur: 0.11 },
    { start: 2.22, dur: 0.11 },
    { start: 2.84, dur: 0.12 },
  ];
  const sibilance = new Float32Array(count);

  for (const burst of bursts) {
    const start = Math.floor(burst.start * sampleRate);
    const len = Math.floor(burst.dur * sampleRate);
    for (let i = 0; i < len && start + i < count; i++) {
      const env = Math.sin((i / len) * Math.PI);
      sibilance[start + i] = (rng() * 2 - 1) * env * 0.62;
    }
  }

  return {
    vocal: createBufferFromArray(ctx, vocal),
    sibilance: createBufferFromArray(ctx, sibilance),
  };
}

interface DemoSession {
  id: LessonAudioDemoId;
  fadeGain: GainNode;
  problemGain: GainNode;
  fixedGain: GainNode;
  sources: AudioScheduledSourceNode[];
  nodes: AudioNode[];
  cleanupTimer: number | null;
}

class AudioDemoPlayer {
  private ctx: AudioContext | null = null;
  private outputGain: GainNode | null = null;
  private activeSession: DemoSession | null = null;
  private retiringSessions: Set<DemoSession> = new Set();
  private listeners: Set<() => void> = new Set();

  private state: AudioDemoPlayerState = {
    activeDemoId: null,
    variant: 'problem',
    volume: 0.45,
    isPlaying: false,
  };

  subscribe = (listener: () => void): (() => void) => {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  };

  getState = (): AudioDemoPlayerState => this.state;

  getSpec(demoId: LessonAudioDemoId): AudioDemoSpec | undefined {
    return AUDIO_DEMO_SPECS.find((spec) => spec.id === demoId);
  }

  private emit(next: Partial<AudioDemoPlayerState>): void {
    this.state = { ...this.state, ...next };
    for (const listener of this.listeners) {
      listener();
    }
  }

  private ensureContext(): AudioContext | null {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') {
        void this.ctx.resume().catch(() => undefined);
      }
      return this.ctx;
    }

    const Ctor = resolveAudioContextConstructor();
    if (!Ctor) return null;

    const ctx = new Ctor();
    const outputGain = ctx.createGain();
    outputGain.gain.value = this.state.volume;

    const safetyLimiter = ctx.createDynamicsCompressor();
    safetyLimiter.threshold.value = -6;
    safetyLimiter.knee.value = 0;
    safetyLimiter.ratio.value = 20;
    safetyLimiter.attack.value = 0.002;
    safetyLimiter.release.value = 0.1;

    const safetyCeiling = ctx.createGain();
    safetyCeiling.gain.value = SAFETY_CEILING_GAIN;

    outputGain.connect(safetyLimiter);
    safetyLimiter.connect(safetyCeiling);
    safetyCeiling.connect(ctx.destination);

    this.ctx = ctx;
    this.outputGain = outputGain;
    return ctx;
  }

  private retireSession(session: DemoSession): void {
    const ctx = this.ctx;
    if (ctx) {
      const now = ctx.currentTime;
      session.fadeGain.gain.setTargetAtTime(0, now, FADE_OUT_TC_SEC);
    }

    this.retiringSessions.add(session);
    const finalize = () => {
      session.cleanupTimer = null;
      this.retiringSessions.delete(session);
      for (const src of session.sources) {
        try {
          src.stop();
        } catch {
          // Already stopped
        }
        src.disconnect();
      }
      for (const node of session.nodes) {
        node.disconnect();
      }
    };

    if (typeof window === 'undefined') {
      finalize();
    } else {
      session.cleanupTimer = window.setTimeout(finalize, RETIRE_DELAY_MS);
    }
  }

  private buildDemoSession(
    ctx: AudioContext,
    demoId: LessonAudioDemoId,
    variant: AudioDemoVariant,
  ): DemoSession {
    const outputGain = this.outputGain!;
    const fadeGain = ctx.createGain();
    const problemGain = ctx.createGain();
    const fixedGain = ctx.createGain();
    const sources: AudioScheduledSourceNode[] = [];
    const nodes: AudioNode[] = [fadeGain, problemGain, fixedGain];

    const now = ctx.currentTime;
    const startAt = now + 0.01;

    fadeGain.gain.setValueAtTime(0.0001, now);
    fadeGain.gain.setTargetAtTime(1, now, FADE_IN_TC_SEC);

    problemGain.gain.value = variant === 'problem' ? 1 : 0;
    fixedGain.gain.value = variant === 'fixed' ? 1 : 0;

    problemGain.connect(fadeGain);
    fixedGain.connect(fadeGain);
    fadeGain.connect(outputGain);

    const track = <T extends AudioNode>(node: T): T => {
      nodes.push(node);
      return node;
    };

    const startLoop = (buffer: AudioBuffer): AudioBufferSourceNode => {
      const src = track(ctx.createBufferSource());
      src.buffer = buffer;
      src.loop = true;
      src.start(startAt);
      sources.push(src);
      return src;
    };

    const addVoiceFormants = (input: AudioNode): AudioNode => {
      const f1 = track(ctx.createBiquadFilter());
      f1.type = 'bandpass';
      f1.frequency.value = 540;
      f1.Q.value = 1.6;

      const f2 = track(ctx.createBiquadFilter());
      f2.type = 'bandpass';
      f2.frequency.value = 1850;
      f2.Q.value = 2.0;

      const warmth = track(ctx.createBiquadFilter());
      warmth.type = 'lowshelf';
      warmth.frequency.value = 220;
      warmth.gain.value = 3;

      const mix = track(ctx.createGain());
      mix.gain.value = 0.88;

      input.connect(warmth);
      warmth.connect(mix);
      input.connect(f1);
      f1.connect(mix);
      input.connect(f2);
      f2.connect(mix);
      return mix;
    };

    switch (demoId) {
      case 'hpf-rumble': {
        const src = startLoop(createRumbleVoiceBuffer(ctx));
        const probTrim = track(ctx.createGain());
        probTrim.gain.value = 0.72;
        src.connect(probTrim);
        probTrim.connect(problemGain);

        const hpf1 = track(ctx.createBiquadFilter());
        hpf1.type = 'highpass';
        hpf1.frequency.value = 120;
        hpf1.Q.value = 0.707;

        const hpf2 = track(ctx.createBiquadFilter());
        hpf2.type = 'highpass';
        hpf2.frequency.value = 120;
        hpf2.Q.value = 0.707;

        const fixTrim = track(ctx.createGain());
        fixTrim.gain.value = 0.82;

        src.connect(hpf1);
        hpf1.connect(hpf2);
        hpf2.connect(fixTrim);
        fixTrim.connect(fixedGain);
        break;
      }

      case 'vocal-mud': {
        const src = startLoop(createMudVocalBuffer(ctx));
        const voiced = addVoiceFormants(src);

        const mudBoost = track(ctx.createBiquadFilter());
        mudBoost.type = 'peaking';
        mudBoost.frequency.value = 350;
        mudBoost.Q.value = 1.45;
        mudBoost.gain.value = 7.5;

        const probTrim = track(ctx.createGain());
        probTrim.gain.value = 0.62;

        voiced.connect(mudBoost);
        mudBoost.connect(probTrim);
        probTrim.connect(problemGain);

        const mudCut = track(ctx.createBiquadFilter());
        mudCut.type = 'peaking';
        mudCut.frequency.value = 350;
        mudCut.Q.value = 1.5;
        mudCut.gain.value = -5.0;

        const presenceLift = track(ctx.createBiquadFilter());
        presenceLift.type = 'highshelf';
        presenceLift.frequency.value = 2200;
        presenceLift.gain.value = 2.0;

        const fixTrim = track(ctx.createGain());
        fixTrim.gain.value = 0.86;

        voiced.connect(mudCut);
        mudCut.connect(presenceLift);
        presenceLift.connect(fixTrim);
        fixTrim.connect(fixedGain);
        break;
      }

      case 'compression-even': {
        const src = startLoop(createDynamicSpeechBuffer(ctx));
        const voiced = addVoiceFormants(src);

        const probTrim = track(ctx.createGain());
        probTrim.gain.value = 0.88;
        voiced.connect(probTrim);
        probTrim.connect(problemGain);

        const comp = track(ctx.createDynamicsCompressor());
        comp.threshold.value = -24;
        comp.ratio.value = 4;
        comp.knee.value = 4;
        comp.attack.value = 0.006;
        comp.release.value = 0.13;

        const makeup = track(ctx.createGain());
        makeup.gain.value = 2.6;

        voiced.connect(comp);
        comp.connect(makeup);
        makeup.connect(fixedGain);
        break;
      }

      case 'gate-chopping': {
        const { clean, gated } = createPrayerGateBuffers(ctx);
        const gatedSrc = startLoop(gated);
        const cleanSrc = startLoop(clean);

        const gatedVoiced = addVoiceFormants(gatedSrc);
        const cleanVoiced = addVoiceFormants(cleanSrc);

        const trimProb = track(ctx.createGain());
        trimProb.gain.value = 0.85;
        const trimFix = track(ctx.createGain());
        trimFix.gain.value = 0.85;

        gatedVoiced.connect(trimProb);
        trimProb.connect(problemGain);
        cleanVoiced.connect(trimFix);
        trimFix.connect(fixedGain);
        break;
      }

      case 'polarity-cancel': {
        const { mic1, mic2 } = createPolarityBuffers(ctx);
        const src1 = startLoop(mic1);
        const src2 = startLoop(mic2);

        const inv = track(ctx.createGain());
        inv.gain.value = -1;
        src2.connect(inv);

        const probSum = track(ctx.createGain());
        probSum.gain.value = 0.65;
        src1.connect(probSum);
        inv.connect(probSum);
        probSum.connect(problemGain);

        const fixSum = track(ctx.createGain());
        fixSum.gain.value = 0.48;
        src1.connect(fixSum);
        src2.connect(fixSum);
        fixSum.connect(fixedGain);
        break;
      }

      case 'feedback-notch': {
        const bed = startLoop(createFeedbackBedBuffer(ctx));
        const ring = track(ctx.createOscillator());
        ring.type = 'sine';
        ring.frequency.value = 3150;
        ring.start(startAt);
        sources.push(ring);

        const ringTrim = track(ctx.createGain());
        ringTrim.gain.value = 0.13;
        ring.connect(ringTrim);

        const sum = track(ctx.createGain());
        sum.gain.value = 0.72;
        bed.connect(sum);
        ringTrim.connect(sum);

        sum.connect(problemGain);

        const notch = track(ctx.createBiquadFilter());
        notch.type = 'peaking';
        notch.frequency.value = 3150;
        notch.Q.value = 9.0;
        notch.gain.value = -14.0;

        sum.connect(notch);
        notch.connect(fixedGain);
        break;
      }

      case 'reverb-predelay': {
        const drySrc = startLoop(createReverbStabsBuffer(ctx));
        const irBuffer = createSanctuaryImpulseResponse(ctx);

        const dryProb = track(ctx.createGain());
        dryProb.gain.value = 0.56;
        const convProb = track(ctx.createConvolver());
        convProb.buffer = irBuffer;
        const wetProb = track(ctx.createGain());
        wetProb.gain.value = 0.62;

        drySrc.connect(dryProb);
        dryProb.connect(problemGain);
        drySrc.connect(convProb);
        convProb.connect(wetProb);
        wetProb.connect(problemGain);

        const dryFix = track(ctx.createGain());
        dryFix.gain.value = 0.62;
        const preDelay = track(ctx.createDelay(0.15));
        preDelay.delayTime.value = 0.045;
        const convFix = track(ctx.createConvolver());
        convFix.buffer = irBuffer;
        const wetFix = track(ctx.createGain());
        wetFix.gain.value = 0.54;

        drySrc.connect(dryFix);
        dryFix.connect(fixedGain);
        drySrc.connect(preDelay);
        preDelay.connect(convFix);
        convFix.connect(wetFix);
        wetFix.connect(fixedGain);
        break;
      }

      case 'clipping-headroom': {
        const src = startLoop(createWarmChordBuffer(ctx));

        const preDrive = track(ctx.createGain());
        preDrive.gain.value = 2.8;

        const shaper = track(ctx.createWaveShaper());
        shaper.oversample = '2x';
        shaper.curve = createHardClipCurve();

        const clipMakeup = track(ctx.createGain());
        clipMakeup.gain.value = 0.13;

        src.connect(preDrive);
        preDrive.connect(shaper);
        shaper.connect(clipMakeup);
        clipMakeup.connect(problemGain);

        const cleanTrim = track(ctx.createGain());
        cleanTrim.gain.value = 0.85;
        src.connect(cleanTrim);
        cleanTrim.connect(fixedGain);
        break;
      }

      case 'ground-hum': {
        const chord = startLoop(createAcousticStrumBuffer(ctx));
        const chordGain = track(ctx.createGain());
        chordGain.gain.value = 0.86;
        chord.connect(chordGain);

        // Acoustic chord goes identically to both outputs — zero EQ cuts on the instrument!
        chordGain.connect(problemGain);
        chordGain.connect(fixedGain);

        const hum60 = track(ctx.createOscillator());
        hum60.type = 'sine';
        hum60.frequency.value = 60;
        const hum60Gain = track(ctx.createGain());
        hum60Gain.gain.value = 0.16;

        const hum120 = track(ctx.createOscillator());
        hum120.type = 'sine';
        hum120.frequency.value = 120;
        const hum120Gain = track(ctx.createGain());
        hum120Gain.gain.value = 0.11;

        const hum180 = track(ctx.createOscillator());
        hum180.type = 'sine';
        hum180.frequency.value = 180;
        const hum180Gain = track(ctx.createGain());
        hum180Gain.gain.value = 0.032;

        hum60.connect(hum60Gain);
        hum60Gain.connect(problemGain);
        hum120.connect(hum120Gain);
        hum120Gain.connect(problemGain);
        hum180.connect(hum180Gain);
        hum180Gain.connect(problemGain);

        hum60.start(startAt);
        hum120.start(startAt);
        hum180.start(startAt);
        sources.push(hum60, hum120, hum180);
        break;
      }

      case 'de-esser-sibilance': {
        const { vocal, sibilance } = createSibilanceBuffers(ctx);
        const vocalSrc = startLoop(vocal);
        const sibSrc = startLoop(sibilance);

        const voiced = addVoiceFormants(vocalSrc);
        voiced.connect(problemGain);
        voiced.connect(fixedGain);

        const sibFilter = track(ctx.createBiquadFilter());
        sibFilter.type = 'bandpass';
        sibFilter.frequency.value = 6500;
        sibFilter.Q.value = 2.6;
        sibSrc.connect(sibFilter);

        const sibProbGain = track(ctx.createGain());
        sibProbGain.gain.value = 0.95;

        const sibFixGain = track(ctx.createGain());
        sibFixGain.gain.value = 0.15;

        sibFilter.connect(sibProbGain);
        sibProbGain.connect(problemGain);

        sibFilter.connect(sibFixGain);
        sibFixGain.connect(fixedGain);
        break;
      }
    }

    return {
      id: demoId,
      fadeGain,
      problemGain,
      fixedGain,
      sources,
      nodes,
      cleanupTimer: null,
    };
  }

  start(demoId: LessonAudioDemoId, variant: AudioDemoVariant, volume?: number): void {
    const nextVolume = volume !== undefined ? clamp(volume, 0, 1) : this.state.volume;
    const ctx = this.ensureContext();
    if (!ctx || !this.outputGain) return;

    this.outputGain.gain.setTargetAtTime(nextVolume, ctx.currentTime, 0.015);

    if (this.activeSession) {
      this.retireSession(this.activeSession);
      this.activeSession = null;
    }

    this.activeSession = this.buildDemoSession(ctx, demoId, variant);
    this.emit({
      activeDemoId: demoId,
      variant,
      volume: nextVolume,
      isPlaying: true,
    });
  }

  setVariant(variant: AudioDemoVariant): void {
    const session = this.activeSession;
    const ctx = this.ctx;
    if (session && ctx) {
      const now = ctx.currentTime;
      session.problemGain.gain.setTargetAtTime(variant === 'problem' ? 1 : 0, now, CROSSFADE_TC_SEC);
      session.fixedGain.gain.setTargetAtTime(variant === 'fixed' ? 1 : 0, now, CROSSFADE_TC_SEC);
    }
    this.emit({ variant });
  }

  setVolume(volume: number): void {
    const nextVolume = clamp(volume, 0, 1);
    if (this.ctx && this.outputGain) {
      this.outputGain.gain.setTargetAtTime(nextVolume, this.ctx.currentTime, 0.018);
    }
    this.emit({ volume: nextVolume });
  }

  stop(): void {
    if (this.activeSession) {
      this.retireSession(this.activeSession);
      this.activeSession = null;
    }
    if (this.state.isPlaying || this.state.activeDemoId !== null) {
      this.emit({
        activeDemoId: null,
        isPlaying: false,
      });
    }
  }
}

export const audioDemoPlayer = new AudioDemoPlayer();
