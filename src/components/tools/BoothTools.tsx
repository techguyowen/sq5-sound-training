import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import {
  ArrowLeft,
  CheckCircle2,
  CheckSquare,
  ChevronDown,
  Clock,
  Headphones,
  Lightbulb,
  MessageSquare,
  Plus,
  Printer,
  RotateCcw,
  Search,
  Square,
  Trash2,
  UserCheck,
  Wrench,
  X,
} from 'lucide-react';
import type {
  ChecklistCategory,
  GlossaryCategory,
  MentorHuddleCard,
  MicGuideCategory,
  PatchSheetRow,
  SQ5InputSource,
} from '../../types/domain';
import { useProgress } from '../../state/ProgressContext';
import { exportProgressJson } from '../../state/storage';
import {
  CHECKLIST_ITEMS,
  FREQUENCY_CHEAT_SHEET,
  GLOSSARY_ENTRIES,
  MENTOR_HUDDLE_CARDS,
  MIC_GUIDE_ENTRIES,
  SITUATIONAL_FLASHCARDS,
  SQ5_QUICK_REF,
  TRANSLATOR_ENTRIES,
} from '../../data/boothTools';
import { AudioEarLab } from '../curriculum/AudioEarLab';

export type BoothTab =
  | 'glossary'
  | 'translator'
  | 'flashcards'
  | 'ear-lab'
  | 'checklists'
  | 'mic-guide'
  | 'pocket-card'
  | 'cheat-sheet'
  | 'patch-sheet'
  | 'mentor-huddles';

export interface BoothToolsProps {
  initialTab?: BoothTab;
  initialSearch?: string;
  onTabChange?: (tab: BoothTab) => void;
}

interface FlashcardItem {
  id: string;
  deck: 'glossary' | 'frequencies' | 'situations';
  tag: string;
  front: string;
  frontSub: string;
  back: string;
  example: string;
}

type FlashcardDeckFilter = 'all' | 'glossary' | 'frequencies' | 'situations';

const PRIMARY_SUNDAY_TOOLS: { id: BoothTab; label: string }[] = [
  { id: 'checklists', label: 'Checklist' },
  { id: 'pocket-card', label: 'Pocket Card' },
  { id: 'glossary', label: 'Glossary' },
];

const PRACTICE_LINKS: { id: BoothTab; label: string }[] = [
  { id: 'ear-lab', label: 'Audio Lab' },
  { id: 'flashcards', label: 'Flashcards' },
];

const LEADER_LINKS: { id: BoothTab; label: string }[] = [
  { id: 'mic-guide', label: 'Mic & EQ Guide' },
  { id: 'cheat-sheet', label: 'Frequency Table' },
  { id: 'patch-sheet', label: 'Patch Sheet' },
  { id: 'mentor-huddles', label: 'Huddles' },
  { id: 'translator', label: 'Translator' },
];

const SAFETY_DETAIL_PATTERN =
  /\+48v|\bphantom\b|\bamps?\b|\bpower\w*|\bground\w*|\bmute\w*|\bpop\w*|\bfeedback\b|\bdamage\w*|\bclip\w*|\bunplug\w*|\bshut ?down\b|\bspeakers?\b|\bears?\b|\bstatic\b|\besd\b|\bprotect\w*/i;

function isSafetyChecklistDetail(detail: string): boolean {
  return SAFETY_DETAIL_PATTERN.test(detail);
}

function getGlossaryCategoryBadgeClass(category: GlossaryCategory): string {
  switch (category) {
    case 'SQ-5 Buttons & Screen':
      return 'badge-cyan';
    case 'Audio Basics':
      return 'badge-emerald';
    case 'Cables & Stage':
      return 'badge-amber';
    case 'Mixing & Routing':
      return 'badge-violet';
  }
}

const CHECKLIST_CATEGORIES: ChecklistCategory[] = [
  'Power & SLink',
  'Wireless & Mics',
  'IEMs & SQ4You',
  'Livestream Check',
  'Post-Service',
];

const MIC_CATEGORIES: (MicGuideCategory | 'All')[] = [
  'All',
  'Speaking',
  'Vocals',
  'Drums',
  'Instruments',
  'Playback',
];

const HUDDLE_AUDIENCES: ('All' | MentorHuddleCard['audience'])[] = [
  'All',
  'New Volunteer',
  'Transitioning Tech',
  'Team Tabletop',
];

const VOLUNTEER_SIGNOFF_SKILLS = [
  'Safe power-up ("Amps Last On") & safe shutdown ("Amps First Off, Home > Shut Down")',
  'Locate LR vs. Aux Mix Select keys and return to LR immediately after monitor adjustments',
  'Mute, Unmute, SEL & safe PAFL headphone check without changing room sound',
  'Adjust Preamp Gain into yellow 0 dB headroom without clipping red PK LED',
  'Turn on HPF and trim low-mid mud on a boxy speaking microphone',
  'Check wireless battery status, RF/AF bars & locate backup handheld mic on Ch 2',
  'Run MG 1 (Band Mute / SK2) cleanly for the Worship → Sermon transition',
  'Confirm SQ-Drive USB recording & Aux 3 (Livestream) feed before doors open',
];

const GLOSSARY_CARDS: FlashcardItem[] = GLOSSARY_ENTRIES.map((g) => ({
  id: `card-${g.id}`,
  deck: 'glossary',
  tag: g.category,
  front: g.term,
  frontSub: g.shortLabel ?? 'Glossary Term',
  back: g.plainEnglish,
  example: g.sundayExample,
}));

const FREQUENCY_CARDS: FlashcardItem[] = FREQUENCY_CHEAT_SHEET.map((f, idx) => ({
  id: `card-freq-${idx}`,
  deck: 'frequencies',
  tag: 'Frequency Band',
  front: f.range,
  frontSub: 'What band, character & fix?',
  back: `${f.name}: ${f.character} Problem sign: ${f.problemSign}`,
  example: `Fix: ${f.fix}`,
}));

const SITUATIONAL_CARDS: FlashcardItem[] = SITUATIONAL_FLASHCARDS.map((s) => ({
  id: `card-${s.id}`,
  deck: 'situations',
  tag: s.tag,
  front: s.prompt,
  frontSub: 'Sunday Situation · What do you do?',
  back: s.answer,
  example: `SQ-5 Habit: ${s.sq5Habit}`,
}));

const FLASHCARD_DECK: FlashcardItem[] = [
  ...GLOSSARY_CARDS,
  ...FREQUENCY_CARDS,
  ...SITUATIONAL_CARDS,
];

const SUNDAY_POCKET_HABITS = [
  'Amps Last On, Amps First Off — always finish Home > Shut Down before pulling power.',
  'Mix Select returns to White/Cyan LR immediately after every Aux or FX send move.',
  'Mute the channel before toggling +48V Phantom Power (wait 2 seconds to settle).',
  'Set Preamp Gain once into yellow 0 dB (= -18 dBFS); mix live with faders.',
  'Clear any lit amber PAFL button so headphones and main meter return to Main LR.',
  'Check Sunday Live I/O patch (LOC/SLK, not USB VSC) & wireless batteries >= 75%.',
];

const SQ5_COLOR_DECODER: { label: string; meaning: string; badgeClass: string }[] = [
  { label: 'Red MUTE', meaning: 'Solid = local; short flash = MG/DCA; long flash = both', badgeClass: 'badge-rose' },
  { label: 'Green SEL', meaning: 'Opens channel on screen (zero room change)', badgeClass: 'badge-emerald' },
  { label: 'Amber PAFL', meaning: 'Private headphone solo & 12-LED meter', badgeClass: 'badge-amber' },
  { label: 'Blue Aux', meaning: 'Faders edit IEM / Livestream send (NOT room!)', badgeClass: 'badge-cyan' },
  { label: 'Magenta Group', meaning: 'Faders route/trim Audio Group bus', badgeClass: 'badge-violet' },
  { label: 'White/Cyan LR', meaning: 'Safe home base — faders control sanctuary', badgeClass: 'badge-slate' },
];

const POCKET_SHORTCUTS = [
  { key: 'LR → Assign → SEL', desc: 'Toggle channel assignment into Main LR or selected bus' },
  { key: 'SK2 (Rhythm / MG 1)', desc: 'Mutes guitars & bass — keeps Keys (ch6) live for prayer' },
  { key: 'SK7 (Next Scene)', desc: 'Sim/Companion cycles 1 → 2 → 3 → 1 (native SQ-5 can’t skip Sc 4; park VSC at 99+)' },
  { key: 'Reset + Tap / Fader', desc: 'Reset param; hold Reset + fader UP = 0 dB, DOWN = -∞' },
  { key: 'Home > Shut Down', desc: 'Deselect active screen key to reach Home, then shut down' },
];

export function BoothTools({
  initialTab = 'glossary',
  initialSearch = '',
  onTabChange,
}: BoothToolsProps) {
  const {
    progress,
    toggleChecklistItem,
    resetChecklist,
    updatePatchRow,
    resetPatchSheet,
    reviewFlashcard,
    importProgress,
  } = useProgress();

  const [activeTab, setActiveTab] = useState<BoothTab>(initialTab);
  const [showLanding, setShowLanding] = useState<boolean>(
    () => !initialSearch && initialTab === 'glossary',
  );
  const lastSentTabRef = useRef<BoothTab>(initialTab);
  const [glossarySearch, setGlossarySearch] = useState(
    initialTab === 'glossary' ? initialSearch : '',
  );
  const [selectedGlossaryId, setSelectedGlossaryId] = useState<string | null>(() => {
    if (initialTab !== 'glossary' || !initialSearch.trim()) return null;
    const q = initialSearch.trim().toLowerCase();
    const matches = GLOSSARY_ENTRIES.filter(
      (entry) =>
        entry.term.toLowerCase().includes(q) ||
        (entry.shortLabel?.toLowerCase().includes(q) ?? false) ||
        entry.category.toLowerCase().includes(q) ||
        entry.plainEnglish.toLowerCase().includes(q) ||
        entry.sundayExample.toLowerCase().includes(q),
    );
    return matches.length === 1 ? matches[0].id : null;
  });
  const [translatorSearch, setTranslatorSearch] = useState(
    initialTab === 'translator' ? initialSearch : '',
  );
  const [micSearch, setMicSearch] = useState(initialTab === 'mic-guide' ? initialSearch : '');
  const [micCategory, setMicCategory] = useState<MicGuideCategory | 'All'>('All');
  const [expandedMicId, setExpandedMicId] = useState<string | null>(null);
  const [expandedFreqRange, setExpandedFreqRange] = useState<string | null>(null);
  const [huddleAudience, setHuddleAudience] = useState<'All' | MentorHuddleCard['audience']>('All');
  const [expandedHuddleId, setExpandedHuddleId] = useState<string | null>(null);
  const [printingHuddleId, setPrintingHuddleId] = useState<string | null>(null);
  const [printingPocketCard, setPrintingPocketCard] = useState(false);
  const [showFullQuickRef, setShowFullQuickRef] = useState(false);
  const [showOtherBoards, setShowOtherBoards] = useState(false);
  const [showSignOffCard, setShowSignOffCard] = useState(false);

  const [deckFilter, setDeckFilter] = useState<FlashcardDeckFilter>('all');
  const [cardMode, setCardMode] = useState<'due' | 'all'>('due');
  const [cardIndex, setCardIndex] = useState(0);
  const [cardFlipped, setCardFlipped] = useState(false);

  const [socketDrafts, setSocketDrafts] = useState<Record<number, string>>({});

  useEffect(() => {
    const trimmed = initialSearch.trim();
    const tabChangedExternally = initialTab !== lastSentTabRef.current;

    if (trimmed) {
      lastSentTabRef.current = initialTab;
      setActiveTab(initialTab);
      setShowLanding(false);
      if (initialTab === 'glossary') {
        setGlossarySearch(initialSearch);
        const q = trimmed.toLowerCase();
        const matches = GLOSSARY_ENTRIES.filter(
          (entry) =>
            entry.term.toLowerCase().includes(q) ||
            (entry.shortLabel?.toLowerCase().includes(q) ?? false) ||
            entry.category.toLowerCase().includes(q) ||
            entry.plainEnglish.toLowerCase().includes(q) ||
            entry.sundayExample.toLowerCase().includes(q),
        );
        setSelectedGlossaryId(matches.length === 1 ? matches[0].id : null);
      } else if (initialTab === 'translator') {
        setTranslatorSearch(initialSearch);
      } else if (initialTab === 'mic-guide') {
        setMicSearch(initialSearch);
        setMicCategory('All');
      }
      return;
    }

    if (tabChangedExternally) {
      lastSentTabRef.current = initialTab;
      setActiveTab(initialTab);
      setShowLanding(false);
    }
  }, [initialTab, initialSearch]);

  const openTool = (tab: BoothTab) => {
    lastSentTabRef.current = tab;
    setActiveTab(tab);
    setShowLanding(false);
    onTabChange?.(tab);
  };

  useEffect(() => {
    const clearPrintTarget = () => {
      setPrintingHuddleId(null);
      setPrintingPocketCard(false);
    };
    window.addEventListener('afterprint', clearPrintTarget);
    return () => window.removeEventListener('afterprint', clearPrintTarget);
  }, []);

  const handlePrintPocketCard = () => {
    flushSync(() => setPrintingPocketCard(true));
    window.print();
  };

  const handlePrintFullPocketRef = () => {
    flushSync(() => setPrintingPocketCard(false));
    window.print();
  };

  const handlePrintSingleHuddle = (cardId: string) => {
    flushSync(() => setPrintingHuddleId(cardId));
    window.print();
  };

  const handlePrintAllHuddles = () => {
    flushSync(() => setPrintingHuddleId(null));
    window.print();
  };

  const checkedCount = CHECKLIST_ITEMS.filter((item) => progress.checkedItems[item.id]).length;
  const checklistPct =
    CHECKLIST_ITEMS.length > 0 ? Math.round((checkedCount / CHECKLIST_ITEMS.length) * 100) : 0;

  const filteredGlossary = useMemo(() => {
    const q = glossarySearch.trim().toLowerCase();
    if (!q) return GLOSSARY_ENTRIES;
    return GLOSSARY_ENTRIES.filter(
      (entry) =>
        entry.term.toLowerCase().includes(q) ||
        (entry.shortLabel?.toLowerCase().includes(q) ?? false) ||
        entry.category.toLowerCase().includes(q) ||
        entry.plainEnglish.toLowerCase().includes(q) ||
        entry.sundayExample.toLowerCase().includes(q),
    );
  }, [glossarySearch]);

  const filteredTranslator = useMemo(() => {
    const q = translatorSearch.trim().toLowerCase();
    if (!q) return TRANSLATOR_ENTRIES;
    return TRANSLATOR_ENTRIES.filter((row) =>
      [
        row.concept,
        row.sq5Term,
        row.siImpactTerm,
        row.x32Term,
        row.quTerm,
        row.analogYamahaTerm,
        row.whyItMatters,
      ]
        .join(' ')
        .toLowerCase()
        .includes(q),
    );
  }, [translatorSearch]);

  const filteredMicGuide = useMemo(() => {
    const q = micSearch.trim().toLowerCase();
    return MIC_GUIDE_ENTRIES.filter((entry) => {
      if (micCategory !== 'All' && entry.category !== micCategory) return false;
      if (!q) return true;
      return (
        entry.source.toLowerCase().includes(q) ||
        entry.recommendedMic.toLowerCase().includes(q) ||
        entry.eqCuts.toLowerCase().includes(q) ||
        entry.eqBoosts.toLowerCase().includes(q) ||
        entry.sq5Tip.toLowerCase().includes(q)
      );
    });
  }, [micSearch, micCategory]);

  const filteredHuddles = useMemo(() => {
    if (huddleAudience === 'All') return MENTOR_HUDDLE_CARDS;
    return MENTOR_HUDDLE_CARDS.filter((card) => card.audience === huddleAudience);
  }, [huddleAudience]);

  const scopedDeck = useMemo(() => {
    if (deckFilter === 'all') return FLASHCARD_DECK;
    return FLASHCARD_DECK.filter((card) => card.deck === deckFilter);
  }, [deckFilter]);

  const dueCards = useMemo(() => {
    const now = Date.now();
    return scopedDeck.filter((card) => {
      const state = progress.flashcardBox[card.id];
      return !state || state.nextReviewAt <= now;
    });
  }, [scopedDeck, progress.flashcardBox]);

  const masteredCount = useMemo(
    () =>
      scopedDeck.filter((card) => (progress.flashcardBox[card.id]?.box ?? 1) >= 4).length,
    [scopedDeck, progress.flashcardBox],
  );

  const activeDeck = cardMode === 'due' ? dueCards : scopedDeck;
  const currentCard = activeDeck.length > 0 ? activeDeck[cardIndex % activeDeck.length] : null;
  const currentCardBox = currentCard ? (progress.flashcardBox[currentCard.id]?.box ?? 1) : 1;

  const handleGradeCard = useCallback(
    (knewIt: boolean) => {
      if (!currentCard) return;
      reviewFlashcard(currentCard.id, knewIt);
      setCardFlipped(false);
      if (cardMode === 'all' || !knewIt) {
        setCardIndex((prev) => (activeDeck.length > 0 ? (prev + 1) % activeDeck.length : 0));
      } else {
        setCardIndex((prev) => (activeDeck.length > 1 ? prev % (activeDeck.length - 1) : 0));
      }
    },
    [currentCard, reviewFlashcard, cardMode, activeDeck.length],
  );

  const selectedGlossaryEntry = useMemo(
    () =>
      selectedGlossaryId
        ? (GLOSSARY_ENTRIES.find((entry) => entry.id === selectedGlossaryId) ?? null)
        : null,
    [selectedGlossaryId],
  );

  useEffect(() => {
    if (showLanding || activeTab !== 'flashcards') return;
    const handleKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.tagName === 'SELECT')
      ) {
        return;
      }
      if (e.code === 'Space' && currentCard) {
        e.preventDefault();
        setCardFlipped((prev) => !prev);
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [showLanding, activeTab, currentCard]);

  const persistPatchSheet = (nextRows: PatchSheetRow[]) => {
    importProgress(exportProgressJson({ ...progress, patchSheet: nextRows }));
  };

  const handleAddPatchRow = () => {
    if (progress.patchSheet.length >= 48) return;
    const used = new Set(progress.patchSheet.map((r) => r.channel));
    const maxCh = progress.patchSheet.reduce((acc, r) => Math.max(acc, r.channel), 0);
    let nextCh = maxCh < 48 ? maxCh + 1 : 1;
    while (used.has(nextCh) && nextCh <= 48) nextCh += 1;
    if (used.has(nextCh)) {
      for (let i = 1; i <= 48; i += 1) {
        if (!used.has(i)) {
          nextCh = i;
          break;
        }
      }
    }
    const nextRows: PatchSheetRow[] = [
      ...progress.patchSheet,
      {
        channel: nextCh,
        label: `Input ${nextCh}`,
        source: 'SLink',
        socket: Math.min(48, nextCh),
        phantom48v: false,
        dca: '',
        notes: '',
      },
    ];
    persistPatchSheet(nextRows);
  };

  const handleDeletePatchRow = (channel: number) => {
    if (progress.patchSheet.length <= 1) return;
    const nextRows = progress.patchSheet.filter((r) => r.channel !== channel);
    setSocketDrafts((prev) => {
      const next = { ...prev };
      delete next[channel];
      return next;
    });
    persistPatchSheet(nextRows);
  };

  const commitSocketDraft = (channel: number, raw: string) => {
    const parsed = Number.parseInt(raw, 10);
    const clamped = Number.isFinite(parsed) ? Math.max(1, Math.min(48, parsed)) : 1;
    updatePatchRow(channel, { socket: clamped });
    setSocketDrafts((prev) => {
      const next = { ...prev };
      delete next[channel];
      return next;
    });
  };

  if (showLanding) {
    return (
      <div className="max-w-3xl mx-auto py-8 sm:py-14 space-y-10">
        <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-[var(--text-primary)]">
          Sunday
        </h1>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {PRIMARY_SUNDAY_TOOLS.map((tool) => (
            <button
              key={tool.id}
              type="button"
              onClick={() => openTool(tool.id)}
              className="w-full rounded-xl px-6 py-8 sm:py-10 text-center text-lg sm:text-xl font-semibold bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-[var(--text-primary)] hover:border-[var(--accent-cyan)] hover:bg-[var(--bg-elevated)] transition-colors cursor-pointer"
            >
              {tool.label}
            </button>
          ))}
        </div>

        <div className="space-y-3 text-base text-[var(--text-secondary)]">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
            <span className="font-medium text-[var(--text-primary)] mr-2">For practice</span>
            {PRACTICE_LINKS.map((link, idx) => (
              <span key={link.id} className="inline-flex items-center gap-2">
                {idx > 0 && (
                  <span className="text-[var(--text-muted)]" aria-hidden="true">
                    ·
                  </span>
                )}
                <button
                  type="button"
                  onClick={() => openTool(link.id)}
                  className="hover:text-[var(--accent-cyan)] underline-offset-4 hover:underline transition-colors cursor-pointer"
                >
                  {link.label}
                </button>
              </span>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
            <span className="font-medium text-[var(--text-primary)] mr-2">For leaders</span>
            {LEADER_LINKS.map((link, idx) => (
              <span key={link.id} className="inline-flex items-center gap-2">
                {idx > 0 && (
                  <span className="text-[var(--text-muted)]" aria-hidden="true">
                    ·
                  </span>
                )}
                <button
                  type="button"
                  onClick={() => openTool(link.id)}
                  className="hover:text-[var(--accent-cyan)] underline-offset-4 hover:underline transition-colors cursor-pointer"
                >
                  {link.label}
                </button>
              </span>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div className="no-print">
        <button
          type="button"
          onClick={() => setShowLanding(true)}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-[var(--text-secondary)] hover:text-[var(--accent-cyan)] transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>All Booth Tools</span>
        </button>
      </div>

      {activeTab === 'glossary' && (
        <section id="panel-glossary" aria-label="Glossary" className="space-y-4">
          <div className="panel-card rounded-xl p-4 sm:p-5 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-bold text-[var(--text-primary)]">Glossary</h2>
                <p className="text-sm text-[var(--text-secondary)] mt-0.5">
                  Search or pick a term to see its plain-English definition.
                </p>
              </div>

              <div className="no-print flex items-center gap-2.5 shrink-0">
                <span className="text-xs font-mono text-[var(--text-muted)]">
                  {filteredGlossary.length} of {GLOSSARY_ENTRIES.length} terms
                </span>
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold console-elevated hover:border-[var(--accent-cyan)]"
                >
                  <Printer className="w-3.5 h-3.5 text-[var(--accent-cyan)]" />
                  Print
                </button>
              </div>
            </div>

            <div className="no-print pt-2 border-t border-[var(--border-subtle)]">
              <div className="relative w-full sm:max-w-sm">
                <Search className="w-4 h-4 text-[var(--text-muted)] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={glossarySearch}
                  onChange={(e) => setGlossarySearch(e.target.value)}
                  placeholder="Search SEL, PAFL, Gain, XLR, Aux..."
                  aria-label="Search plain-english glossary"
                  className="w-full pl-9 pr-8 py-2 rounded-lg text-sm bg-[var(--bg-elevated)] border border-[var(--border-subtle)] text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:border-[var(--accent-cyan)]"
                />
                {glossarySearch && (
                  <button
                    type="button"
                    onClick={() => setGlossarySearch('')}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                    aria-label="Clear glossary search"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>
          </div>

          {selectedGlossaryEntry && (
            <article className="panel-card print-clean rounded-xl p-5 sm:p-6 space-y-4 border-[var(--accent-cyan)]/50">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-xl font-bold text-[var(--text-primary)] leading-snug">
                      {selectedGlossaryEntry.term}
                    </h3>
                    <span
                      className={`px-2.5 py-0.5 rounded-md text-[11px] font-mono font-semibold shrink-0 ${getGlossaryCategoryBadgeClass(
                        selectedGlossaryEntry.category,
                      )}`}
                    >
                      {selectedGlossaryEntry.category}
                    </span>
                  </div>
                  {selectedGlossaryEntry.shortLabel && (
                    <div className="text-xs font-mono text-[var(--text-muted)]">
                      {selectedGlossaryEntry.shortLabel}
                    </div>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => setSelectedGlossaryId(null)}
                  className="no-print inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold console-elevated text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--accent-cyan)] cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                  Clear
                </button>
              </div>

              <p className="text-base text-[var(--text-secondary)] leading-relaxed">
                {selectedGlossaryEntry.plainEnglish}
              </p>

              <div className="rounded-lg callout-emerald px-4 py-3 flex items-start gap-2.5 text-sm leading-relaxed">
                <Lightbulb className="w-4 h-4 shrink-0 mt-0.5" />
                <div className="text-[var(--text-primary)]">
                  <span className="font-bold text-[var(--emerald-text)] mr-1.5">On Sunday:</span>
                  <span>{selectedGlossaryEntry.sundayExample}</span>
                </div>
              </div>
            </article>
          )}

          {filteredGlossary.length > 0 ? (
            <div className="no-print panel-card rounded-xl p-4 sm:p-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
                {filteredGlossary.map((entry) => {
                  const isSelected = selectedGlossaryId === entry.id;
                  return (
                    <button
                      key={entry.id}
                      type="button"
                      aria-pressed={isSelected}
                      onClick={() => setSelectedGlossaryId(entry.id)}
                      className={`text-left px-3.5 py-2.5 rounded-lg text-sm font-medium border transition-colors cursor-pointer ${
                        isSelected
                          ? 'bg-[var(--accent-cyan)]/15 border-[var(--accent-cyan)]/60 text-[var(--accent-cyan)] font-semibold'
                          : 'bg-[var(--bg-elevated)] border-[var(--border-subtle)] text-[var(--text-primary)] hover:border-[var(--accent-cyan)]/60'
                      }`}
                    >
                      {entry.term}
                    </button>
                  );
                })}
              </div>
            </div>
          ) : (
            <div className="panel-card rounded-xl p-8 text-center space-y-2.5">
              <p className="text-sm text-[var(--text-secondary)]">
                No glossary terms match your search.
              </p>
              <button
                type="button"
                onClick={() => {
                  setGlossarySearch('');
                  setSelectedGlossaryId(null);
                }}
                className="text-xs font-semibold text-[var(--accent-cyan)] hover:underline"
              >
                Clear search
              </button>
            </div>
          )}
        </section>
      )}

      {activeTab === 'translator' && (
        <section
          id="panel-translator"
          aria-label="Translator"
          className="panel-card print-clean rounded-xl p-4 sm:p-5 space-y-4"
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-bold text-[var(--text-primary)]">
                Soundcraft Si Impact → SQ-5 Translator
              </h2>
              <p className="text-xs text-[var(--text-secondary)] mt-0.5">
                {TRANSLATOR_ENTRIES.length} side-by-side Si Impact → SQ-5 translations.
              </p>
            </div>

            <div className="no-print flex items-center gap-2">
              <div className="relative w-full sm:w-64">
                <Search className="w-4 h-4 text-[var(--text-muted)] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={translatorSearch}
                  onChange={(e) => setTranslatorSearch(e.target.value)}
                  placeholder="Search TOTEM, FaderGlow, AR2412, PAFL..."
                  aria-label="Search console translator matrix"
                  className="w-full pl-9 pr-8 py-1.5 rounded-lg text-xs bg-[var(--bg-elevated)] border border-[var(--border-subtle)] text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:border-[var(--accent-cyan)]"
                />
                {translatorSearch && (
                  <button
                    type="button"
                    onClick={() => setTranslatorSearch('')}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                    aria-label="Clear translator search"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
              <button
                type="button"
                aria-expanded={showOtherBoards}
                onClick={() => setShowOtherBoards((prev) => !prev)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors shrink-0 cursor-pointer ${
                  showOtherBoards
                    ? 'badge-cyan'
                    : 'bg-[var(--bg-elevated)] border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--accent-cyan)]'
                }`}
              >
                Other boards
              </button>
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold console-elevated hover:border-[var(--accent-cyan)] shrink-0"
              >
                <Printer className="w-3.5 h-3.5 text-[var(--accent-cyan)]" />
                Print
              </button>
            </div>
          </div>

          {filteredTranslator.length > 0 ? (
            <div className="overflow-x-auto">
              <table
                className={`w-full text-left border-collapse text-xs ${
                  showOtherBoards ? 'min-w-[960px]' : ''
                }`}
              >
                <thead>
                  <tr className="bg-[var(--bg-elevated)] border-b border-[var(--border-subtle)] text-[var(--text-muted)] font-mono uppercase text-[10px]">
                    <th className="py-2.5 px-3">Concept</th>
                    <th className="py-2.5 px-3 text-[var(--text-primary)]">Si Impact</th>
                    <th className="py-2.5 px-3 text-[var(--accent-cyan)]">SQ-5</th>
                    {showOtherBoards && (
                      <>
                        <th className="py-2.5 px-3">X32 / M32</th>
                        <th className="py-2.5 px-3">Qu</th>
                        <th className="py-2.5 px-3">Yamaha / Analog</th>
                        <th className="py-2.5 px-3">Why it matters</th>
                      </>
                    )}
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border-subtle)]">
                  {filteredTranslator.map((row) => (
                    <tr key={row.id} className="hover:bg-[var(--bg-elevated)]/40">
                      <td className="py-3 px-3 font-bold text-[var(--text-primary)] align-top whitespace-nowrap">
                        {row.concept}
                      </td>
                      <td className="py-3 px-3 font-medium text-[var(--text-primary)] bg-[var(--bg-elevated)]/40 align-top">
                        {row.siImpactTerm}
                      </td>
                      <td className="py-3 px-3 font-semibold text-[var(--cyan-text)] bg-[var(--cyan-bg)]/40 align-top">
                        {row.sq5Term}
                      </td>
                      {showOtherBoards && (
                        <>
                          <td className="py-3 px-3 text-[var(--text-secondary)] align-top">
                            {row.x32Term}
                          </td>
                          <td className="py-3 px-3 text-[var(--text-secondary)] align-top">
                            {row.quTerm}
                          </td>
                          <td className="py-3 px-3 text-[var(--text-secondary)] align-top">
                            {row.analogYamahaTerm}
                          </td>
                          <td className="py-3 px-3 text-[var(--amber-text)] align-top">
                            {row.whyItMatters}
                          </td>
                        </>
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="p-8 text-center space-y-2">
              <p className="text-sm text-[var(--text-secondary)]">
                No console translator rows match &ldquo;{translatorSearch}&rdquo;.
              </p>
              <button
                type="button"
                onClick={() => setTranslatorSearch('')}
                className="text-xs font-semibold text-[var(--accent-cyan)] hover:underline"
              >
                Reset search
              </button>
            </div>
          )}
        </section>
      )}

      {activeTab === 'flashcards' && (
        <section
          id="panel-flashcards"
          aria-label="Flashcards"
          className="space-y-4"
        >
          <div className="panel-card rounded-xl p-4 sm:p-5 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1">
                <h2 className="text-base font-bold text-[var(--text-primary)]">
                  Spaced-Repetition Flashcards (Leitner Box 1–5)
                </h2>
                <p className="text-xs text-[var(--text-secondary)]">
                  {GLOSSARY_CARDS.length} Glossary terms + {FREQUENCY_CARDS.length} Frequency bands
                  + {SITUATIONAL_CARDS.length} Sunday Situations ({FLASHCARD_DECK.length} cards).
                  Press{' '}
                  <kbd className="px-1.5 py-0.5 rounded font-mono text-[10px] bg-[var(--bg-elevated)] border border-[var(--border-subtle)]">
                    Space
                  </kbd>{' '}
                  or click the card to flip.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <span className="px-2.5 py-1 rounded-full text-xs font-mono font-bold badge-amber">
                  Due: {dueCards.length}
                </span>
                <span className="px-2.5 py-1 rounded-full text-xs font-mono font-bold badge-emerald">
                  Mastered: {masteredCount}/{scopedDeck.length}
                </span>
                <div className="flex items-center p-0.5 rounded-lg bg-[var(--bg-elevated)] border border-[var(--border-subtle)]">
                  <button
                    type="button"
                    onClick={() => {
                      setCardMode('due');
                      setCardIndex(0);
                      setCardFlipped(false);
                    }}
                    className={`px-2.5 py-1 rounded-md text-xs font-semibold transition-colors ${
                      cardMode === 'due'
                        ? 'bg-[var(--bg-surface)] text-[var(--accent-cyan)] shadow-sm'
                        : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    Due ({dueCards.length})
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setCardMode('all');
                      setCardIndex(0);
                      setCardFlipped(false);
                    }}
                    className={`px-2.5 py-1 rounded-md text-xs font-semibold transition-colors ${
                      cardMode === 'all'
                        ? 'bg-[var(--bg-surface)] text-[var(--accent-cyan)] shadow-sm'
                        : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    All ({scopedDeck.length})
                  </button>
                </div>
              </div>
            </div>

            <div
              className="flex flex-wrap gap-1.5 pt-3 border-t border-[var(--border-subtle)]"
              role="group"
              aria-label="Filter flashcard deck"
            >
              {(
                [
                  { id: 'all', label: `All (${FLASHCARD_DECK.length})` },
                  { id: 'glossary', label: `Glossary (${GLOSSARY_CARDS.length})` },
                  { id: 'frequencies', label: `Frequencies (${FREQUENCY_CARDS.length})` },
                  { id: 'situations', label: `Sunday Situations (${SITUATIONAL_CARDS.length})` },
                ] as const
              ).map((deckOpt) => {
                const active = deckFilter === deckOpt.id;
                return (
                  <button
                    key={deckOpt.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => {
                      setDeckFilter(deckOpt.id);
                      setCardIndex(0);
                      setCardFlipped(false);
                    }}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors ${
                      active
                        ? deckOpt.id === 'situations'
                          ? 'badge-amber'
                          : 'badge-cyan'
                        : 'bg-[var(--bg-elevated)] border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    {deckOpt.label}
                  </button>
                );
              })}
            </div>
          </div>

          {currentCard ? (
            <div className="max-w-2xl mx-auto space-y-4">
              <div className="flex items-center justify-between text-xs font-mono text-[var(--text-muted)] px-1">
                <span>
                  Card {(cardIndex % activeDeck.length) + 1} of {activeDeck.length}
                </span>
                <span className="flex items-center gap-2">
                  <span>Box {currentCardBox} / 5</span>
                  <span className="inline-flex gap-1">
                    {[1, 2, 3, 4, 5].map((b) => (
                      <span
                        key={b}
                        className={`w-2.5 h-2.5 rounded-sm border ${
                          b <= currentCardBox
                            ? 'bg-[var(--accent-emerald)] border-[var(--accent-emerald)]'
                            : 'bg-[var(--bg-elevated)] border-[var(--border-subtle)]'
                        }`}
                      />
                    ))}
                  </span>
                </span>
              </div>

              <button
                type="button"
                onClick={() => setCardFlipped((prev) => !prev)}
                className="w-full min-h-[260px] panel-card rounded-2xl p-6 sm:p-8 flex flex-col justify-between text-left hover:border-[var(--accent-cyan)]/70 transition-all shadow-sm cursor-pointer"
                aria-label={cardFlipped ? 'Flip card back to question' : 'Flip card to reveal answer'}
              >
                <div className="flex items-center justify-between gap-2 w-full">
                  <span className="px-2.5 py-1 rounded-md text-[10px] font-mono font-bold uppercase badge-cyan">
                    {currentCard.tag}
                  </span>
                  <span className="text-[11px] font-mono text-[var(--text-muted)]">
                    {cardFlipped ? 'ANSWER · Click or Space to flip' : 'TERM · Click or Space to reveal'}
                  </span>
                </div>

                {!cardFlipped ? (
                  <div className="py-6 text-center space-y-2">
                    <div className="text-2xl sm:text-3xl font-bold text-[var(--text-primary)] tracking-tight">
                      {currentCard.front}
                    </div>
                    <div className="text-xs font-mono text-[var(--text-muted)]">
                      {currentCard.frontSub}
                    </div>
                  </div>
                ) : (
                  <div className="py-4 space-y-3">
                    <div className="text-lg font-bold text-[var(--text-primary)]">
                      {currentCard.front}
                    </div>
                    <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
                      {currentCard.back}
                    </p>
                    <div className="rounded-lg p-3 callout-emerald text-xs leading-relaxed">
                      {currentCard.example}
                    </div>
                  </div>
                )}

                <div className="text-[11px] font-mono text-[var(--text-muted)] text-center">
                  {cardFlipped ? 'Rate your recall below to schedule next review' : 'Tap anywhere to reveal definition'}
                </div>
              </button>

              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => handleGradeCard(false)}
                  className="py-3 px-4 rounded-xl text-sm font-bold badge-amber hover:brightness-110 transition-all"
                >
                  Still Learning (Box 1)
                </button>
                <button
                  type="button"
                  onClick={() => handleGradeCard(true)}
                  className="py-3 px-4 rounded-xl text-sm font-bold badge-emerald hover:brightness-110 transition-all"
                >
                  Got It (Box {Math.min(5, currentCardBox + 1)})
                </button>
              </div>
            </div>
          ) : (
            <div className="panel-card rounded-2xl p-10 text-center space-y-3 max-w-xl mx-auto">
              <CheckCircle2 className="w-10 h-10 text-[var(--accent-emerald)] mx-auto" />
              <h3 className="text-lg font-bold text-[var(--text-primary)]">All Caught Up!</h3>
              <p className="text-sm text-[var(--text-secondary)]">
                Every card is scheduled for a future Leitner review. Switch to All Cards to keep
                practicing now.
              </p>
              <button
                type="button"
                onClick={() => {
                  setCardMode('all');
                  setCardIndex(0);
                  setCardFlipped(false);
                }}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold badge-cyan hover:brightness-110"
              >
                Practice All {scopedDeck.length} Cards
              </button>
            </div>
          )}
        </section>
      )}

      {activeTab === 'checklists' && (
        <section
          id="panel-checklists"
          aria-label="Checklist"
          className="space-y-4"
        >
          <div className="panel-card rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="space-y-1.5 flex-1 max-w-lg">
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold text-[var(--text-primary)]">
                  Sunday Pre-Service &amp; Shutdown Progress
                </span>
                <span className="font-mono font-bold text-[var(--accent-cyan)]">
                  {checkedCount} / {CHECKLIST_ITEMS.length} ({checklistPct}%)
                </span>
              </div>
              <div className="w-full h-2 rounded-full bg-[var(--bg-elevated)] overflow-hidden">
                <div
                  className="h-full bg-[var(--accent-emerald)] transition-all duration-300"
                  style={{ width: `${checklistPct}%` }}
                />
              </div>
            </div>

            <div className="no-print flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setShowSignOffCard((prev) => !prev)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors ${
                  showSignOffCard
                    ? 'badge-emerald'
                    : 'console-elevated text-[var(--text-primary)] hover:border-[var(--accent-cyan)]'
                }`}
              >
                <UserCheck className="w-3.5 h-3.5" />
                {showSignOffCard ? 'Show Sunday Checklist' : 'First-Sunday Sign-Off Card'}
              </button>
              {!showSignOffCard && (
                <button
                  type="button"
                  onClick={resetChecklist}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold console-elevated hover:border-[var(--accent-cyan)]"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  Reset for Next Sunday
                </button>
              )}
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold bg-[var(--accent-cyan)] text-slate-950 hover:brightness-110"
              >
                <Printer className="w-3.5 h-3.5" />
                Print
              </button>
            </div>
          </div>

          {showSignOffCard ? (
            <div className="panel-card print-clean rounded-xl p-6 space-y-5 max-w-3xl">
              <div className="flex flex-wrap items-start justify-between gap-2 border-b border-[var(--border-subtle)] pb-4">
                <div>
                  <h2 className="text-lg font-bold text-[var(--text-primary)]">
                    First-Sunday Volunteer Sign-Off Card
                  </h2>
                  <p className="text-xs text-[var(--text-secondary)] mt-0.5">
                    Shadow a lead tech, demonstrate each SQ-5 core skill once, and keep this card in
                    the booth binder.
                  </p>
                </div>
                <span className="badge-emerald px-2.5 py-1 rounded-md text-[10px] font-mono font-bold uppercase">
                  Church Sound Academy
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                <div className="space-y-1">
                  <div className="font-mono uppercase text-[10px] text-[var(--text-muted)]">
                    Volunteer Name
                  </div>
                  <div className="border-b border-[var(--border-subtle)] h-7" />
                </div>
                <div className="space-y-1">
                  <div className="font-mono uppercase text-[10px] text-[var(--text-muted)]">
                    Lead Tech Mentor / Date
                  </div>
                  <div className="border-b border-[var(--border-subtle)] h-7" />
                </div>
              </div>

              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-[var(--border-subtle)] text-[var(--text-muted)] font-mono uppercase text-[10px]">
                    <th className="py-2 pr-3 w-12 text-center">Done</th>
                    <th className="py-2 pr-3">Hands-On Competency</th>
                    <th className="py-2 w-28">Initials</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border-subtle)]">
                  {VOLUNTEER_SIGNOFF_SKILLS.map((skill) => (
                    <tr key={skill}>
                      <td className="py-2.5 pr-3 text-center">
                        <span className="inline-block w-4 h-4 border border-[var(--border-subtle)] rounded-sm" />
                      </td>
                      <td className="py-2.5 pr-3 text-[var(--text-primary)]">{skill}</td>
                      <td className="py-2.5">
                        <div className="border-b border-[var(--border-subtle)] h-5" />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-4 text-xs text-[var(--text-secondary)]">
                <div className="border-t border-[var(--border-subtle)] pt-2">
                  Cleared for Shadowed Sunday Mix (Signature / Date)
                </div>
                <div className="border-t border-[var(--border-subtle)] pt-2">
                  Cleared for Solo Sunday Operator (Signature / Date)
                </div>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {CHECKLIST_CATEGORIES.map((category) => {
                const items = CHECKLIST_ITEMS.filter((i) => i.category === category);
                if (items.length === 0) return null;
                const catDone = items.filter((i) => progress.checkedItems[i.id]).length;
                return (
                  <div key={category} className="panel-card print-clean rounded-xl p-4 space-y-3">
                    <div className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-2">
                      <h2 className="text-sm font-bold text-[var(--text-primary)]">{category}</h2>
                      <span className="text-xs font-mono text-[var(--text-muted)]">
                        {catDone}/{items.length}
                      </span>
                    </div>
                    <div className="space-y-2">
                      {items.map((item) => {
                        const checked = Boolean(progress.checkedItems[item.id]);
                        return (
                          <button
                            key={item.id}
                            type="button"
                            role="checkbox"
                            aria-checked={checked}
                            onClick={() => toggleChecklistItem(item.id)}
                            className={`w-full text-left flex items-start gap-2.5 p-2 rounded-lg transition-colors ${
                              checked
                                ? 'bg-[var(--emerald-bg)]'
                                : 'hover:bg-[var(--bg-elevated)]'
                            }`}
                          >
                            {checked ? (
                              <CheckSquare className="w-4 h-4 text-[var(--accent-emerald)] shrink-0 mt-0.5" />
                            ) : (
                              <Square className="w-4 h-4 text-[var(--text-muted)] shrink-0 mt-0.5" />
                            )}
                            <div className="text-sm leading-snug">
                              <div
                                className={
                                  checked
                                    ? 'line-through text-[var(--text-muted)] font-medium'
                                    : 'text-[var(--text-primary)] font-medium'
                                }
                              >
                                {item.text}
                              </div>
                              {item.detail && isSafetyChecklistDetail(item.detail) && (
                                <div className="text-xs text-[var(--text-secondary)] mt-1">
                                  {item.detail}
                                </div>
                              )}
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      )}

      {activeTab === 'mic-guide' && (
        <section
          id="panel-mic-guide"
          aria-label="Mic & EQ Guide"
          className="space-y-3"
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <h2 className="text-lg font-bold text-[var(--text-primary)]">Mic &amp; EQ Guide</h2>
            <button
              type="button"
              onClick={() => window.print()}
              className="no-print inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold console-elevated hover:border-[var(--accent-cyan)] shrink-0 self-start sm:self-auto"
            >
              <Printer className="w-3.5 h-3.5 text-[var(--accent-cyan)]" />
              Print
            </button>
          </div>

          <div className="no-print flex flex-col md:flex-row md:items-center justify-between gap-2.5">
            <div className="flex flex-wrap gap-1.5">
              {MIC_CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setMicCategory(cat)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors ${
                    micCategory === cat
                      ? 'badge-cyan'
                      : 'panel-card text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            <div className="relative md:w-64">
              <Search className="w-4 h-4 text-[var(--text-muted)] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={micSearch}
                onChange={(e) => setMicSearch(e.target.value)}
                placeholder="Search vocal, kick, acoustic..."
                aria-label="Search mic and EQ guide"
                className="w-full pl-9 pr-8 py-1.5 rounded-lg text-xs panel-card text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:border-[var(--accent-cyan)]"
              />
              {micSearch && (
                <button
                  type="button"
                  onClick={() => setMicSearch('')}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                  aria-label="Clear mic guide search"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>

          {filteredMicGuide.length > 0 ? (
            <div className="panel-card print-clean rounded-xl overflow-hidden divide-y divide-[var(--border-subtle)]">
              <div
                aria-hidden="true"
                className="hidden sm:grid sm:grid-cols-[minmax(0,1.15fr)_minmax(0,1.8fr)_7.5rem_1rem] print:grid-cols-[minmax(0,1.15fr)_minmax(0,1.8fr)_7.5rem] gap-3 px-4 py-2 bg-[var(--bg-elevated)] text-[10px] font-mono uppercase text-[var(--text-muted)]"
              >
                <span>Source</span>
                <span>Mic</span>
                <span>HPF</span>
                <span className="no-print" />
              </div>

              {filteredMicGuide.map((entry) => {
                const isExpanded = expandedMicId === entry.id;
                const shortHpf = entry.hpfHz.split(' (')[0];
                return (
                  <div key={entry.id} className="print-clean print:break-inside-avoid">
                    <button
                      type="button"
                      aria-expanded={isExpanded}
                      onClick={() => setExpandedMicId(isExpanded ? null : entry.id)}
                      className="w-full text-left px-4 py-2.5 hover:bg-[var(--bg-elevated)]/50 transition-colors cursor-pointer grid grid-cols-[minmax(0,1fr)_auto] sm:grid-cols-[minmax(0,1.15fr)_minmax(0,1.8fr)_7.5rem_1rem] print:grid-cols-[minmax(0,1.15fr)_minmax(0,1.8fr)_7.5rem] gap-x-3 gap-y-1 items-center"
                    >
                      <span className="text-sm font-bold text-[var(--text-primary)] truncate print:whitespace-normal print:overflow-visible">
                        {entry.source}
                      </span>
                      <ChevronDown
                        aria-hidden="true"
                        className={`no-print sm:order-4 w-4 h-4 text-[var(--text-muted)] shrink-0 transition-transform ${
                          isExpanded ? 'rotate-180' : ''
                        }`}
                      />
                      <span className="col-span-2 sm:col-span-1 text-xs sm:text-sm text-[var(--accent-cyan)] font-medium truncate print:whitespace-normal print:overflow-visible">
                        {entry.recommendedMic}
                      </span>
                      <span className="col-span-2 sm:col-span-1 justify-self-start px-2 py-0.5 rounded text-[11px] font-mono badge-slate whitespace-nowrap">
                        {shortHpf}
                      </span>
                    </button>

                    <div
                      className={`${
                        isExpanded ? '' : 'hidden print:block'
                      } px-4 pb-3.5 pt-2.5 space-y-2.5 border-t border-[var(--border-subtle)]/60 bg-[var(--bg-elevated)]/30`}
                    >
                      {entry.hpfHz !== shortHpf && (
                        <div className="text-xs text-[var(--text-secondary)]">
                          <span className="font-semibold text-[var(--text-primary)]">HPF: </span>
                          {entry.hpfHz}
                        </div>
                      )}

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                        <div className="console-elevated rounded-lg p-2.5">
                          <div className="text-[10px] font-mono uppercase text-[var(--rose-text)] font-bold">
                            Typical Cuts
                          </div>
                          <div className="text-[var(--text-secondary)] mt-0.5">{entry.eqCuts}</div>
                        </div>
                        <div className="console-elevated rounded-lg p-2.5">
                          <div className="text-[10px] font-mono uppercase text-[var(--emerald-text)] font-bold">
                            Typical Boosts
                          </div>
                          <div className="text-[var(--text-secondary)] mt-0.5">
                            {entry.eqBoosts}
                          </div>
                        </div>
                      </div>

                      <div className="text-xs text-[var(--text-secondary)]">
                        <span className="font-semibold text-[var(--text-primary)]">
                          Compression:{' '}
                        </span>
                        {entry.compression}
                      </div>

                      <div className="text-xs px-3 py-2 rounded-lg callout-cyan">
                        <span className="font-bold mr-1">SQ-5 Tip:</span>
                        <span className="text-[var(--text-primary)]">{entry.sq5Tip}</span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="panel-card rounded-xl p-8 text-center space-y-2.5">
              <p className="text-sm text-[var(--text-secondary)]">
                No mic or EQ entries match your current search or category filter.
              </p>
              <button
                type="button"
                onClick={() => {
                  setMicSearch('');
                  setMicCategory('All');
                }}
                className="text-xs font-semibold text-[var(--accent-cyan)] hover:underline"
              >
                Reset filters
              </button>
            </div>
          )}
        </section>
      )}

      {activeTab === 'pocket-card' && (
        <section id="panel-pocket-card" aria-label="Pocket Card" className="space-y-6">
          <div className="panel-card print-clean rounded-xl p-4 sm:p-5 space-y-4 border-[var(--accent-cyan)]/40">
            <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[var(--border-subtle)] pb-3">
              <div>
                <div className="inline-flex items-center gap-1.5 text-[10px] font-mono font-bold uppercase tracking-wider text-[var(--accent-cyan)]">
                  <span>1-Page Booth Lamination Card</span>
                </div>
                <h2 className="text-lg font-bold text-[var(--text-primary)] mt-0.5">
                  Sunday Console Pocket Card — Allen &amp; Heath SQ-5
                </h2>
                <p className="text-xs text-[var(--text-secondary)]">
                  Print this single page and tape it next to the desk for calm Sunday mornings.
                </p>
              </div>
              <button
                type="button"
                onClick={handlePrintPocketCard}
                className="no-print inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-bold bg-[var(--accent-cyan)] text-slate-950 hover:brightness-110 transition-all shrink-0"
              >
                <Printer className="w-3.5 h-3.5" />
                Print Pocket Card
              </button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-3.5">
              <div className="console-elevated rounded-lg p-3.5 space-y-2">
                <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-[var(--accent-emerald)]">
                  6 Non-Negotiable Sunday Habits
                </h3>
                <ol className="space-y-1.5 text-xs text-[var(--text-primary)] leading-snug">
                  {SUNDAY_POCKET_HABITS.map((habit, idx) => (
                    <li key={habit} className="flex items-start gap-2">
                      <span className="font-mono font-bold text-[var(--accent-emerald)] shrink-0">
                        {idx + 1}.
                      </span>
                      <span>{habit}</span>
                    </li>
                  ))}
                </ol>
              </div>

              <div className="space-y-3">
                <div className="rounded-lg callout-cyan p-3.5 space-y-2">
                  <h3 className="text-xs font-mono font-bold uppercase tracking-wider">
                    3-Second Panic Reset
                  </h3>
                  <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-mono font-bold text-[var(--text-primary)]">
                    <span className="px-2 py-1 rounded bg-[var(--bg-surface)] border border-[var(--border-subtle)]">
                      1. Layer A
                    </span>
                    <span className="text-[var(--text-muted)]">→</span>
                    <span className="px-2 py-1 rounded bg-[var(--bg-surface)] border border-[var(--border-subtle)]">
                      2. White/Cyan LR
                    </span>
                    <span className="text-[var(--text-muted)]">→</span>
                    <span className="px-2 py-1 rounded bg-[var(--bg-surface)] border border-[var(--border-subtle)]">
                      3. Processing
                    </span>
                    <span className="text-[var(--text-muted)]">→</span>
                    <span className="px-2 py-1 rounded bg-[var(--bg-surface)] border border-[var(--border-subtle)]">
                      4. Clear PAFL
                    </span>
                  </div>
                  <p className="text-[11px] text-[var(--text-secondary)]">
                    None of these 4 taps cut room sound — they return you to home base safely.
                  </p>
                </div>

                <div className="console-elevated rounded-lg p-3.5 space-y-2">
                  <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-[var(--accent-amber)]">
                    10-Second No-Sound Half-Split Flow
                  </h3>
                  <div className="space-y-1 text-[11px] text-[var(--text-primary)] leading-snug">
                    <div>
                      <strong>Chromatic LED dark?</strong> Problem is BEFORE the desk → mic mute /
                      battery / RF vs. AF / XLR / +48V / SLink.
                    </div>
                    <div>
                      <strong>Chromatic LED green?</strong> Signal reached the desk → check red MUTE
                      (or MG/DCA), Mix Select LR, Master LR at 0, PA amps.
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-3.5">
              <div className="console-elevated rounded-lg p-3.5 space-y-2">
                <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-[var(--accent-cyan)]">
                  SQ-5 Color Decoder
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-[11px]">
                  {SQ5_COLOR_DECODER.map((item) => (
                    <div
                      key={item.label}
                      className="flex flex-col gap-0.5 rounded-md bg-[var(--bg-surface)] border border-[var(--border-subtle)] px-2.5 py-1.5"
                    >
                      <span
                        className={`inline-flex self-start px-1.5 py-0.5 rounded font-mono text-[10px] font-bold ${item.badgeClass}`}
                      >
                        {item.label}
                      </span>
                      <span className="text-[var(--text-secondary)] leading-tight">
                        {item.meaning}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="console-elevated rounded-lg p-3.5 space-y-2">
                <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-[var(--accent-cyan)]">
                  Key Safe Shortcuts
                </h3>
                <dl className="space-y-1.5 text-[11px]">
                  {POCKET_SHORTCUTS.map((sc) => (
                    <div
                      key={sc.key}
                      className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-0.5 sm:gap-2 border-b border-[var(--border-subtle)]/60 pb-1 last:border-b-0 last:pb-0"
                    >
                      <dt className="font-mono font-bold text-[var(--text-primary)] whitespace-nowrap">
                        {sc.key}
                      </dt>
                      <dd className="text-[var(--text-secondary)] sm:text-right">{sc.desc}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            </div>

            <div className="console-elevated rounded-lg px-3.5 py-2.5 text-xs text-[var(--text-primary)]">
              <span className="font-mono font-bold uppercase text-[10px] text-[var(--accent-cyan)] mr-2">
                Our Rig
              </span>
              AR2412 (24×12, 48 kHz dSNAKE, Monitor port) + 8 × ME-500 + 3 × ME-1 (11 total). DX168
              has no ME port.
            </div>
          </div>

          <div className="no-print">
            <button
              type="button"
              aria-expanded={showFullQuickRef}
              onClick={() => setShowFullQuickRef((prev) => !prev)}
              className="text-sm font-medium text-[var(--accent-cyan)] hover:underline cursor-pointer"
            >
              {showFullQuickRef ? 'Hide full reference table' : 'Show full reference table'}
            </button>
          </div>

          {showFullQuickRef && (
            <div className={`space-y-3 ${printingPocketCard ? 'no-print' : ''}`}>
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-base font-bold text-[var(--text-primary)]">Key Quick Ref</h2>
                <button
                  type="button"
                  onClick={handlePrintFullPocketRef}
                  className="no-print inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold console-elevated hover:border-[var(--accent-cyan)]"
                >
                  <Printer className="w-3.5 h-3.5" />
                  Print Full Quick Ref
                </button>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {SQ5_QUICK_REF.map((section) => (
                  <div
                    key={section.category}
                    className="panel-card print-clean rounded-xl p-4 space-y-3"
                  >
                    <h3 className="text-sm font-bold text-[var(--accent-cyan)] uppercase tracking-wider font-mono">
                      {section.category}
                    </h3>
                    <dl className="space-y-2.5 text-xs">
                      {section.items.map((item) => (
                        <div key={item.label} className="console-elevated rounded-lg p-2.5">
                          <dt className="font-bold text-[var(--text-primary)]">{item.label}</dt>
                          <dd className="text-[var(--text-secondary)] mt-0.5 leading-relaxed">
                            {item.detail}
                          </dd>
                        </div>
                      ))}
                    </dl>
                  </div>
                ))}
              </div>
            </div>
          )}
        </section>
      )}

      {activeTab === 'cheat-sheet' && (
        <section
          id="panel-cheat-sheet"
          aria-label="Frequency Table"
          className="panel-card print-clean rounded-xl p-4 sm:p-5 space-y-3"
        >
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-lg font-bold text-[var(--text-primary)]">Frequency Table</h2>
            <button
              type="button"
              onClick={() => window.print()}
              className="no-print inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold console-elevated hover:border-[var(--accent-cyan)] shrink-0"
            >
              <Printer className="w-3.5 h-3.5 text-[var(--accent-cyan)]" />
              Print
            </button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs sm:text-sm">
              <thead>
                <tr className="border-b border-[var(--border-subtle)] text-[var(--text-muted)] font-mono uppercase text-[10px]">
                  <th className="py-2 pr-3">Range</th>
                  <th className="py-2 pr-3">Sound</th>
                  <th className="py-2">Quick Fix</th>
                </tr>
              </thead>
              {FREQUENCY_CHEAT_SHEET.map((row) => {
                const isExpanded = expandedFreqRange === row.range;
                const toggleRow = () =>
                  setExpandedFreqRange(isExpanded ? null : row.range);
                return (
                  <tbody
                    key={row.range}
                    className="border-b border-[var(--border-subtle)] last:border-b-0 print:break-inside-avoid"
                  >
                    <tr
                      onClick={toggleRow}
                      className="hover:bg-[var(--bg-elevated)]/50 cursor-pointer"
                    >
                      <td className="py-2.5 pr-3 font-mono font-bold text-[var(--accent-cyan)] whitespace-nowrap align-top">
                        {row.range}
                      </td>
                      <td className="py-2.5 pr-3 font-semibold text-[var(--text-primary)] whitespace-nowrap align-top">
                        <button
                          type="button"
                          aria-expanded={isExpanded}
                          onClick={(e) => {
                            e.stopPropagation();
                            toggleRow();
                          }}
                          className="inline-flex items-center gap-1.5 text-left cursor-pointer"
                        >
                          <span>{row.name}</span>
                          <ChevronDown
                            aria-hidden="true"
                            className={`no-print w-3.5 h-3.5 text-[var(--text-muted)] transition-transform ${
                              isExpanded ? 'rotate-180' : ''
                            }`}
                          />
                        </button>
                      </td>
                      <td className="py-2.5 text-[var(--text-primary)] align-top">{row.fix}</td>
                    </tr>
                    <tr
                      className={`${
                        isExpanded ? '' : 'hidden print:table-row'
                      } bg-[var(--bg-elevated)]/40`}
                    >
                      <td colSpan={3} className="px-3 py-2.5 text-xs sm:text-sm space-y-1">
                        <div className="text-[var(--text-secondary)]">
                          <span className="font-semibold text-[var(--text-primary)] mr-1.5">
                            Character:
                          </span>
                          {row.character}
                        </div>
                        <div className="text-[var(--amber-text)]">
                          <span className="font-semibold mr-1.5">Problem sign:</span>
                          {row.problemSign}
                        </div>
                      </td>
                    </tr>
                  </tbody>
                );
              })}
            </table>
          </div>
        </section>
      )}

      {activeTab === 'patch-sheet' && (
        <section
          id="panel-patch-sheet"
          aria-label="Patch Sheet"
          className="panel-card print-clean rounded-xl p-4 sm:p-5 space-y-4"
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-bold text-[var(--text-primary)]">
                Editable Church I/O Patch Sheet ({progress.patchSheet.length} Channels)
              </h2>
              <p className="text-xs text-[var(--text-secondary)]">
                Customize to match your sanctuary stagebox and wireless rack. Changes auto-save
                locally.
              </p>
            </div>
            <div className="no-print flex flex-wrap gap-2">
              <button
                type="button"
                disabled={progress.patchSheet.length >= 48}
                onClick={handleAddPatchRow}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold badge-emerald hover:brightness-110 disabled:opacity-40"
              >
                <Plus className="w-3.5 h-3.5" />
                Add Channel Row
              </button>
              <button
                type="button"
                onClick={() => {
                  setSocketDrafts({});
                  resetPatchSheet();
                }}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold console-elevated hover:border-[var(--accent-cyan)]"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Reset to Default
              </button>
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold bg-[var(--accent-cyan)] text-slate-950 hover:brightness-110"
              >
                <Printer className="w-3.5 h-3.5" />
                Print Patch Sheet
              </button>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs min-w-[780px]">
              <thead>
                <tr className="border-b border-[var(--border-subtle)] text-[var(--text-muted)] font-mono uppercase text-[10px]">
                  <th className="py-2 px-2 w-12">Ch</th>
                  <th className="py-2 px-2">Channel Label</th>
                  <th className="py-2 px-2 w-28">Source</th>
                  <th className="py-2 px-2 w-20">Socket</th>
                  <th className="py-2 px-2 w-16 text-center">+48V</th>
                  <th className="py-2 px-2 w-40">DCA</th>
                  <th className="py-2 px-2">Booth Notes</th>
                  <th className="no-print py-2 px-2 w-12 text-center">Del</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-subtle)]">
                {progress.patchSheet.map((row) => {
                  const socketVal =
                    socketDrafts[row.channel] !== undefined
                      ? socketDrafts[row.channel]
                      : String(row.socket);
                  return (
                    <tr key={row.channel} className="hover:bg-[var(--bg-elevated)]/40">
                      <td className="py-1.5 px-2 font-mono font-bold text-[var(--accent-cyan)]">
                        {row.channel}
                      </td>
                      <td className="py-1.5 px-2">
                        <input
                          type="text"
                          value={row.label}
                          aria-label={`Channel ${row.channel} label`}
                          onChange={(e) => updatePatchRow(row.channel, { label: e.target.value })}
                          className="w-full px-2 py-1 rounded bg-[var(--bg-elevated)] border border-transparent focus:border-[var(--accent-cyan)] focus:outline-none text-[var(--text-primary)] font-medium"
                        />
                      </td>
                      <td className="py-1.5 px-2">
                        <select
                          value={row.source}
                          aria-label={`Channel ${row.channel} source`}
                          onChange={(e) =>
                            updatePatchRow(row.channel, {
                              source: e.target.value as SQ5InputSource,
                            })
                          }
                          className="w-full px-2 py-1 rounded bg-[var(--bg-elevated)] border border-[var(--border-subtle)] text-[var(--text-primary)] font-mono"
                        >
                          <option value="Local">Local</option>
                          <option value="SLink">SLink</option>
                          <option value="USB">USB</option>
                        </select>
                      </td>
                      <td className="py-1.5 px-2">
                        <input
                          type="text"
                          inputMode="numeric"
                          value={socketVal}
                          aria-label={`Channel ${row.channel} socket`}
                          onChange={(e) => {
                            const cleaned = e.target.value.replace(/[^0-9]/g, '');
                            setSocketDrafts((prev) => ({ ...prev, [row.channel]: cleaned }));
                          }}
                          onBlur={(e) => commitSocketDraft(row.channel, e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                              if (e.nativeEvent.isComposing || e.keyCode === 229) return;
                              e.preventDefault();
                              commitSocketDraft(row.channel, e.currentTarget.value);
                              e.currentTarget.blur();
                            }
                          }}
                          className="w-full px-2 py-1 rounded bg-[var(--bg-elevated)] border border-[var(--border-subtle)] text-[var(--text-primary)] font-mono"
                        />
                      </td>
                      <td className="py-1.5 px-2 text-center">
                        <input
                          type="checkbox"
                          checked={row.phantom48v}
                          aria-label={`Channel ${row.channel} +48V phantom power`}
                          onChange={(e) =>
                            updatePatchRow(row.channel, { phantom48v: e.target.checked })
                          }
                          className="w-4 h-4 accent-rose-500"
                        />
                      </td>
                      <td className="py-1.5 px-2">
                        <input
                          type="text"
                          value={row.dca}
                          aria-label={`Channel ${row.channel} DCA`}
                          onChange={(e) => updatePatchRow(row.channel, { dca: e.target.value })}
                          className="w-full px-2 py-1 rounded bg-[var(--bg-elevated)] border border-transparent focus:border-[var(--accent-cyan)] focus:outline-none text-[var(--text-secondary)]"
                        />
                      </td>
                      <td className="py-1.5 px-2">
                        <input
                          type="text"
                          value={row.notes}
                          aria-label={`Channel ${row.channel} notes`}
                          onChange={(e) => updatePatchRow(row.channel, { notes: e.target.value })}
                          className="w-full px-2 py-1 rounded bg-[var(--bg-elevated)] border border-transparent focus:border-[var(--accent-cyan)] focus:outline-none text-[var(--text-secondary)]"
                        />
                      </td>
                      <td className="no-print py-1.5 px-2 text-center">
                        <button
                          type="button"
                          disabled={progress.patchSheet.length <= 1}
                          onClick={() => handleDeletePatchRow(row.channel)}
                          aria-label={`Delete channel ${row.channel} row`}
                          title="Delete row"
                          className="p-1 rounded text-[var(--text-muted)] hover:text-[var(--accent-crimson)] hover:bg-[var(--rose-bg)] disabled:opacity-30 transition-colors"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {activeTab === 'ear-lab' && (
        <section
          id="panel-ear-lab"
          aria-label="Audio Lab"
          className="space-y-4"
        >
          <div className="no-print panel-card rounded-xl px-4 py-3 flex items-center gap-3 text-xs sm:text-sm text-[var(--text-secondary)]">
            <span className="w-8 h-8 rounded-lg badge-cyan flex items-center justify-center shrink-0">
              <Headphones className="w-4 h-4" />
            </span>
            <p className="leading-relaxed">
              <strong className="text-[var(--text-primary)] font-semibold">
                Headphones recommended:
              </strong>{' '}
              Explore 5 interactive listening modes — Compare A/B, Audition Lab, EQ/Feedback Quiz,
              Symptom Matcher, and Fix-It challenges.
            </p>
          </div>
          <AudioEarLab />
        </section>
      )}

      {activeTab === 'mentor-huddles' && (
        <section
          id="panel-mentor-huddles"
          aria-label="15-Min Huddles"
          className="space-y-3"
        >
          <div className="no-print panel-card rounded-xl p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-lg font-bold text-[var(--text-primary)]">15-Min Huddles</h2>

              <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                <span className="text-xs font-mono text-[var(--text-muted)]">
                  {filteredHuddles.length} of {MENTOR_HUDDLE_CARDS.length}
                </span>
                <button
                  type="button"
                  onClick={handlePrintAllHuddles}
                  disabled={filteredHuddles.length === 0}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold bg-[var(--accent-cyan)] text-slate-950 hover:brightness-110 disabled:opacity-40"
                >
                  <Printer className="w-3.5 h-3.5" />
                  Print Full Pack
                </button>
              </div>
            </div>

            <div
              className="flex flex-wrap gap-1.5 pt-2.5 border-t border-[var(--border-subtle)]"
              role="group"
              aria-label="Filter huddle cards by audience"
            >
              {HUDDLE_AUDIENCES.map((aud) => {
                const active = huddleAudience === aud;
                return (
                  <button
                    key={aud}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setHuddleAudience(aud)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors ${
                      active
                        ? aud === 'New Volunteer'
                          ? 'badge-emerald'
                          : aud === 'Transitioning Tech'
                            ? 'badge-violet'
                            : aud === 'Team Tabletop'
                              ? 'badge-amber'
                              : 'badge-cyan'
                        : 'bg-[var(--bg-elevated)] border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    {aud}
                  </button>
                );
              })}
            </div>
          </div>

          {filteredHuddles.length > 0 ? (
            <div className="space-y-2.5">
              {filteredHuddles.map((card) => {
                const isExpanded = expandedHuddleId === card.id;
                const hiddenInSinglePrint =
                  printingHuddleId !== null && printingHuddleId !== card.id;
                return (
                  <article
                    key={card.id}
                    className={`panel-card print-clean rounded-xl p-4 print:break-inside-avoid ${
                      hiddenInSinglePrint ? 'no-print' : ''
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <button
                        type="button"
                        aria-expanded={isExpanded}
                        onClick={() => setExpandedHuddleId(isExpanded ? null : card.id)}
                        className="flex-1 min-w-0 text-left flex items-start justify-between gap-3 cursor-pointer"
                      >
                        <div className="min-w-0 space-y-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <h3 className="text-base sm:text-lg font-bold text-[var(--text-primary)] leading-snug">
                              {card.title}
                            </h3>
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-mono font-bold badge-cyan shrink-0">
                              <Clock className="w-3 h-3" />
                              {card.durationMinutes} min
                            </span>
                            <span
                              className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold uppercase shrink-0 ${
                                card.audience === 'New Volunteer'
                                  ? 'badge-emerald'
                                  : card.audience === 'Team Tabletop'
                                    ? 'badge-amber'
                                    : 'badge-violet'
                              }`}
                            >
                              {card.audience}
                            </span>
                          </div>
                          <p
                            className={`text-xs sm:text-sm text-[var(--text-secondary)] leading-snug ${
                              isExpanded ? '' : 'line-clamp-1 print:line-clamp-none'
                            }`}
                          >
                            {card.goal}
                          </p>
                        </div>
                        <ChevronDown
                          aria-hidden="true"
                          className={`no-print w-4 h-4 mt-1 text-[var(--text-muted)] shrink-0 transition-transform ${
                            isExpanded ? 'rotate-180' : ''
                          }`}
                        />
                      </button>

                      <button
                        type="button"
                        onClick={() => handlePrintSingleHuddle(card.id)}
                        aria-label={`Print ${card.title}`}
                        className="no-print inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold console-elevated text-[var(--text-primary)] hover:border-[var(--accent-cyan)] shrink-0"
                      >
                        <Printer className="w-3.5 h-3.5 text-[var(--accent-cyan)]" />
                        <span className="hidden sm:inline">Print</span>
                      </button>
                    </div>

                    <div
                      className={`${
                        isExpanded ? '' : 'hidden print:block'
                      } pt-4 mt-3 border-t border-[var(--border-subtle)] space-y-4`}
                    >
                      <div className="console-elevated rounded-lg p-3.5 space-y-2 text-xs">
                        <div className="inline-flex items-center gap-1.5 text-[10px] font-mono font-bold uppercase tracking-wider text-[var(--text-muted)]">
                          <Wrench className="w-3.5 h-3.5 text-[var(--accent-amber)]" />
                          Gear Needed
                        </div>
                        <ul className="space-y-1 text-[var(--text-secondary)]">
                          {card.gearNeeded.map((gear) => (
                            <li key={gear} className="flex items-start gap-2">
                              <span className="w-1.5 h-1.5 rounded-full bg-[var(--accent-amber)] mt-1.5 shrink-0" />
                              <span>{gear}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      <div className="overflow-x-auto rounded-lg border border-[var(--border-subtle)]">
                        <table className="w-full text-left border-collapse text-xs min-w-[600px]">
                          <thead>
                            <tr className="bg-[var(--bg-elevated)] border-b border-[var(--border-subtle)] text-[var(--text-muted)] font-mono uppercase text-[10px]">
                              <th className="py-2.5 px-3 w-28 whitespace-nowrap">Minute</th>
                              <th className="py-2.5 px-3">What to Do &amp; Say</th>
                              <th className="py-2.5 px-3 w-64">Pass Check</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-[var(--border-subtle)]">
                            {card.steps.map((step, sIdx) => (
                              <tr
                                key={`${card.id}-step-${sIdx}`}
                                className="hover:bg-[var(--bg-elevated)]/40"
                              >
                                <td className="py-2.5 px-3 font-mono font-bold text-[var(--accent-cyan)] align-top whitespace-nowrap">
                                  {step.minute}
                                </td>
                                <td className="py-2.5 px-3 text-[var(--text-primary)] leading-relaxed align-top">
                                  {step.prompt}
                                </td>
                                <td className="py-2.5 px-3 text-[var(--emerald-text)] leading-relaxed align-top">
                                  {step.check}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>

                      <div className="rounded-lg callout-emerald px-3.5 py-3 flex items-start gap-2.5 text-xs sm:text-sm leading-relaxed">
                        <MessageSquare className="w-4 h-4 shrink-0 mt-0.5" />
                        <div>
                          <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-[var(--emerald-text)] mr-2">
                            Closing Debrief:
                          </span>
                          <span className="text-[var(--text-primary)]">{card.debriefQuestion}</span>
                        </div>
                      </div>

                      <div className="hidden print-only pt-3 border-t border-[var(--border-subtle)]">
                        <div className="grid grid-cols-3 gap-6 text-[10px] font-mono uppercase text-[var(--text-muted)] pt-3">
                          <div className="border-t border-[var(--border-subtle)] pt-1">Mentor</div>
                          <div className="border-t border-[var(--border-subtle)] pt-1">Trainee</div>
                          <div className="border-t border-[var(--border-subtle)] pt-1">Date</div>
                        </div>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          ) : (
            <div className="panel-card rounded-xl p-8 text-center space-y-2.5">
              <p className="text-sm text-[var(--text-secondary)]">
                No mentor huddle cards match this audience filter.
              </p>
              <button
                type="button"
                onClick={() => setHuddleAudience('All')}
                className="text-xs font-semibold text-[var(--accent-cyan)] hover:underline"
              >
                Show all huddle cards
              </button>
            </div>
          )}
        </section>
      )}
    </div>
  );
}
