import { estimateSyllables } from '../../lang/syllables';
import { STARTER_WORDS } from '../../lang/starterWords';
import { canJoin, joinAt, splitAt, splitWord } from '../../lang/units';
import { normalizeWord } from '../../lang/normalize';
import { BALLOON_OPTIONS, type Settings } from '../../state/settings';
import {
  addMany, addWord, countWords, findWord, levelOf, LEVELS, makeWord, mergeLists, parseLines, removeWord, restoreWord,
  type Level, type Removed, type Word, type WordList,
} from '../../state/words';
import type { LoadState } from '../../storage/storage';
import { fromFileText, MAX_FILE_BYTES, toFileText } from '../../storage/transfer';
import { bigButton, el } from '../dom';
import { icon } from '../icons';
import { letterEl } from '../letters';
import { shareText } from '../shareFile';
import { fileProblemText, LEVEL_NAMES, plural, problemText } from '../texts';
import { setHorizon } from './fit';
import type { Screen } from './types';

const UNDO_MS = 10_000;
const SAVE_FAILED = 'Bewaren lukt niet. Misschien is de opslag vol of staat Safari in privémodus.';
const nWords = (n: number) => plural(n, 'woord', 'woorden');

export interface ParentContext {
  wordsState: LoadState;
  build: string;
  list(): WordList;
  /** Bewaart de lijst; false als dat niet lukt. */
  setList(list: WordList): boolean;
  previousList(): WordList | null;
  keepPrevious(list: WordList): boolean;
  settings(): Settings;
  setSettings(settings: Settings): boolean;
  speak(text: string): void;
  hasVoice(): boolean;
  close(): void;
}

/** Oudergedeelte: woorden beheren, instellingen en delen. */
export function parentScreen(ctx: ParentContext): Screen {
  let tab: 'woorden' | 'instellingen' = 'woorden';
  let level: Level = LEVELS.find((l) => ctx.list()[l].length > 0) ?? 0;
  let undo: Removed | null = null;
  let undoTimer: number | undefined;
  /** Bij gegevens van een nieuwere app mag hier niets gewijzigd worden. */
  const locked = ctx.wordsState === 'nieuwer';

  const nav = el('nav', { class: 'parent-nav' });
  const main = el('div', { class: 'parent-main' });
  const root = el('div', { class: 'screen parent-screen' }, el('header', { class: 'parent-header' }, el('h1', {}, 'Voor ouders'), nav), notice(), main);
  setHorizon(-200);
  show();

  function notice(): HTMLElement | null {
    const text = {
      nieuwer: 'Deze woordenlijst is gemaakt met een nieuwere versie. Werk de app bij: sluit hem helemaal af en open hem opnieuw met internet. Tot die tijd speelt je kind met de startwoorden.',
      kapot: 'De woordenlijst was beschadigd en niet te herstellen. Je ziet nu de startwoorden.',
      hersteld: 'De woordenlijst was beschadigd. Dit is de laatste reservekopie; controleer of je laatste wijziging erin staat.',
      goed: '',
      leeg: '',
    }[ctx.wordsState];
    return text ? el('p', { class: 'message bad', role: 'status' }, text) : null;
  }

  function show(): void {
    window.clearTimeout(undoTimer);
    undo = null;
    const tabButton = (id: typeof tab, label: string) => {
      const button = bigButton(label, () => { tab = id; show(); }, 'nav-button');
      button.setAttribute('aria-pressed', String(tab === id));
      button.dataset.tab = id;
      return button;
    };
    nav.replaceChildren(tabButton('woorden', 'Woorden'), tabButton('instellingen', 'Instellingen en delen'), bigButton('Sluiten', ctx.close, 'nav-button close'));
    main.replaceChildren(...(tab === 'woorden' ? wordsTab() : settingsTab()));
  }

  // ---------- Woorden ----------

  function wordsTab(): HTMLElement[] {
    let many = false;
    let parts: string[] = [];
    let partsFor = '';

    const input = el('input', { class: 'word-input', type: 'text', autocomplete: 'off', autocapitalize: 'none', autocorrect: 'off', spellcheck: 'false', enterkeyhint: 'done' });
    const emoji = el('input', { class: 'emoji-input', type: 'text', autocomplete: 'off' });
    const area = el('textarea', { class: 'many-input', autocapitalize: 'none', autocorrect: 'off', spellcheck: 'false', rows: 8 });
    const units = el('div', { class: 'units' });
    const unitsLabel = el('div', { class: 'units-label' }, 'Vakjes met klanktoetsen');
    const unitsHelp = el('p', { class: 'muted' }, 'Tik op een vakje om te splitsen, op + om samen te voegen.');
    const message = el('p', { class: 'message', role: 'status' });
    const add = bigButton('Toevoegen', onAdd, 'action primary add-word');
    const listenButton = bigButton('Luister', onListen, 'action listen-word');
    const title = el('h2', {}, 'Woord toevoegen');
    const toggle = bigButton('Meer tegelijk', () => { many = !many; form(); (many ? area : input).focus(); }, 'action toggle-many');
    const single = el('div', { class: 'single' },
      el('div', { class: 'fields' }, el('label', {}, 'Woord', input), el('label', {}, 'Emoji', emoji)),
      unitsLabel, units, unitsHelp);
    const multi = el('label', { class: 'multi' }, 'Eén woord per regel', area);
    const tabs = el('div', { class: 'level-tabs' });
    const items = el('ul', { class: 'word-list' });
    const undoBar = el('div', { class: 'undo-bar' });

    input.addEventListener('input', form);
    area.addEventListener('input', form);
    input.addEventListener('keydown', (e) => { if (e.key === 'Enter') onAdd(); });

    const current = () => makeWord(input.value, emoji.value, parts);

    /** Werkt het formulier bij zonder de invoervelden opnieuw te maken (de cursor blijft staan). */
    function form(): void {
      title.textContent = many ? 'Meer woorden' : 'Woord toevoegen';
      toggle.textContent = many ? 'Eén woord' : 'Meer tegelijk';
      single.hidden = many;
      multi.hidden = !many;
      listenButton.hidden = many;
      const say = (text: string, bad = false) => {
        message.textContent = text;
        message.classList.toggle('bad', bad);
        message.hidden = !text;
      };
      if (many) {
        const { words, skipped } = parseLines(ctx.list(), area.value);
        add.textContent = words.length ? `Voeg ${nWords(words.length)} toe` : 'Toevoegen';
        add.disabled = locked || !words.length;
        say(!area.value.trim() ? `Ze komen bij ${LEVEL_NAMES[level]}.` : skipped ? `${skipped} overgeslagen: dubbel, te lang of met een teken dat niet kan.` : '');
        return;
      }
      const text = normalizeWord(input.value);
      if (text !== partsFor) {
        partsFor = text;
        // Een eerder verbeterde splitsing blijft staan, ook bij verplaatsen.
        parts = [...(findWord(ctx.list(), text)?.word.sounds ?? splitWord(text, 'klanken'))];
      }
      drawUnits();
      const word = current();
      add.textContent = 'Toevoegen';
      listenButton.disabled = typeof word === 'string';
      if (typeof word === 'string') {
        add.disabled = true;
        return say(word === 'leeg' ? `Het woord komt bij ${LEVEL_NAMES[level]}.` : problemText(word), word !== 'leeg');
      }
      const at = levelOf(ctx.list(), word.text);
      add.disabled = locked || at === level;
      if (at === level) return say(`Dit woord staat al bij ${LEVEL_NAMES[level]}.`, true);
      if (at !== null) {
        add.textContent = `Verplaats naar ${LEVEL_NAMES[level]}`;
        return say(`Dit woord staat nu bij ${LEVEL_NAMES[at]}.`);
      }
      const n = estimateSyllables(word.text);
      const fits = Math.min(4, n) === level + 1;
      say(`Lijkt ${plural(n, 'lettergreep', 'lettergrepen')} te hebben. ${fits ? 'Dat past bij dit niveau.' : 'Je kunt het toch hier zetten.'}`);
    }

    function drawUnits(): void {
      const has = parts.length > 0;
      units.hidden = unitsLabel.hidden = unitsHelp.hidden = !has;
      units.replaceChildren(
        ...parts.flatMap((part, i) => {
          const box = bigButton(letterEl(part), () => { parts = splitAt(parts, i); form(); }, `unit${part.length > 1 ? ' joined' : ''}`);
          box.setAttribute('aria-label', part.length > 1 ? `${part}, splitsen` : part);
          box.disabled = part.length < 2;
          if (!canJoin(parts, i, 'klanken')) return [box];
          const plus = bigButton('+', () => { parts = joinAt(parts, i, 'klanken'); form(); }, 'join');
          plus.setAttribute('aria-label', `${part} en ${parts[i + 1]} samenvoegen`);
          return [box, plus];
        }),
      );
    }

    function store(list: WordList): boolean {
      const ok = ctx.setList(list);
      if (!ok) {
        message.hidden = false;
        message.classList.add('bad');
        message.textContent = SAVE_FAILED;
      }
      return ok;
    }

    function onAdd(): void {
      if (add.disabled) return;
      let list: WordList;
      let done: string;
      if (many) {
        const { words } = parseLines(ctx.list(), area.value);
        list = addMany(ctx.list(), level, words);
        done = `${nWords(words.length)} toegevoegd.`;
      } else {
        const word = current();
        if (typeof word === 'string') return;
        // Verhuizen zonder nieuwe emoji: de oude emoji blijft.
        const old = findWord(ctx.list(), word.text)?.word;
        list = addWord(ctx.list(), level, { ...(old?.emoji ? { emoji: old.emoji } : {}), ...word });
        done = `“${word.text}” ${old ? 'verplaatst' : 'toegevoegd'}.`;
      }
      if (!store(list)) return;
      input.value = emoji.value = area.value = '';
      clearUndo();
      drawList();
      form();
      message.hidden = false;
      message.textContent = done;
      (many ? area : input).focus();
    }

    function onListen(): void {
      const word = current();
      if (typeof word === 'string') return;
      if (ctx.hasVoice()) return ctx.speak(word.text);
      message.hidden = false;
      message.textContent = ctx.settings().sound
        ? 'Dit apparaat heeft geen Nederlandse stem. Voeg er een toe bij Instellingen → Toegankelijkheid → Gesproken materiaal → Stemmen.'
        : 'Het geluid staat uit bij Instellingen en delen.';
    }

    function clearUndo(): void {
      window.clearTimeout(undoTimer);
      undo = null;
    }

    function drawList(): void {
      const list = ctx.list();
      tabs.replaceChildren(
        ...LEVELS.map((l) => {
          const button = bigButton([el('b', {}, LEVEL_NAMES[l]), el('span', {}, nWords(list[l].length))], () => { level = l; drawList(); form(); }, 'level-tab');
          button.setAttribute('aria-pressed', String(l === level));
          button.dataset.level = String(l);
          return button;
        }),
      );
      items.replaceChildren(
        ...list[level].map((word) => {
          const remove = bigButton(icon('cross'), () => onRemove(word), 'remove-word');
          remove.setAttribute('aria-label', `${word.text} verwijderen`);
          remove.disabled = locked;
          return el('li', { 'data-word': word.text }, el('span', { class: 'list-emoji', 'aria-hidden': 'true' }, word.emoji ?? ''), el('span', { class: 'list-word' }, word.text), remove);
        }),
      );
      if (!list[level].length) items.append(el('li', { class: 'empty' }, 'Geen woorden: je kind ziet dit niveau niet.'));
      undoBar.hidden = !undo;
      if (undo) undoBar.replaceChildren(el('span', {}, `“${undo.word.text}” verwijderd`), bigButton('Ongedaan maken', onUndo, 'action undo'));
    }

    function onRemove(word: Word): void {
      const removed = findWord(ctx.list(), word.text);
      if (!removed || !store(removeWord(ctx.list(), word.text))) return;
      clearUndo();
      undo = removed;
      undoTimer = window.setTimeout(() => {
        clearUndo();
        undoBar.hidden = true;
      }, UNDO_MS);
      drawList();
      form();
    }

    function onUndo(): void {
      if (!undo || !store(restoreWord(ctx.list(), undo))) return;
      level = undo.level;
      clearUndo();
      drawList();
      form();
    }

    drawList();
    form();
    return [
      el('section', { class: 'panel add-panel' }, el('div', { class: 'panel-head' }, title, toggle), single, multi, message, el('div', { class: 'actions' }, add, listenButton)),
      el('section', { class: 'panel list-panel' }, tabs, items, undoBar),
    ];
  }

  // ---------- Instellingen en delen ----------

  function settingsTab(): HTMLElement[] {
    const status = el('p', { class: 'message', role: 'status', hidden: true });
    const tell = (text: string, bad = false) => {
      status.hidden = false;
      status.classList.toggle('bad', bad);
      status.textContent = text;
    };

    function choice<K extends keyof Settings>(name: K, options: readonly { value: Settings[K]; label: string; note?: string; example?: readonly string[] }[]): HTMLElement {
      const buttons = options.map((option) => {
        const button = bigButton(
          [el('b', {}, option.label), option.note ? el('span', {}, option.note) : null, option.example ? el('span', { class: 'example' }, ...option.example.map((x) => el('span', {}, letterEl(x)))) : null],
          () => {
            if (!ctx.setSettings({ ...ctx.settings(), [name]: option.value })) tell(SAVE_FAILED, true);
            mark();
          },
          'choice',
        );
        button.dataset[name] = String(option.value);
        return button;
      });
      const mark = () => buttons.forEach((b, i) => b.setAttribute('aria-pressed', String(ctx.settings()[name] === options[i].value)));
      mark();
      return el('div', { class: `choices n${options.length}` }, ...buttons);
    }

    const notes: Record<number, string> = { 6: 'lastiger', 8: 'standaard', 10: 'makkelijker' };
    const settings = el('section', { class: 'panel settings-panel' },
      el('h2', {}, 'Toetsen'),
      choice('keys', [
        { value: 'letters', label: 'Losse letters', note: '27 toetsen, alle leeftijden', example: [...'schoen'] },
        { value: 'klanken', label: 'Klanktoetsen', note: '42 toetsen, groep 3', example: ['sch', 'oe', 'n'] },
      ]),
      el('h2', {}, 'Aantal ballonnen'),
      choice('balloons', BALLOON_OPTIONS.map((value) => ({ value, label: String(value), note: notes[value] }))),
      el('h2', {}, 'Geluid'),
      choice('sound', [{ value: true, label: 'Aan' }, { value: false, label: 'Uit' }]),
      el('p', { class: 'muted' }, `Deze instellingen gelden alleen op dit apparaat. Versie ${ctx.build}.`));

    const file = el('input', { type: 'file', accept: '.txt,text/plain', class: 'file-input', hidden: true });
    const preview = el('div', { class: 'preview', hidden: true });
    const previous = bigButton('Vorige lijst terugzetten', () => {
      const old = ctx.previousList();
      if (!old) return;
      swap(old, `Vorige lijst terug: ${nWords(countWords(old))}.`);
    }, 'action restore-previous');
    const refresh = () => (previous.disabled = locked || !ctx.previousList());

    /** Vervangt de hele lijst en bewaart eerst de huidige als vorige lijst. */
    function swap(next: WordList, done: string): void {
      const current = ctx.list();
      // Twee keer hetzelfde inlezen mag de echte vorige lijst niet wegdrukken.
      const same = toFileText(current) === toFileText(next);
      if (!same && !ctx.keepPrevious(current)) return tell(`${SAVE_FAILED} Er is niets gewijzigd.`, true);
      if (!ctx.setList(next)) return tell(SAVE_FAILED, true);
      preview.hidden = true;
      refresh();
      tell(done);
    }

    function showPreview(name: string, incoming: WordList): void {
      const { added, present } = mergeLists(ctx.list(), incoming);
      const total = countWords(incoming);
      const ask = (confirming: boolean) => {
        const text = confirming
          ? `Alle ${nWords(countWords(ctx.list()))} op dit apparaat vervangen door de ${total} uit het bestand? De oude lijst kun je daarna nog terugzetten.`
          : `${plural(added, 'nieuw woord', 'nieuwe woorden')}, ${present === 1 ? '1 staat' : `${present} staan`} er al. Toevoegen verwijdert niets.`;
        const left = confirming
          ? bigButton('Annuleren', () => ask(false), 'action dark cancel-replace')
          : bigButton('Toevoegen', () => {
              // Opnieuw samenvoegen: de lijst kan intussen gewijzigd zijn.
              if (!ctx.setList(mergeLists(ctx.list(), incoming).list)) return tell(SAVE_FAILED, true);
              preview.hidden = true;
              tell(`${nWords(added)} toegevoegd.`);
            }, 'action dark merge');
        if (!confirming) left.disabled = locked || added === 0;
        const right = bigButton(confirming ? 'Ja, vervangen' : 'Vervangen', () => (confirming ? swap(incoming, `Lijst vervangen: ${nWords(total)}.`) : ask(true)), `action danger ${confirming ? 'confirm-replace' : 'replace'}`);
        right.disabled = locked;
        preview.replaceChildren(el('b', {}, name), el('span', {}, text), el('div', { class: 'pair' }, left, right));
        preview.hidden = false;
      };
      status.hidden = true;
      ask(false);
    }

    file.addEventListener('change', () => {
      const chosen = file.files?.[0];
      file.value = '';
      if (!chosen) return;
      preview.hidden = true;
      if (chosen.size > MAX_FILE_BYTES) return tell(fileProblemText('kapot'), true);
      chosen.text().then(
        (text) => {
          const result = fromFileText(text);
          if (typeof result === 'string') tell(fileProblemText(result), true);
          else showPreview(chosen.name, result);
        },
        () => tell('Het bestand is niet te lezen.', true),
      );
    });

    const share = bigButton('Deel lijst', () => {
      void shareText(toFileText(ctx.list())).then((outcome) => {
        if (outcome === 'opgeslagen') tell('Het bestand staat bij je downloads.');
      });
    }, 'action primary share-list');
    const starters = bigButton('Startwoorden terugzetten', () => {
      const { list, added } = mergeLists(ctx.list(), STARTER_WORDS);
      if (added && !ctx.setList(list)) return tell(SAVE_FAILED, true);
      preview.hidden = true;
      tell(added ? `${nWords(added)} teruggezet.` : 'Alle startwoorden staan er al.');
    }, 'action restore-starters');
    share.disabled = starters.disabled = locked;
    refresh();

    const sharing = el('section', { class: 'panel share-panel' },
      el('h2', {}, 'Naar een ander apparaat'),
      el('p', {}, 'Je woorden staan alleen op dit apparaat. Deel ze als bestand, bijvoorbeeld via AirDrop.'),
      el('div', { class: 'pair' }, share, bigButton('Lees lijst in', () => file.click(), 'action read-list')),
      file, preview, status,
      el('div', { class: 'pair' }, previous, starters),
      el('p', { class: 'message' }, 'Safari en de app op het beginscherm bewaren elk hun eigen lijst. Voer woorden in waar je kind speelt.'));
    return [settings, sharing];
  }

  return { el: root, destroy: () => window.clearTimeout(undoTimer) };
}
