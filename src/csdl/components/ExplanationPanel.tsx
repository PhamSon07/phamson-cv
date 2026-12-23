import {
  BookOpenText,
  Calculator,
  CheckCircle,
  Lightbulb,
  WarningCircle,
} from '@phosphor-icons/react';
import type { FdLabPreset, StudyQuestion } from '../types/study';

const LABELS = ['A', 'B', 'C', 'D'] as const;

interface ExplanationPanelProps {
  question: StudyQuestion;
  choiceOrder: number[];
  onOpenFdLab?: (preset: FdLabPreset) => void;
}

export function ExplanationPanel({ question, choiceOrder, onOpenFdLab }: ExplanationPanelProps) {
  const { explanation } = question;
  const correctDisplayLabels = choiceOrder
    .map((origIdx, displayIdx) =>
      question.correctAnswers.includes(origIdx) ? LABELS[displayIdx] : null,
    )
    .filter((lbl): lbl is (typeof LABELS)[number] => lbl !== null);

  return (
    <section className="explanation-box" aria-label="Giải thích chi tiết">
      <div className="exp-header">
        <div className="exp-title">
          <BookOpenText size={18} weight="bold" aria-hidden="true" />
          <span>Giải thích chi tiết</span>
          {correctDisplayLabels.length > 0 ? (
            <span className={`chip ${question.approx ? 'chip-warning' : 'chip-success'}`}>
              <CheckCircle size={14} weight="fill" aria-hidden="true" />
              {question.approx
                ? `Gần đúng nhất: ${correctDisplayLabels.join(', ')}`
                : `Đáp án đúng: ${correctDisplayLabels.join(', ')}`}
            </span>
          ) : (
            <span className="chip chip-warning">
              <WarningCircle size={14} weight="fill" aria-hidden="true" />
              Chưa có phương án đúng (không tính điểm)
            </span>
          )}
        </div>

        {question.fdLabPreset && onOpenFdLab && (
          <button
            type="button"
            className="btn btn-sm"
            onClick={() => onOpenFdLab(question.fdLabPreset!)}
          >
            <Calculator size={15} aria-hidden="true" />
            Kiểm chứng trên Máy tính PTH
          </button>
        )}
      </div>

      {explanation.sourceNote && (
        <div className="exp-source-note" role="note">
          <div className="row" style={{ gap: 6, marginBottom: 4, fontWeight: 700 }}>
            <WarningCircle size={17} weight="fill" aria-hidden="true" />
            <span>Lưu ý về nguồn ngân hàng đề</span>
          </div>
          <div>{explanation.sourceNote}</div>
        </div>
      )}

      <div className="exp-block">
        <div className="exp-block-label">Kết luận nhanh</div>
        <div style={{ fontWeight: 500 }}>{explanation.summary}</div>
      </div>

      <div className="exp-block">
        <div className="exp-block-label">Nguyên tắc / Công thức áp dụng</div>
        <div className="text-sm">{explanation.rule}</div>
      </div>

      <div className="exp-block">
        <div className="exp-block-label">Các bước phân tích chi tiết</div>
        <ol className="exp-steps">
          {explanation.steps.map((step, i) => (
            <li key={i}>{step}</li>
          ))}
        </ol>
      </div>

      <div className="exp-block">
        <div className="exp-block-label">Phân tích từng phương án</div>
        <div className="exp-option-list">
          {choiceOrder.map((origIdx, displayIdx) => {
            const isCorrect = question.correctAnswers.includes(origIdx);
            return (
              <div key={origIdx} className={`exp-option-row ${isCorrect ? 'is-correct' : ''}`}>
                <span className="exp-option-tag">{LABELS[displayIdx]}</span>
                <div>{explanation.optionAnalysis[origIdx]}</div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="exp-tip">
        <div className="row" style={{ gap: 6, fontWeight: 600, marginBottom: 2 }}>
          <Lightbulb size={16} weight="bold" aria-hidden="true" />
          <span>Mẹo làm nhanh khi thi PTIT</span>
        </div>
        <div>{explanation.examTip}</div>
      </div>
    </section>
  );
}
