// Spelen: alle niveaus, winnen, verliezen, hulp, tweetekens, sterren, geluid uit, offline.
const { APP_URL, chromium, reporter, device, wordsData, playData, tap, key, gameStatus, balloons, solve, fail } = require('./helpers.cjs');
const r = reporter();

const scenarios = {
  async levels(b) {
    const { page, errors, foreign, ctx } = await device(b);
    for (const level of [0, 1, 2, 3]) {
      await tap(page, `.level-card[data-level="${level}"]`);
      const seen = [];
      for (let i = 0; i < 5; i++) {
        seen.push(await solve(page));
        if ((await gameStatus(page)) !== 'geraden') r.check(false, `niveau ${level + 1}: ${seen[i]} niet geraden`);
        await tap(page, '.word-end .next-button');
      }
      r.check(new Set(seen).size === 5 && (await page.locator('.stars').getAttribute('data-stars')) === '3', `niveau ${level + 1}: 5 verschillende woorden uitgespeeld, 3 sterren (${seen.join(', ')})`);
      await tap(page, '.result-back');
    }
    r.check(errors.length === 0 && foreign.length === 0, `geen fouten of externe verzoeken ${[...errors, ...foreign].join(' | ')}`);
    await ctx.close();
  },
  async lose(b) {
    const { page, ctx } = await device(b, { data: wordsData(['vis', 'kip', 'bus', 'sok', 'maan']) });
    await tap(page, '.level-card');
    r.check((await balloons(page)) === 8, 'begint met 8 ballonnen');
    await key(page, 'q');
    await key(page, 'q');
    r.check((await balloons(page)) === 7, 'fout kost één ballon; nog eens dezelfde toets niets');
    await key(page, 'x');
    r.check(!(await page.locator('.game-help.attention').count()), 'hulp nog rustig bij 2 fouten');
    await key(page, 'y');
    r.check((await page.locator('.game-help.attention').count()) === 1, 'hulp vraagt aandacht na 3 fouten');
    await fail(page);
    r.check((await gameStatus(page)) === 'op' && (await balloons(page)) === 0, 'ballonnen op');
    r.check((await page.locator('.scene').getAttribute('data-pose')) === 'sit' && (await page.locator('.box.missed').count()) > 0, 'muis zit, gemiste letters zichtbaar');
    r.check(!(await page.locator('.keyboard').isVisible()) && !(await page.locator('.game-help').isVisible()), 'toetsen en hulp weg na afloop');
    await tap(page, '.word-end .next-button');
    await fail(page);
    await tap(page, '.word-end .next-button');
    for (let i = 0; i < 3; i++) { await solve(page); await tap(page, '.word-end .next-button'); }
    r.check((await page.locator('.stars').getAttribute('data-stars')) === '2', '3 van 5 geraden = 2 sterren');
    await tap(page, '.result-again');
    r.check((await gameStatus(page)) === 'bezig', 'nog een ronde');
    await solve(page);
    await page.evaluate(() => { document.querySelector('.word-end .next-button').click(); document.querySelector('.key[data-key="q"]').click(); });
    r.check((await balloons(page)) === 8 && (await page.locator('.key.miss').count()) === 0, 'dubbeltik op Verder raakt geen letter');
    await tap(page, '.game-back');
    r.check(await page.locator('.level-screen').isVisible(), 'terug naar de niveaus');
    await ctx.close();
  },
  async hint(b) {
    const { page, ctx } = await device(b, { voice: true, data: wordsData([{ text: 'vis', emoji: '🐟' }]) });
    await tap(page, '.level-card');
    r.check(!(await page.locator('.hint-card').isVisible()) && (await page.evaluate(() => window.__spoken.length)) === 0, 'geen plaatje of stem vooraf');
    await tap(page, '.game-help');
    r.check((await page.locator('.hint-picture').textContent()) === '🐟' && (await page.evaluate(() => window.__spoken.join())) === 'vis' && (await balloons(page)) === 8, 'hulp: plaatje, stem, geen ballon');
    await tap(page, '.hint-listen');
    await solve(page);
    r.check((await page.evaluate(() => window.__spoken.join())) === 'vis,vis,vis', 'luisterknop, en het woord klinkt aan het eind');
    await tap(page, '.word-end .next-button');
    r.check((await page.locator('.stars').getAttribute('data-stars')) === '3', 'niveau met één woord: ronde van één');
    await ctx.close();
  },
  async silent(b) {
    const { page, ctx } = await device(b, { data: wordsData([], ["auto's"], ['zo-zo-zo']) });
    r.check((await page.locator('.level-card').count()) === 2, 'lege niveaus zijn onzichtbaar');
    await tap(page, '.level-card');
    r.check((await page.locator('.box.mark').textContent()) === "'", 'apostrof staat er meteen');
    await tap(page, '.game-help');
    r.check((await page.locator('.box.open').count()) === 1 && (await balloons(page)) === 8 && !(await page.locator('.game-help').isVisible()), 'zonder stem en plaatje: één letter cadeau');
    await solve(page);
    r.check((await gameStatus(page)) === 'geraden' && !(await page.locator('.hint-card').isVisible()), 'geen leeg kaartje aan het eind');
    await ctx.close();
  },
  async digraph(b) {
    const { page, ctx } = await device(b, { data: { ...wordsData(['schoen']), ...playData({ keys: 'klanken' }) } });
    await tap(page, '.level-card');
    r.check((await page.locator('.box').count()) === 3 && (await page.locator('.key').count()) === 42, 'klankstand: 3 vakjes, 42 toetsen');
    await key(page, 'o');
    r.check((await balloons(page)) === 8 && (await page.locator('.key.glow').getAttribute('data-key')) === 'oe', 'o in oe: gratis, oe licht op');
    await key(page, 'c');
    r.check((await balloons(page)) === 7 && (await page.locator('.key.glow').count()) === 0, 'tweede keer kost een ballon');
    for (const k of ['sch', 'oe', 'n']) await key(page, k);
    r.check((await gameStatus(page)) === 'geraden', 'schoen geraden met 3 klanken');
    await ctx.close();
  },
  async empty(b) {
    const { page, ctx } = await device(b, { data: wordsData() });
    r.check((await page.locator('.level-card').count()) === 0 && (await page.locator('.no-words').isVisible()) && (await page.locator('.parent-entry').isVisible()), 'geen woorden: muis met ouderknop');
    await ctx.close();
  },
  async offline(b) {
    const { page, ctx, errors } = await device(b, { reducedMotion: 'reduce' });
    await page.evaluate(() => navigator.serviceWorker.ready);
    await page.waitForFunction(async () => { for (const n of await caches.keys()) if ((await (await caches.open(n)).keys()).length > 8) return true; return false; });
    await page.reload();
    await ctx.setOffline(true);
    await page.goto(APP_URL);
    await tap(page, '.level-card');
    await solve(page);
    r.check((await gameStatus(page)) === 'geraden' && errors.length === 0, `werkt offline en met beperkte beweging ${errors.join()}`);
    await ctx.close();
  },
  async portal(b) {
    const { page, ctx } = await device(b);
    const root = `${new URL(APP_URL).origin}/`;
    const [request] = await Promise.all([page.waitForRequest((q) => q.isNavigationRequest()), tap(page, '.portal-button')]);
    r.check(request.url() === root, 'thuisknop gaat naar de portal');
    await ctx.close();
  },
};

(async () => {
  const browser = await chromium.launch();
  await Promise.all(Object.entries(scenarios).map(([name, run]) => run(browser).catch((e) => r.check(false, `${name}: ${e.message.split('\n')[0]}`))));
  await browser.close();
  r.print();
})();
