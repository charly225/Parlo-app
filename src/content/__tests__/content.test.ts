import { Lesson, ModulesFile } from '@/domain';

import { getContentCatalog, RAW_LESSONS, RAW_MODULES, validateContent } from '../index';

const clone = <T>(value: T): T => JSON.parse(JSON.stringify(value)) as T;

describe('bundled content', () => {
  it('modules.json matches the schema', () => {
    const parsed = ModulesFile.safeParse(RAW_MODULES);
    expect(parsed.error?.issues).toBeUndefined();
  });

  it.each(RAW_LESSONS.map((raw, index) => [index, raw] as const))('lesson #%i matches the schema', (_index, raw) => {
    const parsed = Lesson.safeParse(raw);
    expect(parsed.error?.issues).toBeUndefined();
  });

  // DATA-MODEL §5 writing rule: the canonical form goes in target/answer, variants in accepted.
  it('writes target and answer without ambiguous contraction or number > 100', () => {
    const AMBIGUOUS_CONTRACTION = /[a-z]['’][ds]\b/i;
    const offenders: string[] = [];
    for (const raw of RAW_LESSONS) {
      const lesson = Lesson.parse(raw);
      for (const exercise of lesson.exercises) {
        const text = exercise.type === 'complete' ? exercise.answer : exercise.target.text;
        const bigNumber = (text.match(/\d+/g) ?? []).some((digits) => Number(digits) > 100);
        if (AMBIGUOUS_CONTRACTION.test(text) || bigNumber) {
          offenders.push(`${lesson.id}/${exercise.id}: ${text}`);
        }
      }
    }
    expect(offenders).toEqual([]);
  });

  it('has no cross-reference error', () => {
    expect(validateContent(RAW_MODULES, RAW_LESSONS).errors).toEqual([]);
  });

  it('places the café lesson first in "Se débrouiller en voyage"', () => {
    const { modules, lessonsById } = getContentCatalog();
    expect(modules).toHaveLength(3);
    expect(modules[0]?.title).toBe('Se débrouiller en voyage');
    const firstLessonId = modules[0]?.lessonIds[0];
    expect(firstLessonId).toBe('m01-l01-cafe-london');
    expect(lessonsById.get(firstLessonId ?? '')?.accent).toBe('en-GB');
  });
});

describe('validateContent', () => {
  it('excludes an invalid lesson and reports it', () => {
    const broken = clone(RAW_LESSONS[0]) as { exercises: unknown[] };
    broken.exercises = [];
    const result = validateContent(RAW_MODULES, [broken, ...RAW_LESSONS.slice(1)]);
    expect(result.lessonsById.has('m01-l01-cafe-london')).toBe(false);
    expect(result.modules[0]?.lessonIds).toEqual(['m01-l02-hotel-problem']);
    expect(result.errors.length).toBeGreaterThan(0);
  });

  it('rejects a "complete" template without exactly one blank', () => {
    const lesson = clone(RAW_LESSONS[0]) as { exercises: Array<Record<string, unknown>> };
    const complete = lesson.exercises.find((exercise) => exercise.type === 'complete');
    if (complete === undefined) {
      throw new Error('fixture needs a complete exercise');
    }
    complete.template = 'No blank here.';
    expect(Lesson.safeParse(lesson).success).toBe(false);
  });

  it('reports a lesson not listed in any module', () => {
    const orphan = { ...(clone(RAW_LESSONS[1]) as object), id: 'orphan-lesson' };
    const result = validateContent(RAW_MODULES, [...RAW_LESSONS, orphan]);
    expect(result.errors).toContain('lesson orphan-lesson: not listed in any module');
    expect(result.lessonsById.has('orphan-lesson')).toBe(false);
  });

  it('reports a lesson whose moduleId does not match its module', () => {
    const moved = { ...(clone(RAW_LESSONS[1]) as object), moduleId: 'm02-work-introductions' };
    const result = validateContent(RAW_MODULES, [RAW_LESSONS[0], moved]);
    expect(result.modules[0]?.lessonIds).toEqual(['m01-l01-cafe-london']);
    expect(result.errors.some((error) => error.includes('moduleId'))).toBe(true);
  });
});
