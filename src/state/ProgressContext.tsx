import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import type {
  AppView,
  ExperienceMode,
  PatchSheetRow,
  ScenarioRating,
  TrackId,
  UserProgress,
} from '../types/domain';
import {
  cloneDefaultProgress,
  DEFAULT_PATCH_SHEET,
  importProgressJson,
  loadProgress,
  saveProgress,
} from './storage';

interface LastLocationPatch {
  view?: AppView;
  track?: TrackId;
  lessonId?: string | null;
  missionId?: string | null;
}

interface ProgressContextValue {
  progress: UserProgress;
  toggleLessonComplete: (lessonId: string) => void;
  recordQuizScore: (
    lessonId: string,
    score: number,
    total: number,
    missedQuestionIds?: string[],
  ) => void;
  setLessonNote: (lessonId: string, note: string) => void;
  toggleBookmark: (lessonId: string) => void;
  setGuidedMode: (enabled: boolean) => void;
  markMissionComplete: (missionId: string) => void;
  recordScenarioResult: (scenarioId: string, rating: ScenarioRating) => void;
  toggleChecklistItem: (itemId: string) => void;
  resetChecklist: () => void;
  updatePatchRow: (channel: number, patch: Partial<Omit<PatchSheetRow, 'channel'>>) => void;
  resetPatchSheet: () => void;
  setTheme: (theme: 'dark' | 'light') => void;
  setExperienceMode: (mode: ExperienceMode, markSelected?: boolean) => void;
  setBeginnerLabels: (enabled: boolean) => void;
  setLastLocation: (location: LastLocationPatch) => void;
  reviewFlashcard: (cardId: string, knewIt: boolean) => void;
  importProgress: (rawJson: string) => boolean;
  resetAllProgress: () => void;
}

const ProgressContext = createContext<ProgressContextValue | null>(null);

const RATING_RANK: Record<ScenarioRating, number> = {
  'Needs Review': 1,
  Silver: 2,
  Gold: 3,
};

const BOX_INTERVAL_DAYS: Record<number, number> = {
  1: 0,
  2: 1,
  3: 3,
  4: 7,
  5: 30,
};

const MS_PER_DAY = 86_400_000;

export function ProgressProvider({ children }: { children: ReactNode }) {
  const [progress, setProgress] = useState<UserProgress>(() => loadProgress());

  useEffect(() => {
    saveProgress(progress);
  }, [progress]);

  useEffect(() => {
    const root = document.documentElement;
    root.setAttribute('data-theme', progress.theme);
    if (progress.theme === 'light') {
      root.classList.add('light');
    } else {
      root.classList.remove('light');
    }
  }, [progress.theme]);

  const toggleLessonComplete = useCallback((lessonId: string) => {
    setProgress((prev) => {
      const exists = prev.completedLessons.includes(lessonId);
      const completedLessons = exists
        ? prev.completedLessons.filter((id) => id !== lessonId)
        : [...prev.completedLessons, lessonId];
      return { ...prev, completedLessons };
    });
  }, []);

  const recordQuizScore = useCallback(
    (lessonId: string, score: number, total: number, missedQuestionIds?: string[]) => {
      setProgress((prev) => {
        const existing = prev.quizScores[lessonId];
        const nextScore = existing && existing.score > score ? existing : { score, total };
        const completedLessons =
          score >= Math.ceil(total * 0.7) && !prev.completedLessons.includes(lessonId)
            ? [...prev.completedLessons, lessonId]
            : prev.completedLessons;

        let nextMistakes = prev.quizMistakes;
        if (missedQuestionIds !== undefined) {
          nextMistakes = { ...prev.quizMistakes };
          if (missedQuestionIds.length === 0) {
            delete nextMistakes[lessonId];
          } else {
            nextMistakes[lessonId] = [...missedQuestionIds];
          }
        }

        return {
          ...prev,
          completedLessons,
          quizScores: { ...prev.quizScores, [lessonId]: nextScore },
          quizMistakes: nextMistakes,
        };
      });
    },
    [],
  );

  const setLessonNote = useCallback((lessonId: string, note: string) => {
    setProgress((prev) => {
      if (note.trim().length === 0) {
        if (!Object.hasOwn(prev.lessonNotes, lessonId)) return prev;
        const nextNotes = { ...prev.lessonNotes };
        delete nextNotes[lessonId];
        return { ...prev, lessonNotes: nextNotes };
      }
      if (prev.lessonNotes[lessonId] === note) return prev;
      return {
        ...prev,
        lessonNotes: { ...prev.lessonNotes, [lessonId]: note },
      };
    });
  }, []);

  const toggleBookmark = useCallback((lessonId: string) => {
    setProgress((prev) => {
      const exists = prev.bookmarkedLessons.includes(lessonId);
      const bookmarkedLessons = exists
        ? prev.bookmarkedLessons.filter((id) => id !== lessonId)
        : [...prev.bookmarkedLessons, lessonId];
      return { ...prev, bookmarkedLessons };
    });
  }, []);

  const setGuidedMode = useCallback((enabled: boolean) => {
    setProgress((prev) =>
      prev.guidedMode === enabled ? prev : { ...prev, guidedMode: enabled },
    );
  }, []);

  const markMissionComplete = useCallback((missionId: string) => {
    setProgress((prev) => {
      if (prev.completedMissions.includes(missionId)) return prev;
      return {
        ...prev,
        completedMissions: [...prev.completedMissions, missionId],
      };
    });
  }, []);

  const recordScenarioResult = useCallback((scenarioId: string, rating: ScenarioRating) => {
    setProgress((prev) => {
      const current = prev.completedScenarios[scenarioId];
      if (current && RATING_RANK[current] >= RATING_RANK[rating]) {
        return prev;
      }
      return {
        ...prev,
        completedScenarios: {
          ...prev.completedScenarios,
          [scenarioId]: rating,
        },
      };
    });
  }, []);

  const toggleChecklistItem = useCallback((itemId: string) => {
    setProgress((prev) => ({
      ...prev,
      checkedItems: {
        ...prev.checkedItems,
        [itemId]: !prev.checkedItems[itemId],
      },
    }));
  }, []);

  const resetChecklist = useCallback(() => {
    setProgress((prev) => ({
      ...prev,
      checkedItems: {},
    }));
  }, []);

  const updatePatchRow = useCallback(
    (channel: number, patch: Partial<Omit<PatchSheetRow, 'channel'>>) => {
      setProgress((prev) => ({
        ...prev,
        patchSheet: prev.patchSheet.map((row) =>
          row.channel === channel ? { ...row, ...patch } : row,
        ),
      }));
    },
    [],
  );

  const resetPatchSheet = useCallback(() => {
    setProgress((prev) => ({
      ...prev,
      patchSheet: DEFAULT_PATCH_SHEET.map((row) => ({ ...row })),
    }));
  }, []);

  const setTheme = useCallback((theme: 'dark' | 'light') => {
    setProgress((prev) => ({ ...prev, theme }));
  }, []);

  const setExperienceMode = useCallback((mode: ExperienceMode, markSelected = true) => {
    setProgress((prev) => ({
      ...prev,
      experienceMode: mode,
      personaSelected: markSelected ? true : prev.personaSelected,
    }));
  }, []);

  const setBeginnerLabels = useCallback((enabled: boolean) => {
    setProgress((prev) => ({
      ...prev,
      beginnerLabels: enabled,
    }));
  }, []);

  const setLastLocation = useCallback((location: LastLocationPatch) => {
    setProgress((prev) => {
      const nextView = location.view ?? prev.lastView;
      const nextTrack = location.track ?? prev.lastTrack;
      const nextLessonId = location.lessonId !== undefined ? location.lessonId : prev.lastLessonId;
      const nextMissionId =
        location.missionId !== undefined ? location.missionId : prev.lastMissionId;

      if (
        nextView === prev.lastView &&
        nextTrack === prev.lastTrack &&
        nextLessonId === prev.lastLessonId &&
        nextMissionId === prev.lastMissionId
      ) {
        return prev;
      }

      return {
        ...prev,
        lastView: nextView,
        lastTrack: nextTrack,
        lastLessonId: nextLessonId,
        lastMissionId: nextMissionId,
      };
    });
  }, []);

  const reviewFlashcard = useCallback((cardId: string, knewIt: boolean) => {
    setProgress((prev) => {
      const currentBox = prev.flashcardBox[cardId]?.box ?? 1;
      const nextBox = knewIt ? Math.min(5, currentBox + 1) : 1;
      const intervalDays = BOX_INTERVAL_DAYS[nextBox] ?? 0;
      return {
        ...prev,
        flashcardBox: {
          ...prev.flashcardBox,
          [cardId]: {
            box: nextBox,
            nextReviewAt: Date.now() + intervalDays * MS_PER_DAY,
          },
        },
      };
    });
  }, []);

  const importProgress = useCallback((rawJson: string): boolean => {
    const parsed = importProgressJson(rawJson);
    if (!parsed) return false;
    setProgress(parsed);
    return true;
  }, []);

  const resetAllProgress = useCallback(() => {
    setProgress(cloneDefaultProgress());
  }, []);

  const value = useMemo<ProgressContextValue>(
    () => ({
      progress,
      toggleLessonComplete,
      recordQuizScore,
      setLessonNote,
      toggleBookmark,
      setGuidedMode,
      markMissionComplete,
      recordScenarioResult,
      toggleChecklistItem,
      resetChecklist,
      updatePatchRow,
      resetPatchSheet,
      setTheme,
      setExperienceMode,
      setBeginnerLabels,
      setLastLocation,
      reviewFlashcard,
      importProgress,
      resetAllProgress,
    }),
    [
      progress,
      toggleLessonComplete,
      recordQuizScore,
      setLessonNote,
      toggleBookmark,
      setGuidedMode,
      markMissionComplete,
      recordScenarioResult,
      toggleChecklistItem,
      resetChecklist,
      updatePatchRow,
      resetPatchSheet,
      setTheme,
      setExperienceMode,
      setBeginnerLabels,
      setLastLocation,
      reviewFlashcard,
      importProgress,
      resetAllProgress,
    ],
  );

  return <ProgressContext.Provider value={value}>{children}</ProgressContext.Provider>;
}

export function useProgress(): ProgressContextValue {
  const ctx = useContext(ProgressContext);
  if (!ctx) {
    throw new Error('useProgress must be used within a ProgressProvider');
  }
  return ctx;
}
