import { describe, expect, it } from 'vitest';
import { toUnits } from '../src/lang/units';
import { balloonsLeft, isOpen, newGame, press, revealNext, statusOf, type Game } from '../src/state/game';
import { buildRound, markSeen, starsFor } from '../src/state/round';
import { DEFAULT_SETTINGS, INITIAL_PLAY, parsePlay } from '../src/state/settings';
import { addMany, addWord, cleanEmoji, EMPTY_LIST, findWord, levelOf, makeWord, mergeLists, parseLines, parseWordList, removeWord, restoreWord, type Word, type WordList } from '../src/state/words';

const play = (game: Game, keys: string) => keys.split(' ').reduce((g, key) => press(g, key).game, game);
const w = (text: string): Word => ({ text });

describe('spel', () => {
  it('één tik vult alle dezelfde letters', () => {
    const g = play(newGame(toUnits('banaan', 'letters'), 8), 'a');
    expect(g.units.filter((u) => isOpen(g, u))).toHaveLength(3);
    expect(statusOf(play(g, 'b n'))).toBe('geraden');
    expect(balloonsLeft(g)).toBe(8);
  });
  it('verliest bij de laatste ballon en reageert daarna niet meer', () => {
    const g = play(newGame(toUnits('vis', 'letters'), 6), 'a b c d e');
    expect([balloonsLeft(g), statusOf(g)]).toEqual([1, 'bezig']);
    const end = play(g, 'f');
    expect([balloonsLeft(end), statusOf(end)]).toEqual([0, 'op']);
    expect(press(end, 'v').result).toBe('niets');
  });
  it('dezelfde toets nog eens doet niets', () => {
    const g = play(newGame(toUnits('vis', 'letters'), 6), 'a');
    expect(press(g, 'a')).toEqual({ game: g, result: 'niets' });
  });
  it('letter in een tweeteken: één keer gratis met oplichtende toets, daarna een ballon', () => {
    const start = newGame(toUnits('ijs', 'letters'), 8);
    const first = press(start, 'i');
    expect([first.result, first.game.glow, balloonsLeft(first.game)]).toEqual(['bijna', ['ij'], 8]);
    const second = press(first.game, 'j');
    expect([second.result, second.game.glow, balloonsLeft(second.game)]).toEqual(['fout', [], 7]);
  });
  it('letter in twee tweetekens: beide lichten op; een al geraden tweeteken niet', () => {
    const start = newGame(toUnits('koekoos', 'klanken'), 8);
    expect(press(start, 'o').game.glow).toEqual(['oe', 'oo']);
    expect(press(play(start, 'oe'), 'o').game.glow).toEqual(['oo']);
    expect(press(play(start, 'oe oo'), 'o').result).toBe('fout');
  });
  it('los én in een tweeteken is gewoon goed; andersom is fout', () => {
    expect(press(newGame(toUnits('goedo', 'klanken'), 8), 'o').result).toBe('goed');
    expect(press(newGame(toUnits('koe', 'klanken', ['k', 'o', 'e']), 8), 'oe').result).toBe('fout');
  });
  it('accenten en leestekens', () => {
    expect(statusOf(play(newGame(toUnits("zo'n", 'letters'), 8), 'z o n'))).toBe('geraden');
    expect(statusOf(play(newGame(toUnits('zeeën', 'klanken'), 8), 'z ee e n'))).toBe('geraden');
  });
  it('hulp geeft de eerste dichte letter, zonder ballon', () => {
    const g = revealNext(play(newGame(toUnits('vis', 'letters'), 8), 'v'));
    expect(g.used).toEqual(['v', 'i']);
    expect(balloonsLeft(g)).toBe(8);
  });
});

describe('ronde', () => {
  const words = ['a1', 'b1', 'c1', 'd1', 'e1', 'f1', 'g1'].map(w);
  it('eerst nieuwe woorden, aangevuld zonder dubbele', () => {
    const r = buildRound(words, ['a1', 'b1', 'c1', 'd1', 'e1'], () => 0.5).map((x) => x.text);
    expect(new Set(r).size).toBe(5);
    expect(r.slice(0, 2).sort()).toEqual(['f1', 'g1']);
  });
  it('klein niveau: elk woord één keer; leeg niveau: leeg', () => {
    expect(buildRound([w('vis')], ['vis'], Math.random)).toEqual([w('vis')]);
    expect(buildRound([], [], Math.random)).toEqual([]);
  });
  it('stapel begint opnieuw als alles geweest is, en vergeet verwijderde woorden', () => {
    const two = [w('vis'), w('kip')];
    expect(markSeen(two, ['weg', 'vis'], 'kip')).toEqual(['kip']);
    expect(markSeen([...two, w('bus')], ['weg', 'vis'], 'kip')).toEqual(['vis', 'kip']);
  });
  it.each([
    [[true, true, true, true, false], 3], [[true, true, true, false, false], 2], [[true, false, false, false, false], 1],
    [[false, false, false, false, false], 1], [[true], 3], [[false], 1], [[true, false], 3], [[false, false, true, true], 2],
  ])('sterren %j = %i', (r, n) => expect(starsFor(r)).toBe(n));
});

describe('woordbeheer', () => {
  const list: WordList = [[w('vis'), w('kip'), w('bus')], [w('appel')], [], []];
  it('toevoegen, verhuizen en geen dubbele', () => {
    expect(addWord(list, 0, w('sok'))[0][0].text).toBe('sok');
    expect(addWord(list, 0, w('vis'))).toBe(list);
    const moved = addWord(list, 2, w('vis'));
    expect([levelOf(moved, 'vis'), moved[0].length]).toEqual([2, 2]);
  });
  it('verwijderen en ongedaan maken op dezelfde plek', () => {
    const gone = findWord(list, 'kip')!;
    const without = removeWord(list, 'kip');
    expect(levelOf(without, 'kip')).toBeNull();
    expect(restoreWord(without, gone)).toEqual(list);
    expect(restoreWord(list, gone)).toBe(list);
  });
  it('meer woorden tegelijk', () => {
    const r = parseLines(list, 'Sok\n\nmaan\r\nsok\nvis\nfout3\n');
    expect(r.words.map((x) => x.text)).toEqual(['sok', 'maan']);
    expect(r.skipped).toBe(3);
    expect(addMany(list, 0, r.words)[0].map((x) => x.text)).toEqual(['sok', 'maan', 'vis', 'kip', 'bus']);
  });
  it('bewaart alleen een afwijkende splitsing en een echte emoji', () => {
    expect(makeWord('koeien', '🐄', ['k', 'oe', 'ie', 'n'])).toEqual({ text: 'koeien', emoji: '🐄' });
    expect(makeWord('koeien', '', ['k', 'oe', 'i', 'e', 'n'])).toEqual({ text: 'koeien', sounds: ['k', 'oe', 'i', 'e', 'n'] });
    expect(makeWord('x1')).toBe('teken');
    expect(cleanEmoji('<b>')).toBeUndefined();
    expect(cleanEmoji('koe')).toBeUndefined();
    expect(cleanEmoji(' 🧑‍🚒 ')).toBe('🧑‍🚒');
  });
  it('samenvoegen: het apparaat wint', () => {
    const other: WordList = [[w('maan')], [{ text: 'vis', emoji: '🐟' }], [], []];
    const m = mergeLists(list, other);
    expect([m.added, m.present, levelOf(m.list, 'vis')]).toEqual([1, 1, 0]);
  });
  it('leest alleen geldige gegevens', () => {
    expect(parseWordList(null)).toBeNull();
    expect(parseWordList([[], []])).toBeNull();
    expect(parseWordList([[{ text: 'Vis' }, { text: 'v1s' }, null, 3], [{ text: 'vis' }], [], []])).toEqual([[w('vis')], [], [], []]);
    expect(parseWordList(EMPTY_LIST)).toEqual(EMPTY_LIST);
  });
});

describe('instellingen', () => {
  it('valt per veld terug op de standaard', () => {
    expect(parsePlay(null)).toEqual(INITIAL_PLAY);
    expect(parsePlay({ settings: { keys: 'x', balloons: 7, sound: 'ja' }, recent: [['vis', 3]] })).toEqual({ settings: DEFAULT_SETTINGS, recent: [['vis'], [], [], []] });
    expect(parsePlay({ settings: { keys: 'klanken', balloons: 10, sound: false } }).settings).toEqual({ keys: 'klanken', balloons: 10, sound: false });
  });
});
