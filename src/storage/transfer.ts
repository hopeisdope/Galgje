/** De woordenlijst als bestand, om naar een ander apparaat te brengen. */
import { countWords, parseWordList, type WordList } from '../state/words';

export const FILE_NAME = 'galgje-woorden.txt';
const KIND = 'galgje-woorden';
const FILE_VERSION = 1;
/** Ruim genoeg voor duizenden woorden; houdt per ongeluk gekozen grote bestanden tegen. */
export const MAX_FILE_BYTES = 1_000_000;

export function toFileText(list: WordList): string {
  return JSON.stringify({ kind: KIND, version: FILE_VERSION, levels: list }, null, 1);
}

export type FileProblem = 'kapot' | 'nieuwer' | 'leeg';

export function fromFileText(text: string): WordList | FileProblem {
  let raw: unknown;
  try {
    raw = JSON.parse(text.replace(/^\uFEFF/, ''));
  } catch {
    return 'kapot';
  }
  if (!raw || typeof raw !== 'object') return 'kapot';
  const d = raw as Record<string, unknown>;
  if (d.kind !== KIND || typeof d.version !== 'number') return 'kapot';
  if (d.version > FILE_VERSION) return 'nieuwer';
  const list = parseWordList(d.levels);
  if (!list) return 'kapot';
  return countWords(list) ? list : 'leeg';
}
