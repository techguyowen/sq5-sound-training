import { useId, type Dispatch } from 'react';
import { ArrowRight, RotateCcw, ShieldAlert, Zap } from 'lucide-react';
import {
  getChannelCompGrDb,
  getChannelMeterDb,
  isChannelSourceActive,
  type SQ5Action,
} from '../../state/sq5Reducer';
import type { SQ5Channel, SQ5ConsoleState } from '../../types/domain';
import {
  COMP_THRESHOLD_DBFS_OFFSET,
  SOURCE_BADGE,
  SQ5_METER_LADDER_SEGMENTS,
  formatCompThresholdDual,
  formatGateThresholdDual,
  meterPercent,
} from './simulatorConfig';

export type ProcessingSubView = 'overview' | 'preamp' | 'gate' | 'peq' | 'comp' | 'delay';

const GATE_MIN_SQ = -72;
const GATE_MAX_SQ = 18;
const GATE_SPAN_SQ = GATE_MAX_SQ - GATE_MIN_SQ; // 90 dB

const COMP_MIN_SQ = -46;
const COMP_MAX_SQ = 18;
const COMP_SPAN_SQ = COMP_MAX_SQ - COMP_MIN_SQ; // 64 dB

const SOFT_KNEE_WIDTH_DB = 6;
const DELAY_SIM_MAX_MS = 50;
const FT_PER_MS = 1.13;
const M_PER_MS = 0.343;

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

function logSliderToMs(pos: number, minMs: number, maxMs: number): number {
  const ratio = clamp(pos / 1000, 0, 1);
  const raw = minMs * Math.pow(maxMs / minMs, ratio);
  if (raw < 1) return Math.round(raw * 20) / 20;
  if (raw < 10) return Math.round(raw * 10) / 10;
  if (raw < 100) return Math.round(raw);
  return Math.round(raw / 5) * 5;
}

function msToLogSlider(ms: number, minMs: number, maxMs: number): number {
  const clamped = clamp(ms, minMs, maxMs);
  return Math.round((Math.log(clamped / minMs) / Math.log(maxMs / minMs)) * 1000);
}

function formatMs(ms: number): string {
  if (ms < 1) return `${ms.toFixed(2)} ms`;
  if (ms < 10) return `${ms.toFixed(1)} ms`;
  return `${Math.round(ms)} ms`;
}

function formatRatioDisplay(ratio: number, compact = false): string {
  if (ratio >= 18) return compact ? '∞:1' : '∞:1 (Lim)';
  return `${ratio.toFixed(1)}:1`;
}

function gateOutputSq(inputSq: number, thresholdSq: number, depthDb: number): number {
  if (depthDb <= 0) return inputSq;
  // Narrow 1.5 dB transition edge for a crisp hardware-like gate knee
  const knee = 1.5;
  if (inputSq >= thresholdSq + knee / 2) return inputSq;
  if (inputSq <= thresholdSq - knee / 2) return Math.max(GATE_MIN_SQ, inputSq - depthDb);
  const t = (inputSq - (thresholdSq - knee / 2)) / knee;
  const atten = depthDb * (1 - t);
  return Math.max(GATE_MIN_SQ, inputSq - atten);
}

function compOutputSq(
  inputSq: number,
  thresholdSq: number,
  ratio: number,
  knee: 'Hard' | 'Soft',
  makeupDb: number,
): number {
  const effectiveRatio = ratio >= 18 ? 1000 : Math.max(1, ratio);
  const slopeDelta = 1 / effectiveRatio - 1;
  let yRaw = inputSq;

  if (knee === 'Soft') {
    const halfKnee = SOFT_KNEE_WIDTH_DB / 2;
    const diff = inputSq - thresholdSq;
    if (diff <= -halfKnee) {
      yRaw = inputSq;
    } else if (diff >= halfKnee) {
      yRaw = thresholdSq + diff / effectiveRatio;
    } else {
      yRaw = inputSq + (slopeDelta * Math.pow(diff + halfKnee, 2)) / (2 * SOFT_KNEE_WIDTH_DB);
    }
  } else if (inputSq > thresholdSq) {
    yRaw = thresholdSq + (inputSq - thresholdSq) / effectiveRatio;
  }

  return clamp(yRaw + makeupDb, COMP_MIN_SQ, COMP_MAX_SQ);
}

function getGateParams(channel: SQ5Channel) {
  return {
    thresholdDbfs: channel.gateThresholdDb,
    depthDb: channel.gateDepthDb ?? 24,
    attackMs: channel.gateAttackMs ?? 1,
    holdMs: channel.gateHoldMs ?? 50,
    releaseMs: channel.gateReleaseMs ?? 150,
  };
}

function getCompParams(channel: SQ5Channel) {
  return {
    thresholdSq: channel.compThresholdDb,
    ratio: channel.compRatio,
    mode: channel.compMode ?? 'RMS',
    knee: channel.compKnee ?? 'Soft',
    attackMs: channel.compAttackMs ?? 10,
    releaseMs: channel.compReleaseMs ?? 120,
    makeupDb: channel.compMakeupDb ?? 0,
  };
}

interface GatePreset {
  id: string;
  label: string;
  gateOn: boolean;
  thresholdDb: number;
  depthDb: number;
  attackMs: number;
  holdMs: number;
  releaseMs: number;
}

const GATE_PRESETS: readonly GatePreset[] = [
  {
    id: 'kick-tight',
    label: 'Kick Tight',
    gateOn: true,
    thresholdDb: -34,
    depthDb: 36,
    attackMs: 0.2,
    holdMs: 35,
    releaseMs: 110,
  },
  {
    id: 'snare-clean',
    label: 'Snare Clean',
    gateOn: true,
    thresholdDb: -38,
    depthDb: 28,
    attackMs: 0.5,
    holdMs: 45,
    releaseMs: 140,
  },
  {
    id: 'gentle-bleed',
    label: 'Gentle Bleed (18 dB)',
    gateOn: true,
    thresholdDb: -42,
    depthDb: 18,
    attackMs: 1.5,
    holdMs: 80,
    releaseMs: 220,
  },
  {
    id: 'soft-prayer',
    label: 'Soft Prayer (Off)',
    gateOn: false,
    thresholdDb: -54,
    depthDb: 12,
    attackMs: 3,
    holdMs: 120,
    releaseMs: 350,
  },
];

interface CompPreset {
  id: string;
  label: string;
  compOn: boolean;
  compThresholdDb: number;
  compRatio: number;
  compMode: 'RMS' | 'Peak';
  compKnee: 'Hard' | 'Soft';
  compAttackMs: number;
  compReleaseMs: number;
  compMakeupDb: number;
}

const COMP_PRESETS: readonly CompPreset[] = [
  {
    id: 'pastor-speech',
    label: 'Pastor Speech',
    compOn: true,
    compThresholdDb: -2,
    compRatio: 3.5,
    compMode: 'RMS',
    compKnee: 'Soft',
    compAttackMs: 12,
    compReleaseMs: 140,
    compMakeupDb: 2,
  },
  {
    id: 'worship-vocal',
    label: 'Worship Vocal',
    compOn: true,
    compThresholdDb: -4,
    compRatio: 4,
    compMode: 'RMS',
    compKnee: 'Soft',
    compAttackMs: 8,
    compReleaseMs: 100,
    compMakeupDb: 3,
  },
  {
    id: 'bass-glue',
    label: 'Bass Glue',
    compOn: true,
    compThresholdDb: -6,
    compRatio: 4.5,
    compMode: 'Peak',
    compKnee: 'Hard',
    compAttackMs: 18,
    compReleaseMs: 180,
    compMakeupDb: 2.5,
  },
  {
    id: 'stream-limiter',
    label: 'Stream Limiter (+16 dB SQ)',
    compOn: true,
    compThresholdDb: 16,
    compRatio: 20,
    compMode: 'Peak',
    compKnee: 'Hard',
    compAttackMs: 0.5,
    compReleaseMs: 60,
    compMakeupDb: 0,
  },
];

const DELAY_PRESETS: readonly { label: string; delayMs: number; detail: string }[] = [
  { label: '0 ms Off', delayMs: 0, detail: 'No alignment delay' },
  { label: 'Kick/OH 1.2 ms', delayMs: 1.2, detail: 'Phase-align close mic' },
  { label: 'Front Fill 12 ms', delayMs: 12, detail: '~13.6 ft behind main PA' },
  { label: 'Balcony 35 ms', delayMs: 35, detail: '~39.6 ft delay speaker' },
];

export interface GateVisualPanelProps {
  channel: SQ5Channel;
  state: SQ5ConsoleState;
  dispatch: Dispatch<SQ5Action>;
}

export function GateVisualPanel({ channel, state, dispatch }: GateVisualPanelProps) {
  const shadeId = useId();
  const params = getGateParams(channel);
  const thresholdSq = clamp(params.thresholdDbfs + COMP_THRESHOLD_DBFS_OFFSET, GATE_MIN_SQ, GATE_MAX_SQ);
  const sourceActive = isChannelSourceActive(channel, state);
  const meterDbfs = getChannelMeterDb(channel, state);
  const hasSignal = sourceActive && meterDbfs > -59;
  const inputSq = hasSignal ? clamp(meterDbfs + COMP_THRESHOLD_DBFS_OFFSET, GATE_MIN_SQ, GATE_MAX_SQ) : GATE_MIN_SQ;
  const isGateAttenuating = channel.gateOn && hasSignal && meterDbfs < params.thresholdDbfs;
  const gateReductionDb = isGateAttenuating ? params.depthDb : 0;

  const size = 216;
  const pad = 28;
  const plot = size - pad - 12;
  const xFor = (sq: number) => pad + ((sq - GATE_MIN_SQ) / GATE_SPAN_SQ) * plot;
  const yFor = (sq: number) => 12 + ((GATE_MAX_SQ - sq) / GATE_SPAN_SQ) * plot;

  const ticks = [-72, -54, -36, -18, 0, 18] as const;

  const steps = 90;
  const curvePts: string[] = [];
  const attenPts: string[] = [];
  for (let i = 0; i <= steps; i += 1) {
    const sq = GATE_MIN_SQ + (i / steps) * GATE_SPAN_SQ;
    const out = gateOutputSq(sq, thresholdSq, params.depthDb);
    const x = xFor(sq).toFixed(1);
    const y = yFor(out).toFixed(1);
    curvePts.push(`${i === 0 ? 'M' : 'L'} ${x} ${y}`);
    attenPts.push(`${x},${y}`);
  }
  const unityTopPts = `${xFor(GATE_MIN_SQ).toFixed(1)},${yFor(GATE_MIN_SQ).toFixed(1)} ${xFor(GATE_MAX_SQ).toFixed(1)},${yFor(GATE_MAX_SQ).toFixed(1)}`;
  const attenPolygon = `${unityTopPts} ${[...attenPts].reverse().join(' ')}`;

  const dotOutSq = channel.gateOn ? gateOutputSq(inputSq, thresholdSq, params.depthDb) : inputSq;

  const applyPreset = (preset: GatePreset) => {
    if (channel.gateOn !== preset.gateOn) {
      dispatch({ type: 'TOGGLE_GATE', channelId: channel.id });
    }
    dispatch({
      type: 'SET_GATE_PARAMS',
      channelId: channel.id,
      patch: {
        gateThresholdDb: preset.thresholdDb,
        gateDepthDb: preset.depthDb,
        gateAttackMs: preset.attackMs,
        gateHoldMs: preset.holdMs,
        gateReleaseMs: preset.releaseMs,
      },
    });
  };

  return (
    <div className="space-y-2.5">
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-[#0d1320] border border-slate-800 px-3 py-2">
        <div className="flex items-center gap-2">
          <span className="text-xs font-mono font-black uppercase text-emerald-400">
            Gate · Ch {channel.number}
          </span>
          <span
            className={`px-1.5 py-0.5 rounded text-[9px] font-mono font-black border ${
              !channel.gateOn
                ? 'bg-slate-800 border-slate-700 text-slate-400'
                : isGateAttenuating
                  ? 'bg-rose-600/30 border-rose-400 text-rose-200'
                  : 'bg-emerald-500/20 border-emerald-400 text-emerald-200'
            }`}
          >
            {!channel.gateOn ? 'BYP' : isGateAttenuating ? `CLOSED · -${gateReductionDb} dB` : 'OPEN'}
          </span>
        </div>
        <button
          type="button"
          aria-pressed={channel.gateOn}
          onClick={() => dispatch({ type: 'TOGGLE_GATE', channelId: channel.id })}
          className={`px-3 py-1 rounded text-[11px] font-mono font-black border cursor-pointer transition-colors ${
            channel.gateOn
              ? 'bg-emerald-500 border-emerald-300 text-slate-950 shadow-[0_0_10px_rgba(16,185,129,0.45)]'
              : 'bg-slate-800 border-slate-700 text-slate-300 hover:border-slate-500'
          }`}
        >
          {channel.gateOn ? 'IN' : 'OUT'}
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-[268px_1fr] gap-2.5">
        <div className="rounded-lg bg-[#05080f] border border-slate-800 p-2 flex items-stretch gap-2">
          <svg
            viewBox={`0 0 ${size} ${size}`}
            className="flex-1 min-w-0 h-auto max-w-[220px]"
            role="img"
            aria-label={`Gate transfer curve for ${channel.name}, threshold ${formatGateThresholdDual(params.thresholdDbfs)}, depth ${params.depthDb} dB`}
          >
            <defs>
              <linearGradient id={shadeId} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#ef4444" stopOpacity="0.28" />
                <stop offset="100%" stopColor="#ef4444" stopOpacity="0.06" />
              </linearGradient>
            </defs>

            {ticks.map((t) => {
              const x = xFor(t);
              const y = yFor(t);
              return (
                <g key={t}>
                  <line
                    x1={x}
                    y1={12}
                    x2={x}
                    y2={12 + plot}
                    stroke={t === 0 ? '#475569' : '#162033'}
                    strokeWidth={t === 0 ? '1.1' : '0.8'}
                  />
                  <line
                    x1={pad}
                    y1={y}
                    x2={pad + plot}
                    y2={y}
                    stroke={t === 0 ? '#475569' : '#162033'}
                    strokeWidth={t === 0 ? '1.1' : '0.8'}
                  />
                  <text
                    x={x}
                    y={size - 8}
                    textAnchor="middle"
                    fill="#94a3b8"
                    fontSize="7"
                    fontFamily="monospace"
                  >
                    {t > 0 ? `+${t}` : t}
                  </text>
                  <text
                    x={pad - 4}
                    y={y + 2.5}
                    textAnchor="end"
                    fill="#94a3b8"
                    fontSize="7"
                    fontFamily="monospace"
                  >
                    {t > 0 ? `+${t}` : t}
                  </text>
                </g>
              );
            })}

            <line
              x1={xFor(GATE_MIN_SQ)}
              y1={yFor(GATE_MIN_SQ)}
              x2={xFor(GATE_MAX_SQ)}
              y2={yFor(GATE_MAX_SQ)}
              stroke="#475569"
              strokeWidth="1"
              strokeDasharray="3 3"
            />

            <line
              x1={xFor(thresholdSq)}
              y1={12}
              x2={xFor(thresholdSq)}
              y2={12 + plot}
              stroke="#34d399"
              strokeWidth="1"
              strokeDasharray="3 2"
              opacity={channel.gateOn ? 0.85 : 0.4}
            />

            {channel.gateOn && params.depthDb > 0 && (
              <polygon points={attenPolygon} fill={`url(#${shadeId})`} />
            )}

            <path
              d={curvePts.join(' ')}
              fill="none"
              stroke={channel.gateOn ? '#34d399' : '#64748b'}
              strokeWidth="2.2"
              strokeLinejoin="round"
            />

            <circle
              cx={xFor(thresholdSq)}
              cy={yFor(thresholdSq)}
              r="3.2"
              fill={channel.gateOn ? '#10b981' : '#64748b'}
              stroke="#05080f"
              strokeWidth="1.2"
            />

            {hasSignal && (
              <g>
                {isGateAttenuating && (
                  <line
                    x1={xFor(inputSq)}
                    y1={yFor(inputSq)}
                    x2={xFor(inputSq)}
                    y2={yFor(dotOutSq)}
                    stroke="#f43f5e"
                    strokeWidth="1.5"
                    strokeDasharray="2 2"
                  />
                )}
                <circle
                  cx={xFor(inputSq)}
                  cy={yFor(dotOutSq)}
                  r="7"
                  fill={isGateAttenuating ? '#f43f5e' : '#34d399'}
                  opacity="0.25"
                  className="animate-pulse motion-reduce:animate-none"
                />
                <circle
                  cx={xFor(inputSq)}
                  cy={yFor(dotOutSq)}
                  r="3.8"
                  fill={isGateAttenuating ? '#fb7185' : '#6ee7b7'}
                  stroke="#05080f"
                  strokeWidth="1.3"
                />
              </g>
            )}

            <text x={pad + plot / 2} y={size - 1} textAnchor="middle" fill="#64748b" fontSize="6.5" fontFamily="monospace">
              IN (dB SQ)
            </text>
            <text
              x={8}
              y={12 + plot / 2}
              textAnchor="middle"
              fill="#64748b"
              fontSize="6.5"
              fontFamily="monospace"
              transform={`rotate(-90 8 ${12 + plot / 2})`}
            >
              OUT (dB SQ)
            </text>
          </svg>

          <div
            className="w-9 shrink-0 flex flex-col items-center justify-between py-1"
            role="meter"
            aria-label="Gate attenuation reduction"
            aria-valuemin={0}
            aria-valuemax={60}
            aria-valuenow={gateReductionDb}
            aria-valuetext={`${gateReductionDb} dB reduction`}
          >
            <span className="text-[8px] font-mono font-bold text-rose-400">GR</span>
            <div className="relative w-3.5 flex-1 my-1 rounded bg-[#0d1320] border border-slate-800 overflow-hidden">
              <div
                className={`absolute top-0 left-0 right-0 transition-all ${
                  gateReductionDb > 0
                    ? 'bg-gradient-to-b from-rose-500 to-rose-600 shadow-[0_0_8px_rgba(244,63,94,0.8)]'
                    : 'bg-transparent'
                }`}
                style={{ height: `${clamp((gateReductionDb / 60) * 100, 0, 100)}%` }}
              />
            </div>
            <span
              className={`text-[8px] font-mono font-bold ${
                gateReductionDb > 0 ? 'text-rose-300' : 'text-slate-500'
              }`}
            >
              {gateReductionDb > 0 ? `-${gateReductionDb}` : '0'}
            </span>
          </div>
        </div>

        <div className="rounded-lg bg-[#0d1320] border border-slate-800 p-2.5 space-y-2">
          <div className="space-y-1">
            <div className="flex justify-between text-[10px] font-mono gap-2">
              <span className="text-slate-300 font-bold">Threshold</span>
              <span className="text-emerald-300 font-bold">
                {formatGateThresholdDual(params.thresholdDbfs)}
              </span>
            </div>
            <input
              type="range"
              min={-90}
              max={0}
              step={1}
              value={params.thresholdDbfs}
              aria-label="Gate Threshold"
              aria-valuetext={formatGateThresholdDual(params.thresholdDbfs)}
              onChange={(e) =>
                dispatch({
                  type: 'SET_GATE_PARAMS',
                  channelId: channel.id,
                  patch: { gateThresholdDb: Number(e.target.value) },
                })
              }
              className="w-full h-1.5 accent-emerald-400"
            />
          </div>

          <div className="space-y-1">
            <div className="flex justify-between text-[10px] font-mono gap-2">
              <span className="text-slate-300 font-bold">Depth (Attenuation)</span>
              <span className="text-rose-300 font-bold">-{params.depthDb} dB</span>
            </div>
            <input
              type="range"
              min={0}
              max={60}
              step={1}
              value={params.depthDb}
              aria-label="Gate Depth attenuation"
              aria-valuetext={`${params.depthDb} dB`}
              onChange={(e) =>
                dispatch({
                  type: 'SET_GATE_PARAMS',
                  channelId: channel.id,
                  patch: { gateDepthDb: Number(e.target.value) },
                })
              }
              className="w-full h-1.5 accent-rose-400"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-1 border-t border-slate-800/80">
            <div>
              <div className="flex items-center justify-between gap-2 text-[9px] font-mono whitespace-nowrap">
                <span className="text-slate-400">Attack</span>
                <span className="text-emerald-200 font-bold">{formatMs(params.attackMs)}</span>
              </div>
              <input
                type="range"
                min={0}
                max={1000}
                step={5}
                value={msToLogSlider(params.attackMs, 0.05, 200)}
                aria-label="Gate Attack time"
                aria-valuetext={formatMs(params.attackMs)}
                onChange={(e) =>
                  dispatch({
                    type: 'SET_GATE_PARAMS',
                    channelId: channel.id,
                    patch: { gateAttackMs: logSliderToMs(Number(e.target.value), 0.05, 200) },
                  })
                }
                className="w-full h-1 accent-emerald-400"
              />
            </div>

            <div>
              <div className="flex items-center justify-between gap-2 text-[9px] font-mono whitespace-nowrap">
                <span className="text-slate-400">Hold</span>
                <span className="text-cyan-200 font-bold">{formatMs(params.holdMs)}</span>
              </div>
              <input
                type="range"
                min={0}
                max={1000}
                step={5}
                value={msToLogSlider(params.holdMs, 1, 2000)}
                aria-label="Gate Hold time"
                aria-valuetext={formatMs(params.holdMs)}
                onChange={(e) =>
                  dispatch({
                    type: 'SET_GATE_PARAMS',
                    channelId: channel.id,
                    patch: { gateHoldMs: logSliderToMs(Number(e.target.value), 1, 2000) },
                  })
                }
                className="w-full h-1 accent-cyan-400"
              />
            </div>

            <div>
              <div className="flex items-center justify-between gap-2 text-[9px] font-mono whitespace-nowrap">
                <span className="text-slate-400">Release</span>
                <span className="text-amber-200 font-bold">{formatMs(params.releaseMs)}</span>
              </div>
              <input
                type="range"
                min={0}
                max={1000}
                step={5}
                value={msToLogSlider(params.releaseMs, 10, 4000)}
                aria-label="Gate Release time"
                aria-valuetext={formatMs(params.releaseMs)}
                onChange={(e) =>
                  dispatch({
                    type: 'SET_GATE_PARAMS',
                    channelId: channel.id,
                    patch: { gateReleaseMs: logSliderToMs(Number(e.target.value), 10, 4000) },
                  })
                }
                className="w-full h-1 accent-amber-400"
              />
            </div>
          </div>

          <div className="text-[9px] font-mono text-slate-400 leading-snug">
            SQ-5 tip: Use <strong className="text-slate-200">18–24 dB Depth</strong> on voices/snare so quiet bleed drops naturally instead of cutting abruptly to dead silence.
          </div>
        </div>
      </div>

      <div className="rounded-lg bg-[#0d1320] border border-slate-800 px-2.5 py-2 space-y-1.5">
        <div className="text-[9px] font-mono uppercase text-slate-400 font-bold">
          Quick Church Presets
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
          {GATE_PRESETS.map((preset) => (
            <button
              key={preset.id}
              type="button"
              onClick={() => applyPreset(preset)}
              className="px-2 py-1.5 rounded bg-slate-900 border border-slate-700 hover:border-emerald-400 text-[10px] font-mono font-bold text-slate-200 hover:text-emerald-200 transition-colors cursor-pointer"
            >
              {preset.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

export interface CompressorVisualPanelProps {
  channel: SQ5Channel;
  state: SQ5ConsoleState;
  dispatch: Dispatch<SQ5Action>;
}

export function CompressorVisualPanel({ channel, state, dispatch }: CompressorVisualPanelProps) {
  const shadeId = useId();
  const params = getCompParams(channel);
  const grDb = getChannelCompGrDb(channel, state);
  const sourceActive = isChannelSourceActive(channel, state);
  const meterDbfs = getChannelMeterDb(channel, state);
  const hasSignal = sourceActive && meterDbfs > -59;
  const inputSq = hasSignal ? clamp(meterDbfs + COMP_THRESHOLD_DBFS_OFFSET, COMP_MIN_SQ, COMP_MAX_SQ) : COMP_MIN_SQ;

  const size = 216;
  const pad = 28;
  const plot = size - pad - 12;
  const xFor = (sq: number) => pad + ((sq - COMP_MIN_SQ) / COMP_SPAN_SQ) * plot;
  const yFor = (sq: number) => 12 + ((COMP_MAX_SQ - sq) / COMP_SPAN_SQ) * plot;

  const ticks = [-46, -30, -18, 0, 18] as const;

  const steps = 80;
  const curvePts: string[] = [];
  const rawPts: string[] = [];
  for (let i = 0; i <= steps; i += 1) {
    const sq = COMP_MIN_SQ + (i / steps) * COMP_SPAN_SQ;
    const out = compOutputSq(sq, params.thresholdSq, params.ratio, params.knee, params.makeupDb);
    const rawOut = compOutputSq(sq, params.thresholdSq, params.ratio, params.knee, 0);
    curvePts.push(`${i === 0 ? 'M' : 'L'} ${xFor(sq).toFixed(1)} ${yFor(out).toFixed(1)}`);
    rawPts.push(`${xFor(sq).toFixed(1)},${yFor(rawOut).toFixed(1)}`);
  }
  const unityLinePts = `${xFor(COMP_MIN_SQ).toFixed(1)},${yFor(COMP_MIN_SQ).toFixed(1)} ${xFor(COMP_MAX_SQ).toFixed(1)},${yFor(COMP_MAX_SQ).toFixed(1)}`;
  const grPolygon = `${unityLinePts} ${[...rawPts].reverse().join(' ')}`;

  const threshYRaw = compOutputSq(params.thresholdSq, params.thresholdSq, params.ratio, params.knee, params.makeupDb);
  const dotOutSq = channel.compOn
    ? compOutputSq(inputSq, params.thresholdSq, params.ratio, params.knee, params.makeupDb)
    : inputSq;
  const dotRawOutSq = channel.compOn
    ? compOutputSq(inputSq, params.thresholdSq, params.ratio, params.knee, 0)
    : inputSq;

  const applyPreset = (preset: CompPreset) => {
    if (channel.compOn !== preset.compOn) {
      dispatch({ type: 'TOGGLE_COMP', channelId: channel.id });
    }
    dispatch({
      type: 'SET_COMP_PARAMS',
      channelId: channel.id,
      patch: {
        compThresholdDb: preset.compThresholdDb,
        compRatio: preset.compRatio,
        compMode: preset.compMode,
        compKnee: preset.compKnee,
        compAttackMs: preset.compAttackMs,
        compReleaseMs: preset.compReleaseMs,
        compMakeupDb: preset.compMakeupDb,
      },
    });
  };

  return (
    <div className="space-y-2.5">
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-[#0d1320] border border-slate-800 px-3 py-2">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-xs font-mono font-black uppercase text-amber-400">
            Comp · Ch {channel.number}
          </span>
          <span className="px-1.5 py-0.5 rounded bg-slate-900 border border-slate-700 text-[9px] font-mono text-cyan-200 font-bold">
            {params.mode}
          </span>
          <span className="px-1.5 py-0.5 rounded bg-slate-900 border border-slate-700 text-[9px] font-mono text-slate-300 font-bold">
            {params.knee} Knee
          </span>
          {grDb > 0 && (
            <span className="px-1.5 py-0.5 rounded bg-amber-500/20 border border-amber-400 text-[9px] font-mono text-amber-200 font-bold">
              -{grDb.toFixed(1)} dB GR
            </span>
          )}
        </div>
        <div className="flex items-center gap-1.5">
          <div className="inline-flex rounded bg-slate-950 border border-slate-700 p-0.5">
            {(['RMS', 'Peak'] as const).map((mode) => (
              <button
                key={mode}
                type="button"
                aria-pressed={params.mode === mode}
                onClick={() =>
                  dispatch({
                    type: 'SET_COMP_PARAMS',
                    channelId: channel.id,
                    patch: { compMode: mode },
                  })
                }
                className={`px-2 py-0.5 rounded text-[9px] font-mono font-bold cursor-pointer ${
                  params.mode === mode
                    ? 'bg-cyan-400 text-slate-950'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                {mode}
              </button>
            ))}
          </div>
          <div className="inline-flex rounded bg-slate-950 border border-slate-700 p-0.5">
            {(['Soft', 'Hard'] as const).map((knee) => (
              <button
                key={knee}
                type="button"
                aria-pressed={params.knee === knee}
                onClick={() =>
                  dispatch({
                    type: 'SET_COMP_PARAMS',
                    channelId: channel.id,
                    patch: { compKnee: knee },
                  })
                }
                className={`px-2 py-0.5 rounded text-[9px] font-mono font-bold cursor-pointer ${
                  params.knee === knee
                    ? 'bg-amber-400 text-slate-950'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                {knee}
              </button>
            ))}
          </div>
          <button
            type="button"
            aria-pressed={channel.compOn}
            onClick={() => dispatch({ type: 'TOGGLE_COMP', channelId: channel.id })}
            className={`px-3 py-1 rounded text-[11px] font-mono font-black border cursor-pointer transition-colors ${
              channel.compOn
                ? 'bg-amber-500 border-amber-300 text-slate-950 shadow-[0_0_10px_rgba(245,158,11,0.45)]'
                : 'bg-slate-800 border-slate-700 text-slate-300 hover:border-slate-500'
            }`}
          >
            {channel.compOn ? 'IN' : 'OUT'}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-[268px_1fr] gap-2.5">
        <div className="rounded-lg bg-[#05080f] border border-slate-800 p-2 flex items-stretch gap-2">
          <svg
            viewBox={`0 0 ${size} ${size}`}
            className="flex-1 min-w-0 h-auto max-w-[220px]"
            role="img"
            aria-label={`Compressor transfer curve for ${channel.name}, threshold ${formatCompThresholdDual(params.thresholdSq)}, ratio ${formatRatioDisplay(params.ratio)}, ${params.mode} detection, ${params.knee} knee`}
          >
            <defs>
              <linearGradient id={shadeId} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#f59e0b" stopOpacity="0.28" />
                <stop offset="100%" stopColor="#f59e0b" stopOpacity="0.05" />
              </linearGradient>
            </defs>

            {ticks.map((t) => {
              const x = xFor(t);
              const y = yFor(t);
              return (
                <g key={t}>
                  <line
                    x1={x}
                    y1={12}
                    x2={x}
                    y2={12 + plot}
                    stroke={t === 0 ? '#475569' : '#162033'}
                    strokeWidth={t === 0 ? '1.1' : '0.8'}
                  />
                  <line
                    x1={pad}
                    y1={y}
                    x2={pad + plot}
                    y2={y}
                    stroke={t === 0 ? '#475569' : '#162033'}
                    strokeWidth={t === 0 ? '1.1' : '0.8'}
                  />
                  <text
                    x={x}
                    y={size - 8}
                    textAnchor="middle"
                    fill="#94a3b8"
                    fontSize="7"
                    fontFamily="monospace"
                  >
                    {t > 0 ? `+${t}` : t}
                  </text>
                  <text
                    x={pad - 4}
                    y={y + 2.5}
                    textAnchor="end"
                    fill="#94a3b8"
                    fontSize="7"
                    fontFamily="monospace"
                  >
                    {t > 0 ? `+${t}` : t}
                  </text>
                </g>
              );
            })}

            <line
              x1={xFor(COMP_MIN_SQ)}
              y1={yFor(COMP_MIN_SQ)}
              x2={xFor(COMP_MAX_SQ)}
              y2={yFor(COMP_MAX_SQ)}
              stroke="#475569"
              strokeWidth="1"
              strokeDasharray="3 3"
            />

            <line
              x1={xFor(params.thresholdSq)}
              y1={12}
              x2={xFor(params.thresholdSq)}
              y2={12 + plot}
              stroke="#fbbf24"
              strokeWidth="1"
              strokeDasharray="3 2"
              opacity={channel.compOn ? 0.8 : 0.35}
            />

            {channel.compOn && params.ratio > 1 && (
              <polygon points={grPolygon} fill={`url(#${shadeId})`} />
            )}

            {params.makeupDb > 0 && (
              <polyline
                points={rawPts.join(' ')}
                fill="none"
                stroke="#64748b"
                strokeWidth="1"
                strokeDasharray="2 2"
                opacity="0.7"
              />
            )}

            <path
              d={curvePts.join(' ')}
              fill="none"
              stroke={channel.compOn ? '#fbbf24' : '#64748b'}
              strokeWidth="2.3"
              strokeLinejoin="round"
            />

            <circle
              cx={xFor(params.thresholdSq)}
              cy={yFor(threshYRaw)}
              r="3.2"
              fill={channel.compOn ? '#f59e0b' : '#64748b'}
              stroke="#05080f"
              strokeWidth="1.2"
            />

            {hasSignal && (
              <g>
                {channel.compOn && dotRawOutSq < inputSq - 0.3 && (
                  <line
                    x1={xFor(inputSq)}
                    y1={yFor(inputSq)}
                    x2={xFor(inputSq)}
                    y2={yFor(dotRawOutSq)}
                    stroke="#f59e0b"
                    strokeWidth="1.5"
                    strokeDasharray="2 2"
                  />
                )}
                <circle
                  cx={xFor(inputSq)}
                  cy={yFor(dotOutSq)}
                  r="7"
                  fill={grDb > 0.5 ? '#f59e0b' : '#38bdf8'}
                  opacity="0.25"
                  className="animate-pulse motion-reduce:animate-none"
                />
                <circle
                  cx={xFor(inputSq)}
                  cy={yFor(dotOutSq)}
                  r="3.8"
                  fill={grDb > 0.5 ? '#fcd34d' : '#7dd3fc'}
                  stroke="#05080f"
                  strokeWidth="1.3"
                />
              </g>
            )}

            <text x={pad + plot / 2} y={size - 1} textAnchor="middle" fill="#64748b" fontSize="6.5" fontFamily="monospace">
              IN (dB SQ)
            </text>
            <text
              x={8}
              y={12 + plot / 2}
              textAnchor="middle"
              fill="#64748b"
              fontSize="6.5"
              fontFamily="monospace"
              transform={`rotate(-90 8 ${12 + plot / 2})`}
            >
              OUT (dB SQ)
            </text>
          </svg>

          <div
            className="w-9 shrink-0 flex flex-col items-center justify-between py-1"
            role="meter"
            aria-label="Compressor gain reduction"
            aria-valuemin={0}
            aria-valuemax={24}
            aria-valuenow={Math.round(grDb * 10) / 10}
            aria-valuetext={`${grDb.toFixed(1)} dB gain reduction`}
          >
            <span className="text-[8px] font-mono font-bold text-amber-400">GR</span>
            <div className="relative w-3.5 flex-1 my-1 rounded bg-[#0d1320] border border-slate-800 overflow-hidden">
              <div
                className="absolute top-0 left-0 right-0 bg-gradient-to-b from-amber-300 to-orange-500 transition-all shadow-[0_0_8px_rgba(251,191,36,0.75)]"
                style={{ height: `${clamp((grDb / 24) * 100, 0, 100)}%` }}
              />
            </div>
            <span className={`text-[8px] font-mono font-bold ${grDb > 0 ? 'text-amber-300' : 'text-slate-500'}`}>
              {grDb > 0 ? `-${grDb.toFixed(1)}` : '0.0'}
            </span>
          </div>
        </div>

        <div className="rounded-lg bg-[#0d1320] border border-slate-800 p-2.5 space-y-2">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 items-end">
            <div>
              <div className="flex flex-wrap items-baseline justify-between gap-x-2 text-[10px] font-mono">
                <span className="text-slate-300 font-bold">Threshold</span>
                <span className="text-amber-300 font-bold whitespace-nowrap">
                  {formatCompThresholdDual(params.thresholdSq)}
                </span>
              </div>
              <input
                type="range"
                min={-46}
                max={18}
                step={1}
                value={params.thresholdSq}
                aria-label="Compressor Threshold"
                aria-valuetext={formatCompThresholdDual(params.thresholdSq)}
                onChange={(e) =>
                  dispatch({
                    type: 'SET_COMP_PARAMS',
                    channelId: channel.id,
                    patch: { compThresholdDb: Number(e.target.value) },
                  })
                }
                className="w-full h-1.5 accent-amber-400"
              />
            </div>

            <div>
              <div className="flex justify-between text-[10px] font-mono gap-1">
                <span className="text-slate-300 font-bold">Ratio</span>
                <span className="text-amber-300 font-bold">{formatRatioDisplay(params.ratio)}</span>
              </div>
              <input
                type="range"
                min={1}
                max={20}
                step={0.5}
                value={params.ratio}
                aria-label="Compressor Ratio"
                aria-valuetext={formatRatioDisplay(params.ratio)}
                onChange={(e) =>
                  dispatch({
                    type: 'SET_COMP_PARAMS',
                    channelId: channel.id,
                    patch: { compRatio: Number(e.target.value) },
                  })
                }
                className="w-full h-1.5 accent-amber-400"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-1 border-t border-slate-800/80">
            <div>
              <div className="flex items-center justify-between gap-2 text-[9px] font-mono whitespace-nowrap">
                <span className="text-slate-400">Attack</span>
                <span className="text-cyan-200 font-bold">{formatMs(params.attackMs)}</span>
              </div>
              <input
                type="range"
                min={0}
                max={1000}
                step={5}
                value={msToLogSlider(params.attackMs, 0.3, 300)}
                aria-label="Compressor Attack time"
                aria-valuetext={formatMs(params.attackMs)}
                onChange={(e) =>
                  dispatch({
                    type: 'SET_COMP_PARAMS',
                    channelId: channel.id,
                    patch: { compAttackMs: logSliderToMs(Number(e.target.value), 0.3, 300) },
                  })
                }
                className="w-full h-1 accent-cyan-400"
              />
            </div>

            <div>
              <div className="flex items-center justify-between gap-2 text-[9px] font-mono whitespace-nowrap">
                <span className="text-slate-400">Release</span>
                <span className="text-emerald-200 font-bold">{formatMs(params.releaseMs)}</span>
              </div>
              <input
                type="range"
                min={0}
                max={1000}
                step={5}
                value={msToLogSlider(params.releaseMs, 10, 2000)}
                aria-label="Compressor Release time"
                aria-valuetext={formatMs(params.releaseMs)}
                onChange={(e) =>
                  dispatch({
                    type: 'SET_COMP_PARAMS',
                    channelId: channel.id,
                    patch: { compReleaseMs: logSliderToMs(Number(e.target.value), 10, 2000) },
                  })
                }
                className="w-full h-1 accent-emerald-400"
              />
            </div>

            <div>
              <div className="flex items-center justify-between gap-2 text-[9px] font-mono whitespace-nowrap">
                <span className="text-slate-400">Makeup</span>
                <span className="text-sky-200 font-bold">
                  {params.makeupDb > 0 ? `+${params.makeupDb.toFixed(1)}` : '0.0'} dB
                </span>
              </div>
              <input
                type="range"
                min={0}
                max={18}
                step={0.5}
                value={params.makeupDb}
                aria-label="Compressor Makeup Gain"
                aria-valuetext={`${params.makeupDb.toFixed(1)} dB`}
                onChange={(e) =>
                  dispatch({
                    type: 'SET_COMP_PARAMS',
                    channelId: channel.id,
                    patch: { compMakeupDb: Number(e.target.value) },
                  })
                }
                className="w-full h-1 accent-sky-400"
              />
            </div>
          </div>

          <div className="text-[9px] font-mono text-slate-400 leading-snug">
            SQ-5 scale: <strong className="text-yellow-300">0 dB SQ = -18 dBFS</strong> ·{' '}
            <strong className="text-amber-200">+16 dB SQ = -2 dBFS</strong> safety limiter ceiling for livestreams.
          </div>
        </div>
      </div>

      <div className="rounded-lg bg-[#0d1320] border border-slate-800 px-2.5 py-2 space-y-1.5">
        <div className="text-[9px] font-mono uppercase text-slate-400 font-bold">
          Quick Church Presets
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
          {COMP_PRESETS.map((preset) => (
            <button
              key={preset.id}
              type="button"
              onClick={() => applyPreset(preset)}
              className="px-2 py-1.5 rounded bg-slate-900 border border-slate-700 hover:border-amber-400 text-[10px] font-mono font-bold text-slate-200 hover:text-amber-200 transition-colors cursor-pointer"
            >
              {preset.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

export interface PreampVisualPanelProps {
  channel: SQ5Channel;
  state: SQ5ConsoleState;
  dispatch: Dispatch<SQ5Action>;
}

export function PreampVisualPanel({ channel, state, dispatch }: PreampVisualPanelProps) {
  const isUsb = channel.source === 'USB';
  const isUsbOffline = isUsb && state.usbMode !== 'USB-B';
  const meterDb = getChannelMeterDb(channel, state);
  const gainMin = isUsb ? -24 : channel.source === 'SLink' ? 5 : 0;
  const gainMax = isUsb ? 24 : 60;
  const missingPhantom = Boolean(channel.requiresPhantom48v && !channel.phantom48v && !isUsb);

  let coachingText = 'Aim peaks around -18 dBFS (0 dB SQ) for clean headroom and healthy signal-to-noise.';
  let coachingTone = 'text-emerald-200 bg-emerald-500/10 border-emerald-500/35';
  if (isUsbOffline) {
    coachingText = 'USB Offline: switch USB Mode to USB-B in Setup > Audio > USB so playback reaches this strip.';
    coachingTone = 'text-rose-200 bg-rose-600/20 border-rose-400/50';
  } else if (missingPhantom) {
    coachingText = 'This source requires +48V Phantom Power (DI box or condenser mic) before signal will appear.';
    coachingTone = 'text-rose-200 bg-rose-600/20 border-rose-400/50';
  } else if (meterDb <= -55) {
    coachingText = 'No active signal detected on this socket. Confirm patch, cable, and phantom power.';
    coachingTone = 'text-slate-300 bg-slate-900/90 border-slate-700';
  } else if (meterDb >= -3) {
    coachingText = isUsb
      ? 'PEAK (-3 dBFS or hotter)! Lower USB Digital Trim immediately to stop digital clipping.'
      : 'PEAK (-3 dBFS or hotter)! Engage the -20 dB Pad or lower Gain immediately to stop digital clipping.';
    coachingTone = 'text-rose-200 bg-rose-600/20 border-rose-400/50';
  } else if (meterDb >= -6) {
    coachingText = isUsb
      ? 'Running hot (-6 to -3 dBFS). Pull Digital Trim back 4–8 dB so loud playback stays clean.'
      : 'Running hot (-6 to -3 dBFS). Pull Gain back 4–8 dB so loud Sunday moments stay clean.';
    coachingTone = 'text-orange-200 bg-orange-500/15 border-orange-400/45';
  } else if (meterDb < -26) {
    coachingText = isUsb
      ? 'Signal is low (< -26 dBFS). Raise Digital Trim until average meter bounces into the yellow -18 dBFS (0 dB SQ) zone.'
      : 'Signal is low (< -26 dBFS). Raise Gain until average meter bounces into the yellow -18 dBFS (0 dB SQ) zone.';
    coachingTone = 'text-cyan-200 bg-cyan-500/10 border-cyan-500/35';
  } else {
    coachingText = 'Sweet spot! Hovering near -18 dBFS (0 dB SQ) with ~15–18 dB of clean digital headroom.';
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-[120px_1fr] gap-3">
      <div
        className="rounded-lg bg-[#05080f] border border-slate-800 p-2.5 flex flex-col items-center justify-between gap-1.5"
        role="meter"
        aria-label={`${channel.name} preamp input ladder`}
        aria-valuemin={-60}
        aria-valuemax={0}
        aria-valuenow={Math.round(meterDb)}
        aria-valuetext={meterDb <= -59 ? '-∞ dBFS' : `${meterDb.toFixed(1)} dBFS`}
      >
        <div className="text-[9px] font-mono uppercase text-slate-400 font-bold">
          {meterDb >= -3 ? <span className="text-rose-400">PK CLIP</span> : 'dBFS / SQ'}
        </div>
        <div className="w-full flex-1 flex flex-col justify-center gap-1 py-1">
          {SQ5_METER_LADDER_SEGMENTS.map((seg) => {
            const lit = meterDb >= seg.thresholdDb;
            const isZero = seg.thresholdDb === -18;
            return (
              <div key={seg.label} className="flex items-center gap-1.5">
                <span
                  className={`w-6 text-right text-[8px] font-mono leading-none ${
                    isZero
                      ? 'text-yellow-300 font-black'
                      : seg.thresholdDb >= -3
                        ? 'text-rose-400 font-bold'
                        : 'text-slate-500'
                  }`}
                >
                  {seg.label}
                </span>
                <span
                  className={`h-2.5 flex-1 rounded-[2px] border transition-colors ${
                    lit
                      ? `${seg.colorClass} border-white/25`
                      : isZero
                        ? 'bg-slate-900 border-yellow-500/45'
                        : 'bg-slate-900 border-slate-800'
                  }`}
                />
                <span className="w-5 text-[7px] font-mono text-slate-500 leading-none">
                  {seg.sqLabel}
                </span>
              </div>
            );
          })}
        </div>
        <div
          className={`text-xs font-mono font-black ${
            isUsbOffline
              ? 'text-rose-300'
              : meterDb >= -3
                ? 'text-rose-400'
                : meterDb >= -6
                  ? 'text-orange-400'
                  : meterDb >= -18
                    ? 'text-yellow-300'
                    : 'text-emerald-300'
          }`}
        >
          {meterDb <= -59 ? '-∞ dBFS' : `${meterDb.toFixed(1)} dBFS`}
        </div>
      </div>

      <div className="rounded-lg bg-[#0d1320] border border-slate-800 p-3 flex flex-col justify-between gap-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <div
              className={`text-xs font-mono font-black uppercase ${
                isUsb ? 'text-amber-300' : 'text-cyan-400'
              }`}
            >
              {isUsb ? 'USB Digital Trim' : 'Preamp Stage'} · Ch {channel.number} ({channel.name})
            </div>
            <div className="text-[10px] text-slate-400">
              {isUsb
                ? 'Digital input bypasses analog preamp stage (-24..+24 dB Trim)'
                : channel.source === 'SLink'
                  ? 'DX168 / SLink stagebox preamp (+5..+60 dB Gain)'
                  : 'Rear Local XLR preamp (0..+60 dB Gain)'}
            </div>
          </div>
          <span
            className={`px-2 py-1 rounded border text-[10px] font-mono font-black ${
              isUsbOffline
                ? 'bg-rose-600/25 border-rose-400 text-rose-200'
                : isUsb
                  ? 'bg-amber-500/20 border-amber-400/70 text-amber-200'
                  : 'bg-cyan-500/15 border-cyan-500/50 text-cyan-200'
            }`}
          >
            {SOURCE_BADGE[channel.source]} {channel.socket}
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
          {!isUsb && (
            <button
              type="button"
              aria-pressed={channel.phantom48v}
              onClick={() => dispatch({ type: 'TOGGLE_48V', channelId: channel.id })}
              className={`py-3 px-3 rounded-lg border font-mono font-black text-xs flex items-center justify-center gap-1.5 cursor-pointer transition-all ${
                channel.phantom48v
                  ? 'bg-rose-600 border-rose-300 text-white shadow-[0_0_12px_rgba(244,63,94,0.55)]'
                  : 'bg-slate-900 border-slate-700 text-slate-300 hover:border-rose-400/70'
              }`}
            >
              <Zap className="w-3.5 h-3.5" />
              +48V {channel.phantom48v ? 'ON' : 'OFF'}
            </button>
          )}
          {!isUsb && (
            <button
              type="button"
              aria-pressed={channel.pad20db}
              onClick={() => dispatch({ type: 'TOGGLE_PAD_20DB', channelId: channel.id })}
              className={`py-3 px-3 rounded-lg border font-mono font-black text-xs flex items-center justify-center gap-1.5 cursor-pointer transition-all ${
                channel.pad20db
                  ? 'bg-sky-400 border-sky-200 text-slate-950 shadow-[0_0_10px_rgba(56,189,248,0.45)]'
                  : 'bg-slate-900 border-slate-700 text-slate-300 hover:border-sky-400/70'
              }`}
            >
              <ShieldAlert className="w-3.5 h-3.5" />
              -20 dB Pad {channel.pad20db ? 'IN' : 'OUT'}
            </button>
          )}
          {isUsb && (
            <div className="sm:col-span-2 py-2.5 px-3 rounded-lg bg-amber-500/10 border border-amber-400/40 text-[10px] font-mono text-amber-200 flex items-center">
              USB digital playback has no analog -20 dB Pad or +48V Phantom Power.
            </div>
          )}
          <button
            type="button"
            aria-pressed={channel.polarityInvert}
            onClick={() => dispatch({ type: 'TOGGLE_POLARITY', channelId: channel.id })}
            className={`py-3 px-3 rounded-lg border font-mono font-black text-xs flex items-center justify-center gap-1.5 cursor-pointer transition-all ${
              channel.polarityInvert
                ? 'bg-amber-400 border-amber-200 text-slate-950 shadow-[0_0_10px_rgba(251,191,36,0.45)]'
                : 'bg-slate-900 border-slate-700 text-slate-300 hover:border-amber-400/70'
            }`}
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Ø Polarity {channel.polarityInvert ? 'INV' : 'NORM'}
          </button>
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-xs font-mono">
            <span className={isUsb ? 'text-amber-300 font-bold' : 'text-cyan-300 font-bold'}>
              {isUsb ? 'Digital Trim (-24..+24 dB)' : channel.source === 'SLink' ? 'SLink DX168 Gain (+5..+60 dB)' : 'Local Preamp Gain (0..+60 dB)'}
            </span>
            <span className="text-base font-black text-white">
              {channel.gainDb > 0 ? `+${channel.gainDb}` : channel.gainDb} dB
            </span>
          </div>
          <input
            type="range"
            min={gainMin}
            max={gainMax}
            step={1}
            value={clamp(channel.gainDb, gainMin, gainMax)}
            aria-label={isUsb ? 'USB Digital Trim' : 'Preamp Gain'}
            aria-valuetext={`${channel.gainDb} dB`}
            onChange={(e) =>
              dispatch({ type: 'SET_GAIN', channelId: channel.id, gainDb: Number(e.target.value) })
            }
            className={`w-full h-2 ${isUsb ? 'accent-amber-400' : 'accent-cyan-400'}`}
          />
          <div className="relative h-2 rounded-full bg-[#05080f] border border-slate-800 overflow-hidden">
            <div
              className={`h-full transition-all ${
                meterDb >= -3 ? 'bg-rose-500' : meterDb >= -6 ? 'bg-orange-400' : meterDb >= -18 ? 'bg-yellow-400' : 'bg-emerald-400'
              }`}
              style={{ width: `${meterPercent(meterDb)}%` }}
            />
            <div
              className="absolute top-0 bottom-0 w-0.5 bg-yellow-300 pointer-events-none"
              style={{ left: `${meterPercent(-18)}%` }}
              title="-18 dBFS = 0 dB SQ"
            />
          </div>
        </div>

        <div className={`rounded-md border px-2.5 py-2 text-[10px] leading-snug ${coachingTone}`}>
          {coachingText}
        </div>
      </div>
    </div>
  );
}

export interface DelayVisualPanelProps {
  channel: SQ5Channel;
  dispatch: Dispatch<SQ5Action>;
}

export function DelayVisualPanel({ channel, dispatch }: DelayVisualPanelProps) {
  const feet = channel.delayMs * FT_PER_MS;
  const meters = channel.delayMs * M_PER_MS;

  const width = 440;
  const height = 96;
  const padX = 24;
  const usable = width - padX * 2;
  const xForMs = (ms: number) => padX + (clamp(ms, 0, DELAY_SIM_MAX_MS) / DELAY_SIM_MAX_MS) * usable;
  const majorTicks = [0, 10, 20, 30, 40, 50] as const;
  const minorTicks = Array.from({ length: 11 }, (_, i) => i * 5);

  return (
    <div className="space-y-2.5">
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-[#0d1320] border border-slate-800 px-3 py-2">
        <div>
          <div className="text-xs font-mono font-black uppercase text-violet-400">
            Channel Alignment Delay · Ch {channel.number}
          </div>
          <div className="text-[10px] text-slate-400">
            Sim cap: 50 ms · Real SQ-5 max: <strong className="text-slate-200">341 ms @ 96 kHz / 682 ms @ 48 kHz</strong>
          </div>
        </div>
        <div className="flex items-center gap-2 font-mono text-right">
          <div className="px-2 py-1 rounded bg-violet-500/15 border border-violet-400/50">
            <div className="text-sm font-black text-violet-200">{channel.delayMs.toFixed(1)} ms</div>
          </div>
          <div className="text-[10px] text-slate-300 leading-tight">
            <div className="font-bold text-white">{feet.toFixed(1)} ft</div>
            <div className="text-slate-400">{meters.toFixed(2)} m</div>
          </div>
        </div>
      </div>

      <div className="rounded-lg bg-[#05080f] border border-slate-800 p-2.5 space-y-2.5">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="w-full h-24"
          role="img"
          aria-label={`Delay ruler at ${channel.delayMs.toFixed(1)} milliseconds, equal to ${feet.toFixed(1)} feet or ${meters.toFixed(2)} meters`}
        >
          <rect x={padX} y={34} width={usable} height={18} rx="4" fill="#0d1320" stroke="#1e293b" />
          <rect
            x={padX}
            y={34}
            width={Math.max(0, xForMs(channel.delayMs) - padX)}
            height={18}
            rx="4"
            fill="#8b5cf6"
            opacity="0.75"
          />

          {minorTicks.map((ms) => {
            const x = xForMs(ms);
            const major = ms % 10 === 0;
            return (
              <line
                key={ms}
                x1={x}
                y1={52}
                x2={x}
                y2={major ? 62 : 58}
                stroke={major ? '#94a3b8' : '#334155'}
                strokeWidth={major ? '1.3' : '1'}
              />
            );
          })}

          {majorTicks.map((ms) => {
            const x = xForMs(ms);
            return (
              <g key={ms}>
                <text x={x} y={74} textAnchor="middle" fill="#cbd5e1" fontSize="9" fontFamily="monospace">
                  {ms}ms
                </text>
                <text x={x} y={86} textAnchor="middle" fill="#64748b" fontSize="7.5" fontFamily="monospace">
                  {(ms * FT_PER_MS).toFixed(0)}ft
                </text>
              </g>
            );
          })}

          <line
            x1={xForMs(channel.delayMs)}
            y1={20}
            x2={xForMs(channel.delayMs)}
            y2={56}
            stroke="#c4b5fd"
            strokeWidth="2.2"
          />
          <circle cx={xForMs(channel.delayMs)} cy={43} r="5" fill="#ddd6fe" stroke="#05080f" strokeWidth="1.5" />
          <text
            x={clamp(xForMs(channel.delayMs), padX + 42, width - padX - 42)}
            y={14}
            textAnchor="middle"
            fill="#ddd6fe"
            fontSize="9"
            fontFamily="monospace"
            fontWeight="bold"
          >
            {channel.delayMs.toFixed(1)} ms · {feet.toFixed(1)} ft · {meters.toFixed(2)} m
          </text>
        </svg>

        <div>
          <input
            type="range"
            min={0}
            max={DELAY_SIM_MAX_MS}
            step={0.1}
            value={channel.delayMs}
            aria-label="Channel Delay milliseconds"
            aria-valuetext={`${channel.delayMs.toFixed(1)} ms, ${feet.toFixed(1)} feet`}
            onChange={(e) =>
              dispatch({
                type: 'SET_DELAY_MS',
                channelId: channel.id,
                delayMs: Number(e.target.value),
              })
            }
            className="w-full h-2 accent-violet-400"
          />
          <div className="flex justify-between text-[9px] font-mono text-slate-500 mt-1">
            <span>0 ms (0 ft)</span>
            <span>Speed of sound: 1.13 ft/ms · 0.343 m/ms</span>
            <span>50 ms (56.5 ft)</span>
          </div>
        </div>
      </div>

      <div className="rounded-lg bg-[#0d1320] border border-slate-800 px-2.5 py-2 space-y-1.5">
        <div className="text-[9px] font-mono uppercase text-slate-400 font-bold">
          Quick Alignment Presets
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
          {DELAY_PRESETS.map((preset) => (
            <button
              key={preset.label}
              type="button"
              onClick={() =>
                dispatch({
                  type: 'SET_DELAY_MS',
                  channelId: channel.id,
                  delayMs: preset.delayMs,
                })
              }
              className={`px-2 py-1.5 rounded border text-left transition-colors cursor-pointer ${
                Math.abs(channel.delayMs - preset.delayMs) < 0.05
                  ? 'bg-violet-500/20 border-violet-400 text-violet-100'
                  : 'bg-slate-900 border-slate-700 text-slate-200 hover:border-violet-400'
              }`}
            >
              <div className="text-[10px] font-mono font-bold">{preset.label}</div>
              <div className="text-[8px] text-slate-400 truncate">{preset.detail}</div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

export interface DynamicsMiniStripProps {
  channel: SQ5Channel;
  state: SQ5ConsoleState;
  activeSubView: ProcessingSubView;
  onSelectSubView: (view: ProcessingSubView) => void;
}

export function DynamicsMiniStrip({
  channel,
  state,
  activeSubView,
  onSelectSubView,
}: DynamicsMiniStripProps) {
  const gate = getGateParams(channel);
  const comp = getCompParams(channel);
  const grDb = getChannelCompGrDb(channel, state);
  const sourceActive = isChannelSourceActive(channel, state);
  const meterDbfs = getChannelMeterDb(channel, state);
  const hasSignal = sourceActive && meterDbfs > -59;
  const gateThreshSq = clamp(gate.thresholdDbfs + COMP_THRESHOLD_DBFS_OFFSET, GATE_MIN_SQ, GATE_MAX_SQ);
  const isGateClosed = channel.gateOn && hasSignal && meterDbfs < gate.thresholdDbfs;

  const miniW = 76;
  const miniH = 44;
  const gx = (sq: number) => 4 + ((sq - GATE_MIN_SQ) / GATE_SPAN_SQ) * (miniW - 8);
  const gy = (sq: number) => 4 + ((GATE_MAX_SQ - sq) / GATE_SPAN_SQ) * (miniH - 8);
  const gatePath = Array.from({ length: 25 }, (_, i) => {
    const sq = GATE_MIN_SQ + (i / 24) * GATE_SPAN_SQ;
    const y = gateOutputSq(sq, gateThreshSq, gate.depthDb);
    return `${i === 0 ? 'M' : 'L'} ${gx(sq).toFixed(1)} ${gy(y).toFixed(1)}`;
  }).join(' ');
  const gateDotSq = clamp(meterDbfs + COMP_THRESHOLD_DBFS_OFFSET, GATE_MIN_SQ, GATE_MAX_SQ);

  const cx = (sq: number) => 4 + ((sq - COMP_MIN_SQ) / COMP_SPAN_SQ) * (miniW - 8);
  const cy = (sq: number) => 4 + ((COMP_MAX_SQ - sq) / COMP_SPAN_SQ) * (miniH - 8);
  const compPath = Array.from({ length: 25 }, (_, i) => {
    const sq = COMP_MIN_SQ + (i / 24) * COMP_SPAN_SQ;
    const y = compOutputSq(sq, comp.thresholdSq, comp.ratio, comp.knee, comp.makeupDb);
    return `${i === 0 ? 'M' : 'L'} ${cx(sq).toFixed(1)} ${cy(y).toFixed(1)}`;
  }).join(' ');
  const compDotSq = clamp(meterDbfs + COMP_THRESHOLD_DBFS_OFFSET, COMP_MIN_SQ, COMP_MAX_SQ);

  const delayPct = clamp((channel.delayMs / DELAY_SIM_MAX_MS) * 100, 0, 100);

  return (
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
      <button
        type="button"
        onClick={() => onSelectSubView('gate')}
        className={`group rounded-lg bg-[#0d1320] border p-2 text-left flex items-center gap-2 transition-colors cursor-pointer ${
          activeSubView === 'gate'
            ? 'border-emerald-400 ring-1 ring-emerald-400/50'
            : 'border-slate-800 hover:border-emerald-500/70'
        }`}
      >
        <svg viewBox={`0 0 ${miniW} ${miniH}`} className="w-[72px] h-[42px] shrink-0 rounded bg-[#05080f] border border-slate-800/90" aria-hidden="true">
          <line x1={gx(GATE_MIN_SQ)} y1={gy(GATE_MIN_SQ)} x2={gx(GATE_MAX_SQ)} y2={gy(GATE_MAX_SQ)} stroke="#334155" strokeWidth="1" strokeDasharray="2 2" />
          <path d={gatePath} fill="none" stroke={channel.gateOn ? '#34d399' : '#64748b'} strokeWidth="1.8" />
          {hasSignal && (
            <circle
              cx={gx(gateDotSq)}
              cy={gy(channel.gateOn ? gateOutputSq(gateDotSq, gateThreshSq, gate.depthDb) : gateDotSq)}
              r="2.6"
              fill={isGateClosed ? '#fb7185' : '#6ee7b7'}
            />
          )}
        </svg>
        <div className="min-w-0 flex-1 space-y-0.5">
          <div className="flex items-center justify-between gap-1">
            <span className="text-[10px] font-mono font-bold uppercase text-emerald-400 whitespace-nowrap">
              Gate
            </span>
            <span
              className={`px-1 rounded text-[8px] font-mono font-bold ${
                !channel.gateOn
                  ? 'bg-slate-800 text-slate-400'
                  : isGateClosed
                    ? 'bg-rose-600/30 text-rose-200'
                    : 'bg-emerald-500/20 text-emerald-200'
              }`}
            >
              {!channel.gateOn ? 'OUT' : isGateClosed ? `-${gate.depthDb}dB` : 'OPEN'}
            </span>
          </div>
          <div className="text-[9px] font-mono text-slate-300 truncate">
            Depth -{gate.depthDb} dB
          </div>
          <div className="inline-flex items-center gap-0.5 text-[8px] font-mono text-emerald-300/85 group-hover:text-emerald-200">
            Tap to edit <ArrowRight className="w-2.5 h-2.5" />
          </div>
        </div>
      </button>

      <button
        type="button"
        onClick={() => onSelectSubView('comp')}
        className={`group rounded-lg bg-[#0d1320] border p-2 text-left flex items-center gap-2 transition-colors cursor-pointer ${
          activeSubView === 'comp'
            ? 'border-amber-400 ring-1 ring-amber-400/50'
            : 'border-slate-800 hover:border-amber-500/70'
        }`}
      >
        <svg viewBox={`0 0 ${miniW} ${miniH}`} className="w-[72px] h-[42px] shrink-0 rounded bg-[#05080f] border border-slate-800/90" aria-hidden="true">
          <line x1={cx(COMP_MIN_SQ)} y1={cy(COMP_MIN_SQ)} x2={cx(COMP_MAX_SQ)} y2={cy(COMP_MAX_SQ)} stroke="#334155" strokeWidth="1" strokeDasharray="2 2" />
          <path d={compPath} fill="none" stroke={channel.compOn ? '#fbbf24' : '#64748b'} strokeWidth="1.8" />
          {hasSignal && (
            <circle
              cx={cx(compDotSq)}
              cy={cy(channel.compOn ? compOutputSq(compDotSq, comp.thresholdSq, comp.ratio, comp.knee, comp.makeupDb) : compDotSq)}
              r="2.6"
              fill={grDb > 0.5 ? '#fcd34d' : '#7dd3fc'}
            />
          )}
        </svg>
        <div className="min-w-0 flex-1 space-y-0.5">
          <div className="flex items-center justify-between gap-1">
            <span className="text-[10px] font-mono font-bold uppercase text-amber-400 whitespace-nowrap">
              Comp
            </span>
            <span className="px-1 rounded bg-slate-800 text-[8px] font-mono font-bold text-cyan-200">
              {comp.mode}
            </span>
          </div>
          <div className="flex items-center justify-between text-[9px] font-mono gap-1">
            <span className="text-slate-300">{formatRatioDisplay(comp.ratio, true)}</span>
            <span className={grDb > 0 ? 'text-amber-300 font-bold' : 'text-slate-500'}>
              GR -{grDb.toFixed(1)}
            </span>
          </div>
          <div className="inline-flex items-center gap-0.5 text-[8px] font-mono text-amber-300/85 group-hover:text-amber-200">
            Tap to edit <ArrowRight className="w-2.5 h-2.5" />
          </div>
        </div>
      </button>

      <button
        type="button"
        onClick={() => onSelectSubView('delay')}
        className={`group rounded-lg bg-[#0d1320] border p-2 text-left flex items-center gap-2 transition-colors cursor-pointer ${
          activeSubView === 'delay'
            ? 'border-violet-400 ring-1 ring-violet-400/50'
            : 'border-slate-800 hover:border-violet-500/70'
        }`}
      >
        <div className="w-[72px] h-[42px] shrink-0 rounded bg-[#05080f] border border-slate-800/90 px-1.5 flex flex-col justify-center gap-1">
          <div className="h-2.5 w-full rounded bg-slate-900 border border-slate-800 overflow-hidden">
            <div
              className="h-full bg-violet-400 transition-all"
              style={{ width: `${delayPct}%` }}
            />
          </div>
          <div className="flex justify-between text-[6px] font-mono text-slate-500 leading-none">
            <span>0</span>
            <span>25</span>
            <span>50ms</span>
          </div>
        </div>
        <div className="min-w-0 flex-1 space-y-0.5">
          <div className="flex items-center justify-between gap-1">
            <span className="text-[10px] font-mono font-bold uppercase text-violet-400">
              Delay
            </span>
            <span className="text-[9px] font-mono font-bold text-violet-200">
              {channel.delayMs.toFixed(1)}ms
            </span>
          </div>
          <div className="text-[9px] font-mono text-slate-300 whitespace-nowrap">
            {(channel.delayMs * FT_PER_MS).toFixed(1)} ft / {(channel.delayMs * M_PER_MS).toFixed(1)} m
          </div>
          <div className="inline-flex items-center gap-0.5 text-[8px] font-mono text-violet-300/85 group-hover:text-violet-200">
            Tap to edit <ArrowRight className="w-2.5 h-2.5" />
          </div>
        </div>
      </button>
    </div>
  );
}
