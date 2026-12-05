import { DEFAULT_PROFILE, type UserProfile } from '@/domain';

import { weeklyProgress } from '..';

import { at, freeSpeakSession, lessonSession } from './fixtures';

const profile: UserProfile = { ...DEFAULT_PROFILE, weeklyGoal: { sessionsPerWeek: 3 } };

describe('weeklyProgress (rule 12)', () => {
  // Thursday 3 Dec 2026; week = Monday 30 Nov → Sunday 6 Dec
  const now = at(2026, 12, 3, 15);

  it('returns the 7 days from Monday to Sunday', () => {
    const week = weeklyProgress([], profile, now);
    expect(week.days.map((day) => day.key)).toEqual([
      '2026-11-30',
      '2026-12-01',
      '2026-12-02',
      '2026-12-03',
      '2026-12-04',
      '2026-12-05',
      '2026-12-06',
    ]);
    expect(week.days.map((day) => day.isToday)).toEqual([false, false, false, true, false, false, false]);
    expect(week.days.map((day) => day.isFuture)).toEqual([false, false, false, false, true, true, true]);
    expect(week).toMatchObject({ activeDays: 0, goal: 3, goalReached: false });
  });

  it('ticks a day once, whatever the number of sessions that day', () => {
    const week = weeklyProgress(
      [lessonSession(at(2026, 11, 30, 9)), lessonSession(at(2026, 11, 30, 19)), freeSpeakSession(at(2026, 12, 2, 8))],
      profile,
      now,
    );
    expect(week.days.map((day) => day.active)).toEqual([true, false, true, false, false, false, false]);
    expect(week.activeDays).toBe(2);
    expect(week.goalReached).toBe(false);
  });

  it('applies rule 11 (sessions that do not count are not ticked)', () => {
    const week = weeklyProgress(
      [
        lessonSession(at(2026, 12, 1), { status: 'partial', results: [], clarity: null }),
        lessonSession(at(2026, 12, 3), { status: 'in-progress', endedAt: null }),
      ],
      profile,
      now,
    );
    expect(week.activeDays).toBe(0);
  });

  it('ignores sessions of the previous and next weeks (week change)', () => {
    const sessions = [
      lessonSession(at(2026, 11, 29, 23, 59)), // Sunday of the previous week
      lessonSession(at(2026, 11, 30, 0, 0)), // Monday 00:00, this week
      lessonSession(at(2026, 12, 6, 23, 59)), // Sunday, this week
      lessonSession(at(2026, 12, 7, 0, 0)), // Monday of the next week
    ];
    const week = weeklyProgress(sessions, profile, now);
    expect(week.days.filter((day) => day.active).map((day) => day.key)).toEqual(['2026-11-30', '2026-12-06']);

    // On the next Monday, the counter starts again
    const nextWeek = weeklyProgress(sessions, profile, at(2026, 12, 7, 10));
    expect(nextWeek.days[0].key).toBe('2026-12-07');
    expect(nextWeek.activeDays).toBe(1);
  });

  it('reaches the goal', () => {
    const week = weeklyProgress(
      [lessonSession(at(2026, 11, 30)), lessonSession(at(2026, 12, 1)), lessonSession(at(2026, 12, 2))],
      profile,
      now,
    );
    expect(week).toMatchObject({ activeDays: 3, goalReached: true });
  });
});
