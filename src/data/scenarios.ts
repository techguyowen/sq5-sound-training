import type { CrisisScenario } from '../types/domain';

export const CRISIS_SCENARIOS: CrisisScenario[] = [
  // ── 1 (start optimal index: 1) ────────────────────────────────────────────
  {
    id: 'crisis-pastor-silent',
    title: 'No Sound from the Pastor’s Headset Mic',
    urgency: 'Critical',
    timeContext: '2 minutes before the sermon',
    summary:
      'The final worship song just ended. The Pastor walks onto the platform wearing their wireless earset and taps it—zero sound in the sanctuary.',
    startNodeId: 'start',
    nodes: {
      start: {
        id: 'start',
        situation:
          'You unmute Ch 1 (Pastor Headset, Local 1) and push the fader to 0 dB, but the room is completely silent. You have seconds before the Pastor begins speaking.',
        consoleReadout: [
          { label: 'Ch 1 Input Meter', value: '-inf (No Signal)', status: 'alert' },
          { label: 'Ch 1 Mute', value: 'Unmuted', status: 'ok' },
          { label: 'DCA 4 Mute (Speaking)', value: 'Unmuted', status: 'ok' },
        ],
        choices: [
          {
            id: 'c-crank-gain',
            label: 'Crank Ch 1 Preamp Gain to +50 dB and push LR Master up',
            nextNodeId: 'gain-blast',
            feedback: 'Never crank gain blindly on a dead channel—if the mic suddenly unmutes, it will blast deafening feedback.',
          },
          {
            id: 'c-half-split',
            label: 'Check the wireless receiver RF & AF meters right beside the console (Half-Split)',
            nextNodeId: 'check-receiver',
            isOptimal: true,
            feedback: 'Smart half-splitting: zero signal at the SQ-5 input meter means the fault is upstream of the preamp.',
          },
          {
            id: 'c-reboot-sq5',
            label: 'Shut down the SQ-5 (clear channel selection → Home screen → Shut Down) and cycle the rear power switch',
            nextNodeId: 'reboot-disaster',
            feedback: 'Shutting down halts the OS until you cycle the rear power switch—costing 45+ seconds of dead air without fixing an upstream wireless issue.',
          },
        ],
      },
      'check-receiver': {
        id: 'check-receiver',
        situation:
          'You glance at the Shure wireless receiver in the booth rack. RF bars are FULL (5/5), battery icon shows 4 hours left, but the AF (Audio) meter is completely dead while the Pastor speaks.',
        consoleReadout: [
          { label: 'Receiver RF Meter', value: '5/5 Bars (Strong)', status: 'ok' },
          { label: 'Receiver AF Meter', value: '0 Bars (Silent)', status: 'alert' },
          { label: 'Ch 2 Wired SM58', value: 'Muted / Ready on Stage', status: 'ok' },
        ],
        choices: [
          {
            id: 'c-48v-receiver',
            label: 'Turn ON +48V Phantom Power on Ch 1 to power the headset',
            nextNodeId: 'wrong-48v',
            feedback: 'Wireless receivers do not pass +48V over radio waves; the beltpack supplies bias power locally.',
          },
          {
            id: 'c-rescan-freq',
            label: 'Trigger an RF frequency rescan on the receiver mid-sermon',
            nextNodeId: 'rescan-disaster',
            feedback: 'RF is already 5/5! Running a rescan kills the active RF link and knocks the beltpack out of sync mid-sermon.',
          },
          {
            id: 'c-handheld-backup',
            label: 'Give the stage cue to check TX mute/cable—and if still dead, hand off the wired Ch 2 SM58 backup',
            nextNodeId: 'gold-resolved',
            isOptimal: true,
            feedback: 'Full RF + zero AF usually points to TX mute, a loose headset cable, a damaged capsule, or TX gain turned down. Cueing a quick check—with Ch 2 wired SM58 staged separately as fallback—covers every case cleanly.',
          },
        ],
      },
      'gain-blast': {
        id: 'gain-blast',
        situation:
          'You crank Gain to +50 dB. Suddenly the Pastor realizes their beltpack mute switch was on and flips it OFF—a massive feedback screech rips through the sanctuary!',
        consoleReadout: [
          { label: 'Ch 1 Input Meter', value: 'CLIPPING (> 0 dBFS)', status: 'alert' },
          { label: 'Sanctuary PA', value: 'Feedback Howl', status: 'alert' },
        ],
        choices: [
          {
            id: 'c-recover-gain',
            label: 'Mute Ch 1 first immediately, reset Gain to +26 dB, verify meter levels, then unmute smoothly',
            nextNodeId: 'silver-recovered',
            isOptimal: true,
            feedback: 'Good recovery muting first before touching gain, though checking the receiver RF/AF meters upstream would have avoided the feedback blast completely.',
          },
        ],
      },
      'reboot-disaster': {
        id: 'reboot-disaster',
        situation:
          'You clear channel selection to reach the Home screen, tap Shut Down (halting the OS), and cycle the rear power switch. After 45 seconds of awkward silence, the SQ-5 boots back up—and Ch 1 is STILL silent because the Pastor’s beltpack mute switch is still engaged.',
        consoleReadout: [
          { label: 'Ch 1 Input Meter', value: '-inf (Still Dead)', status: 'alert' },
          { label: 'Elapsed Dead Air', value: '45+ seconds', status: 'alert' },
        ],
        outcome: {
          resolved: false,
          rating: 'Needs Review',
          summary: 'Shutting down and power-cycling the SQ-5 wasted 45+ seconds without diagnosing the upstream wireless fault.',
          rootCause: 'The Pastor’s wireless beltpack mute switch was left ON (Full RF, Zero AF on the receiver).',
          preventionTip: 'Always use Half-Splitting: if the SQ-5 input meter is dead, check the wireless receiver RF/AF meters first—and note that the SQ-5 has no physical Home button (clear channel selection → Home screen → Shut Down, then cycle the rear switch).',
        },
      },
      'rescan-disaster': {
        id: 'rescan-disaster',
        situation:
          'The receiver immediately drops its 5/5 RF lock to scan for open frequencies. Now even when the Pastor flips their beltpack mute OFF, the transmitter is out of sync and dead—forcing a frantic dash onstage with the wired Ch 2 SM58 after 35 seconds of silence.',
        consoleReadout: [
          { label: 'Receiver RF Link', value: 'DROPPED (Scanning)', status: 'alert' },
          { label: 'Elapsed Dead Air', value: '35 seconds', status: 'alert' },
        ],
        outcome: {
          resolved: false,
          rating: 'Needs Review',
          summary: 'Rescanning RF mid-sermon killed a healthy 5/5 wireless link and turned a quick mute flip into a prolonged outage.',
          rootCause: 'Beltpack mute switch was ON (Full RF, Zero AF)—never an RF frequency conflict.',
          preventionTip: 'If RF bars are full and AF is dead, never rescan mid-service! Check TX mute, headset cable, capsule, and TX gain first—and keep the wired Ch 2 SM58 backup ready.',
        },
      },
      'wrong-48v': {
        id: 'wrong-48v',
        situation:
          'Toggling +48V Phantom Power does nothing for a muted wireless beltpack. A stage volunteer finally notices the Pastor’s beltpack mute switch is on and flips it, bringing audio back after 20 seconds of silence.',
        consoleReadout: [
          { label: 'Ch 1 Status', value: 'Delayed Recovery', status: 'warn' },
          { label: 'Ch 1 Input Meter', value: '0 dB SQ (-18 dBFS)', status: 'ok' },
        ],
        outcome: {
          resolved: true,
          rating: 'Silver',
          summary: 'Audio returned, though toggling +48V on a wireless receiver input wasted crucial seconds.',
          rootCause: 'Beltpack mute switch was engaged (Full RF, Zero AF).',
          preventionTip: 'Lock out the physical mute switch on Pastor wireless beltpacks in the transmitter menu so only the sound booth controls muting.',
        },
      },
      'silver-recovered': {
        id: 'silver-recovered',
        situation:
          'You slam Mute on Ch 1 first, reset Gain to +26 dB, verify healthy level, and unmute cleanly. The sermon continues after a jarring scare.',
        consoleReadout: [
          { label: 'Ch 1 Gain', value: '+26 dB (Nominal)', status: 'ok' },
          { label: 'Ch 1 Input Meter', value: '0 dB SQ (-18 dBFS)', status: 'ok' },
        ],
        outcome: {
          resolved: true,
          rating: 'Silver',
          summary: 'You recovered safely by muting Ch 1 before resetting gain, but blind gain boosting created an avoidable scare.',
          rootCause: 'Beltpack mute switch was ON; boosting preamp gain blindly caused a feedback spike when unmuted.',
          preventionTip: 'Never crank gain past nominal on a dead channel—diagnose upstream via RF/AF meters first.',
        },
      },
      'gold-resolved': {
        id: 'gold-resolved',
        situation:
          'Within moments you spot Full RF / Zero AF and use the pre-agreed stage confidence cue so the Pastor checks their beltpack mute (with the wired Ch 2 SM58 staged on the stand as a separate fallback in case the cable, capsule, or TX gain was at fault). Their voice enters cleanly at 0 dB SQ (-18 dBFS).',
        consoleReadout: [
          { label: 'Receiver RF / AF', value: '5/5 RF | Healthy AF', status: 'ok' },
          { label: 'Ch 1 Input Meter', value: '0 dB SQ (-18 dBFS)', status: 'ok' },
          { label: 'Sanctuary PA', value: 'Crystal Clear', status: 'ok' },
        ],
        outcome: {
          resolved: true,
          rating: 'Gold',
          summary: 'Calm half-splitting caught the upstream wireless fault immediately with zero panic and a clean backup handoff ready.',
          rootCause: 'The Pastor’s beltpack mute switch was engaged (Full RF, Zero AF).',
          preventionTip: 'Disable the hardware mute switch in the transmitter menu, keep a pre-agreed stage confidence cue, and check TX mute, headset cable, capsule, and TX gain whenever RF is full with zero AF. Always keep Ch 2 (Local 2 wired SM58) tested as backup.',
        },
      },
    },
  },

  // ── 2 (start optimal index: 2) ────────────────────────────────────────────
  {
    id: 'crisis-vocal-feedback',
    title: 'Piercing Feedback Howl During Worship',
    urgency: 'Critical',
    timeContext: 'Bridge of the second worship song',
    summary:
      'During a quiet bridge, a shrill upper-midrange feedback ring builds rapidly across the sanctuary and threatens to drown out the moment.',
    startNodeId: 'start',
    nodes: {
      start: {
        id: 'start',
        situation:
          'A sharp howl erupts during a quiet bridge while Ch 3 (Lead Vocal) and Ch 4 (BGV 1) are open (Ch 1 Pastor Headset is muted while seated between welcome and sermon). You need to pinpoint the offending mic fast before cutting the wrong channel.',
        consoleReadout: [
          { label: 'SQ-5 Main RTA', value: 'Sharp Spike @ 3.15 kHz', status: 'alert' },
          { label: 'Open Vocal Mics', value: 'Ch 3, Ch 4 (Ch 1 Pastor Muted)', status: 'warn' },
          { label: 'LR Output Level', value: '-26 dBFS (-8 dB SQ), spiking @ 3.15 kHz', status: 'alert' },
        ],
        choices: [
          {
            id: 'c-cut-lr-lows',
            label: 'Pull down the LR Master GEQ low bands (or sweep a PEQ low cut up to 400 Hz)',
            nextNodeId: 'wrong-lr-lows',
            feedback: 'Cutting bass below 400 Hz on the LR Master does nothing to a 3.15 kHz upper-midrange howl and hollows out the entire band.',
          },
          {
            id: 'c-mute-lr',
            label: 'Mute the entire LR Main output in panic',
            nextNodeId: 'mute-all-fail',
            feedback: 'Killing the entire sanctuary PA mid-song stops worship dead when only one open mic is feeding back.',
          },
          {
            id: 'c-spot-mic',
            label: 'Scan channel meters & stage sightlines to find the spiking mic, pull it down 4 dB, then select that channel to view its PEQ RTA overlay',
            nextNodeId: 'notch-rta',
            isOptimal: true,
            feedback: 'Great triage: scanning meters and sightlines isolates the loop fast, and selecting the offending channel displays its dedicated PEQ RTA overlay.',
          },
        ],
      },
      'notch-rta': {
        id: 'notch-rta',
        situation:
          'Your scan catches it instantly: BGV 1 (Ch 4) is peaking above Lead Vocal because she cupped her hand over the cardioid grille, turning it omnidirectional! Pulling Ch 4 down 4 dB stops the howl. You select Ch 4 to view its PEQ RTA overlay and see the hot spot at 3.15 kHz.',
        consoleReadout: [
          { label: 'Offending Channel', value: 'Ch 4 (BGV 1 — Grille Cupped)', status: 'warn' },
          { label: 'Feedback Status', value: 'Stopped (-4 dB Dip)', status: 'ok' },
          { label: 'Ch 4 PEQ RTA Overlay', value: '3.15 kHz Peak Visible', status: 'warn' },
        ],
        choices: [
          {
            id: 'c-notch-main-lr',
            label: 'Notch 3.15 kHz narrowly on Main LR PEQ/GEQ instead of Ch 4',
            nextNodeId: 'silver-lr-notch',
            feedback: 'That stops the ring for now, but permanently cuts 3.15 kHz clarity out of every vocal, guitar, and even the Pastor’s speech later!',
          },
          {
            id: 'c-narrow-notch',
            label: 'Treat hand-cupping as a transient fix (dip fader + cue proper grip); only add a temporary narrow Ch 4 notch (Q = 6.0, -3 to -4.5 dB @ 3.15 kHz) if it still rings',
            nextNodeId: 'gold-feedback',
            isOptimal: true,
            feedback: 'Smart distinction: don’t permanently scar a channel’s EQ for a momentary cupped grille—fix the grip first and use a surgical narrow notch only as needed.',
          },
        ],
      },
      'wrong-lr-lows': {
        id: 'wrong-lr-lows',
        situation:
          'All the bass and kick disappear from the room, yet the 3.15 kHz squeal keeps screaming until you spot the cupped handheld mic and pull it down.',
        consoleReadout: [
          { label: 'LR Low End', value: 'Hollowed Out', status: 'alert' },
          { label: '3.15 kHz Spike', value: 'Still Ringing', status: 'alert' },
        ],
        outcome: {
          resolved: false,
          rating: 'Needs Review',
          summary: 'Cutting LR Master GEQ low bands / PEQ low cut hollowed out the band without touching the 3.15 kHz feedback.',
          rootCause: 'A singer cupped their cardioid mic grille, destroying rear rejection and triggering a 3.15 kHz loop.',
          preventionTip: 'Scan meters and stage sightlines to find the offending mic, pull its fader down 3–5 dB FIRST, then select that channel to view its PEQ RTA overlay.',
        },
      },
      'mute-all-fail': {
        id: 'mute-all-fail',
        situation:
          'The entire sanctuary drops to dead silence mid-chorus while the band keeps playing acoustically.',
        consoleReadout: [
          { label: 'LR Master', value: 'MUTED', status: 'alert' },
        ],
        outcome: {
          resolved: false,
          rating: 'Needs Review',
          summary: 'Muting LR killed the whole service instead of isolating the single feeding vocal mic.',
          rootCause: 'A cupped handheld vocal mic triggered 3.15 kHz feedback.',
          preventionTip: 'Identify the open vocal mic via SQ-5 channel meters and sightlines, pull its fader down 4 dB, and check its PEQ RTA overlay.',
        },
      },
      'silver-lr-notch': {
        id: 'silver-lr-notch',
        situation:
          'The feedback stops quickly, though the whole sanctuary mix—Lead Vocal, guitars, and later the Pastor’s voice—sounds slightly duller because 3.15 kHz presence is carved out of Main LR.',
        consoleReadout: [
          { label: 'Feedback Status', value: 'Controlled', status: 'ok' },
          { label: 'Main LR 3.15 kHz', value: 'Notched (Affects All Sources)', status: 'warn' },
        ],
        outcome: {
          resolved: true,
          rating: 'Silver',
          summary: 'You stopped the ring quickly, but notching Main LR penalized every channel for one singer’s cupped mic.',
          rootCause: 'Cupped handheld mic grille on Ch 4 caused a 3.15 kHz feedback loop.',
          preventionTip: 'Fix single-mic feedback on the offending channel (after pulling its fader and checking grip), never on the Main LR bus.',
        },
      },
      'gold-feedback': {
        id: 'gold-feedback',
        situation:
          'You ease Ch 4 back smoothly as the singer adjusts her hand off the grille, keeping a gentle temporary 3.15 kHz narrow cut only until you confirm it holds clean. After service you remind her gently to grip the handle instead of the capsule, and bypass the temporary notch if proper grip stays ring-free.',
        consoleReadout: [
          { label: 'Ch 4 PEQ HM', value: '3.15 kHz | -3.5 dB | Q 6.0 (Temp)', status: 'ok' },
          { label: 'Main LR EQ', value: 'Untouched / Clean', status: 'ok' },
        ],
        outcome: {
          resolved: true,
          rating: 'Gold',
          summary: 'Disciplined meter/sightline triage plus separating the transient hand-cup fix from a permanent notch kept the worship moment invisible.',
          rootCause: 'Cupping the cardioid grille turned Ch 4 omnidirectional and triggered a 3.15 kHz loop.',
          preventionTip: 'Coach vocalists to grip the handle, select the offending channel to inspect its PEQ RTA overlay, and only save permanent narrow notches for ringing that persists with proper mic technique.',
        },
      },
    },
  },

  // ── 3 (start optimal index: 0) ────────────────────────────────────────────
  {
    id: 'crisis-livestream-no-music',
    title: 'Livestream Chat: "Only Pastor, No Music!"',
    urgency: 'High',
    timeContext: 'First worship song of the 9:00 AM service',
    summary:
      'The online host texts you: "We heard the Pastor’s welcome clearly, but now that the band started singing, the livestream is totally silent!"',
    startNodeId: 'start',
    nodes: {
      start: {
        id: 'start',
        situation:
          'In the sanctuary, the full worship band sounds huge. Yet on the Livestream OBS meter, audio is hovering near -52 dBFS.',
        consoleReadout: [
          { label: 'Sanctuary LR Meter', value: '+4 dB SQ (-14 dBFS · Full Band)', status: 'ok' },
          { label: 'Aux 3 (Livestream) Master', value: '-34 dB SQ (-52 dBFS)', status: 'alert' },
          { label: 'OBS Input', value: 'Connected (USB-B · USB 1-2)', status: 'ok' },
        ],
        choices: [
          {
            id: 'c-check-aux3',
            label: 'Press Aux 3 (Livestream) Mix Select to inspect Sends-on-Faders for the band channels',
            nextNodeId: 'inspect-aux3',
            isOptimal: true,
            feedback: 'Checking Aux 3 Sends-on-Faders immediately reveals what is actually feeding the broadcast bus.',
          },
          {
            id: 'c-restart-obs',
            label: 'Tell the video tech to stop and restart the YouTube stream in OBS',
            nextNodeId: 'restart-obs-fail',
            feedback: 'Stopping the stream drops every online viewer and won’t fix an empty Aux 3 mix from the SQ-5.',
          },
          {
            id: 'c-crank-obs-gain',
            label: 'Add +30 dB digital gain inside OBS audio filters',
            nextNodeId: 'obs-gain-fail',
            feedback: 'Adding +30 dB to an empty bus only blasts hiss and brutally distorts the Pastor’s mic the instant they speak again!',
          },
        ],
      },
      'inspect-aux3': {
        id: 'inspect-aux3',
        situation:
          'You press Aux 3 Mix Select and immediately see the problem: Ch 1 (Pastor) is at 0 dB, but Ch 3–11 (Vocals, Guitars, Keys, Bass, Drums) are all at -inf because someone did a Scene recall for a "Midweek Speaking" event!',
        consoleReadout: [
          { label: 'Aux 3: Ch 1 Pastor', value: '0 dB', status: 'ok' },
          { label: 'Aux 3: Ch 3–11 Band', value: '-inf (All Down)', status: 'alert' },
          { label: 'Aux 3 Tap Point', value: 'Post-Delay (Post-Fader)', status: 'ok' },
        ],
        choices: [
          {
            id: 'c-slam-all-plus10',
            label: 'Slam every band channel in Aux 3 up to +10 dB without listening on headphones',
            nextNodeId: 'silver-clipping',
            feedback: 'Online viewers hear music now, but slamming sends to +10 dB clips OBS into harsh distortion until you pull them back.',
          },
          {
            id: 'c-bring-up-band',
            label: 'Engage amber PAFL on Aux 3, raise Vocals & Band Post-Fader sends to 0 dB unity (Kick +2 dB), check Aux 3 comp/limiter, then return to LR',
            nextNodeId: 'gold-stream',
            isOptimal: true,
            feedback: 'Post-Fader unity (0 dB) mirrors your FOH fader moves automatically, while PAFL headphones and the Aux 3 compressor/limiter protect peaks.',
          },
        ],
      },
      'restart-obs-fail': {
        id: 'restart-obs-fail',
        situation:
          'The stream disconnects 85 online viewers. When it restarts, the band is STILL silent because Aux 3 has no band sends raised.',
        consoleReadout: [
          { label: 'YouTube Stream', value: 'Disconnected / Dropped Viewers', status: 'alert' },
          { label: 'Aux 3 Band Sends', value: 'Still at -inf', status: 'alert' },
        ],
        outcome: {
          resolved: false,
          rating: 'Needs Review',
          summary: 'Restarting OBS dropped online viewers without checking the SQ-5 Aux 3 sends.',
          rootCause: 'Band channels Ch 3–11 were pulled down to -inf in the Aux 3 (Livestream) mix.',
          preventionTip: 'Press Aux 3 Mix Select and PAFL during rehearsal every Sunday to verify all band channels are feeding the broadcast bus over USB-B (USB 1-2).',
        },
      },
      'obs-gain-fail': {
        id: 'obs-gain-fail',
        situation:
          'Adding +30 dB inside OBS floods the stream with loud hiss—and the moment the Pastor speaks a transition line, distorted red-clipped bleed rips through viewers’ speakers while music is still missing!',
        consoleReadout: [
          { label: 'OBS Meter', value: 'Hiss + Distorted Pastor Bleed', status: 'alert' },
          { label: 'Aux 3 Band Sends', value: 'Still at -inf', status: 'alert' },
        ],
        outcome: {
          resolved: false,
          rating: 'Needs Review',
          summary: 'Boosting +30 dB in OBS never restores missing band sends—it only blasts hiss and clips Pastor audio.',
          rootCause: 'Band channels Ch 3–11 were left at -inf in Aux 3 after a midweek speaking Scene recall.',
          preventionTip: 'Leave OBS input gain near unity and fix broadcast mix levels at the source inside SQ-5 Aux 3 Sends-on-Faders.',
        },
      },
      'silver-clipping': {
        id: 'silver-clipping',
        situation:
          'Online chat says "It’s loud and distorted!" You quickly pull the sends back toward 0 dB unity so viewers can tolerate the mix while you refine Aux 3.',
        consoleReadout: [
          { label: 'OBS Meter', value: 'Peaking Red → Pulled Back', status: 'warn' },
        ],
        outcome: {
          resolved: true,
          rating: 'Silver',
          summary: 'Music returned to the stream, but blind +10 dB boosting caused harsh clipping before recovery.',
          rootCause: 'Aux 3 band sends were wiped by a midweek speaking Scene recall.',
          preventionTip: 'Use Post-Fader sends near 0 dB unity so Aux 3 mirrors FOH, monitor with PAFL headphones, and engage an Aux 3 bus compressor + sample-peak limiter (metering -14 LUFS int / -1.0 dBTP max over time).',
        },
      },
      'gold-stream': {
        id: 'gold-stream',
        situation:
          'Listening on PAFL headphones, you smoothly bring Ch 3–11 to Post-Fader 0 dB unity (mirroring your FOH mix balance automatically), confirm the Aux 3 compressor/sample-peak limiter catches loud drum transients cleanly, and return Mix Select to LR. Over the next song, OBS loudness metering settles smoothly toward target without peaking.',
        consoleReadout: [
          { label: 'Aux 3 Band Sends', value: '0 dB Unity (Post-Fader)', status: 'ok' },
          { label: 'Aux 3 Dynamics', value: 'Bus Comp / Peak Limiter Active', status: 'ok' },
          { label: 'Active Mix', value: 'Returned to LR', status: 'ok' },
        ],
        outcome: {
          resolved: true,
          rating: 'Gold',
          summary: 'Fast Aux 3 inspection and Post-Fader unity sends restored a balanced broadcast mix cleanly over USB-B without dropping the stream.',
          rootCause: 'Band channel sends to Aux 3 had been cleared by a midweek speaking Scene recall.',
          preventionTip: 'Set Aux Sends to Block in Scenes > Global Filter on your baseline Show file, keep Aux 3 Post-Fader near 0 dB unity with a bus compressor/sample-peak limiter, and check integrated loudness (-14 LUFS / -1.0 dBTP ceiling) over the full song rather than guessing in one second.',
        },
      },
    },
  },

  // ── 4 (start optimal index: 2) ────────────────────────────────────────────
  {
    id: 'crisis-slink-disconnect',
    title: 'SLink Stagebox Lost Connection',
    urgency: 'Critical',
    timeContext: '15 minutes before service during line check',
    summary:
      'All stage instruments and vocals suddenly drop out and the SQ-5 shows a red SLink connection warning on the I/O screen.',
    startNodeId: 'start',
    nodes: {
      start: {
        id: 'start',
        situation:
          'Ch 1 (Local 1 Pastor), Ch 2 (Local 2 Wired SM58 Backup), and Ch 12 (Local 15 Media PC) still work, but Ch 3–11 on the AR2412 stagebox are completely dead. On the rear of the SQ-5, the SLink LED is dark/off (note: flashing red/yellow indicates a firmware or mode mismatch rather than an unplugged cable).',
        consoleReadout: [
          { label: 'Rear SLink LED', value: 'Dark / Off (No Link)', status: 'alert' },
          { label: 'Local Inputs (Ch 1, 2, 12)', value: 'Active', status: 'ok' },
          { label: 'I/O Screen Warning', value: 'AR2412 Disconnected', status: 'alert' },
        ],
        choices: [
          {
            id: 'c-switch-usb',
            label: 'Switch all channels to USB on the I/O screen',
            nextNodeId: 'wrong-usb',
            feedback: 'Switching to USB won’t bring live stage mics back—it disconnects them from SLink completely.',
          },
          {
            id: 'c-recall-scene1',
            label: 'Repeatedly recall Scene 1 (Sunday Worship) hoping SLink resets',
            nextNodeId: 'wrong-usb',
            feedback: 'Scene recalls cannot repair a dead physical cable or unplugged stagebox.',
          },
          {
            id: 'c-check-power-cable',
            label: 'Take 2 seconds to check the booth rear SLink port first, then grab a spare STP EtherCON cable to check AR2412 power and stagebox port',
            nextNodeId: 'inspect-stagebox',
            isOptimal: true,
            feedback: 'Physical layer first—starting with a 2-second check at the booth rear before walking onstage saves precious time.',
          },
        ],
      },
      'inspect-stagebox': {
        id: 'inspect-stagebox',
        situation:
          'The booth rear plug is seated firmly, so you walk straight to the stage. AR2412 power is solid green, but a midweek volunteer had temporarily swapped in an unshielded office Cat5e patch cable (missing a locking EtherCON shell)—and a musician tripped over it, snapping the plastic tab and yanking it halfway out!',
        consoleReadout: [
          { label: 'AR2412 Power', value: 'ON (Green)', status: 'ok' },
          { label: 'Stagebox Cable', value: 'Unshielded Office Cat5e (Broken Tab)', status: 'alert' },
        ],
        choices: [
          {
            id: 'c-push-broken-back',
            label: 'Mute LR + IEMs first, reseat and tape the broken office Cat5e cable in place to finish check',
            nextNodeId: 'silver-tape',
            feedback: 'Muting LR + IEMs before hot-reseating safely prevented speaker/ear pops—but a taped unshielded cable with a broken tab still risks dropping mid-service!',
          },
          {
            id: 'c-swap-shielded',
            label: 'Mute LR + IEMs, swap in the spare locking Shielded (STP) EtherCON cable, verify green SLink lock, then unmute',
            nextNodeId: 'gold-slink',
            isOptimal: true,
            feedback: 'Muting outputs before re-linking protects speakers and IEMs, and a locking STP EtherCON cable prevents future dropouts.',
          },
        ],
      },
      'wrong-usb': {
        id: 'wrong-usb',
        situation:
          'Changing software routing or recalling scenes cannot fix a disconnected physical cable—every stage mic remains dead while the clock ticks down to service.',
        consoleReadout: [
          { label: 'Ch 3–11 Status', value: 'No Stagebox Signal', status: 'alert' },
          { label: 'Rear SLink LED', value: 'Still Dark / Off', status: 'alert' },
        ],
        outcome: {
          resolved: false,
          rating: 'Needs Review',
          summary: 'Software changes cannot fix a physical SLink stagebox disconnection.',
          rootCause: 'A loose, unshielded office Cat5e cable disconnected the AR2412 from SLink (rear LED dark/off).',
          preventionTip: 'Check the rear SLink LED first (dark/off = physical link loss; flashing red/yellow = firmware mismatch), check booth rear port in 2 seconds, then check stagebox power and swap to shielded STP EtherCON.',
        },
      },
      'silver-tape': {
        id: 'silver-tape',
        situation:
          'Because you muted LR and IEMs before hot-reseating, the SLink light locks green silently with zero pops. It holds through line check, though everyone stays nervous walking near the taped office patch cable.',
        consoleReadout: [
          { label: 'SLink Status', value: 'Linked (Fragile Cable)', status: 'warn' },
          { label: 'Speakers / IEMs', value: 'Protected (Muted on Reseat)', status: 'ok' },
        ],
        outcome: {
          resolved: true,
          rating: 'Silver',
          summary: 'Safe muted hot-reseat restored audio cleanly, but leaving a taped unshielded office cable onstage risks a mid-service dropout.',
          rootCause: 'A non-locking unshielded office Cat5e patch cable was swapped in midweek and kicked loose onstage.',
          preventionTip: 'Use only Shielded Twisted Pair (STP) Cat5e/6 cables with locking EtherCON shells, label them "AUDIO ONLY — DO NOT BORROW", and keep a tested spare coiled in the booth.',
        },
      },
      'gold-slink': {
        id: 'gold-slink',
        situation:
          'You mute LR + IEMs, click in the spare shielded EtherCON cable cleanly at both ends, watch the SLink LED lock solid green at 48 kHz dSNAKE in 3 seconds, and unmute. Every stage channel returns dead-quiet and rock-solid.',
        consoleReadout: [
          { label: 'SLink Status', value: 'LOCKED 48 kHz dSNAKE (GREEN)', status: 'ok' },
          { label: 'Cable Type', value: 'Shielded STP EtherCON', status: 'ok' },
        ],
        outcome: {
          resolved: true,
          rating: 'Gold',
          summary: 'Fast booth-first physical triage and safe mute-before-relink swap restored full AR2412 stagebox audio permanently.',
          rootCause: 'An unshielded office Cat5e cable substituted midweek was kicked loose at the AR2412.',
          preventionTip: 'Always run shielded STP EtherCON cabling for SLink under cable ramps, and know the rear LED cues: dark/off = link lost; flashing red/yellow = firmware mismatch.',
        },
      },
    },
  },

  // ── 5 (start optimal index: 1) ────────────────────────────────────────────
  {
    id: 'crisis-acoustic-hum',
    title: 'Loud 60 Hz Hum When Acoustic Guitar Plugs In',
    urgency: 'Moderate',
    timeContext: 'Sunday morning rehearsal',
    summary:
      'The acoustic guitarist plugs into their AC-powered pedalboard and an active DI box on stage, and a loud, steady 60 Hz hum fills the sanctuary and every musician’s IEMs.',
    startNodeId: 'start',
    nodes: {
      start: {
        id: 'start',
        situation:
          'The guitarist connects their acoustic into an AC-powered pedalboard feeding an active DI box on Ch 5 (SLink 3). Even when nobody is strumming, Ch 5 shows a constant -24 dBFS (-6 dB SQ) floor with a steady electrical hum.',
        consoleReadout: [
          { label: 'Ch 5 Idle Meter', value: '-24 dBFS (-6 dB SQ)', status: 'alert' },
          { label: 'Ch 5 RTA', value: '60 Hz + 120 Hz Spike', status: 'alert' },
          { label: 'Chain (+48V ON)', value: 'Guitar → AC Pedalboard → Active DI', status: 'warn' },
        ],
        choices: [
          {
            id: 'c-gate-it',
            label: 'Slap a Noise Gate on Ch 5 to hide the -24 dBFS hum between chords',
            nextNodeId: 'gate-hum-fail',
            feedback: 'Gating a -24 dBFS 60 Hz hum never fixes the ground loop—every soft fingerpicked note opens the gate straight into loud buzz!',
          },
          {
            id: 'c-ground-lift',
            label: 'Mute Ch 5 briefly, cue the guitarist via Talkback (SK5) during rehearsal to flip GND LIFT on the DI box, then unmute',
            nextNodeId: 'gold-hum',
            isOptimal: true,
            feedback: 'A steady 60 Hz + 120 Hz spike from an AC-powered pedalboard through a DI is the textbook signature of an audio ground loop.',
          },
          {
            id: 'c-cheater-plug',
            label: 'Put a 3-prong-to-2-prong AC cheater plug on the guitarist’s pedalboard power strip',
            nextNodeId: 'unsafe-cheater',
            feedback: 'NEVER lift AC electrical safety ground! That creates a lethal shock hazard on stage.',
          },
        ],
      },
      'unsafe-cheater': {
        id: 'unsafe-cheater',
        situation:
          'The tech director immediately stops you—lifting AC safety ground can energize the guitarist’s strings and vocal mic chassis with 120V.',
        consoleReadout: [
          { label: 'Electrical Safety', value: 'HAZARD — ABORTED', status: 'alert' },
        ],
        outcome: {
          resolved: false,
          rating: 'Needs Review',
          summary: 'AC cheater plugs are never an acceptable audio fix due to electrocution risk.',
          rootCause: 'Audio shield ground loop between the AC-powered pedalboard circuit and the stagebox/booth circuit.',
          preventionTip: 'Always use the DI box’s audio GND LIFT switch (pin 1 lift), never an AC power ground lift.',
        },
      },
      'gate-hum-fail': {
        id: 'gate-hum-fail',
        situation:
          'The room goes quiet only when the guitarist stops completely. Every gentle intro chord opens the gate straight into audible 60 Hz buzz in the sanctuary, IEMs, and livestream—and soft trailing notes get chopped off abruptly.',
        consoleReadout: [
          { label: 'Ch 5 Gate', value: 'Chopping Soft Notes', status: 'alert' },
          { label: '60 Hz Hum', value: 'Still -24 dBFS Under Playing', status: 'alert' },
        ],
        outcome: {
          resolved: false,
          rating: 'Needs Review',
          summary: 'Gating a -24 dBFS ground-loop hum leaves the fault unresolved and ruins acoustic dynamics.',
          rootCause: 'Ground loop between the AC-powered pedalboard and audio ground on Ch 5.',
          preventionTip: 'Eliminate hum at the source with the DI box’s GND LIFT switch (never mask electrical faults with gates).',
        },
      },
      'gold-hum': {
        id: 'gold-hum',
        situation:
          'You mute Ch 5, talk cleanly over Talkback (SK5), and the guitarist flips GND LIFT on the stage DI. When you unmute, the 60 Hz / 120 Hz hum vanishes instantly—the noise floor drops quiet and the acoustic sparkles. (Note: if lifting pin 1 ever silences a cheap active DI by cutting its +48V return path, pop in a 9V battery or swap to a transformer-isolated DI like a Radial J48.)',
        consoleReadout: [
          { label: 'Ch 5 Idle Meter', value: '-inf / Dead Quiet', status: 'ok' },
          { label: 'Ch 5 RTA', value: '60 / 120 Hz Gone', status: 'ok' },
          { label: 'Stage Check', value: 'Confirmed via Talkback (SK5)', status: 'ok' },
        ],
        outcome: {
          resolved: true,
          rating: 'Gold',
          summary: 'Safe, instant elimination of the 60 Hz ground loop right at the stage DI box using Talkback rehearsal comms.',
          rootCause: 'Ground potential difference between the AC-powered pedalboard outlet and the AR2412/audio rack.',
          preventionTip: 'Keep quality transformer-isolated DIs (e.g., Radial J48) onstage—some budget active DIs lose their +48V return path when ground-lifted and require a 9V battery or transformer isolation instead.',
        },
      },
    },
  },

  // ── 6 (start optimal index: 0) ────────────────────────────────────────────
  {
    id: 'crisis-muddy-drums',
    title: 'Drum Kit Sounds Muddy & Buries Vocals',
    urgency: 'Moderate',
    timeContext: 'Mid-rehearsal full-band run-through',
    summary:
      'When the full band plays a chorus, the room turns into a boomy low-mid wash and you can barely understand the Worship Leader’s lyrics.',
    startNodeId: 'start',
    nodes: {
      start: {
        id: 'start',
        situation:
          'Meters on Kick (Ch 9), Snare (Ch 10), Overheads (Ch 11), and Vocals all look healthy—this is a 3-mic kit with NO dedicated tom mics. Yet the full chorus turns thick, boxy, and woolly, masking the Worship Leader’s lyrics.',
        consoleReadout: [
          { label: 'Main RTA 250–400 Hz', value: 'Heavy Buildup', status: 'alert' },
          { label: 'Drum Meters (Ch 9–11)', value: '+2 to +4 dB SQ (-16 to -14 dBFS)', status: 'ok' },
          { label: 'Vocal Clarity', value: 'Masked on Choruses', status: 'warn' },
        ],
        choices: [
          {
            id: 'c-solo-drums',
            label: 'PAFL each drum mic (Ch 9–11) plus Keys/Guitars (Ch 5–7) to find where the 250–400 Hz mud is stacking up',
            nextNodeId: 'inspect-drums',
            isOptimal: true,
            feedback: 'Good diagnostic instinct: checking individual channels (not just drums!) reveals exactly where the low-mid buildup lives.',
          },
          {
            id: 'c-push-vocals-only',
            label: 'Leave the band alone and push Lead Vocal +8 dB louder',
            nextNodeId: 'bruteforce-mud-fail',
            feedback: 'Pushing vocals +8 dB over unresolved mud causes harsh SPL, risks vocal feedback, and never fixes the buildup.',
          },
          {
            id: 'c-boost-drum-highs',
            label: 'Boost +6 dB at 10 kHz across the LR Master to brighten the whole room',
            nextNodeId: 'bruteforce-mud-fail',
            feedback: 'Global +6 dB treble boosts make cymbals harsh and vocals sibilant without clearing the 250–400 Hz mud hiding the lyrics.',
          },
        ],
      },
      'inspect-drums': {
        id: 'inspect-drums',
        situation:
          'Soloing on PAFL shows Ch 11 Overheads running full-range with HPF OFF, Kick & Snare sitting flat with gates off, and warm Keys/Guitars (Ch 5–7) overlapping slightly around 300 Hz. Remember: there are NO tom mics on this 3-mic kit, so Overheads carry the toms too!',
        consoleReadout: [
          { label: 'Ch 11 Overheads HPF', value: 'OFF (Full-Range)', status: 'warn' },
          { label: 'Ch 9–10 PEQ / Gates', value: 'Flat / Gates OFF', status: 'warn' },
          { label: 'Ch 5–7 Keys / Guitars', value: 'Warm 250–400 Hz Overlap', status: 'warn' },
        ],
        choices: [
          {
            id: 'c-hpf-too-high',
            label: 'High-pass Overheads aggressively at 350–400 Hz (24 dB/oct) to clear mud fast',
            nextNodeId: 'silver-loud',
            feedback: 'Cutting above 300 Hz clears low end, but on a 3-mic kit with NO tom mics it completely hollows out every tom fill!',
          },
          {
            id: 'c-clean-drums',
            label: 'High-pass Overheads at ~150–250 Hz (12–18 dB/oct) to keep tom body, gate Kick/Snare gently, and trim 250–400 Hz on drums plus Keys/Guitars where needed',
            nextNodeId: 'gold-drums',
            isOptimal: true,
            feedback: 'Keeping OH HPF around 150–250 Hz protects tom body on a 3-mic kit while subtractive cuts across overlapping sources clear space for vocals.',
          },
        ],
      },
      'bruteforce-mud-fail': {
        id: 'bruteforce-mud-fail',
        situation:
          'Volume and harsh top-end jump painfully—vocal feedback starts edging in—yet the muddy 250–400 Hz wall still buries lyrics underneath.',
        consoleReadout: [
          { label: 'Sanctuary SPL / Tone', value: 'Harsh & Feedback-Prone', status: 'alert' },
          { label: '250–400 Hz Mud', value: 'Unresolved', status: 'alert' },
        ],
        outcome: {
          resolved: false,
          rating: 'Needs Review',
          summary: 'Brute-force vocal boosts (+8 dB) or global LR treble (+6 dB @ 10 kHz) hurt ears and invite feedback without fixing low-mid mud.',
          rootCause: 'Full-range Overheads plus overlapping 250–400 Hz energy from Kick, Snare, Keys, and Guitars masked the vocals.',
          preventionTip: 'Use PAFL to isolate offending sources and carve low-mid mud subtractively instead of boosting vocals or LR highs.',
        },
      },
      'silver-loud': {
        id: 'silver-loud',
        situation:
          'The low-mid fog lifts noticeably, though the first tom fill sounds thin and clicky because a 350–400 Hz Overhead HPF erased the toms’ fundamentals.',
        consoleReadout: [
          { label: 'Ch 11 Overheads HPF', value: '350–400 Hz (Toms Thin)', status: 'warn' },
          { label: 'Vocal Clarity', value: 'Improved', status: 'ok' },
        ],
        outcome: {
          resolved: true,
          rating: 'Silver',
          summary: 'Subtractive EQ helped vocal clarity, but cutting Overheads above 300 Hz robbed a 3-mic kit of its tom body.',
          rootCause: 'Overheads ran full-range alongside boxy Kick/Snare and warm Keys/Guitars, piling up 250–400 Hz mud.',
          preventionTip: 'On a 3-mic kit with NO tom mics, keep Overhead HPFs gentler (~150–250 Hz @ 12–18 dB/oct) and carve 250–400 Hz selectively on drums, Keys, and Guitars.',
        },
      },
      'gold-drums': {
        id: 'gold-drums',
        situation:
          'Engaging a ~180–200 Hz HPF (12–18 dB/oct) on Overheads cleans out sub-rumble while preserving punchy toms. Gently gating Kick/Snare and trimming 250–400 Hz across boxy drums plus overlapping Keys (Ch 6) and Guitars (Ch 5/7) lifts the fog instantly—vocals step forward effortlessly!',
        consoleReadout: [
          { label: 'Ch 11 Overheads HPF', value: 'ON @ ~180–200 Hz (12–18 dB/oct)', status: 'ok' },
          { label: '250–400 Hz Trim', value: 'Drums + Keys/Guitars Balanced', status: 'ok' },
          { label: 'Vocal Clarity', value: 'Front & Clear', status: 'ok' },
        ],
        outcome: {
          resolved: true,
          rating: 'Gold',
          summary: 'PAFL diagnosis plus a tom-friendly OH HPF and subtractive low-mid cuts cleared vocal space at a comfortable volume.',
          rootCause: 'Full-range Overheads and overlapping 250–400 Hz buildup across Kick, Snare, Keys, and Guitars masked lyrics.',
          preventionTip: 'For a 3-mic kit with no tom mics, high-pass Overheads around 150–250 Hz (12–18 dB/oct) and check Keys/Guitars for 250–400 Hz buildup before pushing vocal faders.',
        },
      },
    },
  },

  // ── 7 (start optimal index: 2) ────────────────────────────────────────────
  {
    id: 'crisis-stuck-sends-on-faders',
    title: 'Faders Move, Room Volume Never Changes!',
    urgency: 'Critical',
    timeContext: 'Opening chorus of Sunday worship',
    summary:
      'You slide the Lead Vocal and Acoustic faders up and down—nothing changes in the sanctuary speakers, yet the drummer pulls out an earpiece and waves frantically!',
    startNodeId: 'start',
    nodes: {
      start: {
        id: 'start',
        situation:
          'Every channel fader moves smoothly, yet the sanctuary PA sounds frozen. Worse, your adjustments just blasted the band’s in-ear monitors on stage.',
        consoleReadout: [
          { label: 'Mix Select: LR', value: 'Dark (Inactive)', status: 'warn' },
          { label: 'Mix Select: Aux 2', value: 'Lit (Band IEM)', status: 'alert' },
          { label: 'Master Fader Strip', value: 'Flipped to Aux 2', status: 'alert' },
        ],
        choices: [
          {
            id: 'c-keep-pushing',
            label: 'Push Ch 3 fader all the way to +10 dB to force it louder in the room',
            nextNodeId: 'blast-iem-fail',
            feedback: 'You are in Aux 2 Sends-on-Faders! Pushing +10 dB just deafens the band’s in-ear monitors.',
          },
          {
            id: 'c-power-cycle',
            label: 'Shut down and restart the SQ-5 console immediately',
            nextNodeId: 'blast-iem-fail',
            feedback: 'You don’t need a reboot—just restore Aux 2 and press LR in Mix Select!',
          },
          {
            id: 'c-check-mix-select',
            label: 'STOP moving faders, return Aux 2 sends back down smoothly, and press LR in the Mix Select column',
            nextNodeId: 'confirm-lr',
            isOptimal: true,
            feedback: 'Classic Sends-on-Faders trap! Spotting the lit Aux 2 button and flipped Master strip saves both the band’s ears and the room mix.',
          },
        ],
      },
      'confirm-lr': {
        id: 'confirm-lr',
        situation:
          'You restore the drummer’s Aux 2 vocal/acoustic sends back down to normal, press LR, and check that the console exits Sends-on-Faders cleanly.',
        consoleReadout: [
          { label: 'Mix Select: LR', value: 'Lit (Main House)', status: 'ok' },
          { label: 'Aux 2 (Band IEM)', value: 'Restored', status: 'ok' },
        ],
        choices: [
          {
            id: 'c-verify-layer',
            label: 'Verify Layer A + Processing screen, apologize to the drummer via Talkback (SK5) between songs, and make gentle room moves',
            nextNodeId: 'gold-sof',
            isOptimal: true,
            feedback: 'Clean recovery and great team communication.',
          },
          {
            id: 'c-leave-aux2-hot',
            label: 'Leave Aux 2 loud until after service so you don’t forget what you moved',
            nextNodeId: 'leave-hot-fail',
            feedback: 'Never leave a musician’s IEM monitor painfully loud during worship—that risks real ear fatigue and hearing damage!',
          },
        ],
      },
      'blast-iem-fail': {
        id: 'blast-iem-fail',
        situation:
          'The band’s in-ears blast painfully loud and the sanctuary still hasn’t changed. The Worship Leader steps back toward the rack until another tech finally hits the LR button.',
        consoleReadout: [
          { label: 'Band IEM Level', value: 'OVERLOADED (+10 dB)', status: 'alert' },
        ],
        outcome: {
          resolved: false,
          rating: 'Needs Review',
          summary: 'Staying inside Aux 2 Sends-on-Faders caused a painful monitor spike while leaving FOH unchanged.',
          rootCause: 'The console had been left in Aux 2 (Band IEM) Sends-on-Faders mode instead of LR.',
          preventionTip: 'Before touching ANY fader, glance at the right-hand Mix Select column—LR must be lit (and Master strip on LR) for room moves. Always press LR immediately after finishing an Aux edit.',
        },
      },
      'leave-hot-fail': {
        id: 'leave-hot-fail',
        situation:
          'You return to LR for the room, but the drummer has to pull an earpiece out for the rest of the set because Aux 2 stayed painfully hot.',
        consoleReadout: [
          { label: 'Mix Select: LR', value: 'Lit (OK)', status: 'ok' },
          { label: 'Aux 2 (Band IEM)', value: 'Painfully Loud (Hearing Risk)', status: 'alert' },
        ],
        outcome: {
          resolved: false,
          rating: 'Needs Review',
          summary: 'Leaving Band IEMs painfully loud is a hearing-safety failure even after exiting Sends-on-Faders.',
          rootCause: 'Console was left in Aux 2 Sends-on-Faders mode and bumped sends were never restored.',
          preventionTip: 'If you ever catch yourself moving the wrong Mix bus, pull those sends right back down IMMEDIATELY before returning to LR.',
        },
      },
      'gold-sof': {
        id: 'gold-sof',
        situation:
          'Drummer gives a relieved thumbs-up, the sanctuary balance locks right in on LR, and you build the habit of returning to LR after every single Aux tweak.',
        consoleReadout: [
          { label: 'Mix Select: LR', value: 'Lit (Main House)', status: 'ok' },
          { label: 'Band IEM Safety', value: 'Protected', status: 'ok' },
        ],
        outcome: {
          resolved: true,
          rating: 'Gold',
          summary: 'Instant recognition of Sends-on-Faders cues (LR dark, Aux 2 lit, Master strip flipped) protected the band and restored FOH in seconds.',
          rootCause: 'A prior monitor tweak left the SQ-5 in Aux 2 instead of LR.',
          preventionTip: 'Train your eyes on the Mix Select strip and run the 3-Second Reset (Layer A + LR + Processing) before every song.',
        },
      },
    },
  },

  // ── 8 (start optimal index: 1) ────────────────────────────────────────────
  {
    id: 'crisis-stuck-vsc-usb',
    title: 'Zero Stage Mics on Sunday Morning Line Check',
    urgency: 'Critical',
    timeContext: '8:15 AM — worship team ready for soundcheck',
    summary:
      'Every musician is plugged into the AR2412 stagebox and playing, SLink is solid green, yet Channels 1–12 show ZERO signal on the SQ-5!',
    startNodeId: 'start',
    nodes: {
      start: {
        id: 'start',
        situation:
          'SLink is locked green and stagebox power is solid—yet not a single input meter flickers when the band plays. On the Processing screen, you notice Ch 1–12 show digital Trim controls instead of analog Preamp Gain and +48V!',
        consoleReadout: [
          { label: 'SLink Status', value: 'LOCKED 48 kHz dSNAKE (GREEN)', status: 'ok' },
          { label: 'Ch 1–12 Processing', value: 'Digital Trim (No Gain / +48V)', status: 'alert' },
          { label: 'USB Mode (OBS Stream)', value: 'USB-B (Active — Normal)', status: 'ok' },
        ],
        choices: [
          {
            id: 'c-swap-xlrs',
            label: 'Start replacing every XLR cable on stage one by one',
            nextNodeId: 'wasted-time-fail',
            feedback: 'All 12 cables didn’t break simultaneously overnight—digital Trim instead of Gain/+48V tells you inputs are patched to USB!',
          },
          {
            id: 'c-check-io-vsc',
            label: 'Open I/O > Inputs—digital Trim instead of Gain/+48V means channels are patched to USB 1–12 (Virtual Soundcheck)',
            nextNodeId: 'fix-vsc',
            isOptimal: true,
            feedback: 'Bingo! Healthy SLink + dead meters + digital Trim instead of Gain/+48V is the #1 SQ-5 Virtual Soundcheck giveaway.',
          },
          {
            id: 'c-disable-usbb',
            label: 'Switch USB Mode away from USB-B to SQ-Drive without checking I/O > Inputs',
            nextNodeId: 'wasted-time-fail',
            feedback: 'USB-B and SQ-Drive are mutually exclusive! Switching kills your OBS livestream while leaving Ch 1–12 still patched to dead USB 1–12 inputs.',
          },
        ],
      },
      'fix-vsc': {
        id: 'fix-vsc',
        situation:
          'Exactly as suspected: Thursday night’s training volunteer loaded Scene 4 (Virtual Soundcheck, off-service) and left I/O > Inputs patched to USB 1–12 instead of Local 1/2/15 + SLink 1–9! Remember: this church runs OBS livestream over USB-B, so USB-B stays ON.',
        consoleReadout: [
          { label: 'I/O > Inputs (Ch 1–12)', value: 'USB 1–12 (VSC Leftover)', status: 'alert' },
          { label: 'USB Mode', value: 'USB-B (Needed for OBS)', status: 'ok' },
          { label: 'I/O Library Preset', value: '"Sunday Live" Saved', status: 'ok' },
        ],
        choices: [
          {
            id: 'c-patch-live',
            label: 'Keep USB-B ON for OBS, restore the "Sunday Live" I/O Patch (Local 1/2/15 + SLink 1–9), confirm Gain/+48V returns, and line-check',
            nextNodeId: 'gold-vsc',
            isOptimal: true,
            feedback: 'Exact Sunday Live state: USB-B stays active for OBS while I/O > Inputs returns to Local 1/2/15 + SLink 1–9.',
          },
          {
            id: 'c-switch-sqdrive-too',
            label: 'Restore the "Sunday Live" I/O Patch AND switch USB Mode to SQ-Drive',
            nextNodeId: 'silver-vsc',
            feedback: 'Mics come back onstage, but USB-B and SQ-Drive are mutually exclusive—switching to SQ-Drive disconnects your OBS livestream!',
          },
        ],
      },
      'wasted-time-fail': {
        id: 'wasted-time-fail',
        situation:
          'Fifteen minutes vanish swapping working cables or toggling USB Mode blindly. Soundcheck starts late when the music director spots "Trim" on every channel and "USB 1–12" across I/O > Inputs.',
        consoleReadout: [
          { label: 'Soundcheck Delay', value: '15 Minutes Behind', status: 'alert' },
        ],
        outcome: {
          resolved: false,
          rating: 'Needs Review',
          summary: 'Chasing cables or switching off USB-B failed because I/O > Inputs was left patched to USB 1–12.',
          rootCause: 'Thursday’s training left I/O > Inputs patched to USB 1–12 (showing digital Trim instead of Gain/+48V).',
          preventionTip: 'Add "Verify I/O > Inputs = Local 1/2/15 + SLink 1–9 (Processing shows Gain/+48V) and USB Mode = USB-B for OBS" to your Sunday check.',
        },
      },
      'silver-vsc': {
        id: 'silver-vsc',
        situation:
          'Stage mics roar back to life immediately—but 5 minutes before service the stream tech notices OBS went silent because USB-B was switched to SQ-Drive. You flip USB Mode back to USB-B in time for the welcome.',
        consoleReadout: [
          { label: 'I/O > Inputs', value: 'Local 1/2/15 + SLink 1–9 (OK)', status: 'ok' },
          { label: 'USB Mode', value: 'SQ-Drive (OBS Lost Until Restored)', status: 'warn' },
        ],
        outcome: {
          resolved: true,
          rating: 'Silver',
          summary: 'Good job restoring the live input patch, though switching away from USB-B cut the OBS livestream feed.',
          rootCause: 'Leftover Virtual Soundcheck patch on I/O > Inputs (USB 1–12).',
          preventionTip: 'USB-B and SQ-Drive are mutually exclusive. Keep USB-B ON when streaming OBS over USB—only switch to SQ-Drive if a church streams via analog/Dante outputs instead.',
        },
      },
      'gold-vsc': {
        id: 'gold-vsc',
        situation:
          'Every analog Preamp Gain/+48V control snaps right back and meters jump on the first kick hit while OBS stays happily connected over USB-B! You set Global Filter: I/O Patch to Block for Sunday services (noting you’ll temporarily set it to Allow when intentionally loading Scene 4 VSC off-service).',
        consoleReadout: [
          { label: 'USB Mode', value: 'USB-B (OBS Active)', status: 'ok' },
          { label: 'I/O > Inputs', value: 'Local 1/2/15 + SLink 1–9', status: 'ok' },
          { label: 'Ch 1–12 Processing', value: 'Preamp Gain / +48V Restored', status: 'ok' },
        ],
        outcome: {
          resolved: true,
          rating: 'Gold',
          summary: 'Spotted the digital Trim giveaway immediately, restored Local 1/2/15 + SLink 1–9, and kept USB-B active for OBS.',
          rootCause: 'Thursday night’s Virtual Soundcheck (Scene 4) left I/O > Inputs patched to USB 1–12.',
          preventionTip: 'End every VSC session by restoring Local 1/2/15 + SLink 1–9 before powering down (clear channel selection → Home screen → Shut Down, then cycle rear switch). Block I/O Patch in Scenes > Global Filter for Sundays—temporarily set Allow only when intentionally entering Scene 4 VSC off-service. (Only switch to SQ-Drive if streaming via analog/Dante instead of USB-B.)',
        },
      },
    },
  },

  // ── 9 (start optimal index: 0) ────────────────────────────────────────────
  {
    id: 'crisis-scene-wiped-mix',
    title: 'Recalling Scene 2 Wiped Rehearsal Preamps & IEMs!',
    urgency: 'High',
    timeContext: 'Transition from worship into the sermon',
    summary:
      'You press Recall on Scene 2 (Sermon / Teaching). Instantly every singer grabs their ears—their IEM mixes snapped back to an old template, and half your preamp gains jumped!',
    startNodeId: 'start',
    nodes: {
      start: {
        id: 'start',
        situation:
          'Scene 2 successfully muted the band for the sermon, but because Global Filter categories were set to Allow, it also overwrote your dialed preamp gains and musicians’ Aux 1/2 IEM mixes.',
        consoleReadout: [
          { label: 'Global Filter: Preamps', value: 'Allow (Overwritten)', status: 'alert' },
          { label: 'Global Filter: Aux Sends', value: 'Allow (Overwritten)', status: 'alert' },
          { label: 'Channel Safes', value: 'Empty', status: 'warn' },
        ],
        choices: [
          {
            id: 'c-lock-before-next',
            label: 'Stabilize live Ch 1 (Pastor) FIRST, then Block Preamps/I/O Patch/Aux Sends in Global Filter + add Ch 1 to Channel Safes',
            nextNodeId: 'protect-and-recover',
            isOptimal: true,
            feedback: 'Right priority: keep the live sermon intelligible first, then Block further wipes before touching any more scenes.',
          },
          {
            id: 'c-spam-recall-1',
            label: 'Immediately recall Scene 1 (Sunday Worship) mid-sermon',
            nextNodeId: 'scene-chaos-fail',
            feedback: 'Recalling Scene 1 unmutes the entire band mid-sermon AND still leaves Global Filter set to Allow!',
          },
          {
            id: 'c-overwrite-scene2',
            label: 'Blindly press Store on Scene 2 right now with broken gains',
            nextNodeId: 'scene-chaos-fail',
            feedback: 'Storing broken gains into Scene 2 permanently destroys your clean baseline sermon snapshot!',
          },
        ],
      },
      'protect-and-recover': {
        id: 'protect-and-recover',
        situation:
          'Ch 1 (Pastor Headset) is steady and clear in the room and safe inside Channel Safes. Global Filter now reads Block for Preamps, I/O Patch, and Aux Sends. Note: SQ-5’s Undo Go can revert a recall, though use caution mid-service—it would also unmute the band if Scene 2 muted them!',
        consoleReadout: [
          { label: 'Ch 1 (Pastor)', value: 'Live & Safe (Channel Safes)', status: 'ok' },
          { label: 'Global Filter', value: 'Preamps + I/O + Aux Sends: Block', status: 'ok' },
        ],
        choices: [
          {
            id: 'c-save-show-after',
            label: 'Restore starting preamp gains & IEM sends from backup photo/notes (no mid-sermon PAFL guessing), use SK2/3/4 Mute Groups instead of recalls, and save via Utility > Data > USB Shows after service',
            nextNodeId: 'gold-safes',
            isOptimal: true,
            feedback: 'Textbook containment: you can’t mix silent IEMs in PAFL mid-sermon, so starting from backup notes/photos plus saving via Utility > Data > USB Shows prevents a repeat.',
          },
          {
            id: 'c-skip-show-backup',
            label: 'Skip updating the USB Show backup—hope next Sunday’s volunteer remembers',
            nextNodeId: 'silver-safes',
            feedback: 'Good live recovery, though leaving the unprotected Show file on USB guarantees a repeat next week.',
          },
        ],
      },
      'scene-chaos-fail': {
        id: 'scene-chaos-fail',
        situation:
          'With Global Filter still set to Allow, recalling or overwriting scenes spreads bad gains across the Show and unmutes live mics right during the Pastor’s opening sentence.',
        consoleReadout: [
          { label: 'Sermon Audio', value: 'Band Bleed / Bad Gains', status: 'alert' },
        ],
        outcome: {
          resolved: false,
          rating: 'Needs Review',
          summary: 'Touching scenes again before stabilizing Ch 1 and setting Global Filter to Block compounded the live disruption.',
          rootCause: 'Global Filter (Preamps, I/O Patch, Aux Sends) was left on Allow and Channel Safes was empty.',
          preventionTip: 'For mid-service transitions, prefer SK2/3/4 Mute Groups (MG 1 Rhythm, MG 2 Vocals, MG 3 Drums; Ch 6 Keys stays available) over risky scene recalls—and keep Preamps/I/O/Aux Sends set to Block.',
        },
      },
      'silver-safes': {
        id: 'silver-safes',
        situation:
          'The closing song runs smoothly after musicians confirm their restored IEM starting points in SQ4You, though the baseline Show file on USB still has Global Filter set to Allow until someone updates it.',
        consoleReadout: [
          { label: 'Today’s Service', value: 'Saved', status: 'ok' },
          { label: 'USB Show Backup', value: 'Outdated (Unprotected)', status: 'warn' },
        ],
        outcome: {
          resolved: true,
          rating: 'Silver',
          summary: 'You recovered Sunday’s service cleanly, but skipped saving the hardened Show backup.',
          rootCause: 'Global Filter categories were set to Allow and Channel Safes was empty.',
          preventionTip: 'Whenever you update Global Filter (Allow/Block), Recall Filter, or Channel Safes, save a fresh Show backup via Utility > Data > USB Shows.',
        },
      },
      'gold-safes': {
        id: 'gold-safes',
        situation:
          'The Pastor preaches undisturbed, you restore preamps and Aux 1–2 starting points from your backup photo/notes (letting players fine-tune in SQ4You before the closing song), and after service you save the protected Show via Utility > Data > USB Shows.',
        consoleReadout: [
          { label: '3-Tier Protection', value: 'Global Filter: Block + Ch 1 Safe', status: 'ok' },
          { label: 'USB Show Backup', value: 'Saved (Utility > Data > USB Shows)', status: 'ok' },
        ],
        outcome: {
          resolved: true,
          rating: 'Gold',
          summary: 'Stabilizing Ch 1 first, locking Global Filter to Block, restoring from backup notes, and saving to USB Shows turned a scary wipe into a permanent fix.',
          rootCause: 'Global Filter (Preamps, I/O Patch, Aux Sends) was set to Allow before recalling Scene 2.',
          preventionTip: 'Advocate SK2/3/4 Mute Groups (leaving Ch 6 Keys live for Prayer) over mid-service scene recalls. Use Undo Go with caution (it also unmutes!). Remember 3-tier protection: Global Filter (Allow/Block across all scenes), Recall Filter (per-scene), and Channel Safes (VIP channels like Ch 1).',
        },
      },
    },
  },

  // ── 10 (start optimal index: 1) ───────────────────────────────────────────
  {
    id: 'crisis-click-in-lr',
    title: 'Click & Guide Track Blasting in Main Sanctuary!',
    urgency: 'Critical',
    timeContext: 'Count-in of the opening song',
    summary:
      '"ONE, TWO, READY, PLAY — beep, boop, boop, boop!" The metronome click and spoken guide voice are blasting straight out of the main sanctuary speakers!',
    startNodeId: 'start',
    nodes: {
      start: {
        id: 'start',
        situation:
          'The congregation hears the loud robotic click track during the intro! The drummer and band desperately need the click in their IEMs (Aux 1–2) to stay locked to pads. (Ch 12 stays reserved for Media PC; Click/Guide lives on Ch 13 — an optional extra channel beyond the 12-ch simulator core rig Ch 1–12.)',
        consoleReadout: [
          { label: 'Ch 13 (Click/Guide · Extra Ch Beyond 1–12)', value: 'Assigned to LR = ON', status: 'alert' },
          { label: 'Aux 1–2 (IEMs)', value: 'Click Sent Pre-Fader', status: 'ok' },
          { label: 'Sanctuary PA', value: 'Click Audible!', status: 'alert' },
        ],
        choices: [
          {
            id: 'c-mute-click',
            label: 'Hit red MUTE on Ch 13 (Click/Guide)',
            nextNodeId: 'silver-click',
            feedback: 'Muting silences the click in the room, BUT it also kills the click in every musician’s in-ear monitors—causing a trainwreck!',
          },
          {
            id: 'c-unassign-lr',
            label: '0.1s reflex: pull Ch 13 fader to -inf on LR (Pre-Fader IEMs stay live!), then unassign LR & check Aux 3 Stream separately',
            nextNodeId: 'gold-click',
            isOptimal: true,
            feedback: 'Fastest safe move on an SQ-5! Pulling the fader to -inf on LR stops the leak instantly without touching Pre-Fader IEMs; then 1. Press LR → 2. Hold Assign → 3. Tap Ch 13 SEL removes the route permanently.',
          },
          {
            id: 'c-eq-click-out',
            label: 'Pull 1 kHz down -15 dB on the Main LR EQ',
            nextNodeId: 'ruin-lr-fail',
            feedback: 'Cutting 1 kHz on Main LR ruins the entire worship band and the spoken guide voice still cuts right through!',
          },
        ],
      },
      'ruin-lr-fail': {
        id: 'ruin-lr-fail',
        situation:
          'The band sounds hollow and weird, yet "Bridge! Two, three, four!" still rings through the sanctuary PA.',
        consoleReadout: [
          { label: 'Main LR EQ', value: 'Scooped / Damaged', status: 'alert' },
          { label: 'Ch 13 Click → LR', value: 'Still Assigned!', status: 'alert' },
        ],
        outcome: {
          resolved: false,
          rating: 'Needs Review',
          summary: 'Main LR EQ cannot remove a misrouted dedicated Click/Guide channel.',
          rootCause: 'Dedicated Click/Guide strip (Ch 13) was left assigned to Main LR instead of IEM-only Auxes.',
          preventionTip: 'Yank Click fader to -inf on LR first, then press LR → hold Assign → tap Ch 13 SEL, and check Aux 3 (Livestream) separately.',
        },
      },
      'silver-click': {
        id: 'silver-click',
        situation:
          'The sanctuary stops hearing the click, though the drummer immediately falls off the pad tracks for two bars until you quietly unassign LR and unmute Ch 13.',
        consoleReadout: [
          { label: 'Sanctuary PA', value: 'No Click (Saved)', status: 'ok' },
          { label: 'Band IEM Tempo', value: 'Temporarily Lost Click', status: 'warn' },
        ],
        outcome: {
          resolved: true,
          rating: 'Silver',
          summary: 'Muting killed the embarrassing leak fast, but cost the band their tempo guide.',
          rootCause: 'Dedicated Click/Guide channel (Ch 13) was assigned to Main LR.',
          preventionTip: 'Use the 0.1s reflex: pull the LR fader to -inf (Pre-Fader IEMs stay live!). Then lock it out permanently: 1. Press LR FIRST → 2. Hold Assign → 3. Tap SEL.',
        },
      },
      'gold-click': {
        id: 'gold-click',
        situation:
          'Pulling Ch 13 to -inf on LR stops the sanctuary leak in a split second while keeping Pre-Fader Aux 1–2 IEMs rock-steady. Immediately after, you press LR → hold Assign → tap Ch 13 SEL to unassign permanently, and inspect Aux 3 (Livestream) separately to verify it is at -inf too!',
        consoleReadout: [
          { label: 'Ch 13 → Main LR', value: 'UNASSIGNED (Safe)', status: 'ok' },
          { label: 'Ch 13 → Aux 3 Stream', value: '-inf (Verified Separately)', status: 'ok' },
          { label: 'Ch 13 → Aux 1–2 IEM', value: 'Active (Pre-Fader Locked)', status: 'ok' },
        ],
        outcome: {
          resolved: true,
          rating: 'Gold',
          summary: '0.1s fader yank plus proper SQ-5 Assign sequence silenced FOH and verified Livestream while keeping the band locked in time.',
          rootCause: 'Dedicated Click/Guide track (Ch 13, separate from Ch 12 Media PC) was accidentally left assigned to Main LR.',
          preventionTip: 'Memorize the exact SQ-5 Assign order: 1. Press LR FIRST → 2. Hold Assign → 3. Tap SEL. Keep Click/Guide/Talkback unassigned from LR and at -inf on Aux 3 (Livestream).',
        },
      },
    },
  },

  // ── 11 (start optimal index: 2) ───────────────────────────────────────────
  {
    id: 'crisis-mutegroup-locked',
    title: 'Acoustic Guitar Channel Refuses to Unmute!',
    urgency: 'High',
    timeContext: 'Opening intro of the Acoustic communion song',
    summary:
      'You press the red MUTE button on Ch 5 (Acoustic DI) again and again—the channel meter is jumping, yet the button blinks red and zero sound hits the room!',
    startNodeId: 'start',
    nodes: {
      start: {
        id: 'start',
        situation:
          'The guitarist is already playing the communion intro solo. Ch 5 shows healthy green signal and its fader is at 0 dB, yet its MUTE LED shows a short red flash (silenced by a Mute Group/DCA only — a long flash means both local mute and MG/DCA are active!) even when you press it.',
        consoleReadout: [
          { label: 'Ch 5 Input Meter', value: '0 dB SQ (-18 dBFS · Live)', status: 'ok' },
          { label: 'Ch 5 MUTE LED', value: 'Short-Flashing Red (MG/DCA Only)', status: 'alert' },
          { label: 'Ch 5 Assignments', value: 'MG 1 (Rhythm) · DCA 2 (Band)', status: 'warn' },
        ],
        choices: [
          {
            id: 'c-swap-di',
            label: 'Run on stage and replace the Acoustic DI box',
            nextNodeId: 'wrong-di-fail',
            feedback: 'The meter already shows 0 dB SQ (-18 dBFS)! The DI box is working perfectly—this is a parent mute override.',
          },
          {
            id: 'c-crank-fader-mute',
            label: 'Crank Ch 5 fader to +10 dB to try forcing audio past the mute',
            nextNodeId: 'wrong-di-fail',
            feedback: 'No fader position overrides a Mute Group or DCA mute—you’ll only blast the room once it clears!',
          },
          {
            id: 'c-clear-mg1',
            label: 'Check SK2 (MG 1 Rhythm) and DCA 2 (Band) mute status to see what parent mute is overriding Ch 5',
            nextNodeId: 'check-other-band',
            isOptimal: true,
            feedback: 'Sharp eyes! On SQ-5, a short red flash means a parent Mute Group (MG 1–4) or DCA mute only, while a long red flash means BOTH local channel mute and a parent mute are active.',
          },
        ],
      },
      'check-other-band': {
        id: 'check-other-band',
        situation:
          'SK2 (MG 1 Rhythm) is glowing active! Before you disengage SK2, check the rest of the Rhythm group: Ch 7 (Electric Guitar) and Ch 8 (Bass DI) share MG 1 with Ch 5 (Acoustic)—while Ch 6 (Keys) is NOT in MG 1 (MG null, so it stays available unless muted individually).',
        consoleReadout: [
          { label: 'SK2 / MG 1 (Rhythm)', value: 'Active (Holds Ch 5, 7, 8)', status: 'alert' },
          { label: 'Ch 7–8 (EG / Bass)', value: 'Unmuted Under MG 1', status: 'warn' },
          { label: 'Ch 6 (Keys)', value: 'MG null (Independent)', status: 'ok' },
        ],
        choices: [
          {
            id: 'c-mute-unused-first',
            label: 'Mute Ch 7 (EG) and Ch 8 (Bass) FIRST while MG 1 is active (and Ch 6 Keys if quiet solo), THEN disengage SK2',
            nextNodeId: 'gold-mg',
            isOptimal: true,
            feedback: 'Clean mute-first order! Idle pedals never pop open even for a split second when SK2 releases MG 1. (Never pull DCA 2 down—Ch 5 Acoustic lives inside DCA 2 too!)',
          },
          {
            id: 'c-release-first',
            label: 'Press SK2 immediately to release MG 1 without muting Ch 7–8 first',
            nextNodeId: 'silver-mg',
            feedback: 'Acoustic comes alive, but unmuted Ch 7–8 briefly open up with pedalboard hiss until you mute them individually!',
          },
        ],
      },
      'wrong-di-fail': {
        id: 'wrong-di-fail',
        situation:
          'Chasing hardware or pushing the fader to +10 dB wastes precious intro bars while the flashing red group override remains active.',
        consoleReadout: [
          { label: 'Ch 5 MUTE LED', value: 'Still Short-Flashing Red', status: 'alert' },
        ],
        outcome: {
          resolved: false,
          rating: 'Needs Review',
          summary: 'A flashing mute LED indicates a parent Mute Group or DCA mute (short flash = MG/DCA only; long flash = local + MG/DCA), never a broken DI.',
          rootCause: 'MG 1 (Rhythm) was left engaged via SK2 after the sermon, overriding Ch 5’s channel mute.',
          preventionTip: 'Know the canonical SQ-5 groups: MG 1 = Rhythm (Ch 5, 7, 8 · SK2), MG 2 = Vocals (Ch 3–4 · SK3), MG 3 = Drums (Ch 9–11 · SK4), MG 4 = Media (Ch 12 · SK8). Ch 6 (Keys) is MG null!',
        },
      },
      'silver-mg': {
        id: 'silver-mg',
        situation:
          'The acoustic guitar comes through warmly, though idle Electric Guitar and Bass hiss briefly sneaks into the quiet communion reflection before you mute Ch 7 and Ch 8 individually.',
        consoleReadout: [
          { label: 'Ch 5 Acoustic', value: 'Live (OK)', status: 'ok' },
          { label: 'Ch 7–8 (EG / Bass)', value: 'Opened Briefly Before Mute', status: 'warn' },
        ],
        outcome: {
          resolved: true,
          rating: 'Silver',
          summary: 'You released MG 1 quickly, though muting Ch 7–8 FIRST would have kept the room dead silent.',
          rootCause: 'SK2 / MG 1 (Rhythm) stayed engaged from the sermon.',
          preventionTip: 'Before releasing a Mute Group for one solo instrument, mute the other members (Ch 7–8) individually FIRST, then press SK2. (And remember: never pull DCA 2 down—Ch 5 is in DCA 2!)',
        },
      },
      'gold-mg': {
        id: 'gold-mg',
        situation:
          'Muting Ch 7 (EG) and Ch 8 (Bass) first (plus Ch 6 Keys if you want solo acoustic) before pressing SK2 drops Ch 5 smoothly into the room with zero idle amp hiss behind it!',
        consoleReadout: [
          { label: 'Ch 7–8 (EG / Bass)', value: 'Muted Before Release', status: 'ok' },
          { label: 'MG 1 (Rhythm)', value: 'Cleared (SK2 Off)', status: 'ok' },
          { label: 'Ch 5 Acoustic', value: 'Clean & Warm', status: 'ok' },
        ],
        outcome: {
          resolved: true,
          rating: 'Gold',
          summary: 'Recognized the MG 1 override, muted Ch 7–8 FIRST, and disengaged SK2 cleanly without touching DCA 2.',
          rootCause: 'MG 1 (Rhythm: Ch 5, 7, 8) remained engaged via SK2, holding Ch 5 muted.',
          preventionTip: 'Whenever a channel won’t unmute despite live input meters, check MG 1–4 (SK2/3/4/8) and DCA 1–5 mutes first. Remember Ch 6 (Keys) is MG null, and Ch 5 lives in DCA 2.',
        },
      },
    },
  },

  // ── 12 (start optimal index: 0) ───────────────────────────────────────────
  {
    id: 'crisis-fx-feedback-loop',
    title: 'Runaway Metallic Digital Ring from FX 1!',
    urgency: 'Critical',
    timeContext: 'Chorus of a slow ballad',
    summary:
      'A swirling, spaceship-like metallic screech explodes across the room and keeps getting louder even after singers step back from their mics!',
    startNodeId: 'start',
    nodes: {
      start: {
        id: 'start',
        situation:
          'All dry vocal meters look calm, yet the FX 1 (Vocal Plate) meter is pinned solid red and climbing into a runaway digital feedback loop.',
        consoleReadout: [
          { label: 'FX 1 Return Meter', value: 'CLIPPING (RED LOOP)', status: 'alert' },
          { label: 'FX 1 Send Master', value: 'Peaking Red (Climbing)', status: 'alert' },
          { label: 'Dry Vocal Meters', value: '0 dB SQ (-18 dBFS · Normal)', status: 'ok' },
        ],
        choices: [
          {
            id: 'c-mute-fx1-pull',
            label: 'Mute FX 1 Return immediately to break the loop, then inspect FX 1 Sends-on-Faders',
            nextNodeId: 'fix-fx-return',
            isOptimal: true,
            feedback: 'Instant kill of a runaway FX feedback loop—dry vocals stay completely intact while you trace the bad send!',
          },
          {
            id: 'c-mute-vocals',
            label: 'Mute Ch 3 (Lead Vocal) and Ch 4 (BGV 1)',
            nextNodeId: 'loop-continues-fail',
            feedback: 'An internal FX-to-FX self-loop sustains itself forever even with EVERY vocal mic muted!',
          },
          {
            id: 'c-shorten-decay',
            label: 'Turn FX 1 Decay from 2.2 s down to 1.8 s while leaving the loop open',
            nextNodeId: 'loop-continues-fail',
            feedback: 'Shortening decay slightly won’t stop a 0 dB self-feeding FX loop from screaming and clipping.',
          },
        ],
      },
      'fix-fx-return': {
        id: 'fix-fx-return',
        situation:
          'The screech vanishes instantaneously while the song continues seamlessly! Now on the FX 1 Sends-on-Faders layer, you find the culprit: FX 1 Return itself is raised to 0 dB—feeding Vocal Plate reverb straight back into its own input.',
        consoleReadout: [
          { label: 'FX 1 Return Status', value: 'Muted (Safe)', status: 'ok' },
          { label: 'FX 1 Return → FX 1 Send', value: '0 dB (CULPRIT)', status: 'alert' },
        ],
        choices: [
          {
            id: 'c-unmute-clean',
            label: 'Pull FX 1 Return → FX 1 down to -inf, apply FX 1 Return PEQ Band 1 Low Shelf cut (~250–350 Hz), unmute, and return to LR',
            nextNodeId: 'gold-fx',
            isOptimal: true,
            feedback: 'Closed self-loop broken, low-mid mud cleaned up using PEQ Band 1 Low Shelf (SQ-5 FX Returns have no separate HPF), and back on LR!',
          },
          {
            id: 'c-leave-muted',
            label: 'Leave FX 1 Return muted all morning without fixing its send routing',
            nextNodeId: 'silver-fx',
            feedback: 'Safe for now, but the next tech who unmutes FX 1 gets blasted with the exact same runaway loop!',
          },
        ],
      },
      'loop-continues-fail': {
        id: 'loop-continues-fail',
        situation:
          'Even with the singers quiet, the screaming metallic oscillation keeps pinning the FX 1 bus in the red until someone kills the FX 1 Return mute.',
        consoleReadout: [
          { label: 'FX 1 Return Meter', value: 'SELF-OSCILLATING', status: 'alert' },
        ],
        outcome: {
          resolved: false,
          rating: 'Needs Review',
          summary: 'Muting dry mics or nudging decay cannot break an internal FX Return → FX Send loop.',
          rootCause: 'FX 1 Return was accidentally turned up inside the FX 1 Sends-on-Faders mix.',
          preventionTip: 'NEVER raise an FX Return fader while that same FX Send bus is selected in Sends-on-Faders.',
        },
      },
      'silver-fx': {
        id: 'silver-fx',
        situation:
          'The sanctuary finishes dry without reverb, though the landmine stays armed inside FX 1 for whoever unmutes it next week.',
        consoleReadout: [
          { label: 'FX 1 Status', value: 'Muted (Loop Still Armed)', status: 'warn' },
        ],
        outcome: {
          resolved: true,
          rating: 'Silver',
          summary: 'You killed the loop live, but left the faulty send routing armed.',
          rootCause: 'FX 1 Return routed into its own FX 1 Send.',
          preventionTip: 'Always pull a self-send back to -inf before returning to LR so no hidden closed loop lingers in the Show file.',
        },
      },
      'gold-fx': {
        id: 'gold-fx',
        situation:
          'FX 1 Return glides back in silky-smooth around -8 dB with zero feedback and a clean PEQ Band 1 Low Shelf cut (~250–350 Hz) keeping the ballad reverb warm and unclogged.',
        consoleReadout: [
          { label: 'FX 1 Return → FX 1', value: '-inf (Clean)', status: 'ok' },
          { label: 'FX 1 Return PEQ Band 1', value: 'Low Shelf Cut ~250–350 Hz', status: 'ok' },
        ],
        outcome: {
          resolved: true,
          rating: 'Gold',
          summary: 'Fast FX Return mute saved the ballad and removing the self-send eliminated the closed loop permanently.',
          rootCause: 'FX 1 Return was feeding back into its own FX 1 Send.',
          preventionTip: 'Never create self-sends or closed circular loops on FX Returns (one-way routes like Delay Return → Reverb Send are totally fine!). Clean muddy FX tails with the FX Return PEQ Band 1 Low Shelf cut (~250–350 Hz).',
        },
      },
    },
  },

  // ── 13 (start optimal index: 1) ───────────────────────────────────────────
  {
    id: 'crisis-rf-dropout',
    title: 'Pastor Wireless Headset Cutting Out Mid-Sermon',
    urgency: 'High',
    timeContext: '15 minutes into the sermon',
    summary:
      'Every time the Pastor turns toward the left wall, their wireless earset drops out with crackling static bursts—RF bars flicker between 1 and 5.',
    startNodeId: 'start',
    nodes: {
      start: {
        id: 'start',
        situation:
          'The audio crackles sharply and drops entire words. On the rack receiver, RF strength flickers red/amber—clear wireless interference or antenna blockage.',
        consoleReadout: [
          { label: 'Receiver RF Bars', value: '1–5 Flickering (Dropouts)', status: 'alert' },
          { label: 'Ch 1 Audio', value: 'Static Bursts / Cutouts', status: 'alert' },
          { label: 'Ch 2 Wired SM58 Backup', value: 'Tested / On Stage', status: 'ok' },
        ],
        choices: [
          {
            id: 'c-crank-comp',
            label: 'Slam heavier compression & Makeup Gain on Ch 1 to boost quiet dropouts',
            nextNodeId: 'static-blast-fail',
            feedback: 'Compression only makes the crackling RF static bursts way louder and harsher!',
          },
          {
            id: 'c-swap-wired-sm58',
            label: 'Mute Ch 1 cleanly between drops and cue the Pastor/usher to swap immediately to the wired SM58 backup on Ch 2',
            nextNodeId: 'bring-up-ch2',
            isOptimal: true,
            feedback: 'Never fight unstable RF live during a sermon! A pre-tested wired backup keeps the message flawless with zero distraction.',
          },
          {
            id: 'c-run-rf-scan',
            label: 'Run a live RF frequency scan on the receiver right now while the Pastor keeps talking',
            nextNodeId: 'static-blast-fail',
            feedback: 'A live scan cuts audio completely AND forces a manual re-sync of the beltpack mid-sentence.',
          },
        ],
      },
      'bring-up-ch2': {
        id: 'bring-up-ch2',
        situation:
          'The Pastor smoothly grabs the wired SM58 on the pulpit stand. You need to transition cleanly from Ch 1 to Ch 2 without popping or losing words.',
        consoleReadout: [
          { label: 'Ch 1 Wireless', value: 'Muted (Standby)', status: 'warn' },
          { label: 'Ch 2 Wired SM58', value: 'Ready · 0 dB SQ (-18 dBFS)', status: 'ok' },
        ],
        choices: [
          {
            id: 'c-clean-handoff',
            label: 'Make a clean handoff: unmute Ch 2 at 0 dB (keeping Ch 1 muted + verifying Aux 3 Livestream feed), then troubleshoot RF antennas after service',
            nextNodeId: 'gold-rf',
            isOptimal: true,
            feedback: 'Clean handoff in BOTH sanctuary AND livestream—then scan frequencies calmly after service.',
          },
          {
            id: 'c-forget-aux3',
            label: 'Unmute Ch 2 for the room without verifying Ch 2’s send in Aux 3 (Livestream)',
            nextNodeId: 'silver-rf',
            feedback: 'The sanctuary sounds great, though online viewers might miss the Pastor if Ch 2 isn’t up in Aux 3!',
          },
        ],
      },
      'static-blast-fail': {
        id: 'static-blast-fail',
        situation:
          'Loud static bursts echo across the sanctuary (or audio drops totally mid-scan) while the Pastor pauses awkwardly.',
        consoleReadout: [
          { label: 'Sermon Audio', value: 'Severe Dropouts / Static', status: 'alert' },
        ],
        outcome: {
          resolved: false,
          rating: 'Needs Review',
          summary: 'Trying to fix live RF with compression or mid-sermon rescans made the disruption worse.',
          rootCause: 'Wireless RF multipath/interference on Ch 1.',
          preventionTip: 'Always keep a tested wired SM58 on Ch 2 ready at the stage—swap live first, rescan RF after service.',
        },
      },
      'silver-rf': {
        id: 'silver-rf',
        situation:
          'Sanctuary audio is rock-solid on Ch 2, though you notice a quick text from the online host saying Ch 2 is 6 dB quieter in the livestream until you bump it up in Aux 3.',
        consoleReadout: [
          { label: 'Sanctuary Ch 2', value: 'Clear (OK)', status: 'ok' },
          { label: 'Aux 3 Stream', value: 'Ch 2 Quiet (-6 dB)', status: 'warn' },
        ],
        outcome: {
          resolved: true,
          rating: 'Silver',
          summary: 'Smart backup swap to wired Ch 2, just remember to verify Ch 2’s level into Aux 3 (Livestream) too!',
          rootCause: 'RF dropouts on Ch 1 wireless receiver.',
          preventionTip: 'During pre-service soundcheck, gain-stage and EQ the wired dynamic SM58 (Ch 2) independently so perceived loudness and tone match the earset (don’t copy condenser earset gain/EQ verbatim!), and verify Ch 2’s Aux 3 send.',
        },
      },
      'gold-rf': {
        id: 'gold-rf',
        situation:
          'The congregation and online stream barely even notice the clean handoff. After service, you run a clean RF scan, verify clear line-of-sight to receiver antennas, and check pack batteries.',
        consoleReadout: [
          { label: 'Ch 2 Wired SM58', value: 'Rock Solid (LR + Aux 3)', status: 'ok' },
          { label: 'Post-Service Plan', value: 'RF Scan + Antenna Check', status: 'ok' },
        ],
        outcome: {
          resolved: true,
          rating: 'Gold',
          summary: 'Clean handoff to the wired Ch 2 backup saved both sanctuary and livestream audio with zero RF gamble.',
          rootCause: 'RF interference / antenna line-of-sight dropout on Ch 1.',
          preventionTip: 'Keep receiver antennas elevated above head height with clear sightline, use fresh batteries each Sunday (replace before dropping below ~25%), and independently gain-stage/EQ your wired Ch 2 backup to match perceived loudness and tone.',
        },
      },
    },
  },

  // ── 14 (start optimal index: 2) ───────────────────────────────────────────
  {
    id: 'crisis-wedge-supercardioid',
    title: 'Floor Wedge Howling Behind e945 Supercardioid Mic',
    urgency: 'Moderate',
    timeContext: 'Guest vocalist rehearsal on stage',
    summary:
      'A guest singer brings a supercardioid e945 mic. You place the floor wedge (Aux 4 Guest Wedge) straight behind the mic at 180° (like you do for an SM58)—and it immediately rings out!',
    startNodeId: 'start',
    nodes: {
      start: {
        id: 'start',
        situation:
          'Even at modest Aux 4 (Guest Wedge) volume, the stage wedge howls badly whenever the singer steps back to take a breath. Stage Visual Notes: the guest is using a Sennheiser e945 (supercardioid) with the floor wedge sitting at 180° directly behind the mic stand.',
        consoleReadout: [
          { label: 'Aux 4 (Guest Wedge)', value: 'Ringing @ 2.5 kHz', status: 'alert' },
          { label: 'Aux 4 Master Fader', value: '-4 dB (Modest Level)', status: 'warn' },
          { label: 'Aux 4 GEQ', value: 'Flat (Default)', status: 'ok' },
        ],
        choices: [
          {
            id: 'c-notch-10-bands',
            label: 'Carve 6 deep notches out of the Aux 4 wedge GEQ and leave the wedge at 180°',
            nextNodeId: 'silver-wedge',
            feedback: 'Heavy GEQ carving destroys monitor tone when the physical speaker placement is feeding directly into the mic’s rear lobe!',
          },
          {
            id: 'c-push-closer-180',
            label: 'Move the wedge closer at 180° so the singer can turn Aux 4 down',
            nextNodeId: 'worse-wedge-fail',
            feedback: 'Closer at 180° aims even MORE energy straight into the supercardioid mic’s sensitive rear pickup lobe!',
          },
          {
            id: 'c-move-125-null',
            label: 'Shift the floor wedge off-axis to ~125°–135° (the supercardioid null point) instead of 180°',
            nextNodeId: 'gold-wedge',
            isOptimal: true,
            feedback: 'Polar-pattern mastery! Cardioid (SM58) rejects best at 180°; supercardioid (e945 / Beta 58A) has a sensitive rear lobe at 180° and rejects best at ~125°!',
          },
        ],
      },
      'worse-wedge-fail': {
        id: 'worse-wedge-fail',
        situation:
          'Moving the wedge closer at 180° triggers an immediate screaming howl on Aux 4 (Guest Wedge) before the singer even finishes the soundcheck line.',
        consoleReadout: [
          { label: 'Aux 4 (Guest Wedge)', value: 'Runaway Howl @ 2.5 kHz', status: 'alert' },
        ],
        outcome: {
          resolved: false,
          rating: 'Needs Review',
          summary: 'Supercardioid mics pick UP sound directly at 180°—putting a wedge there guarantees feedback.',
          rootCause: 'Floor wedge placed in the supercardioid rear pickup lobe (180°) instead of its rejection null (~125°).',
          preventionTip: 'SM58 (cardioid) = wedge at 180°. e945 / Beta 58A / sE V7 (supercardioid) = wedge(s) angled at ~125° off-axis!',
        },
      },
      'silver-wedge': {
        id: 'silver-wedge',
        situation:
          'The feedback calms down slightly, though Aux 4 (Guest Wedge) now sounds muffled and thin because the GEQ is mangled trying to fight bad mic geometry.',
        consoleReadout: [
          { label: 'Aux 4 GEQ', value: '6 Deep Cuts (Hollow)', status: 'warn' },
        ],
        outcome: {
          resolved: true,
          rating: 'Silver',
          summary: 'Heavy EQ worked around the feedback, but fixing speaker geometry is cleaner and far louder before feedback.',
          rootCause: 'Wedge aligned directly into the e945’s 180° rear lobe.',
          preventionTip: 'Fix polar-pattern placement FIRST before carving GEQ notches—angle supercardioid wedges at 125°.',
        },
      },
      'gold-wedge': {
        id: 'gold-wedge',
        situation:
          'Moving the wedge 55° off-axis (180° → 125°) into the supercardioid null gives you +6 dB of instant Gain-Before-Feedback on Aux 4 (Guest Wedge) with zero harsh EQ cuts! The singer grins: "That monitor sounds crystal clear."',
        consoleReadout: [
          { label: 'Aux 4 (Guest Wedge)', value: 'Clean (+6 dB Headroom)', status: 'ok' },
          { label: 'Aux 4 GEQ', value: 'Flat (No Heavy Cuts)', status: 'ok' },
        ],
        outcome: {
          resolved: true,
          rating: 'Gold',
          summary: 'Acoustic physics beat EQ brute force—shifting the wedge 55° into the 125° supercardioid null stopped the howl instantly.',
          rootCause: 'Cardioid wedge placement (180°) fired directly into an e945 supercardioid rear pickup lobe.',
          preventionTip: 'Check mic polar pattern during line check: 180° null for cardioid (SM58), ~125° null (55° off-center) for supercardioid (e945, Beta 58A).',
        },
      },
    },
  },

  // ── 15 (start optimal index: 0) ───────────────────────────────────────────
  {
    id: 'crisis-double-bussed-group',
    title: 'Vocal Group Muted, Yet Vocals Still Blasting in LR!',
    urgency: 'Moderate',
    timeContext: 'Rehearsal routing check',
    summary:
      'You built a stereo Vocal Group (for bus glue compression) and muted the Vocal Group master—yet every singer stays super loud (+6 dB hot!) in the sanctuary!',
    startNodeId: 'start',
    nodes: {
      start: {
        id: 'start',
        situation:
          'Pulling the Vocal Group fader down only drops vocal level by about 6 dB instead of silencing them—and muting the Group leaves the singers blasting! (Note: SQ-5’s XCVI 96 kHz core auto-delay-compensates standard Audio Group paths, so you hear a +6 dB double-sum rather than comb filtering—comb filtering only appears if uncompensated RackFX or external inserts sit in one parallel path.)',
        consoleReadout: [
          { label: 'Vocal Group Master', value: 'MUTED', status: 'warn' },
          { label: 'Ch 3–4 → Vocal Group', value: 'Assigned', status: 'ok' },
          { label: 'Main LR Vocal Level', value: '+6 dB Hot (Still Audible)', status: 'alert' },
        ],
        choices: [
          {
            id: 'c-unassign-direct-lr',
            label: 'Check Ch 3–4 routing and unassign them directly from Main LR so they feed ONLY the Vocal Group',
            nextNodeId: 'verify-group-route',
            isOptimal: true,
            feedback: 'Classic double-bussing! Channels assigned to both a Group and Main LR arrive twice—adding +6 dB and breaking Group mute control.',
          },
          {
            id: 'c-turn-off-group-comp',
            label: 'Bypass the Vocal Group compressor and pull the Group fader down to -20 dB',
            nextNodeId: 'silver-double',
            feedback: 'That hides the symptom slightly, but vocals are still double-bussed to LR with broken mute control.',
          },
          {
            id: 'c-abandon-group',
            label: 'Abandon the Group and mute Ch 3 and Ch 4 individually while leaving double-bussing armed',
            nextNodeId: 'abandon-group-fail',
            feedback: 'Leaving a broken double-bussed path armed creates a +6 dB landmine for the next volunteer who moves the Group fader!',
          },
        ],
      },
      'verify-group-route': {
        id: 'verify-group-route',
        situation:
          'Now Ch 3–4 are unassigned from Main LR and feed only the Vocal Group. Before testing, make sure the Group actually reaches the sanctuary speakers!',
        consoleReadout: [
          { label: 'Ch 3–4 → Main LR', value: 'Unassigned', status: 'ok' },
          { label: 'Vocal Group → Main LR', value: 'Unchecked', status: 'warn' },
        ],
        choices: [
          {
            id: 'c-verify-group-lr',
            label: 'Confirm Vocal Group → Main LR is assigned, unmute Group, verify 100% mute control, and rebalance level',
            nextNodeId: 'gold-double',
            isOptimal: true,
            feedback: 'Clean single-path summing with true Group mute, accurate headroom, and smooth glue compression!',
          },
          {
            id: 'c-skip-group-lr',
            label: 'Skip checking Group → Main LR and unmute the Vocal Group right away',
            nextNodeId: 'group-lr-missed',
            feedback: 'If the Group itself isn’t assigned to LR, unassigning Ch 3–4 from LR leaves the singers completely silent!',
          },
        ],
      },
      'abandon-group-fail': {
        id: 'abandon-group-fail',
        situation:
          'Everyone skips fixing the routing and mutes singers individually—until Sunday morning when a new volunteer bumps the Vocal Group fader up and vocals suddenly jump +6 dB too loud!',
        consoleReadout: [
          { label: 'Routing Status', value: 'Double-Bussed Landmine Armed', status: 'alert' },
        ],
        outcome: {
          resolved: false,
          rating: 'Needs Review',
          summary: 'Abandoning the Group while leaving double-bussing armed breaks master mute control and leaves a +6 dB trap for Sunday.',
          rootCause: 'Ch 3–4 were left assigned simultaneously to both the Vocal Group and directly to Main LR.',
          preventionTip: 'Fix routing at the source: channels feeding an Audio Group must be unassigned from direct LR (unlike DCAs, which never pass audio).',
        },
      },
      'group-lr-missed': {
        id: 'group-lr-missed',
        situation:
          'You unmute the Vocal Group—and silence falls! After a tense moment you notice Vocal Group → Main LR was never assigned, toggle it ON, and vocals return cleanly.',
        consoleReadout: [
          { label: 'Vocal Group → Main LR', value: 'Fixed After Brief Silence', status: 'warn' },
        ],
        outcome: {
          resolved: true,
          rating: 'Silver',
          summary: 'You cured double-bussing properly, though checking Group → Main LR before unmuting prevents brief silence.',
          rootCause: 'Ch 3–4 were left assigned to Main LR after being routed into the Vocal Group.',
          preventionTip: 'Always verify the full chain: Ch 3–4 → Vocal Group (Unassign direct LR) AND Vocal Group → Main LR (Assigned).',
        },
      },
      'silver-double': {
        id: 'silver-double',
        situation:
          'Vocals drop close to normal level, though moving the Vocal Group fader still fails to mute the singers because direct LR paths remain open underneath.',
        consoleReadout: [
          { label: 'Routing Status', value: 'Still Double-Bussed', status: 'warn' },
        ],
        outcome: {
          resolved: true,
          rating: 'Silver',
          summary: 'Workaround kept rehearsal moving, but left double-bussing and broken Group mute control unfixed.',
          rootCause: 'Ch 3–4 were assigned simultaneously to both the Vocal Group and directly to Main LR.',
          preventionTip: 'Press LR → hold Assign → tap Ch 3/4 SEL to unassign channels from LR whenever they feed an Audio Group.',
        },
      },
      'gold-double': {
        id: 'gold-double',
        situation:
          'With Ch 3–4 routed solely through Vocal Group → Main LR, the unexpected +6 dB jump disappears! Muting the Group silences all singers 100%, and your subtle 2:1 group glue compressor sits smooth as silk.',
        consoleReadout: [
          { label: 'Signal Path', value: 'Ch 3–4 → Group → LR (Single Path)', status: 'ok' },
          { label: 'Group Mute Test', value: '100% Silent', status: 'ok' },
        ],
        outcome: {
          resolved: true,
          rating: 'Gold',
          summary: 'Eliminated double-bussing cleanly and verified Group → Main LR, restoring accurate gain staging and true Group control.',
          rootCause: 'Ch 3–4 were left assigned to Main LR after being routed into the Vocal Group.',
          preventionTip: 'Remember DCA vs. Group: DCAs don’t pass audio (keep channels on LR), while Audio Groups DO pass audio (unassign channels from direct LR and confirm Group → LR!). SQ-5 XCVI auto-delay-compensates standard Group paths; comb filtering only occurs with uncompensated RackFX/external inserts.',
        },
      },
    },
  },

  // ── 16 (start optimal index: 1) ───────────────────────────────────────────
  {
    id: 'crisis-gate-chopping-pastor',
    title: 'Noise Gate Chopping Off Pastor’s Soft Prayer Endings',
    urgency: 'Moderate',
    timeContext: 'Closing prayer & benediction',
    summary:
      'Every time the Pastor lowers their voice to pray softly, syllables cut off abruptly mid-word ("Father we ask for your... *click* ...ace... *click* ...men")!',
    startNodeId: 'start',
    nodes: {
      start: {
        id: 'start',
        situation:
          'You select Ch 1 (Pastor Headset) and notice someone turned the Noise Gate ON with an aggressive threshold of -10 dB SQ (-28 dBFS)—sitting right above the Pastor’s quiet prayer endings at -14 dB SQ (-32 dBFS)!',
        consoleReadout: [
          { label: 'Ch 1 Gate Threshold', value: 'ON · -10 dB SQ (-28 dBFS)', status: 'alert' },
          { label: 'Soft Prayer Level', value: '-14 dB SQ (-32 dBFS · Cut!)', status: 'alert' },
          { label: 'Ch 1 Compressor', value: 'ON (3.5:1)', status: 'ok' },
        ],
        choices: [
          {
            id: 'c-boost-gain-gate',
            label: 'Push Ch 1 Preamp Gain up +12 dB mid-prayer so the voice stays above the gate',
            nextNodeId: 'hot-gain-fail',
            feedback: 'Boosting preamp gain +12 dB live destroys headroom, clips loud speech, and risks screaming feedback across the room!',
          },
          {
            id: 'c-bypass-gate',
            label: 'Turn Ch 1 Gate OFF immediately (or, if gentle cleanup is truly needed, dial Gate Depth down to 6–10 dB well below soft speech)',
            nextNodeId: 'gold-gate-pastor',
            isOptimal: true,
            feedback: 'Human speech should almost never be hard-gated live! SQ-5 has no Expander toggle—turn Gate OFF (or dial Depth to 6–10 dB with a low threshold) and remember 0 dB SQ = -18 dBFS.',
          },
          {
            id: 'c-raise-hpf',
            label: 'Sweep Ch 1 HPF up to 250 Hz to clean up the clicks',
            nextNodeId: 'wrong-hpf-pastor',
            feedback: 'The abrupt cutoffs come from the Gate closing mid-syllable, not low-frequency rumble—250 Hz thins the Pastor’s voice!',
          },
        ],
      },
      'wrong-hpf-pastor': {
        id: 'wrong-hpf-pastor',
        situation:
          'The Pastor suddenly sounds thin and radio-like while the gate still chops off the ends of soft sentences.',
        consoleReadout: [
          { label: 'Ch 1 HPF', value: '250 Hz (Too High)', status: 'alert' },
          { label: 'Ch 1 Gate', value: 'Still Chopping!', status: 'alert' },
        ],
        outcome: {
          resolved: false,
          rating: 'Needs Review',
          summary: 'High-pass filtering thinned the Pastor’s tone without stopping the gate from cutting words.',
          rootCause: 'Noise Gate was left ON at -10 dB SQ (-28 dBFS)—above the Pastor’s soft prayer level of -14 dB SQ (-32 dBFS).',
          preventionTip: 'Leave Gates OFF on Pastor and vocal mics (save Gates for Drums!). For multi-mic panels, use AMM under Utility > AMM.',
        },
      },
      'hot-gain-fail': {
        id: 'hot-gain-fail',
        situation:
          'Soft prayers sneak past the threshold, but the moment the Pastor lifts their voice to say "Amen!" the preamp slams red near clipping and feedback howls on the edge of the room!',
        consoleReadout: [
          { label: 'Ch 1 Headroom', value: 'CLIPPING / Feedback Risk', status: 'alert' },
          { label: 'Ch 1 Gate', value: 'Still ON @ -10 dB SQ', status: 'alert' },
        ],
        outcome: {
          resolved: false,
          rating: 'Needs Review',
          summary: 'Cranking +12 dB preamp gain live to outrun a bad gate risks clipping and feedback across the sanctuary.',
          rootCause: 'An aggressive Noise Gate at -10 dB SQ (-28 dBFS) on a spoken-word channel.',
          preventionTip: 'Never crank preamp gain to defeat a gate—simply switch the Gate OFF on speech channels (or lower Gate Depth to 6–10 dB).',
        },
      },
      'gold-gate-pastor': {
        id: 'gold-gate-pastor',
        situation:
          'The moment Gate turns OFF, the closing prayer breathes naturally—every soft word carries clearly across the sanctuary and livestream with zero chopping!',
        consoleReadout: [
          { label: 'Ch 1 Gate', value: 'OFF (Natural Speech)', status: 'ok' },
          { label: 'Ch 1 Meter', value: '-2 to +6 dB SQ (-20 to -12 dBFS)', status: 'ok' },
        ],
        outcome: {
          resolved: true,
          rating: 'Gold',
          summary: 'Turning off the speech Gate restored natural prayer audio immediately with zero clipping or feedback risk.',
          rootCause: 'Noise Gate was mistakenly enabled on Ch 1 at -10 dB SQ (-28 dBFS)—above the Pastor’s -14 dB SQ (-32 dBFS) quiet prayer endings.',
          preventionTip: 'Remember SQ-5 scaling: 0 dB SQ = -18 dBFS. Save Gates for drums; keep speech un-gated (if gentle reduction is ever needed, dial Gate Depth down to 6–10 dB—SQ-5 has no Expander toggle) and use Utility > AMM for multi-mic panels.',
        },
      },
    },
  },
];
