import { useMemo, useState } from 'react';
import {
  Activity,
  ArrowRight,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Circle,
  Hand,
  Plus,
  Radio,
  Settings,
  Sliders,
  Tablet,
  Trash2,
  Wifi,
} from 'lucide-react';

interface MixingStationDiagramProps {
  simple?: boolean;
}

/* ============================================================================
 * 1. MixingStationTabletDiagram (`ms-tablet-layout`)
 * ============================================================================ */

type TabletZoneId =
  | 'lr-mix'
  | 'house-all'
  | 'sends-etc'
  | 'service-start-stop'
  | 'mute-all-musicians'
  | 'channel-strip'
  | 'layers'
  | 'group-mutes';

interface TabletZoneInfo {
  label: string;
  sentence: string;
}

const TABLET_ZONE_INFO = {
  'lr-mix': {
    label: 'Mixer / LR Mix & Gear',
    sentence:
      'Top bar shows the active mix (keep it on LR Mix for the room) with the Gear icon on the right for app settings.',
  },
  'house-all': {
    label: 'Mains / House (all) IDCA',
    sentence:
      'Capped master volume slider (-10 to +2 dB) that nudges the whole sanctuary louder or quieter without letting the room get blasted.',
  },
  'sends-etc': {
    label: 'SENDS/etc. Bar',
    sentence:
      'Switches the center faders to Preamp Gain, Sub, Monitors, or HouseStereo — tap LR Mix again when finished.',
  },
  'service-start-stop': {
    label: 'Service Start/Stop',
    sentence: 'Skip this button — fade walk-in music and unmute manually.',
  },
  'mute-all-musicians': {
    label: 'Mute All Musicians!',
    sentence:
      'Bright magenta panic-free shortcut that silences the entire band and worship vocals in one tap.',
  },
  'channel-strip': {
    label: 'Channel Strip',
    sentence:
      'Shows color-coded name, red MUTE, mini green Dyn/EQ graphs, dB readout, live meter, and fader for each input.',
  },
  layers: {
    label: 'Sunday Layers',
    sentence:
      'Edit OWENS LAYER week to week (OWEN Extra is overflow); leave the other fixed layers alone.',
  },
  'group-mutes': {
    label: '5 Blue VCA Buttons',
    sentence:
      'Turns an entire section (Vocals, Band, Drums, Computers, or Pastor/Etc) on or off — lit blue means ON, dim means muted.',
  },
} satisfies Record<TabletZoneId, TabletZoneInfo>;

interface TabletStripDef {
  id: string;
  name: string;
  chNum: string;
  labelBg: string;
  labelText: string;
  db: string;
  faderPct: number;
  meterPct: number;
  muted: boolean;
  eqPath: string;
}

const TABLET_STRIPS: readonly TabletStripDef[] = [
  {
    id: 'voc1',
    name: 'Voc 1',
    chNum: 'CH 01',
    labelBg: 'bg-cyan-400',
    labelText: 'text-slate-950',
    db: '-0.5',
    faderPct: 72,
    meterPct: 68,
    muted: false,
    eqPath: 'M1,11 L5,11 Q9,14 14,10 T24,7 L27,8',
  },
  {
    id: 'acou1',
    name: 'Acou1<15>',
    chNum: 'CH 05',
    labelBg: 'bg-emerald-400',
    labelText: 'text-slate-950',
    db: '-7.4',
    faderPct: 58,
    meterPct: 50,
    muted: false,
    eqPath: 'M1,12 L6,10 Q11,15 16,9 T24,8 L27,8',
  },
  {
    id: 'keysl',
    name: 'KeysL<7>',
    chNum: 'CH 62',
    labelBg: 'bg-slate-200',
    labelText: 'text-slate-950',
    db: '-6.2',
    faderPct: 56,
    meterPct: 48,
    muted: false,
    eqPath: 'M1,10 L7,10 Q13,12 19,9 L27,9',
  },
  {
    id: 'bass',
    name: 'Bass',
    chNum: 'CH 07',
    labelBg: 'bg-slate-500',
    labelText: 'text-white',
    db: '-11.4',
    faderPct: 46,
    meterPct: 56,
    muted: false,
    eqPath: 'M1,8 Q7,6 13,13 T27,10',
  },
  {
    id: 'pc',
    name: 'PC',
    chNum: 'ST 02',
    labelBg: 'bg-yellow-300',
    labelText: 'text-slate-950',
    db: '-7.2',
    faderPct: 54,
    meterPct: 26,
    muted: true,
    eqPath: 'M1,10 L27,10',
  },
  {
    id: 'pastor',
    name: 'Pastor',
    chNum: 'CH 27',
    labelBg: 'bg-slate-500',
    labelText: 'text-white',
    db: '-1.2',
    faderPct: 70,
    meterPct: 58,
    muted: false,
    eqPath: 'M1,13 L5,10 Q10,14 16,8 T27,9',
  },
];

const SUNDAY_LAYERS = [
  'Choir/Ensemble',
  'Drums',
  'OWENS LAYER',
  'OWEN Extra',
  'All (1 of 3)',
] as const;

const BLUE_MUTE_GROUPS = [
  'Vocals',
  'Band',
  'Drums',
  'Computers',
  'Pastor/Etc',
] as const;

const SENDS_BUTTONS = [
  { id: 'gain', label: 'Gain', greenBorder: true },
  { id: 'sub', label: 'Sub', greenBorder: false },
  { id: 'monitors', label: 'Monitors', greenBorder: false },
  { id: 'house', label: 'HouseStereo', greenBorder: false },
] as const;

export function MixingStationTabletDiagram({ simple = false }: MixingStationDiagramProps) {
  const [selectedZone, setSelectedZone] = useState<TabletZoneId>('lr-mix');
  const [houseDb, setHouseDb] = useState<number>(-4.9);
  const [activeLayer, setActiveLayer] = useState<(typeof SUNDAY_LAYERS)[number]>('OWENS LAYER');
  const [activeSend, setActiveSend] = useState<string | null>(null);
  const [musiciansMuted, setMusiciansMuted] = useState(false);
  const [mutedStrips, setMutedStrips] = useState<Record<string, boolean>>({ pc: true });
  const [activeVcas, setActiveVcas] = useState<Record<string, boolean>>({
    Vocals: true,
    Band: true,
    Drums: true,
    Computers: true,
    'Pastor/Etc': true,
  });

  const activeInfo = TABLET_ZONE_INFO[selectedZone];
  const zoneRing = (zone: TabletZoneId) =>
    selectedZone === zone
      ? 'ring-2 ring-cyan-400 ring-offset-1 ring-offset-[#0c1017]'
      : 'hover:ring-1 hover:ring-cyan-400/50';

  const housePct = ((houseDb - -10) / 12) * 100;

  return (
    <div className={`panel-card rounded-xl ${simple ? 'p-2.5 space-y-2' : 'p-3.5 sm:p-4 space-y-3'}`}>
      {!simple && (
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <div className="text-[11px] font-mono uppercase tracking-wider text-[var(--cyan-text)]">
              Church Android Tablet • Tap Any Zone
            </div>
            <h4 className="text-sm font-bold text-[var(--text-primary)]">
              Mixing Station Live Screen Layout
            </h4>
          </div>
          <span className="text-[11px] font-mono text-[var(--text-muted)]">
            Mains Cap: −10 to +2 dB
          </span>
        </div>
      )}

      {/* Authentic Dark Android Tablet Frame */}
      <div className="rounded-xl border border-[#2b3240] bg-[#0b0e14] text-slate-100 p-1.5 shadow-inner overflow-hidden">
        <div className="w-full min-w-0 space-y-1.5">
          {/* Top App Bar */}
          <div
            className={`flex items-center justify-between px-2 py-1 rounded-md bg-[#121620] border border-[#232938] transition-shadow ${zoneRing('lr-mix')}`}
          >
            <button
              type="button"
              onClick={() => {
                setSelectedZone('lr-mix');
                setActiveSend(null);
              }}
              aria-pressed={selectedZone === 'lr-mix'}
              className="flex flex-col leading-none text-left"
            >
              <span className="text-[9px] font-semibold text-slate-300">Mixer</span>
              <span className="text-[11px] font-bold text-white border-b-2 border-cyan-400 pb-[1px]">
                {activeSend ? activeSend : 'LR Mix'}
              </span>
            </button>
            <button
              type="button"
              onClick={() => setSelectedZone('lr-mix')}
              aria-label="Mixing Station Settings gear"
              className="flex items-center gap-1.5 px-1.5 py-0.5 rounded hover:bg-slate-800 text-slate-300 hover:text-cyan-300 transition-colors"
            >
              <span className="text-[9px] font-mono text-slate-500">ll|</span>
              <Settings className="w-3.5 h-3.5" />
              <span className="text-[10px] font-bold text-slate-400 leading-none">•••</span>
            </button>
          </div>

          {/* Top Control Row */}
          <div className="flex flex-wrap items-center gap-1">
            <div
              className={`flex flex-wrap items-center gap-1 bg-[#141923] border border-[#252c3b] rounded px-1.5 py-1 flex-1 min-w-0 transition-shadow ${zoneRing('sends-etc')}`}
            >
              <button
                type="button"
                onClick={() => setSelectedZone('sends-etc')}
                className="text-[9px] font-mono font-bold text-slate-400 pr-0.5 whitespace-nowrap"
              >
                SENDS/etc. →
              </button>
              {SENDS_BUTTONS.map((btn) => {
                const isLit = activeSend === btn.label;
                return (
                  <button
                    key={btn.id}
                    type="button"
                    onClick={() => {
                      setSelectedZone('sends-etc');
                      setActiveSend((prev) => (prev === btn.label ? null : btn.label));
                    }}
                    aria-pressed={isLit}
                    className={`px-1.5 py-0.5 rounded text-[9px] font-semibold transition-colors whitespace-nowrap ${
                      btn.greenBorder
                        ? isLit
                          ? 'bg-emerald-600 text-white border border-emerald-400'
                          : 'bg-[#1a222b] text-emerald-300 border border-emerald-500'
                        : isLit
                          ? 'bg-cyan-600 text-white border border-cyan-400'
                          : 'bg-[#1e2431] text-slate-200 border border-[#323b4e]'
                    }`}
                  >
                    {btn.label}
                  </button>
                );
              })}
            </div>

            {!simple && (
              <button
                type="button"
                onClick={() => setSelectedZone('service-start-stop')}
                aria-pressed={selectedZone === 'service-start-stop'}
                className={`px-1.5 py-1 rounded text-[9px] font-semibold bg-[#181b22] text-slate-500 border border-[#272c38] opacity-75 whitespace-nowrap transition-shadow ${zoneRing('service-start-stop')}`}
              >
                Service Start/Stop
              </button>
            )}

            <button
              type="button"
              onClick={() => {
                setSelectedZone('mute-all-musicians');
                setMusiciansMuted((v) => !v);
              }}
              aria-pressed={musiciansMuted}
              className={`px-2 py-1 rounded text-[9px] font-extrabold tracking-tight whitespace-nowrap transition-all ${
                musiciansMuted
                  ? 'bg-fuchsia-500 text-white border border-white shadow-[0_0_10px_rgba(217,70,239,0.65)]'
                  : 'bg-fuchsia-600 hover:bg-fuchsia-500 text-white border border-fuchsia-400'
              } ${zoneRing('mute-all-musicians')}`}
            >
              Mute All Musicians!
            </button>
          </div>

          {/* Main 3-Column Mixing Surface */}
          <div
            className={`grid grid-cols-[58px_minmax(0,1fr)_96px] gap-1 ${simple ? 'h-[214px]' : 'h-[256px]'}`}
          >
            {/* Far Left: Mains / House (all) Capped IDCA Fader */}
            <div
              onClick={() => setSelectedZone('house-all')}
              className={`rounded-md bg-[#141923] border border-[#293244] p-1 flex flex-col items-center justify-between cursor-pointer transition-shadow ${zoneRing('house-all')}`}
            >
              <div className="w-full text-center leading-tight">
                <div className="text-[9px] font-mono font-bold text-cyan-300">
                  {houseDb > 0 ? `+${houseDb.toFixed(1)}` : houseDb.toFixed(1)}
                </div>
                <div className="text-[8px] font-mono uppercase text-amber-300/90">Mains</div>
              </div>

              {/* Vertical Capped Fader Track */}
              <div className="relative flex-1 w-full flex items-center justify-center my-0.5">
                <div className="flex flex-col justify-between h-full text-[7px] font-mono text-slate-500 pr-1 select-none">
                  <span>+2</span>
                  <span className="text-amber-300 font-bold">0</span>
                  <span>-10</span>
                </div>
                <div className="relative h-full w-4 flex items-center justify-center">
                  <div className="w-1 h-full rounded-full bg-[#242c3d]" />
                  <div
                    className="absolute w-5 h-3 rounded-sm bg-gradient-to-b from-slate-200 to-slate-400 border border-slate-900 shadow pointer-events-none"
                    style={{ bottom: `calc(${housePct}% - 6px)` }}
                  />
                  <input
                    type="range"
                    min={-10}
                    max={2}
                    step={0.1}
                    value={houseDb}
                    aria-label="House (all) capped IDCA fader from -10 to +2 dB"
                    onClick={(e) => e.stopPropagation()}
                    onChange={(e) => {
                      setSelectedZone('house-all');
                      setHouseDb(Number(e.target.value));
                    }}
                    className="absolute inset-0 w-full h-full opacity-0 cursor-ns-resize"
                    style={{ writingMode: 'vertical-lr', direction: 'rtl' }}
                  />
                </div>
              </div>
              <div className="w-full text-center text-[7px] font-bold bg-amber-500/20 border border-amber-400/50 text-amber-200 rounded px-0.5 py-0.5 truncate">
                House (all)
              </div>
            </div>

            {/* Center: 6 Color-Coded Channel Strips (matching live tablet photo order) */}
            <div
              onClick={() => setSelectedZone('channel-strip')}
              className={`grid grid-cols-6 gap-1 rounded-md bg-[#10141d] border border-[#222938] p-1 cursor-pointer transition-shadow ${zoneRing('channel-strip')}`}
            >
              {TABLET_STRIPS.map((strip) => {
                const isBandStrip = strip.id !== 'pastor' && strip.id !== 'pc';
                const isMuted = Boolean(mutedStrips[strip.id]) || (musiciansMuted && isBandStrip);
                return (
                  <div
                    key={strip.id}
                    className="rounded bg-[#171c27] border border-[#283042] p-0.5 flex flex-col items-center justify-between gap-0.5 min-w-0"
                  >
                    {/* 1. Color-coded Channel Label (TOP in Mixing Station photo) */}
                    <div
                      className={`w-full text-center rounded-[3px] px-0.5 py-0.5 text-[7px] font-extrabold truncate leading-tight ${strip.labelBg} ${strip.labelText}`}
                    >
                      {strip.name}
                    </div>

                    {/* 2. Solid Red MUTE button */}
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedZone('channel-strip');
                        setMutedStrips((prev) => ({ ...prev, [strip.id]: !prev[strip.id] }));
                      }}
                      aria-pressed={isMuted}
                      className={`w-full rounded-[3px] py-0.5 text-[7px] font-extrabold tracking-wide leading-none ${
                        isMuted
                          ? 'bg-red-600 text-white ring-1 ring-red-300 shadow-[0_0_6px_rgba(220,38,38,0.65)]'
                          : 'bg-red-900/75 text-red-100 border border-red-700/70'
                      }`}
                    >
                      MUTE
                    </button>

                    {/* 3. Mini Green Dyn graph stacked above PEQ curve */}
                    <div className="w-full flex flex-col gap-[1px] bg-[#0c1017] rounded px-0.5 py-[1px] border border-[#232b3b]">
                      <svg viewBox="0 0 28 12" className="w-full h-2.5" aria-hidden="true">
                        <polygon points="1,11 14,3 27,2 27,11" fill="#22c55e" fillOpacity="0.6" />
                        <polyline
                          points="1,11 14,3 27,2"
                          fill="none"
                          stroke="#4ade80"
                          strokeWidth="1.2"
                        />
                      </svg>
                      <svg viewBox="0 0 28 12" className="w-full h-2.5" aria-hidden="true">
                        <line x1="1" y1="7" x2="27" y2="7" stroke="#334155" strokeWidth="0.6" />
                        <path d={strip.eqPath} fill="none" stroke="#4ade80" strokeWidth="1.2" />
                      </svg>
                    </div>

                    {/* 4. dB Readout */}
                    <div className="text-[7px] font-mono text-slate-300 leading-none">
                      {strip.db}
                    </div>

                    {/* 5. Fader + Vertical Meter on RIGHT */}
                    <div className="flex-1 w-full flex items-stretch justify-center gap-1 py-0.5 min-h-[42px]">
                      <div className="relative w-3.5 flex items-center justify-center">
                        <div className="w-0.5 h-full bg-slate-600 rounded" />
                        <div
                          className="absolute w-3.5 h-2 rounded-[2px] bg-slate-200 border border-slate-900"
                          style={{ bottom: `calc(${strip.faderPct}% - 4px)` }}
                        />
                      </div>
                      <div className="w-1.5 rounded-sm bg-[#0b0e14] border border-[#273044] flex flex-col justify-end overflow-hidden">
                        <div
                          className="w-full transition-all"
                          style={{
                            height: isMuted ? '4%' : `${strip.meterPct}%`,
                            background:
                              'linear-gradient(to top, #16a34a 0%, #22c55e 65%, #f59e0b 100%)',
                          }}
                        />
                      </div>
                    </div>

                    {/* 6. Bottom Channel Number */}
                    <div className="text-[7px] font-mono text-slate-400 leading-none pb-[1px]">
                      {strip.chNum}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Far Right: Top Half Sunday Layers + Bottom Half 5 Solid Blue Mute Buttons */}
            <div className="flex flex-col gap-1 min-h-0">
              {/* Top Half: Sunday Layers */}
              <div
                onClick={() => setSelectedZone('layers')}
                className={`flex-1 rounded-md bg-[#141923] border border-[#293244] p-1 flex flex-col justify-between gap-0.5 cursor-pointer transition-shadow ${zoneRing('layers')}`}
              >
                {SUNDAY_LAYERS.map((layer) => {
                  const isActive = activeLayer === layer;
                  const isOwensLayer = layer === 'OWENS LAYER';
                  const isOwenExtra = layer === 'OWEN Extra';
                  return (
                    <button
                      key={layer}
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedZone('layers');
                        setActiveLayer(layer);
                      }}
                      aria-pressed={isActive}
                      className={`w-full text-left px-1.5 py-[1px] rounded text-[8px] font-semibold truncate leading-tight transition-colors ${
                        isOwensLayer
                          ? isActive
                            ? 'bg-emerald-500/25 text-emerald-200 border border-emerald-400'
                            : 'bg-[#1a222b] text-emerald-300 border border-emerald-500'
                          : isOwenExtra
                            ? isActive
                              ? 'bg-blue-500/25 text-blue-200 border border-blue-400'
                              : 'bg-[#182030] text-blue-300 border border-blue-500'
                            : isActive
                              ? 'bg-cyan-500/25 text-cyan-200 border border-cyan-400/70'
                              : 'bg-[#2a3140] text-slate-200 border border-transparent hover:border-slate-500'
                      }`}
                    >
                      {layer}
                    </button>
                  );
                })}
              </div>

              {/* Bottom Half: 5 Solid Blue VCA Buttons (lit blue = ON) */}
              <div
                onClick={() => setSelectedZone('group-mutes')}
                className={`flex-1 rounded-md bg-[#141923] border border-[#293244] p-1 grid grid-cols-1 gap-0.5 cursor-pointer transition-shadow ${zoneRing('group-mutes')}`}
              >
                {BLUE_MUTE_GROUPS.map((group) => {
                  const isOn = Boolean(activeVcas[group]);
                  return (
                    <button
                      key={group}
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedZone('group-mutes');
                        setActiveVcas((prev) => ({ ...prev, [group]: !prev[group] }));
                      }}
                      aria-pressed={isOn}
                      className={`w-full text-center px-1 py-[1px] rounded text-[8px] font-bold truncate leading-tight transition-colors ${
                        isOn
                          ? 'bg-blue-500 text-white ring-1 ring-white/80 shadow-[0_0_6px_rgba(59,130,246,0.5)]'
                          : 'bg-[#1b2434] text-slate-400 border border-[#2f3b52] hover:border-blue-500/50'
                      }`}
                    >
                      {group}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 1 Crisp Sentence Readout */}
      <div className="console-elevated rounded-lg px-3 py-2 flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
        <span className="text-xs font-mono font-bold uppercase tracking-wide text-[var(--cyan-text)] shrink-0">
          {activeInfo.label}:
        </span>
        <p className="text-sm sm:text-base text-[var(--text-primary)] leading-snug">
          {activeInfo.sentence}
        </p>
      </div>
    </div>
  );
}

/* ============================================================================
 * 2. MixingStationLayerEditorDiagram (`ms-layer-editor`)
 * ============================================================================ */

type EditorLayerId = 'owens' | 'owen-extra' | 'speakers';

interface SampleDevice {
  id: string;
  label: string;
  group: 'Input' | 'Aux' | 'Mix';
  stripeClass: string;
  chipClass: string;
}

const SAMPLE_DEVICES: readonly SampleDevice[] = [
  { id: 'voc1', label: 'Voc 1', group: 'Input', stripeClass: 'bg-cyan-400', chipClass: 'bg-cyan-400 text-slate-950' },
  { id: 'voc2', label: 'Voc 2', group: 'Input', stripeClass: 'bg-cyan-400', chipClass: 'bg-cyan-300 text-slate-950' },
  { id: 'voc3', label: 'Voc 3', group: 'Input', stripeClass: 'bg-cyan-400', chipClass: 'bg-slate-600 text-white' },
  { id: 'violin', label: 'Violin <1>', group: 'Input', stripeClass: 'bg-emerald-400', chipClass: 'bg-emerald-400 text-slate-950' },
  { id: 'acou1', label: 'Acou1<15>', group: 'Input', stripeClass: 'bg-emerald-400', chipClass: 'bg-emerald-400 text-slate-950' },
  { id: 'keysl', label: 'KeysL<7>', group: 'Input', stripeClass: 'bg-slate-200', chipClass: 'bg-slate-200 text-slate-950' },
  { id: 'bass', label: 'Bass', group: 'Input', stripeClass: 'bg-slate-400', chipClass: 'bg-slate-600 text-white' },
  { id: 'imac', label: 'iMac', group: 'Input', stripeClass: 'bg-yellow-300', chipClass: 'bg-yellow-300 text-slate-950' },
  { id: 'white-mic', label: 'White Mic', group: 'Input', stripeClass: 'bg-cyan-300', chipClass: 'bg-slate-200 text-slate-950' },
  { id: 'pastor', label: 'Pastor', group: 'Input', stripeClass: 'bg-slate-500', chipClass: 'bg-slate-600 text-white' },
  { id: 'pc', label: 'PC', group: 'Aux', stripeClass: 'bg-yellow-300', chipClass: 'bg-yellow-300 text-slate-950' },
  { id: 'st3', label: 'ST 3', group: 'Aux', stripeClass: 'bg-slate-400', chipClass: 'bg-slate-500 text-white' },
  { id: 'voc-rev', label: 'Voc Reverb', group: 'Aux', stripeClass: 'bg-slate-400', chipClass: 'bg-slate-500 text-white' },
  { id: 'sub', label: 'Sub', group: 'Mix', stripeClass: 'bg-slate-400', chipClass: 'bg-slate-500 text-white' },
  { id: 'house', label: 'HouseStereo', group: 'Mix', stripeClass: 'bg-orange-400', chipClass: 'bg-orange-400 text-slate-950' },
];

type LayerSlot =
  | { kind: 'device'; key: string; deviceId: string }
  | { kind: 'spacer'; key: string };

const LAYER_LABELS: Record<EditorLayerId, string> = {
  owens: 'OWENS LAYER',
  'owen-extra': 'OWEN Extra',
  speakers: 'Speakers',
};

const INITIAL_LAYER_SLOTS: Record<EditorLayerId, LayerSlot[]> = {
  owens: [
    { kind: 'device', key: 'voc1', deviceId: 'voc1' },
    { kind: 'device', key: 'voc2', deviceId: 'voc2' },
    { kind: 'device', key: 'acou1', deviceId: 'acou1' },
    { kind: 'device', key: 'keysl', deviceId: 'keysl' },
    { kind: 'device', key: 'violin', deviceId: 'violin' },
    { kind: 'device', key: 'bass', deviceId: 'bass' },
    { kind: 'device', key: 'pc', deviceId: 'pc' },
    { kind: 'device', key: 'pastor', deviceId: 'pastor' },
  ],
  'owen-extra': [
    { kind: 'device', key: 'voc3', deviceId: 'voc3' },
    { kind: 'device', key: 'imac', deviceId: 'imac' },
    { kind: 'spacer', key: 'sp-a1' },
    { kind: 'device', key: 'white-mic', deviceId: 'white-mic' },
  ],
  speakers: [
    { kind: 'device', key: 'pastor', deviceId: 'pastor' },
    { kind: 'spacer', key: 'sp-s1' },
    { kind: 'device', key: 'pc', deviceId: 'pc' },
    { kind: 'device', key: 'voc1', deviceId: 'voc1' },
  ],
};

export function MixingStationLayerEditorDiagram({ simple = false }: MixingStationDiagramProps) {
  const [layerId, setLayerId] = useState<EditorLayerId>('owens');
  const [layerSlots, setLayerSlots] = useState<Record<EditorLayerId, LayerSlot[]>>(
    () => ({
      owens: [...INITIAL_LAYER_SLOTS.owens],
      'owen-extra': [...INITIAL_LAYER_SLOTS['owen-extra']],
      speakers: [...INITIAL_LAYER_SLOTS.speakers],
    }),
  );
  const [selectedKey, setSelectedKey] = useState<string>('voc1');
  const [fitChannels, setFitChannels] = useState<boolean>(true);
  const [spacerCount, setSpacerCount] = useState<number>(2);

  const slots = layerSlots[layerId];
  const selectedIndex = slots.findIndex((s) => s.key === selectedKey);
  const effectiveIndex = selectedIndex >= 0 ? selectedIndex : slots.length > 0 ? 0 : -1;
  const activeSlot = effectiveIndex >= 0 ? slots[effectiveIndex] : null;

  const activeDeviceIds = useMemo(() => {
    const ids = new Set<string>();
    for (const slot of slots) {
      if (slot.kind === 'device') ids.add(slot.deviceId);
    }
    return ids;
  }, [slots]);

  const updateCurrentSlots = (updater: (current: LayerSlot[]) => LayerSlot[]) => {
    setLayerSlots((prev) => ({
      ...prev,
      [layerId]: updater(prev[layerId]),
    }));
  };

  const handleSelectLayer = (next: EditorLayerId) => {
    setLayerId(next);
    const first = layerSlots[next][0];
    setSelectedKey(first ? first.key : '');
  };

  const toggleDevice = (deviceId: string) => {
    if (activeDeviceIds.has(deviceId)) {
      updateCurrentSlots((curr) => curr.filter((s) => !(s.kind === 'device' && s.deviceId === deviceId)));
    } else {
      const nextSlot: LayerSlot = { kind: 'device', key: deviceId, deviceId };
      updateCurrentSlots((curr) => [...curr, nextSlot]);
      setSelectedKey(deviceId);
    }
  };

  const nudgeSelected = (dir: -1 | 1) => {
    if (effectiveIndex < 0) return;
    const target = effectiveIndex + dir;
    if (target < 0 || target >= slots.length) return;
    updateCurrentSlots((curr) => {
      const copy = [...curr];
      const [item] = copy.splice(effectiveIndex, 1);
      copy.splice(target, 0, item);
      return copy;
    });
  };

  const insertSpacer = () => {
    const nextKey = `sp-${spacerCount}`;
    setSpacerCount((c) => c + 1);
    const insertAt = effectiveIndex >= 0 ? effectiveIndex + 1 : slots.length;
    updateCurrentSlots((curr) => {
      const copy = [...curr];
      copy.splice(insertAt, 0, { kind: 'spacer', key: nextKey });
      return copy;
    });
    setSelectedKey(nextKey);
  };

  const removeSelectedSpacer = () => {
    if (!activeSlot || activeSlot.kind !== 'spacer') return;
    updateCurrentSlots((curr) => curr.filter((s) => s.key !== activeSlot.key));
    setSelectedKey('');
  };

  return (
    <div className={`panel-card rounded-xl ${simple ? 'p-2.5 space-y-2' : 'p-3.5 space-y-2.5'}`}>
      {/* Authentic Mixing Station Layer Setup Frame */}
      <div className="rounded-xl border border-[#2b3240] bg-[#0b1018] text-slate-100 p-2 space-y-2 shadow-inner">
        {/* Top App Bar: < Layer Setup / Overview + + undo */}
        <div className="flex items-center justify-between border-b border-[#1f2938] pb-1.5">
          <div className="flex items-center gap-1.5">
            <ChevronLeft className="w-3.5 h-3.5 text-slate-400" />
            <div className="leading-tight">
              <div className="text-[11px] font-bold text-white">Layer Setup</div>
              <div className="text-[9px] text-slate-400">Overview</div>
            </div>
          </div>

          <div className="flex flex-wrap gap-1" role="group" aria-label="Choose layer to edit">
            {(['owens', 'owen-extra', 'speakers'] as const).map((id) => (
              <button
                key={id}
                type="button"
                onClick={() => handleSelectLayer(id)}
                aria-pressed={layerId === id}
                className={`px-2 py-0.5 rounded text-[10px] font-semibold border transition-colors ${
                  layerId === id
                    ? id === 'owens'
                      ? 'bg-emerald-500/20 border-emerald-400 text-emerald-200'
                      : id === 'owen-extra'
                        ? 'bg-blue-500/20 border-blue-400 text-blue-200'
                        : 'bg-amber-500/20 border-amber-400 text-amber-200'
                    : 'bg-[#151c27] border-[#293446] text-slate-400 hover:text-slate-200'
                }`}
              >
                {LAYER_LABELS[id]}
              </button>
            ))}
          </div>
        </div>

        {/* Metadata Row matching tablet: Name / Target Mix / Color Mode */}
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[9px] text-slate-300">
          <div className="flex items-center gap-1">
            <span className="text-slate-400">Name:</span>
            <span className="px-1.5 py-0.5 rounded bg-[#e8edf5] text-slate-900 font-bold">
              {LAYER_LABELS[layerId]}
            </span>
          </div>
          <div className="flex items-center gap-1">
            <span className="text-slate-400">Target Mix:</span>
            <span className="px-1.5 py-0.5 rounded bg-[#7c94b5] text-white font-semibold">Any ▾</span>
          </div>
          <div className="flex items-center gap-1">
            <span className="text-slate-400">Color Mode:</span>
            <span className="px-1.5 py-0.5 rounded bg-[#7c94b5] text-white font-semibold">Fixed ▾</span>
            <span className="px-1.5 py-0.5 rounded bg-blue-950/70 border border-blue-500 text-blue-300 font-semibold">
              Blue Inv
            </span>
          </div>
        </div>

        {layerId === 'speakers' && (
          <div className="bg-amber-500/15 border border-amber-400/50 text-amber-200 px-2 py-1 rounded text-[11px] leading-snug">
            <span className="font-semibold">Fixed layer:</span> leave reference layers alone and edit{' '}
            <span className="font-semibold">OWENS LAYER</span> or{' '}
            <span className="font-semibold">OWEN Extra</span> week to week.
          </div>
        )}

        {/* Categorized Selector Grid: Input / Aux / Mix (matching real Layer Setup photo) */}
        <div className="space-y-1.5 max-h-[168px] overflow-y-auto pr-0.5">
          {(['Input', 'Aux', 'Mix'] as const).map((groupName) => {
            const items = SAMPLE_DEVICES.filter((d) => d.group === groupName);
            return (
              <div key={groupName} className="space-y-1">
                <div className="text-[9px] font-semibold text-slate-400">{groupName}</div>
                <div className="flex flex-wrap gap-1">
                  {items.map((dev) => {
                    const included = activeDeviceIds.has(dev.id);
                    return (
                      <button
                        key={dev.id}
                        type="button"
                        onClick={() => toggleDevice(dev.id)}
                        aria-pressed={included}
                        className={`relative overflow-hidden rounded-[3px] pl-2 pr-2 py-1 text-[10px] font-bold border transition-all min-w-[60px] text-center ${
                          included
                            ? 'bg-[#161e29] border-emerald-400 text-white shadow-[0_0_0_1px_rgba(52,211,153,0.35)]'
                            : 'bg-[#6e84a3] border-[#839aba]/60 text-white hover:bg-[#7d95b5]'
                        }`}
                      >
                        <span
                          className={`absolute left-0 top-0 bottom-0 w-1 ${dev.stripeClass}`}
                          aria-hidden="true"
                        />
                        {dev.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>

        {/* Bottom Order Strip: "Drag to change order / remove." + "X of 40" */}
        <div className="border-t border-[#1f2938] pt-1.5 space-y-1">
          <div className="text-center leading-tight">
            <div className="text-[9px] text-slate-300 font-medium">
              Drag to change order / remove.
            </div>
            <div className="text-[9px] font-mono text-slate-400">{slots.length} of 40</div>
          </div>

          <div className="rounded bg-[#070a0f] border border-[#1d2635] p-1.5 overflow-x-auto">
            {slots.length === 0 ? (
              <div className="h-[40px] flex items-center justify-center text-[11px] text-slate-400">
                Tap any tile above to add it to this layer.
              </div>
            ) : (
              <div className={`flex gap-1 ${fitChannels ? 'w-full' : 'w-max'}`}>
                {slots.map((slot, idx) => {
                  const isSelected = idx === effectiveIndex;
                  if (slot.kind === 'spacer') {
                    return (
                      <button
                        key={slot.key}
                        type="button"
                        onClick={() => setSelectedKey(slot.key)}
                        aria-pressed={isSelected}
                        className={`${
                          fitChannels ? 'flex-[0.6] min-w-[34px]' : 'w-10 shrink-0'
                        } rounded border border-dashed py-1.5 flex flex-col items-center justify-center text-[8px] font-mono transition-all ${
                          isSelected
                            ? 'border-cyan-400 bg-cyan-500/20 text-cyan-200 ring-1 ring-cyan-400'
                            : 'border-slate-600 bg-[#121620] text-slate-500 hover:border-slate-400'
                        }`}
                      >
                        <span>GAP</span>
                      </button>
                    );
                  }

                  const dev = SAMPLE_DEVICES.find((d) => d.id === slot.deviceId);
                  if (!dev) return null;

                  return (
                    <button
                      key={slot.key}
                      type="button"
                      onClick={() => setSelectedKey(slot.key)}
                      aria-pressed={isSelected}
                      className={`${
                        fitChannels ? 'flex-1 min-w-[48px]' : 'w-[64px] shrink-0'
                      } rounded-[3px] px-1 py-1 text-center leading-tight transition-all border ${dev.chipClass} ${
                        isSelected
                          ? 'border-white ring-2 ring-cyan-400/80'
                          : 'border-black/25 hover:brightness-110'
                      }`}
                    >
                      <div className="text-[9px] font-extrabold truncate">{dev.label}</div>
                      <div className="text-[8px] font-mono opacity-85">Any</div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Action Controls Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => nudgeSelected(-1)}
            disabled={effectiveIndex <= 0}
            aria-label="Move selected strip left"
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-semibold console-elevated text-[var(--text-primary)] disabled:opacity-40"
          >
            <ChevronLeft className="w-3.5 h-3.5" /> Move Left
          </button>
          <button
            type="button"
            onClick={() => nudgeSelected(1)}
            disabled={effectiveIndex < 0 || effectiveIndex >= slots.length - 1}
            aria-label="Move selected strip right"
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-semibold console-elevated text-[var(--text-primary)] disabled:opacity-40"
          >
            Move Right <ChevronRight className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={insertSpacer}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-semibold badge-cyan"
          >
            <Plus className="w-3.5 h-3.5" /> Spacer
          </button>
          {activeSlot?.kind === 'spacer' && (
            <button
              type="button"
              onClick={removeSelectedSpacer}
              className="inline-flex items-center gap-1 px-2 py-1 rounded-md text-xs font-semibold badge-rose"
            >
              <Trash2 className="w-3.5 h-3.5" /> Remove Gap
            </button>
          )}
        </div>

        <button
          type="button"
          onClick={() => setFitChannels((v) => !v)}
          aria-pressed={fitChannels}
          className={`px-2.5 py-1 rounded-md text-xs font-semibold border transition-colors ${
            fitChannels
              ? 'bg-[var(--emerald-bg)] border-[var(--emerald-border)] text-[var(--emerald-text)]'
              : 'bg-[var(--bg-elevated)] border-[var(--border-subtle)] text-[var(--text-secondary)]'
          }`}
        >
          Fit Channels: {fitChannels ? 'ON' : 'OFF'}
        </button>
      </div>

      {/* 1-Line Real Gesture Reminder */}
      <p className="text-sm text-[var(--text-secondary)] leading-snug">
        Dark tile with green border = on this layer. Drag bottom tiles to reorder or remove.
      </p>
    </div>
  );
}

/* ============================================================================
 * 3. MixingStationDcaDiagram (`ms-dca-idca-map`)
 * ============================================================================ */

type DcaModeId = 'sq5-dca' | 'ms-idca' | 'mute-groups';

const DCA_MODE_COPY: Record<DcaModeId, { title: string; badge: string; sentence: string }> = {
  'sq5-dca': {
    title: 'SQ-5 DCA',
    badge: 'Console-wide',
    sentence:
      'SQ-5 DCAs live on the console itself — tap DCA Spill to fan out member channels without hunting for another layer.',
  },
  'ms-idca': {
    title: 'MS IDCA',
    badge: 'App-only',
    sentence:
      'IDCAs live only inside Mixing Station, cap how loud volunteers can push Mains, and can ignore channels pulled down to −∞.',
  },
  'mute-groups': {
    title: 'VCAs & Mute Groups',
    badge: 'Lit blue = ON',
    sentence:
      'On the five right-side blue VCA keys, lit blue means ON and dim means muted. Two-finger double-tap pulls up Mute Groups anywhere.',
  },
};

const IDCA_SAMPLE_CHANNELS: readonly {
  name: string;
  base: number | null;
  chip: string;
}[] = [
  { name: 'Voc 1', base: 0, chip: 'bg-cyan-400 text-slate-950' },
  { name: 'Acout1', base: -4, chip: 'bg-emerald-400 text-slate-950' },
  { name: 'PC', base: null, chip: 'bg-yellow-300 text-slate-950' },
];

export function MixingStationDcaDiagram({ simple = false }: MixingStationDiagramProps) {
  const [mode, setMode] = useState<DcaModeId>('sq5-dca');

  // SQ-5 DCA state
  const [spilled, setSpilled] = useState<boolean>(true);
  const [dcaLevel, setDcaLevel] = useState<number>(0);

  // MS IDCA state
  const [idcaLevel, setIdcaLevel] = useState<number>(0);
  const [ignoreNegInf, setIgnoreNegInf] = useState<boolean>(true);

  // Blue VCA buttons state (true = ON / lit blue)
  const [quickOverlayOpen, setQuickOverlayOpen] = useState<boolean>(false);
  const [vcaActive, setVcaActive] = useState<Record<string, boolean>>({
    Vocals: true,
    Band: true,
    Drums: true,
    Computers: true,
    'Pastor/Etc': true,
  });

  const info = DCA_MODE_COPY[mode];

  return (
    <div className={`panel-card rounded-xl ${simple ? 'p-3 space-y-2.5' : 'p-4 space-y-3.5'}`}>
      {/* 3 Clean Toggle Buttons */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="DCA and Mute Group modes">
          {(['sq5-dca', 'ms-idca', 'mute-groups'] as const).map((id) => {
            const active = mode === id;
            return (
              <button
                key={id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setMode(id)}
                className={`px-3 py-1.5 rounded-lg text-xs sm:text-sm font-bold border transition-colors ${
                  active
                    ? 'bg-[var(--cyan-bg)] border-[var(--accent-cyan)] text-[var(--cyan-text)]'
                    : 'bg-[var(--bg-elevated)] border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                {DCA_MODE_COPY[id].title}
              </button>
            );
          })}
        </div>
        <span className="badge-slate px-2 py-0.5 rounded text-[11px] font-mono font-semibold">
          {info.badge}
        </span>
      </div>

      {/* Mode Visual Panel */}
      <div className="rounded-lg border border-[#2a3140] bg-[#0b0e14] text-slate-100 p-3">
        {mode === 'sq5-dca' && (
          <div className="flex flex-wrap items-center gap-3">
            <div className="w-36 rounded-lg bg-[#161c28] border border-cyan-400/60 p-2.5 space-y-2 shrink-0">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold text-cyan-300">DCA 1 · Vocals</span>
                <span className="text-[10px] font-mono text-slate-300">
                  {dcaLevel > 0 ? `+${dcaLevel}` : dcaLevel} dB
                </span>
              </div>
              <input
                type="range"
                min={-15}
                max={6}
                step={1}
                value={dcaLevel}
                aria-label="DCA 1 Vocals level"
                onChange={(e) => setDcaLevel(Number(e.target.value))}
                className="w-full accent-cyan-500"
              />
              <button
                type="button"
                onClick={() => setSpilled((v) => !v)}
                aria-pressed={spilled}
                className={`w-full py-1 rounded text-xs font-bold transition-colors ${
                  spilled
                    ? 'bg-cyan-500 text-slate-950'
                    : 'bg-[#232b3d] text-cyan-200 border border-cyan-500/40'
                }`}
              >
                {spilled ? 'Close DCA Spill' : 'Tap DCA Spill →'}
              </button>
            </div>

            <div className="flex-1 min-w-[200px]">
              {spilled ? (
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { name: 'Voc 1', base: 0 },
                    { name: 'Voc 2', base: -2 },
                    { name: 'Voc 3', base: -4 },
                  ].map((ch) => {
                    const effective = ch.base + dcaLevel;
                    return (
                      <div
                        key={ch.name}
                        className="rounded-md bg-[#161c27] border border-cyan-500/35 p-2 text-center space-y-1"
                      >
                        <div className="text-[10px] font-extrabold bg-cyan-400 text-slate-950 rounded py-0.5">
                          {ch.name}
                        </div>
                        <div className="text-xs font-mono text-slate-200">
                          {effective > 0 ? `+${effective}` : effective} dB
                        </div>
                        <div className="text-[9px] font-mono text-cyan-300/80">Synced to SQ-5</div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="rounded-md border border-dashed border-slate-700 p-4 text-center text-xs text-slate-400">
                  Tap <strong className="text-cyan-300">DCA Spill</strong> to open Voc 1, Voc 2, and
                  Voc 3 right beside this DCA.
                </div>
              )}
            </div>
          </div>
        )}

        {mode === 'ms-idca' && (
          <div className="flex flex-wrap items-center gap-3">
            <div className="w-48 rounded-lg bg-[#161c28] border border-amber-400/60 p-2.5 space-y-2 shrink-0">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold text-amber-200">House (all) IDCA</span>
                <span className="text-[11px] font-mono font-bold text-cyan-300">
                  {idcaLevel > 0 ? `+${idcaLevel.toFixed(1)}` : idcaLevel.toFixed(1)} dB
                </span>
              </div>
              <input
                type="range"
                min={-10}
                max={2}
                step={0.5}
                value={idcaLevel}
                aria-label="House (all) IDCA capped slider from -10 to +2 dB"
                onChange={(e) => setIdcaLevel(Number(e.target.value))}
                className="w-full accent-amber-500"
              />
              <div className="flex items-center justify-between text-[10px] font-mono text-slate-400">
                <span>−10 dB</span>
                <span className="text-amber-300">CAP +2 dB</span>
              </div>
              <button
                type="button"
                onClick={() => setIgnoreNegInf((v) => !v)}
                aria-pressed={ignoreNegInf}
                className={`w-full py-1 rounded text-xs font-bold border transition-colors ${
                  ignoreNegInf
                    ? 'bg-emerald-500/20 border-emerald-400 text-emerald-200'
                    : 'bg-rose-500/20 border-rose-400 text-rose-200'
                }`}
              >
                Ignore −∞: {ignoreNegInf ? 'ON' : 'OFF'}
              </button>
            </div>

            <div className="flex-1 min-w-[200px] grid grid-cols-3 gap-2">
              {IDCA_SAMPLE_CHANNELS.map((ch) => {
                const isInf = ch.base === null;
                const staysOff = isInf && ignoreNegInf;
                const display =
                  ch.base === null
                    ? ignoreNegInf
                      ? '−∞ (stays off)'
                      : `${(idcaLevel - 6).toFixed(1)} dB!`
                    : `${ch.base + idcaLevel > 0 ? '+' : ''}${(ch.base + idcaLevel).toFixed(1)} dB`;
                return (
                  <div
                    key={ch.name}
                    className={`rounded-md bg-[#161c27] border p-2 text-center space-y-1 ${
                      isInf && !ignoreNegInf ? 'border-rose-400/70' : 'border-[#2a3345]'
                    }`}
                  >
                    <div className={`text-[10px] font-extrabold rounded py-0.5 ${ch.chip}`}>
                      {ch.name}
                    </div>
                    <div
                      className={`text-xs font-mono font-bold ${
                        isInf && !ignoreNegInf ? 'text-rose-300' : 'text-slate-100'
                      }`}
                    >
                      {display}
                    </div>
                    <div className="text-[9px] text-slate-400">
                      {isInf ? (staysOff ? 'Safe at −∞' : 'Pulled up!') : 'Follows IDCA'}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {mode === 'mute-groups' && (
          <div className="space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => setQuickOverlayOpen((v) => !v)}
                aria-pressed={quickOverlayOpen}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-bold border transition-colors ${
                  quickOverlayOpen
                    ? 'bg-cyan-500 text-slate-950 border-cyan-300'
                    : 'bg-[#1a2230] text-cyan-200 border-cyan-500/40 hover:border-cyan-400'
                }`}
              >
                <Hand className="w-3.5 h-3.5" />
                Two-finger double-tap {quickOverlayOpen ? '(Quick Mutes Open)' : 'Preview'}
              </button>
              <span className="text-[11px] font-mono text-slate-400">
                Tap any VCA key — lit blue means ON
              </span>
            </div>

            <div
              className={`grid grid-cols-2 sm:grid-cols-5 gap-2 p-2 rounded-lg border transition-colors ${
                quickOverlayOpen
                  ? 'bg-blue-950/35 border-cyan-400/70'
                  : 'bg-[#121722] border-[#252d3e]'
              }`}
            >
              {BLUE_MUTE_GROUPS.map((group) => {
                const isOn = Boolean(vcaActive[group]);
                return (
                  <button
                    key={group}
                    type="button"
                    onClick={() =>
                      setVcaActive((prev) => ({ ...prev, [group]: !prev[group] }))
                    }
                    aria-pressed={isOn}
                    className={`rounded-md py-2 px-2 text-xs font-extrabold transition-all ${
                      isOn
                        ? 'bg-blue-500 text-white ring-2 ring-white/80 shadow-[0_0_10px_rgba(59,130,246,0.55)]'
                        : 'bg-[#1b2434] hover:bg-[#232f44] text-slate-400 border border-[#2f3b52]'
                    }`}
                  >
                    <div>{group}</div>
                    <div className="text-[9px] font-mono font-normal opacity-90 mt-0.5">
                      {isOn ? 'ON' : 'MUTED'}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* 1 Crisp Sentence */}
      <p className="text-sm sm:text-base text-[var(--text-primary)] leading-snug">{info.sentence}</p>
    </div>
  );
}

/* ============================================================================
 * 4. MixingStationChannelDiagram (`ms-channel-view`)
 * ============================================================================ */

type ChannelTabId = 'gate' | 'eq-rta' | 'comp' | 'sends';

interface ChannelTabMeta {
  label: string;
  caption: string;
  sq5Mapping: string;
}

const CHANNEL_TABS = {
  gate: {
    label: 'Gate',
    caption:
      'Silences quiet stage bleed below the threshold while letting voices or drums open cleanly.',
    sq5Mapping: 'SQ-5: Select channel → Processing > Gate (or upper-left Gate Thres / In knobs)',
  },
  'eq-rta': {
    label: 'EQ + RTA',
    caption:
      'RTA (Real-Time Analyzer) draws live bars behind the EQ so you can see which pitches are loudest or ringing.',
    sq5Mapping: 'SQ-5: Select channel → Processing > PEQ + Touch & Turn (or upper-right EQ knobs)',
  },
  comp: {
    label: 'Comp',
    caption:
      'Gently turns down sudden loud peaks above the threshold so speech and vocals stay steady.',
    sq5Mapping: 'SQ-5: Select channel → Processing > Comp (or upper-left Comp Thres knob)',
  },
  sends: {
    label: 'Sends',
    caption:
      'Adjusts how much of this channel feeds Sub, Monitors, HouseStereo, and FX without moving LR.',
    sq5Mapping: 'SQ-5: Select channel → Routing > Mix Sends (or press Aux Mix key + move fader)',
  },
} satisfies Record<ChannelTabId, ChannelTabMeta>;

const RTA_BARS: readonly { freq: number; basePct: number }[] = [
  { freq: 40, basePct: 18 },
  { freq: 63, basePct: 26 },
  { freq: 100, basePct: 38 },
  { freq: 160, basePct: 48 },
  { freq: 250, basePct: 54 },
  { freq: 320, basePct: 86 },
  { freq: 400, basePct: 52 },
  { freq: 630, basePct: 44 },
  { freq: 1000, basePct: 46 },
  { freq: 1600, basePct: 50 },
  { freq: 2500, basePct: 90 },
  { freq: 3150, basePct: 54 },
  { freq: 5000, basePct: 42 },
  { freq: 8000, basePct: 36 },
  { freq: 12000, basePct: 24 },
];

export function MixingStationChannelDiagram({ simple = false }: MixingStationDiagramProps) {
  const [tab, setTab] = useState<ChannelTabId>('eq-rta');
  const [showRta, setShowRta] = useState<boolean>(true);
  const [ringTarget, setRingTarget] = useState<'320' | '2500'>('2500');
  const [notchCut, setNotchCut] = useState<boolean>(true);
  const [gateThres, setGateThres] = useState<number>(-42);
  const [compThres, setCompThres] = useState<number>(-16);
  const [sends, setSends] = useState<Record<string, number>>({
    Sub: -12,
    Monitors: -4,
    HouseStereo: 0,
    'FX 1': -10,
  });

  const activeMeta = CHANNEL_TABS[tab];

  // Build EQ SVG path
  const eqPath = useMemo(() => {
    const w = 440;
    const h = 128;
    const padL = 24;
    const padR = 12;
    const padT = 12;
    const padB = 20;
    const plotW = w - padL - padR;
    const plotH = h - padT - padB;
    const minLog = Math.log10(30);
    const maxLog = Math.log10(16000);
    const toX = (f: number) => padL + ((Math.log10(f) - minLog) / (maxLog - minLog)) * plotW;
    const toY = (db: number) => padT + ((12 - db) / 24) * plotH;

    const centerHz = ringTarget === '320' ? 320 : 2500;
    const cutDb = notchCut ? -6.5 : 0;
    const pts: string[] = [];
    for (let i = 0; i <= 80; i++) {
      const f = Math.pow(10, minLog + (i / 80) * (maxLog - minLog));
      let db = 0;
      // Gentle HPF at 100 Hz
      const hpfRatio = 100 / f;
      db -= Math.min(11, 10 * Math.log10(1 + Math.pow(hpfRatio, 4)));
      // Active notch cut on the ringing pitch
      const oct = Math.log2(f / centerHz);
      db += cutDb * Math.exp(-(oct * oct) / (2 * 0.22 * 0.22));
      const clamped = Math.max(-11.5, Math.min(11.5, db));
      pts.push(`${i === 0 ? 'M' : 'L'}${toX(f).toFixed(1)},${toY(clamped).toFixed(1)}`);
    }
    return {
      d: pts.join(' '),
      notchX: toX(centerHz),
      notchY: toY(cutDb),
      toX,
    };
  }, [ringTarget, notchCut]);

  const compGainReduction = Math.max(0, ((-6 - compThres) * 0.65));

  return (
    <div className={`panel-card rounded-xl ${simple ? 'p-3 space-y-2.5' : 'p-4 space-y-3'}`}>
      {/* Channel View Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="Mixing Station channel view tabs">
          {(['gate', 'eq-rta', 'comp', 'sends'] as const).map((id) => (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={tab === id}
              onClick={() => setTab(id)}
              className={`px-3 py-1 rounded-md text-xs sm:text-sm font-bold border transition-colors ${
                tab === id
                  ? 'bg-[var(--cyan-bg)] border-[var(--accent-cyan)] text-[var(--cyan-text)]'
                  : 'bg-[var(--bg-elevated)] border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              {CHANNEL_TABS[id].label}
            </button>
          ))}
        </div>

        {tab === 'eq-rta' && (
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setShowRta((v) => !v)}
              aria-pressed={showRta}
              className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-bold border transition-colors ${
                showRta
                  ? 'bg-[var(--emerald-bg)] border-[var(--emerald-border)] text-[var(--emerald-text)]'
                  : 'bg-[var(--bg-elevated)] border-[var(--border-subtle)] text-[var(--text-secondary)]'
              }`}
            >
              <Activity className="w-3.5 h-3.5" />
              Show RTA: {showRta ? 'ON' : 'OFF'}
            </button>
          </div>
        )}
      </div>

      {/* Dark Channel Screen */}
      <div className="rounded-lg border border-[#2a3140] bg-[#0b0e14] text-slate-100 p-2.5">
        {tab === 'eq-rta' && (
          <div className="space-y-2">
            <svg
              viewBox="0 0 440 128"
              className={`w-full ${simple ? 'h-[124px]' : 'h-[156px]'}`}
              role="img"
              aria-label="Mixing Station EQ curve with optional live RTA bars"
            >
              {/* Grid lines */}
              {[12, 39, 66, 93, 108].map((y, idx) => (
                <line
                  key={y}
                  x1="24"
                  y1={y}
                  x2="428"
                  y2={y}
                  stroke={idx === 2 ? '#475569' : '#1e2636'}
                  strokeDasharray={idx === 2 ? undefined : '3 3'}
                />
              ))}

              {/* RTA Live Vertical Bars */}
              {showRta &&
                RTA_BARS.map((bar) => {
                  const x = eqPath.toX(bar.freq);
                  const isPeak =
                    (ringTarget === '320' && bar.freq === 320) ||
                    (ringTarget === '2500' && bar.freq === 2500);
                  const rawPct = isPeak ? (notchCut ? 52 : 94) : bar.basePct * 0.72;
                  const barH = (rawPct / 100) * 92;
                  return (
                    <rect
                      key={bar.freq}
                      x={x - 6}
                      y={108 - barH}
                      width={12}
                      height={barH}
                      rx={1.5}
                      fill={isPeak ? (notchCut ? '#f59e0b' : '#ef4444') : '#22c55e'}
                      opacity={isPeak ? 0.65 : 0.28}
                    />
                  );
                })}

              {/* EQ Curve */}
              <path d={eqPath.d} fill="none" stroke="#4ade80" strokeWidth="2.4" />
              <circle
                cx={eqPath.notchX}
                cy={eqPath.notchY}
                r="4.5"
                fill={notchCut ? '#38bdf8' : '#f59e0b'}
                stroke="#0b0e14"
                strokeWidth="1.5"
              />

              {/* Peak Callout */}
              {showRta && (
                <text
                  x={eqPath.notchX}
                  y="21"
                  textAnchor="middle"
                  fontSize="9"
                  fontFamily="monospace"
                  fill={notchCut ? '#7dd3fc' : '#fca5a5'}
                >
                  {ringTarget === '320' ? '320 Hz' : '2.5 kHz'}{' '}
                  {notchCut ? 'tamed' : 'ringing!'}
                </text>
              )}

              {/* Frequency axis labels */}
              {[
                { f: 63, t: '63' },
                { f: 160, t: '160' },
                { f: 320, t: '320' },
                { f: 1000, t: '1k' },
                { f: 2500, t: '2.5k' },
                { f: 8000, t: '8k' },
              ].map((tick) => (
                <text
                  key={tick.f}
                  x={eqPath.toX(tick.f)}
                  y="122"
                  textAnchor="middle"
                  fontSize="8.5"
                  fontFamily="monospace"
                  fill="#94a3b8"
                >
                  {tick.t}
                </text>
              ))}
            </svg>

            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <div className="flex items-center gap-1.5">
                <span className="text-slate-400">Ringing spot:</span>
                {(['320', '2500'] as const).map((hz) => (
                  <button
                    key={hz}
                    type="button"
                    onClick={() => setRingTarget(hz)}
                    aria-pressed={ringTarget === hz}
                    className={`px-2 py-0.5 rounded font-mono text-[11px] font-bold border ${
                      ringTarget === hz
                        ? 'bg-amber-500/20 border-amber-400 text-amber-200'
                        : 'bg-[#161c27] border-[#2c3547] text-slate-300'
                    }`}
                  >
                    {hz === '320' ? '320 Hz Mud' : '2.5 kHz Ring'}
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={() => setNotchCut((v) => !v)}
                aria-pressed={notchCut}
                className={`px-2.5 py-0.5 rounded font-mono text-[11px] font-bold border ${
                  notchCut
                    ? 'bg-cyan-500/20 border-cyan-400 text-cyan-200'
                    : 'bg-[#161c27] border-[#2c3547] text-slate-300'
                }`}
              >
                {notchCut ? 'EQ Cut: −6.5 dB' : 'EQ Cut: Flat'}
              </button>
            </div>
          </div>
        )}

        {tab === 'gate' && (
          <div className="grid grid-cols-1 sm:grid-cols-[1fr_200px] gap-3 items-center">
            <svg viewBox="0 0 260 110" className="w-full h-[112px]" role="img" aria-label="Noise gate threshold curve">
              <line x1="20" y1="95" x2="245" y2="95" stroke="#334155" />
              <line x1="20" y1="12" x2="20" y2="95" stroke="#334155" />
              <line x1="20" y1="95" x2="240" y2="15" stroke="#475569" strokeDasharray="3 3" />
              {(() => {
                const ratio = (gateThres + 60) / 50;
                const tx = 20 + ratio * 210;
                const ty = 95 - ratio * 78;
                return (
                  <>
                    <line x1={tx} y1="12" x2={tx} y2="95" stroke="#f59e0b" strokeDasharray="3 3" />
                    <polyline
                      points={`20,95 ${tx - 6},95 ${tx},${ty} 240,15`}
                      fill="none"
                      stroke="#4ade80"
                      strokeWidth="2.4"
                    />
                    <circle cx={tx} cy={ty} r="4" fill="#f59e0b" />
                  </>
                );
              })()}
              <text x="26" y="88" fontSize="9" fill="#94a3b8" fontFamily="monospace">
                Bleed closed
              </text>
              <text x="172" y="26" fontSize="9" fill="#86efac" fontFamily="monospace">
                Signal open
              </text>
            </svg>
            <div className="space-y-2 bg-[#141a24] border border-[#283144] rounded-lg p-2.5">
              <div className="flex justify-between text-xs font-mono">
                <span className="text-slate-300">Threshold</span>
                <span className="text-amber-300 font-bold">{gateThres} dB</span>
              </div>
              <input
                type="range"
                min={-60}
                max={-10}
                step={2}
                value={gateThres}
                aria-label="Gate threshold in dB"
                onChange={(e) => setGateThres(Number(e.target.value))}
                className="w-full accent-amber-500"
              />
              <div className="text-[11px] text-slate-400">
                Keep gentle on Pastor/Vocals so soft words never cut off.
              </div>
            </div>
          </div>
        )}

        {tab === 'comp' && (
          <div className="grid grid-cols-1 sm:grid-cols-[1fr_200px] gap-3 items-center">
            <svg viewBox="0 0 260 110" className="w-full h-[112px]" role="img" aria-label="Compressor transfer curve">
              <line x1="20" y1="95" x2="245" y2="95" stroke="#334155" />
              <line x1="20" y1="12" x2="20" y2="95" stroke="#334155" />
              <line x1="20" y1="95" x2="240" y2="15" stroke="#475569" strokeDasharray="3 3" />
              {(() => {
                const ratio = (compThres + 36) / 36;
                const tx = 20 + ratio * 210;
                const ty = 95 - ratio * 78;
                const endY = ty - (240 - tx) * 0.12;
                return (
                  <>
                    <line x1={tx} y1="12" x2={tx} y2="95" stroke="#38bdf8" strokeDasharray="3 3" />
                    <polyline
                      points={`20,95 ${tx},${ty} 240,${endY.toFixed(1)}`}
                      fill="none"
                      stroke="#38bdf8"
                      strokeWidth="2.4"
                    />
                    <circle cx={tx} cy={ty} r="4" fill="#f59e0b" />
                  </>
                );
              })()}
            </svg>
            <div className="space-y-2 bg-[#141a24] border border-[#283144] rounded-lg p-2.5">
              <div className="flex justify-between text-xs font-mono">
                <span className="text-slate-300">Threshold</span>
                <span className="text-cyan-300 font-bold">{compThres} dB</span>
              </div>
              <input
                type="range"
                min={-30}
                max={-4}
                step={1}
                value={compThres}
                aria-label="Compressor threshold in dB"
                onChange={(e) => setCompThres(Number(e.target.value))}
                className="w-full accent-cyan-500"
              />
              <div className="flex items-center justify-between text-xs font-mono">
                <span className="text-slate-400">Gain Red.</span>
                <span className="text-amber-300 font-bold">−{compGainReduction.toFixed(1)} dB</span>
              </div>
            </div>
          </div>
        )}

        {tab === 'sends' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {(
              [
                { name: 'Sub', tap: 'Post' },
                { name: 'Monitors', tap: 'Pre' },
                { name: 'HouseStereo', tap: 'Post' },
                { name: 'FX 1', tap: 'Post' },
              ] as const
            ).map((item) => {
              const val = sends[item.name] ?? -10;
              return (
                <div
                  key={item.name}
                  className="rounded-md bg-[#151b26] border border-[#283244] px-2.5 py-2 space-y-1"
                >
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-slate-100">{item.name}</span>
                    <div className="flex items-center gap-1.5">
                      <span
                        className={`px-1.5 py-0.2 rounded text-[10px] font-mono ${
                          item.tap === 'Pre'
                            ? 'bg-emerald-500/20 text-emerald-300'
                            : 'bg-amber-500/20 text-amber-200'
                        }`}
                      >
                        {item.tap}
                      </span>
                      <span className="font-mono text-cyan-300">
                        {val > 0 ? `+${val}` : val} dB
                      </span>
                    </div>
                  </div>
                  <input
                    type="range"
                    min={-30}
                    max={5}
                    step={1}
                    value={val}
                    aria-label={`${item.name} send level`}
                    onChange={(e) =>
                      setSends((prev) => ({ ...prev, [item.name]: Number(e.target.value) }))
                    }
                    className="w-full accent-cyan-500"
                  />
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Plain-English Caption + Physical SQ-5 Mapping */}
      <div className="space-y-1.5">
        <p className="text-sm sm:text-base text-[var(--text-primary)] leading-snug">
          {activeMeta.caption}
        </p>
        <div className="console-elevated rounded-md px-3 py-1.5 flex items-center gap-2 text-xs font-mono text-[var(--cyan-text)]">
          <Sliders className="w-3.5 h-3.5 shrink-0" />
          <span>{activeMeta.sq5Mapping}</span>
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
 * 5. MixingStationConnectDiagram (`ms-sq5-connect`)
 * ============================================================================ */

type ConnectNodeId = 'sq5' | 'wifi' | 'tablet';

const CONNECT_NODES: readonly {
  id: ConnectNodeId;
  title: string;
  subtitle: string;
  sentence: string;
}[] = [
  {
    id: 'sq5',
    title: 'SQ-5',
    subtitle: 'Setup > Network Setup',
    sentence:
      'Plug the SQ-5 Network port into the booth router and note its IP address on Setup > Network Setup.',
  },
  {
    id: 'wifi',
    title: 'Booth Wi-Fi',
    subtitle: 'Dedicated 5 GHz SSID',
    sentence:
      'Connect tablets only to the private booth Wi-Fi on the same subnet — never church guest Wi-Fi.',
  },
  {
    id: 'tablet',
    title: 'Mixing Station',
    subtitle: 'FoH · 2-tablet cap',
    sentence:
      'SQ-5 allows at most 2 FoH control tablets at once — disconnect spare tablets before handing off.',
  },
];

const MIGRATION_STEPS: readonly {
  id: string;
  title: string;
  detail: string;
}[] = [
  {
    id: 'offsets',
    title: '1. Remap channel offsets',
    detail: 'Match old Si Impact channel numbers to the new SQ-5 input sockets before trusting any strip.',
  },
  {
    id: 'dcas',
    title: '2. Swap VCAs to SQ-5 DCAs',
    detail: 'Replace old Si Impact VCA links with SQ-5 DCA groups so faders stay synced with the desk.',
  },
  {
    id: 'idca',
    title: '3. Rebuild House (all) IDCA',
    detail: 'Recreate the capped −10 to +2 dB House (all) IDCA so the sanctuary ceiling still protects the room.',
  },
  {
    id: 'regain',
    title: '4. Check Re-Gain resets on reconnect',
    detail: 'Confirm Re-Gain and preamp trims did not jump after disconnecting and reconnecting the tablet.',
  },
];

export function MixingStationConnectDiagram({ simple = false }: MixingStationDiagramProps) {
  const [selectedNode, setSelectedNode] = useState<ConnectNodeId>('tablet');
  const [checkedSteps, setCheckedSteps] = useState<Record<string, boolean>>({});

  const activeNode = CONNECT_NODES.find((n) => n.id === selectedNode) ?? CONNECT_NODES[0];
  const doneCount = MIGRATION_STEPS.filter((s) => checkedSteps[s.id]).length;

  const toggleStep = (id: string) => {
    setCheckedSteps((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <div className={`panel-card rounded-xl ${simple ? 'p-3 space-y-2.5' : 'p-4 space-y-3.5'}`}>
      {/* 3-Node Connection Chain */}
      <div className="space-y-2">
        <div className="grid grid-cols-1 sm:grid-cols-[1fr_auto_1fr_auto_1fr] items-center gap-2">
          {CONNECT_NODES.map((node, idx) => {
            const isSelected = node.id === selectedNode;
            return (
              <div key={node.id} className="contents">
                <button
                  type="button"
                  onClick={() => setSelectedNode(node.id)}
                  aria-pressed={isSelected}
                  className={`rounded-lg px-3 py-2 text-left border transition-all flex items-center gap-2.5 ${
                    isSelected
                      ? 'bg-[var(--cyan-bg)] border-[var(--accent-cyan)] ring-1 ring-[var(--accent-cyan)]'
                      : 'bg-[var(--bg-elevated)] border-[var(--border-subtle)] hover:border-[var(--accent-cyan)]/50'
                  }`}
                >
                  {node.id === 'sq5' && <Radio className="w-4 h-4 text-[var(--accent-cyan)] shrink-0" />}
                  {node.id === 'wifi' && <Wifi className="w-4 h-4 text-[var(--accent-cyan)] shrink-0" />}
                  {node.id === 'tablet' && <Tablet className="w-4 h-4 text-[var(--accent-cyan)] shrink-0" />}
                  <div className="min-w-0">
                    <div className="text-xs font-bold text-[var(--text-primary)] truncate">
                      {node.title}
                    </div>
                    <div className="text-[11px] font-mono text-[var(--text-secondary)] truncate">
                      {node.subtitle}
                    </div>
                  </div>
                </button>
                {idx < CONNECT_NODES.length - 1 && (
                  <ArrowRight
                    className="w-4 h-4 text-[var(--text-muted)] hidden sm:block shrink-0"
                    aria-hidden="true"
                  />
                )}
              </div>
            );
          })}
        </div>

        <p className="text-sm text-[var(--text-primary)] leading-snug px-1">
          {activeNode.sentence}
        </p>
      </div>

      {/* Interactive 4-Step Si Impact → SQ-5 .msz Migration Checklist */}
      <div className="console-elevated rounded-lg p-2.5 sm:p-3 space-y-2">
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-mono font-bold uppercase tracking-wider text-[var(--cyan-text)]">
            Si Impact → SQ-5 (.msz) Checklist
          </span>
          <span className="text-xs font-mono text-[var(--text-secondary)]">
            {doneCount}/{MIGRATION_STEPS.length} checked
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
          {MIGRATION_STEPS.map((step) => {
            const checked = Boolean(checkedSteps[step.id]);
            return (
              <button
                key={step.id}
                type="button"
                onClick={() => toggleStep(step.id)}
                aria-pressed={checked}
                className={`rounded-md ${simple ? 'p-1.5' : 'p-2'} text-left border transition-colors flex items-start gap-2 ${
                  checked
                    ? 'bg-[var(--emerald-bg)] border-[var(--emerald-border)]'
                    : 'bg-[var(--bg-surface)] border-[var(--border-subtle)] hover:border-[var(--accent-cyan)]/50'
                }`}
              >
                {checked ? (
                  <CheckCircle2 className="w-4 h-4 text-[var(--accent-emerald)] shrink-0 mt-0.5" />
                ) : (
                  <Circle className="w-4 h-4 text-[var(--text-muted)] shrink-0 mt-0.5" />
                )}
                <div className="min-w-0">
                  <div
                    className={`text-xs font-bold leading-snug ${
                      checked ? 'text-[var(--emerald-text)]' : 'text-[var(--text-primary)]'
                    }`}
                  >
                    {step.title}
                  </div>
                  <div className="text-xs text-[var(--text-secondary)] leading-snug mt-0.5">
                    {step.detail}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
