import type { Session, UserProfile } from '@/domain';

import { dayKeyOf, startOfLocalDay, weekBounds, type DayKey } from './dates';
import { activeDaysOf } from './streak';

export type WeekDay = {
  key: DayKey;
  /** Local midnight. */
  date: number;
  /** Ticked: at least one session that counts (rule 11). */
  active: boolean;
  isToday: boolean;
  isFuture: boolean;
};

export type WeeklyProgress = {
  /** Monday → Sunday. */
  days: WeekDay[];
  /** Ticked days this week (the "N" of "N / M jours actifs"). */
  activeDays: number;
  /** profile.weeklyGoal.sessionsPerWeek (the "M"). */
  goal: number;
  goalReached: boolean;
};

/** Rule 12: current Monday-to-Sunday week (local time), days ticked according to rule 11. */
export function weeklyProgress(sessions: readonly Session[], profile: UserProfile, now: number): WeeklyProgress {
  const { start, end } = weekBounds(now);
  const active = activeDaysOf(sessions.filter((session) => session.startedAt >= start && session.startedAt < end));
  const todayKey = dayKeyOf(now);
  const todayStart = startOfLocalDay(now);

  const days = Array.from({ length: 7 }, (_unused, index): WeekDay => {
    const date = startOfLocalDay(start, index);
    const key = dayKeyOf(date);
    return { key, date, active: active.has(key), isToday: key === todayKey, isFuture: date > todayStart };
  });
  const activeDays = days.filter((day) => day.active).length;
  const goal = profile.weeklyGoal.sessionsPerWeek;
  return { days, activeDays, goal, goalReached: activeDays >= goal };
}
