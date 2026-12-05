import type { ContentCatalog } from '@/content';
import {
  createInitialSrsState,
  FreeSpeakSession,
  LessonSession,
  MASTERED_STABILITY_DAYS,
  normalizeTerm,
  UserProfile,
  type Flashcard,
  type Session,
  type LessonProgress,
  type Word,
} from '@/domain';

import { createContentRepository } from '../contentRepository';
import {
  NotFoundError,
  type DefinitionRepository,
  type FlashcardRepository,
  type ProfileRepository,
  type ProgressRepository,
  type Repositories,
  type SessionRepository,
  type WordEntry,
  type WordFilter,
  type WordRepository,
} from '../repositories';
import { createEmptyState, type MockState } from './seed';

export { createEmptyState, createSeed, type MockState } from './seed';

export type MockRepositoriesOptions = {
  /** Defaults to the bundled, validated content. */
  catalog?: ContentCatalog;
  /** Id generator, e.g. for deterministic tests. */
  newId?: (prefix: string) => string;
};

/** JSON round-trip: callers never get references into the store. */
function copy<T>(value: T): T {
  return JSON.parse(JSON.stringify(value)) as T;
}

function createIdFactory(): (prefix: string) => string {
  let counter = 0;
  return (prefix) => {
    counter += 1;
    return `${prefix}-${counter}`;
  };
}

function matchesFilter(entry: WordEntry, filter: WordFilter, now: number): boolean {
  switch (filter) {
    case 'all':
      return true;
    case 'due':
      return entry.card.srs.due <= now;
    case 'mastered':
      return entry.card.srs.stability >= MASTERED_STABILITY_DAYS;
    case 'false-friends':
      return entry.word.falseFriendNoteFr !== undefined;
  }
}

function matchesQuery(word: Word, query: string | undefined): boolean {
  const needle = query?.trim().toLowerCase() ?? '';
  if (needle === '') {
    return true;
  }
  return word.text.toLowerCase().includes(needle) || word.translationFr.toLowerCase().includes(needle);
}

/**
 * In-memory implementation of every repository, backed by a copy of `initial`.
 * Same contracts as the future SQLite implementation.
 */
export function createMockRepositories(
  initial: MockState = createEmptyState(),
  options: MockRepositoriesOptions = {},
): Repositories {
  const state = copy(initial);
  const newId = options.newId ?? createIdFactory();

  const cardOf = (wordId: string): Flashcard => {
    const card = state.flashcards.find((candidate) => candidate.wordId === wordId);
    if (card === undefined) {
      // Invariant broken: every word has exactly one card.
      throw new NotFoundError('Flashcard for word', wordId);
    }
    return card;
  };

  const entryOf = (word: Word): WordEntry => copy({ word, card: cardOf(word.id) });

  const allEntriesNewestFirst = (): WordEntry[] =>
    [...state.words].sort((a, b) => b.createdAt - a.createdAt).map(entryOf);

  const words: WordRepository = {
    list: ({ filter, now, query }) =>
      Promise.resolve(
        allEntriesNewestFirst().filter((entry) => matchesFilter(entry, filter, now) && matchesQuery(entry.word, query)),
      ),

    count: ({ filter, now }) =>
      Promise.resolve(allEntriesNewestFirst().filter((entry) => matchesFilter(entry, filter, now)).length),

    get: (id) => {
      const word = state.words.find((candidate) => candidate.id === id);
      return Promise.resolve(word === undefined ? null : entryOf(word));
    },

    getMany: (ids) =>
      Promise.resolve(
        ids
          .map((id) => state.words.find((candidate) => candidate.id === id))
          .filter((word): word is Word => word !== undefined)
          .map(entryOf),
      ),

    findByText: (text) => {
      const term = normalizeTerm(text);
      const word = state.words.find((candidate) => normalizeTerm(candidate.text) === term);
      return Promise.resolve(word === undefined ? null : entryOf(word));
    },

    save: async (input, now) => {
      const existing = await words.findByText(input.text);
      if (existing !== null) {
        return { ...existing, created: false };
      }
      const word: Word = { ...copy(input), id: newId('word'), createdAt: now };
      const card: Flashcard = { id: newId('card'), wordId: word.id, srs: createInitialSrsState(now), createdAt: now };
      state.words.push(word);
      state.flashcards.push(card);
      return { ...copy({ word, card }), created: true };
    },

    delete: (id) => {
      const cardIds = new Set(state.flashcards.filter((card) => card.wordId === id).map((card) => card.id));
      state.reviewLogs = state.reviewLogs.filter((log) => !cardIds.has(log.cardId));
      state.flashcards = state.flashcards.filter((card) => card.wordId !== id);
      state.words = state.words.filter((word) => word.id !== id);
      return Promise.resolve();
    },
  };

  const dueEntries = (now: number): WordEntry[] =>
    state.flashcards
      .filter((card) => card.srs.due <= now)
      .sort((a, b) => a.srs.due - b.srs.due)
      .map((card) => {
        const word = state.words.find((candidate) => candidate.id === card.wordId);
        if (word === undefined) {
          throw new NotFoundError('Word', card.wordId);
        }
        return copy({ word, card });
      });

  const flashcards: FlashcardRepository = {
    get: (cardId) => Promise.resolve(copy(state.flashcards.find((card) => card.id === cardId) ?? null)),
    getByWordId: (wordId) => Promise.resolve(copy(state.flashcards.find((card) => card.wordId === wordId) ?? null)),
    getDueQueue: (now, limit) => {
      const queue = dueEntries(now);
      return Promise.resolve(limit === undefined ? queue : queue.slice(0, limit));
    },
    countDue: (now) => Promise.resolve(state.flashcards.filter((card) => card.srs.due <= now).length),
    saveReview: (cardId, next, log) => {
      const card = state.flashcards.find((candidate) => candidate.id === cardId);
      if (card === undefined) {
        return Promise.reject(new NotFoundError('Flashcard', cardId));
      }
      card.srs = copy(next);
      state.reviewLogs.push({ ...copy(log), id: newId('review'), cardId });
      return Promise.resolve(copy(card));
    },
    listReviewLogs: (cardId) =>
      Promise.resolve(
        copy(state.reviewLogs.filter((log) => log.cardId === cardId).sort((a, b) => a.reviewedAt - b.reviewedAt)),
      ),
  };

  const findSession = (id: string): Session => {
    const session = state.sessions.find((candidate) => candidate.id === id);
    if (session === undefined) {
      throw new NotFoundError('Session', id);
    }
    return session;
  };

  const sessions: SessionRepository = {
    start: (input, now) => {
      const base = {
        id: newId('session'),
        startedAt: now,
        endedAt: null,
        status: 'in-progress' as const,
        speakingMs: 0,
        wordsSpoken: 0,
        clarity: null,
        improvements: [],
        addedWordIds: [],
      };
      const session: Session =
        input.kind === 'lesson'
          ? { ...base, kind: 'lesson', lessonId: input.lessonId, results: [] }
          : { ...base, kind: 'free-speak', exchanges: [] };
      state.sessions.push(session);
      return Promise.resolve(copy(session));
    },

    get: (id) => Promise.resolve(copy(state.sessions.find((session) => session.id === id) ?? null)),

    addExerciseResult: async (sessionId, result) => {
      const session = findSession(sessionId);
      if (session.kind !== 'lesson') {
        throw new Error(`Session ${sessionId} is not a lesson session`);
      }
      session.results.push(copy(result));
    },

    addExchange: async (sessionId, exchange) => {
      const session = findSession(sessionId);
      if (session.kind !== 'free-speak') {
        throw new Error(`Session ${sessionId} is not a free-speak session`);
      }
      session.exchanges.push(copy(exchange));
    },

    addWord: async (sessionId, wordId) => {
      const session = findSession(sessionId);
      if (!session.addedWordIds.includes(wordId)) {
        session.addedWordIds.push(wordId);
      }
    },

    finish: async (sessionId, summary, now) => {
      const session = findSession(sessionId);
      const common = {
        endedAt: now,
        status: summary.status,
        speakingMs: summary.speakingMs,
        wordsSpoken: summary.wordsSpoken,
        improvements: copy(summary.improvements),
      };
      const finished: Session =
        session.kind === 'lesson'
          ? LessonSession.parse({ ...session, ...common, clarity: summary.clarity })
          : FreeSpeakSession.parse({ ...session, ...common, clarity: null });
      state.sessions = state.sessions.map((candidate) => (candidate.id === sessionId ? finished : candidate));
      return copy(finished);
    },

    listBetween: (from, to) =>
      Promise.resolve(
        copy(
          state.sessions
            .filter((session) => session.startedAt >= from && session.startedAt < to)
            .sort((a, b) => a.startedAt - b.startedAt),
        ),
      ),

    totalSpeakingMs: () => Promise.resolve(state.sessions.reduce((total, session) => total + session.speakingMs, 0)),
  };

  const progress: ProgressRepository = {
    listAll: () => Promise.resolve(copy(state.progress)),
    get: (lessonId) => Promise.resolve(copy(state.progress.find((row) => row.lessonId === lessonId) ?? null)),
    recordCompletion: (lessonId, score, at) => {
      const existing = state.progress.find((row) => row.lessonId === lessonId);
      const row: LessonProgress =
        existing === undefined
          ? { lessonId, firstCompletedAt: at, lastCompletedAt: at, bestScore: score, completions: 1 }
          : {
              ...existing,
              lastCompletedAt: at,
              bestScore: Math.max(existing.bestScore, score),
              completions: existing.completions + 1,
            };
      state.progress = [...state.progress.filter((candidate) => candidate.lessonId !== lessonId), row];
      return Promise.resolve(copy(row));
    },
  };

  const profile: ProfileRepository = {
    get: () => Promise.resolve(copy(state.profile)),
    update: (patch) => {
      const merged = UserProfile.parse({
        ...state.profile,
        ...patch,
        weeklyGoal: { ...state.profile.weeklyGoal, ...patch.weeklyGoal },
        preferences: { ...state.profile.preferences, ...patch.preferences },
      });
      state.profile = merged;
      return Promise.resolve(copy(merged));
    },
  };

  const definitions: DefinitionRepository = {
    get: (text) => {
      const term = normalizeTerm(text);
      return Promise.resolve(copy(state.definitions.find((definition) => definition.term === term) ?? null));
    },
    put: (definition) => {
      const stored = { ...copy(definition), term: normalizeTerm(definition.term) };
      state.definitions = [...state.definitions.filter((candidate) => candidate.term !== stored.term), stored];
      return Promise.resolve();
    },
  };

  return {
    content: createContentRepository(options.catalog),
    progress,
    words,
    flashcards,
    sessions,
    profile,
    definitions,
  };
}
