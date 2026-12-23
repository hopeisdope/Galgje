import { hasTrema, isLetter, keysFor, stripAccents, type KeyMode } from './graphemes';

/** Eén vakje: wat er staat en welke toets het vult (null = staat er meteen, zoals een streepje). */
export interface Unit {
  text: string;
  key: string | null;
}

const LONGEST: Record<KeyMode, string[]> = {
  letters: [...keysFor('letters')].sort((a, b) => b.length - a.length),
  klanken: [...keysFor('klanken')].sort((a, b) => b.length - a.length),
};

/** De toets voor een stukje tekst, of null als er geen toets voor is. */
export function keyOf(part: string, mode: KeyMode): string | null {
  const chars = [...part];
  if (!chars.every(isLetter)) return null;
  if (chars.length > 1 && chars.some(hasTrema)) return null;
  const plain = stripAccents(part);
  return keysFor(mode).includes(plain) ? plain : null;
}

/** Automatisch splitsen: langste stukje eerst. Dat gaat soms fout (koeien); de ouder kan het verbeteren. */
export function splitWord(word: string, mode: KeyMode): string[] {
  const chars = [...word];
  const out: string[] = [];
  for (let i = 0; i < chars.length; ) {
    const size = LONGEST[mode].map((k) => k.length).find((n) => keyOf(chars.slice(i, i + n).join(''), mode) !== null && i + n <= chars.length) ?? 1;
    out.push(chars.slice(i, i + size).join(''));
    i += size;
  }
  return out;
}

/** Klopt een bewaarde splitsing (samen precies het woord, elk stukje een toets of leesteken)? */
export function validSplit(parts: readonly string[], word: string, mode: KeyMode): boolean {
  return parts.join('') === word && parts.every((p) => keyOf(p, mode) !== null || ([...p].length === 1 && !isLetter(p)));
}

/**
 * De vakjes van een woord. `sounds` is de klanksplitsing van de ouder; de letterstand volgt die
 * ook (bijou als b i j ou geeft losse letters i en j in plaats van ij).
 */
export function wordParts(word: string, mode: KeyMode, sounds?: readonly string[]): string[] {
  if (!sounds || !validSplit(sounds, word, 'klanken')) return splitWord(word, mode);
  return mode === 'klanken' ? [...sounds] : sounds.flatMap((p) => splitWord(p, 'letters'));
}

export function toUnits(word: string, mode: KeyMode, sounds?: readonly string[]): Unit[] {
  const parts = wordParts(word, mode, sounds);
  return parts.map((text) => ({ text, key: keyOf(text, mode) }));
}

/** Eén vakje in losse letters verdelen. */
export function splitAt(parts: readonly string[], index: number): string[] {
  return parts.flatMap((p, i) => (i === index ? [...p] : [p]));
}

/** Mag vakje `index` samen met het volgende? */
export function canJoin(parts: readonly string[], index: number, mode: KeyMode): boolean {
  return index + 1 < parts.length && keyOf(parts[index] + parts[index + 1], mode) !== null;
}

export function joinAt(parts: readonly string[], index: number, mode: KeyMode): string[] {
  if (!canJoin(parts, index, mode)) return [...parts];
  return [...parts.slice(0, index), parts[index] + parts[index + 1], ...parts.slice(index + 2)];
}
