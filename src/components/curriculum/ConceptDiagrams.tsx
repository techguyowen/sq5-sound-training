import { useMemo, useRef, useState, type KeyboardEvent, type PointerEvent as ReactPointerEvent } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  GitBranch,
  Lock,
  Mic,
  Network,
  RotateCcw,
  Shield,
  Sliders,
  Volume2,
  VolumeX,
} from 'lucide-react';

function handleButtonKeyDown(e: KeyboardEvent<SVGElement>, action: () => void) {
  if (e.key === 'Enter' || e.key === ' ') {
    e.preventDefault();
    action();
  }
}

/* ============================================================================
 * 1. PolarPatternsDiagram
 * ============================================================================ */

type PolarPatternId = 'cardioid' | 'supercardioid' | 'omni';

interface PolarPatternSpec {
  id: PolarPatternId;
  label: string;
  shortLabel: string;
  nullLabel: string;
  examples: string;
  stageTip: string;
  sensitivity: (angleDeg: number) => number;
}

const POLAR_PATTERNS: PolarPatternSpec[] = [
  {
    id: 'cardioid',
    label: 'Cardioid (180° null)',
    shortLabel: 'Cardioid',
    nullLabel: '180° dead spot',
    examples: 'Shure SM58, SM57, Sennheiser e835',
    stageTip: 'Place floor wedges directly behind the mic (180°) for maximum rejection before feedback.',
    sensitivity: (deg) => Math.abs(0.5 + 0.5 * Math.cos((deg * Math.PI) / 180)),
  },
  {
    id: 'supercardioid',
    label: 'Supercardioid — e945 / Beta 58A (125° null + rear lobe!)',
    shortLabel: 'Supercardioid',
    nullLabel: '125° / 235° nulls',
    examples: 'Sennheiser e945, Shure Beta 58A',
    stageTip: 'Do NOT put a single wedge straight behind at 180° — the rear lobe hears it! Angle wedges off-axis at ~125° or 235°.',
    sensitivity: (deg) => Math.abs(0.37 + 0.63 * Math.cos((deg * Math.PI) / 180)),
  },
  {
    id: 'omni',
    label: 'Omni (360° pickup)',
    shortLabel: 'Omni',
    nullLabel: 'No null (360°)',
    examples: 'Round lavaliers, choir boundary mics',
    stageTip: 'Hears evenly from every angle. Great for natural speech, poor near loud floor wedges or drums — keep gain conservative.',
    sensitivity: () => 1,
  },
];

const WEDGE_PRESETS = [
  { label: '180° Rear', angle: 180 },
  { label: '125° Null', angle: 125 },
  { label: '235° Null', angle: 235 },
  { label: '90° Side', angle: 90 },
  { label: '0° Front', angle: 0 },
];

export function PolarPatternsDiagram() {
  const [patternId, setPatternId] = useState<PolarPatternId>('supercardioid');
  const [wedgeAngle, setWedgeAngle] = useState<number>(180);
  const svgRef = useRef<SVGSVGElement | null>(null);
  const draggingRef = useRef(false);

  const spec = POLAR_PATTERNS.find((p) => p.id === patternId) ?? POLAR_PATTERNS[0];
  const sens = spec.sensitivity(wedgeAngle);
  const dbAtten = sens <= 0.01 ? -40 : 20 * Math.log10(sens);

  const risk =
    sens <= 0.22
      ? { label: 'SAFE', badge: 'badge-emerald', stroke: 'var(--accent-emerald)', detail: 'Monitor sits inside or right next to the rejection null.' }
      : sens <= 0.58
        ? { label: 'CAUTION', badge: 'badge-amber', stroke: 'var(--accent-amber)', detail: 'Moderate pickup — watch for ringiness as you raise monitor or PA gain.' }
        : { label: 'HOWL RISK', badge: 'badge-rose', stroke: 'var(--accent-crimson)', detail: 'Strong mic pickup of the floor wedge — high feedback risk!' };

  const cx = 160;
  const cy = 152;
  const maxR = 104;

  // 0° is straight up (front / vocalist mouth), rotating clockwise.
  const angleToXY = (deg: number, radius: number) => {
    const rad = ((deg - 90) * Math.PI) / 180;
    return { x: cx + Math.cos(rad) * radius, y: cy + Math.sin(rad) * radius };
  };

  const patternPath = useMemo(() => {
    const pts: string[] = [];
    for (let deg = 0; deg <= 360; deg += 3) {
      const r = spec.sensitivity(deg) * maxR;
      const { x, y } = angleToXY(deg, r);
      pts.push(`${deg === 0 ? 'M' : 'L'}${x.toFixed(1)},${y.toFixed(1)}`);
    }
    return `${pts.join(' ')} Z`;
  }, [spec]);

  const updateAngleFromPointer = (e: ReactPointerEvent<SVGSVGElement>) => {
    const svg = svgRef.current;
    if (!svg) return;
    const rect = svg.getBoundingClientRect();
    const px = ((e.clientX - rect.left) / rect.width) * 320;
    const py = ((e.clientY - rect.top) / rect.height) * 304;
    const raw = (Math.atan2(py - cy, px - cx) * 180) / Math.PI + 90;
    const normalized = (Math.round(raw) % 360 + 360) % 360;
    setWedgeAngle(normalized);
  };

  const wedgePos = angleToXY(wedgeAngle, maxR + 18);
  const hitPos = angleToXY(wedgeAngle, sens * maxR);

  return (
    <div className="panel-card rounded-xl p-4 sm:p-5 space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <div className="text-xs font-mono uppercase tracking-wider text-[var(--cyan-text)]">
            Interactive Polar Plot • Drag Wedge or Use Slider
          </div>
          <h4 className="text-sm font-bold text-[var(--text-primary)]">Mic Polar Patterns &amp; Floor Wedge Feedback Risk</h4>
        </div>
        <span className={`px-2.5 py-1 rounded-md text-xs font-mono font-bold ${risk.badge}`}>
          {risk.label} ({sens <= 0.01 ? '≤ -40' : dbAtten.toFixed(1)} dB)
        </span>
      </div>

      <div className="flex flex-wrap gap-1.5">
        {POLAR_PATTERNS.map((p) => {
          const active = p.id === patternId;
          return (
            <button
              key={p.id}
              type="button"
              onClick={() => setPatternId(p.id)}
              aria-pressed={active}
              className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold border transition-colors ${
                active
                  ? 'bg-sky-700 border-sky-700 text-white'
                  : 'bg-[var(--bg-elevated)] border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              {p.label}
            </button>
          );
        })}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-[310px_1fr] gap-4 items-center">
        <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-2 flex justify-center">
          <svg
            ref={svgRef}
            viewBox="0 0 320 304"
            className="w-full max-w-[296px] h-auto touch-none select-none cursor-crosshair"
            role="img"
            aria-label={`Polar pattern graph for ${spec.shortLabel} with floor wedge at ${wedgeAngle} degrees`}
            onPointerDown={(e) => {
              draggingRef.current = true;
              e.currentTarget.setPointerCapture(e.pointerId);
              updateAngleFromPointer(e);
            }}
            onPointerMove={(e) => {
              if (!draggingRef.current) return;
              updateAngleFromPointer(e);
            }}
            onPointerUp={() => {
              draggingRef.current = false;
            }}
            onPointerCancel={() => {
              draggingRef.current = false;
            }}
          >
            {[0.25, 0.5, 0.75, 1].map((ring) => (
              <circle
                key={ring}
                cx={cx}
                cy={cy}
                r={maxR * ring}
                fill="none"
                stroke="var(--border-subtle)"
                strokeDasharray={ring === 1 ? undefined : '3 3'}
              />
            ))}

            {[0, 90, 180, 270].map((deg) => {
              const p2 = angleToXY(deg, maxR + 6);
              const labelPos = angleToXY(deg, maxR + 18);
              return (
                <g key={deg}>
                  <line x1={cx} y1={cy} x2={p2.x} y2={p2.y} stroke="var(--border-subtle)" />
                  <text
                    x={labelPos.x}
                    y={labelPos.y + 3}
                    textAnchor="middle"
                    fontSize="9"
                    fontFamily="monospace"
                    fill="var(--text-muted)"
                  >
                    {deg === 0 ? '0° Front' : `${deg}°`}
                  </text>
                </g>
              );
            })}

            {patternId === 'supercardioid' &&
              [125, 235].map((nullDeg) => {
                const nPos = angleToXY(nullDeg, maxR);
                return (
                  <g key={nullDeg}>
                    <line
                      x1={cx}
                      y1={cy}
                      x2={nPos.x}
                      y2={nPos.y}
                      stroke="var(--accent-emerald)"
                      strokeWidth="1.5"
                      strokeDasharray="4 3"
                    />
                    <text
                      x={angleToXY(nullDeg, maxR + 14).x}
                      y={angleToXY(nullDeg, maxR + 14).y + 3}
                      textAnchor="middle"
                      fontSize="8"
                      fontWeight="700"
                      fontFamily="monospace"
                      fill="var(--emerald-text)"
                    >
                      {nullDeg}°
                    </text>
                  </g>
                );
              })}

            <path
              d={patternPath}
              fill="var(--cyan-bg)"
              stroke="var(--accent-cyan)"
              strokeWidth="2.5"
              strokeLinejoin="round"
            />

            <line
              x1={cx}
              y1={cy}
              x2={wedgePos.x}
              y2={wedgePos.y}
              stroke={risk.stroke}
              strokeWidth="1.75"
              strokeDasharray="4 2"
            />

            <circle cx={cx} cy={cy} r="6" fill="var(--text-primary)" stroke="var(--bg-surface)" strokeWidth="2" />
            <text x={cx} y={cy - 10} textAnchor="middle" fontSize="8" fontWeight="700" fill="var(--text-primary)">
              MIC
            </text>

            <circle cx={hitPos.x} cy={hitPos.y} r="4.5" fill={risk.stroke} stroke="var(--bg-surface)" strokeWidth="1.5" />

            <g transform={`translate(${wedgePos.x}, ${wedgePos.y}) rotate(${wedgeAngle})`}>
              <rect x="-15" y="-9" width="30" height="18" rx="4" fill={risk.stroke} stroke="var(--bg-surface)" strokeWidth="1.5" />
              <text x="0" y="3" textAnchor="middle" fontSize="7" fontWeight="700" fill="#ffffff" fontFamily="monospace">
                WDG
              </text>
            </g>
          </svg>
        </div>

        <div className="space-y-3">
          <div className="console-elevated rounded-lg p-3.5 space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="font-semibold text-[var(--text-primary)] flex items-center gap-1.5">
                <Mic className="w-3.5 h-3.5 text-[var(--cyan-text)]" />
                Floor Wedge Angle
              </span>
              <span className="font-mono font-bold text-[var(--cyan-text)]">{wedgeAngle}°</span>
            </div>
            <input
              type="range"
              min={0}
              max={360}
              step={1}
              value={wedgeAngle}
              aria-label="Floor wedge angle in degrees around the microphone"
              onChange={(e) => setWedgeAngle(Number(e.target.value))}
              className="w-full accent-sky-600"
            />
            <div className="flex flex-wrap gap-1.5 pt-1">
              {WEDGE_PRESETS.map((preset) => (
                <button
                  key={preset.label}
                  type="button"
                  onClick={() => setWedgeAngle(preset.angle)}
                  aria-pressed={wedgeAngle === preset.angle}
                  className={`px-2 py-1 rounded text-[11px] font-mono font-semibold border transition-colors ${
                    wedgeAngle === preset.angle
                      ? 'badge-cyan'
                      : 'bg-[var(--bg-surface)] border-[var(--border-subtle)] text-[var(--text-secondary)]'
                  }`}
                >
                  {preset.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div className="console-elevated rounded-lg p-2.5">
              <div className="text-[10px] font-mono uppercase text-[var(--text-muted)]">Relative Pickup</div>
              <div className="text-sm font-mono font-bold text-[var(--text-primary)]">
                {Math.round(sens * 100)}% ({sens <= 0.01 ? '≤ -40' : dbAtten.toFixed(1)} dB)
              </div>
            </div>
            <div className="console-elevated rounded-lg p-2.5">
              <div className="text-[10px] font-mono uppercase text-[var(--text-muted)]">Best Null Zone</div>
              <div className="text-sm font-mono font-bold text-[var(--emerald-text)]">{spec.nullLabel}</div>
            </div>
          </div>

          <div className={`rounded-lg p-3 text-xs space-y-1 ${sens <= 0.22 ? 'callout-emerald' : sens <= 0.58 ? 'callout-amber' : 'callout-rose'}`}>
            <div className="font-bold">Feedback Risk: {risk.label}</div>
            <div>{risk.detail}</div>
          </div>

          <div className="text-xs px-3 py-2 rounded-lg bg-[var(--bg-elevated)] border border-[var(--border-subtle)] text-[var(--text-secondary)] space-y-1">
            <div>
              <span className="font-semibold text-[var(--text-primary)]">Common Mics: </span>
              {spec.examples}
            </div>
            <div>
              <span className="font-semibold text-[var(--emerald-text)]">Stage Rule: </span>
              {spec.stageTip}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
 * 2. TroubleshootingTreeDiagram
 * ============================================================================ */

interface TreeOption {
  label: string;
  nextId: string;
}

interface TreeNode {
  id: string;
  phase: 'start' | 'input' | 'output' | 'action';
  title: string;
  question: string;
  sq5Where: string;
  tip?: string;
  options?: TreeOption[];
}

const TROUBLESHOOT_NODES: Record<string, TreeNode> = {
  start: {
    id: 'start',
    phase: 'start',
    title: 'Half-Split: Is the Channel Meter Moving on SQ-5?',
    question: 'Look at the channel RGB chromatic meter LED (or press PAFL and check the 12-segment meter) while someone speaks or plays.',
    sq5Where: 'Channel Strip Meter LED / PAFL → 12-Seg Meter',
    tip: 'Half-splitting cuts your search in half in 2 seconds: NO meter = problem is BEFORE the console. YES meter = problem is INSIDE/AFTER the console.',
    options: [
      { label: 'NO — Meter is dark / dead', nextId: 'in-mic' },
      { label: 'YES — Meter bounces normally', nextId: 'out-pafl' },
    ],
  },
  'in-mic': {
    id: 'in-mic',
    phase: 'input',
    title: 'Input Step 1: Mic Power, Battery & Switch',
    question: 'For wireless mics, is the transmitter powered on with fresh batteries and NOT muted? For wired mics, is the switch ON?',
    sq5Where: 'Stage / Beltpack / Receiver RF & AF LEDs',
    options: [
      { label: 'Fixed — sound is back!', nextId: 'done-fixed' },
      { label: 'Still dead — check cable', nextId: 'in-cable' },
    ],
  },
  'in-cable': {
    id: 'in-cable',
    phase: 'input',
    title: 'Input Step 2: Cable, DI Box & Stagebox Socket',
    question: 'Confirm the XLR/TRS cable is clicked fully into the mic/DI and the exact numbered socket on the DX168 / AR2412 / Local rear panel. Swap in a known-good cable if unsure.',
    sq5Where: 'Stagebox Socket Label vs. Patch Sheet',
    options: [
      { label: 'Fixed — loose/bad cable', nextId: 'done-fixed' },
      { label: 'Still dead — check +48V', nextId: 'in-48v' },
    ],
  },
  'in-48v': {
    id: 'in-48v',
    phase: 'input',
    title: 'Input Step 3: +48V Phantom Power (Condensers & Active DIs)',
    question: 'If it is a condenser mic or active DI, press SEL on the channel and hold +48V on the left preamp strip to engage phantom power.',
    sq5Where: 'SEL → Processing → Preamp → +48V (Hold to Toggle)',
    tip: 'Dynamic mics (SM58/e945) do not need +48V, though balanced modern dynamics tolerate it safely.',
    options: [
      { label: 'Fixed — +48V was OFF', nextId: 'done-fixed' },
      { label: 'Still dead — check SLink / I/O', nextId: 'in-slink' },
    ],
  },
  'in-slink': {
    id: 'in-slink',
    phase: 'input',
    title: 'Input Step 4: SLink Link, Input Patch & Gain',
    question: 'Check the SLink LED on rear of SQ-5 and stagebox. Open I/O → Inputs: is this channel patched to SLink/Local — or accidentally left on USB from Virtual Soundcheck? Confirm Preamp Gain is raised (and Pad is off).',
    sq5Where: 'I/O → Inputs → Local / SLink / USB',
    tip: 'Single most common Sunday surprise after mid-week training: channels still patched to USB 1–32!',
    options: [
      { label: 'Done — check fixed result', nextId: 'done-input' },
    ],
  },
  'out-pafl': {
    id: 'out-pafl',
    phase: 'output',
    title: 'Output Step 1: Can You Hear It in PAFL Headphones?',
    question: 'Press the amber PAFL button on the channel and listen on headphones (phones knob up gently).',
    sq5Where: 'Channel PAFL (Amber) → Top-Right 1/4" Phones Jack (deck surface)',
    options: [
      { label: 'YES — sounds clean in phones', nextId: 'out-mute' },
      { label: 'NO — silent even in PAFL', nextId: 'in-slink' },
    ],
  },
  'out-mute': {
    id: 'out-mute',
    phase: 'output',
    title: 'Output Step 2: Channel MUTE, Mute Group & DCA Mute',
    question: 'Check the red MUTE key. Solid red = channel muted directly. Short flashing red = silenced by an active Mute Group or DCA Mute! Long flash = both muted.',
    sq5Where: 'Channel MUTE Key / SoftKeys / Example Custom Layer F (DCAs)',
    tip: 'On a custom desk layout, Layer F often holds DCAs; in this app’s simulator, Layer F is Sermon & Prayer.',
    options: [
      { label: 'Fixed — was muted / MG active', nextId: 'done-fixed' },
      { label: 'Unmuted — check LR / Aux mix', nextId: 'out-mix' },
    ],
  },
  'out-mix': {
    id: 'out-mix',
    phase: 'output',
    title: 'Output Step 3: Mix Select (LR vs Aux) & Bus Assignment',
    question: 'Look at the right-hand Mix Select column — is LR lit (white/cyan) instead of a blue Aux? Is the channel fader up, DCA fader up, and Routing → Assign to Main LR turned ON?',
    sq5Where: 'Mix Select = LR / Routing key → Main LR ON',
    options: [
      { label: 'Fixed — was on Aux / unassigned', nextId: 'done-fixed' },
      { label: 'LR & fader OK — check Outputs', nextId: 'out-patch' },
    ],
  },
  'out-patch': {
    id: 'out-patch',
    phase: 'output',
    title: 'Output Step 4: Output Patch, Matrix Masters & Amps',
    question: 'Check Main LR master fader (not muted / down), any Matrix feeding PA zones, then verify I/O → Outputs → Mix Out goes to the right XLR/SLink sockets. Finally check amp power / speaker breaker.',
    sq5Where: 'I/O → Outputs → Mix Out → Rear XLR / SLink / Amps',
    options: [
      { label: 'View Output Checklist Summary', nextId: 'done-output' },
    ],
  },
  'done-fixed': {
    id: 'done-fixed',
    phase: 'action',
    title: 'Signal Restored — Bring Fader Up Gently',
    question: 'Before walking away, smoothly fade the channel back in (don’t slam it if it was already hot) and jot down what caused it on the booth log.',
    sq5Where: 'Fader to 0 dB target / Post-service note',
  },
  'done-input': {
    id: 'done-input',
    phase: 'action',
    title: 'Input Path Verified',
    question: 'Summary of checks: Mic/Battery/Switch → Cable & DI → +48V Phantom → SLink Sync LED → I/O Inputs (not stuck on USB!) → Preamp Gain. If still dead on one socket, try a spare socket and re-patch in I/O.',
    sq5Where: 'I/O → Inputs & Stagebox spare XLR',
  },
  'done-output': {
    id: 'done-output',
    phase: 'action',
    title: 'Output Path Verified',
    question: 'Summary of checks: PAFL clear → MUTE / MG / DCA clear → LR Mix active & assigned → LR/Aux/Matrix master up → I/O Outputs patched → Amp rack powered & unmuted.',
    sq5Where: 'Routing / I/O Outputs / Amp Rack',
  },
};

export function TroubleshootingTreeDiagram() {
  const [history, setHistory] = useState<string[]>(['start']);
  const currentId = history[history.length - 1];
  const node = TROUBLESHOOT_NODES[currentId] ?? TROUBLESHOOT_NODES.start;

  const badgeByPhase: Record<TreeNode['phase'], string> = {
    start: 'badge-cyan',
    input: 'badge-amber',
    output: 'badge-violet',
    action: 'badge-emerald',
  };

  const phaseLabel: Record<TreeNode['phase'], string> = {
    start: 'Step 0 • Half-Split',
    input: 'Input Branch (Before SQ-5)',
    output: 'Output Branch (Inside / After SQ-5)',
    action: 'Action Summary',
  };

  return (
    <div className="panel-card rounded-xl p-4 sm:p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <div className="text-xs font-mono uppercase tracking-wider text-[var(--cyan-text)] flex items-center gap-1.5">
            <GitBranch className="w-3.5 h-3.5" />
            Interactive Decision Tree • Click Branch
          </div>
          <h4 className="text-sm font-bold text-[var(--text-primary)]">No-Sound Half-Split Troubleshooting Tree</h4>
        </div>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            disabled={history.length <= 1}
            onClick={() => setHistory((prev) => (prev.length > 1 ? prev.slice(0, -1) : prev))}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-semibold border border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-secondary)] disabled:opacity-40"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Back
          </button>
          <button
            type="button"
            onClick={() => setHistory(['start'])}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-semibold border border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset
          </button>
        </div>
      </div>

      {/* Visual Half-Split Overview Breadcrumb */}
      <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-3 space-y-2">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-center text-[11px] font-mono">
          <div className={`px-2 py-1.5 rounded border ${node.phase === 'start' ? 'bg-sky-700 border-sky-700 text-white font-bold' : 'badge-slate'}`}>
            NO SOUND → Meter Moving?
          </div>
          <div className={`px-2 py-1.5 rounded border ${node.phase === 'input' ? 'bg-amber-700 border-amber-700 text-white font-bold' : 'badge-amber opacity-80'}`}>
            NO → Mic / Batt / Cable / +48V / SLink
          </div>
          <div className={`px-2 py-1.5 rounded border ${node.phase === 'output' ? 'bg-violet-700 border-violet-700 text-white font-bold' : 'badge-violet opacity-80'}`}>
            YES → PAFL / Mute / MG / DCA / LR / Amps
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1 text-[10px] font-mono text-[var(--text-muted)]">
          <span>Path:</span>
          {history.map((id, idx) => (
            <span key={`${id}-${idx}`} className="inline-flex items-center gap-1">
              {idx > 0 && <span>→</span>}
              <button
                type="button"
                onClick={() => setHistory((prev) => prev.slice(0, idx + 1))}
                className="underline decoration-dotted hover:text-[var(--text-primary)]"
              >
                {id === 'start' ? 'Start' : TROUBLESHOOT_NODES[id]?.title.split(':')[0] ?? id}
              </button>
            </span>
          ))}
        </div>
      </div>

      <div className="console-elevated rounded-lg p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className={`px-2 py-0.5 rounded text-[11px] font-mono font-bold ${badgeByPhase[node.phase]}`}>
            {phaseLabel[node.phase]}
          </span>
          <span className="text-[11px] font-mono font-semibold text-[var(--cyan-text)]">{node.sq5Where}</span>
        </div>

        <h5 className="text-sm font-bold text-[var(--text-primary)] flex items-center gap-2">
          {node.phase === 'action' ? (
            <CheckCircle2 className="w-4 h-4 text-[var(--emerald-text)] shrink-0" />
          ) : (
            <AlertTriangle className="w-4 h-4 text-[var(--amber-text)] shrink-0" />
          )}
          {node.title}
        </h5>

        <p className="text-xs text-[var(--text-secondary)] leading-relaxed">{node.question}</p>

        {node.tip && (
          <div className="callout-amber rounded px-3 py-2 text-xs">{node.tip}</div>
        )}

        {node.options ? (
          <div className="flex flex-wrap gap-2 pt-1">
            {node.options.map((opt, idx) => (
              <button
                key={opt.label}
                type="button"
                onClick={() => setHistory((prev) => [...prev, opt.nextId])}
                className={`px-3 py-2 rounded-lg text-xs font-bold border transition-colors ${
                  idx === 0
                    ? 'bg-sky-700 border-sky-700 text-white hover:bg-sky-800'
                    : 'bg-[var(--bg-surface)] border-[var(--border-subtle)] text-[var(--text-primary)] hover:border-[var(--accent-cyan)]'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        ) : (
          <div className="callout-emerald rounded-lg px-3 py-2 text-xs font-semibold">
            Decision complete. Click Reset to walk another fault branch.
          </div>
        )}
      </div>
    </div>
  );
}

/* ============================================================================
 * 3. SlinkTopologyDiagram
 * ============================================================================ */

type StageboxMode = 'dx168' | 'ar2412';

interface TopoDetail {
  id: string;
  label: string;
  spec: string;
  note: string;
}

export function SlinkTopologyDiagram() {
  const [boxMode, setBoxMode] = useState<StageboxMode>('dx168');
  const [selectedId, setSelectedId] = useState<string>('me1');

  const isDx = boxMode === 'dx168';

  const details: Record<string, TopoDetail> = {
    stage: {
      id: 'stage',
      label: 'Stage Mics & DI Boxes',
      spec: 'Analog XLR / Balanced TRS',
      note: 'Plug vocals, drums, acoustics, and keys into stagebox preamps. Keep cable runs tidy and label sockets 1–16 clearly.',
    },
    stagebox: {
      id: 'stagebox',
      label: isDx ? 'DX168 Stagebox (96 kHz DX)' : 'AR2412 / AB168 Stagebox (48 kHz dSNAKE)',
      spec: isDx ? '16×8 • 32×32/port @ 96 kHz (64×32 via DX Hub)' : 'AR 24×12 / AB 16×8 • 40×40 @ 48 kHz (SRC inside SLink)',
      note: isDx
        ? 'Native 96 kHz matches SQ-5 FPGA latency! Cascade up to 2× DX168 per port (4× via DX Hub). Preamp gain starts at +5 dB (to +60 dB).'
        : 'Legacy 48 kHz dSNAKE converts cleanly via SQ-5’s SLink sample rate converter. Cannot share the same SLink cable with a DX168.',
    },
    cable: {
      id: 'cable',
      label: 'Shielded Cat5e / Cat6 STP EtherCON',
      spec: 'Max 100 m (328 ft) • Shielded Twisted Pair',
      note: 'Use tour-grade shielded (STP) Cat5e/6 with locking EtherCON shells and grounded shields. Unshielded office cable invites static drops & clicks.',
    },
    sq5: {
      id: 'sq5',
      label: 'SQ-5 Console (128×128 SLink Port)',
      spec: '96 kHz XCVI Core • 1 Protocol per SLink Port',
      note: 'Auto-detects DX, dSNAKE, GX, or gigaACE — ONE protocol per port at a time. Add an optional 2nd SLink card in the 64×64 I/O slot to mix protocols.',
    },
    pa: {
      id: 'pa',
      label: 'Main PA & Subwoofers',
      spec: 'Main LR / Matrices → Stagebox Out or Local XLR',
      note: 'Feed left/right mains and matrix-fed subs/fills from balanced XLR outputs.',
    },
    iems: {
      id: 'iems',
      label: 'IEMs & Floor Wedges (Aux 1–8)',
      spec: 'Pre-Fader Aux Mixes → XLR Out',
      note: 'Musicians get independent stereo or mono Aux sends. Pair with SQ4You app for mobile adjustments.',
    },
    me1: {
      id: 'me1',
      label: 'ME-1 / ME-500 Personal Mixers',
      spec: isDx ? 'WARNING: NO ME Port on DX168!' : 'OK — Dedicated Monitor / ME Port!',
      note: isDx
        ? 'DX168 has NO ME Monitor port and cannot share one SLink cable with ME-1/ME-500. To use ME units, add an AR2412/AB168 Monitor port, a GX4816 DX2/ME port, or a 2nd SLink Option Card.'
        : 'AR2412 and AB168 include a dedicated Monitor port feeding ME-1/ME-500 (via ME-U hub or daisy-chain) over Global Direct Outs (Post-Preamp, Follow Fader OFF).',
    },
    obs: {
      id: 'obs',
      label: 'Livestream Encoder (OBS USB-B)',
      spec: 'USB-B 48 kHz (recommended for OBS)',
      note: 'Dedicated stereo Aux/Matrix patched to USB Out 1–2. Set SQ-5 USB-B to 48 kHz when streaming into Windows OBS.',
    },
    apps: {
      id: 'apps',
      label: 'SQ-MixPad & SQ4You Apps',
      spec: 'Max 8 combined connections (Wi-Fi Router)',
      note: 'Counts ALL MixPad + SQ4You devices together (up to 3 SQ-MixPad on current firmware; 2 on older V1.4 docs — inside the 8 total limit). Once a team exceeds 6–8 users, move musicians to ME-1/ME-500.',
    },
  };

  const active = details[selectedId] ?? details.stagebox;

  return (
    <div className="panel-card rounded-xl p-4 sm:p-5 space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <div className="text-xs font-mono uppercase tracking-wider text-[var(--cyan-text)] flex items-center gap-1.5">
            <Network className="w-3.5 h-3.5" />
            Interactive Signal Topology • Toggle Stagebox
          </div>
          <h4 className="text-sm font-bold text-[var(--text-primary)]">SLink Stagebox, EtherCON &amp; ME-1 Compatibility</h4>
        </div>

        <div className="flex flex-wrap gap-1.5" role="group" aria-label="Stagebox protocol selector">
          <button
            type="button"
            onClick={() => setBoxMode('dx168')}
            aria-pressed={isDx}
            className={`px-2.5 py-1.5 rounded-lg text-xs font-bold border transition-colors ${
              isDx ? 'bg-sky-700 border-sky-700 text-white' : 'bg-[var(--bg-elevated)] border-[var(--border-subtle)] text-[var(--text-secondary)]'
            }`}
          >
            DX168 (96kHz DX)
          </button>
          <button
            type="button"
            onClick={() => setBoxMode('ar2412')}
            aria-pressed={!isDx}
            className={`px-2.5 py-1.5 rounded-lg text-xs font-bold border transition-colors ${
              !isDx ? 'bg-emerald-700 border-emerald-700 text-white' : 'bg-[var(--bg-elevated)] border-[var(--border-subtle)] text-[var(--text-secondary)]'
            }`}
          >
            AR2412 / AB168 (48kHz dSNAKE)
          </button>
        </div>
      </div>

      <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-2 overflow-x-auto">
        <svg viewBox="0 0 760 270" className="w-full min-w-[620px] h-auto" role="img" aria-label="Church SQ-5 SLink network signal topology diagram">
          {/* Connecting lines */}
          <line x1="112" y1="135" x2="155" y2="135" stroke="var(--text-muted)" strokeWidth="2.5" />
          <line x1="295" y1="135" x2="385" y2="135" stroke="var(--accent-cyan)" strokeWidth="3.5" />
          <text x="340" y="121" textAnchor="middle" fontSize="8.5" fontWeight="700" fontFamily="monospace" fill="var(--cyan-text)">
            STP EtherCON
          </text>
          <text x="340" y="150" textAnchor="middle" fontSize="7.5" fontFamily="monospace" fill="var(--text-muted)">
            Cat5e/6 ≤100m
          </text>

          {/* Fan-out lines from SQ-5 */}
          <path d="M515 110 C555 110, 555 36, 588 36" fill="none" stroke="var(--accent-emerald)" strokeWidth="2" />
          <path d="M515 123 C555 123, 555 86, 588 86" fill="none" stroke="var(--accent-cyan)" strokeWidth="2" />
          <path
            d="M515 135 C555 135, 555 136, 588 136"
            fill="none"
            stroke={isDx ? 'var(--accent-crimson)' : 'var(--accent-emerald)'}
            strokeWidth="2.5"
            strokeDasharray={isDx ? '5 4' : undefined}
          />
          <path d="M515 148 C555 148, 555 186, 588 186" fill="none" stroke="var(--accent-amber)" strokeWidth="2" />
          <path d="M515 162 C555 162, 555 236, 588 236" fill="none" stroke="#7c3aed" strokeWidth="2" />

          {/* Stage Mics */}
          <g
            role="button"
            tabIndex={0}
            aria-pressed={selectedId === 'stage'}
            aria-label="Stage Mics and DIs"
            className="cursor-pointer"
            onClick={() => setSelectedId('stage')}
            onKeyDown={(e) => handleButtonKeyDown(e, () => setSelectedId('stage'))}
          >
            <rect
              x="16"
              y="104"
              width="96"
              height="62"
              rx="8"
              fill="var(--bg-surface)"
              stroke={selectedId === 'stage' ? 'var(--accent-cyan)' : 'var(--border-subtle)'}
              strokeWidth={selectedId === 'stage' ? 2.5 : 1.5}
            />
            <text x="64" y="131" textAnchor="middle" fontSize="10" fontWeight="700" fill="var(--text-primary)">
              Stage Mics
            </text>
            <text x="64" y="146" textAnchor="middle" fontSize="9" fill="var(--text-muted)">
              &amp; DI Boxes
            </text>
          </g>

          {/* Stagebox */}
          <g
            role="button"
            tabIndex={0}
            aria-pressed={selectedId === 'stagebox'}
            aria-label={isDx ? 'DX168 stagebox' : 'AR2412 or AB168 stagebox'}
            className="cursor-pointer"
            onClick={() => setSelectedId('stagebox')}
            onKeyDown={(e) => handleButtonKeyDown(e, () => setSelectedId('stagebox'))}
          >
            <rect
              x="155"
              y="92"
              width="140"
              height="86"
              rx="8"
              fill={isDx ? 'var(--cyan-bg)' : 'var(--emerald-bg)'}
              stroke={isDx ? 'var(--accent-cyan)' : 'var(--accent-emerald)'}
              strokeWidth={selectedId === 'stagebox' ? 3 : 2}
            />
            <text x="225" y="120" textAnchor="middle" fontSize="11" fontWeight="800" fill="var(--text-primary)">
              {isDx ? 'DX168' : 'AR2412 / AB168'}
            </text>
            <text x="225" y="136" textAnchor="middle" fontSize="9" fontFamily="monospace" fontWeight="700" fill={isDx ? 'var(--cyan-text)' : 'var(--emerald-text)'}>
              {isDx ? '96 kHz • DX' : '48 kHz • dSNAKE'}
            </text>
            <text x="225" y="152" textAnchor="middle" fontSize="8" fill="var(--text-secondary)">
              {isDx ? '32×32/port (64×32 Hub)' : '40×40 (Built-in SRC)'}
            </text>
            <text x="225" y="167" textAnchor="middle" fontSize="8" fontWeight="700" fill={isDx ? 'var(--rose-text)' : 'var(--emerald-text)'}>
              {isDx ? 'No ME Port' : 'Has Monitor Port'}
            </text>
          </g>

          {/* Clickable cable pill */}
          <g
            role="button"
            tabIndex={0}
            aria-pressed={selectedId === 'cable'}
            aria-label="Shielded Cat5e or Cat6 STP EtherCON cable"
            className="cursor-pointer"
            onClick={() => setSelectedId('cable')}
            onKeyDown={(e) => handleButtonKeyDown(e, () => setSelectedId('cable'))}
          >
            <rect x="304" y="125" width="72" height="20" rx="10" fill="var(--bg-surface)" stroke="var(--accent-cyan)" strokeWidth="1.2" />
            <text x="340" y="138" textAnchor="middle" fontSize="8" fontWeight="700" fontFamily="monospace" fill="var(--cyan-text)">
              SLink
            </text>
          </g>

          {/* SQ-5 */}
          <g
            role="button"
            tabIndex={0}
            aria-pressed={selectedId === 'sq5'}
            aria-label="SQ-5 Console"
            className="cursor-pointer"
            onClick={() => setSelectedId('sq5')}
            onKeyDown={(e) => handleButtonKeyDown(e, () => setSelectedId('sq5'))}
          >
            <rect
              x="385"
              y="88"
              width="130"
              height="94"
              rx="10"
              fill="var(--bg-surface)"
              stroke={selectedId === 'sq5' ? 'var(--accent-cyan)' : 'var(--text-primary)'}
              strokeWidth={selectedId === 'sq5' ? 3 : 2}
            />
            <text x="450" y="120" textAnchor="middle" fontSize="13" fontWeight="800" fill="var(--text-primary)">
              SQ-5
            </text>
            <text x="450" y="137" textAnchor="middle" fontSize="9" fontFamily="monospace" fill="var(--cyan-text)">
              96 kHz XCVI
            </text>
            <text x="450" y="152" textAnchor="middle" fontSize="8" fill="var(--text-muted)">
              SLink 128×128
            </text>
            <text x="450" y="166" textAnchor="middle" fontSize="8" fill="var(--text-muted)">
              1 protocol / port
            </text>
          </g>

          {/* Right-side outputs */}
          {[
            { id: 'pa', y: 16, title: 'Main PA & Subs', sub: 'LR / Matrix XLR', stroke: 'var(--accent-emerald)', fill: 'var(--emerald-bg)' },
            { id: 'iems', y: 66, title: 'IEMs & Wedges', sub: 'Aux 1–8 Pre-Fader', stroke: 'var(--accent-cyan)', fill: 'var(--cyan-bg)' },
            {
              id: 'me1',
              y: 116,
              title: 'ME-1 / ME-500',
              sub: isDx ? '⚠ NO ME PORT!' : '✓ Monitor Port OK',
              stroke: isDx ? 'var(--accent-crimson)' : 'var(--accent-emerald)',
              fill: isDx ? 'var(--rose-bg)' : 'var(--emerald-bg)',
            },
            { id: 'obs', y: 166, title: 'OBS Livestream', sub: 'USB-B 48 kHz', stroke: 'var(--accent-amber)', fill: 'var(--amber-bg)' },
            { id: 'apps', y: 216, title: 'SQ-MixPad / SQ4You', sub: '≤ 8 total Wi-Fi', stroke: '#7c3aed', fill: 'var(--violet-bg)' },
          ].map((node) => (
            <g
              key={node.id}
              role="button"
              tabIndex={0}
              aria-pressed={selectedId === node.id}
              aria-label={`${node.title} ${node.sub}`}
              className="cursor-pointer"
              onClick={() => setSelectedId(node.id)}
              onKeyDown={(e) => handleButtonKeyDown(e, () => setSelectedId(node.id))}
            >
              <rect
                x="588"
                y={node.y}
                width="156"
                height="40"
                rx="7"
                fill={node.fill}
                stroke={node.stroke}
                strokeWidth={selectedId === node.id ? 2.8 : 1.5}
              />
              <text x="666" y={node.y + 17} textAnchor="middle" fontSize="10" fontWeight="700" fill="var(--text-primary)">
                {node.title}
              </text>
              <text
                x="666"
                y={node.y + 31}
                textAnchor="middle"
                fontSize="8.5"
                fontWeight="700"
                fontFamily="monospace"
                fill={node.id === 'me1' && isDx ? 'var(--rose-text)' : node.id === 'me1' ? 'var(--emerald-text)' : 'var(--text-secondary)'}
              >
                {node.sub}
              </text>
            </g>
          ))}
        </svg>
      </div>

      {isDx && (
        <div className="callout-rose rounded-lg px-3.5 py-2.5 text-xs flex items-start gap-2">
          <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
          <div>
            <span className="font-bold">DX168 + ME-1 Warning: </span>
            The DX168 has NO ME Monitor port and cannot share one SLink cable with ME-1/ME-500 personal mixers. Use an AR2412/AB168 Monitor port, a GX4816 DX2/ME port, or a 2nd SLink Option Card.
          </div>
        </div>
      )}

      <div className="console-elevated rounded-lg p-3.5 space-y-1">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="text-xs font-bold text-[var(--text-primary)]">{active.label}</div>
          <div className="text-[11px] font-mono font-semibold text-[var(--cyan-text)]">{active.spec}</div>
        </div>
        <p className="text-xs text-[var(--text-secondary)] leading-relaxed">{active.note}</p>
      </div>
    </div>
  );
}

/* ============================================================================
 * 4. BusDcaMapDiagram
 * ============================================================================ */

type BusMode = 'group' | 'dca' | 'mutegroup';

const BUS_CHANNELS = [
  { id: 'lead', label: 'Lead Vox', baseDb: 0 },
  { id: 'bgv', label: 'BGV', baseDb: -3 },
  { id: 'agtr', label: 'Acoustic', baseDb: -4 },
  { id: 'keys', label: 'Keys', baseDb: -6 },
];

export function BusDcaMapDiagram() {
  const [mode, setMode] = useState<BusMode>('dca');
  const [masterDb, setMasterDb] = useState<number>(0);
  const [groupMuted, setGroupMuted] = useState<boolean>(false);
  const [indMuted, setIndMuted] = useState<Record<string, boolean>>({ bgv: true });

  const toggleIndMute = (id: string) => {
    setIndMuted((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <div className="panel-card rounded-xl p-4 sm:p-5 space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <div className="text-xs font-mono uppercase tracking-wider text-[var(--cyan-text)] flex items-center gap-1.5">
            <Sliders className="w-3.5 h-3.5" />
            Interactive Architecture Comparison
          </div>
          <h4 className="text-sm font-bold text-[var(--text-primary)]">Audio Group vs. DCA vs. Mute Group</h4>
        </div>

        <div className="flex flex-wrap gap-1.5" role="group" aria-label="Control mode">
          {[
            { id: 'group' as const, label: 'Audio Group' },
            { id: 'dca' as const, label: 'DCA' },
            { id: 'mutegroup' as const, label: 'Mute Group' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setMode(tab.id)}
              aria-pressed={mode === tab.id}
              className={`px-2.5 py-1.5 rounded-lg text-xs font-bold border transition-colors ${
                mode === tab.id
                  ? 'bg-sky-700 border-sky-700 text-white'
                  : 'bg-[var(--bg-elevated)] border-[var(--border-subtle)] text-[var(--text-secondary)]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[1fr_240px] gap-4 items-start">
        <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-3 space-y-3">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {BUS_CHANNELS.map((ch) => {
              const isInd = Boolean(indMuted[ch.id]);
              const isGroupSilenced = mode === 'mutegroup' && groupMuted;
              const isLongFlash = isGroupSilenced && isInd;
              const isShortFlash = isGroupSilenced && !isInd;
              const effDb = ch.baseDb + (mode === 'dca' ? masterDb : 0);

              return (
                <div key={ch.id} className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-2.5 space-y-2 text-center">
                  <div className="text-xs font-bold text-[var(--text-primary)]">{ch.label}</div>
                  <div className="text-[10px] font-mono text-[var(--text-muted)]">
                    Base {ch.baseDb === 0 ? '0 dB' : `${ch.baseDb} dB`}
                  </div>

                  {mode === 'dca' && (
                    <div className="badge-cyan rounded px-1.5 py-1 text-[10px] font-mono font-bold">
                      Eff: {effDb > 0 ? `+${effDb}` : effDb} dB
                    </div>
                  )}

                  {mode === 'group' && (
                    <div className="badge-violet rounded px-1.5 py-1 text-[10px] font-mono font-bold">
                      → Summed Bus
                    </div>
                  )}

                  {mode === 'mutegroup' && (
                    <>
                      <button
                        type="button"
                        onClick={() => toggleIndMute(ch.id)}
                        aria-pressed={isInd}
                        className={`w-full py-1 rounded text-[10px] font-mono font-bold border ${
                          isInd ? 'bg-rose-700 border-rose-700 text-white' : 'bg-[var(--bg-elevated)] border-[var(--border-subtle)] text-[var(--text-secondary)]'
                        }`}
                      >
                        {isInd ? 'MUTE: ON' : 'MUTE: OFF'}
                      </button>
                      <div
                        className={`text-[10px] font-mono font-bold px-1.5 py-0.5 rounded ${
                          isLongFlash
                            ? 'badge-rose'
                            : isShortFlash
                              ? 'badge-amber'
                              : isInd
                                ? 'badge-rose'
                                : 'badge-emerald'
                        }`}
                      >
                        {isLongFlash ? 'LONG FLASH' : isShortFlash ? 'SHORT FLASH' : isInd ? 'SOLID RED' : 'LIVE'}
                      </div>
                    </>
                  )}
                </div>
              );
            })}
          </div>

          {/* Visual bus bar */}
          <div className="rounded-lg border border-dashed border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3 flex flex-wrap items-center justify-between gap-2 text-xs">
            {mode === 'group' && (
              <>
                <span className="font-bold text-[var(--violet-text)]">Audio Summing Bus (Stereo Group)</span>
                <span className="font-mono text-[var(--text-secondary)]">
                  4 ch → Group EQ / Comp → Main LR ({masterDb > 0 ? `+${masterDb}` : masterDb} dB bus trim)
                </span>
              </>
            )}
            {mode === 'dca' && (
              <>
                <span className="font-bold text-[var(--cyan-text)]">Remote Control Line Only (No Audio Summing)</span>
                <span className="font-mono text-[var(--text-secondary)]">
                  Each channel stays separate → Main LR + Post-Fader FX ({masterDb > 0 ? `+${masterDb}` : masterDb} dB trim)
                </span>
              </>
            )}
            {mode === 'mutegroup' && (
              <>
                <span className="font-bold text-[var(--amber-text)]">Mute Group Switch (No Audio Summing)</span>
                <span className="font-mono text-[var(--text-secondary)]">
                  Short Flash = MG only • Long Flash = Individual + MG
                </span>
              </>
            )}
          </div>
        </div>

        {/* Master control card */}
        <div className="console-elevated rounded-lg p-3.5 space-y-3">
          {mode !== 'mutegroup' ? (
            <>
              <div className="flex justify-between text-xs">
                <span className="font-bold text-[var(--text-primary)]">
                  {mode === 'dca' ? 'DCA Master Fader' : 'Group Master Fader'}
                </span>
                <span className="font-mono font-bold text-[var(--cyan-text)]">
                  {masterDb > 0 ? `+${masterDb}` : masterDb} dB
                </span>
              </div>
              <input
                type="range"
                min={-18}
                max={6}
                step={1}
                value={masterDb}
                aria-label={mode === 'dca' ? 'DCA master fader offset in decibels' : 'Audio Group master fader in decibels'}
                onChange={(e) => setMasterDb(Number(e.target.value))}
                className="w-full accent-sky-600"
              />
            </>
          ) : (
            <button
              type="button"
              onClick={() => setGroupMuted((v) => !v)}
              aria-pressed={groupMuted}
              className={`w-full py-2.5 px-3 rounded-lg text-xs font-bold flex items-center justify-center gap-2 border transition-colors ${
                groupMuted
                  ? 'bg-rose-700 border-rose-700 text-white'
                  : 'bg-emerald-700 border-emerald-700 text-white'
              }`}
            >
              {groupMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
              {groupMuted ? 'Mute Group: ENGAGED' : 'Mute Group: OPEN'}
            </button>
          )}

          <div className="space-y-1.5 text-[11px]">
            <div className="flex justify-between">
              <span className="text-[var(--text-muted)]">Sums audio?</span>
              <span className="font-mono font-bold text-[var(--text-primary)]">{mode === 'group' ? 'YES' : 'NO'}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[var(--text-muted)]">Shared EQ / Comp?</span>
              <span className="font-mono font-bold text-[var(--text-primary)]">{mode === 'group' ? 'YES' : 'NO'}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[var(--text-muted)]">Follows post-fader FX?</span>
              <span className="font-mono font-bold text-[var(--text-primary)]">
                {mode === 'dca' ? 'YES (tracks ratio!)' : mode === 'group' ? 'No (unless routed)' : 'Only if muted'}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-[var(--text-muted)]">SQ-5 Capacity</span>
              <span className="font-mono font-bold text-[var(--cyan-text)]">
                {mode === 'dca' ? '8 DCAs' : mode === 'group' ? 'Up to 12 Stereo' : '8 Mute Groups'}
              </span>
            </div>
          </div>
        </div>
      </div>

      <div className="text-xs px-3 py-2 rounded-lg bg-[var(--bg-elevated)] border border-[var(--border-subtle)] text-[var(--text-secondary)]">
        {mode === 'group' && (
          <>
            <span className="font-bold text-[var(--violet-text)]">Audio Group Takeaway: </span>
            Use when you want shared processing — like gluing all drums with one bus compressor or carving vocal-bus mud together.
          </>
        )}
        {mode === 'dca' && (
          <>
            <span className="font-bold text-[var(--cyan-text)]">DCA Takeaway: </span>
            Pulling down the Band DCA lowers both the dry instruments AND their post-fader reverb/livestream sends cleanly while keeping each instrument’s individual tone intact.
          </>
        )}
        {mode === 'mutegroup' && (
          <>
            <span className="font-bold text-[var(--amber-text)]">Mute Group Flash Rule: </span>
            When MG is engaged, channels showing a <strong>short flash</strong> come back live when you release MG; channels showing a <strong>long flash</strong> (toggle BGV above!) were already individually muted and stay muted after release.
          </>
        )}
      </div>
    </div>
  );
}

/* ============================================================================
 * 5. SceneProtectionDiagram
 * ============================================================================ */

interface GlobalFilterFlags {
  preamps: boolean;
  ioPatch: boolean;
  auxSends: boolean;
  mixConfig: boolean;
  network: boolean;
}

const FILTER_LABELS: { key: keyof GlobalFilterFlags; label: string; desc: string }[] = [
  { key: 'preamps', label: 'Preamps (Gain / +48V / Pad)', desc: 'Stops recalls from spiking mic gain' },
  { key: 'ioPatch', label: 'I/O Patch', desc: 'Prevents flipping Local/SLink ↔ USB' },
  { key: 'auxSends', label: 'Aux Sends (IEMs)', desc: 'Protects rehearsal SQ4You mixes' },
  { key: 'mixConfig', label: 'Mix Config', desc: 'Blocks Aux ↔ Group bus layout changes' },
  { key: 'network', label: 'Network / IP', desc: 'Keeps Wi-Fi apps connected' },
];

export function SceneProtectionDiagram() {
  const [globalFilter, setGlobalFilter] = useState<GlobalFilterFlags>({
    preamps: true,
    ioPatch: true,
    auxSends: true,
    mixConfig: true,
    network: true,
  });
  const [pastorSafe, setPastorSafe] = useState(true);
  const [recallFilterMutesOnly, setRecallFilterMutesOnly] = useState(false);
  const [scene, setScene] = useState<1 | 2>(1);

  const toggleFilter = (key: keyof GlobalFilterFlags) => {
    setGlobalFilter((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const rows = [
    {
      label: 'Pastor ch1 Fader & Mute',
      s1: '0 dB • LIVE',
      s2: '-∞ • MUTED',
      protected: pastorSafe,
      reason: pastorSafe ? 'Channel Safe (ch1)' : 'Overwritten by Scene 2!',
    },
    {
      label: 'Lead Vox ch3 Fader',
      s1: '0 dB',
      s2: '-12 dB',
      protected: recallFilterMutesOnly,
      reason: recallFilterMutesOnly ? 'Scene 2 Recall Filter' : 'Scene 2 recalled',
    },
    {
      label: 'Lead Vox ch3 Mute',
      s1: 'LIVE',
      s2: 'MUTED',
      protected: false,
      reason: 'Scene 2 recalled',
    },
    {
      label: 'Stagebox Preamp Gains',
      s1: '+32 dB',
      s2: '+18 dB',
      protected: globalFilter.preamps,
      reason: globalFilter.preamps ? 'Global Filter: Preamps' : 'Overwritten by Scene 2!',
    },
    {
      label: 'I/O Input Patch',
      s1: 'Local 1/2/15 + SLink 1–9',
      s2: 'USB 1–12 (VSC)',
      protected: globalFilter.ioPatch,
      reason: globalFilter.ioPatch ? 'Global Filter: I/O Patch' : 'Overwritten — flipped to USB!',
    },
    {
      label: 'IEM Aux 1–4 Sends',
      s1: 'Soundcheck Mix',
      s2: 'Old Default',
      protected: globalFilter.auxSends,
      reason: globalFilter.auxSends ? 'Global Filter: Aux Sends' : 'Overwritten — IEMs wiped!',
    },
    {
      label: 'Mix Config (Aux / Group Split)',
      s1: '8 Aux / 4 Group',
      s2: '12 Aux / 0 Group',
      protected: globalFilter.mixConfig,
      reason: globalFilter.mixConfig ? 'Global Filter: Mix Config' : 'Overwritten — buses rebuilt!',
    },
    {
      label: 'Console Network IP',
      s1: '192.168.1.50',
      s2: 'DHCP Reset',
      protected: globalFilter.network,
      reason: globalFilter.network ? 'Global Filter: Network' : 'Overwritten — apps dropped!',
    },
  ];

  return (
    <div className="panel-card rounded-xl p-4 sm:p-5 space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <div className="text-xs font-mono uppercase tracking-wider text-[var(--cyan-text)] flex items-center gap-1.5">
            <Shield className="w-3.5 h-3.5" />
            Interactive 3-Tier SQ-5 Protection Sandbox
          </div>
          <h4 className="text-sm font-bold text-[var(--text-primary)]">Global Filter vs. Recall Filter vs. Channel Safes</h4>
        </div>
        <div className="flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() => setScene(1)}
            aria-pressed={scene === 1}
            className={`px-2.5 py-1.5 rounded-lg text-xs font-bold border ${
              scene === 1 ? 'bg-slate-700 border-slate-700 text-white' : 'bg-[var(--bg-elevated)] border-[var(--border-subtle)] text-[var(--text-secondary)]'
            }`}
          >
            Scene 1 (Worship)
          </button>
          <button
            type="button"
            onClick={() => setScene(2)}
            aria-pressed={scene === 2}
            className={`px-2.5 py-1.5 rounded-lg text-xs font-bold border ${
              scene === 2 ? 'bg-amber-700 border-amber-700 text-white' : 'bg-[var(--bg-elevated)] border-[var(--border-subtle)] text-[var(--text-primary)] hover:border-[var(--accent-amber)]'
            }`}
          >
            Recall Scene 2 (Sermon)
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        <div className="console-elevated rounded-lg p-3 space-y-2">
          <div className="text-[11px] font-mono uppercase font-bold text-[var(--cyan-text)]">
            1. Scenes &gt; Global Filter
          </div>
          <div className="text-[10px] text-[var(--text-muted)]">Blocks categories across ALL scenes:</div>
          <div className="space-y-1.5">
            {FILTER_LABELS.map((item) => (
              <label key={item.key} className="flex items-start gap-2 text-xs cursor-pointer">
                <input
                  type="checkbox"
                  checked={globalFilter[item.key]}
                  onChange={() => toggleFilter(item.key)}
                  className="mt-0.5 accent-emerald-600"
                />
                <span>
                  <span className="font-semibold text-[var(--text-primary)]">{item.label}</span>
                  <span className="block text-[10px] text-[var(--text-muted)]">{item.desc}</span>
                </span>
              </label>
            ))}
          </div>
        </div>

        <div className="console-elevated rounded-lg p-3 space-y-2">
          <div className="text-[11px] font-mono uppercase font-bold text-[var(--amber-text)]">
            2. Scenes &gt; Recall Filter
          </div>
          <div className="text-[10px] text-[var(--text-muted)]">Applies to Scene 2 ONLY:</div>
          <button
            type="button"
            onClick={() => setRecallFilterMutesOnly((v) => !v)}
            aria-pressed={recallFilterMutesOnly}
            className={`w-full text-left px-3 py-2 rounded-lg text-xs font-semibold border transition-colors ${
              recallFilterMutesOnly ? 'badge-emerald' : 'bg-[var(--bg-surface)] border-[var(--border-subtle)] text-[var(--text-secondary)]'
            }`}
          >
            {recallFilterMutesOnly ? 'ON: Block Faders (Mutes Only)' : 'OFF: Recall Faders & Mutes'}
          </button>
          <p className="text-[11px] text-[var(--text-secondary)]">
            Great for letting a Sermon scene mute the band without resetting your fader balance.
          </p>
        </div>

        <div className="console-elevated rounded-lg p-3 space-y-2">
          <div className="text-[11px] font-mono uppercase font-bold text-[var(--emerald-text)]">
            3. Channel Safes
          </div>
          <div className="text-[10px] text-[var(--text-muted)]">Locks individual strips across ALL scenes:</div>
          <button
            type="button"
            onClick={() => setPastorSafe((v) => !v)}
            aria-pressed={pastorSafe}
            className={`w-full flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg text-xs font-bold border transition-colors ${
              pastorSafe ? 'bg-emerald-700 border-emerald-700 text-white' : 'bg-[var(--bg-surface)] border-[var(--border-subtle)] text-[var(--text-secondary)]'
            }`}
          >
            <Lock className="w-3.5 h-3.5" />
            Pastor ch1 Safe: {pastorSafe ? 'ON' : 'OFF'}
          </button>
          <p className="text-[11px] text-[var(--text-secondary)]">
            Even if a volunteer hits the wrong scene mid-sermon, Pastor ch1 stays untouched.
          </p>
        </div>
      </div>

      <div className="overflow-x-auto rounded-lg border border-[var(--border-subtle)]">
        <table className="w-full text-xs text-left">
          <thead className="bg-[var(--bg-elevated)] text-[var(--text-muted)] font-mono text-[10px] uppercase">
            <tr>
              <th className="px-3 py-2">Console Parameter</th>
              <th className="px-3 py-2">Current Value ({scene === 1 ? 'Scene 1' : 'After Recall'})</th>
              <th className="px-3 py-2">Protection Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--border-subtle)] bg-[var(--bg-surface)]">
            {rows.map((row) => {
              const overwritten = scene === 2 && !row.protected;
              return (
                <tr key={row.label}>
                  <td className="px-3 py-2 font-semibold text-[var(--text-primary)]">{row.label}</td>
                  <td className="px-3 py-2 font-mono text-[var(--text-primary)]">
                    {scene === 1 || row.protected ? row.s1 : row.s2}
                  </td>
                  <td className="px-3 py-2">
                    <span className={`inline-block px-2 py-0.5 rounded font-mono text-[10px] font-bold ${row.protected ? 'badge-emerald' : overwritten ? 'badge-rose' : 'badge-amber'}`}>
                      {row.protected ? `SAFE • ${row.reason}` : overwritten ? `OVERWRITTEN • ${row.reason}` : `WILL CHANGE • ${row.reason}`}
                    </span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

/* ============================================================================
 * 6. AmmGainSharingDiagram
 * ============================================================================ */

interface SpeakerMic {
  id: string;
  label: string;
  isPastor?: boolean;
}

const PANEL_MICS: SpeakerMic[] = [
  { id: 'pastor', label: 'Pastor (ch1)', isPastor: true },
  { id: 'g1', label: 'Handheld (ch2)' },
  { id: 'g2', label: 'Guest Panel (spare ch13)' },
  { id: 'g3', label: 'Guest Panel (spare ch14)' },
];

export function AmmGainSharingDiagram() {
  const [talking, setTalking] = useState<Record<string, boolean>>({
    pastor: true,
    g1: true,
    g2: false,
    g3: false,
  });
  const [priorityDb, setPriorityDb] = useState<number>(4);
  const [ammMode, setAmmMode] = useState<'2x24' | '1x48'>('2x24');

  const activeCount = PANEL_MICS.filter((m) => talking[m.id]).length;
  const openNoAmmDb = activeCount <= 1 ? 0 : 10 * Math.log10(activeCount);

  const weights = PANEL_MICS.map((m) => {
    if (!talking[m.id]) return 0;
    return m.isPastor ? Math.pow(10, priorityDb / 20) : 1;
  });
  const totalW = weights.reduce((acc, w) => acc + w, 0);

  const toggleMic = (id: string) => {
    setTalking((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <div className="panel-card rounded-xl p-4 sm:p-5 space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <div className="text-xs font-mono uppercase tracking-wider text-[var(--cyan-text)]">
            Interactive D-Classic Automixer • Utility &gt; AMM
          </div>
          <h4 className="text-sm font-bold text-[var(--text-primary)]">4-Mic Gain Sharing &amp; Constant 0 dB NOM</h4>
        </div>
        <div className="flex gap-1.5" role="group" aria-label="AMM zone capacity mode">
          <button
            type="button"
            onClick={() => setAmmMode('2x24')}
            aria-pressed={ammMode === '2x24'}
            className={`px-2.5 py-1 rounded text-xs font-mono font-bold border ${
              ammMode === '2x24' ? 'bg-sky-700 border-sky-700 text-white' : 'bg-[var(--bg-elevated)] border-[var(--border-subtle)] text-[var(--text-secondary)]'
            }`}
          >
            2×24-ch Mode
          </button>
          <button
            type="button"
            onClick={() => setAmmMode('1x48')}
            aria-pressed={ammMode === '1x48'}
            className={`px-2.5 py-1 rounded text-xs font-mono font-bold border ${
              ammMode === '1x48' ? 'bg-sky-700 border-sky-700 text-white' : 'bg-[var(--bg-elevated)] border-[var(--border-subtle)] text-[var(--text-secondary)]'
            }`}
          >
            1×48-ch Mode
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
        {PANEL_MICS.map((mic, i) => {
          const isOn = Boolean(talking[mic.id]);
          const gainLin = isOn && totalW > 0 ? weights[i] / totalW : 0;
          const gainDb = isOn ? 20 * Math.log10(Math.max(0.01, gainLin)) : -18;
          const barPct = Math.max(8, Math.min(100, ((gainDb + 18) / 18) * 100));

          return (
            <div key={mic.id} className="console-elevated rounded-lg p-3 space-y-2.5">
              <button
                type="button"
                onClick={() => toggleMic(mic.id)}
                aria-pressed={isOn}
                className={`w-full py-1.5 rounded-md text-xs font-bold border transition-colors ${
                  isOn ? 'bg-emerald-700 border-emerald-700 text-white' : 'bg-[var(--bg-surface)] border-[var(--border-subtle)] text-[var(--text-secondary)]'
                }`}
              >
                {isOn ? 'TALKING' : 'SILENT'}
              </button>
              <div className="text-center">
                <div className="text-xs font-bold text-[var(--text-primary)]">{mic.label}</div>
                {mic.isPastor && priorityDb > 0 && (
                  <div className="text-[10px] font-mono text-[var(--amber-text)]">Priority +{priorityDb} dB</div>
                )}
              </div>

              <div className="space-y-1">
                <div className="h-24 w-full rounded bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-1.5 flex items-end justify-center">
                  <div
                    className={`w-full max-w-[44px] rounded-sm transition-all duration-200 ${
                      isOn ? 'bg-[var(--accent-cyan)]' : 'bg-[var(--border-subtle)]'
                    }`}
                    style={{ height: `${barPct}%` }}
                  />
                </div>
                <div className="text-center font-mono text-xs font-bold text-[var(--text-primary)]">
                  {isOn ? `${gainDb <= -0.05 ? gainDb.toFixed(1) : '0.0'} dB` : '≤ -18 dB'}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        <div className="console-elevated rounded-lg p-3 space-y-2">
          <div className="flex justify-between text-xs">
            <span className="font-semibold text-[var(--text-primary)]">Pastor Priority Weight</span>
            <span className="font-mono font-bold text-[var(--amber-text)]">+{priorityDb} dB</span>
          </div>
          <input
            type="range"
            min={0}
            max={10}
            step={1}
            value={priorityDb}
            aria-label="Pastor AMM priority weight in decibels"
            onChange={(e) => setPriorityDb(Number(e.target.value))}
            className="w-full accent-amber-600"
          />
          <div className="text-[11px] text-[var(--text-muted)]">
            Sits post-delay / pre-fader (optional Follow Fader). Excludes stereo channels.
          </div>
        </div>

        <div className="console-elevated rounded-lg p-3 space-y-2">
          <div className="flex items-center justify-between text-xs">
            <span className="text-[var(--text-secondary)]">Without AMM ({activeCount} open):</span>
            <span className={`font-mono font-bold px-2 py-0.5 rounded ${openNoAmmDb >= 3 ? 'badge-rose' : 'badge-slate'}`}>
              +{openNoAmmDb.toFixed(1)} dB loop gain
            </span>
          </div>
          <div className="flex items-center justify-between text-xs">
            <span className="text-[var(--text-primary)] font-semibold">With SQ-5 D-Classic AMM:</span>
            <span className="badge-emerald font-mono font-bold px-2 py-0.5 rounded">
              {activeCount === 0 ? 'Idle (0 dB)' : '0.0 dB NOM increase!'}
            </span>
          </div>
          <div className="text-[11px] text-[var(--text-muted)]">
            Active pool: <strong>{ammMode === '2x24' ? '2 independent 24-ch zones' : '1 shared 48-ch pool'}</strong>.
          </div>
        </div>
      </div>

      <div className="callout-amber rounded-lg px-3.5 py-2 text-xs">
        <strong>Never put singing vocals in AMM!</strong> Keep Lead Vocal (ch3) and BGVs (ch4) out of AMM — gain-sharing is strictly for spoken-word mics (Pastor, Handheld, spare guest panel mics) so harmonies never pump or steal level.
      </div>
    </div>
  );
}

/* ============================================================================
 * 7. DbMeterRulerDiagram
 * ============================================================================ */

const DB_PRESETS = [
  { label: 'Quiet Floor', dbfs: -48 },
  { label: 'Nominal (0 dB)', dbfs: -18 },
  { label: 'Peak LED', dbfs: -3 },
  { label: 'Stream Limiter', dbfs: -2 },
  { label: 'Digital Clip', dbfs: 0 },
];

export function DbMeterRulerDiagram() {
  const [dbfs, setDbfs] = useState<number>(-18);

  const sqMeter = dbfs + 18;
  const dbu = dbfs + 22;
  const pct = ((dbfs + 64) / 64) * 100;

  const zone =
    dbfs >= 0
      ? { label: 'CLIPPING', badge: 'badge-rose', note: 'Hard digital clipping! Back down preamp gain immediately.' }
      : dbfs >= -3
        ? { label: 'PEAK LED ZONE', badge: 'badge-amber', note: 'Red SQ-5 Peak LED lights at -3 dBFS (+15 dB SQ). Broadcast limiter sits at -2 dBFS (+16 dB SQ).' }
        : dbfs >= -24 && dbfs <= -12
          ? { label: 'SWEET SPOT', badge: 'badge-emerald', note: 'Healthy operating level! 0 dB on SQ-5 meters = -18 dBFS = +4 dBu analog nominal output.' }
          : { label: dbfs < -24 ? 'QUIET / HEADROOM' : 'HOT', badge: 'badge-cyan', note: dbfs < -24 ? 'Plenty of headroom; raise gain if signal stays this low during normal speech.' : 'Approaching Peak LED — leave 3–6 dB safety margin for sudden shouts.' };

  const formatSigned = (n: number) => (n > 0 ? `+${n}` : `${n}`);

  return (
    <div className="panel-card rounded-xl p-4 sm:p-5 space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <div className="text-xs font-mono uppercase tracking-wider text-[var(--cyan-text)]">
            Interactive Level Translation Ruler
          </div>
          <h4 className="text-sm font-bold text-[var(--text-primary)]">Sync dBFS, SQ-5 Meter, Comp Threshold &amp; Analog dBu</h4>
        </div>
        <span className={`px-2.5 py-1 rounded-md text-xs font-mono font-bold ${zone.badge}`}>
          {zone.label}
        </span>
      </div>

      <div className="flex flex-wrap gap-1.5">
        {DB_PRESETS.map((p) => (
          <button
            key={p.label}
            type="button"
            onClick={() => setDbfs(p.dbfs)}
            aria-pressed={dbfs === p.dbfs}
            className={`px-2.5 py-1 rounded-md text-xs font-semibold border transition-colors ${
              dbfs === p.dbfs ? 'bg-sky-700 border-sky-700 text-white' : 'bg-[var(--bg-elevated)] border-[var(--border-subtle)] text-[var(--text-secondary)]'
            }`}
          >
            {p.label}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
        <div className="console-elevated rounded-lg p-3 text-center">
          <div className="text-[10px] font-mono uppercase text-[var(--text-muted)]">Digital dBFS</div>
          <div className="text-lg font-mono font-bold text-[var(--cyan-text)]">{dbfs} dBFS</div>
          <div className="text-[10px] text-[var(--text-muted)]">0 = clip ceiling</div>
        </div>
        <div className="console-elevated rounded-lg p-3 text-center">
          <div className="text-[10px] font-mono uppercase text-[var(--text-muted)]">SQ-5 Meter Label</div>
          <div className="text-lg font-mono font-bold text-[var(--emerald-text)]">{formatSigned(sqMeter)} dB</div>
          <div className="text-[10px] text-[var(--text-muted)]">0 dB = -18 dBFS</div>
        </div>
        <div className="console-elevated rounded-lg p-3 text-center">
          <div className="text-[10px] font-mono uppercase text-[var(--text-muted)]">SQ-5 Comp Thresh</div>
          <div className="text-lg font-mono font-bold text-[var(--amber-text)]">{formatSigned(sqMeter)} dB</div>
          <div className="text-[10px] text-[var(--text-muted)]">Min -46 dB (-64 dBFS) to +18 dB</div>
        </div>
        <div className="console-elevated rounded-lg p-3 text-center">
          <div className="text-[10px] font-mono uppercase text-[var(--text-muted)]">Analog XLR (dBu)</div>
          <div className="text-lg font-mono font-bold text-[var(--violet-text)]">{formatSigned(dbu)} dBu</div>
          <div className="text-[10px] text-[var(--text-muted)]">+4 nom / +22 max</div>
        </div>
      </div>

      {/* Synced Horizontal Ruler SVG */}
      <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-3 space-y-2 overflow-x-auto">
        <div className="min-w-[500px] space-y-2">
          <svg viewBox="0 0 640 165" className="w-full h-auto" role="img" aria-label={`Synchronized meter ruler at ${dbfs} dBFS`}>
            {/* Color band */}
            <defs>
              <linearGradient id="sqMeterBand" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="var(--accent-cyan)" stopOpacity="0.3" />
                <stop offset="65%" stopColor="var(--accent-emerald)" stopOpacity="0.55" />
                <stop offset="88%" stopColor="var(--accent-amber)" stopOpacity="0.65" />
                <stop offset="100%" stopColor="var(--accent-crimson)" stopOpacity="0.8" />
              </linearGradient>
            </defs>

            <rect x="96" y="18" width="520" height="12" rx="4" fill="url(#sqMeterBand)" stroke="var(--border-subtle)" />

            {[
              { label: 'dBFS', y: 52, values: [-64, -48, -36, -24, -18, -12, -3, 0], fmt: (v: number) => `${v}` },
              { label: 'SQ Meter', y: 84, values: [-64, -48, -36, -24, -18, -12, -3, 0], fmt: (v: number) => formatSigned(v + 18) },
              { label: 'Comp Thr', y: 116, values: [-64, -48, -36, -24, -18, -12, -3, 0], fmt: (v: number) => formatSigned(v + 18) },
              { label: 'Analog dBu', y: 148, values: [-64, -48, -36, -24, -18, -12, -3, 0], fmt: (v: number) => formatSigned(v + 22) },
            ].map((scale) => (
              <g key={scale.label}>
                <text x="86" y={scale.y + 3} textAnchor="end" fontSize="9.5" fontWeight="700" fontFamily="monospace" fill="var(--text-primary)">
                  {scale.label}
                </text>
                <line x1="96" y1={scale.y} x2="616" y2={scale.y} stroke="var(--border-subtle)" strokeWidth="1.5" />
                {scale.values.map((tick) => {
                  const x = 96 + ((tick + 64) / 64) * 520;
                  return (
                    <g key={tick}>
                      <line x1={x} y1={scale.y - 4} x2={x} y2={scale.y + 4} stroke="var(--text-muted)" />
                      <text
                        x={x}
                        y={scale.y - 7}
                        textAnchor="middle"
                        fontSize="8"
                        fontFamily="monospace"
                        fontWeight={tick === -18 || tick === 0 ? '700' : '400'}
                        fill={tick === -18 ? 'var(--emerald-text)' : tick === 0 ? 'var(--rose-text)' : 'var(--text-muted)'}
                      >
                        {scale.fmt(tick)}
                      </text>
                    </g>
                  );
                })}
              </g>
            ))}

            {/* Active marker */}
            <line
              x1={96 + (pct / 100) * 520}
              y1="10"
              x2={96 + (pct / 100) * 520}
              y2="156"
              stroke="var(--accent-crimson)"
              strokeWidth="2.5"
            />
            <polygon
              points={`${96 + (pct / 100) * 520 - 6},8 ${96 + (pct / 100) * 520 + 6},8 ${96 + (pct / 100) * 520},18`}
              fill="var(--accent-crimson)"
            />
          </svg>
        </div>

        <input
          type="range"
          min={-64}
          max={0}
          step={1}
          value={dbfs}
          aria-label="Synchronized audio meter level from minus 64 to 0 dBFS"
          onChange={(e) => setDbfs(Number(e.target.value))}
          className="w-full accent-rose-600"
        />
      </div>

      <div className="text-xs px-3 py-2 rounded-lg bg-[var(--bg-elevated)] border border-[var(--border-subtle)] text-[var(--text-secondary)]">
        <span className="font-bold text-[var(--text-primary)]">Why X32 Techs Pause Here: </span>
        {zone.note}
      </div>
    </div>
  );
}
