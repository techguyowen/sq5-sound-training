import type { Lesson } from '../types/domain';

export const FUNDAMENTALS_LESSONS: Lesson[] = [
  {
    id: 'fund-zero-sound-flow',
    track: 'fundamentals',
    order: 1,
    level: 'Absolute Basics',
    title: 'Live Sound 101: Follow a Voice from Stage to Sanctuary',
    shortTitle: 'Sound Flow 101',
    subtitle:
      'Understand the 5 building blocks of every church sound system in plain English—before touching a single decibel formula or EQ curve.',
    estimatedMinutes: 10,
    tags: ['Signal Flow', 'Audio Chain', 'FOH', 'In-Ear Monitors', 'Livestream', 'Booth Etiquette'],
    personas: ['beginner'],
    summaryCard: {
      title: 'Lesson 1 Cheat Sheet: Follow the Sound',
      points: [
        'Every church sound system follows 5 links: Source → Mic/Wireless/DI → Stagebox & SLink (or Local XLRs) → SQ-5 Mixer → Amps & Speakers.',
        'Check the right-side Mix Select column before moving any slider: LR (White/Cyan) = sanctuary room, Aux (Blue) = monitors or livestream.',
        'Clarity beats loudness: if lyrics feel buried, try nudging thick guitars or synth pads down before pushing vocals higher.',
        'Power ON stage-to-speakers (speakers last), power OFF in reverse (speakers first), and always mute before unplugging.',
      ],
    },
    learningObjectives: [
      'Trace a voice or instrument through all 5 links of the church audio chain from the stage to the sanctuary speakers.',
      'Explain why the SQ-5 runs three separate mixes at the same time: the room (LR), the band’s in-ear monitors (Aux), and the livestream.',
      'Judge a Sunday mix by speech clarity, comfortable singing volume, and smooth transitions rather than sheer loudness.',
      'Practice calm booth habits: listening without headphones on, watching the stage for cues, and muting before anyone unplugs.',
    ],
    relatedMissionId: 'lab-basic-first-sound',
    diagram: 'signal-flow',
    diagramTip:
      'Click each stage from Input Socket to Output Patch in order to follow a voice across the mixer and spot exactly where signal stops if a mic goes quiet.',
    sections: [
      {
        heading: 'The 5-Link Audio Chain (Every Sound System on Earth)',
        body: 'A church sound booth looks intimidating because an SQ-5 has dozens of buttons, lights, and moving sliders. Underneath all of that, every sound system follows one simple 5-step path from left to right. Before we trace it, here are three stage words you will hear every Sunday: a DI Box (Direct Box) is a small metal floor box that converts a guitar, bass, or keyboard signal so it can travel long distances cleanly on a mic cable; a stagebox is the black box on stage where all the stage mic cables plug in; and SLink is the single heavy-duty network cable that carries every channel from that stagebox back to the SQ-5. (Smaller churches often start even simpler—plugging a cajón, keys, and a couple of vocal mics straight into the Local XLR jacks on the back of the SQ-5 with no stagebox at all, and wireless beltpacks simply hand off to a receiver box before entering the desk.) If any single link below is unplugged, switched off, or muted, no sound reaches the room.',
        specTable: {
          headers: ['Link in the Chain', 'Plain-English Job', 'What Happens If This Link Fails?'],
          rows: [
            [
              '1. Source (Voice or Instrument)',
              'The pastor speaking, a singer singing, a drum or cajón being played, or a guitar/keyboard onstage.',
              'Nothing enters the system yet—a shy soundcheck whisper gives you bad settings once real singing starts.',
            ],
            [
              '2. Mic, Wireless (Beltpack → Receiver) or DI Box',
              'Turns moving air (a voice, via wired mic or wireless beltpack → receiver) or an instrument pickup (guitar/keys via DI) into a tiny electrical signal.',
              'Dead battery, muted beltpack, lost receiver RF, or unplugged guitar means zero signal enters the cable.',
            ],
            [
              '3. Stagebox & SLink (or Local XLRs)',
              'The stagebox sends stage mics over one SLink network cable—or smaller churches plug vocal mics, cajón, and keys straight into Local XLRs on the rear of the SQ-5.',
              'If the stagebox loses power or the SLink cable unplugs, all stagebox channels go silent at once.',
            ],
            [
              '4. SQ-5 Mixer (The Booth)',
              'Boosts tiny signals to a healthy level, cleans up mud, blends volumes with sliders (faders), and sends separate mixes out.',
              'If a channel is Muted, its slider is all the way down, or Main LR is turned down, the signal stops at the desk.',
            ],
            [
              '5. Amplifiers & Speakers',
              'Takes the finished mix from the SQ-5, powers up the loudspeakers, and pushes real sound waves out across the seats.',
              'Your SQ-5 meters bounce happily in the booth, yet the sanctuary stays completely quiet.',
            ],
          ],
        },
        sq5Tip:
          'Whenever a mic isn’t working, trace the 5 links in order from stage to speakers instead of pressing random buttons. Checking whether green lights bounce on the SQ-5 channel meter tells you right away if the problem is on stage (Links 1–3) or at the mixer and speakers (Links 4–5).',
        sundayNote:
          'Always turn power ON in signal-flow order (stagebox and SQ-5 first, main speakers/amplifiers last) and turn power OFF in reverse order (speakers OFF first, SQ-5 last). That one habit prevents scary loud thumps through the sanctuary speakers.',
      },
      {
        heading: 'Three Different Mixes Happening at Once (Room vs. Musicians vs. Livestream)',
        body: 'New volunteers often assume the sliders on the SQ-5 only control the big speakers hanging in the room. In reality, your mixer acts like a kitchen serving three different dining tables from the same ingredients. Every microphone coming off the stage gets split inside the SQ-5 so each audience hears exactly what they need. Two quick terms help here: FOH stands for Front of House (the sound inside the main sanctuary), and Aux stands for Auxiliary mix (a separate side mix built for musicians or online viewers).',
        bulletPoints: [
          '1. Front of House (Main LR Mix): This is what you and the congregation hear in the sanctuary seats. When the White/Cyan LR button on the right side of the SQ-5 is lit, the physical sliders control the room mix.',
          '2. In-Ear Monitors / Stage Monitors (Aux Mixes): Singers and musicians wear earpieces (or use floor speakers) so they can hear themselves and a metronome click track in time. Their mix is completely separate—the drummer might ask for lots of click and bass in their ears without the congregation ever hearing that click.',
          '3. Livestream Mix (Broadcast Aux): People watching at home on a phone or TV cannot hear the real drums or guitar amps echoing in your room. Their dedicated mix needs extra drum mics, piano, and a pair of room mics so worship feels alive instead of hollow.',
        ],
        sq5Tip:
          'Look at the far-right vertical Mix Select column (top to bottom: FX 1–4 → LR → Mix 1–4 → Mix 5–12): LR (beside the Master scribble strip) glows bright white/cyan-blue when active, while Aux 1, Aux 2, and Aux 3 light Blue. Before moving any slider, glance right and confirm LR is glowing so you know you are mixing for the sanctuary and not accidentally changing a singer’s earpiece mix!',
        commonMistake:
          'Leaving an Aux Mix button selected after helping a musician with their monitors, then pulling sliders down thinking you are mixing the room—only to watch the band grab their ears on stage because their monitors just vanished.',
      },
      {
        heading: 'Clarity Beats Loudness Every Single Sunday',
        body: 'You do not need golden studio ears to mix a great Sunday service. Nobody walks out to the parking lot saying, "Wow, that 250-Hertz cut on the snare drum was impressive!" People notice whether they felt distracted or whether they could sing along and hear every word of the message without straining. (One quick keyboard word before we jump in: a synth pad—often just called a "pad"—is a soft, sustained keyboard sound that holds gentle chords underneath singing or prayer. Later you will also meet a different "Pad" button that lowers loud signals.)',
        bulletPoints: [
          'Every word effortless to understand: From the front row to the back seats under the balcony, the pastor’s voice and the worship leader’s lyrics should sit clearly on top without sounding piercing or sharp.',
          'Supportive worship volume, never painful: A great worship mix wraps around the congregation so people feel comfortable singing out loud. If folks can’t hear their own voice at all—or if older members are wincing—pull the band back slightly.',
          'Invisible transitions: Unmuting the pastor’s mic three seconds before they speak, fading a gentle synth pad smoothly after prayer, and muting unused band mics once musicians step away keeps everyone focused on the service rather than the sound booth.',
        ],
        sundayNote:
          'If the mix suddenly feels cluttered during a big chorus, resist the urge to push every slider higher. Pulling the thickest rhythm guitar or keyboard synth pad down just a nudge often reveals the lead vocal immediately without making the room louder.',
      },
      {
        heading: 'Booth Etiquette & The Volunteer Mindset',
        body: 'The best church sound techs are calm, observant teammates. Musicians and pastors perform better when they look back at the booth and see someone paying attention with a steady hand.',
        steps: [
          {
            title: 'Take Headphones Off Once You Check a Channel',
            detail:
              'Headphones are great for checking one soloed instrument or checking the livestream during rehearsal, but you cannot mix the sanctuary while wearing headphones. Keep your ears open to the real air in the room.',
          },
          {
            title: 'Keep Your Eyes on the Stage, Not Buried in the Screen',
            detail:
              'Watch people’s hands and feet! You will spot a pastor reaching for a handheld mic, a worship leader stepping back from their stand, or an acoustic guitarist reaching down to unplug five seconds before trouble happens.',
          },
          {
            title: 'Mute First Before Anyone Plugs or Unplugs',
            detail:
              'Yanking a cable out of a live guitar or microphone sends an explosive POP through the main speakers. Always press the red MUTE button on that channel before anyone connects or disconnects stage gear.',
          },
          {
            title: 'Make Smooth, Gentle Moves',
            detail:
              'Unless you are stopping a sudden feedback squeal, move sliders smoothly over two or three seconds like a dimmer switch rather than snapping them up and down.',
          },
        ],
        commonMistake:
          'Staring at the glowing touchscreen for two minutes straight while the pastor walks up to the pulpit on a muted microphone. Watch the stage first during every transition!',
      },
    ],
    quiz: [
      {
        id: 'fund-zsf-q1',
        prompt: 'Which order traces a voice or instrument correctly through all 5 links of a church sound system?',
        options: [
          'Source → SQ-5 Mixer → Stagebox & SLink → Microphone or DI Box → Amplifiers & Speakers',
          'Microphone or DI Box → Source → Stagebox & SLink → Amplifiers & Speakers → SQ-5 Mixer',
          'Source → Microphone or DI Box → Stagebox & SLink → SQ-5 Mixer → Amplifiers & Speakers',
          'Stagebox & SLink → Microphone or DI Box → Source → SQ-5 Mixer → Amplifiers & Speakers',
        ],
        correctIndex: 2,
        explanation:
          'Sound starts at the person or instrument on stage, converts into electricity at the mic or DI box, rides the stagebox SLink cable to the SQ-5 mixer, and finishes at the amplifiers and speakers.',
      },
      {
        id: 'fund-zsf-q2',
        prompt: 'Before adjusting the volume of the main sanctuary speakers, which Mix Select button on the right side of the SQ-5 should be lit?',
        options: [
          'LR (White/Cyan — the Front-of-House sanctuary mix)',
          'Aux 1 (Blue — the worship leader’s earpiece mix)',
          'FX 1 (Blue — the shared vocal reverb send, above LR)',
          'PAFL (Amber — the booth headphone listen bus)',
        ],
        correctIndex: 0,
        explanation:
          'When LR is selected, the sliders control the main sanctuary speakers. When an Aux button is selected, those same sliders switch over to controlling a monitor or livestream mix.',
      },
      {
        id: 'fund-zsf-q3',
        prompt: 'Why do churches send online viewers a separate livestream mix instead of copying the exact sanctuary speaker mix?',
        options: [
          'Because copying Main LR keeps the Pastor out of the livestream feed',
          'Because Main LR stays slightly quieter during worship than a USB-B send',
          'Because adding extra snare and bass in Main LR improves YouTube mono audio',
          'Because home viewers cannot hear the real drums, amps, and singing',
        ],
        correctIndex: 3,
        explanation:
          'In the sanctuary, real acoustic drums and congregation voices fill the air naturally. Online viewers only hear what reaches the microphones, so their dedicated mix needs fuller drums, instruments, and room mics.',
      },
      {
        id: 'fund-zsf-q4',
        prompt: 'As worship finishes, you notice the acoustic guitarist bending down to unplug their cable before leaving the stage. What is the best immediate step?',
        options: [
          'Turn the acoustic guitar preamp gain down halfway before unplugging',
          'Press MUTE on the guitar channel before the cable leaves the jack',
          'Switch the SQ-5 Mix Select from White/Cyan LR over to Blue Aux 1',
          'Press PAFL on the guitar channel and put on your booth headphones',
        ],
        correctIndex: 1,
        explanation:
          'Watching the stage lets you press MUTE before the plug leaves the guitar jack, protecting the congregation and speakers from a jarring pop.',
      },
    ],
  },

  {
    id: 'fund-zero-cables-inputs',
    track: 'fundamentals',
    order: 2,
    level: 'Absolute Basics',
    title: 'Cables, Plugs & Stage Gear 101: XLR, 1/4-Inch & DI Boxes',
    shortTitle: 'Cables & DI Boxes',
    subtitle:
      'Tell every cable on a church stage apart in 2 seconds, plug instruments in safely, and avoid loud buzzes, pops, and damaged laptops.',
    estimatedMinutes: 11,
    tags: ['XLR', 'TS vs TRS', 'DI Box', 'Balanced Audio', 'Ground Lift', 'Stage Safety'],
    personas: ['beginner'],
    summaryCard: {
      title: 'Lesson 2 Cheat Sheet: Stage Cables & Safety',
      points: [
        'Count pins and rings: XLR has 3 pins/holes (mic cable); 1/4" TS has 1 black ring (guitar); 1/4" TRS has 2 black rings (balanced or stereo).',
        'Keep unbalanced 1/4" guitar cables under 15 feet on stage, then convert to hum-canceling XLR with a DI Box.',
        'Use a Passive Stereo DI with +48V Phantom Power OFF for laptops and media playback—never a direct 3.5mm-to-XLR adapter.',
        'Mute first, press the XLR release tab before unplugging, and coil cables over-under (never around your elbow).',
      ],
    },
    learningObjectives: [
      'Identify XLR, 1/4-inch TS (instrument), 1/4-inch TRS (balanced/stereo), and EtherCON SLink cables at a glance.',
      'Explain in plain English why long guitar cables pick up hum while 3-pin XLR cables stay dead quiet across the whole building.',
      'Connect guitars and keyboards through a DI Box and know when to press its Pad (-15 dB) or Ground Lift switches.',
      'Follow the 4-step safe plugging and over-under cable care routine so stage gear never pops or breaks.',
    ],
    diagram: 'cables-plugs',
    diagramTip:
      'Click XLR, 1/4" TS, 1/4" TRS, and EtherCON to count pins and insulator rings, then toggle Unbalanced vs. Balanced below to see how XLR cancels 60 Hz hum.',
    sections: [
      {
        heading: 'Meet the Big Three Church Cables (XLR, 1/4-Inch TS, 1/4-Inch TRS)',
        body: 'Walk onto any church stage and 95% of the audio cables you pick up will be one of three plugs—plus one armored network cable connecting the stagebox back to the SQ-5. Knowing which plug is in your hand takes two seconds: count the pins on round plugs, or count the thin black insulating rings near the metal tip of 1/4-inch plugs. One quick term before the chart: "stereo" simply means two matching Left and Right audio channels traveling together (just like a pair of headphones or the Left and Right outputs of a keyboard).',
        specTable: {
          headers: ['Cable Name', 'How to Spot It in 2 Seconds', 'Where You Use It on Sunday'],
          rows: [
            [
              'XLR (Mic Cable)',
              'Round metal plug with 3 pins on one end and 3 holes on the other; clicks and locks into place.',
              'Every vocal/drum microphone, wireless receiver outputs, DI box outputs, and powered speakers.',
            ],
            [
              '1/4-Inch TS (Instrument)',
              'Metal guitar-style plug with ONE black ring near the tip (dividing Tip and Sleeve).',
              'Short runs (under 15 ft) from an acoustic guitar, bass guitar, or keyboard into a stage DI box.',
            ],
            [
              '1/4-Inch TRS (Balanced / Stereo)',
              'Looks like a guitar plug, except it has TWO black rings near the tip (Tip, Ring, Sleeve).',
              'Headphones, stereo headphone packs, or balanced line connections between pro audio rack gear.',
            ],
            [
              'EtherCON (Shielded Cat5e/Cat6)',
              'A rugged computer network cable armored inside a locking round XLR-style metal shell.',
              'Connects the SQ-5 SLink port in the booth to our digital stagebox (AR2412, 24×12 over 48 kHz dSNAKE) on stage.',
            ],
          ],
        },
        sq5Tip:
          'Notice how an XLR cable flows in one direction: the end with 3 holes plugs into the microphone, and the end with 3 metal pins always points toward the stagebox and the SQ-5 mixer ("pins point in the direction the sound travels").',
        commonMistake:
          'Grabbing a thick 1/4-inch speaker cable (meant for high-wattage guitar amp heads) and using it as an instrument cable. Unshielded speaker wire has no foil wrap against interference and will buzz loudly if plugged into a guitar and DI box!',
      },
      {
        heading: 'Why Long Guitar Cables Buzz (Balanced vs. Unbalanced in Plain English)',
        body: 'Why can’t a guitarist just buy a 100-foot guitar cable and plug straight from the stage all the way back to the sound booth? Because a regular 1/4-inch TS guitar cable is "unbalanced"—it only has one signal wire wrapped in a ground shield. Past 15 to 20 feet, that single wire acts like a radio antenna, soaking up low electrical hum from stage dimmers, power cords, and LED walls while losing crisp high notes. You will often see that wall-power hum labeled "60 Hz"—Hz stands for Hertz (cycles of vibration per second), which measures pitch; 60 Hz is a deep bass hum tied to North American wall outlets.',
        bulletPoints: [
          'How an XLR cable cancels out hum ("Balanced Audio"): Inside a 3-pin XLR cable are two twin signal wires plus a ground shield. One wire carries the normal audio wave, and the twin wire carries an upside-down mirror copy. Any electrical buzz picked up along a 150-foot run hits both wires equally. When the cable reaches the SQ-5, the mixer flips the mirror wire right-side up—which doubles your good music and cancels the matching hum right out to silence!',
          'The 15-Foot Rule on Stage: Keep unbalanced 1/4-inch TS instrument cables to 10–15 feet max on stage, then convert them to a balanced XLR cable right at the player’s feet using a DI Box.',
        ],
        sundayNote:
          'If you ever see a 30-foot guitar cable snaking across the platform without a DI box and hear a steady hum, swapping in a short 10-foot cable into a DI box will almost always make the noise vanish.',
      },
      {
        heading: 'What Is a DI Box & When Do You Need One?',
        body: 'Remember from Lesson 1 that a DI Box (Direct Injection Box) is a tough, palm-sized metal brick on the stage floor next to acoustic guitarists, bass players, keyboardists, and presentation laptops. It translates a delicate 1/4-inch instrument cable into a tough, hum-free, balanced XLR mic signal for the stagebox. Two helpful words before checking the switches below: a "condenser" mic is a sensitive, detailed style of microphone (common on choirs, pastor headsets, and drum overheads) that needs power to work; and "+48V" (also called phantom power) is a gentle 48-volt DC power feed that the SQ-5 can send up an XLR cable to wake up condenser mics and Active DI boxes.',
        bulletPoints: [
          'Passive DI vs. Active DI: A Passive DI needs no power at all—great for strong sources like keyboards and media laptops. An Active DI has tiny electronics inside to keep acoustic and bass guitar pickups sounding full and warm, so it needs +48V turned on at the SQ-5 channel (or a 9V battery inside) to wake up.',
          'The PAD Button (-15 dB or -20 dB): Unlike a soft keyboard "synth pad" sound, a DI Pad button is a volume-reduction switch. Loud keyboards and drum machines can overload the DI box itself, sounding crunchy even when you turn the SQ-5 down. Pushing the PAD button in drops the signal safely by 15 dB before it leaves the box.',
          'The GROUND LIFT Button (GND / LIFT): Plugging a keyboard or laptop into wall power and the sound system at the same time can create a humming "ground loop" at 60 Hz between the two devices. Pressing GND LIFT disconnects the audio cable’s shield ground inside the DI box, stopping the hum instantly while keeping the wall power plug completely safe.',
        ],
        sq5Tip:
          'If an acoustic guitar or bass plugged into an Active DI box shows dead silence during line check (testing each stage input one at a time before rehearsal), check the SQ-5 Processing > Preamp screen first: nine times out of ten, that channel simply needs +48V turned on.',
      },
      {
        heading: 'Safe Plugging, Unplugging & Cable Care Rules',
        body: 'Good stage habits protect expensive speakers, save laptops from electrical damage, and stop cables from turning into knotted spaghetti in the storage bin.',
        steps: [
          {
            title: '1. Confirm the Channel Is Muted at the SQ-5 First',
            detail:
              'Before touching any mic, DI box, or guitar jack on stage, verify with the booth—or check on SQ-MixPad (Allen & Heath’s remote-control app for iPad, Android, macOS, and Windows)—that the red MUTE light is ON for that channel. No exceptions!',
          },
          {
            title: '2. Keep +48V Phantom Power OFF on Laptops, Phones & Wireless Receivers',
            detail:
              'Never plug a phone or laptop mini headphone jack (3.5 mm) directly into an XLR socket with +48V turned on—it can permanently fry the laptop’s sound card. Always run laptops through a passive stereo DI box with +48V OFF.',
          },
          {
            title: '3. Push Until XLR Clicks—and Press the Release Tab to Unplug',
            detail:
              'Push XLR connectors straight in until you feel a firm metal click. When unplugging from a microphone or stagebox socket, press the small silver thumb tab ("PUSH") first; yanking without pressing the latch bends locking pins.',
          },
          {
            title: '4. Coil Cables Over-Under (Never Wrap Around Your Elbow!)',
            detail:
              'Wrapping mic cables tightly around your forearm and elbow twists the delicate copper wires inside like a corkscrew until they crack and crackle. Alternate one normal loop ("over") and one reverse-flipped loop ("under") so the cable drops flat next Sunday.',
          },
        ],
        commonMistake:
          'Plugging a church presentation laptop straight into the stagebox with a cheap 3.5mm-to-XLR adapter cable instead of a proper passive stereo DI box—inviting both loud ground buzz and possible hardware damage if +48V is left on.',
      },
    ],
    quiz: [
      {
        id: 'fund-zci-q1',
        prompt: 'You grab two 1/4-inch cables from the bin: Cable A has ONE black ring near the tip, and Cable B has TWO black rings. What are they?',
        options: [
          'Cable A is a balanced stereo TRS cable; Cable B is an unbalanced TS guitar cable',
          'Cable A is unbalanced TS (guitar); Cable B is balanced/stereo TRS',
          'Cable A is a mono speaker cable; Cable B is a stereo unbalanced guitar cable',
          'Cable A is a digital SLink patch cable; Cable B is an analog TS instrument cable',
        ],
        correctIndex: 1,
        explanation:
          'One black ring divides Tip and Sleeve (TS, unbalanced instrument cable for guitars or mono keys). Two black rings divide Tip, Ring, and Sleeve (TRS, used for balanced line runs or stereo headphones).',
      },
      {
        id: 'fund-zci-q2',
        prompt: 'Why do we place a DI Box near an acoustic guitarist instead of running a 100-foot 1/4-inch guitar cable straight to the booth?',
        options: [
          'Because a DI box adds compression and vocal warmth automatically',
          'Because active pickups need a transformer to lower volume into the SQ-5',
          'Because the stagebox only accepts stereo TRS plugs on vocal channels',
          'Because long unbalanced cables hum; a DI converts to balanced XLR',
        ],
        correctIndex: 3,
        explanation:
          'Unbalanced 1/4-inch cables act like antennas past 15–20 feet. A DI box converts the guitar right on stage into a balanced 3-pin XLR signal that cancels out hum across long runs.',
      },
      {
        id: 'fund-zci-q3',
        prompt: 'When a keyboard plugs into both a stage DI box and wall power, a steady low 60 Hz hum appears. Which DI switch fixes it safely?',
        options: [
          'The Ground Lift (GND / LIFT) switch on the DI box',
          'The -15 dB Pad switch on the front of the DI box',
          'The +48V Phantom Power button on the SQ-5 preamp screen',
          'The polarity flip button on the main sanctuary speaker',
        ],
        correctIndex: 0,
        explanation:
          'Pressing Ground Lift breaks the humming audio-shield loop between the two devices while keeping the 3-prong AC wall power safety ground 100% intact.',
      },
      {
        id: 'fund-zci-q4',
        prompt: 'What is the safest way to connect a presentation laptop to the sound system for sermon videos?',
        options: [
          'Use a 3.5mm-to-XLR adapter with +48V ON so the laptop audio gets extra headroom',
          'Plug a 3.5mm-to-XLR adapter straight in and keep the channel unmuted to test audio',
          'Mute the channel, verify +48V is OFF, and route through a passive stereo DI box',
          'Unmute the channel first and turn preamp gain up before plugging the laptop in',
        ],
        correctIndex: 2,
        explanation:
          'Muting prevents pops, keeping +48V OFF protects the laptop’s headphone circuitry, and using a passive stereo DI box isolates ground hum cleanly.',
      },
    ],
  },

  {
    id: 'fund-zero-feel-sound',
    track: 'fundamentals',
    order: 3,
    level: 'Absolute Basics',
    title: 'Hear It First: Volume, Pitch, Tone & Mud Before Decibel Math',
    shortTitle: 'Ear Basics',
    subtitle:
      'Build everyday listening intuition for bass, mids, treble, muddy voices, and smooth compression—using your ears before meeting decibel formulas.',
    estimatedMinutes: 10,
    tags: ['Ear Training', 'Tone', 'Bass Mid Treble', 'Mud', 'Compression', 'Web Audio Lab'],
    personas: ['beginner'],
    summaryCard: {
      title: 'Lesson 3 Cheat Sheet: Trust Your Ears First',
      points: [
        'Volume is how loud a sound feels; pitch is low vs. high; tone (EQ) is the balance of bass, mids, and treble.',
        'Low bass rumble causes boom, low-mids sound muddy like a blanket, upper-mids help words cut through, and sharp highs pierce the ears.',
        'Compression works like a gentle hand turning down sudden shouts so quiet whispers stay easy to hear without ear fatigue.',
        'Play with the Web Audio Ear Lab below at low headphone volume before reading the decibel math in Lesson 5.',
      ],
    },
    learningObjectives: [
      'Explain the plain-English difference between volume, pitch, and tone using everyday examples.',
      'Spot the sound of bass rumble, muddy low-mids, boxy mids, harsh upper-mids, and piercing "S" sounds by ear.',
      'Describe what compression sounds like when it is gentle and helpful versus overdone and squashed.',
      'Use the interactive Web Audio Ear Lab below to hear bass, mid, treble, and dynamic changes firsthand.',
    ],
    diagram: 'audio-ear-lab',
    diagramTip:
      'Start on Live Audition with Pink Noise or Speech Formant, click Play Audio at low volume, and toggle A/B Bypass while dragging EQ controls—then switch to Ear Training Quiz.',
    sections: [
      {
        heading: 'Three Everyday Words: Volume, Pitch & Tone',
        body: 'Before you ever worry about electrical formulas or decibel scales (those show up in Lesson 5 once your ears feel at home), live sound really boils down to three things your ears already understand from a car radio. Volume is simply how loud or soft a sound feels. Pitch is whether a note sits low like a bass drum or high like a whistle. Tone is the recipe of low, middle, and high pitches mixed together—it is why a pastor’s deep voice and a bright acoustic guitar sound totally different even playing the exact same volume.',
        bulletPoints: [
          'Bass (Low tones): The rumble you feel in your chest—kick drums, bass guitar, deep vocal warmth, and unwanted footsteps vibrating up a microphone stand.',
          'Mids (Middle tones): The heart of human speech and singing. Your brain relies on the middle tones to recognize vowels, consonants, and every word of the sermon.',
          'Treble (High tones): Crispness, air, cymbal shimmer, and sharp "S", "T", and "K" sounds. Too little feels dull; too much feels sharp and tiring on the ears.',
          'Why "loud" is not the same as "clear": Turning up a muddy voice just gives you louder mud. Cleaning up the tone lets people hear every word comfortably at lower volume.',
        ],
        sundayNote:
          'When someone walks back to the booth and says, "It sounds like the pastor is talking under a blanket," they are describing missing treble or too much muddy low-mid tone—not necessarily a volume slider sitting too low!',
      },
      {
        heading: 'Translate Complaints Straight to Your Ears (No Math Required)',
        audioDemo: 'vocal-mud',
        body: 'Every church volunteer starts out hearing a problem without knowing the fancy sound-engineer word for it. Use this plain-English decoder to match what you hear in the sanctuary to the right tone region—the same zones you will later shape with the SQ-5 EQ (tone controls).',
        specTable: {
          headers: ['What It Sounds Like', 'Tone Region', 'Plain-English Fix'],
          rows: [
            [
              'Foot thumps, table bumps, booming "P" breaths',
              'Deep Bass / Rumble',
              'Gently trim the very lowest rumble out of speaking mics and guitars so only kick and bass use that floor space.',
            ],
            [
              'Muddy, woolly, "talking through a thick blanket"',
              'Low-Mids',
              'Pull down a small slice of the lower-middle warmth so the voice opens up immediately.',
            ],
            [
              'Boxy, honky, like talking inside a cardboard box',
              'Middle (Mids)',
              'Gently scoop a bit of the nasal center tone so the mic sounds natural and open again.',
            ],
            [
              'Piercing, edgy, makes older ears flinch on loud notes',
              'Upper-Mids',
              'Ease back the sharp bite where the ear is most sensitive—just a tiny turn makes a huge difference.',
            ],
            [
              'Sharp spitting "S" and "T" sounds on headsets',
              'Low Treble (Sibilance)',
              'Tuck down just those sharp "S" bursts without dulling the airy sparkle above them.',
            ],
          ],
        },
        commonMistake:
          'Cranking the bass and treble knobs up at the same time to make a mix feel "exciting." On a quiet song it feels impressive for ten seconds, but across a 40-minute service the booming low end and bright highs tire everyone out.',
      },
      {
        heading: 'What Does "Dynamics & Compression" Actually Sound Like?',
        body: 'Real people do not speak or sing at one steady volume. A pastor might whisper a tender story and then shout a punchline two seconds later. "Dynamics" simply means the gap between the softest moment and the loudest moment. A compressor is a built-in helper that listens to that voice like a fast, polite hand on the volume slider—leaving normal speaking untouched, then gently tucking sudden shouts down so nobody in the front row jumps out of their seat.',
        bulletPoints: [
          'What healthy, gentle compression sounds like: You do not notice the compressor working at all! Every quiet sentence stays easy to follow, and big emotional moments sound strong and controlled rather than spiky.',
          'What too much compression sounds like: The voice feels flat, squeezed, or breathless—and during quiet pauses, you suddenly hear air-conditioning hiss or room echo rising back up behind the speaker.',
          'Meet the word "transient": That is simply the quick first snap of a drumstick hitting a snare or a pick plucking a guitar string. Giving a compressor a moment before it clamps down lets that natural snap stay lively.',
        ],
        sq5Tip:
          'Before worrying about compressor numbers, listen for one thing: does a quiet phrase disappear while the loud chorus hurts your ears? If yes, gentle compression smooths that gap without flattening the life out of the music.',
      },
      {
        heading: 'How to Use the Interactive Web Audio Ear Lab Below',
        body: 'Reading about bass, mud, and compression helps—hearing them for yourself locks it in permanently. Right below this lesson sits the interactive Web Audio Ear Lab built into your browser. Take three quiet minutes with headphones (or low speaker volume) to train your ears before moving on to Lesson 4 and the decibel math in Lesson 5.',
        steps: [
          {
            title: '1. Start at Low Volume & Play One Sound First',
            detail:
              'Keep your computer or headphone volume gentle before hitting play. Listen to the neutral sound for a few seconds so your ears know what "normal and flat" feels like.',
          },
          {
            title: '2. Adjust HPF, EQ Bands, and Volume with A/B Bypass',
            detail:
              'Switch sources (Pink Noise, Speech Formant, Drum Pulse for kick/snare punch, or 60 Hz Hum on an acoustic guitar chord), drag the HPF, LF/LM/HM/HF EQ bands, and Volume, and toggle A/B Bypass to hear tone changes versus pure loudness.',
          },
          {
            title: '3. Toggle Bass, Mid-Mud & Treble Boosts/Cuts',
            detail:
              'Push the low-mids up to hear that cloudy "blanket" mud on voice, acoustic guitar, or keys, then pull them slightly down and hear clarity pop back in—without raising the overall volume at all!',
          },
          {
            title: '4. Compare Uncompressed vs. Gently Smoothed Dynamics',
            detail:
              'Listen on Speech Formant or Drum Pulse to how soft-then-loud hits even out under compression (preserving kick punch while calming sharp spikes). Notice the sweet spot versus pushing too far until it sounds squashed.',
          },
        ],
        sundayNote:
          'You will hear people say "dB" (decibels) starting in Lesson 5—think of dB simply as the measuring ruler on a soundboard for the exact loudness changes your ears just heard. Now you have the sound inside your head before the math ever hits the page!',
      },
    ],
    quiz: [
      {
        id: 'fund-zfs-q1',
        prompt: 'A pastor’s mic sounds dull and woolly—like someone draped a thick blanket over the speaker—even when you turn the slider up. What is the plain-English problem?',
        options: [
          'Too much sharp treble is exaggerating every "S" sound',
          'The microphone is sitting too close to the ceiling subwoofer',
          'The compressor is releasing too quickly between sentences',
          'Too much muddy low-mid tone is clouding the voice clarity',
        ],
        correctIndex: 3,
        explanation: 'A "blanket over the speaker" sound comes from cluttered low-mids overpowering the crisp middle and upper tones needed for word clarity. Simply turning up volume makes the mud louder.',
      },
      {
        id: 'fund-zfs-q2',
        prompt: 'Which everyday analogy best describes what gentle compression does to a singer’s or pastor’s microphone?',
        options: [
          'Adding extra bass warmth to quiet phrases so the voice sounds deeper',
          'A gentle hand easing sudden shouts down so volume feels steady',
          'Turning a microphone completely off whenever the room air conditioner turns on',
          'Replacing the room acoustics with an artificial hall echo during loud choruses',
        ],
        correctIndex: 1,
        explanation: 'Compression gently reduces sudden loud peaks while leaving normal speaking intact, shrinking the gap between whispers and shouts smoothly.',
      },
      {
        id: 'fund-zfs-q3',
        prompt: 'Why is boosting both bass and treble at once a risky habit during a 40-minute Sunday service?',
        options: [
          'It triggers the channel limiter faster, silencing bass during quiet songs',
          'It pulls high-end headroom out of the High-Pass Filter on speaking mics',
          'It can cause ear fatigue and bury the mid-tones needed for clear speech',
          'It creates a 60 Hz ground loop between the keyboard and acoustic guitar',
        ],
        correctIndex: 2,
        explanation: 'Exaggerated bass and sharp treble sound exciting briefly, yet tire listeners over a full service while hiding the midrange frequencies that carry clear words.',
      },
      {
        id: 'fund-zfs-q4',
        prompt: 'While exploring the Ear Lab, you pull back a muddy low-mid bump and suddenly the voice feels easier to hear—even though you never raised the volume. Why?',
        options: [
          'Removing excess mud uncovers the clear speech tones already present',
          'Cutting low-mids automatically boosts the fader closer to 0 dB unity',
          'Lowering muddy bands shifts the voice up slightly into the treble zone',
          'Pulling low-mids down turns the High-Pass Filter slope steeper automatically',
        ],
        correctIndex: 0,
        explanation: 'Clarity beats raw loudness. When muddy energy stops masking the midrange consonants and vowels, your ears hear every word more clearly at the exact same overall level.',
      },
    ],
  },

  {
    id: 'fund-zero-sermon-media',
    track: 'fundamentals',
    order: 4,
    level: 'Absolute Basics',
    title: 'Mixing Just the Sermon, Announcements & Videos',
    shortTitle: 'Sermon & Media',
    subtitle:
      'A calm, Sunday-ready playbook for volunteers running speaking mics and ProPresenter media—before you ever have to touch a full worship band.',
    estimatedMinutes: 11,
    tags: ['Sermon Mix', 'Earset Mic', 'Lavalier', 'ProPresenter', 'Transitions', 'Stage Scripts'],
    personas: ['beginner'],
    summaryCard: {
      title: 'Lesson 4 Cheat Sheet: Speaking & Media Sundays',
      points: [
        'Mic placement fixes half the battle: earsets 1–1.5" off the mouth corner, lavaliers centered 6–8" below the chin, handhelds 1–2" away.',
        'Keep wireless beltpacks turned ON once checked—let the booth press MUTE between segments and always mute before unplugging.',
        'Check loud ProPresenter video intros BEFORE doors open; fade music/videos smoothly instead of snapping the mute button.',
        'Ask speakers to "read a full paragraph at normal voice" (not "check 1-2"), and call the Tech Lead immediately for feedback loops, RF drops, or dead mains.',
      ],
    },
    learningObjectives: [
      'Spot good vs. problematic placement for earset, clip-on lavalier, and handheld speaking microphones before the service starts.',
      'Manage smooth, zero-distraction transitions between announcements, prayer, ProPresenter videos, and the sermon.',
      'Prevent startling video-intro blasts by checking stereo Media PC levels ahead of time and riding faders smoothly.',
      'Use polite, specific stage communication scripts and recognize the exact warning signs that warrant calling the Tech Lead.',
    ],
    relatedMissionId: 'lab-basic-sermon-media',
    diagram: 'sermon-media-handoff',
    diagramTip:
      'Toggle between Worship, Sermon, and Video Bumper to watch Ch 1, Ch 6, MG 1–3, and MG 4 switch cleanly across service handoffs.',
    sections: [
      {
        heading: 'Mic Placement First: Earsets, Lavaliers & Handhelds',
        body: 'Many new church volunteers start by running a midweek class, youth night, announcements, or the sermon before ever mixing drums and guitars. That is a smart way to begin—and 80% of great speaking audio happens before you touch a single SQ-5 button! How close a mic sits to the mouth decides whether the pastor sounds crisp and natural or hollow and prone to squealing.',
        specTable: {
          headers: ['Speaking Mic Style', 'Best Placement', 'Watch Out For'],
          rows: [
            [
              'Earset (Headset)',
              'Tiny tip about 1–1.5 inches from the corner of the mouth—just off to the side of straight breath.',
              'Sitting on the cheekbone (too far back), touching beard/hair (scratching noises), or directly in front of the lips (breath pops).',
            ],
            [
              'Chest Lavalier (Clip-On)',
              'Clipped centered on the sternum/tie/lapel, roughly 6–8 inches below the chin.',
              'Hidden under a blazer flap, rubbing against a necklace, scarf, zipper, or lanyard, or clipped to one side where head turns fade out.',
            ],
            [
              'Handheld Wireless',
              'Held steady about 1–2 inches from the chin/lips at a slight angle.',
              'Speakers holding it down at chest/belly level (forces you to turn up room echo) or gripping the mesh grille tightly.',
            ],
          ],
        },
        sundayNote:
          'If a guest speaker has an earset, check it five minutes early in a quiet corner and snap a quick mental note of how loud their normal speaking voice registers—earsets on soft-spoken teachers need very different slider positions than energetic youth pastors.',
      },
      {
        heading: 'Muting Discipline & Smooth Speaking-to-Media Transitions',
        body: 'Nobody expects fancy effects during announcements or a sermon. The hallmark of a pro volunteer is invisible timing: mics open right as people speak, stay quiet when they step off stage, and videos blend in gently without snapping off mid-word.',
        steps: [
          {
            title: 'Keep Checked Wireless Packs ON—Mute at the SQ-5',
            detail:
              'Ask pastors and announcement hosts to leave their beltpack power switch ON once soundcheck is finished. You mute and unmute them from the SQ-5 so you never get surprised by a silent mic when someone forgets to switch their pack back on walking onto stage.',
          },
          {
            title: 'Unmute 3–5 Seconds Early (Watch Their Feet, Not Just the Slides)',
            detail:
              'Wait until the pastor takes the first step toward center stage—never after they have already started saying "Good morning, church!" Glance at the mute light, unmute calmly, and glide the fader smoothly up to normal speaking mark.',
          },
          {
            title: 'Tame Loud Video Intros & ProPresenter Playback Ahead of Time',
            detail:
              'Walk-in music, bumper videos, and testimony clips recorded on laptops vary wildly in volume. Before doors open, play the loudest 10 seconds of every video from ProPresenter (confirming the passive stereo DI has +48V OFF!) and note where its fader sits so a booming bumper intro never scares the room.',
          },
          {
            title: 'Fade Down Smoothly—Mute Before Unplugging',
            detail:
              'When an announcement video ends or prayer closes, glide the Media PC fader down over 2–3 seconds before pressing MUTE. And always verify the channel is muted before anyone swaps a battery, adjusts an earset, or unplugs a handheld mic cable.',
          },
        ],
        commonMistake:
          'Forgetting to mute the announcement handheld after someone sits down in the front row—leaving their coughing, paper shuffling, or whispered conversation echoing quietly through the sanctuary during the sermon.',
      },
      {
        heading: 'Polite Stage Scripts That Actually Work',
        body: 'Speaking to pastors, elders, and nervous first-time readers over a room full of people takes calm confidence. Ditch awkward booth jargon and ask for exactly what you need in a warm, respectful sentence.',
        specTable: {
          headers: ['Skip This Script', 'Say This Instead', 'Why It Works Better'],
          rows: [
            [
              '"Hey, just say check 1-2."',
              '"Could you read a short paragraph from your notes at your normal preaching voice?"',
              'A whispered "check" hides real loudness; normal sentences show true breath, pace, and projection.',
            ],
            [
              '"Your mic sounds terrible, hold it closer."',
              '"When you speak, keeping the mic right about two fingers from your chin will help the back row hear every word clearly."',
              'Encouraging, concrete, and connects the habit directly to helping the congregation.',
            ],
            [
              '"Hold on, don’t touch that!"',
              '"One quick second—I’ve got your channel muted at the booth, so you’re totally safe to adjust the earset now."',
              'Reassures the speaker and prevents awkward pops through the speakers.',
            ],
            [
              '"Can you play that again?"',
              '"Could you play the loudest 10 seconds of that bumper video so I can match it smoothly with the pastor’s mic?"',
              'Gives the media volunteer a clear cue and lets you catch sudden volume spikes before service.',
            ],
          ],
        },
        sq5Tip:
          'Keep your eye on DCA 4 (Speaking) and DCA 5 (Media) once your channels are balanced. When all preaching mics sit under one speaking control and ProPresenter sits right beside it, smooth transitions feel effortless.',
      },
      {
        heading: 'When to Handle It Yourself vs. Call the Tech Lead',
        body: 'You should never feel embarrassed to call the Tech Lead (or tap them quietly on the shoulder/radio). Knowing which quick adjustments are yours to fix—and which red flags belong to the Tech Lead—keeps services calm and protects expensive gear.',
        bulletPoints: [
          'Handle it calmly yourself: Unmuting a missed speaking mic, nudging a soft reader up 2–3 dB, easing a loud ProPresenter video intro back smoothly, muting an unused mic left on stage, or reminding a speaker politely about handheld distance.',
          'Call the Tech Lead right away if: A high-pitched feedback squeal returns immediately even after pulling the mic down 3–4 dB; a wireless mic crackles, cuts out, or shows low/zero signal bars; the stagebox SLink light turns red or drops offline; the sanctuary speakers suddenly go completely silent while your meters still bounce.',
          'Stop and get help immediately for safety issues: Any burning smell, popped breaker, frayed power cord, or anyone asking you mid-service to re-patch cables or flip +48V phantom power switches.',
          'Your zero-panic backup: Before doors open, confirm the wired spare handheld mic ("backup mic") is patched, gain-staged, and muted on stage—not coiled in a closet! If a wireless headset fails mid-sermon, handing the pastor a live-ready wired mic beats ten minutes of nervous troubleshooting every time.',
        ],
        sundayNote:
          'Leave a tiny sticky note at the end of service logging anything quirky ("Video 2 started 8 dB louder than Video 1," "Handheld 2 battery hit 1 bar"). Tech Leads love volunteers who leave clear handoff notes!',
      },
    ],
    quiz: [
      {
        id: 'fund-zsm-q1',
        prompt: 'Why is asking a guest speaker to "read a full paragraph at your normal voice" better than asking for "check 1-2"?',
        options: [
          'It reveals normal volume, pacing, and breaths that a whisper hides',
          'It gives you time to adjust the compressor ratio while their fader stays down',
          'It lets the Pastor hear their own voice echo off the empty rear sanctuary wall',
          'It clears out static buildup from the wireless antenna before doors open',
        ],
        correctIndex: 0,
        explanation: 'A shy "check 1-2" rarely matches real stage projection. Hearing a natural paragraph lets you set smooth, accurate slider levels before anyone sits down.',
      },
      {
        id: 'fund-zsm-q2',
        prompt: 'Where should a clip-on lavalier mic sit for the cleanest, most consistent voice during head turns?',
        options: [
          'Clipped sideways on the outer shoulder seam near the jacket collar',
          'Tucked underneath a scarf or sweater flap to hide the capsule from cameras',
          'Centered on the chest 6–8" below the chin, away from cloth rub',
          'Low near the waist belt where breath pops cannot reach the capsule',
        ],
        correctIndex: 2,
        explanation: 'Centering the lavalier on the sternum keeps distance consistent as the speaker turns left and right, while keeping it clear of rubbing fabric prevents scratchy noise.',
      },
      {
        id: 'fund-zsm-q3',
        prompt: 'A pastor’s wireless earset works fine in soundcheck, then starts cutting out and crackling with dropouts during the sermon. What is your best move?',
        options: [
          'Ride the earset preamp gain higher during dropouts so quiet words push through',
          'Signal the Tech Lead right away and prepare the wired backup handheld mic',
          'Ask the pastor to toggle their wireless beltpack power off and back on twice',
          'Push the Main LR master slider up slightly while waiting for dropouts to stop',
        ],
        correctIndex: 1,
        explanation: 'RF dropouts and crackles need the Tech Lead to diagnose wireless interference or cabling—while having a wired backup mic ready saves the sermon smoothly.',
      },
      {
        id: 'fund-zsm-q4',
        prompt: 'Before doors open, how should you prep a ProPresenter testimony video that starts with a loud cinematic music intro?',
        options: [
          'Turn +48V phantom power ON on the Media PC channels for stronger output',
          'Leave the fader at 0 dB and quickly pull it down after the loud intro hits',
          'Keep the Media PC slider down at -∞ and raise Main LR instead during playback',
          'Play the loudest 10 seconds during rehearsal to match its slider level smoothly',
        ],
        correctIndex: 3,
        explanation: 'Checking the loudest portion of every video beforehand lets you dial a safe starting fader level so the intro blends cleanly without startling the congregation.',
      },
    ],
  },

  {
    id: 'fund-db-metering',
    track: 'fundamentals',
    order: 5,
    level: 'Foundations',
    title: 'Decibels, Signal Levels & Digital Metering Math',
    shortTitle: 'Decibels & Metering',
    subtitle:
      'Master dBFS, dBu/dBV, and dB SPL scales, the core logarithmic dB rules, and how headroom and noise floor govern clean church audio.',
    estimatedMinutes: 14,
    tags: ['dBFS', 'dBu', 'dB SPL', 'Headroom', 'Metering', 'Inverse-Square Law'],
    learningObjectives: [
      'Distinguish between dBFS (digital), dBu/dBV (analog electrical), and dB SPL (acoustic) scales and know where each applies in a church signal chain.',
      'Apply the +3 dB (2x power), +6 dB (2x voltage / distance halving), and +10 dB (2x perceived loudness) rules to real sanctuary engineering decisions.',
      'Read Allen & Heath SQ-5 meters accurately using the -18 dBFS = 0 dB nominal calibration to preserve 18 dB of clean digital headroom.',
      'Target safe, engaging sanctuary loudness using A-weighted vs. C-weighted SPL measurements without causing congregation ear fatigue.',
    ],
    relatedMissionId: 'lab-gain-stage-hpf',
    diagram: 'db-meter-ruler',
    diagramTip:
      'Drag the level slider across the ruler to translate analog dBu, digital dBFS, and SQ-5 meter readings (0 dB = -18 dBFS) side by side and spot where red Peak clipping begins.',
    sections: [
      {
        heading: 'Three Decibel Scales Every Sound Tech Must Separate',
        body: 'Now that your ears know what volume, tone, mud, and smoothness feel like from Lesson 3, it is time to put real numbers on those changes. A decibel (dB) is never an absolute unit on its own—it is a logarithmic ratio relative to a reference point. Mixing up dBFS, dBu, and dB SPL is one of the fastest ways to misread meters or blow a speaker. In a modern church PA, audio starts as acoustic pressure (dB SPL), converts to tiny analog voltage (dBu/dBV), gets digitized into binary numbers (dBFS) inside the SQ-5, and converts back to analog voltage and acoustic SPL at the amplifiers and speakers.',
        specTable: {
          headers: ['Scale', 'Reference (0 dB)', 'Domain', 'Typical Church Operating Range'],
          rows: [
            ['dBFS', 'Digital Full Scale (absolute ceiling)', 'Inside SQ-5 DSP, USB, Dante, Livestream', '-18 dBFS nominal; -6 dBFS peaks; 0 dBFS hard clip'],
            ['dBu', '0.775 V RMS (unloaded)', 'Pro balanced analog (XLR, TRS, amps)', 'Mic: -60 to -20 dBu | Pro Line: +4 dBu nominal'],
            ['dBV', '1.0 V RMS', 'Consumer unbalanced (laptops, media)', '-10 dBV nominal (~11.8 dB quieter than +4 dBu)'],
            ['dB SPL', '20 µPa (threshold of human hearing)', 'Acoustic air pressure in sanctuary', 'Speech: 70–75 dBA | Worship: 82–88 dBA Leq target (up to 90 dBA; 95–100 dBC)'],
          ],
        },
        sq5Tip:
          'On the SQ-5, the yellow "0 dB" mark on every channel strip and bus meter equals -18 dBFS internally (+4 dBu at the XLR outputs). That gives you 18 dB of headroom before the converters hard-clip at +22 dBu / 0 dBFS.',
        sundayNote:
          'Sunday Shortcut: Keep channel meters kissing yellow 0 dB (= -18 dBFS), avoid red Peak LEDs, and aim for a comfortable 82–88 dBA Leq in the room — save the dBu/dBV and inverse-square math for troubleshooting.',
        commonMistake:
          'Pushing SQ-5 output faders until the LR meter hits solid red (+18 / 0 dBFS) because "it looks louder." Heavy clipping crushes crest factor and drives sustained excess average thermal power into loudspeakers—that continuous heat (not sharp waveform corners alone) is what cooks high-frequency compression drivers.',
      },
      {
        heading: 'The Core Logarithmic dB Rules (Mental Math for FOH)',
        body: 'Human hearing perceives loudness logarithmically, which is why decibels exist. Memorizing three exact ratios lets you predict what happens when you double amplifier power, move a speaker farther back, or stack two vocalists on the same note.',
        specTable: {
          headers: ['Change', 'Physical / Electrical Meaning', 'Practical Sanctuary Impact'],
          rows: [
            ['+3 dB', '2x acoustic or amplifier power (Watts)', 'Doubling a 1,000W amp to 2,000W yields only +3 dB—barely a noticeable bump.'],
            ['+6 dB', '2x electrical voltage or sound pressure', 'Halving distance to a speaker (inverse-square law) adds +6 dB; two identical coherent signals summed add +6 dB.'],
            ['+10 dB', '10x power; ~2x perceived human loudness', 'To make a worship chorus feel "twice as loud," you need 10x the amplifier power—or better EQ clarity!'],
            ['-6 dB', 'Half voltage / double distance (free field)', 'Moving from 20 ft to 40 ft from a point-source speaker drops direct sound by 6 dB.'],
          ],
        },
        bulletPoints: [
          'Inverse-Square Law in the sanctuary: Every time you double your distance from a point-source loudspeaker, direct SPL drops by 6 dB (line arrays drop ~3 dB per doubling in their near field). This is why the front row gets blasted when main speakers are mounted too low.',
          'Coherent vs. incoherent summing: Two identical mono signals (same phase) add +6 dB. Two independent sources of equal level (e.g., two different singers) add +3 dB.',
          'Mic distance math: A pastor moving a handheld mic from 2 inches to 4 inches away drops their direct voice by 6 dB—forcing you to add 6 dB of gain and bringing the room 6 dB closer to feedback.',
        ],
        sundayNote:
          'When someone asks you to "make it twice as loud," they almost never want +10 dB (which would be painfully loud). Usually +2 to +3 dB on the vocal or clearing 300Hz mud gives them the clarity they are actually asking for.',
      },
      {
        heading: 'Noise Floor, Headroom & Dynamic Range',
        audioDemo: 'clipping-headroom',
        body: 'Every audio device has a Noise Floor (self-noise, hiss, thermal noise) at the bottom and a Clipping Ceiling at the top. The distance between them is Dynamic Range. Good engineering places the average signal squarely in the sweet spot—well above the noise floor while leaving enough Headroom above the average for sudden peaks (crest factor).',
        bulletPoints: [
          'SQ-5 24-bit/96kHz architecture delivers >110 dB of dynamic range, whereas an acoustic sanctuary typically has an ambient HVAC noise floor around 38–45 dBA.',
          'Crest Factor (Peak-to-Average ratio): A snare drum hit can spike 18–24 dB above its RMS average; a compressed worship track may only have 8–10 dB of crest factor.',
          'Under-gaining (peaking at -42 dBFS) forces you to crank downstream faders and makeup gain, amplifying preamp hiss and stage noise.',
          'Over-gaining (averaging -6 dBFS) leaves only 6 dB of headroom—a single emotional shout or rimshot immediately clips the A/D converter before the channel compressor can even catch it.',
        ],
        menuPath: ['Meters Screen', 'Inputs / Mixes Tab', 'Monitor Nominal (-18 dBFS / Yellow 0 dB)'],
        sq5Tip:
          'The SQ-5 Peak LED lights at -3 dBFS (3 dB before actual digital clip), giving you an early warning to trim the preamp before audible distortion occurs.',
      },
      {
        heading: 'Sanctuary SPL Measurement: dBA vs. dBC & Safe Targets',
        body: 'Measuring sanctuary volume by ear alone is unreliable because human ears fatigue and adapt over 45 minutes. A calibrated SPL meter (or measurement mic in Smaart/REW) using Slow response and Leq averaging gives objective truth.',
        steps: [
          {
            title: 'Understand A-Weighting (dBA) vs. C-Weighting (dBC)',
            detail:
              'dBA begins rolling off below 1 kHz (-10.9 dB at 200 Hz, -19.1 dB at 100 Hz, -39.4 dB at 31.5 Hz) with a slight boost around 2–4 kHz to approximate human ear sensitivity at moderate levels—it tracks vocal clarity and hearing safety. dBC is nearly flat down to 30 Hz, measuring subwoofer and kick energy.',
          },
          {
            title: 'Monitor the C-minus-A Differential',
            detail:
              'In a balanced modern worship mix, dBC typically reads 8 to 12 dB higher than dBA (e.g., 86 dBA / 96 dBC). If dBC is 18+ dB above dBA, your subwoofers are overpowering the room and masking lyrics.',
          },
          {
            title: 'Use 15-Minute Leq (Average) Instead of Peak Panic',
            detail:
              'A single snare crack hitting 93 dBA momentarily is harmless, whereas sustaining 95 dBA Leq for 45 minutes fatigues older congregants and puts children at risk. Aim for an 82–88 dBA Leq target during contemporary worship (82–90 dBA upper range) and 70–75 dBA during preaching.',
          },
        ],
        sundayNote:
          'Keep a dedicated SPL meter mounted at FOH (set to dBA Slow / Leq) and log your Sunday peak and average readings. Objective numbers stop subjective "it felt loud today" debates.',
      },
    ],
    quiz: [
      {
        id: 'fund-db-q1',
        prompt: 'The SQ-5 channel meter averages right at the yellow "0 dB" mark. What is the true digital level and remaining headroom?',
        options: [
          '-6 dBFS with 6 dB of headroom remaining',
          '-18 dBFS with 18 dB of headroom remaining',
          '0 dBFS with 0 dB of headroom remaining',
          '-3 dBFS with 3 dB of headroom remaining',
        ],
        correctIndex: 1,
        explanation: 'Allen & Heath SQ consoles calibrate 0 dB nominal to -18 dBFS, providing 18 dB of headroom before digital full scale (0 dBFS).',
      },
      {
        id: 'fund-db-q2',
        prompt: 'A speaker lowers their handheld mic from 2 inches to 4 inches away. By the inverse-square law, how much direct level is lost?',
        options: ['6 dB', '3 dB', '10 dB', '12 dB'],
        correctIndex: 0,
        explanation: 'Doubling the distance from a point source drops direct sound pressure by 6 dB, forcing you to push gain 6 dB closer to feedback.',
      },
      {
        id: 'fund-db-q3',
        prompt: 'Your sanctuary SPL meter reads 85 dBA and 104 dBC during a chorus. What does that 19 dB spread most likely mean?',
        options: [
          'The vocal presence band at 2–4 kHz is overpowering the rhythm section',
          'The SPL meter is set to Fast peak response instead of 15-minute Leq',
          'Two incoherent vocal mics are summing +3 dB too hot in the center',
          'Sub-bass energy is excessive relative to the midrange, masking lyrics',
        ],
        correctIndex: 3,
        explanation: 'A balanced worship mix typically has an 8–12 dB spread between dBA and dBC. A 19 dB spread shows excessive low-end/subwoofer buildup.',
      },
      {
        id: 'fund-db-q4',
        prompt: 'Doubling an amplifier’s power from 500W to 1,000W adds how much extra output SPL?',
        options: ['+10 dB (twice as loud)', '+6 dB (double voltage)', '+3 dB (barely noticeable)', '+12 dB (fourfold voltage)'],
        correctIndex: 2,
        explanation: 'Doubling power yields only +3 dB. Achieving twice the perceived loudness (+10 dB) requires 10 times the amplifier power (5,000W).',
      },
    ],
  },

  {
    id: 'fund-gain-staging',
    track: 'fundamentals',
    order: 6,
    level: 'Foundations',
    title: 'Gain Staging, Preamps, DI Boxes & +48V Discipline',
    shortTitle: 'Gain Staging',
    subtitle:
      'Execute clean PAFL gain staging, match high-impedance instruments with Active vs. Passive DI boxes, and protect gear with strict +48V habits.',
    estimatedMinutes: 14,
    tags: ['Gain Staging', 'Preamp', 'PAFL', 'DI Box', 'Impedance', '48V'],
    learningObjectives: [
      'Execute a repeatable, zero-guesswork PAFL gain staging routine on every SQ-5 input channel before touching EQ or faders.',
      'Explain why preamp gain governs signal-to-noise ratio, dynamics thresholds, and IEM levels while faders govern FOH room balance.',
      'Select between Passive and Active DI boxes based on source impedance (passive piezo pickups need a high-impedance DI input vs. active/line-level sources) and properly use Pad and Ground Lift switches.',
      'Apply strict +48V phantom power safety rules to prevent PA pops and avoid destroying unbalanced 3.5mm consumer outputs.',
    ],
    relatedMissionId: 'lab-gain-stage-hpf',
    diagram: 'gain-stage-ladder',
    diagramTip:
      'Toggle the -20 dB Pad, switch sources, and slide Preamp Gain to land healthy peaks right at -18 dBFS = 0 dB SQ with clean headroom.',
    sections: [
      {
        heading: 'The Step-by-Step PAFL Gain Staging Procedure',
        body: 'Preamp gain is the first active stage in your signal chain. It amplifies microscopic microphone voltages (-55 dBu) up to healthy internal operating levels (-18 dBFS) before A/D conversion. Do not guess gain by listening to the PA—stage it visually with PAFL (Pre-Fader Listen) while the channel is muted or pulled down.',
        steps: [
          {
            title: 'Select the Channel and Engage PAFL',
            detail:
              'Press Sel and PAFL on the channel strip. The 12-segment stereo meter right of the touchscreen (with PAFL LED and Talk below it) now displays that single channel’s exact pre-fader input level.',
          },
          {
            title: 'Have the Musician Play at Real Performance Volume',
            detail:
              'Ask singers to sing a loud chorus—not a timid "check one two." Ask drummers to hit the kick and snare at Sunday energy. Shy soundcheck levels always lead to red clipping during song one.',
          },
          {
            title: 'Dial Preamp Gain to -18 dBFS Nominal (0 dB Yellow)',
            detail:
              'Turn the rotary Gain knob until normal singing/playing sits solidly at the bottom of yellow (0 dB / -18 dBFS) and loud peaks kiss +3 to +6 dB yellow (-15 to -12 dBFS), never lighting the red Peak LED.',
          },
          {
            title: 'Disengage PAFL and Bring Fader Toward 0 dB Unity',
            detail:
              'Once gain is set, turn PAFL off. When you push the channel fader near 0 dB unity, the source should sit naturally in the room without needing the fader buried at -35 dB or slammed to +10 dB.',
          },
        ],
        menuPath: ['Processing Screen', 'Preamp Tab', 'Gain / Pad / 48V / Polarity'],
        sq5Tip:
          'SQ-5 preamps do NOT have an automatic seamless pad. Local inputs (0 to +60 dB), our AR2412 stagebox (+5 to +60 dB), and DX168/AB/GX boxes all use an explicit switchable -20 dB Pad button on Processing > Preamp. Engage the Pad button manually whenever a hot line-level keyboard, drum module, or loud DI still clips even near minimum gain.',
        sundayNote:
          'Sunday Shortcut: Mute or pull the fader down, press amber PAFL, dial Gain until loud singing kisses yellow 0 dB with no red Peak flashes, turn PAFL off, and mix with faders near 0 dB.',
      },
      {
        heading: 'Why Gain Controls Everything Downstream (Don’t Mix with Gain!)',
        body: 'A channel’s preamp sits at the very top of the signal flow—before the HPF, Gate, Compressor, PEQ, and Pre-Fader Aux/IEM sends. Moving preamp gain mid-service creates a domino effect across the entire stage and broadcast.',
        bulletPoints: [
          'Pre-Fader IEMs & Wedges: Turning a vocalist’s preamp up +6 dB blasts every musician’s in-ear monitor by +6 dB immediately.',
          'Gate & Compressor Thresholds: Raising preamp gain pushes the signal harder into the compressor, causing heavier gain reduction and changing tone and sustain.',
          'Fader Resolution Physics: Motorized 100mm faders are logarithmic. Between +5 dB and -10 dB you have ~45mm of travel for fine 0.5 dB rides; between -30 dB and -50 dB a tiny 2mm bump jumps 10 dB.',
          'If all your faders must sit at -25 dB just to keep the room comfortable, your PA system amps/processor sensitivity is set too high—attenuate the PA output, not every channel preamp.',
        ],
        commonMistake:
          'Grabbing the preamp gain knob during the sermon because the Pastor is speaking softly. Use the fader (or DCA) to ride volume so you do not wreck the Pastor’s compressor threshold and livestream send.',
      },
      {
        heading: 'DI Boxes: Impedance Matching, Active vs. Passive, Pads & Ground Lift',
        audioDemo: 'ground-hum',
        body: 'Electric instruments (acoustic guitar piezos, passive basses, keyboards, laptops) output unbalanced, high-impedance (Hi-Z) signals over 1/4" TS or 3.5mm cables. Running unbalanced Hi-Z cables more than 15–20 feet causes severe high-frequency loss and RF/hum pickup. A Direct Injection (DI) box converts that signal to balanced, low-impedance (Low-Z, ~150–600 Ω) mic-level XLR that travels cleanly 200+ feet to the SQ-5.',
        specTable: {
          headers: ['DI Type', 'Power Needed', 'Input Impedance', 'Best Church Sources'],
          rows: [
            ['Passive DI (Transformer)', 'None (no +48V)', 'Medium (~50k–140k Ω)', 'Active acoustics, keyboards, drum machines, laptops, amp modelers (Helix/Kemper)'],
            ['Active DI (Buffer + Amp)', '+48V Phantom or 9V battery', 'High (220 kΩ–10 MΩ)', 'Passive piezo acoustic guitars (use LR Baggs Para DI at 10 MΩ or Radial PZ-DI; Radial J48 is 220 kΩ), passive Fender Jazz/P-Bass, vintage Rhodes'],
            ['Stereo Isolation DI (e.g., Radial ProAV2)', 'None (passive transformers)', '140 kΩ unbalanced', 'Media PC (ProPresenter), iPad/phone playback, stereo synths'],
          ],
        },
        bulletPoints: [
          'Impedance bridging rule: A preamp or DI input impedance should be at least 10x higher than the source’s output impedance. Plugging a passive piezo pickup (high Z) into a low-Z passive DI loads down the pickup and makes it sound thin and brittle—use an Active DI instead.',
          'Pad Switch (-15 dB or -20 dB): Engage the DI pad when hot keyboards, digital pianos, or active basses distort the DI’s internal transformer or buffer before the signal even reaches the SQ-5.',
          'Ground Lift (Pin 1 Lift): Breaks audio shield ground loops that cause 60Hz hum while keeping the AC power ground safely intact.',
        ],
      },
      {
        heading: '+48V Phantom Power Rules & Hardware Protection',
        body: 'Phantom power supplies +48 Volts DC equally on both XLR Pin 2 and Pin 3 relative to Pin 1 (ground). Balanced dynamic mics ignore it because there is zero voltage difference between Pins 2 and 3—making it "phantom" to them. Condenser mics and Active DIs tap that DC voltage to power their internal circuitry.',
        bulletPoints: [
          'ALWAYS mute the channel before toggling +48V on or off. Charging or discharging the coupling capacitors creates a loud DC pop that can damage IEM drivers and startle the congregation.',
          'NEVER send +48V into an unbalanced 3.5mm-to-XLR cable plugged into a laptop, phone, or consumer playback device. While unbalanced wiring shorts Pin 3 to Pin 1, Pin 2 also carries +48V DC through a 6.81 kΩ resistor directly into the laptop’s headphone output stage and can fry its audio chip.',
          'Wireless mic receivers (Shure ULX-D, Sennheiser EW-D) are AC-powered line/mic outputs—they NEVER need +48V.',
          'Passive ribbon mics see 0 V DC across Pins 2 and 3 on a properly wired balanced XLR cable, so there is no need to panic—still keep +48V off and avoid hot-patching to protect them from faulty cables or unbalanced patch shorts.',
        ],
        sq5Tip:
          'On the SQ-5 Processing > Preamp screen, you must press and hold the 48V button for ~1 second to toggle it. Also remember: if you use Gain Sharing across two consoles, only the master console controls +48V.',
        sundayNote:
          'If an Active DI (Acoustic or Bass) or Drum Overhead shows dead silence at soundcheck, check the red 48V indicator on that channel before replacing cables. Also keep a wired spare handheld mic patched, gain-staged, and muted on stage (not coiled in a closet) as your instant backup for any wireless failure.',
      },
    ],
    quiz: [
      {
        id: 'fund-gs-q1',
        prompt: 'Why should an acoustic guitar with a passive piezo pickup use an Active DI box instead of a Passive DI?',
        options: [
          'Passive DIs require +48V phantom power from the console to run',
          'Active DIs eliminate the need for a switchable -20 dB pad button',
          'Passive DIs can only pass balanced TRS signals instead of XLR',
          'Active DIs offer high input impedance (220 kΩ–10 MΩ) to avoid thinning tone',
        ],
        correctIndex: 3,
        explanation: 'High-impedance passive pickups need a high-impedance DI input (bridging ratio >= 10:1) to preserve full low-end and transient response. Radial J48 provides 220 kΩ, while passive piezo pickups benefit from 10 MΩ designs like the LR Baggs Para DI or Radial PZ-DI.',
      },
      {
        id: 'fund-gs-q2',
        prompt: 'Midway through worship, the lead vocalist sings quieter during a bridge. Why push the fader instead of raising Preamp Gain?',
        options: [
          'Raising preamp gain only boosts the high frequencies above 1 kHz',
          'Preamp gain on the SQ-5 only takes effect after saving a scene',
          'Raising preamp gain shifts pre-fader IEM sends and dynamics thresholds',
          'The channel fader feeds pre-fader IEMs while gain affects only LR',
        ],
        correctIndex: 2,
        explanation: 'Because the preamp sits at the start of the channel strip, changing gain mid-song disrupts every musician’s pre-fader IEM mix and alters all dynamics thresholds.',
      },
      {
        id: 'fund-gs-q3',
        prompt: 'Someone plugs a laptop’s 3.5mm jack straight into an XLR socket via an adapter and turns on +48V. What is the main risk?',
        options: [
          'DC voltage reaches the unbalanced output stage and can damage the laptop',
          'The SQ-5 engages its switchable -20 dB pad and loses 20 dB of gain',
          'The laptop audio simply clips -6 dBFS harder inside the preamp meter',
          'The unbalanced adapter cancels out both channels into quiet mono audio',
        ],
        correctIndex: 0,
        explanation: 'Unbalanced adapters tie Pin 3 to Pin 1 while Pin 2 also carries +48V DC through a 6.81 kΩ resistor straight into the laptop’s output drivers. Always use a transformer-isolated stereo DI (like a Radial ProAV2) with +48V OFF.',
      },
      {
        id: 'fund-gs-q4',
        prompt: 'Every properly staged worship channel (-18 dBFS) has to sit at -30 dB on the faders to keep the room comfortable. What is the cause?',
        options: [
          'Your input channels still need their -20 dB Pad buttons switched off',
          'Your PA amplifier or processor sensitivity is too hot downstream',
          'Your High-Pass Filters are set too low to control sub-bass buildup',
          'Your LR meter calibration is stuck on -6 dBFS instead of -18 dBFS',
        ],
        correctIndex: 1,
        explanation: 'Properly staged inputs at -18 dBFS should allow faders to sit near 0 dB unity. If faders are buried at -30 dB, attenuate the PA system processor/amps or Matrix output so faders return to their high-resolution sweet spot.',
      },
    ],
  },

  {
    id: 'fund-eq-architecture',
    track: 'fundamentals',
    order: 7,
    level: 'Core Operator',
    title: 'EQ Physics, Frequency Architecture & Carving Space',
    shortTitle: 'EQ Fundamentals',
    subtitle:
      'Use 20 Hz–2 kHz HPFs with selectable 12/18/24 dB/oct slopes, Q-factor math, the 7-zone spectrum map, and mirror EQ for clarity without louder SPL.',
    estimatedMinutes: 16,
    tags: ['EQ', 'HPF', 'Q Factor', 'Mirror EQ', 'Spectrum', 'PEQ'],
    learningObjectives: [
      'Apply the SQ-5 High-Pass Filter (20 Hz – 2 kHz, selectable 12, 18, or 24 dB/oct Butterworth slopes) systematically to clear low-end mud before touching PEQ.',
      'Select the right filter topology (HPF, LPF, Bell/Parametric, Shelf, Notch) and calculate Q bandwidth for surgical cuts vs. musical tonal shaping.',
      'Identify tonal issues rapidly by mapping acoustic symptoms ("mud," "boxy," "nasal," "harsh," "sibilant" at 5–8 kHz, vs. "air" at 10–16 kHz) to the 7-zone frequency architecture.',
      'Carve complementary (mirror) EQ pockets between competing instruments—Kick vs. Bass and Acoustic vs. Keys vs. Vocals—so the mix breathes at lower SPL.',
    ],
    diagram: 'eq-bands',
    diagramTip:
      'Click presets like Pastor Headset or Kick Drum, toggle HPF with 12/18/24 dB/oct slopes, and drag the LF, LM, HM, and HF sliders to see how cuts carve room for clarity.',
    sections: [
      {
        heading: 'High-Pass Filter (HPF) Physics & Sanctuary Starting Table',
        audioDemo: 'hpf-rumble',
        body: 'The SQ-5 provides a dedicated High-Pass Filter on every input channel sweeping from 20 Hz to 2 kHz with selectable 12, 18, or 24 dB/octave Butterworth slopes (at 12 dB/oct, every halving of frequency below cutoff drops 12 dB; at 24 dB/oct, it drops 24 dB). Engaging HPF removes sub-sonic stage footsteps, HVAC rumble, mic stand vibration, and subwoofer bleed—freeing up massive headroom in both the PA and channel compressors. Sweeping higher (up to 2 kHz) also allows utility band-limiting or creative radio-style filters when needed.',
        specTable: {
          headers: ['Source', 'Starting HPF (Hz)', 'Slope & Engineering Purpose'],
          rows: [
            ['Kick Drum / Bass Guitar', 'Off or 30–40 Hz', '12–18 dB/oct; removes sub-audible rumble below PA/sub tuning without thinning fundamental punch.'],
            ['Floor Tom / Rack Toms', '60–100 Hz', '12–18 dB/oct; clears kick/sub bleed while preserving shell fundamental resonance.'],
            ['Acoustic & Electric Guitar', '90–120 Hz', '12–18 dB/oct; eliminates body boom and opens the sub/low lane cleanly for Kick and Bass.'],
            ['Snare Drum', '80–100 Hz', '12–18 dB/oct; removes kick/sub rumble while keeping snare body (80 Hz default in rig).'],
            ['Keys (Pads)', '100–140 Hz', '12–18 dB/oct; clears muddy left-hand buildup on worship pads.'],
            ['Lead Vocals / Pastor Headset', '100–150 Hz', '12–18 dB/oct (24 dB/oct on boomy stages); stops breath plosives ("P"/"B") and podium thumps.'],
            ['Drum Overheads / Hi-Hat', '150–250 Hz (3-mic kit; 200 Hz default)', '18–24 dB/oct; keeps tom body on a 3-mic kit. Use 250–400 Hz when close-miked toms carry low-end weight.'],
          ],
        },
        sq5Tip:
          'Turn the SQ-5 HPF knob up while listening until the source starts to sound slightly thin, then back it down 15–20%. Choose 12 dB/oct for a gentle, natural roll-off or 18–24 dB/oct when loud stage rumble needs sharper rejection.',
      },
      {
        heading: 'Filter Topologies & Q-Factor Bandwidth Math',
        audioDemo: 'feedback-notch',
        body: 'Each of the SQ-5’s 4 Parametric EQ (PEQ) bands lets you choose Gain, Frequency, and Q (Quality Factor). Understanding Q mathematically turns EQ from random knob-twisting into surgical precision: Q equals Center Frequency divided by Bandwidth (Q = f₀ / Δf). Higher Q = narrower bandwidth; lower Q = wider, gentler curve.',
        specTable: {
          headers: ['Filter / Q Setting', 'Bandwidth (Octaves)', 'Best Application in Live Church Mixing'],
          rows: [
            ['Wide Bell (Q = 0.7 – 1.2)', '~1.9 – 1.2 octaves', 'Gentle musical boosts (+1.5 to +3 dB) or broad tonal rebalancing.'],
            ['Medium Bell (Q = 1.5 – 3.0)', '~0.9 – 0.5 octaves', 'Carving boxy mud (250–500 Hz) or taming nasal upper-mids on vocals/guitars.'],
            ['Narrow Bell / Notch (Q = 4.0 – 8.0+)', '~0.35 – 0.18 octaves', 'Surgical removal of snare ring, acoustic guitar feedback, or headset resonance.'],
            ['High / Low Shelf', 'Affects all Hz above/below', 'Adding airy sheen above 10–12 kHz or gently warming/trimming everything below 150 Hz.'],
            ['Low-Pass Filter (LPF)', 'Rolls off highs above cutoff', 'Taming fizzy electric guitar amp modelers (6–8 kHz) or sub-only bass synth lines.'],
          ],
        },
        bulletPoints: [
          'The Golden Rule: Cut narrow (higher Q), boost wide (lower Q). Narrow boosts sound metallic and invite immediate feedback; wide cuts hollow out the life of an instrument.',
          'Sweep-and-Cut technique: Boost a narrow band (Q = 5) by +6 dB, slowly sweep until the ugly honk or ring jumps out, then flip that exact band to a -3 to -5 dB cut.',
          'Check EQ bypass constantly: Use the SQ-5 PEQ In/Out button to verify your EQ actually improved clarity instead of just making the channel louder.',
        ],
      },
      {
        heading: 'The 7-Zone Frequency Architecture Map',
        body: 'Every tonal complaint from a worship leader or congregation member translates directly to one of seven frequency zones. Pay special attention to separating HF sibilance (5–8 kHz) from HF air (10–16 kHz)—taming sharp "S" sounds does not mean sacrificing open sparkle.',
        specTable: {
          headers: ['Zone', 'Frequency Range', 'Musical Character', 'Too Much Sounds Like...'],
          rows: [
            ['1. Sub-Bass', '20 – 60 Hz', 'Physical weight, felt in chest (Kick sub, 5-string Bass)', 'Flabby, bloated room rumble; eats amp headroom'],
            ['2. Bass & Warmth / Mud', '60 – 250 Hz', 'Kick punch & bass fundamental (60–120 Hz); vocal/guitar body (120–250 Hz)', 'Boomy, muddy, "blanket over speakers" buildup'],
            ['3. Low-Mids (Boxy)', '250 – 500 Hz', 'Lower fullness of drums, guitars, and vocals', 'Boxy cardboard kick/snare, congested mix'],
            ['4. Mids (Body / Nasal)', '500 Hz – 2 kHz', 'Vocal body, snare snap, bass note definition', 'Hollow, honky, nasal tone; piezo "quack"'],
            ['5. Upper-Mids (Presence)', '2 – 5 kHz', 'Speech intelligibility, vocal presence, guitar edge', 'Harsh, aggressive, ear-fatiguing, most feedback'],
            ['6. Sibilance', '5 – 8 kHz', 'Consonant edge, cymbal stick definition, pick attack', 'Piercing "S" and "T" sibilance, brittle hats'],
            ['7. Brilliance & Air', '8 – 20 kHz', 'Upper sparkle & clarity (8–10 kHz); open breath & sheen (10–20 kHz)', 'Brittle glare, hissy preamp/room noise floor, fragile shimmer'],
          ],
        },
        sq5Tip:
          'Keep sibilance (5–8 kHz) and air (10–16 kHz) mentally separate: a narrow -2 to -3 dB dip around 6–7 kHz calms sharp "S" sounds on a Pastor headset, leaving you free to add a gentle High Shelf at 11–12 kHz for open clarity without harshness.',
        commonMistake:
          'Stacking +4 dB boosts at 3 kHz on every vocal, electric guitar, and acoustic guitar so each one "cuts through." When five sources fight in the same 2–4 kHz presence zone, the congregation gets severe ear fatigue at moderate volume.',
      },
      {
        heading: 'Complementary (Mirror) EQ: Making Space Without Turning Up',
        body: 'In a full worship band, clarity rarely comes from soloing channels—it comes from assigning each instrument its own primary frequency pocket and cutting that pocket slightly on competing instruments. Two instruments occupying the exact same Hz range cause acoustic masking.',
        steps: [
          {
            title: 'Separate Kick Drum and Bass Guitar',
            detail:
              'Decide who owns the sub! Common church recipe: let Kick own 55–65 Hz (tight punch) and cut Bass slightly at 60 Hz, while letting Bass own 90–120 Hz (warm note sustain) and carving a small dip at 100–120 Hz on Kick. Let Kick beater click sit at 3–4 kHz while Bass finger/pick definition sits at 800 Hz–1.2 kHz.',
          },
          {
            title: 'Carve the Vocal Pocket Out of Guitars and Keys',
            detail:
              'Lead vocals live for clarity between 1.5 kHz and 3.5 kHz. Gently dipping -2 to -3 dB around 2–3 kHz (medium Q) on dense electric guitar chords, acoustic strumming, and synth pads lets the vocal step forward effortlessly without pushing the vocal fader into feedback.',
          },
          {
            title: 'Clear the 200–400 Hz Congestion Zone',
            detail:
              'Acoustic guitars, piano left hand, pads, electric guitars, and male vocals all pile up between 200 and 400 Hz. Apply modest -2 to -4 dB cuts in this zone on supporting instruments (acoustic, pads, BVs) so the lead vocal and snare stay crisp.',
          },
        ],
        menuPath: ['Processing Screen', 'PEQ Tab', 'Select Band (LF/LM/HM/HF) > Adjust Freq / Q / Gain'],
        sundayNote:
          'Soloing an acoustic guitar with 300 Hz carved out might sound slightly thin by itself, but un-soloed inside a 6-piece band it will sound sparkling, tight, and glue right around the vocal.',
      },
    ],
    quiz: [
      {
        id: 'fund-eq-q1',
        prompt: 'An acoustic guitar rings sharply at 185 Hz while a dull vocal needs gentle top-end air. Which filter combo fits best?',
        options: [
          'Narrow Q (5–8) cut at 185 Hz; gentle High Shelf (+2 dB) above 10 kHz',
          'Wide Q (0.7) cut at 185 Hz; narrow Q (8.0) boost at 6 kHz',
          'High-Pass Filter at 350 Hz on guitar; Low-Pass Filter at 8 kHz on vocal',
          'Low Shelf cut at 185 Hz; narrow Q (6.0) boost at 12 kHz',
        ],
        correctIndex: 0,
        explanation: 'Cut narrow (high Q) to surgically remove a specific resonance without gutting tone; boost wide or use a gentle 10–16 kHz High Shelf for smooth air without harsh 5–8 kHz sibilance.',
      },
      {
        id: 'fund-eq-q2',
        prompt: 'Kick Drum and Bass Guitar sound solid alone, yet together the low end turns muddy. What is the best mirror EQ move?',
        options: [
          'Boost both Kick and Bass +4 dB at 75 Hz so they lock together louder',
          'Cut 250 Hz on the vocals so the Kick and Bass fundamentals sound brighter',
          'Engage a 120 Hz High-Pass Filter on Kick and Bass to clear room boom',
          'Let Kick own 55–65 Hz and Bass own 90–120 Hz with subtle opposing dips',
        ],
        correctIndex: 3,
        explanation: 'Complementary (mirror) EQ assigns distinct low-frequency pockets so Kick and Bass interlock instead of masking each other.',
      },
      {
        id: 'fund-eq-q3',
        prompt: 'The lead vocal sits buried behind thick guitars and synth pads, and pushing the fader risks feedback. What works best?',
        options: [
          'Boost +6 dB at 3 kHz (narrow Q) on the lead vocal channel',
          'Dip 2–3 kHz gently (-2 to -3 dB) on competing guitars and pads',
          'Boost +4 dB at 6–8 kHz on the vocal to punch above the guitars',
          'Lower the HPF on the guitars to 40 Hz to thin out upper-mids',
        ],
        correctIndex: 1,
        explanation: 'Carving a modest 2–3 kHz pocket out of competing instruments unmasks the vocal and increases perceived vocal volume without losing gain-before-feedback.',
      },
      {
        id: 'fund-eq-q4',
        prompt: 'You set an SQ-5 HPF to 120 Hz using its steepest 24 dB/oct Butterworth slope. Roughly how much is 60 Hz rumble cut?',
        options: ['6 dB', '12 dB', '24 dB', '36 dB'],
        correctIndex: 2,
        explanation: '60 Hz is one octave below 120 Hz. On the SQ-5 (selectable 12, 18, or 24 dB/oct), a 24 dB/oct slope drops 60 Hz by roughly 24 dB (versus ~12 dB at 12 dB/oct).',
      },
    ],
  },

  {
    id: 'fund-dynamics-mastery',
    track: 'fundamentals',
    order: 8,
    level: 'Core Operator',
    title: 'Dynamics Deep Dive: Compression, Limiting & Gating',
    shortTitle: 'Compression & Gate',
    subtitle:
      'Master compressor mechanics, the SQ-5 threshold scale, stock vs. DEEP engines, Peak vs. RMS detection, and sidechain-filtered drum gates.',
    estimatedMinutes: 16,
    tags: ['Compression', 'Limiter', 'Gate', 'Expander', 'Parallel Comp', 'Sidechain'],
    learningObjectives: [
      'Dial in Threshold, Ratio, Knee, Attack, Release, and Makeup Gain deliberately to control peaks or shape punch without audible pumping.',
      'Convert accurately between the SQ-5 compressor threshold scale (0 dB = -18 dBFS, +18 dB = 0 dBFS) and real digital levels.',
      'Distinguish stock SQ-5 dynamics engines (Manual Peak and RMS detection; Tube Stage preamp free upon registration) from optional paid DEEP add-ons (OptTronik, Mighty, Peak Limiter 76, 16T, 16VU) and paid RackExtra FX add-ons (Dynamic EQ, Multiband Comp, De-Esser).',
      'Configure Noise Gates and Expanders with controlled Depth (18 to 24 dB positive attenuation readout) and Sidechain Filters so drums tighten cleanly without choppy silence.',
    ],
    diagram: 'compressor',
    diagramTip:
      'Click Pastor Speech, Worship Vocal, or Drum Bus, then drag Threshold, Ratio, and Test Input to bend the curve and watch live Gain Reduction on the SQ-5 scale (0 dB = -18 dBFS).',
    sections: [
      {
        heading: 'Compressor Mechanics & The SQ-5 Threshold Scale',
        audioDemo: 'compression-even',
        body: 'A compressor is an automated gain-reduction amplifier triggered when signal crosses a Threshold. Understanding how the six core parameters interact separates smooth, invisible dynamic control from squashed, lifeless audio.',
        bulletPoints: [
          'Threshold (SQ-5 scale: -46 dB to +18 dB): Where gain reduction begins. On the SQ-5, Threshold uses the console’s nominal scale where 0 dB = -18 dBFS (yellow meter mark) and +18 dB = 0 dBFS (clip)! For example, a -1 dB threshold setting actually clamps at -19 dBFS—way too low for a limiter. To clamp near -2 or -1 dBFS, set SQ-5 Threshold to +16 or +17 dB.',
          'Ratio (e.g., 3:1, 6:1, ∞:1): Output change per dB over threshold. At 4:1, 12 dB over threshold becomes 3 dB out (9 dB GR). Ratios of 10:1 and above act as a Limiter.',
          'Knee (Hard vs. Soft): Hard Knee engages the full ratio abruptly at threshold (punchy drums, limiting). Soft Knee ramps the ratio smoothly over several dB (transparent Pastor speech and worship vocals).',
          'Attack (ms): How fast the compressor clamps down after crossing threshold. Fast (1–5 ms) catches sharp vocal spikes and bass pops; slow (15–35 ms) lets the initial drum stick crack or pick transient punch through before controlling sustain.',
          'Release (ms): How fast gain returns to normal once signal drops below threshold. Too fast causes distortion/chatter; too slow holds the next quiet word down ("pumping"). Match release to tempo (80–180 ms for vocals, 50–100 ms for punchy drums).',
          'Makeup Gain (dB): Compensates for average level lost to gain reduction. Always A/B bypass at matched loudness—and keep makeup modest on open stage mics so you do not raise the room noise floor.',
        ],
        sq5Tip:
          'Watch the amber Gain Reduction (GR) bar alongside the transfer curve. If GR never returns to 0 dB between phrases, your Threshold is too low or Release is too slow. Remember: 0 dB on the SQ-5 Threshold readout equals -18 dBFS!',
      },
      {
        heading: 'Peak vs. RMS, Stock vs. DEEP Add-Ons & Parallel Compression',
        body: 'How a compressor measures incoming signal changes how it feels. Every SQ-5 ships stock with Manual Peak and RMS compressor detection modes (and Tube Stage preamp is free upon registration). OptTronik (Opto), Mighty, Peak Limiter 76, 16T, and 16VU are optional paid DEEP add-ons (0 extra ms, 0 FX slots), while Dynamic EQ, Multiband Comp, and De-Esser are paid RackExtra FX add-ons (1 FX slot).',
        bulletPoints: [
          'Peak Detection (Stock): Reacts instantaneously to the highest waveform spikes. Ideal for catching sudden shout peaks on a Pastor’s mic, taming sharp acoustic guitar strums, or sample-peak limiting a bus.',
          'RMS Detection (Stock): Averages energy over a short window—closer to how human ears perceive loudness. Ideal for smooth, musical leveling on worship vocals, bass guitar, and stereo mix bus glue.',
          'Free Registration & Paid Add-Ons: Tube Stage preamp is free upon product registration. Optional paid DEEP add-ons (OptTronik for smooth optical vocal/bass leveling, Mighty, Peak Limiter 76, 16T, and 16VU) load directly inside a channel/bus slot with 0 extra ms latency and 0 FX slots. Optional paid RackExtra FX add-ons (Dynamic EQ, Multiband Comp, De-Esser) use 1 FX slot each.',
          'Parallel Compression (New York Compression) on Drums: Send all drums to a stereo Drum Group with heavy compression (8:1 ratio, fast attack 3 ms, fast release 60 ms, 10–15 dB GR) while keeping the dry drum channels assigned directly to Main LR (unlike serial grouping, where you unassign channels from LR to avoid double-bussing!). Blend that crushed parallel bus underneath the dry, punchy drums for massive sustain without losing transient crack.',
        ],
        menuPath: ['Processing Screen', 'Comp Tab', 'Stock: Manual Peak / RMS (DEEP Add-Ons Optional)'],
        commonMistake:
          'Cranking +8 to +12 dB of Makeup Gain on a Pastor’s headset compressor—or assuming OptTronik/Peak Limiter 76 comes pre-unlocked without checking DEEP licensing. Excessive makeup amplifies room reflections during pauses until the headset feeds back.',
      },
      {
        heading: 'Church Dynamics Starting-Point Reference Table',
        body: 'Use these tested starting points during soundcheck, then adjust Threshold by ear while watching the amber GR meter so you hit the target gain reduction only on genuine peaks or emphasis.',
        specTable: {
          headers: ['Source', 'Ratio / Knee', 'Attack / Release', 'Target GR', 'Notes'],
          rows: [
            ['Pastor Speech', '3:1 / Soft', '5–10 ms / 150 ms', '2–4 dB', 'Catches passionate emphasis while keeping pauses natural; minimal makeup gain.'],
            ['Worship Lead Vocal', '4:1 / Soft', '3–5 ms / 100 ms', '4–6 dB', 'Evens out verse vs. belted chorus; RMS stock (or OptTronik DEEP if licensed).'],
            ['Kick Drum', '4:1 / Hard', '20–30 ms / 80 ms', '3–5 dB', 'Slow attack preserves beater click; fast release resets before next beat.'],
            ['Snare Drum', '4:1 / Hard', '15–25 ms / 70 ms', '3–6 dB', 'Adds crack and tightens ring without flattening ghost notes.'],
            ['Bass Guitar', '5:1 / Soft', '10 ms / 120 ms', '4–6 dB', 'Locks uneven string plucks into a solid low-end foundation.'],
            ['Drum Group (Parallel)', '8:1 / Hard', '2–5 ms / 50–80 ms', '10–14 dB', 'Keep dry drums assigned to LR; blend 15–25% crushed bus underneath.'],
          ],
        },
        sundayNote:
          'When compressing a worship vocalist who pulls the mic away on loud notes, keep compression lighter (3:1, 3 dB GR)—they are already "acoustically compressing" themselves.',
      },
      {
        heading: 'Noise Gates, Expanders & Sidechain Filtering',
        audioDemo: 'gate-chopping',
        body: 'A Noise Gate attenuates a channel whenever signal falls below its Threshold—essential for stopping wash and cymbal bleed from pouring into Kick, Snare, and Tom mics. However, a badly set gate sounds choppy and artificial.',
        steps: [
          {
            title: 'Set Depth to 18–24 dB (Positive Attenuation), Not Maximum (60 dB)',
            detail:
              'Real SQ-5 Input Gate Depth runs from 0 to 60 dB as a positive attenuation readout (NOT -80 dB infinite shutoff). Using 18–24 dB of Depth acts like a gentle downward expander: when the drummer hits a tom, cymbals in the background do not suddenly "whoosh" in from near silence.',
          },
          {
            title: 'Use Fast Attack (0.5–2 ms) and Musical Hold + Release',
            detail:
              'A slow gate attack slices off the initial stick hit! Keep Attack near 1 ms, Hold around 30–80 ms (so the drum body breathes), and Release around 150–300 ms on Toms (80–150 ms on Kick/Snare) so decay fades naturally.',
          },
          {
            title: 'Engage the SQ-5 Gate Sidechain Filter',
            detail:
              'Set the Gate’s Key/Sidechain Bandpass Filter to the drum’s fundamental (60–90 Hz on Kick, 160–220 Hz on Snare, 90–150 Hz on Toms). Now the gate only "listens" to that drum and ignores loud cymbals or hi-hat hits right next to it.',
          },
        ],
        sq5Tip:
          'On the SQ-5 Gate screen, tap the Sidechain Filter button and press Listen (Key Listen) with headphones on to hear the exact isolated drum frequency triggering your gate.',
      },
    ],
    quiz: [
      {
        id: 'fund-dyn-q1',
        prompt: 'A vocal peaks 12 dB above threshold at a 4:1 ratio. What is the Gain Reduction (GR) and resulting level above threshold?',
        options: [
          '4 dB of GR; output sits 8 dB above threshold',
          '3 dB of GR; output sits 9 dB above threshold',
          '9 dB of GR; output sits 3 dB above threshold',
          '12 dB of GR; output stays right at threshold',
        ],
        correctIndex: 2,
        explanation: 'At 4:1, 12 dB over threshold is divided by 4, yielding 3 dB over threshold at the output—which means 12 - 3 = 9 dB of gain reduction.',
      },
      {
        id: 'fund-dyn-q2',
        prompt: 'Your Kick Drum loses its beater click whenever the compressor engages. Which parameter is most likely wrong?',
        options: [
          'Release is too short, dropping gain between beats',
          'Attack is too fast (0.5 ms), clamping the hit',
          'Ratio is too gentle (2:1) to add weight and sustain',
          'Detection is set to RMS instead of OptTronik mode',
        ],
        correctIndex: 1,
        explanation: 'An ultra-fast attack grabs the leading transient of the drum hit. Slowing Attack to 20–30 ms lets the beater click pass through before compression clamps the sustain.',
      },
      {
        id: 'fund-dyn-q3',
        prompt: 'You want an SQ-5 channel compressor to begin limiting at -2 dBFS sample peak. Where should its Threshold be set?',
        options: [
          '-2 dB on the SQ-5 screen (-20 dBFS actual level)',
          '0 dB on the SQ-5 screen (-18 dBFS nominal level)',
          '-18 dB on the SQ-5 screen (-36 dBFS actual level)',
          '+16 dB on the SQ-5 screen (-2 dBFS actual level)',
        ],
        correctIndex: 3,
        explanation: 'On the SQ-5 threshold scale (-46 to +18 dB), 0 dB equals -18 dBFS and +18 dB equals 0 dBFS. Therefore -2 dBFS corresponds to +16 dB on the SQ-5 Threshold control.',
      },
      {
        id: 'fund-dyn-q4',
        prompt: 'A loud cymbal crash falsely opens the Rack Tom noise gate and floods the mix with wash. What is the cleanest fix?',
        options: [
          'Tune the Gate Sidechain Filter to the Tom fundamental (120–160 Hz)',
          'Slow the Gate Attack down to 40 ms so cymbal hits slide underneath',
          'Switch the Tom compressor to Manual Peak detection with heavy makeup',
          'Raise Gate Depth from 20 dB up to the 60 dB maximum attenuation',
        ],
        correctIndex: 0,
        explanation: 'Tuning the Gate Sidechain Filter to the Tom’s low fundamental prevents high-frequency cymbal energy from falsely triggering the gate open.',
      },
    ],
  },

  {
    id: 'fund-mics-phase',
    track: 'fundamentals',
    order: 9,
    level: 'Core Operator',
    title: 'Microphones, Polar Patterns, Proximity & Phase/Polarity',
    shortTitle: 'Mics & Polarity',
    subtitle:
      'Leverage transducer physics, aim polar nulls at wedges, manage proximity effect, and eliminate dual-mic phase cancellation with SQ-5 polarity and delay.',
    estimatedMinutes: 15,
    tags: ['Microphones', 'Polar Patterns', 'Proximity Effect', '3:1 Rule', 'Polarity', 'Phase'],
    learningObjectives: [
      'Compare Dynamic, Condenser, and Ribbon transducer physics and select the optimal capsule for every church stage source.',
      'Position floor wedges and noisy instruments directly inside Cardioid (180°), Supercardioid (125°–126°), and Hypercardioid (110°) polar nulls.',
      'Control Proximity Effect and enforce the 3:1 spacing rule to prevent hollow comb filtering on multi-mic stages.',
      'Distinguish Polarity inversion (Ø) from Phase (time delay) and align Kick In/Out and Snare Top/Bottom mics on the SQ-5.',
    ],
    relatedMissionId: 'puzzle-stagebox-mismatch',
    diagram: 'polar-patterns',
    diagramTip:
      'Switch between Omni, Cardioid, Supercardioid, and Figure-8 patterns and rotate the source angle to locate each mic’s null zone for wedge and feedback rejection.',
    sections: [
      {
        heading: 'Transducer Physics: Dynamic vs. Condenser vs. Ribbon',
        body: 'Every microphone converts acoustic air pressure into electrical voltage, but the physical mechanism inside the capsule dictates its transient speed, durability, SPL handling, and sensitivity to distant stage bleed.',
        specTable: {
          headers: ['Type', 'Mechanism', 'Power', 'Strengths & Church Applications'],
          rows: [
            ['Moving-Coil Dynamic', 'Diaphragm attached to copper coil inside magnet', 'None', 'Rugged, high SPL, naturally rejects distant bleed. Best for handheld vocals (SM58/Beta 58A/e945), Kick, Snare, Toms, Guitar cabs.'],
            ['Condenser (Capacitor)', 'Ultra-thin charged diaphragm acting as capacitor plate', '+48V (or pack bias)', 'Lightning-fast transients, extended highs, high sensitivity. Best for Overheads, Choir, Acoustic mic, Pastor earsets/lavs.'],
            ['Ribbon', 'Corrugated aluminum strip suspended in magnetic field', 'None (passive) or +48V (active)', 'Silky high-end roll-off, figure-8 pattern. Great on harsh guitar cabs or brass. Properly wired balanced XLR puts 0 V DC across Pins 2–3; still leave +48V off as insurance against faulty cables.'],
          ],
        },
        sundayNote:
          'Good physical mic placement solves 80% of tone and bleed problems before you touch EQ. Spending 30 seconds positioning a Pastor’s earset capsule at the corner of the mouth beats 15 minutes of surgical PEQ.',
      },
      {
        heading: 'Polar Patterns & Null Point Geometry (Wedge Placement!)',
        body: 'Do not just aim the front of a microphone at what you want to hear—aim its Null Point (angle of maximum rejection) directly at what you want to REJECT (floor wedges, cymbals, guitar amps). Putting a wedge in the wrong spot behind a Supercardioid mic is one of the most common causes of stage monitor feedback.',
        specTable: {
          headers: ['Polar Pattern', 'On-Axis Pickup', 'Null Point (Max Rejection)', 'Critical Stage Placement Rule'],
          rows: [
            ['Omnidirectional', '360° equal', 'None', 'Zero proximity effect; ideal for Pastor earsets (DPA 4066 / Countryman E6). Keep strictly behind PA mains!'],
            ['Cardioid (SM58)', '0° front (heart)', '180° (dead rear)', 'Place a single floor wedge straight behind the mic stand at 180°.'],
            ['Supercardioid (Beta 58A, Sennheiser e945, MKH 50)', 'Tighter front + small rear lobe', '125°–126° off-axis', 'NEVER put a wedge dead-center behind (180° rear lobe picks it up!). Place wedges offset at ~125°–126° left/right.'],
            ['Hypercardioid (Audix OM7)', 'Very tight front + larger rear lobe', '110° off-axis', 'Best side isolation on loud stages; place wedges sharply angled at ~110° off-axis.'],
            ['Figure-8 (Bi-directional)', '0° front & 180° rear', '90° sides (deepest null)', 'Deep side rejection; useful for duets or M/S stereo, rare on loud worship stages.'],
          ],
        },
        commonMistake:
          'Allowing a singer to cup their hand around the mesh grille of a Cardioid or Supercardioid mic. Cupping seals off the rear acoustic interference ports, collapsing the directional pattern into an omnidirectional mic that rings immediately.',
      },
      {
        heading: 'Proximity Effect & The 3:1 Multi-Mic Spacing Rule',
        body: 'Two acoustic phenomena govern close-miked vocals and multi-mic stages: Proximity Effect and Comb Filtering.',
        bulletPoints: [
          'Proximity Effect Physics: All directional mics (Cardioid, Supercardioid, Hypercardioid, Figure-8) operate as pressure-gradient transducers. When a sound source is within 1–3 inches of the capsule, low frequencies (<200 Hz) boost dramatically (+6 to +12 dB). Omnidirectional mics have zero proximity effect.',
          'Managing Proximity: Coach handheld vocalists to maintain consistent 1–2 inch distance. If a singer alternates between eating the grille and holding it at their chest, their bass response swings wildly—use an HPF at 110–130 Hz and gentle low-mid control.',
          'The 3:1 Rule: Whenever two open microphones pick up adjacent stage sources (e.g., two choir mics, two vocalists singing side-by-side, or a podium + handheld), the distance from Mic B to Source A must be >= 3× the distance from Mic A to Source A. This ensures bleed arrives at least ~9–10 dB quieter, preventing hollow, phasey comb filtering.',
          'Pastor Earset vs. Lavalier: An earset sits 1.5 inches from the mouth; a chest lavalier sits 6–8 inches away. By the inverse-square law, the earset gives you ~12–14 dB more direct voice before feedback!',
        ],
      },
      {
        heading: 'Polarity (Ø) vs. Phase: Aligning Dual Mics on the SQ-5',
        audioDemo: 'polarity-cancel',
        body: 'Techs often use "phase" and "polarity" interchangeably, but they are physically different. Polarity (Ø) is a 180° electrical flip (swapping XLR Pin 2 and Pin 3 across all frequencies simultaneously). Phase is a frequency-dependent time delay measured in degrees or milliseconds. When two mics capture the same drum from opposite sides (Snare Top & Bottom, Kick In & Out), their waveforms move in opposite directions and cancel out low-end punch unless you align them.',
        steps: [
          {
            title: 'Check Snare Top vs. Snare Bottom Polarity',
            detail:
              'When a stick strikes the top head downward, the top mic sees negative pressure (air moving away) while the bottom mic sees positive pressure (air pushing toward it). Bring both faders up, select Snare Bottom on the SQ-5, and toggle Polarity (Ø). Keep whichever setting sounds fuller and punchier in the low-mids.',
          },
          {
            title: 'Check Kick In vs. Kick Out (Polarity + Time Delay)',
            detail:
              'Kick Out sits 12–18 inches farther from the beater than Kick In (0.88–1.33 ms at 1.13 ft/ms). First test Polarity (Ø) on Kick Out. Then go to Processing > Preamp > Delay on Kick In and dial 0.9–1.3 ms until the low end locks together with maximum punch.',
          },
          {
            title: 'Verify Drum Overheads Against the Snare',
            detail:
              'Measure both overhead mics equidistant from the center of the Snare drum (using an XLR cable as a string!). Equal distance guarantees the Snare arrives at L and R overheads in phase, keeping the snare dead-center in the stereo image.',
          },
        ],
        menuPath: ['Processing Screen', 'Preamp Tab', 'Polarity (Ø) & Input Delay (ms)'],
        sq5Tip:
          'Every SQ-5 input channel includes an individual Input Delay (up to 341 ms) right next to Polarity (Ø). Delaying the closer mic (e.g., Kick In) by ~1.1 ms aligns it to the farther mic (Kick Out) for huge, phase-coherent low end.',
      },
    ],
    quiz: [
      {
        id: 'fund-mic-q1',
        prompt: 'A vocalist sings into a Supercardioid Sennheiser e945 or Shure Beta 58A with one floor wedge. Where does the wedge belong?',
        options: [
          'Directly in front of the mic stand at 0° facing the grille',
          'Directly behind the mic stand at 180° inside the rear lobe',
          'At 90° straight out to the side like a Figure-8 mic null',
          'Offset to the side around 125°–126° off-axis inside the null',
        ],
        correctIndex: 3,
        explanation: 'Both the Shure Beta 58A and Sennheiser e945 are Supercardioid mics with a small rear lobe at 180° and their deepest rejection null around 125°–126° off-axis.',
      },
      {
        id: 'fund-mic-q2',
        prompt: 'Why do most churches prefer an omnidirectional earset mic for the Pastor over a cardioid chest lavalier?',
        options: [
          'No proximity boom, and ~1.5" placement boosts direct voice',
          'It rejects 360° of room reflections so monitors never cause feedback',
          'It requires no High-Pass Filter because chest rumble cannot reach it',
          'It allows the Pastor to stand directly in front of the main PA speakers',
        ],
        correctIndex: 0,
        explanation: 'Sitting 1.5 inches from the mouth gives ~12–14 dB more direct signal than a chest lavalier, while the omni pattern eliminates proximity boom and off-axis tone shifts.',
      },
      {
        id: 'fund-mic-q3',
        prompt: 'Unmuting Snare Bottom alongside Snare Top suddenly strips away low-end punch and body. What is your first SQ-5 check?',
        options: [
          'Turn on +48V Phantom Power on both Snare channels together',
          'Add 15 ms of Input Delay to the Snare Bottom channel preamp',
          'Toggle Polarity Invert (Ø) on the Snare Bottom channel',
          'Raise the Snare Top HPF up to 250 Hz with a 24 dB/oct slope',
        ],
        correctIndex: 2,
        explanation: 'Because Snare Top and Bottom face opposite sides of the drum, their waveforms are 180° out of polarity. Inverting Polarity (Ø) on Snare Bottom restores full low-end punch.',
      },
      {
        id: 'fund-mic-q4',
        prompt: 'Two choir condenser mics sit 3 feet in front of the choir. What minimum spacing follows the 3:1 rule?',
        options: ['3 feet apart', '9 feet apart', '6 feet apart', '12 feet apart'],
        correctIndex: 1,
        explanation: 'The 3:1 rule states that mic-to-mic spacing should be at least 3 times the mic-to-source distance (3 × 3 ft = 9 ft) to minimize comb filtering.',
      },
    ],
  },

  {
    id: 'fund-worship-soundcheck',
    track: 'fundamentals',
    order: 10,
    level: 'Core Operator',
    title: 'Step-by-Step Full-Band Worship Soundcheck Workflow',
    shortTitle: 'Band Soundcheck',
    subtitle:
      'Run a disciplined 20-minute Sunday morning soundcheck from line check to broadcast verification, build a mono-compatible church mix, and nail worship-to-sermon transitions.',
    estimatedMinutes: 15,
    tags: ['Soundcheck', 'Workflow', 'Band Mix', 'Stereo vs Mono', 'Transitions'],
    learningObjectives: [
      'Execute a structured 20-minute Sunday morning soundcheck sequence without chaos or wasted musician time.',
      'Build a worship mix from the foundation up (Drums → Bass → Harmonic Instruments → Vocals) using the canonical DCA 1–5 map.',
      'Make smart Stereo vs. Mono panning choices for church sanctuaries so listeners on the far left and right seats hear the full band.',
      'Manage smooth, zero-awkwardness audio transitions between high-energy worship, prayer pads, and the sermon.',
    ],
    diagram: 'soundcheck-timeline',
    diagramTip:
      'Click through each timed block of the 20-minute soundcheck timeline to verify who steps up, what SQ-5 checks happen in order, and how to finish before doors open.',
    sections: [
      {
        heading: 'The 20-Minute Sunday Morning Soundcheck Blueprint',
        body: 'Chaotic soundchecks happen when the whole band starts jamming before preamps are staged or IEMs are checked. Complete your silent line check (SLink sync, +48V, batteries, patches) BEFORE musicians walk on stage—and plan to check the Pastor’s mic whenever the Pastor arrives.',
        steps: [
          {
            title: 'Minutes 0–2: Confirm Signals (Silent Line Check Done Before Call Time)',
            detail:
              'Before musicians arrive, verify SLink green sync, +48V on condensers/Active DIs, RF/batteries, and backup wired handheld patched/gain-staged/muted on stage. At minute 0, just confirm each player hits the right SQ-5 channel cleanly.',
          },
          {
            title: 'Minutes 2–6: Drums Foundation + Bass Lock',
            detail:
              'Stage Kick, Snare, Toms, and Overheads with PAFL (-18 dBFS), engage HPFs, check Kick/Snare polarity, and set drum gates. Bring in Bass Guitar next and lock Kick + Bass together in the low end.',
          },
          {
            title: 'Minutes 6–10: Keys, Guitars & Tracks',
            detail:
              'Gain-stage Piano, Synth Pads, Acoustic, Electric Guitars, and Playback Tracks. Engage HPFs (90–120 Hz) and carve modest low-mid space so they never muddy the Kick/Bass foundation.',
          },
          {
            title: 'Minutes 10–13: Worship Vocals (Pastor Mic Checked When Pastor Arrives)',
            detail:
              'Stage Lead Vocal and Background Vocals at full chorus volume (HPF 110–130 Hz, 4:1 vocal compression). Check the Pastor’s headset placement, gain, and feedback margin whenever the Pastor arrives—often separately from the band.',
          },
          {
            title: 'Minutes 13–17: IEM / Monitor Check & Full-Band Run-Through',
            detail:
              'Confirm musicians have SQ4You / personal mixer control (or dial Aux monitor requests cleanly). Run one upbeat song and one quiet bridge song to balance the full band in the sanctuary.',
          },
          {
            title: 'Minutes 17–20: Livestream Bus Check & Scene Save',
            detail:
              'Solo the Broadcast/Livestream bus in headphones, verify vocal-to-band ratio and -14 LUFS loudness target (covered fully in Lesson 12), mute unused stage mics, and store your updated Sunday Scene.',
          },
        ],
        sq5Tip:
          'Use SQ-5 Talkback routed ONLY to stage IEM/Monitor buses (never to LR!) so you can guide musicians calmly during soundcheck without booming across the sanctuary.',
      },
      {
        heading: 'Building the Mix from the Ground Up (Canonical DCA Map)',
        body: 'Great worship mixes are not built by pushing every fader to the top—they are built in priority tiers and controlled smoothly on DCAs once channel balances are dialed in. Use the standard church DCA 1–5 layout so every volunteer sits down at a familiar board.',
        specTable: {
          headers: ['Mix Tier', 'Instruments / Sources', 'Canonical SQ-5 DCA Map'],
          rows: [
            ['Tier 1: Message & Melody', 'Lead Vocal, BGVs / Pastor Headset, Pulpit', 'DCA 1 = Vocals (Lead + BGVs) | DCA 4 = Speaking (Pastor + Handheld)'],
            ['Tier 2: Rhythm Foundation', 'Kick, Snare, Toms, Overheads', 'DCA 3 = Drums (locked with Bass on DCA 2)'],
            ['Tier 3: Harmonic Bed', 'Acoustic, Electric, Bass, Keys/Pads, Tracks', 'DCA 2 = Band (carved around 250 Hz and 2–3 kHz to let Tier 1 breathe)'],
            ['Tier 4: Media & Playback', 'ProPresenter PC L/R, bumper videos, walk-in', 'DCA 5 = Media (keep DCA 6–8 open for Choir, Strings, or FX Returns)'],
          ],
        },
        bulletPoints: [
          'Live rides stay calm on DCA 1–5: Once individual channels are balanced during soundcheck, ride DCA 1 (Vocals), DCA 2 (Band), DCA 3 (Drums), DCA 4 (Speaking), and DCA 5 (Media) from your top control layer.',
          'Check the room physically: Walk the sanctuary during rehearsal—especially the front-center, side aisles, and under-balcony—because FOH booth sound rarely matches every seat.',
        ],
      },
      {
        heading: 'Stereo vs. Mono in Church Sanctuaries (Panning Discipline)',
        body: 'In a recording studio, you sit dead-center between two monitors, so hard-panning Electric Guitar 100% Left and Acoustic 100% Right sounds awesome. In a church sanctuary, 70% of the congregation sits off-axis—hearing primarily either the Left or Right speaker.',
        bulletPoints: [
          'The Hard-Panning Trap: If you hard-pan Lead Guitar 100% Left, the entire right side of the sanctuary loses the guitar solo completely.',
          'Keep Core Elements Dead Center: Kick, Snare, Bass, Lead Vocal, and Pastor MUST stay dead-center (mono) so every seat receives equal impact.',
          'Use Narrow Panning (10 o’clock / 2 o’clock, or 25–35% L/R): Gently spreading stereo Keys, Overheads, and dual Guitars adds subtle width in the center seats while keeping both instruments clearly audible on the far edges.',
          'Check Mono Compatibility: Stereo digital pianos and stereo reverb/chorus guitar pedals can phase-cancel when summed to mono (or on a mono subwoofer/phone livestream). Always audition stereo sources summed to mono during soundcheck!',
        ],
        commonMistake:
          'Hard-panning stereo electric guitar rigs or backing tracks L/R in a wide sanctuary. Half the room hears only a dry rhythm guitar while the other half hears only delay trails.',
      },
      {
        heading: 'Clean Transitions: Worship Set → Prayer → Sermon',
        body: 'Nothing breaks a worshipful moment faster than a loud thump, a dead mic when the Pastor starts speaking, or a hot reverb tail ringing awkwardly over the sermon.',
        steps: [
          {
            title: 'Keep a Gentle Pad Bed Under Prayer Transitions',
            detail:
              'Because ch6 Keys sits OUTSIDE MG 1 (Rhythm), engaging SK2 (Rhythm Mute: Acoustic, Electric, Bass) and easing DCA 3 (Drums) down leaves Keys/Pad playing smoothly at -12 to -15 dB under prayer—never dropping into jarring silence!',
          },
          {
            title: 'Mute Rhythm, Vocals & Drums Only After Musicians Stop',
            detail:
              'Wait until sticks are down and chords finish before pressing SK2 (MG 1 · Rhythm: Acoustic, Electric, Bass — leaves ch6 Keys live!), SK3 (MG 2 · Vox Mute) to silence worship singers, and SK4 (MG 3 · Drums Mute) to silence drums. Never put DCA 4 (Speaking / Pastor) inside any Mute Group!',
          },
          {
            title: 'Pull Down Worship Reverb Before the Sermon',
            detail:
              'Because the canonical rig uses all 8 SoftKeys (SK1–8), pull the FX Return fader down (or recall Scene 2 "Sermon" with filters/safes active) so your ~1.8–2.2s worship reverb tail never muddies speaking. Keep the Pastor’s headset dry, clear, and unmuted 5 seconds before they reach center stage.',
          },
        ],
        sundayNote:
          'Watch the stage, not just the console screen! Seeing the Pastor step onto the platform stairs 10 seconds early gives you plenty of time to unmute their mic and fade the worship pad out gracefully.',
      },
    ],
    quiz: [
      {
        id: 'fund-sc-q1',
        prompt: 'Why avoid hard-panning Electric Guitar 100% Left and Acoustic 100% Right in a typical church sanctuary?',
        options: [
          'Hard panning routes the acoustic guitar straight to the subwoofer',
          'Off-axis seats hear one side and miss the opposite instrument',
          'Hard panning drops the SQ-5 main LR fader headroom by 6 dB',
          'Hard panning prevents stereo guitars from sending to Pre-Fader Aux mixes',
        ],
        correctIndex: 1,
        explanation: 'Unlike a studio sweet spot, most sanctuary seats hear primarily the nearest main speaker. Keep core sources centered and use narrow panning (25–35%) for width.',
      },
      {
        id: 'fund-sc-q2',
        prompt: 'Which sequence represents a disciplined 20-minute Sunday worship soundcheck?',
        options: [
          'Full band run-through → Line Check → Pastor mic → Drum gating → Livestream',
          'Vocals & IEMs → Reverb returns → Drums & Bass → Keys/Guitars → Line Check',
          'Line Check → Drums & Bass → Keys/Guitars → Vocals & Pastor → IEMs & Run → Stream',
          'Livestream EQ → Full band mix → Gain staging → Polarity checks → Patch check',
        ],
        correctIndex: 2,
        explanation: 'Building systematically from Line Check through the rhythm foundation, harmonic instruments, vocals, IEMs, full-band balance, and broadcast prevents chaos and saves time.',
      },
      {
        id: 'fund-sc-q3',
        prompt: 'Why audition stereo keyboards and stereo guitar modelers summed to mono during soundcheck?',
        options: [
          'To catch phase cancellation when stereo sums to mono',
          'To verify the passive stereo DI box has +48V phantom power engaged',
          'To lock Left and Right input preamps to identical DCA 1 control',
          'To check whether the console delay aligns balcony speakers correctly',
        ],
        correctIndex: 0,
        explanation: 'Wide stereo chorus, delay, or reverb often cancels out in mono, leaving the instrument sounding hollow or vanishing on mono sanctuary zones and phone speakers.',
      },
      {
        id: 'fund-sc-q4',
        prompt: 'As worship ends and the Pastor walks up to preach, which transition workflow is cleanest?',
        options: [
          'Engage Rhythm Mute Group immediately mid-chord, then unmute FX Returns',
          'Pull Main LR down to -20 dB until the Pastor reaches center stage',
          'Leave all worship vocal mics open so AMM balances the sermon automatically',
          'Ease down, hit SK2/SK3/SK4 (Keys stays open!) & FX off, Pastor early',
        ],
        correctIndex: 3,
        explanation: 'Smooth DCA fades, muting unused band/vocal mics and pulling FX returns down once players finish, and unmuting the Pastor slightly early prevents awkward silences, feedback, and reverb-soaked preaching.',
      },
    ],
  },

  {
    id: 'fund-acoustics-feedback',
    track: 'fundamentals',
    order: 11,
    level: 'Technical Deep Dive',
    title: 'Room Acoustics, Time Alignment, RTA & Feedback Control',
    shortTitle: 'Acoustics & Feedback',
    subtitle:
      'Apply Gain-Before-Feedback math and NOM rules, ring out rooms with the SQ-5 31-band RTA, and time-align delay speakers using the speed of sound.',
    estimatedMinutes: 17,
    tags: ['Acoustics', 'GBF', 'NOM', 'RTA', 'Time Alignment', 'Comb Filtering'],
    personas: ['experienced'],
    learningObjectives: [
      'Apply the Gain-Before-Feedback (GBF) equation and Number of Open Mics (NOM) rule to explain why muting unused mics and using AMM dramatically stabilize church audio.',
      'Execute a disciplined room and monitor ringing-out procedure using the SQ-5 31-band RTA, PEQ, and GEQ without hollowing out vocal tone.',
      'Calculate precise delay times in milliseconds (1.13 ft/ms or 0.343 m/ms) to time-align Main PA speakers to stage backline and Delay/Balcony fills to Mains.',
      'Diagnose and mitigate comb filtering and slapback echo in hard-walled, reflective sanctuaries.',
    ],
    diagram: 'time-alignment',
    diagramTip:
      'Drag the distance slider to convert feet or meters between stage and fill speakers into milliseconds of delay (≈1.13 ft/ms) so arrivals lock in time cleanly.',
    sections: [
      {
        heading: 'Gain-Before-Feedback (GBF) Physics & The NOM Rule',
        body: 'Acoustic feedback is governed by physics, not luck. The acoustic Gain-Before-Feedback equation shows that every doubling of distance or open microphones shifts your feedback margin predictably. You get far more feedback headroom from physical discipline than from carving 15 notches in an EQ.',
        specTable: {
          headers: ['Factor', 'Physical Rule / Formula', 'Impact on Sanctuary Feedback Margin'],
          rows: [
            ['Mic-to-Mouth Distance (Ds)', 'Halving distance adds +6 dB GBF', 'Coaching a speaker from 6" to 3" is worth +6 dB of free, clean volume.'],
            ['Number of Open Mics (NOM)', 'Loss = 10 × log₁₀(NOM) dB', 'Every doubling of open mics loses 3 dB GBF (2 mics = -3 dB, 4 = -6 dB, 8 = -9 dB).'],
            ['Mic-to-Speaker Distance (D1)', 'Doubling distance adds +6 dB (up to critical distance)', 'Keep pastors and vocalists strictly behind the plane of the main PA speakers.'],
            ['SQ-5 AMM (Auto Mic Mixer)', 'Keeps total system gain constant across panel mics', 'Maintains NOM = 1 equivalent gain even with 4–6 panel/pastor mics open!'],
          ],
        },
        sq5Tip:
          'For multi-speaker panels, Q&As, or co-pastoring moments, assign all speaking mics to the SQ-5 AMM (Automatic Mic Mixer). AMM dynamically shares gain so total open-mic gain never exceeds a single microphone—eliminating the NOM feedback penalty.',
        commonMistake:
          'Leaving 4 background vocal mics and the podium mic unmuted during the sermon. Having 5 extra open mics quietly steals 7–8 dB of Gain-Before-Feedback from the Pastor’s headset.',
      },
      {
        heading: 'Step-by-Step Room & Monitor Ringing-Out Procedure (SQ-5 RTA)',
        body: 'Ringing out a sanctuary PA or floor wedge identifies the room’s worst resonant frequencies before the congregation arrives. The SQ-5 overlays a live 31-band Real-Time Analyzer (RTA) directly behind every PEQ and GEQ screen, lighting the loudest frequency band in bright red.',
        steps: [
          {
            title: 'Set Normal Gain, HPF, and Polar Placement First',
            detail:
              'Never ring out a poorly gain-staged mic. Stage preamp gain to -18 dBFS, engage HPF (110–130 Hz), and have someone stand in the actual preaching/singing spot (human bodies absorb sound and change reflections).',
          },
          {
            title: 'Bring Level Up Slowly Until the First Ring Appears',
            detail:
              'With the room quiet, slowly raise the channel fader (or wedge Aux master) until you hear the very first subtle, sustained tonal ring—do not blast into a full howl.',
          },
          {
            title: 'Identify the Red RTA Peak & Notch Narrowly',
            detail:
              'Look at the SQ-5 PEQ (or output GEQ) RTA overlay. Spot the single tall red bar, dial a narrow cut (Q = 6–8 on PEQ, or pull the single 1/3-octave band on GEQ) by -3 to -5 dB until the ring disappears.',
          },
          {
            title: 'Stop After 3–5 Notches and Pull Back 3–4 dB for Safety',
            detail:
              'Repeat only for the top 3–5 problem frequencies. Once ringing stops, pull the fader back 3–4 dB to establish your operational safety margin. If you need 10+ deep cuts, stop—fix speaker aim, mic placement, or room acoustics instead.',
          },
        ],
        menuPath: ['Select Mix/Channel', 'Processing > PEQ or GEQ', 'Verify RTA Overlay Active'],
        sundayNote:
          'An empty sanctuary is more reflective than a full room of people wearing clothes. Expect slightly more ringing at 7:30 AM soundcheck than at 10:00 AM service—do not over-carve the vocal tone.',
      },
      {
        heading: 'Time Alignment Math: Speed of Sound & Delay Speakers',
        body: 'Electricity travels through XLR and speaker wire near the speed of light, while sound travels slowly through air at roughly 1,130 feet per second (343 meters per second) at 70°F (21°C). That equals 1.13 ft/ms (or 0.885 ms per foot) / 0.343 m/ms. When balcony or under-balcony delay speakers fire simultaneously with the front mains, listeners in the back hear the closer delay speaker first and the main PA 30–60 ms later—creating a smeared, echoing sound.',
        specTable: {
          headers: ['Alignment Scenario', 'Formula', 'Worked Church Example'],
          rows: [
            ['Delay / Balcony Fill to Mains', 'Delay (ms) = Distance (ft) ÷ 1.13', 'Delay speaker is 45 ft behind (farther from stage than) Mains: 45 ÷ 1.13 = 39.8 ms. Add +5 to +10 ms Haas offset = ~45–50 ms so ears localize to the stage!'],
            ['Mains Delayed to Stage Backline', 'Delay (ms) = Stage-to-Mains (ft) ÷ 1.13', 'Acoustic snare drum sits 14 ft behind Main PA: 14 ÷ 1.13 = 12.4 ms delay on Mains Matrix so acoustic + PA snare hit together.'],
            ['Metric Formula', 'Delay (ms) = Distance (m) ÷ 0.343', 'Delay speaker 12 m behind (farther from stage than) Mains: 12 ÷ 0.343 = 35.0 ms (+5–10 ms Haas = ~42 ms).'],
          ],
        },
        bulletPoints: [
          'The Haas (Precedence) Effect: Human brains localize sound toward whichever speaker arrives FIRST (within a ~5–30 ms window). Adding 5–10 ms extra delay to a balcony fill makes the back row feel like the sound is still coming naturally from the pastor on stage rather than the speaker over their head.',
          'Use SQ-5 Matrix Outputs for Delay Fills: Route LR to Matrix 1 (Mains) and Matrix 2 (Balcony Delays), then enter the exact millisecond delay on Matrix 2’s output delay screen.',
        ],
        menuPath: ['Select Matrix Bus', 'Processing Screen', 'Output Delay (ms / ft / m)'],
        sq5Tip:
          'The SQ-5 Output Delay screen lets you toggle units between milliseconds (ms), feet (ft), and meters (m)—it does the speed-of-sound math automatically!',
      },
      {
        heading: 'Taming Comb Filtering & Slapback Echo in Reflective Sanctuaries',
        audioDemo: 'reverb-predelay',
        body: 'Many churches meet in gyms, multi-purpose rooms, or stone/glass sanctuaries with long reverberation times (RT60 > 1.8 seconds). When direct PA energy slams into a flat rear wall and bounces back 40–80 ms later, you get distinct slapback echo; when two closely spaced reflections mix, you get metallic comb filtering.',
        bulletPoints: [
          'Aim speakers at people, not walls: Tilt main speakers downward so the high-frequency horn pattern covers the seated congregation and terminates below the rear wall.',
          'Lower stage volume first: Every dB of acoustic drum or guitar amp bounce off the back wall reduces speech intelligibility across the room.',
          'Keep room energy out of the low-mids: Reflective sanctuaries build up muddy reverb between 150–400 Hz. Tight HPFs and modest 250 Hz cuts keep reverberant rooms dramatically clearer.',
          'Avoid artificial reverb overload: In reflective sanctuaries, keep vocal plates/halls tight around 1.8–2.2s decay / 25–60 ms pre-delay (closer to 1.2–1.5s when RT60 > 1.5s) so lyrics stay clear instead of smearing together.',
        ],
      },
    ],
    quiz: [
      {
        id: 'fund-ac-q1',
        prompt: 'You have 1 Pastor mic open at its feedback limit, then unmute 3 more equal-gain panel mics (4 total). What GBF margin is lost?',
        options: ['3 dB total', '4 dB total', '6 dB total', '12 dB total'],
        correctIndex: 2,
        explanation: 'Every doubling of open mics loses 3 dB of GBF: 1 → 2 mics loses 3 dB, and 2 → 4 mics loses another 3 dB, for 6 dB total loss (10 × log₁₀(4) = 6.02 dB).',
      },
      {
        id: 'fund-ac-q2',
        prompt: 'Under-balcony delay fills sit 34 ft behind (farther from stage than) the Main PA. What base delay belongs on the Delay Matrix?',
        options: ['~12 ms base', '~20 ms base', '~48 ms base', '~30 ms base'],
        correctIndex: 3,
        explanation: 'Using 1.13 ft/ms: 34 ft ÷ 1.13 = 30.1 ms. Adding 5–10 ms of Haas offset (~35–40 ms total) keeps listeners’ ears localized toward the stage.',
      },
      {
        id: 'fund-ac-q3',
        prompt: 'Why add +5 to +10 ms of extra Haas offset beyond exact distance alignment on balcony delay speakers?',
        options: [
          'Ears localize to the first arrival, keeping focus naturally on stage',
          'Extra delay adds +3 dB of coherent gain directly under the balcony',
          'Extra delay removes metallic comb filtering below 250 Hz automatically',
          'Extra delay lets delay fills act as acoustic bass traps for mains',
        ],
        correctIndex: 0,
        explanation: 'The Precedence (Haas) Effect causes listeners to localize sound to the earliest arrival within ~5–30 ms, preserving natural stage realism.',
      },
      {
        id: 'fund-ac-q4',
        prompt: 'After 9 deep EQ cuts ringing out a Pastor headset, it still feeds back at normal level. What should you do next?',
        options: [
          'Switch the output EQ from 1/3-octave GEQ over to 4-band PEQ cuts',
          'Stop EQing and fix mic distance, speaker aim, or stage position',
          'Add 3 dB of compression Makeup Gain so the voice clears the room',
          'Route the headset through a Post-Fader Aux to bypass LR ringing',
        ],
        correctIndex: 1,
        explanation: 'Needing 9+ notches proves a physical/acoustic problem (mic too far from mouth, speaker aimed at stage, or Pastor standing in front of mains)—not an EQ problem.',
      },
    ],
  },

  {
    id: 'fund-broadcast-troubleshooting',
    track: 'fundamentals',
    order: 12,
    level: 'Technical Deep Dive',
    title: 'Broadcast Loudness (LUFS), Wireless RF & Systematic Troubleshooting',
    shortTitle: 'Loudness, RF & Fixes',
    subtitle:
      'Hit -14 LUFS / -1 dBTP livestream targets, account for SQ-5 sample-peak limiters, maintain wireless RF hygiene, and isolate dead channels fast.',
    estimatedMinutes: 17,
    tags: ['LUFS', 'Livestream', 'Wireless RF', 'Troubleshooting', 'Half-Splitting', 'Ground Loop'],
    personas: ['experienced'],
    learningObjectives: [
      'Deliver church livestreams hitting -14 LUFS integrated loudness and -1 dBTP true peak ceiling using a dedicated Broadcast Bus plus encoder true-peak limiting.',
      'Set SQ-5 sample-peak broadcast limiting accurately (+16/+17 dB threshold = -2/-1 dBFS, NOT -1 dB = -19 dBFS) without confusing dBFS for dBTP.',
      'Apply wireless RF hygiene: antenna line-of-sight, frequency coordination, battery voltage awareness, and 3-stage wireless gain staging.',
      'Execute Half-Splitting diagnostics to isolate dead channels rapidly and eliminate 60Hz ground-loop hum safely.',
    ],
    relatedMissionId: 'puzzle-silent-livestream',
    diagram: 'troubleshooting-tree',
    diagramTip:
      'Pick a live-service failure symptom and step through each half-splitting branch in signal-flow order to isolate RF, SLink, routing, or broadcast encoder faults quickly.',
    sections: [
      {
        heading: 'Livestream Loudness Math: -14 LUFS, Sample-Peak vs. True-Peak (dBTP)',
        inlineVisual: 'broadcast-loudness',
        body: 'Sending your raw FOH Left/Right mix straight to YouTube or Facebook is the #1 reason church livestreams sound quiet, muddy, or drum-less. In the sanctuary, loud acoustic drums and guitar amps fill the room naturally—so you barely turn them up in the FOH PA. Online viewers hear NONE of that acoustic stage sound! Plus, viewers listen on tiny phone speakers in noisy kitchens, where wide 25 dB FOH dynamic range makes quiet prayers inaudible.',
        specTable: {
          headers: ['Broadcast Metric', 'Target Spec (YouTube / Facebook)', 'Why It Matters'],
          rows: [
            ['Integrated Loudness', '-14 LUFS (±1 LU)', 'YouTube turns louder streams down and leaves quieter streams (-24 LUFS) frustratingly quiet on phones.'],
            ['True Peak Ceiling', '-1.0 dBTP (Encoder / DAW Limiter)', 'Prevents inter-sample clipping during AAC/MP3 encoding—requires a true-peak limiter downstream of the SQ-5.'],
            ['SQ-5 Bus Limiter (Sample-Peak)', 'Threshold +16 to +17 dB (-2 to -1 dBFS)', 'SQ-5 onboard compressors measure sample peak (dBFS), NOT dBTP. Setting -1 dB actually clamps at -19 dBFS!'],
            ['Loudness Range (LRA)', '6 – 10 LU (tighter than FOH)', 'Keeps Pastor whispers audible on phone speakers without blasting during worship choruses.'],
          ],
        },
        bulletPoints: [
          'Always use a dedicated Broadcast Bus (Aux Mix in Post-Fader mode for independent instrument offsets, or a separate DAW/matrix mix with gentle bus compression).',
          'Add subtle Congregation/Room Condenser Mics (high-passed at 180 Hz, tucked low) ONLY to the livestream bus so online viewers feel the church singing together instead of a sterile studio dry vocal.',
          'Check your livestream on cheap earbuds or a phone speaker—if the bass disappears on a phone, add a touch of 800 Hz–1.2 kHz harmonic definition to Bass and Kick.',
        ],
        sq5Tip:
          'Put a gentle 2.5:1 RMS compressor (3–4 dB GR) on your SQ-5 Broadcast Aux/Matrix output. If using the SQ-5 onboard compressor as a safety peak limiter, remember it is sample-peak (NOT true-peak dBTP) and set Threshold to +16 or +17 dB (-2/-1 dBFS)—never -1 dB (-19 dBFS)! Then engage a dedicated true-peak (-1.0 dBTP) brickwall limiter inside OBS, your hardware stream encoder, or your broadcast DAW.',
      },
      {
        heading: 'Wireless Microphone RF Hygiene & 3-Stage Gain Staging',
        body: 'Wireless dropouts during a sermon are almost always preventable physics problems, not "bad luck." Radio Frequency (RF) UHF signals behave much like visible light—metal racks, concrete pillars, LED video walls, and human bodies (mostly water!) absorb them.',
        specTable: {
          headers: ['RF Factor', 'Best Practice', 'Common Failure Mode'],
          rows: [
            ['Antenna Line-of-Sight', 'Mount paddle/whip antennas above head height with clear view of stage', 'Hiding receivers inside a closed metal rack behind FOH or behind an LED wall'],
            ['Frequency Coordination', 'Run RF Group/Channel scan weekly (or use Wireless Workbench) in the sanctuary', 'Leaving UHF receivers (470–608 MHz) on factory defaults that collide with local DTV channels (UHF does NOT collide with 2.4 GHz Wi-Fi—only 2.4 GHz wireless mics do!)'],
            ['Battery Discipline', 'Fresh high-grade Alkaline or smart Li-Ion rechargeables every Sunday; check voltage/runtime', 'Trusting "2 bars left" on an alkaline AA—alkaline voltage drops off a cliff suddenly!'],
            ['3-Stage Gain Staging', '1) Beltpack input gain → 2) Receiver output level → 3) SQ-5 Preamp gain', 'Clipping the beltpack transmitter (red peak on pack!)—turning down SQ-5 gain cannot fix already-clipped wireless audio'],
          ],
        },
        sundayNote:
          'Always keep a wired SM58 ("God Mic") patched, gain-staged, and muted on stage as an instant zero-RF backup if a wireless transmitter fails mid-sermon.',
      },
      {
        heading: 'The Half-Splitting Diagnostic Protocol (Solve Dead Channels Fast)',
        body: 'When a channel goes dead 2 minutes before service, random guessing wastes precious seconds. Half-Splitting divides the signal chain in half at the SQ-5 input meter so one glance immediately eliminates 50% of possible causes.',
        steps: [
          {
            title: 'Check the Midpoint: SQ-5 Input Meter (or PAFL)',
            detail:
              'Have someone speak/play into the source and look at the channel’s input meter (or press PAFL). Does green signal jump?',
          },
          {
            title: 'Branch A — Signal IS Present at Input Meter',
            detail:
              'The mic, battery, wireless link, cable, stagebox, and preamp are 100% GOOD. Check console/downstream only: Channel Mute, Mute Group (flashing red!), DCA Mute, Fader position, LR Assign (Hold far-left Assign + press Sel), Output Patch, or PA Amp power.',
          },
          {
            title: 'Branch B — NO Signal at Input Meter',
            detail:
              'The fault is upstream of the preamp. Check: I/O Input Patch (correct Local vs. SLink socket?), +48V Phantom Power (for condensers/Active DIs), wireless receiver RF & AF meters, transmitter mute switch, battery, or XLR cable.',
          },
          {
            title: 'Read Wireless RF vs. AF Meters to Isolate Pack vs. Cable',
            detail:
              'No RF = transmitter off, dead battery, wrong frequency, or antenna issue. Full RF + Zero AF = beltpack muted or broken headset cable. Full RF + Full AF = bad XLR from receiver to console or wrong I/O patch.',
          },
        ],
        menuPath: ['Meters Screen', 'Inputs Tab (Verify Signal)', 'I/O Screen (Verify Patch)'],
      },
      {
        heading: 'Eliminating 60Hz Ground Loops Safely (Never Lift AC Ground!)',
        body: 'A steady, loud 60Hz hum (with buzzing harmonics at 120Hz, 180Hz, and 240Hz) when plugging in a keyboard, bass amp, or Media PC is almost always a Ground Loop. It occurs when two AC-powered devices plugged into different electrical circuits have a slight voltage potential difference between their grounds, driving 60Hz current along the audio cable shield.',
        bulletPoints: [
          'Fix #1 — DI Box Ground Lift: Press the GND LIFT switch on the DI box. This disconnects XLR Pin 1 (audio shield) to break the loop while keeping the 3-prong AC electrical safety ground completely intact.',
          'Fix #2 — Transformer Isolation: Always interface laptops, ProPresenter PCs, and video switchers through a transformer-isolated DI (e.g., Radial ProAV2 or Iso-Max) to galvanically isolate audio grounds.',
          'Fix #3 — Unified Power Circuit: Plug stage amps, keyboards, and pedalboards into the same clean audio power circuit/conditioner whenever possible.',
          'CRITICAL SAFETY RULE: NEVER use a 3-prong-to-2-prong AC "cheater plug" or snap off the ground pin on a power cord. Lifting AC safety ground removes shock protection and can electrocute a musician touching a mic and guitar simultaneously.',
        ],
        commonMistake:
          'Trying to "EQ away" a 60Hz ground loop with a 100Hz High-Pass Filter. Because ground loops contain strong odd and even harmonics (120Hz, 180Hz, 240Hz, 300Hz), the buzz still cuts right through the mix.',
      },
    ],
    quiz: [
      {
        id: 'fund-bt-q1',
        prompt: 'How should you limit peaks on an SQ-5 Broadcast bus aiming for -14 LUFS and a -1.0 dBTP true-peak ceiling?',
        options: [
          'Set +16/+17 dB (-2/-1 dBFS) on SQ-5 and true-peak limit in OBS',
          'Set SQ-5 threshold to -1 dB (which yields a true-peak -1.0 dBTP ceiling directly)',
          'Leave the Broadcast bus uncompressed and copy the sanctuary Main LR mix straight out',
          'Lower the SQ-5 Broadcast output patch fader by -14 dB so peaks never clip AAC audio',
        ],
        correctIndex: 0,
        explanation: 'SQ-5 onboard compressors are sample-peak (not true-peak dBTP) and use 0 dB = -18 dBFS. Set +16/+17 dB (-2/-1 dBFS) on the desk and run true-peak -1.0 dBTP limiting in OBS/encoder.',
      },
      {
        id: 'fund-bt-q2',
        prompt: 'A Pastor’s wireless headset sounds distorted even though the SQ-5 input meter only reads -20 dBFS. Where is the clip?',
        options: [
          'The sanctuary subwoofers are polarity-inverted against the mains',
          'The SQ-5 Broadcast Aux bus limiter is set to +16 dB threshold',
          'The UHF receiver drifted into a local digital TV channel mid-sermon',
          'The wireless beltpack transmitter’s input gain is clipping upstream',
        ],
        correctIndex: 3,
        explanation: 'Wireless systems have 3 gain stages. If the transmitter input clips, turning down the SQ-5 preamp only makes the already-distorted audio quieter.',
      },
      {
        id: 'fund-bt-q3',
        prompt: 'Half-splitting a silent Acoustic Guitar channel shows healthy -18 dBFS on PAFL, yet nothing hits the PA. What is ruled out?',
        options: [
          'Channel unassigned from the main LR mix bus',
          'Active Mute Group or muted parent DCA 2 fader',
          'Dead guitar battery, bad DI box, or broken stage XLR',
          'Channel fader pulled down at -∞ or wrong output patch',
        ],
        correctIndex: 2,
        explanation: 'Healthy pre-fader meter signal at the SQ-5 proves the guitar, battery, DI, cable, stagebox, and preamp are all working—focus immediately on console mutes, DCAs, and LR assignment.',
      },
      {
        id: 'fund-bt-q4',
        prompt: 'Connecting the ProPresenter Media PC triggers a loud 60/120 Hz ground-loop buzz. What is the safest fix?',
        options: [
          'Insert a 3-prong-to-2-prong AC cheater plug on the Media PC power brick',
          'Use a transformer-isolated stereo DI box with its Ground Lift engaged',
          'Engage a 120 Hz High-Pass Filter with 24 dB/oct slope on both PC channels',
          'Flip Polarity (Ø) on the Media PC Left channel to cancel the 60 Hz hum',
        ],
        correctIndex: 1,
        explanation: 'A transformer-isolated DI with Ground Lift safely breaks the audio shield ground loop while keeping AC electrical safety ground intact—and cuts harmonics that HPF misses.',
      },
    ],
  },
];
