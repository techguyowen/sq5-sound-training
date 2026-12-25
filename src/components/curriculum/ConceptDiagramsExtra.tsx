import { useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Headphones,
  Power,
  RotateCcw,
  ShieldAlert,
  Sliders,
  Usb,
  Volume2,
  Wifi,
  XCircle,
  Zap,
} from 'lucide-react';
import type { InlineVisualKind } from '../../types/domain';

/* ============================================================================
 * 1. ChannelStripAnatomyDiagram
 * ============================================================================ */

type StripZoneId = 'scribble' | 'mute' | 'sel' | 'pafl' | 'pk' | 'chromatic' | 'fader';
type MuteLedMode = 'solid' | 'short-flash' | 'long-flash';

interface StripZoneMeta {
  id: StripZoneId;
  order: number;
  label: string;
  shortLabel: string;
  affectsRoom: boolean;
  roomBadge: string;
  summary: string;
  sundayTip: string;
}

const STRIP_ZONES: readonly StripZoneMeta[] = [
  {
    id: 'scribble',
    order: 1,
    label: 'LCD Scribble Strip',
    shortLabel: 'Scribble Strip',
    affectsRoom: false,
    roomBadge: 'Display Only',
    summary:
      'Backlit color LCD showing the channel name, input source badge (LOC / SLK / USB), and church color group. Common Sunday palette: Cyan = Speaking, Amber = Vocals, Emerald = Band/Drums, Slate = Media.',
    sundayTip:
      'Spot a channel that silently flipped to USB after Virtual Soundcheck right here — before soundcheck starts.',
  },
  {
    id: 'mute',
    order: 2,
    label: 'Red MUTE Button (3 LED States)',
    shortLabel: 'MUTE',
    affectsRoom: true,
    roomBadge: 'Changes Room Sound',
    summary:
      'Cuts this channel from Main LR and sends. Watch the LED cadence: Solid Red = local strip mute only. Short Flash = muted by a parent Mute Group (MG) or DCA only. Long Flash = BOTH local mute AND parent MG/DCA mute are active.',
    sundayTip:
      'A long-flashing strip stays silent even after you release SK2/SK3/SK4/SK8 — tap the strip MUTE once to clear the local mute.',
  },
  {
    id: 'sel',
    order: 3,
    label: 'Teal SEL Button',
    shortLabel: 'SEL',
    affectsRoom: false,
    roomBadge: 'No Room Sound Change',
    summary:
      'Selects this strip so the upper-left Preamp/HPF/Gate/Comp/Pan encoders, upper-right EQ arc, and touchscreen focus on this channel.',
    sundayTip:
      'Always glance at which strip glows teal SEL before turning any top-deck knob — knobs follow SEL, never the fader under your finger.',
  },
  {
    id: 'pafl',
    order: 4,
    label: 'Amber PAFL Button',
    shortLabel: 'PAFL',
    affectsRoom: false,
    roomBadge: 'No Room Sound Change',
    summary:
      'Pre-Fade / After-Fade Listen routes this channel privately to the top-right 1/4" TRS Phones jack and the 12-segment stereo meter beside the screen.',
    sundayTip:
      'Audition an unconfirmed mic or spare wireless in headphones BEFORE unmuting it to the sanctuary PA.',
  },
  {
    id: 'pk',
    order: 5,
    label: 'Red Pk LED (−3 dBFS)',
    shortLabel: 'Pk (−3 dBFS)',
    affectsRoom: false,
    roomBadge: 'Warning Indicator',
    summary:
      'Triggers at −3 dBFS — just 3 dB before harsh digital clipping (0 dBFS). Tells you the preamp input is running too hot, regardless of where the fader sits.',
    sundayTip:
      'If Pk flashes red, turn down Preamp Gain (or engage −20 dB Pad) — pulling the fader down will NOT stop converter clipping.',
  },
  {
    id: 'chromatic',
    order: 6,
    label: 'Chromatic Meter LED',
    shortLabel: 'Chromatic LED',
    affectsRoom: false,
    roomBadge: 'Level Indicator',
    summary:
      'Single color-shifting RGB LED sitting beside Pk directly above the fader track. Shifts green (healthy signal) → yellow/amber (0 dB SQ = −18 dBFS sweet spot) → orange (loud peaks) → red (near clip).',
    sundayTip:
      'Scan all 16 strips in 1 second: healthy Sunday mics kiss green/yellow. Press PAFL for the exact 12-segment meter readout.',
  },
  {
    id: 'fader',
    order: 7,
    label: '100 mm Motorized Fader (Bold 0 Unity)',
    shortLabel: 'Motorized Fader',
    affectsRoom: true,
    roomBadge: 'Changes Room Sound',
    summary:
      'Adjusts how loud this channel feeds the active Mix Select bus (usually Main LR, or Sends-on-Faders when a blue Aux is lit). Scale runs −∞ to +10 dB with the bold 0 dB Unity mark.',
    sundayTip:
      'Keep hands clear when changing Layers A–F or recalling Scenes so you do not fight the motors. Normal speaking mics sit right near bold 0.',
  },
];

const MUTE_STATES: Record<
  MuteLedMode,
  { label: string; short: string; detail: string; dutyLabel: string }
> = {
  solid: {
    label: 'Solid Red',
    short: 'Local Mute Only',
    detail: 'Pressed directly on this strip. Tapping MUTE once unmutes immediately (assuming no MG/DCA is active).',
    dutyLabel: 'Continuous ON (100% duty)',
  },
  'short-flash': {
    label: 'Short Flash',
    short: 'MG / DCA Mute Only',
    detail: 'Silenced by a parent Mute Group (SK2–4 / SK8) or DCA mute. Unmute the parent group to restore audio.',
    dutyLabel: 'Brief blip ON, long OFF',
  },
  'long-flash': {
    label: 'Long Flash',
    short: 'BOTH Local & MG / DCA',
    detail: 'Both local strip MUTE and a parent MG/DCA mute are engaged. Releasing the MG leaves it Solid Red (still silent)!',
    dutyLabel: 'Long ON, brief dip OFF',
  },
};

const MUTE_CYCLE: readonly MuteLedMode[] = ['solid', 'short-flash', 'long-flash'];

const FADER_TICKS: readonly { db: number; label: string; bold?: boolean }[] = [
  { db: 10, label: '10' },
  { db: 5, label: '5' },
  { db: 0, label: '0', bold: true },
  { db: -5, label: '5' },
  { db: -10, label: '10' },
  { db: -20, label: '20' },
  { db: -30, label: '30' },
  { db: -40, label: '40' },
  { db: -60, label: '∞' },
];

const SIMPLE_STRIP_SENTENCES: Record<StripZoneId, string> = {
  scribble: 'Color screen showing the channel name, input source (SLK, LOC, or USB), and group color.',
  mute: 'Red MUTE silences this channel in the room; unlit means it is live.',
  sel: 'Teal SEL focuses this channel on the touchscreen and top knobs without changing sound.',
  pafl: 'Amber PAFL sends this channel privately to your headphones, never the room.',
  pk: 'Red Pk lights at −3 dBFS when the preamp input is close to clipping.',
  chromatic: 'Color-shifting LED moves from green to yellow for healthy level and orange near clip.',
  fader: 'Slides this channel louder or quieter; bold 0 is normal speaking Unity.',
};

export function ChannelStripAnatomyDiagram({ simple = false }: { simple?: boolean } = {}) {
  const [selectedZone, setSelectedZone] = useState<StripZoneId>('mute');
  const [muteMode, setMuteMode] = useState<MuteLedMode>('solid');
  const [demoMeterPct, setDemoMeterPct] = useState<number>(62);
  const [faderDb, setFaderDb] = useState<number>(0);

  const activeZone = STRIP_ZONES.find((z) => z.id === selectedZone) ?? STRIP_ZONES[0];

  const cycleMuteMode = () => {
    setMuteMode((prev) => MUTE_CYCLE[(MUTE_CYCLE.indexOf(prev) + 1) % MUTE_CYCLE.length]);
  };

  const chromaticColor =
    demoMeterPct >= 88
      ? '#ef4444'
      : demoMeterPct >= 74
        ? '#f97316'
        : demoMeterPct >= 52
          ? '#eab308'
          : demoMeterPct >= 18
            ? '#10b981'
            : '#334155';

  const chromaticLabel =
    demoMeterPct >= 88
      ? 'Red — Near Clip!'
      : demoMeterPct >= 74
        ? 'Orange — Loud Peaks'
        : demoMeterPct >= 52
          ? 'Yellow — 0 dB SQ Sweet Spot'
          : demoMeterPct >= 18
            ? 'Green — Healthy Signal'
            : 'Dim — Very Quiet';

  const faderPct = ((faderDb + 60) / 70) * 100;
  const zeroPct = (60 / 70) * 100;

  if (simple) {
    return (
      <div className="flex flex-col sm:flex-row items-center justify-center gap-6 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5">
        <div
          className="w-[152px] shrink-0 rounded-xl border-2 border-slate-600 bg-[#141923] p-2.5 shadow-lg select-none space-y-2"
          aria-label="Interactive SQ-5 channel strip"
        >
          <button
            type="button"
            onClick={() => setSelectedZone('scribble')}
            aria-pressed={selectedZone === 'scribble'}
            aria-label="LCD Scribble Strip"
            className={`w-full rounded-md border px-2 py-1.5 text-center transition-all bg-cyan-300 text-slate-950 ${
              selectedZone === 'scribble'
                ? 'ring-2 ring-cyan-400 ring-offset-2 ring-offset-[#141923] border-white'
                : 'border-cyan-500/80 hover:brightness-105'
            }`}
          >
            <div className="text-[11px] font-bold leading-tight">Pastor</div>
            <div className="text-[9px] font-mono font-semibold text-slate-800">LOC 1</div>
          </button>

          <button
            type="button"
            onClick={() => setSelectedZone('mute')}
            aria-pressed={selectedZone === 'mute'}
            aria-label="Red Mute button"
            className={`w-full rounded-md border py-1.5 text-xs font-mono font-bold tracking-wider transition-all bg-red-600 border-red-300 text-white ${
              selectedZone === 'mute'
                ? 'ring-2 ring-cyan-400 ring-offset-2 ring-offset-[#141923]'
                : 'hover:brightness-110'
            }`}
          >
            MUTE
          </button>

          <button
            type="button"
            onClick={() => setSelectedZone('sel')}
            aria-pressed={selectedZone === 'sel'}
            aria-label="Teal SEL button"
            className={`w-full rounded-md border py-1.5 text-xs font-mono font-bold tracking-wider transition-all bg-teal-500 border-teal-200 text-slate-950 ${
              selectedZone === 'sel'
                ? 'ring-2 ring-cyan-400 ring-offset-2 ring-offset-[#141923]'
                : 'hover:brightness-110'
            }`}
          >
            SEL
          </button>

          <button
            type="button"
            onClick={() => setSelectedZone('pafl')}
            aria-pressed={selectedZone === 'pafl'}
            aria-label="Amber PAFL button"
            className={`w-full rounded-md border py-1.5 text-xs font-mono font-bold tracking-wider transition-all bg-amber-400 border-amber-200 text-slate-950 ${
              selectedZone === 'pafl'
                ? 'ring-2 ring-cyan-400 ring-offset-2 ring-offset-[#141923]'
                : 'hover:brightness-110'
            }`}
          >
            PAFL
          </button>

          <div className="grid grid-cols-2 gap-1.5">
            <button
              type="button"
              onClick={() => setSelectedZone('pk')}
              aria-pressed={selectedZone === 'pk'}
              aria-label="Peak LED"
              className={`rounded-md border px-1 py-1 bg-[#0b0e14] flex flex-col items-center gap-0.5 transition-all ${
                selectedZone === 'pk'
                  ? 'border-cyan-400 ring-2 ring-cyan-400'
                  : 'border-slate-700 hover:border-slate-500'
              }`}
            >
              <span className="w-2.5 h-2.5 rounded-full bg-red-800 border border-red-300" />
              <span className="text-[9px] font-mono font-bold text-slate-200">Pk</span>
            </button>

            <button
              type="button"
              onClick={() => setSelectedZone('chromatic')}
              aria-pressed={selectedZone === 'chromatic'}
              aria-label="Signal meter LED"
              className={`rounded-md border px-1 py-1 bg-[#0b0e14] flex flex-col items-center gap-0.5 transition-all ${
                selectedZone === 'chromatic'
                  ? 'border-cyan-400 ring-2 ring-cyan-400'
                  : 'border-slate-700 hover:border-slate-500'
              }`}
            >
              <span
                className="w-2.5 h-2.5 rounded-full border border-white/60"
                style={{ backgroundColor: chromaticColor }}
              />
              <span className="text-[9px] font-mono font-bold text-slate-200">Sig</span>
            </button>
          </div>

          <button
            type="button"
            onClick={() => setSelectedZone('fader')}
            aria-pressed={selectedZone === 'fader'}
            aria-label="Motorized fader"
            className={`w-full rounded-lg border px-2 py-2 bg-[#0d1118] transition-all ${
              selectedZone === 'fader'
                ? 'border-cyan-400 ring-2 ring-cyan-400'
                : 'border-slate-700 hover:border-slate-500'
            }`}
          >
            <div className="relative h-28 flex items-center justify-center">
              <div className="absolute left-0 inset-y-0.5 flex flex-col justify-between text-[8px] font-mono text-slate-400">
                <span>10</span>
                <span className="text-amber-300 font-bold text-[10px]">0</span>
                <span>∞</span>
              </div>
              <div className="relative h-full w-1.5 rounded-full bg-black border border-slate-700">
                <div
                  className="absolute -left-3.5 -right-3.5 h-0.5 bg-amber-300"
                  style={{ bottom: `${zeroPct}%` }}
                />
                <div
                  className="absolute left-1/2 -translate-x-1/2 w-7 h-5 rounded-sm border border-white bg-gradient-to-b from-slate-100 to-slate-300 flex items-center justify-center"
                  style={{ bottom: `calc(${zeroPct}% - 10px)` }}
                >
                  <div className="w-4 h-0.5 bg-slate-950 rounded-full" />
                </div>
              </div>
              <div
                className="absolute right-0 text-[8px] font-mono font-bold text-amber-300"
                style={{ bottom: `calc(${zeroPct}% - 5px)` }}
              >
                0
              </div>
            </div>
          </button>
        </div>

        <div className="flex-1 min-w-0 max-w-xs text-center sm:text-left space-y-1.5">
          <div className="text-sm font-bold text-[var(--text-primary)]">{activeZone.shortLabel}</div>
          <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
            {SIMPLE_STRIP_SENTENCES[activeZone.id]}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="panel-card rounded-xl p-4 sm:p-5 space-y-4">
      <style>{`
        @keyframes sqShortFlash {
          0%, 72%, 100% { background-color: #3f151b; border-color: #7f1d1d; color: #fca5a5; box-shadow: none; }
          78%, 90% { background-color: #ef4444; border-color: #fecaca; color: #ffffff; box-shadow: 0 0 12px rgba(239,68,68,0.85); }
        }
        @keyframes sqLongFlash {
          0%, 72%, 100% { background-color: #ef4444; border-color: #fecaca; color: #ffffff; box-shadow: 0 0 12px rgba(239,68,68,0.85); }
          80%, 92% { background-color: #3f151b; border-color: #7f1d1d; color: #fca5a5; box-shadow: none; }
        }
        .sq-mute-short-flash { animation: sqShortFlash 1.2s linear infinite; }
        .sq-mute-long-flash { animation: sqLongFlash 1.2s linear infinite; }
        @media (prefers-reduced-motion: reduce) {
          .sq-mute-short-flash { animation: none; background-color: #7f1d1d; border-color: #f87171; border-style: dashed; color: #fecaca; }
          .sq-mute-long-flash { animation: none; background-color: #dc2626; border-color: #fde047; border-width: 2px; color: #ffffff; }
        }
      `}</style>

      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <div className="text-xs font-mono uppercase tracking-wider text-[var(--cyan-text)]">
            Interactive Hardware Map • Click any zone
          </div>
          <h4 className="text-sm font-bold text-[var(--text-primary)]">
            SQ-5 Single Channel Strip Anatomy (Top-Down Layout)
          </h4>
        </div>
        <span className="badge-cyan px-2.5 py-0.5 rounded-full text-[11px] font-mono font-semibold">
          16+1 Motorized Strips
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-[176px_1fr] gap-4 items-start">
        {/* Realistic dark hardware strip housing — high-contrast in both light & dark modes */}
        <div
          className="mx-auto w-[164px] rounded-xl border-2 border-slate-600 bg-[#141923] p-3 shadow-lg select-none space-y-2.5"
          aria-label="Interactive vertical SQ-5 channel strip"
        >
          <div className="text-[9px] font-mono uppercase tracking-widest text-slate-400 text-center">
            Ch 1 • Layer A
          </div>

          {/* 1. Scribble Strip */}
          <button
            type="button"
            onClick={() => setSelectedZone('scribble')}
            aria-pressed={selectedZone === 'scribble'}
            aria-label="Zone 1: LCD Scribble Strip"
            className={`w-full rounded-md border px-2 py-2 text-center transition-all bg-cyan-300 text-slate-950 ${
              selectedZone === 'scribble'
                ? 'ring-2 ring-cyan-400 ring-offset-2 ring-offset-[#141923] border-white'
                : 'border-cyan-500/80 hover:brightness-105'
            }`}
          >
            <div className="text-[11px] font-bold leading-tight">Pastor</div>
            <div className="text-[9px] font-mono font-semibold text-slate-800 mt-0.5">
              LOC 1 • +48V
            </div>
          </button>

          {/* 2. Red MUTE */}
          <button
            type="button"
            onClick={() => {
              if (selectedZone === 'mute') {
                cycleMuteMode();
              } else {
                setSelectedZone('mute');
              }
            }}
            aria-pressed={selectedZone === 'mute'}
            aria-label={`Zone 2: Mute button (${MUTE_STATES[muteMode].label})`}
            className={`w-full rounded-md border py-2 text-xs font-mono font-bold tracking-wider transition-all ${
              muteMode === 'solid'
                ? 'bg-red-600 border-red-300 text-white shadow-[0_0_12px_rgba(239,68,68,0.75)]'
                : muteMode === 'short-flash'
                  ? 'sq-mute-short-flash'
                  : 'sq-mute-long-flash'
            } ${
              selectedZone === 'mute'
                ? 'ring-2 ring-cyan-400 ring-offset-2 ring-offset-[#141923]'
                : ''
            }`}
          >
            MUTE
          </button>

          {/* 3. Teal SEL */}
          <button
            type="button"
            onClick={() => setSelectedZone('sel')}
            aria-pressed={selectedZone === 'sel'}
            aria-label="Zone 3: Teal SEL button"
            className={`w-full rounded-md border py-2 text-xs font-mono font-bold tracking-wider transition-all bg-teal-500 border-teal-200 text-slate-950 shadow-[0_0_10px_rgba(20,184,166,0.5)] ${
              selectedZone === 'sel'
                ? 'ring-2 ring-cyan-400 ring-offset-2 ring-offset-[#141923]'
                : 'hover:brightness-110'
            }`}
          >
            SEL
          </button>

          {/* 4. Amber PAFL */}
          <button
            type="button"
            onClick={() => setSelectedZone('pafl')}
            aria-pressed={selectedZone === 'pafl'}
            aria-label="Zone 4: Amber PAFL button"
            className={`w-full rounded-md border py-2 text-xs font-mono font-bold tracking-wider transition-all bg-amber-400 border-amber-200 text-slate-950 shadow-[0_0_10px_rgba(245,158,11,0.45)] ${
              selectedZone === 'pafl'
                ? 'ring-2 ring-cyan-400 ring-offset-2 ring-offset-[#141923]'
                : 'hover:brightness-110'
            }`}
          >
            PAFL
          </button>

          {/* 5 & 6. Pk LED + Chromatic Meter LED */}
          <div className="grid grid-cols-2 gap-1.5 pt-0.5">
            <button
              type="button"
              onClick={() => setSelectedZone('pk')}
              aria-pressed={selectedZone === 'pk'}
              aria-label="Zone 5: Peak LED at minus 3 dBFS"
              className={`rounded-md border px-1 py-1.5 bg-[#0b0e14] flex flex-col items-center gap-1 transition-all ${
                selectedZone === 'pk'
                  ? 'border-cyan-400 ring-2 ring-cyan-400'
                  : 'border-slate-700 hover:border-slate-500'
              }`}
            >
              <span
                className="w-3 h-3 rounded-full border border-red-300"
                style={{
                  backgroundColor: demoMeterPct >= 88 ? '#ef4444' : '#7f1d1d',
                  boxShadow: demoMeterPct >= 88 ? '0 0 8px rgba(239,68,68,0.95)' : 'none',
                }}
              />
              <span className="text-[9px] font-mono font-bold text-slate-200">Pk</span>
            </button>

            <button
              type="button"
              onClick={() => setSelectedZone('chromatic')}
              aria-pressed={selectedZone === 'chromatic'}
              aria-label="Zone 6: Chromatic Meter LED"
              className={`rounded-md border px-1 py-1.5 bg-[#0b0e14] flex flex-col items-center gap-1 transition-all ${
                selectedZone === 'chromatic'
                  ? 'border-cyan-400 ring-2 ring-cyan-400'
                  : 'border-slate-700 hover:border-slate-500'
              }`}
            >
              <span
                className="w-3 h-3 rounded-full border border-white/60 transition-colors"
                style={{
                  backgroundColor: chromaticColor,
                  boxShadow: `0 0 9px ${chromaticColor}`,
                }}
              />
              <span className="text-[9px] font-mono font-bold text-slate-200">Sig</span>
            </button>
          </div>

          {/* 7. Motorized Fader */}
          <button
            type="button"
            onClick={() => setSelectedZone('fader')}
            aria-pressed={selectedZone === 'fader'}
            aria-label="Zone 7: 100mm Motorized Fader"
            className={`w-full rounded-lg border px-2 py-2.5 bg-[#0d1118] transition-all ${
              selectedZone === 'fader'
                ? 'border-cyan-400 ring-2 ring-cyan-400'
                : 'border-slate-700 hover:border-slate-500'
            }`}
          >
            <div className="relative h-44 flex items-center justify-center">
              {/* Scale ticks left side */}
              <div className="absolute left-0 inset-y-1 flex flex-col justify-between text-[8px] font-mono text-slate-400">
                {FADER_TICKS.map((tick) => (
                  <span
                    key={tick.label + tick.db}
                    className={tick.bold ? 'text-amber-300 font-bold text-[10px]' : ''}
                  >
                    {tick.label}
                  </span>
                ))}
              </div>
              {/* Track */}
              <div className="relative h-full w-1.5 rounded-full bg-black border border-slate-700">
                {/* Bold 0 unity mark */}
                <div
                  className="absolute -left-4 -right-4 h-0.5 bg-amber-300 shadow-[0_0_6px_rgba(252,211,77,0.9)]"
                  style={{ bottom: `${zeroPct}%` }}
                />
                {/* Cap */}
                <div
                  className="absolute left-1/2 -translate-x-1/2 w-8 h-6 rounded-sm border border-white bg-gradient-to-b from-slate-100 to-slate-300 shadow-[0_4px_10px_rgba(0,0,0,0.7)] flex items-center justify-center transition-all duration-150"
                  style={{ bottom: `calc(${faderPct}% - 12px)` }}
                >
                  <div className="w-5 h-0.5 bg-slate-950 rounded-full" />
                </div>
              </div>
              {/* Scale right unity tag */}
              <div
                className="absolute right-0 text-[8px] font-mono font-bold text-amber-300"
                style={{ bottom: `calc(${zeroPct}% - 5px)` }}
              >
                0 dB
              </div>
            </div>
            <div className="text-[10px] font-mono text-slate-300 text-center mt-1.5">
              {faderDb <= -60 ? '−∞ dB' : `${faderDb > 0 ? '+' : ''}${faderDb} dB`}
            </div>
          </button>
        </div>

        {/* Right panel: zone picker pills + active callout card */}
        <div className="space-y-3">
          <div className="flex flex-wrap gap-1.5" role="group" aria-label="Channel strip zone buttons">
            {STRIP_ZONES.map((zone) => {
              const active = zone.id === selectedZone;
              return (
                <button
                  key={zone.id}
                  type="button"
                  onClick={() => setSelectedZone(zone.id)}
                  aria-pressed={active}
                  className={`px-2.5 py-1 rounded-md text-xs font-semibold border transition-colors ${
                    active
                      ? 'bg-sky-700 border-sky-700 text-white'
                      : 'bg-[var(--bg-elevated)] border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  {zone.order}. {zone.shortLabel}
                </button>
              );
            })}
          </div>

          <div className="console-elevated rounded-xl p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="text-sm font-bold text-[var(--text-primary)]">
                {activeZone.order}. {activeZone.label}
              </div>
              <span
                className={`px-2.5 py-0.5 rounded-full text-[11px] font-mono font-bold ${
                  activeZone.affectsRoom ? 'badge-rose' : 'badge-emerald'
                }`}
              >
                {activeZone.roomBadge}
              </span>
            </div>

            <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
              {activeZone.summary}
            </p>

            {/* Zone-specific interactive lab controls */}
            {selectedZone === 'mute' && (
              <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3 space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-[11px] font-mono uppercase tracking-wider text-[var(--text-muted)]">
                    Cycle MUTE LED State (click MUTE on strip or below)
                  </span>
                  <button
                    type="button"
                    onClick={cycleMuteMode}
                    className="badge-amber px-2 py-0.5 rounded text-[11px] font-mono font-semibold hover:brightness-95"
                  >
                    Next State →
                  </button>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  {MUTE_CYCLE.map((mode) => {
                    const isActive = muteMode === mode;
                    const info = MUTE_STATES[mode];
                    return (
                      <button
                        key={mode}
                        type="button"
                        onClick={() => setMuteMode(mode)}
                        aria-pressed={isActive}
                        className={`rounded-lg border p-2 text-left transition-all ${
                          isActive
                            ? 'bg-[var(--rose-bg)] border-[var(--rose-border)]'
                            : 'bg-[var(--bg-elevated)] border-[var(--border-subtle)]'
                        }`}
                      >
                        <div className="text-xs font-bold text-[var(--text-primary)]">{info.label}</div>
                        <div className="text-[11px] text-[var(--rose-text)] font-medium">{info.short}</div>
                      </button>
                    );
                  })}
                </div>

                {/* Pulse cadence visual bar */}
                <svg
                  viewBox="0 0 360 34"
                  className="w-full h-auto"
                  role="img"
                  aria-label={`LED blink timing for ${MUTE_STATES[muteMode].label}`}
                >
                  <rect x="0" y="0" width="360" height="34" rx="6" fill="var(--bg-elevated)" stroke="var(--border-subtle)" />
                  {muteMode === 'solid' && (
                    <rect x="12" y="10" width="336" height="14" rx="3" fill="var(--accent-crimson)" />
                  )}
                  {muteMode === 'short-flash' && (
                    <>
                      <rect x="12" y="13" width="336" height="8" rx="3" fill="var(--border-subtle)" />
                      {[16, 128, 240].map((x) => (
                        <rect key={x} x={x} y="9" width="22" height="16" rx="2" fill="var(--accent-crimson)" />
                      ))}
                    </>
                  )}
                  {muteMode === 'long-flash' && (
                    <>
                      <rect x="12" y="13" width="336" height="8" rx="3" fill="var(--border-subtle)" />
                      {[16, 128, 240].map((x) => (
                        <rect key={x} x={x} y="9" width="84" height="16" rx="2" fill="var(--accent-crimson)" />
                      ))}
                    </>
                  )}
                </svg>

                <div className="text-xs text-[var(--text-secondary)]">
                  <span className="font-semibold text-[var(--text-primary)]">
                    {MUTE_STATES[muteMode].label} ({MUTE_STATES[muteMode].dutyLabel}):{' '}
                  </span>
                  {MUTE_STATES[muteMode].detail}
                </div>
              </div>
            )}

            {(selectedZone === 'chromatic' || selectedZone === 'pk') && (
              <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3 space-y-2">
                <div className="flex flex-wrap justify-between gap-2 text-xs">
                  <span className="font-semibold text-[var(--text-primary)]">
                    Test Input Signal Level
                  </span>
                  <span className="font-mono font-bold text-[var(--amber-text)]">
                    {chromaticLabel}
                  </span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={100}
                  step={1}
                  value={demoMeterPct}
                  aria-label="Test channel signal level for chromatic and peak LEDs"
                  onChange={(e) => setDemoMeterPct(Number(e.target.value))}
                  className="w-full accent-amber-600"
                />
                <div className="flex justify-between text-[10px] font-mono text-[var(--text-muted)]">
                  <span>Green (Low)</span>
                  <span>Yellow (0 dB SQ / −18 dBFS)</span>
                  <span>Orange</span>
                  <span>Red (Pk −3 dBFS)</span>
                </div>
              </div>
            )}

            {selectedZone === 'fader' && (
              <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3 space-y-2">
                <div className="flex flex-wrap justify-between gap-2 text-xs">
                  <span className="font-semibold text-[var(--text-primary)]">
                    Move Motorized Fader Cap
                  </span>
                  <span className="font-mono font-bold text-[var(--cyan-text)]">
                    {faderDb <= -60 ? '−∞ dB' : `${faderDb > 0 ? '+' : ''}${faderDb} dB`}
                    {faderDb === 0 ? ' (Unity)' : ''}
                  </span>
                </div>
                <input
                  type="range"
                  min={-60}
                  max={10}
                  step={1}
                  value={faderDb}
                  aria-label="Demo motorized fader position in decibels"
                  onChange={(e) => setFaderDb(Number(e.target.value))}
                  className="w-full accent-sky-600"
                />
              </div>
            )}

            <div className="callout-emerald rounded-lg px-3 py-2 text-xs leading-relaxed">
              <span className="font-bold">Sunday Tip: </span>
              {activeZone.sundayTip}
            </div>
          </div>

          <div className="text-[11px] text-[var(--text-muted)] px-1">
            Tip: Only <strong>MUTE</strong> and the <strong>Motorized Fader</strong> change what the
            sanctuary hears. <strong>SEL</strong>, <strong>PAFL</strong>, <strong>Pk</strong>, and{' '}
            <strong>Sig</strong> are safe to press or inspect anytime.
          </div>
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
 * 2. PanicResetFlowDiagram
 * ============================================================================ */

interface PanicStep {
  id: number;
  label: string;
  buttonName: string;
  lostState: string;
  safeState: string;
  why: string;
}

const PANIC_STEPS: readonly PanicStep[] = [
  {
    id: 1,
    label: 'Layer A',
    buttonName: 'Bottom-Left Layer A Key',
    lostState: 'Layer C (hidden band/media bank)',
    safeState: 'Layer A (Core Sunday Ch 1–12)',
    why: 'Brings Pastor, Vocals, Band, and Media straight back onto your primary 16 faders so you stop staring at blank or unfamiliar strips.',
  },
  {
    id: 2,
    label: 'White/Cyan LR',
    buttonName: 'Far-Right LR Mix Select Key',
    lostState: 'Blue Aux 1 (Sends on Faders trap!)',
    safeState: 'White/Cyan LR (Main Sanctuary PA)',
    why: 'Leaves Sends-on-Faders immediately so moving a fader actually changes the room instead of accidentally blasting a musician’s earpiece.',
  },
  {
    id: 3,
    label: 'Processing',
    buttonName: 'Bottom-Bezel Processing Key',
    lostState: 'I/O Screen (easy to unpatch!)',
    safeState: 'Processing (safe EQ / Comp view)',
    why: 'Exits dangerous patch menus (I/O, Routing, Setup) and lands on a safe view where one stray tap cannot disconnect a stagebox.',
  },
  {
    id: 4,
    label: 'Clear PAFL',
    buttonName: 'Clear PAFL (Ch 8 / SoftKey)',
    lostState: 'PAFL Stuck ON Ch 8 (Bass)',
    safeState: 'All PAFLs Clear (Main LR in Phones)',
    why: 'Releases any latched amber PAFL so your headphones and 12-segment meter mirror Main LR again instead of trapping you on one instrument.',
  },
];

const SIMPLE_PANIC_SENTENCES: Record<number, string> = {
  1: 'Layer A brings Pastor, vocals, band, and media back onto the main faders.',
  2: 'LR switches the faders back to the sanctuary speakers instead of an Aux mix.',
  3: 'Processing exits patch menus so a stray tap cannot unpatch a stagebox.',
  4: 'Clearing PAFL puts the main room mix back in your headphones and meter.',
};

export function PanicResetFlowDiagram({ simple = false }: { simple?: boolean } = {}) {
  const [completed, setCompleted] = useState<number[]>([]);
  const [selectedStepId, setSelectedStepId] = useState<number>(1);

  const allSafe = completed.length === PANIC_STEPS.length;

  const toggleStep = (id: number) => {
    setCompleted((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const runNextStep = () => {
    const next = PANIC_STEPS.find((s) => !completed.includes(s.id));
    if (next) {
      setCompleted((prev) => [...prev, next.id]);
    }
  };

  const messUpConsole = () => {
    setCompleted([]);
  };

  const isDone = (id: number) => completed.includes(id);

  if (simple) {
    const activeStep = PANIC_STEPS.find((s) => s.id === selectedStepId) ?? PANIC_STEPS[0];
    const activateSimpleStep = (id: number) => setSelectedStepId(id);
    const onStepKey = (e: React.KeyboardEvent<SVGGElement>, id: number) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        activateSimpleStep(id);
      }
    };
    const isSel = (id: number) => selectedStepId === id;

    return (
      <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 space-y-3">
        <svg
          viewBox="0 0 640 164"
          className="w-full h-auto select-none"
          role="img"
          aria-label="SQ-5 desk showing the 4 steps of the panic reset"
        >
          <rect x="16" y="10" width="608" height="144" rx="10" fill="var(--bg-elevated)" stroke="var(--border-subtle)" strokeWidth="2" />
          <rect x="200" y="20" width="210" height="44" rx="6" fill="var(--bg-surface)" stroke="var(--border-subtle)" />
          <text x="305" y="46" textAnchor="middle" fontSize="9.5" fontWeight="700" fontFamily="monospace" fill="var(--text-muted)">
            7&quot; Touchscreen
          </text>

          <g
            role="button"
            tabIndex={0}
            aria-label="Step 1: Layer A"
            aria-pressed={isSel(1)}
            onClick={() => activateSimpleStep(1)}
            onKeyDown={(e) => onStepKey(e, 1)}
            className="cursor-pointer focus:outline-none"
          >
            <rect
              x="30"
              y="74"
              width="72"
              height="62"
              rx="6"
              fill={isSel(1) ? 'var(--cyan-bg)' : 'var(--bg-surface)'}
              stroke={isSel(1) ? 'var(--accent-cyan)' : 'var(--border-subtle)'}
              strokeWidth={isSel(1) ? 2.5 : 1.5}
            />
            <text x="66" y="96" textAnchor="middle" fontSize="8.5" fontWeight="700" fontFamily="monospace" fill="var(--text-primary)">
              1. LAYER A
            </text>
            <text x="66" y="116" textAnchor="middle" fontSize="13" fontWeight="800" fontFamily="monospace" fill={isSel(1) ? 'var(--cyan-text)' : 'var(--text-muted)'}>
              A
            </text>
          </g>

          <g
            role="button"
            tabIndex={0}
            aria-label="Step 2: LR"
            aria-pressed={isSel(2)}
            onClick={() => activateSimpleStep(2)}
            onKeyDown={(e) => onStepKey(e, 2)}
            className="cursor-pointer focus:outline-none"
          >
            <rect x="502" y="24" width="106" height="118" rx="6" fill="var(--bg-surface)" stroke="var(--border-subtle)" />
            <rect
              x="512"
              y="46"
              width="86"
              height="36"
              rx="5"
              fill={isSel(2) ? 'var(--cyan-bg)' : 'var(--bg-elevated)'}
              stroke={isSel(2) ? 'var(--accent-cyan)' : 'var(--border-subtle)'}
              strokeWidth={isSel(2) ? 2.5 : 1.5}
            />
            <text x="555" y="68" textAnchor="middle" fontSize="10" fontWeight="800" fontFamily="monospace" fill={isSel(2) ? 'var(--cyan-text)' : 'var(--text-primary)'}>
              2. LR
            </text>
            <text x="555" y="124" textAnchor="middle" fontSize="7.5" fontFamily="monospace" fill="var(--text-muted)">
              Mix Select
            </text>
          </g>

          <g
            role="button"
            tabIndex={0}
            aria-label="Step 3: Processing"
            aria-pressed={isSel(3)}
            onClick={() => activateSimpleStep(3)}
            onKeyDown={(e) => onStepKey(e, 3)}
            className="cursor-pointer focus:outline-none"
          >
            <rect
              x="198"
              y="70"
              width="104"
              height="24"
              rx="4"
              fill={isSel(3) ? 'var(--cyan-bg)' : 'var(--bg-surface)'}
              stroke={isSel(3) ? 'var(--accent-cyan)' : 'var(--border-subtle)'}
              strokeWidth={isSel(3) ? 2.5 : 1.5}
            />
            <text x="250" y="85" textAnchor="middle" fontSize="8.5" fontWeight="700" fontFamily="monospace" fill={isSel(3) ? 'var(--cyan-text)' : 'var(--text-primary)'}>
              3. PROCESSING
            </text>
          </g>

          <g
            role="button"
            tabIndex={0}
            aria-label="Step 4: Clear PAFL"
            aria-pressed={isSel(4)}
            onClick={() => activateSimpleStep(4)}
            onKeyDown={(e) => onStepKey(e, 4)}
            className="cursor-pointer focus:outline-none"
          >
            <rect x="116" y="102" width="368" height="40" rx="6" fill="var(--bg-surface)" stroke="var(--border-subtle)" />
            <rect
              x="306"
              y="109"
              width="124"
              height="26"
              rx="5"
              fill={isSel(4) ? 'var(--cyan-bg)' : 'var(--bg-elevated)'}
              stroke={isSel(4) ? 'var(--accent-cyan)' : 'var(--border-subtle)'}
              strokeWidth={isSel(4) ? 2.5 : 1.5}
            />
            <text x="368" y="125" textAnchor="middle" fontSize="8.5" fontWeight="700" fontFamily="monospace" fill={isSel(4) ? 'var(--cyan-text)' : 'var(--text-primary)'}>
              4. CLEAR PAFL
            </text>
          </g>
        </svg>

        <p className="text-sm text-[var(--text-secondary)] leading-relaxed px-1">
          <strong className="text-[var(--text-primary)]">{activeStep.id}. {activeStep.label}: </strong>
          {SIMPLE_PANIC_SENTENCES[activeStep.id]}
        </p>
      </div>
    );
  }

  return (
    <div className="panel-card rounded-xl p-4 sm:p-5 space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <div className="text-xs font-mono uppercase tracking-wider text-[var(--cyan-text)]">
            Interactive Muscle-Memory Drill
          </div>
          <h4 className="text-sm font-bold text-[var(--text-primary)]">
            The 3-Second Panic Reset: Lost Console → Home Base
          </h4>
        </div>
        <div className="flex items-center gap-2">
          <span
            className={`px-2.5 py-0.5 rounded-full text-[11px] font-mono font-bold ${
              allSafe ? 'badge-emerald' : 'badge-amber'
            }`}
          >
            {completed.length}/4 {allSafe ? 'SAFE HOME BASE' : 'DESK LOST'}
          </span>
        </div>
      </div>

      {/* Desk surface mini-map SVG */}
      <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-2 overflow-x-auto">
        <svg
          viewBox="0 0 640 164"
          className="w-full min-w-[500px] h-auto"
          role="img"
          aria-label="Top-down SQ-5 desk showing the 4 locations of the 3-second panic reset"
        >
          <rect
            x="16"
            y="10"
            width="608"
            height="144"
            rx="10"
            fill="var(--bg-surface)"
            stroke="var(--border-subtle)"
            strokeWidth="2"
          />

          {/* Touchscreen */}
          <rect x="200" y="20" width="210" height="44" rx="6" fill="var(--bg-elevated)" stroke="var(--border-subtle)" />
          <text x="305" y="40" textAnchor="middle" fontSize="9.5" fontWeight="700" fontFamily="monospace" fill={isDone(3) ? 'var(--emerald-text)' : 'var(--amber-text)'}>
            {isDone(3) ? 'PROCESSING (SAFE)' : 'I/O PATCH SCREEN (!)'}
          </text>
          <text x="305" y="54" textAnchor="middle" fontSize="8" fontFamily="monospace" fill="var(--text-muted)">
            7&quot; Touchscreen
          </text>

          {/* Step 3: Processing Key */}
          <rect
            x="198"
            y="72"
            width="86"
            height="22"
            rx="4"
            fill={isDone(3) ? 'var(--accent-emerald)' : 'var(--accent-amber)'}
            stroke="var(--bg-surface)"
            strokeWidth="1.5"
          />
          <text x="241" y="86" textAnchor="middle" fontSize="8.5" fontWeight="700" fontFamily="monospace" fill="#111827">
            3. PROCESSING
          </text>

          {/* Step 1: Layer A */}
          <rect
            x="30"
            y="74"
            width="72"
            height="62"
            rx="6"
            fill={isDone(1) ? 'var(--emerald-bg)' : 'var(--amber-bg)'}
            stroke={isDone(1) ? 'var(--accent-emerald)' : 'var(--accent-amber)'}
            strokeWidth="2"
          />
          <text x="66" y="96" textAnchor="middle" fontSize="8.5" fontWeight="700" fontFamily="monospace" fill={isDone(1) ? 'var(--emerald-text)' : 'var(--amber-text)'}>
            1. LAYER A
          </text>
          <text x="66" y="114" textAnchor="middle" fontSize="11" fontWeight="800" fontFamily="monospace" fill="var(--text-primary)">
            {isDone(1) ? 'A' : 'C!'}
          </text>
          <text x="66" y="128" textAnchor="middle" fontSize="7.5" fontFamily="monospace" fill="var(--text-muted)">
            Bottom-Left
          </text>

          {/* Step 4: Ch 8 PAFL */}
          <rect
            x="116"
            y="102"
            width="368"
            height="40"
            rx="6"
            fill="var(--bg-elevated)"
            stroke="var(--border-subtle)"
          />
          <text x="200" y="125" textAnchor="middle" fontSize="8.5" fontFamily="monospace" fill="var(--text-muted)">
            16 Motorized Faders
          </text>
          <rect
            x="312"
            y="109"
            width="112"
            height="26"
            rx="5"
            fill={isDone(4) ? 'var(--accent-emerald)' : 'var(--accent-amber)'}
            stroke="var(--bg-surface)"
            strokeWidth="1.5"
          />
          <text x="368" y="125" textAnchor="middle" fontSize="8.5" fontWeight="700" fontFamily="monospace" fill="#111827">
            {isDone(4) ? '4. PAFL CLEAR' : '4. CH 8 PAFL ON'}
          </text>

          {/* Master + Mix Select column */}
          <rect
            x="502"
            y="24"
            width="106"
            height="118"
            rx="6"
            fill="var(--bg-elevated)"
            stroke="var(--border-subtle)"
          />
          <text x="555" y="38" textAnchor="middle" fontSize="7.5" fontFamily="monospace" fill="var(--text-muted)">
            MIX SELECT
          </text>
          <rect
            x="512"
            y="46"
            width="86"
            height="32"
            rx="5"
            fill={isDone(2) ? '#e0f2fe' : '#1d4ed8'}
            stroke={isDone(2) ? 'var(--accent-cyan)' : '#60a5fa'}
            strokeWidth="2"
          />
          <text
            x="555"
            y="60"
            textAnchor="middle"
            fontSize="8.5"
            fontWeight="800"
            fontFamily="monospace"
            fill={isDone(2) ? '#0c4a6e' : '#ffffff'}
          >
            2. LR {isDone(2) ? '✓' : ''}
          </text>
          <text
            x="555"
            y="71"
            textAnchor="middle"
            fontSize="7"
            fontFamily="monospace"
            fill={isDone(2) ? '#0369a1' : '#bfdbfe'}
          >
            {isDone(2) ? 'White / Cyan' : 'Currently Aux 1'}
          </text>
          <rect
            x="512"
            y="88"
            width="86"
            height="22"
            rx="4"
            fill={isDone(2) ? 'var(--bg-surface)' : '#2563eb'}
            stroke="var(--border-subtle)"
          />
          <text x="555" y="102" textAnchor="middle" fontSize="7.5" fontWeight="700" fontFamily="monospace" fill={isDone(2) ? 'var(--text-muted)' : '#ffffff'}>
            Aux 1 {!isDone(2) ? '(LIT!)' : ''}
          </text>
          <text x="555" y="131" textAnchor="middle" fontSize="7" fontFamily="monospace" fill="var(--text-muted)">
            Far-Right Column
          </text>
        </svg>
      </div>

      {/* Live readout cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
        {PANIC_STEPS.map((step) => {
          const done = isDone(step.id);
          return (
            <button
              key={step.id}
              type="button"
              onClick={() => toggleStep(step.id)}
              aria-pressed={done}
              className={`rounded-xl border p-3 text-left transition-all space-y-1.5 ${
                done
                  ? 'bg-[var(--emerald-bg)] border-[var(--emerald-border)]'
                  : 'bg-[var(--amber-bg)] border-[var(--amber-border)] hover:brightness-95'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-[10px] font-mono font-bold uppercase text-[var(--text-muted)]">
                  Step {step.id}
                </span>
                {done ? (
                  <CheckCircle2 className="w-4 h-4 text-[var(--emerald-text)] shrink-0" />
                ) : (
                  <AlertTriangle className="w-4 h-4 text-[var(--amber-text)] shrink-0" />
                )}
              </div>
              <div className="text-sm font-bold text-[var(--text-primary)]">{step.label}</div>
              <div className="text-[11px] font-mono font-semibold text-[var(--text-secondary)]">
                {done ? step.safeState : step.lostState}
              </div>
              <p className="text-[11px] text-[var(--text-secondary)] leading-snug">{step.why}</p>
            </button>
          );
        })}
      </div>

      {/* Progress & controls */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={runNextStep}
            disabled={allSafe}
            className="px-3 py-1.5 rounded-lg text-xs font-semibold border bg-sky-700 border-sky-700 text-white disabled:opacity-45 hover:brightness-110 transition-all"
          >
            {allSafe ? 'All 4 Complete' : `Execute Step ${PANIC_STEPS.find((s) => !completed.includes(s.id))?.id ?? 1} →`}
          </button>
          <button
            type="button"
            onClick={messUpConsole}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border bg-[var(--bg-elevated)] border-[var(--border-subtle)] text-[var(--text-primary)] hover:brightness-95 transition-all"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Mess Up Console
          </button>
        </div>
        <div className="text-[11px] font-mono text-[var(--text-muted)]">
          Memorize: Layer A → White/Cyan LR → Processing → Clear PAFL
        </div>
      </div>

      {allSafe && (
        <div className="callout-emerald rounded-lg px-3 py-2 text-xs font-medium">
          <strong>Back at Home Base!</strong> You can now see every core Sunday channel on Layer A,
          control the sanctuary PA (not an IEM), stay safely out of I/O menus, and hear the true
          Main LR mix in your headphones.
        </div>
      )}
    </div>
  );
}

/* ============================================================================
 * 3. PowerCommissionFlowDiagram
 * ============================================================================ */

type PowerTabId = 'on' | 'off' | 'commission';

interface PowerStepItem {
  id: string;
  badge: string;
  title: string;
  detail: string;
  tone: 'cyan' | 'emerald' | 'amber' | 'rose';
}

const POWER_ON_STEPS: readonly PowerStepItem[] = [
  {
    id: 'on-1',
    badge: '1 • Check',
    title: 'Verify PA Amps & Powered Speakers Are OFF',
    detail: 'Always confirm amplifiers are down before powering the mixer or stageboxes so zero boot pops hit the sanctuary.',
    tone: 'amber',
  },
  {
    id: 'on-2',
    badge: '2 • Stage',
    title: 'Stageboxes & Wireless Receivers ON',
    detail: 'Power up DX168 / AR2412 and wireless mic racks; verify shielded STP EtherCON locks securely into SLink.',
    tone: 'cyan',
  },
  {
    id: 'on-3',
    badge: '3 • Desk',
    title: 'Flip Back-LEFT Rear Power Switch ON',
    detail: 'Back-LEFT from the front operator seat (right side when facing the rear panel). Wait ~20s while screen boots and faders calibrate.',
    tone: 'cyan',
  },
  {
    id: 'on-4',
    badge: '4 • Verify',
    title: 'Check Green SLink Sync & Load Sunday Scene',
    detail: 'Confirm green clock sync on I/O > SLink, check Setup > Audio > USB mode (SQ-Drive vs USB-B), and recall Scene 1.',
    tone: 'cyan',
  },
  {
    id: 'on-5',
    badge: '5 • LAST',
    title: 'PA Amplifiers / Powered Speakers ON LAST',
    detail: 'Only after Main LR is unmuted cleanly and no red clips appear, power up mains & subs smoothly.',
    tone: 'emerald',
  },
];

const POWER_OFF_STEPS: readonly PowerStepItem[] = [
  {
    id: 'off-1',
    badge: '1 • FIRST',
    title: 'PA Amplifiers / Powered Speakers OFF FIRST',
    detail: 'Cut power to house amplifiers and powered monitors first — before touching any console menu or rear switch.',
    tone: 'rose',
  },
  {
    id: 'off-2',
    badge: '2 • Media',
    title: 'Stop SQ-Drive Recording / USB-B Stream',
    detail: 'Wait until any USB-A recording indicator finishes finalizing WAV headers so Sunday recordings do not corrupt.',
    tone: 'amber',
  },
  {
    id: 'off-3',
    badge: '3 • Screen',
    title: 'Home > Shut Down (No Physical Home Button!)',
    detail: 'Press lit Processing or Routing in bank view (no channel selected) to jump to Home. Other keys like Meters/FX/Setup do not reliably jump Home. Tap Shut Down.',
    tone: 'cyan',
  },
  {
    id: 'off-4',
    badge: '4 • Desk',
    title: 'Wait for “Safe to Power Off” → Back-LEFT Switch OFF',
    detail: 'Flip the back-LEFT rocker switch (from front seat; right facing rear) OFF once the shutdown message appears.',
    tone: 'cyan',
  },
  {
    id: 'off-5',
    badge: '5 • Stage',
    title: 'Stageboxes & Wireless Rack OFF',
    detail: 'Power down DX168 / AR2412, wireless receivers, and rack power conditioner; dock rechargeable beltpacks.',
    tone: 'emerald',
  },
];

const COMMISSION_STEPS: readonly PowerStepItem[] = [
  {
    id: 'com-1',
    badge: '1 • USB + FW',
    title: 'Setup > Audio > USB → SQ-Drive + Tap Apply (V1.5+)',
    detail: 'On V1.5+, SQ-Drive MUST be active and applied before SQ-5 reads the top-right USB-A drive to format FAT32 or load the unzipped .bin via Utility > USB Utility > Firmware Update.',
    tone: 'cyan',
  },
  {
    id: 'com-2',
    badge: '2 • Show',
    title: 'Create Base Show (Utility > Data > Shows)',
    detail: 'Store CHURCH_BASE_V1. Remember: storing/loading a Show interrupts live USB-B audio and cannot run while SQ-Drive is active. SQ-5 has NO internal RTC — timestamps sync only via SQ-MixPad.',
    tone: 'amber',
  },
  {
    id: 'com-3',
    badge: '3 • Warning',
    title: 'Watch Out: Reset Mix Settings Wipes Everything!',
    detail: 'Reset Mix Settings resets the ENTIRE live console state (preamps to +28 dB, clears routing & SoftKeys) — it does NOT reset a single scene slot!',
    tone: 'rose',
  },
  {
    id: 'com-4',
    badge: '4 • Buses',
    title: 'Bus Config (Setup > Mixer Config > Bus Config)',
    detail: 'Partition the 12 stereo-capable flexi-mixes into Auxes (IEMs, wedges, livestream) vs. Groups up front. Tapping Apply mutes audio ~2s and resets routing.',
    tone: 'cyan',
  },
  {
    id: 'com-5',
    badge: '5 • Network',
    title: 'Dedicated 5 GHz Router + Static IP',
    detail: 'In Setup > Network, assign a Static IP outside the DHCP pool (e.g. 192.168.1.70 / 255.255.255.0 with DHCP .100–.200) on an offline booth router — never guest Wi-Fi.',
    tone: 'emerald',
  },
];

export function PowerCommissionFlowDiagram() {
  const [tab, setTab] = useState<PowerTabId>('on');
  const [checked, setChecked] = useState<Record<string, boolean>>({});

  const steps =
    tab === 'on' ? POWER_ON_STEPS : tab === 'off' ? POWER_OFF_STEPS : COMMISSION_STEPS;

  const toggleChecked = (id: string) => {
    setChecked((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const badgeToneClass = (tone: PowerStepItem['tone']) => {
    if (tone === 'emerald') return 'badge-emerald';
    if (tone === 'amber') return 'badge-amber';
    if (tone === 'rose') return 'badge-rose';
    return 'badge-cyan';
  };

  return (
    <div className="panel-card rounded-xl p-4 sm:p-5 space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <div className="text-xs font-mono uppercase tracking-wider text-[var(--cyan-text)]">
            Interactive Boot, Shutdown &amp; Setup Flow
          </div>
          <h4 className="text-sm font-bold text-[var(--text-primary)]">
            Power Sequence &amp; Day-1 Commissioning Guide
          </h4>
        </div>
        <span className="badge-amber px-2.5 py-0.5 rounded-full text-[11px] font-mono font-bold">
          Amps Last On • Amps First Off
        </span>
      </div>

      {/* 3-tab switcher */}
      <div
        className="flex flex-wrap gap-1.5"
        role="tablist"
        aria-label="Power and commissioning procedures"
      >
        {(
          [
            { id: 'on', label: 'Morning Power-ON' },
            { id: 'off', label: 'Afternoon Power-OFF' },
            { id: 'commission', label: 'Day-1 Commissioning' },
          ] as const
        ).map((t) => (
          <button
            key={t.id}
            type="button"
            role="tab"
            aria-selected={tab === t.id}
            onClick={() => setTab(t.id)}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors ${
              tab === t.id
                ? 'bg-sky-700 border-sky-700 text-white'
                : 'bg-[var(--bg-elevated)] border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Orientation SVG for Power ON / OFF */}
      {tab !== 'commission' ? (
        <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-2 overflow-x-auto">
          <svg
            viewBox="0 0 640 120"
            className="w-full min-w-[480px] h-auto"
            role="img"
            aria-label="SQ-5 orientation diagram showing the power switch is back-left from the front operator seat and right side when facing the rear panel"
          >
            {/* Left view: Front operator seat */}
            <rect x="20" y="14" width="276" height="92" rx="8" fill="var(--bg-surface)" stroke="var(--border-subtle)" strokeWidth="1.5" />
            <text x="158" y="30" textAnchor="middle" fontSize="9" fontWeight="700" fontFamily="monospace" fill="var(--text-primary)">
              FROM FRONT OPERATOR SEAT
            </text>
            <rect x="44" y="42" width="228" height="44" rx="5" fill="var(--bg-elevated)" stroke="var(--border-subtle)" />
            <circle cx="62" cy="42" r="8" fill="var(--accent-crimson)" stroke="var(--bg-surface)" strokeWidth="2" />
            <text x="86" y="60" fontSize="9" fontWeight="700" fontFamily="monospace" fill="var(--rose-text)">
              POWER: BACK-LEFT
            </text>
            <text x="86" y="74" fontSize="8" fontFamily="monospace" fill="var(--text-muted)">
              (Reach over top-left edge)
            </text>
            <text x="158" y="99" textAnchor="middle" fontSize="8" fontFamily="monospace" fill="var(--text-muted)">
              Front edge (faders nearest you)
            </text>

            {/* Right view: Facing rear panel */}
            <rect x="344" y="14" width="276" height="92" rx="8" fill="var(--bg-surface)" stroke="var(--border-subtle)" strokeWidth="1.5" />
            <text x="482" y="30" textAnchor="middle" fontSize="9" fontWeight="700" fontFamily="monospace" fill="var(--text-primary)">
              STANDING BEHIND (FACING REAR)
            </text>
            <rect x="368" y="42" width="228" height="44" rx="5" fill="var(--bg-elevated)" stroke="var(--border-subtle)" />
            <text x="380" y="66" fontSize="8" fontFamily="monospace" fill="var(--text-muted)">
              Local XLRs • SLink • USB-B
            </text>
            <rect x="546" y="52" width="38" height="24" rx="4" fill="var(--accent-crimson)" stroke="var(--bg-surface)" strokeWidth="1.5" />
            <text x="565" y="67" textAnchor="middle" fontSize="7.5" fontWeight="800" fontFamily="monospace" fill="#ffffff">
              I / O
            </text>
            <text x="482" y="99" textAnchor="middle" fontSize="8" fontFamily="monospace" fill="var(--rose-text)">
              Switch appears on the RIGHT side
            </text>
          </svg>
        </div>
      ) : (
        <div className="callout-rose rounded-lg px-3.5 py-2.5 text-xs flex items-start gap-2">
          <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" />
          <div>
            <strong>Warning:</strong> <code>Reset Mix Settings</code> wipes the{' '}
            <strong>entire live console state</strong> (preamps reset to +28 dB, routing &amp;
            SoftKeys cleared) — it does NOT reset one scene slot. Always back up your Show to
            FAT32 USB first!
          </div>
        </div>
      )}

      {/* Steps checklist */}
      <div className="space-y-2">
        {steps.map((step) => {
          const isDone = Boolean(checked[step.id]);
          return (
            <button
              key={step.id}
              type="button"
              onClick={() => toggleChecked(step.id)}
              aria-pressed={isDone}
              className={`w-full rounded-xl border p-3 text-left transition-all flex items-start gap-3 ${
                isDone
                  ? 'bg-[var(--emerald-bg)] border-[var(--emerald-border)]'
                  : 'bg-[var(--bg-elevated)] border-[var(--border-subtle)] hover:border-[var(--accent-cyan)]'
              }`}
            >
              <span className={`px-2 py-0.5 rounded font-mono text-[10px] font-bold shrink-0 mt-0.5 ${badgeToneClass(step.tone)}`}>
                {step.badge}
              </span>
              <div className="flex-1 min-w-0 space-y-0.5">
                <div className="text-xs sm:text-sm font-bold text-[var(--text-primary)] flex items-center gap-1.5">
                  {tab === 'on' && step.id === 'on-5' && <Zap className="w-3.5 h-3.5 text-[var(--emerald-text)] shrink-0" />}
                  {tab === 'off' && step.id === 'off-1' && <Power className="w-3.5 h-3.5 text-[var(--rose-text)] shrink-0" />}
                  {tab === 'commission' && step.id === 'com-5' && <Wifi className="w-3.5 h-3.5 text-[var(--emerald-text)] shrink-0" />}
                  <span>{step.title}</span>
                </div>
                <p className="text-xs text-[var(--text-secondary)] leading-relaxed">{step.detail}</p>
              </div>
              <CheckCircle2
                className={`w-4 h-4 shrink-0 mt-1 transition-colors ${
                  isDone ? 'text-[var(--emerald-text)]' : 'text-[var(--text-muted)] opacity-45'
                }`}
              />
            </button>
          );
        })}
      </div>

      {tab === 'off' && (
        <div className="callout-cyan rounded-lg px-3 py-2 text-xs">
          <strong>Remember:</strong> There is <strong>no physical Home button</strong> on the
          SQ-5. With no channel selected, press lit <strong>Processing</strong> or{' '}
          <strong>Routing</strong> in bank view to return to Home and tap <strong>Shut Down</strong>.
        </div>
      )}
    </div>
  );
}

/* ============================================================================
 * 4. PlatformTranslatorMapDiagram
 * ============================================================================ */

type PlatformId = 'si-impact' | 'x32' | 'qu' | 'yamaha' | 'analog';

interface TranslatorRow {
  category: string;
  legacyTerm: string;
  sq5Term: string;
  watchout: string;
}

const PLATFORM_META: Record<
  PlatformId,
  { name: string; subtitle: string; rows: readonly TranslatorRow[] }
> = {
  'si-impact': {
    name: 'Soundcraft Si Impact',
    subtitle: 'Your church’s previous console mapped directly to SQ-5 + AR2412 + 8 × ME-500 + 3 × ME-1',
    rows: [
      {
        category: 'Surface, Layers & TOTEM',
        legacyTerm: '24 input faders + L/R/Mono, 4 layers (A–D), 5" screen; TOTEM FaderGlow (Yellow Pre Aux, Green Post Aux, Orange Matrix, Red GEQ, Cyan FX, Blue VCA)',
        sq5Term: '16 faders + Master, 6 layers (A–F), 7" screen + Touch & Turn; far-right Mix Select column',
        watchout: 'No FaderGlow tracks on SQ-5 — check Mix Select colors (LR white/cyan, Aux blue, Group magenta, FX blue) + GEQ Fader Flip.',
      },
      {
        category: 'Buses, VCAs & Solo',
        legacyTerm: 'Up to 20 subgroup/aux buses + 4 matrices, 8 VCAs, 8 Mute Groups, Solo (PFL/AFL)',
        sq5Term: '12 stereo-capable flexi-mixes + 3 stereo Matrices, 8 DCAs, 8 Mute Groups, amber PAFL',
        watchout: 'Unassign channels from direct LR when routing through an Audio Group; clear PAFL right after checking.',
      },
      {
        category: 'Stagebox & Remote Apps',
        legacyTerm: '32 local (24 XLR + 8 combo), 16 XLR outs; Mini Stagebox 16i/32i (MADI/Cat5); ViSi Remote / ViSi Listen',
        sq5Term: '16 local XLR + our AR2412 (24×12, 48 kHz dSNAKE w/ Monitor port → 8 × ME-500 + 3 × ME-1) · SQ-MixPad / SQ4You / Mixing Station',
        watchout: 'Up to 3 SQ-MixPad + SQ4You = 8 TOTAL combined apps (team runs Mixing Station day to day — learn the physical SQ-5 first); run STP EtherCON (DX168 has NO ME port).',
      },
      {
        category: 'Comp, FX, GEQ & AMM',
        legacyTerm: 'Comp: −52 to −6 dBFS • 4 Lexicon FX + BSS GEQ on every bus • No built-in automixer',
        sq5Term: 'Comp: −46 to +18 dB (0 = −18 dBFS) • 8 RackExtra FX (4 send + 4 insert) + 28-band GEQ • D-Classic AMM',
        watchout: 'SQ-5 −20 dB hits like Si Impact −38 dBFS! AMM lives in Utility > AMM — spoken mics only.',
      },
      {
        category: 'Scene Safety',
        legacyTerm: 'Recall / Isolate Safes',
        sq5Term: '3-tier: Global Filter, Recall Filter & Channel Safes',
        watchout: 'Global Filter locks categories board-wide; Channel Safes lock whole strips like Ch 1 Pastor.',
      },
    ],
  },
  x32: {
    name: 'X32 / M32',
    subtitle: 'Behringer / Midas habits mapped to SQ-5 96 kHz architecture',
    rows: [
      {
        category: 'Buses / Mixes',
        legacyTerm: '16 mono Mix Buses (stereo IEM takes 2 slots)',
        sq5Term: '12 stereo-capable flexi-mixes + 3 stereo Matrices',
        watchout: 'Tap white/cyan LR beside Master instead of un-latching Sends on Fader.',
      },
      {
        category: 'Digital Snake & Patching',
        legacyTerm: 'AES50 A/B blocks-of-8 (or V4 User Routing 32)',
        sq5Term: 'SLink (128×128) + true 1×1 crosspoint I/O patch',
        watchout: 'Use shielded STP EtherCON; no mixing 96 kHz DX168 + 48 kHz dSNAKE on one port.',
      },
      {
        category: 'Remote Apps',
        legacyTerm: 'X32-Edit / M32-Q / Mixing Station',
        sq5Term: 'Up to 3 SQ-MixPad + SQ4You = 8 TOTAL combined apps',
        watchout: 'Firmware major version must match between desk and apps (offline 5 GHz router).',
      },
      {
        category: 'Scene Safety',
        legacyTerm: 'Recall Safe & Parameter Safe',
        sq5Term: '3-tier: Global Filter, Recall Filter & Channel Safes',
        watchout: 'Global Filter locks categories board-wide; Channel Safes lock whole strips like Ch 1.',
      },
      {
        category: 'Workflow Shortcuts',
        legacyTerm: 'Copy/Paste strips & block Select keys',
        sq5Term: 'Copy + Sel excludes Preamp • Copy + <block> In',
        watchout: 'No physical PEQ key: use Copy + EQ In / Gate In / HPF In (or tap on screen).',
      },
    ],
  },
  qu: {
    name: 'A&H Qu',
    subtitle: 'Fixed Qu-16/24/32 workflows upgraded to custom SQ-5 flexibility',
    rows: [
      {
        category: 'Buses / Mixes',
        legacyTerm: 'Fixed Mix / Group allocation + 4 FX engines',
        sq5Term: '12 configurable stereo Aux/Group mixes + 8 FX engines',
        watchout: 'Finalize Setup > Mixer Config > Bus Config up front (Apply mutes ~2s).',
      },
      {
        category: 'Digital Snake & Patching',
        legacyTerm: 'dSNAKE (AR2412 / AB168 / AR84 @ 48 kHz)',
        sq5Term: 'Reuses dSNAKE @ 48 kHz OR DX168 @ 96 kHz via SLink',
        watchout: 'SLink cannot run 48 kHz dSNAKE and 96 kHz DX on the same cable simultaneously.',
      },
      {
        category: 'Remote Apps',
        legacyTerm: 'Qu-Pad / Qu-You',
        sq5Term: 'Up to 3 SQ-MixPad + SQ4You = 8 TOTAL combined apps',
        watchout: 'SQ-MixPad syncs SQ-Drive timestamps (SQ-5 has no internal Real-Time Clock).',
      },
      {
        category: 'Scene Safety',
        legacyTerm: 'Scene Filters & Safes (single layer desk)',
        sq5Term: '3-tier: Global Filter, Recall Filter & Channel Safes',
        watchout: 'Custom Layers A–F replace fixed Qu Input/Mix layer buttons.',
      },
      {
        category: 'Workflow Shortcuts',
        legacyTerm: 'Hold Copy + Sel (includes preamp option)',
        sq5Term: 'Copy + Sel excludes Preamp • Copy + <block> In',
        watchout: 'Gain/Pad/+48V stay protected by design when cloning EQ/Comp across BGVs.',
      },
    ],
  },
  yamaha: {
    name: 'Yamaha TF / QL / CL',
    subtitle: 'Yamaha Custom Faders, Dante & 0 dBFS scaling translated cleanly',
    rows: [
      {
        category: 'Buses / Mixes',
        legacyTerm: 'Mix / Matrix buses + Custom Fader Banks',
        sq5Term: '12 stereo flexi-mixes, 3 stereo Matrices, Layers A–F',
        watchout: 'SQ-5 has 0 Soft Rotaries (use SoftKeys SK1–8); 0 dB SQ meter = −18 dBFS.',
      },
      {
        category: 'Digital Snake & Patching',
        legacyTerm: 'Dante Pri/Sec (QL/CL) or Tio1608-D (TF)',
        sq5Term: 'Native SLink + optional 64×64 M-SQ-DANTE card',
        watchout: 'Direct Out tap (Routing > Dir Out) is GLOBAL across all 48 inputs — not per-channel.',
      },
      {
        category: 'Remote Apps',
        legacyTerm: 'StageMix / MonitorMix',
        sq5Term: 'Up to 3 SQ-MixPad + SQ4You = 8 TOTAL combined apps',
        watchout: 'Disable DHCP drift using Static IP outside the router’s pool.',
      },
      {
        category: 'Scene Safety',
        legacyTerm: 'Recall Safe & Focus',
        sq5Term: '3-tier: Global Filter, Recall Filter & Channel Safes',
        watchout: 'Comp threshold runs −46 to +18 dB (use +16/+17 dB for −2/−1 dBFS limiter, not −2 dB!).',
      },
      {
        category: 'Workflow Shortcuts',
        legacyTerm: 'Channel Copy / Library popup',
        sq5Term: 'Copy + Sel excludes Preamp • Copy + <block> In',
        watchout: 'Use Copy + EQ In / Gate In / HPF In — SQ-5 has no physical PEQ button.',
      },
    ],
  },
  analog: {
    name: 'Analog Console',
    subtitle: 'Knobs, inserts, and VU meters translated to the shared digital surface',
    rows: [
      {
        category: 'Buses / Mixes',
        legacyTerm: 'Rows of tiny physical Aux send knobs',
        sq5Term: 'Far-right Mix Select column (Sends on Faders)',
        watchout: 'Blue Aux key lit = faders control monitors, NOT the room. Return to white/cyan LR.',
      },
      {
        category: 'Digital Snake & Patching',
        legacyTerm: 'Heavy copper multicore stage snake',
        sq5Term: 'One lightweight STP EtherCON cable via SLink',
        watchout: 'Physical jacks decouple from faders — check I/O > Inputs if a channel is dead.',
      },
      {
        category: 'Remote Apps',
        legacyTerm: 'Walk back & forth to check wedges',
        sq5Term: 'Up to 3 SQ-MixPad + SQ4You = 8 TOTAL combined apps',
        watchout: 'Walk the sanctuary with an iPad on SQ-MixPad — keep band on SQ4You.',
      },
      {
        category: 'Scene Safety',
        legacyTerm: 'Board tape, grease pencil & recall sheets',
        sq5Term: '3-tier: Global Filter, Recall Filter & Channel Safes',
        watchout: 'Use Utility > Data > Shows + Home > Shut Down (no physical Home button).',
      },
      {
        category: 'Workflow Shortcuts',
        legacyTerm: 'Dial every channel strip knob by hand',
        sq5Term: 'Copy + Sel excludes Preamp • Copy + <block> In',
        watchout: 'Analog 0 VU (+4 dBu) = 0 dB SQ (−18 dBFS); Pk LED triggers at −3 dBFS.',
      },
    ],
  },
};

export function PlatformTranslatorMapDiagram() {
  const [platform, setPlatform] = useState<PlatformId>('si-impact');
  const active = PLATFORM_META[platform];

  return (
    <div className="panel-card rounded-xl p-4 sm:p-5 space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <div className="text-xs font-mono uppercase tracking-wider text-[var(--cyan-text)]">
            Interactive Mental-Model Bridge
          </div>
          <h4 className="text-sm font-bold text-[var(--text-primary)]">
            Platform Translator Map → Allen &amp; Heath SQ-5
          </h4>
        </div>
        <span className="badge-emerald px-2.5 py-0.5 rounded-full text-[11px] font-mono font-semibold">
          Up to 3 SQ-MixPad / 8 Total
        </span>
      </div>

      {/* Platform switcher */}
      <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="Source console platform">
        {(
          [
            { id: 'si-impact', label: 'Soundcraft Si Impact' },
            { id: 'x32', label: 'X32 / M32' },
            { id: 'qu', label: 'A&H Qu' },
            { id: 'yamaha', label: 'Yamaha TF / QL / CL' },
            { id: 'analog', label: 'Analog Console' },
          ] as const
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={platform === tab.id}
            onClick={() => setPlatform(tab.id)}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors ${
              platform === tab.id
                ? 'bg-sky-700 border-sky-700 text-white'
                : 'bg-[var(--bg-elevated)] border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div className="text-xs text-[var(--text-secondary)] px-1">{active.subtitle}</div>

      {/* 5 mapping cards with SVG arrow bridge */}
      <div className="space-y-2.5">
        {active.rows.map((row) => (
          <div
            key={row.category}
            className="console-elevated rounded-xl p-3 space-y-2"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="badge-slate px-2 py-0.5 rounded text-[10px] font-mono font-bold uppercase">
                {row.category}
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-[1fr_32px_1fr] gap-2 items-center">
              <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2">
                <div className="text-[10px] font-mono uppercase text-[var(--text-muted)]">
                  {active.name} Habit
                </div>
                <div className="text-xs font-semibold text-[var(--text-primary)] mt-0.5">
                  {row.legacyTerm}
                </div>
              </div>

              <div className="flex items-center justify-center">
                <svg
                  viewBox="0 0 32 16"
                  className="w-7 h-4 rotate-90 md:rotate-0"
                  aria-hidden="true"
                >
                  <line x1="2" y1="8" x2="24" y2="8" stroke="var(--accent-cyan)" strokeWidth="2.5" strokeLinecap="round" />
                  <polyline points="19,3 27,8 19,13" fill="none" stroke="var(--accent-cyan)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </div>

              <div className="rounded-lg border border-[var(--cyan-border)] bg-[var(--cyan-bg)] px-3 py-2">
                <div className="text-[10px] font-mono uppercase text-[var(--cyan-text)] font-bold">
                  SQ-5 Equivalent
                </div>
                <div className="text-xs font-bold text-[var(--text-primary)] mt-0.5">
                  {row.sq5Term}
                </div>
              </div>
            </div>

            <div className="text-[11px] text-[var(--amber-text)] font-medium px-1">
              Watchout: {row.watchout}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ============================================================================
 * 5. SermonMediaHandoffDiagram
 * ============================================================================ */

type ServiceStateId = 'worship' | 'sermon' | 'video';
type StripMuteState = 'live' | 'local-mute' | 'mg-mute';

interface HandoffChannel {
  id: string;
  chLabel: string;
  name: string;
  socket: string;
  colorClass: string;
  mgLabel: string;
  excludeHighlight?: boolean;
  states: Record<ServiceStateId, { mute: StripMuteState; fader: string; note: string }>;
}

const HANDOFF_CHANNELS: readonly HandoffChannel[] = [
  {
    id: 'ch1',
    chLabel: 'Ch 1',
    name: 'Pastor',
    socket: 'Local 1',
    colorClass: 'bg-cyan-300 text-slate-950',
    mgLabel: 'NO MG (Safe)',
    states: {
      worship: { mute: 'local-mute', fader: '0 dB', note: 'Ready & safe' },
      sermon: { mute: 'live', fader: '0 dB', note: 'AMM active' },
      video: { mute: 'local-mute', fader: '0 dB', note: 'No booth rustle' },
    },
  },
  {
    id: 'ch3',
    chLabel: 'Ch 3',
    name: 'Lead Vox',
    socket: 'SLink 1',
    colorClass: 'bg-amber-300 text-slate-950',
    mgLabel: 'MG 2 (SK3)',
    states: {
      worship: { mute: 'live', fader: '0 dB', note: 'Lead vocal up' },
      sermon: { mute: 'mg-mute', fader: '0 dB', note: 'Killed by SK3' },
      video: { mute: 'mg-mute', fader: '0 dB', note: 'Killed by SK3' },
    },
  },
  {
    id: 'ch5',
    chLabel: 'Ch 5',
    name: 'Acoustic',
    socket: 'SLink 3',
    colorClass: 'bg-emerald-300 text-slate-950',
    mgLabel: 'MG 1 (SK2)',
    states: {
      worship: { mute: 'live', fader: '-2 dB', note: 'In band mix' },
      sermon: { mute: 'mg-mute', fader: '-2 dB', note: 'Killed by SK2' },
      video: { mute: 'mg-mute', fader: '-2 dB', note: 'Killed by SK2' },
    },
  },
  {
    id: 'ch6',
    chLabel: 'Ch 6',
    name: 'Keys',
    socket: 'SLink 4',
    colorClass: 'bg-emerald-300 text-slate-950',
    mgLabel: 'NOT in MG 1!',
    excludeHighlight: true,
    states: {
      worship: { mute: 'live', fader: '-4 dB', note: 'Full worship pad' },
      sermon: { mute: 'live', fader: '-14 dB', note: 'Live prayer pad!' },
      video: { mute: 'local-mute', fader: '-∞', note: 'Muted for video' },
    },
  },
  {
    id: 'ch9',
    chLabel: 'Ch 9',
    name: 'Kick',
    socket: 'SLink 7',
    colorClass: 'bg-emerald-300 text-slate-950',
    mgLabel: 'MG 3 (SK4)',
    states: {
      worship: { mute: 'live', fader: '0 dB', note: 'Drum groove' },
      sermon: { mute: 'mg-mute', fader: '0 dB', note: 'Killed by SK4' },
      video: { mute: 'mg-mute', fader: '0 dB', note: 'Killed by SK4' },
    },
  },
  {
    id: 'ch12',
    chLabel: 'Ch 12',
    name: 'Media PC',
    socket: 'Local 15',
    colorClass: 'bg-slate-200 text-slate-950',
    mgLabel: 'MG 4 (SK8)',
    states: {
      worship: { mute: 'mg-mute', fader: '0 dB', note: 'Killed by SK8' },
      sermon: { mute: 'mg-mute', fader: '0 dB', note: 'Killed by SK8' },
      video: { mute: 'live', fader: '0 dB', note: 'Rolling video!' },
    },
  },
];

const HANDOFF_SCENES: Record<
  ServiceStateId,
  {
    title: string;
    fxState: string;
    summary: string;
    softKeys: Record<'SK2' | 'SK3' | 'SK4' | 'SK8', boolean>;
  }
> = {
  worship: {
    title: '1. Worship',
    fxState: 'FX 1/2 Reverb & Delay ON',
    summary:
      'Band and Lead Vox are LIVE. Pastor Ch 1 stays on local solid-red mute ready at 0 dB. Media PC (Local 15) is silenced via SK8 (MG 4).',
    softKeys: { SK2: false, SK3: false, SK4: false, SK8: true },
  },
  sermon: {
    title: '2. Sermon & Prayer',
    fxState: 'FX Returns Pulled Down (dry speech)',
    summary:
      'Press SK2, SK3, SK4 to mute Rhythm, Vocals, and Drums (short-flash red!). Ch 6 Keys intentionally stays LIVE outside MG 1 for soft prayer pads at −14 dB.',
    softKeys: { SK2: true, SK3: true, SK4: true, SK8: true },
  },
  video: {
    title: '3. Video Bumper',
    fxState: 'FX Returns Pulled Down',
    summary:
      'Release SK8 (green/off) so Media PC (Ch 12 / Local 15) plays cleanly to PA and Aux 3 Livestream. Keep Pastor Ch 1 and Keys Ch 6 locally muted!',
    softKeys: { SK2: true, SK3: true, SK4: true, SK8: false },
  },
};

const SOFTKEY_META: readonly { key: 'SK2' | 'SK3' | 'SK4' | 'SK8'; role: string; mg: string }[] = [
  { key: 'SK2', role: 'Rhythm', mg: 'MG 1 (no Keys)' },
  { key: 'SK3', role: 'Vocals', mg: 'MG 2' },
  { key: 'SK4', role: 'Drums', mg: 'MG 3' },
  { key: 'SK8', role: 'Media', mg: 'MG 4' },
];

export function SermonMediaHandoffDiagram() {
  const [scene, setScene] = useState<ServiceStateId>('sermon');
  const active = HANDOFF_SCENES[scene];

  return (
    <div className="panel-card rounded-xl p-4 sm:p-5 space-y-4">
      <style>{`
        @keyframes handoffShortFlash {
          0%, 72%, 100% { background-color: #3f151b; border-color: #7f1d1d; color: #fca5a5; }
          78%, 90% { background-color: #ef4444; border-color: #fecaca; color: #ffffff; }
        }
        .handoff-short-flash { animation: handoffShortFlash 1.2s linear infinite; }
        @media (prefers-reduced-motion: reduce) {
          .handoff-short-flash { animation: none; background-color: #7f1d1d; border-style: dashed; border-color: #f87171; color: #fecaca; }
        }
      `}</style>

      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <div className="text-xs font-mono uppercase tracking-wider text-[var(--cyan-text)]">
            Interactive Console Strip Snapshot
          </div>
          <h4 className="text-sm font-bold text-[var(--text-primary)]">
            Worship → Sermon → Video Bumper Handoff
          </h4>
        </div>
        <span className="badge-slate px-2.5 py-0.5 rounded-full text-[11px] font-mono font-semibold">
          {active.fxState}
        </span>
      </div>

      {/* 3-state selector */}
      <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="Service moment snapshots">
        {(['worship', 'sermon', 'video'] as const).map((id) => (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={scene === id}
            onClick={() => setScene(id)}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors ${
              scene === id
                ? 'bg-sky-700 border-sky-700 text-white'
                : 'bg-[var(--bg-elevated)] border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            {HANDOFF_SCENES[id].title}
          </button>
        ))}
      </div>

      {/* Mini 6-strip console deck */}
      <div className="rounded-xl border-2 border-slate-600 bg-[#141923] p-3 space-y-3 overflow-x-auto">
        <div className="grid grid-cols-6 gap-2 min-w-[580px]">
          {HANDOFF_CHANNELS.map((ch) => {
            const st = ch.states[scene];
            const isLocal = st.mute === 'local-mute';
            const isMg = st.mute === 'mg-mute';
            return (
              <div
                key={ch.id}
                className={`rounded-lg border p-2 bg-[#0d1118] flex flex-col items-center gap-2 ${
                  ch.excludeHighlight ? 'border-amber-400/80' : 'border-slate-700'
                }`}
              >
                <div className="text-[9px] font-mono text-slate-400">{ch.chLabel}</div>
                <div className={`w-full rounded px-1 py-1.5 text-center ${ch.colorClass}`}>
                  <div className="text-[11px] font-bold leading-tight">{ch.name}</div>
                  <div className="text-[8.5px] font-mono font-semibold opacity-80">{ch.socket}</div>
                </div>

                {/* Mute LED pill */}
                <div
                  className={`w-full rounded border py-1.5 text-center text-[9.5px] font-mono font-bold ${
                    isLocal
                      ? 'bg-red-600 border-red-300 text-white shadow-[0_0_8px_rgba(239,68,68,0.75)]'
                      : isMg
                        ? 'handoff-short-flash'
                        : 'bg-emerald-500/20 border-emerald-400 text-emerald-300'
                  }`}
                >
                  {isLocal ? 'SOLID RED' : isMg ? 'FLASH (MG)' : 'LIVE'}
                </div>

                {/* Fader badge */}
                <div className="w-full rounded bg-slate-900 border border-slate-700 py-1 text-center">
                  <div className="text-[10px] font-mono font-bold text-slate-100">{st.fader}</div>
                  <div className="text-[8.5px] text-slate-400 leading-tight mt-0.5">{st.note}</div>
                </div>

                {/* MG tag */}
                <div
                  className={`text-[8.5px] font-mono font-semibold text-center leading-tight ${
                    ch.excludeHighlight ? 'text-amber-300' : 'text-slate-400'
                  }`}
                >
                  {ch.mgLabel}
                </div>
              </div>
            );
          })}
        </div>

        {/* SoftKey LED strip */}
        <div className="border-t border-slate-700 pt-2.5 flex flex-wrap items-center justify-between gap-2 min-w-[580px]">
          <div className="text-[10px] font-mono uppercase tracking-wider text-slate-400">
            SoftKey Mute Groups (SK2–4 &amp; SK8)
          </div>
          <div className="flex gap-2">
            {SOFTKEY_META.map((sk) => {
              const engaged = active.softKeys[sk.key];
              return (
                <div
                  key={sk.key}
                  className={`rounded-md border px-2.5 py-1.5 text-center min-w-[92px] ${
                    engaged
                      ? 'bg-red-600 border-red-300 text-white shadow-[0_0_8px_rgba(239,68,68,0.65)]'
                      : 'bg-emerald-600/25 border-emerald-400 text-emerald-200'
                  }`}
                >
                  <div className="text-[10px] font-mono font-bold">
                    {sk.key} • {engaged ? 'MUTED' : 'OPEN'}
                  </div>
                  <div className="text-[8.5px] opacity-90">
                    {sk.role} · {sk.mg}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Legend + summary */}
      <div className="flex flex-wrap gap-2 text-[10px] font-mono">
        <span className="badge-emerald px-2 py-0.5 rounded font-semibold">Green = LIVE</span>
        <span className="badge-rose px-2 py-0.5 rounded font-semibold">Solid Red = Local Mute</span>
        <span className="badge-amber px-2 py-0.5 rounded font-semibold">Short Flash = MG Active</span>
        <span className="badge-cyan px-2 py-0.5 rounded font-semibold">
          Keys (Ch 6) stays OUTSIDE MG 1
        </span>
      </div>

      <div className="console-elevated rounded-lg px-3.5 py-2.5 text-xs text-[var(--text-secondary)] leading-relaxed">
        <strong className="text-[var(--text-primary)]">{active.title}: </strong>
        {active.summary}
      </div>
    </div>
  );
}

/* ============================================================================
 * 6. GainStageLadderDiagram
 * ============================================================================ */

type InputPresetId = 'dynamic' | 'kick' | 'laptop';
type PreampStageId = 'local' | 'dx168';

interface InputPreset {
  id: InputPresetId;
  label: string;
  dbu: number;
  defaultPad: boolean;
  defaultGain: number;
  example: string;
}

const INPUT_PRESETS: readonly InputPreset[] = [
  {
    id: 'dynamic',
    label: 'Dynamic Mic (−50 dBu)',
    dbu: -50,
    defaultPad: false,
    defaultGain: 54,
    example: 'SM58 / e945 speech or lead vocal',
  },
  {
    id: 'kick',
    label: 'Loud Kick (−25 dBu)',
    dbu: -25,
    defaultPad: false,
    defaultGain: 29,
    example: 'High-SPL kick mic inside drum shell',
  },
  {
    id: 'laptop',
    label: 'Laptop Line (0 dBu)',
    dbu: 0,
    defaultPad: true,
    defaultGain: 24,
    example: 'Hot line-level playback / synth DI',
  },
];

const LADDER_RUNGS: readonly {
  dbfs: number;
  sq: string;
  tag: string;
  color: string;
}[] = [
  { dbfs: 0, sq: '+18 dB SQ', tag: 'Digital Clip!', color: '#ef4444' },
  { dbfs: -3, sq: '+15 dB SQ', tag: 'Pk LED Triggers', color: '#f97316' },
  { dbfs: -12, sq: '+6 dB SQ', tag: 'Loud Peaks', color: '#f59e0b' },
  { dbfs: -18, sq: '0 dB SQ', tag: 'Sweet Spot!', color: '#10b981' },
  { dbfs: -36, sq: '−18 dB SQ', tag: 'Healthy Low', color: '#0ea5e9' },
  { dbfs: -60, sq: '−42 dB SQ', tag: 'Noise Floor', color: '#64748b' },
];

export function GainStageLadderDiagram() {
  const [presetId, setPresetId] = useState<InputPresetId>('dynamic');
  const [stage, setStage] = useState<PreampStageId>('local');
  const [padOn, setPadOn] = useState<boolean>(false);
  const [gainDb, setGainDb] = useState<number>(54);

  const minGain = stage === 'dx168' ? 5 : 0;
  const effectiveGain = Math.max(minGain, gainDb);
  const preset = INPUT_PRESETS.find((p) => p.id === presetId) ?? INPUT_PRESETS[0];

  // Canonical SQ-5 alignment: +4 dBu nominal = -18 dBFS = 0 dB SQ; 0 dBFS = +22 dBu
  const afterPadDbu = preset.dbu - (padOn ? 20 : 0);
  const dbfs = afterPadDbu + effectiveGain - 22;
  const sqMeter = dbfs + 18;

  const selectPreset = (p: InputPreset) => {
    setPresetId(p.id);
    setPadOn(p.defaultPad);
    setGainDb(Math.max(minGain, p.defaultGain));
  };

  const handleStageChange = (nextStage: PreampStageId) => {
    setStage(nextStage);
    if (nextStage === 'dx168' && gainDb < 5) {
      setGainDb(5);
    }
  };

  const coaching =
    dbfs >= 0
      ? {
          badge: 'CLIPPING',
          badgeClass: 'badge-rose',
          calloutClass: 'callout-rose',
          text: 'Hard digital clip (0 dBFS)! Turn Preamp Gain down right away — or engage the explicit −20 dB Pad button on Processing > Preamp.',
        }
      : dbfs >= -3
        ? {
            badge: 'Pk LED LIT',
            badgeClass: 'badge-amber',
            calloutClass: 'callout-amber',
            text: 'You crossed −3 dBFS (only 3 dB before clip). Pull Preamp Gain down 6–12 dB (do NOT lower the fader to hide hot gain).',
          }
        : dbfs >= -12
          ? {
              badge: 'HOT / WARM',
              badgeClass: 'badge-amber',
              calloutClass: 'callout-amber',
              text: 'Strong level, minimal headroom for loud chorus belts or snare spikes. Dial gain down slightly toward −18 dBFS (0 dB SQ).',
            }
          : dbfs >= -24
            ? {
                badge: 'SWEET SPOT',
                badgeClass: 'badge-emerald',
                calloutClass: 'callout-emerald',
                text: 'Nailed it! −18 dBFS = 0 dB SQ gives 18 dB of clean headroom and keeps preamps whisper-quiet. Lock Gain and mix with the fader.',
              }
            : dbfs >= -42
              ? {
                  badge: 'QUIET',
                  badgeClass: 'badge-cyan',
                  calloutClass: 'callout-cyan',
                  text: 'Clean but low. Add a few dB of Preamp Gain so you do not end up pushing faders past +5 dB during the service.',
                }
              : {
                  badge: 'TOO QUIET',
                  badgeClass: 'badge-slate',
                  calloutClass: 'callout-amber',
                  text: 'Signal is buried near the noise floor (−60 dBFS). Raise Preamp Gain (and disengage −20 dB Pad if engaged) until meters kiss 0 dB SQ.',
                };

  const fmt = (n: number) => `${n > 0 ? '+' : ''}${Math.round(n)}`;

  return (
    <div className="panel-card rounded-xl p-4 sm:p-5 space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <div className="text-xs font-mono uppercase tracking-wider text-[var(--cyan-text)]">
            Interactive Gain-Staging Lab
          </div>
          <h4 className="text-sm font-bold text-[var(--text-primary)]">
            SQ-5 Signal-Level Ladder (−60 dBFS → 0 dBFS Clip)
          </h4>
        </div>
        <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-mono font-bold ${coaching.badgeClass}`}>
          {coaching.badge}
        </span>
      </div>

      {/* Input type selector */}
      <div className="flex flex-wrap gap-1.5" role="group" aria-label="Input source preset">
        {INPUT_PRESETS.map((p) => (
          <button
            key={p.id}
            type="button"
            onClick={() => selectPreset(p)}
            aria-pressed={presetId === p.id}
            className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold border transition-colors ${
              presetId === p.id
                ? 'bg-sky-700 border-sky-700 text-white'
                : 'bg-[var(--bg-elevated)] border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            {p.label}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-[240px_1fr] gap-4 items-center">
        {/* Vertical Ladder */}
        <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-3 space-y-2">
          <div className="text-[10px] font-mono uppercase tracking-wider text-[var(--text-muted)] text-center">
            Live Converter Rungs
          </div>
          <div className="space-y-1.5">
            {LADDER_RUNGS.map((rung) => {
              const lit = dbfs >= rung.dbfs - 1.5;
              const isSweet = rung.dbfs === -18;
              return (
                <div
                  key={rung.dbfs}
                  className={`rounded-lg border px-2.5 py-2 flex items-center justify-between gap-2 transition-all ${
                    lit
                      ? 'border-white/50 shadow-sm'
                      : isSweet
                        ? 'border-[var(--emerald-border)] bg-[var(--bg-surface)] opacity-75'
                        : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] opacity-45'
                  }`}
                  style={
                    lit
                      ? {
                          backgroundColor: rung.color,
                          color: rung.dbfs === -12 ? '#0f172a' : '#ffffff',
                        }
                      : undefined
                  }
                >
                  <div className="flex items-center gap-2">
                    <span
                      className="w-2.5 h-2.5 rounded-full border border-white/60 shrink-0"
                      style={{ backgroundColor: lit ? '#ffffff' : rung.color }}
                    />
                    <span className="text-[11px] font-mono font-bold">
                      {rung.dbfs === 0 ? '0' : rung.dbfs} dBFS
                    </span>
                  </div>
                  <div className="text-right leading-tight">
                    <div className="text-[10px] font-bold">{rung.tag}</div>
                    <div className="text-[9px] font-mono opacity-90">{rung.sq}</div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Controls & Readouts */}
        <div className="space-y-3">
          <div className="grid grid-cols-3 gap-2">
            <div className="console-elevated rounded-lg p-2.5 text-center">
              <div className="text-[10px] font-mono uppercase text-[var(--text-muted)]">Input (after Pad)</div>
              <div className="text-sm sm:text-base font-mono font-bold text-[var(--text-primary)]">
                {fmt(afterPadDbu)} dBu
              </div>
            </div>
            <div className="console-elevated rounded-lg p-2.5 text-center">
              <div className="text-[10px] font-mono uppercase text-[var(--text-muted)]">Digital Level</div>
              <div className="text-sm sm:text-base font-mono font-bold text-[var(--cyan-text)]">
                {fmt(dbfs)} dBFS
              </div>
            </div>
            <div className="console-elevated rounded-lg p-2.5 text-center">
              <div className="text-[10px] font-mono uppercase text-[var(--text-muted)]">SQ-5 Meter</div>
              <div className="text-sm sm:text-base font-mono font-bold text-[var(--emerald-text)]">
                {fmt(sqMeter)} dB
              </div>
            </div>
          </div>

          <div className="console-elevated rounded-lg p-3 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-1.5" role="group" aria-label="Preamp hardware range">
                <button
                  type="button"
                  onClick={() => handleStageChange('local')}
                  aria-pressed={stage === 'local'}
                  className={`px-2 py-1 rounded text-[11px] font-mono font-bold border ${
                    stage === 'local'
                      ? 'bg-[var(--cyan-bg)] border-[var(--accent-cyan)] text-[var(--cyan-text)]'
                      : 'bg-[var(--bg-surface)] border-[var(--border-subtle)] text-[var(--text-muted)]'
                  }`}
                >
                  Local (0..+60)
                </button>
                <button
                  type="button"
                  onClick={() => handleStageChange('dx168')}
                  aria-pressed={stage === 'dx168'}
                  className={`px-2 py-1 rounded text-[11px] font-mono font-bold border ${
                    stage === 'dx168'
                      ? 'bg-[var(--cyan-bg)] border-[var(--accent-cyan)] text-[var(--cyan-text)]'
                      : 'bg-[var(--bg-surface)] border-[var(--border-subtle)] text-[var(--text-muted)]'
                  }`}
                >
                  DX168 (+5..+60)
                </button>
              </div>

              <button
                type="button"
                onClick={() => setPadOn((v) => !v)}
                aria-pressed={padOn}
                className={`px-2.5 py-1 rounded text-[11px] font-mono font-bold border transition-colors ${
                  padOn
                    ? 'bg-amber-400 border-amber-500 text-slate-950'
                    : 'bg-[var(--bg-surface)] border-[var(--border-subtle)] text-[var(--text-secondary)]'
                }`}
              >
                −20 dB Pad: {padOn ? 'ON' : 'OFF'}
              </button>
            </div>

            <div>
              <div className="flex justify-between text-xs mb-1">
                <span className="font-semibold text-[var(--text-primary)]">
                  Preamp Gain ({preset.example})
                </span>
                <span className="font-mono font-bold text-[var(--cyan-text)]">
                  +{effectiveGain} dB
                </span>
              </div>
              <input
                type="range"
                min={minGain}
                max={60}
                step={1}
                value={effectiveGain}
                aria-label={`Preamp gain from plus ${minGain} to plus 60 dB`}
                onChange={(e) => setGainDb(Number(e.target.value))}
                className="w-full accent-sky-600"
              />
              <div className="flex justify-between text-[10px] font-mono text-[var(--text-muted)]">
                <span>+{minGain} dB</span>
                <span>+30 dB</span>
                <span>+60 dB</span>
              </div>
            </div>
          </div>

          <div className={`${coaching.calloutClass} rounded-lg px-3.5 py-2.5 text-xs leading-relaxed`}>
            <strong>{coaching.badge}: </strong>
            {coaching.text}
          </div>

          {presetId === 'laptop' && !padOn && (
            <div className="text-[11px] text-[var(--amber-text)] px-1">
              Tip: SQ-5 has NO automatic seamless pad. On hot Laptop/DI signals, tap the explicit{' '}
              <strong>−20 dB Pad</strong> button on Processing &gt; Preamp so loud peaks never
              overload the converter at minimum gain (+5 dB on DX168).
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
 * 7. InlineSectionVisual (4 focused InlineVisualKind SVGs)
 * ============================================================================ */

function TalkbackRoutingVisual() {
  return (
    <div className="panel-card rounded-xl p-3 sm:p-4 space-y-2.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 text-xs font-bold text-[var(--text-primary)]">
          <Headphones className="w-3.5 h-3.5 text-[var(--cyan-text)]" />
          Talkback Safety Routing (Booth Mic → Stage Ears Only)
        </div>
        <span className="badge-emerald px-2 py-0.5 rounded text-[10px] font-mono font-bold">
          SK5: Momentary Default
        </span>
      </div>

      <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-2 overflow-x-auto">
        <svg
          viewBox="0 0 640 176"
          className="w-full min-w-[500px] h-auto"
          role="img"
          aria-label="Talkback routing from booth mic through SK5 to Aux 1-2 stage monitors while blocked from Main LR and Aux 3 livestream"
        >
          {/* Booth TB Mic */}
          <rect x="16" y="60" width="124" height="56" rx="8" fill="var(--bg-surface)" stroke="var(--accent-cyan)" strokeWidth="2" />
          <text x="78" y="84" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="var(--text-primary)">
            Booth TB Mic
          </text>
          <text x="78" y="100" textAnchor="middle" fontSize="8.5" fontFamily="monospace" fill="var(--cyan-text)">
            Switched Dynamic
          </text>

          {/* Line to SK5 */}
          <line x1="140" y1="88" x2="188" y2="88" stroke="var(--accent-cyan)" strokeWidth="2.5" />
          <polygon points="184,83 195,88 184,93" fill="var(--accent-cyan)" />

          {/* SK5 SoftKey */}
          <rect x="196" y="52" width="136" height="72" rx="8" fill="var(--cyan-bg)" stroke="var(--accent-cyan)" strokeWidth="2" />
          <text x="264" y="76" textAnchor="middle" fontSize="11" fontWeight="800" fontFamily="monospace" fill="var(--cyan-text)">
            SK5 TALKBACK
          </text>
          <text x="264" y="93" textAnchor="middle" fontSize="8.5" fontWeight="600" fill="var(--text-primary)">
            Momentary (Hold to talk)
          </text>
          <text x="264" y="108" textAnchor="middle" fontSize="7.5" fontFamily="monospace" fill="var(--text-muted)">
            Latch = rehearsal only
          </text>

          {/* Green branch to Aux 1-2 */}
          <path d="M 332 72 C 378 72, 378 44, 422 44" fill="none" stroke="var(--accent-emerald)" strokeWidth="2.5" />
          <polygon points="418,39 429,44 418,49" fill="var(--accent-emerald)" />
          <circle cx="384" cy="54" r="10" fill="var(--accent-emerald)" />
          <path d="M 379 54 L 383 58 L 389 50" fill="none" stroke="#ffffff" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />

          <rect x="430" y="18" width="194" height="54" rx="8" fill="var(--emerald-bg)" stroke="var(--accent-emerald)" strokeWidth="2" />
          <text x="527" y="41" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="var(--emerald-text)">
            Aux 1–2 (IEMs / Wedges)
          </text>
          <text x="527" y="57" textAnchor="middle" fontSize="8.5" fontFamily="monospace" fill="var(--text-secondary)">
            ASSIGNED ✓ Stage Ears Only
          </text>

          {/* Blocked red branches to Main LR & Aux 3 */}
          <path d="M 332 104 C 378 104, 378 130, 422 130" fill="none" stroke="var(--accent-crimson)" strokeWidth="2.2" strokeDasharray="5 4" />
          {/* Big Red X shield */}
          <polygon points="384,104 398,110 395,127 384,134 373,127 370,110" fill="var(--accent-crimson)" stroke="var(--bg-surface)" strokeWidth="1.5" />
          <path d="M 379 114 L 389 124 M 389 114 L 379 124" stroke="#ffffff" strokeWidth="2.2" strokeLinecap="round" />

          <rect x="430" y="102" width="194" height="56" rx="8" fill="var(--rose-bg)" stroke="var(--accent-crimson)" strokeWidth="2" />
          <text x="527" y="125" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="var(--rose-text)">
            Main LR &amp; Aux 3 (Stream)
          </text>
          <text x="527" y="141" textAnchor="middle" fontSize="8.5" fontFamily="monospace" fill="var(--text-secondary)">
            BLOCKED ✕ Never Assign!
          </text>
        </svg>
      </div>
      <div className="text-[11px] text-[var(--text-secondary)]">
        Set in <strong>Setup &gt; Audio &gt; Talkback</strong>. Releasing Momentary{' '}
        <strong>SK5</strong> auto-mutes so booth chatter never reaches the sanctuary or stream.
      </div>
    </div>
  );
}

function AuxFedSubsVisual() {
  return (
    <div className="panel-card rounded-xl p-3 sm:p-4 space-y-2.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 text-xs font-bold text-[var(--text-primary)]">
          <Volume2 className="w-3.5 h-3.5 text-[var(--cyan-text)]" />
          Full-Range LR vs. Aux-Fed Subs
        </div>
        <span className="badge-cyan px-2 py-0.5 rounded text-[10px] font-mono font-bold">
          Cleaner Vocals &amp; Stage
        </span>
      </div>

      <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-2 overflow-x-auto">
        <svg
          viewBox="0 0 640 192"
          className="w-full min-w-[500px] h-auto"
          role="img"
          aria-label="Side-by-side comparison of Full-Range LR versus Aux-Fed Subs where vocals stay off the subwoofer bus"
        >
          {/* Left: Full-Range LR */}
          <rect x="14" y="12" width="296" height="168" rx="8" fill="var(--bg-surface)" stroke="var(--rose-border)" strokeWidth="1.5" />
          <text x="162" y="32" textAnchor="middle" fontSize="10" fontWeight="800" fontFamily="monospace" fill="var(--rose-text)">
            FULL-RANGE LR (MUDDY)
          </text>

          <rect x="30" y="46" width="110" height="44" rx="5" fill="var(--rose-bg)" stroke="var(--rose-border)" />
          <text x="85" y="65" textAnchor="middle" fontSize="9" fontWeight="700" fill="var(--text-primary)">
            Vocals / Pastor
          </text>
          <text x="85" y="79" textAnchor="middle" fontSize="7.5" fontFamily="monospace" fill="var(--rose-text)">
            Breath &amp; thumps!
          </text>

          <rect x="30" y="100" width="110" height="44" rx="5" fill="var(--slate-bg)" stroke="var(--border-subtle)" />
          <text x="85" y="119" textAnchor="middle" fontSize="9" fontWeight="700" fill="var(--text-primary)">
            Kick / Bass / Keys
          </text>
          <text x="85" y="133" textAnchor="middle" fontSize="7.5" fontFamily="monospace" fill="var(--text-muted)">
            Low-end energy
          </text>

          <line x1="140" y1="68" x2="178" y2="94" stroke="var(--accent-crimson)" strokeWidth="2" />
          <line x1="140" y1="122" x2="178" y2="98" stroke="var(--text-muted)" strokeWidth="2" />

          <rect x="180" y="64" width="112" height="62" rx="6" fill="var(--bg-elevated)" stroke="var(--border-subtle)" />
          <text x="236" y="88" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="var(--text-primary)">
            Main LR + X-Over
          </text>
          <text x="236" y="103" textAnchor="middle" fontSize="8" fontFamily="monospace" fill="var(--rose-text)">
            All mics hit SUBS
          </text>
          <text x="236" y="116" textAnchor="middle" fontSize="7.5" fill="var(--text-muted)">
            Rumble &amp; buildup
          </text>

          <text x="162" y="166" textAnchor="middle" fontSize="8.5" fill="var(--rose-text)">
            Stage stands &amp; vocal plosives pump the subwoofers
          </text>

          {/* Right: Aux-Fed Subs */}
          <rect x="330" y="12" width="296" height="168" rx="8" fill="var(--bg-surface)" stroke="var(--emerald-border)" strokeWidth="1.5" />
          <text x="478" y="32" textAnchor="middle" fontSize="10" fontWeight="800" fontFamily="monospace" fill="var(--emerald-text)">
            AUX-FED SUBS (CLEAN!)
          </text>

          <rect x="346" y="46" width="108" height="44" rx="5" fill="var(--emerald-bg)" stroke="var(--emerald-border)" />
          <text x="400" y="65" textAnchor="middle" fontSize="9" fontWeight="700" fill="var(--text-primary)">
            Vocals / Pastor
          </text>
          <text x="400" y="79" textAnchor="middle" fontSize="7.5" fontFamily="monospace" fill="var(--emerald-text)">
            Tops only (HPF)
          </text>

          <rect x="346" y="100" width="108" height="44" rx="5" fill="var(--cyan-bg)" stroke="var(--cyan-border)" />
          <text x="400" y="119" textAnchor="middle" fontSize="9" fontWeight="700" fill="var(--text-primary)">
            Kick / Bass / Keys
          </text>
          <text x="400" y="133" textAnchor="middle" fontSize="7.5" fontFamily="monospace" fill="var(--cyan-text)">
            LR + Sub Aux
          </text>

          <line x1="454" y1="68" x2="492" y2="68" stroke="var(--accent-emerald)" strokeWidth="2.2" />
          <line x1="454" y1="112" x2="492" y2="76" stroke="var(--text-muted)" strokeWidth="1.5" strokeDasharray="3 3" />
          <line x1="454" y1="126" x2="492" y2="126" stroke="var(--accent-cyan)" strokeWidth="2.2" />

          <rect x="494" y="46" width="114" height="44" rx="6" fill="var(--emerald-bg)" stroke="var(--accent-emerald)" strokeWidth="1.8" />
          <text x="551" y="65" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="var(--emerald-text)">
            Main LR (Tops)
          </text>
          <text x="551" y="79" textAnchor="middle" fontSize="7.5" fontFamily="monospace" fill="var(--text-secondary)">
            HPF ~80–100 Hz
          </text>

          <rect x="494" y="102" width="114" height="44" rx="6" fill="var(--cyan-bg)" stroke="var(--accent-cyan)" strokeWidth="1.8" />
          <text x="551" y="121" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="var(--cyan-text)">
            Sub Aux (Post-Fdr)
          </text>
          <text x="551" y="135" textAnchor="middle" fontSize="7.5" fontFamily="monospace" fill="var(--text-secondary)">
            LPF ~80–100 Hz
          </text>

          <text x="478" y="166" textAnchor="middle" fontSize="8.5" fill="var(--emerald-text)">
            Vocals stay crisp &amp; completely free of sub rumble
          </text>
        </svg>
      </div>
    </div>
  );
}

function BroadcastLoudnessVisual() {
  return (
    <div className="panel-card rounded-xl p-3 sm:p-4 space-y-2.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 text-xs font-bold text-[var(--text-primary)]">
          <Sliders className="w-3.5 h-3.5 text-[var(--cyan-text)]" />
          Livestream Metering: Sample Peak vs. True Peak vs. LUFS
        </div>
        <span className="badge-amber px-2 py-0.5 rounded text-[10px] font-mono font-bold">
          OBS / Encoder Meters LUFS
        </span>
      </div>

      <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-2 overflow-x-auto">
        <svg
          viewBox="0 0 640 166"
          className="w-full min-w-[500px] h-auto"
          role="img"
          aria-label="Comparison of SQ-5 sample peak dBFS, downstream true peak dBTP max minus 1.0, and YouTube integrated loudness minus 14 LUFS"
        >
          {/* Row 1: Sample Peak dBFS */}
          <text x="16" y="28" fontSize="10" fontWeight="700" fill="var(--text-primary)">
            1. Sample Peak (dBFS)
          </text>
          <text x="16" y="42" fontSize="8" fontFamily="monospace" fill="var(--text-muted)">
            SQ-5 Onboard Limiter
          </text>
          <rect x="180" y="18" width="440" height="24" rx="5" fill="var(--bg-surface)" stroke="var(--border-subtle)" />
          <rect x="180" y="18" width="388" height="24" rx="5" fill="var(--accent-cyan)" opacity="0.85" />
          <line x1="596" y1="14" x2="596" y2="46" stroke="var(--accent-crimson)" strokeWidth="2.5" />
          <text x="374" y="34" textAnchor="middle" fontSize="8.5" fontWeight="700" fontFamily="monospace" fill="#111827">
            Set +16/+17 dB SQ (= −2/−1 dBFS)
          </text>
          <text x="608" y="33" fontSize="8" fontWeight="700" fontFamily="monospace" fill="var(--rose-text)">
            0
          </text>

          {/* Row 2: True Peak dBTP */}
          <text x="16" y="80" fontSize="10" fontWeight="700" fill="var(--text-primary)">
            2. True Peak (dBTP)
          </text>
          <text x="16" y="94" fontSize="8" fontFamily="monospace" fill="var(--text-muted)">
            Encoder / DAW Limiter
          </text>
          <rect x="180" y="70" width="440" height="24" rx="5" fill="var(--bg-surface)" stroke="var(--border-subtle)" />
          <rect x="180" y="70" width="408" height="24" rx="5" fill="var(--accent-amber)" opacity="0.88" />
          <line x1="588" y1="64" x2="588" y2="98" stroke="var(--accent-crimson)" strokeWidth="2.5" />
          <text x="384" y="86" textAnchor="middle" fontSize="8.5" fontWeight="700" fontFamily="monospace" fill="#111827">
            Max −1.0 dBTP Ceiling (prevents AAC inter-sample clip)
          </text>

          {/* Row 3: Integrated Loudness LUFS */}
          <text x="16" y="132" fontSize="10" fontWeight="700" fill="var(--text-primary)">
            3. Integrated Loudness
          </text>
          <text x="16" y="146" fontSize="8" fontFamily="monospace" fill="var(--emerald-text)">
            Metered in OBS / Encoder
          </text>
          <rect x="180" y="122" width="440" height="24" rx="5" fill="var(--bg-surface)" stroke="var(--border-subtle)" />
          <rect x="180" y="122" width="290" height="24" rx="5" fill="var(--accent-emerald)" opacity="0.9" />
          <rect x="458" y="118" width="24" height="32" rx="3" fill="none" stroke="var(--emerald-text)" strokeWidth="2" />
          <text x="325" y="138" textAnchor="middle" fontSize="8.5" fontWeight="700" fontFamily="monospace" fill="#111827">
            Target −14 LUFS (±1 LU) for YouTube / OBS
          </text>
          <text x="546" y="138" textAnchor="middle" fontSize="8" fontFamily="monospace" fill="var(--text-muted)">
            Headroom for peaks
          </text>
        </svg>
      </div>
      <div className="text-[11px] text-[var(--text-secondary)]">
        <strong>Reminder:</strong> The SQ-5 measures <em>sample peak</em> (dBFS), not dBTP or
        LUFS. Use a true-peak limiter and LUFS meter inside <strong>OBS / your encoder</strong> (do
        not enter <code>−1 dB</code> on the SQ-5 compressor expecting <code>−1 dBFS</code> — that
        actually clamps at <code>−19 dBFS</code>!).
      </div>
    </div>
  );
}

function SqDriveVsUsbBVisual() {
  return (
    <div className="panel-card rounded-xl p-3 sm:p-4 space-y-2.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 text-xs font-bold text-[var(--text-primary)]">
          <Usb className="w-3.5 h-3.5 text-[var(--cyan-text)]" />
          SQ-Drive vs. USB-B (Mutually Exclusive Switch)
        </div>
        <span className="badge-rose px-2 py-0.5 rounded text-[10px] font-mono font-bold">
          Global • NOT Recalled by Scenes
        </span>
      </div>

      <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-2 overflow-x-auto">
        <svg
          viewBox="0 0 640 164"
          className="w-full min-w-[500px] h-auto"
          role="img"
          aria-label="Exclusive two-branch switch showing Setup Audio USB Apply toggles between SQ-Drive USB-A and rear USB-B, never both at once"
        >
          {/* Switch hub */}
          <rect x="16" y="48" width="166" height="68" rx="8" fill="var(--bg-surface)" stroke="var(--accent-cyan)" strokeWidth="2" />
          <text x="99" y="72" textAnchor="middle" fontSize="9.5" fontWeight="800" fontFamily="monospace" fill="var(--cyan-text)">
            Setup &gt; Audio &gt; USB
          </text>
          <rect x="52" y="82" width="94" height="22" rx="4" fill="var(--accent-amber)" />
          <text x="99" y="96" textAnchor="middle" fontSize="9" fontWeight="800" fontFamily="monospace" fill="#111827">
            Tap APPLY
          </text>

          {/* Exclusive pivot dot & lines */}
          <line x1="182" y1="82" x2="226" y2="82" stroke="var(--text-primary)" strokeWidth="2.5" />
          <circle cx="228" cy="82" r="5" fill="var(--accent-cyan)" />

          {/* Active arm to SQ-Drive */}
          <line x1="232" y1="80" x2="310" y2="44" stroke="var(--accent-emerald)" strokeWidth="3" />
          {/* Open/disconnected arm to USB-B */}
          <line x1="232" y1="84" x2="300" y2="112" stroke="var(--accent-crimson)" strokeWidth="2.5" strokeDasharray="5 4" />
          <text x="270" y="130" textAnchor="middle" fontSize="8" fontWeight="800" fontFamily="monospace" fill="var(--rose-text)">
            OR (NEVER BOTH)
          </text>

          {/* Branch A: SQ-Drive */}
          <rect x="314" y="14" width="310" height="60" rx="8" fill="var(--emerald-bg)" stroke="var(--accent-emerald)" strokeWidth="2" />
          <text x="330" y="36" fontSize="10.5" fontWeight="800" fill="var(--emerald-text)">
            SQ-Drive (USB-A Top-Right Surface)
          </text>
          <text x="330" y="52" fontSize="8.5" fontFamily="monospace" fill="var(--text-primary)">
            16×16 @ 96 kHz  •  32×32 @ 48 kHz (FAT32)
          </text>
          <text x="330" y="65" fontSize="7.8" fill="var(--text-secondary)">
            Below ST3 in / above Phones • Required for V1.5+ FW updates
          </text>

          {/* Branch B: USB-B */}
          <rect x="314" y="90" width="310" height="60" rx="8" fill="var(--cyan-bg)" stroke="var(--accent-cyan)" strokeWidth="2" />
          <text x="330" y="112" fontSize="10.5" fontWeight="800" fill="var(--cyan-text)">
            USB-B (Rear Panel Computer Port)
          </text>
          <text x="330" y="128" fontSize="8.5" fontFamily="monospace" fill="var(--text-primary)">
            32×32 DAW / OBS Livestream / VSC
          </text>
          <text x="330" y="141" fontSize="7.8" fill="var(--text-secondary)">
            Switching to SQ-Drive immediately drops OBS USB-B audio!
          </text>
        </svg>
      </div>

      <div className="flex flex-wrap items-center gap-2 text-[11px] text-[var(--text-secondary)]">
        <XCircle className="w-3.5 h-3.5 text-[var(--rose-text)] shrink-0" />
        <span>
          <strong>Cannot run simultaneously.</strong> Remember to tap <strong>Apply</strong> and
          confirm the active mode before every service — Scenes do <strong>not</strong> switch USB
          mode.
        </span>
      </div>
    </div>
  );
}

export function InlineSectionVisual({ kind }: { kind: InlineVisualKind }) {
  switch (kind) {
    case 'talkback-routing':
      return <TalkbackRoutingVisual />;
    case 'aux-fed-subs':
      return <AuxFedSubsVisual />;
    case 'broadcast-loudness':
      return <BroadcastLoudnessVisual />;
    case 'sq-drive-vs-usbb':
      return <SqDriveVsUsbBVisual />;
    default: {
      const _exhaustive: never = kind;
      return _exhaustive;
    }
  }
}
