import { useCallback, useEffect, useMemo, useReducer, useRef, useState } from 'react';
import { createInitialSQ5State, sq5Reducer, type SQ5Action } from '../../state/sq5Reducer';
import { useProgress } from '../../state/ProgressContext';
import { SIMULATOR_MISSIONS } from '../../data/missions';
import type {
  MissionStepGuide,
  SQ5ConsoleState,
  SQ5SendBus,
  SimulatorGuideTarget,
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

type LabPanel = 'faders' | 'strip' | 'screen' | 'eq' | 'softkeys';

function panelFor(target: SimulatorGuideTarget): LabPanel {
  if (target === 'strip-peq' || target === 'mix-fx1') return 'eq';
  if (target === 'softkeys') return 'softkeys';
  if (target.startsWith('strip-') || target === 'channel-strip') return 'strip';
  if (/^(screen-tabs|io-|routing-|setup-|scenes-|fx-|meters-)/.test(target)) return 'screen';
  return 'faders';
}

interface StepFocusConfig {
  panel: LabPanel;
  channelIds?: readonly string[];
  showDcas?: boolean;
  showFx1?: boolean;
  focusedAuxBus?: SQ5SendBus;
  showCompanionScreen?: boolean;
  showCompanionFaders?: boolean;
  showRightSoftKeys?: boolean;
  showCh12Mute?: boolean;
  showCh9Mute?: boolean;
}

function getStepFocusConfig(
  missionId: string | null,
  stepId: string | null,
  target: SimulatorGuideTarget | null,
): StepFocusConfig {
  const basePanel = target ? panelFor(target) : 'faders';

  if (missionId === 'lab-basic-sermon-media') {
    if (stepId === 'sermon-unmute-pastor') {
      return { panel: 'faders', channelIds: ['ch1', 'ch6'] };
    }
    if (stepId === 'sermon-open-media') {
      return { panel: 'softkeys', showRightSoftKeys: true, showCh12Mute: true };
    }
  }
  if (missionId === 'lab-iem-sends-on-faders') {
    if (stepId === 'iem-raise-sends') {
      return { panel: 'faders', channelIds: ['ch3', 'ch5', 'ch6'], focusedAuxBus: 'Aux1' };
    }
    if (stepId === 'iem-prefader-and-master') {
      return { panel: 'screen', showCompanionFaders: true, channelIds: ['ch3'], focusedAuxBus: 'Aux1' };
    }
  }
  if (missionId === 'lab-livestream-bus-output') {
    if (stepId === 'ls-unmute-master') {
      return { panel: 'faders', focusedAuxBus: 'Aux3' };
    }
    if (stepId === 'ls-raise-sends') {
      return {
        panel: 'faders',
        channelIds: ['ch1', 'ch3', 'ch4', 'ch5', 'ch6', 'ch7', 'ch8', 'ch9', 'ch10', 'ch11'],
        focusedAuxBus: 'Aux3',
      };
    }
  }
  if (missionId === 'lab-dca-mutegroup-softkey' && stepId === 'dca-ride-fader') {
    return { panel: 'faders', showDcas: true };
  }
  if (missionId === 'lab-pro-dual-sq-tieline' && stepId === 'pro1-gain-and-unmute') {
    return { panel: 'strip', showCh9Mute: true };
  }
  if (missionId === 'lab-pro-rescue-botched' && stepId === 'pro4-panic-reset') {
    return { panel: 'faders', showCompanionScreen: true };
  }
  if (missionId === 'puzzle-silent-livestream') {
    if (stepId === 'diag-ls-sends') {
      return { panel: 'faders', channelIds: ['ch1', 'ch3'], focusedAuxBus: 'Aux3' };
    }
    if (stepId === 'diag-ls-unmute') {
      return { panel: 'faders', focusedAuxBus: 'Aux3' };
    }
  }
  if (target === 'softkeys') {
    return { panel: 'softkeys' };
  }

  return { panel: basePanel, showFx1: target === 'mix-fx1' };
}

function resolveInitialMissionId(initialMissionId: string | null | undefined): string | null {
  if (initialMissionId === null) return null;
  const explicit = resolveMissionId(initialMissionId);
  if (explicit) return explicit;
  return initialMissionId === undefined ? DEFAULT_BEGINNER_MISSION_ID : null;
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
    resolveInitialMissionId(initialMissionId),
  );
  const [state, dispatch] = useReducer(sq5Reducer, activeMissionId, buildMissionState);
  const [missionExpanded, setMissionExpanded] = useState(false);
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

  const prevInitialMissionIdRef = useRef<string | null | undefined>(initialMissionId);

  useEffect(() => {
    if (prevInitialMissionIdRef.current === initialMissionId) return;
    prevInitialMissionIdRef.current = initialMissionId;
    const nextId = resolveInitialMissionId(initialMissionId);
    setActiveMissionId(nextId);
    setShowHints(false);
    setMissionExpanded(false);
    setPanicResetConfirmed(false);
    setIoSubTab('inputs');
    setUtilityFocus(false);
    setLatchedSafeSteps([]);
    dismissCoachToast();
    prevStepRef.current = { missionId: nextId, stepId: null };
    dispatch({ type: 'LOAD_STATE', state: buildMissionState(nextId) });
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
  const stepGuide: MissionStepGuide | null = activeMission ? activeStep?.guide ?? null : null;
  const activeGuide: MissionStepGuide | null = progress.guidedMode ? stepGuide : null;
  const allStepsDone =
    activeMission !== null && stepResults.length > 0 && completedStepsCount === stepResults.length;
  const stepFocus = useMemo(
    () =>
      getStepFocusConfig(
        activeMissionId,
        activeStep?.id ?? null,
        stepGuide?.target ?? null,
      ),
    [activeMissionId, activeStep?.id, stepGuide?.target],
  );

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

  const renderFocusedStripTargetBar = () => {
    const targetChId = stepGuide?.channelId;
    if (!targetChId || state.selectedChannelId === targetChId) return null;
    const targetCh = state.channels[targetChId];
    if (!targetCh) return null;
    return (
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-amber-500/10 border border-amber-400/45 px-3.5 py-2 text-xs">
        <span className="text-[var(--text-primary)]">
          Showing <strong>Ch {selectedCh.number} ({selectedCh.name})</strong> — this step edits{' '}
          <strong>Ch {targetCh.number} ({targetCh.name})</strong>.
        </span>
        <button
          type="button"
          onClick={() => dispatch({ type: 'SELECT_CHANNEL', channelId: targetCh.id })}
          className="px-3 py-1.5 rounded-lg bg-amber-400 text-slate-950 font-bold hover:brightness-110 cursor-pointer"
        >
          Select Ch {targetCh.number}
        </button>
      </div>
    );
  };

  const renderFocusedSoftKey = (sk: SQ5ConsoleState['softKeys'][number]) => {
    const isMute = sk.action.startsWith('mute-group-');
    const isRec = sk.action === 'sq-drive-rec';
    const activeStyle =
      isMute || isRec
        ? 'bg-rose-600 border-rose-400 text-white shadow-[0_0_10px_rgba(239,68,68,0.5)]'
        : 'bg-cyan-500 border-cyan-300 text-slate-950 shadow-[0_0_10px_rgba(6,182,212,0.45)]';
    return (
      <button
        key={sk.id}
        type="button"
        aria-pressed={sk.active}
        aria-label={`SoftKey ${sk.id}: ${sk.label}`}
        onClick={() =>
          dispatch({ type: 'TRIGGER_SOFTKEY', softKeyId: sk.id, timestampMs: Date.now() })
        }
        className={`p-3 rounded-lg border text-left transition-all cursor-pointer ${
          sk.active
            ? activeStyle
            : 'bg-[#1d2536] border-slate-700 text-slate-200 hover:border-slate-500'
        }`}
      >
        <div className="flex items-center justify-between text-xs font-mono font-bold opacity-90">
          <span>SK{sk.id}</span>
          <span className={`w-2 h-2 rounded-full ${sk.active ? 'bg-white' : 'bg-slate-600'}`} />
        </div>
        <div className="text-sm font-bold mt-1">{sk.label}</div>
      </button>
    );
  };

  const renderFocusedSoftKeysPanel = () => {
    const keys = stepFocus.showRightSoftKeys
      ? state.softKeys.filter((sk) => sk.id === 7 || sk.id === 8)
      : state.softKeys.filter((sk) => sk.id >= 1 && sk.id <= 6);
    const ch12 = state.channels.ch12;
    return (
      <div className="max-w-xl mx-auto rounded-2xl bg-[#0e131e] border border-[#242e40] p-4 space-y-3 text-slate-100 shadow-xl">
        <div className="text-xs font-mono font-bold uppercase tracking-wider text-slate-300">
          {stepFocus.showRightSoftKeys ? 'SoftKeys 7–8' : 'SoftKeys 1–6'}
        </div>
        <div className={`grid gap-2.5 ${stepFocus.showRightSoftKeys ? 'grid-cols-2' : 'grid-cols-2 sm:grid-cols-3'}`}>
          {keys.map(renderFocusedSoftKey)}
        </div>
        {stepFocus.showCh12Mute && ch12 && (
          <div className="pt-3 border-t border-slate-800 flex items-center justify-between gap-3">
            <div>
              <div className="text-xs font-mono text-slate-400">CH {ch12.number}</div>
              <div className="text-sm font-bold text-white">{ch12.name}</div>
            </div>
            <button
              type="button"
              aria-pressed={ch12.muted}
              aria-label={`Toggle Mute for Ch ${ch12.number} (${ch12.name})`}
              onClick={() => dispatch({ type: 'TOGGLE_MUTE', channelId: ch12.id })}
              className={`px-4 py-2 rounded-lg text-xs font-mono font-black border transition-all cursor-pointer ${
                ch12.muted
                  ? 'bg-rose-600 border-rose-400 text-white shadow-[0_0_10px_rgba(239,68,68,0.55)]'
                  : 'bg-[#1d2536] border-slate-700 text-slate-200 hover:border-slate-500'
              }`}
            >
              {ch12.muted ? 'MUTED' : 'MUTE'}
            </button>
          </div>
        )}
      </div>
    );
  };

  const renderFocusedExtras = () => {
    if (!stepFocus.showCh9Mute) {
      return null;
    }
    const ch9 = state.channels.ch9;
    if (!ch9) return null;

    return (
      <div className="rounded-xl bg-[#131926] border border-[#263042] p-3.5 text-slate-100">
        <div className="flex items-center justify-between gap-3">
          <div>
            <div className="text-xs font-mono text-slate-400">CH {ch9.number}</div>
            <div className="text-sm font-bold text-white">{ch9.name}</div>
          </div>
          <button
            type="button"
            aria-pressed={ch9.muted}
            aria-label={`Toggle Mute for Ch ${ch9.number} (${ch9.name})`}
            onClick={() => dispatch({ type: 'TOGGLE_MUTE', channelId: ch9.id })}
            className={`px-4 py-2 rounded-lg text-xs font-mono font-black border transition-all cursor-pointer ${
              ch9.muted
                ? 'bg-rose-600 border-rose-400 text-white shadow-[0_0_10px_rgba(239,68,68,0.55)]'
                : 'bg-[#1d2536] border-slate-700 text-slate-200 hover:border-slate-500'
            }`}
          >
            {ch9.muted ? 'MUTED' : 'MUTE'}
          </button>
        </div>
      </div>
    );
  };

  const focusedChannelIds =
    stepFocus.channelIds ?? [stepGuide?.channelId ?? selectedCh.id];
  const focusedNeedsLayerBar =
    stepGuide?.target === 'layer-bar' ||
    focusedChannelIds.some((id) => !state.layerChannels[state.activeLayer].includes(id));

  return (
    <div className={activeMission ? 'space-y-2.5' : 'space-y-2'}>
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

      {activeMission && !allStepsDone && (
        <section
          aria-label="Focused SQ-5 Exercise Controls"
          className="no-print space-y-2.5"
        >
          {stepFocus.panel === 'faders' && (
            <FaderBank
              state={state}
              dispatch={guidedDispatch}
              selectedCh={selectedCh}
              activeSendBus={activeSendBus}
              isSendsOnFaders={isSendsOnFaders}
              beginnerLabels={false}
              tourOpen={false}
              activeTourZone={activeTourZone}
              onSelectTourZone={handleSelectTourZone}
              activeGuide={activeGuide}
              stepGuideTarget={stepGuide?.target ?? null}
              focusedLabMode
              focusedChannelIds={focusedChannelIds}
              forceLayerBar={focusedNeedsLayerBar}
              focusedAuxBus={stepFocus.focusedAuxBus ?? null}
              showDcasInFocused={stepFocus.showDcas}
              showFx1InFocused={stepFocus.showFx1}
            />
          )}

          {stepFocus.panel === 'softkeys' && renderFocusedSoftKeysPanel()}

          {stepFocus.panel === 'strip' && (() => {
            const extras = renderFocusedExtras();
            return (
              <div className={`${extras ? 'max-w-3xl' : 'max-w-md'} mx-auto space-y-3`}>
                {renderFocusedStripTargetBar()}
                <div className={extras ? 'grid grid-cols-1 md:grid-cols-[minmax(0,1fr)_240px] gap-4 items-start' : ''}>
                  <ChannelStripPanel
                    state={state}
                    dispatch={guidedDispatch}
                    selectedCh={selectedCh}
                    beginnerLabels={false}
                    tourOpen={false}
                    activeTourZone={activeTourZone}
                    onSelectTourZone={handleSelectTourZone}
                    activeGuide={activeGuide}
                    focusedTarget={stepGuide?.target ?? null}
                  />
                  {extras}
                </div>
              </div>
            );
          })()}

          {stepFocus.panel === 'screen' && (
            <div className="max-w-4xl mx-auto space-y-3">
              <TouchscreenPanel
                state={state}
                dispatch={guidedDispatch}
                selectedCh={selectedCh}
                isSendsOnFaders={isSendsOnFaders}
                tourOpen={false}
                activeTourZone={activeTourZone}
                onSelectTourZone={handleSelectTourZone}
                activeGuide={activeGuide}
                ioSubTab={ioSubTab}
                onIoSubTabChange={setIoSubTab}
                missionId={activeMissionId}
                utilityFocus={utilityFocus}
                onUtilityFocusChange={setUtilityFocus}
              />
            </div>
          )}

          {stepFocus.panel === 'eq' && (
            <div className="max-w-md mx-auto space-y-3">
              {renderFocusedStripTargetBar()}
              <EqAndExtrasPanel
                state={state}
                dispatch={guidedDispatch}
                selectedCh={selectedCh}
                tourOpen={false}
                activeTourZone={activeTourZone}
                onSelectTourZone={handleSelectTourZone}
                activeGuide={activeGuide}
              />
            </div>
          )}

          {stepFocus.showCompanionScreen && (
            <div className="max-w-4xl mx-auto">
              <TouchscreenPanel
                state={state}
                dispatch={guidedDispatch}
                selectedCh={selectedCh}
                isSendsOnFaders={isSendsOnFaders}
                tourOpen={false}
                activeTourZone={activeTourZone}
                onSelectTourZone={handleSelectTourZone}
                activeGuide={activeGuide}
                ioSubTab={ioSubTab}
                onIoSubTabChange={setIoSubTab}
                missionId={activeMissionId}
                utilityFocus={utilityFocus}
                onUtilityFocusChange={setUtilityFocus}
              />
            </div>
          )}

          {stepFocus.showCompanionFaders && (
            <FaderBank
              state={state}
              dispatch={guidedDispatch}
              selectedCh={selectedCh}
              activeSendBus={activeSendBus}
              isSendsOnFaders={isSendsOnFaders}
              beginnerLabels={false}
              tourOpen={false}
              activeTourZone={activeTourZone}
              onSelectTourZone={handleSelectTourZone}
              activeGuide={activeGuide}
              stepGuideTarget={stepGuide?.target ?? null}
              focusedLabMode
              focusedChannelIds={focusedChannelIds}
              forceLayerBar={focusedNeedsLayerBar}
              focusedAuxBus={stepFocus.focusedAuxBus ?? null}
            />
          )}
        </section>
      )}

      {!activeMission && (
        <section
          aria-label="Allen & Heath SQ-5 Console Surface"
          className="no-print rounded-2xl bg-gradient-to-b from-[#111620] to-[#0a0d14] border border-[#2a3446] text-slate-100 p-2.5 sm:p-3 shadow-2xl space-y-2.5"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 px-1 pb-1 border-b border-slate-800/80">
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-black tracking-[0.2em] uppercase text-slate-300">
                ALLEN&amp;HEATH
              </span>
              <span className="px-1.5 py-0.5 rounded bg-cyan-500/15 border border-cyan-500/35 text-[10px] font-mono font-bold text-cyan-300">
                SQ-5
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-2 text-[10px] font-mono text-slate-500">
              {tourOpen && (
                <TourHotspotBadge
                  zone={9}
                  activeZone={activeTourZone}
                  onSelect={handleSelectTourZone}
                  label="3-Sec Panic Reset"
                />
              )}
              <span
                className={`px-1.5 py-0.5 rounded border ${
                  isAtHomeBase
                    ? 'bg-emerald-500/10 border-emerald-500/25 text-emerald-300/90'
                    : 'bg-amber-500/10 border-amber-500/30 text-amber-300'
                }`}
              >
                {isAtHomeBase
                  ? 'Layer A · LR · Processing'
                  : `Layer ${state.activeLayer} · ${activeMixMeta.label} · ${state.activeScreen}`}
              </span>
              <span className="hidden sm:inline-flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400/80" />
                96kHz · {state.busConfig.auxCount}A/{state.busConfig.groupCount}G
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 xl:grid-cols-[264px_minmax(0,1fr)_256px] gap-2 items-stretch">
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
      )}
    </div>
  );
}
