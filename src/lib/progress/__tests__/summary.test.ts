import { Improvement, type PhrasingImprovement } from '@/domain';

import { computeClarity, selectImprovements } from '..';

import { at, freeSpeakSession, lessonSession, mayaMessage, result, userMessage } from './fixtures';

const day = at(2026, 12, 5);

describe('computeClarity (rule 9)', () => {
  it('is null without results', () => {
    expect(computeClarity([])).toBeNull();
  });

  it('averages the attempted exercises only', () => {
    expect(
      computeClarity([
        result({ score: 1 }),
        result({ status: 'needs-work', attempts: 2, score: 0.5 }),
        result({ status: 'skipped', attempts: 0, score: 0, transcript: null, inputMode: null }),
        result({ status: 'skipped', attempts: 1, score: 0 }),
      ]),
    ).toBe(0.75);
  });

  it('is null when every exercise was skipped', () => {
    expect(computeClarity([result({ status: 'skipped', attempts: 0, score: 0 })])).toBeNull();
  });
});

describe('selectImprovements (rule 14)', () => {
  const correction = (wrong: string, right: string): PhrasingImprovement => ({
    kind: 'phrasing',
    wrong,
    right,
    explanationFr: 'explication',
  });

  it('returns nothing for a perfect lesson', () => {
    expect(selectImprovements(lessonSession(day))).toEqual([]);
  });

  it('picks the words of the lowest-scoring exercises, "improve" before "missing"', () => {
    const session = lessonSession(day, {
      results: [
        result({
          score: 0.75,
          words: [
            { word: 'Card,', status: 'missing' },
            { word: 'please.', status: 'correct' },
          ],
        }),
        result({
          status: 'needs-work',
          attempts: 2,
          score: 0.5,
          words: [
            { word: 'The', status: 'correct' },
            { word: 'air', status: 'missing' },
            { word: 'conditioning', status: 'improve' },
          ],
        }),
      ],
    });
    const improvements = selectImprovements(session);
    expect(improvements).toEqual([
      { kind: 'pronunciation', word: 'conditioning' },
      { kind: 'pronunciation', word: 'air' },
    ]);
    expect(() => improvements.forEach((item) => Improvement.parse(item))).not.toThrow();
  });

  it('strips punctuation and deduplicates words', () => {
    const session = lessonSession(day, {
      results: [
        result({ score: 0.5, words: [{ word: 'please.', status: 'improve' }] }),
        result({ score: 0.5, words: [{ word: 'Please?', status: 'improve' }, { word: 'room', status: 'missing' }] }),
      ],
    });
    expect(selectImprovements(session)).toEqual([
      { kind: 'pronunciation', word: 'please' },
      { kind: 'pronunciation', word: 'room' },
    ]);
  });

  it('returns at most 2 improvements', () => {
    const session = lessonSession(day, {
      results: [
        result({
          score: 0,
          words: ['one', 'two', 'three'].map((word) => ({ word, status: 'missing' as const })),
        }),
      ],
    });
    expect(selectImprovements(session)).toHaveLength(2);
  });

  it("puts Maya's phrasing corrections first, deduplicated", () => {
    const session = freeSpeakSession(day, {
      exchanges: [
        mayaMessage('Hi!'),
        userMessage('I am agree', correction('I am agree', 'I agree')),
        mayaMessage('Great.'),
        userMessage('I am agree', correction('I am agree.', 'I agree')),
        userMessage('He have', correction('He have', 'He has')),
        userMessage('Since 2 years', correction('Since 2 years', 'For 2 years')),
      ],
    });
    expect(selectImprovements(session)).toEqual([correction('I am agree', 'I agree'), correction('He have', 'He has')]);
  });

  it('returns nothing for a free-speak session without correction', () => {
    expect(selectImprovements(freeSpeakSession(day))).toEqual([]);
  });
});
