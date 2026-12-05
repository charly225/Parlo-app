import {
  createInitialSrsState,
  DEFAULT_PROFILE,
  type ExerciseResult,
  type Flashcard,
  type LessonProgress,
  type ReviewLog,
  type Session,
  type SrsState,
  type UserProfile,
  type Word,
  type WordDefinition,
} from '@/domain';

/** Full in-memory state of the mock repositories. */
export type MockState = {
  profile: UserProfile;
  words: Word[];
  flashcards: Flashcard[];
  reviewLogs: ReviewLog[];
  sessions: Session[];
  progress: LessonProgress[];
  definitions: WordDefinition[];
};

export function createEmptyState(): MockState {
  return {
    profile: DEFAULT_PROFILE,
    words: [],
    flashcards: [],
    reviewLogs: [],
    sessions: [],
    progress: [],
    definitions: [],
  };
}

const MINUTE = 60_000;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;

const CAFE_LESSON_ID = 'm01-l01-cafe-london';

function reviewedSrs(params: {
  now: number;
  state: SrsState['state'];
  stabilityDays: number;
  dueInMs: number;
  reps: number;
  lapses?: number;
}): SrsState {
  const due = params.now + params.dueInMs;
  const scheduledDays = Math.max(0, Math.round(params.dueInMs / DAY));
  return {
    state: params.state,
    due,
    stability: params.stabilityDays,
    difficulty: 5,
    scheduledDays,
    learningSteps: 0,
    reps: params.reps,
    lapses: params.lapses ?? 0,
    lastReview: due - scheduledDays * DAY - HOUR,
  };
}

function passed(exerciseId: string, transcript: string, score: number): ExerciseResult {
  return {
    exerciseId,
    status: 'passed',
    attempts: 1,
    transcript,
    inputMode: 'voice',
    score,
    words: transcript.split(' ').map((word) => ({ word, status: 'correct' })),
    answerRevealed: false,
  };
}

/**
 * Demo data relative to `now`: café lesson done yesterday, a free-speak
 * session 2 days ago, an empty abandoned session 3 days ago, 5 saved words
 * covering every filter and mastery level (3 of them due now).
 */
export function createSeed(now: number): MockState {
  const lessonStart = now - DAY;
  const freeSpeakStart = now - 2 * DAY;

  const words: Word[] = [
    {
      id: 'w-would-like',
      text: 'I would like',
      translationFr: 'je voudrais',
      phoneticFr: '/aï woud laïk/',
      ipa: '/aɪ wʊd laɪk/',
      example: 'I would like a coffee, please.',
      source: { kind: 'lesson', lessonId: CAFE_LESSON_ID },
      createdAt: lessonStart + 6 * MINUTE,
    },
    {
      id: 'w-take-away',
      text: 'take away',
      translationFr: 'à emporter',
      phoneticFr: '/téïk e-ouéï/',
      ipa: '/teɪk əˈweɪ/',
      example: 'Eat in or take away?',
      source: { kind: 'lesson', lessonId: CAFE_LESSON_ID },
      createdAt: lessonStart + 5 * MINUTE,
    },
    {
      id: 'w-eventually',
      text: 'eventually',
      translationFr: 'finalement, à la longue',
      phoneticFr: '/i-vèn-tchou-a-li/',
      ipa: '/ɪˈventʃuəli/',
      example: 'Eventually, I found a job in London.',
      falseFriendNoteFr: 'Ne veut pas dire « éventuellement » (qui se dit « possibly »).',
      source: { kind: 'free-speak', sessionId: 's-seed-free-speak' },
      createdAt: freeSpeakStart + 9 * MINUTE,
    },
    {
      id: 'w-mostly',
      text: 'mostly',
      translationFr: 'surtout, principalement',
      phoneticFr: '/mowst-li/',
      ipa: '/ˈmoʊstli/',
      example: 'I mostly work from home.',
      source: { kind: 'free-speak', sessionId: 's-seed-free-speak' },
      createdAt: freeSpeakStart + 8 * MINUTE,
    },
    {
      id: 'w-actually',
      text: 'actually',
      translationFr: 'en fait, à vrai dire',
      phoneticFr: '/ak-tchou-li/',
      ipa: '/ˈæktʃuəli/',
      example: 'Actually, I prefer tea.',
      falseFriendNoteFr: 'Ne veut pas dire « actuellement » (qui se dit « currently »).',
      source: { kind: 'free-speak', sessionId: 's-seed-free-speak' },
      createdAt: freeSpeakStart + 7 * MINUTE,
    },
  ];

  const flashcards: Flashcard[] = [
    // New card, due now.
    { id: 'c-would-like', wordId: 'w-would-like', srs: createInitialSrsState(lessonStart + 6 * MINUTE), createdAt: lessonStart + 6 * MINUTE },
    // Learning (1 bar), overdue.
    {
      id: 'c-take-away',
      wordId: 'w-take-away',
      srs: reviewedSrs({ now, state: 'learning', stabilityDays: 2, dueInMs: -2 * HOUR, reps: 1 }),
      createdAt: lessonStart + 5 * MINUTE,
    },
    // Familiar (2 bars), not due.
    {
      id: 'c-eventually',
      wordId: 'w-eventually',
      srs: reviewedSrs({ now, state: 'review', stabilityDays: 8, dueInMs: 3 * DAY, reps: 3 }),
      createdAt: freeSpeakStart + 9 * MINUTE,
    },
    // Mastered (3 bars), not due.
    {
      id: 'c-mostly',
      wordId: 'w-mostly',
      srs: reviewedSrs({ now, state: 'review', stabilityDays: 30, dueInMs: 20 * DAY, reps: 5 }),
      createdAt: freeSpeakStart + 8 * MINUTE,
    },
    // Familiar (2 bars), due 1 hour ago.
    {
      id: 'c-actually',
      wordId: 'w-actually',
      srs: reviewedSrs({ now, state: 'review', stabilityDays: 10, dueInMs: -HOUR, reps: 4, lapses: 1 }),
      createdAt: freeSpeakStart + 7 * MINUTE,
    },
  ];

  const reviewLogs: ReviewLog[] = [
    {
      id: 'r-actually-1',
      cardId: 'c-actually',
      rating: 'good',
      state: 'review',
      due: now - 11 * DAY,
      stability: 4,
      difficulty: 5,
      scheduledDays: 4,
      learningSteps: 0,
      reviewedAt: now - 11 * DAY,
    },
  ];

  const sessions: Session[] = [
    {
      id: 's-seed-empty-abandon',
      kind: 'free-speak',
      startedAt: now - 3 * DAY,
      endedAt: now - 3 * DAY + MINUTE,
      status: 'partial',
      speakingMs: 0,
      wordsSpoken: 0,
      clarity: null,
      improvements: [],
      addedWordIds: [],
      exchanges: [],
    },
    {
      id: 's-seed-free-speak',
      kind: 'free-speak',
      startedAt: freeSpeakStart,
      endedAt: freeSpeakStart + 10 * MINUTE,
      status: 'completed',
      speakingMs: 4 * MINUTE,
      wordsSpoken: 58,
      clarity: null,
      improvements: [
        {
          kind: 'phrasing',
          wrong: 'I am agree with you.',
          right: 'I agree with you.',
          explanationFr: "En anglais, « agree » est un verbe : pas besoin de « am ».",
        },
      ],
      addedWordIds: ['w-actually', 'w-mostly', 'w-eventually'],
      exchanges: [
        {
          id: 'x1',
          role: 'maya',
          text: 'Hi! How was your weekend?',
          translationFr: "Salut ! Comment s'est passé ton week-end ?",
          at: freeSpeakStart,
        },
        {
          id: 'x2',
          role: 'user',
          text: 'It was good. I mostly stayed at home.',
          inputMode: 'voice',
          at: freeSpeakStart + MINUTE,
        },
        {
          id: 'x3',
          role: 'maya',
          text: 'Sounds relaxing! Do you think staying home is the best way to rest?',
          translationFr: 'Ça a l’air reposant ! Tu penses que rester chez soi est le meilleur moyen de se reposer ?',
          at: freeSpeakStart + 2 * MINUTE,
        },
        {
          id: 'x4',
          role: 'user',
          text: 'I am agree with you. Actually, I love it.',
          inputMode: 'voice',
          correction: {
            kind: 'phrasing',
            wrong: 'I am agree with you.',
            right: 'I agree with you.',
            explanationFr: "En anglais, « agree » est un verbe : pas besoin de « am ».",
          },
          at: freeSpeakStart + 3 * MINUTE,
        },
      ],
    },
    {
      id: 's-seed-lesson-cafe',
      kind: 'lesson',
      lessonId: CAFE_LESSON_ID,
      startedAt: lessonStart,
      endedAt: lessonStart + 7 * MINUTE,
      status: 'completed',
      speakingMs: 3 * MINUTE,
      wordsSpoken: 31,
      // Mean of the 5 diff scores (the skipped exercise has none).
      clarity: 0.96,
      improvements: [{ kind: 'pronunciation', word: 'please', ipa: '/pliːz/' }],
      addedWordIds: ['w-take-away', 'w-would-like'],
      results: [
        passed('ex1', 'Hi good morning', 1),
        {
          exerciseId: 'ex2',
          status: 'passed',
          attempts: 2,
          transcript: 'I would like a coffee piece',
          inputMode: 'voice',
          score: 0.83,
          words: [
            { word: 'I', status: 'correct' },
            { word: 'would', status: 'correct' },
            { word: 'like', status: 'correct' },
            { word: 'a', status: 'correct' },
            { word: 'coffee', status: 'correct' },
            { word: 'please', status: 'improve' },
          ],
          answerRevealed: true,
        },
        passed('ex3', 'A large one please', 1),
        passed('ex4', 'Take away please', 0.95),
        passed('ex5', 'Card please', 1),
        {
          exerciseId: 'ex6',
          status: 'skipped',
          attempts: 0,
          transcript: null,
          inputMode: null,
          score: 0,
          words: [],
          answerRevealed: false,
        },
      ],
    },
  ];

  const progress: LessonProgress[] = [
    {
      lessonId: CAFE_LESSON_ID,
      firstCompletedAt: lessonStart + 7 * MINUTE,
      lastCompletedAt: lessonStart + 7 * MINUTE,
      bestScore: 0.8,
      completions: 1,
    },
  ];

  const definitions: WordDefinition[] = [
    {
      term: 'actually',
      text: 'actually',
      translationFr: 'en fait, à vrai dire',
      phoneticFr: '/ak-tchou-li/',
      ipa: '/ˈæktʃuəli/',
      example: 'Actually, I prefer tea.',
      falseFriendNoteFr: 'Ne veut pas dire « actuellement » (qui se dit « currently »).',
      fetchedAt: freeSpeakStart + 7 * MINUTE,
    },
  ];

  return {
    profile: DEFAULT_PROFILE,
    words,
    flashcards,
    reviewLogs,
    sessions,
    progress,
    definitions,
  };
}
