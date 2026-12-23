import { describe, expect, it } from 'vitest';
import { parseWordList, type WordList } from '../src/state/words';
import { createSlot, KEY_PREFIX, type KV } from '../src/storage/storage';
import { fromFileText, toFileText } from '../src/storage/transfer';

function memory(init: Record<string, string> = {}) {
  const map = new Map(Object.entries(init));
  const kv: KV = { getItem: (k) => map.get(k) ?? null, setItem: (k, v) => void map.set(k, v), removeItem: (k) => void map.delete(k) };
  return { map, kv };
}
const A: WordList = [[{ text: 'vis' }], [], [], []];
const B: WordList = [[{ text: 'kip' }], [], [], []];
const slot = (kv: KV | null) => createSlot<WordList>('words', parseWordList, kv);

describe('opslag', () => {
  it('bewaart en leest; een ander spel op dezelfde origin blijft staan', () => {
    const { map, kv } = memory({ 'taalwereld:v1': 'x', 'rekenwereld:v1': 'y' });
    expect(slot(kv).load()).toEqual({ state: 'leeg', data: null });
    expect(slot(kv).save(A)).toBe(true);
    expect(slot(kv).save(B)).toBe(true);
    expect(slot(kv).load()).toEqual({ state: 'goed', data: B });
    expect([map.get('taalwereld:v1'), map.get('rekenwereld:v1')]).toEqual(['x', 'y']);
    expect([...map.keys()].filter((k) => !k.startsWith(KEY_PREFIX))).toHaveLength(2);
  });
  it('een bewust lege lijst is iets anders dan nog niets bewaard', () => {
    const { kv } = memory();
    slot(kv).save([[], [], [], []]);
    expect(slot(kv).load().state).toBe('goed');
  });
  it('kapot: herstelt uit de reservekopie en houdt het kapotte apart', () => {
    const { map, kv } = memory();
    slot(kv).save(A);
    slot(kv).save(B);
    map.set('galgje:words', '{kapot');
    expect(slot(kv).load()).toEqual({ state: 'hersteld', data: A });
    expect(map.get('galgje:words:corrupt')).toBe('{kapot');
    expect(slot(kv).save(B)).toBe(true);
    expect(JSON.parse(map.get('galgje:words:backup')!).data).toEqual(A); // niet overschreven door het kapotte
  });
  it('kapot zonder reserve, of van een andere app', () => {
    expect(slot(memory({ 'galgje:words': 'x' }).kv).load().state).toBe('kapot');
    expect(slot(memory({ 'galgje:words': '{"app":"anders","schemaVersion":1,"data":[]}' }).kv).load().state).toBe('kapot');
  });
  it('gegevens van een nieuwere app worden nooit overschreven', () => {
    const raw = '{"app":"galgje","schemaVersion":2,"data":{}}';
    const { map, kv } = memory({ 'galgje:words': raw });
    expect(slot(kv).load()).toEqual({ state: 'nieuwer', data: null });
    expect(slot(kv).save(A)).toBe(false);
    expect(map.get('galgje:words')).toBe(raw);
  });
  it('geen of volle opslag gooit nooit', () => {
    expect(slot(null).save(A)).toBe(false);
    const full: KV = { getItem: () => null, setItem: () => { throw new Error('vol'); }, removeItem: () => undefined };
    expect(slot(full).save(A)).toBe(false);
  });
});

describe('deelbestand', () => {
  it('heen en terug, ook met splitsing en emoji', () => {
    const list: WordList = [[], [{ text: 'koeien', emoji: '🐄', sounds: ['k', 'oe', 'i', 'e', 'n'] }], [], []];
    expect(fromFileText(toFileText(list))).toEqual(list);
    expect(fromFileText('\uFEFF' + toFileText(list))).toEqual(list);
  });
  it('weigert vreemde, nieuwere en lege bestanden', () => {
    expect(fromFileText('hallo')).toBe('kapot');
    expect(fromFileText('null')).toBe('kapot');
    expect(fromFileText('{"kind":"iets"}')).toBe('kapot');
    expect(fromFileText('{"kind":"galgje-woorden","version":2}')).toBe('nieuwer');
    expect(fromFileText('{"kind":"galgje-woorden","version":1,"levels":[[],[]]}')).toBe('kapot');
    expect(fromFileText('{"kind":"galgje-woorden","version":1,"levels":[[],[{"text":"<b>"}],[],[]]}')).toBe('leeg');
  });
});
