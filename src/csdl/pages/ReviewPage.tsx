import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle,
  Flag,
  WarningCircle,
  WarningOctagon,
} from '@phosphor-icons/react';
import { QuestionCard } from '../components/QuestionCard';
import { isAnswerCorrect } from '../lib/quizEngine';
import { REVIEW_MASTERY_STREAK } from '../lib/storage';
import type { FdLabPreset, StudyQuestion, StudyStore } from '../types/study';

interface ReviewPageProps {
  questions: StudyQuestion[];
  store: StudyStore;
  isLightboxOpen?: boolean;
  onRecordAnswer: (qid: string, selectedOrig: number, isCorrect: boolean) => void;
  onToggleFlag: (qid: string) => void;
  onZoomImage: (src: string, alt: string) => void;
  onOpenFdLab: (preset: FdLabPreset) => void;
}

type ReviewTab = 'wrong' | 'flagged' | 'source-notes';

export function ReviewPage({
  questions,
  store,
  isLightboxOpen = false,
  onRecordAnswer,
  onToggleFlag,
  onZoomImage,
  onOpenFdLab,
}: ReviewPageProps) {
  const [tab, setTab] = useState<ReviewTab>('wrong');
  const [cursor, setCursor] = useState(0);
  const [sessionPick, setSessionPick] = useState<Record<string, number>>({});
  const [expanded, setExpanded] = useState<Record<string, boolean>>({});
  const [sessionKeptIds, setSessionKeptIds] = useState<string[]>([]);

  const flaggedSet = useMemo(() => new Set(store.flagged), [store.flagged]);
  const keptSet = useMemo(() => new Set(sessionKeptIds), [sessionKeptIds]);

  const wrongLiveCount = useMemo(
    () => questions.filter((q) => store.progress[q.id]?.needsReview).length,
    [questions, store.progress],
  );
  const flaggedLiveCount = useMemo(
    () => questions.filter((q) => flaggedSet.has(q.id)).length,
    [questions, flaggedSet],
  );

  const wrongList = useMemo(
    () =>
      questions
        .filter((q) => store.progress[q.id]?.needsReview || keptSet.has(q.id))
        .sort(
          (a, b) =>
            (store.progress[b.id]?.wrongCount ?? 0) - (store.progress[a.id]?.wrongCount ?? 0),
        ),
    [questions, store.progress, keptSet],
  );

  const flaggedList = useMemo(
    () => questions.filter((q) => flaggedSet.has(q.id) || keptSet.has(q.id)),
    [questions, flaggedSet, keptSet],
  );

  const sourceNotesList = useMemo(
    () => questions.filter((q) => Boolean(q.explanation.sourceNote)),
    [questions],
  );

  const activeList =
    tab === 'wrong' ? wrongList : tab === 'flagged' ? flaggedList : sourceNotesList;

  const safeCursor = activeList.length > 0 ? Math.min(cursor, activeList.length - 1) : 0;
  const activeQ = activeList[safeCursor] ?? null;

  const selectedOrig = activeQ ? (sessionPick[activeQ.id] ?? null) : null;
  const reveal = Boolean(activeQ && (selectedOrig !== null || tab === 'source-notes'));
  const showExplain = Boolean(activeQ && reveal && (expanded[activeQ.id] ?? true));

  const pinQuestion = useCallback((qid: string) => {
    setSessionKeptIds((prev) => (prev.includes(qid) ? prev : [...prev, qid]));
  }, []);

  const handleSelectChoice = useCallback(
    (origIdx: number) => {
      if (!activeQ) return;
      if (sessionPick[activeQ.id] !== undefined) return;
      pinQuestion(activeQ.id);
      setSessionPick((prev) => ({ ...prev, [activeQ.id]: origIdx }));
      setExpanded((prev) => ({ ...prev, [activeQ.id]: true }));
      if (activeQ.scoreable && activeQ.correctAnswers.length > 0) {
        onRecordAnswer(activeQ.id, origIdx, isAnswerCorrect(activeQ, origIdx));
      }
    },
    [activeQ, sessionPick, pinQuestion, onRecordAnswer],
  );

  const handleRetryCurrent = useCallback(() => {
    if (!activeQ) return;
    setSessionPick((prev) => {
      const next = { ...prev };
      delete next[activeQ.id];
      return next;
    });
  }, [activeQ]);

  const handleToggleFlagCurrent = useCallback(() => {
    if (!activeQ) return;
    if (tab === 'flagged') {
      pinQuestion(activeQ.id);
    }
    onToggleFlag(activeQ.id);
  }, [activeQ, tab, pinQuestion, onToggleFlag]);

  const switchTab = (nextTab: ReviewTab) => {
    setTab(nextTab);
    setCursor(0);
    setSessionPick({});
    setSessionKeptIds([]);
  };

  useEffect(() => {
    if (isLightboxOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (!activeQ) return;

      if (e.key === 'ArrowRight') {
        e.preventDefault();
        setCursor((c) => Math.min(activeList.length - 1, c + 1));
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        setCursor((c) => Math.max(0, c - 1));
      } else if (e.key === 'f' || e.key === 'F') {
        e.preventDefault();
        handleToggleFlagCurrent();
      } else if (e.key === 'e' || e.key === 'E') {
        if (reveal) {
          e.preventDefault();
          setExpanded((prev) => ({
            ...prev,
            [activeQ.id]: !(prev[activeQ.id] ?? true),
          }));
        }
      } else if (selectedOrig === null && ['1', '2', '3', '4'].includes(e.key)) {
        const origIdx = Number(e.key) - 1;
        e.preventDefault();
        handleSelectChoice(origIdx);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    isLightboxOpen,
    activeQ,
    activeList.length,
    reveal,
    selectedOrig,
    handleSelectChoice,
    handleToggleFlagCurrent,
  ]);

  return (
    <div className="stack" style={{ gap: 16 }}>
      <header className="page-header" style={{ marginBottom: 0 }}>
        <div>
          <h1 className="page-title">Ôn câu hay sai, Đánh dấu & Lưu ý nguồn đề</h1>
          <p className="page-desc">
            Mỗi câu làm sai sẽ tự động nằm trong danh sách ôn lại cho đến khi bạn trả lời đúng{' '}
            {REVIEW_MASTERY_STREAK} lần liên tiếp.
          </p>
        </div>
      </header>

      <div className="row-wrap">
        <button
          type="button"
          className={`btn btn-sm ${tab === 'wrong' ? 'btn-accent' : ''}`}
          onClick={() => switchTab('wrong')}
        >
          <WarningOctagon size={15} aria-hidden="true" />
          Cần ôn lại ({wrongLiveCount})
        </button>
        <button
          type="button"
          className={`btn btn-sm ${tab === 'flagged' ? 'btn-accent' : ''}`}
          onClick={() => switchTab('flagged')}
        >
          <Flag size={15} aria-hidden="true" />
          Đã đánh dấu ({flaggedLiveCount})
        </button>
        <button
          type="button"
          className={`btn btn-sm ${tab === 'source-notes' ? 'btn-accent' : ''}`}
          onClick={() => switchTab('source-notes')}
        >
          <WarningCircle size={15} aria-hidden="true" />
          Lưu ý nguồn ngân hàng ({sourceNotesList.length})
        </button>
      </div>

      {activeList.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: '36px 20px' }}>
          <CheckCircle
            size={32}
            weight="fill"
            style={{ color: 'var(--success)', marginBottom: 8 }}
            aria-hidden="true"
          />
          <div>
            <strong>
              {tab === 'wrong'
                ? 'Hiện chưa có câu sai nào cần ôn lại.'
                : 'Bạn chưa đánh dấu câu hỏi nào.'}
            </strong>
          </div>
          <div className="text-sm muted" style={{ marginTop: 4 }}>
            {tab === 'wrong'
              ? 'Khi làm bài ở mục Luyện tập hoặc Thi thử, các câu chọn sai sẽ tự động gom vào đây.'
              : 'Nhấn nút Đánh dấu (hoặc phím F) khi luyện tập để lưu câu cần xem lại.'}
          </div>
        </div>
      ) : (
        <div className="stack" style={{ gap: 14 }}>
          {activeQ && tab === 'wrong' && store.progress[activeQ.id] && (
            <div className="row-wrap text-sm">
              <span className="chip chip-danger mono">
                Đã sai {store.progress[activeQ.id].wrongCount} lần
              </span>
              {store.progress[activeQ.id].needsReview ? (
                <span className="chip chip-accent mono">
                  Chuỗi đúng liên tiếp: {store.progress[activeQ.id].streak}/{REVIEW_MASTERY_STREAK}
                </span>
              ) : (
                <span className="chip chip-success">
                  <CheckCircle size={14} weight="fill" aria-hidden="true" />
                  Đạt {REVIEW_MASTERY_STREAK}/{REVIEW_MASTERY_STREAK} - Đã gỡ khỏi danh sách cần ôn
                </span>
              )}
            </div>
          )}

          {activeQ && (
            <QuestionCard
              key={activeQ.id}
              question={activeQ}
              displayNumber={safeCursor + 1}
              totalCount={activeList.length}
              choiceOrder={[0, 1, 2, 3]}
              selectedOrigIndex={selectedOrig}
              revealResult={reveal}
              showExplanation={showExplain}
              isFlagged={flaggedSet.has(activeQ.id)}
              progress={store.progress[activeQ.id]}
              lockChoices={selectedOrig !== null}
              onSelectChoice={handleSelectChoice}
              onRetry={handleRetryCurrent}
              onToggleExplanation={() =>
                setExpanded((prev) => ({
                  ...prev,
                  [activeQ.id]: !(prev[activeQ.id] ?? true),
                }))
              }
              onToggleFlag={handleToggleFlagCurrent}
              onZoomImage={onZoomImage}
              onOpenFdLab={onOpenFdLab}
            />
          )}

          <div className="row-between">
            <button
              type="button"
              className="btn"
              disabled={safeCursor <= 0}
              onClick={() => setCursor((c) => Math.max(0, c - 1))}
            >
              <ArrowLeft size={16} aria-hidden="true" />
              Câu trước
            </button>
            <span className="text-sm mono muted">
              {safeCursor + 1} / {activeList.length}
            </span>
            <button
              type="button"
              className="btn btn-primary"
              disabled={safeCursor >= activeList.length - 1}
              onClick={() => setCursor((c) => Math.min(activeList.length - 1, c + 1))}
            >
              Câu tiếp
              <ArrowRight size={16} aria-hidden="true" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
