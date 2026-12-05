import { createMockRepositories, createSeed } from '@/data/mock';
import { DEFAULT_PROFILE, type Lesson, type LessonProgress, type Module, type Session } from '@/domain';

import { dueLabelOf, greetingOf, loadHomeData, selectHomeData, type HomeSelectionInput } from '../homeData';

// Local noon: the streak works on local calendar days.
const NOW = new Date(2026, 11, 5, 12, 0).getTime();
const DAY = 24 * 60 * 60 * 1000;

const done = (...lessonIds: string[]): LessonProgress[] =>
  lessonIds.map((lessonId) => ({ lessonId, firstCompletedAt: 0, lastCompletedAt: 0, bestScore: 1, completions: 1 }));

const modules: Module[] = [
  { id: 'm1', title: 'Voyage', level: 'A2', lessonIds: ['l1', 'l2'] },
  { id: 'm2', title: 'Travail', level: 'A2', lessonIds: ['l3', 'l4'] },
  { id: 'm3', title: 'Réunions', level: 'B1', lessonIds: ['l5'] },
  { id: 'm4', title: 'À venir', level: 'B1', lessonIds: [] },
];

const completedLessonSession = (startedAt: number): Session => ({
  id: `s-${startedAt}`,
  kind: 'lesson',
  lessonId: 'l1',
  startedAt,
  endedAt: startedAt + 60_000,
  status: 'completed',
  speakingMs: 0,
  wordsSpoken: 0,
  improvements: [],
  addedWordIds: [],
  clarity: null,
  results: [],
});

const input = (overrides: Partial<HomeSelectionInput> = {}): HomeSelectionInput => ({
  profile: DEFAULT_PROFILE,
  sessions: [],
  modules,
  progress: [],
  nextLesson: null,
  dueCount: 0,
  now: NOW,
  ...overrides,
});

describe('loadHomeData with the mock seed', () => {
  it('derives every block of the Home screen', async () => {
    const data = await loadHomeData(createMockRepositories(createSeed(NOW)), NOW);

    expect(data.greeting).toBe('Bonjour !');
    expect(data.levelLabel).toBe('Niveau A2');
    // Lesson yesterday + free-speak 2 days ago; the empty abandoned session 3 days ago does not count.
    expect(data.streak).toEqual({ days: 2, unit: 'jours', accessibilityLabel: 'Série de 2 jours' });
    // The café lesson is done: next is the hotel lesson of the same module.
    expect(data.hero).toEqual({
      kind: 'lesson',
      lessonId: 'm01-l02-hotel-problem',
      title: "Gérer un imprévu à l'hôtel",
      meta: "À la réception • 5 min d'oral",
      accessibilityLabel: "Commencer à parler : Gérer un imprévu à l'hôtel",
    });
    expect(data.dueCount).toBe(3);
    expect(data.dueLabel).toBe('3 mots à revoir');
    expect(data.modules.map(({ label, status, targetLessonId }) => ({ label, status, targetLessonId }))).toEqual([
      { label: '1. Se débrouiller en voyage', status: 'in-progress', targetLessonId: 'm01-l02-hotel-problem' },
      { label: '2. Se présenter au travail', status: 'coming-soon', targetLessonId: null },
      { label: '3. Donner son avis en réunion', status: 'coming-soon', targetLessonId: null },
    ]);
    expect(data.modules[0]?.accessibilityLabel).toBe('Module 1, Se débrouiller en voyage : en cours, 1 leçon sur 2');
  });

  it('shows the up-to-date hero once every available lesson is done', async () => {
    const repositories = createMockRepositories(createSeed(NOW));
    await repositories.progress.recordCompletion('m01-l02-hotel-problem', 0.9, NOW);

    const data = await loadHomeData(repositories, NOW);

    expect(data.hero).toEqual({ kind: 'up-to-date' });
    // A completed module reopens its first lesson.
    expect(data.modules[0]).toMatchObject({ status: 'completed', targetLessonId: 'm01-l01-cafe-london' });
  });

  it('updates the due count after a reload', async () => {
    const repositories = createMockRepositories(createSeed(NOW));
    // Mastered card due in 20 days: once that time has passed, every card is due.
    expect((await loadHomeData(repositories, NOW + 21 * DAY)).dueLabel).toBe('5 mots à revoir');
  });
});

describe('selectHomeData', () => {
  it('greets by name, or with "Bonjour !" when the name is empty', () => {
    expect(greetingOf('')).toBe('Bonjour !');
    expect(greetingOf('   ')).toBe('Bonjour !');
    expect(greetingOf(' Alex ')).toBe('Bonjour, Alex');
    expect(selectHomeData(input({ profile: { ...DEFAULT_PROFILE, displayName: 'Alex', level: 'B1' } }))).toMatchObject({
      greeting: 'Bonjour, Alex',
      levelLabel: 'Niveau B1',
    });
  });

  it('hides the streak at 0 and uses the singular for 1 day', () => {
    expect(selectHomeData(input()).streak).toBeNull();
    expect(selectHomeData(input({ sessions: [completedLessonSession(NOW - 60_000)] })).streak).toEqual({
      days: 1,
      unit: 'jour',
      accessibilityLabel: 'Série de 1 jour',
    });
  });

  it('labels the due cards', () => {
    expect(dueLabelOf(0)).toBe('Aucun mot à revoir');
    expect(dueLabelOf(1)).toBe('1 mot à revoir');
    expect(dueLabelOf(12)).toBe('12 mots à revoir');
  });

  it('builds the hero from the next lesson', () => {
    const lesson = { id: 'l2', title: 'Titre', scenarioLabel: 'Au café', estimatedMinutes: 4 } as Lesson;
    expect(selectHomeData(input({ nextLesson: lesson })).hero).toMatchObject({
      kind: 'lesson',
      lessonId: 'l2',
      meta: "Au café • 4 min d'oral",
    });
    expect(selectHomeData(input({ nextLesson: null })).hero).toEqual({ kind: 'up-to-date' });
  });

  it('gives each module its 4 states and the lesson opened on tap', () => {
    const result = selectHomeData(input({ progress: done('l1', 'l2', 'l4') })).modules;

    expect(result.map(({ status, targetLessonId }) => [status, targetLessonId])).toEqual([
      ['completed', 'l1'], // completed ⇒ first lesson
      ['in-progress', 'l3'], // next lesson not done, whatever the order of completion
      ['locked', null],
      ['coming-soon', null],
    ]);
    expect(result.map((module) => module.accessibilityHint)).toEqual([
      'Ouvre la première leçon du module',
      'Ouvre la prochaine leçon',
      undefined,
      undefined,
    ]);
    expect(result[2]?.accessibilityLabel).toBe('Module 3, Réunions : verrouillé');
    expect(result[3]?.accessibilityLabel).toBe('Module 4, À venir : bientôt disponible');
  });
});
