import { useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeftRight,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  ClipboardList,
  Compass,
  Download,
  Eye,
  Headphones,
  HardDrive,
  Mic2,
  Printer,
  Radio,
  RotateCcw,
  Sliders,
  Sparkles,
  Upload,
  Zap,
} from 'lucide-react';
import type { AppView, ExperienceMode, LessonLevel, TrackId } from '../types/domain';
import type { BoothTab } from './tools/BoothTools';
import { useProgress } from '../state/ProgressContext';
import { exportProgressJson } from '../state/storage';
import { SQ5_LESSONS } from '../data/sq5Lessons';
import { FUNDAMENTALS_LESSONS } from '../data/fundamentalsLessons';
import { SIMULATOR_MISSIONS } from '../data/missions';
import { CRISIS_SCENARIOS } from '../data/scenarios';
import { GLOSSARY_ENTRIES, TRANSLATOR_ENTRIES } from '../data/boothTools';

interface DashboardProps {
  onNavigate: (
    view: AppView,
    options?: { track?: TrackId; lessonId?: string; level?: LessonLevel | 'All'; tab?: BoothTab },
  ) => void;
  onLaunchMission?: (missionId: string | null) => void;
}

const ROADMAP_STAGES: {
  stage: number;
  level: LessonLevel;
  title: string;
  description: string;
}[] = [
  {
    stage: 1,
    level: 'Absolute Basics',
    title: '1. Absolute Basics',
    description:
      'Zero-experience starting point: console tour, safe power sequence, one fader strip, Layers vs. LR/Aux, and clear tone.',
  },
  {
    stage: 2,
    level: 'Foundations',
    title: '2. Foundations',
    description:
      'Day-one SQ-5 setup, SLink stagebox I/O patching, decibel scales, and clean gain staging.',
  },
  {
    stage: 3,
    level: 'Core Operator',
    title: '3. Core Operator',
    description:
      'Sunday mixing workflow, Sends on Faders IEMs, EQ/compression, scenes, and livestream.',
  },
  {
    stage: 4,
    level: 'Technical Deep Dive',
    title: '4. Technical Deep Dive',
    description:
      'AMM automixing, feedback control, room acoustics, SQ-Drive multitrack, and system tuning.',
  },
];

const PRO_LAB_IDS = [
  'lab-pro-dual-sq-tieline',
  'lab-pro-scene-safes-deep',
  'lab-pro-fx-bus-config',
  'lab-pro-rescue-botched',
] as const;

export function Dashboard({ onNavigate, onLaunchMission }: DashboardProps) {
  const { progress, setExperienceMode, importProgress, resetAllProgress } = useProgress();
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [statusMessage, setStatusMessage] = useState<{ kind: 'ok' | 'error'; text: string } | null>(
    null,
  );
  const [confirmReset, setConfirmReset] = useState(false);
  const [deepDiveExpanded, setDeepDiveExpanded] = useState(false);

  const mode = progress.experienceMode;
  const isBeginner = mode === 'beginner';
  const isExperienced = mode === 'experienced';

  const allLessons = useMemo(() => [...SQ5_LESSONS, ...FUNDAMENTALS_LESSONS], []);
  const starterLabs = useMemo(
    () => SIMULATOR_MISSIONS.filter((m) => m.id.startsWith('lab-basic-')),
    [],
  );
  const sundayReadyLessons = useMemo(
    () => allLessons.filter((l) => l.level === 'Absolute Basics' || l.level === 'Foundations'),
    [allLessons],
  );

  const sq5Done = SQ5_LESSONS.filter((l) => progress.completedLessons.includes(l.id)).length;
  const fundDone = FUNDAMENTALS_LESSONS.filter((l) =>
    progress.completedLessons.includes(l.id),
  ).length;
  const missionsDone = SIMULATOR_MISSIONS.filter((m) =>
    progress.completedMissions.includes(m.id),
  ).length;
  const scenariosDone = CRISIS_SCENARIOS.filter((s) =>
    Boolean(progress.completedScenarios[s.id]),
  ).length;
  const goldScenarios = CRISIS_SCENARIOS.filter(
    (s) => progress.completedScenarios[s.id] === 'Gold',
  ).length;

  const sundayReadyTotal = sundayReadyLessons.length + starterLabs.length;
  const sundayReadyDone =
    sundayReadyLessons.filter((l) => progress.completedLessons.includes(l.id)).length +
    starterLabs.filter((m) => progress.completedMissions.includes(m.id)).length;
  const sundayReadyPct =
    sundayReadyTotal > 0 ? Math.round((sundayReadyDone / sundayReadyTotal) * 100) : 0;

  const totalUnits =
    SQ5_LESSONS.length +
    FUNDAMENTALS_LESSONS.length +
    SIMULATOR_MISSIONS.length +
    CRISIS_SCENARIOS.length;
  const completedUnits = sq5Done + fundDone + missionsDone + scenariosDone;
  const overallPercent = totalUnits > 0 ? Math.round((completedUnits / totalUnits) * 100) : 0;

  const sq5Percent = SQ5_LESSONS.length > 0 ? Math.round((sq5Done / SQ5_LESSONS.length) * 100) : 0;
  const fundPercent =
    FUNDAMENTALS_LESSONS.length > 0
      ? Math.round((fundDone / FUNDAMENTALS_LESSONS.length) * 100)
      : 0;
  const missionsPercent =
    SIMULATOR_MISSIONS.length > 0
      ? Math.round((missionsDone / SIMULATOR_MISSIONS.length) * 100)
      : 0;
  const scenariosPercent =
    CRISIS_SCENARIOS.length > 0
      ? Math.round((scenariosDone / CRISIS_SCENARIOS.length) * 100)
      : 0;

  const startFromZeroLessonId = useMemo(
    () => SQ5_LESSONS.find((l) => l.id === 'sq5-zero-welcome')?.id ?? SQ5_LESSONS[0]?.id,
    [],
  );

  const crashCourseSteps = useMemo(
    () => [
      {
        step: 1,
        id: 'sq5-zero-welcome',
        kind: 'lesson' as const,
        meta: '8 min read · Zero jargon',
        title: 'Step 1: Meet the Console & Safe Power On/Off',
        description:
          'Understand why the sliders move by themselves, where cables plug in, and the "Amps Last On, Amps First Off" rule.',
        cta: 'Start Step 1 Lesson',
        done: progress.completedLessons.includes('sq5-zero-welcome'),
        onSelect: () =>
          onNavigate('curriculum', {
            track: 'sq5',
            lessonId: 'sq5-zero-welcome',
            level: 'All',
          }),
      },
      {
        step: 2,
        id: 'sq5-zero-channel-strip',
        kind: 'lesson' as const,
        meta: '10 min read · 3 core buttons',
        title: 'Step 2: One Fader Strip (Mute, Sel, PAFL)',
        description:
          'Learn the single vertical column repeated 16 times across the desk so 48 channels immediately feel simple.',
        cta: 'Open Step 2 Lesson',
        done: progress.completedLessons.includes('sq5-zero-channel-strip'),
        onSelect: () =>
          onNavigate('curriculum', {
            track: 'sq5',
            lessonId: 'sq5-zero-channel-strip',
            level: 'All',
          }),
      },
      {
        step: 3,
        id: 'sq5-zero-layers-mixes',
        kind: 'lesson' as const,
        meta: '10 min read · Never get lost',
        title: 'Step 3: Layers, LR vs Aux & 3-Sec Panic Reset',
        description:
          'Master WHO hears your faders (Main Room LR vs. Musician Auxes) and how to return to home base in 3 seconds.',
        cta: 'Open Step 3 Lesson',
        done: progress.completedLessons.includes('sq5-zero-layers-mixes'),
        onSelect: () =>
          onNavigate('curriculum', {
            track: 'sq5',
            lessonId: 'sq5-zero-layers-mixes',
            level: 'All',
          }),
      },
      {
        step: 4,
        id: 'lab-basic-first-sound',
        kind: 'lab' as const,
        meta: `${SIMULATOR_MISSIONS.find((m) => m.id === 'lab-basic-first-sound')?.steps.length ?? 4} guided steps · Simulator Lab`,
        title: 'Step 4: Hands-On Practice: Unmute & First Sound',
        description:
          'Try it safely on the interactive SQ-5 simulator: switch to LR, unmute the Pastor’s mic, and raise the fader to 0 dB.',
        cta: 'Launch First-Timer Lab',
        done: progress.completedMissions.includes('lab-basic-first-sound'),
        onSelect: () => {
          if (onLaunchMission) {
            onLaunchMission('lab-basic-first-sound');
          } else {
            onNavigate('simulator');
          }
        },
      },
    ],
    [onLaunchMission, onNavigate, progress.completedLessons, progress.completedMissions],
  );

  const crashCourseDoneCount = crashCourseSteps.filter((s) => s.done).length;

  const fastTrackLessons = useMemo(
    () =>
      ['sq5-x32-transition', 'sq5-speed-ganging-library', 'sq5-deep-fx-expansion']
        .map((id) => SQ5_LESSONS.find((l) => l.id === id))
        .filter((l): l is NonNullable<typeof l> => Boolean(l)),
    [],
  );

  const proLabs = useMemo(
    () =>
      PRO_LAB_IDS.map((id) => SIMULATOR_MISSIONS.find((m) => m.id === id)).filter(
        (m): m is NonNullable<typeof m> => Boolean(m),
      ),
    [],
  );

  const stageStats = useMemo(
    () =>
      ROADMAP_STAGES.map((stage) => {
        const lessons = allLessons.filter((l) => l.level === stage.level);
        const done = lessons.filter((l) => progress.completedLessons.includes(l.id)).length;
        const pct = lessons.length > 0 ? Math.round((done / lessons.length) * 100) : 0;
        const firstLesson =
          SQ5_LESSONS.find((l) => l.level === stage.level) ??
          FUNDAMENTALS_LESSONS.find((l) => l.level === stage.level);
        return {
          ...stage,
          total: lessons.length,
          done,
          pct,
          firstLessonId: firstLesson?.id,
          firstTrack: firstLesson?.track ?? ('sq5' as TrackId),
        };
      }),
    [allLessons, progress.completedLessons],
  );

  const visibleStageStats =
    isBeginner && !deepDiveExpanded
      ? stageStats.filter((s) => s.level !== 'Technical Deep Dive')
      : stageStats;
  const hiddenDeepDiveStage = stageStats.find((s) => s.level === 'Technical Deep Dive');

  const handleSelectPersona = (nextMode: ExperienceMode) => {
    setExperienceMode(nextMode, true);
    setStatusMessage({
      kind: 'ok',
      text:
        nextMode === 'beginner'
          ? 'Switched to First-Timer path. Technical Deep Dive cards are tucked away until you want them.'
          : nextMode === 'experienced'
            ? 'Switched to SQ-5 Transition Fast-Track for experienced techs.'
            : 'Showing all beginner and experienced SQ-5 tracks together.',
    });
  };

  const handleExport = () => {
    const json = exportProgressJson(progress);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `sq5-sound-training-progress-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    setStatusMessage({ kind: 'ok', text: 'Progress JSON exported to your downloads folder.' });
  };

  const handleImportFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const ok = importProgress(String(reader.result ?? ''));
      setStatusMessage(
        ok
          ? { kind: 'ok', text: 'Progress restored from JSON backup.' }
          : {
              kind: 'error',
              text: 'Invalid progress file. Please select a valid SQ-5 training backup JSON.',
            },
      );
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  return (
    <div className="space-y-8">
      <div className="no-print space-y-8">
        {!progress.personaSelected ? (
          <section className="panel-card rounded-2xl p-6 sm:p-7 space-y-5 border-[var(--accent-cyan)]/40">
            <div className="space-y-1.5">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-[11px] font-mono font-semibold uppercase tracking-wider badge-cyan">
                <Compass className="w-3.5 h-3.5" />
                <span>Choose Your Starting Path</span>
              </div>
              <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-[var(--text-primary)]">
                Where are you starting from today?
              </h2>
              <p className="text-sm text-[var(--text-secondary)]">
                We tailor your home screen and course order to match your background. You can switch
                anytime in the header.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <button
                type="button"
                onClick={() => handleSelectPersona('beginner')}
                className="console-elevated rounded-xl p-5 text-left border border-[var(--accent-emerald)]/40 hover:border-[var(--accent-emerald)] transition-all group space-y-3"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-mono font-semibold badge-emerald">
                    <Sparkles className="w-3.5 h-3.5" />
                    Zero Experience Needed
                  </span>
                  <ArrowRight className="w-4 h-4 text-[var(--accent-emerald)] group-hover:translate-x-0.5 transition-transform" />
                </div>
                <h3 className="text-lg font-bold text-[var(--text-primary)]">
                  I&apos;m New to Sound &amp; the SQ-5
                </h3>
                <p className="text-xs sm:text-sm text-[var(--text-secondary)] leading-relaxed">
                  Opens with the 4-Step First-Timer Crash Course, Hear It Lab, sermon &amp; media
                  walkthroughs, and a calm Sunday-Ready badge while tucking away dense deep-dives.
                </p>
              </button>

              <button
                type="button"
                onClick={() => handleSelectPersona('experienced')}
                className="console-elevated rounded-xl p-5 text-left border border-[var(--accent-cyan)]/40 hover:border-[var(--accent-cyan)] transition-all group space-y-3"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-mono font-semibold badge-cyan">
                    <Zap className="w-3.5 h-3.5" />
                    X32 / M32 / Qu / Yamaha / Analog
                  </span>
                  <ArrowRight className="w-4 h-4 text-[var(--accent-cyan)] group-hover:translate-x-0.5 transition-transform" />
                </div>
                <h3 className="text-lg font-bold text-[var(--text-primary)]">
                  I Know Sound — Transitioning to SQ-5
                </h3>
                <p className="text-xs sm:text-sm text-[var(--text-secondary)] leading-relaxed">
                  Skips 101 basics and opens directly to the SQ-5 Fast-Track: Console Translator
                  Matrix, Lessons 15–17, 4 transition labs, and the Free-Play Sandbox.
                </p>
              </button>
            </div>
          </section>
        ) : (
          <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-2.5 rounded-xl panel-card">
            <div className="flex items-center gap-2 text-xs text-[var(--text-secondary)]">
              <span className="font-mono uppercase tracking-wider text-[10px] font-semibold text-[var(--text-muted)]">
                Path:
              </span>
              <span className="font-semibold text-[var(--text-primary)]">
                {isBeginner
                  ? 'New to Sound & the SQ-5'
                  : isExperienced
                    ? 'Transitioning to SQ-5'
                    : 'All Modules'}
              </span>
            </div>
            <div
              className="flex items-center gap-1 p-0.5 rounded-lg bg-[var(--bg-elevated)] border border-[var(--border-subtle)]"
              role="group"
              aria-label="Switch learning path"
            >
              {(
                [
                  { id: 'beginner', label: 'New Volunteer' },
                  { id: 'experienced', label: 'SQ-5 Transition' },
                  { id: 'all', label: 'All' },
                ] as const
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  aria-pressed={mode === opt.id}
                  onClick={() => handleSelectPersona(opt.id)}
                  className={`px-2.5 py-1 rounded-md text-xs font-semibold transition-colors ${
                    mode === opt.id
                      ? 'bg-[var(--bg-surface)] text-[var(--accent-cyan)] shadow-sm'
                      : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>
        )}

        <section className="panel-card rounded-2xl p-6 sm:p-8 lg:p-10 relative overflow-hidden">
          <div className="pointer-events-none absolute -top-24 -right-24 w-80 h-80 rounded-full bg-[var(--accent-cyan)]/6 blur-3xl" />

          <div className="relative grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-8 space-y-4">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-[11px] font-mono font-semibold tracking-wider uppercase badge-cyan">
                <Compass className="w-3.5 h-3.5" />
                <span>
                  {isExperienced
                    ? 'Fast-Track · Experienced Techs'
                    : 'Start Here · Volunteer Audio Academy'}
                </span>
              </div>

              <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-[var(--text-primary)] leading-[1.15]">
                {isExperienced
                  ? 'Transition Fast to the Allen & Heath SQ-5'
                  : 'Master the Allen & Heath SQ-5 for Sunday Morning'}
              </h1>

              <p className="text-base text-[var(--text-secondary)] leading-relaxed max-w-2xl">
                {isExperienced
                  ? 'Translate your X32/M32, Qu, Yamaha, or analog instincts straight into SQ-5 workflows: 3-tier scene locks, Mix Select keys, -18 dBFS compressor scaling, and 96 kHz expansion.'
                  : 'Built for both first-time volunteers stepping behind the console and experienced church audio engineers sharpening their craft. Follow the structured courses, practice live on the interactive SQ-5 simulator, and drill real Sunday emergencies at your own pace.'}
              </p>

              <p className="inline-flex items-start sm:items-center gap-2 text-xs sm:text-sm text-[var(--text-secondary)]">
                <CheckCircle2 className="w-4 h-4 text-[var(--accent-emerald)] shrink-0 mt-0.5 sm:mt-0" />
                <span>
                  All quizzes are optional — read, listen, practice in the simulator, or flow
                  between lessons in any order.
                </span>
              </p>

              <div className="pt-2 flex flex-wrap items-center gap-3">
                {isExperienced ? (
                  <>
                    <button
                      type="button"
                      onClick={() =>
                        onNavigate('curriculum', {
                          track: 'sq5',
                          lessonId: 'sq5-x32-transition',
                          level: 'All',
                        })
                      }
                      className="inline-flex items-center gap-2 px-5 py-3 rounded-xl text-sm font-semibold bg-[var(--accent-cyan)] text-slate-950 hover:brightness-110 transition-all shadow-sm"
                    >
                      <span>Open Transition Guide (Lesson 15)</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        if (onLaunchMission) {
                          onLaunchMission('sandbox');
                        } else {
                          onNavigate('simulator');
                        }
                      }}
                      className="inline-flex items-center gap-2 px-5 py-3 rounded-xl text-sm font-semibold console-elevated text-[var(--text-primary)] hover:border-[var(--accent-cyan)]/60 transition-colors"
                    >
                      <Sliders className="w-4 h-4 text-[var(--accent-cyan)]" />
                      <span>SQ-5 Free-Play Sandbox</span>
                    </button>
                  </>
                ) : (
                  <>
                    <button
                      type="button"
                      onClick={() =>
                        onNavigate('curriculum', {
                          track: 'sq5',
                          lessonId: startFromZeroLessonId,
                          level: 'All',
                        })
                      }
                      className="inline-flex items-center gap-2 px-5 py-3 rounded-xl text-sm font-semibold bg-[var(--accent-cyan)] text-slate-950 hover:brightness-110 transition-all shadow-sm"
                    >
                      <span>Start From Zero: First Time at the SQ-5</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onNavigate('simulator')}
                      className="inline-flex items-center gap-2 px-5 py-3 rounded-xl text-sm font-semibold console-elevated text-[var(--text-primary)] hover:border-[var(--accent-cyan)]/60 transition-colors"
                    >
                      <Sliders className="w-4 h-4 text-[var(--accent-cyan)]" />
                      <span>Open SQ-5 Simulator</span>
                    </button>
                  </>
                )}
              </div>
            </div>

            <div className="lg:col-span-4">
              <div className="console-elevated rounded-xl p-5 space-y-4">
                <div className="flex items-baseline justify-between gap-2">
                  <span className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                    {isBeginner ? 'Sunday-Ready Operator' : 'Overall Readiness'}
                  </span>
                  <span
                    className={`text-2xl font-bold font-mono ${
                      isBeginner ? 'text-[var(--accent-emerald)]' : 'text-[var(--accent-cyan)]'
                    }`}
                  >
                    {isBeginner ? sundayReadyPct : overallPercent}%
                  </span>
                </div>

                <div className="w-full h-2.5 rounded-full bg-[var(--bg-surface)] overflow-hidden">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-[var(--accent-cyan)] to-[var(--accent-emerald)] transition-all duration-500"
                    style={{ width: `${isBeginner ? sundayReadyPct : overallPercent}%` }}
                  />
                </div>

                <div className="flex items-center justify-between text-xs text-[var(--text-secondary)]">
                  <span>
                    <strong className="text-[var(--text-primary)] font-semibold">
                      {isBeginner ? sundayReadyDone : completedUnits}
                    </strong>{' '}
                    of {isBeginner ? sundayReadyTotal : totalUnits}{' '}
                    {isBeginner ? 'core modules' : 'modules'} complete
                  </span>
                  <span className="font-mono text-[11px] text-[var(--text-muted)]">
                    {isBeginner ? `Full: ${overallPercent}%` : 'Self-Paced'}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-2 pt-2 border-t border-[var(--border-subtle)] text-xs">
                  <div className="flex items-center justify-between px-2.5 py-1.5 rounded-lg bg-[var(--bg-surface)]">
                    <span className="text-[var(--text-muted)]">Lessons</span>
                    <span className="font-mono font-semibold text-[var(--text-primary)]">
                      {sq5Done + fundDone}/{allLessons.length}
                    </span>
                  </div>
                  <div className="flex items-center justify-between px-2.5 py-1.5 rounded-lg bg-[var(--bg-surface)]">
                    <span className="text-[var(--text-muted)]">Labs &amp; Drills</span>
                    <span className="font-mono font-semibold text-[var(--text-primary)]">
                      {missionsDone + scenariosDone}/
                      {SIMULATOR_MISSIONS.length + CRISIS_SCENARIOS.length}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section
          className="panel-card rounded-2xl p-4 sm:p-5 space-y-3"
          aria-label="How do you want to learn today?"
        >
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2 className="text-sm sm:text-base font-bold text-[var(--text-primary)]">
              How Do You Want to Learn Today?
            </h2>
            <span className="text-xs text-[var(--text-muted)]">
              Pick whichever style fits your brain right now.
            </span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <button
              type="button"
              onClick={() =>
                onNavigate('curriculum', {
                  track: 'fundamentals',
                  lessonId: 'fund-zero-feel-sound',
                  level: 'All',
                })
              }
              className="console-elevated rounded-xl p-3.5 text-left border border-[var(--border-subtle)] hover:border-[var(--accent-cyan)] transition-all group flex items-start gap-3"
            >
              <span className="w-9 h-9 rounded-lg badge-cyan flex items-center justify-center shrink-0">
                <Headphones className="w-4 h-4" />
              </span>
              <span className="min-w-0 space-y-0.5">
                <span className="block text-sm font-bold text-[var(--text-primary)] group-hover:text-[var(--accent-cyan)] transition-colors">
                  Hear It
                </span>
                <span className="block text-xs text-[var(--text-secondary)] leading-snug">
                  Ear-Training Lab in Live Sound Lesson 3
                </span>
              </span>
            </button>

            <button
              type="button"
              onClick={() =>
                onNavigate('curriculum', {
                  track: 'sq5',
                  lessonId: 'sq5-zero-welcome',
                  level: 'All',
                })
              }
              className="console-elevated rounded-xl p-3.5 text-left border border-[var(--border-subtle)] hover:border-[var(--accent-emerald)] transition-all group flex items-start gap-3"
            >
              <span className="w-9 h-9 rounded-lg badge-emerald flex items-center justify-center shrink-0">
                <Eye className="w-4 h-4" />
              </span>
              <span className="min-w-0 space-y-0.5">
                <span className="block text-sm font-bold text-[var(--text-primary)] group-hover:text-[var(--accent-emerald)] transition-colors">
                  See It
                </span>
                <span className="block text-xs text-[var(--text-secondary)] leading-snug">
                  Interactive SQ-5 Panel Tour (Lesson 1)
                </span>
              </span>
            </button>

            <button
              type="button"
              onClick={() => {
                if (onLaunchMission) {
                  onLaunchMission('lab-basic-first-sound');
                } else {
                  onNavigate('simulator');
                }
              }}
              className="console-elevated rounded-xl p-3.5 text-left border border-[var(--border-subtle)] hover:border-[var(--accent-amber)] transition-all group flex items-start gap-3"
            >
              <span className="w-9 h-9 rounded-lg badge-amber flex items-center justify-center shrink-0">
                <Sliders className="w-4 h-4" />
              </span>
              <span className="min-w-0 space-y-0.5">
                <span className="block text-sm font-bold text-[var(--text-primary)] group-hover:text-[var(--accent-amber)] transition-colors">
                  Do It
                </span>
                <span className="block text-xs text-[var(--text-secondary)] leading-snug">
                  Hands-on First Sound Simulator Lab
                </span>
              </span>
            </button>

            <button
              type="button"
              onClick={() => onNavigate('tools', { tab: 'cheat-sheet' })}
              className="console-elevated rounded-xl p-3.5 text-left border border-[var(--border-subtle)] hover:border-[var(--violet-border)] transition-all group flex items-start gap-3"
            >
              <span className="w-9 h-9 rounded-lg badge-violet flex items-center justify-center shrink-0">
                <Printer className="w-4 h-4" />
              </span>
              <span className="min-w-0 space-y-0.5">
                <span className="block text-sm font-bold text-[var(--text-primary)] group-hover:text-[var(--violet-text)] transition-colors">
                  Read &amp; Print
                </span>
                <span className="block text-xs text-[var(--text-secondary)] leading-snug">
                  1-Page Pocket Card &amp; Booth Tools
                </span>
              </span>
            </button>
          </div>
        </section>

        <button
          type="button"
          onClick={() => onNavigate('tools', { tab: 'ear-lab' })}
          className="w-full panel-card rounded-2xl p-5 sm:p-6 border-[var(--accent-cyan)]/35 hover:border-[var(--accent-cyan)]/70 transition-all group flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-left"
        >
          <div className="flex items-start sm:items-center gap-4 min-w-0">
            <span className="w-11 h-11 rounded-xl badge-cyan flex items-center justify-center shrink-0">
              <Headphones className="w-5 h-5" />
            </span>
            <div className="space-y-1 min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-base font-bold text-[var(--text-primary)] group-hover:text-[var(--accent-cyan)] transition-colors">
                  Audio Listening Lab
                </h2>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-semibold uppercase tracking-wider badge-cyan">
                  Headphones · 5 Modes
                </span>
              </div>
              <p className="text-xs sm:text-sm text-[var(--text-secondary)] leading-relaxed">
                Practice with Compare A/B, EQ/Feedback Quiz, Symptom Matcher, and Fix-It console
                challenges — jump straight into Booth Tools&apos; ear-training studio.
              </p>
            </div>
          </div>

          <span className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold badge-cyan group-hover:brightness-110 transition-all shrink-0 self-start sm:self-center">
            <span>Open Audio Lab</span>
            <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
          </span>
        </button>

        {(isExperienced || mode === 'all') && (
          <section className="panel-card rounded-2xl p-5 sm:p-6 lg:p-7 border-[var(--accent-cyan)]/40 space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
              <div className="space-y-1.5">
                <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-mono font-semibold uppercase tracking-wider badge-cyan">
                  <Zap className="w-3.5 h-3.5" />
                  <span>SQ-5 Fast-Track</span>
                </div>
                <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-[var(--text-primary)]">
                  SQ-5 Fast-Track (Coming from X32 / M32 / Qu / Yamaha / Analog)
                </h2>
                <p className="text-sm text-[var(--text-secondary)] max-w-3xl">
                  Skip the 101 fundamentals and jump straight into the differences that trip up
                  experienced techs on Sunday morning.
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('tools', { tab: 'translator' })}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold badge-violet hover:brightness-110 transition-all shrink-0 self-start sm:self-auto"
              >
                <ArrowLeftRight className="w-3.5 h-3.5" />
                <span>Console Translator Matrix ({TRANSLATOR_ENTRIES.length} rows)</span>
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {fastTrackLessons.map((lesson) => {
                const done = progress.completedLessons.includes(lesson.id);
                return (
                  <button
                    key={lesson.id}
                    type="button"
                    onClick={() =>
                      onNavigate('curriculum', {
                        track: lesson.track,
                        lessonId: lesson.id,
                        level: 'All',
                      })
                    }
                    className={`console-elevated rounded-xl p-4 text-left flex flex-col justify-between gap-3 border transition-all group ${
                      done
                        ? 'border-[var(--accent-emerald)]/45 hover:border-[var(--accent-emerald)]'
                        : 'border-[var(--border-subtle)] hover:border-[var(--accent-cyan)]/65'
                    }`}
                  >
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between gap-2 text-[10px] font-mono">
                        <span className="badge-cyan px-2 py-0.5 rounded font-bold">
                          Lesson {lesson.order}
                        </span>
                        {done ? (
                          <span className="badge-emerald px-2 py-0.5 rounded-full font-semibold">
                            Done
                          </span>
                        ) : (
                          <span className="text-[var(--text-muted)]">
                            {lesson.estimatedMinutes} min
                          </span>
                        )}
                      </div>
                      <h3 className="text-sm font-bold text-[var(--text-primary)] group-hover:text-[var(--accent-cyan)] transition-colors leading-snug">
                        {lesson.title}
                      </h3>
                      <p className="text-xs text-[var(--text-secondary)] line-clamp-2 leading-relaxed">
                        {lesson.subtitle}
                      </p>
                    </div>
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--accent-cyan)]">
                      {done ? 'Review Lesson' : 'Open Lesson'}
                      <ArrowRight className="w-3.5 h-3.5" />
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 pt-1">
              {proLabs.map((lab) => {
                const done = progress.completedMissions.includes(lab.id);
                return (
                  <button
                    key={lab.id}
                    type="button"
                    onClick={() => {
                      if (onLaunchMission) {
                        onLaunchMission(lab.id);
                      } else {
                        onNavigate('simulator');
                      }
                    }}
                    className={`rounded-xl p-3.5 text-left border transition-all flex flex-col justify-between gap-2 ${
                      done
                        ? 'bg-[var(--accent-emerald)]/8 border-[var(--accent-emerald)]/40'
                        : 'bg-[var(--bg-elevated)] border-[var(--border-subtle)] hover:border-[var(--accent-amber)]/60'
                    }`}
                  >
                    <div className="space-y-1">
                      <div className="flex items-center justify-between text-[10px] font-mono">
                        <span className="badge-amber px-1.5 py-0.5 rounded font-semibold">
                          Transition Lab
                        </span>
                        {done && (
                          <CheckCircle2 className="w-3.5 h-3.5 text-[var(--accent-emerald)]" />
                        )}
                      </div>
                      <div className="text-xs font-bold text-[var(--text-primary)] leading-snug">
                        {lab.title}
                      </div>
                    </div>
                    <span className="text-[11px] font-semibold text-[var(--accent-amber)]">
                      Launch →
                    </span>
                  </button>
                );
              })}

              <button
                type="button"
                onClick={() => {
                  if (onLaunchMission) {
                    onLaunchMission('sandbox');
                  } else {
                    onNavigate('simulator');
                  }
                }}
                className="rounded-xl p-3.5 text-left border border-[var(--accent-cyan)]/45 bg-[var(--accent-cyan)]/8 hover:bg-[var(--accent-cyan)]/14 transition-all flex flex-col justify-between gap-2"
              >
                <div className="space-y-1">
                  <div className="flex items-center justify-between text-[10px] font-mono">
                    <span className="badge-cyan px-1.5 py-0.5 rounded font-semibold">
                      Free-Play
                    </span>
                    <Sliders className="w-3.5 h-3.5 text-[var(--accent-cyan)]" />
                  </div>
                  <div className="text-xs font-bold text-[var(--text-primary)] leading-snug">
                    SQ-5 Free-Play Sandbox
                  </div>
                </div>
                <span className="text-[11px] font-semibold text-[var(--accent-cyan)]">
                  Explore Console →
                </span>
              </button>
            </div>
          </section>
        )}

        {(isBeginner || mode === 'all') && (
          <section className="panel-card rounded-2xl p-5 sm:p-6 lg:p-7 border-[var(--accent-emerald)]/35 space-y-5 relative overflow-hidden">
            <div className="pointer-events-none absolute -bottom-24 -left-24 w-72 h-72 rounded-full bg-[var(--accent-emerald)]/6 blur-3xl" />

            <div className="relative flex flex-col sm:flex-row sm:items-end justify-between gap-3">
              <div className="space-y-1.5">
                <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-mono font-semibold uppercase tracking-wider badge-emerald">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Zero Experience Needed · Brand-New Volunteer Path</span>
                </div>
                <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-[var(--text-primary)]">
                  Never Touched the SQ-5? 4-Step First-Timer Crash Course
                </h2>
                <p className="text-sm text-[var(--text-secondary)] max-w-3xl">
                  No audio background? Start right here. Follow these four bite-sized steps in order
                  to go from staring at a sea of buttons to confidently bringing up your first
                  microphone.
                </p>
              </div>

              <span
                className={`shrink-0 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-mono font-semibold ${
                  crashCourseDoneCount === crashCourseSteps.length
                    ? 'badge-emerald'
                    : 'bg-[var(--bg-elevated)] text-[var(--text-secondary)] border border-[var(--border-subtle)]'
                }`}
              >
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>
                  {crashCourseDoneCount}/{crashCourseSteps.length} Complete
                </span>
              </span>
            </div>

            <div className="relative grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {crashCourseSteps.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={item.onSelect}
                  className={`console-elevated rounded-xl p-4 sm:p-5 text-left transition-all group flex flex-col justify-between gap-4 border ${
                    item.done
                      ? 'border-[var(--accent-emerald)]/45 hover:border-[var(--accent-emerald)]'
                      : 'border-[var(--border-subtle)] hover:border-[var(--accent-cyan)]/65'
                  }`}
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`inline-flex items-center justify-center w-7 h-7 rounded-lg font-mono text-xs font-bold ${
                          item.done
                            ? 'badge-emerald'
                            : item.kind === 'lab'
                              ? 'badge-amber'
                              : 'badge-cyan'
                        }`}
                      >
                        {item.step}
                      </span>

                      {item.done ? (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold badge-emerald">
                          <CheckCircle2 className="w-3 h-3" />
                          <span>Done</span>
                        </span>
                      ) : (
                        <span className="text-[10px] font-mono text-[var(--text-muted)]">
                          {item.meta}
                        </span>
                      )}
                    </div>

                    <div className="space-y-1.5">
                      <h3 className="text-sm font-bold text-[var(--text-primary)] group-hover:text-[var(--accent-cyan)] transition-colors leading-snug">
                        {item.title}
                      </h3>
                      <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
                        {item.description}
                      </p>
                    </div>
                  </div>

                  <div
                    className={`inline-flex items-center gap-1.5 text-xs font-semibold pt-2 border-t border-[var(--border-subtle)] ${
                      item.done
                        ? 'text-[var(--accent-emerald)]'
                        : item.kind === 'lab'
                          ? 'text-[var(--accent-amber)]'
                          : 'text-[var(--accent-cyan)]'
                    }`}
                  >
                    <span>{item.done ? 'Review Again' : item.cta}</span>
                    <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                  </div>
                </button>
              ))}
            </div>

            <div className="relative grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
              <button
                type="button"
                onClick={() =>
                  onNavigate('curriculum', {
                    track: 'fundamentals',
                    lessonId: 'fund-zero-feel-sound',
                    level: 'All',
                  })
                }
                className="flex items-center justify-between gap-3 px-4 py-3 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-subtle)] hover:border-[var(--accent-emerald)]/60 transition-colors text-left"
              >
                <span className="flex items-center gap-3 min-w-0">
                  <span className="w-8 h-8 rounded-lg badge-emerald flex items-center justify-center shrink-0">
                    <Headphones className="w-4 h-4" />
                  </span>
                  <span className="min-w-0">
                    <span className="block text-xs font-bold text-[var(--text-primary)]">
                      Hear It Lab!
                    </span>
                    <span className="block text-[11px] text-[var(--text-secondary)] truncate">
                      Volume, pitch, tone &amp; mud before decibel math
                    </span>
                  </span>
                </span>
                <ArrowRight className="w-4 h-4 text-[var(--accent-emerald)] shrink-0" />
              </button>

              <button
                type="button"
                onClick={() =>
                  onNavigate('curriculum', {
                    track: 'fundamentals',
                    lessonId: 'fund-zero-sermon-media',
                    level: 'All',
                  })
                }
                className="flex items-center justify-between gap-3 px-4 py-3 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-subtle)] hover:border-[var(--accent-cyan)]/60 transition-colors text-left"
              >
                <span className="flex items-center gap-3 min-w-0">
                  <span className="w-8 h-8 rounded-lg badge-cyan flex items-center justify-center shrink-0">
                    <Mic2 className="w-4 h-4" />
                  </span>
                  <span className="min-w-0">
                    <span className="block text-xs font-bold text-[var(--text-primary)]">
                      Sermon &amp; Media!
                    </span>
                    <span className="block text-[11px] text-[var(--text-secondary)] truncate">
                      Simple guide for pastor mics, announcements &amp; videos
                    </span>
                  </span>
                </span>
                <ArrowRight className="w-4 h-4 text-[var(--accent-cyan)] shrink-0" />
              </button>
            </div>
          </section>
        )}

        <section className="space-y-3.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-lg font-semibold tracking-tight text-[var(--text-primary)]">
                4-Stage Learning Roadmap
              </h2>
              <p className="text-sm text-[var(--text-secondary)]">
                Progress from absolute-beginner booth confidence to full sanctuary system mastery.
                Click any stage to filter courses.
              </p>
            </div>

            {isBeginner && hiddenDeepDiveStage && (
              <button
                type="button"
                onClick={() => setDeepDiveExpanded((v) => !v)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold console-elevated text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--accent-amber)]/50 transition-colors"
              >
                <ChevronDown
                  className={`w-3.5 h-3.5 transition-transform ${
                    deepDiveExpanded ? 'rotate-180' : ''
                  }`}
                />
                <span>
                  {deepDiveExpanded
                    ? 'Hide Technical Deep Dive'
                    : `Show Technical Deep Dive (${hiddenDeepDiveStage.done}/${hiddenDeepDiveStage.total})`}
                </span>
              </button>
            )}
          </div>

          <div
            className={`grid grid-cols-1 md:grid-cols-2 ${
              visibleStageStats.length === 3 ? 'lg:grid-cols-3' : 'lg:grid-cols-4'
            } gap-4`}
          >
            {visibleStageStats.map((stage, idx) => {
              const isComplete = stage.total > 0 && stage.done === stage.total;
              const isBasics = stage.level === 'Absolute Basics';
              return (
                <button
                  key={stage.level}
                  type="button"
                  onClick={() =>
                    onNavigate('curriculum', {
                      track: stage.firstTrack,
                      level: stage.level,
                      lessonId: stage.firstLessonId,
                    })
                  }
                  className={`panel-card rounded-xl p-5 text-left transition-all group flex flex-col justify-between gap-4 relative ${
                    isBasics
                      ? 'border-[var(--accent-emerald)]/35 hover:border-[var(--accent-emerald)]/70'
                      : 'hover:border-[var(--accent-cyan)]/60'
                  }`}
                >
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`inline-flex items-center gap-1.5 text-[11px] font-mono font-semibold uppercase tracking-wider ${
                          isBasics ? 'text-[var(--accent-emerald)]' : 'text-[var(--accent-cyan)]'
                        }`}
                      >
                        <span>{isBasics ? 'Start Here' : `Stage ${stage.stage}`}</span>
                        {idx < visibleStageStats.length - 1 && (
                          <ChevronRight className="w-3.5 h-3.5 text-[var(--text-muted)] hidden lg:inline" />
                        )}
                      </span>
                      {isComplete ? (
                        <span className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--accent-emerald)]">
                          <CheckCircle2 className="w-3.5 h-3.5" /> Complete
                        </span>
                      ) : (
                        <span className="text-xs font-mono font-semibold text-[var(--text-secondary)]">
                          {stage.done}/{stage.total} lessons
                        </span>
                      )}
                    </div>

                    <h3
                      className={`text-base font-bold text-[var(--text-primary)] transition-colors ${
                        isBasics
                          ? 'group-hover:text-[var(--accent-emerald)]'
                          : 'group-hover:text-[var(--accent-cyan)]'
                      }`}
                    >
                      {stage.title}
                    </h3>
                    <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
                      {stage.description}
                    </p>
                  </div>

                  <div className="space-y-1.5">
                    <div className="w-full h-1.5 rounded-full bg-[var(--bg-elevated)] overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all duration-300"
                        style={{
                          width: `${stage.pct}%`,
                          backgroundColor:
                            isComplete || isBasics ? 'var(--accent-emerald)' : 'var(--accent-cyan)',
                        }}
                      />
                    </div>
                    <div className="flex items-center justify-between text-[11px] text-[var(--text-muted)]">
                      <span>Filter {stage.level}</span>
                      <span className="font-mono font-semibold text-[var(--text-secondary)]">
                        {stage.pct}%
                      </span>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        <section className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <button
              type="button"
              onClick={() => onNavigate('curriculum', { track: 'sq5', level: 'All' })}
              className="panel-card rounded-2xl p-6 text-left hover:border-[var(--accent-cyan)]/60 transition-all group flex flex-col justify-between gap-5"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-3">
                  <div className="inline-flex items-center gap-2.5">
                    <div className="w-10 h-10 rounded-xl badge-cyan flex items-center justify-center">
                      <Radio className="w-5 h-5" />
                    </div>
                    <div>
                      <div className="text-[11px] font-mono uppercase tracking-wider text-[var(--accent-cyan)] font-semibold">
                        Course Track 01
                      </div>
                      <h3 className="text-lg font-bold text-[var(--text-primary)] group-hover:text-[var(--accent-cyan)] transition-colors">
                        SQ-5 From Scratch
                      </h3>
                    </div>
                  </div>
                  <span className="px-2.5 py-1 rounded-full text-xs font-mono font-semibold bg-[var(--bg-elevated)] text-[var(--text-secondary)] border border-[var(--border-subtle)]">
                    {SQ5_LESSONS.length} Lessons
                  </span>
                </div>

                <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
                  Complete console mastery from unboxing and firmware to SLink stagebox patching,
                  Sends on Faders IEMs, AMM speaking mics, Scenes, SoftKeys, and SQ-Drive multitrack
                  recording.
                </p>
              </div>

              <div className="space-y-3">
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-[var(--text-muted)]">
                      {sq5Done} of {SQ5_LESSONS.length} completed
                    </span>
                    <span className="font-mono font-semibold text-[var(--text-primary)]">
                      {sq5Percent}%
                    </span>
                  </div>
                  <div className="w-full h-2 rounded-full bg-[var(--bg-elevated)] overflow-hidden">
                    <div
                      className="h-full rounded-full bg-[var(--accent-cyan)] transition-all duration-300"
                      style={{ width: `${sq5Percent}%` }}
                    />
                  </div>
                </div>

                <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--accent-cyan)]">
                  <span>Open SQ-5 Master Course</span>
                  <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                </div>
              </div>
            </button>

            <button
              type="button"
              onClick={() => onNavigate('curriculum', { track: 'fundamentals', level: 'All' })}
              className="panel-card rounded-2xl p-6 text-left hover:border-[var(--accent-emerald)]/60 transition-all group flex flex-col justify-between gap-5"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-3">
                  <div className="inline-flex items-center gap-2.5">
                    <div className="w-10 h-10 rounded-xl badge-emerald flex items-center justify-center">
                      <BookOpen className="w-5 h-5" />
                    </div>
                    <div>
                      <div className="text-[11px] font-mono uppercase tracking-wider text-[var(--accent-emerald)] font-semibold">
                        Course Track 02
                      </div>
                      <h3 className="text-lg font-bold text-[var(--text-primary)] group-hover:text-[var(--accent-emerald)] transition-colors">
                        Live Sound Technical
                      </h3>
                    </div>
                  </div>
                  <span className="px-2.5 py-1 rounded-full text-xs font-mono font-semibold bg-[var(--bg-elevated)] text-[var(--text-secondary)] border border-[var(--border-subtle)]">
                    {FUNDAMENTALS_LESSONS.length} Lessons
                  </span>
                </div>

                <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
                  Essential audio engineering foundations: dBFS/dBu/SPL math, gain structure,
                  surgical parametric EQ, compression &amp; gating, ringing out feedback, sanctuary
                  acoustics, and broadcast mixing.
                </p>
              </div>

              <div className="space-y-3">
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-[var(--text-muted)]">
                      {fundDone} of {FUNDAMENTALS_LESSONS.length} completed
                    </span>
                    <span className="font-mono font-semibold text-[var(--text-primary)]">
                      {fundPercent}%
                    </span>
                  </div>
                  <div className="w-full h-2 rounded-full bg-[var(--bg-elevated)] overflow-hidden">
                    <div
                      className="h-full rounded-full bg-[var(--accent-emerald)] transition-all duration-300"
                      style={{ width: `${fundPercent}%` }}
                    />
                  </div>
                </div>

                <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--accent-emerald)]">
                  <span>Open Live Sound Technical</span>
                  <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                </div>
              </div>
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <button
              type="button"
              onClick={() => onNavigate('simulator')}
              className="panel-card rounded-2xl p-6 text-left hover:border-[var(--accent-amber)]/60 transition-all group flex flex-col justify-between gap-5"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-3">
                  <div className="inline-flex items-center gap-2.5">
                    <div className="w-10 h-10 rounded-xl badge-amber flex items-center justify-center">
                      <Sliders className="w-5 h-5" />
                    </div>
                    <div>
                      <div className="text-[11px] font-mono uppercase tracking-wider text-[var(--accent-amber)] font-semibold">
                        Hands-On Practice
                      </div>
                      <h3 className="text-lg font-bold text-[var(--text-primary)] group-hover:text-[var(--accent-amber)] transition-colors">
                        SQ-5 Hands-On Labs
                      </h3>
                    </div>
                  </div>
                  <span className="px-2.5 py-1 rounded-full text-xs font-mono font-semibold bg-[var(--bg-elevated)] text-[var(--text-secondary)] border border-[var(--border-subtle)]">
                    {SIMULATOR_MISSIONS.length} Labs
                  </span>
                </div>

                <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
                  Practice on a 12-channel interactive SQ-5 console with live meters, touchscreen
                  tabs, Sends on Faders, I/O matrix, AMM, and guided Sunday troubleshooting puzzles.
                </p>
              </div>

              <div className="space-y-3">
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-[var(--text-muted)]">
                      {missionsDone} of {SIMULATOR_MISSIONS.length} labs completed
                    </span>
                    <span className="font-mono font-semibold text-[var(--text-primary)]">
                      {missionsPercent}%
                    </span>
                  </div>
                  <div className="w-full h-2 rounded-full bg-[var(--bg-elevated)] overflow-hidden">
                    <div
                      className="h-full rounded-full bg-[var(--accent-amber)] transition-all duration-300"
                      style={{ width: `${missionsPercent}%` }}
                    />
                  </div>
                </div>

                <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--accent-amber)]">
                  <span>Launch SQ-5 Simulator</span>
                  <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                </div>
              </div>
            </button>

            <button
              type="button"
              onClick={() => onNavigate('drills')}
              className="panel-card rounded-2xl p-6 text-left hover:border-[var(--accent-crimson)]/60 transition-all group flex flex-col justify-between gap-5"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-3">
                  <div className="inline-flex items-center gap-2.5">
                    <div className="w-10 h-10 rounded-xl badge-rose flex items-center justify-center">
                      <AlertTriangle className="w-5 h-5" />
                    </div>
                    <div>
                      <div className="text-[11px] font-mono uppercase tracking-wider text-[var(--accent-crimson)] font-semibold">
                        Decision Training
                      </div>
                      <h3 className="text-lg font-bold text-[var(--text-primary)] group-hover:text-[var(--accent-crimson)] transition-colors">
                        Sunday Crisis Drills
                      </h3>
                    </div>
                  </div>
                  <span className="px-2.5 py-1 rounded-full text-xs font-mono font-semibold bg-[var(--bg-elevated)] text-[var(--text-secondary)] border border-[var(--border-subtle)]">
                    {CRISIS_SCENARIOS.length} Drills
                  </span>
                </div>

                <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
                  Build calm instincts under live-service pressure: dead wireless pastor mics,
                  runaway sanctuary feedback, missing livestream audio, and scene-recall
                  emergencies.
                </p>
              </div>

              <div className="space-y-3">
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-[var(--text-muted)]">
                      {scenariosDone} of {CRISIS_SCENARIOS.length} completed ({goldScenarios} Gold)
                    </span>
                    <span className="font-mono font-semibold text-[var(--text-primary)]">
                      {scenariosPercent}%
                    </span>
                  </div>
                  <div className="w-full h-2 rounded-full bg-[var(--bg-elevated)] overflow-hidden">
                    <div
                      className="h-full rounded-full bg-[var(--accent-crimson)] transition-all duration-300"
                      style={{ width: `${scenariosPercent}%` }}
                    />
                  </div>
                </div>

                <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--accent-crimson)]">
                  <span>Start a Crisis Drill</span>
                  <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                </div>
              </div>
            </button>
          </div>

          <div className="panel-card rounded-2xl p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-start sm:items-center gap-4">
              <div className="w-11 h-11 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-subtle)] flex items-center justify-center shrink-0 text-[var(--accent-cyan)]">
                <ClipboardList className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-bold text-[var(--text-primary)]">
                  Plain-English Glossary, Translator &amp; Sunday Booth Tools
                </h3>
                <p className="text-sm text-[var(--text-secondary)] mt-0.5">
                  {GLOSSARY_ENTRIES.length}-term plain-English glossary,{' '}
                  {TRANSLATOR_ENTRIES.length}-row console translator, Audio Listening Lab,
                  spaced-repetition flashcards, printable checklists, mic &amp; EQ guides, and
                  editable I/O patch sheet.
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => onNavigate('tools', { tab: isExperienced ? 'translator' : 'glossary' })}
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold console-elevated text-[var(--text-primary)] hover:border-[var(--accent-cyan)]/60 transition-colors shrink-0"
            >
              <span>Open Booth Tools</span>
              <ArrowRight className="w-3.5 h-3.5 text-[var(--accent-cyan)]" />
            </button>
          </div>
        </section>
      </div>

      <footer className="no-print panel-card rounded-xl px-4 py-3.5 space-y-3">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 text-xs text-[var(--text-secondary)]">
            <HardDrive className="w-4 h-4 text-[var(--text-muted)] shrink-0" />
            <span>
              <strong className="text-[var(--text-primary)] font-semibold">
                Local Training Record:
              </strong>{' '}
              Progress saves automatically in this browser.
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleExport}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-[var(--bg-elevated)] border border-[var(--border-subtle)] text-[var(--text-primary)] hover:border-[var(--accent-cyan)]/60 transition-colors"
            >
              <Download className="w-3.5 h-3.5 text-[var(--accent-cyan)]" />
              Export JSON
            </button>

            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-[var(--bg-elevated)] border border-[var(--border-subtle)] text-[var(--text-primary)] hover:border-[var(--accent-cyan)]/60 transition-colors"
            >
              <Upload className="w-3.5 h-3.5 text-[var(--accent-emerald)]" />
              Import JSON
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="application/json,.json"
              onChange={handleImportFile}
              className="hidden"
            />

            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-[var(--bg-elevated)] border border-[var(--border-subtle)] text-[var(--text-primary)] hover:border-[var(--accent-cyan)]/60 transition-colors"
            >
              <Printer className="w-3.5 h-3.5 text-[var(--accent-amber)]" />
              Print Summary
            </button>

            {!confirmReset ? (
              <button
                type="button"
                onClick={() => setConfirmReset(true)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium badge-rose hover:brightness-110 transition-colors"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Reset
              </button>
            ) : (
              <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-lg badge-rose">
                <span className="text-xs font-semibold">Clear all?</span>
                <button
                  type="button"
                  onClick={() => {
                    resetAllProgress();
                    setConfirmReset(false);
                    setStatusMessage({
                      kind: 'ok',
                      text: 'All local training progress has been reset.',
                    });
                  }}
                  className="px-2 py-0.5 rounded bg-[var(--accent-crimson)] text-white text-xs font-bold hover:brightness-110"
                >
                  Confirm
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmReset(false)}
                  className="px-2 py-0.5 rounded bg-[var(--bg-elevated)] text-[var(--text-secondary)] text-xs font-medium hover:text-[var(--text-primary)]"
                >
                  Cancel
                </button>
              </div>
            )}
          </div>
        </div>

        <div aria-live="polite" className="min-h-0">
          {statusMessage && (
            <div
              className={`text-xs px-3 py-2 rounded-lg flex items-center gap-2 ${
                statusMessage.kind === 'ok' ? 'callout-emerald' : 'callout-rose'
              }`}
            >
              <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
              <span>{statusMessage.text}</span>
            </div>
          )}
        </div>
      </footer>

      <section className="hidden print-only print-clean border rounded-xl p-6 space-y-5">
        <div className="flex items-start justify-between border-b pb-4">
          <div>
            <h1 className="text-2xl font-bold">Church Sound Academy — Completion Summary</h1>
            <p className="text-xs mt-1">Allen &amp; Heath SQ-5 Training Certificate &amp; Readiness Record</p>
          </div>
          <div className="text-right text-xs font-mono">
            <div>Generated: {new Date().toLocaleDateString()}</div>
            <div className="font-bold text-base mt-1">{overallPercent}% Overall</div>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3 text-sm">
          <div className="border rounded-lg p-3">
            <div className="text-xs uppercase font-mono">Sunday-Ready Operator</div>
            <div className="text-lg font-bold mt-0.5">
              {sundayReadyPct}% ({sundayReadyDone}/{sundayReadyTotal})
            </div>
          </div>
          <div className="border rounded-lg p-3">
            <div className="text-xs uppercase font-mono">Full System Mastery</div>
            <div className="text-lg font-bold mt-0.5">
              {overallPercent}% ({completedUnits}/{totalUnits})
            </div>
          </div>
        </div>

        <table className="w-full text-xs text-left border-collapse">
          <thead>
            <tr>
              <th className="p-2">Training Track</th>
              <th className="p-2">Completed</th>
              <th className="p-2">Progress</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td className="p-2">SQ-5 Master Course</td>
              <td className="p-2 font-mono">
                {sq5Done} / {SQ5_LESSONS.length}
              </td>
              <td className="p-2 font-mono">{sq5Percent}%</td>
            </tr>
            <tr>
              <td className="p-2">Live Sound Technical</td>
              <td className="p-2 font-mono">
                {fundDone} / {FUNDAMENTALS_LESSONS.length}
              </td>
              <td className="p-2 font-mono">{fundPercent}%</td>
            </tr>
            <tr>
              <td className="p-2">SQ-5 Simulator Labs</td>
              <td className="p-2 font-mono">
                {missionsDone} / {SIMULATOR_MISSIONS.length}
              </td>
              <td className="p-2 font-mono">{missionsPercent}%</td>
            </tr>
            <tr>
              <td className="p-2">Sunday Crisis Drills</td>
              <td className="p-2 font-mono">
                {scenariosDone} / {CRISIS_SCENARIOS.length} ({goldScenarios} Gold)
              </td>
              <td className="p-2 font-mono">{scenariosPercent}%</td>
            </tr>
          </tbody>
        </table>

        <div className="grid grid-cols-2 gap-8 pt-6 text-xs">
          <div className="border-t pt-2">Volunteer Name / Signature</div>
          <div className="border-t pt-2">Tech Director Sign-Off / Date</div>
        </div>
      </section>
    </div>
  );
}
