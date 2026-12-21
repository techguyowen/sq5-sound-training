import { useCallback, useEffect, useRef, useState } from 'react';
import {
  Award,
  CheckCircle2,
  Headphones,
  Play,
  RefreshCw,
  RotateCcw,
  Sliders,
  Square,
  Volume2,
  Wrench,
  XCircle,
} from 'lucide-react';
import type { SQ5HpfSlopeDb } from '../../types/domain';
import {
  audioEngine,
  type AudioCompressorConfig,
  type AudioDemoSource,
  type AudioEqConfig,
} from '../../utils/audioEngine';
import { AUDIO_DEMO_SPECS, audioDemoPlayer } from '../../utils/audioDemos';
import { InlineAudioClip } from './InlineAudioClip';

type LabMode = 'audition' | 'quiz' | 'symptom' | 'fix' | 'compare';
type QuizCarrier = 'pink-noise' | 'feedback-ring';

interface SourceOption {
  id: AudioDemoSource;
  label: string;
  shortDesc: string;
  feedbackHz?: number;
}

const SOURCE_OPTIONS: SourceOption[] = [
  { id: 'pink-noise', label: 'Pink Noise', shortDesc: 'Even broadband energy — easiest way to hear EQ cuts & boosts.' },
  { id: 'voice', label: 'Speech Formant', shortDesc: 'Voice-like cadence to test HPF rumble cleanup and compression.' },
  { id: 'drum-pulse', label: 'Drum Pulse', shortDesc: 'Kick and snare groove to hear punch and compressor GR bounce.' },
  { id: 'acoustic-hum', label: '60 Hz Hum', shortDesc: 'Guitar chord layered with 60/120 Hz ground-loop hum.' },
  { id: 'feedback-ring', label: 'Feedback Ring (3.15 kHz)', shortDesc: 'Narrow piercing ring over noise — try the 3.15 kHz notch preset.', feedbackHz: 3150 },
];

interface AuditionPreset {
  name: string;
  hpfOn: boolean;
  hpfHz: number;
  hpfSlopeDb: SQ5HpfSlopeDb;
  lf: number;
  lm: number;
  hm: number;
  hf: number;
  hmFreqHz: number;
  hmQ: number;
  compOn: boolean;
  compThresholdDbfs: number;
  compRatio: number;
  note: string;
}

const AUDITION_PRESETS: AuditionPreset[] = [
  {
    name: 'Flat',
    hpfOn: false,
    hpfHz: 80,
    hpfSlopeDb: 12,
    lf: 0,
    lm: 0,
    hm: 0,
    hf: 0,
    hmFreqHz: 2500,
    hmQ: 1.4,
    compOn: false,
    compThresholdDbfs: -18,
    compRatio: 3,
    note: 'Neutral baseline with HPF, PEQ, and compressor all flat.',
  },
  {
    name: 'Kill Rumble & Mud (HPF 120 + LM -5)',
    hpfOn: true,
    hpfHz: 120,
    hpfSlopeDb: 18,
    lf: 0,
    lm: -5,
    hm: 0,
    hf: 0,
    hmFreqHz: 2500,
    hmQ: 1.4,
    compOn: false,
    compThresholdDbfs: -18,
    compRatio: 3,
    note: 'Clears low-end rumble under 120 Hz and hollows out low-mid mud around 400 Hz so speech pops right through.',
  },
  {
    name: 'Pastor Speech Cleanup',
    hpfOn: true,
    hpfHz: 120,
    hpfSlopeDb: 18,
    lf: -1.5,
    lm: -3.5,
    hm: 2,
    hf: 1.5,
    hmFreqHz: 2500,
    hmQ: 1.4,
    compOn: true,
    compThresholdDbfs: -20,
    compRatio: 3.5,
    note: 'Sunday-ready speech strip: trims breath thumps, cleans mud, gently lifts consonant clarity, and evens volume.',
  },
  {
    name: 'Tame 3.15 kHz Feedback',
    hpfOn: true,
    hpfHz: 100,
    hpfSlopeDb: 12,
    lf: 0,
    lm: 0,
    hm: -12,
    hf: 0,
    hmFreqHz: 3150,
    hmQ: 6,
    compOn: false,
    compThresholdDbfs: -18,
    compRatio: 3,
    note: 'Switches HM to a surgical Q=6 notch at 3.15 kHz (-12 dB). Pick Feedback Ring above and toggle A/B Bypass!',
  },
];

interface EarProblem {
  id: string;
  label: string;
  freqHz: number;
  eqConfig: AudioEqConfig;
  description: string;
  sundayFix: string;
}

const FLAT_BANDS: AudioEqConfig['bands'] = [
  { label: 'LF', freqHz: 100, gainDb: 0, q: 1.0 },
  { label: 'LM', freqHz: 400, gainDb: 0, q: 1.4 },
  { label: 'HM', freqHz: 2500, gainDb: 0, q: 1.4 },
  { label: 'HF', freqHz: 8000, gainDb: 0, q: 1.0 },
];

const EAR_PROBLEMS: EarProblem[] = [
  {
    id: '60hz',
    label: '60 Hz Hum',
    freqHz: 60,
    eqConfig: {
      hpfOn: false,
      hpfHz: 80,
      hpfSlopeDb: 12,
      bands: [
        { label: 'LF', freqHz: 65, gainDb: 11, q: 1.0 },
        { label: 'LM', freqHz: 120, gainDb: 6, q: 3.2 },
        { label: 'HM', freqHz: 2500, gainDb: 0, q: 1.4 },
        { label: 'HF', freqHz: 8000, gainDb: 0, q: 1.0 },
      ],
    },
    description: 'Deep electrical wall-power rumble and vibration — often felt more than heard on small speakers.',
    sundayFix: 'Check DI box GND Lift switches, separate audio lines from dimmer/power cables, and engage HPF (80–120 Hz) on vocals.',
  },
  {
    id: '250hz',
    label: '250 Hz Mud',
    freqHz: 250,
    eqConfig: {
      hpfOn: false,
      hpfHz: 80,
      hpfSlopeDb: 12,
      bands: [
        { label: 'LF', freqHz: 100, gainDb: 0, q: 1.0 },
        { label: 'LM', freqHz: 250, gainDb: 11, q: 2.6 },
        { label: 'HM', freqHz: 2500, gainDb: 0, q: 1.4 },
        { label: 'HF', freqHz: 8000, gainDb: 0, q: 1.0 },
      ],
    },
    description: 'Thick, wooly, blanket-over-the-speakers buildup that hides consonants and makes mixes feel crowded.',
    sundayFix: 'Cut LM 3–5 dB around 250–350 Hz (Q ~1.8–2.5) on pastor headsets, vocals, and acoustic guitars.',
  },
  {
    id: '1khz',
    label: '1 kHz Boxy',
    freqHz: 1000,
    eqConfig: {
      hpfOn: false,
      hpfHz: 80,
      hpfSlopeDb: 12,
      bands: [
        { label: 'LF', freqHz: 100, gainDb: 0, q: 1.0 },
        { label: 'LM', freqHz: 1000, gainDb: 11, q: 3.0 },
        { label: 'HM', freqHz: 2500, gainDb: 0, q: 1.4 },
        { label: 'HF', freqHz: 8000, gainDb: 0, q: 1.0 },
      ],
    },
    description: 'Hollow, nasal, megaphone-like honk — classic sound of talking through a cardboard tube.',
    sundayFix: 'Pull a gentle 2–4 dB cut near 800 Hz–1.2 kHz on boxy handheld mics, snare bodies, or wedge monitors.',
  },
  {
    id: '3150hz',
    label: '3.15 kHz Harsh/Feedback',
    freqHz: 3150,
    eqConfig: {
      hpfOn: false,
      hpfHz: 80,
      hpfSlopeDb: 12,
      bands: [
        { label: 'LF', freqHz: 100, gainDb: 0, q: 1.0 },
        { label: 'LM', freqHz: 400, gainDb: 0, q: 1.4 },
        { label: 'HM', freqHz: 3150, gainDb: 12, q: 4.0 },
        { label: 'HF', freqHz: 8000, gainDb: 0, q: 1.0 },
      ],
    },
    description: 'Sharp, ear-fatiguing edge where human hearing is most sensitive — the #1 church feedback frequency.',
    sundayFix: 'Use a narrow notch (Q 5–8) at 3.15 kHz on the mic channel or bus GEQ, or check mic placement vs speakers.',
  },
  {
    id: '6300hz',
    label: '6.3 kHz Sibilance',
    freqHz: 6300,
    eqConfig: {
      hpfOn: false,
      hpfHz: 80,
      hpfSlopeDb: 12,
      bands: [
        { label: 'LF', freqHz: 100, gainDb: 0, q: 1.0 },
        { label: 'LM', freqHz: 400, gainDb: 0, q: 1.4 },
        { label: 'HM', freqHz: 6300, gainDb: 11, q: 3.2 },
        { label: 'HF', freqHz: 8000, gainDb: 0, q: 1.0 },
      ],
    },
    description: 'Crisp, piercing "S / T / SH" hiss that stings on headsets and bright vocal condensers.',
    sundayFix: 'Reduce HF/HM around 5–7.5 kHz by 2–4 dB, or insert a De-Esser on sharp speaking/vocal channels.',
  },
];

const HPF_SLOPES: SQ5HpfSlopeDb[] = [12, 18, 24];

interface SymptomConfig {
  source: AudioDemoSource;
  feedbackHz?: number;
  eq: AudioEqConfig;
  comp: AudioCompressorConfig;
  bypass: boolean;
  clipDrive: number;
}

interface SymptomProblem {
  id: string;
  label: string;
  hint: string;
  description: string;
  sq5Fix: string;
  flawed: SymptomConfig;
  fixed: SymptomConfig;
}

const FLAT_EQ: AudioEqConfig = {
  hpfOn: false,
  hpfHz: 80,
  hpfSlopeDb: 12,
  bands: FLAT_BANDS,
};

const COMP_OFF: AudioCompressorConfig = {
  enabled: false,
  thresholdDbfs: 0,
  ratio: 1,
};

const SYMPTOM_PROBLEMS: SymptomProblem[] = [
  {
    id: 'ground-hum',
    label: '60 Hz Ground Hum',
    hint: 'Steady low electrical buzz under the instrument',
    description: 'An AC ground loop between stage power and a pedalboard/DI creates a steady 60 Hz hum and 120 Hz harmonic.',
    sq5Fix: 'Mute the channel briefly, flip the DI box GND Lift switch (kills 60/120 Hz at the source with zero EQ cuts!), and check for damaged TS/XLR cables.',
    flawed: {
      source: 'acoustic-hum',
      eq: FLAT_EQ,
      comp: COMP_OFF,
      bypass: true,
      clipDrive: 0,
    },
    fixed: {
      source: 'acoustic-hum',
      eq: FLAT_EQ,
      comp: COMP_OFF,
      bypass: true,
      clipDrive: 0,
    },
  },
  {
    id: 'stage-rumble',
    label: 'Stage Rumble (< 80 Hz)',
    hint: 'Sub-bass thumps and HVAC roar',
    description: 'Hollow stage footsteps, mic handling, and air-handler noise pump energy below 80 Hz and eat headroom.',
    sq5Fix: 'Engage the channel HPF at 100–120 Hz (18 or 24 dB/oct) on vocals, speech mics, and acoustic instruments.',
    flawed: {
      source: 'rumble',
      eq: FLAT_EQ,
      comp: COMP_OFF,
      bypass: true,
      clipDrive: 0,
    },
    fixed: {
      source: 'rumble',
      eq: {
        hpfOn: true,
        hpfHz: 120,
        hpfSlopeDb: 24,
        bands: [
          { label: 'LF', freqHz: 75, gainDb: -6, q: 1.0 },
          { label: 'LM', freqHz: 400, gainDb: 0, q: 1.4 },
          { label: 'HM', freqHz: 2500, gainDb: 0, q: 1.4 },
          { label: 'HF', freqHz: 8000, gainDb: 0, q: 1.0 },
        ],
      },
      comp: COMP_OFF,
      bypass: false,
      clipDrive: 0,
    },
  },
  {
    id: 'mud-250',
    label: '250 Hz Mud / Blanket',
    hint: 'Thick, muffled low-mid buildup',
    description: 'Excess low-mid energy around 250–350 Hz makes voices sound wooly, chesty, and buried behind a blanket.',
    sq5Fix: 'Cut the LM band 3–5 dB around 250–350 Hz with Q = 2.0–3.0, and engage a gentle HPF.',
    flawed: {
      source: 'voice',
      eq: {
        hpfOn: false,
        hpfHz: 80,
        hpfSlopeDb: 12,
        bands: [
          { label: 'LF', freqHz: 100, gainDb: 1.5, q: 1.0 },
          { label: 'LM', freqHz: 250, gainDb: 10, q: 2.2 },
          { label: 'HM', freqHz: 2500, gainDb: 0, q: 1.4 },
          { label: 'HF', freqHz: 8000, gainDb: -3, q: 1.0 },
        ],
      },
      comp: COMP_OFF,
      bypass: false,
      clipDrive: 0,
    },
    fixed: {
      source: 'voice',
      eq: {
        hpfOn: true,
        hpfHz: 110,
        hpfSlopeDb: 18,
        bands: [
          { label: 'LF', freqHz: 100, gainDb: 0, q: 1.0 },
          { label: 'LM', freqHz: 280, gainDb: -4.5, q: 2.2 },
          { label: 'HM', freqHz: 2500, gainDb: 1.5, q: 1.4 },
          { label: 'HF', freqHz: 8000, gainDb: 1.5, q: 1.0 },
        ],
      },
      comp: COMP_OFF,
      bypass: false,
      clipDrive: 0,
    },
  },
  {
    id: 'feedback-3150',
    label: '3.15 kHz Feedback Ring',
    hint: 'Sharp, piercing narrow howl',
    description: 'A runaway acoustic loop between mic and speaker locks onto a piercing resonance near 3.15 kHz.',
    sq5Fix: 'Pull the channel fader down 3–6 dB first, then apply a narrow notch (Q = 6–8) at 3.15 kHz on channel or bus EQ.',
    flawed: {
      source: 'feedback-ring',
      feedbackHz: 3150,
      eq: FLAT_EQ,
      comp: COMP_OFF,
      bypass: true,
      clipDrive: 0,
    },
    fixed: {
      source: 'feedback-ring',
      feedbackHz: 3150,
      eq: {
        hpfOn: true,
        hpfHz: 100,
        hpfSlopeDb: 12,
        bands: [
          { label: 'LF', freqHz: 100, gainDb: 0, q: 1.0 },
          { label: 'LM', freqHz: 400, gainDb: 0, q: 1.4 },
          { label: 'HM', freqHz: 3150, gainDb: -15, q: 8.0 },
          { label: 'HF', freqHz: 8000, gainDb: 0, q: 1.0 },
        ],
      },
      comp: COMP_OFF,
      bypass: false,
      clipDrive: 0,
    },
  },
  {
    id: 'over-compressed',
    label: 'Over-Compressed / Pumping',
    hint: 'Crushed transients that breathe and duck',
    description: 'A threshold way too low with an extreme ratio smashes drum punch and causes audible pumping.',
    sq5Fix: 'Raise the compressor threshold until you see only 3–6 dB of GR on peaks, and lower the ratio to 2.5:1–4:1.',
    flawed: {
      source: 'drum-pulse',
      eq: FLAT_EQ,
      comp: { enabled: true, thresholdDbfs: -38, ratio: 16 },
      bypass: false,
      clipDrive: 0,
    },
    fixed: {
      source: 'drum-pulse',
      eq: FLAT_EQ,
      comp: { enabled: true, thresholdDbfs: -16, ratio: 3 },
      bypass: false,
      clipDrive: 0,
    },
  },
  {
    id: 'digital-clipping',
    label: 'Digital Clipping Grit',
    hint: 'Fuzzy harmonic crunch on loud hits',
    description: 'Hitting the preamp past 0 dBFS chops off waveform peaks, adding harsh, crunchy digital distortion.',
    sq5Fix: 'Pull the preamp Gain knob down (or engage the −20 dB Pad) until peaks sit around −18 to −12 dBFS (yellow).',
    flawed: {
      source: 'clipping',
      eq: FLAT_EQ,
      comp: COMP_OFF,
      bypass: false,
      clipDrive: 7.5,
    },
    fixed: {
      source: 'clipping',
      eq: FLAT_EQ,
      comp: COMP_OFF,
      bypass: false,
      clipDrive: 0,
    },
  },
];

interface FixCheckItem {
  label: string;
  passed: boolean;
  target: string;
  actual: string;
}

interface FixChallenge {
  id: string;
  title: string;
  brief: string;
  source: AudioDemoSource;
  feedbackHz?: number;
  lmFreqHz: number;
  lmQ: number;
  bakedLmDb: number;
  hmFreqHz: number;
  hmQ: number;
  goalSummary: string;
  explanation: string;
  evaluate: (state: { hpfOn: boolean; hpfHz: number; lm: number; hm: number }) => FixCheckItem[];
}

const FIX_CHALLENGES: FixChallenge[] = [
  {
    id: 'pastor-boom',
    title: 'Pastor Boom & Footsteps',
    brief: 'A pulpit headset mic is picking up stage footsteps/HVAC rumble plus a thick 300 Hz chesty boom. Clean it up with HPF and LM.',
    source: 'rumble',
    lmFreqHz: 300,
    lmQ: 1.8,
    bakedLmDb: 7,
    hmFreqHz: 3150,
    hmQ: 6,
    goalSummary: 'Engage HPF ≥ 90 Hz and cut LM ≤ −3 dB.',
    explanation:
      'Turning on the HPF at 90–120 Hz strips away sub-bass footsteps and HVAC roar below the voice fundamental, while cutting LM by 3 dB or more removes the +7 dB chesty buildup so speech sounds clear and natural.',
    evaluate: ({ hpfOn, hpfHz, lm }) => [
      {
        label: 'HPF engaged & high enough',
        passed: hpfOn && hpfHz >= 90,
        target: 'ON, ≥ 90 Hz',
        actual: hpfOn ? `ON, ${formatHz(hpfHz)}` : 'OFF',
      },
      {
        label: 'LM low-mid boom cut',
        passed: lm <= -3,
        target: '≤ −3.0 dB',
        actual: `${lm > 0 ? `+${lm.toFixed(1)}` : lm.toFixed(1)} dB`,
      },
    ],
  },
  {
    id: 'feedback-tame',
    title: 'Harsh Feedback Ring',
    brief: 'A wedge monitor is ringing at 3.15 kHz over the open mic. Use the narrow HM notch to tame the howl without dulling the whole mix.',
    source: 'feedback-ring',
    feedbackHz: 3150,
    lmFreqHz: 400,
    lmQ: 1.8,
    bakedLmDb: 0,
    hmFreqHz: 3150,
    hmQ: 6,
    goalSummary: 'Cut HM (3.15 kHz notch) ≤ −4 dB.',
    explanation:
      'Because feedback is a razor-narrow single frequency, pulling a steep Q = 6 notch at 3.15 kHz down by 4 dB or more breaks the ring right where it lives while preserving overall tonal warmth.',
    evaluate: ({ hm }) => [
      {
        label: 'HM 3.15 kHz feedback notch',
        passed: hm <= -4,
        target: '≤ −4.0 dB',
        actual: `${hm > 0 ? `+${hm.toFixed(1)}` : hm.toFixed(1)} dB`,
      },
    ],
  },
  {
    id: 'muddy-drums',
    title: 'Muddy Drum Bus',
    brief: 'The drum group feels bloated and boxy with excess sub-wash and +6 dB of low-mid mud around 280 Hz. Tighten it up.',
    source: 'drum-pulse',
    lmFreqHz: 280,
    lmQ: 2.0,
    bakedLmDb: 6,
    hmFreqHz: 3150,
    hmQ: 6,
    goalSummary: 'Engage HPF ≥ 50 Hz and cut LM ≤ −2 dB.',
    explanation:
      'A gentle HPF at 50–80 Hz clears unnecessary sub-rumble while keeping kick weight intact, and cutting LM by 2 dB or more scoops out the boxy 280 Hz congestion so the kick and snare snap through.',
    evaluate: ({ hpfOn, hpfHz, lm }) => [
      {
        label: 'HPF engaged for sub cleanup',
        passed: hpfOn && hpfHz >= 50,
        target: 'ON, ≥ 50 Hz',
        actual: hpfOn ? `ON, ${formatHz(hpfHz)}` : 'OFF',
      },
      {
        label: 'LM boxy mud cut',
        passed: lm <= -2,
        target: '≤ −2.0 dB',
        actual: `${lm > 0 ? `+${lm.toFixed(1)}` : lm.toFixed(1)} dB`,
      },
    ],
  },
];

function hzToLogPos(hz: number): number {
  const clamped = Math.max(20, Math.min(2000, hz));
  return Math.round(((Math.log10(clamped) - Math.log10(20)) / (Math.log10(2000) - Math.log10(20))) * 100);
}

function logPosToHz(pos: number): number {
  const clamped = Math.max(0, Math.min(100, pos));
  const raw = Math.pow(10, Math.log10(20) + (clamped / 100) * (Math.log10(2000) - Math.log10(20)));
  if (raw < 100) return Math.round(raw);
  if (raw < 500) return Math.round(raw / 5) * 5;
  return Math.round(raw / 10) * 10;
}

function formatHz(hz: number): string {
  return hz >= 1000 ? `${(hz / 1000).toFixed(2)} kHz` : `${hz} Hz`;
}

function formatSq5Threshold(dbfs: number): string {
  const sq = dbfs + 18;
  return `${sq > 0 ? `+${sq}` : sq} dB`;
}

function pickNextIndex(length: number, currentIndex: number): number {
  if (length <= 1) return 0;
  let next = Math.floor(Math.random() * length);
  if (next === currentIndex) {
    next = (next + 1) % length;
  }
  return next;
}

function clampDb(value: number): number {
  return Math.max(-15, Math.min(15, value));
}

function createCleanAcousticBuffer(ctx: AudioContext): AudioBuffer {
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
    data[i] = chord * strumEnv;
  }

  return buffer;
}

interface HumDemoHandle {
  ctx: AudioContext;
  humGain: GainNode;
  outputGain: GainNode;
  sources: AudioScheduledSourceNode[];
  nodes: AudioNode[];
}

export function AudioEarLab() {
  const [mode, setMode] = useState<LabMode>('audition');
  const [isPlaying, setIsPlaying] = useState(false);
  const [volume, setVolume] = useState(0.35);

  const [source, setSource] = useState<AudioDemoSource>('pink-noise');
  const [bypassed, setBypassed] = useState(false);
  const [hpfOn, setHpfOn] = useState(false);
  const [hpfHz, setHpfHz] = useState(80);
  const [hpfSlopeDb, setHpfSlopeDb] = useState<SQ5HpfSlopeDb>(12);
  const [lf, setLf] = useState(0);
  const [lm, setLm] = useState(0);
  const [hm, setHm] = useState(0);
  const [hf, setHf] = useState(0);
  const [hmFreqHz, setHmFreqHz] = useState(2500);
  const [hmQ, setHmQ] = useState(1.4);
  const [compOn, setCompOn] = useState(false);
  const [compThresholdDbfs, setCompThresholdDbfs] = useState(-18);
  const [compRatio, setCompRatio] = useState(3);
  const [activePreset, setActivePreset] = useState('Flat');
  const [grDb, setGrDb] = useState(0);

  const [quizCarrier, setQuizCarrier] = useState<QuizCarrier>('pink-noise');
  const [problemIdx, setProblemIdx] = useState<number>(() => Math.floor(Math.random() * EAR_PROBLEMS.length));
  const [hearingFlat, setHearingFlat] = useState(false);
  const [guessId, setGuessId] = useState<string | null>(null);
  const [score, setScore] = useState(0);
  const [attempts, setAttempts] = useState(0);
  const [streak, setStreak] = useState(0);

  const [symptomIdx, setSymptomIdx] = useState<number>(0);
  const [symptomFixed, setSymptomFixed] = useState(false);
  const [symptomGuessId, setSymptomGuessId] = useState<string | null>(null);
  const [symptomScore, setSymptomScore] = useState(0);
  const [symptomAttempts, setSymptomAttempts] = useState(0);
  const [symptomStreak, setSymptomStreak] = useState(0);

  const [fixIdx, setFixIdx] = useState<number>(0);
  const [fixHearingProblem, setFixHearingProblem] = useState(false);
  const [fixHpfOn, setFixHpfOn] = useState(false);
  const [fixHpfHz, setFixHpfHz] = useState(40);
  const [fixLm, setFixLm] = useState(0);
  const [fixHm, setFixHm] = useState(0);
  const [fixChecked, setFixChecked] = useState<FixCheckItem[] | null>(null);

  const rafRef = useRef<number | null>(null);
  const humDemoRef = useRef<HumDemoHandle | null>(null);
  const humCtxRef = useRef<AudioContext | null>(null);
  const currentProblem = EAR_PROBLEMS[problemIdx] ?? EAR_PROBLEMS[0];
  const currentSymptom = SYMPTOM_PROBLEMS[symptomIdx] ?? SYMPTOM_PROBLEMS[0];
  const currentFix = FIX_CHALLENGES[fixIdx] ?? FIX_CHALLENGES[0];
  const selectedSourceInfo = SOURCE_OPTIONS.find((s) => s.id === source) ?? SOURCE_OPTIONS[0];

  const stopHumDemo = useCallback(() => {
    const active = humDemoRef.current;
    if (!active) return;
    for (const src of active.sources) {
      try {
        src.stop();
      } catch {
        // Already stopped
      }
      src.disconnect();
    }
    for (const node of active.nodes) {
      node.disconnect();
    }
    humDemoRef.current = null;
  }, []);

  const startHumDemo = useCallback(
    (fixed: boolean) => {
      audioEngine.stop();
      audioEngine.setClipDrive(0);
      stopHumDemo();

      let ctx = humCtxRef.current;
      if (!ctx) {
        const AudioCtor =
          typeof window !== 'undefined'
            ? (window.AudioContext ??
                (window as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext ??
                null)
            : null;
        if (!AudioCtor) return;
        ctx = new AudioCtor();
        humCtxRef.current = ctx;
      }
      if (ctx.state === 'suspended') {
        void ctx.resume().catch(() => undefined);
      }

      const mixGain = ctx.createGain();
      mixGain.gain.value = 0.7;

      const chordSource = ctx.createBufferSource();
      chordSource.buffer = createCleanAcousticBuffer(ctx);
      chordSource.loop = true;

      const hum60 = ctx.createOscillator();
      hum60.type = 'sine';
      hum60.frequency.value = 60;
      const hum60Gain = ctx.createGain();
      hum60Gain.gain.value = 0.18;

      const hum120 = ctx.createOscillator();
      hum120.type = 'sine';
      hum120.frequency.value = 120;
      const hum120Gain = ctx.createGain();
      hum120Gain.gain.value = 0.12;

      const humGain = ctx.createGain();
      humGain.gain.value = fixed ? 0 : 1;

      const outputGain = ctx.createGain();
      outputGain.gain.value = volume;

      const safetyLimiter = ctx.createDynamicsCompressor();
      safetyLimiter.threshold.value = -6;
      safetyLimiter.knee.value = 0;
      safetyLimiter.ratio.value = 20;
      safetyLimiter.attack.value = 0.002;
      safetyLimiter.release.value = 0.1;

      const safetyCeiling = ctx.createGain();
      safetyCeiling.gain.value = Math.pow(10, -6 / 20);

      chordSource.connect(mixGain);
      hum60.connect(hum60Gain);
      hum120.connect(hum120Gain);
      hum60Gain.connect(humGain);
      hum120Gain.connect(humGain);
      humGain.connect(mixGain);

      mixGain.connect(outputGain);
      outputGain.connect(safetyLimiter);
      safetyLimiter.connect(safetyCeiling);
      safetyCeiling.connect(ctx.destination);

      chordSource.start();
      hum60.start();
      hum120.start();

      humDemoRef.current = {
        ctx,
        humGain,
        outputGain,
        sources: [chordSource, hum60, hum120],
        nodes: [
          chordSource,
          hum60,
          hum60Gain,
          hum120,
          hum120Gain,
          humGain,
          mixGain,
          outputGain,
          safetyLimiter,
          safetyCeiling,
        ],
      };
    },
    [stopHumDemo, volume],
  );

  const syncAuditionToEngine = useCallback(() => {
    audioEngine.setVolume(volume);
    audioEngine.setClipDrive(0);
    audioEngine.setBypass(bypassed);
    audioEngine.updateEq({
      hpfOn,
      hpfHz,
      hpfSlopeDb,
      bands: [
        { label: 'LF', freqHz: 100, gainDb: lf, q: 1.0 },
        { label: 'LM', freqHz: 400, gainDb: lm, q: 1.4 },
        { label: 'HM', freqHz: hmFreqHz, gainDb: hm, q: hmQ },
        { label: 'HF', freqHz: 8000, gainDb: hf, q: 1.0 },
      ],
    });
    audioEngine.updateCompressor({
      enabled: compOn,
      thresholdDbfs: compThresholdDbfs,
      ratio: compRatio,
    });
  }, [volume, bypassed, hpfOn, hpfHz, hpfSlopeDb, lf, lm, hm, hf, hmFreqHz, hmQ, compOn, compThresholdDbfs, compRatio]);

  const applySymptomStateToEngine = useCallback((cfg: SymptomConfig) => {
    audioEngine.setVolume(volume);
    audioEngine.setClipDrive(cfg.clipDrive);
    audioEngine.updateEq(cfg.eq);
    audioEngine.updateCompressor(cfg.comp);
    audioEngine.setBypass(cfg.bypass);
  }, [volume]);

  const applyFixStateToEngine = useCallback(
    (challenge: FixChallenge, hearingProblem: boolean) => {
      audioEngine.setVolume(volume);
      audioEngine.setClipDrive(0);
      audioEngine.updateCompressor(COMP_OFF);

      if (hearingProblem) {
        if (challenge.bakedLmDb !== 0) {
          audioEngine.updateEq({
            hpfOn: false,
            hpfHz: 80,
            hpfSlopeDb: 12,
            bands: [
              { label: 'LF', freqHz: 100, gainDb: 0, q: 1.0 },
              { label: 'LM', freqHz: challenge.lmFreqHz, gainDb: clampDb(challenge.bakedLmDb), q: challenge.lmQ },
              { label: 'HM', freqHz: challenge.hmFreqHz, gainDb: 0, q: challenge.hmQ },
              { label: 'HF', freqHz: 8000, gainDb: 0, q: 1.0 },
            ],
          });
          audioEngine.setBypass(false);
        } else {
          audioEngine.updateEq(FLAT_EQ);
          audioEngine.setBypass(true);
        }
        return;
      }

      audioEngine.updateEq({
        hpfOn: fixHpfOn,
        hpfHz: fixHpfHz,
        hpfSlopeDb: 18,
        bands: [
          { label: 'LF', freqHz: 100, gainDb: 0, q: 1.0 },
          {
            label: 'LM',
            freqHz: challenge.lmFreqHz,
            gainDb: clampDb(challenge.bakedLmDb + fixLm),
            q: challenge.lmQ,
          },
          { label: 'HM', freqHz: challenge.hmFreqHz, gainDb: clampDb(fixHm), q: challenge.hmQ },
          { label: 'HF', freqHz: 8000, gainDb: 0, q: 1.0 },
        ],
      });
      audioEngine.setBypass(false);
    },
    [volume, fixHpfOn, fixHpfHz, fixLm, fixHm],
  );

  useEffect(() => {
    audioEngine.setVolume(volume);
    const active = humDemoRef.current;
    if (active) {
      active.outputGain.gain.setTargetAtTime(volume, active.ctx.currentTime, 0.02);
    }
  }, [volume]);

  useEffect(() => {
    if (mode === 'audition') {
      syncAuditionToEngine();
    } else if (mode === 'quiz') {
      audioEngine.setClipDrive(0);
      audioEngine.updateCompressor(COMP_OFF);
      if (quizCarrier === 'pink-noise') {
        audioEngine.updateEq(currentProblem.eqConfig);
        audioEngine.setBypass(hearingFlat);
      } else {
        audioEngine.updateEq(FLAT_EQ);
        audioEngine.setBypass(true);
      }
    } else if (mode === 'symptom') {
      if (currentSymptom.id === 'ground-hum') {
        const active = humDemoRef.current;
        if (active) {
          active.humGain.gain.setTargetAtTime(symptomFixed ? 0 : 1, active.ctx.currentTime, 0.015);
          active.outputGain.gain.setTargetAtTime(volume, active.ctx.currentTime, 0.02);
        }
      } else {
        applySymptomStateToEngine(symptomFixed ? currentSymptom.fixed : currentSymptom.flawed);
      }
    } else if (mode === 'fix') {
      applyFixStateToEngine(currentFix, fixHearingProblem);
    }
  }, [
    mode,
    syncAuditionToEngine,
    quizCarrier,
    currentProblem,
    hearingFlat,
    applySymptomStateToEngine,
    currentSymptom,
    symptomFixed,
    volume,
    applyFixStateToEngine,
    currentFix,
    fixHearingProblem,
  ]);

  useEffect(() => {
    if (!isPlaying || mode !== 'audition') {
      setGrDb(0);
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
      return;
    }

    const tick = () => {
      setGrDb(audioEngine.getGainReductionDb());
      rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);

    return () => {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
    };
  }, [isPlaying, mode]);

  useEffect(() => {
    return () => {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
      }
      stopHumDemo();
      if (humCtxRef.current) {
        void humCtxRef.current.close().catch(() => undefined);
        humCtxRef.current = null;
      }
      audioEngine.setClipDrive(0);
      audioEngine.stop();
      audioDemoPlayer.stop();
    };
  }, [stopHumDemo]);

  const stopAudio = () => {
    stopHumDemo();
    audioEngine.stop();
    audioEngine.setClipDrive(0);
    audioDemoPlayer.stop();
    setIsPlaying(false);
    setGrDb(0);
  };

  const switchMode = (nextMode: LabMode) => {
    if (nextMode === mode) return;
    stopAudio();
    setMode(nextMode);
  };

  const handleTogglePlayAudition = () => {
    if (isPlaying) {
      stopAudio();
      return;
    }
    syncAuditionToEngine();
    audioEngine.startDemo(source, selectedSourceInfo.feedbackHz ?? 3150);
    setIsPlaying(true);
  };

  const handleSelectSource = (next: SourceOption) => {
    setSource(next.id);
    if (isPlaying && mode === 'audition') {
      audioEngine.startDemo(next.id, next.feedbackHz ?? 3150);
    }
  };

  const applyPreset = (preset: AuditionPreset) => {
    setHpfOn(preset.hpfOn);
    setHpfHz(preset.hpfHz);
    setHpfSlopeDb(preset.hpfSlopeDb);
    setLf(preset.lf);
    setLm(preset.lm);
    setHm(preset.hm);
    setHf(preset.hf);
    setHmFreqHz(preset.hmFreqHz);
    setHmQ(preset.hmQ);
    setCompOn(preset.compOn);
    setCompThresholdDbfs(preset.compThresholdDbfs);
    setCompRatio(preset.compRatio);
    setActivePreset(preset.name);
    setBypassed(false);
  };

  const startQuizAudio = (carrier: QuizCarrier, problem: EarProblem, flat: boolean) => {
    audioEngine.setVolume(volume);
    audioEngine.updateCompressor({ enabled: false, thresholdDbfs: 0, ratio: 1 });
    if (carrier === 'pink-noise') {
      audioEngine.updateEq(problem.eqConfig);
      audioEngine.setBypass(flat);
      audioEngine.startDemo('pink-noise');
    } else {
      audioEngine.updateEq({ hpfOn: false, hpfHz: 80, hpfSlopeDb: 12, bands: FLAT_BANDS });
      audioEngine.setBypass(true);
      audioEngine.startDemo(flat ? 'pink-noise' : 'feedback-ring', problem.freqHz);
    }
    setIsPlaying(true);
  };

  const handleTogglePlayQuiz = () => {
    if (isPlaying) {
      stopAudio();
      return;
    }
    startQuizAudio(quizCarrier, currentProblem, hearingFlat);
  };

  const handleCarrierChange = (nextCarrier: QuizCarrier) => {
    setQuizCarrier(nextCarrier);
    if (isPlaying && mode === 'quiz') {
      startQuizAudio(nextCarrier, currentProblem, hearingFlat);
    }
  };

  const handleToggleQuizFlat = () => {
    const nextFlat = !hearingFlat;
    setHearingFlat(nextFlat);
    if (isPlaying && mode === 'quiz' && quizCarrier === 'feedback-ring') {
      startQuizAudio(quizCarrier, currentProblem, nextFlat);
    }
  };

  const handleGuess = (selectedId: string) => {
    if (guessId !== null) return;
    setGuessId(selectedId);
    setAttempts((prev) => prev + 1);
    if (selectedId === currentProblem.id) {
      setScore((prev) => prev + 1);
      setStreak((prev) => prev + 1);
    } else {
      setStreak(0);
    }
  };

  const handleNextChallenge = () => {
    const nextIdx = pickNextIndex(EAR_PROBLEMS.length, problemIdx);
    const nextProblem = EAR_PROBLEMS[nextIdx] ?? EAR_PROBLEMS[0];
    setProblemIdx(nextIdx);
    setGuessId(null);
    setHearingFlat(false);
    if (isPlaying && mode === 'quiz') {
      startQuizAudio(quizCarrier, nextProblem, false);
    }
  };

  const startSymptomAudio = (problem: SymptomProblem, fixed: boolean) => {
    if (problem.id === 'ground-hum') {
      startHumDemo(fixed);
      setIsPlaying(true);
      return;
    }
    stopHumDemo();
    const cfg = fixed ? problem.fixed : problem.flawed;
    applySymptomStateToEngine(cfg);
    audioEngine.startDemo(cfg.source, cfg.feedbackHz ?? 3150);
    setIsPlaying(true);
  };

  const handleTogglePlaySymptom = () => {
    if (isPlaying) {
      stopAudio();
      return;
    }
    startSymptomAudio(currentSymptom, symptomFixed);
  };

  const handleSymptomGuess = (selectedId: string) => {
    if (symptomGuessId !== null) return;
    setSymptomGuessId(selectedId);
    setSymptomAttempts((prev) => prev + 1);
    if (selectedId === currentSymptom.id) {
      setSymptomScore((prev) => prev + 1);
      setSymptomStreak((prev) => prev + 1);
    } else {
      setSymptomStreak(0);
    }
  };

  const handleNextSymptom = () => {
    const nextIdx = (symptomIdx + 1) % SYMPTOM_PROBLEMS.length;
    const nextProblem = SYMPTOM_PROBLEMS[nextIdx] ?? SYMPTOM_PROBLEMS[0];
    setSymptomIdx(nextIdx);
    setSymptomGuessId(null);
    setSymptomFixed(false);
    if (isPlaying && mode === 'symptom') {
      startSymptomAudio(nextProblem, false);
    }
  };

  const startFixAudio = (challenge: FixChallenge, hearingProblem: boolean) => {
    applyFixStateToEngine(challenge, hearingProblem);
    audioEngine.startDemo(challenge.source, challenge.feedbackHz ?? 3150);
    setIsPlaying(true);
  };

  const handleTogglePlayFix = () => {
    if (isPlaying) {
      stopAudio();
      return;
    }
    startFixAudio(currentFix, fixHearingProblem);
  };

  const resetFixSliders = () => {
    setFixHpfOn(false);
    setFixHpfHz(40);
    setFixLm(0);
    setFixHm(0);
    setFixHearingProblem(false);
    setFixChecked(null);
  };

  const handleSelectFixChallenge = (nextIdx: number) => {
    if (nextIdx === fixIdx) return;
    const nextChallenge = FIX_CHALLENGES[nextIdx] ?? FIX_CHALLENGES[0];
    setFixIdx(nextIdx);
    setFixHpfOn(false);
    setFixHpfHz(40);
    setFixLm(0);
    setFixHm(0);
    setFixHearingProblem(false);
    setFixChecked(null);
    if (isPlaying && mode === 'fix') {
      audioEngine.setVolume(volume);
      audioEngine.setClipDrive(0);
      audioEngine.updateCompressor(COMP_OFF);
      audioEngine.updateEq({
        hpfOn: false,
        hpfHz: 40,
        hpfSlopeDb: 18,
        bands: [
          { label: 'LF', freqHz: 100, gainDb: 0, q: 1.0 },
          { label: 'LM', freqHz: nextChallenge.lmFreqHz, gainDb: clampDb(nextChallenge.bakedLmDb), q: nextChallenge.lmQ },
          { label: 'HM', freqHz: nextChallenge.hmFreqHz, gainDb: 0, q: nextChallenge.hmQ },
          { label: 'HF', freqHz: 8000, gainDb: 0, q: 1.0 },
        ],
      });
      audioEngine.setBypass(false);
      audioEngine.startDemo(nextChallenge.source, nextChallenge.feedbackHz ?? 3150);
    }
  };

  const handleCheckMyFix = () => {
    const results = currentFix.evaluate({
      hpfOn: fixHpfOn,
      hpfHz: fixHpfHz,
      lm: fixLm,
      hm: fixHm,
    });
    setFixChecked(results);
    setFixHearingProblem(false);
  };

  const grPct = Math.min(100, (grDb / 18) * 100);
  const presetInfo = AUDITION_PRESETS.find((p) => p.name === activePreset);
  const isCorrect = guessId !== null && guessId === currentProblem.id;
  const isSymptomCorrect = symptomGuessId !== null && symptomGuessId === currentSymptom.id;
  const fixAllPassed = fixChecked !== null && fixChecked.every((item) => item.passed);

  const handleTransportToggle = () => {
    if (mode === 'audition') handleTogglePlayAudition();
    else if (mode === 'quiz') handleTogglePlayQuiz();
    else if (mode === 'symptom') handleTogglePlaySymptom();
    else handleTogglePlayFix();
  };

  return (
    <div className="panel-card rounded-xl p-4 sm:p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="text-xs font-mono uppercase tracking-wider text-[var(--cyan-text)] inline-flex items-center gap-1.5">
            <Headphones className="w-3.5 h-3.5" aria-hidden="true" />
            Real Web Audio Lab • Headphones recommended
          </div>
          <h4 className="text-sm font-bold text-[var(--text-primary)]">
            Interactive Ear-Training &amp; Live EQ / Compressor Audition
          </h4>
        </div>

        <div className="inline-flex flex-wrap rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-0.5 no-print gap-0.5" role="tablist" aria-label="Audio Lab mode">
          {(
            [
              { id: 'audition', label: 'Live Audition' },
              { id: 'quiz', label: 'Frequency Quiz' },
              { id: 'symptom', label: 'Symptom Matcher' },
              { id: 'fix', label: 'Fix It With Your Ears' },
              { id: 'compare', label: 'Compare A/B' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={mode === tab.id}
              onClick={() => switchMode(tab.id)}
              className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors ${
                mode === tab.id
                  ? 'bg-sky-700 text-white shadow-sm'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {mode !== 'compare' && (
      <div className="console-elevated rounded-lg p-3 flex flex-wrap items-center gap-3 justify-between no-print">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleTransportToggle}
            aria-pressed={isPlaying}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-bold border transition-colors ${
              isPlaying
                ? 'bg-red-700 border-red-700 text-white hover:bg-red-600'
                : 'bg-emerald-700 border-emerald-700 text-white hover:bg-emerald-600'
            }`}
          >
            {isPlaying ? <Square className="w-3.5 h-3.5 fill-current" aria-hidden="true" /> : <Play className="w-3.5 h-3.5 fill-current" aria-hidden="true" />}
            <span>{isPlaying ? 'Stop Audio' : 'Play Audio'}</span>
          </button>

          {mode === 'audition' && (
            <button
              type="button"
              onClick={() => setBypassed((prev) => !prev)}
              aria-pressed={bypassed}
              className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-bold border transition-colors ${
                bypassed
                  ? 'bg-[var(--accent-amber)] border-[var(--accent-amber)] text-slate-950'
                  : 'bg-[var(--bg-surface)] border-[var(--accent-cyan)] text-[var(--cyan-text)]'
              }`}
            >
              <Sliders className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{bypassed ? 'A/B: BYPASSED (Raw)' : 'A/B: PROCESSED (Wet)'}</span>
            </button>
          )}

          {mode === 'quiz' && (
            <button
              type="button"
              onClick={handleToggleQuizFlat}
              aria-pressed={hearingFlat}
              className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-bold border transition-colors ${
                hearingFlat
                  ? 'bg-[var(--accent-amber)] border-[var(--accent-amber)] text-slate-950'
                  : 'bg-[var(--bg-surface)] border-[var(--accent-cyan)] text-[var(--cyan-text)]'
              }`}
            >
              <span>{hearingFlat ? 'Hearing: Flat Reference' : 'Hearing: Problem Frequency'}</span>
            </button>
          )}

          {mode === 'symptom' && (
            <button
              type="button"
              onClick={() => setSymptomFixed((prev) => !prev)}
              aria-pressed={symptomFixed}
              className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-bold border transition-colors ${
                symptomFixed
                  ? 'bg-emerald-700 border-emerald-700 text-white'
                  : 'bg-[var(--accent-amber)] border-[var(--accent-amber)] text-slate-950'
              }`}
            >
              <span>{symptomFixed ? 'Hearing: Fixed' : 'Hearing: Flawed'}</span>
            </button>
          )}

          {mode === 'fix' && (
            <button
              type="button"
              onClick={() => setFixHearingProblem((prev) => !prev)}
              aria-pressed={fixHearingProblem}
              className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-bold border transition-colors ${
                fixHearingProblem
                  ? 'bg-[var(--accent-amber)] border-[var(--accent-amber)] text-slate-950'
                  : 'bg-[var(--bg-surface)] border-[var(--accent-cyan)] text-[var(--cyan-text)]'
              }`}
            >
              <Sliders className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{fixHearingProblem ? 'Comparing: Original Problem' : 'Comparing: My Fix'}</span>
            </button>
          )}
        </div>

        <label className="flex items-center gap-2 text-xs text-[var(--text-secondary)] min-w-[170px]">
          <Volume2 className="w-4 h-4 shrink-0 text-[var(--text-muted)]" aria-hidden="true" />
          <span className="font-semibold shrink-0">Vol</span>
          <input
            type="range"
            min={0}
            max={1}
            step={0.01}
            value={volume}
            aria-label="Safe output volume"
            onChange={(e) => setVolume(Number(e.target.value))}
            className="w-24 sm:w-28 accent-cyan-600"
          />
          <span className="font-mono text-[11px] w-9 text-right text-[var(--text-primary)]">{Math.round(volume * 100)}%</span>
        </label>
      </div>
      )}

      {mode === 'audition' && (
        <div className="space-y-4">
          <div className="space-y-2">
            <div className="text-[11px] font-mono uppercase tracking-wider text-[var(--text-muted)]">1. Choose Sound Source</div>
            <div className="flex flex-wrap gap-1.5">
              {SOURCE_OPTIONS.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => handleSelectSource(opt)}
                  aria-pressed={source === opt.id}
                  className={`px-2.5 py-1.5 rounded-md text-xs font-semibold border transition-colors ${
                    source === opt.id
                      ? 'bg-[var(--cyan-bg)] border-[var(--accent-cyan)] text-[var(--cyan-text)]'
                      : 'bg-[var(--bg-surface)] border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
            <p className="text-xs text-[var(--text-muted)]">{selectedSourceInfo.shortDesc}</p>
          </div>

          <div className="space-y-2">
            <div className="text-[11px] font-mono uppercase tracking-wider text-[var(--text-muted)]">2. Quick Starting Presets</div>
            <div className="flex flex-wrap gap-1.5">
              {AUDITION_PRESETS.map((preset) => (
                <button
                  key={preset.name}
                  type="button"
                  onClick={() => applyPreset(preset)}
                  className={`px-2.5 py-1.5 rounded-md text-xs font-semibold border transition-colors ${
                    activePreset === preset.name
                      ? 'bg-[var(--emerald-bg)] border-[var(--accent-emerald)] text-[var(--emerald-text)]'
                      : 'bg-[var(--bg-surface)] border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  {preset.name}
                </button>
              ))}
            </div>
            {presetInfo && (
              <div className="text-xs text-[var(--text-secondary)] px-3 py-2 rounded-lg bg-[var(--bg-elevated)] border border-[var(--border-subtle)]">
                <span className="font-semibold text-[var(--text-primary)]">{presetInfo.name}: </span>
                {presetInfo.note}
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
            <div className="console-elevated rounded-lg p-3.5 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <div className="text-xs font-bold text-[var(--text-primary)]">High-Pass Filter (HPF)</div>
                <button
                  type="button"
                  onClick={() => {
                    setHpfOn((v) => !v);
                    setActivePreset('Custom');
                  }}
                  aria-pressed={hpfOn}
                  className={`px-2.5 py-0.5 rounded text-[11px] font-mono font-bold border ${
                    hpfOn
                      ? 'bg-amber-400 border-amber-500 text-slate-950'
                      : 'bg-[var(--bg-surface)] border-[var(--border-subtle)] text-[var(--text-muted)]'
                  }`}
                >
                  {hpfOn ? `ON • ${formatHz(hpfHz)}` : 'OFF'}
                </button>
              </div>
              <input
                type="range"
                min={0}
                max={100}
                step={1}
                value={hzToLogPos(hpfHz)}
                disabled={!hpfOn}
                aria-label="HPF cutoff frequency in Hertz"
                aria-valuetext={formatHz(hpfHz)}
                onChange={(e) => {
                  setHpfHz(logPosToHz(Number(e.target.value)));
                  setActivePreset('Custom');
                }}
                className="w-full accent-amber-600"
              />
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] text-[var(--text-muted)] font-mono">20 Hz → 2 kHz</span>
                <div className="inline-flex rounded border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-0.5" role="group" aria-label="HPF slope">
                  {HPF_SLOPES.map((slope) => (
                    <button
                      key={slope}
                      type="button"
                      onClick={() => {
                        setHpfSlopeDb(slope);
                        setActivePreset('Custom');
                      }}
                      aria-pressed={hpfSlopeDb === slope}
                      className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold ${
                        hpfSlopeDb === slope
                          ? 'bg-[var(--amber-bg)] text-[var(--amber-text)] border border-[var(--amber-border)]'
                          : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                      }`}
                    >
                      {slope} dB/oct
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="console-elevated rounded-lg p-3.5 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <div className="text-xs font-bold text-[var(--text-primary)]">Compressor &amp; Live GR Meter</div>
                <button
                  type="button"
                  onClick={() => {
                    setCompOn((v) => !v);
                    setActivePreset('Custom');
                  }}
                  aria-pressed={compOn}
                  className={`px-2.5 py-0.5 rounded text-[11px] font-mono font-bold border ${
                    compOn
                      ? 'bg-emerald-700 border-emerald-700 text-white'
                      : 'bg-[var(--bg-surface)] border-[var(--border-subtle)] text-[var(--text-muted)]'
                  }`}
                >
                  {compOn ? 'ON' : 'OFF'}
                </button>
              </div>

              <div className="space-y-1.5">
                <div className="flex justify-between text-[11px]">
                  <span className="font-semibold text-[var(--text-secondary)]">Threshold (SQ: 0 = −18 dBFS)</span>
                  <span className="font-mono text-[var(--amber-text)] font-bold">
                    {compThresholdDbfs} dBFS (SQ {formatSq5Threshold(compThresholdDbfs)})
                  </span>
                </div>
                <input
                  type="range"
                  min={-46}
                  max={0}
                  step={1}
                  value={compThresholdDbfs}
                  disabled={!compOn}
                  aria-label="Compressor threshold in dBFS"
                  onChange={(e) => {
                    setCompThresholdDbfs(Number(e.target.value));
                    setActivePreset('Custom');
                  }}
                  className="w-full accent-amber-600"
                />
                <div className="flex flex-wrap justify-between gap-1 text-[10px] font-mono text-[var(--text-muted)]">
                  <span>−46 dBFS (SQ −28 dB)</span>
                  <span>Real SQ-5 min: −46 dB SQ (−64 dBFS)</span>
                  <span>0 dBFS (SQ +18 dB)</span>
                </div>
              </div>

              <div className="space-y-1.5">
                <div className="flex justify-between text-[11px]">
                  <span className="font-semibold text-[var(--text-secondary)]">Ratio</span>
                  <span className="font-mono text-[var(--cyan-text)] font-bold">{compRatio.toFixed(1)} : 1</span>
                </div>
                <input
                  type="range"
                  min={1}
                  max={12}
                  step={0.5}
                  value={compRatio}
                  disabled={!compOn}
                  aria-label="Compressor ratio"
                  onChange={(e) => {
                    setCompRatio(Number(e.target.value));
                    setActivePreset('Custom');
                  }}
                  className="w-full accent-cyan-600"
                />
              </div>

              <div className="space-y-1">
                <div className="flex justify-between text-[11px] font-mono">
                  <span className="text-[var(--text-muted)]">Live Gain Reduction</span>
                  <span className="font-bold text-[var(--amber-text)]">−{grDb.toFixed(1)} dB</span>
                </div>
                <div className="h-3 w-full rounded-full bg-[var(--bg-surface)] border border-[var(--border-subtle)] overflow-hidden" aria-hidden="true">
                  <div
                    className="h-full ml-auto bg-[var(--accent-amber)] transition-[width] duration-75"
                    style={{ width: `${grPct}%` }}
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {[
              { label: 'LF (100 Hz)', value: lf, setter: setLf, accent: 'accent-cyan-600', badge: 'badge-cyan' },
              { label: 'LM (400 Hz)', value: lm, setter: setLm, accent: 'accent-emerald-600', badge: 'badge-emerald' },
              {
                label: hmFreqHz === 3150 ? 'HM (3.15 kHz Notch)' : 'HM (2.5 kHz)',
                value: hm,
                setter: setHm,
                accent: 'accent-amber-600',
                badge: 'badge-amber',
              },
              { label: 'HF (8 kHz)', value: hf, setter: setHf, accent: 'accent-violet-600', badge: 'badge-violet' },
            ].map((band) => (
              <div key={band.label} className="console-elevated rounded-lg p-3 space-y-2">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="font-semibold text-[var(--text-primary)]">{band.label}</span>
                  <span className={`px-1.5 py-0.5 rounded font-mono text-[10px] font-bold ${band.badge}`}>
                    {band.value > 0 ? `+${band.value.toFixed(1)}` : band.value.toFixed(1)} dB
                  </span>
                </div>
                <input
                  type="range"
                  min={-15}
                  max={15}
                  step={0.5}
                  value={band.value}
                  aria-label={`${band.label} gain in decibels`}
                  onChange={(e) => {
                    band.setter(Number(e.target.value));
                    setActivePreset('Custom');
                  }}
                  className={`w-full ${band.accent}`}
                />
              </div>
            ))}
          </div>
        </div>
      )}

      {mode === 'quiz' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[11px] font-mono uppercase tracking-wider text-[var(--text-muted)]">Carrier:</span>
              <button
                type="button"
                onClick={() => handleCarrierChange('pink-noise')}
                aria-pressed={quizCarrier === 'pink-noise'}
                className={`px-2.5 py-1 rounded text-xs font-semibold border ${
                  quizCarrier === 'pink-noise'
                    ? 'bg-[var(--cyan-bg)] border-[var(--accent-cyan)] text-[var(--cyan-text)]'
                    : 'bg-[var(--bg-surface)] border-[var(--border-subtle)] text-[var(--text-secondary)]'
                }`}
              >
                Pink Noise
              </button>
              <button
                type="button"
                onClick={() => handleCarrierChange('feedback-ring')}
                aria-pressed={quizCarrier === 'feedback-ring'}
                className={`px-2.5 py-1 rounded text-xs font-semibold border ${
                  quizCarrier === 'feedback-ring'
                    ? 'bg-[var(--cyan-bg)] border-[var(--accent-cyan)] text-[var(--cyan-text)]'
                    : 'bg-[var(--bg-surface)] border-[var(--border-subtle)] text-[var(--text-secondary)]'
                }`}
              >
                Feedback Ring
              </button>
            </div>

            <div className="flex items-center gap-2 text-xs font-mono">
              <span className="badge-emerald px-2.5 py-1 rounded font-bold inline-flex items-center gap-1">
                <Award className="w-3.5 h-3.5" aria-hidden="true" />
                Score: {score} / {attempts}
              </span>
              <span className="badge-amber px-2.5 py-1 rounded font-bold">
                Streak: {streak}
              </span>
            </div>
          </div>

          <div className="console-elevated rounded-lg p-4 space-y-3">
            <p className="text-xs sm:text-sm text-[var(--text-primary)] font-semibold">
              Press <span className="text-[var(--emerald-text)]">Play Audio</span>, flip between Flat Reference and Problem Frequency if helpful, then identify the offending frequency:
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2">
              {EAR_PROBLEMS.map((problem) => {
                const chosen = guessId === problem.id;
                const answer = guessId !== null && problem.id === currentProblem.id;
                let styleClass =
                  'bg-[var(--bg-surface)] border-[var(--border-subtle)] text-[var(--text-primary)] hover:border-[var(--accent-cyan)]';
                if (guessId !== null) {
                  if (answer) {
                    styleClass = 'bg-[var(--emerald-bg)] border-[var(--accent-emerald)] text-[var(--emerald-text)]';
                  } else if (chosen) {
                    styleClass = 'bg-[var(--rose-bg)] border-[var(--accent-crimson)] text-[var(--rose-text)]';
                  } else {
                    styleClass = 'bg-[var(--bg-surface)] border-[var(--border-subtle)] text-[var(--text-muted)] opacity-75';
                  }
                }
                return (
                  <button
                    key={problem.id}
                    type="button"
                    disabled={guessId !== null}
                    onClick={() => handleGuess(problem.id)}
                    className={`px-3 py-2.5 rounded-lg border text-xs font-bold transition-colors text-center ${styleClass}`}
                  >
                    {problem.label}
                  </button>
                );
              })}
            </div>

            {guessId !== null && (
              <div className={`${isCorrect ? 'callout-emerald' : 'callout-rose'} rounded-lg p-3.5 space-y-2 text-xs`}>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5 font-bold text-sm">
                    {isCorrect ? (
                      <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                    ) : (
                      <XCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                    )}
                    <span>
                      {isCorrect
                        ? `Nailed it! That was ${currentProblem.label}.`
                        : `Not quite — that was ${currentProblem.label}.`}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={handleNextChallenge}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-bold bg-sky-700 hover:bg-sky-600 text-white"
                  >
                    <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
                    Next Challenge
                  </button>
                </div>
                <p className="leading-relaxed text-[var(--text-primary)]">{currentProblem.description}</p>
                <p className="leading-relaxed text-[var(--text-secondary)]">
                  <span className="font-bold text-[var(--text-primary)]">SQ-5 Sunday Fix: </span>
                  {currentProblem.sundayFix}
                </p>
              </div>
            )}
          </div>
        </div>
      )}

      {mode === 'symptom' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <div className="text-[11px] font-mono uppercase tracking-wider text-[var(--cyan-text)]">
                What&apos;s Wrong With This Sound? • Problem {symptomIdx + 1} of {SYMPTOM_PROBLEMS.length}
              </div>
              <p className="text-xs text-[var(--text-secondary)]">
                Press <span className="font-semibold text-[var(--emerald-text)]">Play Audio</span>, toggle <span className="font-semibold text-[var(--text-primary)]">Hearing: Flawed / Fixed</span> to compare, then match the symptom.
              </p>
            </div>

            <div className="flex items-center gap-2 text-xs font-mono">
              <span className="badge-emerald px-2.5 py-1 rounded font-bold inline-flex items-center gap-1">
                <Award className="w-3.5 h-3.5" aria-hidden="true" />
                Score: {symptomScore} / {symptomAttempts}
              </span>
              <span className="badge-amber px-2.5 py-1 rounded font-bold">
                Streak: {symptomStreak}
              </span>
            </div>
          </div>

          <div className="console-elevated rounded-lg p-4 space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
              {SYMPTOM_PROBLEMS.map((problem) => {
                const chosen = symptomGuessId === problem.id;
                const answer = symptomGuessId !== null && problem.id === currentSymptom.id;
                let styleClass =
                  'bg-[var(--bg-surface)] border-[var(--border-subtle)] text-[var(--text-primary)] hover:border-[var(--accent-cyan)]';
                if (symptomGuessId !== null) {
                  if (answer) {
                    styleClass = 'bg-[var(--emerald-bg)] border-[var(--accent-emerald)] text-[var(--emerald-text)]';
                  } else if (chosen) {
                    styleClass = 'bg-[var(--rose-bg)] border-[var(--accent-crimson)] text-[var(--rose-text)]';
                  } else {
                    styleClass = 'bg-[var(--bg-surface)] border-[var(--border-subtle)] text-[var(--text-muted)] opacity-75';
                  }
                }
                return (
                  <button
                    key={problem.id}
                    type="button"
                    disabled={symptomGuessId !== null}
                    onClick={() => handleSymptomGuess(problem.id)}
                    className={`p-3 rounded-lg border text-left transition-colors space-y-1 ${styleClass}`}
                  >
                    <div className="text-xs font-bold">{problem.label}</div>
                    <div className="text-[11px] opacity-85">{problem.hint}</div>
                  </button>
                );
              })}
            </div>

            {symptomGuessId !== null && (
              <div className={`${isSymptomCorrect ? 'callout-emerald' : 'callout-rose'} rounded-lg p-3.5 space-y-2 text-xs`}>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5 font-bold text-sm">
                    {isSymptomCorrect ? (
                      <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                    ) : (
                      <XCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                    )}
                    <span>
                      {isSymptomCorrect
                        ? `Spot on! That was ${currentSymptom.label}.`
                        : `Close — that was ${currentSymptom.label}.`}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={handleNextSymptom}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-bold bg-sky-700 hover:bg-sky-600 text-white"
                  >
                    <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
                    Next Problem
                  </button>
                </div>
                <p className="leading-relaxed text-[var(--text-primary)]">{currentSymptom.description}</p>
                <p className="leading-relaxed text-[var(--text-secondary)]">
                  <span className="font-bold text-[var(--text-primary)]">SQ-5 Fix: </span>
                  {currentSymptom.sq5Fix}
                </p>
              </div>
            )}
          </div>
        </div>
      )}

      {mode === 'fix' && (
        <div className="space-y-4">
          <div className="space-y-2">
            <div className="text-[11px] font-mono uppercase tracking-wider text-[var(--cyan-text)] inline-flex items-center gap-1.5">
              <Wrench className="w-3.5 h-3.5" aria-hidden="true" />
              Interactive EQ &amp; HPF Repair
            </div>
            <div className="flex flex-wrap gap-1.5">
              {FIX_CHALLENGES.map((challenge, idx) => (
                <button
                  key={challenge.id}
                  type="button"
                  onClick={() => handleSelectFixChallenge(idx)}
                  aria-pressed={fixIdx === idx}
                  className={`px-3 py-1.5 rounded-md text-xs font-semibold border transition-colors ${
                    fixIdx === idx
                      ? 'bg-[var(--cyan-bg)] border-[var(--accent-cyan)] text-[var(--cyan-text)]'
                      : 'bg-[var(--bg-surface)] border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  {idx + 1}. {challenge.title}
                </button>
              ))}
            </div>
          </div>

          <div className="console-elevated rounded-lg p-4 space-y-4">
            <div className="space-y-1">
              <h5 className="text-sm font-bold text-[var(--text-primary)]">{currentFix.title}</h5>
              <p className="text-xs text-[var(--text-secondary)] leading-relaxed">{currentFix.brief}</p>
              <p className="text-[11px] font-mono text-[var(--amber-text)]">Goal: {currentFix.goalSummary}</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3 space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-[var(--text-primary)]">High-Pass Filter</span>
                  <button
                    type="button"
                    onClick={() => {
                      setFixHpfOn((v) => !v);
                      setFixChecked(null);
                    }}
                    aria-pressed={fixHpfOn}
                    className={`px-2 py-0.5 rounded text-[11px] font-mono font-bold border ${
                      fixHpfOn
                        ? 'bg-amber-400 border-amber-500 text-slate-950'
                        : 'bg-[var(--bg-elevated)] border-[var(--border-subtle)] text-[var(--text-muted)]'
                    }`}
                  >
                    {fixHpfOn ? `ON • ${formatHz(fixHpfHz)}` : 'OFF'}
                  </button>
                </div>
                <input
                  type="range"
                  min={0}
                  max={100}
                  step={1}
                  value={hzToLogPos(fixHpfHz)}
                  disabled={!fixHpfOn}
                  aria-label="Repair HPF cutoff frequency in Hertz"
                  aria-valuetext={formatHz(fixHpfHz)}
                  onChange={(e) => {
                    setFixHpfHz(logPosToHz(Number(e.target.value)));
                    setFixChecked(null);
                  }}
                  className="w-full accent-amber-600"
                />
                <div className="flex justify-between text-[10px] font-mono text-[var(--text-muted)]">
                  <span>20 Hz</span>
                  <span>2 kHz</span>
                </div>
              </div>

              <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3 space-y-2.5">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="font-bold text-[var(--text-primary)]">LM ({currentFix.lmFreqHz} Hz)</span>
                  <span className="badge-emerald px-1.5 py-0.5 rounded font-mono text-[10px] font-bold">
                    {fixLm > 0 ? `+${fixLm.toFixed(1)}` : fixLm.toFixed(1)} dB
                  </span>
                </div>
                <input
                  type="range"
                  min={-12}
                  max={6}
                  step={0.5}
                  value={fixLm}
                  aria-label={`Repair LM ${currentFix.lmFreqHz} Hz gain in decibels`}
                  onChange={(e) => {
                    setFixLm(Number(e.target.value));
                    setFixChecked(null);
                  }}
                  className="w-full accent-emerald-600"
                />
                <div className="flex justify-between text-[10px] font-mono text-[var(--text-muted)]">
                  <span>−12 dB</span>
                  <span>+6 dB</span>
                </div>
              </div>

              <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3 space-y-2.5">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="font-bold text-[var(--text-primary)]">HM ({formatHz(currentFix.hmFreqHz)} Notch)</span>
                  <span className="badge-amber px-1.5 py-0.5 rounded font-mono text-[10px] font-bold">
                    {fixHm > 0 ? `+${fixHm.toFixed(1)}` : fixHm.toFixed(1)} dB
                  </span>
                </div>
                <input
                  type="range"
                  min={-15}
                  max={6}
                  step={0.5}
                  value={fixHm}
                  aria-label={`Repair HM ${formatHz(currentFix.hmFreqHz)} notch gain in decibels`}
                  onChange={(e) => {
                    setFixHm(Number(e.target.value));
                    setFixChecked(null);
                  }}
                  className="w-full accent-amber-600"
                />
                <div className="flex justify-between text-[10px] font-mono text-[var(--text-muted)]">
                  <span>−15 dB</span>
                  <span>+6 dB</span>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleCheckMyFix}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-bold bg-sky-700 hover:bg-sky-600 text-white transition-colors"
              >
                <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                Check My Fix
              </button>
              <button
                type="button"
                onClick={resetFixSliders}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
              >
                <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                Reset Sliders
              </button>
            </div>

            {fixChecked !== null && (
              <div className={`${fixAllPassed ? 'callout-emerald' : 'callout-rose'} rounded-lg p-3.5 space-y-2.5 text-xs`}>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5 font-bold text-sm">
                    {fixAllPassed ? (
                      <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                    ) : (
                      <XCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                    )}
                    <span>
                      {fixAllPassed
                        ? 'Clean mix! Your repair passed every check.'
                        : 'Not quite clean yet — adjust the flagged controls and check again.'}
                    </span>
                  </div>
                  {fixAllPassed && (
                    <button
                      type="button"
                      onClick={() => handleSelectFixChallenge((fixIdx + 1) % FIX_CHALLENGES.length)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-bold bg-sky-700 hover:bg-sky-600 text-white"
                    >
                      <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
                      Next Challenge
                    </button>
                  )}
                </div>

                <ul className="space-y-1">
                  {fixChecked.map((item) => (
                    <li key={item.label} className="flex flex-wrap items-center gap-2 font-mono text-[11px]">
                      {item.passed ? (
                        <CheckCircle2 className="w-3.5 h-3.5 shrink-0 text-[var(--emerald-text)]" aria-hidden="true" />
                      ) : (
                        <XCircle className="w-3.5 h-3.5 shrink-0 text-[var(--rose-text)]" aria-hidden="true" />
                      )}
                      <span className="font-semibold text-[var(--text-primary)]">{item.label}:</span>
                      <span className="text-[var(--text-secondary)]">
                        {item.actual} (target {item.target})
                      </span>
                    </li>
                  ))}
                </ul>

                {fixAllPassed && (
                  <p className="leading-relaxed text-[var(--text-primary)]">
                    <span className="font-bold">Why it works: </span>
                    {currentFix.explanation}
                  </p>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {mode === 'compare' && (
        <div className="space-y-3.5">
          <div className="console-elevated rounded-lg p-3.5 flex flex-wrap items-center justify-between gap-2">
            <div className="space-y-0.5">
              <div className="text-[11px] font-mono uppercase tracking-wider text-[var(--cyan-text)] inline-flex items-center gap-1.5">
                <Headphones className="w-3.5 h-3.5" aria-hidden="true" />
                10 Instant A/B Listening Comparisons
              </div>
              <p className="text-xs text-[var(--text-secondary)]">
                Hit Play on any card and flip smoothly between <span className="font-semibold text-[var(--rose-text)]">A (Problem)</span> and{' '}
                <span className="font-semibold text-[var(--emerald-text)]">B (Fixed)</span> while the loop stays synced. Only one demo plays at a time.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 xl:grid-cols-2 gap-3.5">
            {AUDIO_DEMO_SPECS.map((spec) => (
              <InlineAudioClip key={spec.id} demoId={spec.id} />
            ))}
          </div>
        </div>
      )}

      <p className="text-[11px] text-[var(--text-muted)]">
        Output is protected by a built-in −6 dBFS safety limiter &amp; ceiling inside the Web Audio engine. Keep volume comfortable on headphones.
      </p>
    </div>
  );
}
