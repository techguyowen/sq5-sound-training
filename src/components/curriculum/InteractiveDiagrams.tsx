import { useCallback, useMemo, useState } from 'react';
import type { DiagramKind, PEQBand, SQ5Channel, SQ5HpfSlopeDb } from '../../types/domain';
import { PEQCurveSvg } from '../simulator/PEQCurveSvg';
import { formatFreq } from '../simulator/simulatorConfig';
import { AudioEarLab } from './AudioEarLab';
import {
  AmmGainSharingDiagram,
  BusDcaMapDiagram,
  DbMeterRulerDiagram,
  PolarPatternsDiagram,
  SceneProtectionDiagram,
  SlinkTopologyDiagram,
  TroubleshootingTreeDiagram,
} from './ConceptDiagrams';
import {
  BroadcastChainDiagram,
  FxRackBudgetDiagram,
  LayerStripMapDiagram,
  SoundcheckTimelineDiagram,
  TimeAlignmentDiagram,
  VscSwitchDiagram,
  WorkflowSpeedDiagram,
} from './ConceptDiagramsAdvanced';
import {
  ChannelStripAnatomyDiagram,
  GainStageLadderDiagram,
  InlineSectionVisual,
  PanicResetFlowDiagram,
  PlatformTranslatorMapDiagram,
  PowerCommissionFlowDiagram,
  SermonMediaHandoffDiagram,
} from './ConceptDiagramsExtra';
import { CablesPlugsDiagram, SendsOnFadersDiagram, SQ5PanelsDiagram } from './HardwareDiagrams';
import {
  MixingStationChannelDiagram,
  MixingStationConnectDiagram,
  MixingStationDcaDiagram,
  MixingStationLayerEditorDiagram,
  MixingStationTabletDiagram,
} from './MixingStationDiagrams';
import { SQ5EqPreview } from './SQ5EqPreview';

export { InlineSectionVisual };

interface InteractiveDiagramsProps {
  kind: DiagramKind;
  simple?: boolean;
}

interface SignalStage {
  id: string;
  label: string;
  short: string;
  group: 'input' | 'dynamics' | 'tone' | 'mix';
  tapPoint?: string;
  description: string;
  sq5Where: string;
  sundayTip: string;
}

const SIGNAL_STAGES: SignalStage[] = [
  {
    id: 'socket',
    label: 'Input Socket',
    short: 'I/O Socket',
    group: 'input',
    description: 'Physical XLR or TRS connection on the Local rear panel, SLink stagebox (DX168/AR2412), or USB-B multitrack return.',
    sq5Where: 'I/O Screen → Inputs → Local / SLink / USB',
    sundayTip: 'If a channel is dead, verify the I/O patch first — especially after Virtual Soundcheck on USB.',
  },
  {
    id: 'preamp',
    label: 'Preamp',
    short: 'Preamp +48V',
    group: 'input',
    tapPoint: 'Post-Preamp Tap → ME-1 Personal Mixers & USB Multitrack',
    description: 'Boosts mic-level signal to healthy internal operating level (around -18 dBFS / 0 dB on SQ meters) and supplies +48V phantom power for condensers and active DIs.',
    sq5Where: 'Processing → Preamp (or top-left Gain rotary encoder)',
    sundayTip: 'Changing preamp gain affects everything downstream, including ME-1s, IEMs, and the livestream. Set gain cleanly during soundcheck and avoid big moves mid-service.',
  },
  {
    id: 'hpf',
    label: 'HPF',
    short: 'HPF',
    group: 'tone',
    description: 'High-Pass Filter (12/18/24 dB/oct) rolls off sub-low rumble, HVAC hum, footstep thumps, and stage rumble below the cutoff frequency.',
    sq5Where: 'Processing → HPF (or dedicated HPF In + Freq knobs)',
    sundayTip: 'Engage HPF on every vocal (100–120 Hz) and acoustic instrument (80–100 Hz). Leave it off or very low (30–40 Hz) on Kick and Bass.',
  },
  {
    id: 'gate',
    label: 'Gate',
    short: 'Gate',
    group: 'dynamics',
    description: 'Mutes or attenuates the channel when signal drops below the threshold, keeping drum bleed and stage noise out of open mics.',
    sq5Where: 'Processing → Gate',
    sundayTip: 'Great on kick and toms. Avoid aggressive gating on the pastor or worship vocals — clipped word endings sound unnatural.',
  },
  {
    id: 'insert',
    label: 'Insert',
    short: 'Insert',
    group: 'dynamics',
    description: 'Optional patch point for DEEP processing or RackExtra FX (like a De-Esser or DynEQ4) directly inline on the channel.',
    sq5Where: 'Processing → Insert',
    sundayTip: 'Keep inserts clean and simple. A De-Esser insert on a sibilant headset mic can rescue harsh "S" sounds.',
  },
  {
    id: 'peq',
    label: '4-Band PEQ',
    short: 'PEQ',
    group: 'tone',
    description: '4-band fully parametric equalizer (LF, LM, HM, HF) to carve out muddiness, tame harshness, notch feedback, and add clarity.',
    sq5Where: 'Processing → PEQ (or dedicated 4-band EQ encoders)',
    sundayTip: 'Cut before you boost. Removing 3 dB around 250–400 Hz clears up muddy vocals faster than boosting highs.',
  },
  {
    id: 'comp',
    label: 'Compressor',
    short: 'Comp',
    group: 'dynamics',
    description: 'Automatically turns down loud peaks above the threshold by the chosen ratio, keeping vocals and speech steady and intelligible.',
    sq5Where: 'Processing → Comp (or Comp rotary encoder)',
    sundayTip: 'Aim for 3–6 dB of gain reduction on loud phrases. Over-compressing (10+ dB) brings up room noise and triggers feedback.',
  },
  {
    id: 'fader',
    label: 'Fader & Pan',
    short: 'Fader / Pan',
    group: 'mix',
    tapPoint: 'Pre-Fader Tap → Aux 1–2 (IEMs) | Post-Fader Tap → Aux 3 (Livestream) & FX1',
    description: 'Controls how loud this channel sits in the Main LR mix and its stereo left-right placement.',
    sq5Where: 'Channel Strip Fader + Pan rotary',
    sundayTip: 'Pre-fader IEM sends ignore your main fader moves so musicians keep a stable monitor mix when you ride FOH.',
  },
  {
    id: 'buses',
    label: 'Mix Buses',
    short: 'LR / Aux / FX',
    group: 'mix',
    description: 'Sums channels into Main LR (house PA), Aux mixes (IEMs, wedges, livestream), Groups, FX returns, and Matrices.',
    sq5Where: 'Right-hand Mix Select keys (LR, Aux 1–12, FX 1–4)',
    sundayTip: 'Always check which Mix Select key is lit before moving faders — moving faders while an Aux is selected adjusts Sends on Faders!',
  },
  {
    id: 'output',
    label: 'Output Patch',
    short: 'Out Patch',
    group: 'mix',
    description: 'Routes Main LR, Auxes, and Matrices to physical XLR outputs on the console rear, SLink stagebox, or USB stream interface.',
    sq5Where: 'I/O Screen → Outputs → Mix Out',
    sundayTip: 'Know which physical sockets feed your PA mains, subwoofers, IEM transmitters, and livestream encoder.',
  },
];

function SignalFlowDiagram() {
  const [selectedId, setSelectedId] = useState<string>('preamp');
  const activeStage = SIGNAL_STAGES.find((s) => s.id === selectedId) ?? SIGNAL_STAGES[0];

  const groupBadgeClasses: Record<SignalStage['group'], string> = {
    input: 'badge-cyan',
    tone: 'badge-emerald',
    dynamics: 'badge-amber',
    mix: 'badge-violet',
  };

  return (
    <div className="panel-card rounded-xl p-4 sm:p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <div className="text-xs font-mono uppercase tracking-wider text-[var(--cyan-text)]">
            Interactive Diagram • Click any stage
          </div>
          <h4 className="text-sm font-bold text-[var(--text-primary)]">SQ-5 Channel Strip Signal Flow &amp; Tap Points</h4>
        </div>
        <div className="flex flex-wrap gap-2 text-[10px] font-mono">
          <span className="badge-cyan px-2 py-0.5 rounded font-semibold">Post-Preamp: ME-1 / USB</span>
          <span className="badge-emerald px-2 py-0.5 rounded font-semibold">Pre-Fader: IEMs</span>
          <span className="badge-amber px-2 py-0.5 rounded font-semibold">Post-Fader: Stream / FX</span>
        </div>
      </div>

      <div className="overflow-x-auto pb-2">
        <div className="flex items-center gap-1.5 min-w-[780px]">
          {SIGNAL_STAGES.map((stage, idx) => {
            const isSelected = stage.id === activeStage.id;
            return (
              <div key={stage.id} className="flex items-center gap-1.5 flex-1">
                <button
                  type="button"
                  onClick={() => setSelectedId(stage.id)}
                  aria-pressed={isSelected}
                  className={`w-full px-2 py-3 rounded-lg text-center transition-all relative ${
                    isSelected
                      ? 'bg-sky-700 border border-sky-700 text-white ring-2 ring-sky-500/40'
                      : `${groupBadgeClasses[stage.group]} hover:brightness-95`
                  }`}
                >
                  <div className="text-[10px] font-mono opacity-85">{idx + 1}</div>
                  <div className="text-xs font-bold leading-tight mt-0.5">{stage.short}</div>
                  {stage.tapPoint && (
                    <span
                      className="absolute -bottom-1.5 left-1/2 -translate-x-1/2 w-2.5 h-2.5 rounded-full bg-[var(--accent-amber)] border-2 border-[var(--bg-surface)]"
                      title={stage.tapPoint}
                    />
                  )}
                </button>
                {idx < SIGNAL_STAGES.length - 1 && (
                  <span className="text-[var(--text-muted)] text-xs font-mono shrink-0" aria-hidden="true">→</span>
                )}
              </div>
            );
          })}
        </div>
      </div>

      <div className="console-elevated rounded-lg p-4 space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="text-sm font-bold text-[var(--text-primary)]">{activeStage.label}</div>
          <div className="text-[11px] font-mono font-semibold text-[var(--cyan-text)]">{activeStage.sq5Where}</div>
        </div>
        <p className="text-xs text-[var(--text-secondary)] leading-relaxed">{activeStage.description}</p>
        {activeStage.tapPoint && (
          <div className="callout-amber text-xs px-3 py-1.5 rounded font-medium">
            Tap Point: {activeStage.tapPoint}
          </div>
        )}
        <div className="text-xs px-3 py-1.5 rounded bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-[var(--text-secondary)]">
          <span className="font-semibold text-[var(--emerald-text)]">Sunday Tip: </span>
          {activeStage.sundayTip}
        </div>
      </div>
    </div>
  );
}

interface EqPreset {
  name: string;
  hpfOn: boolean;
  hpfHz: number;
  hpfSlopeDb: SQ5HpfSlopeDb;
  lf: number;
  lm: number;
  hm: number;
  hf: number;
  note: string;
}

const HPF_SLOPES: SQ5HpfSlopeDb[] = [12, 18, 24];

const EQ_PRESETS: EqPreset[] = [
  { name: 'Flat', hpfOn: false, hpfHz: 80, hpfSlopeDb: 12, lf: 0, lm: 0, hm: 0, hf: 0, note: 'Neutral starting point with no cuts or boosts.' },
  { name: 'Pastor Headset', hpfOn: true, hpfHz: 120, hpfSlopeDb: 18, lf: -2, lm: -3.5, hm: 2, hf: 1.5, note: 'Removes breath rumble & chesty mud (300–400 Hz) while lifting speech intelligibility.' },
  { name: 'Lead Vocal', hpfOn: true, hpfHz: 110, hpfSlopeDb: 12, lf: -1.5, lm: -3, hm: 1.5, hf: 2.5, note: 'Cleans proximity mud and adds airy presence above the band.' },
  { name: 'Acoustic Guitar', hpfOn: true, hpfHz: 95, hpfSlopeDb: 18, lf: -2.5, lm: -4, hm: 1, hf: 2, note: 'Tames body boominess so vocals and bass have room to breathe.' },
  { name: 'Kick Drum', hpfOn: true, hpfHz: 35, hpfSlopeDb: 12, lf: 3.5, lm: -5, hm: 2.5, hf: 0, note: 'Scoops boxy 350–450 Hz paperiness while keeping low punch and beater attack.' },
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

function formatHpfLabel(hz: number): string {
  return hz >= 1000 ? `${(hz / 1000).toFixed(2)} kHz` : `${hz} Hz`;
}

function EqBandsDiagram() {
  const [hpfOn, setHpfOn] = useState(true);
  const [hpfHz, setHpfHz] = useState(110);
  const [hpfSlopeDb, setHpfSlopeDb] = useState<SQ5HpfSlopeDb>(12);
  const [lf, setLf] = useState(-1.5);
  const [lm, setLm] = useState(-3);
  const [hm, setHm] = useState(1.5);
  const [hf, setHf] = useState(2.5);
  const [activePreset, setActivePreset] = useState('Lead Vocal');

  const applyPreset = (preset: EqPreset) => {
    setHpfOn(preset.hpfOn);
    setHpfHz(preset.hpfHz);
    setHpfSlopeDb(preset.hpfSlopeDb);
    setLf(preset.lf);
    setLm(preset.lm);
    setHm(preset.hm);
    setHf(preset.hf);
    setActivePreset(preset.name);
  };

  const width = 640;
  const height = 220;
  const padL = 42;
  const padR = 16;
  const padT = 18;
  const padB = 28;
  const plotW = width - padL - padR;
  const plotH = height - padT - padB;

  const minLog = Math.log10(20);
  const maxLog = Math.log10(20000);
  const freqToX = (f: number) => padL + ((Math.log10(f) - minLog) / (maxLog - minLog)) * plotW;
  const dbToY = (db: number) => {
    const clamped = Math.max(-15, Math.min(15, db));
    return padT + ((15 - clamped) / 30) * plotH;
  };

  const pathData = useMemo(() => {
    const bell = (f: number, center: number, gain: number, bwOct: number) => {
      const oct = Math.log2(f / center);
      return gain * Math.exp(-(oct * oct) / (2 * bwOct * bwOct));
    };
    const hpfOrder = hpfSlopeDb === 12 ? 2 : hpfSlopeDb === 18 ? 3 : 4;
    const points: string[] = [];
    const steps = 130;
    for (let i = 0; i <= steps; i++) {
      const f = Math.pow(10, minLog + (i / steps) * (maxLog - minLog));
      let db = 0;
      if (hpfOn) {
        const ratio = hpfHz / f;
        db -= 10 * Math.log10(1 + Math.pow(ratio, 2 * hpfOrder));
      }
      db += bell(f, 100, lf, 0.75);
      db += bell(f, 400, lm, 0.65);
      db += bell(f, 2500, hm, 0.65);
      db += bell(f, 8000, hf, 0.85);
      const x = freqToX(f);
      const y = dbToY(db);
      points.push(`${i === 0 ? 'M' : 'L'}${x.toFixed(1)},${y.toFixed(1)}`);
    }
    return points.join(' ');
  }, [hpfOn, hpfHz, hpfSlopeDb, lf, lm, hm, hf]);

  const freqTicks = [20, 50, 100, 200, 500, 1000, 2000, 5000, 10000, 20000];
  const dbTicks = [-12, -6, 0, 6, 12];
  const presetInfo = EQ_PRESETS.find((p) => p.name === activePreset);

  return (
    <div className="panel-card rounded-xl p-4 sm:p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <div className="text-xs font-mono uppercase tracking-wider text-[var(--cyan-text)]">
            Interactive 4-Band PEQ + HPF Explorer
          </div>
          <h4 className="text-sm font-bold text-[var(--text-primary)]">See How EQ Cuts &amp; Boosts Shape Frequency Response</h4>
        </div>
        <div className="flex flex-wrap gap-1.5 no-print">
          {EQ_PRESETS.map((preset) => (
            <button
              key={preset.name}
              type="button"
              onClick={() => applyPreset(preset)}
              aria-pressed={activePreset === preset.name}
              className={`px-2.5 py-1 rounded-md text-xs font-semibold border transition-colors ${
                activePreset === preset.name
                  ? 'bg-[var(--cyan-bg)] border-[var(--accent-cyan)] text-[var(--cyan-text)]'
                  : 'bg-[var(--bg-surface)] border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              {preset.name}
            </button>
          ))}
        </div>
      </div>

      <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-2 overflow-x-auto">
        <svg viewBox={`0 0 ${width} ${height}`} className="w-full min-w-[460px] h-auto" role="img" aria-label="4-band parametric EQ and high-pass filter frequency response graph">
          {dbTicks.map((db) => {
            const y = dbToY(db);
            return (
              <g key={db}>
                <line
                  x1={padL}
                  y1={y}
                  x2={width - padR}
                  y2={y}
                  stroke={db === 0 ? 'var(--text-muted)' : 'var(--border-subtle)'}
                  strokeDasharray={db === 0 ? undefined : '3 3'}
                />
                <text x={padL - 6} y={y + 3} textAnchor="end" fontSize="9" fill="var(--text-muted)" fontFamily="monospace">
                  {db > 0 ? `+${db}` : db}
                </text>
              </g>
            );
          })}

          {freqTicks.map((f) => {
            const x = freqToX(f);
            return (
              <g key={f}>
                <line x1={x} y1={padT} x2={x} y2={height - padB} stroke="var(--border-subtle)" opacity="0.7" />
                <text x={x} y={height - 10} textAnchor="middle" fontSize="9" fill="var(--text-muted)" fontFamily="monospace">
                  {f >= 1000 ? `${f / 1000}k` : f}
                </text>
              </g>
            );
          })}

          {hpfOn && (
            <line
              x1={freqToX(hpfHz)}
              y1={padT}
              x2={freqToX(hpfHz)}
              y2={height - padB}
              stroke="var(--accent-amber)"
              strokeWidth="1.5"
              strokeDasharray="4 3"
            />
          )}

          <path d={pathData} fill="none" stroke="var(--accent-cyan)" strokeWidth="2.5" strokeLinejoin="round" />

          {[
            { f: 100, g: lf, label: 'LF', color: 'var(--accent-cyan)' },
            { f: 400, g: lm, label: 'LM', color: 'var(--accent-emerald)' },
            { f: 2500, g: hm, label: 'HM', color: 'var(--accent-amber)' },
            { f: 8000, g: hf, label: 'HF', color: '#7c3aed' },
          ].map((pt) => (
            <g key={pt.label}>
              <circle cx={freqToX(pt.f)} cy={dbToY(pt.g)} r="4.5" fill={pt.color} stroke="var(--bg-surface)" strokeWidth="1.5" />
            </g>
          ))}
        </svg>
      </div>

      {presetInfo && (
        <div className="text-xs text-[var(--text-secondary)] px-3 py-2 rounded-lg bg-[var(--bg-elevated)] border border-[var(--border-subtle)]">
          <span className="font-semibold text-[var(--text-primary)]">{presetInfo.name}: </span>
          {presetInfo.note}
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
        <div className="console-elevated rounded-lg p-3 space-y-2">
          <div className="flex items-center justify-between text-xs gap-1">
            <span className="font-bold text-[var(--amber-text)]">HPF</span>
            <button
              type="button"
              onClick={() => {
                setHpfOn((v) => !v);
                setActivePreset('Custom');
              }}
              aria-pressed={hpfOn}
              className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold border ${
                hpfOn
                  ? 'bg-amber-400 border-amber-500 text-slate-950'
                  : 'bg-[var(--bg-surface)] border-[var(--border-subtle)] text-[var(--text-muted)]'
              }`}
            >
              {hpfOn ? formatHpfLabel(hpfHz) : 'OFF'}
            </button>
          </div>
          <input
            type="range"
            min={0}
            max={100}
            step={1}
            value={hzToLogPos(hpfHz)}
            disabled={!hpfOn}
            aria-label="HPF frequency from 20 to 2000 Hz"
            aria-valuetext={formatHpfLabel(hpfHz)}
            onChange={(e) => {
              setHpfHz(logPosToHz(Number(e.target.value)));
              setActivePreset('Custom');
            }}
            className="w-full accent-amber-600"
          />
          <div className="flex gap-1" role="group" aria-label="HPF slope selector">
            {HPF_SLOPES.map((slope) => (
              <button
                key={slope}
                type="button"
                disabled={!hpfOn}
                onClick={() => {
                  setHpfSlopeDb(slope);
                  setActivePreset('Custom');
                }}
                aria-pressed={hpfSlopeDb === slope}
                className={`flex-1 py-0.5 rounded text-[10px] font-mono font-bold border transition-colors ${
                  hpfSlopeDb === slope
                    ? 'bg-[var(--amber-bg)] border-[var(--amber-border)] text-[var(--amber-text)]'
                    : 'bg-[var(--bg-surface)] border-[var(--border-subtle)] text-[var(--text-muted)]'
                } ${!hpfOn ? 'opacity-50' : ''}`}
              >
                {slope}dB
              </button>
            ))}
          </div>
        </div>

        {[
          { label: 'LF (100Hz)', value: lf, setter: setLf, color: 'accent-cyan-600', badge: 'badge-cyan' },
          { label: 'LM (400Hz)', value: lm, setter: setLm, color: 'accent-emerald-600', badge: 'badge-emerald' },
          { label: 'HM (2.5kHz)', value: hm, setter: setHm, color: 'accent-amber-600', badge: 'badge-amber' },
          { label: 'HF (8kHz)', value: hf, setter: setHf, color: 'accent-violet-600', badge: 'badge-violet' },
        ].map((band) => (
          <div key={band.label} className="console-elevated rounded-lg p-3 space-y-2">
            <div className="flex items-center justify-between text-xs gap-1">
              <span className="font-semibold text-[var(--text-primary)]">{band.label}</span>
              <span className={`px-1.5 py-0.5 rounded font-mono text-[10px] font-bold ${band.badge}`}>
                {band.value > 0 ? `+${band.value.toFixed(1)}` : band.value.toFixed(1)} dB
              </span>
            </div>
            <input
              type="range"
              min={-12}
              max={12}
              step={0.5}
              value={band.value}
              aria-label={`${band.label} gain in decibels`}
              onChange={(e) => {
                band.setter(Number(e.target.value));
                setActivePreset('Custom');
              }}
              className={`w-full ${band.color}`}
            />
          </div>
        ))}
      </div>
    </div>
  );
}

interface CompPreset {
  name: string;
  threshold: number;
  ratio: number;
  inputDb: number;
  note: string;
}

const COMP_PRESETS: CompPreset[] = [
  { name: 'Pastor Speech', threshold: -20, ratio: 3.5, inputDb: -10, note: 'Gentle control so quiet stories stay clear and emphatic moments stay comfortable.' },
  { name: 'Worship Vocal', threshold: -16, ratio: 4, inputDb: -6, note: 'Tames big chorus belts without squashing intimate verse dynamics.' },
  { name: 'Drum Bus', threshold: -18, ratio: 6, inputDb: -6, note: 'Tightens snare and kick peaks for punchy, consistent rhythm glue.' },
];

function formatSq5Threshold(dbfs: number): string {
  const sq = dbfs + 18;
  return `${sq > 0 ? `+${sq}` : sq} dB`;
}

function CompressorDiagram() {
  const [threshold, setThreshold] = useState(-18);
  const [ratio, setRatio] = useState(4);
  const [inputDb, setInputDb] = useState(-8);
  const [activePreset, setActivePreset] = useState('Worship Vocal');

  const computeOutput = (inp: number, thr: number, rat: number) => {
    if (inp <= thr) return inp;
    return thr + (inp - thr) / rat;
  };

  const outputDb = computeOutput(inputDb, threshold, ratio);
  const gainReduction = Math.max(0, inputDb - outputDb);
  const presetInfo = COMP_PRESETS.find((p) => p.name === activePreset);

  const size = 260;
  const pad = 34;
  const plot = size - pad * 2;
  const toX = (db: number) => pad + ((db + 40) / 40) * plot;
  const toY = (db: number) => pad + ((0 - db) / 40) * plot;

  const thrX = toX(threshold);
  const thrY = toY(threshold);
  const endOut = computeOutput(0, threshold, ratio);
  const endY = toY(endOut);

  return (
    <div className="panel-card rounded-xl p-4 sm:p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <div className="text-xs font-mono uppercase tracking-wider text-[var(--cyan-text)]">
            Interactive Compressor Transfer Curve
          </div>
          <h4 className="text-sm font-bold text-[var(--text-primary)]">Threshold, Ratio &amp; Live Gain Reduction</h4>
        </div>
        <div className="flex flex-wrap gap-1.5 no-print">
          {COMP_PRESETS.map((p) => (
            <button
              key={p.name}
              type="button"
              aria-pressed={activePreset === p.name}
              onClick={() => {
                setThreshold(p.threshold);
                setRatio(p.ratio);
                setInputDb(p.inputDb);
                setActivePreset(p.name);
              }}
              className={`px-2.5 py-1 rounded-md text-xs font-semibold border transition-colors ${
                activePreset === p.name
                  ? 'bg-[var(--cyan-bg)] border-[var(--accent-cyan)] text-[var(--cyan-text)]'
                  : 'bg-[var(--bg-surface)] border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              {p.name}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-[270px_1fr] gap-4 items-center">
        <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-2 flex justify-center">
          <svg viewBox={`0 0 ${size} ${size}`} className="w-60 h-60" role="img" aria-label="Compressor input versus output transfer curve">
            {[-40, -30, -20, -10, 0].map((db) => (
              <g key={db}>
                <line x1={toX(db)} y1={pad} x2={toX(db)} y2={size - pad} stroke="var(--border-subtle)" />
                <line x1={pad} y1={toY(db)} x2={size - pad} y2={toY(db)} stroke="var(--border-subtle)" />
                <text x={toX(db)} y={size - 14} textAnchor="middle" fontSize="9" fill="var(--text-muted)" fontFamily="monospace">
                  {db}
                </text>
                <text x={pad - 6} y={toY(db) + 3} textAnchor="end" fontSize="9" fill="var(--text-muted)" fontFamily="monospace">
                  {db}
                </text>
              </g>
            ))}

            <line x1={toX(-40)} y1={toY(-40)} x2={toX(0)} y2={toY(0)} stroke="var(--text-muted)" strokeDasharray="4 4" />
            <line x1={thrX} y1={pad} x2={thrX} y2={size - pad} stroke="var(--accent-amber)" strokeDasharray="3 3" strokeOpacity="0.8" />

            <polyline
              points={`${toX(-40)},${toY(-40)} ${thrX},${thrY} ${toX(0)},${endY}`}
              fill="none"
              stroke="var(--accent-cyan)"
              strokeWidth="2.5"
            />

            <circle cx={thrX} cy={thrY} r="4" fill="var(--accent-amber)" />
            <circle cx={toX(inputDb)} cy={toY(outputDb)} r="5.5" fill="var(--accent-emerald)" stroke="var(--bg-surface)" strokeWidth="1.5" />

            <text x={size / 2} y={size - 2} textAnchor="middle" fontSize="8" fill="var(--text-muted)" fontFamily="monospace">
              INPUT LEVEL (dBFS)
            </text>
          </svg>
        </div>

        <div className="space-y-3">
          <div className="grid grid-cols-3 gap-2">
            <div className="console-elevated rounded-lg p-2.5 text-center">
              <div className="text-[10px] font-mono uppercase text-[var(--text-muted)]">Input</div>
              <div className="text-sm font-mono font-bold text-[var(--text-primary)]">{inputDb} dBFS</div>
              <div className="text-[10px] font-mono text-[var(--text-muted)]">SQ {formatSq5Threshold(inputDb)}</div>
            </div>
            <div className="console-elevated rounded-lg p-2.5 text-center">
              <div className="text-[10px] font-mono uppercase text-[var(--text-muted)]">Output</div>
              <div className="text-sm font-mono font-bold text-[var(--emerald-text)]">{outputDb.toFixed(1)} dBFS</div>
              <div className="text-[10px] font-mono text-[var(--text-muted)]">SQ {formatSq5Threshold(Number(outputDb.toFixed(1)))}</div>
            </div>
            <div className="console-elevated rounded-lg p-2.5 text-center">
              <div className="text-[10px] font-mono uppercase text-[var(--text-muted)]">Gain Red.</div>
              <div className="text-sm font-mono font-bold text-[var(--amber-text)]">-{gainReduction.toFixed(1)} dB</div>
              <div className="text-[10px] font-mono text-[var(--text-muted)]">Target 3–6 dB</div>
            </div>
          </div>

          <div className="console-elevated rounded-lg p-3 space-y-3">
            <div>
              <div className="flex flex-wrap justify-between gap-1 text-xs mb-1">
                <span className="font-semibold text-[var(--text-primary)]">Threshold (SQ-5 scale: −46 to +18 dB, 0 = −18 dBFS)</span>
                <span className="font-mono font-bold text-[var(--amber-text)]">
                  {threshold} dBFS / SQ {formatSq5Threshold(threshold)}
                </span>
              </div>
              <input
                type="range"
                min={-40}
                max={0}
                step={1}
                value={threshold}
                aria-label="Compressor threshold in dBFS and SQ-5 scale"
                onChange={(e) => {
                  setThreshold(Number(e.target.value));
                  setActivePreset('Custom');
                }}
                className="w-full accent-amber-600"
              />
            </div>

            <div>
              <div className="flex justify-between text-xs mb-1">
                <span className="font-semibold text-[var(--text-primary)]">Ratio</span>
                <span className="font-mono font-bold text-[var(--cyan-text)]">{ratio.toFixed(1)} : 1</span>
              </div>
              <input
                type="range"
                min={1}
                max={10}
                step={0.5}
                value={ratio}
                aria-label="Compressor ratio"
                onChange={(e) => {
                  setRatio(Number(e.target.value));
                  setActivePreset('Custom');
                }}
                className="w-full accent-cyan-600"
              />
            </div>

            <div>
              <div className="flex justify-between text-xs mb-1">
                <span className="font-semibold text-[var(--text-primary)]">Test Input Signal Level</span>
                <span className="font-mono font-bold text-[var(--emerald-text)]">
                  {inputDb} dBFS (SQ {formatSq5Threshold(inputDb)})
                </span>
              </div>
              <input
                type="range"
                min={-40}
                max={0}
                step={1}
                value={inputDb}
                aria-label="Test input signal level in dBFS"
                onChange={(e) => setInputDb(Number(e.target.value))}
                className="w-full accent-emerald-600"
              />
            </div>
          </div>
        </div>
      </div>

      {presetInfo && (
        <div className="text-xs text-[var(--text-secondary)] px-3 py-2 rounded-lg bg-[var(--bg-elevated)] border border-[var(--border-subtle)]">
          <span className="font-semibold text-[var(--text-primary)]">{presetInfo.name}: </span>
          {presetInfo.note}
        </div>
      )}
    </div>
  );
}

const SIMPLE_EQ_INITIAL: PEQBand[] = [
  { label: 'LF', freqHz: 130, gainDb: -1.5, q: 1.0 },
  { label: 'LM', freqHz: 280, gainDb: -3.5, q: 2.0 },
  { label: 'HM', freqHz: 3200, gainDb: 2.0, q: 1.4 },
  { label: 'HF', freqHz: 9000, gainDb: -1.0, q: 1.2 },
];

function SimpleSq5EqPreview() {
  const [bands, setBands] = useState<PEQBand[]>(() => SIMPLE_EQ_INITIAL.map((b) => ({ ...b })));
  const [activeBandLabel, setActiveBandLabel] = useState<PEQBand['label']>('LM');

  const channel: SQ5Channel = useMemo(
    () => ({
      id: 'sq5-eq-simple',
      number: 1,
      name: 'Pastor',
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
      hpfOn: true,
      hpfHz: 110,
      hpfSlopeDb: 18,
      gateOn: false,
      gateThresholdDb: -50,
      compOn: false,
      compThresholdDb: -6,
      compRatio: 3,
      peqOn: true,
      peqBands: bands,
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
    }),
    [bands],
  );

  const handleBandChange = useCallback((label: PEQBand['label'], patch: Partial<PEQBand>) => {
    setActiveBandLabel(label);
    setBands((prev) => prev.map((b) => (b.label === label ? { ...b, ...patch } : b)));
  }, []);

  const activeBand = bands.find((b) => b.label === activeBandLabel) ?? bands[1];
  const gainText =
    activeBand.gainDb > 0 ? `+${activeBand.gainDb.toFixed(1)}` : activeBand.gainDb.toFixed(1);

  return (
    <div className="rounded-2xl border border-[#283244] bg-[#0b1018] p-4 space-y-3 text-slate-100">
      <PEQCurveSvg channel={channel} onBandChange={handleBandChange} heightClass="h-52" />
      <p className="text-sm text-slate-300 leading-relaxed px-1">
        Drag any dot to shape tone — <strong className="text-white">{activeBand.label}</strong> is
        at {formatFreq(activeBand.freqHz)} Hz ({gainText} dB).
      </p>
    </div>
  );
}

export function InteractiveDiagrams({ kind, simple = false }: InteractiveDiagramsProps) {
  switch (kind) {
    case 'signal-flow':
      return <SignalFlowDiagram />;
    case 'eq-bands':
      return <EqBandsDiagram />;
    case 'compressor':
      return <CompressorDiagram />;
    case 'sq5-panels':
      return <SQ5PanelsDiagram simple={simple} />;
    case 'cables-plugs':
      return <CablesPlugsDiagram />;
    case 'sends-on-faders':
      return <SendsOnFadersDiagram />;
    case 'audio-ear-lab':
      return <AudioEarLab />;
    case 'polar-patterns':
      return <PolarPatternsDiagram />;
    case 'troubleshooting-tree':
      return <TroubleshootingTreeDiagram />;
    case 'slink-topology':
      return <SlinkTopologyDiagram />;
    case 'bus-dca-map':
      return <BusDcaMapDiagram />;
    case 'scene-protection':
      return <SceneProtectionDiagram />;
    case 'amm-gain-sharing':
      return <AmmGainSharingDiagram />;
    case 'db-meter-ruler':
      return <DbMeterRulerDiagram />;
    case 'time-alignment':
      return <TimeAlignmentDiagram />;
    case 'soundcheck-timeline':
      return <SoundcheckTimelineDiagram />;
    case 'broadcast-chain':
      return <BroadcastChainDiagram />;
    case 'vsc-switch':
      return <VscSwitchDiagram />;
    case 'layer-strip-map':
      return <LayerStripMapDiagram />;
    case 'workflow-speed':
      return <WorkflowSpeedDiagram />;
    case 'fx-rack-budget':
      return <FxRackBudgetDiagram />;
    case 'channel-strip-anatomy':
      return <ChannelStripAnatomyDiagram simple={simple} />;
    case 'panic-reset-flow':
      return <PanicResetFlowDiagram simple={simple} />;
    case 'power-commission-flow':
      return <PowerCommissionFlowDiagram />;
    case 'platform-translator-map':
      return <PlatformTranslatorMapDiagram />;
    case 'sermon-media-handoff':
      return <SermonMediaHandoffDiagram />;
    case 'gain-stage-ladder':
      return <GainStageLadderDiagram />;
    case 'sq5-eq-screen':
      return simple ? <SimpleSq5EqPreview /> : <SQ5EqPreview />;
    case 'ms-tablet-layout':
      return <MixingStationTabletDiagram simple={simple} />;
    case 'ms-layer-editor':
      return <MixingStationLayerEditorDiagram simple={simple} />;
    case 'ms-dca-idca-map':
      return <MixingStationDcaDiagram simple={simple} />;
    case 'ms-channel-view':
      return <MixingStationChannelDiagram simple={simple} />;
    case 'ms-sq5-connect':
      return <MixingStationConnectDiagram simple={simple} />;
    default: {
      const _exhaustive: never = kind;
      return _exhaustive;
    }
  }
}
