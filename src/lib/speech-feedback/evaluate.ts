import { BLANK_TOKEN, PASS_SCORE_THRESHOLD, type Exercise, type WordFeedback } from '@/domain';

import { scoreDiff, wordDiff } from './diff';

export type ExerciseEvaluation = {
  /** Best score among the accepted sentences, from 0 to 1. */
  score: number;
  /** Feedback against the best-matching sentence. */
  words: WordFeedback[];
  /** The sentence the feedback refers to (target, or the closest accepted answer). */
  matchedText: string;
  /** score ≥ PASS_SCORE_THRESHOLD. */
  passed: boolean;
};

/** Sentences scored as valid for an exercise, the reference one first. */
export function acceptedSentences(exercise: Exercise): string[] {
  switch (exercise.type) {
    case 'repeat':
      return [exercise.target.text];
    case 'respond':
      return [exercise.target.text, ...exercise.accepted];
    case 'complete':
      return [exercise.answer, ...exercise.accepted].map((filler) => exercise.template.replace(BLANK_TOKEN, filler));
  }
}

/** Scores a transcript against every accepted sentence and keeps the best (the reference wins ties). */
export function evaluateExercise(exercise: Exercise, transcript: string): ExerciseEvaluation {
  const [reference, ...others] = acceptedSentences(exercise).map((text) => {
    const words = wordDiff(transcript, text);
    return { matchedText: text, words, score: scoreDiff(words) };
  });
  const best = others.reduce((current, candidate) => (candidate.score > current.score ? candidate : current), reference);
  return { ...best, passed: best.score >= PASS_SCORE_THRESHOLD };
}
