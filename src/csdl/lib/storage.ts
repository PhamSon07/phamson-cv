import type { ExamAttempt, QuestionProgress, StudyStore, ThemeMode } from '../types/study';

export const STORE_KEY = 'ptit-csdl-study:n1-2026:v1';
export const THEME_KEY = 'ptit-csdl-theme';
export const REVIEW_MASTERY_STREAK = 2;

export function createEmptyStore(): StudyStore {
  return {
    version: 1,
    progress: {},
    flagged: [],
    examHistory: [],
  };
}

function isFiniteNumber(v: unknown): v is number {
  return typeof v === 'number' && Number.isFinite(v);
}

function isValidProgressEntry(val: unknown): val is QuestionProgress {
  if (!val || typeof val !== 'object') return false;
  const v = val as Record<string, unknown>;
  return (
    isFiniteNumber(v.attempts) &&
    isFiniteNumber(v.correctCount) &&
    isFiniteNumber(v.wrongCount) &&
    isFiniteNumber(v.streak) &&
    typeof v.needsReview === 'boolean'
  );
}

function sanitizeExamAttempt(item: unknown): ExamAttempt | null {
  if (!item || typeof item !== 'object') return null;
  const v = item as Record<string, unknown>;
  if (
    typeof v.id !== 'string' ||
    !v.id.trim() ||
    !isFiniteNumber(v.startedAt) ||
    !isFiniteNumber(v.finishedAt) ||
    !isFiniteNumber(v.durationSeconds) ||
    !isFiniteNumber(v.timeLimitSeconds) ||
    !Array.isArray(v.questionIds) ||
    !v.questionIds.every((q) => typeof q === 'string') ||
    !v.answers ||
    typeof v.answers !== 'object' ||
    Array.isArray(v.answers) ||
    !isFiniteNumber(v.correctCount) ||
    !isFiniteNumber(v.totalCount) ||
    !isFiniteNumber(v.score10) ||
    !isFiniteNumber(v.score70Pct) ||
    !Array.isArray(v.breakdown)
  ) {
    return null;
  }

  const cleanAnswers: Record<string, number | null> = {};
  for (const [qid, ans] of Object.entries(v.answers as Record<string, unknown>)) {
    if (ans === null) {
      cleanAnswers[qid] = null;
    } else if (isFiniteNumber(ans)) {
      cleanAnswers[qid] = Math.floor(ans);
    }
  }

  const cleanBreakdown = v.breakdown.filter(
    (b): b is ExamAttempt['breakdown'][number] =>
      Boolean(b) &&
      typeof b === 'object' &&
      typeof (b as Record<string, unknown>).chapter === 'string' &&
      isFiniteNumber((b as Record<string, unknown>).correct) &&
      isFiniteNumber((b as Record<string, unknown>).total),
  );

  return {
    id: v.id,
    startedAt: v.startedAt,
    finishedAt: v.finishedAt,
    durationSeconds: Math.max(0, Math.floor(v.durationSeconds)),
    timeLimitSeconds: Math.max(1, Math.floor(v.timeLimitSeconds)),
    questionIds: v.questionIds,
    answers: cleanAnswers,
    correctCount: Math.max(0, Math.floor(v.correctCount)),
    totalCount: Math.max(0, Math.floor(v.totalCount)),
    score10: v.score10,
    score70Pct: v.score70Pct,
    breakdown: cleanBreakdown,
  };
}

export function validateStorePayload(raw: unknown): StudyStore | null {
  if (!raw || typeof raw !== 'object') return null;
  const obj = raw as Record<string, unknown>;
  if (obj.version !== 1) return null;
  if (!obj.progress || typeof obj.progress !== 'object' || Array.isArray(obj.progress)) {
    return null;
  }
  if (!Array.isArray(obj.flagged)) return null;
  if (!Array.isArray(obj.examHistory)) return null;

  const cleanProgress: Record<string, QuestionProgress> = {};
  for (const [qid, entry] of Object.entries(obj.progress as Record<string, unknown>)) {
    if (isValidProgressEntry(entry)) {
      cleanProgress[qid] = {
        attempts: Math.max(0, Math.floor(entry.attempts)),
        correctCount: Math.max(0, Math.floor(entry.correctCount)),
        wrongCount: Math.max(0, Math.floor(entry.wrongCount)),
        streak: Math.max(0, Math.floor(entry.streak)),
        lastSelected: isFiniteNumber(entry.lastSelected) ? Math.floor(entry.lastSelected) : null,
        lastCorrect: typeof entry.lastCorrect === 'boolean' ? entry.lastCorrect : null,
        lastAnsweredAt: isFiniteNumber(entry.lastAnsweredAt) ? entry.lastAnsweredAt : 0,
        needsReview: entry.needsReview,
      };
    }
  }

  const cleanFlagged = Array.from(
    new Set(obj.flagged.filter((x): x is string => typeof x === 'string')),
  );

  const cleanHistory: ExamAttempt[] = [];
  for (const item of obj.examHistory) {
    const clean = sanitizeExamAttempt(item);
    if (clean) cleanHistory.push(clean);
  }

  return {
    version: 1,
    progress: cleanProgress,
    flagged: cleanFlagged,
    examHistory: cleanHistory,
  };
}

export function loadStore(storage?: Storage): StudyStore {
  const s = storage ?? getBrowserStorage();
  if (!s) return createEmptyStore();
  try {
    const raw = s.getItem(STORE_KEY);
    if (!raw) return createEmptyStore();
    const parsed: unknown = JSON.parse(raw);
    return validateStorePayload(parsed) ?? createEmptyStore();
  } catch {
    return createEmptyStore();
  }
}

export function saveStore(store: StudyStore, storage?: Storage): void {
  const s = storage ?? getBrowserStorage();
  if (!s) return;
  try {
    s.setItem(STORE_KEY, JSON.stringify(store));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function recordAnswer(
  store: StudyStore,
  questionId: string,
  selectedChoice: number,
  isCorrect: boolean,
  now: number = Date.now(),
): StudyStore {
  const prev = store.progress[questionId];
  const nextStreak = isCorrect ? (prev?.streak ?? 0) + 1 : 0;
  const wasNeedsReview = prev?.needsReview ?? false;
  const nextNeedsReview = !isCorrect ? true : wasNeedsReview && nextStreak < REVIEW_MASTERY_STREAK;

  const updated: QuestionProgress = {
    attempts: (prev?.attempts ?? 0) + 1,
    correctCount: (prev?.correctCount ?? 0) + (isCorrect ? 1 : 0),
    wrongCount: (prev?.wrongCount ?? 0) + (isCorrect ? 0 : 1),
    streak: nextStreak,
    lastSelected: selectedChoice,
    lastCorrect: isCorrect,
    lastAnsweredAt: now,
    needsReview: nextNeedsReview,
  };

  return {
    ...store,
    progress: {
      ...store.progress,
      [questionId]: updated,
    },
  };
}

export function toggleFlag(store: StudyStore, questionId: string): StudyStore {
  const exists = store.flagged.includes(questionId);
  return {
    ...store,
    flagged: exists
      ? store.flagged.filter((id) => id !== questionId)
      : [...store.flagged, questionId],
  };
}

export function recordExamAttempt(
  store: StudyStore,
  attempt: ExamAttempt,
  correctMap: Readonly<Record<string, boolean>>,
): StudyStore {
  let next = store;
  for (const qid of attempt.questionIds) {
    const picked = attempt.answers[qid];
    if (picked !== null && picked !== undefined) {
      next = recordAnswer(next, qid, picked, Boolean(correctMap[qid]), attempt.finishedAt);
    }
  }
  return {
    ...next,
    examHistory: [attempt, ...next.examHistory].slice(0, 50),
  };
}

export function exportStoreJson(store: StudyStore): string {
  return JSON.stringify(store, null, 2);
}

export function importStoreJson(rawJson: string): StudyStore | null {
  try {
    const parsed: unknown = JSON.parse(rawJson);
    return validateStorePayload(parsed);
  } catch {
    return null;
  }
}

export function loadTheme(storage?: Storage): ThemeMode {
  const s = storage ?? getBrowserStorage();
  try {
    const saved = s?.getItem(THEME_KEY);
    if (saved === 'dark' || saved === 'light') return saved;
  } catch {
    // ignore
  }
  return 'light';
}

export function saveTheme(theme: ThemeMode, storage?: Storage): void {
  const s = storage ?? getBrowserStorage();
  try {
    s?.setItem(THEME_KEY, theme);
  } catch {
    // ignore
  }
}

function getBrowserStorage(): Storage | undefined {
  try {
    return typeof window !== 'undefined' ? window.localStorage : undefined;
  } catch {
    return undefined;
  }
}
