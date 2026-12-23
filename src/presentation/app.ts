import { STARTER_WORDS } from '../lang/starterWords';
import { buildRound, markSeen, starsFor } from '../state/round';
import { INITIAL_PLAY, type PlayData } from '../state/settings';
import type { Level, WordList } from '../state/words';
import type { Slot } from '../storage/storage';
import { goToPortal } from './portal';
import { gameScreen } from './screens/game';
import { levelScreen } from './screens/level';
import { parentScreen } from './screens/parent';
import { openParentGate } from './screens/parentGate';
import { resultScreen } from './screens/result';
import type { Screen } from './screens/types';
import { playSound, setSoundEnabled } from './sound';
import { dutchVoices, setSpeechEnabled, speak, stopSpeaking } from './speech';

export interface Slots {
  words: Slot<WordList>;
  /** Kopie van vóór een vervanging ("Vorige lijst terugzetten"). */
  previous: Slot<WordList>;
  play: Slot<PlayData>;
}

/** Schermnavigatie: niveau kiezen → ronde → sterren → niveau kiezen; ouders via het beginscherm. */
export function startApp(ui: HTMLElement, slots: Slots, build: string, rng: () => number = Math.random): void {
  const loaded = slots.words.load();
  let list: WordList = loaded.data ?? STARTER_WORDS;
  // Alleen bij de allereerste start bewaren: kapotte of nieuwere gegevens blijven zoals ze zijn.
  if (loaded.state === 'leeg') slots.words.save(list);
  let play: PlayData = slots.play.load().data ?? INITIAL_PLAY;
  let current: Screen | null = null;

  const applySound = () => {
    setSoundEnabled(play.settings.sound);
    setSpeechEnabled(play.settings.sound);
  };
  applySound();
  const hasVoice = () => play.settings.sound && dutchVoices().length > 0;

  function show(make: () => Screen): void {
    current?.destroy?.();
    stopSpeaking();
    current = make();
    ui.replaceChildren(current.el);
    ui.scrollTo?.(0, 0);
  }

  const goLevels = () =>
    show(() => levelScreen(list, { play: goRound, parents: () => openParentGate(ui, rng, goParents), portal: () => goToPortal() }));

  function goRound(level: Level): void {
    const words = buildRound(list[level], play.recent[level], rng);
    if (!words.length) return goLevels();
    show(() =>
      gameScreen({
        words,
        settings: play.settings,
        sound: playSound,
        speak,
        hasVoice,
        onWordDone: (word) => {
          play = { ...play, recent: play.recent.map((seen, i) => (i === level ? markSeen(list[level], seen, word.text) : seen)) };
          slots.play.save(play);
        },
        onRoundDone: (results) => {
          playSound('finish');
          show(() => resultScreen(starsFor(results), () => goRound(level), goLevels));
        },
        onQuit: goLevels,
      }),
    );
  }

  function goParents(): void {
    show(() =>
      parentScreen({
        wordsState: loaded.state,
        build,
        list: () => list,
        setList: (next) => {
          if (!slots.words.save(next)) return false;
          list = next;
          return true;
        },
        previousList: () => slots.previous.load().data,
        keepPrevious: (old) => slots.previous.save(old),
        settings: () => play.settings,
        setSettings: (settings) => {
          play = { ...play, settings };
          applySound();
          return slots.play.save(play);
        },
        speak,
        hasVoice,
        close: goLevels,
      }),
    );
  }

  goLevels();
}
