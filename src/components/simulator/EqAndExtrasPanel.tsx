import { useEffect, useState, type Dispatch } from 'react';
import { AlertTriangle, Headphones, SlidersHorizontal, Usb } from 'lucide-react';
import type { SQ5Action } from '../../state/sq5Reducer';
import type {
  MissionStepGuide,
  PEQBand,
  SQ5Channel,
  SQ5ConsoleState,
} from '../../types/domain';
import { GuideNextBadge, TourHotspotBadge } from './TourAndMissionBar';
import {
  MIX_BUTTONS,
  PEQ_COLORS,
  SCRIBBLE_COLORS,
  SQ5_BUTTON_CLASSES,
  formatFreq,
  freqToLog,
  guideRingClass,
  isGuideTarget,
  logToFreq,
  type TourZoneId,
} from './simulatorConfig';

const PEQ_BAND_ORDER: readonly PEQBand['label'][] = ['HF', 'HM', 'LM', 'LF'];

export interface EqAndExtrasPanelProps {
  state: SQ5ConsoleState;
  dispatch: Dispatch<SQ5Action>;
  selectedCh: SQ5Channel;
  tourOpen: boolean;
  activeTourZone: TourZoneId;
  onSelectTourZone: (zone: TourZoneId) => void;
  activeGuide: MissionStepGuide | null;
  initialBand?: PEQBand['label'];
}

export function EqAndExtrasPanel({
  state,
  dispatch,
  selectedCh,
  tourOpen,
  activeTourZone,
  onSelectTourZone,
  activeGuide,
  initialBand = 'HM',
}: EqAndExtrasPanelProps) {
  const [selectedBandLabel, setSelectedBandLabel] = useState<PEQBand['label']>(initialBand);
  const [geqNoteOpen, setGeqNoteOpen] = useState(false);

  useEffect(() => {
    setSelectedBandLabel(initialBand);
  }, [initialBand]);

  const fxMeta = MIX_BUTTONS.find((m) => m.id === 'FX1') ?? MIX_BUTTONS[4];
  const isFxActive = state.activeMix === 'FX1';
  const targetPeq = isGuideTarget(activeGuide, 'strip-peq', selectedCh.id);
  const targetFx1 = isGuideTarget(activeGuide, 'mix-fx1');
  const targetSoftKeys = isGuideTarget(activeGuide, 'softkeys');
  const isUsbOffline = selectedCh.source === 'USB' && state.usbMode !== 'USB-B';
  const hasActivePafl = state.channelOrder.some((id) => state.channels[id].pafl);

  const activeBand =
    selectedCh.peqBands.find((b) => b.label === selectedBandLabel) ?? selectedCh.peqBands[0];
  const softKeysRight = state.softKeys.filter((sk) => sk.id === 7 || sk.id === 8);

  return (
    <div
      className={`rounded-xl bg-[#131926] border p-2 flex flex-col sm:flex-row gap-2 transition-all ${
        isUsbOffline ? 'border-rose-400/60' : 'border-[#263042]'
      }`}
    >
      <div className="flex-1 min-w-0 flex flex-col justify-between gap-2">
        {isUsbOffline && (
          <div className="flex items-start gap-1.5 px-2 py-1 rounded-lg bg-rose-600/20 border border-rose-400/60 text-[9px] font-mono text-rose-200 leading-snug">
            <AlertTriangle className="w-3 h-3 shrink-0 mt-0.5 text-rose-300" />
            <div>
              <div className="font-bold">USB Offline (SQ-Drive)</div>
              <div className="text-[8px] text-rose-200/85">
                Ch {selectedCh.number} expects USB-B playback.
              </div>
            </div>
          </div>
        )}

        <div
          className={`rounded-lg bg-[#0d121c] border p-2 space-y-2 transition-all ${
            tourOpen && activeTourZone === 5
              ? 'border-amber-400 ring-2 ring-amber-400/80 shadow-[0_0_16px_rgba(251,191,36,0.2)]'
              : 'border-slate-800'
          } ${guideRingClass(targetPeq)}`}
        >
          {targetPeq && <GuideNextBadge position="inside-top-right" />}
          <div className="flex items-center justify-between gap-1">
            <div className="flex items-center gap-1.5 min-w-0">
              {tourOpen && (
                <TourHotspotBadge zone={5} activeZone={activeTourZone} onSelect={onSelectTourZone} />
              )}
              <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-sky-400">
                EQ
              </span>
              <span
                className={`px-1 py-0.5 rounded border text-[8px] font-mono font-black shrink-0 ${SCRIBBLE_COLORS[selectedCh.color]}`}
              >
                CH {selectedCh.number}
              </span>
            </div>
            <button
              type="button"
              aria-pressed={selectedCh.peqOn}
              onClick={() => dispatch({ type: 'TOGGLE_PEQ', channelId: selectedCh.id })}
              className={`px-1.5 py-0.5 rounded text-[9px] font-mono font-bold border cursor-pointer shrink-0 ${
                selectedCh.peqOn
                  ? 'bg-sky-500 border-sky-300 text-slate-950'
                  : 'bg-slate-800 border-slate-700 text-slate-400'
              }`}
            >
              {selectedCh.peqOn ? 'IN' : 'BYPASS'}
            </button>
          </div>

          <div
            role="tablist"
            aria-label="4-Band PEQ band selector"
            className="grid grid-cols-4 gap-1"
          >
            {PEQ_BAND_ORDER.map((label) => {
              const band = selectedCh.peqBands.find((b) => b.label === label);
              if (!band) return null;
              const isSelected = activeBand.label === label;
              const guideHighlightsBand =
                targetPeq && label === 'LM' && /\bLM\b/.test(activeGuide?.cueText ?? '') && !isSelected;
              return (
                <button
                  key={label}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => setSelectedBandLabel(label)}
                  className={`py-1 px-0.5 rounded border text-center transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-[#1a263b] border-sky-400 shadow-[0_0_8px_rgba(56,189,248,0.3)]'
                      : guideHighlightsBand
                        ? 'bg-cyan-500/15 border-cyan-300 ring-1 ring-cyan-300/90'
                        : 'bg-slate-900/80 border-slate-800 hover:border-slate-600'
                  }`}
                >
                  <div className="flex items-center justify-center gap-1">
                    <span
                      className="w-1.5 h-1.5 rounded-full shrink-0"
                      style={{ backgroundColor: PEQ_COLORS[label] }}
                    />
                    <span className="text-[9px] font-mono font-black text-slate-100">{label}</span>
                  </div>
                  <div className="text-[8px] font-mono text-sky-300 leading-tight">
                    {band.gainDb > 0 ? `+${band.gainDb.toFixed(1)}` : band.gainDb.toFixed(1)}
                  </div>
                  <div className="text-[7px] font-mono text-slate-400 leading-tight">
                    {formatFreq(band.freqHz)}
                  </div>
                </button>
              );
            })}
          </div>

          {activeBand && (
            <div className="space-y-1.5 pt-1 border-t border-slate-800/80">
              <div className="flex items-center justify-between text-[9px] font-mono">
                <span className="font-bold" style={{ color: PEQ_COLORS[activeBand.label] }}>
                  {activeBand.label} Band Controls
                </span>
                <span className="text-slate-400">
                  {formatFreq(activeBand.freqHz)} Hz · Q {activeBand.q.toFixed(1)}
                </span>
              </div>

              <div>
                <div className="flex justify-between text-[9px] font-mono">
                  <span className="text-slate-400">Gain</span>
                  <span className="text-sky-300 font-bold">
                    {activeBand.gainDb > 0
                      ? `+${activeBand.gainDb.toFixed(1)}`
                      : activeBand.gainDb.toFixed(1)}{' '}
                    dB
                  </span>
                </div>
                <input
                  type="range"
                  min={-15}
                  max={15}
                  step={0.5}
                  value={activeBand.gainDb}
                  aria-label={`${activeBand.label} PEQ Gain`}
                  aria-valuetext={`${activeBand.gainDb.toFixed(1)} dB`}
                  onChange={(e) =>
                    dispatch({
                      type: 'SET_PEQ_BAND',
                      channelId: selectedCh.id,
                      bandLabel: activeBand.label,
                      patch: { gainDb: Number(e.target.value) },
                    })
                  }
                  className="w-full h-1.5 accent-sky-400"
                />
              </div>

              <div>
                <div className="flex justify-between text-[9px] font-mono">
                  <span className="text-slate-400">Freq</span>
                  <span className="text-cyan-200">{formatFreq(activeBand.freqHz)} Hz</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={1000}
                  step={5}
                  value={freqToLog(activeBand.freqHz, 20, 20000)}
                  aria-label={`${activeBand.label} PEQ Frequency`}
                  aria-valuetext={`${activeBand.freqHz} Hz`}
                  onChange={(e) =>
                    dispatch({
                      type: 'SET_PEQ_BAND',
                      channelId: selectedCh.id,
                      bandLabel: activeBand.label,
                      patch: { freqHz: logToFreq(Number(e.target.value), 20, 20000) },
                    })
                  }
                  className="w-full h-1.5 accent-cyan-400"
                />
              </div>

              <div>
                <div className="flex justify-between text-[9px] font-mono">
                  <span className="text-slate-400">Width / Q</span>
                  <span className="text-emerald-200">{activeBand.q.toFixed(1)}</span>
                </div>
                <input
                  type="range"
                  min={0.3}
                  max={10}
                  step={0.1}
                  value={activeBand.q}
                  aria-label={`${activeBand.label} PEQ Width Q`}
                  aria-valuetext={`Q ${activeBand.q.toFixed(1)}`}
                  onChange={(e) =>
                    dispatch({
                      type: 'SET_PEQ_BAND',
                      channelId: selectedCh.id,
                      bandLabel: activeBand.label,
                      patch: { q: Number(e.target.value) },
                    })
                  }
                  className="w-full h-1.5 accent-emerald-400"
                />
              </div>
            </div>
          )}

          <div className="pt-1.5 border-t border-slate-800/80 space-y-1">
            <button
              type="button"
              onClick={() => setGeqNoteOpen((prev) => !prev)}
              aria-expanded={geqNoteOpen}
              title="Hardware reference: on the real SQ-5, GEQ Fader Flip puts the 28-band Graphic EQ onto the physical faders."
              className="w-full px-2 py-1.5 rounded-md bg-slate-900/90 border border-slate-700/90 hover:border-slate-500 flex items-center justify-between gap-1 text-[9px] font-mono text-slate-200 cursor-pointer"
            >
              <span className="inline-flex items-center gap-1 font-bold">
                <SlidersHorizontal className="w-3 h-3 text-emerald-400" />
                GEQ Fader Flip
              </span>
              <span className="inline-flex items-center gap-1.5 text-[8px] text-slate-400">
                <span className="inline-flex items-center gap-0.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-rose-900 border border-rose-700/70" />
                  Pk
                </span>
                <span className="inline-flex items-center gap-0.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500/40 border border-emerald-400/60" />
                  In
                </span>
              </span>
            </button>
            {geqNoteOpen && (
              <div className="text-[8px] font-mono text-slate-400 bg-[#080c14] border border-slate-800 rounded px-1.5 py-1 leading-snug">
                Reference indicator: flips 28-band room Graphic EQ onto faders on the physical SQ-5.
              </div>
            )}
          </div>
        </div>

        <div
          className={`rounded-lg bg-[#0d121c] border p-2 space-y-1.5 transition-all ${
            tourOpen && activeTourZone === 8
              ? 'border-amber-400 ring-2 ring-amber-400 bg-amber-400/5'
              : 'border-slate-800'
          } ${targetSoftKeys ? `bg-cyan-500/5 border-transparent ${guideRingClass(true)}` : ''}`}
        >
          {targetSoftKeys && <GuideNextBadge />}
          <div className="flex items-center justify-between text-[9px] font-mono uppercase tracking-wider text-slate-400 font-bold">
            <span>Soft 7–8</span>
            {tourOpen && (
              <TourHotspotBadge zone={8} activeZone={activeTourZone} onSelect={onSelectTourZone} />
            )}
          </div>
          <div className="grid grid-cols-2 gap-1.5">
            {softKeysRight.map((sk) => {
              const isMute = sk.action.startsWith('mute-group-');
              const activeStyle = isMute
                ? 'bg-rose-600 border-rose-400 text-white shadow-[0_0_10px_rgba(239,68,68,0.5)]'
                : 'bg-cyan-500 border-cyan-300 text-slate-950 shadow-[0_0_10px_rgba(6,182,212,0.45)]';
              return (
                <button
                  key={sk.id}
                  type="button"
                  aria-pressed={sk.active}
                  aria-label={`SoftKey ${sk.id}: ${sk.label}`}
                  title={
                    sk.id === 7
                      ? 'Simulator / Companion shortcut (cycles Scenes 1→2→3→1); native SQ-5 Scene Next cannot skip Scene 4'
                      : undefined
                  }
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
                        sk.active ? 'bg-white' : 'bg-slate-600'
                      }`}
                    />
                  </div>
                  <div className="text-[9px] font-bold leading-tight mt-0.5 truncate">{sk.label}</div>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <div
        className={`sm:w-[60px] shrink-0 rounded-lg bg-[#0d121c] border border-slate-800 p-1.5 flex sm:flex-col items-center justify-between gap-2 ${
          tourOpen && activeTourZone === 7 ? 'ring-2 ring-amber-400 bg-amber-400/5' : ''
        }`}
      >
        <div className="flex sm:flex-col items-center gap-2 sm:gap-2.5">
          <div
            className="flex flex-col items-center gap-0.5 text-center"
            title="Front top-right 3.5mm stereo TRS input (ST3 in)"
          >
            <span className="w-5 h-5 rounded-full bg-slate-950 border-2 border-slate-600 flex items-center justify-center">
              <span className="w-2 h-2 rounded-full bg-slate-800" />
            </span>
            <span className="text-[7px] font-mono font-bold uppercase text-slate-400 leading-tight">
              ST3 in
            </span>
          </div>

          <div
            className="flex flex-col items-center gap-0.5 text-center"
            title={
              state.sqDriveRecording
                ? 'USB-A SQ-Drive is recording'
                : 'Front top-right USB-A SQ-Drive port'
            }
          >
            <div className="relative px-1 py-1 rounded bg-slate-950 border border-slate-700 flex items-center justify-center">
              <Usb className="w-3.5 h-3.5 text-slate-300" />
              <span
                className={`absolute -top-1 -right-1 w-2 h-2 rounded-full border border-slate-950 ${
                  state.sqDriveRecording
                    ? 'bg-rose-500 animate-pulse motion-reduce:animate-none shadow-[0_0_6px_rgba(244,63,94,0.9)]'
                    : 'bg-slate-700'
                }`}
              />
            </div>
            <span className="text-[7px] font-mono font-bold uppercase text-slate-400 leading-tight">
              USB-A
            </span>
            {state.sqDriveRecording && (
              <span className="text-[7px] font-mono font-black text-rose-400 leading-none">REC</span>
            )}
          </div>

          <div
            className="flex flex-col items-center gap-0.5 text-center"
            title={
              hasActivePafl
                ? 'Phones 1/4" output — monitoring active PAFL'
                : 'Phones 1/4" output — monitoring Main LR'
            }
          >
            <span
              className={`w-6 h-6 rounded-full bg-slate-950 border-2 flex items-center justify-center ${
                hasActivePafl
                  ? 'border-amber-400 shadow-[0_0_8px_rgba(251,191,36,0.5)]'
                  : 'border-slate-600'
              }`}
            >
              <Headphones
                className={`w-3 h-3 ${hasActivePafl ? 'text-amber-300' : 'text-slate-400'}`}
              />
            </span>
            <span className="text-[7px] font-mono font-bold uppercase text-slate-400 leading-tight">
              Phones
            </span>
          </div>
        </div>

        <div className="flex sm:flex-col items-center gap-1 sm:w-full">
          {tourOpen && (
            <TourHotspotBadge zone={7} activeZone={activeTourZone} onSelect={onSelectTourZone} />
          )}
          <span className="hidden sm:block text-[7px] font-mono uppercase text-slate-500 tracking-wider">
            FX 1–4
          </span>
          <button
            type="button"
            aria-pressed={isFxActive}
            title={fxMeta.description}
            onClick={() => dispatch({ type: 'SET_MIX', mix: 'FX1' })}
            className={`w-12 sm:w-full py-2 sm:py-3.5 px-1 rounded-md border flex flex-col items-center justify-center gap-0.5 transition-all cursor-pointer ${
              isFxActive ? fxMeta.activeClass : fxMeta.idleClass
            } ${guideRingClass(targetFx1)}`}
          >
            <span className="text-[10px] font-mono font-black leading-none">{fxMeta.label}</span>
            <span className="text-[7px] font-semibold opacity-90 leading-none">{fxMeta.sub}</span>
            {targetFx1 && <GuideNextBadge />}
          </button>
        </div>
      </div>
    </div>
  );
}
