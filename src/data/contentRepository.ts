import type { ContentCatalog } from '@/content';
import { getContentCatalog } from '@/content';
import type { Lesson } from '@/domain';

import type { ContentRepository } from './repositories';

/**
 * Content is bundled JSON in every environment, so mock and SQLite setups
 * share this implementation.
 */
export function createContentRepository(catalog: ContentCatalog = getContentCatalog()): ContentRepository {
  return {
    listModules: () => Promise.resolve(catalog.modules),
    getModule: (id) => Promise.resolve(catalog.modules.find((module) => module.id === id) ?? null),
    getLesson: (id) => Promise.resolve(catalog.lessonsById.get(id) ?? null),
    listLessonsByModule: (moduleId) => {
      const module = catalog.modules.find((candidate) => candidate.id === moduleId);
      const lessons = (module?.lessonIds ?? [])
        .map((lessonId) => catalog.lessonsById.get(lessonId))
        .filter((lesson): lesson is Lesson => lesson !== undefined);
      return Promise.resolve(lessons);
    },
  };
}
