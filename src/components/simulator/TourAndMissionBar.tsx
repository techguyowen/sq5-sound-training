import { useEffect, type Dispatch } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Circle,
  Compass,
  Eye,
  HelpCircle,
  LifeBuoy,
  Lightbulb,
  Navigation,
  RotateCcw,
  Sliders,
  Sparkles,
  Target,
  X,
  Zap,
} from 'lucide-react';
import { useProgress } from '../../state/ProgressContext';
import type { SQ5Action } from '../../state/sq5Reducer';
import type {
  MissionStep,
  MissionStepGuide,
  SQ5Channel,
  SQ5ConsoleState,
  SimulatorMission,
} from '../../types/domain';
import {
  TOUR_ZONES,
  getScreenTabLabel,
  type CoachToast,
  type GroupedMissionItem,
  type GroupedMissions,
  type TourZoneId,
} from './simulatorConfig';

export interface TourHotspotBadgeProps {
  zone: TourZoneId;
  activeZone: TourZoneId;
  onSelect: (zone: TourZoneId) => void;
  label?: string;
  className?: string;
}

export function TourHotspotBadge({
  zone,
  activeZone,
  onSelect,
  label,
  className = '',
}: TourHotspotBadgeProps) {
  const isActive = zone === activeZone;
  return (
    <button
      type="button"
      onClick={(e) => {
        e.stopPropagation();
        onSelect(zone);
      }}
      aria-pressed={isActive}
      aria-label={`Inspect Console Tour Zone ${zone}${label ? `: ${label}` : ''}`}
      title={`Tour Zone ${zone}${label ? ` — ${label}` : ''}`}
      className={`inline-flex items-center justify-center gap-1 px-1.5 py-0.5 rounded-full text-[10px] font-mono font-black border transition-all shrink-0 cursor-pointer ${
        isActive
          ? 'bg-amber-400 text-slate-950 border-amber-100 shadow-[0_0_14px_rgba(251,191,36,0.85)]'
          : 'bg-cyan-500/30 text-cyan-100 border-cyan-300/85 hover:bg-cyan-400 hover:text-slate-950 animate-pulse motion-reduce:animate-none'
      } ${className}`}
    >
      <span>{label ? `#${zone}` : zone}</span>
      {label && <span className="hidden sm:inline font-sans font-bold">{label}</span>}
    </button>
  );
}

export interface GuideNextBadgeProps {
  position?: 'top-right' | 'inside-top-right';
}

export function GuideNextBadge({ position = 'top-right' }: GuideNextBadgeProps) {
  return (
    <>
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 rounded-[inherit] ring-2 ring-amber-300/90 animate-pulse motion-reduce:animate-none"
      />
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute z-30 px-1.5 py-0.5 rounded-full bg-cyan-300 text-slate-950 text-[8px] font-mono font-black leading-none tracking-wider shadow-[0_0_10px_rgba(34,211,238,0.9)] ${
          position === 'inside-top-right' ? 'top-1 right-1' : '-top-2.5 right-1'
        }`}
      >
        NEXT
      </span>
    </>
  );
}

export interface TourAndMissionBarProps {
  state: SQ5ConsoleState;
  dispatch: Dispatch<SQ5Action>;
  groupedMissions: GroupedMissions;
  activeMissionId: string | null;
  activeMission: SimulatorMission | null;
  activeMissionGroupItem?: GroupedMissionItem;
  stepResults: { step: SimulatorMission['steps'][number]; done: boolean }[];
  activeStep: MissionStep | null;
  activeStepNumber: number;
  activeGuide: MissionStepGuide | null;
  ioSubTab: 'inputs' | 'outputs';
  onNavigateToGuideTarget: (guide: MissionStepGuide) => void;
  completedStepsCount: number;
  allStepsDone: boolean;
  nextMission: SimulatorMission | null;
  missionExpanded: boolean;
  onToggleMissionExpanded: () => void;
  showHints: boolean;
  onToggleHints: () => void;
  labFirstMode: boolean;
  onToggleLabFirstMode: () => void;
  coachToast: CoachToast | null;
  onDismissCoachToast: () => void;
  onLoadMission: (missionId: string | null) => void;
  tourOpen: boolean;
  onSetTourOpen: (open: boolean) => void;
  activeTourZone: TourZoneId;
  onSelectTourZone: (zone: TourZoneId) => void;
  onStepTourZone: (delta: -1 | 1) => void;
  activePaflChannels: SQ5Channel[];
  isAtHomeBase: boolean;
  panicResetConfirmed: boolean;
  onHomeBaseReset: () => void;
  returnLessonTitle?: string | null;
  onReturnToLesson?: () => void;
}

export function TourAndMissionBar({
  state,
  groupedMissions,
  activeMissionId,
  activeMission,
  activeMissionGroupItem,
  stepResults,
  activeStep,
  activeStepNumber,
  ioSubTab,
  onNavigateToGuideTarget,
  completedStepsCount,
  allStepsDone,
  nextMission,
  missionExpanded,
  onToggleMissionExpanded,
  showHints,
  onToggleHints,
  labFirstMode,
  onToggleLabFirstMode,
  coachToast,
  onDismissCoachToast,
  onLoadMission,
  tourOpen,
  onSetTourOpen,
  activeTourZone,
  onSelectTourZone,
  onStepTourZone,
  activePaflChannels,
  isAtHomeBase,
  panicResetConfirmed,
  onHomeBaseReset,
  returnLessonTitle,
  onReturnToLesson,
}: TourAndMissionBarProps) {
  const { progress, setBeginnerLabels, setGuidedMode } = useProgress();
  const currentTourSpec = TOUR_ZONES.find((z) => z.id === activeTourZone) ?? TOUR_ZONES[0];

  const sequentialMissions = [
    ...groupedMissions.starter,
    ...groupedMissions.core,
    ...groupedMissions.transition,
    ...groupedMissions.puzzle,
  ];
  const masteryDoneCount = sequentialMissions.filter((item) =>
    progress.completedMissions.includes(item.mission.id),
  ).length;
  const masteryPercent =
    sequentialMissions.length > 0
      ? Math.round((masteryDoneCount / sequentialMissions.length) * 100)
      : 0;
  const nextUnfinishedItem =
    sequentialMissions.find((item) => !progress.completedMissions.includes(item.mission.id)) ??
    null;

  const stepGuide = activeStep?.guide ?? null;
  const needsScreenNav =
    stepGuide?.screenTab !== undefined && stepGuide.screenTab !== state.activeScreen;
  const needsIoSubTabNav =
    stepGuide?.ioSubTab !== undefined &&
    (stepGuide.screenTab === 'io' || state.activeScreen === 'io') &&
    stepGuide.ioSubTab !== ioSubTab;
  const showTakeMeThere = stepGuide !== null && (needsScreenNav || needsIoSubTabNav);
  const takeMeThereLabel = (() => {
    if (!stepGuide) return '';
    if (needsScreenNav && stepGuide.screenTab) {
      const screenLabel = getScreenTabLabel(stepGuide.screenTab);
      if (stepGuide.screenTab === 'io' && stepGuide.ioSubTab) {
        return `Open ${screenLabel} (${stepGuide.ioSubTab === 'inputs' ? 'Inputs' : 'Outputs'}) Tab`;
      }
      if (stepGuide.screenTab === 'setup' && stepGuide.utilityFocus) {
        return 'Open Utility Tab';
      }
      return `Open ${screenLabel} Tab`;
    }
    return `Open ${stepGuide.ioSubTab === 'inputs' ? 'Inputs' : 'Outputs'} Tab`;
  })();

  useEffect(() => {
    if (!tourOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onSetTourOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [tourOpen, onSetTourOpen]);

  const tierBadgeText = (item: GroupedMissionItem) => {
    switch (item.tier) {
      case 'starter':
        return `Start Here ${item.tierNumber}`;
      case 'core':
        return `Core Lab ${item.tierNumber}`;
      case 'transition':
        return `Transition ${item.tierNumber}`;
      case 'puzzle':
        return `Diagnostic ${item.tierNumber}`;
    }
  };

  const tierBadgeClass = (item: GroupedMissionItem) => {
    switch (item.tier) {
      case 'starter':
        return 'bg-emerald-500/20 text-[var(--accent-emerald)] border border-emerald-500/35';
      case 'core':
        return 'bg-cyan-500/20 text-[var(--accent-cyan)] border border-cyan-500/30';
      case 'transition':
        return 'bg-amber-500/20 text-[var(--accent-amber)] border border-amber-500/35';
      case 'puzzle':
        return 'bg-rose-500/20 text-rose-400 border border-rose-500/30';
    }
  };

  const renderMissionPill = (item: GroupedMissionItem) => {
    const { mission, tier, pillLabel } = item;
    const isActive = activeMissionId === mission.id;
    const isDone = progress.completedMissions.includes(mission.id);

    const activeTierClass =
      tier === 'puzzle'
        ? 'bg-rose-500 text-white border-rose-300'
        : tier === 'starter'
          ? 'bg-emerald-400 text-slate-950 border-emerald-200'
          : tier === 'transition'
            ? 'bg-amber-400 text-slate-950 border-amber-200'
            : 'bg-cyan-500 text-slate-950 border-cyan-300';

    return (
      <button
        key={mission.id}
        type="button"
        onClick={() => onLoadMission(mission.id)}
        aria-pressed={isActive}
        title={mission.title}
        className={`px-2 py-0.5 rounded-full text-[11px] font-semibold border shrink-0 transition-colors inline-flex items-center gap-1 cursor-pointer ${
          isActive
            ? activeTierClass
            : isDone
              ? 'bg-emerald-500/15 text-[var(--accent-emerald)] border-emerald-500/40 hover:bg-emerald-500/25'
              : 'console-elevated text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
        }`}
      >
        {isDone && <CheckCircle2 className="w-3 h-3" />}
        <span>{pillLabel}</span>
      </button>
    );
  };

  return (
    <div className="space-y-3">
      <section className="console-surface rounded-xl overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-2.5 px-3.5 py-2.5 bg-[var(--bg-elevated)]/60 border-b border-[var(--border-subtle)]">
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              type="button"
              onClick={onToggleMissionExpanded}
              aria-expanded={missionExpanded}
              aria-controls="sq5-mission-body"
              aria-label={missionExpanded ? 'Collapse lab mission strip' : 'Expand lab mission strip'}
              className="p-1 rounded-md console-elevated text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
            >
              {missionExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
            </button>
            <Sliders className="w-4 h-4 text-[var(--accent-cyan)] shrink-0" />
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-sm font-bold text-[var(--text-primary)] truncate">
                  {activeMission ? activeMission.title : 'SQ-5 Free-Play Sandbox'}
                </span>
                {activeMission && activeMissionGroupItem && (
                  <span
                    className={`px-1.5 py-0.5 rounded text-[10px] font-mono font-bold uppercase ${tierBadgeClass(activeMissionGroupItem)}`}
                  >
                    {tierBadgeText(activeMissionGroupItem)}
                  </span>
                )}
                {activeMission && (
                  <span className="text-[11px] font-mono text-[var(--text-muted)]">
                    {completedStepsCount}/{stepResults.length} steps
                  </span>
                )}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {returnLessonTitle && onReturnToLesson && (
              <button
                type="button"
                onClick={onReturnToLesson}
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-bold border bg-emerald-500/15 border-emerald-500/45 text-[var(--accent-emerald)] hover:bg-emerald-500/25 transition-colors cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span className="max-w-[180px] truncate">Back to: {returnLessonTitle}</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => onSetTourOpen(!tourOpen)}
              aria-pressed={tourOpen}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-bold border transition-all cursor-pointer ${
                tourOpen
                  ? 'bg-amber-400 text-slate-950 border-amber-200 shadow-[0_0_12px_rgba(251,191,36,0.45)]'
                  : 'bg-cyan-500/15 border-cyan-500/45 text-[var(--accent-cyan)] hover:bg-cyan-500/25'
              }`}
            >
              <Compass className="w-3.5 h-3.5" />
              <span>Console Tour (9 Zones)</span>
            </button>

            <button
              type="button"
              onClick={() => setGuidedMode(!progress.guidedMode)}
              aria-pressed={progress.guidedMode}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${
                progress.guidedMode
                  ? 'bg-cyan-500/20 border-cyan-400/60 text-[var(--accent-cyan)]'
                  : 'console-elevated text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              <Target className="w-3.5 h-3.5" />
              <span>Guide Me: {progress.guidedMode ? 'ON' : 'OFF'}</span>
            </button>

            <button
              type="button"
              onClick={onToggleLabFirstMode}
              aria-pressed={labFirstMode}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${
                labFirstMode
                  ? 'bg-amber-500/20 border-amber-400/60 text-[var(--accent-amber)]'
                  : 'console-elevated text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              <Zap className="w-3.5 h-3.5" />
              <span>Lab-First Mode</span>
            </button>

            <button
              type="button"
              onClick={() => setBeginnerLabels(!progress.beginnerLabels)}
              aria-pressed={progress.beginnerLabels}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${
                progress.beginnerLabels
                  ? 'bg-emerald-500/15 border-emerald-500/45 text-[var(--accent-emerald)]'
                  : 'console-elevated text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              <Eye className="w-3.5 h-3.5" />
              <span>Beginner Labels: {progress.beginnerLabels ? 'ON' : 'OFF'}</span>
            </button>

            <select
              value={activeMissionId ?? 'sandbox'}
              onChange={(e) => onLoadMission(e.target.value === 'sandbox' ? null : e.target.value)}
              aria-label="Select SQ-5 lab mission"
              className="px-2.5 py-1.5 rounded-lg text-xs font-semibold console-elevated text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--accent-cyan)] max-w-[260px]"
            >
              <option value="sandbox">Free-Play Sandbox (All Controls Open)</option>
              <optgroup label={`Start Here (${groupedMissions.starter.length})`}>
                {groupedMissions.starter.map(({ mission, pillLabel }) => (
                  <option key={mission.id} value={mission.id}>
                    {progress.completedMissions.includes(mission.id) ? '✓ ' : ''}
                    {pillLabel}: {mission.title}
                  </option>
                ))}
              </optgroup>
              <optgroup label={`Core Labs (${groupedMissions.core.length})`}>
                {groupedMissions.core.map(({ mission, pillLabel }) => (
                  <option key={mission.id} value={mission.id}>
                    {progress.completedMissions.includes(mission.id) ? '✓ ' : ''}
                    {pillLabel}: {mission.title} ({mission.difficulty})
                  </option>
                ))}
              </optgroup>
              <optgroup label={`Transition (${groupedMissions.transition.length})`}>
                {groupedMissions.transition.map(({ mission, pillLabel }) => (
                  <option key={mission.id} value={mission.id}>
                    {progress.completedMissions.includes(mission.id) ? '✓ ' : ''}
                    {pillLabel}: {mission.title} ({mission.difficulty})
                  </option>
                ))}
              </optgroup>
              <optgroup label={`Diagnostics (${groupedMissions.puzzle.length})`}>
                {groupedMissions.puzzle.map(({ mission, pillLabel }) => (
                  <option key={mission.id} value={mission.id}>
                    {progress.completedMissions.includes(mission.id) ? '✓ ' : ''}
                    {pillLabel}: {mission.title} ({mission.difficulty})
                  </option>
                ))}
              </optgroup>
            </select>

            {activeMission && (
              <button
                type="button"
                onClick={onToggleHints}
                aria-pressed={showHints}
                className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${
                  showHints
                    ? 'bg-amber-500/20 border-amber-500/50 text-[var(--accent-amber)]'
                    : 'console-elevated text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                <HelpCircle className="w-3.5 h-3.5" />
                {showHints ? 'Hide Hints' : 'Hints'}
              </button>
            )}

            <button
              type="button"
              onClick={() => onLoadMission(activeMissionId)}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold console-elevated text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              {activeMission ? 'Reset Lab' : 'Reset Console'}
            </button>
          </div>
        </div>

        {missionExpanded && (
          <div id="sq5-mission-body" className="p-3.5 space-y-3">
            {labFirstMode ? (
              <div className="rounded-lg bg-[var(--bg-elevated)]/75 border border-amber-500/35 p-3 space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2 min-w-0">
                    <Zap className="w-4 h-4 text-[var(--accent-amber)] shrink-0" />
                    <span className="text-xs font-bold text-[var(--text-primary)]">
                      Learn by Doing · Lab-First Mastery Rail
                    </span>
                    <span className="px-2 py-0.5 rounded-full bg-amber-500/15 border border-amber-500/35 text-[11px] font-mono font-bold text-[var(--accent-amber)]">
                      {masteryPercent}% complete ({masteryDoneCount}/{sequentialMissions.length})
                    </span>
                  </div>
                  {nextUnfinishedItem ? (
                    <button
                      type="button"
                      onClick={() => onLoadMission(nextUnfinishedItem.mission.id)}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-amber-400 text-slate-950 text-xs font-bold hover:brightness-110 cursor-pointer shrink-0"
                    >
                      <span>Next Unfinished Lab</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  ) : (
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-emerald-500/20 border border-emerald-500/45 text-xs font-bold text-[var(--accent-emerald)] shrink-0">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      All Labs Complete!
                    </span>
                  )}
                </div>

                <div className="h-1.5 w-full rounded-full bg-slate-900/70 border border-[var(--border-subtle)] overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-emerald-400 via-cyan-400 to-amber-400 transition-all"
                    style={{ width: `${masteryPercent}%` }}
                  />
                </div>

                <div className="flex flex-wrap items-center gap-y-1.5 gap-x-1">
                  {sequentialMissions.map((item, idx) => (
                    <div key={item.mission.id} className="inline-flex items-center gap-1">
                      {renderMissionPill(item)}
                      {idx < sequentialMissions.length - 1 && (
                        <ChevronRight
                          aria-hidden="true"
                          className="w-3 h-3 text-[var(--text-muted)] shrink-0"
                        />
                      )}
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div className="flex flex-wrap items-center gap-y-1.5 gap-x-2">
                <button
                  type="button"
                  onClick={() => onLoadMission(null)}
                  aria-pressed={activeMissionId === null}
                  className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold border shrink-0 transition-colors cursor-pointer ${
                    activeMissionId === null
                      ? 'bg-cyan-500 text-slate-950 border-cyan-300'
                      : 'console-elevated text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  Sandbox
                </button>

                <div className="inline-flex flex-wrap items-center gap-1 pl-1.5 border-l border-[var(--border-subtle)]">
                  <span className="text-[10px] font-mono font-bold uppercase tracking-wide text-[var(--accent-emerald)] mr-0.5">
                    Start Here ({groupedMissions.starter.length}):
                  </span>
                  {groupedMissions.starter.map(renderMissionPill)}
                </div>

                <div className="inline-flex flex-wrap items-center gap-1 pl-1.5 border-l border-[var(--border-subtle)]">
                  <span className="text-[10px] font-mono font-bold uppercase tracking-wide text-[var(--accent-cyan)] mr-0.5">
                    Core Labs ({groupedMissions.core.length}):
                  </span>
                  {groupedMissions.core.map(renderMissionPill)}
                </div>

                <div className="inline-flex flex-wrap items-center gap-1 pl-1.5 border-l border-[var(--border-subtle)]">
                  <span className="text-[10px] font-mono font-bold uppercase tracking-wide text-[var(--accent-amber)] mr-0.5">
                    Transition ({groupedMissions.transition.length}):
                  </span>
                  {groupedMissions.transition.map(renderMissionPill)}
                </div>

                <div className="inline-flex flex-wrap items-center gap-1 pl-1.5 border-l border-[var(--border-subtle)]">
                  <span className="text-[10px] font-mono font-bold uppercase tracking-wide text-rose-400 mr-0.5">
                    Diagnostics ({groupedMissions.puzzle.length}):
                  </span>
                  {groupedMissions.puzzle.map(renderMissionPill)}
                </div>
              </div>
            )}

            {activeMission ? (
              <div className="space-y-2.5">
                <p className="text-xs text-[var(--text-secondary)] leading-relaxed">{activeMission.brief}</p>

                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-2">
                  {stepResults.map(({ step, done }, idx) => (
                    <div
                      key={step.id}
                      className={`rounded-lg px-3 py-2 border text-xs transition-all ${
                        done
                          ? 'bg-emerald-500/15 border-emerald-500/45 text-[var(--text-primary)]'
                          : 'bg-[var(--bg-elevated)]/70 border-[var(--border-subtle)] text-[var(--text-secondary)]'
                      }`}
                    >
                      <div className="flex items-start gap-2">
                        {done ? (
                          <CheckCircle2 className="w-4 h-4 text-[var(--accent-emerald)] shrink-0 mt-0.5" />
                        ) : (
                          <Circle className="w-4 h-4 text-[var(--text-muted)] shrink-0 mt-0.5" />
                        )}
                        <div>
                          <div className={done ? 'font-semibold text-[var(--text-primary)]' : 'text-[var(--text-primary)]'}>
                            {idx + 1}. {step.instruction}
                          </div>
                          {showHints && !done && (
                            <div className="text-[11px] text-[var(--accent-amber)] mt-1">
                              Hint: {step.hint}
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                {allStepsDone && (
                  <div className="rounded-lg p-3 bg-emerald-500/15 border border-emerald-500/45 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div className="flex items-start gap-2 text-xs text-[var(--text-primary)]">
                      <Sparkles className="w-4 h-4 text-[var(--accent-emerald)] shrink-0 mt-0.5" />
                      <div>
                        <span className="font-bold text-[var(--accent-emerald)] mr-1">Lab Passed!</span>
                        {activeMission.completionNote}
                      </div>
                    </div>
                    {nextMission && (
                      <button
                        type="button"
                        onClick={() => onLoadMission(nextMission.id)}
                        className="px-3 py-1.5 rounded-md bg-emerald-500 text-slate-950 text-xs font-bold shrink-0 hover:brightness-110 cursor-pointer"
                      >
                        Next Lab →
                      </button>
                    )}
                  </div>
                )}
              </div>
            ) : (
              <p className="text-xs text-[var(--text-secondary)]">
                All SQ-5 hardware controls, Layers A–F, DCAs 1–5, -20 dB Pad, PEQ freq/Q, I/O patching, AMM automixer, 3-tier Scene Protection, SoftKeys SK1–8, and Sends-on-Faders are unlocked for free experimentation.
              </p>
            )}
          </div>
        )}
      </section>

      {tourOpen && (
        <section
          aria-label="SQ-5 Hardware Anatomy Guide"
          className="rounded-xl bg-gradient-to-b from-[#111827] to-[#0b101b] border-2 border-amber-400/55 text-slate-100 p-3.5 shadow-xl space-y-3"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-2.5">
            <div className="flex items-center gap-2">
              <Compass className="w-4 h-4 text-amber-400 shrink-0" />
              <span className="text-xs sm:text-sm font-bold text-white">
                Interactive SQ-5 Hardware Anatomy Tour (9 Zones)
              </span>
              <span className="hidden md:inline text-[11px] text-slate-400">
                Press Esc to close
              </span>
            </div>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => onStepTourZone(-1)}
                className="inline-flex items-center gap-0.5 px-2 py-1 rounded bg-slate-800 border border-slate-700 text-[11px] font-semibold text-slate-200 hover:bg-slate-700 cursor-pointer"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
                Prev
              </button>
              <button
                type="button"
                onClick={() => onStepTourZone(1)}
                className="inline-flex items-center gap-0.5 px-2 py-1 rounded bg-slate-800 border border-slate-700 text-[11px] font-semibold text-slate-200 hover:bg-slate-700 cursor-pointer"
              >
                Next
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => onSetTourOpen(false)}
                aria-label="Close Console Tour"
                className="inline-flex items-center gap-1 px-2 py-1 rounded bg-slate-800/80 border border-slate-700 text-[11px] font-semibold text-slate-300 hover:text-white cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
                Close
              </button>
            </div>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {TOUR_ZONES.map((zone) => {
              const active = zone.id === activeTourZone;
              return (
                <button
                  key={zone.id}
                  type="button"
                  onClick={() => onSelectTourZone(zone.id)}
                  aria-pressed={active}
                  className={`px-2.5 py-1.5 rounded-lg border text-left transition-all inline-flex items-center gap-1.5 cursor-pointer ${
                    active
                      ? 'bg-amber-400 text-slate-950 border-amber-200 shadow-[0_0_12px_rgba(251,191,36,0.4)]'
                      : 'bg-[#161f30] border-slate-700/90 text-slate-200 hover:border-cyan-400/60'
                  }`}
                >
                  <span
                    className={`w-5 h-5 rounded-full text-[10px] font-mono font-black flex items-center justify-center shrink-0 ${
                      active ? 'bg-slate-950 text-amber-300' : 'bg-cyan-500/20 text-cyan-300'
                    }`}
                  >
                    {zone.id}
                  </span>
                  <span className="text-[11px] font-bold whitespace-nowrap">{zone.shortLabel}</span>
                </button>
              );
            })}
          </div>

          <div className="rounded-lg bg-[#0d1320] border border-amber-400/35 p-3 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
            <div className="space-y-1.5 min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="px-2 py-0.5 rounded-full bg-amber-400 text-slate-950 text-[11px] font-mono font-black">
                  ZONE {currentTourSpec.id} OF 9
                </span>
                <h3 className="text-sm font-bold text-white">{currentTourSpec.title}</h3>
              </div>
              <p className="text-xs text-slate-200 leading-relaxed">{currentTourSpec.description}</p>
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px]">
                <span className="text-cyan-300">
                  <strong className="font-mono uppercase text-[10px] mr-1">Where on SQ-5:</strong>
                  {currentTourSpec.whereOnBoard}
                </span>
                <span className="text-emerald-300">
                  <strong className="font-mono uppercase text-[10px] mr-1">Sunday Tip:</strong>
                  {currentTourSpec.sundayTip}
                </span>
              </div>
            </div>

            {currentTourSpec.id === 9 && (
              <div className="shrink-0 rounded-lg bg-[#131c2e] border border-cyan-500/40 p-2.5 space-y-2 lg:max-w-xs">
                <div className="flex flex-wrap items-center gap-1 text-[10px] font-mono">
                  <span
                    className={`px-1.5 py-0.5 rounded border ${
                      state.activeLayer === 'A'
                        ? 'bg-emerald-500/20 border-emerald-400 text-emerald-200'
                        : 'bg-amber-500/20 border-amber-400 text-amber-200'
                    }`}
                  >
                    1. Layer {state.activeLayer}
                  </span>
                  <span
                    className={`px-1.5 py-0.5 rounded border ${
                      state.activeMix === 'LR'
                        ? 'bg-emerald-500/20 border-emerald-400 text-emerald-200'
                        : 'bg-amber-500/20 border-amber-400 text-amber-200'
                    }`}
                  >
                    2. Mix {state.activeMix}
                  </span>
                  <span
                    className={`px-1.5 py-0.5 rounded border ${
                      state.activeScreen === 'processing'
                        ? 'bg-emerald-500/20 border-emerald-400 text-emerald-200'
                        : 'bg-amber-500/20 border-amber-400 text-amber-200'
                    }`}
                  >
                    3. {state.activeScreen}
                  </span>
                  <span
                    className={`px-1.5 py-0.5 rounded border ${
                      activePaflChannels.length === 0
                        ? 'bg-emerald-500/20 border-emerald-400 text-emerald-200'
                        : 'bg-amber-500/20 border-amber-400 text-amber-200'
                    }`}
                  >
                    4. PAFL {activePaflChannels.length === 0 ? 'Clear' : 'Active'}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={onHomeBaseReset}
                  className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-cyan-400 text-slate-950 text-xs font-black hover:brightness-110 transition-all shadow-[0_0_14px_rgba(34,211,238,0.4)] cursor-pointer"
                >
                  <LifeBuoy className="w-4 h-4" />
                  Run 3-Second Panic Reset
                </button>
                {panicResetConfirmed && isAtHomeBase && (
                  <div className="text-[11px] text-emerald-300 font-semibold">
                    Home Base active: Layer A · Main LR · Processing · PAFL cleared.
                  </div>
                )}
              </div>
            )}
          </div>
        </section>
      )}

      {activeMission && activeStep && (
        <section
          aria-label="Next step coach"
          className="no-print rounded-xl bg-gradient-to-r from-cyan-500/12 via-[var(--bg-surface)] to-amber-500/10 border border-cyan-500/45 px-3.5 py-2.5 shadow-md"
        >
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-2.5">
            <div className="space-y-1 min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-cyan-400 text-slate-950 text-[10px] font-mono font-black tracking-wide shrink-0">
                  <Target className="w-3 h-3" />
                  NEXT STEP ({activeStepNumber} of {stepResults.length})
                </span>
                <span className="text-xs sm:text-sm font-bold text-[var(--text-primary)]">
                  {stepGuide?.cueText ?? activeStep.instruction}
                </span>
              </div>
              {stepGuide?.whyText && (
                <p className="text-[11px] text-[var(--text-secondary)] leading-snug">
                  <strong className="font-semibold text-[var(--accent-cyan)] mr-1">Why:</strong>
                  {stepGuide.whyText}
                </p>
              )}
              {!stepGuide && showHints && (
                <p className="text-[11px] text-[var(--accent-amber)] leading-snug">
                  <strong className="font-semibold mr-1">Hint:</strong>
                  {activeStep.hint}
                </p>
              )}
              {activeMission.whyThisLab && (
                <p className="text-[11px] text-[var(--text-muted)] leading-snug">
                  <strong className="font-semibold text-[var(--text-secondary)] mr-1">
                    Why this lab:
                  </strong>
                  {activeMission.whyThisLab}
                </p>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              {!progress.guidedMode && (
                <button
                  type="button"
                  onClick={() => setGuidedMode(true)}
                  className="px-2.5 py-1.5 rounded-lg text-[11px] font-semibold console-elevated text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
                >
                  Show Spotlight
                </button>
              )}
              {showTakeMeThere && stepGuide && (
                <button
                  type="button"
                  onClick={() => onNavigateToGuideTarget(stepGuide)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-cyan-400 text-slate-950 text-xs font-black hover:brightness-110 transition-all shadow-[0_0_12px_rgba(34,211,238,0.35)] cursor-pointer"
                >
                  <Navigation className="w-3.5 h-3.5" />
                  <span>{takeMeThereLabel}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>
        </section>
      )}

      {coachToast && (
        <div
          role="status"
          aria-live="polite"
          className={`no-print rounded-xl border px-3.5 py-2.5 flex items-start justify-between gap-3 text-xs shadow-lg ${
            coachToast.tone === 'warn'
              ? 'callout-amber'
              : 'callout-cyan'
          }`}
        >
          <div className="flex items-start gap-2 min-w-0">
            {coachToast.tone === 'warn' ? (
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
            ) : (
              <Lightbulb className="w-4 h-4 shrink-0 mt-0.5" />
            )}
            <span className="leading-snug font-medium">{coachToast.message}</span>
          </div>
          <button
            type="button"
            onClick={onDismissCoachToast}
            aria-label="Dismiss coaching tip"
            className="p-0.5 rounded hover:bg-black/15 shrink-0 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}
    </div>
  );
}
