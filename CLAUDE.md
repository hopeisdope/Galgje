# Galgje

Nederlandstalig galgje als PWA voor kinderen vanaf 6 jaar, op iPad en iPad mini. Geen galg: een
muis hangt aan ballonnen, elke fout laat er één knappen. Het kind kiest het aantal lettergrepen,
de ouder beheert de woorden. Zusje van TaalWereld en RekenWereld (zelfde stack en werkwijze).

## Sessiestart
Lees eerst `WORKLIST.md`. Houd `HANDOFF.md` actueel aan het eind van lange sessies.
Plan, spelregels en fasen: `IMPLEMENTATION_PLAN.md`.

## Stack
- TypeScript 5.9 (strict), Vite 8, Node 22 (`.nvmrc`), HTML/CSS/SVG
- Lettertype Andika meegeleverd (`src/assets/fonts`, OFL); PWA via vite-plugin-pwa
- Opslag: alleen `localStorage`, op het apparaat
- Tests: Vitest (unit), Playwright-scripts in `e2e/` (lokaal)
- Hosting: GitHub Pages via `.github/workflows/deploy.yml` (push naar `main`)

## Commando's

```bash
npm ci && npm run dev        # http://localhost:5173/
npm run preview:pages        # productiebuild op http://localhost:4173/Galgje/
npm test                     # unit-tests
npm run check                # lint + typecheck + tests + build, zoals CI
npm run e2e                  # play, parent en layout tegelijk (met preview:pages in een andere terminal)
SHOTS=1 node e2e/layout.cjs  # ook schermafdrukken in e2e/output
```

## Git
- Werkbranch tot de ouder iets anders zegt; `main` = live voor het kind, alleen met toestemming.
- Tussentijds committen en pushen naar de werkbranch mag altijd (geen review nodig).
- Naar `main` alleen na de review van de fase; de pre-push-hook (`.githooks/pre-push`) weigert een
  push naar `main` waarvan de laatste commit geen `Reviewed-by: reviewer-agent` heeft.

## Review (verplicht, per fase)
- De reviewer-agent (`.claude/agents/reviewer.md`, draait op Sonnet) keurt **elk plan** en
  **elke fase** goed: één review vlak voordat het werk naar `main` gaat, over alles sinds de
  laatste goedgekeurde commit. Niet per commit.
- Vóór de review: `npm run check` en de e2e die bij de wijziging horen. Geef de reviewer de
  uitkomsten en het bericht van de afsluitende commit.
- `AFGEKEURD`: de blokkerende punten oplossen, daarna een herreview van alleen die punten.
  Belangrijke en kleine punten die klein en duidelijk zijn, lost de hoofdagent op zonder nieuwe
  ronde en noemt ze in het commitbericht.
- De afsluitende commit krijgt de trailer `Reviewed-by: reviewer-agent`.
- Hooks aanzetten per clone (ook in een nieuwe cloud-sessie): `git config core.hooksPath .githooks`.
  `commit-msg` bewaakt de boekhouding, `pre-push` de review vóór `main`.
- De reviewer wijzigt zelf niets.

## Zuinig werken (tokens)
- Korte sessies: na een afgeronde fase `HANDOFF.md` bijwerken en in een nieuwe sessie verder,
  in plaats van één steeds langer gesprek.
- Gericht lezen (`grep`, regelbereik) in plaats van hele bestanden of mappen; van lange
  uitvoer (tests, build) alleen de staart of de fouten tonen.
- Schermafdrukken alleen bekijken bij opmaakwijzigingen, hooguit 1–2 per wijziging; verder de
  e2e-uitkomsten (tekst) gebruiken.
- Geen subagents voor wat de hoofdagent zelf snel kan; de reviewer is de uitzondering.

## Conventies
- Code-identifiers in het Engels; teksten, comments en documentatie in het Nederlands.
- Lagen: `lang` (toetsen, vakjes, lettergrepen, startwoorden) → `state` (pure regels) →
  `presentation` (DOM/SVG). `src/lang`, `src/state` en `presentation/layout.ts` puur en unit-getest.
- Eén vakje = één toets (`Unit`). Een leesteken heeft geen toets en staat er meteen.
- Alle toetsen altijd zichtbaar: een toets die alleen verschijnt als hij nodig is, verklapt het woord.
- Nooit een losse letter uitspreken (`speakable()`); het woord pas bij hulp of na afloop.
- Knoppen voor het kind minimaal 88×88 CSS-px; op een telefoon mogen ze kleiner (toetsen ≥ 44).
  Oudergedeelte ≥ 44. Geen tijdsdruk, geen strafpunten, altijd minstens één ster.
- Tekst van de ouder of uit een bestand alleen via `textContent`; elk woord door `makeWord()`.
- Opslag: alleen sleutels met prefix `galgje:`; nooit `localStorage.clear()` (alle spelletjes staan
  op dezelfde origin). Schema wijzigen = `SCHEMA_VERSION` ophogen + migratie in `src/storage/`.
- Nooit hardgecodeerde paden naar `/Galgje/`; enige uitzondering `presentation/portal.ts`.
- Geen externe netwerkverzoeken. Publieke repo: geen persoonsgegevens of eigen woorden.
