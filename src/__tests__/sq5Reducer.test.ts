import { describe, expect, it } from 'vitest';
import { SIMULATOR_MISSIONS } from '../data/missions';
import {
  MIX_BUTTONS,
  SQ5_METER_LADDER_SEGMENTS,
  getBusMeterDb,
} from '../components/simulator/simulatorConfig';
import {
  BASELINE_CHANNEL_PATCH,
  createInitialSQ5State,
  getChannelCompGrDb,
  getChannelMeterDb,
  getChannelOutputMeterDb,
  isChannelMutedByGroup,
  SQ5_DCA_LABELS,
  SQ5_MUTE_GROUP_LABELS,
  sq5Reducer,
  type SQ5Action,
} from '../state/sq5Reducer';
import type { SQ5ConsoleState } from '../types/domain';

function applyActions(initial: SQ5ConsoleState, actions: SQ5Action[]): SQ5ConsoleState {
  return actions.reduce((state, action) => sq5Reducer(state, action), initial);
}

describe('sq5Reducer', () => {
  it('initializes canonical DCA labels (1–8), Mute Group labels (1–4), and 8 SoftKeys', () => {
    const initial = createInitialSQ5State();

    expect(SQ5_DCA_LABELS).toEqual({
      1: 'Vocals',
      2: 'Band',
      3: 'Drums',
      4: 'Speaking',
      5: 'Media',
      6: 'DCA 6',
      7: 'DCA 7',
      8: 'DCA 8',
    });

    expect(SQ5_MUTE_GROUP_LABELS).toEqual({
      1: 'Rhythm',
      2: 'Vocals',
      3: 'Drums',
      4: 'Media',
    });

    // Pastor (ch1), Handheld (ch2), and Keys (ch6) are NOT assigned to any Mute Group
    expect(initial.channels.ch1.dca).toBe(4);
    expect(initial.channels.ch1.muteGroup).toBeNull();
    expect(initial.channels.ch2.dca).toBe(4);
    expect(initial.channels.ch2.muteGroup).toBeNull();
    expect(initial.channels.ch6.dca).toBe(2);
    expect(initial.channels.ch6.muteGroup).toBeNull();

    // Canonical channel assignments
    expect(initial.channels.ch3.dca).toBe(1);
    expect(initial.channels.ch3.muteGroup).toBe(2);
    expect(initial.channels.ch5.dca).toBe(2);
    expect(initial.channels.ch5.muteGroup).toBe(1);
    expect(initial.channels.ch9.dca).toBe(3);
    expect(initial.channels.ch9.muteGroup).toBe(3);
    expect(initial.channels.ch12.dca).toBe(5);
    expect(initial.channels.ch12.muteGroup).toBe(4);

    // 8 canonical SoftKeys
    expect(initial.softKeys).toHaveLength(8);
    expect(initial.softKeys.map((sk) => ({ id: sk.id, label: sk.label, action: sk.action }))).toEqual([
      { id: 1, label: 'Tap Tempo', action: 'tap-tempo' },
      { id: 2, label: 'Rhythm Mute', action: 'mute-group-1' },
      { id: 3, label: 'Vox Mute', action: 'mute-group-2' },
      { id: 4, label: 'Drums Mute', action: 'mute-group-3' },
      { id: 5, label: 'Talkback', action: 'talkback' },
      { id: 6, label: 'SQ-Drive Rec', action: 'sq-drive-rec' },
      { id: 7, label: 'Next Service Scene', action: 'scene-next' },
      { id: 8, label: 'Media Mute', action: 'mute-group-4' },
    ]);
  });

  it('selects valid channels and ignores unknown channel IDs', () => {
    const initial = createInitialSQ5State();
    expect(initial.selectedChannelId).toBe('ch1');

    const selected = sq5Reducer(initial, { type: 'SELECT_CHANNEL', channelId: 'ch5' });
    expect(selected.selectedChannelId).toBe('ch5');

    const ignored = sq5Reducer(selected, { type: 'SELECT_CHANNEL', channelId: 'ch99' });
    expect(ignored).toBe(selected);
  });

  it('handles Sends-on-Faders via SET_MIX and SET_SEND without altering LR faders', () => {
    const initial = createInitialSQ5State();
    const originalCh3LrFader = initial.channels.ch3.faderDb;

    const afterMix = sq5Reducer(initial, { type: 'SET_MIX', mix: 'Aux1' });
    expect(afterMix.activeMix).toBe('Aux1');

    const afterSend = sq5Reducer(afterMix, {
      type: 'SET_SEND',
      channelId: 'ch3',
      bus: 'Aux1',
      levelDb: -4.5,
    });
    expect(afterSend.channels.ch3.sends.Aux1).toBe(-4.5);
    expect(afterSend.channels.ch3.faderDb).toBe(originalCh3LrFader);

    const clampedHigh = sq5Reducer(afterSend, {
      type: 'SET_SEND',
      channelId: 'ch3',
      bus: 'Aux1',
      levelDb: 25,
    });
    expect(clampedHigh.channels.ch3.sends.Aux1).toBe(10);

    const clampedLow = sq5Reducer(clampedHigh, {
      type: 'SET_SEND',
      channelId: 'ch3',
      bus: 'Aux1',
      levelDb: -90,
    });
    expect(clampedLow.channels.ch3.sends.Aux1).toBe(-60);

    const toggledPreFader = sq5Reducer(clampedLow, {
      type: 'TOGGLE_SEND_PRE_FADER',
      channelId: 'ch3',
      bus: 'Aux1',
    });
    expect(toggledPreFader.channels.ch3.sendPreFader.Aux1).toBe(false);
  });

  it('patches single channels, all SLink, and all USB inputs cleanly', () => {
    const initial = createInitialSQ5State();

    const singlePatched = sq5Reducer(initial, {
      type: 'PATCH_CHANNEL',
      channelId: 'ch1',
      source: 'SLink',
      socket: 40, // clamps to 32
    });
    expect(singlePatched.channels.ch1.source).toBe('SLink');
    expect(singlePatched.channels.ch1.socket).toBe(32);

    const allSLink = sq5Reducer(singlePatched, { type: 'PATCH_ALL_SLINK' });
    for (const id of allSLink.channelOrder) {
      expect(allSLink.channels[id].source).toBe('SLink');
      expect(allSLink.channels[id].socket).toBe(allSLink.channels[id].number);
    }

    const allUsb = sq5Reducer(allSLink, { type: 'PATCH_ALL_USB' });
    for (const id of allUsb.channelOrder) {
      expect(allUsb.channels[id].source).toBe('USB');
      expect(allUsb.channels[id].socket).toBe(allUsb.channels[id].number);
    }

    // RESTORE_SUNDAY_LIVE_PATCH restores exact BASELINE_CHANNEL_PATCH without altering usbMode
    const usbBState = sq5Reducer(allUsb, { type: 'SET_USB_MODE', mode: 'USB-B' });
    const restoredLiveUsbB = sq5Reducer(usbBState, { type: 'RESTORE_SUNDAY_LIVE_PATCH' });
    expect(restoredLiveUsbB.usbMode).toBe('USB-B');
    expect(restoredLiveUsbB.channels.ch1.source).toBe('Local');
    expect(restoredLiveUsbB.channels.ch1.socket).toBe(1);
    expect(restoredLiveUsbB.channels.ch2.source).toBe('Local');
    expect(restoredLiveUsbB.channels.ch2.socket).toBe(2);
    expect(restoredLiveUsbB.channels.ch12.source).toBe('Local');
    expect(restoredLiveUsbB.channels.ch12.socket).toBe(15);
    for (const id of restoredLiveUsbB.channelOrder) {
      expect(restoredLiveUsbB.channels[id].source).toBe(BASELINE_CHANNEL_PATCH[id].source);
      expect(restoredLiveUsbB.channels[id].socket).toBe(BASELINE_CHANNEL_PATCH[id].socket);
    }

    const sqDriveState = sq5Reducer(allSLink, { type: 'SET_USB_MODE', mode: 'SQ-Drive' });
    const restoredLiveSqDrive = sq5Reducer(sqDriveState, { type: 'RESTORE_SUNDAY_LIVE_PATCH' });
    expect(restoredLiveSqDrive.usbMode).toBe('SQ-Drive');
    for (const id of restoredLiveSqDrive.channelOrder) {
      expect(restoredLiveSqDrive.channels[id].source).toBe(BASELINE_CHANNEL_PATCH[id].source);
      expect(restoredLiveSqDrive.channels[id].socket).toBe(BASELINE_CHANNEL_PATCH[id].socket);
    }
  });

  it('assigns DCAs (1..8) and Mute Groups (1..4) and toggles Mute Group masters', () => {
    const initial = createInitialSQ5State();

    const assigned = applyActions(initial, [
      { type: 'SET_DCA', channelId: 'ch4', dca: 8 },
      { type: 'SET_MUTE_GROUP', channelId: 'ch6', muteGroup: 4 },
    ]);
    expect(assigned.channels.ch4.dca).toBe(8);
    expect(assigned.channels.ch6.muteGroup).toBe(4);
    expect(isChannelMutedByGroup(assigned.channels.ch6, assigned)).toBe(false);

    const mg4On = sq5Reducer(assigned, { type: 'TOGGLE_MUTE_GROUP_MASTER', group: 4 });
    expect(mg4On.muteGroups[4]).toBe(true);
    expect(isChannelMutedByGroup(mg4On.channels.ch6, mg4On)).toBe(true);
    expect(isChannelMutedByGroup(mg4On.channels.ch12, mg4On)).toBe(true);
    expect(isChannelMutedByGroup(mg4On.channels.ch1, mg4On)).toBe(false);

    const mg4Off = sq5Reducer(mg4On, { type: 'TOGGLE_MUTE_GROUP_MASTER', group: 4 });
    expect(mg4Off.muteGroups[4]).toBe(false);
    expect(isChannelMutedByGroup(mg4Off.channels.ch6, mg4Off)).toBe(false);

    // SET_DCA_FADER clamps -60..10 and affects getChannelOutputMeterDb without altering pre-comp input meter
    const dcaHigh = sq5Reducer(initial, { type: 'SET_DCA_FADER', dca: 1, faderDb: 25 });
    expect(dcaHigh.dcaFaders[1]).toBe(10);
    const dcaLow = sq5Reducer(dcaHigh, { type: 'SET_DCA_FADER', dca: 1, faderDb: -90 });
    expect(dcaLow.dcaFaders[1]).toBe(-60);
    expect(getChannelMeterDb(dcaLow.channels.ch3, dcaLow)).toBe(-16);
    expect(getChannelOutputMeterDb(dcaLow.channels.ch3, dcaLow)).toBe(-60);

    const dcaMinus6 = sq5Reducer(initial, { type: 'SET_DCA_FADER', dca: 1, faderDb: -6 });
    expect(dcaMinus6.dcaFaders[1]).toBe(-6);
    expect(getChannelOutputMeterDb(initial.channels.ch3, initial)).toBe(-17.5);
    expect(getChannelOutputMeterDb(dcaMinus6.channels.ch3, dcaMinus6)).toBe(-23.5);
  });

  it('enforces exclusive PAFL solo metering across channels', () => {
    const initial = createInitialSQ5State();
    const pafl1 = sq5Reducer(initial, { type: 'TOGGLE_PAFL', channelId: 'ch1' });
    expect(pafl1.channels.ch1.pafl).toBe(true);

    const pafl3 = sq5Reducer(pafl1, { type: 'TOGGLE_PAFL', channelId: 'ch3' });
    expect(pafl3.channels.ch1.pafl).toBe(false);
    expect(pafl3.channels.ch3.pafl).toBe(true);

    const paflOff = sq5Reducer(pafl3, { type: 'TOGGLE_PAFL', channelId: 'ch3' });
    expect(paflOff.channels.ch3.pafl).toBe(false);
  });

  it('computes pre-mute/pre-comp getChannelMeterDb, getChannelCompGrDb, and post-fader/DCA getChannelOutputMeterDb accurately', () => {
    const initial = createInitialSQ5State();

    // Muted ch1 returns live pre-mute input meter (-18 dBFS), while output meter returns -60
    const mutedCh1 = sq5Reducer(initial, { type: 'TOGGLE_MUTE', channelId: 'ch1' });
    expect(mutedCh1.channels.ch1.muted).toBe(true);
    expect(getChannelMeterDb(mutedCh1.channels.ch1, mutedCh1)).toBe(-18);
    expect(getChannelOutputMeterDb(mutedCh1.channels.ch1, mutedCh1)).toBe(-60);

    // Hot Kick (ch9, nominalInputDb: -8, gainDb: 5, compOn: true) returns -3 dBFS pre-comp (Peak LED) with GR > 0
    const hotKick = sq5Reducer(initial, {
      type: 'LOAD_STATE',
      state: {
        ...initial,
        channels: {
          ...initial.channels,
          ch9: { ...initial.channels.ch9, nominalInputDb: -8, gainDb: 5, compOn: true },
        },
      },
    });
    expect(getChannelMeterDb(hotKick.channels.ch9, hotKick)).toBe(-3);
    expect(getChannelCompGrDb(hotKick.channels.ch9, hotKick)).toBeGreaterThan(0);

    // USB-patched channel reads -60 when usbMode === 'SQ-Drive' and active when usbMode === 'USB-B'
    const usbCh1SqDrive = applyActions(initial, [
      { type: 'PATCH_CHANNEL', channelId: 'ch1', source: 'USB', socket: 1 },
      { type: 'SET_USB_MODE', mode: 'SQ-Drive' },
    ]);
    expect(getChannelMeterDb(usbCh1SqDrive.channels.ch1, usbCh1SqDrive)).toBe(-60);
    expect(getChannelOutputMeterDb(usbCh1SqDrive.channels.ch1, usbCh1SqDrive)).toBe(-60);

    const usbCh1UsbB = sq5Reducer(usbCh1SqDrive, { type: 'SET_USB_MODE', mode: 'USB-B' });
    // PATCH_CHANNEL to USB clamps ch1 gainDb from 26 -> 24 (-44 + 24 = -20 dBFS; threshold -20 -> 0 dB GR)
    expect(usbCh1UsbB.channels.ch1.gainDb).toBe(24);
    expect(getChannelMeterDb(usbCh1UsbB.channels.ch1, usbCh1UsbB)).toBe(-20);
    expect(getChannelOutputMeterDb(usbCh1UsbB.channels.ch1, usbCh1UsbB)).toBe(-20);

    // Ch 2 starts muted -> pre-mute input meter is -18, output meter is -60, GR is 0
    expect(getChannelMeterDb(initial.channels.ch2, initial)).toBe(-18);
    expect(getChannelOutputMeterDb(initial.channels.ch2, initial)).toBe(-60);
    expect(getChannelCompGrDb(initial.channels.ch2, initial)).toBe(0);

    // Unmute Ch 2 at 0 dB fader (nominal -42, gain 24 -> -18 dBFS, compThresholdDb 0 -> thresholdDbfs -18 -> 0 dB GR)
    const unmutedCh2 = applyActions(initial, [
      { type: 'TOGGLE_MUTE', channelId: 'ch2' },
      { type: 'SET_FADER', channelId: 'ch2', faderDb: 0 },
    ]);
    expect(getChannelCompGrDb(unmutedCh2.channels.ch2, unmutedCh2)).toBe(0);
    expect(getChannelMeterDb(unmutedCh2.channels.ch2, unmutedCh2)).toBe(-18);
    expect(getChannelOutputMeterDb(unmutedCh2.channels.ch2, unmutedCh2)).toBe(-18);

    // Increase gain by 12 dB -> -42 + 36 = -6 dBFS pre-comp; over -18 by 12 dB, ratio 3 -> GR = 8 dB -> output meter = -14 dBFS
    const boostedCh2 = sq5Reducer(unmutedCh2, { type: 'SET_GAIN', channelId: 'ch2', gainDb: 36 });
    expect(getChannelCompGrDb(boostedCh2.channels.ch2, boostedCh2)).toBe(8);
    expect(getChannelMeterDb(boostedCh2.channels.ch2, boostedCh2)).toBe(-6);
    expect(getChannelOutputMeterDb(boostedCh2.channels.ch2, boostedCh2)).toBe(-14);

    // Lower compThresholdDb to -10 (thresholdDbfs = -28 dBFS) with gain 24 (-18 dBFS, over by 10, ratio 3 -> GR = 6.7 dB)
    const lowerThrCh2 = sq5Reducer(unmutedCh2, {
      type: 'SET_COMP_THRESHOLD',
      channelId: 'ch2',
      thresholdDb: -10,
    });
    expect(getChannelCompGrDb(lowerThrCh2.channels.ch2, lowerThrCh2)).toBe(6.7);
    expect(getChannelMeterDb(lowerThrCh2.channels.ch2, lowerThrCh2)).toBe(-18);
    expect(getChannelOutputMeterDb(lowerThrCh2.channels.ch2, lowerThrCh2)).toBe(-24.7);

    // Disabling compressor removes gain reduction -> output -6 dB
    const noCompCh2 = sq5Reducer(boostedCh2, { type: 'TOGGLE_COMP', channelId: 'ch2' });
    expect(getChannelCompGrDb(noCompCh2.channels.ch2, noCompCh2)).toBe(0);
    expect(getChannelOutputMeterDb(noCompCh2.channels.ch2, noCompCh2)).toBe(-6);

    // MG 2 (Vocals) mutes Ch 3 (Lead Vocal) output (-60) while keeping pre-mute input (-16), and NOT Ch 2 (muteGroup: null)
    const mg2On = sq5Reducer(noCompCh2, { type: 'TOGGLE_MUTE_GROUP_MASTER', group: 2 });
    expect(getChannelOutputMeterDb(mg2On.channels.ch2, mg2On)).toBe(-6);
    expect(getChannelMeterDb(mg2On.channels.ch3, mg2On)).toBe(-16);
    expect(getChannelOutputMeterDb(mg2On.channels.ch3, mg2On)).toBe(-60);

    // Gate attenuation applies on output meter while pre-gate input meter stays live
    // SLink preamp min is +5 dB (-38 + 5 = -33 dBFS); raise gate threshold to -30 so gate engages
    const gatedCh9 = applyActions(initial, [
      { type: 'SET_GAIN', channelId: 'ch9', gainDb: 0 }, // clamps to +5 on SLink
      { type: 'SET_GATE_THRESHOLD', channelId: 'ch9', thresholdDb: -30 }, // -33 < -30 -> -33 - 24 - 2 = -59
    ]);
    expect(gatedCh9.channels.ch9.gainDb).toBe(5);
    expect(getChannelMeterDb(gatedCh9.channels.ch9, gatedCh9)).toBe(-33);
    expect(getChannelOutputMeterDb(gatedCh9.channels.ch9, gatedCh9)).toBe(-59);

    const gatedAudible = applyActions(initial, [
      { type: 'SET_GAIN', channelId: 'ch9', gainDb: 15 }, // -38 + 15 = -23
      { type: 'SET_GATE_THRESHOLD', channelId: 'ch9', thresholdDb: -20 }, // -23 - 24 = -47
      { type: 'SET_FADER', channelId: 'ch9', faderDb: 0 },
    ]);
    expect(getChannelMeterDb(gatedAudible.channels.ch9, gatedAudible)).toBe(-23);
    expect(getChannelOutputMeterDb(gatedAudible.channels.ch9, gatedAudible)).toBe(-47);
  });

  it('supports HPF Hz (20..2000), HPF Slope (12 | 18 | 24), and -20 dB Pad meter drop', () => {
    const initial = createInitialSQ5State();

    // SET_HPF_HZ clamping 20..2000 Hz
    const hpfMid = sq5Reducer(initial, { type: 'SET_HPF_HZ', channelId: 'ch1', hpfHz: 140.4 });
    expect(hpfMid.channels.ch1.hpfHz).toBe(140);

    const hpfLow = sq5Reducer(hpfMid, { type: 'SET_HPF_HZ', channelId: 'ch1', hpfHz: 5 });
    expect(hpfLow.channels.ch1.hpfHz).toBe(20);

    const hpfHigh = sq5Reducer(hpfLow, { type: 'SET_HPF_HZ', channelId: 'ch1', hpfHz: 5000 });
    expect(hpfHigh.channels.ch1.hpfHz).toBe(2000);

    // SET_HPF_SLOPE (12 | 18 | 24)
    const slope18 = sq5Reducer(hpfHigh, { type: 'SET_HPF_SLOPE', channelId: 'ch11', slopeDb: 18 });
    expect(slope18.channels.ch11.hpfSlopeDb).toBe(18);
    const slope24 = sq5Reducer(slope18, { type: 'SET_HPF_SLOPE', channelId: 'ch11', slopeDb: 24 });
    expect(slope24.channels.ch11.hpfSlopeDb).toBe(24);
    const slope12 = sq5Reducer(slope24, { type: 'SET_HPF_SLOPE', channelId: 'ch11', slopeDb: 12 });
    expect(slope12.channels.ch11.hpfSlopeDb).toBe(12);

    // TOGGLE_PAD_20DB drops meter by exactly 20 dB (Ch 7: nominal -34, gain 26 -> -8 dBFS -> -28 dBFS)
    const hotCh7 = sq5Reducer(initial, { type: 'SET_GAIN', channelId: 'ch7', gainDb: 26 });
    expect(getChannelMeterDb(hotCh7.channels.ch7, hotCh7)).toBe(-8);

    const paddedCh7 = sq5Reducer(hotCh7, { type: 'TOGGLE_PAD_20DB', channelId: 'ch7' });
    expect(paddedCh7.channels.ch7.pad20db).toBe(true);
    expect(getChannelMeterDb(paddedCh7.channels.ch7, paddedCh7)).toBe(-28);

    const unpaddedCh7 = sq5Reducer(paddedCh7, { type: 'TOGGLE_PAD_20DB', channelId: 'ch7' });
    expect(unpaddedCh7.channels.ch7.pad20db).toBe(false);
    expect(getChannelMeterDb(unpaddedCh7.channels.ch7, unpaddedCh7)).toBe(-8);
  });

  it('patches outputs via PATCH_OUTPUT without mutating sibling buses', () => {
    const initial = createInitialSQ5State();
    const patched = sq5Reducer(initial, {
      type: 'PATCH_OUTPUT',
      busId: 'Aux3',
      target: 'Local',
      socketPair: 'Out 5-6',
    });

    expect(patched.outputPatches.Aux3).toEqual({
      busId: 'Aux3',
      label: 'Aux 3 (Livestream)',
      target: 'Local',
      socketPair: 'Out 5-6',
    });
    expect(patched.outputPatches.LR).toEqual(initial.outputPatches.LR);
  });

  it('toggles AMM master, channels, mode (2x24 / 1x48), and AMM follow fader', () => {
    const initial = createInitialSQ5State();
    expect(initial.ammEnabled).toBe(false);
    expect(initial.ammMode).toBe('2x24');
    expect(initial.ammFollowFader).toBe(true);
    expect(initial.channels.ch1.ammAssigned).toBe(false);

    const ammUpdated = applyActions(initial, [
      { type: 'TOGGLE_AMM_MASTER' },
      { type: 'TOGGLE_AMM_CHANNEL', channelId: 'ch1' },
      { type: 'SET_AMM_MODE', mode: '1x48' },
      { type: 'TOGGLE_AMM_FOLLOW_FADER' },
    ]);
    expect(ammUpdated.ammEnabled).toBe(true);
    expect(ammUpdated.channels.ch1.ammAssigned).toBe(true);
    expect(ammUpdated.channels.ch2.ammAssigned).toBe(false);
    expect(ammUpdated.ammMode).toBe('1x48');
    expect(ammUpdated.ammFollowFader).toBe(false);

    const ammReverted = applyActions(ammUpdated, [
      { type: 'TOGGLE_AMM_MASTER' },
      { type: 'SET_AMM_MODE', mode: '2x24' },
      { type: 'TOGGLE_AMM_FOLLOW_FADER' },
    ]);
    expect(ammReverted.ammEnabled).toBe(false);
    expect(ammReverted.ammMode).toBe('2x24');
    expect(ammReverted.ammFollowFader).toBe(true);
    expect(ammReverted.channels.ch1.ammAssigned).toBe(true);
  });

  it('enforces real stakes on unprotected Scene 2 recall and preserves Pastor & Aux1 when protected', () => {
    const initial = createInitialSQ5State();

    // Unprotected Scene 2 (Sermon / Teaching) sets ch1.muted = true, ch1.gainDb = 10, ch3.sends.Aux1 = -28 while muting MG1/2/3 (Keys ch6 stays live)
    const unprotectedScene2 = sq5Reducer(initial, { type: 'RECALL_SCENE', sceneId: 2 });
    expect(unprotectedScene2.activeScene).toBe(2);
    expect(unprotectedScene2.channels.ch1.muted).toBe(true);
    expect(unprotectedScene2.channels.ch1.gainDb).toBe(10);
    expect(unprotectedScene2.channels.ch3.sends.Aux1).toBe(-28);
    expect(unprotectedScene2.channels.ch2.muted).toBe(true);
    expect(unprotectedScene2.muteGroups).toEqual({ 1: true, 2: true, 3: true, 4: false });

    expect(isChannelMutedByGroup(unprotectedScene2.channels.ch3, unprotectedScene2)).toBe(true);  // Vocals MG2
    expect(isChannelMutedByGroup(unprotectedScene2.channels.ch5, unprotectedScene2)).toBe(true);  // Rhythm MG1
    expect(isChannelMutedByGroup(unprotectedScene2.channels.ch6, unprotectedScene2)).toBe(false); // Keys stays live
    expect(isChannelMutedByGroup(unprotectedScene2.channels.ch9, unprotectedScene2)).toBe(true);  // Drums MG3
    expect(isChannelMutedByGroup(unprotectedScene2.channels.ch12, unprotectedScene2)).toBe(false); // Media MG4 unmuted

    // Protected Scene 2 (channelSafes incl. 'ch1' + globalFilters.preamps + globalFilters.auxSends) keeps ch1 LIVE, gainDb === 26, and ch3.sends.Aux1 === 0
    const protectedScene2 = applyActions(initial, [
      { type: 'TOGGLE_CHANNEL_SAFE', channelId: 'ch1' },
      { type: 'TOGGLE_GLOBAL_FILTER', key: 'preamps' },
      { type: 'TOGGLE_GLOBAL_FILTER', key: 'auxSends' },
      { type: 'RECALL_SCENE', sceneId: 2 },
    ]);
    expect(protectedScene2.activeScene).toBe(2);
    expect(protectedScene2.channels.ch1.muted).toBe(false);
    expect(protectedScene2.channels.ch1.gainDb).toBe(26);
    expect(protectedScene2.channels.ch3.sends.Aux1).toBe(0);
    expect(protectedScene2.muteGroups).toEqual({ 1: true, 2: true, 3: true, 4: false });
  });

  it('enforces 3-tier Scene Protection via globalFilters (preamps, ioPatch, auxSends) and channelSafes', () => {
    const initial = createInitialSQ5State();

    // Without filters or safes, recalling Scene 1 resets modified preamps, I/O patch, and aux sends
    const modifiedUnsafe = applyActions(initial, [
      { type: 'SET_GAIN', channelId: 'ch1', gainDb: 38 },
      { type: 'TOGGLE_PAD_20DB', channelId: 'ch1' },
      { type: 'TOGGLE_48V', channelId: 'ch1' },
      { type: 'TOGGLE_POLARITY', channelId: 'ch9' },
      { type: 'PATCH_CHANNEL', channelId: 'ch1', source: 'USB', socket: 14 },
      { type: 'SET_SEND', channelId: 'ch3', bus: 'Aux1', levelDb: -9 },
      { type: 'TOGGLE_SEND_PRE_FADER', channelId: 'ch3', bus: 'Aux1' },
    ]);
    const recalledUnsafe = sq5Reducer(modifiedUnsafe, { type: 'RECALL_SCENE', sceneId: 1 });
    expect(recalledUnsafe.channels.ch1.gainDb).toBe(initial.channels.ch1.gainDb);
    expect(recalledUnsafe.channels.ch1.pad20db).toBe(initial.channels.ch1.pad20db);
    expect(recalledUnsafe.channels.ch1.phantom48v).toBe(initial.channels.ch1.phantom48v);
    expect(recalledUnsafe.channels.ch9.polarityInvert).toBe(initial.channels.ch9.polarityInvert);
    expect(recalledUnsafe.channels.ch1.source).toBe(initial.channels.ch1.source);
    expect(recalledUnsafe.channels.ch1.socket).toBe(initial.channels.ch1.socket);
    expect(recalledUnsafe.channels.ch3.sends.Aux1).toBe(initial.channels.ch3.sends.Aux1);
    expect(recalledUnsafe.channels.ch3.sendPreFader.Aux1).toBe(
      initial.channels.ch3.sendPreFader.Aux1,
    );

    // Tier 1: Global Filter locks preamps, ioPatch, and auxSends across Scene 3 and Scene 1 recalls
    const modifiedGlobalSafe = applyActions(initial, [
      { type: 'TOGGLE_GLOBAL_FILTER', key: 'preamps' },
      { type: 'TOGGLE_GLOBAL_FILTER', key: 'ioPatch' },
      { type: 'TOGGLE_GLOBAL_FILTER', key: 'auxSends' },
      { type: 'SET_GAIN', channelId: 'ch1', gainDb: 38 },
      { type: 'TOGGLE_48V', channelId: 'ch1' },
      { type: 'TOGGLE_POLARITY', channelId: 'ch9' },
      { type: 'PATCH_CHANNEL', channelId: 'ch1', source: 'SLink', socket: 20 },
      { type: 'SET_SEND', channelId: 'ch3', bus: 'Aux1', levelDb: -9 },
      { type: 'TOGGLE_SEND_PRE_FADER', channelId: 'ch3', bus: 'Aux1' },
    ]);
    expect(modifiedGlobalSafe.globalFilters.preamps).toBe(true);
    expect(modifiedGlobalSafe.globalFilters.ioPatch).toBe(true);
    expect(modifiedGlobalSafe.globalFilters.auxSends).toBe(true);

    const recalledScene3 = sq5Reducer(modifiedGlobalSafe, { type: 'RECALL_SCENE', sceneId: 3 });
    expect(recalledScene3.activeScene).toBe(3);
    expect(recalledScene3.usbMode).toBe('USB-B');
    expect(recalledScene3.channels.ch1.gainDb).toBe(38);
    expect(recalledScene3.channels.ch1.phantom48v).toBe(true);
    expect(recalledScene3.channels.ch9.polarityInvert).toBe(true);
    expect(recalledScene3.channels.ch1.source).toBe('SLink');
    expect(recalledScene3.channels.ch1.socket).toBe(20);
    expect(recalledScene3.channels.ch3.sends.Aux1).toBe(-9);
    expect(recalledScene3.channels.ch3.sendPreFader.Aux1).toBe(false);

    const recalledScene1 = sq5Reducer(recalledScene3, { type: 'RECALL_SCENE', sceneId: 1 });
    expect(recalledScene1.activeScene).toBe(1);
    expect(recalledScene1.channels.ch1.gainDb).toBe(38);
    expect(recalledScene1.channels.ch1.source).toBe('SLink');
    expect(recalledScene1.channels.ch1.socket).toBe(20);
    expect(recalledScene1.channels.ch3.sends.Aux1).toBe(-9);
    expect(recalledScene1.channels.ch3.sendPreFader.Aux1).toBe(false);

    // Tier 3: Channel Safes protect an individual channel completely (even mute & patch when globalFilters are OFF)
    const modifiedChannelSafe = applyActions(initial, [
      { type: 'TOGGLE_CHANNEL_SAFE', channelId: 'ch1' },
      { type: 'SET_GAIN', channelId: 'ch1', gainDb: 35 },
      { type: 'PATCH_CHANNEL', channelId: 'ch1', source: 'SLink', socket: 16 },
      { type: 'SET_SEND', channelId: 'ch1', bus: 'Aux3', levelDb: -5 },
      { type: 'TOGGLE_MUTE', channelId: 'ch1' },
      { type: 'SET_GAIN', channelId: 'ch3', gainDb: 40 }, // unprotected channel
    ]);
    expect(modifiedChannelSafe.channelSafes).toEqual(['ch1']);

    const recalledWithChannelSafe = sq5Reducer(modifiedChannelSafe, {
      type: 'RECALL_SCENE',
      sceneId: 2,
    });
    expect(recalledWithChannelSafe.channels.ch1.gainDb).toBe(35);
    expect(recalledWithChannelSafe.channels.ch1.source).toBe('SLink');
    expect(recalledWithChannelSafe.channels.ch1.socket).toBe(16);
    expect(recalledWithChannelSafe.channels.ch1.sends.Aux3).toBe(-5);
    expect(recalledWithChannelSafe.channels.ch1.muted).toBe(true); // protected even from Scene 2 unmute!
    expect(recalledWithChannelSafe.channels.ch3.gainDb).toBe(initial.channels.ch3.gainDb); // reset
  });

  it('triggers all 8 SoftKeys including SK1 Tap Tempo BPM delta, SK2 MG1, SK6 SQ-Drive Rec, SK7 Next Scene, and SK8 Media Mute MG4', () => {
    const initial = createInitialSQ5State();

    // SK1 Tap Tempo calculates real BPM from timestamp delta (clamped 60..180, ignores <200 or >2000ms)
    const tap1 = sq5Reducer(initial, { type: 'TRIGGER_SOFTKEY', softKeyId: 1, timestampMs: 1000 });
    expect(tap1.tapTempoLastMs).toBe(1000);
    expect(tap1.tapTempoBpm).toBe(120);

    // 480ms delta -> 60000 / 480 = 125 BPM
    const tap2 = sq5Reducer(tap1, { type: 'TRIGGER_SOFTKEY', softKeyId: 1, timestampMs: 1480 });
    expect(tap2.tapTempoBpm).toBe(125);
    expect(tap2.tapTempoLastMs).toBe(1480);

    // 420ms delta -> Math.round(60000 / 420) = 143 BPM
    const tap3 = sq5Reducer(tap2, { type: 'TRIGGER_SOFTKEY', softKeyId: 1, timestampMs: 1900 });
    expect(tap3.tapTempoBpm).toBe(143);

    // 2500ms delta (> 2000ms) -> ignored, keeps 143 BPM
    const tapTimeout = sq5Reducer(tap3, {
      type: 'TRIGGER_SOFTKEY',
      softKeyId: 1,
      timestampMs: 4400,
    });
    expect(tapTimeout.tapTempoBpm).toBe(143);

    // SK2 toggles Mute Group 1 (Band) and syncs softKeys[active]
    const sk2On = sq5Reducer(tapTimeout, { type: 'TRIGGER_SOFTKEY', softKeyId: 2 });
    expect(sk2On.muteGroups[1]).toBe(true);
    expect(sk2On.softKeys.find((sk) => sk.id === 2)?.active).toBe(true);
    expect(isChannelMutedByGroup(sk2On.channels.ch5, sk2On)).toBe(true);
    expect(isChannelMutedByGroup(sk2On.channels.ch1, sk2On)).toBe(false);

    const sk2Off = sq5Reducer(sk2On, { type: 'TRIGGER_SOFTKEY', softKeyId: 2 });
    expect(sk2Off.muteGroups[1]).toBe(false);
    expect(sk2Off.softKeys.find((sk) => sk.id === 2)?.active).toBe(false);

    // SK5 toggles Talkback
    const sk5On = sq5Reducer(sk2Off, { type: 'TRIGGER_SOFTKEY', softKeyId: 5 });
    expect(sk5On.talkbackActive).toBe(true);
    expect(sk5On.softKeys.find((sk) => sk.id === 5)?.active).toBe(true);

    // SK6 toggles SQ-Drive recording and syncs softKeys[active]
    const sk6On = sq5Reducer(sk5On, { type: 'TRIGGER_SOFTKEY', softKeyId: 6 });
    expect(sk6On.sqDriveRecording).toBe(true);
    expect(sk6On.softKeys.find((sk) => sk.id === 6)?.active).toBe(true);

    const sk6Off = sq5Reducer(sk6On, { type: 'TRIGGER_SOFTKEY', softKeyId: 6 });
    expect(sk6Off.sqDriveRecording).toBe(false);
    expect(sk6Off.softKeys.find((sk) => sk.id === 6)?.active).toBe(false);

    // SK7 advances strictly through service scenes 1 -> 2 -> 3 -> 1 (never Scene 4 Virtual Soundcheck)
    const s2 = sq5Reducer(sk6Off, { type: 'TRIGGER_SOFTKEY', softKeyId: 7 });
    expect(s2.activeScene).toBe(2);
    const s3 = sq5Reducer(s2, { type: 'TRIGGER_SOFTKEY', softKeyId: 7 });
    expect(s3.activeScene).toBe(3);
    const s1 = sq5Reducer(s3, { type: 'TRIGGER_SOFTKEY', softKeyId: 7 });
    expect(s1.activeScene).toBe(1);
    const s2Again = sq5Reducer(s1, { type: 'TRIGGER_SOFTKEY', softKeyId: 7 });
    expect(s2Again.activeScene).toBe(2);

    // Even if on Scene 4 (Virtual Soundcheck), SK7 returns safely to Scene 1
    const onScene4 = sq5Reducer(s1, { type: 'RECALL_SCENE', sceneId: 4 });
    expect(onScene4.activeScene).toBe(4);
    const backFromScene4 = sq5Reducer(onScene4, { type: 'TRIGGER_SOFTKEY', softKeyId: 7 });
    expect(backFromScene4.activeScene).toBe(1);

    // SK8 toggles Mute Group 4 (Media)
    const sk8On = sq5Reducer(s1, { type: 'TRIGGER_SOFTKEY', softKeyId: 8 });
    expect(sk8On.muteGroups[4]).toBe(true);
    expect(sk8On.softKeys.find((sk) => sk.id === 8)?.active).toBe(true);
    expect(isChannelMutedByGroup(sk8On.channels.ch12, sk8On)).toBe(true);
    expect(isChannelMutedByGroup(sk8On.channels.ch1, sk8On)).toBe(false);
  });

  it('sets global direct out tap, aux source tap, USB mode, ganged, stereoLinked, polarity, and bus config within 0..12 bounds', () => {
    const initial = createInitialSQ5State();

    const updated = applyActions(initial, [
      { type: 'SET_DIRECT_OUT_TAP', tap: 'Post-EQ' },
      { type: 'SET_AUX_SOURCE_TAP', bus: 'Aux1', tap: 'Post-Preamp' },
      { type: 'SET_AUX_SOURCE_TAP', bus: 'Aux3', tap: 'Post-EQ' },
      { type: 'SET_USB_MODE', mode: 'USB-B' },
      { type: 'TOGGLE_GANGED', channelId: 'ch11' },
      { type: 'TOGGLE_STEREO_LINKED', channelId: 'ch12' },
    ]);

    expect(updated.directOutTap).toBe('Post-EQ');
    expect(updated.auxSourceTap.Aux1).toBe('Post-Preamp');
    expect(updated.auxSourceTap.Aux3).toBe('Post-EQ');
    expect(updated.usbMode).toBe('USB-B');
    expect(updated.channels.ch11.ganged).toBe(true);
    expect(updated.channels.ch12.stereoLinked).toBe(true);

    const polarityFlipped = sq5Reducer(updated, {
      type: 'TOGGLE_POLARITY',
      channelId: 'ch9',
    });
    expect(polarityFlipped.channels.ch9.polarityInvert).toBe(true);
    const polarityRestored = sq5Reducer(polarityFlipped, {
      type: 'TOGGLE_POLARITY',
      channelId: 'ch9',
    });
    expect(polarityRestored.channels.ch9.polarityInvert).toBe(false);

    const bus9 = sq5Reducer(polarityRestored, { type: 'SET_BUS_CONFIG', auxCount: 9 });
    expect(bus9.busConfig).toEqual({ auxCount: 9, groupCount: 3 });

    const busClampedHigh = sq5Reducer(bus9, { type: 'SET_BUS_CONFIG', auxCount: 20 });
    expect(busClampedHigh.busConfig).toEqual({ auxCount: 12, groupCount: 0 });

    const busClampedLow = sq5Reducer(busClampedHigh, { type: 'SET_BUS_CONFIG', auxCount: -3 });
    expect(busClampedLow.busConfig).toEqual({ auxCount: 0, groupCount: 12 });
  });
});

describe('SIMULATOR_MISSIONS solvability', () => {
  const missionActionPlans: Record<string, SQ5Action[][]> = {
    // 5 Starter Walkthroughs
    'lab-basic-first-sound': [
      [{ type: 'SET_MIX', mix: 'LR' }],
      [{ type: 'SET_LR_FADER', faderDb: 0 }],
      [{ type: 'TOGGLE_MUTE', channelId: 'ch1' }],
      [{ type: 'SET_FADER', channelId: 'ch1', faderDb: 0 }],
    ],
    'lab-basic-sel-pafl-mute': [
      [{ type: 'SELECT_CHANNEL', channelId: 'ch2' }],
      [{ type: 'TOGGLE_PAFL', channelId: 'ch2' }],
      [
        { type: 'TOGGLE_MUTE', channelId: 'ch2' },
        { type: 'SET_FADER', channelId: 'ch2', faderDb: 0 },
      ],
      [{ type: 'TOGGLE_PAFL', channelId: 'ch2' }],
    ],
    'lab-basic-panic-reset': [
      [{ type: 'SET_LAYER', layer: 'A' }],
      [{ type: 'SET_MIX', mix: 'LR' }],
      [{ type: 'SET_SCREEN', screen: 'processing' }],
      [{ type: 'TOGGLE_PAFL', channelId: 'ch8' }],
      [{ type: 'TRIGGER_SOFTKEY', softKeyId: 2 }],
      [{ type: 'SET_LR_FADER', faderDb: 0 }],
    ],
    'lab-basic-clear-voice': [
      [{ type: 'SELECT_CHANNEL', channelId: 'ch3' }],
      [{ type: 'TOGGLE_PAFL', channelId: 'ch3' }],
      [{ type: 'SET_GAIN', channelId: 'ch3', gainDb: 26 }],
      [
        { type: 'TOGGLE_HPF', channelId: 'ch3' },
        { type: 'SET_HPF_HZ', channelId: 'ch3', hpfHz: 110 },
      ],
      [{ type: 'SET_PEQ_BAND', channelId: 'ch3', bandLabel: 'LM', patch: { gainDb: -3 } }],
      [{ type: 'TOGGLE_PAFL', channelId: 'ch3' }],
    ],
    'lab-basic-sermon-media': [
      [{ type: 'TRIGGER_SOFTKEY', softKeyId: 2 }],
      [
        { type: 'TRIGGER_SOFTKEY', softKeyId: 3 },
        { type: 'TRIGGER_SOFTKEY', softKeyId: 4 },
      ],
      [{ type: 'TOGGLE_MUTE', channelId: 'ch1' }],
      [
        { type: 'TRIGGER_SOFTKEY', softKeyId: 8 },
        { type: 'TOGGLE_MUTE', channelId: 'ch12' },
      ],
    ],

    // 8 Core Operator Labs
    'lab-day1-io-patching': [
      [{ type: 'SET_SCREEN', screen: 'io' }],
      [{ type: 'RESTORE_SUNDAY_LIVE_PATCH' }],
      [{ type: 'PATCH_OUTPUT', busId: 'LR', target: 'SLink', socketPair: 'Out 7-8' }],
    ],
    'lab-gain-stage-hpf': [
      [{ type: 'SELECT_CHANNEL', channelId: 'ch1' }],
      [{ type: 'TOGGLE_PAFL', channelId: 'ch1' }],
      [{ type: 'SET_GAIN', channelId: 'ch1', gainDb: 26 }],
      [
        { type: 'TOGGLE_HPF', channelId: 'ch1' },
        { type: 'SET_HPF_HZ', channelId: 'ch1', hpfHz: 120 },
      ],
      [
        { type: 'TOGGLE_COMP', channelId: 'ch1' },
        { type: 'SET_COMP_THRESHOLD', channelId: 'ch1', thresholdDb: -2 },
      ],
      [{ type: 'TOGGLE_PAFL', channelId: 'ch1' }],
    ],
    'lab-iem-sends-on-faders': [
      [{ type: 'SET_MIX', mix: 'Aux1' }],
      [
        { type: 'SET_SEND', channelId: 'ch3', bus: 'Aux1', levelDb: 0 },
        { type: 'SET_SEND', channelId: 'ch5', bus: 'Aux1', levelDb: -6 },
        { type: 'SET_SEND', channelId: 'ch6', bus: 'Aux1', levelDb: -6 },
      ],
      [
        { type: 'TOGGLE_SEND_PRE_FADER', channelId: 'ch3', bus: 'Aux1' },
        { type: 'TOGGLE_AUX_MASTER_MUTE', bus: 'Aux1' },
      ],
      [
        { type: 'SET_SCREEN', screen: 'routing' },
        { type: 'SET_AUX_SOURCE_TAP', bus: 'Aux1', tap: 'Post-EQ' },
      ],
      [{ type: 'SET_DIRECT_OUT_TAP', tap: 'Post-Preamp' }],
      [{ type: 'SET_MIX', mix: 'LR' }],
    ],
    'lab-livestream-bus-output': [
      [{ type: 'SET_MIX', mix: 'Aux3' }],
      [{ type: 'TOGGLE_AUX_MASTER_MUTE', bus: 'Aux3' }],
      [
        { type: 'SET_SEND', channelId: 'ch1', bus: 'Aux3', levelDb: 0 },
        { type: 'SET_SEND', channelId: 'ch3', bus: 'Aux3', levelDb: 0 },
        { type: 'SET_SEND', channelId: 'ch5', bus: 'Aux3', levelDb: -4 },
        { type: 'SET_SEND', channelId: 'ch6', bus: 'Aux3', levelDb: -4 },
        { type: 'SET_SEND', channelId: 'ch8', bus: 'Aux3', levelDb: -2 },
        { type: 'SET_SEND', channelId: 'ch9', bus: 'Aux3', levelDb: 0 },
        { type: 'SET_SEND', channelId: 'ch10', bus: 'Aux3', levelDb: -4 },
        { type: 'SET_SEND', channelId: 'ch11', bus: 'Aux3', levelDb: -6 },
      ],
      [
        { type: 'SET_SCREEN', screen: 'routing' },
        { type: 'SET_AUX_SOURCE_TAP', bus: 'Aux3', tap: 'Post-Delay' },
      ],
      [
        { type: 'SELECT_CHANNEL', channelId: 'ch1' },
        { type: 'SET_SCREEN', screen: 'processing' },
        { type: 'TOGGLE_COMP', channelId: 'ch1' },
      ],
      [
        { type: 'SET_SCREEN', screen: 'io' },
        { type: 'SET_USB_MODE', mode: 'USB-B' },
        { type: 'PATCH_OUTPUT', busId: 'Aux3', target: 'USB', socketPair: 'USB 1-2' },
      ],
      [{ type: 'SET_MIX', mix: 'LR' }],
    ],
    'lab-amm-pastor-panel': [
      [{ type: 'SET_SCREEN', screen: 'setup' }],
      [{ type: 'TOGGLE_AMM_CHANNEL', channelId: 'ch3' }],
      [
        { type: 'TOGGLE_AMM_CHANNEL', channelId: 'ch1' },
        { type: 'TOGGLE_AMM_CHANNEL', channelId: 'ch2' },
      ],
      [{ type: 'TOGGLE_AMM_MASTER' }],
    ],
    'lab-scene-safes': [
      [{ type: 'SET_SCREEN', screen: 'scenes' }],
      [
        { type: 'TOGGLE_GLOBAL_FILTER', key: 'preamps' },
        { type: 'TOGGLE_GLOBAL_FILTER', key: 'auxSends' },
      ],
      [{ type: 'TOGGLE_CHANNEL_SAFE', channelId: 'ch1' }],
      [{ type: 'RECALL_SCENE', sceneId: 2 }],
    ],
    'lab-dca-mutegroup-softkey': [
      [{ type: 'SET_SCREEN', screen: 'routing' }],
      [
        { type: 'SET_DCA', channelId: 'ch3', dca: 1 },
        { type: 'SET_DCA', channelId: 'ch4', dca: 1 },
      ],
      [
        { type: 'SET_MUTE_GROUP', channelId: 'ch5', muteGroup: 1 },
        { type: 'SET_MUTE_GROUP', channelId: 'ch7', muteGroup: 1 },
        { type: 'SET_MUTE_GROUP', channelId: 'ch8', muteGroup: 1 },
      ],
      [{ type: 'SET_DCA_FADER', dca: 1, faderDb: -6 }],
      [{ type: 'TRIGGER_SOFTKEY', softKeyId: 2 }],
    ],
    'lab-virtual-soundcheck': [
      [
        { type: 'SET_SCREEN', screen: 'setup' },
        { type: 'SET_USB_MODE', mode: 'USB-B' },
        { type: 'SET_SCREEN', screen: 'scenes' },
        { type: 'RECALL_SCENE', sceneId: 4 },
      ],
      [{ type: 'SET_SCREEN', screen: 'meters' }],
      [
        { type: 'SET_SCREEN', screen: 'io' },
        { type: 'RESTORE_SUNDAY_LIVE_PATCH' },
      ],
      [{ type: 'SET_SCREEN', screen: 'processing' }],
    ],

    // 4 Experienced-Tech Transition Labs
    'lab-pro-dual-sq-tieline': [
      [{ type: 'TOGGLE_MUTE', channelId: 'ch9' }],
      [
        { type: 'SELECT_CHANNEL', channelId: 'ch9' },
        { type: 'TOGGLE_PAD_20DB', channelId: 'ch9' },
      ],
      [
        { type: 'SET_GAIN', channelId: 'ch9', gainDb: 10 },
        { type: 'TOGGLE_MUTE', channelId: 'ch9' },
      ],
      [
        { type: 'SET_SCREEN', screen: 'scenes' },
        { type: 'TOGGLE_GLOBAL_FILTER', key: 'preamps' },
      ],
    ],
    'lab-pro-scene-safes-deep': [
      [
        { type: 'SET_SCREEN', screen: 'scenes' },
        { type: 'TOGGLE_GLOBAL_FILTER', key: 'ioPatch' },
        { type: 'TOGGLE_GLOBAL_FILTER', key: 'network' },
      ],
      [{ type: 'TOGGLE_CHANNEL_SAFE', channelId: 'ch1' }],
      [{ type: 'TOGGLE_CHANNEL_SAFE', channelId: 'ch6' }],
      [{ type: 'RECALL_SCENE', sceneId: 3 }],
    ],
    'lab-pro-fx-bus-config': [
      [
        { type: 'SET_SCREEN', screen: 'setup' },
        { type: 'SET_BUS_CONFIG', auxCount: 9 },
      ],
      [
        { type: 'SET_SCREEN', screen: 'routing' },
        { type: 'SET_AUX_SOURCE_TAP', bus: 'Aux1', tap: 'Post-EQ' },
      ],
      [{ type: 'SET_AUX_SOURCE_TAP', bus: 'Aux3', tap: 'Post-Delay' }],
      [
        { type: 'SET_SCREEN', screen: 'fx' },
        { type: 'SET_FX_PARAMS', decaySec: 1.8 },
      ],
    ],
    'lab-pro-rescue-botched': [
      [
        { type: 'SET_LAYER', layer: 'A' },
        { type: 'SET_MIX', mix: 'LR' },
        { type: 'SET_SCREEN', screen: 'processing' },
      ],
      [
        { type: 'SET_SCREEN', screen: 'io' },
        { type: 'RESTORE_SUNDAY_LIVE_PATCH' },
      ],
      [{ type: 'TRIGGER_SOFTKEY', softKeyId: 3 }],
      [
        { type: 'SET_SCREEN', screen: 'scenes' },
        { type: 'TOGGLE_GLOBAL_FILTER', key: 'preamps' },
        { type: 'TOGGLE_GLOBAL_FILTER', key: 'ioPatch' },
        { type: 'TOGGLE_GLOBAL_FILTER', key: 'auxSends' },
        { type: 'TOGGLE_GLOBAL_FILTER', key: 'network' },
        { type: 'TOGGLE_CHANNEL_SAFE', channelId: 'ch1' },
      ],
    ],

    // 2 Diagnostic Puzzles
    'puzzle-silent-livestream': [
      [
        { type: 'SET_MIX', mix: 'Aux3' },
        { type: 'SET_SEND', channelId: 'ch1', bus: 'Aux3', levelDb: 0 },
        { type: 'SET_SEND', channelId: 'ch3', bus: 'Aux3', levelDb: 0 },
      ],
      [{ type: 'TOGGLE_AUX_MASTER_MUTE', bus: 'Aux3' }],
      [
        { type: 'SET_SCREEN', screen: 'io' },
        { type: 'SET_USB_MODE', mode: 'USB-B' },
        { type: 'PATCH_OUTPUT', busId: 'Aux3', target: 'USB', socketPair: 'USB 1-2' },
      ],
      [{ type: 'SET_MIX', mix: 'LR' }],
    ],
    'puzzle-stagebox-mismatch': [
      [
        { type: 'SET_SCREEN', screen: 'io' },
        { type: 'PATCH_CHANNEL', channelId: 'ch3', source: 'SLink', socket: 1 },
        { type: 'PATCH_CHANNEL', channelId: 'ch5', source: 'SLink', socket: 3 },
      ],
      [{ type: 'TOGGLE_MUTE', channelId: 'ch11' }],
      [
        { type: 'SELECT_CHANNEL', channelId: 'ch11' },
        { type: 'SET_SCREEN', screen: 'processing' },
        { type: 'TOGGLE_48V', channelId: 'ch11' },
      ],
      [
        { type: 'SELECT_CHANNEL', channelId: 'ch9' },
        { type: 'TOGGLE_POLARITY', channelId: 'ch9' },
      ],
      [{ type: 'TOGGLE_MUTE', channelId: 'ch11' }],
    ],
  };

  it('includes exactly 19 missions (5 Starter + 8 Core + 4 Transition + 2 Diagnostics) with verified plans', () => {
    expect(SIMULATOR_MISSIONS).toHaveLength(19);
    expect(SIMULATOR_MISSIONS.filter((m) => m.category === 'walkthrough')).toHaveLength(17);
    expect(SIMULATOR_MISSIONS.filter((m) => m.category === 'puzzle')).toHaveLength(2);
    expect(SIMULATOR_MISSIONS.slice(0, 5).map((m) => m.id)).toEqual([
      'lab-basic-first-sound',
      'lab-basic-sel-pafl-mute',
      'lab-basic-panic-reset',
      'lab-basic-clear-voice',
      'lab-basic-sermon-media',
    ]);
    expect(Object.keys(missionActionPlans).sort()).toEqual(
      SIMULATOR_MISSIONS.map((m) => m.id).sort(),
    );
  });

  const transientMuteFirstStepIds = new Set(['pro1-mute-ch9', 'diag-sm-mute-ch11']);

  it.each(SIMULATOR_MISSIONS)('solves "$title" ($id) cleanly via sq5Reducer actions', (mission) => {
    const base = createInitialSQ5State();
    let state = mission.initialSetup ? mission.initialSetup(base) : base;

    // Every step must start unsatisfied after initialSetup
    for (const step of mission.steps) {
      expect(step.isSatisfied(state)).toBe(false);
    }

    const plan = missionActionPlans[mission.id];
    expect(plan).toHaveLength(mission.steps.length);

    mission.steps.forEach((step, idx) => {
      state = applyActions(state, plan[idx]);
      expect(step.isSatisfied(state)).toBe(true);
    });

    // After all steps complete, every non-transient step predicate must simultaneously hold true
    for (const step of mission.steps) {
      if (transientMuteFirstStepIds.has(step.id)) continue;
      expect(step.isSatisfied(state)).toBe(true);
    }
  });

  it('enforces anti-cheat guards on lab-gain-stage-hpf, puzzle-silent-livestream, and puzzle-stagebox-mismatch', () => {
    // 1. lab-gain-stage-hpf rejects gainDb: 59 with compOn: true AND pre-comp getChannelMeterDb shows 0 dBFS clipping
    const gainMission = SIMULATOR_MISSIONS.find((m) => m.id === 'lab-gain-stage-hpf')!;
    const gainInit = gainMission.initialSetup!(createInitialSQ5State());
    const cheatedGain = applyActions(gainInit, [
      { type: 'SELECT_CHANNEL', channelId: 'ch1' },
      { type: 'TOGGLE_HPF', channelId: 'ch1' },
      { type: 'SET_HPF_HZ', channelId: 'ch1', hpfHz: 120 },
      { type: 'SET_GAIN', channelId: 'ch1', gainDb: 59 },
      { type: 'TOGGLE_COMP', channelId: 'ch1' },
      { type: 'SET_COMP_THRESHOLD', channelId: 'ch1', thresholdDb: -2 },
    ]);
    expect(getChannelMeterDb(cheatedGain.channels.ch1, cheatedGain)).toBe(0);
    expect(gainMission.steps[2].isSatisfied(cheatedGain)).toBe(false);
    expect(gainMission.steps[5].isSatisfied(cheatedGain)).toBe(false);

    // 2. puzzle-silent-livestream rejects USB 3-4 AND rejects SQ-Drive even with USB 1-2
    const lsMission = SIMULATOR_MISSIONS.find((m) => m.id === 'puzzle-silent-livestream')!;
    const lsInit = lsMission.initialSetup!(createInitialSQ5State());
    const wrongUsbPair = applyActions(lsInit, [
      { type: 'TOGGLE_AUX_MASTER_MUTE', bus: 'Aux3' },
      { type: 'SET_SEND', channelId: 'ch1', bus: 'Aux3', levelDb: 0 },
      { type: 'SET_SEND', channelId: 'ch3', bus: 'Aux3', levelDb: 0 },
      { type: 'SET_USB_MODE', mode: 'USB-B' },
      { type: 'PATCH_OUTPUT', busId: 'Aux3', target: 'USB', socketPair: 'USB 3-4' },
    ]);
    expect(lsMission.steps[2].isSatisfied(wrongUsbPair)).toBe(false);
    expect(lsMission.steps[3].isSatisfied(wrongUsbPair)).toBe(false);

    const wrongUsbMode = applyActions(lsInit, [
      { type: 'TOGGLE_AUX_MASTER_MUTE', bus: 'Aux3' },
      { type: 'SET_SEND', channelId: 'ch1', bus: 'Aux3', levelDb: 0 },
      { type: 'SET_SEND', channelId: 'ch3', bus: 'Aux3', levelDb: 0 },
      { type: 'PATCH_OUTPUT', busId: 'Aux3', target: 'USB', socketPair: 'USB 1-2' },
    ]);
    expect(wrongUsbMode.usbMode).toBe('SQ-Drive');
    expect(lsMission.steps[2].isSatisfied(wrongUsbMode)).toBe(false);
    expect(lsMission.steps[3].isSatisfied(wrongUsbMode)).toBe(false);

    // 3. puzzle-stagebox-mismatch rejects mismatched SLink sockets and skipping Ch 11 mute
    const stageboxMission = SIMULATOR_MISSIONS.find((m) => m.id === 'puzzle-stagebox-mismatch')!;
    const stageboxInit = stageboxMission.initialSetup!(createInitialSQ5State());
    const mismatchedSockets = applyActions(stageboxInit, [
      { type: 'PATCH_CHANNEL', channelId: 'ch3', source: 'SLink', socket: 5 },
      { type: 'PATCH_CHANNEL', channelId: 'ch5', source: 'SLink', socket: 7 },
    ]);
    expect(stageboxMission.steps[0].isSatisfied(mismatchedSockets)).toBe(false);

    const skippedMute = applyActions(stageboxInit, [
      { type: 'PATCH_CHANNEL', channelId: 'ch3', source: 'SLink', socket: 1 },
      { type: 'PATCH_CHANNEL', channelId: 'ch5', source: 'SLink', socket: 3 },
      { type: 'TOGGLE_48V', channelId: 'ch11' },
      { type: 'TOGGLE_POLARITY', channelId: 'ch9' },
    ]);
    expect(stageboxMission.steps[1].isSatisfied(skippedMute)).toBe(false);
  });

  it('reports -60 dBFS dead meters in puzzle-stagebox-mismatch until patched and +48V enabled', () => {
    const stageboxMission = SIMULATOR_MISSIONS.find((m) => m.id === 'puzzle-stagebox-mismatch')!;
    const initial = stageboxMission.initialSetup!(createInitialSQ5State());

    expect(getChannelMeterDb(initial.channels.ch3, initial)).toBe(-60);
    expect(getChannelMeterDb(initial.channels.ch5, initial)).toBe(-60);
    expect(getChannelMeterDb(initial.channels.ch11, initial)).toBe(-60);

    const fixed = applyActions(initial, [
      { type: 'PATCH_CHANNEL', channelId: 'ch3', source: 'SLink', socket: 1 },
      { type: 'PATCH_CHANNEL', channelId: 'ch5', source: 'SLink', socket: 3 },
      { type: 'TOGGLE_48V', channelId: 'ch11' },
    ]);
    expect(getChannelMeterDb(fixed.channels.ch3, fixed)).toBeGreaterThan(-60);
    expect(getChannelMeterDb(fixed.channels.ch5, fixed)).toBeGreaterThan(-60);
    expect(getChannelMeterDb(fixed.channels.ch11, fixed)).toBeGreaterThan(-60);
  });

  it('clamps preamp gain per source (Local 0..60, SLink 5..60, USB -24..+24) and clears pad on USB patch', () => {
    const initial = createInitialSQ5State();

    const localLow = sq5Reducer(initial, { type: 'SET_GAIN', channelId: 'ch1', gainDb: -10 });
    expect(localLow.channels.ch1.gainDb).toBe(0);
    const localHigh = sq5Reducer(localLow, { type: 'SET_GAIN', channelId: 'ch1', gainDb: 75 });
    expect(localHigh.channels.ch1.gainDb).toBe(60);

    const slinkLow = sq5Reducer(initial, { type: 'SET_GAIN', channelId: 'ch3', gainDb: 0 });
    expect(slinkLow.channels.ch3.gainDb).toBe(5);
    const slinkHigh = sq5Reducer(slinkLow, { type: 'SET_GAIN', channelId: 'ch3', gainDb: 75 });
    expect(slinkHigh.channels.ch3.gainDb).toBe(60);

    const paddedLocal = sq5Reducer(initial, { type: 'TOGGLE_PAD_20DB', channelId: 'ch1' });
    expect(paddedLocal.channels.ch1.pad20db).toBe(true);
    const patchedUsb = sq5Reducer(paddedLocal, {
      type: 'PATCH_CHANNEL',
      channelId: 'ch1',
      source: 'USB',
      socket: 1,
    });
    expect(patchedUsb.channels.ch1.pad20db).toBe(false);
    expect(patchedUsb.channels.ch1.gainDb).toBe(24);

    const usbLow = sq5Reducer(patchedUsb, { type: 'SET_GAIN', channelId: 'ch1', gainDb: -40 });
    expect(usbLow.channels.ch1.gainDb).toBe(-24);
    const usbHigh = sq5Reducer(usbLow, { type: 'SET_GAIN', channelId: 'ch1', gainDb: 40 });
    expect(usbHigh.channels.ch1.gainDb).toBe(24);
  });

  it('protects ch1/ch6 in Scene 3 only when safed, and honors globalFilters.network and mixConfig', () => {
    const initial = createInitialSQ5State();

    // Unsafed Scene 3 recall mutes ch1 and ch6
    const unsafedScene3 = sq5Reducer(initial, { type: 'RECALL_SCENE', sceneId: 3 });
    expect(unsafedScene3.channels.ch1.muted).toBe(true);
    expect(unsafedScene3.channels.ch6.muted).toBe(true);

    // Safed ch1 and ch6 stay unmuted on Scene 3 recall
    const safedScene3 = applyActions(initial, [
      { type: 'TOGGLE_CHANNEL_SAFE', channelId: 'ch1' },
      { type: 'TOGGLE_CHANNEL_SAFE', channelId: 'ch6' },
      { type: 'RECALL_SCENE', sceneId: 3 },
    ]);
    expect(safedScene3.channels.ch1.muted).toBe(false);
    expect(safedScene3.channels.ch6.muted).toBe(false);

    // globalFilters.network (default true) preserves sq4YouEnabled; unlocking resets to baseline true
    const netLocked = applyActions(initial, [
      { type: 'TOGGLE_SQ4YOU' },
      { type: 'RECALL_SCENE', sceneId: 1 },
    ]);
    expect(netLocked.sq4YouEnabled).toBe(false);

    const netUnlocked = applyActions(netLocked, [
      { type: 'TOGGLE_GLOBAL_FILTER', key: 'network' },
      { type: 'RECALL_SCENE', sceneId: 1 },
    ]);
    expect(netUnlocked.sq4YouEnabled).toBe(true);

    // globalFilters.mixConfig (default false) resets busConfig; locking preserves custom split
    const busReset = applyActions(initial, [
      { type: 'SET_BUS_CONFIG', auxCount: 9 },
      { type: 'RECALL_SCENE', sceneId: 1 },
    ]);
    expect(busReset.busConfig).toEqual({ auxCount: 8, groupCount: 4 });

    const busPreserved = applyActions(initial, [
      { type: 'TOGGLE_GLOBAL_FILTER', key: 'mixConfig' },
      { type: 'SET_BUS_CONFIG', auxCount: 9 },
      { type: 'RECALL_SCENE', sceneId: 1 },
    ]);
    expect(busPreserved.busConfig).toEqual({ auxCount: 9, groupCount: 3 });
  });

  it('respects auxSourceTap in getBusMeterDb, uses blue FX1 styling, and triggers PK at -3 dBFS', () => {
    const base = createInitialSQ5State();
    const isolated = applyActions(base, [
      ...base.channelOrder
        .filter((id) => id !== 'ch1')
        .map((id) => ({ type: 'TOGGLE_MUTE' as const, channelId: id })),
      { type: 'SET_GAIN', channelId: 'ch1', gainDb: 34 }, // -44 + 34 = -10 dBFS, strong comp GR
      { type: 'SET_SEND', channelId: 'ch1', bus: 'Aux1', levelDb: 0 },
      { type: 'SET_PEQ_BAND', channelId: 'ch1', bandLabel: 'LF', patch: { gainDb: 8 } },
      { type: 'SET_PEQ_BAND', channelId: 'ch1', bandLabel: 'LM', patch: { gainDb: 8 } },
      { type: 'SET_PEQ_BAND', channelId: 'ch1', bandLabel: 'HM', patch: { gainDb: 8 } },
      { type: 'SET_PEQ_BAND', channelId: 'ch1', bandLabel: 'HF', patch: { gainDb: 8 } },
    ]);

    const preDb = getBusMeterDb('Aux1', sq5Reducer(isolated, { type: 'SET_AUX_SOURCE_TAP', bus: 'Aux1', tap: 'Post-Preamp' }));
    const eqDb = getBusMeterDb('Aux1', sq5Reducer(isolated, { type: 'SET_AUX_SOURCE_TAP', bus: 'Aux1', tap: 'Post-EQ' }));
    const compDb = getBusMeterDb('Aux1', sq5Reducer(isolated, { type: 'SET_AUX_SOURCE_TAP', bus: 'Aux1', tap: 'Post-Comp' }));

    expect(preDb).toBe(-10);
    expect(eqDb).toBeGreaterThan(preDb);
    expect(compDb).toBeLessThan(eqDb);

    const fx1Meta = MIX_BUTTONS.find((btn) => btn.id === 'FX1')!;
    expect(fx1Meta.activeClass).toContain('bg-blue-500');
    expect(fx1Meta.bannerClass).toContain('bg-blue-500/20');

    expect(SQ5_METER_LADDER_SEGMENTS[0].label).toBe('PK');
    expect(SQ5_METER_LADDER_SEGMENTS[0].thresholdDb).toBe(-3);
    expect(SQ5_METER_LADDER_SEGMENTS[0].sqLabel).toBe('+15');
  });

  it('initializes and clamps SET_GATE_PARAMS and reflects gateDepthDb in getChannelOutputMeterDb', () => {
    const initial = createInitialSQ5State();
    expect(initial.channels.ch9.gateDepthDb).toBe(24);
    expect(initial.channels.ch9.gateAttackMs).toBe(1);
    expect(initial.channels.ch9.gateHoldMs).toBe(50);
    expect(initial.channels.ch9.gateReleaseMs).toBe(150);

    const lowClamped = sq5Reducer(initial, {
      type: 'SET_GATE_PARAMS',
      channelId: 'ch9',
      patch: {
        gateThresholdDb: -120,
        gateDepthDb: -10,
        gateAttackMs: 0.01,
        gateHoldMs: 0,
        gateReleaseMs: 2,
      },
    });
    expect(lowClamped.channels.ch9.gateThresholdDb).toBe(-90);
    expect(lowClamped.channels.ch9.gateDepthDb).toBe(0);
    expect(lowClamped.channels.ch9.gateAttackMs).toBe(0.05);
    expect(lowClamped.channels.ch9.gateHoldMs).toBe(1);
    expect(lowClamped.channels.ch9.gateReleaseMs).toBe(10);

    const highClamped = sq5Reducer(lowClamped, {
      type: 'SET_GATE_PARAMS',
      channelId: 'ch9',
      patch: {
        gateThresholdDb: 12,
        gateDepthDb: 80,
        gateAttackMs: 500,
        gateHoldMs: 5000,
        gateReleaseMs: 9000,
      },
    });
    expect(highClamped.channels.ch9.gateThresholdDb).toBe(0);
    expect(highClamped.channels.ch9.gateDepthDb).toBe(60);
    expect(highClamped.channels.ch9.gateAttackMs).toBe(200);
    expect(highClamped.channels.ch9.gateHoldMs).toBe(2000);
    expect(highClamped.channels.ch9.gateReleaseMs).toBe(4000);

    // Partial update preserves unspecified gate fields and drives live output meter attenuation
    // ch9: nominal -38, gain 22 -> -16 dBFS; faderDb -2; gateOn true; threshold -10 engages gate
    const gatedDepth12 = applyActions(initial, [
      { type: 'SET_FADER', channelId: 'ch9', faderDb: 0 },
      { type: 'SET_GATE_PARAMS', channelId: 'ch9', patch: { gateThresholdDb: -10, gateDepthDb: 12 } },
    ]);
    expect(gatedDepth12.channels.ch9.gateAttackMs).toBe(1);
    expect(gatedDepth12.channels.ch9.gateHoldMs).toBe(50);
    expect(gatedDepth12.channels.ch9.gateReleaseMs).toBe(150);
    expect(getChannelMeterDb(gatedDepth12.channels.ch9, gatedDepth12)).toBe(-16);
    expect(getChannelOutputMeterDb(gatedDepth12.channels.ch9, gatedDepth12)).toBe(-28);

    const gatedDepth30 = sq5Reducer(gatedDepth12, {
      type: 'SET_GATE_PARAMS',
      channelId: 'ch9',
      patch: { gateDepthDb: 30 },
    });
    expect(getChannelOutputMeterDb(gatedDepth30.channels.ch9, gatedDepth30)).toBe(-46);
  });

  it('initializes and clamps SET_COMP_PARAMS and reflects compMakeupDb in getChannelOutputMeterDb', () => {
    const initial = createInitialSQ5State();
    expect(initial.channels.ch2.compMode).toBe('RMS');
    expect(initial.channels.ch2.compKnee).toBe('Soft');
    expect(initial.channels.ch2.compAttackMs).toBe(10);
    expect(initial.channels.ch2.compReleaseMs).toBe(120);
    expect(initial.channels.ch2.compMakeupDb).toBe(0);

    const lowClamped = sq5Reducer(initial, {
      type: 'SET_COMP_PARAMS',
      channelId: 'ch2',
      patch: {
        compThresholdDb: -80,
        compRatio: 0.5,
        compMode: 'Peak',
        compKnee: 'Hard',
        compAttackMs: 0.05,
        compReleaseMs: 2,
        compMakeupDb: -6,
      },
    });
    expect(lowClamped.channels.ch2.compThresholdDb).toBe(-46);
    expect(lowClamped.channels.ch2.compRatio).toBe(1);
    expect(lowClamped.channels.ch2.compMode).toBe('Peak');
    expect(lowClamped.channels.ch2.compKnee).toBe('Hard');
    expect(lowClamped.channels.ch2.compAttackMs).toBe(0.3);
    expect(lowClamped.channels.ch2.compReleaseMs).toBe(10);
    expect(lowClamped.channels.ch2.compMakeupDb).toBe(0);

    const highClamped = sq5Reducer(lowClamped, {
      type: 'SET_COMP_PARAMS',
      channelId: 'ch2',
      patch: {
        compThresholdDb: 40,
        compRatio: 50,
        compAttackMs: 900,
        compReleaseMs: 5000,
        compMakeupDb: 30,
      },
    });
    expect(highClamped.channels.ch2.compThresholdDb).toBe(18);
    expect(highClamped.channels.ch2.compRatio).toBe(20);
    expect(highClamped.channels.ch2.compMode).toBe('Peak');
    expect(highClamped.channels.ch2.compKnee).toBe('Hard');
    expect(highClamped.channels.ch2.compAttackMs).toBe(300);
    expect(highClamped.channels.ch2.compReleaseMs).toBe(2000);
    expect(highClamped.channels.ch2.compMakeupDb).toBe(18);

    // ch2 unmuted at fader 0, gain 36: raw = -6 dBFS, thr = 0 (-18 dBFS), ratio 3 -> GR = 8 dB -> -14 dBFS
    const baseComp = applyActions(initial, [
      { type: 'TOGGLE_MUTE', channelId: 'ch2' },
      { type: 'SET_FADER', channelId: 'ch2', faderDb: 0 },
      { type: 'SET_GAIN', channelId: 'ch2', gainDb: 36 },
    ]);
    expect(getChannelOutputMeterDb(baseComp.channels.ch2, baseComp)).toBe(-14);

    // Adding +6 dB makeup lifts output from -14 to -8 dBFS without altering GR or pre-comp meter
    const withMakeup = sq5Reducer(baseComp, {
      type: 'SET_COMP_PARAMS',
      channelId: 'ch2',
      patch: { compMakeupDb: 6 },
    });
    expect(getChannelMeterDb(withMakeup.channels.ch2, withMakeup)).toBe(-6);
    expect(getChannelCompGrDb(withMakeup.channels.ch2, withMakeup)).toBe(8);
    expect(getChannelOutputMeterDb(withMakeup.channels.ch2, withMakeup)).toBe(-8);

    // High makeup (+18 dB) still clamps output meter ceiling at 0 dBFS
    const clampedOutput = sq5Reducer(withMakeup, {
      type: 'SET_COMP_PARAMS',
      channelId: 'ch2',
      patch: { compMakeupDb: 18 },
    });
    expect(getChannelOutputMeterDb(clampedOutput.channels.ch2, clampedOutput)).toBe(0);
  });
});
