import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  DEFAULT_PATCH_SHEET,
  DEFAULT_PROGRESS,
  exportProgressJson,
  importProgressJson,
  loadProgress,
  saveProgress,
  STORAGE_KEY,
} from '../state/storage';
import type { UserProgress } from '../types/domain';

function createMemoryStorage() {
  const store = new Map<string, string>();
  return {
    getItem(key: string): string | null {
      return store.has(key) ? store.get(key)! : null;
    },
    setItem(key: string, value: string): void {
      store.set(key, value);
    },
    removeItem(key: string): void {
      store.delete(key);
    },
    clear(): void {
      store.clear();
    },
  };
}

describe('storage', () => {
  let mockLocalStorage: ReturnType<typeof createMemoryStorage>;

  beforeEach(() => {
    mockLocalStorage = createMemoryStorage();
    vi.stubGlobal('window', { localStorage: mockLocalStorage });
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('falls back to default progress when localStorage is empty or unavailable', () => {
    const emptyLoaded = loadProgress();
    expect(emptyLoaded).toEqual(DEFAULT_PROGRESS);
    // Ensure a fresh clone is returned so mutating it does not mutate DEFAULT_PROGRESS
    expect(emptyLoaded.patchSheet).not.toBe(DEFAULT_PROGRESS.patchSheet);

    vi.unstubAllGlobals();
    expect(loadProgress()).toEqual(DEFAULT_PROGRESS);
  });

  it('falls back to default progress when localStorage contains corrupted JSON', () => {
    mockLocalStorage.setItem(STORAGE_KEY, '{broken-json');
    expect(loadProgress()).toEqual(DEFAULT_PROGRESS);
  });

  it('falls back to default progress when localStorage has wrong version or invalid schema', () => {
    mockLocalStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ ...DEFAULT_PROGRESS, version: 2 }),
    );
    expect(loadProgress()).toEqual(DEFAULT_PROGRESS);

    mockLocalStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ ...DEFAULT_PROGRESS, theme: 'neon' }),
    );
    expect(loadProgress()).toEqual(DEFAULT_PROGRESS);

    mockLocalStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ ...DEFAULT_PROGRESS, patchSheet: [] }),
    );
    expect(loadProgress()).toEqual(DEFAULT_PROGRESS);
  });

  it('saves and loads valid progress including all Waves 1–3 and Wave A/B fields through mocked localStorage', () => {
    const custom: UserProgress = {
      version: 1,
      theme: 'light',
      beginnerLabels: false,
      lastView: 'simulator',
      lastTrack: 'fundamentals',
      lastLessonId: 'sq5-surface-tour',
      lastMissionId: 'lab-gain-stage-hpf',
      completedLessons: ['sq5-surface-tour', 'fund-gain-staging'],
      quizScores: {
        'sq5-surface-tour': { score: 4, total: 4 },
      },
      quizMistakes: {
        'fund-gain-staging': ['q-gain-2'],
      },
      lessonNotes: {
        'sq5-surface-tour': 'Check Layer A and LR Mix Select first.',
      },
      bookmarkedLessons: ['sq5-surface-tour', 'fund-gain-staging'],
      guidedMode: false,
      completedMissions: ['lab-gain-stage-hpf'],
      completedScenarios: {
        'crisis-pastor-silent': 'Gold',
      },
      checkedItems: {
        'chk-pwr-1': true,
      },
      flashcardBox: {
        'glos-sel': { box: 3, nextReviewAt: 1700000000000 },
      },
      patchSheet: DEFAULT_PATCH_SHEET.map((row) =>
        row.channel === 1 ? { ...row, notes: 'Updated notes' } : { ...row },
      ),
    };

    saveProgress(custom);
    expect(mockLocalStorage.getItem(STORAGE_KEY)).not.toBeNull();
    expect(loadProgress()).toEqual(custom);
  });

  it('round-trips progress through exportProgressJson and importProgressJson', () => {
    const custom: UserProgress = {
      version: 1,
      theme: 'light',
      beginnerLabels: true,
      lastView: 'drills',
      lastTrack: 'sq5',
      lastLessonId: 'sq5-io-slink',
      lastMissionId: 'puzzle-stagebox-mismatch',
      completedLessons: ['sq5-io-slink'],
      quizScores: {
        'sq5-io-slink': { score: 3, total: 4 },
      },
      quizMistakes: {
        'sq5-io-slink': ['q-io-4'],
      },
      lessonNotes: {
        'sq5-io-slink': 'DX168 syncs at 96 kHz over shielded Cat6.',
      },
      bookmarkedLessons: ['sq5-io-slink'],
      guidedMode: true,
      completedMissions: ['lab-day1-io-patching', 'puzzle-stagebox-mismatch'],
      completedScenarios: {
        'crisis-slink-disconnect': 'Silver',
        'crisis-acoustic-hum': 'Gold',
      },
      checkedItems: {
        'chk-1': true,
        'chk-2': false,
      },
      flashcardBox: {
        'glos-slink': { box: 5, nextReviewAt: 1750000000000 },
      },
      patchSheet: [
        {
          channel: 1,
          label: 'Pastor Mic',
          source: 'SLink',
          socket: 12,
          phantom48v: false,
          dca: 'DCA 4 (Speaking)',
          notes: 'Stagebox ch 12',
        },
      ],
    };

    const exported = exportProgressJson(custom);
    expect(typeof exported).toBe('string');

    const reimported = importProgressJson(exported);
    expect(reimported).toEqual(custom);
  });

  it('migrates legacy v1 payloads missing new Waves 1–3 fields cleanly with safe defaults', () => {
    const legacyPayload = {
      version: 1,
      theme: 'light',
      completedLessons: ['sq5-surface-tour'],
      quizScores: {
        'sq5-surface-tour': { score: 3, total: 4 },
      },
      completedMissions: ['lab-basic-first-sound'],
      completedScenarios: {
        'crisis-pastor-silent': 'Gold',
      },
      checkedItems: {
        'chk-pwr-1': true,
      },
      patchSheet: [
        {
          channel: 1,
          label: 'Pastor Headset',
          source: 'Local' as const,
          socket: 1,
          phantom48v: false,
          dca: 'DCA 4 (Speaking)',
          notes: 'Legacy note',
        },
      ],
    };

    const expectedMigrated: UserProgress = {
      version: 1,
      theme: 'light',
      beginnerLabels: true,
      lastView: 'dashboard',
      lastTrack: 'sq5',
      lastLessonId: null,
      lastMissionId: null,
      completedLessons: ['sq5-surface-tour'],
      quizScores: {
        'sq5-surface-tour': { score: 3, total: 4 },
      },
      quizMistakes: {},
      lessonNotes: {},
      bookmarkedLessons: [],
      guidedMode: true,
      completedMissions: ['lab-basic-first-sound'],
      completedScenarios: {
        'crisis-pastor-silent': 'Gold',
      },
      checkedItems: {
        'chk-pwr-1': true,
      },
      flashcardBox: {},
      patchSheet: legacyPayload.patchSheet,
    };

    mockLocalStorage.setItem(STORAGE_KEY, JSON.stringify(legacyPayload));
    expect(loadProgress()).toEqual(expectedMigrated);
    expect(importProgressJson(JSON.stringify(legacyPayload))).toEqual(expectedMigrated);
  });

  it('ignores retired experienceMode and personaSelected keys from older saves', () => {
    const oldSave = {
      ...DEFAULT_PROGRESS,
      experienceMode: 'experienced',
      personaSelected: true,
    };
    const serialized = JSON.stringify(oldSave);
    mockLocalStorage.setItem(STORAGE_KEY, serialized);

    const loaded = loadProgress();
    expect(loaded).toEqual(DEFAULT_PROGRESS);
    expect('experienceMode' in loaded).toBe(false);
    expect('personaSelected' in loaded).toBe(false);

    const imported = importProgressJson(serialized);
    expect(imported).toEqual(DEFAULT_PROGRESS);
    expect(imported && 'experienceMode' in imported).toBe(false);
    expect(imported && 'personaSelected' in imported).toBe(false);
  });

  it('sanitizes malformed guidedMode, bookmarkedLessons, and lessonNotes gracefully with safe defaults', () => {
    const malformedPayload = {
      ...DEFAULT_PROGRESS,
      guidedMode: 'off',
      bookmarkedLessons: ['sq5-surface-tour', 123],
      lessonNotes: {
        'sq5-surface-tour': 'Valid note',
        invalidNumber: 42,
        invalidNull: null,
      },
    };

    mockLocalStorage.setItem(STORAGE_KEY, JSON.stringify(malformedPayload));
    const loaded = loadProgress();
    expect(loaded).not.toBeNull();
    expect(loaded.guidedMode).toBe(true);
    expect(loaded.bookmarkedLessons).toEqual([]);
    expect(loaded.lessonNotes).toEqual({
      'sq5-surface-tour': 'Valid note',
    });

    const imported = importProgressJson(
      JSON.stringify({
        ...DEFAULT_PROGRESS,
        guidedMode: 0,
        bookmarkedLessons: 'sq5-surface-tour',
        lessonNotes: ['not-an-object'],
      }),
    );
    expect(imported).not.toBeNull();
    expect(imported!.guidedMode).toBe(true);
    expect(imported!.bookmarkedLessons).toEqual([]);
    expect(imported!.lessonNotes).toEqual({});
  });

  it('rejects malformed JSON and invalid payloads in importProgressJson', () => {
    expect(importProgressJson('')).toBeNull();
    expect(importProgressJson('{not valid json')).toBeNull();
    expect(importProgressJson('null')).toBeNull();
    expect(importProgressJson('[]')).toBeNull();

    expect(
      importProgressJson(JSON.stringify({ ...DEFAULT_PROGRESS, version: 99 })),
    ).toBeNull();

    expect(
      importProgressJson(
        JSON.stringify({
          ...DEFAULT_PROGRESS,
          quizScores: { bad: { score: -1, total: 3 } },
        }),
      ),
    ).toBeNull();

    expect(
      importProgressJson(
        JSON.stringify({
          ...DEFAULT_PROGRESS,
          completedScenarios: { 'crisis-pastor-silent': 'Platinum' },
        }),
      ),
    ).toBeNull();

    expect(
      importProgressJson(
        JSON.stringify({
          ...DEFAULT_PROGRESS,
          checkedItems: { item1: 'yes' },
        }),
      ),
    ).toBeNull();

    expect(
      importProgressJson(
        JSON.stringify({
          ...DEFAULT_PROGRESS,
          patchSheet: [
            {
              channel: 1,
              label: 'Bad Source',
              source: 'Dante',
              socket: 1,
              phantom48v: false,
              dca: 'DCA 1',
              notes: '',
            },
          ],
        }),
      ),
    ).toBeNull();
  });
});
