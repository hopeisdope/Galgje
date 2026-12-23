import type { Word } from '../state/words';

const list = (text: string): Word[] =>
  text.split(' ').map((item) => {
    const [word, emoji] = item.split(':');
    return { text: word, emoji };
  });

/** Startwoorden per niveau (1, 2, 3 en 4 of meer lettergrepen). De ouder kan ze gewoon verwijderen. */
export const STARTER_WORDS: readonly (readonly Word[])[] = [
  list('vis:🐟 boom:🌳 schoen:👟 kaas:🧀 maan:🌙 fiets:🚲 beer:🐻 huis:🏠 brood:🍞 kip:🐔 trein:🚆 ster:⭐ bus:🚌 hond:🐶 sok:🧦'),
  list('banaan:🍌 konijn:🐰 robot:🤖 sleutel:🔑 vlinder:🦋 raket:🚀 kasteel:🏰 ijsje:🍦 zebra:🦓 giraf:🦒 wortel:🥕 tijger:🐯 ballon:🎈 kikker:🐸 dolfijn:🐬'),
  list('paraplu:☂️ kangoeroe:🦘 pannenkoek:🥞 ananas:🍍 krokodil:🐊 papegaai:🦜 regenboog:🌈 paddenstoel:🍄 telefoon:☎️ motorfiets:🏍️ aardappel:🥔 spinnenweb:🕸️ zonnebloem:🌻 microfoon:🎤 hamburger:🍔').map((w) =>
    // Automatisch zou hier 'nk' ontstaan, maar het is pannen + koek.
    w.text === 'pannenkoek' ? { ...w, sounds: ['p', 'a', 'n', 'n', 'e', 'n', 'k', 'oe', 'k'] } : w,
  ),
  list('watermeloen:🍉 televisie:📺 dinosaurus:🦖 sinaasappel:🍊 ambulance:🚑 avocado:🥑 chocolade:🍫 locomotief:🚂 limonade:🥤 verrekijker:🔭 politieauto:🚓 batterijtje:🔋 aubergine:🍆 accordeon:🪗 lampionnen:🏮'),
];
