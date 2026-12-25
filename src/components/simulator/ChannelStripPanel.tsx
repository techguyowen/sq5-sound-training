import type { Dispatch } from 'react';
import { Radio } from 'lucide-react';
import {
  getChannelCompGrDb,
  isChannelMutedByGroup,
  type SQ5Action,
} from '../../state/sq5Reducer';
import type {
  MissionStepGuide,
  SQ5Channel,
  SQ5ConsoleState,
  SQ5SoftKey,
  SimulatorGuideTarget,
} from '../../types/domain';
import { GuideNextBadge, TourHotspotBadge } from './TourAndMissionBar';
import {
  HPF_SLOPES,
  SCRIBBLE_COLORS,
  SOURCE_BADGE,
  SQ5_BUTTON_CLASSES,
  formatCompThresholdDual,
  formatFreq,
  formatGateThresholdDual,
  formatMutedByGroupLabel,
  freqToLog,
  guideRingClass,
  isGuideTarget,
  logToFreq,
  type TourZoneId,
} from './simulatorConfig';

export interface ChannelStripPanelProps {
  state: SQ5ConsoleState;
  dispatch: Dispatch<SQ5Action>;
  selectedCh: SQ5Channel;
  beginnerLabels: boolean;
  tourOpen: boolean;
  activeTourZone: TourZoneId;
  onSelectTourZone: (zone: TourZoneId) => void;
  activeGuide: MissionStepGuide | null;
  focusedTarget?: SimulatorGuideTarget | null;
}

type FocusedStripSection = 'all' | 'preamp' | 'hpf' | 'comp';

function getFocusedStripSection(focusedTarget?: SimulatorGuideTarget | null): FocusedStripSection {
  if (!focusedTarget) return 'all';
  if (focusedTarget === 'strip-hpf') return 'hpf';
  if (focusedTarget === 'strip-comp') return 'comp';
  if (
    focusedTarget === 'strip-gain' ||
    focusedTarget === 'strip-pad' ||
    focusedTarget === 'strip-48v' ||
    focusedTarget === 'strip-polarity' ||
    focusedTarget === 'channel-strip'
  ) {
    return 'preamp';
  }
  return 'all';
}

export function ChannelStripPanel({
  state,
  dispatch,
  selectedCh,
  beginnerLabels,
  tourOpen,
  activeTourZone,
  onSelectTourZone,
  activeGuide,
  focusedTarget,
}: ChannelStripPanelProps) {
  const focusedSection = getFocusedStripSection(focusedTarget);
  const isFocused = focusedSection !== 'all';
  const showPreamp = focusedSection === 'all' || focusedSection === 'preamp';
  const showHpf = focusedSection === 'all' || focusedSection === 'hpf';
  const showComp = focusedSection === 'all' || focusedSection === 'comp';
  const showExtras = focusedSection === 'all';
  const selectedGrDb = getChannelCompGrDb(selectedCh, state);
  const selectedMutedByGroup = isChannelMutedByGroup(selectedCh, state);
  const isUsbSource = selectedCh.source === 'USB';
  const isUsbOffline = isUsbSource && state.usbMode !== 'USB-B';
  const gainMin = isUsbSource ? -24 : selectedCh.source === 'SLink' ? 5 : 0;
  const gainMax = isUsbSource ? 24 : 60;
  const gainRangeLabel = isUsbSource
    ? 'Digital Trim (-24..+24 dB)'
    : selectedCh.source === 'SLink'
      ? 'Gain (+5..+60 dB)'
      : 'Gain (0..+60 dB)';
  const targetStrip = isGuideTarget(activeGuide, 'channel-strip', selectedCh.id);
  const targetPad = isGuideTarget(activeGuide, 'strip-pad', selectedCh.id);
  const target48v = isGuideTarget(activeGuide, 'strip-48v', selectedCh.id);
  const targetPolarity = isGuideTarget(activeGuide, 'strip-polarity', selectedCh.id);
  const targetGain = isGuideTarget(activeGuide, 'strip-gain', selectedCh.id);
  const targetHpf = isGuideTarget(activeGuide, 'strip-hpf', selectedCh.id);
  const targetComp = isGuideTarget(activeGuide, 'strip-comp', selectedCh.id);
  const targetSoftKeys = isGuideTarget(activeGuide, 'softkeys');

  const softKeysLeft = state.softKeys.filter((sk) => sk.id >= 1 && sk.id <= 6);
  const verticalSoftKeys = softKeysLeft.filter((sk) => sk.id <= 3);
  const bottomSoftKeys = softKeysLeft.filter((sk) => sk.id >= 4);

  const renderSoftKey = (sk: SQ5SoftKey) => {
    const isRec = sk.action === 'sq-drive-rec';
    const isMute = sk.action.startsWith('mute-group-');
    const isTap = sk.action === 'tap-tempo';
    const activeStyle =
      isRec || isMute
        ? 'bg-rose-600 border-rose-400 text-white shadow-[0_0_10px_rgba(239,68,68,0.5)]'
        : 'bg-cyan-500 border-cyan-300 text-slate-950 shadow-[0_0_10px_rgba(6,182,212,0.45)]';
    return (
      <button
        key={sk.id}
        type="button"
        aria-pressed={sk.active}
        aria-label={`SoftKey ${sk.id}: ${sk.label}${isTap ? `, ${state.tapTempoBpm} BPM` : ''}`}
        onClick={() =>
          dispatch({ type: 'TRIGGER_SOFTKEY', softKeyId: sk.id, timestampMs: Date.now() })
        }
        className={`p-1.5 rounded-md border text-left transition-all cursor-pointer min-w-0 ${
          sk.active ? activeStyle : SQ5_BUTTON_CLASSES.idle
        }`}
      >
        <div className="flex items-center justify-between gap-1">
          <span className="text-[9px] font-mono font-bold opacity-85">SK{sk.id}</span>
          <span
            className={`w-1.5 h-1.5 rounded-full shrink-0 ${
              sk.active
                ? isRec
                  ? 'bg-white animate-pulse motion-reduce:animate-none'
                  : 'bg-white'
                : 'bg-slate-600'
            }`}
          />
        </div>
        <div className="text-[9px] font-bold leading-tight mt-0.5 truncate">{sk.label}</div>
        {isTap && <div className="text-[8px] font-mono opacity-90">{state.tapTempoBpm} BPM</div>}
      </button>
    );
  };

  return (
    <div
      className={`rounded-xl bg-[#131926] border p-2.5 flex flex-col justify-between gap-2 transition-all ${
        isFocused ? 'max-w-md mx-auto w-full' : ''
      } ${
        tourOpen && activeTourZone === 5
          ? 'border-amber-400 ring-2 ring-amber-400/80 shadow-[0_0_20px_rgba(251,191,36,0.25)]'
          : 'border-[#263042]'
      } ${guideRingClass(targetStrip)}`}
    >
      {targetStrip && <GuideNextBadge position="inside-top-right" />}

      <div className="space-y-2">
        <div className="pb-1.5 border-b border-slate-800 space-y-1">
          <div className="flex items-center justify-between gap-1.5">
            <div className="flex items-center gap-1.5 min-w-0">
              {tourOpen && (
                <TourHotspotBadge zone={5} activeZone={activeTourZone} onSelect={onSelectTourZone} />
              )}
              <span
                className={`px-1.5 py-0.5 rounded border text-[10px] font-mono font-black shrink-0 ${SCRIBBLE_COLORS[selectedCh.color]}`}
              >
                CH {selectedCh.number}
              </span>
              <span className="text-[11px] font-bold text-white truncate">{selectedCh.name}</span>
            </div>
            <span
              className={`px-1 py-0.5 rounded border text-[9px] font-mono shrink-0 ${
                isUsbOffline
                  ? 'bg-rose-500/20 border-rose-400/70 text-rose-200 font-bold'
                  : isUsbSource
                    ? 'bg-amber-500/20 border-amber-400/60 text-amber-200 font-bold'
                    : 'bg-slate-900 border-slate-700 text-cyan-300'
              }`}
            >
              {SOURCE_BADGE[selectedCh.source]} {selectedCh.socket}
            </span>
          </div>
          {isUsbSource && (
            <div className="flex flex-wrap items-center gap-1">
              <span className="px-1.5 py-0.5 rounded bg-amber-500/20 border border-amber-400/60 text-[9px] font-mono font-bold text-amber-200">
                USB Digital Trim
              </span>
              {isUsbOffline && (
                <span className="px-1.5 py-0.5 rounded bg-rose-600/25 border border-rose-400/70 text-[9px] font-mono font-bold text-rose-200">
                  USB Offline (SQ-Drive)
                </span>
              )}
            </div>
          )}
          {isUsbOffline && (
            <div className="text-[9px] text-rose-200 bg-rose-600/20 border border-rose-400/50 rounded px-1.5 py-1 leading-snug">
              USB Offline (SQ-Drive) — switch USB Mode to USB-B in Setup &gt; Audio &gt; USB (or I/O) to pass playback audio.
            </div>
          )}
          {beginnerLabels && (
            <div className="text-[9px] text-emerald-300/90 font-medium bg-emerald-500/10 border border-emerald-500/25 rounded px-1.5 py-0.5">
              Controls whichever channel has Green SEL lit
            </div>
          )}
          {selectedMutedByGroup && (
            <div className="text-[9px] text-amber-200 bg-rose-600/20 border border-amber-400/45 rounded px-1.5 py-1 leading-snug">
              Silenced by {formatMutedByGroupLabel(selectedCh.muteGroup)} — toggling Mute affects individual mute only.
            </div>
          )}
        </div>

        {(showPreamp || showHpf) && (
        <div className="rounded-lg bg-[#0d121c] border border-slate-800 p-2 space-y-1.5">
          {showPreamp && (
          <>
          <div className="flex items-center justify-between gap-1">
            <span
              className={`text-[10px] font-mono font-bold uppercase tracking-wider ${
                isUsbSource ? 'text-amber-300' : 'text-cyan-400'
              }`}
            >
              {isUsbSource ? 'Digital Trim' : 'Preamp'}
            </span>
            <div className="flex items-center gap-1">
              {isUsbSource ? (
                <span
                  className="px-1 py-0.5 rounded bg-amber-500/15 border border-amber-400/50 text-[8px] font-mono font-bold text-amber-200 whitespace-nowrap"
                  title="USB digital playback inputs have no analog -20 dB pad"
                >
                  No HW Pad (USB)
                </span>
              ) : (
                <button
                  type="button"
                  aria-pressed={selectedCh.pad20db}
                  aria-label="Toggle -20 dB Pad"
                  onClick={() => dispatch({ type: 'TOGGLE_PAD_20DB', channelId: selectedCh.id })}
                  className={`px-1 py-0.5 rounded text-[9px] font-mono font-black border transition-all cursor-pointer ${
                    selectedCh.pad20db
                      ? 'bg-sky-400 border-sky-200 text-slate-950'
                      : 'bg-slate-800 border-slate-700 text-slate-400 hover:text-slate-200'
                  } ${guideRingClass(targetPad)}`}
                >
                  -20dB
                  {targetPad && <GuideNextBadge />}
                </button>
              )}
              {!isUsbSource && (
                <button
                  type="button"
                  aria-pressed={selectedCh.phantom48v}
                  aria-label="Toggle +48V Phantom Power"
                  onClick={() => dispatch({ type: 'TOGGLE_48V', channelId: selectedCh.id })}
                  className={`px-1 py-0.5 rounded text-[9px] font-mono font-black border transition-all cursor-pointer ${
                    selectedCh.phantom48v
                      ? 'bg-rose-600 border-rose-400 text-white shadow-[0_0_8px_rgba(239,68,68,0.55)]'
                      : 'bg-slate-800 border-slate-700 text-slate-400 hover:text-slate-200'
                  } ${guideRingClass(target48v)}`}
                >
                  +48V
                  {target48v && <GuideNextBadge />}
                </button>
              )}
              <button
                type="button"
                aria-pressed={selectedCh.polarityInvert}
                aria-label="Invert Polarity"
                title="Invert Polarity (Ø)"
                onClick={() => dispatch({ type: 'TOGGLE_POLARITY', channelId: selectedCh.id })}
                className={`px-1 py-0.5 rounded text-[9px] font-mono font-black border transition-all cursor-pointer ${
                  selectedCh.polarityInvert
                    ? 'bg-amber-500 border-amber-300 text-slate-950'
                    : 'bg-slate-800 border-slate-700 text-slate-400 hover:text-slate-200'
                } ${guideRingClass(targetPolarity)}`}
              >
                Ø
                {targetPolarity && <GuideNextBadge />}
              </button>
            </div>
          </div>

          {!isFocused && (
            <div className="flex items-center gap-1.5 text-[8px] font-mono text-slate-400">
              <span
                className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-slate-900/90 border border-slate-700/80"
                title="Real SQ-5 indicator: Library key recalls saved channel presets"
              >
                <span className="w-1.5 h-1.5 rounded-full bg-slate-500" />
                Library
              </span>
              <span
                className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-slate-900/90 border border-slate-700/80"
                title="Real SQ-5 indicator: lights when an FX or hardware insert is patched on this channel"
              >
                <span className="w-1.5 h-1.5 rounded-full bg-slate-600" />
                Insert Active
              </span>
            </div>
          )}

          {isUsbSource && (
            <div className="text-[9px] text-amber-200 bg-amber-500/15 border border-amber-400/45 rounded px-1.5 py-0.5 leading-snug">
              No hardware preamp on USB — adjust Trim instead of Gain
            </div>
          )}

          <div className={targetGain ? `rounded-md p-1 -mx-1 bg-cyan-500/5 ${guideRingClass(true)}` : ''}>
            {targetGain && <GuideNextBadge />}
            <div className="flex justify-between text-[9px] font-mono mb-0.5">
              <span className={isUsbSource ? 'text-amber-300/90' : 'text-slate-400'}>
                {gainRangeLabel}
              </span>
              <span className={`${isUsbSource ? 'text-amber-300' : 'text-cyan-300'} font-bold`}>
                {selectedCh.gainDb > 0 ? `+${selectedCh.gainDb}` : selectedCh.gainDb} dB
              </span>
            </div>
            <input
              type="range"
              min={gainMin}
              max={gainMax}
              step={1}
              value={Math.min(gainMax, Math.max(gainMin, selectedCh.gainDb))}
              aria-label={isUsbSource ? 'USB Digital Trim' : 'Preamp Gain'}
              aria-valuetext={`${selectedCh.gainDb} dB`}
              onChange={(e) =>
                dispatch({ type: 'SET_GAIN', channelId: selectedCh.id, gainDb: Number(e.target.value) })
              }
              className={`w-full h-1.5 ${isUsbSource ? 'accent-amber-400' : 'accent-cyan-400'}`}
            />
          </div>
          </>
          )}

          {showHpf && (
          <div
            className={`${showPreamp ? 'pt-1.5 border-t border-slate-800/80' : ''} space-y-1 ${
              targetHpf ? `rounded-md p-1 -mx-1 bg-cyan-500/5 border-t-transparent ${guideRingClass(true)}` : ''
            }`}
          >
            {targetHpf && <GuideNextBadge />}
            <div className="flex items-center justify-between gap-1">
              <button
                type="button"
                aria-pressed={selectedCh.hpfOn}
                onClick={() => dispatch({ type: 'TOGGLE_HPF', channelId: selectedCh.id })}
                className={`px-1.5 py-0.5 rounded text-[9px] font-mono font-bold border cursor-pointer ${
                  selectedCh.hpfOn
                    ? 'bg-amber-500 border-amber-300 text-slate-950'
                    : 'bg-slate-800 border-slate-700 text-slate-400'
                }`}
              >
                HPF {selectedCh.hpfOn ? 'IN' : 'OUT'}
              </button>
              <span className="text-[9px] font-mono text-amber-300">
                {formatFreq(selectedCh.hpfHz)} Hz
              </span>
            </div>
            <input
              type="range"
              min={0}
              max={1000}
              step={5}
              value={freqToLog(selectedCh.hpfHz, 20, 2000)}
              aria-label="HPF Frequency"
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
            <div className="flex items-center justify-between gap-1">
              <span className="text-[9px] font-mono text-slate-400">Slope (dB/oct)</span>
              <div className="inline-flex rounded bg-slate-900 border border-slate-700 p-0.5">
                {HPF_SLOPES.map((slope) => (
                  <button
                    key={slope}
                    type="button"
                    aria-pressed={selectedCh.hpfSlopeDb === slope}
                    aria-label={`Set HPF slope to ${slope} dB per octave`}
                    onClick={() =>
                      dispatch({ type: 'SET_HPF_SLOPE', channelId: selectedCh.id, slopeDb: slope })
                    }
                    className={`px-1.5 py-0.5 rounded text-[9px] font-mono font-bold cursor-pointer ${
                      selectedCh.hpfSlopeDb === slope
                        ? 'bg-amber-400 text-slate-950'
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    {slope}
                  </button>
                ))}
              </div>
            </div>
          </div>
          )}
        </div>
        )}

        {showComp && (
        <div className="rounded-lg bg-[#0d121c] border border-slate-800 p-2 space-y-1.5">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-amber-400">
              Gate &amp; Comp
            </span>
            <div className="flex items-center gap-1">
              <button
                type="button"
                aria-pressed={selectedCh.gateOn}
                onClick={() => dispatch({ type: 'TOGGLE_GATE', channelId: selectedCh.id })}
                className={`px-1.5 py-0.5 rounded text-[9px] font-mono font-bold border cursor-pointer ${
                  selectedCh.gateOn
                    ? 'bg-emerald-500 border-emerald-300 text-slate-950'
                    : 'bg-slate-800 border-slate-700 text-slate-400'
                }`}
              >
                GATE
              </button>
              <button
                type="button"
                aria-pressed={selectedCh.compOn}
                onClick={() => dispatch({ type: 'TOGGLE_COMP', channelId: selectedCh.id })}
                className={`px-1.5 py-0.5 rounded text-[9px] font-mono font-bold border cursor-pointer ${
                  selectedCh.compOn
                    ? 'bg-amber-500 border-amber-300 text-slate-950'
                    : 'bg-slate-800 border-slate-700 text-slate-400'
                } ${guideRingClass(targetComp)}`}
              >
                COMP
                {targetComp && <GuideNextBadge />}
              </button>
            </div>
          </div>

          <div>
            <div className="flex justify-between text-[9px] font-mono gap-1">
              <span className="text-slate-400">Gate Thres</span>
              <span className="text-emerald-300 font-bold">
                {formatGateThresholdDual(selectedCh.gateThresholdDb)}
              </span>
            </div>
            <input
              type="range"
              min={-90}
              max={0}
              step={1}
              value={selectedCh.gateThresholdDb}
              aria-label="Gate Threshold"
              aria-valuetext={formatGateThresholdDual(selectedCh.gateThresholdDb)}
              onChange={(e) =>
                dispatch({
                  type: 'SET_GATE_THRESHOLD',
                  channelId: selectedCh.id,
                  thresholdDb: Number(e.target.value),
                })
              }
              className="w-full h-1.5 accent-emerald-400"
            />
          </div>

          <div
            className={`space-y-1 pt-1 border-t border-slate-800/80 ${
              targetComp ? 'rounded-md bg-cyan-500/10 ring-1 ring-cyan-300/60 p-1 -mx-1 border-t-transparent' : ''
            }`}
          >
            <div>
              <div className="flex justify-between text-[9px] font-mono gap-1">
                <span className="text-slate-400">Comp Thres</span>
                <span className="text-amber-300 font-bold">
                  {formatCompThresholdDual(selectedCh.compThresholdDb)}
                </span>
              </div>
              <input
                type="range"
                min={-46}
                max={18}
                step={1}
                value={selectedCh.compThresholdDb}
                aria-label="Compressor Threshold"
                aria-valuetext={formatCompThresholdDual(selectedCh.compThresholdDb)}
                onChange={(e) =>
                  dispatch({
                    type: 'SET_COMP_THRESHOLD',
                    channelId: selectedCh.id,
                    thresholdDb: Number(e.target.value),
                  })
                }
                className="w-full h-1.5 accent-amber-400"
              />
            </div>
            <div>
              <div className="flex justify-between text-[9px] font-mono">
                <span className="text-slate-400">Ratio</span>
                <span className="text-amber-300">{selectedCh.compRatio.toFixed(1)}:1</span>
              </div>
              <input
                type="range"
                min={1}
                max={20}
                step={0.5}
                value={selectedCh.compRatio}
                aria-label="Compressor Ratio"
                aria-valuetext={`${selectedCh.compRatio.toFixed(1)} to 1`}
                onChange={(e) =>
                  dispatch({
                    type: 'SET_COMP_RATIO',
                    channelId: selectedCh.id,
                    ratio: Number(e.target.value),
                  })
                }
                className="w-full h-1.5 accent-amber-400"
              />
            </div>
          </div>

          <div className="space-y-0.5">
            <div className="flex justify-between text-[9px] font-mono text-slate-400">
              <span>GR (Gain Reduction)</span>
              <span className="text-amber-300">-{selectedGrDb.toFixed(1)} dB</span>
            </div>
            <div className="h-1.5 rounded-full bg-[#06090f] border border-slate-800 overflow-hidden flex justify-end">
              <div
                className="h-full bg-amber-400 transition-all"
                style={{ width: `${Math.min(100, (selectedGrDb / 20) * 100)}%` }}
              />
            </div>
          </div>
        </div>
        )}

        {showExtras && (
        <div className="rounded-lg bg-[#0d121c] border border-slate-800 px-2 py-1.5 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <div
              className="w-6 h-6 rounded-full bg-gradient-to-br from-slate-600 to-slate-800 border border-slate-400/70 flex items-start justify-center pt-0.5 shrink-0"
              aria-hidden="true"
            >
              <span className="w-0.5 h-2 rounded-full bg-cyan-300" />
            </div>
            <div className="min-w-0">
              <div className="text-[9px] font-mono font-bold uppercase text-slate-300 flex items-center gap-1.5">
                <span>Pan</span>
                <span className="text-slate-500">L ·</span>
                <span className="text-cyan-300">C</span>
                <span className="text-slate-500">· R</span>
              </div>
              <div className="text-[8px] text-slate-400 leading-tight">
                Simulator focuses mono balance (Center)
              </div>
            </div>
          </div>
          <span className="px-1.5 py-0.5 rounded bg-slate-900 border border-slate-700 text-[8px] font-mono font-bold text-cyan-300 shrink-0">
            C
          </span>
        </div>
        )}
      </div>

      {showExtras && (
      <div
        className={`rounded-lg bg-[#0d121c] border p-2 space-y-1.5 transition-all ${
          tourOpen && activeTourZone === 8
            ? 'border-amber-400 ring-2 ring-amber-400 bg-amber-400/5'
            : 'border-slate-800'
        } ${targetSoftKeys ? `bg-cyan-500/5 border-transparent ${guideRingClass(true)}` : ''}`}
      >
        {targetSoftKeys && <GuideNextBadge />}
        <div className="flex items-center justify-between gap-1 text-[9px] font-mono uppercase tracking-wider text-slate-400 font-bold">
          <div className="flex items-center gap-1">
            <span>Soft 1–6</span>
            {tourOpen && (
              <TourHotspotBadge zone={8} activeZone={activeTourZone} onSelect={onSelectTourZone} />
            )}
          </div>
          <span className="inline-flex items-center gap-1 text-cyan-300">
            <Radio className="w-2.5 h-2.5" />
            {state.tapTempoBpm} BPM
          </span>
        </div>

        <div className="grid grid-cols-3 gap-1.5">
          {verticalSoftKeys.map((sk, idx) => {
            const posClass =
              idx === 0
                ? 'col-start-1 row-start-1'
                : idx === 1
                  ? 'col-start-1 row-start-2'
                  : 'col-start-1 row-start-3';
            return (
              <div key={sk.id} className={posClass}>
                {renderSoftKey(sk)}
              </div>
            );
          })}
          <div className="col-start-2 col-span-2 row-start-1 row-span-3 rounded-md border border-dashed border-slate-800/90 bg-[#080c14] p-2 flex flex-col justify-between text-[8px] font-mono text-slate-500">
            <div className="text-slate-400 font-bold uppercase tracking-wider">L-Shape Bank</div>
            <div className="leading-snug text-slate-400">
              SK1–3 stacked down left edge · SK4–6 across bottom row
            </div>
            <div className="text-cyan-300/90">SK7–8 → lower-right under GEQ</div>
          </div>
          {bottomSoftKeys.map((sk, idx) => {
            const posClass =
              idx === 0
                ? 'col-start-1 row-start-4'
                : idx === 1
                  ? 'col-start-2 row-start-4'
                  : 'col-start-3 row-start-4';
            return (
              <div key={sk.id} className={posClass}>
                {renderSoftKey(sk)}
              </div>
            );
          })}
        </div>
      </div>
      )}
    </div>
  );
}
