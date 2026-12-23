import { CHAPTERS, PTIT_THEORY_WEIGHT } from '../data/chapters';
import type {
  ChapterId,
  ExamGroupBreakdown,
  ExamSetId,
  QuestionProgress,
  StudyQuestion,
} from '../types/study';

export type ContentSegment =
  | { type: 'text'; content: string }
  | { type: 'image'; alt: string; src: string; width?: number; height?: number };

const IMAGE_MD_RE = /!\[([^\]]*)\]\(([^)\s]+)\)/g;

export function parseRichSegments(raw: string): ContentSegment[] {
  const segments: ContentSegment[] = [];
  let lastIndex = 0;
  IMAGE_MD_RE.lastIndex = 0;

  let match: RegExpExecArray | null;
  while ((match = IMAGE_MD_RE.exec(raw)) !== null) {
    if (match.index > lastIndex) {
      const textChunk = raw.slice(lastIndex, match.index);
      if (textChunk.trim() !== '') {
        segments.push({ type: 'text', content: textChunk.trim() });
      }
    }
    const alt = match[1] || 'Lược đồ ERD';
    const rawUrl = match[2];
    const [src, hash] = rawUrl.split('#');
    let width: number | undefined;
    let height: number | undefined;
    if (hash) {
      const dim = /^(\d+)x(\d+)$/.exec(hash);
      if (dim) {
        width = Number(dim[1]);
        height = Number(dim[2]);
      }
    }
    segments.push({ type: 'image', alt, src, width, height });
    lastIndex = match.index + match[0].length;
  }

  if (lastIndex < raw.length) {
    const tail = raw.slice(lastIndex);
    if (tail.trim() !== '') {
      segments.push({ type: 'text', content: tail.trim() });
    }
  }

  if (segments.length === 0) {
    segments.push({ type: 'text', content: raw });
  }
  return segments;
}

export function shuffleArray<T>(items: readonly T[], rng: () => number = Math.random): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

/**
 * Returns a permutation of [0, 1, 2, 3] representing display order -> original choice index.
 * Preserves identity order [0, 1, 2, 3] when shuffle is disabled or question is not shuffleSafe
 * (e.g. choices referencing "Cả 1 và 3 đều đúng").
 */
export function buildChoiceOrder(
  question: Pick<StudyQuestion, 'choices' | 'shuffleSafe'>,
  enableShuffle: boolean,
  rng: () => number = Math.random,
): number[] {
  const base = question.choices.map((_, idx) => idx);
  if (!enableShuffle || !question.shuffleSafe) {
    return base;
  }
  return shuffleArray(base, rng);
}

/**
 * Checks whether a chosen original option index is accepted as correct for the question.
 * Supports multi-answer questions (correctAnswers.length > 1) and returns false when
 * the question has no valid answer in the source bank (correctAnswers.length === 0).
 */
export function isAnswerCorrect(
  question: Pick<StudyQuestion, 'answer' | 'correctAnswers'>,
  selectedOrigIndex: number | null | undefined,
): boolean {
  if (selectedOrigIndex === null || selectedOrigIndex === undefined) return false;
  const accepted =
    question.correctAnswers && question.correctAnswers.length > 0
      ? question.correctAnswers
      : question.answer >= 0
        ? [question.answer]
        : [];
  return accepted.includes(selectedOrigIndex);
}

/**
 * Generates a 30-question PTIT CSDL mock exam using the available N1 2026 & N1 phan 2 bank:
 * Draws only from unique, scoreable questions that have at least one valid answer.
 */
export function generatePtitMockExam(
  allQuestions: readonly StudyQuestion[],
  rng: () => number = Math.random,
): StudyQuestion[] {
  const eligibleQuestions = allQuestions.filter(
    (q) => !q.duplicateOf && q.scoreable && q.correctAnswers.length > 0,
  );
  const selected: StudyQuestion[] = [];

  for (const ch of CHAPTERS) {
    const pool = eligibleQuestions.filter((q) => q.chapter === ch.id);
    if (pool.length < ch.examCount) {
      throw new Error(
        `Không đủ câu hỏi tính điểm không trùng lặp cho ${ch.shortTitle}: cần ${ch.examCount}, có ${pool.length}`,
      );
    }
    const picked = shuffleArray(pool, rng).slice(0, ch.examCount);
    selected.push(...picked);
  }

  return selected;
}

export interface ExamScoreSummary {
  correctCount: number;
  totalCount: number;
  score10: number;
  score70Pct: number;
  breakdown: ExamGroupBreakdown[];
}

export function gradeExam(
  questions: readonly StudyQuestion[],
  answers: Readonly<Record<string, number | null>>,
): ExamScoreSummary {
  let correctCount = 0;
  const byChapter = new Map<ChapterId, { correct: number; total: number }>();

  for (const ch of CHAPTERS) {
    byChapter.set(ch.id, { correct: 0, total: 0 });
  }

  for (const q of questions) {
    const stat = byChapter.get(q.chapter)!;
    stat.total += 1;
    const picked = answers[q.id];
    if (isAnswerCorrect(q, picked)) {
      correctCount += 1;
      stat.correct += 1;
    }
  }

  const totalCount = questions.length;
  const score10 = totalCount > 0 ? Math.round((correctCount / totalCount) * 1000) / 100 : 0;
  const score70Pct = Math.round(score10 * PTIT_THEORY_WEIGHT * 100) / 100;

  const breakdown: ExamGroupBreakdown[] = CHAPTERS.map((ch) => {
    const stat = byChapter.get(ch.id)!;
    return {
      chapter: ch.id,
      correct: stat.correct,
      total: stat.total,
    };
  }).filter((b) => b.total > 0);

  return {
    correctCount,
    totalCount,
    score10,
    score70Pct,
    breakdown,
  };
}

export type PracticeStatusFilter =
  'all' | 'unanswered' | 'wrong' | 'correct' | 'flagged' | 'has-image' | 'source-note';

export interface PracticeFilterOptions {
  examSet?: ExamSetId | 'all';
  chapter: ChapterId | 'all';
  status: PracticeStatusFilter;
  search: string;
  hideDuplicates: boolean;
  progress: Readonly<Record<string, QuestionProgress>>;
  flaggedSet: ReadonlySet<string>;
}

function normalizeSearch(s: string): string {
  return s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .trim();
}

export function filterQuestions(
  questions: readonly StudyQuestion[],
  opts: PracticeFilterOptions,
): StudyQuestion[] {
  const needle = normalizeSearch(opts.search);

  return questions.filter((q) => {
    if (opts.hideDuplicates && q.duplicateOf) return false;
    if (opts.examSet && opts.examSet !== 'all' && q.quizSetId !== opts.examSet) {
      return false;
    }
    if (opts.chapter !== 'all' && q.chapter !== opts.chapter) return false;

    const prog = opts.progress[q.id];
    switch (opts.status) {
      case 'unanswered':
        if (prog && prog.attempts > 0) return false;
        break;
      case 'wrong':
        if (!prog || !prog.needsReview) return false;
        break;
      case 'correct':
        if (!prog || prog.lastCorrect !== true) return false;
        break;
      case 'flagged':
        if (!opts.flaggedSet.has(q.id)) return false;
        break;
      case 'has-image':
        if (!q.hasImage) return false;
        break;
      case 'source-note':
        if (!q.explanation.sourceNote) return false;
        break;
      case 'all':
      default:
        break;
    }

    if (needle) {
      const hay = normalizeSearch(
        `${q.id} #${q.index} #${q.examNumber} ${q.text} ${q.choices.join(' ')} ${q.explanation.summary} ${q.explanation.rule}`,
      );
      if (!hay.includes(needle)) return false;
    }

    return true;
  });
}

export function formatDuration(seconds: number): string {
  const safe = Math.max(0, Math.floor(seconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}
