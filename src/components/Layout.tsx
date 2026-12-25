import { useEffect, useRef, useState, type ChangeEvent, type ReactNode } from 'react';
import {
  AlertTriangle,
  BookOpen,
  ClipboardList,
  Download,
  Home,
  Moon,
  Printer,
  RotateCcw,
  Search,
  Sliders,
  SlidersHorizontal,
  Sun,
  Upload,
} from 'lucide-react';
import type { AppView } from '../types/domain';
import { useProgress } from '../state/ProgressContext';
import { exportProgressJson } from '../state/storage';

interface LayoutProps {
  activeView: AppView;
  onNavigate: (view: AppView) => void;
  onOpenSearch: () => void;
  overallPercent: number;
  children: ReactNode;
}

const NAV_ITEMS: { id: AppView; label: string; shortLabel: string; icon: typeof Home }[] = [
  { id: 'dashboard', label: 'Home', shortLabel: 'Home', icon: Home },
  { id: 'curriculum', label: 'Lessons', shortLabel: 'Lessons', icon: BookOpen },
  { id: 'simulator', label: 'Simulator', shortLabel: 'SQ-5', icon: Sliders },
  { id: 'drills', label: 'Drills', shortLabel: 'Drills', icon: AlertTriangle },
  { id: 'tools', label: 'Sunday', shortLabel: 'Sunday', icon: ClipboardList },
];

export function Layout({
  activeView,
  onNavigate,
  onOpenSearch,
  overallPercent,
  children,
}: LayoutProps) {
  const { progress, setTheme, importProgress, resetAllProgress } = useProgress();
  const isDark = progress.theme === 'dark';
  const clampedPercent = Math.min(100, Math.max(0, overallPercent));

  const [prefsOpen, setPrefsOpen] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);
  const [statusMessage, setStatusMessage] = useState<{ kind: 'ok' | 'error'; text: string } | null>(
    null,
  );
  const prefsRef = useRef<HTMLDivElement | null>(null);
  const prefsButtonRef = useRef<HTMLButtonElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const closePrefs = () => {
    setPrefsOpen(false);
    setConfirmReset(false);
  };

  useEffect(() => {
    if (!prefsOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        closePrefs();
        prefsButtonRef.current?.focus();
      }
    };

    const handlePointerDown = (e: MouseEvent) => {
      if (prefsRef.current && !prefsRef.current.contains(e.target as Node)) {
        closePrefs();
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    document.addEventListener('mousedown', handlePointerDown);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('mousedown', handlePointerDown);
    };
  }, [prefsOpen]);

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
    setStatusMessage({ kind: 'ok', text: 'Backup exported.' });
  };

  const handleImportFile = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const ok = importProgress(String(reader.result ?? ''));
      setStatusMessage(
        ok
          ? { kind: 'ok', text: 'Progress restored.' }
          : { kind: 'error', text: 'Invalid backup file.' },
      );
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg-console)] text-[var(--text-primary)]">
      <header className="no-print sticky top-0 z-40 border-b border-[var(--border-subtle)] bg-[var(--bg-surface)]/95 backdrop-blur-md">
        <div className="max-w-[1600px] mx-auto min-h-14 px-3 sm:px-5 lg:px-6 py-2 flex items-center justify-between gap-2 sm:gap-3">
          <button
            type="button"
            onClick={() => onNavigate('dashboard')}
            className="flex items-center gap-2 text-left group min-w-0 shrink-0"
          >
            <span className="text-sm sm:text-base font-bold tracking-tight text-[var(--text-primary)] group-hover:text-[var(--accent-cyan)] transition-colors whitespace-nowrap">
              SQ-5 Training
            </span>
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

          <div className="flex items-center shrink-0">
            <div className="relative" ref={prefsRef}>
              <button
                ref={prefsButtonRef}
                type="button"
                onClick={() => {
                  setStatusMessage(null);
                  setConfirmReset(false);
                  setPrefsOpen((open) => !open);
                }}
                aria-label="Menu and settings"
                aria-haspopup="menu"
                aria-expanded={prefsOpen}
                title="Menu and settings"
                className={`flex items-center justify-center p-2 rounded-lg border transition-colors ${
                  prefsOpen
                    ? 'border-[var(--accent-cyan)]/60 bg-[var(--bg-elevated)] text-[var(--text-primary)]'
                    : 'border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--accent-cyan)]/50'
                }`}
              >
                <SlidersHorizontal className="w-4 h-4" />
              </button>

              {prefsOpen && (
                <div
                  role="menu"
                  aria-label="Menu and settings"
                  className="absolute right-0 mt-2 w-72 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-xl p-4 space-y-3.5 z-50"
                >
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      closePrefs();
                      onOpenSearch();
                    }}
                    className="w-full flex items-center justify-between gap-2 px-3 py-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--accent-cyan)]/50 transition-colors"
                    aria-label="Search lessons and tools (Command K)"
                  >
                    <span className="inline-flex items-center gap-2">
                      <Search className="w-3.5 h-3.5 text-[var(--accent-cyan)]" />
                      <span>Search</span>
                    </span>
                    <kbd className="px-1.5 py-0.5 rounded text-[10px] font-mono bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-[var(--text-muted)]">
                      ⌘K
                    </kbd>
                  </button>

                  <div className="border-t border-[var(--border-subtle)] pt-3 space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-medium text-[var(--text-muted)]">Progress</span>
                      <span className="font-mono font-semibold text-[var(--text-primary)]">
                        {clampedPercent}% done
                      </span>
                    </div>
                    <div className="w-full h-1.5 rounded-full bg-[var(--bg-elevated)] overflow-hidden">
                      <div
                        className="h-full rounded-full bg-[var(--accent-emerald)] transition-all duration-300"
                        style={{ width: `${clampedPercent}%` }}
                      />
                    </div>
                  </div>

                  <div className="border-t border-[var(--border-subtle)] pt-3 flex items-center justify-between">
                    <span className="text-xs font-medium text-[var(--text-muted)]">Theme</span>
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

                  <div className="border-t border-[var(--border-subtle)] pt-3 space-y-2">
                    <div className="text-xs font-medium text-[var(--text-muted)]">
                      Backup, Print &amp; Reset
                    </div>
                    <div className="grid grid-cols-2 gap-1.5">
                      <button
                        type="button"
                        role="menuitem"
                        onClick={handleExport}
                        className="inline-flex items-center justify-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium bg-[var(--bg-elevated)] border border-[var(--border-subtle)] text-[var(--text-primary)] hover:border-[var(--accent-cyan)]/60 transition-colors"
                      >
                        <Download className="w-3.5 h-3.5 text-[var(--accent-cyan)]" />
                        <span>Export JSON</span>
                      </button>

                      <button
                        type="button"
                        role="menuitem"
                        onClick={() => fileInputRef.current?.click()}
                        className="inline-flex items-center justify-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium bg-[var(--bg-elevated)] border border-[var(--border-subtle)] text-[var(--text-primary)] hover:border-[var(--accent-cyan)]/60 transition-colors"
                      >
                        <Upload className="w-3.5 h-3.5 text-[var(--accent-emerald)]" />
                        <span>Import JSON</span>
                      </button>

                      <button
                        type="button"
                        role="menuitem"
                        onClick={() => {
                          closePrefs();
                          window.print();
                        }}
                        className="inline-flex items-center justify-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium bg-[var(--bg-elevated)] border border-[var(--border-subtle)] text-[var(--text-primary)] hover:border-[var(--accent-cyan)]/60 transition-colors"
                      >
                        <Printer className="w-3.5 h-3.5 text-[var(--accent-amber)]" />
                        <span>Print Summary</span>
                      </button>

                      {!confirmReset ? (
                        <button
                          type="button"
                          role="menuitem"
                          onClick={() => setConfirmReset(true)}
                          className="inline-flex items-center justify-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium badge-rose hover:brightness-110 transition-colors"
                        >
                          <RotateCcw className="w-3.5 h-3.5" />
                          <span>Reset</span>
                        </button>
                      ) : (
                        <div className="col-span-2 flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg badge-rose">
                          <span className="text-xs font-semibold">Clear all progress?</span>
                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => {
                                resetAllProgress();
                                setConfirmReset(false);
                                setStatusMessage({ kind: 'ok', text: 'Progress reset.' });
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
                        </div>
                      )}
                    </div>

                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="application/json,.json"
                      onChange={handleImportFile}
                      className="hidden"
                    />

                    <div aria-live="polite" className="min-h-0">
                      {statusMessage && (
                        <div
                          className={`text-xs px-2.5 py-1.5 rounded-lg ${
                            statusMessage.kind === 'ok' ? 'callout-emerald' : 'callout-rose'
                          }`}
                        >
                          {statusMessage.text}
                        </div>
                      )}
                    </div>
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
