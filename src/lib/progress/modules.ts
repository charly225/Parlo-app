import type { LessonProgress, Module } from '@/domain';

/**
 * completed: every lesson done. in-progress: unlocked, lessons left (the active module).
 * locked: previous module not completed. coming-soon: no lesson yet (never completed,
 * behaves as locked and keeps the following modules locked).
 */
export type ModuleStatus = 'completed' | 'in-progress' | 'locked' | 'coming-soon';

export type ModuleProgress = {
  moduleId: string;
  status: ModuleStatus;
  completedLessons: number;
  totalLessons: number;
};

export type NextLesson = {
  moduleId: string;
  lessonId: string;
};

const completedLessonIds = (progress: readonly LessonProgress[]): Set<string> =>
  new Set(progress.map((item) => item.lessonId));

/** Rules 2–3: a module unlocks when the previous one is completed. The first module is always unlocked. */
export function computeModuleStatuses(
  modules: readonly Module[],
  progress: readonly LessonProgress[],
): ModuleProgress[] {
  const done = completedLessonIds(progress);
  let previousCompleted = true;

  return modules.map((module): ModuleProgress => {
    const totalLessons = module.lessonIds.length;
    const completedLessons = module.lessonIds.filter((lessonId) => done.has(lessonId)).length;
    let status: ModuleStatus;
    if (totalLessons === 0) {
      status = 'coming-soon';
    } else if (!previousCompleted) {
      status = 'locked';
    } else {
      status = completedLessons === totalLessons ? 'completed' : 'in-progress';
    }
    previousCompleted = status === 'completed';
    return { moduleId: module.id, status, completedLessons, totalLessons };
  });
}

/**
 * Rule 1: first lesson not done of the active (in-progress) module.
 * null when there is none: every available lesson is done, or the next module is coming soon.
 */
export function getNextLesson(modules: readonly Module[], progress: readonly LessonProgress[]): NextLesson | null {
  const done = completedLessonIds(progress);
  const statuses = computeModuleStatuses(modules, progress);
  const active = modules.find((_module, index) => statuses[index].status === 'in-progress');
  const lessonId = active?.lessonIds.find((id) => !done.has(id));
  return active === undefined || lessonId === undefined ? null : { moduleId: active.id, lessonId };
}
