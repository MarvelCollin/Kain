import { chromium } from 'playwright-core';

export const BASE = 'https://kain-studio-ej9q0361.myshopify.com';
export const THEME = '191331303496';
export const OUT = new URL('./out/', import.meta.url).pathname.replace(/^\/([A-Z]:)/, '$1');

export async function launch() {
  return chromium.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, args: ['--disable-quic'] });
}

export async function context(browser, { width = 1440, height = 900, mobile = false, reducedMotion = 'no-preference' } = {}) {
  const ctx = await browser.newContext({
    viewport: { width, height },
    deviceScaleFactor: mobile ? 2 : 1,
    isMobile: mobile,
    hasTouch: mobile,
    reducedMotion,
    userAgent: mobile
      ? 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1'
      : undefined,
  });
  const page = await ctx.newPage();
  await page.goto(`${BASE}/password`, { waitUntil: 'domcontentloaded' });
  const pw = page.locator('input[type="password"]');
  if (await pw.count()) {
    await pw.first().fill(process.env.KAIN_STORE_PASSWORD || '');
    await Promise.all([page.waitForNavigation({ waitUntil: 'domcontentloaded' }), pw.first().press('Enter')]);
  }
  await page.goto(`${BASE}/?preview_theme_id=${THEME}&pb=0`, { waitUntil: 'domcontentloaded' });
  return { ctx, page };
}

export async function scrollWrapper(page, y) {
  await page.evaluate((top) => {
    const w = document.querySelector('.page-wrapper');
    const scroller = w && getComputedStyle(w).overflowY === 'auto' ? w : document.scrollingElement;
    scroller.style.scrollBehavior = 'auto';
    scroller.scrollTop = top;
  }, y);
}

export async function scrollTo(page, selector, offset = 0) {
  await page.evaluate(({ selector, offset }) => {
    const w = document.querySelector('.page-wrapper');
    const scroller = w && getComputedStyle(w).overflowY === 'auto' ? w : document.scrollingElement;
    scroller.style.scrollBehavior = 'auto';
    const el = document.querySelector(selector);
    scroller.scrollTop += el.getBoundingClientRect().top + offset;
  }, { selector, offset });
}
