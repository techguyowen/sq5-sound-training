import { useId, useMemo, useRef, useState, type PointerEvent } from 'react';
import type { PEQBand, SQ5Channel } from '../../types/domain';
import { formatFreq, PEQ_COLORS } from './simulatorConfig';

export interface PEQCurveSvgProps {
  channel: SQ5Channel;
  onBandChange?: (bandLabel: PEQBand['label'], patch: Partial<PEQBand>) => void;
  heightClass?: string;
}

const WIDTH = 440;
const HEIGHT = 148;
const MIN_LOG = Math.log10(20);
const MAX_LOG = Math.log10(20000);
const LOG_SPAN = MAX_LOG - MIN_LOG;
const GRID_FREQS = [50, 100, 200, 500, 1000, 2000, 5000, 10000] as const;
const GRID_DBS = [-12, -6, 0, 6, 12] as const;

function freqToX(hz: number): number {
  return ((Math.log10(Math.max(20, Math.min(20000, hz))) - MIN_LOG) / LOG_SPAN) * WIDTH;
}

function xToFreq(x: number): number {
  const clampedX = Math.max(0, Math.min(WIDTH, x));
  const raw = Math.pow(10, MIN_LOG + (clampedX / WIDTH) * LOG_SPAN);
  if (raw < 200) return Math.round(raw / 5) * 5;
  if (raw < 1000) return Math.round(raw / 10) * 10;
  if (raw < 5000) return Math.round(raw / 50) * 50;
  return Math.round(raw / 100) * 100;
}

function dbToY(db: number): number {
  return ((18 - Math.max(-18, Math.min(18, db))) / 36) * HEIGHT;
}

function yToDb(y: number): number {
  const clampedY = Math.max(0, Math.min(HEIGHT, y));
  const raw = 18 - (clampedY / HEIGHT) * 36;
  const clamped = Math.max(-15, Math.min(15, raw));
  return Math.round(clamped * 2) / 2;
}

function butterworthHpfDb(freqHz: number, cutoffHz: number, slopeDb: 12 | 18 | 24): number {
  const order = slopeDb / 6;
  const ratio = Math.min(1000, Math.max(20, cutoffHz) / Math.max(1, freqHz));
  return -10 * Math.log10(1 + Math.pow(ratio, 2 * order));
}

function peakingBellDb(freqHz: number, centerHz: number, gainDb: number, q: number): number {
  const octaves = Math.log2(freqHz / Math.max(20, centerHz));
  const bw = 1 / Math.max(0.3, q);
  return gainDb / (1 + Math.pow(octaves / (bw * 0.65), 2));
}

export function PEQCurveSvg({ channel, onBandChange, heightClass = 'h-36' }: PEQCurveSvgProps) {
  const gradientId = useId();
  const svgRef = useRef<SVGSVGElement | null>(null);
  const [draggingBand, setDraggingBand] = useState<PEQBand['label'] | null>(null);
  const interactive = Boolean(onBandChange);

  const clientToSvg = (clientX: number, clientY: number): { x: number; y: number } | null => {
    const svg = svgRef.current;
    if (!svg) return null;
    const ctm = svg.getScreenCTM();
    if (ctm) {
      const pt = svg.createSVGPoint();
      pt.x = clientX;
      pt.y = clientY;
      const local = pt.matrixTransform(ctm.inverse());
      return { x: local.x, y: local.y };
    }
    const rect = svg.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return null;
    return {
      x: ((clientX - rect.left) / rect.width) * WIDTH,
      y: ((clientY - rect.top) / rect.height) * HEIGHT,
    };
  };

  const updateBandFromPointer = (bandLabel: PEQBand['label'], clientX: number, clientY: number) => {
    if (!onBandChange) return;
    const pos = clientToSvg(clientX, clientY);
    if (!pos) return;
    onBandChange(bandLabel, {
      freqHz: xToFreq(pos.x),
      gainDb: yToDb(pos.y),
    });
  };

  const handlePointerDown = (e: PointerEvent<SVGGElement>, bandLabel: PEQBand['label']) => {
    if (!onBandChange) return;
    e.preventDefault();
    e.stopPropagation();
    e.currentTarget.setPointerCapture(e.pointerId);
    setDraggingBand(bandLabel);
    updateBandFromPointer(bandLabel, e.clientX, e.clientY);
  };

  const handlePointerMove = (e: PointerEvent<SVGGElement>, bandLabel: PEQBand['label']) => {
    if (draggingBand !== bandLabel || !onBandChange) return;
    e.preventDefault();
    updateBandFromPointer(bandLabel, e.clientX, e.clientY);
  };

  const handlePointerEnd = (e: PointerEvent<SVGGElement>, bandLabel: PEQBand['label']) => {
    if (draggingBand !== bandLabel) return;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    setDraggingBand(null);
  };

  const pathData = useMemo(() => {
    const steps = 160;
    const pts: string[] = [];
    for (let i = 0; i <= steps; i += 1) {
      const f = Math.pow(10, MIN_LOG + (i / steps) * LOG_SPAN);
      let db = 0;

      if (channel.hpfOn) {
        db += butterworthHpfDb(f, channel.hpfHz, channel.hpfSlopeDb);
      }

      if (channel.peqOn) {
        for (const band of channel.peqBands) {
          db += peakingBellDb(f, band.freqHz, band.gainDb, band.q);
        }
      }

      const x = freqToX(f);
      const y = dbToY(db);
      pts.push(`${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`);
    }
    return pts.join(' ');
  }, [channel.hpfOn, channel.hpfHz, channel.hpfSlopeDb, channel.peqOn, channel.peqBands]);

  const fillData = `${pathData} L ${WIDTH} ${dbToY(0).toFixed(1)} L 0 ${dbToY(0).toFixed(1)} Z`;
  const activeDragBand = draggingBand
    ? channel.peqBands.find((b) => b.label === draggingBand) ?? null
    : null;

  return (
    <div className="relative">
      <svg
        ref={svgRef}
        viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
        className={`w-full ${heightClass} rounded-lg bg-[#05080f] border border-slate-800 print:bg-white print:border-slate-500 ${interactive ? 'touch-none select-none' : ''}`}
        role={interactive ? 'group' : 'img'}
        aria-label={`PEQ frequency response for ${channel.name}${channel.hpfOn ? `, HPF ${channel.hpfHz} Hz at ${channel.hpfSlopeDb} dB per octave` : ''}${interactive ? '. Drag band dots to adjust frequency and gain.' : ''}`}
      >
        <defs>
          <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#00b4d8" stopOpacity="0.28" />
            <stop offset="100%" stopColor="#00b4d8" stopOpacity="0.02" />
          </linearGradient>
        </defs>

        {GRID_FREQS.map((f) => {
          const x = freqToX(f);
          return (
            <g key={f}>
              <line x1={x} y1={0} x2={x} y2={HEIGHT} stroke="#1e293b" strokeWidth="1" />
              <text x={x + 2} y={HEIGHT - 4} fill="#94a3b8" fontSize="8" fontFamily="monospace">
                {formatFreq(f)}
              </text>
            </g>
          );
        })}

        {GRID_DBS.map((db) => {
          const y = dbToY(db);
          return (
            <g key={db}>
              <line
                x1={0}
                y1={y}
                x2={WIDTH}
                y2={y}
                stroke={db === 0 ? '#475569' : '#162033'}
                strokeWidth={db === 0 ? '1.2' : '1'}
                strokeDasharray={db === 0 ? undefined : '3 3'}
              />
              <text x={4} y={y - 2} fill="#94a3b8" fontSize="8" fontFamily="monospace">
                {db > 0 ? `+${db}` : db}
              </text>
            </g>
          );
        })}

        {channel.hpfOn && (
          <g>
            <line
              x1={freqToX(channel.hpfHz)}
              y1={0}
              x2={freqToX(channel.hpfHz)}
              y2={HEIGHT}
              stroke="#f59e0b"
              strokeWidth="1.3"
              strokeDasharray="4 3"
            />
            <text
              x={Math.min(WIDTH - 52, freqToX(channel.hpfHz) + 4)}
              y={12}
              fill="#fbbf24"
              fontSize="8"
              fontFamily="monospace"
              fontWeight="bold"
            >
              {channel.hpfHz}Hz · {channel.hpfSlopeDb}dB
            </text>
          </g>
        )}

        <path d={fillData} fill={`url(#${gradientId})`} />
        <path
          d={pathData}
          fill="none"
          stroke={channel.peqOn || channel.hpfOn ? '#38bdf8' : '#64748b'}
          strokeWidth="2.2"
        />

        {channel.peqBands.map((band) => {
          const cx = freqToX(band.freqHz);
          const isDragging = draggingBand === band.label;
          const cy = dbToY(channel.peqOn || isDragging ? band.gainDb : 0);
          const color = channel.peqOn ? PEQ_COLORS[band.label] : '#94a3b8';

          return (
            <g
              key={band.label}
              onPointerDown={interactive ? (e) => handlePointerDown(e, band.label) : undefined}
              onPointerMove={interactive ? (e) => handlePointerMove(e, band.label) : undefined}
              onPointerUp={interactive ? (e) => handlePointerEnd(e, band.label) : undefined}
              onPointerCancel={interactive ? (e) => handlePointerEnd(e, band.label) : undefined}
              className={interactive ? (isDragging ? 'cursor-grabbing' : 'cursor-grab') : undefined}
            >
              {interactive && <circle cx={cx} cy={cy} r="13" fill="transparent" />}
              {isDragging && (
                <circle cx={cx} cy={cy} r="9" fill={color} opacity="0.28" />
              )}
              <circle
                cx={cx}
                cy={cy}
                r={isDragging ? '6.5' : interactive ? '5.5' : '4.5'}
                fill={channel.peqOn ? PEQ_COLORS[band.label] : '#64748b'}
                stroke="#05080f"
                strokeWidth="1.5"
              />
              <text
                x={cx}
                y={Math.max(10, cy - (isDragging ? 10 : 8))}
                textAnchor="middle"
                fill={color}
                fontSize="8"
                fontFamily="monospace"
                fontWeight="bold"
              >
                {band.label}
              </text>
            </g>
          );
        })}

        {interactive && activeDragBand && (
          <g pointerEvents="none">
            <rect
              x={WIDTH - 122}
              y={6}
              width={116}
              height={16}
              rx="3"
              fill="#0f172a"
              stroke={PEQ_COLORS[activeDragBand.label]}
              strokeWidth="1"
            />
            <text
              x={WIDTH - 64}
              y={17}
              textAnchor="middle"
              fill="#f8fafc"
              fontSize="8"
              fontFamily="monospace"
              fontWeight="bold"
            >
              {activeDragBand.label} · {formatFreq(activeDragBand.freqHz)}Hz ·{' '}
              {activeDragBand.gainDb > 0 ? `+${activeDragBand.gainDb.toFixed(1)}` : activeDragBand.gainDb.toFixed(1)}dB
            </text>
          </g>
        )}
      </svg>

      {interactive && (
        <div className="flex flex-wrap items-center justify-between gap-1 px-1 pt-0.5 text-[9px] font-mono text-slate-400">
          <span>Drag dots on graph to adjust Freq &amp; Gain</span>
          {!channel.peqOn && (
            <span className="text-amber-300">PEQ bypassed — toggle IN to hear changes</span>
          )}
        </div>
      )}
    </div>
  );
}
