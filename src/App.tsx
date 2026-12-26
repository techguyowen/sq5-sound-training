import { Suspense, lazy, useCallback, useEffect, useMemo, useState } from 'react';
import type { AppView, LessonLevel, TrackId } from './types/domain';
import { ProgressProvider, useProgress } from './state/ProgressContext';
import { Layout } from './components/Layout';
import { Dashboard } from './components/Dashboard';
import { GlobalSearchModal, type SearchJumpTarget } from './components/GlobalSearchModal';
import type { ReturnLessonRef } from './components/curriculum/CurriculumView';
import type { BoothTab } from './components/tools/BoothTools';
import { SQ5_LESSONS } from './data/sq5Lessons';
import { MIXING_STATION_LESSONS } from './data/mixingStationLessons';
import { FUNDAMENTALS_LESSONS } from './data/fundamentalsLessons';
import { SIMULATOR_MISSIONS } from './data/missions';
import { CRISIS_SCENARIOS } from './data/scenarios';

const CurriculumView = lazy(() =>
  import('./components/curriculum/CurriculumView').then((m) => ({ default: m.CurriculumView })),
);
const SQ5Simulator = lazy(() =>
  import('./components/simulator/SQ5Simulator').then((m) => ({ default: m.SQ5Simulator })),
);
const CrisisDrills = lazy(() =>
  import('./components/drills/CrisisDrills').then((m) => ({ default: m.CrisisDrills })),
);
const BoothTools = lazy(() =>
  import('./components/tools/BoothTools').then((m) => ({ default: m.BoothTools })),
);

const VALID_BOOTH_TABS: ReadonlySet<string> = new Set<BoothTab>([
  'glossary',
  'translator',
  'flashcards',
  'ear-lab',
  'checklists',
  'mentor-huddles',
  'mic-guide',
  'pocket-card',
  'cheat-sheet',
  'patch-sheet',
]);

interface ParsedHashRoute {
  view: AppView;
  track?: TrackId;
  lessonId?: string;
  missionId?: string | null;
  scenarioId?: string | null;
  tab?: BoothTab;
}

function parseHashRoute(rawHash: string): ParsedHashRoute | null {
  const cleaned = rawHash.replace(/^#\/?/, '').trim();
  if (!cleaned) return null;
  const parts = cleaned.split('/').map((s) => decodeURIComponent(s));
  const root = parts[0];

  if (root === 'dashboard') {
    return { view: 'dashboard' };
  }
  if (root === 'courses') {
    const track: TrackId | undefined =
      parts[1] === 'sq5' || parts[1] === 'mixing-station' || parts[1] === 'fundamentals'
        ? parts[1]
        : undefined;
    const lessonId = parts[2] || undefined;
    return { view: 'curriculum', track, lessonId };
  }
  if (root === 'simulator') {
    const missionId = !parts[1] || parts[1] === 'sandbox' ? null : parts[1];
    return { view: 'simulator', missionId };
  }
  if (root === 'drills') {
    const scenarioId = parts[1] || null;
    return { view: 'drills', scenarioId };
  }
  if (root === 'tools') {
    const tab = parts[1] && VALID_BOOTH_TABS.has(parts[1]) ? (parts[1] as BoothTab) : 'glossary';
    return { view: 'tools', tab };
  }
  return null;
}

function buildHash(route: ParsedHashRoute): string {
  switch (route.view) {
    case 'dashboard':
      return '#dashboard';
    case 'curriculum':
      if (route.track && route.lessonId) {
        return `#courses/${encodeURIComponent(route.track)}/${encodeURIComponent(route.lessonId)}`;
      }
      if (route.track) {
        return `#courses/${encodeURIComponent(route.track)}`;
      }
      return '#courses/sq5';
    case 'simulator':
      return route.missionId
        ? `#simulator/${encodeURIComponent(route.missionId)}`
        : '#simulator/sandbox';
    case 'drills':
      return route.scenarioId
        ? `#drills/${encodeURIComponent(route.scenarioId)}`
        : '#drills';
    case 'tools':
      return `#tools/${encodeURIComponent(route.tab ?? 'glossary')}`;
  }
}

function ViewFallback() {
  return (
    <div className="panel-card rounded-2xl p-10 text-center space-y-2" role="status" aria-live="polite">
      <div className="w-7 h-7 mx-auto rounded-full border-2 border-[var(--accent-cyan)] border-t-transparent animate-spin" />
      <div className="text-xs font-mono text-[var(--text-muted)]">Loading module...</div>
    </div>
  );
}

function AppShell() {
  const { progress, setLastLocation } = useProgress();

  const initialRoute = useMemo<ParsedHashRoute>(() => {
    const parsed = parseHashRoute(window.location.hash);
    if (parsed) return parsed;
    if (progress.lastView === 'curriculum') {
      return {
        view: 'curriculum',
        track: progress.lastTrack,
        lessonId: progress.lastLessonId ?? undefined,
      };
    }
    if (progress.lastView === 'simulator') {
      return {
        view: 'simulator',
        missionId: progress.lastMissionId,
      };
    }
    return { view: progress.lastView };
    // Intentionally evaluated once on mount from URL hash or persisted location.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const [activeView, setActiveView] = useState<AppView>(initialRoute.view);
  const [curriculumTrack, setCurriculumTrack] = useState<TrackId>(initialRoute.track ?? 'sq5');
  const [curriculumLessonId, setCurriculumLessonId] = useState<string | undefined>(
    initialRoute.lessonId,
  );
  const [curriculumLevel, setCurriculumLevel] = useState<LessonLevel | 'All'>('All');
  const [activeMissionId, setActiveMissionId] = useState<string | null>(
    initialRoute.missionId ?? null,
  );
  const [activeScenarioId, setActiveScenarioId] = useState<string | null>(
    initialRoute.scenarioId ?? null,
  );
  const [toolsTab, setToolsTab] = useState<BoothTab>(initialRoute.tab ?? 'glossary');
  const [toolsSearch, setToolsSearch] = useState('');
  const [returnLesson, setReturnLesson] = useState<ReturnLessonRef | null>(null);
  const [searchOpen, setSearchOpen] = useState(false);

  const syncHash = useCallback((route: ParsedHashRoute, replace = false) => {
    const nextHash = buildHash(route);
    if (window.location.hash === nextHash) return;
    if (replace) {
      window.history.replaceState(null, '', nextHash);
    } else {
      window.history.pushState(null, '', nextHash);
    }
  }, []);

  useEffect(() => {
    if (!window.location.hash) {
      syncHash(initialRoute, true);
    }
  }, [initialRoute, syncHash]);

  useEffect(() => {
    const handleHashChange = () => {
      const parsed = parseHashRoute(window.location.hash);
      if (!parsed) return;
      setActiveView(parsed.view);
      if (parsed.view === 'curriculum') {
        if (parsed.track) setCurriculumTrack(parsed.track);
        setCurriculumLessonId(parsed.lessonId);
      } else if (parsed.view === 'simulator') {
        setActiveMissionId(parsed.missionId ?? null);
      } else if (parsed.view === 'drills') {
        setActiveScenarioId(parsed.scenarioId ?? null);
      } else if (parsed.view === 'tools') {
        setToolsTab(parsed.tab ?? 'glossary');
      }
    };
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  useEffect(() => {
    setLastLocation({
      view: activeView,
      track: curriculumTrack,
      lessonId: curriculumLessonId ?? null,
      missionId: activeMissionId,
    });
  }, [activeView, curriculumTrack, curriculumLessonId, activeMissionId, setLastLocation]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const overallPercent = useMemo(() => {
    const total =
      SQ5_LESSONS.length +
      MIXING_STATION_LESSONS.length +
      FUNDAMENTALS_LESSONS.length +
      SIMULATOR_MISSIONS.length +
      CRISIS_SCENARIOS.length;
    if (total === 0) return 0;

    const done =
      SQ5_LESSONS.filter((l) => progress.completedLessons.includes(l.id)).length +
      MIXING_STATION_LESSONS.filter((l) => progress.completedLessons.includes(l.id)).length +
      FUNDAMENTALS_LESSONS.filter((l) => progress.completedLessons.includes(l.id)).length +
      SIMULATOR_MISSIONS.filter((m) => progress.completedMissions.includes(m.id)).length +
      CRISIS_SCENARIOS.filter((s) => Boolean(progress.completedScenarios[s.id])).length;

    return Math.round((done / total) * 100);
  }, [progress.completedLessons, progress.completedMissions, progress.completedScenarios]);

  const handleNavigate = useCallback(
    (
      view: AppView,
      options?: { track?: TrackId; lessonId?: string; level?: LessonLevel | 'All'; tab?: BoothTab },
    ) => {
      let nextTrack = curriculumTrack;
      let nextLessonId = curriculumLessonId;
      let nextMissionId = activeMissionId;
      let nextScenarioId = activeScenarioId;
      let nextTab = toolsTab;

      if (view === 'curriculum') {
        if (options?.track) {
          nextTrack = options.track;
        } else if (options?.lessonId) {
          if (FUNDAMENTALS_LESSONS.some((l) => l.id === options.lessonId)) {
            nextTrack = 'fundamentals';
          } else if (MIXING_STATION_LESSONS.some((l) => l.id === options.lessonId)) {
            nextTrack = 'mixing-station';
          } else {
            nextTrack = 'sq5';
          }
        }
        nextLessonId = options?.lessonId;
        setCurriculumTrack(nextTrack);
        setCurriculumLevel(options?.level ?? 'All');
        setCurriculumLessonId(nextLessonId);
        setReturnLesson(null);
      } else if (view === 'simulator') {
        nextMissionId = null;
        setActiveMissionId(null);
        setReturnLesson(null);
      } else if (view === 'drills') {
        nextScenarioId = null;
        setActiveScenarioId(null);
      } else if (view === 'tools') {
        nextTab = options?.tab ?? toolsTab;
        setToolsTab(nextTab);
        setToolsSearch('');
      }

      setActiveView(view);
      syncHash({
        view,
        track: nextTrack,
        lessonId: nextLessonId,
        missionId: nextMissionId,
        scenarioId: nextScenarioId,
        tab: nextTab,
      });
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [curriculumTrack, curriculumLessonId, activeMissionId, activeScenarioId, toolsTab, syncHash],
  );

  const handleLaunchMission = useCallback(
    (missionId: string | null, fromLesson?: ReturnLessonRef) => {
      const normalized = missionId === 'sandbox' ? null : missionId;
      setActiveMissionId(normalized);
      setReturnLesson(fromLesson ?? null);
      setActiveView('simulator');
      syncHash({ view: 'simulator', missionId: normalized });
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [syncHash],
  );

  const handleReturnToLesson = useCallback(() => {
    if (!returnLesson) return;
    const { track, id } = returnLesson;
    setCurriculumTrack(track);
    setCurriculumLessonId(id);
    setCurriculumLevel('All');
    setReturnLesson(null);
    setActiveView('curriculum');
    syncHash({ view: 'curriculum', track, lessonId: id });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [returnLesson, syncHash]);

  const handleLessonChange = useCallback(
    (track: TrackId, lessonId: string) => {
      setCurriculumTrack(track);
      setCurriculumLessonId(lessonId);
      syncHash({ view: 'curriculum', track, lessonId }, true);
    },
    [syncHash],
  );

  const handleScenarioChange = useCallback(
    (scenarioId: string | null) => {
      setActiveScenarioId(scenarioId);
      syncHash({ view: 'drills', scenarioId }, true);
    },
    [syncHash],
  );

  const handleToolsTabChange = useCallback(
    (tab: BoothTab) => {
      setToolsTab(tab);
      setToolsSearch('');
      syncHash({ view: 'tools', tab }, true);
    },
    [syncHash],
  );

  const handleSearchSelect = useCallback(
    (target: SearchJumpTarget) => {
      if (target.view === 'curriculum') {
        setCurriculumTrack(target.track);
        setCurriculumLessonId(target.lessonId);
        setCurriculumLevel('All');
        setReturnLesson(null);
        setActiveView('curriculum');
        syncHash({ view: 'curriculum', track: target.track, lessonId: target.lessonId });
      } else if (target.view === 'simulator') {
        setActiveMissionId(target.missionId);
        setReturnLesson(null);
        setActiveView('simulator');
        syncHash({ view: 'simulator', missionId: target.missionId });
      } else if (target.view === 'drills') {
        setActiveScenarioId(target.scenarioId);
        setActiveView('drills');
        syncHash({ view: 'drills', scenarioId: target.scenarioId });
      } else {
        setToolsTab(target.tab);
        setToolsSearch(target.query ?? '');
        setActiveView('tools');
        syncHash({ view: 'tools', tab: target.tab });
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [syncHash],
  );

  return (
    <Layout
      activeView={activeView}
      onNavigate={(view) => handleNavigate(view)}
      onOpenSearch={() => setSearchOpen(true)}
      overallPercent={overallPercent}
    >
      <Suspense fallback={<ViewFallback />}>
        {activeView === 'dashboard' && (
          <Dashboard onNavigate={handleNavigate} onLaunchMission={handleLaunchMission} />
        )}
        {activeView === 'curriculum' && (
          <CurriculumView
            initialTrack={curriculumTrack}
            initialLessonId={curriculumLessonId}
            initialLevel={curriculumLevel}
            onLaunchMission={handleLaunchMission}
            onLessonChange={handleLessonChange}
          />
        )}
        {activeView === 'simulator' && (
          <SQ5Simulator
            initialMissionId={activeMissionId}
            returnLessonTitle={returnLesson?.title ?? null}
            onReturnToLesson={returnLesson ? handleReturnToLesson : undefined}
          />
        )}
        {activeView === 'drills' && (
          <CrisisDrills
            initialScenarioId={activeScenarioId}
            onScenarioChange={handleScenarioChange}
          />
        )}
        {activeView === 'tools' && (
          <BoothTools
            initialTab={toolsTab}
            initialSearch={toolsSearch}
            onTabChange={handleToolsTabChange}
          />
        )}
      </Suspense>

      <GlobalSearchModal
        open={searchOpen}
        onClose={() => setSearchOpen(false)}
        onSelect={handleSearchSelect}
      />
    </Layout>
  );
}

export default function App() {
  return (
    <ProgressProvider>
      <AppShell />
    </ProgressProvider>
  );
}
