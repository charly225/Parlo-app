import { normalize, numberToWords } from '..';

describe('normalize', () => {
  it('lowercases and removes punctuation', () => {
    expect(normalize('Hi, good morning!')).toBe('hi good morning');
    expect(normalize('  Card,   please.  ')).toBe('card please');
    expect(normalize('Eat-in? Take—away…')).toBe('eat in take away');
  });

  it('returns an empty string for empty or punctuation-only text', () => {
    expect(normalize('')).toBe('');
    expect(normalize('   ')).toBe('');
    expect(normalize('?! …')).toBe('');
  });

  it('strips accents', () => {
    expect(normalize('Café')).toBe('cafe');
  });

  it('unifies apostrophes', () => {
    expect(normalize('I’m fine')).toBe(normalize("I'm fine"));
    expect(normalize('I‘d like')).toBe(normalize("I'd like"));
  });

  it.each([
    ["I'd like a coffee", 'i would like a coffee'],
    ["I'm in room 12", 'i am in room twelve'],
    ["It's here", 'it is here'],
    ["That's three", 'that is three'],
    ["What's the problem?", 'what is the problem'],
    ["Don't worry", 'do not worry'],
    ["It isn't working", 'it is not working'],
    ["I can't", 'i can not'],
    ['I cannot', 'i can not'],
    ["I won't", 'i will not'],
    ["We're late", 'we are late'],
    ["I've got it", 'i have got it'],
    ["I'll pay by card", 'i will pay by card'],
    ["Let's go", 'let us go'],
  ])('expands contractions: %s', (input, expected) => {
    expect(normalize(input)).toBe(expected);
  });

  it('makes contracted and full forms equal', () => {
    expect(normalize("I'd like a coffee")).toBe(normalize('I would like a coffee'));
    expect(normalize("The AC doesn't work")).toBe(normalize('The AC does not work'));
  });

  it("keeps possessive 's as part of the word", () => {
    expect(normalize("John's room")).toBe('johns room');
  });

  it.each([
    ['0', 'zero'],
    ['7', 'seven'],
    ['13', 'thirteen'],
    ['20', 'twenty'],
    ['21', 'twenty one'],
    ['99', 'ninety nine'],
    ['100', 'one hundred'],
    ['412', '412'],
  ])('writes the number %s in words', (input, expected) => {
    expect(normalize(input)).toBe(expected);
  });

  it('makes digits and words equal, including hyphenated numbers', () => {
    expect(normalize('twenty-one')).toBe(normalize('21'));
    expect(normalize('I need 2 tickets')).toBe('i need two tickets');
  });

  it('reads prices as spoken', () => {
    expect(normalize('3.50')).toBe('three fifty');
    expect(normalize('£3.50')).toBe('three fifty');
    expect(normalize('That is £3.50.')).toBe('that is three fifty');
    expect(normalize("That's three pounds fifty")).toBe('that is three fifty');
    expect(normalize('£3.05')).toBe('three oh five');
    expect(normalize('£3.00')).toBe('three');
    expect(normalize('£3')).toBe('three pounds');
    expect(normalize('$20')).toBe('twenty dollars');
  });

  it('keeps a currency word that is not between two numbers', () => {
    expect(normalize('three pounds')).toBe('three pounds');
    expect(normalize('pounds fifty')).toBe('pounds fifty');
  });

  it('unifies "OK" and "okay"', () => {
    expect(normalize('OK!')).toBe(normalize('Okay.'));
  });
});

describe('numberToWords', () => {
  it('only converts integers from 0 to 100', () => {
    expect(numberToWords(45)).toBe('forty five');
    expect(numberToWords(101)).toBe('101');
    expect(numberToWords(-1)).toBe('-1');
    expect(numberToWords(1.5)).toBe('1.5');
  });
});
