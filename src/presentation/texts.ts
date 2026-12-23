import { isLetter } from '../lang/graphemes';
import { MAX_UNITS, type WordProblem } from '../lang/normalize';
import type { FileProblem } from '../storage/transfer';

export const APP_NAME = 'Galgje';
export const PORTAL_LABEL = 'Naar alle spelletjes';
export const LEVEL_NAMES = ['1 lettergreep', '2 lettergrepen', '3 lettergrepen', '4 of meer'] as const;

/**
 * Mag de stem dit uitspreken? Alleen hele woorden, nooit een losse letter of klank (de stem zou de
 * letternaam zeggen). Woorden als auto's en t-shirt mogen wel.
 */
export function speakable(text: string): boolean {
  const letters = [...text.toLowerCase()].filter(isLetter).join('');
  return letters.length > 1 && !['ch', 'sch', 'ng', 'nk'].includes(letters);
}

export const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

export function problemText(problem: WordProblem): string {
  switch (problem) {
    case 'leeg':
      return 'Typ een woord.';
    case 'teken':
      return 'Gebruik alleen letters, een streepje, een spatie of een apostrof.';
    case 'kort':
      return 'Een woord heeft minstens 2 vakjes.';
    case 'lang':
      return `Hooguit ${MAX_UNITS} vakjes, anders worden ze te klein.`;
  }
}

export function fileProblemText(problem: FileProblem): string {
  switch (problem) {
    case 'kapot':
      return 'Dit is geen woordenlijst van Galgje, of het bestand is beschadigd. Je lijst is niet gewijzigd.';
    case 'nieuwer':
      return 'Dit bestand komt uit een nieuwere versie. Werk de app hier eerst bij.';
    case 'leeg':
      return 'In dit bestand staan geen bruikbare woorden. Je lijst is niet gewijzigd.';
  }
}
