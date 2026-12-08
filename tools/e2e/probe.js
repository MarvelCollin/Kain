import { launch, context, BASE } from './lib.js';
const [path, fn] = [process.argv[2], process.argv[3]];
const browser = await launch();
const { page } = await context(browser, { width: Number(process.argv[4] || 1440), mobile: Number(process.argv[4] || 1440) < 700 });
await page.goto(BASE + path, { waitUntil: 'load' });
await page.waitForTimeout(1000);
console.log(await page.evaluate(fn));
await browser.close();
