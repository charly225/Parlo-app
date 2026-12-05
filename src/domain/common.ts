import { z } from 'zod';

/** CEFR levels targeted by Parlo. */
export const CefrLevel = z.enum(['A1', 'A2', 'B1']);
export type CefrLevel = z.infer<typeof CefrLevel>;

/** TTS / STT voice locale. */
export const Accent = z.enum(['en-US', 'en-GB']);
export type Accent = z.infer<typeof Accent>;

/** How the learner produced an answer: microphone or keyboard fallback. */
export const InputMode = z.enum(['voice', 'keyboard']);
export type InputMode = z.infer<typeof InputMode>;

/** Opaque identifier (lesson ids, word ids, session ids…). */
export const Id = z.string().min(1);

/** Timestamps are stored as epoch milliseconds (maps to SQLite INTEGER). */
export const EpochMs = z.number().int().nonnegative();

/** A ratio between 0 and 1 (scores, clarity). */
export const Ratio = z.number().min(0).max(1);
