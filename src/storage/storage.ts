/**
 * Opslag in localStorage, in losse vakken: de woordenlijst (werk van de ouder) en de
 * speelgegevens. Elk vak heeft een eigen reservekopie.
 *
 * LET OP: alle spelletjes delen dezelfde origin. Deze module raakt alleen sleutels met het
 * prefix `galgje:` aan en roept nooit `localStorage.clear()` aan.
 */
export const APP_ID = 'galgje';
export const SCHEMA_VERSION = 1;
export const KEY_PREFIX = 'galgje:';

export type KV = Pick<globalThis.Storage, 'getItem' | 'setItem' | 'removeItem'>;

/** leeg = nog nooit bewaard; kapot = niets bruikbaars; nieuwer = gemaakt door een nieuwere app. */
export type LoadState = 'leeg' | 'goed' | 'hersteld' | 'kapot' | 'nieuwer';

export interface Slot<T> {
  load(): { state: LoadState; data: T | null };
  /** Geeft false als bewaren niet lukt, of niet mag omdat er nieuwere gegevens staan. */
  save(data: T): boolean;
}

interface Envelope {
  app: string;
  schemaVersion: number;
  data: unknown;
}

type Read<T> = { kind: 'leeg' | 'kapot' | 'nieuwer' } | { kind: 'goed'; data: T };

export function createSlot<T>(name: string, parse: (raw: unknown) => T | null, store: KV | null = safeLocalStorage()): Slot<T> {
  const key = KEY_PREFIX + name;
  const backupKey = `${key}:backup`;

  const read = (k: string): Read<T> => {
    try {
      const raw = store?.getItem(k);
      if (!raw) return { kind: 'leeg' };
      const box = JSON.parse(raw) as Envelope | null;
      if (!box || box.app !== APP_ID || typeof box.schemaVersion !== 'number') return { kind: 'kapot' };
      if (box.schemaVersion > SCHEMA_VERSION) return { kind: 'nieuwer' };
      const data = parse(box.data);
      return data === null ? { kind: 'kapot' } : { kind: 'goed', data };
    } catch {
      return { kind: 'kapot' };
    }
  };

  return {
    load() {
      const main = read(key);
      if (main.kind === 'goed') return { state: 'goed', data: main.data };
      if (main.kind === 'nieuwer') return { state: 'nieuwer', data: null };
      if (main.kind === 'kapot') {
        try {
          // Kapotte gegevens apart houden in plaats van stil overschrijven.
          store?.setItem(`${key}:corrupt`, store.getItem(key) ?? '');
        } catch {
          /* niet erg */
        }
      }
      const backup = read(backupKey);
      if (backup.kind === 'goed') return { state: 'hersteld', data: backup.data };
      return { state: main.kind, data: null };
    },
    save(data) {
      if (!store) return false;
      const main = read(key);
      if (main.kind === 'nieuwer') return false;
      try {
        const previous = store.getItem(key);
        store.setItem(key, JSON.stringify({ app: APP_ID, schemaVersion: SCHEMA_VERSION, data } satisfies Envelope));
        try {
          if (previous && main.kind === 'goed') store.setItem(backupKey, previous);
        } catch {
          /* de hoofdkopie staat er; de reserve is extra */
        }
        return true;
      } catch {
        return false;
      }
    },
  };
}

function safeLocalStorage(): KV | null {
  try {
    return globalThis.localStorage ?? null;
  } catch {
    return null;
  }
}
