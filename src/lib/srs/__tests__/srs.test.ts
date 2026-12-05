import { createInitialSrsState, ReviewLog, SrsState } from '@/domain';

import { createInitialSrs, formatIntervalFr, masteryOf, previewIntervals, schedule } from '..';

const NOW = Date.UTC(2026, 11, 5, 10, 0, 0);
const MINUTE = 60_000;
const DAY = 86_400_000;

describe('createInitialSrs', () => {
  it('matches the domain initial state and the schema', () => {
    const srs = createInitialSrs(NOW);
    expect(srs).toEqual(createInitialSrsState(NOW));
    expect(() => SrsState.parse(srs)).not.toThrow();
  });
});

describe('schedule', () => {
  it('uses the 1m / 10m learning steps for a new card', () => {
    const srs = createInitialSrs(NOW);
    expect(schedule(srs, 'again', NOW).next.due - NOW).toBe(1 * MINUTE);
    expect(schedule(srs, 'good', NOW).next.due - NOW).toBe(10 * MINUTE);
    const hard = schedule(srs, 'hard', NOW).next.due - NOW;
    expect(hard).toBeGreaterThan(1 * MINUTE);
    expect(hard).toBeLessThan(10 * MINUTE);
  });

  it('returns a valid next state and a log describing the card BEFORE the review', () => {
    const srs = createInitialSrs(NOW);
    const { next, log } = schedule(srs, 'good', NOW);
    expect(() => SrsState.parse(next)).not.toThrow();
    expect(() => ReviewLog.parse({ ...log, id: 'log-1', cardId: 'card-1' })).not.toThrow();
    expect(next.state).toBe('learning');
    expect(next.reps).toBe(1);
    expect(next.lastReview).toBe(NOW);
    expect(log).toMatchObject({ rating: 'good', state: 'new', reviewedAt: NOW, due: NOW });
  });

  it('is deterministic (fuzz disabled)', () => {
    let a = createInitialSrs(NOW);
    let b = createInitialSrs(NOW);
    let now = NOW;
    for (const rating of ['good', 'good', 'good', 'hard', 'good'] as const) {
      a = schedule(a, rating, now).next;
      b = schedule(b, rating, now).next;
      now = a.due;
    }
    expect(a).toEqual(b);
  });

  it('graduates to review after the learning steps and counts lapses on again', () => {
    const first = schedule(createInitialSrs(NOW), 'good', NOW).next;
    const second = schedule(first, 'good', first.due).next;
    expect(second.state).toBe('review');
    expect(second.due - first.due).toBeGreaterThanOrEqual(DAY);

    const lapsed = schedule(second, 'again', second.due).next;
    expect(lapsed.state).toBe('relearning');
    expect(lapsed.lapses).toBe(1);
  });
});

describe('previewIntervals', () => {
  it('gives the three intervals without changing the card', () => {
    const srs = createInitialSrs(NOW);
    const before = { ...srs };
    const preview = previewIntervals(srs, NOW);
    expect(preview.again).toBe(1 * MINUTE);
    expect(preview.good).toBe(10 * MINUTE);
    expect(preview.again).toBeLessThan(preview.hard);
    expect(preview.hard).toBeLessThan(preview.good);
    expect(srs).toEqual(before);
  });

  it('orders the intervals for a review card', () => {
    const first = schedule(createInitialSrs(NOW), 'good', NOW).next;
    const review = schedule(first, 'good', first.due).next;
    const preview = previewIntervals(review, review.due);
    expect(preview.again).toBeLessThan(preview.hard);
    expect(preview.hard).toBeLessThanOrEqual(preview.good);
  });
});

describe('formatIntervalFr', () => {
  it.each([
    [0, '1 min'],
    [1 * MINUTE, '1 min'],
    [10 * MINUTE, '10 min'],
    [59 * MINUTE, '59 min'],
    [3 * 60 * MINUTE, '3 h'],
    [1 * DAY, '1 jour'],
    [4 * DAY, '4 jours'],
    [29 * DAY, '29 jours'],
    [60 * DAY, '2 mois'],
    [365 * DAY, '1 an'],
    [800 * DAY, '2 ans'],
  ])('%d ms ⇒ %s', (ms, label) => {
    expect(formatIntervalFr(ms)).toBe(label);
  });
});

describe('masteryOf', () => {
  const withStability = (stability: number): SrsState => ({ ...createInitialSrs(NOW), stability });

  it.each([
    [0, 'learning'],
    [6.99, 'learning'],
    [7, 'familiar'],
    [20.9, 'familiar'],
    [21, 'mastered'],
    [120, 'mastered'],
  ] as const)('stability %d ⇒ %s', (stability, level) => {
    expect(masteryOf(withStability(stability))).toBe(level);
  });
});
