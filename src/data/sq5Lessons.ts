import type { Lesson } from '../types/domain';

export const SQ5_LESSONS: Lesson[] = [
  // ============================================================================
  // LESSON 1: Welcome to the SQ-5: Your First 10 Minutes at the Console
  // ============================================================================
  {
    id: 'sq5-zero-welcome',
    track: 'sq5',
    order: 1,
    level: 'Absolute Basics',
    title: 'Welcome to the SQ-5: Your First 10 Minutes at the Console',
    shortTitle: 'First 10 Minutes',
    subtitle:
      'Plain-English tour of how a digital mixer shares one screen across 48 channels, what plugs into the back, and how to power up and get your first microphone live safely.',
    estimatedMinutes: 8,
    tags: ['First Day', 'Digital Mixer Basics', 'Motorized Faders', 'Power Sequence', 'First Sound'],
    personas: ['beginner'],
    summaryCard: {
      title: '5-Minute Quick Card',
      points: [
        'One set of top knobs and one 7" screen are shared across all channels — tap green Sel to pick which mic you are viewing.',
        'Let motorized faders glide freely whenever you change pages; they only reflect the new view and never break your audio.',
        'Power rule: Amps Last On (morning), Amps First Off (afternoon), then press lit Processing or Routing in bank view (no channel selected) to reach Home > Shut Down.',
        'First sound in 4 beats: LR lit, Master fader at 0, red Mute OFF, glide the channel fader up to 0.',
      ],
    },
    diagram: 'sq5-panels',
    diagramTip:
      'Toggle between the Front Surface and Rear Panel tabs, then click any highlighted zone—starting with Layers A–F, Mix Select, and the SLink port—to see each control’s Sunday job.',
    learningObjectives: [
      'Explain how the SQ-5 shares one touchscreen and one set of knobs across 48 channels, and why its motorized faders move automatically.',
      'Locate the 5 top-surface control zones and the key rear and top-right connections (Local XLR/TRS, ST1/ST2, Main LR, SLink, ST3 in, SQ-Drive, Phones).',
      'Power the sanctuary sound system ON and OFF safely using "Amps Last On, Amps First Off" and Home > Shut Down (no physical Home button).',
      'Bring a speaking microphone smoothly into the sanctuary speakers in four calm steps.',
    ],
    relatedMissionId: 'lab-basic-first-sound',
    sections: [
      {
        heading: 'How a Digital Mixer Works (The "iPad Apps" Model)',
        body: 'A sound mixer collects every microphone and instrument from the stage, shapes each source\'s volume and tone, and blends them for the sanctuary speakers. Instead of stacking 400 permanent knobs like a giant old analog board, the Allen & Heath SQ-5 works like an iPad: ONE 7-inch touchscreen and ONE set of channel knobs (upper-left for Preamp/Dynamics/Pan, upper-right for EQ) serve all 48 channels (where a channel is one mic or instrument lane). Tap a channel\'s green Sel button, and those knobs belong to that microphone.\n\nAcross the bottom sit 16 channel volume sliders (faders, grouped 4 + 4 + 4 + 4) plus 1 isolated Master fader on the right. Tiny silent motors let them glide automatically whenever you switch pages or mixes so you always see true saved positions.',
        bulletPoints: [
          'Channel: One individual sound lane, such as Ch 1 for the Pastor or Ch 6 for Keys.',
          'Fader: A vertical volume slider — slide up for louder, slide down for quieter.',
          'Hands Off Moving Faders: When sliders glide to a new view, let them finish moving before touching them.',
        ],
        sq5Tip:
          'Rest one fingertip lightly on top of a fader cap when nudging volume during a song so you work smoothly with the motor.',
        commonMistake:
          'Grabbing or forcing motorized faders back down when they jump after a button press. Moving faders just mean you changed pages or mixes.',
      },
      {
        heading: 'Quick Walkaround: Front Surface vs. Back & Top Panels',
        body: 'Take 60 seconds to spot the zones on top and the key connections on the rear panel and top-right surface strip. Two helpful terms: XLR is the round 3-pin locking mic cable, and a stagebox is a metal plug-in box onstage that carries all mics back over one SLink network cable (Allen & Heath\'s single-cable digital snake port). Mic/Line means a jack handles tiny microphone signals as well as stronger line-level signals from keyboards or computers.',
        specTable: {
          headers: ['Zone or Connection', 'Where to Find It', 'Plain-English Job'],
          rows: [
            ['1. 16+1 Motorized Faders', 'Center bottom half', '16 channel sliders grouped 4 + 4 + 4 + 4 plus 1 isolated Master slider on the far bottom right.'],
            ['2. Modifiers & Layers A–F', 'Far-left vertical strip', 'Top to bottom: View (grey), Pre Fade / Assign / CH to All Mix (blue), Copy / Paste (grey) / Reset (red), and vertical Layers A–F at bottom-left.'],
            ['3. Preamp, Dynamics & EQ', 'Upper-left & upper-right', 'Upper-left: Preamp (Gain + Pk), HPF (Freq + In), Gate (Thres + In + GR), Comp (Thres + GR), Library, Insert Active, Pan (L/R). Upper-right: EQ (Width, Freq, Gain, In, HF/HM/LM/LF) & GEQ Fader Flip.'],
            ['4. 7" Screen & Touch & Turn', 'Center / bottom-right bezel', '7" touchscreen with 8 keys BELOW left-to-right: Processing · Routing · Meters · FX · Scenes · Setup · Utility · I/O. Right of screen: 12-segment stereo L/R meter, PAFL LED, and Talk; silver Touch & Turn sits directly below Talk (right of I/O).'],
            ['5. Mix Select Column', 'Far-right vertical strip', 'Top to bottom: FX 1–4 (blue, beside Phones), LR (blue beside Master scribble strip; glows bright white/cyan-blue active), then Mix 1–4 & Mix 5–12 vertically (Aux = blue, Group = magenta).'],
            ['6. 8 Programmable SoftKeys', 'Lower-left & lower-right', 'Soft 1–6 sit in an L-shape lower-left (under Dynamics: 1–3 vertical, 4–6 bottom row); Soft 7–8 sit side-by-side lower-right (under GEQ Fader Flip).'],
            ['16 Local XLR Mic/Line Inputs', 'Back panel, female 3-pin', 'Direct booth mics, wireless receivers, or computer DI audio plugged into the desk.'],
            ['12 XLR + 2× 1/4" TRS + ST1/ST2', 'Back panel', 'XLR Out 11–12 default to Main LR (simulator patches SLink Out 7–8 to a stagebox amp rack), plus 2 balanced 1/4" TRS outputs labeled A and B (freely assignable line outs, not dedicated Aux outs) and ST1 & ST2 (1/4" TRS stereo inputs).'],
            ['SLink Stagebox Port', 'Back panel, locking EtherCON', 'Single shielded cable linking a stagebox on stage back to the SQ-5.'],
            ['ST3 in, SQ-Drive & Phones', 'Top-right strip (top→bottom)', 'ST3 in (3.5 mm stereo mini-jack — NOT on rear panel!), SQ-Drive USB-A, 1/4" Phones jack, Phones rotary volume knob, and FX 1–4 blue keys.'],
          ],
        },
        sundayNote:
          'On a normal Sunday morning you never need to crawl behind the desk. Knowing these panels simply takes away the mystery of how sound travels onstage to the speakers.',
      },
      {
        heading: 'Safe Power Rule: "Amps Last On, Amps First Off"',
        body: 'Sanctuary speakers are driven by power amplifiers (or built-in powered-speaker amps). Turning a mixer on or off sends a brief electrical pulse down its outputs; if the speaker amps are already live, that pulse blasts a loud POP or thump across the room. Always follow Amps Last On, Amps First Off, and shut down the SQ-5\'s internal computer cleanly before flipping the rear switch.',
        menuPath: ['Home', 'Shut Down'],
        steps: [
          {
            title: 'Morning 1: Verify amps OFF, power stage gear ON',
            detail:
              'Confirm sanctuary speaker amps are OFF. Power on the stagebox and each wireless receiver (the rack box onstage that catches the radio signal from a speaker\'s waist beltpack or handheld mic).',
          },
          {
            title: 'Morning 2: Flip SQ-5 rear power ON',
            detail:
              'Press the back-LEFT rocker switch ON (from the front operator seat; right side when standing behind the console facing the rear panel) and wait ~20 seconds while the screen boots and the faders calibrate.',
          },
          {
            title: 'Morning 3: Power sanctuary amps ON last',
            detail:
              'Once the SQ-5 is fully awake and meters settle, turn on speaker amplifiers or powered speakers last — zero pops.',
          },
          {
            title: 'Afternoon 1: Power sanctuary amps OFF first',
            detail:
              'When background music stops, shut down the speaker amplifiers FIRST before turning off the console or stagebox.',
          },
          {
            title: 'Afternoon 2: Deselect to Home > Shut Down, then flip rear switch',
            detail:
              'Confirm no USB recording is running. There is no physical Home button — press lit Processing or Routing in bank view (no channel selected) to return to the Home screen (other lit keys like Meters, FX, or Setup do not reliably jump straight Home), tap Shut Down, wait until it says safe to power off, then flip the back-left rear switch OFF.',
          },
        ],
        commonMistake:
          'Flipping the rear power switch while speaker amps are live — or hunting for a physical Home button / old Utility > General > Shut Down path while an SQ-Drive flash drive is still finalizing.',
      },
      {
        heading: 'Getting Your First Speaking Mic Live in 4 Calm Steps',
        body: 'Ignore EQ and menus for a moment. Bringing one spoken voice into the sanctuary takes four quick checks along a clear path to Main LR.',
        steps: [
          {
            title: 'Confirm LR is lit (White/Cyan) and Master fader is at 0',
            detail:
              'Check that LR on the far-right vertical Mix Select column (blue key beside the Master scribble strip, below FX 1–4) glows bright white/cyan-blue, and the bottom-right Master fader sits at the bold 0 mark.',
          },
          {
            title: 'Find the mic strip and make sure red Mute is OFF',
            detail:
              'On Layer A, find Pastor (Ch 1). A glowing red Mute means silenced; tap Mute once so the light goes dark (live).',
          },
          {
            title: 'Watch the Chromatic Channel Meter LED while someone talks',
            detail:
              'Ask your speaker to talk normally (check the beltpack or handheld power switch). Each strip has a single multi-color Chromatic Channel Meter LED (glowing green to amber for healthy signal) plus a separate red Pk LED (triggers at -3 dBFS, 3 dB before clip) — NOT a vertical LED dot ladder.',
          },
          {
            title: 'Glide the fader smoothly up to 0',
            detail:
              'Slide the Pastor fader steadily over two seconds from -∞ (off) up to the bold 0 mark until the voice sounds natural and clear in the room.',
          },
        ],
        sq5Tip:
          'If the strip\'s Chromatic Meter LED glows green while the Pastor talks, the mic, beltpack battery, and cable are all working. Missing room sound is strictly a Mute, fader, or LR setting.',
      },
    ],
    quiz: [
      {
        id: 'sq5-zw-q1',
        prompt:
          'When you press a Layer or Mix Select button and all 16 faders glide rapidly to new positions on their own, what is happening?',
        options: [
          'The console is resetting every channel back to -∞ safety levels',
          'A stored Scene recall was accidentally triggered from the touchscreen',
          'Motorized faders snap to show saved levels for the new Layer or Mix',
          'The stagebox lost SLink sync and forced the surface into standby',
        ],
        correctIndex: 2,
        explanation:
          'Sixteen motorized faders are shared across multiple Layers and Mixes. They glide automatically to match the levels stored in whichever view you select — let them move freely.',
      },
      {
        id: 'sq5-zw-q2',
        prompt:
          'Which power-up and shut-down sequence protects sanctuary speakers from loud pops and thumps?',
        options: [
          'Amps Last On in the morning, Amps First Off in the afternoon',
          'Amps First On in the morning, Amps First Off in the afternoon',
          'Power on the SQ-5 and speaker amps together on one breaker',
          'Amps Last On in the morning, Amps Last Off in the afternoon',
        ],
        correctIndex: 0,
        explanation:
          '"Amps Last On, Amps First Off" ensures startup and shutdown electrical transients from upstream gear never reach live speaker amplifiers.',
      },
      {
        id: 'sq5-zw-q3',
        prompt:
          'After turning off the speaker amplifiers at the end of service, what should you tap on the SQ-5 before flipping the rear power switch off?',
        options: [
          'Press Utility > General > Shut Down and wait for confirmation',
          'Hold the physical Reset key while flipping the rear switch off',
          'Switch Setup > Audio > USB to USB-B so flash files close',
          'Press lit Processing or Routing (bank view) to reach Home > Shut Down',
        ],
        correctIndex: 3,
        explanation:
          'On the SQ-5, Shut Down lives on the Home screen (there is no physical Home button — pressing lit Processing or Routing in bank view with no channel selected returns Home; other lit keys like Meters, FX, or Setup do not reliably jump straight there), not under Utility > General.',
      },
      {
        id: 'sq5-zw-q4',
        prompt:
          'A speaker talks into Ch 2 and the strip\'s single Chromatic Channel Meter LED lights green, yet no voice plays in the sanctuary. Which check comes first?',
        options: [
          'Mute OFF, Ch 2 fader up, LR lit, and Master fader at 0',
          'Swap the wireless beltpack batteries and power-cycle the stagebox',
          'Check whether the rear 1/4" TRS A and B jacks are patched into Main LR',
          'Turn up the Phones volume knob on the top-right surface strip',
        ],
        correctIndex: 0,
        explanation:
          'A green Chromatic Channel Meter LED proves the mic signal reached the strip. Check red Mute OFF, channel fader up, LR Mix Select active, and Master fader at 0.',
      },
    ],
  },

  // ============================================================================
  // LESSON 2: Anatomy of One Fader Strip: Scribble Strips, Mute, Sel, PAFL & The 0 Line
  // ============================================================================
  {
    id: 'sq5-zero-channel-strip',
    track: 'sq5',
    order: 2,
    level: 'Absolute Basics',
    title: 'Anatomy of One Fader Strip: Scribble Strips, Mute, Sel, PAFL & The 0 Line',
    shortTitle: 'One Fader Strip',
    subtitle:
      'Learn every button, LED, and label on a single SQ-5 channel strip so you never hit the wrong button during a live service.',
    estimatedMinutes: 8,
    tags: ['Channel Strip', 'Scribble Strip', 'Mute vs Sel', 'PAFL', 'Unity 0 Line'],
    personas: ['beginner'],
    summaryCard: {
      title: '5-Minute Quick Card',
      points: [
        'Church scribble-strip color convention (not SQ-5 default): Cyan = Speaking, Amber = Vocals, Emerald/Green = Guitars & Bass, Violet/Purple = Keys, Rose/Red = Drums, Slate/White = Media.',
        'Red Mute lit = OFF (silent). Unlit Mute = LIVE. Green Sel = picks which channel shows on screen (zero room change).',
        'Amber PAFL = private headphone solo using closed-back headphones; zero change in the sanctuary speakers.',
        'The Chromatic Meter LED shows green-to-amber signal; the separate red Pk LED lights at -3 dBFS (3 dB before clip). Park healthy mics near bold 0 (Unity).',
      ],
    },
    diagram: 'channel-strip-anatomy',
    diagramTip:
      'Click the scribble strip, cycle MUTE (solid, short flash, and long flash), tap SEL and PAFL, check the Pk (-3 dBFS) and Chromatic LEDs, and drag the fader toward 0.',
    learningObjectives: [
      'Read a channel\'s LCD scribble strip: number, name, input badge (SLK, LOC, USB), and church color family.',
      'Separate red Mute (silences audio) from green Sel (focuses the touchscreen and top knobs with zero room change).',
      'Use amber PAFL with closed-back headphones to check muted or live channels privately.',
      'Read the strip\'s Chromatic Channel Meter LED + Peak LED and fader scale (-∞, 0 Unity, +10).',
    ],
    relatedMissionId: 'lab-basic-sel-pafl-mute',
    sections: [
      {
        heading: 'The Color LCD Scribble Strip (Reading at a Glance)',
        body: 'Master one vertical fader column (a channel strip) and you know all 16. Each strip runs top to bottom in strict order: color LCD scribble strip → Mute (red/pink) → Sel (green/teal) → PAFL (grey, glows amber) → red Pk LED + single Chromatic Meter LED → 100 mm motorized fader. The scribble strip shows the channel number, a short custom name like Pastor or Keys, and a three-letter input badge showing where audio comes from: SLK (SLink stagebox onstage), LOC (Local XLR/TRS jack on the back), or USB (audio from a computer or flash drive over USB, such as Virtual Soundcheck playback). The color groupings below are our church convention — not an SQ-5 factory default — so your eyes find families instantly.',
        specTable: {
          headers: ['Scribble-Strip Color', 'Church Channel Group', 'Example Channels'],
          rows: [
            ['Cyan', 'Speaking Mics (ch1, ch2)', 'Pastor Headset, Handheld Mic'],
            ['Amber', 'Worship Vocals (ch3, ch4)', 'Lead Vocal, BGV 1'],
            ['Emerald / Green', 'Guitars & Bass (ch5, ch7, ch8)', 'Acoustic DI, Electric Guitar, Bass DI'],
            ['Violet / Purple', 'Keys (ch6)', 'Keys Stereo'],
            ['Rose / Red', 'Drums (ch9–11)', 'Kick, Snare, Overheads'],
            ['Slate / White', 'Media (ch12)', 'Media PC / ProPresenter'],
          ],
        },
        sundayNote:
          'Glance across Layer A for five seconds before rehearsal to lock in the color layout: Cyan speaking, Amber vocals, Emerald strings, Violet keys, Rose drums, Slate media.',
      },
      {
        heading: 'Red Mute vs. Green Sel (The #1 Beginner Slip)',
        body: 'Directly below the scribble strip sit two keys new volunteers mix up: Mute and Sel.\n\nMute (red/pink) glows bright RED — think of a red stoplight. Lit RED means OFF and silent in the room. Dark/unlit means LIVE and open to the sanctuary.\n\nBelow Mute sits Sel (Select, green/teal), glowing GREEN. Pressing Sel makes ZERO change to room sound. It simply tells the touchscreen, upper-left knobs (Preamp/Dynamics/Pan), and upper-right EQ knobs, "Show me this channel\'s controls." Only one strip\'s Sel stays lit at a time (unless you hold Assign on the far-left strip to mark routing).',
        bulletPoints: [
          'Lit RED Mute = Channel is OFF and silent in the speakers.',
          'Unlit Mute = Channel is LIVE (assuming its fader is up).',
          'Lit GREEN Sel = Channel settings appear on screen with zero room change.',
        ],
        commonMistake:
          'Seeing the Pastor\'s Mute dark right as the sermon starts, assuming "unlit means off," and tapping Mute — cutting the Pastor off mid-sentence.',
      },
      {
        heading: 'Amber PAFL (Private Headphone Solo)',
        body: 'Below Sel (and above the red Pk LED, single Chromatic Meter LED, and motorized fader) sits PAFL (Pre/After Fade Listen — grey key that glows AMBER). Plug closed-back headphones (headphones that seal out sanctuary speaker noise) into the 1/4" Phones jack on the top-right surface strip (below ST3 in and SQ-Drive USB-A) and press amber PAFL on any strip. That one channel plays privately into your headphones and drives the 12-segment stereo LED meter (L/R, PK to -40) right of the touchscreen — with 0% change to the sanctuary speakers. Even if a mic\'s red Mute is ON and its fader is at -∞, PAFL lets you audition it silently before unmuting.',
        steps: [
          {
            title: 'Pre-check a muted mic privately',
            detail:
              'Keep the Pastor\'s red Mute ON, put on closed-back headphones, tap amber PAFL, and listen while they check backstage.',
          },
          {
            title: 'Isolate a buzz mid-song',
            detail:
              'Tap amber PAFL on Bass, then Electric Guitar, to pinpoint a hum without affecting the room.',
          },
          {
            title: 'Clear PAFL when done',
            detail:
              'Tap amber PAFL once more so the light turns off and the 12-segment stereo meter right of the screen returns to LR.',
          },
        ],
        sq5Tip:
          'Adjust headphone loudness strictly with the top-right Phones rotary knob — never with the Master fader.',
      },
      {
        heading: 'Chromatic Meter LED, Peak LED & The 0 (Unity) Line',
        audioDemo: 'clipping-headroom',
        body: 'Below PAFL (right above the 100 mm motorized fader), each SQ-5 channel strip has a separate red Pk LED plus ONE multi-color Chromatic Channel Meter LED — not a vertical LED dot ladder next to each fader (only the 12-segment stereo L/R meter right of the screen is a ladder). That Chromatic LED smoothly shifts brightness and color: dim green for quiet signal, bright green for healthy level, yellow/amber for strong peaks. Red on the separate Pk LED triggers at -3 dBFS (3 dB before digital clip) as an early overload warning.\n\nAlong the fader track, -∞ at the bottom means completely off. The bold 0 line about three-quarters up is Unity (passes sound with zero boost or cut) — natural Home Base for a well-set mic. Above 0 up to +10 is an emergency boost zone.',
        bulletPoints: [
          '-∞ bottom stop: Completely silent.',
          '-20 to -10 lower half: Gentle tuck for soft background keys.',
          '0 (Unity): Natural Home Base with the finest slider spacing.',
          '+5 to +10 top: High boost zone (feedback depends on total loop gain and room acoustics, not the painted 0 dB line itself).',
        ],
        commonMistake:
          'Expecting a vertical ladder of LED dots beside each fader, or parking speaking mics timidly down around -20 dB instead of gliding up to 0.',
      },
    ],
    quiz: [
      {
        id: 'sq5-zcs-q1',
        prompt:
          'Ch 1 (Pastor) has a dark (unlit) Mute button and a glowing green Sel button. What does that indicate?',
        options: [
          'Ch 1 is muted in the room while playing only inside your headphones',
          'Ch 1 is muted by a Mute Group and selected for EQ adjustments',
          'Ch 1 is live in the room only when the amber PAFL button is also lit',
          'Ch 1 is live in the room and its controls are displayed on screen',
        ],
        correctIndex: 3,
        explanation:
          'An unlit Mute button means the channel is LIVE, and green Sel focuses the touchscreen and top knobs onto that channel with zero room audio change.',
      },
      {
        id: 'sq5-zcs-q2',
        prompt:
          'During worship you press amber PAFL on Electric Guitar while wearing closed-back headphones. What changes in the sanctuary speakers?',
        options: [
          'Only Electric Guitar plays in the room while other strips mute',
          'Nothing changes in the room; audio routes privately to headphones',
          'Electric Guitar mutes in the room so you can check it silently',
          'Electric Guitar sends pre-fader into all stage IEM Aux mixes',
        ],
        correctIndex: 1,
        explanation:
          'PAFL is strictly a private headphone and main-meter cue. Pressing it never changes what the congregation hears.',
      },
      {
        id: 'sq5-zcs-q3',
        prompt:
          'What do the three-letter scribble-strip badges "SLK", "LOC", and "USB" tell you?',
        options: [
          'SLK is stagebox input, LOC is rear-panel jack, USB is USB audio',
          'SLK is stereo link, LOC is locked fader, USB is drive recording',
          'SLK is soloed mic, LOC is local monitor, USB is talkback route',
          'SLK is soft knee, LOC is low cut, USB is utility bus override',
        ],
        correctIndex: 0,
        explanation:
          'Those badges identify each channel\'s audio source: SLK from the SLink stagebox, LOC from a Local rear jack, and USB from USB-B / SQ-Drive playback.',
      },
      {
        id: 'sq5-zcs-q4',
        prompt:
          'Which statement accurately describes channel strip metering on the physical SQ-5 surface?',
        options: [
          'Every channel strip has a 12-segment vertical LED dot ladder beside the fader',
          'Every channel strip has an amber LED bar built into the LCD scribble strip',
          'Every strip uses one Chromatic Meter LED plus a separate Peak LED',
          'Signal meters only appear on the touchscreen Meters view, never on strips',
        ],
        correctIndex: 2,
        explanation:
          'Each SQ-5 strip places a red Pk LED plus one multi-color Chromatic Channel Meter LED below PAFL (right above the fader). Only the 12-segment stereo L/R meter right of the touchscreen is a ladder.',
      },
    ],
  },

  // ============================================================================
  // LESSON 3: Never Get Lost: Layers (A-F), LR vs. Aux Mixes & The 3-Second Panic Reset
  // ============================================================================
  {
    id: 'sq5-zero-layers-mixes',
    track: 'sq5',
    order: 3,
    level: 'Absolute Basics',
    title: 'Never Get Lost: Layers (A-F), LR vs. Aux Mixes & The 3-Second Panic Reset',
    shortTitle: 'Layers & Panic Reset',
    subtitle:
      'Solve the two classic scares on your first Sunday: "Where did my channels go?" and "Why did all the faders jump to weird heights?"',
    estimatedMinutes: 9,
    tags: ['Layers A-F', 'LR vs Aux', 'Sends on Faders', 'Panic Reset', 'Home Base'],
    personas: ['beginner'],
    summaryCard: {
      title: '5-Minute Quick Card',
      points: [
        'Vertical Layers A–F (bottom-left) are like browser tabs — flipping to Layer B NEVER mutes Layer A.',
        'Right-edge Mix Select color tells you what faders control: LR = blue key (glows bright white/cyan-blue active), Aux = Blue, Group = Magenta (when configured), FX 1–4 = Blue keys above LR.',
        'After adjusting any Aux monitor or FX send, tap LR immediately so your next move hits the room, not someone\'s earbuds.',
        '3-Second Panic Reset: Layer A → LR → Processing → clear any lit amber PAFL.',
      ],
    },
    diagram: 'panic-reset-flow',
    diagramTip:
      'Step through the 4-tap Panic Reset (Layer A → LR → Processing → Clear PAFL) to practice returning straight to Sunday Home Base without interrupting audio.',
    learningObjectives: [
      'Switch between Layers A–F knowing hidden channels keep playing uninterrupted.',
      'Read Mix Select button colors (LR glowing White/Cyan-Blue, Blue Aux, Magenta Group, Blue FX 1–4) to know instantly who hears your faders.',
      'Explain Sends on Faders when an Aux or FX key is active.',
      'Run the 4-step 3-Second "I\'m Lost!" Panic Reset from memory.',
    ],
    relatedMissionId: 'lab-basic-panic-reset',
    sections: [
      {
        heading: 'Mystery #1: The 6 Layer Buttons (A–F)',
        body: 'The SQ-5 has 16 physical channel faders yet mixes up to 48 inputs plus group masters (single faders that steer a whole family like all vocals or drums) and FX returns (dedicated stereo channels bringing reverb or echo back into the mix). The 6 vertical buttons labeled A through F at bottom-left act like browser tabs on a laptop.\n\nSwitching from Layer A to Layer B does NOT mute Layer A — audio keeps playing in the background while your sliders show a new set of channels.',
        bulletPoints: [
          'Layer A — Full Sunday Mix (12): All 12 core Sunday channels (Pastor, HH, Lead Vox, BGV 1, Acoustic, Keys, Electric, Bass, Kick, Snare, Overheads, Media PC).',
          'Layer B — Drums & Rhythm: Kick, Snare, Overheads, Bass, Electric, Acoustic, and Keys.',
          'Layer C — Speaking, Vox & Media: Pastor, Handheld Mic, Lead Vocal, BGV 1, and Media PC.',
          'Layers D–F: D = Compact Worship, E = Band Only, F = Sermon & Prayer (Pastor, HH, Keys, Media PC). Real churches can customize every layer freely.',
        ],
        sundayNote:
          'Once rehearsal levels are set, most volunteers stay comfortably on Layer A for almost the entire service.',
      },
      {
        heading: 'Mystery #2: Mix Select Colors (LR vs. Aux, Group & FX)',
        body: 'Along the far-right edge runs the vertical Mix Select column (top to bottom): FX 1–4 (beside Phones) → LR (beside the Master scribble strip) → Mix 1–4 → Mix 5–12. Color tells you immediately what mode the faders are in:\n\n• LR (blue key; glows bright white/cyan-blue when active): Main Left/Right sanctuary speakers.\n• Aux (within Mix 1–12) = Blue: Sends on Faders feeding one stage wedge or musician In-Ear Monitor (IEM) earbuds.\n• Group (within Mix 1–12) = Magenta (when configured): Audio Group summing bus (lets you see or balance group members).\n• FX 1–4 = Blue keys (above LR, beside Phones): Sends on Faders feeding a vocal reverb or echo engine.\n\nWhen you tap a blue Aux key, all 16 faders jump to show how much of each mic enters that ONE musician\'s earbuds. Forgetting to press LR afterward is the #1 reason volunteers think the board is "broken" when pushing Pastor up only blasts someone\'s ears.',
        commonMistake:
          'Leaving a blue Aux button lit after helping a singer, then pushing the Pastor fader up for announcements — zero change in the sanctuary, booming inside the singer\'s earbuds.',
        sq5Tip:
          'Build a strict three-beat habit: Press Aux → nudge fader → press LR.',
      },
      {
        heading: 'Quick Reference: What Do My Faders Move Right Now?',
        body: 'Before touching any slider — especially after a teammate steps away from the desk — check which single button in the far-right column is lit.',
        specTable: {
          headers: ['Lit Mix Select Key', 'Color', 'Who Hears Your Fader Moves', 'Action'],
          rows: [
            ['LR', 'Blue (glows bright white/cyan-blue)', 'The congregation in the sanctuary', 'Stay here for 95% of Sunday service.'],
            ['Aux (Mix 1–12)', 'Blue', 'One musician\'s IEM earbuds, wedge, or stream bus', 'Adjust quickly, then press LR immediately.'],
            ['Group (Mix 1–12)', 'Magenta (when configured)', 'Shows/assigns channels feeding a stereo Group bus', 'Press LR when finished viewing group routing.'],
            ['FX 1–4', 'Blue (above LR, beside Phones)', 'How much echo/reverb feeds that FX engine', 'Never send speaking mics; press LR afterward.'],
          ],
        },
        sundayNote:
          'The isolated Master fader on the bottom right also follows whichever Mix Select key is lit. On LR it steers overall sanctuary volume, so leave it parked at 0.',
      },
      {
        heading: 'Memorize the 3-Second "I\'m Lost!" Panic Reset',
        body: 'You cannot hurt the SQ-5 by checking a menu, and none of these four taps interrupt live audio. Practice this sequence before service so you can always get home in three seconds.',
        steps: [
          {
            title: '1. Press Layer A (bottom-left vertical stack)',
            detail: 'Returns the 16 channel strips to your main worship and Pastor layout.',
          },
          {
            title: '2. Press LR (far right, beside Master scribble strip)',
            detail: 'Exits any blue Aux, magenta Group, or blue FX 1–4 view so faders control the sanctuary.',
          },
          {
            title: '3. Press Processing (far-left key below screen)',
            detail: 'Closes routing grids or setup pages and shows normal channel tone controls.',
          },
          {
            title: '4. Clear any lit amber PAFL',
            detail: 'Scan all strips and tap off any glowing amber PAFL so headphones and main meters return to LR.',
          },
        ],
        sq5Tip:
          'Tap "Layer A → LR → Processing → PAFL off" three times before rehearsal. Muscle memory removes fear.',
      },
    ],
    quiz: [
      {
        id: 'sq5-zlm-q1',
        prompt:
          'During worship you press Layer B on the far left to glance at the Kick Drum strip. What happens to the vocalists on Layer A?',
        options: [
          'They keep playing normally while the faders show Layer B channels',
          'They drop into a hidden Mute state until you switch back to Layer A',
          'Their Post-Fader Aux and FX sends turn off while the dry faders stay live',
          'Their faders reset to 0 Unity so Layer B can display safely',
        ],
        correctIndex: 0,
        explanation:
          'Layers act like browser tabs. Flipping to Layer B only changes which channels appear under your fingers while Layer A continues playing uninterrupted.',
      },
      {
        id: 'sq5-zlm-q2',
        prompt:
          'Which Mix Select key color combination on the right edge of the SQ-5 is accurate?',
        options: [
          'LR = Blue, Aux = White/Cyan, Group = Amber, FX = Red',
          'LR = Green, Aux = Amber, Group = Blue, FX = White/Cyan',
          'LR = Magenta, Aux = Purple, Group = Blue, FX = White/Cyan',
          'LR = glows white/cyan-blue, Aux = Blue, Group = Magenta, FX = Blue',
        ],
        correctIndex: 3,
        explanation:
          'On the far-right vertical Mix Select column (FX 1–4 → LR → Mix 1–4 → Mix 5–12), FX 1–4 are blue keys, LR is a blue key that glows bright white/cyan-blue when active, Aux mixes are Blue, and Groups are Magenta when configured.',
      },
      {
        id: 'sq5-zlm-q3',
        prompt:
          'You raise the Acoustic Guitar fader during Song 1, yet the sanctuary hears zero change while the drummer points at their earbuds. What happened?',
        options: [
          'The drummer pressed amber PAFL on their personal phone app',
          'Acoustic Guitar was accidentally assigned to Layer C instead of A',
          'A blue Aux Mix Select key is lit instead of White/Cyan LR',
          'The Master fader is parked at 0 Unity instead of +10 dB',
        ],
        correctIndex: 2,
        explanation:
          'When a blue Aux Mix Select key is active, faders control Sends on Faders for that monitor mix instead of Main LR. Ease the fader back and tap LR.',
      },
      {
        id: 'sq5-zlm-q4',
        prompt:
          'Which 4-step sequence returns a confused operator straight back to Sunday Home Base without cutting live sound?',
        options: [
          'Layer F → FX 1 → Meters → Mute Master',
          'I/O → Setup → Utility → Recall Scene 1',
          'Layer C → Aux 1 → Routing → Press Reset',
          'Layer A → LR → Processing → Clear amber PAFL',
        ],
        correctIndex: 3,
        explanation:
          'Layer A, LR (White/Cyan), Processing, and clearing any stray amber PAFL brings the entire surface back to safe Home Base in three seconds.',
      },
    ],
  },

  // ============================================================================
  // LESSON 4: The Touchscreen, "Touch & Turn" & 3 Controls to Make Any Mic Sound Clear
  // ============================================================================
  {
    id: 'sq5-zero-screen-tone',
    track: 'sq5',
    order: 4,
    level: 'Absolute Basics',
    title: 'The Touchscreen, "Touch & Turn" & 3 Controls to Make Any Mic Sound Clear',
    shortTitle: 'Screen & Clear Tone',
    subtitle:
      'Use the 7-inch touchscreen with confidence and master Gain, High-Pass Filter (HPF), and 4-band PEQ to fix quiet, boomy, or muffled microphones.',
    estimatedMinutes: 10,
    tags: ['Touch & Turn', 'Preamp Gain', 'HPF', 'PEQ', 'Clear Voice'],
    personas: ['beginner'],
    summaryCard: {
      title: '5-Minute Quick Card',
      points: [
        'Spend 95% of Sunday on Processing and Meters. For any screen knob: tap it yellow, then turn the silver Touch & Turn knob below Talk and the 12-segment meter (right of I/O).',
        'Preamp Gain = under-sink shutoff valve set once at soundcheck; Fader = faucet handle ridden during the service.',
        'HPF (100–120 Hz) strips footsteps and "P" breath pops on mics and guitars — leave it OFF on Kick and Bass.',
        'If a voice sounds muffled or boxy, gently cut Low-Mid (LM, 200–400 Hz) by -3 dB instead of cranking volume.',
      ],
    },
    diagram: 'sq5-eq-screen',
    diagramTip:
      'Tap HF, HM, LM, or LF (or drag a colored dot), toggle HPF at 100 Hz, and try the Pastor Speech preset to see how the SQ-5 EQ screen shapes tone.',
    learningObjectives: [
      'Navigate the 8 physical screen keys below the display (living on Processing and Meters) and use Touch & Turn below Talk and the 12-segment meter.',
      'Separate Preamp Gain (set at soundcheck) from the Fader (ridden during service).',
      'Engage HPF at 100–120 Hz on speaking mics, vocals, and guitars while leaving Kick and Bass untouched.',
      'Use the 4-band PEQ (LF, LM, HM, HF) to fix boxy mud, midrange honk, harsh bite, and sharp sibilance (5–8 kHz).',
    ],
    relatedMissionId: 'lab-basic-clear-voice',
    sections: [
      {
        heading: 'Screen Keys & The Silver "Touch & Turn" Knob',
        body: 'Directly below the 7-inch touchscreen sit 8 physical screen keys (left to right): Processing, Routing, Meters, FX, Scenes, Setup, Utility, and I/O (with Processing and Routing tinted teal/green). Volunteers spend 95% of Sunday on just two: Processing (tone and dynamics for the green-selected channel) and Meters (live bars across every input and output). Wiring pages like I/O, Setup, and Utility stay untouched mid-service.\n\nInstead of dragging tiny sliders on glass, use Touch & Turn: tap any parameter on screen so it highlights yellow, then rotate the silver rotary encoder directly below Talk and the 12-segment stereo meter on the bottom-right bezel row (immediately right of I/O).',
        menuPath: ['Processing', 'Channel Overview'],
        specTable: {
          headers: ['Screen Button', 'Plain-English Job', 'Sunday Use'],
          rows: [
            ['Processing', 'Gain, HPF, Gate, PEQ, and Compressor for the green-Sel channel', 'Primary Sunday home view'],
            ['Meters', 'Live signal bars for all channels and mixes at once', 'Primary soundcheck / monitor view'],
            ['Scenes & FX', 'Saved service snapshots and stereo reverb/delay racks', 'Occasional service transitions'],
            ['Routing, I/O, Setup, Utility', 'Patching, bus rules, network, USB, and AMM', 'Lead tech setup (leave alone mid-service)'],
          ],
        },
        sq5Tip:
          'Before turning any knob, repeat "Sel, Look, Turn": tap green Sel, confirm the channel name top-left on screen, then adjust.',
      },
      {
        heading: 'Control #1: Preamp Gain vs. Fader (Under-Sink Valve & Faucet Handle)',
        body: 'Raw microphone signals are tiny, so Preamp Gain acts like the under-sink shutoff valve setting healthy pressure during soundcheck. Once pressure is right — the Chromatic Meter LED glowing bright green into yellow/amber on loud peaks with zero red Peak flashes — leave Gain parked and ride the bottom Fader (the faucet handle) during service. Adjusting Gain mid-song shifts the level inside every musician\'s earbuds at once. (Foundations note: hot line/drum inputs can use the switchable -20 dB Pad, and USB-patched channels swap analog Gain/+48V for Digital Trim at -24..+24 dB.)',
        menuPath: ['Processing', 'Preamp', 'Gain'],
        steps: [
          {
            title: 'Ask for real preaching or singing volume',
            detail: 'Select the mic with green Sel and ask the person to project like they will during service.',
          },
          {
            title: 'Set Gain into healthy green / soft amber',
            detail: 'Turn upper-left Preamp Gain until loud phrases kiss yellow/amber without lighting the red Pk LED (which triggers at -3 dBFS, 3 dB before clip). (Foundations note: Local 0..+60 dB, AR2412/DX168 +5..+60 dB; USB-patched channels use Digital Trim -24..+24 dB instead of Gain/+48V.)',
          },
          {
            title: 'Park Gain and ride Faders',
            detail: 'Once worship starts, adjust room balance strictly with bottom channel faders.',
          },
        ],
        commonMistake:
          'Setting Gain way too low at soundcheck, then shoving the fader to +10 dB trying to hear the Pastor instead of aiming for healthy Gain and a fader resting near 0.',
      },
      {
        heading: 'Control #2: HPF (The One-Button Rumble & Pop Cleaner)',
        audioDemo: 'hpf-rumble',
        body: 'Pitch is measured in Hertz (Hz): deep bass rumble sits at 20–80 Hz, warm vocal body at 150–500 Hz, and crisp treble high above 5,000 Hz. Voices make almost zero musical notes below 100 Hz — only footsteps, stand bumps, AC hum, and "P" breath pops live down there. Turning ON the High-Pass Filter (HPF, 20 Hz–2 kHz) blocks low rumble while letting vocals pass cleanly. (Foundations note: slopes are selectable at 12, 18, or 24 dB/oct.)',
        menuPath: ['Processing', 'Preamp / HPF'],
        bulletPoints: [
          'HPF ON (100–120 Hz): Speaking mics, singing vocals, and acoustic/electric guitars.',
          'HPF OFF: Kick Drum, Bass Guitar, and full-range stereo (left + right) backing tracks.',
        ],
        sundayNote:
          'If a guest holds a handheld mic against their lips and every "P" pops the subs, turn HPF ON and nudge it to 130 Hz — thumps disappear instantly.',
      },
      {
        heading: 'Control #3: Simple 4-Band PEQ (No Math Required)',
        audioDemo: 'vocal-mud',
        body: 'PEQ stands for Parametric Equalizer — like a car stereo\'s Bass and Treble split into 4 movable tone bands: LF, LM, HM, and HF. Test your ears in the audio lab above to hear each frequency band directly. Rule of thumb: gently cut problem mud before ever boosting volume.',
        menuPath: ['Processing', 'PEQ'],
        specTable: {
          headers: ['Band', 'Zone', 'Problem Sound', 'Simple Fix'],
          rows: [
            ['LF', 'Sub & Bass (~60–250 Hz)', 'Heavy thunderous boom or mud', 'Use HPF on voices first instead of dipping LF steeply.'],
            ['LM', 'Low-Mid / Boxy (~250–500 Hz)', 'Boxy, muffled "blanket over speaker" mud', 'Dip LM gently (-3 to -4 dB) to clarify words.'],
            ['HM', 'Mid (500 Hz–2 kHz) & Presence (2–5 kHz)', 'Honky/nasal tone or piercing bite', 'Dip gently (-2 to -3 dB) to calm nasal mids or harshness.'],
            ['HF', 'Sibilance (5–8 kHz) & Air (10–16 kHz)', 'Sharp "SSS" hiss on voices', 'Dip 5–8 kHz for sharp "S" sounds; skip air boosts on speaking headsets (avoid hiss, rustle, and feedback!).'],
          ],
        },
        sq5Tip:
          'If your EQ graph ever looks wild, hold physical Reset (red key on the far-left vertical modifier strip) and tap the band key or dot to snap it straight back to flat 0 dB.',
        sundayNote:
          'Ready for hands-on Compressor and Gate parameters (ratio, attack, release, depth, and Peak vs. RMS detection)? Jump to Fundamentals Lesson 8 (fund-dynamics-mastery) alongside your SQ-5 practice.',
      },
    ],
    quiz: [
      {
        id: 'sq5-zst-q1',
        prompt:
          'Where is the physical "Touch & Turn" knob located, and how do you use it on the SQ-5?',
        options: [
          'Below screen center; double-tap the LCD scribble strip to focus it',
          'Below Talk & 12-segment meter (right of I/O); tap yellow, then turn',
          'On the upper-left Gain panel; hold green Sel while rotating the encoder',
          'Beside the top-right Phones jack; press amber PAFL to switch it to EQ',
        ],
        correctIndex: 1,
        explanation:
          'The silver Touch & Turn rotary encoder sits directly below Talk and the 12-segment stereo meter on the bottom-right bezel row (immediately right of I/O). Tap an on-screen control to highlight it yellow, then turn the knob.',
      },
      {
        id: 'sq5-zst-q2',
        prompt:
          'Why should you leave Preamp Gain alone after soundcheck and make live adjustments with the bottom channel fader?',
        options: [
          'Preamp Gain bypasses the channel High-Pass Filter during worship songs',
          'Gain changes shift the raw level feeding gates, comps, and IEMs',
          'Bottom faders automatically engage an internal limiter to prevent clipping',
          'Preamp Gain only changes room speakers and leaves IEM monitors untouched',
        ],
        correctIndex: 1,
        explanation:
          'Preamp Gain sits at the very front of the channel. Changing it mid-service shifts levels into dynamics and every musician\'s Pre-Fader monitor mix at once.',
      },
      {
        id: 'sq5-zst-q3',
        prompt:
          'Which set of channels should have HPF turned ON around 100–120 Hz during a standard Sunday service?',
        options: [
          'Kick drum, bass guitar, and stereo keyboard left/right tracks',
          'Only channels plugged into the rear Local XLR Mic/Line jacks',
          'Speaking mics, worship vocals, and acoustic/electric guitars',
          'Every channel equally, including Kick drum and subwoofer Auxes',
        ],
        correctIndex: 2,
        explanation:
          'HPF cuts rumble, footsteps, and breath pops below 100–120 Hz cleanly on voices and guitars while staying OFF on low-end instruments like Kick and Bass.',
      },
      {
        id: 'sq5-zst-q4',
        prompt:
          'A pastor\'s lapel mic sounds muffled and boxy ("blanket over the speaker"), yet their "S" sounds hiss sharply. Which two EQ moves fit best?',
        options: [
          'Boost LF at 80 Hz and boost HF around 12 kHz for more clarity',
          'Cut HM around 2.5 kHz steeply and turn HPF completely off',
          'Cut LM (250–350 Hz) gently and trim sibilance at 5–8 kHz slightly',
          'Boost LM around 300 Hz and drop the fader down to -20 dB',
        ],
        correctIndex: 2,
        explanation:
          'Boxy mud lives in the Low-Mid band (250–500 Hz), while sharp vocal sibilance lives around 5–8 kHz (distinct from high airy sparkle at 10–16 kHz, which we usually skip on speaking headsets).',
      },
    ],
  },

  // ============================================================================
  // LESSON 5: Surface Ergonomics, Custom Layers & Channel Strip Mastery
  // ============================================================================
  {
    id: 'sq5-surface-layers',
    track: 'sq5',
    order: 5,
    level: 'Foundations',
    title: 'Surface Ergonomics, Custom Layers & Channel Strip Mastery',
    shortTitle: 'Custom Layers',
    subtitle:
      'Design volunteer-proof custom fader layers across the 16+1 surface, standardize scribble-strip colors, and build muscle memory on the upper-left Preamp/Dynamics and upper-right EQ encoders.',
    estimatedMinutes: 12,
    tags: ['Surface', 'Layers A-F', 'Strip Assign', 'Channel Strip', 'PAFL'],
    personas: ['beginner', 'experienced'],
    diagram: 'layer-strip-map',
    diagramTip:
      'Click through Layers A–F to inspect how inputs, DCAs, FX Returns, and Masters fit onto the 16 physical strips, then click any slot to check its canonical color family.',
    learningObjectives: [
      'Map inputs, DCAs, FX Returns, and Masters across Layers A–F using Setup > Surface > Strip Assign.',
      'Enforce the canonical church scribble-strip color scheme across every Show file.',
      'Operate the upper-left (Preamp, HPF, Gate, Comp, Library, Insert Active, Pan) and upper-right (EQ, GEQ Fader Flip) encoders plus Touch & Turn without menu diving.',
      'Distinguish green Sel, amber PAFL, red Mute, and Mix Select colors under live service pressure.',
    ],
    relatedMissionId: 'lab-gain-stage-hpf',
    sections: [
      {
        heading: 'The 16+1 Surface & Canonical 12-Channel Rig',
        body: 'With 16 motorized channel faders, 1 Master fader, and 6 custom Layers (A–F), the SQ-5 gives you 96 assignable strip slots. Put every core Sunday source together on Layer A so volunteers never hunt mid-service, and tuck specialist views onto Layers B–F. Note two intentional simulator vs. real-hardware details below: Keys (Ch 6) is packed onto one strip for a compact 12-ch view, and Media PC (Ch 12) sits on Local 15 to isolate the booth line-DI from wireless receivers on Local 1–2.',
        menuPath: ['Setup', 'Surface', 'Strip Assign'],
        specTable: {
          headers: ['Strip / Ch', 'Socket & +48V', 'DCA / MG', 'Hardware & Prep Note'],
          rows: [
            ['Ch 1 Pastor · Ch 2 Handheld', 'Local 1, Local 2 (no +48V)', 'DCA 4 · No MG', 'Wireless headset + wired SM58 backup; kept out of MG 1–3'],
            ['Ch 3 Lead Vox · Ch 4 BGV 1', 'SLink 1, SLink 2 (no +48V)', 'DCA 1 · MG 2', 'Dynamic/supercardioid vocals on stagebox'],
            ['Ch 5 Acoustic · Ch 8 Bass DI', 'SLink 3, SLink 6 (+48V)', 'DCA 2 · MG 1', 'Active DIs needing phantom power; mute before toggling +48V'],
            ['Ch 6 Keys Stereo', 'SLink 4 (passive DI, no +48V)', 'DCA 2 · No MG', 'Packed onto 1 strip here; real SQ-5 links an odd/even pair (e.g., Ch 5–6 or Ch 13–14) via Input Stereo (brief audio interrupt)'],
            ['Ch 7 Electric Guitar', 'SLink 5 (no +48V)', 'DCA 2 · MG 1', 'Amp mic or modeler DI on stagebox'],
            ['Ch 9 Kick · Ch 10 Snare', 'SLink 7, SLink 8 (no +48V)', 'DCA 3 · MG 3', 'Dynamic drum mics; check -20 dB Pad if peaks trip Pk'],
            ['Ch 11 Overheads', 'SLink 9 (+48V)', 'DCA 3 · MG 3', 'HPF ~200 Hz for 3-mic kit (250–400 Hz only for close-miked toms)'],
            ['Ch 12 Media PC', 'Local 15 (no +48V)', 'DCA 5 · MG 4', 'Spare high Local socket keeps booth line-DI away from Local 1–2 wireless'],
          ],
        },
        steps: [
          {
            title: 'Duplicate critical speaking mics across layers',
            detail:
              'Strip Assign allows any channel, DCA, or FX Return on multiple layers — place Pastor Headset on Strip 1 of Layers A, C, and F.',
          },
          {
            title: 'Organize Layers B–F by workflow',
            detail:
              'B = Drums & Rhythm, C = Speaking/Vox/Media, D = Compact Worship, E = Band Only, F = Sermon & Prayer. Real churches can also tuck DCAs, Groups, Aux Masters, or FX Returns onto spare slots.',
          },
        ],
        sq5Tip:
          'Leave a single blank strip only when using it intentionally as a visual divider between Vocals and Band.',
      },
      {
        heading: 'Church Scribble-Strip Colors & Naming',
        body: 'Each fader strip carries a backlit LCD scribble strip for a short 6-character name and background color. Remember the color palette from Lesson 2 is our church convention (not an SQ-5 factory default): keep labels crisp ("PASTOR", "HH 1", "LEAD V", "ACOUST", "KEYS", "MEDIA") and match colored tape on handheld mic handles so stage and booth stay aligned.',
        menuPath: ['Processing', 'Channel Name / Color (tap top-left channel box)'],
        steps: [
          {
            title: 'Press green Sel and tap the top-left name block',
            detail: 'Rename generic "Ch 1" labels to unmistakable 6-character names and assign the matching family color (Cyan speaking, Amber vocals, Emerald guitars/bass, Violet keys, Rose drums, Slate media).',
          },
          {
            title: 'Match physical stage labels',
            detail: 'Wrap matching colored tape around handhelds and DI boxes so line checks take seconds.',
          },
        ],
      },
      {
        heading: 'Upper-Left vs. Upper-Right Knob Banks',
        body: 'Two separate upper encoder panels serve whichever channel has green Sel lit. Upper-left holds Preamp (Gain + Pk), HPF (Freq + In), Gate (Thres + In + GR), Comp (Thres + GR), Library, Insert Active, and Pan (L/R) — NO EQ sits there. EQ sits in the upper-right bank (Width, Freq, Gain, In, and HF/HM/LM/LF selectors) next to GEQ Fader Flip.',
        menuPath: ['Processing', 'Preamp / Gate / PEQ / Comp'],
        steps: [
          {
            title: 'Follow "Sel, Look, Turn"',
            detail: 'Press green Sel, confirm the channel name top-left on screen, then turn the physical encoder — secondary params (Comp Ratio/Attack/Release, Delay) use Touch & Turn (see Lesson 4).',
          },
          {
            title: 'Shape Gain, Pad, HPF, and EQ without menu diving',
            detail: 'Set Preamp Gain (engage switchable -20 dB Pad on Processing > Preamp for hot line/drum hits), toggle HPF In, then switch HF/HM/LM/LF on the upper-right bank while watching the RTA curve.',
          },
        ],
        commonMistake:
          'Reaching for Gain or EQ while the previous channel is still selected — accidentally altering the Pastor\'s preamp while intending to trim Acoustic Guitar.',
      },
      {
        heading: 'Far-Left Modifier Strip Shortcuts',
        body: 'The far-left vertical modifier strip (View, Pre Fade / Assign / CH to All Mix, Copy / Paste / Reset) cuts soundcheck time in half when paired with strip keys. Build muscle memory on these combos before Sunday morning:',
        menuPath: ['Processing', 'Copy / Paste / Reset / Assign'],
        steps: [
          {
            title: 'Copy + Sel excludes Preamp by design',
            detail: 'Hold Copy + Sel on a dialed BGV, then Paste + Sel onto BGV 2 to transfer EQ/Gate/Comp instantly — Preamp (Gain, Pad, +48V) is already excluded by design on the SQ-5.',
          },
          {
            title: 'Copy a single block via its physical In key',
            detail: 'There is no physical PEQ button on SQ-5: hold Copy + EQ In, Gate In, or HPF In (or tap the block on screen), then hold Paste + target Sel.',
          },
          {
            title: 'Reset one parameter & audit routing fast',
            detail: 'Hold Reset and tap any screen control or band key to zero it. Hold Assign while LR/DCA/Group is active to toggle membership via green Sel LEDs (see Lesson 6).',
          },
        ],
        sundayNote:
          'Press LR (White/Cyan) the moment you finish any Aux or FX adjustment — see Lesson 3 for the full 3-Second Panic Reset.',
      },
    ],
    quiz: [
      {
        id: 'sq5-sl-q1',
        prompt:
          'You want Pastor Headset reachable on Strip 1 of Layer A AND Strip 1 of Layer C while riding DCAs. Can the SQ-5 assign one input to two layers?',
        options: [
          'Only if you double-patch the SLink socket onto two separate input channels',
          'Only after linking the Pastor strip into a dedicated Mono Audio Group',
          'Yes — Strip Assign lets you place any channel on multiple layers',
          'No — each input channel can exist on only one physical fader slot per Show',
        ],
        correctIndex: 2,
        explanation:
          'Strip Assign is completely flexible: the same input channel, DCA, or FX Return can appear on multiple layers for fast access.',
      },
      {
        id: 'sq5-sl-q2',
        prompt:
          'Which physical split between the upper-left and upper-right channel control banks on the SQ-5 is accurate?',
        options: [
          'Upper-left holds 4-band PEQ and GEQ; upper-right holds Preamp and Gate',
          'Upper-left holds FX Sends 1–4; upper-right holds Gain, Pad, and +48V',
          'Both upper banks mirror the same encoders to serve dual operators at once',
          'Upper-left holds Preamp/HPF/Gate/Comp/Pan; upper-right holds EQ & GEQ Flip',
        ],
        correctIndex: 3,
        explanation:
          'Upper-left covers Preamp (Gain + Pk), HPF, Gate, Comp, Library, Insert Active, and Pan (no EQ there). EQ (Width, Freq, Gain, In, HF/HM/LM/LF) and GEQ Fader Flip live on the upper-right bank.',
      },
      {
        id: 'sq5-sl-q3',
        prompt:
          'You want to copy ONLY the EQ curve from BGV 1 onto a guest vocal mic without overwriting Gain or +48V. Which SQ-5 button behavior is accurate?',
        options: [
          'Hold physical Copy + PEQ button, since Preamp copies unless locked in Setup',
          'Hold Copy + EQ In (no physical PEQ key), and Copy + Sel excludes Preamp',
          'Hold Reset + EQ In first, then press Paste + Sel while holding amber PAFL',
          'Hold Copy + Sel only after manually turning off Preamp inside Scenes > Safes',
        ],
        correctIndex: 1,
        explanation:
          'SQ-5 has no physical PEQ button — hold Copy + the block\'s physical In key (EQ In, Gate In, or HPF In) or tap the block on screen, then Paste + target Sel. Copy + Sel already excludes Preamp (Gain/Pad/+48V) by design.',
      },
      {
        id: 'sq5-sl-q4',
        prompt:
          'How do you reset a single PEQ band back to flat 0 dB quickly without opening Utility or recalling a Scene?',
        options: [
          'Hold physical Reset and tap the parameter or band key to zero it',
          'Hold physical Copy while pressing the Mix Select LR key twice',
          'Press amber PAFL and red Mute together on that selected channel',
          'Hold the Touch & Turn encoder down for three full seconds',
        ],
        correctIndex: 0,
        explanation:
          'Holding the physical Reset modifier key while tapping any on-screen parameter or band select key resets just that control cleanly to its default.',
      },
    ],
  },

  // ============================================================================
  // LESSON 6: 96kHz XCVI Signal Flow & Tap-Point Architecture
  // ============================================================================
  {
    id: 'sq5-signal-flow',
    track: 'sq5',
    order: 6,
    level: 'Foundations',
    title: '96kHz XCVI Signal Flow & Tap-Point Architecture',
    shortTitle: 'Signal Flow',
    subtitle:
      'Trace every sample through the 96kHz FPGA core (<0.7ms latency) and master official SQ-5 Aux and Global Direct Out tap points so FOH moves never sabotage IEMs or streams.',
    estimatedMinutes: 13,
    tags: ['Signal Flow', '96kHz', 'XCVI', 'Tap Points', 'Latency'],
    personas: ['beginner', 'experienced'],
    diagram: 'signal-flow',
    diagramTip:
      'Click each block left-to-right from Input Socket to Output Patch—focusing on Preamp, 4-Band PEQ, Compressor, and Fader & Pan—to trace where Pre- and Post-Fader taps branch off.',
    learningObjectives: [
      'Trace channel processing order: Preamp (Pad, 48V, Gain, Polarity, Trim) → HPF (20 Hz–2 kHz) → Gate → Insert → PEQ → Compressor → Channel Delay → AMM → Fader & Mute.',
      'Explain why sub-0.7ms XCVI FPGA processing prevents comb-filtering in IEMs and parallel groups.',
      'Select official SQ-5 Aux Send tap points (Post-Preamp, Post-EQ, Post-Comp, Post-Delay) vs. Global Direct Out options.',
      'Prevent double-bussing when routing channels through stereo Audio Groups.',
    ],
    relatedMissionId: 'lab-gain-stage-hpf',
    sections: [
      {
        heading: 'Inside the 96kHz XCVI FPGA Core (<0.7ms Latency)',
        body: 'Legacy 48kHz digital mixers often run 2.0–3.5ms latency with uneven bus alignment. The SQ-5 runs Allen & Heath\'s 96kHz XCVI FPGA engine (96-bit accumulator) with under 0.7ms analog-in to analog-out latency and phase-coherent summing across parallel buses — meaning a dry vocal blended with a compressed Vocal Group stays aligned to the exact sample with zero comb-filtering.',
        menuPath: ['Processing', 'Channel Overview'],
        bulletPoints: [
          '48 full-processing input channels running natively at 96kHz.',
          'Sub-0.7ms latency keeps vocalists\' bone-conducted voice tight in IEMs (comb-filtering grows noticeable above ~2–3ms).',
          'Phase-coherent summing across parallel Audio Groups for natural punch.',
          'High-precision sample rate conversion on SLink when running 48kHz dSNAKE stageboxes (like our AR2412 or AB168).',
        ],
        sq5Tip:
          'If a singer says their voice sounds robotic or hollow in IEMs, check for an accidental external insert or double-routed Matrix — not the SQ-5\'s <0.7ms core.',
      },
      {
        heading: 'Exact Channel Strip Processing Order',
        body: 'Audio flows strictly left-to-right: Preamp (switchable -20 dB Pad, +48V, analog Gain [Local 0..+60 dB, AR2412/DX168 +5..+60 dB], Polarity, Digital Trim [-24..+24 dB on USB/digital-patched channels, replacing analog Gain/+48V]) → HPF → Gate → Insert → 4-Band PEQ → Compressor → Channel Delay → AMM → Fader & Mute → Buses. Fixing problems upstream keeps every downstream processor accurate.',
        menuPath: ['Processing', 'Preamp / Gate / PEQ / Comp'],
        steps: [
          {
            title: 'Stage 1: Preamp Gain, -20 dB Pad & Polarity',
            detail:
              'Analog gain occurs ahead of digital DSP. Aim for healthy green-to-amber Chromatic LED peaks (0 dB on SQ-5 meters = -18 dBFS headroom). Engage the switchable -20 dB Pad on Processing > Preamp for hot line outputs or close-miked drums.',
          },
          {
            title: 'Stage 2: High-Pass Filter (20 Hz – 2 kHz, 12 / 18 / 24 dB/oct)',
            detail:
              'HPF sits right after the Preamp and BEFORE the Gate and Compressor, with selectable 12, 18, or 24 dB/oct Butterworth slopes. Cutting vocals at 100–120 Hz stops rumble and plosives from falsely triggering dynamics.',
          },
          {
            title: 'Stage 3: Gate → Insert → PEQ → Compressor',
            detail:
              'PEQ normally feeds the Compressor so cutting 250 Hz mud keeps the compressor from clamping down unnecessarily. (SQ-5 also allows flipping PEQ/Comp order.)',
          },
          {
            title: 'Stage 4: Channel Delay (up to 341 ms) → AMM → Fader & Mute → Mix Buses',
            detail:
              'Delay aligns microphones acoustically, then optional D-Classic AMM (mono speaking channels only, post-delay / pre-fader) applies gain-sharing right before Fader & Mute feed Post-Fader sends and Main LR. (Output delays run up to 682 ms.)',
          },
        ],
        commonMistake:
          'Boosting Preamp Gain +10 dB mid-service for a soft singer — slamming every IEM mix, Gate, and Compressor at once instead of simply riding the Fader.',
      },
      {
        heading: 'Official Aux Send & Global Direct Out Tap Points',
        body: 'Two details trip up even experienced SQ-5 operators: (1) Aux Send tap points offer FOUR choices — Post-Preamp, Post-EQ, Post-Comp, and Post-Delay (there is NO Post-HPF on Aux sends, and no "Post-All" label). (2) Direct Out tap point (under Routing > Dir Out) is GLOBAL across ALL input channels (6 choices: Post-Preamp, Post-HPF, Post-Gate, Post-EQ, Post-Comp, and Post Delay / AMM — NOT per-channel!).',
        menuPath: ['Routing', 'Aux Mix Select', 'Channel Source'],
        specTable: {
          headers: ['Destination', 'Official Tap Options', 'Church Standard', 'Why It Matters'],
          rows: [
            ['Aux Sends (IEMs, Wedges, Stream)', 'Post-Preamp, Post-EQ, Post-Comp, Post-Delay', 'IEMs: Post-EQ (Pre-Fader)\nStream / FX: Post-Delay (Post-Fader)', 'No Post-HPF option on Aux; musicians get clean EQ without FOH comp pumping.'],
            ['Direct Outs (Routing > Dir Out, GLOBAL)', 'Post-Preamp, Post-HPF, Post-Gate, Post-EQ, Post-Comp, Post Delay / AMM', 'Post-Preamp (Follow Fader/Mute OFF)', 'Setting applies to all 48 inputs globally — ideal for VSC and our 8 × ME-500 + 3 × ME-1 feeds.'],
          ],
        },
        steps: [
          {
            title: 'Set Aux Channel Source and Pre/Post Fader',
            detail:
              'Press an Aux Mix Select key (blue), open Routing > Channel Source, pick Post-EQ (Pre-Fader) for IEMs/wedges or Post-Delay (Post-Fader) for Livestream/FX.',
          },
          {
            title: 'Remember Routing > Dir Out Source is Global',
            detail:
              'Open Routing > Dir Out on any input and set the global tap (usually Post-Preamp or Post-HPF; final tap is Post Delay / AMM) knowing every channel shares that single tap point.',
          },
        ],
        sq5Tip:
          'If you need HPF stripped on a musician\'s ME-1 feed without changing FOH EQ, switch Global Direct Out Source to Post-HPF (accepting it affects all Direct Outs globally). For Aux IEMs, Post-EQ Pre-Fader is the sweet spot.',
      },
      {
        heading: 'Bus & Matrix Routing Rules (Stop Double-Bussing)',
        inlineVisual: 'aux-fed-subs',
        body: 'Assigning a vocal channel to a Vocal Audio Group while leaving it assigned directly to Main LR sends the voice to LR TWICE (+6 dB louder, partially bypassing your Group compressor!). Check assignments using the physical blue Assign key on the far-left vertical modifier strip.',
        menuPath: ['Routing', 'Assign / Mix Routing'],
        steps: [
          {
            title: 'Choose Direct-to-LR OR Group-to-LR',
            detail:
              'For serial bus compression, assign Vocals to Group 1, unassign Vocals from Main LR, and verify Group 1 itself IS assigned to Main LR.',
          },
          {
            title: 'Hold Assign (far-left vertical modifier strip)',
            detail:
              'With LR (White/Cyan) selected, hold Assign: every strip\'s green Sel LED lights up if routed to LR. Tap Sel to toggle routing instantaneously.',
          },
          {
            title: 'Feed Matrices from buses only',
            detail:
              'Matrices sum LR, Groups, or Auxes — never raw individual input channels. Use Matrix 1 (PA) and Matrix 2 (Lobby) fed from Main LR.',
          },
          {
            title: 'Aux-Fed Subs & Mono vs. Stereo PA',
            detail:
              'Running subwoofers from a Post-Fader Mono Aux lets you send only Kick, Bass, Keys low-end, and Media — keeping voices, podium bumps, and overheads off the subs for tighter clarity (keep the Sub Aux at 0 dB and roll off crossover cleanly). In wide or asymmetric sanctuaries, summing Main LR to Mono (via a Mono Matrix) eliminates off-axis panning holes so both sides hear the full band equally.',
          },
        ],
        sundayNote:
          'If pulling down a Vocal Group fader leaves vocals leaking into the room, hold Assign on LR — green Sel LEDs instantly expose any channel still double-assigned.',
      },
    ],
    quiz: [
      {
        id: 'sq5-sf-q1',
        prompt:
          'How does the SQ-5\'s HPF slope and frequency range compare to older basic filters?',
        options: [
          'Fixed 12 dB/oct Butterworth covering 20 Hz to 400 Hz on inputs only',
          'Selectable 6 or 12 dB/oct covering 40 Hz to 1 kHz on mono channels',
          'Fixed 18 dB/oct covering 20 Hz to 800 Hz with phase invert linked',
          'Selectable 12, 18, or 24 dB/oct Butterworth covering 20 Hz to 2 kHz',
        ],
        correctIndex: 3,
        explanation:
          'The SQ-5 input HPF spans 20 Hz – 2 kHz with selectable 12, 18, or 24 dB/oct Butterworth slopes for precise rumble and stage-bleed control.',
      },
      {
        id: 'sq5-sf-q2',
        prompt:
          'Which set correctly lists the official SQ-5 Aux Send Channel Source tap points?',
        options: [
          'Post-Preamp, Post-EQ, Post-Comp, Post-Delay (no Post-HPF on Aux)',
          'Post-Preamp, Post-HPF, Post-Gate, Post-EQ, Post-Comp, Post-Delay',
          'Pre-Preamp, Post-HPF, Post-PEQ, Post-All (with global lock per bank)',
          'Post-HPF, Post-EQ, Post-Fader, Post-Delay (no Post-Preamp on Aux)',
        ],
        correctIndex: 0,
        explanation:
          'Aux sends offer Post-Preamp, Post-EQ, Post-Comp, and Post-Delay — there is no Post-HPF option on Aux sends (Post-HPF, Post-Gate, and final Post Delay / AMM exist under Routing > Dir Out).',
      },
      {
        id: 'sq5-sf-q3',
        prompt:
          'You change Direct Out Source on Channel 1 from Post-Preamp to Post-HPF for a kick mic recording. What happens to Channels 2–48?',
        options: [
          'Channels 2–48 remain Post-Preamp until changed individually per strip',
          'All input channels switch to Post-HPF because Direct Out tap is global',
          'Only odd-numbered stereo-paired channels switch to match Channel 1',
          'Nothing changes until Follow Fader is disabled on Utility > AMM',
        ],
        correctIndex: 1,
        explanation:
          'On the SQ-5, the Direct Out tap point under Routing > Dir Out (Post-Preamp, Post-HPF, Post-Gate, Post-EQ, Post-Comp, Post Delay / AMM) is global across all input channels.',
      },
      {
        id: 'sq5-sf-q4',
        prompt:
          'You pull a Vocal Audio Group fader to -∞ yet vocals stay audible in the PA. Which quick check exposes the cause?',
        options: [
          'Check Setup > Audio > Audio Sync for an external sample-rate conflict',
          'Hold Assign (far-left vertical modifier strip) on LR to spot lit green Sel LEDs',
          'Open Utility > AMM and verify Follow Fader is turned OFF on vocals',
          'Check I/O > Tie Lines to see if vocals bypass the channel fader block',
        ],
        correctIndex: 1,
        explanation:
          'Double-bussing leaves vocals routed directly to Main LR in addition to the Group. Holding Assign with LR selected lights the green Sel LED on any still-assigned channel.',
      },
    ],
  },

  // ============================================================================
  // LESSON 7: I/O Matrix Patching, SLink Stageboxes & Tie Lines
  // ============================================================================
  {
    id: 'sq5-io-slink',
    track: 'sq5',
    order: 7,
    level: 'Core Operator',
    title: 'I/O Matrix Patching, SLink Stageboxes & Tie Lines',
    shortTitle: 'I/O & SLink',
    subtitle:
      'Master decoupled 1×1 patching, SLink 128×128 protocol ceilings, DX168 + ME-1 warnings, EtherCON hygiene, Tie Lines (including post-ADC preamp behavior), and double-patching.',
    estimatedMinutes: 14,
    tags: ['I/O Matrix', 'SLink', 'DX168', 'AR2412', 'Tie Lines', 'Double Patch'],
    personas: ['experienced'],
    diagram: 'slink-topology',
    diagramTip:
      'Click between stagebox setups (our AR2412 at 48 kHz dSNAKE vs. DX168 at 96 kHz DX) to compare sample rates, EtherCON STP cabling, and why only AR/AB boxes include an ME Monitor port.',
    learningObjectives: [
      'Patch any physical socket (Local 16 in / 14 out, SLink, USB, I/O Port) 1×1 to any channel or bus.',
      'Compare SLink protocol ceilings: gigaACE 128×128, DX 32×32/port (64×32 via DX Hub), dSNAKE 40×40 (48kHz), and GX 48×16.',
      'Prevent DX168 + ME-1/ME-500 topology mistakes and maintain shielded STP EtherCON runs.',
      'Use Tie Lines cleanly (post-ADC Gain/Pad/+48V), open the I/O Socket Control pop-up for unpatched sockets, and protect them via the Tie Line Only Preamps recall filter.',
    ],
    relatedMissionId: 'lab-day1-io-patching',
    sections: [
      {
        heading: 'Decoupled 1×1 I/O Patching & Local Output Count',
        body: 'The SQ-5 decouples physical sockets from channel strips (no blocks-of-8 limits). The rear panel carries 16 Local XLR inputs plus 14 Local outputs: 12 XLR outputs (11–12 default to Main LR; note our simulator rig patches SLink Out 7–8 to a stagebox amp rack) and 2 balanced 1/4" TRS outputs labeled A and B (freely assignable line outs, not dedicated Aux outs). Any Local, SLink, I/O Port, or USB socket patches 1-to-1 inside the I/O crosspoint grid.',
        menuPath: ['I/O', 'Inputs', 'Input Channel', 'SLink'],
        steps: [
          {
            title: 'Swipe diagonally to patch 1-to-1',
            detail: 'Open I/O > Inputs > Input Channel, pick your tab (Local, SLink, I/O Port, USB), and drag diagonally across 1–16 to patch in one gesture.',
          },
          {
            title: 'Patch outputs & protect your Sunday rig',
            detail: 'In Outputs > Mix Out, patch Main LR (factory default Local XLR 11–12, or SLink Out 7–8 on stagebox amp racks) and Auxes/matrices. Save "01_Sunday_Live" (Local 1, 2, 15 + SLink 1–9) via the physical Library key so you never overwrite Local mics with SLink.',
          },
        ],
      },
      {
        heading: 'SLink 128×128 Protocols & Cabling Ceilings',
        body: 'Our church runs an Allen & Heath AR2412 stagebox (24 XLR in, 12 XLR out, 48 kHz dSNAKE with automatic sample-rate conversion to the SQ-5\'s 96 kHz core) and a dedicated Monitor port feeding our 8 × ME-500 and 3 × ME-1 mixers. Built-in SLink auto-detects ONE protocol at a time — you cannot mix 96 kHz DX and 48 kHz dSNAKE on one cable. Add an optional I/O Port card for a second protocol: M-SQ-SLINK is 128×128, while Dante, Waves V3, and MADI cards are 64×64. Note: unlike our AR2412, a DX168 has NO ME Monitor port (see Lesson 9 for ME-1/ME-500 topologies). Always use shielded STP Cat5e/Cat6 with locking metal EtherCON shells (<100 m max, <80 m for stranded cable) to drain stage ESD static.',
        menuPath: ['I/O', 'Inputs', 'Input Channel', 'SLink'],
        specTable: {
          headers: ['Protocol / Box', 'Rate & Ceiling', 'I/O & Cascading', 'ME-1 / ME-500 Compatible?'],
          rows: [
            ['gigaACE (SQ-to-SQ)', '96kHz — 128×128', 'Console-to-console digital split', 'Via 2nd SLink card or GX/AR port'],
            ['DX168 (DX)', '96kHz — 32×32/port (64×32 via DX Hub)', '16×8; cascade 2× DX168 (4× via DX Hub)', 'NO ME port! Needs AR/AB, GX4816, or 2nd SLink'],
            ['GX4816 (GX)', '96kHz — 48×16', '48×16 single-cable + 2× DX ports', 'YES — DX2 socket supports ME mode'],
            ['AR2412 / AB168 (dSNAKE) — Our Rig: AR2412', '48kHz — 40×40 (SRC to 96kHz)', 'AR 24×12 (+AB/AR84); AB 16×8 (+AR84)', 'YES — dedicated Monitor / ME port'],
          ],
        },
        commonMistake:
          'Buying a DX168 assuming ME-1 personal mixers plug into Port B, or running unshielded office UTP patch cords across carpeted stages.',
      },
      {
        heading: 'Tie Lines, Socket Control & Tie Line Only Preamps',
        body: 'Tie Lines patch physical inputs straight to physical outputs without consuming mixer channels (e.g., SLink 1–32 to I/O Port 1–32 for a broadcast desk). Because Tie Lines sit POST-ADC, analog Gain, -20 dB Pad, and +48V DO affect Tie Lines (only EQ, Gate, Comp, Delay, AMM, Fader, and Mute are bypassed).\n\nImportant distinction: "Tie Line Only Preamps" is a Scene Global/Recall Filter category protecting tie-line-only sockets from scene recalls — it is NOT an adjustment screen. To adjust Gain, Pad, or +48V on unpatched sockets, tap the socket header inside I/O to open the Socket Control pop-up.',
        menuPath: ['I/O', 'Tie Lines'],
        steps: [
          {
            title: 'Patch direct splits in I/O > Tie Lines',
            detail: 'Tap crosspoints connecting SLink In 1–32 to I/O Port Out 1–32 (or USB Out 1–32).',
          },
          {
            title: 'Use Socket Control + Global/Recall Filter',
            detail: 'Tap any unpatched socket header in I/O to open Socket Control for Gain/Pad/+48V, then block "Tie Line Only Preamps" inside Scenes > Global Filter so recalls never jump shared stagebox preamps.',
          },
        ],
        sq5Tip:
          'On Dual-SQ rigs (FOH + Broadcast), FOH Gain/Pad/+48V changes travel straight down post-ADC Tie Lines — keep Broadcast on Digital Trim only (see Lesson 17).',
      },
      {
        heading: 'Double-Patching a Mic (FOH vs. Broadcast Split)',
        body: 'Patching one socket to two strips (e.g., SLink 1 → Ch 1 "PASTOR FOH" and Ch 33 "PASTOR STRM") lets each destination run independent EQ and compression. Unassign Ch 33 from Main LR, unassign Ch 1 from the Stream Aux, and link both mutes inside a DCA or Mute Group.',
        menuPath: ['I/O', 'Inputs', 'Input Channel', 'SLink'],
        steps: [
          {
            title: 'Lock shared analog Gain; ride Digital Trim',
            detail: 'Set analog Gain, Pad, and +48V once at soundcheck. Afterward, adjust Ch 33 via Digital Trim (-24..+24 dB) or fader without touching shared analog Gain.',
          },
          {
            title: 'Link mutes for safety',
            detail: 'Assign both channels to the same DCA or Mute Group so one tap silences both sanctuary and livestream.',
          },
        ],
      },
    ],
    quiz: [
      {
        id: 'sq5-io-q1',
        prompt:
          'Which SLink protocol ceiling and ME-1/ME-500 compatibility rule is accurate on the SQ-5?',
        options: [
          'dSNAKE runs 128×128 at 96kHz and cascades directly into DX168 boxes',
          'DX168 has no ME Monitor port and needs AR/AB, GX4816, or 2nd SLink',
          'DX runs 48×16 per port directly and drives ME-1 units from Port B',
          'GX4816 supports 32×32 at 48kHz only and lacks any DX expansion port',
        ],
        correctIndex: 1,
        explanation:
          'DX168 uses 96kHz DX (32×32/port, 64×32 via DX Hub) and has NO ME Monitor port. ME-1/ME-500 requires AR2412/AB168 Monitor port, GX4816 DX2/ME port, or a second SLink card.',
      },
      {
        id: 'sq5-io-q2',
        prompt:
          'You feed a second SQ-5 in the broadcast room via I/O > Tie Lines (SLink 1–32 to I/O Port 1–32). If FOH turns up Preamp Gain or flips -20 dB Pad on Ch 1, what happens to the Broadcast Tie Line?',
        options: [
          'Broadcast receives the exact Gain, Pad, and +48V change (post-ADC)',
          'Nothing changes because Tie Lines tap strictly before the analog preamp',
          'Only +48V phantom power transfers; Gain and Pad stay independent',
          'Broadcast receives FOH PEQ and Gate changes along with the Gain jump',
        ],
        correctIndex: 0,
        explanation:
          'Tie Lines are post-ADC digital splits: EQ, Gate, Comp, Delay, AMM, Fader, and Mute are bypassed, but analog Gain, -20 dB Pad, and +48V DO affect Tie Lines. Use the Socket Control pop-up in I/O to adjust unpatched sockets, and lock "Tie Line Only Preamps" in Scenes > Global/Recall Filter.',
      },
      {
        id: 'sq5-io-q3',
        prompt:
          'How many Local analog outputs are built into the rear panel of the SQ-5?',
        options: [
          '8 XLR outputs plus 4 balanced 1/4" TRS line outs (12 total)',
          '16 XLR outputs mirroring the 16 input jacks (16 total)',
          '12 XLR outputs plus 4 RCA stereo consumer outputs (16 total)',
          '12 XLR (11–12 default LR) + 2× 1/4" TRS A/B (14 total)',
        ],
        correctIndex: 3,
        explanation:
          'The SQ-5 rear panel includes 12 XLR outputs (11–12 default to Main LR; note our simulator rig patches SLink Out 7–8 to a stagebox amp rack) plus 2 balanced 1/4" TRS line outputs labeled A and B (freely assignable, 14 local outputs total).',
      },
      {
        id: 'sq5-io-q4',
        prompt:
          'Why should stagebox runs use shielded STP Cat5e/Cat6 with EtherCON shells rather than unshielded office UTP patch cable?',
        options: [
          'Unshielded UTP cables cannot transmit 48kHz dSNAKE audio protocols',
          'Unshielded UTP cables drop channel count from 48 down to 16 channels',
          'Shielding drains stage ESD static and blocks RF that cause dropouts',
          'Office RJ45 connectors physically fail to latch into an SLink port',
        ],
        correctIndex: 2,
        explanation:
          'Static discharge on carpeted church stages can knock out unshielded UTP links. Shielded STP cable with metal EtherCON shells keeps the ground path continuous and locked.',
      },
    ],
  },

  // ============================================================================
  // LESSON 8: Mixes, Audio Groups, DCAs, Mute Groups & SoftKeys
  // ============================================================================
  {
    id: 'sq5-mixes-dcas',
    track: 'sq5',
    order: 8,
    level: 'Core Operator',
    title: 'Mixes, Audio Groups, DCAs, Mute Groups & SoftKeys',
    shortTitle: 'Groups, DCAs & Keys',
    subtitle:
      'Separate Audio Groups from DCAs, deploy the canonical 5-DCA / 4-Mute-Group / 8-SoftKey layout matching the SQ-5 Simulator, and read short vs. long Mute LED flashes.',
    estimatedMinutes: 13,
    tags: ['DCAs', 'Audio Groups', 'Mute Groups', 'SoftKeys', 'Soft Controls'],
    personas: ['beginner', 'experienced'],
    diagram: 'bus-dca-map',
    diagramTip:
      'Click between Auxes, Audio Groups, Matrices, DCAs, and Mute Groups to compare which buses actually sum audio (needing LR unassign on Groups) versus remote level and mute control.',
    learningObjectives: [
      'Distinguish Audio Groups (audio summing + bus DSP) from DCAs (zero audio passing, remote fader control).',
      'Assign the canonical DCAs 1–5 (Vocals, Band, Drums, Speaking, Media) out of the SQ-5\'s 8 DCAs.',
      'Configure Mute Groups 1–4 (Rhythm [no Keys!], Vocals, Drums, Media — keeping Pastor, Handheld & Keys prayer pad safe!) and read short vs. long red Mute flashes.',
      'Program all 8 SoftKeys under Setup > Surface > Soft Controls (SoftKeys tab).',
    ],
    relatedMissionId: 'lab-dca-mutegroup-softkey',
    sections: [
      {
        heading: 'Audio Groups vs. DCAs: Summing vs. Remote Control',
        body: 'An Audio Group actually sums audio into one stereo bus so you can insert bus EQ, bus glue compression, or route to a Matrix (consuming 1 of your 12 flexible Mix buses). A DCA (Digitally Controlled Amplifier) passes ZERO audio — it mathematically scales its members\' fader levels, automatically scaling Post-Fader FX and Livestream sends proportionally! The real SQ-5 includes 8 DCAs and 8 Mute Groups free of bus cost.',
        menuPath: ['Setup', 'Mixer Config', 'Bus Config'],
        specTable: {
          headers: ['Feature', 'Audio Group (from Mix 1–12)', 'DCA (DCA 1–8)'],
          rows: [
            ['Sums Audio?', 'YES — stereo summing bus', 'NO — remote control fader only'],
            ['Bus EQ / Comp?', 'YES (e.g., Drum glue comp, Vocal de-ess)', 'NO — zero processing strip'],
            ['Tracks Post-Fader FX / Stream?', 'NO (unless FX/Stream is fed from the Group)', 'YES — scales every member\'s Post-Fader send'],
            ['Uses 1 of 12 Mix Buses?', 'YES (trades off against Aux count)', 'NO — 8 DCAs always available'],
          ],
        },
        sq5Tip:
          'Groups = sonic processing (glue compression). DCAs = live performance rides (pulling the whole band down smoothly when prayer starts).',
      },
      {
        heading: 'Canonical 5-DCA Sunday Layout (Matches SQ-5 Simulator)',
        body: 'Park all DCAs at 0 dB (Unity) during soundcheck, then ride sections dynamically with one hand during worship. The real SQ-5 provides 8 DCAs; our church standard populates DCAs 1–5 and leaves 6–8 free for Choir, Strings, or FX Returns.',
        menuPath: ['Routing', 'DCA Assign (hold Assign key on far-left vertical strip)'],
        specTable: {
          headers: ['DCA #', 'Canonical Name', 'Scribble Color', 'Typical Members'],
          rows: [
            ['DCA 1', 'Vocals', 'Amber', 'Lead Vocal (ch3), BGV 1 (ch4) & additional singers'],
            ['DCA 2', 'Band', 'Emerald / Green', 'Acoustic DI (ch5), Keys (ch6), Electric (ch7), Bass (ch8)'],
            ['DCA 3', 'Drums', 'Rose / Red', 'Kick (ch9), Snare (ch10), Overheads (ch11) & toms'],
            ['DCA 4', 'Speaking', 'Cyan', 'Pastor Headset (ch1), Handheld Mic (ch2)'],
            ['DCA 5', 'Media', 'Slate / White', 'Media PC (ch12) & playback tracks'],
          ],
        },
        steps: [
          {
            title: 'Assign quickly with Assign + green Sel',
            detail: 'Select DCA 1 ("Vocals"), hold blue Assign on the far-left vertical modifier strip, and tap green Sel on each member channel.',
          },
          {
            title: 'Use DCA Spill for rapid deep dives',
            detail: 'Enable Spill on Sel so tapping DCA 3 spills just your drum mics onto the 16 faders; tap again to return.',
          },
        ],
      },
      {
        heading: 'Mute Groups 1–4 & Short vs. Long Red Flash',
        body: 'Mute Groups silence entire families instantly while preserving individual channel mutes underneath. In our canonical layout (matching the Simulator — the real SQ-5 has 8 Mute Groups), MG 1 = Rhythm (Acoustic ch5, Electric ch7, Bass ch8 — excluding Keys ch6 so the prayer pad stays live!), MG 2 = Vocals, MG 3 = Drums, and MG 4 = Media. Notice Pastor Headset (ch1), Handheld Mic (ch2), and Keys (ch6) are deliberately NOT inside MG 1–3 so muting the worship band never cuts off the pastor or prayer pad!\n\nWatch the red Mute LED flash pattern to diagnose locked channels instantly:\n• Solid red: Muted individually only.\n• SHORT flash: Muted by a Mute Group or DCA Mute ONLY (will unmute automatically when the group releases).\n• LONG flash: Muted individually AND by a Mute Group/DCA (stays muted even after the group releases).',
        menuPath: ['Routing', 'Mute Group Assign'],
        commonMistake:
          'Pressing a channel\'s individual Mute button repeatedly when it shows a short flash — releasing the active Mute Group (or DCA Mute) is what brings it back live.',
      },
      {
        heading: 'Programming All 8 SoftKeys (Setup > Surface > Soft Controls)',
        inlineVisual: 'talkback-routing',
        body: 'The SQ-5 has 8 physical SoftKeys with no built-in LCD labels (use neat console tape and a Sharpie): Soft 1–6 sit in an L-shape on the lower-left (under Dynamics: 1–3 vertical, 4–6 bottom row), and Soft 7–8 sit side-by-side on the lower-right (under GEQ Fader Flip) — NOT a 2×4 grid. Configure them inside Setup > Surface > Soft Controls (SoftKeys tab) using our exact canonical map below.',
        menuPath: ['Setup', 'Surface', 'Soft Controls'],
        specTable: {
          headers: ['SoftKey', 'Canonical Action', 'Mode', 'Sunday Purpose'],
          rows: [
            ['SK1', 'Tap Tempo', 'Momentary', 'Locks stereo delay BPM in 4 taps'],
            ['SK2', 'Rhythm Mute (MG1)', 'Latch', 'Silences Acoustic, Electric, and Bass — leaves Keys (ch6) live for prayer!'],
            ['SK3', 'Vox Mute (MG2)', 'Latch', 'Silences unused worship vocal mics'],
            ['SK4', 'Drums Mute (MG3)', 'Latch', 'Silences drum kit channels together'],
            ['SK5', 'Talkback', 'Momentary', 'Hold to talk to stage IEMs; auto-mutes on release'],
            ['SK6', 'SQ-Drive Rec', 'Latch', 'Starts/stops top USB-A backup recording'],
            ['SK7', 'Next Service Scene', 'Momentary', 'Simulator wraps 1 → 2 → 3 → 1 safely; native SQ-5 cannot skip Scene 4 — park VSC at Scene 99+ or use Companion'],
            ['SK8', 'Media Mute (MG4)', 'Latch', 'Silences Media PC / walk-in music cleanly'],
          ],
        },
        steps: [
          {
            title: 'Talkback Setup & Routing (Booth Mic → SK5)',
            detail: 'Patch a switched dynamic booth mic to a spare Local XLR (or rear Talk input), assign it via Setup > Audio > Talkback to IEM and floor-wedge Auxes ONLY (never Main LR, Groups, or Livestream!), and set SK5 to Momentary so releasing the key auto-mutes Talkback. Only use Latch mode briefly during closed rehearsals so you never accidentally broadcast booth chatter.',
          },
        ],
        sq5Tip:
          'Double-check Talkback routing before every rehearsal: confirm Main LR and Livestream Aux are OFF on Setup > Audio > Talkback.',
      },
    ],
    quiz: [
      {
        id: 'sq5-md-q1',
        prompt:
          'You need stereo glue compression across 7 drum mics while preserving independent drum rides. Which tool actually sums audio and hosts a compressor?',
        options: [
          'An Audio Group (using 1 of the 12 Mix buses) assigned to Main LR',
          'A DCA master (using 1 of the 8 DCAs) with its member strips unmuted',
          'A Mute Group configured in Latch mode under Setup > Surface > Soft Controls',
          'A SoftKey macro linking drum channel compressors to the Tap Tempo key',
        ],
        correctIndex: 0,
        explanation:
          'DCAs pass zero audio and carry no DSP strip. Only an Audio Group sums member channels into a bus where you can apply EQ and glue compression.',
      },
      {
        id: 'sq5-md-q2',
        prompt:
          'On an SQ-5 channel strip, what does a SHORT red Mute flash vs. a LONG red Mute flash tell you?',
        options: [
          'Short = muted by Scene safe; Long = muted by PAFL headphone solo',
          'Short = individually muted; Long = locked by Surface Lock permissions',
          'Short = group/DCA only; Long = individual AND group/DCA mute',
          'Short = preamp clip mute; Long = global Mute Group 1–8 engaged',
        ],
        correctIndex: 2,
        explanation:
          'SQ-5 distinguishes group-only mutes (short flash — releases with the group) from double-muted channels (long flash — stays muted after group release).',
      },
      {
        id: 'sq5-md-q3',
        prompt:
          'Which menu path opens SoftKey assignments, and what is mapped to SK8 in the canonical SQ-5 Simulator layout?',
        options: [
          'Setup > Surface > SoftKeys; SK8 = Emergency All-Mics Mute (MG3)',
          'Utility > General > Controls; SK8 = Next Scene Recall (Latch)',
          'Routing > SoftKey Matrix; SK8 = FX Mute (MG4, Momentary)',
          'Setup > Surface > Soft Controls; SK8 = Media Mute (MG4)',
        ],
        correctIndex: 3,
        explanation:
          'SoftKeys are configured in Setup > Surface > Soft Controls (SoftKeys tab). In our canonical layout, MG4 = Media Mute is mapped to SK8.',
      },
      {
        id: 'sq5-md-q4',
        prompt:
          'When you pull DCA 1 (Vocals) down by -10 dB, what happens to the singers\' Post-Fader Reverb and Livestream sends?',
        options: [
          'They stay at 0 dB, leaving wet reverb hanging in the sanctuary PA',
          'They drop proportionally by -10 dB with the scaled member faders',
          'Only Livestream drops; FX sends remain unaffected unless grouped',
          'Both sends mute abruptly once the DCA passes below -6 dB',
        ],
        correctIndex: 1,
        explanation:
          'Because a DCA scales each member channel\'s fader mathematically, all Post-Fader sends (FX and Broadcast Auxes) track the move automatically.',
      },
    ],
  },

  // ============================================================================
  // LESSON 9: In-Ear Monitors (IEMs), SQ4You & ME-1/ME-500 Systems
  // ============================================================================
  {
    id: 'sq5-iems-personal',
    track: 'sq5',
    order: 9,
    level: 'Core Operator',
    title: 'In-Ear Monitors (IEMs), SQ4You & ME-1/ME-500 Systems',
    shortTitle: 'IEMs & SQ4You',
    subtitle:
      'Build stereo IEM mixes via Sends-on-Faders, respect the 8-connection combined SQ-MixPad + SQ4You ceiling, and integrate ME-1/ME-500 safely without DX168 mistakes.',
    estimatedMinutes: 14,
    tags: ['IEMs', 'SQ4You', 'SQ-MixPad', 'ME-1', 'ME-500', 'Sends-on-Faders'],
    personas: ['beginner', 'experienced'],
    diagram: 'sends-on-faders',
    diagramTip:
      'Click Aux 1 (Blue · Singer IEMs) to see how Pre-Fader sends build an independent earpiece balance, then click back to LR to confirm the sanctuary faders stayed put.',
    learningObjectives: [
      'Set up Stereo vs. Mono IEM Auxes using Post-EQ (Pre-Fader) tap points.',
      'Run clean Sends-on-Faders adjustments and return to White/Cyan LR immediately.',
      'Lock down SQ4You permissions in Setup > Users while planning around the 8 TOTAL combined app connection limit.',
      'Feed ME-1/ME-500 personal mixers via Global Direct Outs while respecting DX168 port limitations.',
    ],
    relatedMissionId: 'lab-iem-sends-on-faders',
    sections: [
      {
        heading: 'Stereo vs. Mono IEM Auxes & Tap Points',
        body: 'Stereo IEMs reduce ear fatigue dramatically by panning instruments left and right around a centered vocal and click — musicians hear clearly at 6–10 dB lower volume. Set every IEM Aux to Pre-Fader and Channel Source = Post-EQ (recall: SQ-5 Aux options are Post-Preamp, Post-EQ, Post-Comp, Post-Delay — no Post-HPF on Aux).',
        menuPath: ['Routing', 'Aux Mix Select', 'Channel Source'],
        specTable: {
          headers: ['IEM Setup', 'Bus / Output Cost', 'Soundstage', 'Best Fit'],
          rows: [
            ['Stereo Aux IEM', '1 Stereo Aux + 2 outputs (L/R)', 'Wide panning, lower volume & fatigue', 'Up to 6–8 players directly on SQ-5'],
            ['Mono Aux IEM', '1 Mono Aux + 1 output', 'Stacked center, faster fatigue', 'Tight output budgets / floor wedges'],
            ['ME-1 / ME-500 (Our Rig: 8 × ME-500, 3 × ME-1)', '0 Auxes used (Direct Outs)', '16- or 40-ch stereo personal mix', '11 total via AR2412 Monitor port'],
          ],
        },
        commonMistake:
          'Leaving Click and Guide (e.g., optional Ch 13 beyond the 12-ch simulator core rig) assigned to Main LR — hold Assign (far-left vertical modifier strip) on LR and confirm its green Sel LED is OFF so the congregation never hears cues.',
      },
      {
        heading: 'Sends-on-Faders Workflow (Blue Aux → Mix → White/Cyan LR)',
        body: 'Follow a strict "Enter, Mix, Exit" habit whenever musicians ask for monitor tweaks during rehearsal.',
        menuPath: ['Mix Select (Aux 1–12)', 'Routing'],
        steps: [
          {
            title: 'Tap the blue Aux Mix Select key',
            detail: 'The key lights Blue and all 16 faders snap to show sends into that musician\'s ears.',
          },
          {
            title: 'Adjust levels & Aux Pan',
            detail: 'Move faders for levels; use Pan on screen (or Sel + Pan while Aux is selected) to spread stereo instruments without touching FOH pan.',
          },
          {
            title: 'Cue the Aux Master with amber PAFL',
            detail: 'Press amber PAFL on the Master strip while the Aux is selected to audition their exact mix in headphones.',
          },
          {
            title: 'Press White/Cyan LR immediately',
            detail: 'Never step away with a blue Aux key glowing.',
          },
        ],
        sq5Tip:
          'Copy a great starting vocal IEM mix fast: hold Copy + tap Aux 1 Mix Select, then hold Paste + tap Aux 2 Mix Select.',
      },
      {
        heading: 'SQ4You + SQ-MixPad: 8 TOTAL Combined App Limit',
        body: 'The SQ-5 allows 8 TOTAL simultaneous app connections combined across SQ-MixPad AND SQ4You — for example, 2 SQ-MixPad iPads + 6 SQ4You phones = 8 total (NOT 8 + 2 = 10!). Current firmware allows up to 3 SQ-MixPad instances within that 8-connection pool (older V1.4 docs cited 2). Lock every musician profile in Setup > Users to their single Aux mix only, and run a dedicated 5GHz booth router.',
        menuPath: ['Setup', 'Users'],
        steps: [
          {
            title: 'Count MixPad + SQ4You together against 8 max (max 3 MixPad)',
            detail: 'If FOH runs 2 SQ-MixPad iPads (or up to 3 on current firmware), only 6 (or 5) SQ4You slots remain for musicians.',
          },
          {
            title: 'Lock per-Aux permissions and PINs',
            detail: 'Disable Scene Recall, I/O Patch, and LR access on SQ4You users so nobody can accidentally mute another player or FOH.',
          },
          {
            title: 'Have phones use Airplane Mode + 5GHz Wi-Fi only',
            detail: 'Stops calls, texts, and cellular RF ticks on stands.',
          },
        ],
        sundayNote:
          'Our church bypasses the 8-app cap with 11 hardware personal mixers: 8 × ME-500 (16-ch knob-per-channel for band/vocals) + 3 × ME-1 (40-ch LCD for Worship Leader, MD, and Drummer).',
      },
      {
        heading: 'ME-1 / ME-500 Integration & DX168 Topology Warning',
        body: 'Our church runs 8 × ME-500 (16-ch knob-per-channel for most band and vocal positions) plus 3 × ME-1 (40-ch LCD with custom groups and talkback for Worship Leader, MD, and Drummer) — 11 total units fed from our AR2412\'s dedicated Monitor port (via an ME-U PoE hub or daisy-chain). They eliminate Wi-Fi limits and free all 12 Mix buses. IMPORTANT: Unlike our AR2412, a DX168 has NO ME Monitor port and cannot share one SLink cable directly with ME-1/ME-500; you need an AR2412/AB168 Monitor port, a GX4816 DX2/ME port, or a second SLink Option Card.',
        menuPath: ['I/O', 'Outputs', 'Direct Out', 'SLink'],
        steps: [
          {
            title: 'Set Global Direct Out Source in Routing > Dir Out',
            detail: 'Pick Post-Preamp or Post-HPF (tap is global across all inputs). Keep Follow Fader = OFF and Follow Mute = OFF so FOH moves never cut a musician\'s ears.',
          },
          {
            title: 'Patch Direct Outs (and stereo Groups for ME-500)',
            detail: 'Use a stereo Drum Group in one ME-500 slot to free individual slots for vocals, keys, guitars, and click.',
          },
        ],
        sq5Tip:
          'Channel scribble-strip names auto-sync over SLink/ME straight to ME-1 and ME-500 OLED screens.',
      },
    ],
    quiz: [
      {
        id: 'sq5-iem-q1',
        prompt:
          'Your church already runs 2 SQ-MixPad iPads during rehearsal. How many musicians can simultaneously connect with SQ4You?',
        options: [
          '8 SQ4You phones (apps are counted separately from MixPad)',
          '10 SQ4You phones if you connect over a dedicated 5GHz router',
          '6 SQ4You phones (8 TOTAL combined app connections max)',
          '4 SQ4You phones because each MixPad reserves 2 network slots',
        ],
        correctIndex: 2,
        explanation:
          'The SQ-5 limits combined app connections (SQ-MixPad + SQ4You together) to 8 TOTAL simultaneously: 2 SQ-MixPad + 6 SQ4You = 8 (current firmware allows up to 3 SQ-MixPad instances within that 8-app cap; older V1.4 docs cited 2).',
      },
      {
        id: 'sq5-iem-q2',
        prompt:
          'While a blue Stereo IEM Aux Mix Select key is lit, you turn the Pan knob on Electric Guitar hard left. What changes for the congregation?',
        options: [
          'Electric Guitar pans hard left in Main LR and drops 3 dB in the room',
          'Nothing changes in Main LR; only that singer\'s stereo IEM spread moves',
          'Both Main LR and every other Aux bus pan Electric Guitar hard left',
          'The Aux automatically collapses to mono unless Follow Fader is active',
        ],
        correctIndex: 1,
        explanation:
          'Adjusting Pan while a Stereo Aux Mix Select key is active controls only that Aux send\'s stereo image — helping musicians hear cleanly at 6–10 dB lower volume without altering FOH Main LR panning.',
      },
      {
        id: 'sq5-iem-q3',
        prompt:
          'When feeding ME-1/ME-500 mixers via Direct Outs, which Follow configuration isolates musicians from FOH fader rides and mutes?',
        options: [
          'Follow Fader = OFF and Follow Mute = OFF (Global Post-Preamp/HPF)',
          'Follow Fader = ON and Follow Mute = OFF (Global Post-EQ tap)',
          'Follow Fader = OFF and Follow Mute = ON (Global Post-Comp tap)',
          'Follow Fader = ON and Follow Mute = ON (Global Post-Delay tap)',
        ],
        correctIndex: 0,
        explanation:
          'With Follow Fader and Follow Mute turned OFF, musicians keep full uninterrupted control of every channel regardless of FOH moves or mutes.',
      },
      {
        id: 'sq5-iem-q4',
        prompt:
          'Which mistake causes Ch 13 (Click/Guide — optional spare channel beyond the 12-ch simulator core rig) to suddenly play over the sanctuary PA while feeding band IEM Auxes?',
        options: [
          'Patching Click into a Stereo Aux instead of a Mono Floor Wedge Aux',
          'Setting Aux Channel Source to Post-EQ instead of Post-Preamp',
          'Enabling amber PAFL on Aux 1 Master during worship rehearsal',
          'Leaving Ch 13 assigned to Main LR (green Sel lit under Assign + LR)',
        ],
        correctIndex: 3,
        explanation:
          'Input channels default to Main LR assigned. Hold Assign while LR is selected and tap Sel to turn Click/Guide (Ch 13) off in LR while Pre-Fader IEM sends keep feeding the band.',
      },
    ],
  },

  // ============================================================================
  // LESSON 10: RackExtra FX, Scenes, Global Filter, Recall Filter & Channel Safes
  // ============================================================================
  {
    id: 'sq5-fx-scenes-safes',
    track: 'sq5',
    order: 10,
    level: 'Core Operator',
    title: 'RackExtra FX, Scenes, Global Filter, Recall Filter & Channel Safes',
    shortTitle: 'FX, Scenes & Safes',
    subtitle:
      'Use 4 FX Send buses across 8 stereo FX engines and 8 dedicated stereo FX Returns, build a clean 4-Scene Sunday flow, and protect mixes with SQ-5\'s 3-tier Scene protection.',
    estimatedMinutes: 14,
    tags: ['RackExtra FX', '8 FX Returns', 'Scenes', 'Global Filter', 'Recall Filter', 'Channel Safes'],
    personas: ['beginner', 'experienced'],
    diagram: 'scene-protection',
    diagramTip:
      'Toggle through Global Filter, Recall Filter, and Channel Safes and trigger a sample Scene recall to see which parameters stay locked versus updating live.',
    learningObjectives: [
      'Explain the SQ-5 FX architecture: 4 FX Send buses (FX 1–4), 8 stereo RackExtra FX engines, and 8 dedicated stereo FX Returns.',
      'EQ reverb returns (200–300 Hz HPF + 6–8 kHz LPF) to keep vocals spacious without mud.',
      'Build a reliable 4-Scene Sunday workflow (Worship, Sermon, Prayer & Ministry, Virtual Soundcheck).',
      'Distinguish all 3 Scene protection tiers: Scenes > Global Filter, Scenes > Recall Filter, and Channel Safes.',
    ],
    relatedMissionId: 'lab-scene-safes',
    sections: [
      {
        heading: 'RackExtra FX Architecture: 4 Sends, 8 Engines & 8 Returns',
        audioDemo: 'reverb-predelay',
        body: 'The SQ-5 gives you 4 dedicated FX Send buses (FX 1–4), 8 stereo RackExtra FX engines, and 8 dedicated stereo FX Returns (FX 1–8 Returns)! Racks 5–8 have NO dedicated FX Send buses or surface keys — Racks 1–4 normally run Mix → Return reverbs and delays from the blue FX 1–4 keys (above LR, beside Phones), while Racks 5–8 typically run channel/group Inserts (like De-Esser or Dynamic EQ) or shared/Aux-fed Mix → Return effects.',
        menuPath: ['FX', 'Rack 1–8', 'Back Panel / Front Panel'],
        steps: [
          {
            title: 'Load 4 core church Mix → Return engines',
            detail:
              'Rack 1 = Vocal Plate (~1.8–2.0s decay, 25ms pre-delay); Rack 2 = Stereo Tap Delay (dotted-1/8th or 1/4); Rack 3 = Church Hall (~1.4–2.0s; reserve 3s+ for very dry/dead rooms or ambient pads only); Rack 4 = Drum/Snare Plate (~1.2s). Leave Racks 5–8 ready for Inserts or extra effects.',
          },
          {
            title: 'EQ FX Returns cleanly',
            detail:
              'On FX 1 Return PEQ, high-pass at 200–300 Hz and gently low-pass at 6–8 kHz so low mud and sharp "SSS" sibilance (5–8 kHz) stay out of the reverb tail.',
          },
          {
            title: 'Send vocals via blue FX 1–4 keys',
            detail:
              'Tap blue FX 1 (beside Phones, above LR), push singing vocals to -10..0 dB (keep Pastor/speaking mics at -∞!), then press LR immediately.',
          },
        ],
        sq5Tip:
          'Never turn up FX 1 Return inside the FX 1 Send mix — that forms a screaming internal feedback loop.',
      },
      {
        heading: 'Building a 4-Scene Sunday Sequence',
        body: 'The SQ-5 holds up to 300 Scenes per Show. Match our canonical 4-Scene layout: Scene 1 = Sunday Worship, Scene 2 = Sermon / Teaching (MG 1–3 ON: Rhythm, Vox, Drums — Keys stays available), Scene 3 = Prayer & Ministry (Pastor, Handheld & Keys live; MG 1–3 ON), Scene 4 = Virtual Soundcheck (Off-Service). The simulator\'s SK7 ("Next Service Scene") wraps 1 → 2 → 3 → 1 safely for practice — on real SQ-5 hardware, native SoftKeys cannot skip Scene 4 while looping 1–3 (hitting Next/Go on Scene 3 enters Scene 4 VSC!). Real churches park VSC at Scene 99+ or drive recalls from Bitfocus Companion.',
        menuPath: ['Scenes', 'Scene List'],
        specTable: {
          headers: ['Scene', 'Name', 'Typical Recall Action', 'Protected by Filters/Safes'],
          rows: [
            ['Scene 1', 'Sunday Worship', 'Band & Vox unmuted; Sunday Live patch (Local 1/2/15 + SLink 1–9); MG 1–4 OFF', 'Preamps, I/O Patch (if locked), Network, IEM Auxes'],
            ['Scene 2', 'Sermon / Teaching', 'MG 1–3 ON (Rhythm, Vox, Drums — Keys ch6 outside MG 1); Pastor live, HH muted', 'Preamps, EQs, Faders, Network, IEM Auxes'],
            ['Scene 3', 'Prayer & Ministry', 'Pastor, HH & Keys live; MG 1–3 ON (Rhythm, Vox, Drums muted)', 'Preamps, I/O Patch, Network, IEM Auxes'],
            ['Scene 4', 'Virtual Soundcheck (Off-Service)', 'Inputs 1–12 patched to USB 1–12 (Note: Setup > Audio > USB mode is global/Show-scoped, NOT recalled by Scenes!)', 'Network, Surface, SoftKeys (unless unlocked)'],
          ],
        },
        sundayNote:
          'Enable Setup > Surface > Surface Prefs > Confirm Scene Operations to guard touchscreen recalls (note direct SoftKey recalls bypass it), and restrict volunteer permissions in Setup > Users.',
      },
      {
        heading: 'SQ-5\'s 3 Separate Scene Protection Tiers (Not "Global Safes"!)',
        body: 'On the SQ-5, do NOT call protection "Global Safes" — there are THREE distinct protection features working together:\n1. Scenes > Global Filter: Blocks parameter categories (Preamp, Tie Line Only Preamps, I/O Patch, Network, Mix Config, Aux Sends) across ALL scenes in the Show.\n2. Scenes > Recall Filter: Blocks/allows parameter categories for ONE specific scene only (e.g., letting Scene 2 touch Mutes only).\n3. Channel Safes: Protects individual channels completely (e.g., putting Pastor Headset ch1 in Channel Safes so NO scene can ever mute, move, or re-EQ ch1!).',
        menuPath: ['Scenes', 'Global Filter'],
        specTable: {
          headers: ['Feature', 'Menu Path', 'Scope', 'Best Church Use'],
          rows: [
            ['Global Filter', 'Scenes > Global Filter', 'Parameter categories across ALL scenes', 'Lock Preamp Gain/48V/Pad, I/O Patch, Network, IEM Aux Sends'],
            ['Recall Filter', 'Scenes > Recall Filter', 'Parameter categories for ONE scene', 'Make Scene 2 "Sermon" change Mutes & AMM only'],
            ['Channel Safes', 'Scenes > Channel Safes (per-strip safe)', 'Selected individual channels across ALL scenes', 'Keep Pastor Headset (ch1) or Media PC (ch12) immune to recalls'],
          ],
        },
        commonMistake:
          'Forgetting to lock Aux Sends in Scenes > Global Filter — letting a pre-service scene recall wipe out 30 minutes of musicians\' SQ4You mixes.',
      },
      {
        heading: 'Testing Scene Transitions Before Doors Open',
        body: 'Never discover a missing filter on a live transition. Test all three layers in 60 seconds during rehearsal.',
        menuPath: ['Scenes', 'Recall Filter'],
        steps: [
          {
            title: 'Verify Global Filter locks Preamps, Network, and IEM Auxes',
            detail: 'Open Scenes > Global Filter and confirm Preamp, I/O Patch (when not intentionally toggling VSC!), Network, and Aux 1–8 Sends are filtered out.',
          },
          {
            title: 'Set Channel Safe on Pastor ch1 (optional)',
            detail: 'Enable Channel Safe on ch1 so even a bad scene cannot silence the Pastor mid-sentence.',
          },
          {
            title: 'Run a live dry-run tweak test',
            detail: 'Nudge a vocal fader and IEM send slightly, recall Scene 2, and confirm only intended mutes change.',
          },
        ],
      },
    ],
    quiz: [
      {
        id: 'sq5-fx-q1',
        prompt:
          'How many FX Send buses, stereo RackExtra FX engines, and dedicated stereo FX Returns are built into the SQ-5?',
        options: [
          '4 FX Send buses, 4 stereo FX engines, and 4 stereo FX Returns',
          '8 FX Send buses, 8 stereo FX engines, and 4 stereo FX Returns',
          '4 FX Send buses, 4 stereo FX engines, and 8 stereo FX Returns',
          '4 FX Send buses, 8 stereo FX engines, and 8 stereo FX Returns',
        ],
        correctIndex: 3,
        explanation:
          'The SQ-5 provides 4 FX Send buses (FX 1–4), 8 stereo RackExtra FX engines, and 8 dedicated stereo FX Returns (all 8 racks usable via Mix → Return or Inserts).',
      },
      {
        id: 'sq5-fx-q2',
        prompt:
          'Which statement accurately separates the SQ-5\'s three Scene protection features?',
        options: [
          'Global Filter = Show-wide categories; Recall Filter = one scene; Channel Safes = individual strips',
          'Global Safes = individual strips; Recall Filter = preamp gains; Channel Safes = one scene only',
          'Global Filter = one scene only; Recall Filter = Show-wide categories; Channel Safes = SoftKeys only',
          'Global Filter = Aux Sends only; Recall Filter = identically scoped; Channel Safes = I/O patches only',
        ],
        correctIndex: 0,
        explanation:
          'SQ-5 uses three distinct layers: Scenes > Global Filter (Show-wide categories), Scenes > Recall Filter (per-scene categories), and Channel Safes (individual channel immunity).',
      },
      {
        id: 'sq5-fx-q3',
        prompt:
          'During rehearsal, recalling Scene 1 wipes out every musician\'s SQ4You IEM mix. Where should you lock IEM Aux Sends permanently?',
        options: [
          'Inside Setup > Users by enabling Surface Lock on all Aux masters',
          'Inside Scenes > Global Filter so Aux Sends are blocked on all recalls',
          'Inside Scenes > Channel Safes by safe-locking only Lead Vocal ch3',
          'Inside Routing > Aux Source by switching IEMs from Post-EQ to Post-Comp',
        ],
        correctIndex: 1,
        explanation:
          'Blocking IEM Aux Sends inside Scenes > Global Filter protects musicians\' rehearsal mixes from being overwritten by any scene recall across the Show.',
      },
      {
        id: 'sq5-fx-q4',
        prompt:
          'What happens if you accidentally raise the FX 1 Return fader inside the blue FX 1 Send mix?',
        options: [
          'The reverb decay doubles smoothly with wider stereo separation',
          'The SQ-5 switches FX 1 automatically from Plate to Stereo Delay',
          'It creates a runaway digital feedback howl inside the FX engine',
          'FX 1 Return automatically mutes because self-routing is blocked',
        ],
        correctIndex: 2,
        explanation:
          'Sending an FX Return back into its own FX Send creates an immediate internal feedback loop. Always keep that send at -∞.',
      },
    ],
  },

  // ============================================================================
  // LESSON 11: Day-One Setup & Commissioning from Scratch
  // ============================================================================
  {
    id: 'sq5-commissioning',
    track: 'sq5',
    order: 11,
    level: 'Technical Deep Dive',
    title: 'Day-One Setup & Commissioning from Scratch',
    shortTitle: 'Day-One Setup',
    subtitle:
      'Lead-tech commissioning guide: update firmware via Utility > USB Utility > Firmware Update (V1.5+ SQ-Drive note), zero a base show, configure static IP Wi-Fi, note the lack of an RTC, and lock Bus Config.',
    estimatedMinutes: 14,
    tags: ['Commissioning', 'Firmware', 'Bus Config', 'Networking', 'Base Show'],
    personas: ['experienced'],
    diagram: 'power-commission-flow',
    diagramTip:
      'Toggle between the Morning Power-ON, Afternoon Power-OFF, and Day-1 Commissioning tabs to walk through safe power order, firmware setup, and clean show defaults.',
    learningObjectives: [
      'Update SQ-5 firmware via Utility > USB Utility > Firmware Update (remembering V1.5+ requires Setup > Audio > USB set to SQ-Drive first!).',
      'Explain why SQ-5 has NO internal Real-Time Clock (RTC) and how SQ-Drive timestamps sync only via SQ-MixPad.',
      'Configure Static IP networking on a dedicated 5GHz booth router outside DHCP range.',
      'Partition the 12 stereo Mixes (Auxes vs. Groups) and verify clocking and PAFL defaults before patching mics.',
    ],
    relatedMissionId: 'lab-day1-io-patching',
    sections: [
      {
        heading: 'Firmware Update & Clean Base Show (No Internal RTC!)',
        body: 'Always update firmware and zero a base Show before configuring church routing, so SQ-MixPad and SQ4You match the desk\'s major firmware version. On SQ firmware V1.5+, you must switch Setup > Audio > USB to SQ-Drive and tap Apply FIRST before the desk can read the USB-A slot for firmware updates or formatting! Note also: storing or loading a Show interrupts live USB-B audio streaming and cannot run while SQ-Drive is active.\n\nAlso note a classic Allen & Heath quirk: the SQ-5 has NO internal Real-Time Clock (RTC). SQ-Drive file timestamps only sync to current date and time when SQ-MixPad connects over the network.',
        menuPath: ['Utility', 'USB Utility', 'Firmware Update'],
        steps: [
          {
            title: 'Switch USB mode to SQ-Drive & tap Apply (V1.5+)',
            detail: 'Open Setup > Audio > USB, select SQ-Drive (not USB-B), and tap Apply, or the desk will not expose the top-right USB-A drive.',
          },
          {
            title: 'Format FAT32 & place unzipped SQ-5 .bin in root',
            detail: 'Format an 8–32 GB drive directly via Utility > USB Utility > Status/Format (FAT32 supports up to 2 TB volumes, 4 GB max single file) and place the exact SQ-5 .bin file in the root directory (not inside a zip or subfolder).',
          },
          {
            title: 'Run Utility > USB Utility > Firmware Update',
            detail: 'Insert the drive into the top-right SQ-Drive USB-A slot (below ST3 in, above Phones), tap Update, and leave power untouched for ~2–3 minutes during reboot.',
          },
          {
            title: 'Zero a clean church Show & watch Reset Mix Settings',
            detail: 'Store "CHURCH_BASE_V1" in Utility > Data > Shows (remember: storing/loading a Show interrupts live USB-B streaming and cannot run while SQ-Drive is active). Warning: Reset Mix Settings wipes the ENTIRE live console state (preamps reset to +28 dB, clears routing and SoftKeys) — it does NOT reset a single scene slot! Connect SQ-MixPad later whenever you want accurate SQ-Drive timestamps.',
          },
        ],
        sq5Tip:
          'Tape a labeled 16 GB FAT32 backup drive inside the booth holding the matching SQ-5 .bin firmware plus your dated Show folder.',
        commonMistake:
          'Expecting an internal clock menu inside Setup > General (SQ-5 has no RTC) or leaving Setup > Audio > USB on USB-B during a V1.5+ firmware update.',
      },
      {
        heading: 'Dedicated 5GHz Production Network (Static IP)',
        body: 'Never put the SQ-5 Network port on church guest Wi-Fi — hundreds of phones drop UDP packets for SQ-MixPad and SQ4You. Wire the desk\'s LAN port into a dedicated offline 5GHz booth router using a Static IP outside the DHCP pool.',
        menuPath: ['Setup', 'Network'],
        specTable: {
          headers: ['Mode', 'Example Config', 'Pros', 'Watchout'],
          rows: [
            ['Static IP (Recommended)', '192.168.1.70 / 255.255.255.0 (DHCP .100–.200)', 'Never changes IP; instant manual connect', 'Must stay outside router DHCP range'],
            ['DHCP Client', 'Auto-assigned by portable router', 'Fast on mobile rigs', 'IP can change after reboot'],
            ['Guest VLAN (Avoid)', 'Shared public SSID', 'No extra hardware', 'Congregants drop IEM apps mid-song'],
          ],
        },
        sundayNote:
          'Use the router\'s LAN port (not WAN) and keep it offline so iPads never pull iOS updates mid-rehearsal.',
      },
      {
        heading: 'Architecting the 12 Stereo Flexi-Mixes (Bus Config)',
        body: 'The SQ-5 provides 12 stereo-capable Mix buses plus Main LR and 3 Stereo Matrices. Each of those 12 becomes an Aux OR an Audio Group — finalize Bus Config on Day One because clicking Apply briefly mutes audio (~2s) and resets affected mix routing.',
        menuPath: ['Setup', 'Mixer Config', 'Bus Config'],
        specTable: {
          headers: ['Bus Slot', 'Typical Full-Church Role', 'Mode', 'Tap / Routing'],
          rows: [
            ['Aux 1–8', 'IEMs & Stage Wedges', 'Stereo / Mono', 'Post-EQ (Pre-Fader)'],
            ['Aux 9', 'Livestream Broadcast Mix (Simulator maps Aux 3)', 'Stereo', 'Post-Delay (Post-Fader)'],
            ['Group 1 (Mix 10)', 'Vocal Bus (glue comp / de-ess)', 'Stereo', 'Assigned to LR'],
            ['Group 2 (Mix 11)', 'Band Bus', 'Stereo', 'Assigned to LR'],
            ['Group 3 (Mix 12)', 'Drum Bus', 'Stereo', 'Assigned to LR'],
          ],
        },
      },
      {
        heading: 'Clocking, Matrices & PAFL Defaults',
        body: 'Confirm Audio Sync = Internal (96kHz), assign Matrices 1–3 for zone feeds (PA, Lobby, Recording Backup), and optimize PAFL defaults for volunteers.',
        menuPath: ['Setup', 'Audio', 'Audio Sync'],
        steps: [
          {
            title: 'Lock Audio Sync to Internal 96kHz (USB SRC is Independent)',
            detail: 'Unless slaved to an external Dante/MADI master clock, keep Clock Source = Internal; SLink stageboxes slave automatically. Built-in USB Sample Rate Conversion (SRC) lets SQ-Drive or USB-B run independently at 48 kHz or 96 kHz — so choosing 48 kHz USB-B for Windows OBS in Lesson 12 never conflicts with the 96 kHz XCVI core.',
          },
          {
            title: 'Configure Setup > Audio > PAFL',
            detail: 'Turn Additive Mode OFF (so new PAFL cancels old), Input PFL = Pre-Fader, and LR to PAFL = ON so headphones default to Main LR when idle.',
          },
        ],
      },
    ],
    quiz: [
      {
        id: 'sq5-comm-q1',
        prompt:
          'You insert a FAT32 drive with an unzipped SQ-5 .bin file on firmware V1.5+, yet the console will not show the update file. Which two settings should you verify?',
        options: [
          'Setup > Audio > USB = USB-B, and open Utility > General > Firmware',
          'USB mode = SQ-Drive; Utility > USB Utility > Firmware Update',
          'Utility > Data > Shows first, then reboot with rear USB-B unplugged',
          'Setup > Audio > Audio Sync = External 48kHz, then Home > Shut Down',
        ],
        correctIndex: 1,
        explanation:
          'On V1.5+, Setup > Audio > USB must be switched to SQ-Drive first, and firmware updates run from Utility > USB Utility > Firmware Update.',
      },
      {
        id: 'sq5-comm-q2',
        prompt:
          'Why do SQ-Drive recording file dates on an offline booth SQ-5 sometimes show an outdated clock timestamp?',
        options: [
          'The internal CR2032 CMOS coin battery beneath the faders needs replacement',
          'FAT32 USB drives strip metadata timestamps during audio write finalization',
          'SQ-Drive only writes timestamps when recording 32-track files at 48kHz',
          'SQ-5 lacks an internal RTC; timestamps sync only when SQ-MixPad connects',
        ],
        correctIndex: 3,
        explanation:
          'The SQ-5 has NO internal Real-Time Clock (RTC). SQ-Drive recording timestamps only sync when an SQ-MixPad app connects.',
      },
      {
        id: 'sq5-comm-q3',
        prompt:
          'What happens if a tech changes Aux vs. Group allocation in Setup > Mixer Config > Bus Config during rehearsal?',
        options: [
          'Nothing interrupts audio; buses convert dynamically between songs',
          'The mixer deletes saved Shows and reverts Scene 1 to factory defaults',
          'The FPGA briefly mutes audio and resets affected mix routing',
          'All SLink stageboxes force-reboot into 48kHz dSNAKE compatibility mode',
        ],
        correctIndex: 2,
        explanation:
          'Changing Bus Config reallocates FPGA bus structures, causing a brief audio mute and clearing affected assignments. Lock it during commissioning.',
      },
      {
        id: 'sq5-comm-q4',
        prompt:
          'A church uses 5 stereo IEM Auxes, 2 mono wedges, 1 stereo Livestream Aux, and 3 stereo Audio Groups. How many of the 12 Mixes remain free?',
        options: [
          '1 Mix remains available',
          '2 Mixes remain available',
          '0 Mixes remain available',
          '3 Mixes remain available',
        ],
        correctIndex: 0,
        explanation:
          '5 IEMs + 2 wedges + 1 Livestream + 3 Groups = 11 Mixes used out of 12, leaving 1 Mix available.',
      },
    ],
  },

  // ============================================================================
  // LESSON 12: Livestream & Broadcast Mixing (Post-Fader Aux & Matrix to OBS)
  // ============================================================================
  {
    id: 'sq5-livestream-matrix',
    track: 'sq5',
    order: 12,
    level: 'Technical Deep Dive',
    title: 'Livestream & Broadcast Mixing (Post-Fader Aux & Matrix to OBS)',
    shortTitle: 'Livestream & Matrix',
    subtitle:
      'Build a Post-Fader Broadcast Aux with room mics and offsets, apply SQ-5\'s true +16/+17 dB sample-peak limiter threshold (NOT -2 dB!), and hit -14 LUFS into OBS.',
    estimatedMinutes: 15,
    tags: ['Livestream', 'OBS', 'Broadcast Aux', 'Threshold Scale', 'Room Mics', 'LUFS'],
    personas: ['experienced'],
    diagram: 'broadcast-chain',
    diagramTip:
      'Click each block from Post-Fader Aux 3 and Room Mics through USB-B to OBS to inspect tap points, lip-sync delay, and the -14 LUFS / -1.0 dBTP broadcast target.',
    learningObjectives: [
      'Explain why raw Main LR sounds thin and dry online compared to a Post-Fader Broadcast Aux.',
      'Configure Livestream Aux (Aux 9 in full 16+ ch churches; Aux 3 in our 12-ch SQ-5 Simulator) with Post-Delay Post-Fader sends and room mics.',
      'Dial in broadcast compression and brickwall limiting using SQ-5\'s real threshold scale (0 dB = -18 dBFS, +18 dB = 0 dBFS, sample-peak NOT dBTP!).',
      'Patch cleanly to OBS via USB-B or balanced analog XLR aiming for -14 LUFS integrated.',
    ],
    relatedMissionId: 'lab-livestream-bus-output',
    sections: [
      {
        heading: 'Why Sending Main LR Straight to OBS Fails',
        body: 'In a live room, acoustic drums, amps, and congregation singing carry half the mix — so FOH pushes vocals and kick up while pulling snares/cymbals down. Online viewers hear none of that acoustic bleed, only the dry board feed.\n\nSimulator Mapping Note: Full 16+ channel churches typically assign Livestream to Aux 9 (keeping Aux 1–8 for stage IEMs/wedges). In our 12-channel SQ-5 Simulator, Livestream is mapped to Aux 3 ("Livestream") — every tap-point, compression, and routing concept is identical!',
        menuPath: ['Routing', 'Aux 9 (Aux 3 in Simulator)', 'Channel Source'],
        specTable: {
          headers: ['Approach', 'Effort', 'Online Sound', 'Best Fit'],
          rows: [
            ['Raw Main LR Split', 'Low', 'Poor — dry vocals, missing drums/room', 'Emergency backup only'],
            ['Post-Fader Stereo Aux (Recommended)', 'Medium', 'Great — tracks FOH rides + custom offsets', 'Single-operator FOH booths'],
            ['Independent Pre-Fader Broadcast Desk', 'High', 'Studio-grade isolated EQ/Comp', 'Churches with a 2nd dedicated tech'],
          ],
        },
      },
      {
        heading: 'Building the Post-Fader Broadcast Aux + Room Mics',
        body: 'With Aux 9 (or Aux 3 in the Simulator) set to Stereo, Channel Source = Post-Delay, and Post-Fader, sending a channel at 0 dB mirrors Main LR. Apply offsets upward for quiet-in-PA acoustic elements.',
        menuPath: ['Mix Select (Aux 9 / Sim Aux 3)', 'Routing', 'Post-Fader'],
        steps: [
          {
            title: 'Set Post-Delay + Post-Fader on all channels',
            detail: 'Tap the blue Aux key, open Routing > Channel Source, pick Post-Delay, and switch channels to Post-Fader (Master fader at 0 dB).',
          },
          {
            title: 'Set baseline 0 dB + broadcast offsets',
            detail: 'Vocals, Pastor, Keys, Media at 0 dB; push Drum Overheads, Snare, Electric Guitar +3 to +6 dB to restore missing stage acoustic energy.',
          },
          {
            title: 'Add Room Mics (UNASSIGNED from Main LR!)',
            detail: 'Aim two condenser/shotgun mics at the congregation, high-pass at 120–150 Hz, pan hard L/R, and unassign them from Main LR (verify green Sel OFF under Assign + LR). Mute them during the sermon.',
          },
          {
            title: 'Include FX 1 & FX 2 Returns at 0 dB',
            detail: 'Send Vocal Plate and Tap Delay Returns into the stream Aux so online vocals sit in natural space.',
          },
        ],
        commonMistake:
          'Leaving Sanctuary Room Mics assigned to Main LR — causing instant hollow ringing feedback in the room.',
      },
      {
        heading: 'Broadcast Compression & The Critical SQ-5 Threshold Scale!',
        audioDemo: 'compression-even',
        body: 'Online viewers watch on phones and TVs, needing tighter dynamic control than a 100 dB sanctuary. Start with gentle bus glue compression on the Stream Aux (Ratio 3:1–4:1, Attack 10–15 ms, Release 100–150 ms, 3–5 dB GR + Makeup). Choose your detection mode intentionally: Peak catches sharp drum transients quickly, while RMS tracks average loudness smoothly for musical bus glue.\n\nCRITICAL SQ-5 THRESHOLD TRAP: Unlike consoles calibrated directly in dBFS, the SQ-5 compressor/limiter threshold runs -46 to +18 dB, where 0 dB = -18 dBFS and +18 dB = 0 dBFS! Setting a final limiter threshold to -2 dB actually limits at -20 dBFS — crushing your entire livestream flat! To brickwall-limit near -1 to -2 dBFS, set the SQ-5 Threshold to +16 or +17 dB (Ratio ∞:1, fastest Attack, Release ~50 ms).\n\nAlso remember: SQ-5 built-in compressors are sample-peak (with Peak vs. RMS detection choices), NOT True Peak (dBTP) limiters — inter-sample peaks can still briefly poke past your ceiling into AAC/OBS encoders, so leave 1–2 dB of margin (and add a True Peak limiter VST inside OBS if desired).',
        menuPath: ['Mix Select (Aux 9 / Sim Aux 3)', 'Processing', 'Compressor'],
        specTable: {
          headers: ['SQ-5 Compressor Threshold', 'Actual Digital Level (dBFS)', 'Effect on a Livestream Bus'],
          rows: [
            ['+18 dB', '0 dBFS', 'Full-scale ceiling (zero headroom margin)'],
            ['+16 to +17 dB', '-2 to -1 dBFS', 'Proper brickwall safety limiter ceiling!'],
            ['0 dB', '-18 dBFS', 'Nominal 0 VU reference point (great for bus glue threshold)'],
            ['-2 dB', '-20 dBFS', 'Way too low for a limiter — crushes the entire stream!'],
          ],
        },
        sq5Tip:
          'Feed your Stream Aux into Matrix 3 ("OBS OUT") for a clean two-stage chain: gentle Opto/glue comp on the Aux, followed by a +16/+17 dB sample-peak ∞:1 limiter on Matrix 3.',
      },
      {
        heading: 'Hitting -14 LUFS & Patching Cleanly to OBS',
        body: 'YouTube and Facebook normalize near -14 LUFS integrated with a -1 dBTP true-peak ceiling. Patch the Stream Aux/Matrix to USB Out 1–2 (USB-B set to 48kHz via USB SRC) or balanced XLR outputs into an audio interface. Note for Windows: stock OBS does NOT read ASIO natively — it captures via WDM/WASAPI unless you install the third-party obs-asio plugin.',
        menuPath: ['I/O', 'Outputs', 'Mix Out', 'USB'],
        steps: [
          {
            title: 'Patch Stream Aux/Matrix to USB-B Out 1–2',
            detail: 'Verify Setup > Audio > USB = USB-B, then route Aux 9 (Sim Aux 3) or Matrix 3 L/R to USB Out 1–2.',
          },
          {
            title: 'Prevent analog hum on ATEM/interface inputs',
            detail: 'If feeding analog XLR into a video switcher, use balanced XLR-to-TRS cables or 1:1 isolation transformers on the same AC circuit.',
          },
          {
            title: 'Monitor OBS directly with Youlean Loudness Meter',
            detail: 'Aim for speaking in -12 to -6 dBFS and worship kissing -3 dBFS on OBS meters (~-14 LUFS integrated), and listen directly to the OBS headphone output during Song 1.',
          },
        ],
      },
    ],
    quiz: [
      {
        id: 'sq5-ls-q1',
        prompt:
          'Online viewers report vocals sound overly loud and dry while drums and congregation singing vanish. What is the root cause?',
        options: [
          'The Stream Aux is routed Post-Delay instead of Post-Preamp on drums',
          'OBS is pulling a raw Main LR feed without drum offsets or room mics',
          'The SQ-5 USB-B port is running at 96kHz while OBS expects 48kHz input',
          'Broadcast Matrix 3 threshold was set at +16 dB instead of -2 dB',
        ],
        correctIndex: 1,
        explanation:
          'FOH Main LR relies on acoustic stage bleed and live room sound. Online viewers need a dedicated Broadcast Aux adding drum/guitar offsets and sanctuary room mics.',
      },
      {
        id: 'sq5-ls-q2',
        prompt:
          'To brickwall-limit a livestream safety Matrix near -1 to -2 dBFS on the SQ-5, where must you set the Compressor Threshold?',
        options: [
          '+16 to +17 dB (since 0 dB = -18 dBFS and +18 dB = 0 dBFS)',
          '-1 to -2 dB (the SQ-5 compressor scale displays directly in dBFS)',
          '0 dB (which sits at -1 dBTP true-peak limit automatically)',
          '-16 to -17 dB (leaving 18 dB of makeup gain below full scale)',
        ],
        correctIndex: 0,
        explanation:
          'SQ-5 threshold reads -46 to +18 dB where 0 dB = -18 dBFS. Setting -2 dB actually equals -20 dBFS and crushes the stream; use +16 or +17 dB (sample-peak, not True Peak).',
      },
      {
        id: 'sq5-ls-q3',
        prompt:
          'Why should you still leave 1–2 dB of headroom (or add an OBS True Peak limiter) even with an SQ-5 Matrix limiter set to +16/+17 dB?',
        options: [
          'The SQ-5 Matrix limiter only processes frequencies below 120 Hz',
          'SQ-5 built-in limiters only engage when USB-B is locked to 96 kHz',
          'OBS always adds +6 dB of automatic makeup gain to WDM/WASAPI inputs',
          'SQ-5 limiters are sample-peak (not dBTP); inter-sample peaks can clip AAC',
        ],
        correctIndex: 3,
        explanation:
          'SQ-5 compressors/limiters detect sample-peak levels (choosing Peak or RMS mode), not inter-sample True Peak (dBTP). Leaving 1–2 dB margin or running a True Peak limiter VST in OBS prevents AAC encoder overs.',
      },
      {
        id: 'sq5-ls-q4',
        prompt:
          'Which setup keeps Sanctuary Room Mics safe from sanctuary feedback while adding congregation energy online?',
        options: [
          'Keep them assigned to Main LR with polarity inverted at 180 degrees',
          'Route them into the Drum DCA and mute them during the worship set',
          'Unassign from Main LR and feed only the Broadcast Aux (muted in sermons)',
          'Set their HPF to 300 Hz and route them Post-Preamp to floor wedges',
        ],
        correctIndex: 2,
        explanation:
          'Room mics pointed toward the congregation will feed back if assigned to Main LR. Unassign them from LR and send them strictly to the Livestream Aux (and optionally softly to IEMs).',
      },
    ],
  },

  // ============================================================================
  // LESSON 13: AMM (Automatic Mic Mixer) for Pastors, Panels & Announcements
  // ============================================================================
  {
    id: 'sq5-amm-speaking',
    track: 'sq5',
    order: 13,
    level: 'Technical Deep Dive',
    title: 'AMM (Automatic Mic Mixer) for Pastors, Panels & Announcements',
    shortTitle: 'AMM Automixer',
    subtitle:
      'Tame multi-mic Q&A panels with SQ-5\'s selectable 2×24-ch OR 1×48-ch D-Classic Automixer under Utility > AMM — knowing it sits post-delay/pre-fader and excludes stereo channels.',
    estimatedMinutes: 11,
    tags: ['AMM', 'Automixer', 'D-Classic', 'Utility > AMM', 'Panels'],
    personas: ['experienced'],
    diagram: 'amm-gain-sharing',
    diagramTip:
      'Toggle multiple speaking mics ON and drag their talk levels to watch D-Classic gain sharing keep total output steady—and see why singing vocals stay outside AMM.',
    learningObjectives: [
      'Explain D-Classic gain-sharing AMM and choose between 2 × 24-ch mode and 1 × 48-ch mode.',
      'Navigate to Utility > AMM > Setup and Utility > AMM > Input Assign (NOT Processing or Setup), and understand its post-delay / pre-fader point + Follow Fader weighting.',
      'Assign mono speaking mics only (stereo channels CANNOT be assigned!) and apply Priority weighting for the Lead Pastor.',
      'Explain why worship vocals and instruments must never enter AMM.',
    ],
    relatedMissionId: 'lab-amm-pastor-panel',
    sections: [
      {
        heading: 'D-Classic Gain-Sharing: 2×24-ch OR 1×48-ch Mode',
        body: 'Doubling open speaking mics costs 3 dB of gain-before-feedback and causes hollow comb-filtering from stage bleed. SQ-5\'s D-Classic AMM keeps summed gain equal to ONE open mic by smoothly attenuating silent channels while opening active speakers.\n\nExact SQ-5 capacity: You can run AMM in either 2 × 24-ch mode (two independent 24-channel zones — e.g., Zone A for Sanctuary Panel, Zone B for overflow/wedding) OR 1 × 48-ch mode (all 48 inputs sharing one massive pool). Switch modes inside Utility > AMM > Setup.',
        menuPath: ['Utility', 'AMM', 'Setup'],
        bulletPoints: [
          'Transparent gain-sharing without choppy noise-gate word clipping.',
          'Mode toggle: 2 × 24-ch independent zones OR 1 × 48-ch single zone.',
          'Stereo channels CANNOT be assigned to AMM — only mono input channels.',
          'Zero extra DSP latency or paid add-on license required.',
        ],
      },
      {
        heading: 'Exact Setup Paths (Utility > AMM > Setup & Input Assign)',
        body: 'AMM lives under Utility > AMM > Setup (mode & zone master) and Utility > AMM > Input Assign (channel assignment) — NOT Processing > AMM and NOT Setup. Architecturally, SQ-5\'s AMM sits post-delay / pre-fader, with an optional Follow Fader toggle. Follow Fader weights each channel by its fader position (distinct from Mute gating!): pulling a backstage mic\'s fader down reduces its weight in the gain-sharing math smoothly instead of waiting strictly for a hard Mute.',
        menuPath: ['Utility', 'AMM', 'Input Assign'],
        steps: [
          {
            title: 'Gain-stage and HPF panel mics first',
            detail: 'Set clean preamp gains and HPF (100–120 Hz) on each speaking mic before engaging AMM, since AMM compares relative levels.',
          },
          {
            title: 'Open Utility > AMM > Setup and pick mode (2×24 or 1×48)',
            detail: 'Select 2×24 for separate zones or 1×48 for one large conference pool, then turn AMM Master ON for Zone A.',
          },
          {
            title: 'Open Utility > AMM > Input Assign (mono inputs only)',
            detail: 'Include Pastor Headset, Handhelds, Lavs, and Pulpit. Leave stereo channels unassigned (SQ-5 disallows stereo channels in AMM).',
          },
          {
            title: 'Enable Follow Fader = ON',
            detail: 'Because AMM sits post-delay / pre-fader, Follow Fader weights channels by fader position (distinct from Mute gating) so pulled-down mics drop cleanly out of the gain-sharing pool.',
          },
        ],
        specTable: {
          headers: ['Parameter', 'Recommended Setting', 'Why'],
          rows: [
            ['Menu Paths', 'Utility > AMM > Setup & Input Assign', 'Mode/master in Setup; channel selection in Input Assign'],
            ['Mode', '2 × 24-ch or 1 × 48-ch', 'Matches church room count (1 zone vs. 2 independent zones)'],
            ['Signal Point', 'Post-Delay / Pre-Fader', 'Follow Fader weights channels by fader position (distinct from Mute gating)'],
            ['Priority', 'Pastor +3 to +5; Guests 0', 'Keeps moderator clear during overlapping laughter/crosstalk'],
            ['Stereo Inputs', 'Not Supported', 'Stereo channels cannot be assigned to SQ-5 AMM'],
          ],
        },
      },
      {
        heading: 'Priority Weighting for Moderators & Pastors',
        body: 'With equal Priority (0), two simultaneous speakers split gain 50/50 (-3 dB each). Raising the Lead Pastor or moderator to Priority +3 to +5 biases the gain-sharing smoothly in their favor during crosstalk without harsh radio-ducker pumping (+10 is usually too aggressive).',
        menuPath: ['Utility', 'AMM', 'Priority'],
        sundayNote:
          'When Pastor Headset and a Host Handheld both stay in AMM (Pastor at +3), volunteers can hand off announcements effortlessly with zero comb-filtering.',
      },
      {
        heading: 'Golden Rule: Never Put Music, Singing, or Borrowed Solo Mics in AMM',
        body: 'AMM assumes one speaker at a time. Assigning worship singers, choir mics, or band instruments turns four-part harmony into a gain war — pumping singers down whenever another vocal swells. Always keep Worship Scenes with AMM OFF (or speaking mics separated from singing mics).',
        menuPath: ['Utility', 'AMM'],
        commonMistake:
          'Handing Handheld 1 (still assigned to AMM) to a guest vocalist during worship — every drum swell or harmony pushes the soloist down.',
      },
    ],
    quiz: [
      {
        id: 'sq5-amm-q1',
        prompt:
          'Which menu path opens the SQ-5 Automixer, and what channel modes can you select?',
        options: [
          'Processing > AMM; fixed single 24-ch zone only across channels 1–24',
          'Setup > Audio > AMM; 4 × 12-ch zones supporting stereo paired channels',
          'Utility > AMM > Setup & Input Assign; selectable 2 × 24-ch OR 1 × 48-ch',
          'Routing > AMM Matrix; 1 × 32-ch zone operating strictly Post-Fader',
        ],
        correctIndex: 2,
        explanation:
          'SQ-5 AMM uses Utility > AMM > Setup (mode/master) and Utility > AMM > Input Assign (mono channels only), offering selectable 2 × 24-ch OR 1 × 48-ch modes.',
      },
      {
        id: 'sq5-amm-q2',
        prompt:
          'Where does AMM sit in the SQ-5 channel strip, and what does the Follow Fader option do?',
        options: [
          'Pre-EQ / Post-Preamp; Follow Fader links the Gate threshold to fader level',
          'Post-Comp / Post-Fader; Follow Fader locks Mute states to AMM Priority',
          'Post-Preamp / Pre-HPF; Follow Fader adjusts preamp gain automatically',
          'Post-Delay / Pre-Fader; Follow Fader weights channels by fader position',
        ],
        correctIndex: 3,
        explanation:
          'AMM sits post-delay / pre-fader. Enabling Follow Fader weights each channel by its fader position (distinct from Mute gating), keeping lowered mics from stealing gain from onstage speakers.',
      },
      {
        id: 'sq5-amm-q3',
        prompt:
          'Why can you not assign Keys Stereo (ch6) or a stereo handheld playback pair into the SQ-5 AMM?',
        options: [
          'Stereo channels cannot be assigned to SQ-5 AMM (mono inputs only)',
          'Stereo channels only work in 1 × 48-ch mode if Follow Fader is OFF',
          'AMM only allows Local XLR sockets, blocking SLink stereo channels',
          'Stereo inputs require buying the paid DEEP Automixer expansion pack',
        ],
        correctIndex: 0,
        explanation:
          'The SQ-5 AMM only supports mono input channels — stereo channels cannot be assigned to AMM.',
      },
      {
        id: 'sq5-amm-q4',
        prompt:
          'A volunteer leaves 4 worship vocal mics inside AMM during Song 1. What will the sanctuary hear on the chorus?',
        options: [
          'Tighter harmonies with automatic room-feedback cancellation active',
          'Unnatural volume pumping as singers fight each other for gain',
          'AMM automatically disables itself whenever kick or snare signal hits',
          'All four vocals sum at unity with zero change from manual mixing',
        ],
        correctIndex: 1,
        explanation:
          'AMM expects one person speaking at a time. Simultaneous singing harmonies trigger constant gain-sharing attenuation and audible pumping.',
      },
    ],
  },

  // ============================================================================
  // LESSON 14: SQ-Drive Recording, 32x32 USB-B & Virtual Soundcheck
  // ============================================================================
  {
    id: 'sq5-usb-virtual-soundcheck',
    track: 'sq5',
    order: 14,
    level: 'Technical Deep Dive',
    title: 'SQ-Drive Recording, 32x32 USB-B & Virtual Soundcheck',
    shortTitle: 'USB & Virtual Check',
    subtitle:
      'Capture reliable FAT32 SQ-Drive backups (16 tracks @ 96kHz / 32 @ 48kHz), run 32×32 USB-B multitracks (96kHz or 48kHz), and toggle Live vs. Virtual Soundcheck in two taps.',
    estimatedMinutes: 15,
    tags: ['SQ-Drive', 'USB-B', 'Virtual Soundcheck', 'Multitrack', 'Patch Library'],
    personas: ['experienced'],
    diagram: 'vsc-switch',
    diagramTip:
      'Toggle between Sunday Live (Local 1/2/15 + SLink 1–9) and Virtual Soundcheck (USB-B Playback) — keeping USB-B active on Sunday if your church streams OBS over USB-B, or restoring SQ-Drive only if streaming via analog/Dante outputs.',
    learningObjectives: [
      'Record reliably to top-panel SQ-Drive (USB-A): 2-track stereo OR 16 tracks @ 96kHz / 32 tracks @ 48kHz.',
      'Configure rear USB-B (32×32 @ 96kHz or 48kHz) on macOS CoreAudio or Windows ASIO while toggling the shared USB bus.',
      'Patch Global Direct Outs (Post-Preamp) or Tie Lines cleanly to USB Outputs 1–32.',
      'Build two I/O Patch Libraries ("01_Sunday_Live" and "02_VSC_USB_32") and avoid leaving the desk in VSC on Sunday.',
    ],
    relatedMissionId: 'lab-virtual-soundcheck',
    sections: [
      {
        heading: 'SQ-Drive (Top USB-A): 16 Tracks @ 96kHz / 32 Tracks @ 48kHz',
        body: 'The top-right SQ-Drive USB-A slot (between ST3 in 3.5 mm and the 1/4" Phones jack) captures laptop-free 2-track stereo WAV backups OR multitrack WAV: 16 tracks @ 96 kHz or 32 tracks @ 48 kHz (selected in Setup > Audio > USB, then tap Apply). Always use a fast USB 3.0 drive or SSD (e.g., SanDisk Extreme PRO, Samsung T7) formatted directly on the console via Utility > USB Utility > Status/Format (FAT32 supports up to 2 TB volumes, 4 GB max single file; older pre-1.5 FW used Utility > SQ-Drive > Format).',
        menuPath: ['Utility', 'SQ-Drive', 'Multitrack'],
        steps: [
          {
            title: 'Set Setup > Audio > USB to SQ-Drive & tap Apply',
            detail: 'SQ-Drive and rear USB-B share ONE internal 32×32 USB engine — tap Apply to switch modes. Note: storing or loading a Show cannot run while SQ-Drive is active.',
          },
          {
            title: 'Patch recording feeds to USB Out',
            detail: 'Stereo backup: Mix Out (LR or Stream Aux) → USB Stereo Out. Multitrack: Direct Outs 1–16 (96kHz) or 1–32 (48kHz) → USB Out.',
          },
          {
            title: 'Always Stop & wait for Idle before pulling the drive',
            detail: 'Pulling a FAT32 drive mid-record corrupts the WAV header and loses the entire sermon.',
          },
        ],
        sq5Tip:
          'Reminder: SQ-5 has no internal RTC, so connect SQ-MixPad briefly beforehand if you want accurate Sunday date/time stamps on SQ-Drive WAV files.',
      },
      {
        heading: '32×32 Rear USB-B Interface (96kHz or 48kHz)',
        inlineVisual: 'sq-drive-vs-usbb',
        body: 'The rear USB-B port operates as a 32×32 @ 96 kHz or 48 kHz audio interface (macOS CoreAudio class-compliant; Windows DAWs use the free Allen & Heath SQ ASIO/WDM driver). Remember: stock Windows OBS does NOT read ASIO natively — it uses WDM/WASAPI unless you install the third-party obs-asio plugin.',
        menuPath: ['Setup', 'Audio', 'USB'],
        specTable: {
          headers: ['Path', 'Max @ 96kHz', 'Max @ 48kHz', 'Best Church Role'],
          rows: [
            ['SQ-Drive Stereo (USB-A)', '2-track WAV', '2-track WAV', 'Laptop-free sermon archive & backup'],
            ['SQ-Drive Multitrack (USB-A)', '16 tracks WAV', '32 tracks WAV', 'Standalone worship multitrack to SSD'],
            ['Rear USB-B (Mac/PC DAW)', '32 in / 32 out', '32 in / 32 out', 'Reaper/Logic VSC + OBS livestream'],
          ],
        },
        steps: [
          {
            title: 'Pick 96kHz for DAW or 48kHz for OBS & tap Apply',
            detail: 'Set Setup > Audio > USB to USB-B, choose 48 kHz or 96 kHz (via USB SRC, independent of the 96 kHz core!), and tap Apply.',
          },
          {
            title: 'Patch Post-Preamp Direct Outs (Global) to USB Out 1–32',
            detail: 'Keep Follow Fader = OFF and Follow Mute = OFF so multitracks capture clean, unprocessed raw mics.',
          },
        ],
      },
      {
        heading: 'Two-Tap Virtual Soundcheck with I/O Patch Libraries',
        body: 'Virtual Soundcheck plays last Sunday\'s raw 32-track Reaper recording right back into Channels 1–32 so volunteers train mid-week on real church audio. Save two I/O Patch Libraries for instant switching.',
        menuPath: ['I/O', 'Inputs', 'Input Channel', 'Library'],
        steps: [
          {
            title: 'Store "01_Sunday_Live"',
            detail: 'On I/O > Inputs > Input Channel with your live mix (Local 1/2/15 + SLink 1–9) patched, press Library > Store New > "01_Sunday_Live".',
          },
          {
            title: 'Repatch to USB 1–32 and store "02_VSC_USB_32"',
            detail: 'Diagonal-swipe USB 1–32 to Input Channels 1–32 and store as "02_VSC_USB_32".',
          },
          {
            title: 'Switch in two taps (USB Mode is Global/Show-Scoped)',
            detail: 'Thursday training: recall "02_VSC_USB_32" + set USB-B (tap Apply). Sunday morning: recall "01_Sunday_Live" — remember Scenes do NOT recall Setup > Audio > USB mode! Keep USB-B active if OBS streams over USB-B; only switch to SQ-Drive + Apply if streaming via analog/Dante.',
          },
        ],
      },
      {
        heading: 'Pre-Service Sanity Check (Digital Trim vs. Analog Gain/+48V)',
        body: 'Seeing "USB 1" and a "Digital Trim" (-24..+24 dB) knob on Channel 1\'s Preamp block on Sunday morning (replacing analog Gain and +48V!) instantly proves the desk was left in VSC mode from mid-week practice. Recalling your live I/O patch library restores every stage/local socket and its saved analog Gain immediately — and keeps USB-B streaming uninterrupted if OBS uses USB-B (whereas storing or loading a Show will interrupt live USB-B audio!).',
        menuPath: ['I/O', 'Inputs', 'Input Channel', 'SLink'],
        commonMistake:
          'Troubleshooting the AR2412 stagebox on Sunday morning when the inputs are simply left patched to USB 1–32 from Thursday night training.',
      },
    ],
    quiz: [
      {
        id: 'sq5-vsc-q1',
        prompt:
          'Which recording capacity specification is accurate for the SQ-5?',
        options: [
          'SQ-Drive: 32 @ 96kHz / 48 @ 48kHz; USB-B: 16×16 @ 96kHz only',
          'SQ-Drive: 16 @ 96kHz / 32 @ 48kHz; USB-B: 32×32 @ 48kHz only',
          'SQ-Drive: 8 @ 96kHz / 16 @ 48kHz; USB-B: 32×32 @ 96kHz only',
          'SQ-Drive: 16 @ 96kHz / 32 @ 48kHz; USB-B: 32×32 @ 96kHz or 48kHz',
        ],
        correctIndex: 3,
        explanation:
          'Top-right SQ-Drive records up to 16 tracks @ 96kHz or 32 tracks @ 48kHz, while rear USB-B handles 32×32 @ either 96kHz or 48kHz (shared USB bus — one active at a time).',
      },
      {
        id: 'sq5-vsc-q2',
        prompt:
          'Which Global Direct Out configuration prepares raw, unprocessed tracks for Virtual Soundcheck in Reaper?',
        options: [
          'Post-Delay with Follow Fader ON and Follow Mute ON per channel',
          'Post-Preamp with Follow Fader OFF and Follow Mute OFF',
          'Post-EQ with Follow Fader ON and Follow Mute OFF',
          'Post-Comp with Follow Fader OFF and Follow Mute ON',
        ],
        correctIndex: 1,
        explanation:
          'Post-Preamp with Follow Fader and Follow Mute OFF captures raw mic signals so replaying them back into the SQ-5 avoids double-EQing or double-compressing.',
      },
      {
        id: 'sq5-vsc-q3',
        prompt:
          'You plan to store a backup Show onto USB-A during Sunday morning while OBS is actively streaming over USB-B. Which two rules apply?',
        options: [
          'Recalling Scene 4 toggles USB-B to SQ-Drive automatically with zero dropouts',
          'Store/Load runs cleanly over live USB-B as long as Setup > Audio > USB is locked',
          'Switch USB to SQ-Drive + Apply; Show Load/Store interrupts live USB-B',
          'Stop the live stream only when changing sample rates inside Utility > AMM',
        ],
        correctIndex: 2,
        explanation:
          'USB mode (SQ-Drive vs. USB-B) is global/Show-scoped (not recalled by Scenes) and requires tapping Apply. Storing or loading a Show cannot run while SQ-Drive is active and interrupts live USB-B audio streaming.',
      },
      {
        id: 'sq5-vsc-q4',
        prompt:
          'Why can you not record to top-right SQ-Drive AND capture 32 tracks over rear USB-B at the exact same moment?',
        options: [
          'Both ports share one internal 32×32 USB engine toggled via USB mode',
          'USB-B automatically reserves all 12 XLR outputs during DAW recording',
          'Windows ASIO drivers forcibly unmount FAT32 drives on detection',
          'SQ-Drive only functions when the console runs without a stagebox',
        ],
        correctIndex: 0,
        explanation:
          'Top-right SQ-Drive (USB-A) and rear USB-B share a single internal 32×32 USB bus, so you must select either SQ-Drive or USB-B in Setup > Audio > USB.',
      },
    ],
  },

  // ============================================================================
  // LESSON 15: SQ-5 Transition Guide: Coming from X32/M32, Qu, Yamaha or Analog
  // ============================================================================
  {
    id: 'sq5-x32-transition',
    track: 'sq5',
    order: 15,
    level: 'Core Operator',
    title: 'SQ-5 Transition Guide: Coming from X32/M32, Qu, Yamaha or Analog',
    shortTitle: 'X32/Qu Transition',
    subtitle:
      'Platform-by-platform mental-model map translating Behringer X32/M32, Allen & Heath Qu, Yamaha TF/QL/CL, and analog console habits onto the SQ-5.',
    estimatedMinutes: 13,
    tags: ['Transition', 'X32/M32', 'Qu', 'Yamaha', 'Analog', 'Mental Model'],
    personas: ['experienced'],
    diagram: 'platform-translator-map',
    diagramTip:
      'Pick your previous console (X32/M32, Qu, Yamaha, or Analog) to translate familiar routing, layers, metering, and scene muscle memory onto the SQ-5.',
    learningObjectives: [
      'Translate Behringer X32/M32 workflows (AES50, blocks-of-8/User Routing, Sends on Faders, P16, DCAs) to SQ-5 1×1 patching and SLink.',
      'Migrate Allen & Heath Qu setups (fixed layers, Alt Out, dSNAKE stageboxes, 4 FX engines) onto SQ-5 custom Layers A–F and 96 kHz XCVI.',
      'Re-map Yamaha TF/QL/CL muscle memory (Custom Faders, Recall Safe, Dante, per-channel Direct Outs, 0 dBFS limiters) accurately.',
      'Translate large-format analog workflows (Aux knob matrices, TRS inserts, VU meters, zero scene recall) to SQ-5 digital surfaces.',
    ],
    relatedMissionId: 'lab-pro-rescue-botched',
    sections: [
      {
        heading: 'Coming from Behringer X32 / M32 (AES50 & User Routing → SLink & 1×1)',
        body: 'X32/M32 veterans feel fastest once they drop three old habits. First, forget AES50 A/B 48×48 blocks-of-8 (or X32 V4 User Routing 32): SQ-5 I/O gives true 1×1 crosspoints across all 48 inputs, Local jacks, SLink (128×128), USB, and I/O Port. Second, X32\'s 16 mono Mix Buses consume TWO slots per stereo IEM — SQ-5\'s 12 flexi-mixes are stereo-capable in ONE slot each (plus 3 stereo Matrices on top!). Third, X32\'s single Sends on Fader latch button becomes SQ-5\'s far-right vertical Mix Select column (LR, Aux = blue, Group = magenta, FX 1–4 = blue).',
        menuPath: ['I/O', 'Inputs', 'Input Channel'],
        bulletPoints: [
          'AES50 P16 (Ultranet) → ME-1 / ME-500 (via AR/AB Monitor port, GX4816 DX2/ME, or 2nd SLink — never DX168 Port B!).',
          'X32 Recall Safe / Param Safe → SQ-5 3-tier Scenes > Global Filter, Recall Filter, and Channel Safes.',
          'X32-Edit / M32-Q / Mixing Station → SQ-MixPad (up to 3) + SQ4You = 8 TOTAL combined apps.',
          'X32 DCA & Mute Groups map 1:1 to SQ-5\'s 8 DCAs + 8 Mute Groups (short flash = group/DCA; long = individual + group).',
        ],
        sq5Tip:
          'Stop hitting Sends on Fader expecting to un-latch — just tap LR (bright white/cyan-blue) beside the Master fader after every Aux move.',
      },
      {
        heading: 'Coming from Allen & Heath Qu (Fixed Layers & dSNAKE → Custom 96 kHz)',
        body: 'Moving up from Qu-16/24/32 or Qu-Pac feels instantly familiar — with huge upgrades. Qu locks you into fixed 1:1 Input/Mix layers, fixed Mix/Group allocation, and 4 FX engines. SQ-5 unlocks 6 freely customized Layers (A–F), 12 configurable stereo Aux/Group flexi-mixes, 8 stereo RackExtra FX engines/returns, and 96 kHz XCVI (<0.7 ms latency). Even better: existing Qu AR2412 / AB168 / AR84 stageboxes (like our AR2412) reuse straight on SLink in 48 kHz dSNAKE mode (just remember you cannot mix 48 kHz dSNAKE and 96 kHz DX168 on the same SLink cable!).',
        menuPath: ['Setup', 'Mixer Config', 'Bus Config'],
        specTable: {
          headers: ['Qu Concept', 'SQ-5 Equivalent', 'Key Difference to Watch'],
          rows: [
            ['Fixed Input / Mix Layer keys', 'Custom Layers A–F + Mix Select', 'Any channel, DCA, or FX Return fits on any layer'],
            ['Alt Out (TRS rotary knob)', 'Rear TRS A & B / Matrix outs', 'Freely assignable 1/4" balanced line outs, not dedicated Aux'],
            ['Qu-Pad / Qu-You apps', 'SQ-MixPad / SQ4You', '8 TOTAL combined apps (up to 3 SQ-MixPad on current FW)'],
            ['Qu-Drive (18-track @ 48 kHz)', 'SQ-Drive (16 @ 96 / 32 @ 48 kHz)', 'Shares 32×32 USB bus with rear USB-B; tap Apply to switch'],
          ],
        },
      },
      {
        heading: 'Coming from Yamaha TF / QL / CL (Custom Faders, Dante & Direct Outs)',
        body: 'Yamaha operators adapt cleanly once they check four key differences. Custom Fader Banks map to SQ-5 Layers A–F (plus DCA Spill). QL/CL\'s native Primary/Secondary Dante (or TF\'s Tio1608-D) translates to native SLink + an optional 64×64 M-SQ-DANTE card (keep 48/96 kHz clocking explicit!). QL/CL\'s Dugan automixer moves to Utility > AMM > Setup & Input Assign (2×24 or 1×48, mono only). Watch the two biggest traps: SQ-5\'s Direct Out tap (Routing > Dir Out, final tap Post Delay / AMM) is GLOBAL across all 48 inputs (not per-channel!), and SQ-5\'s compressor threshold runs -46 to +18 dB where 0 dB = -18 dBFS (set +16/+17 dB for a -2/-1 dBFS sample-peak limiter — never -2 dB!).',
        menuPath: ['Routing', 'Dir Out'],
        specTable: {
          headers: ['Yamaha Concept', 'SQ-5 Equivalent', 'Migration Gotcha'],
          rows: [
            ['Custom Fader Banks', 'Layers A–F + DCA Spill', 'SQ-5 has 0 Soft Rotaries (vs. SQ-6: 4, SQ-7: 8) — use SoftKeys'],
            ['Recall Safe', 'Global Filter / Recall Filter / Channel Safes', 'Confirm Scene Ops is in Setup > Surface > Surface Prefs'],
            ['Per-channel Direct Out tap', 'Routing > Dir Out (GLOBAL)', '6 options (final: Post Delay / AMM) apply to ALL 48 inputs'],
            ['0 dBFS Dynamics / Meter scale', '0 dB = -18 dBFS (sample-peak)', '-2 dB limiter crushes mix at -20 dBFS; use +16/+17 dB'],
          ],
        },
      },
      {
        heading: 'Coming from Analog Consoles (Aux Knobs, Inserts & VU Meters → Digital)',
        body: 'Every physical analog section still exists on SQ-5 — it is just shared via green Sel and Mix Select. Rows of tiny Aux send knobs collapse onto the 16 motorized faders when you tap a blue Aux key (Sends-on-Faders). Rear TRS Insert jacks and outboard compressor/reverb racks move inside every strip (Gate/PEQ/Comp/Insert) plus 8 stereo RackExtra FX racks. Board tape and written recall sheets become 300 Scenes, User Library presets, and Utility > Data > Shows backups. And analog VU meters (0 VU = +4 dBu) map to the Chromatic Channel Meter LED (0 dB = -18 dBFS headroom; red Pk LED triggers at -3 dBFS, 3 dB before clip) plus the 12-segment L/R ladder right of the touchscreen.',
        menuPath: ['Processing', 'Channel Overview'],
        sundayNote:
          'When powering down after your first digital shift, remember there is no physical Home button — press lit Processing or Routing in bank view (no channel selected) to reach Home > Shut Down, then flip the back-left power switch (from the front seat).',
      },
    ],
    quiz: [
      {
        id: 'sq5-x32-q1',
        prompt:
          'An X32 engineer used to pairing 2 mono Mix Buses per stereo IEM asks how many SQ-5 Mix buses remain free after 6 stereo IEMs, 1 stereo Livestream Aux, and 3 stereo Groups.',
        options: [
          '2 flexi-mixes remain free (each stereo bus takes 1 of 12 slots)',
          '0 remain free because stereo IEMs still consume 2 Mix slots each',
          '4 remain free because Groups occupy the 3 dedicated Matrix buses',
          '1 remains free because Livestream reserves an extra FX Send slot',
        ],
        correctIndex: 0,
        explanation:
          'SQ-5 offers 12 stereo-capable flexi-mixes (each Aux or Group uses 1 slot even in stereo): 6 + 1 + 3 = 10 used, leaving 2 free — plus 3 stereo Matrices on top.',
      },
      {
        id: 'sq5-x32-q2',
        prompt:
          'A church upgrading from Allen & Heath Qu-24 keeps its existing AR2412 stagebox and buys a new DX168. How must they connect both to an SQ-5?',
        options: [
          'Daisy-chain the DX168 straight out of the AR2412 Expander port',
          'Switch SLink to gigaACE mode so both boxes run at 96 kHz together',
          'Run AR2412 (48 kHz dSNAKE) and DX168 (96 kHz DX) via separate SLink ports',
          'Patch the AR2412 into Rear TRS A/B while SLink drives the DX168',
        ],
        correctIndex: 2,
        explanation:
          'Built-in SLink auto-detects ONE protocol at a time — 48 kHz dSNAKE (AR2412) and 96 kHz DX (DX168) cannot share one cable. Add a 128×128 M-SQ-SLINK card to run a second protocol simultaneously.',
      },
      {
        id: 'sq5-x32-q3',
        prompt:
          'Coming from Yamaha CL/QL, a tech looks for an equivalent to Yamaha\'s Recall Safe and Dugan Automixer on the SQ-5. Which mapping is accurate?',
        options: [
          'Recall Safe → Utility > Data; Dugan → Processing > Gate > AMM',
          'Recall Safe → 3-tier Scene filters/Safes; Dugan → Utility > AMM > Setup',
          'Recall Safe → Scenes > Global Safes; Dugan → FX Rack 5 Insert only',
          'Recall Safe → Setup > Surface Prefs; Dugan → Setup > Audio > Sync',
        ],
        correctIndex: 1,
        explanation:
          'Yamaha Recall Safe maps to SQ-5\'s three-tier protection (Scenes > Global Filter, Recall Filter, and Channel Safes), and Dugan-style gain-sharing lives in Utility > AMM > Setup and Input Assign (2×24 or 1×48, mono only).',
      },
      {
        id: 'sq5-x32-q4',
        prompt:
          'An analog-console volunteer transitions to the SQ-5 and asks where the physical rows of Aux send knobs and rear channel Insert jacks went.',
        options: [
          'Aux sends moved inside Utility > USB; Inserts require a Dante card',
          'Aux sends are fixed at 0 dB; Inserts are only available on Main LR',
          'Aux sends share the top EQ knobs; Inserts only run inside FX Rack 1',
          'Aux sends move to faders via Mix Select; Inserts live inside DSP/FX',
        ],
        correctIndex: 3,
        explanation:
          'Selecting a blue Aux Mix Select key flips the 16 motorized faders into Sends-on-Faders for that monitor mix, while every channel\'s Gate/PEQ/Comp/Insert and 8 stereo RackExtra FX racks replace bulky analog outboard gear.',
      },
    ],
  },

  // ============================================================================
  // LESSON 16: SQ-5 Speed & Workflow Mastery
  // ============================================================================
  {
    id: 'sq5-speed-ganging-library',
    track: 'sq5',
    order: 16,
    level: 'Core Operator',
    title: 'SQ-5 Speed & Workflow Mastery: Copy/Paste, DCA Spill, GEQ Fader Flip, Input Stereo & Ganging',
    shortTitle: 'Speed & Ganging',
    subtitle:
      'Cut soundcheck time in half with physical modifier combos, DCA Spill, GEQ Fader Flip + Chromatic Meter RTA, Input Stereo vs. Ganging, and Library/Show USB migration.',
    estimatedMinutes: 13,
    tags: ['Workflow', 'Copy/Paste', 'DCA Spill', 'GEQ Fader Flip', 'Input Stereo', 'Ganging', 'Library'],
    personas: ['experienced'],
    diagram: 'workflow-speed',
    diagramTip:
      'Click each speed workflow—Copy/Paste, Reset, Assign, DCA Spill, GEQ Fader Flip, and Ganging—to compare the exact button combo and what stays independent per strip.',
    learningObjectives: [
      'Execute fast Copy/Paste/Reset/Assign modifier combos for whole channels, single DSP blocks, and Mix Sends.',
      'Deploy DCA Spill, GEQ Fader Flip with Chromatic Meter RTA, and account for SQ-5 having NO dedicated Soft Rotaries (vs. SQ-6/7).',
      'Distinguish Setup > Mixer Config > Input Stereo (true stereo channel pairs) from Ganging (linking selected parameters across 2+ mono channels).',
      'Save/recall Channel & Block Library presets and migrate full Shows cleanly over USB.',
    ],
    relatedMissionId: 'lab-pro-dual-sq-tieline',
    sections: [
      {
        heading: 'Physical Copy, Paste, Reset & Assign Modifier Combos',
        body: 'SQ-5\'s far-left vertical modifier strip (View, Pre Fade / Assign / CH to All Mix, Copy / Paste / Reset, above vertical Layers A–F) is where fast engineers shave 20 minutes off every soundcheck. Unlike digging through touchscreen menus, holding a modifier key targets either an entire channel, a single DSP block (EQ, Gate, HPF, or on-screen Comp), or an entire Mix Send.',
        menuPath: ['Processing', 'Copy / Paste / Reset / Assign'],
        specTable: {
          headers: ['Combo', 'Scope', 'Real Sunday Shortcut'],
          rows: [
            ['Hold Copy + Sel → Hold Paste + Sel', 'Whole channel strip (Preamp excluded)', 'Clone Lead Vocal EQ/Comp/HPF onto BGVs 1–4 — Gain/Pad/+48V stay untouched by design'],
            ['Hold Copy + In key (EQ In, Gate In, HPF In) → Paste + Sel', 'Single DSP block only', 'No physical PEQ button exists — use EQ In (or tap any block on screen like Comp) to copy one curve'],
            ['Hold Copy + Mix Select (Aux 1) → Paste + Aux 2', 'Entire Mix Send bus levels', 'Give a new musician a full starting IEM balance in 2 seconds'],
            ['Hold Reset + tap screen param / band key', 'Single parameter or block', 'Flatten an over-tweaked HM band straight back to 0 dB'],
            ['Hold Assign + Sel (while LR/DCA/Group active)', 'Bus membership toggle', 'Green Sel LED lights when assigned — instant double-bus audit'],
          ],
        },
        sq5Tip:
          'Copy + Sel already excludes Preamp (Gain, Pad, +48V) by design on the SQ-5 — only double-check Gain if you swap a dynamic mic for a condenser.',
      },
      {
        heading: 'DCA Spill, GEQ Fader Flip & No Soft Rotaries on SQ-5',
        body: 'Three speed tools transform the compact 16-fader surface during live services:\n\n1. DCA Spill (Spill on Sel / SoftKey): Select a DCA (e.g., DCA 3 Drums) and all assigned drum channels temporarily spill across the 16 motorized faders. Adjust Snare, pop right back to Layer A — zero Layer-hunting.\n2. GEQ Fader Flip + Chromatic Meter RTA: On any Mix (LR, Aux, Group, Matrix), open the 28-band Graphic EQ and hit GEQ Fader Flip. All 16 faders become physical GEQ band sliders (bank left/right for all 28 bands), AND the Chromatic Channel Meter LEDs turn into a live RTA display — lighting up above whichever feedback frequency rings so you yank that exact fader down in under a second!\n3. Hardware Honesty — No Soft Rotaries: Unlike SQ-6 (4 Soft Rotaries) and SQ-7 (8 Soft Rotaries), the compact SQ-5 has NO dedicated Soft Rotaries — only 8 SoftKeys (Soft 1–6 L-shape lower-left, Soft 7–8 lower-right) plus the silver Touch & Turn knob directly below Talk and the 12-segment meter (right of I/O).',
        menuPath: ['Processing', 'GEQ', 'Fader Flip'],
        commonMistake:
          'Downloading a church SQ-6 or SQ-7 Show file expecting Soft Rotary FX/DCA knobs to work on an SQ-5 — map those essential quick controls to SK1–SK8 or Layer A instead.',
      },
      {
        heading: 'Input Stereo vs. Ganging (Know Which Tool Fits)',
        body: 'Two separate SQ-5 features link channels together — choose carefully:',
        menuPath: ['Setup', 'Mixer Config', 'Input Stereo'],
        specTable: {
          headers: ['Feature', 'Menu Path', 'How It Works', 'Best Church Source'],
          rows: [
            ['Input Stereo', 'Setup > Mixer Config > Input Stereo', 'Combines an adjacent odd/even pair (e.g., Ch 5–6 or Ch 13–14) into ONE stereo channel strip with Pan/Width/Balance — brief audio interrupt on apply!', 'Keys L/R (passive DI = no +48V), Stereo Tracks, Acoustic Stereo DI, Media PC'],
            ['Ganging', 'Setup > Mixer Config > Ganging (up to 8 groups)', 'Links chosen attributes (Preamp, HPF, PEQ, Comp, Gate, Fader, Mute, Pan, Sends) across 2+ mono strips — keeps independent strips/faders', 'Drum Overheads L/R (shared EQ/HPF, independent Pan), dual Room Mics, dual Pastor mics'],
          ],
        },
        sundayNote:
          'Our simulator packs Keys Stereo onto one Ch 6 strip for a compact 12-ch view (passive DI = no +48V). On real SQ-5 hardware, Input Stereo requires an odd/even adjacent pair (e.g., Ch 5–6 or Ch 13–14) and triggers a brief audio interrupt — never flip it mid-song! Ganging lets you un-link Gain or Fader while keeping EQ/HPF locked across mismatched overheads.',
      },
      {
        heading: 'Channel / Block Library Presets & USB Show Migration',
        body: 'Press the physical Library key in the upper-left channel strip section from any view (PEQ, Comp, Gate, whole Processing strip, FX rack, I/O Patch) to save/recall User presets — building your church\'s own proven library ("SM58_Pastor", "Beta58_Vox", "B91_Kick"). For moving shows between campuses or archiving backups, use Utility > Data > Shows to copy full Show folders to a FAT32 USB-A drive (on V1.5+, set Setup > Audio > USB to SQ-Drive and tap Apply first — note storing/loading a Show interrupts live USB-B audio streaming and cannot run while SQ-Drive is active!).',
        menuPath: ['Utility', 'Data', 'Shows'],
        steps: [
          {
            title: 'Separate User Library vs. Show File',
            detail: 'A Show stores Scenes, routing, and settings; exporting Library presets or copying Shows to USB ensures a spare rental SQ-5 can be up in under 2 minutes.',
          },
          {
            title: 'Match firmware major versions when migrating Shows',
            detail: 'Always update the target console to the same (or newer) firmware version via Utility > USB Utility > Firmware Update before loading a Show.',
          },
        ],
      },
    ],
    quiz: [
      {
        id: 'sq5-sp-q1',
        prompt:
          'During rehearsal a floor wedge rings loudly at 2.5 kHz. Which built-in SQ-5 speed feature spots and pulls the offending frequency in one move?',
        options: [
          'Assigning the wedge to a Soft Rotary encoder on the upper-right bank',
          'GEQ Fader Flip, turning Chromatic Meter LEDs into a live frequency RTA',
          'Switching AMM from 2×24 mode to 1×48 mode under Utility > AMM',
          'Holding Copy + Paste on the wedge\'s blue Aux Mix Select key twice',
        ],
        correctIndex: 1,
        explanation:
          'GEQ Fader Flip puts the 28-band graphic EQ onto the motorized faders while the Chromatic Channel Meter LEDs become a live RTA pointing straight to the ringing band.',
      },
      {
        id: 'sq5-sp-q2',
        prompt:
          'You want Drum Overheads L/R to share identical HPF and PEQ moves while keeping independent Left/Right Pan and independent preamp trim. Which tool fits best?',
        options: [
          'Setup > Mixer Config > Bus Config (assigning a Stereo Audio Group)',
          'DCA Spill mapped to SK8 with Follow Fader turned OFF in Utility',
          'Input Stereo (forces both channels into one single channel strip)',
          'Ganging (links PEQ/HPF attributes across mono strips selectively)',
        ],
        correctIndex: 3,
        explanation:
          'Ganging links only the parameter blocks you select (up to 8 Gang groups) across separate mono strips, keeping independent Pan, Gain, or fader trims where desired.',
      },
      {
        id: 'sq5-sp-q3',
        prompt:
          'Which physical surface control difference exists when loading a church\'s SQ-6 or SQ-7 Show file onto a compact SQ-5?',
        options: [
          'SQ-5 has no dedicated Soft Rotaries (unlike SQ-6\'s 4 and SQ-7\'s 8)',
          'SQ-5 has only 4 physical SoftKeys instead of 8 SoftKeys on SQ-6/7',
          'SQ-5 lacks physical Copy, Paste, and Reset keys on the far-left strip',
          'SQ-5 disables DCA Spill mode because it only has 16 channel faders',
        ],
        correctIndex: 0,
        explanation:
          'SQ-5 keeps all 8 SoftKeys, DCA Spill, and physical Copy/Paste/Reset/Assign keys on the far-left vertical modifier strip, but has NO dedicated Soft Rotaries (SQ-6 has 4, SQ-7 has 8).',
      },
      {
        id: 'sq5-sp-q4',
        prompt:
          'Which modifier combo copies a dialed-in IEM balance from Aux 1 straight onto a guest singer\'s Aux 2 in two seconds?',
        options: [
          'Hold Reset + Aux 1 Mix Select, then hold Assign + Aux 2 Mix Select',
          'Press Utility > Data > Shows, then export Aux 1 to USB-A Library',
          'Hold Copy + Aux 1 Mix Select, then hold Paste + Aux 2 Mix Select',
          'Hold green Sel on Aux 1 Master, then tap amber PAFL on Aux 2 Master',
        ],
        correctIndex: 2,
        explanation:
          'Hold Copy + tap Aux 1 Mix Select, then hold Paste + tap Aux 2 Mix Select to duplicate an entire monitor send balance instantaneously.',
      },
    ],
  },

  // ============================================================================
  // LESSON 17: DEEP Processing, 8-Rack FX Budgeting, Expansion Cards & Companion/MIDI
  // ============================================================================
  {
    id: 'sq5-deep-fx-expansion',
    track: 'sq5',
    order: 17,
    level: 'Technical Deep Dive',
    title: 'DEEP Processing, 8-Rack FX Budgeting, Expansion Cards & Companion/MIDI',
    shortTitle: 'DEEP & Expansion',
    subtitle:
      'Separate stock vs. free-with-registration vs. paid DEEP add-ons, budget 8 stereo FX racks (Racks 5–8 have no dedicated sends), spec expansion cards (M-SQ-SLINK 128×128 vs. 64×64), and configure Companion/MIDI + Home > Lock.',
    estimatedMinutes: 15,
    tags: ['DEEP Processing', 'FX Budget', 'Dante', 'Waves', 'MADI', 'DX Hub', 'Companion', 'MIDI'],
    personas: ['experienced'],
    diagram: 'fx-rack-budget',
    diagramTip:
      'Switch between Mix→Return sends and Insert processors across RackExtra Racks 1–8 to plan your 4 FX Sends, 8 stereo FX engines, and DEEP Add-on budget.',
    learningObjectives: [
      'Distinguish stock SQ-5 dynamics (Gate, Manual Peak/RMS comp, standard RackExtra), FREE-with-registration DEEP (Tube Stage preamp), paid DEEP, and paid Add-on FX.',
      'Budget all 8 stereo RackExtra FX slots across 4 Mix → Return engines (Racks 1–4) and 4 Insert processors (Racks 5–8, which have no dedicated send buses).',
      'Specify I/O Port cards (M-SQ-SLINK 128×128 vs. 64×64 Dante, Waves V3, MADI), DX Hub/GX4816 cabling, and Dual-SQ Preamp vs. Digital Trim gain-sharing.',
      'Plan Bitfocus Companion / ProPresenter MIDI TCP/IP (51325), Setup > Users, Home > Lock, and Confirm Scene Operations security.',
    ],
    relatedMissionId: 'lab-pro-fx-bus-config',
    sections: [
      {
        heading: 'Stock vs. Free-Registration vs. Paid DEEP & FX Add-Ons',
        body: 'Out of the box, stock SQ-5 dynamics include the channel Gate, Manual Peak / RMS compressor, and standard RackExtra reverbs/delays/modulators. Registering your console on the Allen & Heath website unlocks the Tube Stage preamp DEEP model for FREE. Optional paid DEEP licenses add vintage zero-latency compressors directly inside ANY input or mix slot (0 extra ms, 0 FX slots), while paid Add-on FX occupy 1 of the 8 RackExtra FX slots per instance.',
        menuPath: ['Processing', 'Compressor / Preamp (Library)', 'FX'],
        specTable: {
          headers: ['Tier', 'Models Included', 'Where It Runs & Latency Cost'],
          rows: [
            ['Stock (Free)', 'Channel Gate, Manual Peak/RMS Comp, standard RackExtra (Reverbs, Tap Delay, Chorus, Flanger, Doubler, ADT, etc.)', 'Gate/Comp in channel strip (0 extra ms); RackExtra in FX slots 1–8'],
            ['FREE w/ Registration (DEEP)', 'Tube Stage preamp (register console on Allen & Heath website for free key)', 'Directly inside ANY input/mix preamp slot — 0 extra ms, 0 FX slots'],
            ['Paid DEEP (Channel/Mix)', 'OptTronik, Mighty, Peak Limiter 76, 16T, 16VU', 'Directly inside ANY input/mix slot — 0 extra ms, 0 FX slots consumed'],
            ['Paid Add-on FX (RackExtra)', 'Dynamic EQ, Multiband Comp, De-Esser', 'Occupies 1 of the 8 stereo FX slots per instance (Insert or Mix→Return)'],
          ],
        },
        sq5Tip:
          'DEEP licenses unlock per console — once activated, drop OptTronik on 10 vocals AND Peak Limiter 76 on 4 drums with zero FX-slot cost.',
      },
      {
        heading: 'Budgeting All 8 Stereo FX Racks (Mix → Return vs. Insert)',
        audioDemo: 'de-esser-sibilance',
        body: 'The SQ-5 includes 4 FX Send buses (FX 1–4), 8 stereo FX engines, and 8 dedicated stereo FX Returns. Racks 5–8 have NO dedicated send buses or surface keys, so dedicating Racks 1–4 to worship Mix → Return sends and Racks 5–8 to surgical bus/channel Inserts maximizes the engine pool cleanly.',
        menuPath: ['FX', 'Rack 1–8', 'Back Panel'],
        specTable: {
          headers: ['FX Rack', 'Mode', 'Example Church Assignment', 'Why It Works'],
          rows: [
            ['Rack 1', 'Mix → Return (FX 1)', 'Vocal Plate (SMR Live, 1.8–2.0s)', 'Clean intimacy behind worship vocals'],
            ['Rack 2', 'Mix → Return (FX 2)', 'Stereo Tap Delay (SK1 Tap)', 'Tempo-locked dotted-1/8th fills'],
            ['Rack 3', 'Mix → Return (FX 3)', 'Church Hall (1.4–2.0s)', 'Reserve 3s+ for very dry/dead rooms or ambient pads only'],
            ['Rack 4', 'Mix → Return (FX 4)', 'Drum / Snare Plate (1.2s)', 'Glue and depth on close-miked snare'],
            ['Rack 5', 'Insert (Vocal Group)', 'De-Esser (5–8 kHz)', 'Tames harsh "SSS" across all singers at once'],
            ['Rack 6', 'Insert (Pastor ch1)', 'Dynamic EQ (300 Hz / 3 kHz)', 'Cuts mud/bite only when Pastor projects loud'],
            ['Rack 7', 'Insert (Stream Aux)', 'Multiband Comp', 'Broadcast polish across lows, mids, highs'],
            ['Rack 8', 'Insert / Spare', 'Spare De-Esser / Hall / Doubler', 'Reserved for guest soloists or acoustic warmth'],
          ],
        },
        commonMistake:
          'Burning 2 FX racks on individual singers\' De-Essers when inserting ONE stereo De-Esser on the Vocal Audio Group catches every vocalist at once (save sibilance tweaks for 5–8 kHz!).',
      },
      {
        heading: 'I/O Port Cards (128×128 SLink vs. 64×64), DX Hub & Dual-SQ',
        body: 'The rear expansion slot hosts one I/O Port card at 96 kHz: M-SQ-SLINK is 128×128 (run DX168 + AR2412/ME-1 simultaneously!), while Dante, Waves V3 (SuperRack/SoundGrid), and MADI SQ cards are 64×64. On stage, a DX Hub turns one SLink DX port into 4 ports (64×32 total across 4× DX168s), while a GX4816 delivers 48×16 on one cable plus a DX2/ME port.\n\nDual-SQ Gain-Sharing (FOH + Broadcast): Connect FOH SQ-5 SLink ↔ Broadcast SQ-5 SLink (or Dante 64×64) using Tie Lines. Designate FOH as Preamp Gain Master (adjusting analog Gain, -20 dB Pad, +48V). Broadcast uses Digital Trim (-24..+24 dB) ONLY on its input channels (with Preamp/Gain locked out!) so neither engineer blows up the other\'s mix — remembering FOH Gain/Pad/48V DO travel down the post-ADC Tie Line!',
        menuPath: ['I/O', 'Tie Lines', 'I/O Port'],
        sundayNote:
          'If FOH changes a singer\'s Gain +6 dB mid-rehearsal, Broadcast compensates -6 dB on Digital Trim — never fight over shared stagebox preamps!',
      },
      {
        heading: 'Bitfocus Companion, ProPresenter, MIDI TCP/IP & Security',
        body: 'Modern church booths tie lyrics, lighting, and audio together seamlessly. SQ-5 listens for MIDI over TCP/IP (port 51325) plus USB-MIDI. Using Bitfocus Companion (Elgato Stream Deck) or ProPresenter MIDI cues, one click can trigger Scene Recalls, toggle MG1/MG4, fire SQ-Drive Record, or mute Room Mics during sermons without touching the desk.\n\nFinally, separate three distinct security controls: Setup > Users manages user profiles, passwords, and permissions (block I/O Patch, Bus Config, and Scenes > Store for volunteers); Surface Lock lives on Home > Lock; and touchscreen scene confirmation is Setup > Surface > Surface Prefs > Confirm Scene Operations (note direct SoftKey recalls bypass it).',
        menuPath: ['Setup', 'Users'],
        steps: [
          {
            title: 'Assign Companion/ProPresenter static IP + TCP port 51325',
            detail: 'Point Bitfocus Companion\'s Allen & Heath SQ module straight at your desk\'s static IP (e.g., 192.168.1.70, port 51325) for instant bidirectional button feedback.',
          },
          {
            title: 'Configure Users, Home > Lock & Confirm Scene Operations',
            detail: 'Lock I/O, Bus Config, AMM, and Show Delete behind the Admin PIN in Setup > Users; enable Setup > Surface > Surface Prefs > Confirm Scene Operations; and engage Surface Lock via Home > Lock when unattended.',
          },
        ],
      },
    ],
    quiz: [
      {
        id: 'sq5-dp-q1',
        prompt:
          'Which breakdown accurately separates stock SQ-5 dynamics, free-with-registration DEEP, paid DEEP, and paid Add-on FX?',
        options: [
          'Stock: OptTronik & 16VU; Free reg: De-Esser; Paid: Peak/RMS Comp & Gate',
          'Stock: Dynamic EQ & Multiband Comp; Paid: Tube Stage & RackExtra Reverb',
          'Stock: Gate + Peak/RMS; Free reg: Tube Stage; Paid: OptTronik/76 & Dyn EQ',
          'Stock: 16T & 16VU; Free reg: Mighty; Paid: standard Gate & Tap Delay',
        ],
        correctIndex: 2,
        explanation:
          'SQ-5 ships stock with channel Gate, Manual Peak/RMS compressor, and standard RackExtra FX. Tube Stage preamp is FREE with console registration. OptTronik, Mighty, Peak Limiter 76, 16T, and 16VU are paid DEEP (0 extra ms, 0 FX slots); Dynamic EQ, Multiband Comp, and De-Esser are paid Add-on FX (1 FX slot each).',
      },
      {
        id: 'sq5-dp-q2',
        prompt:
          'How do DEEP compressors (like OptTronik or Peak Limiter 76) differ in FX-slot usage from Add-on FX (like Dynamic EQ or De-Esser)?',
        options: [
          'DEEP models run inside any channel/mix slot (0 FX slots); Add-ons use 1 rack',
          'Add-on FX run inside every channel at 0 ms; DEEP models use 1 FX rack',
          'Both occupy one of the 8 RackExtra FX slots per channel strip instance',
          'Both require a 64×64 Waves V3 I/O Port card running external DSP hardware',
        ],
        correctIndex: 0,
        explanation:
          'Licensed DEEP processors replace the built-in channel/mix compressor or preamp with zero extra latency and zero FX-slot usage, whereas Dynamic EQ, Multiband Comp, and De-Esser occupy 1 of the 8 FX racks each.',
      },
      {
        id: 'sq5-dp-q3',
        prompt:
          'In a Dual-SQ (FOH + Broadcast) setup sharing stagebox preamps over SLink/Dante Tie Lines, how should the two engineers divide gain controls?',
        options: [
          'Both desks freely adjust analog Preamp Gain independently on every strip',
          'Broadcast owns +48V and Pad; FOH adjusts only post-ADC channel Trim',
          'Tie Lines isolate preamps so each desk gets its own analog Gain stage',
          'FOH owns analog Gain/Pad/+48V; Broadcast adjusts Digital Trim only',
        ],
        correctIndex: 3,
        explanation:
          'Analog Gain, -20 dB Pad, and +48V affect Tie Lines post-ADC. Assign one desk (typically FOH) as analog Preamp Master and run Digital Trim on Broadcast.',
      },
      {
        id: 'sq5-dp-q4',
        prompt:
          'Which control protocol and security path combination is accurate for a volunteer-run church SQ-5?',
        options: [
          'MIDI over USB-B via guest Wi-Fi; Surface Lock under Utility > Security',
          'MIDI TCP/IP (port 51325), Setup > Users permissions, and Home > Lock',
          'DMX512 over SLink; Confirm Scene Operations blocks SoftKey recalls too',
          'USB-B audio on port 80; Admin PIN disabled inside Scenes > Global Filter',
        ],
        correctIndex: 1,
        explanation:
          'SQ-5 listens for MIDI over TCP/IP (port 51325) for Bitfocus Companion and ProPresenter cues. Setup > Users manages profiles/passwords/permissions, Surface Lock lives on Home > Lock, and Setup > Surface > Surface Prefs > Confirm Scene Operations guards touchscreen recalls (direct SoftKey recalls bypass it).',
      },
    ],
  },
];
