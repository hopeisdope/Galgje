/** Woordbeheer per niveau. Puur: elke functie geeft een nieuwe lijst terug. */
import { splitWord, validSplit, wordParts } from '../lang/units';
import { MAX_UNITS, normalizeWord, wordProblem, type WordProblem } from '../lang/normalize';

export interface Word {
  text: string;
  emoji?: string;
  /** Splitsing voor klanktoetsen, alleen als die afwijkt van de automatische. */
  sounds?: readonly string[];
}

/** 0 = 1 lettergreep … 3 = 4 of meer. */
export type Level = 0 | 1 | 2 | 3;
export const LEVELS: readonly Level[] = [0, 1, 2, 3];
export type WordList = readonly (readonly Word[])[];

export const EMPTY_LIST: WordList = [[], [], [], []];

export function levelOf(list: WordList, text: string): Level | null {
  const i = list.findIndex((words) => words.some((w) => w.text === text));
  return i < 0 ? null : (i as Level);
}

export function countWords(list: WordList): number {
  return list.reduce((n, words) => n + words.length, 0);
}

const setLevel = (list: WordList, level: Level, words: readonly Word[]): WordList => list.map((old, i) => (i === level ? words : old));

/** Een emoji-veld: hooguit een paar tekens, geen letters of opmaak. */
export function cleanEmoji(raw: string): string | undefined {
  const text = raw.trim();
  if (!text || [...text].length > 8 || /[\p{L}<>&"']/u.test(text)) return undefined;
  return text;
}

/** Maakt van losse invoer een woord; een splitsing die gelijk is aan de automatische valt weg. */
export function makeWord(raw: string, emoji = '', sounds?: readonly string[]): Word | WordProblem {
  const text = normalizeWord(raw);
  const problem = wordProblem(text);
  if (problem) return problem;
  const auto = splitWord(text, 'klanken').join('|');
  const custom: { sounds?: string[] } = sounds && validSplit(sounds, text, 'klanken') && sounds.join('|') !== auto ? { sounds: [...sounds] } : { sounds: undefined };
  if (custom.sounds && wordParts(text, 'letters', custom.sounds).length > MAX_UNITS) return 'lang';
  const icon = cleanEmoji(emoji);
  return { text, ...(icon ? { emoji: icon } : {}), ...(custom.sounds ? { sounds: custom.sounds } : {}) };
}

/** Toevoegen; staat het woord al in een ander niveau, dan verhuist het. In hetzelfde niveau: niets. */
export function addWord(list: WordList, level: Level, word: Word): WordList {
  if (levelOf(list, word.text) === level) return list;
  const without = removeWord(list, word.text);
  return setLevel(without, level, [word, ...without[level]]);
}

export function removeWord(list: WordList, text: string): WordList {
  return list.map((words) => words.filter((w) => w.text !== text));
}

export interface Removed {
  word: Word;
  level: Level;
  index: number;
}

/** Waar stond het woord? Nodig om verwijderen ongedaan te maken. */
export function findWord(list: WordList, text: string): Removed | null {
  const level = levelOf(list, text);
  if (level === null) return null;
  const index = list[level].findIndex((w) => w.text === text);
  return { word: list[level][index], level, index };
}

export function restoreWord(list: WordList, { word, level, index }: Removed): WordList {
  if (levelOf(list, word.text) !== null) return list;
  return setLevel(list, level, [...list[level].slice(0, index), word, ...list[level].slice(index)]);
}

export interface BulkResult {
  words: Word[];
  skipped: number;
}

/** Eén woord per regel. Dubbel, ongeldig of al aanwezig wordt overgeslagen. */
export function parseLines(list: WordList, lines: string): BulkResult {
  const words = new Map<string, Word>();
  let skipped = 0;
  for (const line of lines.split(/\r?\n/)) {
    if (!line.trim()) continue;
    const word = makeWord(line);
    if (typeof word === 'string' || words.has(word.text) || levelOf(list, word.text) !== null) skipped++;
    else words.set(word.text, word);
  }
  return { words: [...words.values()], skipped };
}

export function addMany(list: WordList, level: Level, words: readonly Word[]): WordList {
  return [...words].reverse().reduce((l, w) => addWord(l, level, w), list);
}

/** Alleen woorden die nog nergens staan; het apparaat wint. */
export function mergeLists(own: WordList, other: WordList): { list: WordList; added: number; present: number } {
  let list = own;
  let added = 0;
  let present = 0;
  for (const level of LEVELS) {
    for (const word of other[level]) {
      if (levelOf(list, word.text) !== null) present++;
      else {
        list = setLevel(list, level, [...list[level], word]);
        added++;
      }
    }
  }
  return { list, added, present };
}

/** Leest een lijst uit opslag of bestand; elk woord doorloopt dezelfde controle als getypte invoer. */
export function parseWordList(raw: unknown): WordList | null {
  if (!Array.isArray(raw) || raw.length !== LEVELS.length || !raw.every(Array.isArray)) return null;
  const seen = new Set<string>();
  return raw.map((words: unknown[]) =>
    words.flatMap((item) => {
      if (!item || typeof item !== 'object') return [];
      const d = item as Record<string, unknown>;
      if (typeof d.text !== 'string') return [];
      const sounds = Array.isArray(d.sounds) && d.sounds.every((s) => typeof s === 'string') ? (d.sounds as string[]) : undefined;
      const word = makeWord(d.text, typeof d.emoji === 'string' ? d.emoji : '', sounds);
      if (typeof word === 'string' || seen.has(word.text)) return [];
      seen.add(word.text);
      return [word];
    }),
  );
}
