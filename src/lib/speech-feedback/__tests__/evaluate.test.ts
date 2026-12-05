import { Exercise } from '@/domain';

import { acceptedSentences, evaluateExercise } from '..';

const repeat = Exercise.parse({
  id: 'ex1',
  type: 'repeat',
  target: { text: 'Hi, good morning!', translationFr: 'Bonjour !' },
});

const respond = Exercise.parse({
  id: 'ex2',
  type: 'respond',
  prompt: { text: 'What would you like to drink today?', translationFr: 'Que souhaitez-vous boire ?' },
  target: { text: 'I would like a coffee, please.', translationFr: 'Je voudrais un café, s’il vous plaît.' },
  accepted: ['Can I have a coffee, please?', 'A coffee, please.'],
});

const complete = Exercise.parse({
  id: 'ex3',
  type: 'complete',
  template: 'Thank you, have a ___ day!',
  answer: 'nice',
  translationFr: 'Merci, bonne journée !',
  accepted: ['good', 'lovely'],
});

describe('acceptedSentences', () => {
  it('lists the reference sentence first', () => {
    expect(acceptedSentences(repeat)).toEqual(['Hi, good morning!']);
    expect(acceptedSentences(respond)[0]).toBe('I would like a coffee, please.');
    expect(acceptedSentences(complete)).toEqual([
      'Thank you, have a nice day!',
      'Thank you, have a good day!',
      'Thank you, have a lovely day!',
    ]);
  });

  it('defaults accepted to an empty list', () => {
    const minimal = Exercise.parse({
      id: 'ex',
      type: 'respond',
      prompt: { text: 'Hi?', translationFr: 'Salut ?' },
      target: { text: 'Hello.', translationFr: 'Bonjour.' },
    });
    expect(acceptedSentences(minimal)).toEqual(['Hello.']);
  });
});

describe('evaluateExercise', () => {
  it('passes a perfect repeat', () => {
    const result = evaluateExercise(repeat, 'hi good morning');
    expect(result).toMatchObject({ score: 1, passed: true, matchedText: 'Hi, good morning!' });
  });

  it('fails an empty transcript with every word missing', () => {
    const result = evaluateExercise(repeat, '');
    expect(result.score).toBe(0);
    expect(result.passed).toBe(false);
    expect(result.words.every((item) => item.status === 'missing')).toBe(true);
  });

  it('keeps the best accepted answer for "respond"', () => {
    const result = evaluateExercise(respond, 'a coffee please');
    expect(result).toMatchObject({ score: 1, passed: true, matchedText: 'A coffee, please.' });
  });

  it('accepts the contracted form of the target', () => {
    const result = evaluateExercise(respond, "I'd like a coffee please");
    expect(result).toMatchObject({ score: 1, matchedText: 'I would like a coffee, please.' });
  });

  it('prefers the reference sentence on a tie', () => {
    expect(evaluateExercise(respond, '').matchedText).toBe('I would like a coffee, please.');
  });

  it('rebuilds the "complete" sentence from the template and the answer', () => {
    expect(evaluateExercise(complete, 'thank you have a nice day')).toMatchObject({
      score: 1,
      matchedText: 'Thank you, have a nice day!',
    });
    expect(evaluateExercise(complete, 'thank you have a lovely day')).toMatchObject({
      score: 1,
      matchedText: 'Thank you, have a lovely day!',
    });
  });

  it('fails when only the blank is said for "complete"', () => {
    expect(evaluateExercise(complete, 'nice').passed).toBe(false);
  });

  it('applies the pass threshold', () => {
    // 6 words, 1 missing ⇒ 5/6 ≈ 0.83 ≥ 0.8
    expect(evaluateExercise(complete, 'thank you have a day').passed).toBe(true);
    // 6 words, 2 missing ⇒ 4/6 ≈ 0.67
    expect(evaluateExercise(complete, 'thank you a day').passed).toBe(false);
  });
});
