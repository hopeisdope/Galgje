import { keysFor, VOWELS } from '../../lang/graphemes';
import { toUnits } from '../../lang/units';
import { balloonsLeft, isOpen, mistakes, newGame, press, revealNext, statusOf, type Game } from '../../state/game';
import type { Settings } from '../../state/settings';
import type { Word } from '../../state/words';
import { bigButton, el } from '../dom';
import { icon } from '../icons';
import { boxGap, boxWidth, gameLayout, type GameLayout, type Rect } from '../layout';
import { letterEl } from '../letters';
import { balloonScene, type Scene } from '../scene';
import type { SoundName } from '../sound';
import { setHorizon } from './fit';
import type { Screen } from './types';

/** Na zoveel fouten vraagt de hulpknop om aandacht. */
const HINT_AFTER = 3;
/** Zo lang na een nieuw woord tellen toetsen niet: een dubbeltik op Verder raakt anders een letter. */
const SETTLE_MS = 300;

export interface GameOptions {
  words: readonly Word[];
  settings: Settings;
  sound(name: SoundName): void;
  speak(text: string): void;
  /** Is er nu een stem (geluid aan én een Nederlandse stem op het apparaat)? */
  hasVoice(): boolean;
  onWordDone(word: Word): void;
  onRoundDone(results: readonly boolean[]): void;
  onQuit(): void;
}

/** Een ronde: woord na woord raden met de ballonnen. */
export function gameScreen(options: GameOptions): Screen {
  const { words, settings } = options;
  const keys = keysFor(settings.keys);
  const results: boolean[] = [];
  let index = 0;
  let word = words[0];
  let game: Game = newGame([], settings.balloons);
  let hintOpen = false;
  let letterGiven = false;
  let startedAt = 0;
  let layout: GameLayout;
  let scene: Scene;
  /** Toetsen die al op het bord stonden, zodat alleen nieuwe letters opspringen. */
  let shown: readonly string[] = [];

  const back = bigButton(icon('back'), options.onQuit, 'round-button game-back');
  back.setAttribute('aria-label', 'Terug');
  const help = bigButton(icon('bulb'), onHelp, 'round-button game-help');
  help.setAttribute('aria-label', 'Hulp');

  const picture = el('span', { class: 'hint-picture', 'aria-hidden': 'true' });
  const listen = bigButton(icon('sound'), () => options.speak(word.text), 'round-button hint-listen');
  listen.setAttribute('aria-label', 'Zeg het woord');
  const card = el('div', { class: 'hint-card' }, picture, listen);
  const slot = el('div', { class: 'hint-slot' }, card);
  const board = el('div', { class: 'board', role: 'img' });
  const mid = el('div', { class: 'game-mid' }, slot, board);

  const keyButtons = new Map(
    keys.map((key) => {
      const button = bigButton(letterEl(key), () => onKey(key), 'key');
      button.dataset.key = key;
      button.setAttribute('aria-label', key);
      button.classList.toggle('vowel', settings.keys === 'klanken' && VOWELS.includes(key));
      button.classList.toggle('long', key.length > 2);
      return [key, button] as const;
    }),
  );
  const keyboard = el('div', { class: 'keyboard' }, ...keyButtons.values());
  const progress = el('div', { class: 'progress', role: 'img' });
  const next = bigButton(icon('next'), onNext, 'next-button');
  next.setAttribute('aria-label', 'Verder');
  const end = el('div', { class: 'word-end' }, progress, next);
  const bottom = el('div', { class: 'game-bottom' }, keyboard, end);
  const sceneBox = el('div', { class: 'scene-box' });
  const root = el('div', { class: 'screen game-screen' }, sceneBox, mid, back, help, bottom);

  function startWord(): void {
    word = words[index];
    game = newGame(toUnits(word.text, settings.keys, word.sounds), settings.balloons);
    hintOpen = false;
    letterGiven = false;
    startedAt = index ? performance.now() : -SETTLE_MS;
    shown = [];
    scene = balloonScene(settings.balloons);
    sceneBox.replaceChildren(scene.el);
    root.dataset.word = word.text;
    root.dataset.index = String(index);
    picture.textContent = word.emoji ?? '';
    picture.hidden = !word.emoji;
    render();
  }

  function onKey(key: string): void {
    if (performance.now() - startedAt < SETTLE_MS) return;
    const { game: after, result } = press(game, key);
    if (result === 'niets') return;
    game = after;
    if (result === 'goed') options.sound('hit');
    else options.sound(result === 'bijna' ? 'nudge' : 'pop');
    settle();
  }

  function onHelp(): void {
    if (statusOf(game) !== 'bezig') return;
    const voice = options.hasVoice();
    if (!word.emoji && !voice) {
      // Geen plaatje en geen stem: één letter cadeau.
      if (letterGiven) return;
      letterGiven = true;
      game = revealNext(game);
      options.sound('nudge');
      settle();
      return;
    }
    hintOpen = true;
    if (voice) options.speak(word.text);
    render();
  }

  /** Na elke zet: tekenen, en bij het einde van het woord afronden. */
  function settle(): void {
    const status = statusOf(game);
    if (status !== 'bezig') {
      results.push(status === 'geraden');
      options.onWordDone(word);
      options.sound(status === 'geraden' ? 'correct' : 'landed');
      options.speak(word.text);
    }
    render();
    if (status !== 'bezig') next.focus({ preventScroll: true });
  }

  function onNext(): void {
    if (statusOf(game) === 'bezig') return;
    index++;
    if (index < words.length) startWord();
    else options.onRoundDone(results);
  }

  function render(): void {
    const status = statusOf(game);
    const over = status !== 'bezig';
    root.dataset.status = status;
    scene.update(balloonsLeft(game), over ? (status === 'geraden' ? 'win' : 'sit') : 'hang');

    for (const [key, button] of keyButtons) {
      const used = game.used.includes(key);
      const hit = used && game.units.some((u) => u.key === key);
      button.classList.toggle('hit', hit);
      button.classList.toggle('miss', used && !hit);
      button.classList.toggle('glow', game.glow.includes(key));
      button.setAttribute('aria-disabled', String(used));
    }

    board.replaceChildren(
      ...game.units.map((unit) => {
        if (unit.key === null) return el('span', { class: unit.text === ' ' ? 'box space' : 'box mark' }, unit.text);
        const open = isOpen(game, unit);
        const box = el('span', { class: `box ${open ? (shown.includes(unit.key) ? 'open' : 'open fresh') : over ? 'missed' : ''} ${unit.text.length > 2 ? 'long' : ''}`.trim() });
        if (open || over) box.append(letterEl(unit.text));
        return box;
      }),
    );
    shown = game.used;
    board.setAttribute('aria-label', game.units.map((u) => (isOpen(game, u) || over ? u.text : 'leeg vakje')).join(', '));

    const voice = options.hasVoice();
    listen.hidden = !voice;
    const showCard = (hintOpen || over) && (Boolean(word.emoji) || voice);
    card.hidden = !showCard;
    help.hidden = over || letterGiven;
    help.classList.toggle('attention', mistakes(game) >= HINT_AFTER && !hintOpen);

    keyboard.hidden = over;
    end.hidden = !over;
    progress.replaceChildren(
      ...words.map((_, i) => el('span', { class: i === index ? 'now' : '' }, icon(results[i] === undefined ? 'dot' : results[i] ? 'star' : 'balloon'))),
    );
    progress.setAttribute('aria-label', `Woord ${index + 1} van ${words.length}`);
    place(showCard);
  }

  function place(withCard: boolean): void {
    const L = layout;
    const at = (node: HTMLElement, r: Rect) => Object.assign(node.style, { left: `${r.x}px`, top: `${r.y}px`, width: `${r.w}px`, height: `${r.h}px` });
    at(sceneBox, withCard ? L.sceneWithHint : L.scene);
    at(mid, L.mid);
    const w = boxWidth(L, game.units.length);
    const vars: Record<string, number> = {
      '--key': L.key, '--gap': L.gap, '--cols': L.cols, '--keys-h': L.keysH, '--btn': L.btn, '--pad': L.pad,
      '--box-w': w, '--box-h': L.boxH, '--box-gap': boxGap(L), '--board-pad': L.boardPad, '--picture': L.picture, '--card-pad': L.cardPad / 2,
      '--letter': Math.min(L.boxH * 0.68, w * 0.78),
    };
    for (const [name, value] of Object.entries(vars)) root.style.setProperty(name, name === '--cols' ? String(value) : `${value}px`);
    root.classList.toggle('compact', L.compact);
    root.classList.toggle('portrait', L.portrait);
    const top = root.getBoundingClientRect().top;
    setHorizon(top + (L.portrait ? (withCard ? L.sceneWithHint.h : L.scene.h) * 0.8 : L.stageH - 96));
  }

  const measure = () => {
    layout = gameLayout(root.clientWidth || window.innerWidth, root.clientHeight || window.innerHeight, keys.length);
  };
  const observer = new ResizeObserver(() => {
    measure();
    render();
  });
  measure();
  startWord();
  observer.observe(root);
  return { el: root, destroy: () => observer.disconnect() };
}
