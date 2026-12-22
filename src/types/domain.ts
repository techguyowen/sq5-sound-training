export type AppView = 'dashboard' | 'curriculum' | 'simulator' | 'drills' | 'tools';

export type TrackId = 'sq5' | 'fundamentals';

export type ExperienceMode = 'beginner' | 'experienced' | 'all';

export type DiagramKind =
  | 'signal-flow'
  | 'eq-bands'
  | 'compressor'
  | 'sq5-panels'
  | 'cables-plugs'
  | 'sends-on-faders'
  | 'audio-ear-lab'
  | 'polar-patterns'
  | 'troubleshooting-tree'
  | 'slink-topology'
  | 'bus-dca-map'
  | 'scene-protection'
  | 'amm-gain-sharing'
  | 'db-meter-ruler'
  | 'time-alignment'
  | 'soundcheck-timeline'
  | 'broadcast-chain'
  | 'vsc-switch'
  | 'layer-strip-map'
  | 'workflow-speed'
  | 'fx-rack-budget'
  | 'channel-strip-anatomy'
  | 'panic-reset-flow'
  | 'power-commission-flow'
  | 'platform-translator-map'
  | 'sermon-media-handoff'
  | 'gain-stage-ladder'
  | 'sq5-eq-screen';

export type InlineVisualKind =
  | 'talkback-routing'
  | 'aux-fed-subs'
  | 'broadcast-loudness'
  | 'sq-drive-vs-usbb';

export type LessonAudioDemoId =
  | 'hpf-rumble'
  | 'vocal-mud'
  | 'compression-even'
  | 'gate-chopping'
  | 'polarity-cancel'
  | 'feedback-notch'
  | 'reverb-predelay'
  | 'clipping-headroom'
  | 'ground-hum'
  | 'de-esser-sibilance';

export interface LessonStep {
  title: string;
  detail: string;
}

export interface LessonSpecTable {
  headers: string[];
  rows: string[][];
}

export interface LessonSection {
  heading: string;
  body: string;
  sq5Tip?: string;
  sundayNote?: string;
  commonMistake?: string;
  bulletPoints?: string[];
  menuPath?: string[];
  steps?: LessonStep[];
  specTable?: LessonSpecTable;
  inlineVisual?: InlineVisualKind;
  audioDemo?: LessonAudioDemoId;
}

export interface LessonSummaryCard {
  title: string;
  points: string[];
}

export interface QuizQuestion {
  id: string;
  prompt: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export type LessonLevel =
  | 'Absolute Basics'
  | 'Foundations'
  | 'Core Operator'
  | 'Technical Deep Dive';

export interface Lesson {
  id: string;
  track: TrackId;
  order: number;
  level: LessonLevel;
  title: string;
  shortTitle?: string;
  subtitle: string;
  estimatedMinutes: number;
  tags: string[];
  personas?: Exclude<ExperienceMode, 'all'>[];
  summaryCard?: LessonSummaryCard;
  learningObjectives: string[];
  relatedMissionId?: string;
  sections: LessonSection[];
  diagram?: DiagramKind;
  diagramTip?: string;
  quiz: QuizQuestion[];
}

export type SQ5Screen =
  | 'processing'
  | 'routing'
  | 'io'
  | 'fx'
  | 'scenes'
  | 'meters'
  | 'setup';

export type SQ5Layer = 'A' | 'B' | 'C' | 'D' | 'E' | 'F';

export type SQ5MixBus = 'LR' | 'Aux1' | 'Aux2' | 'Aux3' | 'FX1';

export type SQ5SendBus = Exclude<SQ5MixBus, 'LR'>;

export type SQ5AuxBus = Exclude<SQ5MixBus, 'LR' | 'FX1'>;

export type SQ5MuteGroupId = 1 | 2 | 3 | 4;

export type SQ5InputSource = 'Local' | 'SLink' | 'USB';

export type SQ5DirectOutTap =
  | 'Post-Preamp'
  | 'Post-HPF'
  | 'Post-Gate'
  | 'Post-EQ'
  | 'Post-Comp'
  | 'Post-Delay';

export type SQ5AuxSourceTap = 'Post-Preamp' | 'Post-EQ' | 'Post-Comp' | 'Post-Delay';

export type SQ5OutputTarget = 'Local' | 'SLink' | 'USB';

export type SQ5OutputBus = 'LR' | 'Aux1' | 'Aux2' | 'Aux3';

export type SQ5UsbMode = 'SQ-Drive' | 'USB-B';

export type SQ5AmmMode = '2x24' | '1x48';

export type SQ5HpfSlopeDb = 12 | 18 | 24;

export interface SQ5OutputPatch {
  busId: SQ5OutputBus;
  label: string;
  target: SQ5OutputTarget;
  socketPair: string;
}

export type SQ5SoftKeyAction =
  | 'tap-tempo'
  | 'mute-group-1'
  | 'mute-group-2'
  | 'mute-group-3'
  | 'mute-group-4'
  | 'talkback'
  | 'sq-drive-rec'
  | 'scene-next';

export interface SQ5SoftKey {
  id: number;
  label: string;
  action: SQ5SoftKeyAction;
  active: boolean;
}

export interface PEQBand {
  label: 'LF' | 'LM' | 'HM' | 'HF';
  freqHz: number;
  gainDb: number;
  q: number;
}

export type SQ5ChannelColor =
  | 'cyan'
  | 'amber'
  | 'emerald'
  | 'violet'
  | 'rose'
  | 'blue'
  | 'slate';

export interface SQ5Channel {
  id: string;
  number: number;
  name: string;
  color: SQ5ChannelColor;
  source: SQ5InputSource;
  socket: number;
  gainDb: number;
  pad20db: boolean;
  phantom48v: boolean;
  requiresPhantom48v?: boolean;
  polarityInvert: boolean;
  delayMs: number;
  ammAssigned: boolean;
  assignedToLR: boolean;
  hpfOn: boolean;
  hpfHz: number;
  hpfSlopeDb: SQ5HpfSlopeDb;
  gateOn: boolean;
  gateThresholdDb: number;
  gateDepthDb?: number; // 0..60 positive attenuation readout (default 24)
  gateAttackMs?: number; // 0.05..200 (default 1)
  gateHoldMs?: number; // 1..2000 (default 50)
  gateReleaseMs?: number; // 10..4000 (default 150)
  compOn: boolean;
  compThresholdDb: number;
  compRatio: number;
  compMode?: 'RMS' | 'Peak'; // real SQ-5 stock detection modes (default 'RMS')
  compKnee?: 'Hard' | 'Soft'; // default 'Soft'
  compAttackMs?: number; // 0.3..300 (default 10)
  compReleaseMs?: number; // 10..2000 (default 120)
  compMakeupDb?: number; // 0..18 (default 0)
  peqOn: boolean;
  peqBands: PEQBand[];
  muted: boolean;
  pafl: boolean;
  faderDb: number;
  sends: Record<SQ5SendBus, number>;
  sendPreFader: Record<SQ5SendBus, boolean>;
  dca: number | null;
  muteGroup: number | null;
  ganged: boolean;
  stereoLinked: boolean;
  nominalInputDb: number;
}

export interface SQ5Scene {
  id: number;
  name: string;
  description: string;
}

export interface SQ5AuxMaster {
  name: string;
  faderDb: number;
  muted: boolean;
  color: string;
}

export interface SQ5GlobalFilters {
  preamps: boolean;
  ioPatch: boolean;
  network: boolean;
  mixConfig: boolean;
  auxSends: boolean;
}

export interface SQ5ConsoleState {
  activeScreen: SQ5Screen;
  activeLayer: SQ5Layer;
  activeMix: SQ5MixBus;
  selectedChannelId: string;
  channels: Record<string, SQ5Channel>;
  channelOrder: string[];
  layerChannels: Record<SQ5Layer, string[]>;
  muteGroups: Record<SQ5MuteGroupId, boolean>;
  activeScene: number;
  scenes: SQ5Scene[];
  lrFaderDb: number;
  dcaFaders: Record<number, number>;
  auxMasters: Record<SQ5SendBus, SQ5AuxMaster>;
  auxSourceTap: Record<SQ5AuxBus, SQ5AuxSourceTap>;
  directOutTap: SQ5DirectOutTap;
  outputPatches: Record<SQ5OutputBus, SQ5OutputPatch>;
  ammEnabled: boolean;
  ammMode: SQ5AmmMode;
  ammFollowFader: boolean;
  usbMode: SQ5UsbMode;
  globalFilters: SQ5GlobalFilters;
  channelSafes: string[];
  busConfig: {
    auxCount: number;
    groupCount: number;
  };
  sq4YouEnabled: boolean;
  softKeys: SQ5SoftKey[];
  tapTempoBpm: number;
  tapTempoLastMs: number | null;
  fxDecaySec: number;
  fxPreDelayMs: number;
  sqDriveRecording: boolean;
  talkbackActive: boolean;
}

export type SimulatorGuideTarget =
  | 'mix-lr'
  | 'mix-aux1'
  | 'mix-aux2'
  | 'mix-aux3'
  | 'mix-fx1'
  | 'layer-bar'
  | 'screen-tabs'
  | 'channel-strip'
  | 'strip-gain'
  | 'strip-pad'
  | 'strip-48v'
  | 'strip-polarity'
  | 'strip-hpf'
  | 'strip-comp'
  | 'strip-peq'
  | 'fader-mute'
  | 'fader-sel'
  | 'fader-pafl'
  | 'fader-slider'
  | 'io-inputs'
  | 'io-outputs'
  | 'routing-panel'
  | 'setup-amm'
  | 'setup-bus'
  | 'setup-usb'
  | 'scenes-safes'
  | 'scenes-list'
  | 'fx-panel'
  | 'meters-panel'
  | 'softkeys'
  | 'aux-master';

export interface MissionStepGuide {
  target: SimulatorGuideTarget;
  screenTab?: SQ5Screen;
  utilityFocus?: 'amm' | 'usb';
  ioSubTab?: 'inputs' | 'outputs';
  channelId?: string;
  cueText: string;
  whyText: string;
}

export interface MissionStep {
  id: string;
  instruction: string;
  hint: string;
  guide?: MissionStepGuide;
  isSatisfied: (state: SQ5ConsoleState) => boolean;
}

export interface SimulatorMission {
  id: string;
  title: string;
  category: 'walkthrough' | 'puzzle';
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
  brief: string;
  whyThisLab?: string;
  initialSetup?: (base: SQ5ConsoleState) => SQ5ConsoleState;
  steps: MissionStep[];
  completionNote: string;
}

export interface MentorHuddleCard {
  id: string;
  title: string;
  durationMinutes: number;
  audience: 'New Volunteer' | 'Transitioning Tech' | 'Team Tabletop';
  goal: string;
  gearNeeded: string[];
  steps: { minute: string; prompt: string; check: string }[];
  debriefQuestion: string;
}

export interface CrisisChoice {
  id: string;
  label: string;
  nextNodeId: string;
  isOptimal?: boolean;
  feedback: string;
}

export interface CrisisReadout {
  label: string;
  value: string;
  status: 'ok' | 'warn' | 'alert';
}

export interface CrisisOutcome {
  resolved: boolean;
  rating: 'Gold' | 'Silver' | 'Needs Review';
  summary: string;
  rootCause: string;
  preventionTip: string;
}

export interface CrisisNode {
  id: string;
  situation: string;
  consoleReadout: CrisisReadout[];
  choices?: CrisisChoice[];
  outcome?: CrisisOutcome;
}

export interface CrisisScenario {
  id: string;
  title: string;
  urgency: 'High' | 'Critical' | 'Moderate';
  timeContext: string;
  summary: string;
  startNodeId: string;
  nodes: Record<string, CrisisNode>;
}

export type ChecklistCategory =
  | 'Power & SLink'
  | 'Wireless & Mics'
  | 'IEMs & SQ4You'
  | 'Livestream Check'
  | 'Post-Service';

export interface ChecklistItem {
  id: string;
  category: ChecklistCategory;
  text: string;
  detail?: string;
}

export type MicGuideCategory = 'Speaking' | 'Vocals' | 'Drums' | 'Instruments' | 'Playback';

export interface MicGuideEntry {
  id: string;
  source: string;
  category: MicGuideCategory;
  recommendedMic: string;
  hpfHz: string;
  eqCuts: string;
  eqBoosts: string;
  compression: string;
  sq5Tip: string;
}

export interface PatchSheetRow {
  channel: number;
  label: string;
  source: SQ5InputSource;
  socket: number;
  phantom48v: boolean;
  dca: string;
  notes: string;
}

export type GlossaryCategory =
  | 'SQ-5 Buttons & Screen'
  | 'Audio Basics'
  | 'Cables & Stage'
  | 'Mixing & Routing';

export interface GlossaryEntry {
  id: string;
  term: string;
  shortLabel?: string;
  category: GlossaryCategory;
  plainEnglish: string;
  sundayExample: string;
}

export interface TranslatorEntry {
  id: string;
  concept: string;
  sq5Term: string;
  x32Term: string;
  quTerm: string;
  analogYamahaTerm: string;
  whyItMatters: string;
}

export type ScenarioRating = 'Gold' | 'Silver' | 'Needs Review';

export interface FlashcardProgress {
  box: number;
  nextReviewAt: number;
}

export interface UserProgress {
  version: 1;
  theme: 'dark' | 'light';
  personaSelected: boolean;
  experienceMode: ExperienceMode;
  beginnerLabels: boolean;
  lastView: AppView;
  lastTrack: TrackId;
  lastLessonId: string | null;
  lastMissionId: string | null;
  completedLessons: string[];
  quizScores: Record<string, { score: number; total: number }>;
  quizMistakes: Record<string, string[]>;
  lessonNotes: Record<string, string>;
  bookmarkedLessons: string[];
  guidedMode: boolean;
  completedMissions: string[];
  completedScenarios: Record<string, ScenarioRating>;
  checkedItems: Record<string, boolean>;
  flashcardBox: Record<string, FlashcardProgress>;
  patchSheet: PatchSheetRow[];
}
