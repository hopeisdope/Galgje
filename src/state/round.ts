/** Een ronde van vijf woorden. Puur. */
import type { Word } from './words';

export const ROUND_SIZE = 5;

function shuffle<T>(items: readonly T[], rng: () => number): T[] {
  const out = [...items];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

/**
 * Kiest de woorden: eerst wat nog niet geweest is. Is alles geweest, dan begint de stapel
 * opnieuw, maar nooit met een woord uit dezelfde ronde.
 */
export function buildRound(words: readonly Word[], seen: readonly string[], rng: () => number): Word[] {
  const fresh = shuffle(words.filter((w) => !seen.includes(w.text)), rng);
  const again = shuffle(words.filter((w) => seen.includes(w.text)), rng);
  return [...fresh, ...again].slice(0, ROUND_SIZE);
}

/** Onthoudt een gespeeld woord; is het hele niveau geweest, dan begint de stapel opnieuw. */
export function markSeen(words: readonly Word[], seen: readonly string[], text: string): string[] {
  const next = [...new Set([...seen.filter((s) => s !== text && words.some((w) => w.text === s)), text])];
  return words.every((w) => next.includes(w.text)) ? [text] : next;
}

/** 3 sterren bij hooguit één gemist woord, 2 als minstens de helft is geraden, anders 1. */
export function starsFor(results: readonly boolean[]): 1 | 2 | 3 {
  const good = results.filter(Boolean).length;
  const missed = results.length - good;
  if (good > 0 && missed <= 1) return 3;
  return good * 2 >= results.length && good > 0 ? 2 : 1;
}
