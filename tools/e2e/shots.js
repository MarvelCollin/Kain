import { launch, context, scrollTo, OUT, BASE } from './lib.js';
import fs from 'fs';
fs.mkdirSync(OUT, { recursive: true });
const [path = '/', width = '1440', name = 'shot', ...stops] = process.argv.slice(2);
const browser = await launch();
const mobile = Number(width) < 700;
const { page } = await context(browser, { width: Number(width), height: mobile ? 844 : 900, mobile });
await page.goto(BASE + path, { waitUntil: 'load' });
await page.waitForTimeout(1200);
await page.screenshot({ path: `${OUT}${name}-0.jpg`, quality: 60, type: 'jpeg' });
let i = 1;
for (const stop of stops) {
  const [sel, off = '0'] = stop.split('@');
  await scrollTo(page, sel, Number(off));
  await page.waitForTimeout(1600);
  await page.screenshot({ path: `${OUT}${name}-${i++}.jpg`, quality: 60, type: 'jpeg' });
}
await browser.close();
console.log('done', i);
