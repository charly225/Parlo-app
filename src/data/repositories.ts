import type {
  Exchange,
  ExerciseResult,
  Flashcard,
  Lesson,
  LessonProgress,
  Module,
  NewReviewLog,
  NewWord,
  ReviewLog,
  Session,
  SessionSummaryInput,
  SrsState,
  UserProfile,
  UserProfilePatch,
  Word,
  WordDefinition,
} from '@/domain';

/**
 * Data access contracts. Implementations (mock today, SQLite later) hold no
 * business rule: SRS scheduling, diff, streak and module status live in
 * src/lib and are orchestrated by the hooks in src/features.
 * `now` is always passed in, so behaviour is deterministic in tests.
 */

/** Thrown when an id does not exist. */
export class NotFoundError extends Error {
  constructor(entity: string, id: string) {
    super(`${entity} not found: ${id}`);
    this.name = 'NotFoundError';
  }
}

/** Read-only lesson content (validated JSON). */
export interface ContentRepository {
  /** Path order. */
  listModules(): Promise<Module[]>;
  getModule(id: string): Promise<Module | null>;
  getLesson(id: string): Promise<Lesson | null>;
  /** In the module's order. */
  listLessonsByModule(moduleId: string): Promise<Lesson[]>;
}

export interface ProgressRepository {
  listAll(): Promise<LessonProgress[]>;
  get(lessonId: string): Promise<LessonProgress | null>;
  /** Creates the row or updates bestScore / lastCompletedAt / completions. */
  recordCompletion(lessonId: string, score: number, at: number): Promise<LessonProgress>;
}

/** Filters of the Words screen. Thresholds come from src/domain/thresholds.ts. */
export type WordFilter = 'all' | 'due' | 'mastered' | 'false-friends';

/** A word and its (always present) flashcard. */
export type WordEntry = { word: Word; card: Flashcard };

export type SaveWordResult = WordEntry & {
  /** false ⇒ the term was already saved and the existing entry is returned. */
  created: boolean;
};

export interface WordRepository {
  /** Newest first. `query` matches the English text or the French translation. */
  list(params: { filter: WordFilter; now: number; query?: string }): Promise<WordEntry[]>;
  count(params: { filter: WordFilter; now: number }): Promise<number>;
  get(id: string): Promise<WordEntry | null>;
  getMany(ids: readonly string[]): Promise<WordEntry[]>;
  /** Lookup by normalized term (see normalizeTerm). */
  findByText(text: string): Promise<WordEntry | null>;
  /** Saves the word AND creates its flashcard (new state, due now). Deduplicated by term. */
  save(input: NewWord, now: number): Promise<SaveWordResult>;
  /** Deletes the word, its flashcard and the card's review logs. */
  delete(id: string): Promise<void>;
}

/** Cards are created and deleted only through WordRepository (1 word = 1 card). */
export interface FlashcardRepository {
  get(cardId: string): Promise<Flashcard | null>;
  getByWordId(wordId: string): Promise<Flashcard | null>;
  /** Cards with due ≤ now, most overdue first. */
  getDueQueue(now: number, limit?: number): Promise<WordEntry[]>;
  countDue(now: number): Promise<number>;
  /** Stores the state computed by src/lib/srs and appends the review log. */
  saveReview(cardId: string, next: SrsState, log: NewReviewLog): Promise<Flashcard>;
  listReviewLogs(cardId: string): Promise<ReviewLog[]>;
}

export type StartSessionInput = { kind: 'lesson'; lessonId: string } | { kind: 'free-speak' };

export interface SessionRepository {
  start(input: StartSessionInput, now: number): Promise<Session>;
  get(id: string): Promise<Session | null>;
  /** Lesson sessions only. */
  addExerciseResult(sessionId: string, result: ExerciseResult): Promise<void>;
  /** Free-speak sessions only. */
  addExchange(sessionId: string, exchange: Exchange): Promise<void>;
  addWord(sessionId: string, wordId: string): Promise<void>;
  finish(sessionId: string, summary: SessionSummaryInput, now: number): Promise<Session>;
  /** Sessions started in [from, to), oldest first. */
  listBetween(from: number, to: number): Promise<Session[]>;
  /** Sum of speakingMs over all sessions ("Temps parlé" on the profile). */
  totalSpeakingMs(): Promise<number>;
}

export interface ProfileRepository {
  get(): Promise<UserProfile>;
  /** Merges the patch, validates it with Zod and stores it. */
  update(patch: UserProfilePatch): Promise<UserProfile>;
}

/** Local cache of definitions fetched from Maya. */
export interface DefinitionRepository {
  /** Lookup by normalized term. */
  get(text: string): Promise<WordDefinition | null>;
  put(definition: WordDefinition): Promise<void>;
}

export interface Repositories {
  content: ContentRepository;
  progress: ProgressRepository;
  words: WordRepository;
  flashcards: FlashcardRepository;
  sessions: SessionRepository;
  profile: ProfileRepository;
  definitions: DefinitionRepository;
}
