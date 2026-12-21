import type { PEQBand, SQ5HpfSlopeDb } from '../types/domain';

export type AudioDemoSource =
  | 'pink-noise'
  | 'voice'
  | 'drum-pulse'
  | 'acoustic-hum'
  | 'feedback-ring'
  | 'rumble'
  | 'clipping';

export interface AudioEqConfig {
  hpfOn: boolean;
  hpfHz: number;
  hpfSlopeDb: SQ5HpfSlopeDb;
  bands: Pick<PEQBand, 'label' | 'freqHz' | 'gainDb' | 'q'>[];
}

export interface AudioCompressorConfig {
  enabled: boolean;
  thresholdDbfs: number;
  ratio: number;
}

const SAFETY_CEILING_GAIN = Math.pow(10, -6 / 20);
const DEFAULT_BAND_ORDER: PEQBand['label'][] = ['LF', 'LM', 'HM', 'HF'];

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

function bandTypeForLabel(label: PEQBand['label']): BiquadFilterType {
  switch (label) {
    case 'LF':
      return 'lowshelf';
    case 'LM':
    case 'HM':
      return 'peaking';
    case 'HF':
      return 'highshelf';
  }
}

function createPinkNoiseBuffer(ctx: AudioContext, durationSec: number): AudioBuffer {
  const sampleCount = Math.max(1, Math.floor(ctx.sampleRate * durationSec));
  const buffer = ctx.createBuffer(1, sampleCount, ctx.sampleRate);
  const data = buffer.getChannelData(0);

  let b0 = 0;
  let b1 = 0;
  let b2 = 0;
  let b3 = 0;
  let b4 = 0;
  let b5 = 0;
  let b6 = 0;

  for (let i = 0; i < sampleCount; i++) {
    const white = Math.random() * 2 - 1;
    b0 = 0.99886 * b0 + white * 0.0555179;
    b1 = 0.99332 * b1 + white * 0.0750759;
    b2 = 0.96900 * b2 + white * 0.1538520;
    b3 = 0.86650 * b3 + white * 0.3104856;
    b4 = 0.55000 * b4 + white * 0.5329522;
    b5 = -0.7616 * b5 - white * 0.0168980;
    data[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.045;
    b6 = white * 0.115926;
  }

  return buffer;
}

function createDrumPulseBuffer(ctx: AudioContext): AudioBuffer {
  const durationSec = 2.0;
  const sampleCount = Math.floor(ctx.sampleRate * durationSec);
  const buffer = ctx.createBuffer(1, sampleCount, ctx.sampleRate);
  const data = buffer.getChannelData(0);

  const beats = [
    { offsetSec: 0.0, kind: 'kick' as const },
    { offsetSec: 0.5, kind: 'snare' as const },
    { offsetSec: 1.0, kind: 'kick' as const },
    { offsetSec: 1.375, kind: 'kick' as const },
    { offsetSec: 1.5, kind: 'snare' as const },
  ];

  for (const beat of beats) {
    const start = Math.floor(beat.offsetSec * ctx.sampleRate);
    const length = Math.floor(0.28 * ctx.sampleRate);
    for (let i = 0; i < length && start + i < sampleCount; i++) {
      const t = i / ctx.sampleRate;
      if (beat.kind === 'kick') {
        const freq = 52 + 115 * Math.exp(-t * 28);
        const env = Math.exp(-t * 11);
        data[start + i] += Math.sin(2 * Math.PI * freq * t) * env * 0.65;
      } else {
        const tone = Math.sin(2 * Math.PI * 195 * t) * Math.exp(-t * 24) * 0.28;
        const noise = (Math.random() * 2 - 1) * Math.exp(-t * 18) * 0.34;
        data[start + i] += tone + noise;
      }
    }
  }

  return buffer;
}

function createVoiceLikeBuffer(ctx: AudioContext): AudioBuffer {
  const durationSec = 2.4;
  const sampleCount = Math.floor(ctx.sampleRate * durationSec);
  const buffer = ctx.createBuffer(1, sampleCount, ctx.sampleRate);
  const data = buffer.getChannelData(0);

  for (let i = 0; i < sampleCount; i++) {
    const t = i / ctx.sampleRate;
    const f0 = 132 + 16 * Math.sin(2 * Math.PI * 0.85 * t) + 6 * Math.sin(2 * Math.PI * 4.5 * t);
    const syllable = Math.max(0, Math.sin(2 * Math.PI * 2.1 * t) * 0.75 + 0.25);
    const pauseGate = t % 2.4 < 2.0 ? 1 : 0.08;
    const breath = (Math.random() * 2 - 1) * 0.04;

    const harmonic =
      Math.sin(2 * Math.PI * f0 * t) * 0.45 +
      Math.sin(2 * Math.PI * f0 * 2 * t) * 0.28 +
      Math.sin(2 * Math.PI * f0 * 3 * t) * 0.16 +
      Math.sin(2 * Math.PI * f0 * 4 * t) * 0.12 +
      Math.sin(2 * Math.PI * f0 * 5 * t) * 0.08;

    data[i] = (harmonic * 0.32 + breath) * syllable * pauseGate;
  }

  return buffer;
}

function createAcousticHumBuffer(ctx: AudioContext): AudioBuffer {
  const durationSec = 2.0;
  const sampleCount = Math.floor(ctx.sampleRate * durationSec);
  const buffer = ctx.createBuffer(1, sampleCount, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  const chordFreqs = [110, 164.81, 220, 277.18, 329.63];

  for (let i = 0; i < sampleCount; i++) {
    const t = i / ctx.sampleRate;
    const strumEnv = 0.45 + 0.55 * Math.exp(-(t % 1.0) * 3.8);
    let chord = 0;
    for (let s = 0; s < chordFreqs.length; s++) {
      chord += Math.sin(2 * Math.PI * chordFreqs[s] * t) * (0.14 / (s * 0.35 + 1));
    }
    const hum =
      Math.sin(2 * Math.PI * 60 * t) * 0.18 + Math.sin(2 * Math.PI * 120 * t) * 0.12;
    data[i] = chord * strumEnv + hum;
  }

  return buffer;
}

function createRumbleBuffer(ctx: AudioContext): AudioBuffer {
  const durationSec = 3.0;
  const sampleCount = Math.floor(ctx.sampleRate * durationSec);
  const pink = createPinkNoiseBuffer(ctx, durationSec).getChannelData(0);
  const buffer = ctx.createBuffer(1, sampleCount, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  const footsteps = [0.22, 0.88, 1.48, 2.18, 2.72];

  for (let i = 0; i < sampleCount; i++) {
    const t = i / ctx.sampleRate;
    const hvac =
      Math.sin(2 * Math.PI * 36 * t) * 0.16 +
      Math.sin(2 * Math.PI * 48 * t + 0.6) * 0.14 +
      Math.sin(2 * Math.PI * 62 * t + 1.4) * 0.08 * (0.65 + 0.35 * Math.sin(2 * Math.PI * 0.55 * t));

    let thump = 0;
    for (const offset of footsteps) {
      const dt = t - offset;
      if (dt >= 0 && dt < 0.32) {
        const freq = 32 + 38 * Math.exp(-dt * 12);
        const env = Math.sin(Math.min(1, dt / 0.015) * (Math.PI / 2)) * Math.exp(-dt * 9.5);
        thump += Math.sin(2 * Math.PI * freq * dt) * env * 0.42;
      }
    }

    data[i] = pink[i] * 0.65 + hvac + thump;
  }

  return buffer;
}

function createClippingSourceBuffer(ctx: AudioContext): AudioBuffer {
  const durationSec = 2.0;
  const sampleCount = Math.floor(ctx.sampleRate * durationSec);
  const buffer = ctx.createBuffer(1, sampleCount, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  const chordFreqs = [146.83, 220, 293.66, 369.99];
  const hitOffsets = [0.0, 0.5, 1.0, 1.5];

  for (let i = 0; i < sampleCount; i++) {
    const t = i / ctx.sampleRate;
    let sig = 0;
    for (const offset of hitOffsets) {
      const dt = t - offset;
      if (dt >= 0 && dt < 0.48) {
        const env = Math.exp(-dt * 4.5);
        for (let s = 0; s < chordFreqs.length; s++) {
          sig += Math.sin(2 * Math.PI * chordFreqs[s] * t) * (0.14 / (s * 0.3 + 1)) * env;
        }
        sig += Math.sin(2 * Math.PI * (62 + 80 * Math.exp(-dt * 24)) * dt) * Math.exp(-dt * 14) * 0.28;
      }
    }
    data[i] = clamp(sig, -0.85, 0.85);
  }

  return buffer;
}

function createSoftClipCurve(drive: number): Float32Array<ArrayBuffer> {
  const samples = 2048;
  const curve = new Float32Array(new ArrayBuffer(samples * 4));
  const amount = clamp(drive, 0, 10);

  if (amount <= 0) {
    for (let i = 0; i < samples; i++) {
      curve[i] = (i * 2) / (samples - 1) - 1;
    }
    return curve;
  }

  const k = 1 + amount * 1.85;
  const norm = Math.tanh(k);
  for (let i = 0; i < samples; i++) {
    const x = (i * 2) / (samples - 1) - 1;
    curve[i] = Math.tanh(k * x) / norm;
  }
  return curve;
}

export class AudioEngine {
  private ctx: AudioContext | null = null;
  private inputGain: GainNode | null = null;
  private clipPreGain: GainNode | null = null;
  private clipShaper: WaveShaperNode | null = null;
  private clipPostGain: GainNode | null = null;
  private hpf1: BiquadFilterNode | null = null;
  private hpf2: BiquadFilterNode | null = null;
  private peqFilters: Map<PEQBand['label'], BiquadFilterNode> = new Map();
  private comp: DynamicsCompressorNode | null = null;
  private wetGain: GainNode | null = null;
  private dryGain: GainNode | null = null;
  private outputGain: GainNode | null = null;
  private safetyLimiter: DynamicsCompressorNode | null = null;
  private safetyCeiling: GainNode | null = null;
  private activeNodes: AudioNode[] = [];
  private activeSources: AudioScheduledSourceNode[] = [];

  private running = false;
  private bypassed = false;
  private volume = 0.5;
  private clipDrive = 0;
  private eqConfig: AudioEqConfig = {
    hpfOn: false,
    hpfHz: 80,
    hpfSlopeDb: 12,
    bands: [
      { label: 'LF', freqHz: 100, gainDb: 0, q: 1.0 },
      { label: 'LM', freqHz: 400, gainDb: 0, q: 1.4 },
      { label: 'HM', freqHz: 2500, gainDb: 0, q: 1.4 },
      { label: 'HF', freqHz: 8000, gainDb: 0, q: 1.0 },
    ],
  };
  private compConfig: AudioCompressorConfig = {
    enabled: false,
    thresholdDbfs: -18,
    ratio: 3,
  };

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
    const inputGain = ctx.createGain();
    inputGain.gain.value = 0.7;

    const clipPreGain = ctx.createGain();
    const clipShaper = ctx.createWaveShaper();
    clipShaper.oversample = '2x';
    const clipPostGain = ctx.createGain();

    const hpf1 = ctx.createBiquadFilter();
    const hpf2 = ctx.createBiquadFilter();
    const peqFilters = new Map<PEQBand['label'], BiquadFilterNode>();

    for (const label of DEFAULT_BAND_ORDER) {
      const filter = ctx.createBiquadFilter();
      filter.type = bandTypeForLabel(label);
      peqFilters.set(label, filter);
    }

    const comp = ctx.createDynamicsCompressor();
    const wetGain = ctx.createGain();
    const dryGain = ctx.createGain();
    const outputGain = ctx.createGain();
    const safetyLimiter = ctx.createDynamicsCompressor();
    const safetyCeiling = ctx.createGain();

    safetyLimiter.threshold.value = -6;
    safetyLimiter.knee.value = 0;
    safetyLimiter.ratio.value = 20;
    safetyLimiter.attack.value = 0.002;
    safetyLimiter.release.value = 0.1;

    safetyCeiling.gain.value = SAFETY_CEILING_GAIN;
    outputGain.gain.value = this.volume;
    wetGain.gain.value = this.bypassed ? 0 : 1;
    dryGain.gain.value = this.bypassed ? 1 : 0;

    inputGain.connect(clipPreGain);
    clipPreGain.connect(clipShaper);
    clipShaper.connect(clipPostGain);

    clipPostGain.connect(dryGain);
    dryGain.connect(outputGain);

    clipPostGain.connect(hpf1);
    hpf1.connect(hpf2);
    let cursor: AudioNode = hpf2;
    for (const label of DEFAULT_BAND_ORDER) {
      const node = peqFilters.get(label);
      if (node) {
        cursor.connect(node);
        cursor = node;
      }
    }
    cursor.connect(comp);
    comp.connect(wetGain);
    wetGain.connect(outputGain);

    outputGain.connect(safetyLimiter);
    safetyLimiter.connect(safetyCeiling);
    safetyCeiling.connect(ctx.destination);

    this.ctx = ctx;
    this.inputGain = inputGain;
    this.clipPreGain = clipPreGain;
    this.clipShaper = clipShaper;
    this.clipPostGain = clipPostGain;
    this.hpf1 = hpf1;
    this.hpf2 = hpf2;
    this.peqFilters = peqFilters;
    this.comp = comp;
    this.wetGain = wetGain;
    this.dryGain = dryGain;
    this.outputGain = outputGain;
    this.safetyLimiter = safetyLimiter;
    this.safetyCeiling = safetyCeiling;

    this.applyClipDriveToNodes();
    this.applyEqToNodes();
    this.applyCompressorToNodes();

    return ctx;
  }

  private applyClipDriveToNodes(): void {
    const ctx = this.ctx;
    const pre = this.clipPreGain;
    const shaper = this.clipShaper;
    const post = this.clipPostGain;
    if (!ctx || !pre || !shaper || !post) return;

    const now = ctx.currentTime;
    const drive = clamp(this.clipDrive, 0, 10);
    shaper.curve = createSoftClipCurve(drive);
    if (drive <= 0) {
      pre.gain.setTargetAtTime(1, now, 0.015);
      post.gain.setTargetAtTime(1, now, 0.015);
    } else {
      pre.gain.setTargetAtTime(1 + drive * 0.55, now, 0.015);
      post.gain.setTargetAtTime(1 / (1 + drive * 0.14), now, 0.015);
    }
  }

  private applyEqToNodes(): void {
    const ctx = this.ctx;
    const hpf1 = this.hpf1;
    const hpf2 = this.hpf2;
    if (!ctx || !hpf1 || !hpf2) return;

    const now = ctx.currentTime;
    const cutoff = clamp(this.eqConfig.hpfHz, 20, 2000);

    if (!this.eqConfig.hpfOn) {
      hpf1.type = 'allpass';
      hpf2.type = 'allpass';
      hpf1.frequency.setTargetAtTime(cutoff, now, 0.015);
      hpf2.frequency.setTargetAtTime(cutoff, now, 0.015);
    } else if (this.eqConfig.hpfSlopeDb === 12) {
      hpf1.type = 'highpass';
      hpf1.Q.setTargetAtTime(0.707, now, 0.015);
      hpf1.frequency.setTargetAtTime(cutoff, now, 0.015);
      hpf2.type = 'allpass';
    } else if (this.eqConfig.hpfSlopeDb === 18) {
      hpf1.type = 'highpass';
      hpf1.Q.setTargetAtTime(1.0, now, 0.015);
      hpf1.frequency.setTargetAtTime(cutoff, now, 0.015);
      hpf2.type = 'highpass';
      hpf2.Q.setTargetAtTime(0.54, now, 0.015);
      hpf2.frequency.setTargetAtTime(clamp(cutoff * 0.78, 20, 2000), now, 0.015);
    } else {
      hpf1.type = 'highpass';
      hpf1.Q.setTargetAtTime(0.707, now, 0.015);
      hpf1.frequency.setTargetAtTime(cutoff, now, 0.015);
      hpf2.type = 'highpass';
      hpf2.Q.setTargetAtTime(0.707, now, 0.015);
      hpf2.frequency.setTargetAtTime(cutoff, now, 0.015);
    }

    for (const band of this.eqConfig.bands) {
      const node = this.peqFilters.get(band.label);
      if (!node) continue;
      node.type = bandTypeForLabel(band.label);
      node.frequency.setTargetAtTime(clamp(band.freqHz, 20, 20000), now, 0.015);
      node.gain.setTargetAtTime(clamp(band.gainDb, -15, 15), now, 0.015);
      if (node.type === 'peaking') {
        node.Q.setTargetAtTime(clamp(band.q, 0.3, 10), now, 0.015);
      }
    }
  }

  private applyCompressorToNodes(): void {
    const ctx = this.ctx;
    const comp = this.comp;
    if (!ctx || !comp) return;

    const now = ctx.currentTime;
    if (this.compConfig.enabled) {
      comp.threshold.setTargetAtTime(clamp(this.compConfig.thresholdDbfs, -100, 0), now, 0.015);
      comp.ratio.setTargetAtTime(clamp(this.compConfig.ratio, 1, 20), now, 0.015);
      comp.knee.setTargetAtTime(6, now, 0.015);
      comp.attack.setTargetAtTime(0.01, now, 0.015);
      comp.release.setTargetAtTime(0.15, now, 0.015);
    } else {
      comp.threshold.setTargetAtTime(0, now, 0.015);
      comp.ratio.setTargetAtTime(1, now, 0.015);
      comp.knee.setTargetAtTime(0, now, 0.015);
    }
  }

  private clearActiveSources(): void {
    for (const source of this.activeSources) {
      try {
        source.stop();
      } catch {
        // Already stopped
      }
      source.disconnect();
    }
    for (const node of this.activeNodes) {
      node.disconnect();
    }
    this.activeSources = [];
    this.activeNodes = [];
    this.running = false;
  }

  startDemo(source: AudioDemoSource, feedbackHz = 2500): void {
    const ctx = this.ensureContext();
    const inputGain = this.inputGain;
    if (!ctx || !inputGain) return;

    this.clearActiveSources();

    if (source === 'pink-noise') {
      const node = ctx.createBufferSource();
      node.buffer = createPinkNoiseBuffer(ctx, 3.0);
      node.loop = true;
      node.connect(inputGain);
      node.start();
      this.activeSources.push(node);
      this.activeNodes.push(node);
    } else if (source === 'drum-pulse') {
      const node = ctx.createBufferSource();
      node.buffer = createDrumPulseBuffer(ctx);
      node.loop = true;
      node.connect(inputGain);
      node.start();
      this.activeSources.push(node);
      this.activeNodes.push(node);
    } else if (source === 'voice') {
      const node = ctx.createBufferSource();
      node.buffer = createVoiceLikeBuffer(ctx);
      node.loop = true;

      const f1 = ctx.createBiquadFilter();
      f1.type = 'bandpass';
      f1.frequency.value = 540;
      f1.Q.value = 2.0;

      const f2 = ctx.createBiquadFilter();
      f2.type = 'bandpass';
      f2.frequency.value = 1850;
      f2.Q.value = 2.5;

      const voiceMix = ctx.createGain();
      voiceMix.gain.value = 0.85;

      node.connect(f1);
      node.connect(f2);
      f1.connect(voiceMix);
      f2.connect(voiceMix);
      voiceMix.connect(inputGain);
      node.start();

      this.activeSources.push(node);
      this.activeNodes.push(node, f1, f2, voiceMix);
    } else if (source === 'acoustic-hum') {
      const node = ctx.createBufferSource();
      node.buffer = createAcousticHumBuffer(ctx);
      node.loop = true;
      node.connect(inputGain);
      node.start();
      this.activeSources.push(node);
      this.activeNodes.push(node);
    } else if (source === 'rumble') {
      const node = ctx.createBufferSource();
      node.buffer = createRumbleBuffer(ctx);
      node.loop = true;
      node.connect(inputGain);
      node.start();
      this.activeSources.push(node);
      this.activeNodes.push(node);
    } else if (source === 'clipping') {
      const node = ctx.createBufferSource();
      node.buffer = createClippingSourceBuffer(ctx);
      node.loop = true;
      node.connect(inputGain);
      node.start();
      this.activeSources.push(node);
      this.activeNodes.push(node);
    } else {
      const noise = ctx.createBufferSource();
      noise.buffer = createPinkNoiseBuffer(ctx, 3.0);
      noise.loop = true;
      const noiseTrim = ctx.createGain();
      noiseTrim.gain.value = 0.25;
      noise.connect(noiseTrim);
      noiseTrim.connect(inputGain);
      noise.start();

      const ring = ctx.createOscillator();
      ring.type = 'sine';
      ring.frequency.value = clamp(feedbackHz, 100, 10000);
      const ringTrim = ctx.createGain();
      ringTrim.gain.value = 0.14;
      ring.connect(ringTrim);
      ringTrim.connect(inputGain);
      ring.start();

      this.activeSources.push(noise, ring);
      this.activeNodes.push(noise, noiseTrim, ring, ringTrim);
    }

    this.running = true;
  }

  updateEq(config: AudioEqConfig): void {
    this.eqConfig = {
      hpfOn: config.hpfOn,
      hpfHz: config.hpfHz,
      hpfSlopeDb: config.hpfSlopeDb,
      bands: config.bands.map((band) => ({ ...band })),
    };
    this.applyEqToNodes();
  }

  updateCompressor(config: AudioCompressorConfig): void {
    this.compConfig = { ...config };
    this.applyCompressorToNodes();
  }

  getGainReductionDb(): number {
    if (!this.running || this.bypassed || !this.compConfig.enabled || !this.comp) {
      return 0;
    }
    return Math.max(0, Math.round(Math.abs(this.comp.reduction) * 10) / 10);
  }

  setClipDrive(amount: number): void {
    this.clipDrive = clamp(amount, 0, 10);
    this.applyClipDriveToNodes();
  }

  setBypass(bypassed: boolean): void {
    this.bypassed = bypassed;
    if (!this.ctx || !this.wetGain || !this.dryGain) return;
    const now = this.ctx.currentTime;
    this.wetGain.gain.setTargetAtTime(bypassed ? 0 : 1, now, 0.015);
    this.dryGain.gain.setTargetAtTime(bypassed ? 1 : 0, now, 0.015);
  }

  setVolume(volume: number): void {
    this.volume = clamp(volume, 0, 1);
    if (!this.ctx || !this.outputGain) return;
    this.outputGain.gain.setTargetAtTime(this.volume, this.ctx.currentTime, 0.02);
  }

  stop(): void {
    this.clearActiveSources();
  }

  dispose(): void {
    this.clearActiveSources();
    this.peqFilters.clear();
    this.safetyLimiter?.disconnect();
    this.safetyCeiling?.disconnect();
    this.outputGain?.disconnect();
    this.wetGain?.disconnect();
    this.dryGain?.disconnect();
    this.comp?.disconnect();
    this.hpf1?.disconnect();
    this.hpf2?.disconnect();
    this.clipPostGain?.disconnect();
    this.clipShaper?.disconnect();
    this.clipPreGain?.disconnect();
    this.inputGain?.disconnect();
    if (this.ctx) {
      void this.ctx.close().catch(() => undefined);
    }
    this.ctx = null;
    this.inputGain = null;
    this.clipPreGain = null;
    this.clipShaper = null;
    this.clipPostGain = null;
    this.hpf1 = null;
    this.hpf2 = null;
    this.comp = null;
    this.wetGain = null;
    this.dryGain = null;
    this.outputGain = null;
    this.safetyLimiter = null;
    this.safetyCeiling = null;
  }

  isRunning(): boolean {
    return this.running;
  }
}

export const audioEngine = new AudioEngine();
