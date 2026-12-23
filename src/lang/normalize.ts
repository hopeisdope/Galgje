import { isLetter } from './graphemes';
import { splitWord } from './units';

export const MIN_UNITS = 2;
/** Meer vakjes passen niet leesbaar op één regel. */
export const MAX_UNITS = 12;

export type WordProblem = 'leeg' | 'teken' | 'kort' | 'lang';

/** Kleine letters, NFC, rechte apostrof (iPadOS typt een krul), één spatie, losse ĳ als ij. */
export function normalizeWord(raw: string): string {
  return raw
    .normalize('NFC')
    .toLowerCase()
    .replace(/[’‘`´]/g, "'")
    .replace(/[‐‑–—]/g, '-')
    .replace(/ĳ/g, 'ij')
    .replace(/\s+/g, ' ')
    .trim();
}

/** Aantal vakjes in de letterstand (die is altijd de langste). */
export function unitCount(word: string): number {
  return splitWord(word, 'letters').length;
}

/** Wat er mis is met een (genormaliseerd) woord, of null als het mag. */
export function wordProblem(word: string): WordProblem | null {
  if (!word) return 'leeg';
  const chars = [...word];
  if (!chars.every((ch) => isLetter(ch) || ch === '-' || ch === ' ' || ch === "'")) return 'teken';
  if (chars.filter(isLetter).length < MIN_UNITS || unitCount(word) < MIN_UNITS) return 'kort';
  if (unitCount(word) > MAX_UNITS) return 'lang';
  return null;
}
