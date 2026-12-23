// Gedeelde hulpfuncties voor de browsertests (lokaal, met `npm run preview:pages` ernaast).
const path = require('node:path');
const fs = require('node:fs');
const { chromium } = require(process.env.PW || 'playwright');
const APP_URL = process.env.BASE_URL || 'http://localhost:4173/Galgje/';
const OUT = process.env.OUT || path.join(__dirname, 'output');
fs.mkdirSync(OUT, { recursive: true });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

function reporter() {
  const log = [];
  return {
    check(ok, msg) {
      log.push(`${ok ? '✅' : '❌'} ${msg}`);
      if (!ok) process.exitCode = 1;
    },
    print: () => console.log(log.join('\n')),
  };
}

/** Eén browser, per scenario een schoon apparaat. `data` zet vooraf sleutels in localStorage. */
async function device(browser, { viewport = { width: 1133, height: 744 }, data = {}, voice = false, ...extra } = {}) {
  const ctx = await browser.newContext({ viewport, hasTouch: true, isMobile: true, deviceScaleFactor: 1, ...extra });
  if (voice) await fakeDutchVoice(ctx);
  // Alleen zetten als de sleutel er nog niet is, zodat herladen het spel zelf test.
  await ctx.addInitScript((d) => { for (const [k, v] of Object.entries(d)) if (localStorage.getItem(k) === null) localStorage.setItem(k, v); }, data);
  const page = await ctx.newPage();
  page.setDefaultTimeout(8000);
  const errors = [];
  const foreign = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  page.on('request', (r) => { if (/^https?:/.test(r.url()) && !r.url().startsWith(new URL(APP_URL).origin)) foreign.push(r.url()); });
  await page.goto(APP_URL);
  await page.waitForSelector('.screen');
  return { ctx, page, errors, foreign };
}

/** Nagebootste lokale Nederlandse stem; alles wat gezegd wordt komt in `window.__spoken`. */
async function fakeDutchVoice(ctx) {
  await ctx.addInitScript(() => {
    window.__spoken = [];
    const voice = { name: 'Test (nl)', lang: 'nl-NL', voiceURI: 'test-nl', localService: true, default: true };
    window.SpeechSynthesisUtterance = class { constructor(text) { this.text = text; } };
    Object.defineProperty(window, 'speechSynthesis', {
      configurable: true,
      value: { getVoices: () => [voice], speak: (u) => window.__spoken.push(u.text), cancel: () => {}, addEventListener: () => {}, speaking: false, pending: false },
    });
  });
}

const box = (levels) => JSON.stringify({ app: 'galgje', schemaVersion: 1, data: levels });
const wordsData = (...levels) => ({ 'galgje:words': box([0, 1, 2, 3].map((i) => (levels[i] || []).map((w) => (typeof w === 'string' ? { text: w } : w)))) });
const playData = (settings) => ({ 'galgje:play': box({ settings: { keys: 'letters', balloons: 8, sound: true, ...settings }, recent: [] }) });

const tap = (page, selector) => page.locator(selector).first().tap();
const key = (page, k) => page.locator(`.key[data-key="${k}"]`).tap({ force: true });
const gameStatus = (page) => page.locator('.game-screen').getAttribute('data-status');
const balloons = async (page) => Number(await page.locator('.scene').getAttribute('data-left'));

/** Raad het woord dat nu op het bord staat, met de toetsen van de letterstand. */
async function solve(page) {
  const word = await page.locator('.game-screen').getAttribute('data-word');
  await sleep(320); // vlak na een nieuw woord tellen toetsen nog niet
  const plain = word.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  for (const k of new Set(plain.match(/ij|[a-z]/g))) await key(page, k);
  return word;
}
/** Tik foute letters tot de ballonnen op zijn. */
async function fail(page) {
  const word = await page.locator('.game-screen').getAttribute('data-word');
  await sleep(320);
  for (const k of 'qxyzwvcfjpumhkdgbtsrnlaeio') {
    if ((await gameStatus(page)) !== 'bezig') return;
    if (!word.includes(k)) await key(page, k);
  }
}

/** Door de ouderpoort: 2 s ingedrukt houden en de keersom uitrekenen. */
async function openParents(page) {
  await tap(page, '.parent-entry');
  const b = await page.locator('.gate-hold').boundingBox();
  await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2);
  await page.mouse.down();
  await page.waitForSelector('.gate-question');
  await page.mouse.up();
  const [, x, y] = (await page.locator('.gate-question').textContent()).match(/(\d+) × (\d+)/);
  await tap(page, `.gate-answer[data-value="${x * y}"]`);
  await page.waitForSelector('.parent-screen');
}

const stored = (page, k = 'galgje:words') => page.evaluate((n) => JSON.parse(localStorage.getItem(n)), k);

module.exports = { APP_URL, OUT, chromium, sleep, reporter, device, wordsData, playData, box, tap, key, gameStatus, balloons, solve, fail, openParents, stored };
