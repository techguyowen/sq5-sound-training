import { useCallback, useMemo, useState } from 'react';
import { ChevronDown, ChevronUp, Headphones, RotateCcw } from 'lucide-react';
import type { PEQBand, SQ5Channel, SQ5HpfSlopeDb } from '../../types/domain';
import { PEQCurveSvg } from '../simulator/PEQCurveSvg';
import { formatFreq, HPF_SLOPES, PEQ_COLORS } from '../simulator/simulatorConfig';
import { AudioEarLab } from './AudioEarLab';

interface EqPreset {
  id: 'flat' | 'pastor' | 'vocal-mud' | 'acoustic';
  label: string;
  channelName: string;
  note: string;
  hpfOn: boolean;
  hpfHz: number;
  hpfSlopeDb: SQ5HpfSlopeDb;
  peqOn: boolean;
  bands: PEQBand[];
}

const BAND_ORDER: readonly PEQBand['label'][] = ['HF', 'HM', 'LM', 'LF'];

const FLAT_BANDS: PEQBand[] = [
  { label: 'LF', freqHz: 100, gainDb: 0, q: 1.2 },
  { label: 'LM', freqHz: 400, gainDb: 0, q: 1.5 },
  { label: 'HM', freqHz: 2500, gainDb: 0, q: 1.5 },
  { label: 'HF', freqHz: 8000, gainDb: 0, q: 1.0 },
];

const SUNDAY_PRESETS: readonly EqPreset[] = [
  {
    id: 'flat',
    label: 'Flat',
    channelName: 'PEQ Preview',
    note: 'All 4 bands at 0 dB with HPF off — a clean starting point.',
    hpfOn: false,
    hpfHz: 80,
    hpfSlopeDb: 12,
    peqOn: true,
    bands: FLAT_BANDS.map((b) => ({ ...b })),
  },
  {
    id: 'pastor',
    label: 'Pastor Speech',
    channelName: 'Ch 1 · Pastor',
    note: 'HPF 110 Hz cuts stand rumble; -3.5 dB at 280 Hz removes chesty boom; gentle +2 dB at 3.2 kHz adds clarity.',
    hpfOn: true,
    hpfHz: 110,
    hpfSlopeDb: 18,
    peqOn: true,
    bands: [
      { label: 'LF', freqHz: 130, gainDb: -1.5, q: 1.0 },
      { label: 'LM', freqHz: 280, gainDb: -3.5, q: 2.0 },
      { label: 'HM', freqHz: 3200, gainDb: 2.0, q: 1.4 },
      { label: 'HF', freqHz: 9000, gainDb: -1.0, q: 1.2 },
    ],
  },
  {
    id: 'vocal-mud',
    label: 'Cut Vocal Mud',
    channelName: 'Ch 3 · Lead Vox',
    note: 'HPF 120 Hz + wide -4 dB dip at 320 Hz clears boxiness so lyrics sit cleanly over the band.',
    hpfOn: true,
    hpfHz: 120,
    hpfSlopeDb: 18,
    peqOn: true,
    bands: [
      { label: 'LF', freqHz: 120, gainDb: -1.0, q: 1.0 },
      { label: 'LM', freqHz: 320, gainDb: -4.0, q: 1.8 },
      { label: 'HM', freqHz: 2800, gainDb: 1.5, q: 1.3 },
      { label: 'HF', freqHz: 10000, gainDb: 2.0, q: 0.9 },
    ],
  },
  {
    id: 'acoustic',
    label: 'Acoustic Guitar',
    channelName: 'Ch 7 · Acoustic',
    note: 'HPF 100 Hz leaves room for bass; -3 dB at 250 Hz tames body boom; +2.5 dB air at 8 kHz brings out pick sparkle.',
    hpfOn: true,
    hpfHz: 100,
    hpfSlopeDb: 12,
    peqOn: true,
    bands: [
      { label: 'LF', freqHz: 110, gainDb: -1.0, q: 1.1 },
      { label: 'LM', freqHz: 250, gainDb: -3.0, q: 1.7 },
      { label: 'HM', freqHz: 1800, gainDb: -1.5, q: 2.2 },
      { label: 'HF', freqHz: 8000, gainDb: 2.5, q: 0.9 },
    ],
  },
];

const LOG_MIN_FREQ = Math.log10(20);
const LOG_MAX_FREQ = Math.log10(20000);
const LOG_MIN_HPF = Math.log10(20);
const LOG_MAX_HPF = Math.log10(2000);

function roundFreq(raw: number): number {
  if (raw < 200) return Math.round(raw / 5) * 5;
  if (raw < 1000) return Math.round(raw / 10) * 10;
  if (raw < 5000) return Math.round(raw / 50) * 50;
  return Math.round(raw / 100) * 100;
}

function freqToSlider(hz: number, minLog: number, maxLog: number): number {
  const clamped = Math.max(Math.pow(10, minLog), Math.min(Math.pow(10, maxLog), hz));
  return Math.round(((Math.log10(clamped) - minLog) / (maxLog - minLog)) * 1000);
}

function sliderToFreq(value: number, minLog: number, maxLog: number): number {
  const norm = Math.max(0, Math.min(1, value / 1000));
  return roundFreq(Math.pow(10, minLog + norm * (maxLog - minLog)));
}

function formatGain(db: number): string {
  const rounded = db.toFixed(1);
  return db > 0 ? `+${rounded} dB` : `${rounded} dB`;
}

function buildPreviewChannel(
  name: string,
  hpfOn: boolean,
  hpfHz: number,
  hpfSlopeDb: SQ5HpfSlopeDb,
  peqOn: boolean,
  peqBands: PEQBand[],
): SQ5Channel {
  return {
    id: 'sq5-eq-preview',
    number: 1,
    name,
    color: 'cyan',
    source: 'SLink',
    socket: 1,
    gainDb: 28,
    pad20db: false,
    phantom48v: false,
    polarityInvert: false,
    delayMs: 0,
    ammAssigned: false,
    assignedToLR: true,
    hpfOn,
    hpfHz,
    hpfSlopeDb,
    gateOn: false,
    gateThresholdDb: -50,
    compOn: false,
    compThresholdDb: -6,
    compRatio: 3,
    peqOn,
    peqBands,
    muted: false,
    pafl: false,
    faderDb: 0,
    sends: { Aux1: -60, Aux2: -60, Aux3: -60, FX1: -60 },
    sendPreFader: { Aux1: true, Aux2: true, Aux3: true, FX1: false },
    dca: null,
    muteGroup: null,
    ganged: false,
    stereoLinked: false,
    nominalInputDb: -18,
  };
}

export function SQ5EqPreview() {
  const initialPreset = SUNDAY_PRESETS[1];
  const [activePresetId, setActivePresetId] = useState<EqPreset['id'] | 'custom'>(initialPreset.id);
  const [channelName, setChannelName] = useState(initialPreset.channelName);
  const [hpfOn, setHpfOn] = useState(initialPreset.hpfOn);
  const [hpfHz, setHpfHz] = useState(initialPreset.hpfHz);
  const [hpfSlopeDb, setHpfSlopeDb] = useState<SQ5HpfSlopeDb>(initialPreset.hpfSlopeDb);
  const [peqOn, setPeqOn] = useState(initialPreset.peqOn);
  const [bands, setBands] = useState<PEQBand[]>(() => initialPreset.bands.map((b) => ({ ...b })));
  const [selectedBandLabel, setSelectedBandLabel] = useState<PEQBand['label']>('LM');
  const [earLabOpen, setEarLabOpen] = useState(false);

  const channel = useMemo(
    () => buildPreviewChannel(channelName, hpfOn, hpfHz, hpfSlopeDb, peqOn, bands),
    [channelName, hpfOn, hpfHz, hpfSlopeDb, peqOn, bands],
  );

  const selectedBand = useMemo(
    () => bands.find((b) => b.label === selectedBandLabel) ?? bands[1],
    [bands, selectedBandLabel],
  );

  const activePreset = useMemo(
    () => SUNDAY_PRESETS.find((p) => p.id === activePresetId) ?? null,
    [activePresetId],
  );

  const handleBandChange = useCallback((bandLabel: PEQBand['label'], patch: Partial<PEQBand>) => {
    setSelectedBandLabel(bandLabel);
    setActivePresetId('custom');
    setBands((prev) =>
      prev.map((band) => (band.label === bandLabel ? { ...band, ...patch } : band)),
    );
  }, []);

  const handleSelectPreset = (preset: EqPreset) => {
    setActivePresetId(preset.id);
    setChannelName(preset.channelName);
    setHpfOn(preset.hpfOn);
    setHpfHz(preset.hpfHz);
    setHpfSlopeDb(preset.hpfSlopeDb);
    setPeqOn(preset.peqOn);
    setBands(preset.bands.map((b) => ({ ...b })));
  };

  const handleResetBand = () => {
    const flat = FLAT_BANDS.find((b) => b.label === selectedBandLabel);
    if (!flat) return;
    setActivePresetId('custom');
    setBands((prev) =>
      prev.map((band) => (band.label === selectedBandLabel ? { ...flat } : band)),
    );
  };

  const selectedColor = PEQ_COLORS[selectedBand.label];

  return (
    <div className="space-y-3">
      {/* Dark SQ-5 console bezel */}
      <div className="rounded-xl border border-[#283244] bg-[#0b1018] p-3 sm:p-4 text-slate-100 shadow-lg">
        {/* Top console header + Sunday presets */}
        <div className="flex flex-wrap items-center justify-between gap-2 pb-3 mb-3 border-b border-slate-800/90">
          <div className="flex items-center gap-2 min-w-0">
            <span className="inline-flex h-2 w-2 rounded-full bg-cyan-400 shadow-[0_0_8px_rgba(34,211,238,0.85)]" />
            <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-cyan-300">
              SQ-5 · Processing &gt; PEQ
            </span>
            <span className="hidden sm:inline-block rounded bg-slate-800/90 border border-slate-700/80 px-1.5 py-0.5 text-[10px] font-mono text-slate-300">
              {channelName}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {SUNDAY_PRESETS.map((preset) => {
              const isActive = activePresetId === preset.id;
              return (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => handleSelectPreset(preset)}
                  className={`px-2 py-1 rounded-md text-[11px] font-medium border transition-colors ${
                    isActive
                      ? 'bg-cyan-500/20 border-cyan-400/80 text-cyan-200'
                      : 'bg-slate-900/90 border-slate-700/80 text-slate-300 hover:border-slate-500 hover:text-white'
                  }`}
                >
                  {preset.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Main split: Touchscreen graph (left) + Physical SQ-5 EQ panel (right) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-3.5 items-stretch">
          {/* Touchscreen PEQ curve area */}
          <div className="lg:col-span-7 flex flex-col gap-2">
            <div className="rounded-lg border border-slate-800 bg-[#05080f] p-2">
              <div className="flex items-center justify-between gap-2 px-1 pb-1.5 text-[10px] font-mono">
                <span className="text-slate-400">
                  {peqOn ? '4-BAND PARAMETRIC EQ ACTIVE' : 'PEQ BYPASSED (FLAT)'}
                </span>
                <span className="text-amber-300/90">
                  {hpfOn ? `HPF ${formatFreq(hpfHz)} Hz · ${hpfSlopeDb} dB/oct` : 'HPF OFF'}
                </span>
              </div>
              <PEQCurveSvg channel={channel} onBandChange={handleBandChange} heightClass="h-44" />
            </div>

            {/* Preset note or custom readout */}
            <div className="rounded-lg border border-slate-800/80 bg-slate-900/60 px-3 py-2 text-[11px] leading-relaxed text-slate-300">
              {activePreset ? (
                <>
                  <span className="font-semibold text-cyan-300">{activePreset.label}: </span>
                  {activePreset.note}
                </>
              ) : (
                <>
                  <span className="font-semibold text-cyan-300">Custom curve: </span>
                  Editing <span className="font-mono text-white">{selectedBand.label}</span> at{' '}
                  <span className="font-mono text-white">{formatFreq(selectedBand.freqHz)} Hz</span>{' '}
                  ({formatGain(selectedBand.gainDb)}, Q {selectedBand.q.toFixed(1)}).
                </>
              )}
            </div>
          </div>

          {/* Physical SQ-5 right-side EQ controls */}
          <div className="lg:col-span-5 rounded-lg border border-slate-800 bg-[#101620] p-3 flex flex-col justify-between gap-3">
            {/* Band selector keys (HF, HM, LM, LF) + In toggle */}
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-slate-400">
                  EQ Section
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setActivePresetId('custom');
                    setPeqOn((v) => !v);
                  }}
                  aria-pressed={peqOn}
                  className={`px-2.5 py-1 rounded text-[11px] font-mono font-bold uppercase border transition-colors ${
                    peqOn
                      ? 'bg-emerald-500/20 border-emerald-400 text-emerald-200 shadow-[0_0_8px_rgba(16,185,129,0.28)]'
                      : 'bg-slate-800/90 border-slate-700 text-slate-400 hover:text-slate-200'
                  }`}
                >
                  In {peqOn ? 'ON' : 'OFF'}
                </button>
              </div>

              <div className="grid grid-cols-4 gap-1.5">
                {BAND_ORDER.map((label) => {
                  const band = bands.find((b) => b.label === label)!;
                  const isSelected = selectedBandLabel === label;
                  const color = PEQ_COLORS[label];
                  return (
                    <button
                      key={label}
                      type="button"
                      onClick={() => setSelectedBandLabel(label)}
                      className={`rounded-md border px-1.5 py-1.5 text-center transition-all ${
                        isSelected
                          ? 'bg-slate-800 text-white shadow-sm'
                          : 'bg-slate-900/70 border-slate-800 text-slate-400 hover:border-slate-600 hover:text-slate-200'
                      }`}
                      style={isSelected ? { borderColor: color } : undefined}
                    >
                      <div className="flex items-center justify-center gap-1 text-[11px] font-mono font-bold">
                        <span
                          className="h-2 w-2 rounded-full shrink-0"
                          style={{ backgroundColor: color }}
                        />
                        {label}
                      </div>
                      <div className="text-[9px] font-mono text-slate-300 mt-0.5 leading-tight">
                        {formatFreq(band.freqHz)}
                      </div>
                      <div
                        className="text-[9px] font-mono leading-tight"
                        style={{ color: band.gainDb === 0 ? '#94a3b8' : color }}
                      >
                        {band.gainDb > 0 ? `+${band.gainDb.toFixed(1)}` : band.gainDb.toFixed(1)}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 3 rotary-style sliders: Width (Q), Freq, Gain */}
            <div className="space-y-2.5 rounded-lg border border-slate-800/90 bg-slate-950/50 p-2.5">
              <div className="flex items-center justify-between gap-2 text-[10px] font-mono">
                <span className="font-bold uppercase tracking-wider" style={{ color: selectedColor }}>
                  {selectedBand.label} Knobs
                </span>
                <button
                  type="button"
                  onClick={handleResetBand}
                  className="inline-flex items-center gap-1 rounded border border-slate-700 bg-slate-900 px-1.5 py-0.5 text-[10px] text-slate-300 hover:border-slate-500 hover:text-white transition-colors"
                >
                  <RotateCcw className="w-2.5 h-2.5" />
                  Reset Band
                </button>
              </div>

              {/* Width (Q) */}
              <div className="space-y-1">
                <div className="flex items-center justify-between text-[11px] font-mono">
                  <span className="text-slate-300">Width (Q)</span>
                  <span className="text-cyan-300 font-semibold">{selectedBand.q.toFixed(1)}</span>
                </div>
                <input
                  type="range"
                  min={0.3}
                  max={10}
                  step={0.1}
                  value={selectedBand.q}
                  aria-label={`${selectedBand.label} Width Q`}
                  onChange={(e) => handleBandChange(selectedBand.label, { q: Number(e.target.value) })}
                  className="w-full h-1.5 accent-cyan-400 cursor-pointer"
                />
              </div>

              {/* Freq (log) */}
              <div className="space-y-1">
                <div className="flex items-center justify-between text-[11px] font-mono">
                  <span className="text-slate-300">Freq</span>
                  <span className="text-cyan-300 font-semibold">
                    {formatFreq(selectedBand.freqHz)} Hz
                  </span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={1000}
                  step={1}
                  value={freqToSlider(selectedBand.freqHz, LOG_MIN_FREQ, LOG_MAX_FREQ)}
                  aria-label={`${selectedBand.label} Frequency`}
                  onChange={(e) =>
                    handleBandChange(selectedBand.label, {
                      freqHz: sliderToFreq(Number(e.target.value), LOG_MIN_FREQ, LOG_MAX_FREQ),
                    })
                  }
                  className="w-full h-1.5 accent-cyan-400 cursor-pointer"
                />
              </div>

              {/* Gain */}
              <div className="space-y-1">
                <div className="flex items-center justify-between text-[11px] font-mono">
                  <span className="text-slate-300">Gain</span>
                  <span
                    className="font-semibold"
                    style={{ color: selectedBand.gainDb === 0 ? '#94a3b8' : selectedColor }}
                  >
                    {formatGain(selectedBand.gainDb)}
                  </span>
                </div>
                <input
                  type="range"
                  min={-15}
                  max={15}
                  step={0.5}
                  value={selectedBand.gainDb}
                  aria-label={`${selectedBand.label} Gain in dB`}
                  onChange={(e) =>
                    handleBandChange(selectedBand.label, { gainDb: Number(e.target.value) })
                  }
                  className="w-full h-1.5 accent-cyan-400 cursor-pointer"
                />
              </div>

              <div className="text-[9px] font-mono text-slate-400 text-right">
                On the desk: hold Reset + tap band
              </div>
            </div>

            {/* HPF block */}
            <div className="rounded-lg border border-slate-800/90 bg-slate-950/50 p-2.5 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setActivePresetId('custom');
                      setHpfOn((v) => !v);
                    }}
                    aria-pressed={hpfOn}
                    className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold uppercase border transition-colors ${
                      hpfOn
                        ? 'bg-amber-500/20 border-amber-400 text-amber-200'
                        : 'bg-slate-800/90 border-slate-700 text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    HPF In
                  </button>
                  <span className="text-[11px] font-mono text-amber-300 font-semibold">
                    {formatFreq(hpfHz)} Hz
                  </span>
                </div>

                <div className="flex items-center gap-1" role="group" aria-label="HPF slope">
                  {HPF_SLOPES.map((slope) => (
                    <button
                      key={slope}
                      type="button"
                      onClick={() => {
                        setActivePresetId('custom');
                        setHpfSlopeDb(slope);
                      }}
                      className={`px-1.5 py-0.5 rounded text-[9px] font-mono border transition-colors ${
                        hpfSlopeDb === slope
                          ? 'bg-amber-500/20 border-amber-400/80 text-amber-200'
                          : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      {slope}
                    </button>
                  ))}
                  <span className="text-[9px] font-mono text-slate-400 ml-0.5">dB/oct</span>
                </div>
              </div>

              <input
                type="range"
                min={0}
                max={1000}
                step={1}
                value={freqToSlider(hpfHz, LOG_MIN_HPF, LOG_MAX_HPF)}
                aria-label="HPF Frequency"
                onChange={(e) => {
                  setActivePresetId('custom');
                  setHpfHz(sliderToFreq(Number(e.target.value), LOG_MIN_HPF, LOG_MAX_HPF));
                }}
                className="w-full h-1.5 accent-amber-400 cursor-pointer"
              />
            </div>
          </div>
        </div>

        {/* Physical key helper bar */}
        <div className="mt-3 pt-2.5 border-t border-slate-800/80 flex flex-wrap items-center justify-between gap-2 text-[10px] font-mono text-slate-400">
          <span>
            Physical path:{' '}
            <span className="text-cyan-300">
              Sel → Processing → PEQ → tap yellow knob + turn Touch &amp; Turn
            </span>
          </span>
          <span className="text-slate-500">HPF slope: 12 / 18 / 24 dB/oct</span>
        </div>
      </div>

      {/* Collapsible Ear Lab drawer (closed by default) */}
      <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] overflow-hidden">
        <button
          type="button"
          onClick={() => setEarLabOpen((open) => !open)}
          aria-expanded={earLabOpen}
          className="w-full flex items-center justify-between gap-3 px-4 py-2.5 text-left hover:bg-[var(--bg-elevated)] transition-colors"
        >
          <span className="flex items-center gap-2 text-xs font-semibold text-[var(--text-primary)]">
            <Headphones className="w-4 h-4 text-[var(--accent-cyan)] shrink-0" />
            Listen with Ear Lab
            <span className="font-normal text-[var(--text-muted)]">
              — optional audio ear training for EQ cuts &amp; HPF
            </span>
          </span>
          {earLabOpen ? (
            <ChevronUp className="w-4 h-4 text-[var(--text-muted)] shrink-0" />
          ) : (
            <ChevronDown className="w-4 h-4 text-[var(--text-muted)] shrink-0" />
          )}
        </button>

        {earLabOpen && (
          <div className="border-t border-[var(--border-subtle)] p-3 sm:p-4 bg-[var(--bg-elevated)]/40">
            <AudioEarLab />
          </div>
        )}
      </div>
    </div>
  );
}
