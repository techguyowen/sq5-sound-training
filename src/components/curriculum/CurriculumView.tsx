import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Bookmark,
  BookOpen,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Clock,
  Copy,
  Headphones,
  HelpCircle,
  Lightbulb,
  List,
  Monitor,
  MousePointerClick,
  PanelLeft,
  PanelLeftClose,
  PanelLeftOpen,
  Pause,
  Play,
  Printer,
  RotateCcw,
  Search,
  Sliders,
  SlidersHorizontal,
  Sparkles,
  Square,
  Target,
  X,
} from 'lucide-react';
import type { Lesson, LessonLevel, TrackId } from '../../types/domain';
import { useProgress } from '../../state/ProgressContext';
import { SQ5_LESSONS } from '../../data/sq5Lessons';
import { FUNDAMENTALS_LESSONS } from '../../data/fundamentalsLessons';
import { SIMULATOR_MISSIONS } from '../../data/missions';
import { GLOSSARY_ENTRIES } from '../../data/boothTools';
import { InteractiveDiagrams, InlineSectionVisual } from './InteractiveDiagrams';
import { InlineAudioClip } from './InlineAudioClip';
import {
  buildNarrationBlockOrder,
  findActiveWord,
  flattenLessonTimings,
  KaraokeText,
  parseLessonTimingData,
  type ActiveWord,
  type FlatWordRef,
  type LessonTimingData,
  type WordContextMenuPayload,
} from './KaraokeText';
import { audioDemoPlayer } from '../../utils/audioDemos';

export interface ReturnLessonRef {
  id: string;
  title: string;
  track: TrackId;
}

interface CurriculumViewProps {
  initialTrack?: TrackId;
  initialLessonId?: string;
  initialLevel?: LessonLevel | 'All';
  onLaunchMission: (missionId: string, returnLesson?: ReturnLessonRef) => void;
  onLessonChange?: (track: TrackId, lessonId: string) => void;
}

interface InlineTermDef {
  id: string;
  term: string;
  category: string;
  plainEnglish: string;
  sundayExample: string;
}

interface TermRule {
  pattern: string;
  caseSensitive: boolean;
  def: InlineTermDef;
}

const LEVEL_FILTERS: (LessonLevel | 'All')[] = [
  'All',
  'Absolute Basics',
  'Foundations',
  'Core Operator',
  'Technical Deep Dive',
];

function getCourseSectionLabel(track: TrackId, order: number): string {
  if (track === 'sq5') {
    if (order <= 4) return 'Getting Started';
    if (order <= 6) return 'Foundations';
    if (order <= 10) return 'Core Mixing';
    if (order <= 14) return 'Setup & Broadcast';
    return 'Transition & Pro';
  }
  if (order <= 4) return 'Getting Started';
  if (order <= 6) return 'Gain & Metering';
  if (order <= 10) return 'Mixing & Soundcheck';
  return 'Acoustics & Fixes';
}

type LessonTab = 'lesson' | 'visual' | 'quiz' | 'overview';

function findGlossary(id: string): InlineTermDef | null {
  const found = GLOSSARY_ENTRIES.find((g) => g.id === id);
  if (!found) return null;
  return {
    id: found.id,
    term: found.term,
    category: found.category,
    plainEnglish: found.plainEnglish,
    sundayExample: found.sundayExample,
  };
}

const EXTRA_INLINE_DEFS: Record<string, InlineTermDef> = {
  dx168: {
    id: 'inline-dx168',
    term: 'DX168',
    category: 'Cables & Stage',
    plainEnglish:
      'Allen & Heath’s 16-input / 8-output 96 kHz portable digital stagebox that connects over a single shielded EtherCON cable to SLink. Note: DX168 has no dedicated ME Monitor port.',
    sundayExample:
      'Place a DX168 at the drum riser or front edge of the stage so all 16 mics plug in locally and run back over one EtherCON cable.',
  },
  amm: {
    id: 'inline-amm',
    term: 'AMM (Automatic Mic Mixer)',
    category: 'Mixing & Routing',
    plainEnglish:
      'D-Classic gain-sharing automixer (Utility > AMM, 2×24 or 1×48) that turns active speaking mics up and idle ones down automatically to fight comb filtering and feedback.',
    sundayExample:
      'Enable AMM for a 3-pastor panel or announcement duo—never assign singing worship vocals to AMM.',
  },
  tieLines: {
    id: 'inline-tie-lines',
    term: 'Tie Lines',
    category: 'Mixing & Routing',
    plainEnglish:
      'Direct socket-to-socket routing under I/O > Tie Lines that passes raw audio straight between Local, SLink, and USB ports without using a processing channel.',
    sundayExample:
      'Use Tie Lines to share raw DX168 stagebox preamps directly with a second SQ console for broadcast or monitors.',
  },
  lufs: {
    id: 'inline-lufs',
    term: 'LUFS',
    category: 'Audio Basics',
    plainEnglish:
      'Loudness Units relative to Full Scale — measures perceived average loudness over time rather than instantaneous peaks. YouTube and most church livestreams target -14 LUFS integrated.',
    sundayExample:
      'Calibrate your Aux 3 (Livestream) feed around -14 LUFS integrated with a -1.0 dBTP true-peak ceiling so online viewers never crank their volume.',
  },
  dbfs: {
    id: 'inline-dbfs',
    term: 'dBFS',
    category: 'Audio Basics',
    plainEnglish:
      'Decibels relative to Full Scale, where 0 dBFS is the absolute digital clipping ceiling. On the SQ-5, meter 0 dB sits at -18 dBFS, giving 18 dB of clean headroom.',
    sundayExample:
      'Remember the SQ-5 compressor scale: threshold 0 dB equals -18 dBFS, NOT 0 dBFS.',
  },
  directOut: {
    id: 'inline-direct-out',
    term: 'Direct Out',
    category: 'Mixing & Routing',
    plainEnglish:
      'A per-channel output tap sent straight out to personal monitor systems (ME-1 / ME-500) or multitrack recording. Its global tap point (Post-Preamp, Post-EQ, etc.) applies across all channels.',
    sundayExample:
      'Set Direct Out tap to Post-Preamp or Post-EQ when feeding ME-1/ME-500 personal mixers so FOH fader rides never disturb musicians.',
  },
  sq4you: {
    id: 'inline-sq4you',
    term: 'SQ4You',
    category: 'Mixing & Routing',
    plainEnglish:
      'Free Allen & Heath smartphone app allowing each musician to adjust only their own personal IEM Aux mix over the booth Wi-Fi router.',
    sundayExample:
      'Lock each singer’s SQ4You phone to their own Aux bus before rehearsal so nobody accidentally edits the worship leader’s ears.',
  },
  globalFilter: {
    id: 'inline-global-filter',
    term: 'Global Filter',
    category: 'Mixing & Routing',
    plainEnglish:
      'System-wide Scene protection blocking selected parameter categories (such as Preamps, I/O Patch, Network, or Aux Sends) from changing on ANY scene recall.',
    sundayExample:
      'Protect Preamps, I/O Patch, and Aux Sends in Global Filter so recalling Scene 2 never wrecks rehearsal gain staging.',
  },
  channelSafes: {
    id: 'inline-channel-safes',
    term: 'Channel Safes',
    category: 'Mixing & Routing',
    plainEnglish:
      'Locks an entire individual channel (like Ch 1 Pastor Headset) so no Scene recall can ever mute, pan, re-EQ, or pull down that channel.',
    sundayExample:
      'Mark Ch 1 (Pastor) and walk-in media safe so volunteers can switch scenes calmly during live transitions.',
  },
};

function buildInlineTermRules(): { rules: TermRule[]; regex: RegExp } {
  const entries: { pattern: string; caseSensitive: boolean; def: InlineTermDef | null }[] = [
    { pattern: 'Sends on Faders', caseSensitive: false, def: findGlossary('glos-sends-on-faders') },
    { pattern: 'Phantom Power', caseSensitive: false, def: findGlossary('glos-phantom-power') },
    { pattern: 'Global Filter', caseSensitive: false, def: EXTRA_INLINE_DEFS.globalFilter },
    { pattern: 'Channel Safes', caseSensitive: false, def: EXTRA_INLINE_DEFS.channelSafes },
    { pattern: 'Mute Groups?', caseSensitive: false, def: findGlossary('glos-dca-mute-group') },
    { pattern: 'Direct Outs?', caseSensitive: false, def: EXTRA_INLINE_DEFS.directOut },
    { pattern: 'SQ-MixPad', caseSensitive: false, def: findGlossary('glos-sq-mixpad') },
    { pattern: 'Tie Lines?', caseSensitive: false, def: EXTRA_INLINE_DEFS.tieLines },
    { pattern: 'Compressor', caseSensitive: false, def: findGlossary('glos-compressor') },
    { pattern: 'SQ-Drive', caseSensitive: false, def: findGlossary('glos-sq-drive') },
    { pattern: 'SoftKeys?', caseSensitive: false, def: findGlossary('glos-softkeys') },
    { pattern: 'Clipping', caseSensitive: false, def: findGlossary('glos-clipping') },
    { pattern: 'Headroom', caseSensitive: false, def: findGlossary('glos-headroom') },
    { pattern: 'Polarity', caseSensitive: false, def: findGlossary('glos-polarity') },
    { pattern: 'Ganging', caseSensitive: false, def: findGlossary('glos-ganging') },
    { pattern: 'DI Box(?:es)?', caseSensitive: false, def: findGlossary('glos-di-box') },
    { pattern: 'SQ4You', caseSensitive: false, def: EXTRA_INLINE_DEFS.sq4you },
    { pattern: 'SLink', caseSensitive: false, def: findGlossary('glos-slink') },
    { pattern: 'DX168', caseSensitive: true, def: EXTRA_INLINE_DEFS.dx168 },
    { pattern: '\\+48V', caseSensitive: true, def: findGlossary('glos-phantom-power') },
    { pattern: 'PAFL', caseSensitive: true, def: findGlossary('glos-pafl') },
    { pattern: 'dBFS', caseSensitive: true, def: EXTRA_INLINE_DEFS.dbfs },
    { pattern: 'LUFS', caseSensitive: true, def: EXTRA_INLINE_DEFS.lufs },
    { pattern: 'SEL|Sel', caseSensitive: true, def: findGlossary('glos-sel') },
    { pattern: 'HPF', caseSensitive: true, def: findGlossary('glos-hpf') },
    { pattern: 'PEQ', caseSensitive: true, def: findGlossary('glos-peq') },
    { pattern: 'DCAs?', caseSensitive: true, def: findGlossary('glos-dca-mute-group') },
    { pattern: 'AMM', caseSensitive: true, def: EXTRA_INLINE_DEFS.amm },
    { pattern: 'RTA', caseSensitive: true, def: findGlossary('glos-rta') },
    { pattern: 'XLR', caseSensitive: true, def: findGlossary('glos-xlr') },
    { pattern: 'TRS', caseSensitive: true, def: findGlossary('glos-ts-trs') },
    { pattern: 'Gate', caseSensitive: false, def: findGlossary('glos-gate') },
  ];

  const rules: TermRule[] = entries
    .filter((e): e is { pattern: string; caseSensitive: boolean; def: InlineTermDef } => e.def !== null)
    .sort((a, b) => b.pattern.length - a.pattern.length);

  const union = rules.map((r) => r.pattern).join('|');
  const regex = new RegExp(`(?<![A-Za-z0-9])(${union})(?![A-Za-z0-9])`, 'gi');
  return { rules, regex };
}

const INLINE_TERMS = buildInlineTermRules();

function matchRuleForToken(token: string): InlineTermDef | null {
  for (const rule of INLINE_TERMS.rules) {
    const re = new RegExp(`^(?:${rule.pattern})$`, rule.caseSensitive ? '' : 'i');
    if (re.test(token)) return rule.def;
  }
  return null;
}

function getLevelBadgeClass(level: LessonLevel): string {
  switch (level) {
    case 'Absolute Basics':
      return 'badge-emerald';
    case 'Foundations':
      return 'badge-cyan';
    case 'Core Operator':
      return 'badge-slate';
    case 'Technical Deep Dive':
      return 'badge-amber';
  }
}

const TTS_SPEEDS = [0.85, 1, 1.25, 1.5, 1.75] as const;
type TtsSpeed = (typeof TTS_SPEEDS)[number];
type TtsStatus = 'idle' | 'playing' | 'paused';

interface LessonAudioChapter {
  label: string;
  shortLabel?: string;
  startSec: number;
}

interface LessonAudioEntry {
  file: string;
  durationSec: number;
  bytes: number;
  chapters: LessonAudioChapter[];
}

interface LessonAudioManifest {
  voice: string;
  voiceLabel: string;
  bitrate: string;
  sampleRate: number;
  lessons: Record<string, LessonAudioEntry>;
}

const PREFERRED_ENGLISH_VOICE_RE =
  /natural|neural|enhanced|premium|andrew|ava|aria|google us english|samantha/i;

function isRecord(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

function parseLessonAudioChapter(value: unknown): LessonAudioChapter | null {
  if (!isRecord(value)) return null;
  const { label, shortLabel, startSec } = value;
  if (typeof label !== 'string' || label.trim().length === 0) return null;
  if (typeof startSec !== 'number' || !Number.isFinite(startSec) || startSec < 0) return null;
  if (shortLabel !== undefined && typeof shortLabel !== 'string') return null;
  return {
    label,
    ...(shortLabel !== undefined ? { shortLabel } : {}),
    startSec,
  };
}

function parseLessonAudioManifest(value: unknown): LessonAudioManifest | null {
  if (!isRecord(value)) return null;
  const { voice, voiceLabel, bitrate, sampleRate, lessons } = value;
  if (
    typeof voice !== 'string' ||
    typeof voiceLabel !== 'string' ||
    typeof bitrate !== 'string' ||
    typeof sampleRate !== 'number' ||
    !Number.isFinite(sampleRate) ||
    !isRecord(lessons)
  ) {
    return null;
  }

  const parsedLessons: Record<string, LessonAudioEntry> = {};
  for (const [lessonId, rawEntry] of Object.entries(lessons)) {
    if (!isRecord(rawEntry)) continue;
    const { file, durationSec, bytes, chapters } = rawEntry;
    if (
      typeof file !== 'string' ||
      file.trim().length === 0 ||
      typeof durationSec !== 'number' ||
      !Number.isFinite(durationSec) ||
      durationSec < 0 ||
      typeof bytes !== 'number' ||
      !Number.isFinite(bytes) ||
      !Array.isArray(chapters)
    ) {
      continue;
    }
    const parsedChapters: LessonAudioChapter[] = [];
    for (const rawChapter of chapters) {
      const chapter = parseLessonAudioChapter(rawChapter);
      if (chapter) parsedChapters.push(chapter);
    }
    parsedLessons[lessonId] = {
      file: `${import.meta.env.BASE_URL}${file.replace(/^\/+/, '')}`,
      durationSec,
      bytes,
      chapters: parsedChapters,
    };
  }

  return {
    voice,
    voiceLabel,
    bitrate,
    sampleRate,
    lessons: parsedLessons,
  };
}

function formatAudioTime(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds <= 0) return '0:00';
  const total = Math.floor(seconds);
  const mins = Math.floor(total / 60);
  const secs = total % 60;
  return `${mins}:${String(secs).padStart(2, '0')}`;
}

function findActiveChapterIndex(chapters: LessonAudioChapter[], currentTime: number): number {
  if (chapters.length === 0) return -1;
  let bestIdx = 0;
  let bestStart = -Infinity;
  for (let i = 0; i < chapters.length; i++) {
    const start = chapters[i].startSec;
    if (start <= currentTime + 0.05 && start >= bestStart) {
      bestStart = start;
      bestIdx = i;
    }
  }
  return bestIdx;
}

function applyAudioPlaybackRate(audio: HTMLAudioElement, rate: number): void {
  audio.playbackRate = rate;
  audio.preservesPitch = true;
  const webkitAudio = audio as HTMLAudioElement & { webkitPreservesPitch?: boolean };
  if ('webkitPreservesPitch' in webkitAudio) {
    webkitAudio.webkitPreservesPitch = true;
  }
}

function pickBestEnglishVoice(voices: SpeechSynthesisVoice[]): SpeechSynthesisVoice | null {
  if (voices.length === 0) return null;
  const isEnUS = (voice: SpeechSynthesisVoice) =>
    voice.lang.replace('_', '-').toLowerCase() === 'en-us';
  const isEn = (voice: SpeechSynthesisVoice) =>
    voice.lang.replace('_', '-').toLowerCase().startsWith('en');

  return (
    voices.find((voice) => isEnUS(voice) && PREFERRED_ENGLISH_VOICE_RE.test(voice.name)) ??
    voices.find(isEnUS) ??
    voices.find(isEn) ??
    null
  );
}

interface SpeechChunk {
  label: string;
  text: string;
}

function cleanSpeechText(raw: string): string {
  return raw.replace(/\s+/g, ' ').trim();
}

function buildSpeechChunks(lesson: Lesson): SpeechChunk[] {
  const chunks: SpeechChunk[] = [];
  const introParts = [lesson.title, lesson.subtitle];
  if (lesson.summaryCard) {
    introParts.push(lesson.summaryCard.title, ...lesson.summaryCard.points);
  }
  const introText = introParts.map(cleanSpeechText).filter(Boolean).join('. ');
  if (introText) {
    chunks.push({ label: 'Overview', text: introText });
  }

  for (const section of lesson.sections) {
    const parts: string[] = [section.heading, section.body];
    if (section.steps && section.steps.length > 0) {
      section.steps.forEach((step, idx) => {
        parts.push(`Step ${idx + 1}: ${step.title}. ${step.detail}`);
      });
    }
    if (section.sq5Tip) {
      parts.push(`SQ-5 tip: ${section.sq5Tip}`);
    }
    const text = parts.map(cleanSpeechText).filter(Boolean).join('. ');
    if (text) {
      chunks.push({ label: section.heading, text });
    }
  }
  return chunks;
}

function isSpeechSynthesisSupported(): boolean {
  return (
    typeof window !== 'undefined' &&
    'speechSynthesis' in window &&
    typeof window.SpeechSynthesisUtterance !== 'undefined'
  );
}

export function CurriculumView({
  initialTrack = 'sq5',
  initialLessonId,
  initialLevel = 'All',
  onLaunchMission,
  onLessonChange,
}: CurriculumViewProps) {
  const { progress, toggleLessonComplete, recordQuizScore, toggleBookmark } =
    useProgress();

  const sortedSq5 = useMemo(() => SQ5_LESSONS.slice().sort((a, b) => a.order - b.order), []);
  const sortedFund = useMemo(
    () => FUNDAMENTALS_LESSONS.slice().sort((a, b) => a.order - b.order),
    [],
  );
  const allLessons: Lesson[] = useMemo(() => [...sortedSq5, ...sortedFund], [sortedSq5, sortedFund]);

  const resolvedInitialTrack: TrackId = useMemo(() => {
    if (initialLessonId) {
      const found = allLessons.find((l) => l.id === initialLessonId);
      if (found) return found.track;
    }
    return initialTrack;
  }, [allLessons, initialLessonId, initialTrack]);

  const [activeTrack, setActiveTrack] = useState<TrackId>(resolvedInitialTrack);
  const [levelFilter, setLevelFilter] = useState<LessonLevel | 'All'>(initialLevel);
  const [savedOnly, setSavedOnly] = useState(false);
  const [query, setQuery] = useState('');
  const [outlineOpen, setOutlineOpen] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem('sq5-outline-open');
      return saved === null ? true : saved === 'true';
    } catch {
      return true;
    }
  });
  useEffect(() => {
    try {
      localStorage.setItem('sq5-outline-open', String(outlineOpen));
    } catch {
      // ignore storage errors
    }
  }, [outlineOpen]);
  const [filtersOpen, setFiltersOpen] = useState(
    () => initialLevel !== 'All',
  );
  const [mobileOutlineOpen, setMobileOutlineOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<LessonTab>('lesson');
  const [collapsedGroups, setCollapsedGroups] = useState<Record<string, boolean>>({});
  const [glossaryPeekOpen, setGlossaryPeekOpen] = useState(false);
  const [glossaryPeekQuery, setGlossaryPeekQuery] = useState('');
  const [activePopover, setActivePopover] = useState<{
    def: InlineTermDef;
    top: number;
    left: number;
  } | null>(null);
  const [contextMenu, setContextMenu] = useState<{
    top: number;
    left: number;
    startSec: number;
    word: string;
    blockText: string;
    selectedText: string;
  } | null>(null);
  const [autoFollow, setAutoFollow] = useState(true);
  const [activeTimings, setActiveTimings] = useState<LessonTimingData | null>(null);
  const [activeWord, setActiveWord] = useState<ActiveWord | null>(null);

  const [activeLessonId, setActiveLessonId] = useState<string>(() => {
    if (initialLessonId && allLessons.some((l) => l.id === initialLessonId)) {
      return initialLessonId;
    }
    const defaultList = resolvedInitialTrack === 'sq5' ? sortedSq5 : sortedFund;
    const filtered =
      initialLevel === 'All' ? defaultList : defaultList.filter((l) => l.level === initialLevel);
    return (filtered[0] ?? defaultList[0])?.id ?? '';
  });

  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, number>>({});
  const [quizSubmitted, setQuizSubmitted] = useState(false);
  const [retryMissedIds, setRetryMissedIds] = useState<string[] | null>(null);
  const [checkedObjectives, setCheckedObjectives] = useState<number[]>([]);

  const speechSupported = useMemo(() => isSpeechSynthesisSupported(), []);
  const [audioManifest, setAudioManifest] = useState<LessonAudioManifest | null>(null);
  const [failedAudioLessonIds, setFailedAudioLessonIds] = useState<Record<string, true>>({});
  const [audioCurrentTime, setAudioCurrentTime] = useState(0);
  const [audioLoadedDuration, setAudioLoadedDuration] = useState<number | null>(null);
  const [audioStarted, setAudioStarted] = useState(false);
  const [preferredVoiceName, setPreferredVoiceName] = useState<string | null>(null);
  const [ttsStatus, setTtsStatus] = useState<TtsStatus>('idle');
  const [ttsRate, setTtsRate] = useState<TtsSpeed>(1);
  const [ttsChunkIndex, setTtsChunkIndex] = useState(0);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const audioPlayIntentRef = useRef(false);
  const pendingSeekSecRef = useRef<number | null>(null);
  const audioDurationRef = useRef(0);
  const useNeuralAudioRef = useRef(false);
  const failedAudioLessonIdsRef = useRef<Record<string, true>>({});
  const preferredVoiceRef = useRef<SpeechSynthesisVoice | null>(null);
  const ttsSessionRef = useRef(0);
  const ttsRateRef = useRef<TtsSpeed>(1);
  const ttsChunkIndexRef = useRef(0);
  const ttsChunksRef = useRef<SpeechChunk[]>([]);
  const ttsStatusRef = useRef<TtsStatus>('idle');
  const timingCacheRef = useRef<Map<string, LessonTimingData | null>>(new Map());
  const lessonContentRef = useRef<HTMLDivElement | null>(null);
  const flatTimingWordsRef = useRef<FlatWordRef[]>([]);
  const activeWordKeyRef = useRef<string | null>(null);
  const lastAutoScrollAtRef = useRef(0);

  const [personaFocus, setPersonaFocus] = useState<'all' | 'recommended'>(() =>
    progress.experienceMode === 'all' ? 'all' : 'recommended',
  );

  useEffect(() => {
    setLevelFilter(initialLevel);
    if (initialLevel !== 'All') {
      setFiltersOpen(true);
    }
  }, [initialLevel]);

  useEffect(() => {
    if (initialLessonId) {
      const target = allLessons.find((l) => l.id === initialLessonId);
      if (target) {
        setActiveTrack(target.track);
        setActiveLessonId(target.id);
        setActiveTab('lesson');
        setSelectedAnswers({});
        setQuizSubmitted(false);
        setRetryMissedIds(null);
        setActivePopover(null);
        return;
      }
    }
    setActiveTrack(initialTrack);
    const list = initialTrack === 'sq5' ? sortedSq5 : sortedFund;
    const filtered =
      initialLevel === 'All' ? list : list.filter((l) => l.level === initialLevel);
    const nextId = (filtered[0] ?? list[0])?.id;
    if (nextId) {
      setActiveLessonId(nextId);
      setActiveTab('lesson');
      setSelectedAnswers({});
      setQuizSubmitted(false);
      setRetryMissedIds(null);
      setActivePopover(null);
    }
  }, [initialTrack, initialLessonId, initialLevel, allLessons, sortedSq5, sortedFund]);

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (contextMenu) {
          setContextMenu(null);
        } else if (activePopover) {
          setActivePopover(null);
        } else if (glossaryPeekOpen) {
          setGlossaryPeekOpen(false);
        } else if (mobileOutlineOpen) {
          setMobileOutlineOpen(false);
        }
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [contextMenu, activePopover, glossaryPeekOpen, mobileOutlineOpen]);

  useEffect(() => {
    if (!activePopover) return;
    const close = () => setActivePopover(null);
    window.addEventListener('scroll', close, { passive: true });
    document.addEventListener('click', close);
    return () => {
      window.removeEventListener('scroll', close);
      document.removeEventListener('click', close);
    };
  }, [activePopover]);

  useEffect(() => {
    if (!contextMenu) return;
    const close = () => setContextMenu(null);
    window.addEventListener('scroll', close, { passive: true, capture: true });
    window.addEventListener('resize', close);
    document.addEventListener('click', close);
    return () => {
      window.removeEventListener('scroll', close, true);
      window.removeEventListener('resize', close);
      document.removeEventListener('click', close);
    };
  }, [contextMenu]);

  const trackLessons = useMemo(
    () => (activeTrack === 'sq5' ? sortedSq5 : sortedFund),
    [activeTrack, sortedSq5, sortedFund],
  );

  const isRecommendedForMode = useCallback(
    (lesson: Lesson): boolean => {
      if (progress.experienceMode === 'all') return false;
      if (lesson.personas?.includes(progress.experienceMode)) return true;
      if (progress.experienceMode === 'beginner') {
        return lesson.level === 'Absolute Basics';
      }
      return lesson.level === 'Technical Deep Dive';
    },
    [progress.experienceMode],
  );

  const filteredTrackLessons = useMemo(() => {
    const q = query.trim().toLowerCase();
    const filtered = trackLessons.filter((lesson) => {
      if (savedOnly && !progress.bookmarkedLessons.includes(lesson.id)) return false;
      if (levelFilter !== 'All' && lesson.level !== levelFilter) return false;
      if (!q) return true;
      return (
        lesson.title.toLowerCase().includes(q) ||
        (lesson.shortTitle?.toLowerCase().includes(q) ?? false) ||
        lesson.subtitle.toLowerCase().includes(q) ||
        lesson.tags.some((t) => t.toLowerCase().includes(q))
      );
    });

    if (personaFocus === 'recommended' && progress.experienceMode !== 'all' && !q) {
      return [...filtered].sort((a, b) => {
        const aRec = isRecommendedForMode(a) ? 0 : 1;
        const bRec = isRecommendedForMode(b) ? 0 : 1;
        if (aRec !== bRec) return aRec - bRec;
        return a.order - b.order;
      });
    }
    return filtered;
  }, [
    trackLessons,
    savedOnly,
    progress.bookmarkedLessons,
    levelFilter,
    query,
    personaFocus,
    progress.experienceMode,
    isRecommendedForMode,
  ]);

  const groupedTrackLessons = useMemo(() => {
    const groups: { level: string; lessons: Lesson[] }[] = [];
    const seen = new Map<string, Lesson[]>();
    const ordered = [...filteredTrackLessons].sort((a, b) => a.order - b.order);
    for (const lesson of ordered) {
      const label = getCourseSectionLabel(lesson.track, lesson.order);
      let bucket = seen.get(label);
      if (!bucket) {
        bucket = [];
        seen.set(label, bucket);
        groups.push({ level: label, lessons: bucket });
      }
      bucket.push(lesson);
    }
    return groups;
  }, [filteredTrackLessons]);

  const trackSavedCount = useMemo(
    () => trackLessons.filter((l) => progress.bookmarkedLessons.includes(l.id)).length,
    [trackLessons, progress.bookmarkedLessons],
  );

  const activeLesson = useMemo(
    () => allLessons.find((l) => l.id === activeLessonId) ?? trackLessons[0] ?? null,
    [allLessons, activeLessonId, trackLessons],
  );

  const audioEntry = useMemo(() => {
    if (!activeLesson || failedAudioLessonIds[activeLesson.id]) return null;
    return audioManifest?.lessons[activeLesson.id] ?? null;
  }, [activeLesson, audioManifest, failedAudioLessonIds]);

  const useNeuralAudio = audioEntry !== null;
  const audioDuration =
    audioLoadedDuration !== null && audioLoadedDuration > 0
      ? audioLoadedDuration
      : (audioEntry?.durationSec ?? 0);

  const flatTimingWords = useMemo(() => {
    if (!activeLesson || !activeTimings || activeTimings.lessonId !== activeLesson.id) return [];
    return flattenLessonTimings(activeTimings, buildNarrationBlockOrder(activeLesson));
  }, [activeLesson, activeTimings]);

  useEffect(() => {
    flatTimingWordsRef.current = flatTimingWords;
  }, [flatTimingWords]);

  const clearActiveWord = useCallback(() => {
    if (activeWordKeyRef.current !== null) {
      activeWordKeyRef.current = null;
      setActiveWord(null);
    }
  }, []);

  const syncActiveWordAtTime = useCallback((timeSec: number) => {
    const words = flatTimingWordsRef.current;
    const next = words.length > 0 ? findActiveWord(words, timeSec) : null;
    const nextKey = next ? `${next.blockId}:${next.wordIndex}` : null;
    if (activeWordKeyRef.current !== nextKey) {
      activeWordKeyRef.current = nextKey;
      setActiveWord(next);
    }
  }, []);

  useEffect(() => {
    if (!useNeuralAudio || !activeLesson) {
      setActiveTimings(null);
      clearActiveWord();
      return;
    }
    const lessonId = activeLesson.id;
    if (timingCacheRef.current.has(lessonId)) {
      setActiveTimings(timingCacheRef.current.get(lessonId) ?? null);
      return;
    }

    setActiveTimings(null);
    clearActiveWord();
    const controller = new AbortController();
    fetch(`${import.meta.env.BASE_URL}audio/lessons/timings/${lessonId}.json`, {
      signal: controller.signal,
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((data: unknown) => {
        if (controller.signal.aborted) return;
        const parsed = parseLessonTimingData(data);
        const valid = parsed && parsed.lessonId === lessonId ? parsed : null;
        timingCacheRef.current.set(lessonId, valid);
        setActiveTimings(valid);
      })
      .catch(() => {
        if (controller.signal.aborted) return;
        timingCacheRef.current.set(lessonId, null);
        setActiveTimings(null);
      });

    return () => controller.abort();
  }, [useNeuralAudio, activeLesson, clearActiveWord]);

  useEffect(() => {
    if (!useNeuralAudio || flatTimingWords.length === 0) {
      clearActiveWord();
      return;
    }
    if (ttsStatusRef.current !== 'idle') {
      syncActiveWordAtTime(pendingSeekSecRef.current ?? audioRef.current?.currentTime ?? 0);
    }
  }, [useNeuralAudio, flatTimingWords, ttsStatus, clearActiveWord, syncActiveWordAtTime]);

  useEffect(() => {
    if (!useNeuralAudio || ttsStatus !== 'playing' || flatTimingWords.length === 0) {
      return;
    }
    let rafId = 0;
    const tick = () => {
      const audio = audioRef.current;
      if (audio) {
        syncActiveWordAtTime(pendingSeekSecRef.current ?? audio.currentTime);
      }
      rafId = window.requestAnimationFrame(tick);
    };
    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [useNeuralAudio, ttsStatus, flatTimingWords, syncActiveWordAtTime]);

  useEffect(() => {
    if (!autoFollow || ttsStatus !== 'playing' || !activeWord) return;
    const container = lessonContentRef.current;
    if (!container) return;
    const el = container.querySelector<HTMLElement>('[data-karaoke-active="true"]');
    if (!el) return;
    const rect = el.getBoundingClientRect();
    if (rect.width === 0 && rect.height === 0) return;
    if (rect.top >= 96 && rect.bottom <= window.innerHeight - 96) return;
    const now = performance.now();
    if (now - lastAutoScrollAtRef.current < 600) return;
    lastAutoScrollAtRef.current = now;
    const prefersReducedMotion =
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    el.scrollIntoView({
      behavior: prefersReducedMotion ? 'auto' : 'smooth',
      block: 'center',
    });
  }, [autoFollow, ttsStatus, activeWord]);

  useEffect(() => {
    if (
      useNeuralAudio &&
      !useNeuralAudioRef.current &&
      ttsStatusRef.current !== 'idle' &&
      !audioPlayIntentRef.current
    ) {
      ttsSessionRef.current += 1;
      if (speechSupported) {
        window.speechSynthesis.cancel();
      }
      ttsStatusRef.current = 'idle';
      ttsChunkIndexRef.current = 0;
      setTtsStatus('idle');
      setTtsChunkIndex(0);
    }
    useNeuralAudioRef.current = useNeuralAudio;
  }, [useNeuralAudio, speechSupported]);

  useEffect(() => {
    audioDurationRef.current = audioDuration;
  }, [audioDuration]);

  useEffect(() => {
    const controller = new AbortController();
    fetch(`${import.meta.env.BASE_URL}audio/lessons/manifest.json`, { signal: controller.signal })
      .then((res) => (res.ok ? res.json() : null))
      .then((data: unknown) => {
        const parsed = parseLessonAudioManifest(data);
        if (parsed) {
          setAudioManifest(parsed);
        }
      })
      .catch(() => {
        // Ignore missing manifest, offline bare builds, or aborted requests.
      });
    return () => controller.abort();
  }, []);

  useEffect(() => {
    if (!speechSupported) return;
    const synth = window.speechSynthesis;
    const syncVoice = () => {
      const best = pickBestEnglishVoice(synth.getVoices());
      preferredVoiceRef.current = best;
      setPreferredVoiceName(best?.name ?? null);
    };
    syncVoice();
    if (typeof synth.addEventListener === 'function') {
      synth.addEventListener('voiceschanged', syncVoice);
      return () => synth.removeEventListener('voiceschanged', syncVoice);
    }
    return undefined;
  }, [speechSupported]);

  useEffect(() => {
    const audio = audioRef.current;
    if (audio) {
      applyAudioPlaybackRate(audio, ttsRate);
    }
  }, [ttsRate, useNeuralAudio, activeLesson?.id, audioEntry?.file]);

  const speechChunks = useMemo(
    () => (activeLesson ? buildSpeechChunks(activeLesson) : []),
    [activeLesson],
  );

  useEffect(() => {
    ttsChunksRef.current = speechChunks;
  }, [speechChunks]);

  useEffect(() => {
    ttsStatusRef.current = ttsStatus;
  }, [ttsStatus]);

  useEffect(() => {
    ttsRateRef.current = ttsRate;
  }, [ttsRate]);

  const stopSpeech = useCallback(() => {
    audioPlayIntentRef.current = false;
    pendingSeekSecRef.current = null;
    const audio = audioRef.current;
    if (audio) {
      try {
        audio.pause();
        audio.currentTime = 0;
      } catch {
        // Ignore media reset errors during teardown or unloaded source.
      }
    }
    setAudioCurrentTime(0);
    setAudioStarted(false);
    clearActiveWord();

    ttsSessionRef.current += 1;
    if (speechSupported) {
      window.speechSynthesis.cancel();
    }
    ttsStatusRef.current = 'idle';
    ttsChunkIndexRef.current = 0;
    setTtsStatus('idle');
    setTtsChunkIndex(0);
  }, [speechSupported, clearActiveWord]);

  const speakFromIndex = useCallback(
    (startIndex: number) => {
      if (!speechSupported) return;
      const chunks = ttsChunksRef.current;
      if (startIndex < 0 || startIndex >= chunks.length) {
        stopSpeech();
        return;
      }

      audioDemoPlayer.stop();
      ttsSessionRef.current += 1;
      const session = ttsSessionRef.current;
      window.speechSynthesis.cancel();

      const chunk = chunks[startIndex];
      const utterance = new window.SpeechSynthesisUtterance(chunk.text);
      utterance.rate = ttsRateRef.current;
      if (preferredVoiceRef.current) {
        utterance.voice = preferredVoiceRef.current;
      }

      utterance.onend = () => {
        if (ttsSessionRef.current !== session) return;
        const nextIndex = startIndex + 1;
        if (nextIndex < ttsChunksRef.current.length) {
          speakFromIndex(nextIndex);
        } else {
          stopSpeech();
        }
      };

      utterance.onerror = (event) => {
        if (ttsSessionRef.current !== session) return;
        if (event.error === 'canceled' || event.error === 'interrupted') return;
        stopSpeech();
      };

      ttsChunkIndexRef.current = startIndex;
      ttsStatusRef.current = 'playing';
      setTtsChunkIndex(startIndex);
      setTtsStatus('playing');
      window.speechSynthesis.speak(utterance);
    },
    [speechSupported, stopSpeech],
  );

  const lastSyncedLessonIdRef = useRef<string | null>(activeLesson?.id ?? null);

  const handleAudioError = useCallback(
    (lessonId: string) => {
      if (lastSyncedLessonIdRef.current !== lessonId) return;
      if (failedAudioLessonIdsRef.current[lessonId]) return;
      failedAudioLessonIdsRef.current = {
        ...failedAudioLessonIdsRef.current,
        [lessonId]: true,
      };
      setFailedAudioLessonIds((prev) =>
        prev[lessonId] ? prev : { ...prev, [lessonId]: true },
      );

      const shouldFallbackPlay = audioPlayIntentRef.current;
      audioPlayIntentRef.current = false;
      pendingSeekSecRef.current = null;
      setAudioCurrentTime(0);
      setAudioLoadedDuration(null);
      setAudioStarted(false);

      if (shouldFallbackPlay && speechSupported && ttsChunksRef.current.length > 0) {
        speakFromIndex(0);
      } else {
        ttsStatusRef.current = 'idle';
        setTtsStatus('idle');
      }
    },
    [speechSupported, speakFromIndex],
  );

  const playNeuralAudio = useCallback(
    (lessonId: string, seekSec?: number) => {
      const audio = audioRef.current;
      if (!audio) return;

      audioDemoPlayer.stop();
      if (speechSupported) {
        ttsSessionRef.current += 1;
        window.speechSynthesis.cancel();
      }

      applyAudioPlaybackRate(audio, ttsRateRef.current);
      audioPlayIntentRef.current = true;

      if (seekSec !== undefined) {
        const max = audioDurationRef.current;
        const clamped = max > 0 ? Math.max(0, Math.min(max, seekSec)) : Math.max(0, seekSec);
        setAudioCurrentTime(clamped);
        syncActiveWordAtTime(clamped);
        if (audio.readyState >= 1) {
          audio.currentTime = clamped;
          pendingSeekSecRef.current = null;
        } else {
          pendingSeekSecRef.current = clamped;
        }
      } else if (pendingSeekSecRef.current !== null && audio.readyState >= 1) {
        audio.currentTime = pendingSeekSecRef.current;
        syncActiveWordAtTime(pendingSeekSecRef.current);
        pendingSeekSecRef.current = null;
      }

      ttsStatusRef.current = 'playing';
      setTtsStatus('playing');
      setAudioStarted(true);

      const playPromise = audio.play();
      if (playPromise && typeof playPromise.catch === 'function') {
        playPromise.catch((err: unknown) => {
          if (lastSyncedLessonIdRef.current !== lessonId) return;
          const errName =
            err instanceof DOMException ? err.name : err instanceof Error ? err.name : '';
          if (errName === 'AbortError') return;
          if (errName === 'NotSupportedError') {
            handleAudioError(lessonId);
            return;
          }
          audioPlayIntentRef.current = false;
          ttsStatusRef.current = 'idle';
          setTtsStatus('idle');
        });
      }
    },
    [speechSupported, handleAudioError, syncActiveWordAtTime],
  );

  const handleTtsPlayPause = useCallback(() => {
    if (useNeuralAudioRef.current && activeLesson) {
      if (ttsStatusRef.current === 'playing') {
        audioPlayIntentRef.current = false;
        audioRef.current?.pause();
        ttsStatusRef.current = 'paused';
        setTtsStatus('paused');
      } else {
        playNeuralAudio(activeLesson.id);
      }
      return;
    }

    if (!speechSupported || speechChunks.length === 0) return;
    if (ttsStatusRef.current === 'playing') {
      window.speechSynthesis.pause();
      ttsStatusRef.current = 'paused';
      setTtsStatus('paused');
    } else if (ttsStatusRef.current === 'paused') {
      audioDemoPlayer.stop();
      window.speechSynthesis.resume();
      ttsStatusRef.current = 'playing';
      setTtsStatus('playing');
    } else {
      speakFromIndex(0);
    }
  }, [activeLesson, playNeuralAudio, speechSupported, speechChunks.length, speakFromIndex]);

  const handleSeekAudio = useCallback(
    (nextSec: number) => {
      const max = audioDurationRef.current;
      const clamped = max > 0 ? Math.max(0, Math.min(max, nextSec)) : Math.max(0, nextSec);
      setAudioCurrentTime(clamped);
      syncActiveWordAtTime(clamped);
      if (clamped > 0) {
        setAudioStarted(true);
      }
      const audio = audioRef.current;
      if (audio && audio.readyState >= 1) {
        audio.currentTime = clamped;
        pendingSeekSecRef.current = null;
      } else {
        pendingSeekSecRef.current = clamped;
      }
    },
    [syncActiveWordAtTime],
  );

  const handleJumpToChapter = useCallback(
    (startSec: number) => {
      if (!activeLesson || !useNeuralAudioRef.current) return;
      playNeuralAudio(activeLesson.id, startSec);
    },
    [activeLesson, playNeuralAudio],
  );

  const handleTtsRateChange = useCallback(
    (nextRate: TtsSpeed) => {
      ttsRateRef.current = nextRate;
      setTtsRate(nextRate);
      if (useNeuralAudioRef.current) {
        if (audioRef.current) {
          applyAudioPlaybackRate(audioRef.current, nextRate);
        }
        return;
      }
      if (ttsStatusRef.current === 'playing') {
        speakFromIndex(ttsChunkIndexRef.current);
      }
    },
    [speakFromIndex],
  );

  useEffect(() => {
    const lessonId = activeLesson?.id ?? null;
    if (lastSyncedLessonIdRef.current !== lessonId) {
      lastSyncedLessonIdRef.current = lessonId;
      stopSpeech();
      setContextMenu(null);
      setAudioLoadedDuration(null);
      setCheckedObjectives([]);
      setActiveTab('lesson');
    }
  }, [activeLesson?.id, stopSpeech]);

  useEffect(() => {
    if (!activeLesson) return;
    const sectionLabel = getCourseSectionLabel(activeLesson.track, activeLesson.order);
    setCollapsedGroups((prev) =>
      prev[sectionLabel] ? { ...prev, [sectionLabel]: false } : prev,
    );
  }, [activeLesson]);

  useEffect(() => () => stopSpeech(), [stopSpeech]);

  const relatedMission = useMemo(() => {
    if (!activeLesson?.relatedMissionId) return null;
    return SIMULATOR_MISSIONS.find((m) => m.id === activeLesson.relatedMissionId) ?? null;
  }, [activeLesson]);

  const filteredPeekGlossary = useMemo(() => {
    const q = glossaryPeekQuery.trim().toLowerCase();
    if (!q) return GLOSSARY_ENTRIES.slice(0, 8);
    return GLOSSARY_ENTRIES.filter(
      (entry) =>
        entry.term.toLowerCase().includes(q) ||
        (entry.shortLabel?.toLowerCase().includes(q) ?? false) ||
        entry.plainEnglish.toLowerCase().includes(q),
    );
  }, [glossaryPeekQuery]);

  const trackCompletedCount = useMemo(
    () => trackLessons.filter((l) => progress.completedLessons.includes(l.id)).length,
    [trackLessons, progress.completedLessons],
  );

  const trackPercent =
    trackLessons.length > 0 ? Math.round((trackCompletedCount / trackLessons.length) * 100) : 0;

  const selectLesson = (lessonId: string) => {
    const target = allLessons.find((l) => l.id === lessonId);
    setActiveLessonId(lessonId);
    setActiveTab('lesson');
    if (target) {
      setActiveTrack(target.track);
      onLessonChange?.(target.track, target.id);
    }
    setSelectedAnswers({});
    setQuizSubmitted(false);
    setRetryMissedIds(null);
    setActivePopover(null);
    setContextMenu(null);
    setMobileOutlineOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSwitchTrack = (track: TrackId) => {
    setActiveTrack(track);
    const list = track === 'sq5' ? sortedSq5 : sortedFund;
    const match =
      levelFilter === 'All'
        ? list[0]
        : list.find((l) => l.level === levelFilter) ?? list[0];
    if (match) {
      setActiveLessonId(match.id);
      setActiveTab('lesson');
      onLessonChange?.(track, match.id);
      setSelectedAnswers({});
      setQuizSubmitted(false);
      setRetryMissedIds(null);
      setActivePopover(null);
      setContextMenu(null);
    }
  };

  const handleOpenTerm = useCallback((e: React.MouseEvent<HTMLButtonElement>, def: InlineTermDef) => {
    e.stopPropagation();
    setContextMenu(null);
    const rect = e.currentTarget.getBoundingClientRect();
    const cardWidth = Math.min(340, window.innerWidth - 24);
    const left = Math.max(12, Math.min(rect.left, window.innerWidth - cardWidth - 12));
    const preferBelow = rect.bottom + 185 < window.innerHeight;
    const top = preferBelow ? rect.bottom + 8 : Math.max(12, rect.top - 175);
    setActivePopover((prev) => (prev?.def.id === def.id ? null : { def, top, left }));
  }, []);

  const handleWordContextMenu = useCallback(
    (e: React.MouseEvent<HTMLElement>, payload: WordContextMenuPayload) => {
      setActivePopover(null);
      const selectedText = window.getSelection()?.toString().trim() ?? '';
      const menuWidth = Math.min(240, window.innerWidth - 24);
      const menuHeight = 96;
      const left = Math.max(12, Math.min(e.clientX, window.innerWidth - menuWidth - 12));
      const top = Math.max(12, Math.min(e.clientY, window.innerHeight - menuHeight - 12));
      setContextMenu({
        top,
        left,
        startSec: payload.startSec,
        word: payload.word,
        blockText: payload.blockText,
        selectedText,
      });
    },
    [],
  );

  const seenBeforeByBlock = useMemo(() => {
    const map = new Map<string, ReadonlySet<string>>();
    if (!activeLesson) return map;
    const register = (blockId: string, text: string, seen: Set<string>) => {
      map.set(blockId, new Set(seen));
      const re = new RegExp(INLINE_TERMS.regex.source, 'gi');
      let match: RegExpExecArray | null;
      while ((match = re.exec(text)) !== null) {
        const def = matchRuleForToken(match[1]);
        if (def && !seen.has(def.id)) {
          seen.add(def.id);
        }
      }
    };
    activeLesson.sections.forEach((section, sIdx) => {
      const seenInSection = new Set<string>();
      register(`s${sIdx}-body`, section.body, seenInSection);
      section.steps?.forEach((step, stepIdx) => {
        register(`s${sIdx}-step-${stepIdx}-detail`, step.detail, seenInSection);
      });
      section.bulletPoints?.forEach((pt, bIdx) => {
        register(`s${sIdx}-bp-${bIdx}`, pt, seenInSection);
      });
    });
    return map;
  }, [activeLesson]);

  const activeBlockTimings =
    activeLesson && activeTimings?.lessonId === activeLesson.id ? activeTimings.blocks : undefined;

  const renderKaraoke = (blockId: string, text: string, withGlossary = false): ReactNode => {
    const blockWordTimings =
      activeBlockTimings && Object.hasOwn(activeBlockTimings, blockId)
        ? activeBlockTimings[blockId]
        : undefined;
    const activeWordIndex =
      activeWord && activeWord.blockId === blockId ? activeWord.wordIndex : null;
    if (withGlossary) {
      return (
        <KaraokeText
          text={text}
          wordTimings={blockWordTimings}
          activeWordIndex={activeWordIndex}
          onWordContextMenu={handleWordContextMenu}
          glossaryRegex={INLINE_TERMS.regex}
          matchRuleForToken={matchRuleForToken}
          seenGlossary={seenBeforeByBlock.get(blockId)}
          onOpenTerm={handleOpenTerm}
        />
      );
    }
    return (
      <KaraokeText
        text={text}
        wordTimings={blockWordTimings}
        activeWordIndex={activeWordIndex}
        onWordContextMenu={handleWordContextMenu}
      />
    );
  };

  const currentTrackIndex = activeLesson
    ? trackLessons.findIndex((l) => l.id === activeLesson.id)
    : -1;
  const prevLesson = currentTrackIndex > 0 ? trackLessons[currentTrackIndex - 1] : null;
  const nextLesson =
    currentTrackIndex >= 0 && currentTrackIndex < trackLessons.length - 1
      ? trackLessons[currentTrackIndex + 1]
      : null;

  const isCompleted = activeLesson ? progress.completedLessons.includes(activeLesson.id) : false;
  const isBookmarked = activeLesson ? progress.bookmarkedLessons.includes(activeLesson.id) : false;
  const savedMissedIds = activeLesson ? progress.quizMistakes[activeLesson.id] ?? [] : [];
  const activeChunk = speechChunks[ttsChunkIndex] ?? null;
  const ttsProgressPct =
    speechChunks.length > 0 && ttsStatus !== 'idle'
      ? Math.round(((ttsChunkIndex + 1) / speechChunks.length) * 100)
      : 0;
  const canPlayLessonAudio = useNeuralAudio || (speechSupported && speechChunks.length > 0);
  const activeChapterIndex = audioEntry
    ? findActiveChapterIndex(audioEntry.chapters, audioCurrentTime)
    : -1;
  const activeChapter =
    audioEntry && activeChapterIndex >= 0 ? (audioEntry.chapters[activeChapterIndex] ?? null) : null;
  const showStopButton = ttsStatus !== 'idle' || (useNeuralAudio && (audioStarted || audioCurrentTime > 0));

  const toggleObjectiveCheck = (index: number) => {
    setCheckedObjectives((prev) =>
      prev.includes(index) ? prev.filter((i) => i !== index) : [...prev, index],
    );
  };

  const toggleGroup = (level: string) => {
    setCollapsedGroups((prev) => ({ ...prev, [level]: !prev[level] }));
  };

  const displayedQuestions = useMemo(() => {
    if (!activeLesson) return [];
    if (!retryMissedIds || retryMissedIds.length === 0) return activeLesson.quiz;
    const set = new Set(retryMissedIds);
    return activeLesson.quiz.filter((q) => set.has(q.id));
  }, [activeLesson, retryMissedIds]);

  const answeredCount = displayedQuestions.filter((q) => selectedAnswers[q.id] !== undefined).length;
  const currentSessionScore = displayedQuestions.reduce(
    (acc, q) => acc + (selectedAnswers[q.id] === q.correctIndex ? 1 : 0),
    0,
  );

  const handleSubmitQuiz = () => {
    if (!activeLesson) return;
    setQuizSubmitted(true);
    const newlyMissedIds = displayedQuestions
      .filter((q) => selectedAnswers[q.id] !== q.correctIndex)
      .map((q) => q.id);

    const isRetry = retryMissedIds !== null && retryMissedIds.length > 0;
    if (isRetry) {
      const total = activeLesson.quiz.length;
      const adjustedScore = total - newlyMissedIds.length;
      recordQuizScore(activeLesson.id, adjustedScore, total, newlyMissedIds);
    } else {
      recordQuizScore(activeLesson.id, currentSessionScore, activeLesson.quiz.length, newlyMissedIds);
    }
  };

  const handleStartRetryMissed = () => {
    if (savedMissedIds.length === 0) return;
    setRetryMissedIds([...savedMissedIds]);
    setSelectedAnswers({});
    setQuizSubmitted(false);
  };

  const handleResetFullQuiz = () => {
    setRetryMissedIds(null);
    setSelectedAnswers({});
    setQuizSubmitted(false);
  };

  const showFilters = filtersOpen || savedOnly || levelFilter !== 'All';
  const activeFilterCount = (savedOnly ? 1 : 0) + (levelFilter !== 'All' ? 1 : 0);

  const renderOutlineContent = () => (
    <div className="flex flex-col flex-1 min-h-0 h-full">
      <div className="p-3 border-b border-[var(--border-subtle)] space-y-2.5">
        <div className="hidden lg:flex items-center justify-between px-0.5">
          <span className="text-[11px] font-mono font-semibold uppercase tracking-wider text-[var(--text-muted)]">
            Course Outline
          </span>
          <button
            type="button"
            onClick={() => setOutlineOpen(false)}
            className="inline-flex items-center gap-1 px-1.5 py-1 rounded-md text-[11px] text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-elevated)] transition-colors"
            aria-label="Collapse lesson outline"
            title="Collapse sidebar"
          >
            <PanelLeftClose className="w-3.5 h-3.5" />
          </button>
        </div>
        <div className="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-subtle)]">
          <button
            type="button"
            onClick={() => handleSwitchTrack('sq5')}
            className={`px-2.5 py-2 rounded-lg text-[11px] font-semibold transition-all text-center ${
              activeTrack === 'sq5'
                ? 'bg-[var(--bg-surface)] text-[var(--accent-cyan)] shadow-sm border border-[var(--accent-cyan)]/35'
                : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] border border-transparent'
            }`}
          >
            SQ-5 ({sortedSq5.length})
          </button>
          <button
            type="button"
            onClick={() => handleSwitchTrack('fundamentals')}
            className={`px-2.5 py-2 rounded-lg text-[11px] font-semibold transition-all text-center ${
              activeTrack === 'fundamentals'
                ? 'bg-[var(--bg-surface)] text-[var(--accent-emerald)] shadow-sm border border-[var(--accent-emerald)]/35'
                : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] border border-transparent'
            }`}
          >
            Live Sound ({sortedFund.length})
          </button>
        </div>

        <div className="space-y-1.5 px-0.5">
          <div className="flex items-center justify-between text-[11px]">
            <span className="font-medium text-[var(--text-secondary)]">
              {activeTrack === 'sq5' ? 'SQ-5 Master' : 'Live Sound'}
            </span>
            <span className="font-mono font-semibold text-[var(--text-primary)]">
              {trackCompletedCount}/{trackLessons.length} ({trackPercent}%)
            </span>
          </div>
          <div className="w-full h-1.5 rounded-full bg-[var(--bg-elevated)] overflow-hidden">
            <div
              className="h-full rounded-full transition-all duration-300"
              style={{
                width: `${trackPercent}%`,
                backgroundColor:
                  activeTrack === 'sq5' ? 'var(--accent-cyan)' : 'var(--accent-emerald)',
              }}
            />
          </div>
        </div>

        <div className="flex items-center gap-1.5">
          <div className="relative flex-1 min-w-0">
            <Search className="w-3.5 h-3.5 text-[var(--text-muted)] absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search lessons..."
              className="w-full pl-8 pr-7 py-1.5 rounded-lg text-xs bg-[var(--bg-elevated)] border border-[var(--border-subtle)] text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:border-[var(--accent-cyan)]"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                className="absolute right-2 top-1/2 -translate-y-1/2 text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                aria-label="Clear search"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
          <button
            type="button"
            aria-expanded={showFilters}
            onClick={() => setFiltersOpen((v) => !v)}
            className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-semibold border transition-colors shrink-0 ${
              showFilters || activeFilterCount > 0
                ? 'bg-[var(--bg-surface)] border-[var(--accent-cyan)]/50 text-[var(--accent-cyan)]'
                : 'bg-[var(--bg-elevated)] border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            <SlidersHorizontal className="w-3.5 h-3.5" />
            <span>Filter</span>
            {activeFilterCount > 0 && (
              <span className="font-mono text-[10px]">({activeFilterCount})</span>
            )}
          </button>
        </div>

        {showFilters && (
          <div className="space-y-2 pt-0.5">
            {progress.experienceMode !== 'all' && (
              <div
                className="flex items-center gap-1 p-0.5 rounded-lg bg-[var(--bg-elevated)] border border-[var(--border-subtle)]"
                role="group"
                aria-label="Lesson ordering"
              >
                <button
                  type="button"
                  onClick={() => setPersonaFocus('recommended')}
                  className={`flex-1 py-1 rounded-md text-[10px] font-semibold transition-colors ${
                    personaFocus === 'recommended'
                      ? 'bg-[var(--bg-surface)] text-[var(--accent-cyan)] shadow-sm'
                      : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  {progress.experienceMode === 'beginner' ? 'New First' : 'Transition First'}
                </button>
                <button
                  type="button"
                  onClick={() => setPersonaFocus('all')}
                  className={`flex-1 py-1 rounded-md text-[10px] font-semibold transition-colors ${
                    personaFocus === 'all'
                      ? 'bg-[var(--bg-surface)] text-[var(--accent-cyan)] shadow-sm'
                      : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  Course Order
                </button>
              </div>
            )}

            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                aria-pressed={savedOnly}
                onClick={() => setSavedOnly((v) => !v)}
                className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-semibold border transition-colors ${
                  savedOnly
                    ? 'badge-amber'
                    : 'bg-[var(--bg-elevated)] border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                <Bookmark className={`w-2.5 h-2.5 ${savedOnly ? 'fill-current' : ''}`} />
                <span>Saved{trackSavedCount > 0 ? ` (${trackSavedCount})` : ''}</span>
              </button>
              {LEVEL_FILTERS.map((lvl) => {
                const active = levelFilter === lvl;
                const isBasics = lvl === 'Absolute Basics';
                return (
                  <button
                    key={lvl}
                    type="button"
                    onClick={() => setLevelFilter(lvl)}
                    className={`px-2.5 py-1 rounded-full text-[10px] font-semibold border transition-colors ${
                      active
                        ? isBasics
                          ? 'badge-emerald'
                          : 'badge-cyan'
                        : isBasics
                          ? 'bg-[var(--emerald-bg)] text-[var(--emerald-text)] border-[var(--emerald-border)] opacity-80 hover:opacity-100'
                          : 'bg-[var(--bg-elevated)] border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    {lvl}
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>

      <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain p-2 space-y-2">
        {groupedTrackLessons.map((group) => {
          const isCollapsed = Boolean(collapsedGroups[group.level]);
          return (
            <div key={group.level} className="space-y-0.5">
              <button
                type="button"
                aria-expanded={!isCollapsed}
                onClick={() => toggleGroup(group.level)}
                className="w-full px-2 py-1.5 rounded-md flex items-center justify-between gap-2 text-left hover:bg-[var(--bg-elevated)]/60 transition-colors"
              >
                <span className="text-[11px] font-mono uppercase tracking-wider text-[var(--text-muted)] truncate">
                  {group.level}
                </span>
                <span className="inline-flex items-center gap-1 shrink-0 text-[10px] font-mono text-[var(--text-muted)]">
                  <span>{group.lessons.length}</span>
                  {isCollapsed ? (
                    <ChevronRight className="w-3.5 h-3.5" />
                  ) : (
                    <ChevronDown className="w-3.5 h-3.5" />
                  )}
                </span>
              </button>

              {!isCollapsed && (
                <div className="space-y-0.5">
                  {group.lessons.map((lesson) => {
                    const isActive = activeLesson?.id === lesson.id;
                    const done = progress.completedLessons.includes(lesson.id);
                    const bookmarked = progress.bookmarkedLessons.includes(lesson.id);
                    const label = lesson.shortTitle ?? lesson.title;

                    return (
                      <button
                        key={lesson.id}
                        type="button"
                        title={lesson.title}
                        onClick={() => selectLesson(lesson.id)}
                        className={`w-full text-left px-2.5 py-2 rounded-lg border transition-all flex items-center gap-2 ${
                          isActive
                            ? 'bg-[var(--accent-cyan)]/10 border-[var(--accent-cyan)]/40 text-[var(--accent-cyan)]'
                            : 'bg-transparent border-transparent text-[var(--text-primary)] hover:bg-[var(--bg-elevated)]/80'
                        }`}
                      >
                        <div
                          className={`w-5 h-5 rounded text-[10px] font-mono font-bold flex items-center justify-center shrink-0 border ${
                            done
                              ? 'badge-emerald'
                              : isActive
                                ? 'bg-[var(--accent-cyan)] text-slate-950 border-transparent'
                                : 'bg-[var(--bg-elevated)] border-[var(--border-subtle)] text-[var(--text-muted)]'
                          }`}
                        >
                          {done ? <Check className="w-3 h-3" /> : String(lesson.order).padStart(2, '0')}
                        </div>

                        <span className="truncate text-[13px] font-medium flex-1 min-w-0">
                          {label}
                        </span>

                        {bookmarked && (
                          <Bookmark
                            className="w-3 h-3 text-[var(--accent-amber)] fill-current shrink-0"
                            aria-label="Bookmarked lesson"
                          />
                        )}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}

        {filteredTrackLessons.length === 0 && (
          <div className="px-3 py-8 text-center space-y-2">
            <p className="text-xs text-[var(--text-muted)]">
              No lessons match your current filter.
            </p>
            <button
              type="button"
              onClick={() => {
                setQuery('');
                setLevelFilter('All');
                setSavedOnly(false);
              }}
              className="text-xs font-semibold text-[var(--accent-cyan)] hover:underline"
            >
              Reset filters
            </button>
          </div>
        )}
      </div>
    </div>
  );

  return (
    <div className="space-y-4">
      <div className="lg:hidden no-print">
        <button
          type="button"
          onClick={() => setMobileOutlineOpen((v) => !v)}
          className="w-full panel-card rounded-xl px-4 py-3 flex items-center justify-between gap-3 text-left"
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <List className="w-4 h-4 text-[var(--accent-cyan)] shrink-0" />
            <div className="min-w-0">
              <div className="text-[11px] font-mono uppercase tracking-wider text-[var(--text-muted)]">
                Course Outline · {activeTrack === 'sq5' ? 'SQ-5 Master' : 'Live Sound Technical'}
              </div>
              <div className="text-xs font-semibold text-[var(--text-primary)] truncate">
                {activeLesson
                  ? `${String(activeLesson.order).padStart(2, '0')}. ${activeLesson.shortTitle ?? activeLesson.title}`
                  : 'Select a lesson'}
              </div>
            </div>
          </div>
          <ChevronDown
            className={`w-4 h-4 text-[var(--text-secondary)] shrink-0 transition-transform ${
              mobileOutlineOpen ? 'rotate-180' : ''
            }`}
          />
        </button>

        {mobileOutlineOpen && (
          <div className="mt-2 panel-card rounded-xl overflow-hidden max-h-[70vh] min-h-0 flex flex-col">
            {renderOutlineContent()}
          </div>
        )}
      </div>

      <div className="flex flex-col lg:flex-row items-start gap-5">
        {outlineOpen ? (
          <aside className="no-print hidden lg:flex w-64 shrink-0 sticky top-[4.25rem] max-h-[calc(100vh-5.25rem)] min-h-0 panel-card rounded-2xl overflow-hidden flex-col transition-all duration-200">
            {renderOutlineContent()}
          </aside>
        ) : (
          <div className="no-print hidden lg:flex shrink-0 sticky top-[4.25rem] flex-col items-center">
            <button
              type="button"
              onClick={() => setOutlineOpen(true)}
              aria-label="Expand lesson outline"
              title="Expand lesson outline"
              className="panel-card rounded-xl p-2.5 flex flex-col items-center gap-2 text-[var(--text-secondary)] hover:text-[var(--accent-cyan)] hover:border-[var(--accent-cyan)]/50 transition-colors"
            >
              <PanelLeftOpen className="w-4 h-4" />
              <span className="text-[10px] font-mono font-semibold uppercase tracking-widest [writing-mode:vertical-rl] rotate-180">
                Lessons
              </span>
            </button>
          </div>
        )}

        <div
          ref={lessonContentRef}
          className="flex-1 min-w-0 w-full space-y-5"
        >
          {activeLesson ? (
            <>
              <div className="no-print space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-[var(--border-subtle)] text-xs">
                  <div className="flex items-center gap-2.5">
                    <button
                      type="button"
                      aria-pressed={outlineOpen}
                      onClick={() => setOutlineOpen((v) => !v)}
                      className="hidden lg:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-[var(--bg-elevated)] border border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--accent-cyan)]/50 transition-colors"
                    >
                      <PanelLeft className="w-3.5 h-3.5" />
                      <span>Outline</span>
                    </button>
                    <span className="font-mono font-semibold text-[var(--text-secondary)]">
                      Lesson {currentTrackIndex >= 0 ? currentTrackIndex + 1 : activeLesson.order} of{' '}
                      {trackLessons.length}
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5">
                    <button
                      type="button"
                      aria-expanded={glossaryPeekOpen}
                      onClick={() => setGlossaryPeekOpen((prev) => !prev)}
                      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-semibold border transition-colors ${
                        glossaryPeekOpen
                          ? 'badge-emerald'
                          : 'bg-[var(--bg-elevated)] border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--accent-emerald)]/60'
                      }`}
                    >
                      <BookOpen className="w-3.5 h-3.5" />
                      <span>Glossary</span>
                    </button>

                    {activeLesson.relatedMissionId && (
                      <button
                        type="button"
                        onClick={() =>
                          onLaunchMission(activeLesson.relatedMissionId!, {
                            id: activeLesson.id,
                            title: activeLesson.title,
                            track: activeLesson.track,
                          })
                        }
                        className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-semibold badge-cyan hover:brightness-110 transition-all"
                      >
                        <Sliders className="w-3 h-3" />
                        <span>Lab</span>
                      </button>
                    )}

                    <button
                      type="button"
                      aria-pressed={isBookmarked}
                      onClick={() => toggleBookmark(activeLesson.id)}
                      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-semibold border transition-colors ${
                        isBookmarked
                          ? 'badge-amber'
                          : 'bg-[var(--bg-elevated)] border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--accent-amber)]/60'
                      }`}
                    >
                      <Bookmark className={`w-3.5 h-3.5 ${isBookmarked ? 'fill-current' : ''}`} />
                      <span>{isBookmarked ? 'Saved' : 'Save'}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => window.print()}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-[var(--bg-elevated)] border border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--accent-cyan)]/50 transition-colors"
                    >
                      <Printer className="w-3.5 h-3.5" />
                      <span className="hidden sm:inline">Print</span>
                    </button>

                    {nextLesson && (
                      <button
                        type="button"
                        onClick={() => selectLesson(nextLesson.id)}
                        title={`Next: ${nextLesson.title}`}
                        aria-label={`Next lesson: ${nextLesson.title}`}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-[var(--bg-elevated)] border border-[var(--border-subtle)] text-[var(--text-primary)] hover:border-[var(--accent-cyan)]/60 transition-colors"
                      >
                        <span className="hidden sm:inline">Next</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>

                {glossaryPeekOpen && (
                  <div className="panel-card rounded-xl p-3.5 border-[var(--emerald-border)] space-y-2.5">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <div className="relative flex-1">
                        <Search className="w-3.5 h-3.5 text-[var(--text-muted)] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                        <input
                          type="text"
                          value={glossaryPeekQuery}
                          onChange={(e) => setGlossaryPeekQuery(e.target.value)}
                          placeholder="Lookup any button or term (SEL, PAFL, Gain, Aux, XLR)..."
                          className="w-full pl-8 pr-7 py-1.5 rounded-lg text-xs bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:border-[var(--accent-emerald)]"
                        />
                        {glossaryPeekQuery && (
                          <button
                            type="button"
                            onClick={() => setGlossaryPeekQuery('')}
                            className="absolute right-2 top-1/2 -translate-y-1/2 text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                            aria-label="Clear glossary lookup"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                      <span className="text-[11px] text-[var(--text-muted)] shrink-0">
                        Click any dotted term in text, or search all {GLOSSARY_ENTRIES.length} entries
                      </span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-64 overflow-y-auto pr-0.5">
                      {filteredPeekGlossary.map((entry) => (
                        <div
                          key={entry.id}
                          className="rounded-lg bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-2.5 space-y-1 text-xs"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-bold text-[var(--text-primary)]">
                              {entry.term}
                            </span>
                            <span className="text-[10px] font-mono text-[var(--accent-cyan)]">
                              {entry.shortLabel ?? entry.category}
                            </span>
                          </div>
                          <p className="text-[11px] text-[var(--text-secondary)] leading-relaxed">
                            {entry.plainEnglish}
                          </p>
                        </div>
                      ))}
                      {filteredPeekGlossary.length === 0 && (
                        <div className="col-span-full text-xs text-[var(--text-muted)] py-3 text-center">
                          No matching term found for &ldquo;{glossaryPeekQuery}&rdquo;.
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>

              <header className="space-y-3">
                <div className="flex flex-wrap items-center gap-2 text-[11px] font-mono">
                  <span
                    className={`px-2 py-0.5 rounded-md font-semibold ${getLevelBadgeClass(
                      activeLesson.level,
                    )}`}
                  >
                    {activeLesson.level}
                  </span>

                  <span className="inline-flex items-center gap-1 px-1.5 py-0.5 text-[var(--text-muted)]">
                    <Clock className="w-3 h-3" />
                    {activeLesson.estimatedMinutes} min
                  </span>

                  {isCompleted && (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md badge-emerald font-semibold">
                      <CheckCircle2 className="w-3 h-3" /> Completed
                    </span>
                  )}
                </div>

                <div className="space-y-1.5">
                  <h1
                    title={activeLesson.title}
                    className="text-xl sm:text-2xl font-bold tracking-tight text-[var(--text-primary)] leading-snug"
                  >
                    {activeLesson.shortTitle ?? activeLesson.title}
                  </h1>
                  <p className="text-sm sm:text-base text-[var(--text-secondary)] leading-relaxed">
                    {renderKaraoke('subtitle', activeLesson.subtitle)}
                  </p>
                </div>
              </header>

              {canPlayLessonAudio && (
                <div
                  id="lesson-audio"
                  className="no-print scroll-mt-24 panel-card rounded-xl px-4 py-3.5 space-y-3"
                  role="region"
                  aria-label="Listen to lesson audio reader"
                >
                  {useNeuralAudio && audioEntry && (
                    <audio
                      key={`${activeLesson.id}:${audioEntry.file}`}
                      ref={audioRef}
                      src={audioEntry.file}
                      preload="none"
                      onLoadedMetadata={(e) => {
                        if (lastSyncedLessonIdRef.current !== activeLesson.id) return;
                        const el = e.currentTarget;
                        applyAudioPlaybackRate(el, ttsRateRef.current);
                        if (Number.isFinite(el.duration) && el.duration > 0) {
                          setAudioLoadedDuration(el.duration);
                          audioDurationRef.current = el.duration;
                        }
                        if (pendingSeekSecRef.current !== null) {
                          const target =
                            Number.isFinite(el.duration) && el.duration > 0
                              ? Math.min(el.duration, Math.max(0, pendingSeekSecRef.current))
                              : Math.max(0, pendingSeekSecRef.current);
                          el.currentTime = target;
                          setAudioCurrentTime(target);
                          syncActiveWordAtTime(target);
                          pendingSeekSecRef.current = null;
                        }
                      }}
                      onDurationChange={(e) => {
                        if (lastSyncedLessonIdRef.current !== activeLesson.id) return;
                        const dur = e.currentTarget.duration;
                        if (Number.isFinite(dur) && dur > 0) {
                          setAudioLoadedDuration(dur);
                          audioDurationRef.current = dur;
                        }
                      }}
                      onTimeUpdate={(e) => {
                        if (lastSyncedLessonIdRef.current !== activeLesson.id) return;
                        const el = e.currentTarget;
                        const max = audioDurationRef.current;
                        const nextTime =
                          max > 0
                            ? Math.min(max, Math.max(0, el.currentTime))
                            : Math.max(0, el.currentTime);
                        setAudioCurrentTime(nextTime);
                        syncActiveWordAtTime(nextTime);
                      }}
                      onPlay={(e) => {
                        if (lastSyncedLessonIdRef.current !== activeLesson.id) return;
                        applyAudioPlaybackRate(e.currentTarget, ttsRateRef.current);
                        audioPlayIntentRef.current = true;
                        ttsStatusRef.current = 'playing';
                        setTtsStatus('playing');
                        setAudioStarted(true);
                      }}
                      onPause={(e) => {
                        if (lastSyncedLessonIdRef.current !== activeLesson.id) return;
                        syncActiveWordAtTime(e.currentTarget.currentTime);
                        if (ttsStatusRef.current === 'playing' && !e.currentTarget.ended) {
                          audioPlayIntentRef.current = false;
                          ttsStatusRef.current = 'paused';
                          setTtsStatus('paused');
                        }
                      }}
                      onEnded={() => {
                        if (lastSyncedLessonIdRef.current !== activeLesson.id) return;
                        stopSpeech();
                      }}
                      onError={() => handleAudioError(activeLesson.id)}
                    />
                  )}

                  <div className="flex flex-col gap-2.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-2 min-w-0">
                        <span className="inline-flex items-center gap-1.5 text-[11px] font-mono font-bold uppercase tracking-wider text-[var(--accent-cyan)]">
                          <Headphones className="w-3.5 h-3.5 shrink-0" />
                          Listen to Lesson
                        </span>
                        {useNeuralAudio && audioManifest ? (
                          <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-mono font-semibold badge-cyan">
                            Neural Voice · {audioManifest.voiceLabel}
                          </span>
                        ) : (
                          <span
                            className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-mono font-semibold badge-slate"
                            title={
                              preferredVoiceName
                                ? `Using ${preferredVoiceName}`
                                : 'Using browser speech synthesis'
                            }
                          >
                            Browser Voice
                          </span>
                        )}
                        {useNeuralAudio && audioDuration > 0 && (
                          <span className="text-[11px] font-mono text-[var(--text-muted)]">
                            {formatAudioTime(audioDuration)}
                          </span>
                        )}
                      </div>

                      <div
                        className="flex flex-wrap items-center gap-1 p-0.5 rounded-lg bg-[var(--bg-elevated)] border border-[var(--border-subtle)]"
                        role="group"
                        aria-label="Playback speed"
                      >
                        {TTS_SPEEDS.map((speed) => {
                          const active = ttsRate === speed;
                          return (
                            <button
                              key={speed}
                              type="button"
                              aria-pressed={active}
                              onClick={() => handleTtsRateChange(speed)}
                              className={`px-2 py-1 rounded-md text-[11px] font-mono font-semibold transition-colors ${
                                active
                                  ? 'bg-[var(--bg-surface)] text-[var(--accent-cyan)] shadow-sm'
                                  : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                              }`}
                            >
                              {speed}×
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={handleTtsPlayPause}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-[var(--accent-cyan)] text-slate-950 hover:brightness-110 transition-all"
                      >
                        {ttsStatus === 'playing' ? (
                          <>
                            <Pause className="w-3.5 h-3.5" />
                            <span>Pause</span>
                          </>
                        ) : ttsStatus === 'paused' ? (
                          <>
                            <Play className="w-3.5 h-3.5" />
                            <span>Resume</span>
                          </>
                        ) : (
                          <>
                            <Play className="w-3.5 h-3.5" />
                            <span>Play Lesson</span>
                          </>
                        )}
                      </button>

                      {showStopButton && (
                        <button
                          type="button"
                          onClick={stopSpeech}
                          className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold console-elevated text-[var(--text-primary)] hover:border-[var(--accent-crimson)]/60 transition-colors"
                        >
                          <Square className="w-3 h-3 fill-current" />
                          <span>Stop</span>
                        </button>
                      )}

                      {useNeuralAudio && activeTimings && (
                        <button
                          type="button"
                          aria-pressed={autoFollow}
                          onClick={() => setAutoFollow((prev) => !prev)}
                          className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-[11px] font-mono font-semibold border transition-colors ${
                            autoFollow
                              ? 'badge-cyan'
                              : 'bg-[var(--bg-elevated)] border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                          }`}
                        >
                          Auto-follow
                        </button>
                      )}

                      {useNeuralAudio && audioEntry && audioEntry.chapters.length > 0 && (
                        <div
                          className="flex flex-wrap items-center gap-1.5 sm:ml-auto"
                          role="group"
                          aria-label="Lesson audio chapters"
                        >
                          {audioEntry.chapters.map((chapter, idx) => {
                            const isCurrent =
                              idx === activeChapterIndex &&
                              (ttsStatus !== 'idle' || audioStarted || audioCurrentTime > 0);
                            const pillLabel = idx === 0 ? 'Overview' : String(idx);
                            return (
                              <button
                                key={`${chapter.startSec}-${chapter.label}`}
                                type="button"
                                title={chapter.label}
                                aria-label={`Jump to ${chapter.label} at ${formatAudioTime(chapter.startSec)}`}
                                aria-pressed={isCurrent}
                                onClick={() => handleJumpToChapter(chapter.startSec)}
                                className={`px-2 py-1 rounded-md text-[11px] font-mono font-semibold border transition-colors ${
                                  isCurrent
                                    ? 'badge-cyan'
                                    : 'bg-[var(--bg-elevated)] border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--accent-cyan)]/50'
                                }`}
                              >
                                {pillLabel}
                              </button>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  </div>

                  {useNeuralAudio && audioEntry ? (
                    <div className="space-y-1.5">
                      <input
                        type="range"
                        min={0}
                        max={audioDuration > 0 ? audioDuration : 1}
                        step={0.1}
                        value={Math.min(audioCurrentTime, audioDuration > 0 ? audioDuration : 1)}
                        disabled={audioDuration <= 0}
                        aria-label="Seek lesson audio"
                        onChange={(e) => handleSeekAudio(Number(e.target.value))}
                        className="w-full h-1.5 rounded-full accent-[var(--accent-cyan)] cursor-pointer disabled:cursor-not-allowed"
                      />
                      <div className="flex items-center justify-between gap-2 text-[11px] text-[var(--text-muted)]">
                        <span className="truncate">
                          {ttsStatus === 'playing'
                            ? `Playing: ${activeChapter?.label ?? activeLesson.title}`
                            : ttsStatus === 'paused'
                              ? `Paused: ${activeChapter?.label ?? activeLesson.title}`
                              : activeChapter
                                ? `Ready · ${activeChapter.label}`
                                : `Ready · ${audioEntry.chapters.length} chapters`}
                        </span>
                        <span className="font-mono shrink-0 text-[var(--text-secondary)]">
                          {formatAudioTime(audioCurrentTime)} / {formatAudioTime(audioDuration)}
                        </span>
                      </div>
                      {activeTimings && (
                        <p className="text-[11px] text-[var(--text-muted)]">
                          Right-click any word in the lesson to start audio from that point.
                        </p>
                      )}
                    </div>
                  ) : (
                    <div className="space-y-1">
                      <div className="flex items-center justify-between gap-2 text-[11px] text-[var(--text-muted)]">
                        <span className="truncate">
                          {ttsStatus === 'idle'
                            ? `Ready · ${speechChunks.length} segments (overview, sections, steps & SQ-5 tips)`
                            : `${ttsStatus === 'paused' ? 'Paused' : 'Reading'}: ${activeChunk?.label ?? ''}`}
                        </span>
                        <span className="font-mono shrink-0">
                          {ttsStatus === 'idle'
                            ? `0 / ${speechChunks.length}`
                            : `${ttsChunkIndex + 1} / ${speechChunks.length}`}
                        </span>
                      </div>
                      <div className="w-full h-1 rounded-full bg-[var(--bg-elevated)] overflow-hidden">
                        <div
                          className="h-full bg-[var(--accent-cyan)] transition-all duration-300"
                          style={{ width: `${ttsProgressPct}%` }}
                        />
                      </div>
                    </div>
                  )}
                </div>
              )}

              {(() => {
                const hasVisualTab = Boolean(activeLesson.diagram);
                const hasQuizTab = activeLesson.quiz.length > 0;
                const effectiveTab: LessonTab =
                  activeTab === 'visual' && !hasVisualTab
                    ? 'lesson'
                    : activeTab === 'quiz' && !hasQuizTab
                      ? 'lesson'
                      : activeTab;
                const tabs: { id: LessonTab; label: string; badge?: string }[] = [
                  { id: 'lesson', label: 'Lesson' },
                  ...(hasVisualTab ? [{ id: 'visual' as const, label: 'Visual' }] : []),
                  ...(hasQuizTab
                    ? [{ id: 'quiz' as const, label: 'Quiz', badge: 'Optional' }]
                    : []),
                  { id: 'overview', label: 'Overview' },
                ];
                return (
                  <>
                    <div
                      role="tablist"
                      aria-label="Lesson sections"
                      className="no-print flex items-center gap-1 border-b border-[var(--border-subtle)] overflow-x-auto"
                    >
                      {tabs.map((tab) => {
                        const selected = effectiveTab === tab.id;
                        return (
                          <button
                            key={tab.id}
                            id={`tab-${tab.id}`}
                            type="button"
                            role="tab"
                            aria-selected={selected}
                            aria-controls={`panel-${tab.id}`}
                            onClick={() => setActiveTab(tab.id)}
                            className={`relative px-4 py-2.5 text-sm font-semibold whitespace-nowrap transition-colors inline-flex items-center gap-1.5 border-b-2 -mb-px ${
                              selected
                                ? 'border-[var(--accent-cyan)] text-[var(--accent-cyan)]'
                                : 'border-transparent text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                            }`}
                          >
                            <span>{tab.label}</span>
                            {tab.badge && (
                              <span className="px-1.5 py-0.5 rounded text-[10px] font-mono font-semibold uppercase tracking-wider badge-slate">
                                {tab.badge}
                              </span>
                            )}
                          </button>
                        );
                      })}
                    </div>

                    <div
                      id="panel-lesson"
                      role="tabpanel"
                      aria-labelledby="tab-lesson"
                      className={effectiveTab === 'lesson' ? 'space-y-10' : 'hidden print:block space-y-10'}
                    >
                      {activeLesson.sections.map((section, sIdx) => {
                        const showEqJump =
                          activeLesson.diagram === 'sq5-eq-screen' &&
                          /\b(eq|peq)\b/i.test(section.heading);
                        const showGenericVisualJump =
                          Boolean(activeLesson.diagram) &&
                          activeLesson.diagram !== 'sq5-eq-screen' &&
                          sIdx === activeLesson.sections.length - 1;
                        return (
                          <article key={section.heading} className="space-y-5">
                            <div className="space-y-3">
                              <div className="flex flex-wrap items-center justify-between gap-2">
                                <h2 className="text-xl font-semibold tracking-tight text-[var(--text-primary)]">
                                  {renderKaraoke(`s${sIdx}-heading`, section.heading)}
                                </h2>

                                {showEqJump && (
                                  <button
                                    type="button"
                                    onClick={() => setActiveTab('visual')}
                                    className="no-print inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold badge-cyan hover:brightness-110 transition-all shrink-0"
                                  >
                                    <span>Open SQ-5 EQ Screen</span>
                                    <ArrowRight className="w-3 h-3" />
                                  </button>
                                )}

                                {showGenericVisualJump && (
                                  <button
                                    type="button"
                                    onClick={() => setActiveTab('visual')}
                                    className="no-print inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-[var(--bg-elevated)] border border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-[var(--accent-cyan)] hover:border-[var(--accent-cyan)]/50 transition-colors shrink-0"
                                  >
                                    <span>Open Interactive Visual</span>
                                    <ArrowRight className="w-3 h-3" />
                                  </button>
                                )}
                              </div>

                              {section.menuPath && section.menuPath.length > 0 && (
                                <div className="inline-flex flex-wrap items-center gap-1.5 px-3 py-2 rounded-lg bg-[var(--bg-elevated)] border border-[var(--border-subtle)] text-xs font-mono">
                                  <Monitor className="w-3.5 h-3.5 text-[var(--accent-cyan)] shrink-0 mr-1" />
                                  {section.menuPath.map((segment, segIdx) => (
                                    <span
                                      key={`${section.heading}-${segment}-${segIdx}`}
                                      className="inline-flex items-center gap-1.5"
                                    >
                                      {segIdx > 0 && (
                                        <ChevronRight className="w-3.5 h-3.5 text-[var(--text-muted)] shrink-0" />
                                      )}
                                      <span
                                        className={
                                          segIdx === section.menuPath!.length - 1
                                            ? 'px-2 py-0.5 rounded badge-cyan font-semibold'
                                            : 'text-[var(--text-primary)] font-medium'
                                        }
                                      >
                                        {segment}
                                      </span>
                                    </span>
                                  ))}
                                </div>
                              )}
                            </div>

                      <p className="text-[15px] text-[var(--text-secondary)] leading-7 whitespace-pre-line">
                        {renderKaraoke(`s${sIdx}-body`, section.body, true)}
                      </p>

                      {section.steps && section.steps.length > 0 && (
                        <ol className="space-y-3">
                          {section.steps.map((step, stepIdx) => (
                            <li
                              key={step.title}
                              className="panel-card rounded-xl p-4 flex items-start gap-3.5"
                            >
                              <span className="w-7 h-7 rounded-lg badge-cyan font-mono text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                                {stepIdx + 1}
                              </span>
                              <div className="space-y-1 min-w-0">
                                <div className="text-sm font-semibold text-[var(--text-primary)]">
                                  {renderKaraoke(`s${sIdx}-step-${stepIdx}-title`, step.title)}
                                </div>
                                <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
                                  {renderKaraoke(
                                    `s${sIdx}-step-${stepIdx}-detail`,
                                    step.detail,
                                    true,
                                  )}
                                </p>
                              </div>
                            </li>
                          ))}
                        </ol>
                      )}

                      {section.specTable && section.specTable.headers.length > 0 && (
                        <div className="overflow-x-auto rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
                          <table className="w-full text-left border-collapse text-sm">
                            <thead>
                              <tr className="bg-[var(--bg-elevated)] border-b border-[var(--border-subtle)]">
                                {section.specTable.headers.map((header) => (
                                  <th
                                    key={header}
                                    className="px-4 py-3 text-xs font-semibold uppercase tracking-wider text-[var(--text-primary)] whitespace-nowrap"
                                  >
                                    {header}
                                  </th>
                                ))}
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-[var(--border-subtle)]">
                              {section.specTable.rows.map((row, rIdx) => (
                                <tr
                                  key={`${section.heading}-row-${rIdx}`}
                                  className="hover:bg-[var(--bg-elevated)]/40 transition-colors"
                                >
                                  {row.map((cell, cIdx) => (
                                    <td
                                      key={`${section.heading}-cell-${rIdx}-${cIdx}`}
                                      className={`px-4 py-3 text-xs sm:text-sm leading-relaxed align-top ${
                                        cIdx === 0
                                          ? 'font-semibold text-[var(--text-primary)]'
                                          : 'text-[var(--text-secondary)]'
                                      }`}
                                    >
                                      {cell}
                                    </td>
                                  ))}
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      )}

                      {section.bulletPoints && section.bulletPoints.length > 0 && (
                        <ul className="space-y-2.5 pl-1">
                          {section.bulletPoints.map((pt, bIdx) => (
                            <li
                              key={pt}
                              className="flex items-start gap-3 text-[15px] text-[var(--text-secondary)] leading-7"
                            >
                              <span className="w-1.5 h-1.5 rounded-full bg-[var(--accent-cyan)] mt-3 shrink-0" />
                              <span>{renderKaraoke(`s${sIdx}-bp-${bIdx}`, pt, true)}</span>
                            </li>
                          ))}
                        </ul>
                      )}

                      {section.inlineVisual && (
                        <div className="pt-1">
                          <InlineSectionVisual kind={section.inlineVisual} />
                        </div>
                      )}

                      {section.audioDemo && (
                        <div className="no-print pt-1">
                          <InlineAudioClip demoId={section.audioDemo} />
                        </div>
                      )}

                      <div className="space-y-3">
                        {section.sq5Tip && (
                          <div className="rounded-r-lg border-l-2 border-l-[var(--accent-cyan)] bg-[var(--accent-cyan)]/[0.04] px-4 py-3 flex items-start gap-2.5">
                            <Sparkles className="w-4 h-4 text-[var(--accent-cyan)] shrink-0 mt-0.5" />
                            <div className="text-sm leading-relaxed space-y-0.5">
                              <div className="text-[11px] font-mono font-semibold uppercase tracking-wider text-[var(--accent-cyan)]">
                                SQ-5 Console Tip
                              </div>
                              <p className="text-[var(--text-primary)]">
                                {renderKaraoke(`s${sIdx}-sq5Tip`, section.sq5Tip)}
                              </p>
                            </div>
                          </div>
                        )}

                        {section.sundayNote && (
                          <div className="rounded-r-lg border-l-2 border-l-[var(--accent-emerald)] bg-[var(--accent-emerald)]/[0.04] px-4 py-3 flex items-start gap-2.5">
                            <Lightbulb className="w-4 h-4 text-[var(--accent-emerald)] shrink-0 mt-0.5" />
                            <div className="text-sm leading-relaxed space-y-0.5">
                              <div className="text-[11px] font-mono font-semibold uppercase tracking-wider text-[var(--accent-emerald)]">
                                Sunday Practice Note
                              </div>
                              <p className="text-[var(--text-primary)]">
                                {renderKaraoke(`s${sIdx}-sundayNote`, section.sundayNote)}
                              </p>
                            </div>
                          </div>
                        )}

                        {section.commonMistake && (
                          <div className="rounded-r-lg border-l-2 border-l-[var(--accent-amber)] bg-[var(--accent-amber)]/[0.04] px-4 py-3 flex items-start gap-2.5">
                            <AlertCircle className="w-4 h-4 text-[var(--accent-amber)] shrink-0 mt-0.5" />
                            <div className="text-sm leading-relaxed space-y-0.5">
                              <div className="text-[11px] font-mono font-semibold uppercase tracking-wider text-[var(--accent-amber)]">
                                Common Mistake to Avoid
                              </div>
                              <p className="text-[var(--text-primary)]">
                                {renderKaraoke(`s${sIdx}-commonMistake`, section.commonMistake)}
                              </p>
                            </div>
                          </div>
                        )}
                      </div>
                    </article>
                  );
                })}

              {activeLesson.relatedMissionId && (
                <section className="no-print panel-card rounded-2xl p-6 border-[var(--accent-cyan)]/40 bg-gradient-to-br from-[var(--bg-surface)] to-[var(--bg-elevated)] flex flex-col sm:flex-row sm:items-center justify-between gap-5">
                  <div className="space-y-1.5">
                    <div className="inline-flex items-center gap-2 text-[11px] font-mono font-bold uppercase tracking-wider text-[var(--accent-cyan)]">
                      <Sliders className="w-3.5 h-3.5" />
                      <span>Hands-On Simulator Lab</span>
                      {relatedMission && (
                        <span className="px-2 py-0.5 rounded bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-[var(--text-secondary)]">
                          {relatedMission.difficulty} · {relatedMission.steps.length} Steps
                        </span>
                      )}
                      {progress.completedMissions.includes(activeLesson.relatedMissionId) && (
                        <span className="inline-flex items-center gap-1 text-[var(--accent-emerald)]">
                          <CheckCircle2 className="w-3.5 h-3.5" /> Lab Done
                        </span>
                      )}
                    </div>
                    <h3 className="text-lg font-bold text-[var(--text-primary)]">
                      {relatedMission ? relatedMission.title : 'Apply This Lesson on the Console'}
                    </h3>
                    <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
                      {relatedMission
                        ? relatedMission.brief
                        : 'Jump directly into the interactive SQ-5 Simulator with this lesson’s lab pre-loaded.'}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      onLaunchMission(activeLesson.relatedMissionId!, {
                        id: activeLesson.id,
                        title: activeLesson.title,
                        track: activeLesson.track,
                      })
                    }
                    className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl text-sm font-semibold bg-[var(--accent-cyan)] text-slate-950 hover:brightness-110 transition-all shrink-0 shadow-sm"
                  >
                    <span>Practice This on the SQ-5 Simulator</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </section>
              )}

              <div className="no-print pt-6 border-t border-[var(--border-subtle)] flex flex-col gap-3">
                <div className="flex flex-wrap items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => toggleLessonComplete(activeLesson.id)}
                    className={`inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold border transition-colors shrink-0 ${
                      isCompleted
                        ? 'badge-emerald hover:brightness-105'
                        : 'bg-[var(--bg-elevated)] border-[var(--border-subtle)] text-[var(--text-primary)] hover:border-[var(--accent-cyan)]/60'
                    }`}
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    <span>{isCompleted ? 'Lesson Completed' : 'Mark Lesson Complete'}</span>
                  </button>
                  {hasQuizTab && (
                    <button
                      type="button"
                      onClick={() => setActiveTab('quiz')}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl text-xs font-semibold text-[var(--text-secondary)] hover:text-[var(--accent-cyan)] transition-colors"
                    >
                      <span>Optional Quiz</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>

                <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2.5">
                  {prevLesson ? (
                    <button
                      type="button"
                      onClick={() => selectLesson(prevLesson.id)}
                      className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl panel-card hover:border-[var(--accent-cyan)]/60 text-xs font-semibold text-[var(--text-primary)] min-w-0 sm:max-w-[48%]"
                    >
                      <ArrowLeft className="w-3.5 h-3.5 shrink-0" />
                      <span className="truncate">{prevLesson.shortTitle ?? prevLesson.title}</span>
                    </button>
                  ) : (
                    <div />
                  )}

                  {nextLesson && (
                    <button
                      type="button"
                      onClick={() => selectLesson(nextLesson.id)}
                      className="inline-flex items-center justify-end gap-2 px-4 py-2.5 rounded-xl badge-cyan hover:brightness-110 text-xs font-semibold min-w-0 sm:max-w-[48%]"
                    >
                      <span className="truncate">Next: {nextLesson.shortTitle ?? nextLesson.title}</span>
                      <ArrowRight className="w-3.5 h-3.5 shrink-0" />
                    </button>
                  )}
                </div>
              </div>
                    </div>

                    {hasVisualTab && activeLesson.diagram && (
                      <div
                        id="panel-visual"
                        role="tabpanel"
                        aria-labelledby="tab-visual"
                        className={effectiveTab === 'visual' ? 'space-y-3' : 'hidden print:block space-y-3'}
                      >
                        {activeLesson.diagramTip && (
                          <p className="no-print flex items-center gap-1.5 text-xs text-[var(--text-muted)] px-1">
                            <MousePointerClick className="w-3.5 h-3.5 text-[var(--accent-amber)] shrink-0" />
                            <span>{activeLesson.diagramTip}</span>
                          </p>
                        )}
                        <InteractiveDiagrams kind={activeLesson.diagram} />
                      </div>
                    )}

                    {hasQuizTab && (
                      <div
                        id="panel-quiz"
                        role="tabpanel"
                        aria-labelledby="tab-quiz"
                        className={effectiveTab === 'quiz' ? 'space-y-6' : 'hidden print:block space-y-6'}
                      >
                  {activeLesson.learningObjectives.length > 0 && (
                    <details className="no-print rounded-2xl border border-[var(--emerald-border)] bg-[var(--emerald-bg)]/35 group">
                      <summary className="cursor-pointer select-none list-none px-5 py-3.5 flex flex-wrap items-center justify-between gap-2">
                        <div className="space-y-0.5">
                          <div className="text-[11px] font-mono font-bold uppercase tracking-wider text-[var(--emerald-text)]">
                            Optional Self-Check
                          </div>
                          <span className="text-sm font-semibold text-[var(--text-primary)]">
                            Can you explain this in one sentence? (Optional warm-up)
                          </span>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          <span className="px-2.5 py-1 rounded-full text-[11px] font-mono font-semibold bg-[var(--bg-surface)] border border-[var(--emerald-border)] text-[var(--emerald-text)]">
                            {checkedObjectives.length === activeLesson.learningObjectives.length
                              ? 'Ready if you want the quiz'
                              : `${checkedObjectives.length}/${activeLesson.learningObjectives.length} checked`}
                          </span>
                          <ChevronDown className="w-4 h-4 text-[var(--text-muted)] transition-transform group-open:rotate-180" />
                        </div>
                      </summary>

                      <ul className="px-5 pb-5 pt-2 space-y-2 border-t border-[var(--emerald-border)]/60">
                        {activeLesson.learningObjectives.map((obj, idx) => {
                          const checked = checkedObjectives.includes(idx);
                          return (
                            <li key={obj}>
                              <button
                                type="button"
                                role="checkbox"
                                aria-checked={checked}
                                onClick={() => toggleObjectiveCheck(idx)}
                                className={`w-full text-left flex items-start gap-2.5 px-3 py-2 rounded-lg border text-xs sm:text-sm transition-colors ${
                                  checked
                                    ? 'bg-[var(--bg-surface)] border-[var(--accent-emerald)] text-[var(--text-primary)]'
                                    : 'bg-[var(--bg-surface)]/70 border-[var(--emerald-border)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                                }`}
                              >
                                <span
                                  className={`w-4 h-4 rounded-sm border flex items-center justify-center shrink-0 mt-0.5 ${
                                    checked
                                      ? 'bg-[var(--accent-emerald)] border-[var(--accent-emerald)] text-slate-950'
                                      : 'border-[var(--emerald-border)] bg-transparent'
                                  }`}
                                >
                                  {checked && <Check className="w-3 h-3" />}
                                </span>
                                <span className={checked ? 'line-through opacity-80' : ''}>{obj}</span>
                              </button>
                            </li>
                          );
                        })}
                      </ul>
                    </details>
                  )}

                  <section className="panel-card rounded-2xl p-6 space-y-6">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <h2 className="text-lg font-semibold text-[var(--text-primary)] flex flex-wrap items-center gap-2">
                          <HelpCircle className="w-5 h-5 text-[var(--accent-cyan)]" />
                          <span>
                            {retryMissedIds && retryMissedIds.length > 0
                              ? `Retrying Missed Questions (${displayedQuestions.length})`
                              : 'Knowledge Check'}
                          </span>
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-semibold uppercase tracking-wider badge-slate">
                            Optional
                          </span>
                        </h2>
                        <p className="text-sm text-[var(--text-secondary)] mt-0.5">
                          Completely optional — skip ahead anytime, or score 70%+ to auto-mark this
                          lesson complete.
                        </p>
                      </div>
                      <div className="flex flex-wrap items-center gap-2">
                        {savedMissedIds.length > 0 && !retryMissedIds && (
                          <button
                            type="button"
                            onClick={handleStartRetryMissed}
                            className="no-print inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold badge-rose hover:brightness-110 transition-all"
                          >
                            <RotateCcw className="w-3.5 h-3.5" />
                            <span>Retry Missed Questions ({savedMissedIds.length})</span>
                          </button>
                        )}
                        {quizSubmitted && (
                          <div className="px-3.5 py-1.5 rounded-full text-xs font-mono font-bold badge-cyan">
                            Score: {currentSessionScore} / {displayedQuestions.length}
                          </div>
                        )}
                      </div>
                    </div>

                  <div className="space-y-4">
                    {displayedQuestions.map((q, qIdx) => {
                      const chosen = selectedAnswers[q.id];
                      return (
                        <div
                          key={q.id}
                          className="console-elevated rounded-xl p-4 sm:p-5 space-y-3.5"
                        >
                          <div
                            id={`quiz-prompt-${q.id}`}
                            className="text-sm font-semibold text-[var(--text-primary)] leading-snug"
                          >
                            {qIdx + 1}. {q.prompt}
                          </div>

                          <div
                            role="radiogroup"
                            aria-labelledby={`quiz-prompt-${q.id}`}
                            className="space-y-2"
                          >
                            {q.options.map((opt, optIdx) => {
                              const isSelected = chosen === optIdx;
                              const isCorrect = optIdx === q.correctIndex;
                              let style =
                                'bg-[var(--bg-surface)] border-[var(--border-subtle)] text-[var(--text-secondary)] hover:border-[var(--accent-cyan)]/60 hover:text-[var(--text-primary)]';

                              if (quizSubmitted) {
                                if (isCorrect) {
                                  style = 'callout-emerald font-semibold';
                                } else if (isSelected && !isCorrect) {
                                  style = 'callout-rose';
                                }
                              } else if (isSelected) {
                                style =
                                  'bg-[var(--accent-cyan)]/14 border-[var(--accent-cyan)] text-[var(--text-primary)] font-semibold';
                              }

                              return (
                                <button
                                  key={`${q.id}-opt-${optIdx}`}
                                  type="button"
                                  role="radio"
                                  aria-checked={isSelected}
                                  disabled={quizSubmitted}
                                  onClick={() =>
                                    setSelectedAnswers((prev) => ({ ...prev, [q.id]: optIdx }))
                                  }
                                  className={`w-full text-left px-4 py-3 rounded-lg border text-sm transition-all flex items-start gap-3 ${style}`}
                                >
                                  <span className="font-mono text-xs opacity-70 mt-0.5 shrink-0">
                                    {String.fromCharCode(65 + optIdx)}.
                                  </span>
                                  <span>{opt}</span>
                                </button>
                              );
                            })}
                          </div>

                          {quizSubmitted && (
                            <div className="text-xs sm:text-sm px-3.5 py-2.5 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-[var(--text-secondary)] leading-relaxed">
                              <span className="font-semibold text-[var(--accent-cyan)] mr-1.5">
                                Explanation:
                              </span>
                              {q.explanation}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>

                  <div className="no-print flex flex-wrap items-center gap-3">
                    {!quizSubmitted ? (
                      <>
                        <button
                          type="button"
                          disabled={answeredCount < displayedQuestions.length}
                          onClick={handleSubmitQuiz}
                          className="px-5 py-2.5 rounded-xl text-sm font-semibold bg-[var(--accent-cyan)] text-slate-950 disabled:opacity-40 disabled:cursor-not-allowed hover:brightness-110 transition-all"
                        >
                          Check Answers ({answeredCount}/{displayedQuestions.length})
                        </button>
                        {retryMissedIds && (
                          <button
                            type="button"
                            onClick={handleResetFullQuiz}
                            className="px-4 py-2.5 rounded-xl text-sm font-semibold console-elevated text-[var(--text-primary)] hover:border-[var(--accent-cyan)]/60 transition-colors"
                          >
                            Show Full Quiz
                          </button>
                        )}
                        {nextLesson ? (
                          <button
                            type="button"
                            onClick={() => selectLesson(nextLesson.id)}
                            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-sm font-semibold console-elevated text-[var(--text-primary)] hover:border-[var(--accent-cyan)]/60 transition-colors"
                          >
                            <span>Skip Quiz → Next Lesson</span>
                          </button>
                        ) : (
                          <span className="text-xs text-[var(--text-muted)]">
                            Continue freely without submitting
                          </span>
                        )}
                      </>
                    ) : (
                      <>
                        <button
                          type="button"
                          onClick={handleResetFullQuiz}
                          className="px-4 py-2.5 rounded-xl text-sm font-semibold console-elevated text-[var(--text-primary)] hover:border-[var(--accent-cyan)]/60 transition-colors"
                        >
                          Retake Full Quiz
                        </button>
                        {savedMissedIds.length > 0 && (
                          <button
                            type="button"
                            onClick={handleStartRetryMissed}
                            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-sm font-semibold badge-rose hover:brightness-110 transition-all"
                          >
                            <RotateCcw className="w-4 h-4" />
                            <span>Retry Missed Questions ({savedMissedIds.length})</span>
                          </button>
                        )}
                      </>
                    )}
                  </div>
                </section>
                      </div>
                    )}

                    <div
                      id="panel-overview"
                      role="tabpanel"
                      aria-labelledby="tab-overview"
                      className={effectiveTab === 'overview' ? 'space-y-6' : 'hidden print:block space-y-6'}
                    >
                      {activeLesson.summaryCard && (
                        <section className="panel-card rounded-2xl p-5 sm:p-6 space-y-3">
                          <div className="flex items-center gap-2 text-xs font-mono font-semibold uppercase tracking-wider text-[var(--accent-cyan)]">
                            <Sparkles className="w-4 h-4 shrink-0" />
                            <span>5-Minute Quick Card</span>
                          </div>
                          <h2 className="text-base font-semibold text-[var(--text-primary)]">
                            {activeLesson.summaryCard.title}
                          </h2>
                          <ul className="space-y-2 text-sm text-[var(--text-secondary)] leading-relaxed">
                            {activeLesson.summaryCard.points.map((point) => (
                              <li key={point} className="flex items-start gap-2.5">
                                <span className="w-1.5 h-1.5 rounded-full bg-[var(--accent-cyan)] mt-2 shrink-0" />
                                <span>{point}</span>
                              </li>
                            ))}
                          </ul>
                        </section>
                      )}

                      {activeLesson.learningObjectives.length > 0 && (
                        <section className="panel-card rounded-2xl p-5 sm:p-6 space-y-3">
                          <div className="flex items-center gap-2 text-xs font-mono font-semibold uppercase tracking-wider text-[var(--accent-emerald)]">
                            <Target className="w-4 h-4 shrink-0" />
                            <span>What You&apos;ll Master ({activeLesson.learningObjectives.length})</span>
                          </div>
                          <ul className="space-y-2.5">
                            {activeLesson.learningObjectives.map((obj) => (
                              <li
                                key={obj}
                                className="flex items-start gap-2.5 text-sm text-[var(--text-primary)] leading-relaxed"
                              >
                                <span className="w-4 h-4 rounded-full badge-emerald flex items-center justify-center shrink-0 mt-1">
                                  <Check className="w-2.5 h-2.5" />
                                </span>
                                <span>{obj}</span>
                              </li>
                            ))}
                          </ul>
                        </section>
                      )}

                      <div className="no-print flex flex-wrap items-center gap-3 pt-1">
                        <button
                          type="button"
                          onClick={() => window.print()}
                          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold panel-card hover:border-[var(--accent-cyan)]/60 text-[var(--text-primary)] transition-colors"
                        >
                          <Printer className="w-4 h-4 text-[var(--accent-cyan)]" />
                          <span>Print Lesson Sheet</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setActiveTab('lesson')}
                          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold badge-cyan hover:brightness-110 transition-all"
                        >
                          <span>Start Reading Lesson</span>
                          <ArrowRight className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </>
                );
              })()}
            </>
          ) : (
            <div className="panel-card rounded-2xl p-10 text-center space-y-3">
              <BookOpen className="w-8 h-8 text-[var(--text-muted)] mx-auto" />
              <p className="text-sm text-[var(--text-secondary)]">
                Select a lesson from the Course Outline to start learning.
              </p>
            </div>
          )}
        </div>
      </div>

      {activePopover && (
        <div
          className="no-print fixed z-50 w-[min(340px,calc(100vw-24px))] panel-card rounded-xl p-4 shadow-2xl border border-[var(--accent-cyan)]/50 space-y-2"
          style={{ top: activePopover.top, left: activePopover.left }}
          role="dialog"
          aria-label={`Definition of ${activePopover.def.term}`}
          onClick={(e) => e.stopPropagation()}
        >
          <div className="flex items-start justify-between gap-2">
            <div>
              <div className="text-sm font-bold text-[var(--text-primary)]">
                {activePopover.def.term}
              </div>
              <span className="inline-block mt-0.5 px-1.5 py-0.5 rounded text-[10px] font-mono badge-cyan">
                {activePopover.def.category}
              </span>
            </div>
            <button
              type="button"
              onClick={() => setActivePopover(null)}
              className="p-1 rounded-md text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-elevated)]"
              aria-label="Close definition popover"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
            {activePopover.def.plainEnglish}
          </p>
          <div className="rounded-lg p-2.5 callout-emerald text-[11px] leading-relaxed">
            <strong className="mr-1">On Sunday:</strong>
            {activePopover.def.sundayExample}
          </div>
        </div>
      )}

      {contextMenu && (
        <div
          className="no-print fixed z-[60] w-[min(240px,calc(100vw-24px))] panel-card rounded-xl p-1.5 shadow-2xl border border-[var(--accent-cyan)]/45 space-y-0.5"
          style={{ top: contextMenu.top, left: contextMenu.left }}
          role="menu"
          aria-label="Lesson audio context menu"
          onClick={(e) => e.stopPropagation()}
          onContextMenu={(e) => e.preventDefault()}
        >
          <button
            type="button"
            role="menuitem"
            onClick={() => {
              const startSec = contextMenu.startSec;
              setContextMenu(null);
              if (activeLesson && useNeuralAudioRef.current) {
                audioDemoPlayer.stop();
                playNeuralAudio(activeLesson.id, startSec);
              }
            }}
            className="w-full px-3 py-2 rounded-lg text-xs font-semibold text-[var(--text-primary)] hover:bg-[var(--bg-elevated)] flex items-center justify-between gap-2 transition-colors"
          >
            <span className="inline-flex items-center gap-2 min-w-0">
              <Play className="w-3.5 h-3.5 text-[var(--accent-cyan)] shrink-0" />
              <span className="truncate">Play audio from here</span>
            </span>
            <span className="font-mono text-[11px] text-[var(--text-muted)] shrink-0">
              {formatAudioTime(contextMenu.startSec)}
            </span>
          </button>

          <button
            type="button"
            role="menuitem"
            onClick={() => {
              const textToCopy =
                contextMenu.selectedText.length > 0
                  ? contextMenu.selectedText
                  : contextMenu.blockText;
              setContextMenu(null);
              navigator.clipboard?.writeText(textToCopy).catch(() => {
                // Ignore clipboard permission errors in restricted contexts.
              });
            }}
            className="w-full px-3 py-2 rounded-lg text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-elevated)] flex items-center gap-2 transition-colors"
          >
            <Copy className="w-3.5 h-3.5 text-[var(--text-muted)] shrink-0" />
            <span>{contextMenu.selectedText.length > 0 ? 'Copy selection' : 'Copy text'}</span>
          </button>
        </div>
      )}
    </div>
  );
}
