import { z } from 'zod';

import { EpochMs, Id } from './common';

/** Where a saved word comes from. Drives the French source tag ("Depuis Discussion libre", "Depuis la leçon : …"). */
export const WordSource = z.discriminatedUnion('kind', [
  z.object({ kind: z.literal('lesson'), lessonId: Id }),
  z.object({ kind: z.literal('free-speak'), sessionId: Id }),
]);
export type WordSource = z.infer<typeof WordSource>;

/** A word saved by the learner. Always paired with exactly one Flashcard. */
export const Word = z.object({
  id: Id,
  text: z.string().min(1),
  translationFr: z.string().min(1),
  phoneticFr: z.string().min(1).optional(),
  ipa: z.string().min(1).optional(),
  example: z.string().min(1).optional(),
  /** Present ⇒ false friend ("Faux ami" badge and filter). */
  falseFriendNoteFr: z.string().min(1).optional(),
  source: WordSource,
  createdAt: EpochMs,
});
export type Word = z.infer<typeof Word>;

/** Input for saving a word: id and createdAt are assigned by the repository. */
export type NewWord = Omit<Word, 'id' | 'createdAt'>;

/**
 * Canonical key of an English term: trimmed, lower-cased, inner spaces collapsed.
 * Used to deduplicate saved words and to key the definition cache.
 */
export function normalizeTerm(text: string): string {
  return text.trim().toLowerCase().replace(/\s+/g, ' ');
}
