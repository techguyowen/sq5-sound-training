import { useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Clock,
  Layers,
  Radio,
  RefreshCw,
  Sparkles,
  Zap,
} from 'lucide-react';

/* ============================================================================
 * 8. TimeAlignmentDiagram
 * ============================================================================ */

const DISTANCE_PRESETS = [
  { label: 'Front Fill 12 ft', ft: 12 },
  { label: 'Mid Balcony 35 ft', ft: 35 },
  { label: 'Rear Fill 60 ft', ft: 60 },
  { label: 'Overflow 85 ft', ft: 85 },
];

export function TimeAlignmentDiagram() {
  const [distanceFt, setDistanceFt] = useState<number>(35);
  const [haasMs, setHaasMs] = useState<number>(8);

  const meters = distanceFt * 0.3048;
  const acousticMs = distanceFt / 1.13;
  const totalMs = acousticMs + haasMs;

  // Map 0..100 ft onto sanctuary SVG x-axis (Mains at x=120, Back Wall at x=560)
  const delayX = 120 + (distanceFt / 100) * 420;
  const waveRadius = Math.max(24, delayX - 120);

  return (
    <div className="panel-card rounded-xl p-4 sm:p-5 space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <div className="text-xs font-mono uppercase tracking-wider text-[var(--cyan-text)]">
            Interactive Sanctuary Delay Calculator
          </div>
          <h4 className="text-sm font-bold text-[var(--text-primary)]">Time Alignment &amp; Haas Effect Offset</h4>
        </div>
        <div className="badge-emerald px-2.5 py-1 rounded-md text-xs font-mono font-bold">
          Set SQ-5 Delay: {totalMs.toFixed(1)} ms
        </div>
      </div>

      <div className="flex flex-wrap gap-1.5">
        {DISTANCE_PRESETS.map((p) => (
          <button
            key={p.label}
            type="button"
            onClick={() => setDistanceFt(p.ft)}
            aria-pressed={distanceFt === p.ft}
            className={`px-2.5 py-1 rounded-md text-xs font-semibold border transition-colors ${
              distanceFt === p.ft
                ? 'bg-sky-700 border-sky-700 text-white'
                : 'bg-[var(--bg-elevated)] border-[var(--border-subtle)] text-[var(--text-secondary)]'
            }`}
          >
            {p.label}
          </button>
        ))}
      </div>

      <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-2 overflow-x-auto">
        <svg viewBox="0 0 640 190" className="w-full min-w-[500px] h-auto" role="img" aria-label={`Sanctuary top-down diagram showing delay speaker ${distanceFt} feet behind main PA`}>
          {/* Sanctuary room outline */}
          <rect x="28" y="18" width="584" height="154" rx="10" fill="var(--bg-surface)" stroke="var(--border-subtle)" strokeWidth="2" />

          {/* Stage area */}
          <rect x="28" y="18" width="84" height="154" rx="8" fill="var(--slate-bg)" stroke="var(--border-subtle)" />
          <text x="70" y="98" textAnchor="middle" fontSize="10" fontWeight="700" fontFamily="monospace" fill="var(--text-secondary)" transform="rotate(-90 70 98)">
            STAGE
          </text>

          {/* Acoustic wavefront arc */}
          {distanceFt > 0 && (
            <path
              d={`M ${120 + waveRadius * Math.cos(-0.62)} ${95 + waveRadius * Math.sin(-0.62)} A ${waveRadius} ${waveRadius} 0 0 1 ${120 + waveRadius * Math.cos(0.62)} ${95 + waveRadius * Math.sin(0.62)}`}
              fill="none"
              stroke="var(--accent-cyan)"
              strokeWidth="2"
              strokeDasharray="5 4"
            />
          )}

          {/* Main PA L/R */}
          <rect x="112" y="34" width="16" height="28" rx="3" fill="var(--accent-cyan)" />
          <rect x="112" y="128" width="16" height="28" rx="3" fill="var(--accent-cyan)" />
          <text x="120" y="28" textAnchor="middle" fontSize="8" fontWeight="700" fontFamily="monospace" fill="var(--cyan-text)">
            MAIN L/R
          </text>

          {/* Distance measurement line */}
          <line x1="128" y1="95" x2={delayX - 10} y2="95" stroke="var(--accent-amber)" strokeWidth="2" />
          <text x={(128 + delayX) / 2} y="88" textAnchor="middle" fontSize="9.5" fontWeight="700" fontFamily="monospace" fill="var(--amber-text)">
            {distanceFt} ft ({meters.toFixed(1)} m)
          </text>

          {/* Delay speakers */}
          <rect x={delayX - 8} y="44" width="16" height="24" rx="3" fill="var(--accent-emerald)" stroke="var(--bg-surface)" strokeWidth="1.5" />
          <rect x={delayX - 8} y="122" width="16" height="24" rx="3" fill="var(--accent-emerald)" stroke="var(--bg-surface)" strokeWidth="1.5" />
          <text x={delayX} y="38" textAnchor="middle" fontSize="8.5" fontWeight="700" fontFamily="monospace" fill="var(--emerald-text)">
            DELAY
          </text>
          <text x={delayX} y="160" textAnchor="middle" fontSize="8" fontFamily="monospace" fill="var(--text-muted)">
            {totalMs.toFixed(1)} ms
          </text>

          {/* Listener silhouette dots */}
          {[220, 320, 420, 520].map((lx) => (
            <circle key={lx} cx={lx} cy="95" r="4" fill="var(--text-muted)" opacity="0.45" />
          ))}

          {/* Scale ticks */}
          {[0, 25, 50, 75, 100].map((tick) => {
            const tx = 120 + (tick / 100) * 420;
            return (
              <text key={tick} x={tx} y="184" textAnchor="middle" fontSize="8" fontFamily="monospace" fill="var(--text-muted)">
                {tick} ft
              </text>
            );
          })}
        </svg>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        <div className="console-elevated rounded-lg p-3 space-y-2">
          <div className="flex justify-between text-xs">
            <span className="font-semibold text-[var(--text-primary)]">Delay Speaker Distance Behind Mains</span>
            <span className="font-mono font-bold text-[var(--cyan-text)]">{distanceFt} ft</span>
          </div>
          <input
            type="range"
            min={0}
            max={100}
            step={1}
            value={distanceFt}
            aria-label="Delay speaker distance behind main PA in feet"
            onChange={(e) => setDistanceFt(Number(e.target.value))}
            className="w-full accent-sky-600"
          />
        </div>

        <div className="console-elevated rounded-lg p-3 space-y-2">
          <div className="flex justify-between text-xs">
            <span className="font-semibold text-[var(--text-primary)]">Optional Haas Offset (Front Image Pull)</span>
            <span className="font-mono font-bold text-[var(--amber-text)]">+{haasMs} ms</span>
          </div>
          <input
            type="range"
            min={0}
            max={15}
            step={1}
            value={haasMs}
            aria-label="Optional Haas effect offset in milliseconds"
            onChange={(e) => setHaasMs(Number(e.target.value))}
            className="w-full accent-amber-600"
          />
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
        <div className="console-elevated rounded-lg p-2.5 text-center">
          <div className="text-[10px] font-mono uppercase text-[var(--text-muted)]">Feet</div>
          <div className="text-sm font-mono font-bold text-[var(--text-primary)]">{distanceFt} ft</div>
        </div>
        <div className="console-elevated rounded-lg p-2.5 text-center">
          <div className="text-[10px] font-mono uppercase text-[var(--text-muted)]">Meters</div>
          <div className="text-sm font-mono font-bold text-[var(--text-primary)]">{meters.toFixed(1)} m</div>
        </div>
        <div className="console-elevated rounded-lg p-2.5 text-center">
          <div className="text-[10px] font-mono uppercase text-[var(--text-muted)]">Acoustic Time</div>
          <div className="text-sm font-mono font-bold text-[var(--cyan-text)]">{acousticMs.toFixed(1)} ms</div>
        </div>
        <div className="console-elevated rounded-lg p-2.5 text-center">
          <div className="text-[10px] font-mono uppercase text-[var(--text-muted)]">Total w/ Haas</div>
          <div className="text-sm font-mono font-bold text-[var(--emerald-text)]">{totalMs.toFixed(1)} ms</div>
        </div>
      </div>

      <div className="text-xs px-3 py-2 rounded-lg bg-[var(--bg-elevated)] border border-[var(--border-subtle)] text-[var(--text-secondary)]">
        Formula at 70°F (21°C): <strong>1.13 ft/ms</strong> (<strong>0.343 m/ms</strong>). Apply on the SQ-5 Matrix/Aux feeding the delay speakers under <strong>Processing → Delay</strong>. Adding +5 to +10 ms Haas offset pulls the listener’s ears back toward the stage!
      </div>
    </div>
  );
}

/* ============================================================================
 * 9. SoundcheckTimelineDiagram
 * ============================================================================ */

interface TimelineBlock {
  id: string;
  window: string;
  minutes: number;
  shortLabel: string;
  goal: string;
  sq5Action: string;
  tasks: string[];
}

const SOUNDCHECK_BLOCKS: TimelineBlock[] = [
  {
    id: 'line',
    window: '0–2m',
    minutes: 2,
    shortLabel: 'Line Check',
    goal: 'Confirm every mic, DI, battery, and cable actually arrives on the right SQ-5 channel.',
    sq5Action: 'I/O → Inputs (verify Local 1/2/15 + SLink 1–9, NOT USB!) + check strip RGB meter LEDs',
    tasks: [
      'Verify SLink sync LED is green and patch is Local 1/2/15 + SLink 1–9 (not VSC USB).',
      'Tap/speak into every open mic and check wireless RF/battery bars.',
      'Confirm +48V is ON for condensers/active DIs only.',
    ],
  },
  {
    id: 'gain',
    window: '2–5m',
    minutes: 3,
    shortLabel: 'Gains & HPF',
    goal: 'Set healthy input gain (-18 dBFS / 0 dB SQ yellow) and clear rumble before building the mix.',
    sq5Action: 'SEL → Preamp Gain knob + HPF In & Freq (100–120 Hz vocals)',
    tasks: [
      'Dial loudest playing/speaking into steady amber/yellow without red Peak LED.',
      'Engage HPF: 100–120 Hz vocals/pastor, 80–100 Hz acoustic/keys, 30–40 Hz kick.',
      'Save a quick Scene snapshot once gains are solid.',
    ],
  },
  {
    id: 'drums',
    window: '5–9m',
    minutes: 4,
    shortLabel: 'Drums',
    goal: 'Get kick punch, snare snap, and clean overhead balance without letting cymbal bleed swamp the room.',
    sq5Action: 'Layer B/C → Gate on kick/toms + PEQ 350 Hz mud scoop + Drum DCA',
    tasks: [
      'Check Kick & Snare polarity if low end sounds hollow together.',
      'Scoop boxy 300–450 Hz on kick/toms; keep overhead HPF around 150–250 Hz (3-mic kit; 250–400 Hz only w/ close-miked toms).',
      'Keep stage volume low — use drum shield/baffles cleanly if installed.',
    ],
  },
  {
    id: 'rhythm',
    window: '9–12m',
    minutes: 3,
    shortLabel: 'Bass & Rhythm',
    goal: 'Carve space so Bass, Acoustic, Electric, and Keys glue underneath vocals instead of fighting them.',
    sq5Action: 'PEQ 250–400 Hz cuts on rhythm instruments + gentle Comp (3–4 dB GR)',
    tasks: [
      'Lock Bass low end with Kick (HPF keys/guitars so Bass owns 50–120 Hz).',
      'Pan stereo Keys/Tracks wide; keep Lead Vocal/Bass/Kick centered.',
      'Double-check DI pad switches so active keys/guitars don’t clip.',
    ],
  },
  {
    id: 'vocals',
    window: '12–15m',
    minutes: 3,
    shortLabel: 'Vocals',
    goal: 'Clear, intelligible lead and BGVs sitting comfortably in front of the band.',
    sq5Action: 'PEQ mud cut + Comp 3–6 dB GR + light Plate Verb (FX1 Return)',
    tasks: [
      'Cut 250–400 Hz chesty buildup before boosting highs.',
      'Set gentle compression (3.5:1–4:1) so verses stay audible and choruses stay smooth.',
      'EQ FX1 Reverb Return (Low Shelf cut 250–350 Hz + LPF 6–8 kHz — no HPF on FX Returns) so tails never muddy words.',
    ],
  },
  {
    id: 'iems',
    window: '15–17m',
    minutes: 2,
    shortLabel: 'IEMs',
    goal: 'Ensure musicians hear themselves clearly and know their SQ4You / ME-1 mix is locked in.',
    sq5Action: 'Mix Select = Aux 1–8 (Blue! Sends on Faders) → Pre-Fader sends',
    tasks: [
      'Confirm IEM Auxes are Pre-Fader so FOH rides never break monitor balance.',
      'Ask band to keep click/talkback strictly out of Main LR!',
      'Press LR (White/Cyan) when finished so you never accidentally stay on an Aux.',
    ],
  },
  {
    id: 'run',
    window: '17–19m',
    minutes: 2,
    shortLabel: 'Full-Band Run',
    goal: 'Mix one loud chorus together, ride Vocal/Band DCAs, and check Pastor mic transition.',
    sq5Action: 'Mix Select = LR + Example Custom Layer F (DCAs) + SoftKey Mute Group test',
    tasks: [
      'Walk the room briefly — check front seats, mid-room, and under balcony.',
      'Check Pastor headset level/feedback margin BEFORE doors open.',
      'Set initial DCA levels and verify Scene Global Filters protect IEMs & Preamps.',
    ],
  },
  {
    id: 'stream',
    window: '19–20m',
    minutes: 1,
    shortLabel: 'Livestream',
    goal: 'Verify OBS audio is actually arriving, stereo, clean, and hitting target loudness.',
    sq5Action: 'Aux 3 / Matrix Stream → USB-B 48 kHz + check OBS headphones',
    tasks: [
      'Confirm speech hits -12 to -6 dBFS and worship peaks near -3 dBFS in OBS (~-14 LUFS).',
      'Listen directly to OBS headphone jack (never assume FOH = stream!).',
      'USB-B and SQ-Drive are mutually exclusive: keep USB-B active for OBS (switch to SQ-Drive only if streaming via analog/Dante).',
    ],
  },
];

export function SoundcheckTimelineDiagram() {
  const [selectedIdx, setSelectedIdx] = useState<number>(0);
  const [done, setDone] = useState<Record<string, boolean>>({});
  const block = SOUNDCHECK_BLOCKS[selectedIdx] ?? SOUNDCHECK_BLOCKS[0];

  const toggleTask = (key: string) => {
    setDone((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  return (
    <div className="panel-card rounded-xl p-4 sm:p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <div className="text-xs font-mono uppercase tracking-wider text-[var(--cyan-text)] flex items-center gap-1.5">
            <Clock className="w-3.5 h-3.5" />
            Interactive 20-Minute Run of Show • Click Any Block
          </div>
          <h4 className="text-sm font-bold text-[var(--text-primary)]">Sunday Morning Soundcheck Timeline</h4>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            disabled={selectedIdx === 0}
            onClick={() => setSelectedIdx((i) => Math.max(0, i - 1))}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded text-xs font-semibold border border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-secondary)] disabled:opacity-40"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Prev
          </button>
          <button
            type="button"
            disabled={selectedIdx === SOUNDCHECK_BLOCKS.length - 1}
            onClick={() => setSelectedIdx((i) => Math.min(SOUNDCHECK_BLOCKS.length - 1, i + 1))}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded text-xs font-semibold border border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-secondary)] disabled:opacity-40"
          >
            Next <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Proportional 20-minute bar */}
      <div className="overflow-x-auto pb-1">
        <div className="flex gap-1 min-w-[640px]">
          {SOUNDCHECK_BLOCKS.map((b, idx) => {
            const active = idx === selectedIdx;
            return (
              <button
                key={b.id}
                type="button"
                style={{ flexGrow: b.minutes }}
                onClick={() => setSelectedIdx(idx)}
                aria-pressed={active}
                className={`px-2 py-2.5 rounded-lg border text-left transition-all ${
                  active
                    ? 'bg-sky-700 border-sky-700 text-white ring-2 ring-sky-500/30'
                    : 'bg-[var(--bg-elevated)] border-[var(--border-subtle)] text-[var(--text-primary)] hover:border-[var(--accent-cyan)]'
                }`}
              >
                <div className={`text-[10px] font-mono font-bold ${active ? 'text-white/90' : 'text-[var(--cyan-text)]'}`}>
                  {b.window}
                </div>
                <div className="text-[11px] font-bold leading-tight mt-0.5 truncate">{b.shortLabel}</div>
              </button>
            );
          })}
        </div>
      </div>

      <div className="console-elevated rounded-lg p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="badge-cyan px-2 py-0.5 rounded font-mono text-xs font-bold">{block.window}</span>
            <h5 className="text-sm font-bold text-[var(--text-primary)]">{block.shortLabel}</h5>
          </div>
          <span className="text-[11px] font-mono font-semibold text-[var(--emerald-text)]">{block.sq5Action}</span>
        </div>

        <p className="text-xs text-[var(--text-secondary)]">{block.goal}</p>

        <div className="space-y-1.5">
          {block.tasks.map((task, idx) => {
            const key = `${block.id}-${idx}`;
            const checked = Boolean(done[key]);
            return (
              <label key={key} className="flex items-start gap-2.5 px-3 py-2 rounded-md bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-xs cursor-pointer">
                <input
                  type="checkbox"
                  checked={checked}
                  onChange={() => toggleTask(key)}
                  className="mt-0.5 accent-emerald-600"
                />
                <span className={checked ? 'line-through text-[var(--text-muted)]' : 'text-[var(--text-primary)]'}>
                  {task}
                </span>
              </label>
            );
          })}
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
 * 10. BroadcastChainDiagram
 * ============================================================================ */

export function BroadcastChainDiagram() {
  const [chainMode, setChainMode] = useState<'dedicated' | 'direct'>('dedicated');
  const isDedicated = chainMode === 'dedicated';

  return (
    <div className="panel-card rounded-xl p-4 sm:p-5 space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <div className="text-xs font-mono uppercase tracking-wider text-[var(--cyan-text)] flex items-center gap-1.5">
            <Radio className="w-3.5 h-3.5" />
            Interactive Broadcast Signal Chain
          </div>
          <h4 className="text-sm font-bold text-[var(--text-primary)]">Main LR Direct vs. Dedicated Livestream Chain</h4>
        </div>

        <div className="flex flex-wrap gap-1.5" role="group" aria-label="Broadcast chain selector">
          <button
            type="button"
            onClick={() => setChainMode('direct')}
            aria-pressed={!isDedicated}
            className={`px-2.5 py-1.5 rounded-lg text-xs font-bold border ${
              !isDedicated ? 'bg-rose-700 border-rose-700 text-white' : 'bg-[var(--bg-elevated)] border-[var(--border-subtle)] text-[var(--text-secondary)]'
            }`}
          >
            Main LR Direct to OBS
          </button>
          <button
            type="button"
            onClick={() => setChainMode('dedicated')}
            aria-pressed={isDedicated}
            className={`px-2.5 py-1.5 rounded-lg text-xs font-bold border ${
              isDedicated ? 'bg-emerald-700 border-emerald-700 text-white' : 'bg-[var(--bg-elevated)] border-[var(--border-subtle)] text-[var(--text-secondary)]'
            }`}
          >
            Dedicated Post-Delay Aux + Limiter
          </button>
        </div>
      </div>

      {/* Block chain */}
      <div className="overflow-x-auto pb-1">
        <div className="flex items-center gap-2 min-w-[650px]">
          {isDedicated
            ? [
                { title: 'Post-Delay Aux', sub: 'Stereo Aux (Post-Fader)', badge: 'badge-cyan' },
                { title: '+ Room Mics', sub: 'HPF 120 Hz, subtle blend', badge: 'badge-violet' },
                { title: 'Broadcast Comp', sub: '3:1 • 4–6 dB GR glue', badge: 'badge-amber' },
                { title: 'Brickwall Limiter', sub: '+16 dB SQ (= -2 dBFS!)', badge: 'badge-rose' },
                { title: 'OBS (USB-B 48k)', sub: '-14 LUFS int / -1 dBTP', badge: 'badge-emerald' },
              ].map((step, idx, arr) => (
                <div key={step.title} className="flex items-center gap-2 flex-1">
                  <div className={`${step.badge} w-full rounded-lg p-3 text-center`}>
                    <div className="text-xs font-bold">{step.title}</div>
                    <div className="text-[10px] font-mono mt-0.5">{step.sub}</div>
                  </div>
                  {idx < arr.length - 1 && (
                    <span className="font-mono text-xs text-[var(--text-muted)]" aria-hidden="true">→</span>
                  )}
                </div>
              ))
            : [
                { title: 'Sanctuary Main LR', sub: 'Mixed for loud room PA', badge: 'badge-slate' },
                { title: 'No Room Mics', sub: 'Dry / dead clap & prayer', badge: 'badge-amber' },
                { title: 'No Bus Dynamics', sub: 'Huge 30+ dB swings', badge: 'badge-rose' },
                { title: 'OBS Straight In', sub: 'Clips peaks, quiet prayer lost', badge: 'badge-rose' },
              ].map((step, idx, arr) => (
                <div key={step.title} className="flex items-center gap-2 flex-1">
                  <div className={`${step.badge} w-full rounded-lg p-3 text-center`}>
                    <div className="text-xs font-bold">{step.title}</div>
                    <div className="text-[10px] font-mono mt-0.5">{step.sub}</div>
                  </div>
                  {idx < arr.length - 1 && (
                    <span className="font-mono text-xs text-[var(--text-muted)]" aria-hidden="true">→</span>
                  )}
                </div>
              ))}
        </div>
      </div>

      {/* Dynamic Range Comparison */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        <div className="console-elevated rounded-lg p-3.5 space-y-2">
          <div className="flex items-center justify-between text-xs">
            <span className="font-bold text-[var(--text-primary)]">Phone Speaker Dynamic Window</span>
            <span className={`font-mono font-bold px-1.5 py-0.5 rounded text-[10px] ${isDedicated ? 'badge-emerald' : 'badge-rose'}`}>
              {isDedicated ? '~10 dB Controlled' : '30+ dB Too Wide'}
            </span>
          </div>
          <div className="relative h-8 rounded bg-[var(--bg-surface)] border border-[var(--border-subtle)] overflow-hidden">
            {/* Sweet spot window */}
            <div className="absolute inset-y-0 left-[55%] w-[32%] bg-[var(--emerald-bg)] border-x border-[var(--emerald-border)]" />
            <div
              className={`absolute top-1.5 bottom-1.5 rounded transition-all duration-300 ${
                isDedicated ? 'left-[58%] w-[26%] bg-[var(--accent-emerald)]' : 'left-[10%] w-[86%] bg-[var(--accent-crimson)]'
              }`}
            />
          </div>
          <div className="flex justify-between text-[10px] font-mono text-[var(--text-muted)]">
            <span>-40 dBFS (Lost prayer)</span>
            <span>-14 LUFS Target</span>
            <span>0 dBFS Clip</span>
          </div>
        </div>

        {isDedicated ? (
          <div className="callout-emerald rounded-lg p-3.5 text-xs space-y-1">
            <div className="font-bold flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 shrink-0" /> Broadcast Ready
            </div>
            <div>
              SQ-5 limiter threshold scale is <strong>0 dB = -18 dBFS</strong>, so set threshold to <strong>+16 dB (+17 dB max)</strong> — NOT -2 dB! That stops sample peaks cleanly before YouTube/OBS normalization at <strong>-14 LUFS integrated / -1 dBTP</strong>.
            </div>
          </div>
        ) : (
          <div className="callout-rose rounded-lg p-3.5 text-xs space-y-1">
            <div className="font-bold flex items-center gap-1.5">
              <AlertTriangle className="w-4 h-4 shrink-0" /> Common Sunday Mistake
            </div>
            <div>
              Main LR sounds full in the room only because your sanctuary acoustic space adds bass, snare snap, and crowd singing. On a phone speaker, Main LR direct sounds <strong>bone-dry, dynamically huge, and buries quiet prayers</strong>!
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

/* ============================================================================
 * 11. VscSwitchDiagram
 * ============================================================================ */

export function VscSwitchDiagram() {
  const [mode, setMode] = useState<'live' | 'vsc'>('live');
  const isLive = mode === 'live';

  return (
    <div className="panel-card rounded-xl p-4 sm:p-5 space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <div className="text-xs font-mono uppercase tracking-wider text-[var(--cyan-text)] flex items-center gap-1.5">
            <RefreshCw className="w-3.5 h-3.5" />
            Interactive Input Patch Swap
          </div>
          <h4 className="text-sm font-bold text-[var(--text-primary)]">Sunday Live (SLink) ↔ Virtual Soundcheck (USB-B 32×32)</h4>
        </div>

        <button
          type="button"
          onClick={() => setMode((m) => (m === 'live' ? 'vsc' : 'live'))}
          aria-pressed={!isLive}
          className={`px-3.5 py-2 rounded-lg text-xs font-bold border transition-colors ${
            isLive
              ? 'bg-emerald-700 border-emerald-700 text-white'
              : 'bg-violet-700 border-violet-700 text-white'
          }`}
        >
          {isLive ? 'Mode: SUNDAY LIVE (Click for VSC)' : 'Mode: VIRTUAL SOUNDCHECK (Click for Live)'}
        </button>
      </div>

      <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-2 overflow-x-auto">
        <svg viewBox="0 0 720 210" className="w-full min-w-[580px] h-auto" role="img" aria-label={`Routing diagram in ${isLive ? 'Sunday Live' : 'Virtual Soundcheck'} mode`}>
          {/* Active path highlights */}
          <path
            d="M180 54 C240 54, 235 105, 290 105"
            fill="none"
            stroke={isLive ? 'var(--accent-emerald)' : 'var(--border-subtle)'}
            strokeWidth={isLive ? 4 : 2}
            strokeDasharray={isLive ? undefined : '5 5'}
          />
          <path
            d="M180 156 C240 156, 235 105, 290 105"
            fill="none"
            stroke={!isLive ? '#7c3aed' : 'var(--border-subtle)'}
            strokeWidth={!isLive ? 4 : 2}
            strokeDasharray={!isLive ? undefined : '5 5'}
          />
          <line x1="490" y1="105" x2="545" y2="62" stroke="var(--accent-cyan)" strokeWidth="2.5" />
          <line
            x1="490"
            y1="105"
            x2="545"
            y2="148"
            stroke={isLive ? 'var(--accent-amber)' : 'var(--border-subtle)'}
            strokeWidth={isLive ? 3 : 1.5}
            strokeDasharray={isLive ? undefined : '4 4'}
          />

          {/* Stagebox node */}
          <rect
            x="18"
            y="24"
            width="162"
            height="60"
            rx="8"
            fill={isLive ? 'var(--emerald-bg)' : 'var(--bg-surface)'}
            stroke={isLive ? 'var(--accent-emerald)' : 'var(--border-subtle)'}
            strokeWidth={isLive ? 2.5 : 1.5}
          />
          <text x="99" y="49" textAnchor="middle" fontSize="10.5" fontWeight="800" fill="var(--text-primary)">
            Stagebox (SLink)
          </text>
          <text x="99" y="65" textAnchor="middle" fontSize="8.5" fontFamily="monospace" fill={isLive ? 'var(--emerald-text)' : 'var(--text-muted)'}>
            {isLive ? 'ACTIVE • Live Mics' : 'DISCONNECTED'}
          </text>

          {/* DAW node */}
          <rect
            x="18"
            y="126"
            width="162"
            height="60"
            rx="8"
            fill={!isLive ? 'var(--violet-bg)' : 'var(--bg-surface)'}
            stroke={!isLive ? '#7c3aed' : 'var(--border-subtle)'}
            strokeWidth={!isLive ? 2.5 : 1.5}
          />
          <text x="99" y="151" textAnchor="middle" fontSize="10.5" fontWeight="800" fill="var(--text-primary)">
            Computer DAW (USB-B)
          </text>
          <text x="99" y="167" textAnchor="middle" fontSize="8.5" fontFamily="monospace" fill={!isLive ? 'var(--violet-text)' : 'var(--text-muted)'}>
            {!isLive ? 'ACTIVE • 32×32 Playback' : 'IDLE / STANDBY'}
          </text>

          {/* Patch switcher pill */}
          <rect x="188" y="84" width="100" height="42" rx="6" fill="var(--bg-surface)" stroke="var(--accent-cyan)" strokeWidth="1.5" />
          <text x="238" y="96" textAnchor="middle" fontSize="6.8" fontWeight="700" fontFamily="monospace" fill="var(--cyan-text)">
            PATCH LIB
          </text>
          <text x="238" y="107.5" textAnchor="middle" fontSize="6.6" fontFamily="monospace" fill="var(--text-primary)">
            {isLive ? 'Local 1/2/15 +' : 'USB 1–12 / 32'}
          </text>
          <text x="238" y="118.5" textAnchor="middle" fontSize="6.6" fontFamily="monospace" fill="var(--text-primary)">
            {isLive ? 'SLink 1–9' : '(VSC Inputs)'}
          </text>

          {/* Shared SQ-5 channel engine */}
          <rect x="290" y="54" width="200" height="102" rx="10" fill="var(--bg-surface)" stroke="var(--accent-cyan)" strokeWidth="2.5" />
          <text x="390" y="82" textAnchor="middle" fontSize="11.5" fontWeight="800" fill="var(--text-primary)">
            Same SQ-5 Channels
          </text>
          <text x="390" y="99" textAnchor="middle" fontSize="8.5" fontFamily="monospace" fill="var(--cyan-text)">
            HPF • Gate • PEQ • Comp
          </text>
          <text x="390" y="114" textAnchor="middle" fontSize="8.5" fontFamily="monospace" fill="var(--text-secondary)">
            Aux Mixes • FX • DCAs
          </text>
          <text x="390" y="133" textAnchor="middle" fontSize="8" fontWeight="700" fill="var(--emerald-text)">
            100% Identical Processing!
          </text>

          {/* Outputs */}
          <rect x="545" y="34" width="156" height="54" rx="8" fill="var(--cyan-bg)" stroke="var(--accent-cyan)" strokeWidth="1.5" />
          <text x="623" y="57" textAnchor="middle" fontSize="10" fontWeight="700" fill="var(--text-primary)">
            Main PA &amp; IEMs
          </text>
          <text x="623" y="72" textAnchor="middle" fontSize="8.5" fontFamily="monospace" fill="var(--cyan-text)">
            Practice w/o a band!
          </text>

          <rect
            x="545"
            y="120"
            width="156"
            height="54"
            rx="8"
            fill={isLive ? 'var(--amber-bg)' : 'var(--bg-surface)'}
            stroke={isLive ? 'var(--accent-amber)' : 'var(--border-subtle)'}
            strokeWidth={isLive ? 2 : 1.5}
          />
          <text x="623" y="143" textAnchor="middle" fontSize="10" fontWeight="700" fill="var(--text-primary)">
            SQ-Drive USB-A
          </text>
          <text x="623" y="158" textAnchor="middle" fontSize="7.5" fontFamily="monospace" fill={isLive ? 'var(--amber-text)' : 'var(--text-muted)'}>
            {isLive ? 'Mutually excl. w/ USB-B' : 'Mutually excl. w/ USB-B'}
          </text>
        </svg>
      </div>

      <div className={isLive ? 'callout-emerald rounded-lg px-3.5 py-2.5 text-xs' : 'callout-amber rounded-lg px-3.5 py-2.5 text-xs'}>
        {isLive ? (
          <>
            <strong>Sunday Live Checklist:</strong> Confirm <strong>I/O → Inputs = Local 1/2/15 + SLink 1–9</strong> (NOT USB!). <strong>USB-B and SQ-Drive are mutually exclusive</strong> — stay on USB-B when OBS streams over USB (use SQ-Drive only if streaming via analog/Dante). Note that <strong>Setup &gt; Audio &gt; USB Mode is global</strong> and is <strong>NOT recalled by Scene 4</strong>.
          </>
        ) : (
          <>
            <strong>VSC Reminder:</strong> <strong>Setup &gt; Audio &gt; USB Mode is global (NOT recalled by Scene 4!)</strong>, and <strong>USB-B vs. SQ-Drive are mutually exclusive</strong>. Switch USB Mode manually to USB-B, load your VSC patch via <strong>I/O → Library</strong> so preamps stay safe — then <strong>restore Local 1/2/15 + SLink 1–9 before leaving the booth!</strong>
          </>
        )}
      </div>
    </div>
  );
}

/* ============================================================================
 * 12. LayerStripMapDiagram
 * ============================================================================ */

type LayerKey = 'A' | 'B' | 'C' | 'D' | 'E' | 'F';

interface LayerDef {
  key: LayerKey;
  title: string;
  desc: string;
  strips: string[];
}

const SQ5_LAYERS: LayerDef[] = [
  {
    key: 'A',
    title: 'Vocals & Speaking',
    desc: 'Your "Sunday Home" layer — stays live even when you flip away.',
    strips: ['Pastor', 'Podium', 'Lead Vox', 'BGV 1', 'BGV 2', 'BGV 3', 'Host', 'Prayer', 'Acoust 1', 'Keys L', 'Keys R', 'Tracks L', 'Tracks R', 'Media PC', 'FX1 Verb', 'FX2 Delay'],
  },
  {
    key: 'B',
    title: 'Full Band Instruments',
    desc: 'Guitars, bass, keys, and synths for worship builds.',
    strips: ['Bass DI', 'Bass Amp', 'Acoust 1', 'Acoust 2', 'EG1 L', 'EG1 R', 'EG2', 'Keys L', 'Keys R', 'Synth L', 'Synth R', 'Pad L', 'Pad R', 'Cello', 'Violin', 'Spare'],
  },
  {
    key: 'C',
    title: 'Drums & Percussion',
    desc: 'Dedicated drum layer so Layer A stays uncluttered.',
    strips: ['Kick In', 'Kick Out', 'Snare Top', 'Snare Btm', 'Hi-Hat', 'Rack Tom', 'Floor 1', 'Floor 2', 'OH L', 'OH R', 'Room L', 'Room R', 'Cajon', 'Shaker', 'Drum Grp', 'Drum Verb'],
  },
  {
    key: 'D',
    title: 'Tracks, Media & FX',
    desc: 'Backing stems, video playback, room mics, and FX returns.',
    strips: ['Click', 'Guide', 'Loop L', 'Loop R', 'Video L', 'Video R', 'BGM L', 'BGM R', 'Room L', 'Room R', 'FX1 Ret', 'FX2 Ret', 'FX3 Ret', 'FX4 Ret', 'FX5 Ret', 'FX6 Ret'],
  },
  {
    key: 'E',
    title: 'Guests & Overflow',
    desc: 'Special panels, baptism mics, choir mics, and spare inputs.',
    strips: ['Guest 1', 'Guest 2', 'Guest 3', 'Guest 4', 'Baptism', 'Choir L', 'Choir R', 'Youth 1', 'Youth 2', 'Talkback', 'Spare 1', 'Spare 2', 'Spare 3', 'Spare 4', 'Stream', 'Overflow'],
  },
  {
    key: 'F',
    title: 'DCAs, Groups & Masters',
    desc: 'Big-picture faders: 8 DCAs + Aux/Group masters in one glance.',
    strips: ['DCA 1 Vox', 'DCA 2 Band', 'DCA 3 Drum', 'DCA 4 Key', 'DCA 5 Trk', 'DCA 6 Spk', 'DCA 7 FX', 'DCA 8 All', 'Grp Vox', 'Grp Drum', 'Aux1 IEM', 'Aux2 IEM', 'Aux3 Str', 'Mtx Sub', 'Mtx Fill', 'LR Trim'],
  },
];

export function LayerStripMapDiagram() {
  const [activeLayer, setActiveLayer] = useState<LayerKey>('A');
  const layer = SQ5_LAYERS.find((l) => l.key === activeLayer) ?? SQ5_LAYERS[0];

  return (
    <div className="panel-card rounded-xl p-4 sm:p-5 space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <div className="text-xs font-mono uppercase tracking-wider text-[var(--cyan-text)] flex items-center gap-1.5">
            <Layers className="w-3.5 h-3.5" />
            Interactive Surface Browser • 6 × 16 = 96 Assignable Strips
          </div>
          <h4 className="text-sm font-bold text-[var(--text-primary)]">SQ-5 Layers A–F (Example Custom Layout)</h4>
          <p className="text-[11px] text-[var(--text-muted)] mt-0.5">
            Example custom layout — this app’s simulator uses a church-specific A–F layout (where Layer F is Sermon &amp; Prayer).
          </p>
        </div>
        <span className="badge-emerald px-2.5 py-1 rounded-md text-[11px] font-mono font-bold">
          Layer A LIVE in background
        </span>
      </div>

      {/* Browser-style Layer Tabs */}
      <div className="flex flex-wrap gap-1 border-b border-[var(--border-subtle)] pb-2" role="tablist" aria-label="SQ-5 Fader Layers A through F">
        {SQ5_LAYERS.map((l) => {
          const isActive = l.key === activeLayer;
          return (
            <button
              key={l.key}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => setActiveLayer(l.key)}
              className={`px-3 py-1.5 rounded-t-lg text-xs font-mono font-bold border transition-colors ${
                isActive
                  ? 'bg-sky-700 border-sky-700 text-white'
                  : 'bg-[var(--bg-elevated)] border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              Layer {l.key}
            </button>
          );
        })}
      </div>

      {/* Active Layer info */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <div>
          <span className="font-bold text-[var(--text-primary)]">Layer {layer.key}: {layer.title}</span>
          <span className="text-[var(--text-secondary)]"> — {layer.desc}</span>
        </div>
        <span className="font-mono text-[11px] text-[var(--text-muted)]">
          Showing strips {((SQ5_LAYERS.indexOf(layer)) * 16) + 1}–{((SQ5_LAYERS.indexOf(layer)) + 1) * 16} of 96
        </span>
      </div>

      {/* 16 physical faders */}
      <div className="overflow-x-auto pb-1">
        <div className="grid grid-cols-8 sm:grid-cols-16 gap-1.5 min-w-[660px]">
          {layer.strips.map((name, idx) => {
            const isDca = name.startsWith('DCA');
            const isFx = name.startsWith('FX');
            const isMain = name === 'Pastor' || name === 'Lead Vox';
            const badge = isDca ? 'badge-violet' : isFx ? 'badge-amber' : isMain ? 'badge-cyan' : 'badge-slate';
            return (
              <div
                key={`${layer.key}-${idx}`}
                className="rounded-md border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-1.5 flex flex-col items-center justify-between h-28"
              >
                <span className="text-[9px] font-mono text-[var(--text-muted)]">{idx + 1}</span>
                <div className="relative w-1.5 h-12 rounded-full bg-[var(--border-subtle)] flex items-center justify-center">
                  <div
                    className="w-4 h-2.5 rounded-sm bg-[var(--text-primary)] border border-[var(--bg-surface)]"
                    style={{ transform: `translateY(${((idx * 7) % 18) - 9}px)` }}
                  />
                </div>
                <span className={`w-full text-center px-0.5 py-0.5 rounded text-[9px] font-bold leading-tight truncate ${badge}`} title={name}>
                  {name}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      <div className="callout-cyan rounded-lg px-3.5 py-2 text-xs">
        <strong>Just like browser tabs:</strong> Switching from <strong>Layer A</strong> to <strong>Layer {activeLayer === 'A' ? 'C' : activeLayer}</strong> never mutes or turns off Pastor ch1 or Lead Vox! Keep hands clear while motorized faders glide into position.
      </div>
    </div>
  );
}

/* ============================================================================
 * 13. WorkflowSpeedDiagram
 * ============================================================================ */

interface SpeedMove {
  id: string;
  title: string;
  shortTitle: string;
  keys: string[];
  steps: string[];
  tip: string;
}

const SPEED_MOVES: SpeedMove[] = [
  {
    id: 'copy',
    title: 'Copy / Paste / Reset (1-Second Setup)',
    shortTitle: 'Copy / Paste',
    keys: ['Hold COPY', '+ SEL (excl. Preamp)', 'or COPY + <block> IN', 'PASTE + SEL'],
    steps: [
      'Hold COPY on the left side and tap SEL on a well-dialed vocal mic — Copy + SEL already excludes Preamp (gain, +48V, pad) automatically!',
      'To copy a single processing block, use Copy + <block> In (there is no physical PEQ key — hold Copy + EQ In, HPF In, Gate In, or tap a screen block tab).',
      'Hold PASTE and tap SEL on the next vocal mic, or hold RESET and tap SEL (or a knob!) to snap a single band or parameter flat.',
    ],
    tip: 'Copy + SEL already excludes Preamp Gain and +48V by safety default — saving 10 minutes on BGVs and toms!',
  },
  {
    id: 'spill',
    title: 'DCA Spill (Instant Deep Dive)',
    shortTitle: 'DCA Spill',
    keys: ['Assign DCA 1–8', 'Press DCA SEL', 'Adjust Members', 'Press Again → Exit'],
    steps: [
      'Put key groups (Drums, Band, Vocals) on an example custom Layer F with DCAs 1–8 (note: simulator Layer F is Sermon & Prayer).',
      'Tap a DCA’s SEL key (when DCA Spill is enabled) to spill ONLY its member channels across the 16 faders.',
      'Tweak the snare or BGV quickly, then tap the DCA SEL again to snap straight back to your layer!',
    ],
    tip: 'Keeps volunteers calm on Layer A/F instead of hunting across Layers B, C, and D mid-chorus.',
  },
  {
    id: 'geq',
    title: 'GEQ Fader Flip + Live RTA',
    shortTitle: 'GEQ Flip + RTA',
    keys: ['Select LR / Aux', 'Press GEQ Flip', 'Spot Red RTA Peak', 'Pull Fader -3 dB'],
    steps: [
      'Select the offending speaker bus (Main LR or a stage wedge Aux).',
      'Press the physical GEQ Fader Flip button below the upper-right EQ arc (NOT on the touchscreen) so the 28 graphic EQ bands map onto your motorized faders.',
      'Watch the glowing live RTA bar highlight the ringing frequency, then pull that single fader down 2–4 dB.',
    ],
    tip: 'Far faster and more tactile than dragging tiny sliders on a touchscreen during a live ring-out.',
  },
  {
    id: 'gang',
    title: 'Input Stereo vs. Ganging',
    shortTitle: 'Stereo vs Gang',
    keys: ['Setup → Mixer Config', 'Input Stereo', 'vs.', 'Processing → Ganging'],
    steps: [
      'Use Input Stereo for permanent L/R pairs (Keys, Tracks, Media PC) — uses 1 strip and shares all processing.',
      'Use Ganging to link chosen parameters (like PEQ + Comp, without forcing identical pan/faders) across separate channels like Overhead L/R or Choir mics.',
    ],
    tip: 'Ganging lets you pan OH L/R hard left/right while editing both mics’ EQ together.',
  },
  {
    id: 'backup',
    title: 'Library Presets & USB Show Backup',
    shortTitle: 'Library / USB',
    keys: ['Physical LIBRARY Key', 'or Screen Library Tab', 'Scenes / Shows', 'Backup to FAT32 USB'],
    steps: [
      'Press the dedicated physical Library button (upper-left beside Preamp) or open screen Library tabs to save golden Pastor Headset or Kick presets so any volunteer can recall them in 2 taps.',
      'Before firmware updates, guest engineers, or holidays, save the entire Show to a FAT32 USB stick on the SQ-Drive port.',
    ],
    tip: 'Always keep a "SUNDAY MASTER" Show file safely archived on USB in the sound booth drawer.',
  },
];

export function WorkflowSpeedDiagram() {
  const [activeId, setActiveId] = useState<string>('copy');
  const move = SPEED_MOVES.find((m) => m.id === activeId) ?? SPEED_MOVES[0];

  return (
    <div className="panel-card rounded-xl p-4 sm:p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <div className="text-xs font-mono uppercase tracking-wider text-[var(--cyan-text)] flex items-center gap-1.5">
            <Zap className="w-3.5 h-3.5" />
            Interactive Cheat Sheet • 5 Pro Moves
          </div>
          <h4 className="text-sm font-bold text-[var(--text-primary)]">SQ-5 Workflow Speed Moves</h4>
        </div>
      </div>

      <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="SQ-5 speed moves">
        {SPEED_MOVES.map((m) => {
          const active = m.id === activeId;
          return (
            <button
              key={m.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setActiveId(m.id)}
              className={`px-2.5 py-1.5 rounded-lg text-xs font-bold border transition-colors ${
                active
                  ? 'bg-sky-700 border-sky-700 text-white'
                  : 'bg-[var(--bg-elevated)] border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              {m.shortTitle}
            </button>
          );
        })}
      </div>

      <div className="console-elevated rounded-lg p-4 space-y-3">
        <h5 className="text-sm font-bold text-[var(--text-primary)]">{move.title}</h5>

        {/* Keystroke caps */}
        <div className="flex flex-wrap items-center gap-2">
          {move.keys.map((k, idx) => (
            <div key={`${move.id}-${idx}`} className="flex items-center gap-2">
              <span className="px-2.5 py-1.5 rounded-md bg-[var(--bg-surface)] border-2 border-[var(--border-subtle)] text-xs font-mono font-bold text-[var(--text-primary)] shadow-xs">
                {k}
              </span>
              {idx < move.keys.length - 1 && (
                <span className="text-[var(--text-muted)] font-mono text-xs" aria-hidden="true">→</span>
              )}
            </div>
          ))}
        </div>

        <ol className="space-y-1.5 list-decimal list-inside text-xs text-[var(--text-secondary)] leading-relaxed">
          {move.steps.map((s) => (
            <li key={s}>{s}</li>
          ))}
        </ol>

        <div className="callout-emerald rounded px-3 py-2 text-xs">
          <strong>Sunday Time Saver: </strong>
          {move.tip}
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
 * 14. FxRackBudgetDiagram
 * ============================================================================ */

type FxRoutingMode = 'return' | 'insert';

interface FxOption {
  id: string;
  label: string;
  tier: 'stock' | 'paid' | 'free';
}

const RETURN_OPTIONS: FxOption[] = [
  { id: 'plate', label: 'Vocal Plate', tier: 'stock' },
  { id: 'hall', label: 'Warm Hall', tier: 'stock' },
  { id: 'tap-delay', label: 'Stereo Tap Delay', tier: 'stock' },
  { id: 'chamber', label: 'Chamber Verb', tier: 'stock' },
  { id: 'adt', label: 'ADT / Doubler', tier: 'stock' },
  { id: 'chorus', label: 'Chorus', tier: 'stock' },
  { id: 'spare', label: 'Spare / Bypass', tier: 'free' },
];

const INSERT_OPTIONS: FxOption[] = [
  { id: 'deesser', label: 'De-Esser', tier: 'paid' },
  { id: 'dyneq', label: 'Dynamic EQ (DynEQ)', tier: 'paid' },
  { id: 'mbcomp', label: 'Multiband Comp', tier: 'paid' },
  { id: 'geq', label: 'RackExtra GEQ / Transient', tier: 'stock' },
  { id: 'spare', label: 'Spare / Bypass', tier: 'free' },
];

interface FxSlotState {
  slot: number;
  mode: FxRoutingMode;
  engineId: string;
}

const INITIAL_SLOTS: FxSlotState[] = [
  { slot: 1, mode: 'return', engineId: 'plate' },
  { slot: 2, mode: 'return', engineId: 'tap-delay' },
  { slot: 3, mode: 'return', engineId: 'hall' },
  { slot: 4, mode: 'return', engineId: 'adt' },
  { slot: 5, mode: 'insert', engineId: 'deesser' },
  { slot: 6, mode: 'insert', engineId: 'dyneq' },
  { slot: 7, mode: 'insert', engineId: 'mbcomp' },
  { slot: 8, mode: 'return', engineId: 'spare' },
];

export function FxRackBudgetDiagram() {
  const [slots, setSlots] = useState<FxSlotState[]>(INITIAL_SLOTS);

  const getOption = (s: FxSlotState): FxOption => {
    const pool = s.mode === 'return' ? RETURN_OPTIONS : INSERT_OPTIONS;
    return pool.find((o) => o.id === s.engineId) ?? pool[0];
  };

  const updateMode = (slotNum: number, mode: FxRoutingMode) => {
    setSlots((prev) =>
      prev.map((s) =>
        s.slot === slotNum
          ? { ...s, mode, engineId: mode === 'return' ? 'plate' : 'deesser' }
          : s,
      ),
    );
  };

  const updateEngine = (slotNum: number, engineId: string) => {
    setSlots((prev) => prev.map((s) => (s.slot === slotNum ? { ...s, engineId } : s)));
  };

  const counts = slots.reduce(
    (acc, s) => {
      const opt = getOption(s);
      if (opt.tier === 'free') {
        acc.free += 1;
      } else {
        if (s.mode === 'return') acc.returns += 1;
        else acc.inserts += 1;
        if (opt.tier === 'stock') acc.stock += 1;
        if (opt.tier === 'paid') acc.paid += 1;
      }
      return acc;
    },
    { returns: 0, inserts: 0, stock: 0, paid: 0, free: 0 },
  );

  return (
    <div className="panel-card rounded-xl p-4 sm:p-5 space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <div className="text-xs font-mono uppercase tracking-wider text-[var(--cyan-text)] flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5" />
            Interactive 8-Slot Stereo RackExtra FX Planner
          </div>
          <h4 className="text-sm font-bold text-[var(--text-primary)]">Budget FX 1–8 Across Mix → Return &amp; Inserts</h4>
        </div>
        <div className="flex flex-wrap gap-1.5 text-[10px] font-mono font-bold">
          <span className="badge-cyan px-2 py-0.5 rounded">Mix→Ret: {counts.returns}</span>
          <span className="badge-violet px-2 py-0.5 rounded">Insert: {counts.inserts}</span>
          <span className="badge-emerald px-2 py-0.5 rounded">Stock: {counts.stock}</span>
          <span className="badge-amber px-2 py-0.5 rounded">Paid Add-On: {counts.paid}</span>
          <span className="badge-slate px-2 py-0.5 rounded">Free: {counts.free}</span>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
        {slots.map((s) => {
          const pool = s.mode === 'return' ? RETURN_OPTIONS : INSERT_OPTIONS;
          const opt = getOption(s);
          const tierBadge =
            opt.tier === 'paid' ? 'badge-amber' : opt.tier === 'stock' ? 'badge-emerald' : 'badge-slate';
          const tierLabel = opt.tier === 'paid' ? 'PAID ADD-ON' : opt.tier === 'stock' ? 'STOCK' : 'FREE';

          return (
            <div key={s.slot} className="console-elevated rounded-lg p-3 space-y-2">
              <div className="flex items-center justify-between gap-1">
                <span className="text-xs font-mono font-bold text-[var(--text-primary)]">FX {s.slot}</span>
                <span className={`px-1.5 py-0.5 rounded text-[9px] font-mono font-bold ${tierBadge}`}>
                  {tierLabel}
                </span>
              </div>

              <div className="flex gap-1" role="group" aria-label={`FX slot ${s.slot} routing mode`}>
                <button
                  type="button"
                  onClick={() => updateMode(s.slot, 'return')}
                  aria-pressed={s.mode === 'return'}
                  className={`flex-1 py-1 rounded text-[10px] font-bold border ${
                    s.mode === 'return'
                      ? 'bg-sky-700 border-sky-700 text-white'
                      : 'bg-[var(--bg-surface)] border-[var(--border-subtle)] text-[var(--text-secondary)]'
                  }`}
                >
                  Mix → Ret
                </button>
                <button
                  type="button"
                  onClick={() => updateMode(s.slot, 'insert')}
                  aria-pressed={s.mode === 'insert'}
                  className={`flex-1 py-1 rounded text-[10px] font-bold border ${
                    s.mode === 'insert'
                      ? 'bg-violet-700 border-violet-700 text-white'
                      : 'bg-[var(--bg-surface)] border-[var(--border-subtle)] text-[var(--text-secondary)]'
                  }`}
                >
                  Insert
                </button>
              </div>

              <select
                value={s.engineId}
                aria-label={`FX slot ${s.slot} engine selection`}
                onChange={(e) => updateEngine(s.slot, e.target.value)}
                className="w-full rounded border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)] text-[11px] font-semibold px-2 py-1.5"
              >
                {pool.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.label} ({item.tier === 'paid' ? 'Paid' : item.tier === 'stock' ? 'Stock' : 'Free'})
                  </option>
                ))}
              </select>

              <div className="text-[10px] text-[var(--text-muted)] font-mono truncate">
                {s.mode === 'return' ? `Return: FX ${s.slot} Ret (stereo)` : 'Inline Ch/Group Insert'}
              </div>
            </div>
          );
        })}
      </div>

      {/* Zero-slot DEEP callout */}
      <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-3 grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
        <div>
          <div className="font-bold text-[var(--emerald-text)] mb-0.5">Stock &amp; Free (0 FX Slots — Built-in)</div>
          <div className="text-[var(--text-secondary)]">
            Stock: <strong>Manual Peak / RMS Comp</strong>, Gate, plus standard RackExtra FX (verbs/delays/modulators). Free with registration: <strong>Tube Stage</strong> preamp emulation.
          </div>
        </div>
        <div>
          <div className="font-bold text-[var(--amber-text)] mb-0.5">Paid DEEP (0 FX Slots • 0 Extra Latency!)</div>
          <div className="text-[var(--text-secondary)]">
            Paid DEEP: <strong>OptTronik</strong>, <strong>Peak Limiter 76</strong>, <strong>16VU</strong>, <strong>16T</strong>, <strong>Mighty</strong> run directly in channel/mix strips. Paid RackExtra Add-Ons (<strong>De-Esser</strong>, <strong>DynEQ</strong>, <strong>Multiband Comp</strong>) take 1 FX slot each.
          </div>
        </div>
      </div>

      <div className="callout-cyan rounded-lg px-3.5 py-2 text-xs">
        <strong>Architecture Reminder:</strong> SQ-5 gives you <strong>4 FX Send buses (FX 1–4)</strong>, <strong>8 stereo RackExtra engines</strong>, and <strong>8 dedicated stereo FX Returns</strong>. Racks 5–8 can be fed from Auxes, shared sends, or switched to Inserts!
      </div>
    </div>
  );
}
