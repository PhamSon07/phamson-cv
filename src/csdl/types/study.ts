export type ChapterId =
  | 'mo-hinh-thuc-the-lien-ket-erd'
  | 'phu-thuoc-ham-va-bao-dong'
  | 'dai-so-quan-he'
  | 'khoa-va-chuan-hoa-csdl'
  | 'anh-xa-erd-sang-mo-hinh-quan-he';

export interface DetailedExplanation {
  summary: string;
  rule: string;
  steps: string[];
  optionAnalysis: [string, string, string, string];
  examTip: string;
  sourceNote?: string;
}

export interface FdLabPreset {
  attributes: string[];
  fds: string[];
  target?: string;
}

export type ExamSetId = 'n1-2026' | 'n1-phan-2' | 'onthiptit-dsqh';

export interface ExamSetMeta {
  id: ExamSetId;
  name: string;
  title: string;
  topics: string;
  count: number;
}

export interface StudyQuestion {
  id: string;
  index: number;
  examNumber: number;
  chapter: ChapterId;
  quizSetId: ExamSetId;
  text: string;
  choices: [string, string, string, string];
  answer: number;
  correctAnswers: number[];
  scoreable: boolean;
  approx: boolean;
  originalExplain: string;
  explanation: DetailedExplanation;
  hasImage: boolean;
  shuffleSafe: boolean;
  duplicateOf?: string;
  fdLabPreset?: FdLabPreset;
}

export interface QuestionDataset {
  source: {
    url: string;
    manifestVersion: number;
    subjectBundleVersion: number;
    totalQuestions: number;
    uniqueQuestions: number;
    scoreableQuestions: number;
    imageCount: number;
    exams: ExamSetMeta[];
  };
  questions: StudyQuestion[];
}

export interface ChapterMeta {
  id: ChapterId;
  examGroup: number;
  examCount: number;
  shortTitle: string;
  title: string;
  description: string;
}

export interface QuestionProgress {
  attempts: number;
  correctCount: number;
  wrongCount: number;
  streak: number;
  lastSelected: number | null;
  lastCorrect: boolean | null;
  lastAnsweredAt: number;
  needsReview: boolean;
}

export interface ExamGroupBreakdown {
  chapter: ChapterId;
  correct: number;
  total: number;
}

export interface ExamAttempt {
  id: string;
  startedAt: number;
  finishedAt: number;
  durationSeconds: number;
  timeLimitSeconds: number;
  questionIds: string[];
  answers: Record<string, number | null>;
  correctCount: number;
  totalCount: number;
  score10: number;
  score70Pct: number;
  breakdown: ExamGroupBreakdown[];
}

export interface StudyStore {
  version: 1;
  progress: Record<string, QuestionProgress>;
  flagged: string[];
  examHistory: ExamAttempt[];
}

export type AppRoute = 'dashboard' | 'practice' | 'exam' | 'review' | 'fd-lab' | 'cheatsheet';

export type ThemeMode = 'light' | 'dark';
