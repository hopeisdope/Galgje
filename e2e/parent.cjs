// Oudergedeelte: toevoegen, verplaatsen, verwijderen, splitsen, instellingen, delen, kapotte opslag.
const fs = require('node:fs');
const path = require('node:path');
const { OUT, chromium, reporter, device, wordsData, box, tap, stored, gameStatus, balloons, openParents, solve } = require('./helpers.cjs');
const r = reporter();
const text = (page, sel) => page.locator(sel).first().textContent();
const levels = async (page) => (await stored(page)).data.map((l) => l.map((w) => w.text));

const scenarios = {
  async words(b) {
    const { page, errors, ctx } = await device(b, { voice: true, data: wordsData(['vis', 'kip'], ['appel']) });
    await openParents(page);
    r.check(await page.locator('.add-word').isDisabled(), 'leeg veld: niets toe te voegen');
    await page.fill('.word-input', 'Auto’s ');
    r.check((await text(page, '.add-panel .message')).includes('2 lettergrepen'), 'schatting met krulapostrof en hoofdletter');
    await page.fill('.word-input', 'v1s');
    r.check((await page.locator('.add-word').isDisabled()) && (await text(page, '.add-panel .message')).includes('alleen letters'), 'vreemd teken geweigerd met uitleg');
    await page.fill('.word-input', 'brandweerauto');
    r.check((await text(page, '.add-panel .message')).includes('12 vakjes'), 'te lang woord geweigerd');
    await page.fill('.word-input', 'kip');
    r.check((await text(page, '.add-panel .message')).includes('staat al'), 'dubbel woord gemeld');
    await page.fill('.word-input', 'appel');
    r.check((await text(page, '.add-word')) === 'Verplaats naar 1 lettergreep', 'dubbel in ander niveau: verplaatsen');
    await tap(page, '.level-tab[data-level="1"]');
    await page.fill('.word-input', 'koeien');
    await page.fill('.emoji-input', '🐄');
    r.check((await page.locator('.unit').allTextContents()).join(' ') === 'k oe ie n', 'automatische splitsing zichtbaar');
    await page.locator('.unit').nth(2).tap();
    r.check((await page.locator('.unit').allTextContents()).join(' ') === 'k oe i e n', 'splitsing verbeterd met een tik');
    await tap(page, '.listen-word');
    r.check((await page.evaluate(() => window.__spoken.join())) === 'koeien', 'Luister spreekt het woord uit');
    await tap(page, '.add-word');
    await tap(page, '.toggle-many');
    await page.fill('.many-input', 'robot\nROBOT\nwater\nvis\n');
    r.check((await text(page, '.add-word')) === 'Voeg 2 woorden toe', 'meer tegelijk: dubbele overgeslagen');
    await tap(page, '.add-word');
    r.check(JSON.stringify((await levels(page))[1]) === JSON.stringify(['robot', 'water', 'koeien', 'appel']), 'nieuwe woorden bewaard, bovenaan');
    r.check((await stored(page)).data[1][2].sounds.join(' ') === 'k oe i e n', 'splitsing bewaard');
    await tap(page, '[data-word="water"] .remove-word');
    r.check(!(await levels(page))[1].includes('water') && (await page.locator('.undo').isVisible()), 'verwijderd met Ongedaan maken');
    await tap(page, '.undo');
    r.check((await levels(page))[1][1] === 'water', 'ongedaan gemaakt, zelfde plek');
    await tap(page, '.toggle-many');
    await tap(page, '.level-tab[data-level="2"]');
    await page.fill('.word-input', 'koeien');
    await tap(page, '.add-word');
    const moved = (await stored(page)).data[2][0];
    r.check(moved.sounds?.join(' ') === 'k oe i e n' && moved.emoji === '🐄', 'verplaatsen houdt splitsing en emoji');
    await tap(page, '.level-tab[data-level="1"]');
    await page.fill('.word-input', 'koeien');
    await tap(page, '.add-word');
    for (const w of ['robot', 'water', 'appel']) await tap(page, `[data-word="${w}"] .remove-word`);
    await page.reload();
    await tap(page, '.level-card[data-level="1"]');
    r.check((await page.locator('.game-screen').getAttribute('data-word')) === 'koeien', 'na herladen speelt het kind het nieuwe woord');
    await solve(page);
    r.check((await gameStatus(page)) === 'geraden' && errors.length === 0, `eigen woord uitgespeeld, geen fouten ${errors.join()}`);
    await ctx.close();
  },
  async settings(b) {
    const { page, ctx } = await device(b, { data: wordsData(['schoen']) });
    await openParents(page);
    await tap(page, '[data-tab="instellingen"]');
    await tap(page, '[data-keys="klanken"]');
    await tap(page, '[data-balloons="10"]');
    await tap(page, '[data-sound="false"]');
    await page.reload();
    await tap(page, '.level-card');
    r.check((await page.locator('.box').count()) === 3 && (await balloons(page)) === 10 && (await page.locator('.balloon').count()) === 10, 'instellingen blijven: klanken en 10 ballonnen');
    await ctx.close();
  },
  async share(b) {
    const { page, ctx } = await device(b, { data: wordsData(['vis'], ['koeien']), acceptDownloads: true });
    await openParents(page);
    await tap(page, '[data-tab="instellingen"]');
    const [download] = await Promise.all([page.waitForEvent('download'), tap(page, '.share-list')]);
    const file = path.join(OUT, 'galgje-woorden.txt');
    await download.saveAs(file);
    const other = await device(b, { data: wordsData(['kip', 'vis']) });
    const p = other.page;
    await openParents(p);
    await tap(p, '[data-tab="instellingen"]');
    r.check(await p.locator('.restore-previous').isDisabled(), 'nog geen vorige lijst');
    const before = JSON.stringify(await levels(p));
    for (const [name, body, msg] of [['kapot', 'hallo', 'geen woordenlijst'], ['nieuwer', '{"kind":"galgje-woorden","version":9}', 'nieuwere versie'], ['leeg', '{"kind":"galgje-woorden","version":1,"levels":[[],[],[],[]]}', 'geen bruikbare']]) {
      await p.setInputFiles('.file-input', { name: `${name}.txt`, mimeType: 'text/plain', buffer: Buffer.from(body) });
      await p.waitForFunction((m) => document.querySelector('.share-panel .message.bad')?.textContent.includes(m), msg, { timeout: 3000 });
      r.check(JSON.stringify(await levels(p)) === before, `${name} bestand geweigerd, lijst ongemoeid`);
    }
    await p.setInputFiles('.file-input', file);
    await p.waitForSelector('.preview:not([hidden])');
    r.check((await text(p, '.preview span')).startsWith('1 nieuw woord, 1 staat er al'), 'voorbeeld telt nieuw en dubbel');
    await tap(p, '.merge');
    r.check(JSON.stringify(await levels(p)) === '[["kip","vis"],["koeien"],[],[]]', 'toevoegen verwijdert niets');
    await p.setInputFiles('.file-input', file);
    await tap(p, '.replace');
    r.check((await levels(p))[0].length === 2, 'vervangen vraagt eerst om bevestiging');
    await tap(p, '.confirm-replace');
    r.check(JSON.stringify(await levels(p)) === '[["vis"],["koeien"],[],[]]', 'vervangen na bevestiging');
    await p.setInputFiles('.file-input', file);
    await tap(p, '.replace');
    await tap(p, '.confirm-replace');
    await tap(p, '.restore-previous');
    r.check(JSON.stringify(await levels(p)) === '[["kip","vis"],["koeien"],[],[]]', 'vorige lijst terug');
    await p.setInputFiles('.file-input', { name: 'y.txt', mimeType: 'text/plain', buffer: Buffer.from('{"kind":"galgje-woorden","version":1,"levels":[[{"text":"poes"}],[],[],[]]}') });
    await p.waitForSelector('.preview:not([hidden])');
    await tap(p, '.restore-starters');
    r.check(!(await p.locator('.preview').isVisible()), 'startwoorden terug sluit een openstaand voorbeeld');
    r.check((await levels(p)).flat().length === 161, 'startwoorden aangevuld, eigen woorden blijven');
    await p.setInputFiles('.file-input', { name: 'x.txt', mimeType: 'text/plain', buffer: Buffer.from('{"kind":"galgje-woorden","version":1,"levels":[[{"text":"<img src=x onerror=alert(1)>"},{"text":"draak","emoji":"<b>"}],[],[],[]]}') });
    await p.waitForSelector('.preview:not([hidden])');
    await tap(p, '.merge');
    r.check((await levels(p))[0].includes('draak') && !(await p.evaluate(() => document.querySelector('.parent-screen img'))), 'html in een bestand wordt nooit uitgevoerd');
    fs.rmSync(file);
    await ctx.close();
    await other.ctx.close();
  },
  async newer(b) {
    const raw = '{"app":"galgje","schemaVersion":99,"data":{}}';
    const { page, ctx } = await device(b, { data: { 'galgje:words': raw, 'taalwereld:v1': 'blijf' } });
    r.check((await page.locator('.level-card').count()) === 4, 'nieuwere gegevens: kind speelt met startwoorden');
    await openParents(page);
    r.check((await text(page, '.message.bad')).includes('Werk de app bij') && (await page.locator('.remove-word').first().isDisabled()), 'ouder ziet melding en kan niets wijzigen');
    r.check((await page.evaluate(() => localStorage.getItem('galgje:words'))) === raw && (await page.evaluate(() => localStorage.getItem('taalwereld:v1'))) === 'blijf', 'nieuwere gegevens en andere games ongemoeid');
    await ctx.close();
  },
  async corrupt(b) {
    const { page, ctx } = await device(b, { data: { 'galgje:words': '{x', 'galgje:words:backup': box([[{ text: 'vis' }], [], [], []]) } });
    r.check((await page.locator('.level-card').count()) === 1, 'kapotte lijst: reservekopie gebruikt');
    await openParents(page);
    r.check((await text(page, '.message.bad')).includes('reservekopie'), 'ouder ziet dat er hersteld is');
    await ctx.close();
  },
};

(async () => {
  const browser = await chromium.launch();
  await Promise.all(Object.entries(scenarios).map(([name, run]) => run(browser).catch((e) => r.check(false, `${name}: ${e.message.split('\n')[0]}`))));
  await browser.close();
  r.print();
})();
