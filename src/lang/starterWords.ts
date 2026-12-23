import type { Word } from '../state/words';

const list = (text: string): Word[] =>
  text.split(' ').map((item) => {
    const [word, emoji] = item.split(':');
    return { text: word, emoji };
  });

/** Startwoorden per niveau (1, 2, 3 en 4 of meer lettergrepen). De ouder kan ze gewoon verwijderen. */
export const STARTER_WORDS: readonly (readonly Word[])[] = [
  list('vis:🐟 boom:🌳 schoen:👟 kaas:🧀 maan:🌙 fiets:🚲 beer:🐻 huis:🏠 brood:🍞 kip:🐔 trein:🚆 ster:⭐ bus:🚌 hond:🐶 sok:🧦 kat:🐱 muis:🐭 koe:🐄 paard:🐴 schaap:🐑 geit:🐐 eend:🦆 uil:🦉 slang:🐍 bij:🐝 mier:🐜 zon:☀️ wolk:☁️ vuur:🔥 bloem:🌸 peer:🍐 taart:🎂 oor:👂 boek:📖 bed:🛏️ stoel:🪑 deur:🚪 jas:🧥 broek:👖 hoed:🎩'),
  list('banaan:🍌 konijn:🐰 robot:🤖 sleutel:🔑 vlinder:🦋 raket:🚀 kasteel:🏰 ijsje:🍦 zebra:🦓 giraf:🦒 wortel:🥕 tijger:🐯 ballon:🎈 kikker:🐸 dolfijn:🐬 emmer:🪣 citroen:🍋 druiven:🍇 kersen:🍒 tomaat:🍅 koekje:🍪 pizza:🍕 eekhoorn:🐿️ egel:🦔 schildpad:🐢 walvis:🐋 inktvis:🐙 hamster:🐹 panda:🐼 kameel:🐫 varken:🐷 auto:🚗 vliegtuig:✈️ tractor:🚜 voetbal:⚽ gitaar:🎸 trommel:🥁 wekker:⏰ hamer:🔨 lepel:🥄'),
  list('paraplu:☂️ kangoeroe:🦘 pannenkoek:🥞 ananas:🍍 krokodil:🐊 papegaai:🦜 regenboog:🌈 paddenstoel:🍄 telefoon:☎️ motorfiets:🏍️ aardappel:🥔 spinnenweb:🕸️ zonnebloem:🌻 microfoon:🎤 hamburger:🍔 zeehondje:🦭 gorilla:🦍 flamingo:🦩 komkommer:🥒 paprika:🫑 boterham:🥪 spaghetti:🍝 zeilbootje:⛵ brandweerman:👨‍🚒 politie:👮 astronaut:🧑‍🚀 tovenaar:🧙 prinsesje:👸 zonnebril:🕶️ saxofoon:🎷 computer:💻 dobbelsteen:🎲 basketbal:🏀 kokosnoot:🥥 kalender:📅 wereldbol:🌍 vrachtwagen:🚚 vogeltje:🐦 kuikentje:🐤 teddybeer:🧸').map((w) =>
    // Automatisch zou hier 'nk' ontstaan, maar het is pannen + koek.
    w.text === 'pannenkoek' ? { ...w, sounds: ['p', 'a', 'n', 'n', 'e', 'n', 'k', 'oe', 'k'] } : w,
  ),
  list('watermeloen:🍉 televisie:📺 dinosaurus:🦖 sinaasappel:🍊 ambulance:🚑 avocado:🥑 chocolade:🍫 locomotief:🚂 limonade:🥤 verrekijker:🔭 politieauto:🚓 batterijtje:🔋 aubergine:🍆 accordeon:🪗 lampionnen:🏮 olifantje:🐘 dromedaris:🐪 rinoceros:🦏 toiletpapier:🧻 thermometer:🌡️ winkelwagen:🛒 schilderijtje:🖼️ circustentje:🎪 tafeltennis:🏓 superheldin:🦸‍♀️ detective:🕵️ bibliotheek:📚 koptelefoon:🎧 envelopje:✉️ medicijnen:💊 avondeten:🍽️ kippenpootje:🍗 fototoestel:📷 videocamera:📹 salamander:🦎 regenwolkje:🌧️ wereldbeker:🏆 onderbroekje:🩲 helikopter:🚁 diamantje:💎'),
];
