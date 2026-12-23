// Maakt de PNG-iconen uit public/icons/icon.svg. Alleen nodig als het icoon wijzigt.
const fs = require('node:fs');
const path = require('node:path');
const { chromium } = require(process.env.PW || 'playwright');
const dir = path.join(__dirname, '../public/icons');
(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage();
  const src = `data:image/svg+xml;base64,${fs.readFileSync(path.join(dir, 'icon.svg')).toString('base64')}`;
  // Het maskable icoon krijgt rand, zodat Android niets belangrijks afsnijdt.
  for (const [name, size, scale] of [['icon-192', 192, 1], ['icon-512', 512, 1], ['apple-touch-icon', 180, 1], ['icon-maskable-512', 512, 0.8]]) {
    await page.setViewportSize({ width: size, height: size });
    await page.setContent(`<body style="margin:0;background:linear-gradient(#c3e9f8 75%,#6fb95f 75%)"><img src="${src}" style="display:block;width:${size}px;height:${size}px;transform:scale(${scale})">`);
    await page.locator('img').evaluate((img) => img.decode());
    await page.screenshot({ path: path.join(dir, `${name}.png`) });
  }
  await browser.close();
})();
