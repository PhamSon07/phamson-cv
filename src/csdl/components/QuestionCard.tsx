import {
  ArrowCounterClockwise,
  CheckCircle,
  Copy,
  Eye,
  EyeSlash,
  Flag,
  Image as ImageIcon,
  MagnifyingGlassPlus,
  WarningCircle,
  XCircle,
} from '@phosphor-icons/react';
import { CHAPTER_BY_ID, EXAM_SET_BY_ID } from '../data/chapters';
import { resolveCsdlAssetUrl } from '../lib/assetUrl';
import { isAnswerCorrect, parseRichSegments } from '../lib/quizEngine';
import type { FdLabPreset, QuestionProgress, StudyQuestion } from '../types/study';
import { ExplanationPanel } from './ExplanationPanel';
import { RichContent } from './RichContent';

const LABELS = ['A', 'B', 'C', 'D'] as const;

interface QuestionCardProps {
  question: StudyQuestion;
  displayNumber: number;
  totalCount: number;
  choiceOrder: number[];
  selectedOrigIndex: number | null;
  revealResult: boolean;
  showExplanation: boolean;
  isFlagged: boolean;
  progress?: QuestionProgress;
  lockChoices?: boolean;
  onSelectChoice: (origIndex: number) => void;
  onRetry?: () => void;
  onToggleExplanation: () => void;
  onToggleFlag: () => void;
  onZoomImage: (src: string, alt: string) => void;
  onOpenFdLab?: (preset: FdLabPreset) => void;
}

export function QuestionCard({
  question,
  displayNumber,
  totalCount,
  choiceOrder,
  selectedOrigIndex,
  revealResult,
  showExplanation,
  isFlagged,
  progress,
  lockChoices = false,
  onSelectChoice,
  onRetry,
  onToggleExplanation,
  onToggleFlag,
  onZoomImage,
  onOpenFdLab,
}: QuestionCardProps) {
  const chapterMeta = CHAPTER_BY_ID[question.chapter];
  const examMeta = EXAM_SET_BY_ID[question.quizSetId];
  const hasNoValidAnswer = question.correctAnswers.length === 0;
  const isMultiAnswer = question.correctAnswers.length > 1;
  const canShowExplanation = revealResult || hasNoValidAnswer;

  return (
    <article className="question-card">
      <div className="question-meta">
        <span className="chip chip-accent">
          Câu {displayNumber} / {totalCount}
        </span>
        <span className="chip">{chapterMeta.shortTitle}</span>
        <span className="chip mono">
          {examMeta.name} · #{question.examNumber}
        </span>
        {question.hasImage && (
          <span className="chip">
            <ImageIcon size={13} aria-hidden="true" />
            Có lược đồ
          </span>
        )}
        {isMultiAnswer && (
          <span className="chip chip-accent">{question.correctAnswers.length} đáp án đúng</span>
        )}
        {!question.scoreable && (
          <span
            className="chip chip-warning"
            title="Câu có ghi chú lỗi dữ kiện hoặc đáp án gần đúng từ nguồn đề nên không tính điểm thi thử"
          >
            <WarningCircle size={13} aria-hidden="true" />
            {question.approx ? 'Gần đúng · Không tính điểm' : 'Không tính điểm'}
          </span>
        )}
        {question.duplicateOf && (
          <span className="chip" title="Câu có nội dung trùng lặp trong bộ N1 2026 & N1 phần 2">
            <Copy size={13} aria-hidden="true" />
            Bản trùng lặp
          </span>
        )}
        {question.explanation.sourceNote && (
          <span className="chip chip-warning">
            <WarningCircle size={13} aria-hidden="true" />
            Lưu ý nguồn đề
          </span>
        )}

        <div className="question-meta-right">
          {progress && progress.attempts > 0 && (
            <span className="text-sm muted mono">
              Đúng {progress.correctCount}/{progress.attempts}
            </span>
          )}
          <button
            type="button"
            className={`btn btn-sm ${isFlagged ? 'chip-warning' : ''}`}
            onClick={onToggleFlag}
            aria-pressed={isFlagged}
          >
            <Flag size={15} weight={isFlagged ? 'fill' : 'regular'} aria-hidden="true" />
            {isFlagged ? 'Đã đánh dấu' : 'Đánh dấu'}
          </button>
        </div>
      </div>

      <div className="question-text">
        <RichContent text={question.text} onZoomImage={onZoomImage} />
      </div>

      <div className="choices-list" role="radiogroup" aria-label="Các phương án trả lời">
        {choiceOrder.map((origIdx, displayIdx) => {
          const isSelected = selectedOrigIndex === origIdx;
          const isCorrect = isAnswerCorrect(question, origIdx);
          let stateClass = '';
          if (revealResult) {
            if (isCorrect) stateClass = 'correct';
            else if (isSelected && !isCorrect && question.correctAnswers.length > 0)
              stateClass = 'wrong';
          } else if (isSelected) {
            stateClass = 'selected';
          }

          const choiceText = question.choices[origIdx];
          const firstImage = parseRichSegments(choiceText).find((seg) => seg.type === 'image');

          return (
            <div key={origIdx} className="choice-row">
              <button
                type="button"
                role="radio"
                aria-checked={isSelected}
                className={`choice-btn ${stateClass}`}
                disabled={lockChoices}
                onClick={() => onSelectChoice(origIdx)}
              >
                <span className="choice-letter">{LABELS[displayIdx]}</span>
                <span className="choice-body">
                  <RichContent text={choiceText} compact />
                </span>
                {revealResult && isCorrect && (
                  <CheckCircle
                    size={20}
                    weight="fill"
                    style={{ color: 'var(--success)', flexShrink: 0, marginTop: 3 }}
                    aria-label="Đáp án đúng"
                  />
                )}
                {revealResult && isSelected && !isCorrect && question.correctAnswers.length > 0 && (
                  <XCircle
                    size={20}
                    weight="fill"
                    style={{ color: 'var(--danger)', flexShrink: 0, marginTop: 3 }}
                    aria-label="Bạn chọn sai"
                  />
                )}
              </button>

              {firstImage && (
                <button
                  type="button"
                  className="btn btn-sm choice-zoom-btn"
                  aria-label={`Phóng to hình ảnh phương án ${LABELS[displayIdx]}`}
                  title={`Phóng to lược đồ phương án ${LABELS[displayIdx]}`}
                  onClick={() =>
                    onZoomImage(
                      resolveCsdlAssetUrl(firstImage.src),
                      `${firstImage.alt} - Phương án ${LABELS[displayIdx]}`,
                    )
                  }
                >
                  <MagnifyingGlassPlus size={16} aria-hidden="true" />
                  <span className="choice-zoom-label">Phóng to</span>
                </button>
              )}
            </div>
          );
        })}
      </div>

      <div className="row-between" style={{ marginTop: 16, flexWrap: 'wrap' }}>
        <div className="row-wrap text-sm muted">
          <span>Phím tắt:</span>
          {!lockChoices && (
            <>
              <span className="kbd">1-4</span> chọn
            </>
          )}
          <span className="kbd">←</span>
          <span className="kbd">→</span> chuyển câu
          <span className="kbd">F</span> đánh dấu
          {canShowExplanation && (
            <>
              <span className="kbd">E</span> giải thích
            </>
          )}
        </div>

        <div className="row-wrap">
          {onRetry && selectedOrigIndex !== null && (
            <button type="button" className="btn btn-sm" onClick={onRetry}>
              <ArrowCounterClockwise size={15} aria-hidden="true" />
              Làm lại câu này
            </button>
          )}
          {canShowExplanation && (
            <button
              type="button"
              className="btn btn-sm"
              onClick={onToggleExplanation}
              aria-expanded={showExplanation}
            >
              {showExplanation ? (
                <>
                  <EyeSlash size={15} aria-hidden="true" />
                  Ẩn giải thích
                </>
              ) : (
                <>
                  <Eye size={15} aria-hidden="true" />
                  Xem giải thích chi tiết
                </>
              )}
            </button>
          )}
        </div>
      </div>

      {canShowExplanation && showExplanation && (
        <ExplanationPanel question={question} choiceOrder={choiceOrder} onOpenFdLab={onOpenFdLab} />
      )}
    </article>
  );
}
