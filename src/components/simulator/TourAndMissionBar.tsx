import { useEffect, useRef, useState, type Dispatch } from 'react';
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
  SlidersHorizontal,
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
  activeMissionGroupItem: _activeMissionGroupItem,
  stepResults,
  activeStep,
  activeStepNumber,
  ioSubTab,
  onNavigateToGuideTarget,
  completedStepsCount: _completedStepsCount,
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
  const [optionsOpen, setOptionsOpen] = useState(false);
  const [stepDetailsOpen, setStepDetailsOpen] = useState(false);
  const optionsRef = useRef<HTMLDivElement | null>(null);
  const lastMissionIdRef = useRef<string | null>(activeMissionId);

  if (activeMissionId) {
    lastMissionIdRef.current = activeMissionId;
  }

  useEffect(() => {
    setStepDetailsOpen(false);
  }, [activeMissionId]);

  useEffect(() => {
    if (!optionsOpen) return;
    const onPointerDown = (e: MouseEvent) => {
      if (optionsRef.current && !optionsRef.current.contains(e.target as Node)) {
        setOptionsOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOptionsOpen(false);
      }
    };
    window.addEventListener('mousedown', onPointerDown);
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('mousedown', onPointerDown);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [optionsOpen]);

  const anyOptionActive = progress.guidedMode || labFirstMode || progress.beginnerLabels;
  const isInLabsMode = activeMission !== null;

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

  const handleEnterLabsMode = () => {
    if (isInLabsMode) return;
    const targetId =
      lastMissionIdRef.current ??
      nextUnfinishedItem?.mission.id ??
      sequentialMissions[0]?.mission.id ??
      null;
    if (targetId) {
      onLoadMission(targetId);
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
    <div className="space-y-2">
      <section className="console-surface rounded-xl">
        <div className="flex flex-wrap items-center justify-between gap-2 px-2.5 py-1.5">
          {/* Left: Return to Lesson + Mode Toggle + Active Mission Select */}
          <div className="flex flex-wrap items-center gap-2 min-w-0">
            {returnLessonTitle && onReturnToLesson && (
              <button
                type="button"
                onClick={onReturnToLesson}
                className="inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[11px] font-semibold border bg-emerald-500/15 border-emerald-500/40 text-[var(--accent-emerald)] hover:bg-emerald-500/25 transition-colors cursor-pointer shrink-0"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span className="max-w-[140px] truncate">{returnLessonTitle}</span>
              </button>
            )}

            <div
              role="group"
              aria-label="Simulator mode"
              className="inline-flex items-center p-0.5 rounded-lg console-elevated shrink-0"
            >
              <button
                type="button"
                onClick={() => onLoadMission(null)}
                aria-pressed={!isInLabsMode}
                className={`px-2.5 py-1 rounded-md text-[11px] font-semibold transition-colors cursor-pointer ${
                  !isInLabsMode
                    ? 'bg-cyan-500 text-slate-950 shadow-sm'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                Sandbox
              </button>
              <button
                type="button"
                onClick={handleEnterLabsMode}
                aria-pressed={isInLabsMode}
                className={`px-2.5 py-1 rounded-md text-[11px] font-semibold transition-colors cursor-pointer ${
                  isInLabsMode
                    ? 'bg-cyan-500 text-slate-950 shadow-sm'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                Labs
              </button>
            </div>

            {isInLabsMode && (
              <select
                value={activeMissionId ?? 'sandbox'}
                onChange={(e) => onLoadMission(e.target.value === 'sandbox' ? null : e.target.value)}
                aria-label="Select SQ-5 lab mission"
                className="px-2.5 py-1 rounded-lg text-xs font-semibold console-elevated text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--accent-cyan)] max-w-[260px] sm:max-w-[320px] truncate"
              >
                <option value="sandbox">Free-Play Sandbox</option>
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
            )}
          </div>

          {/* Right: Tour + Options popover + Browse Labs */}
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => onSetTourOpen(!tourOpen)}
              aria-pressed={tourOpen}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-semibold border transition-colors cursor-pointer ${
                tourOpen
                  ? 'bg-amber-400 text-slate-950 border-amber-200'
                  : 'console-elevated text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              <Compass className="w-3.5 h-3.5" />
              <span>Tour</span>
            </button>

            <div className="relative" ref={optionsRef}>
              <button
                type="button"
                onClick={() => setOptionsOpen((v) => !v)}
                aria-expanded={optionsOpen}
                aria-haspopup="menu"
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-semibold border transition-colors cursor-pointer ${
                  optionsOpen
                    ? 'bg-cyan-500/20 border-cyan-400/50 text-[var(--accent-cyan)]'
                    : 'console-elevated text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                <SlidersHorizontal className="w-3.5 h-3.5" />
                <span>Options</span>
                {anyOptionActive && (
                  <span
                    aria-label="Helper options active"
                    className="w-1.5 h-1.5 rounded-full bg-cyan-400"
                  />
                )}
              </button>

              {optionsOpen && (
                <div
                  role="menu"
                  aria-label="Simulator options"
                  className="absolute right-0 mt-1.5 w-56 rounded-xl console-surface border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-2xl p-1.5 z-40 space-y-0.5"
                >
                  <button
                    type="button"
                    role="menuitemcheckbox"
                    aria-checked={progress.guidedMode}
                    onClick={() => setGuidedMode(!progress.guidedMode)}
                    className="w-full flex items-center justify-between gap-2 px-2.5 py-2 rounded-lg text-xs font-medium text-[var(--text-primary)] hover:bg-[var(--bg-elevated)] transition-colors cursor-pointer"
                  >
                    <span className="inline-flex items-center gap-2">
                      <Target className="w-3.5 h-3.5 text-[var(--accent-cyan)]" />
                      Guide Me
                    </span>
                    <span
                      className={`text-[10px] font-mono font-bold px-1.5 py-0.5 rounded ${
                        progress.guidedMode
                          ? 'bg-cyan-500/20 text-[var(--accent-cyan)]'
                          : 'bg-[var(--bg-elevated)] text-[var(--text-muted)]'
                      }`}
                    >
                      {progress.guidedMode ? 'ON' : 'OFF'}
                    </span>
                  </button>

                  <button
                    type="button"
                    role="menuitemcheckbox"
                    aria-checked={labFirstMode}
                    onClick={onToggleLabFirstMode}
                    className="w-full flex items-center justify-between gap-2 px-2.5 py-2 rounded-lg text-xs font-medium text-[var(--text-primary)] hover:bg-[var(--bg-elevated)] transition-colors cursor-pointer"
                  >
                    <span className="inline-flex items-center gap-2">
                      <Zap className="w-3.5 h-3.5 text-[var(--accent-amber)]" />
                      Lab-First
                    </span>
                    <span
                      className={`text-[10px] font-mono font-bold px-1.5 py-0.5 rounded ${
                        labFirstMode
                          ? 'bg-amber-500/20 text-[var(--accent-amber)]'
                          : 'bg-[var(--bg-elevated)] text-[var(--text-muted)]'
                      }`}
                    >
                      {labFirstMode ? 'ON' : 'OFF'}
                    </span>
                  </button>

                  <button
                    type="button"
                    role="menuitemcheckbox"
                    aria-checked={progress.beginnerLabels}
                    onClick={() => setBeginnerLabels(!progress.beginnerLabels)}
                    className="w-full flex items-center justify-between gap-2 px-2.5 py-2 rounded-lg text-xs font-medium text-[var(--text-primary)] hover:bg-[var(--bg-elevated)] transition-colors cursor-pointer"
                  >
                    <span className="inline-flex items-center gap-2">
                      <Eye className="w-3.5 h-3.5 text-[var(--accent-emerald)]" />
                      Beginner Labels
                    </span>
                    <span
                      className={`text-[10px] font-mono font-bold px-1.5 py-0.5 rounded ${
                        progress.beginnerLabels
                          ? 'bg-emerald-500/20 text-[var(--accent-emerald)]'
                          : 'bg-[var(--bg-elevated)] text-[var(--text-muted)]'
                      }`}
                    >
                      {progress.beginnerLabels ? 'ON' : 'OFF'}
                    </span>
                  </button>

                  <div className="my-1 border-t border-[var(--border-subtle)]" />

                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      onLoadMission(activeMissionId);
                      setOptionsOpen(false);
                    }}
                    className="w-full flex items-center gap-2 px-2.5 py-2 rounded-lg text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-elevated)] transition-colors cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    {activeMission ? 'Reset Lab' : 'Reset Console'}
                  </button>
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={onToggleMissionExpanded}
              aria-expanded={missionExpanded}
              aria-controls="sq5-mission-body"
              className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-semibold border transition-colors cursor-pointer ${
                missionExpanded
                  ? 'bg-cyan-500/20 border-cyan-400/50 text-[var(--accent-cyan)]'
                  : 'console-elevated text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              <span>Browse Labs</span>
              {missionExpanded ? (
                <ChevronUp className="w-3.5 h-3.5" />
              ) : (
                <ChevronDown className="w-3.5 h-3.5" />
              )}
            </button>
          </div>
        </div>

        {missionExpanded && (
          <div
            id="sq5-mission-body"
            className="px-3 py-2.5 border-t border-[var(--border-subtle)] space-y-2"
          >
            {labFirstMode ? (
              <div className="rounded-lg bg-[var(--bg-elevated)]/75 border border-amber-500/35 p-2.5 space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2 min-w-0">
                    <Zap className="w-3.5 h-3.5 text-[var(--accent-amber)] shrink-0" />
                    <span className="text-xs font-bold text-[var(--text-primary)]">
                      Lab-First Mastery Rail
                    </span>
                    <span className="px-2 py-0.5 rounded-full bg-amber-500/15 border border-amber-500/35 text-[10px] font-mono font-bold text-[var(--accent-amber)]">
                      {masteryPercent}% ({masteryDoneCount}/{sequentialMissions.length})
                    </span>
                  </div>
                  {nextUnfinishedItem ? (
                    <button
                      type="button"
                      onClick={() => onLoadMission(nextUnfinishedItem.mission.id)}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-amber-400 text-slate-950 text-[11px] font-bold hover:brightness-110 cursor-pointer shrink-0"
                    >
                      <span>Next Unfinished</span>
                      <ArrowRight className="w-3 h-3" />
                    </button>
                  ) : (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-emerald-500/20 border border-emerald-500/45 text-[11px] font-bold text-[var(--accent-emerald)] shrink-0">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      All Labs Complete
                    </span>
                  )}
                </div>

                <div className="h-1 w-full rounded-full bg-slate-900/70 border border-[var(--border-subtle)] overflow-hidden">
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
                    Start ({groupedMissions.starter.length}):
                  </span>
                  {groupedMissions.starter.map(renderMissionPill)}
                </div>

                <div className="inline-flex flex-wrap items-center gap-1 pl-1.5 border-l border-[var(--border-subtle)]">
                  <span className="text-[10px] font-mono font-bold uppercase tracking-wide text-[var(--accent-cyan)] mr-0.5">
                    Core ({groupedMissions.core.length}):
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
          className="no-print rounded-xl bg-gradient-to-r from-cyan-500/10 via-[var(--bg-surface)] to-amber-500/8 border border-cyan-500/35 px-3 py-1.5"
        >
          <div className="flex flex-wrap sm:flex-nowrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-cyan-400 text-slate-950 text-[10px] font-mono font-black tracking-wide shrink-0">
                Step {activeStepNumber}/{stepResults.length}
              </span>
              <span className="text-xs font-semibold text-[var(--text-primary)] truncate">
                {stepGuide?.cueText ?? activeStep.instruction}
              </span>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              {!progress.guidedMode && (
                <button
                  type="button"
                  onClick={() => setGuidedMode(true)}
                  className="px-2 py-1 rounded-md text-[11px] font-semibold console-elevated text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
                >
                  Spotlight
                </button>
              )}
              {showTakeMeThere && stepGuide && (
                <button
                  type="button"
                  onClick={() => onNavigateToGuideTarget(stepGuide)}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-cyan-400 text-slate-950 text-[11px] font-black hover:brightness-110 transition-all cursor-pointer"
                >
                  <Navigation className="w-3 h-3" />
                  <span>{takeMeThereLabel}</span>
                </button>
              )}
              <button
                type="button"
                onClick={() => setStepDetailsOpen((v) => !v)}
                aria-expanded={stepDetailsOpen}
                className="inline-flex items-center gap-1 px-2 py-1 rounded-md text-[11px] font-semibold console-elevated text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
              >
                <HelpCircle className="w-3 h-3" />
                <span>{stepDetailsOpen ? 'Less' : 'Brief'}</span>
              </button>
            </div>
          </div>

          {stepDetailsOpen && (
            <div className="mt-2 pt-2 border-t border-[var(--border-subtle)] space-y-2 text-[11px]">
              <p className="text-[var(--text-secondary)] leading-relaxed">{activeMission.brief}</p>

              {(stepGuide?.whyText || activeMission.whyThisLab) && (
                <div className="space-y-1">
                  {stepGuide?.whyText && (
                    <p className="text-[var(--text-secondary)] leading-snug">
                      <strong className="font-semibold text-[var(--accent-cyan)] mr-1">Why:</strong>
                      {stepGuide.whyText}
                    </p>
                  )}
                  {activeMission.whyThisLab && (
                    <p className="text-[var(--text-muted)] leading-snug">
                      <strong className="font-semibold text-[var(--text-secondary)] mr-1">
                        Why this lab:
                      </strong>
                      {activeMission.whyThisLab}
                    </p>
                  )}
                </div>
              )}

              <div className="flex items-center justify-between gap-2 pt-0.5">
                <span className="text-[10px] font-mono uppercase tracking-wide text-[var(--text-muted)]">
                  Checklist ({stepResults.filter((r) => r.done).length}/{stepResults.length})
                </span>
                <button
                  type="button"
                  onClick={onToggleHints}
                  aria-pressed={showHints}
                  className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-semibold border transition-colors cursor-pointer ${
                    showHints
                      ? 'bg-amber-500/20 border-amber-500/50 text-[var(--accent-amber)]'
                      : 'console-elevated text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  <Lightbulb className="w-3 h-3" />
                  {showHints ? 'Hide Hints' : 'Show Hints'}
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-1.5">
                {stepResults.map(({ step, done }, idx) => (
                  <div
                    key={step.id}
                    className={`rounded-lg px-2.5 py-1.5 border text-[11px] transition-all ${
                      done
                        ? 'bg-emerald-500/15 border-emerald-500/40 text-[var(--text-primary)]'
                        : 'bg-[var(--bg-elevated)]/70 border-[var(--border-subtle)] text-[var(--text-secondary)]'
                    }`}
                  >
                    <div className="flex items-start gap-1.5">
                      {done ? (
                        <CheckCircle2 className="w-3.5 h-3.5 text-[var(--accent-emerald)] shrink-0 mt-0.5" />
                      ) : (
                        <Circle className="w-3.5 h-3.5 text-[var(--text-muted)] shrink-0 mt-0.5" />
                      )}
                      <div>
                        <div className={done ? 'font-semibold text-[var(--text-primary)]' : 'text-[var(--text-primary)]'}>
                          {idx + 1}. {step.instruction}
                        </div>
                        {showHints && !done && (
                          <div className="text-[10px] text-[var(--accent-amber)] mt-0.5">
                            Hint: {step.hint}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </section>
      )}

      {activeMission && allStepsDone && (
        <section
          aria-label="Lab complete"
          className="no-print rounded-xl px-3 py-2 bg-emerald-500/15 border border-emerald-500/45 flex flex-wrap items-center justify-between gap-2"
        >
          <div className="flex items-center gap-2 text-xs text-[var(--text-primary)] min-w-0">
            <Sparkles className="w-4 h-4 text-[var(--accent-emerald)] shrink-0" />
            <span className="truncate">
              <strong className="font-bold text-[var(--accent-emerald)] mr-1">Lab Passed!</strong>
              {activeMission.completionNote}
            </span>
          </div>
          {nextMission && (
            <button
              type="button"
              onClick={() => onLoadMission(nextMission.id)}
              className="px-2.5 py-1 rounded-md bg-emerald-500 text-slate-950 text-[11px] font-bold shrink-0 hover:brightness-110 cursor-pointer"
            >
              Next Lab →
            </button>
          )}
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
