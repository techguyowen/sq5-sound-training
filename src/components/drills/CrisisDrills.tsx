import { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Award,
  CheckCircle2,
  Clock,
  Radio,
  RotateCcw,
  ShieldCheck,
} from 'lucide-react';
import type { CrisisChoice, CrisisScenario, ScenarioRating } from '../../types/domain';
import { useProgress } from '../../state/ProgressContext';
import { CRISIS_SCENARIOS } from '../../data/scenarios';

export interface CrisisDrillsProps {
  initialScenarioId?: string | null;
  onScenarioChange?: (scenarioId: string | null) => void;
}

type DrillFilter = 'all' | 'unattempted' | 'needs-review' | 'gold';

interface HistoryEntry {
  nodeId: string;
  choiceId: string;
  situation: string;
  choiceLabel: string;
  feedback: string;
  isOptimal?: boolean;
}

const URGENCY_STYLES: Record<CrisisScenario['urgency'], string> = {
  Critical: 'badge-rose',
  High: 'badge-amber',
  Moderate: 'badge-cyan',
};

const RATING_STYLES: Record<ScenarioRating, string> = {
  Gold: 'badge-amber',
  Silver: 'badge-slate',
  'Needs Review': 'badge-rose',
};

const READOUT_STYLES = {
  ok: 'badge-emerald',
  warn: 'badge-amber',
  alert: 'badge-rose',
};

export function CrisisDrills({ initialScenarioId = null, onScenarioChange }: CrisisDrillsProps) {
  const { progress, recordScenarioResult } = useProgress();
  const [activeScenarioId, setActiveScenarioId] = useState<string | null>(() =>
    initialScenarioId && CRISIS_SCENARIOS.some((s) => s.id === initialScenarioId)
      ? initialScenarioId
      : null,
  );
  const [currentNodeId, setCurrentNodeId] = useState<string>(() => {
    const scenario = initialScenarioId
      ? CRISIS_SCENARIOS.find((s) => s.id === initialScenarioId)
      : null;
    return scenario?.startNodeId ?? '';
  });
  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const [filter, setFilter] = useState<DrillFilter>('all');

  useEffect(() => {
    if (initialScenarioId === undefined) return;
    if (initialScenarioId === null) {
      setActiveScenarioId(null);
      setCurrentNodeId('');
      setHistory([]);
      return;
    }
    const target = CRISIS_SCENARIOS.find((s) => s.id === initialScenarioId);
    if (target && target.id !== activeScenarioId) {
      setActiveScenarioId(target.id);
      setCurrentNodeId(target.startNodeId);
      setHistory([]);
    }
  }, [initialScenarioId, activeScenarioId]);

  const activeScenario = CRISIS_SCENARIOS.find((s) => s.id === activeScenarioId) ?? null;
  const currentNode = activeScenario ? activeScenario.nodes[currentNodeId] : null;

  const counts = useMemo(() => {
    let unattempted = 0;
    let needsReview = 0;
    let gold = 0;
    for (const s of CRISIS_SCENARIOS) {
      const rating = progress.completedScenarios[s.id];
      if (!rating) unattempted += 1;
      else if (rating === 'Needs Review') needsReview += 1;
      else if (rating === 'Gold') gold += 1;
    }
    return { unattempted, needsReview, gold };
  }, [progress.completedScenarios]);

  const filteredScenarios = useMemo(() => {
    return CRISIS_SCENARIOS.filter((s) => {
      const rating = progress.completedScenarios[s.id];
      if (filter === 'unattempted') return !rating;
      if (filter === 'needs-review') return rating === 'Needs Review';
      if (filter === 'gold') return rating === 'Gold';
      return true;
    });
  }, [filter, progress.completedScenarios]);

  const startScenario = (scenario: CrisisScenario) => {
    setActiveScenarioId(scenario.id);
    setCurrentNodeId(scenario.startNodeId);
    setHistory([]);
    onScenarioChange?.(scenario.id);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const exitScenario = () => {
    setActiveScenarioId(null);
    setCurrentNodeId('');
    setHistory([]);
    onScenarioChange?.(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleChoice = (choice: CrisisChoice) => {
    if (!currentNode) return;
    setHistory((prev) => [
      ...prev,
      {
        nodeId: currentNode.id,
        choiceId: choice.id,
        situation: currentNode.situation,
        choiceLabel: choice.label,
        feedback: choice.feedback,
        isOptimal: choice.isOptimal,
      },
    ]);
    setCurrentNodeId(choice.nextNodeId);
  };

  useEffect(() => {
    if (activeScenario && currentNode?.outcome) {
      recordScenarioResult(activeScenario.id, currentNode.outcome.rating);
    }
  }, [activeScenario, currentNode, recordScenarioResult]);

  if (activeScenario && currentNode) {
    const scenarioIdx = CRISIS_SCENARIOS.findIndex((s) => s.id === activeScenario.id);
    const nextScenario =
      scenarioIdx >= 0 && scenarioIdx < CRISIS_SCENARIOS.length - 1
        ? CRISIS_SCENARIOS[scenarioIdx + 1]
        : null;

    return (
      <div className="max-w-4xl mx-auto space-y-3.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <button
            type="button"
            onClick={exitScenario}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold panel-card text-[var(--text-primary)] hover:border-[var(--accent-cyan)] transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            All Crisis Drills
          </button>

          <button
            type="button"
            onClick={() => startScenario(activeScenario)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold panel-card text-[var(--text-primary)] hover:border-[var(--accent-cyan)] transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Restart Drill
          </button>
        </div>

        <header className="panel-card rounded-xl px-4 py-3 space-y-1.5">
          <div className="flex flex-wrap items-center gap-2 text-[11px] font-mono">
            <span
              className={`px-2 py-0.5 rounded font-bold uppercase ${
                URGENCY_STYLES[activeScenario.urgency]
              }`}
            >
              {activeScenario.urgency} Urgency
            </span>
            <span className="inline-flex items-center gap-1 text-[var(--text-muted)]">
              <Clock className="w-3 h-3" /> {activeScenario.timeContext}
            </span>
          </div>
          <h1 className="text-lg sm:text-xl font-bold text-[var(--text-primary)]">
            {activeScenario.title}
          </h1>
          <p className="text-xs text-[var(--text-secondary)]">{activeScenario.summary}</p>
        </header>

        {history.length > 0 && (
          <details className="panel-card rounded-xl px-4 py-2.5">
            <summary className="cursor-pointer text-xs font-mono font-semibold uppercase tracking-wider text-[var(--text-muted)] hover:text-[var(--text-primary)] select-none">
              Previous steps ({history.length})
            </summary>
            <div className="space-y-2 pt-3">
              {history.map((entry, idx) => (
                <div
                  key={`${entry.nodeId}-${entry.choiceId}`}
                  className="console-elevated rounded-lg p-3.5 space-y-1.5 text-xs"
                >
                  <div className="text-[11px] text-[var(--text-muted)] leading-snug">
                    <span className="font-mono font-semibold uppercase mr-1.5">
                      Situation {idx + 1}:
                    </span>
                    {entry.situation}
                  </div>
                  <div className="font-semibold text-[var(--text-primary)]">
                    Your Move: {entry.choiceLabel}
                  </div>
                  <div
                    className={`px-2.5 py-1.5 rounded-md ${
                      entry.isOptimal ? 'callout-emerald' : 'callout-amber'
                    }`}
                  >
                    {entry.feedback}
                  </div>
                </div>
              ))}
            </div>
          </details>
        )}

        <section className="panel-card rounded-xl p-4 sm:p-5 space-y-3.5">
          <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-[var(--accent-cyan)]">
            <Radio className="w-4 h-4" />
            <span>Live Booth Status &amp; SQ-5 Readout</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
            {currentNode.consoleReadout.map((r) => (
              <div
                key={`${currentNode.id}-${r.label}`}
                className={`rounded-lg px-3 py-2 text-xs ${READOUT_STYLES[r.status]}`}
              >
                <div className="text-[10px] font-mono uppercase opacity-80">{r.label}</div>
                <div className="font-bold mt-0.5">{r.value}</div>
              </div>
            ))}
          </div>

          <div className="rounded-lg bg-[var(--bg-elevated)] border border-[var(--border-subtle)] p-4 text-sm text-[var(--text-primary)] leading-relaxed">
            {currentNode.situation}
          </div>

          {currentNode.choices && currentNode.choices.length > 0 && (
            <div className="space-y-2.5 pt-1">
              <div className="text-xs font-semibold text-[var(--text-secondary)]">
                What is your next move?
              </div>
              <div className="grid grid-cols-1 gap-2">
                {currentNode.choices.map((choice) => (
                  <button
                    key={choice.id}
                    type="button"
                    onClick={() => handleChoice(choice)}
                    className="w-full text-left px-4 py-3 rounded-lg bg-[var(--bg-elevated)] hover:bg-[var(--accent-cyan)]/10 border border-[var(--border-subtle)] hover:border-[var(--accent-cyan)] text-xs sm:text-sm font-medium text-[var(--text-primary)] transition-all flex items-center justify-between gap-3 group"
                  >
                    <span>{choice.label}</span>
                    <ArrowRight className="w-4 h-4 text-[var(--text-muted)] group-hover:text-[var(--accent-cyan)] shrink-0" />
                  </button>
                ))}
              </div>
            </div>
          )}

          {currentNode.outcome && (
            <div className="rounded-xl bg-[var(--bg-elevated)] border-2 border-[var(--accent-cyan)]/45 p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  {currentNode.outcome.resolved ? (
                    <CheckCircle2 className="w-5 h-5 text-[var(--accent-emerald)]" />
                  ) : (
                    <AlertTriangle className="w-5 h-5 text-[var(--accent-crimson)]" />
                  )}
                  <h2 className="text-base font-bold text-[var(--text-primary)]">
                    {currentNode.outcome.resolved
                      ? 'Incident Resolved — Debrief'
                      : 'Escalated — Debrief'}
                  </h2>
                </div>
                <span
                  className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-mono font-bold ${
                    RATING_STYLES[currentNode.outcome.rating]
                  }`}
                >
                  <Award className="w-3.5 h-3.5" />
                  {currentNode.outcome.rating}
                </span>
              </div>

              <p className="text-sm text-[var(--text-primary)] leading-relaxed">
                {currentNode.outcome.summary}
              </p>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                <div className="rounded-lg p-3.5 panel-card space-y-1">
                  <div className="font-mono uppercase text-[10px] font-bold text-[var(--accent-amber)]">
                    Root Cause
                  </div>
                  <div className="text-[var(--text-secondary)] leading-relaxed">
                    {currentNode.outcome.rootCause}
                  </div>
                </div>
                <div className="rounded-lg p-3.5 panel-card space-y-1">
                  <div className="font-mono uppercase text-[10px] font-bold text-[var(--accent-emerald)] flex items-center gap-1">
                    <ShieldCheck className="w-3.5 h-3.5" /> Sunday Prevention Tip
                  </div>
                  <div className="text-[var(--text-secondary)] leading-relaxed">
                    {currentNode.outcome.preventionTip}
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={exitScenario}
                  className="px-3.5 py-2 rounded-lg text-xs font-semibold panel-card text-[var(--text-primary)] hover:border-[var(--accent-cyan)] inline-flex items-center gap-1.5"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  Back to All Drills
                </button>
                <button
                  type="button"
                  onClick={() => startScenario(activeScenario)}
                  className="px-3.5 py-2 rounded-lg text-xs font-semibold panel-card text-[var(--text-primary)] hover:border-[var(--accent-cyan)] inline-flex items-center gap-1.5"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  Try Again
                </button>
                {nextScenario && (
                  <button
                    type="button"
                    onClick={() => startScenario(nextScenario)}
                    className="px-3.5 py-2 rounded-lg text-xs font-bold bg-[var(--accent-cyan)] text-slate-950 hover:brightness-110 inline-flex items-center gap-1.5"
                  >
                    <span>Next Drill: {nextScenario.title}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>
          )}
        </section>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div className="space-y-3">
        <div>
          <h1 className="text-2xl font-bold text-[var(--text-primary)] flex items-center gap-2.5">
            <AlertTriangle className="w-6 h-6 text-[var(--accent-amber)]" />
            Sunday Crisis Troubleshooting Drills
          </h1>
          <p className="text-sm text-[var(--text-secondary)] mt-1">
            Practice calm, fast troubleshooting using live SQ-5 console readouts.
          </p>
        </div>

        <div className="flex flex-wrap gap-2" role="group" aria-label="Filter crisis drills">
          {(
            [
              { id: 'all', label: `All (${CRISIS_SCENARIOS.length})` },
              { id: 'unattempted', label: `Unattempted (${counts.unattempted})` },
              { id: 'needs-review', label: `Needs Review (${counts.needsReview})` },
              { id: 'gold', label: `Gold (${counts.gold})` },
            ] as const
          ).map((pill) => {
            const active = filter === pill.id;
            const activeClass =
              pill.id === 'gold'
                ? 'badge-amber'
                : pill.id === 'needs-review'
                  ? 'badge-rose'
                  : 'badge-cyan';
            return (
              <button
                key={pill.id}
                type="button"
                aria-pressed={active}
                onClick={() => setFilter(pill.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors ${
                  active
                    ? activeClass
                    : 'panel-card text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                {pill.label}
              </button>
            );
          })}
        </div>
      </div>

      {filteredScenarios.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredScenarios.map((scenario) => {
            const savedRating = progress.completedScenarios[scenario.id];
            return (
              <button
                key={scenario.id}
                type="button"
                onClick={() => startScenario(scenario)}
                className="panel-card rounded-xl p-5 text-left flex flex-col justify-between gap-4 hover:border-[var(--accent-cyan)]/60 hover:-translate-y-0.5 transition-all group"
              >
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold uppercase ${
                        URGENCY_STYLES[scenario.urgency]
                      }`}
                    >
                      {scenario.urgency}
                    </span>
                    {savedRating && (
                      <span
                        className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold ${
                          RATING_STYLES[savedRating]
                        }`}
                      >
                        {savedRating}
                      </span>
                    )}
                  </div>

                  <div>
                    <h3 className="text-base font-bold text-[var(--text-primary)] group-hover:text-[var(--accent-cyan)] transition-colors">
                      {scenario.title}
                    </h3>
                    <p className="text-xs text-[var(--text-secondary)] mt-1 leading-relaxed">
                      {scenario.summary}
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-2.5 border-t border-[var(--border-subtle)] text-[11px]">
                  <span className="inline-flex items-center gap-1 text-[var(--text-muted)]">
                    <Clock className="w-3 h-3" /> {scenario.timeContext}
                  </span>
                  <span className="font-semibold text-[var(--accent-cyan)]">Launch Drill →</span>
                </div>
              </button>
            );
          })}
        </div>
      ) : (
        <div className="panel-card rounded-xl p-8 text-center space-y-2.5">
          <p className="text-sm text-[var(--text-secondary)]">
            No drills match this filter yet.
          </p>
          <button
            type="button"
            onClick={() => setFilter('all')}
            className="text-xs font-semibold text-[var(--accent-cyan)] hover:underline"
          >
            Show all {CRISIS_SCENARIOS.length} drills
          </button>
        </div>
      )}
    </div>
  );
}
