import { computeModuleStatuses, getNextLesson } from '..';

import { done, modules } from './fixtures';

const statusesOf = (...lessonIds: string[]): string[] =>
  computeModuleStatuses(modules, done(...lessonIds)).map((module) => module.status);

describe('computeModuleStatuses', () => {
  it('starts with the first module in progress and the others locked', () => {
    expect(statusesOf()).toEqual(['in-progress', 'locked', 'coming-soon', 'locked']);
  });

  it('keeps a module in progress while a lesson is left (no score needed, any order)', () => {
    expect(statusesOf('l2')).toEqual(['in-progress', 'locked', 'coming-soon', 'locked']);
  });

  it('unlocks the next module when every lesson of the previous one is done', () => {
    expect(statusesOf('l1', 'l2')).toEqual(['completed', 'in-progress', 'coming-soon', 'locked']);
  });

  it('never completes an empty module, which keeps the following ones locked', () => {
    expect(statusesOf('l1', 'l2', 'l3')).toEqual(['completed', 'completed', 'coming-soon', 'locked']);
    // Even if a later lesson was somehow done, the module stays locked behind the empty one
    expect(statusesOf('l1', 'l2', 'l3', 'l4')).toEqual(['completed', 'completed', 'coming-soon', 'locked']);
  });

  it('marks an empty first module as coming soon', () => {
    const result = computeModuleStatuses([{ id: 'm0', title: 'Vide', level: 'A1', lessonIds: [] }], []);
    expect(result).toEqual([{ moduleId: 'm0', status: 'coming-soon', completedLessons: 0, totalLessons: 0 }]);
  });

  it('counts completed lessons and ignores unknown progress rows', () => {
    const [first] = computeModuleStatuses(modules, done('l1', 'unknown'));
    expect(first).toEqual({ moduleId: 'm1', status: 'in-progress', completedLessons: 1, totalLessons: 2 });
  });

  it('returns an empty list without modules', () => {
    expect(computeModuleStatuses([], done('l1'))).toEqual([]);
  });
});

describe('getNextLesson', () => {
  it('returns the first lesson of the first module at the start', () => {
    expect(getNextLesson(modules, [])).toEqual({ moduleId: 'm1', lessonId: 'l1' });
  });

  it('returns the first lesson not done of the active module', () => {
    expect(getNextLesson(modules, done('l1'))).toEqual({ moduleId: 'm1', lessonId: 'l2' });
    expect(getNextLesson(modules, done('l2'))).toEqual({ moduleId: 'm1', lessonId: 'l1' });
  });

  it('moves to the next module', () => {
    expect(getNextLesson(modules, done('l1', 'l2'))).toEqual({ moduleId: 'm2', lessonId: 'l3' });
  });

  it('returns null when the next module is coming soon', () => {
    expect(getNextLesson(modules, done('l1', 'l2', 'l3'))).toBeNull();
  });

  it('returns null when every lesson is done', () => {
    const allAvailable = modules.filter((module) => module.id !== 'm3');
    expect(getNextLesson(allAvailable, done('l1', 'l2', 'l3', 'l4'))).toBeNull();
    expect(computeModuleStatuses(allAvailable, done('l1', 'l2', 'l3', 'l4')).every((m) => m.status === 'completed')).toBe(
      true,
    );
  });

  it('returns null without modules', () => {
    expect(getNextLesson([], [])).toBeNull();
  });
});
