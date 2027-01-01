export type ExamQuestionKind = 'MULTIPLE_CHOICE' | 'FILL_BLANK';

export function isExamQuestionKind(value: unknown): value is ExamQuestionKind {
  return value === 'MULTIPLE_CHOICE' || value === 'FILL_BLANK';
}

export function normalizeAnswer(value: string) {
  return value.trim().toLowerCase().replace(/\s+/g, ' ');
}

export function answerMatches(kind: string, chosen: string, correct: unknown) {
  const expected = typeof correct === 'string' ? correct : '';
  if (kind === 'FILL_BLANK') {
    const accepted = expected.split('|').map(normalizeAnswer).filter(Boolean);
    return accepted.includes(normalizeAnswer(chosen));
  }
  return chosen === expected;
}

export function examKindLabel(kind: string) {
  return kind === 'FILL_BLANK' ? 'Completar palabra' : 'Selección múltiple';
}
