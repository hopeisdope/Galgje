import type { KeyMode } from '../lang/graphemes';
import { LEVELS } from './words';

export const BALLOON_OPTIONS = [6, 8, 10] as const;
export type Balloons = (typeof BALLOON_OPTIONS)[number];

export interface Settings {
  keys: KeyMode;
  balloons: Balloons;
  sound: boolean;
}

export const DEFAULT_SETTINGS: Settings = { keys: 'letters', balloons: 8, sound: true };

export interface PlayData {
  settings: Settings;
  /** Per niveau de woorden die al geweest zijn. */
  recent: string[][];
}

export const INITIAL_PLAY: PlayData = { settings: DEFAULT_SETTINGS, recent: LEVELS.map(() => []) };

export function parsePlay(raw: unknown): PlayData {
  const d = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>;
  const s = (d.settings && typeof d.settings === 'object' ? d.settings : {}) as Record<string, unknown>;
  const recent = Array.isArray(d.recent) ? d.recent : [];
  return {
    settings: {
      keys: s.keys === 'klanken' ? 'klanken' : 'letters',
      balloons: BALLOON_OPTIONS.find((b) => b === s.balloons) ?? DEFAULT_SETTINGS.balloons,
      sound: s.sound !== false,
    },
    recent: LEVELS.map((i) => (Array.isArray(recent[i]) ? recent[i].filter((x: unknown): x is string => typeof x === 'string') : [])),
  };
}
