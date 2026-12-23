import './fonts.css';
import './style.css';
import { startApp } from './presentation/app';
import { unlockAudio } from './presentation/sound';
import { BUILD_ID, setupPwa } from './pwa';
import { parsePlay } from './state/settings';
import { parseWordList } from './state/words';
import { createSlot } from './storage/storage';

// iOS staat geluid pas toe na een aanraking.
window.addEventListener('pointerdown', unlockAudio, { capture: true });

startApp(
  document.querySelector<HTMLDivElement>('#ui')!,
  { words: createSlot('words', parseWordList), previous: createSlot('previous', parseWordList), play: createSlot('play', parsePlay) },
  BUILD_ID,
);
setupPwa();
