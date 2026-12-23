import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowCounterClockwise,
  ArrowLeft,
  ArrowRight,
  CheckCircle,
  Clock,
  Exam,
  PaperPlaneRight,
} from '@phosphor-icons/react';
import { QuestionCard } from '../components/QuestionCard';
import {
  CHAPTER_BY_ID,
  CHAPTERS,
  PTIT_EXAM_MINUTES,
  PTIT_EXAM_TOTAL_QUESTIONS,
} from '../data/chapters';
import {
  buildChoiceOrder,
  formatDuration,
  generatePtitMockExam,
  gradeExam,
  isAnswerCorrect,
} from '../lib/quizEngine';
import type { ExamAttempt, FdLabPreset, StudyQuestion, StudyStore } from '../types/study';

interface MockExamPageProps {
  questions: StudyQuestion[];
  store: StudyStore;
  isLightboxOpen?: boolean;
  onSaveAttempt: (attempt: ExamAttempt, correctMap: Record<string, boolean>) => void;
  onToggleFlag: (qid: string) => void;
  onZoomImage: (src: string, alt: string) => void;
  onOpenFdLab: (preset: FdLabPreset) => void;
}

type ExamPhase = 'intro' | 'running' | 'submitted';

export function MockExamPage({
  questions,
  store,
  isLightboxOpen = false,
  onSaveAttempt,
  onToggleFlag,
  onZoomImage,
  onOpenFdLab,
}: MockExamPageProps) {
  const [phase, setPhase] = useState<ExamPhase>('intro');
  const [shuffleChoices, setShuffleChoices] = useState(true);
  const [examQuestions, setExamQuestions] = useState<StudyQuestion[]>([]);
  const [choiceOrders, setChoiceOrders] = useState<Record<string, number[]>>({});
  const [answers, setAnswers] = useState<Record<string, number | null>>({});
  const [cursor, setCursor] = useState(0);
  const [startedAt, setStartedAt] = useState(0);
  const [secondsLeft, setSecondsLeft] = useState(PTIT_EXAM_MINUTES * 60);
  const [lastAttempt, setLastAttempt] = useState<ExamAttempt | null>(null);
  const [reviewWrongOnly, setReviewWrongOnly] = useState(false);
  const [confirmSubmit, setConfirmSubmit] = useState(false);
  const [expandedExplain, setExpandedExplain] = useState<Record<string, boolean>>({});

  const flaggedSet = useMemo(() => new Set(store.flagged), [store.flagged]);

  const startNewExam = () => {
    const picked = generatePtitMockExam(questions);
    const orders: Record<string, number[]> = {};
    const initialAns: Record<string, number | null> = {};
    for (const q of picked) {
      orders[q.id] = buildChoiceOrder(q, shuffleChoices);
      initialAns[q.id] = null;
    }
    setExamQuestions(picked);
    setChoiceOrders(orders);
    setAnswers(initialAns);
    setCursor(0);
    setStartedAt(Date.now());
    setSecondsLeft(PTIT_EXAM_MINUTES * 60);
    setLastAttempt(null);
    setConfirmSubmit(false);
    setReviewWrongOnly(false);
    setExpandedExplain({});
    setPhase('running');
  };

  const finalizeExam = useCallback(() => {
    if (phase !== 'running') return;
    const finishedAt = Date.now();
    const durationSeconds = Math.min(
      PTIT_EXAM_MINUTES * 60,
      Math.max(1, Math.round((finishedAt - startedAt) / 1000)),
    );
    const graded = gradeExam(examQuestions, answers);
    const attempt: ExamAttempt = {
      id: `exam-${finishedAt}`,
      startedAt,
      finishedAt,
      durationSeconds,
      timeLimitSeconds: PTIT_EXAM_MINUTES * 60,
      questionIds: examQuestions.map((q) => q.id),
      answers: { ...answers },
      correctCount: graded.correctCount,
      totalCount: graded.totalCount,
      score10: graded.score10,
      score70Pct: graded.score70Pct,
      breakdown: graded.breakdown,
    };
    const correctMap: Record<string, boolean> = {};
    for (const q of examQuestions) {
      correctMap[q.id] = isAnswerCorrect(q, answers[q.id]);
    }
    onSaveAttempt(attempt, correctMap);
    setLastAttempt(attempt);
    setConfirmSubmit(false);
    setCursor(0);
    setPhase('submitted');
  }, [phase, startedAt, examQuestions, answers, onSaveAttempt]);

  const finalizeRef = useRef(finalizeExam);
  useEffect(() => {
    finalizeRef.current = finalizeExam;
  }, [finalizeExam]);

  // Deadline-based countdown timer (resilient to background-tab setInterval throttling)
  useEffect(() => {
    if (phase !== 'running' || startedAt <= 0) return;
    const deadlineMs = startedAt + PTIT_EXAM_MINUTES * 60 * 1000;
    let submitted = false;
    const syncRemaining = () => {
      const rem = Math.max(0, Math.ceil((deadlineMs - Date.now()) / 1000));
      setSecondsLeft(rem);
      if (rem === 0 && !submitted) {
        submitted = true;
        finalizeRef.current();
      }
    };
    const timer = window.setInterval(syncRemaining, 500);
    const onVisibility = () => {
      if (!document.hidden) syncRemaining();
    };
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [phase, startedAt]);

  const answeredCount = useMemo(
    () => examQuestions.filter((q) => answers[q.id] !== null && answers[q.id] !== undefined).length,
    [examQuestions, answers],
  );

  // Keyboard navigation during running/submitted
  const displayedList = useMemo(() => {
    if (phase !== 'submitted' || !reviewWrongOnly) return examQuestions;
    return examQuestions.filter((q) => !isAnswerCorrect(q, answers[q.id]));
  }, [phase, reviewWrongOnly, examQuestions, answers]);

  const safeCursor = displayedList.length > 0 ? Math.min(cursor, displayedList.length - 1) : 0;
  const activeQ = displayedList[safeCursor] ?? null;

  useEffect(() => {
    if (phase === 'intro' || isLightboxOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (!activeQ) return;

      if (e.key === 'ArrowRight') {
        e.preventDefault();
        setCursor((c) => Math.min(displayedList.length - 1, c + 1));
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        setCursor((c) => Math.max(0, c - 1));
      } else if (e.key === 'f' || e.key === 'F') {
        e.preventDefault();
        onToggleFlag(activeQ.id);
      } else if (phase === 'running' && ['1', '2', '3', '4'].includes(e.key)) {
        const displayIdx = Number(e.key) - 1;
        const origIdx = (choiceOrders[activeQ.id] ?? [0, 1, 2, 3])[displayIdx];
        if (origIdx !== undefined) {
          e.preventDefault();
          setAnswers((prev) => ({ ...prev, [activeQ.id]: origIdx }));
        }
      } else if (phase === 'submitted' && (e.key === 'e' || e.key === 'E')) {
        e.preventDefault();
        setExpandedExplain((prev) => ({
          ...prev,
          [activeQ.id]: !(prev[activeQ.id] ?? true),
        }));
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [phase, isLightboxOpen, activeQ, displayedList.length, choiceOrders, onToggleFlag]);

  if (phase === 'intro') {
    return (
      <div className="stack" style={{ gap: 18 }}>
        <header className="page-header" style={{ marginBottom: 0 }}>
          <div>
            <h1 className="page-title">Thi thử chuẩn cấu trúc PTIT (INT1313)</h1>
            <p className="page-desc">
              Mô phỏng phần thi lý thuyết trắc nghiệm: {PTIT_EXAM_TOTAL_QUESTIONS} câu trong{' '}
              {PTIT_EXAM_MINUTES} phút theo đúng tỷ lệ 5-10-5-5-5, tự động bốc câu tính điểm không
              trùng lặp từ bộ N1 2026, N1 phần 2 và Đại số quan hệ onthiptit.com (tự loại 12 câu lỗi
              nguồn/không tính điểm).
            </p>
          </div>
        </header>

        <div className="card stack" style={{ gap: 16 }}>
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Nhóm kiến thức</th>
                  <th>Số câu trong đề</th>
                  <th>Ngân hàng duy nhất</th>
                </tr>
              </thead>
              <tbody>
                {CHAPTERS.map((ch) => {
                  const uniquePool = questions.filter(
                    (q) =>
                      q.chapter === ch.id &&
                      !q.duplicateOf &&
                      q.scoreable &&
                      q.correctAnswers.length > 0,
                  ).length;
                  return (
                    <tr key={ch.id}>
                      <td>
                        <strong>{ch.shortTitle}</strong>
                        <div className="text-sm muted">{ch.title}</div>
                      </td>
                      <td className="mono" style={{ fontWeight: 700 }}>
                        {ch.examCount} câu
                      </td>
                      <td className="mono">{uniquePool} câu tính điểm</td>
                    </tr>
                  );
                })}
                <tr>
                  <td>
                    <strong>Tổng phần trắc nghiệm (70% điểm học phần)</strong>
                  </td>
                  <td className="mono" style={{ fontWeight: 700 }}>
                    {PTIT_EXAM_TOTAL_QUESTIONS} câu / {PTIT_EXAM_MINUTES} phút
                  </td>
                  <td className="mono">
                    {
                      questions.filter(
                        (q) => !q.duplicateOf && q.scoreable && q.correctAnswers.length > 0,
                      ).length
                    }{' '}
                    câu tính điểm
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          <label className="row text-sm" style={{ gap: 8, cursor: 'pointer' }}>
            <input
              type="checkbox"
              checked={shuffleChoices}
              onChange={(e) => setShuffleChoices(e.target.checked)}
            />
            <span>
              Đảo thứ tự phương án A/B/C/D (tự động giữ nguyên các câu có phương án tham chiếu số
              thứ tự)
            </span>
          </label>

          <div className="row-wrap">
            <button type="button" className="btn btn-primary" onClick={startNewExam}>
              <Exam size={18} weight="bold" aria-hidden="true" />
              Bắt đầu làm đề 30 câu ({PTIT_EXAM_MINUTES} phút)
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (phase === 'running') {
    const timerDanger = secondsLeft <= 60;
    const timerWarn = secondsLeft > 60 && secondsLeft <= 300;
    const unanswered = examQuestions.length - answeredCount;

    return (
      <div className="stack" style={{ gap: 16 }}>
        <div className="card row-between" style={{ flexWrap: 'wrap', padding: '12px 18px' }}>
          <div className="row-wrap">
            <strong>Thi thử CSDL PTIT</strong>
            <span className="chip mono">
              Đã chọn: {answeredCount}/{examQuestions.length}
            </span>
          </div>
          <div className="row-wrap">
            <span
              className={`chip mono ${timerDanger ? 'chip-danger' : timerWarn ? 'chip-warning' : 'chip-accent'}`}
              style={{ fontSize: 14, fontWeight: 700, padding: '5px 12px' }}
              aria-live="off"
            >
              <Clock size={16} weight="bold" aria-hidden="true" />
              {formatDuration(secondsLeft)}
            </span>

            {!confirmSubmit ? (
              <button
                type="button"
                className="btn btn-primary btn-sm"
                onClick={() => setConfirmSubmit(true)}
              >
                <PaperPlaneRight size={15} weight="bold" aria-hidden="true" />
                Nộp bài
              </button>
            ) : (
              <div className="row" style={{ gap: 6 }}>
                <span className="text-sm" style={{ fontWeight: 600 }}>
                  {unanswered > 0 ? `Còn ${unanswered} câu chưa chọn. Nộp?` : 'Xác nhận nộp bài?'}
                </span>
                <button type="button" className="btn btn-primary btn-sm" onClick={finalizeExam}>
                  Nộp ngay
                </button>
                <button
                  type="button"
                  className="btn btn-sm"
                  onClick={() => setConfirmSubmit(false)}
                >
                  Làm tiếp
                </button>
              </div>
            )}
          </div>
        </div>

        <div className="practice-layout">
          <div className="stack">
            {activeQ && (
              <QuestionCard
                key={activeQ.id}
                question={activeQ}
                displayNumber={safeCursor + 1}
                totalCount={examQuestions.length}
                choiceOrder={choiceOrders[activeQ.id] ?? [0, 1, 2, 3]}
                selectedOrigIndex={answers[activeQ.id] ?? null}
                revealResult={false}
                showExplanation={false}
                isFlagged={flaggedSet.has(activeQ.id)}
                onSelectChoice={(origIdx) =>
                  setAnswers((prev) => ({ ...prev, [activeQ.id]: origIdx }))
                }
                onToggleExplanation={() => {}}
                onToggleFlag={() => onToggleFlag(activeQ.id)}
                onZoomImage={onZoomImage}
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
                Câu {safeCursor + 1} / {examQuestions.length}
              </span>
              <button
                type="button"
                className="btn btn-primary"
                disabled={safeCursor >= examQuestions.length - 1}
                onClick={() => setCursor((c) => Math.min(examQuestions.length - 1, c + 1))}
              >
                Câu tiếp
                <ArrowRight size={16} aria-hidden="true" />
              </button>
            </div>
          </div>

          <aside className="card stack" style={{ gap: 12 }} aria-label="Bảng câu hỏi đề thi">
            <strong style={{ fontSize: 14 }}>Bảng 30 câu theo 5 nhóm</strong>
            {CHAPTERS.map((ch) => {
              const items = examQuestions
                .map((q, idx) => ({ q, idx }))
                .filter(({ q }) => q.chapter === ch.id);
              return (
                <div key={ch.id}>
                  <div className="text-sm muted" style={{ fontSize: 12, marginBottom: 4 }}>
                    {ch.shortTitle}
                  </div>
                  <div className="q-grid">
                    {items.map(({ q, idx }) => {
                      const hasAns = answers[q.id] !== null && answers[q.id] !== undefined;
                      const isCur = idx === safeCursor;
                      return (
                        <button
                          key={q.id}
                          type="button"
                          className={`q-dot ${hasAns ? 'answered' : ''} ${isCur ? 'current' : ''} ${flaggedSet.has(q.id) ? 'flagged' : ''}`}
                          onClick={() => setCursor(idx)}
                        >
                          {idx + 1}
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </aside>
        </div>
      </div>
    );
  }

  // Submitted Phase: Full Result + Review with Explanations
  return (
    <div className="stack" style={{ gap: 18 }}>
      <header className="page-header" style={{ marginBottom: 0 }}>
        <div>
          <h1 className="page-title">Kết quả bài thi thử PTIT</h1>
          <p className="page-desc">
            Xem điểm quy đổi theo tỷ trọng 70% lý thuyết và đối chiếu giải thích chi tiết cho từng
            câu.
          </p>
        </div>
        <button type="button" className="btn btn-primary" onClick={startNewExam}>
          <ArrowCounterClockwise size={16} weight="bold" aria-hidden="true" />
          Làm đề mới (30 câu)
        </button>
      </header>

      {lastAttempt && (
        <>
          <section className="grid-4">
            <div className="stat-card">
              <div className="stat-label">Số câu đúng</div>
              <div className="stat-value" style={{ color: 'var(--success)' }}>
                {lastAttempt.correctCount}/{lastAttempt.totalCount}
              </div>
              <div className="stat-sub">
                {Math.round((lastAttempt.correctCount / lastAttempt.totalCount) * 100)}% chính xác
              </div>
            </div>
            <div className="stat-card">
              <div className="stat-label">Điểm thang 10</div>
              <div className="stat-value">{lastAttempt.score10.toFixed(2)}</div>
              <div className="stat-sub">Phần trắc nghiệm lý thuyết</div>
            </div>
            <div className="stat-card">
              <div className="stat-label">Quy đổi 70% lý thuyết</div>
              <div className="stat-value" style={{ color: 'var(--accent)' }}>
                {lastAttempt.score70Pct.toFixed(2)}
              </div>
              <div className="stat-sub">Trên thang 7.00 (cộng SQL tối đa 3.00)</div>
            </div>
            <div className="stat-card">
              <div className="stat-label">Thời gian làm bài</div>
              <div className="stat-value">{formatDuration(lastAttempt.durationSeconds)}</div>
              <div className="stat-sub">Giới hạn {PTIT_EXAM_MINUTES}:00</div>
            </div>
          </section>

          <section className="card stack">
            <strong style={{ fontSize: 15 }}>Phân tích kết quả theo 5 nhóm đề thi</strong>
            <div className="table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Nhóm</th>
                    <th>Đúng / Tổng</th>
                    <th>Tỷ lệ</th>
                    <th>Đánh giá</th>
                  </tr>
                </thead>
                <tbody>
                  {lastAttempt.breakdown.map((b) => {
                    const meta = CHAPTER_BY_ID[b.chapter];
                    const pct = Math.round((b.correct / Math.max(1, b.total)) * 100);
                    return (
                      <tr key={b.chapter}>
                        <td>{meta.shortTitle}</td>
                        <td className="mono" style={{ fontWeight: 700 }}>
                          {b.correct}/{b.total}
                        </td>
                        <td className="mono">{pct}%</td>
                        <td>
                          {pct >= 80 ? (
                            <span className="chip chip-success">
                              <CheckCircle size={13} weight="fill" aria-hidden="true" />
                              Vững
                            </span>
                          ) : pct >= 60 ? (
                            <span className="chip chip-warning">Cần ôn thêm</span>
                          ) : (
                            <span className="chip chip-danger">Yếu - ưu tiên ôn lại</span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </section>
        </>
      )}

      {/* Review Controls & Card */}
      <div className="row-between" style={{ flexWrap: 'wrap' }}>
        <div className="row-wrap">
          <button
            type="button"
            className={`btn btn-sm ${!reviewWrongOnly ? 'btn-accent' : ''}`}
            onClick={() => {
              setReviewWrongOnly(false);
              setCursor(0);
            }}
          >
            Xem cả {examQuestions.length} câu
          </button>
          <button
            type="button"
            className={`btn btn-sm ${reviewWrongOnly ? 'btn-accent' : ''}`}
            onClick={() => {
              setReviewWrongOnly(true);
              setCursor(0);
            }}
          >
            Chỉ câu sai / bỏ trống (
            {examQuestions.filter((q) => !isAnswerCorrect(q, answers[q.id])).length})
          </button>
        </div>
      </div>

      {displayedList.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: 28 }}>
          <strong>
            Chúc mừng! Bạn đã làm đúng toàn bộ {examQuestions.length}/{examQuestions.length} câu.
          </strong>
        </div>
      ) : (
        <div className="practice-layout">
          <div className="stack">
            {activeQ && (
              <QuestionCard
                key={activeQ.id}
                question={activeQ}
                displayNumber={safeCursor + 1}
                totalCount={displayedList.length}
                choiceOrder={choiceOrders[activeQ.id] ?? [0, 1, 2, 3]}
                selectedOrigIndex={answers[activeQ.id] ?? null}
                revealResult
                showExplanation={expandedExplain[activeQ.id] ?? true}
                isFlagged={flaggedSet.has(activeQ.id)}
                lockChoices
                onSelectChoice={() => {}}
                onToggleExplanation={() =>
                  setExpandedExplain((prev) => ({
                    ...prev,
                    [activeQ.id]: !(prev[activeQ.id] ?? true),
                  }))
                }
                onToggleFlag={() => onToggleFlag(activeQ.id)}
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
                {safeCursor + 1} / {displayedList.length}
              </span>
              <button
                type="button"
                className="btn btn-primary"
                disabled={safeCursor >= displayedList.length - 1}
                onClick={() => setCursor((c) => Math.min(displayedList.length - 1, c + 1))}
              >
                Câu tiếp
                <ArrowRight size={16} aria-hidden="true" />
              </button>
            </div>
          </div>

          <aside className="card stack" style={{ gap: 10 }}>
            <strong style={{ fontSize: 14 }}>Chuyển nhanh khi xem lại</strong>
            <div className="q-grid">
              {displayedList.map((q, idx) => {
                const ok = isAnswerCorrect(q, answers[q.id]);
                return (
                  <button
                    key={q.id}
                    type="button"
                    className={`q-dot ${ok ? 'correct' : 'wrong'} ${idx === safeCursor ? 'current' : ''} ${flaggedSet.has(q.id) ? 'flagged' : ''}`}
                    onClick={() => setCursor(idx)}
                  >
                    {idx + 1}
                  </button>
                );
              })}
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}
