import { useMemo } from 'react';
import { ArrowRight, CheckCircle2 } from 'lucide-react';
import type { AppView, LessonLevel, TrackId } from '../types/domain';
import type { BoothTab } from './tools/BoothTools';
import { useProgress } from '../state/ProgressContext';
import { SQ5_LESSONS } from '../data/sq5Lessons';
import { FUNDAMENTALS_LESSONS } from '../data/fundamentalsLessons';
import { SIMULATOR_MISSIONS } from '../data/missions';
import { CRISIS_SCENARIOS } from '../data/scenarios';

interface DashboardProps {
  onNavigate: (
    view: AppView,
    options?: { track?: TrackId; lessonId?: string; level?: LessonLevel | 'All'; tab?: BoothTab },
  ) => void;
  onLaunchMission?: (missionId: string | null) => void;
}

export function Dashboard({ onNavigate, onLaunchMission }: DashboardProps) {
  const { progress } = useProgress();

  const steps = useMemo(
    () => [
      {
        step: 1,
        id: 'sq5-zero-welcome',
        title: 'First 10 Minutes',
        meta: '8 min',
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
        title: 'One Fader Strip',
        meta: '10 min',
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
        title: 'Layers & Panic Reset',
        meta: '10 min',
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
        title: 'Practice: Unmute & First Sound',
        meta: 'Lab',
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

  const completedStepCount = steps.filter((s) => s.done).length;
  const nextStepIndex = steps.findIndex((s) => !s.done);
  const allFourDone = nextStepIndex === -1;

  const nextSq5Lesson = useMemo(
    () =>
      SQ5_LESSONS.find((lesson) => !progress.completedLessons.includes(lesson.id)) ??
      SQ5_LESSONS[0],
    [progress.completedLessons],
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

  const allLessons = [...SQ5_LESSONS, ...FUNDAMENTALS_LESSONS];
  const starterLabs = SIMULATOR_MISSIONS.filter((m) => m.id.startsWith('lab-basic-'));
  const sundayReadyLessons = allLessons.filter(
    (l) => l.level === 'Absolute Basics' || l.level === 'Foundations',
  );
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

  return (
    <div>
      <div className="no-print max-w-2xl mx-auto py-8 sm:py-12 space-y-8">
        <header className="space-y-3">
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-[var(--text-primary)] leading-tight">
            Run the SQ-5 with Confidence
          </h1>
          <p className="text-base sm:text-lg text-[var(--text-secondary)]">
            Four short steps, then your first real mix.
          </p>
        </header>

        {!allFourDone ? (
          <ol className="divide-y divide-[var(--border-subtle)] border-y border-[var(--border-subtle)]">
            {steps.map((item, index) => {
              const isNext = index === nextStepIndex;
              if (isNext) {
                return (
                  <li
                    key={item.id}
                    className="py-5 px-4 -mx-4 my-1 rounded-2xl bg-[var(--bg-surface)] border border-[var(--accent-cyan)]/60 flex items-center justify-between gap-4"
                  >
                    <div className="flex items-center gap-4 min-w-0">
                      <span className="w-8 h-8 rounded-full badge-cyan flex items-center justify-center text-base font-mono font-bold shrink-0">
                        {item.step}
                      </span>
                      <div className="min-w-0">
                        <div className="text-lg font-semibold text-[var(--text-primary)]">
                          {item.title}
                        </div>
                        <div className="text-base text-[var(--text-secondary)]">{item.meta}</div>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={item.onSelect}
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-base font-semibold bg-[var(--accent-cyan)] text-slate-950 hover:brightness-110 transition-all shrink-0"
                    >
                      <span>{completedStepCount === 0 ? 'Start' : 'Next'}</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </li>
                );
              }

              return (
                <li key={item.id}>
                  <button
                    type="button"
                    onClick={item.onSelect}
                    className="group w-full py-5 flex items-center justify-between gap-4 text-left transition-colors"
                  >
                    <div className="flex items-center gap-4 min-w-0">
                      <span
                        className={`w-8 h-8 rounded-full flex items-center justify-center text-base font-mono font-semibold shrink-0 ${
                          item.done
                            ? 'badge-emerald'
                            : 'bg-[var(--bg-elevated)] text-[var(--text-muted)] border border-[var(--border-subtle)]'
                        }`}
                      >
                        {item.done ? <CheckCircle2 className="w-5 h-5" /> : item.step}
                      </span>
                      <span className="text-base sm:text-lg font-medium text-[var(--text-primary)] group-hover:text-[var(--accent-cyan)] transition-colors truncate">
                        {item.title}
                      </span>
                    </div>
                    <span
                      className={`text-base shrink-0 ${
                        item.done
                          ? 'text-[var(--accent-emerald)] font-medium'
                          : 'text-[var(--text-muted)]'
                      }`}
                    >
                      {item.done ? 'Done' : item.meta}
                    </span>
                  </button>
                </li>
              );
            })}
          </ol>
        ) : (
          <section className="panel-card rounded-2xl p-6 sm:p-7 border-[var(--accent-cyan)]/60 flex items-center justify-between gap-4">
            <div className="min-w-0 space-y-1">
              <div className="text-lg sm:text-xl font-semibold text-[var(--text-primary)]">
                {nextSq5Lesson.shortTitle ?? nextSq5Lesson.title}
              </div>
              <div className="text-base text-[var(--text-secondary)]">
                {nextSq5Lesson.estimatedMinutes} min
              </div>
            </div>
            <button
              type="button"
              onClick={() =>
                onNavigate('curriculum', {
                  track: 'sq5',
                  lessonId: nextSq5Lesson.id,
                  level: 'All',
                })
              }
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-base font-semibold bg-[var(--accent-cyan)] text-slate-950 hover:brightness-110 transition-all shrink-0"
            >
              <span>Continue</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </section>
        )}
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
