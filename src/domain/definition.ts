import { z } from 'zod';

import { EpochMs } from './common';

/**
 * Local cache of a definition fetched from Maya on demand (word popover in
 * Discussion libre). Offline + not cached ⇒ the UI shows "indisponible".
 * Saving the word copies these fields into a Word.
 */
export const WordDefinition = z.object({
  /** normalizeTerm(text): cache key. */
  term: z.string().min(1),
  text: z.string().min(1),
  translationFr: z.string().min(1),
  phoneticFr: z.string().min(1),
  ipa: z.string().min(1).optional(),
  example: z.string().min(1).optional(),
  falseFriendNoteFr: z.string().min(1).optional(),
  fetchedAt: EpochMs,
});
export type WordDefinition = z.infer<typeof WordDefinition>;
