import type { Session } from '@/domain';

import { dayKeyOf, startOfLocalDay, type DayKey } from './dates';

/**
 * Rule 11: a session counts for the day when it is completed, or partial with
 * at least one exercise result (lesson) or one learner message (free-speak).
 * A session counts for the local day it started.
 */
export function sessionCountsForStreak(session: Session): boolean {
  if (session.status === 'completed') {
    return true;
  }
  if (session.status === 'in-progress') {
    return false;
  }
  return session.kind === 'lesson'
    ? session.results.length > 0
    : session.exchanges.some((exchange) => exchange.role === 'user');
}

/** Local days with at least one session that counts (rule 11). */
export function activeDaysOf(sessions: readonly Session[]): Set<DayKey> {
  return new Set(sessions.filter(sessionCountsForStreak).map((session) => dayKeyOf(session.startedAt)));
}

/**
 * Number of consecutive active days ending today. Today not practiced yet does
 * not break the streak: counting then starts from yesterday.
 */
export function computeStreak(activeDays: ReadonlySet<DayKey>, today: number): number {
  let offset = activeDays.has(dayKeyOf(today)) ? 0 : -1;
  let streak = 0;
  while (activeDays.has(dayKeyOf(startOfLocalDay(today, offset)))) {
    streak += 1;
    offset -= 1;
  }
  return streak;
}
