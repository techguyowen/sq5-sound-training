import { useCallback, useEffect, useMemo, useReducer, useRef, useState } from 'react';
import { createInitialSQ5State, sq5Reducer, type SQ5Action } from '../../state/sq5Reducer';
import { useProgress } from '../../state/ProgressContext';
import { SIMULATOR_MISSIONS } from '../../data/missions';
import type {
  ExperienceMode,
  MissionStepGuide,
  SQ5ConsoleState,
  SQ5SendBus,
} from '../../types/domain';
import { ChannelStripPanel } from './ChannelStripPanel';
import { FaderBank } from './FaderBank';
import { EqAndExtrasPanel } from './EqAndExtrasPanel';
import { TourAndMissionBar, TourHotspotBadge } from './TourAndMissionBar';
import { TouchscreenPanel } from './TouchscreenPanel';
import {
  MIX_BUTTONS,
  buildGroupedMissions,
  getMixButtonLabel,
  type CoachToast,
  type TourZoneId,
} from './simulatorConfig';

export interface SQ5SimulatorProps {
  initialMissionId?: string | null;
  returnLessonTitle?: string | null;
  onReturnToLesson?: () => void;
}

const DEFAULT_BEGINNER_MISSION_ID =
  SIMULATOR_MISSIONS.find((m) => m.id === 'lab-basic-first-sound')?.id ??
  SIMULATOR_MISSIONS[0]?.id ??
  null;

function resolveMissionId(candidate?: string | null): string | null {
  if (!candidate) return null;
  return SIMULATOR_MISSIONS.some((m) => m.id === candidate) ? candidate : null;
}

function resolveInitialMissionId(
  initialMissionId: string | null | undefined,
  experienceMode: ExperienceMode,
): string | null {
  const explicit = resolveMissionId(initialMissionId);
  if (explicit) return explicit;
  return experienceMode === 'experienced' ? null : DEFAULT_BEGINNER_MISSION_ID;
}

function buildMissionState(missionId: string | null): SQ5ConsoleState {
  const base = createInitialSQ5State();
  const target = SIMULATOR_MISSIONS.find((m) => m.id === missionId);
  return target?.initialSetup ? target.initialSetup(base) : base;
}

export function SQ5Simulator({
  initialMissionId,
  returnLessonTitle,
  onReturnToLesson,
}: SQ5SimulatorProps = {}) {
  const { progress, markMissionComplete } = useProgress();
  const groupedMissions = useMemo(() => buildGroupedMissions(SIMULATOR_MISSIONS), []);

  const [activeMissionId, setActiveMissionId] = useState<string | null>(() =>
    resolveInitialMissionId(initialMissionId, progress.experienceMode),
  );
  const [state, dispatch] = useReducer(sq5Reducer, activeMissionId, buildMissionState);
  const [missionExpanded, setMissionExpanded] = useState(true);
  const [showHints, setShowHints] = useState(false);
  const [tourOpen, setTourOpen] = useState(false);
  const [activeTourZone, setActiveTourZone] = useState<TourZoneId>(1);
  const [panicResetConfirmed, setPanicResetConfirmed] = useState(false);
  const [ioSubTab, setIoSubTab] = useState<'inputs' | 'outputs'>('inputs');
  const [utilityFocus, setUtilityFocus] = useState(false);
  const [latchedSafeSteps, setLatchedSafeSteps] = useState<string[]>([]);
  const [labFirstMode, setLabFirstMode] = useState(false);
  const [coachToast, setCoachToast] = useState<CoachToast | null>(null);
  const coachToastKeyRef = useRef<string | null>(null);
  const toastTimerRef = useRef<number | null>(null);
  const prevStepRef = useRef<{ missionId: string | null; stepId: string | null }>({
    missionId: null,
    stepId: null,
  });

  const dismissCoachToast = useCallback(() => {
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
      toastTimerRef.current = null;
    }
    coachToastKeyRef.current = null;
    setCoachToast(null);
  }, []);

  const showCoachToast = useCallback((toast: CoachToast) => {
    if (coachToastKeyRef.current === toast.key) return;
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    coachToastKeyRef.current = toast.key;
    setCoachToast(toast);
    toastTimerRef.current = window.setTimeout(() => {
      toastTimerRef.current = null;
      coachToastKeyRef.current = null;
      setCoachToast(null);
    }, 6000);
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  const loadMission = (missionId: string | null) => {
    setActiveMissionId(missionId);
    setShowHints(false);
    setPanicResetConfirmed(false);
    setIoSubTab('inputs');
    setUtilityFocus(false);
    setLatchedSafeSteps([]);
    dismissCoachToast();
    prevStepRef.current = { missionId, stepId: null };
    dispatch({ type: 'LOAD_STATE', state: buildMissionState(missionId) });
  };

  useEffect(() => {
    const validId = resolveMissionId(initialMissionId);
    if (validId) {
      setActiveMissionId(validId);
      setShowHints(false);
      setMissionExpanded(true);
      setPanicResetConfirmed(false);
      setIoSubTab('inputs');
      setUtilityFocus(false);
      setLatchedSafeSteps([]);
      dismissCoachToast();
      prevStepRef.current = { missionId: validId, stepId: null };
      dispatch({ type: 'LOAD_STATE', state: buildMissionState(validId) });
    }
  }, [initialMissionId, dismissCoachToast]);

  const activeMission = useMemo(
    () => SIMULATOR_MISSIONS.find((m) => m.id === activeMissionId) ?? null,
    [activeMissionId],
  );
  const activeMissionGroupItem = activeMission ? groupedMissions.byId[activeMission.id] : undefined;

  const stepResults = useMemo(() => {
    if (!activeMission) return [];
    const latchedSet = new Set(latchedSafeSteps);
    return activeMission.steps.map((step) => ({
      step,
      done: latchedSet.has(step.id) || step.isSatisfied(state),
    }));
  }, [activeMission, state, latchedSafeSteps]);

  const completedStepsCount = stepResults.filter((r) => r.done).length;
  const activeStepIndex = stepResults.findIndex((r) => !r.done);
  const activeStep = activeStepIndex >= 0 ? stepResults[activeStepIndex].step : null;
  const activeStepNumber = activeStepIndex >= 0 ? activeStepIndex + 1 : 0;
  const activeGuide: MissionStepGuide | null =
    progress.guidedMode && activeMission ? activeStep?.guide ?? null : null;
  const allStepsDone =
    activeMission !== null && stepResults.length > 0 && completedStepsCount === stepResults.length;

  useEffect(() => {
    if (activeMission && allStepsDone) {
      markMissionComplete(activeMission.id);
    }
  }, [activeMission, allStepsDone, markMissionComplete]);

  const nextMission = useMemo(() => {
    if (!activeMission) return null;
    const idx = SIMULATOR_MISSIONS.findIndex((m) => m.id === activeMission.id);
    return idx >= 0 && idx < SIMULATOR_MISSIONS.length - 1 ? SIMULATOR_MISSIONS[idx + 1] : null;
  }, [activeMission]);

  const selectedCh =
    state.channels[state.selectedChannelId] ?? state.channels[state.channelOrder[0]];
  const activeSendBus: SQ5SendBus | null = state.activeMix === 'LR' ? null : state.activeMix;
  const isSendsOnFaders = activeSendBus !== null;
  const activeMixMeta = MIX_BUTTONS.find((m) => m.id === state.activeMix) ?? MIX_BUTTONS[0];
  const activePaflChannels = state.channelOrder
    .map((id) => state.channels[id])
    .filter((ch) => ch.pafl);
  const isAtHomeBase =
    state.activeLayer === 'A' &&
    state.activeMix === 'LR' &&
    state.activeScreen === 'processing' &&
    activePaflChannels.length === 0;

  useEffect(() => {
    const currentStepId = activeStep?.id ?? null;
    const prev = prevStepRef.current;
    if (
      prev.missionId === activeMissionId &&
      prev.stepId !== null &&
      currentStepId !== null &&
      prev.stepId !== currentStepId &&
      activeStep !== null
    ) {
      const stepMentionsPafl =
        activeStep.guide?.target === 'fader-pafl' || /\bpafl\b/i.test(activeStep.instruction);
      const hasStrayPafl = activePaflChannels.some(
        (ch) => !activeStep.guide?.channelId || ch.id !== activeStep.guide.channelId,
      );
      if (hasStrayPafl && !stepMentionsPafl) {
        showCoachToast({
          key: `pafl-step-${currentStepId}`,
          tone: 'tip',
          message:
            'Remember to turn amber PAFL off when you’re done checking headphones so the meter returns to Main LR.',
        });
      }
    }
    prevStepRef.current = { missionId: activeMissionId, stepId: currentStepId };
  }, [activeMissionId, activeStep, activePaflChannels, showCoachToast]);

  const guidedDispatch = useCallback(
    (action: SQ5Action) => {
      switch (action.type) {
        case 'TOGGLE_48V': {
          const ch = state.channels[action.channelId];
          if (ch && !ch.phantom48v && !ch.muted) {
            showCoachToast({
              key: `48v-unmuted-${ch.id}`,
              tone: 'warn',
              message: `Heads up: ${ch.name} is unmuted! On a real SQ-5, always Mute first before turning +48V on or off to prevent a loud speaker pop.`,
            });
          } else if (
            activeMission?.id === 'puzzle-stagebox-mismatch' &&
            action.channelId === 'ch11' &&
            ch?.muted
          ) {
            setLatchedSafeSteps((prev) =>
              prev.includes('diag-sm-mute-ch11') ? prev : [...prev, 'diag-sm-mute-ch11'],
            );
          }
          break;
        }
        case 'TOGGLE_PAD_20DB': {
          const ch = state.channels[action.channelId];
          if (ch && ch.source !== 'USB' && !ch.muted) {
            showCoachToast({
              key: `pad-unmuted-${ch.id}`,
              tone: 'warn',
              message: `Heads up: ${ch.name} is unmuted! On a real SQ-5, always Mute first before toggling the -20 dB Pad to prevent a loud thump or pop in the PA.`,
            });
          } else if (
            activeMission?.id === 'lab-pro-dual-sq-tieline' &&
            action.channelId === 'ch9' &&
            ch?.muted
          ) {
            setLatchedSafeSteps((prev) =>
              prev.includes('pro1-mute-ch9') ? prev : [...prev, 'pro1-mute-ch9'],
            );
          }
          break;
        }
        case 'SET_BUS_CONFIG': {
          if (action.auxCount !== state.busConfig.auxCount) {
            showCoachToast({
              key: 'bus-config-mute-warning',
              tone: 'warn',
              message:
                'Pre-service only! On a real SQ-5, changing Bus Config (Aux / Group split) mutes ALL live audio for ~2 seconds while the FPGA rebuilds.',
            });
          }
          break;
        }
        case 'SET_SEND': {
          const stepGuide = activeStep?.guide ?? null;
          if (activeMission && state.activeMix === action.bus && stepGuide) {
            const stepText = `${stepGuide.cueText} ${activeStep?.instruction ?? ''}`;
            const lrNeeded =
              stepGuide.target === 'mix-lr' ||
              (stepGuide.target === 'fader-slider' &&
                !/\b(aux|fx|send|iem|stream)\b/i.test(stepText));
            if (lrNeeded) {
              const mixLabel = getMixButtonLabel(action.bus);
              showCoachToast({
                key: `sends-on-faders-${action.bus}`,
                tone: 'tip',
                message: `Tip: You're moving ${mixLabel} Sends on Faders right now, not the Main Sanctuary Speakers. Press LR on the right when you want FOH!`,
              });
            }
          }
          break;
        }
        case 'TOGGLE_AMM_CHANNEL': {
          const ch = state.channels[action.channelId];
          if (ch && !ch.ammAssigned && (action.channelId === 'ch3' || action.channelId === 'ch4')) {
            showCoachToast({
              key: `amm-vocal-${ch.id}`,
              tone: 'warn',
              message:
                "Heads up: Singing vocals don't belong in AMM — gain-sharing can duck harmonies mid-chorus! Use AMM only for speaking mics.",
            });
          }
          break;
        }
        case 'TOGGLE_HPF': {
          const ch = state.channels[action.channelId];
          if (ch && !ch.hpfOn && (ch.id === 'ch8' || ch.id === 'ch9') && ch.hpfHz > 80) {
            showCoachToast({
              key: `hpf-lowend-${ch.id}`,
              tone: 'warn',
              message:
                'Careful: High-passing Kick or Bass above 80 Hz removes their chesty low-end punch! Usually leave HPF off or around 30–40 Hz.',
            });
          }
          break;
        }
        case 'SET_HPF_HZ': {
          const ch = state.channels[action.channelId];
          if (
            ch &&
            ch.hpfOn &&
            (ch.id === 'ch8' || ch.id === 'ch9') &&
            ch.hpfHz <= 80 &&
            action.hpfHz > 80
          ) {
            showCoachToast({
              key: `hpf-lowend-${ch.id}`,
              tone: 'warn',
              message:
                'Careful: High-passing Kick or Bass above 80 Hz removes their chesty low-end punch! Usually leave HPF off or around 30–40 Hz.',
            });
          }
          break;
        }
        case 'SELECT_CHANNEL': {
          const stepMentionsPafl =
            activeStep?.guide?.target === 'fader-pafl' ||
            (activeStep !== null && /\bpafl\b/i.test(activeStep.instruction));
          const otherPafl = state.channelOrder.some(
            (id) => id !== action.channelId && state.channels[id].pafl,
          );
          if (otherPafl && !stepMentionsPafl) {
            showCoachToast({
              key: `pafl-switch-${action.channelId}`,
              tone: 'tip',
              message:
                'Remember to turn amber PAFL off when you’re done checking headphones so the meter returns to Main LR.',
            });
          }
          break;
        }
        default:
          break;
      }
      dispatch(action);
    },
    [state, activeMission, activeStep, showCoachToast],
  );

  const handleNavigateToGuideTarget = (guide: MissionStepGuide) => {
    if (guide.screenTab && guide.screenTab !== state.activeScreen) {
      dispatch({ type: 'SET_SCREEN', screen: guide.screenTab });
    }
    if (guide.screenTab === 'setup') {
      setUtilityFocus(Boolean(guide.utilityFocus));
    }
    if (guide.ioSubTab && guide.ioSubTab !== ioSubTab) {
      setIoSubTab(guide.ioSubTab);
    }
    if (
      guide.channelId &&
      guide.target !== 'fader-sel' &&
      guide.channelId !== state.selectedChannelId
    ) {
      dispatch({ type: 'SELECT_CHANNEL', channelId: guide.channelId });
    }
  };

  const handleSelectTourZone = (zone: TourZoneId) => {
    setTourOpen(true);
    setActiveTourZone(zone);
    if (zone !== 9) setPanicResetConfirmed(false);
  };

  const handleStepTourZone = (delta: -1 | 1) => {
    const next = ((activeTourZone - 1 + delta + 9) % 9) + 1;
    setActiveTourZone(next as TourZoneId);
    setPanicResetConfirmed(false);
  };

  const handleHomeBaseReset = () => {
    dispatch({ type: 'SET_LAYER', layer: 'A' });
    dispatch({ type: 'SET_MIX', mix: 'LR' });
    dispatch({ type: 'SET_SCREEN', screen: 'processing' });
    setUtilityFocus(false);
    for (const id of state.channelOrder) {
      if (state.channels[id].pafl) {
        dispatch({ type: 'TOGGLE_PAFL', channelId: id });
      }
    }
    setPanicResetConfirmed(true);
  };

  return (
    <div className="space-y-3">
      <div className="print-only hidden rounded-lg border border-slate-500 p-3 text-xs text-slate-800">
        Interactive Allen &amp; Heath SQ-5 Simulator controls are hidden in print view. Active mission:{' '}
        <strong>{activeMission ? activeMission.title : 'Free-Play Sandbox'}</strong>.
      </div>

      <TourAndMissionBar
        state={state}
        dispatch={guidedDispatch}
        groupedMissions={groupedMissions}
        activeMissionId={activeMissionId}
        activeMission={activeMission}
        activeMissionGroupItem={activeMissionGroupItem}
        stepResults={stepResults}
        activeStep={activeStep}
        activeStepNumber={activeStepNumber}
        activeGuide={activeGuide}
        ioSubTab={ioSubTab}
        onNavigateToGuideTarget={handleNavigateToGuideTarget}
        completedStepsCount={completedStepsCount}
        allStepsDone={allStepsDone}
        nextMission={nextMission}
        missionExpanded={missionExpanded}
        onToggleMissionExpanded={() => setMissionExpanded((v) => !v)}
        showHints={showHints}
        onToggleHints={() => setShowHints((v) => !v)}
        labFirstMode={labFirstMode}
        onToggleLabFirstMode={() => setLabFirstMode((v) => !v)}
        coachToast={coachToast}
        onDismissCoachToast={dismissCoachToast}
        onLoadMission={loadMission}
        tourOpen={tourOpen}
        onSetTourOpen={setTourOpen}
        activeTourZone={activeTourZone}
        onSelectTourZone={handleSelectTourZone}
        onStepTourZone={handleStepTourZone}
        activePaflChannels={activePaflChannels}
        isAtHomeBase={isAtHomeBase}
        panicResetConfirmed={panicResetConfirmed}
        onHomeBaseReset={handleHomeBaseReset}
        returnLessonTitle={returnLessonTitle}
        onReturnToLesson={onReturnToLesson}
      />

      <section
        aria-label="Allen & Heath SQ-5 Console Surface"
        className="no-print rounded-2xl bg-gradient-to-b from-[#111620] to-[#0a0d14] border-2 border-[#2a3446] text-slate-100 p-3 sm:p-4 shadow-2xl space-y-3.5"
      >
        <div className="flex flex-wrap items-center justify-between gap-2 px-1 pb-1.5 border-b border-slate-800/90">
          <div className="flex items-center gap-2.5">
            <span className="text-[11px] font-black tracking-[0.2em] uppercase text-slate-300">
              ALLEN&amp;HEATH
            </span>
            <span className="px-1.5 py-0.5 rounded bg-cyan-500/20 border border-cyan-500/40 text-[10px] font-mono font-black text-cyan-300">
              SQ-5
            </span>
            <span className="hidden sm:inline text-[10px] font-mono text-slate-500">
              96kHz XCVI FPGA DIGITAL MIXER
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-2 text-[10px] font-mono text-slate-400">
            {tourOpen && (
              <TourHotspotBadge
                zone={9}
                activeZone={activeTourZone}
                onSelect={handleSelectTourZone}
                label="3-Sec Panic Reset"
              />
            )}
            <span
              className={`px-2 py-0.5 rounded border ${
                isAtHomeBase
                  ? 'bg-emerald-500/15 border-emerald-500/35 text-emerald-300'
                  : 'bg-amber-500/15 border-amber-500/35 text-amber-300'
              }`}
            >
              {isAtHomeBase
                ? 'Home Base: Layer A · LR · Processing'
                : `Active: Layer ${state.activeLayer} · ${activeMixMeta.label} · ${state.activeScreen}`}
            </span>
            <span className="flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
              SLink 96kHz
            </span>
            <span className="hidden md:inline">
              Bus: {state.busConfig.auxCount} Aux / {state.busConfig.groupCount} Grp
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-[264px_minmax(0,1fr)_256px] gap-2.5 items-stretch">
          <ChannelStripPanel
            state={state}
            dispatch={guidedDispatch}
            selectedCh={selectedCh}
            beginnerLabels={progress.beginnerLabels}
            tourOpen={tourOpen}
            activeTourZone={activeTourZone}
            onSelectTourZone={handleSelectTourZone}
            activeGuide={activeGuide}
          />

          <TouchscreenPanel
            state={state}
            dispatch={guidedDispatch}
            selectedCh={selectedCh}
            isSendsOnFaders={isSendsOnFaders}
            tourOpen={tourOpen}
            activeTourZone={activeTourZone}
            onSelectTourZone={handleSelectTourZone}
            activeGuide={activeGuide}
            ioSubTab={ioSubTab}
            onIoSubTabChange={setIoSubTab}
            missionId={activeMissionId}
            utilityFocus={utilityFocus}
            onUtilityFocusChange={setUtilityFocus}
          />

          <EqAndExtrasPanel
            state={state}
            dispatch={guidedDispatch}
            selectedCh={selectedCh}
            tourOpen={tourOpen}
            activeTourZone={activeTourZone}
            onSelectTourZone={handleSelectTourZone}
            activeGuide={activeGuide}
          />
        </div>

        <FaderBank
          state={state}
          dispatch={guidedDispatch}
          selectedCh={selectedCh}
          activeSendBus={activeSendBus}
          isSendsOnFaders={isSendsOnFaders}
          beginnerLabels={progress.beginnerLabels}
          tourOpen={tourOpen}
          activeTourZone={activeTourZone}
          onSelectTourZone={handleSelectTourZone}
          activeGuide={activeGuide}
        />
      </section>
    </div>
  );
}
