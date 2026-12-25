import { useState, type KeyboardEvent } from 'react';
import { Cable, Headphones, Layers, Monitor, ShieldCheck, Sliders, Volume2 } from 'lucide-react';

type PanelSide = 'front' | 'rear';

interface PanelHotspot {
  id: string;
  number: number;
  label: string;
  category: string;
  badgeClass: string;
  plainEnglish: string;
  technical: string;
  sundayNote?: string;
}

const FRONT_HOTSPOTS: PanelHotspot[] = [
  {
    id: 'faders',
    number: 1,
    label: '16+1 Motorized Faders & Scribble Strips',
    category: 'Mixing Surface',
    badgeClass: 'badge-slate',
    plainEnglish: 'Sixteen channel strips grouped 4 + 4 + 4 + 4 plus one isolated Master fader on the right. Each strip starts with a backlit LCD Scribble Strip above the buttons and sliders.',
    technical: '100 mm motorized faders (-∞ to +10 dB; scale reads 10, 5, 0, 5, 10, 20, 30, 40, ∞). Strip order top-to-bottom: LCD Scribble Strip (In1–In16 / Master, green/cyan backlit) → Mute → Sel → PAFL → Pk + Chromatic Meter LED → fader. Master follows the active Mix Select key.',
    sundayNote: 'Keep hands clear when changing Layers or recalling Scenes so you do not fight the motors. Normal speaking channels often live near 0 dB Unity.',
  },
  {
    id: 'chromatic-meter',
    number: 2,
    label: 'Pk & Chromatic Meter LED (Below PAFL)',
    category: 'Metering',
    badgeClass: 'badge-emerald',
    plainEnglish: 'Right below each PAFL button and above the fader track, every SQ-5 strip has one red Peak warning light and one color-changing Chromatic Meter LED (no tall bar ladder per channel).',
    technical: 'Paired LEDs sit directly between PAFL and the 100 mm fader track: red Pk LED triggers at -3 dBFS, while the RGB Chromatic Meter transitions dim blue/green → green → amber (0 dB / -18 dBFS) → red near clipping.',
    sundayNote: 'If a channel flashes red Pk, back down its Preamp Gain (not the fader). For an exact dBFS level, press PAFL and read the 12-segment stereo meter beside the screen.',
  },
  {
    id: 'strip-keys',
    number: 3,
    label: 'Mute (Red), Sel (Green), PAFL (Amber)',
    category: 'Channel Strip',
    badgeClass: 'badge-rose',
    plainEnglish: 'Three stacked buttons directly under every LCD Scribble Strip: cut the mic, select it for the top rotary knobs, or audition it in headphones.',
    technical: 'Vertical order below the scribble strip: Mute (red/pink — lit red when muted), Sel (green/teal — routes channel to upper-left Preamp/Dynamics/Pan and upper-right EQ knobs), and PAFL (grey — lit amber when soloed to Phones and the 12-seg meter; Ch 4 shown active).',
    sundayNote: 'Pressing PAFL never changes what the sanctuary hears — always audition an off-stage mic in headphones before unmuting it.',
  },
  {
    id: 'encoders',
    number: 4,
    label: 'Preamp, HPF, Gate, Comp, Pan & Library',
    category: 'Upper-Left Strip',
    badgeClass: 'badge-cyan',
    plainEnglish: 'Curved arc of physical knobs on the upper-left that always adjust whichever channel has Sel lit green — Preamp, HPF, Gate, Comp, and Pan (EQ is on the upper-right!).',
    technical: 'Curved rotary arc: Preamp (Gain + Pk LED), HPF (Freq + In), Gate (Thres + In + GR LED), and Comp (Thres + GR LED). Includes a Library button between Preamp and the touchscreen, an Insert Active LED beside HPF/Gate, and a Pan (L/R) rotary beside Comp. -20 dB Pad and +48V Phantom Power are switched safely on the Preamp touchscreen page.',
    sundayNote: 'Always glance at the green Sel button before turning a knob — these controls follow the selected channel, never the mix bus.',
  },
  {
    id: 'touchscreen',
    number: 5,
    label: '7" Touchscreen & 8 Screen Keys',
    category: 'Display',
    badgeClass: 'badge-cyan',
    plainEnglish: 'Main color screen with 8 dedicated page buttons lined up directly below it from left to right.',
    technical: '7" capacitive touchscreen above 8 Screen Keys in exact left-to-right order: Processing, Routing (both backlit teal/green), Meters, FX, Scenes, Setup, Utility, and I/O.',
    sundayNote: 'Use I/O to verify physical sockets, Scenes to recall safe presets, Setup to configure surface options, and Processing to inspect full EQ/dynamics graphs.',
  },
  {
    id: 'touch-turn',
    number: 6,
    label: '12-Seg Meter, PAFL, Talk & Touch & Turn',
    category: 'Control & Metering',
    badgeClass: 'badge-amber',
    plainEnglish: 'Immediately right of the screen sits the stereo bar meter, PAFL indicator, and Talk button — with the silver Touch & Turn dial directly below Talk beside the I/O key.',
    technical: '12-segment stereo LED meter (L/R, PK to -40; 0 dB = -18 dBFS, PK = -3 dBFS), PAFL status LED directly beneath the meter, Talkback button beneath PAFL, and the silver Touch & Turn rotary encoder along the bottom bezel row right of I/O.',
    sundayNote: 'Tap any parameter on the touchscreen, then turn Touch & Turn for fine precision. Aim normal speech/vocals around 0 dB yellow — never solid red.',
  },
  {
    id: 'eq-geq',
    number: 7,
    label: 'EQ Arc, Band Buttons & GEQ Fader Flip',
    category: 'Upper-Right Strip',
    badgeClass: 'badge-cyan',
    plainEnglish: 'Dedicated EQ knobs sit on the upper-right side of the console — pick a band (HF, HM, LM, or LF), dial Width/Freq/Gain, or flip a graphic EQ onto the faders.',
    technical: 'EQ rotary arc with Width, Freq, and Gain encoders plus In button and Pk LED. Vertical HF, HM, LM, and LF band-select buttons sit on the right edge, with the GEQ Fader Flip button (Pk + In) underneath to map 28-band GEQ sliders across the faders.',
    sundayNote: 'Cut muddy or ringing frequencies first before boosting. Remember to turn off GEQ Fader Flip when finished so the faders return to your channel mix.',
  },
  {
    id: 'sqdrive-phones',
    number: 8,
    label: 'ST3 In, USB-A (SQ-Drive) & Phones',
    category: 'Top-Right Surface',
    badgeClass: 'badge-violet',
    plainEnglish: 'Everything you plug in near the right edge sits directly on the top surface (not the front lip or rear): a 3.5 mm stereo jack, USB recording slot, and headphone jack + knob.',
    technical: 'Far top-right vertical strip, top-to-bottom: ST3 in (3.5 mm / 1/8" unbalanced stereo mini-jack), USB-A (SQ-Drive 2-track or 16×16 96 kHz WAV recorder, FAT32), 1/4" TRS Phones jack, and dedicated Phones rotary level knob.',
    sundayNote: 'Stop SQ-Drive recording and wait for the indicator to clear before removing the USB stick. Start the Phones knob low before pressing PAFL.',
  },
  {
    id: 'softkeys',
    number: 9,
    label: '8 SoftKeys (Soft 1–6 Left, Soft 7–8 Right)',
    category: 'Shortcuts',
    badgeClass: 'badge-emerald',
    plainEnglish: 'Eight customizable push-buttons split across the upper deck: Soft 1–6 wrap in an L-shape at the lower-left, and Soft 7–8 sit side-by-side beneath GEQ Fader Flip on the lower-right.',
    technical: 'Soft 1, 2, 3 stack vertically on the left edge; Soft 4, 5, 6 run horizontally across the bottom edge; Soft 7 & 8 sit beneath GEQ Fader Flip. Assign via Setup → Surface → Soft Controls (Mute Groups, Tap Tempo, Talkback, SQ-Drive Rec/Stop, Scene Next, PAFL Clear).',
    sundayNote: 'Label every SoftKey with console tape and keep the layout written on your booth cheat sheet so backup volunteers never guess.',
  },
  {
    id: 'mix-select',
    number: 10,
    label: 'Mix Select Column (FX 1–4, LR, Mix 1–12)',
    category: 'Routing',
    badgeClass: 'badge-cyan',
    plainEnglish: 'Single vertical column down the far-right edge choosing WHICH speaker mix, monitor send, or FX bus the 16 faders currently adjust.',
    technical: 'Top-to-bottom: FX 1–4 vertical blue Mix keys beneath the Phones knob, LR blue key directly beside the Master scribble strip, Mix 1–4 beside Master Mute/Sel/PAFL/Pk, and Mix 5–12 beside the Master fader. Unlit keys are blue; active LR/Aux glows bright white-blue; configured Groups light magenta.',
    sundayNote: 'Golden rule: check this column before moving any fader. If Mix 1–12 or FX 1–4 is lit instead of LR, you are adjusting Sends on Faders — not the main sanctuary PA.',
  },
  {
    id: 'layers',
    number: 11,
    label: 'Layers A–F & Strip Modifiers (Far-Left)',
    category: 'Navigation',
    badgeClass: 'badge-slate',
    plainEnglish: 'Vertical column down the far-left edge combining quick mix utilities on top with the six Layer page buttons (A–F) at the bottom.',
    technical: 'Top-to-bottom: View (grey); Pre Fade, Assign, CH to All Mix (blue); Copy (grey), Paste (grey), Reset (red); and vertical Layers A–F (A lit green/cyan-green, B–F grey) giving 6 × 16 = 96 freely assignable fader positions.',
    sundayNote: 'Hold Reset + press a fader/EQ/button to zero a parameter cleanly. Example custom layout (customizable per church; simulator uses its own A–F where Layer F is Sermon & Prayer): A = Pastor & Vocals, B = Band, C = Playback & FX, F = DCAs & Mix Masters.',
  },
];

const REAR_HOTSPOTS: PanelHotspot[] = [
  {
    id: 'local-xlr-in',
    number: 1,
    label: '16 Local Balanced XLR Inputs + Talkback',
    category: 'Inputs',
    badgeClass: 'badge-cyan',
    plainEnglish: 'Direct mic/DI plugs built right into the back of the console for gear near the sound booth, plus a dedicated Talkback mic jack.',
    technical: '16 studio-grade XCVI mic/line preamps (Inputs 1–16) with per-channel +48V phantom power and -20 dB pad, plus 1 dedicated rear Talkback XLR input.',
    sundayNote: 'Great for wireless receivers racked at FOH, pulpit backup, or ambient room mics. Stage mics usually run through the SLink stagebox instead.',
  },
  {
    id: 'stereo-in',
    number: 2,
    label: 'Stereo Line Inputs (ST1 & ST2, 1/4" TRS)',
    category: 'Inputs',
    badgeClass: 'badge-emerald',
    plainEnglish: 'Quick balanced line plugs for playback laptops, media players, or booth gear without using up XLR mic channels. Looking for a 3.5 mm jack? ST3 in (3.5 mm) sits on the top-right front surface!',
    technical: 'Rear panel carries ST1 & ST2: dual 1/4" TRS balanced stereo line inputs (L/R). ST3 in (3.5 mm / 1/8" TRS unbalanced stereo mini-jack) is mounted on the top-right front surface above USB-A (SQ-Drive), NOT on the rear panel.',
    sundayNote: 'Set laptop volume around 80–90% for a clean feed. Use the top-right front ST3 mini-jack only for short booth cables — long 3.5 mm runs pick up hum.',
  },
  {
    id: 'local-out',
    number: 3,
    label: '12 Local XLR Outs + 2× 1/4" TRS Outs (A & B)',
    category: 'Outputs',
    badgeClass: 'badge-amber',
    plainEnglish: 'Fourteen total analog output sockets that feed the main sanctuary speakers, subwoofers, lobby feeds, floor wedges, or stream encoder.',
    technical: '12 balanced XLR line outputs (Outputs 11–12 default to Main LR; 1–10 assignable to Aux/Group/Matrix). Plus 2× balanced 1/4" TRS outputs (A & B) for extra line feeds or booth monitors.',
    sundayNote: 'Check I/O → Outputs before assuming Output 1 is Left — Allen & Heath defaults Main LR to XLR Outputs 11 & 12.',
  },
  {
    id: 'aes-ebu',
    number: 4,
    label: 'AES/EBU Digital Output',
    category: 'Digital Out',
    badgeClass: 'badge-violet',
    plainEnglish: 'One XLR jack that sends two pristine digital audio channels (L/R) straight to compatible amplifiers, recorders, or broadcast processors.',
    technical: 'Single XLR-3M connector carrying 2-channel AES3 digital audio at 96 kHz (or SRC switchable to 48 kHz / 44.1 kHz in Setup → Audio).',
    sundayNote: 'Use a 110-ohm DMX/AES cable if your amp rack runs AES/EBU, not a standard mic cable on long runs.',
  },
  {
    id: 'slink',
    number: 5,
    label: 'SLink EtherCON Port',
    category: 'Stagebox Link',
    badgeClass: 'badge-cyan',
    plainEnglish: 'One rugged locking network cable carries all stage mics AND monitor sends back and forth from a stagebox up to 100 meters away.',
    technical: 'Proprietary intelligent EtherCON port auto-detecting DX168, GX4816, AB168, AR2412, AR84, ME personal mixers, or gigaACE console-to-console links over shielded Cat5e/6 STP.',
    sundayNote: 'Always use shielded Cat5e/6 (STP) with locking EtherCON shells on stage to prevent static pops and cable disconnects.',
  },
  {
    id: 'usb-network',
    number: 6,
    label: 'USB-B (32×32) + Network RJ45',
    category: 'Computer & Wi-Fi',
    badgeClass: 'badge-emerald',
    plainEnglish: 'USB-B connects a computer for multitrack recording, Virtual Soundcheck, or OBS livestream audio. Network RJ45 plugs into your router for iPad/phone control.',
    technical: 'USB-B: 32×32 bidirectional audio interface at 96 kHz or 48 kHz (48 kHz recommended for Windows OBS & 32×32 SQ-Drive; independent USB SRC; requires A&H driver on Windows; class-compliant on macOS). Network: Gigabit RJ45 for SQ-MixPad (up to 3 on current firmware; 2 on older V1.4 docs) and SQ4You — 8 total combined connections.',
    sundayNote: 'Never connect the SQ-5 Network port to public guest Wi-Fi — keep it on a hidden, password-protected booth router.',
  },
  {
    id: 'io-port',
    number: 7,
    label: '64×64 I/O Port Expansion Slot',
    category: 'Expansion',
    badgeClass: 'badge-violet',
    plainEnglish: 'Optional card bay that lets your church add Dante audio networking, a second stagebox link, Waves processing, or MADI later.',
    technical: 'Supports up to 64×64 channels at 96 kHz with drop-in option cards: Dante (v2/v3), second SLink, Waves v3, or MADI.',
    sundayNote: 'Leave the blanking cover screwed on if empty so dust stays out of the DSP chassis.',
  },
  {
    id: 'power',
    number: 8,
    label: 'Power Inlet, Fuse & Power Switch',
    category: 'Power & Safety',
    badgeClass: 'badge-rose',
    plainEnglish: 'Standard IEC power cable, fuse holder, and physical rocker switch on the back-LEFT from the front operator seat (right side when facing the rear panel). Do NOT flip this switch off straight after service!',
    technical: 'Universal internal PSU (100–240 V AC, 50/60 Hz) with IEC C14 inlet, replaceable fuse, and rear rocker switch — located back-LEFT from the front operator seat (right side when facing the rear panel).',
    sundayNote: 'ALWAYS run Home → Shut Down on the touchscreen first and wait for "Safe to Power Down" before flipping the rear switch — and mute/turn off PA amps first so speakers never pop.',
  },
];

function handleZoneKeyDown(e: KeyboardEvent<SVGGElement>, onActivate: () => void) {
  if (e.key === 'Enter' || e.key === ' ') {
    e.preventDefault();
    onActivate();
  }
}

const SIMPLE_FRONT_SENTENCES: Record<string, string> = {
  faders: '16 motorized channel faders plus 1 Master fader move automatically across pages.',
  'chromatic-meter': 'Each strip has a red Pk clip warning and one color-changing level LED.',
  'strip-keys': 'Stacked keys mute the mic (M), select it for top knobs (S), or cue headphones (P).',
  encoders: 'Top-left knobs shape Preamp, HPF, Gate, Comp, and Pan for the selected channel.',
  touchscreen: '7-inch touchscreen with 8 page keys directly below it.',
  'touch-turn': 'Stereo bar meter, Talk button, and Touch & Turn dial sit beside the screen.',
  'eq-geq': 'Top-right knobs control the 4-band EQ or flip a graphic EQ onto the faders.',
  'sqdrive-phones': 'Top-right strip holds ST3 3.5 mm input, USB-A recorder, and the headphone jack.',
  softkeys: 'Eight customizable shortcut buttons split across the lower-left and lower-right.',
  'mix-select': 'Far-right keys pick whether faders move Main LR, an Aux mix, or FX.',
  layers: 'Far-left keys hold quick modifiers and Layers A–F to switch fader banks.',
};

const SIMPLE_REAR_SENTENCES: Record<string, string> = {
  'local-xlr-in': '16 balanced XLR mic/line inputs plus a dedicated Talkback jack.',
  'stereo-in': 'ST1 and ST2 balanced 1/4-inch TRS stereo line inputs for playback gear.',
  'local-out': '12 XLR outputs (11–12 default to Main LR) plus TRS outs A and B.',
  'aes-ebu': 'Single AES/EBU XLR output carrying digital stereo audio.',
  slink: 'One locking EtherCON cable connects your stagebox to the console.',
  'usb-network': 'USB-B links a computer; RJ45 links a router for iPad control.',
  'io-port': 'Expansion slot for optional Dante, Waves, MADI, or a second SLink card.',
  power: 'AC inlet and power switch; run Home > Shut Down before switching off.',
};

export function SQ5PanelsDiagram({ simple = false }: { simple?: boolean } = {}) {
  const [side, setSide] = useState<PanelSide>('front');
  const [selectedFrontId, setSelectedFrontId] = useState<string>('chromatic-meter');
  const [selectedRearId, setSelectedRearId] = useState<string>('slink');

  const hotspots = side === 'front' ? FRONT_HOTSPOTS : REAR_HOTSPOTS;
  const activeId = side === 'front' ? selectedFrontId : selectedRearId;
  const setActiveId = side === 'front' ? setSelectedFrontId : setSelectedRearId;
  const activeSpot = hotspots.find((spot) => spot.id === activeId) ?? hotspots[0];
  const sortedHotspots = [...hotspots].sort((a, b) => a.number - b.number);
  const simpleSentence =
    side === 'front'
      ? (SIMPLE_FRONT_SENTENCES[activeSpot.id] ?? activeSpot.plainEnglish)
      : (SIMPLE_REAR_SENTENCES[activeSpot.id] ?? activeSpot.plainEnglish);

  const zoneFill = (id: string) => (activeId === id ? 'var(--cyan-bg)' : 'var(--bg-surface)');
  const zoneStroke = (id: string) => (activeId === id ? 'var(--accent-cyan)' : 'var(--border-subtle)');
  const zoneStrokeW = (id: string) => (activeId === id ? 2.4 : 1.2);

  return (
    <div
      className={
        simple
          ? 'rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 space-y-3'
          : 'panel-card rounded-xl p-4 sm:p-5 space-y-4'
      }
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        {!simple && (
          <div>
            <div className="text-xs font-mono uppercase tracking-wider text-[var(--cyan-text)]">
              Interactive Hardware Map • Click any numbered zone
            </div>
            <h4 className="text-sm font-bold text-[var(--text-primary)]">
              Allen &amp; Heath SQ-5 {side === 'front' ? 'Front Control Surface' : 'Rear I/O Panel'}
            </h4>
          </div>
        )}

        <div className={`inline-flex rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-0.5 no-print ${simple ? 'ml-auto' : ''}`} role="tablist" aria-label="SQ-5 panel view">
          <button
            type="button"
            role="tab"
            aria-selected={side === 'front'}
            onClick={() => setSide('front')}
            className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors ${
              side === 'front'
                ? 'bg-sky-700 text-white shadow-sm'
                : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            Front
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={side === 'rear'}
            onClick={() => setSide('rear')}
            className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors ${
              side === 'rear'
                ? 'bg-sky-700 text-white shadow-sm'
                : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            Rear
          </button>
        </div>
      </div>

      <div className={simple ? 'rounded-lg overflow-hidden' : 'rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-2 sm:p-3 overflow-x-auto'}>
        {side === 'front' ? (
          <svg
            viewBox="0 0 920 464"
            className={simple ? 'w-full h-auto select-none' : 'w-full min-w-[720px] h-auto select-none'}
            role="img"
            aria-label="Allen and Heath SQ-5 front surface interactive diagram"
          >
            <rect x="8" y="8" width="904" height="448" rx="14" fill="var(--bg-console)" stroke="var(--border-subtle)" strokeWidth="2" />
            <text x="24" y="26" fontSize="10.5" fontWeight="700" fill="var(--text-secondary)" fontFamily="monospace">
              ALLEN &amp; HEATH  SQ-5  (96 kHz XCVI • 16+1 Motorized Faders)
            </text>
            <line x1="20" y1="212" x2="832" y2="212" stroke="var(--border-subtle)" strokeWidth="1" strokeDasharray="3 3" opacity="0.7" />

            <g
              role="button"
              tabIndex={0}
              aria-label="Zone 4: Preamp, HPF, Gate, Comp, Pan, Library and Insert Active"
              aria-pressed={activeId === 'encoders'}
              onClick={() => setActiveId('encoders')}
              onKeyDown={(e) => handleZoneKeyDown(e, () => setActiveId('encoders'))}
              className="cursor-pointer focus:outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--accent-cyan)]"
            >
              <path
                d="M 20 36 H 286 V 206 H 184 V 169 H 62 V 89 H 20 Z"
                fill={zoneFill('encoders')}
                stroke={zoneStroke('encoders')}
                strokeWidth={zoneStrokeW('encoders')}
                strokeLinejoin="round"
              />
              <circle cx="30" cy="48" r="8.5" fill="#0369a1" />
              <text x="30" y="51.2" textAnchor="middle" fontSize="9" fontWeight="700" fill="#ffffff" fontFamily="monospace">4</text>
              <text x="44" y="50.5" fontSize="7.5" fontWeight="700" fill="var(--text-primary)" fontFamily="monospace">PREAMP / DYNAMICS / PAN</text>

              <rect x="240" y="45" width="40" height="16" rx="3" fill="var(--bg-elevated)" stroke="var(--border-subtle)" strokeWidth="1.1" />
              <text x="260" y="55.5" textAnchor="middle" fontSize="6" fontWeight="700" fill="var(--text-primary)" fontFamily="monospace">LIBRARY</text>

              <path d="M 88 114 Q 154 54 220 90" fill="none" stroke="var(--border-subtle)" strokeWidth="1.4" strokeDasharray="3 2" />

              {[
                { cx: 88, cy: 114, label: 'PREAMP', sub: 'GAIN', angle: -5 },
                { cx: 128, cy: 84, label: 'HPF', sub: 'FREQ', angle: 3 },
                { cx: 174, cy: 78, label: 'GATE', sub: 'THRES', angle: -3 },
                { cx: 220, cy: 90, label: 'COMP', sub: 'THRES', angle: 5 },
              ].map((knob) => (
                <g key={knob.label}>
                  <circle cx={knob.cx} cy={knob.cy} r="13.5" fill="var(--bg-elevated)" stroke="var(--text-secondary)" strokeWidth="1.5" />
                  <line x1={knob.cx} y1={knob.cy} x2={knob.cx + knob.angle} y2={knob.cy - 9.5} stroke="var(--accent-cyan)" strokeWidth="2.1" strokeLinecap="round" />
                  {knob.label === 'PREAMP' ? (
                    <>
                      <text x={knob.cx} y="137" textAnchor="middle" fontSize="6.5" fontWeight="700" fill="var(--text-primary)" fontFamily="monospace">{knob.label}</text>
                      <text x={knob.cx} y="145" textAnchor="middle" fontSize="5.4" fill="var(--text-secondary)" fontFamily="monospace">{knob.sub}</text>
                    </>
                  ) : (
                    <text x={knob.cx} y={knob.cy - 18} textAnchor="middle" fontSize="6.5" fontWeight="700" fill="var(--text-primary)" fontFamily="monospace">{knob.label}</text>
                  )}
                </g>
              ))}

              <circle cx="71" cy="99" r="2.8" fill="#ef4444" opacity="0.9" />
              <text x="69" y="94" textAnchor="middle" fontSize="4.8" fontWeight="700" fill="var(--rose-text)" fontFamily="monospace">PK</text>

              <rect x="118" y="102" width="20" height="11" rx="2" fill="var(--emerald-bg)" stroke="var(--emerald-border)" strokeWidth="1" />
              <text x="128" y="109.5" textAnchor="middle" fontSize="5.2" fontWeight="700" fill="var(--emerald-text)" fontFamily="monospace">IN</text>

              <rect x="159" y="96" width="20" height="11" rx="2" fill="var(--emerald-bg)" stroke="var(--emerald-border)" strokeWidth="1" />
              <text x="169" y="103.5" textAnchor="middle" fontSize="5.2" fontWeight="700" fill="var(--emerald-text)" fontFamily="monospace">IN</text>
              <circle cx="188" cy="101.5" r="2.8" fill="#f59e0b" opacity="0.9" />
              <text x="188" y="111.5" textAnchor="middle" fontSize="4.6" fontWeight="700" fill="var(--amber-text)" fontFamily="monospace">GR</text>

              <circle cx="240" cy="82" r="2.8" fill="#f59e0b" opacity="0.9" />
              <text x="240" y="91" textAnchor="middle" fontSize="4.6" fontWeight="700" fill="var(--amber-text)" fontFamily="monospace">GR</text>
              <text x="220" y="112" textAnchor="middle" fontSize="5.2" fill="var(--text-secondary)" fontFamily="monospace">THRES</text>

              <circle cx="138" cy="134" r="3" fill="#10b981" />
              <text x="145" y="136.5" fontSize="5.6" fontWeight="700" fill="var(--emerald-text)" fontFamily="monospace">INSERT ACTIVE</text>

              <text x="254" y="124" textAnchor="middle" fontSize="6.5" fontWeight="700" fill="var(--text-primary)" fontFamily="monospace">PAN</text>
              <circle cx="254" cy="144" r="13" fill="var(--bg-elevated)" stroke="var(--text-secondary)" strokeWidth="1.5" />
              <line x1="254" y1="144" x2="254" y2="134" stroke="var(--accent-cyan)" strokeWidth="2.1" strokeLinecap="round" />
              <text x="234" y="147" textAnchor="middle" fontSize="6" fontWeight="700" fill="var(--text-secondary)" fontFamily="monospace">L</text>
              <text x="274" y="147" textAnchor="middle" fontSize="6" fontWeight="700" fill="var(--text-secondary)" fontFamily="monospace">R</text>

              <text x="235" y="185" textAnchor="middle" fontSize="5.4" fill="var(--text-secondary)" fontFamily="monospace">SEL CH → KNOBS</text>
              <text x="235" y="194" textAnchor="middle" fontSize="5" fill="var(--text-muted)" fontFamily="monospace">+48V / PAD IN SCREEN</text>
            </g>

            <g
              role="button"
              tabIndex={0}
              aria-label="Zone 5: 7 inch Capacitive Touchscreen and 8 Screen Keys"
              aria-pressed={activeId === 'touchscreen'}
              onClick={() => setActiveId('touchscreen')}
              onKeyDown={(e) => handleZoneKeyDown(e, () => setActiveId('touchscreen'))}
              className="cursor-pointer focus:outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--accent-cyan)]"
            >
              <rect x="294" y="36" width="234" height="170" rx="8" fill={zoneFill('touchscreen')} stroke={zoneStroke('touchscreen')} strokeWidth={zoneStrokeW('touchscreen')} />
              <rect x="303" y="45" width="216" height="114" rx="5" fill="var(--bg-elevated)" stroke="var(--accent-cyan)" strokeWidth="1.3" />
              <text x="312" y="59" fontSize="7" fontWeight="700" fill="var(--text-primary)" fontFamily="monospace">7&quot; CAPACITIVE TOUCHSCREEN</text>
              <text x="312" y="70" fontSize="5.6" fill="var(--cyan-text)" fontFamily="monospace">In1 Pastor • Processing / PEQ</text>
              <line x1="312" y1="112" x2="510" y2="112" stroke="var(--border-subtle)" strokeDasharray="3 3" />
              <path d="M312 130 C340 124, 358 88, 392 98 C426 108, 456 84, 510 92" fill="none" stroke="var(--accent-cyan)" strokeWidth="2.4" />
              <circle cx="392" cy="98" r="3" fill="var(--accent-amber)" />
              <circle cx="468" cy="89" r="3" fill="var(--accent-emerald)" />
              <text x="312" y="149" fontSize="5.2" fill="var(--text-muted)" fontFamily="monospace">HPF 100 Hz • 4-Band PEQ • Comp Active</text>

              {[
                { lbl: 'Proc', lit: true },
                { lbl: 'Rout', lit: true },
                { lbl: 'Mtrs', lit: false },
                { lbl: 'FX', lit: false },
                { lbl: 'Scns', lit: false },
                { lbl: 'Set', lit: false },
                { lbl: 'Util', lit: false },
                { lbl: 'I/O', lit: false },
              ].map((key, i) => (
                <g key={key.lbl}>
                  <rect
                    x={302 + i * 27.6}
                    y="169"
                    width="24.5"
                    height="22"
                    rx="3"
                    fill={key.lit ? '#0f766e' : 'var(--bg-elevated)'}
                    stroke={key.lit ? '#2dd4bf' : 'var(--border-subtle)'}
                    strokeWidth="1.1"
                  />
                  <text
                    x={314.25 + i * 27.6}
                    y="182.5"
                    textAnchor="middle"
                    fontSize="5.8"
                    fontWeight="700"
                    fill={key.lit ? '#ffffff' : 'var(--text-primary)'}
                    fontFamily="monospace"
                  >
                    {key.lbl}
                  </text>
                </g>
              ))}
              <text x="411" y="200.5" textAnchor="middle" fontSize="4.9" fill="var(--text-muted)" fontFamily="monospace">
                Processing · Routing · Meters · FX · Scenes · Setup · Utility · I/O
              </text>
              <circle cx="515" cy="54" r="8.5" fill="#0369a1" />
              <text x="515" y="57.2" textAnchor="middle" fontSize="9" fontWeight="700" fill="#ffffff" fontFamily="monospace">5</text>
            </g>

            <g
              role="button"
              tabIndex={0}
              aria-label="Zone 6: 12-Segment Stereo Meter, PAFL, Talk Button and Touch and Turn Encoder"
              aria-pressed={activeId === 'touch-turn'}
              onClick={() => setActiveId('touch-turn')}
              onKeyDown={(e) => handleZoneKeyDown(e, () => setActiveId('touch-turn'))}
              className="cursor-pointer focus:outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--accent-cyan)]"
            >
              <rect x="536" y="36" width="84" height="170" rx="8" fill={zoneFill('touch-turn')} stroke={zoneStroke('touch-turn')} strokeWidth={zoneStrokeW('touch-turn')} />
              <circle cx="546" cy="48" r="8" fill="#b45309" />
              <text x="546" y="51.2" textAnchor="middle" fontSize="8.8" fontWeight="700" fill="#ffffff" fontFamily="monospace">6</text>

              <text x="568" y="48" textAnchor="middle" fontSize="5.4" fontWeight="700" fill="var(--text-secondary)" fontFamily="monospace">L</text>
              <text x="580" y="48" textAnchor="middle" fontSize="5.4" fontWeight="700" fill="var(--text-secondary)" fontFamily="monospace">R</text>
              {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map((seg) => {
                const fill = seg === 0 ? '#ef4444' : seg < 4 ? '#f59e0b' : '#10b981';
                return (
                  <g key={seg}>
                    <rect x="564" y={52 + seg * 5.2} width="8" height="3.8" rx="0.8" fill={fill} opacity={seg < 3 ? 0.3 : 0.95} />
                    <rect x="576" y={52 + seg * 5.2} width="8" height="3.8" rx="0.8" fill={fill} opacity={seg < 4 ? 0.3 : 0.95} />
                  </g>
                );
              })}
              <text x="588" y="55.5" fontSize="4.8" fontWeight="700" fill="var(--rose-text)" fontFamily="monospace">PK</text>
              <text x="588" y="76" fontSize="4.8" fill="var(--text-muted)" fontFamily="monospace">0</text>
              <text x="588" y="96.5" fontSize="4.8" fill="var(--text-muted)" fontFamily="monospace">-20</text>
              <text x="588" y="112.5" fontSize="4.8" fill="var(--text-muted)" fontFamily="monospace">-40</text>

              <rect x="556" y="119" width="44" height="12" rx="2.5" fill="var(--amber-bg)" stroke="var(--amber-border)" strokeWidth="1" />
              <text x="578" y="127" textAnchor="middle" fontSize="5.8" fontWeight="700" fill="var(--amber-text)" fontFamily="monospace">PAFL</text>

              <rect x="556" y="136" width="44" height="16" rx="2.5" fill="var(--bg-elevated)" stroke="var(--border-subtle)" strokeWidth="1.2" />
              <text x="578" y="146.5" textAnchor="middle" fontSize="6.4" fontWeight="700" fill="var(--text-primary)" fontFamily="monospace">TALK</text>

              <circle cx="578" cy="177" r="14.5" fill="#cbd5e1" stroke="#64748b" strokeWidth="2" />
              <circle cx="578" cy="177" r="11" fill="#e2e8f0" stroke="#94a3b8" strokeWidth="1" />
              <line x1="578" y1="177" x2="578" y2="165" stroke="#0f172a" strokeWidth="2.4" strokeLinecap="round" />
              <text x="578" y="200" textAnchor="middle" fontSize="5.2" fontWeight="700" fill="var(--text-primary)" fontFamily="monospace">TOUCH &amp; TURN</text>
            </g>

            <g
              role="button"
              tabIndex={0}
              aria-label="Zone 7: Upper-Right EQ Arc, HF HM LM LF Band Buttons and GEQ Fader Flip"
              aria-pressed={activeId === 'eq-geq'}
              onClick={() => setActiveId('eq-geq')}
              onKeyDown={(e) => handleZoneKeyDown(e, () => setActiveId('eq-geq'))}
              className="cursor-pointer focus:outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--accent-cyan)]"
            >
              <rect x="628" y="36" width="204" height="131" rx="8" fill={zoneFill('eq-geq')} stroke={zoneStroke('eq-geq')} strokeWidth={zoneStrokeW('eq-geq')} />
              <text x="640" y="51" fontSize="8.5" fontWeight="700" fill="var(--text-primary)" fontFamily="monospace">EQ</text>
              <circle cx="819" cy="48" r="8.5" fill="#0369a1" />
              <text x="819" y="51.2" textAnchor="middle" fontSize="9" fontWeight="700" fill="#ffffff" fontFamily="monospace">7</text>

              <path d="M 656 108 Q 698 52 740 108" fill="none" stroke="var(--border-subtle)" strokeWidth="1.4" strokeDasharray="3 2" />
              {[
                { cx: 656, cy: 108, label: 'WIDTH', angle: -5 },
                { cx: 698, cy: 76, label: 'FREQ', angle: 2 },
                { cx: 740, cy: 108, label: 'GAIN', angle: 6 },
              ].map((knob) => (
                <g key={knob.label}>
                  <circle cx={knob.cx} cy={knob.cy} r="13.5" fill="var(--bg-elevated)" stroke="var(--text-secondary)" strokeWidth="1.5" />
                  <line x1={knob.cx} y1={knob.cy} x2={knob.cx + knob.angle} y2={knob.cy - 9.5} stroke="var(--accent-cyan)" strokeWidth="2.1" strokeLinecap="round" />
                  <text
                    x={knob.cx}
                    y={knob.label === 'FREQ' ? knob.cy - 18 : knob.cy + 24}
                    textAnchor="middle"
                    fontSize="6"
                    fontWeight="700"
                    fill="var(--text-primary)"
                    fontFamily="monospace"
                  >
                    {knob.label}
                  </text>
                </g>
              ))}
              <rect x="686" y="102" width="24" height="12" rx="2" fill="var(--emerald-bg)" stroke="var(--emerald-border)" strokeWidth="1" />
              <text x="698" y="110" textAnchor="middle" fontSize="5.4" fontWeight="700" fill="var(--emerald-text)" fontFamily="monospace">IN</text>
              <circle cx="691" cy="126" r="2.6" fill="#ef4444" opacity="0.9" />
              <text x="703" y="128.5" textAnchor="middle" fontSize="5" fontWeight="700" fill="var(--rose-text)" fontFamily="monospace">PK</text>

              {(['HF', 'HM', 'LM', 'LF'] as const).map((band, i) => (
                <g key={band}>
                  <rect
                    x="772"
                    y={64 + i * 21}
                    width="42"
                    height="17"
                    rx="3"
                    fill={band === 'HM' ? '#0f766e' : 'var(--bg-elevated)'}
                    stroke={band === 'HM' ? '#2dd4bf' : 'var(--border-subtle)'}
                    strokeWidth="1.1"
                  />
                  <text
                    x="793"
                    y={75.5 + i * 21}
                    textAnchor="middle"
                    fontSize="6.5"
                    fontWeight="700"
                    fill={band === 'HM' ? '#ffffff' : 'var(--text-primary)'}
                    fontFamily="monospace"
                  >
                    {band}
                  </text>
                </g>
              ))}

              <rect x="644" y="143" width="114" height="18" rx="3" fill="var(--bg-elevated)" stroke="var(--border-subtle)" strokeWidth="1.1" />
              <circle cx="654" cy="152" r="2.6" fill="#ef4444" opacity="0.35" />
              <text x="700" y="154.5" textAnchor="middle" fontSize="5.8" fontWeight="700" fill="var(--text-primary)" fontFamily="monospace">GEQ FADER FLIP</text>
              <rect x="738" y="147" width="15" height="10" rx="1.8" fill="var(--emerald-bg)" stroke="var(--emerald-border)" strokeWidth="0.9" />
              <text x="745.5" y="154" textAnchor="middle" fontSize="4.6" fontWeight="700" fill="var(--emerald-text)" fontFamily="monospace">IN</text>
            </g>

            <g
              role="button"
              tabIndex={0}
              aria-label="Zone 9: 8 Programmable SoftKeys — Soft 1 to 6 Lower-Left L-Shape and Soft 7 to 8 Lower-Right"
              aria-pressed={activeId === 'softkeys'}
              onClick={() => setActiveId('softkeys')}
              onKeyDown={(e) => handleZoneKeyDown(e, () => setActiveId('softkeys'))}
              className="cursor-pointer focus:outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--accent-cyan)]"
            >
              <path
                d="M 20 94 H 56 V 175 H 178 V 206 H 20 Z"
                fill={zoneFill('softkeys')}
                stroke={zoneStroke('softkeys')}
                strokeWidth={zoneStrokeW('softkeys')}
                strokeLinejoin="round"
              />
              <text x="38" y="103" textAnchor="middle" fontSize="5.2" fontWeight="700" fill="var(--text-secondary)" fontFamily="monospace">SOFT</text>
              {[1, 2, 3].map((num, idx) => (
                <g key={num}>
                  <rect x="25" y={108 + idx * 21} width="26" height="17" rx="2.5" fill="var(--bg-elevated)" stroke="var(--accent-emerald)" strokeWidth="1" />
                  <text x="38" y={119 + idx * 21} textAnchor="middle" fontSize="6" fontWeight="700" fill="var(--text-primary)" fontFamily="monospace">S{num}</text>
                </g>
              ))}
              <circle cx="38" cy="190.5" r="8" fill="#047857" />
              <text x="38" y="193.7" textAnchor="middle" fontSize="8.8" fontWeight="700" fill="#ffffff" fontFamily="monospace">9</text>
              {[4, 5, 6].map((num, idx) => (
                <g key={num}>
                  <rect x={60 + idx * 38} y="181" width="32" height="19" rx="2.5" fill="var(--bg-elevated)" stroke="var(--accent-emerald)" strokeWidth="1" />
                  <text x={76 + idx * 38} y="193" textAnchor="middle" fontSize="6" fontWeight="700" fill="var(--text-primary)" fontFamily="monospace">S{num}</text>
                </g>
              ))}

              <rect x="698" y="173" width="134" height="33" rx="6" fill={zoneFill('softkeys')} stroke={zoneStroke('softkeys')} strokeWidth={zoneStrokeW('softkeys')} />
              <rect x="708" y="179.5" width="44" height="20" rx="2.5" fill="var(--bg-elevated)" stroke="var(--accent-emerald)" strokeWidth="1" />
              <text x="730" y="192" textAnchor="middle" fontSize="6.2" fontWeight="700" fill="var(--text-primary)" fontFamily="monospace">SOFT 7</text>
              <rect x="758" y="179.5" width="44" height="20" rx="2.5" fill="var(--bg-elevated)" stroke="var(--accent-emerald)" strokeWidth="1" />
              <text x="780" y="192" textAnchor="middle" fontSize="6.2" fontWeight="700" fill="var(--text-primary)" fontFamily="monospace">SOFT 8</text>
              <circle cx="818" cy="189.5" r="8" fill="#047857" />
              <text x="818" y="192.7" textAnchor="middle" fontSize="8.8" fontWeight="700" fill="#ffffff" fontFamily="monospace">9</text>
            </g>

            <g
              role="button"
              tabIndex={0}
              aria-label="Zone 8: Top-Right ST3 3.5mm Input, USB-A SQ-Drive, 1/4 inch Phones Jack and Phones Knob"
              aria-pressed={activeId === 'sqdrive-phones'}
              onClick={() => setActiveId('sqdrive-phones')}
              onKeyDown={(e) => handleZoneKeyDown(e, () => setActiveId('sqdrive-phones'))}
              className="cursor-pointer focus:outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--accent-cyan)]"
            >
              <rect x="840" y="36" width="60" height="120" rx="7" fill={zoneFill('sqdrive-phones')} stroke={zoneStroke('sqdrive-phones')} strokeWidth={zoneStrokeW('sqdrive-phones')} />
              <circle cx="891" cy="45" r="7.5" fill="#6d28d9" />
              <text x="891" y="48" textAnchor="middle" fontSize="8.5" fontWeight="700" fill="#ffffff" fontFamily="monospace">8</text>

              <circle cx="868" cy="51" r="5" fill="var(--bg-elevated)" stroke="var(--accent-emerald)" strokeWidth="1.4" />
              <circle cx="868" cy="51" r="2" fill="var(--text-primary)" />
              <text x="870" y="64" textAnchor="middle" fontSize="5.2" fontWeight="700" fill="var(--text-primary)" fontFamily="monospace">ST3 IN 3.5</text>

              <rect x="852" y="69" width="36" height="12" rx="1.5" fill="var(--bg-elevated)" stroke="var(--text-secondary)" strokeWidth="1.1" />
              <rect x="857" y="73" width="26" height="3.8" fill="var(--accent-cyan)" />
              <text x="870" y="89" textAnchor="middle" fontSize="5" fontWeight="700" fill="var(--text-primary)" fontFamily="monospace">USB-A SQ-DR</text>

              <circle cx="870" cy="102" r="6.2" fill="var(--bg-elevated)" stroke="var(--text-primary)" strokeWidth="1.4" />
              <circle cx="870" cy="102" r="2.6" fill="var(--text-primary)" />
              <text x="870" y="116" textAnchor="middle" fontSize="5.2" fontWeight="700" fill="var(--text-primary)" fontFamily="monospace">1/4&quot; PHONES</text>

              <circle cx="870" cy="133" r="10" fill="var(--bg-elevated)" stroke="var(--text-secondary)" strokeWidth="1.4" />
              <line x1="870" y1="133" x2="866" y2="126" stroke="var(--accent-cyan)" strokeWidth="2" strokeLinecap="round" />
              <text x="870" y="150.5" textAnchor="middle" fontSize="4.9" fill="var(--text-secondary)" fontFamily="monospace">PHONES LVL</text>
            </g>

            <g
              role="button"
              tabIndex={0}
              aria-label="Zone 11: Far-Left Column — View, Pre Fade, Assign, CH to All Mix, Copy, Paste, Reset and Layers A to F"
              aria-pressed={activeId === 'layers'}
              onClick={() => setActiveId('layers')}
              onKeyDown={(e) => handleZoneKeyDown(e, () => setActiveId('layers'))}
              className="cursor-pointer focus:outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--accent-cyan)]"
            >
              <rect x="20" y="218" width="68" height="226" rx="8" fill={zoneFill('layers')} stroke={zoneStroke('layers')} strokeWidth={zoneStrokeW('layers')} />

              <rect x="26" y="224" width="56" height="14" rx="2.5" fill="var(--bg-elevated)" stroke="var(--border-subtle)" strokeWidth="1" />
              <text x="54" y="233.5" textAnchor="middle" fontSize="6" fontWeight="700" fill="var(--text-primary)" fontFamily="monospace">VIEW</text>

              {[
                { lbl: 'PRE FADE', y: 243 },
                { lbl: 'ASSIGN', y: 259 },
                { lbl: 'CH→ALL MIX', y: 275 },
              ].map((btn) => (
                <g key={btn.lbl}>
                  <rect x="26" y={btn.y} width="56" height="13.5" rx="2.5" fill="#1d4ed8" />
                  <text x="54" y={btn.y + 9} textAnchor="middle" fontSize={btn.lbl === 'CH→ALL MIX' ? '5.2' : '5.6'} fontWeight="700" fill="#ffffff" fontFamily="monospace">{btn.lbl}</text>
                </g>
              ))}

              <rect x="26" y="294.5" width="56" height="13" rx="2.5" fill="var(--bg-elevated)" stroke="var(--border-subtle)" strokeWidth="1" />
              <text x="54" y="303.2" textAnchor="middle" fontSize="5.8" fontWeight="700" fill="var(--text-primary)" fontFamily="monospace">COPY</text>
              <rect x="26" y="310" width="56" height="13" rx="2.5" fill="var(--bg-elevated)" stroke="var(--border-subtle)" strokeWidth="1" />
              <text x="54" y="318.7" textAnchor="middle" fontSize="5.8" fontWeight="700" fill="var(--text-primary)" fontFamily="monospace">PASTE</text>
              <rect x="26" y="325.5" width="56" height="13" rx="2.5" fill="#b91c1c" />
              <text x="54" y="334.2" textAnchor="middle" fontSize="5.8" fontWeight="700" fill="#ffffff" fontFamily="monospace">RESET</text>

              {(['A', 'B', 'C', 'D', 'E', 'F'] as const).map((layer, idx) => (
                <g key={layer}>
                  <rect
                    x="30"
                    y={344.5 + idx * 13.5}
                    width="48"
                    height="11.5"
                    rx="2"
                    fill={layer === 'A' ? '#0f766e' : 'var(--bg-elevated)'}
                    stroke={layer === 'A' ? '#2dd4bf' : 'var(--border-subtle)'}
                    strokeWidth="1"
                  />
                  <text
                    x="54"
                    y={352.5 + idx * 13.5}
                    textAnchor="middle"
                    fontSize="6.4"
                    fontWeight="700"
                    fill={layer === 'A' ? '#ffffff' : 'var(--text-primary)'}
                    fontFamily="monospace"
                  >
                    {layer === 'A' ? 'LAYER A' : layer}
                  </text>
                </g>
              ))}
              <circle cx="54" cy="434.5" r="7.5" fill="var(--text-secondary)" />
              <text x="54" y="437.5" textAnchor="middle" fontSize="7.6" fontWeight="700" fill="var(--bg-console)" fontFamily="monospace">11</text>
            </g>

            <g
              role="button"
              tabIndex={0}
              aria-label="Zone 1: 16 plus 1 Motorized Faders grouped 4 plus 4 plus 4 plus 4 plus Master with LCD Scribble Strips"
              aria-pressed={activeId === 'faders'}
              onClick={() => setActiveId('faders')}
              onKeyDown={(e) => handleZoneKeyDown(e, () => setActiveId('faders'))}
              className="cursor-pointer focus:outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--accent-cyan)]"
            >
              <rect x="96" y="218" width="736" height="226" rx="8" fill={zoneFill('faders')} stroke={zoneStroke('faders')} strokeWidth={zoneStrokeW('faders')} />
              {[262, 432, 602].map((gx) => (
                <line key={gx} x1={gx} y1="224" x2={gx} y2="436" stroke="var(--border-subtle)" strokeWidth="1" strokeDasharray="2 3" opacity="0.6" />
              ))}
              <line x1="762" y1="222" x2="762" y2="440" stroke="var(--border-subtle)" strokeWidth="1.2" strokeDasharray="3 2" />
              <line x1="102" y1="339" x2="824" y2="339" stroke="var(--accent-cyan)" strokeWidth="1" strokeDasharray="4 3" opacity="0.7" />

              {[
                { lbl: '10', y: 314.5 },
                { lbl: '5', y: 326 },
                { lbl: '0', y: 340.5 },
                { lbl: '5', y: 354 },
                { lbl: '10', y: 368 },
                { lbl: '20', y: 382 },
                { lbl: '30', y: 396 },
                { lbl: '40', y: 410 },
                { lbl: '∞', y: 424 },
              ].map((tick) => (
                <text
                  key={`${tick.lbl}-${tick.y}`}
                  x="773"
                  y={tick.y}
                  textAnchor="middle"
                  fontSize="5.4"
                  fontWeight={tick.lbl === '0' ? '700' : '400'}
                  fill={tick.lbl === '0' ? 'var(--cyan-text)' : 'var(--text-muted)'}
                  fontFamily="monospace"
                >
                  {tick.lbl}
                </text>
              ))}

              {Array.from({ length: 17 }).map((_, idx) => {
                const isMaster = idx === 16;
                const x = isMaster ? 786 : 104 + idx * 38 + Math.floor(idx / 4) * 18;
                const offsets = [0, 8, -4, 4, 14, 10, 18, 22, 6, 12, 24, 16, 20, 28, 32, 26, 0];
                const capY = 333 + offsets[idx];
                return (
                  <g key={idx}>
                    <rect
                      x={x + 1}
                      y="224"
                      width="30"
                      height="21"
                      rx="2.5"
                      fill={isMaster ? '#e0f2fe' : '#a7f3d0'}
                      stroke={isMaster ? '#0284c7' : '#0f766e'}
                      strokeWidth="1.1"
                    />
                    <text
                      x={x + 16}
                      y="237"
                      textAnchor="middle"
                      fontSize={isMaster ? '5.4' : '6.2'}
                      fontWeight="700"
                      fill={isMaster ? '#0c4a6e' : '#064e3b'}
                      fontFamily="monospace"
                    >
                      {isMaster ? 'Master' : `In${idx + 1}`}
                    </text>

                    <line x1={x + 16} y1="310" x2={x + 16} y2="424" stroke="var(--border-subtle)" strokeWidth="3" strokeLinecap="round" />
                    <rect
                      x={x + 6}
                      y={capY}
                      width="20"
                      height="11"
                      rx="2"
                      fill={isMaster ? 'var(--accent-cyan)' : 'var(--bg-elevated)'}
                      stroke={isMaster ? 'var(--accent-cyan)' : 'var(--text-secondary)'}
                      strokeWidth="1.2"
                    />
                    <line x1={x + 8} y1={capY + 5.5} x2={x + 24} y2={capY + 5.5} stroke={isMaster ? '#0b0e14' : 'var(--text-muted)'} strokeWidth="1" />
                    <text x={x + 16} y="436" textAnchor="middle" fontSize="5.8" fontWeight={isMaster ? '700' : '400'} fill="var(--text-muted)" fontFamily="monospace">
                      {isMaster ? 'MSTR' : idx + 1}
                    </text>
                  </g>
                );
              })}

              <circle cx="773" cy="234" r="7.5" fill="var(--text-secondary)" />
              <text x="773" y="237.1" textAnchor="middle" fontSize="8.5" fontWeight="700" fill="var(--bg-console)" fontFamily="monospace">1</text>
            </g>

            <g
              role="button"
              tabIndex={0}
              aria-label="Zone 3: Per-channel Mute red, Sel green and PAFL amber buttons"
              aria-pressed={activeId === 'strip-keys'}
              onClick={() => setActiveId('strip-keys')}
              onKeyDown={(e) => handleZoneKeyDown(e, () => setActiveId('strip-keys'))}
              className="cursor-pointer focus:outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--accent-cyan)]"
            >
              <rect
                x="100"
                y="248"
                width="724"
                height="46"
                rx="4"
                fill={activeId === 'strip-keys' ? 'var(--rose-bg)' : 'transparent'}
                stroke={activeId === 'strip-keys' ? 'var(--accent-crimson)' : 'transparent'}
                strokeWidth="2"
              />
              {Array.from({ length: 17 }).map((_, idx) => {
                const x = idx === 16 ? 786 : 104 + idx * 38 + Math.floor(idx / 4) * 18;
                const isMuted = idx === 6;
                const isSel = idx === 0;
                const isPafl = idx === 3;
                return (
                  <g key={idx}>
                    <rect x={x + 5} y="251" width="22" height="11.5" rx="2" fill={isMuted ? '#ef4444' : 'var(--rose-bg)'} stroke={isMuted ? '#b91c1c' : 'var(--rose-border)'} strokeWidth="0.9" />
                    <text x={x + 16} y="258.8" textAnchor="middle" fontSize="5" fontWeight="700" fill={isMuted ? '#ffffff' : 'var(--rose-text)'} fontFamily="monospace">M</text>

                    <rect x={x + 5} y="265.5" width="22" height="11.5" rx="2" fill={isSel ? '#10b981' : 'var(--emerald-bg)'} stroke={isSel ? '#047857' : 'var(--emerald-border)'} strokeWidth="0.9" />
                    <text x={x + 16} y="273.3" textAnchor="middle" fontSize="5" fontWeight="700" fill={isSel ? '#064e3b' : 'var(--emerald-text)'} fontFamily="monospace">S</text>

                    <rect x={x + 5} y="280" width="22" height="11.5" rx="2" fill={isPafl ? '#f59e0b' : 'var(--bg-elevated)'} stroke={isPafl ? '#b45309' : 'var(--border-subtle)'} strokeWidth="0.9" />
                    <text x={x + 16} y="287.8" textAnchor="middle" fontSize="5" fontWeight="700" fill={isPafl ? '#451a03' : 'var(--text-secondary)'} fontFamily="monospace">P</text>
                  </g>
                );
              })}
              <circle cx="773" cy="271.5" r="7.5" fill="#b91c1c" />
              <text x="773" y="274.6" textAnchor="middle" fontSize="8.5" fontWeight="700" fill="#ffffff" fontFamily="monospace">3</text>
            </g>

            <g
              role="button"
              tabIndex={0}
              aria-label="Zone 2: Pk red LED and single Chromatic Meter LED below PAFL"
              aria-pressed={activeId === 'chromatic-meter'}
              onClick={() => setActiveId('chromatic-meter')}
              onKeyDown={(e) => handleZoneKeyDown(e, () => setActiveId('chromatic-meter'))}
              className="cursor-pointer focus:outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--accent-cyan)]"
            >
              <rect
                x="100"
                y="294.5"
                width="724"
                height="12.5"
                rx="3"
                fill={activeId === 'chromatic-meter' ? 'var(--emerald-bg)' : 'transparent'}
                stroke={activeId === 'chromatic-meter' ? 'var(--accent-emerald)' : 'transparent'}
                strokeWidth="1.8"
              />
              {Array.from({ length: 17 }).map((_, idx) => {
                const x = idx === 16 ? 786 : 104 + idx * 38 + Math.floor(idx / 4) * 18;
                const dotColor = idx === 2 || idx === 3 ? '#f59e0b' : idx % 3 === 0 ? '#10b981' : '#22c55e';
                return (
                  <g key={idx}>
                    <circle cx={x + 11} cy="300.7" r="2.3" fill="#ef4444" opacity={idx === 1 ? 1 : 0.28} />
                    <circle cx={x + 21.5} cy="300.7" r="3" fill={dotColor} />
                  </g>
                );
              })}
              <circle cx="773" cy="300.7" r="7" fill="#047857" />
              <text x="773" y="303.6" textAnchor="middle" fontSize="8" fontWeight="700" fill="#ffffff" fontFamily="monospace">2</text>
            </g>

            <g
              role="button"
              tabIndex={0}
              aria-label="Zone 10: Far-Right Vertical Mix Select Column — FX 1 to 4, LR and Mix 1 to 12"
              aria-pressed={activeId === 'mix-select'}
              onClick={() => setActiveId('mix-select')}
              onKeyDown={(e) => handleZoneKeyDown(e, () => setActiveId('mix-select'))}
              className="cursor-pointer focus:outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--accent-cyan)]"
            >
              <rect x="840" y="162" width="60" height="282" rx="7" fill={zoneFill('mix-select')} stroke={zoneStroke('mix-select')} strokeWidth={zoneStrokeW('mix-select')} />

              {[1, 2, 3, 4].map((fx, idx) => (
                <g key={`fx-${fx}`}>
                  <rect x="849" y={168 + idx * 13} width="42" height="11" rx="2" fill="#1d4ed8" />
                  <text x="870" y={175.8 + idx * 13} textAnchor="middle" fontSize="5.8" fontWeight="700" fill="#ffffff" fontFamily="monospace">FX {fx}</text>
                </g>
              ))}

              <rect x="847" y="224.5" width="46" height="20" rx="2.5" fill="#e0f2fe" stroke="#0284c7" strokeWidth="1.5" />
              <text x="870" y="237.2" textAnchor="middle" fontSize="7.4" fontWeight="700" fill="#0c4a6e" fontFamily="monospace">LR</text>

              {[1, 2, 3, 4].map((mix, idx) => (
                <g key={`mix-${mix}`}>
                  <rect x="849" y={251 + idx * 12.2} width="42" height="10.2" rx="2" fill="#1d4ed8" />
                  <text x="870" y={258.2 + idx * 12.2} textAnchor="middle" fontSize="5.6" fontWeight="700" fill="#ffffff" fontFamily="monospace">MIX {mix}</text>
                </g>
              ))}

              {[5, 6, 7, 8, 9, 10, 11, 12].map((mix, idx) => {
                const isGroup = mix >= 9;
                return (
                  <g key={`mix-${mix}`}>
                    <rect x="849" y={307 + idx * 14.8} width="42" height="12.2" rx="2" fill={isGroup ? '#a21caf' : '#1d4ed8'} />
                    <text x="870" y={315.4 + idx * 14.8} textAnchor="middle" fontSize="5.6" fontWeight="700" fill="#ffffff" fontFamily="monospace">
                      {isGroup ? `GRP ${mix}` : `MIX ${mix}`}
                    </text>
                  </g>
                );
              })}

              <circle cx="870" cy="434.5" r="7.5" fill="#1d4ed8" />
              <text x="870" y="437.5" textAnchor="middle" fontSize="7.6" fontWeight="700" fill="#ffffff" fontFamily="monospace">10</text>
            </g>
          </svg>
        ) : (
          <svg
            viewBox="0 0 820 265"
            className={simple ? 'w-full h-auto select-none' : 'w-full min-w-[660px] h-auto select-none'}
            role="img"
            aria-label="Allen and Heath SQ-5 rear panel interactive diagram"
          >
            <rect x="10" y="12" width="800" height="240" rx="12" fill="var(--bg-console)" stroke="var(--border-subtle)" strokeWidth="2" />
            <text x="28" y="33" fontSize="10.5" fontWeight="700" fill="var(--text-secondary)" fontFamily="monospace">
              SQ-5 REAR I/O PANEL  (16 In / 14 Out Local • SLink • 32×32 USB-B • 64×64 Slot)
            </text>

            <g
              role="button"
              tabIndex={0}
              aria-label="Zone 1: 16 Local Balanced XLR Inputs plus Talkback XLR"
              aria-pressed={activeId === 'local-xlr-in'}
              onClick={() => setActiveId('local-xlr-in')}
              onKeyDown={(e) => handleZoneKeyDown(e, () => setActiveId('local-xlr-in'))}
              className="cursor-pointer focus:outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--accent-cyan)]"
            >
              <rect x="26" y="48" width="246" height="106" rx="8" fill={zoneFill('local-xlr-in')} stroke={zoneStroke('local-xlr-in')} strokeWidth={zoneStrokeW('local-xlr-in')} />
              <text x="38" y="64" fontSize="8.5" fontWeight="700" fill="var(--text-primary)" fontFamily="monospace">16 LOCAL XLR INPUTS + TB</text>
              {Array.from({ length: 16 }).map((_, idx) => {
                const col = idx % 8;
                const row = Math.floor(idx / 8);
                return (
                  <g key={idx}>
                    <circle cx={48 + col * 24} cy={86 + row * 28} r="9" fill="var(--bg-elevated)" stroke="var(--text-secondary)" strokeWidth="1.2" />
                    <circle cx={45 + col * 24} cy={85 + row * 28} r="1.2" fill="var(--text-primary)" />
                    <circle cx={51 + col * 24} cy={85 + row * 28} r="1.2" fill="var(--text-primary)" />
                    <circle cx={48 + col * 24} cy={89 + row * 28} r="1.2" fill="var(--text-primary)" />
                    <text x={48 + col * 24} y={102 + row * 28} textAnchor="middle" fontSize="6.5" fill="var(--text-muted)" fontFamily="monospace">{idx + 1}</text>
                  </g>
                );
              })}
              <circle cx="249" cy="100" r="10" fill="var(--cyan-bg)" stroke="var(--accent-cyan)" strokeWidth="1.5" />
              <text x="249" y="103" textAnchor="middle" fontSize="7" fontWeight="700" fill="var(--cyan-text)" fontFamily="monospace">TB</text>
              <circle cx="260" cy="60" r="9" fill="#0369a1" />
              <text x="260" y="63.5" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#ffffff" fontFamily="monospace">1</text>
            </g>

            <g
              role="button"
              tabIndex={0}
              aria-label="Zone 2: Stereo Line Inputs ST1 and ST2 1/4 inch TRS"
              aria-pressed={activeId === 'stereo-in'}
              onClick={() => setActiveId('stereo-in')}
              onKeyDown={(e) => handleZoneKeyDown(e, () => setActiveId('stereo-in'))}
              className="cursor-pointer focus:outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--accent-cyan)]"
            >
              <rect x="26" y="164" width="246" height="72" rx="8" fill={zoneFill('stereo-in')} stroke={zoneStroke('stereo-in')} strokeWidth={zoneStrokeW('stereo-in')} />
              <text x="38" y="180" fontSize="8" fontWeight="700" fill="var(--text-primary)" fontFamily="monospace">STEREO INPUTS (ST1 &amp; ST2 • 1/4&quot; TRS)</text>
              {[
                { x: 64, label: 'ST1 L' },
                { x: 108, label: 'ST1 R' },
                { x: 170, label: 'ST2 L' },
                { x: 214, label: 'ST2 R' },
              ].map((jack) => (
                <g key={jack.label}>
                  <circle cx={jack.x} cy="201" r="9" fill="var(--bg-elevated)" stroke="var(--accent-emerald)" strokeWidth="1.3" />
                  <circle cx={jack.x} cy="201" r="3.2" fill="var(--text-primary)" />
                  <text x={jack.x} y="218" textAnchor="middle" fontSize="6.5" fill="var(--text-secondary)" fontFamily="monospace">{jack.label}</text>
                </g>
              ))}
              <text x="149" y="230.5" textAnchor="middle" fontSize="5.8" fill="var(--text-muted)" fontFamily="monospace">
                ST3 in (3.5 mm) is on the top-right front surface
              </text>
              <circle cx="260" cy="176" r="9" fill="#047857" />
              <text x="260" y="179.5" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#ffffff" fontFamily="monospace">2</text>
            </g>

            <g
              role="button"
              tabIndex={0}
              aria-label="Zone 3: 12 Local XLR Outputs and 2 1/4 inch TRS Assignable Outputs A and B"
              aria-pressed={activeId === 'local-out'}
              onClick={() => setActiveId('local-out')}
              onKeyDown={(e) => handleZoneKeyDown(e, () => setActiveId('local-out'))}
              className="cursor-pointer focus:outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--accent-cyan)]"
            >
              <rect x="284" y="48" width="212" height="118" rx="8" fill={zoneFill('local-out')} stroke={zoneStroke('local-out')} strokeWidth={zoneStrokeW('local-out')} />
              <text x="296" y="64" fontSize="8.5" fontWeight="700" fill="var(--text-primary)" fontFamily="monospace">12 XLR OUT + 2 TRS (14 TOTAL)</text>
              {Array.from({ length: 12 }).map((_, idx) => {
                const col = idx % 6;
                const row = Math.floor(idx / 6);
                const isMainLR = idx >= 10;
                return (
                  <g key={idx}>
                    <circle
                      cx={306 + col * 28}
                      cy={86 + row * 31}
                      r="9.5"
                      fill={isMainLR ? 'var(--amber-bg)' : 'var(--bg-elevated)'}
                      stroke={isMainLR ? 'var(--accent-amber)' : 'var(--text-secondary)'}
                      strokeWidth={isMainLR ? '1.8' : '1.2'}
                    />
                    <text x={306 + col * 28} y={103 + row * 31} textAnchor="middle" fontSize="6.5" fontWeight={isMainLR ? '700' : '400'} fill={isMainLR ? 'var(--amber-text)' : 'var(--text-muted)'} fontFamily="monospace">
                      {idx === 10 ? '11 L' : idx === 11 ? '12 R' : idx + 1}
                    </text>
                  </g>
                );
              })}
              <rect x="296" y="138" width="102" height="20" rx="4" fill="var(--bg-elevated)" stroke="var(--accent-amber)" strokeWidth="1" />
              <circle cx="315" cy="148" r="5" fill="var(--bg-surface)" stroke="var(--accent-amber)" strokeWidth="1.2" />
              <circle cx="342" cy="148" r="5" fill="var(--bg-surface)" stroke="var(--accent-amber)" strokeWidth="1.2" />
              <text x="357" y="151" fontSize="6.8" fontWeight="700" fill="var(--amber-text)" fontFamily="monospace">TRS A/B</text>
              <circle cx="484" cy="60" r="9" fill="#b45309" />
              <text x="484" y="63.5" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#ffffff" fontFamily="monospace">3</text>
            </g>

            <g
              role="button"
              tabIndex={0}
              aria-label="Zone 4: AES/EBU Digital Output"
              aria-pressed={activeId === 'aes-ebu'}
              onClick={() => setActiveId('aes-ebu')}
              onKeyDown={(e) => handleZoneKeyDown(e, () => setActiveId('aes-ebu'))}
              className="cursor-pointer focus:outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--accent-cyan)]"
            >
              <rect x="284" y="176" width="98" height="60" rx="8" fill={zoneFill('aes-ebu')} stroke={zoneStroke('aes-ebu')} strokeWidth={zoneStrokeW('aes-ebu')} />
              <circle cx="316" cy="208" r="11" fill="var(--bg-elevated)" stroke="var(--violet-text)" strokeWidth="1.6" />
              <text x="316" y="211" textAnchor="middle" fontSize="6.5" fontWeight="700" fill="var(--violet-text)" fontFamily="monospace">AES</text>
              <text x="336" y="205" fontSize="7.5" fontWeight="700" fill="var(--text-primary)" fontFamily="monospace">AES/EBU</text>
              <text x="336" y="215" fontSize="6.5" fill="var(--text-secondary)" fontFamily="monospace">Digital</text>
              <circle cx="370" cy="188" r="9" fill="#7c3aed" />
              <text x="370" y="191.5" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#ffffff" fontFamily="monospace">4</text>
            </g>

            <g
              role="button"
              tabIndex={0}
              aria-label="Zone 5: SLink EtherCON Stagebox Port"
              aria-pressed={activeId === 'slink'}
              onClick={() => setActiveId('slink')}
              onKeyDown={(e) => handleZoneKeyDown(e, () => setActiveId('slink'))}
              className="cursor-pointer focus:outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--accent-cyan)]"
            >
              <rect x="392" y="176" width="104" height="60" rx="8" fill={zoneFill('slink')} stroke={zoneStroke('slink')} strokeWidth={zoneStrokeW('slink')} />
              <circle cx="422" cy="208" r="13" fill="var(--cyan-bg)" stroke="var(--accent-cyan)" strokeWidth="2" />
              <rect x="415" y="202" width="14" height="12" rx="1.5" fill="var(--bg-surface)" stroke="var(--accent-cyan)" strokeWidth="1" />
              <text x="441" y="205" fontSize="8" fontWeight="700" fill="var(--cyan-text)" fontFamily="monospace">SLink</text>
              <text x="441" y="215" fontSize="6.5" fill="var(--text-secondary)" fontFamily="monospace">EtherCON</text>
              <circle cx="484" cy="188" r="9" fill="#0369a1" />
              <text x="484" y="191.5" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#ffffff" fontFamily="monospace">5</text>
            </g>

            <g
              role="button"
              tabIndex={0}
              aria-label="Zone 6: USB-B 32x32 and Network RJ45"
              aria-pressed={activeId === 'usb-network'}
              onClick={() => setActiveId('usb-network')}
              onKeyDown={(e) => handleZoneKeyDown(e, () => setActiveId('usb-network'))}
              className="cursor-pointer focus:outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--accent-cyan)]"
            >
              <rect x="508" y="48" width="144" height="72" rx="8" fill={zoneFill('usb-network')} stroke={zoneStroke('usb-network')} strokeWidth={zoneStrokeW('usb-network')} />
              <text x="520" y="64" fontSize="8.5" fontWeight="700" fill="var(--text-primary)" fontFamily="monospace">USB-B + NETWORK</text>
              <rect x="524" y="76" width="28" height="22" rx="3" fill="var(--bg-elevated)" stroke="var(--accent-emerald)" strokeWidth="1.4" />
              <text x="538" y="90" textAnchor="middle" fontSize="6.5" fontWeight="700" fill="var(--emerald-text)" fontFamily="monospace">USB-B</text>
              <text x="538" y="109" textAnchor="middle" fontSize="6.5" fill="var(--text-secondary)" fontFamily="monospace">32×32 DAW</text>
              <rect x="580" y="76" width="32" height="22" rx="3" fill="var(--bg-elevated)" stroke="var(--accent-emerald)" strokeWidth="1.4" />
              <text x="596" y="90" textAnchor="middle" fontSize="6.5" fontWeight="700" fill="var(--emerald-text)" fontFamily="monospace">RJ45</text>
              <text x="596" y="109" textAnchor="middle" fontSize="6.5" fill="var(--text-secondary)" fontFamily="monospace">MixPad/4You</text>
              <circle cx="640" cy="60" r="9" fill="#047857" />
              <text x="640" y="63.5" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#ffffff" fontFamily="monospace">6</text>
            </g>

            <g
              role="button"
              tabIndex={0}
              aria-label="Zone 7: 64x64 I/O Port Expansion Slot"
              aria-pressed={activeId === 'io-port'}
              onClick={() => setActiveId('io-port')}
              onKeyDown={(e) => handleZoneKeyDown(e, () => setActiveId('io-port'))}
              className="cursor-pointer focus:outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--accent-cyan)]"
            >
              <rect x="508" y="132" width="144" height="104" rx="8" fill={zoneFill('io-port')} stroke={zoneStroke('io-port')} strokeWidth={zoneStrokeW('io-port')} />
              <text x="520" y="150" fontSize="8.5" fontWeight="700" fill="var(--text-primary)" fontFamily="monospace">64×64 I/O PORT SLOT</text>
              <rect x="524" y="160" width="112" height="54" rx="4" fill="var(--bg-elevated)" stroke="var(--border-subtle)" strokeWidth="1.5" strokeDasharray="4 3" />
              <text x="580" y="183" textAnchor="middle" fontSize="8" fontWeight="700" fill="var(--violet-text)" fontFamily="monospace">Dante / 2nd SLink</text>
              <text x="580" y="197" textAnchor="middle" fontSize="7.5" fill="var(--text-secondary)" fontFamily="monospace">Waves / MADI</text>
              <circle cx="640" cy="144" r="9" fill="#7c3aed" />
              <text x="640" y="147.5" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#ffffff" fontFamily="monospace">7</text>
            </g>

            <g
              role="button"
              tabIndex={0}
              aria-label="Zone 8: Power Inlet, Fuse, and Power Switch"
              aria-pressed={activeId === 'power'}
              onClick={() => setActiveId('power')}
              onKeyDown={(e) => handleZoneKeyDown(e, () => setActiveId('power'))}
              className="cursor-pointer focus:outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--accent-cyan)]"
            >
              <rect x="664" y="48" width="130" height="188" rx="8" fill={zoneFill('power')} stroke={zoneStroke('power')} strokeWidth={zoneStrokeW('power')} />
              <text x="676" y="66" fontSize="8.5" fontWeight="700" fill="var(--text-primary)" fontFamily="monospace">AC POWER</text>
              <text x="676" y="75.5" fontSize="5" fontWeight="700" fill="var(--text-muted)" fontFamily="monospace">BACK-LEFT (FRONT SEAT)</text>
              <rect x="692" y="84" width="74" height="40" rx="5" fill="var(--bg-elevated)" stroke="var(--rose-border)" strokeWidth="1.5" />
              <rect x="706" y="96" width="8" height="12" rx="1" fill="var(--text-primary)" />
              <rect x="744" y="96" width="8" height="12" rx="1" fill="var(--text-primary)" />
              <rect x="725" y="106" width="8" height="12" rx="1" fill="var(--text-primary)" />
              <text x="729" y="138" textAnchor="middle" fontSize="7" fill="var(--text-secondary)" fontFamily="monospace">IEC + FUSE</text>

              <rect x="708" y="156" width="42" height="28" rx="4" fill="var(--rose-bg)" stroke="var(--accent-crimson)" strokeWidth="1.5" />
              <text x="729" y="174" textAnchor="middle" fontSize="9" fontWeight="700" fill="var(--rose-text)" fontFamily="monospace">I / O</text>
              <text x="729" y="205" textAnchor="middle" fontSize="7" fontWeight="700" fill="var(--rose-text)" fontFamily="monospace">Home &gt; Shut Down</text>
              <text x="729" y="216" textAnchor="middle" fontSize="7" fill="var(--text-secondary)" fontFamily="monospace">FIRST!</text>
              <circle cx="782" cy="60" r="9" fill="#b91c1c" />
              <text x="782" y="63.5" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#ffffff" fontFamily="monospace">8</text>
            </g>
          </svg>
        )}
      </div>

      {simple ? (
        <p className="text-sm text-[var(--text-secondary)] leading-relaxed px-1">
          <strong className="text-[var(--text-primary)]">
            {activeSpot.number}. {activeSpot.label.split('(')[0].trim()}:{' '}
          </strong>
          {simpleSentence}
        </p>
      ) : (
        <>
          <div className="flex flex-wrap gap-1.5 no-print" aria-label="Quick-select hardware zones">
            {sortedHotspots.map((spot) => {
              const isActive = spot.id === activeSpot.id;
              return (
                <button
                  key={spot.id}
                  type="button"
                  onClick={() => setActiveId(spot.id)}
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-semibold border transition-colors ${
                    isActive
                      ? 'bg-[var(--cyan-bg)] border-[var(--accent-cyan)] text-[var(--cyan-text)]'
                      : 'bg-[var(--bg-surface)] border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  <span className="font-mono text-[10px] opacity-80">{spot.number}.</span>
                  <span>{spot.label.split('(')[0].trim()}</span>
                </button>
              );
            })}
          </div>

          <div className="console-elevated rounded-lg p-4 space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className={`px-2 py-0.5 rounded text-[11px] font-mono font-bold ${activeSpot.badgeClass}`}>
                  #{activeSpot.number} • {activeSpot.category}
                </span>
                <h5 className="text-sm font-bold text-[var(--text-primary)]">{activeSpot.label}</h5>
              </div>
              {side === 'front' ? (
                <Sliders className="w-4 h-4 text-[var(--text-muted)]" aria-hidden="true" />
              ) : (
                <Monitor className="w-4 h-4 text-[var(--text-muted)]" aria-hidden="true" />
              )}
            </div>
            <p className="text-xs sm:text-sm text-[var(--text-primary)] leading-relaxed">
              <span className="font-semibold text-[var(--cyan-text)]">Plain English: </span>
              {activeSpot.plainEnglish}
            </p>
            <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
              <span className="font-semibold text-[var(--text-primary)]">Technical Spec: </span>
              {activeSpot.technical}
            </p>
            {activeSpot.sundayNote && (
              <div className="callout-amber rounded-md px-3 py-2 text-xs leading-relaxed">
                <span className="font-bold">Sunday Tip: </span>
                {activeSpot.sundayNote}
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}

type CableId = 'xlr' | 'ts' | 'trs' | 'ethercon';
type HumMode = 'unbalanced' | 'balanced';

interface CableInfo {
  id: CableId;
  name: string;
  tagline: string;
  badgeClass: string;
  signalType: string;
  pinout: string[];
  bestFor: string;
  warning: string;
}

const CABLES: CableInfo[] = [
  {
    id: 'xlr',
    name: '3-Pin XLR',
    tagline: 'Balanced Mic / Stagebox',
    badgeClass: 'badge-cyan',
    signalType: 'Balanced (3 conductors)',
    pinout: [
      'Pin 1: Shield / Ground (blocks outside radio noise)',
      'Pin 2: Hot (+) — normal audio signal',
      'Pin 3: Cold (−) — inverted copy of the same signal for hum cancellation',
    ],
    bestFor: 'Microphones, DI box outputs, stagebox runs, main PA outputs, and powered speakers.',
    warning: 'Locking latch protects against accidental yanks. Never force a bent pin; label stage cables cleanly.',
  },
  {
    id: 'ts',
    name: '1/4" TS',
    tagline: '1 black ring • Unbalanced',
    badgeClass: 'badge-amber',
    signalType: 'Unbalanced (Tip + Sleeve, 2 conductors)',
    pinout: [
      'Tip: Signal',
      'Sleeve: Ground / Shield (shared return)',
    ],
    bestFor: 'Short runs (< 15 ft) from electric guitars, acoustic pickups, bass, or mono keyboards into a DI box.',
    warning: 'Has NO hum cancellation! Never run a long TS cable straight to the back sound booth — plug into a DI box on stage.',
  },
  {
    id: 'trs',
    name: '1/4" TRS',
    tagline: '2 black rings • Balanced / Stereo',
    badgeClass: 'badge-emerald',
    signalType: 'Balanced Mono OR Unbalanced Stereo (Tip + Ring + Sleeve)',
    pinout: [
      'Tip: Hot (+)  — OR Left headphone channel',
      'Ring: Cold (−) — OR Right headphone channel',
      'Sleeve: Ground / Shield',
    ],
    bestFor: 'Balanced line outputs (SQ-5 Aux A/B, interfaces, studio monitors) or stereo headphones on the front jack.',
    warning: 'Two black rings mean 3 conductors — identical wiring math to XLR when used for balanced mono line audio.',
  },
  {
    id: 'ethercon',
    name: 'EtherCON Cat5e/6 STP',
    tagline: 'Shielded SLink Digital Snake',
    badgeClass: 'badge-violet',
    signalType: 'Shielded Twisted Pair Digital (96 kHz)',
    pinout: [
      'Locking metal XLR-style shell around rugged RJ45 plug',
      'Foil/braid shield drains static electricity between stage & booth',
      'Carries dozens of bidirectional audio + preamp control channels on 1 cable',
    ],
    bestFor: 'Connecting SQ-5 SLink port to DX168, AR2412, AB168, or GX4816 stageboxes up to 100 m.',
    warning: 'Unshielded home Ethernet cable can drop audio from static discharge! Always use shielded Cat5e/6 STP with drain wire.',
  },
];

export function CablesPlugsDiagram() {
  const [selectedCableId, setSelectedCableId] = useState<CableId>('xlr');
  const [humMode, setHumMode] = useState<HumMode>('balanced');

  const activeCable = CABLES.find((cable) => cable.id === selectedCableId) ?? CABLES[0];
  const cardStroke = (id: CableId) => (selectedCableId === id ? 'var(--accent-cyan)' : 'var(--border-subtle)');
  const cardFill = (id: CableId) => (selectedCableId === id ? 'var(--cyan-bg)' : 'var(--bg-surface)');

  return (
    <div className="panel-card rounded-xl p-4 sm:p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <div className="text-xs font-mono uppercase tracking-wider text-[var(--cyan-text)]">
            Interactive Connector &amp; Wiring Guide • Click any plug
          </div>
          <h4 className="text-sm font-bold text-[var(--text-primary)]">
            Church Audio Cables, Hum Cancellation &amp; DI Box Flow
          </h4>
        </div>
        <span className="badge-slate inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[11px] font-mono">
          <Cable className="w-3.5 h-3.5" aria-hidden="true" />
          4 Core Connectors
        </span>
      </div>

      <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-2 sm:p-3 overflow-x-auto">
        <svg
          viewBox="0 0 760 156"
          className="w-full min-w-[600px] h-auto select-none"
          role="img"
          aria-label="Comparison of XLR, quarter-inch TS, quarter-inch TRS, and EtherCON connectors"
        >
          <g
            role="button"
            tabIndex={0}
            aria-label="3-Pin XLR Balanced Mic connector"
            aria-pressed={selectedCableId === 'xlr'}
            onClick={() => setSelectedCableId('xlr')}
            onKeyDown={(e) => handleZoneKeyDown(e, () => setSelectedCableId('xlr'))}
            className="cursor-pointer focus:outline-none"
          >
            <rect x="8" y="8" width="174" height="140" rx="10" fill={cardFill('xlr')} stroke={cardStroke('xlr')} strokeWidth={selectedCableId === 'xlr' ? 2.4 : 1.2} />
            <circle cx="95" cy="64" r="34" fill="var(--bg-elevated)" stroke="var(--text-secondary)" strokeWidth="2.5" />
            <circle cx="95" cy="64" r="26" fill="var(--bg-console)" stroke="var(--border-subtle)" strokeWidth="1.2" />
            <circle cx="80" cy="57" r="5" fill="var(--amber-bg)" stroke="var(--accent-amber)" strokeWidth="1.8" />
            <circle cx="110" cy="57" r="5" fill="var(--cyan-bg)" stroke="var(--accent-cyan)" strokeWidth="1.8" />
            <circle cx="95" cy="77" r="5" fill="var(--emerald-bg)" stroke="var(--accent-emerald)" strokeWidth="1.8" />
            <text x="72" y="59" textAnchor="end" fontSize="8" fontWeight="700" fill="var(--amber-text)" fontFamily="monospace">1</text>
            <text x="118" y="59" textAnchor="start" fontSize="8" fontWeight="700" fill="var(--cyan-text)" fontFamily="monospace">2</text>
            <text x="95" y="92" textAnchor="middle" fontSize="8" fontWeight="700" fill="var(--emerald-text)" fontFamily="monospace">3</text>
            <text x="95" y="121" textAnchor="middle" fontSize="11" fontWeight="700" fill="var(--text-primary)">3-Pin XLR</text>
            <text x="95" y="136" textAnchor="middle" fontSize="8.5" fill="var(--text-secondary)" fontFamily="monospace">Pins 1/2/3 • Balanced</text>
          </g>

          <g
            role="button"
            tabIndex={0}
            aria-label="Quarter-inch TS Unbalanced connector with 1 black ring"
            aria-pressed={selectedCableId === 'ts'}
            onClick={() => setSelectedCableId('ts')}
            onKeyDown={(e) => handleZoneKeyDown(e, () => setSelectedCableId('ts'))}
            className="cursor-pointer focus:outline-none"
          >
            <rect x="198" y="8" width="174" height="140" rx="10" fill={cardFill('ts')} stroke={cardStroke('ts')} strokeWidth={selectedCableId === 'ts' ? 2.4 : 1.2} />
            <rect x="220" y="52" width="38" height="24" rx="4" fill="var(--text-secondary)" />
            <rect x="258" y="57" width="60" height="14" fill="var(--bg-elevated)" stroke="var(--text-secondary)" strokeWidth="1.5" />
            <rect x="318" y="57" width="7" height="14" fill="#0f172a" stroke="var(--border-subtle)" strokeWidth="0.6" />
            <path d="M325 57 L339 54 L348 64 L339 74 L325 71 Z" fill="var(--bg-elevated)" stroke="var(--text-secondary)" strokeWidth="1.5" />
            <text x="288" y="92" textAnchor="middle" fontSize="8" fill="var(--amber-text)" fontFamily="monospace">1 BLACK RING</text>
            <text x="285" y="121" textAnchor="middle" fontSize="11" fontWeight="700" fill="var(--text-primary)">1/4&quot; TS</text>
            <text x="285" y="136" textAnchor="middle" fontSize="8.5" fill="var(--text-secondary)" fontFamily="monospace">Unbalanced Guitar</text>
          </g>

          <g
            role="button"
            tabIndex={0}
            aria-label="Quarter-inch TRS Balanced or Stereo connector with 2 black rings"
            aria-pressed={selectedCableId === 'trs'}
            onClick={() => setSelectedCableId('trs')}
            onKeyDown={(e) => handleZoneKeyDown(e, () => setSelectedCableId('trs'))}
            className="cursor-pointer focus:outline-none"
          >
            <rect x="388" y="8" width="174" height="140" rx="10" fill={cardFill('trs')} stroke={cardStroke('trs')} strokeWidth={selectedCableId === 'trs' ? 2.4 : 1.2} />
            <rect x="410" y="52" width="38" height="24" rx="4" fill="var(--text-secondary)" />
            <rect x="448" y="57" width="34" height="14" fill="var(--bg-elevated)" stroke="var(--text-secondary)" strokeWidth="1.5" />
            <rect x="482" y="57" width="6" height="14" fill="#0f172a" stroke="var(--border-subtle)" strokeWidth="0.6" />
            <rect x="488" y="57" width="20" height="14" fill="var(--bg-elevated)" stroke="var(--text-secondary)" strokeWidth="1.5" />
            <rect x="508" y="57" width="6" height="14" fill="#0f172a" stroke="var(--border-subtle)" strokeWidth="0.6" />
            <path d="M514 57 L528 54 L537 64 L528 74 L514 71 Z" fill="var(--bg-elevated)" stroke="var(--text-secondary)" strokeWidth="1.5" />
            <text x="475" y="92" textAnchor="middle" fontSize="8" fill="var(--emerald-text)" fontFamily="monospace">2 BLACK RINGS</text>
            <text x="475" y="121" textAnchor="middle" fontSize="11" fontWeight="700" fill="var(--text-primary)">1/4&quot; TRS</text>
            <text x="475" y="136" textAnchor="middle" fontSize="8.5" fill="var(--text-secondary)" fontFamily="monospace">Balanced / Stereo</text>
          </g>

          <g
            role="button"
            tabIndex={0}
            aria-label="EtherCON Cat5e or Cat6 STP Shielded SLink connector"
            aria-pressed={selectedCableId === 'ethercon'}
            onClick={() => setSelectedCableId('ethercon')}
            onKeyDown={(e) => handleZoneKeyDown(e, () => setSelectedCableId('ethercon'))}
            className="cursor-pointer focus:outline-none"
          >
            <rect x="578" y="8" width="174" height="140" rx="10" fill={cardFill('ethercon')} stroke={cardStroke('ethercon')} strokeWidth={selectedCableId === 'ethercon' ? 2.4 : 1.2} />
            <circle cx="665" cy="64" r="34" fill="var(--bg-elevated)" stroke="var(--text-secondary)" strokeWidth="3" />
            <rect x="646" y="47" width="38" height="30" rx="3" fill="var(--bg-console)" stroke="var(--violet-text)" strokeWidth="1.8" />
            <rect x="657" y="77" width="16" height="8" rx="1.5" fill="var(--bg-console)" stroke="var(--violet-text)" strokeWidth="1.4" />
            {[0, 1, 2, 3, 4, 5, 6, 7].map((pin) => (
              <rect key={pin} x={651 + pin * 3.7} y="53" width="2" height="12" fill="var(--accent-amber)" />
            ))}
            <text x="665" y="121" textAnchor="middle" fontSize="11" fontWeight="700" fill="var(--text-primary)">EtherCON</text>
            <text x="665" y="136" textAnchor="middle" fontSize="8.5" fill="var(--text-secondary)" fontFamily="monospace">Cat5e/6 STP • SLink</text>
          </g>
        </svg>
      </div>

      <div className="console-elevated rounded-lg p-4 space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className={`px-2 py-0.5 rounded text-[11px] font-mono font-bold ${activeCable.badgeClass}`}>
              {activeCable.tagline}
            </span>
            <h5 className="text-sm font-bold text-[var(--text-primary)]">{activeCable.name}</h5>
          </div>
          <span className="text-[11px] font-mono text-[var(--text-muted)]">{activeCable.signalType}</span>
        </div>
        <ul className="space-y-1 text-xs text-[var(--text-secondary)]">
          {activeCable.pinout.map((item) => (
            <li key={item} className="flex items-start gap-2">
              <span className="text-[var(--cyan-text)] font-bold">•</span>
              <span>{item}</span>
            </li>
          ))}
        </ul>
        <p className="text-xs text-[var(--text-primary)]">
          <span className="font-semibold text-[var(--emerald-text)]">Best for: </span>
          {activeCable.bestFor}
        </p>
        <div className="callout-amber rounded-md px-3 py-1.5 text-xs">
          <span className="font-bold">Watch out: </span>
          {activeCable.warning}
        </div>
      </div>

      <div className="console-elevated rounded-lg p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-[var(--cyan-text)]" aria-hidden="true" />
            <h5 className="text-xs sm:text-sm font-bold text-[var(--text-primary)]">
              Why Balanced Cables Stay Quiet Over Long Stage Runs
            </h5>
          </div>
          <div className="inline-flex rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-0.5 no-print" role="group" aria-label="Hum cancellation mode">
            <button
              type="button"
              onClick={() => setHumMode('unbalanced')}
              aria-pressed={humMode === 'unbalanced'}
              className={`px-2.5 py-1 rounded text-[11px] font-semibold transition-colors ${
                humMode === 'unbalanced'
                  ? 'bg-red-700 text-white'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              Unbalanced Hum Pickup
            </button>
            <button
              type="button"
              onClick={() => setHumMode('balanced')}
              aria-pressed={humMode === 'balanced'}
              className={`px-2.5 py-1 rounded text-[11px] font-semibold transition-colors ${
                humMode === 'balanced'
                  ? 'bg-emerald-700 text-white'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              Balanced Hum Cancellation
            </button>
          </div>
        </div>

        <div className="rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-2 overflow-x-auto">
          <svg
            viewBox="0 0 700 108"
            className="w-full min-w-[540px] h-auto"
            role="img"
            aria-label={humMode === 'balanced' ? 'Balanced hum cancellation diagram' : 'Unbalanced hum pickup diagram'}
          >
            <rect x="8" y="20" width="94" height="68" rx="6" fill="var(--bg-elevated)" stroke="var(--border-subtle)" />
            <text x="55" y="50" textAnchor="middle" fontSize="9" fontWeight="700" fill="var(--text-primary)">SOURCE</text>
            <text x="55" y="64" textAnchor="middle" fontSize="7.5" fill="var(--text-secondary)" fontFamily="monospace">
              {humMode === 'balanced' ? 'Pin 2 (+S) / 3 (−S)' : 'Tip (+S)'}
            </text>

            <rect x="530" y="20" width="162" height="68" rx="6" fill="var(--bg-elevated)" stroke={humMode === 'balanced' ? 'var(--accent-emerald)' : 'var(--accent-crimson)'} strokeWidth="1.6" />
            <text x="611" y="42" textAnchor="middle" fontSize="9" fontWeight="700" fill="var(--text-primary)">
              {humMode === 'balanced' ? 'SQ-5 DIFFERENTIAL AMP' : 'MIXER INPUT'}
            </text>
            <text x="611" y="59" textAnchor="middle" fontSize="8.5" fontWeight="700" fill={humMode === 'balanced' ? 'var(--emerald-text)' : 'var(--rose-text)'} fontFamily="monospace">
              {humMode === 'balanced' ? '(S+H) − (−S+H) = 2S' : 'Result: S + HUM!'}
            </text>
            <text x="611" y="75" textAnchor="middle" fontSize="7.5" fill="var(--text-secondary)">
              {humMode === 'balanced' ? 'Hum cancels out completely' : 'Buzz stays in speakers'}
            </text>

            {humMode === 'balanced' ? (
              <>
                <line x1="102" y1="36" x2="530" y2="36" stroke="var(--accent-cyan)" strokeWidth="2.5" />
                <line x1="102" y1="72" x2="530" y2="72" stroke="var(--accent-emerald)" strokeWidth="2.5" />
                <text x="190" y="29" textAnchor="middle" fontSize="8" fontWeight="700" fill="var(--cyan-text)" fontFamily="monospace">Hot Pin 2: +S</text>
                <text x="190" y="88" textAnchor="middle" fontSize="8" fontWeight="700" fill="var(--emerald-text)" fontFamily="monospace">Cold Pin 3: −S</text>
                <rect x="275" y="14" width="90" height="80" rx="6" fill="var(--amber-bg)" stroke="var(--amber-border)" strokeDasharray="3 3" />
                <text x="320" y="58" textAnchor="middle" fontSize="8" fontWeight="700" fill="var(--amber-text)" fontFamily="monospace">+HUM (Lights)</text>
                <text x="448" y="29" textAnchor="middle" fontSize="8" fontWeight="700" fill="var(--cyan-text)" fontFamily="monospace">+S + H</text>
                <text x="448" y="88" textAnchor="middle" fontSize="8" fontWeight="700" fill="var(--emerald-text)" fontFamily="monospace">−S + H</text>
              </>
            ) : (
              <>
                <line x1="102" y1="54" x2="530" y2="54" stroke="var(--accent-amber)" strokeWidth="3" />
                <text x="188" y="44" textAnchor="middle" fontSize="8" fontWeight="700" fill="var(--text-primary)" fontFamily="monospace">Single Wire: +S</text>
                <rect x="275" y="18" width="90" height="72" rx="6" fill="var(--rose-bg)" stroke="var(--rose-border)" strokeDasharray="3 3" />
                <text x="320" y="40" textAnchor="middle" fontSize="8" fontWeight="700" fill="var(--rose-text)" fontFamily="monospace">+HUM (Power)</text>
                <text x="448" y="44" textAnchor="middle" fontSize="8" fontWeight="700" fill="var(--rose-text)" fontFamily="monospace">+S + HUM</text>
                <text x="320" y="102" textAnchor="middle" fontSize="7.5" fill="var(--text-muted)">No inverted reference wire — noise travels straight to the PA.</text>
              </>
            )}
          </svg>
        </div>

        <div className="rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2.5 flex flex-wrap items-center justify-center gap-2 text-xs">
          <span className="badge-amber px-2.5 py-1 rounded font-mono font-bold">1/4&quot; TS Hi-Z (Guitar / Keys)</span>
          <span className="text-[var(--text-muted)] font-mono">→</span>
          <span className="badge-cyan px-3 py-1 rounded font-mono font-bold">DI Box [ −15/−20 dB Pad • GND Lift ]</span>
          <span className="text-[var(--text-muted)] font-mono">→</span>
          <span className="badge-emerald px-2.5 py-1 rounded font-mono font-bold">XLR Low-Z (Mic Preamp / SLink)</span>
        </div>
      </div>
    </div>
  );
}

type SendsBusId = 'LR' | 'Aux1' | 'Aux3';

interface SendsBusSpec {
  id: SendsBusId;
  label: string;
  subtitle: string;
  tapPoint: string;
  buttonActiveClass: string;
  badgeClass: string;
  accentColor: string;
  masterDb: number;
  levelsDb: [number, number, number, number];
  explanation: string;
}

const SENDS_CHANNELS = [
  { name: 'Pastor', role: 'Headset' },
  { name: 'Lead Vox', role: 'Vocal 1' },
  { name: 'Acoustic', role: 'DI Box' },
  { name: 'Keys', role: 'Stereo' },
] as const;

const SENDS_BUSES: SendsBusSpec[] = [
  {
    id: 'LR',
    label: 'LR (Main Sanctuary Speakers)',
    subtitle: 'White/Cyan Key • Audience hears this',
    tapPoint: 'Main Mix Bus',
    buttonActiveClass: 'bg-sky-700 text-white border-sky-700',
    badgeClass: 'badge-cyan',
    accentColor: '#0369a1',
    masterDb: 0,
    levelsDb: [0, -2, -6, -8],
    explanation: 'Balanced for the live room: Pastor is at 0 dB Unity, Lead Vocal sits just under, and Acoustic/Keys blend underneath without crowding the room.',
  },
  {
    id: 'Aux1',
    label: 'Aux 1 (Blue · Singer IEMs)',
    subtitle: 'Blue Key • Pre-Fader (ignores Main LR moves)',
    tapPoint: 'Pre-Fader Send',
    buttonActiveClass: 'bg-blue-700 text-white border-blue-700',
    badgeClass: 'badge-cyan',
    accentColor: '#1d4ed8',
    masterDb: 0,
    levelsDb: [-18, +4, -4, -10],
    explanation: 'Same 4 physical sliders, totally different mix! The singer wants lots of their own voice (+4 dB) and clear Acoustic for pitch, with very little Pastor speech.',
  },
  {
    id: 'Aux3',
    label: 'Aux 3 (Blue · Livestream)',
    subtitle: 'Blue Key • Post-Fader (follows Main LR + extra boost)',
    tapPoint: 'Post-Fader / Broadcast Bus',
    buttonActiveClass: 'bg-cyan-700 text-white border-cyan-700',
    badgeClass: 'badge-emerald',
    accentColor: '#0e7490',
    masterDb: 0,
    levelsDb: [+3, +1, -1, -2],
    explanation: 'Phones and laptops lack room acoustics, so the broadcast mix pushes Pastor (+3 dB), Vocal, Acoustic, and Keys higher than the room faders.',
  },
];

function dbToFaderY(db: number): number {
  const clamped = Math.max(-24, Math.min(10, db));
  const topY = 34;
  const bottomY = 178;
  return topY + ((10 - clamped) / 34) * (bottomY - topY);
}

function formatDb(db: number): string {
  if (db > 0) return `+${db} dB`;
  return `${db} dB`;
}

export function SendsOnFadersDiagram() {
  const [activeBusId, setActiveBusId] = useState<SendsBusId>('LR');
  const activeBus = SENDS_BUSES.find((bus) => bus.id === activeBusId) ?? SENDS_BUSES[0];

  return (
    <div className="panel-card rounded-xl p-4 sm:p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <div className="text-xs font-mono uppercase tracking-wider text-[var(--cyan-text)]">
            Interactive Mental Model • One set of sliders, three independent mixes
          </div>
          <h4 className="text-sm font-bold text-[var(--text-primary)]">
            How &ldquo;Sends on Faders&rdquo; Moves the Exact Same 4 Physical Faders
          </h4>
        </div>
        <span className={`px-2.5 py-1 rounded-md text-[11px] font-mono font-bold ${activeBus.badgeClass}`}>
          {activeBus.tapPoint}
        </span>
      </div>

      <div className="flex flex-wrap gap-2 no-print" role="tablist" aria-label="Mix Select Bus">
        {SENDS_BUSES.map((bus) => {
          const isSelected = bus.id === activeBus.id;
          const Icon = bus.id === 'LR' ? Volume2 : bus.id === 'Aux1' ? Headphones : Layers;
          return (
            <button
              key={bus.id}
              type="button"
              role="tab"
              aria-selected={isSelected}
              onClick={() => setActiveBusId(bus.id)}
              className={`inline-flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-semibold border transition-all ${
                isSelected
                  ? `${bus.buttonActiveClass} shadow-sm`
                  : 'bg-[var(--bg-surface)] border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              <Icon className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{bus.label}</span>
            </button>
          );
        })}
      </div>

      <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-3 overflow-x-auto">
        <svg
          viewBox="0 0 640 232"
          className="w-full min-w-[480px] h-auto"
          role="img"
          aria-label={`Sends on faders showing ${activeBus.label}`}
        >
          <rect x="8" y="8" width="624" height="216" rx="10" fill="var(--bg-surface)" stroke={activeBus.accentColor} strokeWidth="2.2" />

          {[10, 0, -6, -12, -24].map((tick) => {
            const y = dbToFaderY(tick);
            return (
              <g key={tick}>
                <line
                  x1="54"
                  y1={y}
                  x2="496"
                  y2={y}
                  stroke={tick === 0 ? activeBus.accentColor : 'var(--border-subtle)'}
                  strokeWidth={tick === 0 ? 1.4 : 0.8}
                  strokeDasharray={tick === 0 ? '4 3' : '2 4'}
                />
                <text x="46" y={y + 3.5} textAnchor="end" fontSize="9" fontWeight={tick === 0 ? '700' : '400'} fill="var(--text-muted)" fontFamily="monospace">
                  {tick > 0 ? `+${tick}` : tick}
                </text>
              </g>
            );
          })}

          {SENDS_CHANNELS.map((ch, idx) => {
            const x = 110 + idx * 106;
            const levelDb = activeBus.levelsDb[idx];
            const thumbY = dbToFaderY(levelDb);
            const activeTrackH = Math.max(0, 178 - thumbY);
            return (
              <g key={ch.name}>
                <rect x={x - 4} y="34" width="8" height="144" rx="4" fill="var(--bg-elevated)" stroke="var(--border-subtle)" strokeWidth="1" />
                <rect
                  x={x - 4}
                  y={thumbY}
                  width="8"
                  height={activeTrackH}
                  rx="4"
                  fill={activeBus.accentColor}
                  style={{ transition: 'y 420ms cubic-bezier(0.22, 1, 0.36, 1), height 420ms cubic-bezier(0.22, 1, 0.36, 1)' }}
                />
                <g style={{ transform: `translateY(${thumbY}px)`, transition: 'transform 420ms cubic-bezier(0.22, 1, 0.36, 1)' }}>
                  <rect x={x - 20} y="-10" width="40" height="20" rx="4" fill="var(--bg-elevated)" stroke={activeBus.accentColor} strokeWidth="2" />
                  <line x1={x - 14} y1="0" x2={x + 14} y2="0" stroke={activeBus.accentColor} strokeWidth="2.5" strokeLinecap="round" />
                </g>
                <text x={x} y="198" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="var(--text-primary)">{ch.name}</text>
                <text x={x} y="212" textAnchor="middle" fontSize="9" fontWeight="700" fill="var(--text-secondary)" fontFamily="monospace">
                  {formatDb(levelDb)}
                </text>
              </g>
            );
          })}

          <rect x="512" y="26" width="104" height="184" rx="8" fill="var(--bg-elevated)" stroke={activeBus.accentColor} strokeWidth="1.5" />
          <text x="564" y="47" textAnchor="middle" fontSize="8.5" fontWeight="700" fill="var(--text-secondary)" fontFamily="monospace">
            ACTIVE BUS
          </text>
          <rect x="524" y="58" width="80" height="24" rx="4" fill={activeBus.accentColor} />
          <text x="564" y="74" textAnchor="middle" fontSize="10" fontWeight="700" fill="#ffffff" fontFamily="monospace">
            {activeBus.id}
          </text>
          <text x="564" y="106" textAnchor="middle" fontSize="8" fill="var(--text-secondary)">Master Fader</text>
          <text x="564" y="122" textAnchor="middle" fontSize="11" fontWeight="700" fill="var(--text-primary)" fontFamily="monospace">
            {formatDb(activeBus.masterDb)}
          </text>
          <text x="564" y="152" textAnchor="middle" fontSize="7.5" fill="var(--text-muted)">Same hardware.</text>
          <text x="564" y="165" textAnchor="middle" fontSize="7.5" fill="var(--text-muted)">Different mix</text>
          <text x="564" y="178" textAnchor="middle" fontSize="7.5" fill="var(--text-muted)">stored inside</text>
          <text x="564" y="191" textAnchor="middle" fontSize="7.5" fill="var(--text-muted)">the SQ-5 DSP.</text>
        </svg>
      </div>

      <div className="console-elevated rounded-lg p-3.5 text-xs text-[var(--text-secondary)] space-y-1">
        <div className="font-bold text-[var(--text-primary)]">{activeBus.subtitle}</div>
        <p className="leading-relaxed">{activeBus.explanation}</p>
      </div>
    </div>
  );
}
