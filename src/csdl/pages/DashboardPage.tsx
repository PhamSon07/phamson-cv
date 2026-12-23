import { useRef, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  DownloadSimple,
  Exam,
  Trash,
  UploadSimple,
  WarningOctagon,
} from '@phosphor-icons/react';
import {
  CHAPTERS,
  EXAM_SETS,
  PTIT_EXAM_MINUTES,
  PTIT_EXAM_TOTAL_QUESTIONS,
} from '../data/chapters';
import { exportStoreJson, importStoreJson } from '../lib/storage';
import type { AppRoute, ChapterId, ExamSetId, StudyQuestion, StudyStore } from '../types/study';

interface DashboardPageProps {
  questions: StudyQuestion[];
  uniqueCount: number;
  imageCount: number;
  store: StudyStore;
  onNavigate: (route: AppRoute) => void;
  onPracticeChapter: (chapter: ChapterId) => void;
  onPracticeExamSet: (examSet: ExamSetId) => void;
  onImportStore: (next: StudyStore) => void;
  onResetStore: () => void;
}

export function DashboardPage({
  questions,
  uniqueCount,
  imageCount,
  store,
  onNavigate,
  onPracticeChapter,
  onPracticeExamSet,
  onImportStore,
  onResetStore,
}: DashboardPageProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);
  const [importMsg, setImportMsg] = useState<{
    type: 'ok' | 'err';
    text: string;
  } | null>(null);

  const uniqueQuestions = questions.filter((q) => !q.duplicateOf);
  const attemptedUnique = uniqueQuestions.filter((q) => (store.progress[q.id]?.attempts ?? 0) > 0);
  const lastCorrectUnique = uniqueQuestions.filter(
    (q) => store.progress[q.id]?.lastCorrect === true,
  );
  const needsReviewCount = questions.filter((q) => store.progress[q.id]?.needsReview).length;
  const accuracyPct =
    attemptedUnique.length > 0
      ? Math.round((lastCorrectUnique.length / attemptedUnique.length) * 100)
      : 0;
  const latestExam = store.examHistory[0];

  const handleExport = () => {
    const blob = new Blob([exportStoreJson(store)], {
      type: 'application/json;charset=utf-8',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `ptit-csdl-progress-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = importStoreJson(text);
      if (!parsed) {
        setImportMsg({
          type: 'err',
          text: 'Tệp JSON không đúng định dạng tiến độ học của ứng dụng.',
        });
        return;
      }
      onImportStore(parsed);
      setImportMsg({
        type: 'ok',
        text: `Đã khôi phục tiến độ (${Object.keys(parsed.progress).length} câu đã làm, ${parsed.examHistory.length} lượt thi thử).`,
      });
    } catch {
      setImportMsg({ type: 'err', text: 'Không đọc được tệp đã chọn.' });
    }
  };

  return (
    <div className="stack" style={{ gap: 20 }}>
      <header className="page-header" style={{ marginBottom: 0 }}>
        <div>
          <h1 className="page-title">Ôn thi Trắc nghiệm Cơ sở dữ liệu PTIT</h1>
          <p className="page-desc">
            Bộ {questions.length} câu thực hành lý thuyết N1 2026, N1 phần 2 và Đại số quan hệ từ
            onthiptit.com ({uniqueCount} câu duy nhất, {imageCount} ảnh lược đồ ERD lưu cục bộ), bổ
            sung giải thích chi tiết từng bước ({PTIT_EXAM_TOTAL_QUESTIONS} câu thi thử chuẩn
            5-10-5-5-5 / {PTIT_EXAM_MINUTES} phút).
          </p>
        </div>
        <div className="row-wrap">
          <button type="button" className="btn btn-primary" onClick={() => onNavigate('exam')}>
            <Exam size={17} weight="bold" aria-hidden="true" />
            Vào thi thử 30 câu
          </button>
          <button type="button" className="btn" onClick={() => onNavigate('practice')}>
            <BookOpen size={17} aria-hidden="true" />
            Luyện toàn bộ ngân hàng
          </button>
        </div>
      </header>

      {/* Top KPI Cards */}
      <section className="grid-4" aria-label="Thống kê tiến độ">
        <div className="stat-card">
          <div className="stat-label">Đã luyện (không trùng)</div>
          <div className="stat-value">
            {attemptedUnique.length}/{uniqueCount}
          </div>
          <div className="stat-sub">
            {Math.round((attemptedUnique.length / Math.max(1, uniqueCount)) * 100)}% ngân hàng duy
            nhất
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Đúng ở lượt gần nhất</div>
          <div className="stat-value" style={{ color: 'var(--success)' }}>
            {accuracyPct}%
          </div>
          <div className="stat-sub">
            {lastCorrectUnique.length}/{attemptedUnique.length} câu đã làm
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Cần ôn lại / Đánh dấu</div>
          <div
            className="stat-value"
            style={{ color: needsReviewCount > 0 ? 'var(--danger)' : undefined }}
          >
            {needsReviewCount} / {store.flagged.length}
          </div>
          <div className="stat-sub">Đúng 2 lần liên tiếp để xóa khỏi danh sách sai</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Thi thử gần nhất</div>
          <div className="stat-value">{latestExam ? `${latestExam.score10.toFixed(2)}` : '--'}</div>
          <div className="stat-sub">
            {latestExam
              ? `${latestExam.correctCount}/${latestExam.totalCount} câu (quy đổi 70%: ${latestExam.score70Pct.toFixed(2)}/7.0)`
              : 'Chưa có lượt thi thử nào'}
          </div>
        </div>
      </section>

      {needsReviewCount > 0 && (
        <div
          className="card row-between"
          style={{
            borderColor: 'var(--danger-border)',
            background: 'var(--danger-bg)',
            flexWrap: 'wrap',
          }}
        >
          <div className="row">
            <WarningOctagon
              size={20}
              weight="fill"
              style={{ color: 'var(--danger)' }}
              aria-hidden="true"
            />
            <div>
              <strong>Bạn đang có {needsReviewCount} câu từng làm sai cần ôn lại.</strong>
              <div className="text-sm muted">
                Luyện lại cho đến khi trả lời đúng 2 lần liên tiếp để đảm bảo thuộc chắc trước khi
                thi.
              </div>
            </div>
          </div>
          <button
            type="button"
            className="btn btn-primary btn-sm"
            onClick={() => onNavigate('review')}
          >
            Ôn ngay
            <ArrowRight size={14} aria-hidden="true" />
          </button>
        </div>
      )}

      {/* 2 Practice Sets from HTML */}
      <section className="stack" aria-label="Hai bộ đề thực hành gốc">
        <div className="row-between">
          <h2 style={{ margin: 0, fontSize: 17 }}>
            Hai bộ đề thực hành lý thuyết gốc ({questions.length} câu)
          </h2>
          <span className="text-sm muted">Chọn đề để luyện đúng thứ tự gốc từng câu</span>
        </div>
        <div className="grid-2">
          {EXAM_SETS.map((ex) => {
            const setQs = questions.filter((q) => q.quizSetId === ex.id);
            const done = setQs.filter((q) => (store.progress[q.id]?.attempts ?? 0) > 0).length;
            const right = setQs.filter((q) => store.progress[q.id]?.lastCorrect === true).length;
            const pct = Math.round((done / Math.max(1, setQs.length)) * 100);
            return (
              <div key={ex.id} className="card stack" style={{ gap: 8 }}>
                <div className="row-between" style={{ flexWrap: 'wrap' }}>
                  <div className="row-wrap">
                    <span className="chip chip-accent mono">{ex.count} câu</span>
                    <strong style={{ fontSize: 15.5 }}>{ex.name}</strong>
                  </div>
                  <button
                    type="button"
                    className="btn btn-sm"
                    onClick={() => onPracticeExamSet(ex.id)}
                  >
                    Luyện bộ này
                    <ArrowRight size={14} aria-hidden="true" />
                  </button>
                </div>
                <div className="text-sm muted">
                  {ex.title} ({ex.topics})
                </div>
                <div className="row-between text-sm">
                  <span className="muted">
                    Đã làm:{' '}
                    <strong className="mono">
                      {done}/{setQs.length}
                    </strong>{' '}
                    ({pct}%)
                  </span>
                  <span className="muted">
                    Đúng gần nhất:{' '}
                    <strong className="mono" style={{ color: 'var(--success)' }}>
                      {right}/{done}
                    </strong>
                  </span>
                </div>
                <div className="progress-track">
                  <div
                    className={`progress-fill ${pct === 100 ? 'success' : ''}`}
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 5 PTIT Exam Groups */}
      <section className="stack" aria-label="Tiến độ theo 5 nhóm đề thi PTIT">
        <div className="row-between">
          <h2 style={{ margin: 0, fontSize: 17 }}>
            Cấu trúc 5 nhóm đề thi lý thuyết PTIT (30 câu / 40 phút)
          </h2>
          <span className="text-sm muted">Thi SQL chấm tự động: 40 phút / 8 câu (30% còn lại)</span>
        </div>

        <div className="stack" style={{ gap: 10 }}>
          {CHAPTERS.map((ch) => {
            const chAll = questions.filter((q) => q.chapter === ch.id);
            const chUnique = chAll.filter((q) => !q.duplicateOf);
            const chDone = chUnique.filter((q) => (store.progress[q.id]?.attempts ?? 0) > 0).length;
            const chRight = chUnique.filter(
              (q) => store.progress[q.id]?.lastCorrect === true,
            ).length;
            const chWrong = chAll.filter((q) => store.progress[q.id]?.needsReview).length;
            const pct = Math.round((chDone / Math.max(1, chUnique.length)) * 100);

            return (
              <div key={ch.id} className="card">
                <div className="row-between" style={{ flexWrap: 'wrap', marginBottom: 8 }}>
                  <div className="row-wrap">
                    <span className="chip chip-accent mono">{ch.examCount} câu thi</span>
                    <strong style={{ fontSize: 15.5 }}>{ch.shortTitle}</strong>
                    <span className="text-sm muted">
                      ({chUnique.length} câu duy nhất / {chAll.length} tổng)
                    </span>
                  </div>
                  <div className="row-wrap">
                    {chWrong > 0 && <span className="chip chip-danger">{chWrong} câu cần ôn</span>}
                    <button
                      type="button"
                      className="btn btn-sm"
                      onClick={() => onPracticeChapter(ch.id)}
                    >
                      Luyện nhóm này
                      <ArrowRight size={14} aria-hidden="true" />
                    </button>
                  </div>
                </div>
                <p className="text-sm muted" style={{ margin: '0 0 10px' }}>
                  {ch.description}
                </p>
                <div className="row-between text-sm" style={{ marginBottom: 5 }}>
                  <span className="muted">
                    Đã làm:{' '}
                    <strong className="mono">
                      {chDone}/{chUnique.length}
                    </strong>{' '}
                    ({pct}%)
                  </span>
                  <span className="muted">
                    Đúng gần nhất:{' '}
                    <strong className="mono" style={{ color: 'var(--success)' }}>
                      {chRight}/{chDone}
                    </strong>
                  </span>
                </div>
                <div className="progress-track">
                  <div
                    className={`progress-fill ${pct === 100 ? 'success' : ''}`}
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Exam History */}
      {store.examHistory.length > 0 && (
        <section className="card stack">
          <h2 style={{ margin: 0, fontSize: 16 }}>Lịch sử thi thử gần đây</h2>
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Thời điểm</th>
                  <th>Số câu đúng</th>
                  <th>Thang 10</th>
                  <th>Quy đổi 70%</th>
                  <th>Thời gian làm</th>
                </tr>
              </thead>
              <tbody>
                {store.examHistory.slice(0, 8).map((att) => (
                  <tr key={att.id}>
                    <td>{new Date(att.finishedAt).toLocaleString('vi-VN')}</td>
                    <td className="mono">
                      {att.correctCount}/{att.totalCount}
                    </td>
                    <td className="mono" style={{ fontWeight: 700 }}>
                      {att.score10.toFixed(2)}
                    </td>
                    <td className="mono">{att.score70Pct.toFixed(2)} / 7.00</td>
                    <td className="mono">
                      {Math.floor(att.durationSeconds / 60)}p {att.durationSeconds % 60}s
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* Backup & Reset */}
      <section className="card stack">
        <div className="row-between" style={{ flexWrap: 'wrap' }}>
          <div>
            <strong style={{ fontSize: 14.5 }}>Sao lưu và quản lý dữ liệu học cục bộ</strong>
            <div className="text-sm muted">
              Toàn bộ tiến độ lưu trong trình duyệt (localStorage), không cần mạng hay tài khoản.
            </div>
          </div>
          <div className="row-wrap">
            <button type="button" className="btn btn-sm" onClick={handleExport}>
              <DownloadSimple size={15} aria-hidden="true" />
              Xuất JSON
            </button>
            <button
              type="button"
              className="btn btn-sm"
              onClick={() => fileInputRef.current?.click()}
            >
              <UploadSimple size={15} aria-hidden="true" />
              Nhập JSON
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="application/json"
              style={{ display: 'none' }}
              onChange={handleImportFile}
            />
            {!confirmReset ? (
              <button
                type="button"
                className="btn btn-sm btn-danger"
                onClick={() => setConfirmReset(true)}
              >
                <Trash size={15} aria-hidden="true" />
                Đặt lại tiến độ
              </button>
            ) : (
              <div className="row" style={{ gap: 6 }}>
                <button
                  type="button"
                  className="btn btn-sm btn-danger"
                  onClick={() => {
                    onResetStore();
                    setConfirmReset(false);
                    setImportMsg({ type: 'ok', text: 'Đã xóa toàn bộ tiến độ học cục bộ.' });
                  }}
                >
                  Xác nhận xóa hết
                </button>
                <button type="button" className="btn btn-sm" onClick={() => setConfirmReset(false)}>
                  Hủy
                </button>
              </div>
            )}
          </div>
        </div>
        {importMsg && (
          <div
            className="text-sm"
            style={{
              color: importMsg.type === 'ok' ? 'var(--success)' : 'var(--danger)',
              fontWeight: 500,
            }}
          >
            {importMsg.text}
          </div>
        )}
      </section>
    </div>
  );
}
