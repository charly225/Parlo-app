import { Lesson, ModulesFile, type Module } from '@/domain';

import cafeLondon from './lessons/m01-l01-cafe-london.json';
import hotelProblem from './lessons/m01-l02-hotel-problem.json';
import modulesFile from './modules.json';

/**
 * Static registry: every lesson JSON must be imported here (Metro cannot
 * import files dynamically). Validated once with Zod, then cached.
 */
export const RAW_LESSONS: readonly unknown[] = [cafeLondon, hotelProblem];
export const RAW_MODULES: unknown = modulesFile;

export type ContentCatalog = {
  /** Path order. lessonIds only reference valid lessons. */
  modules: Module[];
  lessonsById: ReadonlyMap<string, Lesson>;
};

export type ContentValidationResult = ContentCatalog & {
  /** Human-readable problems. Empty when all content is valid. */
  errors: string[];
};

function formatZodIssues(error: { issues: ReadonlyArray<{ path: PropertyKey[]; message: string }> }): string {
  return error.issues.map((issue) => `${issue.path.map(String).join('.') || '(root)'}: ${issue.message}`).join('; ');
}

/**
 * Pure validation of raw content. Invalid lessons are excluded and reported;
 * modules keep only the lessons that resolved.
 */
export function validateContent(rawModules: unknown, rawLessons: readonly unknown[]): ContentValidationResult {
  const errors: string[] = [];

  const lessonsById = new Map<string, Lesson>();
  rawLessons.forEach((raw, index) => {
    const parsed = Lesson.safeParse(raw);
    if (!parsed.success) {
      errors.push(`lesson #${index}: ${formatZodIssues(parsed.error)}`);
      return;
    }
    if (lessonsById.has(parsed.data.id)) {
      errors.push(`lesson ${parsed.data.id}: duplicate id`);
      return;
    }
    lessonsById.set(parsed.data.id, parsed.data);
  });

  const parsedModules = ModulesFile.safeParse(rawModules);
  if (!parsedModules.success) {
    errors.push(`modules.json: ${formatZodIssues(parsedModules.error)}`);
    return { modules: [], lessonsById: new Map(), errors };
  }

  const listedLessonIds = new Set<string>();
  const modules = parsedModules.data.modules.map((module) => {
    const lessonIds = module.lessonIds.filter((lessonId) => {
      if (listedLessonIds.has(lessonId)) {
        errors.push(`module ${module.id}: lesson ${lessonId} is listed more than once`);
        return false;
      }
      listedLessonIds.add(lessonId);
      const lesson = lessonsById.get(lessonId);
      if (lesson === undefined) {
        errors.push(`module ${module.id}: lesson ${lessonId} is missing or invalid`);
        return false;
      }
      if (lesson.moduleId !== module.id) {
        errors.push(`lesson ${lessonId}: moduleId is ${lesson.moduleId} but it is listed in ${module.id}`);
        return false;
      }
      return true;
    });
    return { ...module, lessonIds };
  });

  // Orphan lessons would be unreachable from the path.
  const reachable = new Map<string, Lesson>();
  for (const [lessonId, lesson] of lessonsById) {
    if (listedLessonIds.has(lessonId) && modules.some((module) => module.lessonIds.includes(lessonId))) {
      reachable.set(lessonId, lesson);
    } else if (!listedLessonIds.has(lessonId)) {
      errors.push(`lesson ${lessonId}: not listed in any module`);
    }
  }

  return { modules, lessonsById: reachable, errors };
}

let cache: ContentCatalog | null = null;

/**
 * Validated content, computed once. In development any content error throws
 * so it is fixed immediately; in production broken lessons are excluded and
 * the UI shows its "contenu indisponible" state for them.
 */
export function getContentCatalog(): ContentCatalog {
  if (cache !== null) {
    return cache;
  }
  const result = validateContent(RAW_MODULES, RAW_LESSONS);
  if (result.errors.length > 0 && __DEV__) {
    throw new Error(`Invalid lesson content:\n- ${result.errors.join('\n- ')}`);
  }
  cache = { modules: result.modules, lessonsById: result.lessonsById };
  return cache;
}
