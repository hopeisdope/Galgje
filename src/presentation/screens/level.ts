import { LEVELS, type Level, type WordList } from '../../state/words';
import { bigButton, el } from '../dom';
import { icon, LEVEL_PICTURES, svg } from '../icons';
import { portalButton } from '../portal';
import { sittingMouse } from '../scene';
import { APP_NAME, LEVEL_NAMES } from '../texts';
import { fitScreen } from './fit';
import type { Screen } from './types';

export interface LevelActions {
  play(level: Level): void;
  parents(): void;
  portal(): void;
}

/** Beginscherm: het kind kiest het aantal lettergrepen. Een leeg niveau is er niet. */
export function levelScreen(list: WordList, actions: LevelActions): Screen {
  const parents = bigButton(icon('parents'), actions.parents, 'round-button parent-entry');
  parents.setAttribute('aria-label', 'Voor ouders');

  const cards = LEVELS.filter((level) => list[level].length > 0).map((level) => {
    const { picture, syllables } = LEVEL_PICTURES[level];
    const card = bigButton(
      [
        el('span', { class: 'level-number' }, level === 3 ? '4+' : String(level + 1)),
        svg(picture, '0 0 120 120', 'level-picture'),
        el('span', { class: 'level-blocks' }, ...syllables.map(() => el('span'))),
        el('span', { class: 'level-example' }, syllables.join('-')),
      ],
      () => actions.play(level),
      `level-card level-${level + 1}`,
    );
    card.setAttribute('aria-label', LEVEL_NAMES[level]);
    card.dataset.level = String(level);
    return card;
  });

  const body = cards.length ? el('div', { class: 'level-cards', 'data-count': cards.length }, ...cards) : el('div', { class: 'no-words' }, sittingMouse());
  const root = el('div', { class: 'screen level-screen' }, el('header', { class: 'level-header' }, portalButton(actions.portal), el('h1', {}, APP_NAME), parents), body);
  return { el: root, destroy: fitScreen(root, 0.42) };
}
