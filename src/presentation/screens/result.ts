import { bigButton, el } from '../dom';
import { icon } from '../icons';
import { cheeringMouse } from '../scene';
import { fitScreen } from './fit';
import type { Screen } from './types';

/** Einde van de ronde: sterren, nog een ronde of een ander niveau. */
export function resultScreen(stars: 1 | 2 | 3, again: () => void, levels: () => void): Screen {
  const back = bigButton(icon('back'), levels, 'round-button result-back');
  back.setAttribute('aria-label', 'Ander niveau kiezen');
  const next = bigButton(icon('next'), again, 'next-button result-again');
  next.setAttribute('aria-label', 'Nog een ronde');
  const row = el('div', { class: 'stars', role: 'img', 'aria-label': `${stars} van 3 sterren`, 'data-stars': stars }, ...[1, 2, 3].map((n) => icon(n <= stars ? 'star' : 'starEmpty')));
  const root = el('div', { class: 'screen result-screen' }, row, cheeringMouse(), back, next);
  return { el: root, destroy: fitScreen(root, 0.5) };
}
