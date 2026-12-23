/** Eén woord raden. Puur. */
import type { Unit } from '../lang/units';

export interface Game {
  units: readonly Unit[];
  balloons: number;
  /** Alle getikte toetsen, in volgorde. */
  used: readonly string[];
  /** Toetsen die fout waren maar geen ballon kostten (letter binnen een tweeteken; één keer per woord). */
  free: readonly string[];
  /** Toetsen die nu oplichten als hint. */
  glow: readonly string[];
}

export type PressResult = 'goed' | 'fout' | 'bijna' | 'niets';
export type GameStatus = 'bezig' | 'geraden' | 'op';

export function newGame(units: readonly Unit[], balloons: number): Game {
  return { units, balloons, used: [], free: [], glow: [] };
}

const inWord = (game: Game, key: string) => game.units.some((u) => u.key === key);

export function mistakes(game: Game): number {
  return game.used.filter((k) => !inWord(game, k) && !game.free.includes(k)).length;
}

export function balloonsLeft(game: Game): number {
  return Math.max(0, game.balloons - mistakes(game));
}

export function isOpen(game: Game, unit: Unit): boolean {
  return unit.key === null || game.used.includes(unit.key);
}

export function statusOf(game: Game): GameStatus {
  if (game.units.every((u) => isOpen(game, u))) return 'geraden';
  return balloonsLeft(game) === 0 ? 'op' : 'bezig';
}

export function press(game: Game, key: string): { game: Game; result: PressResult } {
  if (statusOf(game) !== 'bezig' || game.used.includes(key)) return { game, result: 'niets' };
  const used = [...game.used, key];
  if (inWord(game, key)) return { game: { ...game, used, glow: [] }, result: 'goed' };
  // Zit de letter alleen verstopt in een tweeteken (i bij ijs)? Dan licht de juiste toets op.
  const inside = [...new Set(game.units.flatMap((u) => (u.key && u.key.length > 1 && u.key.includes(key) && !game.used.includes(u.key) ? [u.key] : [])))];
  if (key.length === 1 && inside.length && !game.free.length) {
    return { game: { ...game, used, free: [key], glow: inside }, result: 'bijna' };
  }
  return { game: { ...game, used, glow: [] }, result: 'fout' };
}

/** Hulp zonder plaatje en zonder stem: de eerste dichte letter cadeau. */
export function revealNext(game: Game): Game {
  const next = game.units.find((u) => !isOpen(game, u));
  return next?.key ? press(game, next.key).game : game;
}
