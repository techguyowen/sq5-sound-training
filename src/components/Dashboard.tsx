import { useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeftRight,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ChevronRight,
  ClipboardList,
  Compass,
  Download,
  HardDrive,
  Headphones,
  Printer,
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
    description: 'Console tour, safe power sequence, one fader strip, and Layers vs. LR/Aux.',
  },
  {
    stage: 2,
    level: 'Foundations',
    title: '2. Foundations',
    description: 'Day-one SQ-5 setup, SLink patching, decibels, and clean gain staging.',
  },
  {
    stage: 3,
    level: 'Core Operator',
    title: '3. Core Operator',
    description: 'Sunday mixing workflow, IEMs, EQ/compression, scenes, and livestream.',
  },
  {
    stage: 4,
    level: 'Technical Deep Dive',
    title: '4. Technical Deep Dive',
    description: 'AMM automixing, feedback control, acoustics, and SQ-Drive multitrack.',
  },
];

const PRO_LAB_IDS = [
  'lab-pro-dual-sq-tieline',
  'lab-pro-scene-safes-deep',
  'lab-pro-fx-bus-config',
  'lab-pro-rescue-botched',
] as const;

const MODE_ORDER: ExperienceMode[] = ['beginner', 'experienced', 'all'];

export function Dashboard({ onNavigate, onLaunchMission }: DashboardProps) {
  const { progress, setExperienceMode, importProgress, resetAllProgress } = useProgress();
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [statusMessage, setStatusMessage] = useState<{ kind: 'ok' | 'error'; text: string } | null>(
    null,
  );
  const [confirmReset, setConfirmReset] = useState(false);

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

  const nextLesson = useMemo(() => {
    const pool = isExperienced ? SQ5_LESSONS : allLessons;
    return pool.find((l) => !progress.completedLessons.includes(l.id)) ?? pool[0];
  }, [allLessons, isExperienced, progress.completedLessons]);

  const crashCourseSteps = useMemo(() => {
    const labelFor = (id: string, fallback: string) => {
      const lesson = SQ5_LESSONS.find((l) => l.id === id);
      return lesson?.shortTitle ?? lesson?.title ?? fallback;
    };
    return [
      {
        step: 1,
        id: 'sq5-zero-welcome',
        kind: 'lesson' as const,
        meta: '8 min',
        title: labelFor('sq5-zero-welcome', 'First 10 Minutes'),
        description: 'Why faders move and the Amps Last On rule.',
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
        meta: '10 min',
        title: labelFor('sq5-zero-channel-strip', 'One Fader Strip'),
        description: 'Mute, Sel, and PAFL on every channel.',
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
        meta: '10 min',
        title: labelFor('sq5-zero-layers-mixes', 'Layers & Panic Reset'),
        description: 'Know who hears your faders and return home fast.',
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
        meta: 'Lab',
        title: 'Practice: Unmute & First Sound',
        description: 'Switch to LR, unmute the mic, raise to 0 dB.',
        done: progress.completedMissions.includes('lab-basic-first-sound'),
        onSelect: () => {
          if (onLaunchMission) {
            onLaunchMission('lab-basic-first-sound');
          } else {
            onNavigate('simulator');
          }
        },
      },
    ];
  }, [onLaunchMission, onNavigate, progress.completedLessons, progress.completedMissions]);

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

  const handleSelectPersona = (nextMode: ExperienceMode) => {
    setExperienceMode(nextMode, true);
    setStatusMessage({
      kind: 'ok',
      text:
        nextMode === 'beginner'
          ? 'Switched to New volunteer path.'
          : nextMode === 'experienced'
            ? 'Switched to SQ-5 Transition fast-track.'
            : 'Showing all beginner and experienced SQ-5 tracks.',
    });
  };

  const handleCycleMode = () => {
    const idx = MODE_ORDER.indexOf(mode);
    const next = MODE_ORDER[(idx + 1) % MODE_ORDER.length];
    handleSelectPersona(next);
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

  const primaryCtaLabel = isExperienced
    ? completedUnits > 0
      ? 'Continue Learning'
      : 'Open Transition Guide'
    : mode === 'all'
      ? 'Open Courses'
      : completedUnits > 0
        ? 'Continue Learning'
        : 'Start from Zero';

  const handlePrimaryCta = () => {
    if (isExperienced && completedUnits === 0) {
      onNavigate('curriculum', {
        track: 'sq5',
        lessonId: 'sq5-x32-transition',
        level: 'All',
      });
      return;
    }
    if (mode === 'all') {
      onNavigate('curriculum', { track: 'sq5', level: 'All' });
      return;
    }
    if (completedUnits > 0 && nextLesson) {
      onNavigate('curriculum', {
        track: nextLesson.track,
        lessonId: nextLesson.id,
        level: 'All',
      });
      return;
    }
    onNavigate('curriculum', {
      track: 'sq5',
      lessonId: startFromZeroLessonId,
      level: 'All',
    });
  };

  const pathLabel = isBeginner ? 'New path' : isExperienced ? 'Transition path' : 'All modules';
  const progressBarPct = isBeginner ? sundayReadyPct : overallPercent;

  return (
    <div className="space-y-8">
      <div className="no-print space-y-6 sm:space-y-8">
        {!progress.personaSelected && (
          <section className="panel-card rounded-2xl p-5 sm:p-6 space-y-4 border-[var(--accent-cyan)]/40">
            <div className="space-y-1">
              <h2 className="text-lg sm:text-xl font-bold tracking-tight text-[var(--text-primary)]">
                Where are you starting from today?
              </h2>
              <p className="text-sm text-[var(--text-secondary)]">
                Pick a path to tailor your home screen. Switch anytime in Preferences.
              </p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => handleSelectPersona('beginner')}
                className="console-elevated rounded-xl p-4 text-left border border-[var(--accent-emerald)]/40 hover:border-[var(--accent-emerald)] transition-all group flex items-center justify-between gap-3"
              >
                <div className="space-y-0.5">
                  <div className="text-sm font-bold text-[var(--text-primary)]">
                    I&apos;m New to Sound &amp; the SQ-5
                  </div>
                  <div className="text-xs text-[var(--text-secondary)]">
                    Start with the 4-step beginner crash course.
                  </div>
                </div>
                <ArrowRight className="w-4 h-4 text-[var(--accent-emerald)] shrink-0 group-hover:translate-x-0.5 transition-transform" />
              </button>

              <button
                type="button"
                onClick={() => handleSelectPersona('experienced')}
                className="console-elevated rounded-xl p-4 text-left border border-[var(--accent-cyan)]/40 hover:border-[var(--accent-cyan)] transition-all group flex items-center justify-between gap-3"
              >
                <div className="space-y-0.5">
                  <div className="text-sm font-bold text-[var(--text-primary)]">
                    Transitioning from X32 / Qu / Yamaha
                  </div>
                  <div className="text-xs text-[var(--text-secondary)]">
                    Jump straight to the SQ-5 fast-track &amp; translator.
                  </div>
                </div>
                <ArrowRight className="w-4 h-4 text-[var(--accent-cyan)] shrink-0 group-hover:translate-x-0.5 transition-transform" />
              </button>
            </div>
          </section>
        )}

        <section className="space-y-4">
          <div className="panel-card rounded-2xl px-6 py-8 sm:px-10 sm:py-10 relative overflow-hidden">
            <div className="pointer-events-none absolute -top-28 -right-28 w-80 h-80 rounded-full bg-[var(--accent-cyan)]/6 blur-3xl" />

            <div className="relative max-w-2xl space-y-5">
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="inline-flex items-center gap-1.5 text-[11px] font-mono font-semibold uppercase tracking-wider text-[var(--accent-cyan)]">
                  <Compass className="w-3.5 h-3.5" />
                  <span>{isExperienced ? 'Fast-Track' : 'Church Sound Academy'}</span>
                </span>
                <span className="text-[var(--text-muted)]" aria-hidden="true">
                  ·
                </span>
                <button
                  type="button"
                  onClick={handleCycleMode}
                  className="text-xs font-medium text-[var(--text-muted)] hover:text-[var(--accent-cyan)] transition-colors"
                  title="Switch learning path (New / Transition / All)"
                >
                  {pathLabel} · Switch
                </button>
              </div>

              <div className="space-y-2.5">
                <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-[var(--text-primary)] leading-[1.15]">
                  {isExperienced
                    ? 'Transition Fast to the SQ-5'
                    : 'Run the SQ-5 with Confidence'}
                </h1>
                <p className="text-sm sm:text-base text-[var(--text-secondary)] leading-relaxed">
                  {isExperienced
                    ? 'Map your X32, Qu, Yamaha, or analog workflow straight into SQ-5 scenes, mixes, and 96 kHz expansion.'
                    : 'Step-by-step lessons, an interactive SQ-5 simulator, and calm crisis drills for Sunday morning.'}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <button
                  type="button"
                  onClick={handlePrimaryCta}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold bg-[var(--accent-cyan)] text-slate-950 hover:brightness-110 transition-all shadow-sm"
                >
                  <span>{primaryCtaLabel}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('simulator')}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-elevated)] border border-[var(--border-subtle)] transition-colors"
                >
                  <Sliders className="w-4 h-4 text-[var(--accent-cyan)]" />
                  <span>Open SQ-5 Simulator</span>
                </button>
              </div>

              <div className="pt-2 space-y-2 max-w-md">
                <div className="flex items-center justify-between text-xs text-[var(--text-secondary)]">
                  <span>
                    Sunday-Ready{' '}
                    <strong className="font-mono font-semibold text-[var(--text-primary)]">
                      {sundayReadyPct}%
                    </strong>{' '}
                    · Overall{' '}
                    <strong className="font-mono font-semibold text-[var(--text-primary)]">
                      {overallPercent}%
                    </strong>
                  </span>
                  <span className="font-mono text-[11px] text-[var(--text-muted)]">
                    {completedUnits}/{totalUnits} done
                  </span>
                </div>
                <div className="w-full h-1.5 rounded-full bg-[var(--bg-elevated)] overflow-hidden">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-[var(--accent-cyan)] to-[var(--accent-emerald)] transition-all duration-500"
                    style={{ width: `${progressBarPct}%` }}
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 px-2 text-xs text-[var(--text-muted)]">
            <Headphones className="w-3.5 h-3.5 text-[var(--accent-cyan)] shrink-0" />
            <span>
              All {allLessons.length} lessons include neural audio &amp; word highlighting ·{' '}
              <button
                type="button"
                onClick={() => onNavigate('tools', { tab: 'ear-lab' })}
                className="font-semibold text-[var(--accent-cyan)] hover:underline"
              >
                Try Audio Lab
              </button>
            </span>
          </div>
        </section>

        {(isBeginner || mode === 'all') && (
          <section className="space-y-3" aria-label="Start Here">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-[var(--accent-emerald)]" />
                <h2 className="text-base sm:text-lg font-semibold tracking-tight text-[var(--text-primary)]">
                  Start Here: 4-Step Crash Course
                </h2>
              </div>
              <span className="text-xs font-mono text-[var(--text-muted)]">
                {crashCourseDoneCount}/{crashCourseSteps.length} done
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {crashCourseSteps.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={item.onSelect}
                  className={`panel-card rounded-xl p-4 text-left transition-all group flex flex-col justify-between gap-3 border ${
                    item.done
                      ? 'border-[var(--accent-emerald)]/40 hover:border-[var(--accent-emerald)]'
                      : 'hover:border-[var(--accent-cyan)]/60'
                  }`}
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`inline-flex items-center justify-center w-6 h-6 rounded-md font-mono text-[11px] font-bold ${
                          item.done
                            ? 'badge-emerald'
                            : item.kind === 'lab'
                              ? 'badge-amber'
                              : 'badge-cyan'
                        }`}
                      >
                        {item.done ? <CheckCircle2 className="w-3.5 h-3.5" /> : item.step}
                      </span>
                      <span className="text-[11px] font-mono text-[var(--text-muted)]">
                        {item.done ? 'Done' : item.meta}
                      </span>
                    </div>
                    <h3 className="text-sm font-semibold text-[var(--text-primary)] group-hover:text-[var(--accent-cyan)] transition-colors leading-snug">
                      {item.title}
                    </h3>
                    <p className="text-xs text-[var(--text-secondary)] line-clamp-1">
                      {item.description}
                    </p>
                  </div>
                </button>
              ))}
            </div>
          </section>
        )}

        {(isExperienced || mode === 'all') && (
          <section className="space-y-3" aria-label="Next Steps Fast-Track">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Zap className="w-4 h-4 text-[var(--accent-cyan)]" />
                <h2 className="text-base sm:text-lg font-semibold tracking-tight text-[var(--text-primary)]">
                  SQ-5 Transition Fast-Track
                </h2>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('tools', { tab: 'translator' })}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--accent-cyan)] hover:underline"
              >
                <ArrowLeftRight className="w-3.5 h-3.5" />
                <span>Console Translator ({TRANSLATOR_ENTRIES.length} rows)</span>
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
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
                    className={`panel-card rounded-xl p-4 text-left flex flex-col justify-between gap-2 border transition-all group ${
                      done
                        ? 'border-[var(--accent-emerald)]/40 hover:border-[var(--accent-emerald)]'
                        : 'hover:border-[var(--accent-cyan)]/60'
                    }`}
                  >
                    <div className="flex items-center justify-between text-[11px] font-mono">
                      <span className="text-[var(--accent-cyan)] font-semibold">
                        Lesson {lesson.order}
                      </span>
                      <span className={done ? 'text-[var(--accent-emerald)]' : 'text-[var(--text-muted)]'}>
                        {done ? 'Done' : `${lesson.estimatedMinutes} min`}
                      </span>
                    </div>
                    <h3
                      title={lesson.title}
                      className="text-sm font-semibold text-[var(--text-primary)] group-hover:text-[var(--accent-cyan)] transition-colors leading-snug"
                    >
                      {lesson.shortTitle ?? lesson.title}
                    </h3>
                    <p className="text-xs text-[var(--text-secondary)] line-clamp-1">
                      {lesson.subtitle}
                    </p>
                  </button>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center gap-2 pt-0.5">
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
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                      done
                        ? 'bg-[var(--accent-emerald)]/10 border-[var(--accent-emerald)]/40 text-[var(--accent-emerald)]'
                        : 'bg-[var(--bg-elevated)] border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--accent-amber)]/60'
                    }`}
                  >
                    {done && <CheckCircle2 className="w-3.5 h-3.5" />}
                    <span>{lab.title}</span>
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
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold badge-cyan hover:brightness-110 transition-all"
              >
                <Sliders className="w-3.5 h-3.5" />
                <span>Free-Play Sandbox</span>
              </button>
            </div>
          </section>
        )}

        <section className="space-y-3" aria-label="Explore">
          <h2 className="text-base sm:text-lg font-semibold tracking-tight text-[var(--text-primary)]">
            Explore
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <button
              type="button"
              onClick={() => onNavigate('curriculum', { track: 'sq5', level: 'All' })}
              className="panel-card rounded-2xl p-5 text-left hover:border-[var(--accent-cyan)]/60 transition-all group flex items-start justify-between gap-4"
            >
              <div className="flex items-start gap-3.5 min-w-0">
                <div className="w-10 h-10 rounded-xl badge-cyan flex items-center justify-center shrink-0">
                  <BookOpen className="w-5 h-5" />
                </div>
                <div className="space-y-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-base font-bold text-[var(--text-primary)] group-hover:text-[var(--accent-cyan)] transition-colors">
                      Courses
                    </h3>
                    <span className="px-2 py-0.5 rounded-full text-[11px] font-mono font-semibold bg-[var(--bg-elevated)] text-[var(--text-secondary)] border border-[var(--border-subtle)]">
                      {sq5Done + fundDone}/{allLessons.length}
                    </span>
                  </div>
                  <p className="text-xs sm:text-sm text-[var(--text-secondary)]">
                    SQ-5 operations and live sound fundamentals.
                  </p>
                </div>
              </div>
              <ArrowRight className="w-4 h-4 text-[var(--text-muted)] group-hover:text-[var(--accent-cyan)] group-hover:translate-x-0.5 transition-all shrink-0 mt-1" />
            </button>

            <button
              type="button"
              onClick={() => onNavigate('simulator')}
              className="panel-card rounded-2xl p-5 text-left hover:border-[var(--accent-amber)]/60 transition-all group flex items-start justify-between gap-4"
            >
              <div className="flex items-start gap-3.5 min-w-0">
                <div className="w-10 h-10 rounded-xl badge-amber flex items-center justify-center shrink-0">
                  <Sliders className="w-5 h-5" />
                </div>
                <div className="space-y-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-base font-bold text-[var(--text-primary)] group-hover:text-[var(--accent-amber)] transition-colors">
                      SQ-5 Simulator
                    </h3>
                    <span className="px-2 py-0.5 rounded-full text-[11px] font-mono font-semibold bg-[var(--bg-elevated)] text-[var(--text-secondary)] border border-[var(--border-subtle)]">
                      {missionsDone}/{SIMULATOR_MISSIONS.length}
                    </span>
                  </div>
                  <p className="text-xs sm:text-sm text-[var(--text-secondary)]">
                    Hands-on 12-channel desk and guided labs.
                  </p>
                </div>
              </div>
              <ArrowRight className="w-4 h-4 text-[var(--text-muted)] group-hover:text-[var(--accent-amber)] group-hover:translate-x-0.5 transition-all shrink-0 mt-1" />
            </button>

            <button
              type="button"
              onClick={() => onNavigate('drills')}
              className="panel-card rounded-2xl p-5 text-left hover:border-[var(--accent-crimson)]/60 transition-all group flex items-start justify-between gap-4"
            >
              <div className="flex items-start gap-3.5 min-w-0">
                <div className="w-10 h-10 rounded-xl badge-rose flex items-center justify-center shrink-0">
                  <AlertTriangle className="w-5 h-5" />
                </div>
                <div className="space-y-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-base font-bold text-[var(--text-primary)] group-hover:text-[var(--accent-crimson)] transition-colors">
                      Crisis Drills
                    </h3>
                    <span className="px-2 py-0.5 rounded-full text-[11px] font-mono font-semibold bg-[var(--bg-elevated)] text-[var(--text-secondary)] border border-[var(--border-subtle)]">
                      {scenariosDone}/{CRISIS_SCENARIOS.length}
                    </span>
                  </div>
                  <p className="text-xs sm:text-sm text-[var(--text-secondary)]">
                    Practice calm fixes for Sunday emergencies.
                  </p>
                </div>
              </div>
              <ArrowRight className="w-4 h-4 text-[var(--text-muted)] group-hover:text-[var(--accent-crimson)] group-hover:translate-x-0.5 transition-all shrink-0 mt-1" />
            </button>

            <button
              type="button"
              onClick={() => onNavigate('tools', { tab: isExperienced ? 'translator' : 'glossary' })}
              className="panel-card rounded-2xl p-5 text-left hover:border-[var(--accent-cyan)]/60 transition-all group flex items-start justify-between gap-4"
            >
              <div className="flex items-start gap-3.5 min-w-0">
                <div className="w-10 h-10 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-subtle)] flex items-center justify-center shrink-0 text-[var(--accent-cyan)]">
                  <ClipboardList className="w-5 h-5" />
                </div>
                <div className="space-y-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-base font-bold text-[var(--text-primary)] group-hover:text-[var(--accent-cyan)] transition-colors">
                      Booth Tools
                    </h3>
                    <span className="px-2 py-0.5 rounded-full text-[11px] font-mono font-semibold bg-[var(--bg-elevated)] text-[var(--text-secondary)] border border-[var(--border-subtle)]">
                      {GLOSSARY_ENTRIES.length} terms
                    </span>
                  </div>
                  <p className="text-xs sm:text-sm text-[var(--text-secondary)]">
                    Glossary, translator, audio lab, and checklists.
                  </p>
                </div>
              </div>
              <ArrowRight className="w-4 h-4 text-[var(--text-muted)] group-hover:text-[var(--accent-cyan)] group-hover:translate-x-0.5 transition-all shrink-0 mt-1" />
            </button>
          </div>
        </section>

        <div className="space-y-3">
          <details className="panel-card rounded-xl group">
            <summary className="px-4 py-3 cursor-pointer list-none flex items-center justify-between gap-2 text-sm font-semibold text-[var(--text-primary)] hover:text-[var(--accent-cyan)] transition-colors select-none">
              <span>Learning Roadmap (4 Stages)</span>
              <ChevronRight className="w-4 h-4 text-[var(--text-muted)] transition-transform group-open:rotate-90" />
            </summary>
            <div className="px-4 pb-4 pt-1 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3 border-t border-[var(--border-subtle)]">
              {stageStats.map((stage) => {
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
                    className={`console-elevated rounded-xl p-4 text-left transition-all flex flex-col justify-between gap-3 border ${
                      isBasics
                        ? 'border-[var(--accent-emerald)]/35 hover:border-[var(--accent-emerald)]/70'
                        : 'border-[var(--border-subtle)] hover:border-[var(--accent-cyan)]/60'
                    }`}
                  >
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between text-[11px] font-mono">
                        <span
                          className={
                            isBasics ? 'text-[var(--accent-emerald)] font-semibold' : 'text-[var(--accent-cyan)] font-semibold'
                          }
                        >
                          {isBasics ? 'Start Here' : `Stage ${stage.stage}`}
                        </span>
                        <span className="text-[var(--text-muted)]">
                          {isComplete ? 'Done' : `${stage.done}/${stage.total}`}
                        </span>
                      </div>
                      <h3 className="text-sm font-bold text-[var(--text-primary)]">
                        {stage.title}
                      </h3>
                      <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
                        {stage.description}
                      </p>
                    </div>
                    <div className="space-y-1">
                      <div className="w-full h-1.5 rounded-full bg-[var(--bg-surface)] overflow-hidden">
                        <div
                          className="h-full rounded-full transition-all duration-300"
                          style={{
                            width: `${stage.pct}%`,
                            backgroundColor:
                              isComplete || isBasics
                                ? 'var(--accent-emerald)'
                                : 'var(--accent-cyan)',
                          }}
                        />
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </details>

          <details className="panel-card rounded-xl group">
            <summary className="px-4 py-3 cursor-pointer list-none flex items-center justify-between gap-2 text-sm font-semibold text-[var(--text-primary)] hover:text-[var(--accent-cyan)] transition-colors select-none">
              <span className="inline-flex items-center gap-2">
                <HardDrive className="w-4 h-4 text-[var(--text-muted)]" />
                <span>Backup, Print &amp; Reset Progress</span>
              </span>
              <ChevronRight className="w-4 h-4 text-[var(--text-muted)] transition-transform group-open:rotate-90" />
            </summary>
            <div className="px-4 pb-4 pt-3 space-y-3 border-t border-[var(--border-subtle)]">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                <p className="text-xs text-[var(--text-secondary)]">
                  Progress saves automatically in this browser.
                </p>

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
            </div>
          </details>
        </div>
      </div>

      <section className="hidden print-only print-clean border rounded-xl p-6 space-y-5">
        <div className="flex items-start justify-between border-b pb-4">
          <div>
            <h1 className="text-2xl font-bold">Church Sound Academy — Completion Summary</h1>
            <p className="text-xs mt-1">
              Allen &amp; Heath SQ-5 Training Certificate &amp; Readiness Record
            </p>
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
