/**
 * FSRS spaced repetition (docs/DATA-MODEL.md §8).
 * This is the ONLY module allowed to import ts-fsrs: the rest of the app works
 * with the domain types (SrsState, ReviewRating, NewReviewLog).
 */
import { createEmptyCard, fsrs, generatorParameters, Rating, State, type Card, type Grade } from 'ts-fsrs';

import {
  FAMILIAR_STABILITY_DAYS,
  MASTERED_STABILITY_DAYS,
  type MasteryLevel,
  type NewReviewLog,
  type ReviewRating,
  type SrsCardState,
  type SrsState,
} from '@/domain';

const MINUTE_MS = 60_000;
const HOUR_MS = 60 * MINUTE_MS;
const DAY_MS = 24 * HOUR_MS;

/** Fuzz off ⇒ deterministic intervals (same input, same schedule). Default retention. */
const scheduler = fsrs(
  generatorParameters({
    enable_fuzz: false,
    learning_steps: ['1m', '10m'],
  }),
);

const STATE_TO_FSRS: Record<SrsCardState, State> = {
  new: State.New,
  learning: State.Learning,
  review: State.Review,
  relearning: State.Relearning,
};

const STATE_FROM_FSRS: Record<State, SrsCardState> = {
  [State.New]: 'new',
  [State.Learning]: 'learning',
  [State.Review]: 'review',
  [State.Relearning]: 'relearning',
};

const RATING_TO_FSRS: Record<ReviewRating, Grade> = {
  again: Rating.Again,
  hard: Rating.Hard,
  good: Rating.Good,
};

function ratingFromFsrs(rating: Rating): ReviewRating {
  switch (rating) {
    case Rating.Again:
      return 'again';
    case Rating.Hard:
      return 'hard';
    case Rating.Good:
      return 'good';
    default:
      throw new Error(`Unsupported FSRS rating: ${String(rating)}`);
  }
}

function toCard(srs: SrsState, now: number): Card {
  return {
    due: new Date(srs.due),
    stability: srs.stability,
    difficulty: srs.difficulty,
    // Deprecated in ts-fsrs v5 (not stored): recomputed from the last review.
    elapsed_days: srs.lastReview === null ? 0 : Math.max(0, Math.floor((now - srs.lastReview) / DAY_MS)),
    scheduled_days: srs.scheduledDays,
    learning_steps: srs.learningSteps,
    reps: srs.reps,
    lapses: srs.lapses,
    state: STATE_TO_FSRS[srs.state],
    last_review: srs.lastReview === null ? undefined : new Date(srs.lastReview),
  };
}

function fromCard(card: Card): SrsState {
  return {
    state: STATE_FROM_FSRS[card.state],
    due: card.due.getTime(),
    stability: card.stability,
    difficulty: card.difficulty,
    scheduledDays: card.scheduled_days,
    learningSteps: card.learning_steps,
    reps: card.reps,
    lapses: card.lapses,
    lastReview: card.last_review === undefined ? null : card.last_review.getTime(),
  };
}

/** Review log without its card id: the caller adds `cardId` before `flashcards.saveReview`. */
export type SrsReviewLog = Omit<NewReviewLog, 'cardId'>;

export type ScheduleResult = {
  next: SrsState;
  log: SrsReviewLog;
};

/** Duration (ms) until the next due date, for each review button. */
export type IntervalPreview = Record<ReviewRating, number>;

/** State of a brand-new card, due now. */
export function createInitialSrs(now: number): SrsState {
  return fromCard(createEmptyCard(new Date(now)));
}

/** Applies a rating. `log` describes the card BEFORE the review. */
export function schedule(srs: SrsState, rating: ReviewRating, now: number): ScheduleResult {
  const { card, log } = scheduler.next(toCard(srs, now), new Date(now), RATING_TO_FSRS[rating]);
  return {
    next: fromCard(card),
    log: {
      rating: ratingFromFsrs(log.rating),
      state: STATE_FROM_FSRS[log.state],
      due: log.due.getTime(),
      stability: log.stability,
      difficulty: log.difficulty,
      scheduledDays: log.scheduled_days,
      learningSteps: log.learning_steps,
      reviewedAt: log.review.getTime(),
    },
  };
}

/** Intervals shown under the 3 buttons ("À revoir" / "Presque" / "Maîtrisé"). */
export function previewIntervals(srs: SrsState, now: number): IntervalPreview {
  const interval = (rating: ReviewRating): number => Math.max(0, schedule(srs, rating, now).next.due - now);
  return { again: interval('again'), hard: interval('hard'), good: interval('good') };
}

function plural(count: number, singular: string, pluralForm: string): string {
  return `${count} ${count > 1 ? pluralForm : singular}`;
}

/** French label of an interval: "1 min", "10 min", "3 h", "1 jour", "4 jours", "2 mois", "1 an". */
export function formatIntervalFr(ms: number): string {
  if (ms < HOUR_MS) {
    return `${Math.max(1, Math.round(ms / MINUTE_MS))} min`;
  }
  if (ms < DAY_MS) {
    return `${Math.round(ms / HOUR_MS)} h`;
  }
  const days = Math.round(ms / DAY_MS);
  if (days < 30) {
    return plural(days, 'jour', 'jours');
  }
  if (days < 365) {
    return `${Math.round(days / 30)} mois`;
  }
  return plural(Math.round(days / 365), 'an', 'ans');
}

/** Rule 15: 3 levels derived from FSRS stability (days). */
export function masteryOf(srs: SrsState): MasteryLevel {
  if (srs.stability >= MASTERED_STABILITY_DAYS) {
    return 'mastered';
  }
  if (srs.stability >= FAMILIAR_STABILITY_DAYS) {
    return 'familiar';
  }
  return 'learning';
}
