import { Session } from '@/domain';

import { activeDaysOf, computeStreak, dayKeyOf, sessionCountsForStreak, startOfLocalDay, weekBounds } from '..';

import { at, freeSpeakSession, lessonSession, mayaMessage, result } from './fixtures';

describe('dates', () => {
  it('formats a local day key', () => {
    expect(dayKeyOf(at(2026, 12, 5, 0, 0))).toBe('2026-12-05');
    expect(dayKeyOf(at(2026, 12, 5, 23, 59))).toBe('2026-12-05');
  });

  it('moves across months and years', () => {
    expect(dayKeyOf(startOfLocalDay(at(2026, 12, 31), 1))).toBe('2027-01-01');
    expect(dayKeyOf(startOfLocalDay(at(2026, 3, 1), -1))).toBe('2026-02-28');
  });

  it('computes the Monday-to-Sunday week', () => {
    // Saturday 5 Dec 2026 ⇒ Monday 30 Nov → Monday 7 Dec (exclusive)
    expect(weekBounds(at(2026, 12, 5))).toEqual({ start: at(2026, 11, 30, 0), end: at(2026, 12, 7, 0) });
    // A Monday belongs to its own week, a Sunday to the previous Monday's week
    expect(weekBounds(at(2026, 12, 7, 0, 0)).start).toBe(at(2026, 12, 7, 0));
    expect(weekBounds(at(2026, 12, 6, 23, 59)).start).toBe(at(2026, 11, 30, 0));
  });
});

describe('sessionCountsForStreak (rule 11)', () => {
  const day = at(2026, 12, 5);

  it('counts completed sessions', () => {
    expect(sessionCountsForStreak(lessonSession(day))).toBe(true);
    expect(sessionCountsForStreak(freeSpeakSession(day))).toBe(true);
  });

  it('ignores sessions still in progress', () => {
    expect(sessionCountsForStreak(lessonSession(day, { status: 'in-progress', endedAt: null }))).toBe(false);
  });

  it('counts a partial lesson only with at least one exercise result', () => {
    expect(sessionCountsForStreak(lessonSession(day, { status: 'partial', results: [result()] }))).toBe(true);
    expect(sessionCountsForStreak(lessonSession(day, { status: 'partial', results: [], clarity: null }))).toBe(false);
  });

  it('counts a partial free-speak only with at least one learner message', () => {
    expect(sessionCountsForStreak(freeSpeakSession(day, { status: 'partial' }))).toBe(true);
    expect(sessionCountsForStreak(freeSpeakSession(day, { status: 'partial', exchanges: [mayaMessage('Hi!')] }))).toBe(
      false,
    );
  });

  it('fixtures match the schema', () => {
    expect(() => Session.parse(lessonSession(day))).not.toThrow();
    expect(() => Session.parse(freeSpeakSession(day))).not.toThrow();
  });
});

describe('activeDaysOf', () => {
  it('keeps the local days with a session that counts', () => {
    const days = activeDaysOf([
      lessonSession(at(2026, 12, 4, 23, 30)),
      lessonSession(at(2026, 12, 5, 8)),
      lessonSession(at(2026, 12, 5, 20)),
      lessonSession(at(2026, 12, 3), { status: 'in-progress', endedAt: null }),
    ]);
    expect([...days].sort()).toEqual(['2026-12-04', '2026-12-05']);
  });
});

describe('computeStreak', () => {
  const today = at(2026, 12, 5, 18);
  const keys = (...days: number[]): Set<string> => new Set(days.map((day) => dayKeyOf(at(2026, 12, day))));

  it('is 0 without any activity', () => {
    expect(computeStreak(new Set(), today)).toBe(0);
  });

  it('counts consecutive days including today', () => {
    expect(computeStreak(keys(3, 4, 5), today)).toBe(3);
  });

  it('does not break when today is not practiced yet', () => {
    expect(computeStreak(keys(3, 4), today)).toBe(2);
  });

  it('is broken by a missed day', () => {
    expect(computeStreak(keys(1, 2, 4, 5), today)).toBe(2);
    expect(computeStreak(keys(1, 2, 3), today)).toBe(0);
  });

  it('only counts today when yesterday was missed', () => {
    expect(computeStreak(keys(1, 2, 5), today)).toBe(1);
  });

  it('spans month and year boundaries', () => {
    const days = new Set(['2026-12-30', '2026-12-31', '2027-01-01'].map((key) => key));
    expect(computeStreak(days, at(2027, 1, 1, 9))).toBe(3);
    expect(computeStreak(days, at(2027, 1, 2, 9))).toBe(3);
  });

  it('ignores future days', () => {
    expect(computeStreak(keys(5, 6, 7), today)).toBe(1);
  });
});
