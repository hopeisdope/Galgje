/** Toetsen en klanken. Puur: geen DOM. */

/** Letters: elke letter is een vakje, alleen de ij hoort bij elkaar. Klanken: zoals in groep 3. */
export type KeyMode = 'letters' | 'klanken';

const CONSONANTS = 'b c d f g h j k l m n p q r s t v w x y z'.split(' ');
const CONSONANT_GROUPS = 'ch sch ng nk'.split(' ');
export const VOWELS: readonly string[] = 'a e i o u aa ee oo uu ie oe eu ui ei ij ou au'.split(' ');

export const LETTER_KEYS: readonly string[] = 'a b c d e f g h i j k l m n o p q r s t u v w x y ij z'.split(' ');
export const SOUND_KEYS: readonly string[] = [...CONSONANTS, ...CONSONANT_GROUPS, ...VOWELS];

export function keysFor(mode: KeyMode): readonly string[] {
  return mode === 'letters' ? LETTER_KEYS : SOUND_KEYS;
}

/** Alle tekens met accent die in een woord mogen, met de toets die ze vult. */
const ACCENTS: Readonly<Record<string, string>> = {
  é: 'e', è: 'e', ê: 'e', ë: 'e', ï: 'i', ö: 'o', ü: 'u', á: 'a', à: 'a', ó: 'o', ç: 'c',
};
const TREMA = new Set(['ë', 'ï', 'ö', 'ü']);

/** 'é' → 'e'; gewone letters blijven gelijk. */
export function stripAccents(text: string): string {
  return [...text].map((ch) => ACCENTS[ch] ?? ch).join('');
}

/** Een trema begint altijd een nieuwe klank (zeeën = z ee ë n). */
export function hasTrema(ch: string): boolean {
  return TREMA.has(ch);
}

export function isLetter(ch: string): boolean {
  return /^[a-z]$/.test(ch) || ch in ACCENTS;
}
