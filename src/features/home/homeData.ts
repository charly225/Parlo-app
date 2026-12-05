import type { Repositories } from '@/data';
import type { Lesson, LessonProgress, Module, Session, UserProfile } from '@/domain';
import {
  activeDaysOf,
  computeModuleStatuses,
  computeStreak,
  getNextLesson,
  startOfLocalDay,
  type ModuleStatus,
} from '@/lib/progress';

/** Hero card: next lesson (rule 1), or the "Parcours à jour" state when there is none. */
export type HomeHero =
  | { kind: 'lesson'; lessonId: string; title: string; meta: string; accessibilityLabel: string }
  | { kind: 'up-to-date' };

export type HomeStreak = { days: number; unit: string; accessibilityLabel: string };

export type HomeModule = {
  id: string;
  /** "1. Se débrouiller en voyage". */
  label: string;
  status: ModuleStatus;
  /** Lesson opened on tap (rule 1 bis). null ⇒ the row is not pressable. */
  targetLessonId: string | null;
  accessibilityLabel: string;
  accessibilityHint: string | undefined;
};

export type HomeData = {
  greeting: string;
  levelLabel: string;
  /** null when the streak is 0 (badge hidden). */
  streak: HomeStreak | null;
  hero: HomeHero;
  dueCount: number;
  dueLabel: string;
  modules: HomeModule[];
};

export type HomeSelectionInput = {
  profile: UserProfile;
  /** Sessions up to today, for the streak. */
  sessions: readonly Session[];
  modules: readonly Module[];
  progress: readonly LessonProgress[];
  /** Lesson returned by getNextLesson, resolved from the content. */
  nextLesson: Lesson | null;
  dueCount: number;
  now: number;
};

export function greetingOf(displayName: string): string {
  const name = displayName.trim();
  return name === '' ? 'Bonjour !' : `Bonjour, ${name}`;
}

export function dueLabelOf(count: number): string {
  if (count === 0) {
    return 'Aucun mot à revoir';
  }
  return count === 1 ? '1 mot à revoir' : `${count} mots à revoir`;
}

function streakOf(days: number): HomeStreak | null {
  if (days === 0) {
    return null;
  }
  const unit = days === 1 ? 'jour' : 'jours';
  return { days, unit, accessibilityLabel: `Série de ${days} ${unit}` };
}

const STATUS_TEXT: Record<ModuleStatus, string> = {
  completed: 'terminé',
  'in-progress': 'en cours',
  locked: 'verrouillé',
  'coming-soon': 'bientôt disponible',
};

/** Rule 1 bis: next lesson not done, or the first lesson of a completed module. */
function targetLessonOf(module: Module, status: ModuleStatus, done: ReadonlySet<string>): string | null {
  switch (status) {
    case 'completed':
      return module.lessonIds[0] ?? null;
    case 'in-progress':
      return module.lessonIds.find((lessonId) => !done.has(lessonId)) ?? null;
    case 'locked':
    case 'coming-soon':
      return null;
  }
}

function selectModules(modules: readonly Module[], progress: readonly LessonProgress[]): HomeModule[] {
  const done = new Set(progress.map((row) => row.lessonId));
  const statuses = computeModuleStatuses(modules, progress);

  return modules.map((module, index): HomeModule => {
    const { status, completedLessons, totalLessons } = statuses[index];
    const position = index + 1;
    const lessonsText =
      status === 'in-progress' ? `, ${completedLessons} leçon${completedLessons > 1 ? 's' : ''} sur ${totalLessons}` : '';
    const targetLessonId = targetLessonOf(module, status, done);
    let accessibilityHint: string | undefined;
    if (targetLessonId !== null) {
      accessibilityHint = status === 'completed' ? 'Ouvre la première leçon du module' : 'Ouvre la prochaine leçon';
    }
    return {
      id: module.id,
      label: `${position}. ${module.title}`,
      status,
      targetLessonId,
      accessibilityLabel: `Module ${position}, ${module.title} : ${STATUS_TEXT[status]}${lessonsText}`,
      accessibilityHint,
    };
  });
}

function selectHero(lesson: Lesson | null): HomeHero {
  if (lesson === null) {
    return { kind: 'up-to-date' };
  }
  return {
    kind: 'lesson',
    lessonId: lesson.id,
    title: lesson.title,
    meta: `${lesson.scenarioLabel} • ${lesson.estimatedMinutes} min d'oral`,
    accessibilityLabel: `Commencer à parler : ${lesson.title}`,
  };
}

/** Pure: everything the Home screen displays, computed from repository data. */
export function selectHomeData(input: HomeSelectionInput): HomeData {
  return {
    greeting: greetingOf(input.profile.displayName),
    levelLabel: `Niveau ${input.profile.level}`,
    streak: streakOf(computeStreak(activeDaysOf(input.sessions), input.now)),
    hero: selectHero(input.nextLesson),
    dueCount: input.dueCount,
    dueLabel: dueLabelOf(input.dueCount),
    modules: selectModules(input.modules, input.progress),
  };
}

/** Reads the repositories, then derives the Home data with src/lib (no React). */
export async function loadHomeData(repositories: Repositories, now: number): Promise<HomeData> {
  const [profile, sessions, modules, progress, dueCount] = await Promise.all([
    repositories.profile.get(),
    // The streak can go back indefinitely: every session up to the end of today.
    repositories.sessions.listBetween(0, startOfLocalDay(now, 1)),
    repositories.content.listModules(),
    repositories.progress.listAll(),
    repositories.flashcards.countDue(now),
  ]);
  const next = getNextLesson(modules, progress);
  const nextLesson = next === null ? null : await repositories.content.getLesson(next.lessonId);

  return selectHomeData({ profile, sessions, modules, progress, nextLesson, dueCount, now });
}
