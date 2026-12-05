import { z } from 'zod';

import { Accent, CefrLevel, Id } from './common';

/** Placeholder that marks the blank in a "complete" exercise template. */
export const BLANK_TOKEN = '___';

/** An English sentence with its French translation. */
export const Utterance = z.object({
  text: z.string().min(1),
  translationFr: z.string().min(1),
});
export type Utterance = z.infer<typeof Utterance>;

const ExerciseBase = z.object({
  id: Id,
  /** Overrides the default instruction ("Répète ou complète la phrase à voix haute :"). */
  instructionFr: z.string().min(1).optional(),
  /** Content of the "Astuce" card. */
  tipFr: z.string().min(1).optional(),
});

/** Listen to the target sentence, then say it. The target is visible. */
export const RepeatExercise = ExerciseBase.extend({
  type: z.literal('repeat'),
  target: Utterance,
});
export type RepeatExercise = z.infer<typeof RepeatExercise>;

/**
 * Answer the tutor's question. The target stays hidden until the learner taps
 * "Voir la réponse" or fails an attempt.
 */
export const RespondExercise = ExerciseBase.extend({
  type: z.literal('respond'),
  prompt: Utterance,
  target: Utterance,
  /** Other answers scored as valid (the best-matching one is used for the diff). */
  accepted: z.array(z.string().min(1)).default([]),
});
export type RespondExercise = z.infer<typeof RespondExercise>;

/** Say the whole sentence with the blank filled in. */
export const CompleteExercise = ExerciseBase.extend({
  type: z.literal('complete'),
  prompt: Utterance.optional(),
  /** Sentence containing exactly one BLANK_TOKEN. */
  template: z
    .string()
    .refine((value) => value.split(BLANK_TOKEN).length === 2, {
      message: `template must contain exactly one "${BLANK_TOKEN}"`,
    }),
  /** Words that fill the blank. */
  answer: z.string().min(1),
  /** French translation of the completed sentence. */
  translationFr: z.string().min(1),
  /** Other blank fillers scored as valid. */
  accepted: z.array(z.string().min(1)).default([]),
});
export type CompleteExercise = z.infer<typeof CompleteExercise>;

export const Exercise = z.discriminatedUnion('type', [RepeatExercise, RespondExercise, CompleteExercise]);
export type Exercise = z.infer<typeof Exercise>;
export type ExerciseType = Exercise['type'];

/** Lesson word that the summary offers to add ("Ajouter"). Copied into a Word when added. */
export const VocabItem = z.object({
  id: Id,
  text: z.string().min(1),
  translationFr: z.string().min(1),
  /** French-friendly pronunciation, e.g. "/ak-tchou-li/". */
  phoneticFr: z.string().min(1),
  ipa: z.string().min(1),
  example: z.string().min(1),
  /** Present ⇒ the word is a false friend ("Faux ami" badge and filter). */
  falseFriendNoteFr: z.string().min(1).optional(),
});
export type VocabItem = z.infer<typeof VocabItem>;

const hasUniqueIds = (items: ReadonlyArray<{ id: string }>): boolean =>
  new Set(items.map((item) => item.id)).size === items.length;

export const Lesson = z.object({
  schemaVersion: z.literal(1),
  id: Id,
  moduleId: Id,
  title: z.string().min(1),
  /** Badge text, e.g. "Au café". */
  scenarioLabel: z.string().min(1),
  level: CefrLevel,
  /** Voice used for this lesson's content (takes precedence over the profile accent). */
  accent: Accent,
  estimatedMinutes: z.number().int().positive(),
  exercises: z
    .array(Exercise)
    .min(1)
    .refine(hasUniqueIds, { message: 'exercise ids must be unique within a lesson' }),
  vocabulary: z.array(VocabItem).refine(hasUniqueIds, { message: 'vocabulary ids must be unique within a lesson' }),
});
export type Lesson = z.infer<typeof Lesson>;

export const Module = z.object({
  id: Id,
  title: z.string().min(1),
  level: CefrLevel,
  /** Ordered lessons. Empty while the module's content is not written yet. */
  lessonIds: z.array(Id),
});
export type Module = z.infer<typeof Module>;

/** Shape of src/content/modules.json. Array order = path order. */
export const ModulesFile = z.object({
  schemaVersion: z.literal(1),
  modules: z
    .array(Module)
    .min(1)
    .refine(hasUniqueIds, { message: 'module ids must be unique' }),
});
export type ModulesFile = z.infer<typeof ModulesFile>;
