# Plan: Galgje (nieuwe webapp in de spelletjesportal)

Status: v3, 2026-12-23, goedgekeurd door de reviewer; akkoord van de ouder op ontwerp en bouw. Mockups gereviewd en verwerkt (§2a).
Dit bestand verhuist in fase 0 naar de nieuwe repo als `IMPLEMENTATION_PLAN.md`.

## 1. Doel en keuzes

Een kind raadt een woord, letter voor letter. Het kind kiest zelf het aantal lettergrepen.
De ouder beheert de woorden per niveau.

| Onderwerp | Keuze | Door |
|---|---|---|
| Plek | eigen repo `Galgje`, eigen PWA op `/Galgje/`, eigen tegel in de portal | ouder |
| Toetsen | losse letters of klanktoetsen, instelbaar door de ouder | ouder |
| Fout geraden | een ballon knapt; het dier landt zacht. Geen galg | ouder |
| Meer apparaten | woordenlijst handmatig delen als bestand. Geen server | ouder |

Eigen repo, omdat TaalWereld een adaptieve leerlijn voor groep 3 is (alleen letters die de klas
heeft gehad). Galgje gebruikt vrije woorden en is voor meer leeftijden. De regels botsen.

## 2. Spelverloop

1. **Startscherm = niveaukeuze.** Vier grote knoppen met een cijfer, 1, 2, 3 of 4 even grote blokjes en een
   voorbeeldplaatje (bal, ap-pel, o-li-fant, he-li-kop-ter). Eén tik start het spel. Kiezen kan
   zonder lezen. Niveau 4 betekent "4 of meer".
2. **Spel.** Boven het dier aan de ballonnen, daaronder de lege vakjes, onderaan de toetsen.
   Goed: alle vakjes met die letter vullen zich. Fout: één ballon knapt en de toets wordt grijs.
   Een gebruikte toets doet daarna niets. Bij `reducedMotion()` verdwijnt de ballon zonder animatie.
3. **Hulp.** De 💡-knop toont het plaatje en zegt het woord. Hulp kost geen ballon.
   Na 3 fouten beweegt de knop zacht (stilstaand accent bij `reducedMotion()`).
4. **Einde van een woord.** Geraden: het dier juicht. Ballonnen op: het dier landt in het gras en
   het woord verschijnt. In beide gevallen spreekt de app het woord uit.
5. **Ronde** = 5 woorden. Heeft het niveau er minder, dan speelt het kind ze allemaal één keer.
   Zijn alle woorden geweest, dan begint de stapel opnieuw, ook midden in een ronde, maar nooit
   met een woord uit dezelfde ronde. Sterren: 3 bij hooguit één niet geraden woord, 2 als minstens
   de helft is geraden, anders 1.
6. Terugknop in een vaste hoek; de thuisknop naar de portal staat alleen op het beginscherm. Geen tijdsdruk, geen strafpunten.

### 2a. Vormgeving (na de ontwerpreview)

- Het woord staat op een donkerblauw bord. Leeg vakje: blauw met witte streep. Geraden: geel.
  Gemist aan het eind: stippelrand met witte letter, zonder knopschaduw.
- Toetsen zijn wit, klinkers in de klankstand lichtblauw. Goed geraden: donkergroen. Fout
  geraden: doorzichtig met stippelrand. Een oplichtende toets krijgt een dikke donkerblauwe rand.
- Muis: hangend tijdens het spel, juichend met confetti als het woord is geraden, zittend in het
  gras als de ballonnen op zijn. De hulpknop verdwijnt na afloop.
- Voortgang per woord: ster (geraden), grijze ballon (niet geraden), stip (komt nog), ring (nu).
- Staand: niveaus 2 bij 2; de hulpkaart staat tussen muis en bord en de muis wordt kleiner.
- Weinig hoogte (oudere iPad mini liggend, klankstand): compact bord en compacte hulpkaart. Past
  het dan nog niet (Safari met adresbalk), dan wordt de ruimte tussen de toetsen 4 px, zodat er 11
  op een rij passen.

### Lettergrepen zijn niet hetzelfde als moeilijkheid

Bij galgje is een kort woord vaak juist lastiger. Op "ba_" passen bal, bak, bas en bad, en elke
goede letter vult maar één vakje. Een lang woord geeft meer treffers en meer houvast. Daarom:
- het hulpmiddel (plaatje en gesproken woord) is er op elk niveau;
- het aantal ballonnen is een ouderinstelling: 6, 8 (standaard) of 10;
- de niveauknoppen tonen lettergrepen, geen "makkelijk" of "moeilijk".

Bij de eerste test met het kind kijken we of 1 lettergreep echt lastiger is. Zo ja, dan toont
niveau 1 standaard de eerste letter.

## 3. Letters en klanken

Een woord bestaat uit **eenheden**. Eén eenheid is één vakje en één toets.

| Stand | Toetsen | "schijf" |
|---|---|---|
| Letters (standaard) | 27: a t/m z plus ij | s c h ij f |
| Klanken | 42: `GRAPHEMES` uit TaalWereld | sch ij f |

- Alle toetsen zijn altijd zichtbaar, ook y en x. Een toets die alleen verschijnt als hij nodig
  is, verklapt het woord.
- **Losse letter die alleen binnen een tweeteken voorkomt** (i bij "ijs", o bij "boek" in de
  klankstand): de juiste toets licht op en de getikte toets wordt grijs. Dit is **één keer per
  woord** gratis; daarna kost het een ballon. Anders tikt een kind gratis alle letters af.
  Zit de letter in twee tweetekens, dan lichten beide toetsen op.
- **Omgekeerd** ("oe" getikt terwijl o en e los staan): gewoon fout.
- **Accenten:** é, è, ê, ë, ï, ö, ü, á, à, ó en ç tonen in het vakje zoals geschreven; de toets zonder
  accent vult ze. Andere tekens weigert de app met uitleg.
  Een trema begint altijd een nieuwe eenheid ("zeeën" = z ee ë n).
- **Koppelteken, spatie en apostrof** staan er meteen en tellen niet mee.
- **Splitsen gaat soms fout.** Langste match eerst geeft "koeien" = k oe **ie** n (moet oe i e
  zijn), "museum" met eu en "bijou" met ij. De ouder ziet de vakjes bij het invoeren en
  corrigeert met een tik: een eenheid splitsen of twee buren samenvoegen.
  Alleen een afwijkende klanksplitsing wordt bewaard; de letterstand volgt die (b i j ou).
- b, d en p gebruiken de SVG-letters uit TaalWereld, ook op de toetsen.
- De app spreekt nooit een losse letter uit (`speakable()`), alleen hele woorden. Voor opgeslagen
  woorden is een eigen regel nodig: `speakable()` weigert nu ook "auto's" en "t-shirt", omdat het
  daar een los teken in ziet.

**Maatvoering.** Toetsen ≥ 88 px met 8 px tussenruimte. Op een iPad mini staand (744 px) passen er
7 naast elkaar: 4 rijen letters of 6 rijen klanken. Liggend (1133 px) passen er 11: 3 of 4 rijen.
De krapste opmaak is een oudere iPad mini liggend (1024×768) in de klankstand: 10 per rij, dus
5 rijen van samen 472 px. Er blijft dan ± 290 px over, en in Safari met adresbalk nog ± 70 px
minder. Dier, vakjes en knoppen staan daar naast elkaar. Deze opmaak wordt in fase 2 als eerste
gebouwd en gemeten. Op een telefoon mogen alleen de toetsen kleiner zijn (≥ 44 px): een bewuste
uitzondering op de 88 px-regel, want iPad is het doel.

## 4. Oudergedeelte

Achter dezelfde poort als TaalWereld: 2 seconden vasthouden, dan een keersom.

**Woorden**
- Een tabblad per niveau (1, 2, 3, 4+) met het aantal woorden.
- Toevoegen: woord typen, optioneel een emoji, "Luister" om de uitspraak te controleren, opslaan.
  Meer woorden tegelijk: één per regel plakken.
- De app telt de lettergrepen en waarschuwt bij een afwijking ("lijkt 3 lettergrepen te hebben").
  De telling is een schatting en blokkeert nooit: de ouder beslist.
- Verwijderen: één tik op het kruisje, daarna 10 seconden "Ongedaan maken".
- Controle: 2 tot 12 vakjes, gemeten in de letterstand, zodat elk woord op één regel past.
  Toegestaan: letters, de accenten uit §3, koppelteken, spatie en apostrof. De app maakt kleine
  letters, zet een krulapostrof (iPad-toetsenbord) om naar een rechte en normaliseert naar NFC. Een woord staat in hooguit één niveau; bij een dubbel
  woord biedt de app aan het te verplaatsen.
- Startlijst: ± 15 woorden met emoji per niveau. Het zijn gewone woorden: ook die zijn te
  verwijderen en komen na een update niet terug. "Startwoorden terugzetten" voegt alleen de
  ontbrekende toe.

**Leeg niveau.** Het kind ziet een niveau zonder woorden niet. Zijn alle niveaus leeg, dan toont
het startscherm het dier met het ouderknopje.

**Delen**
- "Deel woordenlijst" opent het deelmenu (Web Share met bestand); lukt dat niet, dan een download.
- "Lees woordenlijst in" kiest een bestand en toont eerst een voorbeeld ("12 nieuw, 3 dubbel").
  De ouder kiest **Toevoegen** (standaard) of **Vervangen**. Vervangen vraagt om bevestiging en
  bewaart eerst een kopie van de oude lijst ("Vorige lijst terugzetten").
- Bij Toevoegen wint het apparaat: staat een woord er al, dan blijven niveau, emoji en splitsing
  zoals ze zijn. Een leeg, kapot of nieuwer bestand wordt geweigerd met uitleg.
- Elk woord uit een bestand doorloopt dezelfde controle als een getypt woord. Tekst uit het
  bestand komt alleen via `textContent` op het scherm, want alle games delen één origin.
- Het bestand is gewone tekst (`.txt` met JSON). Of iPadOS `.json` in het deelmenu toelaat, is
  onzeker; `.txt` is de veilige keuze. Te controleren op een echte iPad.
- Verwijderingen reizen niet mee bij Toevoegen. Wie exact dezelfde lijst wil, kiest Vervangen.

**Instellingen:** toetsenstand, aantal ballonnen, geluid. Ze gelden per apparaat. Spelen twee
kinderen met een andere stand op één iPad, dan moet de ouder wisselen; profielen zitten niet in v1.

## 5. Opslag

- Zelfde origin als de andere games: alleen sleutels met prefix `galgje:`, nooit
  `localStorage.clear()`. Eigen kenmerk `app: 'galgje'`, `SCHEMA_VERSION` = 1.
- Twee losse sleutels, elk met een reservekopie: `galgje:words` (vier lijsten, één per niveau)
  en `galgje:play` (`{ settings, recent }`). Samen in één sleutel zou elk gespeeld woord de
  reservekopie van de lijst overschrijven.
- `Word = { text, emoji?, sounds? }`. `recent` voorkomt herhaling: een
  woord komt pas terug als het hele niveau is geweest.
- De startlijst komt er alleen als `galgje:words` nog niet bestaat, dus niet bij kapotte data.
- Data van een **nieuwer** schema wordt nooit overschreven (in TaalWereld nog een open punt). Het
  kind speelt dan met de startlijst; de ouder leest "Werk de app bij" en kan niets wijzigen.
- Mislukt opslaan, dan ziet de ouder dat meteen bij het toevoegen.
- **Valkuil:** Safari en een app op het beginscherm hebben op iPadOS gescheiden opslag. Voer de
  woorden in via dezelfde weg als waarlangs het kind speelt. Dit staat ook in het oudergedeelte.
- Eigen woorden (ook namen) staan alleen op het apparaat en in het gedeelde bestand, nooit in de
  publieke repo.

## 6. Architectuur

Zelfde stack als TaalWereld: TypeScript strict, Vite, vite-plugin-pwa, Vitest, GitHub Pages.
Code wordt gekopieerd, niet gedeeld via een pakket (zoals RekenWereld naar TaalWereld).

```
src/
  lang/          PUUR: units (splitsen, samenvoegen), syllables (schatting), normalize, starterWords
  state/         PUUR: game (raden, ballonnen, einde), round (woordkeuze, sterren), words (beheer, samenvoegen), settings
  storage/       opslag en migratie; transfer (bestand lezen en schrijven)
  presentation/  schermen level, game, result, parent; keyboard, balloons, mascot
```

- **Vrijwel ongewijzigd over:** TS-config, eslint, deploy-workflow, hooks, `pwa.ts`, `dom.ts`,
  `motion.ts`, `sound.ts`, `speech.ts`, `portal.ts`, `letters.ts`, `parentGate.ts`, Andika.
- **Aanpassen:** `vite.config.ts` (naam, manifest), `texts.ts` (`speakable`), CSS, `storage.ts` (sleutels, nieuwer schema), `graphemes.ts` (accenten; `splitGraphemes`
  gooit nu een fout bij een onbekend teken), `CLAUDE.md`, reviewer, `e2e/helpers.cjs`.
- **Nieuw:** `game`, `words`, `transfer`, toetsenbord, ballonnen, het dier (SVG, geen emoji), woordbeheer.

## 7. Fasen

| Fase | Inhoud | Klaar als |
|---|---|---|
| 0 Skelet | repo, config, eigen opslag, leeg startscherm | `npm run check` groen; opslag van andere games blijft staan (test) |
| 1 Logica | `lang`, `state`, startlijst | unit-tests op §3 en op leeg niveau, 1 woord, dubbele letters, laatste ballon |
| 2 Spelen | niveaukeuze, beide toetsenstanden, ballonnen, hulp, ronde | e2e speelt alle niveaus uit; toetsen ≥ 88 px op iPad mini (744×1133 en 768×1024) staand en liggend, in beide standen, ook met Safari-adresbalk |
| 3 Ouder | woordbeheer, splitsing corrigeren, instellingen | e2e: toevoegen, spelen, verwijderen, herladen; **eerste live-gang** |
| 4 Delen | export, import, samenvoegen | e2e met heen en terug; kapot en vreemd bestand laat de lijst ongemoeid; check op twee iPads |
| 5 Portal | tegel en icoon | tegel werkt, ook offline |

Fase 5 kan direct na fase 3. Per fase één review door de reviewer-agent, vóór `main`.

**Portal (`hopeisdope.github.io`):** tegel in `index.html`, `icons/galgje.png`, het icoon in `FILES`
van `sw.js` en `VERSION` naar `portal-v3`. Ontbreekt het icoon op de server, dan mislukt `addAll`
en daarmee de hele update van de service worker. TaalWereld heeft nog **geen** tegel (fase 7 van
het eigen plan). Voeg beide samen toe: 6 tegels. Liggend worden dat 3 kolommen, met een raster van hooguit ± 750 px
breed; bij de huidige 1100 px past het niet in de hoogte. Staand blijven het 2 kolommen en 3 rijen.
Controleer beide standen op iPad mini.

## 8. Risico's

| Risico | Aanpak |
|---|---|
| Korte woorden te moeilijk | hulpknop, aantal ballonnen, eerste letter tonen na de test (§2) |
| Stem spreekt een eigen woord raar uit | "Luister" bij het invoeren; emoji als tweede hulp |
| Geen lokale Nederlandse stem, of geluid uit | bij elke tik opnieuw controleren (`dutchVoices()`); "Luister" meldt het aan de ouder; hulp toont alleen de emoji; zonder emoji de eerste nog verborgen letter |
| Emoji roept een ander woord op | alleen hulp, geen opdracht; de ouder kan hem wijzigen |
| Klankstand past niet liggend | eerst bouwen en meten; anders klinkers en medeklinkers in twee kolommen |
| Lijst kwijt (Safari wist opslag) | `storage.persist()`, reservekopie, deelbestand als back-up |

## 9. Nodig van de ouder

1. ~~Akkoord op plan, ontwerp en eigen repo~~ (gegeven op 2026-12-23).
2. De repo aanmaken; daarna *Settings → Pages → Source = GitHub Actions*.
3. Toestemming voor de wijziging in de portal-repo, met of zonder de tegel van TaalWereld.
