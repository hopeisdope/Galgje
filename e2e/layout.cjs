// Opmaak: niets buiten beeld, niets over elkaar, knopmaten. Met SHOTS=1 ook schermafdrukken.
const path = require('node:path');
const { OUT, chromium, reporter, device, wordsData, playData, tap, key, fail, openParents } = require('./helpers.cjs');
const r = reporter();
const SIZES = [[744, 1133], [1133, 744], [1133, 674], [768, 1024], [1024, 768], [1024, 698], [820, 1180], [1180, 820], [1366, 1024], [1024, 1366], [390, 844], [390, 700], [844, 390]];

/** Controleert zichtbare delen op maat, grenzen en overlap; geeft een lijst met problemen. */
const problems = (page, minKey) =>
  page.evaluate((min) => {
    const out = [];
    const rect = (el) => el.getBoundingClientRect();
    const visible = (s) => [...document.querySelectorAll(s)].filter((e) => rect(e).width > 0);
    const name = (e) => e.className.toString().split(' ').slice(0, 2).join('.') + (e.dataset.key ?? '');
    for (const e of visible('button, .board, .hint-card, .scene-box, .level-card, .stars, h1')) {
      const b = rect(e);
      if (b.left < -0.5 || b.top < -0.5 || b.right > innerWidth + 0.5 || b.bottom > innerHeight + 0.5) out.push(`${name(e)} buiten beeld (${[b.left, b.top, b.right, b.bottom].map(Math.round)})`);
      if (e.tagName === 'BUTTON' && Math.min(b.width, b.height) < min - 0.5) out.push(`${name(e)} te klein (${Math.round(b.width)}×${Math.round(b.height)})`);
    }
    const groups = visible('.round-button:not(.hint-listen), .board, .hint-card, .keyboard, .scene-box, .level-card, .stars, .next-button, .word-end .progress, h1');
    groups.forEach((a, i) => groups.slice(i + 1).forEach((c) => {
      const p = rect(a), q = rect(c);
      if (Math.min(p.right, q.right) - Math.max(p.left, q.left) > 1 && Math.min(p.bottom, q.bottom) - Math.max(p.top, q.top) > 1) out.push(`${name(a)} over ${name(c)}`);
    }));
    for (const e of visible('.box .letter-line, .key .letter-line')) if (rect(e).width > rect(e.parentElement).width + 1) out.push(`letter ${e.textContent} breder dan vak`);
    return out;
  }, minKey);

(async () => {
  const browser = await chromium.launch();
  const jobs = SIZES.flatMap(([width, height]) => ['letters', 'klanken'].map((keys) => ({ width, height, keys })));
  const run = async ({ width, height, keys }) => {
    const label = `${width}x${height} ${keys}`;
    const phone = Math.min(width, height) < 600;
    const { page, ctx } = await device(browser, {
      viewport: { width, height }, voice: true,
      data: { ...wordsData([{ text: 'schoen', emoji: '👟' }], [{ text: 'toiletpapier', emoji: '🧻' }], ['paraplu'], ['televisie']), ...playData({ keys }) },
    });
    const found = [];
    const look = async (step, min = phone ? 44 : 88) => {
      await page.waitForTimeout(60);
      found.push(...(await problems(page, min)).map((p) => `${step}: ${p}`));
      if (process.env.SHOTS) await page.screenshot({ path: path.join(OUT, `${width}x${height}-${keys}-${step}.png`) });
    };
    if (keys === 'letters') await look('niveaus');
    for (const level of [0, 1]) {
      await tap(page, `.level-card[data-level="${level}"]`);
      await key(page, 'l');
      await look(`spel${level}`);
      await tap(page, '.game-help');
      await look(`hulp${level}`);
      await fail(page);
      await look(`einde${level}`);
      await tap(page, '.word-end .next-button');
      if (level === 0 && keys === 'letters') { await page.waitForTimeout(800); await look('sterren'); }
      await tap(page, '.result-back');
    }
    if (keys === 'letters') {
      await openParents(page);
      await page.fill('.word-input', 'koeien');
      const wide = () => page.evaluate(() => document.documentElement.scrollWidth > innerWidth || document.querySelector('#ui').scrollWidth > innerWidth);
      const small = () => page.evaluate(() => [...document.querySelectorAll('.parent-screen button')].filter((b) => { const q = b.getBoundingClientRect(); return q.width && Math.min(q.width, q.height) < 43.5; }).map((b) => b.className));
      for (const tab of ['woorden', 'instellingen']) {
        if (tab === 'instellingen') await tap(page, '[data-tab="instellingen"]');
        if (await wide()) found.push(`ouder ${tab}: schuift opzij`);
        found.push(...(await small()).map((c) => `ouder ${tab}: ${c} te klein`));
        if (process.env.SHOTS) await page.screenshot({ path: path.join(OUT, `${width}x${height}-ouder-${tab}.png`) });
      }
    }
    await ctx.close();
    r.check(!found.length, `${label}${found.length ? `\n     ${[...new Set(found)].slice(0, 12).join('\n     ')}` : ''}`);
  };
  // Vier tegelijk: snel, zonder de machine te overladen.
  await Promise.all([0, 1, 2, 3].map(async () => { for (let job; (job = jobs.shift()); ) await run(job).catch((e) => r.check(false, `${job.width}x${job.height} ${job.keys}: ${e.message.split('\n').slice(0, 3).join(' ')}`)); }));
  await browser.close();
  r.print();
})();
