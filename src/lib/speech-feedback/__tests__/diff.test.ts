import { WordFeedback } from '@/domain';

import { levenshtein, relativeDistance, scoreDiff, wordDiff } from '..';

const statuses = (feedback: WordFeedback[]): string[] => feedback.map((item) => `${item.word}:${item.status}`);

describe('levenshtein', () => {
  it.each([
    ['', '', 0],
    ['', 'abc', 3],
    ['abc', '', 3],
    ['same', 'same', 0],
    ['kitten', 'sitting', 3],
    ['flat', 'flap', 1],
    ['please', 'plese', 1],
    ['abc', 'cba', 2],
  ])('levenshtein(%s, %s) = %d', (a, b, distance) => {
    expect(levenshtein(a, b)).toBe(distance);
    expect(levenshtein(b, a)).toBe(distance);
  });

  it('relativeDistance divides by the longest length', () => {
    expect(relativeDistance('flat', 'flap')).toBe(0.25);
    expect(relativeDistance('', '')).toBe(0);
    expect(relativeDistance('abc', 'xyz')).toBe(1);
  });
});

describe('wordDiff', () => {
  it('marks every word correct for an exact match, ignoring case and punctuation', () => {
    const feedback = wordDiff('hi good morning', 'Hi, good morning!');
    expect(statuses(feedback)).toEqual(['Hi,:correct', 'good:correct', 'morning!:correct']);
    expect(() => feedback.forEach((item) => WordFeedback.parse(item))).not.toThrow();
  });

  it('marks a close word as "improve" and a far word as "missing"', () => {
    expect(statuses(wordDiff('a large one plese', 'A large one, please.'))).toEqual([
      'A:correct',
      'large:correct',
      'one,:correct',
      'please.:improve',
    ]);
    expect(statuses(wordDiff('a cat white', 'a flat white'))).toEqual(['a:correct', 'flat:missing', 'white:correct']);
  });

  it('detects a missing word at the start of the sentence', () => {
    expect(statuses(wordDiff('would like a coffee', 'I would like a coffee'))).toEqual([
      'I:missing',
      'would:correct',
      'like:correct',
      'a:correct',
      'coffee:correct',
    ]);
  });

  it('detects a missing word at the end of the sentence', () => {
    expect(statuses(wordDiff('card', 'Card, please.'))).toEqual(['Card,:correct', 'please.:missing']);
  });

  it('detects a missing word in the middle', () => {
    expect(statuses(wordDiff('thank you so much your help', 'Thank you so much for your help.'))).toEqual([
      'Thank:correct',
      'you:correct',
      'so:correct',
      'much:correct',
      'for:missing',
      'your:correct',
      'help.:correct',
    ]);
  });

  it('marks everything missing for an empty transcript', () => {
    expect(wordDiff('', 'Card, please.').map((item) => item.status)).toEqual(['missing', 'missing']);
    expect(wordDiff('   ', 'Card, please.').map((item) => item.status)).toEqual(['missing', 'missing']);
  });

  it('does not penalize extra spoken words', () => {
    expect(wordDiff('um yes card please thanks', 'Card, please.').map((item) => item.status)).toEqual([
      'correct',
      'correct',
    ]);
  });

  it('matches contractions in both directions, keeping the displayed token', () => {
    expect(statuses(wordDiff('I would like a coffee please', "I'd like a coffee, please."))).toEqual([
      "I'd:correct",
      'like:correct',
      'a:correct',
      'coffee,:correct',
      'please.:correct',
    ]);
    expect(wordDiff("I'd like a coffee please", 'I would like a coffee, please.').every((item) => item.status === 'correct')).toBe(
      true,
    );
  });

  it('marks a partly said multi-word token as "improve"', () => {
    expect(statuses(wordDiff('I like it', "I'd like it"))).toEqual(["I'd:improve", 'like:correct', 'it:correct']);
  });

  it('matches digits returned by the STT', () => {
    expect(wordDiff('I need 2 tickets', 'I need two tickets').every((item) => item.status === 'correct')).toBe(true);
    expect(wordDiff("that's £3.50", "That's three pounds fifty.").every((item) => item.status === 'correct')).toBe(true);
    expect(wordDiff('three fifty', 'It is £3.50.').map((item) => item.status)).toEqual(['missing', 'missing', 'correct']);
    expect(wordDiff("I'm in room 412", "I'm in room 412.").every((item) => item.status === 'correct')).toBe(true);
  });

  it('returns no feedback for an empty target', () => {
    expect(wordDiff('hello', '')).toEqual([]);
  });
});

describe('scoreDiff', () => {
  const fb = (...list: WordFeedback['status'][]): WordFeedback[] => list.map((status, i) => ({ word: `w${i}`, status }));

  it('averages correct = 1, improve = 0.5, missing = 0', () => {
    expect(scoreDiff(fb('correct', 'correct'))).toBe(1);
    expect(scoreDiff(fb('correct', 'improve'))).toBe(0.75);
    expect(scoreDiff(fb('correct', 'missing', 'missing', 'correct'))).toBe(0.5);
    expect(scoreDiff(fb('missing'))).toBe(0);
  });

  it('returns 0 for an empty feedback', () => {
    expect(scoreDiff([])).toBe(0);
  });

  it('ignores punctuation-only tokens', () => {
    expect(
      scoreDiff([
        { word: 'Yes', status: 'correct' },
        { word: '—', status: 'correct' },
        { word: 'please', status: 'missing' },
      ]),
    ).toBe(0.5);
  });

  it('scores an empty transcript 0 and a perfect one 1', () => {
    expect(scoreDiff(wordDiff('', 'Card, please.'))).toBe(0);
    expect(scoreDiff(wordDiff('card please', 'Card, please.'))).toBe(1);
  });
});
