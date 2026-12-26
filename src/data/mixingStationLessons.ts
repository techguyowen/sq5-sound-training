import type { Lesson } from '../types/domain';

export const MIXING_STATION_LESSONS: Lesson[] = [
  // ============================================================================
  // LESSON 1: Your Church Tablet at a Glance
  // ============================================================================
  {
    id: 'ms-tablet-tour',
    track: 'mixing-station',
    order: 1,
    level: 'Absolute Basics',
    title: 'Your Church Tablet at a Glance',
    shortTitle: 'Your Church Tablet',
    subtitle:
      'Learn every zone on the Sunday Mixing Station screen and how each button maps back to our physical SQ-5.',
    estimatedMinutes: 4,
    tags: ['Mixing Station', 'Tablet Tour', 'LR Mix', 'House Fader', 'Mute Keys'],
    summaryCard: {
      title: '2-Minute Tablet Check',
      points: [
        'Check LR Mix at top-left so your sliders control the sanctuary speakers.',
        'Use the left House (all) fader for safe room trims between -10 and +2 dB.',
        'Skip the blue Service Start/Stop button — fade walk-in music and unmute channels manually.',
        'Use the right-side Sunday layers and five blue mute keys to jump fast.',
      ],
    },
    diagram: 'ms-tablet-layout',
    diagramTip:
      'Tap any highlighted zone on the tablet mockup to see its Sunday job and matching physical SQ-5 control.',
    learningObjectives: [
      'Confirm LR Mix is active before touching any volume slider.',
      'Locate the capped House (all) fader, SENDS/etc. bar, and Mute All Musicians! panic button.',
      'Read color-coded channel strips, green Dyn/PEQ previews, Sunday layers, and five blue mute keys.',
    ],
    sections: [
      {
        heading: 'Top Bar, LR Mix & Safe House Fader',
        body: 'Check the top-left badge before you mix. When it reads LR Mix, every slider changes the sanctuary speakers, just like the lit LR key on our physical SQ-5.\n\nOn the left edge sits your capped House (all) fader. It stays limited to a safe -10 to +2 dB range for gentle room trims.',
        bulletPoints: [
          'SENDS/etc. top bar: switches faders to send mixes for monitors or livestream — tap LR Mix to return.',
          'Mute All Musicians! magenta button: silences the band fast if worship ends early or feedback spikes.',
        ],
        sq5Tip:
          'Top-left LR Mix mirrors the far-right LR Mix Select key beside the Master fader on the physical SQ-5.',
      },
      {
        heading: 'Reading Color-Coded Channel Strips',
        body: 'Each vertical strip mirrors one motorized fader strip on the standard SQ-5. Matching colors let your eyes find vocals, drums, or speaking mics in one second.',
        bulletPoints: [
          'Red MUTE button: silences that mic everywhere without losing your slider height.',
          'Green Dyn/PEQ preview: shows active Gate, EQ, and Compressor shape right on the strip.',
          'Fader and meter: aim for steady green-to-yellow bounce and keep levels out of red peak.',
        ],
        commonMistake:
          'Pushing a fader up while its red MUTE button is still lit. Unmute first, then slide up smoothly.',
      },
      {
        heading: 'Right-Side Sunday Layers & Five Blue Mute Keys',
        body: 'The right column flips fader pages so all 48 SQ-5 channels fit one iPad screen. Use OWENS LAYER for the weekly mix and OWEN Extra for overflow.',
        bulletPoints: [
          'Weekly vs. fixed layers: edit OWENS LAYER (main Sunday mix) and OWEN Extra (overflow); Speakers, PreSvc & Sermon, Worship Music, Acoustic Set, Choir/Ensemble, Drums, Band, and Sub Sends stay fixed.',
          'Leave Groups (DO NOT TOUCH) alone during service because it holds hidden audio bus routing.',
          'Five blue VCA keys toggle Vocals, Band, Drums, Computers, and Pastor/Etc — lit blue means ON.',
        ],
        sundayNote:
          'Skip the blue Service Start/Stop button because it is unreliable; fade walk-in music and unmute channels manually.',
      },
    ],
    quiz: [
      {
        id: 'ms-l1-q1',
        prompt: 'What should the top-left badge display before you adjust sanctuary speaker volume?',
        options: [
          'SENDS/etc.',
          'LR Mix',
          'Sub Sends',
          'PreSvc & Sermon',
        ],
        correctIndex: 1,
        explanation:
          'When top-left reads LR Mix, faders control the main sanctuary speakers — matching the lit LR key on the physical SQ-5.',
      },
      {
        id: 'ms-l1-q2',
        prompt: 'Why is the left-edge House (all) fader capped from -10 to +2 dB?',
        options: [
          'It only controls stage ME-500 personal mixers',
          'It locks the physical SQ-5 Master fader at zero',
          'It disables all channel MUTE buttons during worship',
          'It keeps overall room trims gentle and prevents accidental blasts or silence',
        ],
        correctIndex: 3,
        explanation:
          'Capping House (all) to -10 to +2 dB lets volunteers nudge room loudness safely without blasting or killing the PA.',
      },
      {
        id: 'ms-l1-q3',
        prompt: 'How should you handle the blue Service Start/Stop button on Sunday morning?',
        options: [
          'Skip it because it is unreliable — fade walk-in music and unmute channels manually',
          'Tap it before every song transition during worship',
          'Hold it for three seconds to connect to the AR2412 stagebox',
          'Use it instead of the five blue mute keys',
        ],
        correctIndex: 0,
        explanation:
          'Skip the blue Service Start/Stop button because it can behave unpredictably; manual fader rides and mutes are always reliable.',
      },
      {
        id: 'ms-l1-q4',
        prompt: 'Which right-side controls silence Vocals, Band, Drums, Computers, or Pastor/Etc in one tap?',
        options: [
          'The green Dyn/PEQ preview boxes',
          'The top SENDS/etc. bar',
          'The five blue mute keys on the right column',
          'The Groups (DO NOT TOUCH) layer',
        ],
        correctIndex: 2,
        explanation:
          'The five blue right-side mute keys trigger section mutes cleanly without hunting across multiple layers.',
      },
    ],
  },

  // ============================================================================
  // LESSON 2: Editing Layers & Devices
  // ============================================================================
  {
    id: 'ms-edit-layers',
    track: 'mixing-station',
    order: 2,
    level: 'Absolute Basics',
    title: 'Editing Layers & Placing Mics Where You Need Them',
    shortTitle: 'Editing Layers & Devices',
    subtitle:
      'Adjust OWENS LAYER and OWEN Extra for each Sunday’s band while leaving fixed layers and SQ-5 wiring untouched.',
    estimatedMinutes: 5,
    tags: ['Layer Editor', 'Custom Layers', 'Fit Channels', 'Target Mix', 'Fine Mode'],
    summaryCard: {
      title: 'Fast Layer Edit Steps',
      points: [
        'Edit OWENS LAYER week-to-week (and OWEN Extra for overflow); leave fixed layers unchanged.',
        'Press-and-hold OWENS LAYER or OWEN Extra, or tap Gear → Layers → Edit.',
        'Tap devices to add or remove them, then drag bottom tiles left or right to reorder.',
        'Leave fixed layers and Groups (DO NOT TOUCH) untouched so church routing stays safe.',
      ],
    },
    diagram: 'ms-layer-editor',
    diagramTip:
      'Click through the Layer Editor controls to see press-and-hold, adding mics, dragging tiles, spacers, and Fit Channels.',
    learningObjectives: [
      'Open OWENS LAYER or OWEN Extra in the Layer Editor via press-and-hold or Gear → Layers → Edit.',
      'Add, remove, reorder, and space out weekly channels while keeping fixed reference layers unchanged.',
      'Choose Fit Channels versus a fixed count and assign a Target Mix on a single strip.',
    ],
    sections: [
      {
        heading: 'Two Ways to Open the Layer Editor',
        body: 'Edit OWENS LAYER each week for Sunday’s band, and use OWEN Extra for overflow mics. Other layers stay fixed. Layer edits only change your tablet view — never SQ-5 or AR2412 patching.',
        steps: [
          {
            title: 'Fast shortcut: press-and-hold',
            detail:
              'Press and hold OWENS LAYER (or OWEN Extra) on the right bar for one second to open its editor.',
          },
          {
            title: 'Menu path: Gear → Layers → Edit',
            detail:
              'Tap the top Gear icon, choose Layers, select OWENS LAYER or OWEN Extra, then tap Edit.',
          },
        ],
        sundayNote:
          'Leave fixed layers and Groups (DO NOT TOUCH) alone — only OWENS LAYER and OWEN Extra change week to week.',
      },
      {
        heading: 'Adding, Removing, Reordering & Spacers',
        body: 'Inside the editor, available SQ-5 channels sit up top and your current strip order runs along the bottom tiles. Adjust strips in seconds before rehearsal begins.',
        bulletPoints: [
          'Tap any channel tile up top to add it to the layer, or tap again to remove it.',
          'Drag bottom tiles left or right so Pastor or Lead Vocal sits right under your thumb.',
          'Tap + to drop in blank Spacer gaps between sections or to insert a custom IDCA strip.',
        ],
        sq5Tip:
          'Need tiny half-dB moves on a sensitive vocal? Enable Fine Mode in app settings for slower, finer fader travel.',
      },
      {
        heading: 'Fit Channels, Fixed Count & Target Mix',
        body: 'Two strip-sizing options keep the iPad easy to touch during a two-minute shift. You can also lock one single strip to a dedicated output bus.',
        bulletPoints: [
          'Fit Channels: auto-scales strip width so every channel on that layer fits on screen with zero sideways scrolling.',
          'Fixed count: keeps every fader the exact same width across all layers and scrolls sideways when needed.',
          'Target Mix on one strip: pins that strip to a chosen bus like Sub Sends even while the rest of the screen mixes LR.',
        ],
        commonMistake:
          'Packing 24 strips into Fit Channels mode makes each slider too narrow for accurate Sunday touches.',
      },
    ],
    quiz: [
      {
        id: 'ms-l2-q1',
        prompt: 'What is the fastest way to open the Layer Editor for OWENS LAYER?',
        options: [
          'Double-tap the red MUTE button',
          'Turn off the AR2412 stagebox',
          'Press-and-hold the OWENS LAYER button on the right',
          'Tap Mute All Musicians!',
        ],
        correctIndex: 2,
        explanation:
          'Pressing and holding OWENS LAYER (or OWEN Extra) opens it directly in the editor; Gear → Layers → Edit is the menu alternative.',
      },
      {
        id: 'ms-l2-q2',
        prompt: 'What happens to SQ-5 audio if you remove a spare mic from a Mixing Station layer?',
        options: [
          'Nothing changes on the SQ-5 — it only hides that strip from your tablet layer',
          'The mic is permanently unpatched from the AR2412 stagebox',
          'All musicians lose that channel on their ME-500 mixers',
          'The SQ-5 deletes the channel EQ and gain settings',
        ],
        correctIndex: 0,
        explanation:
          'Tablet layers are visual layouts only; removing a strip hides it on that page without altering SQ-5 I/O or audio.',
      },
      {
        id: 'ms-l2-q3',
        prompt: 'How do you put a blank visual gap between Vocals and Band on a layer?',
        options: [
          'Switch the layer to Groups (DO NOT TOUCH)',
          'Mute an unused channel and rename it Blank',
          'Disable Fit Channels in network settings',
          'Tap + inside the Layer Editor and add a Spacer',
        ],
        correctIndex: 3,
        explanation:
          'Tapping + in the Layer Editor lets you add blank Spacers or custom IDCAs anywhere along the bottom tile row.',
      },
      {
        id: 'ms-l2-q4',
        prompt: 'What does setting Target Mix on a single channel strip do?',
        options: [
          'Copies that channel EQ to every other strip',
          'Pins that one strip to control a specific bus like Sub Sends even while mixing LR',
          'Locks preamp gain on the physical SQ-5 desk',
          'Turns on Fine Mode for the entire iPad',
        ],
        correctIndex: 1,
        explanation:
          'Target Mix lets one strip always adjust a chosen bus, such as Sub Sends, without flipping the whole screen out of LR Mix.',
      },
    ],
  },

  // ============================================================================
  // LESSON 3: DCAs, IDCAs & Mute Groups
  // ============================================================================
  {
    id: 'ms-dcas-idcas-mutes',
    track: 'mixing-station',
    order: 3,
    level: 'Foundations',
    title: 'DCAs, IDCAs & Mute Groups',
    shortTitle: 'DCAs, IDCAs & Mutes',
    subtitle:
      'Know the difference between SQ-5 hardware DCAs and Mixing Station IDCAs, use DCA Spill, and mute sections fast.',
    estimatedMinutes: 5,
    tags: ['DCA', 'IDCA', 'DCA Spill', 'Mute Groups', 'House Fader'],
    summaryCard: {
      title: 'Group Controls Cheat Card',
      points: [
        'SQ-5 Hardware DCAs 1–8 live inside the console so every tablet and the desk stay in sync.',
        'Enable DCA Spill at App Settings → Mixer → DCA Spill to tap a DCA and open its mics.',
        'IDCAs live only inside Mixing Station — that is how your capped House (all) fader works.',
        'Two-finger double-tap anywhere for Mute Groups, or use the five blue right-side keys.',
      ],
    },
    diagram: 'ms-dca-idca-map',
    diagramTip:
      'Compare SQ-5 Hardware DCAs, Mixing Station IDCAs, and Mute Groups to see where each control lives and what it affects.',
    learningObjectives: [
      'Use SQ-5 Hardware DCAs 1–8 and DCA Spill to reach member mics fast.',
      'Build and edit Mixing Station IDCAs safely, choosing Default versus Ignore -∞ mode.',
      'Trigger Mute Groups via two-finger double-tap or the five blue right-side mute keys.',
    ],
    sections: [
      {
        heading: 'SQ-5 Hardware DCAs 1–8 & DCA Spill',
        body: 'Our standard SQ-5 has 8 hardware DCAs that replace the 8 VCAs from our old Soundcraft Si Impact. Moving a hardware DCA updates the physical desk and every connected tablet immediately.',
        bulletPoints: [
          'Turn on DCA Spill under App Settings → Mixer → DCA Spill.',
          'Tap a DCA strip once to spill open only the mics assigned to that group.',
          'Press-and-hold a DCA strip to add or remove member channels.',
        ],
        sq5Tip:
          'Hardware DCAs never alter musicians’ 8 × ME-500 or 3 × ME-1 mixes because Direct Outs tap before the fader.',
      },
      {
        heading: 'Mixing Station IDCAs & House (all)',
        body: 'An IDCA is a software-only master fader that lives strictly inside Mixing Station. The physical SQ-5 screen does not display IDCAs — the app adjusts member faders directly over Wi-Fi.',
        bulletPoints: [
          'Create one at Layer Editor → + → IDCA, then pick members and a Target Mix.',
          'Default mode moves all assigned faders; Ignore -∞ mode leaves pulled-down strips safely at the bottom.',
          'Your left-edge House (all) fader is an IDCA capped from -10 to +2 dB for safe room trims.',
        ],
        commonMistake:
          'Dragging an IDCA to Delete wipes it everywhere. Drag to Remove when you only want it off one layer.',
      },
      {
        heading: 'Mute Groups: Two-Finger Double-Tap & Five Blue Keys',
        body: 'Mute Groups silence a whole band section in one touch without disturbing fader levels. Because Mute Groups run inside the SQ-5 engine, they require a live connection to the console.',
        bulletPoints: [
          'Two-finger double-tap anywhere on the mixer to open the Mute Groups popup fast.',
          'On Sunday, tap the five blue right-side VCA keys: Vocals, Band, Drums, Computers, and Pastor/Etc. Lit blue means ON.',
          'A flashing red MUTE light on a strip means a parent Mute Group or DCA is holding it silent.',
        ],
        sundayNote:
          'If a mic will not unmute on its strip, check that its blue right-side VCA key is lit ON first.',
      },
    ],
    quiz: [
      {
        id: 'ms-l3-q1',
        prompt: 'Where do Mixing Station IDCAs live?',
        options: [
          'Inside the Mixing Station app only, sending fader moves over Wi-Fi',
          'Inside the AR2412 stagebox hardware',
          'Inside the SQ-5 hardware DCA 1–8 bank on the physical desk',
          'Inside the musicians’ ME-500 personal mixers',
        ],
        correctIndex: 0,
        explanation:
          'IDCAs are software-only controls inside Mixing Station; the physical SQ-5 desk only knows about hardware DCAs 1–8.',
      },
      {
        id: 'ms-l3-q2',
        prompt: 'What does Ignore -∞ mode do on an IDCA fader?',
        options: [
          'Locks preamp gain on every member channel',
          'Deletes unused channels from the Sunday layer',
          'Leaves faders sitting at -∞ at the bottom while moving active strips',
          'Prevents the five blue mute keys from working',
        ],
        correctIndex: 2,
        explanation:
          'Ignore -∞ keeps channels pulled all the way down at -∞ silent instead of lifting unused mics into the room.',
      },
      {
        id: 'ms-l3-q3',
        prompt: 'Which touch gesture opens the Mute Groups popup from anywhere in Mixing Station?',
        options: [
          'Swipe down from the top battery icon',
          'Two-finger double-tap anywhere on the mixer',
          'Press-and-hold the House (all) fader',
          'Tap the green Dyn/PEQ preview three times',
        ],
        correctIndex: 1,
        explanation:
          'A two-finger double-tap opens Mute Groups anywhere on the surface, complementing your five blue right-side keys.',
      },
      {
        id: 'ms-l3-q4',
        prompt: 'In the Layer Editor, what is the difference between dragging an IDCA to Remove versus Delete?',
        options: [
          'Remove mutes the band; Delete unmutes the band',
          'Remove resets SQ-5 scenes; Delete resets Wi-Fi',
          'They do the exact same thing',
          'Remove takes it off that layer only; Delete erases the IDCA completely',
        ],
        correctIndex: 3,
        explanation:
          'Drag to Remove when cleaning up one layer; only drag to Delete if you want the IDCA permanently erased.',
      },
    ],
  },

  // ============================================================================
  // LESSON 4: Channel View, EQ & RTA
  // ============================================================================
  {
    id: 'ms-channel-view',
    track: 'mixing-station',
    order: 4,
    level: 'Core Operator',
    title: 'Channel View, EQ & Reading the Live RTA',
    shortTitle: 'Channel View, EQ & RTA',
    subtitle:
      'Tap any channel header for Preamp, Gate, EQ, Comp, and Sends — and spot muddy or ringing pitches with RTA Follow.',
    estimatedMinutes: 5,
    tags: ['Channel View', 'PEQ', 'RTA', 'RTA Follow', 'Sends', 'Copy Paste'],
    summaryCard: {
      title: 'Channel View Quick Guide',
      points: [
        'Tap a channel name header (Voc 1, Pastor, Keys) to open Preamp, Gate, EQ, Comp, and Sends.',
        'RTA draws live frequency bars behind the EQ curve showing which pitches are loudest right now.',
        'Turn on RTA Follow so the bars automatically track whichever microphone you open.',
        'Every tab maps directly to the physical SQ-5 Processing screen and Touch & Turn knob.',
      ],
    },
    diagram: 'ms-channel-view',
    diagramTip:
      'Switch between Preamp, Gate, EQ, Comp, and Sends tabs and toggle RTA Follow to watch live frequency bars track the active mic.',
    learningObjectives: [
      'Open Preamp, Gate, EQ, Comp, right-hand Sends, and Copy/Paste from any channel header.',
      'Read an RTA (Real-Time Analyzer) in plain English to spot rumble, mud, or feedback spikes.',
      'Turn on RTA Follow and tie every tablet tab back to physical SQ-5 Processing controls.',
    ],
    sections: [
      {
        heading: 'Tap Any Header for Full Channel Processing',
        body: 'Tap a channel header like Voc 1, Pastor, or Keys to open Channel View. Every tab here mirrors pressing green SEL plus Processing on the physical SQ-5.',
        bulletPoints: [
          'Preamp: sets AR2412 or local mic gain, -20 dB Pad, +48V Phantom, Polarity, and HPF.',
          'Gate & Comp: cleans drum bleed and smooths vocal peaks (keep Gates OFF on Pastor).',
          'Right-hand Sends & Copy/Paste: adjust Aux/FX sends for that strip or copy clean vocal EQ to another singer.',
        ],
        sq5Tip:
          'Dragging a knob in Channel View adjusts the exact same SQ-5 DSP block as the physical Processing keys and Touch & Turn knob.',
      },
      {
        heading: 'What Is an RTA? (Plain English First)',
        body: 'RTA stands for Real-Time Analyzer. Picture live vertical bars behind your EQ curve showing which pitches — deep bass on the left to crisp highs on the right — are loudest right now.',
        bulletPoints: [
          'Tall bars on the far left point to rumble or footsteps — engage HPF to clear them.',
          'A wide hump around 200–400 Hz shows thick mud or boxy tone.',
          'One sharp narrow spike shooting up during a ring pinpoints the exact feedback pitch to cut.',
        ],
        sundayNote:
          'You never have to guess which frequency is ringing — look for the tallest spike on the RTA and dip that exact spot.',
      },
      {
        heading: 'Using RTA Follow Like a Pro',
        body: 'By default, the RTA bars may sit on Main LR even when you inspect one mic. Turning RTA Follow ON switches the bars automatically to whichever microphone header you tap.',
        steps: [
          {
            title: 'Tap a mic header (Voc 1 or Pastor)',
            detail: 'Open the EQ tab to view the 4-band parametric EQ curve.',
          },
          {
            title: 'Enable RTA Follow',
            detail:
              'Now the live bars show only that selected channel, matching the RTA overlay on the SQ-5 PEQ screen.',
          },
          {
            title: 'Cut 2–3 dB over the spike',
            detail:
              'Drag the matching EQ dot down gently until the mud or ring disappears, then listen in the room.',
          },
        ],
        commonMistake:
          'Boosting EQ bands to make a mic louder instead of cutting the problem spike or raising the fader.',
      },
    ],
    quiz: [
      {
        id: 'ms-l4-q1',
        prompt: 'How do you open Preamp, Gate, EQ, and Comp for Voc 1 in Mixing Station?',
        options: [
          'Tap Mute All Musicians!',
          'Press-and-hold the right-side Worship Music layer',
          'Two-finger double-tap the screen',
          'Tap the Voc 1 channel name header',
        ],
        correctIndex: 3,
        explanation:
          'Tapping any channel name header opens full Channel View with Preamp, Gate, EQ, Comp, and right-hand Sends.',
      },
      {
        id: 'ms-l4-q2',
        prompt: 'In plain English, what is an RTA behind the EQ curve?',
        options: [
          'A Wi-Fi signal meter for the booth router',
          'Live bars showing which pitches are loudest or ringing right now',
          'A list of saved SQ-5 scenes',
          'A headphone volume slider for the ME-500 mixers',
        ],
        correctIndex: 1,
        explanation:
          'An RTA (Real-Time Analyzer) displays live frequency bars behind your EQ curve so you can spot rumble, mud, and feedback spikes instantly.',
      },
      {
        id: 'ms-l4-q3',
        prompt: 'What does enabling RTA Follow do while you troubleshoot mics?',
        options: [
          'Automatically raises preamp gain on quiet mics',
          'Mutes every channel except the one you opened',
          'Switches the live RTA bars automatically to whichever channel you open',
          'Copies EQ settings onto all five blue mute keys',
        ],
        correctIndex: 2,
        explanation:
          'RTA Follow locks the live frequency bars to the channel you currently have open, just like the physical SQ-5 PEQ RTA.',
      },
      {
        id: 'ms-l4-q4',
        prompt: 'Which physical SQ-5 workflow matches Mixing Station Channel View?',
        options: [
          'Pressing green SEL on a strip and editing on Processing with Touch & Turn',
          'Flipping the rear power switch to reboot the console',
          'Changing the AR2412 EtherCON cable',
          'Holding Reset while pulling the Master fader down',
        ],
        correctIndex: 0,
        explanation:
          'Channel View is the wireless twin of pressing green SEL and adjusting Preamp, Gate, PEQ, and Comp on the SQ-5 Processing screen.',
      },
    ],
  },

  // ============================================================================
  // LESSON 5: Connect, Re-Gain & Wi-Fi Rescue
  // ============================================================================
  {
    id: 'ms-connect-rescue',
    track: 'mixing-station',
    order: 5,
    level: 'Core Operator',
    title: 'Connect, Migrate, Re-Gain & Wi-Fi Rescue',
    shortTitle: 'Connect, Re-Gain & Rescue',
    subtitle:
      'Connect up to 2 FoH tablets to our standard SQ-5, migrate our Si Impact layout, use Re-Gain safely, and handle Wi-Fi drops.',
    estimatedMinutes: 6,
    tags: ['Network Setup', 'FoH Mode', 'Si Impact Migration', 'Re-Gain', 'Wi-Fi Rescue'],
    summaryCard: {
      title: 'Connection & Rescue Rules',
      points: [
        'Find the IP at SQ-5 Setup → Network Setup, use the SQ license, and cap FoH Mode at 2 tablets.',
        'Stage musicians mix on 8 × ME-500 + 3 × ME-1 via our AR2412 — keep phones off Mixing Station.',
        'Re-Gain tracks only app gain changes and resets on every reconnect.',
        'If tablet Wi-Fi drops, room audio NEVER stops — stay calm and walk to the SQ-5 desk.',
      ],
    },
    diagram: 'ms-sq5-connect',
    diagramTip:
      'Step through SQ-5 Network Setup, FoH 2-tablet limits, Si Impact .msz migration, and Sunday Wi-Fi drop recovery.',
    learningObjectives: [
      'Locate SQ-5 Network Setup, practice in Offline Mode, and keep FoH Mode capped at 2 tablets.',
      'Migrate tablet-default-12-22-26.msz from Soundcraft Si Impact V2.0 to our standard SQ-5.',
      'Apply Re-Gain safely and respond calmly if tablet Wi-Fi disconnects mid-service.',
    ],
    sections: [
      {
        heading: 'SQ-5 Network Setup, License & 2-Tablet FoH Cap',
        body: 'On the physical SQ-5, open Setup → Network Setup to check DHCP or our static IP on the booth router. Live connection requires the Allen & Heath SQ license in Mixing Station.',
        bulletPoints: [
          'FoH Mode cap: connect at most 2 Mixing Station tablets so Wi-Fi stays fast and rock-solid.',
          'No musician phone apps needed — our stage uses 8 × ME-500 + 3 × ME-1 off the AR2412 Monitor port.',
          'Offline Mode: open Mixing Station offline at home to practice layers without touching Sunday sound.',
        ],
        sq5Tip:
          'A static IP on the standard SQ-5 keeps booth tablets reconnecting to the same address every Sunday.',
      },
      {
        heading: 'Migrating Our Si Impact Layout (.msz) to SQ-5',
        body: 'Our church file tablet-default-12-22-26.msz came from our old Soundcraft Si Impact V2.0. Moving it cleanly to our standard SQ-5 takes four quick checks plus a fresh backup.',
        steps: [
          {
            title: 'Remap channel offsets',
            detail:
              'Update each layer strip from old Si Impact numbers to our SQ-5 Local + AR2412 SLink channel layout.',
          },
          {
            title: 'Swap VCAs to SQ-5 DCAs',
            detail:
              'Replace old Si Impact VCA tiles with SQ-5 Hardware DCAs 1–8 across every Sunday layer.',
          },
          {
            title: 'Rebuild House (all) IDCA',
            detail:
              'Re-link the left House (all) IDCA to active SQ-5 channels and verify its -10 to +2 dB limit.',
          },
          {
            title: 'Export and import .msz backup',
            detail:
              'Export a clean dated SQ-5 .msz file and import that exact backup onto our second booth tablet.',
          },
        ],
      },
      {
        heading: 'Re-Gain Safety Rules',
        body: 'Re-Gain automatically counter-moves channel faders when you adjust preamp gain inside Mixing Station so room loudness stays steady. Respect its three strict limits.',
        bulletPoints: [
          'Works ONLY on gain changes made inside Mixing Station — turning physical SQ-5 gain knobs is not tracked.',
          'Resets completely every time the tablet disconnects and reconnects to the SQ-5.',
          'Watch the red limit lines on the gain bar — once a fader hits its ceiling, compensation stops.',
        ],
        commonMistake:
          'Adjusting preamp gain on the physical SQ-5 desk while expecting Mixing Station Re-Gain to trim faders for you.',
      },
      {
        heading: 'Sunday Wi-Fi Drop? Room Audio Never Stops',
        body: 'If your iPad freezes or loses Wi-Fi mid-song, stay calm. Every mic, speaker, and ME mixer keeps running inside our SQ-5 and AR2412 — the tablet is strictly a remote control.',
        bulletPoints: [
          'If sliders seem stuck, check top-left LR Mix and Mute All Musicians! before assuming a network drop.',
          'If Wi-Fi truly dropped, walk calmly to the physical SQ-5 desk and mix on the motorized faders.',
          'Reconnect the tablet to the booth 5 GHz Wi-Fi during a quiet prayer or transition.',
        ],
        sundayNote:
          'Learning the physical SQ-5 desk first means you can finish any service smoothly even with zero iPads online.',
      },
    ],
    quiz: [
      {
        id: 'ms-l5-q1',
        prompt: 'Where do you view or set DHCP versus a static IP on the physical SQ-5?',
        options: [
          'Utility → AMM',
          'Setup → Network Setup',
          'Scenes → Channel Safes',
          'I/O → Outputs',
        ],
        correctIndex: 1,
        explanation:
          'Setup → Network Setup shows the SQ-5 IP address and lets you configure DHCP or a fixed static IP for booth tablets.',
      },
      {
        id: 'ms-l5-q2',
        prompt: 'What is our church limit for Mixing Station tablets in FoH Mode?',
        options: [
          '2 tablets max (musicians mix on 8 × ME-500 + 3 × ME-1 over AR2412)',
          'Up to 15 phones plus 4 tablets simultaneously',
          'Only 1 tablet, and only in Offline Mode',
          'Unlimited congregation phones on sanctuary Wi-Fi',
        ],
        correctIndex: 0,
        explanation:
          'Keep FoH Mode capped at 2 tablets max; stage musicians already have dedicated 8 × ME-500 + 3 × ME-1 hardware mixers.',
      },
      {
        id: 'ms-l5-q3',
        prompt: 'Which statement about Mixing Station Re-Gain is true?',
        options: [
          'It stays saved inside the SQ-5 even after the iPad shuts off',
          'It tracks preamp gain knobs turned on the physical SQ-5 desk',
          'It ignores red limit lines so faders can move infinitely',
          'It only tracks app gain changes and resets on every reconnect',
        ],
        correctIndex: 3,
        explanation:
          'Re-Gain works only from gain moves made inside Mixing Station, stops at red limit lines, and resets whenever you reconnect.',
      },
      {
        id: 'ms-l5-q4',
        prompt: 'Your Mixing Station iPad loses Wi-Fi during the middle of a worship chorus. What happens to sanctuary sound?',
        options: [
          'All sanctuary speakers mute immediately until Wi-Fi returns',
          'The AR2412 stagebox reboots and drops the ME-500 mixers',
          'Room audio keeps playing normally — walk calmly to the physical SQ-5 desk',
          'Every channel jumps to +10 dB full volume',
        ],
        correctIndex: 2,
        explanation:
          'Mixing Station is only a remote control. Audio stays 100% live in the SQ-5 and AR2412, so walk to the desk and keep mixing.',
      },
    ],
  },
];
