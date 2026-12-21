import type {
  AppView,
  ExperienceMode,
  FlashcardProgress,
  PatchSheetRow,
  ScenarioRating,
  SQ5InputSource,
  TrackId,
  UserProgress,
} from '../types/domain';

export const STORAGE_KEY = 'sq5_church_training_progress_v1';

export const DEFAULT_PATCH_SHEET: PatchSheetRow[] = [
  { channel: 1, label: 'Pastor Headset', source: 'Local', socket: 1, phantom48v: false, dca: 'DCA 4 (Speaking)', notes: 'Wireless Rx 1 — HPF 120 Hz; no MG' },
  { channel: 2, label: 'Handheld Mic (Backup)', source: 'Local', socket: 2, phantom48v: false, dca: 'DCA 4 (Speaking)', notes: 'Wired SM58 spare — HPF 100 Hz; muted until needed; no MG' },
  { channel: 3, label: 'Lead Vocal', source: 'SLink', socket: 1, phantom48v: false, dca: 'DCA 1 (Vocals)', notes: 'DX168 #1 — Beta 58A; MG 2 (Vox)' },
  { channel: 4, label: 'BGV 1', source: 'SLink', socket: 2, phantom48v: false, dca: 'DCA 1 (Vocals)', notes: 'DX168 #2 — Harmony; MG 2 (Vox)' },
  { channel: 5, label: 'Acoustic DI', source: 'SLink', socket: 3, phantom48v: true, dca: 'DCA 2 (Band)', notes: 'DX168 #3 — Active DI (+48V); MG 1 (Rhythm)' },
  { channel: 6, label: 'Keys Stereo', source: 'SLink', socket: 4, phantom48v: false, dca: 'DCA 2 (Band)', notes: 'DX168 #4 — Passive Radial JDI (no +48V); no MG. Note: real SQ-5 links odd/even pair (e.g. Ch 13–14)' },
  { channel: 7, label: 'Electric Guitar', source: 'SLink', socket: 5, phantom48v: false, dca: 'DCA 2 (Band)', notes: 'DX168 #5 — Modeler XLR out; MG 1 (Rhythm)' },
  { channel: 8, label: 'Bass DI', source: 'SLink', socket: 6, phantom48v: true, dca: 'DCA 2 (Band)', notes: 'DX168 #6 — Active DI (+48V); HPF 40 Hz; MG 1 (Rhythm)' },
  { channel: 9, label: 'Kick', source: 'SLink', socket: 7, phantom48v: false, dca: 'DCA 3 (Drums)', notes: 'DX168 #7 — Dynamic kick mic (Beta 52A/D6); gate on; MG 3 (Drums)' },
  { channel: 10, label: 'Snare', source: 'SLink', socket: 8, phantom48v: false, dca: 'DCA 3 (Drums)', notes: 'DX168 #8 — SM57 top; HPF 80 Hz; gate on; MG 3 (Drums)' },
  { channel: 11, label: 'Overheads', source: 'SLink', socket: 9, phantom48v: true, dca: 'DCA 3 (Drums)', notes: 'DX168 #9 — Condenser (+48V); HPF 200 Hz (3-mic kit; 250–400 Hz only w/ close toms); MG 3' },
  { channel: 12, label: 'Media PC', source: 'Local', socket: 15, phantom48v: false, dca: 'DCA 5 (Media)', notes: 'Booth PC line DI on spare Local 15 (away from Local 1–2 wireless); MG 4 (Media)' },
];

export const DEFAULT_PROGRESS: UserProgress = {
  version: 1,
  theme: 'dark',
  personaSelected: false,
  experienceMode: 'beginner',
  beginnerLabels: true,
  lastView: 'dashboard',
  lastTrack: 'sq5',
  lastLessonId: null,
  lastMissionId: null,
  completedLessons: [],
  quizScores: {},
  quizMistakes: {},
  lessonNotes: {},
  bookmarkedLessons: [],
  guidedMode: true,
  completedMissions: [],
  completedScenarios: {},
  checkedItems: {},
  flashcardBox: {},
  patchSheet: DEFAULT_PATCH_SHEET,
};

export function cloneDefaultProgress(): UserProgress {
  return {
    version: 1,
    theme: 'dark',
    personaSelected: false,
    experienceMode: 'beginner',
    beginnerLabels: true,
    lastView: 'dashboard',
    lastTrack: 'sq5',
    lastLessonId: null,
    lastMissionId: null,
    completedLessons: [],
    quizScores: {},
    quizMistakes: {},
    lessonNotes: {},
    bookmarkedLessons: [],
    guidedMode: true,
    completedMissions: [],
    completedScenarios: {},
    checkedItems: {},
    flashcardBox: {},
    patchSheet: DEFAULT_PATCH_SHEET.map((row) => ({ ...row })),
  };
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isStringArray(value: unknown): value is string[] {
  return Array.isArray(value) && value.every((item) => typeof item === 'string');
}

function isInputSource(value: unknown): value is SQ5InputSource {
  return value === 'Local' || value === 'SLink' || value === 'USB';
}

function isScenarioRating(value: unknown): value is ScenarioRating {
  return value === 'Gold' || value === 'Silver' || value === 'Needs Review';
}

function isExperienceMode(value: unknown): value is ExperienceMode {
  return value === 'beginner' || value === 'experienced' || value === 'all';
}

function isAppView(value: unknown): value is AppView {
  return (
    value === 'dashboard' ||
    value === 'curriculum' ||
    value === 'simulator' ||
    value === 'drills' ||
    value === 'tools'
  );
}

function isTrackId(value: unknown): value is TrackId {
  return value === 'sq5' || value === 'fundamentals';
}

function parsePatchRow(value: unknown): PatchSheetRow | null {
  if (!isRecord(value)) return null;
  if (
    typeof value.channel !== 'number' ||
    !Number.isInteger(value.channel) ||
    value.channel < 1 ||
    value.channel > 48 ||
    typeof value.label !== 'string' ||
    !isInputSource(value.source) ||
    typeof value.socket !== 'number' ||
    !Number.isInteger(value.socket) ||
    value.socket < 1 ||
    value.socket > 48 ||
    typeof value.phantom48v !== 'boolean' ||
    typeof value.dca !== 'string' ||
    typeof value.notes !== 'string'
  ) {
    return null;
  }
  return {
    channel: value.channel,
    label: value.label,
    source: value.source,
    socket: value.socket,
    phantom48v: value.phantom48v,
    dca: value.dca,
    notes: value.notes,
  };
}

function parseQuizMistakes(raw: unknown): Record<string, string[]> {
  if (!isRecord(raw)) return {};
  const result: Record<string, string[]> = {};
  for (const [key, value] of Object.entries(raw)) {
    if (isStringArray(value)) {
      result[key] = [...value];
    }
  }
  return result;
}

function parseLessonNotes(raw: unknown): Record<string, string> {
  if (!isRecord(raw)) return {};
  const result: Record<string, string> = {};
  for (const [key, value] of Object.entries(raw)) {
    if (typeof value === 'string') {
      result[key] = value;
    }
  }
  return result;
}

function parseFlashcardBox(raw: unknown): Record<string, FlashcardProgress> {
  if (!isRecord(raw)) return {};
  const result: Record<string, FlashcardProgress> = {};
  for (const [key, entry] of Object.entries(raw)) {
    if (
      isRecord(entry) &&
      typeof entry.box === 'number' &&
      Number.isFinite(entry.box) &&
      entry.box >= 1 &&
      typeof entry.nextReviewAt === 'number' &&
      Number.isFinite(entry.nextReviewAt) &&
      entry.nextReviewAt >= 0
    ) {
      result[key] = {
        box: Math.min(5, Math.round(entry.box)),
        nextReviewAt: entry.nextReviewAt,
      };
    }
  }
  return result;
}

function validateProgress(raw: unknown): UserProgress | null {
  if (!isRecord(raw)) return null;
  if (raw.version !== 1) return null;
  if (raw.theme !== 'dark' && raw.theme !== 'light') return null;
  if (!isStringArray(raw.completedLessons)) return null;
  if (!isStringArray(raw.completedMissions)) return null;
  if (!isRecord(raw.quizScores)) return null;
  if (!isRecord(raw.completedScenarios)) return null;
  if (!isRecord(raw.checkedItems)) return null;
  if (!Array.isArray(raw.patchSheet) || raw.patchSheet.length === 0) return null;

  const quizScores: Record<string, { score: number; total: number }> = {};
  for (const [key, entry] of Object.entries(raw.quizScores)) {
    if (
      !isRecord(entry) ||
      typeof entry.score !== 'number' ||
      typeof entry.total !== 'number' ||
      !Number.isFinite(entry.score) ||
      !Number.isFinite(entry.total) ||
      entry.score < 0 ||
      entry.total < 0
    ) {
      return null;
    }
    quizScores[key] = { score: entry.score, total: entry.total };
  }

  const completedScenarios: Record<string, ScenarioRating> = {};
  for (const [key, rating] of Object.entries(raw.completedScenarios)) {
    if (!isScenarioRating(rating)) {
      return null;
    }
    completedScenarios[key] = rating;
  }

  const checkedItems: Record<string, boolean> = {};
  for (const [key, checked] of Object.entries(raw.checkedItems)) {
    if (typeof checked !== 'boolean') return null;
    checkedItems[key] = checked;
  }

  const patchSheet: PatchSheetRow[] = [];
  for (const row of raw.patchSheet) {
    const parsedRow = parsePatchRow(row);
    if (!parsedRow) return null;
    patchSheet.push(parsedRow);
  }

  return {
    version: 1,
    theme: raw.theme,
    personaSelected: typeof raw.personaSelected === 'boolean' ? raw.personaSelected : false,
    experienceMode: isExperienceMode(raw.experienceMode) ? raw.experienceMode : 'beginner',
    beginnerLabels: typeof raw.beginnerLabels === 'boolean' ? raw.beginnerLabels : true,
    lastView: isAppView(raw.lastView) ? raw.lastView : 'dashboard',
    lastTrack: isTrackId(raw.lastTrack) ? raw.lastTrack : 'sq5',
    lastLessonId: typeof raw.lastLessonId === 'string' ? raw.lastLessonId : null,
    lastMissionId: typeof raw.lastMissionId === 'string' ? raw.lastMissionId : null,
    completedLessons: [...raw.completedLessons],
    quizScores,
    quizMistakes: parseQuizMistakes(raw.quizMistakes),
    lessonNotes: parseLessonNotes(raw.lessonNotes),
    bookmarkedLessons: isStringArray(raw.bookmarkedLessons) ? [...raw.bookmarkedLessons] : [],
    guidedMode: typeof raw.guidedMode === 'boolean' ? raw.guidedMode : true,
    completedMissions: [...raw.completedMissions],
    completedScenarios,
    checkedItems,
    flashcardBox: parseFlashcardBox(raw.flashcardBox),
    patchSheet,
  };
}

export function loadProgress(): UserProgress {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return cloneDefaultProgress();
    const parsed: unknown = JSON.parse(raw);
    return validateProgress(parsed) ?? cloneDefaultProgress();
  } catch {
    return cloneDefaultProgress();
  }
}

export function saveProgress(progress: UserProgress): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
  } catch {
    return;
  }
}

export function exportProgressJson(progress: UserProgress): string {
  return JSON.stringify(progress, null, 2);
}

export function importProgressJson(raw: string): UserProgress | null {
  try {
    const parsed: unknown = JSON.parse(raw);
    return validateProgress(parsed);
  } catch {
    return null;
  }
}
