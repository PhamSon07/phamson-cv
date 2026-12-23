import { useCallback, useEffect, useMemo, useState } from 'react';
import { ArrowLeft, ArrowRight, MagnifyingGlass, Shuffle } from '@phosphor-icons/react';
import { QuestionCard } from '../components/QuestionCard';
import { CHAPTERS, EXAM_SETS } from '../data/chapters';
import {
  buildChoiceOrder,
  filterQuestions,
  isAnswerCorrect,
  shuffleArray,
  type PracticeStatusFilter,
} from '../lib/quizEngine';
import type { ChapterId, ExamSetId, FdLabPreset, StudyQuestion, StudyStore } from '../types/study';

interface PracticePageProps {
  questions: StudyQuestion[];
  initialChapter: ChapterId | 'all';
  initialExamSet: ExamSetId | 'all';
  store: StudyStore;
  isLightboxOpen?: boolean;
  onRecordAnswer: (qid: string, selectedOrig: number, isCorrect: boolean) => void;
  onToggleFlag: (qid: string) => void;
  onZoomImage: (src: string, alt: string) => void;
  onOpenFdLab: (preset: FdLabPreset) => void;
}

export function PracticePage({
  questions,
  initialChapter,
  initialExamSet,
  store,
  isLightboxOpen = false,
  onRecordAnswer,
  onToggleFlag,
  onZoomImage,
  onOpenFdLab,
}: PracticePageProps) {
  const [examSet, setExamSet] = useState<ExamSetId | 'all'>(initialExamSet);
  const [chapter, setChapter] = useState<ChapterId | 'all'>(initialChapter);
  const [status, setStatus] = useState<PracticeStatusFilter>('all');
  const [search, setSearch] = useState('');
  const [hideDuplicates, setHideDuplicates] = useState(false);
  const [shuffleChoices, setShuffleChoices] = useState(false);
  const [studyMode, setStudyMode] = useState(false);
  const [orderSeed, setOrderSeed] = useState(0);
  const [shuffledOrder, setShuffledOrder] = useState<string[] | null>(null);

  const [cursor, setCursor] = useState(0);
  const [sessionSelected, setSessionSelected] = useState<Record<string, number>>({});
  const [expandedExplain, setExpandedExplain] = useState<Record<string, boolean>>({});
  const [sessionKeptIds, setSessionKeptIds] = useState<string[]>([]);

  const dupCount = useMemo(
    () => questions.filter((q) => Boolean(q.duplicateOf)).length,
    [questions],
  );

  const visiblePool = useMemo(
    () =>
      questions.filter((q) => {
        if (hideDuplicates && q.duplicateOf) return false;
        if (examSet !== 'all' && q.quizSetId !== examSet) return false;
        return true;
      }),
    [questions, hideDuplicates, examSet],
  );

  const imageCount = useMemo(() => visiblePool.filter((q) => q.hasImage).length, [visiblePool]);
  const sourceNoteCount = useMemo(
    () => visiblePool.filter((q) => Boolean(q.explanation.sourceNote)).length,
    [visiblePool],
  );

  const flaggedSet = useMemo(() => new Set(store.flagged), [store.flagged]);
  const keptSet = useMemo(() => new Set(sessionKeptIds), [sessionKeptIds]);

  const filtered = useMemo(() => {
    const matched = filterQuestions(questions, {
      examSet,
      chapter,
      status,
      search,
      hideDuplicates,
      progress: store.progress,
      flaggedSet,
    });
    const matchedIds = new Set(matched.map((q) => q.id));

    let combined = matched;
    if (keptSet.size > 0) {
      const baseScope = filterQuestions(questions, {
        examSet,
        chapter,
        status: 'all',
        search,
        hideDuplicates,
        progress: store.progress,
        flaggedSet,
      });
      combined = baseScope.filter((q) => matchedIds.has(q.id) || keptSet.has(q.id));
    }

    if (!shuffledOrder) return combined;
    const rank = new Map(shuffledOrder.map((id, idx) => [id, idx]));
    return [...combined].sort((a, b) => (rank.get(a.id) ?? 9999) - (rank.get(b.id) ?? 9999));
  }, [
    questions,
    examSet,
    chapter,
    status,
    search,
    hideDuplicates,
    store.progress,
    flaggedSet,
    keptSet,
    shuffledOrder,
  ]);

  const safeCursor = filtered.length > 0 ? Math.min(cursor, filtered.length - 1) : 0;
  const currentQ = filtered[safeCursor] ?? null;

  const choiceOrderMap = useMemo(() => {
    // Deterministic per-session shuffle using a simple seeded LCG when shuffleChoices is ON
    const map: Record<string, number[]> = {};
    let seed = (orderSeed + 1) * 1664525 + 1013904223;
    const nextRng = () => {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      return seed / 4294967296;
    };
    for (const q of questions) {
      map[q.id] = buildChoiceOrder(q, shuffleChoices, nextRng);
    }
    return map;
  }, [questions, shuffleChoices, orderSeed]);

  const currentChoiceOrder = useMemo(
    () => (currentQ ? (choiceOrderMap[currentQ.id] ?? [0, 1, 2, 3]) : [0, 1, 2, 3]),
    [currentQ, choiceOrderMap],
  );

  const selectedOrig = currentQ ? (sessionSelected[currentQ.id] ?? null) : null;
  const hasNoValidAnswer = Boolean(currentQ && currentQ.correctAnswers.length === 0);
  const revealResult = Boolean(
    currentQ && (studyMode || selectedOrig !== null || hasNoValidAnswer),
  );
  const showExplain = Boolean(
    currentQ &&
    revealResult &&
    (expandedExplain[currentQ.id] ?? (!hasNoValidAnswer || selectedOrig !== null || studyMode)),
  );

  const pinQuestion = useCallback((qid: string) => {
    setSessionKeptIds((prev) => (prev.includes(qid) ? prev : [...prev, qid]));
  }, []);

  const handleSelectChoice = useCallback(
    (origIdx: number) => {
      if (!currentQ) return;
      if (sessionSelected[currentQ.id] !== undefined) return;
      pinQuestion(currentQ.id);
      setSessionSelected((prev) => ({ ...prev, [currentQ.id]: origIdx }));
      setExpandedExplain((prev) => ({ ...prev, [currentQ.id]: true }));
      if (currentQ.scoreable && currentQ.correctAnswers.length > 0) {
        onRecordAnswer(currentQ.id, origIdx, isAnswerCorrect(currentQ, origIdx));
      }
    },
    [currentQ, sessionSelected, pinQuestion, onRecordAnswer],
  );

  const handleRetryCurrent = useCallback(() => {
    if (!currentQ) return;
    setSessionSelected((prev) => {
      const next = { ...prev };
      delete next[currentQ.id];
      return next;
    });
  }, [currentQ]);

  const handleToggleFlagCurrent = useCallback(() => {
    if (!currentQ) return;
    if (status === 'flagged') {
      pinQuestion(currentQ.id);
    }
    onToggleFlag(currentQ.id);
  }, [currentQ, status, pinQuestion, onToggleFlag]);

  const handleShuffleQuestions = () => {
    const ids = shuffleArray(questions.map((q) => q.id));
    setShuffledOrder(ids);
    setOrderSeed((s) => s + 1);
    setSessionSelected({});
    setSessionKeptIds([]);
    setCursor(0);
  };

  // Keyboard shortcuts
  useEffect(() => {
    if (isLightboxOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (!currentQ) return;

      if (e.key === 'ArrowRight') {
        e.preventDefault();
        setCursor((c) => Math.min(filtered.length - 1, c + 1));
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        setCursor((c) => Math.max(0, c - 1));
      } else if (e.key === 'f' || e.key === 'F') {
        e.preventDefault();
        handleToggleFlagCurrent();
      } else if (e.key === 'e' || e.key === 'E') {
        if (revealResult) {
          e.preventDefault();
          setExpandedExplain((prev) => ({
            ...prev,
            [currentQ.id]: !(prev[currentQ.id] ?? true),
          }));
        }
      } else if (selectedOrig === null && ['1', '2', '3', '4'].includes(e.key)) {
        const displayIdx = Number(e.key) - 1;
        const origIdx = currentChoiceOrder[displayIdx];
        if (origIdx !== undefined) {
          e.preventDefault();
          handleSelectChoice(origIdx);
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    isLightboxOpen,
    currentQ,
    filtered.length,
    revealResult,
    selectedOrig,
    currentChoiceOrder,
    handleSelectChoice,
    handleToggleFlagCurrent,
  ]);

  return (
    <div className="stack" style={{ gap: 16 }}>
      <header className="page-header" style={{ marginBottom: 0 }}>
        <div>
          <h1 className="page-title">Luyện tập theo chương & Ngân hàng câu hỏi</h1>
          <p className="page-desc">
            Chọn phương án để chấm ngay và xem giải thích chi tiết từng bước, hoặc bật chế độ Học
            nhanh để đọc lời giải ngay khi lướt câu hỏi.
          </p>
        </div>
        <div className="row-wrap">
          <button type="button" className="btn btn-sm" onClick={handleShuffleQuestions}>
            <Shuffle size={15} aria-hidden="true" />
            Xáo trộn thứ tự
          </button>
          {shuffledOrder && (
            <button
              type="button"
              className="btn btn-sm"
              onClick={() => {
                setShuffledOrder(null);
                setSessionKeptIds([]);
                setCursor(0);
              }}
            >
              Về thứ tự gốc
            </button>
          )}
        </div>
      </header>

      {/* Filter Toolbar */}
      <section className="card stack" style={{ gap: 12 }} aria-label="Bộ lọc câu hỏi">
        <div className="grid-4">
          <div>
            <label
              htmlFor="filter-exam-set"
              className="text-sm muted"
              style={{ display: 'block', marginBottom: 4 }}
            >
              Bộ đề gốc
            </label>
            <select
              id="filter-exam-set"
              className="select"
              value={examSet}
              onChange={(e) => {
                setExamSet(e.target.value as ExamSetId | 'all');
                setSessionKeptIds([]);
                setCursor(0);
              }}
            >
              <option value="all">Tất cả 3 bộ đề ({questions.length} câu)</option>
              {EXAM_SETS.map((ex) => (
                <option key={ex.id} value={ex.id}>
                  {ex.name} ({ex.count} câu)
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="filter-chapter"
              className="text-sm muted"
              style={{ display: 'block', marginBottom: 4 }}
            >
              Nhóm / Chương
            </label>
            <select
              id="filter-chapter"
              className="select"
              value={chapter}
              onChange={(e) => {
                setChapter(e.target.value as ChapterId | 'all');
                setSessionKeptIds([]);
                setCursor(0);
              }}
            >
              <option value="all">Tất cả 5 nhóm ({visiblePool.length} câu)</option>
              {CHAPTERS.map((ch) => {
                const cnt = visiblePool.filter((q) => q.chapter === ch.id).length;
                return (
                  <option key={ch.id} value={ch.id}>
                    {ch.shortTitle} ({cnt} câu)
                  </option>
                );
              })}
            </select>
          </div>

          <div>
            <label
              htmlFor="filter-status"
              className="text-sm muted"
              style={{ display: 'block', marginBottom: 4 }}
            >
              Trạng thái luyện tập
            </label>
            <select
              id="filter-status"
              className="select"
              value={status}
              onChange={(e) => {
                setStatus(e.target.value as PracticeStatusFilter);
                setSessionKeptIds([]);
                setCursor(0);
              }}
            >
              <option value="all">Tất cả</option>
              <option value="unanswered">Chưa làm</option>
              <option value="wrong">Cần ôn lại (làm sai)</option>
              <option value="correct">Đã làm đúng gần nhất</option>
              <option value="flagged">Đã đánh dấu</option>
              <option value="has-image">Câu có hình lược đồ ERD ({imageCount})</option>
              <option value="source-note">Câu có lưu ý nguồn đề ({sourceNoteCount})</option>
            </select>
          </div>

          <div>
            <label
              htmlFor="filter-search"
              className="text-sm muted"
              style={{ display: 'block', marginBottom: 4 }}
            >
              Tìm nhanh từ khóa / số câu (#42, BCNF...)
            </label>
            <div style={{ position: 'relative' }}>
              <MagnifyingGlass
                size={15}
                style={{
                  position: 'absolute',
                  left: 10,
                  top: '50%',
                  transform: 'translateY(-50%)',
                  color: 'var(--fg-soft)',
                }}
                aria-hidden="true"
              />
              <input
                id="filter-search"
                className="input"
                style={{ paddingLeft: 32 }}
                value={search}
                placeholder="Ví dụ: weak entity, BCNF, bao đóng..."
                onChange={(e) => {
                  setSearch(e.target.value);
                  setSessionKeptIds([]);
                  setCursor(0);
                }}
              />
            </div>
          </div>
        </div>

        <div className="row-wrap" style={{ gap: 16 }}>
          <label className="row text-sm" style={{ gap: 6, cursor: 'pointer' }}>
            <input
              type="checkbox"
              checked={hideDuplicates}
              onChange={(e) => {
                setHideDuplicates(e.target.checked);
                setSessionKeptIds([]);
                setCursor(0);
              }}
            />
            <span>
              Ẩn {dupCount} câu trùng lặp trong ngân hàng gốc (còn {questions.length - dupCount} câu
              duy nhất)
            </span>
          </label>

          <label className="row text-sm" style={{ gap: 6, cursor: 'pointer' }}>
            <input
              type="checkbox"
              checked={shuffleChoices}
              onChange={(e) => setShuffleChoices(e.target.checked)}
            />
            <span>Đảo thứ tự đáp án A/B/C/D</span>
          </label>

          <label className="row text-sm" style={{ gap: 6, cursor: 'pointer' }}>
            <input
              type="checkbox"
              checked={studyMode}
              onChange={(e) => setStudyMode(e.target.checked)}
            />
            <span>Chế độ Học nhanh (hiện sẵn đáp án & giải thích)</span>
          </label>
        </div>
      </section>

      {filtered.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: '36px 20px' }}>
          <strong>Không tìm thấy câu hỏi nào khớp bộ lọc hiện tại.</strong>
          <div className="text-sm muted" style={{ marginTop: 6 }}>
            Hãy thử xóa từ khóa tìm kiếm hoặc chuyển trạng thái về &quot;Tất cả&quot;.
          </div>
          <button
            type="button"
            className="btn btn-sm"
            style={{ marginTop: 14 }}
            onClick={() => {
              setExamSet('all');
              setChapter('all');
              setStatus('all');
              setSearch('');
              setSessionKeptIds([]);
            }}
          >
            Đặt lại bộ lọc
          </button>
        </div>
      ) : (
        <div className="practice-layout">
          <div className="stack">
            {currentQ && (
              <QuestionCard
                key={currentQ.id}
                question={currentQ}
                displayNumber={safeCursor + 1}
                totalCount={filtered.length}
                choiceOrder={currentChoiceOrder}
                selectedOrigIndex={selectedOrig}
                revealResult={revealResult}
                showExplanation={showExplain}
                isFlagged={flaggedSet.has(currentQ.id)}
                progress={store.progress[currentQ.id]}
                lockChoices={selectedOrig !== null}
                onSelectChoice={handleSelectChoice}
                onRetry={handleRetryCurrent}
                onToggleExplanation={() =>
                  setExpandedExplain((prev) => ({
                    ...prev,
                    [currentQ.id]: !(prev[currentQ.id] ?? true),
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
                {safeCursor + 1} / {filtered.length}
              </span>
              <button
                type="button"
                className="btn btn-primary"
                disabled={safeCursor >= filtered.length - 1}
                onClick={() => setCursor((c) => Math.min(filtered.length - 1, c + 1))}
              >
                Câu tiếp
                <ArrowRight size={16} aria-hidden="true" />
              </button>
            </div>
          </div>

          {/* Right Question Map */}
          <aside
            className="card stack"
            style={{ gap: 10 }}
            aria-label="Danh sách chuyển nhanh câu hỏi"
          >
            <div className="row-between">
              <strong style={{ fontSize: 14 }}>Mục lục ({filtered.length} câu)</strong>
              <span className="text-sm muted">
                {filtered.filter((q) => store.progress[q.id]?.lastCorrect === true).length} đúng
              </span>
            </div>
            <div className="q-grid" style={{ maxHeight: 460, overflowY: 'auto', paddingRight: 2 }}>
              {filtered.map((q, idx) => {
                const prog = store.progress[q.id];
                const isCurrent = idx === safeCursor;
                const stateCls =
                  prog?.lastCorrect === true
                    ? 'correct'
                    : prog?.lastCorrect === false
                      ? 'wrong'
                      : '';
                const flagCls = flaggedSet.has(q.id) ? 'flagged' : '';
                return (
                  <button
                    key={q.id}
                    type="button"
                    className={`q-dot ${stateCls} ${isCurrent ? 'current' : ''} ${flagCls}`}
                    onClick={() => setCursor(idx)}
                    aria-label={`Chuyển tới câu ${idx + 1}`}
                  >
                    {idx + 1}
                  </button>
                );
              })}
            </div>
            <div className="row-wrap text-sm muted" style={{ fontSize: 12 }}>
              <span className="chip chip-success">Đúng</span>
              <span className="chip chip-danger">Sai</span>
              <span className="chip chip-warning">Chấm vàng: Đánh dấu</span>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}
