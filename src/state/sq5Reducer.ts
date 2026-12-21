import type {
  PEQBand,
  SQ5AmmMode,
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
  SQ5SendBus,
  SQ5SoftKey,
  SQ5UsbMode,
} from '../types/domain';

export const SQ5_DCA_LABELS: Record<number, string> = {
  1: 'Vocals',
  2: 'Band',
  3: 'Drums',
  4: 'Speaking',
  5: 'Media',
  6: 'DCA 6',
  7: 'DCA 7',
  8: 'DCA 8',
};

export const SQ5_MUTE_GROUP_LABELS: Record<SQ5MuteGroupId, string> = {
  1: 'Rhythm',
  2: 'Vocals',
  3: 'Drums',
  4: 'Media',
};

export const DEFAULT_LAYER_CHANNELS: Record<SQ5Layer, string[]> = {
  A: ['ch1', 'ch2', 'ch3', 'ch4', 'ch5', 'ch6', 'ch7', 'ch8', 'ch9', 'ch10', 'ch11', 'ch12'],
  B: ['ch9', 'ch10', 'ch11', 'ch8', 'ch7', 'ch5', 'ch6'],
  C: ['ch1', 'ch2', 'ch3', 'ch4', 'ch12'],
  D: ['ch1', 'ch3', 'ch4', 'ch5', 'ch6', 'ch8', 'ch9', 'ch10', 'ch12'],
  E: ['ch3', 'ch4', 'ch5', 'ch6', 'ch7', 'ch8', 'ch9', 'ch10', 'ch11'],
  F: ['ch1', 'ch2', 'ch6', 'ch12'],
};

const COMP_THRESHOLD_DBFS_OFFSET = 18;

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

function getGainBounds(source: SQ5InputSource): [number, number] {
  if (source === 'USB') return [-24, 24];
  if (source === 'SLink') return [5, 60];
  return [0, 60];
}

function isActiveMuteGroup(group: number): group is SQ5MuteGroupId {
  return group === 1 || group === 2 || group === 3 || group === 4;
}

function defaultPeqBands(): PEQBand[] {
  return [
    { label: 'LF', freqHz: 100, gainDb: 0, q: 1.0 },
    { label: 'LM', freqHz: 400, gainDb: 0, q: 1.4 },
    { label: 'HM', freqHz: 2500, gainDb: 0, q: 1.4 },
    { label: 'HF', freqHz: 8000, gainDb: 0, q: 1.0 },
  ];
}

function makeChannel(
  partial: Pick<SQ5Channel, 'id' | 'number' | 'name' | 'color' | 'source' | 'socket'> &
    Partial<Omit<SQ5Channel, 'id' | 'number' | 'name' | 'color' | 'source' | 'socket'>>,
): SQ5Channel {
  return {
    gainDb: 20,
    pad20db: false,
    phantom48v: false,
    polarityInvert: false,
    delayMs: 0,
    ammAssigned: false,
    assignedToLR: true,
    hpfOn: false,
    hpfHz: 80,
    hpfSlopeDb: 12,
    gateOn: false,
    gateThresholdDb: -50,
    gateDepthDb: 24,
    gateAttackMs: 1,
    gateHoldMs: 50,
    gateReleaseMs: 150,
    compOn: false,
    compThresholdDb: 0,
    compRatio: 3,
    compMode: 'RMS',
    compKnee: 'Soft',
    compAttackMs: 10,
    compReleaseMs: 120,
    compMakeupDb: 0,
    peqOn: true,
    peqBands: defaultPeqBands(),
    muted: false,
    pafl: false,
    faderDb: 0,
    sends: {
      Aux1: -12,
      Aux2: -12,
      Aux3: -6,
      FX1: -60,
    },
    sendPreFader: {
      Aux1: true,
      Aux2: true,
      Aux3: false,
      FX1: false,
    },
    dca: null,
    muteGroup: null,
    ganged: false,
    stereoLinked: false,
    nominalInputDb: -38,
    ...partial,
  };
}

function buildDefaultChannels(): {
  channels: Record<string, SQ5Channel>;
  channelOrder: string[];
} {
  const channelList: SQ5Channel[] = [
    makeChannel({
      id: 'ch1',
      number: 1,
      name: 'Pastor Headset',
      color: 'cyan',
      source: 'Local',
      socket: 1,
      gainDb: 26,
      hpfOn: true,
      hpfHz: 120,
      compOn: true,
      compThresholdDb: -2,
      compRatio: 3.5,
      faderDb: 0,
      sends: { Aux1: -60, Aux2: -60, Aux3: 0, FX1: -60 },
      dca: 4,
      muteGroup: null,
      nominalInputDb: -44,
    }),
    makeChannel({
      id: 'ch2',
      number: 2,
      name: 'Handheld Mic',
      color: 'cyan',
      source: 'Local',
      socket: 2,
      gainDb: 24,
      hpfOn: true,
      hpfHz: 100,
      compOn: true,
      compThresholdDb: 0,
      compRatio: 3,
      muted: true,
      faderDb: -5,
      sends: { Aux1: -18, Aux2: -18, Aux3: -3, FX1: -60 },
      dca: 4,
      muteGroup: null,
      nominalInputDb: -42,
    }),
    makeChannel({
      id: 'ch3',
      number: 3,
      name: 'Lead Vocal',
      color: 'amber',
      source: 'SLink',
      socket: 1,
      gainDb: 28,
      hpfOn: true,
      hpfHz: 110,
      compOn: true,
      compThresholdDb: 0,
      compRatio: 4,
      faderDb: 0,
      sends: { Aux1: 0, Aux2: -6, Aux3: 0, FX1: -10 },
      dca: 1,
      muteGroup: 2,
      nominalInputDb: -44,
    }),
    makeChannel({
      id: 'ch4',
      number: 4,
      name: 'BGV 1',
      color: 'amber',
      source: 'SLink',
      socket: 2,
      gainDb: 26,
      hpfOn: true,
      hpfHz: 120,
      compOn: true,
      compThresholdDb: -2,
      compRatio: 3.5,
      faderDb: -4,
      sends: { Aux1: -6, Aux2: -8, Aux3: -4, FX1: -12 },
      dca: 1,
      muteGroup: 2,
      nominalInputDb: -44,
    }),
    makeChannel({
      id: 'ch5',
      number: 5,
      name: 'Acoustic DI',
      color: 'emerald',
      source: 'SLink',
      socket: 3,
      gainDb: 18,
      phantom48v: true,
      requiresPhantom48v: true,
      hpfOn: true,
      hpfHz: 90,
      compOn: true,
      compThresholdDb: -2,
      compRatio: 3,
      faderDb: -2,
      sends: { Aux1: -4, Aux2: -6, Aux3: -3, FX1: -18 },
      dca: 2,
      muteGroup: 1,
      nominalInputDb: -36,
    }),
    makeChannel({
      id: 'ch6',
      number: 6,
      name: 'Keys Stereo',
      color: 'violet',
      source: 'SLink',
      socket: 4,
      gainDb: 14,
      phantom48v: false,
      hpfOn: true,
      hpfHz: 50,
      faderDb: -3,
      sends: { Aux1: -6, Aux2: -4, Aux3: -3, FX1: -24 },
      dca: 2,
      muteGroup: null,
      stereoLinked: true,
      nominalInputDb: -32,
    }),
    makeChannel({
      id: 'ch7',
      number: 7,
      name: 'Electric Guitar',
      color: 'emerald',
      source: 'SLink',
      socket: 5,
      gainDb: 16,
      hpfOn: true,
      hpfHz: 90,
      faderDb: -5,
      sends: { Aux1: -10, Aux2: -4, Aux3: -5, FX1: -60 },
      dca: 2,
      muteGroup: 1,
      nominalInputDb: -34,
    }),
    makeChannel({
      id: 'ch8',
      number: 8,
      name: 'Bass DI',
      color: 'emerald',
      source: 'SLink',
      socket: 6,
      gainDb: 18,
      phantom48v: true,
      requiresPhantom48v: true,
      hpfOn: true,
      hpfHz: 40,
      compOn: true,
      compThresholdDb: -2,
      compRatio: 4,
      faderDb: -2,
      sends: { Aux1: -8, Aux2: -2, Aux3: -2, FX1: -60 },
      dca: 2,
      muteGroup: 1,
      nominalInputDb: -34,
    }),
    makeChannel({
      id: 'ch9',
      number: 9,
      name: 'Kick',
      color: 'rose',
      source: 'SLink',
      socket: 7,
      gainDb: 22,
      gateOn: true,
      gateThresholdDb: -35,
      compOn: true,
      compThresholdDb: -2,
      compRatio: 4,
      faderDb: -2,
      sends: { Aux1: -12, Aux2: -4, Aux3: -2, FX1: -60 },
      dca: 3,
      muteGroup: 3,
      nominalInputDb: -38,
    }),
    makeChannel({
      id: 'ch10',
      number: 10,
      name: 'Snare',
      color: 'rose',
      source: 'SLink',
      socket: 8,
      gainDb: 20,
      hpfOn: true,
      hpfHz: 80,
      gateOn: true,
      gateThresholdDb: -40,
      compOn: true,
      compThresholdDb: 0,
      compRatio: 3.5,
      faderDb: -4,
      sends: { Aux1: -14, Aux2: -6, Aux3: -4, FX1: -20 },
      dca: 3,
      muteGroup: 3,
      nominalInputDb: -36,
    }),
    makeChannel({
      id: 'ch11',
      number: 11,
      name: 'Overheads',
      color: 'rose',
      source: 'SLink',
      socket: 9,
      gainDb: 24,
      phantom48v: true,
      requiresPhantom48v: true,
      hpfOn: true,
      hpfHz: 200,
      faderDb: -8,
      sends: { Aux1: -18, Aux2: -10, Aux3: -6, FX1: -60 },
      dca: 3,
      muteGroup: 3,
      nominalInputDb: -42,
    }),
    makeChannel({
      id: 'ch12',
      number: 12,
      name: 'Media PC',
      color: 'slate',
      source: 'Local',
      socket: 15,
      gainDb: 10,
      faderDb: -6,
      sends: { Aux1: -60, Aux2: -60, Aux3: -3, FX1: -60 },
      dca: 5,
      muteGroup: 4,
      nominalInputDb: -28,
    }),
  ];

  const channels: Record<string, SQ5Channel> = {};
  const channelOrder: string[] = [];
  for (const ch of channelList) {
    channels[ch.id] = ch;
    channelOrder.push(ch.id);
  }
  return { channels, channelOrder };
}

const BASELINE_CHANNELS = buildDefaultChannels().channels;

export const BASELINE_CHANNEL_PATCH: Record<string, { source: SQ5InputSource; socket: number }> =
  Object.fromEntries(
    Object.entries(BASELINE_CHANNELS).map(([id, ch]) => [
      id,
      { source: ch.source, socket: ch.socket },
    ]),
  );

function cloneLayerChannels(): Record<SQ5Layer, string[]> {
  return {
    A: [...DEFAULT_LAYER_CHANNELS.A],
    B: [...DEFAULT_LAYER_CHANNELS.B],
    C: [...DEFAULT_LAYER_CHANNELS.C],
    D: [...DEFAULT_LAYER_CHANNELS.D],
    E: [...DEFAULT_LAYER_CHANNELS.E],
    F: [...DEFAULT_LAYER_CHANNELS.F],
  };
}

export function createInitialSQ5State(): SQ5ConsoleState {
  const { channels, channelOrder } = buildDefaultChannels();

  return {
    activeScreen: 'processing',
    activeLayer: 'A',
    activeMix: 'LR',
    selectedChannelId: 'ch1',
    channels,
    channelOrder,
    layerChannels: cloneLayerChannels(),
    muteGroups: { 1: false, 2: false, 3: false, 4: false },
    activeScene: 1,
    scenes: [
      {
        id: 1,
        name: 'Sunday Worship',
        description: 'Full band + worship vocals active; Pastor live; backup handheld muted.',
      },
      {
        id: 2,
        name: 'Sermon / Teaching',
        description:
          'Pastor live; Rhythm, Vocals, and Drums muted (Keys available). Unprotected scenes can overwrite Pastor gain/mute and Aux 1!',
      },
      {
        id: 3,
        name: 'Prayer & Ministry',
        description:
          'Rhythm, Vocals, and Drums muted; unprotected recall mutes Pastor & Keys pad unless safed!',
      },
      {
        id: 4,
        name: 'Virtual Soundcheck (Off-Service)',
        description:
          'Off-service only: patches USB inputs 1–12 for multitrack rehearsal (global USB Mode must be set to USB-B in Setup > Audio > USB).',
      },
    ],
    lrFaderDb: 0,
    dcaFaders: { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0, 6: 0, 7: 0, 8: 0 },
    auxMasters: {
      Aux1: { name: 'WL IEM', faderDb: 0, muted: false, color: '#00b4d8' },
      Aux2: { name: 'Band IEM', faderDb: 0, muted: false, color: '#10b981' },
      Aux3: { name: 'Livestream', faderDb: 0, muted: false, color: '#f59e0b' },
      FX1: { name: 'Vocal Plate', faderDb: -4, muted: false, color: '#a855f7' },
    },
    auxSourceTap: {
      Aux1: 'Post-EQ',
      Aux2: 'Post-EQ',
      Aux3: 'Post-Delay',
    },
    directOutTap: 'Post-Preamp',
    outputPatches: {
      LR: { busId: 'LR', label: 'Main LR PA', target: 'SLink', socketPair: 'Out 7-8' },
      Aux1: { busId: 'Aux1', label: 'Aux 1 (WL IEM)', target: 'SLink', socketPair: 'Out 1-2' },
      Aux2: { busId: 'Aux2', label: 'Aux 2 (Band IEM)', target: 'SLink', socketPair: 'Out 3-4' },
      Aux3: { busId: 'Aux3', label: 'Aux 3 (Livestream)', target: 'USB', socketPair: 'USB 1-2' },
    },
    ammEnabled: false,
    ammMode: '2x24',
    ammFollowFader: true,
    usbMode: 'USB-B',
    globalFilters: {
      preamps: false,
      ioPatch: false,
      network: true,
      mixConfig: false,
      auxSends: false,
    },
    channelSafes: [],
    busConfig: {
      auxCount: 8,
      groupCount: 4,
    },
    sq4YouEnabled: true,
    softKeys: [
      { id: 1, label: 'Tap Tempo', action: 'tap-tempo', active: false },
      { id: 2, label: 'Rhythm Mute', action: 'mute-group-1', active: false },
      { id: 3, label: 'Vox Mute', action: 'mute-group-2', active: false },
      { id: 4, label: 'Drums Mute', action: 'mute-group-3', active: false },
      { id: 5, label: 'Talkback', action: 'talkback', active: false },
      { id: 6, label: 'SQ-Drive Rec', action: 'sq-drive-rec', active: false },
      { id: 7, label: 'Next Service Scene', action: 'scene-next', active: false },
      { id: 8, label: 'Media Mute', action: 'mute-group-4', active: false },
    ],
    tapTempoBpm: 120,
    tapTempoLastMs: null,
    fxDecaySec: 2.2,
    fxPreDelayMs: 25,
    sqDriveRecording: false,
    talkbackActive: false,
  };
}

export type SQ5Action =
  | { type: 'SELECT_CHANNEL'; channelId: string }
  | { type: 'SET_SCREEN'; screen: SQ5Screen }
  | { type: 'SET_LAYER'; layer: SQ5Layer }
  | { type: 'SET_MIX'; mix: SQ5MixBus }
  | { type: 'SET_FADER'; channelId: string; faderDb: number }
  | { type: 'SET_LR_FADER'; faderDb: number }
  | { type: 'SET_SEND'; channelId: string; bus: SQ5SendBus; levelDb: number }
  | { type: 'TOGGLE_SEND_PRE_FADER'; channelId: string; bus: SQ5SendBus }
  | { type: 'SET_AUX_SOURCE_TAP'; bus: SQ5AuxBus; tap: SQ5AuxSourceTap }
  | { type: 'TOGGLE_MUTE'; channelId: string }
  | { type: 'TOGGLE_PAFL'; channelId: string }
  | { type: 'SET_GAIN'; channelId: string; gainDb: number }
  | { type: 'TOGGLE_PAD_20DB'; channelId: string }
  | { type: 'TOGGLE_48V'; channelId: string }
  | { type: 'TOGGLE_POLARITY'; channelId: string }
  | { type: 'SET_DELAY_MS'; channelId: string; delayMs: number }
  | { type: 'SET_DIRECT_OUT_TAP'; tap: SQ5DirectOutTap }
  | { type: 'TOGGLE_AMM_CHANNEL'; channelId: string }
  | { type: 'TOGGLE_AMM_MASTER' }
  | { type: 'SET_AMM_MODE'; mode: SQ5AmmMode }
  | { type: 'TOGGLE_AMM_FOLLOW_FADER' }
  | { type: 'SET_USB_MODE'; mode: SQ5UsbMode }
  | { type: 'TOGGLE_ASSIGN_LR'; channelId: string }
  | { type: 'PATCH_OUTPUT'; busId: SQ5OutputBus; target: SQ5OutputTarget; socketPair: string }
  | { type: 'TOGGLE_GLOBAL_FILTER'; key: keyof SQ5GlobalFilters }
  | { type: 'TOGGLE_CHANNEL_SAFE'; channelId: string }
  | { type: 'SET_BUS_CONFIG'; auxCount: number }
  | { type: 'TOGGLE_SQ4YOU' }
  | { type: 'TRIGGER_SOFTKEY'; softKeyId: number; timestampMs?: number }
  | { type: 'SET_FX_PARAMS'; decaySec?: number; preDelayMs?: number }
  | { type: 'TOGGLE_HPF'; channelId: string }
  | { type: 'SET_HPF_HZ'; channelId: string; hpfHz: number }
  | { type: 'SET_HPF_SLOPE'; channelId: string; slopeDb: SQ5HpfSlopeDb }
  | { type: 'TOGGLE_GATE'; channelId: string }
  | { type: 'SET_GATE_THRESHOLD'; channelId: string; thresholdDb: number }
  | {
      type: 'SET_GATE_PARAMS';
      channelId: string;
      patch: Partial<
        Pick<
          SQ5Channel,
          'gateThresholdDb' | 'gateDepthDb' | 'gateAttackMs' | 'gateHoldMs' | 'gateReleaseMs'
        >
      >;
    }
  | { type: 'TOGGLE_COMP'; channelId: string }
  | { type: 'SET_COMP_THRESHOLD'; channelId: string; thresholdDb: number }
  | { type: 'SET_COMP_RATIO'; channelId: string; ratio: number }
  | {
      type: 'SET_COMP_PARAMS';
      channelId: string;
      patch: Partial<
        Pick<
          SQ5Channel,
          | 'compThresholdDb'
          | 'compRatio'
          | 'compMode'
          | 'compKnee'
          | 'compAttackMs'
          | 'compReleaseMs'
          | 'compMakeupDb'
        >
      >;
    }
  | { type: 'TOGGLE_PEQ'; channelId: string }
  | {
      type: 'SET_PEQ_BAND';
      channelId: string;
      bandLabel: PEQBand['label'];
      patch: Partial<Omit<PEQBand, 'label'>>;
    }
  | { type: 'PATCH_CHANNEL'; channelId: string; source: SQ5InputSource; socket: number }
  | { type: 'PATCH_ALL_SLINK' }
  | { type: 'PATCH_ALL_USB' }
  | { type: 'RESTORE_SUNDAY_LIVE_PATCH' }
  | { type: 'SET_DCA'; channelId: string; dca: number | null }
  | { type: 'SET_DCA_FADER'; dca: number; faderDb: number }
  | { type: 'SET_MUTE_GROUP'; channelId: string; muteGroup: number | null }
  | { type: 'TOGGLE_GANGED'; channelId: string }
  | { type: 'TOGGLE_STEREO_LINKED'; channelId: string }
  | { type: 'TOGGLE_MUTE_GROUP_MASTER'; group: SQ5MuteGroupId }
  | { type: 'RECALL_SCENE'; sceneId: number }
  | { type: 'SET_AUX_MASTER_FADER'; bus: SQ5SendBus; faderDb: number }
  | { type: 'TOGGLE_AUX_MASTER_MUTE'; bus: SQ5SendBus }
  | { type: 'RESET_CONSOLE' }
  | { type: 'LOAD_STATE'; state: SQ5ConsoleState };

function updateChannel(
  state: SQ5ConsoleState,
  channelId: string,
  updater: (ch: SQ5Channel) => SQ5Channel,
): SQ5ConsoleState {
  const existing = state.channels[channelId];
  if (!existing) return state;
  return {
    ...state,
    channels: {
      ...state.channels,
      [channelId]: updater(existing),
    },
  };
}

function syncSoftKeys(
  softKeys: SQ5SoftKey[],
  muteGroups: SQ5ConsoleState['muteGroups'],
  talkbackActive: boolean,
  sqDriveRecording: boolean,
): SQ5SoftKey[] {
  return softKeys.map((sk) => {
    switch (sk.action) {
      case 'mute-group-1':
        return { ...sk, active: muteGroups[1] };
      case 'mute-group-2':
        return { ...sk, active: muteGroups[2] };
      case 'mute-group-3':
        return { ...sk, active: muteGroups[3] };
      case 'mute-group-4':
        return { ...sk, active: muteGroups[4] };
      case 'talkback':
        return { ...sk, active: talkbackActive };
      case 'sq-drive-rec':
        return { ...sk, active: sqDriveRecording };
      case 'tap-tempo':
      case 'scene-next':
        return sk;
      default: {
        const _exhaustive: never = sk.action;
        return _exhaustive;
      }
    }
  });
}

function setChannelMutedIfUnsafe(
  channels: Record<string, SQ5Channel>,
  safeSet: Set<string>,
  channelId: string,
  muted: boolean,
): void {
  if (safeSet.has(channelId) || !channels[channelId]) return;
  channels[channelId] = { ...channels[channelId], muted };
}

function recallScene(state: SQ5ConsoleState, sceneId: number): SQ5ConsoleState {
  if (!state.scenes.some((s) => s.id === sceneId)) return state;

  const safeSet = new Set(state.channelSafes);
  const nextChannels: Record<string, SQ5Channel> = {};

  for (const id of state.channelOrder) {
    const ch = state.channels[id];
    const baseline = BASELINE_CHANNELS[id];

    if (safeSet.has(id) || !baseline) {
      nextChannels[id] = { ...ch };
      continue;
    }

    let updated: SQ5Channel = { ...ch };

    if (!state.globalFilters.preamps) {
      updated = {
        ...updated,
        gainDb: baseline.gainDb,
        pad20db: baseline.pad20db,
        phantom48v: baseline.phantom48v,
        polarityInvert: baseline.polarityInvert,
      };
    }

    if (!state.globalFilters.auxSends) {
      updated = {
        ...updated,
        sends: { ...baseline.sends },
        sendPreFader: { ...baseline.sendPreFader },
      };
    }

    nextChannels[id] = updated;
  }

  let nextMuteGroups: Record<SQ5MuteGroupId, boolean> = { ...state.muteGroups };
  const nextBusConfig = state.globalFilters.mixConfig
    ? state.busConfig
    : { auxCount: 8, groupCount: 4 };
  const nextSq4YouEnabled = state.globalFilters.network ? state.sq4YouEnabled : true;

  if (sceneId === 1) {
    nextMuteGroups = { 1: false, 2: false, 3: false, 4: false };
    if (!state.globalFilters.ioPatch) {
      for (const id of state.channelOrder) {
        if (safeSet.has(id)) continue;
        const patch = BASELINE_CHANNEL_PATCH[id];
        if (patch) {
          nextChannels[id] = {
            ...nextChannels[id],
            source: patch.source,
            socket: patch.socket,
          };
        }
      }
    }
    for (const id of state.channelOrder) {
      const baseline = BASELINE_CHANNELS[id];
      if (baseline) {
        setChannelMutedIfUnsafe(nextChannels, safeSet, id, baseline.muted);
      }
    }
    setChannelMutedIfUnsafe(nextChannels, safeSet, 'ch1', false);
    setChannelMutedIfUnsafe(nextChannels, safeSet, 'ch2', true);
  } else if (sceneId === 2) {
    nextMuteGroups = { 1: true, 2: true, 3: true, 4: false };
    if (!safeSet.has('ch1') && nextChannels.ch1) {
      nextChannels.ch1 = {
        ...nextChannels.ch1,
        muted: true,
        ...(!state.globalFilters.preamps ? { gainDb: 10 } : {}),
      };
    }
    if (!safeSet.has('ch3') && !state.globalFilters.auxSends && nextChannels.ch3) {
      nextChannels.ch3 = {
        ...nextChannels.ch3,
        sends: { ...nextChannels.ch3.sends, Aux1: -28 },
      };
    }
    setChannelMutedIfUnsafe(nextChannels, safeSet, 'ch2', true);
  } else if (sceneId === 3) {
    nextMuteGroups = { 1: true, 2: true, 3: true, 4: false };
    setChannelMutedIfUnsafe(nextChannels, safeSet, 'ch1', true);
    setChannelMutedIfUnsafe(nextChannels, safeSet, 'ch2', false);
    setChannelMutedIfUnsafe(nextChannels, safeSet, 'ch6', true);
  } else if (sceneId === 4) {
    if (!state.globalFilters.ioPatch) {
      for (const id of state.channelOrder) {
        if (safeSet.has(id)) continue;
        const ch = nextChannels[id];
        nextChannels[id] = { ...ch, source: 'USB', socket: ch.number };
      }
    }
    nextMuteGroups = { 1: false, 2: false, 3: false, 4: false };
  }

  return {
    ...state,
    activeScene: sceneId,
    busConfig: nextBusConfig,
    sq4YouEnabled: nextSq4YouEnabled,
    channels: nextChannels,
    muteGroups: nextMuteGroups,
    softKeys: syncSoftKeys(
      state.softKeys,
      nextMuteGroups,
      state.talkbackActive,
      state.sqDriveRecording,
    ),
  };
}

function toggleMuteGroupMaster(state: SQ5ConsoleState, group: SQ5MuteGroupId): SQ5ConsoleState {
  const nextMuteGroups: Record<SQ5MuteGroupId, boolean> = {
    ...state.muteGroups,
    [group]: !state.muteGroups[group],
  };
  return {
    ...state,
    muteGroups: nextMuteGroups,
    softKeys: syncSoftKeys(
      state.softKeys,
      nextMuteGroups,
      state.talkbackActive,
      state.sqDriveRecording,
    ),
  };
}

export function sq5Reducer(state: SQ5ConsoleState, action: SQ5Action): SQ5ConsoleState {
  switch (action.type) {
    case 'SELECT_CHANNEL':
      if (!state.channels[action.channelId]) return state;
      return { ...state, selectedChannelId: action.channelId };

    case 'SET_SCREEN':
      return { ...state, activeScreen: action.screen };

    case 'SET_LAYER':
      return { ...state, activeLayer: action.layer };

    case 'SET_MIX':
      return { ...state, activeMix: action.mix };

    case 'SET_FADER':
      return updateChannel(state, action.channelId, (ch) => ({
        ...ch,
        faderDb: clamp(action.faderDb, -60, 10),
      }));

    case 'SET_LR_FADER':
      return { ...state, lrFaderDb: clamp(action.faderDb, -60, 10) };

    case 'SET_SEND':
      return updateChannel(state, action.channelId, (ch) => ({
        ...ch,
        sends: {
          ...ch.sends,
          [action.bus]: clamp(action.levelDb, -60, 10),
        },
      }));

    case 'TOGGLE_SEND_PRE_FADER':
      return updateChannel(state, action.channelId, (ch) => ({
        ...ch,
        sendPreFader: {
          ...ch.sendPreFader,
          [action.bus]: !ch.sendPreFader[action.bus],
        },
      }));

    case 'SET_AUX_SOURCE_TAP':
      return {
        ...state,
        auxSourceTap: {
          ...state.auxSourceTap,
          [action.bus]: action.tap,
        },
      };

    case 'TOGGLE_MUTE':
      return updateChannel(state, action.channelId, (ch) => ({
        ...ch,
        muted: !ch.muted,
      }));

    case 'TOGGLE_PAFL': {
      const target = state.channels[action.channelId];
      if (!target) return state;
      const nextPafl = !target.pafl;
      const nextChannels: Record<string, SQ5Channel> = {};
      for (const id of state.channelOrder) {
        const ch = state.channels[id];
        nextChannels[id] = {
          ...ch,
          pafl: id === action.channelId ? nextPafl : false,
        };
      }
      return { ...state, channels: nextChannels };
    }

    case 'SET_GAIN':
      return updateChannel(state, action.channelId, (ch) => {
        const [min, max] = getGainBounds(ch.source);
        return {
          ...ch,
          gainDb: clamp(action.gainDb, min, max),
        };
      });

    case 'TOGGLE_PAD_20DB':
      return updateChannel(state, action.channelId, (ch) => ({
        ...ch,
        pad20db: !ch.pad20db,
      }));

    case 'TOGGLE_48V':
      return updateChannel(state, action.channelId, (ch) => ({
        ...ch,
        phantom48v: !ch.phantom48v,
      }));

    case 'TOGGLE_POLARITY':
      return updateChannel(state, action.channelId, (ch) => ({
        ...ch,
        polarityInvert: !ch.polarityInvert,
      }));

    case 'SET_DELAY_MS':
      return updateChannel(state, action.channelId, (ch) => ({
        ...ch,
        delayMs: Math.round(clamp(action.delayMs, 0, 50) * 10) / 10,
      }));

    case 'SET_DIRECT_OUT_TAP':
      return {
        ...state,
        directOutTap: action.tap,
      };

    case 'TOGGLE_AMM_CHANNEL':
      return updateChannel(state, action.channelId, (ch) => ({
        ...ch,
        ammAssigned: !ch.ammAssigned,
      }));

    case 'TOGGLE_AMM_MASTER':
      return {
        ...state,
        ammEnabled: !state.ammEnabled,
      };

    case 'SET_AMM_MODE':
      return {
        ...state,
        ammMode: action.mode,
      };

    case 'TOGGLE_AMM_FOLLOW_FADER':
      return {
        ...state,
        ammFollowFader: !state.ammFollowFader,
      };

    case 'SET_USB_MODE':
      return {
        ...state,
        usbMode: action.mode,
      };

    case 'TOGGLE_ASSIGN_LR':
      return updateChannel(state, action.channelId, (ch) => ({
        ...ch,
        assignedToLR: !ch.assignedToLR,
      }));

    case 'PATCH_OUTPUT':
      return {
        ...state,
        outputPatches: {
          ...state.outputPatches,
          [action.busId]: {
            ...state.outputPatches[action.busId],
            target: action.target,
            socketPair: action.socketPair,
          },
        },
      };

    case 'TOGGLE_GLOBAL_FILTER':
      return {
        ...state,
        globalFilters: {
          ...state.globalFilters,
          [action.key]: !state.globalFilters[action.key],
        },
      };

    case 'TOGGLE_CHANNEL_SAFE': {
      if (!state.channels[action.channelId]) return state;
      const exists = state.channelSafes.includes(action.channelId);
      return {
        ...state,
        channelSafes: exists
          ? state.channelSafes.filter((id) => id !== action.channelId)
          : [...state.channelSafes, action.channelId],
      };
    }

    case 'SET_BUS_CONFIG': {
      const auxCount = clamp(Math.round(action.auxCount), 0, 12);
      return {
        ...state,
        busConfig: {
          auxCount,
          groupCount: 12 - auxCount,
        },
      };
    }

    case 'TOGGLE_SQ4YOU':
      return {
        ...state,
        sq4YouEnabled: !state.sq4YouEnabled,
      };

    case 'TRIGGER_SOFTKEY': {
      const targetKey = state.softKeys.find((sk) => sk.id === action.softKeyId);
      if (!targetKey) return state;

      switch (targetKey.action) {
        case 'tap-tempo': {
          const nowMs = action.timestampMs ?? Date.now();
          let nextBpm = state.tapTempoBpm;
          if (state.tapTempoLastMs !== null) {
            const deltaMs = nowMs - state.tapTempoLastMs;
            if (deltaMs >= 200 && deltaMs <= 2000) {
              nextBpm = clamp(Math.round(60000 / deltaMs), 60, 180);
            }
          }
          return {
            ...state,
            tapTempoBpm: nextBpm,
            tapTempoLastMs: nowMs,
            softKeys: state.softKeys.map((sk) =>
              sk.id === action.softKeyId ? { ...sk, active: !sk.active } : sk,
            ),
          };
        }
        case 'mute-group-1':
          return toggleMuteGroupMaster(state, 1);
        case 'mute-group-2':
          return toggleMuteGroupMaster(state, 2);
        case 'mute-group-3':
          return toggleMuteGroupMaster(state, 3);
        case 'mute-group-4':
          return toggleMuteGroupMaster(state, 4);
        case 'talkback': {
          const nextTalkback = !state.talkbackActive;
          return {
            ...state,
            talkbackActive: nextTalkback,
            softKeys: syncSoftKeys(
              state.softKeys,
              state.muteGroups,
              nextTalkback,
              state.sqDriveRecording,
            ),
          };
        }
        case 'sq-drive-rec': {
          const nextRecording = !state.sqDriveRecording;
          return {
            ...state,
            sqDriveRecording: nextRecording,
            softKeys: syncSoftKeys(
              state.softKeys,
              state.muteGroups,
              state.talkbackActive,
              nextRecording,
            ),
          };
        }
        case 'scene-next': {
          const serviceSceneIds = [1, 2, 3].filter((id) => state.scenes.some((s) => s.id === id));
          if (serviceSceneIds.length === 0) return state;
          const currentIndex = serviceSceneIds.indexOf(state.activeScene);
          const nextSceneId =
            currentIndex === -1
              ? serviceSceneIds[0]
              : serviceSceneIds[(currentIndex + 1) % serviceSceneIds.length];
          return recallScene(state, nextSceneId);
        }
        default: {
          const _exhaustive: never = targetKey.action;
          return _exhaustive;
        }
      }
    }

    case 'SET_FX_PARAMS':
      return {
        ...state,
        fxDecaySec:
          action.decaySec !== undefined
            ? Math.round(clamp(action.decaySec, 0.2, 10) * 10) / 10
            : state.fxDecaySec,
        fxPreDelayMs:
          action.preDelayMs !== undefined
            ? Math.round(clamp(action.preDelayMs, 0, 250))
            : state.fxPreDelayMs,
      };

    case 'TOGGLE_HPF':
      return updateChannel(state, action.channelId, (ch) => ({
        ...ch,
        hpfOn: !ch.hpfOn,
      }));

    case 'SET_HPF_HZ':
      return updateChannel(state, action.channelId, (ch) => ({
        ...ch,
        hpfHz: clamp(Math.round(action.hpfHz), 20, 2000),
      }));

    case 'SET_HPF_SLOPE':
      return updateChannel(state, action.channelId, (ch) => ({
        ...ch,
        hpfSlopeDb: action.slopeDb,
      }));

    case 'TOGGLE_GATE':
      return updateChannel(state, action.channelId, (ch) => ({
        ...ch,
        gateOn: !ch.gateOn,
      }));

    case 'SET_GATE_THRESHOLD':
      return updateChannel(state, action.channelId, (ch) => ({
        ...ch,
        gateThresholdDb: clamp(action.thresholdDb, -90, 0),
      }));

    case 'SET_GATE_PARAMS':
      return updateChannel(state, action.channelId, (ch) => ({
        ...ch,
        gateThresholdDb:
          action.patch.gateThresholdDb !== undefined
            ? clamp(action.patch.gateThresholdDb, -90, 0)
            : ch.gateThresholdDb,
        gateDepthDb:
          action.patch.gateDepthDb !== undefined
            ? clamp(action.patch.gateDepthDb, 0, 60)
            : ch.gateDepthDb,
        gateAttackMs:
          action.patch.gateAttackMs !== undefined
            ? clamp(action.patch.gateAttackMs, 0.05, 200)
            : ch.gateAttackMs,
        gateHoldMs:
          action.patch.gateHoldMs !== undefined
            ? clamp(action.patch.gateHoldMs, 1, 2000)
            : ch.gateHoldMs,
        gateReleaseMs:
          action.patch.gateReleaseMs !== undefined
            ? clamp(action.patch.gateReleaseMs, 10, 4000)
            : ch.gateReleaseMs,
      }));

    case 'TOGGLE_COMP':
      return updateChannel(state, action.channelId, (ch) => ({
        ...ch,
        compOn: !ch.compOn,
      }));

    case 'SET_COMP_THRESHOLD':
      return updateChannel(state, action.channelId, (ch) => ({
        ...ch,
        compThresholdDb: clamp(action.thresholdDb, -46, 18),
      }));

    case 'SET_COMP_RATIO':
      return updateChannel(state, action.channelId, (ch) => ({
        ...ch,
        compRatio: clamp(action.ratio, 1, 20),
      }));

    case 'SET_COMP_PARAMS':
      return updateChannel(state, action.channelId, (ch) => ({
        ...ch,
        compThresholdDb:
          action.patch.compThresholdDb !== undefined
            ? clamp(action.patch.compThresholdDb, -46, 18)
            : ch.compThresholdDb,
        compRatio:
          action.patch.compRatio !== undefined
            ? clamp(action.patch.compRatio, 1, 20)
            : ch.compRatio,
        compMode: action.patch.compMode !== undefined ? action.patch.compMode : ch.compMode,
        compKnee: action.patch.compKnee !== undefined ? action.patch.compKnee : ch.compKnee,
        compAttackMs:
          action.patch.compAttackMs !== undefined
            ? clamp(action.patch.compAttackMs, 0.3, 300)
            : ch.compAttackMs,
        compReleaseMs:
          action.patch.compReleaseMs !== undefined
            ? clamp(action.patch.compReleaseMs, 10, 2000)
            : ch.compReleaseMs,
        compMakeupDb:
          action.patch.compMakeupDb !== undefined
            ? clamp(action.patch.compMakeupDb, 0, 18)
            : ch.compMakeupDb,
      }));

    case 'TOGGLE_PEQ':
      return updateChannel(state, action.channelId, (ch) => ({
        ...ch,
        peqOn: !ch.peqOn,
      }));

    case 'SET_PEQ_BAND':
      return updateChannel(state, action.channelId, (ch) => ({
        ...ch,
        peqBands: ch.peqBands.map((band) =>
          band.label === action.bandLabel
            ? {
                ...band,
                freqHz:
                  action.patch.freqHz !== undefined
                    ? clamp(Math.round(action.patch.freqHz), 20, 20000)
                    : band.freqHz,
                gainDb:
                  action.patch.gainDb !== undefined
                    ? clamp(action.patch.gainDb, -15, 15)
                    : band.gainDb,
                q:
                  action.patch.q !== undefined
                    ? clamp(action.patch.q, 0.3, 10)
                    : band.q,
              }
            : band,
        ),
      }));

    case 'PATCH_CHANNEL':
      return updateChannel(state, action.channelId, (ch) => {
        const [min, max] = getGainBounds(action.source);
        return {
          ...ch,
          source: action.source,
          socket: clamp(Math.round(action.socket), 1, 32),
          pad20db: action.source === 'USB' ? false : ch.pad20db,
          gainDb: clamp(ch.gainDb, min, max),
        };
      });

    case 'PATCH_ALL_SLINK': {
      const nextChannels: Record<string, SQ5Channel> = {};
      for (const id of state.channelOrder) {
        const ch = state.channels[id];
        nextChannels[id] = {
          ...ch,
          source: 'SLink',
          socket: ch.number,
        };
      }
      return { ...state, channels: nextChannels };
    }

    case 'PATCH_ALL_USB': {
      const nextChannels: Record<string, SQ5Channel> = {};
      for (const id of state.channelOrder) {
        const ch = state.channels[id];
        nextChannels[id] = {
          ...ch,
          source: 'USB',
          socket: ch.number,
        };
      }
      return { ...state, channels: nextChannels };
    }

    case 'RESTORE_SUNDAY_LIVE_PATCH': {
      const nextChannels: Record<string, SQ5Channel> = {};
      for (const id of state.channelOrder) {
        const ch = state.channels[id];
        const patch = BASELINE_CHANNEL_PATCH[id];
        nextChannels[id] = patch ? { ...ch, source: patch.source, socket: patch.socket } : ch;
      }
      return { ...state, channels: nextChannels };
    }

    case 'SET_DCA':
      return updateChannel(state, action.channelId, (ch) => ({
        ...ch,
        dca: action.dca === null ? null : clamp(Math.round(action.dca), 1, 8),
      }));

    case 'SET_DCA_FADER': {
      const dca = clamp(Math.round(action.dca), 1, 8);
      return {
        ...state,
        dcaFaders: {
          ...state.dcaFaders,
          [dca]: clamp(action.faderDb, -60, 10),
        },
      };
    }

    case 'SET_MUTE_GROUP':
      return updateChannel(state, action.channelId, (ch) => ({
        ...ch,
        muteGroup:
          action.muteGroup === null ? null : clamp(Math.round(action.muteGroup), 1, 8),
      }));

    case 'TOGGLE_GANGED':
      return updateChannel(state, action.channelId, (ch) => ({
        ...ch,
        ganged: !ch.ganged,
      }));

    case 'TOGGLE_STEREO_LINKED':
      return updateChannel(state, action.channelId, (ch) => ({
        ...ch,
        stereoLinked: !ch.stereoLinked,
      }));

    case 'TOGGLE_MUTE_GROUP_MASTER':
      return toggleMuteGroupMaster(state, action.group);

    case 'RECALL_SCENE':
      return recallScene(state, action.sceneId);

    case 'SET_AUX_MASTER_FADER':
      return {
        ...state,
        auxMasters: {
          ...state.auxMasters,
          [action.bus]: {
            ...state.auxMasters[action.bus],
            faderDb: clamp(action.faderDb, -60, 10),
          },
        },
      };

    case 'TOGGLE_AUX_MASTER_MUTE':
      return {
        ...state,
        auxMasters: {
          ...state.auxMasters,
          [action.bus]: {
            ...state.auxMasters[action.bus],
            muted: !state.auxMasters[action.bus].muted,
          },
        },
      };

    case 'RESET_CONSOLE':
      return createInitialSQ5State();

    case 'LOAD_STATE':
      return action.state;

    default: {
      const _exhaustive: never = action;
      return _exhaustive;
    }
  }
}

export function isChannelMutedByGroup(channel: SQ5Channel, state: SQ5ConsoleState): boolean {
  if (channel.muteGroup === null || !isActiveMuteGroup(channel.muteGroup)) return false;
  return state.muteGroups[channel.muteGroup];
}

export function isChannelSourceActive(channel: SQ5Channel, state: SQ5ConsoleState): boolean {
  if (channel.socket < 1 || channel.socket > 32) return false;
  if (channel.source === 'USB') return state.usbMode === 'USB-B';
  if (channel.requiresPhantom48v && !channel.phantom48v) return false;
  const expected = BASELINE_CHANNEL_PATCH[channel.id];
  if (!expected) return true;
  return channel.source === expected.source && channel.socket === expected.socket;
}

function getRawInputDbfs(channel: SQ5Channel, state: SQ5ConsoleState): number | null {
  if (!isChannelSourceActive(channel, state)) return null;
  return channel.nominalInputDb + channel.gainDb - (channel.pad20db ? 20 : 0);
}

function getPreCompLevelDbfs(channel: SQ5Channel, state: SQ5ConsoleState): number | null {
  const rawDb = getRawInputDbfs(channel, state);
  if (rawDb === null) return null;

  if (channel.gateOn && rawDb < channel.gateThresholdDb) {
    return rawDb - (channel.gateDepthDb ?? 24);
  }

  return rawDb;
}

export function getChannelCompGrDb(channel: SQ5Channel, state: SQ5ConsoleState): number {
  if (!channel.compOn) return 0;
  const levelDb = getPreCompLevelDbfs(channel, state);
  if (levelDb === null) return 0;

  const thresholdDbfs = channel.compThresholdDb - COMP_THRESHOLD_DBFS_OFFSET;
  if (levelDb <= thresholdDbfs) return 0;

  const over = levelDb - thresholdDbfs;
  const ratio = Math.max(1, channel.compRatio);
  const grDb = over - over / ratio;
  return clamp(Math.round(grDb * 10) / 10, 0, 30);
}

export function getChannelMeterDb(channel: SQ5Channel, state: SQ5ConsoleState): number {
  const rawDb = getRawInputDbfs(channel, state);
  if (rawDb === null) return -60;
  return clamp(Math.round(rawDb * 10) / 10, -60, 0);
}

export function getChannelOutputMeterDb(channel: SQ5Channel, state: SQ5ConsoleState): number {
  if (channel.muted || isChannelMutedByGroup(channel, state) || !channel.assignedToLR) {
    return -60;
  }
  const levelDb = getPreCompLevelDbfs(channel, state);
  if (levelDb === null) return -60;

  const dcaDb = channel.dca !== null ? (state.dcaFaders[channel.dca] ?? 0) : 0;
  if (channel.faderDb <= -60 || dcaDb <= -60) return -60;

  const grDb = getChannelCompGrDb(channel, state);
  const makeupDb = channel.compMakeupDb ?? 0;
  return clamp(Math.round((levelDb - grDb + makeupDb + channel.faderDb + dcaDb) * 10) / 10, -60, 0);
}
