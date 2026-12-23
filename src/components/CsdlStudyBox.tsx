import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import {
  ArrowsOutSimple,
  BookOpen,
  Calculator,
  CaretDown,
  CaretUp,
  Database,
  Exam,
  X,
} from '@phosphor-icons/react';
import { loadStore } from '../csdl/lib/storage';
import type { AppRoute, ExamSetId, StudyStore } from '../csdl/types/study';

const LazyCsdlStudyApp = lazy(() => import('../csdl/CsdlStudyApp'));

interface LaunchConfig {
  route: AppRoute;
  examSet: ExamSetId | 'all';
  nonce: number;
}

export function CsdlStudyBox() {
  const [storeSnapshot, setStoreSnapshot] = useState<StudyStore>(() => loadStore());
  const [inlineOpen, setInlineOpen] = useState(false);
  const [modalOpen, setModalOpen] = useState(
    () => typeof window !== 'undefined' && window.location.hash.toLowerCase() === '#csdl',
  );
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [launch, setLaunch] = useState<LaunchConfig>({
    route: 'practice',
    examSet: 'n1-2026',
    nonce: 0,
  });

  const dialogRef = useRef<HTMLDialogElement>(null);

  // Auto-open modal when hash changes to #csdl
  useEffect(() => {
    const syncFromHash = () => {
      if (window.location.hash.toLowerCase() === '#csdl') {
        setInlineOpen(false);
        setModalOpen(true);
      }
    };
    window.addEventListener('hashchange', syncFromHash);
    return () => window.removeEventListener('hashchange', syncFromHash);
  }, []);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (modalOpen && !dialog.open) {
      dialog.showModal();
    } else if (!modalOpen && dialog.open) {
      dialog.close();
    }
  }, [modalOpen]);

  const progressEntries = Object.values(storeSnapshot.progress);
  const attemptedCount = progressEntries.filter((p) => p.attempts > 0).length;
  const needsReviewCount = progressEntries.filter((p) => p.needsReview).length;
  const latestExam = storeSnapshot.examHistory[0];

  function openInModal(route: AppRoute, examSet: ExamSetId | 'all' = 'all') {
    setInlineOpen(false);
    setLaunch((prev) => ({ route, examSet, nonce: prev.nonce + 1 }));
    setModalOpen(true);
  }

  function toggleInline(route: AppRoute = 'practice', examSet: ExamSetId | 'all' = 'n1-2026') {
    if (inlineOpen) {
      setInlineOpen(false);
      return;
    }
    setModalOpen(false);
    setLaunch((prev) => ({ route, examSet, nonce: prev.nonce + 1 }));
    setInlineOpen(true);
  }

  return (
    <>
      {/* Compact Windrow Study Box embedded on phamson.cv */}
      <section id="on-luyen-csdl" className="wr-wrap scroll-mt-10 pt-10">
        <div className="rounded-[14px] border border-[var(--line)] bg-[var(--card)] p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex min-w-0 items-start gap-3">
              <span className="mt-0.5 inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-[10px] bg-[var(--accent)] text-white">
                <Database size={20} weight="duotone" aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-block rounded-[6px] bg-[var(--pill-cool)] px-2.5 py-0.5 text-[12px] font-medium text-[var(--ink)]">
                    Góc ôn thi cá nhân
                  </span>
                  <span className="font-mono-tech text-[12px] text-[var(--ink-2)]">
                    285 câu · 75 lược đồ ERD · Offline
                  </span>
                </div>
                <h2 className="mt-1.5 text-[18px] leading-snug font-semibold tracking-[-0.018em] text-[var(--ink)]">
                  Ôn luyện Trắc nghiệm Cơ sở dữ liệu PTIT (N1 2026, N1 phần 2 &amp; ĐSQH)
                </h2>
                <p className="mt-1 text-[13.5px] text-[var(--ink-2)]">
                  Đã làm{' '}
                  <strong className="font-mono-tech text-[var(--ink)]">{attemptedCount}</strong> câu
                  {needsReviewCount > 0 ? (
                    <>
                      {' '}
                      · Cần ôn lại{' '}
                      <strong className="font-mono-tech text-[#b91c1c]">{needsReviewCount}</strong>
                    </>
                  ) : null}
                  {latestExam ? (
                    <>
                      {' '}
                      · Thi thử gần nhất:{' '}
                      <strong className="font-mono-tech text-[var(--accent-deep)]">
                        {latestExam.score10.toFixed(2)}/10
                      </strong>
                    </>
                  ) : null}{' '}
                  · Lưu tự động trên trình duyệt.
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => openInModal('practice', 'n1-2026')}
                className="wr-btn-outline cursor-pointer !px-3 !py-2 !text-[13px]"
              >
                <BookOpen size={15} weight="duotone" aria-hidden="true" />
                <span>N1 2026 (143)</span>
              </button>
              <button
                type="button"
                onClick={() => openInModal('practice', 'n1-phan-2')}
                className="wr-btn-outline cursor-pointer !px-3 !py-2 !text-[13px]"
              >
                <BookOpen size={15} weight="duotone" aria-hidden="true" />
                <span>N1 phần 2 (107)</span>
              </button>
              <button
                type="button"
                onClick={() => openInModal('practice', 'onthiptit-dsqh')}
                className="wr-btn-outline cursor-pointer !px-3 !py-2 !text-[13px]"
              >
                <BookOpen size={15} weight="duotone" aria-hidden="true" />
                <span>ĐSQH (35)</span>
              </button>
              <button
                type="button"
                onClick={() => openInModal('exam', 'all')}
                className="wr-btn-outline cursor-pointer !px-3 !py-2 !text-[13px]"
              >
                <Exam size={15} weight="duotone" aria-hidden="true" />
                <span>Thi thử 30 câu</span>
              </button>
              <button
                type="button"
                onClick={() => openInModal('fd-lab', 'all')}
                className="wr-btn-outline cursor-pointer !px-3 !py-2 !text-[13px]"
              >
                <Calculator size={15} weight="duotone" aria-hidden="true" />
                <span>Máy tính PTH</span>
              </button>
              <button
                type="button"
                onClick={() => toggleInline()}
                className="wr-btn-outline cursor-pointer !px-3 !py-2 !text-[13px]"
                aria-expanded={inlineOpen}
              >
                {inlineOpen ? (
                  <>
                    <CaretUp size={14} weight="bold" aria-hidden="true" />
                    <span>Thu gọn box</span>
                  </>
                ) : (
                  <>
                    <CaretDown size={14} weight="bold" aria-hidden="true" />
                    <span>Học ngay trong box</span>
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={() => openInModal('dashboard', 'all')}
                className="wr-btn-accent cursor-pointer !px-3.5 !py-2 !text-[13px]"
              >
                <ArrowsOutSimple size={15} weight="bold" aria-hidden="true" />
                <span>Mở khung lớn</span>
              </button>
            </div>
          </div>

          {inlineOpen && (
            <div className="mt-4 overflow-hidden rounded-[12px] border border-[var(--line)] bg-white shadow-sm">
              <div className="flex items-center justify-between gap-2 border-b border-[var(--line)] bg-[var(--card)] px-3.5 py-2 text-[12.5px] text-[var(--ink-2)]">
                <span>Chế độ học gọn trong box · Cuộn bên trong để xem lời giải 5 phần</span>
                <button
                  type="button"
                  onClick={() => openInModal(launch.route, launch.examSet)}
                  className="inline-flex cursor-pointer items-center gap-1 font-medium text-[var(--accent-deep)] hover:underline"
                >
                  <ArrowsOutSimple size={13} weight="bold" aria-hidden="true" />
                  <span>Phóng to toàn khung</span>
                </button>
              </div>
              <div className="h-[640px] max-h-[75dvh] w-full">
                <Suspense
                  fallback={
                    <div className="flex h-full items-center justify-center text-sm text-[var(--ink-2)]">
                      Đang tải bộ 285 câu trắc nghiệm CSDL...
                    </div>
                  }
                >
                  <LazyCsdlStudyApp
                    key={`inline-${launch.nonce}`}
                    initialRoute={launch.route}
                    initialExamSet={launch.examSet}
                    compact
                    onStoreChange={setStoreSnapshot}
                  />
                </Suspense>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Discreet Floating Quick-Launch Pill */}
      {!modalOpen && (
        <button
          type="button"
          onClick={() => openInModal('practice', 'all')}
          className="fixed right-4 bottom-4 z-40 inline-flex cursor-pointer items-center gap-2 rounded-full border border-white/25 bg-[var(--accent-deep)] px-3.5 py-2 text-[13px] font-medium text-white shadow-lg transition-transform hover:-translate-y-0.5 hover:bg-[var(--accent)]"
          title="Mở nhanh hộp ôn luyện CSDL PTIT (hoặc vào #csdl)"
        >
          <Database size={16} weight="duotone" aria-hidden="true" />
          <span>Ôn CSDL</span>
          <span className="font-mono-tech rounded-full bg-white/20 px-1.5 py-0.5 text-[11px]">
            285
          </span>
        </button>
      )}

      {/* Full-Viewport Study Modal */}
      <dialog
        ref={dialogRef}
        className="site-dialog csdl-dialog"
        aria-labelledby="csdl-dialog-title"
        onCancel={(event) => {
          event.preventDefault();
          if (!lightboxOpen) {
            setModalOpen(false);
          }
        }}
        onClick={(event) => {
          if (event.target === dialogRef.current && !lightboxOpen) {
            setModalOpen(false);
          }
        }}
      >
        {modalOpen && (
          <div className="flex h-full flex-col overflow-hidden">
            <div className="flex items-center justify-between gap-3 border-b border-[var(--line)] bg-[var(--card)] px-4 py-2.5">
              <div className="flex min-w-0 items-center gap-2">
                <Database
                  size={18}
                  weight="duotone"
                  className="shrink-0 text-[var(--accent)]"
                  aria-hidden="true"
                />
                <h2
                  id="csdl-dialog-title"
                  className="truncate text-[14.5px] font-semibold text-[var(--ink)]"
                >
                  Ôn luyện Trắc nghiệm CSDL PTIT (N1 2026, N1 phần 2 &amp; ĐSQH)
                </h2>
                <span className="font-mono-tech hidden text-[11.5px] text-[var(--ink-2)] sm:inline">
                  · 285 câu · 75 ảnh ERD
                </span>
              </div>

              <button
                type="button"
                onClick={() => setModalOpen(false)}
                aria-label="Đóng hộp ôn luyện CSDL"
                className="inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-[8px] border border-[var(--line)] bg-white text-[var(--ink)] hover:border-[var(--accent)]"
              >
                <X size={16} weight="bold" aria-hidden="true" />
              </button>
            </div>

            <div className="min-h-0 flex-1">
              <Suspense
                fallback={
                  <div className="flex h-full items-center justify-center text-sm text-[var(--ink-2)]">
                    Đang tải bộ 250 câu trắc nghiệm CSDL...
                  </div>
                }
              >
                <LazyCsdlStudyApp
                  key={`modal-${launch.nonce}`}
                  initialRoute={launch.route}
                  initialExamSet={launch.examSet}
                  onStoreChange={setStoreSnapshot}
                  onLightboxChange={setLightboxOpen}
                />
              </Suspense>
            </div>
          </div>
        )}
      </dialog>
    </>
  );
}
