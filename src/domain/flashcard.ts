import { z } from 'zod';

import { EpochMs, Id } from './common';

/** FSRS card state, mirrors ts-fsrs `State`. */
export const SrsCardState = z.enum(['new', 'learning', 'review', 'relearning']);
export type SrsCardState = z.infer<typeof SrsCardState>;

/**
 * Scheduling state of a card. Mirrors ts-fsrs `Card` (camelCase, dates as epoch ms).
 * The deprecated `elapsed_days` field is not stored: the src/lib adapter recomputes it.
 */
export const SrsState = z.object({
  state: SrsCardState,
  due: EpochMs,
  /** Days. Drives the mastery level and the "Maîtrisés" filter. */
  stability: z.number().nonnegative(),
  difficulty: z.number().nonnegative(),
  scheduledDays: z.number().int().nonnegative(),
  learningSteps: z.number().int().nonnegative(),
  reps: z.number().int().nonnegative(),
  lapses: z.number().int().nonnegative(),
  lastReview: EpochMs.nullable(),
});
export type SrsState = z.infer<typeof SrsState>;

/** Same values as ts-fsrs `createEmptyCard(now)`. */
export function createInitialSrsState(now: number): SrsState {
  return {
    state: 'new',
    due: now,
    stability: 0,
    difficulty: 0,
    scheduledDays: 0,
    learningSteps: 0,
    reps: 0,
    lapses: 0,
    lastReview: null,
  };
}

/** EN→FR card. One per Word: created when the word is saved, deleted with it. */
export const Flashcard = z.object({
  id: Id,
  wordId: Id,
  srs: SrsState,
  createdAt: EpochMs,
});
export type Flashcard = z.infer<typeof Flashcard>;

/** The 3 review buttons: "À revoir" = again, "Presque" = hard, "Maîtrisé" = good. No "easy". */
export const ReviewRating = z.enum(['again', 'hard', 'good']);
export type ReviewRating = z.infer<typeof ReviewRating>;

/**
 * One review. Mirrors ts-fsrs `ReviewLog`: the state fields describe the card
 * BEFORE the review. Kept for stats and for tuning FSRS parameters later.
 */
export const ReviewLog = z.object({
  id: Id,
  cardId: Id,
  rating: ReviewRating,
  state: SrsCardState,
  due: EpochMs,
  stability: z.number().nonnegative(),
  difficulty: z.number().nonnegative(),
  scheduledDays: z.number().int().nonnegative(),
  learningSteps: z.number().int().nonnegative(),
  reviewedAt: EpochMs,
});
export type ReviewLog = z.infer<typeof ReviewLog>;

/** Input for recording a review: the id is assigned by the repository. */
export type NewReviewLog = Omit<ReviewLog, 'id'>;

/** Derived from stability (see thresholds.ts). Displayed as 1, 2 or 3 bars everywhere. */
export const MasteryLevel = z.enum(['learning', 'familiar', 'mastered']);
export type MasteryLevel = z.infer<typeof MasteryLevel>;
