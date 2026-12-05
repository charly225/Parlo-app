import { z } from 'zod';

import { EpochMs, Id, Ratio } from './common';

/**
 * A lesson the learner has completed at least once. Module status (done / in
 * progress / locked) is derived from these rows, never stored.
 */
export const LessonProgress = z.object({
  lessonId: Id,
  firstCompletedAt: EpochMs,
  lastCompletedAt: EpochMs,
  bestScore: Ratio,
  completions: z.number().int().positive(),
});
export type LessonProgress = z.infer<typeof LessonProgress>;
