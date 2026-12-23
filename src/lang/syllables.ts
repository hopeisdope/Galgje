import { hasTrema, stripAccents } from './graphemes';

/** Klinkergroepen die samen één lettergreep vormen, langste eerst. */
const NUCLEI = ['aai', 'ooi', 'oei', 'eeu', 'ieu', 'eau', 'aa', 'ee', 'oo', 'uu', 'ie', 'oe', 'eu', 'ui', 'ei', 'ij', 'ou', 'au', 'ai', 'oi', 'a', 'e', 'i', 'o', 'u'];

/**
 * Schatting van het aantal lettergrepen (klinkergroepen tellen). Alleen een hulpje voor de
 * ouder: museum telt als 2. Blokkeert nooit iets.
 */
export function estimateSyllables(word: string): number {
  const chars = [...word];
  const plain = stripAccents(word);
  let n = 0;
  for (let i = 0; i < chars.length; ) {
    const nucleus = NUCLEI.find((v) => plain.startsWith(v, i) && !chars.slice(i + 1, i + v.length).some(hasTrema));
    if (nucleus) {
      n++;
      i += nucleus.length;
    } else {
      // y is een klinker als er geen klinker naast staat (baby), anders niet (yoghurt).
      if (plain[i] === 'y' && !/[aeiou]/.test(plain[i + 1] ?? '') && !/[aeiou]/.test(plain[i - 1] ?? '')) n++;
      i++;
    }
  }
  return Math.max(1, n);
}
