import { useEffect, useRef, useState, type ReactNode } from 'react';
import {
  AlertTriangle,
  BookOpen,
  ClipboardList,
  Home,
  Moon,
  Search,
  Sliders,
  SlidersHorizontal,
  Sun,
} from 'lucide-react';
import type { AppView, ExperienceMode } from '../types/domain';
import { useProgress } from '../state/ProgressContext';

interface LayoutProps {
  activeView: AppView;
  onNavigate: (view: AppView) => void;
  onOpenSearch: () => void;
  overallPercent: number;
  children: ReactNode;
}

const NAV_ITEMS: { id: AppView; label: string; shortLabel: string; icon: typeof Home }[] = [
  { id: 'dashboard', label: 'Home', shortLabel: 'Home', icon: Home },
  { id: 'curriculum', label: 'Courses', shortLabel: 'Courses', icon: BookOpen },
  { id: 'simulator', label: 'SQ-5 Simulator', shortLabel: 'SQ-5', icon: Sliders },
  { id: 'drills', label: 'Crisis Drills', shortLabel: 'Drills', icon: AlertTriangle },
  { id: 'tools', label: 'Booth Tools', shortLabel: 'Tools', icon: ClipboardList },
];

const PERSONA_OPTIONS: { id: ExperienceMode; label: string }[] = [
  { id: 'beginner', label: 'New' },
  { id: 'experienced', label: 'SQ-5 Transition' },
  { id: 'all', label: 'All' },
];

export function Layout({
  activeView,
  onNavigate,
  onOpenSearch,
  overallPercent,
  children,
}: LayoutProps) {
  const { progress, setTheme, setExperienceMode } = useProgress();
  const isDark = progress.theme === 'dark';
  const clampedPercent = Math.min(100, Math.max(0, overallPercent));

  const [prefsOpen, setPrefsOpen] = useState(false);
  const prefsRef = useRef<HTMLDivElement | null>(null);
  const prefsButtonRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    if (!prefsOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setPrefsOpen(false);
        prefsButtonRef.current?.focus();
      }
    };

    const handlePointerDown = (e: MouseEvent) => {
      if (prefsRef.current && !prefsRef.current.contains(e.target as Node)) {
        setPrefsOpen(false);
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    document.addEventListener('mousedown', handlePointerDown);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('mousedown', handlePointerDown);
    };
  }, [prefsOpen]);

  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg-console)] text-[var(--text-primary)]">
      <header className="no-print sticky top-0 z-40 border-b border-[var(--border-subtle)] bg-[var(--bg-surface)]/95 backdrop-blur-md">
        <div className="max-w-[1600px] mx-auto min-h-14 px-3 sm:px-5 lg:px-6 py-2 flex items-center justify-between gap-2 sm:gap-3">
          <button
            type="button"
            onClick={() => onNavigate('dashboard')}
            className="flex items-center gap-2 text-left group min-w-0 shrink-0"
          >
            <div className="w-8 h-8 rounded-lg bg-[var(--bg-elevated)] border border-[var(--border-subtle)] flex items-center justify-center shrink-0 relative overflow-hidden group-hover:border-[var(--accent-cyan)]/60 transition-colors">
              <span className="absolute inset-x-0 top-0 h-[3px] bg-[var(--accent-cyan)]" />
              <span className="text-[10px] font-black font-mono tracking-tight text-[var(--accent-cyan)]">
                SQ-5
              </span>
            </div>
            <div className="leading-tight min-w-0">
              <div className="text-xs sm:text-sm font-bold tracking-tight text-[var(--text-primary)] group-hover:text-[var(--accent-cyan)] transition-colors whitespace-nowrap">
                Church Sound Academy
              </div>
              <div className="text-[10px] uppercase tracking-[0.12em] text-[var(--text-muted)] font-mono truncate">
                SQ-5 Training
              </div>
            </div>
          </button>

          <nav className="hidden lg:flex items-center gap-1" aria-label="Primary navigation">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = activeView === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  aria-current={active ? 'page' : undefined}
                  onClick={() => onNavigate(item.id)}
                  className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-[13px] font-medium whitespace-nowrap shrink-0 transition-all ${
                    active
                      ? 'badge-cyan font-semibold'
                      : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-elevated)] border border-transparent'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>

          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <button
              type="button"
              onClick={onOpenSearch}
              className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--accent-cyan)]/50 transition-colors"
              aria-label="Open global search (Command K)"
              title="Search (Cmd+K / Ctrl+K)"
            >
              <Search className="w-3.5 h-3.5 text-[var(--accent-cyan)]" />
              <span className="hidden sm:inline">Search</span>
              <kbd className="hidden sm:inline px-1.5 py-0.5 rounded text-[10px] font-mono bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-[var(--text-muted)]">
                ⌘K
              </kbd>
            </button>

            <div className="relative" ref={prefsRef}>
              <button
                ref={prefsButtonRef}
                type="button"
                onClick={() => setPrefsOpen((open) => !open)}
                aria-label="Preferences"
                aria-haspopup="menu"
                aria-expanded={prefsOpen}
                title="Preferences: learning path, theme, and readiness"
                className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-xs font-medium transition-colors ${
                  prefsOpen
                    ? 'border-[var(--accent-cyan)]/60 bg-[var(--bg-elevated)] text-[var(--text-primary)]'
                    : 'border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--accent-cyan)]/50'
                }`}
              >
                <SlidersHorizontal className="w-3.5 h-3.5" />
                <span className="sr-only sm:not-sr-only sm:inline">Preferences</span>
              </button>

              {prefsOpen && (
                <div
                  role="menu"
                  aria-label="Preferences"
                  className="absolute right-0 mt-2 w-64 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-xl p-3.5 space-y-3.5 z-50"
                >
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="font-medium text-[var(--text-muted)]">
                        Overall Readiness
                      </span>
                      <span className="font-mono font-semibold text-[var(--text-primary)]">
                        {clampedPercent}% Ready
                      </span>
                    </div>
                    <div className="w-full h-1.5 rounded-full bg-[var(--bg-elevated)] overflow-hidden">
                      <div
                        className="h-full rounded-full bg-[var(--accent-emerald)] transition-all duration-300"
                        style={{ width: `${clampedPercent}%` }}
                      />
                    </div>
                  </div>

                  <div className="border-t border-[var(--border-subtle)] pt-3 space-y-2">
                    <div className="text-[11px] font-medium text-[var(--text-muted)]">
                      Experience Mode
                    </div>
                    <div
                      className="grid grid-cols-1 gap-1"
                      role="group"
                      aria-label="Experience mode"
                    >
                      {PERSONA_OPTIONS.map((opt) => {
                        const active = progress.experienceMode === opt.id;
                        return (
                          <button
                            key={opt.id}
                            type="button"
                            role="menuitemradio"
                            aria-checked={active}
                            onClick={() => {
                              setExperienceMode(opt.id, true);
                              setPrefsOpen(false);
                            }}
                            className={`flex items-center justify-between px-2.5 py-1.5 rounded-lg text-xs font-medium text-left transition-colors ${
                              active
                                ? 'badge-cyan font-semibold'
                                : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-elevated)]'
                            }`}
                          >
                            <span>{opt.label}</span>
                            {active && (
                              <span
                                className="w-1.5 h-1.5 rounded-full bg-[var(--accent-cyan)]"
                                aria-hidden="true"
                              />
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="border-t border-[var(--border-subtle)] pt-3 flex items-center justify-between">
                    <span className="text-[11px] font-medium text-[var(--text-muted)]">Theme</span>
                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => setTheme(isDark ? 'light' : 'dark')}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--accent-cyan)]/50 transition-colors"
                      aria-label={`Switch to ${isDark ? 'light' : 'dark'} mode`}
                    >
                      {isDark ? (
                        <>
                          <Sun className="w-3.5 h-3.5 text-[var(--accent-amber)]" />
                          <span>Light</span>
                        </>
                      ) : (
                        <>
                          <Moon className="w-3.5 h-3.5 text-[var(--accent-cyan)]" />
                          <span>Dark</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        <div
          className="h-[2px] w-full bg-[var(--bg-elevated)] overflow-hidden"
          role="progressbar"
          aria-valuenow={clampedPercent}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label={`Overall training progress: ${clampedPercent}%`}
        >
          <div
            className="h-full bg-[var(--accent-emerald)] transition-all duration-300"
            style={{ width: `${clampedPercent}%` }}
          />
        </div>
      </header>

      <main className="flex-1 max-w-[1600px] w-full mx-auto px-3 sm:px-5 lg:px-6 py-4 sm:py-5 pb-24 lg:pb-10">
        {children}
      </main>

      <nav
        className="no-print lg:hidden fixed bottom-0 inset-x-0 z-40 border-t border-[var(--border-subtle)] bg-[var(--bg-surface)]/95 backdrop-blur-md"
        aria-label="Mobile quick navigation"
      >
        <div className="grid grid-cols-5 h-15">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                aria-current={active ? 'page' : undefined}
                onClick={() => onNavigate(item.id)}
                className={`flex flex-col items-center justify-center gap-1 text-[10px] font-medium transition-colors ${
                  active ? 'text-[var(--accent-cyan)] font-semibold' : 'text-[var(--text-muted)]'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{item.shortLabel}</span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
