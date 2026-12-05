/**
 * Text normalization shared by the target sentence and the STT transcript, so
 * that "I'd like £3.50" and "i would like three fifty" compare as equal.
 * Canonical form: lowercase words, no punctuation, contractions expanded,
 * numbers 0–100 written in words.
 */

const UNITS = [
  'zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine',
  'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen',
] as const;
const TENS = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'] as const;

/** 0–100 in words ("twenty one"); other values stay as digits. */
export function numberToWords(value: number): string {
  if (!Number.isInteger(value) || value < 0 || value > 100) {
    return String(value);
  }
  if (value === 100) {
    return 'one hundred';
  }
  if (value < 20) {
    return UNITS[value];
  }
  const tens = TENS[Math.floor(value / 10)];
  const unit = value % 10;
  return unit === 0 ? tens : `${tens} ${UNITS[unit]}`;
}

const CURRENCY_NAMES: Record<string, string> = { '£': 'pounds', $: 'dollars', '€': 'euros' };

/** Contractions whose expansion is not a simple suffix rule. */
const IRREGULAR_CONTRACTIONS: Record<string, string> = {
  "can't": 'can not',
  cannot: 'can not',
  "won't": 'will not',
  "shan't": 'shall not',
  "ain't": 'is not',
  "let's": 'let us',
};

/** Only these words expand "'s" to "is" (elsewhere "'s" is a possessive). */
const IS_CONTRACTION_BASES = new Set([
  'it', 'that', 'what', 'there', 'here', 'he', 'she', 'where', 'who', 'how', 'when', 'why',
]);

const SUFFIX_CONTRACTIONS: ReadonlyArray<readonly [string, string]> = [
  ["n't", ' not'],
  ["'re", ' are'],
  ["'ve", ' have'],
  ["'ll", ' will'],
  ["'m", ' am'],
  ["'d", ' would'],
];

/** Spelling variants frequently returned by speech recognition. */
const ALIASES: Record<string, string> = { ok: 'okay' };

function expandContraction(word: string): string {
  const irregular = IRREGULAR_CONTRACTIONS[word];
  if (irregular !== undefined) {
    return irregular;
  }
  if (word.endsWith("'s") && IS_CONTRACTION_BASES.has(word.slice(0, -2))) {
    return `${word.slice(0, -2)} is`;
  }
  for (const [suffix, expansion] of SUFFIX_CONTRACTIONS) {
    if (word.endsWith(suffix) && word.length > suffix.length) {
      return word.slice(0, -suffix.length) + expansion;
    }
  }
  return word;
}

const NUMBER_WORDS = new Set<string>([...UNITS, ...TENS.filter((tens) => tens !== ''), 'hundred']);
const CURRENCY_WORDS = new Set(['pound', 'pounds', 'dollar', 'dollars', 'euro', 'euros']);

/**
 * "three pounds fifty" ⇒ "three fifty", to match "£3.50" ⇒ "three fifty".
 * Generic so that the diff can keep track of which target token each word belongs to.
 */
export function dropCurrencyBetweenNumbers<T>(items: readonly T[], wordOf: (item: T) => string): T[] {
  return items.filter((item, index) => {
    if (!CURRENCY_WORDS.has(wordOf(item))) {
      return true;
    }
    const before = items[index - 1];
    const after = items[index + 1];
    return !(
      before !== undefined &&
      after !== undefined &&
      NUMBER_WORDS.has(wordOf(before)) &&
      NUMBER_WORDS.has(wordOf(after))
    );
  });
}

/** Normalized words of a text (see module comment). Empty array for an empty or punctuation-only text. */
export function normalizeWords(text: string): string[] {
  return dropCurrencyBetweenNumbers(tokenizeWords(text), (word) => word);
}

/** Same as normalizeWords, without the cross-word currency rule. */
export function tokenizeWords(text: string): string[] {
  let value = text
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[‘’ʼ`´]/g, "'");

  // Prices: "£3.50" / "3.50" ⇒ "3 50" ; "£3" ⇒ "3 pounds".
  value = value.replace(/([£$€])?(\d+)[.,](\d{2})(?!\d)/g, (_match, _currency: string | undefined, whole: string, cents: string) => {
    const centsValue = Number(cents);
    if (centsValue === 0) {
      return ` ${whole} `;
    }
    return cents.startsWith('0') ? ` ${whole} oh ${centsValue} ` : ` ${whole} ${centsValue} `;
  });
  value = value.replace(/([£$€])(\d+)/g, (_match, currency: string, amount: string) => ` ${amount} ${CURRENCY_NAMES[currency] ?? ''} `);

  // Punctuation ⇒ spaces (the apostrophe is kept for contractions).
  value = value.replace(/[^a-z0-9'\s]/g, ' ');

  return value
    .split(/\s+/)
    .map((word) => word.replace(/^'+|'+$/g, ''))
    .filter((word) => word !== '')
    .flatMap((word) => expandContraction(word).split(' '))
    .map((word) => word.replace(/'/g, ''))
    .filter((word) => word !== '')
    .flatMap((word) => (/^\d+$/.test(word) ? numberToWords(Number(word)).split(' ') : [ALIASES[word] ?? word]));
}

/** Canonical form of a text, words separated by single spaces. */
export function normalize(text: string): string {
  return normalizeWords(text).join(' ');
}
