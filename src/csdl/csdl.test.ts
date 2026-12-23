import { describe, expect, it } from 'vitest';
import { CHAPTERS } from './data/chapters';
import rawDataset from './data/questions.json';
import { resolveCsdlAssetUrl } from './lib/assetUrl';
import { analyzeSchema, computeClosure, parseAttributesInput, parseFdsInput } from './lib/fdSolver';
import {
  filterQuestions,
  generatePtitMockExam,
  gradeExam,
  isAnswerCorrect,
  parseRichSegments,
} from './lib/quizEngine';
import type { QuestionDataset } from './types/study';

const dataset = rawDataset as unknown as QuestionDataset;

describe('CSDL study box embedded in phamson.cv', () => {
  it('bundles all 285 questions (N1 2026, N1 phan 2 & onthiptit RA) with at least 1 selected answer each', () => {
    expect(dataset.questions).toHaveLength(285);
    expect(dataset.questions.filter((q) => q.quizSetId === 'n1-2026')).toHaveLength(143);
    expect(dataset.questions.filter((q) => q.quizSetId === 'n1-phan-2')).toHaveLength(107);
    expect(dataset.questions.filter((q) => q.quizSetId === 'onthiptit-dsqh')).toHaveLength(35);
    expect(dataset.questions.filter((q) => q.chapter === 'dai-so-quan-he')).toHaveLength(36);
    expect(dataset.questions.every((q) => q.correctAnswers.length >= 1)).toBe(true);
  });

  it('references 75 local ERD PNG paths under /images/n1-2026 and resolves base URLs cleanly', () => {
    const imgs = new Set<string>();
    for (const q of dataset.questions) {
      for (const field of [q.text, ...q.choices]) {
        for (const seg of parseRichSegments(field)) {
          if (seg.type === 'image') {
            expect(seg.src).toMatch(/^\/images\/n1-2026\/[a-z0-9._-]+\.png$/i);
            expect(resolveCsdlAssetUrl(seg.src)).toMatch(/images\/n1-2026\/[a-z0-9._-]+\.png$/i);
            imgs.add(seg.src);
          }
        }
      }
    }
    expect(imgs.size).toBe(75);
  });

  it('generates and grades a 30-question PTIT mock exam cleanly including multi-answer questions', () => {
    const exam = generatePtitMockExam(dataset.questions, () => 0.42);
    expect(exam).toHaveLength(30);
    expect(exam.filter((q) => q.chapter === 'dai-so-quan-he')).toHaveLength(5);
    for (const ch of CHAPTERS) {
      expect(exam.filter((q) => q.chapter === ch.id)).toHaveLength(ch.examCount);
    }
    const allCorrect: Record<string, number | null> = {};
    for (const q of exam) {
      allCorrect[q.id] = q.correctAnswers[q.correctAnswers.length - 1];
    }
    const graded = gradeExam(exam, allCorrect);
    expect(graded.correctCount).toBe(30);
    expect(graded.score10).toBe(10);
    expect(graded.score70Pct).toBe(7);

    expect(isAnswerCorrect({ answer: 1, correctAnswers: [1, 3] }, 3)).toBe(true);
    expect(
      filterQuestions(dataset.questions, {
        examSet: 'n1-2026',
        chapter: 'all',
        status: 'all',
        search: '',
        hideDuplicates: false,
        progress: {},
        flaggedSet: new Set(),
      }),
    ).toHaveLength(143);
  });

  it('cross-validates all 162 FD/NF solver presets cleanly', () => {
    const withPresets = dataset.questions.filter((q) => Boolean(q.fdLabPreset));
    expect(withPresets).toHaveLength(162);
    for (const q of withPresets) {
      const preset = q.fdLabPreset!;
      const { fds, errors } = parseFdsInput(preset.fds.join(', '), preset.attributes);
      expect(errors).toEqual([]);
      const analysis = analyzeSchema(preset.attributes, fds);
      expect(analysis.candidateKeys.length).toBeGreaterThanOrEqual(1);
      if (preset.target) {
        const cl = computeClosure(
          parseAttributesInput(preset.target, preset.attributes),
          fds,
        ).closure;
        const ansAttrs = Array.from(new Set(q.choices[q.answer].match(/[A-Z]/g) ?? [])).sort();
        expect(ansAttrs).toEqual(cl);
      }
    }
  });
});
