/** Maatvoering van het speelscherm. Puur, zodat elke schermmaat in een unit-test te controleren is. */
export interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface GameLayout {
  portrait: boolean;
  key: number;
  gap: number;
  cols: number;
  keysH: number;
  /** Ronde knoppen (terug, hulp, luister). */
  btn: number;
  pad: number;
  /** Alles boven de toetsen. */
  stageH: number;
  scene: Rect;
  sceneWithHint: Rect;
  /** Hier staan hulpkaart en bord, het bord onderaan. */
  mid: Rect;
  boardPad: number;
  boxMax: number;
  boxH: number;
  picture: number;
  /** Binnenruimte van de hulpkaart, boven en onder samen. */
  cardPad: number;
  compact: boolean;
}

const KEY = 88;
/** Alleen op een telefoon worden toetsen kleiner; nooit onder de 44. */
const MIN_KEY = 44;
const SIDE = 8;
const BOTTOM = 16;

interface Grid {
  key: number;
  gap: number;
  cols: number;
  keysH: number;
  stageH: number;
}

function grid(w: number, h: number, count: number, key: number, gap: number): Grid {
  const cols = Math.min(key === KEY ? 11 : 14, Math.max(1, Math.floor((w - 2 * SIDE + gap) / (key + gap))));
  const keysH = Math.ceil(count / cols) * (key + gap) - gap;
  return { key, gap, cols, keysH, stageH: h - keysH - BOTTOM };
}

const buttonSize = (key: number) => Math.max(52, key);

function chooseGrid(w: number, h: number, count: number, portrait: boolean): Grid {
  const minStage = (key: number) => ((portrait ? 430 : 240) * buttonSize(key)) / KEY;
  const comfy = grid(w, h, count, KEY, 8);
  if (comfy.stageH >= (portrait ? 430 : 268)) return comfy;
  for (const gap of [8, 4]) {
    const g = grid(w, h, count, KEY, gap);
    if (g.stageH >= minStage(KEY)) return g;
  }
  for (let key = KEY - 4; key > MIN_KEY; key -= 2) {
    const g = grid(w, h, count, key, 6);
    if (g.stageH >= minStage(key)) return g;
  }
  return grid(w, h, count, MIN_KEY, 6);
}

export function gameLayout(w: number, h: number, keyCount: number): GameLayout {
  const portrait = h > w;
  const { key, gap, cols, keysH, stageH } = chooseGrid(w, h, keyCount, portrait);
  const btn = buttonSize(key);
  const s = btn / KEY;
  const pad = key === KEY ? 24 : 10;
  const compact = !portrait && stageH < 340 * s;
  const boardPad = (compact ? 10 : 16) * s;
  const boxH = (compact ? 80 : 96) * s;
  const boardH = boxH + 2 * boardPad + 8 * s;
  const cardPad = (compact ? 8 : 28) * s;

  if (portrait) {
    const free = stageH - boardH - 12;
    const picture = Math.min(130 * s, Math.max(btn, free * 0.28));
    const cardH = picture + cardPad + 12;
    const x = pad + btn + 8;
    const scene = { x, y: 8, w: w - 2 * x, h: free - 8 };
    return {
      portrait, key, gap, cols, keysH, btn, pad, stageH, boardPad, boxH, compact, picture, cardPad,
      boxMax: 100 * s,
      scene,
      sceneWithHint: { ...scene, h: Math.max(60, scene.h - cardH - 8) },
      mid: { x: SIDE, y: 0, w: w - 2 * SIDE, h: stageH - 12 },
    };
  }
  const sceneX = pad + btn + 6;
  const scene = { x: sceneX, y: 8, w: Math.min(290, w * 0.26), h: stageH - 16 };
  const midX = scene.x + scene.w + 8;
  return {
    portrait, key, gap, cols, keysH, btn, pad, stageH, boardPad, boxH, compact, cardPad,
    boxMax: 100 * s,
    picture: Math.max(40, Math.min(130 * s, stageH - boardH - 12 - 16 - cardPad)),
    scene,
    sceneWithHint: scene,
    mid: { x: midX, y: 6, w: w - midX - Math.min(pad, 20), h: stageH - 18 },
  };
}

/** Breedte van één vakje, zodat alle vakjes op één regel passen. */
export function boxWidth(layout: GameLayout, count: number): number {
  const gap = boxGap(layout);
  return Math.min(layout.boxMax, Math.floor((layout.mid.w - 2 * layout.boardPad - (count - 1) * gap) / count));
}

export function boxGap(layout: GameLayout): number {
  return layout.btn >= KEY ? 8 : 4;
}
