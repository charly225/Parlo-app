import {
  MAX_SUMMARY_IMPROVEMENTS,
  type ExerciseResult,
  type Improvement,
  type PhrasingImprovement,
  type Session,
  type WordFeedback,
} from '@/domain';

import { normalize } from '../speech-feedback';

/** Rule 9: mean diff score of the attempted exercises (skipped ones excluded). null when none. */
export function computeClarity(results: readonly ExerciseResult[]): number | null {
  const attempted = results.filter((result) => result.status !== 'skipped' && result.attempts > 0);
  if (attempted.length === 0) {
    return null;
  }
  return attempted.reduce((sum, result) => sum + result.score, 0) / attempted.length;
}

/** Strips the punctuation glued to a displayed token ("please?" ⇒ "please"). */
const cleanWord = (token: string): string => token.replace(/^[^\p{L}\p{N}£$€]+|[^\p{L}\p{N}]+$/gu, '');

const STATUS_RANK: Record<Exclude<WordFeedback['status'], 'correct'>, number> = { improve: 0, missing: 1 };

function phrasingCorrections(session: Session): PhrasingImprovement[] {
  if (session.kind !== 'free-speak') {
    return [];
  }
  const seen = new Set<string>();
  const corrections: PhrasingImprovement[] = [];
  for (const exchange of session.exchanges) {
    if (exchange.role === 'user' && exchange.correction !== undefined) {
      const key = normalize(exchange.correction.wrong);
      if (!seen.has(key)) {
        seen.add(key);
        corrections.push(exchange.correction);
      }
    }
  }
  return corrections;
}

/**
 * Lowest-scoring words: words of the lowest-score exercises first, "improve"
 * (badly recognized) before "missing" within an exercise. Deduplicated.
 */
function pronunciationCandidates(session: Session): Improvement[] {
  if (session.kind !== 'lesson') {
    return [];
  }
  const candidates = session.results
    .filter((result) => result.status !== 'skipped')
    .flatMap((result, resultIndex) =>
      result.words.flatMap((feedback, wordIndex) =>
        feedback.status === 'correct'
          ? []
          : [{ word: cleanWord(feedback.word), score: result.score, rank: STATUS_RANK[feedback.status], resultIndex, wordIndex }],
      ),
    )
    .filter((candidate) => candidate.word !== '')
    .sort(
      (a, b) =>
        a.score - b.score || a.rank - b.rank || a.resultIndex - b.resultIndex || a.wordIndex - b.wordIndex,
    );

  const seen = new Set<string>();
  const improvements: Improvement[] = [];
  for (const candidate of candidates) {
    const key = normalize(candidate.word);
    if (!seen.has(key)) {
      seen.add(key);
      improvements.push({ kind: 'pronunciation', word: candidate.word });
    }
  }
  return improvements;
}

/** Rule 14: at most MAX_SUMMARY_IMPROVEMENTS, Maya's phrasing corrections first, then the lowest-scoring words. */
export function selectImprovements(session: Session): Improvement[] {
  return [...phrasingCorrections(session), ...pronunciationCandidates(session)].slice(0, MAX_SUMMARY_IMPROVEMENTS);
}
