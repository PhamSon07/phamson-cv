import { useCallback, useEffect, useMemo, useState } from 'react';
import './csdl-study.css';
import { ImageLightbox } from './components/ImageLightbox';
import { SidebarNav } from './components/SidebarNav';
import rawDataset from './data/questions.json';
import {
  createEmptyStore,
  loadStore,
  loadTheme,
  recordAnswer,
  recordExamAttempt,
  saveStore,
  saveTheme,
  toggleFlag,
} from './lib/storage';
import { CheatsheetPage } from './pages/CheatsheetPage';
import { DashboardPage } from './pages/DashboardPage';
import { FdLabPage } from './pages/FdLabPage';
import { MockExamPage } from './pages/MockExamPage';
import { PracticePage } from './pages/PracticePage';
import { ReviewPage } from './pages/ReviewPage';
import type {
  AppRoute,
  ChapterId,
  ExamAttempt,
  ExamSetId,
  FdLabPreset,
  QuestionDataset,
  StudyStore,
  ThemeMode,
} from './types/study';

const dataset = rawDataset as unknown as QuestionDataset;

export interface CsdlStudyAppProps {
  initialRoute?: AppRoute;
  initialExamSet?: ExamSetId | 'all';
  compact?: boolean;
  onStoreChange?: (store: StudyStore) => void;
  onLightboxChange?: (open: boolean) => void;
}

export function CsdlStudyApp({
  initialRoute = 'practice',
  initialExamSet = 'all',
  compact = false,
  onStoreChange,
  onLightboxChange,
}: CsdlStudyAppProps) {
  const [route, setRoute] = useState<AppRoute>(initialRoute);
  const [practiceChapter, setPracticeChapter] = useState<ChapterId | 'all'>('all');
  const [practiceExamSet, setPracticeExamSet] = useState<ExamSetId | 'all'>(initialExamSet);
  const [fdLabPreset, setFdLabPreset] = useState<FdLabPreset | null>(null);
  const [fdLabKey, setFdLabKey] = useState(0);
  const [store, setStore] = useState<StudyStore>(() => loadStore());
  const [theme, setTheme] = useState<ThemeMode>(() => loadTheme());
  const [lightbox, setLightbox] = useState<{ src: string; alt: string } | null>(null);

  useEffect(() => {
    saveTheme(theme);
  }, [theme]);

  useEffect(() => {
    onLightboxChange?.(Boolean(lightbox));
  }, [lightbox, onLightboxChange]);

  const updateStore = useCallback(
    (updater: (prev: StudyStore) => StudyStore) => {
      setStore((prev) => {
        const next = updater(prev);
        saveStore(next);
        onStoreChange?.(next);
        return next;
      });
    },
    [onStoreChange],
  );

  const handleRecordAnswer = useCallback(
    (qid: string, selectedOrig: number, isCorrect: boolean) => {
      updateStore((prev) => recordAnswer(prev, qid, selectedOrig, isCorrect));
    },
    [updateStore],
  );

  const handleToggleFlag = useCallback(
    (qid: string) => {
      updateStore((prev) => toggleFlag(prev, qid));
    },
    [updateStore],
  );

  const handleSaveExamAttempt = useCallback(
    (attempt: ExamAttempt, correctMap: Record<string, boolean>) => {
      updateStore((prev) => recordExamAttempt(prev, attempt, correctMap));
    },
    [updateStore],
  );

  const handleImportStore = useCallback(
    (next: StudyStore) => {
      saveStore(next);
      setStore(next);
      onStoreChange?.(next);
    },
    [onStoreChange],
  );

  const handleResetStore = useCallback(() => {
    const empty = createEmptyStore();
    saveStore(empty);
    setStore(empty);
    onStoreChange?.(empty);
  }, [onStoreChange]);

  const handlePracticeChapter = useCallback((chapter: ChapterId) => {
    setPracticeExamSet('all');
    setPracticeChapter(chapter);
    setRoute('practice');
  }, []);

  const handlePracticeExamSet = useCallback((examSet: ExamSetId) => {
    setPracticeChapter('all');
    setPracticeExamSet(examSet);
    setRoute('practice');
  }, []);

  const handleOpenFdLab = useCallback((preset: FdLabPreset) => {
    setFdLabPreset(preset);
    setFdLabKey((k) => k + 1);
    setRoute('fd-lab');
  }, []);

  const reviewCount = useMemo(
    () => dataset.questions.filter((q) => store.progress[q.id]?.needsReview).length,
    [store.progress],
  );

  return (
    <div className={`csdl-studio ${compact ? 'csdl-compact' : ''}`} data-csdl-theme={theme}>
      <div className="app-shell">
        <SidebarNav
          route={route}
          onNavigate={(nextRoute) => {
            if (nextRoute === 'practice' && route !== 'practice') {
              setPracticeChapter('all');
              setPracticeExamSet('all');
            }
            setRoute(nextRoute);
          }}
          theme={theme}
          onToggleTheme={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
          reviewCount={reviewCount}
          totalQuestions={dataset.source.totalQuestions}
        />

        <div className="main-content">
          {route === 'dashboard' && (
            <DashboardPage
              questions={dataset.questions}
              uniqueCount={dataset.source.uniqueQuestions}
              imageCount={dataset.source.imageCount}
              store={store}
              onNavigate={setRoute}
              onPracticeChapter={handlePracticeChapter}
              onPracticeExamSet={handlePracticeExamSet}
              onImportStore={handleImportStore}
              onResetStore={handleResetStore}
            />
          )}

          {route === 'practice' && (
            <PracticePage
              key={`${practiceExamSet}-${practiceChapter}`}
              questions={dataset.questions}
              initialChapter={practiceChapter}
              initialExamSet={practiceExamSet}
              store={store}
              isLightboxOpen={Boolean(lightbox)}
              onRecordAnswer={handleRecordAnswer}
              onToggleFlag={handleToggleFlag}
              onZoomImage={(src, alt) => setLightbox({ src, alt })}
              onOpenFdLab={handleOpenFdLab}
            />
          )}

          {route === 'exam' && (
            <MockExamPage
              questions={dataset.questions}
              store={store}
              isLightboxOpen={Boolean(lightbox)}
              onSaveAttempt={handleSaveExamAttempt}
              onToggleFlag={handleToggleFlag}
              onZoomImage={(src, alt) => setLightbox({ src, alt })}
              onOpenFdLab={handleOpenFdLab}
            />
          )}

          {route === 'review' && (
            <ReviewPage
              questions={dataset.questions}
              store={store}
              isLightboxOpen={Boolean(lightbox)}
              onRecordAnswer={handleRecordAnswer}
              onToggleFlag={handleToggleFlag}
              onZoomImage={(src, alt) => setLightbox({ src, alt })}
              onOpenFdLab={handleOpenFdLab}
            />
          )}

          {route === 'fd-lab' && <FdLabPage key={fdLabKey} initialPreset={fdLabPreset} />}

          {route === 'cheatsheet' && <CheatsheetPage onPracticeChapter={handlePracticeChapter} />}
        </div>
      </div>

      {lightbox && (
        <ImageLightbox src={lightbox.src} alt={lightbox.alt} onClose={() => setLightbox(null)} />
      )}
    </div>
  );
}

export default CsdlStudyApp;
