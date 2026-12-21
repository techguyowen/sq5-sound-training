import {
  SQ5_DCA_LABELS,
  SQ5_MUTE_GROUP_LABELS,
  getChannelCompGrDb,
  getChannelMeterDb,
  getChannelOutputMeterDb,
  isChannelMutedByGroup,
} from '../../state/sq5Reducer';
import type {
  MissionStepGuide,
  PEQBand,
  SQ5AuxBus,
  SQ5AuxSourceTap,
  SQ5Channel,
  SQ5ConsoleState,
  SQ5DirectOutTap,
  SQ5GlobalFilters,
  SQ5HpfSlopeDb,
  SQ5InputSource,
  SQ5Layer,
  SQ5MixBus,
  SQ5MuteGroupId,
  SQ5OutputBus,
  SQ5OutputTarget,
  SQ5Screen,
  SimulatorGuideTarget,
  SimulatorMission,
} from '../../types/domain';

export { SQ5_DCA_LABELS, SQ5_MUTE_GROUP_LABELS };

export type MissionTier = 'starter' | 'core' | 'transition' | 'puzzle';

export interface GroupedMissionItem {
  mission: SimulatorMission;
  tier: MissionTier;
  tierNumber: number;
  pillLabel: string;
}

export interface GroupedMissions {
  starter: GroupedMissionItem[];
  core: GroupedMissionItem[];
  transition: GroupedMissionItem[];
  puzzle: GroupedMissionItem[];
  byId: Record<string, GroupedMissionItem>;
}

export type TourZoneId = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9;

export interface CoachToast {
  key: string;
  tone: 'warn' | 'tip';
  message: string;
}

export interface TourZoneSpec {
  id: TourZoneId;
  shortLabel: string;
  title: string;
  description: string;
  whereOnBoard: string;
  sundayTip: string;
}

export const COMP_THRESHOLD_DBFS_OFFSET = 18;

export const DCA_OPTIONS: readonly number[] = [1, 2, 3, 4, 5, 6, 7, 8];
export const DCA_RIDE_OPTIONS: readonly number[] = [1, 2, 3, 4, 5];
export const MUTE_GROUP_OPTIONS: readonly SQ5MuteGroupId[] = [1, 2, 3, 4];
export const HPF_SLOPES: readonly SQ5HpfSlopeDb[] = [12, 18, 24];

export interface MeterLadderSegment {
  thresholdDb: number;
  label: string;
  sqLabel: string;
  colorClass: string;
}

export const SQ5_METER_LADDER_SEGMENTS: readonly MeterLadderSegment[] = [
  {
    thresholdDb: -3,
    label: 'PK',
    sqLabel: '+15',
    colorClass: 'bg-rose-500 shadow-[0_0_6px_rgba(244,63,94,0.9)]',
  },
  {
    thresholdDb: -4,
    label: '-4',
    sqLabel: '+14',
    colorClass: 'bg-orange-500 shadow-[0_0_5px_rgba(249,115,22,0.8)]',
  },
  {
    thresholdDb: -6,
    label: '-6',
    sqLabel: '+12',
    colorClass: 'bg-orange-400 shadow-[0_0_5px_rgba(251,146,60,0.7)]',
  },
  {
    thresholdDb: -10,
    label: '-10',
    sqLabel: '+8',
    colorClass: 'bg-amber-400 shadow-[0_0_4px_rgba(251,191,36,0.65)]',
  },
  {
    thresholdDb: -14,
    label: '-14',
    sqLabel: '+4',
    colorClass: 'bg-yellow-400 shadow-[0_0_4px_rgba(250,204,21,0.65)]',
  },
  {
    thresholdDb: -18,
    label: '-18',
    sqLabel: '0',
    colorClass: 'bg-yellow-400 shadow-[0_0_5px_rgba(250,204,21,0.85)]',
  },
  { thresholdDb: -22, label: '-22', sqLabel: '-4', colorClass: 'bg-emerald-400' },
  { thresholdDb: -26, label: '-26', sqLabel: '-8', colorClass: 'bg-emerald-400' },
  { thresholdDb: -30, label: '-30', sqLabel: '-12', colorClass: 'bg-emerald-400' },
  { thresholdDb: -35, label: '-35', sqLabel: '-17', colorClass: 'bg-emerald-500' },
  { thresholdDb: -40, label: '-40', sqLabel: '-22', colorClass: 'bg-emerald-500' },
  { thresholdDb: -48, label: '-48', sqLabel: '-30', colorClass: 'bg-emerald-600' },
];

export const LAYERS: readonly SQ5Layer[] = ['A', 'B', 'C', 'D', 'E', 'F'];

export const LAYER_DESCRIPTORS: Record<SQ5Layer, { label: string; description: string }> = {
  A: { label: 'Full Sunday Mix (12)', description: 'Primary Sunday channels 1–12' },
  B: { label: 'Drums & Rhythm', description: 'Kick, Snare, Overheads, Bass, EG, Acoustic & Keys' },
  C: { label: 'Speaking, Vox & Media', description: 'Pastor, Handheld, Lead Vox, BGV & Media PC' },
  D: { label: 'Compact Worship', description: 'Core lead, vocals, keys, bass, kick & media' },
  E: { label: 'Band Only', description: 'Worship vocals, guitars, keys, bass & drums' },
  F: { label: 'Sermon & Prayer', description: 'Pastor, Handheld, Keys pad & Media PC' },
};

export interface ScreenKeySpec {
  id: SQ5Screen | 'utility';
  screen: SQ5Screen;
  label: string;
  tint: 'teal' | 'default';
}

export const TOUR_ZONES: readonly TourZoneSpec[] = [
  {
    id: 1,
    shortLabel: 'Scribble Strips',
    title: 'LCD Scribble Strips',
    description:
      'Shows channel #, custom name, input source (SLK stagebox, LOC rear XLR, or USB), color code, and DCA / AMM tags. Below each strip’s PAFL key sit the live pre-mute Chromatic Meter LED (Green -40..-19 → Yellow -18 dBFS = 0 dB SQ → Orange -6..-4 → Red Peak -3..0) and Peak LED.',
    whereOnBoard: 'Colored LCD nameplates at the top edge of every fader strip across the 4+4+4 bank.',
    sundayTip: 'Color-coding (Cyan = Speech, Amber = Vocals, Green/Violet = Band, Rose = Drums) lets you spot any mic at a glance.',
  },
  {
    id: 2,
    shortLabel: 'MUTE · SEL · PAFL',
    title: 'Red MUTE, Green SEL & Amber PAFL Stack',
    description:
      'Stacked top-to-bottom just like the real SQ-5: MUTE (Red, top) silences the channel; SEL (Green/Teal, middle) loads the channel onto the upper processing strip & touchscreen without changing room audio; PAFL (Amber when active, bottom) solos the channel to headphones.',
    whereOnBoard: 'Vertical button stack directly beneath each scribble strip, with the Pk LED and Chromatic Meter LED sitting right below PAFL above the fader track.',
    sundayTip: 'Check the color first: Red MUTE silences, Green SEL edits, and Amber PAFL listens safely in headphones.',
  },
  {
    id: 3,
    shortLabel: 'Faders & 0 dB',
    title: 'Motorized Faders & The 0 dB Unity Line',
    description:
      'Controls level; motors snap faders automatically when changing Layers or Aux mixes (never fight them!). 0 dB is home base. This training rig shows 12 of the SQ-5’s 16 physical strips grouped 4+4+4 plus the isolated Master fader.',
    whereOnBoard: 'Vertical channel sliders grouped 4+4+4 in the lower center, with the isolated Master fader to their right.',
    sundayTip: 'The cyan horizontal tick near the upper third marks 0 dB Unity—your natural target for a properly gained mic.',
  },
  {
    id: 4,
    shortLabel: 'Layers A–F',
    title: 'Vertical Layer Keys (A through F)',
    description:
      '6 customizable fader pages. Switching to Layer B does NOT mute Layer A—every hidden channel keeps playing in the background!',
    whereOnBoard: 'Vertical A–F stack at the far bottom-left beside the fader bank, under the View, Pre Fade, Assign, CH to All Mix, Copy, Paste, and Reset modifiers.',
    sundayTip: 'Layer A holds your full 12-channel Sunday mix. Flip to Layer B for drums or Layer F for Sermon & Prayer.',
  },
  {
    id: 5,
    shortLabel: 'Strip & EQ',
    title: 'Upper-Left Channel Strip & Upper-Right EQ Section',
    description:
      'Controls ONLY whichever channel has Green SEL lit! Preamp, HPF, Gate, Comp, and Pan sit on the upper-left; the 4-Band PEQ (HF/HM/LM/LF) and GEQ Fader Flip live on the upper-right.',
    whereOnBoard: 'Upper-left panel (Preamp Gain/Trim, -20 dB Pad, +48V, Ø, Library/Insert indicators, HPF 20–2000 Hz, Gate, Comp, Pan) and upper-right EQ panel (PEQ + GEQ Fader Flip).',
    sundayTip: 'Check the CH # badge at the top-left first so you never accidentally EQ or change Gain on the wrong microphone.',
  },
  {
    id: 6,
    shortLabel: '7" Touchscreen',
    title: '7-Inch Touchscreen, 8 Bottom Keys, Stereo Meter & Touch & Turn',
    description:
      'Tap Processing (95% of Sunday!), Routing, Meters, FX, Scenes, Setup, Utility (AMM & USB Utility), or I/O along the bottom bezel. To the right of the screen sit the 12-segment stereo L/R meter ladder (0 dB = -18 dBFS, switching to PAFL pre-mute when engaged), the PAFL indicator LED, the Talk button, and the silver Touch & Turn encoder below Talk.',
    whereOnBoard: 'Upper-center 7" display with 8 keys BELOW the screen (Processing → I/O), stereo meter + PAFL LED + Talk on the right, and Touch & Turn at bottom-right of I/O.',
    sundayTip: 'Leave the screen on Processing during worship and teaching so your EQ curve, delay, and meters stay visible.',
  },
  {
    id: 7,
    shortLabel: 'Mix Select (FX/LR/Aux)',
    title: 'Far-Right Vertical Mix Select (FX 1 → LR → Aux 1–3)',
    description:
      'Models the real SQ-5 right-edge Mix Select column (FX 1–4 → LR → Mix 1–12). Blue LR lights bright white-cyan when active for Main House speakers. Blue Aux 1–3 flips faders to Sends-on-Faders for IEMs/Stream. Upper-right FX 1 flips to Vocal Plate reverb sends.',
    whereOnBoard: 'Vertical right edge: FX 1 below ST3 in / USB-A / Phones (upper-right), and LR + Aux 1–3 directly beside the isolated Master fader (lower-right).',
    sundayTip: 'As soon as you finish adjusting an Aux or FX mix, press LR right away so faders control the Main Room again.',
  },
  {
    id: 8,
    shortLabel: 'SoftKeys SK1–8',
    title: 'Split Programmable SoftKeys (Soft 1–6 & Soft 7–8)',
    description:
      'All 8 physical SQ-5 shortcut buttons laid out like the real desk: SK1 Tap Tempo, SK2–SK4 Mute Groups 1–3, SK5 Talkback, SK6 SQ-Drive Record, SK7 Next Service Scene, and SK8 Media Mute (MG 4).',
    whereOnBoard: 'Lower-left L-shape for Soft 1–6 (SK1–3 down, SK4–6 across) and lower-right pair for Soft 7–8 beneath GEQ Fader Flip.',
    sundayTip: 'Pressing SK2 (Rhythm Mute / MG 1) silences guitars and bass in one tap when worship ends and the Pastor steps up.',
  },
  {
    id: 9,
    shortLabel: '3-Sec Panic Reset',
    title: 'The 3-Second "I\'m Lost!" Panic Reset',
    description:
      'Whenever the SQ-5 looks unfamiliar or faders jump unexpectedly, press Layer A + Mix LR + Processing screen + turn off any glowing amber PAFL button. Room audio never cuts out!',
    whereOnBoard: 'Layer A (vertical bottom-left) + LR (right edge beside Master) + Processing (bottom-left below the screen) + amber PAFL buttons.',
    sundayTip: 'Memorize "Layer A · LR · Processing · Clear PAFL"—this 4-touch reset cures almost every volunteer panic moment.',
  },
];

export const SQ5_BUTTON_CLASSES = {
  selActive: 'bg-emerald-400 border-emerald-200 text-slate-950 shadow-[0_0_8px_rgba(52,211,153,0.55)]',
  muteActive: 'bg-rose-600 border-rose-400 text-white shadow-[0_0_10px_rgba(239,68,68,0.55)]',
  muteGroupActive: 'bg-rose-700/85 border-amber-300 border-dashed text-white shadow-[0_0_8px_rgba(244,63,94,0.45)]',
  paflActive: 'bg-amber-400 border-amber-200 text-slate-950 shadow-[0_0_8px_rgba(251,191,36,0.55)]',
  idle: 'bg-[#1d2536] border-slate-700 text-slate-300 hover:border-slate-500 hover:text-white',
} as const;

export const SCRIBBLE_COLORS: Record<SQ5Channel['color'], string> = {
  cyan: 'bg-cyan-500/20 border-cyan-400/75 text-cyan-100',
  amber: 'bg-amber-500/20 border-amber-400/75 text-amber-100',
  emerald: 'bg-emerald-500/20 border-emerald-400/75 text-emerald-100',
  violet: 'bg-violet-500/20 border-violet-400/75 text-violet-100',
  rose: 'bg-rose-500/20 border-rose-400/75 text-rose-100',
  blue: 'bg-blue-500/20 border-blue-400/75 text-blue-100',
  slate: 'bg-slate-500/20 border-slate-400/75 text-slate-100',
};

export const SOURCE_BADGE: Record<SQ5InputSource, string> = {
  Local: 'LOC',
  SLink: 'SLK',
  USB: 'USB',
};

export const MIX_BUTTONS: readonly {
  id: SQ5MixBus;
  label: string;
  sub: string;
  description: string;
  idleClass: string;
  activeClass: string;
  bannerClass: string;
}[] = [
  {
    id: 'LR',
    label: 'LR',
    sub: 'Main House',
    description: 'Blue key, lights white-cyan when active',
    idleClass:
      'bg-blue-950/85 border-blue-500/70 text-blue-100 hover:bg-blue-900/85 hover:border-blue-300',
    activeClass: 'bg-cyan-50 text-slate-950 border-cyan-300 shadow-[0_0_12px_rgba(34,211,238,0.6)]',
    bannerClass: '',
  },
  {
    id: 'Aux1',
    label: 'Aux 1',
    sub: 'WL IEM',
    description: 'Blue Sends-on-Faders key for Worship Leader IEM',
    idleClass:
      'bg-blue-950/70 border-blue-600/55 text-blue-100 hover:bg-blue-900/75 hover:border-blue-400',
    activeClass: 'bg-blue-500 text-white border-blue-300 shadow-[0_0_12px_rgba(59,130,246,0.5)]',
    bannerClass: 'bg-blue-500/20 border-blue-400 text-blue-100',
  },
  {
    id: 'Aux2',
    label: 'Aux 2',
    sub: 'Band IEM',
    description: 'Blue Sends-on-Faders key for Band IEM',
    idleClass:
      'bg-blue-950/70 border-blue-600/55 text-blue-100 hover:bg-blue-900/75 hover:border-blue-400',
    activeClass: 'bg-blue-600 text-white border-sky-300 shadow-[0_0_12px_rgba(37,99,235,0.5)]',
    bannerClass: 'bg-blue-500/20 border-sky-400 text-sky-100',
  },
  {
    id: 'Aux3',
    label: 'Aux 3',
    sub: 'Stream',
    description: 'Blue Sends-on-Faders key for Livestream bus',
    idleClass:
      'bg-blue-950/70 border-blue-600/55 text-blue-100 hover:bg-blue-900/75 hover:border-blue-400',
    activeClass: 'bg-sky-500 text-slate-950 border-sky-200 shadow-[0_0_12px_rgba(14,165,233,0.5)]',
    bannerClass: 'bg-sky-500/20 border-sky-400 text-sky-100',
  },
  {
    id: 'FX1',
    label: 'FX 1',
    sub: 'Verb',
    description: 'Blue Mix Select key at upper-right; lights blue when active',
    idleClass:
      'bg-blue-950/80 border-blue-500/65 text-blue-100 hover:bg-blue-900/80 hover:border-blue-300',
    activeClass: 'bg-blue-500 text-white border-blue-300 shadow-[0_0_12px_rgba(59,130,246,0.5)]',
    bannerClass: 'bg-blue-500/20 border-blue-400 text-blue-100',
  },
];

export const SCREEN_TABS: readonly { id: SQ5Screen; label: string }[] = [
  { id: 'processing', label: 'Processing' },
  { id: 'routing', label: 'Routing' },
  { id: 'meters', label: 'Meters' },
  { id: 'fx', label: 'FX' },
  { id: 'scenes', label: 'Scenes' },
  { id: 'setup', label: 'Setup' },
  { id: 'io', label: 'I/O' },
];

export const SCREEN_KEYS: readonly ScreenKeySpec[] = [
  { id: 'processing', screen: 'processing', label: 'Processing', tint: 'teal' },
  { id: 'routing', screen: 'routing', label: 'Routing', tint: 'teal' },
  { id: 'meters', screen: 'meters', label: 'Meters', tint: 'default' },
  { id: 'fx', screen: 'fx', label: 'FX', tint: 'default' },
  { id: 'scenes', screen: 'scenes', label: 'Scenes', tint: 'default' },
  { id: 'setup', screen: 'setup', label: 'Setup', tint: 'default' },
  { id: 'utility', screen: 'setup', label: 'Utility', tint: 'default' },
  { id: 'io', screen: 'io', label: 'I/O', tint: 'default' },
];

export const DIRECT_OUT_TAPS: readonly SQ5DirectOutTap[] = [
  'Post-Preamp',
  'Post-HPF',
  'Post-Gate',
  'Post-EQ',
  'Post-Comp',
  'Post-Delay',
];

export const AUX_SOURCE_TAPS: readonly SQ5AuxSourceTap[] = [
  'Post-Preamp',
  'Post-EQ',
  'Post-Comp',
  'Post-Delay',
];

export const AUX_BUSES: readonly SQ5AuxBus[] = ['Aux1', 'Aux2', 'Aux3'];
export const OUTPUT_BUSES: readonly SQ5OutputBus[] = ['LR', 'Aux1', 'Aux2', 'Aux3'];

export const ANALOG_SOCKET_PAIRS: readonly string[] = [
  'Out 1-2',
  'Out 3-4',
  'Out 5-6',
  'Out 7-8',
  'Out 9-10',
  'Out 11-12',
  'TRS A / B',
];

export const USB_SOCKET_PAIRS: readonly string[] = Array.from({ length: 16 }, (_, idx) => {
  const start = idx * 2 + 1;
  return `USB ${start}-${start + 1}`;
});

export const GLOBAL_FILTER_KEYS: readonly {
  key: keyof SQ5GlobalFilters;
  label: string;
  detail: string;
}[] = [
  { key: 'preamps', label: 'Preamps', detail: 'Gain, Pad, +48V & Polarity' },
  { key: 'ioPatch', label: 'I/O Patch', detail: 'Input & Output Routing' },
  { key: 'network', label: 'Network', detail: 'IP, MixPad & SQ4You' },
  { key: 'mixConfig', label: 'Mix Config', detail: 'Aux / Group Allocation' },
  { key: 'auxSends', label: 'Aux Sends', detail: 'IEM & Stream Send Levels' },
];

export const PEQ_COLORS: Record<PEQBand['label'], string> = {
  LF: '#38bdf8',
  LM: '#34d399',
  HM: '#fbbf24',
  HF: '#f472b6',
};

export function isInputSource(val: string): val is SQ5InputSource {
  return val === 'Local' || val === 'SLink' || val === 'USB';
}

export function isOutputTarget(val: string): val is SQ5OutputTarget {
  return val === 'Local' || val === 'SLink' || val === 'USB';
}

export function isDirectOutTap(val: string): val is SQ5DirectOutTap {
  return (DIRECT_OUT_TAPS as readonly string[]).includes(val);
}

export function isAuxSourceTap(val: string): val is SQ5AuxSourceTap {
  return (AUX_SOURCE_TAPS as readonly string[]).includes(val);
}

export function classifyMissionTier(mission: SimulatorMission): MissionTier {
  if (mission.category === 'puzzle') return 'puzzle';
  if (mission.id.startsWith('lab-basic-')) return 'starter';
  if (mission.id.startsWith('lab-pro-')) return 'transition';
  return 'core';
}

export function buildGroupedMissions(missions: readonly SimulatorMission[]): GroupedMissions {
  const starter: GroupedMissionItem[] = [];
  const core: GroupedMissionItem[] = [];
  const transition: GroupedMissionItem[] = [];
  const puzzle: GroupedMissionItem[] = [];
  const byId: Record<string, GroupedMissionItem> = {};

  for (const mission of missions) {
    const tier = classifyMissionTier(mission);
    if (tier === 'starter') {
      const tierNumber = starter.length + 1;
      const item: GroupedMissionItem = {
        mission,
        tier,
        tierNumber,
        pillLabel: `Start ${tierNumber}`,
      };
      starter.push(item);
      byId[mission.id] = item;
    } else if (tier === 'core') {
      const tierNumber = core.length + 1;
      const item: GroupedMissionItem = {
        mission,
        tier,
        tierNumber,
        pillLabel: `Lab ${tierNumber}`,
      };
      core.push(item);
      byId[mission.id] = item;
    } else if (tier === 'transition') {
      const tierNumber = transition.length + 1;
      const item: GroupedMissionItem = {
        mission,
        tier,
        tierNumber,
        pillLabel: `Pro ${tierNumber}`,
      };
      transition.push(item);
      byId[mission.id] = item;
    } else {
      const tierNumber = puzzle.length + 1;
      const item: GroupedMissionItem = {
        mission,
        tier,
        tierNumber,
        pillLabel: `Diag ${tierNumber}`,
      };
      puzzle.push(item);
      byId[mission.id] = item;
    }
  }

  return { starter, core, transition, puzzle, byId };
}

export function formatDb(db: number): string {
  if (db <= -59) return '-∞';
  return db > 0 ? `+${db.toFixed(0)}` : `${db.toFixed(0)}`;
}

export function formatFreq(hz: number): string {
  return hz >= 1000 ? `${(hz / 1000).toFixed(hz % 1000 === 0 ? 0 : 1)}k` : `${hz}`;
}

export function formatCompThresholdDual(sqThresholdDb: number): string {
  const dbfs = sqThresholdDb - COMP_THRESHOLD_DBFS_OFFSET;
  const sqStr = sqThresholdDb > 0 ? `+${sqThresholdDb}` : `${sqThresholdDb}`;
  return `${sqStr} dB (${dbfs} dBFS)`;
}

export function formatGateThresholdDual(dbfs: number): string {
  const sq = Math.max(-72, Math.min(18, dbfs + COMP_THRESHOLD_DBFS_OFFSET));
  const sqStr = sq > 0 ? `+${sq}` : `${sq}`;
  return `${sqStr} dB (${dbfs} dBFS)`;
}

export function meterPercent(db: number): number {
  if (db <= -58) return 0;
  return Math.max(0, Math.min(100, ((db + 60) / 60) * 100));
}

export function meterColorClass(db: number): string {
  if (db >= -3) return 'bg-rose-500';
  if (db >= -6) return 'bg-orange-500';
  if (db >= -18) return 'bg-yellow-400';
  return 'bg-emerald-400';
}

export function chromaticLedClass(db: number): string {
  if (db <= -50) return 'bg-slate-800 border-slate-700';
  if (db >= -3) return 'bg-rose-500 border-rose-200 shadow-[0_0_7px_rgba(244,63,94,0.95)]';
  if (db >= -6) return 'bg-orange-500 border-orange-200 shadow-[0_0_7px_rgba(249,115,22,0.9)]';
  if (db >= -18) return 'bg-yellow-400 border-yellow-100 shadow-[0_0_6px_rgba(250,204,21,0.8)]';
  return 'bg-emerald-400 border-emerald-200 shadow-[0_0_5px_rgba(52,211,153,0.7)]';
}

export function logToFreq(pos: number, minHz: number, maxHz: number): number {
  const ratio = Math.max(0, Math.min(1, pos / 1000));
  const raw = minHz * Math.pow(maxHz / minHz, ratio);
  if (raw < 200) return Math.round(raw / 5) * 5;
  if (raw < 1000) return Math.round(raw / 10) * 10;
  if (raw < 5000) return Math.round(raw / 50) * 50;
  return Math.round(raw / 100) * 100;
}

export function freqToLog(hz: number, minHz: number, maxHz: number): number {
  const clamped = Math.max(minHz, Math.min(maxHz, hz));
  return Math.round((Math.log(clamped / minHz) / Math.log(maxHz / minHz)) * 1000);
}

export function getBusMeterDb(bus: SQ5MixBus, state: SQ5ConsoleState): number {
  if (bus !== 'LR' && state.auxMasters[bus].muted) return -60;

  let linearSum = 0;
  for (const id of state.channelOrder) {
    const ch = state.channels[id];
    if (ch.muted || isChannelMutedByGroup(ch, state)) continue;

    let contribDb: number;
    if (bus === 'LR') {
      const outDb = getChannelOutputMeterDb(ch, state);
      if (outDb <= -59) continue;
      contribDb = outDb;
    } else {
      const rawDb = getChannelMeterDb(ch, state);
      if (rawDb <= -59) continue;
      const sendDb = ch.sends[bus];
      if (sendDb <= -59) continue;
      const tap = bus === 'FX1' ? 'Post-Delay' : state.auxSourceTap[bus];
      let tapDb = rawDb;
      if (tap === 'Post-EQ') {
        const eqOffset = ch.peqOn
          ? ch.peqBands.reduce((sum, b) => sum + b.gainDb, 0) / ch.peqBands.length
          : 0;
        tapDb = Math.max(-60, Math.min(0, rawDb + eqOffset));
      } else if (tap === 'Post-Comp' || tap === 'Post-Delay') {
        const eqOffset = ch.peqOn
          ? ch.peqBands.reduce((sum, b) => sum + b.gainDb, 0) / ch.peqBands.length
          : 0;
        const gatedDb = ch.gateOn && rawDb < ch.gateThresholdDb ? rawDb - 24 : rawDb;
        const grDb = getChannelCompGrDb(ch, state);
        tapDb = Math.max(-60, Math.min(0, gatedDb + eqOffset - grDb));
      }
      if (tapDb <= -59) continue;
      const dcaDb = ch.dca !== null ? (state.dcaFaders[ch.dca] ?? 0) : 0;
      const isPre = ch.sendPreFader[bus];
      if (!isPre && (ch.faderDb <= -59 || dcaDb <= -59)) continue;
      const faderOffset = isPre ? 0 : ch.faderDb + dcaDb;
      contribDb = tapDb + faderOffset + sendDb;
    }
    linearSum += Math.pow(10, contribDb / 10);
  }

  if (linearSum <= 0) return -60;
  const masterFader = bus === 'LR' ? state.lrFaderDb : state.auxMasters[bus].faderDb;
  if (masterFader <= -59) return -60;
  const combinedDb = 10 * Math.log10(linearSum) + masterFader;
  return Math.max(-60, Math.min(0, Math.round(combinedDb * 10) / 10));
}

export function formatMutedByGroupLabel(group: number | null): string {
  if (group === null) return '';
  if (group === 1 || group === 2 || group === 3 || group === 4) {
    return `MG ${group} (${SQ5_MUTE_GROUP_LABELS[group]})`;
  }
  return `MG ${group}`;
}

export function isGuideTarget(
  activeGuide: MissionStepGuide | null,
  target: SimulatorGuideTarget,
  channelId?: string,
): boolean {
  if (!activeGuide || activeGuide.target !== target) return false;
  if (activeGuide.channelId !== undefined && channelId !== undefined) {
    return activeGuide.channelId === channelId;
  }
  return true;
}

export function isStripGuideTarget(target: SimulatorGuideTarget): boolean {
  return (
    target === 'channel-strip' ||
    target === 'strip-gain' ||
    target === 'strip-pad' ||
    target === 'strip-48v' ||
    target === 'strip-polarity' ||
    target === 'strip-hpf' ||
    target === 'strip-comp' ||
    target === 'strip-peq'
  );
}

export function guideRingClass(isTarget: boolean): string {
  if (!isTarget) return '';
  return 'relative ring-2 ring-cyan-300 ring-offset-1 ring-offset-[#0d121c] shadow-[0_0_18px_rgba(34,211,238,0.7)] z-20';
}

export function getScreenTabLabel(screen: SQ5Screen): string {
  return SCREEN_TABS.find((tab) => tab.id === screen)?.label ?? screen;
}

export function getMixButtonLabel(mix: SQ5MixBus): string {
  return MIX_BUTTONS.find((btn) => btn.id === mix)?.label ?? mix;
}
