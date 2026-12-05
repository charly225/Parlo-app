import { z } from 'zod';

import { EpochMs, Id, InputMode, Ratio } from './common';
import { MAX_SUMMARY_IMPROVEMENTS, SKIPPED_EXERCISE_SCORE } from './thresholds';

/** Per-word result of the local diff (target sentence vs transcript). */
export const WordFeedback = z.object({
  word: z.string().min(1),
  status: z.enum(['correct', 'improve', 'missing']),
});
export type WordFeedback = z.infer<typeof WordFeedback>;

export const ExerciseStatus = z.enum(['passed', 'needs-work', 'skipped']);
export type ExerciseStatus = z.infer<typeof ExerciseStatus>;

export const ExerciseResult = z
  .object({
    exerciseId: Id,
    status: ExerciseStatus,
    /** Attempts actually made (0 when skipped right away). */
    attempts: z.number().int().nonnegative(),
    /** Last transcript, null when nothing was said. */
    transcript: z.string().nullable(),
    inputMode: InputMode.nullable(),
    /** Best diff score. A skipped exercise scores SKIPPED_EXERCISE_SCORE. */
    score: Ratio,
    words: z.array(WordFeedback),
    /** "respond" exercise: target shown (button or automatic after a failure). */
    answerRevealed: z.boolean(),
  })
  .refine((result) => result.status !== 'skipped' || result.score === SKIPPED_EXERCISE_SCORE, {
    message: 'a skipped exercise must score SKIPPED_EXERCISE_SCORE',
    path: ['score'],
  });
export type ExerciseResult = z.infer<typeof ExerciseResult>;

/** Correction of the learner's phrasing, provided by Maya. */
export const PhrasingImprovement = z.object({
  kind: z.literal('phrasing'),
  wrong: z.string().min(1),
  right: z.string().min(1),
  explanationFr: z.string().min(1),
});
export type PhrasingImprovement = z.infer<typeof PhrasingImprovement>;

/**
 * Word badly recognized by the STT (proxy for pronunciation).
 * UI label: "Mot mal reconnu, à retravailler".
 */
export const PronunciationImprovement = z.object({
  kind: z.literal('pronunciation'),
  word: z.string().min(1),
  ipa: z.string().min(1).optional(),
});
export type PronunciationImprovement = z.infer<typeof PronunciationImprovement>;

export const Improvement = z.discriminatedUnion('kind', [PhrasingImprovement, PronunciationImprovement]);
export type Improvement = z.infer<typeof Improvement>;

/** One message in Discussion libre. */
export const Exchange = z.discriminatedUnion('role', [
  z.object({
    id: Id,
    role: z.literal('user'),
    text: z.string().min(1),
    inputMode: InputMode,
    /** Maya's correction of this message, if any. */
    correction: PhrasingImprovement.optional(),
    at: EpochMs,
  }),
  z.object({
    id: Id,
    role: z.literal('maya'),
    text: z.string().min(1),
    /** Returned by Maya in every reply (FR/EN toggle). */
    translationFr: z.string().min(1),
    at: EpochMs,
  }),
]);
export type Exchange = z.infer<typeof Exchange>;

/**
 * in-progress: running. completed: reached the end.
 * partial: abandoned (still counts for the streak if it has ≥ 1 exercise or ≥ 1 exchange).
 */
export const SessionStatus = z.enum(['in-progress', 'completed', 'partial']);
export type SessionStatus = z.infer<typeof SessionStatus>;

const SessionBase = z.object({
  id: Id,
  startedAt: EpochMs,
  endedAt: EpochMs.nullable(),
  status: SessionStatus,
  /** "Temps parlé" tile. */
  speakingMs: z.number().int().nonnegative(),
  wordsSpoken: z.number().int().nonnegative(),
  improvements: z.array(Improvement).max(MAX_SUMMARY_IMPROVEMENTS),
  /** Words added during the session (Maya popover or lesson vocabulary "Ajouter"). */
  addedWordIds: z.array(Id),
});

export const LessonSession = SessionBase.extend({
  kind: z.literal('lesson'),
  lessonId: Id,
  /** Mean of the diff scores; null until at least one exercise is scored. */
  clarity: Ratio.nullable(),
  results: z.array(ExerciseResult),
});
export type LessonSession = z.infer<typeof LessonSession>;

export const FreeSpeakSession = SessionBase.extend({
  kind: z.literal('free-speak'),
  /** No target sentence ⇒ no clarity score (displayed "—"). */
  clarity: z.null(),
  exchanges: z.array(Exchange),
});
export type FreeSpeakSession = z.infer<typeof FreeSpeakSession>;

export const Session = z.discriminatedUnion('kind', [LessonSession, FreeSpeakSession]);
export type Session = z.infer<typeof Session>;
export type SessionKind = Session['kind'];

/** Values computed by the feature layer when a session ends. */
export type SessionSummaryInput = {
  status: Exclude<SessionStatus, 'in-progress'>;
  speakingMs: number;
  wordsSpoken: number;
  /** Ignored (forced to null) for free-speak sessions. */
  clarity: number | null;
  improvements: Improvement[];
};
