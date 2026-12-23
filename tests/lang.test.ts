import { describe, expect, it } from 'vitest';
import { LETTER_KEYS, SOUND_KEYS } from '../src/lang/graphemes';
import { normalizeWord, wordProblem } from '../src/lang/normalize';
import { STARTER_WORDS } from '../src/lang/starterWords';
import { estimateSyllables } from '../src/lang/syllables';
import { canJoin, joinAt, splitAt, splitWord, toUnits } from '../src/lang/units';
import { countWords, parseWordList } from '../src/state/words';

const k = (w: string) => splitWord(w, 'klanken').join(' ');
const l = (w: string) => splitWord(w, 'letters').join(' ');

describe('toetsen', () => {
  it('heeft 27 lettertoetsen en 42 klanktoetsen, zonder dubbele', () => {
    expect(new Set(LETTER_KEYS).size).toBe(27);
    expect(new Set(SOUND_KEYS).size).toBe(42);
    expect(LETTER_KEYS).toHaveLength(27);
    expect(SOUND_KEYS).toHaveLength(42);
  });
});

describe('splitsen', () => {
  it('letters: alleen ij hoort bij elkaar', () => {
    expect(l('schijf')).toBe('s c h ij f');
    expect(l('ijsje')).toBe('ij s j e');
  });
  it('klanken: langste stukje eerst', () => {
    expect(k('schijf')).toBe('sch ij f');
    expect(k('boek')).toBe('b oe k');
    expect(k('koeien')).toBe('k oe ie n');
  });
  it('trema begint een nieuw vakje, een ander accent niet', () => {
    expect(k('zeeën')).toBe('z ee ë n');
    expect(k('coöperatie')).toBe('c o ö p e r a t ie');
    expect(k('één')).toBe('éé n');
    expect(toUnits('zeeën', 'klanken').map((u) => u.key)).toEqual(['z', 'ee', 'e', 'n']);
    expect(toUnits('één', 'letters').map((u) => u.key)).toEqual(['e', 'e', 'n']);
  });
  it('leestekens hebben geen toets', () => {
    expect(toUnits("auto's", 'letters').map((u) => u.key)).toEqual(['a', 'u', 't', 'o', null, 's']);
    expect(toUnits('t-shirt', 'klanken')[1]).toEqual({ text: '-', key: null });
  });
  it('de ouder kan splitsen en samenvoegen', () => {
    const parts = splitAt(splitWord('koeien', 'klanken'), 2);
    expect(parts).toEqual(['k', 'oe', 'i', 'e', 'n']);
    expect(canJoin(parts, 2, 'klanken')).toBe(true);
    expect(canJoin(parts, 0, 'klanken')).toBe(false);
    expect(canJoin(parts, 4, 'klanken')).toBe(false);
    expect(joinAt(parts, 2, 'klanken')).toEqual(['k', 'oe', 'ie', 'n']);
    expect(toUnits('koeien', 'klanken', parts).map((u) => u.text)).toEqual(parts);
  });
  it('de letterstand volgt de klanksplitsing van de ouder', () => {
    expect(toUnits('bijou', 'letters').map((u) => u.text).join(' ')).toBe('b ij o u');
    expect(toUnits('bijou', 'letters', ['b', 'i', 'j', 'ou']).map((u) => u.text).join(' ')).toBe('b i j o u');
  });
  it('een splitsing die niet bij het woord past telt niet', () => {
    expect(toUnits('vis', 'klanken', ['v', 'a', 's']).map((u) => u.text)).toEqual(['v', 'i', 's']);
    expect(toUnits('vis', 'klanken', ['vi', 's']).map((u) => u.text)).toEqual(['v', 'i', 's']);
  });
});

describe('invoer', () => {
  it('normaliseert hoofdletters, krulapostrof, spaties en losse accenttekens', () => {
    expect(normalizeWord('  Auto’s ')).toBe("auto's");
    expect(normalizeWord('ze\u0065\u0308n')).toBe('zeën');
    expect(normalizeWord('ĲSJE')).toBe('ijsje');
    expect(normalizeWord('rode   bal')).toBe('rode bal');
  });
  it('controleert tekens en lengte', () => {
    expect(wordProblem('')).toBe('leeg');
    expect(wordProblem('a')).toBe('kort');
    expect(wordProblem('ij')).toBe('kort');
    expect(wordProblem("a-'")).toBe('kort');
    expect(wordProblem('vis2')).toBe('teken');
    expect(wordProblem('señor')).toBe('teken');
    expect(wordProblem('ei')).toBeNull();
    expect(wordProblem('toiletpapier')).toBeNull();
    expect(wordProblem('brandweerauto')).toBe('lang');
  });
});

describe('lettergrepen (schatting)', () => {
  it.each([['bal', 1], ['appel', 2], ['koeien', 2], ['zeeën', 2], ['papegaaien', 4], ['helikopter', 4], ['baby', 2], ['yoghurt', 2], ['leeuw', 1], ['cadeau', 2], ['ruïne', 3]])('%s = %i', (w, n) => {
    expect(estimateSyllables(w)).toBe(n);
  });
});

describe('startwoorden', () => {
  it('40 per niveau, geldig, met uniek plaatje en in het goede niveau', () => {
    expect(STARTER_WORDS.map((w) => w.length)).toEqual([40, 40, 40, 40]);
    const parsed = parseWordList(JSON.parse(JSON.stringify(STARTER_WORDS)))!;
    expect(countWords(parsed)).toBe(160);
    expect(parsed).toEqual(STARTER_WORDS);
    expect(new Set(STARTER_WORDS.flat().map((w) => w.emoji)).size).toBe(160);
    STARTER_WORDS.forEach((words, i) => words.forEach((w) => expect([w.text, Math.min(4, estimateSyllables(w.text))]).toEqual([w.text, i + 1])));
  });
  it('klanksplitsing nagekeken voor de lastige woorden', () => {
    const of = (t: string) => {
      const w = STARTER_WORDS.flat().find((x) => x.text === t)!;
      return toUnits(w.text, 'klanken', w.sounds).map((u) => u.text).join(' ');
    };
    expect(of('pannenkoek')).toBe('p a n n e n k oe k');
    expect(of('politieauto')).toBe('p o l i t ie au t o');
    expect(of('papegaai')).toBe('p a p e g aa i');
    expect(of('kangoeroe')).toBe('k a ng oe r oe');
  });
});
