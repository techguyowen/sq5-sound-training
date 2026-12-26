import { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeftRight,
  BookOpen,
  CornerDownLeft,
  Mic2,
  Search,
  Sliders,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import type { TrackId } from '../types/domain';
import type { BoothTab } from './tools/BoothTools';
import { SQ5_LESSONS } from '../data/sq5Lessons';
import { MIXING_STATION_LESSONS } from '../data/mixingStationLessons';
import { FUNDAMENTALS_LESSONS } from '../data/fundamentalsLessons';
import { SIMULATOR_MISSIONS } from '../data/missions';
import { CRISIS_SCENARIOS } from '../data/scenarios';
import {
  FREQUENCY_CHEAT_SHEET,
  GLOSSARY_ENTRIES,
  MIC_GUIDE_ENTRIES,
  TRANSLATOR_ENTRIES,
} from '../data/boothTools';

export type SearchJumpTarget =
  | { view: 'curriculum'; track: TrackId; lessonId: string }
  | { view: 'simulator'; missionId: string }
  | { view: 'drills'; scenarioId: string }
  | { view: 'tools'; tab: BoothTab; query?: string };

interface GlobalSearchModalProps {
  open: boolean;
  onClose: () => void;
  onSelect: (target: SearchJumpTarget) => void;
}

type SearchCategory =
  | 'Lessons'
  | 'Simulator Labs'
  | 'Crisis Drills'
  | 'Glossary'
  | 'Translator'
  | 'Mic & EQ Guide'
  | 'Frequencies';

interface SearchItem {
  id: string;
  category: SearchCategory;
  title: string;
  subtitle: string;
  badge: string;
  searchText: string;
  target: SearchJumpTarget;
}

const CATEGORY_ORDER: SearchCategory[] = [
  'Lessons',
  'Simulator Labs',
  'Crisis Drills',
  'Glossary',
  'Translator',
  'Mic & EQ Guide',
  'Frequencies',
];

function getCategoryMeta(category: SearchCategory) {
  switch (category) {
    case 'Lessons':
      return { icon: BookOpen, badgeClass: 'badge-cyan' };
    case 'Simulator Labs':
      return { icon: Sliders, badgeClass: 'badge-amber' };
    case 'Crisis Drills':
      return { icon: AlertTriangle, badgeClass: 'badge-rose' };
    case 'Glossary':
      return { icon: BookOpen, badgeClass: 'badge-emerald' };
    case 'Translator':
      return { icon: ArrowLeftRight, badgeClass: 'badge-violet' };
    case 'Mic & EQ Guide':
      return { icon: Mic2, badgeClass: 'badge-cyan' };
    case 'Frequencies':
      return { icon: SlidersHorizontal, badgeClass: 'badge-slate' };
  }
}

export function GlobalSearchModal({ open, onClose, onSelect }: GlobalSearchModalProps) {
  const [query, setQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<SearchCategory | 'All'>('All');
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const listRef = useRef<HTMLDivElement | null>(null);

  const searchIndex = useMemo<SearchItem[]>(() => {
    const items: SearchItem[] = [];

    for (const lesson of [...SQ5_LESSONS, ...MIXING_STATION_LESSONS, ...FUNDAMENTALS_LESSONS]) {
      const trackLabel =
        lesson.track === 'sq5'
          ? 'SQ-5'
          : lesson.track === 'mixing-station'
            ? 'Mixing Station'
            : 'Live Sound';
      items.push({
        id: `lesson-${lesson.id}`,
        category: 'Lessons',
        title: lesson.title,
        subtitle: lesson.subtitle,
        badge: `${trackLabel} · L${lesson.order}`,
        searchText: [
          lesson.title,
          lesson.subtitle,
          lesson.level,
          lesson.track,
          ...lesson.tags,
          ...lesson.sections.map((s) => s.heading),
        ]
          .join(' ')
          .toLowerCase(),
        target: { view: 'curriculum', track: lesson.track, lessonId: lesson.id },
      });
    }

    for (const mission of SIMULATOR_MISSIONS) {
      items.push({
        id: `mission-${mission.id}`,
        category: 'Simulator Labs',
        title: mission.title,
        subtitle: mission.brief,
        badge: `${mission.difficulty} · ${mission.category === 'puzzle' ? 'Puzzle' : 'Lab'}`,
        searchText: [
          mission.title,
          mission.brief,
          mission.difficulty,
          mission.category,
          ...mission.steps.map((s) => s.instruction),
        ]
          .join(' ')
          .toLowerCase(),
        target: { view: 'simulator', missionId: mission.id },
      });
    }

    for (const scenario of CRISIS_SCENARIOS) {
      items.push({
        id: `scenario-${scenario.id}`,
        category: 'Crisis Drills',
        title: scenario.title,
        subtitle: scenario.summary,
        badge: `${scenario.urgency} · ${scenario.timeContext}`,
        searchText: [scenario.title, scenario.summary, scenario.urgency, scenario.timeContext]
          .join(' ')
          .toLowerCase(),
        target: { view: 'drills', scenarioId: scenario.id },
      });
    }

    for (const entry of GLOSSARY_ENTRIES) {
      items.push({
        id: `glossary-${entry.id}`,
        category: 'Glossary',
        title: entry.term,
        subtitle: entry.plainEnglish,
        badge: entry.shortLabel ?? entry.category,
        searchText: [
          entry.term,
          entry.shortLabel ?? '',
          entry.category,
          entry.plainEnglish,
          entry.sundayExample,
        ]
          .join(' ')
          .toLowerCase(),
        target: { view: 'tools', tab: 'glossary', query: entry.term },
      });
    }

    for (const row of TRANSLATOR_ENTRIES) {
      items.push({
        id: `translator-${row.id}`,
        category: 'Translator',
        title: `${row.concept}: ${row.sq5Term}`,
        subtitle: `X32: ${row.x32Term} · Qu: ${row.quTerm} · ${row.analogYamahaTerm}`,
        badge: 'Translator',
        searchText: [
          row.concept,
          row.sq5Term,
          row.x32Term,
          row.quTerm,
          row.analogYamahaTerm,
          row.whyItMatters,
        ]
          .join(' ')
          .toLowerCase(),
        target: { view: 'tools', tab: 'translator', query: row.concept },
      });
    }

    for (const mic of MIC_GUIDE_ENTRIES) {
      items.push({
        id: `mic-${mic.id}`,
        category: 'Mic & EQ Guide',
        title: mic.source,
        subtitle: `${mic.recommendedMic} · HPF ${mic.hpfHz}`,
        badge: mic.category,
        searchText: [
          mic.source,
          mic.category,
          mic.recommendedMic,
          mic.hpfHz,
          mic.eqCuts,
          mic.eqBoosts,
          mic.compression,
          mic.sq5Tip,
        ]
          .join(' ')
          .toLowerCase(),
        target: { view: 'tools', tab: 'mic-guide', query: mic.source },
      });
    }

    for (const band of FREQUENCY_CHEAT_SHEET) {
      items.push({
        id: `freq-${band.range}`,
        category: 'Frequencies',
        title: `${band.range} — ${band.name}`,
        subtitle: `${band.problemSign} Fix: ${band.fix}`,
        badge: 'Frequency Band',
        searchText: [band.range, band.name, band.character, band.problemSign, band.fix]
          .join(' ')
          .toLowerCase(),
        target: { view: 'tools', tab: 'cheat-sheet' },
      });
    }

    return items;
  }, []);

  const filteredItems = useMemo(() => {
    const q = query.trim().toLowerCase();
    const pool =
      categoryFilter === 'All'
        ? searchIndex
        : searchIndex.filter((item) => item.category === categoryFilter);

    if (!q) {
      return pool.slice(0, 24);
    }

    const tokens = q.split(/\s+/).filter(Boolean);
    const scored = pool
      .map((item) => {
        const titleLower = item.title.toLowerCase();
        if (!tokens.every((t) => item.searchText.includes(t))) return null;
        let score = 0;
        if (titleLower === q) score += 100;
        else if (titleLower.startsWith(q)) score += 60;
        else if (titleLower.includes(q)) score += 40;
        for (const t of tokens) {
          if (titleLower.includes(t)) score += 15;
        }
        return { item, score };
      })
      .filter((entry): entry is { item: SearchItem; score: number } => entry !== null)
      .sort((a, b) => b.score - a.score);

    return scored.map((s) => s.item).slice(0, 40);
  }, [query, categoryFilter, searchIndex]);

  useEffect(() => {
    if (!open) return;
    setQuery('');
    setCategoryFilter('All');
    setActiveIndex(0);
    const raf = window.requestAnimationFrame(() => inputRef.current?.focus());
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      window.cancelAnimationFrame(raf);
      document.body.style.overflow = prevOverflow;
    };
  }, [open]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query, categoryFilter]);

  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        setActiveIndex((prev) => (filteredItems.length > 0 ? (prev + 1) % filteredItems.length : 0));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setActiveIndex((prev) =>
          filteredItems.length > 0 ? (prev - 1 + filteredItems.length) % filteredItems.length : 0,
        );
      } else if (e.key === 'Enter' && filteredItems[activeIndex]) {
        e.preventDefault();
        onSelect(filteredItems[activeIndex].target);
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open, filteredItems, activeIndex, onClose, onSelect]);

  useEffect(() => {
    if (!open) return;
    const el = listRef.current?.querySelector<HTMLButtonElement>(`[data-idx="${activeIndex}"]`);
    el?.scrollIntoView({ block: 'nearest' });
  }, [activeIndex, open]);

  if (!open) return null;

  return (
    <div
      className="no-print fixed inset-0 z-50 flex items-start justify-center p-4 sm:pt-20 bg-black/60 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="Global academy search"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="panel-card w-full max-w-2xl rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[82vh]">
        <div className="flex items-center gap-3 px-4 py-3.5 border-b border-[var(--border-subtle)]">
          <Search className="w-4.5 h-4.5 text-[var(--accent-cyan)] shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={`Search ${searchIndex.length} lessons, labs, drills, glossary terms, translator rows...`}
            aria-label="Search lessons, labs, drills, and booth tools"
            className="flex-1 bg-transparent text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              className="p-1 rounded-md text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-elevated)]"
              aria-label="Clear search query"
            >
              <X className="w-4 h-4" />
            </button>
          )}
          <button
            type="button"
            onClick={onClose}
            className="px-2 py-1 rounded-md text-[10px] font-mono font-semibold border border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-muted)] hover:text-[var(--text-primary)]"
          >
            ESC
          </button>
        </div>

        <div className="flex items-center gap-1.5 px-4 py-2.5 border-b border-[var(--border-subtle)] overflow-x-auto bg-[var(--bg-elevated)]/40">
          {(['All', ...CATEGORY_ORDER] as const).map((cat) => {
            const active = categoryFilter === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setCategoryFilter(cat)}
                className={`px-2.5 py-1 rounded-full text-[11px] font-semibold whitespace-nowrap border transition-colors ${
                  active
                    ? 'badge-cyan'
                    : 'bg-[var(--bg-surface)] border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>

        <div ref={listRef} className="flex-1 overflow-y-auto p-2 space-y-1">
          {filteredItems.length > 0 ? (
            filteredItems.map((item, idx) => {
              const meta = getCategoryMeta(item.category);
              const Icon = meta.icon;
              const isSelected = idx === activeIndex;
              return (
                <button
                  key={item.id}
                  data-idx={idx}
                  type="button"
                  onMouseEnter={() => setActiveIndex(idx)}
                  onClick={() => {
                    onSelect(item.target);
                    onClose();
                  }}
                  className={`w-full text-left px-3 py-2.5 rounded-xl flex items-start gap-3 transition-colors border ${
                    isSelected
                      ? 'bg-[var(--accent-cyan)]/10 border-[var(--accent-cyan)]/40'
                      : 'bg-transparent border-transparent hover:bg-[var(--bg-elevated)]'
                  }`}
                >
                  <span
                    className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 mt-0.5 ${meta.badgeClass}`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-xs sm:text-sm font-semibold text-[var(--text-primary)] truncate">
                        {item.title}
                      </span>
                      <span
                        className={`px-1.5 py-0.5 rounded text-[10px] font-mono font-semibold ${meta.badgeClass}`}
                      >
                        {item.badge}
                      </span>
                    </div>
                    <div className="text-[11px] text-[var(--text-secondary)] line-clamp-1 mt-0.5">
                      {item.subtitle}
                    </div>
                  </div>
                  {isSelected && (
                    <CornerDownLeft className="w-3.5 h-3.5 text-[var(--accent-cyan)] shrink-0 self-center" />
                  )}
                </button>
              );
            })
          ) : (
            <div className="py-12 px-4 text-center space-y-2">
              <p className="text-sm text-[var(--text-secondary)]">
                No matches for &ldquo;{query}&rdquo;.
              </p>
              <button
                type="button"
                onClick={() => {
                  setQuery('');
                  setCategoryFilter('All');
                }}
                className="text-xs font-semibold text-[var(--accent-cyan)] hover:underline"
              >
                Reset search
              </button>
            </div>
          )}
        </div>

        <div className="px-4 py-2 border-t border-[var(--border-subtle)] bg-[var(--bg-elevated)]/40 flex items-center justify-between text-[10px] font-mono text-[var(--text-muted)]">
          <span>
            {searchIndex.length} indexed items · ↑↓ navigate · Enter open
          </span>
          <span className="hidden sm:inline">Cmd+K / Ctrl+K anytime</span>
        </div>
      </div>
    </div>
  );
}
