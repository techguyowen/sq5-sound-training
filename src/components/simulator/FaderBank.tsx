import { useState, type Dispatch } from 'react';
import { Mic, Power, SlidersHorizontal, Smartphone, Volume2 } from 'lucide-react';
import {
  getChannelMeterDb,
  isChannelMutedByGroup,
  type SQ5Action,
} from '../../state/sq5Reducer';
import type {
  MissionStepGuide,
  SQ5Channel,
  SQ5ConsoleState,
  SQ5MixBus,
  SQ5SendBus,
  SimulatorGuideTarget,
} from '../../types/domain';
import { VerticalFader } from './VerticalFader';
import { GuideNextBadge, TourHotspotBadge } from './TourAndMissionBar';
import {
  DCA_RIDE_OPTIONS,
  LAYERS,
  LAYER_DESCRIPTORS,
  MIX_BUTTONS,
  SCRIBBLE_COLORS,
  SOURCE_BADGE,
  SQ5_BUTTON_CLASSES,
  SQ5_DCA_LABELS,
  chromaticLedClass,
  formatDb,
  formatMutedByGroupLabel,
  guideRingClass,
  isGuideTarget,
  isStripGuideTarget,
  meterColorClass,
  meterPercent,
  type TourZoneId,
} from './simulatorConfig';

const MIX_GUIDE_TARGETS: Record<SQ5MixBus, SimulatorGuideTarget> = {
  LR: 'mix-lr',
  Aux1: 'mix-aux1',
  Aux2: 'mix-aux2',
  Aux3: 'mix-aux3',
  FX1: 'mix-fx1',
};

const FADER_SCALE_MARKS: readonly { label: string; db: number; isUnity?: boolean }[] = [
  { label: '10', db: 10 },
  { label: '5', db: 5 },
  { label: '0', db: 0, isUnity: true },
  { label: '5', db: -5 },
  { label: '10', db: -10 },
  { label: '20', db: -20 },
  { label: '30', db: -30 },
  { label: '40', db: -40 },
  { label: '∞', db: -60 },
];

export interface FaderBankProps {
  state: SQ5ConsoleState;
  dispatch: Dispatch<SQ5Action>;
  selectedCh: SQ5Channel;
  activeSendBus: SQ5SendBus | null;
  isSendsOnFaders: boolean;
  beginnerLabels: boolean;
  tourOpen: boolean;
  activeTourZone: TourZoneId;
  onSelectTourZone: (zone: TourZoneId) => void;
  activeGuide: MissionStepGuide | null;
  stepGuideTarget?: SimulatorGuideTarget | null;
  focusedLabMode?: boolean;
  focusedChannelIds?: readonly string[];
  forceLayerBar?: boolean;
  focusedAuxBus?: SQ5SendBus | null;
  showDcasInFocused?: boolean;
  showFx1InFocused?: boolean;
}

export function FaderBank({
  state,
  dispatch,
  selectedCh,
  activeSendBus,
  isSendsOnFaders,
  beginnerLabels,
  tourOpen,
  activeTourZone,
  onSelectTourZone,
  activeGuide,
  stepGuideTarget = null,
  focusedLabMode = false,
  focusedChannelIds,
  forceLayerBar = false,
  focusedAuxBus = null,
  showDcasInFocused = false,
  showFx1InFocused = false,
}: FaderBankProps) {
  const [mobileFocusMode, setMobileFocusMode] = useState(false);
  const [showDcas, setShowDcas] = useState(true);
  const [resetHintVisible, setResetHintVisible] = useState(false);

  const activeDcaMovedCount = DCA_RIDE_OPTIONS.filter(
    (dca) => (state.dcaFaders[dca] ?? 0) !== 0,
  ).length;

  const activeMixMeta = MIX_BUTTONS.find((m) => m.id === state.activeMix) ?? MIX_BUTTONS[0];
  const lrButtonMeta = MIX_BUTTONS[0];
  const auxMixButtons = MIX_BUTTONS.filter((m) => m.id === 'Aux1' || m.id === 'Aux2' || m.id === 'Aux3');
  const visibleChannelIds = state.layerChannels[state.activeLayer];
  const activeLayerMeta = LAYER_DESCRIPTORS[state.activeLayer];
  const fxButtonMeta = MIX_BUTTONS.find((m) => m.id === 'FX1') ?? MIX_BUTTONS[4];
  const targetChannelHidden =
    activeGuide?.channelId !== undefined && !visibleChannelIds.includes(activeGuide.channelId);
  const targetLayerBar = isGuideTarget(activeGuide, 'layer-bar') || targetChannelHidden;
  const targetAuxMaster = isGuideTarget(activeGuide, 'aux-master');
  const targetLr = isGuideTarget(activeGuide, MIX_GUIDE_TARGETS[lrButtonMeta.id]);
  const targetFx1 = isGuideTarget(activeGuide, 'mix-fx1');

  const focusedChannels = focusedLabMode
    ? (focusedChannelIds ?? [activeGuide?.channelId ?? selectedCh.id])
        .map((id) => state.channels[id])
        .filter((ch): ch is SQ5Channel => ch !== undefined)
    : [];
  const compactFocusedStrip = focusedLabMode && focusedChannels.length > 3;

  const stripGroups: string[][] = [];
  for (let i = 0; i < visibleChannelIds.length; i += 4) {
    stripGroups.push(visibleChannelIds.slice(i, i + 4));
  }

  const renderChannelStrip = (ch: SQ5Channel, isFirstVisible: boolean, focusLayout: boolean) => {
    const isSelected = state.selectedChannelId === ch.id;
    const mutedByGroup = isChannelMutedByGroup(ch, state);
    const effectivelyMuted = ch.muted || mutedByGroup;
    const isUsbOffline = ch.source === 'USB' && state.usbMode !== 'USB-B';
    const meterDb = getChannelMeterDb(ch, state);
    const meterDbLabel = meterDb <= -59 ? '-∞' : `${meterDb.toFixed(1)} dBFS`;
    const isPeak = meterDb >= -3;
    const faderVal = activeSendBus ? ch.sends[activeSendBus] : ch.faderDb;
    const mgDesc = formatMutedByGroupLabel(ch.muteGroup);
    const muteLabel = mutedByGroup
      ? ch.muted
        ? `M+MG${ch.muteGroup}`
        : `MG${ch.muteGroup}`
      : 'MUTE';
    const muteTitle = mutedByGroup
      ? `Silenced by ${mgDesc} — toggling Mute affects individual mute only`
      : `Toggle Mute for Ch ${ch.number} (${ch.name})`;
    const targetMute = isGuideTarget(activeGuide, 'fader-mute', ch.id);
    const targetSelForStrip =
      activeGuide !== null &&
      isStripGuideTarget(activeGuide.target) &&
      activeGuide.channelId === ch.id &&
      state.selectedChannelId !== ch.id;
    const targetSel = isGuideTarget(activeGuide, 'fader-sel', ch.id) || targetSelForStrip;
    const targetPafl = isGuideTarget(activeGuide, 'fader-pafl', ch.id);
    const targetSlider = isGuideTarget(activeGuide, 'fader-slider', ch.id);

    const enlarged = focusLayout && focusedLabMode && !compactFocusedStrip;
    const stripWidthClass = !focusLayout
      ? 'flex-1 min-w-[60px]'
      : !focusedLabMode
        ? 'w-full max-w-[170px] p-2'
        : compactFocusedStrip
          ? 'w-[104px] shrink-0 p-1.5'
          : focusedChannels.length === 3
            ? 'w-[144px] shrink-0 p-2'
            : 'w-[176px] shrink-0 p-2';

    const showStatusBadge =
      isUsbOffline ||
      (!focusedLabMode && effectivelyMuted) ||
      (!ch.assignedToLR && !isSendsOnFaders);

    return (
      <div
        key={ch.id}
        className={`rounded-xl border flex flex-col items-center ${
          enlarged ? 'gap-1.5' : 'gap-1'
        } transition-colors min-w-0 ${stripWidthClass} ${
          isSelected
            ? 'bg-[#182336] border-emerald-400/85 shadow-[0_0_16px_rgba(52,211,153,0.18)]'
            : 'bg-[#121722] border-[#242e40]'
        }`}
      >
        {tourOpen && !focusLayout && (
          <div className="h-4 flex items-center justify-center">
            {isFirstVisible && (
              <TourHotspotBadge zone={1} activeZone={activeTourZone} onSelect={onSelectTourZone} />
            )}
          </div>
        )}

        <button
          type="button"
          onClick={() => dispatch({ type: 'SELECT_CHANNEL', channelId: ch.id })}
          aria-pressed={isSelected}
          aria-label={`Select Channel ${ch.number}: ${ch.name}`}
          className={`w-full rounded-lg border ${
            enlarged ? 'px-2 py-1.5' : 'px-1 py-1'
          } text-center transition-all cursor-pointer ${
            SCRIBBLE_COLORS[ch.color]
          } ${tourOpen && activeTourZone === 1 ? 'ring-2 ring-amber-400' : ''}`}
        >
          <div
            className={`flex items-center justify-between gap-1 font-mono opacity-95 ${
              enlarged ? 'text-xs' : 'text-[8px]'
            }`}
          >
            <span className="font-bold">{ch.number}</span>
            <span className="truncate">
              {SOURCE_BADGE[ch.source]}
              {ch.socket}
            </span>
          </div>
          <div
            className={`font-bold truncate leading-tight mt-0.5 ${
              enlarged ? 'text-sm' : 'text-[9px]'
            }`}
          >
            {ch.name}
          </div>
          {!focusedLabMode && (ch.dca || ch.ammAssigned) && (
            <div className="flex items-center justify-center gap-0.5 mt-0.5 text-[7px] font-mono">
              {ch.dca && <span className="px-1 rounded bg-slate-950/65 text-cyan-200">D{ch.dca}</span>}
              {ch.ammAssigned && (
                <span className="px-1 rounded bg-emerald-500/30 text-emerald-200">AMM</span>
              )}
            </div>
          )}
        </button>

        <div
          className={`w-full space-y-1 rounded transition-all ${
            tourOpen && activeTourZone === 2 ? 'ring-2 ring-amber-400 p-0.5' : ''
          }`}
        >
          {tourOpen && !focusLayout && (
            <div className="h-4 flex items-center justify-center">
              {isFirstVisible && (
                <TourHotspotBadge zone={2} activeZone={activeTourZone} onSelect={onSelectTourZone} />
              )}
            </div>
          )}

          <button
            type="button"
            aria-pressed={ch.muted}
            aria-label={muteTitle}
            title={muteTitle}
            onClick={() => dispatch({ type: 'TOGGLE_MUTE', channelId: ch.id })}
            className={`w-full ${
              enlarged ? 'py-1.5 rounded-lg text-xs' : 'py-1 rounded text-[9px]'
            } font-mono font-black border transition-all cursor-pointer ${
              mutedByGroup && !ch.muted
                ? SQ5_BUTTON_CLASSES.muteGroupActive
                : effectivelyMuted
                  ? SQ5_BUTTON_CLASSES.muteActive
                  : SQ5_BUTTON_CLASSES.idle
            } ${guideRingClass(targetMute)}`}
          >
            {muteLabel}
            {targetMute && <GuideNextBadge />}
          </button>

          <button
            type="button"
            aria-pressed={isSelected}
            aria-label={`SEL Channel ${ch.number} ${ch.name}`}
            onClick={() => dispatch({ type: 'SELECT_CHANNEL', channelId: ch.id })}
            className={`w-full ${
              enlarged ? 'py-1.5 rounded-lg text-xs' : 'py-1 rounded text-[9px]'
            } font-mono font-bold border transition-colors cursor-pointer ${
              isSelected ? SQ5_BUTTON_CLASSES.selActive : SQ5_BUTTON_CLASSES.idle
            } ${guideRingClass(targetSel)}`}
          >
            SEL
            {targetSel && <GuideNextBadge />}
          </button>

          <button
            type="button"
            aria-pressed={ch.pafl}
            aria-label={`PAFL Channel ${ch.number} ${ch.name}`}
            onClick={() => dispatch({ type: 'TOGGLE_PAFL', channelId: ch.id })}
            className={`w-full ${
              enlarged ? 'py-1.5 rounded-lg text-xs' : 'py-1 rounded text-[9px]'
            } font-mono font-bold border transition-colors cursor-pointer ${
              ch.pafl ? SQ5_BUTTON_CLASSES.paflActive : SQ5_BUTTON_CLASSES.idle
            } ${tourOpen && activeTourZone === 9 && ch.pafl ? 'ring-2 ring-amber-300' : ''} ${guideRingClass(targetPafl)}`}
          >
            PAFL
            {targetPafl && <GuideNextBadge />}
          </button>
        </div>

        <div
          className="w-full flex items-center justify-center gap-1.5 py-0.5 rounded bg-[#090d16] border border-slate-800/80"
          title={`Pre-mute input: ${meterDbLabel}${isPeak ? ' — Peak warning (-3 dBFS or hotter)' : ''}`}
        >
          <span
            className={`inline-flex items-center gap-1 font-mono text-slate-400 ${
              enlarged ? 'text-[10px]' : 'text-[7px]'
            }`}
          >
            <span
              className={`rounded-full border ${enlarged ? 'w-2 h-2' : 'w-1.5 h-1.5'} ${
                isPeak
                  ? 'bg-rose-500 border-rose-200 shadow-[0_0_6px_rgba(244,63,94,0.95)]'
                  : 'bg-slate-900 border-slate-700'
              }`}
              title={isPeak ? 'Peak warning (-3 dBFS or hotter)' : 'Peak LED off'}
            />
            Pk
          </span>
          <span
            className={`rounded-full border ${enlarged ? 'w-2.5 h-2.5' : 'w-2 h-2'} ${chromaticLedClass(meterDb)}`}
            title={`Chromatic meter LED: ${meterDbLabel}`}
          />
        </div>

        <div
          className={`flex flex-col items-center w-full rounded transition-all ${
            tourOpen && activeTourZone === 3 ? 'ring-2 ring-amber-400 bg-amber-400/5 p-0.5' : ''
          } ${targetSlider ? `bg-cyan-500/5 p-0.5 ${guideRingClass(true)}` : ''}`}
        >
          {targetSlider && <GuideNextBadge position="inside-top-right" />}
          {tourOpen && !focusLayout && (
            <div className="h-4 flex items-center justify-center">
              {isFirstVisible && (
                <TourHotspotBadge zone={3} activeZone={activeTourZone} onSelect={onSelectTourZone} />
              )}
            </div>
          )}
          {(!focusedLabMode || showStatusBadge) && (
            <div className="h-3.5 flex items-center justify-center w-full">
              {isUsbOffline ? (
                <span
                  className={`px-1 py-0.5 rounded bg-rose-600/25 border border-rose-400/60 font-mono font-black text-rose-200 leading-none ${
                    enlarged ? 'text-[10px]' : 'text-[7px]'
                  }`}
                  title="USB Offline (SQ-Drive) — switch USB Mode to USB-B"
                >
                  USB OFF
                </span>
              ) : !focusedLabMode && effectivelyMuted ? (
                <span
                  className={`px-1.5 py-0.5 rounded border font-mono font-black leading-none text-[7px] ${
                    meterDb > -50
                      ? 'bg-rose-600/25 border-amber-300/70 text-amber-100'
                      : 'bg-rose-600/20 border-rose-400/50 text-rose-200'
                  }`}
                  title={
                    meterDb > -50
                      ? 'Signal is arriving, output is muted!'
                      : 'Channel output is muted'
                  }
                >
                  MUTED
                </span>
              ) : !ch.assignedToLR && !isSendsOnFaders ? (
                <span
                  className={`px-1 py-0.5 rounded bg-slate-800 border border-slate-600 font-mono font-bold text-slate-300 leading-none ${
                    enlarged ? 'text-[10px]' : 'text-[7px]'
                  }`}
                  title="Unassigned from Main LR"
                >
                  NO LR
                </span>
              ) : null}
            </div>
          )}
          <div className={`flex items-center justify-center ${enlarged ? 'gap-2' : 'gap-0.5'} w-full`}>
            <div
              className={`${
                focusedLabMode ? 'h-36 w-2' : focusLayout ? 'h-40 w-2' : 'h-32 w-1.5'
              } rounded-full bg-[#06090f] border ${
                effectivelyMuted && meterDb > -50 ? 'border-amber-400/60' : 'border-slate-800'
              } flex items-end overflow-hidden shrink-0`}
              title={
                effectivelyMuted
                  ? `Pre-mute input: ${meterDbLabel} — Signal is arriving, output is muted!`
                  : `Pre-mute input: ${meterDbLabel}`
              }
            >
              <div
                className={`w-full transition-all ${meterColorClass(meterDb)}`}
                style={{ height: `${meterPercent(meterDb)}%` }}
              />
            </div>
            <div className={effectivelyMuted ? 'opacity-55 transition-opacity' : 'transition-opacity'}>
              <VerticalFader
                value={faderVal}
                heightClass={focusedLabMode ? 'h-36' : focusLayout ? 'h-40' : 'h-36'}
                accent={isSendsOnFaders ? 'send' : 'default'}
                highlightZeroLine={tourOpen && activeTourZone === 3}
                ariaLabel={`${ch.name} ${activeSendBus ? `${activeSendBus} send` : 'fader'}`}
                onChange={(val) => {
                  if (activeSendBus) {
                    dispatch({ type: 'SET_SEND', channelId: ch.id, bus: activeSendBus, levelDb: val });
                  } else {
                    dispatch({ type: 'SET_FADER', channelId: ch.id, faderDb: val });
                  }
                }}
              />
            </div>
          </div>
        </div>

        <div
          className={`font-mono font-bold ${enlarged ? 'text-xs leading-none' : 'text-[9px]'} ${
            isSendsOnFaders ? 'text-blue-300' : 'text-slate-200'
          }`}
        >
          {formatDb(faderVal)} dB
        </div>
      </div>
    );
  };

  const renderMasterStrip = (focused = false) => (
    <div
      className={`${
        focused ? 'w-[116px] p-2 gap-1.5' : 'w-[78px] p-1.5 gap-1.5'
      } shrink-0 rounded-xl bg-[#161c29] border-2 flex flex-col items-center justify-between transition-all ${
        tourOpen && activeTourZone === 3 ? 'border-amber-400 ring-2 ring-amber-400/70' : 'border-slate-700'
      } ${guideRingClass(targetAuxMaster)}`}
    >
      {targetAuxMaster && <GuideNextBadge position="inside-top-right" />}
      <div
        className={`w-full rounded-lg bg-rose-500/20 border border-rose-400/60 ${
          focused ? 'px-1.5 py-1' : 'px-1 py-1'
        } text-center`}
      >
        <div
          className={`font-mono uppercase text-rose-300 leading-none ${
            focused ? 'text-[10px]' : 'text-[7px]'
          }`}
        >
          MASTER
        </div>
        <div
          className={`font-black text-white truncate leading-tight mt-0.5 ${
            focused ? 'text-sm' : 'text-[11px]'
          }`}
        >
          {activeMixMeta.label}
        </div>
        <div className={`text-slate-300 truncate ${focused ? 'text-xs' : 'text-[7px]'}`}>
          {activeMixMeta.sub}
        </div>
      </div>

      {activeSendBus && (!focused || state.auxMasters[activeSendBus].muted) ? (
        <button
          type="button"
          aria-pressed={state.auxMasters[activeSendBus].muted}
          aria-label={`Mute ${activeMixMeta.label} master`}
          onClick={() => dispatch({ type: 'TOGGLE_AUX_MASTER_MUTE', bus: activeSendBus })}
          className={`w-full ${
            focused ? 'py-1.5 rounded-lg text-xs' : 'py-1 rounded text-[9px]'
          } font-mono font-black border transition-all cursor-pointer ${
            state.auxMasters[activeSendBus].muted ? SQ5_BUTTON_CLASSES.muteActive : SQ5_BUTTON_CLASSES.idle
          }`}
        >
          MUTE
        </button>
      ) : !focused ? (
        <div
          className="w-full py-1 rounded text-[8px] font-mono font-bold text-center bg-cyan-500/15 border border-cyan-500/30 text-cyan-200 flex flex-col items-center justify-center leading-tight"
          title="Hardware LR strip includes a physical MUTE button; simulator keeps Main LR ON for safety"
        >
          <span className="inline-flex items-center gap-1 text-[9px]">
            <Power className="w-2.5 h-2.5" /> ON
          </span>
          <span className="text-[6.5px] font-normal text-cyan-200/80">HW has LR Mute</span>
        </div>
      ) : null}

      <div className={`flex items-center justify-center ${focused ? 'gap-1.5' : 'gap-0.5'} w-full flex-1`}>
        <div
          className={`relative ${focused ? 'h-36 w-5' : 'h-36 w-3.5'} shrink-0 select-none`}
          aria-hidden="true"
        >
          {FADER_SCALE_MARKS.map((mark) => {
            const pct = ((mark.db + 60) / 70) * 100;
            return (
              <span
                key={`${mark.label}-${mark.db}`}
                className={`absolute right-0 -translate-y-1/2 font-mono leading-none ${
                  focused ? 'text-[10px]' : 'text-[7px]'
                } ${
                  mark.isUnity ? 'text-cyan-300 font-black' : 'text-slate-500'
                }`}
                style={{ bottom: `${pct}%` }}
              >
                {mark.label}
              </span>
            );
          })}
        </div>
        <VerticalFader
          value={activeSendBus ? state.auxMasters[activeSendBus].faderDb : state.lrFaderDb}
          heightClass="h-36"
          accent="master"
          highlightZeroLine={tourOpen && activeTourZone === 3}
          ariaLabel={`${activeMixMeta.label} master fader`}
          onChange={(val) => {
            if (activeSendBus) {
              dispatch({ type: 'SET_AUX_MASTER_FADER', bus: activeSendBus, faderDb: val });
            } else {
              dispatch({ type: 'SET_LR_FADER', faderDb: val });
            }
          }}
        />
      </div>

      <div className={`${focused ? 'text-xs leading-none' : 'text-[10px]'} font-mono font-bold text-rose-300`}>
        {formatDb(activeSendBus ? state.auxMasters[activeSendBus].faderDb : state.lrFaderDb)} dB
      </div>
    </div>
  );

  const renderMixSelectColumn = (focused = false) => {
    const mixTarget = stepGuideTarget ?? activeGuide?.target ?? null;
    const visibleAuxMixButtons = focused
      ? auxMixButtons.filter(
          (mix) =>
            state.activeMix === mix.id ||
            mix.id === focusedAuxBus ||
            mixTarget === MIX_GUIDE_TARGETS[mix.id],
        )
      : auxMixButtons;
    const showFxInColumn = focused && showFx1InFocused;

    return (
      <div
        className={`${
          focused ? 'w-[108px] p-2 gap-1.5 justify-start' : 'w-[66px] p-1.5 gap-1.5 justify-between'
        } shrink-0 rounded-xl bg-[#0d121c] border border-[#242e40] flex flex-col transition-all ${
          tourOpen && activeTourZone === 7 ? 'ring-2 ring-amber-400 bg-amber-400/5' : ''
        }`}
      >
        <div className={focused ? 'space-y-1.5' : 'space-y-1'}>
          <div
            className={`flex items-center justify-center gap-0.5 font-mono uppercase tracking-wider text-slate-400 font-bold ${
              focused ? 'text-xs' : 'text-[7px]'
            }`}
          >
            <span>Mix</span>
            {tourOpen && (
              <TourHotspotBadge zone={7} activeZone={activeTourZone} onSelect={onSelectTourZone} />
            )}
          </div>

          <button
            type="button"
            aria-pressed={state.activeMix === 'LR'}
            title={lrButtonMeta.description}
            onClick={() => dispatch({ type: 'SET_MIX', mix: lrButtonMeta.id })}
            className={`w-full ${
              focused ? 'py-2 px-1.5 rounded-lg' : 'py-2 px-1 rounded-md'
            } border text-center transition-all cursor-pointer ${
              state.activeMix === 'LR' ? lrButtonMeta.activeClass : lrButtonMeta.idleClass
            } ${tourOpen && activeTourZone === 9 ? 'ring-2 ring-amber-400' : ''} ${guideRingClass(targetLr)}`}
          >
            <div className={`${focused ? 'text-sm' : 'text-[11px]'} font-black font-mono leading-none`}>
              {lrButtonMeta.label}
            </div>
            <div
              className={`${focused ? 'text-[11px] mt-1' : 'text-[7px] mt-0.5'} font-semibold leading-none ${
                state.activeMix === 'LR' ? 'opacity-90' : 'text-blue-200/80'
              }`}
            >
              {lrButtonMeta.sub}
            </div>
            {targetLr && <GuideNextBadge />}
          </button>
        </div>

        {(visibleAuxMixButtons.length > 0 || showFxInColumn) && (
          <div className={`flex flex-col ${focused ? 'gap-1.5' : 'gap-1.5 flex-1 justify-end'}`}>
            {!focused && (
              <div className="text-[7px] font-mono uppercase text-center text-slate-500 tracking-wider">
                Aux 1–3
              </div>
            )}
            {visibleAuxMixButtons.map((mix) => {
              const active = state.activeMix === mix.id;
              const targetMix = isGuideTarget(activeGuide, MIX_GUIDE_TARGETS[mix.id]);
              return (
                <button
                  key={mix.id}
                  type="button"
                  aria-pressed={active}
                  title={mix.description}
                  onClick={() => dispatch({ type: 'SET_MIX', mix: mix.id })}
                  className={`w-full ${
                    focused ? 'py-2 px-1.5 rounded-lg' : 'py-2 px-1 rounded-md'
                  } border text-center transition-all cursor-pointer ${
                    active ? mix.activeClass : mix.idleClass
                  } ${guideRingClass(targetMix)}`}
                >
                  <div className={`${focused ? 'text-sm' : 'text-[10px]'} font-black font-mono leading-none`}>
                    {mix.label}
                  </div>
                  <div
                    className={`${focused ? 'text-[11px] mt-1' : 'text-[7px] mt-0.5'} font-semibold leading-none ${
                      active ? 'opacity-95' : 'text-blue-200/75'
                    }`}
                  >
                    {mix.sub}
                  </div>
                  {targetMix && <GuideNextBadge />}
                </button>
              );
            })}
            {showFxInColumn && (
              <button
                type="button"
                aria-pressed={state.activeMix === 'FX1'}
                title={fxButtonMeta.description}
                onClick={() => dispatch({ type: 'SET_MIX', mix: 'FX1' })}
                className={`w-full py-2 px-1.5 rounded-lg border text-center transition-all cursor-pointer ${
                  state.activeMix === 'FX1' ? fxButtonMeta.activeClass : fxButtonMeta.idleClass
                } ${guideRingClass(targetFx1)}`}
              >
                <div className="text-sm font-black font-mono leading-none">{fxButtonMeta.label}</div>
                <div className="text-[11px] font-semibold mt-1 leading-none opacity-95">
                  {fxButtonMeta.sub}
                </div>
                {targetFx1 && <GuideNextBadge />}
              </button>
            )}
          </div>
        )}
      </div>
    );
  };

  const renderLayerButtons = (vertical: boolean, focused = false) => (
    <div
      className={`rounded-lg transition-all ${
        vertical
          ? 'flex flex-col gap-1'
          : `flex flex-wrap items-center ${focused ? 'justify-center gap-2' : 'gap-1'}`
      } ${tourOpen && activeTourZone === 4 ? 'p-1 ring-2 ring-amber-400 bg-amber-400/10' : ''} ${
        targetLayerBar ? `p-1.5 bg-cyan-500/5 ${guideRingClass(true)}` : ''
      }`}
    >
      {targetLayerBar && <GuideNextBadge />}
      <div className={`flex items-center ${vertical ? 'justify-between mb-0.5' : 'gap-1 mr-1'}`}>
        <span
          className={`${focused ? 'text-xs' : 'text-[8px]'} font-mono uppercase text-slate-400 font-bold`}
          title="Layers A–F are church custom examples"
        >
          Layers
        </span>
        {tourOpen && (
          <TourHotspotBadge zone={4} activeZone={activeTourZone} onSelect={onSelectTourZone} />
        )}
      </div>
      {LAYERS.map((layer) => {
        const active = state.activeLayer === layer;
        const panicHighlight = tourOpen && activeTourZone === 9 && layer === 'A';
        return (
          <button
            key={layer}
            type="button"
            aria-pressed={active}
            aria-label={`Layer ${layer}: ${LAYER_DESCRIPTORS[layer].label}`}
            title={`Layer ${layer}: ${LAYER_DESCRIPTORS[layer].label}`}
            onClick={() => dispatch({ type: 'SET_LAYER', layer })}
            className={`${
              vertical
                ? 'w-full py-1 px-1.5 flex items-center justify-between'
                : focused
                  ? 'w-8 h-8 flex items-center justify-center'
                  : 'w-7 h-7 flex items-center justify-center'
            } rounded-lg ${focused ? 'text-xs' : 'text-[10px]'} font-mono font-black border transition-colors cursor-pointer ${
              active
                ? 'bg-emerald-400 text-slate-950 border-emerald-200 shadow-[0_0_8px_rgba(52,211,153,0.45)]'
                : 'bg-[#161e2d] text-slate-300 border-slate-700 hover:border-slate-500'
            } ${panicHighlight ? 'ring-2 ring-amber-400' : ''}`}
          >
            <span>{layer}</span>
            {vertical && (
              <span
                className={`text-[7px] font-sans font-semibold truncate ml-1 ${
                  active ? 'text-slate-900' : 'text-slate-500'
                }`}
              >
                {state.layerChannels[layer].length}ch
              </span>
            )}
          </button>
        );
      })}
    </div>
  );

  const renderDcaPanel = () => (
    <div
      aria-label="DCA 1 through 5 Master Faders"
      className="rounded-xl bg-[#0e1420] border border-cyan-500/35 p-2.5 space-y-2"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 text-[10px] font-mono">
        <span className="font-bold uppercase tracking-wider text-cyan-300">
          DCAs 1–5 of 8 (Remote Level Masters)
        </span>
        <span className="text-slate-400">
          Affects assigned channels on LR &amp; post-fader sends — does not sum audio
        </span>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2">
        {DCA_RIDE_OPTIONS.map((dca) => {
          const dcaVal = state.dcaFaders[dca] ?? 0;
          const dcaLabel = SQ5_DCA_LABELS[dca] ?? `DCA ${dca}`;
          const memberNums = state.channelOrder
            .map((id) => state.channels[id])
            .filter((ch) => ch.dca === dca)
            .map((ch) => ch.number);
          const unityPct = (60 / 70) * 100;
          return (
            <div
              key={dca}
              className="rounded-lg bg-[#121926] border border-slate-800 px-2.5 py-2 space-y-1.5"
            >
              <div className="flex items-center justify-between gap-1">
                <div className="min-w-0">
                  <div className="text-[10px] font-mono font-black text-white truncate">
                    DCA {dca} · <span className="text-cyan-300">{dcaLabel}</span>
                  </div>
                  <div className="text-[9px] font-mono text-slate-400 truncate">
                    {memberNums.length > 0 ? `Ch ${memberNums.join(', ')}` : 'No channels'}
                  </div>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  <span
                    className={`text-[10px] font-mono font-bold ${
                      dcaVal <= -59
                        ? 'text-rose-400'
                        : dcaVal !== 0
                          ? 'text-amber-300'
                          : 'text-slate-300'
                    }`}
                  >
                    {formatDb(dcaVal)} dB
                  </span>
                  {dcaVal !== 0 && (
                    <button
                      type="button"
                      onClick={() => dispatch({ type: 'SET_DCA_FADER', dca, faderDb: 0 })}
                      title={`Reset DCA ${dca} (${dcaLabel}) to 0 dB unity`}
                      className="px-1 py-0.5 rounded bg-slate-800 border border-slate-600 text-[8px] font-mono font-bold text-cyan-200 hover:bg-slate-700 cursor-pointer"
                    >
                      0
                    </button>
                  )}
                </div>
              </div>
              <div className="relative flex items-center">
                <div
                  aria-hidden="true"
                  className="absolute top-0 bottom-0 w-px bg-cyan-400/75 pointer-events-none"
                  style={{ left: `${unityPct}%` }}
                />
                <input
                  type="range"
                  min={-60}
                  max={10}
                  step={1}
                  value={dcaVal}
                  aria-label={`DCA ${dca} (${dcaLabel}) fader`}
                  aria-valuetext={`${formatDb(dcaVal)} dB`}
                  onChange={(e) =>
                    dispatch({
                      type: 'SET_DCA_FADER',
                      dca,
                      faderDb: Number(e.target.value),
                    })
                  }
                  className="w-full h-1.5 accent-cyan-400 cursor-pointer"
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );

  if (focusedLabMode) {
    return (
      <div className="space-y-3">
        <div className="mx-auto max-w-fit rounded-2xl bg-[#0e131e] border border-[#242e40] text-slate-100 p-3 sm:p-3.5 shadow-xl space-y-2.5">
          {(forceLayerBar || targetLayerBar) && renderLayerButtons(false, true)}

          <div
            className={`flex items-stretch justify-center gap-3 sm:gap-4 ${
              compactFocusedStrip ? 'flex-wrap' : 'flex-wrap sm:flex-nowrap'
            }`}
          >
            <div className={`flex items-stretch justify-center gap-2.5 ${compactFocusedStrip ? 'flex-wrap' : ''}`}>
              {focusedChannels.map((ch, idx) => renderChannelStrip(ch, idx === 0, true))}
            </div>
            <div className="flex items-stretch gap-2.5 sm:pl-3.5 sm:border-l sm:border-slate-800 shrink-0">
              {renderMasterStrip(true)}
              {renderMixSelectColumn(true)}
            </div>
          </div>
        </div>

        {showDcasInFocused && (
          <div className="max-w-5xl mx-auto">{renderDcaPanel()}</div>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-2.5 pt-1">
      {isSendsOnFaders && (
        <div className={`rounded-lg px-4 py-2.5 border-2 flex flex-wrap items-center justify-between gap-2 shadow-lg ${activeMixMeta.bannerClass}`}>
          <div className="flex items-center gap-2 text-xs font-bold">
            <Volume2 className="w-4 h-4 shrink-0" />
            <span className="font-mono uppercase tracking-wider">
              SENDS ON FADERS: {activeMixMeta.label} ({activeMixMeta.sub})
            </span>
            <span className="hidden md:inline font-normal opacity-90">
              — Channel faders now control sends to this bus instead of Main LR.
            </span>
          </div>
          <button
            type="button"
            onClick={() => dispatch({ type: 'SET_MIX', mix: 'LR' })}
            className="px-3 py-1 rounded bg-cyan-50 text-slate-950 text-xs font-black hover:brightness-110 cursor-pointer"
          >
            Return to Main LR
          </button>
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5">
          <span
            className="px-2 py-0.5 rounded bg-slate-900 border border-slate-700 text-[10px] font-mono text-cyan-200"
            title={activeLayerMeta.description}
          >
            Layer {state.activeLayer} · {activeLayerMeta.label} ({visibleChannelIds.length} strips)
          </span>
          <span className="text-[10px] font-mono text-slate-400">
            Showing 12 of 16 physical strips (grouped 4+4+4) + Master
          </span>
          <button
            type="button"
            aria-pressed={showDcas}
            onClick={() => setShowDcas((prev) => !prev)}
            className={`inline-flex items-center gap-1 px-2 py-1 rounded text-[10px] font-mono font-bold border transition-colors cursor-pointer ${
              showDcas
                ? 'bg-cyan-500/20 border-cyan-400/70 text-cyan-200'
                : 'bg-[#161e2d] border-slate-700 text-slate-300 hover:border-slate-500'
            }`}
          >
            <SlidersHorizontal className="w-3 h-3" />
            <span>DCAs 1–5 of 8</span>
            {activeDcaMovedCount > 0 && (
              <span className="px-1 rounded bg-amber-400 text-slate-950 text-[8px] font-black">
                {activeDcaMovedCount}
              </span>
            )}
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-[11px] font-mono text-slate-400">
          <div className="inline-flex lg:hidden rounded-lg bg-slate-900 border border-slate-700 p-0.5">
            <button
              type="button"
              aria-pressed={!mobileFocusMode}
              onClick={() => setMobileFocusMode(false)}
              className={`px-2 py-1 rounded text-[10px] font-bold cursor-pointer ${
                !mobileFocusMode ? 'bg-cyan-500 text-slate-950' : 'text-slate-300'
              }`}
            >
              All Strips
            </button>
            <button
              type="button"
              aria-pressed={mobileFocusMode}
              onClick={() => setMobileFocusMode(true)}
              className={`inline-flex items-center gap-1 px-2 py-1 rounded text-[10px] font-bold cursor-pointer ${
                mobileFocusMode ? 'bg-emerald-400 text-slate-950' : 'text-slate-300'
              }`}
            >
              <Smartphone className="w-3 h-3" />
              Focus Selected
            </button>
          </div>
          {state.talkbackActive && (
            <span className="inline-flex items-center gap-1 text-amber-300 font-bold">
              <Mic className="w-3.5 h-3.5" /> Talkback Open
            </span>
          )}
          <span>
            Fader Bank:{' '}
            <strong className={isSendsOnFaders ? 'text-blue-300' : 'text-cyan-200'}>
              {activeMixMeta.label} ({activeMixMeta.sub})
            </strong>
          </span>
        </div>
      </div>

      <div className="lg:hidden">{renderLayerButtons(false)}</div>

      {beginnerLabels && (
        <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-1.5 rounded-lg bg-[#0d1320] border border-slate-800 text-[11px]">
          <div className="flex flex-wrap items-center gap-2 font-semibold text-slate-200">
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-rose-500" />
              <span className="text-rose-300">RED Mute = OFF</span>
            </span>
            <span className="text-slate-600">·</span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-400" />
              <span className="text-emerald-300">GREEN SEL = Inspect</span>
            </span>
            <span className="text-slate-600">·</span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-amber-400" />
              <span className="text-amber-300">AMBER PAFL = Headphones</span>
            </span>
          </div>
          <span className="text-[10px] font-mono text-cyan-300/90">
            Pk + Chromatic LED sit below PAFL · Cyan tick = 0 dB Unity
          </span>
        </div>
      )}

      {mobileFocusMode && (
        <div className="lg:hidden space-y-2.5">
          <div className="flex flex-wrap gap-1.5">
            {visibleChannelIds.map((id) => {
              const ch = state.channels[id];
              const active = ch.id === selectedCh.id;
              return (
                <button
                  key={id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => dispatch({ type: 'SELECT_CHANNEL', channelId: ch.id })}
                  className={`px-2 py-1 rounded text-[11px] font-mono font-bold border cursor-pointer ${
                    active ? SQ5_BUTTON_CLASSES.selActive : SQ5_BUTTON_CLASSES.idle
                  }`}
                >
                  {ch.number} {ch.name.split(' ')[0]}
                </button>
              );
            })}
          </div>
          <div className="flex items-stretch justify-center gap-2">
            {renderChannelStrip(selectedCh, true, true)}
            {renderMasterStrip()}
            {renderMixSelectColumn()}
          </div>
        </div>
      )}

      <div className={mobileFocusMode ? 'hidden lg:block overflow-x-auto pb-1.5' : 'overflow-x-auto pb-1.5'}>
        <div className="flex items-stretch gap-2 min-w-[1040px]">
          <aside
            aria-label="Fader modifiers and Layers A through F"
            className="hidden lg:flex w-[84px] shrink-0 rounded-xl bg-[#0d121c] border border-[#242e40] p-1.5 flex-col justify-between gap-2"
          >
            <div className="space-y-1">
              <div
                className="w-full py-1 px-1 rounded bg-slate-900 border border-slate-700 text-center text-[8px] font-mono font-bold uppercase text-slate-300"
                title="View key (on real SQ-5, displays fader levels across the 7-inch screen)"
              >
                View
              </div>

              <div className="space-y-1 pt-1 border-t border-slate-800/80">
                <div
                  className="w-full py-1 px-1 rounded bg-blue-950/75 border border-blue-600/50 text-center text-[8px] font-mono font-bold text-blue-200"
                  title="Hold Pre Fade + press Mix Select to switch Pre/Post send tap"
                >
                  Pre Fade
                </div>
                <div
                  className="w-full py-1 px-1 rounded bg-blue-950/75 border border-blue-600/50 text-center text-[8px] font-mono font-bold text-blue-200"
                  title="Hold Assign + press SEL to assign channels to the active mix or DCA"
                >
                  Assign
                </div>
                <div
                  className="w-full py-1 px-0.5 rounded bg-blue-950/75 border border-blue-600/50 text-center text-[7px] font-mono font-bold leading-tight text-blue-200"
                  title="CH to All Mix flips the selected channel's sends across all faders"
                >
                  CH to All Mix
                </div>
              </div>

              <div className="space-y-1 pt-1 border-t border-slate-800/80">
                <div className="grid grid-cols-2 gap-1">
                  <span
                    className="py-1 rounded bg-slate-800 border border-slate-600 text-center text-[7px] font-mono font-bold text-slate-300"
                    title="Hold Copy + tap channel/EQ/Comp to copy settings"
                  >
                    Copy
                  </span>
                  <span
                    className="py-1 rounded bg-slate-800 border border-slate-600 text-center text-[7px] font-mono font-bold text-slate-300"
                    title="Hold Paste + tap destination to paste settings"
                  >
                    Paste
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setResetHintVisible((prev) => !prev)}
                  title="Hold Reset + tap control on real SQ-5"
                  className="w-full py-1 rounded bg-rose-950/80 border border-rose-500/70 hover:border-rose-300 text-center text-[8px] font-mono font-black text-rose-200 cursor-pointer"
                >
                  Reset
                </button>
                {resetHintVisible && (
                  <div className="text-[7px] font-mono text-rose-200 bg-rose-950/60 border border-rose-500/40 rounded p-1 leading-tight">
                    Hold Reset + tap control on real SQ-5
                  </div>
                )}
              </div>
            </div>

            {renderLayerButtons(true)}
          </aside>

          <div className="flex-1 flex items-stretch gap-2 min-w-0">
            {stripGroups.map((groupIds, groupIdx) => (
              <div
                key={`group-${state.activeLayer}-${groupIdx}`}
                className="flex items-stretch gap-1 rounded-xl bg-[#0b1019] border border-slate-800/85 p-1"
                style={{ flexGrow: groupIds.length }}
              >
                {groupIds.map((id, idx) =>
                  renderChannelStrip(state.channels[id], groupIdx === 0 && idx === 0, false),
                )}
              </div>
            ))}
          </div>

          <div className="flex items-stretch gap-2 pl-2 border-l-2 border-slate-700/80 shrink-0">
            {renderMasterStrip()}
            {renderMixSelectColumn()}
          </div>
        </div>
      </div>

      {showDcas && renderDcaPanel()}
    </div>
  );
}
