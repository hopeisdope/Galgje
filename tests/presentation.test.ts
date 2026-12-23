import { describe, expect, it } from 'vitest';
import { STARTER_WORDS } from '../src/lang/starterWords';
import { boxGap, boxWidth, gameLayout } from '../src/presentation/layout';
import { glyphTransform } from '../src/presentation/letters';
import { rankVoices } from '../src/presentation/speech';
import { speakable } from '../src/presentation/texts';

describe('stem', () => {
  it('spreekt hele woorden uit, nooit een losse letter of klank', () => {
    for (const t of ['b', 'sch', 'ng', '', "'s", '-']) expect(speakable(t)).toBe(false);
    for (const t of ["auto's", 't-shirt', 'ei', 'één', ...STARTER_WORDS.flat().map((w) => w.text)]) expect(speakable(t)).toBe(true);
  });
  it('gebruikt alleen lokale Nederlandse stemmen', () => {
    const v = (lang: string, localService: boolean) => ({ name: lang, lang, voiceURI: lang, localService });
    expect(rankVoices([v('nl-NL', false), v('en-US', true), v('nl-BE', true), v('nl-NL', true)]).map((x) => x.lang)).toEqual(['nl-NL', 'nl-BE']);
  });
});

describe('spiegelletters', () => {
  it('b, d en p zijn dezelfde vorm', () => {
    expect(['b', 'd', 'p'].map((l) => glyphTransform(l as 'b'))).toEqual(['translate(0 0) scale(1 -1)', 'translate(1155 0) scale(-1 -1)', 'translate(0 -1040)']);
  });
});

describe('maatvoering', () => {
  const tablets = [[744, 1133], [1133, 744], [1133, 674], [768, 1024], [1024, 768], [1024, 698], [820, 1180], [1366, 1024]];
  const phones = [[390, 844], [390, 700], [844, 390], [360, 640]];
  it.each([...tablets, ...phones])('%i × %i past, in beide toetsenstanden', (w, h) => {
    for (const count of [27, 42]) {
      const L = gameLayout(w, h, count);
      expect(L.key).toBeGreaterThanOrEqual(Math.min(w, h) >= 600 ? 88 : 44);
      expect(L.cols * (L.key + L.gap) - L.gap).toBeLessThanOrEqual(w);
      expect(L.stageH + L.keysH).toBeLessThanOrEqual(h);
      const box = boxWidth(L, 12);
      expect(box).toBeGreaterThanOrEqual(20);
      expect(box * 12 + boxGap(L) * 11 + 2 * L.boardPad).toBeLessThanOrEqual(L.mid.w);
      expect(L.sceneWithHint.h).toBeGreaterThanOrEqual(60);
      expect(L.mid.x + L.mid.w).toBeLessThanOrEqual(w);
    }
  });
});
