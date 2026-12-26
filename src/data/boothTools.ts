import type {
  ChecklistItem,
  GlossaryEntry,
  MentorHuddleCard,
  MicGuideEntry,
  TranslatorEntry,
} from '../types/domain';

export interface FrequencyGuideEntry {
  range: string;
  name: string;
  character: string;
  problemSign: string;
  fix: string;
}

export interface SQ5QuickRefSection {
  category: string;
  items: { label: string; detail: string }[];
}

export interface SituationalFlashcard {
  id: string;
  tag: string;
  prompt: string;
  answer: string;
  sq5Habit: string;
}

export const SITUATIONAL_FLASHCARDS: SituationalFlashcard[] = [
  {
    id: 'sit-mute-flash-length',
    tag: 'Mute Diagnostics',
    prompt: 'A channel strip’s red MUTE light is flashing instead of glowing solid. What do solid red, a short flash, and a long flash mean?',
    answer: 'Solid red = local strip mute only. Short flash = muted by a parent Mute Group (MG 1–8 exist; SK2/3/4/8 control MG 1–4) or DCA mute only. Long flash = BOTH local mute AND parent MG/DCA mute are active — so the strip stays muted even after the parent releases!',
    sq5Habit: 'Check SoftKeys SK2/3/4/8 (MG 1–4; up to MG 8 exist), DCA 1–5, and watch for long flashes before unmuting.',
  },
  {
    id: 'sit-usb-trim',
    tag: 'Preamp vs. Trim',
    prompt: 'You select a channel and the Processing screen shows a digital "Trim" knob with no analog Gain or +48V Phantom Power. Why?',
    answer: 'That channel is patched to a USB source (like Virtual Soundcheck or USB-B playback) rather than a physical Local or SLink preamp socket. Digital streams cannot adjust mic gain or send +48V.',
    sq5Habit: 'Check I/O > Inputs and the scribble strip badge (USB vs. SLK/LOC) to confirm Sunday Live patching.',
  },
  {
    id: 'sit-pastor-rf-no-af',
    tag: 'Wireless Fault',
    prompt: 'The Pastor starts speaking, the room is silent, and the wireless receiver shows FULL RF bars but ZERO AF audio bars. What is the fault?',
    answer: 'The beltpack is powered on and transmitting a clean radio carrier (RF ok), but no audio is entering it (AF zero). Usually the beltpack hardware mute switch is on or the headset cable popped loose.',
    sq5Habit: 'Mute Ch 1, smoothly unmute backup Handheld Ch 2, and signal the runner to check the beltpack mute/cable.',
  },
  {
    id: 'sit-48v-unmuted-pop',
    tag: 'Safety Rule',
    prompt: 'You realize Drum Overheads need +48V Phantom Power right after soundcheck started. What must you do BEFORE tapping +48V?',
    answer: 'Mute the channel (or pull the fader all the way down) before toggling +48V ON or OFF. Enabling phantom power unmuted sends a loud transient pop straight through the sanctuary PA and musicians’ in-ears.',
    sq5Habit: 'Mute first -> toggle +48V -> wait 2 seconds for capacitor charge to settle -> unmute calmly.',
  },
  {
    id: 'sit-lr-vs-aux-color',
    tag: 'Mix Select',
    prompt: 'You move the Lead Vocal fader up during a chorus and the room does not change at all, but the singer grabs their earpiece. What happened?',
    answer: 'You left Mix Select on a blue Aux bus instead of returning to Main LR. Your faders were controlling the musician’s IEM monitor send, not the sanctuary speakers.',
    sq5Habit: 'Verify the far-right LR key (beside the Master scribble strip) glows bright white/cyan-blue — not a lower Mix 1–12 Aux key in blue — before riding house faders.',
  },
  {
    id: 'sit-sk2-rhythm-keys',
    tag: 'Service Transition',
    prompt: 'Worship ends and the pastor steps up to pray over soft piano. Which SoftKey silences the band without killing the keys pad?',
    answer: 'Press SK2 (Rhythm Mute / MG 1). In the canonical Sunday layout, MG 1 mutes Acoustic, Electric, and Bass while intentionally excluding Keys (ch6) so prayer transitions stay seamless.',
    sq5Habit: 'Pair SK2 (Rhythm), SK3 (Vocals), and SK4 (Drums) cleanly as the band steps off—keep Keys outside MG 1.',
  },
  {
    id: 'sit-sk7-scenes',
    tag: 'Scene Control',
    prompt: 'You tap SK7 during service. Which scenes does it step through, and why is it safe?',
    answer: 'In the simulator / Bitfocus Companion, SK7 ("Next Service Scene") wraps strictly through the live service scenes (1 -> 2 -> 3 -> 1) instead of dumping into rehearsal. Native SQ-5 SoftKeys cannot skip Scene 4 while looping 1–3 — park Virtual Soundcheck at Scene 99+! Paired with Global Filter and Channel Safes, it won’t wreck gains or Pastor Ch 1.',
    sq5Habit: 'Confirm Global Filter blocks Preamps/I/O/Aux Sends and Ch 1 sits in Channel Safes before relying on SK7.',
  },
  {
    id: 'sit-slink-led',
    tag: 'Stagebox Link',
    prompt: 'No stage mics show signal. You check the rear SLink port and I/O screen: what does a dark LED mean versus a flashing red/yellow sync warning?',
    answer: 'A completely dark LED means no physical link (unplugged, damaged, or unshielded EtherCON cable, or stagebox powered off). Flashing red/yellow indicates a cable fault, noise/CRC drops, or sample-rate clock mismatch (e.g., DX168 96 kHz vs. AR2412 48 kHz).',
    sq5Habit: 'Check stagebox power and shielded STP EtherCON seating first; confirm solid green sync on I/O > SLink.',
  },
  {
    id: 'sit-ac-pedalboard-hum',
    tag: 'Noise & Ground',
    prompt: 'The electric or acoustic guitarist plugs a powered pedalboard into a stage DI and a steady 60 Hz buzz fills the room. What is the fastest safe fix?',
    answer: 'That is a classic ground loop between the AC wall power feeding the pedalboard and the console audio ground. Flip the GND LIFT switch on the DI box to break the audio shield loop safely—never lift or tape AC power ground pins.',
    sq5Habit: 'Flip DI GND LIFT first; keep AC safety grounds intact and run balanced XLR back to the stagebox.',
  },
  {
    id: 'sit-e945-null',
    tag: 'Mic Physics',
    prompt: 'A singer on a supercardioid mic (like a Sennheiser e945) is getting feedback from a floor wedge parked directly behind the mic stand at 180°. Why?',
    answer: 'Unlike a cardioid mic (whose dead spot is straight behind at 180°), a supercardioid mic has a narrow rear pickup lobe at 180° and its deepest rejection nulls off to the sides at ~125°.',
    sq5Habit: 'Angle floor wedges to the 125° rear-sides of supercardioid mics—never dead-center at 180° behind the stand.',
  },
  {
    id: 'sit-sq-drive-vs-usbb',
    tag: 'USB Modes',
    prompt: 'You switch Setup > Audio > USB to SQ-Drive to record the sermon on a thumb drive, and your OBS computer livestream immediately goes dead. Why?',
    answer: 'SQ-Drive (top-right USB-A port, below ST3 in and above Phones) and USB-B (rear computer port) are mutually exclusive on the SQ-5—only one can be active at a time. Switching to SQ-Drive disables the USB-B audio feed to OBS.',
    sq5Habit: 'If OBS streams over USB-B, leave USB Mode on USB-B during service and record stereo inside OBS or a dedicated analog/Dante recorder.',
  },
  {
    id: 'sit-click-in-lr',
    tag: 'Live Rescue',
    prompt: 'A sharp "1-2-3-4" click track accidentally blasts into the sanctuary mains right as the song begins. What happens if you yank the Click fader to -∞ in 0.1 seconds?',
    answer: 'The click vanishes from the sanctuary immediately, AND because the musicians’ IEM Auxes (Aux 1–2) run Pre-Fader, the band keeps hearing their click completely uninterrupted so they stay in time.',
    sq5Habit: 'Yank the Click fader to -∞ (or unassign from LR via Assign) without hitting MUTE—MUTE would kill the band’s ears too.',
  },
  {
    id: 'sit-global-filter-vs-safes',
    tag: 'Scene Safety',
    prompt: 'On the Scenes screen, you see a parameter listed as "BLOCKED" by Global Filter. How does that differ from adding Ch 1 (Pastor) to Channel Safes?',
    answer: 'Global Filter blocks a whole parameter CATEGORY (like Preamp Gains, I/O Patch, or Aux Sends) across every channel on every recall. Channel Safes locks one entire individual CHANNEL (Ch 1) so no scene can touch its mute, fader, or EQ.',
    sq5Habit: 'Use Global Filter for board-wide protections (Preamps, I/O, Aux Sends) and Channel Safes for VIP live channels.',
  },
  {
    id: 'sit-gate-soft-prayer',
    tag: 'Dynamics Trap',
    prompt: 'During a quiet closing prayer, the Pastor’s words randomly chop off and drop out between sentences. You spot the Gate LED glowing red (engaged/attenuating)—and the threshold reads -10 dB on SQ-5. Why?',
    answer: 'On the SQ-5’s -18 dBFS nominal meter scale, a threshold of -10 dB actually sits around -28 dBFS—much higher than soft whispered speech! A vocal gate clamps shut the moment a speaker drops their voice.',
    sq5Habit: 'Leave Gates OFF on Pastor and speaking mics so soft prayers, sighs, and tender moments always breathe naturally.',
  },
  {
    id: 'sit-pafl-stuck-on',
    tag: 'Headphone Check',
    prompt: 'Mid-service, your booth headphones and the 12-segment stereo meter right of the screen only show the Kick drum—even though the full band is playing in the room. What button is stuck ON?',
    answer: 'Amber PAFL is still engaged on the Kick channel strip. PAFL hijacks your headphones and main meter tower to solo that source, without altering what the congregation hears in Main LR.',
    sq5Habit: 'Clear any lit amber PAFL button immediately after checking a mic so your headphones and meter return to Main LR.',
  },
];

export const CHECKLIST_ITEMS: ChecklistItem[] = [
  // Power & SLink
  {
    id: 'chk-pwr-1',
    category: 'Power & SLink',
    text: 'Power on SQ-5, our AR2412 stagebox, and wireless rack BEFORE turning on PA amplifiers.',
    detail: 'Prevents turn-on thumps through sanctuary mains and subwoofers.',
  },
  {
    id: 'chk-pwr-2',
    category: 'Power & SLink',
    text: 'Verify SLink connection indicator is solid green on the I/O screen.',
    detail: 'Confirm 48 kHz dSNAKE sync to our AR2412 (auto SRC to SQ-5 96 kHz core) with zero clock errors.',
  },
  {
    id: 'chk-pwr-3',
    category: 'Power & SLink',
    text: 'Confirm I/O Input Patch is Sunday Live (Local 1/2/15 + SLink 1–9), NOT USB 1–12 VSC—and match USB Mode to your rig.',
    detail: 'If OBS streams over USB-B, Sunday Live stays on USB-B (with Local/SLink inputs!). Only switch to SQ-Drive if your livestream uses analog/Dante outputs instead of USB-B.',
  },
  {
    id: 'chk-pwr-4',
    category: 'Power & SLink',
    text: 'Recall your baseline "Sunday Worship" Scene and verify Layer A + LR Mix Select are active.',
    detail: 'Check that Global Filter protects Preamp Gains, I/O Patch, and Aux Sends (and Channel Safes protect Ch 1 Pastor).',
  },
  {
    id: 'chk-pwr-5',
    category: 'Power & SLink',
    text: 'Power on sanctuary PA amplifiers / powered speakers and play walk-in music to verify L/R & Subs.',
    detail: 'Walk the room to confirm both left and right hangs are firing evenly.',
  },

  // Wireless & Mics
  {
    id: 'chk-mic-1',
    category: 'Wireless & Mics',
    text: 'Install fresh AA batteries (or 100% charged packs) in the wireless Pastor Headset beltpack and any wireless vocal mics (Ch 2 backup SM58 is wired!).',
    detail: 'Never start a Sunday service on less than 75% battery.',
  },
  {
    id: 'chk-mic-2',
    category: 'Wireless & Mics',
    text: 'Verify strong RF bars and clean AF audio on every wireless receiver.',
    detail: 'Confirm Pastor beltpack hardware mute switch is locked/off.',
  },
  {
    id: 'chk-mic-3',
    category: 'Wireless & Mics',
    text: 'Check +48V Phantom Power on condensers (Overheads, Choir, Room Mics) and Active DIs.',
    detail: 'Keep +48V OFF on wireless receivers and Media PC channels.',
  },
  {
    id: 'chk-mic-4',
    category: 'Wireless & Mics',
    text: 'Verify Pastor Headset capsule placement (corner of mouth, behind breath stream) & backup Handheld ready on Ch 2.',
    detail: 'Test Pastor mic at preaching position for Gain-Before-Feedback.',
  },
  {
    id: 'chk-mic-5',
    category: 'Wireless & Mics',
    text: 'Line-check all stage mics, DIs, and Media PC playback before the worship team arrives.',
    detail: 'Test DI Ground Lift switches if any 60 Hz hum appears.',
  },

  // IEMs & SQ4You
  {
    id: 'chk-iem-1',
    category: 'IEMs & SQ4You',
    text: 'Verify dedicated booth Wi-Fi router (5 GHz) is online and SQ-MixPad connects (up to 3 connections on current firmware; 2 on older V1.4 docs).',
    detail: 'Keep congregation off the booth router SSID.',
  },
  {
    id: 'chk-iem-2',
    category: 'IEMs & SQ4You',
    text: 'Confirm all IEM Auxes (Aux 1–2+) are set to Pre-Fader (Post-EQ source tap) and Aux Masters are unmuted at 0 dB.',
    detail: 'Verify protective Limiters are active on every IEM Aux Master (+16/+17 dB SQ-5 threshold = -2/-1 dBFS, NOT -1 dB!).',
  },
  {
    id: 'chk-iem-3',
    category: 'IEMs & SQ4You',
    text: 'Verify our 8 × ME-500 + 3 × ME-1 personal mixers (11 total) are powered and linked via the AR2412 Monitor port.',
    detail: 'ME-500 (16-ch) covers band/vocals and ME-1 (40-ch) covers Worship Leader, MD, and Drummer via ME-U PoE hub or daisy-chain; confirm global Direct Out tap is Post-Preamp or Post-EQ.',
  },
  {
    id: 'chk-iem-4',
    category: 'IEMs & SQ4You',
    text: 'Confirm Talkback mic routes ONLY to stage IEMs/wedges and is unassigned from LR & Livestream.',
    detail: 'Test Talkback (SK5) with the Worship Leader before doors open.',
  },

  // Livestream Check
  {
    id: 'chk-ls-1',
    category: 'Livestream Check',
    text: 'Press amber PAFL on Aux 3 (Livestream) and monitor on closed-back headphones during rehearsal.',
    detail: 'Verify drums, vocals, keys, guitars, bass, and Pastor all hit the broadcast bus.',
  },
  {
    id: 'chk-ls-2',
    category: 'Livestream Check',
    text: 'If streaming via USB-B, verify OBS / encoder receives stereo USB-B audio targeting -14 LUFS integrated / -1.0 dBTP max true peak.',
    detail: 'Check audio-to-video lip-sync delay on a 20-second local test recording.',
  },
  {
    id: 'chk-ls-3',
    category: 'Livestream Check',
    text: 'Confirm Congregation Room Mics are unassigned from LR and blended softly into Livestream Aux.',
    detail: 'Pull room mics down -10 dB during the sermon.',
  },
  {
    id: 'chk-ls-4',
    category: 'Livestream Check',
    text: 'Verify MG 1 (Rhythm / SK2 — excludes Keys so ch6 stays live for prayer!), MG 2 (Vocals / SK3), MG 3 (Drums / SK4), and MG 4 (Media / SK8) silence cleanly.',
    detail: 'Keep FX Returns pulled down during speaking; confirm Keys (ch6) stays outside MG 1 for smooth prayer transitions.',
  },

  // Post-Service
  {
    id: 'chk-post-1',
    category: 'Post-Service',
    text: 'Stop SQ-Drive recording cleanly before ejecting the USB stick; separately stop OBS / USB-B capture on the computer.',
    detail: 'Wait for SQ-Drive status to show Stopped so WAV headers close properly before pulling the thumb drive.',
  },
  {
    id: 'chk-post-2',
    category: 'Post-Service',
    text: 'Power OFF sanctuary PA amplifiers FIRST, then deselect active view (no physical Home button) to Home > Shut Down.',
    detail: 'Never pull the SQ-5 power cord while amps are still on or before the shutdown confirmation finishes.',
  },
  {
    id: 'chk-post-3',
    category: 'Post-Service',
    text: 'Power off wireless transmitters, dock rechargeables, save a fresh USB Show backup if changed, and cover the SQ-5.',
    detail: 'Save Show backups under Utility > Data > Shows before shutting down.',
  },
];

export const MIC_GUIDE_ENTRIES: MicGuideEntry[] = [
  {
    id: 'mic-pastor-headset',
    source: 'Pastor Headset / Earset',
    category: 'Speaking',
    recommendedMic: 'Countryman E6 (Omni) / DPA 4066 (Omni Earset)',
    hpfHz: '110–130 Hz (18 or 24 dB/oct)',
    eqCuts: 'Cut 250–400 Hz (-2 to -4 dB mud), narrow notch feedback peaks (2–4 kHz), tame 6–7 kHz sibilance',
    eqBoosts: 'Gentle +1.5 dB at 3–4 kHz only if voice lacks clarity',
    compression: '3.5:1 ratio, 8 ms attack, 150 ms release, 3–4 dB GR on emphasis (SQ-5 thr around -2 dB)',
    sq5Tip: 'Assign to DCA 4 (Speaking) and Channel Safes; ring out gently with the SQ-5 PEQ RTA overlay before service.',
  },
  {
    id: 'mic-pastor-lav',
    source: 'Pastor Lavalier',
    category: 'Speaking',
    recommendedMic: 'Shure WL185 / Sennheiser MKE 2 (Chest Clip)',
    hpfHz: '120–140 Hz (18 dB/oct)',
    eqCuts: 'Cut 200–350 Hz (-3 to -5 dB chest resonance), cut 500–800 Hz if boxy',
    eqBoosts: '+2 dB wide boost at 3.5–5 kHz to restore presence lost at chest distance',
    compression: '3:1 ratio, 10 ms attack, 150 ms release, 2–3 dB GR max',
    sq5Tip: 'Clip dead-center on sternum 6–8" below chin; keep under DCA 4 (Speaking) and un-gated so soft prayers breathe.',
  },
  {
    id: 'mic-pulpit',
    source: 'Pulpit Gooseneck',
    category: 'Speaking',
    recommendedMic: 'Shure MX418 / Earthworks FM360 (+48V)',
    hpfHz: '120–150 Hz (18 or 24 dB/oct)',
    eqCuts: 'Cut 250–400 Hz (pulpit wood resonance) and 1–2 kHz if hollow',
    eqBoosts: '+1 to +2 dB at 4 kHz for crisp articulation',
    compression: '3:1 ratio, 10 ms attack, 120 ms release, 2–4 dB GR',
    sq5Tip: 'Mute when unused! Group with speaking mics in DCA 4 (Speaking) and add to Utility > AMM for multi-mic readings.',
  },
  {
    id: 'mic-lead-vocal',
    source: 'Lead Vocal',
    category: 'Vocals',
    recommendedMic: 'Shure Beta 58A / SM58 / sE V7 / KSM9',
    hpfHz: '100–120 Hz (12 or 18 dB/oct)',
    eqCuts: 'Cut 200–350 Hz (-2 to -4 dB proximity mud), notch 2.5–4 kHz if harsh when belting',
    eqBoosts: '+2 dB wide High Shelf at 8–10 kHz for modern worship air',
    compression: '4:1 ratio, 5 ms attack, 100 ms release, 4–6 dB GR on choruses (SQ-5 thr around 0 dB = -18 dBFS)',
    sq5Tip: 'Assign to DCA 1 (Vocals) and MG 2 (Vocals). Send Post-Fader to FX 1 (Vocal Plate, Band 1 Low Shelf cut ~250–350 Hz — FX Returns have 4-band PEQ only, no HPF) and FX 2 (Tap Delay).',
  },
  {
    id: 'mic-bgv',
    source: 'Background Vocals (BGVs)',
    category: 'Vocals',
    recommendedMic: 'Shure SM58 / Beta 58A / sE V7',
    hpfHz: '120–150 Hz (18 dB/oct)',
    eqCuts: 'Cut 250–400 Hz (-3 dB) and gently dip 2.5–3 kHz (-2 dB) so Lead Vocal owns center stage',
    eqBoosts: '+1.5 dB shelf at 8 kHz for shimmer',
    compression: '3.5:1 ratio, 5 ms attack, 100 ms release, 4–6 dB GR to keep harmonies tucked smoothly',
    sq5Tip: 'Assign to DCA 1 (Vocals) and MG 2 (Vocals); pan BGVs slightly left/right in the Livestream Aux.',
  },
  {
    id: 'mic-kick',
    source: 'Kick Drum',
    category: 'Drums',
    recommendedMic: 'Shure Beta 52A / Audix D6 / Beta 91A (condenser — requires +48V!)',
    hpfHz: 'OFF (or 30 Hz, 12 dB/oct)',
    eqCuts: 'Cut 250–450 Hz (-4 to -7 dB cardboard boxiness)',
    eqBoosts: '+3 dB at 55–65 Hz (sub thump), +3 dB at 3–5 kHz (beater click)',
    compression: '4:1 ratio, slow 25–30 ms attack (preserves punch), fast 80 ms release, 3–5 dB GR',
    sq5Tip: 'Assign to DCA 3 (Drums) and MG 3 (Drums). Engage Gate (20 dB depth attenuation — SQ-5 reads 0–60 dB positive), check -20 dB Pad if hot, and verify Ø polarity against Overheads.',
  },
  {
    id: 'mic-snare',
    source: 'Snare Drum',
    category: 'Drums',
    recommendedMic: 'Shure SM57 / Audix i5',
    hpfHz: '80–100 Hz (12 or 18 dB/oct)',
    eqCuts: 'Cut 400–600 Hz (-3 dB ring/honk)',
    eqBoosts: '+2 dB at 180–220 Hz (body), +2.5 dB at 4–6 kHz (crack)',
    compression: '3.5:1 ratio, 20 ms attack, 80 ms release, 3–4 dB GR',
    sq5Tip: 'Assign to DCA 3 (Drums) and MG 3 (Drums). Use a gentle Gate (18 dB depth attenuation) and send lightly to a short Drum Plate.',
  },
  {
    id: 'mic-overheads',
    source: 'Drum Overheads',
    category: 'Drums',
    recommendedMic: 'Matched Small-Diaphragm Condensers (+48V)',
    hpfHz: '150–250 Hz (3-mic kit, 200 Hz default; 250–400 Hz with close-miked toms), 18 or 24 dB/oct',
    eqCuts: 'Cut 2.5–4 kHz (-2 to -3 dB if cymbals sound harsh or splashy)',
    eqBoosts: '+1.5 dB gentle shelf at 10–12 kHz for air',
    compression: 'Off or light 2:1 gluing on Drum Group',
    sq5Tip: 'Assign to DCA 3 (Drums) and MG 3 (Drums). Gang L/R together and hard-pan in Livestream Aux; keep narrower in wide rooms.',
  },
  {
    id: 'mic-bass-di',
    source: 'Bass Guitar DI',
    category: 'Instruments',
    recommendedMic: 'Radial J48 Active DI (220 kΩ, +48V) or SansAmp',
    hpfHz: '35–40 Hz (12 dB/oct)',
    eqCuts: 'Cut 180–250 Hz (-2 to -3 dB) if fighting Kick or sounding muddy',
    eqBoosts: '+2 dB at 80–100 Hz (weight), +2 dB at 700–900 Hz (finger definition on small speakers)',
    compression: '4:1 ratio, 10 ms attack, 120 ms release, 4–6 dB GR for rock-steady foundation',
    sq5Tip: 'Assign to DCA 2 (Band) and MG 1 (Rhythm). Carve slightly around Kick’s 60 Hz peak so Kick and Bass lock together.',
  },
  {
    id: 'mic-electric-gtr',
    source: 'Electric Guitar',
    category: 'Instruments',
    recommendedMic: 'Line 6 Helix / Kemper Stereo DI or SM57 on Cab',
    hpfHz: '90–110 Hz (12 or 18 dB/oct)',
    eqCuts: 'Cut 250–400 Hz (mud) and 2.5–3.5 kHz (-2 dB to make room for vocals); LPF around 7–8 kHz',
    eqBoosts: 'Usually none needed—modelers already sit bright',
    compression: 'Light 2.5:1 (distorted guitar is already naturally compressed)',
    sq5Tip: 'Assign to DCA 2 (Band) and MG 1 (Rhythm). Pan stereo modelers wide in Livestream & IEMs so vocals lead down the center.',
  },
  {
    id: 'mic-acoustic-di',
    source: 'Acoustic Guitar DI',
    category: 'Instruments',
    recommendedMic: 'Radial J48 (220 kΩ) / LR Baggs Para DI (10 MΩ for passive piezos, +48V)',
    hpfHz: '85–100 Hz (12 or 18 dB/oct)',
    eqCuts: 'Cut 180–250 Hz (-3 dB boominess) and 1.5–2.5 kHz (-2 to -3 dB piezo quack)',
    eqBoosts: '+2 dB shelf at 8–10 kHz for crisp pick sheen',
    compression: '3:1 ratio, 10 ms attack, 100 ms release, 3–4 dB GR to even out strumming vs. fingerpicking',
    sq5Tip: 'Assign to DCA 2 (Band) and MG 1 (Rhythm). Flip DI GND LIFT immediately if any 60 Hz hum appears.',
  },
  {
    id: 'mic-keys',
    source: 'Keys / Synth / Pads',
    category: 'Instruments',
    recommendedMic: 'Radial JDI Stereo Passive DI (No +48V needed)',
    hpfHz: '50–80 Hz (12 dB/oct; 100 Hz / 18 dB/oct with Bass)',
    eqCuts: 'Cut 250–400 Hz (-2 to -3 dB) when full band plays so piano left-hand doesn’t crowd Bass/Vocals',
    eqBoosts: '+1.5 dB at 4–6 kHz for piano hammer clarity',
    compression: 'Light 2.5:1, 15 ms attack, 150 ms release, 2–3 dB GR',
    sq5Tip: 'Assign to DCA 2 (Band) and NOT MG 1 (so ch6 Keys stays live for prayer under SK2!). Real SQ-5 stereo-links odd/even pairs in Setup > Mixer Config > Input Stereo (reconfigures XCVI DSP with a brief audio interrupt — never mid-service!).',
  },
  {
    id: 'mic-media-pc',
    source: 'Media PC / ProPresenter Playback',
    category: 'Playback',
    recommendedMic: 'Radial ProAV2 Stereo DI or USB-B Return (NO +48V!)',
    hpfHz: '35–40 Hz (12 dB/oct)',
    eqCuts: 'Usually flat; slight dip at 200 Hz if announcement videos sound boomy',
    eqBoosts: 'None—commercial videos are already mastered',
    compression: 'Pick one per strip: gentle 3:1 comp (+12 dB SQ-5 thr = -6 dBFS) on strip, OR 10:1+ peak limiter (+16/+17 dB = -2/-1 dBFS) via RackExtra insert or downstream Aux/OBS (not both in one strip)',
    sq5Tip: 'Assign to DCA 5 (Media) and MG 4 (Media). Route Post-Fader into Aux 3 (Livestream) so online viewers hear videos too!',
  },
];

export const FREQUENCY_CHEAT_SHEET: FrequencyGuideEntry[] = [
  {
    range: '20 – 60 Hz',
    name: 'Sub Bass',
    character: 'Felt more than heard; physical chest weight and floor rumble.',
    problemSign: 'Rumble from footsteps, HVAC, mic pops, or muddy sub overload.',
    fix: 'High-pass everything except Kick, Bass, and Synth Subs; keep Subs clean.',
  },
  {
    range: '60 – 120 Hz',
    name: 'Bass / Fundamental',
    character: 'Punch of the Kick drum, warmth of Bass guitar, bottom of male vocals.',
    problemSign: 'Boomy sanctuary resonance where Kick and Bass blur together.',
    fix: 'HPF vocals at 100–120 Hz; give Kick 60 Hz and Bass 80–100 Hz so they don’t clash.',
  },
  {
    range: '120 – 250 Hz',
    name: 'Warmth / Mud',
    character: 'Body of vocals, snare, acoustic guitar, and piano.',
    problemSign: 'Thick, cloudy, "blanket over the speakers" sound.',
    fix: 'Cut -2 to -4 dB around 200–250 Hz on vocals, acoustics, and keys during full-band worship.',
  },
  {
    range: '250 – 500 Hz',
    name: 'Low-Mid / Boxiness',
    character: 'Woodiness on drums and lower vocal fullness.',
    problemSign: 'Cardboard kick drum, hollow/nasal pastor headset, crowded mix.',
    fix: 'Carve -3 to -6 dB at 300–400 Hz on Kick, Snare, and boxy headsets.',
  },
  {
    range: '500 Hz – 2 kHz',
    name: 'Midrange / Honk',
    character: 'Guitar bite, snare snap, nasal vocal overtones.',
    problemSign: 'Megaphone/honky tone or piezo acoustic "quack" around 1.5–2 kHz.',
    fix: 'Use gentle narrow cuts (-2 to -3 dB) where instruments sound honky.',
  },
  {
    range: '2 – 5 kHz',
    name: 'Presence / Harshness',
    character: 'Speech intelligibility, vocal focus, snare crack, guitar edge.',
    problemSign: 'Piercing ear fatigue, harsh belted vocals, and most sanctuary feedback.',
    fix: 'Notch narrow feedback spikes with SQ-5 RTA; dip 2.5–3.5 kHz on guitars so vocals lead.',
  },
  {
    range: '5 – 20 kHz',
    name: 'Sibilance & Air',
    character: '5–8 kHz holds "S"/"T" consonants; 10–16 kHz adds open shimmer and cymbal sheen.',
    problemSign: 'Sharp, spitting "S" sounds on Pastor/Vocals or brittle cymbals.',
    fix: 'Cut narrowly at 5–8 kHz for sibilance; use a gentle wide High Shelf (+1.5–2 dB) at 10–16 kHz for singing/cymbal air (skip on speaking headsets).',
  },
];

export const SQ5_QUICK_REF: SQ5QuickRefSection[] = [
  {
    category: 'Surface Colors, Keys & Shortcuts',
    items: [
      { label: 'Strip Button Colors', detail: 'SEL = green (selects onto screen), MUTE = red (silences channel), PAFL = amber (headphone solo/meter).' },
      { label: 'Touch & Turn Knob', detail: 'Directly below Talk and the 12-segment meter on the bottom-right bezel row (immediately right of I/O)—tap any yellow-highlighted box, then spin Touch & Turn.' },
      { label: 'Canonical SoftKeys (SK1–8)', detail: 'Soft 1–6 (lower-left L-shape: 1–3 vertical, 4–6 bottom row) & Soft 7–8 (lower-right side-by-side under GEQ Fader Flip): SK1 Tap Tempo, SK2 Rhythm Mute (MG1, no Keys), SK3 Vox Mute (MG2), SK4 Drums Mute (MG3), SK5 Talkback, SK6 SQ-Drive Rec, SK7 Next Service Scene (simulator/Companion 1→2→3→1; native SQ-5 can’t skip Scene 4 — park VSC at 99+), SK8 Media Mute (MG4). Edit under Setup > Surface > Soft Controls.' },
      { label: 'Canonical DCAs & Scribble Colors', detail: 'DCA 1 Vocals (Amber), DCA 2 Band (Emerald/Violet), DCA 3 Drums (Rose), DCA 4 Speaking (Cyan), DCA 5 Media (Slate).' },
      { label: 'Reset / Assign / Copy Shortcuts', detail: 'On the far-left vertical modifier strip (above Layers A–F): hold Reset + tap parameter (or hold Reset + nudge fader UP = 0 dB, DOWN = -∞); hold Assign + Mix Select + tap SEL; hold Copy/Paste + SEL.' },
    ],
  },
  {
    category: 'Tap Points, Comp Scale & AMM',
    items: [
      { label: 'IEM Auxes (Aux 1–2+)', detail: 'Set Pre-Fader with Post-EQ source tap so FOH fader rides and bus compression never disturb musicians.' },
      { label: 'Livestream Aux (Aux 3)', detail: 'Set Post-Fader / Post-Delay source tap; OBS / stream encoder handles -14 LUFS integrated metering and -1.0 dBTP true-peak limiting (SQ-5 uses sample-peak dBFS).' },
      { label: 'Comp Threshold Scale', detail: 'SQ-5 compressor thresholds range -46 dB to +18 dB where 0 dB = -18 dBFS nominal operating level.' },
      { label: 'AMM Automixer Path', detail: 'Utility > AMM on hardware (2×24 or 1×48 D-Classic gain sharing). Assign spoken mics only—never singing vocals.' },
      { label: 'Our Stagebox & ME Rig', detail: 'AR2412 (24×12, 48 kHz dSNAKE, dedicated Monitor port) feeds 8 × ME-500 (band/vocals) + 3 × ME-1 (WL, MD, Drummer) with global Direct Out tap at Post-Preamp or Post-EQ. (Note: DX168 has NO ME port.)' },
    ],
  },
  {
    category: 'Scene Safety, Firmware & Shutdown',
    items: [
      { label: '3-Tier Scene Protection', detail: 'Global Filter (system-wide categories), Recall Filter (per-scene blocks), and Channel Safes (VIP channels like Ch 1 Pastor).' },
      { label: 'Recall Confirmation & Lock', detail: 'Enable Setup > Surface > Surface Prefs > Confirm Scene Operations (direct SoftKey recalls bypass that popup!); lock console via Home > Lock (Setup > Users configures profiles, passwords, and permissions).' },
      { label: 'Show Backup & Firmware', detail: 'Utility > Data > Shows for USB backups; Utility > USB Utility > Firmware Update for SQ-5 OS updates.' },
      { label: 'Safe Power-Down Sequence', detail: 'Power OFF sanctuary PA amplifiers FIRST, then deselect active view (no physical Home button) to Home > Shut Down.' },
    ],
  },
  {
    category: 'USB, Soft Controls & Virtual Soundcheck',
    items: [
      { label: 'SQ-Drive USB Stick Prep', detail: 'Use a high-speed FAT32 USB stick (SQ-5 formats up to 2 TB under Utility > USB Utility with USB Mode = SQ-Drive; FAT32 caps single WAV files at 4 GB) for stereo or 16-ch @ 96 kHz / 32-ch @ 48 kHz recording.' },
      { label: 'USB-B Multitrack', detail: '32×32 audio over rear USB-B at 96 kHz (or 48 kHz when sharing with OBS/Zoom).' },
      { label: 'Patch Library Swap', detail: 'I/O > Library — save "01_Sunday_Live" (Local 1/2/15 + SLink 1–9) and "02_VSC_USB_32" for quick switching.' },
      { label: 'Sunday Morning Check', detail: 'Confirm I/O > Inputs is Sunday Live (Local/SLink, NOT USB 1–12 VSC). Keep USB-B if OBS streams over USB-B; switch to SQ-Drive only for analog/Dante streams.' },
    ],
  },
];

export const GLOSSARY_ENTRIES: GlossaryEntry[] = [
  // SQ-5 Buttons & Screen (13 entries)
  {
    id: 'glos-sel',
    term: 'SEL (Select)',
    shortLabel: 'Green SEL Button',
    category: 'SQ-5 Buttons & Screen',
    plainEnglish:
      'The green-lit "spotlight" button on every channel strip. Pressing SEL does not change how the room sounds at all—it simply opens that channel on the touchscreen and top knobs so you can adjust its Gain, EQ, or Compressor.',
    sundayExample:
      'If the pastor’s voice sounds boomy, press SEL on the Pastor channel until it glows green so the screen shows their EQ instead of whichever drum or guitar you looked at five minutes ago.',
  },
  {
    id: 'glos-mute',
    term: 'MUTE',
    shortLabel: 'Red MUTE Button',
    category: 'SQ-5 Buttons & Screen',
    plainEnglish:
      'An instant on/off switch for a channel. When the button glows solid red, that microphone or instrument is silenced everywhere—in the sanctuary speakers, stage monitors, and livestream—without losing your slider position.',
    sundayExample:
      'When the worship band finishes playing and walks off stage for the sermon, muting their channels keeps stray coughs and guitar hum out of the room while remembering your exact worship slider levels for the closing song.',
  },
  {
    id: 'glos-pafl',
    term: 'PAFL',
    shortLabel: 'Amber Solo Button',
    category: 'SQ-5 Buttons & Screen',
    plainEnglish:
      'The amber "solo in my headphones" button. Pressing PAFL sends that single channel (or Aux mix) directly to your booth headphones and the 12-segment stereo L/R meter right of the screen (with its PAFL LED)—completely without changing anything the congregation hears in the room.',
    sundayExample:
      'During pre-service warmup, you can press PAFL on a guest singer’s muted mic to check their input level in your headphones and set their Gain before unmuting them—then press PAFL again to turn it off.',
  },
  {
    id: 'glos-layers',
    term: 'Layers (A–F)',
    shortLabel: 'Layer Keys A–F',
    category: 'SQ-5 Buttons & Screen',
    plainEnglish:
      'The SQ-5 only has 16 motorized sliders on the physical desk, yet it can mix 48 channels. The six vertical Layer buttons (A through F) at the bottom-left edge work like tabs in a spreadsheet—pressing Layer B makes the motorized sliders snap immediately to your next bank of channels.',
    sundayExample:
      'In the SQ-5 Simulator: A = Full Sunday Mix (12), B = Drums & Rhythm, C = Speaking, Vox & Media, D = Compact Worship, E = Band Only, F = Sermon & Prayer (real churches can customize Layers A–F freely).',
  },
  {
    id: 'glos-touch-turn',
    term: 'Touch & Turn',
    shortLabel: 'Bottom-Right Rotary Knob',
    category: 'SQ-5 Buttons & Screen',
    plainEnglish:
      'The single silver precision knob directly below Talk and the 12-segment stereo meter on the bottom-right bezel row (immediately right of I/O). Tap any box or dial on the SQ-5 screen until it highlights yellow, then spin the Touch & Turn knob to adjust that setting smoothly without dragging your finger across tiny glass icons.',
    sundayExample:
      'When trimming 2 dB of low-mid mud off an acoustic guitar, tap the LM Gain box on the PEQ screen and gently turn the Touch & Turn knob two clicks to the left.',
  },
  {
    id: 'glos-scribble-strip',
    term: 'Scribble Strip',
    shortLabel: 'Channel LCD Name',
    category: 'SQ-5 Buttons & Screen',
    plainEnglish:
      'The small color-coded mini screen at the top of each channel strip (above Mute, Sel, PAFL, the Pk/Chromatic Meter LEDs, and the motorized fader) that displays the channel’s name (like "Lead Vox" or "Kick") and color. On older boards, techs stuck masking tape across the desk and scribbled names with a Sharpie—the SQ-5 updates them digitally as you flip layers.',
    sundayExample:
      'Color-coding Speaking cyan, Vocals amber, Instruments emerald, Keys violet, Drums rose, and Media slate lets you spot the right slider in half a second during a fast chorus.',
  },
  {
    id: 'glos-softkeys',
    term: 'SoftKeys',
    shortLabel: 'SoftKeys SK1–SK8',
    category: 'SQ-5 Buttons & Screen',
    plainEnglish:
      'Eight customizable shortcut buttons—Soft 1–6 in an L-shape on the lower-left (under Dynamics: 1–3 vertical, 4–6 bottom row) and Soft 7–8 side-by-side on the lower-right (under GEQ Fader Flip), NOT a 2×4 grid—configured under Setup > Surface > Soft Controls for one-touch Sunday actions like muting the whole band, tapping delay tempo, or starting a sermon recording.',
    sundayExample:
      'Instead of flipping through layers to mute rhythm mics before prayer, pressing SK2 ("Rhythm Mute" / MG 1) silences Acoustic, Electric, and Bass at once — leaving Keys (ch6) live for prayer.',
  },
  {
    id: 'glos-sq-drive',
    term: 'SQ-Drive',
    shortLabel: 'Top-Right USB-A Port',
    category: 'SQ-5 Buttons & Screen',
    plainEnglish:
      'The recessed USB-A thumb-drive slot on the top-right surface strip (below ST3 in 3.5 mm and above the 1/4" Phones jack). Plugging in a formatted USB 3.0 flash drive lets you record the stereo sermon (or 16-ch @ 96 kHz / 32-ch @ 48 kHz multitrack), play walk-in background music, or back up your church’s entire console configuration.',
    sundayExample:
      'Right before the pastor steps up, you tap SK6 (SQ-Drive Rec) so the church office has a clean stereo WAV file of the sermon ready for the podcast right after service.',
  },
  {
    id: 'glos-patching',
    term: 'Patching',
    shortLabel: 'Digital I/O Wiring',
    category: 'SQ-5 Buttons & Screen',
    plainEnglish:
      'Assigning which physical socket (Local rear panel, SLink stagebox, or USB computer channel) feeds each mixer channel strip—or which physical output socket receives LR, Aux 1–3, or Matrix buses.',
    sundayExample:
      'When Lead Vocal plugs into socket 1 on the stagebox, Patching tells Ch 3 to listen to SLink Socket 1 instead of Local Socket 1.',
  },
  {
    id: 'glos-pad-20db',
    term: 'Pad (-20 dB)',
    shortLabel: 'Input Attenuator',
    category: 'SQ-5 Buttons & Screen',
    plainEnglish:
      'A built-in volume reducer right at the front of the preamp that knocks an extra-loud signal down by 20 dB before it can clip the analog-to-digital converter.',
    sundayExample:
      'On a loud Kick drum or hot keyboard output where even low preamp gain peaks red, engaging the -20 dB Pad drops the level straight back into the clean yellow zone.',
  },
  {
    id: 'glos-rta',
    term: 'RTA (Real-Time Analyzer)',
    shortLabel: 'Live Frequency Graph',
    category: 'SQ-5 Buttons & Screen',
    plainEnglish:
      'A live visual bar graph behind the SQ-5 PEQ screen showing exactly which frequencies (low bass through crisp highs) are loudest right now—and highlighting feedback spikes bright red.',
    sundayExample:
      'When a mic starts ringing during rehearsal, glancing at the RTA lights up the exact problem bar (like 3.15 kHz) so you cut the right spot on the first try.',
  },
  {
    id: 'glos-sq-mixpad',
    term: 'SQ-MixPad & SQ4You',
    shortLabel: 'Engineer & IEM Apps',
    category: 'SQ-5 Buttons & Screen',
    plainEnglish:
      'Two free Wi-Fi remote apps connecting to the booth router. SQ-MixPad runs on iPad, Android, macOS, and Windows (up to 3 connections on current firmware; 2 on older V1.4 docs) with full remote console control and offline prep. SQ4You runs on musicians’ smartphones and locks each player strictly to their own personal IEM Aux mix.',
    sundayExample:
      'While musicians adjust their own earpieces quietly on SQ4You, you walk down to the center aisle or balcony with SQ-MixPad to hear the sanctuary like the congregation while trimming boxy EQ. Day to day the team runs Mixing Station (within the 8-connection app pool) while teaching the physical SQ-5 surface first.',
  },
  {
    id: 'glos-ganging',
    term: 'Ganging',
    shortLabel: 'Multi-Channel Link',
    category: 'SQ-5 Buttons & Screen',
    plainEnglish:
      'Links two or more channels (even non-adjacent ones!) so selected controls like Fader, Mute, EQ, or Compression move together while preserving each channel’s separate preamp gain or panning.',
    sundayExample:
      'Ganging two Drum Overheads (L/R) or a pair of Choir mics lets one EQ twist shape both left and right sides evenly in seconds.',
  },

  // Audio Basics (11 entries)
  {
    id: 'glos-gain',
    term: 'Gain (Preamp)',
    shortLabel: 'Input Sensitivity',
    category: 'Audio Basics',
    plainEnglish:
      'The top-of-channel control that boosts a microphone’s tiny electrical whisper up to healthy working strength when it first enters the SQ-5. Set Gain once during soundcheck using amber PAFL so the meter bounces around yellow 0 dB (= -18 dBFS headroom), then mix with faders.',
    sundayExample:
      'Think of Gain like the main water valve under your sink and the Fader slider like the faucet handle—if you crank Gain mid-song, you also blast every singer’s earpiece mix!',
  },
  {
    id: 'glos-fader-unity',
    term: 'Fader & Unity (0 dB)',
    shortLabel: 'Motorized Slider',
    category: 'Audio Basics',
    plainEnglish:
      'A Fader is the vertical motorized volume slider on each strip. The thick "0" line about three-quarters of the way up is called Unity (0 dB)—meaning the slider neither boosts nor cuts the gain-staged signal and gives the finest finger control.',
    sundayExample:
      'Once you gain-stage the worship leader’s mic properly at soundcheck, pushing their fader near 0 dB Unity puts their voice at a natural starting volume in the sanctuary.',
  },
  {
    id: 'glos-clipping',
    term: 'Clipping / Peak',
    shortLabel: 'Red Peak Light',
    category: 'Audio Basics',
    plainEnglish:
      'What happens when an incoming signal is turned up so hot that it slams into the digital ceiling of the mixer, chopping the smooth tops off the sound wave. It lights the red PK (Peak) warning LED and produces a harsh crackle no EQ or fader downstream can clean up.',
    sundayExample:
      'During an emotional chorus shout, you see the red Peak light flash on the lead singer’s strip and hear distortion—turning Preamp Gain down 3 to 4 dB immediately restores clean sound.',
  },
  {
    id: 'glos-headroom',
    term: 'Headroom',
    shortLabel: 'Safety Cushion',
    category: 'Audio Basics',
    plainEnglish:
      'The safety cushion of extra space between your normal average operating volume (yellow 0 dB on the SQ-5 meter = -18 dBFS) and harsh digital clipping at 0 dBFS. Aiming for yellow gives you a generous 18 dB cushion for surprises.',
    sundayExample:
      'A pastor who talks calmly during soundcheck might suddenly shout an exciting point mid-sermon; good headroom catches that sudden spike cleanly without distorting.',
  },
  {
    id: 'glos-hpf',
    term: 'HPF (High-Pass Filter)',
    shortLabel: 'Low-Cut (12/18/24 dB)',
    category: 'Audio Basics',
    plainEnglish:
      'A cleanup filter that lets higher frequencies pass through while rolling off deep low-end rumble below a chosen Hz value (with selectable 12, 18, or 24 dB/oct slopes on the SQ-5). Almost every channel except Kick, Bass, and sub synths sounds cleaner with HPF on.',
    sundayExample:
      'Turning on HPF at 120 Hz on the pastor’s mic removes stage footsteps, AC rumble, and loud "P" and "B" breath pops without thinning the natural warmth of their voice.',
  },
  {
    id: 'glos-peq',
    term: 'PEQ (Parametric EQ)',
    shortLabel: '4-Band Tone Shaper',
    category: 'Audio Basics',
    plainEnglish:
      'A precision four-band tone shaper (Low, Low-Mid, High-Mid, High). Parametric EQ lets you pick the exact frequency that sounds muddy or harsh, choose how wide or narrow the curve is (Q), and cut or boost cleanly.',
    sundayExample:
      'If an acoustic guitar sounds thick and boxy when the whole band plays, pulling down Low-Mid around 250 Hz by 3 dB clears out the mud so the vocals shine right through.',
  },
  {
    id: 'glos-compressor',
    term: 'Compressor',
    shortLabel: 'Automatic Volume Tamer',
    category: 'Audio Basics',
    plainEnglish:
      'An automatic, lightning-fast invisible finger that gently turns a channel down whenever a singer belts too loud or a bass string spikes, then smoothly releases on quieter notes. On the SQ-5, threshold 0 dB equals -18 dBFS.',
    sundayExample:
      'With a gentle compressor on the lead vocal, you hear their soft whispered verse prayer clearly without getting blasted out of your seat when they belt the chorus.',
  },
  {
    id: 'glos-gate',
    term: 'Gate',
    shortLabel: 'Automatic Bleed Reducer',
    category: 'Audio Basics',
    plainEnglish:
      'An automatic volume dimmer that turns a microphone down whenever nobody is playing into it, then snaps open the instant the drum or source is struck above a set threshold.',
    sundayExample:
      'A Gate on Kick and Snare keeps loud cymbal bleed out between hits—but leave Gates OFF on Pastor and speaking mics so soft prayers never chop off!',
  },
  {
    id: 'glos-polarity',
    term: 'Polarity (Ø)',
    shortLabel: 'Ø Button',
    category: 'Audio Basics',
    plainEnglish:
      'Flips a microphone’s electrical wave upside down (push becomes pull). Essential whenever two mics capture the same drum or source from opposite sides so their low-end energy sums together instead of canceling out.',
    sundayExample:
      'If Kick sounds thin against the drum Overheads or Snare Bottom thins out Snare Top, testing the Ø button restores fat, punchy low end immediately.',
  },
  {
    id: 'glos-stereo-vs-mono',
    term: 'Stereo vs. Mono',
    shortLabel: '2 Channels vs. 1',
    category: 'Audio Basics',
    plainEnglish:
      'Mono carries one single signal (vocals, snare, bass, spoken mics). Stereo pairs a distinct Left and Right channel together (Keys, playback tracks, Drum Overheads) so sounds feel wide on headphones and livestreams.',
    sundayExample:
      'Linking Keys L/R as one Stereo channel keeps both piano hands balanced on a single fader and sounds wide in Aux 3 (Livestream).',
  },
  {
    id: 'glos-hz',
    term: 'Hz (Hertz)',
    shortLabel: 'Pitch / Frequency Unit',
    category: 'Audio Basics',
    plainEnglish:
      'Cycles per second—the measurement of pitch from deep rumble (20–60 Hz) through warmth (200–400 Hz) and speech clarity (2–5 kHz) up to airy shimmer (10–20 kHz). 1 kHz simply means 1,000 Hz.',
    sundayExample:
      'When someone says "cut 300 Hz on Kick" or "notch 3.15 kHz feedback," Hz tells you the exact low-to-high spot to dial on your SQ-5 PEQ.',
  },

  // Cables & Stage (8 entries)
  {
    id: 'glos-xlr',
    term: 'XLR Cable',
    shortLabel: '3-Pin Locking Mic Cable',
    category: 'Cables & Stage',
    plainEnglish:
      'The standard heavy-duty 3-pin locking audio cable used for microphones, DI boxes, and stageboxes. Because it carries a balanced signal across three pins, an XLR cable rejects electrical buzz even over a 200-foot run.',
    sundayExample:
      'You plug the female XLR end into a Shure SM58 vocal mic until it clicks, and plug the male XLR end into Socket 1 on the stagebox.',
  },
  {
    id: 'glos-ts-trs',
    term: 'TS vs. TRS 1/4-Inch',
    shortLabel: '1 Ring vs. 2 Rings',
    category: 'Cables & Stage',
    plainEnglish:
      'Two look-alike 1/4-inch plugs told apart by counting black insulator rings near the tip. One ring = TS (Tip-Sleeve), unbalanced instrument cable for short hops under 15 feet. Two rings = TRS (Tip-Ring-Sleeve), carrying stereo headphones or hum-canceling balanced mono audio.',
    sundayExample:
      'The acoustic guitarist uses a 10-foot 1-ring TS cable into their floor DI box, while you plug 2-ring TRS headphones into the 1/4" Phones jack on the top-right surface strip of the SQ-5.',
  },
  {
    id: 'glos-di-box',
    term: 'DI Box & Ground Lift',
    shortLabel: 'Direct Box / GND LIFT',
    category: 'Cables & Stage',
    plainEnglish:
      'A small metal stage box converting a guitar, bass, keyboard, or laptop’s 1/4-inch signal into a clean, hum-free XLR mic signal. Its GND LIFT switch safely disconnects the audio cable shield to stop 60 Hz hum without touching AC wall ground.',
    sundayExample:
      'When the acoustic guitarist plugs in and a steady low buzz fills the speakers, flipping the GND LIFT button on their DI box silences the hum in one second.',
  },
  {
    id: 'glos-phantom-power',
    term: 'Phantom Power (+48V)',
    shortLabel: '48V Button',
    category: 'Cables & Stage',
    plainEnglish:
      'Sends 48 volts of DC power straight down an XLR mic cable to power condenser microphones (drum overheads, choir mics, pulpits) and Active DIs. Dynamic mics ignore it safely, but mute channels before toggling +48V and NEVER send it into phone/laptop headphone outputs.',
    sundayExample:
      'At morning line check, Overheads (Ch 11) and Active DIs stay silent until you mute them, enable +48V, and wait 2 seconds before unmuting.',
  },
  {
    id: 'glos-slink',
    term: 'SLink',
    shortLabel: 'Digital Stagebox Port',
    category: 'Cables & Stage',
    plainEnglish:
      'Allen & Heath’s smart digital snake port on the rear of the SQ-5. One shielded STP EtherCON cable carries up to 128 channels of audio to stageboxes—our church runs an AR2412 (24×12, 48 kHz dSNAKE with automatic sample-rate conversion to 96 kHz and a dedicated Monitor port for our 8 × ME-500 + 3 × ME-1 mixers).',
    sundayExample:
      'Before line check starts, glance at the I/O screen to verify the green SLink link indicator is solid—confirming clean sync to your stagebox.',
  },
  {
    id: 'glos-mic-vs-line',
    term: 'Mic vs. Line',
    shortLabel: 'Whisper vs. Strong Signal',
    category: 'Cables & Stage',
    plainEnglish:
      'Microphones output a tiny, delicate electrical whisper (Mic level) that needs 25–45 dB of preamp boost. Keyboards, laptops, and wireless receivers can output a much stronger Line-level signal—feed them through a DI or engage -20 dB Pad so they don’t clip.',
    sundayExample:
      'Notice Ch 12 (Media PC) only needs ~10 dB of gain, while Ch 3 (Lead Vocal SM58) needs ~28 dB of gain to reach the exact same meter level.',
  },
  {
    id: 'glos-receiver-vs-transmitter',
    term: 'Receiver vs. Transmitter',
    shortLabel: 'Rack Box vs. Beltpack',
    category: 'Cables & Stage',
    plainEnglish:
      'The Transmitter is on the Pastor or singer (beltpack or handheld mic) sending radio waves out; the Receiver sits in the booth/stage rack catching those waves (RF bars) and feeding audio (AF bars) into the SQ-5.',
    sundayExample:
      'If the Pastor is silent, full RF bars with zero AF bars on the Receiver always points back to a muted or unplugged Transmitter beltpack.',
  },
  {
    id: 'glos-soundcheck-vs-linecheck',
    term: 'Soundcheck vs. Line Check',
    shortLabel: 'Signal Test vs. Full Mix',
    category: 'Cables & Stage',
    plainEnglish:
      'A Line Check happens first (usually one source at a time) just to verify every cable, socket patch, +48V, and battery actually sends clean signal. Soundcheck happens once the team arrives to dial Gain, EQ, Compression, IEMs, and full-band balance.',
    sundayExample:
      'Running a 5-minute Line Check at 8:00 AM catches a dead overhead mic or swapped cable BEFORE the worship band is standing around waiting.',
  },

  // Mixing & Routing (10 entries)
  {
    id: 'glos-lr-main',
    term: 'LR (Main Mix)',
    shortLabel: 'Front of House Bus',
    category: 'Mixing & Routing',
    plainEnglish:
      'The primary Left/Right stereo mix feeding the main sanctuary loudspeakers (Front of House / FOH). When LR is active in Mix Select, every channel fader controls how loud that mic is in the room.',
    sundayExample:
      'Before service starts, confirm LR Mix Select is lit and the Master LR fader on the far right sits steadily near 0 dB.',
  },
  {
    id: 'glos-aux-mix',
    term: 'Aux Mix',
    shortLabel: 'Auxiliary / Monitor Mix',
    category: 'Mixing & Routing',
    plainEnglish:
      'An independent "side mix" built from the same stage microphones to feed an in-ear monitor pack, floor wedge, or livestream. IEM Auxes run Pre-Fader (Post-EQ source tap), while Livestream Auxes run Post-Fader (Post-Delay source tap).',
    sundayExample:
      'Aux 1 feeds the worship leader’s earpiece with extra voice and acoustic guitar, while Aux 3 feeds the YouTube livestream with balanced drums and room mics.',
  },
  {
    id: 'glos-sends-on-faders',
    term: 'Sends on Faders',
    shortLabel: 'Mix Select Keys',
    category: 'Mixing & Routing',
    plainEnglish:
      'How the SQ-5 controls up to 12 independent monitor and broadcast mixes using one bank of faders. Press any vertical Mix 1–12 Aux key or upper-right blue FX 1–4 key on the far-right column, and all faders jump to show how much of each channel feeds THAT bus—press LR immediately when finished.',
    sundayExample:
      'The band asks for more bass in Aux 2: press Aux 2, raise Ch 8 Bass +3 dB, then press LR right away so your faders go back to controlling the sanctuary.',
  },
  {
    id: 'glos-dca-mute-group',
    term: 'DCA vs. Mute Group',
    shortLabel: 'Remote Group Controls',
    category: 'Mixing & Routing',
    plainEnglish:
      'A DCA (Digitally Controlled Amplifier) is a remote-control master slider for multiple channels without routing audio through a new bus (DCA 1 Vocals, DCA 2 Band, DCA 3 Drums, DCA 4 Speaking, DCA 5 Media). A Mute Group links channels to one shared mute button (MG 1–8 exist; SK2/3/4/8 control MG 1 Rhythm [no Keys], MG 2 Vocals, MG 3 Drums, MG 4 Media).',
    sundayExample:
      'Ride DCA 1 (Vocals) up +2 dB during a big chorus, then tap SK2 (MG 1 Rhythm) after worship to silence Acoustic, Electric, and Bass while leaving Keys (ch6) live for prayer.',
  },
  {
    id: 'glos-audio-group',
    term: 'Audio Group',
    shortLabel: 'Subgroup Bus',
    category: 'Mixing & Routing',
    plainEnglish:
      'Unlike a DCA (which is just a remote volume control), an Audio Group actually combines multiple channels into a single stereo audio bus so you can apply shared EQ or glue compression. Unassign channels from direct LR so they aren’t double-bussed!',
    sundayExample:
      'Routing Kick, Snare, and Overheads into a Drums Group lets one gentle 2:1 compressor make the whole kit punch together cleanly.',
  },
  {
    id: 'glos-matrix',
    term: 'Matrix',
    shortLabel: 'Mix-of-Mixes Output',
    category: 'Mixing & Routing',
    plainEnglish:
      'A "mix of mixes" output bus (the SQ-5 includes 3 stereo Matrices) fed by LR, Auxes, or Groups—perfect for sending your Main House sound to a crying-room speaker, lobby TV, or rear delay hangs with independent volume and EQ.',
    sundayExample:
      'Matrix 1 taps Main LR with a slight delay and softer volume to feed the foyer speakers so parents walking out with toddlers still hear the sermon cleanly.',
  },
  {
    id: 'glos-fx-return',
    term: 'FX Return',
    shortLabel: 'Reverb / Delay Output',
    category: 'Mixing & Routing',
    plainEnglish:
      'The dedicated stereo channel that brings processed reverb or delay BACK into the mix from one of the SQ-5’s RackExtra FX engines. Never send an FX Return back into its own FX Send or it will scream in a runaway loop!',
    sundayExample:
      'Use Band 1 Low Shelf cut (~250–350 Hz) on FX 1 Return (Vocal Plate — 4-band PEQ only, no HPF on FX Returns) and pull it down during the sermon so the Pastor sounds dry, clear, and intimate.',
  },
  {
    id: 'glos-scene-safes',
    term: 'Scene & 3-Tier Locks',
    shortLabel: 'Safes vs. Global Filter',
    category: 'Mixing & Routing',
    plainEnglish:
      'A Scene is a saved snapshot of faders, mutes, and processing. The SQ-5 protects live mixes with 3 tiers: Global Filter blocks parameter CATEGORIES across the whole board (Preamps, I/O Patch, Network, Mix Config, Aux Sends), Recall Filter blocks categories per scene, and Channel Safes lock one entire VIP CHANNEL (e.g., Ch 1 Pastor) so no scene can touch it.',
    sundayExample:
      'With Preamps, I/O Patch, and Aux Sends locked in Global Filter and Ch 1 (Pastor) + Ch 12 (Media) in Channel Safes, volunteers can recall Scene 2 without muting the Pastor or wrecking IEMs.',
  },
  {
    id: 'glos-talkback',
    term: 'Talkback (SK5)',
    shortLabel: 'Booth-to-Stage Mic',
    category: 'Mixing & Routing',
    plainEnglish:
      'A dedicated booth microphone patched in Setup > Audio > Talkback and toggled via SoftKey SK5 (momentary hold or latch tap). Route Talkback strictly to stage IEM Auxes and wedges — NEVER assign Talkback to Main LR or the Livestream Aux!',
    sundayExample:
      'During rehearsal, tap or hold SK5 to calmly tell the worship leader "Let’s run the bridge again" straight into their earpieces without booming across an empty sanctuary or onto YouTube.',
  },
  {
    id: 'glos-aux-fed-subs',
    term: 'Aux-Fed Subs & Mono PA',
    shortLabel: 'Low-End Bus Design',
    category: 'Mixing & Routing',
    plainEnglish:
      'Sending subwoofers from a dedicated Post-Fader Aux (instead of Main LR) lets you route ONLY Kick, Bass, Keys low end, and synth tracks to the subs — eliminating podium thumps and vocal rumble automatically. Many churches also run Main PA in mono (or narrow panning) so every seat hears the full band evenly.',
    sundayExample:
      'With Aux-Fed Subs, the Pastor’s headset never even connects to the subwoofer bus, keeping speech crystal clear while worship Kick and Bass stay full and punchy.',
  },
  {
    id: 'glos-ms-idca',
    term: 'IDCA (Mixing Station)',
    shortLabel: 'App-Only Group Fader',
    category: 'Mixing & Routing',
    plainEnglish:
      'A software-only master fader built inside Mixing Station that moves assigned SQ-5 channels over Wi-Fi without using one of the console’s 8 hardware DCAs.',
    sundayExample:
      'Your left-edge House (all) fader is a capped IDCA limited to -10 to +2 dB for safe sanctuary trims.',
  },
  {
    id: 'glos-ms-rta-follow',
    term: 'RTA Follow',
    shortLabel: 'Auto-Tracking EQ Bars',
    category: 'SQ-5 Buttons & Screen',
    plainEnglish:
      'Locks the live frequency bars behind the EQ curve to whichever microphone header you tap instead of staying stuck on Main LR.',
    sundayExample:
      'Tap Pastor, turn on RTA Follow, and the tallest spiking bar pinpoints the exact feedback pitch to notch.',
  },
  {
    id: 'glos-ms-regain',
    term: 'Re-Gain (Mixing Station)',
    shortLabel: 'Auto Fader Gain Trim',
    category: 'Mixing & Routing',
    plainEnglish:
      'Counter-moves channel faders when you change preamp gain inside Mixing Station to hold room volume steady; works only from app moves and resets on reconnect.',
    sundayExample:
      'If a singer warms up hot, Re-Gain lets you lower app gain 3 dB while nudging the fader up, stopping at red limit lines.',
  },
  {
    id: 'glos-ms-dca-spill',
    term: 'DCA Spill',
    shortLabel: 'Tap DCA to Open Mics',
    category: 'Mixing & Routing',
    plainEnglish:
      'A Mixing Station setting (App Settings → Mixer → DCA Spill) that expands a hardware DCA into only its assigned channels when you tap it.',
    sundayExample:
      'Tap the Vocals DCA to grab Lead Vocal quickly, or press-and-hold the DCA to edit its member mics.',
  },
  {
    id: 'glos-ms-sof',
    term: 'Sends on Faders (SENDS/etc.)',
    shortLabel: 'Tablet Send Mix Mode',
    category: 'Mixing & Routing',
    plainEnglish:
      'Mixing Station’s top SENDS/etc. bar switches every fader to control levels feeding a chosen Aux, Sub, or FX bus instead of Main LR.',
    sundayExample:
      'Check the top-left badge reads LR Mix right after tweaking Sub Sends so your next slider move controls the sanctuary.',
  },
];

export const TRANSLATOR_ENTRIES: TranslatorEntry[] = [
  {
    id: 'tr-sends-on-faders',
    concept: 'Monitor Mix Mode',
    sq5Term: 'Mix Select keys (Aux / FX → LR)',
    siImpactTerm: 'TOTEM keys + FaderGlow (Yellow Pre Aux, Green Post Aux, Orange Matrix, Red GEQ, Cyan FX, Blue VCA)',
    x32Term: 'Sends on Fader button',
    quTerm: 'Mix select keys (Mix 1–10 → LR)',
    analogYamahaTerm: 'Sends on Fader (Yamaha) / Aux knobs (Analog)',
    whyItMatters: 'SQ-5 has no FaderGlow tracks—always return to white/cyan LR immediately so room moves don’t blast musicians’ ears.',
  },
  {
    id: 'tr-aux-buses',
    concept: 'Monitor / Side Buses',
    sq5Term: 'Aux 1–12 (configurable mono or stereo)',
    siImpactTerm: 'Up to 20 subgroup/aux buses (Yellow Pre-fade, Green Post-fade)',
    x32Term: 'Mix Bus 1–16 (mono or linked pair)',
    quTerm: 'Mix 1–4 (mono) + Mix 5–10 (3 stereo pairs — 7 mixes total)',
    analogYamahaTerm: 'Mix 1–16 (Yamaha) / Aux 1–6 (Analog)',
    whyItMatters: 'IEMs run Pre-Fader (Post-EQ); Livestream runs Post-Fader (Post-Delay).',
  },
  {
    id: 'tr-audio-groups',
    concept: 'Audio Subgroups',
    sq5Term: 'Group (shares 12 Aux/Grp pool)',
    siImpactTerm: 'Subgroups (share the 20 subgroup/aux bus pool)',
    x32Term: 'Subgroup (Mix Bus mode)',
    quTerm: 'Group (Qu-24/32 only)',
    analogYamahaTerm: 'Group / Subgroup buses',
    whyItMatters: 'Unassign channels from direct LR when passing them through an Audio Group.',
  },
  {
    id: 'tr-matrix',
    concept: 'Matrix Outputs',
    sq5Term: 'Matrix 1–3 (Stereo)',
    siImpactTerm: '4 Matrices (Orange FaderGlow via TOTEM)',
    x32Term: 'Matrix 1–6 (mono or linked)',
    quTerm: 'Matrix 1–2 & 3–4 (2 stereo, Qu-24/32 only)',
    analogYamahaTerm: 'Matrix (Yamaha CL/QL/TF)',
    whyItMatters: 'Feeds lobby TVs, crying rooms, or delay fills from LR without eating an Aux.',
  },
  {
    id: 'tr-dca',
    concept: 'Remote Level Groups',
    sq5Term: 'DCA 1–8 (1 Vox, 2 Band, 3 Drums, 4 Speak, 5 Media)',
    siImpactTerm: '8 VCAs (Blue FaderGlow via TOTEM)',
    x32Term: 'DCA 1–8',
    quTerm: 'DCA 1–4',
    analogYamahaTerm: 'DCA (Yamaha) / VCA (Analog)',
    whyItMatters: 'Changes group loudness remotely without summing audio or needing LR unassign.',
  },
  {
    id: 'tr-mute-groups',
    concept: 'Shared Mute Switching',
    sq5Term: 'Mute Groups 1–8 (1–4 mapped to SK2/3/4/8)',
    siImpactTerm: '8 Mute Groups',
    x32Term: 'Mute Groups 1–6',
    quTerm: 'Mute Groups 1–4',
    analogYamahaTerm: 'Mute Groups / DCA Mute',
    whyItMatters: 'Parent MG or DCA mutes lock channel MUTE lights red even with live input meters.',
  },
  {
    id: 'tr-scene-protection',
    concept: 'Scene Protection',
    sq5Term: 'Global Filter + Recall Filter + Channel Safes',
    siImpactTerm: 'Recall / Isolate Safes',
    x32Term: 'Recall Safe / Parameter Safe',
    quTerm: 'Global Filter / Scene Filter',
    analogYamahaTerm: 'Recall Safe / Focus (Yamaha)',
    whyItMatters: 'SQ-5 splits locks into 3 distinct tiers—never assume one checkbox protects everything.',
  },
  {
    id: 'tr-stagebox',
    concept: 'Digital Stagebox Link',
    sq5Term: 'SLink (our AR2412 48 kHz dSNAKE; DX168 96 kHz)',
    siImpactTerm: 'Mini Stagebox (16i/32i via MADI/Cat5)',
    x32Term: 'AES50 A/B (S16 / S32 / DL32)',
    quTerm: 'dSNAKE (AB168 / AR2412)',
    analogYamahaTerm: 'Dante (Rio / Tio) / Analog Copper Snake',
    whyItMatters: 'Use shielded STP EtherCON cabling; our AR2412 includes a dedicated ME Monitor port feeding 8 × ME-500 + 3 × ME-1 (DX168 does NOT).',
  },
  {
    id: 'tr-io-patching',
    concept: 'Input / Output Patching',
    sq5Term: 'I/O Screen (1:1 per socket; 16 local XLR, 16 faders, 6 layers A–F, 7" screen)',
    siImpactTerm: '32 local (24 XLR + 8 combo), 16 XLR outs · 24 faders, 4 layers (A–D), 5" screen',
    x32Term: 'Routing (Blocks of 8 / User In)',
    quTerm: 'I/O Patch (Preamp Source)',
    analogYamahaTerm: 'Patch / Input Patch / Physical XLR',
    whyItMatters: 'SQ-5 lets any single input pick Local, SLink, or USB directly—no 8-channel block limits.',
  },
  {
    id: 'tr-multitrack-usb',
    concept: 'USB, VSC & Remote Apps',
    sq5Term: 'USB-B (32×32) / SQ-Drive · up to 3 SQ-MixPad + SQ4You = 8 total',
    siImpactTerm: 'ViSi Remote / ViSi Listen apps (stagebox via MADI/Cat5)',
    x32Term: 'X-USB / X-Live (32×32)',
    quTerm: 'USB-B / Qu-Drive (18×18)',
    analogYamahaTerm: 'Dante Virtual Soundcard / USB',
    whyItMatters: 'Restore "01_Sunday_Live" patch (Local 1/2/15 + SLink 1–9) after VSC; keep USB-B if OBS streams over USB-B, or SQ-Drive for analog/Dante stream.',
  },
  {
    id: 'tr-solo',
    concept: 'Headphone Solo',
    sq5Term: 'PAFL (amber button)',
    siImpactTerm: 'Solo (PFL / AFL)',
    x32Term: 'Solo (PFL / AFL)',
    quTerm: 'PAFL',
    analogYamahaTerm: 'CUE / PFL / AFL',
    whyItMatters: 'Always turn PAFL back OFF after checking a mic so headphones return to Main LR.',
  },
  {
    id: 'tr-fx-slots',
    concept: 'Effects & GEQ',
    sq5Term: '8 RackExtra FX (4 send buses + 4 inserts) + 28-band GEQ (GEQ Fader Flip)',
    siImpactTerm: '4 Lexicon FX engines (Cyan) + BSS GEQ on every bus (Red)',
    x32Term: '8 FX Slots (4 True Stereo + 4 Insert)',
    quTerm: '4 FX Engines',
    analogYamahaTerm: 'Internal FX / External Outboard Rack',
    whyItMatters: 'Use Band 1 Low Shelf (~250–350 Hz; no HPF on FX Returns) and never send an FX Return back into itself.',
  },
  {
    id: 'tr-automixer',
    concept: 'Spoken-Word Automixer',
    sq5Term: 'AMM (D-Classic, 2×24 or 1×48, Utility > AMM)',
    siImpactTerm: 'None built in',
    x32Term: 'Auto Mix (X/Y, Ch 1–8 only)',
    quTerm: 'AMM (D-Classic)',
    analogYamahaTerm: 'Dugan Automixer (Yamaha) / None (Analog)',
    whyItMatters: 'Assign spoken mics only to reduce comb filtering—never include singing vocals.',
  },
  {
    id: 'tr-comp-scale',
    concept: 'Compressor Threshold Scale',
    sq5Term: 'dB rel. to -18 dBFS (0 = -18 dBFS; -46..+18)',
    siImpactTerm: 'dBFS (-52 to -6 dBFS)',
    x32Term: 'dBFS (-60..0 dBFS)',
    quTerm: 'dB rel. to -18 dBFS (-46..+18)',
    analogYamahaTerm: 'dBFS (Yamaha) / dBu (Analog)',
    whyItMatters: 'SQ-5 -20 dB hits like Si Impact -38 dBFS (or X32 -38 dBFS)—dial vocal comp near 0 dB!',
  },
];

export const MENTOR_HUDDLE_CARDS: MentorHuddleCard[] = [
  {
    id: 'huddle-first-15-zero',
    title: 'First 15 Minutes at the SQ-5 (Zero to First Mic Live)',
    durationMinutes: 15,
    audience: 'New Volunteer',
    goal: 'Help a brand-new volunteer safely power up the rig, identify the 3 strip buttons, and bring Ch 1 (Pastor) live into the sanctuary without fear.',
    gearNeeded: [
      'SQ-5 desk on Layer A with baseline Sunday scene loaded',
      'Wireless Pastor Headset (Ch 1) with fresh AA batteries',
      'Backup Handheld Mic (Ch 2) switched on',
      'Closed-back headphones plugged into top-right Phones jack (below SQ-Drive USB-A)',
    ],
    steps: [
      {
        minute: '0:00–3:00',
        prompt: 'Walk the power rule out loud: "Amps Last On, Amps First Off." Have the volunteer confirm sanctuary PA amps are off, stagebox/wireless rack are on, flip SQ-5 power on, and point to the rear SLink cable. Point out that there is no physical Home button — later they deselect the active screen key to reach Home > Shut Down before flipping the rear switch.',
        check: 'Volunteer can state "Amps Last On, Amps First Off" and point to Home > Shut Down on the touchscreen.',
      },
      {
        minute: '3:00–6:00',
        prompt: 'Skip the 50-button tour today. Point to ONLY the 4 Day-1 controls: 1) Layer A (bottom-left), 2) LR Mix Select (far right, white/cyan-blue active), 3) Ch 1 strip (MUTE / SEL / PAFL / fader), and 4) Touch & Turn knob (bottom-right, immediately right of I/O).',
        check: 'Volunteer points to all 4 Day-1 controls and confirms Layer A is active, LR is lit White/Cyan, and Master fader sits at 0 Unity.',
      },
      {
        minute: '6:00–9:00',
        prompt: 'Zoom in on Ch 1 (Pastor, Cyan scribble strip). Teach the 3 button colors: red MUTE lit = silent (dark = live), green SEL = shows channel on screen with zero room change, amber PAFL = private headphone solo. Point out the single Chromatic Channel Meter LED + separate Peak LED.',
        check: 'Volunteer taps green SEL to load Ch 1 on Processing without muting or moving the fader.',
      },
      {
        minute: '9:00–12:00',
        prompt: 'Turn PA amps on (last!). Stand at the stage mic and talk normally while the volunteer watches Ch 1’s Chromatic Meter LED (green → yellow → orange → red). Coach them through the 4 calm steps: LR lit, Master at 0, red MUTE off, glide Ch 1 fader smoothly over 2 seconds to 0.',
        check: 'Speaking voice comes through clean and natural in the room with zero pops or sudden jumps.',
      },
      {
        minute: '12:00–15:00',
        prompt: 'Have the volunteer run the same routine solo on Ch 2 (Handheld Mic) while you stand silent at the stage, then mute Ch 2 cleanly and glide Ch 1 back down to -∞. Flip to Processing and practice one Touch & Turn adjustment (tap box yellow, turn knob).',
        check: 'Volunteer brings Ch 2 live smoothly, identifies Touch & Turn, and confirms PA amps turn off first at teardown.',
      },
    ],
    debriefQuestion: 'If you press green SEL or amber PAFL during the sermon, what changes for the congregation in the room?',
  },
  {
    id: 'huddle-sermon-media',
    title: 'Shadowing the Sermon, Announcements & ProPresenter Videos',
    durationMinutes: 15,
    audience: 'New Volunteer',
    goal: 'Build calm, invisible timing for spoken mics, announcement handoffs, ProPresenter videos, and clean band-to-sermon mute transitions.',
    gearNeeded: [
      'Pastor Headset (Ch 1) and Handheld Mic (Ch 2)',
      'Media PC / ProPresenter queued with 1 announcement video + walk-in track (Ch 12)',
      'Service order sheet showing transitions',
      'Closed-back headphones for pre-checking Ch 12',
    ],
    steps: [
      {
        minute: '0:00–3:00',
        prompt: 'Check placement before touching the desk: earset 1–1.5" off mouth corner (behind breath stream), lavalier centered 6–8" below chin, handheld 1–2" from lips. Confirm beltpacks stay ON with hardware mute off so the booth controls every mute cleanly.',
        check: 'Volunteer spots one placement issue you stage on purpose (e.g., chin-too-low handheld) and suggests the fix.',
      },
      {
        minute: '3:00–6:00',
        prompt: 'Verify Ch 12 (Media PC / Slate) has +48V Phantom Power OFF and feeds through a passive stereo DI box. Have the volunteer press amber PAFL on Ch 12 while muted, play a loud video intro in ProPresenter, check peaks on the 12-segment main meter, and clear PAFL.',
        check: 'Ch 12 shows +48V OFF, clean yellow peaks in PAFL, and zero surprise blast in the sanctuary.',
      },
      {
        minute: '6:00–9:00',
        prompt: 'Rehearse the worship-to-sermon cue: press SK2 (Rhythm Mute / MG 1 — leaves Keys ch6 live for prayer!), SK3 (Vox Mute / MG 2), and SK4 (Drums Mute / MG 3) to silence stage mics cleanly, confirm FX 1 Return pulls down so the Pastor sounds dry, and glide Ch 1 live 3 seconds BEFORE the speaker reaches center stage.',
        check: 'Band mics show red MUTE, FX tail is down, and the Pastor’s very first syllable is heard cleanly.',
      },
      {
        minute: '9:00–12:00',
        prompt: 'Run a live announcement-to-video handoff: Pastor tosses to video, volunteer mutes/dips Ch 1 only after the last word, fades Ch 12 up to its checked mark, then smoothly fades Ch 12 out under the final music tail as Ch 1 reopens. Watch the stage, not just the screen.',
        check: 'Zero clipped opening words, zero abrupt mute snaps, and eyes stay on stage cues during both handoffs.',
      },
      {
        minute: '12:00–15:00',
        prompt: 'Review when to stop and call the Lead Tech: runaway feedback squeal, wireless RF drop, dead Main LR amps, or a strange red scene warning. Finish by confirming Ch 12 stays muted when ProPresenter is idle and checking SK6 (SQ-Drive Rec) location for sermon recording.',
        check: 'Volunteer can name at least 2 escalation triggers and confirm Ch 12 is routed Post-Fader to Aux 3 (Livestream).',
      },
    ],
    debriefQuestion: 'Why do we fade walk-in music and videos smoothly—and unmute the Pastor 3 seconds early—instead of snapping Mute right as they start talking?',
  },
  {
    id: 'huddle-headset-gain-hpf',
    title: 'Clean Voice Drill: Gain, HPF, PAFL & Mute Discipline',
    durationMinutes: 15,
    audience: 'New Volunteer',
    goal: 'Train a volunteer to gain-stage a speaking mic using amber PAFL, engage HPF, carve boxy low-mid mud with Touch & Turn, and respect mute discipline.',
    gearNeeded: [
      'Pastor Headset (Ch 1) and Backup Handheld (Ch 2)',
      'Closed-back booth headphones',
      'Sanctuary PA live at rehearsal level',
    ],
    steps: [
      {
        minute: '0:00–3:00',
        prompt: 'Reset Ch 1 gain too low (so the strip sits dim green) and ask the volunteer to read a paragraph onstage. Have them put on closed-back headphones, press amber PAFL on Ch 1, and watch the 12-segment stereo meter right of the screen. Remind them: "Gain is the under-sink shutoff valve; fader is the faucet handle."',
        check: 'Volunteer mutes or pulls fader down FIRST (never leaving PA live while dialing gain!), then raises Preamp Gain until normal peaks bounce near 0 dB (= -18 dBFS) with zero red Peak flashes.',
      },
      {
        minute: '3:00–6:00',
        prompt: 'Tap green SEL on Ch 1, open Processing > Preamp / HPF, and tap HPF ON. Sweep from 20 Hz up to 110–130 Hz (18 or 24 dB/oct slope) while speaking natural "P"/"B" words (do NOT blow moisture directly onto the condenser earset!) and tapping the floor lightly so the volunteer hears rumble vanish while voice warmth stays intact.',
        check: 'HPF is ON at 110–130 Hz on Ch 1; volunteer explains why HPF stays OFF on Kick and Bass.',
      },
      {
        minute: '6:00–9:00',
        prompt: 'Open Processing > PEQ. Deliberately boost LM (300 Hz) +6 dB so the voice sounds like a "blanket over the speaker," then ask the volunteer to tap the LM Gain box yellow and spin the silver Touch & Turn knob directly below Talk and the 12-segment meter (immediately right of I/O) to cut -2 to -4 dB until words snap clear.',
        check: 'Volunteer adjusts LM purely via Touch & Turn and trims gently instead of boosting volume or high treble.',
      },
      {
        minute: '9:00–12:00',
        prompt: 'Check the Pastor compressor at a gentle starting point (~3.5:1 ratio, threshold near -2 dB on SQ-5 scale where 0 dB = -18 dBFS) so loud points show 3–4 dB GR. Practice clearing amber PAFL afterward so headphones and the 12-segment meter return to Main LR.',
        check: 'Amber PAFL is OFF on every channel strip, and Ch 1 shows healthy 3–4 dB GR on emphasis without pumping.',
      },
      {
        minute: '12:00–15:00',
        prompt: 'Drill mute discipline: have the volunteer mute Ch 1 BEFORE you simulate unplugging the beltpack cable, verify Ch 2 backup handheld is gain-staged and unmuted only after Ch 1 is silent, and confirm neither channel hits a red Peak LED during an emphatic shouted sentence.',
        check: 'Zero unplug pops, Ch 1 muted prior to handling, and no red Peak flashes during loud speech.',
      },
    ],
    debriefQuestion: 'Why do we never crank Preamp Gain mid-sermon when a speaker gets quiet if the band’s IEM Auxes are running Pre-Fader?',
  },
  {
    id: 'huddle-panic-recovery',
    title: 'Fire Drill: Recovery from Stuck Aux, Layer B & Dead Mics',
    durationMinutes: 15,
    audience: 'New Volunteer',
    goal: 'Build calm, zero-panic muscle memory so a new volunteer escapes stuck Aux views, hidden Layers, stray PAFL, and dead-mic faults in under 10 seconds.',
    gearNeeded: [
      'SQ-5 on baseline Sunday scene (PA low or rehearsal room)',
      'Pastor Headset (Ch 1) and Media PC (Ch 12)',
      'Closed-back headphones',
      'Stopwatch (phone timer)',
    ],
    steps: [
      {
        minute: '0:00–3:00',
        prompt: 'Teach the 4-tap 3-Second Panic Reset calmly before starting the clock: 1) Layer A (bottom-left vertical stack), 2) LR (far right, beside Master scribble strip, glows bright white/cyan-blue), 3) Processing (leftmost screen key below the 7" touchscreen), 4) Clear any lit amber PAFL. Have the volunteer tap it twice slowly until eyes and fingers flow naturally.',
        check: 'Volunteer completes all 4 taps in order without hesitation and explains why none of them cut room sound.',
      },
      {
        minute: '3:00–6:00',
        prompt: 'Drill 1 — Stuck in Aux 1: Have the volunteer turn away while you switch Mix Select to blue Aux 1 (IEMs), flip to Layer B, and switch the screen to Routing. Say: "Go—Pastor’s talking and moving Ch 1 does nothing in the room!" Time their reset.',
        check: 'Volunteer spots blue Aux 1 + Layer B, runs the 4-tap reset cleanly under 6 seconds, and avoids cranking Ch 1 into the singer’s ears.',
      },
      {
        minute: '6:00–9:00',
        prompt: 'Drill 2 — Stuck PAFL & Hidden Mute Group: Engage amber PAFL on Ch 12 and activate SK2 (Rhythm Mute / MG 1) so rhythm strips flash red. Say: "Band came back for the final song and your main meter only shows Media!" Watch them diagnose both lights calmly.',
        check: 'Volunteer clears amber PAFL on Ch 12 and taps SK2 to release MG 1 without touching individual faders.',
      },
      {
        minute: '9:00–12:00',
        prompt: 'Drill 3 — Dead Pastor Mic (Half-Split): Secretly mute the Ch 1 wireless beltpack (RF bars full, AF bars zero) while keeping the SQ-5 strip unmuted. Tell the volunteer: "Pastor is speaking—silent room!" Guide them to check the Chromatic Meter LED first, then Receiver RF vs. AF.',
        check: 'Volunteer checks Chromatic Meter (dark) -> Receiver RF (full) / AF (empty) -> unmutes beltpack or smoothly opens backup Ch 2.',
      },
      {
        minute: '12:00–15:00',
        prompt: 'Drill 4 — Mystery Silent Room (Live Meters): Pull Master LR fader down or un-route Ch 1 while leaving its green Chromatic Meter active. Have the volunteer prove the mic reached the desk and trace forward to LR Mix Select, Master fader, and PA amps.',
        check: 'Volunteer resolves all 4 staged faults without changing any Preamp Gain, EQ, or I/O patch settings.',
      },
    ],
    debriefQuestion: 'If you glance at a silent mic’s Chromatic Meter LED and it glows bright green while someone speaks, which half of the system can you immediately rule out?',
  },
  {
    id: 'huddle-x32-delta',
    title: 'Experienced Tech Fast-Walk: Soundcraft Si Impact → SQ-5 Muscle Memory',
    durationMinutes: 15,
    audience: 'Transitioning Tech',
    goal: 'Translate Soundcraft Si Impact habits first (plus X32/M32, Qu, Yamaha, or analog) straight onto SQ-5 ergonomics, Mix Select, 1:1 patching, threshold scaling, and our AR2412 + ME rig.',
    gearNeeded: [
      'SQ-5 desk on baseline Sunday scene',
      'Printed SQ-5 Quick Ref / Si Impact Translator card',
      'Closed-back headphones',
    ],
    steps: [
      {
        minute: '0:00–3:00',
        prompt: 'Walk surface & FaderGlow deltas: Soundcraft Si Impact has 24 input faders + L/R/Mono masters, 4 layers (A–D), a 5" screen, and TOTEM keys with FaderGlow light-pipes (Yellow = Pre-fade Aux, Green = Post-fade Aux, Orange = Matrix, Red = GEQ, Cyan = FX, Blue = VCA). SQ-5 has 16 faders + Master, 6 layers (A–F), a 7" screen + Touch & Turn (bottom-right, right of I/O), and NO FaderGlow tracks — glance at the far-right vertical Mix Select column (FX 1–4 blue → LR white/cyan-blue → Mix 1–4 → Mix 5–12 Aux blue / Group magenta) plus GEQ Fader Flip. Demo Reset + tap (or Reset + fader nudge UP = 0 dB, DOWN = -∞), Copy/Paste + SEL, and Assign + Mix Select + SEL.',
        check: 'Tech locates Mix Select colors, swaps layers A–F, and executes one Reset-to-0 and one Copy/Paste/Assign check cleanly.',
      },
      {
        minute: '3:00–6:00',
        prompt: 'Flag the #1 transition trap: compressor threshold scaling! Si Impact runs -52 to -6 dBFS (X32 runs -60 to 0 dBFS), while SQ-5 runs -46 to +18 dB where 0 dB = -18 dBFS — so SQ-5 -20 dB hits like Si Impact -38 dBFS! Compare FX & GEQ: Si Impact has 4 Lexicon FX engines + BSS GEQ on every bus; SQ-5 has 8 RackExtra FX engines (4 stereo send buses + 4 inserts) + 28-band GEQ via GEQ Fader Flip. Note Si Impact has no built-in automixer; SQ-5 adds D-Classic AMM under Utility > AMM (2×24 or 1×48, spoken mics only).',
        check: 'Tech dials a sensible vocal comp threshold near 0 dB (not -20 dB) and opens Utility > AMM.',
      },
      {
        minute: '6:00–9:00',
        prompt: 'Compare I/O, buses & stageboxes: Si Impact has 32 local mic inputs (24 XLR + 8 XLR/TRS combo), 16 XLR outs, Mini Stagebox (16i/32i via MADI/Cat5), ViSi Remote / ViSi Listen, and up to 20 subgroup/aux buses + 4 matrices. SQ-5 gives 16 local XLR + our AR2412 (24×12, 48 kHz dSNAKE w/ Monitor port feeding 8 × ME-500 + 3 × ME-1; DX168 has NO ME port), true 1:1 I/O patching (no X32 blocks-of-8 limit), 12 stereo-capable flexi-mixes (Aux 1–2 IEMs Pre-Fader Post-EQ, Aux 3 Livestream Post-Fader Post-Delay) + 3 stereo Matrices, and up to 3 SQ-MixPad + SQ4You = 8 total combined apps. Day to day the team runs Mixing Station (within the 8-connection app pool) while learning the physical SQ-5 surface first.',
        check: 'Tech inspects I/O > Inputs/Outputs and identifies our AR2412 Monitor port vs. DX168.',
      },
      {
        minute: '9:00–12:00',
        prompt: 'Map groups, Solo & mute families: Si Impact’s 8 VCAs (Blue FaderGlow) + 8 Mute Groups map to SQ-5’s 8 DCAs (1 Vocals, 2 Band, 3 Drums, 4 Speaking, 5 Media) + 8 Mute Groups (1–4 mapped to SK2 Rhythm [no Keys], SK3 Vox, SK4 Drums, SK8 Media; plus SK1 Tap Tempo, SK5 Talkback, SK6 SQ-Drive Rec, SK7 Next Service Scene [sim/Companion 1→2→3→1; native SQ-5 cannot skip Scene 4 — park VSC at 99+]). Solo (PFL/AFL) becomes amber PAFL. Remind: Audio Groups sum audio and require unassigning channels from direct LR; DCAs do not.',
        check: 'Tech presses SK2–SK4/SK8, identifies each DCA, and clears amber PAFL.',
      },
      {
        minute: '12:00–15:00',
        prompt: 'Upgrade Si Impact Recall/Isolate Safes to SQ-5’s 3-tier scene protection: Global Filter (system-wide categories), Recall Filter (per-scene), and Channel Safes (individual VIP channels like Ch 1 Pastor)—plus Setup > Surface > Surface Prefs > Confirm Scene Operations (direct SoftKey recalls bypass it) and safe shutdown via Home > Shut Down (amps off first!).',
        check: 'Tech correctly separates Global Filter vs. Channel Safes and finds Home > Shut Down.',
      },
    ],
    debriefQuestion: 'If a Soundcraft Si Impact (or X32) tech instinctively dials a vocal compressor threshold to -20 dB on the SQ-5, what dBFS level does it actually hit — and what happens to the singer’s dynamics?',
  },
  {
    id: 'huddle-sunday-safes-vsc',
    title: 'Lead Tech Check: SLink, Global Filter, Channel Safes & VSC Round-Trip',
    durationMinutes: 15,
    audience: 'Transitioning Tech',
    goal: 'Certify a Lead Tech on SLink/ME topology checks, 3-tier Scene safety locks, and a foolproof Virtual Soundcheck (USB-B) round-trip back to Sunday Live.',
    gearNeeded: [
      'SQ-5 connected to our AR2412 stagebox (+ 8 × ME-500, 3 × ME-1)',
      'Laptop with DAW multitrack session via rear USB-B (optional dry run)',
      'USB 3.0 flash drive formatted inside SQ-5 (Utility > USB Utility)',
    ],
    steps: [
      {
        minute: '0:00–3:00',
        prompt: 'Verify I/O > SLink status indicator is solid green with zero clock errors over shielded STP EtherCON cable. Confirm our AR2412 (48 kHz dSNAKE) Monitor port feeds the 8 × ME-500 + 3 × ME-1 personal mixers (via ME-U PoE hub or daisy-chain) with Direct Out tap at Post-Preamp or Post-EQ. (Note: DX168 lacks a dedicated ME port.)',
        check: 'Solid green SLink sync confirmed; AR2412 Monitor port feeding 11 ME units verified.',
      },
      {
        minute: '3:00–6:00',
        prompt: 'Audit Scenes > Global Filter and Channel Safes against the Sunday base show. Confirm Global Filter locks Preamp Gains, I/O Patch, Network, Mix Config, and Aux Sends; confirm Channel Safes locks Ch 1 (Pastor) and Ch 12 (Walk-in Media); enable Setup > Surface > Surface Prefs > Confirm Scene Operations (direct SoftKey recalls bypass that popup!).',
        check: 'Test-recall a secondary scene: Pastor Ch 1 stays live/untouched, preamps and Aux Sends never jump.',
      },
      {
        minute: '6:00–9:00',
        prompt: 'Confirm Utility > AMM covers spoken mics ONLY (never singing vocals) and inspect Aux 3 (Livestream) Post-Fader / Post-Delay routing toward OBS (OBS/encoder handles -14 LUFS integrated metering and -1.0 dBTP true-peak limiting).',
        check: 'Lead vocal/BGVs are unassigned from AMM; Aux 3 feeds USB-B cleanly with Room Mics unassigned from LR.',
      },
      {
        minute: '9:00–12:00',
        prompt: 'Execute a Virtual Soundcheck round-trip: confirm "01_Sunday_Live" (Local 1/2/15 + SLink 1–9) and "02_VSC_USB_32" presets exist in I/O > Library, switch Setup > Audio > USB to USB-B and recall VSC patch, verify USB badges appear on scribble strips—then IMMEDIATELY restore "01_Sunday_Live". Keep USB Mode on USB-B if OBS streams over USB-B; only switch back to SQ-Drive if your stream uses analog/Dante outputs!',
        check: 'Scribble strips return from USB badges back to LOC/SLK and USB Mode matches your live Sunday rig (USB-B for OBS, or SQ-Drive for analog/Dante stream).',
      },
      {
        minute: '12:00–15:00',
        prompt: 'Save a fresh Show backup under Utility > Data > Shows to the SQ-Drive thumb drive, verify any active SQ-Drive recording is Stopped before ejecting, check Home > Lock for midweek lockouts (Setup > Users configures profiles, passwords, and permissions), and review Amps First Off -> Home > Shut Down.',
        check: 'Show backup saved cleanly, USB drive ejected after Stop, and Sunday Live state verified on Layer A + LR.',
      },
    ],
    debriefQuestion: 'When you walk up to the SQ-5 on Sunday morning after a Thursday rehearsal, which two screens catch a forgotten Virtual Soundcheck in under five seconds?',
  },
  {
    id: 'tabletop-monitor-request',
    title: 'Role-Play: "I Can’t Hear Myself" During Rehearsal',
    durationMinutes: 12,
    audience: 'Team Tabletop',
    goal: 'Practice responding calmly to a frustrated musician’s vague monitor request using Mix Select discipline, gentle diagnosis, and clear closed-loop confirmation.',
    gearNeeded: [
      'SQ-5 desk (or printed Mix Select card / simulator on screen)',
      '1 volunteer playing "Worship Leader / Singer" on stage',
      '1 volunteer playing "Audio Tech" at the booth',
      'Optional: closed-back headphones for PAFL check',
    ],
    steps: [
      {
        minute: '0:00–2:00',
        prompt: 'Set the scene: It’s 8:25 AM, rehearsal is running behind, and the singer waves urgently saying, "I can’t hear myself at all—everything sounds buried!" Tech must NOT turn up the Main LR fader or crank Preamp Gain.',
        check: 'Tech pauses, nods calmly, and asks one clarifying question: "In your earpiece (Aux 1), do you want more of your voice or less of everything else?"',
      },
      {
        minute: '2:00–5:00',
        prompt: 'Walk the Mix Select sequence out loud: press blue Aux 1 (never White/Cyan LR), double-check the singer’s own mic level in Aux 1, and remember to look at competing loud elements (Keys/Electric) before blindly pushing everything hotter.',
        check: 'Tech checks Aux 1 first (Pre-Fader / Post-EQ), notes Aux 1 Master is at 0 dB, and makes one small 2–3 dB move instead of +10 dB.',
      },
      {
        minute: '5:00–8:00',
        prompt: 'Add a twist: The singer says, "Wait, I still don’t hear a difference!" Role-play checking the boring stuff calmly—beltpack battery, limiter/pack volume knob, single earbud seal, or wrong Aux selected—before changing the console again.',
        check: 'Tech checks pack volume/earbud seal or asks the stage lead to verify the singer is on Aux 1, then adjusts once.',
      },
      {
        minute: '8:00–12:00',
        prompt: 'Close the loop: Ask the singer to sing one chorus line and confirm with a thumbs-up, then IMMEDIATELY press White/Cyan LR Mix Select so house faders are back in sanctuary mode.',
        check: 'Tech returns Mix Select to LR right after the thumbs-up and says aloud: "Back on LR."',
      },
    ],
    debriefQuestion: 'Why is turning competing loud instruments down 2 dB in an earpiece often smarter than turning the singer’s voice up 5 dB?',
  },
  {
    id: 'tabletop-acoustic-weird',
    title: 'Role-Play: "My Acoustic Guitar Sounds Weird / Muddy / Buzzy"',
    durationMinutes: 12,
    audience: 'Team Tabletop',
    goal: 'Translate subjective musician tone words ("weird," "muddy," "buzzy," "boxy") into calm, logical stage-to-PEQ checks without guessing wildly.',
    gearNeeded: [
      'SQ-5 desk (or Acoustic strip in simulator)',
      '1 volunteer playing "Acoustic Guitarist"',
      '1 volunteer playing "Audio Tech"',
      'Acoustic Guitar + DI box (or mock prop with GND LIFT switch)',
    ],
    steps: [
      {
        minute: '0:00–2:00',
        prompt: 'Set the scene: The guitarist strums once and says, "It sounds really weird today." Tech resists twisting EQ immediately and translates the word with 2 friendly options: "Is it boomy/muffled, harsh/nasal, or buzzing when you stop playing?"',
        check: 'Tech asks a concrete either/or question instead of asking the guitarist for Hz numbers.',
      },
      {
        minute: '2:00–5:00',
        prompt: 'Round 1 — "There’s a steady low buzz." Role-play checking the stage source before EQ: powered pedalboard AC loop, 1/4" TS cable swap, and flipping the DI box GND LIFT switch.',
        check: 'Tech identifies DI GND LIFT as the first safe fix for 60 Hz hum and keeps AC wall ground intact.',
      },
      {
        minute: '5:00–8:00',
        prompt: 'Round 2 — "Now it sounds hollow and muddy with the band." Tech presses green SEL on Acoustic, confirms HPF is ON at 85–100 Hz, and trims -3 dB around 200–250 Hz (boom) or 1.5–2 kHz (piezo quack) using Touch & Turn.',
        check: 'Tech cuts mud gently before ever reaching for a treble boost.',
      },
      {
        minute: '8:00–12:00',
        prompt: 'Round 3 — Confirm context: Have the guitarist play in context with a vocal/track rather than soloed, press amber PAFL off when finished, and thank the player clearly.',
        check: 'Tech checks tone in context, clears PAFL, and avoids leaving Acoustic soloed in headphones.',
      },
    ],
    debriefQuestion: 'What is the risk of trying to fix a "weird" acoustic guitar solely by cranking High EQ before checking the DI box, battery, and HPF?',
  },
  {
    id: 'tabletop-feedback-freeze',
    title: 'Role-Play: Volunteer Freezes When Feedback Starts Mid-Song',
    durationMinutes: 10,
    audience: 'Team Tabletop',
    goal: 'Rehearse a calm, no-blame rescue between a Lead Tech and a new volunteer when a high-pitched squeal erupts live—so the volunteer leaves confident, not embarrassed.',
    gearNeeded: [
      'SQ-5 desk (or printed DCA/MUTE/LR reference)',
      '1 volunteer playing "New Operator at the Desk"',
      '1 volunteer playing "Lead Tech Mentor" (plus optional 3rd as Worship Leader)',
      'Timer set for 10-second rescue drills',
    ],
    steps: [
      {
        minute: '0:00–2:00',
        prompt: 'Normalize the moment before starting: "Every church tech causes feedback eventually. Our only goal in the first 2 seconds is protect ears calmly—never panic or blame."',
        check: 'Both participants can name the #1 first action: pull down the offending channel/source gently or mute the unused open mic.',
      },
      {
        minute: '2:00–5:00',
        prompt: 'Run the freeze drill: Lead Tech shouts "SQUEAL at 3 kHz — Pastor left their headset live behind the band!" Volunteer freezes on purpose for 2 seconds. Lead Tech models a calm low voice: "Hands steady—check Ch 1 meter LED, pull Ch 1 down 6 dB or hit MUTE."',
        check: 'Lead Tech gives ONE short actionable command (not three competing theories), and the volunteer executes it smoothly.',
      },
      {
        minute: '5:00–8:00',
        prompt: 'Swap roles & add a second cue: Feedback comes from a ringing vocal wedge during a song. Volunteer pulls the offending mic fader down 3–4 dB (or taps the screaming RTA spike narrowly on PEQ once stabilized) and breathes out.',
        check: 'Volunteer stabilizes the room in under 5 seconds without slamming Master LR to -∞ unless runaway.',
      },
      {
        minute: '8:00–10:00',
        prompt: 'Model the healthy 30-second post-service debrief: Praise what worked first ("You stayed calm and saved ears fast"), pick ONE tiny prevention habit (e.g., check Pastor mute before worship), and move on.',
        check: 'Debrief ends with encouragement and zero shame or sarcasm.',
      },
    ],
    debriefQuestion: 'When you are mentoring a frozen volunteer live during a song, why is one calm 5-word instruction better than a full explanation of acoustic physics?',
  },
  {
    id: 'tabletop-service-handoff',
    title: 'Role-Play: 9:00 AM → 11:00 AM Clean Desk Handoff',
    durationMinutes: 12,
    audience: 'Team Tabletop',
    goal: 'Run a crisp 2-minute verbal + visual booth handoff between services so the incoming operator inherits zero hidden Aux views, stuck PAFLs, dead batteries, or surprise mutes.',
    gearNeeded: [
      'SQ-5 desk on Layer A with baseline Sunday scene',
      'Sunday Checklist / Pocket Card',
      '2 volunteers: "Outgoing 9:00 AM Tech" & "Incoming 11:00 AM Tech"',
    ],
    steps: [
      {
        minute: '0:00–3:00',
        prompt: 'Stage 2 realistic leftover quirks on purpose before the drill (e.g., Mix Select left on blue Aux 1, amber PAFL lit on Ch 12 Media, or Ch 1 Pastor battery noted at 35%).',
        check: 'Outgoing tech intentionally scans the desk before speaking to the incoming tech.',
      },
      {
        minute: '3:00–6:00',
        prompt: 'Run the 4-point visual reset out loud: 1) Layer A, 2) White/Cyan LR Mix Select (NOT blue Aux), 3) Processing screen, 4) All amber PAFLs clear and SK2–SK4/SK8 Mute Groups set for walk-in.',
        check: 'Incoming tech verifies all 4 points with their own eyes while the outgoing tech stays beside them.',
      },
      {
        minute: '6:00–9:00',
        prompt: 'Pass along the 3 human notes that a console cannot show: 1) Wireless battery levels (swap anything below 75%!), 2) Any service-order changes (guest speaker, baptism mic, video tweak), and 3) SQ-Drive / OBS recording status.',
        check: 'Outgoing tech gives concrete specifics (e.g., "Ch 1 pack swapped to fresh AAs at 10:15")—not "everything’s fine."',
      },
      {
        minute: '9:00–12:00',
        prompt: 'Transfer ownership cleanly: Incoming tech asks one clarifying question, touches Layer A/LR to take the wheel, and Outgoing tech confirms where they will be (or if they are heading out) before leaving the booth.',
        check: 'Both techs confirm verbally: "You have the desk" / "I have the desk" before walk-in music continues.',
      },
    ],
    debriefQuestion: 'Which single unspoken surprise between a 9:00 AM and 11:00 AM service causes the most Sunday morning stress—and how does a 2-minute handoff prevent it?',
  },
];
