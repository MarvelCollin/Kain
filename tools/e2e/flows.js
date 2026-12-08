import { launch, context, BASE, OUT, scrollTo } from './lib.js';
import fs from 'fs';
fs.mkdirSync(OUT, { recursive: true });
const width = Number(process.argv[2] || 1440);
const only = process.argv[3] ? process.argv[3].split(',') : null;
const mobile = width < 700;
const tag = mobile ? 'm' : 'd';
const results = [];
const browser = await launch();
const { page } = await context(browser, { width, height: mobile ? 844 : 900, mobile });
const errors = [];
page.on('pageerror', (e) => errors.push(e.message));
const shot = (n) => page.screenshot({ path: `${OUT}flow-${tag}-${n}.jpg`, type: 'jpeg', quality: 55 });
async function step(name, fn) {
  if (only && !only.includes(name)) return;
  try {
    const note = await fn();
    results.push(`PASS ${name}${note ? ' :: ' + note : ''}`);
  } catch (e) {
    results.push(`FAIL ${name} :: ${e.message.split('\n')[0].slice(0, 200)}`);
    await shot(name.replace(/\W+/g, '-') + '-fail').catch(() => {});
  }
}
const go = async (p) => { await page.goto(BASE + p, { waitUntil: 'load' }); await page.waitForTimeout(800); };

await step('nav', async () => {
  await go('/');
  if (mobile) {
    await page.locator('#header-component summary[aria-label], #header-component .header__icon--menu, header-drawer summary').first().click();
    await page.getByRole('link', { name: 'Linen', exact: true }).first().waitFor({ state: 'visible', timeout: 5000 });
    await shot('nav');
    await page.keyboard.press('Escape');
    return 'drawer menu opens and shows collection links';
  }
  await page.locator('#header-component .menu-list__link', { hasText: 'Shop' }).first().hover();
  const sub = page.locator('#header-component').getByRole('link', { name: 'Jersey and knits' }).first();
  await sub.waitFor({ state: 'visible', timeout: 5000 });
  await page.waitForTimeout(500);
  await shot('nav');
  return 'hovering Shop shows the mega menu with nested collection links';
});

await step('search', async () => {
  await go('/');
  await page.locator('button.header-actions__action[aria-label="Search"]:visible').first().click();
  const input = page.locator('input[type="search"]:visible').first();
  await input.waitFor({ timeout: 5000 });
  await input.fill('linen');
  const hit = page.locator('.predictive-search-dropdown a[href*="/products/"], [class*="predictive"] a[href*="/products/linen"]').first();
  await hit.waitFor({ state: 'visible', timeout: 8000 });
  await page.waitForTimeout(400);
  await shot('search');
  const n = await page.locator('[class*="predictive"] a[href*="/products/"]:visible').count();
  await page.keyboard.press('Escape');
  return `typing "linen" shows ${n} product results`;
});

await step('filter', async () => {
  await go('/collections/all');
  const before = await page.locator('li.product-grid__item').count();
  if (mobile) {
    await page.getByRole('button', { name: /filter/i }).first().click();
    await page.waitForTimeout(600);
  }
  const panel = page.locator('details:visible', { has: page.locator('summary', { hasText: /^\s*Color/ }) }).first();
  if (!(await panel.evaluate((d) => d.open))) await panel.locator('summary').first().click();
  await page.waitForTimeout(500);
  await page.locator('label:visible', { hasText: /^\s*Indigo/ }).first().click();
  await page.waitForURL(/filter\.v\.option\.color=Indigo/i, { timeout: 8000 });
  if (mobile) {
    const apply = page.getByRole('button', { name: /^See \d+ items?/ }).first();
    if (await apply.isVisible().catch(() => false)) await apply.click();
  }
  await page.waitForFunction((b) => document.querySelectorAll('li.product-grid__item').length < b, before, { timeout: 10000 }).catch(() => {});
  await page.waitForTimeout(1200);
  const after = await page.locator('li.product-grid__item').count();
  await shot('filter');
  if (!(after < before && after > 0)) throw new Error(`grid ${before} -> ${after}`);
  return `Color=Indigo narrows the grid from ${before} to ${after} products`;
});

await step('sort', async () => {
  await go('/collections/all?sort_by=price-ascending');
  const prices = await page.locator('li.product-grid__item .price').allInnerTexts();
  const nums = prices.map((t) => parseFloat(t.replace(/[^0-9.]/g, ''))).filter((n) => !isNaN(n));
  const sorted = nums.every((v, i) => i === 0 || v >= nums[i - 1]);
  await go('/collections/all');
  if (mobile) {
    await page.getByRole('button', { name: /filter/i }).first().click();
    await page.waitForTimeout(600);
    await page.locator('select.sorting-filter__select:visible').first().selectOption('price-descending');
    await page.waitForTimeout(800);
    const apply = page.getByRole('button', { name: /^See \d+ items?/ }).first();
    if (await apply.isVisible().catch(() => false)) await apply.click();
  } else {
    await page.locator('summary:visible', { hasText: 'Sort' }).last().click();
    await page.locator('label:visible', { hasText: 'Price, high to low' }).first().click();
  }
  await page.waitForURL(/sort_by=price-descending/, { timeout: 8000 });
  if (!sorted) throw new Error('prices not ascending: ' + nums.join(','));
  return `price-ascending order ${nums.slice(0, 5).join(', ')}..., sort select updates URL to price-descending`;
});

await step('quickadd', async () => {
  await go('/collections/linen');
  const card = page.locator('product-card').first();
  await card.hover();
  await page.waitForTimeout(500);
  await shot('card-hover');
  const qa = card.locator('button.quick-add__button').first();
  if (mobile) await qa.tap(); else await qa.click();
  const modal = page.locator('dialog[open], .quick-add-modal[open], quick-add-dialog dialog[open]').first();
  await modal.waitFor({ state: 'visible', timeout: 8000 });
  await page.waitForTimeout(800);
  await shot('quickadd-modal');
  const sizeM = modal.locator('label', { hasText: /^\s*M\s*$/ }).first();
  if (await sizeM.count()) await sizeM.click();
  await modal.locator('button[name="add"], button.add-to-cart-button').filter({ hasText: /add/i }).first().click();
  await page.locator('#cart-drawer dialog[open], cart-drawer-component').first().waitFor({ timeout: 8000 });
  await page.waitForTimeout(1200);
  const count = await page.evaluate(() => fetch('/cart.js').then((r) => r.json()).then((c) => c.item_count));
  await shot('quickadd-cart');
  if (count < 1) throw new Error('cart empty after quick add');
  return `quick add from a card adds the variant, cart has ${count} item(s)`;
});

await step('variant', async () => {
  await go('/products/linen-overshirt');
  const img1 = await page.locator('.product-media img, media-gallery img').first().getAttribute('src');
  await page.locator('label', { hasText: 'Indigo' }).first().click().catch(async () => {
    await page.locator('input[value="Indigo"]').first().check({ force: true });
  });
  await page.waitForURL(/variant=/, { timeout: 8000 });
  await page.waitForTimeout(1000);
  const sel = await page.locator('.variant-option__swatch-value, [class*="variant-option"] legend').first().innerText().catch(() => '');
  const img2 = await page.locator('.product-media img, media-gallery img').first().getAttribute('src');
  await shot('variant');
  return `Indigo swatch sets ?variant= in the URL, label "${sel.replace(/\s+/g, ' ').trim()}", first image ${img1 === img2 ? 'unchanged' : 'changed to the indigo shot'}`;
});

await step('sizeguide', async () => {
  await go('/products/straight-denim');
  await page.locator('.kn-sg__open', { hasText: 'Size guide' }).first().click();
  const dlg = page.locator('dialog.kn-drawer[open]');
  await dlg.waitFor({ state: 'visible', timeout: 5000 });
  await page.waitForTimeout(700);
  const rows = await dlg.locator('tbody tr').count();
  await shot('sizeguide');
  await dlg.getByRole('tab', { name: 'Fit' }).click();
  const fitVisible = await dlg.locator('.kn-sg__fit').isVisible();
  await page.keyboard.press('Escape');
  await page.waitForTimeout(600);
  const open = await page.locator('dialog.kn-drawer[open]').count();
  if (rows < 1 || !fitVisible || open) throw new Error(`rows=${rows} fit=${fitVisible} open=${open}`);
  return `drawer opens with ${rows} size rows, Fit tab switches panel, Escape closes it`;
});

await step('sticky', async () => {
  if (!mobile) return 'skipped on desktop, the bar is mobile only';
  await go('/products/linen-camp-shirt');
  for (let i = 0; i < 40; i++) {
    const bottom = await page.locator('.buy-buttons-block').first().evaluate((el) => el.getBoundingClientRect().bottom);
    if (bottom < -120) break;
    await page.mouse.wheel(0, 200);
    await page.waitForTimeout(150);
  }
  await page.waitForTimeout(900);
  const bar = page.locator('.sticky-add-to-cart__bar');
  const vis = await bar.evaluate((el) => { const r = el.getBoundingClientRect(); const cs = getComputedStyle(el); return cs.visibility !== 'hidden' && cs.opacity !== '0' && r.bottom <= innerHeight + 1 && r.top < innerHeight; }).catch(() => false);
  await shot('sticky');
  if (!vis) throw new Error('sticky bar not visible after scrolling past buy buttons');
  return 'sticky add to cart bar slides in after the buy buttons scroll away';
});

await step('cart', async () => {
  await go('/products/heavyweight-tee');
  await page.locator('product-form-component button[name="add"], .product-details button.add-to-cart-button').first().click();
  const drawer = page.locator('#cart-drawer dialog[open]');
  await drawer.waitFor({ state: 'visible', timeout: 8000 });
  await page.waitForTimeout(1000);
  const ship1 = await drawer.locator('.kn-ship__text').innerText();
  await shot('cart-drawer');
  const before = await page.evaluate(() => fetch('/cart.js').then((r) => r.json()).then((c) => c.item_count));
  const add = drawer.locator('[data-kn-upsell]').first();
  const upsellName = await add.getAttribute('aria-label');
  await add.click();
  await page.waitForFunction((b) => fetch('/cart.js').then((r) => r.json()).then((c) => c.item_count > b), before, { timeout: 8000 });
  await page.waitForTimeout(1500);
  const ship2 = await drawer.locator('.kn-ship__text').innerText();
  const lines = await drawer.locator('.cart-items__table-row, .cart-item, [class*="cart-items"] tr').count();
  await shot('cart-upsell');
  return `drawer shows "${ship1.trim()}", upsell "${upsellName}" added, bar now "${ship2.trim()}", ${lines} line rows rendered`;
});

await step('checkout', async () => {
  await go('/cart');
  await page.locator('button[name="checkout"], #checkout').first().click();
  await page.waitForURL(/checkouts|checkout/, { timeout: 20000 });
  await page.waitForTimeout(3000);
  const email = page.locator('input[name="email"], input#email').first();
  await email.fill('kain.test.buyer@example.com');
  const set = async (sel, v) => { const l = page.locator(sel).first(); if (await l.count()) await l.fill(v); };
  await set('input[name="firstName"]', 'Test');
  await set('input[name="lastName"]', 'Buyer');
  await set('input[name="address1"]', '350 Fifth Avenue');
  await set('input[name="city"]', 'New York');
  const zone = page.locator('select[name="zone"]').first();
  if (await zone.count()) await zone.selectOption({ label: 'New York' }).catch(() => {});
  await set('input[name="postalCode"]', '10118');
  await page.keyboard.press('Tab');
  await page.waitForTimeout(4000);
  await page.screenshot({ path: `${OUT}flow-${tag}-checkout.jpg`, type: 'jpeg', quality: 55, fullPage: true });
  const text = await page.locator('body').innerText();
  const pay = /Payment/i.test(text);
  const ship = /Shipping method|Standard|Economy|Shipping/i.test(text);
  if (!pay) throw new Error('payment section not reached');
  return `checkout loads with cart, contact and address accepted, shipping ${ship ? 'rates shown' : 'not shown'}, payment section reached (no order placed)`;
});

await step('recent', async () => {
  await go('/products/denim-short');
  await go('/products/knit-polo');
  await scrollTo(page, 'footer', -900);
  await page.waitForTimeout(2500);
  const shown = await page.locator('kn-recently-viewed:not([hidden]) .kn-card').count();
  await shot('recent');
  if (!shown) throw new Error('recently viewed row empty');
  return `recently viewed row shows ${shown} earlier products`;
});

await step('returning', async () => {
  await go('/products/linen-overshirt');
  await go('/products/straight-denim');
  await go('/');
  const rail = page.locator('kn-recently-viewed:not([hidden])');
  await rail.waitFor({ state: 'attached', timeout: 5000 });
  const top = await rail.evaluate((el) => {
    const w = document.querySelector('.page-wrapper');
    const sc = w && getComputedStyle(w).overflowY === 'auto' ? w : document.scrollingElement;
    return Math.round(el.getBoundingClientRect().top + sc.scrollTop);
  });
  await scrollTo(page, 'kn-recently-viewed', -80);
  await page.waitForFunction(() => document.querySelectorAll('kn-recently-viewed .kn-rv__list a.kn-card, kn-recently-viewed .kn-rv__list .kn-card[href]').length > 0, null, { timeout: 8000 }).catch(() => {});
  const cards = await page.locator('kn-recently-viewed .kn-rv__list .kn-card').allInnerTexts();
  await shot('returning-home');
  await page.locator('button.header-actions__action[aria-label="Search"]:visible').first().click();
  await page.waitForTimeout(1500);
  const recentInSearch = await page.locator('[ref="recentlyViewedWrapper"]:visible, [ref="recentlyViewedItems[]"]:visible').count();
  await shot('returning-search');
  await page.keyboard.press('Escape');
  if (!cards.length) throw new Error('home rail empty');
  const vh = page.viewportSize().height;
  return `home rail starts ${top}px down (${(top / vh).toFixed(1)} screens) with ${cards.length} items (${cards.map((t) => t.split(/\n/)[0]).join(', ')}), search opens with ${recentInSearch} recently viewed entries`;
});

await step('newsletter', async () => {
  await go('/');
  await scrollTo(page, '#KainNewsletter', -300);
  await page.waitForTimeout(600);
  const email = page.locator('#KainNewsletterEmail');
  await email.fill('not-an-email');
  await page.locator('#KainNewsletter button[type="submit"]').click();
  await page.waitForTimeout(500);
  const error = page.locator('#KainNewsletterError');
  const errorText = (await error.isVisible()) ? (await error.innerText()).trim() : '';
  const invalid = await email.getAttribute('aria-invalid');
  if (!errorText || invalid !== 'true' || page.url().includes('/contact')) throw new Error(`invalid email not caught: "${errorText}" aria-invalid=${invalid}`);
  await email.fill(`kain.news.${Date.now()}@example.com`);
  await page.waitForTimeout(200);
  const cleared = await error.isHidden();
  const posted = page.waitForRequest((r) => r.method() === 'POST' && /\/contact/.test(r.url()), { timeout: 12000 }).then(() => 'posted').catch(() => null);
  const captcha = page.waitForRequest((r) => /hcaptcha\.com\/(getcaptcha|checksiteconfig)/.test(r.url()), { timeout: 12000 }).then(() => 'captcha').catch(() => null);
  await page.locator('#KainNewsletter button[type="submit"]').click();
  const busy = await page.locator('#KainNewsletter button[type="submit"]').getAttribute('aria-busy');
  const first = await Promise.race([posted, captcha]);
  await page.waitForTimeout(4000);
  const ok = await page.locator('.kn-news__ok').count();
  await shot('newsletter');
  if (ok) return `invalid email shows "${errorText}", valid email posts the customer form and shows the success message`;
  if (first === 'captcha') return `invalid email shows "${errorText}" (cleared on fix: ${cleared}), valid email sets aria-busy=${busy} and hands the submit to Shopify hCaptcha, which asks this headless browser for a visual challenge, so the POST was not completed`;
  throw new Error(`valid email neither posted nor reached hCaptcha (busy=${busy})`);
});

console.log(results.join('\n'));
console.log('page errors:', errors.length ? errors.slice(0, 5).join(' | ') : 'none');
await browser.close();
