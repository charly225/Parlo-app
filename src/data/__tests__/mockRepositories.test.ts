import {
  Flashcard,
  LessonProgress,
  MASTERED_STABILITY_DAYS,
  ReviewLog,
  Session,
  UserProfile,
  Word,
  WordDefinition,
  type NewWord,
} from '@/domain';

import { createEmptyState, createMockRepositories, createSeed } from '../mock';

const NOW = Date.UTC(2026, 11, 5, 10, 0, 0);
const HOUR = 3_600_000;

const takeAway: NewWord = {
  text: 'take away',
  translationFr: 'à emporter',
  phoneticFr: '/téïk e-ouéï/',
  source: { kind: 'lesson', lessonId: 'm01-l01-cafe-london' },
};

describe('seed', () => {
  it('matches every domain schema', () => {
    const seed = createSeed(NOW);
    expect(() => {
      UserProfile.parse(seed.profile);
      seed.words.forEach((word) => Word.parse(word));
      seed.flashcards.forEach((card) => Flashcard.parse(card));
      seed.reviewLogs.forEach((log) => ReviewLog.parse(log));
      seed.sessions.forEach((session) => Session.parse(session));
      seed.progress.forEach((row) => LessonProgress.parse(row));
      seed.definitions.forEach((definition) => WordDefinition.parse(definition));
    }).not.toThrow();
  });

  it('gives every word exactly one flashcard', () => {
    const seed = createSeed(NOW);
    for (const word of seed.words) {
      expect(seed.flashcards.filter((card) => card.wordId === word.id)).toHaveLength(1);
    }
  });
});

describe('WordRepository', () => {
  it('creates a new, due-now flashcard when a word is saved', async () => {
    const repos = createMockRepositories(createEmptyState());
    const saved = await repos.words.save(takeAway, NOW);

    expect(saved.created).toBe(true);
    expect(saved.card.wordId).toBe(saved.word.id);
    expect(saved.card.srs.state).toBe('new');
    expect(saved.card.srs.due).toBe(NOW);
    expect(await repos.flashcards.getByWordId(saved.word.id)).toEqual(saved.card);
    expect(await repos.flashcards.countDue(NOW)).toBe(1);
  });

  it('does not duplicate a term already saved', async () => {
    const repos = createMockRepositories(createEmptyState());
    const first = await repos.words.save(takeAway, NOW);
    const second = await repos.words.save({ ...takeAway, text: '  Take   Away ' }, NOW + 1);

    expect(second.created).toBe(false);
    expect(second.word.id).toBe(first.word.id);
    expect(await repos.words.count({ filter: 'all', now: NOW })).toBe(1);
  });

  it('deletes the word, its flashcard and its review logs', async () => {
    const repos = createMockRepositories(createSeed(NOW));
    const card = await repos.flashcards.getByWordId('w-actually');
    expect(card).not.toBeNull();
    expect(await repos.flashcards.listReviewLogs(card?.id ?? '')).toHaveLength(1);

    await repos.words.delete('w-actually');

    expect(await repos.words.get('w-actually')).toBeNull();
    expect(await repos.flashcards.getByWordId('w-actually')).toBeNull();
    expect(await repos.flashcards.get(card?.id ?? '')).toBeNull();
    expect(await repos.flashcards.listReviewLogs(card?.id ?? '')).toEqual([]);
  });

  it('filters by due, mastered and false friends', async () => {
    const repos = createMockRepositories(createSeed(NOW));
    const ids = async (filter: 'all' | 'due' | 'mastered' | 'false-friends') =>
      (await repos.words.list({ filter, now: NOW })).map((entry) => entry.word.id).sort();

    expect(await ids('all')).toHaveLength(5);
    expect(await ids('due')).toEqual(['w-actually', 'w-take-away', 'w-would-like']);
    expect(await ids('mastered')).toEqual(['w-mostly']);
    expect(await ids('false-friends')).toEqual(['w-actually', 'w-eventually']);

    const mastered = await repos.words.list({ filter: 'mastered', now: NOW });
    expect(mastered.every((entry) => entry.card.srs.stability >= MASTERED_STABILITY_DAYS)).toBe(true);
  });

  it('searches the English text and the French translation', async () => {
    const repos = createMockRepositories(createSeed(NOW));
    const byEnglish = await repos.words.list({ filter: 'all', now: NOW, query: 'MOST' });
    const byFrench = await repos.words.list({ filter: 'all', now: NOW, query: 'emporter' });
    expect(byEnglish.map((entry) => entry.word.id)).toEqual(['w-mostly']);
    expect(byFrench.map((entry) => entry.word.id)).toEqual(['w-take-away']);
  });
});

describe('FlashcardRepository', () => {
  it('counts the cards whose due date is reached', async () => {
    const repos = createMockRepositories(createSeed(NOW));
    expect(await repos.flashcards.countDue(NOW)).toBe(3);
    // c-eventually is due in 3 days.
    expect(await repos.flashcards.countDue(NOW + 3 * 24 * HOUR)).toBe(4);
    expect(await repos.flashcards.countDue(NOW - 30 * 24 * HOUR)).toBe(0);
  });

  it('returns the due queue most overdue first', async () => {
    const repos = createMockRepositories(createSeed(NOW));
    const queue = await repos.flashcards.getDueQueue(NOW);
    const dues = queue.map((entry) => entry.card.srs.due);
    expect(dues).toEqual([...dues].sort((a, b) => a - b));
    expect(await repos.flashcards.getDueQueue(NOW, 1)).toHaveLength(1);
  });

  it('stores a review and its log', async () => {
    const repos = createMockRepositories(createSeed(NOW));
    const before = await repos.flashcards.get('c-take-away');
    if (before === null) {
      throw new Error('seed card missing');
    }
    const next = { ...before.srs, state: 'review' as const, due: NOW + 24 * HOUR, reps: before.srs.reps + 1, lastReview: NOW };
    const { state, due, stability, difficulty, scheduledDays, learningSteps } = before.srs;
    await repos.flashcards.saveReview(before.id, next, {
      cardId: before.id,
      rating: 'good',
      state,
      due,
      stability,
      difficulty,
      scheduledDays,
      learningSteps,
      reviewedAt: NOW,
    });

    expect((await repos.flashcards.get(before.id))?.srs.due).toBe(NOW + 24 * HOUR);
    expect(await repos.flashcards.listReviewLogs(before.id)).toHaveLength(1);
    expect(await repos.flashcards.countDue(NOW)).toBe(2);
  });
});

describe('isolation', () => {
  it('never exposes references into the store', async () => {
    const repos = createMockRepositories(createSeed(NOW));
    const entry = await repos.words.get('w-mostly');
    if (entry === null) {
      throw new Error('seed word missing');
    }
    entry.word.text = 'mutated';
    expect((await repos.words.get('w-mostly'))?.word.text).toBe('mostly');
  });
});
