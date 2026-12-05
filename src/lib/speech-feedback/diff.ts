import { IMPROVE_MAX_RELATIVE_DISTANCE, IMPROVE_WORD_SCORE, type WordFeedback } from '@/domain';

import { relativeDistance } from './levenshtein';
import { dropCurrencyBetweenNumbers, normalizeWords, tokenizeWords } from './normalize';

type WordStatus = WordFeedback['status'];

type TargetWord = {
  word: string;
  /** Index of the displayed target token this normalized word comes from. */
  owner: number;
};

const GAP_COST = 1;

/** Substitution cost, or null when the two words are too far apart to be paired. */
function substitutionCost(target: string, spoken: string): number | null {
  if (target === spoken) {
    return 0;
  }
  const distance = relativeDistance(target, spoken);
  return distance <= IMPROVE_MAX_RELATIVE_DISTANCE ? distance : null;
}

/**
 * Aligns normalized target words with spoken words (minimum-cost alignment:
 * exact match 0, close word = relative distance, skipped word = 1) and returns
 * the status of each target word. Extra spoken words are not penalized.
 */
function alignStatuses(target: readonly string[], spoken: readonly string[]): WordStatus[] {
  const rows = target.length + 1;
  const cols = spoken.length + 1;
  const cost: number[][] = Array.from({ length: rows }, (_unused, i) =>
    Array.from({ length: cols }, (_unusedCol, j) => (i === 0 ? j : j === 0 ? i : 0) * GAP_COST),
  );

  for (let i = 1; i < rows; i += 1) {
    for (let j = 1; j < cols; j += 1) {
      const sub = substitutionCost(target[i - 1], spoken[j - 1]);
      const diagonal = sub === null ? Number.POSITIVE_INFINITY : cost[i - 1][j - 1] + sub;
      cost[i][j] = Math.min(diagonal, cost[i - 1][j] + GAP_COST, cost[i][j - 1] + GAP_COST);
    }
  }

  const statuses: WordStatus[] = new Array<WordStatus>(target.length).fill('missing');
  let i = target.length;
  let j = spoken.length;
  while (i > 0 && j > 0) {
    const sub = substitutionCost(target[i - 1], spoken[j - 1]);
    if (sub !== null && cost[i][j] === cost[i - 1][j - 1] + sub) {
      statuses[i - 1] = sub === 0 ? 'correct' : 'improve';
      i -= 1;
      j -= 1;
    } else if (cost[i][j] === cost[i - 1][j] + GAP_COST) {
      statuses[i - 1] = 'missing';
      i -= 1;
    } else {
      j -= 1;
    }
  }
  return statuses;
}

function mergeStatuses(statuses: readonly WordStatus[]): WordStatus {
  if (statuses.every((status) => status === 'correct')) {
    return 'correct';
  }
  if (statuses.every((status) => status === 'missing')) {
    return 'missing';
  }
  return 'improve';
}

/**
 * Word-by-word feedback, one entry per displayed token of the target (the
 * token keeps its punctuation so the UI can rebuild the sentence).
 * A token that expands to several words ("I'd", "£3.50") is "improve" when only partly said.
 */
export function wordDiff(transcript: string, target: string): WordFeedback[] {
  const tokens = target.split(/\s+/).filter((token) => token !== '');
  const targetWords = dropCurrencyBetweenNumbers<TargetWord>(
    tokens.flatMap((token, owner) => tokenizeWords(token).map((word) => ({ word, owner }))),
    (item) => item.word,
  );
  const statuses = alignStatuses(
    targetWords.map((item) => item.word),
    normalizeWords(transcript),
  );

  return tokens.map((token, owner) => {
    const own = statuses.filter((_status, index) => targetWords[index].owner === owner);
    // Punctuation-only token, or currency word dropped by normalization: nothing to say.
    return { word: token, status: own.length === 0 ? 'correct' : mergeStatuses(own) };
  });
}

const STATUS_SCORE: Record<WordStatus, number> = {
  correct: 1,
  improve: IMPROVE_WORD_SCORE,
  missing: 0,
};

/** Mean word score (correct 1, improve IMPROVE_WORD_SCORE, missing 0), from 0 to 1. Tokens without words are ignored. */
export function scoreDiff(feedback: readonly WordFeedback[]): number {
  const scored = feedback.filter((item) => normalizeWords(item.word).length > 0);
  if (scored.length === 0) {
    return 0;
  }
  const total = scored.reduce((sum, item) => sum + STATUS_SCORE[item.status], 0);
  return total / scored.length;
}
