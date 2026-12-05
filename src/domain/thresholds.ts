/**
 * Named thresholds of the learning rules (docs/DATA-MODEL.md §6).
 * The pure logic in src/lib and the repository filters read them from here.
 */

/** An exercise is passed when its diff score reaches this value. */
export const PASS_SCORE_THRESHOLD = 0.8;

/** After this many failed attempts the exercise is marked "needs-work" and the lesson moves on. */
export const MAX_EXERCISE_ATTEMPTS = 2;

/** Score counted for a skipped exercise in the lesson score. */
export const SKIPPED_EXERCISE_SCORE = 0;

/**
 * Word diff: a spoken word whose relative Levenshtein distance to the target word
 * (distance / longest length) is at most this value is "improve" (close), otherwise "missing".
 */
export const IMPROVE_MAX_RELATIVE_DISTANCE = 0.4;

/** Weight of an "improve" word in the diff score (correct = 1, missing = 0). */
export const IMPROVE_WORD_SCORE = 0.5;

/** FSRS stability (days) from which a word is "familiar" (2 bars out of 3). */
export const FAMILIAR_STABILITY_DAYS = 7;

/** FSRS stability (days) from which a word is "mastered" (3 bars, "Maîtrisés" filter, "Mots maîtrisés" stat). */
export const MASTERED_STABILITY_DAYS = 21;

/** Maximum number of improvement points shown on the session summary. */
export const MAX_SUMMARY_IMPROVEMENTS = 2;
