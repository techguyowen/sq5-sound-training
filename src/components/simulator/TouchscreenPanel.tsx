import { useEffect, useState, type Dispatch, type KeyboardEvent } from 'react';
import { AlertTriangle, ArrowUpRight, Lock, Mic, ShieldCheck, Wifi } from 'lucide-react';
import {
  getChannelCompGrDb,
  getChannelMeterDb,
  isChannelMutedByGroup,
  type SQ5Action,
} from '../../state/sq5Reducer';
import type {
  MissionStepGuide,
  PEQBand,
  SQ5Channel,
  SQ5ConsoleState,
} from '../../types/domain';
import {
  CompressorVisualPanel,
  DelayVisualPanel,
  DynamicsMiniStrip,
  GateVisualPanel,
  PreampVisualPanel,
  type ProcessingSubView,
} from './DynamicsVisuals';
import { PEQCurveSvg } from './PEQCurveSvg';
import { GuideNextBadge, TourHotspotBadge } from './TourAndMissionBar';
import {
  ANALOG_SOCKET_PAIRS,
  AUX_BUSES,
  AUX_SOURCE_TAPS,
  DCA_OPTIONS,
  DIRECT_OUT_TAPS,
  GLOBAL_FILTER_KEYS,
  HPF_SLOPES,
  MIX_BUTTONS,
  MUTE_GROUP_OPTIONS,
  OUTPUT_BUSES,
  PEQ_COLORS,
  SCREEN_KEYS,
  SQ5_DCA_LABELS,
  SQ5_METER_LADDER_SEGMENTS,
  SQ5_MUTE_GROUP_LABELS,
  USB_SOCKET_PAIRS,
  formatDb,
  formatFreq,
  freqToLog,
  getBusMeterDb,
  guideRingClass,
  isAuxSourceTap,
  isDirectOutTap,
  isGuideTarget,
  isInputSource,
  isOutputTarget,
  logToFreq,
  meterColorClass,
  meterPercent,
  type ScreenKeySpec,
  type TourZoneId,
} from './simulatorConfig';

export interface TouchscreenPanelProps {
  state: SQ5ConsoleState;
  dispatch: Dispatch<SQ5Action>;
  selectedCh: SQ5Channel;
  isSendsOnFaders: boolean;
  tourOpen: boolean;
  activeTourZone: TourZoneId;
  onSelectTourZone: (zone: TourZoneId) => void;
  activeGuide: MissionStepGuide | null;
  ioSubTab: 'inputs' | 'outputs';
  onIoSubTabChange: (tab: 'inputs' | 'outputs') => void;
  missionId?: string | null;
  utilityFocus?: boolean;
  onUtilityFocusChange?: (focus: boolean) => void;
}

const PROCESSING_SUB_VIEWS: readonly {
  id: ProcessingSubView;
  label: string;
  activeClass: string;
}[] = [
  { id: 'overview', label: 'Overview', activeClass: 'bg-cyan-500 border-cyan-300 text-slate-950' },
  { id: 'preamp', label: 'Preamp', activeClass: 'bg-cyan-400 border-cyan-200 text-slate-950' },
  { id: 'gate', label: 'Gate', activeClass: 'bg-emerald-500 border-emerald-300 text-slate-950' },
  { id: 'peq', label: 'PEQ / HPF', activeClass: 'bg-sky-500 border-sky-300 text-slate-950' },
  { id: 'comp', label: 'Comp', activeClass: 'bg-amber-500 border-amber-300 text-slate-950' },
  { id: 'delay', label: 'Delay', activeClass: 'bg-violet-500 border-violet-300 text-white' },
];

const HPF_PRESETS: readonly { label: string; on: boolean; hz: number }[] = [
  { label: 'Off', on: false, hz: 80 },
  { label: '80 Hz Vox', on: true, hz: 80 },
  { label: '110 Hz Speech', on: true, hz: 110 },
  { label: '160 Hz High', on: true, hz: 160 },
];

export function TouchscreenPanel({
  state,
  dispatch,
  selectedCh,
  isSendsOnFaders,
  tourOpen,
  activeTourZone,
  onSelectTourZone,
  activeGuide,
  ioSubTab,
  onIoSubTabChange,
  missionId,
  utilityFocus,
  onUtilityFocusChange,
}: TouchscreenPanelProps) {
  const [localUtilityFocus, setLocalUtilityFocus] = useState(false);
  const [processingView, setProcessingView] = useState<ProcessingSubView>('overview');

  const handlePeqBandChange = (bandLabel: PEQBand['label'], patch: Partial<PEQBand>) => {
    dispatch({
      type: 'SET_PEQ_BAND',
      channelId: selectedCh.id,
      bandLabel,
      patch: {
        freqHz: patch.freqHz,
        gainDb: patch.gainDb,
        q: patch.q,
      },
    });
  };

  const renderPeqBandCards = () => (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
      {selectedCh.peqBands.map((band) => (
        <div
          key={band.label}
          className="rounded-lg bg-[#101624] border border-slate-800 p-2 space-y-1.5"
        >
          <div className="flex items-center justify-between text-[10px] font-mono">
            <span className="font-bold" style={{ color: PEQ_COLORS[band.label] }}>
              {band.label}
            </span>
            <span className="text-slate-300">
              {band.gainDb > 0 ? `+${band.gainDb.toFixed(1)}` : band.gainDb.toFixed(1)} dB
            </span>
          </div>
          <div>
            <div className="flex justify-between text-[9px] font-mono text-slate-400">
              <span>Gain</span>
              <span>-15..+15 dB</span>
            </div>
            <input
              type="range"
              min={-15}
              max={15}
              step={0.5}
              value={band.gainDb}
              aria-label={`${selectedCh.name} ${band.label} gain`}
              aria-valuetext={`${band.gainDb.toFixed(1)} dB`}
              onChange={(e) =>
                dispatch({
                  type: 'SET_PEQ_BAND',
                  channelId: selectedCh.id,
                  bandLabel: band.label,
                  patch: { gainDb: Number(e.target.value) },
                })
              }
              className="w-full h-1 accent-sky-400"
            />
          </div>
          <div>
            <div className="flex justify-between text-[9px] font-mono text-slate-400">
              <span>Freq</span>
              <span className="text-sky-200">{formatFreq(band.freqHz)} Hz</span>
            </div>
            <input
              type="range"
              min={0}
              max={1000}
              step={5}
              value={freqToLog(band.freqHz, 20, 20000)}
              aria-label={`${selectedCh.name} ${band.label} frequency`}
              aria-valuetext={`${band.freqHz} Hz`}
              onChange={(e) =>
                dispatch({
                  type: 'SET_PEQ_BAND',
                  channelId: selectedCh.id,
                  bandLabel: band.label,
                  patch: { freqHz: logToFreq(Number(e.target.value), 20, 20000) },
                })
              }
              className="w-full h-1 accent-cyan-400"
            />
          </div>
          <div>
            <div className="flex justify-between text-[9px] font-mono text-slate-400">
              <span>Q</span>
              <span className="text-emerald-200">{band.q.toFixed(1)}</span>
            </div>
            <input
              type="range"
              min={0.3}
              max={10}
              step={0.1}
              value={band.q}
              aria-label={`${selectedCh.name} ${band.label} Q width`}
              aria-valuetext={`Q ${band.q.toFixed(1)}`}
              onChange={(e) =>
                dispatch({
                  type: 'SET_PEQ_BAND',
                  channelId: selectedCh.id,
                  bandLabel: band.label,
                  patch: { q: Number(e.target.value) },
                })
              }
              className="w-full h-1 accent-emerald-400"
            />
          </div>
        </div>
      ))}
    </div>
  );

  useEffect(() => {
    setLocalUtilityFocus(false);
  }, [missionId]);

  const setUtilityView = (next: boolean) => {
    if (onUtilityFocusChange) {
      onUtilityFocusChange(next);
    } else {
      setLocalUtilityFocus(next);
    }
  };

  const isUtilityView = state.activeScreen === 'setup' && (utilityFocus ?? localUtilityFocus);

  const targetScreenTabsGroup =
    isGuideTarget(activeGuide, 'screen-tabs') && !activeGuide?.screenTab;
  const targetIoInputs = isGuideTarget(activeGuide, 'io-inputs');
  const targetIoOutputs = isGuideTarget(activeGuide, 'io-outputs');
  const targetRoutingPanel = isGuideTarget(activeGuide, 'routing-panel');
  const targetSetupAmm = isGuideTarget(activeGuide, 'setup-amm');
  const targetSetupBus = isGuideTarget(activeGuide, 'setup-bus');
  const targetSetupUsb = isGuideTarget(activeGuide, 'setup-usb');
  const targetScenesSafes = isGuideTarget(activeGuide, 'scenes-safes');
  const targetScenesList = isGuideTarget(activeGuide, 'scenes-list');
  const targetFxPanel = isGuideTarget(activeGuide, 'fx-panel');
  const targetMetersPanel = isGuideTarget(activeGuide, 'meters-panel');

  const showUtilityCards = isUtilityView || targetSetupAmm;
  const showSetupCards = !isUtilityView || targetSetupBus || targetSetupUsb;

  const activeMixMeta = MIX_BUTTONS.find((m) => m.id === state.activeMix) ?? MIX_BUTTONS[0];
  const activeSceneMeta = state.scenes.find((s) => s.id === state.activeScene);
  const selectedMeterDb = getChannelMeterDb(selectedCh, state);
  const selectedGrDb = getChannelCompGrDb(selectedCh, state);
  const isSelectedUsb = selectedCh.source === 'USB';
  const isSelectedUsbOffline = isSelectedUsb && state.usbMode !== 'USB-B';
  const isSelectedMuted = selectedCh.muted || isChannelMutedByGroup(selectedCh, state);
  const activePaflCh =
    state.channelOrder.map((id) => state.channels[id]).find((ch) => ch.pafl) ?? null;
  const isPaflLadder = activePaflCh !== null;
  const ladderDb = activePaflCh
    ? getChannelMeterDb(activePaflCh, state)
    : getBusMeterDb('LR', state);
  const ladderRightDb = isPaflLadder ? ladderDb : Math.max(-60, ladderDb - 0.5);
  const ladderLabel = activePaflCh ? `PAFL: Ch ${activePaflCh.number}` : 'Main LR';
  const ladderReadout = ladderDb <= -59 ? '-∞' : ladderDb.toFixed(1);
  const ammAssignedCount = state.channelOrder.filter((id) => state.channels[id].ammAssigned).length;
  const stereoChannels = state.channelOrder
    .map((id) => state.channels[id])
    .filter((ch) => ch.stereoLinked);

  const selectScreenKey = (key: ScreenKeySpec) => {
    setUtilityView(key.id === 'utility');
    dispatch({ type: 'SET_SCREEN', screen: key.screen });
  };

  const handleTabKeyDown = (e: KeyboardEvent<HTMLButtonElement>, idx: number) => {
    let nextIdx: number | null = null;
    if (e.key === 'ArrowRight') nextIdx = (idx + 1) % SCREEN_KEYS.length;
    if (e.key === 'ArrowLeft') nextIdx = (idx - 1 + SCREEN_KEYS.length) % SCREEN_KEYS.length;
    if (e.key === 'Home') nextIdx = 0;
    if (e.key === 'End') nextIdx = SCREEN_KEYS.length - 1;
    if (nextIdx === null) return;
    e.preventDefault();
    const targetKey = SCREEN_KEYS[nextIdx];
    selectScreenKey(targetKey);
    document.getElementById(`sq5-screen-tab-${targetKey.id}`)?.focus();
  };

  return (
    <div
      className={`rounded-xl bg-[#06090f] border-2 shadow-[inset_0_0_24px_rgba(0,0,0,0.85)] overflow-hidden flex flex-col transition-all ${
        tourOpen && activeTourZone === 6
          ? 'border-amber-400 ring-2 ring-amber-400/80 shadow-[0_0_20px_rgba(251,191,36,0.25)]'
          : 'border-[#2a364c]'
      }`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-1.5 bg-gradient-to-r from-[#0a2540] via-[#0e3456] to-[#0a2540] border-b border-cyan-500/35 text-[11px] font-mono">
        <div className="flex items-center gap-2 min-w-0">
          {tourOpen && (
            <TourHotspotBadge
              zone={6}
              activeZone={activeTourZone}
              onSelect={onSelectTourZone}
              label='7" Screen'
            />
          )}
          <span className="px-1.5 py-0.5 rounded bg-emerald-400 text-slate-950 font-black text-[10px]">
            CH {selectedCh.number}
          </span>
          <span className="font-bold text-white truncate">{selectedCh.name}</span>
          <span className="text-cyan-300/70">•</span>
          <span className={isSendsOnFaders ? 'text-blue-200 font-bold' : 'text-cyan-100'}>
            {activeMixMeta.label} ({activeMixMeta.sub})
          </span>
        </div>
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <span className="text-sky-200/90">
            Scn {state.activeScene}: {activeSceneMeta?.name ?? '—'}
          </span>
          <span
            className={`px-1.5 py-0.5 rounded text-[10px] font-bold border ${
              state.ammEnabled
                ? 'bg-emerald-500/25 border-emerald-400 text-emerald-200'
                : 'bg-slate-900/70 border-slate-700 text-slate-400'
            }`}
          >
            AMM {state.ammEnabled ? `ON (${ammAssignedCount})` : 'OFF'}
          </span>
          <span
            className={`px-1.5 py-0.5 rounded text-[10px] font-bold border ${
              isSelectedUsbOffline
                ? 'bg-rose-600/25 border-rose-400 text-rose-200'
                : 'bg-slate-900/70 border-slate-700 text-cyan-200'
            }`}
          >
            USB: {state.usbMode}
          </span>
          {isSelectedUsbOffline && (
            <span className="px-1.5 py-0.5 rounded bg-rose-600/30 border border-rose-400 text-rose-100 text-[10px] font-bold">
              USB Offline (SQ-Drive)
            </span>
          )}
          {state.talkbackActive && (
            <span className="px-1.5 py-0.5 rounded bg-amber-500/25 border border-amber-400 text-amber-200 text-[10px] font-bold">
              TB
            </span>
          )}
          {state.sqDriveRecording && (
            <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-rose-600/30 border border-rose-400 text-rose-200 text-[10px] font-bold">
              <span className="w-2 h-2 rounded-full bg-rose-500 animate-pulse motion-reduce:animate-none" />
              REC
            </span>
          )}
        </div>
      </div>

      <div className="flex flex-col sm:flex-row flex-1 min-h-[340px]">
        <div className="flex-1 min-w-0 flex flex-col">
          <div
            id={`sq5-screen-panel-${state.activeScreen}`}
            role="tabpanel"
            aria-labelledby={
              isUtilityView ? 'sq5-screen-tab-utility' : `sq5-screen-tab-${state.activeScreen}`
            }
            className="p-3 flex-1 min-h-[300px]"
          >
        {state.activeScreen === 'processing' && (
          <div className="space-y-3">
            <div className="grid grid-cols-3 sm:grid-cols-6 gap-1.5">
              <button
                type="button"
                aria-pressed={processingView === 'preamp'}
                onClick={() => setProcessingView('preamp')}
                title="Open Preamp / USB Digital Trim view"
                className={`rounded-md px-2 py-1.5 text-center border transition-colors cursor-pointer ${
                  processingView === 'preamp'
                    ? isSelectedUsb
                      ? 'bg-amber-500/25 border-amber-300 text-amber-100'
                      : 'bg-cyan-500/20 border-cyan-300 text-cyan-100'
                    : isSelectedUsb
                      ? 'bg-[#121a29] border-amber-400/60 hover:border-amber-300'
                      : 'bg-[#121a29] border-cyan-500/50 hover:border-cyan-300'
                }`}
              >
                <div
                  className={`text-[9px] font-mono uppercase inline-flex items-center justify-center gap-0.5 ${
                    isSelectedUsb ? 'text-amber-300' : 'text-cyan-400'
                  }`}
                >
                  {isSelectedUsb ? 'USB Trim' : 'Preamp'}
                  <ArrowUpRight className="w-2.5 h-2.5 opacity-75" />
                </div>
                <div className="text-[11px] font-mono font-bold text-white">
                  {selectedCh.gainDb > 0 ? `+${selectedCh.gainDb}` : selectedCh.gainDb} dB
                  {!isSelectedUsb && selectedCh.pad20db ? ' · -20' : ''}
                </div>
              </button>

              <div
                className={`relative rounded-md border transition-colors flex items-stretch overflow-hidden ${
                  selectedCh.hpfOn
                    ? 'bg-amber-500/20 border-amber-400 text-amber-200'
                    : 'bg-[#121a29] border-slate-800 text-slate-400'
                } ${processingView === 'peq' ? 'ring-1 ring-amber-300/60' : ''}`}
              >
                <button
                  type="button"
                  aria-pressed={selectedCh.hpfOn}
                  onClick={() => dispatch({ type: 'TOGGLE_HPF', channelId: selectedCh.id })}
                  className="flex-1 min-w-0 px-1.5 py-1.5 text-center cursor-pointer"
                >
                  <div className="text-[9px] font-mono uppercase">HPF</div>
                  <div className="text-[10px] font-mono font-bold whitespace-nowrap">
                    {selectedCh.hpfOn ? `${formatFreq(selectedCh.hpfHz)}/${selectedCh.hpfSlopeDb}` : 'OFF'}
                  </div>
                </button>
                <button
                  type="button"
                  aria-label="Open HPF and PEQ graph view"
                  title="Open HPF / PEQ view"
                  onClick={() => setProcessingView('peq')}
                  className="px-1 flex items-center border-l border-white/10 hover:bg-white/10 cursor-pointer"
                >
                  <ArrowUpRight className="w-2.5 h-2.5" />
                </button>
              </div>

              <div
                className={`relative rounded-md border transition-colors flex items-stretch overflow-hidden ${
                  selectedCh.gateOn
                    ? 'bg-emerald-500/20 border-emerald-400 text-emerald-200'
                    : 'bg-[#121a29] border-slate-800 text-slate-400'
                } ${processingView === 'gate' ? 'ring-1 ring-emerald-300/60' : ''}`}
              >
                <button
                  type="button"
                  aria-pressed={selectedCh.gateOn}
                  onClick={() => dispatch({ type: 'TOGGLE_GATE', channelId: selectedCh.id })}
                  className="flex-1 min-w-0 px-1.5 py-1.5 text-center cursor-pointer"
                >
                  <div className="text-[9px] font-mono uppercase">Gate</div>
                  <div className="text-[11px] font-mono font-bold">
                    {selectedCh.gateOn
                      ? `${selectedCh.gateThresholdDb + 18 > 0 ? '+' : ''}${selectedCh.gateThresholdDb + 18}dB`
                      : 'OUT'}
                  </div>
                </button>
                <button
                  type="button"
                  aria-label="Open Gate transfer curve view"
                  title="Open Gate curve"
                  onClick={() => setProcessingView('gate')}
                  className="px-1 flex items-center border-l border-white/10 hover:bg-white/10 cursor-pointer"
                >
                  <ArrowUpRight className="w-2.5 h-2.5" />
                </button>
              </div>

              <div
                className={`relative rounded-md border transition-colors flex items-stretch overflow-hidden ${
                  selectedCh.peqOn
                    ? 'bg-sky-500/20 border-sky-400 text-sky-200'
                    : 'bg-[#121a29] border-slate-800 text-slate-400'
                } ${processingView === 'peq' ? 'ring-1 ring-sky-300/60' : ''}`}
              >
                <button
                  type="button"
                  aria-pressed={selectedCh.peqOn}
                  onClick={() => dispatch({ type: 'TOGGLE_PEQ', channelId: selectedCh.id })}
                  className="flex-1 min-w-0 px-1.5 py-1.5 text-center cursor-pointer"
                >
                  <div className="text-[9px] font-mono uppercase">PEQ</div>
                  <div className="text-[11px] font-mono font-bold">{selectedCh.peqOn ? 'IN' : 'BYP'}</div>
                </button>
                <button
                  type="button"
                  aria-label="Open PEQ graph view"
                  title="Open PEQ view"
                  onClick={() => setProcessingView('peq')}
                  className="px-1 flex items-center border-l border-white/10 hover:bg-white/10 cursor-pointer"
                >
                  <ArrowUpRight className="w-2.5 h-2.5" />
                </button>
              </div>

              <div
                className={`relative rounded-md border transition-colors flex items-stretch overflow-hidden ${
                  selectedCh.compOn
                    ? 'bg-amber-500/20 border-amber-400 text-amber-200'
                    : 'bg-[#121a29] border-slate-800 text-slate-400'
                } ${processingView === 'comp' ? 'ring-1 ring-amber-300/60' : ''}`}
              >
                <button
                  type="button"
                  aria-pressed={selectedCh.compOn}
                  onClick={() => dispatch({ type: 'TOGGLE_COMP', channelId: selectedCh.id })}
                  className="flex-1 min-w-0 px-1.5 py-1.5 text-center cursor-pointer"
                >
                  <div className="text-[9px] font-mono uppercase">Comp</div>
                  <div className="text-[11px] font-mono font-bold">
                    {selectedCh.compOn
                      ? selectedCh.compRatio >= 18
                        ? '∞:1'
                        : `${selectedCh.compRatio.toFixed(1)}:1`
                      : 'OUT'}
                  </div>
                </button>
                <button
                  type="button"
                  aria-label="Open Compressor transfer curve view"
                  title="Open Compressor curve"
                  onClick={() => setProcessingView('comp')}
                  className="px-1 flex items-center border-l border-white/10 hover:bg-white/10 cursor-pointer"
                >
                  <ArrowUpRight className="w-2.5 h-2.5" />
                </button>
              </div>

              <div
                className={`relative rounded-md border transition-colors flex items-stretch overflow-hidden ${
                  selectedCh.delayMs > 0
                    ? 'bg-violet-500/20 border-violet-400 text-violet-200'
                    : 'bg-[#121a29] border-slate-800 text-slate-400'
                } ${processingView === 'delay' ? 'ring-1 ring-violet-300/60' : ''}`}
              >
                <button
                  type="button"
                  aria-pressed={selectedCh.delayMs > 0}
                  onClick={() =>
                    dispatch({
                      type: 'SET_DELAY_MS',
                      channelId: selectedCh.id,
                      delayMs: selectedCh.delayMs > 0 ? 0 : 10,
                    })
                  }
                  title="Click to toggle 0 / 10 ms or fine-tune in Delay tab"
                  className="flex-1 min-w-0 px-1.5 py-1.5 text-center cursor-pointer"
                >
                  <div className="text-[9px] font-mono uppercase">Delay</div>
                  <div className="text-[11px] font-mono font-bold">{selectedCh.delayMs.toFixed(1)}ms</div>
                </button>
                <button
                  type="button"
                  aria-label="Open Delay ruler view"
                  title="Open Delay view"
                  onClick={() => setProcessingView('delay')}
                  className="px-1 flex items-center border-l border-white/10 hover:bg-white/10 cursor-pointer"
                >
                  <ArrowUpRight className="w-2.5 h-2.5" />
                </button>
              </div>
            </div>

            <div
              role="tablist"
              aria-label="Processing screen sub-views"
              className="grid grid-cols-3 sm:grid-cols-6 gap-1 rounded-lg bg-[#0d1320] border border-slate-800 p-1"
            >
              {PROCESSING_SUB_VIEWS.map((view) => {
                const active = processingView === view.id;
                return (
                  <button
                    key={view.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setProcessingView(view.id)}
                    className={`py-1 px-1.5 rounded text-[10px] font-mono font-bold border transition-all cursor-pointer whitespace-nowrap ${
                      active
                        ? view.activeClass
                        : 'bg-transparent border-transparent text-slate-400 hover:text-slate-100 hover:bg-slate-800/70'
                    }`}
                  >
                    {view.label}
                  </button>
                );
              })}
            </div>

            {processingView === 'overview' && (
              <div className="space-y-3">
                <PEQCurveSvg channel={selectedCh} onBandChange={handlePeqBandChange} />

                <DynamicsMiniStrip
                  channel={selectedCh}
                  state={state}
                  activeSubView={processingView}
                  onSelectSubView={setProcessingView}
                />

                {renderPeqBandCards()}

                <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                  <div className="rounded-lg bg-[#101624] border border-slate-800 p-2.5 space-y-1.5">
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="font-mono uppercase text-violet-400 font-bold">
                        Channel Delay <span className="text-[9px] text-slate-400 normal-case">(50 ms max sim)</span>
                      </span>
                      <span className="font-mono text-violet-200 font-bold whitespace-nowrap">
                        {selectedCh.delayMs.toFixed(1)} ms
                        <span className="text-slate-400 ml-1">
                          ({(selectedCh.delayMs * 1.13).toFixed(1)} ft)
                        </span>
                      </span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={50}
                      step={0.5}
                      value={selectedCh.delayMs}
                      aria-label="Channel Delay milliseconds"
                      aria-valuetext={`${selectedCh.delayMs.toFixed(1)} ms`}
                      onChange={(e) =>
                        dispatch({
                          type: 'SET_DELAY_MS',
                          channelId: selectedCh.id,
                          delayMs: Number(e.target.value),
                        })
                      }
                      className="w-full h-1.5 accent-violet-400"
                    />
                    <div className="text-[9px] font-mono text-slate-500">
                      Real SQ-5 max: 341 ms @ 96 kHz / 682 ms @ 48 kHz
                    </div>
                  </div>

                  <div className="rounded-lg bg-[#101624] border border-slate-800 p-2.5 space-y-2">
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center justify-between gap-1 text-[10px] font-mono">
                        <span className="text-slate-400">
                          INPUT METER (-18 dBFS = 0 dB SQ)
                          {isSelectedMuted && (
                            <span className="ml-1.5 px-1 rounded bg-rose-600/25 border border-rose-400/50 text-rose-200 text-[9px] font-bold">
                              MUTED · PRE
                            </span>
                          )}
                        </span>
                        <span
                          className={`font-bold ${
                            isSelectedUsbOffline
                              ? 'text-rose-300'
                              : selectedMeterDb >= -3
                                ? 'text-rose-400'
                                : selectedMeterDb >= -6
                                  ? 'text-orange-400'
                                  : selectedMeterDb >= -18
                                    ? 'text-yellow-300'
                                    : 'text-emerald-300'
                          }`}
                        >
                          {isSelectedUsbOffline
                            ? 'USB Offline (SQ-Drive)'
                            : selectedMeterDb <= -59
                              ? '-∞'
                              : `${selectedMeterDb.toFixed(1)} dBFS`}
                        </span>
                      </div>
                      <div className="relative h-2.5 rounded-full bg-[#06090f] border border-slate-800 overflow-hidden">
                        <div
                          className={`h-full transition-all ${meterColorClass(selectedMeterDb)}`}
                          style={{ width: `${meterPercent(selectedMeterDb)}%` }}
                        />
                        <div
                          className="absolute top-0 bottom-0 w-px bg-yellow-300/90 pointer-events-none"
                          style={{ left: `${meterPercent(-18)}%` }}
                          title="-18 dBFS (0 dB SQ nominal)"
                        />
                      </div>
                    </div>
                    <div className="space-y-1">
                      <div className="flex justify-between text-[10px] font-mono">
                        <span className="text-slate-400">COMP GR</span>
                        <span className="text-amber-300 font-bold">-{selectedGrDb.toFixed(1)} dB</span>
                      </div>
                      <div className="h-2.5 rounded-full bg-[#06090f] border border-slate-800 overflow-hidden flex justify-end">
                        <div
                          className="h-full bg-amber-400 transition-all"
                          style={{ width: `${Math.min(100, (selectedGrDb / 20) * 100)}%` }}
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {processingView === 'preamp' && (
              <PreampVisualPanel channel={selectedCh} state={state} dispatch={dispatch} />
            )}

            {processingView === 'gate' && (
              <GateVisualPanel channel={selectedCh} state={state} dispatch={dispatch} />
            )}

            {processingView === 'peq' && (
              <div className="space-y-3">
                <PEQCurveSvg
                  channel={selectedCh}
                  onBandChange={handlePeqBandChange}
                  heightClass="h-48 sm:h-56"
                />

                <div className="rounded-lg bg-[#0d1320] border border-slate-800 p-2.5 space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-mono font-black uppercase text-amber-400">
                        High-Pass Filter (HPF)
                      </span>
                      <span className="text-[11px] font-mono text-amber-200 font-bold">
                        {selectedCh.hpfOn
                          ? `${formatFreq(selectedCh.hpfHz)} Hz · ${selectedCh.hpfSlopeDb} dB/oct`
                          : 'Bypassed'}
                      </span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <div className="inline-flex rounded bg-slate-950 border border-slate-700 p-0.5">
                        {HPF_SLOPES.map((slope) => (
                          <button
                            key={slope}
                            type="button"
                            aria-pressed={selectedCh.hpfSlopeDb === slope}
                            aria-label={`Set HPF slope to ${slope} dB per octave`}
                            onClick={() =>
                              dispatch({
                                type: 'SET_HPF_SLOPE',
                                channelId: selectedCh.id,
                                slopeDb: slope,
                              })
                            }
                            className={`px-2 py-0.5 rounded text-[9px] font-mono font-bold cursor-pointer ${
                              selectedCh.hpfSlopeDb === slope
                                ? 'bg-amber-400 text-slate-950'
                                : 'text-slate-400 hover:text-white'
                            }`}
                          >
                            {slope} dB
                          </button>
                        ))}
                      </div>
                      <button
                        type="button"
                        aria-pressed={selectedCh.hpfOn}
                        onClick={() => dispatch({ type: 'TOGGLE_HPF', channelId: selectedCh.id })}
                        className={`px-2.5 py-1 rounded text-[10px] font-mono font-black border cursor-pointer ${
                          selectedCh.hpfOn
                            ? 'bg-amber-500 border-amber-300 text-slate-950'
                            : 'bg-slate-800 border-slate-700 text-slate-300'
                        }`}
                      >
                        {selectedCh.hpfOn ? 'IN' : 'OUT'}
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-[1fr_auto] gap-2 items-center">
                    <div>
                      <div className="flex justify-between text-[9px] font-mono text-slate-400 mb-0.5">
                        <span>Cutoff (20..2000 Hz)</span>
                        <span className="text-amber-300 font-bold">{selectedCh.hpfHz} Hz</span>
                      </div>
                      <input
                        type="range"
                        min={0}
                        max={1000}
                        step={5}
                        value={freqToLog(selectedCh.hpfHz, 20, 2000)}
                        aria-label="HPF Cutoff Frequency"
                        aria-valuetext={`${selectedCh.hpfHz} Hz`}
                        onChange={(e) =>
                          dispatch({
                            type: 'SET_HPF_HZ',
                            channelId: selectedCh.id,
                            hpfHz: logToFreq(Number(e.target.value), 20, 2000),
                          })
                        }
                        className="w-full h-1.5 accent-amber-400"
                      />
                    </div>
                    <div className="flex flex-wrap gap-1">
                      {HPF_PRESETS.map((preset) => (
                        <button
                          key={preset.label}
                          type="button"
                          onClick={() => {
                            if (selectedCh.hpfOn !== preset.on) {
                              dispatch({ type: 'TOGGLE_HPF', channelId: selectedCh.id });
                            }
                            if (preset.on) {
                              dispatch({
                                type: 'SET_HPF_HZ',
                                channelId: selectedCh.id,
                                hpfHz: preset.hz,
                              });
                            }
                          }}
                          className="px-2 py-1 rounded bg-slate-900 border border-slate-700 hover:border-amber-400 text-[9px] font-mono font-bold text-slate-200 cursor-pointer"
                        >
                          {preset.label}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {renderPeqBandCards()}
              </div>
            )}

            {processingView === 'comp' && (
              <CompressorVisualPanel channel={selectedCh} state={state} dispatch={dispatch} />
            )}

            {processingView === 'delay' && (
              <DelayVisualPanel channel={selectedCh} dispatch={dispatch} />
            )}
          </div>
        )}

        {state.activeScreen === 'routing' && (
          <div
            className={`space-y-3 ${targetRoutingPanel ? `rounded-lg p-1.5 -m-1.5 ${guideRingClass(true)}` : ''}`}
          >
            {targetRoutingPanel && <GuideNextBadge position="inside-top-right" />}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
              <div className="rounded-lg bg-[#101624] border border-slate-800 p-3 space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <div className="text-xs font-mono font-bold uppercase text-cyan-300">Main LR Assign</div>
                    <div className="text-[11px] text-slate-400">
                      Ch {selectedCh.number} ({selectedCh.name}) to House PA
                    </div>
                  </div>
                  <button
                    type="button"
                    aria-pressed={selectedCh.assignedToLR}
                    onClick={() => dispatch({ type: 'TOGGLE_ASSIGN_LR', channelId: selectedCh.id })}
                    className={`px-3 py-1.5 rounded-md text-xs font-mono font-black border transition-colors cursor-pointer ${
                      selectedCh.assignedToLR
                        ? 'bg-cyan-50 border-cyan-300 text-slate-950'
                        : 'bg-slate-800 border-slate-700 text-slate-400'
                    }`}
                  >
                    {selectedCh.assignedToLR ? 'ASSIGNED' : 'OFF'}
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-1.5 pt-2 border-t border-slate-800">
                  <button
                    type="button"
                    aria-pressed={selectedCh.ganged}
                    onClick={() => dispatch({ type: 'TOGGLE_GANGED', channelId: selectedCh.id })}
                    className={`py-1.5 px-2 rounded-md text-[11px] font-mono font-bold border transition-colors cursor-pointer ${
                      selectedCh.ganged
                        ? 'bg-violet-500 border-violet-300 text-white'
                        : 'bg-slate-800/90 border-slate-700 text-slate-300 hover:border-slate-500'
                    }`}
                  >
                    Ganging: {selectedCh.ganged ? 'ON' : 'OFF'}
                  </button>
                  <button
                    type="button"
                    aria-pressed={selectedCh.stereoLinked}
                    onClick={() => dispatch({ type: 'TOGGLE_STEREO_LINKED', channelId: selectedCh.id })}
                    className={`py-1.5 px-2 rounded-md text-[11px] font-mono font-bold border transition-colors cursor-pointer ${
                      selectedCh.stereoLinked
                        ? 'bg-sky-500 border-sky-300 text-slate-950'
                        : 'bg-slate-800/90 border-slate-700 text-slate-300 hover:border-slate-500'
                    }`}
                  >
                    Stereo Link: {selectedCh.stereoLinked ? 'ON' : 'OFF'}
                  </button>
                </div>
              </div>

              <div className="rounded-lg bg-[#101624] border border-slate-800 p-3 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-mono font-bold uppercase text-emerald-400">
                    Global Direct Out Tap
                  </span>
                  <span className="text-[10px] font-mono text-amber-300">Applies to ALL channels</span>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
                  {DIRECT_OUT_TAPS.map((tap) => (
                    <button
                      key={tap}
                      type="button"
                      aria-pressed={state.directOutTap === tap}
                      onClick={() => {
                        if (!isDirectOutTap(tap)) return;
                        dispatch({ type: 'SET_DIRECT_OUT_TAP', tap });
                      }}
                      className={`py-1.5 px-1.5 rounded text-[10px] font-mono font-bold border transition-colors cursor-pointer ${
                        state.directOutTap === tap
                          ? 'bg-emerald-500 border-emerald-300 text-slate-950'
                          : 'bg-slate-800/90 border-slate-700 text-slate-300 hover:border-slate-500'
                      }`}
                    >
                      {tap}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="rounded-lg bg-[#101624] border border-slate-800 p-3 space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-1">
                <span className="text-xs font-mono font-bold uppercase text-blue-300">
                  Aux Source Tap (per Bus)
                </span>
                <span className="text-[10px] text-slate-400">
                  Controls where Aux 1–3 tap every channel’s processing chain
                </span>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
                {AUX_BUSES.map((bus) => (
                  <div
                    key={bus}
                    className="rounded bg-slate-900/90 border border-slate-800 p-2 space-y-1.5"
                  >
                    <div className="text-[10px] font-mono font-bold text-blue-200">
                      {bus} ({state.auxMasters[bus].name})
                    </div>
                    <select
                      value={state.auxSourceTap[bus]}
                      aria-label={`${bus} source tap point`}
                      onChange={(e) => {
                        const tap = e.target.value;
                        if (!isAuxSourceTap(tap)) return;
                        dispatch({ type: 'SET_AUX_SOURCE_TAP', bus, tap });
                      }}
                      className="w-full bg-slate-950 border border-slate-700 rounded px-2 py-1 text-[11px] font-mono text-slate-100"
                    >
                      {AUX_SOURCE_TAPS.map((tap) => (
                        <option key={tap} value={tap}>
                          {tap}
                        </option>
                      ))}
                    </select>
                  </div>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5">
              <div className="rounded-lg bg-[#101624] border border-slate-800 p-3 space-y-2">
                <div className="text-xs font-mono font-bold uppercase text-cyan-400">DCA 1–8</div>
                <div className="grid grid-cols-3 gap-1.5">
                  <button
                    type="button"
                    aria-pressed={selectedCh.dca === null}
                    onClick={() => dispatch({ type: 'SET_DCA', channelId: selectedCh.id, dca: null })}
                    className={`py-1.5 px-1 rounded text-[10px] font-mono font-bold border cursor-pointer ${
                      selectedCh.dca === null
                        ? 'bg-cyan-500 text-slate-950 border-cyan-300'
                        : 'bg-slate-800/80 text-slate-300 border-slate-700 hover:border-slate-500'
                    }`}
                  >
                    None
                  </button>
                  {DCA_OPTIONS.map((dca) => (
                    <button
                      key={dca}
                      type="button"
                      aria-pressed={selectedCh.dca === dca}
                      onClick={() => dispatch({ type: 'SET_DCA', channelId: selectedCh.id, dca })}
                      title={`DCA ${dca}: ${SQ5_DCA_LABELS[dca] ?? `DCA ${dca}`}`}
                      className={`py-1 px-1 rounded text-[10px] font-mono font-bold border cursor-pointer leading-tight ${
                        selectedCh.dca === dca
                          ? 'bg-cyan-500 text-slate-950 border-cyan-300'
                          : 'bg-slate-800/80 text-slate-300 border-slate-700 hover:border-slate-500'
                      }`}
                    >
                      <div>D{dca}</div>
                      <div className="text-[8px] font-sans opacity-85 truncate">
                        {SQ5_DCA_LABELS[dca] ?? ''}
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              <div className="rounded-lg bg-[#101624] border border-slate-800 p-3 space-y-2">
                <div className="text-xs font-mono font-bold uppercase text-rose-400">Mute Group 1–4</div>
                <div className="grid grid-cols-3 gap-1.5">
                  <button
                    type="button"
                    aria-pressed={selectedCh.muteGroup === null}
                    onClick={() =>
                      dispatch({ type: 'SET_MUTE_GROUP', channelId: selectedCh.id, muteGroup: null })
                    }
                    className={`py-1.5 px-1 rounded text-[10px] font-mono font-bold border cursor-pointer ${
                      selectedCh.muteGroup === null
                        ? 'bg-rose-500 text-white border-rose-300'
                        : 'bg-slate-800/80 text-slate-300 border-slate-700 hover:border-slate-500'
                    }`}
                  >
                    None
                  </button>
                  {MUTE_GROUP_OPTIONS.map((mg) => (
                    <button
                      key={mg}
                      type="button"
                      aria-pressed={selectedCh.muteGroup === mg}
                      onClick={() =>
                        dispatch({ type: 'SET_MUTE_GROUP', channelId: selectedCh.id, muteGroup: mg })
                      }
                      className={`py-1 px-1 rounded text-[10px] font-mono font-bold border cursor-pointer leading-tight ${
                        selectedCh.muteGroup === mg
                          ? 'bg-rose-500 text-white border-rose-300'
                          : 'bg-slate-800/80 text-slate-300 border-slate-700 hover:border-slate-500'
                      }`}
                    >
                      <div>MG {mg}</div>
                      <div className="text-[8px] font-sans opacity-85 truncate">
                        {SQ5_MUTE_GROUP_LABELS[mg]}
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              <div className="rounded-lg bg-[#101624] border border-slate-800 p-3 space-y-2">
                <div className="text-xs font-mono font-bold uppercase text-amber-400">Aux Pre / Post Fader</div>
                <div className="space-y-1.5">
                  {AUX_BUSES.map((bus) => {
                    const isPre = selectedCh.sendPreFader[bus];
                    return (
                      <div
                        key={bus}
                        className="flex items-center justify-between text-[11px] bg-slate-900/90 px-2 py-1.5 rounded border border-slate-800"
                      >
                        <span className="text-slate-200 font-medium truncate">
                          {bus} ({state.auxMasters[bus].name})
                        </span>
                        <button
                          type="button"
                          aria-pressed={isPre}
                          aria-label={`Toggle ${bus} pre/post fader for ${selectedCh.name}`}
                          onClick={() =>
                            dispatch({
                              type: 'TOGGLE_SEND_PRE_FADER',
                              channelId: selectedCh.id,
                              bus,
                            })
                          }
                          className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold shrink-0 cursor-pointer ${
                            isPre ? 'bg-emerald-500 text-slate-950' : 'bg-amber-500 text-slate-950'
                          }`}
                        >
                          {isPre ? 'PRE' : 'POST'}
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        )}

        {state.activeScreen === 'io' && (
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div
                role="tablist"
                aria-label="I/O patching direction"
                className="inline-flex rounded-lg bg-[#101624] border border-slate-800 p-0.5"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={ioSubTab === 'inputs'}
                  onClick={() => onIoSubTabChange('inputs')}
                  className={`px-3 py-1 rounded-md text-xs font-bold transition-colors cursor-pointer ${
                    ioSubTab === 'inputs' ? 'bg-cyan-500 text-slate-950' : 'text-slate-300 hover:text-white'
                  } ${guideRingClass(targetIoInputs && ioSubTab !== 'inputs')}`}
                >
                  Inputs (1–12)
                  {targetIoInputs && ioSubTab !== 'inputs' && <GuideNextBadge />}
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={ioSubTab === 'outputs'}
                  onClick={() => onIoSubTabChange('outputs')}
                  className={`px-3 py-1 rounded-md text-xs font-bold transition-colors cursor-pointer ${
                    ioSubTab === 'outputs' ? 'bg-cyan-500 text-slate-950' : 'text-slate-300 hover:text-white'
                  } ${guideRingClass(targetIoOutputs && ioSubTab !== 'outputs')}`}
                >
                  Outputs (LR &amp; Aux)
                  {targetIoOutputs && ioSubTab !== 'outputs' && <GuideNextBadge />}
                </button>
              </div>

              <div
                className={`inline-flex flex-wrap items-center gap-1.5 rounded-lg bg-[#101624] border border-slate-800 px-2 py-1 ${guideRingClass(targetSetupUsb)}`}
              >
                {targetSetupUsb && <GuideNextBadge />}
                <span className="text-[10px] font-mono text-slate-400">USB Mode:</span>
                {(['SQ-Drive', 'USB-B'] as const).map((mode) => (
                  <button
                    key={mode}
                    type="button"
                    aria-pressed={state.usbMode === mode}
                    onClick={() => dispatch({ type: 'SET_USB_MODE', mode })}
                    className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold cursor-pointer ${
                      state.usbMode === mode
                        ? 'bg-amber-400 text-slate-950'
                        : 'text-slate-300 hover:text-white'
                    }`}
                  >
                    {mode}
                  </button>
                ))}
                <span
                  className={`text-[9px] font-mono ${
                    state.usbMode === 'USB-B' ? 'text-emerald-300/90' : 'text-rose-300'
                  }`}
                >
                  {state.usbMode === 'USB-B' ? 'OBS + VSC active' : 'USB-B offline (OBS & VSC paused)'}
                </span>
              </div>
            </div>

            {ioSubTab === 'inputs' ? (
              <div
                className={`space-y-2 ${targetIoInputs ? `rounded-lg p-1.5 -m-1.5 ${guideRingClass(true)}` : ''}`}
              >
                {targetIoInputs && <GuideNextBadge position="inside-top-right" />}
                <div className="flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => dispatch({ type: 'RESTORE_SUNDAY_LIVE_PATCH' })}
                    title="Restores Local 1/2/15 (Ch 1, 2, 12) + SLink 1–9 (Ch 3–11)"
                    className="px-2.5 py-1 rounded text-[11px] font-black bg-emerald-500 border border-emerald-300 text-slate-950 hover:brightness-110 cursor-pointer shadow-[0_0_10px_rgba(16,185,129,0.35)]"
                  >
                    Restore Sunday Live Patch
                  </button>
                  <button
                    type="button"
                    onClick={() => dispatch({ type: 'PATCH_ALL_USB' })}
                    className="px-2.5 py-1 rounded text-[11px] font-bold bg-amber-500/20 border border-amber-500/45 text-amber-300 hover:bg-amber-500/30 cursor-pointer"
                  >
                    Patch All USB 1–12 (VSC)
                  </button>
                  <button
                    type="button"
                    onClick={() => dispatch({ type: 'PATCH_ALL_SLINK' })}
                    className="px-2.5 py-1 rounded text-[11px] font-semibold bg-slate-800/90 border border-slate-700 text-slate-300 hover:border-slate-500 hover:text-white cursor-pointer"
                  >
                    Patch All SLink 1–12 (Demo Only)
                  </button>
                  <span className="text-[10px] font-mono text-emerald-300/85">
                    Sunday Live: Local 1/2/15 + SLink 1–9
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2 max-h-64 overflow-y-auto pr-1">
                  {state.channelOrder.map((id) => {
                    const ch = state.channels[id];
                    return (
                      <div
                        key={id}
                        className="flex items-center justify-between gap-2 px-2.5 py-1.5 rounded bg-[#101624] border border-slate-800 text-xs"
                      >
                        <span className="font-mono text-slate-200 truncate">
                          <span className="text-cyan-400 font-bold mr-1">{ch.number}.</span>
                          {ch.name}
                        </span>
                        <div className="flex items-center gap-1 shrink-0">
                          <select
                            value={ch.source}
                            aria-label={`${ch.name} input source`}
                            onChange={(e) => {
                              const nextSource = e.target.value;
                              if (!isInputSource(nextSource)) return;
                              dispatch({
                                type: 'PATCH_CHANNEL',
                                channelId: ch.id,
                                source: nextSource,
                                socket: ch.socket,
                              });
                            }}
                            className="bg-slate-900 border border-slate-700 rounded px-1.5 py-0.5 text-[11px] font-mono text-slate-100"
                          >
                            <option value="Local">Local</option>
                            <option value="SLink">SLink</option>
                            <option value="USB">USB</option>
                          </select>
                          <select
                            value={ch.socket}
                            aria-label={`${ch.name} input socket`}
                            onChange={(e) =>
                              dispatch({
                                type: 'PATCH_CHANNEL',
                                channelId: ch.id,
                                source: ch.source,
                                socket: Number(e.target.value),
                              })
                            }
                            className="bg-slate-900 border border-slate-700 rounded px-1.5 py-0.5 text-[11px] font-mono text-slate-100"
                          >
                            {Array.from({ length: 32 }, (_, i) => i + 1).map((n) => (
                              <option key={n} value={n}>
                                #{n}
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            ) : (
              <div
                className={`space-y-2 ${targetIoOutputs ? `rounded-lg p-1.5 -m-1.5 ${guideRingClass(true)}` : ''}`}
              >
                {targetIoOutputs && <GuideNextBadge position="inside-top-right" />}
                <div className="text-[10px] font-mono text-slate-400 bg-slate-900/70 border border-slate-800 rounded px-2.5 py-1.5">
                  SQ-5 factory default for <strong className="text-slate-200">Main LR</strong> is{' '}
                  <strong className="text-cyan-300">Local Out 11–12</strong>; this Sunday Live sim rig routes Main LR to{' '}
                  <strong className="text-emerald-300">SLink Out 7–8</strong>.
                </div>
                {OUTPUT_BUSES.map((busId) => {
                  const patch = state.outputPatches[busId];
                  const pairOptions = patch.target === 'USB' ? USB_SOCKET_PAIRS : ANALOG_SOCKET_PAIRS;
                  return (
                    <div
                      key={busId}
                      className="flex flex-wrap items-center justify-between gap-2 px-3 py-2.5 rounded-lg bg-[#101624] border border-slate-800"
                    >
                      <div>
                        <div className="text-xs font-bold text-white">{patch.label}</div>
                        <div className="text-[10px] font-mono text-slate-400">
                          Current: {patch.target} • {patch.socketPair}
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <select
                          value={patch.target}
                          aria-label={`${patch.label} output target`}
                          onChange={(e) => {
                            const nextTarget = e.target.value;
                            if (!isOutputTarget(nextTarget)) return;
                            const nextSocket =
                              nextTarget === 'USB' && !patch.socketPair.startsWith('USB')
                                ? 'USB 1-2'
                                : nextTarget !== 'USB' && patch.socketPair.startsWith('USB')
                                  ? 'Out 1-2'
                                  : patch.socketPair;
                            dispatch({
                              type: 'PATCH_OUTPUT',
                              busId,
                              target: nextTarget,
                              socketPair: nextSocket,
                            });
                          }}
                          className="bg-slate-900 border border-slate-700 rounded px-2 py-1 text-xs font-mono text-slate-100"
                        >
                          <option value="Local">Local</option>
                          <option value="SLink">SLink</option>
                          <option value="USB">USB</option>
                        </select>
                        <select
                          value={pairOptions.includes(patch.socketPair) ? patch.socketPair : pairOptions[0]}
                          aria-label={`${patch.label} output socket pair`}
                          onChange={(e) =>
                            dispatch({
                              type: 'PATCH_OUTPUT',
                              busId,
                              target: patch.target,
                              socketPair: e.target.value,
                            })
                          }
                          className="bg-slate-900 border border-slate-700 rounded px-2 py-1 text-xs font-mono text-slate-100"
                        >
                          {pairOptions.map((pair) => (
                            <option key={pair} value={pair}>
                              {pair}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {state.activeScreen === 'fx' && (
          <div className="space-y-3">
            <div
              className={`rounded-lg bg-[#101624] border border-purple-500/40 p-3 space-y-2.5 ${guideRingClass(targetFxPanel)}`}
            >
              {targetFxPanel && <GuideNextBadge position="inside-top-right" />}
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <div className="text-xs font-mono font-bold uppercase text-purple-300">
                    RackExtra FX 1 · Vocal Plate
                  </div>
                  <div className="text-[10px] text-slate-400">
                    SQ-5 includes 8 stereo FX engines &amp; 8 dedicated stereo FX Returns (FX 1 simulated here)
                  </div>
                </div>
                <span className="text-xs font-mono text-purple-200 font-bold">
                  Return: {formatDb(state.auxMasters.FX1.faderDb)} dB
                </span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <div className="flex justify-between text-[11px] font-mono mb-1">
                    <span className="text-slate-300">Decay Time</span>
                    <span className="text-purple-300 font-bold">{state.fxDecaySec.toFixed(1)} s</span>
                  </div>
                  <input
                    type="range"
                    min={0.2}
                    max={10.0}
                    step={0.1}
                    value={state.fxDecaySec}
                    aria-label="FX Decay Time"
                    aria-valuetext={`${state.fxDecaySec.toFixed(1)} seconds`}
                    onChange={(e) =>
                      dispatch({ type: 'SET_FX_PARAMS', decaySec: Number(e.target.value) })
                    }
                    className="w-full h-1.5 accent-purple-400"
                  />
                </div>
                <div>
                  <div className="flex justify-between text-[11px] font-mono mb-1">
                    <span className="text-slate-300">Pre-Delay</span>
                    <span className="text-purple-300 font-bold">{state.fxPreDelayMs} ms</span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={250}
                    step={5}
                    value={state.fxPreDelayMs}
                    aria-label="FX Pre-Delay"
                    aria-valuetext={`${state.fxPreDelayMs} milliseconds`}
                    onChange={(e) =>
                      dispatch({ type: 'SET_FX_PARAMS', preDelayMs: Number(e.target.value) })
                    }
                    className="w-full h-1.5 accent-purple-400"
                  />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2">
              {state.channelOrder.map((id) => {
                const ch = state.channels[id];
                const sendPct = Math.max(0, Math.min(100, ((ch.sends.FX1 + 60) / 70) * 100));
                return (
                  <div key={id} className="rounded bg-[#101624] border border-slate-800 p-2 space-y-1">
                    <div className="flex justify-between text-[10px]">
                      <span className="truncate text-slate-200 font-medium">{ch.name}</span>
                      <span className="font-mono text-purple-300">{formatDb(ch.sends.FX1)}</span>
                    </div>
                    <div className="h-1 rounded-full bg-slate-900 overflow-hidden">
                      <div className="h-full bg-purple-400" style={{ width: `${sendPct}%` }} />
                    </div>
                    <input
                      type="range"
                      min={-60}
                      max={10}
                      step={1}
                      value={ch.sends.FX1}
                      aria-label={`${ch.name} FX1 Send`}
                      aria-valuetext={`${formatDb(ch.sends.FX1)} dB`}
                      onChange={(e) =>
                        dispatch({
                          type: 'SET_SEND',
                          channelId: ch.id,
                          bus: 'FX1',
                          levelDb: Number(e.target.value),
                        })
                      }
                      className="w-full accent-purple-400 h-1"
                    />
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {state.activeScreen === 'setup' && (
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-1.5 border-b border-slate-800/80 text-[10px] font-mono">
              <div className="flex items-center gap-1.5">
                <span
                  className={`px-2 py-0.5 rounded border font-bold ${
                    isUtilityView
                      ? 'bg-emerald-500/20 border-emerald-400/60 text-emerald-200'
                      : 'bg-cyan-500/20 border-cyan-400/60 text-cyan-200'
                  }`}
                >
                  {isUtilityView ? 'Utility · AMM & USB Utility' : 'Setup · Audio, Bus & Network'}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setUtilityView(!isUtilityView)}
                className="px-2 py-0.5 rounded bg-slate-900 border border-slate-700 text-cyan-300 hover:border-cyan-400 cursor-pointer"
              >
                {isUtilityView ? 'Show Setup (Audio, Bus & SQ4You) →' : 'Show Utility (AMM & USB) →'}
              </button>
            </div>

            {showUtilityCards && (
              <div
                className={`rounded-lg bg-[#101624] border border-slate-800 p-3 space-y-2.5 ${guideRingClass(targetSetupAmm)}`}
              >
                {targetSetupAmm && <GuideNextBadge position="inside-top-right" />}
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-xs font-mono font-bold uppercase text-emerald-400">
                        AMM (D-Classic Automixer)
                      </span>
                      <span className="px-1.5 py-0.5 rounded bg-slate-800 border border-slate-700 text-[9px] font-mono text-cyan-300">
                        Utility &gt; AMM
                      </span>
                    </div>
                    <div className="text-[11px] text-slate-400 mt-0.5">
                      Assign speaking mics only; keep singing vocals out so speech never ducks melodies.
                    </div>
                  </div>
                  <button
                    type="button"
                    aria-pressed={state.ammEnabled}
                    onClick={() => dispatch({ type: 'TOGGLE_AMM_MASTER' })}
                    className={`px-3 py-1.5 rounded-md text-xs font-mono font-black border cursor-pointer ${
                      state.ammEnabled
                        ? 'bg-emerald-500 border-emerald-300 text-slate-950'
                        : 'bg-slate-800 border-slate-700 text-slate-300'
                    }`}
                  >
                    AMM {state.ammEnabled ? 'ON' : 'OFF'}
                  </button>
                </div>

                <div className="flex flex-wrap items-center gap-2 pt-1 border-t border-slate-800/80">
                  <div className="inline-flex rounded bg-slate-900 border border-slate-700 p-0.5">
                    {(['2x24', '1x48'] as const).map((mode) => (
                      <button
                        key={mode}
                        type="button"
                        aria-pressed={state.ammMode === mode}
                        onClick={() => dispatch({ type: 'SET_AMM_MODE', mode })}
                        className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold cursor-pointer ${
                          state.ammMode === mode
                            ? 'bg-emerald-400 text-slate-950'
                            : 'text-slate-300 hover:text-white'
                        }`}
                      >
                        {mode === '2x24' ? '2×24' : '1×48'}
                      </button>
                    ))}
                  </div>

                  <button
                    type="button"
                    aria-pressed={state.ammFollowFader}
                    onClick={() => dispatch({ type: 'TOGGLE_AMM_FOLLOW_FADER' })}
                    className={`px-2.5 py-1 rounded text-[10px] font-mono font-bold border cursor-pointer ${
                      state.ammFollowFader
                        ? 'bg-cyan-500/20 border-cyan-400 text-cyan-200'
                        : 'bg-slate-900 border-slate-700 text-slate-400'
                    }`}
                  >
                    Follow Fader: {state.ammFollowFader ? 'ON' : 'OFF'}
                  </button>

                  {stereoChannels.length > 0 && (
                    <span className="inline-flex items-center gap-1 text-[10px] text-amber-300">
                      <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                      Stereo-linked ({stereoChannels.map((c) => `Ch ${c.number}`).join(', ')}) cannot be added to AMM
                    </span>
                  )}
                </div>

                <div className="grid grid-cols-3 sm:grid-cols-4 lg:grid-cols-6 gap-1.5">
                  {state.channelOrder.map((id) => {
                    const ch = state.channels[id];
                    const stereoLocked = ch.stereoLinked && !ch.ammAssigned;
                    return (
                      <button
                        key={id}
                        type="button"
                        disabled={stereoLocked}
                        aria-pressed={ch.ammAssigned}
                        title={
                          stereoLocked
                            ? `Ch ${ch.number} (${ch.name}) is stereo-linked and locked out of AMM`
                            : `Toggle AMM for Ch ${ch.number} (${ch.name})`
                        }
                        onClick={() => dispatch({ type: 'TOGGLE_AMM_CHANNEL', channelId: ch.id })}
                        className={`px-2 py-1.5 rounded text-left border transition-colors ${
                          stereoLocked
                            ? 'bg-slate-950/60 border-amber-500/35 text-slate-500 cursor-not-allowed'
                            : ch.ammAssigned
                              ? 'bg-emerald-500/20 border-emerald-400 text-emerald-200 cursor-pointer'
                              : 'bg-slate-900/80 border-slate-800 text-slate-400 hover:border-slate-600 cursor-pointer'
                        }`}
                      >
                        <div className="flex items-center justify-between text-[9px] font-mono">
                          <span>CH {ch.number}</span>
                          {ch.stereoLinked && <Lock className="w-2.5 h-2.5 text-amber-400" />}
                        </div>
                        <div className="text-[10px] font-bold truncate">{ch.name}</div>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
              {showSetupCards && (
                <div
                  className={`rounded-lg bg-[#101624] border border-slate-800 p-3 space-y-2 ${guideRingClass(targetSetupBus)}`}
                >
                  {targetSetupBus && <GuideNextBadge position="inside-top-right" />}
                  <div className="flex items-center justify-between text-xs font-mono gap-1">
                    <span className="font-bold uppercase text-cyan-400">Bus Config (12)</span>
                    <span className="text-white font-bold">
                      {state.busConfig.auxCount} Aux / {state.busConfig.groupCount} Grp
                    </span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={12}
                    step={1}
                    value={state.busConfig.auxCount}
                    aria-label="Aux Bus Count"
                    aria-valuetext={`${state.busConfig.auxCount} Aux and ${state.busConfig.groupCount} Group buses`}
                    onChange={(e) =>
                      dispatch({ type: 'SET_BUS_CONFIG', auxCount: Number(e.target.value) })
                    }
                    className="w-full h-1.5 accent-cyan-400"
                  />
                  <div className="flex justify-between text-[10px] font-mono text-slate-400">
                    <span>0 Aux / 12 Grp</span>
                    <span>12 Aux / 0 Grp</span>
                  </div>
                </div>
              )}

              {showSetupCards && (
                <div
                  className={`rounded-lg bg-[#101624] border border-slate-800 p-3 space-y-2 ${guideRingClass(targetSetupUsb)}`}
                >
                  {targetSetupUsb && <GuideNextBadge position="inside-top-right" />}
                  <div className="flex items-center justify-between gap-1">
                    <span className="text-xs font-mono font-bold uppercase text-amber-400">
                      Setup &gt; Audio &gt; USB
                    </span>
                    <span className="px-1.5 py-0.5 rounded bg-slate-800 border border-slate-700 text-[9px] font-mono text-slate-300">
                      Global Mode
                    </span>
                  </div>
                  <div className="grid grid-cols-2 gap-1.5">
                    {(['SQ-Drive', 'USB-B'] as const).map((mode) => (
                      <button
                        key={mode}
                        type="button"
                        aria-pressed={state.usbMode === mode}
                        onClick={() => dispatch({ type: 'SET_USB_MODE', mode })}
                        className={`py-1.5 rounded text-xs font-mono font-bold border cursor-pointer ${
                          state.usbMode === mode
                            ? 'bg-amber-400 border-amber-200 text-slate-950'
                            : 'bg-slate-900 border-slate-700 text-slate-300 hover:border-slate-500'
                        }`}
                      >
                        {mode}
                      </button>
                    ))}
                  </div>
                  <div className="text-[10px] text-slate-400">
                    {state.usbMode === 'SQ-Drive'
                      ? 'SQ-Drive (16×16 @ 96 kHz / 32×32 @ 48 kHz) active — rear USB-B (OBS & VSC) offline'
                      : 'Rear USB-B 32×32 active for OBS livestream (USB 1-2) AND Virtual Soundcheck (global — not switched by Scenes)'}
                  </div>
                </div>
              )}

              {showUtilityCards && (
                <div className="rounded-lg bg-[#101624] border border-slate-800 p-3 space-y-2">
                  <div className="flex items-center justify-between gap-1">
                    <span className="text-xs font-mono font-bold uppercase text-amber-400">
                      Utility &gt; USB Utility
                    </span>
                    <span className="px-1.5 py-0.5 rounded bg-slate-800 border border-slate-700 text-[9px] font-mono text-slate-300">
                      {state.usbMode}
                    </span>
                  </div>
                  <div className="text-[10px] text-slate-400">
                    Front SQ-Drive transport &amp; formatting live here (16×16 @ 96 kHz / 32×32 @ 48 kHz). Switching between SQ-Drive and USB-B lives in{' '}
                    <strong className="text-slate-200">Setup &gt; Audio &gt; USB</strong> on the real SQ-5.
                  </div>
                  <button
                    type="button"
                    onClick={() => setUtilityView(false)}
                    className="w-full py-1.5 rounded text-[10px] font-mono font-bold bg-slate-900 border border-slate-700 text-amber-300 hover:border-amber-400 cursor-pointer"
                  >
                    Open Setup &gt; Audio &gt; USB →
                  </button>
                </div>
              )}

              {showSetupCards && (
                <div className="rounded-lg bg-[#101624] border border-slate-800 p-3 flex flex-col justify-between gap-2">
                  <div className="flex items-start gap-2">
                    <Wifi className="w-4 h-4 text-sky-400 shrink-0 mt-0.5" />
                    <div>
                      <div className="text-xs font-mono font-bold uppercase text-sky-400">
                        Network / SQ4You
                      </div>
                      <div className="text-[10px] text-slate-400">
                        8 combined remote connections max across MixPad &amp; SQ4You apps
                      </div>
                    </div>
                  </div>
                  <button
                    type="button"
                    aria-pressed={state.sq4YouEnabled}
                    onClick={() => dispatch({ type: 'TOGGLE_SQ4YOU' })}
                    className={`w-full py-1.5 rounded-md text-xs font-mono font-black border cursor-pointer ${
                      state.sq4YouEnabled
                        ? 'bg-sky-500 border-sky-300 text-slate-950'
                        : 'bg-slate-800 border-slate-700 text-slate-400'
                    }`}
                  >
                    {state.sq4YouEnabled ? 'ENABLED (MAX 8)' : 'LOCKED'}
                  </button>
                </div>
              )}
            </div>
          </div>
        )}

        {state.activeScreen === 'scenes' && (
          <div className="space-y-3">
            <div
              className={`space-y-3 ${targetScenesSafes ? `rounded-lg p-1.5 -m-1.5 ${guideRingClass(true)}` : ''}`}
            >
              {targetScenesSafes && <GuideNextBadge position="inside-top-right" />}
              <div className="rounded-lg bg-[#101624] border border-amber-500/35 p-3 space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-1.5 text-xs font-mono font-bold uppercase text-amber-300">
                  <ShieldCheck className="w-4 h-4" />
                  Tier 1 · Global Filter (Blocks Every Scene)
                </div>
                <span className="text-[10px] font-mono text-slate-400">
                  {Object.values(state.globalFilters).filter(Boolean).length}/5 Blocked
                </span>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-1.5">
                {GLOBAL_FILTER_KEYS.map(({ key, label, detail }) => {
                  const blocked = state.globalFilters[key];
                  return (
                    <button
                      key={key}
                      type="button"
                      aria-pressed={blocked}
                      aria-label={`${label}: ${blocked ? 'BLOCKED (Protected)' : 'ALLOWED (Scene Changes)'}`}
                      onClick={() => dispatch({ type: 'TOGGLE_GLOBAL_FILTER', key })}
                      className={`p-2 rounded-md border text-left transition-all cursor-pointer ${
                        blocked
                          ? 'bg-amber-500/20 border-amber-400 text-amber-100'
                          : 'bg-slate-900/80 border-slate-700/90 text-slate-300 hover:border-slate-500'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-1 text-[11px] font-bold">
                        <span>{label}</span>
                        {blocked && <Lock className="w-3 h-3 text-amber-300 shrink-0" />}
                      </div>
                      <div
                        className={`text-[9px] font-mono font-black uppercase mt-0.5 ${
                          blocked ? 'text-amber-300' : 'text-emerald-300'
                        }`}
                      >
                        {blocked ? 'BLOCKED (Protected)' : 'ALLOWED (Scene Changes)'}
                      </div>
                      <div className="text-[9px] text-slate-400 mt-0.5">{detail}</div>
                    </button>
                  );
                })}
              </div>

              <div className="text-[10px] text-slate-400 border-t border-slate-800/80 pt-2">
                <strong className="text-slate-200 font-mono uppercase mr-1">
                  Tier 2 · Per-Scene Recall Filter:
                </strong>
                On a physical SQ-5, each individual scene also stores its own Recall Filter to block specific parameters only on that scene.
              </div>
            </div>

            <div className="rounded-lg bg-[#101624] border border-cyan-500/35 p-3 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-mono font-bold uppercase text-cyan-300">
                  Tier 3 · Channel Safes (Exempt from Recalls)
                </span>
                <span className="text-[10px] font-mono text-slate-400">
                  {state.channelSafes.length}/{state.channelOrder.length} Safe
                </span>
              </div>
              <div className="grid grid-cols-3 sm:grid-cols-4 lg:grid-cols-6 gap-1.5">
                {state.channelOrder.map((id) => {
                  const ch = state.channels[id];
                  const isSafe = state.channelSafes.includes(id);
                  return (
                    <button
                      key={id}
                      type="button"
                      aria-pressed={isSafe}
                      onClick={() => dispatch({ type: 'TOGGLE_CHANNEL_SAFE', channelId: id })}
                      className={`px-2 py-1.5 rounded border text-left transition-colors cursor-pointer ${
                        isSafe
                          ? 'bg-cyan-500/20 border-cyan-300 text-cyan-100'
                          : 'bg-slate-900/80 border-slate-800 text-slate-400 hover:border-slate-600'
                      }`}
                    >
                      <div className="flex items-center justify-between text-[9px] font-mono">
                        <span>CH {ch.number}</span>
                        {isSafe && <Lock className="w-2.5 h-2.5 text-cyan-300" />}
                      </div>
                      <div className="text-[10px] font-bold truncate">{ch.name}</div>
                    </button>
                  );
                })}
              </div>
            </div>
            </div>

            <div className="text-[10px] font-mono text-slate-400 bg-[#101624] border border-slate-800 rounded px-2.5 py-1.5">
              Note: <strong className="text-cyan-300">SK7 (Next Service Scene)</strong> cycling 1→2→3→1 is a simulator / Companion shortcut — native SQ-5 SoftKey Scene Next steps sequentially and cannot skip Scene 4.
            </div>
            <div
              className={`grid grid-cols-1 sm:grid-cols-2 gap-2 ${targetScenesList ? `rounded-lg p-1.5 -m-1.5 ${guideRingClass(true)}` : ''}`}
            >
              {targetScenesList && <GuideNextBadge position="inside-top-right" />}
              {state.scenes.map((scene) => {
                const active = state.activeScene === scene.id;
                return (
                  <div
                    key={scene.id}
                    className={`rounded-lg p-2.5 border flex items-center justify-between gap-2.5 ${
                      active
                        ? 'bg-cyan-500/15 border-cyan-400/70'
                        : 'bg-[#101624] border-slate-800'
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-white truncate">
                        Scene {scene.id}: {scene.name}
                      </div>
                      <div className="text-[10px] text-slate-400 mt-0.5 line-clamp-2">
                        {scene.description}
                      </div>
                    </div>
                    <button
                      type="button"
                      aria-pressed={active}
                      onClick={() => dispatch({ type: 'RECALL_SCENE', sceneId: scene.id })}
                      className={`px-3 py-1.5 rounded text-xs font-bold shrink-0 cursor-pointer ${
                        active
                          ? 'bg-cyan-500 text-slate-950'
                          : 'bg-slate-800 text-slate-200 hover:bg-slate-700'
                      }`}
                    >
                      {active ? 'Active' : 'Recall'}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {state.activeScreen === 'meters' && (
          <div
            className={`space-y-3 ${targetMetersPanel ? `rounded-lg p-1.5 -m-1.5 ${guideRingClass(true)}` : ''}`}
          >
            {targetMetersPanel && <GuideNextBadge position="inside-top-right" />}
            <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono">
              <span className="uppercase text-slate-300 font-bold">
                12-Channel + Master Bus Meter Bridge (dBFS)
              </span>
              <span className="text-yellow-300">Ref: -18 dBFS (0 dB SQ)</span>
            </div>

            <div className="rounded-lg bg-[#090d16] border border-slate-800 p-3 space-y-1.5">
              <div className="relative h-44">
                <div
                  className="absolute left-0 right-0 border-t border-dashed border-yellow-400/75 pointer-events-none z-10 flex justify-end"
                  style={{ bottom: `${meterPercent(-18)}%` }}
                >
                  <span className="text-[9px] font-mono text-yellow-300 bg-[#090d16] px-1 -mt-2">
                    -18 dBFS (0 dB SQ)
                  </span>
                </div>

                <div className="grid grid-cols-12 sm:grid-cols-[repeat(12,minmax(0,1fr))_8px_repeat(5,minmax(0,1fr))] gap-1.5 items-end h-full">
                  {state.channelOrder.map((id) => {
                    const ch = state.channels[id];
                    const db = getChannelMeterDb(ch, state);
                    return (
                      <div
                        key={id}
                        className="h-full flex justify-center"
                        title={`Ch ${ch.number} ${ch.name}: ${db <= -59 ? '-∞' : `${db.toFixed(1)} dBFS`}`}
                      >
                        <div className="h-full w-full max-w-4 rounded bg-slate-950 border border-slate-800 flex items-end overflow-hidden">
                          <div
                            className={`w-full transition-all ${meterColorClass(db)}`}
                            style={{ height: `${meterPercent(db)}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}

                  <div className="hidden sm:block h-full w-px bg-slate-700/80 mx-auto" />

                  {(['LR', 'Aux1', 'Aux2', 'Aux3', 'FX1'] as const).map((bus) => {
                    const db = getBusMeterDb(bus, state);
                    return (
                      <div
                        key={bus}
                        className="h-full flex justify-center"
                        title={`${bus}: ${db <= -59 ? '-∞' : `${db.toFixed(1)} dBFS`}`}
                      >
                        <div className="h-full w-full max-w-5 rounded bg-slate-950 border border-slate-700 flex items-end overflow-hidden">
                          <div
                            className={`w-full transition-all ${meterColorClass(db)}`}
                            style={{ height: `${meterPercent(db)}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="grid grid-cols-12 sm:grid-cols-[repeat(12,minmax(0,1fr))_8px_repeat(5,minmax(0,1fr))] gap-1.5 text-center text-[9px] font-mono">
                {state.channelOrder.map((id) => (
                  <span key={id} className="text-slate-400">
                    {state.channels[id].number}
                  </span>
                ))}
                <span className="hidden sm:block" />
                {(['LR', 'Aux1', 'Aux2', 'Aux3', 'FX1'] as const).map((bus) => (
                  <span key={bus} className="text-cyan-300 font-bold">
                    {bus === 'LR' ? 'LR' : bus.replace('Aux', 'A')}
                  </span>
                ))}
              </div>
            </div>
          </div>
        )}
          </div>
        </div>

        <aside
          aria-label={
            isPaflLadder
              ? `${ladderLabel} pre-mute vertical stereo meter ladder`
              : 'Main LR 12-segment stereo vertical meter ladder'
          }
          className={`hidden sm:flex w-[84px] shrink-0 flex-col items-center justify-between gap-2 py-2.5 px-2 bg-[#0a0f1a] border-l ${
            isPaflLadder ? 'border-amber-400/60' : 'border-slate-800'
          }`}
        >
          <div
            className="w-full flex-1 flex flex-col items-center justify-between gap-1.5"
            role="meter"
            aria-label={isPaflLadder ? `${ladderLabel} pre-mute input meter` : 'Main LR output meter'}
            aria-valuemin={-60}
            aria-valuemax={0}
            aria-valuenow={Math.round(ladderDb)}
            aria-valuetext={`${ladderReadout} dBFS`}
          >
            <div
              className={`w-full px-1 py-0.5 rounded border text-center leading-tight ${
                isPaflLadder
                  ? 'bg-amber-500/20 border-amber-400/80 text-amber-300 shadow-[0_0_10px_rgba(251,191,36,0.25)]'
                  : 'bg-cyan-500/10 border-cyan-500/40 text-cyan-300'
              }`}
              title={
                isPaflLadder
                  ? `Showing live pre-mute input meter for ${ladderLabel}`
                  : 'Showing Main LR output meter (engage any channel PAFL to meter it pre-mute)'
              }
            >
              <div className="text-[8px] font-mono font-black">
                {activePaflCh ? `PAFL ${activePaflCh.number}` : 'MAIN LR'}
              </div>
              <div className="text-[7px] font-mono text-slate-300">
                0 dB=-18
              </div>
            </div>

            <div className="w-full flex items-center gap-1 pl-[22px] text-[7px] font-mono font-bold text-slate-400">
              <span className="flex-1 text-center">L</span>
              <span className="flex-1 text-center">R</span>
            </div>

            <div className="flex-1 w-full flex flex-col justify-center gap-[3px]">
              {SQ5_METER_LADDER_SEGMENTS.map((seg) => {
                const litL = ladderDb >= seg.thresholdDb;
                const litR = ladderRightDb >= seg.thresholdDb;
                const isZeroSq = seg.thresholdDb === -18;
                return (
                  <div key={seg.label} className="flex items-center gap-1 w-full">
                    <span
                      className={`w-[18px] text-right text-[7px] font-mono leading-none shrink-0 ${
                        isZeroSq
                          ? 'text-yellow-300 font-black'
                          : seg.thresholdDb >= -3
                            ? 'text-rose-400/90'
                            : 'text-slate-500'
                      }`}
                      title={`${seg.label} dBFS (${seg.sqLabel} dB SQ)`}
                    >
                      {seg.label}
                    </span>
                    <span
                      className={`h-2 flex-1 rounded-[2px] border transition-colors ${
                        litL
                          ? `${seg.colorClass} border-white/25`
                          : isZeroSq
                            ? 'bg-slate-900 border-yellow-500/40'
                            : 'bg-slate-900 border-slate-800'
                      }`}
                    />
                    <span
                      className={`h-2 flex-1 rounded-[2px] border transition-colors ${
                        litR
                          ? `${seg.colorClass} border-white/25`
                          : isZeroSq
                            ? 'bg-slate-900 border-yellow-500/40'
                            : 'bg-slate-900 border-slate-800'
                      }`}
                    />
                  </div>
                );
              })}
            </div>

            <div
              className={`text-[9px] font-mono font-black ${
                isPaflLadder
                  ? 'text-amber-300'
                  : ladderDb >= -3
                    ? 'text-rose-400'
                    : ladderDb >= -6
                      ? 'text-orange-400'
                      : ladderDb >= -18
                        ? 'text-yellow-300'
                        : 'text-emerald-300'
              }`}
            >
              {ladderReadout} <span className="text-[7px] font-normal text-slate-500">dBFS</span>
            </div>
          </div>

          <div
            className="flex flex-col items-center gap-0.5 py-0.5"
            title={
              isPaflLadder
                ? `PAFL active on Ch ${activePaflCh.number} — meter & phones show pre-mute`
                : 'PAFL indicator LED (lights amber when any channel PAFL is active)'
            }
          >
            <span
              className={`w-2.5 h-2.5 rounded-full border transition-all ${
                isPaflLadder
                  ? 'bg-amber-400 border-amber-100 shadow-[0_0_9px_rgba(251,191,36,0.95)]'
                  : 'bg-slate-800 border-slate-700'
              }`}
            />
            <span
              className={`text-[7px] font-mono font-black uppercase ${
                isPaflLadder ? 'text-amber-300' : 'text-slate-500'
              }`}
            >
              PAFL
            </span>
          </div>

          <button
            type="button"
            aria-pressed={state.talkbackActive}
            aria-label="Toggle Talkback Mic"
            title="Talkback button (linked to SK5 Talkback)"
            onClick={() => dispatch({ type: 'TRIGGER_SOFTKEY', softKeyId: 5 })}
            className={`w-full py-1.5 rounded-md border text-[9px] font-mono font-black flex flex-col items-center justify-center gap-0.5 transition-all cursor-pointer ${
              state.talkbackActive
                ? 'bg-amber-400 border-amber-100 text-slate-950 shadow-[0_0_12px_rgba(251,191,36,0.65)]'
                : 'bg-[#1a2333] border-slate-600/90 text-slate-200 hover:border-amber-400/70 hover:text-white'
            }`}
          >
            <Mic className="w-3 h-3" />
            <span>Talk</span>
          </button>
        </aside>
      </div>

      <div className="sm:hidden flex flex-wrap items-center gap-2 px-2.5 py-1.5 bg-[#090d16] border-t border-slate-800">
        <div
          className="flex-1 min-w-[180px] flex items-center gap-2"
          role="meter"
          aria-label={isPaflLadder ? `${ladderLabel} pre-mute input meter` : 'Main LR output meter'}
          aria-valuemin={-60}
          aria-valuemax={0}
          aria-valuenow={Math.round(ladderDb)}
          aria-valuetext={`${ladderReadout} dBFS`}
        >
          <span
            className={`px-1.5 py-0.5 rounded text-[8px] font-mono font-black border shrink-0 ${
              isPaflLadder
                ? 'bg-amber-500/20 border-amber-400 text-amber-300'
                : 'bg-cyan-500/15 border-cyan-500/45 text-cyan-300'
            }`}
          >
            {ladderLabel}
          </span>
          <div className="flex-1 flex items-center gap-0.5">
            {[...SQ5_METER_LADDER_SEGMENTS].reverse().map((seg) => {
              const lit = ladderDb >= seg.thresholdDb;
              return (
                <span
                  key={seg.label}
                  className={`h-2 flex-1 rounded-[1px] transition-colors ${
                    lit ? seg.colorClass : 'bg-slate-900 border border-slate-800'
                  }`}
                />
              );
            })}
          </div>
          <span
            className={`text-[8px] font-mono font-bold shrink-0 ${
              isPaflLadder ? 'text-amber-300' : 'text-cyan-200'
            }`}
          >
            {ladderReadout}
          </span>
        </div>
        <button
          type="button"
          aria-pressed={state.talkbackActive}
          aria-label="Toggle Talkback Mic"
          onClick={() => dispatch({ type: 'TRIGGER_SOFTKEY', softKeyId: 5 })}
          className={`inline-flex items-center gap-1 px-2 py-1 rounded border text-[9px] font-mono font-black cursor-pointer shrink-0 ${
            state.talkbackActive
              ? 'bg-amber-400 border-amber-100 text-slate-950'
              : 'bg-[#1a2333] border-slate-600 text-slate-200'
          }`}
        >
          <Mic className="w-3 h-3" />
          Talk
        </button>
      </div>

      <div className="flex items-stretch bg-[#0d1320] border-t border-slate-800">
        <div
          className={`flex-1 min-w-0 p-1.5 ${
            targetScreenTabsGroup ? `${guideRingClass(true)}` : ''
          }`}
        >
          {targetScreenTabsGroup && <GuideNextBadge />}
          <div
            role="tablist"
            aria-label="SQ-5 touchscreen views"
            className="grid grid-cols-4 sm:grid-cols-8 gap-1"
          >
            {SCREEN_KEYS.map((key, idx) => {
              const active =
                key.id === 'utility'
                  ? isUtilityView
                  : key.id === 'setup'
                    ? state.activeScreen === 'setup' && !isUtilityView
                    : state.activeScreen === key.screen;
              const panicHighlight = tourOpen && activeTourZone === 9 && key.id === 'processing';
              const wantsUtility = Boolean(activeGuide?.utilityFocus);
              const keyMatchesGuideScreen =
                activeGuide?.screenTab === key.screen &&
                (key.screen !== 'setup' || (wantsUtility ? key.id === 'utility' : key.id === 'setup'));
              const targetThisTab =
                isGuideTarget(activeGuide, 'screen-tabs') && keyMatchesGuideScreen;
              const hintThisTab =
                !targetThisTab &&
                keyMatchesGuideScreen &&
                (activeGuide?.screenTab !== state.activeScreen || (wantsUtility && !isUtilityView));
              const idleClass =
                key.tint === 'teal'
                  ? 'bg-[#0e2a2c] border-teal-500/45 text-teal-200 hover:bg-[#13383b] hover:border-teal-300/70'
                  : 'bg-[#172030] border-slate-700/90 text-slate-300 hover:bg-[#1f2b40]';

              return (
                <button
                  key={key.id}
                  id={`sq5-screen-tab-${key.id}`}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  aria-controls={`sq5-screen-panel-${key.screen}`}
                  tabIndex={active ? 0 : -1}
                  onKeyDown={(e) => handleTabKeyDown(e, idx)}
                  onClick={() => selectScreenKey(key)}
                  className={`py-1.5 px-1 rounded text-[10px] font-bold tracking-tight border transition-all whitespace-nowrap cursor-pointer ${
                    active
                      ? 'bg-[#00b4d8] border-cyan-300 text-slate-950 shadow-[0_0_10px_rgba(0,180,216,0.4)]'
                      : idleClass
                  } ${panicHighlight ? 'ring-2 ring-amber-400' : ''} ${hintThisTab ? 'ring-1 ring-cyan-300/80' : ''} ${guideRingClass(targetThisTab)}`}
                >
                  {key.label}
                  {targetThisTab && <GuideNextBadge />}
                </button>
              );
            })}
          </div>
        </div>

        <div
          className="hidden sm:flex w-[84px] shrink-0 border-l border-slate-800 bg-[#0a0f1a] flex-col items-center justify-center gap-0.5 py-1 px-1"
          title="Touch & Turn Rotary Encoder (bottom-right of screen, directly below Talk on the real SQ-5)"
        >
          <div className="w-7 h-7 rounded-full bg-gradient-to-br from-slate-100 via-slate-300 to-slate-500 border border-white/80 shadow-inner flex items-center justify-center">
            <div className="w-2 h-2 rounded-full bg-slate-900/75" />
          </div>
          <span className="text-[7px] font-mono text-slate-400 text-center leading-none uppercase">
            Touch &amp; Turn
          </span>
        </div>
      </div>
    </div>
  );
}
