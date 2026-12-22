import {
  BASELINE_CHANNEL_PATCH,
  getChannelCompGrDb,
  getChannelMeterDb,
  isChannelMutedByGroup,
} from '../state/sq5Reducer';
import type {
  SQ5Channel,
  SQ5ConsoleState,
  SQ5MuteGroupId,
  SimulatorMission,
} from '../types/domain';

function cloneState(base: SQ5ConsoleState): SQ5ConsoleState {
  const channels: Record<string, SQ5Channel> = {};
  for (const id of base.channelOrder) {
    const ch = base.channels[id];
    channels[id] = {
      ...ch,
      peqBands: ch.peqBands.map((b) => ({ ...b })),
      sends: { ...ch.sends },
      sendPreFader: { ...ch.sendPreFader },
    };
  }
  return {
    ...base,
    channels,
    channelOrder: [...base.channelOrder],
    layerChannels: {
      A: [...base.layerChannels.A],
      B: [...base.layerChannels.B],
      C: [...base.layerChannels.C],
      D: [...base.layerChannels.D],
      E: [...base.layerChannels.E],
      F: [...base.layerChannels.F],
    },
    muteGroups: { ...base.muteGroups },
    scenes: base.scenes.map((s) => ({ ...s })),
    dcaFaders: { ...base.dcaFaders },
    auxMasters: {
      Aux1: { ...base.auxMasters.Aux1 },
      Aux2: { ...base.auxMasters.Aux2 },
      Aux3: { ...base.auxMasters.Aux3 },
      FX1: { ...base.auxMasters.FX1 },
    },
    auxSourceTap: { ...base.auxSourceTap },
    outputPatches: {
      LR: { ...base.outputPatches.LR },
      Aux1: { ...base.outputPatches.Aux1 },
      Aux2: { ...base.outputPatches.Aux2 },
      Aux3: { ...base.outputPatches.Aux3 },
    },
    globalFilters: { ...base.globalFilters },
    channelSafes: [...base.channelSafes],
    busConfig: { ...base.busConfig },
    softKeys: base.softKeys.map((sk) => ({ ...sk })),
  };
}

function setMuteGroupWithSoftKey(
  state: SQ5ConsoleState,
  group: SQ5MuteGroupId,
  active: boolean,
): void {
  state.muteGroups[group] = active;
  const targetAction = `mute-group-${group}` as const;
  state.softKeys = state.softKeys.map((sk) =>
    sk.action === targetAction ? { ...sk, active } : sk,
  );
}

function isSundayLivePatchRestored(state: SQ5ConsoleState): boolean {
  return state.channelOrder.every((id) => {
    const expected = BASELINE_CHANNEL_PATCH[id];
    const ch = state.channels[id];
    return (
      expected !== undefined &&
      ch !== undefined &&
      ch.source === expected.source &&
      ch.socket === expected.socket
    );
  });
}

function areAllChannelsPatchedToUsb(state: SQ5ConsoleState): boolean {
  return state.channelOrder.every(
    (id) =>
      state.channels[id].source === 'USB' && state.channels[id].socket === state.channels[id].number,
  );
}

const IEM_WL_CHANNELS = ['ch3', 'ch5', 'ch6'] as const;
const STREAM_BAND_CHANNELS = [
  'ch1',
  'ch3',
  'ch5',
  'ch6',
  'ch8',
  'ch9',
  'ch10',
  'ch11',
] as const;
const STREAM_SUPPORT_CHANNELS = ['ch4', 'ch7'] as const;

function areIemSendsSafe(state: SQ5ConsoleState): boolean {
  return IEM_WL_CHANNELS.every(
    (id) => state.channels[id].sends.Aux1 >= -12 && state.channels[id].sends.Aux1 <= 0,
  );
}

function areStreamSendsBalanced(state: SQ5ConsoleState): boolean {
  return (
    STREAM_BAND_CHANNELS.every(
      (id) => state.channels[id].sends.Aux3 >= -12 && state.channels[id].sends.Aux3 <= 2,
    ) &&
    STREAM_SUPPORT_CHANNELS.every(
      (id) => state.channels[id].sends.Aux3 >= -12 && state.channels[id].sends.Aux3 <= 4,
    )
  );
}

function isSelPaflMuteComplete(state: SQ5ConsoleState): boolean {
  const ch2 = state.channels.ch2;
  return (
    state.activeMix === 'LR' &&
    state.selectedChannelId === 'ch2' &&
    !ch2.pafl &&
    !ch2.muted &&
    ch2.faderDb >= -5 &&
    ch2.faderDb <= 3
  );
}

function isClearVoiceComplete(state: SQ5ConsoleState): boolean {
  const ch3 = state.channels.ch3;
  const lmGain = ch3.peqBands[1].gainDb;
  return (
    state.selectedChannelId === 'ch3' &&
    !ch3.pafl &&
    ch3.gainDb >= 24 &&
    ch3.gainDb <= 34 &&
    ch3.hpfOn &&
    ch3.hpfHz >= 100 &&
    ch3.peqOn &&
    lmGain >= -8 &&
    lmGain <= -1.5
  );
}

function isGainStagePastorComplete(state: SQ5ConsoleState): boolean {
  const ch1 = state.channels.ch1;
  const meter = getChannelMeterDb(ch1, state);
  return (
    state.selectedChannelId === 'ch1' &&
    !ch1.pafl &&
    ch1.gainDb >= 24 &&
    ch1.gainDb <= 32 &&
    meter >= -20 &&
    meter <= -12 &&
    ch1.hpfOn &&
    ch1.hpfHz >= 100 &&
    ch1.compOn &&
    ch1.compThresholdDb >= -4 &&
    ch1.compThresholdDb <= 4 &&
    getChannelCompGrDb(ch1, state) >= 1.0
  );
}

export const SIMULATOR_MISSIONS: SimulatorMission[] = [
  // ── 5 Starter Walkthroughs ────────────────────────────────────────────────
  {
    id: 'lab-basic-first-sound',
    title: 'First Time at the SQ-5: Unmute & Bring Up the Pastor’s Mic',
    category: 'walkthrough',
    difficulty: 'Beginner',
    brief:
      'Welcome to your very first hands-on practice! Right now the console was left on Aux 1, the Main LR master fader is pulled down to -10 dB, and Channel 1 (Pastor Headset) is muted (lit red) with its fader all the way down. Confirm you are on Main Room (LR), check the room and bring LR master near 0 dB, unmute the Pastor’s mic, and smoothly glide Ch 1 up to the -3 to +3 dB zone.',
    whyThisLab:
      'Every Sunday starts by knowing who hears your fingers before moving anything. Checking LR and the Master fader first keeps you from fighting a quiet room, pushing the wrong mix, or slamming a mic open unexpectedly.',
    initialSetup: (base) => {
      const s = cloneState(base);
      s.activeMix = 'Aux1';
      s.activeLayer = 'A';
      s.activeScreen = 'processing';
      s.lrFaderDb = -10;
      s.channels.ch1.muted = true;
      s.channels.ch1.faderDb = -60;
      return s;
    },
    steps: [
      {
        id: 'basic1-confirm-lr',
        instruction:
          'Confirm LR (Main Room Speakers) is active in the right-hand Mix Select column.',
        hint: 'Click LR (glows bright white/cyan-blue) in the far-right vertical Mix Select column (beside the Master scribble strip, below FX 1–4) so the faders control the sanctuary speakers instead of Aux 1.',
        guide: {
          target: 'mix-lr',
          cueText: 'Click LR beside Master scribble strip.',
          whyText: 'LR aims your faders at the main sanctuary instead of Aux 1 in-ears.',
        },
        isSatisfied: (state) => state.activeMix === 'LR',
      },
      {
        id: 'basic1-lr-master',
        instruction:
          'Bring the Main LR master fader up smoothly near 0 dB Unity (between -3 dB and +3 dB).',
        hint: 'Look at the far-right Master fader while LR is active. Ease it up to around 0 dB while checking that the room is ready for audio.',
        guide: {
          target: 'aux-master',
          cueText: 'Ease the Main LR master near 0 dB.',
          whyText: 'A low master fader tricks beginners into cranking channel faders too hard.',
        },
        isSatisfied: (state) => state.lrFaderDb >= -3 && state.lrFaderDb <= 3,
      },
      {
        id: 'basic1-unmute-ch1',
        instruction:
          'Click the red MUTE button on Channel 1 (Pastor Headset) so the red light turns OFF.',
        hint: 'Find strip 1 (Pastor Headset) in the fader bank and click its glowing red MUTE button while the channel fader is still down.',
        guide: {
          target: 'fader-mute',
          channelId: 'ch1',
          cueText: 'Click Ch 1’s red MUTE button off.',
          whyText: 'Unmuting while the fader is down avoids sudden pops or loud surprises.',
        },
        isSatisfied: (state) => !state.channels.ch1.muted,
      },
      {
        id: 'basic1-raise-fader',
        instruction:
          'Listen to the room and glide Channel 1’s fader up smoothly into the -3 to +3 dB zone.',
        hint: 'Never slam a fader straight up—drag Channel 1 smoothly until the readout sits between -3 dB and +3 dB (near 0 dB Unity).',
        guide: {
          target: 'fader-slider',
          channelId: 'ch1',
          cueText: 'Glide Ch 1’s fader into -3 to +3 dB.',
          whyText: 'Listening as you fade up near 0 dB gives natural, smooth volume control.',
        },
        isSatisfied: (state) =>
          state.channels.ch1.faderDb >= -3 && state.channels.ch1.faderDb <= 3,
      },
    ],
    completionNote:
      'You just brought your first microphone live cleanly! Checking LR and the Master fader first confirms who hears your fingers, unmuting while down prevents jolts, and gliding smoothly into the -3 to +3 dB zone lets you listen to the room instead of blindly slamming faders.',
  },
  {
    id: 'lab-basic-sel-pafl-mute',
    title: 'Meet One Fader Strip: SEL, Safe PAFL Headphones & Mute',
    category: 'walkthrough',
    difficulty: 'Beginner',
    brief:
      'Before opening a guest mic during a service, inspect it silently first. Select Channel 2 (Handheld Mic) with green SEL, engage amber PAFL to check the live pre-mute input meter privately in your booth headphones, unmute it and glide the fader smoothly into -5 to +3 dB (never +10 dB!), then clear PAFL back OFF.',
    whyThisLab:
      'Guest speakers often grab handheld mics seconds before walking onstage. Because SQ-5 input meters stay alive even when muted, checking privately in PAFL catches dead batteries or noise before the sanctuary hears a thing.',
    initialSetup: (base) => {
      const s = cloneState(base);
      s.selectedChannelId = 'ch1';
      s.activeLayer = 'A';
      s.activeScreen = 'processing';
      s.activeMix = 'LR';
      s.channels.ch2.pafl = false;
      s.channels.ch2.muted = true;
      s.channels.ch2.faderDb = -20;
      return s;
    },
    steps: [
      {
        id: 'basic2-select-ch2',
        instruction:
          'Press SEL on Channel 2 (Handheld Mic) so the touchscreen and strip knobs focus on Channel 2.',
        hint: 'Click the SEL button on strip 2 (Handheld Mic) until it lights green.',
        guide: {
          target: 'fader-sel',
          channelId: 'ch2',
          cueText: 'Click green SEL on Ch 2 Handheld Mic.',
          whyText: 'SEL aims the touchscreen and preamp knobs at the channel you want to inspect.',
        },
        isSatisfied: (state) => state.selectedChannelId === 'ch2',
      },
      {
        id: 'basic2-engage-pafl',
        instruction:
          'Press amber PAFL on Channel 2 to check its live meter silently in your headphones while still muted.',
        hint: 'Click PAFL below SEL on Channel 2. The pre-mute input meter stays active even while MUTE is lit red, so the room hears nothing!',
        guide: {
          target: 'fader-pafl',
          channelId: 'ch2',
          cueText: 'Click amber PAFL on Ch 2 to solo.',
          whyText: 'PAFL checks signal health silently in headphones without feeding the sanctuary.',
        },
        isSatisfied: (state) => state.channels.ch2.pafl || isSelPaflMuteComplete(state),
      },
      {
        id: 'basic2-unmute-and-fade',
        instruction:
          'Stay on LR, unmute Channel 2, and glide its fader smoothly into the -5 to +3 dB range (avoid pushing to +10 dB!).',
        hint: 'Make sure Mix Select stays on LR, turn off Ch 2’s red MUTE button, then glide the fader up between -5 dB and +3 dB—around 0 dB Unity, never slamming toward +10 dB.',
        guide: {
          target: 'fader-mute',
          channelId: 'ch2',
          cueText: 'On LR: unmute Ch 2 & fade -5..+3 dB.',
          whyText: 'Controlled LR level inside -5 to +3 dB brings the mic in cleanly without blasting.',
        },
        isSatisfied: (state) =>
          state.activeMix === 'LR' &&
          !state.channels.ch2.muted &&
          state.channels.ch2.faderDb >= -5 &&
          state.channels.ch2.faderDb <= 3,
      },
      {
        id: 'basic2-clear-pafl',
        instruction:
          'Turn amber PAFL back OFF on Channel 2 so your booth headphones return to the full Main LR mix.',
        hint: 'Click the glowing amber PAFL button on Channel 2 to clear it—leaving PAFL on traps your headphones on one mic.',
        guide: {
          target: 'fader-pafl',
          channelId: 'ch2',
          cueText: 'Click amber PAFL on Ch 2 back off.',
          whyText: 'Clearing PAFL keeps your booth headphones honest on the full room mix.',
        },
        isSatisfied: (state) => isSelPaflMuteComplete(state),
      },
    ],
    completionNote:
      'You mastered the safe channel-strip workflow! Green SEL focuses the strip, amber PAFL checks the live pre-mute input meter privately in headphones, controlled unmute + glide (-5 to +3 dB) protects the room from blasts, and clearing PAFL returns your ears to Main LR.',
  },
  {
    id: 'lab-basic-panic-reset',
    title: 'The 3-Second "I\'m Lost!" Panic Reset (Layer A + LR + Processing)',
    category: 'walkthrough',
    difficulty: 'Beginner',
    brief:
      'Uh-oh! Someone handed off the SQ-5 stuck on Layer C, inside Aux 2 (Band IEM) Sends-on-Faders, on the Setup menu, with amber PAFL stuck on Channel 8, SK2 (Rhythm Mute / MG 1) accidentally engaged, and the Main LR master pulled down to -15 dB! Run the calm Panic Reset to restore Sunday Home Base.',
    whyThisLab:
      'Mid-service handoffs often leave the desk on the wrong layer, monitor mix, or menu page with a stuck Mute Group or low master fader. Running this calm reset restores Main LR cleanly before the next song or announcement.',
    initialSetup: (base) => {
      const s = cloneState(base);
      s.activeLayer = 'C';
      s.activeMix = 'Aux2';
      s.activeScreen = 'setup';
      s.channels.ch8.pafl = true;
      s.lrFaderDb = -15;
      setMuteGroupWithSoftKey(s, 1, true);
      return s;
    },
    steps: [
      {
        id: 'basic3-layer-a',
        instruction: 'Switch the fader bank back to Layer A.',
        hint: 'Click Layer A in the vertical Layers A–F stack at bottom-left.',
        guide: {
          target: 'layer-bar',
          cueText: 'Click Layer A at bottom-left.',
          whyText: 'Layer A puts all 12 main Sunday channels right back under your fingers.',
        },
        isSatisfied: (state) => state.activeLayer === 'A',
      },
      {
        id: 'basic3-mix-lr',
        instruction:
          'Press white/cyan LR in Mix Select so the faders control the Main Room instead of Aux 2.',
        hint: 'Click LR (Main House) in the far-right vertical Mix Select column (beside the Master scribble strip), or Return to Main LR on the banner.',
        guide: {
          target: 'mix-lr',
          cueText: 'Click LR to exit Aux 2 Sends-on-Faders.',
          whyText: 'Leaving Aux 2 active moves band in-ear mixes instead of the sanctuary PA.',
        },
        isSatisfied: (state) => state.activeMix === 'LR',
      },
      {
        id: 'basic3-screen-processing',
        instruction: 'Open the Processing screen to return to the home channel view.',
        hint: 'Click Processing (far-left key below the 7" touchscreen).',
        guide: {
          target: 'screen-tabs',
          screenTab: 'processing',
          cueText: 'Click Processing below the screen.',
          whyText: 'Processing shows preamp, HPF, dynamics, EQ, and meters in one familiar place.',
        },
        isSatisfied: (state) => state.activeScreen === 'processing',
      },
      {
        id: 'basic3-clear-pafl',
        instruction: 'Clear the stuck amber PAFL light on Channel 8 (Bass DI).',
        hint: 'Click the glowing amber PAFL button on strip 8 (Bass DI) so your headphones return to the full mix.',
        guide: {
          target: 'fader-pafl',
          channelId: 'ch8',
          cueText: 'Click glowing amber PAFL on Ch 8 off.',
          whyText: 'Stray PAFL buttons trap booth headphones on one channel instead of the sanctuary.',
        },
        isSatisfied: (state) => !state.channels.ch8.pafl,
      },
      {
        id: 'basic3-clear-mg1',
        instruction: 'Release the stuck SK2 (Rhythm Mute / MG 1) button so guitars and bass return.',
        hint: 'Click the lit SoftKey SK2 (Rhythm Mute, lower-left L-shape) to turn MG 1 back OFF.',
        guide: {
          target: 'softkeys',
          cueText: 'Click lit SK2 (Rhythm Mute) back off.',
          whyText: 'A stuck Mute Group silences whole band sections even when strip mutes look off.',
        },
        isSatisfied: (state) => !state.muteGroups[1],
      },
      {
        id: 'basic3-lr-master',
        instruction: 'Bring the Main LR master fader back near 0 dB Unity (-3 to +3 dB).',
        hint: 'Look at the far-right Master fader and slide it back up from -15 dB into the -3 to +3 dB range.',
        guide: {
          target: 'aux-master',
          cueText: 'Ease Main LR master back near 0 dB.',
          whyText: 'Checking the master fader stops you from chasing quiet channels when the room master is down.',
        },
        isSatisfied: (state) => state.lrFaderDb >= -3 && state.lrFaderDb <= 3,
      },
    ],
    completionNote:
      'Welcome back to Sunday Home Base! Whenever the desk looks unfamiliar, run this calm reset: Layer A · white/cyan LR · Processing · clear stray PAFL · release stuck Mute Groups · verify Main LR master near 0 dB.',
  },
  {
    id: 'lab-basic-clear-voice',
    title: 'Make a Boomy Voice Clear: Silent PAFL, Gain, HPF & Trim Mud',
    category: 'walkthrough',
    difficulty: 'Beginner',
    brief:
      'Channel 3 (Lead Vocal) is safely MUTED for soundcheck, but its preamp gain is low (+10 dB), HPF is OFF, and Low-Mid EQ (LM) is boosted +6 dB. Never crank preamp gain live into the room! Select Ch 3, solo it silently in PAFL (the pre-mute meter stays alive!), stage healthy gain, turn on HPF, keep PEQ IN and cut the muddy LM band (between -8 and -1.5 dB—no extreme -15 dB scoops!), and clear PAFL.',
    whyThisLab:
      'Clarity beats loudness. Checking vocals silently in PAFL prevents loud gain jumps in the sanctuary, while cutting rumble and boxy low-mids lets lyrics sit naturally without harsh treble boosts.',
    initialSetup: (base) => {
      const s = cloneState(base);
      s.selectedChannelId = 'ch1';
      s.activeScreen = 'processing';
      s.activeMix = 'LR';
      s.channels.ch3.muted = true;
      s.channels.ch3.pafl = false;
      s.channels.ch3.gainDb = 10;
      s.channels.ch3.hpfOn = false;
      s.channels.ch3.hpfHz = 50;
      s.channels.ch3.peqOn = true;
      s.channels.ch3.peqBands[1].gainDb = 6;
      return s;
    },
    steps: [
      {
        id: 'basic4-select-ch3',
        instruction: 'Press green SEL on Channel 3 (Lead Vocal) to load its strip controls.',
        hint: 'Click SEL on strip 3 (Lead Vocal) until it lights green and CH 3 appears in the top strip.',
        guide: {
          target: 'fader-sel',
          channelId: 'ch3',
          cueText: 'Click green SEL on Ch 3 Lead Vocal.',
          whyText: 'Selecting Ch 3 connects preamp, HPF, and PEQ controls to Lead Vocal.',
        },
        isSatisfied: (state) => state.selectedChannelId === 'ch3',
      },
      {
        id: 'basic4-engage-pafl',
        instruction:
          'Engage amber PAFL on Channel 3 so you can dial gain silently while Ch 3 stays muted.',
        hint: 'Click PAFL on strip 3. Input metering is pre-mute and pre-comp, so you see the exact preamp level safely in headphones.',
        guide: {
          target: 'fader-pafl',
          channelId: 'ch3',
          cueText: 'Click amber PAFL on Ch 3 while muted.',
          whyText: 'Gain-staging silently in PAFL prevents painful jumps over the sanctuary PA.',
        },
        isSatisfied: (state) => state.channels.ch3.pafl || isClearVoiceComplete(state),
      },
      {
        id: 'basic4-set-gain',
        instruction: 'Set Channel 3 Preamp Gain between 24 dB and 34 dB.',
        hint: 'In the Preamp box, drag Ch 3 Gain between 24 dB and 34 dB (26 dB hits -18 dBFS nominal on the pre-comp input meter).',
        guide: {
          target: 'strip-gain',
          screenTab: 'processing',
          channelId: 'ch3',
          cueText: 'Dial Ch 3 Gain to 24–34 dB.',
          whyText: 'Proper preamp gain gives healthy headroom around -18 dBFS before EQ or dynamics.',
        },
        isSatisfied: (state) =>
          state.channels.ch3.gainDb >= 24 && state.channels.ch3.gainDb <= 34,
      },
      {
        id: 'basic4-enable-hpf',
        instruction: 'Turn HPF ON and set its frequency to 100 Hz or higher.',
        hint: 'In the Preamp section, switch HPF IN/ON and raise frequency to at least 100 Hz (110 Hz is great for a lead vocal).',
        guide: {
          target: 'strip-hpf',
          screenTab: 'processing',
          channelId: 'ch3',
          cueText: 'Turn HPF ON at 100 Hz or higher.',
          whyText: 'High-pass filtering removes stand thumps and breath pops voices do not produce.',
        },
        isSatisfied: (state) => state.channels.ch3.hpfOn && state.channels.ch3.hpfHz >= 100,
      },
      {
        id: 'basic4-cut-muddy-lm',
        instruction:
          'Keep PEQ IN, tap the LM (400 Hz) band tab, and cut LM from +6 dB down into -8 to -1.5 dB.',
        hint: 'In the 4-Band PEQ panel (ensure PEQ is IN), tap the LM band tab, then drag Gain to a gentle cut like -3 dB (-8 to -1.5 dB). Avoid extreme -15 dB scoops.',
        guide: {
          target: 'strip-peq',
          screenTab: 'processing',
          channelId: 'ch3',
          cueText: 'Tap LM band tab; cut to -8..-1.5 dB.',
          whyText: 'Gentle low-mid cuts clear boxiness naturally without making the voice sound hollow.',
        },
        isSatisfied: (state) => {
          const ch3 = state.channels.ch3;
          const lm = ch3.peqBands[1].gainDb;
          return ch3.peqOn && lm >= -8 && lm <= -1.5;
        },
      },
      {
        id: 'basic4-clear-pafl',
        instruction: 'Clear amber PAFL on Channel 3 so your headphones return to Main LR.',
        hint: 'Click the glowing amber PAFL button on strip 3 to turn it off.',
        guide: {
          target: 'fader-pafl',
          channelId: 'ch3',
          cueText: 'Click amber PAFL on Ch 3 back off.',
          whyText: 'Clearing PAFL after checks ensures your headphones follow the full Sunday mix.',
        },
        isSatisfied: (state) => isClearVoiceComplete(state),
      },
    ],
    completionNote:
      'Clean, natural vocal prep! Staging silently in PAFL keeps the room calm, healthy Gain puts the pre-comp input meter at -18 dBFS nominal, HPF clears low rumble, and keeping PEQ IN while cutting LM (-8 to -1.5 dB) removes mud without hollowing out the singer. Ch 3 is still safely muted until soundcheck starts!',
  },
  {
    id: 'lab-basic-sermon-media',
    title: 'Sermon, Prayer & Media PC: Smooth Sunday Transitions',
    category: 'walkthrough',
    difficulty: 'Beginner',
    brief:
      'The final worship chord is ringing out! Transition smoothly into the Sermon without chopping off the keyboard prayer pad or letting stray PC chimes blast over preaching: engage SK2 (Rhythm Mute / MG 1), SK3 (Vox Mute / MG 2), and SK4 (Drums Mute / MG 3), unmute Pastor Headset (Ch 1) while keeping Keys Stereo (Ch 6) live, and keep Media PC safely muted (engage SK8 / MG 4 and mute Ch 12) until a video is actually cued.',
    whyThisLab:
      'Worship-to-sermon transitions feel jarring when singers stay hot over announcements, PC notification chimes interrupt preaching, or a "Band Mute" accidentally kills the Keys pad during prayer. Because Keys (Ch 6) stays outside MG 1 (Rhythm), one calm SoftKey routine nails every Sunday handoff.',
    initialSetup: (base) => {
      const s = cloneState(base);
      s.activeMix = 'LR';
      s.activeLayer = 'A';
      s.activeScreen = 'processing';
      s.activeScene = 1;
      setMuteGroupWithSoftKey(s, 1, false);
      setMuteGroupWithSoftKey(s, 2, false);
      setMuteGroupWithSoftKey(s, 3, false);
      setMuteGroupWithSoftKey(s, 4, false);
      s.channels.ch1.muted = true;
      s.channels.ch6.muted = false;
      s.channels.ch12.muted = false;
      return s;
    },
    steps: [
      {
        id: 'sermon-mute-rhythm',
        instruction: 'Press SK2 (Rhythm Mute / MG 1) to silence Acoustic, Electric, and Bass.',
        hint: 'Click SoftKey SK2 (Rhythm Mute, lower-left). Notice Keys Stereo (Ch 6) stays unmuted because it is NOT inside MG 1!',
        guide: {
          target: 'softkeys',
          cueText: 'Click SK2 (Rhythm Mute / MG 1).',
          whyText: 'MG 1 mutes guitars and bass cleanly while leaving Keys free to hold a prayer pad.',
        },
        isSatisfied: (state) => state.muteGroups[1],
      },
      {
        id: 'sermon-mute-vox-drums',
        instruction: 'Press SK3 (Vox Mute / MG 2) and SK4 (Drums Mute / MG 3) to quiet vocals and kit.',
        hint: 'Click SoftKey SK3 (Vox Mute) and SoftKey SK4 (Drums Mute) in the lower-left SoftKeys so both light up red/active.',
        guide: {
          target: 'softkeys',
          cueText: 'Click SK3 (Vox) and SK4 (Drums) mutes.',
          whyText: 'Silencing vocal and drum mics removes stage bleed and coughs before the sermon.',
        },
        isSatisfied: (state) => state.muteGroups[2] && state.muteGroups[3],
      },
      {
        id: 'sermon-unmute-pastor',
        instruction:
          'Unmute Channel 1 (Pastor Headset) and verify Keys Stereo (Ch 6) remains live for prayer.',
        hint: 'Click the red MUTE button off on Ch 1 (Pastor Headset). Leave Ch 6 (Keys Stereo) unmuted and out of MG 1.',
        guide: {
          target: 'fader-mute',
          channelId: 'ch1',
          cueText: 'Unmute Ch 1; keep Ch 6 Keys live.',
          whyText: 'The pastor speaks cleanly over a gentle Keys pad without abrupt silence.',
        },
        isSatisfied: (state) =>
          !state.channels.ch1.muted &&
          !state.channels.ch6.muted &&
          !isChannelMutedByGroup(state.channels.ch6, state),
      },
      {
        id: 'sermon-open-media',
        instruction:
          'Verify MG 4 / Media stays safely muted until a video is cued: engage SK8 (Media Mute / MG 4) and mute Channel 12 (Media PC).',
        hint: 'Click SoftKey SK8 (Media Mute, lower-right) ON and click the MUTE button on Ch 12 (Media PC) ON so stray PC sounds or chimes cannot interrupt the sermon.',
        guide: {
          target: 'softkeys',
          cueText: 'Turn SK8 ON and mute Ch 12 Media.',
          whyText: 'Keeping MG 4 and Ch 12 muted prevents unexpected PC chimes during preaching until a video is cued.',
        },
        isSatisfied: (state) =>
          state.muteGroups[4] &&
          state.channels.ch12.muted &&
          isChannelMutedByGroup(state.channels.ch12, state),
      },
    ],
    completionNote:
      'Smooth Sunday transition! SK2 (Rhythm), SK3 (Vocals), and SK4 (Drums) silenced the stage cleanly while Keys (Ch 6) stayed ready for prayer, Pastor (Ch 1) opened smoothly, and Media PC (Ch 12 / MG 4) stays safely muted until a video is actually cued.',
  },

  // ── 8 Core Operator Labs ──────────────────────────────────────────────────
  {
    id: 'lab-day1-io-patching',
    title: 'Day-One "Sunday Live" Input & Output Patching',
    category: 'walkthrough',
    difficulty: 'Beginner',
    brief:
      'Someone loaded a scrambled show file that routed all 12 inputs to Local 1–12 and sent Main LR to Local Out 1-2! Do NOT click "Patch All to SLink"—that disconnects Pastor (Local 1), Handheld (Local 2), and Media PC (Local 15) and shifts every stage mic off by 2 sockets. Restore the exact "Sunday Live" patch and route Main LR to SLink Out 7-8.',
    whyThisLab:
      'Every church rig mixes Local booth inputs (wireless receivers, Media PC) with SLink stagebox inputs. Restoring your real baseline patch prevents disconnecting the pastor and shifting drum mics off their sockets.',
    initialSetup: (base) => {
      const s = cloneState(base);
      s.activeScreen = 'processing';
      s.activeMix = 'LR';
      for (const id of s.channelOrder) {
        const ch = s.channels[id];
        s.channels[id].source = 'Local';
        s.channels[id].socket = ch.number;
      }
      s.outputPatches.LR = {
        ...s.outputPatches.LR,
        target: 'Local',
        socketPair: 'Out 1-2',
      };
      return s;
    },
    steps: [
      {
        id: 'day1-open-io',
        instruction: 'Open the I/O screen on the SQ-5 touchscreen.',
        hint: 'Click I/O (rightmost key below the 7" touchscreen).',
        guide: {
          target: 'screen-tabs',
          screenTab: 'io',
          cueText: 'Click I/O below the screen.',
          whyText: 'The I/O screen maps physical Local/SLink sockets to console channels and PA outputs.',
        },
        isSatisfied: (state) =>
          state.activeScreen === 'io' ||
          (isSundayLivePatchRestored(state) &&
            state.outputPatches.LR.target === 'SLink' &&
            state.outputPatches.LR.socketPair === 'Out 7-8'),
      },
      {
        id: 'day1-restore-patch',
        instruction:
          'Restore the exact "Sunday Live" patch: Ch 1 Local 1, Ch 2 Local 2, Ch 3–11 SLink 1–9, and Ch 12 Local 15.',
        hint: 'Click Restore "Sunday Live" Patch on I/O Inputs (or patch manually). Do NOT click "Patch All to SLink"—that breaks Local 1, Local 2, and Local 15!',
        guide: {
          target: 'io-inputs',
          screenTab: 'io',
          ioSubTab: 'inputs',
          cueText: 'Restore "Sunday Live" input patch.',
          whyText: 'Local 1/2/15 + SLink 1–9 matches our real Sunday booth and AR2412 stagebox wiring.',
        },
        isSatisfied: (state) => isSundayLivePatchRestored(state),
      },
      {
        id: 'day1-patch-lr-output',
        instruction: 'Patch Main LR PA Output to SLink (Out 7-8) to feed the house amps.',
        hint: 'In I/O > Output Patching, set Main LR PA to SLink and socket pair Out 7-8.',
        guide: {
          target: 'io-outputs',
          screenTab: 'io',
          ioSubTab: 'outputs',
          cueText: 'Set Main LR output to SLink Out 7-8.',
          whyText: 'Routing Main LR to SLink Out 7-8 sends your finished room mix to the PA amplifiers.',
        },
        isSatisfied: (state) =>
          state.outputPatches.LR.target === 'SLink' &&
          state.outputPatches.LR.socketPair === 'Out 7-8',
      },
    ],
    completionNote:
      'Exact "Sunday Live" I/O restored! Ch 1 (Local 1), Ch 2 (Local 2), Ch 3–11 (SLink 1–9), and Ch 12 (Local 15) match the physical booth and stagebox, and Main LR feeds SLink Out 7-8 cleanly.',
  },
  {
    id: 'lab-gain-stage-hpf',
    title: 'Gain Stage, HPF & Compress the Pastor’s Mic',
    category: 'walkthrough',
    difficulty: 'Beginner',
    brief:
      'The Pastor is stepping up for soundcheck on Channel 1 (Pastor Headset), currently MUTED for safety, with low preamp gain (+8 dB), no HPF, and Compressor OFF (threshold parked high at +8 dB SQ). Select Ch 1, solo it silently in PAFL, dial preamp gain FIRST into -20 to -12 dBFS (24–32 dB), engage HPF (>= 100 Hz), turn on Compressor with threshold in -4 to +4 dB SQ giving at least 1.0 dB GR, and clear PAFL.',
    whyThisLab:
      'Honest analog gain staging comes before EQ or compression. Setting gain silently in PAFL while muted protects the sanctuary from feedback and gives the compressor a clean, undistorted speech signal.',
    initialSetup: (base) => {
      const s = cloneState(base);
      s.activeScreen = 'processing';
      s.activeMix = 'LR';
      s.selectedChannelId = 'ch3';
      s.channels.ch1.muted = true;
      s.channels.ch1.pafl = false;
      s.channels.ch1.gainDb = 8;
      s.channels.ch1.hpfOn = false;
      s.channels.ch1.hpfHz = 60;
      s.channels.ch1.compOn = false;
      s.channels.ch1.compThresholdDb = 8;
      s.channels.ch1.compRatio = 3.5;
      return s;
    },
    steps: [
      {
        id: 'gain-select-ch1',
        instruction: 'Select Channel 1 (Pastor Headset) with green SEL.',
        hint: 'Click the SEL button on strip 1 (Pastor Headset) until it lights green.',
        guide: {
          target: 'fader-sel',
          channelId: 'ch1',
          cueText: 'Click green SEL on Ch 1 Pastor Headset.',
          whyText: 'Selecting Ch 1 aims the Channel Strip preamp, HPF, and compressor at the pastor.',
        },
        isSatisfied: (state) => state.selectedChannelId === 'ch1',
      },
      {
        id: 'gain-engage-pafl',
        instruction:
          'Engage amber PAFL on Channel 1 to meter the preamp silently while Ch 1 is muted.',
        hint: 'Click PAFL on strip 1. On the SQ-5, the pre-mute, pre-comp input meter stays live even while MUTE is lit red!',
        guide: {
          target: 'fader-pafl',
          channelId: 'ch1',
          cueText: 'Click amber PAFL on Ch 1 while muted.',
          whyText: 'Checking preamp gain silently in headphones protects ears and avoids live squeals.',
        },
        isSatisfied: (state) => state.channels.ch1.pafl || isGainStagePastorComplete(state),
      },
      {
        id: 'gain-dial-preamp',
        instruction:
          'Set Preamp Gain FIRST (24–32 dB) so the pre-comp input meter lands between -20 and -12 dBFS.',
        hint: 'Raise Ch 1 Preamp Gain to roughly 26–28 dB. Preamp clipping happens at the input stage—compression runs after the preamp and cannot undo clipped audio.',
        guide: {
          target: 'strip-gain',
          screenTab: 'processing',
          channelId: 'ch1',
          cueText: 'Dial Ch 1 Gain to 24–32 dB.',
          whyText: 'Targeting -20 to -12 dBFS gives healthy headroom with zero analog preamp clipping.',
        },
        isSatisfied: (state) => {
          const { gainDb } = state.channels.ch1;
          const meter = getChannelMeterDb(state.channels.ch1, state);
          return gainDb >= 24 && gainDb <= 32 && meter >= -20 && meter <= -12;
        },
      },
      {
        id: 'gain-enable-hpf',
        instruction: 'Enable HPF on Channel 1 and set its frequency to 100 Hz or higher.',
        hint: 'Toggle HPF ON in the Preamp block and raise frequency to at least 100 Hz (120 Hz is ideal for a headset mic).',
        guide: {
          target: 'strip-hpf',
          screenTab: 'processing',
          channelId: 'ch1',
          cueText: 'Switch HPF ON at 100 Hz or higher.',
          whyText: 'HPF rolls off collar rubs, breath pops, and room rumble before compression.',
        },
        isSatisfied: (state) => state.channels.ch1.hpfOn && state.channels.ch1.hpfHz >= 100,
      },
      {
        id: 'gain-engage-comp',
        instruction:
          'Engage Compressor ON and set Comp Threshold between -4 and +4 dB SQ (-22 to -14 dBFS) with at least 1.0 dB GR.',
        hint: 'Toggle Compressor ON, then lower Threshold from +8 dB SQ until the meter shows at least 1.0 dB gain reduction (at +26 dB gain, try -2 or -4 dB SQ for smooth speech leveling).',
        guide: {
          target: 'strip-comp',
          screenTab: 'processing',
          channelId: 'ch1',
          cueText: 'Turn COMP ON, >= 1 dB GR (-4..+4 dB).',
          whyText: 'Moderate threshold gives active 1–4 dB gain reduction so soft and loud words match.',
        },
        isSatisfied: (state) =>
          state.channels.ch1.compOn &&
          state.channels.ch1.compThresholdDb >= -4 &&
          state.channels.ch1.compThresholdDb <= 4 &&
          getChannelCompGrDb(state.channels.ch1, state) >= 1.0,
      },
      {
        id: 'gain-clear-pafl',
        instruction: 'Turn amber PAFL back OFF on Channel 1 so headphones return to Main LR.',
        hint: 'Click glowing amber PAFL on strip 1 to turn it off after verifying gain and compression.',
        guide: {
          target: 'fader-pafl',
          channelId: 'ch1',
          cueText: 'Click amber PAFL on Ch 1 back off.',
          whyText: 'Clearing PAFL prevents mixing the whole service while trapped on one soloed mic.',
        },
        isSatisfied: (state) => isGainStagePastorComplete(state),
      },
    ],
    completionNote:
      'Clean speech staging! Gain was set silently first (-20 to -12 dBFS pre-comp input meter), HPF cleared rumble at 100+ Hz, gentle compression (threshold -4 to +4 dB SQ) steadied dynamics without hiding clipping, and PAFL was cleared cleanly.',
  },
  {
    id: 'lab-iem-sends-on-faders',
    title: 'Build a Safe Pre-Fader IEM Mix & Check Direct Out Tap',
    category: 'walkthrough',
    difficulty: 'Intermediate',
    brief:
      'The Worship Leader needs Lead Vocal (Ch 3), Acoustic DI (Ch 5), and Keys Stereo (Ch 6) in Aux 1 (WL IEM). Watch out: Aux 1 master is muted and Ch 3 was flipped Post-Fader! Dial safe Sends-on-Faders levels (-12 to 0 dB—protect their hearing!), restore Ch 3 to Pre-Fader and unmute Aux 1 Master, set Aux 1 tap to Post-EQ, check the optional Global Direct Out Tap, and return to LR.',
    whyThisLab:
      'In-ear monitors seal directly inside a musician’s ear canal, so blasting +10 dB sends hurts hearing fast. Keeping IEMs Pre-Fader and Post-EQ keeps mixes steady when you ride house faders during worship.',
    initialSetup: (base) => {
      const s = cloneState(base);
      s.activeScreen = 'processing';
      s.activeMix = 'LR';
      s.channels.ch3.sends.Aux1 = -60;
      s.channels.ch5.sends.Aux1 = -60;
      s.channels.ch6.sends.Aux1 = -60;
      s.channels.ch3.sendPreFader.Aux1 = false;
      s.auxMasters.Aux1.muted = true;
      s.directOutTap = 'Post-Delay';
      s.auxSourceTap.Aux1 = 'Post-Preamp';
      return s;
    },
    steps: [
      {
        id: 'iem-select-aux1',
        instruction: 'Select Aux 1 (WL IEM) in Mix Select to enter Sends-on-Faders.',
        hint: 'Click blue Aux 1 (WL IEM) in the far-right vertical Mix Select column so the faders control only the Worship Leader’s ear mix.',
        guide: {
          target: 'mix-aux1',
          cueText: 'Click Aux 1 (WL IEM) in Mix Select.',
          whyText: 'Sends-on-Faders flips the bank to Aux 1 without touching Main LR room volume.',
        },
        isSatisfied: (state) =>
          state.activeMix === 'Aux1' ||
          (!state.auxMasters.Aux1.muted &&
            state.channels.ch3.sendPreFader.Aux1 &&
            areIemSendsSafe(state)),
      },
      {
        id: 'iem-raise-sends',
        instruction:
          'Dial Lead Vocal (Ch 3), Acoustic DI (Ch 5), and Keys Stereo (Ch 6) sends into the safe -12 to 0 dB zone.',
        hint: 'Keep every send at or below 0 dB (try Ch 3 at 0 dB, Ch 5 and Ch 6 at -6 dB). Never slam IEM sends to +10 dB!',
        guide: {
          target: 'fader-slider',
          channelId: 'ch3',
          cueText: 'Set Ch 3, 5, 6 sends to -12..0 dB.',
          whyText: 'Capping IEM sends at 0 dB protects ears while delivering a clear monitor balance.',
        },
        isSatisfied: (state) => areIemSendsSafe(state),
      },
      {
        id: 'iem-prefader-and-master',
        instruction:
          'Open Routing to verify Ch 3’s Aux 1 send is back on Pre-Fader AND unmute the Aux 1 (WL IEM) Master.',
        hint: 'On Routing > Aux Pre / Post Fader, set Ch 3 Aux 1 send to PRE (Pre-Fader) before finalizing sends so FOH rides never shock their ears, and click the red MUTE off on the Aux 1 Master strip.',
        guide: {
          target: 'aux-master',
          screenTab: 'routing',
          channelId: 'ch3',
          cueText: 'Verify PRE in Routing; unmute Aux 1.',
          whyText: 'Pre-Fader isolates ear levels from room moves, and unmuting Master feeds the pack.',
        },
        isSatisfied: (state) =>
          state.channels.ch3.sendPreFader.Aux1 && !state.auxMasters.Aux1.muted,
      },
      {
        id: 'iem-aux1-source-tap',
        instruction: 'Open Routing and set Aux 1 (WL IEM) Source Tap to Post-EQ.',
        hint: 'In Routing > Bus/Aux Source Tap, switch Aux 1 from Post-Preamp to Post-EQ.',
        guide: {
          target: 'routing-panel',
          screenTab: 'routing',
          cueText: 'Set Aux 1 Source Tap to Post-EQ.',
          whyText: 'Post-EQ cleans up rumble in ears without FOH compression shifting vocal volume.',
        },
        isSatisfied: (state) => state.auxSourceTap.Aux1 === 'Post-EQ',
      },
      {
        id: 'iem-direct-out-tap',
        instruction:
          'Optional global check: confirm Global Direct Out Tap is Post-Preamp for our ME-500 / ME-1 personal mixers / recording.',
        hint: 'Separately from Aux 1’s bus tap, check Global Direct Out Tap in Routing and switch it from Post-Delay to Post-Preamp.',
        guide: {
          target: 'routing-panel',
          screenTab: 'routing',
          cueText: 'Confirm Direct Out Tap = Post-Preamp.',
          whyText: 'Post-Preamp keeps our 8 × ME-500 + 3 × ME-1 mixers and multitracks free of FOH EQ or comp shifts.',
        },
        isSatisfied: (state) => state.directOutTap === 'Post-Preamp',
      },
      {
        id: 'iem-return-lr',
        instruction: 'Press white/cyan LR in Mix Select to exit Sends-on-Faders.',
        hint: 'Click LR right away after finishing ear mixes so faders return to the Main Room.',
        guide: {
          target: 'mix-lr',
          cueText: 'Click LR to exit Sends-on-Faders.',
          whyText: 'Returning to LR prevents moving ear monitors when adjusting sanctuary volume.',
        },
        isSatisfied: (state) =>
          state.activeMix === 'LR' &&
          !state.auxMasters.Aux1.muted &&
          state.channels.ch3.sendPreFader.Aux1 &&
          areIemSendsSafe(state) &&
          state.auxSourceTap.Aux1 === 'Post-EQ' &&
          state.directOutTap === 'Post-Preamp',
      },
    ],
    completionNote:
      'Safe monitor mix ready! Aux 1 sends sit in -12 to 0 dB with Ch 3 locked Pre-Fader, Aux 1 Master is unmuted, Aux 1 taps Post-EQ, Global Direct Out Tap is verified Post-Preamp for our ME-500/ME-1 mixers & recording, and you returned cleanly to LR.',
  },
  {
    id: 'lab-livestream-bus-output',
    title: 'Route & Patch the Livestream Broadcast Bus',
    category: 'walkthrough',
    difficulty: 'Intermediate',
    brief:
      'Build Aux 3 (Livestream) for OBS! Unmute Aux 3 Master, balance the full Sunday band (Ch 1, 3, 5, 6, 8, 9, 10, 11 in -12 to +2 dB, plus verify BGV Ch 4 & EG Ch 7 stay in -12 to +4 dB), set Aux 3 tap to Post-Delay, engage Pastor (Ch 1) Compression, switch USB Mode from SQ-Drive to USB-B (mutually exclusive on SQ-5!), patch Aux 3 to USB 1-2, and return to LR.',
    whyThisLab:
      'Online viewers rely on a dedicated broadcast bus—if a single drum mic is missing, the master stays muted, or USB Mode is left on SQ-Drive instead of USB-B, OBS sounds thin or goes completely silent.',
    initialSetup: (base) => {
      const s = cloneState(base);
      s.activeScreen = 'processing';
      s.activeMix = 'LR';
      s.usbMode = 'SQ-Drive';
      for (const id of STREAM_BAND_CHANNELS) {
        s.channels[id].sends.Aux3 = -60;
      }
      s.channels.ch1.compOn = false;
      s.auxMasters.Aux3.muted = true;
      s.auxSourceTap.Aux3 = 'Post-Preamp';
      s.outputPatches.Aux3 = {
        ...s.outputPatches.Aux3,
        target: 'Local',
        socketPair: 'Out 5-6',
      };
      return s;
    },
    steps: [
      {
        id: 'ls-select-aux3',
        instruction: 'Select Aux 3 (Livestream) in Mix Select.',
        hint: 'Click Aux 3 (Stream) in the far-right vertical Mix Select column to enter Sends-on-Faders for the broadcast bus.',
        guide: {
          target: 'mix-aux3',
          cueText: 'Click Aux 3 (Stream) in Mix Select.',
          whyText: 'Selecting Aux 3 mixes the online stream independently of the sanctuary speakers.',
        },
        isSatisfied: (state) =>
          state.activeMix === 'Aux3' ||
          (!state.auxMasters.Aux3.muted && areStreamSendsBalanced(state)),
      },
      {
        id: 'ls-unmute-master',
        instruction: 'Unmute the Aux 3 (Livestream) Master.',
        hint: 'Click the red Mute button off on the Aux 3 Master strip on the right.',
        guide: {
          target: 'aux-master',
          cueText: 'Click red MUTE on Aux 3 Master off.',
          whyText: 'A muted bus master silences the whole livestream even with healthy channel sends.',
        },
        isSatisfied: (state) => !state.auxMasters.Aux3.muted,
      },
      {
        id: 'ls-raise-sends',
        instruction:
          'Balance the full band on Aux 3: Ch 1, 3, 5, 6, 8, 9, 10, and 11 in -12 to +2 dB (and verify Ch 4 & Ch 7 stay in -12 to +4 dB).',
        hint: 'Raise Pastor (1), Lead Vox (3), Acoustic (5), Keys (6), Bass (8), Kick (9), Snare (10), and Overheads (11) into -12 to +2 dB, and check BGV 1 (Ch 4) and Electric Guitar (Ch 7) sit cleanly in -12 to +4 dB.',
        guide: {
          target: 'fader-slider',
          channelId: 'ch1',
          cueText: 'Balance band (-12..+2); check Ch 4 & 7.',
          whyText: 'Phone and laptop viewers need full band weight—including BGV and electric guitar.',
        },
        isSatisfied: (state) => areStreamSendsBalanced(state),
      },
      {
        id: 'ls-aux3-tap',
        instruction: 'Open Routing and set Aux 3 (Livestream) Source Tap to Post-Delay.',
        hint: 'In Routing > Bus/Aux Source Tap, change Aux 3 from Post-Preamp to Post-Delay.',
        guide: {
          target: 'routing-panel',
          screenTab: 'routing',
          cueText: 'Set Aux 3 Source Tap to Post-Delay.',
          whyText: 'Post-Delay sends full EQ, dynamics, and alignment delay out to your online audience.',
        },
        isSatisfied: (state) => state.auxSourceTap.Aux3 === 'Post-Delay',
      },
      {
        id: 'ls-ch1-comp',
        instruction: 'Select Pastor Headset (Ch 1) and engage its Compressor ON.',
        hint: 'Click green SEL on Ch 1, open Processing, and toggle Compressor ON for steady online speech levels.',
        guide: {
          target: 'strip-comp',
          screenTab: 'processing',
          channelId: 'ch1',
          cueText: 'Select Ch 1 and toggle COMP ON.',
          whyText: 'Compression keeps whispered prayers audible and loud points controlled on phone speakers.',
        },
        isSatisfied: (state) => state.channels.ch1.compOn,
      },
      {
        id: 'ls-usb-and-patch',
        instruction:
          'Open I/O, switch USB Mode to USB-B, and patch Aux 3 Output to USB / USB 1-2.',
        hint: 'SQ-Drive and USB-B cannot run together—switch USB Mode to USB-B, then route Aux 3 (Livestream) to USB / USB 1-2 for OBS.',
        guide: {
          target: 'io-outputs',
          screenTab: 'io',
          ioSubTab: 'outputs',
          cueText: 'Set USB-B; patch Aux 3 to USB 1-2.',
          whyText: 'OBS hears zero audio unless USB-B is active AND Aux 3 feeds USB 1-2.',
        },
        isSatisfied: (state) =>
          state.usbMode === 'USB-B' &&
          state.outputPatches.Aux3.target === 'USB' &&
          state.outputPatches.Aux3.socketPair === 'USB 1-2',
      },
      {
        id: 'ls-return-lr',
        instruction: 'Return Mix Select back to white/cyan LR.',
        hint: 'Click LR (beside the Master scribble strip) to exit Sends-on-Faders safely.',
        guide: {
          target: 'mix-lr',
          cueText: 'Click LR to return to Main Room.',
          whyText: 'Leaving Aux 3 selected risks changing the stream when riding sanctuary faders.',
        },
        isSatisfied: (state) =>
          state.activeMix === 'LR' &&
          !state.auxMasters.Aux3.muted &&
          areStreamSendsBalanced(state) &&
          state.auxSourceTap.Aux3 === 'Post-Delay' &&
          state.channels.ch1.compOn &&
          state.usbMode === 'USB-B' &&
          state.outputPatches.Aux3.target === 'USB' &&
          state.outputPatches.Aux3.socketPair === 'USB 1-2',
      },
    ],
    completionNote:
      'Broadcast-ready over USB-B / USB 1-2! All 8 band/speech sources sit safely in -12 to +2 dB, Aux 3 taps Post-Delay with Pastor compression active, USB Mode is USB-B (required for OBS), and you returned to LR. Fine-tune final OBS loudness toward -14 LUFS / -1.0 dBTP.',
  },
  {
    id: 'lab-amm-pastor-panel',
    title: 'Configure AMM Automixer for a 2-Mic Speaking Panel',
    category: 'walkthrough',
    difficulty: 'Intermediate',
    brief:
      'Two speakers are sharing the stage for a Q&A panel (Pastor Headset Ch 1 and Handheld Mic Ch 2), and someone accidentally left Lead Vocal (Ch 3) assigned to AMM! Open Utility > AMM. Always REMOVE singing vocals BEFORE turning AMM Master ON, keep stereo Keys (Ch 6) unassigned, assign Ch 1 and Ch 2, and then engage AMM Master.',
    whyThisLab:
      'Open panel mics cause hollow comb filtering and invite feedback. Removing singing vocals and stereo instruments before enabling AMM prevents the automixer from ducking your worship leader or piano live.',
    initialSetup: (base) => {
      const s = cloneState(base);
      s.activeScreen = 'processing';
      s.ammEnabled = false;
      s.channels.ch1.ammAssigned = false;
      s.channels.ch2.ammAssigned = false;
      s.channels.ch3.ammAssigned = true;
      s.channels.ch6.ammAssigned = false;
      return s;
    },
    steps: [
      {
        id: 'amm-open-setup',
        instruction: 'Open Utility > AMM on the SQ-5 touchscreen.',
        hint: 'Click Utility (7th key below the touchscreen) to open the AMM panel.',
        guide: {
          target: 'screen-tabs',
          screenTab: 'setup',
          utilityFocus: 'amm',
          cueText: 'Click Utility below the screen (AMM).',
          whyText: 'On the real SQ-5, AMM lives under Utility > AMM.',
        },
        isSatisfied: (state) =>
          state.activeScreen === 'setup' ||
          (state.ammEnabled && !state.channels.ch3.ammAssigned && !state.channels.ch6.ammAssigned),
      },
      {
        id: 'amm-remove-vocal',
        instruction:
          'Remove Lead Vocal (Ch 3) from AMM BEFORE turning AMM ON (keep Keys Ch 6 unassigned too).',
        hint: 'Click Ch 3 (Lead Vocal) off in the AMM assignment list so singing never gets ducked when someone speaks.',
        guide: {
          target: 'setup-amm',
          screenTab: 'setup',
          utilityFocus: 'amm',
          channelId: 'ch3',
          cueText: 'Remove Ch 3 Lead Vocal from AMM first.',
          whyText: 'Removing singing vocals before enabling AMM stops live ducking mistakes.',
        },
        isSatisfied: (state) =>
          !state.channels.ch3.ammAssigned && !state.channels.ch6.ammAssigned,
      },
      {
        id: 'amm-assign-speakers',
        instruction: 'Assign Pastor Headset (Ch 1) and Handheld Mic (Ch 2) to AMM.',
        hint: 'Toggle AMM assignment ON for Ch 1 and Ch 2 only—leave Ch 3 (Lead Vocal) and Ch 6 (Keys Stereo) unassigned.',
        guide: {
          target: 'setup-amm',
          screenTab: 'setup',
          utilityFocus: 'amm',
          cueText: 'Assign Ch 1 Pastor and Ch 2 Handheld.',
          whyText: 'AMM shares gain cleanly across spoken mics to cut room wash and feedback risk.',
        },
        isSatisfied: (state) =>
          state.channels.ch1.ammAssigned &&
          state.channels.ch2.ammAssigned &&
          !state.channels.ch3.ammAssigned &&
          !state.channels.ch6.ammAssigned,
      },
      {
        id: 'amm-enable-master',
        instruction: 'Now turn ON the AMM Automixer master switch.',
        hint: 'With only Ch 1 and Ch 2 assigned, toggle the AMM Master button ON inside Utility > AMM.',
        guide: {
          target: 'setup-amm',
          screenTab: 'setup',
          utilityFocus: 'amm',
          cueText: 'Turn AMM Master ON.',
          whyText: 'Engaging AMM last guarantees only your two speaking mics share gain.',
        },
        isSatisfied: (state) =>
          state.ammEnabled &&
          state.channels.ch1.ammAssigned &&
          state.channels.ch2.ammAssigned &&
          !state.channels.ch3.ammAssigned &&
          !state.channels.ch6.ammAssigned,
      },
    ],
    completionNote:
      'AMM is cleanly configured! You removed Lead Vocal (Ch 3) first, kept Keys (Ch 6) unassigned, grouped only the two speaking mics, and then turned AMM ON inside Utility > AMM.',
  },
  {
    id: 'lab-scene-safes',
    title: 'Protect Pastor Gain & IEMs with Global Filter + Channel Safe',
    category: 'walkthrough',
    difficulty: 'Intermediate',
    brief:
      'Scene 2 (Sermon / Teaching) is dangerous when unprotected—it overwrites Pastor (Ch 1) to MUTED with gain dropped to 10 dB, and slams Lead Vocal’s Aux 1 IEM send to -28 dB! Lock Global Filter > Preamps and Aux Sends to Block (keep Network locked too!), add Ch 1 to Channel Safes, then recall Scene 2 safely.',
    whyThisLab:
      'Recalling a sermon snapshot saves frantic button-mashing, yet one unprotected recall can mute the pastor mid-sentence and wipe out IEM balances. Practicing real-stakes protection proves your safes hold.',
    initialSetup: (base) => {
      const s = cloneState(base);
      s.activeScreen = 'processing';
      s.globalFilters = {
        preamps: false,
        ioPatch: false,
        network: true,
        mixConfig: false,
        auxSends: false,
      };
      s.channelSafes = [];
      s.activeScene = 1;
      s.channels.ch1.muted = false;
      s.channels.ch1.gainDb = 26;
      s.channels.ch3.sends.Aux1 = 0;
      return s;
    },
    steps: [
      {
        id: 'safes-open-scenes',
        instruction: 'Open the Scenes screen on the SQ-5 touchscreen.',
        hint: 'Click Scenes (5th key below the touchscreen).',
        guide: {
          target: 'screen-tabs',
          screenTab: 'scenes',
          cueText: 'Click Scenes below the screen.',
          whyText: 'Scenes holds Sunday snapshots along with Global Filter (Block) and Channel Safes.',
        },
        isSatisfied: (state) =>
          state.activeScreen === 'scenes' ||
          (state.globalFilters.preamps && state.globalFilters.auxSends),
      },
      {
        id: 'safes-global-filters',
        instruction:
          'Lock Preamps and Aux Sends in Global Filter (Block), keeping Network locked too.',
        hint: 'Inside Global Filter on Scenes, toggle Preamps and Aux Sends ON (Block). Leave Network locked ON so SQ4You and MixPad never disconnect!',
        guide: {
          target: 'scenes-safes',
          screenTab: 'scenes',
          cueText: 'Block Preamps & Aux Sends; keep Network.',
          whyText: 'Blocking Preamps and Aux Sends stops recalls from wiping gains or ear mixes.',
        },
        isSatisfied: (state) =>
          state.globalFilters.preamps &&
          state.globalFilters.auxSends &&
          state.globalFilters.network,
      },
      {
        id: 'safes-channel-ch1',
        instruction: 'Add Ch 1 (Pastor Headset) to Channel Safes.',
        hint: 'Toggle Ch 1 (Pastor Headset) ON inside Channel Safes so Scene 2 cannot mute or alter it.',
        guide: {
          target: 'scenes-safes',
          screenTab: 'scenes',
          channelId: 'ch1',
          cueText: 'Add Ch 1 Pastor to Channel Safes.',
          whyText: 'Channel Safes completely exempt the pastor’s mic from scene recalls.',
        },
        isSatisfied: (state) => state.channelSafes.includes('ch1'),
      },
      {
        id: 'safes-recall-scene2',
        instruction:
          'Recall Scene 2 (Sermon / Teaching) and verify Pastor stayed LIVE at 26 dB and Ch 3 Aux 1 stayed at 0 dB.',
        hint: 'Click Recall on Scene 2. Rhythm (MG 1), Vocals (MG 2), and Drums (MG 3) mute cleanly while your safes preserve Ch 1 and Aux 1.',
        guide: {
          target: 'scenes-list',
          screenTab: 'scenes',
          cueText: 'Recall Scene 2 (Sermon / Teaching).',
          whyText: 'Real-stakes recall proves your Block filters and Ch 1 Safe held firm.',
        },
        isSatisfied: (state) =>
          state.activeScene === 2 &&
          !state.channels.ch1.muted &&
          state.channels.ch1.gainDb === 26 &&
          state.channels.ch3.sends.Aux1 === 0 &&
          state.muteGroups[1] &&
          state.muteGroups[2] &&
          state.muteGroups[3] &&
          state.globalFilters.preamps &&
          state.globalFilters.auxSends &&
          state.globalFilters.network &&
          state.channelSafes.includes('ch1'),
      },
    ],
    completionNote:
      'Safes proven under fire! Without protection, Scene 2 would have muted Pastor, slashed gain to 10 dB, and dropped Ch 3’s Aux 1 IEM send to -28 dB. Blocking Preamps, Aux Sends, and Network plus safing Ch 1 kept everything rock-solid while MG 1–3 muted cleanly.',
  },
  {
    id: 'lab-dca-mutegroup-softkey',
    title: 'Assign DCA 1 (Vocals), MG 1 (Rhythm) & Ride Faders Safely',
    category: 'walkthrough',
    difficulty: 'Beginner',
    brief:
      'Set up clean Sunday grouping: assign Lead Vocal (Ch 3) and BGV 1 (Ch 4) to DCA 1 (Vocals), assign Rhythm instruments—Acoustic (Ch 5), Electric Guitar (Ch 7), and Bass (Ch 8)—to MG 1 (Rhythm) while leaving Keys (Ch 6) OUT so prayer pads stay live! Notice SK2 (Rhythm Mute) was left engaged from rehearsal—ride DCA 1 down gently, then disengage SK2 so the board returns worship-ready.',
    whyThisLab:
      'Smart DCAs and SoftKey Mute Groups let one hand handle fast worship transitions. Leaving Keys out of MG 1 keeps your prayer pad warm while Rhythm instruments silence in one tap.',
    initialSetup: (base) => {
      const s = cloneState(base);
      s.activeScreen = 'processing';
      s.channels.ch3.dca = null;
      s.channels.ch4.dca = null;
      s.channels.ch5.muteGroup = null;
      s.channels.ch6.muteGroup = null;
      s.channels.ch7.muteGroup = null;
      s.channels.ch8.muteGroup = null;
      s.dcaFaders[1] = 0;
      setMuteGroupWithSoftKey(s, 1, true);
      return s;
    },
    steps: [
      {
        id: 'dca-open-routing',
        instruction: 'Open the Routing screen on the SQ-5 touchscreen.',
        hint: 'Click Routing (2nd key below the touchscreen).',
        guide: {
          target: 'screen-tabs',
          screenTab: 'routing',
          cueText: 'Click Routing below the screen.',
          whyText: 'Routing assigns channels into DCAs, DCA faders, and Mute Groups.',
        },
        isSatisfied: (state) =>
          state.activeScreen === 'routing' ||
          (state.channels.ch3.dca === 1 && state.channels.ch4.dca === 1),
      },
      {
        id: 'dca-assign-vocals',
        instruction: 'Assign Lead Vocal (Ch 3) and BGV 1 (Ch 4) to DCA 1 (Vocals).',
        hint: 'Select Ch 3 and set DCA to 1 (Vocals) in Routing, then repeat for Ch 4.',
        guide: {
          target: 'routing-panel',
          screenTab: 'routing',
          channelId: 'ch3',
          cueText: 'Assign Ch 3 and Ch 4 to DCA 1.',
          whyText: 'DCA 1 lets one master fader trim all worship vocalists together smoothly.',
        },
        isSatisfied: (state) => state.channels.ch3.dca === 1 && state.channels.ch4.dca === 1,
      },
      {
        id: 'dca-assign-mg1',
        instruction:
          'Assign Acoustic (Ch 5), Electric Guitar (Ch 7), and Bass (Ch 8) to MG 1 (Rhythm)—leave Keys (Ch 6) unassigned!',
        hint: 'Assign Ch 5, Ch 7, and Ch 8 to Mute Group 1 (Rhythm). Watch them mute immediately because SK2 is engaged, while Keys (Ch 6) stays live for prayer!',
        guide: {
          target: 'routing-panel',
          screenTab: 'routing',
          channelId: 'ch5',
          cueText: 'Assign Ch 5, 7, 8 to MG 1 (not Keys!).',
          whyText: 'Excluding Keys from MG 1 lets your keyboard pad keep playing under prayer.',
        },
        isSatisfied: (state) =>
          state.channels.ch5.muteGroup === 1 &&
          state.channels.ch7.muteGroup === 1 &&
          state.channels.ch8.muteGroup === 1 &&
          state.channels.ch6.muteGroup !== 1,
      },
      {
        id: 'dca-ride-fader',
        instruction:
          'Ride the DCA 1 (Vocals) master fader below the main fader bank gently down between -24 dB and -3 dB (try -6 dB).',
        hint: 'Look directly below the main fader bank under "DCAs 1–5 of 8" and pull DCA 1 (Vocals) down from 0 dB to -3 dB or lower (staying above -24 dB).',
        guide: {
          target: 'routing-panel',
          cueText: 'Pull DCA 1 below main fader bank (-24..-3).',
          whyText: 'One DCA fader move balances both singers relative to each other instantly.',
        },
        isSatisfied: (state) => state.dcaFaders[1] <= -3 && state.dcaFaders[1] >= -24,
      },
      {
        id: 'dca-disengage-softkey2',
        instruction:
          'Press SK2 (Rhythm Mute) to disengage MG 1 so the board returns worship-ready.',
        hint: 'Click the lit SoftKey SK2 (Rhythm Mute, lower-left) back OFF so Acoustic, Electric, and Bass are unmuted for worship. You can always tap SK2 on/off during soundcheck to verify!',
        guide: {
          target: 'softkeys',
          cueText: 'Click lit SK2 back off for worship.',
          whyText: 'Always leave Mute Groups disengaged before service so the band starts live.',
        },
        isSatisfied: (state) => !state.muteGroups[1],
      },
    ],
    completionNote:
      'Worship-ready grouping! DCA 1 smoothly trims both worship vocals together, MG 1 mutes Rhythm (Ch 5, 7, 8) without killing Keys (Ch 6) prayer pads, and SK2 is disengaged so the console starts Sunday live and ready.',
  },
  {
    id: 'lab-virtual-soundcheck',
    title: 'Run USB-B Virtual Soundcheck & Restore "Sunday Live" Patch',
    category: 'walkthrough',
    difficulty: 'Advanced',
    brief:
      'Mid-week volunteer rehearsal! On a real SQ-5, USB Mode in Setup > Audio > USB is GLOBAL (NOT switched by Scenes!). Switch USB Mode to USB-B, recall Scene 4 (Virtual Soundcheck — Off-Service) to patch Ch 1–12 to USB 1–12, inspect multitrack levels on Meters, then restore the exact "Sunday Live" patch (Local 1, 2, 15 + SLink 1–9) while KEEPING USB Mode on USB-B so OBS keeps receiving Aux 3 Livestream!',
    whyThisLab:
      'Leaving Virtual Soundcheck patched after Thursday rehearsal is a top Sunday morning panic. Equally important: USB Mode (SQ-Drive vs USB-B) is global in Setup > Audio > USB—not stored per Scene—so restoring live inputs while keeping USB-B active keeps OBS alive.',
    initialSetup: (base) => {
      const s = cloneState(base);
      s.activeScreen = 'processing';
      s.activeScene = 1;
      s.usbMode = 'SQ-Drive';
      s.globalFilters.ioPatch = false;
      return s;
    },
    steps: [
      {
        id: 'vsc-recall-scene4',
        instruction:
          'Switch global USB Mode to USB-B (Setup > Audio > USB or I/O), then open Scenes and recall Scene 4 (Virtual Soundcheck — Off-Service).',
        hint: 'Scene 4 only patches inputs Ch 1–12 to USB 1–12—it does NOT switch global USB Mode! Toggle USB-B in Setup > Audio > USB (or I/O), then recall Scene 4.',
        guide: {
          target: 'scenes-list',
          screenTab: 'scenes',
          cueText: 'Set USB-B (global), recall Scene 4.',
          whyText: 'USB Mode lives globally in Setup > Audio > USB; Scene 4 is parked outside SK7 so volunteers only trigger VSC off-service.',
        },
        isSatisfied: (state) => state.activeScene === 4 && state.usbMode === 'USB-B',
      },
      {
        id: 'vsc-open-meters',
        instruction: 'Open the Meters screen to confirm all 12 recorded tracks show playback signal.',
        hint: 'Click Meters (3rd key below the touchscreen) while USB-B and USB 1–12 are active to check the multitrack meter bridge.',
        guide: {
          target: 'meters-panel',
          screenTab: 'meters',
          cueText: 'Click Meters to check USB playback.',
          whyText: 'Meters confirms every recorded channel is returning cleanly from the DAW.',
        },
        isSatisfied: (state) =>
          (state.activeScreen === 'meters' &&
            state.usbMode === 'USB-B' &&
            areAllChannelsPatchedToUsb(state)) ||
          (state.usbMode === 'USB-B' && isSundayLivePatchRestored(state)),
      },
      {
        id: 'vsc-restore-live-patch',
        instruction:
          'Open I/O and restore the exact "Sunday Live" patch (Local 1/2/15 + SLink 1–9) while KEEPING USB Mode on USB-B.',
        hint: 'Click Restore "Sunday Live" Patch on I/O Inputs. Do NOT click "Patch All to SLink" and do NOT switch off USB-B—OBS needs USB-B active on Sunday!',
        guide: {
          target: 'io-inputs',
          screenTab: 'io',
          ioSubTab: 'inputs',
          cueText: 'Restore "Sunday Live" (keep USB-B!).',
          whyText: 'Restoring the real patch revives stage mics while USB-B keeps OBS live.',
        },
        isSatisfied: (state) =>
          state.usbMode === 'USB-B' && isSundayLivePatchRestored(state),
      },
      {
        id: 'vsc-return-processing',
        instruction: 'Return the touchscreen to Processing (Home View).',
        hint: 'Click Processing (far-left key below the touchscreen) so the desk is left tidy for Sunday morning (and recall Scene 1 before service once ready).',
        guide: {
          target: 'screen-tabs',
          screenTab: 'processing',
          cueText: 'Click Processing to finish cleanly.',
          whyText: 'Returning to Processing leaves the desk ready for the Sunday morning tech.',
        },
        isSatisfied: (state) =>
          state.activeScreen === 'processing' &&
          state.usbMode === 'USB-B' &&
          isSundayLivePatchRestored(state),
      },
    ],
    completionNote:
      'Virtual Soundcheck wrapped cleanly! Live inputs are restored to Local 1/2/15 + SLink 1–9, USB-B stays active so OBS keeps receiving Aux 3 over USB 1-2, and the screen is back on Processing. (If your church sends OBS via analog/Dante instead, switch back to SQ-Drive.)',
  },

  // ── 4 Experienced-Tech Transition Labs ────────────────────────────────────
  {
    id: 'lab-pro-dual-sq-tieline',
    title: 'Pro Lab: Hot Kick -20 dB Pad, Muting & Dual-SQ Preamp Safes',
    category: 'walkthrough',
    difficulty: 'Advanced',
    brief:
      'A heavy-hitting drummer on Kick (Ch 9) is slamming the analog preamp right into the red -3 dBFS Peak LED even at +5 dB gain! Remember the Dual-SQ Gain Master rule: on split FOH + Broadcast desks over SLink tie lines, ONLY the Gain Master console adjusts analog gain/pad/+48V while the secondary desk trims digitally and blocks Preamps. Mute Ch 9 FIRST, engage the -20 dB Pad, re-stage gain to +10 dB (-18 dBFS nominal), unmute, and lock Global Filter > Preamps (Block).',
    whyThisLab:
      'Engaging a -20 dB Pad live without muting creates a loud thump in subwoofers, while unblocked preamp recalls can wreck both desks in a Dual-SQ SLink split. Muting first, padding, re-staging, and locking Preamps keeps loud drums punchy and distortion-free.',
    initialSetup: (base) => {
      const s = cloneState(base);
      s.activeScreen = 'processing';
      s.selectedChannelId = 'ch1';
      s.channels.ch9.nominalInputDb = -8;
      s.channels.ch9.gainDb = 5;
      s.channels.ch9.pad20db = false;
      s.channels.ch9.muted = false;
      s.globalFilters.preamps = false;
      return s;
    },
    steps: [
      {
        id: 'pro1-mute-ch9',
        instruction:
          'Mute Kick (Ch 9) FIRST before touching the -20 dB Pad switch.',
        hint: 'Click the red MUTE button on strip 9 (Kick). Always mute before toggling pads or +48V so the PA subs never take a switch pop.',
        guide: {
          target: 'fader-mute',
          channelId: 'ch9',
          cueText: 'Mute Ch 9 Kick first for safety.',
          whyText: 'Hardware pad relays can thump subwoofers if switched while the channel is live.',
        },
        isSatisfied: (state) => state.channels.ch9.muted,
      },
      {
        id: 'pro1-kick-pad',
        instruction:
          'Select Ch 9 (Kick) and engage the -20 dB Pad to drop the clipping meter to -23 dBFS.',
        hint: 'Click green SEL on Ch 9, then toggle -20 dB Pad ON in Preamp processing—the Peak LED drops straight out of red!',
        guide: {
          target: 'strip-pad',
          screenTab: 'processing',
          channelId: 'ch9',
          cueText: 'Select Ch 9, toggle -20 dB Pad ON.',
          whyText: 'The -20 dB Pad attenuates a hot kick before the preamp so it stops clipping.',
        },
        isSatisfied: (state) => state.channels.ch9.pad20db,
      },
      {
        id: 'pro1-gain-and-unmute',
        instruction:
          'Raise Ch 9 Gain to ~10 dB (8–12 dB for -18 dBFS nominal) and unmute Kick.',
        hint: 'With Pad ON, dial Gain from +5 dB up to +10 dB (-8 + 10 - 20 = -18 dBFS clean!), then click Ch 9 MUTE off.',
        guide: {
          target: 'strip-gain',
          screenTab: 'processing',
          channelId: 'ch9',
          cueText: 'Set Ch 9 Gain to 8–12 dB, unmute.',
          whyText: 'Re-staging right into -18 dBFS puts Kick back in the sweet spot before unmuting.',
        },
        isSatisfied: (state) =>
          state.channels.ch9.pad20db &&
          state.channels.ch9.gainDb >= 8 &&
          state.channels.ch9.gainDb <= 12 &&
          !state.channels.ch9.muted,
      },
      {
        id: 'pro1-lock-preamps',
        instruction: 'Open Scenes and lock Global Filter > Preamps (Block).',
        hint: 'Switch to Scenes and turn ON Global Filter > Preamps so pad, gain, +48V, and polarity survive every recall.',
        guide: {
          target: 'scenes-safes',
          screenTab: 'scenes',
          cueText: 'Lock Preamps (Block) in Global Filter.',
          whyText: 'Blocking Preamps keeps an old scene from switching off your -20 dB Pad mid-service.',
        },
        isSatisfied: (state) => state.globalFilters.preamps,
      },
    ],
    completionNote:
      'Textbook preamp rescue! You caught pre-comp clipping on the Kick Peak LED, muted before toggling the -20 dB Pad, re-staged gain cleanly to -18 dBFS nominal, unmuted, and blocked Preamps in Global Filter — upholding the Dual-SQ Gain Master rule so scene recalls never overwrite analog gain, pad, or +48V.',
  },
  {
    id: 'lab-pro-scene-safes-deep',
    title: 'Channel Safe vs Global Filter (Allow/Block): Prayer Transition',
    category: 'walkthrough',
    difficulty: 'Advanced',
    brief:
      'Veteran techs often look for one global "Recall Safe" switch. On the SQ-5, compare Global Filter (Block applies to ALL scenes across parameter categories) against Channel Safes (full exemption for VIP channels). Block I/O Patch and Network globally, add BOTH Pastor (Ch 1) AND Keys pad (Ch 6) to Channel Safes, and recall Scene 3 (Prayer & Ministry) cleanly.',
    whyThisLab:
      'Mission 11 showed how Preamps and Aux Sends protect Sermon recalls. Here you protect infrastructure (I/O Patch + Network so SQ4You stays connected) alongside two VIP channels—Pastor and Keys prayer pad—across Scene 3.',
    initialSetup: (base) => {
      const s = cloneState(base);
      s.activeScreen = 'processing';
      s.activeScene = 1;
      s.globalFilters = {
        preamps: true,
        ioPatch: false,
        network: false,
        mixConfig: false,
        auxSends: true,
      };
      s.channelSafes = [];
      s.channels.ch1.muted = false;
      s.channels.ch6.muted = false;
      s.channels.ch6.muteGroup = null;
      return s;
    },
    steps: [
      {
        id: 'pro2-filter-io-network',
        instruction:
          'Open Scenes and set Global Filter for I/O Patch AND Network to Block (ON).',
        hint: 'On Scenes > Global Filter, lock I/O Patch and Network so recalls can never drop stagebox routing, MixPad, or SQ4You.',
        guide: {
          target: 'scenes-safes',
          screenTab: 'scenes',
          cueText: 'Block I/O Patch & Network globally.',
          whyText: 'Global Filter blocks entire parameter categories across every scene recall.',
        },
        isSatisfied: (state) => state.globalFilters.ioPatch && state.globalFilters.network,
      },
      {
        id: 'pro2-safe-ch1',
        instruction: 'Add Ch 1 (Pastor Headset) to Channel Safes.',
        hint: 'Toggle Ch 1 ON inside the Channel Safes list on Scenes.',
        guide: {
          target: 'scenes-safes',
          screenTab: 'scenes',
          channelId: 'ch1',
          cueText: 'Safe Ch 1 Pastor Headset.',
          whyText: 'Channel Safes isolate VIP channels regardless of per-scene snapshot states.',
        },
        isSatisfied: (state) => state.channelSafes.includes('ch1'),
      },
      {
        id: 'pro2-safe-ch6',
        instruction: 'Add Ch 6 (Keys Stereo) to Channel Safes so the prayer pad never drops.',
        hint: 'Toggle Ch 6 (Keys Stereo) ON inside Channel Safes next to Ch 1.',
        guide: {
          target: 'scenes-safes',
          screenTab: 'scenes',
          channelId: 'ch6',
          cueText: 'Safe Ch 6 Keys Stereo pad.',
          whyText: 'Safing Keys guarantees smooth prayer underscoring never cuts out on scene changes.',
        },
        isSatisfied: (state) => state.channelSafes.includes('ch6'),
      },
      {
        id: 'pro2-recall-scene3',
        instruction:
          'Recall Scene 3 (Prayer & Ministry) while keeping I/O Patch/Network blocked and Ch 1 & Ch 6 safed.',
        hint: 'Click Recall on Scene 3. Rhythm (MG 1), Vocals (MG 2), and Drums (MG 3) mute cleanly while Pastor and Keys stay live.',
        guide: {
          target: 'scenes-list',
          screenTab: 'scenes',
          cueText: 'Recall Scene 3 (Prayer & Ministry).',
          whyText: 'Combining Block filters and Channel Safes handles live prayer transitions effortlessly.',
        },
        isSatisfied: (state) =>
          state.activeScene === 3 &&
          !state.channels.ch1.muted &&
          !state.channels.ch6.muted &&
          state.muteGroups[1] &&
          state.muteGroups[2] &&
          state.muteGroups[3] &&
          state.globalFilters.ioPatch &&
          state.globalFilters.network &&
          state.channelSafes.includes('ch1') &&
          state.channelSafes.includes('ch6'),
      },
    ],
    completionNote:
      'Clear mental model! Global Filter (Allow/Block) locks console-wide categories like I/O Patch and Network across every recall, while Channel Safes fully exempt VIP channels like Pastor (Ch 1) and Keys pad (Ch 6) during Prayer & Ministry.',
  },
  {
    id: 'lab-pro-fx-bus-config',
    title: 'Configure 9 Aux / 3 Group Split, Tap Points & Plate Reverb',
    category: 'walkthrough',
    difficulty: 'Advanced',
    brief:
      'WARNING: Changing SQ-5 Bus Config mutes ALL live audio for ~2 seconds while the FPGA core rebuilds—only ever do this BEFORE service! Re-allocate the 12 stereo buses to the standard 9 Aux / 3 Group church split (matching Lesson 11), set Aux 1 to Post-EQ, set Aux 3 to Post-Delay, and tighten FX 1 Plate decay into 1.2–2.2 s.',
    whyThisLab:
      'Pre-service bus planning gives plenty of stereo IEMs plus 3 stereo Audio Groups (e.g., Drums, Vocals, Band)—while knowing the 2-second mute warning saves you from accidentally silencing a live sanctuary. Tighter 1.2–2.2 s plate tails keep worship lyrics clear.',
    initialSetup: (base) => {
      const s = cloneState(base);
      s.activeScreen = 'processing';
      s.busConfig = { auxCount: 8, groupCount: 4 };
      s.auxSourceTap.Aux1 = 'Post-Delay';
      s.auxSourceTap.Aux3 = 'Post-Preamp';
      s.fxDecaySec = 4.5;
      return s;
    },
    steps: [
      {
        id: 'pro3-bus-config',
        instruction:
          'Pre-service only (2-second live-audio mute!): set Bus Config to 9 Aux / 3 Group.',
        hint: 'Open Setup > Mixer Config (Bus Config) and set Aux Count to 9 (3 Groups). Never touch this mid-service—applying it drops all console audio for ~2 seconds!',
        guide: {
          target: 'setup-bus',
          screenTab: 'setup',
          cueText: 'Set 9 Aux / 3 Group (pre-service only!).',
          whyText: '9 Aux / 3 Group matches our church rig—remember the ~2-second mute when reconfiguring.',
        },
        isSatisfied: (state) =>
          state.busConfig.auxCount === 9 && state.busConfig.groupCount === 3,
      },
      {
        id: 'pro3-aux1-tap',
        instruction: 'Open Routing and set Aux 1 (WL IEM) Source Tap to Post-EQ.',
        hint: 'In Routing > Bus/Aux Source Tap, switch Aux 1 from Post-Delay to Post-EQ.',
        guide: {
          target: 'routing-panel',
          screenTab: 'routing',
          cueText: 'Set Aux 1 Source Tap to Post-EQ.',
          whyText: 'Post-EQ sends clean HPF/EQ to ears without FOH compression shifting dynamics.',
        },
        isSatisfied: (state) => state.auxSourceTap.Aux1 === 'Post-EQ',
      },
      {
        id: 'pro3-aux3-tap',
        instruction: 'Set Aux 3 (Livestream) Source Tap to Post-Delay.',
        hint: 'In Routing > Bus/Aux Source Tap, switch Aux 3 from Post-Preamp to Post-Delay.',
        guide: {
          target: 'routing-panel',
          screenTab: 'routing',
          cueText: 'Set Aux 3 Source Tap to Post-Delay.',
          whyText: 'Post-Delay feeds full EQ, compression, and delay processing to online viewers.',
        },
        isSatisfied: (state) => state.auxSourceTap.Aux3 === 'Post-Delay',
      },
      {
        id: 'pro3-fx-decay',
        instruction:
          'Open FX and dial FX 1 Vocal Plate decay into the realistic 1.2–2.2 s window.',
        hint: 'Lower Decay from 4.5 s to between 1.2 s and 2.2 s (around 1.6–1.8 s sounds natural in reflective church rooms without getting robotic like 0.2 s).',
        guide: {
          target: 'fx-panel',
          screenTab: 'fx',
          cueText: 'Dial FX 1 Decay into 1.2–2.2 s.',
          whyText: 'Too long (4.5 s) smears lyrics; too short (0.2 s) sounds stiff and unnatural.',
        },
        isSatisfied: (state) => state.fxDecaySec >= 1.2 && state.fxDecaySec <= 2.2,
      },
    ],
    completionNote:
      'Church-standard architecture ready! You configured the 9 Aux / 3 Group split (knowing the ~2-second pre-service mute rule), aligned Aux 1 (Post-EQ) and Aux 3 (Post-Delay) tap points, and dialed FX 1 Plate into a musical 1.2–2.2 s tail.',
  },
  {
    id: 'lab-pro-rescue-botched',
    title: 'Rescue a Botched Volunteer Show',
    category: 'walkthrough',
    difficulty: 'Advanced',
    brief:
      'It is 8:50 AM and last night’s Virtual Soundcheck left the SQ-5 in chaos: stuck on Layer F, mixing Aux 2, sitting on Setup, ALL 12 channels patched to USB 1–12, MG 2 (Vocals) muted, Global Filter (Preamps, I/O Patch, Aux Sends, and Network) unlocked, and Ch 1 missing from Channel Safes. Restore full Sunday operation—and keep USB-B active for OBS!',
    whyThisLab:
      'Sunday morning handovers rarely come neatly reset. Clearing every classic trap in one calm sequence—Panic Reset, exact Sunday Live patch (keeping USB-B!), unmuting Vocals, locking Network, and safing Pastor—saves the service before doors open.',
    initialSetup: (base) => {
      const s = cloneState(base);
      s.activeLayer = 'F';
      s.activeMix = 'Aux2';
      s.activeScreen = 'setup';
      s.usbMode = 'USB-B';
      for (const id of s.channelOrder) {
        const ch = s.channels[id];
        s.channels[id].source = 'USB';
        s.channels[id].socket = ch.number;
      }
      setMuteGroupWithSoftKey(s, 2, true);
      s.globalFilters.network = false;
      s.channelSafes = [];
      return s;
    },
    steps: [
      {
        id: 'pro4-panic-reset',
        instruction: 'Run the Panic Reset: switch to Layer A, white/cyan LR, and exit Setup to Processing.',
        hint: 'Click Layer A (bottom-left), press LR (far right, beside Master scribble strip), and click Processing (far-left key below the touchscreen).',
        guide: {
          target: 'layer-bar',
          cueText: 'Set Layer A, LR, and Processing.',
          whyText: 'Getting back to Home Base stops you from chasing hidden strips or editing monitors.',
        },
        isSatisfied: (state) =>
          state.activeLayer === 'A' &&
          state.activeMix === 'LR' &&
          (state.activeScreen === 'processing' ||
            (isSundayLivePatchRestored(state) &&
              state.usbMode === 'USB-B' &&
              !state.muteGroups[2] &&
              state.globalFilters.preamps &&
              state.globalFilters.ioPatch &&
              state.globalFilters.auxSends &&
              state.globalFilters.network &&
              state.channelSafes.includes('ch1'))),
      },
      {
        id: 'pro4-restore-sunday-patch',
        instruction:
          'Open I/O and restore the exact "Sunday Live" patch (Local 1/2/15 + SLink 1–9) while keeping USB-B active.',
        hint: 'Click Restore "Sunday Live" Patch on I/O Inputs. Do NOT click "Patch All to SLink" and do NOT switch off USB-B (OBS needs it for Aux 3!).',
        guide: {
          target: 'io-inputs',
          screenTab: 'io',
          ioSubTab: 'inputs',
          cueText: 'Restore "Sunday Live" (keep USB-B!).',
          whyText: 'Restoring the real patch revives stage and booth mics without killing the livestream.',
        },
        isSatisfied: (state) => isSundayLivePatchRestored(state) && state.usbMode === 'USB-B',
      },
      {
        id: 'pro4-clear-mg2',
        instruction: 'Clear MG 2 (Vocals Mute Group) so singers can be heard.',
        hint: 'Click the lit SoftKey SK3 (Vox Mute, lower-left) off to unmute Lead Vocal and BGV.',
        guide: {
          target: 'softkeys',
          cueText: 'Click lit SK3 (Vox Mute) back off.',
          whyText: 'An engaged Mute Group 2 silences every singer even when strip mutes look off.',
        },
        isSatisfied: (state) => !state.muteGroups[2],
      },
      {
        id: 'pro4-lock-network-safe-ch1',
        instruction:
          'Open Scenes, lock Preamps, I/O Patch, Aux Sends, AND Network in Global Filter (Block), and add Pastor (Ch 1) to Channel Safes.',
        hint: 'On Scenes > Global Filter, turn ON Preamps, I/O Patch, Aux Sends, and Network so recalls cannot wreck gains, patching, IEMs, or SQ4You/MixPad; then toggle Ch 1 (Pastor Headset) ON in Channel Safes.',
        guide: {
          target: 'scenes-safes',
          screenTab: 'scenes',
          channelId: 'ch1',
          cueText: 'Block Preamps/IO/Aux/Net & safe Ch 1.',
          whyText: 'Locking all four critical categories protects soundcheck while safing Ch 1 protects the sermon.',
        },
        isSatisfied: (state) =>
          state.globalFilters.preamps &&
          state.globalFilters.ioPatch &&
          state.globalFilters.auxSends &&
          state.globalFilters.network &&
          state.channelSafes.includes('ch1'),
      },
    ],
    completionNote:
      'Sunday morning saved before doors opened! You cleared Layer F, Aux 2, Setup, leftover full-USB patching (keeping USB-B active for OBS!), engaged MG 2, locked Preamps, I/O Patch, Aux Sends, and Network globally, and safed the Pastor channel.',
  },

  // ── 2 Diagnostic Puzzles ──────────────────────────────────────────────────
  {
    id: 'puzzle-silent-livestream',
    title: 'Diagnostic Lab: Livestream Has Zero Audio',
    category: 'puzzle',
    difficulty: 'Advanced',
    brief:
      'Worship starts in 2 minutes. The room sounds great, yet OBS shows ZERO audio on the Livestream feed (Aux 3). Follow the signal path in order—channel sends, bus master, USB mode, and exact USB 1-2 output patch—to bring the stream back cleanly, then return to LR.',
    whyThisLab:
      'A dead livestream 2 minutes before worship is a classic Sunday stress test. Tracing strictly from source sends → bus master → USB mode → output socket fixes every silent feed fast with zero guesswork.',
    initialSetup: (base) => {
      const s = cloneState(base);
      s.activeScreen = 'processing';
      s.activeMix = 'LR';
      s.usbMode = 'SQ-Drive';
      s.auxMasters.Aux3.muted = true;
      s.channels.ch1.sends.Aux3 = -60;
      s.channels.ch3.sends.Aux3 = -60;
      s.outputPatches.Aux3 = {
        ...s.outputPatches.Aux3,
        target: 'Local',
        socketPair: 'Out 5-6',
      };
      return s;
    },
    steps: [
      {
        id: 'diag-ls-sends',
        instruction:
          'Trace source sends first: open Aux 3 and bring Pastor (Ch 1) & Lead Vocal (Ch 3) into -12 to +2 dB.',
        hint: 'Click Aux 3 (Stream) in Mix Select, then raise Ch 1 and Ch 3 sends from -∞ into the safe -12 to +2 dB zone.',
        guide: {
          target: 'mix-aux3',
          cueText: 'Select Aux 3; set Ch 1 & 3 (-12..+2).',
          whyText: 'Tracing from the inputs verifies audio actually enters the Aux 3 bus first.',
        },
        isSatisfied: (state) =>
          state.channels.ch1.sends.Aux3 >= -12 &&
          state.channels.ch1.sends.Aux3 <= 2 &&
          state.channels.ch3.sends.Aux3 >= -12 &&
          state.channels.ch3.sends.Aux3 <= 2,
      },
      {
        id: 'diag-ls-unmute',
        instruction: 'Now check and unmute the Aux 3 (Livestream) Master.',
        hint: 'Look at the Aux 3 Master strip on the right—click the red MUTE button off.',
        guide: {
          target: 'aux-master',
          cueText: 'Click red MUTE on Aux 3 Master off.',
          whyText: 'Even healthy channel sends go nowhere if the bus master stays muted.',
        },
        isSatisfied: (state) => !state.auxMasters.Aux3.muted,
      },
      {
        id: 'diag-ls-usb-and-patch',
        instruction:
          'Open I/O, switch USB Mode to USB-B, and patch Aux 3 Output to USB / USB 1-2.',
        hint: 'Inspect both USB Mode (must be USB-B, not SQ-Drive!) and Aux 3 Output Patch (must be USB AND socket pair USB 1-2, not Out 5-6 or USB 3-4).',
        guide: {
          target: 'io-outputs',
          screenTab: 'io',
          ioSubTab: 'outputs',
          cueText: 'Set USB-B; patch Aux 3 to USB 1-2.',
          whyText: 'OBS receives silence if USB Mode is SQ-Drive or Aux 3 points to the wrong socket pair.',
        },
        isSatisfied: (state) =>
          state.usbMode === 'USB-B' &&
          state.outputPatches.Aux3.target === 'USB' &&
          state.outputPatches.Aux3.socketPair === 'USB 1-2',
      },
      {
        id: 'diag-ls-return-lr',
        instruction: 'Return Mix Select back to white/cyan LR.',
        hint: 'Click LR (beside the Master scribble strip) once OBS meters come alive.',
        guide: {
          target: 'mix-lr',
          cueText: 'Click LR to exit Aux 3 safely.',
          whyText: 'Returning to LR prevents accidental stream tweaks during your next room move.',
        },
        isSatisfied: (state) =>
          state.activeMix === 'LR' &&
          state.channels.ch1.sends.Aux3 >= -12 &&
          state.channels.ch1.sends.Aux3 <= 2 &&
          state.channels.ch3.sends.Aux3 >= -12 &&
          state.channels.ch3.sends.Aux3 <= 2 &&
          !state.auxMasters.Aux3.muted &&
          state.usbMode === 'USB-B' &&
          state.outputPatches.Aux3.target === 'USB' &&
          state.outputPatches.Aux3.socketPair === 'USB 1-2',
      },
    ],
    completionNote:
      'Livestream signal restored in proper signal-flow order: Channel Sends (-12 to +2 dB) → Bus Master unmute → USB Mode (USB-B) → Output Patch (USB / USB 1-2) → Return to LR.',
  },
  {
    id: 'puzzle-stagebox-mismatch',
    title: 'Diagnostic Lab: Dead Mics, Silent Condensers & Thin Kick',
    category: 'puzzle',
    difficulty: 'Advanced',
    brief:
      'Soundcheck is falling behind: Lead Vocal (Ch 3) and Acoustic DI (Ch 5) read completely silent on their input meters, the condenser Overheads (Ch 11) show zero signal, and Kick (Ch 9) loses low end whenever the Overheads come up. Follow the signal path to diagnose and fix each fault safely—protecting speakers before changing preamp power.',
    whyThisLab:
      'Real soundchecks give you symptoms, not labeled answers. Checking input meters, verifying exact stagebox sockets, muting before phantom power, and catching inverted polarity fixes the most common Sunday mysteries fast.',
    initialSetup: (base) => {
      const s = cloneState(base);
      s.activeScreen = 'processing';
      s.activeMix = 'LR';
      s.channels.ch3.source = 'Local';
      s.channels.ch3.socket = 5;
      s.channels.ch5.source = 'Local';
      s.channels.ch5.socket = 7;
      s.channels.ch11.muted = false;
      s.channels.ch11.phantom48v = false;
      s.channels.ch9.polarityInvert = true;
      return s;
    },
    steps: [
      {
        id: 'diag-sm-slink',
        instruction:
          'Trace the silent meters on I/O Inputs: restore Ch 3 (Lead Vocal) to SLink socket 1 and Ch 5 (Acoustic DI) to SLink socket 3.',
        hint: 'Lead Vocal plugs into AR2412 socket 1 and Acoustic DI into socket 3—fix both Source (Local → SLink) and exact Socket #.',
        guide: {
          target: 'io-inputs',
          screenTab: 'io',
          ioSubTab: 'inputs',
          cueText: 'Patch Ch 3 → SLink 1, Ch 5 → SLink 3.',
          whyText: 'A mismatched source or socket leaves a live stage mic reading a dead empty input.',
        },
        isSatisfied: (state) =>
          state.channels.ch3.source === 'SLink' &&
          state.channels.ch3.socket === 1 &&
          state.channels.ch5.source === 'SLink' &&
          state.channels.ch5.socket === 3,
      },
      {
        id: 'diag-sm-mute-ch11',
        instruction:
          'Mute Overheads (Ch 11) FIRST before touching phantom power on the condenser mics.',
        hint: 'Click the MUTE button on strip 11 (Overheads) so it lights red before enabling +48V.',
        guide: {
          target: 'fader-mute',
          channelId: 'ch11',
          cueText: 'Mute Ch 11 Overheads before +48V.',
          whyText: 'Switching +48V on an open mic can send a sharp pop straight into speakers and IEMs.',
        },
        isSatisfied: (state) => state.channels.ch11.muted,
      },
      {
        id: 'diag-sm-48v',
        instruction: 'Select Ch 11 (Overheads) and turn +48V Phantom Power ON.',
        hint: 'With Ch 11 still muted, go to Processing > Preamp and switch +48V ON so the condenser mics wake up.',
        guide: {
          target: 'strip-48v',
          screenTab: 'processing',
          channelId: 'ch11',
          cueText: 'Select Ch 11, toggle +48V ON.',
          whyText: 'Condenser microphones require +48V phantom power or they pass zero signal.',
        },
        isSatisfied: (state) => state.channels.ch11.phantom48v,
      },
      {
        id: 'diag-sm-polarity',
        instruction:
          'Inspect Kick (Ch 9) Preamp and fix the polarity fault causing low-end cancellation.',
        hint: 'Select Ch 9 (Kick) and switch Polarity Invert (Ø) OFF so Kick reinforces Overheads in phase instead of canceling low end.',
        guide: {
          target: 'strip-polarity',
          screenTab: 'processing',
          channelId: 'ch9',
          cueText: 'Select Ch 9, turn Ø Polarity OFF.',
          whyText: 'Inverted polarity cancels Kick low end when summed with drum overhead bleed.',
        },
        isSatisfied: (state) => !state.channels.ch9.polarityInvert,
      },
      {
        id: 'diag-sm-unmute-ch11',
        instruction: 'Now that +48V has settled, unmute Overheads (Ch 11) for soundcheck.',
        hint: 'Click the red MUTE button off on strip 11 (Overheads) to return the condenser mics live.',
        guide: {
          target: 'fader-mute',
          channelId: 'ch11',
          cueText: 'Unmute Ch 11 Overheads cleanly.',
          whyText: 'Unmuting after +48V stabilizes brings condensers live with zero speaker pop.',
        },
        isSatisfied: (state) =>
          !state.channels.ch11.muted &&
          state.channels.ch11.phantom48v &&
          !state.channels.ch9.polarityInvert,
      },
    ],
    completionNote:
      'Sharp symptom-driven troubleshooting! Restoring exact SLink sockets (Ch 3 → 1, Ch 5 → 3), muting before switching +48V on condensers, fixing Kick polarity (Ø), and unmuting cleanly afterward solved all three soundcheck faults safely.',
  },
];
