import type {
  Exchange,
  ExerciseResult,
  FreeSpeakSession,
  LessonProgress,
  LessonSession,
  Module,
  PhrasingImprovement,
} from '@/domain';

/** Local time (device time zone): the progress rules work on local calendar days. */
export const at = (year: number, month: number, day: number, hour = 12, minute = 0): number =>
  new Date(year, month - 1, day, hour, minute).getTime();

let counter = 0;
const nextId = (prefix: string): string => {
  counter += 1;
  return `${prefix}-${counter}`;
};

export function result(overrides: Partial<ExerciseResult> = {}): ExerciseResult {
  return {
    exerciseId: nextId('ex'),
    status: 'passed',
    attempts: 1,
    transcript: 'text',
    inputMode: 'voice',
    score: 1,
    words: [],
    answerRevealed: false,
    ...overrides,
  };
}

export function lessonSession(startedAt: number, overrides: Partial<LessonSession> = {}): LessonSession {
  return {
    id: nextId('session'),
    kind: 'lesson',
    lessonId: 'm01-l01-cafe-london',
    startedAt,
    endedAt: startedAt + 300_000,
    status: 'completed',
    speakingMs: 60_000,
    wordsSpoken: 20,
    improvements: [],
    addedWordIds: [],
    clarity: 1,
    results: [result()],
    ...overrides,
  };
}

export function userMessage(text: string, correction?: PhrasingImprovement): Exchange {
  return { id: nextId('msg'), role: 'user', text, inputMode: 'voice', correction, at: 0 };
}

export function mayaMessage(text: string): Exchange {
  return { id: nextId('msg'), role: 'maya', text, translationFr: 'traduction', at: 0 };
}

export function freeSpeakSession(startedAt: number, overrides: Partial<FreeSpeakSession> = {}): FreeSpeakSession {
  return {
    id: nextId('session'),
    kind: 'free-speak',
    startedAt,
    endedAt: startedAt + 300_000,
    status: 'completed',
    speakingMs: 60_000,
    wordsSpoken: 20,
    improvements: [],
    addedWordIds: [],
    clarity: null,
    exchanges: [mayaMessage('Hi!'), userMessage('Hello')],
    ...overrides,
  };
}

export const modules: Module[] = [
  { id: 'm1', title: 'Module 1', level: 'A2', lessonIds: ['l1', 'l2'] },
  { id: 'm2', title: 'Module 2', level: 'A2', lessonIds: ['l3'] },
  { id: 'm3', title: 'Module 3', level: 'B1', lessonIds: [] },
  { id: 'm4', title: 'Module 4', level: 'B1', lessonIds: ['l4'] },
];

export const done = (...lessonIds: string[]): LessonProgress[] =>
  lessonIds.map((lessonId) => ({
    lessonId,
    firstCompletedAt: 0,
    lastCompletedAt: 0,
    bestScore: 1,
    completions: 1,
  }));
